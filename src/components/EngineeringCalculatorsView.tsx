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
  | 'frame_2d';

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
];

interface EngineeringCalculatorsViewProps {
  langMode: LangMode;
  initialCalcId?: CalculatorId;
}

export const EngineeringCalculatorsView: React.FC<EngineeringCalculatorsViewProps> = ({
  langMode,
  initialCalcId = 'axial_stress',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [activeId, setActiveId] = useState<CalculatorId>(initialCalcId);
  const [showCalcRail, setShowCalcRail] = useState<boolean>(initialCalcId !== 'frame_2d');
  const activeMeta = useMemo(() => CALCULATORS.find((c) => c.id === activeId) || CALCULATORS[0], [activeId]);
  const [inputs, setInputs] = useState<Record<string, number | string>>(() => ({
    ...(CALCULATORS.find((c) => c.id === initialCalcId) || CALCULATORS[0]).defaults,
  }));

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
            {uiLang === 'fa' ? 'موتور محاسبات مهندسی تاییدشده · ۱۶ ابزار تخصصی' : 'Validated Engineering Calculators · 16 Precision Solvers'}
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {langMode === 'en'
              ? 'Mechanics of Materials & 2D Frame Calculators Suite'
              : 'مجموعه ۱۶ ابزار و ماشین‌حساب تخصصی مقاومت مصالح و تحلیل سازه'}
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
            <span>{uiLang === 'fa' ? (showCalcRail ? 'بستن فهرست ابزارها' : 'فهرست ۱۶ ابزار') : showCalcRail ? 'Hide Tools' : 'All 16 Tools'}</span>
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
                    {(() => {
                      const diagMap: Record<CalculatorId, DiagramType> = {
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
