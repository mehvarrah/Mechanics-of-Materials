<div align="center">

# MecMovies 4.1 — آزمایشگاه تعاملی مقاومت مصالح و تحلیل سازه‌های دوبعدی

**Bilingual (`FA / EN / FA+EN`) Interactive Mechanics of Materials & 2D Structural FEM Workbench**

[![CI](https://img.shields.io/badge/CI-GitHub%20Actions%20(Node%2022)-2088FF?logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
![Version](https://img.shields.io/badge/version-4.1.0-0ea5e9)
![Node](https://img.shields.io/badge/node-%3E%3D20.0.0%20(CI%20v22)-339933)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict%200%20Errors-3178c6)
![Checks](https://img.shields.io/badge/verify%20suite-4517%20assertions%20passed-16a34a)
![E2E](https://img.shields.io/badge/Chromium%20CDP%20E2E-43%20passed%20%7C%200%20warnings-10b981)

*برگرفته از درس‌افزار مرجع **Mechanics of Materials (MecMovies)** اثر **Timothy A. Philpot**، بازپیاده‌سازی‌شده با معماری بومی وب، موتورهای تحلیلی مستقل از رابط کاربری، رندر سه‌بعدی WebGL و تحلیلگر المان محدود قاب و خرپای دوبعدی ($P\text{-}\Delta$).*

[امکانات کلیدی](#-امکانات-کلیدی-key-features) • [تحلیلگر قاب دوبعدی](#-تحلیلگر-قاب-و-خرپای-دوبعدی-2d-frame--p-δ-fem) • [معماری پروژه](#-معماری-و-ساختار-پروژه-architecture) • [نصب و اجرا](#-نصب-و-اجرای-سریع-quick-start) • [تست و اعتبارسنجی](#-تست-اعتبارسنجی-و-ci-verification) • [محدودیت‌ها](#-محدودیتهای-مهندسی-و-وضعیت-qa)

</div>

---

## معرفی (Overview)

**MecMovies 4.1** یک محیط یادگیری و تحلیل تعاملی برای دروس **مقاومت مصالح (Mechanics of Materials)** و **تحلیل سازه‌ها** است که به‌صورت کاملاً سه‌حالته (**فارسی RTL / انگلیسی LTR / دوزبانه FA+EN**) در مرورگر اجرا می‌شود.

برخلاف اسلایدهای ایستا، تمام مثال‌ها، نمودارهای برش و خمش، دایره‌های مور، آزمایشگاه تنش–کرنش، انیمیشن‌های سه‌بعدی و حلگر اجزای محدود قاب و خرپای دوبعدی به‌صورت زنده و محاسباتی در موتورهای خالص TypeScript پردازش می‌شوند و با کاتالوگ کامل **۱۶ فصل (۱۶۴ ماژول)**، **۳۴ مسئله حل‌شده تشریحی** و **۲۲ سوال آزمون نمره‌دار** یکپارچه شده‌اند.

---

## امکانات کلیدی (Key Features)

### ۱. پوشش کامل ۱۶ فصل آموزشی (۱۶۴ ماژول تعاملی)
- **مقدمه (Chapter 0):** شبیه‌ساز مقایسه جسم صلب و تغییرشکل‌پذیر و نقشه کامل سرفصل‌ها.
- **فصول ۱ تا ۱۵ (`ch01`–`ch15`):** تنش و کرنش محوری، مشخصات مکانیکی مصالح، بارگذاری محوری نامعین، پیچش، خمش خالص و نامتقارن، تنش‌های برشی عرضی، تغییر شکل تیرها (انتگرال‌گیری/سوپرپوزیشن)، بارگذاری ترکیبی، تبدیل تنش/کرنش و دایره مور، مخازن جدارنازک و لوله لامه، کمانش ستون‌ها (اویلر و جانسون) و روش‌های انرژی.
- **پیوست‌ها (`ch16 / Appendices A–E`):** جداول پروفیل‌های مهندسی، خواص مصالح، سازنده مقطع مرکب (`I_x, I_y, I_xy`, محورهای اصلی) و روابط پایه با رندر فرمول **KaTeX**.
- هر ماژول شامل استوری‌بورد چندگامی، کنترل تعاملی پارامترها، تمرین **Try One** و **چک‌پوینت مفهومی** است.

### ۲. ۱۶ ابزار محاسباتی و شبیه‌ساز مهندسی
مجموعه‌ای از ماشین‌حساب‌ها و آزمایشگاه‌های تحلیلی با اعتبارسنجی عددی دقیق (`allFinite` / جلوگیری از `NaN` و تقسیم بر صفر):
- تغییر شکل محوری (حالت آزاد و **دوسر مقید حرارتی/مکانیکی**)، پیچش شفت دایره‌ای، خمش و برش خودکار روی مقاطع مختلف (از جمله مقاطع نامتقارن `T` و مثلث).
- بارگذاری ترکیبی با **محاسبه تنش فون‌میسز نقطه‌به‌نقطه** روی مقطع.
- تبدیل تنش دو/سه‌بعدی و **دایره مور تعاملی** + آزمایشگاه تنش–کرنش (`StressStrainLab`).
- مخازن جدارنازک، **لوله‌های جدارضخیم لامه (Lamé)**، و کمانش ستون‌ها با **انتقال پارابولای جانسون–اویلر**.
- شبیه‌ساز **۴۸ حالت استاندارد تیر (`Beam48Explorer`)** با ریشه‌یابی دقیق نقاط عطف و بیشینه خیز.

### ۳. استودیو سه‌بعدی Three.js و انیمیشن‌های موضوعی
- **۴ صحنه تخصصی Three.js** (`Mechanics3DViewer` و `Advanced3DViewer`) + **۱۶ انیمیشن موضوعی اختصاصی** برای فصول (`TopicAnimationPlayer`) و استودیو گسل/تغییرشکل (`StructuralAnimationStudio`).
- مدیریت خودکار تشخیص قابلیت `WebGL` (`webgl_detect.ts`) و اجرای بدون هشدار و خطا حتی روی رندرر نرم‌افزاری `SwiftShader` در Chromium.

### ۴. بانک مسائل، آزمون و ریدایرکت‌های یکپارچه
- **۳۴ مسئله حل‌شده گام‌به‌گام** (`SolvedProblemsBank`) با راه‌حل فرمول‌نویسی‌شده.
- **۲۲ سوال آزمون زمان‌دار / نمره‌دار** (`NativeAssignmentsView`) با پشتیبانی از مسیرهای `/assignments/*.html`.
- ذخیره امن پیشرفت و بوکمارک‌ها در `localStorage` (`safe_storage.ts`) به همراه **پشتیبان‌گیری و بازیابی JSON** بدون از کار افتادن در حالت `localStorage` خراب یا محدود.

---

## تحلیلگر قاب و خرپای دوبعدی (2D Frame & $P\text{-}\Delta$ FEM)

ماژول `Frame2DAnalyzer` (`src/lib/frame2d_engine.ts` + `src/lib/frame2d_report.ts`) یک حلگر کامل ماتریس سختی مستقیم دوبعدی با قابلیت‌های تحلیلی پیشرفته است:

| قابلیت مهندسی | پیاده‌سازی دقیق در موتور (`frame2d_engine.ts`) |
|---|---|
| **المان‌ها و رهاسازی مفصل** | المان تیر–ستون اویلر–برنولی دوبعدی (۶ درجه آزادی)، مفصل انتهایی $(i, j)$ با چگالش استاتیکی ($K_E + K_G$) و اعضای خرپایی |
| **بارگذاری ترکیبی و تعاملی** | چند بار متمرکز همزمان روی یک عضو، بار گسترده خطی/ذوزنقه‌ای و لنگر متمرکز با **دستگیره کشیدن (Drag) طول و شدت روی بوم** |
| **تکیه‌گاه فنری کشسان** | تکیه‌گاه `spring` با سختی‌های غیرمنفی محلی چرخانده‌شده $(k_x, k_y, k_\theta)$ و محاسبه واکنش $R = -k \cdot d_{\text{local}}$ + نماد SVG فنر |
| **نشست تکیه‌گاهی تجویز‌شده** | پارتیشن ماتریسی $F_{\text{eff}} = F_{\text{rot}} - K_{fs} d_s$ برای $(\Delta_x, \Delta_y, \Delta_\theta)$ با صفر ماندن لنگر در سازه‌های معین و ایجاد لنگر سازگاری در نامعین |
| **بارگذاری حرارتی اعضا** | بار محوری حرارتی $EA\alpha\Delta T$، گرادیان عمقی $EI\kappa_{\text{th}}$ ($\kappa_{\text{th}}=\alpha\Delta T_g/h$) و انحنای آزاد حرارتی در انتگرال خیز تیر |
| **تحلیل مرتبه دوم $P\text{-}\Delta / P\text{-}\delta$** | حلقه تکراری تا ۲۵ گام با ماتریس سختی هندسی هرمیت (`buildLocalGeometricFull`)، **کنترل مثبت‌معین‌بودن $LDL^T$ (`isSymmetricPositiveDefinite`)** برای تشخیص کمانش $P \ge P_{\text{cr}}$ و گشتاور مرتبه دوم $N_{\text{avg}}(v(s)-v_1)$ |
| **گزارش محاسباتی قابل چاپ** | خروجی **HTML** (ایمن در برابر XSS با `escapeHtml`) و **Markdown** شامل مانده‌های تعادل $\Sigma F_x, \Sigma F_y, \Sigma M_z$، تغییرمکان‌ها، واکنش‌های فنر/نشست، پوش نیروهای اعضا و تذکر غیرآیین‌نامه‌ای |

---

## معماری و ساختار پروژه (Architecture)

منطق مهندسی به‌طور کامل از کامپوننت‌های React و DOM جدا شده است تا تمامی محاسبات بدون مرورگر نیز قابل تست مستقیم با Node/TSX باشند:

```text
mecmovies/
├── .github/workflows/ci.yml        # پایپ‌لاین CI (npm run check + npm run build روی Node 22)
├── server.ts                       # سرور Express 4 (Vite middleware در dev، static در prod، /healthz، /readyz)
├── public/
│   └── assignments/*.html          # صفحات ریدایرکت ۵ تکلیف به SPA (#assignments / #solved)
├── scripts/
│   ├── verify_calculators.ts       # ۳۹۴ تست موتورهای مهندسی و بنچمارک تحلیلی تیموشنکو P-Δ
│   ├── verify_all_16_chapters.ts   # ۳۳۱۳ تست یکپارچگی ۱۶ فصل، ۱۶۴ ماژول، ۳۴ مسئله و ۲۲ آزمون
│   ├── verify_ui_render.tsx        # ۳۱۴ تست رندر SSR نماهای React بدون خطا و NaN
│   ├── verify_schema_links.ts      # ۴۹۶ تست یکتابودن IDها، KaTeX سخت‌گیرانه و سلامت لینک‌های محلی
│   └── verify_browser_e2e.mjs      # ۴۳ تست E2E در Chromium واقعی (CDP)، پاسخ‌گویی ۵ عرض نمایشگر و کنسول
└── src/
    ├── App.tsx                     # مسیریاب Hash، سوییچ زبان/تم، جستجوی سراسری و Suspenseهای تنبل
    ├── data/
    │   ├── mecmovies.json          # دیتاست اصلی ۱۶ فصل و ۱۶۴ ماژول
    │   ├── solvedProblems.ts       # بانک ۳۴ مسئله تشریحی
    │   ├── gradedExams.ts          # بانک ۲۲ سوال آزمون
    │   ├── frame2dPresets.ts       # مدل‌های آماده قاب و خرپا
    │   ├── beam48Catalog.ts        # کاتالوگ ۴۸ حالت استاندارد تیر
    │   ├── sectionProfiles.ts      # پروفیل‌های استاندارد و جداول مهندسی
    │   └── faTranslations.ts       # واژه‌نامه و بومی‌سازی کامل فارسی
    ├── lib/                        # موتورهای خالص TypeScript (بدون وابستگی به React/DOM)
    │   ├── frame2d_engine.ts       # حلگر FEM قاب/خرپا، فنر، نشست، حرارت و مرتبه دوم P-Δ با LDL^T
    │   ├── frame2d_report.ts       # مولد گزارش محاسباتی HTML (ضد XSS) و Markdown
    │   ├── mechanics_calculators.ts# موتورهای ۱۶ ماشین‌حساب مکانیک مصالح
    │   ├── beam48_engine.ts        # حلگر تحلیلی تیرهای استاندارد
    │   ├── stress_strain_engine.ts # حلگر تنش/کرنش چندمحوره و معیارهای شکست
    │   ├── safe_storage.ts         # آداپتور امن localStorage + پشتیبان JSON
    │   └── webgl_detect.ts         # تشخیص ایمن پشتیبانی WebGL
    └── components/                 # کامپوننت‌های UI، نمودار SVG، KaTeX و صحنه‌های Three.js
```

### اندپوینت‌های سرور (`server.ts`)
- `GET /healthz` — بررسی سلامت سرویس (`200 OK`)
- `GET /readyz` — بررسی آماده‌به‌کار بودن کاتالوگ `mecmovies.json` (`200` یا `503`)
- `GET /api/chapters` — سرو کاتالوگ فصول با `Cache-Control: public, max-age=300`
- همراه با هدرهای امنیتی پایه: `X-Content-Type-Options: nosniff`، `Referrer-Policy: strict-origin-when-cross-origin`، `Permissions-Policy` و `X-DNS-Prefetch-Control: off`.

---

## نصب و اجرای سریع (Quick Start)

### پیش‌نیازها
- **Node.js `>= 20.0.0`** (تست‌شده و توصیه‌شده در CI: **Node 22 LTS**)
- **npm `>= 10`**

### ۱. نصب وابستگی‌ها و اجرای محیط توسعه
```bash
git clone <REPOSITORY_URL>
cd mecmovies
npm install
npm run dev
```
سرور توسعه به‌صورت پیش‌فرض روی پورت `3000` (`http://localhost:3000`) بالا می‌آید.

### ۲. متغیرهای محیطی (اختیاری)
فایل `.env.example` را در صورت نیاز کپی کنید (برای اجرای محلی امکانات آموزشی و محاسباتی اجباری نیست):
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

تمامی اسکریپت‌های زیر به‌صورت خودکار در پروژه پیاده‌سازی شده و پس از آخرین تغییر بدون خطا اجرا شده‌اند:

| دستور (`npm run ...`) | شرح بررسی | آخرین نتیجه ثبت‌شده |
|---|---|---|
| `npm run typecheck` | بررسی کامل تایپ‌های TypeScript (`tsc --noEmit`) | `0 errors` (`PASSED`) |
| `npm run test:calculators` | تست رگرسیون ماشین‌حساب‌ها، فنر، نشست، حرارت و بنچمارک $P\text{-}\Delta$ تیموشنکو (`< 0.5%` خطا) + رد بار فوق‌بحرانی | `394 passed, 0 failed` |
| `npm run test:content` | تطابق ۱۶ فصل، ۱۶۴ ماژول، ۳۴ مسئله حل‌شده و ۲۲ سوال آزمون | `3313 passed, 0 failed` |
| `npm run test:ui` | تست رندر SSR نماهای React و نبود `NaN` در خروجی DOM | `314 passed, 0 failed` |
| `npm run test:schema` | یکتابودن شناسه‌ها، کامل‌بودن فیلدهای دوزبانه، اعتبارسنجی KaTeX (`trust: false`) و سلامت `/assignments/*.html` | `496 passed, 0 failed` |
| `npm run check` | اجرای یکپارچه کل زنجیره (`typecheck` + چهار سوئیت بالا) — متصل به **GitHub Actions CI** | `4517 passed, 0 failed` |
| `npm run test:e2e` | تست مرورگر واقعی Chromium (CDP) روی سوییچ زبان، تم، جستجو و `Escape`، بازیابی `localStorage`، `Frame2DAnalyzer` ($P\text{-}\Delta$)، Three.js و کنترل سرریز افقی در ۵ سایز (`360px` تا `1280px`) | `43 passed, 0 failed` (`0` console errors/warnings) |

برای اجرای کل سوئیت اعتبارسنجی پیش از Pull Request:
```bash
npm run check && npm run build
```

*(برای اجرای `npm run test:e2e`، سرور برنامه باید در پس‌زمینه اجرا باشد و یک باینری Chromium/Chrome در سیستم در دسترس باشد.)*

---

## محدودیت‌های مهندسی و وضعیت QA

1. **محدودیت دامنه مهندسی (Educational Disclaimer):**
   تمامی محاسبات برای **آموزش تحلیل الاستیک (مرتبه اول و مرتبه دوم خطی‌شده $P\text{-}\Delta$)** طراحی شده‌اند و جایگزین محاسبات طراحی اجرایی یا کنترل آیین‌نامه‌های مهندسی (**ACI 318 / AISC 360 / Eurocode / مقررات ملی ساختمان**) نیستند.
2. **موارد نیازمند بررسی انسانی (`NEEDS MANUAL QA`):**
   - اسکن خودکار دسترس‌پذیری **`axe-core`** و ممیزی کامل ترتیب پیمایش با کلید `Tab` / `Focus-Trap` در مودال‌ها.
   - آزمایش تعاملی درگ ماوس/لمس روی دستگیره‌های بار گسترده و کنترل چرخش دوربین `OrbitControls` در نمایشگرهای لمسی واقعی.
3. **پشته فنی (Tech Stack):**
   `React 19` · `TypeScript` · `Vite 8` · `Tailwind CSS 4` · `Three.js` · `KaTeX` · `Motion` · `Lucide React` · `Express 4`

---

## مستندات تکمیلی مخزن

- [`PROJECT_AUDIT.md`](./PROJECT_AUDIT.md) — گزارش ممیزی معماری، مهندسی و انطباق فصول
- [`VALIDATION_REPORT.md`](./VALIDATION_REPORT.md) — جزئیات بنچمارک‌ها، تست‌های E2E و سایز باندل تولیدی
- [`SOURCES.md`](./SOURCES.md) و [`ROADMAP.md`](./ROADMAP.md) — منابع درسی و نقشه راه توسعه آینده
