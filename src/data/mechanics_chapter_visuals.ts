export interface MechanicsChapterPhoto {
  src: string;
  titleFa: string;
  titleEn: string;
  captionFa: string;
  captionEn: string;
  calloutFa: string;
  calloutEn: string;
}

export interface MechanicsChapterDiagramMeta {
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  captionFa: string;
  captionEn: string;
}

export interface MechanicsChapterTableRow {
  cellsFa: string[];
  cellsEn: string[];
  highlight?: boolean;
}

export interface MechanicsChapterTable {
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  headersFa: string[];
  headersEn: string[];
  rows: MechanicsChapterTableRow[];
  noteFa?: string;
  noteEn?: string;
}

export interface MechanicsChapterVisualPack {
  chapterId: string;
  photo: MechanicsChapterPhoto;
  diagram: MechanicsChapterDiagramMeta;
  table: MechanicsChapterTable;
}

export const MECHANICS_CHAPTER_VISUALS: Record<string, MechanicsChapterVisualPack> = {
  ch01: {
    chapterId: 'ch01',
    photo: {
      src: '/images/mechanics/mech_axial_clevis_test.webp',
      titleFa: 'آزمایشگاه واقعی اتصال چنگکی دوبرشی و ورق سوراخ‌دار',
      titleEn: 'Laboratory View: Double-Shear Clevis Pin & Perforated Tension Bar',
      captionFa:
        'در یک اتصال پینی چنگکی تحت کشش، هم‌زمان تنش نرمال خالص کنار سوراخ ورق، برش مضاعف روی دو مقطع پین و تنش اتکایی تماسی در دیواره سوراخ فعال می‌شوند.',
      captionEn:
        'A single tensile load in a clevis joint triggers gross/net plate tension, double pin shear across two planes, and projected bearing contact stress simultaneously.',
      calloutFa: 'نکته کلیدی: اگر پین از میان دو گوشواره بالا و پایین عبور کند، نیرو بین دو سطح تقسیم شده و برش مضاعف ($V = P/2$) رخ می‌دهد.',
      calloutEn: 'Key insight: When a pin bridges an inner blade and two fork ears, two parallel shear planes share the load ($V = P/2$).',
    },
    diagram: {
      titleFa: 'نمودار تحلیلی ۴ مکانیزم تنش و تغییر تنش روی سطوح مایل',
      titleEn: 'Visual Map: 4 Pin-Joint Stress Modes & Oblique Plane Curves',
      subtitleFa: 'مقایسه سطح باربر (ناخالص، خالص، برش پین، اتکاء) + اوج تنش برشی در $\\theta = 45^\\circ$',
      subtitleEn: 'Comparing $A_{\\text{gross}}, A_{\\text{net}}, A_v, A_b$ alongside $\\sigma_\\theta$ and $\\tau_\\theta$ vs. $\\theta$',
      captionFa: 'در کشش خالص محوری، بیشترین تنش برشی همیشه روی صفحه با زاویه $45^\\circ$ برابر $\\tau_{\\max} = P/(2A)$ است.',
      captionEn: 'Under pure axial tension, maximum shear $\\tau_{\\max} = P/(2A)$ always develops on $45^\\circ$ inclined planes.',
    },
    table: {
      titleFa: 'جدول مرجع مقایسه ۴ نوع تنش و فرمول مساحت مؤثر',
      titleEn: 'Quick Comparison Table: 4 Stress Mechanisms & Active Areas',
      subtitleFa: 'شناخت سریع نوع نیرو، مساحت صحیح مخرج کسر و محل گسیختگی هر مکانیزم',
      subtitleEn: 'Fast identification of internal resultant, denominator area, and failure mode',
      headersFa: ['مکانیزم تنش', 'رابطه محاسبه', 'مساحت مؤثر ($A$)', 'محل و نحوه گسیختگی'],
      headersEn: ['Stress Mode', 'Formula', 'Effective Area ($A$)', 'Critical Failure Mode'],
      rows: [
        {
          cellsFa: ['تنش نرمال ناخالص', '$\\sigma = P / A$', '$A = b\\cdot t$', 'کشیدگی یا تسلیم در بدنه اصلی میله دور از سوراخ'],
          cellsEn: ['Gross Normal Stress', '$\\sigma = P / A$', '$A = b\\cdot t$', 'Uniform yielding across unperforated bar body'],
        },
        {
          cellsFa: ['تنش نرمال خالص', '$\\sigma_{\\text{net}} = P / A_{\\text{net}}$', '$A_{\\text{net}} = (b - d)t$', 'پارگی ورق از خط مرکز سوراخ پین یا پیچ'],
          cellsEn: ['Net-Section Tension', '$\\sigma_{\\text{net}} = P / A_{\\text{net}}$', '$A_{\\text{net}} = (b - d)t$', 'Tensile tearing across the bolt/pin centerline'],
          highlight: true,
        },
        {
          cellsFa: ['برش یگانه / مضاعف پین', '$\\tau = V / A_v$', '$A_v = n_{\\text{planes}} \\frac{\\pi d^2}{4}$', 'قیچی شدن پین ($n=1$ روی‌هم، $n=2$ چنگکی)'],
          cellsEn: ['Direct Pin Shear', '$\\tau = V / A_v$', '$A_v = n_{\\text{planes}} \\frac{\\pi d^2}{4}$', 'Shearing across 1 (lap) or 2 (clevis) pin sections'],
          highlight: true,
        },
        {
          cellsFa: ['تنش اتکایی (تماسی)', '$\\sigma_b = P / A_b$', '$A_b = d\\cdot t$', 'له‌شدگی دیواره سوراخ یا بدنه پین روی تصویر مستطیلی'],
          cellsEn: ['Bearing Stress', '$\\sigma_b = P / A_b$', '$A_b = d\\cdot t$', 'Local crushing at projected pin-plate contact'],
        },
        {
          cellsFa: ['صفحه مایل با زاویه $\\theta$', '$\\sigma_\\theta = \\sigma_0\\cos^2\\theta$', '$A_\\theta = A / \\cos\\theta$', 'لغزش برشی مایل؛ بیشینه $\\tau_{\\max} = \\sigma_0/2$ در $45^\\circ$'],
          cellsEn: ['Inclined Plane ($\\theta$)', '$\\sigma_\\theta = \\sigma_0\\cos^2\\theta$', '$A_\\theta = A / \\cos\\theta$', 'Oblique slip; peak shear $\\tau_{\\max} = \\sigma_0/2$ at $45^\\circ$'],
        },
      ],
      noteFa: 'واحدشناسی سریع SI: نیرو بر حسب $\\text{N}$ تقسیم بر مساحت بر حسب $\\text{mm}^2$ مستقیماً $\\text{MPa}$ می‌دهد.',
      noteEn: 'SI Shortcut: Force in $\\text{N}$ divided by area in $\\text{mm}^2$ yields stress directly in $\\text{MPa}$.',
    },
  },

  ch02: {
    chapterId: 'ch02',
    photo: {
      src: '/images/mechanics/mech_axial_clevis_test.webp',
      titleFa: 'سنجش تغییرشکل محوری و جابجایی گرهی در اتصال کششی',
      titleEn: 'Visual Context: Measuring Elongation & Joint Displacement',
      captionFa:
        'در میله‌های متصل به پین، جابجایی کلی گره ($\\Delta x, \\Delta y$) به اندازه بسیار کوچک ($\\delta \\ll L$) است و کرنش محوری $\\varepsilon = \\delta/L$ را می‌سازد.',
      captionEn:
        'In pinned truss bars and linkages, tiny joint displacements ($\\Delta x, \\Delta y$) project onto member axes to produce axial strain $\\varepsilon = \\delta/L$.',
      calloutFa: 'شهود فیزیکی: کرنش یک کمیت کاملاً هندسی و بی‌بُعد است و هیچ ربطی به جنس یا مدول یانگ ندارد.',
      calloutEn: 'Physical intuition: Strain is purely geometric and dimensionless—independent of whether the bar is steel or rubber.',
    },
    diagram: {
      titleFa: 'مقایسه تصویری کرنش نرمال، تصویر جابجایی کوچک و کرنش برشی',
      titleEn: 'Visual Guide: Normal Elongation, Small-Angle Projection & Shear Strain',
      subtitleFa: 'ارتباط هندسی $\\varepsilon = \\delta/L$ با تغییر زاویه رادیانی $\\gamma = \\pi/2 - \\theta\'$',
      subtitleEn: 'Geometric link between axial $\\varepsilon = \\delta/L$ and angular distortion $\\gamma = \\pi/2 - \\theta\'$',
      captionFa: 'در چرخش‌های بسیار کوچک، حرکت عمود بر محور میله تغییرطول مرتبه اول ایجاد نمی‌کند.',
      captionEn: 'For small displacements, swing perpendicular to a bar produces negligible first-order elongation.',
    },
    table: {
      titleFa: 'جدول مقایسه کمیت‌های هندسی کرنش و یکاهای استاندارد',
      titleEn: 'Reference Table: Normal Strain vs. Engineering Shear Strain',
      subtitleFa: 'تفاوت علامت، یکای رادیان/میکروکرنش و روش محاسبه در مکانیزم‌ها',
      subtitleEn: 'Sign conventions, radian/microstrain units, and kinematic projection rules',
      headersFa: ['نوع کرنش', 'تعریف و فرمول', 'قرارداد علامت', 'یکای مرسوم'],
      headersEn: ['Strain Type', 'Definition & Formula', 'Sign Convention', 'Standard Unit'],
      rows: [
        {
          cellsFa: ['کرنش نرمال محوری', '$\\varepsilon = \\delta / L_0$', 'کشش $(+)$ · فشار $(-)$', 'بی‌بعد یا $\\mu\\varepsilon$ ($10^{-6}$)'],
          cellsEn: ['Normal Axial Strain', '$\\varepsilon = \\delta / L_0$', 'Elongation $(+)$ · Shortening $(-)$', 'Dimensionless or $\\mu\\varepsilon$ ($10^{-6}$)'],
          highlight: true,
        },
        {
          cellsFa: ['کرنش برشی مهندسی', '$\\gamma = \\frac{\\pi}{2} - \\theta\' \\approx \\frac{\\Delta x}{h}$', 'تندشدن زاویه ۹۰° $(+)$ · بازشدن $(-)$', 'رادیان ($\\text{rad}$) یا $\\mu\\text{rad}$'],
          cellsEn: ['Engineering Shear Strain', '$\\gamma = \\frac{\\pi}{2} - \\theta\' \\approx \\frac{\\Delta x}{h}$', 'Angle shrinks $<90^\\circ$ $(+)$ · widens $(-)$', 'Radians ($\\text{rad}$) or $\\mu\\text{rad}$'],
          highlight: true,
        },
        {
          cellsFa: ['تصویر جابجایی گره خرپا', '$\\delta = \\Delta x\\cos\\theta + \\Delta y\\sin\\theta$', 'هم‌جهت با کشیده شدن میله $(+)$', '$\\text{mm}$ یا $\\text{in}$'],
          cellsEn: ['Small-Displacement Projection', '$\\delta = \\Delta x\\cos\\theta + \\Delta y\\sin\\theta$', 'Away from fixed anchor $(+)$', '$\\text{mm}$ or $\\text{in}$'],
        },
        {
          cellsFa: ['تبدیل درجه به رادیان', '$\\theta_{\\text{rad}} = \\theta_{\\deg} \\times \\frac{\\pi}{180}$', 'الزامی پیش از کاربرد در $\\tau = G\\gamma$', '$1\\text{ rad} \\approx 57.296^\\circ$'],
          cellsEn: ['Degree-to-Radian Conversion', '$\\theta_{\\text{rad}} = \\theta_{\\deg} \\times \\frac{\\pi}{180}$', 'Required before $\\tau = G\\gamma$', '$1\\text{ rad} \\approx 57.296^\\circ$'],
        },
      ],
    },
  },

  ch03: {
    chapterId: 'ch03',
    photo: {
      src: '/images/mechanics/mech_tensile_utm_specimen.webp',
      titleFa: 'آزمایش کشش استاندارد در دستگاه یونیورسال (UTM) با کرنش‌سنج',
      titleEn: 'Universal Testing Machine (UTM): Necking & Extensometer',
      captionFa:
        'ثبت هم‌زمان نیرو و افزایش طول توسط اکستنسومتر روی نمونه استاندارد، نمودار مشخصه تنش–کرنش هر فلز را تا لحظه گلویی‌شدن و گسیختگی استخراج می‌کند.',
      captionEn:
        'A knife-edge extensometer tracks gauge elongation during UTM loading to plot the characteristic stress–strain curve up to necking and fracture.',
      calloutFa: 'نکته آزمایشگاهی: شیب بخش خطی ابتدایی همان مدول یانگ ($E$) است که سختی کششی ماده را تعیین می‌کند.',
      calloutEn: 'Lab observation: The initial straight-line slope equals Young’s modulus $E$, quantifying elastic stiffness.',
    },
    diagram: {
      titleFa: 'منحنی جامع تنش–کرنش و پدیده انقباض عرضی پواسون',
      titleEn: 'Master Stress–Strain Curves & Poisson Lateral Contraction',
      subtitleFa: 'مقایسه فولاد نرم (فلات تسلیم)، آلومینیوم (آفست $0.2\\%$) و چدن ترد + رابطه $G = E/[2(1+\\nu)]$',
      subtitleEn: 'Ductile steel vs. $0.2\\%$ offset alloy vs. brittle fracture + isotropic elastic coupling',
      captionFa: 'مساحت زیر کل نمودار $\\sigma\\text{–}\\varepsilon$ نشانگر «چقرمگی» (Toughness) و مساحت ناحیه الاستیک «جهندگی» (Resilience) است.',
      captionEn: 'Total area under $\\sigma\\text{–}\\varepsilon$ measures Toughness; elastic triangle area measures Modulus of Resilience.',
    },
    table: {
      titleFa: 'جدول مقایسه خواص مکانیکی مصالح پرکاربرد مهندسی',
      titleEn: 'Engineering Reference: Typical Mechanical Properties of Structural Materials',
      subtitleFa: 'مقادیر میانگین دمای محیط برای تخمین و کنترل سریع مسائل (Appendix D)',
      subtitleEn: 'Room-temperature benchmark values for quick engineering checks',
      headersFa: ['نوع مصالح', '$E\\;(\\text{GPa})$', '$G\\;(\\text{GPa})$', '$\\nu$', '$\\sigma_Y\\;(\\text{MPa})$', 'رفتار شکست'],
      headersEn: ['Material', '$E\\;(\\text{GPa})$', '$G\\;(\\text{GPa})$', '$\\nu$', '$\\sigma_Y\\;(\\text{MPa})$', 'Behavior'],
      rows: [
        {
          cellsFa: ['فولاد ساختمانی (ASTM A36)', '$200$', '$75\\text{–}77$', '$0.29\\text{–}0.30$', '$250$', 'نرم و شکل‌پذیر (فلات تسلیم مشخص)'],
          cellsEn: ['Structural Steel (A36)', '$200$', '$75\\text{–}77$', '$0.29\\text{–}0.30$', '$250$', 'Ductile (clear yield plateau)'],
          highlight: true,
        },
        {
          cellsFa: ['آلومینیوم 6061-T6', '$69$', '$26$', '$0.33$', '$275$', 'نرم (تعیین تسلیم با آفست $0.2\\%$)'],
          cellsEn: ['Aluminum 6061-T6', '$69$', '$26$', '$0.33$', '$275$', 'Ductile (0.2% offset yield)'],
        },
        {
          cellsFa: ['تیتانیوم (Ti-6Al-4V)', '$114$', '$44$', '$0.34$', '$830$', 'نسبت مقاومت به وزن بسیار بالا'],
          cellsEn: ['Titanium Alloy', '$114$', '$44$', '$0.34$', '$830$', 'High strength-to-weight'],
        },
        {
          cellsFa: ['چدن خاکستری', '$100$', '$41$', '$0.21$', '$-$', 'ترد (شکست ناگهانی بدون گلویی)'],
          cellsEn: ['Gray Cast Iron', '$100$', '$41$', '$0.21$', '$-$', 'Brittle ($\\sigma_U \\approx 170\\text{ MPa}$ tension)'],
        },
        {
          cellsFa: ['بتن سازه‌ای معمولی', '$25\\text{–}30$', '$11\\text{–}12$', '$0.18$', '$-$', 'قوی در فشار ($f\'_c\\approx 28\\text{ MPa}$)، ضعیف در کشش'],
          cellsEn: ['Normal Concrete', '$25\\text{–}30$', '$11\\text{–}12$', '$0.18$', '$-$', 'Strong compression ($28\\text{ MPa}$), brittle tension'],
        },
      ],
    },
  },

  ch04: {
    chapterId: 'ch04',
    photo: {
      src: '/images/mechanics/mech_tensile_utm_specimen.webp',
      titleFa: 'مرز ایمنی در طراحی: از تنش تسلیم آزمایشگاهی تا تنش مجاز',
      titleEn: 'Design Margin: Scaling Lab Yield Strength to Allowable Stress',
      captionFa:
        'در طراحی واقعی سازه هرگز اجازه نمی‌دهیم قطعه به مرحله گلویی‌شدن یا حتی تسلیم برسد؛ ضریب اطمینان $FS$ شکاف بین $\\sigma_{\\text{fail}}$ و $\\sigma_{\\text{allow}}$ را تضمین می‌کند.',
      captionEn:
        'Real structures operate well below yield or necking; the Factor of Safety scales down experimental failure strength to $\\sigma_{\\text{allow}}$.',
      calloutFa: 'اصل طراحی: تمام ابعاد قطعه باید با شرط $\\sigma_{\\text{actual}} \\le \\sigma_{\\text{allow}} = \\sigma_{\\text{fail}} / FS$ انتخاب شوند.',
      calloutEn: 'Design rule: Size every cross-section so $\\sigma_{\\text{actual}} \\le \\sigma_{\\text{allow}} = \\sigma_{\\text{fail}} / FS$.',
    },
    diagram: {
      titleFa: 'حاشیه ضریب اطمینان (FS) و نمودار تمرکز تنش کنار ناپیوستگی هندسی',
      titleEn: 'Factor of Safety Scale & Geometric Stress Concentration ($K_t$)',
      subtitleFa: 'مقایسه تنش مجاز در برابر اوج تنش موضعی $\\sigma_{\\max} = K_t \\sigma_{\\text{nom}}$ در لبه سوراخ',
      subtitleEn: 'Allowable stress ceiling vs. localized stress spike $\\sigma_{\\max} = K_t \\sigma_{\\text{nom}}$ at hole boundary',
      captionFa: 'برای سوراخ کوچک در صفحه پهن تحت کشش، ضریب تمرکز تنش به $K_t \\approx 3.0$ نزدیک می‌شود.',
      captionEn: 'For a small circular hole in a wide tension plate, $K_t$ approaches $3.0$ right at the hole edge.',
    },
    table: {
      titleFa: 'جدول راهنمای انتخاب ضریب اطمینان و حساسیت به تمرکز تنش',
      titleEn: 'Design Matrix: Safety Factors & Stress Concentration Sensitivity',
      subtitleFa: 'مقایسه معیار طراحی بر اساس شکل‌پذیری ماده و نوع بارگذاری',
      subtitleEn: 'Selecting $\\sigma_{\\text{fail}}$ and applying $K_t$ for ductile vs. brittle materials',
      headersFa: ['نوع مصالح / بار', 'مبنای $\\sigma_{\\text{fail}}$', 'بازه معمول $FS$', 'اعمال ضریب $K_t$'],
      headersEn: ['Material / Loading', 'Reference $\\sigma_{\\text{fail}}$', 'Typical $FS$', 'Apply $K_t$?'],
      rows: [
        {
          cellsFa: ['فولاد و آلومینیوم نرم (بار استاتیکی)', 'تنش تسلیم $\\sigma_Y$ (و $\\tau_Y$)', '$1.5 \\text{ تا } 2.0$', 'اختیاری (تسلیم موضعی اوج تنش را پخش می‌کند)'],
          cellsEn: ['Ductile Metals (Static Load)', 'Yield strength $\\sigma_Y$', '$1.5 \\text{–} 2.0$', 'Redistributes via local yielding'],
          highlight: true,
        },
        {
          cellsFa: ['مصالح ترد (چدن، شیشه، سرامیک)', 'تنش نهایی $\\sigma_U$', '$3.0 \\text{ تا } 6.0$', 'الزامی! ($\\sigma_{\\max} = K_t \\sigma_{\\text{nom}} \\le \\sigma_{\\text{allow}}$)'],
          cellsEn: ['Brittle Materials (Cast Iron, Glass)', 'Ultimate strength $\\sigma_U$', '$3.0 \\text{–} 6.0$', 'Mandatory! ($\\sigma_{\\max} = K_t\\sigma_{\\text{nom}}$)'],
          highlight: true,
        },
        {
          cellsFa: ['بارگذاری تکراری و خستگی (شفت‌ها)', 'حد دوام خستگی $\\sigma_e$', '$2.0 \\text{ تا } 3.0$', 'الزامی ($K_f$ در گوشه‌ها و شیارها)'],
          cellsEn: ['Cyclic / Fatigue Loading', 'Endurance limit $\\sigma_e$', '$2.0 \\text{–} 3.0$', 'Mandatory (fatigue notch $K_f$)'],
        },
        {
          cellsFa: ['چوب و مصالح طبیعی غیریکنواخت', 'مقاومت اسمی آیین‌نامه', '$2.5 \\text{ تا } 5.0$', 'در نظر گرفتن گره و رطوبت'],
          cellsEn: ['Timber & Natural Materials', 'Code reference strength', '$2.5 \\text{–} 5.0$', 'Account for knots & moisture'],
        },
      ],
    },
  },

  ch05: {
    chapterId: 'ch05',
    photo: {
      src: '/images/mechanics/mech_axial_clevis_test.webp',
      titleFa: 'میله محوری مهارشده در فک‌های صلب دستگاه آزمون',
      titleEn: 'Axially Loaded Member Clamped in Rigid Hydraulic Grips',
      captionFa:
        'مهار دو سر یک میله بین تکیه‌گاه‌های صلب، مسئله را از نظر استاتیکی نامعین می‌سازد و هر تغییر دما ($\\Delta T$) را به تنش فشاری یا کششی شدید تبدیل می‌کند.',
      captionEn:
        'Restraining both ends between rigid supports makes the axial bar statically indeterminate and converts temperature changes $\\Delta T$ into internal stress.',
      calloutFa: 'فرمول طلایی: برای مهار کامل دو سر داریم $\\delta_{\\text{load}} + \\delta_{\\text{thermal}} = 0$ که تنش حرارتی $\\sigma = -E\\alpha\\Delta T$ می‌سازد.',
      calloutEn: 'Compatibility key: Rigid end walls enforce $\\delta_P + \\delta_T = 0$, generating $\\sigma = -E\\alpha\\Delta T$.',
    },
    diagram: {
      titleFa: 'مدل میله پله‌ای محوری، نمودار $N(x)$ و سازگاری حرارتی',
      titleEn: 'Stepped Axial Bar, Internal Force $N(x)$ & Thermal Compatibility',
      subtitleFa: 'جمع تغییرطول بخش‌ها $\\delta = \\sum \\frac{N_i L_i}{E_i A_i}$ در برابر سیستم نامعین دو سر گیردار',
      subtitleEn: 'Segment summation $\\delta = \\sum N_i L_i/(E_i A_i)$ paired with fixed-fixed constraint',
      captionFa: 'در یک تیر صلب آویزان از دو یا سه میله، همواره نسبت تغییرطول میله‌ها را از تشابه مثلث‌های دوران تیر صلب بنویسید.',
      captionEn: 'When a rigid bar hangs from multiple rods, equate rod elongations via similar triangles of rigid-body rotation.',
    },
    table: {
      titleFa: 'ماتریس حل مسائل تغییرشکل محوری (معین، نامعین و حرارتی)',
      titleEn: 'Solution Matrix: Determinate, Indeterminate & Thermal Axial Systems',
      subtitleFa: 'گام‌های کلیدی تشخیص نوع مسئله و معادله سازگاری متناظر',
      subtitleEn: 'Quick classification of axial problems and exact compatibility equations',
      headersFa: ['حالت مسئله', 'تعداد مجهول vs معادله', 'معادله سازگاری هندسی', 'تنش حرارتی آزاد / مقید'],
      headersEn: ['System Type', 'Statics Balance', 'Compatibility Equation', 'Thermal Effect'],
      rows: [
        {
          cellsFa: ['میله پله‌ای معین', 'معین ($1$ تکیه‌گاه)', '$\\delta_{\\text{total}} = \\sum \\frac{N_i L_i}{E_i A_i}$', 'اگر یک سر آزاد باشد: $\\delta_T = \\alpha\\Delta T L$، $\\sigma_T = 0$'],
          cellsEn: ['Determinate Stepped Bar', 'Statics sufficient', '$\\delta_{\\text{total}} = \\sum \\frac{N_i L_i}{E_i A_i}$', 'Free end expands $\\alpha\\Delta T L$ with $\\sigma_T = 0$'],
        },
        {
          cellsFa: ['میله دو سر گیردار (هم‌محور/پله‌ای)', 'نامعین درجه $1$', '$\\delta_1 + \\delta_2 + \\alpha\\Delta T L = 0$', '$\\sigma_T = -E\\alpha\\Delta T$ (در میله یکنواخت)'],
          cellsEn: ['Fixed-Fixed Axial Bar', 'Indeterminate ($1^\\circ$)', '$\\delta_1 + \\delta_2 + \\alpha\\Delta T L = 0$', 'Uniform bar: $\\sigma_T = -E\\alpha\\Delta T$'],
          highlight: true,
        },
        {
          cellsFa: ['مجموعه هسته و پوسته هم‌محور', 'نامعین درجه $1$', '$\\delta_{\\text{core}} = \\delta_{\\text{sleeve}}$', 'سهم نیرو متناسب با سختی محوری $EA/L$ است'],
          cellsEn: ['Coaxial Core & Sleeve', 'Indeterminate ($1^\\circ$)', '$\\delta_{\\text{core}} = \\delta_{\\text{sleeve}}$', 'Load shares in proportion to axial stiffness $EA/L$'],
        },
        {
          cellsFa: ['قطعه با خطای ساخت (Misfit $\\Delta$)', 'نامعین درجه $1$', '$\\delta_1 + \\delta_2 = \\Delta_{\\text{gap}}$', 'تنش پسماند حتی بدون بار خارجی پدید می‌آید'],
          cellsEn: ['Fabrication Misfit ($\\Delta$)', 'Indeterminate ($1^\\circ$)', '$\\delta_1 + \\delta_2 = \\Delta_{\\text{gap}}$', 'Locked-in residual stress even without external load'],
        },
      ],
    },
  },

  ch06: {
    chapterId: 'ch06',
    photo: {
      src: '/images/mechanics/mech_torsion_drive_shaft.webp',
      titleFa: 'شفت انتقال توان با کوپلینگ فلنجی پیچ‌شده و چرخ‌دنده‌ها',
      titleEn: 'Power Transmission Drive Shaft, Bolted Flange & Meshed Gears',
      captionFa:
        'گشتاور موتور از طریق شفت (تنش برشی پیچشی $\\tau = T\\rho/J$)، پیچ‌های کوپلینگ فلنجی (برش مستقیم) و دنده‌ها ($T_B/T_A = r_B/r_A$) منتقل می‌شود.',
      captionEn:
        'Motor torque transfers sequentially via shaft shear ($\\tau = T\\rho/J$), bolted flange couplings (bolt shear), and meshed gears ($T_B/T_A = r_B/r_A$).',
      calloutFa: 'خطر یکاها در قدرت: اگر سرعت چرخش به صورت $N\\;(\\text{rpm})$ داده شود، ابتدا $\\omega = 2\\pi N / 60\\;(\\text{rad/s})$ را بسازید و سپس $T = P/\\omega$ را بیابید.',
      calloutEn: 'Unit alert: Convert shaft speed $N\\;(\\text{rpm})$ to $\\omega = 2\\pi N/60\\;(\\text{rad/s})$ before computing $T = P/\\omega$.',
    },
    diagram: {
      titleFa: 'توزیع خطی برش پیچشی در مقطع توپر/لوله + سینماتیک چرخ‌دنده‌ها',
      titleEn: 'Torsional Shear Profile (Solid vs. Hollow) & Gear-Train Kinematics',
      subtitleFa: 'مقایسه $J = \\frac{\\pi}{2}c^4$ در برابر $J = \\frac{\\pi}{2}(c^4 - r_i^4)$ و تبدیل گشتاور دنده‌ها',
      subtitleEn: 'Comparing polar inertia $J$ efficiency with gear torque & twist angle ratios',
      captionFa: 'در پیچش شفت دایره‌ای، تنش در مرکز صفر و در پوسته خارجی بیشینه است؛ به همین دلیل شفت لوله‌ای سبک‌تر و بهینه‌تر است.',
      captionEn: 'Shear stress vanishes at the shaft center and peaks at the outer surface $c$, making hollow shafts far more weight-efficient.',
    },
    table: {
      titleFa: 'جدول مقایسه روابط پیچش برای شفت توپر، لوله توخالی و مقطع بسته جدارنازک',
      titleEn: 'Comparison Table: Circular Shafts, Hollow Tubes & Thin-Walled Closed Sections',
      subtitleFa: 'ممان اینرسی قطبی $J$، بیشینه تنش برشی و زاویه پیچش',
      subtitleEn: 'Polar moment of inertia $J$, peak shear stress, and twist angle $\\varphi$',
      headersFa: ['نوع مقطع شفت', 'ثابت پیچشی ($J$)', 'بیشینه تنش برشی', 'زاویه پیچش ($\\varphi$)'],
      headersEn: ['Cross-Section Type', 'Polar Property ($J$)', 'Peak Shear Stress', 'Angle of Twist ($\\varphi$)'],
      rows: [
        {
          cellsFa: ['شفت دایره‌ای توپر (شعاع $c$)', '$J = \\frac{\\pi}{2}c^4 = \\frac{\\pi}{32}d^4$', '$\\tau_{\\max} = \\frac{Tc}{J} = \\frac{16T}{\\pi d^3}$', '$\\varphi = \\frac{TL}{GJ}$'],
          cellsEn: ['Solid Circular (radius $c$)', '$J = \\frac{\\pi}{2}c^4 = \\frac{\\pi}{32}d^4$', '$\\tau_{\\max} = \\frac{Tc}{J} = \\frac{16T}{\\pi d^3}$', '$\\varphi = \\frac{TL}{GJ}$'],
          highlight: true,
        },
        {
          cellsFa: ['لوله دایره‌ای توخالی ($r_i, c$)', '$J = \\frac{\\pi}{2}(c^4 - r_i^4)$', '$\\tau_{\\max} = \\frac{Tc}{J}$ (در سطح بیرونی)', '$\\varphi = \\frac{TL}{GJ}$'],
          cellsEn: ['Hollow Circular Tube', '$J = \\frac{\\pi}{2}(c^4 - r_i^4)$', '$\\tau_{\\max} = \\frac{Tc}{J}$ (outer wall)', '$\\varphi = \\frac{TL}{GJ}$'],
          highlight: true,
        },
        {
          cellsFa: ['مقطع بسته جدارنازک (جریان برش)', 'مساحت خط میانی $A_m$', '$\\tau = \\frac{q}{t} = \\frac{T}{2 A_m t}$', '$\\varphi = \\frac{TL}{4 A_m^2 G}\\oint \\frac{ds}{t}$'],
          cellsEn: ['Thin-Walled Closed Tube', 'Enclosed median area $A_m$', '$\\tau = \\frac{q}{t} = \\frac{T}{2 A_m t}$', '$\\varphi = \\frac{TL}{4 A_m^2 G}\\oint \\frac{ds}{t}$'],
        },
        {
          cellsFa: ['قطار دنده ($A \\leftrightarrow B$)', 'نسبت شعاع $r_B / r_A$', '$T_B = T_A (r_B/r_A)$', '$r_A\\varphi_A = r_B\\varphi_B$'],
          cellsEn: ['Meshed Gear Pair ($A \\leftrightarrow B$)', 'Radius ratio $r_B / r_A$', '$T_B = T_A (r_B/r_A)$', '$r_A\\varphi_A = r_B\\varphi_B$'],
        },
      ],
    },
  },

  ch07: {
    chapterId: 'ch07',
    photo: {
      src: '/images/mechanics/mech_beam_bending_rig.webp',
      titleFa: 'آزمایش خمش چهارنقطه‌ای تیر فولادی I-شکل روی جک‌های متقارن',
      titleEn: 'Four-Point Bending Test Frame on Structural Wide-Flange I-Beam',
      captionFa:
        'در آزمایش خمش چهارنقطه‌ای، دو دهانه کناری دارای نیروی برشی ثابت ($V \\neq 0$) هستند ولی ناحیه میانی بین دو بار متقارن در حالت خمش خالص ($V = 0, M = \\text{const}$) قرار دارد.',
      captionEn:
        'Under symmetric four-point loading, outer shear spans carry constant $V$ while the central span between rollers experiences pure bending ($V = 0$, constant $M$).',
      calloutFa: 'نکته کلیدی نمودارها: همیشه بیشترین مقدار لنگر خمشی ($M_{\\max}$) در جایی رخ می‌دهد که نمودار برش $V(x)$ محور افقی را قطع می‌کند ($V = 0$).',
      calloutEn: 'Diagram rule: Peak bending moment $M_{\\max}$ always occurs where shear $V(x)$ crosses zero or changes sign.',
    },
    diagram: {
      titleFa: 'زنجیره گرافیکی انتگرال‌گیری بارگذاری $w(x) \\to V(x) \\to M(x)$',
      titleEn: 'Graphical Area-Method Cascade: Load $w(x) \\to$ Shear $V(x) \\to$ Moment $M(x)$',
      subtitleFa: 'رابطه شیب و سطح زیر نمودار: $dV/dx = -w(x)$ و $dM/dx = V(x)$',
      subtitleEn: 'Exact differential and integral coupling between load intensity, shear force, and bending moment',
      captionFa: 'پرش عمودی در نمودار $V$ برابر بار متمرکز $P$ و پرش عمودی در نمودار $M$ برابر لنگر متمرکز $M_0$ است.',
      captionEn: 'Point loads cause sudden jumps in $V(x)$; concentrated couples cause sudden vertical jumps in $M(x)$.',
    },
    table: {
      titleFa: 'جدول قواعد رسم سریع نمودارهای برش ($V$) و لنگر خمشی ($M$)',
      titleEn: 'Quick Rules Table: Load Intensity vs. Shape of $V(x)$ and $M(x)$',
      subtitleFa: 'ارتباط درجه منحنی و پرش‌های نقطه‌ای در نمودارهای داخلی تیرها',
      subtitleEn: 'Polynomial order progression and discontinuity jumps across beam spans',
      headersFa: ['نوع بارگذاری روی دهانه', 'درجه $w(x)$', 'شکل نمودار برش $V(x)$', 'شکل نمودار لنگر $M(x)$'],
      headersEn: ['Beam Load Type', 'Order of $w$', 'Shear Diagram $V(x)$', 'Moment Diagram $M(x)$'],
      rows: [
        {
          cellsFa: ['ناحیه بدون بار گسترده ($w = 0$)', 'صفر', 'خط افقی ثابت (درجه $0$)', 'خط مایل با شیب ثابت $V$ (درجه $1$)'],
          cellsEn: ['Unloaded Region ($w = 0$)', 'Zero', 'Horizontal constant (degree $0$)', 'Inclined straight line, slope $V$ (degree $1$)'],
        },
        {
          cellsFa: ['بار گسترده یکنواخت ($w = w_0$)', 'ثابت (درجه $0$)', 'خط مایل با شیب $-w_0$ (درجه $1$)', 'سهمی درجه $2$ (قله در محل $V=0$)'],
          cellsEn: ['Uniformly Distributed ($w_0$)', 'Constant ($0$)', 'Straight line, slope $-w_0$ (degree $1$)', 'Parabolic curve (degree $2$, peak at $V=0$)'],
          highlight: true,
        },
        {
          cellsFa: ['بار گسترده مثلثی (خطی)', 'درجه $1$', 'سهمی درجه $2$', 'منحنی درجه $3$ (مکعب)'],
          cellsEn: ['Linearly Varying (Triangular)', 'Degree $1$', 'Parabolic curve (degree $2$)', 'Cubic curve (degree $3$)'],
        },
        {
          cellsFa: ['نیروی متمرکز $P$ رو به پایین', 'نقطه‌ای', 'پرش رو به پایین به اندازه $P$', 'تغییر ناگهانی شیب (گوشه تیز در $M$)'],
          cellsEn: ['Downward Point Load $P$', 'Concentrated', 'Instant downward jump $-P$', 'Abrupt slope kink (cusp) in $M$'],
          highlight: true,
        },
        {
          cellsFa: ['لنگر متمرکز ساعتگرد $M_0$', 'کوپل نقطه‌ای', 'بدون تغییر در $V(x)$', 'پرش رو به بالا به اندازه $+M_0$'],
          cellsEn: ['Clockwise Couple $M_0$', 'Point Couple', 'No jump in $V(x)$', 'Instant upward jump $+M_0$'],
        },
      ],
    },
  },

  ch08: {
    chapterId: 'ch08',
    photo: {
      src: '/images/mechanics/mech_beam_bending_rig.webp',
      titleFa: 'تیر بال‌پهن (W-Shape) تحت خمش: نقش کلیدی بال‌های بالا و پایین',
      titleEn: 'Wide-Flange Steel I-Beam Under Flexure: Flange Dominance',
      captionFa:
        'در مقطع تیرآهن I-شکل، بیش از ۸۰٪ ممان اینرسی ($I$) توسط دو بال بالایی و پایینی تأمین می‌شود، زیرا فاصله $y$ آن‌ها از تار خنثی بیشینه است ($\\sigma = -My/I$).',
      captionEn:
        'In a wide-flange I-beam, the top and bottom flanges provide over 80% of bending inertia $I$ because stress $\\sigma = -My/I$ peaks farthest from the neutral axis.',
      calloutFa: 'بهینه‌سازی مقطع: قراردادن جرم فولاد در دورترین فاصله از تار خنثی، اساس ساخت تیرهای I و قوطی است.',
      calloutEn: 'Structural efficiency: Placing flange area farthest from the neutral axis maximizes $S = I/c$ per unit weight.',
    },
    diagram: {
      titleFa: 'سینماتیک خمش خالص: تار خنثی و توزیع مثلثی تنش $\\sigma = -My/I$',
      titleEn: 'Flexural Stress Kinematics: Neutral Axis & Linear Stress Profile',
      subtitleFa: 'انحنای $\\kappa = M/(EI)$، فشار در بال بالا ($-Mc/I$) و کشش در بال پایین ($+Mc/I$) برای خمش مثبت',
      subtitleEn: 'Curvature $\\kappa = M/(EI)$, top compression, bottom tension, and section modulus $S = I/c$',
      captionFa: 'اگر مقطع نامتقارن (مثل T) باشد، $c_{\\text{top}} \\neq c_{\\text{bot}}$ و باید بیشینه تنش کششی و فشاری جداگانه محاسبه شوند.',
      captionEn: 'For asymmetric sections (like T-beams), $c_{\\text{top}} \\neq c_{\\text{bot}}$, requiring separate tension and compression checks.',
    },
    table: {
      titleFa: 'جدول مقایسه فرمول‌های خمش: مقطع متقارن، نامتقارن، کامپوزیت و برون‌مرکزی',
      titleEn: 'Flexure Comparison Matrix: Symmetric, Asymmetric, Composite & Eccentric',
      subtitleFa: 'انتخاب سریع رابطه تنش و تار خنثی برای هر نوع مقطع تیر',
      subtitleEn: 'Selecting the exact bending stress equation and neutral axis shift',
      headersFa: ['حالت خمش', 'فرمول تنش نرمال', 'محل تار خنثی (NA)', 'کاربرد مهندسی'],
      headersEn: ['Bending Case', 'Normal Stress Equation', 'Neutral Axis Location', 'Engineering Application'],
      rows: [
        {
          cellsFa: ['خمش خالص در مقطع متقارن', '$\\sigma_{\\max} = \\frac{M}{S}$ ($S = \\frac{I}{c}$)', 'دقیقاً در نیمه ارتفاع ($h/2$)', 'تیرهای مستطیلی و پروفیل‌های بال‌پهن IPE / W'],
          cellsEn: ['Symmetric Pure Bending', '$\\sigma_{\\max} = \\frac{M}{S}$ ($S = \\frac{I}{c}$)', 'Geometric mid-height ($h/2$)', 'Steel W-beams & rectangular joists'],
          highlight: true,
        },
        {
          cellsFa: ['مقطع نامتقارن (T یا U)', '$\\sigma = -\\frac{My}{I}$', '$\\bar{y} = \\frac{\\sum A_i y_i}{\\sum A_i}$', 'کنترل جداگانه چدن/بتن در کشش و فشار'],
          cellsEn: ['Asymmetric T / Channel', '$\\sigma = -\\frac{My}{I}$', 'Centroid $\\bar{y} = \\frac{\\sum A_i y_i}{\\sum A_i}$', 'Cast iron or reinforced sections'],
          highlight: true,
        },
        {
          cellsFa: ['تیر کامپوزیت دوماده‌ای (چوب+فولاد)', '$\\sigma_1 = -\\frac{My}{I_T}$, $\\sigma_2 = n\\sigma_1$', 'مرکز سطح مقطع هم‌ارز ($n = E_2/E_1$)', 'دال بتنی روی تیر فولادی / تیر چوبی مسلح'],
          cellsEn: ['Composite Beam ($n = E_2/E_1$)', '$\\sigma_1 = -\\frac{My}{I_T}$, $\\sigma_2 = n\\sigma_1$', 'Transformed section centroid', 'Composite concrete-steel deck girders'],
        },
        {
          cellsFa: ['بار محوری برون‌مرکز (C-Clamp)', '$\\sigma = \\frac{P}{A} \\pm \\frac{(P\\cdot e)\\,c}{I}$', 'جابهجا می‌شود ($\\sigma=0 \\neq$ مرکز)', 'سازه C-گیره، طره ستون و پایه‌های مایل'],
          cellsEn: ['Eccentric Axial + Bending', '$\\sigma = \\frac{P}{A} \\pm \\frac{(P\\cdot e)\\,c}{I}$', 'Shifts off centroid ($\\sigma=0$)', 'C-clamps, corbel brackets, crane posts'],
        },
      ],
    },
  },

  ch09: {
    chapterId: 'ch09',
    photo: {
      src: '/images/mechanics/mech_beam_bending_rig.webp',
      titleFa: 'ناحیه برشی جان تیرآهن و اتصال بال به جان در دهانه کناری',
      titleEn: 'Beam Shear Span: Web Shear Resistance & Flange-Web Junction',
      captionFa:
        'در فاصله بین تکیه‌گاه و جک بارگذاری، نیروی برشی $V$ ثابت است و بیش از ۹۰ درصد آن توسط جان عمودی تیرآهن تحمل می‌شود ($\\tau = VQ/It$).',
      captionEn:
        'Between the outer support and inner load roller, shear $V$ stays constant and over 90% is carried through the vertical web ($\\tau = VQ/It$).',
      calloutFa: 'پادزهر گمراهی: برخلاف تنش خمشی که در لبه‌ها اوج می‌گیرد، تنش برشی در سطح آزاد بالا و پایین **صفر** و در تار خنثی **بیشینه** است!',
      calloutEn: 'Contrast with bending: Shear stress is **zero** at top/bottom free surfaces and **peaks** at the neutral axis.',
    },
    diagram: {
      titleFa: 'توزیع سهموی تنش برشی $\\tau = VQ/(It)$ و جریان برش اتصال میخ‌ها',
      titleEn: 'Parabolic Transverse Shear ($\\tau = VQ/It$) & Fastener Shear Flow',
      subtitleFa: 'مقایسه پروفیل برش مستطیل ($1.5 V/A$) با تیر I + محاسبه گام میخ $s = n F_{\\text{nail}}/q$',
      subtitleEn: 'Parabolic shear in rectangles vs. web-concentrated jump in I-beams + nail pitch design',
      captionFa: 'در تیرهای جعبه‌ای یا مرکب ساخته‌شده از چند تخته، ممان اول سطح $Q = A\'\\bar{y}\'$ فقط برای قطعه جداشده (بالا یا پایین خط میخ) حساب می‌شود.',
      captionEn: 'In nailed box/T-beams, calculate $Q = A\'\\bar{y}\'$ strictly for the detached outer plank bonded by the fasteners.',
    },
    table: {
      titleFa: 'جدول مقادیر بیشینه تنش برشی و قواعد جریان برش در مقاطع مختلف',
      titleEn: 'Transverse Shear & Fastener Shear-Flow Reference Table',
      subtitleFa: 'مقایسه ضریب شکل برش $\\tau_{\\max}/\\tau_{\\text{avg}}$ و فرمول گام پیچ/میخ',
      subtitleEn: 'Peak-to-average shear ratios across standard shapes and built-up beams',
      headersFa: ['شکل مقطع / سیستم', 'بیشینه تنش برشی ($\\tau_{\\max}$)', 'نسبت به میانگین ($V/A$)', 'نکته کلیدی محاسبه $Q$ و $t$'],
      headersEn: ['Section / Fastener Type', 'Peak Shear ($\\tau_{\\max}$)', 'Ratio to $V/A$', 'Key $Q$ & Width $t$ Rule'],
      rows: [
        {
          cellsFa: ['مقطع مستطیلی توپر ($b \\times h$)', '$\\tau_{\\max} = \\frac{3}{2}\\frac{V}{A}$', '$1.50\\,\\tau_{\\text{avg}}$', 'توزیع سهموی کامل؛ $Q_{\\max} = bh^2/8$ در تار خنثی'],
          cellsEn: ['Solid Rectangle ($b \\times h$)', '$\\tau_{\\max} = \\frac{3}{2}\\frac{V}{A}$', '$1.50\\,\\tau_{\\text{avg}}$', 'Exact parabola; $Q_{\\max} = bh^2/8$ at NA'],
          highlight: true,
        },
        {
          cellsFa: ['مقطع دایره‌ای توپر', '$\\tau_{\\max} = \\frac{4}{3}\\frac{V}{A}$', '$1.33\\,\\tau_{\\text{avg}}$', 'در تار خنثی بیشینه و در بالا/پایین صفر'],
          cellsEn: ['Solid Circular Cross-Section', '$\\tau_{\\max} = \\frac{4}{3}\\frac{V}{A}$', '$1.33\\,\\tau_{\\text{avg}}$', 'Occurs at horizontal neutral diameter'],
        },
        {
          cellsFa: ['تیر بال‌پهن W-Shape / IPE', '$\\tau_{\\max} \\approx \\frac{V}{d\\cdot t_w}$ (در جان)', '$\\sim 1.0\\text{–}1.15\\frac{V}{A_{\\text{web}}}$', 'پرش ناگهانی تنش در مرز بال به جان به علت کاهش عرض $t$'],
          cellsEn: ['Wide-Flange W-Beam', '$\\tau_{\\max} \\approx \\frac{V}{A_{\\text{web}}}$', '$\\sim 1.0\\text{–}1.15\\frac{V}{A_{\\text{web}}}$', 'Abrupt jump as width narrows from $b_f$ to $t_w$'],
          highlight: true,
        },
        {
          cellsFa: ['تیر جعبه‌ای/مرکب با میخ یا پیچ', 'جریان برش $q = \\frac{V Q}{I}$', 'فاصله مجاز: $s = \\frac{n\\,F_{\\text{nail}}}{q}$', '$n$ تعداد ردیف میخ در صفحه برش افقی یا عمودی است'],
          cellsEn: ['Built-Up Nailed/Bolted Beam', 'Shear flow $q = \\frac{V Q}{I}$', 'Max spacing $s = \\frac{n\\,F_{\\text{nail}}}{q}$', '$n$ = number of fasteners per longitudinal pitch'],
        },
      ],
    },
  },

  ch10: {
    chapterId: 'ch10',
    photo: {
      src: '/images/mechanics/mech_beam_bending_rig.webp',
      titleFa: 'اندازه‌گیری خیز واقعی تیر با ساعت اندیکاتور در وسط دهانه',
      titleEn: 'Midspan Beam Deflection Measurement via Precision Dial Gauge',
      captionFa:
        'در طراحی سازه، بسیاری از تیرهای بلند با اینکه از نظر تنش خمشی ایمن‌اند، به دلیل افتادگی بیش‌ازحد ($\\delta > L/360$) ترک در نازک‌کاری ایجاد می‌کنند و با معادله منحنی الاستیک کنترل می‌شوند.',
      captionEn:
        'Long-span floor beams are often governed by serviceability deflection limits (e.g., $\\delta \\le L/360$) rather than yielding, verified by dial gauges and elastic curve equations.',
      calloutFa: 'حساسیت به عمق تیر: چون $I = bh^3/12$ در مخرج خیز قرار دارد، دو برابر کردن ارتفاع تیر ($h$) خیز را **۸ برابر** کاهش می‌دهد!',
      calloutEn: 'Stiffness leverage: Because $\\delta \\propto 1/I$ and $I \\propto h^3$, doubling beam depth cuts deflection by **8×**!',
    },
    diagram: {
      titleFa: 'منحنی الاستیک تیر و مقایسه خیز طره با تیر دوسر ساده',
      titleEn: 'Elastic Deflection Curve Cascade & Cantilever vs. Simple Beam',
      subtitleFa: 'معادله دیفرانسیل $EI v\'\' = M(x)$ + شرایط مرزی تکیه‌گاه‌ها ($v=0, \\theta=0$)',
      subtitleEn: 'Double-integration cascade $EI v\'\' = M(x)$ with boundary conditions at supports',
      captionFa: 'تیر طره با طول و بار برابر، ۱۶ برابر بیشتر از تیر دوسر ساده خیز برمی‌دارد ($PL^3/3EI$ در برابر $PL^3/48EI$).',
      captionEn: 'Under identical span $L$ and load $P$, a cantilever deflects 16× further than a simply supported beam.',
    },
    table: {
      titleFa: 'جدول فرمول‌های سریع شیب و خیز استاندارد تیرها (Appendix C)',
      titleEn: 'Standard Beam Slope & Deflection Reference Table (Appendix C)',
      subtitleFa: 'پرکاربردترین موارد برای حل سریع با روش جمع آثار (Superposition)',
      subtitleEn: 'Essential formulas for rapid Superposition deflection analysis',
      headersFa: ['تکیه‌گاه و بارگذاری', 'شیب بحرانی ($\\theta$)', 'بیشینه خیز ($\\delta_{\\max}$)', 'محل خیز بیشینه'],
      headersEn: ['Beam & Loading', 'Key Slope ($\\theta$)', 'Max Deflection ($\\delta_{\\max}$)', 'Location'],
      rows: [
        {
          cellsFa: ['طره با بار نوک $P$', '$\\theta_B = \\frac{PL^2}{2EI}$', '$\\delta_B = \\frac{PL^3}{3EI}$', 'در انتهای آزاد $x = L$'],
          cellsEn: ['Cantilever · Tip Load $P$', '$\\theta_B = \\frac{PL^2}{2EI}$', '$\\delta_B = \\frac{PL^3}{3EI}$', 'Free tip $x = L$'],
          highlight: true,
        },
        {
          cellsFa: ['طره با بار یکنواخت $w$', '$\\theta_B = \\frac{wL^3}{6EI}$', '$\\delta_B = \\frac{wL^4}{8EI}$', 'در انتهای آزاد $x = L$'],
          cellsEn: ['Cantilever · Uniform $w$', '$\\theta_B = \\frac{wL^3}{6EI}$', '$\\delta_B = \\frac{wL^4}{8EI}$', 'Free tip $x = L$'],
        },
        {
          cellsFa: ['طره با لنگر نوک $M_0$', '$\\theta_B = \\frac{M_0 L}{EI}$', '$\\delta_B = \\frac{M_0 L^2}{2EI}$', 'در انتهای آزاد $x = L$'],
          cellsEn: ['Cantilever · End Couple $M_0$', '$\\theta_B = \\frac{M_0 L}{EI}$', '$\\delta_B = \\frac{M_0 L^2}{2EI}$', 'Free tip $x = L$'],
        },
        {
          cellsFa: ['دوسر ساده با بار میانی $P$', '$\\theta_A = \\frac{PL^2}{16EI}$', '$\\delta_{\\text{mid}} = \\frac{PL^3}{48EI}$', 'دقیقاً وسط دهانه $x = L/2$'],
          cellsEn: ['Simple Beam · Midspan $P$', '$\\theta_A = \\frac{PL^2}{16EI}$', '$\\delta_{\\text{mid}} = \\frac{PL^3}{48EI}$', 'Midspan $x = L/2$'],
          highlight: true,
        },
        {
          cellsFa: ['دوسر ساده با بار یکنواخت $w$', '$\\theta_A = \\frac{wL^3}{24EI}$', '$\\delta_{\\text{mid}} = \\frac{5wL^4}{384EI}$', 'دقیقاً وسط دهانه $x = L/2$'],
          cellsEn: ['Simple Beam · Uniform $w$', '$\\theta_A = \\frac{wL^3}{24EI}$', '$\\delta_{\\text{mid}} = \\frac{5wL^4}{384EI}$', 'Midspan $x = L/2$'],
        },
      ],
    },
  },

  ch11: {
    chapterId: 'ch11',
    photo: {
      src: '/images/mechanics/mech_beam_bending_rig.webp',
      titleFa: 'افزودن تکیه‌گاه میانی برای تبدیل تیر ساده به تیر نامعین استاتیکی',
      titleEn: 'Adding an Intermediate Prop Support: Redundant Beam Action',
      captionFa:
        'افزودن حتی یک پایه غلتکی اضافه به تیر طره یا میانه دهانه، تعداد مجهول‌های عکس‌العمل را از ۳ معادله استاتیک بیشتر می‌کند و به شدت خیز و لنگر حداکثر را کاهش می‌دهد.',
      captionEn:
        'Introducing one extra roller prop exceeds the 3 static equilibrium equations, creating static indeterminacy while sharply reducing peak moment and deflection.',
      calloutFa: 'مزیت سازه‌ای: یک تیر یکسر گیردار – یکسر ساده زیر بار $w$ نسبت به تیر طره هم‌طول، ۸۰٪ لنگر کمتر و ۴۸ برابر خیز کمتر دارد!',
      calloutEn: 'Structural gain: Propping a cantilever cuts peak moment from $wL^2/2$ to $wL^2/8$ and dramatically stiffens the span.',
    },
    diagram: {
      titleFa: 'روش برهم‌نهی و معادله سازگاری برای تیر یکسر گیردار – یکسر غلتکی',
      titleEn: 'Force Method Superposition: Primary Load + Redundant Reaction Compatibility',
      subtitleFa: 'آزادسازی تکیه‌گاه اضافی $R_B$ ← جمع خیز بار خارجی و خیز رو به بالای $R_B$ برابر صفر',
      subtitleEn: 'Release redundant $R_B$, compute $\\Delta_{Bw}$ and $\\Delta_{BR}$, and enforce $\\Delta_{Bw} + \\Delta_{BR} = 0$',
      captionFa: 'در تیر یکسر گیردار – یکسر غلتکی با بار $w$ یکنواخت، تکیه‌گاه غلتکی $3wL/8$ و تکیه‌گاه گیردار $5wL/8$ را تحمل می‌کند.',
      captionEn: 'In a uniformly loaded propped cantilever, the roller carries $3wL/8$ while the fixed wall carries $5wL/8$.',
    },
    table: {
      titleFa: 'جدول مقایسه تیرهای نامعین استاندارد و عکس‌العمل‌های اضافی آن‌ها',
      titleEn: 'Reference Table: Common Statically Indeterminate Beams & Reactions',
      subtitleFa: 'درجه نامعینی، شرط سازگاری و مقادیر حل‌شده پرکاربرد',
      subtitleEn: 'Degree of indeterminacy, compatibility condition, and exact reactions',
      headersFa: ['پیکربندی تیر نامعین', 'درجه نامعینی', 'شرط سازگاری', 'عکس‌العمل و لنگر تکیه‌گاه'],
      headersEn: ['Indeterminate Beam', 'Degree', 'Compatibility Condition', 'Exact Reactions & Peak Moment'],
      rows: [
        {
          cellsFa: ['یکسر گیردار – یکسر غلتکی (بار $w$)', 'درجه $1$', '$v_B = 0 \\Rightarrow \\frac{-wL^4}{8EI} + \\frac{R_B L^3}{3EI} = 0$', '$R_B = \\frac{3}{8}wL$, $M_A = -\\frac{wL^2}{8}$'],
          cellsEn: ['Propped Cantilever · Uniform $w$', '$1^\\circ$', '$v_B = 0 \\Rightarrow \\frac{-wL^4}{8EI} + \\frac{R_B L^3}{3EI} = 0$', '$R_B = \\frac{3}{8}wL$, $M_A = -\\frac{wL^2}{8}$'],
          highlight: true,
        },
        {
          cellsFa: ['یکسر گیردار – یکسر غلتکی (بار میانی $P$)', 'درجه $1$', '$v_B = 0$ از جداول طره', '$R_B = \\frac{5}{16}P$, $M_A = -\\frac{3}{16}PL$'],
          cellsEn: ['Propped Cantilever · Midspan $P$', '$1^\\circ$', '$v_B = 0$ via cantilever tables', '$R_B = \\frac{5}{16}P$, $M_A = -\\frac{3}{16}PL$'],
        },
        {
          cellsFa: ['دوسر گیردار (بار یکنواخت $w$)', 'درجه $2$ (یا $1$ با تقارن)', '$\\theta_A = \\theta_B = 0$', '$R_A = R_B = \\frac{wL}{2}$, $M_{\\text{end}} = -\\frac{wL^2}{12}$'],
          cellsEn: ['Fixed-Fixed Beam · Uniform $w$', '$2^\\circ$ ($1^\\circ$ sym.)', '$\\theta_A = \\theta_B = 0$', '$R = \\frac{wL}{2}$, $M_{\\text{end}} = -\\frac{wL^2}{12}$, $M_{\\text{mid}} = \\frac{wL^2}{24}$'],
          highlight: true,
        },
        {
          cellsFa: ['دوسر گیردار (بار میانی $P$)', 'درجه $1$ (با تقارن)', '$\\theta_A = 0$', '$R = \\frac{P}{2}$, $M_{\\text{end}} = -\\frac{PL}{8}$, $M_{\\text{mid}} = \\frac{PL}{8}$'],
          cellsEn: ['Fixed-Fixed Beam · Midspan $P$', '$1^\\circ$ (sym.)', '$\\theta_A = 0$', '$R = \\frac{P}{2}$, $M_{\\text{end}} = -\\frac{PL}{8}$, $\\delta_{\\max} = \\frac{PL^3}{192EI}$'],
        },
      ],
    },
  },

  ch12: {
    chapterId: 'ch12',
    photo: {
      src: '/images/mechanics/mech_pressure_vessel_rosette.webp',
      titleFa: 'تحلیل تنش در جهت خط جوش مایل یا اصلی روی دیواره واقعی سازه',
      titleEn: 'Stress Transformation Along Oblique Welds & Principal Material Axes',
      captionFa:
        'روی پوسته یک سازه واقعی، محورهای $x, y$ آزمایشگاهی لزوماً محورهای بیشترین خطر نیستند؛ تبدیل تنش و دایره مور نشان می‌دهند بیشترین تنش کششی ($\\sigma_1$) و برشی ($\\tau_{\\max}$) در چه زاویه‌ای رخ می‌دهند.',
      captionEn:
        'Reference $x\\text{–}y$ axes rarely align with worst-case planes; stress transformation and Mohr’s circle pinpoint principal angles $\\theta_p$ and weld-plane stresses.',
      calloutFa: 'قانون طلایی دایره مور: هر زاویه $\\theta$ در جسم واقعی، در دایره مور دقیقاً دو برابر ($2\\theta$) و در همان جهت (ساعتگرد یا پادساعتگرد) می‌چرخد!',
      calloutEn: 'Mohr angle rule: Rotating a stress plane by $\\theta$ physically corresponds to rotating $2\\theta$ in the same sense on Mohr’s circle.',
    },
    diagram: {
      titleFa: 'نگاشت هندسی المان تنش دوبعدی به دایره مور (مرکز $C$، شعاع $R$، $\\sigma_1, \\sigma_2$)',
      titleEn: '2D Plane Stress Element Mapped Directly onto Mohr’s Circle',
      subtitleFa: 'ترسیم نقاط $X(\\sigma_x, -\\tau_{xy})$ و $Y(\\sigma_y, +\\tau_{xy})$ روی محور $+\\tau$ رو به پایین',
      subtitleEn: 'Plotting face $X(\\sigma_x, -\\tau_{xy})$ and face $Y(\\sigma_y, +\\tau_{xy})$ with downward $+\\tau$',
      captionFa: 'نکته حیاتی: جمع تنش‌های عمود بر هم همیشه ناوردا (Invariant) است: $\\sigma_x + \\sigma_y = \\sigma_n + \\sigma_t = \\sigma_1 + \\sigma_2$.',
      captionEn: 'Stress invariant check: $\\sigma_x + \\sigma_y = \\sigma_{x\'} + \\sigma_{y\'} = \\sigma_1 + \\sigma_2$ at every orientation.',
    },
    table: {
      titleFa: 'جدول فرمول‌های تبدیل تنش و نگاشت زوایای اصلی در دایره مور',
      titleEn: 'Stress Transformation & Mohr’s Circle Mapping Reference Table',
      subtitleFa: 'مقایسه مستقیم حالت اولیه، صفحات اصلی و صفحات بیشینه برش',
      subtitleEn: 'Direct comparison of reference axes, principal planes, and maximum shear planes',
      headersFa: ['صفحه هدف', 'رابطه تنش نرمال', 'تنش برشی صفحه', 'رابطه زاویه چرخش'],
      headersEn: ['Target Plane', 'Normal Stress Formula', 'Shear Stress on Plane', 'Orientation Angle'],
      rows: [
        {
          cellsFa: ['چرخش دلخواه با زاویه $\\theta$', '$\\sigma_{x\'} = \\frac{\\sigma_x+\\sigma_y}{2} + \\frac{\\sigma_x-\\sigma_y}{2}\\cos 2\\theta + \\tau_{xy}\\sin 2\\theta$', '$\\tau_{x\'y\'} = -\\frac{\\sigma_x-\\sigma_y}{2}\\sin 2\\theta + \\tau_{xy}\\cos 2\\theta$', '$2\\theta$ هم‌جهت در دایره مور'],
          cellsEn: ['Arbitrary Angle $\\theta$', '$\\sigma_{x\'} = \\sigma_{\\text{avg}} + \\frac{\\sigma_x-\\sigma_y}{2}\\cos 2\\theta + \\tau_{xy}\\sin 2\\theta$', '$\\tau_{x\'y\'} = -\\frac{\\sigma_x-\\sigma_y}{2}\\sin 2\\theta + \\tau_{xy}\\cos 2\\theta$', 'Rotate $2\\theta$ in same sense on Mohr'],
        },
        {
          cellsFa: ['صفحات اصلی ($\\sigma_1, \\sigma_2$)', '$\\sigma_{1,2} = \\sigma_{\\text{avg}} \\pm R$', '$\\tau = 0$ (برش درون‌صفحه صفر)', '$\\tan 2\\theta_p = \\frac{2\\tau_{xy}}{\\sigma_x - \\sigma_y}$'],
          cellsEn: ['Principal Planes ($\\sigma_1, \\sigma_2$)', '$\\sigma_{1,2} = \\sigma_{\\text{avg}} \\pm R$', '$\\tau = 0$ (zero in-plane shear)', '$\\tan 2\\theta_p = \\frac{2\\tau_{xy}}{\\sigma_x - \\sigma_y}$'],
          highlight: true,
        },
        {
          cellsFa: ['صفحه بیشینه برش درون‌صفحه', '$\\sigma_{\\text{avg}} = \\frac{\\sigma_x + \\sigma_y}{2}$ (غیرصفر!)', '$\\tau_{\\max,\\text{in}} = R = \\sqrt{(\\frac{\\sigma_x-\\sigma_y}{2})^2 + \\tau_{xy}^2}$', '$\\theta_s = \\theta_p \\pm 45^\\circ$ ($90^\\circ$ در مور)'],
          cellsEn: ['Max In-Plane Shear', '$\\sigma_{\\text{avg}} = \\frac{\\sigma_x + \\sigma_y}{2}$ (usually $\\ne 0$)', '$\\tau_{\\max,\\text{in}} = R$', '$\\theta_s = \\theta_p \\pm 45^\\circ$ ($90^\\circ$ on Mohr)'],
          highlight: true,
        },
        {
          cellsFa: ['برش مطلق سه‌بعدی ($\\sigma_3 = 0$)', 'متوسط $\\sigma_1$ و $\\sigma_3$ یا $\\sigma_2$', '$\\tau_{\\max,\\text{abs}} = \\frac{\\max(|\\sigma_1-\\sigma_2|,|\\sigma_1|,|\\sigma_2|)}{2}$', 'اگر $\\sigma_1, \\sigma_2$ هم‌علامت باشند بحرانی می‌شود'],
          cellsEn: ['Absolute 3D Max Shear', 'Between extremes $\\sigma_{\\max}, \\sigma_{\\min}$', '$\\tau_{\\max,\\text{abs}} = \\frac{\\sigma_{\\max} - \\sigma_{\\min}}{2}$', 'Governs when $\\sigma_1$ & $\\sigma_2$ share sign'],
        },
      ],
    },
  },

  ch13: {
    chapterId: 'ch13',
    photo: {
      src: '/images/mechanics/mech_pressure_vessel_rosette.webp',
      titleFa: 'رزت کرنش‌سنج الکتریکی ۳بازویی نصب‌شده روی پوسته فلزی',
      titleEn: 'Bonded 3-Element Electrical Strain Gage Rosette on Metal Shell',
      captionFa:
        'یک کرنش‌سنج مقاومتی تنها کرنش خطی ($\\varepsilon$) در راستای سیم‌های خود را می‌خواند و قادر به خواندن $\\gamma_{xy}$ نیست؛ با چیدمان ۳ بازو (مثل $0^\\circ / 45^\\circ / 90^\\circ$) حالت کامل کرنش و تنش استخراج می‌شود.',
      captionEn:
        'Single foil gages read axial strain $\\varepsilon$ only; arranging three arms in a rosette ($0^\\circ/45^\\circ/90^\\circ$ or $0^\\circ/60^\\circ/120^\\circ$) recovers $\\gamma_{xy}$ and principal stresses.',
      calloutFa: 'نکته کلیدی: در دایره مور کرنش، محور عمودی حتماً $\\gamma/2$ است، نه $\\gamma$ کامل!',
      calloutEn: 'Critical Mohr rule: Strain Mohr’s circle uses $\\gamma/2$ (half shear strain) on the vertical axis!',
    },
    diagram: {
      titleFa: 'هندسه رزت‌های ۴۵° و ۶۰° و دایره مور کرنش ($\\varepsilon$ در برابر $\\gamma/2$)',
      titleEn: '45° Rectangular & 60° Delta Rosettes + Strain Mohr’s Circle',
      subtitleFa: 'استخراج $\\gamma_{xy}$ از بازوی سوم و تبدیل کرنش‌های اصلی به تنش با قانون هوک دوبعدی',
      subtitleEn: 'Recovering $\\gamma_{xy}$ from 3 normal readings & converting $(\\varepsilon_1, \\varepsilon_2)$ via 2D Hooke’s law',
      captionFa: 'در تنش صفحه‌ای ($\\sigma_z = 0$) اگر $\\sigma_x, \\sigma_y$ هر دو مثبت باشند، ضخامت صفحه به علت اثر پواسون همچنان منقبض می‌شود ($\\varepsilon_z \\neq 0$).',
      captionEn: 'Even in plane stress ($\\sigma_z = 0$), out-of-plane strain $\\varepsilon_z = -\\frac{\\nu}{E}(\\sigma_x + \\sigma_y)$ is generally nonzero.',
    },
    table: {
      titleFa: 'جدول فرمول‌های استخراج کرنش از رزت و تبدیل به تنش (قانون هوک دوبعدی)',
      titleEn: 'Strain Rosette & 2D Generalized Hooke’s Law Quick Table',
      subtitleFa: 'مقایسه مستقیم رزت مستطیلی $45^\\circ$ و رزت متساوی‌الاضلاع $60^\\circ$',
      subtitleEn: 'Fast formulas from raw rosette readings $(\\varepsilon_a, \\varepsilon_b, \\varepsilon_c)$ to principal stresses',
      headersFa: ['مرحله یا آرایش رزت', 'محاسبه $\\varepsilon_x, \\varepsilon_y$', 'محاسبه $\\gamma_{xy}$ یا تنش', 'نکته کاربردی'],
      headersEn: ['Rosette / Step', '$\\varepsilon_x, \\varepsilon_y$ Formulas', 'Shear Strain / Stress Link', 'Practical Note'],
      rows: [
        {
          cellsFa: ['رزت مستطیلی ($0^\\circ, 45^\\circ, 90^\\circ$)', '$\\varepsilon_x = \\varepsilon_a$, $\\varepsilon_y = \\varepsilon_c$', '$\\gamma_{xy} = 2\\varepsilon_b - (\\varepsilon_a + \\varepsilon_c)$', 'ساده‌ترین حالت؛ زاویه‌ها دقیقاً عمود بر هم'],
          cellsEn: ['Rectangular ($0^\\circ, 45^\\circ, 90^\\circ$)', '$\\varepsilon_x = \\varepsilon_a$, $\\varepsilon_y = \\varepsilon_c$', '$\\gamma_{xy} = 2\\varepsilon_b - (\\varepsilon_a + \\varepsilon_c)$', 'Most common lab rosette configuration'],
          highlight: true,
        },
        {
          cellsFa: ['رزت دلتا ($0^\\circ, 60^\\circ, 120^\\circ$)', '$\\varepsilon_x = \\varepsilon_a$, $\\varepsilon_y = \\frac{2(\\varepsilon_b+\\varepsilon_c)-\\varepsilon_a}{3}$', '$\\gamma_{xy} = \\frac{2}{\\sqrt{3}}(\\varepsilon_b - \\varepsilon_c)$', 'حساسیت یکنواخت در تمام جهات'],
          cellsEn: ['Delta Rosette ($0^\\circ, 60^\\circ, 120^\\circ$)', '$\\varepsilon_x = \\varepsilon_a$, $\\varepsilon_y = \\frac{2(\\varepsilon_b+\\varepsilon_c)-\\varepsilon_a}{3}$', '$\\gamma_{xy} = \\frac{2}{\\sqrt{3}}(\\varepsilon_b - \\varepsilon_c)$', 'Equal directional sensitivity around $360^\\circ$'],
        },
        {
          cellsFa: ['قانون هوک برای تنش صفحه‌ای', '$\\sigma_1 = \\frac{E}{1-\\nu^2}(\\varepsilon_1 + \\nu\\varepsilon_2)$', '$\\sigma_2 = \\frac{E}{1-\\nu^2}(\\varepsilon_2 + \\nu\\varepsilon_1)$', 'برای آزمایش در هوا (مخرج $1-\\nu^2$ را فراموش نکنید!)'],
          cellsEn: ['Plane-Stress Hooke’s Law', '$\\sigma_1 = \\frac{E}{1-\\nu^2}(\\varepsilon_1 + \\nu\\varepsilon_2)$', '$\\sigma_2 = \\frac{E}{1-\\nu^2}(\\varepsilon_2 + \\nu\\varepsilon_1)$', 'Applies on free surfaces ($\\sigma_z = 0$)'],
          highlight: true,
        },
        {
          cellsFa: ['کرنش ضخامتی عمود بر سطح', '$\\varepsilon_z = -\\frac{\\nu}{E}(\\sigma_x + \\sigma_y)$', '$\\varepsilon_z = -\\frac{\\nu}{1-\\nu}(\\varepsilon_x + \\varepsilon_y)$', 'نشانگر تغییر ضخامت پوسته است'],
          cellsEn: ['Out-of-Plane Thickness Strain', '$\\varepsilon_z = -\\frac{\\nu}{E}(\\sigma_x + \\sigma_y)$', '$\\varepsilon_z = -\\frac{\\nu}{1-\\nu}(\\varepsilon_x + \\varepsilon_y)$', 'Quantifies shell wall thinning under biaxial tension'],
        },
      ],
    },
  },

  ch14: {
    chapterId: 'ch14',
    photo: {
      src: '/images/mechanics/mech_pressure_vessel_rosette.webp',
      titleFa: 'مخزن تحت فشار استوانه‌ای با کلاهک کروی و خط جوش محیطی',
      titleEn: 'Thin-Walled Cylindrical Pressure Vessel with Hemispherical Dome & Seam',
      captionFa:
        'فشار داخلی $p$ در دیواره استوانه دو برابر بیشتر به خط جوش طولی فشار می‌آورد تا خط جوش حلقوی ($\\sigma_{\\text{hoop}} = pr/t$ در برابر $\\sigma_{\\text{long}} = pr/2t$).',
      captionEn:
        'Internal gauge pressure $p$ stresses longitudinal seams twice as heavily as circumferential welds ($\\sigma_{\\text{hoop}} = pr/t$ vs. $\\sigma_{\\text{long}} = pr/2t$).',
      calloutFa: 'نکته کلیدی آزمون: شرط جدارنازک بودن $r/t \\ge 10$ است و $p$ همیشه فشار نسبی (Gauge Pressure) است، نه فشار مطلق.',
      calloutEn: 'Exam check: Thin-wall theory requires $r/t \\ge 10$ and uses internal gauge pressure $p$ (not absolute).',
    },
    diagram: {
      titleFa: 'تنش محیطی/طولی مخازن استوانه‌ای و کروی + اثبات برش مطلق سه‌بعدی',
      titleEn: 'Cylinder vs. Sphere Membrane Stresses & 3D Mohr’s Circle Proof',
      subtitleFa: 'تفاوت حیاتی $\\tau_{\\max,\\text{in-plane}} = \\frac{pr}{4t}$ با $\\tau_{\\max,\\text{abs}} = \\frac{pr}{2t}$ روی صفحه $45^\\circ$ ضخامت',
      subtitleEn: 'Why out-of-plane $\\tau_{\\max,\\text{abs}} = pr/(2t)$ is $2\\times$ the in-plane shear $pr/(4t)$',
      captionFa: 'در پوسته خارجی مخزن $\\sigma_3 = 0$ است، اما در سطح داخلی دیواره تماس با سیال $\\sigma_3 = -p$ نیز وجود دارد.',
      captionEn: 'On the outer surface $\\sigma_3 = 0$, whereas on the inner pressurized wall $\\sigma_3 = -p$.',
    },
    table: {
      titleFa: 'جدول مقایسه جامع مخازن استوانه‌ای و کروی جدارنازک',
      titleEn: 'Complete Comparison: Cylindrical vs. Spherical Pressure Vessels',
      subtitleFa: 'مقایسه تنش‌های اصلی، کرنش‌ها و بیشینه تنش برشی درون‌صفحه و مطلق',
      subtitleEn: 'Principal stresses, surface strains, and 2D vs. 3D maximum shear stresses',
      headersFa: ['پارامتر طراحی', 'مخزن استوانه‌ای ($r/t \\ge 10$)', 'مخزن کروی ($r/t \\ge 10$)', 'توضیح مهندسی'],
      headersEn: ['Design Quantity', 'Cylindrical Vessel', 'Spherical Vessel', 'Engineering Significance'],
      rows: [
        {
          cellsFa: ['تنش محیطی (حلقوی $\\sigma_1$)', '$\\sigma_1 = \\frac{p\\,r}{t}$', '$\\sigma_1 = \\frac{p\\,r}{2t}$', 'مخزن کروی نصف مخزن استوانه‌ای تنش دارد'],
          cellsEn: ['Hoop Stress ($\\sigma_1$)', '$\\sigma_1 = \\frac{p\\,r}{t}$', '$\\sigma_1 = \\frac{p\\,r}{2t}$', 'Sphere carries half the peak stress of a cylinder'],
          highlight: true,
        },
        {
          cellsFa: ['تنش طولی (محوری $\\sigma_2$)', '$\\sigma_2 = \\frac{p\\,r}{2t}$', '$\\sigma_2 = \\frac{p\\,r}{2t}$', 'در استوانه $\\sigma_1 = 2\\sigma_2$؛ در کره $\\sigma_1 = \\sigma_2$'],
          cellsEn: ['Longitudinal Stress ($\\sigma_2$)', '$\\sigma_2 = \\frac{p\\,r}{2t}$', '$\\sigma_2 = \\frac{p\\,r}{2t}$', 'Cylinder $2:1$ biaxial; Sphere equal $1:1$'],
        },
        {
          cellsFa: ['برش بیشینه درون‌صفحه', '$\\tau_{\\max,\\text{in}} = \\frac{\\sigma_1-\\sigma_2}{2} = \\frac{p\\,r}{4t}$', '$\\tau_{\\max,\\text{in}} = 0$', 'در کره همه جهات سطحی اصلی‌اند'],
          cellsEn: ['In-Plane Max Shear', '$\\tau_{\\max,\\text{in}} = \\frac{p\\,r}{4t}$', '$\\tau_{\\max,\\text{in}} = 0$', 'Zero in-plane shear anywhere on sphere surface'],
        },
        {
          cellsFa: ['برش بیشینه مطلق سه‌بعدی', '$\\tau_{\\max,\\text{abs}} = \\frac{\\sigma_1 - 0}{2} = \\frac{p\\,r}{2t}$', '$\\tau_{\\max,\\text{abs}} = \\frac{p\\,r}{4t}$', 'حاکم بر تسلیم ترسکا در مخازن فولادی!'],
          cellsEn: ['Absolute 3D Max Shear', '$\\tau_{\\max,\\text{abs}} = \\frac{p\\,r}{2t}$', '$\\tau_{\\max,\\text{abs}} = \\frac{p\\,r}{4t}$', 'Governs Tresca yielding across wall thickness!'],
          highlight: true,
        },
        {
          cellsFa: ['کرنش محیطی سطح خارجی', '$\\varepsilon_1 = \\frac{pr}{Et}(1 - \\frac{\\nu}{2})$', '$\\varepsilon = \\frac{pr}{2Et}(1 - \\nu)$', 'مستقیماً توسط کرنش‌سنج اندازه‌گیری می‌شود'],
          cellsEn: ['Outer Hoop Strain', '$\\varepsilon_1 = \\frac{pr}{Et}(1 - \\frac{\\nu}{2})$', '$\\varepsilon = \\frac{pr}{2Et}(1 - \\nu)$', 'Directly measured via surface strain gages'],
        },
      ],
    },
  },

  ch15: {
    chapterId: 'ch15',
    photo: {
      src: '/images/mechanics/mech_combined_bridge_sections.webp',
      titleFa: 'بازوی طره‌ای L-شکل و مقاطع سازه‌ای تحت بارگذاری مرکب سه‌بعدی',
      titleEn: 'Cantilevered L-Frame & Structural Sections Under Combined Loading',
      captionFa:
        'در سازه‌های واقعی (مثل بازوی جرثقیل یا لوله خمیده L-شکل)، یک بار برون‌مرکز تکی هم‌زمان نیروی محوری ($N$)، برش ($V$)، لنگر خمشی ($M$) و گشتاور پیچشی ($T$) در برش مقطع پدید می‌آورد.',
      captionEn:
        'A single eccentric load on a cantilevered L-bracket or bent pipe simultaneously creates axial force $N$, shear $V$, bending $M$, and torsion $T$ at the support cut.',
      calloutFa: 'راه‌حل طلایی: هر برش مقطعی را اول به ۴ نیروی داخلی $(N, V, M, T)$ تجزیه کنید، سپس تنش آن‌ها را در نقاط بحرانی ($H$ و $K$) با علامت صحیح جمع بزنید.',
      calloutEn: 'Master method: Resolve the cut into $(N, V, M, T)$, compute each stress at critical points $H$ & $K$, then apply Mohr’s circle.',
    },
    diagram: {
      titleFa: 'نقشه سوپرپوزیشن ۴ تنش داخلی روی نقاط بحرانی $H$ (لبه) و $K$ (تار خنثی)',
      titleEn: 'Combined Stress Superposition Map at Critical Surface Points $H$ & $K$',
      subtitleFa: 'نقطه $H$: بیشینه خمش + پیچش ($V=0$)  |  نقطه $K$: بیشینه برش عرضی + پیچش ($M=0$)',
      subtitleEn: 'Point $H$: Peak flexure + torsion ($Q=0$)  |  Point $K$: Peak transverse shear + torsion ($y=0$)',
      captionFa: 'در نقطه $K$ روی تار خنثی، حتماً بررسی کنید آیا فلش برش پیچشی ($Tc/J$) و برش عرضی ($VQ/It$) هم‌جهت‌اند (جمع می‌شوند) یا خلاف‌جهت (کسر می‌شوند)!',
      captionEn: 'At neutral-axis point $K$, check vector directions carefully: torsional $Tc/J$ and transverse $VQ/It$ may add or cancel!',
    },
    table: {
      titleFa: 'ماتریس سوپرپوزیشن بارگذاری مرکب در نقاط مختلف مقطع',
      titleEn: 'Combined Loading Superposition Matrix by Point Location',
      subtitleFa: 'کدام تنش‌ها در هر نقطه صفر و کدام‌ها بیشینه می‌شوند؟',
      subtitleEn: 'Which stress terms vanish vs. peak at each critical cross-section point',
      headersFa: ['بار داخلی در مقطع', 'فرمول تنش', 'نقطه لبه بیرونی $H$ (فاصله $c$)', 'نقطه تار خنثی $K$ ($y = 0$)'],
      headersEn: ['Internal Load', 'Stress Formula', 'Outer Fiber $H$ ($y = c$)', 'Neutral Axis $K$ ($y = 0$)'],
      rows: [
        {
          cellsFa: ['نیروی محوری ($N$)', '$\\sigma_N = \\frac{N}{A}$', 'حضور کامل (کشش $+$ یا فشار $-$)', 'حضور کامل (یکنواخت در کل مقطع)'],
          cellsEn: ['Axial Force ($N$)', '$\\sigma_N = \\frac{N}{A}$', 'Active ($+$ tension or $-$ comp.)', 'Active (uniform across section)'],
        },
        {
          cellsFa: ['لنگر خمشی ($M$)', '$\\sigma_M = \\mp\\frac{M y}{I}$', '**بیشینه** ($\\pm Mc/I$)', '**صفر** ($y = 0 \\Rightarrow \\sigma_M = 0$)'],
          cellsEn: ['Bending Moment ($M$)', '$\\sigma_M = \\mp\\frac{M y}{I}$', '**Maximum** ($\\pm Mc/I$)', '**Zero** ($y = 0 \\Rightarrow \\sigma_M = 0$)'],
          highlight: true,
        },
        {
          cellsFa: ['گشتاور پیچشی ($T$, دایره‌ای)', '$\\tau_T = \\frac{T \\rho}{J}$', '**بیشینه** ($Tc/J$ روی سطح)', '**بیشینه** ($Tc/J$ روی محیط بیرونی)'],
          cellsEn: ['Torque ($T$, circular)', '$\\tau_T = \\frac{T \\rho}{J}$', '**Maximum** ($Tc/J$ at outer radius)', '**Maximum** ($Tc/J$ at outer radius)'],
        },
        {
          cellsFa: ['نیروی برشی عرضی ($V$)', '$\\tau_V = \\frac{V Q}{I t}$', '**صفر** (در سطح آزاد $Q = 0$)', '**بیشینه** (تار خنثی $Q_{\\max}$؛ هم‌جهت یا خلاف $\\tau_T$)'],
          cellsEn: ['Transverse Shear ($V$)', '$\\tau_V = \\frac{V Q}{I t}$', '**Zero** (free surface $Q = 0$)', '**Maximum** ($Q_{\\max}$; check sign vs. $\\tau_T$)'],
          highlight: true,
        },
      ],
    },
  },

  ch16: {
    chapterId: 'ch16',
    photo: {
      src: '/images/mechanics/mech_combined_bridge_sections.webp',
      titleFa: 'پروفیل‌های استاندارد فولادی (W, C, HSS) و ضمائم مهندسی A تا E',
      titleEn: 'Standard Rolled Structural Steel Shapes (W, C, HSS) & Appendices A–E',
      captionFa:
        'طراحی سریع هر تیر، ستون یا شفت بدون حفظ کردن اعداد آغاز نمی‌شود: استفاده صحیح از جداول ممان اینرسی مقاطع مرکب، پروفیل‌های نوردشده (Appendix B) و خواص مصالح (Appendix D) ستون فقرات محاسبات مهندسی است.',
      captionEn:
        'Rapid design of beams, shafts, and columns relies on geometric section tables, rolled W/C/HSS properties (Appendix B), deflection tables (Appendix C), and material constants (Appendix D).',
      calloutFa: 'قضیه طلایی اشتاینر (محورهای موازی): هرگز $I_x = \\sum I_{ci}$ را بدون اضافه کردن جمله انتقال $A_i d_i^2$ جمع نزنید!',
      calloutEn: 'Parallel-axis rule: Never sum component inertias without adding the transfer term $A_i d_i^2$ ($d_i = |\\bar{y} - y_i|$)!',
    },
    diagram: {
      titleFa: 'مرکز سطح مقطع مرکب (T/I)، قضیه محورهای موازی و مقاطع پایه هندسی',
      titleEn: 'Composite Section Centroid, Parallel-Axis Theorem & Standard Inertias',
      subtitleFa: 'محاسبه مرحله‌ای $\\bar{y} = \\frac{\\sum A_i y_i}{\\sum A_i}$ و $I_{\\bar{x}} = \\sum (I_{ci} + A_i d_i^2)$',
      subtitleEn: 'Stepwise computation of composite $\\bar{y}$ and centroidal moment of inertia $I_{\\bar{x}}$',
      captionFa: 'در صفحه پایین همین فصل، بخش «جداول کامل ضمائم A تا E» همراه با سازنده تعاملی مقطع مرکب در دسترس شماست.',
      captionEn: 'Scroll below to explore the full interactive Appendices A–E tables and live composite section inertia builder.',
    },
    table: {
      titleFa: 'جدول چکیده مساحت، مرکز سطح و ممان اینرسی اشکال پایه (Appendix A)',
      titleEn: 'Appendix A Summary: Areas, Centroids & Centroidal Moments of Inertia',
      subtitleFa: 'مبنای محاسبه ممان اینرسی تمام مقاطع مرکب T، I، جعبه‌ای و ناودانی',
      subtitleEn: 'Building blocks for all composite T, I, box, and channel section analyses',
      headersFa: ['شکل هندسی پایه', 'مساحت ($A$)', 'فاصله مرکز سطح ($\\bar{y}$)', 'ممان اینرسی مرکزی ($I_{\\bar{x}}$)'],
      headersEn: ['Basic Shape', 'Area ($A$)', 'Centroid Location ($\\bar{y}$)', 'Centroidal Inertia ($I_{\\bar{x}}$)'],
      rows: [
        {
          cellsFa: ['مستطیل ($b \\times h$)', '$b\\,h$', '$h / 2$ از قاعده', '$\\frac{1}{12}b h^3$ ($I_{\\text{base}} = \\frac{1}{3}bh^3$)'],
          cellsEn: ['Rectangle ($b \\times h$)', '$b\\,h$', '$h / 2$ from base', '$\\frac{1}{12}b h^3$ ($I_{\\text{base}} = \\frac{1}{3}bh^3$)'],
          highlight: true,
        },
        {
          cellsFa: ['مثلث (قاعده $b$، ارتفاع $h$)', '$\\frac{1}{2}b\\,h$', '$h / 3$ از قاعده', '$\\frac{1}{36}b h^3$ ($I_{\\text{base}} = \\frac{1}{12}bh^3$)'],
          cellsEn: ['Triangle (base $b$, height $h$)', '$\\frac{1}{2}b\\,h$', '$h / 3$ from base', '$\\frac{1}{36}b h^3$ ($I_{\\text{base}} = \\frac{1}{12}bh^3$)'],
        },
        {
          cellsFa: ['دایره کامل (شعاع $r$ / قطر $d$)', '$\\pi r^2 = \\frac{\\pi d^2}{4}$', 'در مرکز دایره', '$I_x = I_y = \\frac{\\pi r^4}{4} = \\frac{\\pi d^4}{64}$ ($J = 2I_x$)'],
          cellsEn: ['Full Circle (radius $r$)', '$\\pi r^2 = \\frac{\\pi d^2}{4}$', 'Geometric center', '$I_x = I_y = \\frac{\\pi r^4}{4} = \\frac{\\pi d^4}{64}$ ($J = 2I_x$)'],
          highlight: true,
        },
        {
          cellsFa: ['نیم‌دایره (شعاع $r$)', '$\\frac{1}{2}\\pi r^2$', '$\\frac{4r}{3\\pi} \\approx 0.424r$ از قطر', '$I_{\\bar{x}} \\approx 0.1098\\,r^4$ ($I_{\\text{diam}} = \\frac{\\pi r^4}{8}$)'],
          cellsEn: ['Semicircle (radius $r$)', '$\\frac{1}{2}\\pi r^2$', '$\\frac{4r}{3\\pi} \\approx 0.424r$ from diam.', '$I_{\\bar{x}} \\approx 0.1098\\,r^4$ ($I_{\\text{diam}} = \\frac{\\pi r^4}{8}$)'],
        },
      ],
    },
  },
};
