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
