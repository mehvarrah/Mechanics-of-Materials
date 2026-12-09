/**
 * Faculty 10 (fac10 / CE-950) — 100% Offline, Zero-API Document-Grounded Smart Assistant
 *
 * Runs strictly in-browser with zero external API keys, zero network calls, and zero extra dependencies.
 * Indexes verified Faculty 10 lessons, official regulatory sources, SM-2 recall rules,
 * workshops, and capstones; enforces version-locking guardrails; and provides deterministic engineering checks.
 */

import type { StandardUniversityLesson } from '../data/university_lessons_types';
import {
  FAC10_CAREER_ROLES,
  FAC10_MODULES,
  FAC10_VERIFIED_SOURCES,
  FAC10_WORKSHOPS,
} from '../data/fac10_core_curriculum';
import { FAC10_RECALL_CARDS } from '../data/fac10_skills_data';
import { FAC10_PORTFOLIO_CAPSTONES } from '../data/fac10_portfolio_projects';
import type { ConstructionModeId } from './construction_calculator';
import type { Fac10DashboardSnapshot } from './fac10_progress';
import type { Fac10LearningSnapshot } from './fac10_learning_engine';

export type AssistantCitationType = 'lesson' | 'source' | 'recall' | 'workshop' | 'capstone';

export interface AssistantCitation {
  id: string;
  type: AssistantCitationType;
  code: string;
  titleFa: string;
  titleEn: string;
  snippetFa: string;
  snippetEn: string;
  score: number;
  lessonId?: string;
  workshopId?: string;
  calculatorMode?: ConstructionModeId;
  officialUrl?: string;
}

export interface OfflineAssistantAnswer {
  query: string;
  mode: 'guardrail' | 'rag' | 'advisor';
  headlineFa: string;
  headlineEn: string;
  answerFa: string;
  answerEn: string;
  bulletPointsFa: string[];
  bulletPointsEn: string[];
  trapAlertFa?: string;
  trapAlertEn?: string;
  personalizedTipFa: string;
  personalizedTipEn: string;
  recommendedCalculatorMode?: ConstructionModeId;
  citations: AssistantCitation[];
  searchedCorpusCount: number;
}

const PERSIAN_DIGIT_MAP: Record<string, string> = {
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

export function normalizeEngineeringText(raw: string): string {
  return raw
    .replace(/[۰-۹٠-٩]/g, (ch) => PERSIAN_DIGIT_MAP[ch] ?? ch)
    .replace(/[ي]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .replace(/[ة]/g, 'ه')
    .replace(/[أإآ]/g, 'ا')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/\u200C/g, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF./_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const DOMAIN_SYNONYM_GROUPS: string[][] = [
  ['فهرست بها', 'فهارس', 'price list', 'boq', '1404', '1405', '742948', 'ابنیه', 'مقدمه'],
  ['تعدیل', 'شاخص', 'escalation', '101/173073', '173073', 'مشمول', 'مابه التفاوت', '1405'],
  ['تجزیه بها', 'انالیز', 'بالاسری', 'unit rate', 'overhead', '96/1232579', '1232579', '1.30', '1.17', 'ستاره دار'],
  ['صورت وضعیت', 'رسیدگی', 'مصالح پای کار', 'حسن انجام کار', 'billing', 'ipc', 'کسورات', 'پیش پرداخت', 'قطعی'],
  ['4311', 'epc', '5490', '1403/370309', '370309', 'fidic', 'پیمان', 'قرارداد', 'مناقصه', 'دوپاکتی'],
  ['تاخیر', 'ادعا', 'تمدید مدت', 'eot', 'scl', 'claim', 'concurrent', 'هم زمان', 'ماده 30', 'ماده 29'],
  ['متره', 'ریزمتره', 'میلگرد', 'ارماتور', 'لیست وفر', 'bbs', 'qto', '162.2', 'قالب', 'بتن', 'پرت', 'خاکی', 'bcm', 'lcm'],
  ['evm', 'ارزش کسب شده', 'cpi', 'spi', 'eac', 'tcpi', 'cpm', 'pert', 'مسیر بحرانی', 'شناوری', 'منحنی s', 'کنترل پروژه'],
  ['نشریه 55', 'تجدیدنظر سوم', '1403/569450', '569450', '1383', 'روش اجرا', 'نقاط توقف', 'itp', 'ncr', 'بتن ریزی'],
  ['مبحث 12', 'ایمنی', 'hse', 'trir', 'osha', 'ویرایش پنجم', '1392', 'گودبرداری', 'کد 12', 'حفاظت'],
  ['bim', '4d', '5d', 'iso 19650', 'cde', 'lod', 'ifc', 'clash', 'تداخل', 'bonsai', 'ifcopenshell', 'آشتی'],
  ['ریسک', 'iso 31000', 'مونت کارلو', 'lcca', 'مهندسی ارزش', 'nrm 3', 'چرخه عمر', 'aci 214', 'مقاومت هدف'],
  ['مسیر شغلی', 'پورتفولیو', 'portfolio', 'مطالعه بعدی', 'پیشرفت', 'کارگاه', 'sm2', 'مرور', 'شغل'],
];

function expandQueryTokens(normalizedQuery: string): string[] {
  const baseWords = normalizedQuery.split(' ').filter((w) => w.length >= 2);
  const tokenSet = new Set<string>(baseWords);

  for (const group of DOMAIN_SYNONYM_GROUPS) {
    const matched = group.some((kw) => normalizedQuery.includes(normalizeEngineeringText(kw)));
    if (matched) {
      for (const kw of group) {
        const nk = normalizeEngineeringText(kw);
        tokenSet.add(nk);
        for (const sub of nk.split(' ')) {
          if (sub.length >= 2) tokenSet.add(sub);
        }
      }
    }
  }
  return Array.from(tokenSet);
}

interface GuardrailRule {
  id: string;
  test: (nq: string) => boolean;
  headlineFa: string;
  headlineEn: string;
  answerFa: string;
  answerEn: string;
  bulletPointsFa: string[];
  bulletPointsEn: string[];
  trapAlertFa: string;
  trapAlertEn: string;
  recommendedCalculatorMode?: ConstructionModeId;
  preferSourceIds?: string[];
  preferLessonIds?: string[];
  preferWorkshopIds?: string[];
}

const VERIFIED_GUARDRAILS: GuardrailRule[] = [
  {
    id: 'gr_1405_pricelist',
    test: (nq) =>
      (nq.includes('1405') || nq.includes('فهرست') || nq.includes('ابنیه')) &&
      (nq.includes('1405') || nq.includes('جدید') || nq.includes('مبنا') || nq.includes('نسخه')),
    headlineFa: 'مرزبندی دقیق فهرست‌بهای ۱۴۰۴ در برابر ادعای نسخه ۱۴۰۵',
    headlineEn: 'Strict Version Lock: Verified 1404 Price Lists vs. Delayed 1405 Edition',
    answerFa:
      'بر اساس اسناد رسمی راستی‌آزمایی‌شده در دانشکده، آخرین نسخه کامل و ابلاغی فهارس بهای واحد پایه ایران نسخه سال ۱۴۰۴ (ابلاغ ۱۴۰۳/۱۲/۲۹، ابنیه شماره ۱۴۰۳/۷۴۲۹۴۸ و ۷ رشته همراه) است. ابلاغ کامل فهارس ۱۴۰۵ با تأخیر همراه بوده و دستیار آفلاین هیچ شماره بخشنامه یا بهای واحد فرضی به نام «فهرست ۱۴۰۵» جعل نمی‌کند.',
    answerEn:
      'Within the verified offline registry, the latest complete authoritative base unit price lists are the 1404 SH editions (issued 1403/12/29; Building 1403/742948 plus 7 sibling trades). Because full 1405 issuance experienced approval delay, this assistant never invents unverified 1405 circular numbers or unit rates.',
    bulletPointsFa: [
      'کدهای معتبر فعلی ۱۴۰۴: ابنیه ۱۴۰۳/۷۴۲۹۴۸، راه ۷۴۴۴۶۱، مکانیک ۷۴۳۵۹۳، برق ۷۴۳۷۱۶، خطوط آب ۷۴۴۰۷۰، توزیع ۷۴۳۲۴۴، فاضلاب ۷۴۴۱۵۰، آبیاری ۷۴۳۱۶۹.',
      'همواره سال مبنای پیمان (۱۴۰۴ یا نسخه مندرج در موافقت‌نامه) را روی هدر برگه برآورد قفل کنید و از ترکیب ردیف‌های دو سال مختلف پرهیز نمایید.',
      'برای استعلام آخرین ابلاغ‌های بعدی پس از تاریخ بازبینی، صرفاً به درگاه رسمی nezamfanni.ir مراجعه شود.',
    ],
    bulletPointsEn: [
      'Verified 1404 circulars: Building 1403/742948, Highway 744461, Mechanical 743593, Electrical 743716, Water/Sewer/Irrigation 744070–743169.',
      'Always lock the contract base year in worksheet headers; never mix item codes across editions.',
      'Confirm any subsequent PBO updates directly on nezamfanni.ir.',
    ],
    trapAlertFa:
      'دام رایج: استفاده از نرخ‌های حافظه شخصی یا سایت‌های غیررسمی به نام فهرست ۱۴۰۵ بدون قید شماره ابلاغ معتبر در صورت‌وضعیت و برآورد.',
    trapAlertEn:
      'Common Trap: Applying informal rates labeled "1405" without a verified PBO circular reference.',
    recommendedCalculatorMode: 'takeoff_concrete',
    preferSourceIds: ['src_ir_fh_abnieh_1404'],
    preferLessonIds: ['f10_pricelist_1404', 'f10_pricelist_core'],
    preferWorkshopIds: ['ws_02_estimate'],
  },
  {
    id: 'gr_escalation_101',
    test: (nq) =>
      nq.includes('تعدیل') ||
      nq.includes('173073') ||
      nq.includes('101/173073') ||
      nq.includes('مهر 1405') ||
      nq.includes('escalation'),
    headlineFa: 'اصول تعدیل آحاد بها (سند پایه ۱۰۱/۱۷۳۰۷۳) و شفافیت الحاقیه‌ها',
    headlineEn: 'Contract Price Escalation (Base 101/173073) & Addendum Transparency',
    answerFa:
      'تعدیل آحاد بهای پیمان‌های فهرست‌بهایی بر پایه دستورالعمل ۱۰۱/۱۷۳۰۷۳ (مورخ ۱۳۸۲/۰۹/۱۵) و شاخص‌های فصلی ابلاغی سازمان برنامه و بودجه محاسبه می‌شود. درباره تغییرات احتمالی سال ۱۴۰۵ (نظیر الحاقیه مهر ۱۴۰۵)، این دستیار بدون مشاهده متن ابلاغی رسمی هیچ شماره بخشنامه جدیدی جعل نمی‌کند و محاسبات آموزشی صرفاً با شاخص برچسب‌دار «فرضی/آموزشی» انجام می‌شود.',
    answerEn:
      'Price escalation builds on base Instruction 101/173073 (1382/09/15 SH) and quarterly PBO indices. Regarding newer addenda (such as Mehr 1405 updates), the offline assistant explicitly flags pending direct portal confirmation instead of guessing sub-circular codes.',
    bulletPointsFa: [
      'تنها کارکردهای فهرست‌بهایی مشمول (پس از کسر پیش‌پرداخت/مبالغ غیرمشمول نظیر مصالح پای‌کار یا هزینه تجهیز مقطوع در موارد تصریح‌شده) وارد فرمول شاخص دوره کارکرد بر شاخص دوره مبنا می‌شوند.',
      'شاخص دوره مبنا با تاریخ تحویل پیشنهاد قیمت یا مبنای مندرج در پیمان قفل می‌شود، نه دلخواه مجری.',
      'تأخیر غیرمجاز پیمانکار در نشریه ۴۳۱۱ و دستورالعمل تعدیل می‌تواند نرخ شاخص قابل اعمال را در سقف شاخص دوره مجاز محدود کند.',
    ],
    bulletPointsEn: [
      'Isolate escalation-eligible work sums strictly from excluded items (unqualified lump sums, specific site mobilization, or non-eligible advances).',
      'Lock the base quarter index strictly to tender submission / contract agreement rules.',
      'Unexcused contractor delays cap recoverable index periods under Instruction 101/173073 & Pub. 4311.',
    ],
    trapAlertFa:
      'دام رایج: اعمال تعدیل روی اقلام غیرمشمول، قفل نکردن ضریب کاهنده (۰.۹۵ یا ضرایب قراردادی) یا اشتباه گرفتن «تعدیل» با «مابه‌التفاوت مصالح».',
    trapAlertEn:
      'Common Trap: Applying escalation to excluded line items or confusing escalation with material price-differential claims.',
    recommendedCalculatorMode: 'earned_value',
    preferSourceIds: ['src_ir_adjustment_101'],
    preferLessonIds: ['f10_escalation_core', 'f10_escalation_worksheet'],
    preferWorkshopIds: ['ws_04_escalation'],
  },
  {
    id: 'gr_overhead_96',
    test: (nq) =>
      nq.includes('بالاسری') ||
      nq.includes('تجزیه بها') ||
      nq.includes('1232579') ||
      nq.includes('96/1232579') ||
      nq.includes('سقف تخفیف') ||
      nq.includes('1.30') ||
      nq.includes('1.17'),
    headlineFa: 'ساختار تجزیه‌بها و سقف تخفیف ۱۰٪ بالاسری (بخشنامه ۹۶/۱۲۳۲۵۷۹)',
    headlineEn: 'Unit-Rate Breakdown & 10% Overhead Discount Cap (Circular 96/1232579)',
    answerFa:
      'مطابق بخشنامه ۹۶/۱۲۳۲۵۷۹ (مورخ ۱۳۹۶/۰۳/۳۱) و پیوست ۳ آن، آنالیز نرخ واحد در ۶ جدول استاندارد (نیروی انسانی، ماشین‌آلات، مصالح، حمل، خلاصه هزینه مستقیم و جمع کل با بالاسری) تنظیم می‌شود. ضریب بالاسری برای کارهای عمرانی دارای مناقصه ۱.۳۰ و برای پیمان‌های غیرعمرانی / ترک تشریفات معادل ۱.۴۱ است و حداکثر تخفیف مجاز بر بالاسری ۱۰٪ (کف ضریب ۱.۱۷ برای کارهای مناقصه‌ای) می‌باشد.',
    answerEn:
      'Under Circular 96/1232579 (Tables 1–6), unit-rate pricing decomposes Labor, Equipment, Material, Haul, Direct Summary, and Total with Overhead. Standard overhead coefficients are 1.30 (competitive civil tenders) and 1.41 (non-civil/direct), with a strict 10% maximum overhead discount cap (1.17 floor for 1.30).',
    bulletPointsFa: [
      'کف مجاز ضریب بالاسری کارهای عمرانی مناقصه‌ای: 1.30 × (1 - 0.10) = 1.17.',
      'کف مجاز ضریب بالاسری کارهای ۱.۴۱: 1.41 × (1 - 0.10) = 1.269.',
      'اقلام ستاره‌دار (غیرفهرست‌بهایی) علاوه بر جداول ۱ تا ۶ نیازمند توجیه فنی–اقتصادی و تصویب کارفرما پیش از اجرا هستند.',
    ],
    bulletPointsEn: [
      'Competitive civil tender overhead floor: 1.30 × 0.90 = 1.17.',
      'Non-civil / 1.41 overhead floor: 1.41 × 0.90 = 1.269.',
      'Starred (non-schedule) items require traceable Tables 1–6 analysis + employer technical sign-off.',
    ],
    trapAlertFa:
      'دام رایج: ارائه تخفیف بالاسری پایین‌تر از کف ۱.۱۷ در پاکت مناقصه که می‌تواند به رد یا غیرقابل‌قبول شدن آنالیز قیمت منجر شود.',
    trapAlertEn:
      'Common Trap: Bidding an overhead factor below 1.17 violates Circular 96/1232579 tender compliance rules.',
    recommendedCalculatorMode: 'equipment_prod',
    preferSourceIds: ['src_ir_unit_rate_96'],
    preferLessonIds: ['f10_unit_rate', 'f10_overhead_risk'],
    preferWorkshopIds: ['ws_03_unit_rate', 'ws_07_tender'],
  },
  {
    id: 'gr_pub55_code12',
    test: (nq) =>
      nq.includes('نشریه 55') ||
      nq.includes('569450') ||
      nq.includes('مبحث 12') ||
      nq.includes('1383') ||
      nq.includes('1392') ||
      nq.includes('ویرایش پنجم') ||
      nq.includes('تجدیدنظر سوم'),
    headlineFa: 'نسخه‌های جایگزین فعال: نشریه ۵۵ تجدیدنظر سوم و مبحث ۱۲ ویرایش پنجم',
    headlineEn: 'Active Superseded Check: Pub. 55 Rev. 3 (1403) & Code 12 Rev. 5 (1403)',
    answerFa:
      'هر دو سند کلیدی اجرا و ایمنی در سال ۱۴۰۳ بروزرسانی شده‌اند: مشخصات فنی عمومی کارهای ساختمانی اکنون تابع «نشریه ۵۵ تجدیدنظر سوم» (بخشنامه ۱۴۰۳/۵۶۹۴۵۰، اجرای لازم از ۱۴۰۴/۰۴/۰۱) است و نسخه قدیمی ۱۳۸۳ برای کارهای جدید منسوخ شده؛ همچنین ایمنی کارگاه تابع «مبحث دوازدهم مقررات ملی ساختمان ویرایش پنجم» (مصوب آذر ۱۴۰۳) جایگزین ویرایش ۱۳۹۲ است.',
    answerEn:
      'Both core technical/safety standards were updated in 1403 SH: General Building Specifications follow Publication 55 Rev. 3 (Circular 1403/569450, superseding 1383 Rev. 2), and Construction Safety follows National Building Code 12 Rev. 5 (Dec 2024 / Azar 1403, superseding 1392).',
    bulletPointsFa: [
      'نشریه ۵۵ ویرایش ۳ شامل ۱۰ جلد تخصصی (از عملیات خاکی و بتن تا معماری، تاسیسات و مستندسازی چون‌ساخت) است.',
      'مبحث ۱۲ ویرایش ۵ الزامات به‌روز حفاظت لبه‌ها، گودبرداری، داربست، برق کارگاهی، حریق و ماشین‌آلات را تعیین می‌کند.',
      'پایش ایمنی با شاخص‌های جهانی OSHA (TRIR و LTIFR بر مبنای ۲۰۰٬۰۰۰ و ۱٬۰۰۰٬۰۰۰ نفر-ساعت) در کارگاه ۹ تمرین می‌شود.',
    ],
    bulletPointsEn: [
      'Pub. 55 Rev. 3 comprises 10 updated volumes including field QC hold points & as-built handover rules.',
      'Code 12 Rev. 5 tightens excavation setbacks, edge guardrails, scaffolding, temporary power & crane zones.',
      'Pair regulatory compliance with OSHA TRIR (200k-hr base) & LTIFR (1M-hr base) in Workshop 9.',
    ],
    trapAlertFa:
      'دام رایج: استناد به شماره بندهای نسخه ۱۳۸۳ نشریه ۵۵ یا ویرایش ۱۳۹۲ مبحث ۱۲ در صورت‌جلسات نظارت و نقشه‌های جدید ۱۴۰۴ به بعد.',
    trapAlertEn:
      'Common Trap: Citing superseded 1383 (Pub. 55) or 1392 (Code 12) clauses on post-1404 projects.',
    recommendedCalculatorMode: 'safety_qc',
    preferSourceIds: ['src_ir_pub55_rev3'],
    preferLessonIds: ['f10_execution_methods', 'f10_hse', 'f10_qc'],
    preferWorkshopIds: ['ws_09_site'],
  },
  {
    id: 'gr_contracts_4311_epc_fidic',
    test: (nq) =>
      nq.includes('4311') ||
      nq.includes('5490') ||
      nq.includes('370309') ||
      nq.includes('fidic') ||
      nq.includes('scl') ||
      nq.includes('ماده 29') ||
      nq.includes('ماده 30') ||
      nq.includes('تاخیر') ||
      nq.includes('eot'),
    headlineFa: 'مرزهای ۴۳۱۱، همسان جدید EPC (۱۴۰۳/۳۷۰۳۰۹ جایگزین ۵۴۹۰) و FIDIC/SCL',
    headlineEn: 'Pub. 4311, Updated EPC Form (1403/370309 replacing 5490) & FIDIC/SCL Boundaries',
    answerFa:
      'در قراردادهای سه‌عاملی ایران، نشریه ۴۳۱۱ (۷۸/۰۳/۰۳ با اصلاحیه ۱۳۹۸) حاکم است که تغییر مقادیر تا ±۲۵٪ (ماده ۲۹) و علل مجاز/غیرمجاز تأخیر (ماده ۳۰) را تنظیم می‌کند. در قراردادهای طرح‌وساخت صنعتی نیز نشریه قدیمی ۵۴۹۰ با همسان جدید EPC (بخشنامه ۱۴۰۳/۳۷۰۳۰۹) جایگزین شده است. در پروژه‌های بین‌المللی FIDIC 2017/2022 رعایت دقیق مهلت اخطار (Time-Bar Clause 20) و پروتکل تاخیرات SCL ویرایش دوم الزامی است.',
    answerEn:
      'For traditional 3-party Iranian public contracts, Pub. 4311 governs ±25% quantity variations (Art. 29) and EOT events (Art. 30). For industrial design-build, legacy Pub. 5490 has been replaced by updated EPC Circular 1403/370309. Internationally, FIDIC 2017 Clause 20 time-bars and the SCL Delay Protocol (2nd Ed.) dictate concurrent delay treatment.',
    bulletPointsFa: [
      'گزارش‌های این سامانه جنبه آموزشی–مهندسی دارد و در دعاوی واقعی جایگزین بررسی حقوقی وکیل قراردادها نیست.',
      'در تحلیل هم‌زمانی تأخیر (Concurrent Delay) بر مبنای SCL، تمدید مدت (Time) بدون هزینه اضافه (Money) برای دوره هم‌پوشان اصل رایج است.',
      'ثبت وقایع هم‌زمان (Contemporaneous Records) و اخطار به‌موقع شرط حیاتی دفاع از لایحه EOT است.',
    ],
    bulletPointsEn: [
      'Educational claims guidance does not substitute formal legal counsel on live disputes.',
      'Under SCL Protocol, concurrent employer/contractor delay typically supports EOT without prolongation costs.',
      'Contemporaneous daily logs & timely notices decide claim survivability.',
    ],
    trapAlertFa:
      'دام رایج: استناد به نشریه منسوخ ۵۴۹۰ برای قراردادهای جدید EPC یا ارسال لایحه تأخیر بدون مستندات هم‌زمان و جدول Windows Analysis.',
    trapAlertEn:
      'Common Trap: Referencing obsolete Pub. 5490 for new EPC agreements or filing EOT claims without contemporaneous schedule records.',
    recommendedCalculatorMode: 'cpm_pert',
    preferSourceIds: ['src_ir_4311_epc'],
    preferLessonIds: ['f10_contracts_4311', 'f10_fidic_claims'],
    preferWorkshopIds: ['ws_08_claims', 'ws_07_tender'],
  },
  {
    id: 'gr_bim_rebar_5d',
    test: (nq) =>
      nq.includes('bim') ||
      nq.includes('5d') ||
      nq.includes('4d') ||
      nq.includes('iso 19650') ||
      nq.includes('cde') ||
      nq.includes('آشتی') ||
      (nq.includes('میلگرد') && nq.includes('وزن')),
    headlineFa: 'هماهنگی BIM (ISO 19650 CDE)، خطاهای متره خودکار 5D و فرمول وزن میلگرد',
    headlineEn: 'BIM Coordination (ISO 19650 CDE), 5D Take-Off Pitfalls & Rebar Formula',
    answerFa:
      'متره ۵بعدی BIM بدون آشتی با قواعد متره دستی (فهرست‌بهـا / NRM) خطر خطاهای سیستماتیک دارد: تلاقی هندسی تیر–ستون–دال (دوباره‌شماری حجم بتن)، کسر نشدن بازشوهای کوچک قالب‌بندی، جاافتادن اشیاء کلاس‌های عمومی (IfcBuildingElementProxy) و نبود پرت طول برش و اورلپ در مدل‌های LOD پایین. در لیست‌وفر آرماتور، جرم واحد هر متر میلگرد از فرمول دقیق d^2 / 162.2 (kg/m) به‌دست می‌آید.',
    answerEn:
      'Un-audited 5D BIM exports regularly distort quantities via slab-column-beam geometry overlaps, un-deducted formwork openings, unclassified IfcBuildingElementProxy objects, and omitted rebar lap/waste factors. Standard rebar unit mass follows w = d^2 / 162.2 kg/m.',
    bulletPointsFa: [
      'در محیط داده مشترک ISO 19650 فایل‌ها تنها پس از چک مختصات مشترک، نام‌گذاری BEP و حذف Proxyهای نامشخص از WIP به Shared و Published می‌روند.',
      'جایگزین‌های کاملاً آزاد و رایگان در برابر ابزارهای تجاری: Blender/Bonsai + IfcOpenShell + ProjectLibre.',
      'کارگاه ۱۰ (`ws_10_bim`) آشتی واقعی خروجی خام 5D با ریزمتره دستی را با خروجی CSV شبیه‌سازی می‌کند.',
    ],
    bulletPointsEn: [
      'ISO 19650 CDE gates block unaligned coordinates or Proxy leaks from reaching Shared/Published.',
      'Zero-cost FOSS BIM toolchain: Blender/Bonsai + IfcOpenShell + ProjectLibre.',
      'Practice Workshop 10 (`ws_10_bim`) to quantify and eliminate raw 5D variance.',
    ],
    trapAlertFa:
      'دام رایج: کپی مستقیم عدد خروجی جدول Schedule رویت در برآورد فهرست‌بها بدون کسر فصل مشترک‌ها و اعمال ضوابط مقدمه فصل بتن.',
    trapAlertEn:
      'Common Trap: Pasting raw Revit schedule volumes into a Price List BoQ without deducting member intersections.',
    recommendedCalculatorMode: 'takeoff_concrete',
    preferLessonIds: ['f10_bim_4d5d', 'f10_modern', 'f10_takeoff'],
    preferWorkshopIds: ['ws_10_bim', 'ws_01_qto'],
  },
];

interface CorpusDoc {
  id: string;
  type: AssistantCitationType;
  code: string;
  titleFa: string;
  titleEn: string;
  snippetFa: string;
  snippetEn: string;
  searchableNormalized: string;
  lessonId?: string;
  workshopId?: string;
  calculatorMode?: ConstructionModeId;
  officialUrl?: string;
  trapFa?: string;
  trapEn?: string;
}

function buildLocalCorpus(lessonsMap: Record<string, StandardUniversityLesson>): CorpusDoc[] {
  const docs: CorpusDoc[] = [];

  for (const mod of FAC10_MODULES) {
    const lesson = mod.existingLessonId ? lessonsMap[mod.existingLessonId] : undefined;
    const lessonText = lesson
      ? [
          lesson.titleFa,
          lesson.titleEn,
          lesson.introductionFa,
          lesson.introductionEn,
          lesson.summaryFa,
          lesson.summaryEn,
          ...lesson.conceptualExplanationFa.slice(0, 2),
          ...lesson.definitions.map((d) => `${d.termFa} ${d.termEn} ${d.defFa} ${d.defEn}`),
          ...lesson.formulas.map((f) => `${f.nameFa} ${f.nameEn} ${f.latex}`),
          ...lesson.commonMistakesFa,
          ...lesson.references,
        ].join(' ')
      : `${mod.titleFa} ${mod.titleEn} ${mod.keyRefs.join(' ')}`;

    docs.push({
      id: `mod_${mod.code}`,
      type: 'lesson',
      code: mod.code,
      titleFa: mod.titleFa,
      titleEn: mod.titleEn,
      snippetFa: lesson?.summaryFa || mod.keyRefs.join(' · '),
      snippetEn: lesson?.summaryEn || mod.keyRefs.join(' · '),
      searchableNormalized: normalizeEngineeringText(
        `${mod.code} track ${mod.trackId} ${mod.level} ${mod.keyRefs.join(' ')} ${lessonText}`
      ),
      lessonId: mod.existingLessonId,
      calculatorMode: mod.linkedConstructionMode,
      trapFa: lesson?.commonMistakesFa?.[0],
      trapEn: lesson?.commonMistakesEn?.[0],
    });
  }

  for (const src of FAC10_VERIFIED_SOURCES) {
    docs.push({
      id: src.id,
      type: 'source',
      code: src.codeOrIsbn,
      titleFa: src.titleFa,
      titleEn: src.titleEn,
      snippetFa: `${src.editionYearFa} — ${src.noteFa}`,
      snippetEn: `${src.editionYearEn} — ${src.noteEn}`,
      searchableNormalized: normalizeEngineeringText(
        `${src.codeOrIsbn} ${src.titleFa} ${src.titleEn} ${src.issuerFa} ${src.editionYearFa} ${src.noteFa} ${src.noteEn}`
      ),
      officialUrl: src.officialUrl,
    });
  }

  for (const rc of FAC10_RECALL_CARDS) {
    docs.push({
      id: rc.id,
      type: 'recall',
      code: `SM2 · Track ${rc.trackId}`,
      titleFa: rc.promptFa,
      titleEn: rc.promptEn,
      snippetFa: rc.answerFa,
      snippetEn: rc.answerEn,
      searchableNormalized: normalizeEngineeringText(
        `${rc.promptFa} ${rc.promptEn} ${rc.answerFa} ${rc.answerEn} ${rc.commonTrapFa} ${rc.sourceRef}`
      ),
      trapFa: rc.commonTrapFa,
      trapEn: rc.commonTrapEn,
    });
  }

  for (const ws of FAC10_WORKSHOPS) {
    docs.push({
      id: ws.id,
      type: 'workshop',
      code: `WS ${ws.num}`,
      titleFa: ws.titleFa,
      titleEn: ws.titleEn,
      snippetFa: `${ws.deliverableFa} (${ws.dataOriginLabelFa})`,
      snippetEn: `${ws.deliverableEn} (${ws.dataOriginLabelEn})`,
      searchableNormalized: normalizeEngineeringText(
        `workshop ${ws.num} ${ws.titleFa} ${ws.titleEn} ${ws.deliverableFa} ${ws.deliverableEn} ${ws.moduleCodes.join(' ')}`
      ),
      workshopId: ws.id,
      calculatorMode: ws.linkedConstructionMode,
    });
  }

  for (const cap of FAC10_PORTFOLIO_CAPSTONES) {
    docs.push({
      id: cap.id,
      type: 'capstone',
      code: cap.code,
      titleFa: cap.titleFa,
      titleEn: cap.titleEn,
      snippetFa: cap.scenarioFa,
      snippetEn: cap.scenarioEn,
      searchableNormalized: normalizeEngineeringText(
        `${cap.code} ${cap.titleFa} ${cap.titleEn} ${cap.scenarioFa} ${cap.governingDocsFa.join(' ')}`
      ),
    });
  }

  return docs;
}

function buildPersonalizedTip(
  snapshot: Fac10DashboardSnapshot,
  learning: Fac10LearningSnapshot
): { fa: string; en: string } {
  const activeRole =
    FAC10_CAREER_ROLES.find((r) => r.id === snapshot.activeRoleId) || FAC10_CAREER_ROLES[0];
  const recommendedLessonModule = FAC10_MODULES.find((m) =>
    activeRole.requiredModuleCodes.includes(m.code) &&
    m.existingLessonId &&
    !snapshot.completedLessonIds.includes(m.existingLessonId)
  );

  if (learning.openMistakes.length > 0) {
    return {
      fa: `بر اساس وضعیت واقعی شما (${activeRole.titleFa} · آمادگی ${snapshot.roleReadinessPct}%): ${learning.openMistakes.length} نکته خطای باز در دفترچه اشتباهات و ${learning.dueCardsCount} کارت مرور SM-2 در انتظار بازبینی است.`,
      en: `Based on your real progress (${activeRole.titleEn} · ${snapshot.roleReadinessPct}% readiness): ${learning.openMistakes.length} open mistake items and ${learning.dueCardsCount} SM-2 recall cards are due for review.`,
    };
  }

  if (recommendedLessonModule) {
    return {
      fa: `گام پیشنهادی برای نقش «${activeRole.titleFa}» (${snapshot.roleReadinessPct}% تکمیل): مطالعه درس ${recommendedLessonModule.code} (${recommendedLessonModule.titleFa.split('،')[0]}) و ثبت کارگاه مرتبط.`,
      en: `Next suggested step for "${activeRole.titleEn}" (${snapshot.roleReadinessPct}% ready): study ${recommendedLessonModule.code} and practice its linked workshop.`,
    };
  }

  return {
    fa: `دروس هسته‌ای نقش «${activeRole.titleFa}» تکمیل شده‌اند (${snapshot.roleReadinessPct}%)؛ پیشنهاد می‌شود پرونده Portfolio این نقش را در استودیو فاز ۱۴ نهایی و صادر کنید.`,
    en: `Core courses for "${activeRole.titleEn}" are completed (${snapshot.roleReadinessPct}%); finalize and export your Portfolio Dossier in Studio Phase 14.`,
  };
}

export function queryFac10OfflineAssistant(
  rawQuery: string,
  lessonsMap: Record<string, StandardUniversityLesson>,
  snapshot: Fac10DashboardSnapshot,
  learning: Fac10LearningSnapshot
): OfflineAssistantAnswer {
  const query = rawQuery.trim() || 'فهرست‌بهای ۱۴۰۴';
  const nq = normalizeEngineeringText(query);
  const tokens = expandQueryTokens(nq);
  const corpus = buildLocalCorpus(lessonsMap);
  const personalized = buildPersonalizedTip(snapshot, learning);

  // Check Study Advisor Intent
  const isAdvisorIntent =
    nq.includes('مطالعه بعدی') ||
    nq.includes('پیشرفت من') ||
    nq.includes('پیشنهاد مطالعه') ||
    nq.includes('next step') ||
    nq.includes('my progress') ||
    nq.includes('study plan');

  if (isAdvisorIntent) {
    const activeRole =
      FAC10_CAREER_ROLES.find((r) => r.id === snapshot.activeRoleId) || FAC10_CAREER_ROLES[0];
    const remainingMods = FAC10_MODULES.filter(
      (m) =>
        activeRole.requiredModuleCodes.includes(m.code) &&
        m.existingLessonId &&
        !snapshot.completedLessonIds.includes(m.existingLessonId)
    );
    const missingWorkshops = FAC10_WORKSHOPS.filter(
      (ws) => !snapshot.completedWorkshopIds.includes(ws.id)
    ).slice(0, 3);

    const citations: AssistantCitation[] = [
      ...remainingMods.slice(0, 3).map((m) => ({
        id: `adv_mod_${m.code}`,
        type: 'lesson' as const,
        code: m.code,
        titleFa: m.titleFa,
        titleEn: m.titleEn,
        snippetFa: m.keyRefs.join(' · '),
        snippetEn: m.keyRefs.join(' · '),
        score: 100,
        lessonId: m.existingLessonId,
        calculatorMode: m.linkedConstructionMode,
      })),
      ...missingWorkshops.map((w) => ({
        id: `adv_ws_${w.id}`,
        type: 'workshop' as const,
        code: `WS ${w.num}`,
        titleFa: w.titleFa,
        titleEn: w.titleEn,
        snippetFa: w.deliverableFa,
        snippetEn: w.deliverableEn,
        score: 90,
        workshopId: w.id,
        calculatorMode: w.linkedConstructionMode,
      })),
    ];

    return {
      query,
      mode: 'advisor',
      headlineFa: `تحلیل آفلاین مسیر مطالعه برای نقش «${activeRole.titleFa}»`,
      headlineEn: `Offline Study Path Diagnostics for "${activeRole.titleEn}"`,
      answerFa: `تا این لحظه ${snapshot.completedActiveModulesCount} از ${snapshot.activeModulesCount} درس دانشکده، ${snapshot.completedWorkshopIds.length} از ${FAC10_WORKSHOPS.length} کارگاه و ${snapshot.reviewedSourceIds.length} سند رسمی را ثبت کرده‌اید. آمادگی شغلی فعلی شما ${snapshot.roleReadinessPct}% است.`,
      answerEn: `You have completed ${snapshot.completedActiveModulesCount}/${snapshot.activeModulesCount} active courses, ${snapshot.completedWorkshopIds.length}/${FAC10_WORKSHOPS.length} workshops, and ${snapshot.reviewedSourceIds.length} verified regulatory documents (${snapshot.roleReadinessPct}% target role readiness).`,
      bulletPointsFa: [
        remainingMods.length > 0
          ? `دروس باقیمانده اولویت‌دار نقش: ${remainingMods.slice(0, 4).map((m) => m.code).join('، ')}.`
          : 'تمام دروس هسته‌ای مورد نیاز نقش فعلی شما تکمیل شده‌اند.',
        `کارت‌های مرور فعال (SM-2) سررسیدشده: ${learning.dueCardsCount} کارت و خطاهای نیازمند اصلاح: ${learning.openMistakes.length} مورد.`,
        `خروجی نمونه‌کار نهایی این نقش: ${activeRole.portfolioArtifactFa}.`,
      ],
      bulletPointsEn: [
        remainingMods.length > 0
          ? `Priority remaining role courses: ${remainingMods.slice(0, 4).map((m) => m.code).join(', ')}.`
          : 'All core courses required for your active career role are completed.',
        `Due SM-2 recall cards: ${learning.dueCardsCount} · Open mistake entries: ${learning.openMistakes.length}.`,
        `Target portfolio deliverable: ${activeRole.portfolioArtifactEn}.`,
      ],
      personalizedTipFa: personalized.fa,
      personalizedTipEn: personalized.en,
      citations,
      searchedCorpusCount: corpus.length,
    };
  }

  // Score corpus entries
  const scored = corpus
    .map((doc) => {
      let score = 0;
      if (doc.searchableNormalized.includes(nq)) score += 12;
      if (normalizeEngineeringText(doc.code).includes(nq)) score += 15;
      for (const tok of tokens) {
        if (doc.searchableNormalized.includes(tok)) {
          score += tok.length >= 5 ? 3.5 : 2;
        }
        if (normalizeEngineeringText(`${doc.titleFa} ${doc.titleEn}`).includes(tok)) {
          score += 2.5;
        }
      }
      // Prefer authoritative verified sources slightly on ties
      if (doc.type === 'source' && score > 0) score += 1.5;
      if (doc.type === 'lesson' && score > 0) score += 1.0;
      return { doc, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const guardrail = VERIFIED_GUARDRAILS.find((g) => g.test(nq));

  // Merge preferred citations if guardrail matched
  const seenIds = new Set<string>();
  const citations: AssistantCitation[] = [];

  if (guardrail) {
    const preferredIds = [
      ...(guardrail.preferSourceIds || []),
      ...(guardrail.preferWorkshopIds || []),
      ...(guardrail.preferLessonIds || []).map((lid) => {
        const mod = FAC10_MODULES.find((m) => m.existingLessonId === lid);
        return mod ? `mod_${mod.code}` : '';
      }),
    ].filter(Boolean);

    for (const pid of preferredIds) {
      const found = corpus.find((d) => d.id === pid);
      if (found && !seenIds.has(found.id)) {
        seenIds.add(found.id);
        citations.push({
          id: found.id,
          type: found.type,
          code: found.code,
          titleFa: found.titleFa,
          titleEn: found.titleEn,
          snippetFa: found.snippetFa,
          snippetEn: found.snippetEn,
          score: 99,
          lessonId: found.lessonId,
          workshopId: found.workshopId,
          calculatorMode: found.calculatorMode,
          officialUrl: found.officialUrl,
        });
      }
    }
  }

  for (const item of scored) {
    if (citations.length >= 6) break;
    if (seenIds.has(item.doc.id)) continue;
    seenIds.add(item.doc.id);
    citations.push({
      id: item.doc.id,
      type: item.doc.type,
      code: item.doc.code,
      titleFa: item.doc.titleFa,
      titleEn: item.doc.titleEn,
      snippetFa: item.doc.snippetFa,
      snippetEn: item.doc.snippetEn,
      score: Math.round(item.score * 10) / 10,
      lessonId: item.doc.lessonId,
      workshopId: item.doc.workshopId,
      calculatorMode: item.doc.calculatorMode,
      officialUrl: item.doc.officialUrl,
    });
  }

  if (guardrail) {
    return {
      query,
      mode: 'guardrail',
      headlineFa: guardrail.headlineFa,
      headlineEn: guardrail.headlineEn,
      answerFa: guardrail.answerFa,
      answerEn: guardrail.answerEn,
      bulletPointsFa: guardrail.bulletPointsFa,
      bulletPointsEn: guardrail.bulletPointsEn,
      trapAlertFa: guardrail.trapAlertFa,
      trapAlertEn: guardrail.trapAlertEn,
      personalizedTipFa: personalized.fa,
      personalizedTipEn: personalized.en,
      recommendedCalculatorMode: guardrail.recommendedCalculatorMode,
      citations,
      searchedCorpusCount: corpus.length,
    };
  }

  if (citations.length === 0) {
    return {
      query,
      mode: 'rag',
      headlineFa: 'مورد مستقیمی با این عبارت در پایگاه مستند دانشکده یافت نشد',
      headlineEn: 'No Direct Verified Match Found in Offline Corpus',
      answerFa:
        'این دستیار کاملاً آفلاین است و تنها از منابع راستی‌آزمایی‌شده داخلی پاسخ می‌دهد (از ساختن شماره بخشنامه یا فرمول تاییدنشده خودداری می‌کند). عبارت جست‌وجو را ساده‌تر یا با کلیدواژه‌های مهندسی مانند «تعدیل»، «فهرست‌بهای ۱۴۰۴»، «تجزیه‌بها»، «۴۳۱۱»، «EVM»، «متره میلگرد»، «نشریه ۵۵» یا «BIM 5D» امتحان کنید.',
      answerEn:
        'This assistant operates 100% offline strictly over verified curriculum modules and regulations (zero fabricated answers). Try keywords such as "1404 Price List", "Escalation", "96/1232579", "4311", "EVM", "Rebar BBS", "Pub. 55", or "BIM 5D".',
      bulletPointsFa: [
        'جست‌وجو میان ۳۴ درس ۱۶بخشی، ۱۵+ سند رسمی ایران/جهان، ۴۳ کارت مرور و ۱۰ کارگاه انجام شد.',
        'برای محاسبات سریع می‌توانید مستقیماً از ۵ محاسبه‌گر سریع پایین صفحه استفاده کنید.',
      ],
      bulletPointsEn: [
        'Searched across 34 lessons, 15+ official documents, 43 recall rules, and 10 workshops.',
        'Use the 5 built-in deterministic calculators below for instant verified checks.',
      ],
      personalizedTipFa: personalized.fa,
      personalizedTipEn: personalized.en,
      citations: [],
      searchedCorpusCount: corpus.length,
    };
  }

  const topDoc = scored[0].doc;
  const secondDoc = scored[1]?.doc;
  const trapSource = scored.find((s) => s.doc.trapFa)?.doc;
  const calcSource = citations.find((c) => c.calculatorMode);

  const bulletPointsFa: string[] = [];
  const bulletPointsEn: string[] = [];
  for (const cit of citations.slice(0, 3)) {
    bulletPointsFa.push(`[${cit.code}] ${cit.titleFa}: ${cit.snippetFa}`);
    bulletPointsEn.push(`[${cit.code}] ${cit.titleEn}: ${cit.snippetEn}`);
  }

  return {
    query,
    mode: 'rag',
    headlineFa: topDoc.titleFa,
    headlineEn: topDoc.titleEn,
    answerFa: `${topDoc.snippetFa}${secondDoc ? ` — مرتبط با: ${secondDoc.titleFa} (${secondDoc.code}).` : ''}`,
    answerEn: `${topDoc.snippetEn}${secondDoc ? ` — Related: ${secondDoc.titleEn} (${secondDoc.code}).` : ''}`,
    bulletPointsFa,
    bulletPointsEn,
    trapAlertFa: trapSource?.trapFa,
    trapAlertEn: trapSource?.trapEn,
    personalizedTipFa: personalized.fa,
    personalizedTipEn: personalized.en,
    recommendedCalculatorMode: calcSource?.calculatorMode,
    citations,
    searchedCorpusCount: corpus.length,
  };
}

// ============================================================================
// Built-In Deterministic Engineering Micro-Solvers (100% Offline, Auditable)
// ============================================================================

export function evalOverheadCap96(contractType: 'civil_130' | 'noncivil_141', proposedCoef: number) {
  const baseCoef = contractType === 'civil_130' ? 1.3 : 1.41;
  const minFloor = Number((baseCoef * 0.9).toFixed(4)); // Max 10% discount under 96/1232579
  const impliedDiscountPct = Number((((baseCoef - proposedCoef) / baseCoef) * 100).toFixed(2));
  const compliant = proposedCoef >= minFloor && proposedCoef <= baseCoef;
  return {
    baseCoef,
    minFloor,
    proposedCoef,
    impliedDiscountPct,
    compliant,
  };
}

export function evalEvmHealth(pv: number, ev: number, ac: number, bac: number) {
  const safePv = Math.max(0.0001, pv);
  const safeAc = Math.max(0.0001, ac);
  const cpi = ev / safeAc;
  const spi = ev / safePv;
  const cv = ev - ac;
  const sv = ev - pv;
  const eac = bac / Math.max(0.01, cpi);
  const tcpi = (bac - ev) / Math.max(0.0001, bac - ac);
  return { cpi, spi, cv, sv, eac, tcpi };
}

export function evalRebarWeight(diameterMm: number, lengthMeters: number, barCount: number) {
  const unitWeightKgPerM = (diameterMm * diameterMm) / 162.2;
  const totalKg = unitWeightKgPerM * lengthMeters * barCount;
  const totalTons = totalKg / 1000;
  return { unitWeightKgPerM, totalKg, totalTons };
}

export function evalEscalationFactor(
  eligibleWorkAmount: number,
  iWork: number,
  iBase: number,
  reductionCoef: number
) {
  const safeBase = Math.max(0.0001, iBase);
  const rawRatio = iWork / safeBase - 1;
  const netEscalationAmount = eligibleWorkAmount * rawRatio * reductionCoef;
  return {
    indexRatio: iWork / safeBase,
    adjustmentPct: rawRatio * 100,
    netEscalationAmount,
  };
}

export function evalAci214Target(fcMpa: number, stdDevMpa: number, sampleCountGreaterEqual30: boolean) {
  // ACI 318 / ACI 214 standard equations
  const s = sampleCountGreaterEqual30 ? stdDevMpa : stdDevMpa * 1.08;
  const fcr1 = fcMpa + 1.34 * s;
  const fcr2 = fcMpa <= 35 ? fcMpa + 2.33 * s - 3.5 : 0.9 * fcMpa + 2.33 * s;
  const requiredFcr = Math.max(fcr1, fcr2);
  return { modifiedStdDev: s, fcr1, fcr2, requiredFcr };
}
