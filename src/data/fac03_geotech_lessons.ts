import type { StandardUniversityLesson } from './university_lessons_types';

export const FAC03_GEOTECH_LESSONS: Record<string, StandardUniversityLesson> = {
  f3_phase: {
    subtopicId: 'f3_phase',
    facultyId: 'fac03',
    code: 'GT-301',
    titleFa: 'منشأ خاک، روابط سه‌فازی و مشخصات فیزیکی خاک',
    titleEn: 'Soil Origin, Three-Phase Relationships & Index Properties',
    prerequisitesFa: ['فیزیک مکانیک (جرم، حجم و چگالی)', 'آشنایی با کانی‌های رسی و سنگی پایه'],
    prerequisitesEn: ['Basic physics (mass, volume, density)', 'Introductory geology & clay minerals'],
    learningObjectivesFa: [
      'درک منشأ تشکیل خاک‌های درجا و انتقالی و تفاوت ساختاری خاک‌های درشت‌دانه و رسی',
      'استخراج روابط دقیق میان نسبت پوکی e، تخلخل n، رطوبت w، درجه اشباع Sr و چگالی دانه Gs',
      'محاسبه وزن مخصوص خشک، مرطوب، اشباع و غوطه‌ور در مهندسی پی و خاکریزی',
    ],
    learningObjectivesEn: [
      'Distinguish residual vs. transported soils and granular vs. cohesive clay fabrics',
      'Relate void ratio e, porosity n, water content w, saturation Sr, and specific gravity Gs',
      'Compute dry, moist, saturated, and submerged unit weights in foundation engineering',
    ],
    introductionFa:
      'خاک برخلاف فولاد و بتن یک مصالح طبیعی سه‌فازی متشکل از دانه‌های جامد، آب و هواست. هر تحلیل ژئوتکنیکی از تراکم و نشست تا پایداری شیروانی نیازمند شناخت دقیق نسبت‌های وزنی و حجمی این سه فاز است.',
    introductionEn:
      'Unlike manufactured steel or concrete, soil is a three-phase particulate medium of solid mineral grains, pore water, and air. Every geotechnical calculation—from compaction to settlement—starts with phase mass-volume relationships.',
    conceptualExplanationFa: [
      'خاک‌ها از هوازدگی فیزیکی و شیمیایی سنگ‌ها پدید می‌آیند؛ درشت‌دانه‌ها (ماسه و شن) رفتار اصطکاکی دارند، اما ریزدانه‌های رسی دارای صفحات باردار الکتریکی و جذب آب مضاعف هستند. برای تحلیل سه‌فازی معمولاً حجم فاز جامد را برابر واحد (Vs = 1) فرض می‌کنند؛ آنگاه حجم کل حفره‌ها برابر نسبت پوکی e و حجم کل برابر 1 + e می‌شود.',
      'رابطه طلایی Se = w·Gs قلب مکانیک خاک فازی است که چهار کمیت اصلی (درجه اشباع، نسبت پوکی، رطوبت وزنی و وزن مخصوص دانه) را به یکدیگر پیوند می‌دهد.',
    ],
    conceptualExplanationEn: [
      'Physical and chemical weathering forms soils; coarse grains behave frictionally, whereas clay platelets carry surface charges governing water adsorption. Taking solid volume Vs = 1 gives void volume Vv = e and total volume Vt = 1 + e.',
      'The fundamental identity Sr·e = w·Gs couples saturation, void ratio, gravimetric moisture, and specific gravity into one universal equation.',
    ],
    definitions: [
      {
        termFa: 'نسبت پوکی (e = Vv / Vs)',
        termEn: 'Void Ratio (e)',
        defFa: 'نسبت حجم حفره‌ها به حجم دانه‌های جامد؛ معمولاً برای ماسه 0.4 تا 0.9 و برای رس نرم تا 1.5 و بیشتر است.',
        defEn: 'Ratio of void volume to solid grain volume (typically 0.4–0.9 for sands, higher for soft clays).',
      },
      {
        termFa: 'رطوبت وزنی (w = Ww / Ws)',
        termEn: 'Gravimetric Water Content (w)',
        defFa: 'نسبت وزن آب تبخیرشونده در آون ۱۰۵ درجه سانتی‌گراد به وزن دانه‌های خشک خاک (معمولاً بر حسب درصد).',
        defEn: 'Ratio of pore water weight to oven-dry solid grain weight, expressed as a percentage.',
      },
    ],
    formulas: [
      {
        nameFa: 'رابطه اصلی اشباع، تخلخل و نسبت پوکی',
        nameEn: 'Fundamental Saturation & Porosity Identity',
        latex: 'S_r\\,e = w\\,G_s, \\qquad n = \\frac{e}{1+e}, \\qquad e = \\frac{n}{1-n}',
        symbolsFa: 'Sr: درجه اشباع (0..1)، e: نسبت پوکی، w: رطوبت (اعشاری)، Gs: وزن مخصوص دانه جامد (~2.65–2.75).',
        symbolsEn: 'Sr: saturation (0–1), e: void ratio, w: water content (decimal), Gs: solid specific gravity.',
      },
      {
        nameFa: 'وزن‌های مخصوص خشک، مرطوب و اشباع',
        nameEn: 'Dry, Moist & Saturated Unit Weights',
        latex: '\\gamma_d = \\frac{G_s\\gamma_w}{1+e}, \\quad \\gamma = \\gamma_d(1+w), \\quad \\gamma_{\\text{sat}} = \\frac{(G_s+e)\\gamma_w}{1+e}',
        symbolsFa: 'γw = 9.81 kN/m³ وزن مخصوص آب؛ وزن مخصوص غوطه‌ور برابر γ′ = γ_sat − γ_w است.',
        symbolsEn: 'γw = 9.81 kN/m³; submerged (buoyant) unit weight is γ′ = γ_sat − γ_w.',
      },
    ],
    units: [
      { quantityFa: 'وزن مخصوص (γ, γd, γsat)', quantityEn: 'Unit Weight', siUnit: 'kN/m³', noteFa: 'آب = 9.81 kN/m³', noteEn: 'Water = 9.81 kN/m³' },
      { quantityFa: 'نسبت پوکی و Gs', quantityEn: 'Void Ratio & Gs', siUnit: 'dimensionless', noteFa: 'بدون بعد', noteEn: 'Dimensionless' },
    ],
    workedExample: {
      titleFa: 'محاسبه تمام شاخص‌های فازی یک نمونه خاک طبیعی',
      titleEn: 'Complete Phase Properties of an Undisturbed Soil Sample',
      givenFa: 'یک نمونه خاک دارای Gs = 2.68، نسبت پوکی e = 0.65 و رطوبت وزنی w = 18% است (γw = 9.81 kN/m³).',
      givenEn: 'An undisturbed soil sample has Gs = 2.68, e = 0.65, and water content w = 18% (γw = 9.81 kN/m³).',
      steps: [
        {
          fa: 'گام ۱: محاسبه تخلخل n و درجه اشباع Sr',
          en: 'Step 1: Compute porosity n and degree of saturation Sr',
          latex: 'n = \\frac{0.65}{1+0.65} = 0.3939\\;(39.39\\%),\\qquad S_r = \\frac{0.18\\times 2.68}{0.65} = 0.7422\\;(74.22\\%)',
        },
        {
          fa: 'گام ۲: محاسبه وزن مخصوص خشک، مرطوب و اشباع کامل',
          en: 'Step 2: Evaluate dry, moist, and saturated unit weights',
          latex: '\\gamma_d = \\frac{2.68\\times 9.81}{1.65}=15.93,\\quad \\gamma = 15.93(1.18)=18.80,\\quad \\gamma_{\\text{sat}} = \\frac{(2.68+0.65)9.81}{1.65}=19.80\\;\\text{kN/m}^3',
        },
      ],
      answerFa: 'پاسخ نهایی: n = 39.4%، Sr = 74.2%، γd = 15.93 kN/m³، γ = 18.80 kN/m³ و γsat = 19.80 kN/m³ (مطابق خروجی ابزار ۱۹).',
      answerEn: 'Answer: n = 39.4%, Sr = 74.2%, γd = 15.93 kN/m³, γ = 18.80 kN/m³, γsat = 19.80 kN/m³.',
    },
    diagramType: 'geo_phase_block',
    diagramCaptionFa: 'مدل سه‌فازی جامد–آب–هوا با نمایش حجم نسبی Vs = 1 و Vv = e.',
    diagramCaptionEn: 'Three-phase soil block illustrating normalized solid volume Vs = 1 and void volume Vv = e.',
    commonMistakesFa: [
      'جاگذاری w به‌صورت درصد (مثلاً 18 به‌جای 0.18) در فرمول Se = w·Gs.',
      'اشتباه گرفتن وزن مخصوص مرطوب (γ) با وزن مخصوص خشک (γd = γ/(1+w)) در محاسبات خاکریزی.',
    ],
    commonMistakesEn: [
      'Substituting water content w as percentage (18 instead of 0.18) inside Sr·e = w·Gs.',
      'Confusing total moist unit weight γ with dry unit weight γd = γ/(1+w).',
    ],
    practicalNotesFa: [
      'اگر خاکی زیر تراز آب زیرزمینی قرار داشته باشد، معمولاً اشباع کامل (Sr = 100%) فرض شده و از γ′ = γsat − γw استفاده می‌شود.',
    ],
    practicalNotesEn: [
      'Soils below the groundwater table are normally treated as fully saturated (Sr = 100%), utilizing submerged γ′ for effective stress.',
    ],
    exercises: [
      {
        id: 'ex_f3_ph1',
        questionFa: 'اگر وزن مخصوص مرطوب خاکی 19.5 kN/m³ و رطوبت آن 16% باشد، وزن مخصوص خشک γd چند است؟',
        questionEn: 'Find dry unit weight γd if moist unit weight γ = 19.5 kN/m³ at water content w = 16%.',
        solutionFa: 'از رابطه γd = γ/(1+w) داریم: γd = 19.5 / 1.16 = 16.81 kN/m³.',
        solutionEn: 'Using γd = γ/(1+w) gives 19.5 / 1.16 = 16.81 kN/m³.',
        solutionLatex: '\\gamma_d = \\frac{19.5}{1 + 0.16} = 16.81\\;\\text{kN/m}^3',
      },
      {
        id: 'ex_f3_ph2',
        questionFa: 'در یک خاک اشباع (Sr = 1.0) با w = 25% و Gs = 2.70، نسبت پوکی e و تخلخل n را بیابید.',
        questionEn: 'For a saturated clay (Sr = 1.0) with w = 25% and Gs = 2.70, find e and n.',
        solutionFa: 'e = w·Gs/1 = 0.25×2.70 = 0.675 و n = 0.675/(1+0.675) = 0.403 (40.3%).',
        solutionEn: 'e = 0.25×2.70 = 0.675 and n = 0.675/1.675 = 40.3%.',
        solutionLatex: 'e = 0.25\\times 2.70 = 0.675,\\qquad n = \\frac{0.675}{1.675} = 40.3\\%',
      },
    ],
    summaryFa:
      'روابط فازی چهارچوب پایه محاسبات وزنی–حجمی خاک را می‌سازند و پیونددهنده آزمایشگاه و طراحی ژئوتکنیکی هستند.',
    summaryEn:
      'Three-phase mass-volume identities link laboratory index measurements directly to field unit weights and saturation states.',
    references: [
      'Das, B. M., & Sobhan, K. (2022). Principles of Geotechnical Engineering (10th Ed.), Chapter 3.',
      'ASTM D854 / D2216 Standard Test Methods for Specific Gravity and Water Content.',
    ],
    recommendedCalcId: 'geotech_lab',
    recommendedGeotechMode: 'phase_uscs',
  },

  f3_classification: {
    subtopicId: 'f3_classification',
    facultyId: 'fac03',
    code: 'GT-302',
    titleFa: 'دانه‌بندی، حدود اتربرگ و طبقه‌بندی خاک (USCS و AASHTO)',
    titleEn: 'Gradation, Atterberg Limits & Soil Classification (USCS / AASHTO)',
    prerequisitesFa: ['روابط سه‌فازی و رطوبت وزنی'],
    prerequisitesEn: ['Phase relations and water content'],
    learningObjectivesFa: [
      'محاسبه ضرایب یکنواختی Cu و انحنا Cc از منحنی دانه‌بندی الک و هیدرومتری',
      'تفسیر حد روانی LL، حد خمیری PL و شاخص خمیری PI در نمودار خمیری کاساگرانده',
      'طبقه‌بندی کامل خاک‌های درشت‌دانه و ریزدانه بر اساس سیستم متحد (USCS) و آشتو',
    ],
    learningObjectivesEn: [
      'Compute uniformity coefficient Cu and curvature coefficient Cc from grain-size curves',
      'Interpret LL, PL, and PI on Casagrande’s Plasticity Chart (A-line)',
      'Classify coarse and fine-grained soils via USCS and AASHTO systems',
    ],
    introductionFa:
      'توصیف کیفی خاک مانند «رس نرم» یا «ماسه شنی» برای کار مهندسی کافی نیست. سیستم طبقه‌بندی متحد (USCS) در مهندسی ساختمان و سیستم AASHTO در راه‌سازی، زبان مشترک مهندسان برای پیش‌بینی رفتار نفوذپذیری، تراکم و مقاومت برشی خاک است.',
    introductionEn:
      'Qualitative soil names are ambiguous; engineering practice relies on USCS (building foundations) and AASHTO (highways) to classify soils systematically from sieve gradation and Atterberg consistency limits.',
    conceptualExplanationFa: [
      'اگر بیش از ۵۰٪ وزنی خاک روی الک شماره ۲۰۰ (0.075 mm) باقی بماند، خاک درشت‌دانه (شن G یا ماسه S) است که بر اساس ضرایب Cu و Cc به خوب‌دانه‌بندی‌شده (W) یا بددانه‌بندی‌شده (P) و یا دارای ریزدانه (M/C) تقسیم می‌شود. اگر ۵۰٪ یا بیشتر از الک ۲۰۰ عبور کند، خاک ریزدانه (سیلت M یا رس C) است که با LL و PI در نمودار کاساگرانده رده‌بندی می‌شود.',
      'مرز خط A در نمودار کاساگرانده با معادله PI = 0.73(LL − 20) رس‌ها (بالای خط A) را از سیلت‌ها و خاک‌های آلی (زیر خط A) جدا می‌کند و خط عمودی LL = 50% مرز خمیری کم (L) و زیاد (H) است.',
    ],
    conceptualExplanationEn: [
      'Coarse soils (>50% retained on No. 200 sieve, 0.075 mm) are classified as gravels (G) or sands (S) using Cu and Cc. Fine soils (≥50% passing No. 200) are classified on the Plasticity Chart using LL and PI.',
      'Casagrande’s A-line PI = 0.73(LL − 20) separates clays (above) from silts (below), while LL = 50% separates low (L) from high (H) plasticity.',
    ],
    definitions: [
      {
        termFa: 'حد روانی (LL) و حد خمیری (PL)',
        termEn: 'Liquid Limit (LL) & Plastic Limit (PL)',
        defFa: 'LL رطوبتی است که خاک با ۲۵ ضربه دستگاه کاساگرانده شیار را می‌بندد؛ PL کمترین رطوبتی است که خاک در فتیله ۳ میلی‌متری ترک می‌خورد.',
        defEn: 'LL marks transition from plastic to liquid state (25 blows); PL marks transition from semi-solid to plastic (3 mm thread).',
      },
      {
        termFa: 'ضریب یکنواختی (Cu = D60/D10)',
        termEn: 'Coefficient of Uniformity (Cu)',
        defFa: 'شاخص گستردگی اندازه دانه‌ها؛ برای شن خوب‌دانه‌بندی‌شده GW باید Cu ≥ 4 و برای ماسه خوب‌دانه‌بندی‌شده SW باید Cu ≥ 6 باشد.',
        defEn: 'Grain-size spread ratio; well-graded requires Cu ≥ 4 (gravel) or Cu ≥ 6 (sand), alongside 1 ≤ Cc ≤ 3.',
      },
    ],
    formulas: [
      {
        nameFa: 'ضرایب منحنی دانه‌بندی و شاخص خمیری',
        nameEn: 'Gradation Coefficients & Plasticity Index',
        latex: 'C_u = \\frac{D_{60}}{D_{10}}, \\qquad C_c = \\frac{D_{30}^2}{D_{60}\\,D_{10}}, \\qquad PI = LL - PL',
        symbolsFa: 'D10, D30, D60: قطر دانه‌های متناظر ۱۰٪، ۳۰٪ و ۶۰٪ عبوری از منحنی دانه‌بندی.',
        symbolsEn: 'D10, D30, D60: particle diameters at 10%, 30%, and 60% passing by weight.',
      },
      {
        nameFa: 'معادله خط A در نمودار خمیری کاساگرانده',
        nameEn: 'Casagrande A-Line Equation',
        latex: 'PI_A = 0.73\\,(LL - 20)',
        symbolsFa: 'اگر PI ≥ PI_A (و PI ≥ 7) خاک رسی (C) و در غیر این صورت سیلتی (M) است.',
        symbolsEn: 'Above A-line indicates Clay (C); below A-line indicates Silt (M) or organic soil.',
      },
    ],
    units: [
      { quantityFa: 'قطر دانه (D10, D30, D60)', quantityEn: 'Grain Size', siUnit: 'mm', noteFa: 'الک ۲۰۰ برابر 0.075 mm، الک ۴ برابر 4.75 mm', noteEn: 'No. 200 = 0.075 mm; No. 4 = 4.75 mm' },
      { quantityFa: 'حدود اتربرگ (LL, PL, PI)', quantityEn: 'Atterberg Limits', siUnit: '%', noteFa: 'درصد رطوبت وزنی', noteEn: 'Moisture percentage' },
    ],
    workedExample: {
      titleFa: 'طبقه‌بندی یک خاک ریزدانه با حدود اتربرگ در USCS',
      titleEn: 'USCS Classification of a Fine-Grained Soil via Atterberg Limits',
      givenFa: 'در یک خاک ۶۸٪ از الک شماره ۲۰۰ عبور می‌کند. حدود اتربرگ آن LL = 42% و PL = 22% اندازه‌گیری شده است.',
      givenEn: 'A soil has 68% passing the No. 200 sieve, with LL = 42% and PL = 22%.',
      steps: [
        {
          fa: 'گام ۱: کنترل ریزدانه بودن و محاسبه شاخص خمیری PI',
          en: 'Step 1: Verify fine-grained (>50% passing #200) and compute PI',
          latex: 'PI = 42 - 22 = 20\\%',
        },
        {
          fa: 'گام ۲: مقایسه با خط A و مرز LL = 50%',
          en: 'Step 2: Compare against Casagrande A-line and LL = 50% boundary',
          latex: 'PI_A = 0.73(42 - 20) = 16.06\\% < PI = 20\\%,\\quad LL = 42 < 50 \\implies \\text{CL}',
        },
      ],
      answerFa: 'پاسخ نهایی: چون درصد عبوری از الک ۲۰۰ بیش از ۵۰٪، LL < 50 و نقطه بالای خط A است، گروه خاک طبق USCS برابر CL (رس با خمیری کم) است.',
      answerEn: 'Answer: With 68% fines, LL < 50, and PI above the A-line, the USCS classification is CL (lean clay).',
    },
    diagramType: 'geo_classification_chart',
    diagramCaptionFa: 'نمودار خمیری کاساگرانده با خط A و تقسیم‌بندی نواحی CL، CH، ML و MH.',
    diagramCaptionEn: 'Casagrande Plasticity Chart showing A-line boundary and CL/CH/ML/MH classification zones.',
    commonMistakesFa: [
      'چک کردن Cu و Cc هنگام وجود بیش از ۱۲٪ ریزدانه (در خاک‌های با ریزدانه > ۱۲٪ حدود اتربرگ تعیین‌کننده سمبل دوم هستند).',
      'مخلوط کردن درصد عبوری الک ۴ در تعریف شن/ماسه (مقایسه باید بین درصد شن و ماسه نسبت به کسر درشت‌دانه باشد).',
    ],
    commonMistakesEn: [
      'Applying Cu/Cc when fines exceed 12% (Atterberg limits govern the dual/second symbol above 12% fines).',
      'Comparing total retained #4 instead of gravel vs. sand share of the coarse fraction.',
    ],
    practicalNotesFa: [
      'خاک‌های CH دارای تورم‌پذیری و نشست تحکیمی بسیار بالا بوده و برای زیرسازی روسازی یا پی‌های سبک نامطلوب‌اند.',
    ],
    practicalNotesEn: [
      'High-plasticity clays (CH) exhibit high swell-shrink potential and slow, large consolidation settlements.',
    ],
    exercises: [
      {
        id: 'ex_f3_cl1',
        questionFa: 'خاکی با ۸۰٪ عبوری از الک ۲۰۰ دارای LL = 62% و PL = 36% است. رده USCS آن چیست؟',
        questionEn: 'Classify a fine soil (80% passing #200) with LL = 62% and PL = 36%.',
        solutionFa: 'PI = 62 - 36 = 26%. مقدار خط A برابر 0.73(62-20) = 30.66%. چون PI < 30.66 و LL > 50، خاک MH (سیلت با خمیری زیاد) است.',
        solutionEn: 'PI = 26% < A-line (30.66%) with LL > 50%, giving MH (elastic silt).',
        solutionLatex: 'PI = 26\\% < PI_A = 0.73(62-20)=30.66\\% \\implies \\text{MH}',
      },
      {
        id: 'ex_f3_cl2',
        questionFa: 'برای یک ماسه تمیز با D60 = 1.8 mm، D30 = 0.7 mm و D10 = 0.2 mm بررسی کنید آیا SW است؟',
        questionEn: 'Check whether a clean sand with D60 = 1.8 mm, D30 = 0.7 mm, D10 = 0.2 mm qualifies as well-graded (SW).',
        solutionFa: 'Cu = 1.8/0.2 = 9.0 (≥ 6) و Cc = 0.7²/(1.8×0.2) = 1.36 (بین ۱ و ۳) ⇒ هر دو شرط برقرار است ⇒ SW.',
        solutionEn: 'Cu = 9.0 ≥ 6 and Cc = 1.36 ∈ [1, 3]; both criteria pass ⇒ SW.',
        solutionLatex: 'C_u = 9.0\\ge 6,\\quad C_c = \\frac{0.49}{0.36}=1.36\\in[1,3] \\implies \\text{SW}',
      },
    ],
    summaryFa:
      'طبقه‌بندی USCS با ترکیب منحنی دانه‌بندی و نمودار کاساگرانده تصویر مهندسی دقیقی از رفتار مکانیکی و زهکشی خاک به دست می‌دهد.',
    summaryEn:
      'Combining sieve gradation (Cu, Cc) with Atterberg limits (LL, PI) yields standardized USCS classification predictive of strength and permeability.',
    references: [
      'ASTM D2487 Standard Practice for Classification of Soils for Engineering Purposes (USCS).',
      'Das, B. M. (2022). Principles of Geotechnical Engineering, Chapter 5.',
    ],
    recommendedCalcId: 'geotech_lab',
    recommendedGeotechMode: 'phase_uscs',
  },

  f3_compaction: {
    subtopicId: 'f3_compaction',
    facultyId: 'fac03',
    code: 'GT-303',
    titleFa: 'تراکم خاک (آزمایش پروکتور و کنترل تراکم صحرایی)',
    titleEn: 'Soil Compaction (Proctor Curves & Field Density Control)',
    prerequisitesFa: ['روابط فازی و محاسبه γd'],
    prerequisitesEn: ['Phase relations and γd'],
    learningObjectivesFa: [
      'تمایز میان تراکم مکانیکی فوری (خروج هوا) و تحکیم بلندمدت (خروج آب)',
      'تفسیر منحنی تراکم γd–w، رطوبت بهینه OMC، حداکثر چگالی خشک γd,max و منحنی حفره صفر (ZAV)',
      'ارزیابی درصد تراکم نسبی صحرایی (RC = γd,field / γd,max) با روش مخروط ماسه یا چگالی‌سنج هسته‌ای',
    ],
    learningObjectivesEn: [
      'Distinguish rapid mechanical compaction (air expulsion) from slow consolidation (water drainage)',
      'Interpret the γd–w compaction curve, OMC, γd,max, and Zero-Air-Voids (ZAV) saturation envelope',
      'Verify field relative compaction RC against project specifications',
    ],
    introductionFa:
      'در ساخت خاکریزهای بزرگراه، سدهای خاکی و آماده‌سازی بستر پی، کوبش مکانیکی لایه‌به‌لایه خاک با غلتک باعث افزایش مقاومت برشی، کاهش نشست و کنترل نفوذپذیری می‌شود. منحنی پروکتور راهنمای مهندس برای تعیین رطوبت بهینه پاشش آب در کارگاه است.',
    introductionEn:
      'Mechanical compaction in embankments, highway subgrades, and structural fills densifies soil by expelling air—boosting shear strength and cutting settlement. Proctor testing identifies the optimum moisture content (OMC) for rollers.',
    conceptualExplanationFa: [
      'در آزمایش پروکتور استاندارد (انرژی حدود 600 kJ/m³) و پروکتور اصلاح‌شده (انرژی حدود 2700 kJ/m³ برای باند فرودگاه و بارهای سنگین)، با افزایش رطوبت آب نقش روان‌کننده بین دانه‌ها را ایفا کرده و γd تا نقطه OMC افزایش می‌یابد. پس از OMC آب اضافه جایگزین ذرات جامد شده و چگالی خشک کاهش می‌یابد.',
      'منحنی تئوری حفره هوای صفر (Zero-Air-Voids یا Sr = 100%) کران بالای دست‌نیافتنی تراکم است؛ زیرا کوبش مکانیکی هرگز نمی‌تواند ۱۰۰٪ حباب‌های هوای محبوس را خارج کند.',
    ],
    conceptualExplanationEn: [
      'Standard Proctor (~600 kJ/m³) and Modified Proctor (~2700 kJ/m³) show γd rising with moisture up to OMC as water lubricates grain rearrangement, then dropping past OMC as water displaces solids.',
      'The Zero-Air-Voids (ZAV, Sr = 100%) curve bounds all physically achievable compaction states from above.',
    ],
    definitions: [
      {
        termFa: 'رطوبت بهینه (OMC) و چگالی خشک ماکزیمم (γd,max)',
        termEn: 'Optimum Moisture Content & γd,max',
        defFa: 'قله منحنی تراکم آزمایشگاهی که با انرژی مشخص بیشترین وزن مخصوص خشک حاصل می‌شود.',
        defEn: 'Peak of the laboratory compaction curve giving maximum dry unit weight for a given effort.',
      },
      {
        termFa: 'تراکم نسبی (Relative Compaction)',
        termEn: 'Relative Compaction (RC)',
        defFa: 'نسبت وزن مخصوص خشک اندازه‌گیری‌شده در کارگاه به γd,max آزمایشگاهی (معمولاً ≥ 95% تا 98%).',
        defEn: 'Ratio of field dry unit weight to laboratory γd,max (commonly specified ≥ 95–98%).',
      },
    ],
    formulas: [
      {
        nameFa: 'وزن مخصوص خشک از روی چگالی مرطوب و منحنی اشباع کامل (ZAV)',
        nameEn: 'Dry Unit Weight & Zero-Air-Voids Equation',
        latex: '\\gamma_d = \\frac{\\gamma}{1 + w}, \\qquad \\gamma_{\\text{ZAV}} = \\frac{G_s\\,\\gamma_w}{1 + w\\,G_s}',
        symbolsFa: 'γ_ZAV: وزن مخصوص خشک تئوری در Sr = 100%؛ توجه شود هر چه w بیشتر شود γ_ZAV کاهش می‌یابد.',
        symbolsEn: 'γ_ZAV: theoretical 100%-saturation dry unit weight.',
      },
      {
        nameFa: 'درصد تراکم نسبی کارگاهی (RC)',
        nameEn: 'Field Relative Compaction',
        latex: 'RC(\\text{\\%}) = \\frac{\\gamma_{d,\\text{field}}}{\\gamma_{d,\\max}}\\times 100',
        symbolsFa: 'γ_d,field از آزمایش مخروط ماسه (ASTM D1556) یا هسته‌ای به‌دست می‌آید.',
        symbolsEn: 'γ_d,field measured by sand-cone (ASTM D1556) or nuclear gauge.',
      },
    ],
    units: [
      { quantityFa: 'انرژی کوبش پروکتور', quantityEn: 'Compaction Effort', siUnit: 'kJ/m³', noteFa: 'استاندارد ≈ 600، اصلاح‌شده ≈ 2700', noteEn: 'Standard ~600, Modified ~2700' },
      { quantityFa: 'وزن مخصوص خشک', quantityEn: 'Dry Unit Weight', siUnit: 'kN/m³', noteFa: '1 g/cm³ = 9.81 kN/m³', noteEn: '1 g/cm³ = 9.81 kN/m³' },
    ],
    workedExample: {
      titleFa: 'کنترل تراکم صحرایی بستر خاکریز و فاصله تا منحنی ZAV',
      titleEn: 'Field Compaction Control & ZAV Check',
      givenFa: 'حداکثر وزن مخصوص خشک پروکتور γd,max = 18.6 kN/m³ در رطوبت بهینه 13% و Gs = 2.68 است. آزمایش مخروط ماسه در کارگاه γ = 20.4 kN/m³ و w = 14% را نشان داد.',
      givenEn: 'Lab Proctor gives γd,max = 18.6 kN/m³ at OMC = 13% (Gs = 2.68). Field sand-cone test yields γ = 20.4 kN/m³ at w = 14%.',
      steps: [
        {
          fa: 'گام ۱: محاسبه وزن مخصوص خشک کارگاه و درصد تراکم نسبی RC',
          en: 'Step 1: Compute field dry unit weight and relative compaction RC',
          latex: '\\gamma_{d,\\text{field}} = \\frac{20.4}{1+0.14} = 17.89\\;\\text{kN/m}^3, \\qquad RC = \\frac{17.89}{18.6}\\times 100 = 96.2\\%',
        },
        {
          fa: 'گام ۲: کنترل فیزیکی با منحنی ZAV در رطوبت ۱۴٪',
          en: 'Step 2: Sanity-check against Zero-Air-Voids limit at w = 14%',
          latex: '\\gamma_{\\text{ZAV}}(14\\%) = \\frac{2.68\\times 9.81}{1 + 0.14\\times 2.68} = 19.12\\;\\text{kN/m}^3 > 17.89\\;(\\text{OK})',
        },
      ],
      answerFa: 'پاسخ نهایی: تراکم نسبی کارگاه ۹۶.۲٪ است (بزرگ‌تر از حد رایج ۹۵٪) و زیر منحنی تئوری ZAV قرار دارد.',
      answerEn: 'Answer: Field relative compaction is 96.2% (passes typical 95% spec) and remains below the ZAV upper bound.',
    },
    diagramType: 'geo_phase_block',
    diagramCaptionFa: 'تغییر نسبت فازی هوا و جامد در طی تراکم (کاهش نسبت پوکی e بدون تغییر رطوبت و خروج هوا).',
    diagramCaptionEn: 'Phase compression during compaction: air voids decrease while solid volume remains constant.',
    commonMistakesFa: [
      'عبور نقاط اندازه‌گیری آزمایشگاهی از منحنی ZAV که نشانه خطای آزمایش در رطوبت یا Gs است.',
      'تراکم خاک‌های رسی در سمت خشک بهینه بدون کنترل تورم؛ در هسته سدهای خاکی معمولاً سمت تر (+۱٪ تا +۲٪ OMC) برای نفوذپذیری کمتر ترجیح داده می‌شود.',
    ],
    commonMistakesEn: [
      'Plotting experimental dry densities above the ZAV line (impossible physically; indicates test error).',
      'Ignoring dry-side vs. wet-side OMC clay fabric (wet-side minimizes permeability in dam cores).',
    ],
    practicalNotesFa: [
      'افزایش انرژی غلتک همیشه γd,max را بالا می‌برد و OMC را کاهش می‌دهد.',
    ],
    practicalNotesEn: [
      'Higher compaction energy always raises γd,max and shifts OMC to a lower moisture percentage.',
    ],
    exercises: [
      {
        id: 'ex_f3_cp1',
        questionFa: 'مقدار γ_ZAV برای خاکی با Gs = 2.70 و رطوبت ۱۵٪ چقدر است؟',
        questionEn: 'Calculate γ_ZAV at w = 15% for a soil with Gs = 2.70.',
        solutionFa: 'γ_ZAV = (2.70 × 9.81) / (1 + 0.15 × 2.70) = 26.487 / 1.405 = 18.85 kN/m³.',
        solutionEn: 'γ_ZAV = (2.70 × 9.81) / (1 + 0.15 × 2.70) = 18.85 kN/m³.',
        solutionLatex: '\\gamma_{\\text{ZAV}} = \\frac{2.70\\times 9.81}{1 + 0.15(2.70)} = 18.85\\;\\text{kN/m}^3',
      },
      {
        id: 'ex_f3_cp2',
        questionFa: 'چرا در کارگاه‌های با رطوبت بالا، عبور غلتک سنگین روی رس اشباع باعث حالت «فشردگی و جابه‌جایی بدون تراکم» (Pumping) می‌شود؟',
        questionEn: 'Why does heavy rolling on saturated clay cause pumping without increasing density?',
        solutionFa: 'زیرا آب غیرقابل تراکم است و با بار سریع فرصت زهکشی ندارد؛ در نتیجه فشار منفذی بالا رفته و خاک به‌صورت خمیری به اطراف جابه‌جا می‌شود.',
        solutionEn: 'Pore water cannot drain instantaneously during rapid rolling, raising pore pressure and causing plastic rutting instead of air expulsion.',
      },
    ],
    summaryFa:
      'آزمایش پروکتور و کنترل تراکم نسبی تضمین می‌کند که لایه‌های خاکریزی به تراکم، سختی و نفوذپذیری طراحی‌شده برسند.',
    summaryEn:
      'Proctor curves and relative compaction verification ensure engineered fills achieve required density, strength, and low compressibility.',
    references: [
      'ASTM D698 (Standard Proctor) & ASTM D1557 (Modified Proctor).',
      'Holtz, R. D., Kovacs, W. D., & Sheahan, T. C. (2011). An Introduction to Geotechnical Engineering.',
    ],
    recommendedCalcId: 'geotech_lab',
    recommendedGeotechMode: 'phase_uscs',
  },

  f3_permeability: {
    subtopicId: 'f3_permeability',
    facultyId: 'fac03',
    code: 'GT-304',
    titleFa: 'نفوذپذیری (قانون دارسی) و تحلیل جریان آب در خاک (تراوش)',
    titleEn: 'Permeability (Darcy’s Law), Seepage & Flow Nets',
    prerequisitesFa: ['مکانیک سیالات پایه (معادله برنولی و بار هیدرولیکی)', 'نسبت پوکی e'],
    prerequisitesEn: ['Bernoulli total head', 'Soil void ratio e'],
    learningObjectivesFa: [
      'کاربرد قانون دارسی (v = k·i) و تمایز سرعت ظاهری با سرعت حقیقی تراوش در حفره‌ها',
      'محاسبه نفوذپذیری معادل لایه‌های خاک‌افقی و عمودی (k_eq,H و k_eq,V)',
      'محاسبه دبی نشت زیر سد یا سپر آب‌بند با شبکه جریان (Flow Net) و کنترل گرادیان خروجی',
    ],
    learningObjectivesEn: [
      'Apply Darcy’s law (v = k·i) and relate superficial velocity to seepage velocity (vs = v/n)',
      'Compute equivalent horizontal and vertical permeabilities in stratified deposits',
      'Estimate seepage discharge q = k·ΔH·(Nf/Nd) and exit hydraulic gradient using flow nets',
    ],
    introductionFa:
      'عبور آب از میان حفره‌های خاک، فشار منفذی ایجاد می‌کند که هم دبی نشت از زیر سدها و گودهای آبی را تعیین کرده و هم در صورت کنترل‌نشدن گرادیان خروجی، خطر رگاب (Piping) و شکست هیدرولیکی سازه را به دنبال دارد.',
    introductionEn:
      'Subsurface groundwater flow controls dewatering volumes, uplift beneath dams, and piping safety. Darcy’s Law and Laplace flow nets form the analytical foundation of geotechnical seepage design.',
    conceptualExplanationFa: [
      'در خاک‌ها سرعت حرکت آب بسیار کم (جریان آرام / لامینار) است و قانون خطی دارسی برقرار است: دبی واحد سطح (سرعت تخلیه v) برابر حاصل‌ضرب ضریب نفوذپذیری k در گرادیان هیدرولیکی i = Δh/L است. اما آب فقط از مساحت حفره‌ها (تخلخل n) عبور می‌کند؛ لذا سرعت واقعی آب در حفره‌ها برابر vs = v/n بزرگ‌تر است.',
      'در جریان دوبعدی ماندگار درون خاک همسانگرد، معادله لاپلاس به دو دسته خطوط عمودبرهم یعنی خطوط جریان (Nf کانال) و خطوط هم‌پتانسیل (Nd افت پتانسیل مساوی) منجر می‌شود.',
    ],
    conceptualExplanationEn: [
      'Laminar pore seepage obeys Darcy’s linear law: superficial velocity v = k·i. Since flow only occupies pore voids (porosity n), actual interstitial velocity is vs = v/n.',
      'Steady 2D seepage satisfies Laplace’s equation, generating orthogonal flow channels (Nf) and equipotential drops (Nd).',
    ],
    definitions: [
      {
        termFa: 'گرادیان هیدرولیکی (i = Δh/L)',
        termEn: 'Hydraulic Gradient (i)',
        defFa: 'میزان افت بار کل هیدرولیکی (Δh) در واحد طول مسیر جریان (L)؛ یک کمیت بی‌بعد است.',
        defEn: 'Total head loss Δh per unit flow-path length L (dimensionless).',
      },
      {
        termFa: 'رگاب و جوشش ماسه (Piping / Boiling)',
        termEn: 'Piping & Quick Condition',
        defFa: 'هنگامی که گرادیان رو به بالای خروجی به مقدار بحرانی icr = (Gs−1)/(1+e) برسد، تنش مؤثر صفر و خاک روان می‌شود.',
        defEn: 'Occurs when upward exit gradient approaches icr = (Gs−1)/(1+e), reducing effective stress to zero.',
      },
    ],
    formulas: [
      {
        nameFa: 'قانون دارسی و نفوذپذیری معادل لایه‌ای',
        nameEn: 'Darcy’s Law & Layered Equivalent Permeability',
        latex: 'q = k\\,i\\,A, \\quad v_s = \\frac{k\\,i}{n}, \\quad k_{H,\\text{eq}} = \\frac{\\sum k_j H_j}{\\sum H_j}, \\quad k_{V,\\text{eq}} = \\frac{\\sum H_j}{\\sum (H_j / k_j)}',
        symbolsFa: 'k: ضریب نفوذپذیری (m/s)، A: سطح مقطع کل، n: تخلخل، Hj: ضخامت لایه j.',
        symbolsEn: 'k: hydraulic conductivity (m/s), A: total area, n: porosity, Hj: thickness of layer j.',
      },
      {
        nameFa: 'دبی تراوش از شبکه جریان (Flow Net)',
        nameEn: '2D Flow Net Seepage Discharge',
        latex: 'q = k\\,\\Delta H\\,\\frac{N_f}{N_d}, \\qquad i_{\\text{exit}} = \\frac{\\Delta H / N_d}{\\ell_{\\text{exit}}}',
        symbolsFa: 'ΔH: اختلاف تراز آب بالادست و پایین‌دست، Nf: تعداد کانال‌های جریان، Nd: تعداد افت‌های پتانسیل.',
        symbolsEn: 'ΔH: total head difference, Nf: flow channels, Nd: equipotential drops, l_exit: last mesh length.',
      },
    ],
    units: [
      { quantityFa: 'ضریب نفوذپذیری (k)', quantityEn: 'Permeability k', siUnit: 'm/s, cm/s', noteFa: 'ماسه تمیز 10⁻⁴..10⁻² m/s، رس < 10⁻⁸ m/s', noteEn: 'Sand 10⁻⁴–10⁻² m/s; Clay < 10⁻⁸ m/s' },
      { quantityFa: 'دبی تراوش در واحد عرض (q)', quantityEn: 'Unit Seepage q', siUnit: 'm³/s/m', noteFa: 'دبی به ازای هر متر عرض سازه', noteEn: 'Flow rate per meter of wall/dam width' },
    ],
    workedExample: {
      titleFa: 'محاسبه دبی تراوش زیر سپر آب‌بند و کنترل ضریب اطمینان در برابر رگاب',
      titleEn: 'Seepage Beneath a Sheet-Pile Wall & Exit Gradient Safety Factor',
      givenFa: 'یک سپر آب‌بند اختلاف تراز آب ΔH = 4.5 m را در ماسه‌ای با k = 3.0 × 10⁻⁵ m/s نگه می‌دارد. شبکه جریان دارای Nf = 4، Nd = 10 و طول آخرین مش خروجی ℓ_exit = 1.2 m است (icr = 1.02).',
      givenEn: 'A sheet pile retains ΔH = 4.5 m on sand with k = 3.0 × 10⁻⁵ m/s. Flow net gives Nf = 4, Nd = 10, last mesh length ℓ_exit = 1.2 m, icr = 1.02.',
      steps: [
        {
          fa: 'گام ۱: محاسبه دبی نشت در واحد متر طول سپر و در شبانه‌روز (86400 s)',
          en: 'Step 1: Compute seepage rate per meter width (m³/day/m)',
          latex: 'q = (3.0\\times 10^{-5})(4.5)\\left(\\frac{4}{10}\\right) = 5.4\\times 10^{-5}\\;\\text{m}^3/\\text{s}/\\text{m} = 4.67\\;\\text{m}^3/\\text{day}/\\text{m}',
        },
        {
          fa: 'گام ۲: محاسبه گرادیان خروجی و ضریب اطمینان جوشش',
          en: 'Step 2: Evaluate exit hydraulic gradient and piping safety factor',
          latex: 'i_{\\text{exit}} = \\frac{4.5 / 10}{1.2} = 0.375, \\qquad FS_{\\text{piping}} = \\frac{i_{cr}}{i_{\\text{exit}}} = \\frac{1.02}{0.375} = 2.72',
        },
      ],
      answerFa: 'پاسخ نهایی: دبی نشت برابر 4.67 m³/day به ازای هر متر سپر و ضریب اطمینان در برابر رگاب برابر 2.72 است.',
      answerEn: 'Answer: Unit seepage is 4.67 m³/day/m and piping factor of safety is 2.72.',
    },
    diagramType: 'geo_seepage_flownet',
    diagramCaptionFa: 'شبکه جریان متعامد زیر سپر آب‌بند با کانال‌های جریان Nf و خطوط هم‌پتانسیل Nd.',
    diagramCaptionEn: 'Orthogonal seepage flow net beneath a sheet pile showing flow channels Nf and equipotential drops Nd.',
    commonMistakesFa: [
      'استفاده از تخلخل n به‌جای مساحت کل در فرمول قله‌ای دارسی (در q = k·i·A مقدار A مساحت کل مقطع است).',
      'جابه‌جایی میان kH,eq (میانگین حسابی وزنی) و kV,eq (میانگین هارمونیک وزنی که همیشه کوچک‌تر است).',
    ],
    commonMistakesEn: [
      'Using pore area instead of gross cross-sectional area A inside Darcy’s Q = k·i·A.',
      'Reversing horizontal (weighted arithmetic) and vertical (weighted harmonic) equivalent permeabilities.',
    ],
    practicalNotesFa: [
      'به‌دلیل لایه‌بندی طبیعی خاک‌های رسوبی، معمولاً نفوذپذیری افقی ۲ تا ۱۰ برابر نفوذپذیری قائم است.',
    ],
    practicalNotesEn: [
      'Natural sedimentary stratification commonly makes horizontal permeability 2× to 10× higher than vertical.',
    ],
    exercises: [
      {
        id: 'ex_f3_perm1',
        questionFa: 'دو لایه هم‌ضخامت 2m با نفوذپذیری k1 = 10⁻⁴ m/s و k2 = 10⁻⁶ m/s روی هم قرار دارند. نسبت kH,eq به kV,eq چقدر است؟',
        questionEn: 'Two equal 2 m layers have k1 = 10⁻⁴ m/s and k2 = 10⁻⁶ m/s. Find the ratio kH,eq / kV,eq.',
        solutionFa: 'kH = (10⁻⁴ + 10⁻⁶)/2 = 5.05×10⁻⁵ m/s و kV = 2/(10⁴ + 10⁶) = 1.98×10⁻⁶ m/s ⇒ نسبت ≈ 25.5 برابر.',
        solutionEn: 'kH = 5.05×10⁻⁵ m/s and kV = 1.98×10⁻⁶ m/s ⇒ ratio ≈ 25.5.',
        solutionLatex: '\\frac{k_{H,\\text{eq}}}{k_{V,\\text{eq}}} = \\frac{5.05\\times 10^{-5}}{1.98\\times 10^{-6}} \\approx 25.5',
      },
      {
        id: 'ex_f3_perm2',
        questionFa: 'اگر در آزمایش بار افتان یا ثابت روی ماسه تخلخل n = 0.40 باشد و سرعت دارسی v = 0.02 cm/s اندازه‌گیری شود، سرعت واقعی آب در حفره‌ها چقدر است؟',
        questionEn: 'Find actual pore seepage velocity vs if Darcy velocity v = 0.02 cm/s and porosity n = 0.40.',
        solutionFa: 'vs = v / n = 0.02 / 0.40 = 0.05 cm/s.',
        solutionEn: 'vs = v / n = 0.02 / 0.40 = 0.05 cm/s.',
        solutionLatex: 'v_s = \\frac{v}{n} = \\frac{0.02}{0.40} = 0.05\\;\\text{cm/s}',
      },
    ],
    summaryFa:
      'قانون دارسی و شبکه‌های جریان ابزار کلیدی کنترل دبی آبکشی گودها و ایمنی هیدرولیکی سدها در برابر رگاب هستند.',
    summaryEn:
      'Darcy’s Law and flow nets quantify excavation seepage discharge and verify hydraulic safety against piping and uplift.',
    references: [
      'Cedergren, H. R. (1989). Seepage, Drainage, and Flow Nets (3rd Ed.).',
      'Das, B. M. (2022). Principles of Geotechnical Engineering, Chapters 7–8.',
    ],
    recommendedCalcId: 'geotech_lab',
    recommendedGeotechMode: 'effective_stress',
  },

  f3_effective_stress: {
    subtopicId: 'f3_effective_stress',
    facultyId: 'fac03',
    code: 'GT-305',
    titleFa: 'اصل تنش مؤثر ترزاقی و پروفیل تنش ژئواستاتیک',
    titleEn: 'Terzaghi’s Effective Stress Principle & Geostatic Profiles',
    prerequisitesFa: ['وزن مخصوص مرطوب، اشباع و γw = 9.81 kN/m³'],
    prerequisitesEn: ['Moist/saturated unit weights and γw'],
    learningObjectivesFa: [
      'تبیین معادله بنیادی ترزاقی σ′ = σ − u و نقش آن در کنترل مقاومت برشی و تغییرحجم خاک',
      'رسم دقیق پروفیل تنش کل σv، فشار آب منفذی u و تنش مؤثر σ′v در خاک‌های چندلایه زیر آب زیرزمینی',
      'تحلیل اثر جریان رو به بالا و رو به پایین و وقوع شرایط رگاب یا صعود موئینگی',
    ],
    learningObjectivesEn: [
      'Apply Terzaghi’s principle σ′ = σ − u governing soil shear strength and compression',
      'Construct vertical profiles of total stress σv, pore pressure u, and effective stress σ′v',
      'Evaluate upward/downward seepage effects and capillary rise on effective stress',
    ],
    introductionFa:
      'کارل ترزاقی در سال ۱۹۲۵ با کشف اصل تنش مؤثر بنیان مکانیک خاک مدرن را گذاشت: تمام تغییرشکل‌ها (نشست) و مقاومت برشی خاک نه توسط تنش کل، بلکه منحصراً توسط تنش منتقل‌شده از تماس دانه به دانه (تنش مؤثر) کنترل می‌شود.',
    introductionEn:
      'Formulated by Karl Terzaghi in 1925, the Effective Stress Principle states that soil compressibility and shear strength depend exclusively on grain-to-grain contact stress σ′ rather than total overburden stress σ.',
    conceptualExplanationFa: [
      'در یک خاک اشباع زیر تراز آب زیرزمینی، وزن ستون خاک و آب روی یک سطح افقی برابر تنش کل σv است. آب درون حفره‌ها با فشار همه‌جانبه u بخشی از این بار را تحمل می‌کند اما مقاومت برشی ندارد؛ بخش باقی‌مانده یعنی σ′v = σv − u مستقیماً بین اسکلت دانه‌ای ردوبدل می‌شود.',
      'بالا آمدن سطح آب زیرزمینی باعث افزایش فشار منفذی u و در نتیجه کاهش تنش مؤثر σ′v (افت مقاومت و ظرفیت باربری پی) می‌شود؛ برعکس، پمپاژ آب (زهکشی) فشار u را کم و σ′v را زیاد می‌کند که می‌تواند به نشست تحکیمی زمین منجر شود.',
    ],
    conceptualExplanationEn: [
      'Below the water table, total overburden stress σv splits into hydrostatic/excess pore water pressure u (which carries zero shear) and effective skeleton stress σ′v = σv − u.',
      'A rising water table lowers σ′v and reduces foundation capacity, whereas dewatering raises σ′v and can induce regional consolidation settlement.',
    ],
    definitions: [
      {
        termFa: 'تنش مؤثر (σ′)',
        termEn: 'Effective Stress (σ′)',
        defFa: 'نیروی بین‌دانه‌ای در واحد سطح کل خاک: σ′ = σ − u (به‌طور دقیق برای شرایط اشباع کامل).',
        defEn: 'Intergranular skeleton stress per unit gross area: σ′ = σ − u in saturated soils.',
      },
      {
        termFa: 'گرادیان بحرانی (icr)',
        termEn: 'Critical Hydraulic Gradient (icr)',
        defFa: 'گرادیان رو به بالایی که در آن فشار تراوش وزن غوطه‌ور خاک را خنثی کرده و σ′ = 0 می‌شود: icr = (Gs−1)/(1+e).',
        defEn: 'Upward gradient reducing effective stress to zero: icr = γ′/γw = (Gs−1)/(1+e).',
      },
    ],
    formulas: [
      {
        nameFa: 'اصل تنش مؤثر ترزاقی در حالت بدون جریان و با جریان',
        nameEn: 'Effective Stress with Hydrostatic & Seepage Conditions',
        latex: '\\sigma\'_v = \\sigma_v - u, \\qquad \\sigma\'_{\\text{seep}} = \\gamma\'\\,z \\mp i\\,\\gamma_w\\,z',
        symbolsFa: 'علامت منفی (−) برای جریان رو به بالا (کاهش‌دهنده تنش مؤثر) و علامت مثبت (+) برای جریان رو به پایین.',
        symbolsEn: 'Minus sign (−) applies to upward destabilizing seepage; plus sign (+) to downward stabilizing seepage.',
      },
      {
        nameFa: 'گرادیان بحرانی جوشش',
        nameEn: 'Critical Gradient Formula',
        latex: 'i_{cr} = \\frac{\\gamma\'}{\\gamma_w} = \\frac{G_s - 1}{1 + e}',
        symbolsFa: 'برای اکثر ماسه‌ها Gs≈2.65 و e≈0.65 که icr ≈ 1.0 به‌دست می‌آید.',
        symbolsEn: 'For typical sands (Gs≈2.65, e≈0.65), icr evaluates near 1.0.',
      },
    ],
    units: [
      { quantityFa: 'تنش کل، فشار آب و تنش مؤثر', quantityEn: 'Total, Pore & Effective Stress', siUnit: 'kPa (kN/m²)', noteFa: '1 kPa = 1 kN/m²', noteEn: '1 kPa = 1 kN/m²' },
    ],
    workedExample: {
      titleFa: 'محاسبه تنش کل، منفذی و مؤثر در پروفیل دولایه زیر تراز ایستابی',
      titleEn: 'Vertical Stress Profile in a Two-Layer Soil with Groundwater',
      givenFa: 'روی زمین سربار یکنواخت q = 20 kPa قرار دارد. لایه اول (H1 = 2.5 m) بالای سطح آب با γ1 = 17.5 kN/m³ و لایه دوم (H2 = 4.0 m) زیر سطح آب با γsat = 19.8 kN/m³ است (Gs = 2.68, e = 0.65). مقادیر تنش در عمق z = 6.5 m را بیابید.',
      givenEn: 'Surface surcharge q = 20 kPa sits on 2.5 m moist soil (γ1 = 17.5 kN/m³) over 4.0 m saturated soil below GWT (γsat = 19.8 kN/m³, Gs=2.68, e=0.65). Compute stresses at z = 6.5 m.',
      steps: [
        {
          fa: 'گام ۱: محاسبه تنش کل قائم در عمق 6.5 m',
          en: 'Step 1: Total vertical stress at z = 6.5 m',
          latex: '\\sigma_v = 20 + 17.5(2.5) + 19.8(4.0) = 20 + 43.75 + 79.20 = 142.95\\;\\text{kPa}',
        },
        {
          fa: 'گام ۲: فشار آب منفذی و تنش مؤثر',
          en: 'Step 2: Pore water pressure and effective stress',
          latex: 'u = 9.81(4.0) = 39.24\\;\\text{kPa},\\qquad \\sigma\'_v = 142.95 - 39.24 = 103.71\\;\\text{kPa}',
        },
        {
          fa: 'گام ۳: گرادیان هیدرولیکی بحرانی لایه اشباع',
          en: 'Step 3: Critical hydraulic gradient',
          latex: 'i_{cr} = \\frac{2.68 - 1}{1 + 0.65} = 1.018',
        },
      ],
      answerFa: 'پاسخ نهایی: در عمق ۶.۵ متری، σv = 142.95 kPa، u = 39.24 kPa، σ′v = 103.71 kPa و icr = 1.018 است.',
      answerEn: 'Answer: At 6.5 m depth, σv = 142.95 kPa, u = 39.24 kPa, σ′v = 103.71 kPa, and icr = 1.018.',
    },
    diagramType: 'geo_effective_stress',
    diagramCaptionFa: 'تغییرات خطی تنش کل σ_v، فشار منفذی u زیر GWT و اختلاف آن یعنی تنش مؤثر σ′_v.',
    diagramCaptionEn: 'Depth variation of total stress σ_v, pore pressure u below GWT, and effective stress σ′_v.',
    commonMistakesFa: [
      'اضافه کردن فشار منفذی u از عمق سطح زمین به‌جای از تراز آب زیرزمینی (GWT).',
      'جمع اشتباه γ′ به همراه γw هنگام محاسبه σv (برای σv از γsat و سپس کم‌کردن u استفاده کنید یا مستقیماً از γ′ = γsat − γw در تراز زیر GWT بهره ببرید).',
    ],
    commonMistakesEn: [
      'Integrating pore pressure u from ground surface instead of from the groundwater table.',
      'Double-counting water weight by using γ′ for total stress instead of γsat.',
    ],
    practicalNotesFa: [
      'در لایه موئینگی بالای تراز ایستابی، فشار آب منفذی منفی است (u = -γw·z_c) و موقتاً تنش مؤثر را افزایش می‌دهد.',
    ],
    practicalNotesEn: [
      'Negative pore pressure in the capillary fringe temporarily increases effective stress above the GWT.',
    ],
    exercises: [
      {
        id: 'ex_f3_es1',
        questionFa: 'اگر در مثال بالا سطح آب تا روی سطح زمین بالا بیاید (H1 = 0, H2 = 6.5 m, γsat = 19.8 kN/m³, q = 20 kPa)، مقدار σ′v در عمق ۶.۵ متر چقدر کم می‌شود؟',
        questionEn: 'If groundwater rises to the ground surface (all 6.5 m at γsat = 19.8 kN/m³, q = 20 kPa), find the new σ′v at 6.5 m.',
        solutionFa: 'σ′v جدید = 20 + (19.8 − 9.81)×6.5 = 20 + 64.94 = 84.94 kPa (کاهش ۱۸.۷۷ kPa نسبت به قبل).',
        solutionEn: 'New σ′v = 20 + (19.8 − 9.81)×6.5 = 84.94 kPa (a 18.77 kPa loss).',
        solutionLatex: '\\sigma\'_v = 20 + (19.8 - 9.81)(6.5) = 84.94\\;\\text{kPa}',
      },
      {
        id: 'ex_f3_es2',
        questionFa: 'در یک لایه ماسه با γ′ = 10.2 kN/m³ جریان آب رو به بالا با گرادیان i = 0.60 برقرار است. تنش مؤثر در عمق ۴ متر چقدر است؟',
        questionEn: 'Find effective stress at 4 m depth in sand (γ′ = 10.2 kN/m³) under upward seepage i = 0.60.',
        solutionFa: 'σ′ = γ′·z − i·γw·z = 4×(10.2 − 0.6×9.81) = 4×4.314 = 17.26 kPa.',
        solutionEn: 'σ′ = 4×(10.2 − 0.60×9.81) = 17.26 kPa.',
        solutionLatex: '\\sigma\' = (10.2 - 0.60\\times 9.81)(4.0) = 17.26\\;\\text{kPa}',
      },
    ],
    summaryFa:
      'تنش مؤثر σ′ = σ − u متغیر بنیادی تعیین‌کننده مقاومت، تغییرشکل و پایداری در کل مهندسی ژئوتکنیک است.',
    summaryEn:
      'Terzaghi’s effective stress σ′ = σ − u governs shear strength, compressibility, and liquefaction/piping stability across geotechnics.',
    references: [
      'Terzaghi, K., Peck, R. B., & Mesri, G. (1996). Soil Mechanics in Engineering Practice (3rd Ed.).',
      'Das, B. M. (2022). Principles of Geotechnical Engineering, Chapter 9.',
    ],
    recommendedCalcId: 'geotech_lab',
    recommendedGeotechMode: 'effective_stress',
  },

  f3_consolidation: {
    subtopicId: 'f3_consolidation',
    facultyId: 'fac03',
    code: 'GT-306',
    titleFa: 'تحکیم یک‌بعدی ترزاقی و نشست زمان‌مند پی‌های رسی',
    titleEn: '1D Terzaghi Consolidation & Time-Dependent Foundation Settlement',
    prerequisitesFa: ['اصل تنش مؤثر و توزیع تنش بوسینسک (Δσ)'],
    prerequisitesEn: ['Effective stress principle & Δσ stress increment'],
    learningObjectivesFa: [
      'تمایز نشست آنی الاستیک (در ماسه‌ها) از نشست تحکیمی بلندمدت در رس‌های اشباع',
      'تشخیص خاک عادی تحکیم‌یافته (NC) از پیش‌تحکیم‌یافته (OC با OCR > 1) و محاسبه نشست نهایی با Cc و Cs',
      'پیش‌بینی زمان نشست (t_50، t_90) و درجه تحکیم U% با طول مسیر زهکشی H_dr و ضریب Cv',
    ],
    learningObjectivesEn: [
      'Distinguish immediate elastic settlement from time-dependent clay consolidation',
      'Differentiate NC vs. OC clays (OCR = σ′p/σ′0) using Cc and Cs slopes',
      'Forecast settlement versus time via drainage path Hdr, Cv, and Time Factor Tv',
    ],
    introductionFa:
      'در لایه‌های رسی اشباع با نفوذپذیری بسیار ناچیز، پس از اعمال بار ساختمان تمام اضافه‌تنش Δσ در لحظه اول توسط فشار آب منفذی اضافه (Δu) تحمل می‌شود. با خروج تدریجی آب طی ماه‌ها و سال‌ها، فشار Δu به تنش مؤثر منتقل شده و پی نشست می‌کند.',
    introductionEn:
      'In low-permeability saturated clays, structural loads initially raise excess pore water pressure (Δu). As water slowly drains over months or decades, stress transfers to the soil skeleton, producing time-dependent consolidation settlement.',
    conceptualExplanationFa: [
      'در منحنی نیمه‌لگاریتمی آزمایش تحکیم (اُدومتر)، شیب بخش اول (پیش از تنش پیش‌تحکیمی σ′p) برابر شاخص تورم/تراکم مجدد Cs و شیب بخش بکر (پس از σ′p) برابر شاخص فشردگی Cc است که معمولاً ۵ تا ۱۰ برابر Cs می‌باشد.',
      'سرعت تحکیم تابع مربع طول مسیر زهکشی (Hdr²) است! اگر لایه رس بین دو لایه ماسه‌ای نفوذپذیر قرار گیرد (زهکشی دوطرفه)، Hdr = H/2 شده و زمان رسیدن به یک نشست مشخص ۴ برابر سریع‌تر از حالت زهکشی یک‌طرفه می‌شود.',
    ],
    conceptualExplanationEn: [
      'In the e–log(σ′) oedometer curve, loading below preconsolidation stress σ′p follows the flatter recompression slope Cs, while stresses past σ′p follow the steeper virgin compression index Cc (typically 5–10× larger).',
      'Consolidation time scales with Hdr²: adding a second drainage boundary halves Hdr and accelerates consolidation 4× faster.',
    ],
    definitions: [
      {
        termFa: 'نسبت پیش‌تحکیمی (OCR = σ′p / σ′0)',
        termEn: 'Overconsolidation Ratio (OCR)',
        defFa: 'نسبت بیشترین تنش مؤثری که خاک در تاریخ زمین‌شناسی تجربه کرده (σ′p) به تنش مؤثر فعلی (σ′0).',
        defEn: 'Ratio of maximum past effective overburden pressure σ′p to current effective stress σ′0.',
      },
      {
        termFa: 'ضریب تحکیم (Cv) و ضریب زمان (Tv)',
        termEn: 'Coefficient Cv & Time Factor Tv',
        defFa: 'Cv سرعت تحکیم را کنترل می‌کند (m²/yr) و Tv = Cv·t/Hdr² کمیت بی‌بعد معادل درصد تحکیم U% است (برای U=90%: T_90 = 0.848).',
        defEn: 'Cv governs drainage rate; dimensionless Tv = Cv·t/Hdr² maps uniquely to degree of consolidation U% (T90 = 0.848).',
      },
    ],
    formulas: [
      {
        nameFa: 'نشست تحکیمی نهایی (حالت NC و دوتکه‌ای OC)',
        nameEn: 'Ultimate 1D Consolidation Settlement (NC & Two-Branch OC)',
        latex: 'S_c = \\frac{C_c H}{1+e_0}\\log_{10}\\!\\left(\\frac{\\sigma\'_0+\\Delta\\sigma}{\\sigma\'_0}\\right)\\;\\text{(NC)},\\qquad S_c = \\frac{C_s H}{1+e_0}\\log_{10}\\frac{\\sigma\'_p}{\\sigma\'_0} + \\frac{C_c H}{1+e_0}\\log_{10}\\frac{\\sigma\'_0+\\Delta\\sigma}{\\sigma\'_p}',
        symbolsFa: 'H: ضخامت کل لایه رس، e0: نسبت پوکی اولیه، σ′0: تنش مؤثر اولیه در میانه لایه، Δσ: افزایش تنش در میانه لایه.',
        symbolsEn: 'H: total clay thickness, e0: initial void ratio, σ′0: mid-layer initial effective stress, Δσ: stress increment.',
      },
      {
        nameFa: 'ضریب زمان بی‌بعد و تخمین درجه تحکیم U%',
        nameEn: 'Dimensionless Time Factor Tv & U%',
        latex: 'T_v = \\frac{C_v\\,t}{H_{dr}^2},\\qquad U\\le 60\\%: T_v=\\frac{\\pi}{4}\\left(\\frac{U}{100}\\right)^2,\\qquad U>60\\%: T_v=1.781-0.933\\log_{10}(100-U)',
        symbolsFa: 'Hdr = H/2 برای زهکشی دوطرفه و Hdr = H برای زهکشی یک‌طرفه.',
        symbolsEn: 'Hdr = H/2 (double drainage) or H (single drainage).',
      },
    ],
    units: [
      { quantityFa: 'نشست تحکیمی (Sc)', quantityEn: 'Settlement Sc', siUnit: 'mm, cm', noteFa: 'معمولاً بر حسب میلی‌متر گزارش می‌شود', noteEn: 'Usually reported in mm' },
      { quantityFa: 'ضریب تحکیم (Cv)', quantityEn: 'Cv', siUnit: 'm²/yr, cm²/s', noteFa: '1 cm²/s ≈ 3153.6 m²/yr', noteEn: '1 cm²/s ≈ 3153.6 m²/yr' },
    ],
    workedExample: {
      titleFa: 'محاسبه نشست تحکیمی نهایی و نشست پس از ۱ سال در لایه رس پیش‌تحکیم‌یافته',
      titleEn: 'Ultimate & 1-Year Consolidation Settlement of an OC Clay Layer',
      givenFa: 'لایه رسی با ضخامت H = 3.0 m و زهکشی دوطرفه (Hdr = 1.5 m) دارای e0 = 0.85، Cc = 0.32، Cs = 0.06، σ′0 = 100 kPa، σ′p = 140 kPa و Cv = 2.5 m²/yr است. سربار Δσ = 80 kPa وارد می‌شود.',
      givenEn: 'A 3.0 m double-drained clay layer (Hdr = 1.5 m) has e0=0.85, Cc=0.32, Cs=0.06, σ′0=100 kPa, σ′p=140 kPa, Cv=2.5 m²/yr, and Δσ=80 kPa.',
      steps: [
        {
          fa: 'گام ۱: کنترل رژیم تنشی (σ′0 = 100 < σ′p = 140 < σ′f = 180) و محاسبه نشست نهایی دوتکه‌ای',
          en: 'Step 1: Verify two-branch OC case and compute ultimate settlement',
          latex: 'S_{c,\\text{ult}} = \\frac{3000}{1.85}\\left[0.06\\log_{10}\\frac{140}{100} + 0.32\\log_{10}\\frac{180}{140}\\right] = 1621.6(0.00877 + 0.03497) = 70.9\\;\\text{mm}',
        },
        {
          fa: 'گام ۲: محاسبه ضریب زمان Tv در t = 1 سال، درجه تحکیم U% و نشست متناظر',
          en: 'Step 2: Compute Tv at t = 1 yr, U%, and settlement Sc(1 yr)',
          latex: 'T_v = \\frac{2.5\\times 1.0}{1.5^2} = 1.111 \\implies U = 100 - 10^{(1.781-1.111)/0.933} = 94.8\\%,\\quad S_c(1\\;\\text{yr}) = 67.2\\;\\text{mm}',
        },
      ],
      answerFa: 'پاسخ نهایی: OCR = 1.40، نشست نهایی 70.9 mm و پس از یک سال ۹۴.۸٪ تحکیم (معادل 67.2 mm) رخ می‌دهد (قابل بررسی در ابزار ۱۹).',
      answerEn: 'Answer: OCR = 1.40, Sc,ult = 70.9 mm, and at t = 1 yr U = 94.8% giving 67.2 mm settlement.',
    },
    diagramType: 'geo_consolidation',
    diagramCaptionFa: 'مسیر زهکشی دوطرفه Hdr = H/2 و نمودار نیمه‌لگاریتمی e–log σ′ با شیب‌های Cs و Cc.',
    diagramCaptionEn: 'Double-drained clay stratum (Hdr = H/2) and e–log σ′ consolidation curve with slopes Cs and Cc.',
    commonMistakesFa: [
      'به‌کارگیری لگاریتم طبیعی ln به‌جای لگاریتم پایه ۱۰ (log₁₀) در فرمول نشست Cc و Cs.',
      'اشتباه گرفتن Hdr = H/2 با H هنگام وجود بستر سنگ غیرقابل‌نفوذ در زیر رس (که زهکشی یک‌طرفه Hdr = H است).',
    ],
    commonMistakesEn: [
      'Using natural log (ln) instead of base-10 logarithm (log10) inside Cc and Cs formulas.',
      'Assuming Hdr = H/2 when underlying bedrock is impervious (single drainage requires Hdr = H).',
    ],
    practicalNotesFa: [
      'در پروژه‌های واقعی برای کاهش زمان تحکیم قبل از ساخت و جلوگیری از نشست مخرب، از پیش‌بارگذاری به همراه زهکش‌های قائم (PVD) برای کاهش شدید Hdr استفاده می‌شود.',
    ],
    practicalNotesEn: [
      'Prefabricated vertical drains (PVDs) + preloading drastically shorten radial drainage paths to accelerate clay settlement before construction.',
    ],
    exercises: [
      {
        id: 'ex_f3_cn1',
        questionFa: 'در مثال بالا زمان لازم برای رسیدن به ۹۰٪ تحکیم (T90 = 0.848) در حالت زهکشی یک‌طرفه (Hdr = 3.0 m) چند سال است؟',
        questionEn: 'Find t90 (T90 = 0.848) for the example clay layer if drainage is single-sided (Hdr = 3.0 m).',
        solutionFa: 't90 = (0.848 × 3.0²) / 2.5 = 3.05 سال (دقیقاً ۴ برابر حالت زهکشی دوطرفه که 0.76 سال بود).',
        solutionEn: 't90 = 0.848(3.0²)/2.5 = 3.05 years (4× longer than double drainage).',
        solutionLatex: 't_{90} = \\frac{0.848\\times 3.0^2}{2.5} = 3.05\\;\\text{yr}',
      },
      {
        id: 'ex_f3_cn2',
        questionFa: 'نشست کل یک پی شامل چه بخش‌هایی است و نشست مجاز متداول پی‌های منفرد بتنی روی رس حدود چند میلی‌متر است؟',
        questionEn: 'List total foundation settlement components and typical allowable total settlement on clay.',
        solutionFa: 'نشست کل S_tot = نشست آنی الاستیک (Si) + تحکیم اولیه (Sc) + خزش ثانویه (Ss)؛ حد متداول پی منفرد روی رس معمولاً ۲۵ تا ۵۰ mm (و نشست نامساوی کنترل‌کننده زاویه چرخش L/300 تا L/500) است.',
        solutionEn: 'Total settlement = Immediate (Si) + Primary Consolidation (Sc) + Secondary Compression (Ss); typical total limit is ~25–50 mm governed by angular distortion.',
      },
    ],
    summaryFa:
      'نظریه تحکیم ترزاقی مقدار نهایی نشست (با OCR و Cc/Cs) و برنامه زمانی وقوع آن (با Hdr²/Cv) را پیش‌بینی می‌کند.',
    summaryEn:
      '1D consolidation theory predicts both ultimate clay settlement magnitude (via OCR, Cc, Cs) and time rate (via Hdr²/Cv).',
    references: [
      'Terzaghi, K. (1943). Theoretical Soil Mechanics.',
      'ASTM D2435 Standard Test Methods for One-Dimensional Consolidation Properties of Soils.',
    ],
    recommendedCalcId: 'geotech_lab',
    recommendedGeotechMode: 'consolidation',
  },

  f3_shear_strength: {
    subtopicId: 'f3_shear_strength',
    facultyId: 'fac03',
    code: 'GT-307',
    titleFa: 'مقاومت برشی خاک، معیار مور–کولمب و آزمایش‌های مکانیک خاک',
    titleEn: 'Soil Shear Strength, Mohr–Coulomb Failure & Lab Testing',
    prerequisitesFa: ['دایره مور تنش‌ها (فصل ۱۲ MecMovies / ماشین‌حساب ۱۱)', 'تنش مؤثر'],
    prerequisitesEn: ["Mohr's circle of stress (Calc 11)", 'Effective stress principle'],
    learningObjectivesFa: [
      'بیان معیار شکست خطی مور–کولمب بر حسب پارامترهای مؤثر (c′, φ′) و کل (cu, φu)',
      'تفسیر آزمایش‌های برش مستقیم، تک‌محوری (UCS) و سه‌محوری (UU, CU, CD)',
      'ارتباط زاویه صفحه شکست θf = 45° + φ′/2 با تنش‌های اصلی ماژور و مینور (σ′1, σ′3)',
    ],
    learningObjectivesEn: [
      'Formulate Mohr–Coulomb failure envelope in effective (c′, φ′) and undrained total (cu) terms',
      'Compare Direct Shear, Unconfined Compression (UCS), and Triaxial (UU, CU, CD) tests',
      'Relate failure plane orientation θf = 45° + φ′/2 to principal stresses σ′1 and σ′3',
    ],
    introductionFa:
      'تمام مسایل پایداری ژئوتکنیکی — از ظرفیت باربری پی و رانش دیوار حائل تا پایداری گود و لغزش شیروانی — بر ظرفیت خاک در برابر برش استوار است. دایره مور تنش‌ها در این مبحث با پوش گسیختگی کولمب ترکیب می‌شود.',
    introductionEn:
      'Bearing capacity, retaining walls, and slope stability are governed by soil shear strength. Here, Mohr’s stress circle merges directly with Coulomb’s frictional-cohesive failure envelope.',
    conceptualExplanationFa: [
      'طبق معیار مور–کولمب، مقاومت برشی در هر صفحه شامل دو سهم چسبندگی حقیقی (c′) و مقاومت اصطکاکی متناسب با تنش نرمال مؤثر (σ′ tan φ′) است. در ماسه‌های تمیز c′ = 0 بوده و کل مقاومت ناشی از اصطکاک و درگیری دانه‌هاست. در رس‌های اشباع تحت بارگذاری سریع (زهکشی‌نشده UU)، از مقاومت برشی زهکشی‌نشده su = cu = qu/2 استفاده می‌شود.',
      'هنگام گسیختگی در آزمایش سه‌محوری، دایره مور بر خط پوش مماس می‌شود؛ بنابراین صفحه بحرانی گسیختگی زاویه 45° + φ′/2 نسبت به صفحه تنش اصلی ماژور σ′1 می‌سازد.',
    ],
    conceptualExplanationEn: [
      'Mohr–Coulomb shear strength combines cohesion intercept c′ and effective frictional resistance σ′ tan φ′. Rapid undrained clay loading is modeled in total stress using su = cu = qu/2 (φu = 0).',
      'At failure, Mohr’s circle touches the Coulomb envelope at critical plane angle θf = 45° + φ′/2 measured from the major principal plane.',
    ],
    definitions: [
      {
        termFa: 'آزمایش سه‌محوری CU و CD',
        termEn: 'Triaxial CU & CD Tests',
        defFa: 'در CD تحکیم کامل با زهکشی مجاز در برش (تولید c′, φ′ بلندمدت) و در CU برش زهکشی‌نشده همراه با قرائت فشار منفذی Δu برای استخراج تنش مؤثر است.',
        defEn: 'CD allows drainage during both consolidation and shear; CU shears undrained with pore-pressure measurement to yield effective (c′, φ′).',
      },
      {
        termFa: 'مقاومت تک‌محوری (qu) و چسبندگی زهکشی‌نشده (cu)',
        termEn: 'Unconfined Compressive Strength (qu)',
        defFa: 'تنش محوری شکست نمونه رسی بدون فشار جانبی (σ3 = 0)؛ مقاومت برشی زهکشی‌نشده برابر su = cu = qu / 2 است.',
        defEn: 'Axial failure stress at zero confining pressure (σ3 = 0); undrained shear strength equals su = qu / 2.',
      },
    ],
    formulas: [
      {
        nameFa: 'معیار شکست مور–کولمب بر حسب تنش مؤثر',
        nameEn: 'Effective Mohr–Coulomb Failure Criterion',
        latex: '\\tau_f = c\' + \\sigma\'\\tan\\phi\', \\qquad \\theta_f = 45^\\circ + \\frac{\\phi\'}{2}',
        symbolsFa: 'τf: تنش برشی گسیختگی، c′: چسبندگی مؤثر، φ′: زاویه اصطکاک داخلی مؤثر، θf: زاویه صفحه شکست.',
        symbolsEn: 'τf: shear strength, c′: effective cohesion, φ′: effective friction angle, θf: failure plane angle.',
      },
      {
        nameFa: 'رابطه تنش‌های اصلی ماژور و مینور در لحظه شکست (σ′1f و σ′3f)',
        nameEn: 'Principal Stress Relationship at Failure',
        latex: '\\sigma\'_1 = \\sigma\'_3\\tan^2\\!\\left(45^\\circ+\\frac{\\phi\'}{2}\\right) + 2c\'\\tan\\!\\left(45^\\circ+\\frac{\\phi\'}{2}\\right)',
        symbolsFa: 'تنش انحرافی در سه‌محوری برابر Δσd = σ1 − σ3 است.',
        symbolsEn: 'Deviator stress at failure in triaxial testing is Δσd = σ1 − σ3.',
      },
    ],
    units: [
      { quantityFa: 'چسبندگی و تنش برشی (c′, τf, cu)', quantityEn: 'Cohesion & Shear Strength', siUnit: 'kPa', noteFa: '1 kPa = 1 kN/m²', noteEn: '1 kPa = 1 kN/m²' },
      { quantityFa: 'زاویه اصطکاک داخلی (φ′)', quantityEn: 'Friction Angle', siUnit: 'degrees (°)', noteFa: 'معمولاً ۲۵° تا ۴۲° در ماسه‌ها', noteEn: 'Typically 25°–42° in sands' },
    ],
    workedExample: {
      titleFa: 'تحلیل آزمایش سه‌محوری زهکشی‌نشده تحکیم‌یافته (CU) روی خاک رس',
      titleEn: 'Triaxial CU Test Analysis with Pore Pressure Measurement',
      givenFa: 'یک نمونه رسی عادی تحکیم‌یافته (c′ = 0) تحت فشار همه‌جانبه σ3 = 120 kPa تحکیم شده و در برش زهکشی‌نشده در تنش انحرافی Δσd = 140 kPa و فشار منفذی ایجادشده Δu = 50 kPa گسیخته می‌شود.',
      givenEn: 'An NC clay (c′ = 0) consolidated at σ3 = 120 kPa fails in undrained shear at Δσd = 140 kPa with excess pore pressure Δu = 50 kPa.',
      steps: [
        {
          fa: 'گام ۱: محاسبه تنش‌های اصلی مؤثر ماژور و مینور در لحظه گسیختگی',
          en: 'Step 1: Compute effective principal stresses at failure',
          latex: '\\sigma\'_3 = 120 - 50 = 70\\;\\text{kPa}, \\qquad \\sigma\'_1 = (120 + 140) - 50 = 210\\;\\text{kPa}',
        },
        {
          fa: 'گام ۲: استخراج زاویه اصطکاک مؤثر φ′ و زاویه صفحه گسیختگی θf',
          en: 'Step 2: Solve for effective friction angle φ′ and failure plane θf',
          latex: '\\sin\\phi\' = \\frac{\\sigma\'_1 - \\sigma\'_3}{\\sigma\'_1 + \\sigma\'_3} = \\frac{210 - 70}{210 + 70} = 0.50 \\implies \\phi\' = 30^\\circ,\\quad \\theta_f = 60^\\circ',
        },
      ],
      answerFa: 'پاسخ نهایی: زاویه اصطکاک مؤثر φ′ = 30°، تنش‌های اصلی مؤثر 210 و 70 kPa و صفحه گسیختگی تحت زاویه ۶۰ درجه شکل می‌گیرد.',
      answerEn: 'Answer: Effective friction angle φ′ = 30°, principal stresses (210, 70) kPa, and failure plane forms at 60°.',
    },
    diagramType: 'geo_lateral_pressure',
    diagramCaptionFa: 'رابطه دایره مور و صفحه گسیختگی کولمب با زاویه 45° ± φ/2 در توده خاک.',
    diagramCaptionEn: 'Mohr-Coulomb shear failure plane inclination inside a soil mass.',
    commonMistakesFa: [
      'استفاده از تنش کل به‌جای تنش مؤثر (σ − u) هنگام محاسبه φ′ در آزمایش CU.',
      'به کار بردن پارامترهای کل (cu) برای بررسی پایداری بلندمدت خاکریز یا دیواره پس از اتلاف فشار منفذی.',
    ],
    commonMistakesEn: [
      'Computing φ′ from total stresses instead of subtracting pore pressure Δu in CU tests.',
      'Using undrained cu for long-term drained stability checks.',
    ],
    practicalNotesFa: [
      'برای مشاهده تعاملی چرخش دایره مور و تنش‌های برشی بیشینه از ماشین‌حساب شماره ۱۱ (تبدیل تنش و دایره مور) استفاده کنید.',
    ],
    practicalNotesEn: [
      'Launch Shared Calculator 11 (Mohr’s Circle) to visualize principal axes and maximum shear interactively.',
    ],
    exercises: [
      {
        id: 'ex_f3_sh1',
        questionFa: 'در آزمایش برش مستقیم روی ماسه خشک، تحت تنش قائم 150 kPa گسیختگی در تنش برشی 105 kPa رخ داد. زاویه اصطکاک φ′ چقدر است؟',
        questionEn: 'A dry sand fails in direct shear at τ = 105 kPa under normal stress σ = 150 kPa. Find φ′.',
        solutionFa: 'با توجه به c′ = 0 داریم tan φ′ = 105/150 = 0.70 ⇒ φ′ = arctan(0.70) = 35.0°.',
        solutionEn: 'With c′ = 0, tan φ′ = 105/150 = 0.70 ⇒ φ′ = 35.0°.',
        solutionLatex: '\\phi\' = \\arctan\\left(\\frac{105}{150}\\right) = 35.0^\\circ',
      },
      {
        id: 'ex_f3_sh2',
        questionFa: 'مقاومت فشاری تک‌محوری یک رس اشباع برابر qu = 90 kPa اندازه گرفته شد. چسبندگی زهکشی‌نشده su (یا cu) چقدر است؟',
        questionEn: 'A saturated clay yields unconfined compressive strength qu = 90 kPa. Find undrained shear strength su.',
        solutionFa: 'شعاع دایره مور در شکست تک‌محوری برابر نصف qu است؛ لذا su = qu/2 = 45.0 kPa.',
        solutionEn: 'Undrained strength equals half of qu: su = 90/2 = 45.0 kPa.',
        solutionLatex: 's_u = c_u = \\frac{q_u}{2} = \\frac{90}{2} = 45.0\\;\\text{kPa}',
      },
    ],
    summaryFa:
      'پارامترهای مور–کولمب (c′, φ′ و su) ورودی اصلی تمام تحلیل‌های رانش دیوار، ظرفیت باربری و پایداری گود هستند.',
    summaryEn:
      'Mohr–Coulomb parameters (c′, φ′, and su) serve as fundamental strength inputs for walls, foundations, and slopes.',
    references: [
      'Lambe, T. W., & Whitman, R. V. (1969). Soil Mechanics.',
      'ASTM D3080 (Direct Shear), D2166 (UCS), D4767 (CU Triaxial).',
    ],
    recommendedCalcId: 'stress_transform',
  },

  f3_lateral_pressure: {
    subtopicId: 'f3_lateral_pressure',
    facultyId: 'fac03',
    code: 'GT-308',
    titleFa: 'فشار جانبی خاک (رانکین، کولمب، حالت سکون) و طراحی دیوار حائل',
    titleEn: 'Lateral Earth Pressure (At-Rest, Rankine, Coulomb) & Retaining Walls',
    prerequisitesFa: ['معیار مور–کولمب و تنش مؤثر', 'تعادل اجسام صلب (لنگر و اصطکاک پایه)'],
    prerequisitesEn: ['Mohr–Coulomb strength & effective stress', 'Rigid-body equilibrium & friction'],
    learningObjectivesFa: [
      'تمایز میان فشار در حالت سکون K0 (دیوار صلب)، فعال Ka (حرکت به بیرون) و مقاوم Kp (فشردن به خاک)',
      'رسم توزیع فشار رانکین با سربار سطحی، خاک چسبنده (ترک کششی) و وجود آب زیرزمینی پشت دیوار',
      'کنترل سه مکانیزم واژگونی، لغزش و ظرفیت باربری در دیوارهای حائل طره‌ای و وزنی',
    ],
    learningObjectivesEn: [
      'Distinguish At-Rest (K0), Active (Ka), and Passive (Kp) lateral earth pressure states',
      'Evaluate Rankine thrust with surcharge, cohesion tension cracks, and hydrostatic groundwater',
      'Verify overturning, sliding, and bearing safety factors for retaining walls',
    ],
    introductionFa:
      'ساخت زیرزمین‌ها، کوله‌های پل و جاده‌های کوهستانی نیازمند مهار خاکریز پشت دیوار است. تعیین دقیق نیروی رانش فعال خاک (Pa) و نیروی فشار آب (Pw) — و اهمیت حیاتی زهکش پشت دیوار — از تخریب دیوارهای حائل جلوگیری می‌کند.',
    introductionEn:
      'Basement walls, bridge abutments, and hillside embankments rely on retaining structures. Quantifying active soil thrust Pa alongside hydrostatic water pressure Pw prevents catastrophic overturning and sliding failures.',
    conceptualExplanationFa: [
      'اگر دیوار حائل صلب و بدون حرکت جانبی باشد (مثل دیوار زیرزمین مهارشده)، خاک در حالت سکون با ضریب ژاکی K0 ≈ 1 − sin φ′ قرار دارد. اگر دیوار اندکی به سمت بیرون جابه‌جا شود، مقاومت برشی خاک بسیج شده و فشار به حداقل مقدار یعنی فشار فعال (Ka = tan²(45° − φ′/2)) کاهش می‌یابد؛ برعکس، هل دادن دیوار به درون خاک باعث بسیج فشار مقاوم بسیار بزرگ Kp = tan²(45° + φ′/2) می‌شود.',
      'تأثیر آب پشت دیوار بسیار خطرناک است: زیرا آب ضریب Ka ≈ 0.3 ندارد بلکه فشار کامل هیدرواستاتیک (1.0 × γw·hw) را وارد می‌کند و هم‌زمان مقاومت اصطکاکی خاک را با کاهش تنش مؤثر پایین می‌آورد. لذا تعبیه لوله زهکش (Weep holes) در پشت دیوارهای حائل ضروری است.',
    ],
    conceptualExplanationEn: [
      'Rigid non-yielding walls remain at rest (K0 ≈ 1 − sin φ′). Slight outward wall movement drops lateral stress to Rankine active Ka, whereas pushing into soil mobilizes much larger passive resistance Kp.',
      'Undrained water behind a wall exerts full hydrostatic pressure (factor 1.0, not Ka), nearly doubling total thrust; backfill drainage is therefore essential.',
    ],
    definitions: [
      {
        termFa: 'ضرایب رانکین فعال (Ka) و مقاوم (Kp)',
        termEn: 'Rankine Active Ka & Passive Kp',
        defFa: 'نسبت تنش افقی مؤثر به تنش قائم مؤثر در گسیختگی پلاستیک پشت دیوار صاف و قائم با خاک افقی.',
        defEn: 'Ratios of horizontal to vertical effective stress at plastic failure behind a smooth vertical wall.',
      },
      {
        termFa: 'کنترل لغزش و واژگونی دیوار حائل',
        termEn: 'Retaining Wall Stability Checks',
        defFa: 'به‌طور رایج ضریب اطمینان واژگونی (M_res / M_ot ≥ 2.0) و لغزش (ΣV·tanδ / Pa ≥ 1.5) کنترل می‌شود.',
        defEn: 'Common minimum stability margins check overturning (FS ≥ 2.0) and base sliding (FS ≥ 1.5).',
      },
    ],
    formulas: [
      {
        nameFa: 'ضرایب فشار جانبی خاک (رانکین و ژاکی)',
        nameEn: 'Lateral Earth Pressure Coefficients',
        latex: 'K_a = \\tan^2\\!\\left(45^\\circ-\\frac{\\phi\'}{2}\\right), \\quad K_p = \\tan^2\\!\\left(45^\\circ+\\frac{\\phi\'}{2}\\right)=\\frac{1}{K_a}, \\quad K_0 = 1-\\sin\\phi\'',
        symbolsFa: 'φ′: زاویه اصطکاک مؤثر خاکریز پشت دیوار.',
        symbolsEn: 'φ′: effective backfill friction angle.',
      },
      {
        nameFa: 'تنش فعال خاک چسبنده–اصطکاکی و عمق ترک کششی',
        nameEn: 'Active Earth Pressure & Tension Crack Depth',
        latex: '\\sigma_a(z) = K_a\\,(q + \\gamma z) - 2c\'\\sqrt{K_a}, \\qquad z_c = \\frac{2c\'}{\\gamma\\sqrt{K_a}}\\;(q=0)',
        symbolsFa: 'q: سربار سطحی یکنواخت، z: عمق از تاج دیوار، z_c: عمق ترک کششی تئوری.',
        symbolsEn: 'q: uniform surcharge, z: depth from wall top, z_c: theoretical tension crack depth.',
      },
    ],
    units: [
      { quantityFa: 'برآیند رانش در واحد طول (Pa)', quantityEn: 'Thrust per Unit Length Pa', siUnit: 'kN/m', noteFa: 'نیرو به ازای هر متر طول دیوار', noteEn: 'Force per meter of wall run' },
      { quantityFa: 'لنگر واژگونی (Mot)', quantityEn: 'Overturning Moment', siUnit: 'kN·m/m', noteFa: 'حول پنجه (Toe) دیوار', noteEn: 'Taken about wall toe' },
    ],
    workedExample: {
      titleFa: 'محاسبه رانش فعال کل و بازوی اثر روی دیوار حائل ۵ متری با سربار',
      titleEn: 'Active Thrust & Line of Action on a 5 m Retaining Wall with Surcharge',
      givenFa: 'یک دیوار حائل قائم به ارتفاع H = 5.0 m خاکریز ماسه‌ای خشک با γ = 18.5 kN/m³، φ′ = 32° و c′ = 0 را تحت سربار سطحی q = 15 kPa نگه می‌دارد.',
      givenEn: 'A 5.0 m vertical wall retains dry sand (γ = 18.5 kN/m³, φ′ = 32°, c′ = 0) with surcharge q = 15 kPa.',
      steps: [
        {
          fa: 'گام ۱: محاسبه ضریب فعال Ka، فشار بالا و پایین دیوار',
          en: 'Step 1: Compute Ka and active pressures at top and base',
          latex: 'K_a = \\tan^2(45^\\circ - 16^\\circ) = 0.3073, \\quad \\sigma_a(0)=0.3073(15)=4.61\\;\\text{kPa}',
        },
        {
          fa: 'گام ۲: تفکیک نیروی مستطیلی سربار و مثلثی خاک و یافتن نقطه اثر از پایه',
          en: 'Step 2: Sum surcharge and soil thrusts and take moments about base',
          latex: 'P_{a1}=4.61(5)=23.05,\\;P_{a2}=\\frac{1}{2}(18.5)(5)^2(0.3073)=71.06 \\implies P_a=94.1\\;\\text{kN/m},\\;\\bar{z}=\\frac{23.05(2.5)+71.06(1.667)}{94.1}=1.87\\;\\text{m}',
        },
      ],
      answerFa: 'پاسخ نهایی: Ka = 0.3073، نیروی فعال کل Pa = 94.1 kN/m و ارتفاع اثر آن از پای دیوار برابر 1.87 m است (مطابق خروجی ابزار ۱۹).',
      answerEn: 'Answer: Ka = 0.3073, total active thrust Pa = 94.1 kN/m acting at 1.87 m above the wall base.',
    },
    diagramType: 'geo_lateral_pressure',
    diagramCaptionFa: 'گوه شکست رانکین، نمودار ذوزنقه‌ای فشار فعال با سربار و برآیند نیروی Pa روی دیوار طره‌ای.',
    diagramCaptionEn: 'Rankine failure wedge, trapezoidal active stress with surcharge, and resultant thrust Pa.',
    commonMistakesFa: [
      'به‌کارگیری Ka به‌جای K0 در طراحی دیوارهای صلب زیرزمین مهارشده توسط دال سقف.',
      'عدم لحاظ فشار هیدرواستاتیک کامل آب و تغییر γ به γ′ هنگام بالا بودن تراز آب پشت دیوار.',
    ],
    commonMistakesEn: [
      'Using active Ka on braced, non-yielding basement walls instead of at-rest K0.',
      'Forgetting full hydrostatic water thrust when backfill drainage is absent.',
    ],
    practicalNotesFa: [
      'هنگام طراحی دیوار حائل طره‌ای بتنی، وزن خاک روی پاشنه پشتی (Heel) نقش بسیار مؤثری در افزایش ضریب اطمینان واژگونی و لغزش دارد.',
    ],
    practicalNotesEn: [
      'Backfill weight resting over the rear heel of a cantilever wall strongly stabilizes both overturning and base sliding.',
    ],
    exercises: [
      {
        id: 'ex_f3_lp1',
        questionFa: 'اگر در مثال بالا تراز آب پشت دیوار خشک نباشد و تمام ۵ متر پشت دیوار زیر آب باشد (γsat = 19.8 kN/m³, c′=0, q=0)، نیروی هیدرواستاتیک آب به تنهایی چقدر است؟',
        questionEn: 'If groundwater fills the entire 5 m height behind the wall, find the hydrostatic water thrust Pw alone.',
        solutionFa: 'Pw = 0.5 × γw × H² = 0.5 × 9.81 × 25 = 122.63 kN/m (که به‌تنهایی از کل رانش خاک خشک بیشتر است!).',
        solutionEn: 'Pw = 0.5 × 9.81 × 5² = 122.63 kN/m (exceeding the dry soil thrust itself!).',
        solutionLatex: 'P_w = \\frac{1}{2}\\gamma_w H^2 = 0.5(9.81)(25) = 122.63\\;\\text{kN/m}',
      },
      {
        id: 'ex_f3_lp2',
        questionFa: 'برای خاکی با φ′ = 30°، ضریب فعال Ka و مقاوم Kp رانکین را مقایسه کنید.',
        questionEn: 'Compare Rankine Ka and Kp for cohesionless sand with φ′ = 30°.',
        solutionFa: 'Ka = tan²(30°) = 1/3 ≈ 0.3333 و Kp = tan²(60°) = 3.000 (ضریب مقاوم ۹ برابر ضریب فعال است!).',
        solutionEn: 'Ka = 1/3 ≈ 0.333 and Kp = 3.000 (passive coefficient is 9× larger than active).',
        solutionLatex: 'K_a = \\tan^2 30^\\circ = \\frac{1}{3}, \\qquad K_p = \\tan^2 60^\\circ = 3.00',
      },
    ],
    summaryFa:
      'محاسبه صحیح ضرایب K0، Ka و Kp و تأمین زهکشی مؤثر، پایداری دیوارهای حائل در برابر واژگونی و لغزش را تضمین می‌کند.',
    summaryEn:
      'Accurate K0/Ka/Kp evaluation combined with positive backfill drainage ensures retaining wall stability against sliding and overturning.',
    references: [
      'Rankine, W. J. M. (1857). On the Stability of Loose Earth.',
      'Bowles, J. E. (1996). Foundation Analysis and Design (5th Ed.).',
    ],
    recommendedCalcId: 'geotech_lab',
    recommendedGeotechMode: 'lateral_earth',
  },

  f3_bearing: {
    subtopicId: 'f3_bearing',
    facultyId: 'fac03',
    code: 'GT-309',
    titleFa: 'ظرفیت باربری و طراحی پی‌های سطحی (ترزاقی و میهرهوف)',
    titleEn: 'Bearing Capacity & Shallow Foundation Design (Terzaghi / Meyerhof)',
    prerequisitesFa: ['معیار مور–کولمب (c′, φ′)', 'تنش مؤثر و کنترل نشست پی'],
    prerequisitesEn: ['Mohr–Coulomb strength', 'Effective stress & settlement control'],
    learningObjectivesFa: [
      'تمایز سه مکانیزم شکست برشی پی (گسیختگی عمومی، موضعی و پانچ)',
      'محاسبه ظرفیت باربری نهایی qu و مجاز q_all برای پی‌های نواری، مربعی و دایره‌ای',
      'تأثیر عمق استقرار پی Df، عرض پی B و بالا آمدن سطح آب زیرزمینی بر ظرفیت باربری',
    ],
    learningObjectivesEn: [
      'Differentiate general, local, and punching shear bearing failures',
      'Calculate ultimate qu and allowable q_all for strip, square, and circular shallow footings',
      'Assess effects of embedment depth Df, footing width B, and high groundwater table',
    ],
    introductionFa:
      'پی سطحی آخرین حلقه انتقال بار ساختمان به زمین است و باید دو شرط هم‌زمان را برآورده سازد: اول، خاک زیر پی دچار گسیختگی برشی نشود (ظرفیت باربری با ضریب اطمینان FS ≈ 2.5–3.0) و دوم، نشست پی از حدود مجاز سازه فراتر نرود.',
    introductionEn:
      'Shallow footings must satisfy two simultaneous criteria: adequate safety against soil shear failure (FS ≈ 2.5–3.0) and tolerable total/differential settlements under service loads.',
    conceptualExplanationFa: [
      'معادله سه‌جمله‌ای ترزاقی / پراندتل–وزیچ ظرفیت باربری نهایی را به سه سهم فیزیکی تقسیم می‌کند: جمله اول (c·Nc) سهم چسبندگی خاک زیر پی، جمله دوم (q·Nq که q = γ·Df) سهم سربار خاک اطراف تراز استقرار و جمله سوم (0.5·γ·B·Nγ) سهم وزن خود گوه اصطکاکی زیر پی است.',
      'به دلیل افزایش نمایی Nq و Nγ با زاویه اصطکاک φ′، حتی چند درجه خطا در برآورد φ′ یا بالا آمدن سطح آب زیرزمینی تا تراز پایه پی (کاهش γ به γ′ که جمله سوم را تقریباً نصف می‌کند) تأثیر شدیدی بر بار مجاز ستون دارد.',
    ],
    conceptualExplanationEn: [
      'The three-term bearing equation decomposes ultimate resistance into cohesion beneath the base (c·Nc), embedment overburden surcharge (γ·Df·Nq), and self-weight of the frictional shear zone (0.5·γ·B·Nγ).',
      'High water tables near the footing base replace γ with γ′, roughly cutting the width term 0.5·γ·B·Nγ in half.',
    ],
    definitions: [
      {
        termFa: 'ظرفیت باربری نهایی (qu) و خالص (qnu)',
        termEn: 'Gross Ultimate (qu) & Net Ultimate (qnu)',
        defFa: 'qu بیشینه تنش کل قابل تحمل پیش از شکست برشی و qnu = qu − γ·Df افزایش تنش خالص نسبت به تراز اولیه خاک است.',
        defEn: 'qu is maximum gross contact pressure at shear failure; qnu = qu − γ·Df is net capacity above overburden.',
      },
      {
        termFa: 'ضرایب شکل پی (sc, sq, sγ)',
        termEn: 'Foundation Shape Factors',
        defFa: 'اصلاح سه‌بعدی معادله پی نواری (Strip) برای پی مربعی (sc=1.3, sγ=0.8) و دایره‌ای (sc=1.3, sγ=0.6).',
        defEn: 'Adjustments from 2D strip footing to square (sc=1.3, sγ=0.8) and circular (sc=1.3, sγ=0.6) footings.',
      },
    ],
    formulas: [
      {
        nameFa: 'فرمول بسته ضرایب ظرفیت باربری (Prandtl–Reissner–Vesic)',
        nameEn: 'Closed-Form Bearing Capacity Factors',
        latex: 'N_q = e^{\\pi\\tan\\phi}\\tan^2\\!\\left(45^\\circ+\\frac{\\phi}{2}\\right), \\quad N_c = (N_q - 1)\\cot\\phi, \\quad N_\\gamma = 2(N_q + 1)\\tan\\phi',
        symbolsFa: 'برای حالت زهکشی‌نشده φ = 0 داریم Nq = 1، Nc = π + 2 ≈ 5.14 و Nγ = 0.',
        symbolsEn: 'For undrained clay (φ = 0): Nq = 1, Nc = π + 2 ≈ 5.14, and Nγ = 0.',
      },
      {
        nameFa: 'ظرفیت باربری نهایی و مجاز پی سطحی',
        nameEn: 'Ultimate & Allowable Bearing Capacity',
        latex: 'q_u = s_c\\,c\\,N_c + \\gamma\\,D_f\\,N_q + s_\\gamma\\,(0.5\\,\\gamma\\,B\\,N_\\gamma), \\qquad q_{\\text{all}} = \\frac{q_u}{FS}',
        symbolsFa: 'B: عرض پی، Df: عمق استقرار پی، FS: ضریب اطمینان برشی (معمولاً ۳.۰).',
        symbolsEn: 'B: footing width, Df: embedment depth, FS: safety factor (commonly 3.0).',
      },
    ],
    units: [
      { quantityFa: 'ظرفیت باربری (qu, q_all)', quantityEn: 'Bearing Capacity', siUnit: 'kPa', noteFa: '100 kPa ≈ 1 kgf/cm²', noteEn: '100 kPa ≈ 10 t/m²' },
      { quantityFa: 'بار ستون مجاز (Q_all)', quantityEn: 'Column Load Q_all', siUnit: 'kN', noteFa: 'حاصل‌ضرب q_all × مساحت پی', noteEn: 'q_all multiplied by footing area' },
    ],
    workedExample: {
      titleFa: 'محاسبه ظرفیت باربری پی مربعی ۲×۲ متر روی خاک چسبنده–اصطکاکی',
      titleEn: 'Allowable Bearing Capacity of a 2 m × 2 m Square Footing',
      givenFa: 'یک پی مربعی به عرض B = 2.0 m در عمق Df = 1.2 m روی خاکی با c′ = 15 kPa، φ′ = 30° و γ = 18.0 kN/m³ قرار دارد. با FS = 3.0 ظرفیت مجاز و بار ستون را بیابید.',
      givenEn: 'A 2.0 m square footing at Df = 1.2 m rests on soil with c′ = 15 kPa, φ′ = 30°, γ = 18.0 kN/m³. Find q_all and Q_all for FS = 3.0.',
      steps: [
        {
          fa: 'گام ۱: محاسبه ضرایب ظرفیت باربری برای φ′ = 30°',
          en: 'Step 1: Compute Prandtl–Vesic bearing factors at φ′ = 30°',
          latex: 'N_q = 18.40, \\qquad N_c = 30.14, \\qquad N_\\gamma = 2(18.40 + 1)\\tan 30^\\circ = 22.40',
        },
        {
          fa: 'گام ۲: اعمال فرمول پی مربعی (sc = 1.3, sγ = 0.8) و تقسیم بر FS = 3.0',
          en: 'Step 2: Apply square footing shape factors and divide by FS = 3.0',
          latex: 'q_u = 1.3(15)(30.14) + 18(1.2)(18.40) + 0.8(0.5)(18)(2.0)(22.40) = 587.7 + 397.4 + 322.6 = 1307.7\\;\\text{kPa}',
        },
        {
          fa: 'گام ۳: ظرفیت مجاز و بیشینه بار ستون مجاز',
          en: 'Step 3: Allowable pressure and column capacity',
          latex: 'q_{\\text{all}} = \\frac{1307.7}{3.0} = 435.9\\;\\text{kPa}, \\qquad Q_{\\text{all}} = 435.9\\times 2.0^2 = 1743.6\\;\\text{kN}',
        },
      ],
      answerFa: 'پاسخ نهایی: ظرفیت نهایی 1307.7 kPa، ظرفیت مجاز 435.9 kPa و بار محوری مجاز ستون 1743.6 kN است (هم‌خوان با ابزار ۱۹).',
      answerEn: 'Answer: qu = 1307.7 kPa, q_all = 435.9 kPa, and allowable column load Q_all = 1743.6 kN.',
    },
    diagramType: 'geo_bearing_failure',
    diagramCaptionFa: 'مناطق شکست برشی عمومی زیر پی سطحی با عرض B، عمق استقرار Df و بار مجاز Q_all.',
    diagramCaptionEn: 'General shear failure zones beneath a shallow footing of width B and embedment depth Df.',
    commonMistakesFa: [
      'به‌کار بردن ابعاد بزرگ‌شده پی بدون بررسی هم‌زمان نشست نامساوی و تحکیمی.',
      'فراموش کردن ضرایب شکل (1.3 و 0.8/0.6) در پی‌های مربعی و دایره‌ای یا نادیده گرفتن برون‌مرکزی بار (عرض مؤثر B′ = B − 2e).',
    ],
    commonMistakesEn: [
      'Sizing footings for bearing strength alone without checking settlement limits.',
      'Omitting footing shape factors or eccentric effective width reduction B′ = B − 2e.',
    ],
    practicalNotesFa: [
      'در ماسه‌ها معمولاً کنترل نشست مجاز (۲۵ میلی‌متر) حاکم بر طراحی است و فشار مجاز نهایی از ظرفیت برشی کمتر انتخاب می‌شود.',
    ],
    practicalNotesEn: [
      'On wide footings in sand, allowable settlement (25 mm) usually governs over ultimate shear bearing capacity.',
    ],
    exercises: [
      {
        id: 'ex_f3_bc1',
        questionFa: 'برای یک پی نواری در رس اشباع (φu = 0, cu = 60 kPa, γ = 19 kN/m³, Df = 1.0 m) مقدار ظرفیت باربری نهایی ترزاقی/پراندتل (Nc = 5.14) چند است؟',
        questionEn: 'Find qu for a strip footing on saturated clay (φu=0, cu=60 kPa, Nc=5.14, γ=19 kN/m³, Df=1.0 m).',
        solutionFa: 'برای φ=0 داریم Nq=1 و Nγ=0؛ پس qu = 60(5.14) + 19(1.0)(1) = 308.4 + 19 = 327.4 kPa.',
        solutionEn: 'With Nq=1 and Nγ=0: qu = 60(5.14) + 19(1.0) = 327.4 kPa.',
        solutionLatex: 'q_u = c_u N_c + \\gamma D_f = 60(5.14) + 19(1.0) = 327.4\\;\\text{kPa}',
      },
      {
        id: 'ex_f3_bc2',
        questionFa: 'اگر پی‌ای تحت لنگر خمشی M = 120 kN·m و بار محوری P = 600 kN باشد، خروج از مرکزیت (e) و عرض مؤثر مهیرهوف (B′) برای B = 2.4 m چقدر است؟',
        questionEn: 'Compute eccentricity e and Meyerhof effective width B′ for B = 2.4 m under P = 600 kN and M = 120 kN·m.',
        solutionFa: 'e = M/P = 120/600 = 0.20 m (کمتر از B/6 = 0.40 m پس کل پی در فشار است) و B′ = 2.4 - 2(0.20) = 2.00 m.',
        solutionEn: 'e = 120/600 = 0.20 m (< B/6 = 0.40 m, no uplift), giving effective width B′ = 2.4 - 2(0.20) = 2.00 m.',
        solutionLatex: 'e = \\frac{120}{600}=0.20\\;\\text{m},\\qquad B\' = 2.4 - 2(0.20) = 2.00\\;\\text{m}',
      },
    ],
    summaryFa:
      'معادله ظرفیت باربری و کنترل نشست پایه طراحی پی‌های منفرد، مرکب و گسترده در خاک‌های مختلف را تشکیل می‌دهند.',
    summaryEn:
      'Bearing capacity equations paired with settlement verification establish safe shallow footing sizing across cohesive and granular soils.',
    references: [
      'Terzaghi, K. (1943). Theoretical Soil Mechanics; Meyerhof, G. G. (1963). Can. Geotech. J.',
      'Vesic, A. S. (1973). Analysis of Ultimate Loads of Shallow Foundations, ASCE.',
    ],
    recommendedCalcId: 'geotech_lab',
    recommendedGeotechMode: 'bearing_capacity',
  },

  f3_deep_fdn: {
    subtopicId: 'f3_deep_fdn',
    facultyId: 'fac03',
    code: 'GT-310',
    titleFa: 'پی‌های عمیق و شمع‌ها، بهسازی خاک و پایدارسازی گودبرداری',
    titleEn: 'Deep Foundations (Piles), Ground Improvement & Excavation Bracing',
    prerequisitesFa: ['مقاومت برشی و تنش مؤثر', 'فشار جانبی خاک و ظرفیت باربری'],
    prerequisitesEn: ['Shear strength & effective stress', 'Lateral earth pressure & bearing'],
    learningObjectivesFa: [
      'تفکیک ظرفیت محوری تک‌شمع به مقاومت نوک (Qp) و اصطکاک جداره (Qs) و راندمان گروه شمع',
      'انتخاب روش مناسب بهسازی خاک (ستون سنگی، پیش‌بارگذاری، تزریق، تراکم دینامیکی) متناسب با نوع خاک',
      'شناخت اصول پایدارسازی گودبرداری عمیق (نیلینگ، انکراژ، مهار متقابل) و لغزش دایره‌ای شیروانی',
    ],
    learningObjectivesEn: [
      'Separate single-pile axial capacity into tip bearing (Qp) and shaft friction (Qs) and check group efficiency',
      'Select soil improvement methods (stone columns, PVD preloading, grouting, dynamic compaction)',
      'Understand deep excavation support (soil nailing, ground anchors, struts) and circular slope stability',
    ],
    introductionFa:
      'هنگامی که لایه‌های سطحی سست باشند و پی سطحی نشست بیش از حد یا شکست باربری داشته باشد، مهندس به سراغ شمع‌ها و کیسون‌ها (پی عمیق)، بهسازی توده خاک و در پروژه‌های شهری متراکم به پایدارسازی دیواره‌های گود می‌رود.',
    introductionEn:
      'When weak upper strata preclude shallow footings, engineers deploy deep pile foundations to transfer loads into competent strata, apply ground improvement techniques, and design anchored or nailed excavation walls.',
    conceptualExplanationFa: [
      'ظرفیت نهایی تک‌شمع مجموع مقاومت اتکایی نوک شمع (Qp = qp·Ap) و اصطکاک جانبی جداره در لایه‌های مختلف (Qs = Σ fs·p·ΔL) است. در رس‌های نرم تحکیم‌نیافته اگر خاک اطراف نسبت به شمع نشست کند، اصطکاک رو به پایین یعنی «اصطکاک منفی جداره» (Negative Skin Friction / Dragload) به بار شمع اضافه می‌شود! در گروه شمع نیز به دلیل هم‌پوشانی حباب تنش، بار کل گروه با ضریب راندمان η کنترل می‌شود.',
      'در گودبرداری‌های عمیق شهری، دیواره‌های حائل انعطاف‌پذیر توسط ردیف‌های متعدد مهار کششی (Anchor / Tieback) یا میخ‌کوبی (Soil Nailing) و شمع‌کوبی با شمع‌های سرباز مهار می‌شوند تا تغییرمکان جانبی ساختمان‌های مجاور به حداقل برسد.',
    ],
    conceptualExplanationEn: [
      'Axial pile capacity combines end bearing (Qp = qp·Ap) and shaft skin friction (Qs = Σ fs·p·ΔL). Consolidating soft clay around a pile exerts downward dragload (negative skin friction), reducing net capacity.',
      'Deep urban excavations use multi-level prestressed tiebacks, soil nails, or braced soldier piles to limit ground loss and protect adjacent structures.',
    ],
    definitions: [
      {
        termFa: 'اصطکاک منفی جداره (Negative Skin Friction)',
        termEn: 'Negative Skin Friction (Dragload)',
        defFa: 'نیروی کشاننده رو به پایین ناشی از تحکیم و نشست لایه سست اطراف شمع پس از اجرای خاکریز یا افت آب زیرزمینی.',
        defEn: 'Downward shear drag applied onto a pile shaft when surrounding soft clay settles faster than the pile.',
      },
      {
        termFa: 'روش بهسازی ستون سنگی و تراکم دینامیکی',
        termEn: 'Stone Columns & Dynamic Compaction',
        defFa: 'تراکم دینامیکی برای ماسه‌های سست (کاهش روانگرایی) و ستون سنگی یا پیش‌بارگذاری با زهکش برای رس‌های نرم کاربرد دارد.',
        defEn: 'Dynamic compaction densifies loose sands; stone columns or PVD preloading strengthen soft clays.',
      },
    ],
    formulas: [
      {
        nameFa: 'ظرفیت باربری محوری تک‌شمع و روش α در رس',
        nameEn: 'Single-Pile Axial Capacity & Alpha Method in Clay',
        latex: 'Q_u = Q_p + Q_s = q_p A_p + \\sum f_s\\,p\\,\\Delta L, \\qquad f_s = \\alpha\\,c_u, \\quad q_p = 9\\,c_u\\;(\\text{clay})',
        symbolsFa: 'Ap: مساحت مقطع نوک شمع، p: محیط مقطع شمع، α: ضریب چسبندگی جداره (معمولاً 0.4 تا 1.0).',
        symbolsEn: 'Ap: tip area, p: pile perimeter, α: adhesion factor (0.4–1.0).',
      },
      {
        nameFa: 'ضریب اطمینان لغزش و پایداری شیروانی بی‌نهایت ماسه‌ای',
        nameEn: 'Infinite Granular Slope Stability Factor of Safety',
        latex: 'FS = \\frac{\\tan\\phi\'}{\\tan\\beta}\\;(\\text{dry}), \\qquad FS_{\\text{sat,seep}} \\approx \\frac{\\gamma\'}{\\gamma_{\\text{sat}}}\\frac{\\tan\\phi\'}{\\tan\\beta}',
        symbolsFa: 'β: زاویه شیب دیواره/شیروانی؛ توجه شود جریان اشباع موازی شیب تقریباً FS را به نصف کاهش می‌دهد.',
        symbolsEn: 'β: slope angle; parallel seepage along a saturated slope roughly cuts FS in half.',
      },
    ],
    units: [
      { quantityFa: 'ظرفیت نهایی و مجاز شمع (Qu, Qa)', quantityEn: 'Pile Capacity', siUnit: 'kN', noteFa: 'معمولاً FS = 2.5 تا 3.0 یا تفکیکی', noteEn: 'Typically FS = 2.5–3.0' },
      { quantityFa: 'تنش اصطکاک جداره (fs)', quantityEn: 'Unit Shaft Friction fs', siUnit: 'kPa', noteFa: 'kN/m² روی جداره', noteEn: 'kN/m² on shaft surface' },
    ],
    workedExample: {
      titleFa: 'محاسبه ظرفیت محوری مجاز یک شمع بتنی درجا در رس اشباع',
      titleEn: 'Allowable Axial Capacity of a Bored Concrete Pile in Clay',
      givenFa: 'یک شمع دایره‌ای درجا به قطر D = 0.80 m و طول L = 18.0 m تماماً درون لایه رس سفت با cu = 80 kPa و ضریب چسبندگی α = 0.55 اجرا شده است. ظرفیت مجاز شمع با FS = 2.5 را بیابید.',
      givenEn: 'A 0.80 m diameter, 18.0 m long bored pile sits in stiff clay with cu = 80 kPa and α = 0.55. Compute Q_all for FS = 2.5.',
      steps: [
        {
          fa: 'گام ۱: محاسبه مقاومت نوک شمع (qp = 9·cu)',
          en: 'Step 1: Compute end bearing resistance Qp',
          latex: 'A_p = \\frac{\\pi(0.80)^2}{4} = 0.5027\\;\\text{m}^2, \\qquad Q_p = 9(80)(0.5027) = 361.9\\;\\text{kN}',
        },
        {
          fa: 'گام ۲: محاسبه اصطکاک جداره (Qs = α·cu·π·D·L) و ظرفیت مجاز کل',
          en: 'Step 2: Compute shaft friction Qs and allowable capacity Q_all',
          latex: 'Q_s = 0.55(80)(\\pi\\times 0.80\\times 18) = 1990.5\\;\\text{kN}, \\qquad Q_{\\text{all}} = \\frac{361.9 + 1990.5}{2.5} = 941.0\\;\\text{kN}',
        },
      ],
      answerFa: 'پاسخ نهایی: مقاومت نوک 361.9 kN، اصطکاک جداره 1990.5 kN (۸۵٪ کل!) و ظرفیت مجاز کل شمع برابر 941.0 kN است.',
      answerEn: 'Answer: Qp = 361.9 kN, Qs = 1990.5 kN (85% shaft friction), and Q_all = 941.0 kN.',
    },
    diagramType: 'geo_deep_piles',
    diagramCaptionFa: 'انتقال بار شمع از طریق اصطکاک جداره Qs در لایه‌های میانی و مقاومت اتکایی نوک Qp در لایه متراکم.',
    diagramCaptionEn: 'Pile load transfer via shaft skin friction Qs and end bearing Qp in dense bearing stratum.',
    commonMistakesFa: [
      'نادیده گرفتن اصطکاک جداره (یا برعکس حذف نکردن بخش غیرموثر بالای شمع در طول خمش/خشکیدگی خاک رسی).',
      'کاهش ندادن ظرفیت گروه شمع با راندمان گروه در رس‌های نرم (یا خطای برعکس در ماسه‌های متراکم).',
    ],
    commonMistakesEn: [
      'Forgetting to exclude upper desiccated/disturbed clay length from shaft friction.',
      'Neglecting group block failure or group efficiency reduction in soft cohesive soils.',
    ],
    practicalNotesFa: [
      'در اجراهای شهری، آزمایش بارگذاری استاتیکی (Static Load Test) یا دینامیکی (PDA) مطمئن‌ترین راه تأیید ظرفیت واقعی شمع است.',
    ],
    practicalNotesEn: [
      'Full-scale static load tests or dynamic PDA tests remain the gold standard for confirming field pile capacity.',
    ],
    exercises: [
      {
        id: 'ex_f3_dp1',
        questionFa: 'در مثال حل‌شده بالا، اگر ۱.۵ متر بالایی خاک به‌دلیل جمع‌شدگی خشک و ترک‌خوردگی از اصطکاک حذف شود (L_eff = 16.5 m)، کاهش ظرفیت مجاز چقدر است؟',
        questionEn: 'If the top 1.5 m is excluded from skin friction (L_eff = 16.5 m), find the drop in Q_all.',
        solutionFa: 'کاهش Qs = 0.55(80)(π×0.80×1.5) = 165.9 kN ⇒ کاهش Q_all = 165.9 / 2.5 = 66.4 kN (ظرفیت جدید = 874.6 kN).',
        solutionEn: 'Qs drops by 165.9 kN, lowering Q_all by 66.4 kN to 874.6 kN.',
        solutionLatex: '\\Delta Q_{\\text{all}} = \\frac{0.55(80)(\\pi\\times 0.80\\times 1.5)}{2.5} = 66.4\\;\\text{kN}',
      },
      {
        id: 'ex_f3_dp2',
        questionFa: 'یک شیروانی ماسه‌ای خشک با φ′ = 34° حداکثر چه زاویه پایداری (با FS = 1.3) می‌تواند داشته باشد؟',
        questionEn: 'Find the maximum safe slope angle β in dry sand (φ′ = 34°) with FS = 1.3.',
        solutionFa: 'tan β = tan(34°) / 1.3 = 0.6745 / 1.3 = 0.5188 ⇒ β = 27.4°.',
        solutionEn: 'tan β = tan(34°)/1.3 = 0.5188 ⇒ β = 27.4°.',
        solutionLatex: '\\beta = \\arctan\\left(\\frac{\\tan 34^\\circ}{1.3}\\right) = 27.4^\\circ',
      },
    ],
    summaryFa:
      'پی‌های عمیق، بهسازی خاک و سیستم‌های مهار گود، راه‌حل‌های مهندسی ساخت‌وساز ایمن بر روی بسترهای ضعیف و شرایط دشوار شهری هستند.',
    summaryEn:
      'Piles, ground improvement, and anchored/nailed excavation systems enable safe structures over weak strata and congested urban sites.',
    references: [
      'Tomlinson, M., & Woodward, J. (2014). Pile Design and Construction Practice (6th Ed.).',
      'FHWA-IF-99-015 / GEC-4 Ground Anchors and Anchored Systems & Soil Nailing.',
    ],
    recommendedCalcId: 'geotech_lab',
    recommendedGeotechMode: 'bearing_capacity',
  },
};
