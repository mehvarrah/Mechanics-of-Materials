/**
 * Concrete Technology Virtual Labs Analytical Engine (Track A — fac05)
 * Pure TypeScript engineering logic, strictly separated from React UI.
 * SI Units throughout: mm, g, kg, kg/m³, MPa, %, °C.
 *
 * Phase 3 Engines:
 *  1. Lab 1 — Aggregate Sieve Gradation & Fineness Modulus (ASTM C33 / C136)
 *  2. Lab 2 — Aggregate Specific Gravity, Absorption & Exact SSD Moisture Adjustment (ASTM C127 / C128)
 *  3. Helper — Portland Clinker Bogue Potential Phase Estimator (ASTM C150)
 *
 * All outputs are educational engineering calculations and carry explicit assumptions/limitations.
 */

// ============================================================================
// 1. LAB 1: AGGREGATE SIEVE GRADATION & FINENESS MODULUS (ASTM C33 / C136)
// ============================================================================
export type AggregateGradationKind = 'fine_sand' | 'coarse_57';

export interface SieveSpecRow {
  label: string;
  sizeMm: number;
  minPassingPct: number;
  maxPassingPct: number;
  includedInFM: boolean;
}

export const FINE_AGG_C33_SIEVES: SieveSpecRow[] = [
  { label: '9.5 mm (3/8")', sizeMm: 9.5, minPassingPct: 100, maxPassingPct: 100, includedInFM: false },
  { label: '4.75 mm (#4)', sizeMm: 4.75, minPassingPct: 95, maxPassingPct: 100, includedInFM: true },
  { label: '2.36 mm (#8)', sizeMm: 2.36, minPassingPct: 80, maxPassingPct: 100, includedInFM: true },
  { label: '1.18 mm (#16)', sizeMm: 1.18, minPassingPct: 50, maxPassingPct: 85, includedInFM: true },
  { label: '0.60 mm (#30)', sizeMm: 0.6, minPassingPct: 25, maxPassingPct: 60, includedInFM: true },
  { label: '0.30 mm (#50)', sizeMm: 0.3, minPassingPct: 5, maxPassingPct: 30, includedInFM: true },
  { label: '0.15 mm (#100)', sizeMm: 0.15, minPassingPct: 0, maxPassingPct: 10, includedInFM: true },
];

// ASTM C33 Size Number 57 (25.0 mm to 4.75 mm)
export const COARSE_57_C33_SIEVES: SieveSpecRow[] = [
  { label: '37.5 mm (1.5")', sizeMm: 37.5, minPassingPct: 100, maxPassingPct: 100, includedInFM: false },
  { label: '25.0 mm (1")', sizeMm: 25.0, minPassingPct: 95, maxPassingPct: 100, includedInFM: false },
  { label: '19.0 mm (3/4")', sizeMm: 19.0, minPassingPct: 60, maxPassingPct: 90, includedInFM: false }, // reference guidance interpolation
  { label: '12.5 mm (1/2")', sizeMm: 12.5, minPassingPct: 25, maxPassingPct: 60, includedInFM: false },
  { label: '9.5 mm (3/8")', sizeMm: 9.5, minPassingPct: 15, maxPassingPct: 40, includedInFM: false }, // reference guidance interpolation
  { label: '4.75 mm (#4)', sizeMm: 4.75, minPassingPct: 0, maxPassingPct: 10, includedInFM: false },
  { label: '2.36 mm (#8)', sizeMm: 2.36, minPassingPct: 0, maxPassingPct: 5, includedInFM: false },
];

export interface SieveComputedRow extends SieveSpecRow {
  retained_g: number;
  retainedPct: number;
  cumRetainedPct: number;
  passingPct: number;
  inSpec: boolean;
}

export interface GradationAnalysisResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  kind: AggregateGradationKind;
  totalMass_g: number;
  panMass_g: number;
  rows: SieveComputedRow[];
  finenessModulus: number | null; // Defined formally for fine aggregate (ASTM C33: 2.30–3.10)
  outOfSpecCount: number;
  overallStatus: 'pass' | 'warning' | 'fail';
  diagnosisFa: string;
  diagnosisEn: string;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeAggregateGradation(
  kind: AggregateGradationKind,
  retainedMasses_g: number[],
  panMass_g: number
): GradationAnalysisResult {
  const spec = kind === 'fine_sand' ? FINE_AGG_C33_SIEVES : COARSE_57_C33_SIEVES;

  if (retainedMasses_g.length !== spec.length) {
    return {
      ok: false,
      errorFa: 'تعداد داده‌های جرم مانده با تعداد الک‌های استاندارد همخوانی ندارد.',
      errorEn: 'Number of retained-mass entries does not match standard sieve count.',
      kind,
      totalMass_g: 0,
      panMass_g: 0,
      rows: [],
      finenessModulus: null,
      outOfSpecCount: 0,
      overallStatus: 'fail',
      diagnosisFa: 'ورودی نامعتبر',
      diagnosisEn: 'Invalid input',
      warningsFa: [],
      warningsEn: [],
    };
  }

  if (
    !Number.isFinite(panMass_g) ||
    panMass_g < 0 ||
    retainedMasses_g.some((m) => !Number.isFinite(m) || m < 0)
  ) {
    return {
      ok: false,
      errorFa: 'جرم مانده روی هر الک و سینی باید عددی غیرمنفی و معتبر باشد.',
      errorEn: 'Retained mass on every sieve and pan must be a finite non-negative number.',
      kind,
      totalMass_g: 0,
      panMass_g: 0,
      rows: [],
      finenessModulus: null,
      outOfSpecCount: 0,
      overallStatus: 'fail',
      diagnosisFa: 'ورودی نامعتبر',
      diagnosisEn: 'Invalid input',
      warningsFa: [],
      warningsEn: [],
    };
  }

  const totalMass_g = retainedMasses_g.reduce((acc, v) => acc + v, 0) + panMass_g;
  if (totalMass_g <= 0) {
    return {
      ok: false,
      errorFa: 'مجموع جرم نمونه الک‌شده باید بزرگ‌تر از صفر باشد.',
      errorEn: 'Total sieved sample mass must be strictly positive.',
      kind,
      totalMass_g: 0,
      panMass_g,
      rows: [],
      finenessModulus: null,
      outOfSpecCount: 0,
      overallStatus: 'fail',
      diagnosisFa: 'ورودی نامعتبر',
      diagnosisEn: 'Invalid input',
      warningsFa: [],
      warningsEn: [],
    };
  }

  let cumRetained = 0;
  let fmSum = 0;
  let outOfSpecCount = 0;
  let tooFineVotes = 0;
  let tooCoarseVotes = 0;

  const rows: SieveComputedRow[] = spec.map((s, idx) => {
    const m = retainedMasses_g[idx];
    const retainedPct = (m / totalMass_g) * 100;
    cumRetained += retainedPct;
    const passingPct = Math.max(0, 100 - cumRetained);
    const inSpec = passingPct >= s.minPassingPct - 0.05 && passingPct <= s.maxPassingPct + 0.05;
    if (!inSpec) {
      outOfSpecCount += 1;
      if (passingPct > s.maxPassingPct) tooFineVotes += 1;
      if (passingPct < s.minPassingPct) tooCoarseVotes += 1;
    }
    if (s.includedInFM) {
      fmSum += cumRetained;
    }
    return {
      ...s,
      retained_g: m,
      retainedPct,
      cumRetainedPct: cumRetained,
      passingPct,
      inSpec,
    };
  });

  const finenessModulus = kind === 'fine_sand' ? fmSum / 100 : null;
  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (kind === 'fine_sand' && finenessModulus !== null) {
    if (finenessModulus < 2.3) {
      warningsFa.push(
        `مدول نرمی (${finenessModulus.toFixed(2)}) کمتر از ۲.۳۰ است؛ ماسه بیش از حد ریز بوده و تقاضای آب و جمع‌شدگی بتن را بالا می‌برد.`
      );
      warningsEn.push(
        `Fineness modulus (${finenessModulus.toFixed(2)}) is below 2.30; overly fine sand increases water demand and drying shrinkage.`
      );
    } else if (finenessModulus > 3.1) {
      warningsFa.push(
        `مدول نرمی (${finenessModulus.toFixed(2)}) بیشتر از ۳.۱۰ است؛ ماسه خیلی درشت بوده و باعث خشکی مخلوط، سختی پرداخت و خطر آب‌انداختگی می‌شود.`
      );
      warningsEn.push(
        `Fineness modulus (${finenessModulus.toFixed(2)}) exceeds 3.10; overly coarse sand yields harsh mixes prone to bleeding and poor finishability.`
      );
    }
  }

  const panPct = (panMass_g / totalMass_g) * 100;
  if (kind === 'fine_sand' && panPct > 5) {
    warningsFa.push(
      `درصد ریزدانه ردشده از الک ۱۵۰ میکرون (${panPct.toFixed(1)}٪) قابل توجه است؛ انجام آزمون شست‌وشوی الک ۲۰۰ (ASTM C117) برای کنترل لای و رس ضروری است.`
    );
    warningsEn.push(
      `Material passing the 0.15 mm sieve is ${panPct.toFixed(1)}%; perform ASTM C117 #200 wash test to check clay/silt limits.`
    );
  }

  if (outOfSpecCount > 0) {
    warningsFa.push(
      `${outOfSpecCount} الک خارج از محدوده مرجع ASTM C33 قرار دارد؛ ممکن است مخلوط نیازمند اصلاح با اختلاط دو منبع سنگ‌دانه باشد.`
    );
    warningsEn.push(
      `${outOfSpecCount} sieve(s) fall outside ASTM C33 limits; consider blending aggregate sources.`
    );
  }

  let overallStatus: 'pass' | 'warning' | 'fail' = 'pass';
  if (outOfSpecCount > 0) {
    overallStatus = 'fail';
  } else if (warningsFa.length > 0) {
    overallStatus = 'warning';
  }

  let diagnosisFa = 'دانه‌بندی پیوسته و منطبق بر محدوده استاندارد ASTM C33.';
  let diagnosisEn = 'Well-graded aggregate conforming to ASTM C33 envelope limits.';

  if (overallStatus === 'fail') {
    if (tooFineVotes > tooCoarseVotes) {
      diagnosisFa = 'دانه‌بندی خارج از محدوده (گرایش به ریزدانگی بیش از حد — افزایش سطح ویژه و نیاز به آب).';
      diagnosisEn = 'Out of envelope (excessively fine — higher surface area and water demand).';
    } else if (tooCoarseVotes > tooFineVotes) {
      diagnosisFa = 'دانه‌بندی خارج از محدوده (گرایش به درشت‌دانگی — خطر خشکی و جداشدگی).';
      diagnosisEn = 'Out of envelope (excessively coarse — harsh workability and segregation risk).';
    } else {
      diagnosisFa = 'دانه‌بندی نامنظم یا گسسته (Gap-graded)؛ خارج از پوشش ASTM C33 در چند الک.';
      diagnosisEn = 'Irregular / gap-graded curve violating ASTM C33 limits on multiple sieves.';
    }
  } else if (overallStatus === 'warning') {
    diagnosisFa = 'در محدوده الک‌ها قرار دارد اما دارای هشدار کنترلی (مدول نرمی یا درصد ریزدانه).';
    diagnosisEn = 'Inside sieve bounds with advisory warnings (FM or fines fraction).';
  }

  return {
    ok: true,
    kind,
    totalMass_g,
    panMass_g,
    rows,
    finenessModulus,
    outOfSpecCount,
    overallStatus,
    diagnosisFa,
    diagnosisEn,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// 2. LAB 2: SPECIFIC GRAVITY, ABSORPTION & EXACT SSD MOISTURE ADJUSTMENT
// ============================================================================
export type AggregateMoistureState = 'oven_dry' | 'air_dry' | 'ssd' | 'wet';

export interface AggregateSgMoistureInput {
  massOD_g: number; // A: Oven-dry mass in air (g)
  massSSD_g: number; // B: Saturated Surface-Dry mass in air (g)
  massSubmerged_g: number; // C: Apparent mass in water (g)
  batchAggSSD_kgm3: number; // Design SSD aggregate weight per 1 m³ (kg/m³)
  fieldMoisturePct: number; // Total field moisture content on OD basis (%)
  designWater_kgm3: number; // Design effective mixing water (kg/m³)
}

export interface AggregateSgMoistureResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  bulkSgOD: number;
  bulkSgSSD: number;
  apparentSg: number;
  absorptionPct: number;
  freeSurfaceMoisturePct: number;
  moistureState: AggregateMoistureState;
  batchAggOD_kgm3: number;
  batchAggField_kgm3: number;
  waterAdjustment_kgm3: number; // Positive = aggregate adds free water (subtract from mixer water); Negative = aggregate absorbs water (add to mixer water)
  adjustedMixerWater_kgm3: number;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeAggregateSgMoisture(
  input: AggregateSgMoistureInput
): AggregateSgMoistureResult {
  const {
    massOD_g: A,
    massSSD_g: B,
    massSubmerged_g: C,
    batchAggSSD_kgm3,
    fieldMoisturePct,
    designWater_kgm3,
  } = input;

  const invalidResult = (errorFa: string, errorEn: string): AggregateSgMoistureResult => ({
    ok: false,
    errorFa,
    errorEn,
    bulkSgOD: 0,
    bulkSgSSD: 0,
    apparentSg: 0,
    absorptionPct: 0,
    freeSurfaceMoisturePct: 0,
    moistureState: 'ssd',
    batchAggOD_kgm3: 0,
    batchAggField_kgm3: 0,
    waterAdjustment_kgm3: 0,
    adjustedMixerWater_kgm3: 0,
    warningsFa: [],
    warningsEn: [],
  });

  if (
    ![A, B, C, batchAggSSD_kgm3, fieldMoisturePct, designWater_kgm3].every(Number.isFinite)
  ) {
    return invalidResult(
      'تمام ورودی‌های عددی باید معتبر باشند.',
      'All numerical inputs must be finite values.'
    );
  }
  if (A <= 0 || B <= 0 || C < 0) {
    return invalidResult(
      'جرم خشک آون (A) و جرم SSD (B) باید مثبت و جرم غوطه‌ور (C) غیرمنفی باشند.',
      'Oven-dry mass (A) and SSD mass (B) must be positive, and submerged mass (C) non-negative.'
    );
  }
  if (B < A) {
    return invalidResult(
      'جرم حالت اشباع با سطح خشک (B) نمی‌تواند از جرم خشک آون (A) کمتر باشد.',
      'SSD mass (B) cannot be less than Oven-Dry mass (A).'
    );
  }
  if (B <= C || A <= C) {
    return invalidResult(
      'جرم غوطه‌ور در آب (C) باید کوچکتر از جرم‌های هوایی A و B باشد.',
      'Submerged mass (C) must be strictly less than air masses A and B.'
    );
  }
  if (batchAggSSD_kgm3 <= 0 || designWater_kgm3 <= 0 || fieldMoisturePct < 0) {
    return invalidResult(
      'مقادیر طرح اختلاط (وزن سنگدانه و آب طرح) باید مثبت و رطوبت کل غیرمنفی باشد.',
      'Batch SSD aggregate and design water must be positive; total field moisture cannot be negative.'
    );
  }

  const bulkSgOD = A / (B - C);
  const bulkSgSSD = B / (B - C);
  const apparentSg = A / (A - C);
  const absorptionPct = ((B - A) / A) * 100;
  const freeSurfaceMoisturePct = fieldMoisturePct - absorptionPct;

  let moistureState: AggregateMoistureState = 'ssd';
  if (fieldMoisturePct < 0.05) {
    moistureState = 'oven_dry';
  } else if (freeSurfaceMoisturePct < -0.05) {
    moistureState = 'air_dry';
  } else if (freeSurfaceMoisturePct > 0.05) {
    moistureState = 'wet';
  }

  // Exact mass conservation relative to dry rock skeleton:
  // W_OD = W_SSD / (1 + w_abs)
  // W_Field = W_OD * (1 + w_field)
  // Free water contributed by aggregate = W_Field - W_SSD = W_OD * (w_field - w_abs)
  const wAbs = absorptionPct / 100;
  const wField = fieldMoisturePct / 100;
  const batchAggOD_kgm3 = batchAggSSD_kgm3 / (1 + wAbs);
  const batchAggField_kgm3 = batchAggOD_kgm3 * (1 + wField);
  const waterAdjustment_kgm3 = batchAggField_kgm3 - batchAggSSD_kgm3;
  const adjustedMixerWater_kgm3 = designWater_kgm3 - waterAdjustment_kgm3;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (bulkSgSSD < 2.35 || bulkSgSSD > 2.95) {
    warningsFa.push(
      `وزن مخصوص SSD محاسبه‌شده (${bulkSgSSD.toFixed(2)}) خارج از محدوده متداول سنگ‌دانه‌های معمولی (۲.۴ تا ۲.۹) است؛ ممکن است سنگ‌دانه سبک یا سنگین خاص باشد.`
    );
    warningsEn.push(
      `Computed SSD specific gravity (${bulkSgSSD.toFixed(2)}) lies outside typical normal-weight aggregate bounds (2.4–2.9).`
    );
  }
  if (absorptionPct > 3.0) {
    warningsFa.push(
      `جذب آب سنگدانه (${absorptionPct.toFixed(2)}٪) بالا است؛ کنترل دوام، یخبندان و احتمال افت سریع اسلامپ در کارگاه الزامی است.`
    );
    warningsEn.push(
      `High aggregate absorption (${absorptionPct.toFixed(2)}%); monitor durability, freeze-thaw resistance, and rapid slump loss.`
    );
  }
  if (adjustedMixerWater_kgm3 < 60) {
    warningsFa.push(
      'آب آزاد همراه سنگدانه بسیار زیاد است و آب قابل افزودن در میکسر به حد غیرعادی پایین رسیده؛ تخلیه آب دپوی ماسه و بررسی مجدد رطوبت الزامی است.'
    );
    warningsEn.push(
      'Excessive stockpile water leaves unusually low added mixer water; drain aggregate stockpiles and retest moisture.'
    );
  }

  return {
    ok: true,
    bulkSgOD,
    bulkSgSSD,
    apparentSg,
    absorptionPct,
    freeSurfaceMoisturePct,
    moistureState,
    batchAggOD_kgm3,
    batchAggField_kgm3,
    waterAdjustment_kgm3,
    adjustedMixerWater_kgm3,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// 3. PORTLAND CLINKER BOGUE POTENTIAL PHASE ESTIMATOR (ASTM C150 EDUCATIONAL)
// ============================================================================
export interface BogueOxideInput {
  CaO_pct: number;
  SiO2_pct: number;
  Al2O3_pct: number;
  Fe2O3_pct: number;
  SO3_pct: number;
}

export interface BoguePhaseResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  aluminaIronRatio: number;
  C3S_pct: number;
  C2S_pct: number;
  C3A_pct: number;
  C4AF_pct: number;
  dominantTraitFa: string;
  dominantTraitEn: string;
  sulfateRiskFa: string;
  sulfateRiskEn: string;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeCementHydrationBogue(input: BogueOxideInput): BoguePhaseResult {
  const { CaO_pct: C, SiO2_pct: S, Al2O3_pct: A, Fe2O3_pct: F, SO3_pct: SO3 } = input;

  if (![C, S, A, F, SO3].every(Number.isFinite) || C <= 0 || S <= 0 || A <= 0 || F <= 0 || SO3 < 0) {
    return {
      ok: false,
      errorFa: 'درصد اکسیدهای کلینکر باید عددی مثبت و معتبر باشد.',
      errorEn: 'Clinker oxide weight percentages must be valid positive numbers.',
      aluminaIronRatio: 0,
      C3S_pct: 0,
      C2S_pct: 0,
      C3A_pct: 0,
      C4AF_pct: 0,
      dominantTraitFa: 'ورودی نامعتبر',
      dominantTraitEn: 'Invalid input',
      sulfateRiskFa: '',
      sulfateRiskEn: '',
      warningsFa: [],
      warningsEn: [],
    };
  }

  const oxideSum = C + S + A + F + SO3;
  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (oxideSum > 100.5 || oxideSum < 85) {
    warningsFa.push(
      `مجموع ۵ اکسید اصلی (${oxideSum.toFixed(1)}٪) خارج از محدوده متداول کلینکر پرتلند (۹۰ تا ۹۸٪) است.`
    );
    warningsEn.push(
      `Sum of the 5 major oxides (${oxideSum.toFixed(1)}%) lies outside typical Portland cement ranges (90–98%).`
    );
  }

  const aluminaIronRatio = A / F;
  let C3S_pct: number;
  let C2S_pct: number;
  let C3A_pct: number;
  let C4AF_pct: number;

  if (aluminaIronRatio >= 0.64) {
    // Standard ASTM C150 Bogue formulas when A/F >= 0.64
    C3S_pct = 4.071 * C - 7.6 * S - 6.718 * A - 1.43 * F - 2.852 * SO3;
    C2S_pct = 2.867 * S - 0.7544 * C3S_pct;
    C3A_pct = 2.65 * A - 1.692 * F;
    C4AF_pct = 3.043 * F;
  } else {
    // Low A/F (< 0.64): no C3A forms; solid solution ss(C4AF + C2F)
    C3S_pct = 4.071 * C - 7.6 * S - 4.479 * A - 2.859 * F - 2.852 * SO3;
    C2S_pct = 2.867 * S - 0.7544 * C3S_pct;
    C3A_pct = 0;
    C4AF_pct = 2.1 * A + 1.702 * F;
    warningsFa.push('نسبت Al₂O₃/Fe₂O₃ کمتر از ۰.۶۴ است؛ بنابراین فاز C₃A تشکیل نمی‌شود (فرم خاص ASTM C150).');
    warningsEn.push('Al₂O₃/Fe₂O₃ < 0.64: zero C₃A forms under ASTM C150 low-ratio equations.');
  }

  if (C3S_pct < 0 || C2S_pct < 0) {
    warningsFa.push('ترکیب اکسیدی واردشده غیرواقعی است و درصد منفی برای سیلیکات‌ها تولید کرده است.');
    warningsEn.push('Entered oxide ratios are physically unrealistic and yield negative silicate phase values.');
  }

  let dominantTraitFa = 'معمولی (مشابه سیمان پرتلند تیپ ۱ — تعادل مقاومت زودرس و بلندمدت)';
  let dominantTraitEn = 'General Purpose (ASTM Type I profile — balanced early and late strength)';
  if (C3A_pct <= 5.0) {
    dominantTraitFa = 'مقاوم در برابر سولفات شدید (مشابه تیپ ۵ با C₃A ≤ 5%)';
    dominantTraitEn = 'High Sulfate Resistance (Type V profile with C₃A ≤ 5%)';
  } else if (C3S_pct >= 58) {
    dominantTraitFa = 'زودگیر و پرمقاومت اولیه (مشابه تیپ ۳ با C₃S بالا و گرمای هیدراتاسیون بیشتر)';
    dominantTraitEn = 'High Early Strength (Type III profile with elevated C₃S and heat)';
  } else if (C3S_pct <= 40 && C3A_pct <= 7) {
    dominantTraitFa = 'کم‌حرارت (مشابه تیپ ۴ مناسب بتن‌ریزی حجیم با C₂S بالا و C₃S پایین)';
    dominantTraitEn = 'Low Heat of Hydration (Type IV mass-concrete profile with high C₂S)';
  } else if (C3A_pct <= 8.0) {
    dominantTraitFa = 'مقاومت سولفاتی متوسط و حرارت متعادل (مشابه تیپ ۲ پرمصرف در ایران)';
    dominantTraitEn = 'Moderate Sulfate Resistance & Moderate Heat (Type II profile)';
  }

  const sulfateRiskFa =
    C3A_pct <= 5
      ? 'مقاومت بالا در برابر حمله سولفاتی (C₃A ≤ 5%)'
      : C3A_pct <= 8
      ? 'مقاومت متوسط در برابر سولفات (5% < C₃A ≤ 8%)'
      : 'حساس به محیط‌های سولفاتی (C₃A > 8% — نیازمند تیپ ۲/۵ یا مکمل پوزولانی)';
  const sulfateRiskEn =
    C3A_pct <= 5
      ? 'High sulfate resistance (C₃A ≤ 5%)'
      : C3A_pct <= 8
      ? 'Moderate sulfate resistance (5% < C₃A ≤ 8%)'
      : 'Vulnerable to sulfate attack (C₃A > 8% — use Type II/V or SCMs)';

  return {
    ok: true,
    aluminaIronRatio,
    C3S_pct,
    C2S_pct,
    C3A_pct,
    C4AF_pct,
    dominantTraitFa,
    dominantTraitEn,
    sulfateRiskFa,
    sulfateRiskEn,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// PHASE 4 — LAB 4: ACI 211.1 Complete Absolute-Volume Mix Design Engine (SI)
// ============================================================================

export type ExposureClassId =
  | 'indoor_mild'
  | 'moderate_wet'
  | 'freeze_thaw'
  | 'marine_chloride'
  | 'severe_sulfate';

export type ScmTypeId = 'none' | 'fly_ash_f' | 'ggbfs_slag' | 'silica_fume';

export type MaxAggSizeMm = 12.5 | 19 | 25 | 37.5;

export interface MixDesignACI211Input {
  fcSpecified_MPa: number;        // 15..65 MPa
  knownStdDev_MPa?: number;       // optional known plant s (MPa); if <=0 or omitted, unknown-s table used
  exposureClass: ExposureClassId;
  airEntrained: boolean;          // automatically enforced true for freeze_thaw if desired, or respected with warning
  slump_mm: number;               // 25..220 mm
  dMax_mm: MaxAggSizeMm;
  pceWaterReductionPct: number;   // 0..25 %
  scmType: ScmTypeId;
  scmReplacementPct: number;      // 0..50 % (silca fume capped <=15% warning)
  sandFM: number;                 // 2.2..3.2
  dryRoddedUnitWeightCA: number;  // 1350..1850 kg/m³
  gCement: number;                // default 3.15
  gCA: number;                    // SSD specific gravity coarse agg, e.g. 2.68
  gFA: number;                    // SSD specific gravity fine agg, e.g. 2.65
  gravelAbsPct: number;           // 0..6 %
  gravelTotalMoistPct: number;    // 0..10 %
  sandAbsPct: number;             // 0..6 %
  sandTotalMoistPct: number;      // 0..14 %
  trialBatchVolume_L: number;     // 5..200 L
}

export interface MixDesignACI211Result {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  fcr_MPa: number;
  fcrMethodFa: string;
  fcrMethodEn: string;
  wcmStrength: number;
  wcmDurability: number;
  governingWcm: number;
  governingCriterion: 'strength' | 'durability';
  targetAirPct: number;
  baseWater_kgm3: number;
  effectiveWater_kgm3: number;
  totalBinder_kgm3: number;
  cement_kgm3: number;
  scm_kgm3: number;
  scmSg: number;
  coarseBulkFactor: number;
  coarseOD_kgm3: number;
  coarseSSD_kgm3: number;
  fineOD_kgm3: number;
  fineSSD_kgm3: number;
  // Absolute volumes (m³ per 1.000 m³)
  vCement_m3: number;
  vScm_m3: number;
  vWater_m3: number;
  vAir_m3: number;
  vCoarse_m3: number;
  vFine_m3: number;
  volumeSum_m3: number;
  // Field moisture correction (exact dry-rock basis)
  coarseSurfaceWater_kgm3: number;
  fineSurfaceWater_kgm3: number;
  coarseField_kgm3: number;
  fineField_kgm3: number;
  adjustedMixerWater_kgm3: number;
  // Fresh density & ratios
  freshDensitySSD_kgm3: number;
  freshDensityField_kgm3: number;
  sandToTotalAggPct: number;
  pasteVolumePct: number;
  // Trial batch (scaled to trialBatchVolume_L)
  trialBatchVolume_L: number;
  trialCement_kg: number;
  trialScm_kg: number;
  trialWaterField_kg: number;
  trialCoarseField_kg: number;
  trialFineField_kg: number;
  warningsFa: string[];
  warningsEn: string[];
  trialBatchNoteFa: string;
  trialBatchNoteEn: string;
}

const SCM_SPECIFIC_GRAVITY: Record<ScmTypeId, number> = {
  none: 3.15,
  fly_ash_f: 2.35,
  ggbfs_slag: 2.90,
  silica_fume: 2.20,
};

const EXPOSURE_MAX_WCM: Record<ExposureClassId, number> = {
  indoor_mild: 0.65,
  moderate_wet: 0.50,
  freeze_thaw: 0.45,
  marine_chloride: 0.40,
  severe_sulfate: 0.45,
};

function interpPiecewise(x: number, points: [number, number][]): number {
  if (x <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (x >= last[0]) return last[1];
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    if (x >= x0 && x <= x1) {
      const t = (x - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return last[1];
}

export function designConcreteMixACI211(input: MixDesignACI211Input): MixDesignACI211Result {
  const fail = (errorFa: string, errorEn: string): MixDesignACI211Result => ({
    ok: false,
    errorFa,
    errorEn,
    fcr_MPa: 0,
    fcrMethodFa: '',
    fcrMethodEn: '',
    wcmStrength: 0,
    wcmDurability: 0,
    governingWcm: 0,
    governingCriterion: 'strength',
    targetAirPct: 0,
    baseWater_kgm3: 0,
    effectiveWater_kgm3: 0,
    totalBinder_kgm3: 0,
    cement_kgm3: 0,
    scm_kgm3: 0,
    scmSg: 3.15,
    coarseBulkFactor: 0,
    coarseOD_kgm3: 0,
    coarseSSD_kgm3: 0,
    fineOD_kgm3: 0,
    fineSSD_kgm3: 0,
    vCement_m3: 0,
    vScm_m3: 0,
    vWater_m3: 0,
    vAir_m3: 0,
    vCoarse_m3: 0,
    vFine_m3: 0,
    volumeSum_m3: 0,
    coarseSurfaceWater_kgm3: 0,
    fineSurfaceWater_kgm3: 0,
    coarseField_kgm3: 0,
    fineField_kgm3: 0,
    adjustedMixerWater_kgm3: 0,
    freshDensitySSD_kgm3: 0,
    freshDensityField_kgm3: 0,
    sandToTotalAggPct: 0,
    pasteVolumePct: 0,
    trialBatchVolume_L: 0,
    trialCement_kg: 0,
    trialScm_kg: 0,
    trialWaterField_kg: 0,
    trialCoarseField_kg: 0,
    trialFineField_kg: 0,
    warningsFa: [],
    warningsEn: [],
    trialBatchNoteFa: '',
    trialBatchNoteEn: '',
  });

  const {
    fcSpecified_MPa,
    knownStdDev_MPa,
    exposureClass,
    airEntrained,
    slump_mm,
    dMax_mm,
    pceWaterReductionPct,
    scmType,
    scmReplacementPct,
    sandFM,
    dryRoddedUnitWeightCA,
    gCement,
    gCA,
    gFA,
    gravelAbsPct,
    gravelTotalMoistPct,
    sandAbsPct,
    sandTotalMoistPct,
    trialBatchVolume_L,
  } = input;

  if (!Number.isFinite(fcSpecified_MPa) || fcSpecified_MPa < 15 || fcSpecified_MPa > 65) {
    return fail(
      'مقاومت مشخصه f\'c باید بین ۱۵ تا ۶۵ مگاپاسکال باشد.',
      'Specified strength f\'c must be between 15 and 65 MPa.'
    );
  }
  if (!Number.isFinite(slump_mm) || slump_mm < 25 || slump_mm > 220) {
    return fail(
      'اسلامپ هدف باید بین ۲۵ تا ۲۲۰ میلی‌متر باشد.',
      'Target slump must be between 25 and 220 mm.'
    );
  }
  if (!Number.isFinite(pceWaterReductionPct) || pceWaterReductionPct < 0 || pceWaterReductionPct > 25) {
    return fail(
      'درصد کاهش آب فوق‌روان‌کننده باید بین ۰ تا ۲۵٪ باشد.',
      'Water reduction from superplasticizer must be between 0% and 25%.'
    );
  }
  if (!Number.isFinite(scmReplacementPct) || scmReplacementPct < 0 || scmReplacementPct > 55) {
    return fail(
      'درصد جایگزینی مکمل سیمانی (SCM) باید بین ۰ تا ۵۵٪ باشد.',
      'SCM replacement percentage must be between 0% and 55%.'
    );
  }
  if (!Number.isFinite(sandFM) || sandFM < 2.2 || sandFM > 3.2) {
    return fail(
      'مدول نرمی ماسه (FM) باید بین ۲.۲ تا ۳.۲ باشد.',
      'Fine aggregate Fineness Modulus (FM) must be between 2.2 and 3.2.'
    );
  }
  if (!Number.isFinite(dryRoddedUnitWeightCA) || dryRoddedUnitWeightCA < 1300 || dryRoddedUnitWeightCA > 1900) {
    return fail(
      'وزن مخصوص توده‌ای میله‌زده خشک شن باید بین ۱۳۰۰ تا ۱۹۰۰ kg/m³ باشد.',
      'Dry-rodded unit weight of coarse aggregate must be between 1300 and 1900 kg/m³.'
    );
  }
  if (gCement < 2.8 || gCement > 3.3 || gCA < 2.2 || gCA > 3.1 || gFA < 2.2 || gFA > 3.1) {
    return fail(
      'وزن مخصوص نسبی سیمان (۲.۸–۳.۳) یا سنگ‌دانه‌ها (۲.۲–۳.۱) خارج از محدوده فیزیکی است.',
      'Specific gravities for cement (2.8–3.3) or aggregates (2.2–3.1) are out of physical range.'
    );
  }
  if (
    gravelAbsPct < 0 || gravelAbsPct > 8 || sandAbsPct < 0 || sandAbsPct > 8 ||
    gravelTotalMoistPct < 0 || gravelTotalMoistPct > 12 || sandTotalMoistPct < 0 || sandTotalMoistPct > 16
  ) {
    return fail(
      'درصد جذب آب (۰–۸٪) یا رطوبت کل سنگ‌دانه‌ها (۰–۱۶٪) نامعتبر است.',
      'Aggregate absorption (0–8%) or total moisture (0–16%) is out of range.'
    );
  }
  if (!Number.isFinite(trialBatchVolume_L) || trialBatchVolume_L < 5 || trialBatchVolume_L > 250) {
    return fail(
      'حجم بچ آزمایشی باید بین ۵ تا ۲۵۰ لیتر باشد.',
      'Trial batch volume must be between 5 and 250 L.'
    );
  }

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  // 1. Required Average Compressive Strength f'cr (ACI 318 / ACI 301 SI)
  let fcr_MPa: number;
  let fcrMethodFa: string;
  let fcrMethodEn: string;
  if (knownStdDev_MPa !== undefined && Number.isFinite(knownStdDev_MPa) && knownStdDev_MPa > 0) {
    if (fcSpecified_MPa <= 35) {
      fcr_MPa = Math.max(fcSpecified_MPa + 1.34 * knownStdDev_MPa, fcSpecified_MPa + 2.33 * knownStdDev_MPa - 3.5);
      fcrMethodFa = `انحراف معیار کارخانه معلوم (s = ${knownStdDev_MPa.toFixed(1)} MPa، رابطه ACI 318 برای f'c ≤ 35 MPa)`;
      fcrMethodEn = `Known plant standard deviation (s = ${knownStdDev_MPa.toFixed(1)} MPa, ACI 318 for f'c ≤ 35 MPa)`;
    } else {
      fcr_MPa = Math.max(fcSpecified_MPa + 1.34 * knownStdDev_MPa, 0.90 * fcSpecified_MPa + 2.33 * knownStdDev_MPa);
      fcrMethodFa = `انحراف معیار کارخانه معلوم (s = ${knownStdDev_MPa.toFixed(1)} MPa، رابطه ACI 318 برای f'c > 35 MPa)`;
      fcrMethodEn = `Known plant standard deviation (s = ${knownStdDev_MPa.toFixed(1)} MPa, ACI 318 for f'c > 35 MPa)`;
    }
  } else {
    if (fcSpecified_MPa < 21) {
      fcr_MPa = fcSpecified_MPa + 7.0;
    } else if (fcSpecified_MPa <= 35) {
      fcr_MPa = fcSpecified_MPa + 8.3;
    } else {
      fcr_MPa = 1.10 * fcSpecified_MPa + 5.0;
    }
    fcrMethodFa = 'بدون سابقه آماری کارخانه (جدول ACI 318 بدون s معلوم)';
    fcrMethodEn = 'No plant test history (ACI 318 unknown-s margin table)';
  }

  // 2. Exposure & Air Content
  const useAirEntrainment = airEntrained;
  if (exposureClass === 'freeze_thaw' && !useAirEntrainment) {
    warningsFa.push(
      'هشدار دوام: برای محیط یخ‌بندان و ذوب، استفاده از بتن حباب‌هوادار (Air-Entrained) برای جلوگیری از پوسته‌شدن الزامی است.'
    );
    warningsEn.push(
      'Durability warning: Freeze-thaw exposure requires air-entrained concrete to prevent scaling and internal microcracking.'
    );
  }

  const waterTableNonAE: Record<MaxAggSizeMm, [number, number][]> = {
    12.5: [[37.5, 199], [87.5, 216], [162.5, 228]],
    19: [[37.5, 190], [87.5, 205], [162.5, 216]],
    25: [[37.5, 179], [87.5, 193], [162.5, 202]],
    37.5: [[37.5, 166], [87.5, 181], [162.5, 190]],
  };
  const waterTableAE: Record<MaxAggSizeMm, [number, number][]> = {
    12.5: [[37.5, 175], [87.5, 193], [162.5, 205]],
    19: [[37.5, 168], [87.5, 184], [162.5, 197]],
    25: [[37.5, 160], [87.5, 175], [162.5, 184]],
    37.5: [[37.5, 150], [87.5, 165], [162.5, 174]],
  };
  const airNonAE: Record<MaxAggSizeMm, number> = { 12.5: 2.5, 19: 2.0, 25: 1.5, 37.5: 1.0 };
  const airAE: Record<MaxAggSizeMm, number> = { 12.5: 6.5, 19: 6.0, 25: 5.5, 37.5: 5.0 };

  const targetAirPct = useAirEntrainment ? airAE[dMax_mm] : airNonAE[dMax_mm];
  const baseWater_kgm3 = interpPiecewise(
    Math.min(slump_mm, 175),
    useAirEntrainment ? waterTableAE[dMax_mm] : waterTableNonAE[dMax_mm]
  );
  const effectiveWater_kgm3 = baseWater_kgm3 * (1 - pceWaterReductionPct / 100);

  if (slump_mm > 150 && pceWaterReductionPct < 8) {
    warningsFa.push(
      'اسلامپ بالای ۱۵۰ میلی‌متر بدون فوق‌روان‌کننده کافی، خطر جداشدگی و آب‌انداختگی را تشدید می‌کند.'
    );
    warningsEn.push(
      'Slump above 150 mm without sufficient superplasticizer elevates segregation and bleeding risks.'
    );
  }

  // 3. Governing w/cm: min(strength w/cm, durability w/cm)
  const wcmNonAE: [number, number][] = [
    [15, 0.79], [20, 0.69], [25, 0.61], [30, 0.54], [35, 0.47], [40, 0.42], [45, 0.37], [55, 0.31], [70, 0.26],
  ];
  const wcmAE: [number, number][] = [
    [15, 0.70], [20, 0.60], [25, 0.52], [30, 0.45], [35, 0.39], [40, 0.34], [45, 0.30], [55, 0.26], [70, 0.24],
  ];
  const wcmStrength = interpPiecewise(fcr_MPa, useAirEntrainment ? wcmAE : wcmNonAE);
  const wcmDurability = EXPOSURE_MAX_WCM[exposureClass];
  const governingWcm = Math.min(wcmStrength, wcmDurability);
  const governingCriterion: 'strength' | 'durability' =
    wcmDurability < wcmStrength ? 'durability' : 'strength';

  // 4. Total Binder & SCM Split
  const totalBinder_kgm3 = effectiveWater_kgm3 / governingWcm;
  const effectiveScmPct = scmType === 'none' ? 0 : scmReplacementPct;
  const scm_kgm3 = totalBinder_kgm3 * (effectiveScmPct / 100);
  const cement_kgm3 = totalBinder_kgm3 - scm_kgm3;
  const scmSg = SCM_SPECIFIC_GRAVITY[scmType];

  if (scmType === 'silica_fume' && effectiveScmPct > 12) {
    warningsFa.push(
      'مصرف میکروسیلیس بیش از ۱۰ تا ۱۲٪ وزن سیمان باعث چسبندگی شدید، افزایش نیاز به فوق‌روان‌کننده و خطر ترک‌خوردگی جمع‌شدگی پلاستیک می‌شود.'
    );
    warningsEn.push(
      'Silica fume replacement above 10–12% increases stickiness, superplasticizer demand, and plastic shrinkage cracking risk.'
    );
  }
  if (totalBinder_kgm3 > 480) {
    warningsFa.push(
      'عیار کل مواد سیمانی از ۴۸۰ kg/m³ فراتر رفته است؛ گرمای هیدراتاسیون و جمع‌شدگی را بررسی کنید و از فوق‌روان‌کننده یا SCM بهره ببرید.'
    );
    warningsEn.push(
      'Total cementitious content exceeds 480 kg/m³; review thermal rise/shrinkage and consider water-reducing admixtures or SCMs.'
    );
  }
  if (totalBinder_kgm3 < 280 && exposureClass !== 'indoor_mild') {
    warningsFa.push(
      'عیار کل مواد سیمانی پایین‌تر از ۲۸۰ kg/m³ است؛ برای محیط‌های در معرض رطوبت یا کلرید، حداقل عیار آیین‌نامه‌ای را کنترل کنید.'
    );
    warningsEn.push(
      'Total binder is below 280 kg/m³; verify minimum cementitious content required by code for exposed environments.'
    );
  }

  // 5. Coarse Aggregate (ACI 211.1 Table 6.3.6)
  const bulkTable: Record<MaxAggSizeMm, [number, number][]> = {
    12.5: [[2.4, 0.59], [2.6, 0.57], [2.8, 0.55], [3.0, 0.53]],
    19: [[2.4, 0.66], [2.6, 0.64], [2.8, 0.62], [3.0, 0.60]],
    25: [[2.4, 0.71], [2.6, 0.69], [2.8, 0.67], [3.0, 0.65]],
    37.5: [[2.4, 0.75], [2.6, 0.73], [2.8, 0.71], [3.0, 0.69]],
  };
  const coarseBulkFactor = interpPiecewise(sandFM, bulkTable[dMax_mm]);
  const coarseOD_kgm3 = coarseBulkFactor * dryRoddedUnitWeightCA;
  const coarseSSD_kgm3 = coarseOD_kgm3 * (1 + gravelAbsPct / 100);

  // 6. Absolute Volumes -> Fine Aggregate (SSD)
  const vCement_m3 = cement_kgm3 / (gCement * 1000);
  const vScm_m3 = scm_kgm3 / (scmSg * 1000);
  const vWater_m3 = effectiveWater_kgm3 / 1000;
  const vAir_m3 = targetAirPct / 100;
  const vCoarse_m3 = coarseSSD_kgm3 / (gCA * 1000);
  const vFine_m3 = 1.0 - (vCement_m3 + vScm_m3 + vWater_m3 + vAir_m3 + vCoarse_m3);

  if (vFine_m3 < 0.12) {
    return fail(
      'حجم باقی‌مانده برای ماسه کمتر از ۰.۱۲ m³ شده است (مخلوط غیرقابل‌تراکم). عیار آب/سیمان، اندازه دانه یا درصد هوا را اصلاح کنید.',
      'Remaining absolute volume for fine aggregate is under 0.12 m³ (unworkable). Adjust w/cm, dMax, or air content.'
    );
  }

  const fineSSD_kgm3 = vFine_m3 * gFA * 1000;
  const fineOD_kgm3 = fineSSD_kgm3 / (1 + sandAbsPct / 100);
  const volumeSum_m3 = vCement_m3 + vScm_m3 + vWater_m3 + vAir_m3 + vCoarse_m3 + vFine_m3;

  // 7. Exact Dry-Rock Field Moisture Correction (Conserves Fresh Density Identically)
  const coarseField_kgm3 = coarseOD_kgm3 * (1 + gravelTotalMoistPct / 100);
  const fineField_kgm3 = fineOD_kgm3 * (1 + sandTotalMoistPct / 100);
  const coarseSurfaceWater_kgm3 = coarseField_kgm3 - coarseSSD_kgm3;
  const fineSurfaceWater_kgm3 = fineField_kgm3 - fineSSD_kgm3;
  const adjustedMixerWater_kgm3 = effectiveWater_kgm3 - coarseSurfaceWater_kgm3 - fineSurfaceWater_kgm3;

  if (adjustedMixerWater_kgm3 < 60) {
    warningsFa.push(
      'رطوبت سطحی سنگ‌دانه‌ها بسیار زیاد است و آب میکسر به‌شدت کاهش یافته؛ رطوبت انبار سنگ‌دانه را دوباره بسنجید.'
    );
    warningsEn.push(
      'Excessive surface moisture in stockpiles sharply reduced batch water; re-measure aggregate moisture.'
    );
  }

  const freshDensitySSD_kgm3 = cement_kgm3 + scm_kgm3 + effectiveWater_kgm3 + coarseSSD_kgm3 + fineSSD_kgm3;
  const freshDensityField_kgm3 = cement_kgm3 + scm_kgm3 + adjustedMixerWater_kgm3 + coarseField_kgm3 + fineField_kgm3;
  const sandToTotalAggPct = (fineSSD_kgm3 / (fineSSD_kgm3 + coarseSSD_kgm3)) * 100;
  const pasteVolumePct = (vCement_m3 + vScm_m3 + vWater_m3 + vAir_m3) * 100;

  if (sandToTotalAggPct < 30 || sandToTotalAggPct > 48) {
    warningsFa.push(
      `نسبت ماسه به کل سنگ‌دانه (${sandToTotalAggPct.toFixed(1)}٪) خارج از محدوده متعارف کارایی (۳۳ تا ۴۵٪) است؛ در بچ آزمایشی اصلاح کنید.`
    );
    warningsEn.push(
      `Sand-to-total-aggregate ratio (${sandToTotalAggPct.toFixed(1)}%) lies outside typical workability range (33–45%); verify in trial batch.`
    );
  }

  // 8. Trial Batch Scaling (L -> m³)
  const scale = trialBatchVolume_L / 1000;

  return {
    ok: true,
    fcr_MPa,
    fcrMethodFa,
    fcrMethodEn,
    wcmStrength,
    wcmDurability,
    governingWcm,
    governingCriterion,
    targetAirPct,
    baseWater_kgm3,
    effectiveWater_kgm3,
    totalBinder_kgm3,
    cement_kgm3,
    scm_kgm3,
    scmSg,
    coarseBulkFactor,
    coarseOD_kgm3,
    coarseSSD_kgm3,
    fineOD_kgm3,
    fineSSD_kgm3,
    vCement_m3,
    vScm_m3,
    vWater_m3,
    vAir_m3,
    vCoarse_m3,
    vFine_m3,
    volumeSum_m3,
    coarseSurfaceWater_kgm3,
    fineSurfaceWater_kgm3,
    coarseField_kgm3,
    fineField_kgm3,
    adjustedMixerWater_kgm3,
    freshDensitySSD_kgm3,
    freshDensityField_kgm3,
    sandToTotalAggPct,
    pasteVolumePct,
    trialBatchVolume_L,
    trialCement_kg: cement_kgm3 * scale,
    trialScm_kg: scm_kgm3 * scale,
    trialWaterField_kg: adjustedMixerWater_kgm3 * scale,
    trialCoarseField_kg: coarseField_kgm3 * scale,
    trialFineField_kg: fineField_kgm3 * scale,
    warningsFa,
    warningsEn,
    trialBatchNoteFa:
      'الزام مهندسی: طرح اختلاط محاسباتی تنها «نقطه شروع روی کاغذ» است. پیش از بتن‌ریزی کارگاهی، ساخت بچ آزمایشی، سنجش اسلامپ، وزن مخصوص تازه، هوا و شکست نمونه‌های استوانه‌ای ۲۸ روزه و اصلاح طرح الزامی است.',
    trialBatchNoteEn:
      'Engineering mandate: Paper mix proportions are strictly an initial starting estimate. Laboratory trial batching (slump, unit weight, air content, 28-day cylinders) and proportion refinement are mandatory before production.',
  };
}

// ============================================================================
// PHASE 4 — LAB 3: Fresh Concrete Workability, Slump, Segregation & Bleeding
// ============================================================================

export type AggShapeId = 'rounded' | 'subangular' | 'crushed';
export type SlumpProfileId = 'true' | 'shear' | 'collapse';
export type RiskLevelId = 'low' | 'moderate' | 'high';

export interface FreshSlumpInput {
  wcm: number;                 // 0.28..0.75
  water_kgm3: number;          // 135..240 kg/m³
  pceDosagePct: number;        // 0..2.2 % by binder weight
  dMax_mm: MaxAggSizeMm;
  aggShape: AggShapeId;
  sandRatioPct: number;        // 25..55 %
  airPct: number;              // 1..8 %
  ambientTemp_C: number;       // 5..45 °C
}

export interface FreshSlumpResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  estimatedSlump_mm: number;
  slumpClass: 'S1' | 'S2' | 'S3' | 'S4' | 'S5';
  slumpProfile: SlumpProfileId;
  segregationRisk: RiskLevelId;
  bleedingRisk: RiskLevelId;
  pumpabilityFa: string;
  pumpabilityEn: string;
  slumpLoss30min_mm: number;
  slumpAfter30min_mm: number;
  recommendedElementsFa: string;
  recommendedElementsEn: string;
  warningsFa: string[];
  warningsEn: string[];
  scientificHonestyNoteFa: string;
  scientificHonestyNoteEn: string;
}

export function analyzeFreshSlumpWorkability(input: FreshSlumpInput): FreshSlumpResult {
  const fail = (errorFa: string, errorEn: string): FreshSlumpResult => ({
    ok: false,
    errorFa,
    errorEn,
    estimatedSlump_mm: 0,
    slumpClass: 'S1',
    slumpProfile: 'true',
    segregationRisk: 'low',
    bleedingRisk: 'low',
    pumpabilityFa: '',
    pumpabilityEn: '',
    slumpLoss30min_mm: 0,
    slumpAfter30min_mm: 0,
    recommendedElementsFa: '',
    recommendedElementsEn: '',
    warningsFa: [],
    warningsEn: [],
    scientificHonestyNoteFa: '',
    scientificHonestyNoteEn: '',
  });

  const { wcm, water_kgm3, pceDosagePct, dMax_mm, aggShape, sandRatioPct, airPct, ambientTemp_C } = input;

  if (!Number.isFinite(wcm) || wcm < 0.25 || wcm > 0.80) {
    return fail('نسبت آب به مواد سیمانی باید بین ۰.۲۵ تا ۰.۸۰ باشد.', 'w/cm must be between 0.25 and 0.80.');
  }
  if (!Number.isFinite(water_kgm3) || water_kgm3 < 130 || water_kgm3 > 250) {
    return fail('آب آزاد مخلوط باید بین ۱۳۰ تا ۲۵۰ kg/m³ باشد.', 'Free mixing water must be between 130 and 250 kg/m³.');
  }
  if (!Number.isFinite(pceDosagePct) || pceDosagePct < 0 || pceDosagePct > 2.5) {
    return fail('دوز فوق‌روان‌کننده باید بین ۰ تا ۲.۵٪ باشد.', 'Superplasticizer dosage must be between 0% and 2.5%.');
  }
  if (!Number.isFinite(sandRatioPct) || sandRatioPct < 24 || sandRatioPct > 56) {
    return fail('نسبت ماسه باید بین ۲۴ تا ۵۶٪ باشد.', 'Sand ratio must be between 24% and 56%.');
  }
  if (!Number.isFinite(airPct) || airPct < 0.5 || airPct > 10) {
    return fail('درصد هوای بتن باید بین ۰.۵ تا ۱۰٪ باشد.', 'Air content must be between 0.5% and 10%.');
  }
  if (!Number.isFinite(ambientTemp_C) || ambientTemp_C < 0 || ambientTemp_C > 50) {
    return fail('دمای محیط/بتن باید بین ۰ تا ۵۰ درجه سانتی‌گراد باشد.', 'Temperature must be between 0 and 50 °C.');
  }

  // Educational trend model calibrated around 90 mm reference (water=190, wcm=0.48, dMax=19, subangular, sand=39%, air=2%, T=20°C)
  const shapeDelta = aggShape === 'rounded' ? 22 : aggShape === 'subangular' ? 0 : -20;
  const dMaxDelta = dMax_mm === 12.5 ? -14 : dMax_mm === 19 ? 0 : dMax_mm === 25 ? 10 : 18;
  const sandPenalty = -Math.abs(sandRatioPct - 39) * 1.4;
  const rawSlump =
    88 +
    (water_kgm3 - 190) * 1.85 +
    (wcm - 0.48) * 130 +
    pceDosagePct * 68 +
    shapeDelta +
    dMaxDelta +
    (airPct - 2.0) * 6.5 +
    sandPenalty -
    Math.max(0, ambientTemp_C - 22) * 1.25;

  const estimatedSlump_mm = Math.max(5, Math.min(250, Math.round(rawSlump)));

  let slumpClass: 'S1' | 'S2' | 'S3' | 'S4' | 'S5';
  if (estimatedSlump_mm <= 40) slumpClass = 'S1';
  else if (estimatedSlump_mm <= 90) slumpClass = 'S2';
  else if (estimatedSlump_mm <= 150) slumpClass = 'S3';
  else if (estimatedSlump_mm <= 210) slumpClass = 'S4';
  else slumpClass = 'S5';

  // Profile determination (ASTM C143 qualitative form)
  let slumpProfile: SlumpProfileId = 'true';
  if (estimatedSlump_mm >= 195 && (wcm >= 0.56 || water_kgm3 >= 210 || pceDosagePct >= 1.6)) {
    slumpProfile = 'collapse';
  } else if (sandRatioPct < 31 || (wcm > 0.58 && estimatedSlump_mm > 130 && pceDosagePct < 0.3)) {
    slumpProfile = 'shear';
  }

  // Segregation & bleeding risks
  let segregationRisk: RiskLevelId = 'low';
  if (
    slumpProfile === 'collapse' ||
    slumpProfile === 'shear' ||
    (estimatedSlump_mm > 180 && water_kgm3 > 205) ||
    sandRatioPct < 30
  ) {
    segregationRisk = 'high';
  } else if (estimatedSlump_mm > 150 || sandRatioPct < 34 || pceDosagePct > 1.5) {
    segregationRisk = 'moderate';
  }

  let bleedingRisk: RiskLevelId = 'low';
  if (water_kgm3 > 208 || wcm > 0.58 || (wcm > 0.52 && sandRatioPct < 33)) {
    bleedingRisk = 'high';
  } else if (water_kgm3 > 192 || wcm > 0.50) {
    bleedingRisk = 'moderate';
  }

  // 30-min slump loss (accelerated by high ambient temperature & PCE)
  const tempFactor = Math.max(0.6, 1 + (ambientTemp_C - 20) * 0.045);
  const slumpLoss30min_mm = Math.min(
    estimatedSlump_mm - 5,
    Math.max(8, Math.round((14 + pceDosagePct * 12) * tempFactor))
  );
  const slumpAfter30min_mm = Math.max(5, estimatedSlump_mm - slumpLoss30min_mm);

  // Pumpability assessment
  let pumpabilityFa: string;
  let pumpabilityEn: string;
  if (
    estimatedSlump_mm >= 90 &&
    estimatedSlump_mm <= 180 &&
    segregationRisk !== 'high' &&
    sandRatioPct >= 35 &&
    sandRatioPct <= 46 &&
    dMax_mm <= 25
  ) {
    pumpabilityFa = 'مناسب برای پمپاژ (روانی کافی همراه با پیوستگی ملات)';
    pumpabilityEn = 'Pumpable (adequate fluidity with cohesive mortar phase)';
  } else if (estimatedSlump_mm < 75) {
    pumpabilityFa = 'نامناسب برای پمپاژ — اصطکاک خط لوله و خطر گرفتگی (Blockage)';
    pumpabilityEn = 'Poor pumpability — excessive line friction and blockage risk';
  } else if (segregationRisk === 'high' || sandRatioPct < 34) {
    pumpabilityFa = 'ریسک بالا در پمپاژ — احتمال جداشدگی و پس‌زدن آب تحت فشار پمپ';
    pumpabilityEn = 'High pumping risk — pressurized bleeding/segregation may plug line';
  } else {
    pumpabilityFa = 'قابل پمپاژ با کنترل دقیق (دانه درشت یا نسبت ماسه در مرز مجاز)';
    pumpabilityEn = 'Marginally pumpable — verify mortar cohesion & pipe diameter';
  }

  let recommendedElementsFa: string;
  let recommendedElementsEn: string;
  if (estimatedSlump_mm <= 50) {
    recommendedElementsFa = 'کف‌سازی‌های صنعتی، روسازی بتنی و مقاطع کم‌آرماتور با ویبراتور قوی';
    recommendedElementsEn = 'Pavements, mass foundations, and lightly reinforced slabs with heavy vibration';
  } else if (estimatedSlump_mm <= 100) {
    recommendedElementsFa = 'فونداسیون، دال‌ها، تیرها و دیوارهای متعارف ساختمانی';
    recommendedElementsEn = 'Footings, slabs, standard beams, and normal reinforced walls';
  } else if (estimatedSlump_mm <= 165) {
    recommendedElementsFa = 'ستون‌ها و تیرهای با تراکم آرماتور متوسط تا زیاد و بتن پمپی';
    recommendedElementsEn = 'Congested columns, heavily reinforced beams, and pumped concrete';
  } else {
    recommendedElementsFa = 'مقاطع بسیار پرآرماتور یا بتن بسیار روان (تنها در صورت پیوستگی کامل بدون جداشدگی)';
    recommendedElementsEn = 'Heavily congested sections or flowing concrete (only if cohesive without segregation)';
  }

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (slumpProfile === 'collapse') {
    warningsFa.push(
      'اسلامپ فروریخته (Collapse): مخلوط بیش‌ازحد تر یا دچار دوز بالای افزودنی است؛ آزمون اسلامپ تکرار و نسبت آب/افزودنی اصلاح شود.'
    );
    warningsEn.push(
      'Collapse slump: mixture is overly wet or overdosed; retest and reduce water or superplasticizer dosage.'
    );
  }
  if (slumpProfile === 'shear') {
    warningsFa.push(
      'اسلامپ برشی (Shear): کمبود چسبندگی و ماسه کافی باعث لغزش نیمی از مخروط شده است؛ طبق ASTM C143 آزمون معتبر نیست و طرح باید اصلاح شود.'
    );
    warningsEn.push(
      'Shear slump: insufficient cohesion/fines caused half the cone to shear off; ASTM C143 requires retesting and cohesion adjustment.'
    );
  }
  if (ambientTemp_C >= 32) {
    warningsFa.push(
      `دمای بالا (${ambientTemp_C}°C) افت اسلامپ سریع (${slumpLoss30min_mm} mm در ۳۰ دقیقه) ایجاد می‌کند؛ هرگز برای جبران افت اسلامپ به میکسر «آب اضافه» نکنید.`
    );
    warningsEn.push(
      `High temperature (${ambientTemp_C}°C) drives rapid slump loss (${slumpLoss30min_mm} mm in 30 min); never retemper by adding water on site.`
    );
  }
  if (wcm > 0.55) {
    warningsFa.push(
      'نسبت w/cm بالا است؛ حتی اگر اسلامپ ظاهراً مناسب باشد، دوام و مقاومت فشاری ۲۸ روزه کاهش می‌یابد.'
    );
    warningsEn.push(
      'High w/cm reduces 28-day strength and durability even if the slump looks workable.'
    );
  }

  return {
    ok: true,
    estimatedSlump_mm,
    slumpClass,
    slumpProfile,
    segregationRisk,
    bleedingRisk,
    pumpabilityFa,
    pumpabilityEn,
    slumpLoss30min_mm,
    slumpAfter30min_mm,
    recommendedElementsFa,
    recommendedElementsEn,
    warningsFa,
    warningsEn,
    scientificHonestyNoteFa:
      'اصل کلیدی آزمایشگاه: عدد اسلامپ (ASTM C143) تنها شاخصی ساده از روانی/قوام است و «به‌تنهایی» هرگز کیفیت، مقاومت فشاری یا دوام بتن را ثابت نمی‌کند. دو بتن با اسلامپ یکسان ۱۲۰ میلی‌متر می‌توانند یکی با w/cm=0.38+PCE پرمقاومت و دیگری با w/cm=0.65 ضعیف و نفوذپذیر باشند.',
    scientificHonestyNoteEn:
      'Core lab principle: Slump (ASTM C143) is only a simple consistency index and NEVER proves concrete quality, strength, or durability by itself. Two mixes at 120 mm slump can have completely opposite performance (w/cm=0.38+PCE vs. w/cm=0.65).',
  };
}

// ============================================================================
// PHASE 4 — CT-06: Chemical Admixture & SCM Dosage Explorer (SI)
// ============================================================================

export type AdmixtureClassId =
  | 'type_a_wr'
  | 'type_f_pce'
  | 'type_b_retarder'
  | 'type_c_accel_noncl'
  | 'type_c_accel_cl'
  | 'c260_aea';

export interface AdmixtureScmInput {
  totalBinder_kgm3: number;     // 240..600 kg/m³
  scmType: ScmTypeId;
  scmReplacementPct: number;    // 0..55 %
  admixtureClass: AdmixtureClassId;
  dosagePctByBinder: number;    // 0..4.0 % by weight of total binder
  admixtureSg: number;          // 1.00..1.30
  admixtureSolidsPct: number;   // 10..55 %
}

export interface AdmixtureScmResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  cement_kgm3: number;
  scm_kgm3: number;
  admixtureMass_kgm3: number;
  admixtureVolume_Lm3: number;
  waterInAdmixture_Lm3: number;
  solidsMass_kgm3: number;
  estimatedCo2Saved_kgm3: number;
  mechanismFa: string;
  mechanismEn: string;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeAdmixtureScmDosage(input: AdmixtureScmInput): AdmixtureScmResult {
  const fail = (errorFa: string, errorEn: string): AdmixtureScmResult => ({
    ok: false,
    errorFa,
    errorEn,
    cement_kgm3: 0,
    scm_kgm3: 0,
    admixtureMass_kgm3: 0,
    admixtureVolume_Lm3: 0,
    waterInAdmixture_Lm3: 0,
    solidsMass_kgm3: 0,
    estimatedCo2Saved_kgm3: 0,
    mechanismFa: '',
    mechanismEn: '',
    warningsFa: [],
    warningsEn: [],
  });

  const {
    totalBinder_kgm3,
    scmType,
    scmReplacementPct,
    admixtureClass,
    dosagePctByBinder,
    admixtureSg,
    admixtureSolidsPct,
  } = input;

  if (!Number.isFinite(totalBinder_kgm3) || totalBinder_kgm3 < 200 || totalBinder_kgm3 > 650) {
    return fail('عیار کل مواد سیمانی باید بین ۲۰۰ تا ۶۵۰ kg/m³ باشد.', 'Total binder must be between 200 and 650 kg/m³.');
  }
  if (!Number.isFinite(scmReplacementPct) || scmReplacementPct < 0 || scmReplacementPct > 60) {
    return fail('درصد جایگزینی SCM باید بین ۰ تا ۶۰٪ باشد.', 'SCM replacement must be between 0% and 60%.');
  }
  if (!Number.isFinite(dosagePctByBinder) || dosagePctByBinder < 0 || dosagePctByBinder > 4.5) {
    return fail('دوز افزودنی شیمیایی باید بین ۰ تا ۴.۵٪ وزن مواد سیمانی باشد.', 'Admixture dosage must be 0–4.5% by binder mass.');
  }
  if (!Number.isFinite(admixtureSg) || admixtureSg < 0.98 || admixtureSg > 1.35) {
    return fail('چگالی نسبی افزودنی مایع باید بین ۰.۹۸ تا ۱.۳۵ باشد.', 'Liquid admixture SG must be 0.98–1.35.');
  }
  if (!Number.isFinite(admixtureSolidsPct) || admixtureSolidsPct < 5 || admixtureSolidsPct > 60) {
    return fail('درصد مواد جامد افزودنی باید بین ۵ تا ۶۰٪ باشد.', 'Admixture solids content must be 5–60%.');
  }

  const effScmPct = scmType === 'none' ? 0 : scmReplacementPct;
  const scm_kgm3 = totalBinder_kgm3 * (effScmPct / 100);
  const cement_kgm3 = totalBinder_kgm3 - scm_kgm3;

  const admixtureMass_kgm3 = totalBinder_kgm3 * (dosagePctByBinder / 100);
  const admixtureVolume_Lm3 = admixtureMass_kgm3 / admixtureSg;
  const solidsMass_kgm3 = admixtureMass_kgm3 * (admixtureSolidsPct / 100);
  const waterInAdmixture_Lm3 = admixtureMass_kgm3 * (1 - admixtureSolidsPct / 100);

  // Typical educational embodied CO2 saving (~0.82 kg CO2 saved per kg clinker replaced by low-carbon SCM)
  const co2Factor = scmType === 'none' ? 0 : scmType === 'ggbfs_slag' ? 0.78 : scmType === 'fly_ash_f' ? 0.82 : 0.80;
  const estimatedCo2Saved_kgm3 = scm_kgm3 * co2Factor;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (admixtureClass === 'type_c_accel_cl') {
    warningsFa.push(
      'ممنوعیت بحرانی دوام: زودگیرهای حاوی کلرید (مانند CaCl₂) به دلیل تخریب لایه پسیو و خوردگی سریع میلگرد در بتن مسلح و پیش‌تنیده ممنوع هستند.'
    );
    warningsEn.push(
      'Critical durability ban: Chloride-based accelerators (e.g., CaCl₂) depassivate steel and trigger severe corrosion; strictly prohibited in reinforced and prestressed concrete.'
    );
  }
  if (admixtureClass === 'type_f_pce' && dosagePctByBinder > 1.8) {
    warningsFa.push(
      'دوز بیش‌ازحد فوق‌روان‌کننده پلی‌کربوکسیلات (>۱.۸٪) می‌تواند باعث جداشدگی شدید، آب‌انداختگی و تاخیر غیرمنتظره در گیرش شود.'
    );
    warningsEn.push(
      'PCE over-dosage (>1.8%) can trigger severe segregation, bleeding, and unintended set retardation.'
    );
  }
  if (admixtureClass === 'type_b_retarder' && dosagePctByBinder > 0.8) {
    warningsFa.push(
      'دوز بالای دیرگیر (>۰.۸٪) می‌تواند گیرش سیمان را تا چندین ساعت یا حتی چند روز متوقف کند؛ تست سازگاری سیمان-افزودنی الزامی است.'
    );
    warningsEn.push(
      'Excessive retarder dosage (>0.8%) can stall setting for hours or days; cement-admixture compatibility testing is mandatory.'
    );
  }
  if (admixtureClass === 'c260_aea' && scmType === 'fly_ash_f' && effScmPct >= 15) {
    warningsFa.push(
      'نکته سازگاری: کربن نسوخته در خاکستر بادی (LOI بالا) حباب‌هواساز ASTM C260 را جذب می‌کند و ممکن است نیاز به تنظیم دوز AEA باشد.'
    );
    warningsEn.push(
      'Compatibility note: Unburned carbon (LOI) in fly ash adsorbs ASTM C260 air-entraining agents, often requiring higher AEA dosage.'
    );
  }
  if (scmType === 'silica_fume' && effScmPct > 12) {
    warningsFa.push(
      'دوز میکروسیلیس بالای ۱۲٪ معمولاً بدون صرفه اقتصادی است و کارایی را به‌شدت افت می‌دهد (بازه متعارف ۵ تا ۱۰٪).'
    );
    warningsEn.push(
      'Silica fume above 12% sharply reduces workability with diminishing returns (typical range 5–10%).'
    );
  }
  if (waterInAdmixture_Lm3 >= 2.5) {
    warningsFa.push(
      `آب موجود در افزودنی مایع (${waterInAdmixture_Lm3.toFixed(2)} لیتر بر مترمکعب) در محاسبه دقیق w/cm باید از آب اختلاط کم شود.`
    );
    warningsEn.push(
      `Liquid water carried by the admixture (${waterInAdmixture_Lm3.toFixed(2)} L/m³) should be deducted from batch mixing water for accurate w/cm control.`
    );
  }

  const mechMap: Record<AdmixtureClassId, { fa: string; en: string }> = {
    type_a_wr: {
      fa: 'روان‌کننده (ASTM C494 Type A): دافعه الکترواستاتیکی بین ذرات سیمان با کاهش آب ۵ تا ۱۰٪.',
      en: 'Water-Reducer (ASTM C494 Type A): electrostatic repulsion between cement grains, reducing water 5–10%.',
    },
    type_f_pce: {
      fa: 'فوق‌روان‌کننده پلی‌کربوکسیلات (ASTM C494 Type F/G): ممانعت فضایی (Steric Hindrance) زنجیره‌های جانبی با کاهش آب ۱۲ تا ۳۰٪.',
      en: 'Polycarboxylate Superplasticizer (ASTM C494 Type F/G): steric hindrance side-chains enabling 12–30% water reduction.',
    },
    type_b_retarder: {
      fa: 'دیرگیر (ASTM C494 Type B): کندکردن انحلال C₃S و C₃A در هوای گرم یا حمل طولانی بتن.',
      en: 'Retarder (ASTM C494 Type B): slows C₃S/C₃A dissolution for hot weather concreting or long haul times.',
    },
    type_c_accel_noncl: {
      fa: 'زودگیر غیرکلریدی (ASTM C494 Type C — نیترات/فرمات کلسیم): تسریع هیدراتاسیون در هوای سرد بدون خطر خوردگی میلگرد.',
      en: 'Non-Chloride Accelerator (ASTM C494 Type C — calcium nitrate/formate): speeds cold-weather hydration safely for RC.',
    },
    type_c_accel_cl: {
      fa: 'زودگیر کلریدی (CaCl₂): تسریع‌کننده قوی اما مخرب برای فولاد مسلح‌کننده (ممنوع در بتن مسلح و پیش‌تنیده).',
      en: 'Chloride Accelerator (CaCl₂): strong accelerator but destructive to reinforcing steel (banned in RC/prestressed concrete).',
    },
    c260_aea: {
      fa: 'حباب‌هواساز (ASTM C260): ایجاد میلیون‌ها ریزحباب پایدار (۱۰–۱۰۰۰ میکرون) برای تنفس یخ و مقاومت در برابر یخ‌بندان و ذوب.',
      en: 'Air-Entraining Agent (ASTM C260): stabilizes microscopic air voids (10–1000 µm) to relieve freeze-thaw hydraulic pressure.',
    },
  };

  return {
    ok: true,
    cement_kgm3,
    scm_kgm3,
    admixtureMass_kgm3,
    admixtureVolume_Lm3,
    waterInAdmixture_Lm3,
    solidsMass_kgm3,
    estimatedCo2Saved_kgm3,
    mechanismFa: mechMap[admixtureClass].fa,
    mechanismEn: mechMap[admixtureClass].en,
    warningsFa,
    warningsEn,
  };
}

