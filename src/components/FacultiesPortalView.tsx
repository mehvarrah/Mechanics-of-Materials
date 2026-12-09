import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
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
import { ConcreteCoreHub } from './ConcreteCoreHub';
import { SteelCoreHub } from './SteelCoreHub';
import { SeismicCoreHub } from './SeismicCoreHub';
import { MathCoreHub } from './MathCoreHub';
import { ConstructionCoreHub } from './ConstructionCoreHub';
import type { EnglishExternalNavRequest, EnglishHubTab } from './EnglishCoreHub';
const EnglishCoreHub = lazy(() =>
  import('./EnglishCoreHub').then((m) => ({ default: m.EnglishCoreHub }))
);
import { FacultySidebarNav } from './FacultySidebarNav';
import { FacultyCardHoverChrome, FacultyEmblemBadge } from './FacultyEmblem';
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
import { FAC12_MATH_LESSONS } from '../data/fac12_math_lessons';
import type { StandardUniversityLesson } from '../data/university_lessons_types';
import {
  UNIVERSITY_FACULTIES,
  getFacultyById,
  getFacultyStats,
  type FacultyAssetLink,
  type FacultyAssetTarget,
  type FacultyReadiness,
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

function assetIcon(target: FacultyAssetTarget) {
  switch (target.kind) {
    case 'calculator':
      return <Calculator className="w-4 h-4 text-[#D49A42] shrink-0" />;
    case 'advanced':
      return <Sparkles className="w-4 h-4 text-[#D49A42] shrink-0" />;
    case 'appendix':
      return <TableProperties className="w-4 h-4 text-[#173B59] dark:text-[#7DB4DD] shrink-0" />;
    case 'animation':
      return <Cpu className="w-4 h-4 text-[#D49A42] shrink-0" />;
    case 'assignments':
      return <CheckCircle2 className="w-4 h-4 text-[#173B59] dark:text-[#7DB4DD] shrink-0" />;
    case 'english_lab':
      return <Sparkles className="w-4 h-4 text-[#D49A42] shrink-0" />;
    default:
      return <BookOpen className="w-4 h-4 text-[#173B59] dark:text-[#7DB4DD] shrink-0" />;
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
  ...FAC12_MATH_LESSONS,
};

const FAC13_SUBTOPIC_ROUTE_MAP: Record<
  string,
  { tab: EnglishHubTab; lessonId?: string; actionFa: string; actionEn: string }
> = {
  eng_gen_pre_a1_a2: {
    tab: 'general_lessons',
    lessonId: 'eng_g_pre_a1_01',
    actionFa: 'ورود به درس پایه (Pre-A1–A2)',
    actionEn: 'Open Pre-A1–A2 Lesson',
  },
  eng_gen_b1_b2: {
    tab: 'general_lessons',
    lessonId: 'eng_g_b1_01',
    actionFa: 'ورود به درس میانه (B1–B2)',
    actionEn: 'Open B1–B2 Lesson',
  },
  eng_gen_c1_c2: {
    tab: 'general_lessons',
    lessonId: 'eng_g_c1_01',
    actionFa: 'ورود به درس پیشرفته (C1–C2)',
    actionEn: 'Open C1–C2 Lesson',
  },
  eng_esp_structural: {
    tab: 'esp_civil',
    lessonId: 'eng_esp_str_01',
    actionFa: 'ورود به تخصصی سازه و زلزله',
    actionEn: 'Open Structural ESP',
  },
  eng_esp_geotech: {
    tab: 'esp_civil',
    lessonId: 'eng_esp_geo_01',
    actionFa: 'ورود به تخصصی ژئوتکنیک',
    actionEn: 'Open Geotechnical ESP',
  },
  eng_esp_water_env: {
    tab: 'esp_civil',
    lessonId: 'eng_esp_hyd_01',
    actionFa: 'ورود به تخصصی آب و محیط زیست',
    actionEn: 'Open Water & Env. ESP',
  },
  eng_esp_transport_cem: {
    tab: 'esp_civil',
    lessonId: 'eng_esp_trn_01',
    actionFa: 'ورود به تخصصی حمل‌ونقل و ساخت',
    actionEn: 'Open Transport & CEM ESP',
  },
  eng_esp_math_tech: {
    tab: 'esp_civil',
    lessonId: 'eng_esp_mth_01',
    actionFa: 'ورود به زبان ریاضیات مهندسی',
    actionEn: 'Open Eng. Math ESP',
  },
  eng_msc_1264: {
    tab: 'msc_1264',
    actionFa: 'ورود به استودیوی ارشد ۱۲۶۴',
    actionEn: 'Open M.Sc. 1264 Studio',
  },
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
  const [englishNavRequest, setEnglishNavRequest] = useState<EnglishExternalNavRequest | null>(null);

  const openFac13Tab = (tab: EnglishHubTab, lessonId?: string) => {
    setEnglishNavRequest({
      tab,
      lessonId,
      nonce: Date.now(),
    });
    if (typeof window !== 'undefined') {
      const targetEl = document.getElementById('english-core-hub-workspace');
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const openFac13Subtopic = (subtopicId: string) => {
    const route = FAC13_SUBTOPIC_ROUTE_MAP[subtopicId];
    if (!route) return;
    openFac13Tab(route.tab, route.lessonId);
  };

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
            onNavigateCrossFacultyLesson={(targetFacultyId, targetLessonId) => {
              onSelectFaculty(targetFacultyId, targetLessonId);
              if (typeof window !== 'undefined') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            allLessonsMeta={ALL_UNIVERSITY_LESSONS}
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
          <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="text-xs text-[#647783] dark:text-[#94A8B6] flex flex-wrap items-center gap-1.5 min-w-0">
              {onOpenHome && (
                <>
                  <button type="button" onClick={onOpenHome} className="hover:text-[#173B59] dark:hover:text-[#E1AE5F] cursor-pointer">
                    {uiLang === 'fa' ? 'خانه' : 'Home'}
                  </button>
                  <span aria-hidden="true">/</span>
                </>
              )}
              <button
                type="button"
                onClick={() => onSelectFaculty(null)}
                className="hover:text-[#173B59] dark:hover:text-[#E1AE5F] cursor-pointer font-medium"
              >
                {uiLang === 'fa' ? `${stats.totalFaculties} دانشکده` : `${stats.totalFaculties} Faculties`}
              </button>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#173B59] dark:text-white truncate">
                {uiLang === 'fa' ? `دانشکده ${activeFaculty.num}: ${activeFaculty.titleFa}` : `Faculty ${activeFaculty.num}: ${activeFaculty.titleEn}`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileOutlineOpen(true)}
                className="lg:hidden min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F4F6F8] dark:bg-[#182C3F] border border-[#647783]/25 dark:border-[#243B4E] text-[#173B59] dark:text-[#E6EDF3] cursor-pointer"
              >
                <Menu className="w-4 h-4 text-[#D49A42]" />
                <span>{uiLang === 'fa' ? 'فهرست دروس' : 'Outline'}</span>
              </button>
              {firstLessonNode && (
                <button
                  type="button"
                  onClick={() => handleSelectCurriculumNode(firstLessonNode)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#D49A42] hover:bg-[#C08630] text-[#0F273B] cursor-pointer shadow-xs"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{uiLang === 'fa' ? 'شروع درس اول' : 'Start Lesson 1'}</span>
                </button>
              )}
              {prevFac && (
                <button
                  type="button"
                  onClick={() => onSelectFaculty(prevFac.id)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium bg-white dark:bg-[#0B1722] border border-[#647783]/25 dark:border-[#243B4E] text-[#173B59] dark:text-[#E6EDF3] hover:border-[#D49A42] cursor-pointer"
                >
                  {uiLang === 'fa' ? `قبلی` : `Prev`}
                </button>
              )}
              {nextFac && (
                <button
                  type="button"
                  onClick={() => onSelectFaculty(nextFac.id)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium bg-white dark:bg-[#0B1722] border border-[#647783]/25 dark:border-[#243B4E] text-[#173B59] dark:text-[#E6EDF3] hover:border-[#D49A42] cursor-pointer"
                >
                  {uiLang === 'fa' ? `بعدی` : `Next`}
                </button>
              )}
            </div>
          </div>

        {/* Faculty Header Card + Calm Jump Strip */}
        <section className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-5 sm:p-7 space-y-5 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div className="flex items-start gap-4 max-w-3xl">
              <FacultyEmblemBadge facultyId={activeFaculty.id} size="lg" interactive={false} className="mt-0.5 hidden sm:flex" />
              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#647783] dark:text-[#94A8B6]">
                  <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#E1AE5F]">
                    {uiLang === 'fa' ? `دانشکده ${activeFaculty.num}` : `Faculty ${activeFaculty.num}`} · {activeFaculty.code}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeFaculty.readiness === 'active'
                      ? uiLang === 'fa' ? 'دانشکده فعال' : 'Core Active'
                      : activeFaculty.readiness === 'partial'
                      ? uiLang === 'fa' ? 'دارای ابزار فعال' : 'Tools Connected'
                      : uiLang === 'fa' ? `فاز ${activeFaculty.targetPhase}` : `Phase ${activeFaculty.targetPhase}`}
                  </span>
                </div>

                <h1 className="text-xl sm:text-2xl font-bold text-[#173B59] dark:text-white leading-[1.35]">
                  {langMode === 'en' ? activeFaculty.titleEn : activeFaculty.titleFa}
                </h1>
                {langMode === 'bi' && (
                  <div className="text-sm font-medium text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                    {activeFaculty.titleEn}
                  </div>
                )}
                <p className="text-[15px] text-[#1A242D]/85 dark:text-[#CBD6DF] leading-[1.85] max-w-[68ch]">
                  {langMode === 'en' ? activeFaculty.summaryEn : activeFaculty.summaryFa}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 lg:grid-cols-1 gap-3 lg:min-w-[180px] pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-s border-[#647783]/20 dark:border-[#243B4E] lg:ps-5 text-xs">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1">
                <span className="text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? 'فصل تئوری' : 'Theory'}</span>
                <span className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{foundation.theorySections.length}</span>
              </div>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1">
                <span className="text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? 'سرفصل درس' : 'Syllabus'}</span>
                <span className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{activeCount}/{activeFaculty.subtopics.length}</span>
              </div>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1">
                <span className="text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? 'آزمایشگاه' : 'Labs'}</span>
                <span className="font-mono-tabular font-bold text-[#D49A42]">{activeFaculty.canonicalAssets.length}</span>
              </div>
            </div>
          </div>

          {/* Reading Order Bar: Horizontally Scrollable on Mobile */}
          <div className="pt-4 border-t border-[#647783]/15 dark:border-[#243B4E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full pb-0.5">
              <button
                type="button"
                onClick={() => scrollToSection('faculty-textbook-section')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#173B59] text-white hover:bg-[#102B42] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {uiLang === 'fa' ? '۱. درسنامه ساده' : '1. Textbook'}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faculty-syllabus-section')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#E6EDF3] hover:border-[#D49A42] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {uiLang === 'fa' ? '۲. سرفصل دروس' : '2. Syllabus'}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faculty-tools-section')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#E6EDF3] hover:border-[#D49A42] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {uiLang === 'fa' ? '۳. آزمایشگاه‌ها' : '3. Labs'}
              </button>
            </div>

            {onOpenCivilIntro && (
              <button
                type="button"
                onClick={onOpenCivilIntro}
                className="text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F] hover:underline cursor-pointer inline-flex items-center gap-1.5 shrink-0"
              >
                <GraduationCap className="w-4 h-4 text-[#D49A42]" />
                <span>{uiLang === 'fa' ? 'پیش‌فصل ۰: شروع از پایه' : 'Pre-Ch. 0: Start From Zero'}</span>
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
        {/* PHASE 2 DUAL-TRACK EDUCATIONAL CORE HUB — FACULTY 5 (fac05)      */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac05' && (
          <ConcreteCoreHub
            langMode={langMode}
            lessonsMap={ALL_UNIVERSITY_LESSONS}
            onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
            onOpenCalculatorMode={(calcId, concreteMode) =>
              onNavigateAsset({
                kind: 'calculator',
                calcId,
                concreteMode,
              })
            }
            onNavigateAsset={onNavigateAsset}
          />
        )}

        {/* ================================================================= */}
        {/* STAGE 1 EDUCATIONAL CORE HUB — FACULTY 6 (fac06 · Steel Design)   */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac06' && (
          <SteelCoreHub
            langMode={langMode}
            lessonsMap={ALL_UNIVERSITY_LESSONS}
            onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
            onOpenCalculatorMode={(calcId, steelMode) =>
              onNavigateAsset({
                kind: 'calculator',
                calcId,
                steelMode,
              })
            }
            onNavigateAsset={onNavigateAsset}
          />
        )}

        {/* ================================================================= */}
        {/* CHOPRA STRUCTURAL DYNAMICS INTEGRATED HUB — FACULTY 7 (fac07)     */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac07' && (
          <SeismicCoreHub
            langMode={langMode}
            lessonsMap={ALL_UNIVERSITY_LESSONS}
            onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
            onOpenCrossFacultyLesson={(targetFacultyId, targetLessonId) => {
              onSelectFaculty(targetFacultyId, targetLessonId);
              if (typeof window !== 'undefined') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onOpenCalculatorMode={(calcId, seismicMode) =>
              onNavigateAsset({
                kind: 'calculator',
                calcId,
                seismicMode,
              })
            }
            onNavigateAsset={onNavigateAsset}
          />
        )}

        {/* ================================================================= */}
        {/* CONSTRUCTION ENGINEERING & MANAGEMENT HUB — FACULTY 10 (fac10)   */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac10' && (
          <ConstructionCoreHub
            langMode={langMode}
            lessonsMap={ALL_UNIVERSITY_LESSONS}
            onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
            onOpenCalculatorMode={(constructionMode) =>
              onNavigateAsset({
                kind: 'calculator',
                calcId: 'construction_lab',
                constructionMode,
              })
            }
            onOpenCrossFacultyLesson={(targetFacultyId, targetLessonId) => {
              onSelectFaculty(targetFacultyId, targetLessonId);
              if (typeof window !== 'undefined') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          />
        )}

        {/* ================================================================= */}
        {/* MATHEMATICS & COMPUTATIONAL CIVIL ENG. HUB — FACULTY 12 (fac12)  */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac12' && (
          <MathCoreHub
            langMode={langMode}
            lessonsMap={ALL_UNIVERSITY_LESSONS}
            onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
            onOpenCrossFacultyLesson={(targetFacultyId, targetLessonId) => {
              onSelectFaculty(targetFacultyId, targetLessonId);
              if (typeof window !== 'undefined') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          />
        )}

        {/* ================================================================= */}
        {/* GENERAL & CIVIL ENGINEERING ENGLISH HUB — FACULTY 13 (fac13)      */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac13' && (
          <Suspense
            fallback={
              <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-600 dark:text-slate-300">
                {langMode === 'en'
                  ? 'Loading General & Civil Engineering English Studio...'
                  : 'در حال بارگذاری استودیوی زبان انگلیسی عمومی و تخصصی عمران...'}
              </div>
            }
          >
            <EnglishCoreHub
              langMode={langMode}
              externalNavRequest={englishNavRequest}
              onOpenCrossFaculty={(targetFacultyId) => {
                onSelectFaculty(targetFacultyId, null);
                if (typeof window !== 'undefined') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            />
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* SECTION 1 (FIRST): PLAIN-LANGUAGE DESCRIPTIVE TEXTBOOK & THEORY   */}
        {/* ================================================================= */}
        <section
          id="faculty-textbook-section"
          className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
                <BookOpen className="w-4 h-4" />
                <span>
                  {t('گام ۱ · درسنامه تئوری به زبان ساده', 'Step 1 · Plain-Language Textbook')}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                {t(
                  `مبانی و تئوری: ${activeFaculty.titleFa}`,
                  `Theory Foundations: ${activeFaculty.titleEn}`
                )}
              </h2>
            </div>

            {activeFaculty.id === 'fac01' && onOpenMechanicsIntro && (
              <button
                type="button"
                onClick={onOpenMechanicsIntro}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 hover:border-amber-500 cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>{uiLang === 'fa' ? 'آزمایشگاه حسی فصل ۰' : 'Ch. 0 Sandbox'}</span>
                {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>

          {/* High-School Bridge */}
          <div className="rounded-xl bg-slate-50/90 dark:bg-[#0B1722]/90 p-5 space-y-2.5 max-w-[74ch]">
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
              <span>{t('پل از دروس دبیرستان به این دانشکده', 'High-School Physics & Math Bridge')}</span>
            </div>
            {(langMode === 'en' ? foundation.highSchoolBridgeEn : foundation.highSchoolBridgeFa).map((para, pIdx) => (
              <p key={pIdx} className="text-[15px] text-slate-700 dark:text-slate-300 leading-[1.9]">
                <RichMathText text={para} />
              </p>
            ))}
            {langMode === 'bi' && (
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 space-y-1.5" dir="ltr">
                {foundation.highSchoolBridgeEn.map((para, pIdx) => (
                  <p key={pIdx} className="text-xs text-slate-500 dark:text-slate-400 leading-[1.7]">
                    <RichMathText text={para} />
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Physical Everyday Analogy */}
          <div className="rounded-xl bg-amber-50/50 dark:bg-amber-950/15 p-5 space-y-2 max-w-[74ch]">
            <div className="text-sm font-bold text-amber-900 dark:text-amber-300 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{langMode === 'en' ? foundation.analogyTitleEn : foundation.analogyTitleFa}</span>
            </div>
            <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-[1.9]">
              <RichMathText text={langMode === 'en' ? foundation.analogyTextEn : foundation.analogyTextFa} />
            </p>
            {langMode === 'bi' && (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-[1.7] pt-1" dir="ltr">
                <RichMathText text={foundation.analogyTextEn} />
              </p>
            )}
          </div>

          {/* Descriptive Textbook Chapters */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {foundation.theorySections.map((sec) => (
              <article
                key={sec.num}
                className="py-6 first:pt-2 last:pb-0 space-y-4 max-w-[74ch]"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tabular text-xs font-bold text-teal-700 dark:text-teal-400">
                      {uiLang === 'fa' ? `درس ${sec.num}` : `Unit ${sec.num}`}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                      {langMode === 'en' ? sec.titleEn : sec.titleFa}
                    </h3>
                  </div>
                  {langMode === 'bi' && (
                    <div className="text-xs font-medium text-teal-700 dark:text-teal-400" dir="ltr">
                      {sec.titleEn}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {(langMode === 'en' ? sec.paragraphsEn : sec.paragraphsFa).map((para, idx) => (
                    <p key={idx} className="text-[15px] text-slate-700 dark:text-slate-300 leading-[1.9]">
                      <RichMathText text={para} />
                    </p>
                  ))}
                  {langMode === 'bi' && (
                    <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 space-y-1.5" dir="ltr">
                      {sec.paragraphsEn.map((para, idx) => (
                        <p key={idx} className="text-xs text-slate-500 dark:text-slate-400 leading-[1.7]">
                          <RichMathText text={para} />
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                {(sec.everydayExampleFa || sec.everydayExampleEn) && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] px-4 py-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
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
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#122333] p-4 space-y-2">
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
          className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-6 space-y-4 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#D49A42]" />
              <span>{t('گام ۲ · سرفصل‌ها و درسنامه‌های تخصصی ۱۶بخشی دانشکده', 'Step 2 · Faculty Syllabus & 16-Section Lessons')}</span>
            </h2>
            <span className="text-xs font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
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
                      ? 'border-[#173B59]/20 dark:border-[#243B4E] bg-[#F4F6F8]/60 dark:bg-[#0B1722]'
                      : sub.status === 'shared_tool'
                      ? 'border-[#D49A42]/35 dark:border-[#D49A42]/30 bg-[#FDF9F1]/60 dark:bg-[#182633]'
                      : 'border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/40 dark:bg-[#0B1722]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[11px] font-bold text-[#647783]">
                        {String(idx + 1).padStart(2, '0')}
                        {(() => {
                          if (!sub.track) return null;
                          const trackLabels: Record<string, { fa: string; en: string }> = {
                            concrete_tech: { fa: 'تکنولوژی بتن', en: 'Concrete Tech' },
                            rc_design: { fa: 'بتن‌آرمه', en: 'RC Design' },
                            applied_seismic: { fa: 'مهندسی زلزله کاربردی', en: 'Applied Seismic' },
                            chopra_part1: { fa: 'چوپرا · بخش ۱ (SDOF)', en: 'Chopra · Part I (SDOF)' },
                            chopra_part2: { fa: 'چوپرا · بخش ۲ (MDOF)', en: 'Chopra · Part II (MDOF)' },
                            chopra_part3: { fa: 'چوپرا · بخش ۳ (طراحی لرزه‌ای)', en: 'Chopra · Part III (Design)' },
                            chopra_appendices: { fa: 'چوپرا · ضمایم', en: 'Chopra · Appendices' },
                            math_track_a: { fa: 'مسیر A · پیش‌نیازها', en: 'Track A · Foundations' },
                            math_track_b: { fa: 'مسیر B · حسابان ۱', en: 'Track B · Calculus I' },
                            math_track_c: { fa: 'مسیر C · حسابان ۲', en: 'Track C · Calculus II' },
                            math_track_d: { fa: 'مسیر D · جبر خطی', en: 'Track D · Linear Algebra' },
                            math_track_e: { fa: 'مسیر E · معادلات دیفرانسیل', en: 'Track E · ODEs' },
                            math_track_f: { fa: 'مسیر F · ریاضی مهندسی', en: 'Track F · Eng. Math' },
                            math_track_g: { fa: 'مسیر G · محاسبات عددی', en: 'Track G · Numerical' },
                            math_track_h: { fa: 'مسیر H · آمار و احتمال', en: 'Track H · Probability' },
                            math_track_i: { fa: 'مسیر I · بهینه‌سازی', en: 'Track I · Optimization' },
                            math_track_j: { fa: 'مسیر J · محاسبات علمی', en: 'Track J · Computing' },
                            math_track_k: { fa: 'مسیر K · ریاضی پیشرفته', en: 'Track K · Advanced Math' },
                            eng_general: { fa: 'مسیر ۱ · انگلیسی عمومی', en: 'Track 1 · General English' },
                            eng_esp: { fa: 'مسیر ۲ · تخصصی عمران', en: 'Track 2 · Civil ESP' },
                            eng_msc: { fa: 'مسیر ۳ · ارشد ۱۲۶۴', en: 'Track 3 · M.Sc. 1264' },
                          };
                          const label = trackLabels[sub.track];
                          if (!label) return null;
                          return (
                            <span className="font-sans font-medium text-emerald-700 dark:text-emerald-400 ms-1.5">
                              · {uiLang === 'fa' ? label.fa : label.en}
                            </span>
                          );
                        })()}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                          isDone
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : sub.status === 'active'
                            ? 'text-[#173B59] dark:text-[#9AC0DC]'
                            : sub.status === 'shared_tool'
                            ? 'text-[#986921] dark:text-[#E1AE5F]'
                            : 'text-[#647783] dark:text-[#94A8B6]'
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
                    <div className="text-sm font-bold text-[#173B59] dark:text-white">
                      {langMode === 'en' ? sub.titleEn : sub.titleFa}
                    </div>
                    {langMode === 'bi' && (
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                        {sub.titleEn}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {sub.hasLesson && ALL_UNIVERSITY_LESSONS[lessonKey] && (
                      <button
                        type="button"
                        onClick={() => onSelectFaculty(activeFaculty.id, lessonKey)}
                        className="inline-flex items-center justify-between gap-2 flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#102B42] text-white cursor-pointer"
                      >
                        <span className="truncate">{uiLang === 'fa' ? 'درسنامه ۱۶بخشی' : '16-Sec Lesson'}</span>
                        {isRtl ? <ArrowLeft className="w-3.5 h-3.5 text-[#D49A42] shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 text-[#D49A42] shrink-0" />}
                      </button>
                    )}
                    {activeFaculty.id === 'fac13' && FAC13_SUBTOPIC_ROUTE_MAP[sub.id] && (
                      <button
                        type="button"
                        onClick={() => openFac13Subtopic(sub.id)}
                        className="inline-flex items-center justify-between gap-2 flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#102B42] dark:bg-[#E1AE5F] dark:hover:bg-[#D49A42] text-white dark:text-[#0B1C2C] cursor-pointer transition-colors"
                      >
                        <span className="truncate">
                          {uiLang === 'fa'
                            ? FAC13_SUBTOPIC_ROUTE_MAP[sub.id].actionFa
                            : FAC13_SUBTOPIC_ROUTE_MAP[sub.id].actionEn}
                        </span>
                        {isRtl ? (
                          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        )}
                      </button>
                    )}
                    {linked ? (
                      <button
                        type="button"
                        onClick={() => onNavigateAsset(linked.target)}
                        className="inline-flex items-center justify-between gap-2 flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] text-[#173B59] dark:text-[#E1AE5F] hover:border-[#D49A42] cursor-pointer"
                      >
                        <span className="truncate">{linked.badge} · {uiLang === 'fa' ? 'ابزار / منبع' : 'Open Tool'}</span>
                        {isRtl ? <ArrowLeft className="w-3.5 h-3.5 shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    ) : !sub.hasLesson ? (
                      <div className="text-[11px] text-[#647783] pt-0.5">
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
            <div className="pt-5 mt-2 border-t border-[#647783]/20 dark:border-[#243B4E] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <h3 className="text-sm sm:text-base font-bold text-[#173B59] dark:text-white">
                    {t(
                      'بخش ب · کل مقاومت مصالح (۱۶ فصل و ۱۶۴ ماژول تعاملی در دانشکده ۱)',
                      'Part B · Complete Mechanics of Materials (16 Chapters · 164 Modules)'
                    )}
                  </h3>
                  <p className="text-xs text-[#647783] dark:text-[#94A8B6]">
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
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] hover:border-[#D49A42] text-[#173B59] dark:text-[#E6EDF3] cursor-pointer"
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
                      className="text-start rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722] hover:border-[#D49A42] p-3.5 space-y-2 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular">
                        <span className="font-bold text-[#173B59] dark:text-[#E1AE5F]">{chNode.code}</span>
                        <span className="text-[#647783] dark:text-[#94A8B6]">
                          {modDoneCount}/{modTotalCount} {uiLang === 'fa' ? 'ماژول' : 'mod'}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-[#173B59] dark:text-white line-clamp-1">
                        {langMode === 'en' ? chNode.titleEn : chNode.titleFa}
                      </div>
                      <div className="w-full h-1 rounded-full bg-[#E8EEF2] dark:bg-[#1E3549] overflow-hidden">
                        <div className="h-full bg-[#D49A42]" style={{ width: `${modPct}%` }} />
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
          className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-6 space-y-4 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-white flex items-center gap-2">
              <Link2 className="w-4 h-4 text-[#D49A42]" />
              <span>
                {activeFaculty.id === 'fac13'
                  ? t(
                      'گام ۳ · آزمایشگاه‌های تعاملی زبان انگلیسی و ابزارهای متصل',
                      'Step 3 · Interactive English Labs & Connected Reference Tools'
                    )
                  : t(
                      'گام ۳ · آزمایشگاه‌های محاسباتی و ابزارهای متصل',
                      'Step 3 · Connected Labs & Engineering Solvers'
                    )}
              </span>
            </h2>
            <span className="text-xs text-[#647783] dark:text-[#94A8B6]">
              {uiLang === 'fa'
                ? 'تمامی لینک‌ها بدون تکرار به نسخه اصلی ابزار/درس متصل می‌شوند'
                : 'Single canonical instance per tool — shared cleanly across faculties'}
            </span>
          </div>

          {activeFaculty.canonicalAssets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#647783]/35 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] p-5 text-xs text-[#647783] dark:text-[#94A8B6] flex items-center gap-3">
              <Clock className="w-4 h-4 text-[#D49A42] shrink-0" />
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
                  onClick={() => {
                    if (asset.target.kind === 'english_lab') {
                      openFac13Tab(asset.target.tab);
                    } else {
                      onNavigateAsset(asset.target);
                    }
                  }}
                  className="text-start p-3.5 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8]/70 dark:bg-[#0B1722] hover:border-[#D49A42] hover:bg-white dark:hover:bg-[#182C3F] transition-colors flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="mt-0.5">{assetIcon(asset.target)}</div>
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-bold text-[#173B59] dark:text-white leading-snug">
                        {langMode === 'en' ? asset.labelEn : asset.labelFa}
                      </div>
                      {langMode === 'bi' && (
                        <div className="text-[11px] text-[#647783] dark:text-[#94A8B6] truncate" dir="ltr">
                          {asset.labelEn}
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <span
                          dir="ltr"
                          className="inline-block px-1.5 py-0.5 rounded bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] font-mono-tabular text-[10px] font-semibold text-[#173B59] dark:text-[#E1AE5F]"
                        >
                          {asset.badge}
                        </span>
                        <span className="text-[10px] text-[#647783] dark:text-[#94A8B6]">
                          {asset.isPrimaryHome
                            ? uiLang === 'fa' ? 'پایگاه اصلی' : 'Primary'
                            : uiLang === 'fa' ? 'دسترسی مشترک' : 'Shared'}
                        </span>
                      </div>
                    </div>
                  </div>
                  {asset.target.kind === 'english_lab' ? (
                    isRtl ? (
                      <ArrowLeft className="w-3.5 h-3.5 text-[#D49A42] shrink-0 mt-0.5" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5 text-[#D49A42] shrink-0 mt-0.5" />
                    )
                  ) : (
                    <ExternalLink className="w-3.5 h-3.5 text-[#647783] shrink-0 mt-0.5" />
                  )}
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
      {/* Calm University Faculties Header */}
      <section className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-5 sm:p-7 space-y-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-xl sm:text-2xl font-bold text-[#173B59] dark:text-white">
              {t(`${stats.totalFaculties} دانشکده تخصصی دانشگاه عمران`, `${stats.totalFaculties} Civil Engineering Faculties`)}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#1A242D]/80 dark:text-[#CBD6DF] leading-[1.85]">
              {t(
                `تمامی درسنامه‌ها، سرفصل‌های ۱۶بخشی، ۱۶۴ ماژول تعاملی و آزمایشگاه‌های محاسباتی در ${stats.totalFaculties} دانشکده منظم سازماندهی شده‌اند.`,
                `All descriptive textbooks, 16-section lessons, 164 interactive modules, and engineering solvers organized across ${stats.totalFaculties} faculties.`
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#647783] dark:text-[#94A8B6] font-mono-tabular shrink-0">
            <span><strong className="text-[#173B59] dark:text-white">{stats.totalFaculties}</strong> {uiLang === 'fa' ? 'دانشکده' : 'Faculties'}</span>
            <span><strong className="text-[#173B59] dark:text-white">{stats.totalSubtopics}</strong> {uiLang === 'fa' ? 'سرفصل' : 'Topics'}</span>
            <span><strong className="text-[#D49A42]">164</strong> {uiLang === 'fa' ? 'ماژول' : 'Modules'}</span>
          </div>
        </div>

        {/* Resume Last Studied Lesson Strip */}
        {lastStudied && ALL_UNIVERSITY_LESSONS[lastStudied.lessonId] && (() => {
          const rFac = getFacultyById(lastStudied.facultyId);
          const rLesson = ALL_UNIVERSITY_LESSONS[lastStudied.lessonId];
          if (!rFac || !rLesson) return null;
          return (
            <div className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F]">
                  {t('ادامه آخرین مطالعه', 'Continue Reading')} · <span className="font-mono-tabular">{rFac.code}</span>
                </div>
                <div className="text-sm font-bold text-[#1A242D] dark:text-white truncate">
                  {langMode === 'en' ? rLesson.titleEn : rLesson.titleFa}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectFaculty(rFac.id, rLesson.subtopicId)}
                className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold bg-[#D49A42] hover:bg-[#C08630] text-[#0F273B] transition-colors shrink-0 cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap shadow-xs"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? 'ادامه درس' : 'Resume'}</span>
              </button>
            </div>
          );
        })()}

        {/* Search & Scrollable Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-4 border-t border-[#647783]/15 dark:border-[#243B4E]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#647783] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                uiLang === 'fa'
                  ? 'جستجو در دانشکده‌ها و دروس (بتن، خاک، پل...)'
                  : 'Search faculties or topics (concrete, soil, bridge...)'
              }
              className="w-full min-h-[44px] ps-10 pe-3.5 py-2 rounded-xl border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] text-base sm:text-sm text-[#1A242D] dark:text-white focus:outline-none focus:border-[#D49A42]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5">
            {(
              [
                { id: 'all', fa: `همه (${stats.totalFaculties})`, en: `All (${stats.totalFaculties})` },
                { id: 'active', fa: 'هسته فعال', en: 'Core Active' },
                { id: 'partial', fa: 'ابزار مشترک', en: 'Shared Tools' },
                { id: 'roadmap', fa: 'فازهای بعدی', en: 'Upcoming' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setReadinessFilter(btn.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  readinessFilter === btn.id
                    ? 'bg-[#173B59] border-[#173B59] text-white'
                    : 'bg-white dark:bg-[#0B1722] border-[#647783]/25 dark:border-[#243B4E] text-[#647783] dark:text-[#CBD6DF] hover:border-[#D49A42]'
                }`}
              >
                {uiLang === 'fa' ? btn.fa : btn.en}
              </button>
            ))}

            <button
              type="button"
              onClick={onOpenAllChapters}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#182C3F] text-[#173B59] dark:text-[#E6EDF3] hover:border-[#D49A42] cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Compass className="w-3.5 h-3.5 text-[#D49A42]" />
              <span>{uiLang === 'fa' ? '۱۶ فصل مقاومت' : '16 Chapters'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Architectural 12-Faculty Portal Grid */}
      {filteredFaculties.length === 0 ? (
        <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-10 text-center text-sm text-[#647783] dark:text-[#94A8B6]">
          {uiLang === 'fa' ? 'دانشکده یا سرفصلی مطابق جستجو یافت نشد.' : 'No matching faculty or subtopic found.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {filteredFaculties.map((fac) => {
            const connectedCount = fac.subtopics.filter((s) => s.status !== 'upcoming').length;
            const totalLessons = fac.subtopics.length;
            const coveragePct = totalLessons > 0 ? Math.round((connectedCount / totalLessons) * 100) : 0;

            return (
              <button
                key={fac.id}
                type="button"
                onClick={() => onSelectFaculty(fac.id)}
                className="group relative overflow-hidden text-start bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] hover:border-[#D49A42]/80 dark:hover:border-[#E1AE5F]/75 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_14px_30px_-14px_rgba(15,39,59,0.2)] dark:hover:shadow-[0_16px_32px_-14px_rgba(0,0,0,0.55)] cursor-pointer shadow-xs motion-reduce:transform-none"
              >
                <FacultyCardHoverChrome isRtl={isRtl} />

                <div className="relative z-10 space-y-3.5">
                  {/* Top Row: Bespoke Emblem Medallion + Code & Lesson Coverage */}
                  <div className="flex items-start gap-3">
                    <FacultyEmblemBadge facultyId={fac.id} size="md" />
                    <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular">
                        <span className="font-bold text-[#173B59] dark:text-[#E1AE5F]">
                          {String(fac.num).padStart(2, '0')} · {fac.code}
                        </span>
                        <span className="text-[#647783] dark:text-[#94A8B6]">
                          {connectedCount}/{totalLessons} {uiLang === 'fa' ? 'درس' : 'lessons'}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#647783] dark:text-[#94A8B6] truncate">
                        {fac.readiness === 'active'
                          ? uiLang === 'fa' ? 'هسته فعال دانشگاهی' : 'Core Active Faculty'
                          : fac.readiness === 'partial'
                          ? uiLang === 'fa' ? 'درسنامه و ابزار فعال' : 'Active Lessons & Tools'
                          : uiLang === 'fa' ? `برنامه فاز ${fac.targetPhase}` : `Phase ${fac.targetPhase} Track`}
                      </div>
                    </div>
                  </div>

                  {/* Title, Subtitle & Description */}
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-[#173B59] dark:text-white group-hover:text-[#1F4E75] dark:group-hover:text-[#E1AE5F] transition-colors leading-snug">
                      {langMode === 'en' ? fac.titleEn : fac.titleFa}
                    </h2>
                    {langMode === 'bi' && (
                      <div className="text-xs font-medium text-[#647783] dark:text-[#94A8B6] truncate" dir="ltr">
                        {fac.titleEn}
                      </div>
                    )}
                    <p className="text-[13px] sm:text-sm text-[#1A242D]/80 dark:text-[#CBD6DF] leading-[1.8] line-clamp-2 pt-0.5">
                      {langMode === 'en' ? fac.summaryEn : fac.summaryFa}
                    </p>
                  </div>

                  <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed line-clamp-1">
                    {fac.subtopics
                      .slice(0, 3)
                      .map((st) => (langMode === 'en' ? st.titleEn : st.titleFa))
                      .join(' · ')}
                  </p>
                </div>

                {/* Bottom Action & Coverage Bar */}
                <div className="relative z-10 space-y-3 pt-1">
                  <svg
                    viewBox="0 0 100 2"
                    preserveAspectRatio="none"
                    className="w-full h-[2px] rounded-full overflow-hidden block"
                    aria-hidden="true"
                  >
                    <rect
                      x="0"
                      y="0"
                      width="100"
                      height="2"
                      className="fill-[#647783]/15 dark:fill-[#243B4E]"
                    />
                    <rect
                      x={isRtl ? 100 - Math.max(coveragePct, 12) : 0}
                      y="0"
                      width={Math.max(coveragePct, 12)}
                      height="2"
                      className="fill-[#D49A42] dark:fill-[#E1AE5F] opacity-75 group-hover:opacity-100 transition-opacity duration-200"
                    />
                  </svg>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-[#647783] dark:text-[#94A8B6] font-mono-tabular">
                      {fac.canonicalAssets.length} {uiLang === 'fa' ? 'آزمایشگاه و منبع' : 'labs & assets'}
                    </span>
                    <span className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#173B59] group-hover:bg-[#0F273B] dark:bg-[#1B4263] dark:group-hover:bg-[#D49A42] text-white dark:group-hover:text-[#0F273B] transition-colors duration-200 whitespace-nowrap shadow-xs">
                      <span>{uiLang === 'fa' ? 'ورود به دانشکده' : 'Open Faculty'}</span>
                      {isRtl ? (
                        <ArrowLeft className="w-3.5 h-3.5 text-[#D49A42] dark:group-hover:text-[#0F273B] transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transform-none" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-[#D49A42] dark:group-hover:text-[#0F273B] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none" />
                      )}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
