export type BeamSupportKind =
  | 'cantilever_end_load'
  | 'cantilever_mid_load'
  | 'cantilever_udl'
  | 'cantilever_triangular'
  | 'cantilever_moment'
  | 'simple_center_load'
  | 'simple_eccentric_load'
  | 'simple_udl'
  | 'simple_triangular'
  | 'simple_moment'
  | 'simple_two_loads'
  | 'propped_udl'
  | 'fixed_udl'
  | 'fixed_center_load';

export interface BeamDeflectionCase {
  id: BeamSupportKind;
  category: 'cantilever' | 'simple' | 'indeterminate';
  titleFa: string;
  titleEn: string;
  loadType: 'P' | 'w' | 'M';
  loadSymbol: string;
  loadUnit: string;
  elasticCurveEq: string;
  slopeEq: string;
  maxDeflectionEq: string;
  locationFa: string;
  locationEn: string;
  reactionsEq?: string;
  /** Compute numeric deflection magnitude in mm given L (m), E (GPa), I (10^6 mm^4), loadVal (kN | kN/m | kN·m), aRatio (0.1..0.9) */
  compute: (L: number, E: number, I: number, loadVal: number, aRatio?: number) => {
    vMaxMm: number;
    thetaMaxMrad: number;
    mMaxKnm: number;
  };
}

// Unit conversion helper:
// E in GPa = 10^3 N/mm^2 ; I in 10^6 mm^4 => EI in N·mm^2 = E * I * 10^9
// L in m => L_mm = L * 1000
// P in kN => P_N = P * 1000
// w in kN/m => w_Nmm = w (since 1 kN/m = 1 N/mm)
// M0 in kN·m => M_Nmm = M0 * 10^6

export const BEAM_DEFLECTION_CASES: BeamDeflectionCase[] = [
  {
    id: 'cantilever_end_load',
    category: 'cantilever',
    titleFa: 'تیر طره‌ای با بار متمرکز P در انتهای آزاد',
    titleEn: 'Cantilever Beam · Concentrated Load P at Free End',
    loadType: 'P',
    loadSymbol: 'P',
    loadUnit: 'kN',
    elasticCurveEq: 'v(x) = -\\dfrac{P x^2}{6 E I}\\left(3L - x\\right)',
    slopeEq: '\\theta_{\\max} = \\dfrac{P L^2}{2 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{P L^3}{3 E I}',
    locationFa: 'انتهای آزاد (x = L)',
    locationEn: 'At free end (x = L)',
    reactionsEq: 'R_A = P , M_A = P \\cdot L',
    compute: (L, E, I, P) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const PN = P * 1000;
      return {
        vMaxMm: (PN * Lmm ** 3) / (3 * EI),
        thetaMaxMrad: ((PN * Lmm ** 2) / (2 * EI)) * 1000,
        mMaxKnm: P * L,
      };
    },
  },
  {
    id: 'cantilever_mid_load',
    category: 'cantilever',
    titleFa: 'تیر طره‌ای با بار متمرکز P در فاصله a از تکیه‌گاه',
    titleEn: 'Cantilever Beam · Load P at Distance a from Fixed Wall',
    loadType: 'P',
    loadSymbol: 'P',
    loadUnit: 'kN',
    elasticCurveEq: 'v(x) = -\\dfrac{P x^2}{6 E I}\\left(3a - x\\right) \\;\\; (x \\le a)',
    slopeEq: '\\theta_{\\max} = \\dfrac{P a^2}{2 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{P a^2}{6 E I}\\left(3L - a\\right)',
    locationFa: 'انتهای آزاد (x = L)',
    locationEn: 'At free end (x = L)',
    reactionsEq: 'R_A = P , M_A = P \\cdot a',
    compute: (L, E, I, P, aRatio = 0.6) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const a = L * aRatio;
      const amm = a * 1000;
      const PN = P * 1000;
      return {
        vMaxMm: (PN * amm ** 2 * (3 * Lmm - amm)) / (6 * EI),
        thetaMaxMrad: ((PN * amm ** 2) / (2 * EI)) * 1000,
        mMaxKnm: P * a,
      };
    },
  },
  {
    id: 'cantilever_udl',
    category: 'cantilever',
    titleFa: 'تیر طره‌ای با بار گسترده یکنواخت w در کل طول',
    titleEn: 'Cantilever Beam · Uniformly Distributed Load w',
    loadType: 'w',
    loadSymbol: 'w',
    loadUnit: 'kN/m',
    elasticCurveEq: 'v(x) = -\\dfrac{w x^2}{24 E I}\\left(x^2 - 4 L x + 6 L^2\\right)',
    slopeEq: '\\theta_{\\max} = \\dfrac{w L^3}{6 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{w L^4}{8 E I}',
    locationFa: 'انتهای آزاد (x = L)',
    locationEn: 'At free end (x = L)',
    reactionsEq: 'R_A = w \\cdot L , M_A = \\dfrac{w L^2}{2}',
    compute: (L, E, I, w) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const wNmm = w;
      return {
        vMaxMm: (wNmm * Lmm ** 4) / (8 * EI),
        thetaMaxMrad: ((wNmm * Lmm ** 3) / (6 * EI)) * 1000,
        mMaxKnm: (w * L * L) / 2,
      };
    },
  },
  {
    id: 'cantilever_triangular',
    category: 'cantilever',
    titleFa: 'تیر طره‌ای با بار مثلثی (حداکثر w₀ در تکیه‌گاه، صفر در نوک)',
    titleEn: 'Cantilever Beam · Triangular Load (w₀ at Wall to 0 at Tip)',
    loadType: 'w',
    loadSymbol: 'w_0',
    loadUnit: 'kN/m',
    elasticCurveEq: 'v(x) = -\\dfrac{w_0 x^2}{120 L E I}\\left(10 L^3 - 10 L^2 x + 5 L x^2 - x^3\\right)',
    slopeEq: '\\theta_{\\max} = \\dfrac{w_0 L^3}{24 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{w_0 L^4}{30 E I}',
    locationFa: 'انتهای آزاد (x = L)',
    locationEn: 'At free end (x = L)',
    reactionsEq: 'R_A = \\dfrac{w_0 L}{2} , M_A = \\dfrac{w_0 L^2}{6}',
    compute: (L, E, I, w0) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      return {
        vMaxMm: (w0 * Lmm ** 4) / (30 * EI),
        thetaMaxMrad: ((w0 * Lmm ** 3) / (24 * EI)) * 1000,
        mMaxKnm: (w0 * L * L) / 6,
      };
    },
  },
  {
    id: 'cantilever_moment',
    category: 'cantilever',
    titleFa: 'تیر طره‌ای تحت لنگر متمرکز M₀ در انتهای آزاد',
    titleEn: 'Cantilever Beam · Couple Moment M₀ at Free End',
    loadType: 'M',
    loadSymbol: 'M_0',
    loadUnit: 'kN·m',
    elasticCurveEq: 'v(x) = \\dfrac{M_0 x^2}{2 E I}',
    slopeEq: '\\theta_{\\max} = \\dfrac{M_0 L}{E I}',
    maxDeflectionEq: 'v_{\\max} = \\dfrac{M_0 L^2}{2 E I}',
    locationFa: 'انتهای آزاد (x = L)',
    locationEn: 'At free end (x = L)',
    reactionsEq: 'R_A = 0 , M_A = M_0',
    compute: (L, E, I, M0) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const MNmm = M0 * 1e6;
      return {
        vMaxMm: (MNmm * Lmm ** 2) / (2 * EI),
        thetaMaxMrad: ((MNmm * Lmm) / EI) * 1000,
        mMaxKnm: M0,
      };
    },
  },
  {
    id: 'simple_center_load',
    category: 'simple',
    titleFa: 'تیر دوسر ساده با بار متمرکز P در وسط دهانه',
    titleEn: 'Simply Supported Beam · Concentrated Load P at Midspan',
    loadType: 'P',
    loadSymbol: 'P',
    loadUnit: 'kN',
    elasticCurveEq: 'v(x) = -\\dfrac{P x}{48 E I}\\left(3 L^2 - 4 x^2\\right) \\;\\; (x \\le L/2)',
    slopeEq: '\\theta_{\\max} = \\dfrac{P L^2}{16 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{P L^3}{48 E I}',
    locationFa: 'وسط دهانه (x = L/2)',
    locationEn: 'At midspan (x = L/2)',
    reactionsEq: 'R_A = R_B = \\dfrac{P}{2} , M_{\\max} = \\dfrac{P L}{4}',
    compute: (L, E, I, P) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const PN = P * 1000;
      return {
        vMaxMm: (PN * Lmm ** 3) / (48 * EI),
        thetaMaxMrad: ((PN * Lmm ** 2) / (16 * EI)) * 1000,
        mMaxKnm: (P * L) / 4,
      };
    },
  },
  {
    id: 'simple_eccentric_load',
    category: 'simple',
    titleFa: 'تیر دوسر ساده با بار متمرکز غیرمرکزی P در (a, b)',
    titleEn: 'Simply Supported Beam · Off-Center Load P at (a, b)',
    loadType: 'P',
    loadSymbol: 'P',
    loadUnit: 'kN',
    elasticCurveEq: 'v(x) = -\\dfrac{P b x}{6 E I L}\\left(L^2 - b^2 - x^2\\right) \\;\\; (x \\le a)',
    slopeEq: '\\theta_1 = \\dfrac{P b (L^2 - b^2)}{6 E I L} , \\theta_2 = \\dfrac{P a (L^2 - a^2)}{6 E I L}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{P b (L^2 - b^2)^{3/2}}{9\\sqrt{3}\\, E I L} \\;\\; (a \\ge b)',
    locationFa: 'در x = √[(L² - b²)/3] و زیر بار: v(a) = −Pa²b²/(3EIL)',
    locationEn: 'At x = √[(L²−b²)/3]; under load v(a) = −Pa²b²/(3EIL)',
    reactionsEq: 'R_A = \\dfrac{P b}{L} , R_B = \\dfrac{P a}{L} , M_{\\max} = \\dfrac{P a b}{L}',
    compute: (L, E, I, P, aRatio = 0.65) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const a = Math.max(0.5, aRatio) * L;
      const b = L - a;
      const big = Math.max(a, b) * 1000;
      const small = Math.min(a, b) * 1000;
      const PN = P * 1000;
      return {
        vMaxMm: (PN * small * (Lmm ** 2 - small ** 2) ** 1.5) / (9 * Math.sqrt(3) * EI * Lmm),
        thetaMaxMrad: ((PN * big * (Lmm ** 2 - big ** 2)) / (6 * EI * Lmm)) * 1000,
        mMaxKnm: (P * a * b) / L,
      };
    },
  },
  {
    id: 'simple_udl',
    category: 'simple',
    titleFa: 'تیر دوسر ساده با بار گسترده یکنواخت w',
    titleEn: 'Simply Supported Beam · Uniformly Distributed Load w',
    loadType: 'w',
    loadSymbol: 'w',
    loadUnit: 'kN/m',
    elasticCurveEq: 'v(x) = -\\dfrac{w x}{24 E I}\\left(L^3 - 2 L x^2 + x^3\\right)',
    slopeEq: '\\theta_{\\max} = \\dfrac{w L^3}{24 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{5 w L^4}{384 E I}',
    locationFa: 'وسط دهانه (x = L/2)',
    locationEn: 'At midspan (x = L/2)',
    reactionsEq: 'R_A = R_B = \\dfrac{w L}{2} , M_{\\max} = \\dfrac{w L^2}{8}',
    compute: (L, E, I, w) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      return {
        vMaxMm: (5 * w * Lmm ** 4) / (384 * EI),
        thetaMaxMrad: ((w * Lmm ** 3) / (24 * EI)) * 1000,
        mMaxKnm: (w * L * L) / 8,
      };
    },
  },
  {
    id: 'simple_triangular',
    category: 'simple',
    titleFa: 'تیر دوسر ساده با بار مثلثی (۰ در چپ تا w₀ در راست)',
    titleEn: 'Simply Supported Beam · Triangular Load (0 at A to w₀ at B)',
    loadType: 'w',
    loadSymbol: 'w_0',
    loadUnit: 'kN/m',
    elasticCurveEq: 'v(x) = -\\dfrac{w_0 x}{360 L E I}\\left(7 L^4 - 10 L^2 x^2 + 3 x^4\\right)',
    slopeEq: '\\theta_A = \\dfrac{7 w_0 L^3}{360 E I} , \\theta_B = \\dfrac{w_0 L^3}{45 E I}',
    maxDeflectionEq: 'v_{\\max} = -0.00652\\,\\dfrac{w_0 L^4}{E I}',
    locationFa: 'در x = 0.5193 L از تکیه‌گاه چپ',
    locationEn: 'At x = 0.5193 L from left support',
    reactionsEq: 'R_A = \\dfrac{w_0 L}{6} , R_B = \\dfrac{w_0 L}{3} , M_{\\max} = \\dfrac{w_0 L^2}{9\\sqrt{3}}',
    compute: (L, E, I, w0) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      return {
        vMaxMm: (0.00652 * w0 * Lmm ** 4) / EI,
        thetaMaxMrad: ((w0 * Lmm ** 3) / (45 * EI)) * 1000,
        mMaxKnm: (w0 * L * L) / (9 * Math.sqrt(3)),
      };
    },
  },
  {
    id: 'simple_moment',
    category: 'simple',
    titleFa: 'تیر دوسر ساده با لنگر متمرکز انتهایی M₀ در تکیه‌گاه B',
    titleEn: 'Simply Supported Beam · Couple Moment M₀ at Right Support',
    loadType: 'M',
    loadSymbol: 'M_0',
    loadUnit: 'kN·m',
    elasticCurveEq: 'v(x) = -\\dfrac{M_0 L x}{6 E I}\\left(1 - \\dfrac{x^2}{L^2}\\right)',
    slopeEq: '\\theta_A = \\dfrac{M_0 L}{6 E I} , \\theta_B = \\dfrac{M_0 L}{3 E I}',
    maxDeflectionEq: 'v_{\\max} = \\dfrac{M_0 L^2}{9\\sqrt{3}\\, E I}',
    locationFa: 'در x = L / √3 ≈ 0.5774 L',
    locationEn: 'At x = L / √3 ≈ 0.5774 L',
    reactionsEq: 'R_A = -R_B = -\\dfrac{M_0}{L}',
    compute: (L, E, I, M0) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const MNmm = M0 * 1e6;
      return {
        vMaxMm: (MNmm * Lmm ** 2) / (9 * Math.sqrt(3) * EI),
        thetaMaxMrad: ((MNmm * Lmm) / (3 * EI)) * 1000,
        mMaxKnm: M0,
      };
    },
  },
  {
    id: 'simple_two_loads',
    category: 'simple',
    titleFa: 'تیر دوسر ساده با دو بار متقارن P در فاصله a از تکیه‌گاه‌ها (خمش خالص میانی)',
    titleEn: 'Simply Supported Beam · Symmetric Two-Point Loads P at Distance a',
    loadType: 'P',
    loadSymbol: 'P',
    loadUnit: 'kN',
    elasticCurveEq: 'v(x) = -\\dfrac{P a}{6 E I}\\left(3 L x - 3 x^2 - a^2\\right) \\;\\; (a \\le x \\le L - a)',
    slopeEq: '\\theta_{\\max} = \\dfrac{P a (L - a)}{2 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{P a}{24 E I}\\left(3 L^2 - 4 a^2\\right)',
    locationFa: 'وسط دهانه (x = L/2)',
    locationEn: 'At midspan (x = L/2)',
    reactionsEq: 'R_A = R_B = P , M_{\\max} = P \\cdot a',
    compute: (L, E, I, P, aRatio = 0.25) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const r = Math.min(0.45, Math.max(0.1, aRatio));
      const a = L * r;
      const amm = a * 1000;
      const PN = P * 1000;
      return {
        vMaxMm: (PN * amm * (3 * Lmm ** 2 - 4 * amm ** 2)) / (24 * EI),
        thetaMaxMrad: ((PN * amm * (Lmm - amm)) / (2 * EI)) * 1000,
        mMaxKnm: P * a,
      };
    },
  },
  {
    id: 'propped_udl',
    category: 'indeterminate',
    titleFa: 'تیر نامعین یک‌سر گیردار و یک‌سر غلتکی با بار گسترده w',
    titleEn: 'Propped Cantilever (Indeterminate) · Uniformly Distributed Load w',
    loadType: 'w',
    loadSymbol: 'w',
    loadUnit: 'kN/m',
    elasticCurveEq: 'v(x) = -\\dfrac{w x^2}{48 E I}\\left(3 L^2 - 5 L x + 2 x^2\\right)',
    slopeEq: '\\theta_B = \\dfrac{w L^3}{48 E I}',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{w L^4}{185 E I} \\approx -0.005416\\,\\dfrac{w L^4}{E I}',
    locationFa: 'در x = 0.5785 L از تکیه‌گاه گیردار',
    locationEn: 'At x = 0.5785 L from fixed end',
    reactionsEq: 'R_A = \\dfrac{5}{8}wL , R_B = \\dfrac{3}{8}wL , M_A = \\dfrac{w L^2}{8}',
    compute: (L, E, I, w) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      return {
        vMaxMm: (0.005416 * w * Lmm ** 4) / EI,
        thetaMaxMrad: ((w * Lmm ** 3) / (48 * EI)) * 1000,
        mMaxKnm: (w * L * L) / 8,
      };
    },
  },
  {
    id: 'fixed_udl',
    category: 'indeterminate',
    titleFa: 'تیر نامعین دوسر گیردار با بار گسترده یکنواخت w',
    titleEn: 'Fixed-Fixed Beam (Indeterminate) · Uniformly Distributed Load w',
    loadType: 'w',
    loadSymbol: 'w',
    loadUnit: 'kN/m',
    elasticCurveEq: 'v(x) = -\\dfrac{w x^2}{24 E I}\\left(L - x\\right)^2',
    slopeEq: '\\theta(L/2) = 0',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{w L^4}{384 E I}',
    locationFa: 'وسط دهانه (x = L/2)',
    locationEn: 'At midspan (x = L/2)',
    reactionsEq: 'R_A = R_B = \\dfrac{w L}{2} , M_A = M_B = \\dfrac{w L^2}{12}',
    compute: (L, E, I, w) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      return {
        vMaxMm: (w * Lmm ** 4) / (384 * EI),
        thetaMaxMrad: 0,
        mMaxKnm: (w * L * L) / 12,
      };
    },
  },
  {
    id: 'fixed_center_load',
    category: 'indeterminate',
    titleFa: 'تیر نامعین دوسر گیردار با بار متمرکز P در وسط دهانه',
    titleEn: 'Fixed-Fixed Beam (Indeterminate) · Center Point Load P',
    loadType: 'P',
    loadSymbol: 'P',
    loadUnit: 'kN',
    elasticCurveEq: 'v(x) = -\\dfrac{P x^2}{48 E I}\\left(3L - 4x\\right) \\;\\; (x \\le L/2)',
    slopeEq: '\\theta(L/2) = 0',
    maxDeflectionEq: 'v_{\\max} = -\\dfrac{P L^3}{192 E I}',
    locationFa: 'وسط دهانه (x = L/2)',
    locationEn: 'At midspan (x = L/2)',
    reactionsEq: 'R_A = R_B = \\dfrac{P}{2} , M_A = M_B = \\dfrac{P L}{8}',
    compute: (L, E, I, P) => {
      const EI = E * I * 1e9;
      const Lmm = L * 1000;
      const PN = P * 1000;
      return {
        vMaxMm: (PN * Lmm ** 3) / (192 * EI),
        thetaMaxMrad: 0,
        mMaxKnm: (P * L) / 8,
      };
    },
  },
];

export interface CentroidShapeEntry {
  id: string;
  nameFa: string;
  nameEn: string;
  kind: 'area' | 'line';
  measureEq: string; // Area A or Length L
  xBarEq: string;
  yBarEq: string;
  notesFa: string;
  notesEn: string;
}

export const CENTROID_SHAPES: CentroidShapeEntry[] = [
  {
    id: 'rectangle',
    nameFa: 'مستطیل',
    nameEn: 'Rectangle',
    kind: 'area',
    measureEq: 'A = b \\cdot h',
    xBarEq: '\\bar{x} = \\dfrac{b}{2}',
    yBarEq: '\\bar{y} = \\dfrac{h}{2}',
    notesFa: 'مبدا مختصات در گوشه پایین-چپ مستطیل قرار دارد.',
    notesEn: 'Origin at bottom-left corner of rectangle.',
  },
  {
    id: 'right_triangle',
    nameFa: 'مثلث قائم‌الزاویه',
    nameEn: 'Right Triangle',
    kind: 'area',
    measureEq: 'A = \\dfrac{1}{2} b \\cdot h',
    xBarEq: '\\bar{x} = \\dfrac{b}{3}',
    yBarEq: '\\bar{y} = \\dfrac{h}{3}',
    notesFa: 'اندازه‌گیری شده از ضلع قائم چپ و قاعده پایینی.',
    notesEn: 'Measured from the vertical leg and bottom base.',
  },
  {
    id: 'general_triangle',
    nameFa: 'مثلث عمومی (با قاعده b و ارتفاع h)',
    nameEn: 'General Triangle',
    kind: 'area',
    measureEq: 'A = \\dfrac{1}{2} b \\cdot h',
    xBarEq: '\\bar{x} = \\dfrac{a + b}{3}',
    yBarEq: '\\bar{y} = \\dfrac{h}{3}',
    notesFa: 'a فاصله افقی راس بالایی از گوشه چپ قاعده است.',
    notesEn: 'a is horizontal offset of the apex from the left vertex.',
  },
  {
    id: 'semicircle',
    nameFa: 'نیم‌دایره توپر',
    nameEn: 'Semicircular Area',
    kind: 'area',
    measureEq: 'A = \\dfrac{\\pi r^2}{2}',
    xBarEq: '\\bar{x} = 0',
    yBarEq: '\\bar{y} = \\dfrac{4r}{3\\pi} \\approx 0.4244\\, r',
    notesFa: 'مرکز سطح روی محور تقارن عمودی و بالاتر از قطر است.',
    notesEn: 'Lies on axis of symmetry above the flat diameter.',
  },
  {
    id: 'quarter_circle',
    nameFa: 'ربع‌دایره توپر',
    nameEn: 'Quarter-Circular Area',
    kind: 'area',
    measureEq: 'A = \\dfrac{\\pi r^2}{4}',
    xBarEq: '\\bar{x} = \\dfrac{4r}{3\\pi}',
    yBarEq: '\\bar{y} = \\dfrac{4r}{3\\pi}',
    notesFa: 'نسبت به دو شعاع عمود بر هم (مبدا در مرکز دایره).',
    notesEn: 'Measured from orthogonal radii intersecting at center.',
  },
  {
    id: 'circular_sector',
    nameFa: 'قطاع دایره (با زاویه کل 2α)',
    nameEn: 'Circular Sector (Total Angle 2α)',
    kind: 'area',
    measureEq: 'A = \\alpha\\, r^2',
    xBarEq: '\\bar{x} = \\dfrac{2 r \\sin\\alpha}{3\\alpha}',
    yBarEq: '\\bar{y} = 0',
    notesFa: 'زاویه α باید به رادیان جایگذاری شود (محور x نیمساز قطاع).',
    notesEn: 'α in radians; x-axis bisects the sector symmetrically.',
  },
  {
    id: 'semi_ellipse',
    nameFa: 'نیم‌بیضی',
    nameEn: 'Semi-Elliptical Area',
    kind: 'area',
    measureEq: 'A = \\dfrac{\\pi a b}{2}',
    xBarEq: '\\bar{x} = 0',
    yBarEq: '\\bar{y} = \\dfrac{4b}{3\\pi}',
    notesFa: 'نصف محور افقی a و ارتفاع b روی محور تقارن.',
    notesEn: 'Semi-major/horizontal radius a and vertical height b.',
  },
  {
    id: 'quarter_ellipse',
    nameFa: 'ربع‌بیضی',
    nameEn: 'Quarter-Elliptical Area',
    kind: 'area',
    measureEq: 'A = \\dfrac{\\pi a b}{4}',
    xBarEq: '\\bar{x} = \\dfrac{4a}{3\\pi}',
    yBarEq: '\\bar{y} = \\dfrac{4b}{3\\pi}',
    notesFa: 'تعاملی با دو محور مختصات اصلی بیضی.',
    notesEn: 'Origin at ellipse center along semi-axes a and b.',
  },
  {
    id: 'parabolic_spandrel',
    nameFa: 'لچکی سهموی (زیر منحنی y = k x²)',
    nameEn: 'Parabolic Spandrel (y = h·x²/b²)',
    kind: 'area',
    measureEq: 'A = \\dfrac{b h}{3}',
    xBarEq: '\\bar{x} = \\dfrac{3b}{4}',
    yBarEq: '\\bar{y} = \\dfrac{3h}{10}',
    notesFa: 'مبدا در راس سهمی (گوشه چپ) و ضلع قائم در x = b.',
    notesEn: 'Vertex at origin (0,0); vertical side at x = b.',
  },
  {
    id: 'parabolic_area',
    nameFa: 'ناحیه سهمی (بالای منحنی y = k x²)',
    nameEn: 'Exparabolic / Parabolic Half Area',
    kind: 'area',
    measureEq: 'A = \\dfrac{2 b h}{3}',
    xBarEq: '\\bar{x} = \\dfrac{3b}{8}',
    yBarEq: '\\bar{y} = \\dfrac{3h}{5}',
    notesFa: 'ناحیه محصور بین محور y، خط y=h و سهمی y=h(x/b)².',
    notesEn: 'Area bounded by y-axis, top line y=h, and parabola.',
  },
  {
    id: 'semicircular_arc',
    nameFa: 'قوس نیم‌دایره (خط / سیم خمیده)',
    nameEn: 'Semicircular Arc (Line)',
    kind: 'line',
    measureEq: 'L = \\pi r',
    xBarEq: '\\bar{x} = 0',
    yBarEq: '\\bar{y} = \\dfrac{2r}{\\pi} \\approx 0.6366\\, r',
    notesFa: 'کاربرد در مرکز ثقل میلگردهای قوسی یا جداره بسیار نازک.',
    notesEn: 'Used for curved wire/rod or ultra-thin semicircular shell.',
  },
  {
    id: 'circular_arc',
    nameFa: 'قوس دایره با زاویه کل 2α',
    nameEn: 'Circular Arc (Angle 2α)',
    kind: 'line',
    measureEq: 'L = 2\\alpha\\, r',
    xBarEq: '\\bar{x} = \\dfrac{r\\sin\\alpha}{\\alpha}',
    yBarEq: '\\bar{y} = 0',
    notesFa: 'برای ربع‌دایره α = π/4 است؛ پس x̄ = ȳ = 2r/π.',
    notesEn: 'For quarter arc α = π/4, giving x̄ = ȳ = 2r/π.',
  },
];

export interface InertiaShapeEntry {
  id: string;
  nameFa: string;
  nameEn: string;
  areaEq: string;
  ixCentroidEq: string;
  iyCentroidEq: string;
  baseOrPolarEq: string;
  radiusGyrationEq: string;
}

export const INERTIA_SHAPES: InertiaShapeEntry[] = [
  {
    id: 'rect',
    nameFa: 'مستطیل (عرض b، ارتفاع h)',
    nameEn: 'Rectangle (b × h)',
    areaEq: 'A = b \\cdot h',
    ixCentroidEq: '\\bar{I}_x = \\dfrac{b h^3}{12}',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{h b^3}{12}',
    baseOrPolarEq: 'I_{x,\\text{base}} = \\dfrac{b h^3}{3} , J_C = \\dfrac{b h}{12}\\left(b^2 + h^2\\right)',
    radiusGyrationEq: 'r_x = \\dfrac{h}{\\sqrt{12}}',
  },
  {
    id: 'hollow_rect',
    nameFa: 'مقطع مستطیل توخالی / جعبه‌ای',
    nameEn: 'Hollow Rectangle / Box Section',
    areaEq: 'A = B H - b h',
    ixCentroidEq: '\\bar{I}_x = \\dfrac{B H^3 - b h^3}{12}',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{H B^3 - h b^3}{12}',
    baseOrPolarEq: 'S_x = \\dfrac{\\bar{I}_x}{H/2} = \\dfrac{B H^3 - b h^3}{6 H}',
    radiusGyrationEq: 'r_x = \\sqrt{\\dfrac{\\bar{I}_x}{A}}',
  },
  {
    id: 'triangle',
    nameFa: 'مثلث (قاعده b، ارتفاع h)',
    nameEn: 'Triangle (Base b, Height h)',
    areaEq: 'A = \\dfrac{1}{2} b \\cdot h',
    ixCentroidEq: '\\bar{I}_x = \\dfrac{b h^3}{36}',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{b h}{36}\\left(b^2 - a b + a^2\\right)',
    baseOrPolarEq: 'I_{x,\\text{base}} = \\dfrac{b h^3}{12}',
    radiusGyrationEq: 'r_x = \\dfrac{h}{3\\sqrt{2}}',
  },
  {
    id: 'circle',
    nameFa: 'دایره توپر (شعاع r، قطر d)',
    nameEn: 'Solid Circle (Radius r, Diameter d)',
    areaEq: 'A = \\pi r^2 = \\dfrac{\\pi d^2}{4}',
    ixCentroidEq: '\\bar{I}_x = \\dfrac{\\pi r^4}{4} = \\dfrac{\\pi d^4}{64}',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{\\pi r^4}{4} = \\dfrac{\\pi d^4}{64}',
    baseOrPolarEq: 'J_O = \\dfrac{\\pi r^4}{2} = \\dfrac{\\pi d^4}{32}',
    radiusGyrationEq: 'r_x = \\dfrac{r}{2} = \\dfrac{d}{4}',
  },
  {
    id: 'hollow_circle',
    nameFa: 'حلقه دایره‌ای توخالی (r_o, r_i یا d_o, d_i)',
    nameEn: 'Hollow Circular Tube (r_o, r_i)',
    areaEq: 'A = \\pi\\left(r_o^2 - r_i^2\\right)',
    ixCentroidEq: '\\bar{I}_x = \\dfrac{\\pi}{4}\\left(r_o^4 - r_i^4\\right)',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{\\pi}{64}\\left(d_o^4 - d_i^4\\right)',
    baseOrPolarEq: 'J_O = \\dfrac{\\pi}{2}\\left(r_o^4 - r_i^4\\right)',
    radiusGyrationEq: 'r_x = \\dfrac{1}{2}\\sqrt{r_o^2 + r_i^2}',
  },
  {
    id: 'thin_ring',
    nameFa: 'لوله جدارنازک دایره‌ای (شعاع متوسط r، ضخامت t)',
    nameEn: 'Thin-Walled Circular Ring (r, t ≪ r)',
    areaEq: 'A \\approx 2\\pi r \\cdot t',
    ixCentroidEq: '\\bar{I}_x \\approx \\pi r^3 t',
    iyCentroidEq: '\\bar{I}_y \\approx \\pi r^3 t',
    baseOrPolarEq: 'J_O \\approx 2\\pi r^3 t',
    radiusGyrationEq: 'r_x \\approx \\dfrac{r}{\\sqrt{2}}',
  },
  {
    id: 'semicircle',
    nameFa: 'نیم‌دایره توپر (شعاع r)',
    nameEn: 'Semicircle (Radius r)',
    areaEq: 'A = \\dfrac{\\pi r^2}{2}',
    ixCentroidEq: '\\bar{I}_x = \\left(\\dfrac{\\pi}{8} - \\dfrac{8}{9\\pi}\\right) r^4 \\approx 0.1098\\, r^4',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{\\pi r^4}{8}',
    baseOrPolarEq: 'I_{x,\\text{base}} = \\dfrac{\\pi r^4}{8}',
    radiusGyrationEq: 'r_x \\approx 0.2643\\, r',
  },
  {
    id: 'quarter_circle',
    nameFa: 'ربع‌دایره توپر (شعاع r)',
    nameEn: 'Quarter-Circle (Radius r)',
    areaEq: 'A = \\dfrac{\\pi r^2}{4}',
    ixCentroidEq: '\\bar{I}_x = \\left(\\dfrac{\\pi}{16} - \\dfrac{4}{9\\pi}\\right) r^4 \\approx 0.0549\\, r^4',
    iyCentroidEq: '\\bar{I}_y = \\bar{I}_x \\approx 0.0549\\, r^4',
    baseOrPolarEq: 'I_{x,\\text{base}} = \\dfrac{\\pi r^4}{16} , \\bar{I}_{xy} = \\left(\\dfrac{1}{8} - \\dfrac{4}{9\\pi}\\right) r^4',
    radiusGyrationEq: 'r_x \\approx 0.2643\\, r',
  },
  {
    id: 'ellipse',
    nameFa: 'بیضی توپر (نیم‌قطر افقی a، نیم‌قطر عمودی b)',
    nameEn: 'Ellipse (Semi-Axes a, b)',
    areaEq: 'A = \\pi a b',
    ixCentroidEq: '\\bar{I}_x = \\dfrac{\\pi a b^3}{4}',
    iyCentroidEq: '\\bar{I}_y = \\dfrac{\\pi b a^3}{4}',
    baseOrPolarEq: 'J_O = \\dfrac{\\pi a b}{4}\\left(a^2 + b^2\\right)',
    radiusGyrationEq: 'r_x = \\dfrac{b}{2} , r_y = \\dfrac{a}{2}',
  },
];

export const GENERAL_SECTION_LAWS = [
  {
    titleFa: 'قضیه محورهای موازی (اشتاینر)',
    titleEn: 'Parallel-Axis Theorem (Steiner)',
    eq: 'I_x = \\sum\\left(\\bar{I}_{x,i} + A_i\\, d_{y,i}^2\\right) , I_y = \\sum\\left(\\bar{I}_{y,i} + A_i\\, d_{x,i}^2\\right)',
    descFa: 'فاصله عمودی d_y بین محور مرکزسطحی کل مقطع و مرکز سطح هر جزء است (همیشه به توان ۲ رسیده و مثبت اضافه می‌شود).',
    descEn: 'd_y is the perpendicular distance between the composite centroidal axis and the sub-shape centroid.',
  },
  {
    titleFa: 'حاصل‌ضرب اینرسی و محورهای موازی',
    titleEn: 'Product of Inertia & Transfer Rule',
    eq: 'I_{xy} = \\sum\\left(\\bar{I}_{xy,i} + A_i\\, d_{x,i}\\, d_{y,i}\\right)',
    descFa: 'در مقاطع دارای محور تقارن I_{xy}=0 است. دقت کنید علامت (+ یا −) فاصله‌های d_x و d_y در این رابطه حفظ می‌شود.',
    descEn: 'I_{xy}=0 if the section has any axis of symmetry. Preserve exact signs of offsets d_x and d_y.',
  },
  {
    titleFa: 'ممان‌های اینرسی اصلی (دایره مور اینرسی)',
    titleEn: 'Principal Moments of Inertia (Mohr’s Circle)',
    eq: 'I_{1,2} = \\dfrac{I_x + I_y}{2} \\pm \\sqrt{\\left(\\dfrac{I_x - I_y}{2}\\right)^2 + I_{xy}^2} , \\tan 2\\theta_p = \\dfrac{-2 I_{xy}}{I_x - I_y}',
    descFa: 'I_1 بیشترین و I_2 کمترین ممان اینرسی مقطع است (حول محور ضعیف I_2 بیشترین خطر کمانش وجود دارد).',
    descEn: 'I_1 is the maximum and I_2 is the minimum moment of inertia (governing Euler column buckling).',
  },
];
