export type DifficultyLevel = 1 | 2 | 3;

export interface ExamQuestion {
  id: string;
  chId: string;
  level: DifficultyLevel;
  kind: 'mcq' | 'numeric';
  qFa: string;
  qEn: string;
  // For MCQ
  options?: { fa: string; en: string }[];
  answerIdx?: number;
  // For Numeric
  correctValue?: number;
  tolerance?: number; // absolute tolerance or fractional via %
  unit?: string;
  formulaTex: string;
  explainFa: string;
  explainEn: string;
}

export interface GradeTierInfo {
  letter: 'A+' | 'A' | 'B' | 'C' | 'D';
  score20: number;
  titleFa: string;
  titleEn: string;
  feedbackFa: string;
  feedbackEn: string;
  toneClass: string;
}

export function computeGradeTier(correctCount: number, totalCount: number): GradeTierInfo {
  const pct = totalCount > 0 ? (correctCount / totalCount) * 100 : 0;
  const score20 = Number(((pct / 100) * 20).toFixed(1));
  if (pct >= 90) {
    return {
      letter: 'A+',
      score20,
      titleFa: 'عالی · تسلط کامل مهندسی',
      titleEn: 'Excellent · Mastery Distinction',
      feedbackFa: 'درک عمیق از مفاهیم تحلیلی و تسلط کامل بر محاسبات مقاومت مصالح دارید.',
      feedbackEn: 'Outstanding command of theoretical principles and engineering calculations.',
      toneClass: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700',
    };
  }
  if (pct >= 80) {
    return {
      letter: 'A',
      score20,
      titleFa: 'بسیار خوب · آماده آزمون پایان‌ترم',
      titleEn: 'Very Good · Exam Ready',
      feedbackFa: 'عملکرد بسیار قوی! تنها مرور سوالات سطح ۳ باعث کسب نمره کامل خواهد شد.',
      feedbackEn: 'Strong performance. Reviewing Level 3 combined problems will ensure a top score.',
      toneClass: 'text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/40 border-teal-300 dark:border-teal-700',
    };
  }
  if (pct >= 65) {
    return {
      letter: 'B',
      score20,
      titleFa: 'خوب · مسلط بر مبانی',
      titleEn: 'Good · Solid Foundation',
      feedbackFa: 'پایه علمی مناسبی دارید؛ روی جزئیات علامت‌ها، واحدها و مسائل ترکیبی بیشتر تمرین کنید.',
      feedbackEn: 'Solid fundamentals; practice unit consistency and combined-loading problems.',
      toneClass: 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 border-sky-300 dark:border-sky-700',
    };
  }
  if (pct >= 50) {
    return {
      letter: 'C',
      score20,
      titleFa: 'قابل قبول · نیازمند تمرین بیشتر',
      titleEn: 'Satisfactory · Needs Practice',
      feedbackFa: 'مفاهیم اصلی را می‌دانید اما برای آزمون دانشگاهی به حل مسائل محاسباتی بیشتر نیاز دارید.',
      feedbackEn: 'Core ideas understood, but additional worked problem practice is recommended.',
      toneClass: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700',
    };
  }
  return {
    letter: 'D',
    score20,
    titleFa: 'نیاز به مرور مجدد درسنامه',
    titleEn: 'Needs Review',
    feedbackFa: 'پیشنهاد می‌شود ابتدا انیمیشن‌های آموزشی و ضمائم فرمول‌ها را مرور کرده و دوباره آزمون دهید.',
    feedbackEn: 'Review the interactive animations and equation appendices, then retake the test.',
    toneClass: 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700',
  };
}

export const LEVEL_LABELS: Record<DifficultyLevel, { fa: string; en: string }> = {
  1: { fa: 'سطح ۱ · پایه و مفهومی', en: 'Level 1 · Fundamental' },
  2: { fa: 'سطح ۲ · محاسباتی استاندارد', en: 'Level 2 · Intermediate' },
  3: { fa: 'سطح ۳ · پیشرفته و ترکیبی', en: 'Level 3 · Advanced' },
};

export const GRADED_EXAM_BANK: ExamQuestion[] = [
  // ---------------- CHAPTER 1: STRESS ----------------
  {
    id: 'ex_01_1',
    chId: 'ch01',
    level: 1,
    kind: 'mcq',
    qFa: 'در یک اتصال دوبرشی (Double Shear Clevis) با نیروی کششی محوری $P = 80\\text{ kN}$ و پین به مساحت مقطع $A_{\\text{pin}}$، نیروی برشی وارد بر هر صفحه برش پین چقدر است؟',
    qEn: 'In a double-shear clevis joint carrying axial tension $P = 80\\text{ kN}$, what shear force acts on each shear plane of the pin?',
    options: [
      { fa: '$V = 40\\text{ kN}$ (نصف بار کل)', en: '$V = 40\\text{ kN}$ (half of total load)' },
      { fa: '$V = 80\\text{ kN}$ (برابر بار کل)', en: '$V = 80\\text{ kN}$ (equal to total load)' },
      { fa: '$V = 160\\text{ kN}$ (دو برابر بار کل)', en: '$V = 160\\text{ kN}$ (twice total load)' },
    ],
    answerIdx: 0,
    formulaTex: '\\tau_{\\text{pin}} = \\dfrac{P}{2 A_{\\text{pin}}}',
    explainFa: 'در برش مضاعف دو سطح مقطع دایره‌ای پین به صورت موازی بار را تحمل می‌کنند؛ پس $V = P/2 = 40\\text{ kN}$.',
    explainEn: 'Two parallel circular cross-sections resist the applied force simultaneously, giving $V = P/2 = 40\\text{ kN}$.',
  },
  {
    id: 'ex_01_2',
    chId: 'ch01',
    level: 2,
    kind: 'numeric',
    qFa: 'یک تسمه فولادی به عرض $b = 60\\text{ mm}$ و ضخامت $t = 10\\text{ mm}$ دارای یک سوراخ مرکزی به قطر $d = 20\\text{ mm}$ است و تحت نیروی کششی $P = 72\\text{ kN}$ قرار دارد. بیشینه تنش کششی متوسط روی مقطع خالص ($\\sigma_{\\text{net}}$) را بر حسب $\\text{MPa}$ محاسبه کنید.',
    qEn: 'A steel strap ($b = 60\\text{ mm}$, $t = 10\\text{ mm}$) has a central hole of diameter $d = 20\\text{ mm}$ and carries $P = 72\\text{ kN}$. Compute average net-section tensile stress $\\sigma_{\\text{net}}$ in MPa.',
    correctValue: 180,
    tolerance: 3,
    unit: 'MPa',
    formulaTex: '\\sigma_{\\text{net}} = \\dfrac{P}{(b - d)\\cdot t} = \\dfrac{72000}{(60-20)\\times 10} = 180\\text{ MPa}',
    explainFa: 'مساحت خالص مقطع برابر $A_{\\text{net}} = (60-20)\\times 10 = 400\\text{ mm}^2$ است و $\\sigma_{\\text{net}} = 72000 / 400 = 180\\text{ MPa}$.',
    explainEn: 'Net area $A_{\\text{net}} = (60-20)(10) = 400\\text{ mm}^2$, so $\\sigma_{\\text{net}} = 72000 / 400 = 180\\text{ MPa}$.',
  },
  {
    id: 'ex_01_3',
    chId: 'ch01',
    level: 3,
    kind: 'numeric',
    qFa: 'یک استوانه تحت فشار محوری تک‌محوره با تنش مقطع عمودی $\\sigma_0 = 120\\text{ MPa}$ است. تنش برشی $|\\tau_\\theta|$ روی سطحی مایل با زاویه $\\theta = 30^\\circ$ چقدر است؟ (بر حسب $\\text{MPa}$)',
    qEn: 'An axially loaded bar has normal stress $\\sigma_0 = 120\\text{ MPa}$ on a perpendicular plane. Find the shear stress magnitude $|\\tau_\\theta|$ on an inclined plane at $\\theta = 30^\\circ$ (in MPa).',
    correctValue: 51.96,
    tolerance: 1.5,
    unit: 'MPa',
    formulaTex: '|\\tau_\\theta| = \\sigma_0 \\sin 30^\\circ \\cos 30^\\circ = 120 \\times 0.5 \\times 0.866 = 51.96\\text{ MPa}',
    explainFa: 'رابطه برش روی سطح مایل برابر $\\sigma_0 \\sin\\theta \\cos\\theta = \\frac{\\sigma_0}{2}\\sin 2\\theta = 60\\sin 60^\\circ = 51.96\\text{ MPa}$ است.',
    explainEn: 'Inclined shear stress $|\\tau_\\theta| = \\sigma_0\\sin\\theta\\cos\\theta = 60\\sin 60^\\circ = 51.96\\text{ MPa}$.',
  },

  // ---------------- CHAPTER 2 & 3: STRAIN & PROPERTIES ----------------
  {
    id: 'ex_02_1',
    chId: 'ch02',
    level: 1,
    kind: 'mcq',
    qFa: 'اگر یک میله آلومینیومی تحت کشش طولی قرار گیرد و ضریب پواسون آن $\\nu = 0.33$ باشد، کرنش عرضی ($\\varepsilon_{\\text{lat}}$) نسبت به کرنش طولی ($\\varepsilon_{\\text{long}}$) چه علامتی دارد؟',
    qEn: 'When an aluminum rod ($\\nu = 0.33$) is stretched axially, what is the sign of lateral strain $\\varepsilon_{\\text{lat}}$ relative to longitudinal strain?',
    options: [
      { fa: 'منفی (قطر میله کاهش می‌یابد)', en: 'Negative (cross-section contracts laterally)' },
      { fa: 'مثبت (قطر میله افزایش می‌یابد)', en: 'Positive (cross-section expands laterally)' },
      { fa: 'همواره صفر است', en: 'Always zero' },
    ],
    answerIdx: 0,
    formulaTex: '\\varepsilon_{\\text{lat}} = -\\nu\\,\\varepsilon_{\\text{long}}',
    explainFa: 'طبق اثر پواسون با کشیده‌شدن جسم در جهت طولی، ابعاد عرضی منقبض می‌شوند.',
    explainEn: 'By Poisson’s effect, axial elongation causes lateral contraction ($-\\nu\\varepsilon_{\\text{long}}$).',
  },
  {
    id: 'ex_03_1',
    chId: 'ch03',
    level: 2,
    kind: 'numeric',
    qFa: 'یک آلیاژ دارای مدول الاستیسیته $E = 210\\text{ GPa}$ و ضریب پواسون $\\nu = 0.4$ است. مدول برشی $G$ آن را بر حسب $\\text{GPa}$ محاسبه کنید.',
    qEn: 'An alloy has elastic modulus $E = 210\\text{ GPa}$ and Poisson ratio $\\nu = 0.4$. Calculate its shear modulus $G$ in GPa.',
    correctValue: 75,
    tolerance: 1.5,
    unit: 'GPa',
    formulaTex: 'G = \\dfrac{E}{2(1 + \\nu)} = \\dfrac{210}{2(1 + 0.4)} = 75\\text{ GPa}',
    explainFa: 'رابطه همسانگردی کشسان خطی: $G = 210 / (2 \\times 1.4) = 75\\text{ GPa}$.',
    explainEn: 'For isotropic linear-elastic materials: $G = E/[2(1+\\nu)] = 210/2.8 = 75\\text{ GPa}$.',
  },

  // ---------------- CHAPTER 4 & 5: DESIGN & AXIAL DEFORMATION ----------------
  {
    id: 'ex_04_1',
    chId: 'ch04',
    level: 1,
    kind: 'mcq',
    qFa: 'در طراحی سازه اگر عضو A با $\\sigma_Y = 250\\text{ MPa}$ و ضریب اطمینان $\\text{FS} = 2.0$ طراحی شود، تنش مجاز $\\sigma_{\\text{allow}}$ چقدر است؟',
    qEn: 'If a structural member with yield strength $\\sigma_Y = 250\\text{ MPa}$ is designed with Factor of Safety $\\text{FS} = 2.0$, what is $\\sigma_{\\text{allow}}$?',
    options: [
      { fa: '$125\\text{ MPa}$', en: '$125\\text{ MPa}$' },
      { fa: '$500\\text{ MPa}$', en: '$500\\text{ MPa}$' },
      { fa: '$250\\text{ MPa}$', en: '$250\\text{ MPa}$' },
    ],
    answerIdx: 0,
    formulaTex: '\\sigma_{\\text{allow}} = \\dfrac{\\sigma_{\\text{fail}}}{\\text{FS}} = \\dfrac{250}{2.0} = 125\\text{ MPa}',
    explainFa: 'تنش مجاز همواره برابر مقاومت شکست/تسلیم تقسیم بر ضریب اطمینان است.',
    explainEn: 'Allowable stress equals failure/yield strength divided by FS.',
  },
  {
    id: 'ex_05_1',
    chId: 'ch05',
    level: 2,
    kind: 'numeric',
    qFa: 'یک میله فولادی به طول $L = 2.5\\text{ m}$، سطح مقطع $A = 500\\text{ mm}^2$ و $E = 200\\text{ GPa}$ تحت کشش $P = 100\\text{ kN}$ قرار دارد. افزایش طول $\\delta$ را بر حسب $\\text{mm}$ بیابید.',
    qEn: 'A steel rod ($L = 2.5\\text{ m}$, $A = 500\\text{ mm}^2$, $E = 200\\text{ GPa}$) carries axial tension $P = 100\\text{ kN}$. Find elongation $\\delta$ in mm.',
    correctValue: 2.5,
    tolerance: 0.1,
    unit: 'mm',
    formulaTex: '\\delta = \\dfrac{P L}{A E} = \\dfrac{100000 \\times 2500}{500 \\times 200000} = 2.5\\text{ mm}',
    explainFa: 'با تبدیل $L=2500\\text{ mm}$ و $E=200000\\text{ MPa}$ مقدار تغییرطول دقیقاً $2.5\\text{ mm}$ می‌شود.',
    explainEn: 'With $P = 100{,}000\\text{ N}$, $L = 2500\\text{ mm}$, $E = 200{,}000\\text{ MPa}$, $\\delta = 2.50\\text{ mm}$.',
  },
  {
    id: 'ex_05_2',
    chId: 'ch05',
    level: 3,
    kind: 'numeric',
    qFa: 'یک ریل فولادی ($E = 200\\text{ GPa}$، $\\alpha = 12 \\times 10^{-6}\\text{ /}^\\circ\\text{C}$) کاملاً بین دو دیوار صلب مهار شده و دمای آن $\\Delta T = +50^\\circ\\text{C}$ افزایش می‌یابد. قدرمطلق تنش فشاری حرارتی ایجاد شده را بر حسب $\\text{MPa}$ محاسبه کنید.',
    qEn: 'A steel rail ($E = 200\\text{ GPa}$, $\\alpha = 12\\times 10^{-6}\\text{ /}^\\circ\\text{C}$) is rigidly constrained between two walls and heated by $\\Delta T = +50^\\circ\\text{C}$. Find magnitude of thermal compressive stress in MPa.',
    correctValue: 120,
    tolerance: 3,
    unit: 'MPa',
    formulaTex: '|\\sigma_T| = E \\cdot \\alpha \\cdot \\Delta T = 200000 \\times 12\\times 10^{-6} \\times 50 = 120\\text{ MPa}',
    explainFa: 'در مهار کامل $\\delta_T + \\delta_{\\text{mech}} = 0$ است، پس $\\sigma = -E\\alpha\\Delta T$ که قدرمطلق آن $120\\text{ MPa}$ است.',
    explainEn: 'Zero net elongation gives $|\\sigma_T| = E\\alpha\\Delta T = 120\\text{ MPa}$ independent of length or area.',
  },

  // ---------------- CHAPTER 6: TORSION ----------------
  {
    id: 'ex_06_1',
    chId: 'ch06',
    level: 1,
    kind: 'mcq',
    qFa: 'در پیچش یک شفت دایره‌ای توپر به شعاع $c$، تنش برشی پیچشی $\\tau$ در مرکز شفت ($r=0$) و روی سطح بیرونی ($r=c$) چگونه تغییر می‌کند؟',
    qEn: 'In torsion of a solid circular shaft of radius $c$, how does torsional shear stress $\\tau$ vary radially?',
    options: [
      { fa: 'در مرکز صفر است و به‌طور خطی تا ماکزیمم در $r=c$ رشد می‌کند', en: 'Zero at center ($r=0$), increasing linearly to max at $r=c$' },
      { fa: 'در کل مقطع یکنواخت و ثابت است', en: 'Uniform across the entire cross-section' },
      { fa: 'در مرکز بیشینه و در سطح بیرونی صفر است', en: 'Maximum at center and zero at outer surface' },
    ],
    answerIdx: 0,
    formulaTex: '\\tau(\\rho) = \\dfrac{T \\cdot \\rho}{J} , J = \\dfrac{\\pi c^4}{2}',
    explainFa: 'بر پایه فرض خطی بودن کرنش برشی $\\gamma = \\rho\\phi/L$، تنش برشی از صفر در مرکز تا $Tc/J$ در لبه بیرونی خطی است.',
    explainEn: 'Since shear strain varies linearly with radius $\\rho$, $\\tau = T\\rho/J$ is 0 at center and peak at $\\rho=c$.',
  },
  {
    id: 'ex_06_2',
    chId: 'ch06',
    level: 2,
    kind: 'numeric',
    qFa: 'یک شفت فولادی توپر به قطر $d = 40\\text{ mm}$ ($c = 20\\text{ mm}$) تحت گشتاور پیچشی $T = 1.2566\\text{ kN}\\cdot\\text{m}$ قرار دارد. بیشینه تنش برشی پیچشی ($\\tau_{\\max}$) را بر حسب $\\text{MPa}$ بیابید.',
    qEn: 'A solid steel shaft ($d = 40\\text{ mm}$, $c = 20\\text{ mm}$) transmits torque $T = 1.2566\\text{ kN}\\cdot\\text{m}$. Compute maximum torsional shear stress $\\tau_{\\max}$ in MPa.',
    correctValue: 100,
    tolerance: 3,
    unit: 'MPa',
    formulaTex: '\\tau_{\\max} = \\dfrac{16 T}{\\pi d^3} = \\dfrac{16 \\times 1.2566\\times 10^6}{\\pi \\times 40^3} \\approx 100\\text{ MPa}',
    explainFa: 'ممان قطبی $J = \\pi(20)^4/2 = 80000\\pi\\text{ mm}^4$؛ پس $\\tau_{\\max} = Tc/J = 100\\text{ MPa}$.',
    explainEn: 'Using $\\tau_{\\max} = 16T/(\\pi d^3)$ yields $100\\text{ MPa}$.',
  },

  // ---------------- CHAPTER 7, 8 & 9: BEAMS, BENDING & SHEAR ----------------
  {
    id: 'ex_07_1',
    chId: 'ch07',
    level: 1,
    kind: 'mcq',
    qFa: 'در کدام نقطه از طول یک تیر، نمودار لنگر خمشی $M(x)$ به بیشینه (اکسترمم) موضعی خود می‌رسد؟',
    qEn: 'At what location along a beam does the bending moment $M(x)$ reach a local extremum?',
    options: [
      { fa: 'جایی که نیروی برشی $V(x) = 0$ شود یا تغییر علامت دهد', en: 'Where shear force $V(x) = 0$ or crosses zero' },
      { fa: 'جایی که نیروی برشی بیشینه باشد', en: 'Where shear force $V(x)$ is maximum' },
      { fa: 'همیشه در وسط هندسی تیر', en: 'Always at geometric midspan' },
    ],
    answerIdx: 0,
    formulaTex: '\\dfrac{dM}{dx} = V(x)',
    explainFa: 'شیب نمودار لنگر در هر مقطع دقیقاً برابر نیروی برشی است؛ لذا $dM/dx = 0$ متناظر با $V=0$ است.',
    explainEn: 'Since $dM/dx = V(x)$, zero shear ($V=0$) locates local maxima/minima of moment.',
  },
  {
    id: 'ex_08_1',
    chId: 'ch08',
    level: 2,
    kind: 'numeric',
    qFa: 'یک تیر مستطیلی به عرض $b = 100\\text{ mm}$ و ارتفاع $h = 200\\text{ mm}$ تحت لنگر خمشی خالص $M = 40\\text{ kN}\\cdot\\text{m}$ قرار دارد. بیشینه تنش خمشی ($\\sigma_{\\max} = Mc/I$) را بر حسب $\\text{MPa}$ محاسبه کنید.',
    qEn: 'A rectangular beam ($b = 100\\text{ mm}$, $h = 200\\text{ mm}$) carries bending moment $M = 40\\text{ kN}\\cdot\\text{m}$. Calculate maximum bending stress $\\sigma_{\\max}$ in MPa.',
    correctValue: 60,
    tolerance: 2,
    unit: 'MPa',
    formulaTex: '\\sigma_{\\max} = \\dfrac{6 M}{b h^2} = \\dfrac{6 \\times 40\\times 10^6}{100 \\times 200^2} = 60\\text{ MPa}',
    explainFa: 'ممان اینرسی $I = bh^3/12 = 66.67\\times 10^6\\text{ mm}^4$ و $c = 100\\text{ mm}$ که $\\sigma_{\\max} = 60\\text{ MPa}$ می‌دهد.',
    explainEn: 'With $I = bh^3/12 = 66.67\\times 10^6\\text{ mm}^4$ and $c = 100\\text{ mm}$, $\\sigma_{\\max} = 60\\text{ MPa}$.',
  },
  {
    id: 'ex_09_1',
    chId: 'ch09',
    level: 2,
    kind: 'numeric',
    qFa: 'همان تیر مستطیلی ($b = 100\\text{ mm}$, $h = 200\\text{ mm}$) تحت نیروی برشی عرضی $V = 80\\text{ kN}$ قرار دارد. بیشینه تنش برشی عرضی روی تار خنثی ($\\tau_{\\max}$) چقدر است؟ (بر حسب $\\text{MPa}$)',
    qEn: 'The same rectangular beam ($b = 100\\text{ mm}$, $h = 200\\text{ mm}$) carries transverse shear $V = 80\\text{ kN}$. Find peak transverse shear stress $\\tau_{\\max}$ at the Neutral Axis in MPa.',
    correctValue: 6,
    tolerance: 0.2,
    unit: 'MPa',
    formulaTex: '\\tau_{\\max} = \\dfrac{3 V}{2 A} = \\dfrac{1.5 \\times 80000}{100 \\times 200} = 6\\text{ MPa}',
    explainFa: 'برای مقطع مستطیلی بیشینه تنش برشی عرضی روی تار خنثی دقیقاً $1.5$ برابر تنش برشی متوسط $V/A$ است.',
    explainEn: 'For rectangular cross-sections, peak transverse shear at N.A. equals $1.5\\,(V/A) = 6\\text{ MPa}$.',
  },

  // ---------------- CHAPTER 10 & 11: DEFLECTIONS & INDETERMINATE ----------------
  {
    id: 'ex_10_1',
    chId: 'ch10',
    level: 3,
    kind: 'mcq',
    qFa: 'نسبت بیشینه خیز تیر طره‌ای با بار متمرکز $P$ در انتهای آزاد به بیشینه خیز تیر دوسر ساده با همان طول $L$ و بار $P$ در وسط دهانه کدام است؟',
    qEn: 'What is the ratio of maximum deflection of a tip-loaded cantilever to a midspan-loaded simply supported beam (same $P, L, E, I$)?',
    options: [
      { fa: '۱۶ برابر ($\\dfrac{PL^3}{3EI}$ در برابر $\\dfrac{PL^3}{48EI}$)', en: '16 times ($\\dfrac{PL^3}{3EI}$ vs $\\dfrac{PL^3}{48EI}$)' },
      { fa: '۸ برابر', en: '8 times' },
      { fa: '۴ برابر', en: '4 times' },
    ],
    answerIdx: 0,
    formulaTex: '\\dfrac{v_{\\text{cant}}}{v_{\\text{simple}}} = \\dfrac{PL^3/(3EI)}{PL^3/(48EI)} = \\dfrac{48}{3} = 16',
    explainFa: 'با دو سر تکیه‌گاه در برابر یک سر آزاد، سختی خیز تیر دوسر ساده ۱۶ برابر بیشتر است.',
    explainEn: 'Dividing $1/3$ by $1/48$ yields a deflection factor of 16.',
  },
  {
    id: 'ex_11_1',
    chId: 'ch11',
    level: 3,
    kind: 'mcq',
    qFa: 'در یک تیر یک‌سر گیردار و یک‌سر غلتکی (Propped Cantilever) به طول $L$ با بار گسترده یکنواخت $w$، عکس‌العمل تکیه‌گاه غلتکی انتهایی ($R_B$) چقدر است؟',
    qEn: 'For a uniformly loaded propped cantilever of length $L$ under load $w$, what is the roller reaction $R_B$?',
    options: [
      { fa: '$R_B = \\dfrac{3}{8} w L$', en: '$R_B = \\dfrac{3}{8} w L$' },
      { fa: '$R_B = \\dfrac{1}{2} w L$', en: '$R_B = \\dfrac{1}{2} w L$' },
      { fa: '$R_B = \\dfrac{5}{8} w L$', en: '$R_B = \\dfrac{5}{8} w L$' },
    ],
    answerIdx: 0,
    formulaTex: '\\dfrac{w L^4}{8 E I} = \\dfrac{R_B L^3}{3 E I} \\Rightarrow R_B = \\dfrac{3}{8} w L',
    explainFa: 'با هم‌ارز قرار دادن خیز رو به پایین بار گسترده $wL^4/8EI$ با خیز رو به بالای $R_B L^3/3EI$، مقدار $R_B = \\frac{3}{8}wL$ به دست می‌آید.',
    explainEn: 'Superposition compatibility gives $wL^4/(8EI) = R_B L^3/(3EI) \\Rightarrow R_B = \\frac{3}{8}wL$.',
  },

  // ---------------- CHAPTER 12 & 13: TRANSFORMATIONS & MOHR ----------------
  {
    id: 'ex_12_1',
    chId: 'ch12',
    level: 2,
    kind: 'numeric',
    qFa: 'برای یک المان تنش صفحه‌ای با $\\sigma_x = +90\\text{ MPa}$، $\\sigma_y = +10\\text{ MPa}$ و $\\tau_{xy} = +30\\text{ MPa}$، تنش اصلی ماکزیمم ($\\sigma_1$) را بر حسب $\\text{MPa}$ بیابید.',
    qEn: 'Given plane stress state $\\sigma_x = +90\\text{ MPa}$, $\\sigma_y = +10\\text{ MPa}$, $\\tau_{xy} = +30\\text{ MPa}$, find maximum principal stress $\\sigma_1$ in MPa.',
    correctValue: 100,
    tolerance: 2,
    unit: 'MPa',
    formulaTex: '\\sigma_1 = \\dfrac{90+10}{2} + \\sqrt{\\left(\\dfrac{90-10}{2}\\right)^2 + 30^2} = 50 + 50 = 100\\text{ MPa}',
    explainFa: 'مرکز دایره مور $C = 50\\text{ MPa}$ و شعاع $R = \\sqrt{40^2 + 30^2} = 50\\text{ MPa}$؛ بنابراین $\\sigma_1 = C + R = 100\\text{ MPa}$.',
    explainEn: 'Center $C = 50\\text{ MPa}$ and radius $R = \\sqrt{40^2 + 30^2} = 50\\text{ MPa}$, giving $\\sigma_1 = 100\\text{ MPa}$.',
  },
  {
    id: 'ex_13_1',
    chId: 'ch13',
    level: 3,
    kind: 'mcq',
    qFa: 'در یک گل‌سنگ کرنش (Strain Rosette) مستطیلی با کرنش‌های $\\varepsilon_a = 400\\,\\mu\\varepsilon$، $\\varepsilon_b = 300\\,\\mu\\varepsilon$ و $\\varepsilon_c = 200\\,\\mu\\varepsilon$، مقدار کرنش برشی $\\gamma_{xy}$ چقدر است؟',
    qEn: 'In a $0^\\circ$-$45^\\circ$-$90^\\circ$ rectangular strain rosette reading $\\varepsilon_a = 400\\,\\mu\\varepsilon$, $\\varepsilon_b = 300\\,\\mu\\varepsilon$, $\\varepsilon_c = 200\\,\\mu\\varepsilon$, what is $\\gamma_{xy}$?',
    options: [
      { fa: '$\\gamma_{xy} = 0\\,\\mu\\varepsilon$', en: '$\\gamma_{xy} = 0\\,\\mu\\varepsilon$' },
      { fa: '$\\gamma_{xy} = 300\\,\\mu\\varepsilon$', en: '$\\gamma_{xy} = 300\\,\\mu\\varepsilon$' },
      { fa: '$\\gamma_{xy} = -200\\,\\mu\\varepsilon$', en: '$\\gamma_{xy} = -200\\,\\mu\\varepsilon$' },
    ],
    answerIdx: 0,
    formulaTex: '\\gamma_{xy} = 2\\varepsilon_b - (\\varepsilon_a + \\varepsilon_c) = 2(300) - (400 + 200) = 0',
    explainFa: 'چون $\\varepsilon_b$ دقیقاً برابر میانگین $(\\varepsilon_a+\\varepsilon_c)/2$ است، کرنش برشی صفحه‌ای صفر می‌شود.',
    explainEn: 'Since $\\varepsilon_b$ equals the average of $\\varepsilon_a$ and $\\varepsilon_c$, $\\gamma_{xy} = 0$.',
  },

  // ---------------- CHAPTER 14 & 15: VESSELS & COMBINED LOADS ----------------
  {
    id: 'ex_14_1',
    chId: 'ch14',
    level: 2,
    kind: 'numeric',
    qFa: 'یک مخزن استوانه‌ای جدارنازک با شعاع داخلی $r = 500\\text{ mm}$ و ضخامت دیواره $t = 10\\text{ mm}$ تحت فشار داخلی $p = 2.4\\text{ MPa}$ است. تنش محیطی (Hoop Stress $\\sigma_1$) را بر حسب $\\text{MPa}$ محاسبه کنید.',
    qEn: 'A thin-walled cylindrical vessel ($r = 500\\text{ mm}$, $t = 10\\text{ mm}$) holds internal pressure $p = 2.4\\text{ MPa}$. Find hoop stress $\\sigma_{\\text{hoop}}$ in MPa.',
    correctValue: 120,
    tolerance: 2,
    unit: 'MPa',
    formulaTex: '\\sigma_{\\text{hoop}} = \\dfrac{p \\cdot r}{t} = \\dfrac{2.4 \\times 500}{10} = 120\\text{ MPa}',
    explainFa: 'در استوانه جدارنازک تنش محیطی دو برابر تنش محوری است: $\\sigma_{\\text{hoop}} = pr/t = 120\\text{ MPa}$.',
    explainEn: 'Circumferential hoop stress $\\sigma_{\\text{hoop}} = pr/t = (2.4)(500)/10 = 120\\text{ MPa}$.',
  },
  {
    id: 'ex_15_1',
    chId: 'ch15',
    level: 3,
    kind: 'numeric',
    qFa: 'یک شفت دایره‌ای تحت ترکیب کشش محوری ($\\sigma_{\\text{axial}} = +40\\text{ MPa}$)، خمش ($\\sigma_{\\text{bend}} = +80\\text{ MPa}$ در فیبر بحرانی K) و پیچش ($\\tau_{xy} = 50\\text{ MPa}$) است. بیشینه تنش اصلی ($\\sigma_1$) را در نقطه بحرانی K محاسبه کنید.',
    qEn: 'At critical point K on a shaft under combined axial tension ($+40\\text{ MPa}$), bending ($+80\\text{ MPa}$), and torsion ($\\tau_{xy} = 50\\text{ MPa}$), find principal stress $\\sigma_1$ in MPa.',
    correctValue: 138.1,
    tolerance: 2.5,
    unit: 'MPa',
    formulaTex: '\\sigma_x = 120 , \\sigma_1 = \\dfrac{120}{2} + \\sqrt{60^2 + 50^2} = 60 + 78.1 = 138.1\\text{ MPa}',
    explainFa: 'ابتدا $\\sigma_x = 40+80 = 120\\text{ MPa}$ و $\\sigma_y = 0$ برهم‌نهی می‌شوند؛ سپس از دایره مور $\\sigma_1 = 60 + \\sqrt{6100} = 138.1\\text{ MPa}$ به دست می‌آید.',
    explainEn: 'Superpose $\\sigma_x = 40 + 80 = 120\\text{ MPa}$, $\\sigma_y = 0$; then $\\sigma_1 = 60 + \\sqrt{60^2+50^2} = 138.1\\text{ MPa}$.',
  },

  // ---------------- CHAPTER 16: CENTROIDS & MOMENTS OF INERTIA ----------------
  {
    id: 'ex_16_1',
    chId: 'ch16',
    level: 1,
    kind: 'mcq',
    qFa: 'ممان اینرسی مرکزسطحی یک مثلث به قاعده $b$ و ارتفاع $h$ حول محور افقی گذرنده از مرکز سطح ($\\bar{I}_x$) کدام است؟',
    qEn: 'What is the centroidal moment of inertia $\\bar{I}_x$ of a triangle with base $b$ and height $h$?',
    options: [
      { fa: '$\\bar{I}_x = \\dfrac{b h^3}{36}$', en: '$\\bar{I}_x = \\dfrac{b h^3}{36}$' },
      { fa: '$\\bar{I}_x = \\dfrac{b h^3}{12}$', en: '$\\bar{I}_x = \\dfrac{b h^3}{12}$' },
      { fa: '$\\bar{I}_x = \\dfrac{b h^3}{3}$', en: '$\\bar{I}_x = \\dfrac{b h^3}{3}$' },
    ],
    answerIdx: 0,
    formulaTex: '\\bar{I}_x = \\dfrac{b h^3}{36} , I_{x,\\text{base}} = \\dfrac{b h^3}{12}',
    explainFa: 'حول محور مرکز سطح $\\frac{bh^3}{36}$ و حول قاعده مثلث $\\frac{bh^3}{12}$ است.',
    explainEn: 'Centroidal inertia is $bh^3/36$; transferring to the base adds $A(h/3)^2$ giving $bh^3/12$.',
  },
  {
    id: 'ex_16_2',
    chId: 'ch16',
    level: 2,
    kind: 'numeric',
    qFa: 'فاصله مرکز سطح یک نیم‌دایره توپر به شعاع $r = 100\\text{ mm}$ تا قطر صاف آن ($\\bar{y} = \\dfrac{4r}{3\\pi}$) چند میلی‌متر است؟',
    qEn: 'How far from the flat diameter is the centroid $\\bar{y}$ of a solid semicircle of radius $r = 100\\text{ mm}$?',
    correctValue: 42.44,
    tolerance: 1.0,
    unit: 'mm',
    formulaTex: '\\bar{y} = \\dfrac{4r}{3\\pi} = \\dfrac{400}{3\\pi} \\approx 42.44\\text{ mm}',
    explainFa: 'با جایگذاری $r=100\\text{ mm}$ در رابطه استاندارد $\\bar{y} = 4r/(3\\pi)$ عدد $42.44\\text{ mm}$ حاصل می‌شود.',
    explainEn: 'Substituting $r = 100\\text{ mm}$ into $4r/(3\\pi)$ gives $42.44\\text{ mm}$.',
  },
  {
    id: 'ex_16_3',
    chId: 'ch16',
    level: 3,
    kind: 'numeric',
    qFa: 'یک مستطیل به عرض $b = 60\\text{ mm}$ و ارتفاع $h = 30\\text{ mm}$ در فاصله عمودی $d_y = 50\\text{ mm}$ نسبت به محور خنثی مقطع مرکب قرار دارد. سهم ممان اینرسی کل این مستطیل ($I_x = \\bar{I}_x + A d_y^2$) را بر حسب $10^6\\text{ mm}^4$ محاسبه کنید.',
    qEn: 'A $60\\text{ mm} \\times 30\\text{ mm}$ flange rectangle has centroidal offset $d_y = 50\\text{ mm}$ from the composite N.A. Compute its total $I_x = \\bar{I}_x + A d_y^2$ in $10^6\\text{ mm}^4$.',
    correctValue: 4.635,
    tolerance: 0.15,
    unit: '×10⁶ mm⁴',
    formulaTex: 'I_x = \\dfrac{60\\times 30^3}{12} + (60\\times 30)\\times 50^2 = 0.135\\times 10^6 + 4.50\\times 10^6 = 4.635\\times 10^6\\text{ mm}^4',
    explainFa: 'ممان محلی $0.135\\times 10^6$ به علاوه ترم انتقال $Ad_y^2 = 1800 \\times 2500 = 4.5\\times 10^6$ برابر $4.635\\times 10^6\\text{ mm}^4$ می‌شود.',
    explainEn: 'Local $\\bar{I}_x = 0.135\\times 10^6\\text{ mm}^4$ plus Steiner transfer $A d_y^2 = 4.50\\times 10^6\\text{ mm}^4$ equals $4.635\\times 10^6\\text{ mm}^4$.',
  },
];
