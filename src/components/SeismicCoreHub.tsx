import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  FlaskConical,
  GraduationCap,
  Layers,
  Link2,
  Search,
  Table2,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import type { StandardUniversityLesson } from '../data/university_lessons_types';
import type { FacultyAssetTarget } from '../data/university_faculties';
import type { SeismicModeId } from '../lib/seismic_calculator';
import {
  CHOPRA_CHAPTER_REGISTRY,
  CHOPRA_COURSE_ARCHITECTURE,
  CHOPRA_CROSS_FACULTY_LINKS,
  CHOPRA_TRACKING_MATRIX,
  FAC07_EXISTING_LESSON_RECONCILIATION,
  getChopraMatrixSummary,
  type ChopraPartId,
} from '../data/chopra_tracking_matrix';
import {
  computeChopraCourseProgress,
  readCompletedLessonIds,
  readLastStudiedLesson,
  STUDY_PROGRESS_EVENT,
} from '../lib/study_progress';

type SeismicHubTabId = 'roadmap' | 'links' | 'matrix' | 'applied';

interface SeismicCoreHubProps {
  langMode: LangMode;
  lessonsMap: Record<string, StandardUniversityLesson>;
  onOpenLesson: (lessonId: string) => void;
  onOpenCrossFacultyLesson: (facultyId: string, lessonId: string) => void;
  onOpenCalculatorMode: (calcId: 'seismic_lab' | 'frame_2d' | 'chopra_dynamics', seismicMode?: SeismicModeId) => void;
  onNavigateAsset?: (target: FacultyAssetTarget) => void;
}

const PART_FILTER_OPTIONS: { id: 'all' | ChopraPartId; fa: string; en: string }[] = [
  { id: 'all', fa: 'همه ۲۶ گره (۲۳ فصل + ضمائم)', en: 'All 26 Nodes (23 Ch. + App.)' },
  { id: 'part1_sdof', fa: 'بخش ۱ · SDOF (فصل ۱–۸)', en: 'Part I · SDOF (Ch. 1–8)' },
  { id: 'part2_mdof', fa: 'بخش ۲ · MDOF (فصل ۹–۱۸)', en: 'Part II · MDOF (Ch. 9–18)' },
  { id: 'part3_buildings', fa: 'بخش ۳ · ساختمان‌ها (فصل ۱۹–۲۳)', en: 'Part III · Buildings (Ch. 19–23)' },
  { id: 'appendices', fa: 'ضمائم A، B، C و نمایه', en: 'Appendices A, B, C & Index' },
];

const STATUS_BADGE_FA: Record<string, string> = {
  completed: 'تکمیل‌شده',
  in_progress: 'در حال تکمیل',
  existing_partial: 'پوشش جزئی موجود',
  not_started: 'در برنامه فازهای ۳–۸',
};

export const SeismicCoreHub: React.FC<SeismicCoreHubProps> = ({
  langMode,
  lessonsMap,
  onOpenLesson,
  onOpenCrossFacultyLesson,
  onOpenCalculatorMode,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeTab, setActiveTab] = useState<SeismicHubTabId>('roadmap');
  const [partFilter, setPartFilter] = useState<'all' | ChopraPartId>('all');
  const [query, setQuery] = useState<string>('');
  const [matrixPartFilter, setMatrixPartFilter] = useState<'all' | ChopraPartId>('part1_sdof');
  const [matrixQuery, setMatrixQuery] = useState<string>('');
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [lastLessonId, setLastLessonId] = useState<string | null>(null);

  useEffect(() => {
    const hydrate = () => {
      setCompletedIds(readCompletedLessonIds());
      const last = readLastStudiedLesson();
      setLastLessonId(last && last.facultyId === 'fac07' ? last.lessonId : null);
    };
    hydrate();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, hydrate);
      return () => window.removeEventListener(STUDY_PROGRESS_EVENT, hydrate);
    }
    return undefined;
  }, []);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const courseProgress = useMemo(() => computeChopraCourseProgress(completedIds), [completedIds]);
  const matrixSummary = useMemo(() => getChopraMatrixSummary(), []);

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHOPRA_CHAPTER_REGISTRY.filter((ch) => {
      if (partFilter !== 'all' && ch.partId !== partFilter) return false;
      if (!q) return true;
      return (
        ch.code.toLowerCase().includes(q) ||
        ch.titleFa.toLowerCase().includes(q) ||
        ch.titleEn.toLowerCase().includes(q) ||
        (ch.chapterAppendix?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [partFilter, query]);

  const filteredMatrixRows = useMemo(() => {
    const q = matrixQuery.trim().toLowerCase();
    return CHOPRA_TRACKING_MATRIX.filter((r) => {
      if (matrixPartFilter !== 'all' && r.partId !== matrixPartFilter) return false;
      if (!q) return true;
      return (
        r.subsectionNumber.toLowerCase().includes(q) ||
        r.subsectionTitleFa.toLowerCase().includes(q) ||
        r.subsectionTitleEn.toLowerCase().includes(q) ||
        r.chapterTitleFa.toLowerCase().includes(q) ||
        r.targetLessonId.toLowerCase().includes(q)
      );
    });
  }, [matrixPartFilter, matrixQuery]);

  const subsectionCountByLesson = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of CHOPRA_TRACKING_MATRIX) {
      map.set(r.targetLessonId, (map.get(r.targetLessonId) || 0) + 1);
    }
    return map;
  }, []);

  const lastLessonMeta = lastLessonId ? lessonsMap[lastLessonId] : null;

  return (
    <section
      id="chopra-course"
      className="bg-white dark:bg-[#122333] border border-rose-200/80 dark:border-rose-900/50 rounded-2xl p-5 sm:p-7 space-y-6"
    >
      {/* Course Identity Header (Integrated inside fac07 — NOT a standalone platform) */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>
              {t(
                `${CHOPRA_COURSE_ARCHITECTURE.universityNameFa} · دانشکده هفتم (${CHOPRA_COURSE_ARCHITECTURE.ownerFacultyCode}) · ${CHOPRA_COURSE_ARCHITECTURE.departmentFa}`,
                `Civil Engineering University · Faculty 7 (${CHOPRA_COURSE_ARCHITECTURE.ownerFacultyCode}) · ${CHOPRA_COURSE_ARCHITECTURE.departmentEn}`
              )}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
            {langMode === 'en'
              ? CHOPRA_COURSE_ARCHITECTURE.courseTitleEn
              : CHOPRA_COURSE_ARCHITECTURE.courseTitleFa}
          </h2>
          {langMode !== 'en' && (
            <div className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400" dir="ltr">
              {CHOPRA_COURSE_ARCHITECTURE.courseTitleEn} — Anil K. Chopra (4th Edition, 2012)
            </div>
          )}

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {t(
              'مسیر آموزشی پیوسته و رسمی کتاب چوپرا (ویرایش چهارم) شامل تمام ۲۳ فصل، ۵ ضمیمه فصلی و ضمائم A، B، C در ساختار دانشکده زلزله؛ با پیوند دوطرفه به دانشکده تحلیل سازه (و بخش اجزای محدود)، مکانیک خاک، بتن، فولاد و سازه‌های خاص و حفظ کامل داده‌ها و دروس موجود.',
              'Integrated 23-chapter + appendices course based on Chopra 4th Edition inside Faculty 7, with bidirectional cross-faculty links to Structural Analysis & FEM, Geotech, Concrete, Steel, and Special Structures.'
            )}
          </p>
        </div>

        {/* Live Progress Card (reads unified localStorage) */}
        <div className="shrink-0 w-full lg:w-72 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-[#0B1722] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
            <span>{t('پیشرفت درس جامع چوپرا', 'Chopra Course Progress')}</span>
            <span className="font-mono-tabular text-rose-700 dark:text-rose-300">
              {courseProgress.completedTotal} / {courseProgress.totalCanonicalNodes} ({courseProgress.overallPercent}%)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-rose-600 dark:bg-rose-500 transition-all"
              style={{ width: `${courseProgress.overallPercent}%` }}
            />
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
            <span>{t('۲۳ فصل + ۵ ضمیمه فصلی', '23 Ch. + 5 Ch. App.')}</span>
            <span>{t(`${matrixSummary.totalTrackedSubsections} زیربخش ثبت‌شده`, `${matrixSummary.totalTrackedSubsections} Subsections`)}</span>
          </div>
          {lastLessonMeta && lastLessonId && (
            <button
              type="button"
              onClick={() => onOpenLesson(lastLessonId)}
              className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors"
            >
              <span className="truncate">
                {t(`ادامه: ${lastLessonMeta.code}`, `Resume: ${lastLessonMeta.code}`)}
              </span>
              {isRtl ? <ArrowLeft className="w-3.5 h-3.5 shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenCalculatorMode('chopra_dynamics')}
            className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#173B59] hover:bg-[#102B42] border border-[#D49A42]/60 text-white text-xs font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors"
          >
            <span className="truncate">
              {t('استودیوی تعاملی دینامیک چوپرا (فصل ۱–۲۳)', 'Chopra Dynamics Studio (Ch. 1–23)')}
            </span>
            {isRtl ? <ArrowLeft className="w-3.5 h-3.5 text-[#E8BA6B] shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 text-[#E8BA6B] shrink-0" />}
          </button>
        </div>
      </div>

      {/* Hub Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'roadmap', icon: BookOpen, fa: 'مسیر ۲۳ فصل و ضمائم', en: '23-Chapter Roadmap' },
            { id: 'links', icon: Link2, fa: 'پیوندهای بین‌دانشکده‌ای (۹ محور)', en: 'Cross-Faculty Links (9)' },
            { id: 'matrix', icon: Table2, fa: `ماتریس ردیابی مرکزی (${matrixSummary.totalTrackedSubsections})`, en: `Tracking Matrix (${matrixSummary.totalTrackedSubsections})` },
            { id: 'applied', icon: FlaskConical, fa: 'دروس پایه fac07 و آزمایشگاه‌ها', en: 'Applied Lessons & Labs' },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border inline-flex items-center gap-2 transition-colors cursor-pointer ${
                active
                  ? 'bg-rose-700 border-rose-700 text-white'
                  : 'bg-slate-50 dark:bg-[#0B1722] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-rose-500'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t(tab.fa, tab.en)}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: 23 CHAPTERS + 3 APPENDICES ROADMAP */}
      {activeTab === 'roadmap' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {PART_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPartFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    partFilter === opt.id
                      ? 'bg-slate-900 dark:bg-rose-600 text-white border-slate-900 dark:border-rose-600'
                      : 'bg-white dark:bg-[#0B1722] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-rose-400'
                  }`}
                >
                  {langMode === 'en' ? opt.en : opt.fa}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={uiLang === 'fa' ? 'جست‌وجوی فصل یا مبحث...' : 'Filter chapter or topic...'}
                className="w-full min-h-[38px] ps-9 pe-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredChapters.map((ch) => {
              const isDone = completedSet.has(ch.lessonId);
              const subCount = subsectionCountByLesson.get(ch.lessonId) || 0;
              const lessonObj = lessonsMap[ch.lessonId];
              const isFull = lessonObj?.academicExt?.chopraMeta?.phaseStatus === 'full_content';

              return (
                <div
                  key={ch.lessonId}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1722] p-4 flex flex-col justify-between gap-3 hover:border-rose-500 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-xs font-bold px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200">
                          {ch.code}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular">
                          {uiLang === 'fa' ? `ص ${ch.pages}` : `pp. ${ch.pages}`} · {subCount}{' '}
                          {uiLang === 'fa' ? 'زیربخش' : 'sec.'}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                          isDone
                            ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                            : isFull
                            ? 'bg-teal-100 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300'
                            : 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {isDone
                          ? uiLang === 'fa' ? 'تکمیل‌شده ✓' : 'Done ✓'
                          : isFull
                          ? uiLang === 'fa' ? 'درس کامل' : 'Full Lesson'
                          : uiLang === 'fa' ? `ساختار فعال · تکمیل فاز ${ch.targetPhase}` : `Scaffold · Phase ${ch.targetPhase}`}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {langMode === 'en' ? ch.titleEn : ch.titleFa}
                    </h3>

                    {ch.chapterAppendix && (
                      <div className="text-[11px] text-sky-700 dark:text-sky-300 font-medium">
                        + {ch.chapterAppendix}
                      </div>
                    )}

                    {ch.crossFacultyLinks.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ch.crossFacultyLinks.map((lnk) => (
                          <button
                            key={`${ch.lessonId}-${lnk.facultyId}-${lnk.lessonId}`}
                            type="button"
                            onClick={() => onOpenCrossFacultyLesson(lnk.facultyId, lnk.lessonId)}
                            className="text-[11px] px-2 py-0.5 rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer"
                            title={lnk.relationFa}
                          >
                            ↔ {lnk.facultyId.toUpperCase()}: {lnk.lessonId}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {ch.legacyFac07BridgeIds.length > 0
                        ? uiLang === 'fa'
                          ? `هم‌تراز با: ${ch.legacyFac07BridgeIds.join('، ')}`
                          : `Bridges: ${ch.legacyFac07BridgeIds.join(', ')}`
                        : uiLang === 'fa'
                        ? 'مالک یکتا: دانشکده زلزله (fac07)'
                        : 'Canonical owner: fac07'}
                    </span>

                    <button
                      type="button"
                      onClick={() => onOpenLesson(ch.lessonId)}
                      className="min-h-[34px] px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                    >
                      <span>{uiLang === 'fa' ? 'ورود به فصل' : 'Open Chapter'}</span>
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: BIDIRECTIONAL CROSS-FACULTY LINKS (NO DUPLICATION) */}
      {activeTab === 'links' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-sky-50/80 dark:bg-sky-950/25 border border-sky-200/80 dark:border-sky-900/50 p-4 text-xs sm:text-sm text-sky-950 dark:text-sky-100 leading-relaxed">
            {t(
              'قانون مالکیت یکتا در «دانشکده عمران»: هیچ درسی بین دانشکده‌ها کپی نمی‌شود. مباحث دینامیک سازه در دانشکده زلزله (fac07) مستقر هستند و از طریق پیوندهای دوطرفه زیر با دانشکده تحلیل سازه (و بخش موجود روش اجزای محدود در fac02)، ژئوتکنیک، بتن، فولاد و سازه‌های خاص در ارتباط رفت‌وبرگشت قرار دارند.',
              'Single-Ownership Rule: lessons are never duplicated across faculties. All 23 Chopra chapters live canonically in fac07 and link bidirectionally to fac02 (including the existing FEM track), fac03, fac05, fac06, and fac11.'
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {CHOPRA_CROSS_FACULTY_LINKS.map((grp) => (
              <div
                key={grp.id}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1722] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-rose-700 dark:text-rose-300">
                    fac07 ↔ {grp.targetFacultyId}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenCrossFacultyLesson(grp.targetFacultyId, grp.targetLessonId)}
                    className="text-xs font-semibold text-teal-700 dark:text-teal-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>{grp.targetLessonId}</span>
                  </button>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{grp.topicTitleFa}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {grp.scientificRationaleFa}
                </p>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {grp.ownershipRuleFa}
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {grp.sourceLessonIds.map((chId) => (
                    <button
                      key={`${grp.id}-${chId}`}
                      type="button"
                      onClick={() => onOpenLesson(chId)}
                      className="text-[11px] font-mono-tabular px-2 py-0.5 rounded bg-white dark:bg-[#122333] border border-rose-200 dark:border-rose-900/60 text-rose-800 dark:text-rose-200 hover:bg-rose-700 hover:text-white cursor-pointer transition-colors"
                    >
                      {chId.replace('f7_', '').toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CENTRAL 17-COLUMN TRACKING MATRIX AUDIT VIEW */}
      {activeTab === 'matrix' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {PART_FILTER_OPTIONS.map((opt) => (
                <button
                  key={`m-${opt.id}`}
                  type="button"
                  onClick={() => setMatrixPartFilter(opt.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    matrixPartFilter === opt.id
                      ? 'bg-slate-900 dark:bg-rose-600 text-white border-slate-900 dark:border-rose-600'
                      : 'bg-white dark:bg-[#0B1722] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {langMode === 'en' ? opt.en : opt.fa}
                </button>
              ))}
            </div>
            <input
              type="search"
              value={matrixQuery}
              onChange={(e) => setMatrixQuery(e.target.value)}
              placeholder={uiLang === 'fa' ? 'فیلتر زیربخش...' : 'Filter subsection...'}
              className="w-full sm:w-56 min-h-[36px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1722] text-xs text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-xs text-start border-collapse">
              <thead className="bg-slate-100 dark:bg-[#0B1722] text-slate-700 dark:text-slate-200">
                <tr>
                  <th className="p-2.5 text-start font-bold whitespace-nowrap">زیربخش</th>
                  <th className="p-2.5 text-start font-bold">عنوان زیربخش (چوپرا ویرایش ۴)</th>
                  <th className="p-2.5 text-start font-bold whitespace-nowrap">صفحات</th>
                  <th className="p-2.5 text-start font-bold whitespace-nowrap">درس مقصد (fac07)</th>
                  <th className="p-2.5 text-start font-bold whitespace-nowrap">وضعیت درس‌نامه</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {filteredMatrixRows.map((r) => (
                  <tr key={r.topicId} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="p-2.5 font-mono-tabular font-bold text-rose-700 dark:text-rose-300 whitespace-nowrap">
                      {r.subsectionNumber}
                    </td>
                    <td className="p-2.5">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{r.subsectionTitleFa}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400" dir="ltr">
                        {r.subsectionTitleEn}
                      </div>
                    </td>
                    <td className="p-2.5 font-mono-tabular text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {r.bookPages}
                    </td>
                    <td className="p-2.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenLesson(r.targetLessonId)}
                        className="font-mono-tabular font-semibold text-teal-700 dark:text-teal-300 hover:underline cursor-pointer"
                      >
                        {r.targetLessonId}
                      </button>
                    </td>
                    <td className="p-2.5 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px]">
                        {STATUS_BADGE_FA[r.lessonStatus] || r.lessonStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PRESERVED EXISTING fac07 LESSONS + SHARED LABS */}
      {activeTab === 'applied' && (
        <div className="space-y-5">
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-rose-600" />
              <span>
                {t(
                  'دروس موجود دانشکده زلزله (۱۱ درس حفظ‌شده با پیوند مستقیم به فصل‌های چوپرا)',
                  'Preserved Faculty 7 Lessons (11 Base Lessons Bridged to Canonical Chopra Chapters)'
                )}
              </span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {FAC07_EXISTING_LESSON_RECONCILIATION.map((rec) => {
                const l = lessonsMap[rec.existingLessonId];
                return (
                  <div
                    key={rec.existingLessonId}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1722] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-xs font-bold text-slate-700 dark:text-slate-200">
                        {rec.code} · {rec.existingLessonId}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                          rec.roleAfterIntegration === 'kept_applied_track'
                            ? 'bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {rec.roleAfterIntegration === 'kept_applied_track'
                          ? uiLang === 'fa' ? 'مسیر کاربردی زلزله' : 'Applied Track'
                          : uiLang === 'fa' ? 'مرور فشرده → چوپرا' : 'Bridge → Chopra'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {l ? (langMode === 'en' ? l.titleEn : l.titleFa) : rec.existingLessonId}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {rec.rationaleFa}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenLesson(rec.existingLessonId)}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded bg-slate-900 dark:bg-slate-700 text-white hover:bg-rose-700 cursor-pointer"
                      >
                        {uiLang === 'fa' ? 'باز کردن درس پایه' : 'Open Base Lesson'}
                      </button>
                      {rec.canonicalChopraTargets.map((cid) => (
                        <button
                          key={`${rec.existingLessonId}-${cid}`}
                          type="button"
                          onClick={() => onOpenLesson(cid)}
                          className="text-[11px] font-mono-tabular px-2 py-1 rounded border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 hover:bg-rose-700 hover:text-white cursor-pointer"
                        >
                          → {cid.replace('f7_', '').toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-rose-600" />
              <span>{t('ابزارهای محاسباتی و آزمایشگاه‌های مشترک (بدون نسخه تکراری)', 'Shared Computational Tools & Virtual Labs')}</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenCalculatorMode('chopra_dynamics')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#173B59] text-white border border-[#D49A42] hover:bg-[#102B42] cursor-pointer transition-colors"
              >
                {t('★ استودیوی جامع دینامیک چوپرا (SDOF/MDOF/RHA/CQC/Pushover/SSI)', '★ Chopra Structural Dynamics Studio (Full Ch. 1–23)')}
              </button>
              {(
                [
                  { mode: 'sdof_vibration', fa: 'ابزار ۲۳: ارتعاش SDOF و تشدید' },
                  { mode: 'mdof_modal', fa: 'ابزار ۲۳: تحلیل مودال ۲طبقه و SRSS' },
                  { mode: 'equiv_static', fa: 'ابزار ۲۳: طیف طرح و استاتیکی معادل' },
                  { mode: 'ductility_torsion', fa: 'ابزار ۲۳: شکل‌پذیری و پیچش پلان' },
                  { mode: 'base_isolation_damping', fa: 'ابزار ۲۳: جداسازی پایه LRB' },
                ] as { mode: SeismicModeId; fa: string }[]
              ).map((item) => (
                <button
                  key={item.mode}
                  type="button"
                  onClick={() => onOpenCalculatorMode('seismic_lab', item.mode)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 hover:bg-rose-700 hover:text-white cursor-pointer transition-colors"
                >
                  {item.fa}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onOpenCrossFacultyLesson('fac02', 'f2_structural_dynamics')}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200 hover:bg-teal-700 hover:text-white cursor-pointer transition-colors"
              >
                {uiLang === 'fa' ? '↔ آزمایشگاه مشترک SDOF/MDOF/نیومارک (fac02)' : '↔ Shared Dynamics & Newmark Lab (fac02)'}
              </button>
              <button
                type="button"
                onClick={() => onOpenCrossFacultyLesson('fac02', 'f2_fem_basics')}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-200 hover:bg-sky-700 hover:text-white cursor-pointer transition-colors"
              >
                {uiLang === 'fa' ? '↔ آزمایشگاه مشترک اجزای محدود FEM (fac02)' : '↔ Shared FEM Lab (fac02)'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
