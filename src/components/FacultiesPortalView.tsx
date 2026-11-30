import React, { useEffect, useMemo, useState } from 'react';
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
  Lightbulb,
  Link2,
  Menu,
  Play,
  Search,
  Sparkles,
  TableProperties,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { RichMathText, TextbookMath } from './TextbookMath';
import { UniversityLessonView } from './UniversityLessonView';
import { HighwayCoreHub } from './HighwayCoreHub';
import { GeotechCoreHub } from './GeotechCoreHub';
import { StructuralCoreHub } from './StructuralCoreHub';
import { FacultySidebarNav } from './FacultySidebarNav';
import {
  STUDY_PROGRESS_EVENT,
  buildFacultyCurriculum,
  readCompletedLessonIds,
  readLastStudiedLesson,
  type FacultyCurriculumNode,
} from '../lib/study_progress';
import { FACULTY_FOUNDATIONS } from '../data/faculty_foundations';
import { FAC01_STATICS_LESSONS } from '../data/fac01_statics_lessons';
import { FAC02_STRUCTURAL_LESSONS } from '../data/fac02_structural_lessons';
import { FAC03_GEOTECH_LESSONS } from '../data/fac03_geotech_lessons';
import { FAC04_HIGHWAY_LESSONS } from '../data/fac04_highway_lessons';
import { FAC05_CONCRETE_LESSONS } from '../data/fac05_concrete_lessons';
import { FAC06_STEEL_LESSONS } from '../data/fac06_steel_lessons';
import { FAC07_SEISMIC_LESSONS } from '../data/fac07_seismic_lessons';
import { FAC08_WATER_LESSONS } from '../data/fac08_water_lessons';
import { FAC09_SURVEYING_LESSONS } from '../data/fac09_surveying_lessons';
import { FAC10_CONSTRUCTION_LESSONS } from '../data/fac10_construction_lessons';
import { FAC11_SPECIAL_LESSONS } from '../data/fac11_special_lessons';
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
  onOpenCivilIntro?: () => void;
  onOpenMechanicsIntro?: () => void;
  completedModuleKeys?: string[];
  chapterModuleKeysMap?: Record<string, string[]>;
  onOpenChapter?: (chapterId: string) => void;
  onOpenAdvancedTopic?: (topicId: string) => void;
  onOpenHome?: () => void;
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
  ...FAC05_CONCRETE_LESSONS,
  ...FAC06_STEEL_LESSONS,
  ...FAC07_SEISMIC_LESSONS,
  ...FAC08_WATER_LESSONS,
  ...FAC09_SURVEYING_LESSONS,
  ...FAC10_CONSTRUCTION_LESSONS,
  ...FAC11_SPECIAL_LESSONS,
};

export const FacultiesPortalView: React.FC<FacultiesPortalViewProps> = ({
  langMode,
  selectedFacultyId,
  selectedLessonId = null,
  onSelectFaculty,
  onNavigateAsset,
  onOpenAllChapters,
  onOpenCivilIntro,
  onOpenMechanicsIntro,
  completedModuleKeys = [],
  chapterModuleKeysMap = {},
  onOpenChapter,
  onOpenAdvancedTopic,
  onOpenHome,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const [query, setQuery] = useState<string>('');
  const [readinessFilter, setReadinessFilter] = useState<'all' | FacultyReadiness>('all');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileOutlineOpen, setMobileOutlineOpen] = useState<boolean>(false);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => readCompletedLessonIds());
  const [lastStudied, setLastStudied] = useState<{ facultyId: string; lessonId: string } | null>(() =>
    readLastStudiedLesson()
  );

  useEffect(() => {
    const sync = () => {
      setCompletedLessonIds(readCompletedLessonIds());
      setLastStudied(readLastStudiedLesson());
    };
    sync();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, sync);
      return () => window.removeEventListener(STUDY_PROGRESS_EVENT, sync);
    }
    return undefined;
  }, [selectedFacultyId, selectedLessonId]);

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

  const curriculumNodes = useMemo(
    () => (activeFaculty ? buildFacultyCurriculum(activeFaculty.id, ALL_UNIVERSITY_LESSONS) : []),
    [activeFaculty]
  );

  const handleSelectCurriculumNode = (node: FacultyCurriculumNode) => {
    if (!activeFaculty) return;
    if (node.kind === 'lesson') {
      onSelectFaculty(activeFaculty.id, node.targetId);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    if (node.kind === 'chapter') {
      if (onOpenChapter) {
        onOpenChapter(node.targetId);
      } else {
        onNavigateAsset({ kind: 'chapter', chapterId: node.targetId });
      }
      return;
    }
    if (node.kind === 'advanced') {
      if (onOpenAdvancedTopic) {
        onOpenAdvancedTopic(node.targetId);
      } else {
        onNavigateAsset({ kind: 'advanced', topicId: node.targetId });
      }
    }
  };

  // =========================================================================
  // WORKSPACE FOR ONE FACULTY (Lesson OR Overview + Persistent Curriculum Sidebar)
  // =========================================================================
  if (activeFaculty && activeLesson) {
    const activeNodeKey = `lesson:${activeLesson.subtopicId}`;
    const nodeIdx = curriculumNodes.findIndex((n) => n.key === activeNodeKey);
    const prevNode = nodeIdx > 0 ? curriculumNodes[nodeIdx - 1] : null;
    const nextNode =
      nodeIdx >= 0 && nodeIdx < curriculumNodes.length - 1 ? curriculumNodes[nodeIdx + 1] : null;
    const posLabel =
      nodeIdx >= 0
        ? uiLang === 'fa'
          ? `بخش ${nodeIdx + 1} از ${curriculumNodes.length}`
          : `Step ${nodeIdx + 1} of ${curriculumNodes.length}`
        : undefined;

    return (
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <FacultySidebarNav
          langMode={langMode}
          activeFaculty={activeFaculty}
          nodes={curriculumNodes}
          activeNodeKey={activeNodeKey}
          completedLessonIds={completedLessonIds}
          completedModuleKeys={completedModuleKeys}
          chapterModuleKeysMap={chapterModuleKeysMap}
          onSelectFaculty={(fid) => onSelectFaculty(fid, null)}
          onSelectOverview={() => onSelectFaculty(activeFaculty.id, null)}
          onSelectNode={handleSelectCurriculumNode}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileOutlineOpen}
          onCloseMobile={() => setMobileOutlineOpen(false)}
        />

        <div className="flex-1 min-w-0 w-full">
          <UniversityLessonView
            lesson={activeLesson}
            langMode={langMode}
            facultyTitleFa={activeFaculty.titleFa}
            facultyTitleEn={activeFaculty.titleEn}
            curriculumPositionLabel={posLabel}
            prevNode={prevNode}
            nextNode={nextNode}
            onNavigateNode={handleSelectCurriculumNode}
            onOpenMobileOutline={() => setMobileOutlineOpen(true)}
            onBackToFaculty={() => onSelectFaculty(activeFaculty.id, null)}
            onOpenCalculator={(calcId, staticsMode, structuralMode, geotechMode, highwayMode, concreteMode, steelMode, seismicMode, waterMode, surveyingMode, constructionMode, specialMode) =>
              onNavigateAsset({ kind: 'calculator', calcId, staticsMode, structuralMode, geotechMode, highwayMode, concreteMode, steelMode, seismicMode, waterMode, surveyingMode, constructionMode, specialMode })
            }
          />
        </div>
      </div>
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
    const foundation = FACULTY_FOUNDATIONS[activeFaculty.id];
    const integratedChapters = curriculumNodes.filter((n) => n.kind === 'chapter');
    const firstLessonNode = curriculumNodes.find((n) => n.kind === 'lesson') || curriculumNodes[0] || null;

    const scrollToSection = (sectionId: string) => {
      if (typeof document !== 'undefined') {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    return (
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <FacultySidebarNav
          langMode={langMode}
          activeFaculty={activeFaculty}
          nodes={curriculumNodes}
          activeNodeKey="overview"
          completedLessonIds={completedLessonIds}
          completedModuleKeys={completedModuleKeys}
          chapterModuleKeysMap={chapterModuleKeysMap}
          onSelectFaculty={(fid) => onSelectFaculty(fid, null)}
          onSelectOverview={() => scrollToSection('faculty-textbook-section')}
          onSelectNode={handleSelectCurriculumNode}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileOutlineOpen}
          onCloseMobile={() => setMobileOutlineOpen(false)}
        />

        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Breadcrumb + Quick Curriculum Controls */}
          <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5 min-w-0">
              {onOpenHome && (
                <>
                  <button type="button" onClick={onOpenHome} className="hover:text-teal-700 dark:hover:text-teal-400 cursor-pointer">
                    {uiLang === 'fa' ? 'خانه' : 'Home'}
                  </button>
                  <span aria-hidden="true">/</span>
                </>
              )}
              <button
                type="button"
                onClick={() => onSelectFaculty(null)}
                className="hover:text-teal-700 dark:hover:text-teal-400 cursor-pointer font-medium"
              >
                {uiLang === 'fa' ? '۱۱ دانشکده' : '11 Faculties'}
              </button>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900 dark:text-white truncate">
                {uiLang === 'fa' ? `دانشکده ${activeFaculty.num}: ${activeFaculty.titleFa}` : `Faculty ${activeFaculty.num}: ${activeFaculty.titleEn}`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileOutlineOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Menu className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                <span>{uiLang === 'fa' ? 'فهرست دروس' : 'Course Outline'}</span>
              </button>
              {firstLessonNode && (
                <button
                  type="button"
                  onClick={() => handleSelectCurriculumNode(firstLessonNode)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  <span>{uiLang === 'fa' ? 'شروع درس اول' : 'Start Lesson 1'}</span>
                </button>
              )}
              {prevFac && (
                <button
                  type="button"
                  onClick={() => onSelectFaculty(prevFac.id)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#0D161A] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-teal-600 cursor-pointer"
                >
                  {uiLang === 'fa' ? `قبلی: دانشکده ${prevFac.num}` : `Prev: Fac. ${prevFac.num}`}
                </button>
              )}
              {nextFac && (
                <button
                  type="button"
                  onClick={() => onSelectFaculty(nextFac.id)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#0D161A] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-teal-600 cursor-pointer"
                >
                  {uiLang === 'fa' ? `بعدی: دانشکده ${nextFac.num}` : `Next: Fac. ${nextFac.num}`}
                </button>
              )}
            </div>
          </div>

        {/* Faculty Header Card + Order Jump Strip */}
        <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className={`font-mono-tabular font-bold ${ACCENT_BADGE[activeFaculty.accentColor]} px-2.5 py-0.5 rounded-md border`}>
                  {uiLang === 'fa' ? `دانشکده ${activeFaculty.num}` : `Faculty ${activeFaculty.num}`} · {activeFaculty.code}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {activeFaculty.readiness === 'active'
                    ? uiLang === 'fa'
                      ? 'دانشکده فعال (هسته دانشگاه عمران)'
                      : 'Core Active (Civil Eng. University)'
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
                <span className="text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'فصول درسنامه تئوری:' : 'Theory Chapters:'}</span>
                <span className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">{foundation.theorySections.length}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'سرفصل ۱۶بخشی:' : '16-Sec Syllabus:'}</span>
                <span className="font-mono-tabular font-bold text-slate-900 dark:text-white">{activeCount}/{activeFaculty.subtopics.length}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'آزمایشگاه و ابزار:' : 'Connected Labs:'}</span>
                <span className="font-mono-tabular font-bold text-sky-700 dark:text-sky-400">{activeFaculty.canonicalAssets.length}</span>
              </div>
            </div>
          </div>

          {/* Reading Order Bar: 1. Textbook FIRST -> 2. Syllabus -> 3. Calculators */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToSection('faculty-textbook-section')}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors cursor-pointer"
              >
                {uiLang === 'fa' ? '۱. درسنامه و مبانی تئوری ساده (شروع)' : '1. Descriptive Textbook & Theory (Start)'}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faculty-syllabus-section')}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] text-slate-700 dark:text-slate-200 hover:border-teal-600 transition-colors cursor-pointer"
              >
                {uiLang === 'fa' ? '۲. سرفصل‌ها و دروس ۱۶بخشی' : '2. 16-Section Syllabus'}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faculty-tools-section')}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] text-slate-700 dark:text-slate-200 hover:border-teal-600 transition-colors cursor-pointer"
              >
                {uiLang === 'fa' ? '۳. آزمایشگاه‌ها و ابزارهای محاسباتی' : '3. Labs & Calculators'}
              </button>
            </div>

            {onOpenCivilIntro && (
              <button
                type="button"
                onClick={onOpenCivilIntro}
                className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer flex items-center gap-1"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? 'پیش‌فصل ۰: اصلاً عمران چیست؟' : 'Pre-Ch. 0: What Is Civil Eng.?'}</span>
              </button>
            )}
          </div>
        </section>

        {/* ================================================================= */}
        {/* STAGE 1 EDUCATIONAL CORE HUB — FACULTY 2 (fac02)                 */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac02' && (
          <StructuralCoreHub
            langMode={langMode}
            lessonsMap={ALL_UNIVERSITY_LESSONS}
            onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
            onOpenCalculatorMode={(calcId, structuralMode) =>
              onNavigateAsset({
                kind: 'calculator',
                calcId,
                structuralMode,
              })
            }
            onNavigateAsset={onNavigateAsset}
          />
        )}

          {/* ================================================================= */}
        {/* STAGE 1 EDUCATIONAL CORE HUB — FACULTY 3 (fac03)                 */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac03' && (
          <GeotechCoreHub
            langMode={langMode}
            lessonsMap={ALL_UNIVERSITY_LESSONS}
            onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
            onOpenCalculatorMode={(geotechMode) =>
              onNavigateAsset({
                kind: 'calculator',
                calcId: 'geotech_lab',
                geotechMode,
              })
            }
          />
        )}

          {/* ================================================================= */}
        {/* STAGE 1 EDUCATIONAL CORE HUB — FACULTY 4 ONLY (fac04)            */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac04' && (
          <HighwayCoreHub
            langMode={langMode}
            lessonsMap={ALL_UNIVERSITY_LESSONS}
            onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
            onOpenCalculatorMode={(highwayMode) =>
              onNavigateAsset({
                kind: 'calculator',
                calcId: 'highway_lab',
                highwayMode,
              })
            }
          />
        )}

        {/* ================================================================= */}
        {/* SECTION 1 (FIRST): PLAIN-LANGUAGE DESCRIPTIVE TEXTBOOK & THEORY   */}
        {/* ================================================================= */}
        <section
          id="faculty-textbook-section"
          className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
                <BookOpen className="w-4 h-4" />
                <span>
                  {t(
                    'گام ۱ · پیش‌فصل ورود از دبیرستان و درسنامه کامل تئوری تشریحی',
                    'Step 1 · High-School Bridge & Full Plain-Language Descriptive Textbook'
                  )}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {t(
                  `مبانی و تئوری به زبان ساده: ${activeFaculty.titleFa}`,
                  `Plain-Language Theory Foundations: ${activeFaculty.titleEn}`
                )}
              </h2>
            </div>

            {activeFaculty.id === 'fac01' && onOpenMechanicsIntro && (
              <button
                type="button"
                onClick={onOpenMechanicsIntro}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 hover:border-amber-500 cursor-pointer flex items-center gap-1.5"
              >
                <span>{uiLang === 'fa' ? 'آزمایشگاه حسی فصل ۰: مقاومت مصالح چیست؟' : 'Ch. 0 Sandbox: Rigid vs. Deformable'}</span>
                {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>

          {/* High-School Bridge */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0D171B] p-5 space-y-2.5">
            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
              <span>{t('پل از دروس دبیرستان به این دانشکده', 'High-School Physics & Math Bridge')}</span>
            </div>
            {(langMode === 'en' ? foundation.highSchoolBridgeEn : foundation.highSchoolBridgeFa).map((para, pIdx) => (
              <p key={pIdx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText text={para} />
              </p>
            ))}
            {langMode === 'bi' && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1" dir="ltr">
                {foundation.highSchoolBridgeEn.map((para, pIdx) => (
                  <p key={pIdx} className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    <RichMathText text={para} />
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Physical Everyday Analogy */}
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/15 p-5 space-y-2">
            <div className="text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-300 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{langMode === 'en' ? foundation.analogyTitleEn : foundation.analogyTitleFa}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <RichMathText text={langMode === 'en' ? foundation.analogyTextEn : foundation.analogyTextFa} />
            </p>
            {langMode === 'bi' && (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-1" dir="ltr">
                <RichMathText text={foundation.analogyTextEn} />
              </p>
            )}
          </div>

          {/* Descriptive Textbook Chapters */}
          <div className="space-y-4">
            {foundation.theorySections.map((sec) => (
              <article
                key={sec.num}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-[#0D161A] p-5 space-y-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tabular text-xs font-bold text-teal-700 dark:text-teal-400">
                      {uiLang === 'fa' ? `درس ${sec.num}` : `Unit ${sec.num}`}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {langMode === 'en' ? sec.titleEn : sec.titleFa}
                    </h3>
                  </div>
                  {langMode === 'bi' && (
                    <div className="text-xs font-medium text-teal-700 dark:text-teal-400" dir="ltr">
                      {sec.titleEn}
                    </div>
                  )}
                </div>

                <div className="space-y-2.5">
                  {(langMode === 'en' ? sec.paragraphsEn : sec.paragraphsFa).map((para, idx) => (
                    <p key={idx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      <RichMathText text={para} />
                    </p>
                  ))}
                  {langMode === 'bi' && (
                    <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 space-y-1" dir="ltr">
                      {sec.paragraphsEn.map((para, idx) => (
                        <p key={idx} className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          <RichMathText text={para} />
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                {(sec.everydayExampleFa || sec.everydayExampleEn) && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111D22] px-4 py-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <RichMathText
                      text={
                        langMode === 'en'
                          ? sec.everydayExampleEn || ''
                          : sec.everydayExampleFa || sec.everydayExampleEn || ''
                      }
                    />
                  </div>
                )}

                {sec.formulaLatex && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111D22] p-4 space-y-2">
                    <div dir="ltr" className="text-center text-teal-800 dark:text-teal-300 overflow-x-auto py-1">
                      <TextbookMath expr={sec.formulaLatex} displayMode size="sm" />
                    </div>
                    {(sec.formulaMeaningFa || sec.formulaMeaningEn) && (
                      <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
                        <RichMathText
                          text={
                            langMode === 'en'
                              ? sec.formulaMeaningEn || ''
                              : sec.formulaMeaningFa || sec.formulaMeaningEn || ''
                          }
                        />
                      </div>
                    )}
                  </div>
                )}

                <div className="rounded-lg bg-teal-50/70 dark:bg-teal-950/25 border border-teal-200 dark:border-teal-900/50 px-4 py-2.5 text-xs text-teal-900 dark:text-teal-200 leading-relaxed">
                  <strong className="font-bold">
                    {uiLang === 'fa' ? 'نکته کلیدی: ' : 'Key Takeaway: '}
                  </strong>
                  <RichMathText text={langMode === 'en' ? sec.keyIdeaEn : sec.keyIdeaFa} />
                </div>
              </article>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t(
                'پس از تسلط بر مبانی تئوری بالا، سرفصل‌های ۱۶بخشی تخصصی و سپس آزمایشگاه‌های محاسباتی در پایین آماده است.',
                'Now that the physical theory is clear, explore the 16-section syllabus and live calculators below.'
              )}
            </span>
            <button
              type="button"
              onClick={() => scrollToSection('faculty-syllabus-section')}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer"
            >
              {uiLang === 'fa' ? 'رفتن به سرفصل‌های ۱۶بخشی ↓' : 'Continue to 16-Section Syllabus ↓'}
            </button>
          </div>
        </section>

        {/* ================================================================= */}
        {/* SECTION 2 (SECOND): APPROVED SYLLABUS & 16-SECTION LESSONS GRID   */}
        {/* ================================================================= */}
        <section
          id="faculty-syllabus-section"
          className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>{t('گام ۲ · سرفصل‌ها و درسنامه‌های تخصصی ۱۶بخشی دانشکده', 'Step 2 · Faculty Syllabus & 16-Section Lessons')}</span>
            </h2>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              {activeFaculty.subtopics.length} {uiLang === 'fa' ? 'زیرموضوع' : 'Topics'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeFaculty.subtopics.map((sub, idx) => {
              const linked = sub.linkedAssetId ? assetMap.get(sub.linkedAssetId) : undefined;
              const lessonKey = sub.lessonId || sub.id;
              const isDone = completedLessonIds.includes(lessonKey);
              return (
                <div
                  key={sub.id}
                  className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                    isDone
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/15'
                      : sub.status === 'active'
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
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                          isDone
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : sub.status === 'active'
                            ? 'text-teal-700 dark:text-teal-300'
                            : sub.status === 'shared_tool'
                            ? 'text-sky-700 dark:text-sky-300'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {isDone && <CheckCircle2 className="w-3 h-3" />}
                        <span>
                          {isDone
                            ? uiLang === 'fa' ? 'تکمیل‌شده' : 'Completed'
                            : sub.status === 'active'
                            ? uiLang === 'fa' ? 'محتوای فعال' : 'Active Module'
                            : sub.status === 'shared_tool'
                            ? uiLang === 'fa' ? 'ابزار مشترک فعال' : 'Shared Tool Ready'
                            : uiLang === 'fa' ? `توسعه فاز ${sub.targetPhase}` : `Phase ${sub.targetPhase}`}
                        </span>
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
                    {sub.hasLesson && ALL_UNIVERSITY_LESSONS[lessonKey] && (
                      <button
                        type="button"
                        onClick={() => onSelectFaculty(activeFaculty.id, lessonKey)}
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
                    ) : !sub.hasLesson ? (
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 pt-0.5">
                        {uiLang === 'fa'
                          ? `درسنامه ۱۶بخشی در فاز ${sub.targetPhase} تکمیل می‌شود`
                          : `16-section syllabus scheduled in Phase ${sub.targetPhase}`}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Integrated Mechanics of Materials Chapters inside Faculty 1 / Faculty 2 */}
          {integratedChapters.length > 0 && (
            <div className="pt-5 mt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {t(
                      'بخش ب · کل مقاومت مصالح (۱۶ فصل و ۱۶۴ ماژول تعاملی در دانشکده ۱)',
                      'Part B · Complete Mechanics of Materials (16 Chapters · 164 Modules)'
                    )}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t(
                      'تمامی ۱۶ فصل و شبیه‌سازهای مقاومت مصالح به‌صورت یکپارچه زیرمجموعه دانشکده استاتیک و مقاومت مصالح هستند و از همین‌جا قابل پیمایش و تکمیل‌اند.',
                      'All 16 Mechanics of Materials chapters & simulators are unified inside the Statics & Mechanics of Materials faculty.'
                    )}
                  </p>
                </div>
                {activeFaculty.id === 'fac01' && (
                  <button
                    type="button"
                    onClick={onOpenAllChapters}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:border-teal-600 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    {uiLang === 'fa' ? 'جدول فرمول‌های کل ۱۶ فصل' : 'All 16 Chapters Formulas'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {integratedChapters.map((chNode) => {
                  const modKeys = chapterModuleKeysMap[chNode.targetId] || [];
                  const modDoneCount = modKeys.filter((k) => completedModuleKeys.includes(k)).length;
                  const modTotalCount = chNode.moduleCount || modKeys.length;
                  const modPct = modTotalCount > 0 ? Math.round((modDoneCount / modTotalCount) * 100) : 0;

                  return (
                    <button
                      key={chNode.key}
                      type="button"
                      onClick={() => handleSelectCurriculumNode(chNode)}
                      className="text-start rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] hover:border-teal-600 p-3.5 space-y-2 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular">
                        <span className="font-bold text-teal-700 dark:text-teal-400">{chNode.code}</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {modDoneCount}/{modTotalCount} {uiLang === 'fa' ? 'ماژول' : 'mod'}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                        {langMode === 'en' ? chNode.titleEn : chNode.titleFa}
                      </div>
                      <div className="w-full h-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div className="h-full bg-teal-600 dark:bg-teal-400" style={{ width: `${modPct}%` }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* ================================================================= */}
        {/* SECTION 3 (THIRD / LAST): CONNECTED CANONICAL LABS & TOOLS        */}
        {/* ================================================================= */}
        <section
          id="faculty-tools-section"
          className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Link2 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>{t('گام ۳ · آزمایشگاه‌های محاسباتی و ابزارهای متصل', 'Step 3 · Connected Labs & Engineering Solvers')}</span>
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
        </div>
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
              <span>{t('دانشگاه دیجیتال مهندسی عمران — سامانه جامع آموزشی', 'Civil Engineering Digital University')}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('۱۱ دانشکده تخصصی دانشگاه عمران و آزمایشگاه‌های مهندسی', '11 Specialized Faculties & Interactive Engineering Labs')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t(
                'تمامی ۱۶ فصل پایه، ۱۶۴ ماژول تعاملی، ۲۷ ابزار محاسباتی تخصصی، تحلیلگر قاب دوبعدی P-Δ، استودیو سه‌بعدی و بانک مسائل در ۱۱ دانشکده تخصصی سازماندهی شده‌اند.',
                'All 16 foundation chapters, 164 interactive modules, 27 engineering solvers, 2D P-Δ Frame analyzer, 3D studios, and problem banks are organized across 11 specialized faculties.'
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
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{uiLang === 'fa' ? 'ماژول پایه' : 'Core Modules'}</div>
            </div>
          </div>
        </div>

        {/* Resume Last Studied Lesson Banner */}
        {lastStudied && ALL_UNIVERSITY_LESSONS[lastStudied.lessonId] && (() => {
          const rFac = getFacultyById(lastStudied.facultyId);
          const rLesson = ALL_UNIVERSITY_LESSONS[lastStudied.lessonId];
          if (!rFac || !rLesson) return null;
          return (
            <div className="rounded-xl border border-teal-200 dark:border-teal-900/60 bg-teal-50/70 dark:bg-teal-950/20 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs font-bold text-teal-800 dark:text-teal-300">
                  {t('ادامه آخرین درس مطالعه‌شده', 'Continue Where You Left Off')} · <span className="font-mono-tabular">{rFac.code}</span>
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {langMode === 'en' ? rLesson.titleEn : rLesson.titleFa}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectFaculty(rFac.id, rLesson.subtopicId)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors shrink-0 cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? 'ادامه مطالعه درس' : 'Resume Lesson'}</span>
              </button>
            </div>
          );
        })()}

        {/* Freshman Pre-Chapter 0 Callout for High-School Graduates */}
        {onOpenCivilIntro && (
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>
                  {t(
                    'تازه از دبیرستان وارد شده‌اید یا نمی‌دانید مهندسی عمران دقیقاً چیست؟',
                    'Fresh From High School or New to Civil Engineering?'
                  )}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {t(
                  'از پیش‌فصل ۰ شروع کنید: توضیح کاملاً ساده بدون پیش‌نیاز + آزمایشگاه حسی انتقال بار و زلزله تا خاک.',
                  'Start with Pre-Chapter 0: zero-prerequisite guide from high-school physics plus interactive load-path lab.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCivilIntro}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-colors shrink-0 cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>{t('پیش‌فصل ۰: اصلاً عمران چیست؟', 'Pre-Chapter 0: What Is Civil Eng.?')}</span>
              {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}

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

                  {/* Clean Topic Preview Line (No Pill Clutter) */}
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 pt-0.5">
                    {fac.subtopics
                      .slice(0, 3)
                      .map((st) => (langMode === 'en' ? st.titleEn : st.titleFa))
                      .join(' · ')}
                    {fac.subtopics.length > 3 ? ` (+${fac.subtopics.length - 3})` : ''}
                  </p>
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
                    <span>{uiLang === 'fa' ? 'درسنامه و سرفصل‌ها' : 'Textbook & Faculty'}</span>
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
