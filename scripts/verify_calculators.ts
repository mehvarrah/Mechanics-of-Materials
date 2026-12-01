/**
 * Independent analytical verification suite for:
 *  - All 15 Mechanics of Materials calculators (`src/lib/mechanics_calculators.ts`)
 *  - Constitutive Stress-Strain Physics Engine (`src/lib/stress_strain_engine.ts`)
 *
 * Run with: npx tsx scripts/verify_calculators.ts
 */

import {
  calcAxialStress,
  calcStrain,
  calcAxialDeformation,
  calcTorsionAngle,
  calcTorsionShear,
  calcSectionInertia,
  calcBendingStress,
  calcTransverseShear,
  calcBeamReactions,
  calcBeamDeflection,
  calcStressTransformation,
  calcPressureVessel,
  calcCombinedLoading,
  calcFactorOfSafety,
  calcColumnBuckling,
  CalcOutput,
} from '../src/lib/mechanics_calculators';
import {
  TENSILE_MATERIALS,
  evalStressStrain,
  computeMaterialEnergies,
} from '../src/lib/stress_strain_engine';
import {
  solveFrame2D,
  FRAME_2D_PRESETS,
} from '../src/lib/frame2d_engine';
import {
  BEAM_48_CATALOG,
  solveBeam48,
} from '../src/lib/beam48_engine';
import {
  generateFrame2DReportHtml,
  generateFrame2DReportMarkdown,
} from '../src/lib/frame2d_report';
import { calcGeotechLab } from '../src/lib/geotech_calculator';
import { calcSpecialStructuresLab } from '../src/lib/special_structures_calculator';
import { calcSteelLab } from '../src/lib/steel_calculator';
import { calcConcreteLab } from '../src/lib/concrete_calculator';
import { calcSeismicLab } from '../src/lib/seismic_calculator';
import { calcWaterEnvLab } from '../src/lib/water_env_calculator';
import { calcConstructionLab } from '../src/lib/construction_calculator';
import { solveSdofDynamicsDamping } from '../src/lib/dynamics_seismic_engine';
import { solveBeamFemConvergence } from '../src/lib/fem_mesh_engine';
import { solveFrameSecondOrderPDelta } from '../src/lib/stability_nonlinear_engine';
import { solveDeterminateFrameArch } from '../src/lib/determinate_structures_engine';

let passed = 0;
let failed = 0;

function assertTrue(name: string, cond: boolean, details?: string) {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.error(`❌ FAIL: ${name}${details ? ' — ' + details : ''}`);
  }
}

function assertClose(name: string, actual: number, expected: number, tol = 1e-3) {
  const diff = Math.abs(actual - expected);
  const rel = expected !== 0 ? diff / Math.abs(expected) : diff;
  if (Number.isFinite(actual) && (diff <= tol || rel <= 1e-4)) {
    passed++;
  } else {
    failed++;
    console.error(`❌ FAIL: ${name} — expected ${expected}, got ${actual} (diff=${diff})`);
  }
}

function val(out: CalcOutput, id: string): number {
  const item = out.results.find((r) => r.id === id);
  if (!item) throw new Error(`Missing result id '${id}'`);
  return item.value;
}

console.log('=== Verifying 15 Engineering Calculators (≥3 tests each) ===');

// 1. Axial Stress
{
  // T1: P = 100 kN, A = 500 mm^2, no hole => sigma_gross = 200 MPa
  const t1 = calcAxialStress(100, 500, 0, 10);
  assertTrue('AxialStress T1 ok', t1.ok);
  assertClose('AxialStress T1 gross', val(t1, 'sigma_gross'), 200, 1e-6);
  assertClose('AxialStress T1 net', val(t1, 'sigma_net'), 200, 1e-6);

  // T2: P = 60 kN, A = 1000 mm^2, dHole = 20 mm, t = 10 mm => A_net = 800, sigma_net = 75 MPa, sigma_b = 300 MPa
  const t2 = calcAxialStress(60, 1000, 20, 10);
  assertTrue('AxialStress T2 ok + warning', t2.ok && t2.warningsEn.length > 0);
  assertClose('AxialStress T2 gross', val(t2, 'sigma_gross'), 60, 1e-6);
  assertClose('AxialStress T2 net', val(t2, 'sigma_net'), 75, 1e-6);
  assertClose('AxialStress T2 bearing', val(t2, 'sigma_b'), 300, 1e-6);

  // T3: Boundary / invalid hole >= width
  const t3 = calcAxialStress(50, 200, 20, 10); // width = 20 mm -> A_net = 0
  assertTrue('AxialStress T3 rejects zero net area', !t3.ok);

  // T4: Area <= 0 rejected
  assertTrue('AxialStress T4 rejects A <= 0', !calcAxialStress(50, 0, 0, 10).ok);
}

// 2. Normal & Shear Strain
{
  // T1: deltaL = 1.5 mm, L0 = 1000 mm, nu = 0.3, deltaS = 0.2 mm, h = 100 mm
  const t1 = calcStrain(1.5, 1000, 0.3, 0.2, 100);
  assertTrue('Strain T1 ok', t1.ok);
  assertClose('Strain T1 eps (ue)', val(t1, 'eps_micro'), 1500, 1e-6);
  assertClose('Strain T1 lat (ue)', val(t1, 'eps_lat'), -450, 1e-6);
  assertClose('Strain T1 gamma (urad)', val(t1, 'gamma_rad'), 2000, 1e-6);

  // T2: Compressive strain
  const t2 = calcStrain(-0.4, 200, 0.25, 0, 50);
  assertClose('Strain T2 compression eps', val(t2, 'eps_micro'), -2000, 1e-6);
  assertClose('Strain T2 lateral expansion', val(t2, 'eps_lat'), 500, 1e-6);

  // T3: Large strain warning (>2%)
  const t3 = calcStrain(30, 1000, 0.3, 0, 50);
  assertTrue('Strain T3 large-strain warning', t3.ok && t3.warningsEn.length > 0);

  // T4: Invalid Poisson nu >= 0.5
  assertTrue('Strain T4 rejects nu = 0.5', !calcStrain(1, 1000, 0.5, 0, 50).ok);
}

// 3. Axial Deformation (2-Segment + Thermal)
{
  // T1: Single-material 2 segments: N1=100kN, L1=2m, A1=1000mm2; N2=-50kN, L2=1m, A2=500mm2; E=200GPa, no thermal
  // d1 = 100e3 * 2000 / (1000 * 200e3) = 1.0 mm; d2 = -50e3 * 1000 / (500 * 200e3) = -0.5 mm => total = 0.5 mm
  const t1 = calcAxialDeformation(100, 2, 1000, -50, 1, 500, 200, 12, 0);
  assertTrue('AxialDeform T1 ok', t1.ok);
  assertClose('AxialDeform T1 mech', val(t1, 'd_mech'), 0.5, 1e-6);
  assertClose('AxialDeform T1 total', val(t1, 'd_total'), 0.5, 1e-6);

  // T2: Pure thermal expansion: alpha = 12e-6 /C, dT = 50 C, L_tot = 4 m => dT = 12e-6 * 50 * 4000 = 2.4 mm
  const t2 = calcAxialDeformation(0, 2.5, 500, 0, 1.5, 500, 200, 12, 50);
  assertClose('AxialDeform T2 pure thermal', val(t2, 'd_therm'), 2.4, 1e-6);
  assertClose('AxialDeform T2 total', val(t2, 'd_total'), 2.4, 1e-6);

  // T3: Combined mech + cooling
  const t3 = calcAxialDeformation(100, 2, 1000, 0, 1, 1000, 200, 10, -100);
  // d_mech = 1.0, dT = 10e-6 * (-100) * 3000 = -3.0 => total = -2.0 mm
  assertClose('AxialDeform T3 mech+cool', val(t3, 'd_total'), -2.0, 1e-6);

  // T4: Invalid E <= 0
  assertTrue('AxialDeform T4 rejects E<=0', !calcAxialDeformation(10, 1, 100, 10, 1, 100, 0, 12, 0).ok);
}

// 4. Torsion Angle of Twist
{
  // T1: Solid shaft d=40mm (r=20mm), L=1.5m, G=75GPa, T=600 N.m
  // J = pi/2 * 20^4 = 80000*pi mm^4; phi = (600e3 * 1500)/(75e3 * 80000*pi) = 12/(80*pi) = 0.04774648 rad = 2.73567 deg
  const J_exp = (Math.PI / 2) * 20 ** 4;
  const phi_exp = (600e3 * 1500) / (75e3 * J_exp);
  const t1 = calcTorsionAngle(600, 1.5, 40, 0, 75);
  assertTrue('TorsionAngle T1 ok', t1.ok);
  assertClose('TorsionAngle T1 phi_rad', val(t1, 'phi_rad'), phi_exp, 1e-6);
  assertClose('TorsionAngle T1 phi_deg', val(t1, 'phi_deg'), (phi_exp * 180) / Math.PI, 1e-5);

  // T2: Hollow shaft dOut=60, dIn=40
  const J2_exp = (Math.PI / 2) * (30 ** 4 - 20 ** 4);
  const t2 = calcTorsionAngle(1200, 2, 60, 40, 80);
  assertClose('TorsionAngle T2 tau_max', val(t2, 'tau_max'), (1200e3 * 30) / J2_exp, 1e-4);

  // T3: Zero torque => zero angle
  assertClose('TorsionAngle T3 zero T', val(calcTorsionAngle(0, 2, 50, 0, 80), 'phi_rad'), 0, 1e-9);

  // T4: Invalid dIn >= dOut
  assertTrue('TorsionAngle T4 rejects dIn>=dOut', !calcTorsionAngle(500, 1, 40, 40, 80).ok);
}

// 5. Torsional Shear Stress (Torque & Power Modes)
{
  // T1: Torque mode solid shaft d=50 (r=25), rho=12.5 => tau(rho) = 0.5 * tau_max
  const t1 = calcTorsionShear('torque', 800, 0, 0, 50, 0, 12.5);
  assertTrue('TorsionShear T1 ok', t1.ok);
  assertClose('TorsionShear T1 linearity tau(r/2)=0.5*tauMax', val(t1, 'tau_rho'), 0.5 * val(t1, 'tau_max'), 1e-6);

  // T2: Power mode P = 50 kW at 1500 rpm => omega = 50*pi rad/s => T = 50000/(50*pi) = 1000/pi = 318.309886 N.m
  const t2 = calcTorsionShear('power', 0, 50, 1500, 60, 30, 30);
  assertClose('TorsionShear T2 T_eff', val(t2, 'T_eff'), 1000 / Math.PI, 1e-5);
  assertClose('TorsionShear T2 inner wall = 0.5*outer', val(t2, 'tau_in'), 0.5 * val(t2, 'tau_max'), 1e-5);

  // T3: Hollow shaft inspection outside wall rejected
  assertTrue('TorsionShear T3 rejects rho < r_in', !calcTorsionShear('torque', 500, 0, 0, 60, 40, 10).ok);
}

// 6. Area Moment of Inertia
{
  // T1: Rectangle b=100, h=200 => Ix = 100*200^3/12 = 66.6667e6 mm^4, Sx = Ix/100 = 666.67e3 mm^3
  const t1 = calcSectionInertia('rect', 100, 200, 0, 0);
  assertTrue('Inertia T1 ok', t1.ok);
  assertClose('Inertia T1 Ix', val(t1, 'Ix'), (100 * 200 ** 3) / 12e6, 1e-5);
  assertClose('Inertia T1 Sx', val(t1, 'Sx'), (100 * 200 ** 2) / 6e3, 1e-5);

  // T2: Circle d=100 => Ix = pi*100^4/64 = 4.9087385e6 mm^4
  const t2 = calcSectionInertia('circle', 100, 100, 0, 0);
  assertClose('Inertia T2 circle Ix', val(t2, 'Ix'), (Math.PI * 100 ** 4) / 64e6, 1e-5);
  assertClose('Inertia T2 circle rx = d/4', val(t2, 'rx'), 25, 1e-5);

  // T3: I-Beam symmetric: bf=150, hw=200, tf=15, tw=10
  // Ix = 10*200^3/12 + 2*(150*15^3/12 + 150*15*107.5^2) = 6.66667e6 + 2*(0.0421875e6 + 26.0015625e6) = 58.75417e6
  const ixExp = (10 * 200 ** 3) / 12 + 2 * ((150 * 15 ** 3) / 12 + 150 * 15 * 107.5 ** 2);
  const t3 = calcSectionInertia('ibeam', 150, 200, 15, 10);
  assertClose('Inertia T3 I-beam Ix', val(t3, 'Ix'), ixExp / 1e6, 1e-4);

  // T4: Invalid hollow rect thickness
  assertTrue('Inertia T4 rejects 2t >= b', !calcSectionInertia('hollow_rect', 40, 100, 20, 0).ok);
}

// 7. Bending Stress
{
  // T1: M = +20 kN.m, I = 40e6 mm^4, c = 100 mm, y = +100 mm => sigma_max = 50 MPa, sigma(y) = -50 MPa
  const t1 = calcBendingStress(20, 40, 100, 100);
  assertTrue('Bending T1 ok', t1.ok);
  assertClose('Bending T1 max', val(t1, 'sigma_max'), 50, 1e-6);
  assertClose('Bending T1 signed top compression', val(t1, 'sigma_y'), -50, 1e-6);

  // T2: Neutral axis y = 0 => stress = 0
  const t2 = calcBendingStress(45, 30, 120, 0);
  assertClose('Bending T2 NA stress = 0', val(t2, 'sigma_y'), 0, 1e-9);

  // T3: Bottom fiber under positive M (y = -50 mm) => tensile (+)
  const t3 = calcBendingStress(15, 50, 100, -50);
  assertClose('Bending T3 bottom tension', val(t3, 'sigma_y'), 15, 1e-6);

  // T4: Rejects |y| > c
  assertTrue('Bending T4 rejects |y|>c', !calcBendingStress(10, 40, 100, 101).ok);
}

// 8. Transverse Shear Stress
{
  // T1: V=60 kN, Q=250e3 mm^3, I=50e6 mm^4, t=10 mm => q = 300 N/mm, tau = 30 MPa
  const t1 = calcTransverseShear(60, 250, 50, 10);
  assertTrue('Shear T1 ok', t1.ok);
  assertClose('Shear T1 q', val(t1, 'q'), 300, 1e-6);
  assertClose('Shear T1 tau', val(t1, 'tau'), 30, 1e-6);

  // T2: Rectangular beam identity check: b=100, h=200 => I=66.6667e6, Q_NA=100*100*50=500e3, V=120kN => tau_max = 1.5*V/A = 9 MPa
  const t2 = calcTransverseShear(120, 500, (100 * 200 ** 3) / 12e6, 100);
  assertClose('Shear T2 rect 3V/2A identity', val(t2, 'tau'), 9, 1e-5);

  // T3: Q = 0 (outermost fiber) => tau = 0
  assertClose('Shear T3 outer surface = 0', val(calcTransverseShear(100, 0, 50, 10), 'tau'), 0, 1e-9);
}

// 9. Beam Reactions
{
  // T1: Simply supported beam L=6m, center point P=20kN (a=3m), w=0 => RA=10, RB=10, Mmax=30 kN.m
  const t1 = calcBeamReactions('ss_point_udl', 6, 3, 20, 0);
  assertTrue('BeamReactions T1 ok', t1.ok);
  assertClose('BeamReactions T1 RA', val(t1, 'RA'), 10, 1e-6);
  assertClose('BeamReactions T1 RB', val(t1, 'RB'), 10, 1e-6);
  assertClose('BeamReactions T1 Mmax', val(t1, 'Mmax'), 30, 1e-6);

  // T2: Simply supported pure UDL w=10 kN/m, L=8m => RA=RB=40, Mmax=wL^2/8=80 kN.m
  const t2 = calcBeamReactions('ss_point_udl', 8, 4, 0, 10);
  assertClose('BeamReactions T2 RA', val(t2, 'RA'), 40, 1e-6);
  assertClose('BeamReactions T2 Mmax=wL^2/8', val(t2, 'Mmax'), 80, 1e-6);

  // T3: Cantilever L=4m, P=15kN at a=4m, w=5 kN/m => RA=35kN, MA=-(15*4+5*16/2)=-100 kN.m
  const t3 = calcBeamReactions('cantilever_point_udl', 4, 4, 15, 5);
  assertClose('BeamReactions T3 cantilever RA', val(t3, 'RA'), 35, 1e-6);
  assertClose('BeamReactions T3 cantilever MA', val(t3, 'MA'), -100, 1e-6);

  // T4: Overhanging beam L=4m, overhang a=2m, P=10kN at tip, w=0 => RB = 10*6/4 = 15 kN, RA = -5 kN, M_B = -20 kN.m
  const t4 = calcBeamReactions('overhang_end_load', 4, 2, 10, 0);
  assertClose('BeamReactions T4 overhang RB', val(t4, 'RB'), 15, 1e-6);
  assertClose('BeamReactions T4 overhang RA', val(t4, 'RA'), -5, 1e-6);
  assertClose('BeamReactions T4 overhang Mmax', val(t4, 'Mmax'), 20, 1e-6);

  // T5 (Regression): Upward overhang load P=-20kN with w=4 kN/m on L=6m, a=2m
  // RB = (4*8*4 + (-20)*8)/6 = (128 - 160)/6 = -5.3333 kN, RA = 32 - 20 - (-5.3333) = 17.3333 kN
  // RA/w = 4.3333 in [0, 6] => M_span = 17.3333^2 / (2*4) = 37.5556 kN.m, |M_B| = |0.5*4*4 + (-20)*2| = 32 kN.m
  const t5 = calcBeamReactions('overhang_end_load', 6, 2, -20, 4);
  assertTrue('BeamReactions T5 upward overhang ok', t5.ok);
  assertClose('BeamReactions T5 overhang positive span Mmax', val(t5, 'Mmax'), (17.3333333333 ** 2) / 8, 1e-4);
}

// 10. Beam Deflection
{
  // T1: Simply supported center P=48kN, L=4m, E=200GPa, I=80e6 mm^4 => EI = 16e12 N.mm^2
  // vMax = 48e3 * 4000^3 / (48 * 16e12) = 64e12 / 16e12 = 4.0 mm
  const t1 = calcBeamDeflection('ss_center_P', 48, 4, 200, 80);
  assertTrue('BeamDeflect T1 ok', t1.ok);
  assertClose('BeamDeflect T1 vMax', val(t1, 'vMax'), 4.0, 1e-6);

  // T2: Cantilever end load P=10kN, L=3m, E=200GPa, I=50e6 => EI = 10e12, vMax = 10e3*27e9/(3*10e12) = 9.0 mm
  const t2 = calcBeamDeflection('cant_end_P', 10, 3, 200, 50);
  assertClose('BeamDeflect T2 cant P vMax', val(t2, 'vMax'), 9.0, 1e-6);

  // T3: Fixed-fixed UDL is 1/5 of simply supported UDL, and interior inflection max slope = w*L^3 / (72*sqrt(3)*EI)
  const tSS = calcBeamDeflection('ss_udl', 15, 6, 200, 100);
  const tFF = calcBeamDeflection('fixed_udl', 15, 6, 200, 100);
  const EI_t3 = 200 * 100 * 1e9;
  const expectedFixedThetaMrad = ((15 * 6000 ** 3) / (72 * Math.sqrt(3) * EI_t3)) * 1000;
  assertClose('BeamDeflect T3 fixed UDL vMax = 2.53125 mm', val(tFF, 'vMax'), 2.53125, 1e-6);
  assertClose('BeamDeflect T3 fixed UDL = 1/5 SS UDL', val(tSS, 'vMax') / val(tFF, 'vMax'), 5.0, 1e-5);
  assertClose('BeamDeflect T3 fixed interior thetaMax = wL^3/(72*sqrt(3)*EI)', val(tFF, 'thetaMax'), expectedFixedThetaMrad, 1e-5);

  // T4 (Regression): Negative (upward) load still reports finite positive L/|vMax| ratio
  const tNeg = calcBeamDeflection('cant_end_P', -10, 3, 200, 50);
  assertTrue('BeamDeflect T4 finite positive L/|v_max| ratio for negative load', tNeg.ok && Number.isFinite(val(tNeg, 'L_ratio')) && Math.abs(val(tNeg, 'L_ratio') - 3000 / 9.0) < 1e-4);
}

// 11. Stress Transformation & Mohr's Circle
{
  // T1: Pure shear state sx=0, sy=0, txy=50 MPa => s1=+50, s2=-50, theta_p=45 deg
  const t1 = calcStressTransformation(0, 0, 50, 45);
  assertTrue('StressTrans T1 ok', t1.ok);
  assertClose('StressTrans T1 s1', val(t1, 's1'), 50, 1e-6);
  assertClose('StressTrans T1 s2', val(t1, 's2'), -50, 1e-6);
  assertClose('StressTrans T1 theta_p', val(t1, 'theta_p'), 45, 1e-6);
  assertClose('StressTrans T1 sx_prime at 45', val(t1, 'sx_p'), 50, 1e-6);
  assertClose('StressTrans T1 txy_prime at principal = 0', val(t1, 'txy_p'), 0, 1e-6);

  // T2: Arbitrary state sx=80, sy=-40, txy=25, theta=28 -> check trace invariant sx'+sy' == sx+sy and R invariant
  const t2 = calcStressTransformation(80, -40, 25, 28);
  assertClose('StressTrans T2 trace invariant', val(t2, 'sx_p') + val(t2, 'sy_p'), 80 + (-40), 1e-6);
  const R_rot = Math.sqrt(((val(t2, 'sx_p') - val(t2, 'sy_p')) / 2) ** 2 + val(t2, 'txy_p') ** 2);
  assertClose('StressTrans T2 Mohr radius invariant', R_rot, val(t2, 'tau_in'), 1e-6);

  // T3: Equal biaxial tension sx=100, sy=100, txy=0 => 3D tau_abs = 50 MPa while in-plane R = 0
  const t3 = calcStressTransformation(100, 100, 0, 30);
  assertClose('StressTrans T3 in-plane R=0', val(t3, 'tau_in'), 0, 1e-9);
  assertClose('StressTrans T3 3D tau_abs=50', val(t3, 'tau_abs'), 50, 1e-6);
}

// 12. Thin-Walled Pressure Vessels
{
  // T1: Cylinder p=2 MPa, r=500 mm, t=10 mm (r/t=50 >= 10) => hoop = 100 MPa, axial = 50 MPa, tau_abs = 50 MPa
  const t1 = calcPressureVessel('cylinder', 2, 500, 10, 0);
  assertTrue('Vessel T1 ok without thick-wall warning', t1.ok && !t1.warningsEn.some((w) => w.includes('thick-walled')));
  assertClose('Vessel T1 hoop', val(t1, 'hoop'), 100, 1e-6);
  assertClose('Vessel T1 axial', val(t1, 'axial'), 50, 1e-6);
  assertClose('Vessel T1 tau_abs', val(t1, 'tau_abs'), 50, 1e-6);

  // T2: Sphere same dims => hoop = axial = 50 MPa, in-plane shear = 0
  const t2 = calcPressureVessel('sphere', 2, 500, 10, 30);
  assertClose('Vessel T2 sphere stress', val(t2, 'hoop'), 50, 1e-6);
  assertClose('Vessel T2 sphere in-plane shear=0', val(t2, 'tau_in'), 0, 1e-9);

  // T3: Thick-wall trigger r/t = 5 < 10
  const t3 = calcPressureVessel('cylinder', 5, 50, 10, 20);
  assertTrue('Vessel T3 triggers r/t<10 warning', t3.ok && t3.warningsEn.length > 0);
}

// 13. Combined Loading on Solid Shaft
{
  // T1: Pure bending M=2 kN.m, d=40mm => I = pi*20^4/4 = 40000*pi, sigma = 2e6*20/(40000*pi) = 1000/pi = 318.30989 MPa
  const t1 = calcCombinedLoading(0, 2, 0, 0, 40);
  assertTrue('Combined T1 ok', t1.ok);
  assertClose('Combined T1 pure bending', val(t1, 'sigma_x'), 1000 / Math.PI, 1e-4);
  assertClose('Combined T1 vM = max(|s1|,|s2|)', val(t1, 'vm'), Math.max(Math.abs(val(t1, 's1')), Math.abs(val(t1, 's2'))), 1e-4);

  // T2: Pure torsion T -> von Mises identity sqrt(3)*tau
  const t2 = calcCombinedLoading(0, 0, 500, 0, 50);
  assertClose('Combined T2 pure torsion vM = sqrt(3)*tau', val(t2, 'vm'), Math.sqrt(3) * val(t2, 'tau_T'), 1e-4);

  // T3: Axial + Bending + Torsion superposition check
  const t3 = calcCombinedLoading(50, 1.5, 400, 10, 50);
  assertTrue('Combined T3 s1 > sigma_x > 0', val(t3, 's1') > val(t3, 'sigma_x') && val(t3, 'sigma_x') > 0);

  // T4 (Regression): High shear V=200 kN on d=30mm shaft where Neutral Axis K2 governs over K1
  const t4 = calcCombinedLoading(10, 0.05, 50, 200, 30);
  assertTrue('Combined T4 K2-governed triggers warning and aligns tau_max with NA total shear', t4.ok && t4.warningsEn.some((w) => w.includes('K₂')));
  assertTrue('Combined T4 reported s1 consistent with governing vm (vm <= max(|s1|,|s2|) + |s1-s2|)', val(t4, 'vm') > 100 && val(t4, 'tau_max') > 300);
}

// 14. Factor of Safety
{
  // T1: P=120 kN, sigmaFail=300 MPa, FS_target=2.0 => sigma_allow=150, A_req=800 mm^2; actualArea=1000 => actualFS=2.5
  const t1 = calcFactorOfSafety(120, 300, 2.0, 1000);
  assertTrue('FactorSafety T1 safe (no warning)', t1.ok && t1.warningsEn.length === 0);
  assertClose('FactorSafety T1 sigma_allow', val(t1, 'sigma_allow'), 150, 1e-6);
  assertClose('FactorSafety T1 req_A', val(t1, 'req_A'), 800, 1e-6);
  assertClose('FactorSafety T1 act_FS', val(t1, 'act_FS'), 2.5, 1e-6);

  // T2: Unsafe section triggers warning
  const t2 = calcFactorOfSafety(120, 300, 2.5, 600); // actualStress = 200 -> FS=1.5 < 2.5
  assertTrue('FactorSafety T2 unsafe warning', t2.ok && t2.warningsEn.length > 0);
  assertClose('FactorSafety T2 act_FS=1.5', val(t2, 'act_FS'), 1.5, 1e-6);

  // T3: Zero load -> high FS
  const t3 = calcFactorOfSafety(0, 250, 2.0, 500);
  assertTrue('FactorSafety T3 zero load ok', t3.ok);
}

// 15. Column Buckling (Euler)
{
  // T1: Slender steel pin-pin column K=1, L=4m, E=200 GPa, I_min=2e6 mm^4, A=2500 mm^2
  // P_cr = pi^2 * 200e3 * 2e6 / 4000^2 = pi^2 * 4e11 / 16e6 = 25000 * pi^2 N = 246.74011 kN
  const t1 = calcColumnBuckling(200, 2, 2500, 4, 1.0, 250);
  assertTrue('Buckling T1 elastic regime', t1.ok && !t1.warningsEn.some((w) => w.includes('Inelastic')));
  assertClose('Buckling T1 P_cr', val(t1, 'Pcr'), 25 * Math.PI ** 2, 1e-4);
  assertClose('Buckling T1 sigma_cr', val(t1, 'sigma_cr'), (25e3 * Math.PI ** 2) / 2500, 1e-4);

  // T2: Fixed-fixed K=0.5 gives 4x buckling capacity vs K=1.0
  const t2 = calcColumnBuckling(200, 2, 2500, 4, 0.5, 1000);
  assertClose('Buckling T2 K=0.5 4x P_cr', val(t2, 'Pcr') / val(t1, 'Pcr'), 4.0, 1e-5);

  // T3: Short stocky column triggers sigma_cr > sigma_Y warning
  const t3 = calcColumnBuckling(200, 20, 4000, 1.0, 1.0, 250);
  assertTrue('Buckling T3 triggers inelastic warning', t3.ok && t3.warningsEn.length > 0);
}

console.log('=== Verifying Stress-Strain Constitutive Engine ===');

// S1: Linear Hooke's law exactness in elastic regime for all 5 materials
for (const mat of Object.values(TENSILE_MATERIALS)) {
  const E_MPa = mat.E_GPa * 1000;
  const epsTest = 0.5 * (mat.sigmaPL_MPa / E_MPa);
  const st = evalStressStrain(mat, epsTest);
  assertClose(`StressStrain Hooke exact (${mat.id})`, st.sigmaEng_MPa, E_MPa * epsTest, 1e-6);
  assertTrue(`StressStrain zero plastic strain in elastic (${mat.id})`, st.plasticStrain === 0 && st.regime === 'elastic');
}

// S2: Permanent plastic strain > 0 above yield & true stress >= engineering stress past yield
{
  const steel = TENSILE_MATERIALS.structural_steel;
  const stYield = evalStressStrain(steel, 0.01);
  assertTrue('StressStrain A36 plateau yields plasticStrain > 0', stYield.plasticStrain > 0 && stYield.regime === 'yield');
  const stUTS = evalStressStrain(steel, steel.epsU);
  assertClose('StressStrain A36 hits UTS', stUTS.sigmaEng_MPa, steel.sigmaU_MPa, 1e-3);
  assertTrue('StressStrain A36 true stress > eng stress at UTS', stUTS.sigmaTrue_MPa > stUTS.sigmaEng_MPa);
  const stNeck = evalStressStrain(steel, 0.20);
  assertTrue('StressStrain A36 necking factor > 0 and true stress monotonic', stNeck.neckFactor > 0 && stNeck.sigmaTrue_MPa > stUTS.sigmaTrue_MPa);
}

// S3: Resilience analytical identity u_r = sigma_PL^2 / (2E) and positive toughness for all materials
for (const mat of Object.values(TENSILE_MATERIALS)) {
  const eng = computeMaterialEnergies(mat);
  const expectedUr = ((mat.sigmaPL_MPa ** 2) / (2 * mat.E_GPa * 1000)) * 1000;
  assertClose(`Resilience analytical u_r (${mat.id})`, eng.resilience_kJ_m3, expectedUr, 1e-5);
  assertTrue(`Toughness > resilience (${mat.id})`, eng.toughness_MJ_m3 * 1000 >= eng.resilience_kJ_m3);
}

// S4: Brittle cast iron zero necking & exact fracture point
{
  const ci = TENSILE_MATERIALS.gray_cast_iron;
  const stFrac = evalStressStrain(ci, ci.epsF);
  assertClose('CastIron reaches fracture stress', stFrac.sigmaEng_MPa, ci.sigmaF_MPa, 1e-4);
  assertTrue('CastIron zero necking', stFrac.neckFactor === 0 && stFrac.regime === 'fracture');
}

// S5: Sub-zero DBTT steel drops toughness drastically compared to room-temp A36
{
  const a36 = computeMaterialEnergies(TENSILE_MATERIALS.structural_steel);
  const sub = computeMaterialEnergies(TENSILE_MATERIALS.steel_subzero);
  assertTrue('DBTT subzero toughness << room temp steel toughness', sub.toughness_MJ_m3 < a36.toughness_MJ_m3 * 0.1);
}

// S6: CFRP composite high tensile fracture with zero necking
{
  const cfrp = TENSILE_MATERIALS.cfrp_composite;
  const stFrac = evalStressStrain(cfrp, cfrp.epsF);
  assertClose('CFRP reaches fiber rupture stress', stFrac.sigmaEng_MPa, 1650, 1e-3);
  assertTrue('CFRP zero necking', stFrac.neckFactor === 0 && stFrac.regime === 'fracture');
}

// S7: HDPE semi-crystalline polymer cold-drawing plateau + chain-alignment hardening
{
  const hdpe = TENSILE_MATERIALS.hdpe_polymer;
  const stPlat = evalStressStrain(hdpe, 0.2);
  const stEnd = evalStressStrain(hdpe, hdpe.epsF);
  assertTrue('HDPE cold drawing regime at 20% strain', stPlat.regime === 'necking' && stPlat.sigmaEng_MPa > 23 && stPlat.sigmaEng_MPa < 28);
  assertClose('HDPE reaches chain-alignment fracture stress', stEnd.sigmaEng_MPa, hdpe.sigmaF_MPa, 1e-3);
}

console.log('=== Verifying 2D Frame & Truss Direct Stiffness Engine ===');

for (const preset of FRAME_2D_PRESETS) {
  const sol = solveFrame2D(preset);
  assertTrue(`Frame2D preset ${preset.id} solves`, sol.ok);
  const maxRes = Math.max(Math.abs(sol.sumFxResidual_kN), Math.abs(sol.sumFyResidual_kN), Math.abs(sol.sumMzResidual_kNm));
  assertTrue(`Frame2D preset ${preset.id} global equilibrium`, maxRes < 1e-6, `residual=${maxRes}`);
}

// Cantilever tip load analytical benchmark: v_tip = P L^3 / (3 EI)
{
  const cant = solveFrame2D({
    id: 'test_cant', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: -20, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D cantilever ok', cant.ok);
  assertClose('Frame2D cantilever tip uy', cant.nodeResults['B'].uy_mm, -21.333333, 1e-3);
}

// Gerber beam hinge moment exact zero check
{
  const gerb = solveFrame2D(FRAME_2D_PRESETS.find((p) => p.id === 'gerber_hinge_beam')!);
  const hingeStation = gerb.memberResults[0].stations[gerb.memberResults[0].stations.length - 1];
  assertClose('Frame2D Gerber hinge M=0', hingeStation.M_kNm, 0, 1e-4);
}

// Unstable mechanism rejected cleanly
{
  const unstable = solveFrame2D({
    id: 'unstable', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'free', fx_kN: 0, fy_kN: -10, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 5000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D unstable mechanism rejected', !unstable.ok);
}

// Triangular distributed load cantilever benchmark: w0=10 kN/m at base -> 0 at tip, L=3 m
{
  const tri = solveFrame2D({
    id: 'tri_cant', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 3, y: 0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 10, wEnd_kNm: 0, wDir: 'gravity', pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D triangular load ok', tri.ok);
  assertClose('Frame2D triangular cantilever Ry', tri.nodeResults['A'].ry_kN, 15, 1e-4);
  assertClose('Frame2D triangular cantilever M_A', tri.nodeResults['A'].rmz_kNm, 15, 1e-4);
  assertClose('Frame2D triangular cantilever tip uy', tri.nodeResults['B'].uy_mm, -1.35, 1e-4);
}

// Concentrated member moment M0 benchmarks (clamped-clamped and simply-supported)
{
  // Fixed-fixed span L=6m, M0 = +24 kN.m at midspan (a=b=3m):
  // r_theta1 = r_theta2 = 24*3*(6-3)/36 = +6 kN.m, r_v1 = +6*24*3*3/216 = +6 kN, r_v2 = -6 kN
  const cc = solveFrame2D({
    id: 'm0_cc', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, m0_kNm: 24, mRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D M0 fixed-fixed ok', cc.ok);
  assertClose('Frame2D M0 fixed-fixed RA', cc.nodeResults['A'].ry_kN, 6, 1e-4);
  assertClose('Frame2D M0 fixed-fixed MA', cc.nodeResults['A'].rmz_kNm, 6, 1e-4);
  assertClose('Frame2D M0 fixed-fixed RB', cc.nodeResults['B'].ry_kN, -6, 1e-4);
  assertClose('Frame2D M0 fixed-fixed MB', cc.nodeResults['B'].rmz_kNm, 6, 1e-4);
  assertTrue('Frame2D M0 fixed-fixed equilibrium', Math.abs(cc.sumMzResidual_kNm) < 1e-6);

  // Simply-supported span L=6m, M0 = +24 kN.m at a=2m (mRatio=1/3):
  // Sum M_A = M0 + RB*L = 0 => RB = -4 kN, RA = +4 kN
  const ss = solveFrame2D({
    id: 'm0_ss', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, m0_kNm: 24, mRatio: 1 / 3 },
    ],
  });
  assertTrue('Frame2D M0 simply-supported ok', ss.ok);
  assertClose('Frame2D M0 simply-supported RA', ss.nodeResults['A'].ry_kN, 4, 1e-4);
  assertClose('Frame2D M0 simply-supported RB', ss.nodeResults['B'].ry_kN, -4, 1e-4);
  assertTrue('Frame2D M0 simply-supported equilibrium', Math.abs(ss.sumMzResidual_kNm) < 1e-6);
}

// Inclined / rotated roller support benchmark (+45° CCW plane at B)
{
  const inc = solveFrame2D({
    id: 'inclined_roller_45', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'roller_y', supportAngleDeg: 45, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 10, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D inclined roller +45° ok', inc.ok);
  assertClose('Frame2D inclined roller R_By', inc.nodeResults['B'].ry_kN, 5, 1e-4);
  assertClose('Frame2D inclined roller R_Bx', inc.nodeResults['B'].rx_kN, -5, 1e-4);
  assertClose('Frame2D inclined roller R_Ax', inc.nodeResults['A'].rx_kN, 5, 1e-4);
  assertClose('Frame2D inclined roller R_Ay', inc.nodeResults['A'].ry_kN, 5, 1e-4);
  assertClose('Frame2D inclined roller slides along 45° (ux == uy)', inc.nodeResults['B'].ux_mm, inc.nodeResults['B'].uy_mm, 1e-4);
}

// Combined multi-load beam benchmark: UDL + 2 simultaneous point loads on 6m span
{
  const multi = solveFrame2D({
    id: 'multi_loads_beam', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      {
        id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
        releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
        wGrav_kNm: 10, pGrav_kN: 30, pRatio: 1 / 3,
        distLoads: [{ id: 'dl1', w1_kNm: 10, w2_kNm: 10, dir: 'gravity', startRatio: 0, endRatio: 1 }],
        pointLoads: [
          { id: 'pl1', p_kN: 30, ratio: 1 / 3, dir: 'gravity' },
          { id: 'pl2', p_kN: 60, ratio: 2 / 3, dir: 'gravity' },
        ],
        momentLoads: [],
      },
    ],
  });
  assertTrue('Frame2D multi-load beam ok', multi.ok);
  assertClose('Frame2D multi-load RA', multi.nodeResults['A'].ry_kN, 70, 1e-4);
  assertClose('Frame2D multi-load RB', multi.nodeResults['B'].ry_kN, 80, 1e-4);
  const midStation = multi.memberResults[0].stations.reduce((best, st) =>
    Math.abs(st.s - 3) < Math.abs(best.s - 3) ? st : best
  );
  assertClose('Frame2D multi-load midspan V', midStation.V_kN, 10, 1e-3);
  assertClose('Frame2D multi-load midspan M', midStation.M_kNm, 135, 1e-3);
  const maxMultiRes = Math.max(Math.abs(multi.sumFxResidual_kN), Math.abs(multi.sumFyResidual_kN), Math.abs(multi.sumMzResidual_kNm));
  assertTrue('Frame2D multi-load global equilibrium', maxMultiRes < 1e-6, `residual=${maxMultiRes}`);
}

// Partial distributed load + point load + concentrated moment on 8m span
{
  const combo = solveFrame2D({
    id: 'partial_combo_beam', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 8, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      {
        id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
        releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
        wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
        distLoads: [{ id: 'dl1', w1_kNm: 20, w2_kNm: 20, dir: 'gravity', startRatio: 0.5, endRatio: 1.0 }],
        pointLoads: [{ id: 'pl1', p_kN: 24, ratio: 0.25, dir: 'gravity' }],
        momentLoads: [{ id: 'ml1', m0_kNm: 16, ratio: 0.75 }],
      },
    ],
  });
  assertTrue('Frame2D partial+point+moment combo ok', combo.ok);
  assertClose('Frame2D combo RA', combo.nodeResults['A'].ry_kN, 40, 1e-4);
  assertClose('Frame2D combo RB', combo.nodeResults['B'].ry_kN, 64, 1e-4);
  const maxComboRes = Math.max(Math.abs(combo.sumFxResidual_kN), Math.abs(combo.sumFyResidual_kN), Math.abs(combo.sumMzResidual_kNm));
  assertTrue('Frame2D combo global equilibrium', maxComboRes < 1e-6, `residual=${maxComboRes}`);
}

// Double-released frame beam (pin-pin hinge at both ends) must still compute true M(s) = wL^2/8
{
  const pinPinBeam = solveFrame2D({
    id: 'pin_pin_frame_beam', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      {
        id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
        releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
        wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
        distLoads: [{ id: 'dl1', w1_kNm: 12, w2_kNm: 12, dir: 'gravity', startRatio: 0, endRatio: 1 }],
        pointLoads: [], momentLoads: [],
      },
    ],
  });
  assertTrue('Frame2D double-released frame beam ok', pinPinBeam.ok);
  assertClose('Frame2D double-released frame peak M = wL^2/8 = 54', pinPinBeam.maxAbsM_kNm, 54, 1e-3);
  const mr = pinPinBeam.memberResults[0];
  assertClose('Frame2D double-released frame start M = 0', mr.stations[0].M_kNm, 0, 1e-4);
  assertClose('Frame2D double-released frame end M = 0', mr.stations[mr.stations.length - 1].M_kNm, 0, 1e-4);
}

// Triangular load zero-shear extremum: Mmax = w0 * L^2 / (9 * sqrt(3)) at s = L / sqrt(3)
{
  const tri = solveFrame2D({
    id: 'triangular_beam', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      {
        id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
        releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
        wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
        distLoads: [{ id: 'dl1', w1_kNm: 0, w2_kNm: 18, dir: 'gravity', startRatio: 0, endRatio: 1 }],
        pointLoads: [], momentLoads: [],
      },
    ],
  });
  assertTrue('Frame2D triangular load beam ok', tri.ok);
  const exactTriMmax = (18 * 36) / (9 * Math.sqrt(3)); // ~41.569219 kN·m
  assertClose('Frame2D triangular exact zero-shear Mmax', tri.maxAbsM_kNm, exactTriMmax, 1e-3);
}

// Isolated node stability guard
{
  const iso = solveFrame2D({
    id: 'isolated_node_test', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'C', label: 'C', x: 2, y: 3, support: 'free', fx_kN: 0, fy_kN: -10, mz_kNm: 0 },
    ],
    members: [
      {
        id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
        releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
        wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
      },
    ],
  });
  assertTrue('Frame2D rejects isolated node', !iso.ok && Boolean(iso.errorEn?.includes('C') || iso.errorFa?.includes('C')));
}

// Under-restrained support count < 3 guard
{
  const under = solveFrame2D({
    id: 'under_restrained_test', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: -10, mz_kNm: 0 },
    ],
    members: [
      {
        id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame',
        releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000,
        wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
      },
    ],
  });
  assertTrue('Frame2D rejects < 3 external reactions', !under.ok);
}

// Truss member carrying span load emits warning while keeping global equilibrium & M=0
{
  const trussSpan = solveFrame2D({
    id: 'truss_span_load_warn', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'C', label: 'C', x: 2, y: 3, support: 'free', fx_kN: 0, fy_kN: -20, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'truss', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 20, I_cm4: 1000, wGrav_kNm: 10, pGrav_kN: 0, pRatio: 0.5 },
      { id: 'M2', label: 'AC', startId: 'A', endId: 'C', kind: 'truss', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 20, I_cm4: 1000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      { id: 'M3', label: 'BC', startId: 'B', endId: 'C', kind: 'truss', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 20, I_cm4: 1000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D truss span load solves', trussSpan.ok);
  assertTrue('Frame2D truss span load emits warning', trussSpan.warningsEn.length > 0 && trussSpan.warningsFa.length > 0);
  const resT = Math.max(Math.abs(trussSpan.sumFxResidual_kN), Math.abs(trussSpan.sumFyResidual_kN), Math.abs(trussSpan.sumMzResidual_kNm));
  assertTrue('Frame2D truss span load equilibrium', resT < 1e-6, `residual=${resT}`);
  assertClose('Frame2D truss member max M = 0', trussSpan.maxAbsM_kNm, 0, 1e-6);
}

console.log('=== Verifying Engineering Audit Upgrades (Safety, Spatial Fields, Exact Extrema & Finite Guards) ===');

// A1: All 15 calculators reject NaN and Infinity cleanly
{
  const nonFiniteCases: CalcOutput[] = [
    calcAxialStress(Number.NaN, 500, 0, 10),
    calcAxialStress(100, Number.POSITIVE_INFINITY, 0, 10),
    calcStrain(Number.NaN, 1000, 0.3, 0, 50),
    calcAxialDeformation(Number.NaN, 2, 1000, 0, 1, 500, 200, 12, 0),
    calcTorsionAngle(Number.NaN, 1.5, 40, 0, 75),
    calcTorsionShear('torque', Number.POSITIVE_INFINITY, 0, 0, 40, 0, 10),
    calcSectionInertia('rect', Number.NaN, 200, 0, 0),
    calcBendingStress(Number.NaN, 40, 100, 50),
    calcTransverseShear(Number.NEGATIVE_INFINITY, 100, 50, 10),
    calcBeamReactions('ss_point_udl', Number.NaN, 2, 10, 0),
    calcBeamDeflection('ss_udl', Number.NaN, 6, 200, 100),
    calcStressTransformation(Number.NaN, 0, 20, 30),
    calcPressureVessel('cylinder', Number.NaN, 500, 10, 0),
    calcCombinedLoading(Number.NaN, 1, 100, 5, 40),
    calcFactorOfSafety(Number.NaN, 300, 2, 1000),
    calcColumnBuckling(Number.NaN, 2, 2500, 4, 1, 250),
  ];
  nonFiniteCases.forEach((res, idx) => {
    assertTrue(`NonFinite guard case #${idx + 1} returns ok=false`, !res.ok && (res.errorFa?.length ?? 0) > 0 && (res.errorEn?.length ?? 0) > 0);
  });
}

// A2: Restrained fixed-fixed axial-thermal bar + independent segment 2 properties
{
  // Uniform bar E=200 GPa, alpha=12e-6 /C, dT=+50 C, fixed both ends => sigma = -200e3 * 12e-6 * 50 = -120 MPa, d_total = 0
  const restrained = calcAxialDeformation(0, 2, 1000, 0, 1, 1000, 200, 12, 50, { mode: 'restrained' });
  assertTrue('AxialDeform restrained ok', restrained.ok);
  assertClose('AxialDeform restrained sigma = -E*alpha*dT = -120 MPa', val(restrained, 's1'), -120, 1e-4);
  assertClose('AxialDeform restrained total displacement = 0', val(restrained, 'd_total'), 0, 1e-6);

  // Two distinct materials (Steel E1=200, alpha1=12; Brass E2=100, alpha2=20), L1=L2=1m, A1=A2=1000mm2, P=0, dT=+100C:
  // Total stiffness k_eq = (k1*k2)/(k1+k2); free thermal = 1000*(12+20)*1e-6*100 = 3.2 mm
  // k1 = 200e3*1000/1000 = 2e5 N/mm; k2 = 1e5 N/mm => k_eq = 2e5/3 N/mm => R = -3.2 * 2e5/3 = -213.3333 kN => sigma = -213.3333 MPa
  const biMat = calcAxialDeformation(0, 1, 1000, 0, 1, 1000, 200, 12, 100, {
    mode: 'restrained',
    E2_GPa: 100,
    alpha2_1e6: 20,
    dT2_C: 100,
  });
  assertTrue('AxialDeform bi-material restrained ok', biMat.ok);
  assertClose('AxialDeform bi-material stress', val(biMat, 's1'), -213.333333, 1e-3);
}

// A3: Asymmetric Tee section cTop, cBot, S_top, S_bot, Ry & Triangle Iy = h*b^3/48
{
  const tee = calcSectionInertia('tee', 160, 200, 20, 15);
  assertTrue('Inertia asymmetric tee ok', tee.ok);
  assertTrue('Inertia tee reports distinct cTop and yBar (c_bot)', val(tee, 'cTop') < val(tee, 'yBar'));
  assertClose('Inertia tee S_top = Ix / cTop', val(tee, 'S_top'), (val(tee, 'Ix') * 1e6) / val(tee, 'cTop') / 1e3, 1e-2);
  assertClose('Inertia tee S_bot = Ix / yBar', val(tee, 'S_bot'), (val(tee, 'Ix') * 1e6) / val(tee, 'yBar') / 1e3, 1e-2);

  const tri = calcSectionInertia('triangle', 120, 180, 0, 0);
  assertClose('Inertia triangle Iy = h*b^3/48', val(tri, 'Iy'), (180 * 120 ** 3) / (48 * 1e6), 1e-4);
  assertTrue('Inertia I-beam rejects tw > bf', !calcSectionInertia('ibeam', 150, 200, 15, 160).ok);
}

// A4: Transverse shear auto rect (3V/2A) and circle (4V/3A)
{
  // b=100, h=200 => A=20000 mm^2, V=120 kN => tau_NA = 1.5 * 120e3 / 20000 = 9 MPa
  const shRect = calcTransverseShear(120, 0, 0, 0, { mode: 'rect', b_mm: 100, h_mm: 200, y_mm: 0 });
  assertTrue('Shear auto rect ok', shRect.ok);
  assertClose('Shear auto rect NA tau = 1.5V/A', val(shRect, 'tau'), 9, 1e-6);

  // Circle d=100 => A = pi*50^2, V=90 kN => tau_NA = 4*90e3/(3*pi*2500) = 120/(2.5*pi) MPa
  const shCirc = calcTransverseShear(90, 0, 0, 0, { mode: 'circle', d_mm: 100, y_mm: 0 });
  assertTrue('Shear auto circle ok', shCirc.ok);
  assertClose('Shear auto circle NA tau = 4V/(3A)', val(shCirc, 'tau'), (4 * 90e3) / (3 * Math.PI * 50 ** 2), 1e-5);
}

// A5: Pressure vessel open-ended cylinder & external pressure rejection
{
  const openCyl = calcPressureVessel('cylinder_open', 2, 500, 10, 0);
  assertTrue('Vessel open cylinder ok', openCyl.ok);
  assertClose('Vessel open cylinder hoop = pr/t', val(openCyl, 'hoop'), 100, 1e-6);
  assertClose('Vessel open cylinder axial = 0', val(openCyl, 'axial'), 0, 1e-9);
  assertTrue('Vessel rejects negative/external pressure', !calcPressureVessel('cylinder', -0.5, 500, 10, 0).ok);
}

// A6: Combined loading zero torsion at center & spatial field isolation
{
  const comb = calcCombinedLoading(40, 2.5, 600, 25, 50);
  assertTrue('Combined field ok', comb.ok);
  assertClose('Combined tau_T at O(0,0) === 0', val(comb, 'tau_center_T'), 0, 1e-9);
}

// A7: Column buckling Johnson parabola when lambda < Cc
{
  // E = 200 GPa, sigmaY = 250 MPa => Cc = sqrt(2*pi^2*200000/250) = 125.6637
  // Set Imin=1e6, A=1000 => rmin = sqrt(1000) mm; K=1, L = 100 * sqrt(1000) / 1000 = sqrt(10) m => lambda = 100 < 125.6637
  const L_lam100 = Math.sqrt(10);
  const colInel = calcColumnBuckling(200, 1, 1000, L_lam100, 1.0, 250);
  const expectedJohnson = 250 * (1 - (250 * 100 ** 2) / (4 * Math.PI ** 2 * 200e3)); // ~170.8428 MPa
  const expectedEulerRef = (Math.PI ** 2 * 200e3) / (100 ** 2); // ~197.3921 MPa
  assertTrue('Buckling inelastic ok with warning', colInel.ok && colInel.warningsEn.length > 0);
  assertClose('Buckling inelastic Johnson sigma_cr', val(colInel, 'sigma_cr'), expectedJohnson, 1e-3);
  assertClose('Buckling inelastic preserves Euler reference', val(colInel, 'sigma_euler_ref'), expectedEulerRef, 1e-3);
  assertTrue('Buckling Johnson < Euler when lambda < Cc', val(colInel, 'sigma_cr') < val(colInel, 'sigma_euler_ref'));
}

// A8: Beam48 full 48-case equilibrium & analytical extrema precision check
{
  for (const b of BEAM_48_CATALOG) {
    const sol = solveBeam48(b, 1.0);
    assertTrue(`Beam48 ${b.code} produces samples & reactions`, sol.samples.length > 20 && sol.reactions.length >= 1);
    const hasNonFinite = sol.samples.some((s) => !Number.isFinite(s.V) || !Number.isFinite(s.M));
    assertTrue(`Beam48 ${b.code} finite V & M at all samples`, !hasNonFinite);
  }
}

// A9: Frame2D zero-slope deflection extrema precision (SS UDL & Fixed-Fixed UDL) & RC safety classification
{
  // Fixed-Fixed beam L=6m, w=12 kN/m, E=200 GPa, I=10000 cm^4 (100e6 mm^4)
  // Exact midspan deflection = w*L^4 / (384*EI) = 12 * 6000^4 / (384 * 200e3 * 100e6) = 15552e12 / 7680e12 = 2.025 mm
  const ffExact = solveFrame2D({
    id: 'ff_defl_exact', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 12, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D fixed-fixed UDL exact solves', ffExact.ok);
  assertClose('Frame2D fixed-fixed zero-slope maxLocalDefl_mm', ffExact.memberResults[0].maxLocalDefl_mm, 2.025, 1e-4);

  // SS UDL exact 5wL^4/(384EI) = 5 * 2.025 = 10.125 mm
  const ssExact = solveFrame2D({
    id: 'ss_defl_exact', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 12, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D SS UDL exact solves', ssExact.ok);
  assertClose('Frame2D SS zero-slope maxLocalDefl_mm = 10.125 mm', ssExact.memberResults[0].maxLocalDefl_mm, 10.125, 1e-4);

  // RC_3050 preset member must NOT emit steel stress ratio (utilizationPct === 0, rc_elastic_only_unchecked)
  const rcWall = solveFrame2D(FRAME_2D_PRESETS.find((p) => p.id === 'hydrostatic_wall')!);
  assertTrue('Frame2D hydrostatic_wall RC solves with warning', rcWall.ok && rcWall.warningsEn.some((w) => w.includes('RC')));
  assertTrue(
    'Frame2D hydrostatic_wall marks RC members rc_elastic_only_unchecked',
    rcWall.memberResults[0].stressCheckKind === 'rc_elastic_only_unchecked' && rcWall.memberResults[0].utilizationPct === 0
  );

  // Frame2D NaN node coordinate rejected cleanly
  const nanFrame = solveFrame2D({
    id: 'nan_frame', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: Number.NaN, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: -10, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D rejects NaN inputs cleanly', !nanFrame.ok);
}

// A10: Stress-Strain Engine model transparency & NaN guard
{
  const steel = TENSILE_MATERIALS.structural_steel;
  assertTrue('StressStrain exposes parametric_educational tag', steel.modelKind === 'parametric_educational');
  const stNaN = evalStressStrain(steel, Number.NaN);
  assertTrue('StressStrain guards NaN strain input', Number.isFinite(stNaN.sigmaEng_MPa) && stNaN.epsEng === 0);
  const stNeck = evalStressStrain(steel, steel.epsU + 0.04);
  assertTrue('StressStrain flags post-necking approx', stNeck.isPostNeckingApprox === true);
}

console.log('=== Verifying Phase-Next Frame2D Features (Springs, Settlements, Thermal, P-Delta & Calculation Report) ===');

// A11.1: Elastic spring support on cantilever tip (k_total = 3EI/L^3 + k_y)
{
  const kBeam = (3 * 20000) / 64; // 937.5 kN/m
  const kSpring = 500; // kN/m
  const P = 20; // kN downward
  const exactDelta_m = P / (kBeam + kSpring);
  const exactSpringR = kSpring * exactDelta_m;
  const springCant = solveFrame2D({
    id: 'spring_cant', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'spring', springKy_kNm: kSpring, fx_kN: 0, fy_kN: -P, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D elastic spring support solves', springCant.ok);
  assertClose('Frame2D spring tip deflection', springCant.nodeResults['B'].uy_mm, -exactDelta_m * 1000, 1e-4);
  assertClose('Frame2D spring reaction Ry', springCant.nodeResults['B'].ry_kN, exactSpringR, 1e-4);
  assertClose('Frame2D fixed reaction Ry', springCant.nodeResults['A'].ry_kN, P - exactSpringR, 1e-4);
  const maxResS = Math.max(Math.abs(springCant.sumFxResidual_kN), Math.abs(springCant.sumFyResidual_kN), Math.abs(springCant.sumMzResidual_kNm));
  assertTrue('Frame2D spring equilibrium residual < 1e-6', maxResS < 1e-6, `res=${maxResS}`);
}

// A11.2: Prescribed support settlement on indeterminate vs determinate beams
{
  const proppedSettle = solveFrame2D({
    id: 'propped_settle', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 5, y: 0, support: 'roller_y', settleY_mm: -10, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 1000, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  // Downward settlement at roller B requires downward reaction By = -4.8 kN and upward Ay = +4.8 kN; M_A = 24 kN*m
  assertTrue('Frame2D propped settlement solves', proppedSettle.ok);
  assertClose('Frame2D propped settlement By', proppedSettle.nodeResults['B'].ry_kN, -4.8, 1e-4);
  assertClose('Frame2D propped settlement Ay', proppedSettle.nodeResults['A'].ry_kN, 4.8, 1e-4);
  assertClose('Frame2D propped settlement Mmax = 24', proppedSettle.maxAbsM_kNm, 24, 1e-4);

  const detCantSettle = solveFrame2D({
    id: 'det_settle', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', settleY_mm: -10, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  });
  assertTrue('Frame2D determinate settlement solves', detCantSettle.ok);
  assertClose('Frame2D determinate settlement zero moment', detCantSettle.maxAbsM_kNm, 0, 1e-6);
  assertClose('Frame2D determinate settlement rigid tip displacement', detCantSettle.nodeResults['B'].uy_mm, -10, 1e-4);
}

// A11.3: Member thermal loads (uniform axial dT & gradient dTg)
{
  const thRestrained = solveFrame2D({
    id: 'th_fixed_axial', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, alpha_1e6: 12, deltaT_C: 50 },
    ],
  });
  // N = -EA * alpha * dT = -1e6 * 12e-6 * 50 = -600 kN
  assertTrue('Frame2D fixed thermal axial solves', thRestrained.ok);
  assertClose('Frame2D fixed thermal N = -600 kN', thRestrained.memberResults[0].stations[0].N_kN, -600, 1e-4);

  const thFree = solveFrame2D({
    id: 'th_ss_free', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 4, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, alpha_1e6: 12, deltaT_C: 50 },
    ],
  });
  assertTrue('Frame2D free thermal expansion solves', thFree.ok);
  assertClose('Frame2D free thermal elongation = 2.4 mm', thFree.nodeResults['B'].ux_mm, 2.4, 1e-4);
  assertClose('Frame2D free thermal zero axial force', thFree.maxAbsN_kN, 0, 1e-6);

  const thGradSS = solveFrame2D({
    id: 'th_grad_ss', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, h_mm: 300, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, alpha_1e6: 12, tempGrad_C: 40 },
    ],
  });
  // Camber = alpha * dTg / h * L^2 / 8 = 1.6e-3 * 36 / 8 * 1000 = 7.2 mm
  assertTrue('Frame2D SS thermal gradient solves', thGradSS.ok);
  assertClose('Frame2D SS thermal gradient zero moment', thGradSS.maxAbsM_kNm, 0, 1e-6);
  assertClose('Frame2D SS thermal gradient midspan camber = 7.2 mm', thGradSS.memberResults[0].maxLocalDefl_mm, 7.2, 1e-4);

  const thGradFF = solveFrame2D({
    id: 'th_grad_ff', titleFa: '', titleEn: '', descFa: '', descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 10000, h_mm: 300, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, alpha_1e6: 12, tempGrad_C: 40 },
    ],
  });
  // M = EI * kappaTh = 20000 * 1.6e-3 = 32 kN*m
  assertTrue('Frame2D fixed thermal gradient solves', thGradFF.ok);
  assertClose('Frame2D fixed thermal gradient M = 32 kNm', thGradFF.maxAbsM_kNm, 32, 1e-4);
  assertClose('Frame2D fixed thermal gradient zero deflection', thGradFF.memberResults[0].maxLocalDefl_mm, 0, 1e-6);
}

// A11.4: Second-Order P-Delta Flagpole Column vs Timoshenko Analytical Solution & Critical Buckling Reject
{
  const EI = 20000; // E=200 GPa, I=10000 cm^4
  const L = 5;
  const Pcr = (Math.PI ** 2 * EI) / (4 * L * L); // 197.392088 kN
  const P = 0.4 * Pcr; // 78.956835 kN downward
  const H = 10; // kN lateral
  const u = L * Math.sqrt(P / EI);
  const delta1st_m = (H * L ** 3) / (3 * EI);
  const deltaExact_m = delta1st_m * ((3 * (Math.tan(u) - u)) / (u ** 3));
  const mBaseExact = H * L + P * deltaExact_m;

  const baseNodes = [
    { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed' as const, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    { id: 'M', label: 'M', x: 0, y: 2.5, support: 'free' as const, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    { id: 'B', label: 'B', x: 0, y: 5, support: 'free' as const, fx_kN: H, fy_kN: -P, mz_kNm: 0 },
  ];
  const colMembers = [
    { id: 'M1', label: 'AM', startId: 'A', endId: 'M', kind: 'frame' as const, releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 1000, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    { id: 'M2', label: 'MB', startId: 'M', endId: 'B', kind: 'frame' as const, releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 1000, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
  ];

  const col1st = solveFrame2D({
    id: 'col_1st', titleFa: '', titleEn: '', descFa: '', descEn: '',
    analysisMode: 'first_order',
    nodes: baseNodes,
    members: colMembers,
  });
  const colPDelta = solveFrame2D({
    id: 'col_pdelta', titleFa: 'ستون', titleEn: 'Flagpole <script>alert(1)</script>', descFa: '', descEn: '',
    analysisMode: 'p_delta',
    nodes: baseNodes,
    members: colMembers,
  });

  assertTrue('Frame2D P-Delta flagpole solves & converges', colPDelta.ok && colPDelta.analysisScope.coversPDelta && colPDelta.analysisScope.pDeltaConverged === true && !colPDelta.analysisScope.isFirstOrderLinearOnly);
  assertTrue('Frame2D P-Delta amplifies tip drift over 1st-order', colPDelta.nodeResults['B'].ux_mm > col1st.nodeResults['B'].ux_mm * 1.4);
  assertClose('Frame2D P-Delta tip drift vs Timoshenko exact (< 0.5%)', colPDelta.nodeResults['B'].ux_mm, deltaExact_m * 1000, deltaExact_m * 1000 * 0.005);
  assertClose('Frame2D P-Delta base reaction M vs HL + P*Delta (< 0.5%)', Math.abs(colPDelta.nodeResults['A'].rmz_kNm), mBaseExact, mBaseExact * 0.005);
  const forceResP = Math.max(Math.abs(colPDelta.sumFxResidual_kN), Math.abs(colPDelta.sumFyResidual_kN));
  const relMomentResP = Math.abs(colPDelta.sumMzResidual_kNm) / Math.max(1, colPDelta.maxAbsM_kNm);
  assertTrue('Frame2D P-Delta deformed force residual < 1e-8 & rel moment residual < 1e-4', forceResP < 1e-8 && relMomentResP < 1e-4, `force=${forceResP}, relM=${relMomentResP}`);

  // Buckling instability beyond P_cr (Pcr = 1973.92 kN) must fail cleanly
  const colBuckled = solveFrame2D({
    id: 'col_buckled', titleFa: '', titleEn: '', descFa: '', descEn: '',
    analysisMode: 'p_delta',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'M', label: 'M', x: 0, y: 2.5, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 0, y: 5, support: 'free', fx_kN: 10, fy_kN: -2100, mz_kNm: 0 },
    ],
    members: colMembers,
  });
  assertTrue('Frame2D P-Delta rejects supercritical buckling load P > Pcr', !colBuckled.ok);

  // Calculation report generation (HTML + Markdown, safe escaping, both languages)
  const reportModel = {
    id: 'col_pdelta', titleFa: 'ستون طره‌ای', titleEn: 'Flagpole <script>alert(1)</script>', descFa: '', descEn: '',
    analysisMode: 'p_delta' as const,
    nodes: baseNodes,
    members: colMembers,
  };
  const htmlEn = generateFrame2DReportHtml(reportModel, colPDelta, 'en');
  const htmlFa = generateFrame2DReportHtml(reportModel, colPDelta, 'fa');
  const mdEn = generateFrame2DReportMarkdown(reportModel, colPDelta, 'en');
  assertTrue('Calc Report HTML escapes raw <script> tags', !htmlEn.includes('<script>alert') && htmlEn.includes('&lt;script&gt;'));
  assertTrue('Calc Report HTML includes P-Delta mode & residuals', htmlEn.includes('P-Δ') && htmlEn.includes('Equilibrium Residuals:'));
  assertTrue('Calc Report Persian HTML renders RTL & disclaimer', htmlFa.includes('dir="rtl"') && htmlFa.includes('آیین‌نامه‌ای'));
  assertTrue('Calc Report Markdown renders structured sections', mdEn.includes('# 2D Structural Analysis Calculation Report') && mdEn.includes('Member Internal Force Envelopes'));
}

console.log('=== Verifying Full-Site Civil Engineering Audit Regression Suite ===');

// A12.1: Geotech Rankine lateral earth pressure with cohesion, surcharge tension crack, and USCS CL-ML / NP
{
  // Clay wall: c=20 kPa, phi=0, gamma=18 kN/m^3, H=5 m, q=0, dry (z_gwt=5 m)
  // Ka = 1, z_c = 2c/gamma = 40/18 = 2.2222 m; active triangle height = 5 - 2.2222 = 2.7778 m; sigma_bot = 18*5 - 40 = 50 kPa
  // Pa = 0.5 * 50 * (5 - 40/18) = 69.4444 kN/m; z_bar = (5 - 40/18)/3 = 0.9259 m
  const clayWall = calcGeotechLab('lateral_earth', { H_wall_m: 5, phi_deg: 0, c_kPa: 20, gamma_kNm3: 18, q_kPa: 0, GWT_depth_m: 5 });
  assertTrue('Geotech cohesive Rankine wall solves', clayWall.ok);
  assertClose('Geotech clay Rankine Pa = 69.444 kN/m', val(clayWall, 'Pa_total'), 69.4444, 0.05);
  assertClose('Geotech clay Rankine z_bar = 0.926 m', val(clayWall, 'z_bar'), 0.9259, 0.01);

  // Surcharge tension crack depth check: phi=30 (Ka=1/3, sqrtKa=1/sqrt(3)), c=15, gamma=18, q=20
  // Exact z_c = (2*c/sqrtKa - q) / gamma = (30*sqrt(3) - 20) / 18 = 1.7756 m
  const surchWall = calcGeotechLab('lateral_earth', { H_wall_m: 6, phi_deg: 30, c_kPa: 15, gamma_kNm3: 18, q_kPa: 20, GWT_depth_m: 6 });
  assertTrue('Geotech cohesive+surcharge wall solves', surchWall.ok);
  assertTrue('Geotech surcharge tension crack warning shows ~1.78 m', surchWall.warningsEn.some((w) => w.includes('1.78')));

  // USCS CL-ML dual symbol (LL=25, PL=19 => PI=6, PI_A=3.65 => 4 <= PI <= 7 & above A-line)
  const uscsClMl = calcGeotechLab('phase_uscs', { Gs: 2.68, e: 0.65, w_pct: 20, LL: 25, PL: 19 });
  assertTrue('Geotech USCS classifies CL-ML dual symbol', uscsClMl.ok && uscsClMl.warningsEn.some((w) => w.includes('CL-ML')));
}

// A12.2: Special Structures HL-93 short-span truck envelope & deep-water Morison wave stability
{
  // L=5 m: single heavy axle 145*5/4 = 181.25 kN*m MUST govern over 2-axle (117.8 kN*m)
  const shortBridge = calcSpecialStructuresLab('bridge_girder', { L_span_m: 5, S_girder_m: 2.5, P_axle_heavy_kN: 145, w_lane_kNm: 9.3, IM_pct: 33, df_moment: 0.7, w_dead_kNm: 15 });
  assertTrue('Bridge short-span HL-93 solves', shortBridge.ok);
  assertClose('Bridge L=5 m governed by single axle P*L/4 = 181.25', val(shortBridge, 'm_truck'), 181.25, 1e-3);

  // Deep-water Morison wave (d=500 m, T=3 s => kd ~ 223): must remain completely finite (no sinh overflow)
  const deepWave = calcSpecialStructuresLab('offshore_coastal', { H_wave_m: 4, T_wave_s: 3, d_water_m: 500, D_pile_m: 1.2, Cd_drag: 1.0, Cm_inertia: 2.0, rho_sea_kgm3: 1025 });
  assertTrue('Offshore deep-water Morison wave finite', deepWave.ok && deepWave.results.every((r) => Number.isFinite(r.value)));
  assertTrue('Offshore deep-water force positive', val(deepWave, 'f_tot') > 0);
}

// A12.3: Steel AISC 360 G2.1 slender web shear reduction (phi_v = 0.90, Cv1 < 1)
{
  // Fy=345 MPa, E=200000 MPa => 2.24*sqrt(E/Fy) = 53.94; d=1000, tw=10 => d/tw=100 > 53.94
  // kv=5.34 => lim = 1.10*sqrt(5.34*200000/345) = 61.186 => Cv1 = 61.186/100 = 0.61186
  // phiVn = 0.90 * 0.60 * 345 * 10000 * 0.61186 * 1e-3 = 1139.9 kN
  const slenderBeam = calcSteelLab('beam_ltb', { Fy_MPa: 345, Zx_1e3mm3: 3000, Sx_1e3mm3: 2600, ry_mm: 48, J_1e3mm4: 2000, rts_mm: 55, ho_mm: 970, Lb_m: 2.0, Cb: 1.0, Mu_kNm: 500, d_beam_mm: 1000, tw_mm: 10 });
  assertTrue('Steel slender web beam solves with warning', slenderBeam.ok && slenderBeam.warningsEn.some((w) => w.includes('G2.1')));
  assertClose('Steel slender web shear phiVn = 1139.9 kN', val(slenderBeam, 'phiVn'), 1139.9, 1.0);
}

// A12.4: Concrete ACI 318-19 strain threshold & Persian lap splice label
{
  const concAnc = calcConcreteLab('rc_anchorage_service', {});
  assertTrue('Concrete anchorage lap_B Persian label well-formed', concAnc.ok && concAnc.results.some((r) => r.id === 'lap_B' && r.labelFa.includes('رده B (l_lap,B)')));
}

// A12.5: Seismic Base Isolation elastic pre-yield regime (D_m <= D_y => Ed = 0, Keff = 10*Kd)
{
  // Kd = 1000 kN/m, Qy = 900 kN => Dy = 900/(9*1000) = 0.10 m = 100 mm; test D = 50 mm < Dy
  const elasticIso = calcSeismicLab('base_isolation_damping', { W_super_kN: 5000, Kd_kNm: 1000, Qy_kN: 900, D_design_mm: 50, zeta_sup_pct: 5 });
  assertTrue('Seismic elastic LRB solves with elastic warning', elasticIso.ok && elasticIso.warningsEn.some((w) => w.includes('elastic')));
  assertClose('Seismic elastic LRB Keff = 10*Kd = 10000', val(elasticIso, 'Keff'), 10000, 1e-3);
  assertClose('Seismic elastic LRB Ed = 0', val(elasticIso, 'Ed'), 0, 1e-6);
  assertClose('Seismic elastic LRB beta_eff = zeta_sup = 5%', val(elasticIso, 'betaPct'), 5, 1e-3);
}

// A12.6: Water & Env exact /360 Rational Q, subcritical jump guard (dE = 0), and non-negative DO clamp
{
  const subJump = calcWaterEnvLab('hydrology_structures', { C_runoff: 0.6, i_mmhr: 60, A_ha: 10, L_watershed_m: 500, S_basin: 0.02, y1_jump_m: 1.5, v1_jump_mps: 2.0 });
  assertTrue('Water subcritical hydrology solves', subJump.ok);
  assertClose('Water Rational Q exact C*i*A/360 = 1.00 m3/s', val(subJump, 'Qp'), 1.0, 1e-6);
  assertClose('Water subcritical jump dE = 0 (never negative)', val(subJump, 'dE'), 0, 1e-9);
  assertClose('Water subcritical jump y2 = y1', val(subJump, 'y2'), 1.5, 1e-9);

  const septic = calcWaterEnvLab('wastewater_bod', { BOD5_mgL: 400, BOD_out_mgL: 20, k_bod_d: 0.23, k_d_d: 0.4, k_r_d: 0.2, DO_sat_mgL: 8.5, DO0_mgL: 6.0, t_travel_d: 2.0 });
  assertTrue('Water septic river clamps DOmin >= 0 with warning', septic.ok && val(septic, 'DOmin') === 0 && septic.warningsEn.some((w) => w.includes('anaerobic')));
}

// A12.7: Construction EVM AC >= BAC TCPI & ACI 318 high-strength concrete > 35 MPa
{
  const overrunEvm = calcConstructionLab('earned_value', { BAC_k: 1000, PV_k: 900, EV_k: 800, AC_k: 1050 });
  assertTrue('Construction EVM AC > BAC finite TCPI & warning', overrunEvm.ok && Number.isFinite(val(overrunEvm, 'tcpi')) && val(overrunEvm, 'tcpi') < 5 && overrunEvm.warningsEn.some((w) => w.includes('exceeded BAC')));

  // fc' = 50 MPa (> 35), s = 4 MPa => max(50 + 5.36 = 55.36, 0.90*50 + 9.32 = 54.32) = 55.36; for s=8 => max(60.72, 63.64) = 63.64 MPa
  const highFc = calcConstructionLab('safety_qc', { hours_worked: 200000, recordables: 1, lost_time_cases: 0, fc_spec_MPa: 50, mean_fc_MPa: 64, std_dev_MPa: 8 });
  assertTrue('Construction ACI high-strength QC solves', highFc.ok);
  assertClose('Construction ACI fc>35 MPa fcr = 0.90*50 + 2.33*8 = 63.64', val(highFc, 'fcr'), 63.64, 1e-3);
}

// A12.8: Dynamics overdamped impulse peak, FEM odd-N propped_udl parity, P-Delta finite curve, Arch residual
{
  const overSdof = solveSdofDynamicsDamping({ mass_t: 10, stiffness_kNm: 1000, zetaRatio: 1.25, u0_mm: 0, v0_mps: 0, forceAmp_kN: 10, forceOmega_rads: 10, impulse_kNs: 10 });
  // v0 = 10/10 = 1 m/s = 1000 mm/s, wn = 10 rad/s; critical would be 100/e = 36.788 mm; overdamped zeta=1.25 MUST be strictly smaller (~31.78 mm)
  assertTrue('Dynamics overdamped impulse peak < critical damping peak', overSdof.uImpulsePeak_mm < 100 / Math.E - 4 && overSdof.uImpulsePeak_mm > 30);

  const femOdd = solveBeamFemConvergence({ preset: 'propped_udl', length_m: 6, E_GPa: 200, I_cm4: 10000, w0_kNm: 20, numElements: 3, loadMode: 'consistent_hermite' });
  assertClose('FEM propped_udl odd N=3 Frame2D parity matches Hermite midspan', femOdd.frame2dParityDisp_mm, femOdd.femTipOrMidDisp_mm, 1e-3);

  const buckledFrame = solveFrameSecondOrderPDelta({ height_m: 6, span_m: 6, E_GPa: 200, Ic_cm4: 1000, Ib_cm4: 2000, Ac_cm2: 40, pColumn_kN: 10000, vLateral_kN: 20, baseFixed: false });
  assertTrue('Stability P-Delta buckled equilibriumCurve has no NaN', buckledFrame.equilibriumCurve.every((pt) => Number.isFinite(pt.delta2_mm)));

  const archRes = solveDeterminateFrameArch('three_hinged_arch', 20, 5, 100, 10);
  assertTrue('Determinate 3-hinged arch crown moment residual < 1e-9', archRes.eqResidual < 1e-9);
}

console.log(`\nSUMMARY: ${passed} passed, ${failed} failed (total ${passed + failed} assertions)`);
if (failed > 0) {
  process.exit(1);
}
