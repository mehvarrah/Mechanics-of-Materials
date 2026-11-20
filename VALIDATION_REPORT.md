# VALIDATION_REPORT — گزارش اعتبارسنجی، تست‌های عددی، مرورگر و بیلد MecMovies 4.1 (فاز جدید)

**تاریخ اجرا:** 2026-11-20  
**نسخه Node.js / npm:** `v22.23.2` / `npm 10.9.8`  
**اصل شفافیت گزارش:** تمام نتایج زیر حاصل اجرای مستقیم ابزارها پس از آخرین ویرایش کد است. هیچ تست اجرا نشده‌ای به‌عنوان موفق ثبت نشده است.

---

## ۱. خلاصه اجراهای تأییدشده (Executed Checks)

| بررسی | دستور اجرا | نتیجه واقعی | وضعیت |
|---|---|---|---|
| بررسی تایپ TypeScript | `npm run typecheck` (`tsc --noEmit`) | ۰ خطای تایپ (Exit code `0`) | `PASSED` |
| لینت کد (`tsc --noEmit`) | `lint_applet` | خروج با کد `0` بدون خطا | `PASSED` |
| تست موتورهای مهندسی و بنچمارک $P\text{-}\Delta$ | `npm run test:calculators` (`npx tsx scripts/verify_calculators.ts`) | **394 passed, 0 failed** (394 assertions) | `PASSED` |
| تست محتوا، فرمول‌ها و ۱۶۴ ماژول | `npm run test:content` (`npx tsx scripts/verify_all_16_chapters.ts`) | **3313 passed, 0 failed** (164 ماژول، ۱۶ فصل، ۳۴ مسئله حل‌شده، ۲۲ سوال آزمون) | `PASSED` |
| تست رندر SSR نماهای React | `npm run test:ui` (`npx tsx scripts/verify_ui_render.tsx`) | **314 passed, 0 failed** (314 نمای رندرشده بدون خطا یا `NaN`) | `PASSED` |
| تست اسکیما، شناسه‌ها، KaTeX و لینک‌های محلی | `npm run test:schema` (`npx tsx scripts/verify_schema_links.ts`) | **496 passed, 0 failed** (496 assertions) | `PASSED` |
| خط کامل کنترل کیفیت (`check`) | `npm run check` | مجموع **4517 گزاره** (`394 + 3313 + 314 + 496`) موفق، **۰ خطا** | `PASSED` |
| بیلد تولیدی Vite 8 | `compile_applet` (`npm run build`) | `Build succeeded - the applet is compiled` | `PASSED` |
| تست E2E مرورگر واقعی Chromium (CDP) | `npm run test:e2e` (`node scripts/verify_browser_e2e.mjs`) | **43 passed, 0 failed**؛ **۰** خطای کنسول، **۰** هشدار کنسول، **۰** استثنای Runtime | `PASSED` |

---

## ۲. پوشش تست‌های تحلیلی، رگرسیون و بنچمارک (`scripts/verify_calculators.ts` — ۳۹۴ گزاره)

1. **۱۵ ماشین‌حساب مهندسی (`src/lib/mechanics_calculators.ts`) و موتور تنش–کرنش:** تست `NaN`/`Infinity`، حالت مقید حرارتی، مقطع نامتقارن `T` و مثلث، برش خودکار، شیب نقطه عطف تیر دوسرگیردار، لوله سرباز و لامه، فون‌میسز نقطه‌به‌نقطه و پارابولای جانسون.
2. **تحلیل قاب دوبعدی مرتبه اول و مرتبه دوم $P\text{-}\Delta$ (`src/lib/frame2d_engine.ts`):**
   - **تکیه‌گاه فنری کشسان (`A11.1`):** تیر طره با فنر انتهایی $k_y=500\text{ kN/m}$ تحت بار $20\text{ kN}$ و تطابق خیز، واکنش فنر و مانده تعادل $< 10^{-6}$.
   - **نشست تکیه‌گاهی (`A11.2`):** تیر طره گیردار-غلتکی تحت نشست $-10\text{ mm}$ ($R_{By}=-4.8\text{ kN}$, $M_A=24\text{ kN}\cdot\text{m}$) و تایید صفر بودن لنگر داخلی در نشست سازه معین صلب‌حرکت.
   - **بار حرارتی اعضا (`A11.3`):** میله دوسرگیردار ($N=-600\text{ kN}$)، میله آزاد ($\Delta L=2.4\text{ mm}$)، تیر دوسرساده تحت گرادیان حرارتی (خیز رو به بالای $7.2\text{ mm}$ با لنگر صفر) و تیر دوسرگیردار ($M=32\text{ kN}\cdot\text{m}$ با خیز صفر).
   - **بنچمارک تحلیلی تیموشنکو $P\text{-}\Delta$ (`A11.4`):** ستون طره تحت $P=0.4 P_{\text{cr}}$ و نیروی جانبی $H=10\text{ kN}$ با خطای زیر `0.5%` نسبت به حل دقیق $\frac{HL^3}{3EI}\frac{3(\tan u - u)}{u^3}$ و لنگر پایه $HL+P\Delta$؛ به‌علاوه تایید رد دقیق بار فوق‌بحرانی $P > P_{\text{cr}}$ از طریق بررسی مثبت‌معین‌بودن $LDL^T$.
3. **گزارش محاسباتی (`src/lib/frame2d_report.ts`):** بررسی فرار ایمن تگ‌های `<script>` در خروجی HTML، حضور شاخص‌های $P\text{-}\Delta$ و مانده‌های تعادل، و رندر RTL فارسی و تذکر غیرآیین‌نامه‌ای در Markdown و HTML.

---

## ۳. پوشش تست اسکیما و یکپارچگی لینک‌ها (`scripts/verify_schema_links.ts` — ۴۹۶ گزاره)

- یکتابودن شناسه‌ها در `mecmovies.json` (۱۶ فصل و ۱۶۴ ماژول)، `SOLVED_PROBLEMS_BANK` (۳۴ مسئله)، `GRADED_EXAM_BANK` (۲۲ سوال)، `FRAME_2D_PRESETS`، `SECTION_PROFILES`، `BEAM_48_CATALOG`، `ADVANCED_TOPICS`، و جداول پیوست A–E.
- اعتبارسنجی رندر سخت‌گیرانه KaTeX (`throwOnError: true, trust: false`) روی تمامی فرمول‌های بانک آزمون، مباحث پیشرفته و پیوست E.
- بررسی وجود و سلامت هر ۵ صفحه `/public/assignments/*.html` (نبود رفرنس شکسته `../css/bootstrap` یا `../js/mathjax`، ریدایرکت معتبر `#assignments`/`#solved`، و کنترل فراداده‌های `index.html`).

---

## ۴. پوشش تست E2E مرورگر واقعی (`scripts/verify_browser_e2e.mjs` — ۴۳ بررسی)

- پراب‌های سرور (`/healthz`, `/readyz`), هدرهای امنیتی و ۵ صفحه `/assignments/*.html`.
- تعویض زبان (`English -> فارسی -> FA+EN`)، تم شب/روز، **بستن مودال جستجو با کلید `Escape`**، جستجوی `M12.10`، لینک عمیق `#player/...`، Reload کامل، بازگشت تاریخچه `window.history.back()`، و بازیابی `localStorage` خراب در `#saved`.
- بررسی پاک‌کردن ورودی عددی بدون نشت `NaN`، نبود برچسب‌های گمراه‌کننده `OK`/`OVER`، **تعویض حالت $P\text{-}\Delta$ و نمایش دکمه `گزارش محاسباتی` / `Calc Report` در `Frame2DAnalyzer`**، برچسب دسترس‌پذیری دکمه‌های هدر، تست استودیو سه‌بعدی در فاز شکست (`0.78`) و **ممیزی نبود سرریز افقی (`scrollWidth - innerWidth <= 1px`) در ۵ ابعاد نمایشگر (`360x780`, `390x844`, `768x1024`, `1024x768`, `1280x820`) روی `#home` و `#calculators`**.
- **کنسول مرورگر در کل اجرا:** `0` runtime exception، `0` console error، `0` console warning.

---

## ۵. اندازه‌گیری باندل تولیدی (`dist/assets`)

- **چانک اصلی برنامه (`index-*.js`):** `1.4M` (به همراه `vendor-three` `1.5M`، `vendor-katex` `488K`, `vendor-motion` `327K`, `vendor-icons` `52K` و چانک‌های تنبل صفحات از جمله `Frame2DAnalyzer` `427K`، `NativeModulePlayer` `414K`، `AdvancedTopicsView` `220K`، `NativeAssignmentsView` `179K`، `Mechanics3DViewer` `153K`، `EngineeringCalculatorsView` `121K`، `AppendicesReference` `120K`، `TopicAnimationPlayer` `82K`، `StructuralAnimationStudio` `76K`، `MechanicsIntroView` `52K`).

---

## ۶. موارد تاییدنشده و محدودیت‌ها (`NEEDS MANUAL QA`)

1. اجرای اسکن خودکار دسترس‌پذیری **`axe-core`** و ممیزی کامل ترتیب Tab / Focus-Trap در مودال‌ها.
2. تست تعاملی کشیدن با ماوس روی دستگیره‌های بار گسترده در `Frame2DAnalyzer` و تعامل لمسی واقعی در مانیتورها/تبلت‌ها.
3. **محدودیت مهندسی:** تمامی محاسبات و شبیه‌سازها برای **آموزش تحلیل الاستیک (مرتبه اول و مرتبه دوم خطی‌شده $P\text{-}\Delta$)** هستند و جایگزین محاسبات طراحی اجرایی یا کنترل آیین‌نامه‌ای (ACI 318 / AISC 360 / Eurocode / مقررات ملی ساختمان) نیستند.
