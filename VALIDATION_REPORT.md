# VALIDATION_REPORT — گزارش اعتبارسنجی، تست‌های عددی و بررسی بیلد

**تاریخ اجرا:** 2026-11-15  
تمامی نتایج درج‌شده در این فایل حاصل اجرای مستقیم ابزارها در محیط واقعی پروژه هستند و هیچ تست اجرا نشده‌ای به‌عنوان «پاس‌شده» گزارش نشده است.

---

## ۱. تست‌های تحلیلی و ریاضی (`scripts/verify_calculators.ts`)

- **دستور اجراشده:** `npx tsx scripts/verify_calculators.ts`
- **نتیجه واقعی:** `SUMMARY: 146 passed, 0 failed (total 146 assertions)` (Exit code `0`)

### پوشش تست‌های تاییدشده (حداقل ۳ تست تحلیلی مستقل + تست مرزی برای هر موتور):
1. **۱۵ ماشین‌حساب مهندسی (`src/lib/mechanics_calculators.ts`):**
   - `calcAxialStress`: محاسبه تنش ناخالص، تنش خالص، تنش اتکایی و رد سطح مقطع خالص صفر/منفی.
   - `calcStrain`: کرنش محوری ($\mu\varepsilon$)، کرنش عرضی پواسون، کرنش برشی ($\mu\text{rad}$)، هشدار کرنش بالای ۲٪ و کنترل $0 \le \nu < 0.5$.
   - `calcAxialDeformation`: تغییرشکل الاستیک دوقطعه + انبساط حرارتی آزاد $\alpha\Delta T L$ + رد $E \le 0$.
   - `calcTorsionAngle`: زاویه پیچش $\varphi = TL/(GJ)$ شفت توپر و حلقوی بر حسب رادیان و درجه + رد $d_i \ge d_o$.
   - `calcTorsionShear`: خطی‌بودن تنش برشی در شعاع $\rho = r/2$، تبدیل توان و دور موتور ($P, \text{rpm} \to T$) و کنترل $\rho \in [r_i, r_o]$.
   - `calcSectionInertia`: ممان اینرسی مستطیل ($bh^3/12$)، دایره ($\pi d^4/64$ و $r_x = d/4$)، تیرآهن I متقارن و رد ضخامت نامعتبر قوطی.
   - `calcBendingStress`: قرارداد علامت خمش $\sigma = -My/I$ (تار بالا تحت فشار و تار پایین تحت کشش برای $+M$)، صفر بودن محور خنثی و رد $|y| > c$.
   - `calcTransverseShear`: شار برشی $q = VQ/I$، هویت $\tau_{\max} = \frac{3}{2}\frac{V}{A}$ در مقطع مستطیلی و صفر بودن برش در سطح بیرونی ($Q = 0$).
   - `calcBeamReactions`: تیر ساده، طره‌ای و طره‌دار با کنترل تعادل استاتیکی، $M_{\max} = wL^2/8$ در بار گسترده و مقدار دقیق $R_A, R_B, M_B$.
   - `calcBeamDeflection`: تطبیق عددی خیز تیر ساده با بار متمرکز وسط ($PL^3/48EI$)، تیر طره‌ای ($PL^3/3EI$)، نسبت دقیق $1/5$ بین تیر دو سر گیردار و تیر ساده تحت بار گسترده، و $\theta_{\max} = 0$ در تکیه‌گاه گیردار.
   - `calcStressTransformation`: حالت برش خالص ($\sigma_{1,2} = \pm \tau_{xy}, \theta_p = 45^\circ$)، پایستگی تریس ($\sigma_{x'} + \sigma_{y'} = \sigma_x + \sigma_y$) و پایستگی شعاع دایره مور $R$، و تنش برشی سه‌بعدی $\tau_{\max,\text{abs}}$ در کشش دوحوره متساوی.
   - `calcPressureVessel`: مخزن استوانه‌ای ($\sigma_1 = pr/t, \sigma_2 = pr/2t$)، مخزن کروی ($\tau_{\text{in-plane}} = 0$) و تریگر هشدار خودکار وقتی $r/t < 10$.
   - `calcCombinedLoading`: خمش خالص ($\sigma_{\text{vM}} = \sigma_1$)، پیچش خالص ($\sigma_{\text{vM}} = \sqrt{3}\tau_T$) و برهم‌نهی $N+M+T+V$.
   - `calcFactorOfSafety`: $\sigma_{\text{allow}}, A_{\text{req}}$ و هشدار خودکار در حالت مقطع ناایمن ($FS_{\text{actual}} < FS_{\text{target}}$).
   - `calcColumnBuckling`: بار بحرانی اویلر، افزایش ۴برابری ظرفیت با تغییر $K = 1.0 \to K = 0.5$ و هشدار عبور از حد تسلیم در ستون‌های کوتاه ($\sigma_{\text{cr}} > \sigma_Y$).

2. **موتور فیزیکی نمودار تنش–کرنش (`src/lib/stress_strain_engine.ts`):**
   - پوشش **۸ ماده مهندسی**: ASTM A36، فولاد در دمای زیر صفر ($-40^\circ\text{C}$ گذار شکل‌پذیر به ترد DBTT)، فولاد آلیاژی ۴۱۴۰، آلومینیوم 6061-T6، مس آنیل‌شده، چدن خاکستری ترد، کامپوزیت الیاف کربن-اپوکسی (`CFRP 0°`) و پلیمر نیمه‌بلوری (`HDPE` با کشش سرد و سخت‌شدگی زنجیره‌ها).
   - دقت قانون هوک ($\sigma = E\varepsilon$) و کرنش پلاستیک دقیقاً صفر ($\varepsilon_p = 0$) در ناحیه الاستیک برای هر ۸ ماده، افت بیش از ۹۰٪ چقرمگی در گذار DBTT، و تطبیق تحلیلی $u_r = \sigma_{\text{PL}}^2/(2E)$ و $u_T \ge u_r$.

---

## ۲. تست جامع تمام ۱۶ فصل، ۱۶۴ ماژول و ۳۴ مسئله حل‌شده (`scripts/verify_all_16_chapters.ts`)

- **دستور اجراشده:** `npx tsx scripts/verify_all_16_chapters.ts`
- **نتیجه واقعی:** `MODULES VERIFIED: 164 across 16 chapter groups | SLIDE COUNT RANGE PER MODULE: 6 .. 7 slides | SOLVED PROBLEMS VERIFIED: 34 | EXAM QUESTIONS: 22`
- **آمار قبولی:** `SUMMARY: 3313 passed, 0 failed (total 3313 assertions)` (Exit code `0`)
- **پوشش بررسی‌ها:**
  - تطابق ترجمه فارسی (`FA_MOVIES`, `FA_CHAPTERS`)، درسنامه‌های عمیق (`CHAPTERS_RICH`, `CHAPTER_FULL_LESSONS`) برای تمام ۱۶ فصل.
  - متناهی‌بودن (`Number.isFinite`) خروجی تمامی فیلدهای `Try One` در مقادیر `min`، `default` و `max` برای تک‌تک **۱۶۴ ماژول**.
  - شروع با `overview`، پایان با `live_lab`، داشتن `۶` یا `۷` اسلاید، و **نبود حتی یک اسلاید تکراری متوالی** (`zero consecutive duplicate animScenes`) در کل ۱۶۴ ماژول.
  - نگاشت معتبر تمامی ۱۶۴ ماژول روی ۶۵ زیرگرافیک ۲D (`resolveSubVariant`) و ۱۴ صحنه ۳D (`mapDiagramTo3DMode`).
  - بررسی صحت تمام **۳۴ مسئله حل‌شده** (`SOLVED_PROBLEMS_BANK`)، **۲۲ سوال آزمون** (`GRADED_EXAM_BANK`) و پیوست‌های **A تا E**.

---

## ۳. تست رندر DOM / SSR تمامی نماها و ۱۶۴ ماژول (`scripts/verify_ui_render.tsx`)

- **دستور اجراشده:** `npx tsx scripts/verify_ui_render.tsx`
- **نتیجه واقعی:** `REACT DOM/SSR VERIFICATION SUMMARY: 267 passed, 0 failed (total 267 views)` (Exit code `0`)
- **پوشش بررسی‌ها (جمع کل تست‌های خودکار: ۳۷۲۶ مورد موفق، ۰ خطا):**
  - رندر کامل `renderToStaticMarkup` برای `MechanicsIntroView`, `StressStrainLab`, تب‌های پیوست‌های A–E در `AppendicesReference`, **هر ۱۵ ماشین‌حساب در `EngineeringCalculatorsView`**، **هر ۱۲ مبحث پیشرفته در `AdvancedTopicsView`**، **تمامی ۳۴ مسئله حل‌شده `SOLVED_PROBLEMS_BANK` (شامل عنوان KaTeX مسئله ۵.۲)**، `SolvedProblemsBank`, `NativeAssignmentsView`، تمام ۱۶ `ChapterStudyGuide`، تمام ۱۶ `ChapterSandbox` و **تمامی ۱۶۴ ماژول `NativeModulePlayer`**.
  - اطمینان از نبود خطای زمان اجرا، نبود رشته‌های `NaN` یا `undefined` در خروجی DOM و رندر صحیح فرمول‌های KaTeX بدون نشت `$...$` خام.

---

## ۴. بررسی TypeScript و بیلد تولیدی (Build & Lint Verification)

| بررسی | دستور / ابزار | خروجی ثبت‌شده | وضعیت |
|---|---|---|---|
| بررسی تایپ استاتیک TypeScript | `lint_applet` (`npm run lint` / `tsc --noEmit`) | خروج با کد ۰ بدون خطا یا متغیر تعریف‌نشده | `PASSED` |
| کامپایل و باندل تولیدی Vite | `compile_applet` (`npm run build`) | `Build succeeded - the applet is compiled` | `PASSED` |
| سلامت سرویس HTTP سرور زنده روی پورت ۳۰۰۰ | `restart_dev_server` + `curl -sS -i http://localhost:3000` | `HTTP/1.1 200 OK` با HTML کامل، تگ `lang="fa" dir="rtl"` و متاهای صحیح | `PASSED` |

---

## ۵. موارد تاییدنشده (Transparency Notice)
- **آزمایش تعامل مرورگر کامل End-to-End (Playwright / Headless Chromium):** در این کانتینر Chromium/Playwright نصب نیست، بنابراین کلیک خودکار مرورگر اجرا نشده است (`NEEDS VERIFICATION`). بررسی صحت فنی از طریق `tsc --noEmit`، باندل واقعی Vite، رندر کامل ۲۶۷ نمای React SSR، و تست‌های تحلیلی **۳۷۲۶ گزاره‌ای (`verify_calculators.ts` + `verify_all_16_chapters.ts` + `verify_ui_render.tsx`)** و درخواست زنده HTTP 200 سرور انجام شده است.
