<div align="center">

# دانشگاه عمران (`Daneshkade Omran`) — آزمایشگاه دیجیتال جامع مهندسی عمران و هسته MecMovies 4.1

**Bilingual (`FA / EN / FA+EN`) Civil Engineering Digital University · 11 Faculties · 27 Engineering Calculators & Virtual Labs · 2D Frame $P\text{-}\Delta$ FEM**

[![CI](https://img.shields.io/badge/CI-GitHub%20Actions%20(Node%2022)-2088FF?logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
![Version](https://img.shields.io/badge/version-4.1.0-0ea5e9)
![Node](https://img.shields.io/badge/node-%3E%3D20.0.0%20(CI%20v22)-339933)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict%200%20Errors-3178c6)
![Checks](https://img.shields.io/badge/npm%20run%20check-4926%20assertions%20passed-16a34a)
![SSR Views](https://img.shields.io/badge/React%20SSR%20Views-582%20passed-10b981)

*پلتفرم آموزش تعاملی و شبیه‌سازی مهندسی عمران بر پایه هسته بازپیاده‌سازی‌شده **MecMovies 4.1** اثر **Timothy A. Philpot**، گسترش‌یافته به **۱۱ دانشکده تخصصی (`CE-100` تا `CE-990`)**، **۲۷ موتور تحلیلی و آزمایشگاه محاسباتی**، رندر سه‌بعدی **Three.js / WebGL** و حلگر المان محدود قاب و خرپای دوبعدی ($P\text{-}\Delta$).*

[معرفی پلتفرم](#-معرفی-overview) • [۱۱ دانشکده تخصصی](#-۱۱-دانشکده-تخصصی-eleven-faculties) • [تحلیل سازه و آزمایشگاه‌های مجازی](#-تحلیل-سازه-ce-200-و-تحلیلگر-قاب-دوبعدی) • [معماری پروژه](#-معماری-و-ساختار-پروژه-architecture) • [نصب و اجرا](#-نصب-و-اجرای-سریع-quick-start) • [تست و اعتبارسنجی](#-تست-اعتبارسنجی-و-ci-verification) • [محدودیت‌ها](#-محدودیتهای-مهندسی-و-وضعیت-qa)

</div>

---

## معرفی (Overview)

**دانشگاه عمران (Civil Engineering Digital University)** یک محیط یادگیری، آزمایشگاه مجازی و حلگر محاسباتی مهندسی عمران است که به‌صورت کاملاً سه‌حالته (**فارسی RTL / انگلیسی LTR / دوزبانه FA+EN**) همراه با تم روشن/تیره و فرمول‌نویسی **KaTeX** در مرورگر اجرا می‌شود.

برخلاف اسلایدهای ایستا، تمام مثال‌ها، نمودارهای برش و خمش، دایره‌های مور، آزمایشگاه تنش–کرنش، آزمایشگاه‌های تخصصی ۱۱ گرایش عمران و حلگر اجزای محدود قاب و خرپای دوبعدی به‌صورت زنده در **۲۷ ماژول خالص TypeScript** (مستقل از React و DOM) محاسبه می‌شوند. هسته اولیه پروژه شامل کاتالوگ کامل **۱۶ فصل مقاومت مصالح (`ch01`–`ch16` / ۱۶۴ ماژول)**، **۳۴ مسئله حل‌شده تشریحی** و **۲۲ سوال آزمون نمره‌دار** بوده و اکنون در ساختار ۱۱ دانشکده و ۲۷ ابزار مهندسی یکپارچه شده است.

---

## ۱۱ دانشکده تخصصی (Eleven Faculties)

| کد | دانشکده (`FA / EN`) | ابزار / آزمایشگاه اختصاصی (`calculators_catalog.ts`) | محورهای اصلی پوشش‌داده‌شده |
|---|---|---|---|
| `CE-100` | **استاتیک و مقاومت مصالح**<br>Statics & Mechanics of Materials | ابزار `01–15` + **آزمایشگاه استاتیک (`17`)** | بردار و گشتاور، تعادل جسم صلب، اصطکاک، کل ۱۶ فصل MecMovies (۱۶۴ ماژول)، تنش–کرنش، دایره مور، پیچش، خمش، برش و کمانش |
| `CE-200` | **تحلیل سازه**<br>Structural Analysis | **تحلیلگر FEM قاب ۲بعدی (`16`)** + **آزمایشگاه تحلیل سازه (`18`)** | نقشه ۱۵بخشی ۱۷۱ سرفصل (فازهای ۰ تا ۱۲ فعال): معین/نامعین، خرپا و قوس، شیب–افت و هاردی کراس، کار مجازی، سختی مستقیم و چولسکی، خطوط تأثیر، کمانش/$P\text{-}\Delta$/پوش‌اور، دینامیک SDOF/MDOF/نیومارک، همگرایی مش FEM، ممیزی ۲۲ آزمایشگاه و ۱۱ پروژه جامع |
| `CE-300` | **مکانیک خاک و مهندسی پی**<br>Soil Mechanics & Foundations | **آزمایشگاه ژئوتکنیک (`19`)** + `GeotechCoreHub` | روابط فازی و USCS، جریان و تنش مؤثر، تحکیم یک‌بعدی، فشار جانبی رانکین، دیوار حائل و گودبرداری، ظرفیت باربری پی سطحی و عمیق، پایداری شیروانی و روانگرایی |
| `CE-400` | **راهسازی و مهندسی حمل‌ونقل**<br>Highway & Transportation | **آزمایشگاه ۱۲مُده راهسازی (`20`)** + `HighwayCoreHub` | قوس افقی/دوربرگرد، قوس قائم و دید توقف، روسازی AASHTO 93، مصالح/مارشال، ترافیک گرین‌شیلدز، مدل ۴مرحله‌ای، ایمنی HSM، زهکشی/کالورت، عملیات خاکی، BRT/راه‌آهن/ITS و اقتصاد حمل‌ونقل |
| `CE-500` | **مهندسی بتن و بتن‌آرمه**<br>Concrete & RC Design | **آزمایشگاه بتن و بتن‌آرمه (`21`)** | طرح اختلاط ACI 211، طراحی خمش و بلوک ویتنی، برش و خاموت ACI 318، اندرکنش $P\text{-}M$ ستون، طول مهاری، کنترل خیز و بتن پیش‌تنیده |
| `CE-600` | **مهندسی فولاد**<br>Structural Steel Design | **آزمایشگاه فولاد AISC (`22`)** + جداول W-Shapes | اعضای کششی و برش بلوکی، کمانش ستون، کمانش جانبی–پیچشی تیر (LTB)، اتصالات پیچی و جوشی، تیرورق و ستون مرکب |
| `CE-700` | **مهندسی زلزله و دینامیک سازه**<br>Earthquake & Dynamics | **آزمایشگاه دینامیک و زلزله (`23`)** | ارتعاش SDOF، تحلیل مودال MDOF و SRSS، طیف طرح و استاتیکی معادل، شکل‌پذیری و پیچش پلان، جداساز پایه LRB و میراگر |
| `CE-800` | **مهندسی آب و محیط‌زیست**<br>Water & Environmental Eng. | **آزمایشگاه آب و محیط‌زیست (`24`)** | هیدرولیک لوله (دارسی–ویسباخ/هیزن–ویلیامز)، کانال باز مانینگ، هیدرولوژی و جهش هیدرولیکی، تصفیه‌خانه و منحنی BOD/DO استریتر–فلپس |
| `CE-900` | **نقشه‌برداری و ژئوماتیک**<br>Surveying & Geomatics | **آزمایشگاه نقشه‌برداری (`25`)** | ترازیابی تفاضلی و کنترل خطای بست، پیمایش بسته باودیچ، پیاده‌سازی قوس، حجم عملیات خاکی منشوری و فتوگرامتری GSD / GNSS |
| `CE-950` | **مدیریت ساخت و اجرا**<br>Construction Management | **آزمایشگاه مدیریت ساخت (`26`)** | شبکه‌های CPM/PERT، ارزش کسب‌شده EVM (`CPI/SPI/EAC`)، متره بتن/قالب/میلگرد، بهره‌وری ناوگان خاکی، ایمنی HSE و کنترل کیفیت بتن |
| `CE-990` | **سازه‌های خاص**<br>Special Structures | **آزمایشگاه سازه‌های خاص (`27`)** | پل شاهتیری HL-93، تونل و سیستم Q بارتون، دریفت و $P\text{-}\Delta$ برج بلند، نیروی موج اری/موریسون در سازه دریایی و گنبد/کابل |

---

## تحلیل سازه (`CE-200`) و تحلیلگر قاب دوبعدی

### ۱. ارتقای مرحله‌ای دانشکده تحلیل سازه (`fac02`) — فازهای ۰ تا ۱۲
دروس دانشکده ۲ در چارچوب استاندارد **۲۲بلوکی دانشگاهی** (`FAC02_COURSE_ASSESSMENT_SPEC`) همراه با **مرور جبرانی پیش‌نیازها (`P1`–`P4`)**، آزمون تشخیصی، ۳ مثال سطح‌بندی‌شده، SVGهای محاسبه‌شده و آزمایشگاه‌های مجازی پیاده‌سازی شده‌اند:
- **تمام ۲۲ آزمایشگاه مجازی فعال (شماره ۱ تا ۲۲ از ۲۲):**
  - `DeterminateStructuresLab`: تعادل و FBD، واکنش تکیه‌گاه، نمودارهای زنده $N\text{-}V\text{-}M$ و خط کشسان تیر، روش گره‌ها و مقاطع خرپا و قوس سه‌مفصلی.
  - `IndeterminateStructuresLab`: روش نیرو ($D_s=1,2$ با نشست و دما)، قاب با حرکت جانبی و شیب–افت، جدول تعاملی هاردی کراس و هم‌خوانی با ابزار `18`.
  - `EnergyMethodsLab`: روش بار واحد در تیر/خرپا/قاب، تقارن ماکسول–بتی، قضیه کاستیلیانو و منحنی کمینه انرژی پتانسیل $\Pi(v)$.
  - `MatrixStiffnessLab`: تبدیل عضو $[T]^T[k'][T]$، مونتاژ Scatter-Add، هم‌سنجی مستقیم با `solveFrame2D`، پیوت‌های $LDL^T$ و تحلیل بدشرطی عددی $\kappa([K])$.
  - `MovingLoadSpecialLab`: خطوط تأثیر و مولر–برسلو (تیر ساده، گربر، پیوسته دودهانه، خرپای پل)، حرکت پیوسته قطار بار، پوش $V^\pm / M$ و قوس/کابل/خرپای ۳بعدی/دریفت برج.
  - `StabilityNonlinearLab`: کمانش اویلری و مسیر نقص اولیه، کمانش ماتریسی $[K_e - P K_g]$، مقایسه زنده مرتبه اول و $P\text{-}\Delta$ در `solveFrame2D` و بارافزون (Pushover) با تشکیل گام‌به‌گام مفاصل پلاستیک و ردیابی نیوتن–رافسون.
  - `DynamicsSeismicLab`: اسیلاتور SDOF، هم‌پوشانی منحنی‌های تشدید $\zeta$، مودهای ۳طبقه ژاکوبی و میرایی رایلی، انتگرال‌گیری نیومارک–بتا (با کنترل پایداری $\Delta t / T_n$) و طیف پاسخ الاستیک.
  - `FemSoftwareLab`: توابع شکل خطی و هرمیت، همگرایی مش $h$-refinement میله و تیر در مقایسه با حل تحلیلی، کران انرژی $U_{\text{FEM}} \le U_{\text{exact}}$ و چک‌لیست ممیزی نرم‌افزارهای `ETABS / SAP2000 / OpenSees / ABAQUS` (آزمایشگاه ۲۱).
  - `CapstoneProjectsLab` + `capstone_audit_engine.ts`: **۱۱ پروژه جامع یکپارچه** (مباحث ۱۶۱–۱۷۱: تیر ساده، خرپا، قاب دو دهانه، تیر پیوسته، قاب $P\text{-}\Delta$، نشست تکیه‌گاه، بار متحرک، مودال و نیومارک)، **آزمایشگاه ۲۲** (ممیزی سه‌جانبه حل دستی / کد ماتریسی `Frame2D` / مرجع نرم‌افزار)، چک‌لیست ۶گانه QA و خروجی دفترچه گزارش محاسباتی Markdown (فاز ۱۲).

### ۲. تحلیلگر قاب و خرپای دوبعدی (`Frame2DAnalyzer`)
ماژول `frame2d_engine.ts` + `frame2d_report.ts` یک حلگر کامل ماتریس سختی مستقیم دوبعدی است:

| قابلیت مهندسی | پیاده‌سازی دقیق در موتور (`src/lib/frame2d_engine.ts`) |
|---|---|
| **المان‌ها و رهاسازی مفصل** | المان تیر–ستون اویلر–برنولی دوبعدی (۶ درجه آزادی)، مفصل انتهایی $(i, j)$ با چگالش استاتیکی ($K_E + K_G$) و اعضای خرپایی |
| **بارگذاری ترکیبی و تعاملی** | چند بار متمرکز هم‌زمان روی یک عضو، بار گسترده خطی/ذوزنقه‌ای و لنگر متمرکز با **دستگیره کشیدن روی بوم** |
| **تکیه‌گاه فنری کشسان** | تکیه‌گاه `spring` با سختی‌های غیرمنفی محلی چرخانده‌شده $(k_x, k_y, k_\theta)$ و محاسبه واکنش $R = -k \cdot d_{\text{local}}$ |
| **نشست تکیه‌گاهی تجویز‌شده** | پارتیشن ماتریسی $F_{\text{eff}} = F_{\text{rot}} - K_{fs} d_s$ برای $(\Delta_x, \Delta_y, \Delta_\theta)$ |
| **بارگذاری حرارتی اعضا** | بار محوری حرارتی $EA\alpha\Delta T$، گرادیان عمقی $EI\kappa_{\text{th}}$ ($\kappa_{\text{th}}=\alpha\Delta T_g/h$) و انحنای آزاد حرارتی |
| **تحلیل مرتبه دوم $P\text{-}\Delta / P\text{-}\delta$** | حلقه تکراری تا ۲۵ گام با ماتریس سختی هندسی هرمیت (`buildLocalGeometricFull`)، **کنترل مثبت‌معین‌بودن $LDL^T$ (`isSymmetricPositiveDefinite`)** برای تشخیص کمانش $P \ge P_{\text{cr}}$ |
| **گزارش محاسباتی قابل چاپ** | خروجی **HTML** (ایمن در برابر XSS با `escapeHtml`) و **Markdown** شامل مانده‌های تعادل $\Sigma F_x, \Sigma F_y, \Sigma M_z$، تغییرمکان‌ها و پوش نیروهای اعضا |

---

## امکانات هسته پایه و محیط کاربری

- **۱۶ فصل کامل مقاومت مصالح (`ch01`–`ch16` / ۱۶۴ ماژول):** استوری‌بورد ۶–۷ اسلایدی غیرتکراری، کنترل تعاملی پارامترها (`Try One`)، چک‌پوینت مفهومی و **۴۸ حالت استاندارد تیر (`Beam48Explorer`)**.
- **آزمایشگاه تنش–کرنش (`StressStrainLab`) و مباحث پیشرفته (`AdvancedTopicsView`):** مدل پیوسته ۸ ماده مهندسی، آفست ۰.۲٪ و ۱۲ مبحث پیشرفته مستقل.
- **استودیو سه‌بعدی Three.js:** صحنه‌های `Mechanics3DViewer`، `Advanced3DViewer` و `StructuralAnimationStudio` همراه با تشخیص ایمن WebGL (`webgl_detect.ts`).
- **بانک ۳۴ مسئله حل‌شده، ۲۲ سوال آزمون و پشتیبان‌گیری امن:** ذخیره‌سازی مقاوم `localStorage` (`safe_storage.ts`) با خروجی/ورودی JSON و پشتیبانی از مسیرهای `/assignments/*.html`.

---

## معماری و ساختار پروژه (Architecture)

منطق محاسباتی به‌طور کامل از کامپوننت‌های React و DOM جدا شده است تا تمامی موتورها در محیط Node/TSX به‌صورت مستقل تست شوند:

```text
daneshkade-omran/
├── .github/workflows/ci.yml        # پایپ‌لاین CI (npm run check + npm run build روی Node 22)
├── server.ts                       # سرور Express 4 (Vite middleware در dev، static در prod، /healthz، /readyz، /api/chapters)
├── public/
│   ├── assignments/*.html          # صفحات ریدایرکت ۵ تکلیف به SPA
│   ├── ch01..ch16/                 # دارایی‌ها و مدیای فصول ۱ تا ۱۶ مقاومت مصالح
│   ├── images/
│   │   ├── MecMovies.ico           # فاوآیکون برنامه
│   │   ├── lessons/*.jpg           # ۹ تصویر آزمایشگاهی/صحرایی مکانیک خاک و پی (fac03)
│   │   └── mechanics/*.jpg         # ۶ تصویر آزمایشگاهی مکانیک مصالح (ch01..ch16)
│   └── assets/aistudio/*.txt       # اسناد مشخصات فنی و برنامه فازی مهندسی
├── scripts/
│   ├── verify_calculators.ts       # ۳۹۴ تست ماشین‌حساب‌ها، تنش-کرنش، Frame2D و بنچمارک تیموشنکو P-Δ
│   ├── verify_all_16_chapters.ts   # ۳۳۱۳ تست یکپارچگی ۱۶ فصل، ۱۶۴ ماژول، ۳۴ مسئله و ۲۲ آزمون
│   ├── verify_ui_render.tsx        # ۵۸۲ تست رندر SSR نماهای React، ۱۱ دانشکده و آزمایشگاه‌ها
│   ├── verify_schema_links.ts      # ۶۳۷ تست یکتابودن IDها، KaTeX سخت‌گیرانه و سلامت فایل‌های محلی و تصاویر
│   └── verify_browser_e2e.mjs      # اسکریپت تست E2E مرورگر Chromium واقعی (CDP)
└── src/
    ├── App.tsx                     # مسیریاب Hash، درگاه دانشگاه، سوییچ زبان/تم، جستجوی سراسری و Suspenseهای تنبل
    ├── data/
    │   ├── university_faculties.ts # رجیستری جامع ۱۱ دانشکده تخصصی (CE-100 تا CE-990) و زیرسرفصل‌ها
    │   ├── university_lessons_types.ts # قرارداد دروس استاندارد ۱۶ تا ۲۲ بلوکی و انواع دیاگرام‌ها
    │   ├── calculators_catalog.ts  # کاتالوگ ۲۷ ماشین‌حساب و آزمایشگاه مهندسی
    │   ├── fac01_statics_lessons.ts .. fac11_special_lessons.ts # بانک دروس دانشکده‌ها
    │   ├── fac02_core_curriculum.ts + fac02_phase3..12_lessons.ts # برنامه ۱۷۱ سرفصلی و ۲۲ آزمایشگاه دانشکده ۲
    │   ├── mecmovies.json          # دیتاست اصلی ۱۶ فصل و ۱۶۴ ماژول
    │   ├── solved_problems_bank.ts / exams_bank.ts / appendices_data.ts / translations_fa.ts
    ├── lib/                        # ماژول‌های محاسباتی خالص TypeScript (بدون وابستگی به React/DOM)
    │   ├── frame2d_engine.ts       # حلگر FEM قاب/خرپا، فنر، نشست، حرارت و مرتبه دوم P-Δ با LDL^T
    │   ├── frame2d_report.ts       # مولد گزارش محاسباتی HTML (ضد XSS) و Markdown
    │   ├── mechanics_calculators.ts / beam48_engine.ts / stress_strain_engine.ts
    │   ├── determinate_structures_engine.ts / indeterminate_structures_engine.ts / energy_methods_engine.ts
    │   ├── matrix_stiffness_engine.ts / influence_special_engine.ts / stability_nonlinear_engine.ts
    │   ├── dynamics_seismic_engine.ts / fem_mesh_engine.ts / capstone_audit_engine.ts
    │   ├── statics_calculator.ts / structural_analysis_calculator.ts / geotech_calculator.ts / highway_calculator.ts
    │   ├── concrete_calculator.ts / steel_calculator.ts / seismic_calculator.ts / water_env_calculator.ts
    │   ├── surveying_calculator.ts / construction_calculator.ts / special_structures_calculator.ts
    │   └── study_progress.ts / safe_storage.ts / webgl_detect.ts
    └── components/                 # ۵۲ کامپوننت UI، نمودار SVG تخصصی، KaTeX، Three.js و آزمایشگاه‌های مجازی
```

### اندپوینت‌های سرور (`server.ts`)
- `GET /healthz` — بررسی سلامت سرویس (`200 OK`)
- `GET /readyz` — بررسی آماده‌به‌کار بودن کاتالوگ `mecmovies.json` (`200` یا `503`)
- `GET /api/chapters` — سرو کاتالوگ فصول با `Cache-Control: public, max-age=300`
- همراه با هدرهای امنیتی پایه: `X-Content-Type-Options: nosniff`، `Referrer-Policy: strict-origin-when-cross-origin`، `Permissions-Policy` و `X-DNS-Prefetch-Control: off`.

---

## نصب و اجرای سریع (Quick Start)

### پیش‌نیازها
- **Node.js `>= 20.0.0`** (نسخه تنظیم‌شده در CI: **Node 22 LTS**)
- **npm `>= 10`**

### ۱. نصب وابستگی‌ها و اجرای محیط توسعه
```bash
git clone <REPOSITORY_URL>
cd <PROJECT_DIR>
npm install
npm run dev
```
سرور توسعه به‌صورت پیش‌فرض روی پورت `3000` (`http://localhost:3000`) بالا می‌آید.

### ۲. متغیرهای محیطی (اختیاری)
فایل `.env.example` را در صورت نیاز کپی کنید (برای اجرای محلی ماژول‌های آموزشی و حلگرها اجباری نیست):
```env
PORT=3000
APP_URL="http://localhost:3000"
```

### ۳. بیلد و اجرای نسخه تولید (Production)
```bash
npm run build
NODE_ENV=production npm start
```

---

## تست، اعتبارسنجی و CI (Verification)

اسکریپت‌های اعتبارسنجی زیر در `package.json` تعریف شده و در بررسی اخیر همگی با موفقیت اجرا شده‌اند:

| دستور (`npm run ...`) | شرح بررسی | آخرین نتیجه تاییدشده |
|---|---|---|
| `npm run typecheck` | بررسی کامل تایپ‌های TypeScript (`tsc --noEmit`) | `0 errors` (`PASSED`) |
| `npm run test:calculators` | تست رگرسیون ۱۵ ماشین‌حساب، تنش–کرنش، فنر، نشست، حرارت و بنچمارک $P\text{-}\Delta$ تیموشنکو + رد بار فوق‌بحرانی | `394 passed, 0 failed` |
| `npm run test:content` | تطابق ۱۶ فصل، ۱۶۴ ماژول، ۳۴ مسئله حل‌شده و ۲۲ سوال آزمون | `3313 passed, 0 failed` |
| `npm run test:ui` | تست رندر SSR نماهای React (شامل ۱۱ دانشکده و آزمایشگاه‌های جدید) و نبود `NaN` در خروجی DOM | `582 passed, 0 failed` |
| `npm run test:schema` | یکتابودن شناسه‌ها، کامل‌بودن فیلدهای دوزبانه، اعتبارسنجی KaTeX سخت‌گیرانه (`trust: false`) و سلامت تمام فایل‌های محلی و تصاویر | `637 passed, 0 failed` |
| `npm run check` | اجرای یکپارچه کل زنجیره (`typecheck` + چهار سوئیت بالا) — متصل به **GitHub Actions CI** | `4926 passed, 0 failed` |
| `npm run test:e2e` | تست مرورگر واقعی Chromium (CDP) در ۵ سایز صفحه (`scripts/verify_browser_e2e.mjs`) | *نیازمند اجرای سرور + باینری Chromium* |

برای اجرای کل سوئیت اعتبارسنجی پیش از Pull Request:
```bash
npm run check && npm run build
```

---

## محدودیت‌های مهندسی و وضعیت QA

1. **محدودیت دامنه مهندسی (Educational Disclaimer):**
   تمامی محاسبات برای **آموزش تحلیل و طراحی مهندسی** (از جمله تحلیل الاستیک خطی، مرتبه دوم خطی‌شده $P\text{-}\Delta$ و مدل‌های آموزشی) طراحی شده‌اند و هرگز جایگزین محاسبات طراحی اجرایی، مهندس محاسب دارای صلاحیت یا کنترل کامل آیین‌نامه‌های معتبر (**ACI 318 / AISC 360 / AASHTO / Eurocode / مقررات ملی ساختمان / استاندارد ۲۸۰۰**) نیستند.
2. **موارد نیازمند بررسی انسانی (`NEEDS MANUAL QA`):**
   - اسکن خودکار دسترس‌پذیری **`axe-core`** و ممیزی کامل ترتیب پیمایش با کلید `Tab` / `Focus-Trap` در مودال‌ها.
   - آزمایش تعاملی درگ ماوس/لمس روی دستگیره‌های بار گسترده و کنترل چرخش دوربین `OrbitControls` در نمایشگرهای لمسی واقعی.
   - اجرای **فاز ۱۳ (ارزیابی نهایی، دسترس‌پذیری و تثبیت کامل)** در دانشکده تحلیل سازه (`fac02`).
3. **پشته فنی (Tech Stack):**
   `React 19` · `TypeScript` · `Vite 8` · `Tailwind CSS 4` · `Three.js` · `KaTeX` · `Motion` · `Lucide React` · `Express 4`

---

## مستندات تکمیلی مخزن

- [`PROJECT_AUDIT.md`](./PROJECT_AUDIT.md) — گزارش ممیزی معماری، مهندسی و انطباق فصول
- [`VALIDATION_REPORT.md`](./VALIDATION_REPORT.md) — جزئیات بنچمارک‌ها، تست‌های E2E و گزارش اعتبارسنجی
- [`IMPLEMENTATION_STATUS.md`](./IMPLEMENTATION_STATUS.md) — وضعیت تفکیکی قابلیت‌های هسته MecMovies و ابزارهای پایه
- [`SOURCES.md`](./SOURCES.md) و [`ROADMAP.md`](./ROADMAP.md) — منابع درسی و نقشه راه توسعه آینده
