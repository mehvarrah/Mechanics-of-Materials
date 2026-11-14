import { DiagramType } from './module_specs';

export type SolvedCategory = 'stress' | 'strain' | 'torsion' | 'bending' | 'composite_bending';

export interface SolvedParamDef {
  key: string;
  sym: string;
  labelFa: string;
  labelEn: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultVal: number;
}

export interface SolvedStep {
  titleFa: string;
  titleEn: string;
  eq: string;
}

export interface SolvedOutput {
  answerValue: number;
  answerSym: string;
  answerUnit: string;
  answerLabelFa: string;
  answerLabelEn: string;
  steps: SolvedStep[];
}

export interface SolvedProblemItem {
  id: string;
  category: SolvedCategory;
  chapterLink: string;
  diagram: DiagramType;
  modKey: string;
  titleFa: string;
  titleEn: string;
  statementFa: string;
  statementEn: string;
  params: SolvedParamDef[];
  solve: (p: Record<string, number>) => SolvedOutput;
}

const f2 = (n: number) => (Math.abs(n) >= 1000 || (Math.abs(n) > 0 && Math.abs(n) < 0.01) ? n.toExponential(2) : Number(n.toFixed(2)).toString());
const f3 = (n: number) => Number(n.toFixed(3)).toString();

export const SOLVED_CATEGORIES: { id: 'all' | SolvedCategory; fa: string; en: string }[] = [
  { id: 'all', fa: 'همه مسائل', en: 'All Problems' },
  { id: 'stress', fa: '۱. تنش (Stress)', en: '1. Stress (1.1–1.8)' },
  { id: 'strain', fa: '۲. کرنش و حرارتی (Strain)', en: '2. Strain (2.1–2.10)' },
  { id: 'torsion', fa: '۳. پیچش (Torsion)', en: '3. Torsion (3.1–3.8)' },
  { id: 'bending', fa: '۴. خمش خالص (Bending)', en: '4. Pure Bending (4.1–4.5)' },
  { id: 'composite_bending', fa: '۵. خمش مرکب و بتن مسلح', en: '5. Composite Bending (5.1–5.3)' },
];

export const SOLVED_PROBLEMS_BANK: SolvedProblemItem[] = [
  // =========================================================================
  // SECTION 1: STRESS (1.1 - 1.8)
  // =========================================================================
  {
    id: '1.1',
    category: 'stress',
    chapterLink: 'ch01',
    diagram: 'axial_bar',
    modKey: 'ch01/m01_01',
    titleFa: '۱.۱: تنش نرمال در عضو مستطیلی تحت کشش',
    titleEn: '1.1: Normal Stress in Rectangular Member Under Tension',
    statementFa: 'یک میله فولادی با مقطع مستطیلی به عرض $b$ و ارتفاع $h$ تحت نیروی کششی محوری $P$ قرار دارد. تنش نرمال متوسط در عضو را محاسبه کنید.',
    statementEn: 'A steel bar with rectangular cross-section of width $b$ and height $h$ carries an axial tensile load $P$. Determine the average normal stress in the member.',
    params: [
      { key: 'P', sym: 'P', labelFa: 'نیروی کششی P', labelEn: 'Tensile Load P', unit: 'kN', min: 10, max: 200, step: 5, defaultVal: 60 },
      { key: 'b', sym: 'b', labelFa: 'عرض مقطع b', labelEn: 'Width b', unit: 'mm', min: 15, max: 100, step: 5, defaultVal: 40 },
      { key: 'h', sym: 'h', labelFa: 'ارتفاع مقطع h', labelEn: 'Height h', unit: 'mm', min: 10, max: 80, step: 5, defaultVal: 20 },
    ],
    solve: (p) => {
      const A = p.b * p.h;
      const sigma = (p.P * 1000) / A;
      return {
        answerValue: sigma,
        answerSym: '\\sigma',
        answerUnit: 'MPa',
        answerLabelFa: 'تنش نرمال متوسط (σ)',
        answerLabelEn: 'Average Normal Stress (σ)',
        steps: [
          { titleFa: 'گام ۱: محاسبه مساحت سطح مقطع', titleEn: 'Step 1: Cross-Sectional Area', eq: `A = b \\cdot h = ${p.b} \\times ${p.h} = ${A}\\text{ mm}^2` },
          { titleFa: 'گام ۲: تبدیل واحد و محاسبه تنش نرمال', titleEn: 'Step 2: Average Normal Stress', eq: `\\sigma = \\frac{P}{A} = \\frac{${p.P}\\times 10^3\\text{ N}}{${A}\\text{ mm}^2} = ${f2(sigma)}\\text{ MPa}` },
        ],
      };
    },
  },
  {
    id: '1.2',
    category: 'stress',
    chapterLink: 'ch01',
    diagram: 'axial_bar',
    modKey: 'ch01/m01_02',
    titleFa: '۱.۲: تنش نرمال در عضو دایره‌ای توخالی (لوله)',
    titleEn: '1.2: Normal Stress in Hollow Circular Member in Tension',
    statementFa: 'یک لوله استوانه‌ای توخالی با قطر خارجی $d_o$ و قطر داخلی $d_i$ تحت کشش محوری $P$ است. تنش نرمال در دیواره لوله را بیابید.',
    statementEn: 'Determine the normal stress in a hollow circular member of outer diameter $d_o$ and inner diameter $d_i$ subjected to tensile force $P$.',
    params: [
      { key: 'P', sym: 'P', labelFa: 'نیروی کششی P', labelEn: 'Tensile Load P', unit: 'kN', min: 20, max: 250, step: 5, defaultVal: 95 },
      { key: 'do', sym: 'd_o', labelFa: 'قطر خارجی', labelEn: 'Outer Dia.', unit: 'mm', min: 30, max: 120, step: 2, defaultVal: 60 },
      { key: 'di', sym: 'd_i', labelFa: 'قطر داخلی', labelEn: 'Inner Dia.', unit: 'mm', min: 10, max: 80, step: 2, defaultVal: 40 },
    ],
    solve: (p) => {
      const safeDi = Math.min(p.di, p.do - 4);
      const A = (Math.PI / 4) * (p.do * p.do - safeDi * safeDi);
      const sigma = (p.P * 1000) / A;
      return {
        answerValue: sigma,
        answerSym: '\\sigma',
        answerUnit: 'MPa',
        answerLabelFa: 'تنش نرمال دیواره لوله (σ)',
        answerLabelEn: 'Hollow Tube Normal Stress (σ)',
        steps: [
          { titleFa: 'گام ۱: مساحت حلقوی مقطع', titleEn: 'Step 1: Annular Area', eq: `A = \\frac{\\pi}{4}(d_o^2 - d_i^2) = \\frac{\\pi}{4}(${p.do}^2 - ${safeDi}^2) = ${f2(A)}\\text{ mm}^2` },
          { titleFa: 'گام ۲: تنش نرمال کششی', titleEn: 'Step 2: Normal Stress', eq: `\\sigma = \\frac{P}{A} = \\frac{${p.P}\\times 10^3}{${f2(A)}} = ${f2(sigma)}\\text{ MPa}` },
        ],
      };
    },
  },
  {
    id: '1.3',
    category: 'stress',
    chapterLink: 'ch01',
    diagram: 'compound_axial',
    modKey: 'ch05/m05_01',
    titleFa: '۱.۳: تنش نرمال در نواحی عضو پله‌ای با مقطع متغیر',
    titleEn: '1.3: Normal Stress per Region in Stepped Cross-Section Bar',
    statementFa: 'عضو پله‌ای زیر با مساحت ناحیه ۱ برابر $A_1$ و مساحت ناحیه ۲ برابر $A_2$ تحت نیروی انتهایی $P_1$ و بار میانی $P_2$ است. بیشینه تنش نرمال عضو را بیابید.',
    statementEn: 'This member of varying cross-sectional area ($A_1, A_2$) is under end tension $P_1$ and intermediate collar load $P_2$. Determine the stress in each region and peak normal stress.',
    params: [
      { key: 'P1', sym: 'P_1', labelFa: 'بار انتهایی P₁', labelEn: 'End Load P₁', unit: 'kN', min: 10, max: 120, step: 5, defaultVal: 30 },
      { key: 'P2', sym: 'P_2', labelFa: 'بار طوقه میانی P₂', labelEn: 'Collar Load P₂', unit: 'kN', min: 10, max: 150, step: 5, defaultVal: 50 },
      { key: 'A1', sym: 'A_1', labelFa: 'مساحت ناحیه ۱', labelEn: 'Area A₁', unit: 'mm²', min: 200, max: 2000, step: 50, defaultVal: 600 },
      { key: 'A2', sym: 'A_2', labelFa: 'مساحت ناحیه ۲', labelEn: 'Area A₂', unit: 'mm²', min: 400, max: 3000, step: 50, defaultVal: 1200 },
    ],
    solve: (p) => {
      const N1 = p.P1;
      const N2 = p.P1 + p.P2;
      const s1 = (N1 * 1000) / p.A1;
      const s2 = (N2 * 1000) / p.A2;
      const smax = Math.max(s1, s2);
      return {
        answerValue: smax,
        answerSym: '\\sigma_{\\max}',
        answerUnit: 'MPa',
        answerLabelFa: 'بیشینه تنش نرمال (σ_max)',
        answerLabelEn: 'Maximum Normal Stress',
        steps: [
          { titleFa: 'گام ۱: نیروی داخلی در دو ناحیه', titleEn: 'Step 1: Internal Axial Forces', eq: `N_1 = P_1 = ${N1}\\text{ kN}, \\quad N_2 = P_1 + P_2 = ${N2}\\text{ kN}` },
          { titleFa: 'گام ۲: تنش در ناحیه ۱ و ۲', titleEn: 'Step 2: Stresses in Regions 1 & 2', eq: `\\sigma_1 = \\frac{${N1}\\times 10^3}{${p.A1}} = ${f2(s1)}\\text{ MPa}, \\quad \\sigma_2 = \\frac{${N2}\\times 10^3}{${p.A2}} = ${f2(s2)}\\text{ MPa}` },
          { titleFa: 'گام ۳: تنش بحرانی ماکزیمم', titleEn: 'Step 3: Peak Region Stress', eq: `\\sigma_{\\max} = \\max(\\sigma_1, \\sigma_2) = ${f2(smax)}\\text{ MPa}` },
        ],
      };
    },
  },
  {
    id: '1.4',
    category: 'stress',
    chapterLink: 'ch01',
    diagram: 'pin_clevis',
    modKey: 'ch01/m01_05',
    titleFa: '۱.۴: تنش برشی متوسط در پیچ اتصال (برش ساده)',
    titleEn: '1.4: Average Shearing Stress in Single-Shear Bolt',
    statementFa: 'پیچی به قطر $d$ از سوراخ دو ورق عبور کرده و تحت دو نیروی هم‌اندازه و مخالف $P$ قرار دارد. تنش برشی متوسط در پیچ را محاسبه کنید.',
    statementEn: 'A bolt of diameter $d$ passes through two plates subjected to equal and opposite forces $P$. Determine the average shearing stress in the bolt.',
    params: [
      { key: 'P', sym: 'P', labelFa: 'نیروی اعمالی P', labelEn: 'Applied Force P', unit: 'kN', min: 5, max: 120, step: 2.5, defaultVal: 25 },
      { key: 'd', sym: 'd', labelFa: 'قطر پیچ d', labelEn: 'Bolt Dia. d', unit: 'mm', min: 8, max: 40, step: 2, defaultVal: 16 },
    ],
    solve: (p) => {
      const A = (Math.PI / 4) * p.d * p.d;
      const tau = (p.P * 1000) / A;
      return {
        answerValue: tau,
        answerSym: '\\tau_{\\text{avg}}',
        answerUnit: 'MPa',
        answerLabelFa: 'تنش برشی متوسط پیچ (τ_avg)',
        answerLabelEn: 'Single Shear Stress (τ_avg)',
        steps: [
          { titleFa: 'گام ۱: مساحت یک صفحه برشی پیچ', titleEn: 'Step 1: Bolt Cross-Section Area', eq: `A_v = \\frac{\\pi d^2}{4} = \\frac{\\pi (${p.d})^2}{4} = ${f2(A)}\\text{ mm}^2` },
          { titleFa: 'گام ۲: تنش برشی ساده', titleEn: 'Step 2: Average Single Shear Stress', eq: `\\tau_{\\text{avg}} = \\frac{V}{A_v} = \\frac{${p.P}\\times 10^3}{${f2(A)}} = ${f2(tau)}\\text{ MPa}` },
        ],
      };
    },
  },
  {
    id: '1.5',
    category: 'stress',
    chapterLink: 'ch01',
    diagram: 'double_shear',
    modKey: 'ch01/m01_06',
    titleFa: '۱.۵: تنش برشی متوسط در اتصال پینی دوشاخه (برش مضاعف)',
    titleEn: '1.5: Double Shear Average Shearing Stress in Pin Connection',
    statementFa: 'اتصال پینی چنگکی نشان‌داده‌شده، برش مضاعف در پین به قطر $d$ ایجاد کرده و بار $P$ بین دو صفحه برشی تقسیم می‌شود. تنش برشی متوسط پین را محاسبه کنید.',
    statementEn: 'The clevis pin connection creates double shear in the pin of diameter $d$ under force $P$. Determine the average shearing stress in the pin.',
    params: [
      { key: 'P', sym: 'P', labelFa: 'نیروی کل P', labelEn: 'Total Force P', unit: 'kN', min: 10, max: 180, step: 5, defaultVal: 48 },
      { key: 'd', sym: 'd', labelFa: 'قطر پین d', labelEn: 'Pin Dia. d', unit: 'mm', min: 10, max: 45, step: 2, defaultVal: 18 },
    ],
    solve: (p) => {
      const Apin = (Math.PI / 4) * p.d * p.d;
      const V = p.P / 2;
      const tau = (p.P * 1000) / (2 * Apin);
      return {
        answerValue: tau,
        answerSym: '\\tau_{\\text{avg}}',
        answerUnit: 'MPa',
        answerLabelFa: 'تنش برش مضاعف پین',
        answerLabelEn: 'Double Shear Stress',
        steps: [
          { titleFa: 'گام ۱: نیروی برشی روی هر صفحه', titleEn: 'Step 1: Shear Force per Plane', eq: `V = \\frac{P}{2} = \\frac{${p.P}}{2} = ${f2(V)}\\text{ kN}` },
          { titleFa: 'گام ۲: مساحت دو سطح مقطع فعال', titleEn: 'Step 2: Double Shear Area', eq: `A_{v,\\text{total}} = 2\\cdot \\frac{\\pi (${p.d})^2}{4} = ${f2(2 * Apin)}\\text{ mm}^2` },
          { titleFa: 'گام ۳: تنش برشی متوسط', titleEn: 'Step 3: Average Shear Stress', eq: `\\tau_{\\text{avg}} = \\frac{P}{2 A_{\\text{pin}}} = ${f2(tau)}\\text{ MPa}` },
        ],
      };
    },
  },
  {
    id: '1.6',
    category: 'stress',
    chapterLink: 'ch01',
    diagram: 'bolted_flange',
    modKey: 'ch01/m01_07',
    titleFa: '۱.۶: تنش تکیه‌گاهی (لهیدگی) بلوک تحت بار ۱۴ کیلونیوتن',
    titleEn: '1.6: Bearing Stress on Block Under 14 kN Rod Load',
    statementFa: 'نیروی محوری $P = 14\\text{ kN}$ به میله استوانه‌ای که از ورق/بلوکی به ضخامت $t$ عبور کرده اعمال می‌شود. تنش لهیدگی (اتکایی) روی بلوک را محاسبه کنید.',
    statementEn: 'A load $P = 14\\text{ kN}$ is applied to the rod bearing against a block of thickness $t$ (projected width $d$). Determine the bearing stress on the block.',
    params: [
      { key: 'P', sym: 'P', labelFa: 'نیروی اعمالی P', labelEn: 'Applied Load P', unit: 'kN', min: 5, max: 60, step: 1, defaultVal: 14 },
      { key: 'd', sym: 'd', labelFa: 'قطر میله / پین d', labelEn: 'Pin Dia. d', unit: 'mm', min: 8, max: 40, step: 2, defaultVal: 20 },
      { key: 't', sym: 't', labelFa: 'ضخامت بلوک t', labelEn: 'Block Thick. t', unit: 'mm', min: 6, max: 30, step: 2, defaultVal: 12 },
    ],
    solve: (p) => {
      const Ab = p.d * p.t;
      const sigB = (p.P * 1000) / Ab;
      return {
        answerValue: sigB,
        answerSym: '\\sigma_b',
        answerUnit: 'MPa',
        answerLabelFa: 'تنش لهیدگی (σ_b)',
        answerLabelEn: 'Bearing Stress (σ_b)',
        steps: [
          { titleFa: 'گام ۱: مساحت تصویرشده تکیه‌گاه', titleEn: 'Step 1: Projected Bearing Area', eq: `A_b = d \\cdot t = ${p.d} \\times ${p.t} = ${Ab}\\text{ mm}^2` },
          { titleFa: 'گام ۲: محاسبه تنش تکیه‌گاهی', titleEn: 'Step 2: Bearing Stress', eq: `\\sigma_b = \\frac{P}{A_b} = \\frac{${p.P}\\times 10^3}{${Ab}} = ${f2(sigB)}\\text{ MPa}` },
        ],
      };
    },
  },
  {
    id: '1.7',
    category: 'stress',
    chapterLink: 'ch04',
    diagram: 'pin_clevis',
    modKey: 'ch04/m04_01',
    titleFa: '۱.۷: بیشینه بار مجاز در اتصال برش ساده',
    titleEn: '1.7: Maximum Allowable Load in Single Shear Rod',
    statementFa: 'میله/پین با قطر $d$ در برش ساده قرار دارد. اگر تنش برشی مجاز ماده برابر $\\tau_{\\text{allow}}$ باشد، بیشینه بار مجاز $P_{\\text{allow}}$ را بیابید.',
    statementEn: 'A pin rod of diameter $d$ is in single shear with allowable shear stress $\\tau_{\\text{allow}}$. Determine the maximum allowable load $P_{\\text{allow}}$.',
    params: [
      { key: 'd', sym: 'd', labelFa: 'قطر پین d', labelEn: 'Rod Dia. d', unit: 'mm', min: 10, max: 40, step: 2, defaultVal: 16 },
      { key: 'tauAll', sym: '\\tau_{\\text{allow}}', labelFa: 'برش مجاز', labelEn: 'Allow. Shear', unit: 'MPa', min: 30, max: 160, step: 5, defaultVal: 75 },
    ],
    solve: (p) => {
      const A = (Math.PI / 4) * p.d * p.d;
      const Pallow = (p.tauAll * A) / 1000;
      return {
        answerValue: Pallow,
        answerSym: 'P_{\\text{allow}}',
        answerUnit: 'kN',
        answerLabelFa: 'بیشینه بار مجاز (P_allow)',
        answerLabelEn: 'Max Allowable Load',
        steps: [
          { titleFa: 'گام ۱: مساحت برش ساده', titleEn: 'Step 1: Single Shear Area', eq: `A_v = \\frac{\\pi d^2}{4} = \\frac{\\pi (${p.d})^2}{4} = ${f2(A)}\\text{ mm}^2` },
          { titleFa: 'گام ۲: بیشینه نیروی مجاز', titleEn: 'Step 2: Allowable Force', eq: `P_{\\text{allow}} = \\tau_{\\text{allow}} \\cdot A_v = ${p.tauAll} \\times ${f2(A)} = ${f2(Pallow)}\\text{ kN}` },
        ],
      };
    },
  },
  {
    id: '1.8',
    category: 'stress',
    chapterLink: 'ch04',
    diagram: 'bolted_flange',
    modKey: 'ch04/m04_02',
    titleFa: '۱.۸: بیشینه بار مجاز اتصال چسب اپوکسی با ضریب اطمینان ۳.۳',
    titleEn: '1.8: Epoxy Lap Joint Allowable Load (Factor of Safety = 3.3)',
    statementFa: 'دو عضو آلومینیومی در سطح همپوشانی به عرض $b$ و طول $L_{\\text{ov}}$ با چسب اپوکسی به مقاومت برشی نهایی $\\tau_u$ متصل شده‌اند. بیشینه بار مجاز را با ضریب اطمینان $FS = 3.3$ بیابید.',
    statementEn: 'Aluminum members are joined with epoxy over an overlapping surface ($b \\times L_{\\text{ov}}$) having ultimate shear strength $\\tau_u$. Find the max allowable load with $FS = 3.3$.',
    params: [
      { key: 'b', sym: 'b', labelFa: 'عرض همپوشانی b', labelEn: 'Width b', unit: 'mm', min: 20, max: 120, step: 5, defaultVal: 50 },
      { key: 'Lov', sym: 'L_{\\text{ov}}', labelFa: 'طول همپوشانی', labelEn: 'Overlap L', unit: 'mm', min: 20, max: 150, step: 5, defaultVal: 80 },
      { key: 'tauU', sym: '\\tau_u', labelFa: 'برش نهایی چسب', labelEn: 'Ult. Shear', unit: 'MPa', min: 10, max: 60, step: 2, defaultVal: 26.4 },
      { key: 'FS', sym: 'FS', labelFa: 'ضریب اطمینان', labelEn: 'Factor FS', unit: '-', min: 1.5, max: 5, step: 0.1, defaultVal: 3.3 },
    ],
    solve: (p) => {
      const tauAll = p.tauU / p.FS;
      const As = p.b * p.Lov;
      const Pallow = (tauAll * As) / 1000;
      return {
        answerValue: Pallow,
        answerSym: 'P_{\\text{allow}}',
        answerUnit: 'kN',
        answerLabelFa: 'بار مجاز اتصال چسبی',
        answerLabelEn: 'Allowable Joint Load',
        steps: [
          { titleFa: 'گام ۱: تنش برشی مجاز با اعمال ضریب اطمینان', titleEn: 'Step 1: Allowable Shear Stress', eq: `\\tau_{\\text{allow}} = \\frac{\\tau_u}{FS} = \\frac{${p.tauU}}{${p.FS}} = ${f2(tauAll)}\\text{ MPa}` },
          { titleFa: 'گام ۲: مساحت برشی همپوشانی', titleEn: 'Step 2: Bonded Lap Area', eq: `A_s = b \\cdot L_{\\text{ov}} = ${p.b} \\times ${p.Lov} = ${As}\\text{ mm}^2` },
          { titleFa: 'گام ۳: بیشینه بار مجاز', titleEn: 'Step 3: Maximum Allowable Load', eq: `P_{\\text{allow}} = \\tau_{\\text{allow}} \\cdot A_s = ${f2(Pallow)}\\text{ kN}` },
        ],
      };
    },
  },

  // =========================================================================
  // SECTION 2: STRAIN (2.1 - 2.10)
  // =========================================================================
  {
    id: '2.1',
    category: 'strain',
    chapterLink: 'ch05',
    diagram: 'axial_bar',
    modKey: 'ch02/m02_01',
    titleFa: '۲.۱: تغییر مکان انتهای آزاد و کرنش میله آلومینیومی',
    titleEn: '2.1: Free-End Displacement & Strain of Fixed Aluminum Rod',
    statementFa: 'یک میله آلومینیومی ($E = 70\\text{ GPa}$) به طول $L$ و سطح مقطع $A$ از یک سر به دیوار صلب گیردار بوده و تحت بار کششی $P$ است. تغییرمکان انتهای آزاد و کرنش محوری را بیابید.',
    statementEn: 'An aluminum rod ($E = 70\\text{ GPa}$) of length $L$ and area $A$ is fixed to a wall and loaded by $P$. Determine the free-end displacement $\\delta$ and normal strain $\\varepsilon$.',
    params: [
      { key: 'P', sym: 'P', labelFa: 'بار محوری P', labelEn: 'Axial Load P', unit: 'kN', min: 10, max: 150, step: 5, defaultVal: 45 },
      { key: 'L', sym: 'L', labelFa: 'طول میله L', labelEn: 'Length L', unit: 'm', min: 0.5, max: 4.0, step: 0.25, defaultVal: 2.0 },
      { key: 'A', sym: 'A', labelFa: 'مساحت مقطع A', labelEn: 'Area A', unit: 'mm²', min: 200, max: 2000, step: 50, defaultVal: 600 },
    ],
    solve: (p) => {
      const E = 70; // GPa = kN/mm2
      const Lmm = p.L * 1000;
      const delta = (p.P * Lmm) / (E * p.A);
      const epsMicro = (delta / Lmm) * 1e6;
      return {
        answerValue: delta,
        answerSym: '\\delta',
        answerUnit: 'mm',
        answerLabelFa: 'تغییرمکان انتهای آزاد (δ)',
        answerLabelEn: 'Free-End Displacement (δ)',
        steps: [
          { titleFa: 'گام ۱: تغییرطول محوری الاستیک', titleEn: 'Step 1: Axial Displacement', eq: `\\delta = \\frac{PL}{EA} = \\frac{${p.P}\\text{ kN} \\times ${Lmm}\\text{ mm}}{70\\text{ kN/mm}^2 \\times ${p.A}\\text{ mm}^2} = ${f3(delta)}\\text{ mm}` },
          { titleFa: 'گام ۲: کرنش نرمال عضو', titleEn: 'Step 2: Normal Strain', eq: `\\varepsilon = \\frac{\\delta}{L} = \\frac{${f3(delta)}}{${Lmm}} = ${Math.round(epsMicro)}\\,\\mu\\varepsilon` },
        ],
      };
    },
  },
  {
    id: '2.2',
    category: 'strain',
    chapterLink: 'ch05',
    diagram: 'compound_axial',
    modKey: 'ch05/m05_02',
    titleFa: '۲.۲: جابجایی انتهای عضو فولادی پله‌ای با مقطع متغیر',
    titleEn: '2.2: Displacement of Stepped Steel Member with Varying Area',
    statementFa: 'یک عضو فولادی ($E = 200\\text{ GPa}$) شامل دو بخش متوالی ($L_1, A_1$ و $L_2, A_2$) به دیوار متصل بوده و نیروی کششی $P$ به انتهای آزاد آن وارد می‌شود. جابجایی کل را محاسبه کنید.',
    statementEn: 'A steel member ($E = 200\\text{ GPa}$) with two segments ($L_1, A_1$ and $L_2, A_2$) is fixed to a wall and carries end load $P$. Find total free-end displacement.',
    params: [
      { key: 'P', sym: 'P', labelFa: 'بار انتهایی P', labelEn: 'Load P', unit: 'kN', min: 15, max: 200, step: 5, defaultVal: 80 },
      { key: 'L1', sym: 'L_1', labelFa: 'طول بخش ۱', labelEn: 'Length L₁', unit: 'm', min: 0.5, max: 3.0, step: 0.25, defaultVal: 1.5 },
      { key: 'A1', sym: 'A_1', labelFa: 'مساحت بخش ۱', labelEn: 'Area A₁', unit: 'mm²', min: 400, max: 2400, step: 100, defaultVal: 1200 },
      { key: 'A2', sym: 'A_2', labelFa: 'مساحت بخش ۲', labelEn: 'Area A₂', unit: 'mm²', min: 200, max: 1600, step: 50, defaultVal: 500 },
    ],
    solve: (p) => {
      const E = 200;
      const L2 = 1.2;
      const d1 = (p.P * p.L1 * 1000) / (E * p.A1);
      const d2 = (p.P * L2 * 1000) / (E * p.A2);
      const dtot = d1 + d2;
      return {
        answerValue: dtot,
        answerSym: '\\delta_{\\text{total}}',
        answerUnit: 'mm',
        answerLabelFa: 'جابجایی کل انتهای آزاد',
        answerLabelEn: 'Total Free-End Displacement',
        steps: [
          { titleFa: 'گام ۱: تغییرطول هر بخش ($L_2=1.2\\text{ m}$)', titleEn: 'Step 1: Segment Elongations ($L_2=1.2\\text{ m}$)', eq: `\\delta_1 = \\frac{${p.P}(${p.L1 * 1000})}{200(${p.A1})} = ${f3(d1)}\\text{ mm}, \\quad \\delta_2 = \\frac{${p.P}(1200)}{200(${p.A2})} = ${f3(d2)}\\text{ mm}` },
          { titleFa: 'گام ۲: جمع جبری تغییرطول‌ها', titleEn: 'Step 2: Total Displacement', eq: `\\delta = \\delta_1 + \\delta_2 = ${f3(dtot)}\\text{ mm}` },
        ],
      };
    },
  },
  {
    id: '2.3',
    category: 'strain',
    chapterLink: 'ch05',
    diagram: 'rigid_bar_rods',
    modKey: 'ch05/m05_06',
    titleFa: '۲.۳: افزایش طول کابل فولادی ۶ میلی‌متری نگهدارنده تیر صلب',
    titleEn: '2.3: Elongation of 6mm Steel Cable Supporting Rigid Bar',
    statementFa: 'یک تیر صلب در یک سر مفصل شده و توسط کابل فولادی به قطر $d = 6\\text{ mm}$ ($E = 200\\text{ GPa}$, طول $L_c$) نگهداری می‌شود. با اعمال بار رو به پایین $P$ در انتهای تیر (نسبت بازو $x_P/x_c = 1.5$) افزایش طول کابل را بیابید.',
    statementEn: 'A rigid pinned bar is supported by a steel cable ($d = 6\\text{ mm}, E = 200\\text{ GPa}, L_c$) at arm $x_c$, carrying downward load $P$ at $x_P = 1.5 x_c$. Determine cable elongation.',
    params: [
      { key: 'P', sym: 'P', labelFa: 'بار عمودی P', labelEn: 'Downward Load P', unit: 'kN', min: 1, max: 12, step: 0.5, defaultVal: 3.5 },
      { key: 'Lc', sym: 'L_c', labelFa: 'طول کابل', labelEn: 'Cable Length', unit: 'm', min: 1.0, max: 5.0, step: 0.25, defaultVal: 2.5 },
      { key: 'dc', sym: 'd', labelFa: 'قطر کابل d', labelEn: 'Cable Dia. d', unit: 'mm', min: 4, max: 14, step: 1, defaultVal: 6 },
    ],
    solve: (p) => {
      const Tc = p.P * 1.5;
      const Ac = (Math.PI / 4) * p.dc * p.dc;
      const delta = (Tc * p.Lc * 1000) / (200 * Ac);
      return {
        answerValue: delta,
        answerSym: '\\delta_c',
        answerUnit: 'mm',
        answerLabelFa: 'افزایش طول کابل (δ_c)',
        answerLabelEn: 'Cable Elongation (δ_c)',
        steps: [
          { titleFa: 'گام ۱: نیروی کششی کابل از تعادل ممان', titleEn: 'Step 1: Cable Tension via ΣM_A = 0', eq: `T_c = P \\cdot \\frac{x_P}{x_c} = ${p.P} \\times 1.5 = ${f2(Tc)}\\text{ kN}` },
          { titleFa: 'گام ۲: مساحت مقطع کابل', titleEn: 'Step 2: Cable Area', eq: `A_c = \\frac{\\pi (${p.dc})^2}{4} = ${f2(Ac)}\\text{ mm}^2` },
          { titleFa: 'گام ۳: تغییرطول کابل', titleEn: 'Step 3: Elongation δ_c', eq: `\\delta_c = \\frac{T_c L_c}{E A_c} = \\frac{${f2(Tc)}\\times ${p.Lc * 1000}}{200 \\times ${f2(Ac)}} = ${f3(delta)}\\text{ mm}` },
        ],
      };
    },
  },
  {
    id: '2.4',
    category: 'strain',
    chapterLink: 'ch05',
    diagram: 'rigid_bar_rods',
    modKey: 'ch05/m05_07',
    titleFa: '۲.۴: افت نقطه‌ی E روی تیر صلب معلق به دو میله فولادی',
    titleEn: '2.4: Deflection of Point E on Rigid Bar Suspended by Two Steel Rods',
    statementFa: 'یک تیر صلب افقی به طول $3\\text{ m}$ توسط دو میله فولادی در نقاط $B$ ($x=0.8\\text{ m}$) و $D$ ($x=2.2\\text{ m}$) معلق بوده و بار $P$ در نقطه $E$ ($x=3.0\\text{ m}$) اعمال می‌شود ($E=200\\text{ GPa}, L_{\\text{rod}}=1.6\\text{ m}, A=300\\text{ mm}^2$). خیز نقطه $E$ را بیابید.',
    statementEn: 'A rigid horizontal bar ($3\\text{ m}$) is suspended by two steel rods at $B$ ($0.8\\text{ m}$) and $D$ ($2.2\\text{ m}$) with load $P$ at $E$ ($3.0\\text{ m}$). Find deflection $\\delta_E$.',
    params: [
      { key: 'P', sym: 'P', labelFa: 'بار انتهایی P', labelEn: 'Load P at E', unit: 'kN', min: 5, max: 50, step: 2.5, defaultVal: 18 },
      { key: 'A', sym: 'A', labelFa: 'مساحت هر میله', labelEn: 'Rod Area A', unit: 'mm²', min: 150, max: 800, step: 50, defaultVal: 300 },
    ],
    solve: (p) => {
      // Equilibrium about B (x=0.8) and D (x=2.2): span BD = 1.4, DE = 0.8
      const FD = (p.P * (3.0 - 0.8)) / (2.2 - 0.8);
      const FB = p.P - FD; // negative = compression or uplift if pinned? Take abs/signed
      const Lrod = 1600;
      const dB = (FB * Lrod) / (200 * p.A);
      const dD = (FD * Lrod) / (200 * p.A);
      const dE = dB + ((3.0 - 0.8) / (2.2 - 0.8)) * (dD - dB);
      return {
        answerValue: dE,
        answerSym: '\\delta_E',
        answerUnit: 'mm',
        answerLabelFa: 'تغییرمکان نقطه E (δ_E)',
        answerLabelEn: 'Deflection at Point E',
        steps: [
          { titleFa: 'گام ۱: نیروهای دو میله از تعادل', titleEn: 'Step 1: Rod Forces from Statics', eq: `F_D = ${f2(FD)}\\text{ kN}, \\quad F_B = ${f2(FB)}\\text{ kN}` },
          { titleFa: 'گام ۲: جابجایی گره‌های B و D', titleEn: 'Step 2: Displacements at B & D', eq: `\\delta_B = ${f3(dB)}\\text{ mm}, \\quad \\delta_D = ${f3(dD)}\\text{ mm}` },
          { titleFa: 'گام ۳: تشابه مثلث‌ها تا نقطه E', titleEn: 'Step 3: Linear Kinematics to E', eq: `\\delta_E = \\delta_B + \\frac{2.2}{1.4}(\\delta_D - \\delta_B) = ${f3(dE)}\\text{ mm}` },
        ],
      };
    },
  },
  {
    id: '2.5',
    category: 'strain',
    chapterLink: 'ch05',
    diagram: 'coaxial_axial',
    modKey: 'ch05/m05_03',
    titleFa: '۲.۵: جابجایی و تنش در عضو مرکب موازی با درپوش صلب (عرض ۱۰mm)',
    titleEn: '2.5: Composite Member Displacement & Stress (10mm Width)',
    statementFa: 'عضو مرکب شامل هسته فولادی ($E_1=200\\text{ GPa}$, ارتفاع $40\\text{ mm}$) و پوسته برنجی ($E_2=100\\text{ GPa}$, ارتفاع $40\\text{ mm}$) هر دو به عرض $10\\text{ mm}$ و طول $L$ تحت درپوش صلب و بار محوری $P$ هستند. تغییرطول کل را بیابید.',
    statementEn: 'A composite member with rigid end cap has steel core ($E_1=200\\text{ GPa}, h_1=40\\text{ mm}$) and brass strips ($E_2=100\\text{ GPa}, h_2=40\\text{ mm}$), width $w=10\\text{ mm}$, length $L$, under load $P$. Find $\\delta$ and stresses.',
    params: [
      { key: 'P', sym: 'P', labelFa: 'بار محوری P', labelEn: 'Axial Load P', unit: 'kN', min: 10, max: 160, step: 5, defaultVal: 60 },
      { key: 'L', sym: 'L', labelFa: 'طول عضو L', labelEn: 'Length L', unit: 'm', min: 0.4, max: 3.0, step: 0.2, defaultVal: 1.2 },
    ],
    solve: (p) => {
      const A1 = 40 * 10;
      const A2 = 40 * 10;
      const Lmm = p.L * 1000;
      const denom = 200 * A1 + 100 * A2;
      const delta = (p.P * Lmm) / denom;
      const sig1 = (200e3 * delta) / Lmm;
      const sig2 = (100e3 * delta) / Lmm;
      return {
        answerValue: delta,
        answerSym: '\\delta',
        answerUnit: 'mm',
        answerLabelFa: 'جابجایی مشترک درپوش صلب',
        answerLabelEn: 'Rigid Cap Displacement (δ)',
        steps: [
          { titleFa: 'گام ۱: سازگاری جابجایی و سختی هم‌ارز', titleEn: 'Step 1: Compatibility & Stiffness', eq: `\\delta = \\frac{P L}{E_1 A_1 + E_2 A_2} = \\frac{${p.P}\\times ${Lmm}}{200(${A1}) + 100(${A2})} = ${f3(delta)}\\text{ mm}` },
          { titleFa: 'گام ۲: تنش در فولاد و برنج', titleEn: 'Step 2: Individual Material Stresses', eq: `\\sigma_1 = ${f2(sig1)}\\text{ MPa}, \\quad \\sigma_2 = ${f2(sig2)}\\text{ MPa}` },
        ],
      };
    },
  },
  {
    id: '2.6',
    category: 'strain',
    chapterLink: 'ch05',
    diagram: 'thermal_axial',
    modKey: 'ch05/m05_04',
    titleFa: '۲.۶: عضو نامعین استاتیکی با روش برهم‌نهی (یافتن عکس‌العمل‌ها)',
    titleEn: '2.6: Statically Indeterminate Bar Reactions by Superposition',
    statementFa: 'میله‌ای یکنواخت به طول کل $L = L_1 + L_2$ بین دو دیوار صلب A و C محصور است و نیروی محوری $P$ در نقطه میانی $B$ به فاصله $L_1$ از دیوار چپ اعمال می‌شود. عکس‌العمل تکیه‌گاه چپ $R_A$ را بیابید.',
    statementEn: 'A uniform bar of length $L = L_1 + L_2$ is fixed between walls A and C, with load $P$ applied at B ($L_1$ from A). Use superposition to find wall reaction $R_A$.',
    params: [
      { key: 'P', sym: 'P', labelFa: 'بار میانی P', labelEn: 'Mid Load P', unit: 'kN', min: 10, max: 180, step: 5, defaultVal: 90 },
      { key: 'L1', sym: 'L_1', labelFa: 'فاصله چپ L₁', labelEn: 'Left Span L₁', unit: 'm', min: 0.4, max: 2.5, step: 0.1, defaultVal: 1.0 },
      { key: 'L2', sym: 'L_2', labelFa: 'فاصله راست L₂', labelEn: 'Right Span L₂', unit: 'm', min: 0.4, max: 2.5, step: 0.1, defaultVal: 2.0 },
    ],
    solve: (p) => {
      const L = p.L1 + p.L2;
      const Rc = p.P * (p.L1 / L);
      const Ra = p.P - Rc;
      return {
        answerValue: Ra,
        answerSym: 'R_A',
        answerUnit: 'kN',
        answerLabelFa: 'عکس‌العمل دیوار چپ (R_A)',
        answerLabelEn: 'Left Wall Reaction (R_A)',
        steps: [
          { titleFa: 'گام ۱: رها کردن دیوار راست و شرط سازگاری', titleEn: 'Step 1: Compatibility Condition', eq: `\\delta_P - \\delta_{R_C} = 0 \\implies \\frac{P L_1}{EA} = \\frac{R_C (L_1 + L_2)}{EA}` },
          { titleFa: 'گام ۲: محاسبه عکس‌العمل‌های هر دو دیوار', titleEn: 'Step 2: Support Reactions', eq: `R_C = ${f2(Rc)}\\text{ kN}, \\quad R_A = P - R_C = ${f2(Ra)}\\text{ kN}` },
        ],
      };
    },
  },
  {
    id: '2.7',
    category: 'strain',
    chapterLink: 'ch05',
    diagram: 'thermal_axial',
    modKey: 'ch05/m05_11',
    titleFa: '۲.۷: انبساط و انقباض حرارتی آلومینیوم (طول ۲.۵m در +۴۵°C و −۴۵°C)',
    titleEn: '2.7: Thermal Elongation & Contraction of 2.5m Aluminum Member',
    statementFa: 'یک میله آلومینیومی ($\\alpha = 23\\times 10^{-6}/^\\circ\\text{C}$) در دمای $20^\\circ\\text{C}$ دارای طول $L = 2.5\\text{ m}$ است. تغییر طول آن در دمای گرم $T_{\\text{hot}} = +45^\\circ\\text{C}$ (و همچنین $-45^\\circ\\text{C}$) چقدر است؟',
    statementEn: 'An aluminum member ($\\alpha = 23\\times 10^{-6}/^\\circ\\text{C}$) is $L = 2.5\\text{ m}$ long at $20^\\circ\\text{C}$. Find thermal elongation at $T = +45^\\circ\\text{C}$ and contraction at $-45^\\circ\\text{C}$.',
    params: [
      { key: 'L', sym: 'L', labelFa: 'طول اولیه L', labelEn: 'Length L', unit: 'm', min: 1.0, max: 6.0, step: 0.5, defaultVal: 2.5 },
      { key: 'Thot', sym: 'T_{\\text{hot}}', labelFa: 'دمای هدف گرم', labelEn: 'Target Temp.', unit: '°C', min: 25, max: 120, step: 5, defaultVal: 45 },
    ],
    solve: (p) => {
      const alpha = 23e-6;
      const dTHot = p.Thot - 20;
      const dTCold = -45 - 20;
      const dHot = alpha * p.L * 1000 * dTHot;
      const dCold = alpha * p.L * 1000 * dTCold;
      return {
        answerValue: dHot,
        answerSym: '\\delta_{T,+}',
        answerUnit: 'mm',
        answerLabelFa: 'انبساط حرارتی در دمای گرم',
        answerLabelEn: 'Heating Elongation (+45°C)',
        steps: [
          { titleFa: 'گام ۱: انبساط در دمای گرم', titleEn: 'Step 1: Heating Elongation', eq: `\\delta_{T,+} = \\alpha L (T_{\\text{hot}} - 20) = 23\\times 10^{-6} (${p.L * 1000})(${dTHot}) = +${f3(dHot)}\\text{ mm}` },
          { titleFa: 'گام ۲: انقباض در دمای −۴۵°C', titleEn: 'Step 2: Contraction at -45°C', eq: `\\delta_{T,-} = 23\\times 10^{-6} (${p.L * 1000})(-45 - 20) = ${f3(dCold)}\\text{ mm}` },
        ],
      };
    },
  },
  {
    id: '2.8',
    category: 'strain',
    chapterLink: 'ch05',
    diagram: 'thermal_axial',
    modKey: 'ch05/m05_12',
    titleFa: '۲.۸: تنش حرارتی در عضو فولادی محصور ۴ متری (ΔT = 60°C)',
    titleEn: '2.8: Constrained 4m Steel Thermal Stress (ΔT = 60°C)',
    statementFa: 'عضو فولادی ($E = 200\\text{ GPa}, \\alpha = 12\\times 10^{-6}/^\\circ\\text{C}$) به طول $4\\text{ m}$ بین دو تکیه‌گاه صلب محصور است. اگر دما به اندازه $\\Delta T = 60^\\circ\\text{C}$ بالا رود، تنش فشاری محوری چقدر می‌شود؟',
    statementEn: 'A steel member ($E = 200\\text{ GPa}, \\alpha = 12\\times 10^{-6}/^\\circ\\text{C}$) is confined to $4\\text{ m}$. Find axial stress when temperature rises by $\\Delta T = 60^\\circ\\text{C}$.',
    params: [
      { key: 'dT', sym: '\\Delta T', labelFa: 'افزایش دما ΔT', labelEn: 'Temp Rise ΔT', unit: '°C', min: 10, max: 150, step: 5, defaultVal: 60 },
      { key: 'E', sym: 'E', labelFa: 'مدول فولاد E', labelEn: 'Modulus E', unit: 'GPa', min: 70, max: 220, step: 10, defaultVal: 200 },
    ],
    solve: (p) => {
      const alpha = 12e-6;
      const sigma = p.E * 1000 * alpha * p.dT; // magnitude MPa
      return {
        answerValue: sigma,
        answerSym: '|\\sigma_T|',
        answerUnit: 'MPa',
        answerLabelFa: 'بزرگی تنش فشاری حرارتی',
        answerLabelEn: 'Thermal Compressive Stress',
        steps: [
          { titleFa: 'گام ۱: روش برهم‌نهی و سازگاری', titleEn: 'Step 1: Superposition Compatibility', eq: `\\delta_T - \\delta_\\sigma = 0 \\implies \\alpha L \\Delta T = \\frac{\\sigma L}{E}` },
          { titleFa: 'گام ۲: محاسبه تنش فشاری (مستقل از طول)', titleEn: 'Step 2: Compressive Thermal Stress', eq: `\\sigma = -E \\alpha \\Delta T = -(${p.E}\\times 10^3)(12\\times 10^{-6})(${p.dT}) = -${f2(sigma)}\\text{ MPa}` },
        ],
      };
    },
  },
  {
    id: '2.9',
    category: 'strain',
    chapterLink: 'ch05',
    diagram: 'thermal_axial',
    modKey: 'ch05/m05_10',
    titleFa: '۲.۹: تنش حرارتی آلومینیوم با لقی اولیه ۰.۵mm (ΔT = 90°C)',
    titleEn: '2.9: Thermal Stress in Aluminum Bar with 0.5mm Initial Gap',
    statementFa: 'بین انتهای میله آلومینیومی ($L = 1.0\\text{ m}, E = 70\\text{ GPa}, \\alpha = 23\\times 10^{-6}/^\\circ\\text{C}$) و دیوار صلب، فاصله اولیه (لقی) $0.5\\text{ mm}$ وجود دارد. با افزایش دما به اندازه $\\Delta T = 90^\\circ\\text{C}$، تنش فشاری داخلی چقدر است؟',
    statementEn: 'An initial $0.5\\text{ mm}$ gap exists between an aluminum rod ($L = 1.0\\text{ m}, E = 70\\text{ GPa}, \\alpha = 23\\times 10^{-6}/^\\circ\\text{C}$) and the wall. Find axial stress after $\\Delta T = 90^\\circ\\text{C}$.',
    params: [
      { key: 'dT', sym: '\\Delta T', labelFa: 'افزایش دما ΔT', labelEn: 'Temp Rise ΔT', unit: '°C', min: 15, max: 140, step: 5, defaultVal: 90 },
      { key: 'gap', sym: 'g', labelFa: 'لقی اولیه g', labelEn: 'Initial Gap g', unit: 'mm', min: 0.1, max: 1.5, step: 0.1, defaultVal: 0.5 },
      { key: 'L', sym: 'L', labelFa: 'طول میله L', labelEn: 'Length L', unit: 'm', min: 0.5, max: 2.5, step: 0.25, defaultVal: 1.0 },
    ],
    solve: (p) => {
      const alpha = 23e-6;
      const Lmm = p.L * 1000;
      const dFree = alpha * Lmm * p.dT;
      const dRestrained = Math.max(0, dFree - p.gap);
      const sigma = (70000 * dRestrained) / Lmm;
      return {
        answerValue: sigma,
        answerSym: '|\\sigma|',
        answerUnit: 'MPa',
        answerLabelFa: 'تنش فشاری داخلی پس از بسته شدن لقی',
        answerLabelEn: 'Compressive Stress After Gap Closure',
        steps: [
          { titleFa: 'گام ۱: انبساط آزاد حرارتی', titleEn: 'Step 1: Free Thermal Expansion', eq: `\\delta_T = \\alpha L \\Delta T = 23\\times 10^{-6}(${Lmm})(${p.dT}) = ${f3(dFree)}\\text{ mm}` },
          { titleFa: 'گام ۲: کسر لقی اولیه', titleEn: 'Step 2: Restrained Deflection', eq: `\\delta_{\\text{net}} = \\max(0, \\delta_T - g) = \\max(0, ${f3(dFree)} - ${p.gap}) = ${f3(dRestrained)}\\text{ mm}` },
          { titleFa: 'گام ۳: تنش فشاری ایجادشده', titleEn: 'Step 3: Compressive Axial Stress', eq: `|\\sigma| = E \\frac{\\delta_{\\text{net}}}{L} = 70000 \\times \\frac{${f3(dRestrained)}}{${Lmm}} = ${f2(sigma)}\\text{ MPa}` },
        ],
      };
    },
  },
  {
    id: '2.10',
    category: 'strain',
    chapterLink: 'ch03',
    diagram: 'hooke_poisson',
    modKey: 'ch03/m03_03',
    titleFa: '۲.۱۰: محاسبه نسبت پواسون ν و مدول کشسانی E از آزمایش کشش',
    titleEn: '2.10: Poisson’s Ratio & Modulus E from Measured Deflections',
    statementFa: 'میله‌ای استوانه‌ای به قطر $d_0 = 20\\text{ mm}$ و طول مبنا $L_0 = 200\\text{ mm}$ تحت نیروی کششی $P$ به اندازه $\\Delta L$ طویل شده و قطرش به اندازه $|\\Delta d|$ کاهش می‌یابد. نسبت پواسون $\\nu$ و مدول $E$ را محاسبه کنید.',
    statementEn: 'A cylindrical rod ($d_0 = 20\\text{ mm}, L_0 = 200\\text{ mm}$) under load $P$ elongates by $\\Delta L$ while diameter shrinks by $|\\Delta d|$. Determine Poisson’s ratio $\\nu$ and modulus $E$.',
    params: [
      { key: 'P', sym: 'P', labelFa: 'نیروی کششی P', labelEn: 'Load P', unit: 'kN', min: 10, max: 120, step: 5, defaultVal: 50 },
      { key: 'dL', sym: '\\Delta L', labelFa: 'افزایش طول', labelEn: 'Elongation ΔL', unit: 'mm', min: 0.05, max: 0.6, step: 0.02, defaultVal: 0.16 },
      { key: 'dd', sym: '|\\Delta d|', labelFa: 'کاهش قطر', labelEn: 'Dia. Shrink', unit: 'mm', min: 0.001, max: 0.02, step: 0.001, defaultVal: 0.005 },
    ],
    solve: (p) => {
      const epsX = p.dL / 200;
      const epsLat = -p.dd / 20;
      const nu = -epsLat / epsX;
      const A = (Math.PI / 4) * 400;
      const sig = (p.P * 1000) / A;
      const E = sig / epsX / 1000; // GPa
      return {
        answerValue: nu,
        answerSym: '\\nu',
        answerUnit: '-',
        answerLabelFa: 'ضریب پواسون (ν)',
        answerLabelEn: 'Poisson’s Ratio (ν)',
        steps: [
          { titleFa: 'گام ۱: کرنش محوری و عرضی', titleEn: 'Step 1: Axial & Lateral Strains', eq: `\\varepsilon_x = \\frac{${p.dL}}{200} = ${f2(epsX * 1e6)}\\,\\mu\\varepsilon, \\quad \\varepsilon_{\\text{lat}} = -\\frac{${p.dd}}{20} = ${f2(epsLat * 1e6)}\\,\\mu\\varepsilon` },
          { titleFa: 'گام ۲: ضریب پواسون', titleEn: 'Step 2: Poisson’s Ratio ν', eq: `\\nu = -\\frac{\\varepsilon_{\\text{lat}}}{\\varepsilon_x} = ${f3(nu)}` },
          { titleFa: 'گام ۳: مدول الاستیسیته E', titleEn: 'Step 3: Modulus of Elasticity E', eq: `E = \\frac{\\sigma}{\\varepsilon_x} = \\frac{${f2(sig)}\\text{ MPa}}{${epsX.toFixed(5)}} = ${f2(E)}\\text{ GPa}` },
        ],
      };
    },
  },

  // =========================================================================
  // SECTION 3: TORSION (3.1 - 3.8)
  // =========================================================================
  {
    id: '3.1',
    category: 'torsion',
    chapterLink: 'ch06',
    diagram: 'torsion_shaft',
    modKey: 'ch06/m06_05',
    titleFa: '۳.۱: زاویه پیچش انتهای آزاد شفت توپر ($T = 2\\text{ kN}\\cdot\\text{m}$)',
    titleEn: '3.1: Angle of Twist of Solid Steel Rod (T = 2 kN·m)',
    statementFa: 'زاویه پیچش انتهای آزاد شفت فولادی توپر ($G = 75\\text{ GPa}$) به قطر $d$ و طول $L$ را تحت گشتاور $T = 2\\text{ kN}\\cdot\\text{m}$ محاسبه کنید.',
    statementEn: 'Determine the angle of twist $\\phi$ of the free end of a solid steel rod ($G = 75\\text{ GPa}$) of diameter $d$ and length $L$ under $T = 2\\text{ kN}\\cdot\\text{m}$.',
    params: [
      { key: 'T', sym: 'T', labelFa: 'گشتاور T', labelEn: 'Torque T', unit: 'kN·m', min: 0.5, max: 6, step: 0.25, defaultVal: 2.0 },
      { key: 'd', sym: 'd', labelFa: 'قطر شفت d', labelEn: 'Dia. d', unit: 'mm', min: 25, max: 100, step: 5, defaultVal: 50 },
      { key: 'L', sym: 'L', labelFa: 'طول شفت L', labelEn: 'Length L', unit: 'm', min: 0.5, max: 4.0, step: 0.25, defaultVal: 1.5 },
    ],
    solve: (p) => {
      const J = (Math.PI / 32) * Math.pow(p.d, 4);
      const phiRad = (p.T * 1e6 * (p.L * 1000)) / (75e3 * J);
      const phiDeg = (phiRad * 180) / Math.PI;
      return {
        answerValue: phiDeg,
        answerSym: '\\phi',
        answerUnit: '°',
        answerLabelFa: 'زاویه پیچش بر حسب درجه (φ)',
        answerLabelEn: 'Angle of Twist (deg)',
        steps: [
          { titleFa: 'گام ۱: ممان اینرسی قطبی مقطع توپر', titleEn: 'Step 1: Polar Moment of Inertia', eq: `J = \\frac{\\pi d^4}{32} = \\frac{\\pi (${p.d})^4}{32} = ${f2(J)}\\text{ mm}^4` },
          { titleFa: 'گام ۲: زاویه پیچش (رادیان و درجه)', titleEn: 'Step 2: Angle of Twist', eq: `\\phi = \\frac{TL}{GJ} = ${f3(phiRad)}\\text{ rad} = ${f2(phiDeg)}^\\circ` },
        ],
      };
    },
  },
  {
    id: '3.2',
    category: 'torsion',
    chapterLink: 'ch06',
    diagram: 'torsion_shaft',
    modKey: 'ch06/m06_04',
    titleFa: '۳.۲: زاویه پیچش لوله فولادی توخالی ($T = 1.1\\text{ kN}\\cdot\\text{m}$)',
    titleEn: '3.2: Angle of Twist of Hollow Steel Rod (T = 1.1 kN·m)',
    statementFa: 'زاویه پیچش انتهای آزاد میله فولادی توخالی ($G = 75\\text{ GPa}$) با قطر خارجی $d_o$ و داخلی $d_i$ و طول $L$ تحت گشتاور $T = 1.1\\text{ kN}\\cdot\\text{m}$ را بیابید.',
    statementEn: 'Determine the angle of twist of a hollow steel rod ($G = 75\\text{ GPa}$, outer $d_o$, inner $d_i$, length $L$) subjected to $T = 1.1\\text{ kN}\\cdot\\text{m}$.',
    params: [
      { key: 'T', sym: 'T', labelFa: 'گشتاور T', labelEn: 'Torque T', unit: 'kN·m', min: 0.4, max: 4.0, step: 0.1, defaultVal: 1.1 },
      { key: 'do', sym: 'd_o', labelFa: 'قطر خارجی', labelEn: 'Outer Dia.', unit: 'mm', min: 30, max: 110, step: 2, defaultVal: 56 },
      { key: 'di', sym: 'd_i', labelFa: 'قطر داخلی', labelEn: 'Inner Dia.', unit: 'mm', min: 14, max: 80, step: 2, defaultVal: 36 },
    ],
    solve: (p) => {
      const safeDi = Math.min(p.di, p.do - 6);
      const J = (Math.PI / 32) * (Math.pow(p.do, 4) - Math.pow(safeDi, 4));
      const phiRad = (p.T * 1e6 * 1500) / (75e3 * J);
      const phiDeg = (phiRad * 180) / Math.PI;
      return {
        answerValue: phiDeg,
        answerSym: '\\phi',
        answerUnit: '°',
        answerLabelFa: 'زاویه پیچش لوله توخالی (L=1.5m)',
        answerLabelEn: 'Hollow Tube Twist (deg)',
        steps: [
          { titleFa: 'گام ۱: ممان قطبی مقطع حلقوی', titleEn: 'Step 1: Hollow Polar Moment J', eq: `J = \\frac{\\pi}{32}(${p.do}^4 - ${safeDi}^4) = ${f2(J)}\\text{ mm}^4` },
          { titleFa: 'گام ۲: زاویه پیچش انتهای آزاد', titleEn: 'Step 2: Angle of Twist', eq: `\\phi = \\frac{${p.T}\\times 10^6 \\times 1500}{75000 \\times ${f2(J)}} = ${f3(phiRad)}\\text{ rad} = ${f2(phiDeg)}^\\circ` },
        ],
      };
    },
  },
  {
    id: '3.3',
    category: 'torsion',
    chapterLink: 'ch06',
    diagram: 'torsion_shaft',
    modKey: 'ch06/m06_06',
    titleFa: '۳.۳: زاویه پیچش شفت دوپله‌ای تحت گشتاور $100\\text{ N}\\cdot\\text{m}$',
    titleEn: '3.3: Stepped Two-Diameter Solid Shaft Angle of Twist (100 N·m)',
    statementFa: 'شفت فولادی ($G = 75\\text{ GPa}$) دارای دو بخش با قطرهای $d_1$ و $d_2$ و طول‌های برابر $L_1=L_2=0.8\\text{ m}$ است. زاویه پیچش کل انتهای آزاد تحت گشتاور $T = 100\\text{ N}\\cdot\\text{m}$ چقدر است؟',
    statementEn: 'A solid steel shaft ($G=75\\text{ GPa}$) has two distinct sections ($d_1, d_2$; each $0.8\\text{ m}$) under $T = 100\\text{ N}\\cdot\\text{m}$. Determine total angle of twist.',
    params: [
      { key: 'T', sym: 'T', labelFa: 'گشتاور T', labelEn: 'Torque T', unit: 'N·m', min: 50, max: 600, step: 25, defaultVal: 100 },
      { key: 'd1', sym: 'd_1', labelFa: 'قطر بخش ۱', labelEn: 'Dia. d₁', unit: 'mm', min: 20, max: 70, step: 2, defaultVal: 36 },
      { key: 'd2', sym: 'd_2', labelFa: 'قطر بخش ۲', labelEn: 'Dia. d₂', unit: 'mm', min: 14, max: 50, step: 2, defaultVal: 24 },
    ],
    solve: (p) => {
      const J1 = (Math.PI / 32) * Math.pow(p.d1, 4);
      const J2 = (Math.PI / 32) * Math.pow(p.d2, 4);
      const L = 800;
      const phiRad = (p.T * 1000 * L) / (75e3 * J1) + (p.T * 1000 * L) / (75e3 * J2);
      const phiDeg = (phiRad * 180) / Math.PI;
      return {
        answerValue: phiDeg,
        answerSym: '\\phi_{\\text{total}}',
        answerUnit: '°',
        answerLabelFa: 'زاویه پیچش کل انتهای آزاد',
        answerLabelEn: 'Total Free-End Twist',
        steps: [
          { titleFa: 'گام ۱: ممان قطبی هر بخش', titleEn: 'Step 1: Polar Moments J₁, J₂', eq: `J_1 = ${f2(J1)}\\text{ mm}^4, \\quad J_2 = ${f2(J2)}\\text{ mm}^4` },
          { titleFa: 'گام ۲: جمع زاویه پیچش دو بخش', titleEn: 'Step 2: Sum of Section Twists', eq: `\\phi = \\frac{T L_1}{G J_1} + \\frac{T L_2}{G J_2} = ${f3(phiRad)}\\text{ rad} = ${f2(phiDeg)}^\\circ` },
        ],
      };
    },
  },
  {
    id: '3.4',
    category: 'torsion',
    chapterLink: 'ch06',
    diagram: 'torsion_shaft',
    modKey: 'ch06/m06_02',
    titleFa: '۳.۴: بیشینه کرنش و تنش برشی شفت توپر ($T = 2\\text{ kN}\\cdot\\text{m}$)',
    titleEn: '3.4: Max Shear Strain & Stress in Solid Shaft (T = 2 kN·m)',
    statementFa: 'بیشینه تنش برشی $\\tau_{\\max}$ و بیشینه کرنش برشی $\\gamma_{\\max}$ را در شفت توپر به قطر $d$ ($G = 75\\text{ GPa}$) تحت گشتاور $T = 2\\text{ kN}\\cdot\\text{m}$ محاسبه کنید.',
    statementEn: 'Determine $\\tau_{\\max}$ and $\\gamma_{\\max}$ in a solid steel rod ($G=75\\text{ GPa}$, diameter $d$) subjected to $T = 2\\text{ kN}\\cdot\\text{m}$.',
    params: [
      { key: 'T', sym: 'T', labelFa: 'گشتاور T', labelEn: 'Torque T', unit: 'kN·m', min: 0.5, max: 6, step: 0.25, defaultVal: 2.0 },
      { key: 'd', sym: 'd', labelFa: 'قطر شفت d', labelEn: 'Dia. d', unit: 'mm', min: 24, max: 90, step: 2, defaultVal: 50 },
    ],
    solve: (p) => {
      const c = p.d / 2;
      const J = (Math.PI / 32) * Math.pow(p.d, 4);
      const tau = (p.T * 1e6 * c) / J;
      const gammaMicro = (tau / 75e3) * 1e6;
      return {
        answerValue: tau,
        answerSym: '\\tau_{\\max}',
        answerUnit: 'MPa',
        answerLabelFa: 'بیشینه تنش برشی سطح (τ_max)',
        answerLabelEn: 'Max Shearing Stress',
        steps: [
          { titleFa: 'گام ۱: بیشینه تنش برشی', titleEn: 'Step 1: Max Shearing Stress', eq: `\\tau_{\\max} = \\frac{T c}{J} = \\frac{16 T}{\\pi d^3} = ${f2(tau)}\\text{ MPa}` },
          { titleFa: 'گام ۲: بیشینه کرنش برشی از قانون هوک', titleEn: 'Step 2: Max Shearing Strain', eq: `\\gamma_{\\max} = \\frac{\\tau_{\\max}}{G} = ${Math.round(gammaMicro)}\\,\\mu\\text{rad}` },
        ],
      };
    },
  },
  {
    id: '3.5',
    category: 'torsion',
    chapterLink: 'ch06',
    diagram: 'torsion_shaft',
    modKey: 'ch06/m06_04',
    titleFa: '۳.۵: بیشینه و کمینه تنش/کرنش برشی در شفت توخالی ($T = 6\\text{ kN}\\cdot\\text{m}$)',
    titleEn: '3.5: Max & Min Shear Stress/Strain in Hollow Rod (6 kN·m)',
    statementFa: 'برای شفت توخالی ($d_o, d_i, G = 75\\text{ GPa}$) تحت گشتاور $T = 6\\text{ kN}\\cdot\\text{m}$، مقادیر $\\tau_{\\max}$ (دیواره بیرون) و $\\tau_{\\min}$ (دیواره درون) و کرنش‌های برشی متناظر را بیابید.',
    statementEn: 'Determine max and min shearing stress and strain in a hollow steel rod ($d_o, d_i, G=75\\text{ GPa}$) under $T = 6\\text{ kN}\\cdot\\text{m}$.',
    params: [
      { key: 'T', sym: 'T', labelFa: 'گشتاور T', labelEn: 'Torque T', unit: 'kN·m', min: 1, max: 12, step: 0.5, defaultVal: 6.0 },
      { key: 'do', sym: 'd_o', labelFa: 'قطر خارجی', labelEn: 'Outer Dia.', unit: 'mm', min: 45, max: 120, step: 5, defaultVal: 80 },
      { key: 'di', sym: 'd_i', labelFa: 'قطر داخلی', labelEn: 'Inner Dia.', unit: 'mm', min: 20, max: 85, step: 5, defaultVal: 50 },
    ],
    solve: (p) => {
      const safeDi = Math.min(p.di, p.do - 8);
      const J = (Math.PI / 32) * (Math.pow(p.do, 4) - Math.pow(safeDi, 4));
      const tauMax = (p.T * 1e6 * (p.do / 2)) / J;
      const tauMin = tauMax * (safeDi / p.do);
      const gamMax = (tauMax / 75e3) * 1e6;
      const gamMin = (tauMin / 75e3) * 1e6;
      return {
        answerValue: tauMax,
        answerSym: '\\tau_{\\max}',
        answerUnit: 'MPa',
        answerLabelFa: 'بیشینه تنش در سطح بیرونی',
        answerLabelEn: 'Max Outer Shear Stress',
        steps: [
          { titleFa: 'گام ۱: تنش بیشینه (بیرون) و کمینه (درون)', titleEn: 'Step 1: Outer & Inner Shear Stresses', eq: `\\tau_{\\max} = ${f2(tauMax)}\\text{ MPa}, \\quad \\tau_{\\min} = \\tau_{\\max}\\frac{d_i}{d_o} = ${f2(tauMin)}\\text{ MPa}` },
          { titleFa: 'گام ۲: کرنش‌های برشی بیشینه و کمینه', titleEn: 'Step 2: Max & Min Shear Strains', eq: `\\gamma_{\\max} = ${Math.round(gamMax)}\\,\\mu\\text{rad}, \\quad \\gamma_{\\min} = ${Math.round(gamMin)}\\,\\mu\\text{rad}` },
        ],
      };
    },
  },
  {
    id: '3.6',
    category: 'torsion',
    chapterLink: 'ch06',
    diagram: 'torsion_shaft',
    modKey: 'ch06/m06_18',
    titleFa: '۳.۶: طراحی کمینه قطر شفت توپر تحت گشتاور $4\\text{ kN}\\cdot\\text{m}$',
    titleEn: '3.6: Minimum Required Diameter of Solid Rod (4 kN·m)',
    statementFa: 'کمینه قطر مورد نیاز $d_{\\min}$ یک شفت فولادی توپر را طوری محاسبه کنید که تحت گشتاور $T = 4\\text{ kN}\\cdot\\text{m}$ از تنش برشی مجاز $\\tau_{\\text{allow}}$ تجاوز نکند.',
    statementEn: 'Determine the minimum diameter $d_{\\min}$ of a solid steel rod so allowable shear stress $\\tau_{\\text{allow}}$ is not exceeded under $T = 4\\text{ kN}\\cdot\\text{m}$.',
    params: [
      { key: 'T', sym: 'T', labelFa: 'گشتاور T', labelEn: 'Torque T', unit: 'kN·m', min: 1, max: 10, step: 0.5, defaultVal: 4.0 },
      { key: 'tauAll', sym: '\\tau_{\\text{allow}}', labelFa: 'تنش برشی مجاز', labelEn: 'Allow. Shear', unit: 'MPa', min: 30, max: 140, step: 5, defaultVal: 60 },
    ],
    solve: (p) => {
      const dMin = Math.cbrt((16 * p.T * 1e6) / (Math.PI * p.tauAll));
      return {
        answerValue: dMin,
        answerSym: 'd_{\\min}',
        answerUnit: 'mm',
        answerLabelFa: 'کمینه قطر مورد نیاز شفت (d_min)',
        answerLabelEn: 'Minimum Shaft Diameter',
        steps: [
          { titleFa: 'گام ۱: رابطه طراحی قطر از تنش برشی', titleEn: 'Step 1: Torsion Design Formula', eq: `\\tau_{\\text{allow}} = \\frac{16 T}{\\pi d^3} \\implies d_{\\min} = \\sqrt[3]{\\frac{16 T}{\\pi \\tau_{\\text{allow}}}}` },
          { titleFa: 'گام ۲: جایگذاری عددی', titleEn: 'Step 2: Substitution', eq: `d_{\\min} = \\sqrt[3]{\\frac{16 (${p.T}\\times 10^6)}{\\pi (${p.tauAll})}} = ${f2(dMin)}\\text{ mm}` },
        ],
      };
    },
  },
  {
    id: '3.7',
    category: 'torsion',
    chapterLink: 'ch06',
    diagram: 'torsion_shaft',
    modKey: 'ch06/m06_19',
    titleFa: '۳.۷: بیشینه گشتاور مجاز قابل اعمال به شفت توخالی',
    titleEn: '3.7: Maximum Allowable Torque on Hollow Steel Rod',
    statementFa: 'بیشینه گشتاور مجاز $T_{\\max}$ قابل اعمال به یک شفت توخالی با قطر خارجی $d_o$، قطر داخلی $d_i$ و تنش برشی مجاز $\\tau_{\\text{allow}}$ را محاسبه کنید.',
    statementEn: 'Determine the maximum allowable torque $T_{\\max}$ that can be applied to a hollow steel rod ($d_o, d_i, \\tau_{\\text{allow}}$).',
    params: [
      { key: 'do', sym: 'd_o', labelFa: 'قطر خارجی', labelEn: 'Outer Dia.', unit: 'mm', min: 40, max: 130, step: 5, defaultVal: 80 },
      { key: 'di', sym: 'd_i', labelFa: 'قطر داخلی', labelEn: 'Inner Dia.', unit: 'mm', min: 15, max: 90, step: 5, defaultVal: 50 },
      { key: 'tauAll', sym: '\\tau_{\\text{allow}}', labelFa: 'برش مجاز', labelEn: 'Allow. Shear', unit: 'MPa', min: 30, max: 140, step: 5, defaultVal: 70 },
    ],
    solve: (p) => {
      const safeDi = Math.min(p.di, p.do - 8);
      const J = (Math.PI / 32) * (Math.pow(p.do, 4) - Math.pow(safeDi, 4));
      const Tmax = (p.tauAll * J) / (p.do / 2) / 1e6;
      return {
        answerValue: Tmax,
        answerSym: 'T_{\\max}',
        answerUnit: 'kN·m',
        answerLabelFa: 'بیشینه گشتاور مجاز (T_max)',
        answerLabelEn: 'Max Allowable Torque',
        steps: [
          { titleFa: 'گام ۱: ممان اینرسی قطبی مقطع حلقوی', titleEn: 'Step 1: Hollow J Calculation', eq: `J = \\frac{\\pi}{32}(${p.do}^4 - ${safeDi}^4) = ${f2(J)}\\text{ mm}^4` },
          { titleFa: 'گام ۲: گشتاور مجاز', titleEn: 'Step 2: Maximum Torque', eq: `T_{\\max} = \\frac{\\tau_{\\text{allow}} J}{r_o} = ${f2(Tmax)}\\text{ kN}\\cdot\\text{m}` },
        ],
      };
    },
  },
  {
    id: '3.8',
    category: 'torsion',
    chapterLink: 'ch06',
    diagram: 'torsion_shaft',
    modKey: 'ch06/m06_04',
    titleFa: '۳.۸: کمینه ضخامت دیواره شفت توخالی ($T = 6.8\\text{ kN}\\cdot\\text{m}$)',
    titleEn: '3.8: Minimum Wall Thickness of Hollow Shaft (6.8 kN·m)',
    statementFa: 'کمینه ضخامت $t_{\\min}$ دیواره یک شفت توخالی با قطر خارجی $d_o$ را طوری بیابید که تحت گشتاور $T = 6.8\\text{ kN}\\cdot\\text{m}$ از تنش برشی مجاز $\\tau_{\\text{allow}}$ تجاوز نکند.',
    statementEn: 'Determine the minimum thickness $t_{\\min}$ of a hollow steel shaft (outer $d_o$) so $\\tau_{\\text{allow}}$ is not exceeded when $T = 6.8\\text{ kN}\\cdot\\text{m}$ is applied.',
    params: [
      { key: 'T', sym: 'T', labelFa: 'گشتاور T', labelEn: 'Torque T', unit: 'kN·m', min: 2, max: 14, step: 0.4, defaultVal: 6.8 },
      { key: 'do', sym: 'd_o', labelFa: 'قطر خارجی', labelEn: 'Outer Dia.', unit: 'mm', min: 70, max: 160, step: 5, defaultVal: 100 },
      { key: 'tauAll', sym: '\\tau_{\\text{allow}}', labelFa: 'برش مجاز', labelEn: 'Allow. Shear', unit: 'MPa', min: 40, max: 140, step: 5, defaultVal: 65 },
    ],
    solve: (p) => {
      const ro = p.do / 2;
      const ri4 = Math.max(0, Math.pow(ro, 4) - (2 * ro * p.T * 1e6) / (Math.PI * p.tauAll));
      const ri = Math.pow(ri4, 0.25);
      const tMin = ro - ri;
      return {
        answerValue: tMin,
        answerSym: 't_{\\min}',
        answerUnit: 'mm',
        answerLabelFa: 'کمینه ضخامت مجاز دیواره (t_min)',
        answerLabelEn: 'Minimum Wall Thickness',
        steps: [
          { titleFa: 'گام ۱: یافتن حداکثر شعاع داخلی مجاز', titleEn: 'Step 1: Max Inner Radius rᵢ', eq: `r_i^4 = r_o^4 - \\frac{2 r_o T}{\\pi \\tau_{\\text{allow}}} \\implies r_i = ${f2(ri)}\\text{ mm}` },
          { titleFa: 'گام ۲: ضخامت کمینه دیواره', titleEn: 'Step 2: Minimum Wall Thickness', eq: `t_{\\min} = r_o - r_i = ${ro} - ${f2(ri)} = ${f2(tMin)}\\text{ mm}` },
        ],
      };
    },
  },

  // =========================================================================
  // SECTION 4: PURE BENDING (4.1 - 4.5)
  // =========================================================================
  {
    id: '4.1',
    category: 'bending',
    chapterLink: 'ch08',
    diagram: 'beam_flexure',
    modKey: 'ch08/m08_10',
    titleFa: '۴.۱: ممان اینرسی، بیشینه لنگر مجاز و شعاع انحنای تیر مستطیلی',
    titleEn: '4.1: Moment of Inertia, Max Moment & Radius of Curvature (Rect Beam)',
    statementFa: 'تیر با مقطع مستطیلی به عرض $b$ و ارتفاع $h$ ($E = 200\\text{ GPa}$, تنش خمشی مجاز $\\sigma_{\\text{allow}}$) در خمش خالص قرار دارد. مقادیر $I$، $M_{\\max}$ و شعاع انحنا $\\rho$ را بیابید.',
    statementEn: 'A rectangular beam ($b \\times h, E = 200\\text{ GPa}, \\sigma_{\\text{allow}}$) is in pure bending. Determine $I$, maximum allowable moment $M_{\\max}$, and radius of curvature $\\rho$.',
    params: [
      { key: 'b', sym: 'b', labelFa: 'عرض b', labelEn: 'Width b', unit: 'mm', min: 30, max: 140, step: 5, defaultVal: 60 },
      { key: 'h', sym: 'h', labelFa: 'ارتفاع h', labelEn: 'Height h', unit: 'mm', min: 60, max: 240, step: 10, defaultVal: 120 },
      { key: 'sigAll', sym: '\\sigma_{\\text{allow}}', labelFa: 'تنش خمشی مجاز', labelEn: 'Allow. Stress', unit: 'MPa', min: 40, max: 220, step: 10, defaultVal: 120 },
    ],
    solve: (p) => {
      const I = (p.b * Math.pow(p.h, 3)) / 12; // mm^4
      const c = p.h / 2;
      const Mmax = (p.sigAll * I) / c / 1e6; // kN.m
      const rho = (200e3 * c) / p.sigAll / 1000; // m (= E*I/M)
      return {
        answerValue: Mmax,
        answerSym: 'M_{\\max}',
        answerUnit: 'kN·m',
        answerLabelFa: 'بیشینه لنگر خمشی مجاز (M_max)',
        answerLabelEn: 'Max Allowable Moment',
        steps: [
          { titleFa: 'گام ۱: ممان اینرسی حول محور خنثی', titleEn: 'Step 1: Moment of Inertia I', eq: `I = \\frac{1}{12} b h^3 = \\frac{1}{12}(${p.b})(${p.h})^3 = ${f2(I / 1e6)}\\times 10^6\\text{ mm}^4` },
          { titleFa: 'گام ۲: بیشینه لنگر مجاز', titleEn: 'Step 2: Max Allowable Moment', eq: `M_{\\max} = \\frac{\\sigma_{\\text{allow}} I}{c} = ${f2(Mmax)}\\text{ kN}\\cdot\\text{m}` },
          { titleFa: 'گام ۳: شعاع انحنای خالص', titleEn: 'Step 3: Radius of Curvature ρ', eq: `\\rho = \\frac{EI}{M_{\\max}} = \\frac{Ec}{\\sigma_{\\text{allow}}} = ${f2(rho)}\\text{ m}` },
        ],
      };
    },
  },
  {
    id: '4.2',
    category: 'bending',
    chapterLink: 'ch08',
    diagram: 'beam_flexure',
    modKey: 'ch08/m08_10',
    titleFa: '۴.۲: مقایسه تیر مستطیلی قبلی پس از چرخش ۹۰ درجه',
    titleEn: '4.2: Rectangular Beam Rotated 90° — Comparison of I, M_max & ρ',
    statementFa: 'همان مقطع مستطیلی مسئله ۴.۱ را $90^\\circ$ می‌چرخانیم تا پهن‌تر شود (ارتفاع جدید $b$ و عرض جدید $h$). مقادیر جدید $I_{\\text{rot}}$، $M_{\\max}$ و شعاع انحنای $\\rho$ را یافته و با حالت ایستاده مقایسه کنید.',
    statementEn: 'The rectangular beam from Problem 4.1 is rotated $90^\\circ$ (new height $b$, width $h$). Determine new $I$, $M_{\\max}$, and $\\rho$, and compare capacity.',
    params: [
      { key: 'b', sym: 'b', labelFa: 'ضلع کوتاه', labelEn: 'Short Side', unit: 'mm', min: 30, max: 140, step: 5, defaultVal: 60 },
      { key: 'h', sym: 'h', labelFa: 'ضلع بلند', labelEn: 'Long Side', unit: 'mm', min: 60, max: 240, step: 10, defaultVal: 120 },
      { key: 'sigAll', sym: '\\sigma_{\\text{allow}}', labelFa: 'تنش مجاز', labelEn: 'Allow. Stress', unit: 'MPa', min: 40, max: 220, step: 10, defaultVal: 120 },
    ],
    solve: (p) => {
      const Irot = (p.h * Math.pow(p.b, 3)) / 12;
      const cRot = p.b / 2;
      const Mrot = (p.sigAll * Irot) / cRot / 1e6;
      const rhoRot = (200e3 * cRot) / p.sigAll / 1000;
      const ratioPct = (p.b / p.h) * 100;
      return {
        answerValue: Mrot,
        answerSym: 'M_{\\max,\\text{rot}}',
        answerUnit: 'kN·m',
        answerLabelFa: 'بیشینه لنگر مجاز در حالت چرخیده',
        answerLabelEn: 'Rotated Max Moment',
        steps: [
          { titleFa: 'گام ۱: ممان اینرسی جدید (با چرخش ۹۰°)', titleEn: 'Step 1: Rotated Moment of Inertia', eq: `I_{\\text{rot}} = \\frac{1}{12}(${p.h})(${p.b})^3 = ${f2(Irot / 1e6)}\\times 10^6\\text{ mm}^4` },
          { titleFa: 'گام ۲: لنگر مجاز و شعاع انحنا', titleEn: 'Step 2: Rotated Capacity & Curvature', eq: `M_{\\max,\\text{rot}} = ${f2(Mrot)}\\text{ kN}\\cdot\\text{m}\\;(${f2(ratioPct)}\\%\\text{ of 4.1}), \\quad \\rho_{\\text{rot}} = ${f2(rhoRot)}\\text{ m}` },
        ],
      };
    },
  },
  {
    id: '4.3',
    category: 'bending',
    chapterLink: 'ch08',
    diagram: 'beam_flexure',
    modKey: 'ch08/m08_11',
    titleFa: '۴.۳: ممان اینرسی، لنگر مجاز و انحنای تیر بال‌پهن (W-Beam)',
    titleEn: '4.3: Wide Flange Beam — I, Max Moment & Radius of Curvature',
    statementFa: 'یک تیر آهن بال‌پهن متقارن با عرض بال $b_f$، ارتفاع کل $H = 220\\text{ mm}$، ضخامت بال $t_f = 15\\text{ mm}$ و ضخامت جان $t_w = 10\\text{ mm}$ ($\\sigma_{\\text{allow}}, E = 200\\text{ GPa}$) تحت خمش خالص است. مقادیر $I$، $M_{\\max}$ و $\\rho$ را بیابید.',
    statementEn: 'A symmetric wide-flange W-beam ($b_f$, total depth $H=220\\text{ mm}$, $t_f=15\\text{ mm}$, $t_w=10\\text{ mm}$) is in pure bending. Determine $I$, $M_{\\max}$, and $\\rho$.',
    params: [
      { key: 'bf', sym: 'b_f', labelFa: 'عرض بال b_f', labelEn: 'Flange Width', unit: 'mm', min: 90, max: 220, step: 10, defaultVal: 140 },
      { key: 'sigAll', sym: '\\sigma_{\\text{allow}}', labelFa: 'تنش مجاز', labelEn: 'Allow. Stress', unit: 'MPa', min: 80, max: 240, step: 10, defaultVal: 150 },
    ],
    solve: (p) => {
      const H = 220;
      const hw = 190;
      const tw = 10;
      const I = (p.bf * Math.pow(H, 3)) / 12 - ((p.bf - tw) * Math.pow(hw, 3)) / 12;
      const c = H / 2;
      const Mmax = (p.sigAll * I) / c / 1e6;
      const rho = (200e3 * c) / p.sigAll / 1000;
      return {
        answerValue: Mmax,
        answerSym: 'M_{\\max}',
        answerUnit: 'kN·m',
        answerLabelFa: 'بیشینه لنگر مجاز تیر بال‌پهن',
        answerLabelEn: 'W-Beam Max Allowable Moment',
        steps: [
          { titleFa: 'گام ۱: تفاضل مستطیل محیطی و حفره‌های جان', titleEn: 'Step 1: Moment of Inertia I', eq: `I = \\frac{${p.bf}(220)^3}{12} - \\frac{(${p.bf - tw})(190)^3}{12} = ${f2(I / 1e6)}\\times 10^6\\text{ mm}^4` },
          { titleFa: 'گام ۲: لنگر مجاز و شعاع انحنا', titleEn: 'Step 2: M_max and Curvature ρ', eq: `M_{\\max} = ${f2(Mmax)}\\text{ kN}\\cdot\\text{m}, \\quad \\rho = ${f2(rho)}\\text{ m}` },
        ],
      };
    },
  },
  {
    id: '4.4',
    category: 'bending',
    chapterLink: 'ch08',
    diagram: 'centroid_t_u',
    modKey: 'ch08/m08_12',
    titleFa: '۴.۴: تحلیل تیر T-شکل در خمش خالص (مرکز سطح، I، لنگر مجاز)',
    titleEn: '4.4: T-Beam Pure Bending (Centroid, I, M_max & Curvature)',
    statementFa: 'یک تیر سپری (T-beam) با بال بالایی ($b_f \\times 20\\text{ mm}$) و جان عمودی ($20\\text{ mm} \\times h_w$) تحت خمش خالص ($\\sigma_{\\text{allow}}, E = 200\\text{ GPa}$) است. موقعیت محور خنثی $\\bar{y}$، ممان اینرسی $I$، $M_{\\max}$ و $\\rho$ را بیابید.',
    statementEn: 'Determine centroid $\\bar{y}$, moment of inertia $I$, $M_{\\max}$, and $\\rho$ for a T-beam (top flange $b_f \\times 20\\text{ mm}$, stem $20\\text{ mm} \\times h_w$).',
    params: [
      { key: 'bf', sym: 'b_f', labelFa: 'عرض بال b_f', labelEn: 'Flange Width', unit: 'mm', min: 80, max: 200, step: 10, defaultVal: 140 },
      { key: 'hw', sym: 'h_w', labelFa: 'ارتفاع جان h_w', labelEn: 'Web Height', unit: 'mm', min: 80, max: 200, step: 10, defaultVal: 120 },
      { key: 'sigAll', sym: '\\sigma_{\\text{allow}}', labelFa: 'تنش مجاز', labelEn: 'Allow. Stress', unit: 'MPa', min: 60, max: 200, step: 10, defaultVal: 120 },
    ],
    solve: (p) => {
      const A1 = 20 * p.hw;
      const y1 = p.hw / 2;
      const A2 = p.bf * 20;
      const y2 = p.hw + 10;
      const ybar = (A1 * y1 + A2 * y2) / (A1 + A2);
      const I1 = (20 * Math.pow(p.hw, 3)) / 12 + A1 * Math.pow(y1 - ybar, 2);
      const I2 = (p.bf * Math.pow(20, 3)) / 12 + A2 * Math.pow(y2 - ybar, 2);
      const I = I1 + I2;
      const cMax = Math.max(ybar, p.hw + 20 - ybar);
      const Mmax = (p.sigAll * I) / cMax / 1e6;
      const rho = (200e3 * cMax) / p.sigAll / 1000;
      return {
        answerValue: Mmax,
        answerSym: 'M_{\\max}',
        answerUnit: 'kN·m',
        answerLabelFa: 'بیشینه لنگر مجاز تیر T-شکل',
        answerLabelEn: 'T-Beam Max Allowable Moment',
        steps: [
          { titleFa: 'گام ۱: محور خنثی از پایین مقطع', titleEn: 'Step 1: Centroid ȳ from Bottom', eq: `\\bar{y} = \\frac{\\sum A_i y_i}{\\sum A_i} = ${f2(ybar)}\\text{ mm}, \\quad c_{\\max} = ${f2(cMax)}\\text{ mm}` },
          { titleFa: 'گام ۲: ممان اینرسی با قضیه محورهای موازی', titleEn: 'Step 2: Parallel-Axis Theorem I', eq: `I = I_1 + I_2 = ${f2(I / 1e6)}\\times 10^6\\text{ mm}^4` },
          { titleFa: 'گام ۳: بیشینه لنگر و شعاع انحنا', titleEn: 'Step 3: M_max & Radius of Curvature', eq: `M_{\\max} = ${f2(Mmax)}\\text{ kN}\\cdot\\text{m}, \\quad \\rho = ${f2(rho)}\\text{ m}` },
        ],
      };
    },
  },
  {
    id: '4.5',
    category: 'bending',
    chapterLink: 'ch08',
    diagram: 'centroid_t_u',
    modKey: 'ch08/m08_06',
    titleFa: '۴.۵: تحلیل ناودانی C-شکل در خمش خالص (I، لنگر مجاز، شعاع انحنا)',
    titleEn: '4.5: C-Channel Beam in Pure Bending (I, M_max & Curvature)',
    statementFa: 'یک تیر ناودانی (C-channel) خوابیده با جان افقی $b_w \\times 16\\text{ mm}$ و دو ساق عمودی ($16\\text{ mm} \\times h_s$) تحت خمش خالص ($\\sigma_{\\text{allow}}, E = 200\\text{ GPa}$) قرار دارد. $I$، $M_{\\max}$ و $\\rho$ را بیابید.',
    statementEn: 'Determine $\\bar{y}$, $I$, $M_{\\max}$, and $\\rho$ for a C-channel beam (flat web $b_w \\times 16\\text{ mm}$ + two upright legs $16\\text{ mm} \\times h_s$).',
    params: [
      { key: 'bw', sym: 'b_w', labelFa: 'پهنای جان b_w', labelEn: 'Channel Width', unit: 'mm', min: 100, max: 240, step: 10, defaultVal: 160 },
      { key: 'hs', sym: 'h_s', labelFa: 'ارتفاع ساق‌ها h_s', labelEn: 'Leg Height', unit: 'mm', min: 50, max: 140, step: 10, defaultVal: 80 },
      { key: 'sigAll', sym: '\\sigma_{\\text{allow}}', labelFa: 'تنش مجاز', labelEn: 'Allow. Stress', unit: 'MPa', min: 60, max: 200, step: 10, defaultVal: 110 },
    ],
    solve: (p) => {
      const Aweb = p.bw * 16;
      const yWeb = 8;
      const Aleg = 16 * p.hs;
      const yLeg = 16 + p.hs / 2;
      const ybar = (Aweb * yWeb + 2 * Aleg * yLeg) / (Aweb + 2 * Aleg);
      const Iw = (p.bw * Math.pow(16, 3)) / 12 + Aweb * Math.pow(yWeb - ybar, 2);
      const Il = (16 * Math.pow(p.hs, 3)) / 12 + Aleg * Math.pow(yLeg - ybar, 2);
      const I = Iw + 2 * Il;
      const cMax = Math.max(ybar, 16 + p.hs - ybar);
      const Mmax = (p.sigAll * I) / cMax / 1e6;
      const rho = (200e3 * cMax) / p.sigAll / 1000;
      return {
        answerValue: Mmax,
        answerSym: 'M_{\\max}',
        answerUnit: 'kN·m',
        answerLabelFa: 'بیشینه لنگر مجاز ناودانی',
        answerLabelEn: 'C-Channel Max Moment',
        steps: [
          { titleFa: 'گام ۱: مرکز سطح ناودانی از پایین', titleEn: 'Step 1: Channel Centroid ȳ', eq: `\\bar{y} = ${f2(ybar)}\\text{ mm}, \\quad c_{\\max} = ${f2(cMax)}\\text{ mm}` },
          { titleFa: 'گام ۲: ممان اینرسی کل مقطع C', titleEn: 'Step 2: Channel Moment of Inertia', eq: `I = I_{\\text{web}} + 2 I_{\\text{leg}} = ${f2(I / 1e6)}\\times 10^6\\text{ mm}^4` },
          { titleFa: 'گام ۳: بیشینه لنگر مجاز و شعاع انحنا', titleEn: 'Step 3: Allowable Moment & ρ', eq: `M_{\\max} = ${f2(Mmax)}\\text{ kN}\\cdot\\text{m}, \\quad \\rho = ${f2(rho)}\\text{ m}` },
        ],
      };
    },
  },

  // =========================================================================
  // SECTION 5: PURE BENDING OF COMPOSITE MATERIALS (5.1 - 5.3)
  // =========================================================================
  {
    id: '5.1',
    category: 'composite_bending',
    chapterLink: 'ch08',
    diagram: 'composite_beam',
    modKey: 'ch08/m08_17',
    titleFa: '۵.۱: تنش در دو ماده تیر مرکب دولایه ($M = 2.1\\text{ kN}\\cdot\\text{m}$)',
    titleEn: '5.1: Max Stress per Material in Composite Beam (M = 2.1 kN·m)',
    statementFa: 'یک تیر مرکب دولایه از چوب پایین ($b = 60\\text{ mm}, h_1 = 80\\text{ mm}, E_1 = 10\\text{ GPa}$) و صفحه فولادی چسبیده‌شده در بالا ($b = 60\\text{ mm}, h_2 = 10\\text{ mm}, E_2 = 200\\text{ GPa}$) تحت لنگر $M = 2.1\\text{ kN}\\cdot\\text{m}$ است. بیشینه تنش در فولاد را بیابید.',
    statementEn: 'A composite beam has lower wood ($60\\times 80\\text{ mm}, E_1=10\\text{ GPa}$) bonded to a top steel plate ($60\\times 10\\text{ mm}, E_2=200\\text{ GPa}$) under $M=2.1\\text{ kN}\\cdot\\text{m}$. Determine max stress in each material.',
    params: [
      { key: 'M', sym: 'M', labelFa: 'لنگر خمشی M', labelEn: 'Moment M', unit: 'kN·m', min: 0.5, max: 6.0, step: 0.1, defaultVal: 2.1 },
      { key: 'n', sym: 'n', labelFa: 'نسبت مدول E₂/E₁', labelEn: 'Modular Ratio n', unit: '-', min: 5, max: 25, step: 1, defaultVal: 20 },
    ],
    solve: (p) => {
      const b = 60;
      const h1 = 80;
      const h2 = 10;
      const bTr = p.n * b;
      const A1 = b * h1;
      const A2 = bTr * h2;
      const y1 = 40;
      const y2 = 85;
      const ybar = (A1 * y1 + A2 * y2) / (A1 + A2);
      const I1 = (b * Math.pow(h1, 3)) / 12 + A1 * Math.pow(y1 - ybar, 2);
      const I2 = (bTr * Math.pow(h2, 3)) / 12 + A2 * Math.pow(y2 - ybar, 2);
      const Itr = I1 + I2;
      const c1 = ybar;
      const c2 = 90 - ybar;
      const sigWood = (p.M * 1e6 * c1) / Itr;
      const sigSteel = (p.n * p.M * 1e6 * c2) / Itr;
      return {
        answerValue: sigSteel,
        answerSym: '\\sigma_{\\text{steel}}',
        answerUnit: 'MPa',
        answerLabelFa: 'بیشینه تنش در صفحه فولادی (σ_2)',
        answerLabelEn: 'Max Steel Stress (MPa)',
        steps: [
          { titleFa: 'گام ۱: عرض معادل فولاد تبدیل‌یافته به چوب', titleEn: 'Step 1: Transformed Steel Width', eq: `b_{\\text{tr}} = n \\cdot b = ${p.n} \\times 60 = ${bTr}\\text{ mm}, \\quad \\bar{y} = ${f2(ybar)}\\text{ mm}` },
          { titleFa: 'گام ۲: ممان اینرسی مقطع تبدیل‌یافته', titleEn: 'Step 2: Transformed I_tr', eq: `I_{\\text{tr}} = ${f2(Itr / 1e6)}\\times 10^6\\text{ mm}^4` },
          { titleFa: 'گام ۳: بیشینه تنش در چوب و فولاد', titleEn: 'Step 3: Stresses in Wood & Steel', eq: `\\sigma_{\\text{wood}} = ${f2(sigWood)}\\text{ MPa}, \\quad \\sigma_{\\text{steel}} = n\\frac{Mc_2}{I_{\\text{tr}}} = ${f2(sigSteel)}\\text{ MPa}` },
        ],
      };
    },
  },
  {
    id: '5.2',
    category: 'composite_bending',
    chapterLink: 'ch08',
    diagram: 'composite_beam',
    modKey: 'ch08/m08_17',
    titleFa: '۵.۲: تنش در تیر مرکب متقارن ساندویچی ($M = 1.8\\text{ kN}\\cdot\\text{m}$)',
    titleEn: '5.2: Symmetric Sandwiched Composite Beam Stress (M = 1.8 kN·m)',
    statementFa: 'تیر چوبی ($50\\times 100\\text{ mm}, E_w=12\\text{ GPa}$) در طرفین چپ و راست با دو تسمه برنجی ($t = 5\\text{ mm}, h = 100\\text{ mm}, E_b=96\\text{ GPa}$) تقویت شده و تحت لنگر $M = 1.8\\text{ kN}\\cdot\\text{m}$ است. بیشینه تنش در هر ماده را محاسبه کنید.',
    statementEn: 'A wood core ($50\\times 100\\text{ mm}, E_w=12\\text{ GPa}$) is reinforced on both sides with brass strips ($5\\times 100\\text{ mm}, E_b=96\\text{ GPa}$) under $M=1.8\\text{ kN}\\cdot\\text{m}$. Find max stress in each material.',
    params: [
      { key: 'M', sym: 'M', labelFa: 'لنگر خمشی M', labelEn: 'Moment M', unit: 'kN·m', min: 0.5, max: 5.0, step: 0.1, defaultVal: 1.8 },
      { key: 'n', sym: 'n', labelFa: 'نسبت مدول E_b/E_w', labelEn: 'Modular Ratio n', unit: '-', min: 4, max: 16, step: 1, defaultVal: 8 },
    ],
    solve: (p) => {
      const bwEff = 50 + 2 * 5 * p.n;
      const Itr = (bwEff * Math.pow(100, 3)) / 12;
      const c = 50;
      const sigW = (p.M * 1e6 * c) / Itr;
      const sigB = p.n * sigW;
      return {
        answerValue: sigB,
        answerSym: '\\sigma_{\\text{brass}}',
        answerUnit: 'MPa',
        answerLabelFa: 'بیشینه تنش در تسمه برنجی (σ_brass)',
        answerLabelEn: 'Max Brass Strip Stress',
        steps: [
          { titleFa: 'گام ۱: عرض معادل مقطع همگن‌شده و I_tr', titleEn: 'Step 1: Transformed Width & I_tr', eq: `b_{\\text{eff}} = 50 + 2(${p.n})(5) = ${bwEff}\\text{ mm}, \\quad I_{\\text{tr}} = \\frac{${bwEff}(100)^3}{12} = ${f2(Itr / 1e6)}\\times 10^6\\text{ mm}^4` },
          { titleFa: 'گام ۲: بیشینه تنش در هسته چوبی و تسمه برنجی', titleEn: 'Step 2: Wood & Brass Max Stresses', eq: `\\sigma_w = ${f2(sigW)}\\text{ MPa}, \\quad \\sigma_b = n\\sigma_w = ${f2(sigB)}\\text{ MPa}` },
        ],
      };
    },
  },
  {
    id: '5.3',
    category: 'composite_bending',
    chapterLink: 'ch08',
    diagram: 'composite_beam',
    modKey: 'ch08/m08_17',
    titleFa: '۵.۳: خمش تیر بتن مسلح ترک‌خورده ($M = 25\\text{ kN}\\cdot\\text{m}$)',
    titleEn: '5.3: Reinforced Concrete Beam Cracked Section Analysis (25 kN·m)',
    statementFa: 'یک تیر بتن مسلح با عرض $b = 200\\text{ mm}$ و عمق موثر آرماتور $d = 350\\text{ mm}$ دارای میلگردهای کششی به مساحت $A_s$ و نسبت مدول $n = E_s / E_c = 9$ تحت لنگر $M = 25\\text{ kN}\\cdot\\text{m}$ است. عمق محور خنثی $x$ و تنش فولاد کششی $\\sigma_s$ را بیابید.',
    statementEn: 'A reinforced concrete beam ($b=200\\text{ mm}, d=350\\text{ mm}$, steel area $A_s, n=E_s/E_c=9$) carries $M = 25\\text{ kN}\\cdot\\text{m}$. Using cracked transformed section, find neutral axis depth $x$, max concrete stress $\\sigma_c$, and steel stress $\\sigma_s$.',
    params: [
      { key: 'M', sym: 'M', labelFa: 'لنگر خمشی M', labelEn: 'Moment M', unit: 'kN·m', min: 10, max: 60, step: 2.5, defaultVal: 25 },
      { key: 'As', sym: 'A_s', labelFa: 'مساحت میلگرد A_s', labelEn: 'Steel Area A_s', unit: 'mm²', min: 400, max: 1600, step: 50, defaultVal: 800 },
      { key: 'n', sym: 'n', labelFa: 'نسبت مدول n', labelEn: 'Modular Ratio n', unit: '-', min: 6, max: 12, step: 1, defaultVal: 9 },
    ],
    solve: (p) => {
      const b = 200;
      const d = 350;
      // 0.5*b*x^2 + n*As*x - n*As*d = 0
      const A = 0.5 * b;
      const B = p.n * p.As;
      const C = -p.n * p.As * d;
      const x = (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A);
      const Icr = (b * Math.pow(x, 3)) / 3 + p.n * p.As * Math.pow(d - x, 2);
      const sigC = (p.M * 1e6 * x) / Icr;
      const sigS = (p.n * p.M * 1e6 * (d - x)) / Icr;
      return {
        answerValue: sigS,
        answerSym: '\\sigma_s',
        answerUnit: 'MPa',
        answerLabelFa: 'تنش کششی آرماتور فولادی (σ_s)',
        answerLabelEn: 'Reinforcing Steel Stress (σ_s)',
        steps: [
          { titleFa: 'گام ۱: یافتن عمق تار خنثی مقطع ترک‌خورده', titleEn: 'Step 1: Neutral Axis Depth x', eq: `\\frac{1}{2}(200)x^2 = ${p.n}(${p.As})(350 - x) \\implies x = ${f2(x)}\\text{ mm}` },
          { titleFa: 'گام ۲: ممان اینرسی ترک‌خورده', titleEn: 'Step 2: Cracked Moment I_cr', eq: `I_{\\text{cr}} = \\frac{1}{3}bx^3 + n A_s (d-x)^2 = ${f2(Icr / 1e6)}\\times 10^6\\text{ mm}^4` },
          { titleFa: 'گام ۳: تنش فشار بتن و کشش فولاد', titleEn: 'Step 3: Concrete & Steel Stresses', eq: `\\sigma_c = ${f2(sigC)}\\text{ MPa}, \\quad \\sigma_s = n\\frac{M(d-x)}{I_{\\text{cr}}} = ${f2(sigS)}\\text{ MPa}` },
        ],
      };
    },
  },
];
