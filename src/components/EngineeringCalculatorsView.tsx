import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  PanelRight,
  RotateCcw,
  Sigma,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { TextbookMath, RichMathText } from './TextbookMath';
import { EngineeringDiagram } from './EngineeringDiagram';
import { Frame2DAnalyzer } from './Frame2DAnalyzer';
import { StaticsLessonDiagram } from './StaticsLessonDiagram';
import { StructuralDiagram } from './StructuralDiagram';
import { GeotechDiagram } from './GeotechDiagram';
import { HighwayDiagram } from './HighwayDiagram';
import { calcStaticsLab, type StaticsModeId } from '../lib/statics_calculator';
import { calcStructuralLab, type StructuralLabModeId } from '../lib/structural_analysis_calculator';
import { calcGeotechLab, type GeotechModeId } from '../lib/geotech_calculator';
import { calcHighwayLab, type HighwayModeId } from '../lib/highway_calculator';
import type { DiagramType } from '../data/module_specs';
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
  InertiaShapeType,
  BeamReactionType,
  DeflectionCaseId,
  VesselType,
} from '../lib/mechanics_calculators';

export type CalculatorId =
  | 'axial_stress'
  | 'strain'
  | 'axial_deform'
  | 'torsion_angle'
  | 'torsion_shear'
  | 'section_inertia'
  | 'bending_stress'
  | 'transverse_shear'
  | 'beam_reactions'
  | 'beam_deflection'
  | 'stress_transform'
  | 'pressure_vessel'
  | 'combined_load'
  | 'factor_safety'
  | 'column_buckling'
  | 'frame_2d'
  | 'statics_lab'
  | 'structural_lab'
  | 'geotech_lab'
  | 'highway_lab';

interface CalcMeta {
  id: CalculatorId;
  num: string;
  fa: string;
  en: string;
  chapterRef: string;
  defaults: Record<string, number | string>;
}

export const CALCULATORS: CalcMeta[] = [
  { id: 'axial_stress', num: '01', fa: 'تنش محوری و اتکایی', en: 'Axial & Bearing Stress', chapterRef: 'Ch. 1', defaults: { P_kN: 80, A_mm2: 800, dHole_mm: 16, t_mm: 10 } },
  { id: 'strain', num: '02', fa: 'کرنش نرمال و برشی', en: 'Normal & Shear Strain', chapterRef: 'Ch. 2', defaults: { deltaL_mm: 1.5, L0_mm: 1200, nu: 0.3, deltaS_mm: 0.4, h_mm: 200 } },
  { id: 'axial_deform', num: '03', fa: 'تغییرطول محوری و حرارتی', en: 'Axial & Thermal Deformation', chapterRef: 'Ch. 5', defaults: { mode_axial: 'free', N1_kN: 60, L1_m: 1.5, A1_mm2: 600, N2_kN: -30, L2_m: 1.0, A2_mm2: 400, E_GPa: 200, E2_GPa: 200, alpha_1e6: 12, alpha2_1e6: 12, dT_C: 40, dT2_C: 40 } },
  { id: 'torsion_angle', num: '04', fa: 'زاویه پیچش شفت', en: 'Shaft Angle of Twist', chapterRef: 'Ch. 6', defaults: { T_Nm: 900, L_m: 1.8, dOut_mm: 50, dIn_mm: 24, G_GPa: 77 } },
  { id: 'torsion_shear', num: '05', fa: 'تنش برشی پیچشی و توان', en: 'Torsional Shear & Power', chapterRef: 'Ch. 6', defaults: { mode: 'torque', T_Nm: 850, power_kW: 45, rpm: 600, dOut_mm: 50, dIn_mm: 0, rho_mm: 25 } },
  { id: 'section_inertia', num: '06', fa: 'ممان اینرسی و مدول مقطع', en: 'Moment of Inertia & Section', chapterRef: 'App. A', defaults: { shape: 'tee', b_mm: 140, h_mm: 120, t1_mm: 20, t2_mm: 16 } },
  { id: 'bending_stress', num: '07', fa: 'تنش خمشی در تیرها', en: 'Beam Bending Stress', chapterRef: 'Ch. 8', defaults: { M_kNm: 24, I_1e6mm4: 45, c_mm: 100, y_mm: 100 } },
  { id: 'transverse_shear', num: '08', fa: 'تنش برشی عرضی و شار', en: 'Transverse Shear & Flow', chapterRef: 'Ch. 9', defaults: { shearGeom: 'manual', V_kN: 60, Q_1e3mm3: 320, I_1e6mm4: 45, t_mm: 10, b_mm: 100, h_mm: 200, d_mm: 100, y_mm: 0 } },
  { id: 'beam_reactions', num: '09', fa: 'واکنش تکیه‌گاه و V/M', en: 'Beam Reactions & Max V/M', chapterRef: 'Ch. 7', defaults: { beamType: 'ss_point_udl', L_m: 6, a_m: 2, P_kN: 30, w_kNm: 8 } },
  { id: 'beam_deflection', num: '10', fa: 'خیز و شیب بیشینه تیر', en: 'Beam Deflection & Slope', chapterRef: 'Ch. 10', defaults: { caseId: 'ss_udl', loadVal: 18, L_m: 5, E_GPa: 200, I_1e6mm4: 45 } },
  { id: 'stress_transform', num: '11', fa: 'تبدیل تنش و دایره مور', en: "Stress Transform & Mohr's", chapterRef: 'Ch. 12', defaults: { sx_MPa: 80, sy_MPa: -20, txy_MPa: 40, theta_deg: 25 } },
  { id: 'pressure_vessel', num: '12', fa: 'مخازن تحت فشار (جدارنازک/ضخیم)', en: 'Pressure Vessels', chapterRef: 'Ch. 14', defaults: { vesselType: 'cylinder', p_MPa: 2.4, rIn_mm: 400, t_mm: 12, weldBeta_deg: 35 } },
  { id: 'combined_load', num: '13', fa: 'بارگذاری ترکیبی روی شفت', en: 'Combined Loading Analysis', chapterRef: 'Ch. 15', defaults: { N_kN: 45, M_kNm: 1.8, T_Nm: 900, V_kN: 18, d_mm: 60 } },
  { id: 'factor_safety', num: '14', fa: 'ضریب اطمینان و تعیین ابعاد', en: 'Factor of Safety & Sizing', chapterRef: 'Ch. 4', defaults: { P_kN: 95, sigmaFail_MPa: 250, targetFS: 1.8, actualArea_mm2: 750 } },
  { id: 'column_buckling', num: '15', fa: 'کمانش ستون (اویلر / جانسون)', en: 'Column Buckling (Euler/Johnson)', chapterRef: 'Adv.', defaults: { E_GPa: 200, Imin_1e6mm4: 15.3, A_mm2: 5860, L_m: 4.5, K: 1.0, sigmaY_MPa: 250 } },
  { id: 'frame_2d', num: '16', fa: 'تحلیل قاب و خرپای دوبعدی (FEM)', en: '2D Frame & Truss FEA', chapterRef: 'FEM', defaults: {} },
  { id: 'statics_lab', num: '17', fa: 'آزمایشگاه استاتیک (بردار، لنگر، تعادل، اصطکاک)', en: 'Statics Lab (Vectors, Moment, Eq., Friction)', chapterRef: 'Statics', defaults: { staticsMode: 'resultant', F1_kN: 40, theta1_deg: 30, F2_kN: 30, theta2_deg: 120, F3_kN: 25, theta3_deg: -60, Fx_kN: 12, Fy_kN: -20, x_m: 3.0, y_m: 1.5, Fc_kN: 15, dCouple_m: 0.8, L_m: 6.0, a_m: 2.0, P_kN: 30, alpha_deg: -60, w_kNm: 8, mass_kg: 50, theta_slope_deg: 25, mu_s: 0.35, mu_k: 0.25, P_pull_kN: 0.1 } },
  { id: 'structural_lab', num: '18', fa: 'آزمایشگاه تحلیل سازه (شیب-افت، هاردی کراس، خط تأثیر)', en: 'Structural Analysis Lab (Slope-Defl, Hardy Cross, IL)', chapterRef: 'CE-200', defaults: { structuralMode: 'slope_deflection', L1_m: 6.0, L2_m: 5.0, EI1_MNm2: 40, EI2_MNm2: 40, I1_rel: 1.5, I2_rel: 1.0, w1_kNm: 18, P2_kN: 40, deltaB_mm: 0, supportC: 'fixed', L_m: 12, x0_m: 4, P_live_kN: 120, w_live_kNm: 15 } },
  { id: 'geotech_lab', num: '19', fa: 'آزمایشگاه مکانیک خاک و پی (روابط فازی، تنش مؤثر، تحکیم، رانکین، باربری)', en: 'Geotechnical & Foundation Lab (Phase, Effective Stress, Consolidation, Rankine, Bearing)', chapterRef: 'CE-300', defaults: { geotechMode: 'phase_uscs', Gs: 2.68, e: 0.65, w_pct: 18, LL: 42, PL: 22, H1_m: 2.5, gamma1_kNm3: 17.5, H2_m: 4.0, gammaSat_kNm3: 19.8, q_kPa: 20, H_clay_m: 3.0, drainage: 'double', e0: 0.85, Cc: 0.32, Cs: 0.06, sigma0_kPa: 100, sigmaP_kPa: 140, deltaSigma_kPa: 80, Cv_m2yr: 2.5, t_yr: 1.0, H_wall_m: 5.0, phi_deg: 32, c_kPa: 0, gamma_kNm3: 18.5, GWT_depth_m: 5.0, shape: 'square', B_m: 2.0, Df_m: 1.2, FS: 3.0 } },
  { id: 'highway_lab', num: '20', fa: 'آزمایشگاه راهسازی و ترافیک (قوس افقی، دید توقف/قائم، AASHTO 93، گرین‌شیلدز، خاکی)', en: 'Highway & Traffic Lab (Curves, SSD, AASHTO 93 SN, Greenshields, Earthwork/Runoff)', chapterRef: 'CE-400', defaults: { highwayMode: 'horizontal_curve', V_kmh: 90, e_pct: 6.0, fs: 0.12, R_m: 360, Delta_deg: 36, t_react_s: 2.5, decel_mps2: 3.4, G_grade_pct: -3.0, g1_pct: 3.5, g2_pct: -2.5, W18_M: 5.0, ZR: -1.282, S0: 0.45, deltaPSI: 1.7, MR_MPa: 55, a1: 0.44, D1_cm: 12, a2: 0.14, D2_cm: 20, m2: 1.0, a3: 0.11, D3_cm: 25, m3: 1.0, uf_kmh: 100, kj_vpkpl: 140, k_vpkpl: 42, PHF: 0.92, lanes: 2, V_hr: 2800, Ac1_m2: 28, Ac2_m2: 42, Af1_m2: 14, Af2_m2: 22, L_st_m: 50, f_shrink: 0.9, C_runoff: 0.72, I_mmhr: 65, A_ha: 4.5 } },
];

interface EngineeringCalculatorsViewProps {
  langMode: LangMode;
  initialCalcId?: CalculatorId;
  initialStaticsMode?: StaticsModeId;
  initialStructuralMode?: StructuralLabModeId;
  initialGeotechMode?: GeotechModeId;
  initialHighwayMode?: HighwayModeId;
}

export const EngineeringCalculatorsView: React.FC<EngineeringCalculatorsViewProps> = ({
  langMode,
  initialCalcId = 'axial_stress',
  initialStaticsMode,
  initialStructuralMode,
  initialGeotechMode,
  initialHighwayMode,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [activeId, setActiveId] = useState<CalculatorId>(initialCalcId);
  const [showCalcRail, setShowCalcRail] = useState<boolean>(initialCalcId !== 'frame_2d');
  const activeMeta = useMemo(() => CALCULATORS.find((c) => c.id === activeId) || CALCULATORS[0], [activeId]);
  const [inputs, setInputs] = useState<Record<string, number | string>>(() => {
    const base = { ...(CALCULATORS.find((c) => c.id === initialCalcId) || CALCULATORS[0]).defaults };
    if (initialCalcId === 'statics_lab' && initialStaticsMode) {
      base.staticsMode = initialStaticsMode;
    }
    if (initialCalcId === 'structural_lab' && initialStructuralMode) {
      base.structuralMode = initialStructuralMode;
    }
    if (initialCalcId === 'geotech_lab' && initialGeotechMode) {
      base.geotechMode = initialGeotechMode;
    }
    if (initialCalcId === 'highway_lab' && initialHighwayMode) {
      base.highwayMode = initialHighwayMode;
    }
    return base;
  });

  const handleSelectCalc = (id: CalculatorId) => {
    const meta = CALCULATORS.find((c) => c.id === id) || CALCULATORS[0];
    setActiveId(id);
    setInputs({ ...meta.defaults });
    if (id === 'frame_2d') {
      setShowCalcRail(false);
    }
  };

  const handleReset = () => {
    setInputs({ ...activeMeta.defaults });
  };

  // Strict validation: cleared or non-numeric inputs propagate NaN to engines rather than silently using 0!
  const num = (key: string): number => {
    const raw = inputs[key];
    if (raw === undefined || raw === '') return Number.NaN;
    const v = Number(raw);
    return Number.isFinite(v) ? v : Number.NaN;
  };
  const safeDiagramNum = (key: string, fallback = 0): number => {
    const v = num(key);
    return Number.isFinite(v) ? v : fallback;
  };
  const str = (key: string): string => String(inputs[key] ?? '');
  const setVal = (key: string, val: number | string) => {
    setInputs((prev) => ({ ...prev, [key]: val }));
  };

  const output: CalcOutput = useMemo(() => {
    switch (activeId) {
      case 'axial_stress':
        return calcAxialStress(num('P_kN'), num('A_mm2'), num('dHole_mm'), num('t_mm'));
      case 'strain':
        return calcStrain(num('deltaL_mm'), num('L0_mm'), num('nu'), num('deltaS_mm'), num('h_mm'));
      case 'axial_deform':
        return calcAxialDeformation(
          num('N1_kN'), num('L1_m'), num('A1_mm2'),
          num('N2_kN'), num('L2_m'), num('A2_mm2'),
          num('E_GPa'), num('alpha_1e6'), num('dT_C'),
          {
            mode: (str('mode_axial') as 'free' | 'restrained') || 'free',
            E2_GPa: num('E2_GPa'),
            alpha2_1e6: num('alpha2_1e6'),
            dT2_C: num('dT2_C'),
          }
        );
      case 'torsion_angle':
        return calcTorsionAngle(num('T_Nm'), num('L_m'), num('dOut_mm'), num('dIn_mm'), num('G_GPa'));
      case 'torsion_shear':
        return calcTorsionShear((str('mode') as 'torque' | 'power') || 'torque', num('T_Nm'), num('power_kW'), num('rpm'), num('dOut_mm'), num('dIn_mm'), num('rho_mm'));
      case 'section_inertia':
        return calcSectionInertia((str('shape') as InertiaShapeType) || 'tee', num('b_mm'), num('h_mm'), num('t1_mm'), num('t2_mm'));
      case 'bending_stress':
        return calcBendingStress(num('M_kNm'), num('I_1e6mm4'), num('c_mm'), num('y_mm'));
      case 'transverse_shear':
        return calcTransverseShear(
          num('V_kN'),
          num('Q_1e3mm3'),
          num('I_1e6mm4'),
          num('t_mm'),
          {
            mode: (str('shearGeom') as 'manual' | 'rect' | 'circle') || 'manual',
            b_mm: num('b_mm'),
            h_mm: num('h_mm'),
            d_mm: num('d_mm'),
            y_mm: num('y_mm'),
          }
        );
      case 'beam_reactions':
        return calcBeamReactions((str('beamType') as BeamReactionType) || 'ss_point_udl', num('L_m'), num('a_m'), num('P_kN'), num('w_kNm'));
      case 'beam_deflection':
        return calcBeamDeflection((str('caseId') as DeflectionCaseId) || 'ss_udl', num('loadVal'), num('L_m'), num('E_GPa'), num('I_1e6mm4'));
      case 'stress_transform':
        return calcStressTransformation(num('sx_MPa'), num('sy_MPa'), num('txy_MPa'), num('theta_deg'));
      case 'pressure_vessel':
        return calcPressureVessel((str('vesselType') as VesselType) || 'cylinder', num('p_MPa'), num('rIn_mm'), num('t_mm'), num('weldBeta_deg'));
      case 'combined_load':
        return calcCombinedLoading(num('N_kN'), num('M_kNm'), num('T_Nm'), num('V_kN'), num('d_mm'));
      case 'factor_safety':
        return calcFactorOfSafety(num('P_kN'), num('sigmaFail_MPa'), num('targetFS'), num('actualArea_mm2'));
      case 'column_buckling':
        return calcColumnBuckling(num('E_GPa'), num('Imin_1e6mm4'), num('A_mm2'), num('L_m'), num('K'), num('sigmaY_MPa'));
      case 'frame_2d':
        return { ok: true, results: [], steps: [], warningsFa: [], warningsEn: [] };
      case 'statics_lab':
        return calcStaticsLab((str('staticsMode') as StaticsModeId) || 'resultant', {
          F1_kN: num('F1_kN'),
          theta1_deg: num('theta1_deg'),
          F2_kN: num('F2_kN'),
          theta2_deg: num('theta2_deg'),
          F3_kN: num('F3_kN'),
          theta3_deg: num('theta3_deg'),
          Fx_kN: num('Fx_kN'),
          Fy_kN: num('Fy_kN'),
          x_m: num('x_m'),
          y_m: num('y_m'),
          Fc_kN: num('Fc_kN'),
          dCouple_m: num('dCouple_m'),
          L_m: num('L_m'),
          a_m: num('a_m'),
          P_kN: num('P_kN'),
          alpha_deg: num('alpha_deg'),
          w_kNm: num('w_kNm'),
          mass_kg: num('mass_kg'),
          theta_slope_deg: num('theta_slope_deg'),
          mu_s: num('mu_s'),
          mu_k: num('mu_k'),
          P_pull_kN: num('P_pull_kN'),
        });
      case 'structural_lab': {
        const sMode = (str('structuralMode') as StructuralLabModeId) || 'slope_deflection';
        return calcStructuralLab(sMode, {
          L1_m: num('L1_m'),
          L2_m: num('L2_m'),
          EI1_MNm2: sMode === 'moment_dist' ? num('I1_rel') : num('EI1_MNm2'),
          EI2_MNm2: sMode === 'moment_dist' ? num('I2_rel') : num('EI2_MNm2'),
          w1_kNm: num('w1_kNm'),
          P2_kN: num('P2_kN'),
          deltaB_mm: num('deltaB_mm'),
          supportC: str('supportC') || 'fixed',
          L_m: num('L_m'),
          x0_m: num('x0_m'),
          P_live_kN: num('P_live_kN'),
          w_live_kNm: num('w_live_kNm'),
        });
      }
      case 'geotech_lab': {
        const gMode = (str('geotechMode') as GeotechModeId) || 'phase_uscs';
        return calcGeotechLab(gMode, {
          Gs: num('Gs'),
          e: num('e'),
          w_pct: num('w_pct'),
          LL: num('LL'),
          PL: num('PL'),
          H1_m: num('H1_m'),
          gamma1_kNm3: num('gamma1_kNm3'),
          H2_m: num('H2_m'),
          gammaSat_kNm3: num('gammaSat_kNm3'),
          q_kPa: num('q_kPa'),
          H_clay_m: num('H_clay_m'),
          drainage: str('drainage') || 'double',
          e0: num('e0'),
          Cc: num('Cc'),
          Cs: num('Cs'),
          sigma0_kPa: num('sigma0_kPa'),
          sigmaP_kPa: num('sigmaP_kPa'),
          deltaSigma_kPa: num('deltaSigma_kPa'),
          Cv_m2yr: num('Cv_m2yr'),
          t_yr: num('t_yr'),
          H_wall_m: num('H_wall_m'),
          phi_deg: num('phi_deg'),
          c_kPa: num('c_kPa'),
          gamma_kNm3: num('gamma_kNm3'),
          GWT_depth_m: num('GWT_depth_m'),
          shape: str('shape') || 'square',
          B_m: num('B_m'),
          Df_m: num('Df_m'),
          FS: num('FS'),
        });
      }
      case 'highway_lab': {
        const hMode = (str('highwayMode') as HighwayModeId) || 'horizontal_curve';
        return calcHighwayLab(hMode, {
          V_kmh: num('V_kmh'),
          e_pct: num('e_pct'),
          fs: num('fs'),
          R_m: num('R_m'),
          Delta_deg: num('Delta_deg'),
          t_react_s: num('t_react_s'),
          decel_mps2: num('decel_mps2'),
          G_grade_pct: num('G_grade_pct'),
          g1_pct: num('g1_pct'),
          g2_pct: num('g2_pct'),
          W18_M: num('W18_M'),
          ZR: num('ZR'),
          S0: num('S0'),
          deltaPSI: num('deltaPSI'),
          MR_MPa: num('MR_MPa'),
          a1: num('a1'),
          D1_cm: num('D1_cm'),
          a2: num('a2'),
          D2_cm: num('D2_cm'),
          m2: num('m2'),
          a3: num('a3'),
          D3_cm: num('D3_cm'),
          m3: num('m3'),
          uf_kmh: num('uf_kmh'),
          kj_vpkpl: num('kj_vpkpl'),
          k_vpkpl: num('k_vpkpl'),
          PHF: num('PHF'),
          lanes: num('lanes'),
          V_hr: num('V_hr'),
          Ac1_m2: num('Ac1_m2'),
          Ac2_m2: num('Ac2_m2'),
          Af1_m2: num('Af1_m2'),
          Af2_m2: num('Af2_m2'),
          L_st_m: num('L_st_m'),
          f_shrink: num('f_shrink'),
          C_runoff: num('C_runoff'),
          I_mmhr: num('I_mmhr'),
          A_ha: num('A_ha'),
        });
      }
    }
  }, [activeId, inputs]);

  const NumberField = (props: { k: string; fa: string; en: string; unit: string; step?: number }) => (
    <label className="block space-y-1.5">
      <div className="flex items-center justify-between text-xs gap-2">
        <span className="font-medium text-slate-700 dark:text-slate-300">
          {uiLang === 'fa' ? props.fa : props.en}
        </span>
        {props.unit && (
          <span dir="ltr" className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
            {props.unit}
          </span>
        )}
      </div>
      <input
        type="number"
        step={props.step ?? 'any'}
        value={inputs[props.k] === undefined || (typeof inputs[props.k] === 'number' && Number.isNaN(inputs[props.k])) ? '' : inputs[props.k]}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === '') {
            setVal(props.k, '');
          } else {
            const parsed = parseFloat(raw);
            setVal(props.k, Number.isNaN(parsed) ? '' : parsed);
          }
        }}
        dir="ltr"
        className="w-full px-3.5 py-2.5 rounded-lg text-sm font-mono-tabular bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
      />
    </label>
  );

  return (
    <div className="space-y-4">
      {/* Compact Header & Tool Switcher Bar */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
            {uiLang === 'fa' ? 'موتور محاسبات مهندسی تاییدشده · ۲۰ ابزار تخصصی' : 'Validated Engineering Calculators · 20 Precision Solvers'}
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {langMode === 'en'
              ? 'Statics, Mechanics, Structural, Geotechnical & Highway Calculators'
              : 'مجموعه ۲۰ ابزار تخصصی استاتیک، مقاومت، سازه، ژئوتکنیک و راهسازی'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <select
            value={activeId}
            onChange={(e) => handleSelectCalc(e.target.value as CalculatorId)}
            aria-label={uiLang === 'fa' ? 'انتخاب ماشین‌حساب' : 'Select Calculator'}
            className="px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white cursor-pointer max-w-[290px]"
          >
            {CALCULATORS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.num}. {langMode === 'en' ? c.en : c.fa} ({c.chapterRef})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowCalcRail((v) => !v)}
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              showCalcRail
                ? 'bg-teal-700 border-teal-700 text-white'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <PanelRight className="w-4 h-4" />
            <span>{uiLang === 'fa' ? (showCalcRail ? 'بستن فهرست ابزارها' : 'فهرست ۱۹ ابزار') : showCalcRail ? 'Hide Tools' : 'All 19 Tools'}</span>
          </button>
        </div>
      </section>

      {/* Main Split: Collapsible Compact Selector Rail + Full-Breathing Stage */}
      <div className={showCalcRail ? 'grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-5 items-start' : 'space-y-4'}>
        {showCalcRail && (
          <aside className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-3 space-y-1">
            {CALCULATORS.map((c) => {
              const active = c.id === activeId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectCalc(c.id)}
                  className={`w-full text-start px-3 py-2.5 rounded-xl text-xs sm:text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-700 text-white font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className={`font-mono-tabular text-xs shrink-0 ${active ? 'text-amber-300' : 'text-teal-700 dark:text-teal-400 font-bold'}`}>
                      {c.num}.
                    </span>
                    <span className="truncate">
                      {langMode === 'en' ? c.en : c.fa}
                    </span>
                  </span>
                  <span className={`text-[11px] font-mono-tabular shrink-0 ${active ? 'text-teal-100' : 'text-slate-400'}`}>
                    {c.chapterRef}
                  </span>
                </button>
              );
            })}
          </aside>
        )}

        {/* Active Calculator Stage */}
        <div className="min-w-0 space-y-5">
          {activeId === 'frame_2d' ? (
            <Frame2DAnalyzer langMode={langMode} />
          ) : (
          <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <Calculator className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {langMode === 'bi' ? `${activeMeta.fa} · ${activeMeta.en}` : langMode === 'fa' ? activeMeta.fa : activeMeta.en}
                </h2>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {uiLang === 'fa' ? 'تحلیل آموزشی · غیرآیین‌نامه‌ای' : 'Educational Analysis · Non-Code'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? 'بازنشانی' : 'Reset'}</span>
              </button>
            </div>

            {/* Dynamic Inputs per Calculator */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeId === 'axial_stress' && (
                <>
                  <NumberField k="P_kN" fa="نیروی محوری P" en="Axial Load P" unit="kN" />
                  <NumberField k="A_mm2" fa="مساحت مقطع ناخالص A" en="Gross Area A" unit="mm²" />
                  <NumberField k="dHole_mm" fa="قطر سوراخ پین d (۰=بدون سوراخ)" en="Pin Hole Dia d" unit="mm" />
                  <NumberField k="t_mm" fa="ضخامت ورق t" en="Plate Thickness t" unit="mm" />
                </>
              )}

              {activeId === 'strain' && (
                <>
                  <NumberField k="deltaL_mm" fa="تغییرطول ΔL" en="Elongation ΔL" unit="mm" step={0.1} />
                  <NumberField k="L0_mm" fa="طول اولیه L₀" en="Initial Length L₀" unit="mm" />
                  <NumberField k="nu" fa="نسبت پواسون ν" en="Poisson Ratio ν" unit="" step={0.01} />
                  <NumberField k="deltaS_mm" fa="لغزش برشی δ_s" en="Shear Disp δ_s" unit="mm" step={0.05} />
                  <NumberField k="h_mm" fa="ارتفاع المان برشی h" en="Shear Height h" unit="mm" />
                </>
              )}

              {activeId === 'axial_deform' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {uiLang === 'fa' ? 'شرط مرزی عضو' : 'Boundary Mode'}
                    </span>
                    <select
                      value={str('mode_axial') || 'free'}
                      onChange={(e) => setVal('mode_axial', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="free">{uiLang === 'fa' ? 'یک‌سر آزاد (انبساط و تغییرطول آزاد)' : 'Free End (Unrestrained)'}</option>
                      <option value="restrained">{uiLang === 'fa' ? 'دوسرگیردار (سازگاری و نیروی واکنش R)' : 'Fixed-Fixed (Restrained Thermal/Axial)'}</option>
                    </select>
                  </label>
                  <NumberField k="N1_kN" fa="نیروی قطعه ۱ (N₁)" en="Force N₁" unit="kN" />
                  <NumberField k="L1_m" fa="طول قطعه ۱ (L₁)" en="Length L₁" unit="m" step={0.1} />
                  <NumberField k="A1_mm2" fa="مساحت قطعه ۱ (A₁)" en="Area A₁" unit="mm²" />
                  <NumberField k="N2_kN" fa="نیروی قطعه ۲ / مشترک (N₂)" en="Force N₂" unit="kN" />
                  <NumberField k="L2_m" fa="طول قطعه ۲ (L₂)" en="Length L₂" unit="m" step={0.1} />
                  <NumberField k="A2_mm2" fa="مساحت قطعه ۲ (A₂)" en="Area A₂" unit="mm²" />
                  <NumberField k="E_GPa" fa="مدول یانگ قطعه ۱ (E₁)" en="Modulus E₁" unit="GPa" />
                  <NumberField k="E2_GPa" fa="مدول یانگ قطعه ۲ (E₂)" en="Modulus E₂" unit="GPa" />
                  <NumberField k="alpha_1e6" fa="ضریب انبساط α₁" en="Thermal α₁" unit="10⁻⁶/°C" />
                  <NumberField k="alpha2_1e6" fa="ضریب انبساط α₂" en="Thermal α₂" unit="10⁻⁶/°C" />
                  <NumberField k="dT_C" fa="تغییر دما ΔT₁" en="Temp Change ΔT₁" unit="°C" />
                  <NumberField k="dT2_C" fa="تغییر دما ΔT₂" en="Temp Change ΔT₂" unit="°C" />
                </>
              )}

              {activeId === 'torsion_angle' && (
                <>
                  <NumberField k="T_Nm" fa="گشتاور پیچشی T" en="Torque T" unit="N·m" />
                  <NumberField k="L_m" fa="طول شفت L" en="Shaft Length L" unit="m" step={0.1} />
                  <NumberField k="dOut_mm" fa="قطر خارجی d_o" en="Outer Dia d_o" unit="mm" />
                  <NumberField k="dIn_mm" fa="قطر داخلی d_i (۰=توپر)" en="Inner Dia d_i" unit="mm" />
                  <NumberField k="G_GPa" fa="مدول برشی G" en="Shear Modulus G" unit="GPa" />
                </>
              )}

              {activeId === 'torsion_shear' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{uiLang === 'fa' ? 'ورودی گشتاور یا توان' : 'Input Mode'}</span>
                    <select
                      value={str('mode')}
                      onChange={(e) => setVal('mode', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="torque">{uiLang === 'fa' ? 'گشتاور مستقیم T (N·m)' : 'Direct Torque T'}</option>
                      <option value="power">{uiLang === 'fa' ? 'توان و دور (kW + rpm)' : 'Power & Speed (kW + rpm)'}</option>
                    </select>
                  </label>
                  {str('mode') === 'power' ? (
                    <>
                      <NumberField k="power_kW" fa="توان انتقالی P" en="Power P" unit="kW" />
                      <NumberField k="rpm" fa="دور شفت N" en="Speed (rpm)" unit="rpm" />
                    </>
                  ) : (
                    <NumberField k="T_Nm" fa="گشتاور پیچشی T" en="Torque T" unit="N·m" />
                  )}
                  <NumberField k="dOut_mm" fa="قطر خارجی d_o" en="Outer Dia d_o" unit="mm" />
                  <NumberField k="dIn_mm" fa="قطر داخلی d_i" en="Inner Dia d_i" unit="mm" />
                  <NumberField k="rho_mm" fa="شعاع بررسی ρ" en="Radius ρ" unit="mm" />
                </>
              )}

              {activeId === 'section_inertia' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{uiLang === 'fa' ? 'هندسه مقطع' : 'Cross Section'}</span>
                    <select
                      value={str('shape')}
                      onChange={(e) => setVal('shape', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="rect">{uiLang === 'fa' ? 'مستطیل (b × h)' : 'Rectangle'}</option>
                      <option value="hollow_rect">{uiLang === 'fa' ? 'قوطی توخالی' : 'Hollow Box'}</option>
                      <option value="circle">{uiLang === 'fa' ? 'دایره توپر (b = قطر)' : 'Solid Circle (b=d)'}</option>
                      <option value="hollow_circle">{uiLang === 'fa' ? 'لوله دایره‌ای (b=d_o, h=d_i)' : 'Hollow Pipe (b=do, h=di)'}</option>
                      <option value="triangle">{uiLang === 'fa' ? 'مثلث متساوی‌الساقین (قاعده b، ارتفاع h)' : 'Isosceles Triangle (b, h)'}</option>
                      <option value="tee">{uiLang === 'fa' ? 'مقطع سپری (T-Section)' : 'T-Section'}</option>
                      <option value="ibeam">{uiLang === 'fa' ? 'تیرآهن متقارن (I-Beam)' : 'I-Beam'}</option>
                    </select>
                  </label>
                  <NumberField k="b_mm" fa={str('shape').includes('circle') ? 'قطر خارجی d_o' : 'عرض b / b_f'} en="Width / Outer Dia" unit="mm" />
                  <NumberField k="h_mm" fa={str('shape') === 'hollow_circle' ? 'قطر داخلی d_i' : str('shape') === 'tee' || str('shape') === 'ibeam' ? 'ارتفاع جان h_w' : 'ارتفاع h'} en="Height / Inner Dia" unit="mm" />
                  {(str('shape') === 'hollow_rect' || str('shape') === 'tee' || str('shape') === 'ibeam') && (
                    <NumberField k="t1_mm" fa={str('shape') === 'hollow_rect' ? 'ضخامت دیواره t' : 'ضخامت بال t_f'} en="Flange / Wall Thick" unit="mm" />
                  )}
                  {(str('shape') === 'tee' || str('shape') === 'ibeam') && (
                    <NumberField k="t2_mm" fa="ضخامت جان t_w" en="Web Thick t_w" unit="mm" />
                  )}
                </>
              )}

              {activeId === 'bending_stress' && (
                <>
                  <NumberField k="M_kNm" fa="لنگر خمشی M" en="Bending Moment M" unit="kN·m" />
                  <NumberField k="I_1e6mm4" fa="ممان اینرسی I" en="Moment of Inertia I" unit="×10⁶ mm⁴" />
                  <NumberField k="c_mm" fa="فاصله دورترین تار c" en="Extreme Fiber c" unit="mm" />
                  <NumberField k="y_mm" fa="تراز بررسی y (+ بالا، − پایین)" en="Fiber Position y" unit="mm" />
                </>
              )}

              {activeId === 'transverse_shear' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{uiLang === 'fa' ? 'نحوه تعیین Q, I, t' : 'Geometry Mode'}</span>
                    <select
                      value={str('shearGeom') || 'manual'}
                      onChange={(e) => setVal('shearGeom', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="manual">{uiLang === 'fa' ? 'ورودی مستقیم دستی Q, I, t' : 'Manual Q, I, t Inputs'}</option>
                      <option value="rect">{uiLang === 'fa' ? 'محاسبه خودکار مقطع مستطیلی' : 'Auto Rectangular Cross Section'}</option>
                      <option value="circle">{uiLang === 'fa' ? 'محاسبه خودکار مقطع دایره‌ای توپر' : 'Auto Solid Circular Section'}</option>
                    </select>
                  </label>
                  <NumberField k="V_kN" fa="نیروی برشی V" en="Shear Force V" unit="kN" />
                  {(str('shearGeom') || 'manual') === 'manual' ? (
                    <>
                      <NumberField k="Q_1e3mm3" fa="گشتاور اول سطح Q" en="First Moment Q" unit="×10³ mm³" />
                      <NumberField k="I_1e6mm4" fa="ممان اینرسی کل I" en="Moment of Inertia I" unit="×10⁶ mm⁴" />
                      <NumberField k="t_mm" fa="ضخامت مقطع در برش t" en="Section Width t" unit="mm" />
                    </>
                  ) : str('shearGeom') === 'rect' ? (
                    <>
                      <NumberField k="b_mm" fa="عرض مستطیل b" en="Width b" unit="mm" />
                      <NumberField k="h_mm" fa="ارتفاع مستطیل h" en="Height h" unit="mm" />
                      <NumberField k="y_mm" fa="فاصله از محور خنثی y" en="Cut Level y" unit="mm" />
                    </>
                  ) : (
                    <>
                      <NumberField k="d_mm" fa="قطر دایره d" en="Diameter d" unit="mm" />
                      <NumberField k="y_mm" fa="فاصله از محور خنثی y" en="Cut Level y" unit="mm" />
                    </>
                  )}
                </>
              )}

              {activeId === 'beam_reactions' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{uiLang === 'fa' ? 'نوع تیر و بارگذاری' : 'Beam Configuration'}</span>
                    <select
                      value={str('beamType')}
                      onChange={(e) => setVal('beamType', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="ss_point_udl">{uiLang === 'fa' ? 'دوسر ساده (بار متمرکز + گسترده)' : 'Simply Supported (P + w)'}</option>
                      <option value="cantilever_point_udl">{uiLang === 'fa' ? 'طره یک‌سرگیردار (P در a + گسترده)' : 'Cantilever (P at a + w)'}</option>
                      <option value="overhang_end_load">{uiLang === 'fa' ? 'تیر با کنسول انتهایی a (P در نوک + w)' : 'Overhanging Beam (a + P + w)'}</option>
                    </select>
                  </label>
                  <NumberField k="L_m" fa="طول دهانه اصلی L" en="Main Span L" unit="m" step={0.5} />
                  <NumberField k="a_m" fa={str('beamType') === 'overhang_end_load' ? 'طول کنسول آزاد a' : 'فاصله بار متمرکز a'} en="Distance a" unit="m" step={0.25} />
                  <NumberField k="P_kN" fa="بار متمرکز P" en="Point Load P" unit="kN" />
                  <NumberField k="w_kNm" fa="بار گسترده یکنواخت w" en="Uniform Load w" unit="kN/m" />
                </>
              )}

              {activeId === 'beam_deflection' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{uiLang === 'fa' ? 'مدل تکیه‌گاهی تیر' : 'Support & Load Case'}</span>
                    <select
                      value={str('caseId')}
                      onChange={(e) => setVal('caseId', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="ss_udl">{uiLang === 'fa' ? 'دوسر ساده · بار گسترده w' : 'SS · UDL (5wL⁴/384EI)'}</option>
                      <option value="ss_center_P">{uiLang === 'fa' ? 'دوسر ساده · بار وسط P' : 'SS · Center P (PL³/48EI)'}</option>
                      <option value="cant_end_P">{uiLang === 'fa' ? 'طره‌ای · بار انتهایی P' : 'Cantilever · Tip P (PL³/3EI)'}</option>
                      <option value="cant_udl">{uiLang === 'fa' ? 'طره‌ای · بار گسترده w' : 'Cantilever · UDL (wL⁴/8EI)'}</option>
                      <option value="fixed_udl">{uiLang === 'fa' ? 'دوسر گیردار · بار گسترده w' : 'Fixed-Fixed · UDL (wL⁴/384EI)'}</option>
                    </select>
                  </label>
                  <NumberField k="loadVal" fa={str('caseId').includes('_P') ? 'بار متمرکز P' : 'بار گسترده w'} en={str('caseId').includes('_P') ? 'Point Load P' : 'Distributed w'} unit={str('caseId').includes('_P') ? 'kN' : 'kN/m'} />
                  <NumberField k="L_m" fa="طول دهانه L" en="Span L" unit="m" step={0.5} />
                  <NumberField k="E_GPa" fa="مدول الاستیسیته E" en="Modulus E" unit="GPa" />
                  <NumberField k="I_1e6mm4" fa="ممان اینرسی I" en="Inertia I" unit="×10⁶ mm⁴" />
                </>
              )}

              {activeId === 'stress_transform' && (
                <>
                  <NumberField k="sx_MPa" fa="تنش نرمال افقی σ_x" en="Normal Stress σ_x" unit="MPa" />
                  <NumberField k="sy_MPa" fa="تنش نرمال عمودی σ_y" en="Normal Stress σ_y" unit="MPa" />
                  <NumberField k="txy_MPa" fa="تنش برشی τ_xy" en="Shear Stress τ_xy" unit="MPa" />
                  <NumberField k="theta_deg" fa="زاویه دوران صفحه θ (+پادساعتگرد)" en="Plane Angle θ (CCW+)" unit="°" />
                </>
              )}

              {activeId === 'pressure_vessel' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{uiLang === 'fa' ? 'هندسه مخزن' : 'Vessel Geometry'}</span>
                    <select
                      value={str('vesselType')}
                      onChange={(e) => setVal('vesselType', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="cylinder">{uiLang === 'fa' ? 'مخزن استوانه‌ای دوسربسته' : 'Closed-End Cylinder'}</option>
                      <option value="cylinder_open">{uiLang === 'fa' ? 'لوله / استوانه سر باز (σ_axial = 0)' : 'Open-Ended Cylinder (σ_axial = 0)'}</option>
                      <option value="sphere">{uiLang === 'fa' ? 'مخزن کروی' : 'Spherical Vessel'}</option>
                    </select>
                  </label>
                  <NumberField k="p_MPa" fa="فشار داخلی پیمانه‌ای p" en="Internal Pressure p" unit="MPa" step={0.2} />
                  <NumberField k="rIn_mm" fa="شعاع داخلی r" en="Inner Radius r" unit="mm" />
                  <NumberField k="t_mm" fa="ضخامت جداره t" en="Wall Thickness t" unit="mm" />
                  {str('vesselType') !== 'sphere' && (
                    <NumberField k="weldBeta_deg" fa="زاویه درز جوش β" en="Helical Weld Angle β" unit="°" />
                  )}
                </>
              )}

              {activeId === 'combined_load' && (
                <>
                  <NumberField k="N_kN" fa="نیروی محوری N" en="Axial Force N" unit="kN" />
                  <NumberField k="M_kNm" fa="لنگر خمشی M" en="Bending Moment M" unit="kN·m" step={0.2} />
                  <NumberField k="T_Nm" fa="گشتاور پیچشی T" en="Torque T" unit="N·m" />
                  <NumberField k="V_kN" fa="برش عرضی V" en="Transverse Shear V" unit="kN" />
                  <NumberField k="d_mm" fa="قطر شفت توپر d" en="Solid Shaft Dia d" unit="mm" />
                </>
              )}

              {activeId === 'factor_safety' && (
                <>
                  <NumberField k="P_kN" fa="نیروی سرویس P" en="Service Load P" unit="kN" />
                  <NumberField k="sigmaFail_MPa" fa="مقاومت تسلیم/گسیختگی σ_fail" en="Failure Strength σ_fail" unit="MPa" />
                  <NumberField k="targetFS" fa="ضریب اطمینان هدف FS" en="Target Factor of Safety" unit="" step={0.1} />
                  <NumberField k="actualArea_mm2" fa="مساحت مقطع موجود A_actual" en="Actual Area A_actual" unit="mm²" />
                </>
              )}

              {activeId === 'column_buckling' && (
                <>
                  <NumberField k="E_GPa" fa="مدول یانگ E" en="Modulus E" unit="GPa" />
                  <NumberField k="Imin_1e6mm4" fa="حداقل ممان اینرسی I_min" en="Min Inertia I_min" unit="×10⁶ mm⁴" step={0.5} />
                  <NumberField k="A_mm2" fa="مساحت مقطع A" en="Area A" unit="mm²" />
                  <NumberField k="L_m" fa="طول واقعی ستون L" en="Column Length L" unit="m" step={0.25} />
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{uiLang === 'fa' ? 'شرایط تکیه‌گاهی (ضریب K)' : 'End Conditions (Factor K)'}</span>
                    <select
                      value={String(inputs.K ?? 1.0)}
                      onChange={(e) => setVal('K', parseFloat(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="1">K = 1.0 ({uiLang === 'fa' ? 'دوسر مفصلی Pinned-Pinned' : 'Pinned-Pinned'})</option>
                      <option value="0.5">K = 0.5 ({uiLang === 'fa' ? 'دوسر گیردار Fixed-Fixed' : 'Fixed-Fixed'})</option>
                      <option value="0.7">K = 0.7 ({uiLang === 'fa' ? 'یک‌سر گیردار-مفصل Fixed-Pinned' : 'Fixed-Pinned'})</option>
                      <option value="2">K = 2.0 ({uiLang === 'fa' ? 'ستون طره‌ای آزاد Fixed-Free' : 'Fixed-Free'})</option>
                    </select>
                  </label>
                  <NumberField k="sigmaY_MPa" fa="تنش تسلیم ماده σ_Y" en="Yield Strength σ_Y" unit="MPa" />
                </>
              )}

              {activeId === 'statics_lab' && (
                <>
                  <label className="block space-y-1 sm:col-span-2 lg:col-span-3">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {uiLang === 'fa' ? 'ماژول محاسباتی استاتیک' : 'Statics Analysis Mode'}
                    </span>
                    <select
                      value={str('staticsMode') || 'resultant'}
                      onChange={(e) => setVal('staticsMode', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="resultant">{uiLang === 'fa' ? '۱. بردارها و برآیند نیروهای صفحه‌ای' : '1. 2D Force Resultant & Equilibrant'}</option>
                      <option value="moment_couple">{uiLang === 'fa' ? '۲. گشتاور نیرو (وارینیون) و زوج نیرو' : '2. Varignon Moment & Force Couple'}</option>
                      <option value="rigid_eq">{uiLang === 'fa' ? '۳. تعادل جسم صلب (تیر مفصل–غلتک با بار مایل)' : '3. Rigid-Body Equilibrium (Pin + Roller)'}</option>
                      <option value="friction">{uiLang === 'fa' ? '۴. اصطکاک خشک کولمب روی سطح شیب‌دار' : '4. Coulomb Dry Friction on Incline'}</option>
                    </select>
                  </label>
                  {(str('staticsMode') || 'resultant') === 'resultant' && (
                    <>
                      <NumberField k="F1_kN" fa="نیروی اول F₁" en="Force F₁" unit="kN" />
                      <NumberField k="theta1_deg" fa="زاویه θ₁" en="Angle θ₁" unit="°" />
                      <NumberField k="F2_kN" fa="نیروی دوم F₂" en="Force F₂" unit="kN" />
                      <NumberField k="theta2_deg" fa="زاویه θ₂" en="Angle θ₂" unit="°" />
                      <NumberField k="F3_kN" fa="نیروی سوم F₃" en="Force F₃" unit="kN" />
                      <NumberField k="theta3_deg" fa="زاویه θ₃" en="Angle θ₃" unit="°" />
                    </>
                  )}
                  {str('staticsMode') === 'moment_couple' && (
                    <>
                      <NumberField k="Fx_kN" fa="مؤلفه Fx" en="Force Fx" unit="kN" />
                      <NumberField k="Fy_kN" fa="مؤلفه Fy" en="Force Fy" unit="kN" />
                      <NumberField k="x_m" fa="مختص x نقطه اثر" en="Coord x" unit="m" step={0.5} />
                      <NumberField k="y_m" fa="مختص y نقطه اثر" en="Coord y" unit="m" step={0.5} />
                      <NumberField k="Fc_kN" fa="نیروی زوج Fc" en="Couple Force Fc" unit="kN" />
                      <NumberField k="dCouple_m" fa="بازوی زوج d" en="Couple Arm d" unit="m" step={0.1} />
                    </>
                  )}
                  {str('staticsMode') === 'rigid_eq' && (
                    <>
                      <NumberField k="L_m" fa="طول دهانه L" en="Span L" unit="m" step={0.5} />
                      <NumberField k="a_m" fa="فاصله بار P از A" en="Position a" unit="m" step={0.5} />
                      <NumberField k="P_kN" fa="اندازه بار P" en="Point Load P" unit="kN" />
                      <NumberField k="alpha_deg" fa="زاویه P (+x پادساعتگرد؛ −۹۰ قائم پایین)" en="Angle α (−90° down)" unit="°" />
                      <NumberField k="w_kNm" fa="بار گسترده گرانشی w" en="Uniform Load w" unit="kN/m" />
                    </>
                  )}
                  {str('staticsMode') === 'friction' && (
                    <>
                      <NumberField k="mass_kg" fa="جرم جسم m" en="Body Mass m" unit="kg" />
                      <NumberField k="theta_slope_deg" fa="شیب سطح θ" en="Incline Slope θ" unit="°" />
                      <NumberField k="mu_s" fa="ضریب اصطکاک ایستایی μ_s" en="Static Friction μ_s" unit="" step={0.05} />
                      <NumberField k="mu_k" fa="ضریب اصطکاک جنبشی μ_k" en="Kinetic Friction μ_k" unit="" step={0.05} />
                      <NumberField k="P_pull_kN" fa="نیروی کشش موازی سطح (+رو به بالا) P" en="Uphill Pull P" unit="kN" step={0.05} />
                    </>
                  )}
                </>
              )}

              {activeId === 'structural_lab' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {uiLang === 'fa' ? 'ماژول تحلیل سازه کلاسیک' : 'Classical Structural Method'}
                    </span>
                    <select
                      value={str('structuralMode') || 'slope_deflection'}
                      onChange={(e) => setVal('structuralMode', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="slope_deflection">{uiLang === 'fa' ? '۱. روش شیب و افت (با نشست Δ_B)' : '1. Slope-Deflection Method (with Δ_B)'}</option>
                      <option value="moment_dist">{uiLang === 'fa' ? '۲. روش توزیع لنگر هاردی کراس' : '2. Moment Distribution (Hardy Cross)'}</option>
                      <option value="influence_line">{uiLang === 'fa' ? '۳. خطوط تأثیر و پوش بار زنده' : '3. Influence Lines & Live Load Envelope'}</option>
                    </select>
                  </label>

                  {(str('structuralMode') === 'slope_deflection' || !str('structuralMode')) && (
                    <>
                      <NumberField k="L1_m" fa="طول دهانه اول L₁" en="Span L₁ (AB)" unit="m" step={0.5} />
                      <NumberField k="L2_m" fa="طول دهانه دوم L₂" en="Span L₂ (BC)" unit="m" step={0.5} />
                      <NumberField k="EI1_MNm2" fa="سختی خمشی دهانه اول EI₁" en="Rigidity EI₁" unit="MN·m²" />
                      <NumberField k="EI2_MNm2" fa="سختی خمشی دهانه دوم EI₂" en="Rigidity EI₂" unit="MN·m²" />
                      <NumberField k="w1_kNm" fa="بار گسترده روی دهانه AB (w₁)" en="UDL w₁ on AB" unit="kN/m" />
                      <NumberField k="P2_kN" fa="بار متمرکز وسط دهانه BC (P₂)" en="Midspan P₂ on BC" unit="kN" />
                      <NumberField k="deltaB_mm" fa="نشست رو به پایین تکیه‌گاه B" en="Support B Settlement Δ_B" unit="mm" />
                      <label className="block space-y-1">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {uiLang === 'fa' ? 'شرط مرزی انتهای C' : 'Far-End C Support'}
                        </span>
                        <select
                          value={str('supportC') || 'fixed'}
                          onChange={(e) => setVal('supportC', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        >
                          <option value="fixed">{uiLang === 'fa' ? 'گیردار کامل (Fixed C)' : 'Fixed Support at C'}</option>
                          <option value="pinned">{uiLang === 'fa' ? 'مفصلی / غلتکی (M_CB = 0)' : 'Pinned / Roller at C'}</option>
                        </select>
                      </label>
                    </>
                  )}

                  {str('structuralMode') === 'moment_dist' && (
                    <>
                      <NumberField k="L1_m" fa="طول دهانه AB (L₁)" en="Span L₁ (AB)" unit="m" step={0.5} />
                      <NumberField k="L2_m" fa="طول دهانه BC (L₂)" en="Span L₂ (BC)" unit="m" step={0.5} />
                      <NumberField k="I1_rel" fa="ممان اینرسی نسبی دهانه AB (I₁)" en="Relative Inertia I₁" unit="" step={0.1} />
                      <NumberField k="I2_rel" fa="ممان اینرسی نسبی دهانه BC (I₂)" en="Relative Inertia I₂" unit="" step={0.1} />
                      <NumberField k="w1_kNm" fa="بار گسترده روی AB (w₁)" en="UDL w₁ on AB" unit="kN/m" />
                      <NumberField k="P2_kN" fa="بار متمرکز وسط BC (P₂)" en="Midspan P₂ on BC" unit="kN" />
                      <label className="block space-y-1">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {uiLang === 'fa' ? 'شرط مرزی انتهای C' : 'Far-End C Support'}
                        </span>
                        <select
                          value={str('supportC') || 'fixed'}
                          onChange={(e) => setVal('supportC', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        >
                          <option value="fixed">{uiLang === 'fa' ? 'گیردار کامل (k = I₂/L₂)' : 'Fixed C (k = I₂/L₂)'}</option>
                          <option value="pinned">{uiLang === 'fa' ? 'مفصلی/غلتکی (سختی 3/4)' : 'Pinned C (3/4 Modified k)'}</option>
                        </select>
                      </label>
                    </>
                  )}

                  {str('structuralMode') === 'influence_line' && (
                    <>
                      <NumberField k="L_m" fa="طول دهانه تیر ساده L" en="Simple Span L" unit="m" step={0.5} />
                      <NumberField k="x0_m" fa="مختصه مقطع بررسی x₀" en="Section Position x₀" unit="m" step={0.5} />
                      <NumberField k="P_live_kN" fa="بار متمرکز زنده متحرک P" en="Moving Point Load P" unit="kN" />
                      <NumberField k="w_live_kNm" fa="بار گسترده زنده الگویی w" en="Pattern Uniform Live w" unit="kN/m" />
                    </>
                  )}
                </>
              )}

              {activeId === 'geotech_lab' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {uiLang === 'fa' ? 'ماژول مکانیک خاک و پی' : 'Geotechnical Solver Mode'}
                    </span>
                    <select
                      value={str('geotechMode') || 'phase_uscs'}
                      onChange={(e) => setVal('geotechMode', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="phase_uscs">{uiLang === 'fa' ? '۱. روابط فازی خاک و اتربرگ (USCS)' : '1. Phase Relations & Atterberg'}</option>
                      <option value="effective_stress">{uiLang === 'fa' ? '۲. تنش کل، منفذی و مؤثر + گرادیان بحرانی' : '2. Effective Stress & Critical Gradient'}</option>
                      <option value="consolidation">{uiLang === 'fa' ? '۳. تحکیم یک‌بعدی و زمان نشست' : '3. 1D Consolidation Settlement & Rate'}</option>
                      <option value="lateral_earth">{uiLang === 'fa' ? '۴. فشار جانبی رانکین دیوار حائل' : '4. Rankine Lateral Earth Pressure'}</option>
                      <option value="bearing_capacity">{uiLang === 'fa' ? '۵. ظرفیت باربری پی سطحی' : '5. Shallow Footing Bearing Capacity'}</option>
                    </select>
                  </label>

                  {(str('geotechMode') === 'phase_uscs' || !str('geotechMode')) && (
                    <>
                      <NumberField k="Gs" fa="چگالی ویژه دانه جامد G_s" en="Specific Gravity G_s" unit="" step={0.01} />
                      <NumberField k="e" fa="نسبت پوکی e" en="Void Ratio e" unit="" step={0.02} />
                      <NumberField k="w_pct" fa="درصد رطوبت وزنی w" en="Water Content w" unit="%" step={0.5} />
                      <NumberField k="LL" fa="حد روانی LL" en="Liquid Limit LL" unit="%" />
                      <NumberField k="PL" fa="حد خمیری PL" en="Plastic Limit PL" unit="%" />
                    </>
                  )}

                  {str('geotechMode') === 'effective_stress' && (
                    <>
                      <NumberField k="q_kPa" fa="سربار سطحی یکنواخت q" en="Surface Surcharge q" unit="kPa" />
                      <NumberField k="H1_m" fa="ضخامت لایه بالای سطح آب H₁" en="Moist Layer H₁" unit="m" step={0.5} />
                      <NumberField k="gamma1_kNm3" fa="وزن مخصوص مرطوب γ₁" en="Moist Unit Weight γ₁" unit="kN/m³" step={0.2} />
                      <NumberField k="H2_m" fa="ضخامت لایه زیر سطح آب H₂" en="Saturated Layer H₂" unit="m" step={0.5} />
                      <NumberField k="gammaSat_kNm3" fa="وزن مخصوص اشباع γ_sat" en="Sat. Unit Weight γ_sat" unit="kN/m³" step={0.2} />
                      <NumberField k="Gs" fa="چگالی دانه G_s" en="Specific Gravity G_s" unit="" step={0.01} />
                      <NumberField k="e" fa="نسبت پوکی e" en="Void Ratio e" unit="" step={0.02} />
                    </>
                  )}

                  {str('geotechMode') === 'consolidation' && (
                    <>
                      <NumberField k="H_clay_m" fa="ضخامت کل لایه رس H" en="Clay Thickness H" unit="m" step={0.5} />
                      <label className="block space-y-1">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {uiLang === 'fa' ? 'شرایط زهکشی' : 'Drainage Condition'}
                        </span>
                        <select
                          value={str('drainage') || 'double'}
                          onChange={(e) => setVal('drainage', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        >
                          <option value="double">{uiLang === 'fa' ? 'دوطرفه (H_dr = H/2)' : 'Double Drainage (H/2)'}</option>
                          <option value="single">{uiLang === 'fa' ? 'یک‌طرفه (H_dr = H)' : 'Single Drainage (H)'}</option>
                        </select>
                      </label>
                      <NumberField k="e0" fa="نسبت پوکی اولیه e₀" en="Initial Void Ratio e₀" unit="" step={0.02} />
                      <NumberField k="Cc" fa="شاخص فشردگی بکر C_c" en="Compression Index C_c" unit="" step={0.02} />
                      <NumberField k="Cs" fa="شاخص تورم / فشردگی مجدد C_s" en="Recompression Index C_s" unit="" step={0.01} />
                      <NumberField k="sigma0_kPa" fa="تنش مؤثر اولیه σ′₀" en="Initial Eff. Stress σ′₀" unit="kPa" />
                      <NumberField k="sigmaP_kPa" fa="تنش پیش‌تحکیمی σ′_p" en="Preconsolidation σ′_p" unit="kPa" />
                      <NumberField k="deltaSigma_kPa" fa="افزایش تنش در میانه لایه Δσ" en="Stress Increment Δσ" unit="kPa" />
                      <NumberField k="Cv_m2yr" fa="ضریب تحکیم C_v" en="Consolidation Coeff C_v" unit="m²/yr" step={0.2} />
                      <NumberField k="t_yr" fa="زمان بررسی t" en="Elapsed Time t" unit="yr" step={0.25} />
                    </>
                  )}

                  {str('geotechMode') === 'lateral_earth' && (
                    <>
                      <NumberField k="H_wall_m" fa="ارتفاع دیوار حائل H" en="Wall Height H" unit="m" step={0.5} />
                      <NumberField k="phi_deg" fa="زاویه اصطکاک خاکریز φ′" en="Backfill Friction φ′" unit="°" />
                      <NumberField k="c_kPa" fa="چسبندگی مؤثر خاکریز c′" en="Backfill Cohesion c′" unit="kPa" />
                      <NumberField k="gamma_kNm3" fa="وزن مخصوص خاکریز γ" en="Unit Weight γ" unit="kN/m³" step={0.2} />
                      <NumberField k="q_kPa" fa="سربار سطحی پشت دیوار q" en="Surface Surcharge q" unit="kPa" />
                      <NumberField k="GWT_depth_m" fa="عمق تراز آب زیرزمینی از تاج" en="Water Table Depth" unit="m" step={0.5} />
                    </>
                  )}

                  {str('geotechMode') === 'bearing_capacity' && (
                    <>
                      <label className="block space-y-1">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {uiLang === 'fa' ? 'شکل هندسی پی سطحی' : 'Footing Shape'}
                        </span>
                        <select
                          value={str('shape') || 'square'}
                          onChange={(e) => setVal('shape', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        >
                          <option value="strip">{uiLang === 'fa' ? 'پی نواری (Strip)' : 'Strip Footing'}</option>
                          <option value="square">{uiLang === 'fa' ? 'پی مربعی (Square B×B)' : 'Square Footing'}</option>
                          <option value="circle">{uiLang === 'fa' ? 'پی دایره‌ای (Diameter B)' : 'Circular Footing'}</option>
                        </select>
                      </label>
                      <NumberField k="B_m" fa="عرض یا قطر پی B" en="Footing Width / Dia B" unit="m" step={0.2} />
                      <NumberField k="Df_m" fa="عمق استقرار پی D_f" en="Embedment Depth D_f" unit="m" step={0.2} />
                      <NumberField k="gamma_kNm3" fa="وزن مخصوص خاک γ" en="Soil Unit Weight γ" unit="kN/m³" step={0.2} />
                      <NumberField k="phi_deg" fa="زاویه اصطکاک خاک φ′" en="Friction Angle φ′" unit="°" />
                      <NumberField k="c_kPa" fa="چسبندگی خاک c" en="Cohesion c" unit="kPa" />
                      <NumberField k="FS" fa="ضریب اطمینان برشی FS" en="Factor of Safety FS" unit="" step={0.25} />
                    </>
                  )}
                </>
              )}

              {activeId === 'highway_lab' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {uiLang === 'fa' ? 'ماژول راهسازی و مهندسی ترافیک' : 'Highway & Transportation Solver Mode'}
                    </span>
                    <select
                      value={str('highwayMode') || 'horizontal_curve'}
                      onChange={(e) => setVal('highwayMode', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="horizontal_curve">{uiLang === 'fa' ? '۱. قوس افقی دایره‌ای و دوربرگرد' : '1. Horizontal Circular Curve & Superelevation'}</option>
                      <option value="vertical_sight">{uiLang === 'fa' ? '۲. مسافت دید توقف (SSD) و قوس قائم' : '2. Stopping Sight Distance & Vertical Curve'}</option>
                      <option value="pavement_sn">{uiLang === 'fa' ? '۳. طراحی روسازی انعطاف‌پذیر AASHTO 93' : '3. Flexible Pavement SN (AASHTO 93)'}</option>
                      <option value="traffic_flow">{uiLang === 'fa' ? '۴. جریان ترافیک گرین‌شیلدز، ظرفیت و LOS' : '4. Greenshields Traffic Flow & LOS'}</option>
                      <option value="earthwork_drainage">{uiLang === 'fa' ? '۵. عملیات خاکی جرم و رواناب زهکشی (روش منطقی)' : '5. Earthwork Mass Balance & Rational Runoff'}</option>
                    </select>
                  </label>

                  {(str('highwayMode') === 'horizontal_curve' || !str('highwayMode')) && (
                    <>
                      <NumberField k="V_kmh" fa="سرعت طرح V" en="Design Speed V" unit="km/h" step={5} />
                      <NumberField k="e_pct" fa="دوربرگرد (بربلندی) e" en="Superelevation e" unit="%" step={0.5} />
                      <NumberField k="fs" fa="ضریب اصطکاک جانبی f_s" en="Side Friction f_s" unit="" step={0.01} />
                      <NumberField k="R_m" fa="شعاع انتخابی قوس R" en="Selected Radius R" unit="m" step={10} />
                      <NumberField k="Delta_deg" fa="زاویه انحراف کل Δ" en="Deflection Angle Δ" unit="°" step={1} />
                    </>
                  )}

                  {str('highwayMode') === 'vertical_sight' && (
                    <>
                      <NumberField k="V_kmh" fa="سرعت طرح V" en="Design Speed V" unit="km/h" step={5} />
                      <NumberField k="t_react_s" fa="زمان ادراک و واکنش t_r" en="Reaction Time t_r" unit="s" step={0.1} />
                      <NumberField k="decel_mps2" fa="شتاب ترمز راحت a" en="Deceleration Rate a" unit="m/s²" step={0.1} />
                      <NumberField k="G_grade_pct" fa="شیب مسیر در محل ترمز G" en="Braking Grade G" unit="%" step={0.5} />
                      <NumberField k="g1_pct" fa="شیب ورودی قوس قائم g₁" en="Incoming Grade g₁" unit="%" step={0.5} />
                      <NumberField k="g2_pct" fa="شیب خروجی قوس قائم g₂" en="Outgoing Grade g₂" unit="%" step={0.5} />
                    </>
                  )}

                  {str('highwayMode') === 'pavement_sn' && (
                    <>
                      <NumberField k="W18_M" fa="ترافیک معادل طرح W₁₈" en="Design ESALs W₁₈" unit="M-ESAL" step={0.5} />
                      <NumberField k="ZR" fa="انحراف استاندارد قابلیت اطمینان Z_R" en="Reliability Z_R" unit="" step={0.05} />
                      <NumberField k="S0" fa="انحراف معیار کلی S₀" en="Overall Std Dev S₀" unit="" step={0.02} />
                      <NumberField k="deltaPSI" fa="افت سرویس‌دهی طراحی ΔPSI" en="Serviceability Loss ΔPSI" unit="" step={0.1} />
                      <NumberField k="MR_MPa" fa="مدول ارتجاعی بستر M_R" en="Subgrade Modulus M_R" unit="MPa" step={5} />
                      <NumberField k="D1_cm" fa="ضخامت لایه آسفالت D₁" en="HMA Thickness D₁" unit="cm" step={1} />
                      <NumberField k="a1" fa="ضریب لایه آسفالت a₁" en="HMA Coeff a₁" unit="" step={0.02} />
                      <NumberField k="D2_cm" fa="ضخامت لایه اساس D₂" en="Base Thickness D₂" unit="cm" step={1} />
                      <NumberField k="a2" fa="ضریب لایه اساس a₂" en="Base Coeff a₂" unit="" step={0.01} />
                      <NumberField k="m2" fa="ضریب زهکشی اساس m₂" en="Base Drainage m₂" unit="" step={0.05} />
                      <NumberField k="D3_cm" fa="ضخامت لایه زیراساس D₃" en="Subbase Thickness D₃" unit="cm" step={1} />
                      <NumberField k="a3" fa="ضریب لایه زیراساس a₃" en="Subbase Coeff a₃" unit="" step={0.01} />
                      <NumberField k="m3" fa="ضریب زهکشی زیراساس m₃" en="Subbase Drainage m₃" unit="" step={0.05} />
                    </>
                  )}

                  {str('highwayMode') === 'traffic_flow' && (
                    <>
                      <NumberField k="uf_kmh" fa="سرعت جریان آزاد u_f" en="Free-Flow Speed u_f" unit="km/h" step={5} />
                      <NumberField k="kj_vpkpl" fa="چگالی انسداد k_j" en="Jam Density k_j" unit="veh/km/ln" step={5} />
                      <NumberField k="k_vpkpl" fa="چگالی جریان بررسی k" en="Operating Density k" unit="veh/km/ln" step={2} />
                      <NumberField k="V_hr" fa="حجم ساعتی یک جهت V" en="Directional Volume V" unit="veh/h" step={100} />
                      <NumberField k="PHF" fa="ضریب ساعت اوج PHF" en="Peak Hour Factor PHF" unit="" step={0.02} />
                      <NumberField k="lanes" fa="تعداد خط عبور هر جهت N" en="Lanes per Direction N" unit="" step={1} />
                    </>
                  )}

                  {str('highwayMode') === 'earthwork_drainage' && (
                    <>
                      <NumberField k="Ac1_m2" fa="سطح خاکبرداری ایستگاه ۱ (Ac₁)" en="Cut Area Station 1" unit="m²" />
                      <NumberField k="Ac2_m2" fa="سطح خاکبرداری ایستگاه ۲ (Ac₂)" en="Cut Area Station 2" unit="m²" />
                      <NumberField k="Af1_m2" fa="سطح خاکریزی ایستگاه ۱ (Af₁)" en="Fill Area Station 1" unit="m²" />
                      <NumberField k="Af2_m2" fa="سطح خاکریزی ایستگاه ۲ (Af₂)" en="Fill Area Station 2" unit="m²" />
                      <NumberField k="L_st_m" fa="فاصله بین دو ایستگاه L_st" en="Station Spacing L_st" unit="m" step={5} />
                      <NumberField k="f_shrink" fa="ضریب تبدیل تراکم خاکبرداری f_c" en="Compaction Shrink Factor f_c" unit="" step={0.02} />
                      <NumberField k="C_runoff" fa="ضریب رواناب حوضه C" en="Rational Runoff Coeff C" unit="" step={0.02} />
                      <NumberField k="I_mmhr" fa="شدت بارش طراحی I" en="Rainfall Intensity I" unit="mm/h" step={5} />
                      <NumberField k="A_ha" fa="مساحت حوضه آبریز A" en="Catchment Area A" unit="ha" step={0.25} />
                    </>
                  )}
                </>
              )}
            </div>

            {/* Validation Error Banner OR Warnings & Results */}
            {!output.ok ? (
              <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 rounded-xl p-4 flex items-start gap-2.5 text-xs sm:text-sm text-rose-800 dark:text-rose-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span>{uiLang === 'fa' ? output.errorFa : output.errorEn}</span>
              </div>
            ) : (
              <div className="space-y-4">
                {(uiLang === 'fa' ? output.warningsFa : output.warningsEn).map((w, i) => (
                  <div key={i} className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl p-3 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                    <span><RichMathText text={w} /></span>
                  </div>
                ))}

                {/* Numerical Results Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {output.results.map((r) => (
                    <div
                      key={r.id}
                      className={`rounded-xl border p-3.5 ${
                        r.highlight
                          ? 'bg-teal-50/60 dark:bg-teal-950/30 border-teal-200 dark:border-teal-800/60'
                          : 'bg-slate-50 dark:bg-[#0D171B] border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">
                        <RichMathText text={langMode === 'bi' ? `${r.labelFa}` : langMode === 'fa' ? r.labelFa : r.labelEn} />
                      </div>
                      {langMode === 'bi' && (
                        <div className="text-[10px] text-slate-400 dark:text-slate-500" dir="ltr">{r.labelEn}</div>
                      )}
                      <div dir="ltr" className={`text-lg font-bold font-mono-tabular mt-1 ${r.highlight ? 'text-teal-800 dark:text-teal-300' : 'text-slate-900 dark:text-white'}`}>
                        {Number.isFinite(r.value) ? r.value.toFixed(r.decimals ?? 2) : '—'} {r.unit}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Live Engineering Schematic Matched to Active Calculator */}
                <div className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                  <div className="text-[11px] font-semibold text-teal-700 dark:text-teal-400 mb-1">
                    {uiLang === 'fa' ? 'نمای شماتیک هم‌زمان با ورودی‌ها' : 'Live Parameterized Schematic'}
                  </div>
                  <div className="max-w-md mx-auto">
                    {activeId === 'statics_lab' ? (
                      <StaticsLessonDiagram
                        type={
                          str('staticsMode') === 'moment_couple'
                            ? 'moment_varignon_couple'
                            : str('staticsMode') === 'rigid_eq'
                            ? 'equilibrium_beam_fbd'
                            : str('staticsMode') === 'friction'
                            ? 'friction_incline_wedge'
                            : 'vector_parallelogram'
                        }
                        params={{
                          F1_kN: safeDiagramNum('F1_kN', 40),
                          theta1_deg: safeDiagramNum('theta1_deg', 30),
                          F2_kN: safeDiagramNum('F2_kN', 30),
                          theta2_deg: safeDiagramNum('theta2_deg', 120),
                          F3_kN: safeDiagramNum('F3_kN', 25),
                          theta3_deg: safeDiagramNum('theta3_deg', -60),
                          x_m: safeDiagramNum('x_m', 3),
                          y_m: safeDiagramNum('y_m', 1.5),
                          L_m: safeDiagramNum('L_m', 6),
                          a_m: safeDiagramNum('a_m', 2),
                          theta_slope_deg: safeDiagramNum('theta_slope_deg', 25),
                        }}
                        lang={uiLang}
                      />
                    ) : activeId === 'structural_lab' ? (
                      <StructuralDiagram
                        type={
                          str('structuralMode') === 'moment_dist'
                            ? 'struct_moment_dist'
                            : str('structuralMode') === 'influence_line'
                            ? 'struct_influence_line'
                            : 'struct_slope_deflection'
                        }
                        params={{
                          L1_m: safeDiagramNum('L1_m', 6),
                          L2_m: safeDiagramNum('L2_m', 5),
                          deltaB_mm: safeDiagramNum('deltaB_mm', 0),
                          supportC: str('supportC') || 'fixed',
                          L_m: safeDiagramNum('L_m', 12),
                          x0_m: safeDiagramNum('x0_m', 4),
                        }}
                        lang={uiLang}
                      />
                    ) : activeId === 'geotech_lab' ? (
                      <GeotechDiagram
                        type={
                          str('geotechMode') === 'effective_stress'
                            ? 'geo_effective_stress'
                            : str('geotechMode') === 'consolidation'
                            ? 'geo_consolidation'
                            : str('geotechMode') === 'lateral_earth'
                            ? 'geo_lateral_pressure'
                            : str('geotechMode') === 'bearing_capacity'
                            ? 'geo_bearing_failure'
                            : 'geo_phase_block'
                        }
                        params={{
                          Gs: safeDiagramNum('Gs', 2.68),
                          e: safeDiagramNum('e', 0.65),
                          w_pct: safeDiagramNum('w_pct', 18),
                          H1_m: safeDiagramNum('H1_m', 2.5),
                          H2_m: safeDiagramNum('H2_m', 4.0),
                          H_wall_m: safeDiagramNum('H_wall_m', 5.0),
                          B_m: safeDiagramNum('B_m', 2.0),
                          Df_m: safeDiagramNum('Df_m', 1.2),
                        }}
                        lang={uiLang}
                      />
                    ) : activeId === 'highway_lab' ? (
                      <HighwayDiagram
                        type={
                          str('highwayMode') === 'vertical_sight'
                            ? 'hwy_vertical_sight'
                            : str('highwayMode') === 'pavement_sn'
                            ? 'hwy_pavement_layers'
                            : str('highwayMode') === 'traffic_flow'
                            ? 'hwy_traffic_greenshields'
                            : str('highwayMode') === 'earthwork_drainage'
                            ? 'hwy_earthwork_masshaul'
                            : 'hwy_horizontal_curve'
                        }
                        params={{
                          V_kmh: safeDiagramNum('V_kmh', 90),
                          e_pct: safeDiagramNum('e_pct', 6),
                          R_m: safeDiagramNum('R_m', 360),
                          Delta_deg: safeDiagramNum('Delta_deg', 36),
                          g1_pct: safeDiagramNum('g1_pct', 3.5),
                          g2_pct: safeDiagramNum('g2_pct', -2.5),
                          D1_cm: safeDiagramNum('D1_cm', 12),
                          D2_cm: safeDiagramNum('D2_cm', 20),
                          D3_cm: safeDiagramNum('D3_cm', 25),
                          uf_kmh: safeDiagramNum('uf_kmh', 100),
                          kj_vpkpl: safeDiagramNum('kj_vpkpl', 140),
                          k_vpkpl: safeDiagramNum('k_vpkpl', 42),
                        }}
                        lang={uiLang}
                      />
                    ) : (() => {
                      const diagMap: Record<Exclude<CalculatorId, 'statics_lab' | 'structural_lab' | 'geotech_lab' | 'highway_lab'>, DiagramType> = {
                        axial_stress: 'axial_bar',
                        strain: 'strain_bars',
                        axial_deform: 'thermal_axial',
                        torsion_angle: 'torsion_shaft',
                        torsion_shear: 'torsion_shaft',
                        section_inertia: 'centroid_t_u',
                        bending_stress: 'beam_flexure',
                        transverse_shear: 'transverse_shear',
                        beam_reactions: 'beam_diagrams',
                        beam_deflection: 'beam_deflection',
                        stress_transform: 'mohr_circle',
                        pressure_vessel: 'pressure_vessel',
                        combined_load: 'combined_3d',
                        factor_safety: 'beam_strut_fs',
                        column_buckling: 'beam_strut_fs',
                        frame_2d: 'beam_diagrams',
                      };
                      const numParams: Record<string, number> = {
                        P: safeDiagramNum('P_kN', 50),
                        A: safeDiagramNum('A_mm2', 600),
                        b: safeDiagramNum('b_mm', 80),
                        t: safeDiagramNum('t_mm', 12),
                        d: safeDiagramNum('d_mm', safeDiagramNum('dOut_mm', 50)),
                        L: safeDiagramNum('L_m', safeDiagramNum('L1_m', 4)),
                        E: safeDiagramNum('E_GPa', 200),
                        T: safeDiagramNum('T_Nm', 800),
                        M: safeDiagramNum('M_kNm', 20),
                        V: safeDiagramNum('V_kN', 60),
                        I: safeDiagramNum('I_1e6mm4', 40),
                        sx: safeDiagramNum('sx_MPa', 80),
                        sy: safeDiagramNum('sy_MPa', -20),
                        txy: safeDiagramNum('txy_MPa', 40),
                        theta: safeDiagramNum('theta_deg', 30),
                        p: safeDiagramNum('p_MPa', 2),
                        r: safeDiagramNum('rIn_mm', 400),
                      };
                      return (
                        <EngineeringDiagram
                          diagram={diagMap[activeId]}
                          params={numParams}
                          mode="stage"
                          langMode={langMode}
                        />
                      );
                    })()}
                  </div>
                </div>

                {/* Step-by-Step KaTeX Substitution */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <Sigma className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                    <span>{uiLang === 'fa' ? 'حل تشریحی و جایگذاری عددی فرمول‌ها' : 'Step-by-Step Analytical Derivation'}</span>
                  </div>
                  {output.steps.map((st, idx) => (
                    <div key={idx} className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        <RichMathText text={langMode === 'bi' ? `${st.labelFa} · ${st.labelEn}` : langMode === 'fa' ? st.labelFa : st.labelEn} />
                      </div>
                      <div dir="ltr" className="bg-white dark:bg-[#111D22] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2 flex justify-center overflow-x-auto text-teal-800 dark:text-teal-300">
                        <TextbookMath expr={st.eqLatex} displayMode size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          )}
        </div>
      </div>
    </div>
  );
};
