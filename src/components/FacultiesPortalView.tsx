import React, { Suspense, lazy, memo, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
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
const UniversityLessonView = lazy(() =>
  import('./UniversityLessonView').then((m) => ({ default: m.UniversityLessonView }))
);
const HighwayCoreHub = lazy(() =>
  import('./HighwayCoreHub').then((m) => ({ default: m.HighwayCoreHub }))
);
const GeotechCoreHub = lazy(() =>
  import('./GeotechCoreHub').then((m) => ({ default: m.GeotechCoreHub }))
);
const StructuralCoreHub = lazy(() =>
  import('./StructuralCoreHub').then((m) => ({ default: m.StructuralCoreHub }))
);
const ConcreteCoreHub = lazy(() =>
  import('./ConcreteCoreHub').then((m) => ({ default: m.ConcreteCoreHub }))
);
const SteelCoreHub = lazy(() =>
  import('./SteelCoreHub').then((m) => ({ default: m.SteelCoreHub }))
);
const SeismicCoreHub = lazy(() =>
  import('./SeismicCoreHub').then((m) => ({ default: m.SeismicCoreHub }))
);
const MathCoreHub = lazy(() =>
  import('./MathCoreHub').then((m) => ({ default: m.MathCoreHub }))
);
const ConstructionCoreHub = lazy(() =>
  import('./ConstructionCoreHub').then((m) => ({ default: m.ConstructionCoreHub }))
);
import type { EnglishExternalNavRequest, EnglishHubTab } from './EnglishCoreHub';
const EnglishCoreHub = lazy(() =>
  import('./EnglishCoreHub').then((m) => ({ default: m.EnglishCoreHub }))
);
import { FacultySidebarNav } from './FacultySidebarNav';
import {
  FacultyCardHoverChrome,
  FacultyEmblemBadge,
  handleIosCardPointerMove,
} from './FacultyEmblem';
import {
  STUDY_PROGRESS_EVENT,
  buildFacultyCurriculum,
  getFac13CompletedTargetIds,
  readCompletedLessonIds,
  readLastStudiedLesson,
  resolveFac13ActiveNodeKey,
  type FacultyCurriculumNode,
} from '../lib/study_progress';
import { readEnglishLearnerState } from '../lib/english_progress';
import { FACULTY_FOUNDATIONS } from '../data/faculty_foundations';
import {
  prefetchFacultyLessons,
  useFacultyLessons,
} from '../lib/faculty_lessons_loader';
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

const CALC_BADGE_LABELS: Record<string, { fa: string; en: string }> = {
  statics_lab: { fa: 'آزمایشگاه استاتیک', en: 'Statics Lab' },
  structural_lab: { fa: 'آزمایشگاه تحلیل سازه', en: 'Structural Lab' },
  geotech_lab: { fa: 'آزمایشگاه مکانیک خاک', en: 'Geotech Lab' },
  highway_lab: { fa: 'آزمایشگاه راهسازی', en: 'Highway Lab' },
  concrete_lab: { fa: 'آزمایشگاه بتن', en: 'Concrete Lab' },
  steel_lab: { fa: 'آزمایشگاه فولاد', en: 'Steel Lab' },
  seismic_lab: { fa: 'آزمایشگاه زلزله', en: 'Seismic Lab' },
  water_env_lab: { fa: 'آزمایشگاه آب و محیط‌زیست', en: 'Water & Env Lab' },
  surveying_lab: { fa: 'آزمایشگاه نقشه‌برداری', en: 'Surveying Lab' },
  construction_lab: { fa: 'آزمایشگاه مدیریت ساخت', en: 'Construction Lab' },
  special_structures_lab: { fa: 'آزمایشگاه سازه‌های خاص', en: 'Special Structures Lab' },
  frame_2d: { fa: 'تحلیلگر قاب FEM', en: '2D Frame FEM' },
  chopra_dynamics: { fa: 'استودیو دینامیک چوپرا', en: 'Chopra Dynamics' },
  stress_transform: { fa: 'دایره مور و تنش', en: 'Mohr & Stress' },
  pressure_vessel: { fa: 'مخازن تحت فشار', en: 'Pressure Vessel' },
  column_buckling: { fa: 'کمانش ستون', en: 'Column Buckling' },
  axial_stress: { fa: 'تنش محوری و برشی', en: 'Axial & Shear' },
  beam_deflection: { fa: 'خیز تیرها', en: 'Beam Deflection' },
  bending_stress: { fa: 'تنش خمشی', en: 'Bending Stress' },
  torsion_shaft: { fa: 'پیچش شفت', en: 'Torsion Solver' },
  section_props: { fa: 'خواص مقطع', en: 'Section Props' },
};

function formatAssetBadge(asset: FacultyAssetLink, uiLang: 'fa' | 'en'): string {
  const { target } = asset;
  switch (target.kind) {
    case 'calculator': {
      const mapped = CALC_BADGE_LABELS[target.calcId];
      if (mapped) return uiLang === 'fa' ? mapped.fa : mapped.en;
      return uiLang === 'fa' ? 'ماشین‌حساب مهندسی' : 'SI Solver';
    }
    case 'chapter': {
      const chMatch = target.chapterId.match(/^ch(\d+)$/);
      if (chMatch) {
        const num = Number(chMatch[1]);
        return uiLang === 'fa' ? `فصل ${num}` : `Ch. ${num}`;
      }
      return uiLang === 'fa' ? 'فصل درسی' : 'Chapter';
    }
    case 'animation':
      return uiLang === 'fa' ? 'استودیو ۳بعدی' : '3D Studio';
    case 'appendix':
      return uiLang === 'fa' ? 'جداول و ضمائم' : 'Reference Tables';
    case 'advanced':
      return uiLang === 'fa' ? 'مبحث تکمیلی' : 'Advanced Topic';
    case 'assignments':
      return uiLang === 'fa' ? 'تمرین و آزمون' : 'Practice & Exams';
    case 'english_lab':
      return asset.badge;
    default:
      return asset.badge;
  }
}

// Per-faculty lesson maps are loaded on demand via useFacultyLessons() in ../lib/faculty_lessons_loader.ts.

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

export const FacultiesPortalView: React.FC<FacultiesPortalViewProps> = memo(({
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
  const deferredQuery = useDeferredValue(query);
  const [readinessFilter, setReadinessFilter] = useState<'all' | FacultyReadiness>('all');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileOutlineOpen, setMobileOutlineOpen] = useState<boolean>(false);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => readCompletedLessonIds());
  const [fac13CompletedIds, setFac13CompletedIds] = useState<string[]>(() =>
    getFac13CompletedTargetIds(readEnglishLearnerState())
  );
  const [lastStudied, setLastStudied] = useState<{ facultyId: string; lessonId: string } | null>(() =>
    readLastStudiedLesson()
  );
  const [englishNavRequest, setEnglishNavRequest] = useState<EnglishExternalNavRequest | null>(null);
  const [fac13ActiveNodeKey, setFac13ActiveNodeKey] = useState<string>('overview');

  const openFac13Tab = useCallback((tab: EnglishHubTab, lessonId?: string) => {
    setEnglishNavRequest((prev) => ({
      tab,
      lessonId,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
    setFac13ActiveNodeKey(
      resolveFac13ActiveNodeKey(
        tab,
        tab === 'general_lessons' ? lessonId ?? null : null,
        tab === 'esp_civil' ? lessonId ?? null : null
      )
    );
    if (typeof window !== 'undefined') {
      const targetEl = document.getElementById('english-core-hub-workspace');
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, []);

  const handleEnglishNavChange = useCallback(
    (nav: { tab: EnglishHubTab; generalLessonId: string | null; espLessonId: string | null }) => {
      setFac13ActiveNodeKey(
        resolveFac13ActiveNodeKey(nav.tab, nav.generalLessonId, nav.espLessonId)
      );
    },
    []
  );

  const openFac13Subtopic = (subtopicId: string) => {
    const route = FAC13_SUBTOPIC_ROUTE_MAP[subtopicId];
    if (!route) return;
    openFac13Tab(route.tab, route.lessonId);
  };

  useEffect(() => {
    const sync = () => {
      setCompletedLessonIds(readCompletedLessonIds());
      setFac13CompletedIds(getFac13CompletedTargetIds(readEnglishLearnerState()));
      setLastStudied(readLastStudiedLesson());
    };
    sync();
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, sync);
      return () => window.removeEventListener(STUDY_PROGRESS_EVENT, sync);
    }
    return undefined;
  }, [selectedFacultyId, selectedLessonId]);

  useEffect(() => {
    if (selectedFacultyId !== 'fac13') {
      setFac13ActiveNodeKey('overview');
    }
  }, [selectedFacultyId]);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const stats = useMemo(() => getFacultyStats(), []);

  const filteredFaculties = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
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
  }, [deferredQuery, readinessFilter]);

  const activeFaculty = useMemo(
    () => (selectedFacultyId ? getFacultyById(selectedFacultyId) : null),
    [selectedFacultyId]
  );

  const {
    lessons: activeFacultyLessons,
    allCachedLessons,
    loading: lessonsLoading,
  } = useFacultyLessons(activeFaculty?.id ?? null, selectedLessonId);

  const resolvedLessonKey = selectedLessonId
    ? activeFacultyLessons[selectedLessonId]
      ? selectedLessonId
      : activeFaculty?.subtopics.find((s) => s.id === selectedLessonId)?.lessonId || selectedLessonId
    : null;
  const activeLesson = resolvedLessonKey ? activeFacultyLessons[resolvedLessonKey] || null : null;

  const curriculumNodes = useMemo(
    () => (activeFaculty ? buildFacultyCurriculum(activeFaculty.id, activeFacultyLessons) : []),
    [activeFaculty, activeFacultyLessons]
  );

  const handleSelectCurriculumNode = (node: FacultyCurriculumNode) => {
    if (!activeFaculty) return;
    if (node.kind === 'english_studio') {
      openFac13Tab(node.englishTab || 'general_lessons', node.englishLessonId);
      setFac13ActiveNodeKey(node.key);
      return;
    }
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
  if (activeFaculty && selectedLessonId && !activeLesson && lessonsLoading) {
    return (
      <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-10 text-center space-y-3">
        <div className="w-8 h-8 mx-auto rounded-full border-2 border-[#173B59]/25 border-t-[#D49A42] animate-spin" />
        <p className="text-sm font-medium text-[#4A6170] dark:text-[#B9C8D3]">
          {langMode === 'en'
            ? `Loading ${activeFaculty.titleEn} lesson...`
            : `در حال بارگذاری درسنامه ${activeFaculty.titleFa}...`}
        </p>
      </div>
    );
  }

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
          <Suspense
            fallback={
              <div className="bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-10 text-center space-y-3">
                <div className="w-8 h-8 mx-auto rounded-full border-2 border-[#173B59]/25 border-t-[#D49A42] animate-spin" />
                <p className="text-sm text-[#4A6170] dark:text-[#B9C8D3]">
                  {langMode === 'en' ? 'Loading lesson workspace...' : 'در حال آماده‌سازی محیط درسنامه...'}
                </p>
              </div>
            }
          >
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
              allLessonsMeta={allCachedLessons}
              onOpenCalculator={(calcId, staticsMode, structuralMode, geotechMode, highwayMode, concreteMode, steelMode, seismicMode, waterMode, surveyingMode, constructionMode, specialMode) =>
                onNavigateAsset({ kind: 'calculator', calcId, staticsMode, structuralMode, geotechMode, highwayMode, concreteMode, steelMode, seismicMode, waterMode, surveyingMode, constructionMode, specialMode })
              }
            />
          </Suspense>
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
          activeNodeKey={activeFaculty.id === 'fac13' ? fac13ActiveNodeKey : 'overview'}
          completedLessonIds={activeFaculty.id === 'fac13' ? fac13CompletedIds : completedLessonIds}
          completedModuleKeys={completedModuleKeys}
          chapterModuleKeysMap={chapterModuleKeysMap}
          onSelectFaculty={(fid) => onSelectFaculty(fid, null)}
          onSelectOverview={() => {
            if (activeFaculty.id === 'fac13') {
              setFac13ActiveNodeKey('overview');
            }
            scrollToSection('faculty-textbook-section');
          }}
          onSelectNode={handleSelectCurriculumNode}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileOutlineOpen}
          onCloseMobile={() => setMobileOutlineOpen(false)}
        />

        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Breadcrumb + Quick Curriculum Controls */}
          <div className="uni-panel px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="uni-kicker flex flex-wrap items-center gap-1.5 min-w-0">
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

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full">
              <button
                type="button"
                onClick={() => setMobileOutlineOpen(true)}
                className="lg:hidden uni-btn-secondary"
              >
                <Menu className="w-4 h-4 text-[#D49A42]" />
                <span>{uiLang === 'fa' ? 'فهرست دروس' : 'Outline'}</span>
              </button>
              {firstLessonNode && (
                <button
                  type="button"
                  onClick={() => handleSelectCurriculumNode(firstLessonNode)}
                  className="uni-btn-gold"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{uiLang === 'fa' ? 'شروع درس اول' : 'Start Lesson 1'}</span>
                </button>
              )}
              {prevFac && (
                <button
                  type="button"
                  onClick={() => onSelectFaculty(prevFac.id)}
                  className="uni-btn-secondary"
                >
                  {uiLang === 'fa' ? 'قبلی' : 'Prev'}
                </button>
              )}
              {nextFac && (
                <button
                  type="button"
                  onClick={() => onSelectFaculty(nextFac.id)}
                  className="uni-btn-secondary"
                >
                  {uiLang === 'fa' ? 'بعدی' : 'Next'}
                </button>
              )}
            </div>
          </div>

        {/* Faculty Header Card + Unified Mobile-First Jump Strip */}
        <section className="uni-panel p-4 sm:p-6 lg:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div className="flex items-start gap-3.5 sm:gap-4 max-w-3xl">
              <FacultyEmblemBadge facultyId={activeFaculty.id} size="sm" interactive={false} className="mt-0.5 flex sm:hidden shrink-0" />
              <FacultyEmblemBadge facultyId={activeFaculty.id} size="lg" interactive={false} className="mt-0.5 hidden sm:flex shrink-0" />
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 uni-kicker">
                  <span className="uni-kicker-code">
                    {uiLang === 'fa' ? `دانشکده ${activeFaculty.num}` : `Faculty ${activeFaculty.num}`} · {activeFaculty.code}
                  </span>
                  <span aria-hidden="true" className="opacity-50">·</span>
                  <span>
                    {activeFaculty.readiness === 'active'
                      ? uiLang === 'fa' ? 'دانشکده فعال' : 'Core Active'
                      : activeFaculty.readiness === 'partial'
                      ? uiLang === 'fa' ? 'دارای ابزار فعال' : 'Tools Connected'
                      : uiLang === 'fa' ? `فاز ${activeFaculty.targetPhase}` : `Phase ${activeFaculty.targetPhase}`}
                  </span>
                </div>

                <h1 className="uni-h1">
                  {langMode === 'en' ? activeFaculty.titleEn : activeFaculty.titleFa}
                </h1>
                {langMode === 'bi' && (
                  <div className="text-sm font-medium text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                    {activeFaculty.titleEn}
                  </div>
                )}
                <p className="uni-lead">
                  {langMode === 'en' ? activeFaculty.summaryEn : activeFaculty.summaryFa}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 lg:grid-cols-1 gap-3 lg:min-w-[184px] pt-3.5 lg:pt-0 border-t lg:border-t-0 lg:border-s uni-divider lg:ps-5 text-xs">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-0.5">
                <span className="text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? 'فصل تئوری' : 'Theory'}</span>
                <span className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{foundation.theorySections.length}</span>
              </div>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-0.5">
                <span className="text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? 'سرفصل درس' : 'Syllabus'}</span>
                <span className="font-mono-tabular font-bold text-[#173B59] dark:text-white">{activeCount}/{activeFaculty.subtopics.length}</span>
              </div>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-0.5">
                <span className="text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? 'آزمایشگاه' : 'Labs'}</span>
                <span className="font-mono-tabular font-bold text-[#D49A42]">{activeFaculty.canonicalAssets.length}</span>
              </div>
            </div>
          </div>

          {/* Reading Order Bar: 3 Crisp Equal Columns on Mobile, Inline Segmented Strip on Desktop */}
          <div className="pt-4 border-t uni-divider flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-2xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] w-full sm:w-fit">
              <button
                type="button"
                onClick={() => scrollToSection('faculty-textbook-section')}
                className="uni-tab-btn uni-tab-btn-active !px-2 sm:!px-3.5 text-[11px] sm:text-xs justify-center"
              >
                {uiLang === 'fa' ? '۱. درسنامه ساده' : '1. Textbook'}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faculty-syllabus-section')}
                className="uni-tab-btn uni-tab-btn-idle !px-2 sm:!px-3.5 text-[11px] sm:text-xs justify-center"
              >
                {uiLang === 'fa' ? '۲. سرفصل دروس' : '2. Syllabus'}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faculty-tools-section')}
                className="uni-tab-btn uni-tab-btn-idle !px-2 sm:!px-3.5 text-[11px] sm:text-xs justify-center"
              >
                {uiLang === 'fa' ? '۳. آزمایشگاه‌ها' : '3. Labs'}
              </button>
            </div>

            {onOpenCivilIntro && (
              <button
                type="button"
                onClick={onOpenCivilIntro}
                className="min-h-[38px] text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F] hover:underline cursor-pointer inline-flex items-center gap-1.5 shrink-0"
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
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Structural Engineering Hub...' : 'در حال بارگذاری داشبورد دانشکده سازه...'}
              </div>
            }
          >
            <StructuralCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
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
          </Suspense>
        )}

          {/* ================================================================= */}
        {/* STAGE 1 EDUCATIONAL CORE HUB — FACULTY 3 (fac03)                 */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac03' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Geotechnical Engineering Hub...' : 'در حال بارگذاری داشبورد دانشکده ژئوتکنیک...'}
              </div>
            }
          >
            <GeotechCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
              onOpenCalculatorMode={(geotechMode) =>
                onNavigateAsset({
                  kind: 'calculator',
                  calcId: 'geotech_lab',
                  geotechMode,
                })
              }
            />
          </Suspense>
        )}

          {/* ================================================================= */}
        {/* STAGE 1 EDUCATIONAL CORE HUB — FACULTY 4 ONLY (fac04)            */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac04' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Highway & Pavement Hub...' : 'در حال بارگذاری داشبورد دانشکده راه و ترابری...'}
              </div>
            }
          >
            <HighwayCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
              onOpenCalculatorMode={(highwayMode) =>
                onNavigateAsset({
                  kind: 'calculator',
                  calcId: 'highway_lab',
                  highwayMode,
                })
              }
            />
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* PHASE 2 DUAL-TRACK EDUCATIONAL CORE HUB — FACULTY 5 (fac05)      */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac05' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Concrete Engineering Hub...' : 'در حال بارگذاری داشبورد دانشکده بتن...'}
              </div>
            }
          >
            <ConcreteCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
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
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* STAGE 1 EDUCATIONAL CORE HUB — FACULTY 6 (fac06 · Steel Design)   */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac06' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Steel Structures Hub...' : 'در حال بارگذاری داشبورد دانشکده سازه‌های فولادی...'}
              </div>
            }
          >
            <SteelCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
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
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* CHOPRA STRUCTURAL DYNAMICS INTEGRATED HUB — FACULTY 7 (fac07)     */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac07' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Seismic & Dynamics Hub...' : 'در حال بارگذاری داشبورد دانشکده زلزله و دینامیک...'}
              </div>
            }
          >
            <SeismicCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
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
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* CONSTRUCTION ENGINEERING & MANAGEMENT HUB — FACULTY 10 (fac10)   */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac10' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en'
                  ? 'Loading Construction Engineering & Management Hub...'
                  : 'در حال بارگذاری داشبورد دانشکده مدیریت ساخت و اجرا...'}
              </div>
            }
          >
            <ConstructionCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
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
          </Suspense>
        )}

        {/* ================================================================= */}
        {/* MATHEMATICS & COMPUTATIONAL CIVIL ENG. HUB — FACULTY 12 (fac12)  */}
        {/* ================================================================= */}
        {activeFaculty.id === 'fac12' && (
          <Suspense
            fallback={
              <div className="min-h-[480px] bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center text-sm text-[#4A6170] dark:text-[#B9C8D3] animate-pulse">
                {langMode === 'en' ? 'Loading Engineering Mathematics Hub...' : 'در حال بارگذاری داشبورد دانشکده ریاضیات مهندسی...'}
              </div>
            }
          >
            <MathCoreHub
              langMode={langMode}
              lessonsMap={activeFacultyLessons}
              onOpenLesson={(lessonId) => onSelectFaculty(activeFaculty.id, lessonId)}
              onOpenCrossFacultyLesson={(targetFacultyId, targetLessonId) => {
                onSelectFaculty(targetFacultyId, targetLessonId);
                if (typeof window !== 'undefined') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            />
          </Suspense>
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
              onNavigationChange={handleEnglishNavChange}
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
          className="uni-panel p-4 sm:p-6 lg:p-7 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b uni-divider pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F]">
                <BookOpen className="w-4 h-4 text-[#D49A42]" />
                <span>
                  {t('گام ۱ · درسنامه تئوری به زبان ساده', 'Step 1 · Plain-Language Textbook')}
                </span>
              </div>
              <h2 className="uni-h2">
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
                className="uni-btn-secondary"
              >
                <span>{uiLang === 'fa' ? 'آزمایشگاه حسی فصل ۰' : 'Ch. 0 Sandbox'}</span>
                {isRtl ? <ChevronLeft className="w-3.5 h-3.5 text-[#D49A42]" /> : <ChevronRight className="w-3.5 h-3.5 text-[#D49A42]" />}
              </button>
            )}
          </div>

          {/* High-School Bridge */}
          <div className="uni-inset p-4 sm:p-5 space-y-2.5 max-w-[74ch]">
            <div className="text-xs font-bold text-[#173B59] dark:text-[#E1AE5F] flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#D49A42] shrink-0" />
              <span>{t('پل از دروس دبیرستان به این دانشکده', 'High-School Physics & Math Bridge')}</span>
            </div>
            {(langMode === 'en' ? foundation.highSchoolBridgeEn : foundation.highSchoolBridgeFa).map((para, pIdx) => (
              <p key={pIdx} className="uni-body">
                <RichMathText text={para} />
              </p>
            ))}
            {langMode === 'bi' && (
              <div className="pt-2 border-t uni-divider space-y-1.5" dir="ltr">
                {foundation.highSchoolBridgeEn.map((para, pIdx) => (
                  <p key={pIdx} className="uni-muted">
                    <RichMathText text={para} />
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Physical Everyday Analogy */}
          <div className="rounded-xl border border-[#D49A42]/30 dark:border-[#D49A42]/25 bg-[#FDF9F1] dark:bg-[#162737] p-4 sm:p-5 space-y-2 max-w-[74ch]">
            <div className="text-sm font-bold text-[#986921] dark:text-[#E1AE5F] flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-[#D49A42] shrink-0" />
              <span>{langMode === 'en' ? foundation.analogyTitleEn : foundation.analogyTitleFa}</span>
            </div>
            <p className="uni-body">
              <RichMathText text={langMode === 'en' ? foundation.analogyTextEn : foundation.analogyTextFa} />
            </p>
            {langMode === 'bi' && (
              <p className="uni-muted pt-1" dir="ltr">
                <RichMathText text={foundation.analogyTextEn} />
              </p>
            )}
          </div>

          {/* Descriptive Textbook Chapters */}
          <div className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
            {foundation.theorySections.map((sec) => (
              <article
                key={sec.num}
                className="py-6 first:pt-2 last:pb-0 space-y-4 max-w-[74ch]"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="uni-kicker-code text-xs">
                      {uiLang === 'fa' ? `درس ${sec.num}` : `Unit ${sec.num}`}
                    </span>
                    <span aria-hidden="true" className="text-[#647783]/60">·</span>
                    <h3 className="uni-h3">
                      {langMode === 'en' ? sec.titleEn : sec.titleFa}
                    </h3>
                  </div>
                  {langMode === 'bi' && (
                    <div className="text-xs font-medium text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                      {sec.titleEn}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {(langMode === 'en' ? sec.paragraphsEn : sec.paragraphsFa).map((para, idx) => (
                    <p key={idx} className="uni-body">
                      <RichMathText text={para} />
                    </p>
                  ))}
                  {langMode === 'bi' && (
                    <div className="pt-2 border-t uni-divider space-y-1.5" dir="ltr">
                      {sec.paragraphsEn.map((para, idx) => (
                        <p key={idx} className="uni-muted">
                          <RichMathText text={para} />
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                {(sec.everydayExampleFa || sec.everydayExampleEn) && (
                  <div className="uni-inset px-4 py-3 text-xs sm:text-[13px] text-[#1A242D]/85 dark:text-[#CBD6DF] leading-[1.8]">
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
                  <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#0B1722] p-4 space-y-2">
                    <div dir="ltr" className="text-center text-[#173B59] dark:text-[#E1AE5F] overflow-x-auto py-1">
                      <TextbookMath expr={sec.formulaLatex} displayMode size="sm" />
                    </div>
                    {(sec.formulaMeaningFa || sec.formulaMeaningEn) && (
                      <div className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed pt-2 border-t uni-divider">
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

                <div className="rounded-xl bg-[#F2F6FA] dark:bg-[#16293B] border border-[#173B59]/18 dark:border-[#243B4E] px-4 py-3 text-xs sm:text-[13px] text-[#173B59] dark:text-[#E6EDF3] leading-[1.8]">
                  <strong className="font-bold text-[#173B59] dark:text-[#E1AE5F]">
                    {uiLang === 'fa' ? 'نکته کلیدی: ' : 'Key Takeaway: '}
                  </strong>
                  <RichMathText text={langMode === 'en' ? sec.keyIdeaEn : sec.keyIdeaFa} />
                </div>
              </article>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t uni-divider">
            <span className="uni-muted">
              {t(
                'پس از تسلط بر مبانی تئوری بالا، سرفصل‌های تخصصی و سپس آزمایشگاه‌های محاسباتی در پایین آماده است.',
                'Now that the physical theory is clear, explore the specialized syllabus and live calculators below.'
              )}
            </span>
            <button
              type="button"
              onClick={() => scrollToSection('faculty-syllabus-section')}
              className="uni-btn-primary"
            >
              {uiLang === 'fa' ? 'رفتن به سرفصل‌های درسی ↓' : 'Continue to Faculty Syllabus ↓'}
            </button>
          </div>
        </section>

        {/* ================================================================= */}
        {/* SECTION 2 (SECOND): APPROVED SYLLABUS & UNIVERSITY LESSONS GRID   */}
        {/* ================================================================= */}
        <section
          id="faculty-syllabus-section"
          className="uni-panel p-4 sm:p-6 lg:p-7 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b uni-divider">
            <h2 className="uni-h2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#D49A42] shrink-0" />
              <span>{t('گام ۲ · سرفصل‌ها و درسنامه‌های تخصصی دانشکده', 'Step 2 · Faculty Syllabus & University Lessons')}</span>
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
                            <span className="font-sans font-medium text-[#173B59] dark:text-[#E1AE5F] ms-1.5">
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
                    {sub.hasLesson && (lessonsLoading || Boolean(activeFacultyLessons[lessonKey])) && (
                      <button
                        type="button"
                        onClick={() => onSelectFaculty(activeFaculty.id, lessonKey)}
                        className="inline-flex items-center justify-between gap-2 flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#173B59] hover:bg-[#102B42] text-white cursor-pointer"
                      >
                        <span className="truncate">{uiLang === 'fa' ? 'درسنامه جامع' : 'Full Lesson'}</span>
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
                        <span className="truncate">{formatAssetBadge(linked, uiLang)}</span>
                        {isRtl ? <ArrowLeft className="w-3.5 h-3.5 shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    ) : !sub.hasLesson ? (
                      <div className="text-[11px] text-[#647783] pt-0.5">
                        {uiLang === 'fa'
                          ? `درسنامه جامع در فاز ${sub.targetPhase} تکمیل می‌شود`
                          : `Comprehensive lesson scheduled in Phase ${sub.targetPhase}`}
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
          className="uni-panel p-4 sm:p-6 lg:p-7 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b uni-divider">
            <h2 className="uni-h2 flex items-center gap-2">
              <Link2 className="w-4 h-4 text-[#D49A42] shrink-0" />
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
                  `ابزارهای اختصاصی و درسنامه‌های جامع این دانشکده طبق نقشه راه در فاز ${activeFaculty.targetPhase} به پروژه اضافه می‌شوند.`,
                  `Dedicated comprehensive lessons and calculators for this faculty are scheduled for Phase ${activeFaculty.targetPhase}.`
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
                          dir={uiLang === 'en' ? 'ltr' : 'rtl'}
                          className="inline-block px-1.5 py-0.5 rounded bg-white dark:bg-[#122333] border border-[#647783]/20 dark:border-[#243B4E] text-[10px] font-semibold text-[#173B59] dark:text-[#E1AE5F]"
                        >
                          {formatAssetBadge(asset, uiLang)}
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
      <section className="uni-panel p-4 sm:p-6 lg:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h1 className="uni-h1">
              {t(`${stats.totalFaculties} دانشکده تخصصی دانشگاه عمران`, `${stats.totalFaculties} Civil Engineering Faculties`)}
            </h1>
            <p className="uni-lead">
              {t(
                `تمامی درسنامه‌های جامع دانشگاهی، ۱۶۴ ماژول تعاملی و آزمایشگاه‌های محاسباتی در ${stats.totalFaculties} دانشکده منظم سازمان‌دهی شده‌اند.`,
                `All comprehensive university lessons, 164 interactive modules, and engineering solvers organized across ${stats.totalFaculties} faculties.`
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
        {lastStudied && (() => {
          const rFac = getFacultyById(lastStudied.facultyId);
          if (!rFac) return null;
          const rLesson = allCachedLessons[lastStudied.lessonId];
          const rSub = rFac.subtopics.find(
            (s) => s.lessonId === lastStudied.lessonId || s.id === lastStudied.lessonId
          );
          const resumeTitleFa = rLesson?.titleFa || rSub?.titleFa || rFac.titleFa;
          const resumeTitleEn = rLesson?.titleEn || rSub?.titleEn || rFac.titleEn;
          const resumeTargetId = rLesson?.subtopicId || rSub?.lessonId || lastStudied.lessonId;
          return (
            <div className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F]">
                  {t('ادامه آخرین مطالعه', 'Continue Reading')} · <span className="font-mono-tabular">{rFac.code}</span>
                </div>
                <div className="text-sm font-bold text-[#1A242D] dark:text-white truncate">
                  {langMode === 'en' ? resumeTitleEn : resumeTitleFa}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectFaculty(rFac.id, resumeTargetId)}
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
                className={`ios-tab-press min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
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
              className="ios-tab-press min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium border border-[#647783]/25 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#182C3F] text-[#173B59] dark:text-[#E6EDF3] hover:border-[#D49A42] cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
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
          {filteredFaculties.map((fac, idx) => {
            const connectedCount = fac.subtopics.filter((s) => s.status !== 'upcoming').length;
            const totalLessons = fac.subtopics.length;
            const coveragePct = totalLessons > 0 ? Math.round((connectedCount / totalLessons) * 100) : 0;
            const enterDelayMs = Math.min(idx * 24, 192);

            return (
              <button
                key={`${readinessFilter}-${fac.id}`}
                type="button"
                onClick={() => onSelectFaculty(fac.id)}
                onPointerMove={handleIosCardPointerMove}
                style={{ '--ios-enter-delay': `${enterDelayMs}ms` } as React.CSSProperties}
                className="ios-entry-card ios-card-enter group text-start bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] hover:border-[#D49A42]/80 dark:hover:border-[#E1AE5F]/75 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 cursor-pointer shadow-xs"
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
                    <h2 className="text-base font-bold text-[#173B59] dark:text-white group-hover:text-[#1F4E75] dark:group-hover:text-[#E1AE5F] transition-colors duration-200 leading-snug">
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
                      className="fill-[#D49A42] dark:fill-[#E1AE5F] opacity-75 group-hover:opacity-100 transition-opacity duration-300"
                    />
                  </svg>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-[#647783] dark:text-[#94A8B6] font-mono-tabular">
                      {fac.canonicalAssets.length} {uiLang === 'fa' ? 'آزمایشگاه و منبع' : 'labs & assets'}
                    </span>
                    <span className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#173B59] group-hover:bg-[#0F273B] dark:bg-[#1B4263] dark:group-hover:bg-[#D49A42] text-white dark:group-hover:text-[#0F273B] transition-colors duration-250 whitespace-nowrap shadow-xs">
                      <span>{uiLang === 'fa' ? 'ورود به دانشکده' : 'Open Faculty'}</span>
                      {isRtl ? (
                        <ArrowLeft className="w-3.5 h-3.5 text-[#D49A42] dark:group-hover:text-[#0F273B] ios-arrow-glide-rtl" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-[#D49A42] dark:group-hover:text-[#0F273B] ios-arrow-glide-ltr" />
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
});
FacultiesPortalView.displayName = 'FacultiesPortalView';
