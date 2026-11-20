import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Cpu,
  ExternalLink,
  GraduationCap,
  Layers,
  Link2,
  Search,
  Sparkles,
  TableProperties,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { UniversityLessonView } from './UniversityLessonView';
import { FAC01_STATICS_LESSONS } from '../data/fac01_statics_lessons';
import { FAC02_STRUCTURAL_LESSONS } from '../data/fac02_structural_lessons';
import { FAC03_GEOTECH_LESSONS } from '../data/fac03_geotech_lessons';
import { FAC04_HIGHWAY_LESSONS } from '../data/fac04_highway_lessons';
import type { StandardUniversityLesson } from '../data/university_lessons_types';
import {
  UNIVERSITY_FACULTIES,
  getFacultyById,
  getFacultyStats,
  type FacultyAssetLink,
  type FacultyAssetTarget,
  type FacultyReadiness,
  type UniversityFaculty,
} from '../data/university_faculties';

interface FacultiesPortalViewProps {
  langMode: LangMode;
  selectedFacultyId: string | null;
  selectedLessonId?: string | null;
  onSelectFaculty: (id: string | null, lessonId?: string | null) => void;
  onNavigateAsset: (target: FacultyAssetTarget) => void;
  onOpenAllChapters: () => void;
}

const ACCENT_BADGE: Record<UniversityFaculty['accentColor'], string> = {
  teal: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800',
  sky: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800',
  amber: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
  violet: 'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-800',
  cyan: 'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-300 dark:border-cyan-800',
  rose: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
  indigo: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800',
  slate: 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
};

function assetIcon(target: FacultyAssetTarget) {
  switch (target.kind) {
    case 'calculator':
      return <Calculator className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />;
    case 'advanced':
      return <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />;
    case 'appendix':
      return <TableProperties className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />;
    case 'animation':
      return <Cpu className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />;
    case 'assignments':
      return <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
    default:
      return <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />;
  }
}

const ALL_UNIVERSITY_LESSONS: Record<string, StandardUniversityLesson> = {
  ...FAC01_STATICS_LESSONS,
  ...FAC02_STRUCTURAL_LESSONS,
  ...FAC03_GEOTECH_LESSONS,
  ...FAC04_HIGHWAY_LESSONS,
};

export const FacultiesPortalView: React.FC<FacultiesPortalViewProps> = ({
  langMode,
  selectedFacultyId,
  selectedLessonId = null,
  onSelectFaculty,
  onNavigateAsset,
  onOpenAllChapters,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const [query, setQuery] = useState<string>('');
  const [readinessFilter, setReadinessFilter] = useState<'all' | FacultyReadiness>('all');

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const stats = useMemo(() => getFacultyStats(), []);

  const filteredFaculties = useMemo(() => {
    const q = query.trim().toLowerCase();
    return UNIVERSITY_FACULTIES.filter((fac) => {
      if (readinessFilter !== 'all' && fac.readiness !== readinessFilter) return false;
      if (!q) return true;
      if (
        fac.titleFa.toLowerCase().includes(q) ||
        fac.titleEn.toLowerCase().includes(q) ||
        fac.code.toLowerCase().includes(q) ||
        fac.summaryFa.toLowerCase().includes(q)
      ) {
        return true;
      }
      return fac.subtopics.some(
        (st) => st.titleFa.toLowerCase().includes(q) || st.titleEn.toLowerCase().includes(q)
      );
    });
  }, [query, readinessFilter]);

  const activeFaculty = useMemo(
    () => (selectedFacultyId ? getFacultyById(selectedFacultyId) : null),
    [selectedFacultyId]
  );

  const resolvedLessonKey = selectedLessonId
    ? ALL_UNIVERSITY_LESSONS[selectedLessonId]
      ? selectedLessonId
      : activeFaculty?.subtopics.find((s) => s.id === selectedLessonId)?.lessonId || selectedLessonId
    : null;
  const activeLesson = resolvedLessonKey ? ALL_UNIVERSITY_LESSONS[resolvedLessonKey] || null : null;

  // =========================================================================
  // 16-SECTION LESSON VIEW (#faculty/fac01?lesson=<subtopicId>)
  // =========================================================================
  if (activeFaculty && activeLesson) {
    return (
      <UniversityLessonView
        lesson={activeLesson}
        langMode={langMode}
        onBackToFaculty={() => onSelectFaculty(activeFaculty.id, null)}
        onOpenCalculator={(calcId, staticsMode, structuralMode, geotechMode, highwayMode) =>
          onNavigateAsset({ kind: 'calculator', calcId, staticsMode, structuralMode, geotechMode, highwayMode })
        }
      />
    );
  }

  // =========================================================================
  // DETAIL VIEW FOR ONE FACULTY (#faculty/facXX)
  // =========================================================================
  if (activeFaculty) {
    const activeIdx = UNIVERSITY_FACULTIES.findIndex((f) => f.id === activeFaculty.id);
    const prevFac = activeIdx > 0 ? UNIVERSITY_FACULTIES[activeIdx - 1] : null;
    const nextFac =
      activeIdx < UNIVERSITY_FACULTIES.length - 1 ? UNIVERSITY_FACULTIES[activeIdx + 1] : null;

    const assetMap = new Map<string, FacultyAssetLink>(
      activeFaculty.canonicalAssets.map((a) => [a.id, a])
    );
    const activeCount = activeFaculty.subtopics.filter((s) => s.status !== 'upcoming').length;

    return (
      <div className="space-y-6">
        {/* Top Navigation Breadcrumb + Prev/Next */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectFaculty(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-600 cursor-pointer"
          >
            {isRtl ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            <span>{t('بازگشت به ۱۱ دانشکده', 'Back to All 11 Faculties')}</span>
          </button>

          <div className="flex items-center gap-2">
            {prevFac && (
              <button
                type="button"
                onClick={() => onSelectFaculty(prevFac.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-600 cursor-pointer"
              >
                {uiLang === 'fa' ? `← دانشکده ${prevFac.num}` : `← Faculty ${prevFac.num}`}
              </button>
            )}
            {nextFac && (
              <button
                type="button"
                onClick={() => onSelectFaculty(nextFac.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-teal-600 cursor-pointer"
              >
                {uiLang === 'fa' ? `دانشکده ${nextFac.num} →` : `Faculty ${nextFac.num} →`}
              </button>
            )}
          </div>
        </div>

        {/* Faculty Header Card */}
        <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-md border text-[11px] font-mono-tabular font-bold ${ACCENT_BADGE[activeFaculty.accentColor]}`}>
                  {uiLang === 'fa' ? `دانشکده ${activeFaculty.num}` : `Faculty ${activeFaculty.num}`} · {activeFaculty.code}
                </span>
                <span className="px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {activeFaculty.readiness === 'active'
                    ? uiLang === 'fa'
                      ? 'هسته اصلی فعال (MecMovies)'
                      : 'Core Active (MecMovies)'
                    : activeFaculty.readiness === 'partial'
                    ? uiLang === 'fa'
                      ? 'دارای ابزار و درس مشترک فعال'
                      : 'Shared Tools & Modules Connected'
                    : uiLang === 'fa'
                    ? `برنامه‌ریزی تکمیل در فاز ${activeFaculty.targetPhase}`
                    : `Planned Curriculum — Phase ${activeFaculty.targetPhase}`}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {langMode === 'en' ? activeFaculty.titleEn : activeFaculty.titleFa}
              </h1>
              {langMode === 'bi' && (
                <div className="text-sm font-semibold text-teal-700 dark:text-teal-400" dir="ltr">
                  {activeFaculty.titleEn}
                </div>
              )}
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {langMode === 'en' ? activeFaculty.summaryEn : activeFaculty.summaryFa}
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-[#0D161A] border border-slate-200 dark:border-slate-800 rounded-xl p-4 min-w-[210px] space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'تعداد سرفصل‌ها:' : 'Syllabus Topics:'}</span>
                <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">{activeFaculty.subtopics.length}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'سرفصل متصل فعلی:' : 'Connected Now:'}</span>
                <span className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">{activeCount}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'ابزار و ماژول متصل:' : 'Canonical Links:'}</span>
                <span className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{activeFaculty.canonicalAssets.length}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Connected Canonical Assets (Single Source of Truth — No Component Duplication) */}
        <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Link2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>{t('امکانات و ابزارهای متصل از هسته MecMovies', 'Connected Canonical Lessons & Tools')}</span>
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {uiLang === 'fa'
                ? 'تمامی لینک‌ها بدون تکرار به نسخه اصلی ابزار/درس متصل می‌شوند'
                : 'Single canonical instance per tool — shared cleanly across faculties'}
            </span>
          </div>

          {activeFaculty.canonicalAssets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] p-5 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-3">
              <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                {t(
                  `ابزارهای اختصاصی و دروس ۱۶بخشی این دانشکده طبق نقشه راه در فاز ${activeFaculty.targetPhase} به پروژه اضافه می‌شوند.`,
                  `Dedicated 16-section lessons and calculators for this faculty are scheduled for Phase ${activeFaculty.targetPhase}.`
                )}
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeFaculty.canonicalAssets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => onNavigateAsset(asset.target)}
                  className="text-start p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] hover:border-teal-600 dark:hover:border-teal-500 hover:bg-teal-50/40 dark:hover:bg-teal-950/20 transition-colors flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="mt-0.5">{assetIcon(asset.target)}</div>
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                        {langMode === 'en' ? asset.labelEn : asset.labelFa}
                      </div>
                      {langMode === 'bi' && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                          {asset.labelEn}
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-tabular text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                          {asset.badge}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          {asset.isPrimaryHome
                            ? uiLang === 'fa' ? 'پایگاه اصلی' : 'Primary'
                            : uiLang === 'fa' ? 'دسترسی مشترک' : 'Shared'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Approved Syllabus Subtopics Grid */}
        <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>{t('سرفصل‌ها و زیرموضوع‌های مصوب دانشکده', 'Faculty Syllabus & Subtopics')}</span>
            </h2>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              {activeFaculty.subtopics.length} {uiLang === 'fa' ? 'زیرموضوع' : 'Topics'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeFaculty.subtopics.map((sub, idx) => {
              const linked = sub.linkedAssetId ? assetMap.get(sub.linkedAssetId) : undefined;
              return (
                <div
                  key={sub.id}
                  className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                    sub.status === 'active'
                      ? 'border-teal-200 dark:border-teal-900/60 bg-teal-50/30 dark:bg-teal-950/15'
                      : sub.status === 'shared_tool'
                      ? 'border-sky-200 dark:border-sky-900/60 bg-sky-50/30 dark:bg-sky-950/15'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0D161A]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[11px] font-bold text-slate-400">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          sub.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : sub.status === 'shared_tool'
                            ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                            : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {sub.status === 'active'
                          ? uiLang === 'fa' ? 'محتوای فعال' : 'Active Module'
                          : sub.status === 'shared_tool'
                          ? uiLang === 'fa' ? 'ابزار مشترک فعال' : 'Shared Tool Ready'
                          : uiLang === 'fa' ? `توسعه فاز ${sub.targetPhase}` : `Phase ${sub.targetPhase}`}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {langMode === 'en' ? sub.titleEn : sub.titleFa}
                    </div>
                    {langMode === 'bi' && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400" dir="ltr">
                        {sub.titleEn}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {sub.hasLesson && ALL_UNIVERSITY_LESSONS[sub.lessonId || sub.id] && (
                      <button
                        type="button"
                        onClick={() => onSelectFaculty(activeFaculty.id, sub.lessonId || sub.id)}
                        className="inline-flex items-center justify-between gap-2 flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer"
                      >
                        <span className="truncate">{uiLang === 'fa' ? 'درسنامه ۱۶بخشی' : '16-Sec Lesson'}</span>
                        {isRtl ? <ArrowLeft className="w-3.5 h-3.5 shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    )}
                    {linked ? (
                      <button
                        type="button"
                        onClick={() => onNavigateAsset(linked.target)}
                        className="inline-flex items-center justify-between gap-2 flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-teal-700 dark:text-teal-300 hover:border-teal-500 cursor-pointer"
                      >
                        <span className="truncate">{linked.badge} · {uiLang === 'fa' ? 'ابزار / منبع' : 'Open Tool'}</span>
                        {isRtl ? <ArrowLeft className="w-3.5 h-3.5 shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    ) : (
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 pt-0.5">
                        {uiLang === 'fa'
                          ? `درسنامه ۱۶بخشی در فاز ${sub.targetPhase} تکمیل می‌شود`
                          : `16-section syllabus scheduled in Phase ${sub.targetPhase}`}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // OVERVIEW PORTAL VIEW FOR ALL 11 FACULTIES (#faculties)
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* University Banner */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300 text-xs font-semibold">
              <GraduationCap className="w-4 h-4" />
              <span>{t('ساختار دانشگاه دیجیتال مهندسی عمران (فاز ۱)', 'Civil Engineering Digital University (Phase 1)')}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('۱۱ دانشکده تخصصی مهندسی عمران و اتصال یکپارچه به هسته MecMovies', '11 Civil Engineering Faculties Integrated with MecMovies Core')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t(
                'تمامی ۱۶ فصل، ۱۶۴ ماژول، ۲۰ ابزار محاسباتی تخصصی، تحلیلگر قاب دوبعدی P-Δ، استودیو سه‌بعدی و بانک مسائل بدون تغییر مسیرهای قبلی در دانشکده‌های تخصصی سازماندهی شده‌اند.',
                'All 16 chapters, 164 modules, 20 engineering solvers, 2D P-Δ Frame analyzer, 3D studios, and problem banks are organized across 11 faculties while preserving all legacy routes and user progress.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D161A] px-3.5 py-2.5 text-center">
              <div className="text-lg font-bold font-mono-tabular text-teal-700 dark:text-teal-400">{stats.totalFaculties}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'دانشکده تخصصی' : 'Faculties'}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D161A] px-3.5 py-2.5 text-center">
              <div className="text-lg font-bold font-mono-tabular text-slate-900 dark:text-white">{stats.totalSubtopics}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'زیرموضوع مصوب' : 'Subtopics'}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D161A] px-3.5 py-2.5 text-center">
              <div className="text-lg font-bold font-mono-tabular text-emerald-700 dark:text-emerald-400">{stats.activeSubtopics + stats.sharedToolSubtopics}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'سرفصل متصل فعلی' : 'Connected Now'}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D161A] px-3.5 py-2.5 text-center">
              <div className="text-lg font-bold font-mono-tabular text-sky-700 dark:text-sky-400">164</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'ماژول MecMovies' : 'Core Modules'}</div>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                uiLang === 'fa'
                  ? 'جستجو در نام دانشکده یا سرفصل (مثلاً بتن، خاک، ماتریسی، پل)...'
                  : 'Search faculties or subtopics (e.g. concrete, soil, bridge, FEM)...'
              }
              className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', fa: 'همه (۱۱)', en: 'All (11)' },
                { id: 'active', fa: 'هسته فعال', en: 'Core Active' },
                { id: 'partial', fa: 'دارای ابزار مشترک', en: 'Shared Tools' },
                { id: 'roadmap', fa: 'فازهای پیش‌رو', en: 'Upcoming Phases' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setReadinessFilter(btn.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  readinessFilter === btn.id
                    ? 'bg-teal-700 border-teal-700 text-white'
                    : 'bg-white dark:bg-[#0D161A] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-teal-500'
                }`}
              >
                {uiLang === 'fa' ? btn.fa : btn.en}
              </button>
            ))}

            <button
              type="button"
              onClick={onOpenAllChapters}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-500 cursor-pointer flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>{uiLang === 'fa' ? 'فهرست کلاسیک ۱۶ فصل' : 'Classic 16 Chapters'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 11 Faculties Grid */}
      {filteredFaculties.length === 0 ? (
        <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          {uiLang === 'fa' ? 'دانشکده یا سرفصلی مطابق جستجو یافت نشد.' : 'No matching faculty or subtopic found.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredFaculties.map((fac) => {
            const connectedCount = fac.subtopics.filter((s) => s.status !== 'upcoming').length;
            return (
              <div
                key={fac.id}
                className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-teal-600/60 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2.5 py-0.5 rounded-md border text-[11px] font-mono-tabular font-bold ${ACCENT_BADGE[fac.accentColor]}`}>
                      {String(fac.num).padStart(2, '0')} · {fac.code}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {fac.readiness === 'active'
                        ? uiLang === 'fa' ? '۱۰۰٪ هسته فعال' : 'Core Active'
                        : fac.readiness === 'partial'
                        ? uiLang === 'fa' ? 'ابزار مشترک فعال' : 'Shared Active'
                        : uiLang === 'fa' ? `توسعه فاز ${fac.targetPhase}` : `Phase ${fac.targetPhase}`}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-start gap-2">
                      <Building2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-1" />
                      <span>{langMode === 'en' ? fac.titleEn : fac.titleFa}</span>
                    </h2>
                    {langMode === 'bi' && (
                      <div className="text-[11px] font-medium text-teal-700 dark:text-teal-400 ps-6" dir="ltr">
                        {fac.titleEn}
                      </div>
                    )}
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {langMode === 'en' ? fac.summaryEn : fac.summaryFa}
                    </p>
                  </div>

                  {/* Preview first 4 subtopics */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {fac.subtopics.slice(0, 4).map((st) => (
                      <span
                        key={st.id}
                        className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800/80 text-[11px] text-slate-700 dark:text-slate-300 truncate max-w-[165px]"
                      >
                        {langMode === 'en' ? st.titleEn : st.titleFa}
                      </span>
                    ))}
                    {fac.subtopics.length > 4 && (
                      <span className="px-2 py-0.5 rounded bg-slate-50 dark:bg-slate-900 text-[11px] font-mono-tabular text-slate-500">
                        +{fac.subtopics.length - 4}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular">
                    {connectedCount}/{fac.subtopics.length}{' '}
                    {uiLang === 'fa' ? 'متصل' : 'linked'} · {fac.canonicalAssets.length}{' '}
                    {uiLang === 'fa' ? 'منبع' : 'assets'}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectFaculty(fac.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors cursor-pointer"
                  >
                    <span>{uiLang === 'fa' ? 'ورود به دانشکده' : 'Open Faculty'}</span>
                    {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
