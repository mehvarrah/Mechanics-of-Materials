/**
 * Water Resources & Environmental Engineering Solver Engine (Faculty 8 — Phase 9)
 * Pure TypeScript analytical engine (no React/DOM dependencies).
 *
 * Units: SI (m, mm, L/s, m³/s, m³/day, kPa, kW, mg/L, day).
 * Educational Analysis — Not a substitute for official hydraulic/environmental codes.
 */

import type { CalcOutput } from './mechanics_calculators';

export type WaterEnvModeId =
  | 'pipe_hydraulics'
  | 'open_channel'
  | 'hydrology_structures'
  | 'water_treatment'
  | 'wastewater_bod';

export interface WaterEnvLabInputs {
  // 1. Closed-conduit pipe flow
  D_mm?: number;
  L_m?: number;
  Q_Ls?: number;
  eps_mm?: number;
  nu_1e6m2s?: number;
  C_hw?: number;
  sumK_minor?: number;
  // 2. Open channel Manning
  b_m?: number;
  y_m?: number;
  z_side?: number;
  S0_slope?: number;
  n_manning?: number;
  // 3. Hydrology & Hydraulic Structures
  C_runoff?: number;
  i_mmhr?: number;
  A_ha?: number;
  L_watershed_m?: number;
  S_basin?: number;
  y1_jump_m?: number;
  v1_jump_mps?: number;
  // 4. Water Treatment Sedimentation & Mixing
  Q_m3d?: number;
  L_tank_m?: number;
  W_tank_m?: number;
  H_tank_m?: number;
  P_mix_W?: number;
  V_rapid_m3?: number;
  mu_mPas?: number;
  // 5. Wastewater BOD & Streeter-Phelps DO Sag
  BOD5_mgL?: number;
  k_bod_d?: number;
  k_d_d?: number;
  k_r_d?: number;
  DO_sat_mgL?: number;
  DO0_mgL?: number;
  t_travel_d?: number;
  BOD_out_mgL?: number;
}

const G = 9.81;

function invalid(fa: string, en: string): CalcOutput {
  return {
    ok: false,
    errorFa: fa,
    errorEn: en,
    results: [],
    steps: [],
    warningsFa: [],
    warningsEn: [],
  };
}

function allFinite(vals: number[]): boolean {
  return vals.every((v) => typeof v === 'number' && Number.isFinite(v));
}

export function calcWaterEnvLab(mode: WaterEnvModeId, raw: WaterEnvLabInputs): CalcOutput {
  if (mode === 'pipe_hydraulics') {
    const Dmm = raw.D_mm ?? 300;
    const L = raw.L_m ?? 450;
    const QLs = raw.Q_Ls ?? 110;
    const epsMm = raw.eps_mm ?? 0.15;
    const nu = (raw.nu_1e6m2s ?? 1.004) * 1e-6;
    const Chw = raw.C_hw ?? 120;
    const sumK = raw.sumK_minor ?? 3.5;

    if (!allFinite([Dmm, L, QLs, epsMm, nu, Chw, sumK]) || Dmm <= 0 || L <= 0 || QLs <= 0 || epsMm < 0 || nu <= 0 || Chw <= 0 || sumK < 0) {
      return invalid('قطر لوله، طول، دبی، ویسکوزیته و ضریب هیزن–ویلیامز باید مثبت باشند.', 'Positive diameter, length, discharge, viscosity, and Hazen-Williams C required.');
    }

    const D = Dmm / 1000;
    const Q = QLs / 1000;
    const A = (Math.PI * D * D) / 4;
    const V = Q / A;
    const Re = (V * D) / nu;
    const epsD = epsMm / Dmm;

    let f = 0.02;
    let regimeFa = 'آشفته انتقالی/زبر';
    let regimeEn = 'Turbulent';
    if (Re < 2100) {
      f = 64 / Math.max(1, Re);
      regimeFa = 'جریان آرام (لایه ای)';
      regimeEn = 'Laminar (Re < 2100)';
    } else {
      // Explicit Swamee-Jain approximation to Colebrook-White (clamp extreme relative roughness to prevent log10 collapse)
      const epsDEff = Math.min(0.15, epsD);
      const term = Math.min(0.95, epsDEff / 3.7 + 5.74 / Math.pow(Re, 0.9));
      f = 0.25 / Math.pow(Math.log10(term), 2);
      if (Re <= 4000) {
        regimeFa = 'ناحیه بحرانی/انتقالی';
        regimeEn = 'Transitional (2100 <= Re <= 4000)';
      }
    }

    const hf = f * (L / D) * ((V * V) / (2 * G));
    const hm = sumK * ((V * V) / (2 * G));
    const hTotal = hf + hm;
    // Hazen-Williams: h_hw = 10.67 * L * Q^1.852 / (C^1.852 * D^4.87)
    const hHw = (10.67 * L * Math.pow(Q, 1.852)) / (Math.pow(Chw, 1.852) * Math.pow(D, 4.87));
    // Shaft pumping power at eta = 0.75: P = rho * g * Q * h / eta
    const pShaftKw = (9.81 * Q * hTotal) / 0.75;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (V > 3.0) {
      warningsFa.push(`سرعت جریان (${V.toFixed(2)} m/s) بالای ۳.۰ متر بر ثانیه است؛ خطر فرسایش پوشش لوله و ضربه قوچ وجود دارد.`);
      warningsEn.push(`Velocity (${V.toFixed(2)} m/s) exceeds 3.0 m/s; check erosion and water-hammer surge.`);
    } else if (V < 0.6) {
      warningsFa.push(`سرعت جریان (${V.toFixed(2)} m/s) کمتر از ۰.۶ متر بر ثانیه است؛ احتمال ته‌نشینی رسوبات در لوله وجود دارد.`);
      warningsEn.push(`Velocity (${V.toFixed(2)} m/s) is below 0.6 m/s self-cleansing threshold.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'V', labelFa: 'سرعت متوسط جریان در لوله (V)', labelEn: 'Mean Pipe Velocity V', value: V, unit: 'm/s', decimals: 2, highlight: true },
        { id: 'Re', labelFa: `عدد رینولدز (${regimeFa})`, labelEn: `Reynolds Number (${regimeEn})`, value: Re, unit: '', decimals: 0 },
        { id: 'f', labelFa: 'ضریب اصطکاک دارسی (f)', labelEn: 'Darcy Friction Factor f', value: f, unit: '', decimals: 4 },
        { id: 'hTotal', labelFa: 'کل افت هد دارسی + موضعی (h_L)', labelEn: 'Total Head Loss (Darcy + Minor)', value: hTotal, unit: 'm', decimals: 2, highlight: true },
        { id: 'hHw', labelFa: 'افت اصطکاکی هیزن–ویلیامز (h_HW)', labelEn: 'Hazen-Williams Friction Loss', value: hHw, unit: 'm', decimals: 2 },
        { id: 'Ppump', labelFa: 'توان شفت پمپ جبران افت (η=۷۵٪)', labelEn: 'Pump Shaft Power (eta=75%)', value: pShaftKw, unit: 'kW', decimals: 2, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. سرعت جریان، عدد رینولدز و ضریب اصطکاک سوامی–جین (معادل کولبروک)',
          labelEn: '1. Pipe Velocity, Reynolds Number & Swamee-Jain Friction Factor',
          eqLatex: `V = \\frac{${Q.toFixed(3)}}{\\pi(${D.toFixed(2)})^2/4} = ${V.toFixed(2)}\\;\\text{m/s},\\quad Re = ${Re.toFixed(0)},\\quad f = ${f.toFixed(4)}`,
        },
        {
          labelFa: '۲. افت هد کل دارسی–ویسباخ و توان پمپاژ معادل',
          labelEn: '2. Total Darcy-Weisbach Head Loss & Pump Power',
          eqLatex: `h_L = \\left(f\\frac{L}{D} + \\sum K\\right)\\frac{V^2}{2g} = ${hf.toFixed(2)} + ${hm.toFixed(2)} = ${hTotal.toFixed(2)}\\;\\text{m},\\quad P = ${pShaftKw.toFixed(2)}\\;\\text{kW}`,
        },
      ],
    };
  }

  if (mode === 'open_channel') {
    const b = raw.b_m ?? 3.5;
    const y = raw.y_m ?? 1.4;
    const z = raw.z_side ?? 1.5;
    const S0 = raw.S0_slope ?? 0.0012;
    const n = raw.n_manning ?? 0.015;

    if (!allFinite([b, y, z, S0, n]) || b <= 0 || y <= 0 || z < 0 || S0 <= 0 || n <= 0) {
      return invalid('عرض کف، عمق آب، شیب طولی و زبری مانینگ باید مثبت و شیب دیواره غیرمنفی باشند.', 'Positive bottom width, depth, bed slope, Manning n, and z >= 0 required.');
    }

    const A = (b + z * y) * y;
    const P = b + 2 * y * Math.sqrt(1 + z * z);
    const R = A / P;
    const T = b + 2 * z * y;
    const Dh = A / T;
    const Q = (1 / n) * A * Math.pow(R, 2 / 3) * Math.sqrt(S0);
    const V = Q / A;
    const Fr = V / Math.sqrt(G * Dh);
    const E = y + (V * V) / (2 * G);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (Math.abs(Fr - 1.0) <= 0.15) {
      warningsFa.push(`عدد فرود (Fr = ${Fr.toFixed(2)}) نزدیک حالت بحرانی است؛ سطح آب ناپایدار و موج‌دار خواهد بود.`);
      warningsEn.push(`Froude number (${Fr.toFixed(2)}) is near critical (0.85–1.15); undulating surface waves expected.`);
    } else if (Fr > 1.0) {
      warningsFa.push(`جریان فوق‌بحرانی (Fr = ${Fr.toFixed(2)} > 1) است؛ در پایین‌دست با کاهش شیب احتمال جهش هیدرولیکی وجود دارد.`);
      warningsEn.push(`Supercritical flow (Fr = ${Fr.toFixed(2)} > 1); downstream hydraulic jump possible.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'Q', labelFa: 'دبی عبوری کانال (Q مانینگ)', labelEn: 'Manning Discharge Q', value: Q, unit: 'm³/s', decimals: 2, highlight: true },
        { id: 'V', labelFa: 'سرعت متوسط جریان (V)', labelEn: 'Mean Channel Velocity V', value: V, unit: 'm/s', decimals: 2 },
        { id: 'R', labelFa: 'شعاع هیدرولیکی (R = A/P)', labelEn: 'Hydraulic Radius R', value: R, unit: 'm', decimals: 3 },
        { id: 'Fr', labelFa: `عدد فرود (${Fr < 1 ? 'زیربحرانی' : Fr > 1 ? 'فوق‌بحرانی' : 'بحرانی'})`, labelEn: `Froude Number (${Fr < 1 ? 'Subcritical' : Fr > 1 ? 'Supercritical' : 'Critical'})`, value: Fr, unit: '', decimals: 3, highlight: true },
        { id: 'E', labelFa: 'انرژی مخصوص جریان (E = y + V²/2g)', labelEn: 'Specific Energy E', value: E, unit: 'm', decimals: 3 },
        { id: 'A', labelFa: 'مساحت خیس‌شده مقطع (A)', labelEn: 'Wetted Flow Area A', value: A, unit: 'm²', decimals: 2 },
      ],
      steps: [
        {
          labelFa: '۱. هندسه مقطع ذوزنقه‌ای و شعاع هیدرولیکی R',
          labelEn: '1. Trapezoidal Section Geometry & Hydraulic Radius R',
          eqLatex: `A = (${b} + ${z}\\times${y})${y} = ${A.toFixed(2)}\\;\\text{m}^2,\\quad P = ${P.toFixed(2)}\\;\\text{m},\\quad R = \\frac{A}{P} = ${R.toFixed(3)}\\;\\text{m}`,
        },
        {
          labelFa: '۲. معادله مانینگ، عدد فرود و انرژی مخصوص',
          labelEn: '2. Manning Discharge, Froude Number & Specific Energy',
          eqLatex: `Q = \\frac{1}{${n}}(${A.toFixed(2)})(${R.toFixed(3)})^{2/3}\\sqrt{${S0}} = ${Q.toFixed(2)}\\;\\text{m}^3/\\text{s},\\quad Fr = ${Fr.toFixed(3)},\\quad E = ${E.toFixed(3)}\\;\\text{m}`,
        },
      ],
    };
  }

  if (mode === 'hydrology_structures') {
    const C = raw.C_runoff ?? 0.65;
    const iMmHr = raw.i_mmhr ?? 55;
    const AHa = raw.A_ha ?? 32;
    const Lbasin = raw.L_watershed_m ?? 950;
    const Sbasin = raw.S_basin ?? 0.025;
    const y1 = raw.y1_jump_m ?? 0.42;
    const v1 = raw.v1_jump_mps ?? 7.8;

    if (!allFinite([C, iMmHr, AHa, Lbasin, Sbasin, y1, v1]) || C <= 0 || C > 1 || iMmHr <= 0 || AHa <= 0 || Lbasin <= 0 || Sbasin <= 0 || y1 <= 0 || v1 <= 0) {
      return invalid('ضریب رواناب (0 < C ≤ 1)، شدت بارش، مساحت حوضه و مشخصات جهش هیدرولیکی باید معتبر باشند.', 'Valid 0 < C <= 1, positive rainfall intensity, area, slope, y1, and v1 required.');
    }

    const Qpeak = (C * iMmHr * AHa) / 360; // Exact SI conversion: C * i(mm/hr) * A(ha) / 360 = m3/s
    // Kirpich Time of Concentration (min): tc = 0.0195 * L^0.77 * S^-0.385
    const tcMin = 0.0195 * Math.pow(Lbasin, 0.77) * Math.pow(Sbasin, -0.385);
    const Fr1 = v1 / Math.sqrt(G * y1);
    const hasJump = Fr1 > 1.0;
    const y2 = hasJump ? 0.5 * y1 * (Math.sqrt(1 + 8 * Fr1 * Fr1) - 1) : y1;
    const dE = hasJump ? Math.pow(y2 - y1, 3) / (4 * y1 * y2) : 0;
    const E1 = y1 + (v1 * v1) / (2 * G);
    const effJumpPct = hasJump ? (dE / E1) * 100 : 0;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (Fr1 <= 1.0) {
      warningsFa.push(`عدد فرود بالادست (${Fr1.toFixed(2)}) کوچکتر یا مساوی ۱ است؛ جهش هیدرولیکی رخ نمی‌دهد (جریان فوق‌بحرانی لازم است).`);
      warningsEn.push(`Upstream Froude number (${Fr1.toFixed(2)}) <= 1.0; supercritical entry required for a hydraulic jump.`);
    } else if (Fr1 >= 4.5 && Fr1 <= 9.0) {
      warningsFa.push(`جهش پایدار (Fr₁ = ${Fr1.toFixed(2)}) با استهلاک انرژی ${effJumpPct.toFixed(1)}٪ برای حوضچه آرامش تیپ II/III ایده‌آل است.`);
      warningsEn.push(`Steady hydraulic jump (Fr1 = ${Fr1.toFixed(2)}) ideal for stilling basin design (${effJumpPct.toFixed(1)}% energy loss).`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'Qp', labelFa: 'دبی اوج سیلاب (روش منطقی Q_p)', labelEn: 'Rational Peak Runoff Q_p', value: Qpeak, unit: 'm³/s', decimals: 2, highlight: true },
        { id: 'tc', labelFa: 'زمان تمرکز حوضه (کرپیچ t_c)', labelEn: 'Kirpich Concentration Time t_c', value: tcMin, unit: 'min', decimals: 1 },
        { id: 'Fr1', labelFa: 'عدد فرود پای سرریز (Fr₁)', labelEn: 'Upstream Froude Number Fr₁', value: Fr1, unit: '', decimals: 2 },
        { id: 'y2', labelFa: 'عمق مزدوج پایین‌دست جهش (y₂)', labelEn: 'Sequent Depth After Jump y₂', value: y2, unit: 'm', decimals: 2, highlight: true },
        { id: 'dE', labelFa: 'افت انرژی در جهش هیدرولیکی (ΔE)', labelEn: 'Jump Energy Dissipation ΔE', value: dE, unit: 'm', decimals: 2, highlight: true },
        { id: 'effJ', labelFa: 'درصد استهلاک انرژی حوضچه آرامش', labelEn: 'Energy Loss Efficiency', value: effJumpPct, unit: '%', decimals: 1 },
      ],
      steps: [
        {
          labelFa: '۱. دبی اوج روش منطقی (A بر حسب هکتار) و زمان تمرکز کرپیچ',
          labelEn: '1. Rational Peak Discharge & Kirpich Time of Concentration',
          eqLatex: `Q_p = \\frac{C\\,i\\,A_{\\text{ha}}}{360} = \\frac{${C}(${iMmHr})(${AHa})}{360} = ${Qpeak.toFixed(2)}\\;\\text{m}^3/\\text{s},\\qquad t_c = 0.0195\\,L^{0.77}S^{-0.385} = ${tcMin.toFixed(1)}\\;\\text{min}`,
        },
        {
          labelFa: '۲. معادله بلانژه برای عمق مزدوج y₂ و افت انرژی جهش هیدرولیکی',
          labelEn: '2. Belanger Sequent Depth & Hydraulic Jump Head Loss',
          eqLatex: `y_2 = \\frac{${y1}}{2}\\left(\\sqrt{1+8(${Fr1.toFixed(2)})^2}-1\\right) = ${y2.toFixed(2)}\\;\\text{m},\\qquad \\Delta E = \\frac{(y_2-y_1)^3}{4y_1 y_2} = ${dE.toFixed(2)}\\;\\text{m}`,
        },
      ],
    };
  }

  if (mode === 'water_treatment') {
    const Qday = raw.Q_m3d ?? 12000;
    const Lt = raw.L_tank_m ?? 32;
    const Wt = raw.W_tank_m ?? 8;
    const Ht = raw.H_tank_m ?? 3.6;
    const Pmix = raw.P_mix_W ?? 1800;
    const Vrap = raw.V_rapid_m3 ?? 6.5;
    const mu = (raw.mu_mPas ?? 1.002) * 1e-3;

    if (!allFinite([Qday, Lt, Wt, Ht, Pmix, Vrap, mu]) || Qday <= 0 || Lt <= 0 || Wt <= 0 || Ht <= 0 || Pmix <= 0 || Vrap <= 0 || mu <= 0) {
      return invalid('تمامی ابعاد حوضچه ته‌نشینی، دبی روزانه و توان اختلاط باید مثبت باشند.', 'Positive plant flow, basin dimensions, mixing power, and viscosity required.');
    }

    const Vol = Lt * Wt * Ht;
    const Asurf = Lt * Wt;
    const SOR = Qday / Asurf; // m³/m²/day = m/day
    const tdHr = (Vol / Qday) * 24;
    const Q_m3s = Qday / 86400;
    const vh = Q_m3s / (Wt * Ht); // horizontal flow-through velocity m/s
    const G_grad = Math.sqrt(Pmix / (mu * Vrap));
    const tauRap = Vrap / Q_m3s; // seconds
    const Gt = G_grad * tauRap;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (SOR > 45 || tdHr < 1.5) {
      warningsFa.push(`نرخ سرریز سطحی (${SOR.toFixed(1)} m/day) بالا یا زمان ماند (${tdHr.toFixed(2)} hr) کوتاه است؛ راندمان ته‌نشینی کاهش می‌یابد.`);
      warningsEn.push(`SOR (${SOR.toFixed(1)} m/day) is high or detention (${tdHr.toFixed(2)} hr) is short (< 1.5 hr).`);
    }
    if (G_grad < 500 || G_grad > 1200) {
      warningsFa.push(`گرادیان سرعت اختلاط سریع G = ${G_grad.toFixed(0)} s⁻¹ خارج از بازه متعارف انعقاد (500 تا 1000 s⁻¹) است.`);
      warningsEn.push(`Rapid-mix G = ${G_grad.toFixed(0)} s^-1 lies outside standard coagulation range (500–1000 s^-1).`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'SOR', labelFa: 'نرخ بارگذاری سطحی حوضچه ته‌نشینی (SOR)', labelEn: 'Surface Overflow Rate (SOR)', value: SOR, unit: 'm/day', decimals: 1, highlight: true },
        { id: 'td', labelFa: 'زمان ماند هیدرولیکی ته‌نشینی (t_d)', labelEn: 'Sedimentation Detention Time t_d', value: tdHr, unit: 'hr', decimals: 2, highlight: true },
        { id: 'vh', labelFa: 'سرعت افقی عبور آب در حوضچه (v_h)', labelEn: 'Horizontal Basin Velocity', value: vh * 1000, unit: 'mm/s', decimals: 2 },
        { id: 'G', labelFa: 'گرادیان سرعت اختلاط سریع (G)', labelEn: 'Rapid-Mix Velocity Gradient G', value: G_grad, unit: 's⁻¹', decimals: 0, highlight: true },
        { id: 'Gt', labelFa: 'عدد بی‌بعد انعقاد (Camp Number G·τ)', labelEn: 'Dimensionless Camp Number G·τ', value: Gt, unit: '', decimals: 0 },
        { id: 'Vol', labelFa: 'حجم مفید حوضچه ته‌نشینی', labelEn: 'Effective Sedimentation Volume', value: Vol, unit: 'm³', decimals: 1 },
      ],
      steps: [
        {
          labelFa: '۱. نرخ بارگذاری سطحی SOR = Q / A_s و زمان ماند هیدرولیکی t_d',
          labelEn: '1. Surface Overflow Rate & Hydraulic Detention Time',
          eqLatex: `\\text{SOR} = \\frac{${Qday}}{${Lt}\\times${Wt}} = ${SOR.toFixed(1)}\\;\\text{m/day},\\qquad t_d = \\frac{24(${Vol.toFixed(1)})}{${Qday}} = ${tdHr.toFixed(2)}\\;\\text{hr}`,
        },
        {
          labelFa: '۲. گرادیان سرعت اختلاط سریع G و عدد کمپ G·τ',
          labelEn: '2. Coagulation Rapid-Mix Gradient G & G·tau',
          eqLatex: `G = \\sqrt{\\frac{${Pmix}}{(${mu.toExponential(2)})(${Vrap})}} = ${G_grad.toFixed(0)}\\;\\text{s}^{-1},\\qquad G\\tau = ${Gt.toFixed(0)}`,
        },
      ],
    };
  }

  // mode === 'wastewater_bod'
  const bod5 = raw.BOD5_mgL ?? 240;
  const kBod = raw.k_bod_d ?? 0.23;
  const kd = raw.k_d_d ?? 0.28;
  const kr = raw.k_r_d ?? 0.65;
  const DOsat = raw.DO_sat_mgL ?? 9.1;
  const DO0 = raw.DO0_mgL ?? 6.8;
  const tTrav = raw.t_travel_d ?? 2.2;
  const bodOut = raw.BOD_out_mgL ?? 22;

  if (!allFinite([bod5, kBod, kd, kr, DOsat, DO0, tTrav, bodOut]) || bod5 <= 0 || kBod <= 0 || kd <= 0 || kr <= 0 || DOsat <= 0 || DO0 < 0 || DO0 > DOsat || tTrav < 0 || bodOut < 0) {
    return invalid('پارامترهای BOD، ثابت‌های کینماتیک (k_d, k_r > 0) و اکسیژن محلول (0 ≤ DO₀ ≤ DO_sat) باید معتبر باشند.', 'Valid BOD, rate constants > 0, and 0 <= DO0 <= DO_sat required.');
  }

  // Note: allow kr != kd cleanly; if equal, handle L'Hopital limit!
  const L0 = bod5 / (1 - Math.exp(-kBod * 5));
  const D0 = DOsat - DO0;
  const removalPct = ((bod5 - bodOut) / bod5) * 100;

  let tc = 0;
  let Dc = 0;
  let Dt = 0;
  if (Math.abs(kr - kd) < 1e-6) {
    tc = Math.max(0, 1 / kr - D0 / (kd * L0));
    Dc = (kd * L0 * tc + D0) * Math.exp(-kr * tc);
    Dt = (kd * L0 * tTrav + D0) * Math.exp(-kr * tTrav);
  } else {
    const numLog = (kr / kd) * (1 - (D0 * (kr - kd)) / (kd * L0));
    tc = numLog > 0 ? Math.max(0, Math.log(numLog) / (kr - kd)) : 0;
    Dc = ((kd * L0) / (kr - kd)) * (Math.exp(-kd * tc) - Math.exp(-kr * tc)) + D0 * Math.exp(-kr * tc);
    Dt = ((kd * L0) / (kr - kd)) * (Math.exp(-kd * tTrav) - Math.exp(-kr * tTrav)) + D0 * Math.exp(-kr * tTrav);
  }

  const DOmin = Math.max(0, DOsat - Dc);
  const DO_at_t = Math.max(0, DOsat - Dt);

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (Dc >= DOsat) {
    warningsFa.push(`کمبود اکسیژن بحرانی (D_c = ${Dc.toFixed(2)} mg/L ≥ DO_sat) منجر به شرایط بی‌هوازی/سپتیک کامل در رودخانه (DO_min = 0 mg/L) می‌شود.`);
    warningsEn.push(`Critical deficit (D_c = ${Dc.toFixed(2)} mg/L >= DO_sat) depletes dissolved oxygen completely (anaerobic/septic reach, DO_min = 0 mg/L).`);
  } else if (DOmin < 4.0) {
    warningsFa.push(`اکسیژن محلول بحرانی رودخانه (DO_min = ${DOmin.toFixed(2)} mg/L) زیر حد استاندارد حیات آبزیان (۴.۰ mg/L) افت می‌کند.`);
    warningsEn.push(`Critical river DO (${DOmin.toFixed(2)} mg/L) drops below 4.0 mg/L aquatic life threshold.`);
  }
  if (removalPct < 85) {
    warningsFa.push(`راندمان تصفیه BOD (${removalPct.toFixed(1)}٪) کمتر از حداقل ۸۵٪ استاندارد تصفیه بیولوژیکی ثانویه است.`);
    warningsEn.push(`BOD removal efficiency (${removalPct.toFixed(1)}%) is below 85% secondary treatment standard.`);
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'L0', labelFa: 'BOD نهایی مخلوط اولیه (L₀)', labelEn: 'Ultimate BOD (L₀)', value: L0, unit: 'mg/L', decimals: 1 },
      { id: 'eff', labelFa: 'راندمان حذف BOD تصفیه‌خانه', labelEn: 'BOD₅ Removal Efficiency', value: removalPct, unit: '%', decimals: 1 },
      { id: 'tc', labelFa: 'زمان رسیدن به افت اکسیژن بحرانی (t_c)', labelEn: 'Critical DO Sag Time t_c', value: tc, unit: 'day', decimals: 2 },
      { id: 'Dc', labelFa: 'کمبود بحرانی اکسیژن (D_c)', labelEn: 'Critical Oxygen Deficit D_c', value: Dc, unit: 'mg/L', decimals: 2 },
      { id: 'DOmin', labelFa: 'حداقل اکسیژن محلول بحرانی رودخانه (DO_min)', labelEn: 'Minimum Critical Dissolved Oxygen', value: DOmin, unit: 'mg/L', decimals: 2, highlight: true },
      { id: 'DOt', labelFa: 'اکسیژن محلول در زمان t مفروض', labelEn: 'Dissolved Oxygen at Travel Time t', value: DO_at_t, unit: 'mg/L', decimals: 2, highlight: true },
    ],
    steps: [
      {
        labelFa: '۱. تبدیل BOD₅ به اکسیژن‌خواهی نهایی L₀ و کمبود اولیه D₀',
        labelEn: '1. Ultimate BOD L₀ & Initial Oxygen Deficit D₀',
        eqLatex: `L_0 = \\frac{${bod5}}{1 - e^{-5(${kBod})}} = ${L0.toFixed(1)}\\;\\text{mg/L},\\qquad D_0 = ${DOsat} - ${DO0} = ${D0.toFixed(2)}\\;\\text{mg/L}`,
      },
      {
        labelFa: '۲. معادله استریتر–فلپس: زمان بحرانی t_c و حداقل اکسیژن محلول DO_min',
        labelEn: '2. Streeter-Phelps Critical Time t_c & Minimum DO',
        eqLatex: `t_c = ${tc.toFixed(2)}\\;\\text{day},\\quad D_c = ${Dc.toFixed(2)}\\;\\text{mg/L} \\implies \\text{DO}_{\\min} = ${DOsat} - ${Dc.toFixed(2)} = ${DOmin.toFixed(2)}\\;\\text{mg/L}`,
      },
    ],
  };
}
