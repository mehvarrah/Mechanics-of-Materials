/**
 * Highway & Transportation Engineering Solver Engine (Faculty 4 — Phase 5)
 * Pure TypeScript analytical engine (no React/DOM dependencies).
 *
 * Units: SI (m, cm, km/h, m/s², kPa, MPa, m³/s, veh/hr, veh/km).
 * Educational Analysis — Not a substitute for official AASHTO/HCM/National road design codes.
 */

import type { CalcOutput } from './mechanics_calculators';

export type HighwayModeId =
  | 'horizontal_curve'
  | 'vertical_sight'
  | 'pavement_sn'
  | 'traffic_flow'
  | 'earthwork_drainage';

export interface HighwayLabInputs {
  // Horizontal Curve
  V_kmh?: number;
  e_pct?: number;
  fs?: number;
  R_m?: number;
  Delta_deg?: number;
  // Vertical Curve & SSD
  t_react_s?: number;
  decel_mps2?: number;
  G_grade_pct?: number;
  g1_pct?: number;
  g2_pct?: number;
  // Pavement SN (AASHTO 93 Flexible)
  W18_M?: number;
  ZR?: number;
  S0?: number;
  deltaPSI?: number;
  MR_MPa?: number;
  a1?: number;
  D1_cm?: number;
  a2?: number;
  D2_cm?: number;
  m2?: number;
  a3?: number;
  D3_cm?: number;
  m3?: number;
  // Traffic Flow (Greenshields + HCM Density)
  uf_kmh?: number;
  kj_vpkpl?: number;
  k_vpkpl?: number;
  PHF?: number;
  lanes?: number;
  V_hr?: number;
  // Earthwork & Drainage
  Ac1_m2?: number;
  Ac2_m2?: number;
  Af1_m2?: number;
  Af2_m2?: number;
  L_st_m?: number;
  f_shrink?: number;
  C_runoff?: number;
  I_mmhr?: number;
  A_ha?: number;
}

const G_GRAVITY = 9.81;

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

export function calcHighwayLab(mode: HighwayModeId, raw: HighwayLabInputs): CalcOutput {
  if (mode === 'horizontal_curve') {
    const V = raw.V_kmh ?? 90;
    const e_pct = raw.e_pct ?? 6.0;
    const fs = raw.fs ?? 0.12;
    const R = raw.R_m ?? 360;
    const Delta = raw.Delta_deg ?? 36;

    if (!allFinite([V, e_pct, fs, R, Delta])) {
      return invalid('ورودی نامعتبر: مقادیر عددی قوس افقی را بررسی کنید.', 'Invalid numeric input for horizontal curve.');
    }
    if (V <= 0 || R <= 0 || fs <= 0 || e_pct < 0 || e_pct > 12 || Delta <= 0 || Delta >= 179) {
      return invalid(
        'سرعت طرح و شعاع قوس > 0، ضریب اصطکاک جانبی > 0، دوربرگرد e بین ۰ تا ۱۲٪ و زاویه انحراف بین ۰ تا ۱۷۹ درجه باید باشند.',
        'V > 0, R > 0, fs > 0, superelevation e in [0, 12]%, and deflection angle Delta in (0, 179)° required.'
      );
    }

    const e = e_pct / 100;
    const R_min = (V * V) / (127 * (e + fs));
    const ef_req = (V * V) / (127 * R);
    const f_mobilized = ef_req - e;
    const deltaRad = (Delta * Math.PI) / 180;
    const halfRad = deltaRad / 2;

    const T = R * Math.tan(halfRad);
    const Lc = R * deltaRad;
    const E = R * (1 / Math.cos(halfRad) - 1);
    const M = R * (1 - Math.cos(halfRad));
    const C = 2 * R * Math.sin(halfRad);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (R < R_min) {
      warningsFa.push(
        `هشدار ایمنی هندسی: شعاع انتخابی R=${R.toFixed(1)} m کوچک‌تر از حداقل شعاع مجاز R_min=${R_min.toFixed(1)} m است (فراتر از اصطکاک جانبی مجاز).`
      );
      warningsEn.push(
        `Geometric safety alert: Selected radius R=${R.toFixed(1)} m is smaller than minimum radius R_min=${R_min.toFixed(1)} m.`
      );
    }
    if (f_mobilized < 0) {
      warningsFa.push('در این شعاع و سرعت، دوربرگرد e به‌تنهایی نیروی گریز از مرکز را خنثی کرده و اصطکاک به سمت داخل قوس عمل می‌کند.');
      warningsEn.push('At this radius and speed, superelevation alone balances centrifugal force (negative mobilized side friction).');
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'R_min', labelFa: 'حداقل شعاع مجاز قوس (R_min)', labelEn: 'Minimum Curve Radius R_min', value: R_min, unit: 'm', decimals: 1, highlight: true },
        { id: 'f_mob', labelFa: 'اصطکاک جانبی مصرفی (f_req)', labelEn: 'Mobilized Side Friction f_req', value: f_mobilized, unit: '', decimals: 3 },
        { id: 'T', labelFa: 'طول مماس قوس (T)', labelEn: 'Tangent Length T', value: T, unit: 'm', decimals: 2, highlight: true },
        { id: 'Lc', labelFa: 'طول قوس دایره‌ای (L_c)', labelEn: 'Circular Curve Length L_c', value: Lc, unit: 'm', decimals: 2, highlight: true },
        { id: 'C', labelFa: 'طول وتر طویل (C)', labelEn: 'Long Chord C', value: C, unit: 'm', decimals: 2 },
        { id: 'E', labelFa: 'فاصله خارجی از رأس (E)', labelEn: 'External Distance E', value: E, unit: 'm', decimals: 2 },
        { id: 'M', labelFa: 'سهم میانی قوس (M)', labelEn: 'Middle Ordinate M', value: M, unit: 'm', decimals: 2 },
      ],
      steps: [
        {
          labelFa: '۱. حداقل شعاع مجاز قوس افقی (رابطه تعادل گریز از مرکز AASHTO)',
          labelEn: '1. Minimum Horizontal Radius (Centrifugal Equilibrium)',
          eqLatex: `R_{\\min} = \\frac{V^2}{127(e + f_s)} = \\frac{${V.toFixed(1)}^2}{127(${e.toFixed(3)} + ${fs.toFixed(3)})} = ${R_min.toFixed(2)}\\;\\text{m}`,
        },
        {
          labelFa: '۲. اصطکاک جانبی بسیج‌شده در شعاع انتخابی R',
          labelEn: '2. Mobilized Side Friction at Selected Radius R',
          eqLatex: `f_{\\text{req}} = \\frac{V^2}{127R} - e = ${ef_req.toFixed(4)} - ${e.toFixed(3)} = ${f_mobilized.toFixed(4)}`,
        },
        {
          labelFa: '۳. عناصر هندسی قوس دایره‌ای ساده (مماس، طول قوس، وتر، فاصله خارجی و سهم)',
          labelEn: '3. Simple Circular Curve Geometric Elements',
          eqLatex: `T = R\\tan\\frac{\\Delta}{2} = ${T.toFixed(2)}\\;\\text{m},\\quad L_c = R\\Delta_{\\text{rad}} = ${Lc.toFixed(2)}\\;\\text{m},\\quad M = R\\left(1-\\cos\\frac{\\Delta}{2}\\right) = ${M.toFixed(2)}\\;\\text{m}`,
        },
      ],
    };
  }

  if (mode === 'vertical_sight') {
    const V = raw.V_kmh ?? 100;
    const tr = raw.t_react_s ?? 2.5;
    const decel = raw.decel_mps2 ?? 3.4;
    const G_pct = raw.G_grade_pct ?? -3.0;
    const g1 = raw.g1_pct ?? 3.5;
    const g2 = raw.g2_pct ?? -2.5;

    if (!allFinite([V, tr, decel, G_pct, g1, g2])) {
      return invalid('ورودی نامعتبر: مقادیر مسافت دید و قوس قائم را بررسی کنید.', 'Invalid numeric input for sight distance / vertical curve.');
    }
    if (V <= 0 || tr < 0 || decel <= 0 || Math.abs(G_pct) > 20 || Math.abs(g1) > 20 || Math.abs(g2) > 20) {
      return invalid('سرعت > 0، شتاب ترمز > 0، زمان واکنش >= 0 و شیب‌ها در بازه منطقی ±۲۰٪ باشند.', 'V > 0, deceleration > 0, reaction time >= 0, and grades within +/-20% required.');
    }

    const G = G_pct / 100;
    const effDecelRatio = decel / G_GRAVITY + G;
    if (effDecelRatio <= 0.02) {
      return invalid('شیب نزولی نسبت به شتاب ترمز بسیار تند است (ترمزگیری مؤثر نزدیک به صفر).', 'Downgrade is too steep relative to braking deceleration.');
    }

    const d_react = 0.278 * V * tr;
    const d_brake = (V * V) / (254 * effDecelRatio);
    const SSD = d_react + d_brake;

    const A = Math.abs(g1 - g2);
    const isCrest = g1 > g2;
    const isSag = g1 < g2;

    let L_min = 0;
    let K_val = 0;
    if (A > 1e-6) {
      if (isCrest) {
        const L_ge = (A * SSD * SSD) / 658;
        L_min = L_ge >= SSD ? L_ge : 2 * SSD - 658 / A;
      } else {
        const denom = 120 + 3.5 * SSD;
        const L_ge = (A * SSD * SSD) / denom;
        L_min = L_ge >= SSD ? L_ge : 2 * SSD - denom / A;
      }
      L_min = Math.max(0.6 * V, L_min); // AASHTO minimum length guideline L >= 0.6V
      K_val = L_min / A;
    }

    const curveTypeLabelFa = isCrest ? 'قوس قائم محدب (Crest Curve)' : isSag ? 'قوس قائم مقعر (Sag Curve)' : 'تغییر شیب صفر (بدون قوس)';
    const curveTypeLabelEn = isCrest ? 'Crest Vertical Curve' : isSag ? 'Sag Vertical Curve' : 'Zero Grade Break';

    return {
      ok: true,
      warningsFa: [
        `نوع قوس قائم تشخیص‌داده‌شده از g₁ به g₂: ${curveTypeLabelFa}. حداقل طول توصیه‌شده همچنین با قید راحتی L ≥ 0.6V = ${(0.6 * V).toFixed(0)} m کنترل شده است.`,
      ],
      warningsEn: [
        `Detected vertical curve type: ${curveTypeLabelEn}. Minimum length also honors the 0.6V (${(0.6 * V).toFixed(0)} m) comfort criterion.`,
      ],
      results: [
        { id: 'd_react', labelFa: 'مسافت واکنش راننده (d_r)', labelEn: 'Reaction Distance d_r', value: d_react, unit: 'm', decimals: 1 },
        { id: 'd_brake', labelFa: 'مسافت ترمز روی شیب (d_b)', labelEn: 'Braking Distance d_b', value: d_brake, unit: 'm', decimals: 1 },
        { id: 'SSD', labelFa: 'مسافت دید توقف (SSD)', labelEn: 'Stopping Sight Distance SSD', value: SSD, unit: 'm', decimals: 1, highlight: true },
        { id: 'A_diff', labelFa: 'تفاضل جبری شیب‌ها (A = |g₁−g₂|)', labelEn: 'Algebraic Grade Diff A', value: A, unit: '%', decimals: 2 },
        { id: 'L_min', labelFa: 'حداقل طول قوس قائم (L_min)', labelEn: 'Min Vertical Curve Length L_min', value: L_min, unit: 'm', decimals: 1, highlight: true },
        { id: 'K_val', labelFa: 'نرخ انحنای قائم (K = L_min / A)', labelEn: 'Curvature Rate K = L/A', value: K_val, unit: 'm/%', decimals: 1, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. مسافت دید توقف AASHTO شامل واکنش و ترمز روی شیب طولی G',
          labelEn: '1. AASHTO Stopping Sight Distance (Reaction + Grade Braking)',
          eqLatex: `SSD = 0.278\\,V\\,t_r + \\frac{V^2}{254\\left(\\frac{a}{9.81}+G\\right)} = ${d_react.toFixed(1)} + ${d_brake.toFixed(1)} = ${SSD.toFixed(1)}\\;\\text{m}`,
        },
        {
          labelFa: '۲. تفاضل جبری شیب‌ها و حداقل طول قوس قائم برای تأمین دید توقف',
          labelEn: '2. Grade Change A & Minimum Vertical Curve Length',
          eqLatex: `A = |${g1.toFixed(1)} - (${g2.toFixed(1)})| = ${A.toFixed(2)}\\%,\\qquad L_{\\min} = ${L_min.toFixed(1)}\\;\\text{m},\\qquad K = \\frac{L_{\\min}}{A} = ${K_val.toFixed(1)}\\;\\text{m}/\\%`,
        },
      ],
    };
  }

  if (mode === 'pavement_sn') {
    const W18_M = raw.W18_M ?? 5.0;
    const ZR = raw.ZR ?? -1.282;
    const S0 = raw.S0 ?? 0.45;
    const deltaPSI = raw.deltaPSI ?? 1.7;
    const MR_MPa = raw.MR_MPa ?? 55;
    const a1 = raw.a1 ?? 0.44;
    const D1_cm = raw.D1_cm ?? 12;
    const a2 = raw.a2 ?? 0.14;
    const D2_cm = raw.D2_cm ?? 20;
    const m2 = raw.m2 ?? 1.0;
    const a3 = raw.a3 ?? 0.11;
    const D3_cm = raw.D3_cm ?? 25;
    const m3 = raw.m3 ?? 1.0;

    if (!allFinite([W18_M, ZR, S0, deltaPSI, MR_MPa, a1, D1_cm, a2, D2_cm, m2, a3, D3_cm, m3])) {
      return invalid('ورودی نامعتبر: مقادیر روسازی را بررسی کنید.', 'Invalid numeric input for flexible pavement.');
    }
    if (W18_M <= 0 || S0 <= 0 || deltaPSI <= 0 || deltaPSI >= 2.7 || MR_MPa <= 0 || D1_cm < 0 || D2_cm < 0 || D3_cm < 0 || a1 <= 0 || a2 <= 0 || a3 <= 0 || m2 <= 0 || m3 <= 0) {
      return invalid(
        'بار محوری W18 > 0، مدول بستر M_R > 0، افت سرویس‌دهی ΔPSI در (0, 2.7) و ضرایب/ضخامت لایه‌ها معتبر باشند.',
        'W18 > 0, M_R > 0, deltaPSI in (0, 2.7), and positive layer/drainage coefficients required.'
      );
    }

    const W18 = W18_M * 1e6;
    const targetLogW18 = Math.log10(W18);
    const MR_psi = MR_MPa * 145.0377377;

    const evalAashtoLogW18 = (SN: number): number => {
      const termPsi = Math.log10(deltaPSI / 2.7) / (0.4 + 1094 / Math.pow(SN + 1, 5.19));
      return ZR * S0 + 9.36 * Math.log10(SN + 1) - 0.2 + termPsi + 2.32 * Math.log10(MR_psi) - 8.07;
    };

    // Monotonically increasing in SN -> bisection in [0.1, 20]
    let lo = 0.1;
    let hi = 20.0;
    for (let iter = 0; iter < 60; iter++) {
      const mid = 0.5 * (lo + hi);
      if (evalAashtoLogW18(mid) < targetLogW18) lo = mid;
      else hi = mid;
    }
    const SN_req = 0.5 * (lo + hi);

    const D1_in = D1_cm / 2.54;
    const D2_in = D2_cm / 2.54;
    const D3_in = D3_cm / 2.54;
    const SN_prov = a1 * D1_in + a2 * D2_in * m2 + a3 * D3_in * m3;
    const ratio = SN_prov / SN_req;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (SN_prov < SN_req) {
      warningsFa.push(`عدد سازه‌ای تأمین‌شده (SN_prov = ${SN_prov.toFixed(2)}) کمتر از مقدار موردنیاز (${SN_req.toFixed(2)}) است؛ ضخامت آسفالت یا اساس را افزایش دهید.`);
      warningsEn.push(`Provided Structural Number (${SN_prov.toFixed(2)}) is below required SN (${SN_req.toFixed(2)}); increase layer thicknesses.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'MR_psi', labelFa: 'مدول ارتجاعی بستر (M_R)', labelEn: 'Subgrade Modulus M_R (psi)', value: MR_psi, unit: 'psi', decimals: 0 },
        { id: 'SN_req', labelFa: 'عدد سازه‌ای موردنیاز AASHTO 93 (SN_req)', labelEn: 'Required Structural Number SN_req', value: SN_req, unit: '', decimals: 2, highlight: true },
        { id: 'SN_prov', labelFa: 'عدد سازه‌ای تأمین‌شده مقطع (SN_prov)', labelEn: 'Provided Structural Number SN_prov', value: SN_prov, unit: '', decimals: 2, highlight: true },
        { id: 'ratio', labelFa: 'نسبت کفایت سازه‌ای (SN_prov / SN_req)', labelEn: 'Structural Adequacy Ratio', value: ratio, unit: '', decimals: 2, highlight: true },
        { id: 'D_tot_cm', labelFa: 'ضخامت کل لایه‌های روسازی (D_total)', labelEn: 'Total Pavement Thickness', value: D1_cm + D2_cm + D3_cm, unit: 'cm', decimals: 1 },
      ],
      steps: [
        {
          labelFa: '۱. حل معادله عددی AASHTO 1993 برای عدد سازه‌ای موردنیاز SN_req',
          labelEn: '1. Numerical Bisection Solution of AASHTO 1993 Flexible Pavement Equation',
          eqLatex: `\\log_{10}(${W18.toExponential(2)}) = Z_R S_0 + 9.36\\log_{10}(SN+1)-0.20 + \\frac{\\log_{10}(\\Delta PSI/2.7)}{0.40+1094/(SN+1)^{5.19}} + 2.32\\log_{10}(${MR_psi.toFixed(0)}) - 8.07 \\implies SN_{\\text{req}} = ${SN_req.toFixed(2)}`,
        },
        {
          labelFa: '۲. محاسبه عدد سازه‌ای تأمین‌شده بر حسب اینچ و ضرایب لایه/زهکشی',
          labelEn: '2. Provided Structural Number Across HMA, Base, and Subbase Layers',
          eqLatex: `SN_{\\text{prov}} = a_1 D_1 + a_2 D_2 m_2 + a_3 D_3 m_3 = ${a1.toFixed(2)}(${D1_in.toFixed(2)}) + ${a2.toFixed(2)}(${D2_in.toFixed(2)})(${m2.toFixed(2)}) + ${a3.toFixed(2)}(${D3_in.toFixed(2)})(${m3.toFixed(2)}) = ${SN_prov.toFixed(2)}`,
        },
      ],
    };
  }

  if (mode === 'traffic_flow') {
    const uf = raw.uf_kmh ?? 100;
    const kj = raw.kj_vpkpl ?? 140;
    const k = raw.k_vpkpl ?? 42;
    const PHF = raw.PHF ?? 0.92;
    const lanes = raw.lanes ?? 2;
    const V_hr = raw.V_hr ?? 2800;

    if (!allFinite([uf, kj, k, PHF, lanes, V_hr])) {
      return invalid('ورودی نامعتبر: پارامترهای جریان ترافیک را بررسی کنید.', 'Invalid numeric input for traffic flow.');
    }
    if (uf <= 0 || kj <= 0 || k < 0 || k > kj || PHF <= 0 || PHF > 1 || lanes < 1 || V_hr < 0) {
      return invalid(
        'سرعت آزاد u_f > 0، چگالی انسداد k_j > 0، چگالی k در [0, k_j]، ضریب ساعت اوج PHF در (0, 1] و تعداد خط >= 1 الزامی است.',
        'u_f > 0, k_j > 0, 0 <= k <= k_j, PHF in (0, 1], and lanes >= 1 required.'
      );
    }

    const u = uf * (1 - k / kj);
    const q_k = u * k;
    const km = kj / 2;
    const um = uf / 2;
    const q_max = (uf * kj) / 4;
    const headway_s = q_k > 1e-6 ? 3600 / q_k : 9999;

    const vp = V_hr / (PHF * Math.round(lanes));
    const vcRatio = vp / q_max;

    // Educational density-based LOS classification per HCM passenger-car density thresholds
    const los =
      k <= 7
        ? 'LOS A (Free Flow)'
        : k <= 11
        ? 'LOS B (Reasonably Free Flow)'
        : k <= 16
        ? 'LOS C (Stable Flow)'
        : k <= 22
        ? 'LOS D (Approaching Unstable)'
        : k <= 28
        ? 'LOS E (At/Near Capacity)'
        : 'LOS F (Breakdown / Forced Flow)';

    const warningsFa: string[] = [
      `وضعیت سطح سرویس آموزشی بر مبنای چگالی لحظه‌ای k = ${k.toFixed(1)} veh/km/ln: ${los}.`,
    ];
    const warningsEn: string[] = [
      `Educational Level of Service based on stream density k = ${k.toFixed(1)} veh/km/ln: ${los}.`,
    ];
    if (vcRatio > 1.0) {
      warningsFa.push(`نسبت تقاضای ۱۵دقیقه‌ای به ظرفیت (v_p / q_max = ${vcRatio.toFixed(2)}) از ۱.۰ فراتر رفته و صف‌زدگی رخ می‌دهد.`);
      warningsEn.push(`15-min peak demand exceeds lane capacity (v_p / q_max = ${vcRatio.toFixed(2)} > 1.0); queueing expected.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'u_stream', labelFa: 'سرعت میانگین جریان (u)', labelEn: 'Stream Speed u(k)', value: u, unit: 'km/h', decimals: 1, highlight: true },
        { id: 'q_stream', labelFa: 'دبی جریان در خط (q)', labelEn: 'Lane Flow Rate q(k)', value: q_k, unit: 'veh/h/ln', decimals: 0, highlight: true },
        { id: 'q_max', labelFa: 'حداکثر ظرفیت تئوریک خط (q_max)', labelEn: 'Maximum Capacity q_max', value: q_max, unit: 'veh/h/ln', decimals: 0, highlight: true },
        { id: 'km', labelFa: 'چگالی بحرانی در ظرفیت (k_m = k_j/2)', labelEn: 'Optimal Density k_m', value: km, unit: 'veh/km/ln', decimals: 1 },
        { id: 'um', labelFa: 'سرعت بحرانی در ظرفیت (u_m = u_f/2)', labelEn: 'Speed at Capacity u_m', value: um, unit: 'km/h', decimals: 1 },
        { id: 'vp', labelFa: 'نرخ جریان اوج ۱۵ دقیقه‌ای (v_p)', labelEn: 'Peak 15-min Flow v_p', value: vp, unit: 'veh/h/ln', decimals: 0 },
        { id: 'vc_ratio', labelFa: 'نسبت تقاضا به ظرفیت (v_p / q_max)', labelEn: 'Demand-to-Capacity Ratio', value: vcRatio, unit: '', decimals: 2 },
        { id: 'headway', labelFa: 'سرفاصله زمانی متوسط (h_t)', labelEn: 'Mean Time Headway h_t', value: headway_s, unit: 's/veh', decimals: 2 },
      ],
      steps: [
        {
          labelFa: '۱. مدل خطی سرعت–چگالی گرین‌شیلدز و دبی جریان',
          labelEn: '1. Greenshields Speed-Density & Fundamental Flow Equation',
          eqLatex: `u = u_f\\left(1 - \\frac{k}{k_j}\\right) = ${u.toFixed(1)}\\;\\text{km/h},\\qquad q = u\\cdot k = ${q_k.toFixed(0)}\\;\\text{veh/h/ln}`,
        },
        {
          labelFa: '۲. ظرفیت بیشینه خط و نسبت حجم اوج ۱۵ دقیقه‌ای (PHF)',
          labelEn: '2. Theoretical Lane Capacity & Peak Hour Factor Flow Rate',
          eqLatex: `q_{\\max} = \\frac{u_f k_j}{4} = ${q_max.toFixed(0)}\\;\\text{veh/h/ln},\\qquad v_p = \\frac{V}{PHF\\cdot N} = ${vp.toFixed(0)}\\;\\text{veh/h/ln}`,
        },
      ],
    };
  }

  // mode === 'earthwork_drainage'
  const Ac1 = raw.Ac1_m2 ?? 28;
  const Ac2 = raw.Ac2_m2 ?? 42;
  const Af1 = raw.Af1_m2 ?? 14;
  const Af2 = raw.Af2_m2 ?? 22;
  const L_st = raw.L_st_m ?? 50;
  const f_shrink = raw.f_shrink ?? 0.9;
  const C = raw.C_runoff ?? 0.72;
  const I = raw.I_mmhr ?? 65;
  const A_ha = raw.A_ha ?? 4.5;

  if (!allFinite([Ac1, Ac2, Af1, Af2, L_st, f_shrink, C, I, A_ha])) {
    return invalid('ورودی نامعتبر: مقادیر عملیات خاکی و زهکشی را بررسی کنید.', 'Invalid numeric input for earthwork & drainage.');
  }
  if (Ac1 < 0 || Ac2 < 0 || Af1 < 0 || Af2 < 0 || L_st <= 0 || f_shrink <= 0 || f_shrink > 1.5 || C <= 0 || C > 1 || I <= 0 || A_ha <= 0) {
    return invalid(
      'مساحت مقاطع >= 0، فاصله ایستگاه > 0، ضریب تبدیل تراکم در (0, 1.5]، ضریب رواناب C در (0, 1] و شدت بارش/مساحت حوضه > 0 الزامی است.',
      'Section areas >= 0, station length > 0, shrink factor in (0, 1.5], runoff C in (0, 1], and I, A_ha > 0 required.'
    );
  }

  const V_cut = 0.5 * (Ac1 + Ac2) * L_st;
  const V_fill = 0.5 * (Af1 + Af2) * L_st;
  const V_usable_fill = V_cut * f_shrink;
  const netBalance = V_usable_fill - V_fill;

  // Rational Method SI: Q (m^3/s) = C * I(mm/h) * A(ha) / 360
  const Q_runoff = (C * I * A_ha) / 360;
  const Q_lps = Q_runoff * 1000;

  return {
    ok: true,
    warningsFa: [
      netBalance >= 0
        ? `حجم خاکبرداری پس از اعمال ضریب تبدیل تراکم (${f_shrink.toFixed(2)}) دارای مازاد ${netBalance.toFixed(1)} m³ است (انتقال به دپو یا بازه خاکریزی مجاور).`
        : `در این بازه کسری خاک به میزان ${Math.abs(netBalance).toFixed(1)} m³ وجود دارد (نیاز به قرضه یا حمل از بازه خاکبرداری).`,
    ],
    warningsEn: [
      netBalance >= 0
        ? `Compacted cut yields a surplus of ${netBalance.toFixed(1)} m³ (waste or overhaul forward).`
        : `Section experiences a fill deficit of ${Math.abs(netBalance).toFixed(1)} m³ (borrow or haul required).`,
    ],
    results: [
      { id: 'V_cut', labelFa: 'حجم خاکبرداری طبیعی (V_cut)', labelEn: 'Bank Cut Volume V_cut', value: V_cut, unit: 'm³', decimals: 1 },
      { id: 'V_fill', labelFa: 'حجم خاکریزی متراکم (V_fill)', labelEn: 'Compacted Fill Volume V_fill', value: V_fill, unit: 'm³', decimals: 1 },
      { id: 'netBalance', labelFa: 'تراز خالص دیاگرام جرم (ΔM)', labelEn: 'Net Mass-Haul Balance ΔM', value: netBalance, unit: 'm³', decimals: 1, highlight: true },
      { id: 'Q_runoff', labelFa: 'دبی اوج رواناب طراحی (روش منطقی Q)', labelEn: 'Rational Peak Runoff Q', value: Q_runoff, unit: 'm³/s', decimals: 3, highlight: true },
      { id: 'Q_lps', labelFa: 'دبی رواناب بر حسب لیتر بر ثانیه', labelEn: 'Peak Runoff (L/s)', value: Q_lps, unit: 'L/s', decimals: 1 },
    ],
    steps: [
      {
        labelFa: '۱. محاسبه حجم خاکبرداری و خاکریزی به روش میانگین سطوح انتهایی و تراز جرم',
        labelEn: '1. Average End-Area Earthwork Volumes & Shrinkage-Adjusted Balance',
        eqLatex: `V_{\\text{cut}} = \\frac{${Ac1}+${Ac2}}{2}\\times ${L_st} = ${V_cut.toFixed(1)}\\;\\text{m}^3,\\quad \\Delta M = ${f_shrink.toFixed(2)}\\,V_{\\text{cut}} - V_{\\text{fill}} = ${netBalance.toFixed(1)}\\;\\text{m}^3`,
      },
      {
        labelFa: '۲. دبی اوج رواناب حوضه روسازی و ترانشه به روش منطقی (Rational Method)',
        labelEn: '2. Rational Formula Peak Highway Stormwater Runoff',
        eqLatex: `Q = \\frac{C\\,I\\,A}{360} = \\frac{${C.toFixed(2)}\\times ${I.toFixed(1)}\\times ${A_ha.toFixed(2)}}{360} = ${Q_runoff.toFixed(3)}\\;\\text{m}^3/\\text{s} = ${Q_lps.toFixed(1)}\\;\\text{L/s}`,
      },
    ],
  };
}
