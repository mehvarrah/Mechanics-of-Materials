import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Box,
  Calculator,
  CheckCircle2,
  Compass,
  ListChecks,
  ShieldAlert,
  Sigma,
  SlidersHorizontal,
  Wrench,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { TextbookMath, RichMathText, SvgSymText } from './TextbookMath';
import { Advanced3DViewer } from './Advanced3DViewer';
import { Frame2DAnalyzer } from './Frame2DAnalyzer';
import { CantileverVideoReplica } from './CantileverVideoReplica';
import { TopicAnimationPlayer } from './TopicAnimationPlayer';
import { ADVANCED_TOPICS_GUIDES } from '../data/advanced_topics_data';

export interface AdvancedTopicSpec {
  id: string;
  num: string;
  titleFa: string;
  titleEn: string;
  prereqFa: string;
  prereqEn: string;
  summaryFa: string;
  summaryEn: string;
  assumptionsFa: string;
  assumptionsEn: string;
  equations: string[];
  refs: string;
  interactiveKind:
    | 'buckling'
    | 'energy'
    | 'failure_theories'
    | 'kt_fatigue'
    | 'fracture'
    | 'composite'
    | 'shear_center'
    | 'fem'
    | 'unsym_bend';
}

export const ADVANCED_TOPICS: AdvancedTopicSpec[] = [
  {
    id: 'buckling_columns',
    num: '01',
    titleFa: 'کمانش ستون‌ها (تحلیل اویلر و نواحی لاغری)',
    titleEn: 'Buckling of Columns (Euler Instability & Slenderness Regimes)',
    prereqFa: 'فصل‌های ۱، ۵، ۸ و پیوست A (ممان اینرسی حداقل $I_{\\min}$)',
    prereqEn: 'Chapters 1, 5, 8 & Appendix A (Min Moment of Inertia $I_{\\min}$)',
    summaryFa:
      'در اعضای فشاری لاغر، پیش از رسیدن تنش محوری به تنش تسلیم، تعادل خنثی ناپایدار شده و ستون حول محور ضعیف (حداقل $I$) دچار خمیدگی جانبی ناگهانی می‌شود.',
    summaryEn:
      'Slender compression members lose lateral bending stability prior to material yielding, buckling abruptly about the weak principal axis (minimum $I$).',
    assumptionsFa: 'ستون کاملاً مستقیم، بار محوری بدون برون‌محوری، رفتار خطی الاستیک ($\\sigma_{\\text{cr}} \\le \\sigma_{\\text{PL}}$).',
    assumptionsEn: 'Perfectly straight column, concentric axial load, linear elastic response ($\\sigma_{\\text{cr}} \\le \\sigma_{\\text{PL}}$).',
    equations: [
      'P_{\\text{cr}} = \\dfrac{\\pi^2 E\\,I_{\\min}}{(K\\,L)^2}',
      '\\sigma_{\\text{cr}} = \\dfrac{\\pi^2 E}{(K\\,L / r_{\\min})^2} \\le \\sigma_{\\text{PL}}',
    ],
    refs: 'Beer & Johnston (Mechanics of Materials, Ch. 10) · Hibbeler (Ch. 13) · MIT OCW 2.001',
    interactiveKind: 'buckling',
  },
  {
    id: 'energy_methods',
    num: '02',
    titleFa: 'روش‌های انرژی (انرژی کرنشی و کار مجازی)',
    titleEn: 'Energy Methods (Elastic Strain Energy & Virtual Work)',
    prereqFa: 'فصل‌های ۳، ۵، ۶ و ۸',
    prereqEn: 'Chapters 3, 5, 6 & 8',
    summaryFa:
      'محاسبه تغییرشکل‌ها از طریق برابر نهادن کار نیروهای خارجی ($W_e$) با انرژی کرنشی ذخیره‌شده داخلی ($U$) در کشش محوری، پیچش، خمش و برش.',
    summaryEn:
      'Determine structural deflections by equating external work ($W_e$) to total internal elastic strain energy ($U$) integrated across axial, torsional, bending, and shear modes.',
    assumptionsFa: 'رفتار خطی الاستیک بدون تلفات حرارتی یا پلاستیک؛ بارگذاری شبه‌استاتیکی.',
    assumptionsEn: 'Linearly elastic conservative system with quasi-static loading.',
    equations: [
      'U = \\int_0^L \\dfrac{N^2}{2 E A}\\,dx + \\int_0^L \\dfrac{T^2}{2 G J}\\,dx + \\int_0^L \\dfrac{M^2}{2 E I}\\,dx',
      'W_e = \\dfrac{1}{2} P\\,\\Delta = U',
    ],
    refs: 'Hibbeler (Ch. 14) · Philpot Mechanics of Materials · MIT OCW 2.002',
    interactiveKind: 'energy',
  },
  {
    id: 'castigliano',
    num: '03',
    titleFa: 'قضیه کاستیلیانو (دومین قضیه انرژی)',
    titleEn: "Castigliano's Second Theorem",
    prereqFa: 'روش‌های انرژی + دیاگرام لنگر $M(x)$ (فصل ۷ و ۱۰)',
    prereqEn: 'Energy Methods + Internal Force/Moment Equations $M(x)$',
    summaryFa:
      'مشتق جزئی انرژی کرنشی کل $U$ نسبت به یک بار متمرکز $P_i$ برابر تغییرمکان نقطه اثر در راستای همان بار است (و نسبت به لنگر متمرکز $M_j$ برابر چرخش همان نقطه).',
    summaryEn:
      'The partial derivative of total strain energy $U$ with respect to a point load $P_i$ yields the deflection at that load point along its line of action.',
    assumptionsFa: 'ماده باید از قانون هوک پیروی کند (انرژی کرنشی مساوی انرژی مکمل $U = U^*$) و تکیه‌گاه‌ها صلب باشند.',
    assumptionsEn: 'Linear elastic material ($U = U^*$) with rigid supports and small displacements.',
    equations: [
      '\\delta_i = \\dfrac{\\partial U}{\\partial P_i} = \\int_0^L \\dfrac{M(x)}{E I}\\dfrac{\\partial M(x)}{\\partial P_i}\\,dx + \\sum \\dfrac{N_k L_k}{E_k A_k}\\dfrac{\\partial N_k}{\\partial P_i}',
      '\\theta_j = \\dfrac{\\partial U}{\\partial M_j}',
    ],
    refs: 'Hibbeler (Ch. 14) · Beer & Johnston (Energy Methods)',
    interactiveKind: 'energy',
  },
  {
    id: 'stress_concentration',
    num: '04',
    titleFa: 'ضریب تمرکز تنش هندسی ($K_t$)',
    titleEn: 'Stress Concentration Factors ($K_t$)',
    prereqFa: 'فصل ۱، ۶ و ۸',
    prereqEn: 'Chapters 1, 6 & 8',
    summaryFa:
      'ناپیوستگی‌های هندسی مانند سوراخ دایره‌ای، پله شفت و شیار باعث جهش موضعی تنش ماکزیمم نسبت به تنش اسمی مقطع خالص می‌شوند: $\\sigma_{\\max} = K_t \\cdot \\sigma_{\\text{nom}}$.',
    summaryEn:
      'Geometric discontinuities (holes, fillets, grooves) amplify peak local stress above nominal net-section stress via $\\sigma_{\\max} = K_t \\cdot \\sigma_{\\text{nom}}$.',
    assumptionsFa: 'ضرایب $K_t$ خطی الاستیک هستند؛ در مواد شکل‌پذیر تحت بار استاتیکی تسلیم موضعی اثر آن را تعدیل می‌کند، اما در بارگذاری خستگی یا مواد ترد حیاتی است.',
    assumptionsEn: 'Elastic $K_t$ applies directly to brittle materials and fatigue; ductile static yielding redistributes local peaks.',
    equations: [
      '\\sigma_{\\max} = K_t\\,\\sigma_{\\text{nom}} \\;,\\quad \\sigma_{\\text{nom}} = \\dfrac{P}{(w - d)\\,t}',
      'K_t \\approx 3.0 - 3.13\\left(\\dfrac{d}{w}\\right) + 3.66\\left(\\dfrac{d}{w}\\right)^2 - 1.53\\left(\\dfrac{d}{w}\\right)^3 \\;(\\text{Finite Strip Hole})',
    ],
    refs: "Peterson's Stress Concentration Factors · Beer & Johnston (Ch. 2/4/5) · Hibbeler",
    interactiveKind: 'kt_fatigue',
  },
  {
    id: 'fatigue_sn',
    num: '05',
    titleFa: 'خستگی و حد دوام (منحنی $S\\text{–}N$)',
    titleEn: 'Fatigue Loading & $S\\text{–}N$ Endurance Limit',
    prereqFa: 'فصل ۳، ۴ و تمرکز تنش $K_t$',
    prereqEn: 'Chapters 3, 4 & Stress Concentration $K_t$',
    summaryFa:
      'تنش‌های متناوب چرخه‌ای بسیار پایین‌تر از تنش تسلیم می‌توانند پس از میلیون‌ها چرخه با جوانه‌زنی و رشد ترک موجب شکست ناگهانی شوند.',
    summaryEn:
      'Cyclic stresses well below yield strength can nucleate and propagate microcracks to sudden fatigue failure over $N$ load cycles.',
    assumptionsFa: 'دمای محیط، بدون خوردگی شدید؛ برای فولادها معمولاً زانو در $N \\approx 10^6$ چرخه (حد دوام $S_e$) مشاهده می‌شود ولی آلومینیوم حد دوام افقی ندارد.',
    assumptionsEn: 'Ferrous alloys often show an endurance knee near $10^6$ cycles; aluminum alloys lack a horizontal endurance asymptote.',
    equations: [
      'S_f(N) = a\\,N^b \\;,\\quad \\sigma_a = \\dfrac{\\sigma_{\\max}-\\sigma_{\\min}}{2} \\;,\\quad \\sigma_m = \\dfrac{\\sigma_{\\max}+\\sigma_{\\min}}{2}',
      '\\dfrac{\\sigma_a}{S_e} + \\dfrac{\\sigma_m}{S_u} = \\dfrac{1}{n} \\;(\\text{Modified Goodman})',
    ],
    refs: "Shigley's Mechanical Engineering Design · Beer & Johnston · MIT OCW 2.002",
    interactiveKind: 'kt_fatigue',
  },
  {
    id: 'fracture_mechanics',
    num: '06',
    titleFa: 'مکانیک شکست خطی الاستیک (ضریب شدت تنش $K_I$)',
    titleEn: 'Linear Elastic Fracture Mechanics (Stress Intensity $K_I$)',
    prereqFa: 'فصل ۱، ۳ و ۱۲',
    prereqEn: 'Chapters 1, 3 & 12',
    summaryFa:
      'پیش‌بینی رشد ناپایدار ترک موجود با مقایسه ضریب شدت تنش مد $I$ (بازشدگی ترک) با چقرمگی شکست ذاتی ماده ($K_{Ic}$).',
    summaryEn:
      'Predicts sudden crack propagation when Mode-$I$ stress intensity factor $K_I$ reaches critical fracture toughness $K_{Ic}$.',
    assumptionsFa: 'پلاستیسیته نوک ترک کوچک در برابر طول ترک و ابعاد قطعه (شرایط کرنش صفحه‌ای LEFM).',
    assumptionsEn: 'Small-scale yielding near crack tip under plane-strain LEFM conditions.',
    equations: [
      'K_I = Y\\,\\sigma\\,\\sqrt{\\pi\\,a} \\le K_{Ic}',
      'a_c = \\dfrac{1}{\\pi}\\left(\\dfrac{K_{Ic}}{Y\\,\\sigma}\\right)^2',
    ],
    refs: 'Anderson Fracture Mechanics · MIT OCW 2.002 · Hibbeler',
    interactiveKind: 'fracture',
  },
  {
    id: 'failure_theories',
    num: '07',
    titleFa: 'تئوری‌های گسیختگی و تسلیم (فون‌میسز، ترسکا و رانکین)',
    titleEn: 'Yield & Failure Theories (von Mises, Tresca & Rankine)',
    prereqFa: 'فصل ۴، ۱۲ و ۱۵ (تنش‌های اصلی $\\sigma_1, \\sigma_2$)',
    prereqEn: 'Chapters 4, 12 & 15 (Principal Stresses $\\sigma_1, \\sigma_2$)',
    summaryFa:
      'برای حالت‌های تنش دوبعدی و سه‌بعدی، معیارهای تسلیم (برش ماکزیمم ترسکا و انرژی اعوجاج فون‌میسز برای مواد شکل‌پذیر؛ تنش نرمال ماکزیمم برای مواد ترد) ایمنی قطعه را تعیین می‌کنند.',
    summaryEn:
      'Combines principal stresses into equivalent failure envelopes: Tresca & von Mises distortion energy for ductile metals, Maximum Normal Stress for brittle solids.',
    assumptionsFa: 'مواد همسانگرد؛ استحکام کششی و فشاری در ترسکا/فون‌میسز یکسان فرض می‌شود.',
    assumptionsEn: 'Isotropic materials; equal tensile/compressive yield assumed in Tresca/von Mises.',
    equations: [
      '\\sigma_{\\text{vM}} = \\sqrt{\\sigma_1^2 - \\sigma_1\\sigma_2 + \\sigma_2^2} \\le \\frac{\\sigma_Y}{FS}',
      '\\max\\left(|\\sigma_1|,\\,|\\sigma_2|,\\,|\\sigma_1 - \\sigma_2|\\right) \\le \\frac{\\sigma_Y}{FS} \\;(\\text{Tresca})',
    ],
    refs: 'Beer & Johnston (Ch. 7) · Philpot Mechanics of Materials · Hibbeler (Ch. 10)',
    interactiveKind: 'failure_theories',
  },
  {
    id: 'composite_materials',
    num: '08',
    titleFa: 'مکانیک مواد کامپوزیت و لمینت‌های الیاف‌تقویت‌شده',
    titleEn: 'Mechanics of Composite Materials & Anisotropic Laminae',
    prereqFa: 'فصل ۳، ۵ و ۸ (تیر مرکب)',
    prereqEn: 'Chapters 3, 5 & 8 (Composite Beams)',
    summaryFa:
      'مدل‌سازی مدول طولی و عرضی لایه‌های ارتوتروپیک (قانون مخلوط‌ها) و تبدیل سختی لایه‌های زاویه‌دار در لمینت‌ها.',
    summaryEn:
      'Models longitudinal/transverse stiffness of fiber-reinforced orthotropic laminae (Rule of Mixtures) and off-axis stiffness transformations.',
    assumptionsFa: 'چسبندگی کامل بین الیاف و ماتریس، کرنش یکسان ایزو-استرین در بارگذاری طولی.',
    assumptionsEn: 'Perfect fiber-matrix bonding; iso-strain assumption along fiber direction.',
    equations: [
      'E_1 = E_f V_f + E_m V_m \\;,\\quad \\dfrac{1}{E_2} = \\dfrac{V_f}{E_f} + \\dfrac{V_m}{E_m}',
    ],
    refs: 'Jones Mechanics of Composite Materials · MIT OCW',
    interactiveKind: 'composite',
  },
  {
    id: 'shear_center',
    num: '09',
    titleFa: 'مرکز برش در مقاطع جدارنازک باز (Shear Center)',
    titleEn: 'Shear Center of Thin-Walled Open Sections',
    prereqFa: 'فصل ۹ (شار برشی $q = VQ/I$)',
    prereqEn: 'Chapter 9 (Shear Flow $q = VQ/I$)',
    summaryFa:
      'در مقاطع غیرمتقارن باز مانند ناودانی C یا نبشی، اعمال برش از مرکز سطح باعث پیچش هم‌زمان می‌شود؛ خط عمل بار باید از نقطه «مرکز برش $e$» عبور کند تا خمش بدون پیچش رخ دهد.',
    summaryEn:
      'In open sections lacking dual symmetry (e.g., C-channels), transverse shear must pass through the shear center $e$ to produce pure bending without twisting.',
    assumptionsFa: 'ضخامت جداره بسیار کوچک‌تر از ابعاد مقطع (تغییرات ضخامتی شار برشی ناچیز).',
    assumptionsEn: 'Thin-walled open profile where shear flow integrates along wall midlines.',
    equations: [
      'q(s) = \\dfrac{V\\,Q(s)}{I_x} \\;,\\quad e = \\dfrac{b^2 h^2 t}{4 I_x} \\approx \\dfrac{3 b^2}{6 b + h} \\;(\\text{Channel})',
    ],
    refs: 'Beer & Johnston (Ch. 6) · Hibbeler (Ch. 7)',
    interactiveKind: 'shear_center',
  },
  {
    id: 'fem_basics',
    num: '10',
    titleFa: 'مبانی روش اجزای محدود (المان خرپایی $1\\text{D}$ و ماتریس سختی)',
    titleEn: 'Finite Element Method (FEM) Basics — $1\\text{D}$ Bar & Beam Elements',
    prereqFa: 'فصل ۵ و ۱۱ (مجهولات نامعین)',
    prereqEn: 'Chapters 5 & 11',
    summaryFa:
      'گسسته‌سازی سازه‌های پیوسته به گره‌ها و المان‌ها، مونتاژ ماتریس سختی سراسری $[K]\\{u\\}=\\{F\\}$ و اعمال شرایط مرزی برای حل سازه‌های نامعین پیچیده.',
    summaryEn:
      'Discretizes continuous bodies into elements, assembles global stiffness $[K]\\{u\\}=\\{F\\}$, and enforces boundary conditions to solve indeterminate structures.',
    assumptionsFa: 'جابجایی‌های کوچک خطی، تابع شکل خطی برای المان خرپا و هرمیتی درجه‌سه برای المان تیر.',
    assumptionsEn: 'Small linear displacements with piecewise polynomial interpolation.',
    equations: [
      '[k]^{(e)} = \\dfrac{E A}{L}\\begin{bmatrix} 1 & -1 \\\\ -1 & 1 \\end{bmatrix} \\;,\\quad [K]\\{u\\} = \\{F\\}',
    ],
    refs: 'Logan A First Course in Finite Element Method · MIT OCW 2.002',
    interactiveKind: 'fem',
  },
  {
    id: 'unsymmetrical_bending',
    num: '11',
    titleFa: 'خمش نامتقارن و خمش دو محوره ($M_y, M_z$ با $I_{yz} \\neq 0$)',
    titleEn: 'Unsymmetrical & Biaxial Bending ($M_y, M_z$)',
    prereqFa: 'فصل ۸ و پیوست A (ممان‌های اینرسی اصلی)',
    prereqEn: 'Chapter 8 & Appendix A (Principal Moments of Inertia)',
    summaryFa:
      'وقتی صفحه بارگذاری با محورهای اصلی اینرسی منطبق نیست، محور خنثی نسبت به بردار لنگر کج می‌شود و باید لنگر به دو محور اصلی تجزیه شود.',
    summaryEn:
      'When bending moments do not align with principal centroidal axes, decompose $M$ along principal axes $(u, v)$ where $I_{uv} = 0$; the neutral axis tilts relative to $M$.',
    assumptionsFa: 'مقطع صلب، فرض باقی‌ماندن صفحات مقطع به‌صورت تخت (برنولی-اویلر)، بدون کمانش جانبی-پیچشی.',
    assumptionsEn: 'Plane sections remain plane; lateral-torsional buckling excluded.',
    equations: [
      '\\sigma(y, z) = -\\dfrac{M_z\\,y}{I_z} + \\dfrac{M_y\\,z}{I_y} \\;\\;(\\text{Principal Axes}) \\;,\\quad \\tan\\beta = \\dfrac{I_z}{I_y}\\tan\\theta',
    ],
    refs: 'Beer & Johnston (Ch. 4) · Hibbeler (Ch. 6)',
    interactiveKind: 'unsym_bend',
  },
  {
    id: 'elastic_stability',
    num: '12',
    titleFa: 'پایداری الاستیک، فرمول سکانت و کمانش برون‌محور',
    titleEn: 'Elastic Stability, Eccentric Loading & Secant Formula',
    prereqFa: 'کمانش اویلر + بارگذاری ترکیبی (فصل ۱۵)',
    prereqEn: 'Column Buckling + Combined Loading',
    summaryFa:
      'بررسی تأثیر برون‌محوری اولیه $e$ یا انحنای اولیه در ستون‌ها؛ با افزایش بار $P$، خیز میانی به‌صورت غیرخطی رشد کرده و پیش از رسیدن به بار اویلر ممکن است تسلیم رخ دهد.',
    summaryEn:
      'Accounts for load eccentricity $e$ or initial imperfection using non-linear second-order equilibrium, yielding the Secant Formula for peak compressive stress.',
    assumptionsFa: 'برون‌محوری شناخته‌شده $e$، خیز غیرخطی اما مصالح خطی الاستیک تا رسیدن به $\\sigma_Y$.',
    assumptionsEn: 'Second-order $P\\text{–}\\delta$ geometry with linear material up to yield onset.',
    equations: [
      '\\sigma_{\\max} = \\dfrac{P}{A}\\left[1 + \\dfrac{e\\,c}{r^2}\\sec\\left(\\dfrac{L_e}{2r}\\sqrt{\\dfrac{P}{E A}}\\right)\\right]',
    ],
    refs: 'Hibbeler (Ch. 13) · Timoshenko Theory of Elastic Stability',
    interactiveKind: 'buckling',
  },
];

export const AdvancedTopicsView: React.FC<{
  langMode: LangMode;
  theme?: 'light' | 'dark';
  initialTopicId?: string;
  initialStudyTab?: 'lesson' | 'example' | 'pitfalls';
}> = ({ langMode, theme = 'light', initialTopicId = 'buckling_columns', initialStudyTab = 'lesson' }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [selectedId, setSelectedId] = useState<string>(initialTopicId);
  const [studyTab, setStudyTab] = useState<'lesson' | 'example' | 'pitfalls'>(initialStudyTab);
  const [bucklingView, setBucklingView] = useState<'2d' | '3d'>('3d');
  const [fractureView, setFractureView] = useState<'2d' | '3d'>('3d');

  // Interactive explorers state
  const [colK, setColK] = useState<number>(1.0);
  const [colE, setColE] = useState<number>(200); // GPa
  const [colSigY, setColSigY] = useState<number>(250); // MPa
  const [secantEcc_mm, setSecantEcc_mm] = useState<number>(25); // eccentricity e
  const [testSig1, setTestSig1] = useState<number>(180);
  const [testSig2, setTestSig2] = useState<number>(-90);
  const [holeDw, setHoleDw] = useState<number>(0.25);
  const [nomStress, setNomStress] = useState<number>(100);
  const [crackA_mm, setCrackA_mm] = useState<number>(12);
  const [KIc, setKIc] = useState<number>(55);
  const [energyP_kN, setEnergyP_kN] = useState<number>(15);
  const [energyL_m, setEnergyL_m] = useState<number>(3.0);
  const [energyEI, setEnergyEI] = useState<number>(12); // MN·m^2
  // Topics 08-11 interactive state
  const [compVf, setCompVf] = useState<number>(0.55);
  const [compEf_GPa, setCompEf_GPa] = useState<number>(230);
  const [compEm_GPa, setCompEm_GPa] = useState<number>(3.5);
  const [chanB_mm, setChanB_mm] = useState<number>(80);
  const [chanH_mm, setChanH_mm] = useState<number>(160);
  const [femK1, setFemK1] = useState<number>(60); // kN/mm
  const [femK2, setFemK2] = useState<number>(40); // kN/mm
  const [femP_kN, setFemP_kN] = useState<number>(120);
  const [femMode, setFemMode] = useState<'2d_frame' | '1d_bar'>('2d_frame');
  const [unsymB_mm, setUnsymB_mm] = useState<number>(60);
  const [unsymH_mm, setUnsymH_mm] = useState<number>(120);
  const [unsymThetaDeg, setUnsymThetaDeg] = useState<number>(30);

  const topic = useMemo(
    () => ADVANCED_TOPICS.find((t) => t.id === selectedId) || ADVANCED_TOPICS[0],
    [selectedId]
  );
  const richGuide = ADVANCED_TOPICS_GUIDES[topic.id];

  // Compute Failure Theory Checks
  const failureCalc = useMemo(() => {
    const vm = Math.sqrt(testSig1 ** 2 - testSig1 * testSig2 + testSig2 ** 2);
    const tresca = Math.max(Math.abs(testSig1), Math.abs(testSig2), Math.abs(testSig1 - testSig2));
    return {
      vm,
      tresca,
      fsVM: vm > 0 ? colSigY / vm : 99,
      fsTresca: tresca > 0 ? colSigY / tresca : 99,
    };
  }, [testSig1, testSig2, colSigY]);

  // Kt for finite-width tension strip with central hole
  const ktVal = 3.0 - 3.13 * holeDw + 3.66 * holeDw ** 2 - 1.53 * holeDw ** 3;
  const sigMaxHole = ktVal * nomStress;

  // Fracture Mechanics K_I (Y = 1.12 edge crack approx)
  const Y_edge = 1.12;
  const KI_val = Y_edge * nomStress * Math.sqrt(Math.PI * (crackA_mm / 1000));

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] rounded-2xl p-6 space-y-2 shadow-xs">
        <div className="text-xs font-mono-tabular font-bold text-[#D49A42]">
          {uiLang === 'fa' ? 'بخش جداگانه مباحث تکمیلی و پیشرفته (خارج از فصول ۱ تا ۱۶ هسته پایه دانشگاه عمران)' : 'Separate Advanced Topics Track (Distinct from Core Ch. 1–16)'}
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#173B59] dark:text-white">
          {langMode === 'en'
            ? 'Advanced Mechanics of Materials & Structural Stability'
            : 'مباحث پیشرفته مقاومت مصالح، پایداری سازه و معیارهای شکست'}
        </h1>
        <p className="text-xs sm:text-sm text-[#647783] dark:text-[#94A8B6] max-w-3xl">
          {langMode === 'en'
            ? 'Twelve supplementary university topics cleanly separated from the 16-chapter core curriculum, complete with prerequisites, assumptions, KaTeX equations, and interactive plot explorers.'
            : 'دوازده مبحث تکمیلی مهندسی مکانیک و عمران به‌صورت مستقل از ۱۶ فصل اصلی هسته مقاومت مصالح؛ شامل پیش‌نیازها، فرضیات اعتبار هر مدل و ابزارهای تحلیلی تعاملی.'}
        </p>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Topic Index */}
        <aside className="xl:col-span-4 bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] rounded-2xl p-3 space-y-1 shadow-xs">
          {ADVANCED_TOPICS.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-start px-3 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#173B59] text-white font-semibold'
                    : 'text-[#1A242D] dark:text-slate-300 hover:bg-[#F4F6F8] dark:hover:bg-[#173B59]/40'
                }`}
              >
                <span className={`font-mono-tabular text-[11px] shrink-0 ${active ? 'text-[#E8BA6B]' : 'text-[#173B59] dark:text-[#E1AE5F] font-bold'}`}>
                  {item.num}.
                </span>
                <span className="truncate">
                  <RichMathText text={langMode === 'en' ? item.titleEn : item.titleFa} />
                </span>
              </button>
            );
          })}
        </aside>

        {/* Right Topic Content + Interactive Explorer */}
        <div className="xl:col-span-8 space-y-5">
          <div className="bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] rounded-2xl p-6 space-y-5 shadow-xs">
            <div className="space-y-1.5 border-b border-[#647783]/15 dark:border-[#243B4E] pb-4">
              <div className="text-xs font-semibold text-[#647783] dark:text-[#94A8B6]">
                <RichMathText text={uiLang === 'fa' ? `پیش‌نیاز: ${topic.prereqFa}` : `Prerequisites: ${topic.prereqEn}`} />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-white">
                <RichMathText text={langMode === 'en' ? topic.titleEn : topic.titleFa} />
              </h2>
              {langMode === 'bi' && (
                <div className="text-xs text-[#647783] dark:text-[#94A8B6] font-medium" dir="ltr">
                  <RichMathText text={topic.titleEn} />
                </div>
              )}
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <RichMathText text={langMode === 'en' ? topic.summaryEn : topic.summaryFa} />
            </p>
            {langMode === 'bi' && (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed" dir="ltr">
                <RichMathText text={topic.summaryEn} />
              </p>
            )}

            {/* Assumptions Box */}
            <div className="bg-amber-50/75 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl p-3.5 space-y-1">
              <div className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? 'محدوده اعتبار و فرضیات مدل' : 'Model Assumptions & Boundaries'}</span>
              </div>
              <p className="text-xs text-slate-800 dark:text-slate-200">
                <RichMathText text={langMode === 'en' ? topic.assumptionsEn : topic.assumptionsFa} />
              </p>
            </div>

            {/* Governing Equations */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                <span>{uiLang === 'fa' ? 'روابط و معادلات حاکم' : 'Governing Equations'}</span>
              </div>
              <div className="space-y-2">
                {topic.equations.map((eq, idx) => (
                  <div key={idx} dir="ltr" className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex justify-center overflow-x-auto text-teal-800 dark:text-teal-300">
                    <TextbookMath expr={eq} displayMode size="sm" />
                  </div>
                ))}
              </div>
            </div>

            {/* Comprehensive 3-Tab Textbook Lesson & Worked Examples */}
            {richGuide && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {uiLang === 'fa' ? 'درسنامه جامع، تشریح پارامترها و مثال حل‌شده' : 'Comprehensive Textbook Guide, Parameters & Worked Example'}
                  </span>
                  <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
                    {[
                      {
                        id: 'lesson' as const,
                        fa: '۱. پارامترها و درسنامه جامع',
                        en: '1. Parameters & Deep Lesson',
                        icon: <Sigma className="w-3.5 h-3.5 shrink-0" />,
                      },
                      {
                        id: 'example' as const,
                        fa: '۲. روش حل و مثال عددی',
                        en: '2. Solving & Worked Example',
                        icon: <Calculator className="w-3.5 h-3.5 shrink-0" />,
                      },
                      {
                        id: 'pitfalls' as const,
                        fa: '۳. تله‌ها و کاربردها',
                        en: '3. Pitfalls & Applications',
                        icon: <AlertTriangle className="w-3.5 h-3.5 shrink-0" />,
                      },
                    ].map((tab) => {
                      const activeTab = studyTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setStudyTab(tab.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                            activeTab
                              ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
                              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {tab.icon}
                          <span>{uiLang === 'fa' ? tab.fa : tab.en}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {studyTab === 'lesson' && (
                  <div className="space-y-5">
                    {/* Parameters Glossary */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {richGuide.parameters.map((param, pIdx) => (
                        <div
                          key={pIdx}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1722] p-3.5 space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                dir="ltr"
                                className="px-2 py-0.5 rounded-lg bg-white dark:bg-[#122333] border border-teal-200 dark:border-teal-800/70 text-teal-800 dark:text-teal-300 font-semibold shrink-0"
                              >
                                <TextbookMath expr={param.symbol} displayMode={false} size="sm" />
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                                  <RichMathText text={langMode === 'en' ? param.nameEn : param.nameFa} />
                                </div>
                                {langMode === 'bi' && (
                                  <div className="text-[10px] text-teal-700 dark:text-teal-400" dir="ltr">
                                    <RichMathText text={param.nameEn} />
                                  </div>
                                )}
                              </div>
                            </div>
                            <span
                              dir="ltr"
                              className="text-[10px] font-mono-tabular px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 shrink-0"
                            >
                              {param.unit === 'بدون بعد' ? (
                                uiLang === 'fa' ? 'بدون بعد' : 'Dimensionless'
                              ) : param.unit.startsWith('\\') || param.unit.startsWith('^') ? (
                                <TextbookMath expr={param.unit} displayMode={false} size="sm" />
                              ) : (
                                param.unit
                              )}
                            </span>
                          </div>
                          {langMode !== 'en' && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              <RichMathText text={param.meaningFa} />
                            </p>
                          )}
                          {langMode !== 'fa' && (
                            <p
                              className={`leading-relaxed ${
                                langMode === 'bi'
                                  ? 'text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-800'
                                  : 'text-xs text-slate-600 dark:text-slate-300'
                              }`}
                              dir="ltr"
                            >
                              <RichMathText text={param.meaningEn} />
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Multi-section Deep Textbook Explanations */}
                    <div className="space-y-3">
                      {richGuide.lessonSections.map((sec, sIdx) => (
                        <div
                          key={sIdx}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E181D] p-4 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="text-xs sm:text-sm font-bold text-teal-800 dark:text-teal-300">
                              <RichMathText text={langMode === 'en' ? sec.titleEn : sec.titleFa} />
                            </h3>
                            {langMode === 'bi' && (
                              <span className="text-[11px] text-slate-400 font-medium" dir="ltr">
                                <RichMathText text={sec.titleEn} />
                              </span>
                            )}
                          </div>
                          {langMode !== 'en' && (
                            <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
                              <RichMathText text={sec.bodyFa} />
                            </p>
                          )}
                          {langMode !== 'fa' && (
                            <p
                              className={`leading-relaxed ${
                                langMode === 'bi'
                                  ? 'text-[11px] text-slate-500 dark:text-slate-400 pt-1.5 border-t border-slate-100 dark:border-slate-800'
                                  : 'text-xs sm:text-[13px] text-slate-700 dark:text-slate-200'
                              }`}
                              dir="ltr"
                            >
                              <RichMathText text={sec.bodyEn} />
                            </p>
                          )}
                          {sec.formula && (
                            <div
                              dir="ltr"
                              className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 flex justify-center overflow-x-auto text-teal-800 dark:text-teal-300"
                            >
                              <TextbookMath expr={sec.formula} displayMode size="sm" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {studyTab === 'example' && (
                  <div className="space-y-4">
                    {/* Solving Workflow */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
                        <ListChecks className="w-4 h-4 shrink-0" />
                        <span>{uiLang === 'fa' ? 'الگوریتم گام‌به‌گام تحلیل و حل مسائل' : 'Step-by-Step Analysis Procedure'}</span>
                      </div>
                      <ol className="space-y-1.5">
                        {(langMode === 'en' ? richGuide.solvingStepsEn : richGuide.solvingStepsFa).map((step, stIdx) => (
                          <li key={stIdx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                            <span className="w-5 h-5 rounded-full bg-teal-700 text-white font-mono-tabular text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {stIdx + 1}
                            </span>
                            <span><RichMathText text={step} /></span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* Worked Numerical Example */}
                    <div className="rounded-xl border border-teal-200 dark:border-teal-800/60 bg-teal-50/40 dark:bg-teal-950/20 p-4 space-y-3">
                      <div className="space-y-1">
                        <div className="text-xs sm:text-sm font-bold text-teal-900 dark:text-teal-200">
                          <RichMathText text={langMode === 'en' ? richGuide.workedExample.titleEn : richGuide.workedExample.titleFa} />
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                          <RichMathText text={langMode === 'en' ? richGuide.workedExample.problemEn : richGuide.workedExample.problemFa} />
                        </p>
                      </div>
                      <div className="space-y-2">
                        {richGuide.workedExample.steps.map((exStep, exIdx) => (
                          <div key={exIdx} className="bg-white dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-1.5">
                            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                              <RichMathText text={langMode === 'en' ? exStep.labelEn : exStep.labelFa} />
                            </div>
                            <div dir="ltr" className="overflow-x-auto flex justify-center text-teal-800 dark:text-teal-300">
                              <TextbookMath expr={exStep.latex} displayMode size="sm" />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex items-start gap-2 rounded-lg bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 p-3 text-xs text-emerald-950 dark:text-emerald-200 leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                        <span>
                          <RichMathText text={langMode === 'en' ? richGuide.workedExample.conclusionEn : richGuide.workedExample.conclusionFa} />
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {studyTab === 'pitfalls' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/50 dark:bg-rose-950/20 p-4 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800 dark:text-rose-300">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>{uiLang === 'fa' ? 'اشتباهات رایج و تله‌های طراحی' : 'Common Design & Exam Pitfalls'}</span>
                      </div>
                      <ul className="space-y-2">
                        {(langMode === 'en' ? richGuide.pitfallsEn : richGuide.pitfallsFa).map((pit, pIdx) => (
                          <li key={pIdx} className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed flex items-start gap-2">
                            <span className="text-rose-500 font-bold">•</span>
                            <span><RichMathText text={pit} /></span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-teal-200 dark:border-teal-800/60 bg-teal-50/40 dark:bg-teal-950/20 p-4 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
                        <Wrench className="w-4 h-4 shrink-0" />
                        <span>{uiLang === 'fa' ? 'کاربردهای واقعی در مهندسی' : 'Real-World Engineering Applications'}</span>
                      </div>
                      <ul className="space-y-2">
                        {(langMode === 'en' ? richGuide.applicationsEn : richGuide.applicationsFa).map((app, aIdx) => (
                          <li key={aIdx} className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed flex items-start gap-2">
                            <span className="text-teal-600 dark:text-teal-400 font-bold">•</span>
                            <span><RichMathText text={app} /></span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Interactive Explorer Section when available */}
            {topic.interactiveKind === 'buckling' && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-white">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    <span>
                      {selectedId === 'elastic_stability'
                        ? uiLang === 'fa'
                          ? 'پایداری الاستیک سه‌بعدی و فرمول سکانت برون‌محور'
                          : '3D Elastic Stability & Eccentric Secant Buckling'
                        : uiLang === 'fa'
                        ? 'نمودار تنش بحرانی اویلر و شبیه‌ساز سه‌بعدی کمانش ستون'
                        : 'Euler Critical Stress Curve & 3D Buckling Simulator'}
                    </span>
                  </div>
                  <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setBucklingView('3d')}
                      className={`px-2.5 py-1 rounded text-[11px] flex items-center gap-1 cursor-pointer ${
                        bucklingView === '3d' ? 'bg-teal-700 text-white' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Box className="w-3 h-3" />
                      <span>{uiLang === 'fa' ? '۳D سه‌بعدی' : '3D Model'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBucklingView('2d')}
                      className={`px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                        bucklingView === '2d' ? 'bg-teal-700 text-white' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {uiLang === 'fa' ? '۲D نمودار اویلر' : '2D Euler Curve'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  <div className="lg:col-span-7 space-y-3">
                    {bucklingView === '3d' ? (
                      <Advanced3DViewer mode="buckling" langMode={langMode} colK={colK} theme={theme} />
                    ) : (
                      <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                        <svg viewBox="0 0 310 200" className="sm:col-span-8 w-full h-auto select-none">
                          <line x1="42" y1="165" x2="292" y2="165" className="stroke-slate-500" strokeWidth="1.8" />
                          <line x1="42" y1="165" x2="42" y2="22" className="stroke-slate-500" strokeWidth="1.8" />
                          {(() => {
                            const yY = 165 - Math.min(130, (colSigY / 450) * 130);
                            const cc = Math.sqrt((2 * Math.PI ** 2 * colE * 1000) / colSigY);
                            const pts: string[] = [];
                            for (let sr = 35; sr <= 200; sr += 5) {
                              const sig = Math.min(450, (Math.PI ** 2 * colE * 1000) / (sr ** 2));
                              const px = 42 + (sr / 210) * 240;
                              const py = 165 - (sig / 450) * 130;
                              pts.push(`${pts.length === 0 ? 'M' : 'L'} ${px.toFixed(1)},${py.toFixed(1)}`);
                            }
                            const xTransition = 42 + (Math.min(200, cc) / 210) * 240;
                            return (
                              <>
                                <line x1="42" y1={yY} x2={xTransition} y2={yY} className="stroke-amber-500" strokeWidth="2.5" strokeDasharray="5 3" />
                                <path d={pts.join(' ')} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.8" />
                                <text x="48" y={yY - 6} className="fill-amber-600 dark:fill-amber-300 font-mono-tabular text-[10px] font-bold">
                                  σ_Y = {colSigY} MPa
                                </text>
                                <text x="292" y="184" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[10px]">
                                  KL/r (Cc ≈ {cc.toFixed(0)})
                                </text>
                              </>
                            );
                          })()}
                        </svg>
                        <svg viewBox="0 0 110 200" className="sm:col-span-4 w-full h-40 select-none">
                          <line x1="55" y1="30" x2="55" y2="175" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="1.2" />
                          {(() => {
                            const modePts: string[] = [];
                            for (let i = 0; i <= 20; i++) {
                              const s = i / 20;
                              const yy = 175 - s * 140;
                              const sway =
                                colK === 0.5
                                  ? 18 * 0.5 * (1 - Math.cos(2 * Math.PI * s))
                                  : colK === 2.0
                                  ? 22 * (1 - Math.cos((Math.PI * s) / 2))
                                  : colK === 0.7
                                  ? 18 * Math.sin(Math.PI * s) * s
                                  : 20 * Math.sin(Math.PI * s);
                              modePts.push(`${modePts.length === 0 ? 'M' : 'L'} ${(55 + sway).toFixed(1)},${yy.toFixed(1)}`);
                            }
                            return (
                              <path d={modePts.join(' ')} fill="none" className="stroke-rose-500" strokeWidth="3.2" strokeLinecap="round" />
                            );
                          })()}
                          <line x1="35" y1="175" x2="75" y2="175" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="3" />
                          <text x="55" y="18" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">
                            K = {colK}
                          </text>
                          <text x="55" y="192" textAnchor="middle" className="fill-slate-500 font-mono-tabular text-[9px]">
                            P_ratio = {(1 / (colK * colK)).toFixed(2)}×
                          </text>
                        </svg>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 space-y-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex justify-between"><span>E</span><span dir="ltr" className="font-mono-tabular font-bold">{colE} GPa</span></div>
                      <input type="range" min={60} max={220} step={10} value={colE} onChange={(e) => setColE(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between"><span><RichMathText text="σ_Y" /></span><span dir="ltr" className="font-mono-tabular font-bold">{colSigY} MPa</span></div>
                      <input type="range" min={150} max={450} step={25} value={colSigY} onChange={(e) => setColSigY(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                    </div>
                    {selectedId === 'elastic_stability' && (() => {
                      // Secant example: A = 2500 mm2, c/r^2 = 0.04 mm^-1, P = 140 kN, Le/r = 90
                      const sigmaAvg = 140e3 / 2500;
                      const arg = Math.min(1.45, (90 / 2) * Math.sqrt(sigmaAvg / (colE * 1000)));
                      const secMax = sigmaAvg * (1 + secantEcc_mm * 0.04 * (1 / Math.cos(arg)));
                      return (
                        <div className="space-y-1.5 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5">
                          <div className="flex justify-between">
                            <span>{uiLang === 'fa' ? 'برون‌محوری e' : 'Eccentricity e'}</span>
                            <span dir="ltr" className="font-mono-tabular font-bold">{secantEcc_mm} mm</span>
                          </div>
                          <input type="range" min={0} max={60} step={5} value={secantEcc_mm} onChange={(e) => setSecantEcc_mm(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
                          <div dir="ltr" className="font-mono-tabular text-[11px] font-bold text-rose-600 dark:text-rose-400">
                            σ_max (Secant) = {secMax.toFixed(1)} MPa {secMax > colSigY ? '> σ_Y!' : '≤ σ_Y'}
                          </div>
                        </div>
                      );
                    })()}
                    <div className="space-y-1">
                      <div className="flex justify-between"><span>{uiLang === 'fa' ? 'ضریب تکیه‌گاه K' : 'Factor K'}</span><span dir="ltr" className="font-mono-tabular font-bold">{colK}</span></div>
                      <div className="flex gap-1">
                        {[0.5, 0.7, 1.0, 2.0].map((kVal) => (
                          <button key={kVal} type="button" onClick={() => setColK(kVal)} className={`flex-1 py-1 rounded text-[11px] font-mono-tabular cursor-pointer ${colK === kVal ? 'bg-teal-700 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                            K={kVal}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {topic.interactiveKind === 'energy' && (() => {
              const tipDefMm = ((energyP_kN * 1e3) * (energyL_m * 1000) ** 3) / (3 * energyEI * 1e12);
              const uStrainJ = 0.5 * (energyP_kN * 1e3) * (tipDefMm / 1000);
              const tipDipPx = Math.min(44, Math.max(4, tipDefMm * 1.1));
              return (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                    <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    <span>{uiLang === 'fa' ? 'آزمایشگاه انرژی کرنشی و قضیه کاستیلیانو (تیر طره‌ای)' : "Interactive Energy & Castigliano's Theorem Explorer"}</span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                    <div className="lg:col-span-7 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                      <svg viewBox="0 0 360 150" className="w-full h-36 select-none">
                        <rect x="28" y="34" width="14" height="72" className="fill-slate-400 dark:fill-slate-600" />
                        <line x1="42" y1="62" x2="310" y2="62" strokeDasharray="5 3" className="stroke-slate-400" strokeWidth="1.5" />
                        <path
                          d={`M 42,62 Q 185,62 310,${62 + tipDipPx}`}
                          fill="none"
                          className="stroke-teal-700 dark:stroke-teal-400"
                          strokeWidth="4"
                        />
                        <line x1="310" y1="16" x2="310" y2={58 + tipDipPx} className="stroke-amber-600" strokeWidth="2.8" />
                        <polygon points={`305,${52 + tipDipPx} 315,${52 + tipDipPx} 310,${61 + tipDipPx}`} className="fill-amber-600" />
                        <text x="318" y="28" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                          P={energyP_kN} kN
                        </text>
                        <text x="176" y="136" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-bold">
                          δ = PL³/(3EI) = {tipDefMm.toFixed(2)} mm · U = ½Pδ = {uStrainJ.toFixed(1)} J
                        </text>
                      </svg>
                    </div>
                    <div className="lg:col-span-5 space-y-2.5 text-xs">
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>P</span><span dir="ltr" className="font-mono-tabular font-bold">{energyP_kN} kN</span></div>
                        <input type="range" min={5} max={45} step={2.5} value={energyP_kN} onChange={(e) => setEnergyP_kN(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>L</span><span dir="ltr" className="font-mono-tabular font-bold">{energyL_m.toFixed(1)} m</span></div>
                        <input type="range" min={1.5} max={5.0} step={0.5} value={energyL_m} onChange={(e) => setEnergyL_m(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>EI</span><span dir="ltr" className="font-mono-tabular font-bold">{energyEI} MN·m²</span></div>
                        <input type="range" min={4} max={24} step={2} value={energyEI} onChange={(e) => setEnergyEI(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                      </div>
                    </div>
                  </div>
                  <div className="pt-2">
                    <CantileverVideoReplica langMode={langMode} compact />
                  </div>
                </div>
              );
            })()}

            {topic.interactiveKind === 'failure_theories' && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                  <Compass className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  <span>{uiLang === 'fa' ? 'مقایسه سطح تسلیم فون‌میسز (بیضی) و ترسکا (شش‌ضلعی)' : 'Tresca Hexagon vs von Mises Ellipse Explorer'}</span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  <div className="lg:col-span-6 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <svg viewBox="-150 -150 300 300" className="w-full max-w-[260px] mx-auto h-auto select-none">
                      <line x1="-135" y1="0" x2="135" y2="0" className="stroke-slate-400" strokeWidth="1" />
                      <line x1="0" y1="-135" x2="0" y2="135" className="stroke-slate-400" strokeWidth="1" />
                      {/* Tresca Hexagon scaled to R=90 (= sigma_Y) */}
                      <polygon points="90,0 90,-90 0,-90 -90,0 -90,90 0,90" fill="none" className="stroke-amber-600" strokeWidth="2.2" strokeDasharray="5 3" />
                      {/* von Mises Ellipse */}
                      <ellipse cx="0" cy="0" rx="127" ry="73.5" transform="rotate(-45)" fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" />
                      {/* User Principal Stress Point */}
                      {(() => {
                        const scale = 90 / colSigY;
                        const px = Math.max(-130, Math.min(130, testSig1 * scale));
                        const py = Math.max(-130, Math.min(130, -testSig2 * scale));
                        return <circle cx={px} cy={py} r="6" className={failureCalc.fsVM < 1 ? 'fill-rose-600 stroke-white' : 'fill-amber-500 stroke-white'} strokeWidth="2" />;
                      })()}
                      <text x="118" y="-6" className="fill-slate-500 text-[10px] font-mono">σ₁</text>
                      <text x="6" y="-122" className="fill-slate-500 text-[10px] font-mono">σ₂</text>
                    </svg>
                  </div>
                  <div className="lg:col-span-6 space-y-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex justify-between"><span>σ₁</span><span dir="ltr" className="font-mono-tabular font-bold">{testSig1} MPa</span></div>
                      <input type="range" min={-300} max={300} step={10} value={testSig1} onChange={(e) => setTestSig1(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between"><span>σ₂</span><span dir="ltr" className="font-mono-tabular font-bold">{testSig2} MPa</span></div>
                      <input type="range" min={-300} max={300} step={10} value={testSig2} onChange={(e) => setTestSig2(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between"><span><RichMathText text="σ_Y" /></span><span dir="ltr" className="font-mono-tabular font-bold">{colSigY} MPa</span></div>
                      <input type="range" min={150} max={450} step={25} value={colSigY} onChange={(e) => setColSigY(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1 font-mono-tabular">
                      <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5">
                        <div className="text-[10px] text-slate-500">von Mises FS</div>
                        <div className={`text-sm font-bold ${failureCalc.fsVM < 1 ? 'text-rose-600' : 'text-teal-700 dark:text-teal-400'}`}>
                          {failureCalc.fsVM.toFixed(2)} (σ<sub>vM</sub>={failureCalc.vm.toFixed(0)} MPa)
                        </div>
                      </div>
                      <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5">
                        <div className="text-[10px] text-slate-500">Tresca FS</div>
                        <div className={`text-sm font-bold ${failureCalc.fsTresca < 1 ? 'text-rose-600' : 'text-amber-600 dark:text-amber-400'}`}>
                          {failureCalc.fsTresca.toFixed(2)} (max={failureCalc.tresca.toFixed(0)} MPa)
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {topic.interactiveKind === 'kt_fatigue' && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                  <div className="lg:col-span-5 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <svg viewBox="0 0 260 120" className="w-full h-28 select-none">
                      <rect x="42" y="20" width="176" height="80" rx="4" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
                      <circle cx="130" cy="60" r={8 + holeDw * 28} className="fill-white dark:fill-[#0B1722] stroke-rose-500" strokeWidth="2.4" />
                      <line x1="130" y1={60 - (8 + holeDw * 28)} x2="130" y2="20" strokeDasharray="3 2" className="stroke-rose-500" strokeWidth="1.5" />
                      <line x1="130" y1={60 + (8 + holeDw * 28)} x2="130" y2="100" strokeDasharray="3 2" className="stroke-rose-500" strokeWidth="1.5" />
                      <text x="130" y="14" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">
                        <SvgSymText text={`K_t = ${ktVal.toFixed(2)} · σ_max = ${sigMaxHole.toFixed(0)} MPa`} />
                      </text>
                    </svg>
                  </div>
                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex justify-between"><span>d / w</span><span dir="ltr" className="font-mono-tabular font-bold">{holeDw.toFixed(2)}</span></div>
                      <input type="range" min={0.05} max={0.65} step={0.05} value={holeDw} onChange={(e) => setHoleDw(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between"><span><RichMathText text="σ_nom" /></span><span dir="ltr" className="font-mono-tabular font-bold">{nomStress} MPa</span></div>
                      <input type="range" min={20} max={250} step={10} value={nomStress} onChange={(e) => setNomStress(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                    </div>
                    <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 font-mono-tabular">
                      <div className="text-[11px] text-slate-500">K<sub>t</sub> = {ktVal.toFixed(2)}</div>
                      <div className="text-base font-bold text-rose-600 dark:text-rose-400">σ<sub>max</sub> = {sigMaxHole.toFixed(1)} MPa</div>
                    </div>
                  </div>
                </div>
                <div className="pt-2">
                  <TopicAnimationPlayer topicId="ch04" langMode={langMode} compact />
                </div>
              </div>
            )}

            {topic.interactiveKind === 'fracture' && (() => {
              const aCritMm = ((KIc / (Y_edge * nomStress)) ** 2 / Math.PI) * 1000;
              return (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-white">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                      <span>{uiLang === 'fa' ? 'شبیه‌ساز بازشدگی ترک مد I و آستانه شکست بحرانی' : 'Mode-I Crack Opening & Fracture Toughness Threshold'}</span>
                    </div>
                    <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setFractureView('3d')}
                        className={`px-2.5 py-1 rounded text-[11px] flex items-center gap-1 cursor-pointer ${
                          fractureView === '3d' ? 'bg-teal-700 text-white' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <Box className="w-3 h-3" />
                        <span>{uiLang === 'fa' ? '۳D بازشدگی ترک' : '3D Crack Tip'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFractureView('2d')}
                        className={`px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                          fractureView === '2d' ? 'bg-teal-700 text-white' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {uiLang === 'fa' ? '۲D مقطع ورق' : '2D Edge Crack'}
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                    <div className="lg:col-span-6">
                      {fractureView === '3d' ? (
                        <Advanced3DViewer
                          mode="fracture"
                          langMode={langMode}
                          crackRatio={Math.min(1.5, Math.max(0.15, KI_val / KIc))}
                          theme={theme}
                        />
                      ) : (
                        <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                          <svg viewBox="0 0 260 120" className="w-full h-36 select-none">
                            <rect x="70" y="16" width="120" height="88" rx="4" className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
                            <polygon points={`70,56 ${70 + Math.min(82, crackA_mm * 2)},60 70,64`} className="fill-rose-600" />
                            <circle cx={70 + Math.min(82, crackA_mm * 2)} cy="60" r="8" className={KI_val >= KIc ? 'fill-rose-500/35 stroke-rose-500' : 'fill-amber-400/30 stroke-amber-500'} strokeWidth="1.5" />
                            <text x="130" y="115" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[10px]">
                              <SvgSymText text={`a = ${crackA_mm} mm · a_crit = ${aCritMm.toFixed(1)} mm`} />
                            </text>
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="lg:col-span-6 space-y-3 text-xs">
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>{uiLang === 'fa' ? 'طول ترک a' : 'Crack Length a'}</span><span dir="ltr" className="font-mono-tabular font-bold">{crackA_mm} mm</span></div>
                        <input type="range" min={2} max={40} step={1} value={crackA_mm} onChange={(e) => setCrackA_mm(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span><RichMathText text="K_Ic" /></span><span dir="ltr" className="font-mono-tabular font-bold">{KIc} MPa√m</span></div>
                        <input type="range" min={20} max={110} step={5} value={KIc} onChange={(e) => setKIc(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                      </div>
                      <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 font-mono-tabular">
                        <div className="text-[11px] text-slate-500">K<sub>I</sub> = {KI_val.toFixed(1)} MPa√m · a<sub>c</sub> = {aCritMm.toFixed(1)} mm</div>
                        <div className={`text-sm font-bold ${KI_val >= KIc ? 'text-rose-600' : 'text-teal-700 dark:text-teal-400'}`}>
                          {KI_val >= KIc ? (uiLang === 'fa' ? 'رشد ناپایدار ترک!' : 'Unstable Fracture!') : uiLang === 'fa' ? <>ایمن (K<sub>I</sub> &lt; K<sub>Ic</sub>)</> : <>Safe (K<sub>I</sub> &lt; K<sub>Ic</sub>)</>}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {topic.interactiveKind === 'composite' && (() => {
              const E1 = compEf_GPa * compVf + compEm_GPa * (1 - compVf);
              const E2 = 1 / (compVf / compEf_GPa + (1 - compVf) / compEm_GPa);
              const e1Pts: string[] = [];
              const e2Pts: string[] = [];
              for (let i = 0; i <= 20; i++) {
                const vf = i / 20;
                const val1 = compEf_GPa * vf + compEm_GPa * (1 - vf);
                const val2 = 1 / (vf / compEf_GPa + (1 - vf) / compEm_GPa);
                const px = 42 + vf * 240;
                const py1 = 165 - Math.min(130, (val1 / Math.max(250, compEf_GPa)) * 130);
                const py2 = 165 - Math.min(130, (val2 / Math.max(250, compEf_GPa)) * 130);
                e1Pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)},${py1.toFixed(1)}`);
                e2Pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)},${py2.toFixed(1)}`);
              }
              const mx = 42 + compVf * 240;
              const my1 = 165 - Math.min(130, (E1 / Math.max(250, compEf_GPa)) * 130);
              return (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                    <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    <span>{uiLang === 'fa' ? 'آزمایشگاه قانون مخلوط‌های کامپوزیت (سختی طولی E₁ و عرضی E₂)' : 'Composite Rule of Mixtures Explorer (E₁ Longitudinal vs E₂ Transverse)'}</span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                    <div className="lg:col-span-7 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                      <svg viewBox="0 0 310 195" className="w-full h-44 select-none">
                        <line x1="42" y1="165" x2="290" y2="165" className="stroke-slate-500" strokeWidth="1.6" />
                        <line x1="42" y1="165" x2="42" y2="24" className="stroke-slate-500" strokeWidth="1.6" />
                        <path d={e1Pts.join(' ')} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.8" />
                        <path d={e2Pts.join(' ')} fill="none" className="stroke-amber-500" strokeWidth="2.4" strokeDasharray="5 3" />
                        <circle cx={mx} cy={my1} r="5" className="fill-rose-600 stroke-white" strokeWidth="1.5" />
                        <text x="52" y="34" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[10px] font-bold">
                          E₁ = {E1.toFixed(1)} GPa · E₂ = {E2.toFixed(2)} GPa
                        </text>
                        <text x="285" y="182" textAnchor="end" className="fill-slate-500 font-mono-tabular text-[10px]">
                          <SvgSymText text={`V_f = ${(compVf * 100).toFixed(0)}%`} />
                        </text>
                      </svg>
                    </div>
                    <div className="lg:col-span-5 space-y-2.5 text-xs">
                      <div className="space-y-1">
                        <div className="flex justify-between"><span><RichMathText text="V_f" /></span><span dir="ltr" className="font-mono-tabular font-bold">{(compVf * 100).toFixed(0)}%</span></div>
                        <input type="range" min={0.1} max={0.8} step={0.05} value={compVf} onChange={(e) => setCompVf(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span><RichMathText text="E_f (Fiber)" /></span><span dir="ltr" className="font-mono-tabular font-bold">{compEf_GPa} GPa</span></div>
                        <input type="range" min={70} max={380} step={10} value={compEf_GPa} onChange={(e) => setCompEf_GPa(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span><RichMathText text="E_m (Matrix)" /></span><span dir="ltr" className="font-mono-tabular font-bold">{compEm_GPa.toFixed(1)} GPa</span></div>
                        <input type="range" min={2.0} max={8.0} step={0.5} value={compEm_GPa} onChange={(e) => setCompEm_GPa(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                      </div>
                    </div>
                  </div>
                  <div className="pt-2">
                    <TopicAnimationPlayer topicId="rc_flow" langMode={langMode} compact />
                  </div>
                </div>
              );
            })()}

            {topic.interactiveKind === 'shear_center' && (() => {
              const e_mm = (3 * chanB_mm * chanB_mm) / (6 * chanB_mm + chanH_mm);
              const eScale = Math.min(62, Math.max(12, e_mm * 1.1));
              const bScale = Math.min(80, Math.max(28, chanB_mm * 0.72));
              const hHalf = Math.min(54, Math.max(26, chanH_mm * 0.28));
              return (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                    <Compass className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    <span>{uiLang === 'fa' ? 'تعیین موقعیت مرکز برش ناودانی (e = 3b² / (6b + h))' : 'C-Channel Shear Center Offset Explorer'}</span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                    <div className="lg:col-span-6 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                      <svg viewBox="0 0 280 155" className="w-full h-36 select-none">
                        <line x1="40" y1="78" x2="250" y2="78" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="1" />
                        <polyline
                          points={`${140 + bScale},${78 - hHalf} 140,${78 - hHalf} 140,${78 + hHalf} ${140 + bScale},${78 + hHalf}`}
                          fill="none"
                          className="stroke-teal-700 dark:stroke-teal-400"
                          strokeWidth="7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {/* Shear Center S to the left of web */}
                        <circle cx={140 - eScale} cy="78" r="5.5" className="fill-rose-600 stroke-white" strokeWidth="1.5" />
                        <line x1={140 - eScale} y1="22" x2={140 - eScale} y2="68" className="stroke-rose-600" strokeWidth="2.2" />
                        <polygon points={`${140 - eScale - 4},64 ${140 - eScale + 4},64 ${140 - eScale},72`} className="fill-rose-600" />
                        <text x={140 - eScale} y="16" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">
                          V (S) · e = {e_mm.toFixed(1)} mm
                        </text>
                      </svg>
                    </div>
                    <div className="lg:col-span-6 space-y-3 text-xs">
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>{uiLang === 'fa' ? 'عرض بال b' : 'Flange Width b'}</span><span dir="ltr" className="font-mono-tabular font-bold">{chanB_mm} mm</span></div>
                        <input type="range" min={35} max={120} step={5} value={chanB_mm} onChange={(e) => setChanB_mm(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>{uiLang === 'fa' ? 'ارتفاع جان h' : 'Web Height h'}</span><span dir="ltr" className="font-mono-tabular font-bold">{chanH_mm} mm</span></div>
                        <input type="range" min={80} max={240} step={10} value={chanH_mm} onChange={(e) => setChanH_mm(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                      </div>
                      <div dir="ltr" className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 font-mono-tabular text-xs font-bold text-teal-700 dark:text-teal-300">
                        e = 3b²/(6b + h) = {e_mm.toFixed(2)} mm
                      </div>
                    </div>
                  </div>
                  <div className="pt-2">
                    <TopicAnimationPlayer topicId="ch09" langMode={langMode} compact />
                  </div>
                </div>
              );
            })()}

            {topic.interactiveKind === 'fem' && (() => {
              // 2-element 1D bar: node 1 fixed, load P at node 3 -> u2 = P/k1, u3 = P*(1/k1 + 1/k2)
              const u2_mm = femP_kN / femK1;
              const u3_mm = femP_kN * (1 / femK1 + 1 / femK2);
              const shift2 = Math.min(24, u2_mm * 4.5);
              const shift3 = Math.min(54, u3_mm * 4.5);
              return (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-white">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                      <span>
                        {femMode === '2d_frame'
                          ? uiLang === 'fa'
                            ? 'شبیه‌ساز المان محدود قاب و خرپای دوبعدی (Direct Stiffness)'
                            : 'Interactive 2D Frame & Truss Direct Stiffness FEA Lab'
                          : uiLang === 'fa'
                          ? 'حل‌گر زنده المان محدود دوالمانه ۱D ([K]{u}={F})'
                          : 'Live 2-Element 1D Bar FEM Solver ([K]{u}={F})'}
                      </span>
                    </div>
                    <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setFemMode('2d_frame')}
                        className={`px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                          femMode === '2d_frame' ? 'bg-teal-700 text-white' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {uiLang === 'fa' ? 'قاب و خرپای ۲D' : '2D Frame & Truss'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setFemMode('1d_bar')}
                        className={`px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                          femMode === '1d_bar' ? 'bg-teal-700 text-white' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {uiLang === 'fa' ? 'میله دوالمانه ۱D' : '1D 2-Element Bar'}
                      </button>
                    </div>
                  </div>
                  {femMode === '2d_frame' ? (
                    <Frame2DAnalyzer langMode={langMode} compact />
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                      <div className="lg:col-span-6 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
                        <svg viewBox="0 0 280 110" className="w-full h-28 select-none">
                          <rect x="20" y="25" width="12" height="60" className="fill-slate-400 dark:fill-slate-600" />
                          <rect x="32" y="42" width={85 + shift2} height="26" className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
                          <rect x={117 + shift2} y="47" width={85 + (shift3 - shift2)} height="16" className="fill-amber-500/25 stroke-amber-500" strokeWidth="2" />
                          <circle cx="32" cy="55" r="4" className="fill-slate-700 dark:fill-white" />
                          <circle cx={117 + shift2} cy="55" r="4.5" className="fill-teal-700 dark:fill-teal-300" />
                          <circle cx={202 + shift3} cy="55" r="4.5" className="fill-rose-600" />
                          <line x1={202 + shift3} y1="55" x2={252 + shift3 * 0.3} y2="55" className="stroke-rose-600" strokeWidth="2.4" />
                          <text x="140" y="96" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 font-mono-tabular text-[10px] font-bold">
                            u₂ = {u2_mm.toFixed(2)} mm · u₃ = {u3_mm.toFixed(2)} mm
                          </text>
                        </svg>
                      </div>
                      <div className="lg:col-span-6 space-y-2.5 text-xs">
                        <div className="space-y-1">
                          <div className="flex justify-between"><span>k₁ = (EA/L)₁</span><span dir="ltr" className="font-mono-tabular font-bold">{femK1} kN/mm</span></div>
                          <input type="range" min={20} max={120} step={5} value={femK1} onChange={(e) => setFemK1(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between"><span>k₂ = (EA/L)₂</span><span dir="ltr" className="font-mono-tabular font-bold">{femK2} kN/mm</span></div>
                          <input type="range" min={20} max={120} step={5} value={femK2} onChange={(e) => setFemK2(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between"><span>F₃ = P</span><span dir="ltr" className="font-mono-tabular font-bold">{femP_kN} kN</span></div>
                          <input type="range" min={20} max={240} step={10} value={femP_kN} onChange={(e) => setFemP_kN(Number(e.target.value))} className="w-full accent-rose-600 cursor-pointer" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {topic.interactiveKind === 'unsym_bend' && (() => {
              const Iz = (unsymB_mm * unsymH_mm ** 3) / 12;
              const Iy = (unsymH_mm * unsymB_mm ** 3) / 12;
              const thRad = (unsymThetaDeg * Math.PI) / 180;
              const betaRad = Math.atan((Iz / Iy) * Math.tan(thRad));
              const betaDeg = (betaRad * 180) / Math.PI;
              const rx = Math.min(48, Math.max(18, unsymB_mm * 0.45));
              const ry = Math.min(58, Math.max(24, unsymH_mm * 0.42));
              return (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                    <Compass className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                    <span><RichMathText text={uiLang === 'fa' ? 'انحراف محور خنثی در خمش نامتقارن ($\\tan\\beta = (I_z/I_y)\\tan\\theta$)' : 'Unsymmetrical Bending Neutral-Axis Rotation Explorer'} /></span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                    <div className="lg:col-span-6 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                      <svg viewBox="-110 -85 220 170" className="w-full h-40 select-none">
                        <rect x={-rx} y={-ry} width={2 * rx} height={2 * ry} className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
                        <line x1="-85" y1="0" x2="85" y2="0" strokeDasharray="3 3" className="stroke-slate-400" strokeWidth="1" />
                        <line x1="0" y1="-70" x2="0" y2="70" strokeDasharray="3 3" className="stroke-slate-400" strokeWidth="1" />
                        {/* Tilted Neutral Axis beta */}
                        <line
                          x1={-80 * Math.cos(betaRad)}
                          y1={80 * Math.sin(betaRad)}
                          x2={80 * Math.cos(betaRad)}
                          y2={-80 * Math.sin(betaRad)}
                          className="stroke-rose-600"
                          strokeWidth="2.6"
                        />
                        {/* Moment Vector M at angle theta */}
                        <line
                          x1="0"
                          y1="0"
                          x2={64 * Math.cos(thRad)}
                          y2={-64 * Math.sin(thRad)}
                          className="stroke-amber-500"
                          strokeWidth="2.8"
                        />
                        <text x="-102" y="-68" className="fill-amber-600 dark:fill-amber-300 font-mono-tabular text-[10px] font-bold">
                          M θ = {unsymThetaDeg}°
                        </text>
                        <text x="-102" y="76" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">
                          <SvgSymText text={`N.A. β = ${betaDeg.toFixed(1)}° (I_z/I_y = ${(Iz / Iy).toFixed(2)})`} />
                        </text>
                      </svg>
                    </div>
                    <div className="lg:col-span-6 space-y-2.5 text-xs">
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>{uiLang === 'fa' ? 'زاویه لنگر θ' : 'Moment Angle θ'}</span><span dir="ltr" className="font-mono-tabular font-bold">{unsymThetaDeg}°</span></div>
                        <input type="range" min={5} max={80} step={5} value={unsymThetaDeg} onChange={(e) => setUnsymThetaDeg(Number(e.target.value))} className="w-full accent-amber-500 cursor-pointer" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>{uiLang === 'fa' ? 'عرض b' : 'Width b'}</span><span dir="ltr" className="font-mono-tabular font-bold">{unsymB_mm} mm</span></div>
                        <input type="range" min={30} max={120} step={10} value={unsymB_mm} onChange={(e) => setUnsymB_mm(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between"><span>{uiLang === 'fa' ? 'ارتفاع h' : 'Height h'}</span><span dir="ltr" className="font-mono-tabular font-bold">{unsymH_mm} mm</span></div>
                        <input type="range" min={40} max={160} step={10} value={unsymH_mm} onChange={(e) => setUnsymH_mm(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
                      </div>
                    </div>
                  </div>
                  <div className="pt-2">
                    <TopicAnimationPlayer topicId="ch08" langMode={langMode} compact />
                  </div>
                </div>
              );
            })()}

            {/* References Footer */}
            <div className="text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3 font-mono-tabular" dir="ltr">
              Sources: {topic.refs}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
