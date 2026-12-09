import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Calculator,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  History,
  Pin,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-react';
import type { LangMode } from '../ChapterSandbox';
import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import type { ConstructionModeId } from '../../lib/construction_calculator';
import {
  evalAci214Target,
  evalEscalationFactor,
  evalEvmHealth,
  evalOverheadCap96,
  evalRebarWeight,
  queryFac10OfflineAssistant,
  type OfflineAssistantAnswer,
} from '../../lib/fac10_offline_assistant';
import {
  clearFac10AssistantHistory,
  deleteFac10AssistantEntry,
  FAC10_PROGRESS_EVENT,
  readFac10AssistantHistory,
  saveFac10AssistantEntry,
  toggleFac10AssistantPin,
  type Fac10AssistantSavedItem,
  type Fac10DashboardSnapshot,
} from '../../lib/fac10_progress';
import type { Fac10LearningSnapshot } from '../../lib/fac10_learning_engine';

interface ConstructionOfflineAssistantProps {
  langMode: LangMode;
  lessonsMap: Record<string, StandardUniversityLesson>;
  snapshot: Fac10DashboardSnapshot;
  learning: Fac10LearningSnapshot;
  onOpenLesson: (lessonId: string) => void;
  onOpenWorkshop: (workshopId: string) => void;
  onOpenCalculatorMode: (mode?: ConstructionModeId) => void;
}

type SolverId = 'overhead96' | 'evm' | 'rebar' | 'escalation' | 'aci214';

const QUICK_PROMPTS: { id: string; qFa: string; qEn: string }[] = [
  {
    id: 'qp_1405',
    qFa: 'مبنای فهرست‌بهای ابنیه ۱۴۰۴ است یا ۱۴۰۵؟',
    qEn: 'Is 1404 or 1405 the verified base price list?',
  },
  {
    id: 'qp_96',
    qFa: 'سقف مجاز تخفیف ضریب بالاسری در بخشنامه ۹۶/۱۲۳۲۵۷۹ چقدر است؟',
    qEn: 'Overhead discount cap under Circular 96/1232579?',
  },
  {
    id: 'qp_esc',
    qFa: 'قواعد تعدیل ۱۰۱/۱۷۳۰۷۳ و شفافیت الحاقیه ۱۴۰۵ چیست؟',
    qEn: 'Escalation 101/173073 eligible scope & addendum check',
  },
  {
    id: 'qp_4311',
    qFa: 'مقایسه نشریه ۴۳۱۱، همسان جدید EPC جایگزین ۵۴۹۰ و FIDIC/SCL',
    qEn: 'Pub. 4311, updated EPC (replacing 5490) & FIDIC EOT',
  },
  {
    id: 'qp_bim',
    qFa: 'خطاهای رایج متره 5D BIM و فرمول وزن میلگرد چیست؟',
    qEn: '5D BIM QTO discrepancies & rebar unit weight',
  },
  {
    id: 'qp_adv',
    qFa: 'بر اساس پیشرفت من مطالعه بعدی چیست؟',
    qEn: 'What is my next study step from my progress?',
  },
];

export const ConstructionOfflineAssistant: React.FC<ConstructionOfflineAssistantProps> = ({
  langMode,
  lessonsMap,
  snapshot,
  learning,
  onOpenLesson,
  onOpenWorkshop,
  onOpenCalculatorMode,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [queryInput, setQueryInput] = useState<string>(
    uiLang === 'fa' ? QUICK_PROMPTS[0].qFa : QUICK_PROMPTS[0].qEn
  );
  const [activeQuery, setActiveQuery] = useState<string>(
    uiLang === 'fa' ? QUICK_PROMPTS[0].qFa : QUICK_PROMPTS[0].qEn
  );
  const [savedHistory, setSavedHistory] = useState<Fac10AssistantSavedItem[]>(() =>
    readFac10AssistantHistory()
  );

  // Built-in deterministic quick calculators state
  const [activeSolver, setActiveSolver] = useState<SolverId>('overhead96');
  const [contractType, setContractType] = useState<'civil_130' | 'noncivil_141'>('civil_130');
  const [proposedOverhead, setProposedOverhead] = useState<number>(1.21);

  const [evmPv, setEvmPv] = useState<number>(1200);
  const [evmEv, setEvmEv] = useState<number>(1020);
  const [evmAc, setEvmAc] = useState<number>(1150);
  const [evmBac, setEvmBac] = useState<number>(3000);

  const [rebarDia, setRebarDia] = useState<number>(18);
  const [rebarLen, setRebarLen] = useState<number>(12);
  const [rebarCount, setRebarCount] = useState<number>(40);

  const [escAmount, setEscAmount] = useState<number>(500);
  const [escWorkIdx, setEscWorkIdx] = useState<number>(168.4);
  const [escBaseIdx, setEscBaseIdx] = useState<number>(142.0);
  const [escRedCoef, setEscRedCoef] = useState<number>(0.95);

  const [aciFc, setAciFc] = useState<number>(30);
  const [aciStdDev, setAciStdDev] = useState<number>(3.8);
  const [aciN30, setAciN30] = useState<boolean>(true);

  useEffect(() => {
    const sync = () => setSavedHistory(readFac10AssistantHistory());
    if (typeof window !== 'undefined') {
      window.addEventListener(FAC10_PROGRESS_EVENT, sync);
      return () => window.removeEventListener(FAC10_PROGRESS_EVENT, sync);
    }
    return undefined;
  }, []);

  const response: OfflineAssistantAnswer = useMemo(
    () => queryFac10OfflineAssistant(activeQuery, lessonsMap, snapshot, learning),
    [activeQuery, lessonsMap, snapshot, learning]
  );

  const runQuery = (q: string, recordToHistory = true) => {
    const clean = q.trim();
    if (!clean) return;
    setQueryInput(clean);
    setActiveQuery(clean);
    if (recordToHistory) {
      const res = queryFac10OfflineAssistant(clean, lessonsMap, snapshot, learning);
      saveFac10AssistantEntry({
        query: clean,
        headlineFa: res.headlineFa,
        headlineEn: res.headlineEn,
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runQuery(queryInput, true);
  };

  const handleExportCurrentAnswerMd = () => {
    const lines = [
      `# Offline Engineering Assistant Brief (fac10 / CE-950)`,
      `Query: ${response.query}`,
      `Date: ${new Date().toISOString().slice(0, 10)}`,
      `Mode: 100% Offline Local Knowledge Engine (Zero API)`,
      ``,
      `## ${response.headlineFa} | ${response.headlineEn}`,
      ``,
      `### Persian Summary`,
      response.answerFa,
      ...response.bulletPointsFa.map((b) => `- ${b}`),
      ``,
      `### English Summary`,
      response.answerEn,
      ...response.bulletPointsEn.map((b) => `- ${b}`),
      ``,
      ...(response.trapAlertFa
        ? [`### Engineering Trap Alert`, `- FA: ${response.trapAlertFa}`, `- EN: ${response.trapAlertEn}`, ``]
        : []),
      `### Verified Citations`,
      ...response.citations.map((c) => `- [${c.code}] ${c.titleFa} | ${c.titleEn}`),
    ];
    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fac10_offline_brief_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const overheadResult = useMemo(
    () => evalOverheadCap96(contractType, proposedOverhead),
    [contractType, proposedOverhead]
  );
  const evmResult = useMemo(
    () => evalEvmHealth(evmPv, evmEv, evmAc, evmBac),
    [evmPv, evmEv, evmAc, evmBac]
  );
  const rebarResult = useMemo(
    () => evalRebarWeight(rebarDia, rebarLen, rebarCount),
    [rebarDia, rebarLen, rebarCount]
  );
  const escResult = useMemo(
    () => evalEscalationFactor(escAmount, escWorkIdx, escBaseIdx, escRedCoef),
    [escAmount, escWorkIdx, escBaseIdx, escRedCoef]
  );
  const aciResult = useMemo(
    () => evalAci214Target(aciFc, aciStdDev, aciN30),
    [aciFc, aciStdDev, aciN30]
  );

  return (
    <div className="space-y-6">
      {/* Top Offline Architecture Banner */}
      <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#986921] dark:text-[#E1AE5F]">
            <Cpu className="w-4 h-4 shrink-0" />
            <span>
              {t(
                'فاز ۱۵ · دستیار هوشمند ۱۰۰٪ آفلاین و مستقل (بدون نیاز به API، اینترنت یا کلید خارجی)',
                'Phase 15 · 100% Offline Standalone Smart Assistant (Zero API / Zero Network)'
              )}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-white">
            {t(
              'جست‌وجوی مستندمحور قوانین، استخراج دام‌های مهندسی و حلگر سریع محاسبات ساخت',
              'Document-Grounded Local RAG, Engineering Trap Detection & Built-In Solvers'
            )}
          </h3>
          <p className="text-xs sm:text-sm text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
            {t(
              'تمامی پاسخ‌ها مستقیماً درون مرورگر از بین ۳۴ درس ۱۶بخشی، ۱۵+ سند رسمی ایران/جهان، ۴۳ کارت مرور SM-2، ۱۰ کارگاه و ۳ پروژه جامع بازیابی می‌شوند و برای اسناد تاییدنشده هرگز شماره بخشنامه جعل نمی‌شود.',
              'Runs deterministically inside your browser over 34 core lessons, 15+ official codes, 43 SM-2 rules, 10 workshops, and 3 capstones—with strict version locking and zero hallucinated circulars.'
            )}
          </p>
        </div>

        <div className="shrink-0 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] px-4 py-3 text-xs space-y-1">
          <div className="font-semibold text-[#173B59] dark:text-[#E1AE5F]">
            {t('وضعیت موتور محلی', 'Local Engine Status')}
          </div>
          <div className="font-mono-tabular text-[#4A6170] dark:text-[#B9C8D3]">
            {t('آفلاین کامل · کلید API: نیاز ندارد', 'Offline Mode · API Key: None')}
          </div>
          <div className="font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
            {response.searchedCorpusCount} {t('واحد دانشی نمایه‌شده', 'indexed knowledge units')}
          </div>
        </div>
      </div>

      {/* Query Input Bar + Quick Engineering Prompts */}
      <div className="space-y-3">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#647783] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder={t(
                'سؤال فنی یا کلیدواژه بپرسید (مثلاً: سقف بالاسری ۹۶/۱۲۳۲۵۷۹، تعدیل، ماده ۲۹ نشریه ۴۳۱۱، وزن میلگرد ۱۶، مطالعه بعدی)...',
                'Ask an engineering question or search term (e.g., 1404 price list, 96/1232579 cap, Pub 4311 EOT, EVM, next study step)...'
              )}
              className="w-full ps-10 pe-4 py-3 rounded-xl border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] text-sm text-[#173B59] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D49A42]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#173B59] hover:bg-[#102B42] dark:bg-[#D49A42] dark:hover:bg-[#E1AE5F] text-white dark:text-[#0B1722] text-sm font-bold cursor-pointer transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{t('تحلیل آفلاین', 'Analyze Offline')}</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((qp) => (
            <button
              key={qp.id}
              type="button"
              onClick={() => runQuery(uiLang === 'fa' ? qp.qFa : qp.qEn, true)}
              className="px-3 py-1.5 rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722] hover:border-[#D49A42] text-xs font-medium text-[#173B59] dark:text-[#D5DFE6] cursor-pointer transition-colors text-start"
            >
              {uiLang === 'fa' ? qp.qFa : qp.qEn}
            </button>
          ))}
        </div>
      </div>

      {/* Main Two-Column Answer & Saved History Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left/Main: Grounded Answer & Citations */}
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#647783]/15 dark:border-[#243B4E]">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#986921] dark:text-[#E1AE5F]">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>
                    {response.mode === 'guardrail'
                      ? t('پاسخ تاییدشده با قفل نسخه مقرراتی', 'Version-Locked Regulatory Verification')
                      : response.mode === 'advisor'
                      ? t('مشاوره شخصی‌سازی‌شده آفلاین بر اساس پیشرفت واقعی', 'Personalized Offline Study Advisory')
                      : t('پاسخ مستند از پایگاه دانشی دانشکده', 'Document-Grounded Curriculum Retrieval')}
                  </span>
                </div>
                <h4 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white leading-snug">
                  {uiLang === 'fa' ? response.headlineFa : response.headlineEn}
                </h4>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    saveFac10AssistantEntry({
                      query: response.query,
                      headlineFa: response.headlineFa,
                      headlineEn: response.headlineEn,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] hover:border-[#D49A42] text-xs font-semibold text-[#173B59] dark:text-white cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('ذخیره یادداشت', 'Save Note')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCurrentAnswerMd}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] hover:border-[#D49A42] text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('خروجی (.md)', 'Export .md')}</span>
                </button>
              </div>
            </div>

            <p className="text-sm text-[#173B59] dark:text-[#E5EDF2] leading-relaxed">
              {uiLang === 'fa' ? response.answerFa : response.answerEn}
            </p>

            {langMode === 'bi' && (
              <p className="text-xs text-[#4A6170] dark:text-[#94A8B6] leading-relaxed" dir="ltr">
                {response.answerEn}
              </p>
            )}

            <ul className="space-y-1.5 text-xs sm:text-sm text-[#4A6170] dark:text-[#B9C8D3] list-disc ps-5">
              {(uiLang === 'fa' ? response.bulletPointsFa : response.bulletPointsEn).map((pt) => (
                <li key={pt} className="leading-relaxed">
                  {pt}
                </li>
              ))}
            </ul>

            {response.trapAlertFa && (
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <div className="leading-relaxed">
                  {uiLang === 'fa' ? response.trapAlertFa : response.trapAlertEn}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-[#173B59]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                <span className="font-bold text-[#173B59] dark:text-[#E1AE5F]">
                  {t('پیشنهاد مطالعه هوشمند آفلاین:', 'Offline Study Advisor:')}{' '}
                </span>
                {uiLang === 'fa' ? response.personalizedTipFa : response.personalizedTipEn}
              </div>
              {response.recommendedCalculatorMode && (
                <button
                  type="button"
                  onClick={() => onOpenCalculatorMode(response.recommendedCalculatorMode)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#D49A42] text-white dark:text-[#0B1722] font-semibold shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <Calculator className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('بازکردن آزمایشگاه ابزار ۲۶', 'Open Tool #26 Lab')}</span>
                </button>
              )}
            </div>

            {/* Verified Grounded Citations */}
            {response.citations.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
                <div className="text-xs font-bold text-[#173B59] dark:text-white">
                  {t('مستندات و منابع استخراج‌شده مرتبط:', 'Grounded Citations & Direct Links:')}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {response.citations.map((cit) => (
                    <div
                      key={cit.id}
                      className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                          <span className="font-bold text-[#986921] dark:text-[#E1AE5F]">
                            {cit.code}
                          </span>
                          <span>
                            {cit.type === 'source'
                              ? t('سند رسمی', 'Official Doc')
                              : cit.type === 'lesson'
                              ? t('درسنامه', 'Lesson')
                              : cit.type === 'workshop'
                              ? t('کارگاه عملی', 'Workshop')
                              : cit.type === 'capstone'
                              ? t('پروژه جامع', 'Capstone')
                              : t('کارت مرور', 'Recall Rule')}
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white leading-snug">
                          {uiLang === 'fa' ? cit.titleFa : cit.titleEn}
                        </div>
                        <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] line-clamp-2 leading-relaxed">
                          {uiLang === 'fa' ? cit.snippetFa : cit.snippetEn}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {cit.lessonId && lessonsMap[cit.lessonId] && (
                          <button
                            type="button"
                            onClick={() => onOpenLesson(cit.lessonId!)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#173B59] text-white text-[11px] font-semibold cursor-pointer"
                          >
                            <BookOpen className="w-3 h-3 shrink-0" />
                            <span>{t('ورود به درس', 'Open Lesson')}</span>
                          </button>
                        )}
                        {cit.workshopId && (
                          <button
                            type="button"
                            onClick={() => onOpenWorkshop(cit.workshopId!)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#173B59] dark:bg-[#D49A42] text-white dark:text-[#0B1722] text-[11px] font-semibold cursor-pointer"
                          >
                            <Wrench className="w-3 h-3 shrink-0" />
                            <span>{t('اجرای کارگاه', 'Run Workshop')}</span>
                          </button>
                        )}
                        {cit.officialUrl && (
                          <a
                            href={cit.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-[11px] font-semibold text-[#173B59] dark:text-[#7DB4DD] hover:border-[#D49A42]"
                          >
                            <span>{t('سایت مرجع', 'Official Portal')}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        )}
                        {cit.calculatorMode && (
                          <button
                            type="button"
                            onClick={() => onOpenCalculatorMode(cit.calculatorMode)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] text-[11px] font-semibold text-[#986921] dark:text-[#E1AE5F] hover:border-[#D49A42] cursor-pointer"
                          >
                            <span>{t('ابزار ۲۶', 'Tool #26')}</span>
                            <DirArrow className="w-3 h-3 shrink-0" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Saved Offline History & Pinned Queries */}
        <div className="lg:col-span-4 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-3 h-fit">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#647783]/15 dark:border-[#243B4E]">
            <div className="flex items-center gap-2 text-sm font-bold text-[#173B59] dark:text-white">
              <History className="w-4 h-4 text-[#D49A42] shrink-0" />
              <span>{t('تاریخچه و پین‌های آفلاین', 'Saved Offline Queries')}</span>
            </div>
            {savedHistory.length > 0 && (
              <button
                type="button"
                onClick={() => clearFac10AssistantHistory()}
                className="text-xs text-[#647783] dark:text-[#94A8B6] hover:text-rose-600 cursor-pointer"
              >
                {t('پاک‌کردن غیرپین‌ها', 'Clear Unpinned')}
              </button>
            )}
          </div>

          {savedHistory.length === 0 ? (
            <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed py-3">
              {t(
                'پرسش‌های شما برای دسترسی فوری آفلاین در همین مرورگر ذخیره می‌شوند.',
                'Submitted questions are saved locally in this browser for instant offline recall.'
              )}
            </p>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto">
              {savedHistory.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#122333] p-3 space-y-1.5"
                >
                  <button
                    type="button"
                    onClick={() => runQuery(item.query, false)}
                    className="w-full text-start text-xs font-bold text-[#173B59] dark:text-white hover:text-[#986921] dark:hover:text-[#E1AE5F] cursor-pointer leading-snug"
                  >
                    {item.query}
                  </button>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#647783] dark:text-[#94A8B6]">
                    <span className="font-mono-tabular">{item.savedAt}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={t('پین یادداشت', 'Toggle pin')}
                        onClick={() => toggleFac10AssistantPin(item.id)}
                        className={`cursor-pointer ${
                          item.pinned
                            ? 'text-[#986921] dark:text-[#E1AE5F]'
                            : 'text-[#647783] dark:text-[#94A8B6]'
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={t('حذف یادداشت', 'Delete entry')}
                        onClick={() => deleteFac10AssistantEntry(item.id)}
                        className="text-[#647783] dark:text-[#94A8B6] hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Deterministic Built-In Quick Engineering Evaluators (100% Client-Side) */}
      <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#647783]/15 dark:border-[#243B4E]">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#986921] dark:text-[#E1AE5F]">
              {t('محاسبه‌گر سریع قطعی درون دستیار (آفلاین)', 'Built-In Deterministic Quick-Check Solvers')}
            </div>
            <h4 className="text-base font-bold text-[#173B59] dark:text-white">
              {t(
                '۵ آزمون‌گر فوری فرمول‌های مهندسی (بدون اعداد بازار جعلی)',
                '5 Instant Auditable Engineering Formula Evaluators'
              )}
            </h4>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'overhead96', fa: 'بالاسری ۹۶/۱۲۳۲۵۷۹', en: 'Overhead Cap' },
                { id: 'evm', fa: 'سلامت EVM', en: 'EVM Health' },
                { id: 'rebar', fa: 'وزن میلگرد d²/162.2', en: 'Rebar BBS' },
                { id: 'escalation', fa: 'تعدیل ۱۰۱/۱۷۳۰۷۳', en: 'Escalation Check' },
                { id: 'aci214', fa: 'مقاومت هدف ACI 214', en: 'ACI 214 f′cr' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSolver(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  activeSolver === s.id
                    ? 'bg-[#173B59] text-white dark:bg-[#D49A42] dark:text-[#0B1722]'
                    : 'bg-white dark:bg-[#122333] text-[#4A6170] dark:text-[#94A8B6] border border-[#647783]/20 dark:border-[#243B4E]'
                }`}
              >
                {uiLang === 'fa' ? s.fa : s.en}
              </button>
            ))}
          </div>
        </div>

        {/* Solver 1: 96/1232579 Overhead Cap */}
        {activeSolver === 'overhead96' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('نوع کار مطابق ۹۶/۱۲۳۲۵۷۹', 'Contract Overhead Tier')}
                </span>
                <select
                  value={contractType}
                  onChange={(e) => setContractType(e.target.value as 'civil_130' | 'noncivil_141')}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-white"
                >
                  <option value="civil_130">{t('عمرانی مناقصه (مبنا ۱.۳۰)', 'Civil Tender (Base 1.30)')}</option>
                  <option value="noncivil_141">{t('غیرعمرانی/ترک تشریفات (مبنا ۱.۴۱)', 'Non-Civil / 1.41 Base')}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('ضریب بالاسری پیشنهادی', 'Proposed Overhead Coefficient')}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min={0.9}
                  max={1.6}
                  value={proposedOverhead}
                  onChange={(e) => setProposedOverhead(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
            </div>
            <div className="md:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">
                  {t('حداقل کف مجاز (تخفیف ۱۰٪):', '10% Discount Legal Floor:')}
                </div>
                <div className="text-lg font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {overheadResult.minFloor} ({overheadResult.impliedDiscountPct}%{' '}
                  {t('تخفیف', 'discount')})
                </div>
              </div>
              <div
                className={`inline-flex items-center gap-1.5 font-bold ${
                  overheadResult.compliant
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {overheadResult.compliant ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {overheadResult.compliant
                    ? t('مجاز طبق سقف ۱۰٪ بخشنامه ۹۶/۱۲۳۲۵۷۹', 'Compliant with 10% Cap')
                    : t('خارج از بازه مجاز بخشنامه ۹۶/۱۲۳۲۵۷۹', 'Outside Allowed Range')}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Solver 2: EVM Health */}
        {activeSolver === 'evm' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">PV ({t('برنامه‌ای', 'Planned')})</span>
                <input
                  type="number"
                  value={evmPv}
                  onChange={(e) => setEvmPv(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">EV ({t('کسب‌شده', 'Earned')})</span>
                <input
                  type="number"
                  value={evmEv}
                  onChange={(e) => setEvmEv(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">AC ({t('واقعی', 'Actual')})</span>
                <input
                  type="number"
                  value={evmAc}
                  onChange={(e) => setEvmAc(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">BAC ({t('بودجه کل', 'Total Budget')})</span>
                <input
                  type="number"
                  value={evmBac}
                  onChange={(e) => setEvmBac(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">CPI (EV/AC)</div>
                <div className="text-base font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {evmResult.cpi.toFixed(3)}
                </div>
              </div>
              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">SPI (EV/PV)</div>
                <div className="text-base font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {evmResult.spi.toFixed(3)}
                </div>
              </div>
              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">EAC (BAC/CPI)</div>
                <div className="text-base font-bold font-mono-tabular text-[#986921] dark:text-[#E1AE5F]">
                  {evmResult.eac.toFixed(1)}
                </div>
              </div>
              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3">
                <div className="text-[#647783] dark:text-[#94A8B6]">TCPI</div>
                <div className="text-base font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {evmResult.tcpi.toFixed(3)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Solver 3: Rebar Unit & Total Weight */}
        {activeSolver === 'rebar' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center text-xs">
            <div className="md:col-span-6 grid grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">{t('قطر (mm)', 'Dia (mm)')}</span>
                <input
                  type="number"
                  min={6}
                  max={40}
                  value={rebarDia}
                  onChange={(e) => setRebarDia(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">{t('طول برش (m)', 'Length (m)')}</span>
                <input
                  type="number"
                  step="0.1"
                  min={0.1}
                  value={rebarLen}
                  onChange={(e) => setRebarLen(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">{t('تعداد شاخه', 'Count')}</span>
                <input
                  type="number"
                  min={1}
                  value={rebarCount}
                  onChange={(e) => setRebarCount(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
            </div>
            <div className="md:col-span-6 grid grid-cols-3 gap-2.5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5">
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('وزن واحد', 'Unit Mass')}</div>
                <div className="text-sm font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {rebarResult.unitWeightKgPerM.toFixed(3)} kg/m
                </div>
              </div>
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('وزن کل', 'Total kg')}</div>
                <div className="text-sm font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {rebarResult.totalKg.toFixed(1)} kg
                </div>
              </div>
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('تناژ خالص', 'Net Tons')}</div>
                <div className="text-sm font-bold font-mono-tabular text-[#986921] dark:text-[#E1AE5F]">
                  {rebarResult.totalTons.toFixed(3)} t
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Solver 4: Escalation Index Quick Check */}
        {activeSolver === 'escalation' && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('کارکرد مشمول (واحد فرضی)', 'Eligible Work (Training)')}
                </span>
                <input
                  type="number"
                  value={escAmount}
                  onChange={(e) => setEscAmount(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('شاخص دوره کارکرد (فرضی)', 'Work Index (Training)')}
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={escWorkIdx}
                  onChange={(e) => setEscWorkIdx(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('شاخص دوره مبنا (فرضی)', 'Base Index (Training)')}
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={escBaseIdx}
                  onChange={(e) => setEscBaseIdx(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">
                  {t('ضریب کاهنده تعدیل', 'Reduction Multiplier')}
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={escRedCoef}
                  onChange={(e) => setEscRedCoef(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
            </div>
            <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[#647783] dark:text-[#94A8B6]">
                  {t('رشد نسبی شاخص:', 'Index Ratio Δ:')}{' '}
                </span>
                <span className="font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {escResult.adjustmentPct.toFixed(2)}%
                </span>
              </div>
              <div>
                <span className="text-[#647783] dark:text-[#94A8B6]">
                  {t('تعدیل خالص آموزشی:', 'Net Training Escalation:')}{' '}
                </span>
                <span className="font-bold font-mono-tabular text-[#986921] dark:text-[#E1AE5F]">
                  {escResult.netEscalationAmount.toFixed(2)} units
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Solver 5: ACI 214 Concrete Target Strength */}
        {activeSolver === 'aci214' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center text-xs">
            <div className="md:col-span-6 grid grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">f′c (MPa)</span>
                <input
                  type="number"
                  value={aciFc}
                  onChange={(e) => setAciFc(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">s (MPa)</span>
                <input
                  type="number"
                  step="0.1"
                  value={aciStdDev}
                  onChange={(e) => setAciStdDev(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] font-mono-tabular text-[#173B59] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-[#173B59] dark:text-white block">{t('حجم نمونه', 'Sample Size')}</span>
                <select
                  value={aciN30 ? 'ge30' : 'lt30'}
                  onChange={(e) => setAciN30(e.target.value === 'ge30')}
                  className="w-full px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-white"
                >
                  <option value="ge30">n ≥ 30</option>
                  <option value="lt30">15 ≤ n &lt; 30 (×1.08)</option>
                </select>
              </label>
            </div>
            <div className="md:col-span-6 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[#647783] dark:text-[#94A8B6]">{t('مقاومت میانگین الزامی f′cr', 'Required Target f′cr')}</div>
                <div className="text-lg font-bold font-mono-tabular text-[#173B59] dark:text-white">
                  {aciResult.requiredFcr.toFixed(2)} MPa
                </div>
              </div>
              <div className="font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                Eq1: {aciResult.fcr1.toFixed(1)} · Eq2: {aciResult.fcr2.toFixed(1)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
