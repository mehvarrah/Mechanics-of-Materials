# IMPLEMENTATION_STATUS — وضعیت واقعی پیاده‌سازی قابلیت‌ها

**تاریخ به‌روزرسانی:** 2026-12-01  
این سند وضعیت واقعی تمام بخش‌های دانشگاه دیجیتال مهندسی عمران و MecMovies 4.0 را بدون اغراق و بر اساس کد منبع و خروجی ابزارهای تاییدشده طبقه‌بندی می‌کند.

### کلید دسته‌بندی وضعیت‌ها
- `SOURCE VERIFIED`: فهرست و ساختار با مرجع اصلی MecMovies تطبیق داده شده است.
- `EQUATIONS VERIFIED`: فرمول‌ها و روابط ریاضی در سورس کد و KaTeX با مراجع استاندارد مهندسی هم‌راستا هستند.
- `CALCULATION TESTED`: خروجی عددی از طریق اسکریپت‌های تحلیلی مستقل (`scripts/verify_calculators.ts` و `scripts/verify_all_16_chapters.ts` — مجموعاً **۳۴۵۹ تست**) با تست‌های مرزی آزمایش و پاس شده است.
- `SIMULATION VERIFIED`: رفتار فیزیکی شبیه‌ساز با قوانین مکانیسم تطبیق داده‌شده است.
- `UI TESTED`: کامپایل React/TypeScript (`tsc --noEmit` + `vite build`)، رندر DOM/SSR تمام ۲۶۷ نما (`scripts/verify_ui_render.tsx`: `267 passed, 0 failed`) و پاسخ زنده HTTP سرور تایید شده؛ صرفاً کلیک تعاملی مرورگر Chromium (Playwright) در این کانتینر به‌دلیل نبود مرورگر نصب‌نشده است (`NEEDS VERIFICATION`).

---

## ۱. زیرساخت و هسته اصلی MecMovies

| بخش / قابلیت | وضعیت واقعی | جزئیات دقیق فنی |
|---|---|---|
| فهرست ۱۵ فصل اصلی + پیوست‌های مرجع (`mecmovies.json`) | `SOURCE VERIFIED` | ۱۶۴ ماژول در ۱۵ فصل + گروه پیوست (`ch16`)؛ رفع نقص لینک تکراری `ch12/m12_14` نسخه CloudFront. |
| پشتیبانی دوزبانه (فارسی، انگلیسی، دوزبانه همزمان + RTL/LTR + تم روشن/تیره) | `UI TESTED` | ۱۰۰٪ ماژول‌ها در `translations_fa.ts` ترجمه شده‌اند؛ سوئیچ دوزبانه کلید `mec_lang` و رندر KaTeX در کل بخش‌ها. |
| بخش ۰: مقدمه «مقاومت مصالح چیست؟» (`MechanicsIntroView.tsx`) | `SOURCE VERIFIED` / `UI TESTED` | شامل آزمایشگاه مقایسه صلب در برابر تغییرشکل‌پذیر، سه‌گانه طراحی (استحکام، سختی، پایداری) و نقشه یادگیری. |
| موتور گرافیکی دوبعدی SVG (`EngineeringDiagram.tsx`) | `EQUATIONS VERIFIED` | ۶۵ زیرطراحی (`DiagramSubVariant`) برای نمایش مقاطع، بردارهای نیرو، تنش و منحنی‌های برش/لنگر/خیز. |
| موتور شبیه‌سازی سه‌بعدی Three.js (`Mechanics3DViewer.tsx`) | `SIMULATION VERIFIED` | ۱۴ صحنه سه‌بعدی قابل چرخش و زوم با نمایشگر تنش رنگی و حالت تغییرشکل‌یافته. |
| موتور حل تمرین و چک‌پوینت بومی (`NativeModulePlayer.tsx`) | `EQUATIONS VERIFIED` | ۱۶۴ ماژول دارای اسلایدهای تئوری، اسلایدر پارامترهای زنده Try One، چک‌پوینت چهارگزینه‌ای و ۱۰ بازی مهندسی. |
| سناریوهای انیمیشنی اختصاصی ۶ و ۷ اسلایدی (`lesson_storyboards.ts`) | `SIMULATION VERIFIED` | تمامی ۱۶۴ ماژول دارای استوری‌بورد **۶ تا ۷ اسلایدی غیرتکراری** همراه با صحنه‌های `fbd_forces`, `stress_profile`, `elastic_unload` و `live_lab` هستند. |

---

## ۲. آزمایشگاه عمیق نمودار تنش–کرنش (`StressStrainLab.tsx` + `stress_strain_engine.ts`)

| قابلیت | وضعیت واقعی | جزئیات فنی |
|---|---|---|
| موتور فیزیکی پیوسته تنش–کرنش برای ۸ ماده مرجع | `CALCULATION TESTED` | فولاد نرم ASTM A36، فولاد زیر صفر −40°C (گذار DBTT)، فولاد آلیاژی ۴۱۴۰، آلومینیوم 6061-T6، مس آنیل‌شده، چدن خاکستری ترد، کامپوزیت الیاف کربن (CFRP 0°) و پلیمر نیمه‌بلوری (کشش سرد HDPE). |
| همگام‌سازی کامل نمونه کششی ASTM با نمودار $\sigma\text{–}\varepsilon$ | `SIMULATION VERIFIED` | ازدیاد طول زنده ($L_0 + \Delta L$)، خطوط گیج کشش‌سنج، انقباض عرضی پواسون، گلویی‌شدن موضعی (Necking) و شکست ۴۵ درجه فنجان-مخروط در برابر شکست تخت ترد. |
| نمایش تنش مهندسی در برابر تنش و کرنش حقیقی ($\sigma_t, \varepsilon_t$) | `CALCULATION TESTED` | محاسبه $\varepsilon_t = \ln(1+\varepsilon)$ و $\sigma_t = \sigma(1+\varepsilon)$ پیش از گلویی‌شدن و رشد یکنواخت تنش حقیقی پس از UTS. |
| بزرگ‌نمایی ناحیه الاستیک و روش آفست ۰.۲٪ | `SIMULATION VERIFIED` | برش زوم روی ابتدای نمودار با رسم خط موازی شیب $E$ از $\varepsilon = 0.002$ برای یافتن $\sigma_{Y,0.2\%}$. |
| شبیه‌ساز باربرداری و بازگشت الاستیک / کرنش ماندگار پلاستیک | `CALCULATION TESTED` | اعمال مسیر خطی با شیب $E$ رو به پایین از نقطه بارگذاری برای تفکیک $\varepsilon_e$ و $\varepsilon_p$. |
| انتگرال‌گیری مدول تاب‌آوری ($u_r$) و مدول چقرمگی ($u_T$) | `CALCULATION TESTED` | مطابقت دقیق $u_r = \sigma_{\text{PL}}^2/(2E)$ و انتگرال ذوزنقه‌ای ۴۰۰-مرحله‌ای برای $u_T$ در `verify_calculators.ts`. |

---

## ۳. پیوست‌های کامل مهندسی (`AppendicesReference.tsx` + `appendices_data.ts`)

| پیوست | وضعیت واقعی | جزئیات فنی |
|---|---|---|
| **Appendix A:** مشخصات هندسی سطح، مراکز سطح، ممان اینرسی و سازنده مقطع مرکب | `EQUATIONS VERIFIED` | جداول کامل اشکال پایه + ابزار تعاملی ساخت مقاطع مستطیلی مرکب و محاسبه زنده $\bar{y}, I_x, Q$. |
| **Appendix B:** مشخصات هندسی مقاطع فولادی استاندارد (W, S, C, L) | `EQUATIONS VERIFIED` | جدول SI پروفیل‌های نوردشده همراه با فیلتر سری پروفیل و نمایش $A, d, b_f, t_f, t_w, I_x, S_x, r_x, I_y$. |
| **Appendix C:** شیب و خیز تیرها (Beam Slopes & Deflections) | `EQUATIONS VERIFIED` | مرجع ۸ حالت استاندارد تیرهای ساده و گیردار با روابط KaTeX شیب و خیز بیشینه. |
| **Appendix D:** خواص مکانیکی متوسط مواد مهندسی منتخب | `EQUATIONS VERIFIED` | ۱۱ ماده مهندسی شامل $E, G, \nu, \sigma_Y, \sigma_U, \alpha, \rho$ با رتبه‌بندی الاستیک و شکل‌پذیری. |
| **Appendix E:** خلاصه معادلات بنیادی مکانیک مصالح | `EQUATIONS VERIFIED` | ۴ گروه فرمول مرجع KaTeX از تنش محوری، پیچش و خمش تا مخازن، کمانش اویلر و خواص سطح/خیز تیرها. |

---

## ۴. مجموعه ۱۵ ماشین‌حساب مهندسی (`mechanics_calculators.ts` + `EngineeringCalculatorsView.tsx`)

تمامی ۱۵ ماشین‌حساب زیر با **۱۴۶ تست تحلیلی مستقل (`scripts/verify_calculators.ts`)** بررسی شده و هر ۱۵ ابزار به **شماتیک ۲D هم‌زمان با پارامترهای ورودی (`EngineeringDiagram`)** و **حل تشریحی KaTeX** مجهز هستند:

| # | ماشین‌حساب | وضعیت واقعی | نکات کنترل فیزیکی و خطا |
|---|---|---|---|
| 1 | تنش محوری (`calcAxialStress`) | `CALCULATION TESTED` | کنترل $A>0, t>0, A_{\text{net}}>0$؛ هشدار ضریب تمرکز تنش $K_t$. |
| 2 | کرنش نرمال و برشی (`calcStrain`) | `CALCULATION TESTED` | کنترل $L_0>0, h>0, 0 \le \nu < 0.5$؛ هشدار کرنش‌های بزرگ بالای ۲٪. |
| 3 | تغییرشکل محوری و حرارتی (`calcAxialDeformation`) | `CALCULATION TESTED` | برهم‌نهی دوقطعه + انبساط حرارتی $\alpha\Delta T L$. |
| 4 | زاویه پیچش شفت (`calcTorsionAngle`) | `CALCULATION TESTED` | کنترل $0 \le d_i < d_o$ و اعتبارسنجی شفت دایره‌ای الاستیک. |
| 5 | تنش برشی پیچشی و تبدیل توان (`calcTorsionShear`) | `CALCULATION TESTED` | دو مد ورودی (گشتاور $T$ یا توان $P$ و rpm) + کنترل $\rho \in [r_i, r_o]$. |
| 6 | ممان اینرسی مقطع (`calcSectionInertia`) | `CALCULATION TESTED` | ۷ مقطع (مستطیل، قوطی، دایره، لوله، مثلث، سپری T، تیرآهن I) با $I_x, I_y, S_x, r_x, \bar{y}$. |
| 7 | تنش خمشی (`calcBendingStress`) | `CALCULATION TESTED` | کنترل $|y| \le c$ و قرارداد علامت صریح $\sigma = -My/I$. |
| 8 | تنش برشی عرضی (`calcTransverseShear`) | `CALCULATION TESTED` | شار برشی $q = VQ/I$ و تنش ژورافسکی $\tau = VQ/(It)$. |
| 9 | واکنش تکیه‌گاه و $V_{\max}/M_{\max}$ (`calcBeamReactions`) | `CALCULATION TESTED` | تیر ساده، طره‌ای و طره‌دار (Overhang) با بار متمرکز و گسترده. |
| 10 | خیز تیرها (`calcBeamDeflection`) | `CALCULATION TESTED` | ۵ حالت مرزی با محاسبه نسبت $L/v$ و هشدار بهره‌برداری $L/240$. |
| 11 | تبدیل تنش و دایره مور (`calcStressTransformation`) | `CALCULATION TESTED` | $\sigma_{x'}, \sigma_{y'}, \tau_{x'y'}, \sigma_{1,2}, \theta_p, \tau_{\max,\text{abs}}$؛ آزمون بقایای تریس و شعاع دایره مور. |
| 12 | مخازن جدار نازک (`calcPressureVessel`) | `CALCULATION TESTED` | استوانه‌ای، کروی، درز جوش مورب + هشدار خودکار اگر $r/t < 10$. |
| 13 | بارگذاری ترکیبی شفت (`calcCombinedLoading`) | `CALCULATION TESTED` | ترکیب $N, M, T, V$ در دو نقطه بحرانی $K_1$ (تار خارجی) و $K_2$ (محور خنثی) + فون‌میسز. |
| 14 | ضریب اطمینان و طراحی سطح مقطع (`calcFactorOfSafety`) | `CALCULATION TESTED` | محاسبه $\sigma_{\text{allow}}, A_{\text{req}}, d_{\text{req}}$ و هشدار ناایمن‌بودن مقطع موجود. |
| 15 | کمانش ستون اویلر (`calcColumnBuckling`) | `CALCULATION TESTED` | $P_{\text{cr}}, \sigma_{\text{cr}}, KL/r, C_c$ همراه با هشدار عبور به ناحیه کمانش غیرالاستیک ($\sigma_{\text{cr}} > \sigma_Y$). |

---

## ۵. مباحث پیشرفته (`AdvancedTopicsView.tsx` — بخش مستقل `#advanced`)

| قابلیت | وضعیت واقعی | جزئیات فنی |
|---|---|---|
| ۱۲ مبحث تکمیلی مستقل از ۱۵ فصل اصلی | `EQUATIONS VERIFIED` / `UI TESTED` | شامل کمانش اویلر، روش‌های انرژی، قضیه دوم کاستیلیانو، تمرکز تنش $K_t$، خستگی $S\\text{–}N$، مکانیک شکست $K_I$، معیارهای تسلیم، کامپوزیت‌ها، مرکز برش، مبانی FEM 1D، خمش نامتقارن و فرمول سکانت با عنوان‌های KaTeX (`RichMathText`). |
| ۱۲/۱۲ اکتشافگر زنده SVG + شبیه‌ساز سه‌بعدی `Advanced3DViewer.tsx` | `SIMULATION VERIFIED` | شبیه‌ساز سه‌بعدی تعاملی برای **کمانش ستون** و **بازشدگی ترک مد $I$** همراه با ابزارهای تعاملی کامل برای هر ۱۲ مبحث (قانون مخلوط‌های کامپوزیت، مرکز برش ناودانی، حل‌گر ۲المانه `FEM 1D`، زاویه محور خنثی در خمش نامتقارن و فرمول سکانت). |

---

## ۶. دانشکده ۲ — تحلیل سازه (`fac02` / `CE-200` · فازهای ۱ تا ۱۳)

| بخش / قابلیت | وضعیت واقعی | جزئیات دقیق فنی |
|---|---|---|
| پوشش کامل ۱۷۱ سرفصل تخصصی در ۱۵ ماژول و ۲۲ درس ۱۶بخشی (`SA-101` تا `SA-420`) | `EQUATIONS VERIFIED` / `UI TESTED` | همه ۲۲ درس دارای `academicExt`، پیش‌نیازها، مثال‌های سطح‌بندی‌شده، تمرین تعاملی مرحله‌به‌مرحله، و آزمایشگاه مجازی اختصاصی (`interactiveSandboxType`) هستند. |
| ۲۲/۲۲ آزمایشگاه مجازی تعاملی متصل به موتورهای تحلیلی واقعی (`FAC02_VIRTUAL_LABS_PLAN`) | `CALCULATION TESTED` / `SIMULATION VERIFIED` | شامل `StructuralIntroSandbox`، `DeterminateStructuresLab`، `IndeterminateStructuresLab`، `EnergyMethodsLab`، `MatrixStiffnessLab`، `MovingLoadSpecialLab`، `StabilityNonlinearLab`، `DynamicsSeismicLab`، `FemSoftwareLab` و **آزمایشگاه ۲۲ (`CapstoneProjectsLab`)**. |
| پروژه جامع فاز ۱۲ (`SA-420` · مباحث ۱۶۱ تا ۱۷۱) و موتور ممیزی چندروشی (`capstone_structural_engine.ts`) | `CALCULATION TESTED` / `UI TESTED` | راستی‌آزمایی زنده بین روش دستی و ماتریسی در ۴ مسئله معیار (تیر ممتد با نشست، خرپای پل پرات، قاب P-Delta و ساختمان ۳طبقه لرزه‌ای)، استودیوی ۱۱ پروژه جامع و تولیدکننده گزارش ممیزی Markdown با چک‌لیست ۸مرحله‌ای QA. |
| آزمون‌های رگرسیون و کنترل یکپارچگی فاز ۱۳ (`verify_calculators.ts`, `verify_ui_render.tsx`, `verify_schema_links.ts`) | `CALCULATION TESTED` / `UI TESTED` | پوشش تست تحلیلی برای تمامی ۸ موتور تحلیل سازه (`frame2d`, `structural_analysis_calculator`, `determinate`, `indeterminate`, `energy`, `matrix_stiffness`, `influence_special`, `stability_nonlinear`, `dynamics_seismic`, `fem_mesh`, `capstone_structural`)، رندر SSR سه‌زبانه و کنترل صفر-شکاف ۱۷۱ سرفصل. |
