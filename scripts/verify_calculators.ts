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

  // T3: Fixed-fixed UDL is 1/5 of simply supported UDL!
  const tSS = calcBeamDeflection('ss_udl', 15, 6, 200, 100);
  const tFF = calcBeamDeflection('fixed_udl', 15, 6, 200, 100);
  assertClose('BeamDeflect T3 fixed UDL = 1/5 SS UDL', val(tSS, 'vMax') / val(tFF, 'vMax'), 5.0, 1e-5);
  assertClose('BeamDeflect T3 fixed thetaMax=0', val(tFF, 'thetaMax'), 0, 1e-9);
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
  assertTrue('Vessel T1 ok without r/t warning', t1.ok && t1.warningsEn.length === 0);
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
  assertClose('Combined T1 vM = s1', val(t1, 'vm'), val(t1, 's1'), 1e-4);

  // T2: Pure torsion T -> von Mises identity sqrt(3)*tau
  const t2 = calcCombinedLoading(0, 0, 500, 0, 50);
  assertClose('Combined T2 pure torsion vM = sqrt(3)*tau', val(t2, 'vm'), Math.sqrt(3) * val(t2, 'tau_T'), 1e-4);

  // T3: Axial + Bending + Torsion superposition check
  const t3 = calcCombinedLoading(50, 1.5, 400, 10, 50);
  assertTrue('Combined T3 s1 > sigma_x > 0', val(t3, 's1') > val(t3, 'sigma_x') && val(t3, 'sigma_x') > 0);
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
  assertTrue('Buckling T1 elastic', t1.ok && t1.warningsEn.length === 0);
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

console.log(`\nSUMMARY: ${passed} passed, ${failed} failed (total ${passed + failed} assertions)`);
if (failed > 0) {
  process.exit(1);
}
