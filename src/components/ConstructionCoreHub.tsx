import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Briefcase,
  Calculator,
  CheckCircle2,
  Compass,
  Cpu,
  ExternalLink,
  FileCheck2,
  FolderKanban,
  GitBranch,
  HardHat,
  Layers,
  Library,
  Search,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { ConstructionSkillTreePanel } from './construction/ConstructionSkillTreePanel';
import { ConstructionTakeoffLab } from './construction/ConstructionTakeoffLab';
import { ConstructionEstimatingLab } from './construction/ConstructionEstimatingLab';
import { ConstructionPriceListLab } from './construction/ConstructionPriceListLab';
import { ConstructionEscalationLab } from './construction/ConstructionEscalationLab';
import { ConstructionBillingLab } from './construction/ConstructionBillingLab';
import { ConstructionContractsLab } from './construction/ConstructionContractsLab';
import { ConstructionPlanningControlLab } from './construction/ConstructionPlanningControlLab';
import { ConstructionSiteExecutionLab } from './construction/ConstructionSiteExecutionLab';
import { ConstructionBimInfoLab } from './construction/ConstructionBimInfoLab';
import { ConstructionPortfolioStudio } from './construction/ConstructionPortfolioStudio';
import { ConstructionOfflineAssistant } from './construction/ConstructionOfflineAssistant';
import type { LangMode } from './ChapterSandbox';
import type { StandardUniversityLesson } from '../data/university_lessons_types';
import type { ConstructionModeId } from '../lib/construction_calculator';
import {
  FAC10_CAREER_ROLES,
  FAC10_COMPETENCIES,
  FAC10_LAST_SCIENTIFIC_REVIEW,
  FAC10_LEVELS,
  FAC10_MODULES,
  FAC10_TRACKS,
  FAC10_VERIFIED_SOURCES,
  FAC10_WORKSHOPS,
  type Fac10LevelId,
  type Fac10TrackId,
} from '../data/fac10_core_curriculum';
import {
  STUDY_PROGRESS_EVENT,
  toggleLessonBookmark,
  toggleLessonCompleted,
} from '../lib/study_progress';
import {
  computeFac10DashboardSnapshot,
  FAC10_PROGRESS_EVENT,
  saveFac10ActiveRoleId,
  toggleFac10ReviewedSource,
  toggleFac10WorkshopDone,
  type Fac10DashboardSnapshot,
} from '../lib/fac10_progress';
import {
  computeFac10LearningSnapshot,
  type Fac10LearningSnapshot,
} from '../lib/fac10_learning_engine';

type ConstructionHubTab =
  | 'dashboard'
  | 'skills'
  | 'tracks'
  | 'careers'
  | 'workshops'
  | 'portfolio'
  | 'assistant';

interface ConstructionCoreHubProps {
  langMode: LangMode;
  lessonsMap: Record<string, StandardUniversityLesson>;
  onOpenLesson: (lessonId: string) => void;
  onOpenCalculatorMode: (constructionMode?: ConstructionModeId) => void;
  onOpenCrossFacultyLesson?: (facultyId: string, lessonId?: string) => void;
}

const TOOL26_MODES: {
  mode: ConstructionModeId;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
}[] = [
  {
    mode: 'cpm_pert',
    titleFa: 'شبکه CPM و احتمال PERT',
    titleEn: 'CPM Network & PERT Risk',
    subtitleFa: 'شناوری کل، مسیر بحرانی و زمان هدف',
    subtitleEn: 'Total float, critical path & completion Z-score',
  },
  {
    mode: 'earned_value',
    titleFa: 'ارزش کسب‌شده (EVM)',
    titleEn: 'Earned Value (EVM)',
    subtitleFa: 'شاخص‌های CPI، SPI، پیش‌بینی EAC و TCPI',
    subtitleEn: 'CPI, SPI, EAC forecast & TCPI recovery index',
  },
  {
    mode: 'takeoff_concrete',
    titleFa: 'متره بتن، قالب و آرماتور',
    titleEn: 'Concrete, Formwork & Rebar QTO',
    subtitleFa: 'بتن خالص و سفارشی، سطح قالب و تن میلگرد',
    subtitleEn: 'Net/order concrete, formwork area & steel tonnage',
  },
  {
    mode: 'equipment_prod',
    titleFa: 'بهره‌وری ماشین‌آلات و ناوگان',
    titleEn: 'Fleet Productivity & Balance',
    subtitleFa: 'تولید BCM/hr بیل و تعداد بهینه کمپرسی',
    subtitleEn: 'Excavator BCM/hr output & matched haul fleet',
  },
  {
    mode: 'safety_qc',
    titleFa: 'ایمنی HSE و کنترل کیفیت بتن',
    titleEn: 'HSE TRIR & ACI 214 QC',
    subtitleFa: 'نرخ حوادث OSHA و مقاومت میانگین الزامی f′cr',
    subtitleEn: 'OSHA incident rates & ACI batching margin f′cr',
  },
];

export const ConstructionCoreHub: React.FC<ConstructionCoreHubProps> = ({
  langMode,
  lessonsMap,
  onOpenLesson,
  onOpenCalculatorMode,
  onOpenCrossFacultyLesson,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<ConstructionHubTab>('dashboard');
  const [snapshot, setSnapshot] = useState<Fac10DashboardSnapshot>(() =>
    computeFac10DashboardSnapshot()
  );
  const [learning, setLearning] = useState<Fac10LearningSnapshot>(() =>
    computeFac10LearningSnapshot()
  );

  // Filters for Track & Curriculum explorer
  const [selectedTrack, setSelectedTrack] = useState<'ALL' | Fac10TrackId>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | Fac10LevelId>('ALL');
  const [moduleQuery, setModuleQuery] = useState<string>('');

  // Filters for Verified Source Registry
  const [sourceRegion, setSourceRegion] = useState<'ALL' | 'IR' | 'INTL'>('ALL');
  const [sourceQuery, setSourceQuery] = useState<string>('');
  const [openWorkshop1Lab, setOpenWorkshop1Lab] = useState<boolean>(false);
  const [openWorkshop2Lab, setOpenWorkshop2Lab] = useState<boolean>(false);
  const [openWorkshop3Lab, setOpenWorkshop3Lab] = useState<boolean>(false);
  const [openWorkshop4Lab, setOpenWorkshop4Lab] = useState<boolean>(false);
  const [openWorkshop5Lab, setOpenWorkshop5Lab] = useState<boolean>(false);
  const [openWorkshop6Lab, setOpenWorkshop6Lab] = useState<boolean>(false);
  const [openWorkshop7Lab, setOpenWorkshop7Lab] = useState<boolean>(false);
  const [openWorkshop8Lab, setOpenWorkshop8Lab] = useState<boolean>(false);
  const [openWorkshop9Lab, setOpenWorkshop9Lab] = useState<boolean>(false);
  const [openWorkshop10Lab, setOpenWorkshop10Lab] = useState<boolean>(false);

  const openWorkshopLauncher = (workshopId: string) => {
    setActiveTab('workshops');
    setOpenWorkshop1Lab(workshopId === 'ws_01_qto');
    setOpenWorkshop2Lab(workshopId === 'ws_02_estimate');
    setOpenWorkshop3Lab(workshopId === 'ws_03_unit_rate');
    setOpenWorkshop4Lab(workshopId === 'ws_04_escalation');
    setOpenWorkshop5Lab(workshopId === 'ws_05_billing');
    setOpenWorkshop6Lab(workshopId === 'ws_06_control');
    setOpenWorkshop7Lab(workshopId === 'ws_07_tender');
    setOpenWorkshop8Lab(workshopId === 'ws_08_claims');
    setOpenWorkshop9Lab(workshopId === 'ws_09_site');
    setOpenWorkshop10Lab(workshopId === 'ws_10_bim');
  };

  useEffect(() => {
    const sync = () => {
      setSnapshot(computeFac10DashboardSnapshot());
      setLearning(computeFac10LearningSnapshot());
    };
    sync();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, sync);
      window.addEventListener(FAC10_PROGRESS_EVENT, sync);
      return () => {
        window.removeEventListener(STUDY_PROGRESS_EVENT, sync);
        window.removeEventListener(FAC10_PROGRESS_EVENT, sync);
      };
    }
    return undefined;
  }, []);

  const activeCareerRole = useMemo(
    () =>
      FAC10_CAREER_ROLES.find((r) => r.id === snapshot.activeRoleId) ||
      FAC10_CAREER_ROLES[0],
    [snapshot.activeRoleId]
  );

  const filteredModules = useMemo(() => {
    const q = moduleQuery.trim().toLowerCase();
    return FAC10_MODULES.filter((m) => {
      if (selectedTrack !== 'ALL' && m.trackId !== selectedTrack) return false;
      if (selectedLevel !== 'ALL' && m.level !== selectedLevel) return false;
      if (!q) return true;
      return (
        m.code.toLowerCase().includes(q) ||
        m.titleFa.toLowerCase().includes(q) ||
        m.titleEn.toLowerCase().includes(q) ||
        m.keyRefs.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [selectedTrack, selectedLevel, moduleQuery]);

  const filteredSources = useMemo(() => {
    const q = sourceQuery.trim().toLowerCase();
    return FAC10_VERIFIED_SOURCES.filter((s) => {
      if (sourceRegion !== 'ALL' && s.region !== sourceRegion) return false;
      if (!q) return true;
      return (
        s.titleFa.toLowerCase().includes(q) ||
        s.titleEn.toLowerCase().includes(q) ||
        s.codeOrIsbn.toLowerCase().includes(q) ||
        s.issuerFa.toLowerCase().includes(q) ||
        s.issuerEn.toLowerCase().includes(q)
      );
    });
  }, [sourceRegion, sourceQuery]);

  const primaryLessonId = snapshot.lastFac10LessonId || 'f10_execution';
  const primaryLessonTitle = lessonsMap[primaryLessonId]
    ? uiLang === 'fa'
      ? lessonsMap[primaryLessonId].titleFa
      : lessonsMap[primaryLessonId].titleEn
    : t('اصول اجرای ساختمان و نظام قراردادها', 'Building Execution & Contracts');

  const DirArrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-5 sm:p-7 space-y-7 shadow-xs"
    >
      {/* 1. Editorial Overview Header + Single Dominant Action */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#647783]/15 dark:border-[#243B4E]">
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
            <span className="font-semibold text-[#986921] dark:text-[#E1AE5F]">
              {t('داشبورد یکپارچه دانشکده مدیریت ساخت و اجرا', 'Construction Engineering & Management Hub')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">CE-950</span>
            <span aria-hidden="true">·</span>
            <span>
              {t(
                'مبنای فهرست‌بها: نسخه ابلاغی ۱۴۰۴',
                'Verified Price List Base: 1404 SH'
              )}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {t('آخرین راستی‌آزمایی', 'Verified')}: {FAC10_LAST_SCIENTIFIC_REVIEW}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-[#173B59] dark:text-white leading-snug">
            {t(
              'از مبانی اجرا و متره تا فهرست‌بها، تعدیل، صورت‌وضعیت، قراردادها و BIM 4D/5D',
              'From Field Execution & QTO to Price Lists, Escalation, Billing, Contracts & 4D/5D BIM'
            )}
          </h2>

          <p className="text-sm text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
            {t(
              'این داشبورد نقشه جامع ۳۴ درس (۱۳ محور A تا M)، ۶ خوشه شایستگی، ۱۰ مسیر شغلی و ۱۰ کارگاه عملی را به دروس فعال، ابزار ۲۶ و کتابخانه اسناد رسمی ایران و جهان متصل می‌کند.',
              'Unified hub connecting 34 modular courses (Tracks A–M), 6 competencies, 10 career paths, and 10 practical workshops to verified regulations and Tool #26 engineering calculators.'
            )}
          </p>
        </div>

        <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2">
          <button
            type="button"
            onClick={() => onOpenLesson(primaryLessonId)}
            className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-[#173B59] hover:bg-[#102B42] dark:bg-[#D49A42] dark:hover:bg-[#E1AE5F] text-white dark:text-[#0B1722] text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>
              {snapshot.lastFac10LessonId
                ? t('ادامه مطالعه درس قبلی', 'Resume Last Lesson')
                : t('شروع مسیر از درس CE-951', 'Start with CE-951')}
            </span>
            <DirArrow className="w-4 h-4 shrink-0" />
          </button>
          <div className="flex items-center justify-between lg:justify-end gap-3 text-xs text-[#647783] dark:text-[#94A8B6]">
            <span className="truncate max-w-[200px]">{primaryLessonTitle}</span>
            <button
              type="button"
              onClick={() => setActiveTab('assistant')}
              className="inline-flex items-center gap-1 font-semibold text-[#986921] dark:text-[#E1AE5F] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <Cpu className="w-3.5 h-3.5 shrink-0" />
              <span>{t('دستیار آفلاین', 'Offline Assistant')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Real Progress KPI Strip (Quiet Tabular Numbers, No Fake Scores) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722] p-4 space-y-1">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('دروس هسته‌ای تکمیل‌شده', 'Active Lessons Completed')}
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-[#173B59] dark:text-white">
            {snapshot.completedActiveModulesCount}{' '}
            <span className="text-sm font-normal text-[#647783] dark:text-[#94A8B6]">
              / {snapshot.activeModulesCount} ({snapshot.totalPlannedModulesCount} {t('کل نقشه', 'mapped')})
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722] p-4 space-y-1">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('آمادگی نقش شغلی منتخب', 'Selected Career Readiness')}
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-[#986921] dark:text-[#E1AE5F]">
            {snapshot.roleReadinessPct}%
          </div>
          <div className="text-xs text-[#4A6170] dark:text-[#B9C8D3] truncate">
            {uiLang === 'fa' ? activeCareerRole.titleFa : activeCareerRole.titleEn}
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722] p-4 space-y-1">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('اسناد مرجع راستی‌آزمایی‌شده', 'Verified Reference Docs')}
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-[#173B59] dark:text-white">
            {snapshot.reviewedSourceIds.length}{' '}
            <span className="text-sm font-normal text-[#647783] dark:text-[#94A8B6]">
              / {snapshot.totalVerifiedSources} {t('مطالعه‌شده', 'reviewed')}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722] p-4 space-y-1">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
            {t('کارگاه‌های عملی و آزمایشگاه‌ها', 'Workshops & Lab Modes')}
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-[#173B59] dark:text-white">
            {snapshot.completedWorkshopIds.length}{' '}
            <span className="text-sm font-normal text-[#647783] dark:text-[#94A8B6]">
              / {FAC10_WORKSHOPS.length} ({TOOL26_MODES.length} {t('آزمایشگاه فعال', 'labs')})
            </span>
          </div>
        </div>
      </div>

      {/* 3. Segmented Navigation Tabs (Clean Interactive Buttons) */}
      <div
        role="tablist"
        aria-label={t('بخش‌های داشبورد دانشکده مدیریت ساخت', 'Construction Dashboard Sections')}
        className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/15 dark:border-[#243B4E]"
      >
        {(
          [
            { id: 'dashboard', fa: 'نمای کلی، شایستگی‌ها و ابزارها', en: 'Overview, Competencies & Labs', icon: Compass },
            { id: 'skills', fa: 'مسیر یادگیری، درخت مهارت و SM-2', en: 'Learning Paths, Skill Tree & SM-2', icon: GitBranch },
            { id: 'tracks', fa: 'نقشه ۱۳ محور و ۳۴ درس (A–M)', en: '13-Track Map & 34 Courses', icon: Layers },
            { id: 'careers', fa: 'مسیرهای ۱۰گانه شغلی', en: '10 Career Tracks', icon: Briefcase },
            { id: 'workshops', fa: 'کارگاه‌های ۱۰گانه و اسناد مرجع', en: '10 Workshops & Verified Docs', icon: Library },
            { id: 'portfolio', fa: 'پروژه‌های جامع و Portfolio', en: 'Capstones & Portfolio', icon: FolderKanban },
            { id: 'assistant', fa: 'دستیار هوشمند آفلاین', en: 'Offline Smart Assistant', icon: Cpu },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-white dark:bg-[#173B59] text-[#173B59] dark:text-white shadow-xs'
                  : 'text-[#4A6170] dark:text-[#94A8B6] hover:text-[#173B59] dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{uiLang === 'fa' ? tab.fa : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: DASHBOARD OVERVIEW, COMPETENCIES & TOOL 26 QUICK LABS          */}
      {/* ===================================================================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-7">
          {/* Regulatory Transparency Notice */}
          <div className="rounded-xl border border-[#D49A42]/35 dark:border-[#D49A42]/30 bg-[#FDF9F1] dark:bg-[#182633] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#986921] dark:text-[#E1AE5F] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs sm:text-sm text-[#4A6170] dark:text-[#D5DFE6] leading-relaxed">
                <div className="font-bold text-[#173B59] dark:text-white">
                  {t(
                    'مرزبندی دقیق نسخه اسناد ایران و داده‌های فرضی آموزشی',
                    'Strict Version Locking & Hypothetical Data Labeling'
                  )}
                </div>
                <p>
                  {t(
                    'ابلاغیه رسمی راستی‌آزمایی‌شده برای فهارس بهای پایه، نسخه ۱۴۰۴ (مورخ ۱۴۰۳/۱۲/۲۹) است؛ نشریه ۵۵ تجدیدنظر سوم (۱۴۰۳/۵۶۹۴۵۰) و مبحث ۱۲ ویرایش پنجم (۱۴۰۳) جایگزین نسخه‌های ۱۳۸۳ و ۱۳۹۲ شده‌اند. نرخ‌های بازار یا شاخص‌های تمرینی همگی برچسب «فرضی/آموزشی» دارند و جایگزین استعلام رسمی یا مشاوره حقوقی نیستند.',
                    'Verified Price Lists currently reference the 1404 SH edition; Pub. 55 Rev. 3 (1403) and Nat. Code 12 Rev. 5 (1403) supersede prior editions. Practice rates/indices are explicitly labeled hypothetical and never substitute official circulars or legal advice.'
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('workshops')}
              className="shrink-0 px-3.5 py-2 rounded-lg border border-[#173B59]/25 dark:border-[#D49A42]/40 text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F] hover:bg-white dark:hover:bg-[#122333] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t('مشاهده شناسنامه اسناد', 'View Verified Registry')}
            </button>
          </div>

          {/* 6 Competency Clusters Progress */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-[#D49A42]" />
                <span>{t('پیشرفت ۶ خوشه شایستگی کلیدی (COMP-1 تا COMP-6)', 'Core Competency Progress (COMP-1 to COMP-6)')}</span>
              </h3>
              <span className="text-xs text-[#647783] dark:text-[#94A8B6]">
                {t('محاسبه‌شده بر اساس دروس تکمیل‌شده واقعی شما', 'Computed directly from your completed lessons')}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {FAC10_COMPETENCIES.map((comp) => {
                const prog = snapshot.competencyProgress[comp.id];
                return (
                  <div
                    key={comp.id}
                    className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
                      <span className="font-mono-tabular font-semibold">{comp.id} · {t('محورهای', 'Tracks')} {comp.tracks.join(', ')}</span>
                      <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#E1AE5F]">
                        {prog.done}/{prog.total} ({prog.pct}%)
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#173B59] dark:text-white">
                      {uiLang === 'fa' ? comp.titleFa : comp.titleEn}
                    </div>
                    <p className="text-xs text-[#4A6170] dark:text-[#94A8B6] leading-relaxed">
                      {uiLang === 'fa' ? comp.summaryFa : comp.summaryEn}
                    </p>
                    <div className="h-1.5 w-full rounded-full bg-[#E6ECF0] dark:bg-[#1B2F42] overflow-hidden">
                      <div
                        className="h-full bg-[#173B59] dark:bg-[#D49A42] transition-all"
                        style={{ width: `${prog.pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4 Mastery Levels Roadmap Summary */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <HardHat className="w-4 h-4 text-[#D49A42]" />
              <span>{t('سطوح ۴گانه تسلط از مبتدی تا مدیر پروژه و BIM', '4-Tier Mastery Progression')}</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {FAC10_LEVELS.map((lvl) => {
                const count = FAC10_MODULES.filter((m) => m.level === lvl.id).length;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => {
                      setSelectedLevel(lvl.id);
                      setSelectedTrack('ALL');
                      setActiveTab('tracks');
                    }}
                    className="text-start rounded-xl border border-[#647783]/20 dark:border-[#243B4E] hover:border-[#D49A42] bg-[#F4F6F8]/60 dark:bg-[#0B1722] p-4 space-y-1.5 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs text-[#647783] dark:text-[#94A8B6]">
                      <span className="font-mono-tabular font-semibold">{lvl.id}</span>
                      <span className="font-mono-tabular">{count} {t('درس', 'courses')}</span>
                    </div>
                    <div className="text-sm font-bold text-[#173B59] dark:text-white">
                      {uiLang === 'fa' ? lvl.titleFa : lvl.titleEn}
                    </div>
                    <p className="text-xs text-[#4A6170] dark:text-[#94A8B6] leading-relaxed">
                      {uiLang === 'fa' ? lvl.outcomeFa : lvl.outcomeEn}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Direct Launchers to Tool #26 Interactive Labs */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#D49A42]" />
                <span>{t('آزمایشگاه‌های محاسباتی فعال (ابزار ۲۶ — ۵ مد تعاملی)', 'Active Engineering Calculators (Tool #26)')}</span>
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {TOOL26_MODES.map((item) => (
                <button
                  key={item.mode}
                  type="button"
                  onClick={() => onOpenCalculatorMode(item.mode)}
                  className="text-start rounded-xl border border-[#647783]/20 dark:border-[#243B4E] hover:border-[#173B59] dark:hover:border-[#D49A42] bg-white dark:bg-[#0B1722] p-3.5 flex flex-col justify-between gap-2.5 transition-colors cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-[#173B59] dark:text-white">
                      {uiLang === 'fa' ? item.titleFa : item.titleEn}
                    </div>
                    <div className="text-xs text-[#4A6170] dark:text-[#94A8B6] leading-relaxed">
                      {uiLang === 'fa' ? item.subtitleFa : item.subtitleEn}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#986921] dark:text-[#E1AE5F]">
                    <span>{t('باز کردن آزمایشگاه', 'Open Lab')}</span>
                    <DirArrow className="w-3.5 h-3.5 shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: 13 TRACKS (A-M) & 34-MODULE CURRICULUM MAP                     */}
      {/* ===================================================================== */}
      {activeTab === 'tracks' && (
        <div className="space-y-5">
          {/* Filters Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#647783] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={moduleQuery}
                onChange={(e) => setModuleQuery(e.target.value)}
                placeholder={t('جست‌وجو بر اساس کد درس، عنوان یا مرجع (مثلاً 4311، فهرست‌بها، EVM)...', 'Search course code, title or standard (4311, EVM, BIM)...')}
                className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-sm text-[#173B59] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D49A42]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', 'L1', 'L2', 'L3', 'L4'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedLevel(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    selectedLevel === lvl
                      ? 'bg-[#173B59] text-white dark:bg-[#D49A42] dark:text-[#0B1722]'
                      : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#4A6170] dark:text-[#94A8B6] border border-[#647783]/20 dark:border-[#243B4E]'
                  }`}
                >
                  {lvl === 'ALL' ? t('همه سطوح', 'All Levels') : lvl}
                </button>
              ))}
            </div>
          </div>

          {/* 13 Track Selector Strip */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedTrack('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                selectedTrack === 'ALL'
                  ? 'bg-[#173B59] text-white dark:bg-[#D49A42] dark:text-[#0B1722]'
                  : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#4A6170] dark:text-[#94A8B6] border border-[#647783]/20 dark:border-[#243B4E]'
              }`}
            >
              {t('همه ۱۳ محور (۳۴ درس)', 'All 13 Tracks (34)')}
            </button>
            {FAC10_TRACKS.map((tr) => {
              const tp = snapshot.trackProgress[tr.id];
              const active = selectedTrack === tr.id;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setSelectedTrack(tr.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#173B59] text-white dark:bg-[#D49A42] dark:text-[#0B1722]'
                      : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#4A6170] dark:text-[#94A8B6] border border-[#647783]/20 dark:border-[#243B4E]'
                  }`}
                >
                  {tr.id} · {uiLang === 'fa' ? tr.titleFa : tr.titleEn} ({tp.total})
                </button>
              );
            })}
          </div>

          {/* Course Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredModules.map((mod) => {
              const hasActiveLesson = Boolean(mod.existingLessonId && lessonsMap[mod.existingLessonId]);
              const isCompleted = Boolean(
                mod.existingLessonId && snapshot.completedLessonIds.includes(mod.existingLessonId)
              );
              const isBookmarked = Boolean(
                mod.existingLessonId && snapshot.bookmarkedIds.includes(mod.existingLessonId)
              );
              const trackMeta = FAC10_TRACKS.find((tr) => tr.id === mod.trackId);

              return (
                <div
                  key={mod.code}
                  className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-4 flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-2">
                    {/* Unboxed Quiet Metadata Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#E1AE5F]">
                          {mod.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{mod.level}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {t('محور', 'Track')} {mod.trackId}:{' '}
                          {trackMeta ? (uiLang === 'fa' ? trackMeta.titleFa : trackMeta.titleEn) : ''}
                        </span>
                      </div>
                      <span
                        className={`font-semibold ${
                          isCompleted
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : hasActiveLesson
                            ? 'text-[#173B59] dark:text-[#7DB4DD]'
                            : 'text-[#647783] dark:text-[#94A8B6]'
                        }`}
                      >
                        {isCompleted
                          ? t('تکمیل‌شده', 'Completed')
                          : hasActiveLesson
                          ? t('درس فعال', 'Active Lesson')
                          : t(`فاز اجرایی ${mod.targetExecPhase}`, `Exec. Phase ${mod.targetExecPhase}`)}
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white leading-snug">
                      {uiLang === 'fa' ? mod.titleFa : mod.titleEn}
                    </h4>

                    {langMode === 'bi' && (
                      <div className="text-xs text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                        {mod.titleEn}
                      </div>
                    )}

                    <div className="text-xs text-[#4A6170] dark:text-[#B9C8D3] space-y-1">
                      <div>
                        <span className="font-semibold text-[#173B59] dark:text-[#D5DFE6]">
                          {t('منابع مرجع:', 'Key Sources:')}{' '}
                        </span>
                        <span>{mod.keyRefs.join(' · ')}</span>
                      </div>
                      {mod.prereqCodes.length > 0 && (
                        <div>
                          <span className="font-semibold text-[#173B59] dark:text-[#D5DFE6]">
                            {t('پیش‌نیاز درون‌دانشکده:', 'Prerequisites:')}{' '}
                          </span>
                          <span className="font-mono-tabular">{mod.prereqCodes.join('، ')}</span>
                        </div>
                      )}
                      {mod.crossFacultyPrereqs && mod.crossFacultyPrereqs.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <span className="font-semibold text-[#173B59] dark:text-[#D5DFE6]">
                            {t('پیوند بین‌دانشکده‌ای:', 'Cross-Faculty:')}{' '}
                          </span>
                          {mod.crossFacultyPrereqs.map((cf) => (
                            <button
                              key={`${mod.code}-${cf.facultyId}`}
                              type="button"
                              onClick={() => onOpenCrossFacultyLesson?.(cf.facultyId)}
                              className="text-xs underline underline-offset-2 text-[#173B59] dark:text-[#7DB4DD] hover:text-[#D49A42] cursor-pointer"
                            >
                              {uiLang === 'fa' ? cf.labelFa : cf.labelEn}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Functional Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
                    {hasActiveLesson && mod.existingLessonId ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenLesson(mod.existingLessonId!)}
                          className="inline-flex items-center justify-between gap-2 flex-1 px-3 py-2 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#102B42] text-white cursor-pointer"
                        >
                          <span>{t('ورود به درسنامه ۱۶بخشی', 'Open Lesson')}</span>
                          <DirArrow className="w-3.5 h-3.5 shrink-0" />
                        </button>
                        <button
                          type="button"
                          aria-label={t('تغییر وضعیت تکمیل درس', 'Toggle lesson completion')}
                          onClick={() => toggleLessonCompleted(mod.existingLessonId!)}
                          className={`p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                            isCompleted
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'border-[#647783]/25 dark:border-[#243B4E] text-[#647783] dark:text-[#94A8B6] hover:text-[#173B59]'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={t('نشانه‌گذاری درس', 'Bookmark lesson')}
                          onClick={() => toggleLessonBookmark(mod.existingLessonId!)}
                          className={`p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                            isBookmarked
                              ? 'border-[#D49A42]/50 bg-[#D49A42]/10 text-[#986921] dark:text-[#E1AE5F]'
                              : 'border-[#647783]/25 dark:border-[#243B4E] text-[#647783] dark:text-[#94A8B6] hover:text-[#173B59]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <div className="text-xs text-[#647783] dark:text-[#94A8B6] flex-1">
                        {t(
                          `ساختار و اهداف تاییدشده در نقشه فاز ۲ · زمان تولید محتوای تفصیلی: فاز اجرایی ${mod.targetExecPhase}`,
                          `Approved in Phase 2 curriculum map · Full module scheduled for Execution Phase ${mod.targetExecPhase}`
                        )}
                      </div>
                    )}

                    {mod.linkedConstructionMode && (
                      <button
                        type="button"
                        onClick={() => onOpenCalculatorMode(mod.linkedConstructionMode)}
                        className="px-3 py-2 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] hover:border-[#D49A42] bg-white dark:bg-[#122333] text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F] cursor-pointer whitespace-nowrap"
                      >
                        {t('ابزار محاسبه', 'Open Lab')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: 10 CAREER ROLES & PORTFOLIO PATHS                              */}
      {/* ===================================================================== */}
      {activeTab === 'careers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Role Selector */}
          <div className="lg:col-span-4 space-y-2">
            <div className="text-xs font-semibold text-[#647783] dark:text-[#94A8B6] pb-1">
              {t('نقش شغلی هدف خود را انتخاب کنید (ذخیره در مرورگر)', 'Select your target career role (saved locally)')}
            </div>
            {FAC10_CAREER_ROLES.map((role, idx) => {
              const selected = role.id === activeCareerRole.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => saveFac10ActiveRoleId(role.id)}
                  className={`w-full text-start rounded-xl border p-3.5 transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                    selected
                      ? 'border-[#173B59] dark:border-[#D49A42] bg-[#173B59] dark:bg-[#173B59] text-white'
                      : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-[#173B59] dark:text-white hover:border-[#D49A42]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className={`text-[11px] font-mono-tabular ${selected ? 'text-[#E1AE5F]' : 'text-[#647783] dark:text-[#94A8B6]'}`}>
                      {String(idx + 1).padStart(2, '0')} · {role.requiredModuleCodes.length} {t('درس مرتبط', 'courses')}
                    </div>
                    <div className="text-sm font-bold truncate">
                      {uiLang === 'fa' ? role.titleFa : role.titleEn}
                    </div>
                  </div>
                  <DirArrow className="w-4 h-4 shrink-0" />
                </button>
              );
            })}
          </div>

          {/* Right Role Details Panel */}
          <div className="lg:col-span-8 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#647783]/15 dark:border-[#243B4E]">
              <div className="space-y-1">
                <div className="text-xs text-[#986921] dark:text-[#E1AE5F] font-semibold">
                  {t('مسیر شغلی منتخب در داشبورد شما', 'Active Career Focus on Dashboard')}
                </div>
                <h3 className="text-xl font-bold text-[#173B59] dark:text-white">
                  {uiLang === 'fa' ? activeCareerRole.titleFa : activeCareerRole.titleEn}
                </h3>
                <p className="text-sm text-[#4A6170] dark:text-[#B9C8D3]">
                  {uiLang === 'fa' ? activeCareerRole.focusFa : activeCareerRole.focusEn}
                </p>
              </div>
              <div className="text-end shrink-0">
                <div className="text-xs text-[#647783] dark:text-[#94A8B6]">
                  {t('آمادگی فعلی بر اساس دروس پاس‌شده', 'Current Readiness')}
                </div>
                <div className="text-2xl font-bold font-mono-tabular text-[#173B59] dark:text-[#E1AE5F]">
                  {snapshot.roleReadinessPct}%
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#173B59] dark:text-white">
                  {t('مهارت‌های ضروری نقش', 'Essential Role Skills')}
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[#4A6170] dark:text-[#B9C8D3] list-disc ps-5">
                  {(uiLang === 'fa' ? activeCareerRole.coreSkillsFa : activeCareerRole.coreSkillsEn).map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-[#173B59] dark:text-white">
                  {t('اسناد و استانداردهای کلیدی', 'Primary Reference Documents')}
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[#4A6170] dark:text-[#B9C8D3] list-disc ps-5">
                  {(uiLang === 'fa' ? activeCareerRole.keyDocumentsFa : activeCareerRole.keyDocumentsEn).map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#647783]/15 dark:border-[#243B4E] text-xs sm:text-sm">
              <div className="space-y-1">
                <div className="font-bold text-[#173B59] dark:text-white">
                  {t('نرم‌افزارها (به همراه جایگزین رایگان/آزاد)', 'Software Stack & Free Alternatives')}
                </div>
                <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                  {uiLang === 'fa'
                    ? activeCareerRole.softwarePaidAndFreeFa
                    : activeCareerRole.softwarePaidAndFreeEn}
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="font-bold text-[#173B59] dark:text-white">
                  {t('نمونه‌کار قابل ارائه (Portfolio Artifact)', 'Portfolio Deliverable')}
                </div>
                <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                  {uiLang === 'fa'
                    ? activeCareerRole.portfolioArtifactFa
                    : activeCareerRole.portfolioArtifactEn}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('portfolio')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#986921] dark:text-[#E1AE5F] hover:underline cursor-pointer"
                >
                  <span>{t('ساخت و ثبت مستندات این نقش در استودیو Portfolio', 'Build Role Artifact in Portfolio Studio')}</span>
                  <DirArrow className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>

            {/* Required Courses Quick Launcher */}
            <div className="space-y-2 pt-3 border-t border-[#647783]/15 dark:border-[#243B4E]">
              <div className="text-xs font-bold text-[#173B59] dark:text-white">
                {t('دروس مورد نیاز این نقش شغلی:', 'Required Courses in This Track:')}
              </div>
              <div className="flex flex-wrap gap-2">
                {activeCareerRole.requiredModuleCodes.map((code) => {
                  const mod = FAC10_MODULES.find((m) => m.code === code);
                  if (!mod) return null;
                  const canOpen = Boolean(mod.existingLessonId && lessonsMap[mod.existingLessonId]);
                  const done = Boolean(
                    mod.existingLessonId && snapshot.completedLessonIds.includes(mod.existingLessonId)
                  );
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        if (canOpen && mod.existingLessonId) {
                          onOpenLesson(mod.existingLessonId);
                        } else {
                          setSelectedTrack(mod.trackId);
                          setSelectedLevel('ALL');
                          setModuleQuery(mod.code);
                          setActiveTab('tracks');
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        done
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : canOpen
                          ? 'border-[#173B59]/30 dark:border-[#D49A42]/40 bg-white dark:bg-[#122333] text-[#173B59] dark:text-white hover:border-[#D49A42]'
                          : 'border-[#647783]/25 dark:border-[#243B4E] bg-white/60 dark:bg-[#122333] text-[#647783] dark:text-[#94A8B6]'
                      }`}
                    >
                      {mod.code} · {uiLang === 'fa' ? mod.titleFa.split('،')[0] : mod.titleEn.split(',')[0]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: 10 WORKSHOPS & VERIFIED SOURCE REGISTRY                        */}
      {/* ===================================================================== */}
      {activeTab === 'workshops' && (
        <div className="space-y-7">
          {/* 10 Practical Workshops */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#D49A42]" />
                <span>{t('۱۰ کارگاه عملی دانشکده (با تفکیک داده فرضی و رسمی)', '10 Practical Workshops')}</span>
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                  {snapshot.completedWorkshopIds.length} / {FAC10_WORKSHOPS.length}{' '}
                  {t('علامت‌گذاری‌شده', 'tracked')}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('portfolio')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#173B59]/25 dark:border-[#D49A42]/40 text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F] hover:border-[#D49A42] cursor-pointer whitespace-nowrap"
                >
                  <FolderKanban className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('تلفیق در پروژه‌های جامع (فاز ۱۴)', 'Open Capstone Portfolio')}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {FAC10_WORKSHOPS.map((ws) => {
                const isDone = snapshot.completedWorkshopIds.includes(ws.id);
                return (
                  <div
                    key={ws.id}
                    className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
                        <span className="font-mono-tabular">
                          {t(`کارگاه ${ws.num}`, `WS ${ws.num}`)} · {t(`فاز اجرایی ${ws.targetExecPhase}`, `Exec. Phase ${ws.targetExecPhase}`)}
                        </span>
                        <span className="text-[#986921] dark:text-[#E1AE5F]">
                          {uiLang === 'fa' ? ws.dataOriginLabelFa : ws.dataOriginLabelEn}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-[#173B59] dark:text-white">
                        {uiLang === 'fa' ? ws.titleFa : ws.titleEn}
                      </div>
                      <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3]">
                        {t('خروجی:', 'Deliverable:')}{' '}
                        {uiLang === 'fa' ? ws.deliverableFa : ws.deliverableEn}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#647783]/15 dark:border-[#243B4E]">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleFac10WorkshopDone(ws.id)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                            isDone
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] text-[#173B59] dark:text-white'
                          }`}
                        >
                          {isDone ? t('ثبت تکمیل کارگاه', 'Marked Done') : t('علامت‌گذاری تمرین', 'Mark Practiced')}
                        </button>
                        {ws.id === 'ws_01_qto' && (
                          <button
                            type="button"
                            onClick={() => setOpenWorkshop1Lab((v) => !v)}
                            className="px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#D49A42] text-white dark:text-[#0B1722] text-xs font-semibold cursor-pointer"
                          >
                            {openWorkshop1Lab
                              ? t('بستن میز کار کارگاه ۱', 'Hide Workshop 1 Lab')
                              : t('بازکردن کارگاه ۱ (ریزمتره و مغایرت)', 'Launch Workshop 1 Lab')}
                          </button>
                        )}
                        {ws.id === 'ws_02_estimate' && (
                          <button
                            type="button"
                            onClick={() => setOpenWorkshop2Lab((v) => !v)}
                            className="px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#D49A42] text-white dark:text-[#0B1722] text-xs font-semibold cursor-pointer"
                          >
                            {openWorkshop2Lab
                              ? t('بستن میز کار کارگاه ۲', 'Hide Workshop 2 Lab')
                              : t('بازکردن کارگاه ۲ (برآورد فهرست ۱۴۰۴)', 'Launch Workshop 2 Lab')}
                          </button>
                        )}
                        {ws.id === 'ws_03_unit_rate' && (
                          <button
                            type="button"
                            onClick={() => setOpenWorkshop3Lab((v) => !v)}
                            className="px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#D49A42] text-white dark:text-[#0B1722] text-xs font-semibold cursor-pointer"
                          >
                            {openWorkshop3Lab
                              ? t('بستن میز کار کارگاه ۳', 'Hide Workshop 3 Lab')
                              : t('بازکردن کارگاه ۳ (تجزیه‌بها و ۹۶/۱۲۳۲۵۷۹)', 'Launch Workshop 3 Lab')}
                          </button>
                        )}
                        {ws.id === 'ws_04_escalation' && (
                          <button
                            type="button"
                            onClick={() => setOpenWorkshop4Lab((v) => !v)}
                            className="px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#D49A42] text-white dark:text-[#0B1722] text-xs font-semibold cursor-pointer"
                          >
                            {openWorkshop4Lab
                              ? t('بستن میز کار کارگاه ۴', 'Hide Workshop 4 Lab')
                              : t('بازکردن کارگاه ۴ (کاربرگ تعدیل ۱۰۱/۱۷۳۰۷۳)', 'Launch Workshop 4 Lab')}
                          </button>
                        )}
                        {ws.id === 'ws_05_billing' && (
                          <button
                            type="button"
                            onClick={() => setOpenWorkshop5Lab((v) => !v)}
                            className="px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#D49A42] text-white dark:text-[#0B1722] text-xs font-semibold cursor-pointer"
                          >
                            {openWorkshop5Lab
                              ? t('بستن میز کار کارگاه ۵', 'Hide Workshop 5 Lab')
                              : t('بازکردن کارگاه ۵ (صورت‌وضعیت و کسورات)', 'Launch Workshop 5 Lab')}
                          </button>
                        )}
                        {ws.id === 'ws_06_control' && (
                          <button
                            type="button"
                            onClick={() => setOpenWorkshop6Lab((v) => !v)}
                            className="px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#D49A42] text-white dark:text-[#0B1722] text-xs font-semibold cursor-pointer"
                          >
                            {openWorkshop6Lab
                              ? t('بستن میز کار کارگاه ۶', 'Hide Workshop 6 Lab')
                              : t('بازکردن کارگاه ۶ (CPM، منحنی S و EVM)', 'Launch Workshop 6 Lab')}
                          </button>
                        )}
                        {ws.id === 'ws_07_tender' && (
                          <button
                            type="button"
                            onClick={() => setOpenWorkshop7Lab((v) => !v)}
                            className="px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#D49A42] text-white dark:text-[#0B1722] text-xs font-semibold cursor-pointer"
                          >
                            {openWorkshop7Lab
                              ? t('بستن میز کار کارگاه ۷', 'Hide Workshop 7 Lab')
                              : t('بازکردن کارگاه ۷ (مناقصه دوپاکتی)', 'Launch Workshop 7 Lab')}
                          </button>
                        )}
                        {ws.id === 'ws_08_claims' && (
                          <button
                            type="button"
                            onClick={() => setOpenWorkshop8Lab((v) => !v)}
                            className="px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#D49A42] text-white dark:text-[#0B1722] text-xs font-semibold cursor-pointer"
                          >
                            {openWorkshop8Lab
                              ? t('بستن میز کار کارگاه ۸', 'Hide Workshop 8 Lab')
                              : t('بازکردن کارگاه ۸ (ادعا و تاخیر SCL)', 'Launch Workshop 8 Lab')}
                          </button>
                        )}
                        {ws.id === 'ws_09_site' && (
                          <button
                            type="button"
                            onClick={() => setOpenWorkshop9Lab((v) => !v)}
                            className="px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#D49A42] text-white dark:text-[#0B1722] text-xs font-semibold cursor-pointer"
                          >
                            {openWorkshop9Lab
                              ? t('بستن میز کار کارگاه ۹', 'Hide Workshop 9 Lab')
                              : t('بازکردن کارگاه ۹ (کارگاه، Lean PPC و NCR)', 'Launch Workshop 9 Lab')}
                          </button>
                        )}
                        {ws.id === 'ws_10_bim' && (
                          <button
                            type="button"
                            onClick={() => setOpenWorkshop10Lab((v) => !v)}
                            className="px-3 py-1.5 rounded-lg bg-[#173B59] dark:bg-[#D49A42] text-white dark:text-[#0B1722] text-xs font-semibold cursor-pointer"
                          >
                            {openWorkshop10Lab
                              ? t('بستن میز کار کارگاه ۱۰', 'Hide Workshop 10 Lab')
                              : t('بازکردن کارگاه ۱۰ (BIM 4D/5D و آشتی مقادیر)', 'Launch Workshop 10 Lab')}
                          </button>
                        )}
                        {ws.linkedConstructionMode && (
                          <button
                            type="button"
                            onClick={() => onOpenCalculatorMode(ws.linkedConstructionMode)}
                            className="px-3 py-1.5 rounded-lg border border-[#173B59]/25 dark:border-[#D49A42]/35 text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F] cursor-pointer"
                          >
                            {t('شبیه‌ساز ابزار ۲۶', 'Tool #26 Lab')}
                          </button>
                        )}
                      </div>
                      <span className="text-[11px] font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                        {ws.moduleCodes.join(' · ')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {openWorkshop1Lab && (
              <div className="pt-2">
                <ConstructionTakeoffLab
                  langMode={langMode}
                  defaultTab="concrete_bbs_qto"
                  embeddedInWorkshop
                  onOpenCalculatorMode={() => onOpenCalculatorMode('takeoff_concrete')}
                />
              </div>
            )}
            {openWorkshop2Lab && (
              <div className="pt-2">
                <ConstructionPriceListLab
                  langMode={langMode}
                  defaultTab="pl_workshop2_boq"
                  embeddedInWorkshop
                  onOpenCalculatorMode={() => onOpenCalculatorMode('takeoff_concrete')}
                />
              </div>
            )}
            {openWorkshop3Lab && (
              <div className="pt-2">
                <ConstructionEstimatingLab
                  langMode={langMode}
                  defaultTab="unit_rate_96"
                  embeddedInWorkshop
                  onOpenCalculatorMode={() => onOpenCalculatorMode('earned_value')}
                />
              </div>
            )}
            {openWorkshop4Lab && (
              <div className="pt-2">
                <ConstructionEscalationLab
                  langMode={langMode}
                  defaultTab="esc_workshop4_sheet"
                  embeddedInWorkshop
                  onOpenCalculatorMode={() => onOpenCalculatorMode('earned_value')}
                />
              </div>
            )}
            {openWorkshop5Lab && (
              <div className="pt-2">
                <ConstructionBillingLab
                  langMode={langMode}
                  defaultTab="bill_workshop5_sheet"
                  embeddedInWorkshop
                  onOpenCalculatorMode={() => onOpenCalculatorMode('earned_value')}
                />
              </div>
            )}
            {openWorkshop6Lab && (
              <div className="pt-2">
                <ConstructionPlanningControlLab
                  langMode={langMode}
                  defaultTab="plan_workshop6_evm"
                  embeddedInWorkshop
                  onOpenCalculatorMode={(mode) => onOpenCalculatorMode(mode || 'earned_value')}
                />
              </div>
            )}
            {openWorkshop7Lab && (
              <div className="pt-2">
                <ConstructionContractsLab
                  langMode={langMode}
                  defaultTab="con_delivery_tender"
                  embeddedInWorkshop
                  onOpenCalculatorMode={() => onOpenCalculatorMode('earned_value')}
                />
              </div>
            )}
            {openWorkshop8Lab && (
              <div className="pt-2">
                <ConstructionContractsLab
                  langMode={langMode}
                  defaultTab="con_workshop8_claims"
                  embeddedInWorkshop
                  onOpenCalculatorMode={() => onOpenCalculatorMode('cpm_pert')}
                />
              </div>
            )}
            {openWorkshop9Lab && (
              <div className="pt-2">
                <ConstructionSiteExecutionLab
                  langMode={langMode}
                  defaultTab="site_workshop9_lean"
                  embeddedInWorkshop
                  onOpenCalculatorMode={(mode) => onOpenCalculatorMode(mode || 'equipment_prod')}
                />
              </div>
            )}
            {openWorkshop10Lab && (
              <div className="pt-2">
                <ConstructionBimInfoLab
                  langMode={langMode}
                  defaultTab="bim_5d_audit_ws10"
                  embeddedInWorkshop
                  onOpenCalculatorMode={(mode) => onOpenCalculatorMode(mode || 'takeoff_concrete')}
                />
              </div>
            )}
          </div>

          {/* Verified Regulatory & Academic Source Registry */}
          <div className="space-y-3 pt-4 border-t border-[#647783]/15 dark:border-[#243B4E]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-base font-bold text-[#173B59] dark:text-white flex items-center gap-2">
                <Library className="w-4 h-4 text-[#D49A42]" />
                <span>{t('کتابخانه منابع رسمی ایران و جهان (شناسه، وضعیت اعتبار و لینک مرجع)', 'Verified Iranian & Global Source Registry')}</span>
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#647783] absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
                  <input
                    type="search"
                    value={sourceQuery}
                    onChange={(e) => setSourceQuery(e.target.value)}
                    placeholder={t('جست‌وجوی بخشنامه یا استاندارد...', 'Search code or standard...')}
                    className="ps-8 pe-3 py-1.5 rounded-lg border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722] text-xs text-[#173B59] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D49A42]"
                  />
                </div>
                {(['ALL', 'IR', 'INTL'] as const).map((reg) => (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setSourceRegion(reg)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      sourceRegion === reg
                        ? 'bg-[#173B59] text-white dark:bg-[#D49A42] dark:text-[#0B1722]'
                        : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#4A6170] dark:text-[#94A8B6] border border-[#647783]/20 dark:border-[#243B4E]'
                    }`}
                  >
                    {reg === 'ALL' ? t('همه', 'All') : reg === 'IR' ? t('ایران', 'Iran') : t('جهانی', 'Global')}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredSources.map((src) => {
                const reviewed = snapshot.reviewedSourceIds.includes(src.id);
                return (
                  <div
                    key={src.id}
                    className="rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
                        <span className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#E1AE5F]">
                          {src.codeOrIsbn}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{uiLang === 'fa' ? src.issuerFa : src.issuerEn}</span>
                        <span aria-hidden="true">·</span>
                        <span>{uiLang === 'fa' ? src.editionYearFa : src.editionYearEn}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                          {uiLang === 'fa' ? src.validityLabelFa : src.validityLabelEn}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-[#173B59] dark:text-white">
                        {uiLang === 'fa' ? src.titleFa : src.titleEn}
                      </div>
                      <p className="text-xs text-[#4A6170] dark:text-[#94A8B6] leading-relaxed">
                        {uiLang === 'fa' ? src.noteFa : src.noteEn}{' '}
                        <span className="font-mono-tabular text-[#647783]">
                          ({t('بررسی:', 'Verified:')} {src.verifiedDate})
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleFac10ReviewedSource(src.id)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                          reviewed
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'border-[#647783]/25 dark:border-[#243B4E] text-[#4A6170] dark:text-[#B9C8D3]'
                        }`}
                      >
                        {reviewed ? t('مطالعه‌شده', 'Reviewed') : t('ثبت مطالعه', 'Mark Read')}
                      </button>
                      <a
                        href={src.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#173B59]/25 dark:border-[#243B4E] text-xs font-semibold text-[#173B59] dark:text-[#7DB4DD] hover:border-[#D49A42] whitespace-nowrap"
                      >
                        <span>{t('مرجع رسمی', 'Official Link')}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2 (EXEC PHASE 2): SKILL TREE, SM-2 ACTIVE RECALL & MISTAKES   */}
      {/* ================================================================= */}
      {activeTab === 'skills' && (
        <ConstructionSkillTreePanel
          langMode={langMode}
          lessonsMap={lessonsMap}
          learning={learning}
          onOpenLesson={onOpenLesson}
          onOpenCalculatorMode={onOpenCalculatorMode}
          onOpenCrossFacultyLesson={onOpenCrossFacultyLesson}
          onFocusModuleCode={(code) => {
            setSelectedTrack('ALL');
            setSelectedLevel('ALL');
            setModuleQuery(code);
            setActiveTab('tracks');
          }}
        />
      )}

      {/* ================================================================= */}
      {/* TAB 6 (EXEC PHASE 14): PRACTICAL CAPSTONE PROJECTS & PORTFOLIO    */}
      {/* ================================================================= */}
      {activeTab === 'portfolio' && (
        <ConstructionPortfolioStudio
          langMode={langMode}
          snapshot={snapshot}
          lessonsMap={lessonsMap}
          onOpenLesson={onOpenLesson}
          onOpenWorkshop={openWorkshopLauncher}
          onOpenCalculatorMode={onOpenCalculatorMode}
        />
      )}

      {/* ================================================================= */}
      {/* TAB 7 (EXEC PHASE 15): 100% OFFLINE ZERO-API SMART ASSISTANT      */}
      {/* ================================================================= */}
      {activeTab === 'assistant' && (
        <ConstructionOfflineAssistant
          langMode={langMode}
          lessonsMap={lessonsMap}
          snapshot={snapshot}
          learning={learning}
          onOpenLesson={onOpenLesson}
          onOpenWorkshop={openWorkshopLauncher}
          onOpenCalculatorMode={onOpenCalculatorMode}
        />
      )}
    </section>
  );
};
