/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import mecmoviesDataRaw from './data/mecmovies.json';
import {
  FA_CHAPTERS,
  FA_MOVIES,
  translateCategory,
} from './data/translations_fa';
import { CHAPTERS_RICH } from './data/chapters_rich';
import { ChapterSandbox, LangMode } from './components/ChapterSandbox';
import { ChapterStudyGuide } from './components/ChapterStudyGuide';
import { EngineeringDiagram } from './components/EngineeringDiagram';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TOPIC_ANIM_META, type TopicAnimId } from './data/topic_anim_meta';
import type { AssignmentTab } from './components/NativeAssignmentsView';
import type { AnimationSceneId } from './components/StructuralAnimationStudio';
import { CALCULATORS, type CalculatorId } from './data/calculators_catalog';
import { UniversityHomeView } from './components/UniversityHomeView';
import { FacultySidebarNav } from './components/FacultySidebarNav';
import {
  STUDY_PROGRESS_EVENT,
  buildFacultyCurriculum,
  getOwnerFacultyForChapter,
  readCompletedLessonIds,
  type FacultyCurriculumNode,
} from './lib/study_progress';
import { FAC01_STATICS_LESSONS } from './data/fac01_statics_lessons';
import { FAC02_STRUCTURAL_LESSONS } from './data/fac02_structural_lessons';
import type { StaticsModeId } from './lib/statics_calculator';
import type { StructuralLabModeId } from './lib/structural_analysis_calculator';
import type { GeotechModeId } from './lib/geotech_calculator';
import type { HighwayModeId } from './lib/highway_calculator';
import type { ConcreteModeId } from './lib/concrete_calculator';
import type { SteelModeId } from './lib/steel_calculator';
import type { SeismicModeId } from './lib/seismic_calculator';
import type { WaterEnvModeId } from './lib/water_env_calculator';
import type { SurveyingModeId } from './lib/surveying_calculator';
import type { ConstructionModeId } from './lib/construction_calculator';
import type { SpecialStructuresModeId } from './lib/special_structures_calculator';
import {
  UNIVERSITY_FACULTIES,
  getFacultyById,
  type AppendixTabId,
  type FacultyAssetTarget,
} from './data/university_faculties';
import { TextbookMath, RichMathText } from './components/TextbookMath';
import { getModuleSpec } from './data/module_specs';
import {
  isStorageAvailable,
  loadValidatedEnum,
  loadValidatedExamHistory,
  loadValidatedStringArray,
  saveValidatedJson,
  setSafe,
  validateProgressBackup,
} from './lib/safe_storage';
import {
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  CheckCircle2,
  Sun,
  Moon,
  X,
  Compass,
  Play,
  Layers,
  Sigma,
  TableProperties,
  BookOpenCheck,
  BookOpen,
  Calculator,
  Sparkles,
  Activity,
  Cpu,
  Download,
  Upload,
  AlertTriangle,
  Building2,
  GraduationCap,
  Home,
  Menu,
} from 'lucide-react';

function isDynamicImportError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk|Outdated Optimize Dep|error loading dynamically imported module/i.test(
    msg
  );
}

function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    try {
      return await factory();
    } catch (firstErr) {
      await new Promise((r) => setTimeout(r, 300));
      try {
        return await factory();
      } catch (secondErr) {
        if (typeof window !== 'undefined' && isDynamicImportError(secondErr ?? firstErr)) {
          const reloadKey = 'omran_chunk_reload_ts';
          let lastReload = 0;
          try {
            lastReload = Number(window.sessionStorage.getItem(reloadKey) || '0');
          } catch {
            lastReload = 0;
          }
          const now = Date.now();
          if (!lastReload || now - lastReload > 15000) {
            try {
              window.sessionStorage.setItem(reloadKey, String(now));
            } catch {
              // ignore restricted sessionStorage
            }
            window.location.reload();
            return new Promise<never>(() => {});
          }
        }
        throw secondErr;
      }
    }
  });
}

const importNativeModulePlayer = () =>
  import('./components/NativeModulePlayer').then((m) => ({ default: m.NativeModulePlayer }));
const importNativeAssignmentsView = () =>
  import('./components/NativeAssignmentsView').then((m) => ({ default: m.NativeAssignmentsView }));
const importAppendicesReference = () =>
  import('./components/AppendicesReference').then((m) => ({ default: m.AppendicesReference }));
const importMechanicsIntroView = () =>
  import('./components/MechanicsIntroView').then((m) => ({ default: m.MechanicsIntroView }));
const importCivilIntroView = () =>
  import('./components/CivilIntroView').then((m) => ({ default: m.CivilIntroView }));
const importEngineeringCalculatorsView = () =>
  import('./components/EngineeringCalculatorsView').then((m) => ({ default: m.EngineeringCalculatorsView }));
const importAdvancedTopicsView = () =>
  import('./components/AdvancedTopicsView').then((m) => ({ default: m.AdvancedTopicsView }));
const importStructuralAnimationStudio = () =>
  import('./components/StructuralAnimationStudio').then((m) => ({ default: m.StructuralAnimationStudio }));
const importTopicAnimationPlayer = () =>
  import('./components/TopicAnimationPlayer').then((m) => ({ default: m.TopicAnimationPlayer }));
const importFacultiesPortalView = () =>
  import('./components/FacultiesPortalView').then((m) => ({ default: m.FacultiesPortalView }));

const NativeModulePlayer = lazyWithRetry(importNativeModulePlayer);
const NativeAssignmentsView = lazyWithRetry(importNativeAssignmentsView);
const AppendicesReference = lazyWithRetry(importAppendicesReference);
const MechanicsIntroView = lazyWithRetry(importMechanicsIntroView);
const CivilIntroView = lazyWithRetry(importCivilIntroView);
const EngineeringCalculatorsView = lazyWithRetry(importEngineeringCalculatorsView);
const AdvancedTopicsView = lazyWithRetry(importAdvancedTopicsView);
const StructuralAnimationStudio = lazyWithRetry(importStructuralAnimationStudio);
const TopicAnimationPlayer = lazyWithRetry(importTopicAnimationPlayer);
const FacultiesPortalView = lazyWithRetry(importFacultiesPortalView);

// Warm the lazy view chunks in the background (idle time) so navigating to any
// view is instant instead of waiting for the chunk download on first click.
// Ordered by how likely each view is to be opened from the home screen.
const PREFETCH_IMPORTS: (() => Promise<unknown>)[] = [
  importFacultiesPortalView,
  importEngineeringCalculatorsView,
  importNativeModulePlayer,
  importNativeAssignmentsView,
  importCivilIntroView,
  importMechanicsIntroView,
  importAppendicesReference,
  importAdvancedTopicsView,
  importStructuralAnimationStudio,
  importTopicAnimationPlayer,
];

function prefetchLazyViews() {
  if (typeof window === 'undefined') return;
  const schedule = (cb: () => void) => {
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void }).requestIdleCallback;
    if (typeof ric === 'function') ric(cb, { timeout: 3000 });
    else window.setTimeout(cb, 1200);
  };
  schedule(() => {
    PREFETCH_IMPORTS.forEach((imp, i) => {
      window.setTimeout(() => {
        imp().catch(() => {
          // Prefetch failures are non-fatal; lazyWithRetry handles real navigation errors.
        });
      }, i * 400);
    });
  });
}

export interface Movie {
  file: string;
  title: string;
  thumb: string;
  category: string;
  comment: string;
  btnText?: string;
}

export interface Chapter {
  id: string;
  num: number | null;
  title: string;
  movies: Movie[];
}

export interface AssignmentItem {
  file: string;
  title: string;
  tooltip: string;
}

type Theme = 'light' | 'dark';
type ActiveView = 'home' | 'faculties' | 'civil_intro' | 'intro' | 'chapters' | 'chapter' | 'appendices' | 'assignments' | 'calculators' | 'advanced' | 'animations' | 'saved' | 'player';

const STORAGE_COMPLETED = 'mecmovies_completed_v1';
const STORAGE_SAVED = 'mecmovies_saved_v1';
const STORAGE_LANG = 'mecmovies_lang_mode_v1';
const STORAGE_THEME = 'mecmovies_theme_v1';

export default function App() {
  const data = mecmoviesDataRaw as { chapters: Chapter[]; assignments: AssignmentItem[] };

  const storageAvailable = useMemo(() => isStorageAvailable(), []);

  const [langMode, setLangMode] = useState<LangMode>(() =>
    loadValidatedEnum(STORAGE_LANG, ['bi', 'fa', 'en'] as const, 'fa')
  );

  const [theme, setTheme] = useState<Theme>(() =>
    loadValidatedEnum(STORAGE_THEME, ['light', 'dark'] as const, 'light')
  );

  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('ch01');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [chapterSearch, setChapterSearch] = useState<string>('');
  const [allChaptersSearch, setAllChaptersSearch] = useState<string>('');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);
  const [isResourcesOpen, setIsResourcesOpen] = useState<boolean>(false);
  const [isChapterSwitcherOpen, setIsChapterSwitcherOpen] = useState<boolean>(false);
  const [chapterSidebarCollapsed, setChapterSidebarCollapsed] = useState<boolean>(false);
  const [chapterMobileOutlineOpen, setChapterMobileOutlineOpen] = useState<boolean>(false);
  const [showFormulas, setShowFormulas] = useState<boolean>(true);
  const [showChapterAnim, setShowChapterAnim] = useState<boolean>(true);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => readCompletedLessonIds());

  // Command search palette
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [globalQuery, setGlobalQuery] = useState<string>('');

  // Progress & Bookmarks (validated via safe_storage)
  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_COMPLETED)
  );

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_SAVED)
  );

  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; fa: string; en: string } | null>(null);

  // Native Module Player & Assignments State
  const [activeMovie, setActiveMovie] = useState<Movie | null>(null);
  const [activeMovieIdx, setActiveMovieIdx] = useState<number | undefined>(undefined);
  const [playerInitialScene, setPlayerInitialScene] = useState<number | undefined>(undefined);
  const [playerInitialPracticeTab, setPlayerInitialPracticeTab] = useState<'tryone' | 'checkpoint' | 'game' | undefined>(undefined);
  const [activeAssignmentTab, setActiveAssignmentTab] = useState<AssignmentTab>('calendar');
  const [heroAnimPhase, setHeroAnimPhase] = useState<number>(0.25);
  const [animInitialScene, setAnimInitialScene] = useState<AnimationSceneId>('tension_comp');
  const [selectedFacultyId, setSelectedFacultyId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [calcInitialId, setCalcInitialId] = useState<CalculatorId>('axial_stress');
  const [staticsInitialMode, setStaticsInitialMode] = useState<StaticsModeId | undefined>(undefined);
  const [structuralInitialMode, setStructuralInitialMode] = useState<StructuralLabModeId | undefined>(undefined);
  const [geotechInitialMode, setGeotechInitialMode] = useState<GeotechModeId | undefined>(undefined);
  const [highwayInitialMode, setHighwayInitialMode] = useState<HighwayModeId | undefined>(undefined);
  const [concreteInitialMode, setConcreteInitialMode] = useState<ConcreteModeId | undefined>(undefined);
  const [steelInitialMode, setSteelInitialMode] = useState<SteelModeId | undefined>(undefined);
  const [seismicInitialMode, setSeismicInitialMode] = useState<SeismicModeId | undefined>(undefined);
  const [waterInitialMode, setWaterInitialMode] = useState<WaterEnvModeId | undefined>(undefined);
  const [surveyingInitialMode, setSurveyingInitialMode] = useState<SurveyingModeId | undefined>(undefined);
  const [constructionInitialMode, setConstructionInitialMode] = useState<ConstructionModeId | undefined>(undefined);
  const [specialInitialMode, setSpecialInitialMode] = useState<SpecialStructuresModeId | undefined>(undefined);
  const [advancedInitialTopicId, setAdvancedInitialTopicId] = useState<string>('buckling_columns');
  const [appendixInitialTab, setAppendixInitialTab] = useState<AppendixTabId>('deflections');

  const searchInputRef = useRef<HTMLInputElement>(null);
  const formulasSectionRef = useRef<HTMLDivElement>(null);
  const importFileInputRef = useRef<HTMLInputElement>(null);

  const isRtl = langMode !== 'en';
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';

  const currentChapterIndex = useMemo(() => {
    const idx = data.chapters.findIndex((c) => c.id === selectedChapterId);
    return idx >= 0 ? idx : 0;
  }, [selectedChapterId, data.chapters]);

  const currentChapter = data.chapters[currentChapterIndex] || data.chapters[0];
  const prevChapter = currentChapterIndex > 0 ? data.chapters[currentChapterIndex - 1] : null;
  const nextChapter =
    currentChapterIndex < data.chapters.length - 1 ? data.chapters[currentChapterIndex + 1] : null;

  const totalModulesCount = useMemo(
    () => data.chapters.reduce((acc, c) => acc + c.movies.length, 0),
    [data.chapters]
  );

  const chapterModuleKeysMap = useMemo(() => {
    const out: Record<string, string[]> = {};
    for (const ch of data.chapters) {
      out[ch.id] = ch.movies.map((m, idx) =>
        ch.id === 'ch12' && idx === 13 ? 'ch12/m12_14_dup' : `${ch.id}/${m.file}`
      );
    }
    return out;
  }, [data.chapters]);

  const ownerFacultyId = getOwnerFacultyForChapter(currentChapter.id);
  const ownerFaculty = getFacultyById(ownerFacultyId) || UNIVERSITY_FACULTIES[0];
  const ownerFacultyNodes = useMemo(
    () =>
      buildFacultyCurriculum(ownerFaculty.id, {
        ...FAC01_STATICS_LESSONS,
        ...FAC02_STRUCTURAL_LESSONS,
      }),
    [ownerFaculty.id]
  );

  useEffect(() => {
    const syncLessons = () => setCompletedLessonIds(readCompletedLessonIds());
    window.addEventListener(STUDY_PROGRESS_EVENT, syncLessons);
    return () => window.removeEventListener(STUDY_PROGRESS_EVENT, syncLessons);
  }, []);

  // Prefetch lazy view chunks during idle time after the first paint.
  useEffect(() => {
    prefetchLazyViews();
  }, []);

  // Bilingual text helper
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  // Sync HTML lang, dir, dark class, and safe storage
  useEffect(() => {
    document.documentElement.lang = langMode === 'en' ? 'en' : 'fa';
    document.documentElement.dir = langMode === 'en' ? 'ltr' : 'rtl';
    setSafe(STORAGE_LANG, langMode);
    try {
      document.cookie = `mec_lang=${langMode}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore cookie write failure in restricted contexts
    }
  }, [langMode]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    setSafe(STORAGE_THEME, theme);
  }, [theme]);

  useEffect(() => {
    saveValidatedJson(STORAGE_COMPLETED, completedIds);
  }, [completedIds]);

  useEffect(() => {
    saveValidatedJson(STORAGE_SAVED, savedIds);
  }, [savedIds]);

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [isSearchOpen]);

  // Sync URL hash + Back/Forward popstate including shareable #player/<chId>/<file>
  useEffect(() => {
    const syncFromHash = () => {
      const rawHash = window.location.hash.replace(/^#/, '');
      const [hashPath, queryPart] = rawHash.split('?');

      if (hashPath.startsWith('player/')) {
        const parts = hashPath.split('/');
        const chId = parts[1];
        const rawFile = parts.slice(2).join('/');
        let decodedFile = rawFile;
        try {
          decodedFile = decodeURIComponent(rawFile);
        } catch {
          decodedFile = rawFile;
        }
        const matchedChapter = data.chapters.find((c) => c.id === chId);
        if (matchedChapter) {
          const params = new URLSearchParams(queryPart || '');
          const idxStr = params.get('idx');
          const parsedIdx = idxStr !== null && /^\d+$/.test(idxStr) ? Number(idxStr) : undefined;
          let movieIdx = -1;
          if (
            parsedIdx !== undefined &&
            parsedIdx >= 0 &&
            parsedIdx < matchedChapter.movies.length &&
            matchedChapter.movies[parsedIdx].file === decodedFile
          ) {
            movieIdx = parsedIdx;
          } else {
            movieIdx = matchedChapter.movies.findIndex((m) => m.file === decodedFile);
          }

          if (movieIdx >= 0) {
            setSelectedChapterId(matchedChapter.id);
            setActiveMovie(matchedChapter.movies[movieIdx]);
            setActiveMovieIdx(movieIdx);
            setPlayerInitialScene(undefined);
            setPlayerInitialPracticeTab(undefined);
            setActiveView('player');
            return;
          }
        }
        setActiveMovie(null);
        setActiveMovieIdx(undefined);
        setActiveView('home');
        return;
      }

      setActiveMovie(null);
      setActiveMovieIdx(undefined);
      setPlayerInitialScene(undefined);

      if (!hashPath || hashPath === 'home') {
        setActiveView('home');
      } else if (hashPath === 'faculties') {
        setSelectedFacultyId(null);
        setSelectedLessonId(null);
        setActiveView('faculties');
      } else if (hashPath.startsWith('faculty/')) {
        const facId = hashPath.slice('faculty/'.length);
        const matchedFac = UNIVERSITY_FACULTIES.find((f) => f.id === facId);
        const params = new URLSearchParams(queryPart || '');
        const lessonParam = params.get('lesson');
        setSelectedFacultyId(matchedFac ? matchedFac.id : null);
        setSelectedLessonId(matchedFac && lessonParam ? lessonParam : null);
        setActiveView('faculties');
      } else if (hashPath === 'civil-intro' || hashPath === 'prechapter') {
        setActiveView('civil_intro');
      } else if (hashPath === 'intro') {
        setActiveView('intro');
      } else if (hashPath === 'chapters') {
        setActiveView('chapters');
      } else if (hashPath === 'appendices') {
        setActiveView('appendices');
      } else if (hashPath === 'calculators') {
        setActiveView('calculators');
      } else if (hashPath === 'advanced') {
        setActiveView('advanced');
      } else if (hashPath === 'animations') {
        setActiveView('animations');
      } else if (hashPath === 'assignments') {
        setActiveView('assignments');
      } else if (hashPath === 'solved') {
        setActiveAssignmentTab('solved');
        setActiveView('assignments');
      } else if (hashPath === 'saved') {
        setActiveView('saved');
      } else if (data.chapters.some((c) => c.id === hashPath)) {
        setSelectedChapterId(hashPath);
        setActiveView('chapter');
      } else {
        setActiveView('home');
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, [data.chapters]);

  const getModuleKey = (chId: string, file: string, idx?: number) => {
    if (chId === 'ch12' && idx === 13) return 'ch12/m12_14_dup';
    return `${chId}/${file}`;
  };

  const getChapterDisplay = (ch: Chapter) => {
    const faName = FA_CHAPTERS[ch.id] || ch.title;
    const enTitle = ch.num !== null ? `Chapter ${ch.num}: ${ch.title}` : ch.title;
    const faTitle = ch.num !== null ? `فصل ${ch.num}: ${faName}` : faName;
    return {
      faShort: faName,
      enShort: ch.title,
      faTitle,
      enTitle,
      primaryTitle: langMode === 'en' ? enTitle : faTitle,
      secondaryTitle: langMode === 'bi' ? enTitle : '',
    };
  };

  const getMovieDisplay = (chId: string, movie: Movie, idx?: number) => {
    const isCh12Dup = chId === 'ch12' && idx === 13;
    const safeEnTitle =
      isCh12Dup || movie.title.trim() === ':'
        ? 'M12.14: Stress Element Orientation Sketching'
        : movie.title;
    const tr = isCh12Dup
      ? {
          title: 'M12.14: ترسیم المان تبدیل تنش',
          comment: 'ترسیم طرحواره‌های مناسب برای جهت‌گیری تنش‌های اصلی و بیشینه برش.',
        }
      : FA_MOVIES[`${chId}/${movie.file}`];

    const faTitle = tr ? tr.title : safeEnTitle;
    const faComment = tr ? tr.comment : movie.comment;
    const faCategory = translateCategory(movie.category);

    return {
      faTitle,
      enTitle: safeEnTitle,
      faComment,
      enComment: movie.comment,
      faCategory,
      enCategory: movie.category,
      primaryTitle: langMode === 'en' ? safeEnTitle : faTitle,
      secondaryTitle: langMode === 'bi' ? safeEnTitle : '',
      primaryComment: langMode === 'en' ? movie.comment : faComment,
      secondaryComment: langMode === 'bi' ? movie.comment : '',
      primaryCategory:
        langMode === 'bi'
          ? `${faCategory} · ${movie.category}`
          : langMode === 'en'
          ? movie.category
          : faCategory,
      actionLabel: t('شروع ماژول', 'Open Module'),
    };
  };

  const playerTitle = useMemo(() => {
    if (activeMovie) {
      const disp = getMovieDisplay(selectedChapterId, activeMovie, activeMovieIdx);
      return langMode === 'en' ? disp.enTitle : disp.faTitle;
    }
    return '';
  }, [activeMovie, activeMovieIdx, selectedChapterId, langMode]);

  // Update page title
  useEffect(() => {
    if (activeView === 'home') {
      document.title =
        langMode === 'en'
          ? 'Civil Engineering University · Interactive Digital Studio'
          : 'دانشگاه عمران · آموزش دوزبانه مهندسی عمران و مقاومت مصالح';
    } else if (activeView === 'chapters') {
      document.title =
        langMode === 'en'
          ? 'All 16 Chapters · Civil Engineering University'
          : 'کل ۱۶ فصل پایه · دانشگاه عمران';
    } else if (activeView === 'appendices') {
      document.title =
        langMode === 'en'
          ? 'Engineering Appendices · Civil Engineering University'
          : 'ضمائم کامل مهندسی · دانشگاه عمران';
    } else if (activeView === 'faculties') {
      const fac = selectedFacultyId ? getFacultyById(selectedFacultyId) : null;
      document.title = fac
        ? `${langMode === 'en' ? fac.titleEn : fac.titleFa} · دانشگاه عمران`
        : langMode === 'en'
        ? `${UNIVERSITY_FACULTIES.length} Civil Engineering Faculties · Civil Engineering University`
        : `${UNIVERSITY_FACULTIES.length} دانشکده تخصصی · دانشگاه عمران`;
    } else if (activeView === 'civil_intro') {
      document.title =
        langMode === 'en' ? 'Pre-Chapter 0: What Is Civil Engineering? · Civil University' : 'پیش‌فصل ۰: مهندسی عمران چیست؟ · دانشگاه عمران';
    } else if (activeView === 'intro') {
      document.title =
        langMode === 'en' ? 'Introduction · Civil Engineering University' : 'مقدمه مقاومت مصالح · دانشگاه عمران';
    } else if (activeView === 'calculators') {
      document.title =
        langMode === 'en' ? 'Engineering Calculators · Civil Engineering University' : 'ماشین‌حساب‌های مهندسی · دانشگاه عمران';
    } else if (activeView === 'advanced') {
      document.title =
        langMode === 'en' ? 'Advanced Topics · Civil Engineering University' : 'مباحث پیشرفته · دانشگاه عمران';
    } else if (activeView === 'animations') {
      document.title =
        langMode === 'en' ? '3D Animations Studio · Civil Engineering University' : 'استودیو انیمیشن‌های سه‌بعدی · دانشگاه عمران';
    } else if (activeView === 'assignments') {
      document.title =
        langMode === 'en' ? 'Exams & Assignments · Civil Engineering University' : 'آزمون‌ها و تکالیف · دانشگاه عمران';
    } else if (activeView === 'saved') {
      document.title =
        langMode === 'en' ? 'Saved Modules · Civil Engineering University' : 'نشان‌شده‌ها · دانشگاه عمران';
    } else if (activeView === 'chapter') {
      document.title = `${getChapterDisplay(currentChapter).primaryTitle} · دانشگاه عمران`;
    } else if (activeView === 'player') {
      document.title = `${playerTitle} · دانشگاه عمران`;
    }
  }, [langMode, activeView, currentChapter, playerTitle, selectedFacultyId]);

  // Subtle live hero simulation motion on Home view (honors prefers-reduced-motion & background tabs)
  useEffect(() => {
    if (activeView !== 'home') return;
    const motionQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    if (motionQuery?.matches) return;

    let rafId = 0;
    let last = performance.now();

    const startLoop = () => {
      if (rafId || document.visibilityState === 'hidden' || motionQuery?.matches) return;
      last = performance.now();
      const step = (now: number) => {
        if (document.visibilityState === 'hidden' || motionQuery?.matches) {
          rafId = 0;
          return;
        }
        const dt = Math.min(0.08, (now - last) / 1000);
        last = now;
        setHeroAnimPhase((p) => {
          const nxt = p + dt * 0.12;
          return nxt > 1 ? nxt - 1 : nxt;
        });
        rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisChange = () => {
      if (document.visibilityState === 'hidden') stopLoop();
      else startLoop();
    };

    const onMotionChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) stopLoop();
      else startLoop();
    };

    startLoop();
    document.addEventListener('visibilitychange', onVisChange);
    motionQuery?.addEventListener('change', onMotionChange);
    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', onVisChange);
      motionQuery?.removeEventListener('change', onMotionChange);
    };
  }, [activeView]);

  const getChapterProgress = (ch: Chapter) => {
    const done = ch.movies.filter((m, idx) => completedIds.includes(getModuleKey(ch.id, m.file, idx))).length;
    return { done, total: ch.movies.length };
  };

  const toggleCompleted = (key: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCompletedIds((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const toggleSaved = (key: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSavedIds((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const handleLangModeChange = (newMode: LangMode) => {
    document.cookie = `mec_lang=${newMode}; path=/; max-age=31536000`;
    setLangMode(newMode);
  };

  const openHome = () => {
    setActiveView('home');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCivilIntro = () => {
    setActiveView('civil_intro');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#civil-intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openIntro = () => {
    setActiveView('intro');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openChaptersOverview = () => {
    setActiveView('chapters');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#chapters');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openChapter = (chId: string) => {
    setSelectedChapterId(chId);
    setCategoryFilter('all');
    setChapterSearch('');
    setActiveView('chapter');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    setIsChapterSwitcherOpen(false);
    window.history.pushState(null, '', `#${chId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openFaculties = (facId: string | null = null, lessonId: string | null = null) => {
    setSelectedFacultyId(facId);
    setSelectedLessonId(facId ? lessonId : null);
    setActiveView('faculties');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    const nextHash = facId
      ? lessonId
        ? `#faculty/${facId}?lesson=${encodeURIComponent(lessonId)}`
        : `#faculty/${facId}`
      : '#faculties';
    window.history.pushState(null, '', nextHash);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAppendicesTo = (tab?: AppendixTabId) => {
    if (tab) setAppendixInitialTab(tab);
    setActiveView('appendices');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#appendices');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openAppendices = () => openAppendicesTo();

  const openAssignments = (tab?: AssignmentTab) => {
    if (tab) setActiveAssignmentTab(tab);
    setActiveView('assignments');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', tab === 'solved' ? '#solved' : '#assignments');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSaved = () => {
    setActiveView('saved');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#saved');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCalculatorsTo = (
    calcId?: CalculatorId,
    staticsMode?: StaticsModeId,
    structuralMode?: StructuralLabModeId,
    geotechMode?: GeotechModeId,
    highwayMode?: HighwayModeId,
    concreteMode?: ConcreteModeId,
    steelMode?: SteelModeId,
    seismicMode?: SeismicModeId,
    waterMode?: WaterEnvModeId,
    surveyingMode?: SurveyingModeId,
    constructionMode?: ConstructionModeId,
    specialMode?: SpecialStructuresModeId
  ) => {
    if (calcId) setCalcInitialId(calcId);
    setStaticsInitialMode(staticsMode);
    setStructuralInitialMode(structuralMode);
    setGeotechInitialMode(geotechMode);
    setHighwayInitialMode(highwayMode);
    setConcreteInitialMode(concreteMode);
    setSteelInitialMode(steelMode);
    setSeismicInitialMode(seismicMode);
    setWaterInitialMode(waterMode);
    setSurveyingInitialMode(surveyingMode);
    setConstructionInitialMode(constructionMode);
    setSpecialInitialMode(specialMode);
    setActiveView('calculators');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#calculators');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openCalculators = () => openCalculatorsTo();

  const openAdvancedTo = (topicId?: string) => {
    if (topicId) setAdvancedInitialTopicId(topicId);
    setActiveView('advanced');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#advanced');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openAdvanced = () => openAdvancedTo();

  const openAnimations = (scene: AnimationSceneId = 'tension_comp') => {
    setAnimInitialScene(scene);
    setActiveView('animations');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileNavOpen(false);
    window.history.pushState(null, '', '#animations');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateFacultyAsset = (target: FacultyAssetTarget) => {
    switch (target.kind) {
      case 'intro':
        openIntro();
        break;
      case 'chapter':
        openChapter(target.chapterId);
        break;
      case 'calculator':
        openCalculatorsTo(target.calcId, target.staticsMode, target.structuralMode, target.geotechMode, target.highwayMode, target.concreteMode, target.steelMode, target.seismicMode, target.waterMode, target.surveyingMode, target.constructionMode, target.specialMode);
        break;
      case 'advanced':
        openAdvancedTo(target.topicId);
        break;
      case 'appendix':
        openAppendicesTo(target.tab);
        break;
      case 'animation':
        openAnimations(target.sceneId);
        break;
      case 'assignments':
        openAssignments(target.tab);
        break;
      case 'english_lab':
        openFaculties('fac13', null);
        break;
    }
  };

  const openMoviePlayer = (
    chId: string,
    movie: Movie,
    idx?: number,
    initialScene?: number,
    initialPracticeTab?: 'tryone' | 'checkpoint' | 'game'
  ) => {
    try {
      document.cookie = `mec_lang=${langMode}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore cookie write failure in restricted contexts
    }
    setSelectedChapterId(chId);
    setActiveMovie(movie);
    setActiveMovieIdx(idx);
    setPlayerInitialScene(initialScene);
    setPlayerInitialPracticeTab(initialPracticeTab);
    setActiveView('player');
    setIsSearchOpen(false);
    const nextHash = `#player/${chId}/${encodeURIComponent(movie.file)}${typeof idx === 'number' ? `?idx=${idx}` : ''}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0 });
  };

  const handleExportProgress = () => {
    const payload = {
      schemaVersion: 1 as const,
      exportedAt: new Date().toISOString(),
      completedIds,
      savedIds,
      solvedProblems: loadValidatedStringArray('mecmovies_solved_problems_v1'),
      examHistory: loadValidatedExamHistory('mecmovies_exam_history_v1'),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mecmovies-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setImportFeedback({
      ok: true,
      fa: 'فایل پشتیبان پیشرفت (JSON) دانلود شد.',
      en: 'Progress backup JSON exported.',
    });
  };

  const handleImportProgressFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = validateProgressBackup(text);
      if (!parsed) {
        setImportFeedback({
          ok: false,
          fa: 'ساختار فایل JSON معتبر نیست (schemaVersion=1 الزامی است).',
          en: 'Invalid progress backup JSON schema.',
        });
        return;
      }
      setCompletedIds(parsed.completedIds);
      setSavedIds(parsed.savedIds);
      saveValidatedJson('mecmovies_solved_problems_v1', parsed.solvedProblems);
      saveValidatedJson('mecmovies_exam_history_v1', parsed.examHistory);
      setImportFeedback({
        ok: true,
        fa: `بازیابی انجام شد: ${parsed.completedIds.length} تکمیل‌شده، ${parsed.savedIds.length} نشان‌شده و ${parsed.examHistory.length} سابقه آزمون.`,
        en: `Restored ${parsed.completedIds.length} completed, ${parsed.savedIds.length} saved, and ${parsed.examHistory.length} exam records.`,
      });
    } catch {
      setImportFeedback({
        ok: false,
        fa: 'خطا در خواندن فایل انتخاب‌شده.',
        en: 'Failed to read selected JSON file.',
      });
    }
  };

  const markCompletedOnce = (key: string) => {
    setCompletedIds((prev) => (prev.includes(key) ? prev : [...prev, key]));
  };

  // Filtered chapters for All Chapters Overview
  const filteredChaptersOverview = useMemo(() => {
    const q = allChaptersSearch.toLowerCase().trim();
    if (!q) return data.chapters;
    return data.chapters.filter((ch) => {
      const rich = CHAPTERS_RICH[ch.id];
      const faTitle = (FA_CHAPTERS[ch.id] || '').toLowerCase();
      return (
        ch.title.toLowerCase().includes(q) ||
        faTitle.includes(q) ||
        ch.id.includes(q) ||
        (rich &&
          (rich.subtitleFa.toLowerCase().includes(q) ||
            rich.subtitleEn.toLowerCase().includes(q) ||
            rich.topics.some((tp) => tp.fa.toLowerCase().includes(q) || tp.en.toLowerCase().includes(q))))
      );
    });
  }, [allChaptersSearch, data.chapters]);

  // Category counts for the selected chapter filter pills
  const categoryCounts = useMemo(() => {
    const counts = {
      all: currentChapter.movies.length,
      example: 0,
      tryone: 0,
      checkpoint: 0,
      theory: 0,
    };
    currentChapter.movies.forEach((m) => {
      const cat = m.category.toLowerCase();
      if (cat.includes('example')) counts.example += 1;
      if (cat.includes('try one')) counts.tryone += 1;
      if (cat.includes('checkpoint')) counts.checkpoint += 1;
      if (
        cat.includes('theory') ||
        cat.includes('game') ||
        cat.includes('learning') ||
        cat.includes('illustration')
      ) {
        counts.theory += 1;
      }
    });
    return counts;
  }, [currentChapter]);

  // Filtered movies in selected chapter
  const filteredMovies = useMemo(() => {
    return currentChapter.movies
      .map((movie, idx) => ({ movie, idx }))
      .filter(({ movie, idx }) => {
        const catLower = movie.category.toLowerCase();
        const matchesCat =
          categoryFilter === 'all' ||
          (categoryFilter === 'example' && catLower.includes('example')) ||
          (categoryFilter === 'tryone' && catLower.includes('try one')) ||
          (categoryFilter === 'checkpoint' && catLower.includes('checkpoint')) ||
          (categoryFilter === 'theory' &&
            (catLower.includes('theory') ||
              catLower.includes('game') ||
              catLower.includes('learning') ||
              catLower.includes('illustration')));

        if (!matchesCat) return false;
        if (!chapterSearch.trim()) return true;

        const q = chapterSearch.toLowerCase().trim();
        const disp = getMovieDisplay(currentChapter.id, movie, idx);
        return (
          disp.enTitle.toLowerCase().includes(q) ||
          disp.enComment.toLowerCase().includes(q) ||
          disp.faTitle.toLowerCase().includes(q) ||
          disp.faComment.toLowerCase().includes(q)
        );
      });
  }, [currentChapter, categoryFilter, chapterSearch]);

  // Global bilingual search across all 164 modules, 11 faculties/168 subtopics, and 27 calculators
  const globalFacultyResults = useMemo(() => {
    const q = globalQuery.toLowerCase().trim();
    if (!q) return [];
    const hits: {
      facultyId: string;
      facultyCode: string;
      facultyFa: string;
      facultyEn: string;
      subtopicId?: string;
      titleFa: string;
      titleEn: string;
      hasLesson?: boolean;
    }[] = [];
    UNIVERSITY_FACULTIES.forEach((fac) => {
      const facHit =
        fac.titleFa.toLowerCase().includes(q) ||
        fac.titleEn.toLowerCase().includes(q) ||
        fac.code.toLowerCase().includes(q) ||
        fac.summaryFa.toLowerCase().includes(q) ||
        fac.summaryEn.toLowerCase().includes(q);
      if (facHit) {
        hits.push({
          facultyId: fac.id,
          facultyCode: fac.code,
          facultyFa: fac.titleFa,
          facultyEn: fac.titleEn,
          titleFa: fac.titleFa,
          titleEn: fac.titleEn,
        });
      }
      fac.subtopics.forEach((st) => {
        if (st.titleFa.toLowerCase().includes(q) || st.titleEn.toLowerCase().includes(q)) {
          hits.push({
            facultyId: fac.id,
            facultyCode: fac.code,
            facultyFa: fac.titleFa,
            facultyEn: fac.titleEn,
            subtopicId: st.hasLesson ? (st.lessonId || st.id) : undefined,
            titleFa: st.titleFa,
            titleEn: st.titleEn,
            hasLesson: st.hasLesson,
          });
        }
      });
    });
    return hits;
  }, [globalQuery]);

  const globalCalcResults = useMemo(() => {
    const q = globalQuery.toLowerCase().trim();
    if (!q) return [];
    return CALCULATORS.filter(
      (c) =>
        c.fa.toLowerCase().includes(q) ||
        c.en.toLowerCase().includes(q) ||
        c.chapterRef.toLowerCase().includes(q) ||
        c.num.includes(q)
    );
  }, [globalQuery]);

  const globalResults = useMemo(() => {
    const q = globalQuery.toLowerCase().trim();
    if (!q) return [];
    const results: { chapter: Chapter; movie: Movie; idx: number }[] = [];
    data.chapters.forEach((ch) => {
      const chFa = (FA_CHAPTERS[ch.id] || '').toLowerCase();
      ch.movies.forEach((m, idx) => {
        const disp = getMovieDisplay(ch.id, m, idx);
        const hit =
          disp.enTitle.toLowerCase().includes(q) ||
          disp.enComment.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q) ||
          ch.title.toLowerCase().includes(q) ||
          chFa.includes(q) ||
          disp.faTitle.toLowerCase().includes(q) ||
          disp.faComment.toLowerCase().includes(q);
        if (hit) {
          results.push({ chapter: ch, movie: m, idx });
        }
      });
    });
    return results;
  }, [globalQuery, data.chapters]);

  // Saved modules list
  const savedModules = useMemo(() => {
    const list: { chapter: Chapter; movie: Movie; key: string; idx: number }[] = [];
    data.chapters.forEach((ch) => {
      ch.movies.forEach((m, idx) => {
        const key = getModuleKey(ch.id, m.file, idx);
        if (savedIds.includes(key)) {
          list.push({ chapter: ch, movie: m, key, idx });
        }
      });
    });
    return list;
  }, [savedIds, data.chapters]);

  const viewLoadingFallback = (
    <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-2 animate-pulse">
      <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
        {uiLang === 'fa' ? 'در حال بارگذاری ماژول تعاملی...' : 'Loading interactive module...'}
      </div>
    </div>
  );

  // ---------------------------------------------------------------------------
  // PLAYER VIEW (100% Native Interactive Bilingual Engine)
  // ---------------------------------------------------------------------------
  if (activeView === 'player' && activeMovie) {
    const activeKey = getModuleKey(selectedChapterId, activeMovie.file, activeMovieIdx);
    const disp = getMovieDisplay(selectedChapterId, activeMovie, activeMovieIdx);
    const chDisp = getChapterDisplay(currentChapter);
    const currentIdx = typeof activeMovieIdx === 'number'
      ? activeMovieIdx
      : currentChapter.movies.findIndex((m) => m.file === activeMovie.file);
    const hasPrev = currentIdx > 0;
    const hasNext = currentIdx >= 0 && currentIdx < currentChapter.movies.length - 1;

    const playerOwnerFacId = getOwnerFacultyForChapter(selectedChapterId);
    const playerOwnerFac = getFacultyById(playerOwnerFacId);

    return (
      <MotionConfig reducedMotion="user">
        <ErrorBoundary langMode={langMode} onReset={() => openChapter(selectedChapterId)}>
          <Suspense fallback={<div className="min-h-screen p-8 bg-slate-50 dark:bg-[#0B1316]">{viewLoadingFallback}</div>}>
            <NativeModulePlayer
              chapterTitleFa={chDisp.faShort}
              chapterTitleEn={chDisp.enShort}
              modKey={activeKey}
              titleFa={disp.faTitle}
              titleEn={disp.enTitle}
              commentFa={disp.faComment}
              commentEn={disp.enComment}
              categoryFa={disp.faCategory}
              categoryEn={disp.enCategory}
              langMode={langMode}
              onLangModeChange={handleLangModeChange}
              isCompleted={completedIds.includes(activeKey)}
              onToggleCompleted={() => toggleCompleted(activeKey)}
              onMarkCompleted={() => markCompletedOnce(activeKey)}
              isSaved={savedIds.includes(activeKey)}
              onToggleSaved={() => toggleSaved(activeKey)}
              onBackToChapter={() => openChapter(selectedChapterId)}
              onOpenChapters={openChaptersOverview}
              hasPrevModule={hasPrev}
              hasNextModule={hasNext}
              initialScene={playerInitialScene}
              initialPracticeTab={playerInitialPracticeTab}
              theme={theme}
              facultyTitleFa={playerOwnerFac?.titleFa}
              facultyTitleEn={playerOwnerFac?.titleEn}
              onOpenFaculty={playerOwnerFac ? () => openFaculties(playerOwnerFac.id) : undefined}
              moduleIndex={currentIdx}
              totalModulesInChapter={currentChapter.movies.length}
              onNextChapter={
                nextChapter
                  ? () => openChapter(nextChapter.id)
                  : () => openFaculties(playerOwnerFacId)
              }
              nextChapterLabel={
                nextChapter
                  ? uiLang === 'fa'
                    ? `اتمام و فصل بعدی: ${getChapterDisplay(nextChapter).faShort}`
                    : `Next Chapter: ${getChapterDisplay(nextChapter).enShort}`
                  : uiLang === 'fa'
                  ? 'پایان فصل و بازگشت به دانشکده'
                  : 'Finish & Return to Faculty'
              }
              onSelectAdjacentModule={(delta) => {
                const targetIdx = currentIdx + delta;
                const targetMovie = currentChapter.movies[targetIdx];
                if (targetMovie) {
                  openMoviePlayer(selectedChapterId, targetMovie, targetIdx);
                }
              }}
            />
          </Suspense>
        </ErrorBoundary>
      </MotionConfig>
    );
  }

  // ---------------------------------------------------------------------------
  // MAIN MODERN BILINGUAL STUDIO SHELL
  // ---------------------------------------------------------------------------
  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen flex flex-col bg-[#F4F6F8] dark:bg-[#0B1722] text-[#1A242D] dark:text-[#E6EDF3] transition-colors duration-200">
      {/* Top Bar Contract: Deep Petroleum Navy (#173B59) Academic Header — Compact on Mobile (56px), Spacious on Desktop (64px) */}
      <header className="sticky top-0 z-30 border-b border-[#244D70] dark:border-[#1E3B56] bg-[#173B59] dark:bg-[#0F273B] text-white shadow-xs">
        <div className={`${activeView === 'calculators' ? 'max-w-[1680px]' : 'max-w-[1400px]'} mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-3 lg:gap-6`}>
          {/* Zone 1: Clean Brand Wordmark with Engineering Gold Structural Accent */}
          <button
            type="button"
            onClick={openHome}
            className="text-base lg:text-lg font-bold ltr:tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-[#ECC789] transition-colors min-h-[44px] inline-flex items-center gap-2"
          >
            <Compass className="w-5 h-5 text-[#D49A42] shrink-0" />
            <span>{langMode === 'en' ? 'Civil Eng. University' : 'دانشگاه عمران'}</span>
          </button>

          {/* Zone 2: Calm Desktop Navigation on Petroleum Navy */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-7 text-[13px] lg:text-sm font-medium text-white/80">
            <button
              type="button"
              onClick={() => {
                setIsResourcesOpen(false);
                openHome();
              }}
              className={`whitespace-nowrap shrink-0 cursor-pointer py-1.5 transition-colors hover:text-white ${
                activeView === 'home'
                  ? 'text-[#ECC789] font-semibold underline decoration-[#D49A42] underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              {uiLang === 'fa' ? 'خانه' : 'Home'}
            </button>
            <button
              type="button"
              onMouseEnter={() => importFacultiesPortalView().catch(() => {})}
              onTouchStart={() => importFacultiesPortalView().catch(() => {})}
              onClick={() => {
                setIsResourcesOpen(false);
                openFaculties(null);
              }}
              className={`whitespace-nowrap shrink-0 cursor-pointer py-1.5 transition-colors hover:text-white ${
                activeView === 'faculties' || activeView === 'chapter' || activeView === 'chapters'
                  ? 'text-[#ECC789] font-semibold underline decoration-[#D49A42] underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              {uiLang === 'fa' ? 'دانشکده‌ها' : 'Faculties'}
            </button>
            <button
              type="button"
              onMouseEnter={() => importEngineeringCalculatorsView().catch(() => {})}
              onTouchStart={() => importEngineeringCalculatorsView().catch(() => {})}
              onClick={() => {
                setIsResourcesOpen(false);
                openCalculators();
              }}
              className={`whitespace-nowrap shrink-0 cursor-pointer py-1.5 transition-colors hover:text-white ${
                activeView === 'calculators'
                  ? 'text-[#ECC789] font-semibold underline decoration-[#D49A42] underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              {uiLang === 'fa' ? 'آزمایشگاه‌ها' : 'Labs'}
            </button>
            <button
              type="button"
              onMouseEnter={() => importStructuralAnimationStudio().catch(() => {})}
              onTouchStart={() => importStructuralAnimationStudio().catch(() => {})}
              onClick={() => {
                setIsResourcesOpen(false);
                openAnimations('tension_comp');
              }}
              className={`whitespace-nowrap shrink-0 cursor-pointer py-1.5 transition-colors hover:text-white ${
                activeView === 'animations'
                  ? 'text-[#ECC789] font-semibold underline decoration-[#D49A42] underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              {uiLang === 'fa' ? 'استودیو ۳بعدی' : '3D Studio'}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsResourcesOpen((prev) => !prev)}
                aria-expanded={isResourcesOpen}
                className={`whitespace-nowrap shrink-0 cursor-pointer py-1.5 inline-flex items-center gap-1 transition-colors hover:text-white ${
                  ['civil_intro', 'intro', 'appendices', 'assignments', 'advanced', 'saved'].includes(activeView)
                    ? 'text-[#ECC789] font-semibold'
                    : ''
                }`}
              >
                <span>{uiLang === 'fa' ? 'منابع' : 'Resources'}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isResourcesOpen ? 'rotate-180' : ''}`} />
              </button>

              {isResourcesOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setIsResourcesOpen(false)}
                  />
                  <div className="absolute top-full mt-2 start-0 z-40 w-72 rounded-2xl border border-[#647783]/25 dark:border-[#243B4E] bg-white dark:bg-[#122333] shadow-xl p-2 space-y-1 text-xs">
                    <div className="px-3 py-2 mb-1 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] flex items-center justify-between text-[11px] text-[#647783] dark:text-[#94A8B6]">
                      <span>{uiLang === 'fa' ? 'پیشرفت مطالعه' : 'Study Progress'}</span>
                      <span className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#E1AE5F]">
                        {completedIds.length + completedLessonIds.length} {uiLang === 'fa' ? 'تکمیل‌شده' : 'done'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onMouseEnter={() => importCivilIntroView().catch(() => {})}
                      onClick={() => {
                        setIsResourcesOpen(false);
                        openCivilIntro();
                      }}
                      className="w-full text-start px-3 py-2.5 rounded-xl hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] flex items-center gap-2.5 text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                    >
                      <GraduationCap className="w-4 h-4 text-[#D49A42] shrink-0" />
                      <div>
                        <div className="font-semibold">{uiLang === 'fa' ? 'پیش‌فصل ۰: شروع از پایه' : 'Pre-Ch. 0: Start From Zero'}</div>
                        <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? 'آشنایی ساده بدون پیش‌نیاز' : 'Zero-prerequisite intuition'}</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onMouseEnter={() => importAppendicesReference().catch(() => {})}
                      onClick={() => {
                        setIsResourcesOpen(false);
                        openAppendices();
                      }}
                      className="w-full text-start px-3 py-2.5 rounded-xl hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] flex items-center gap-2.5 text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                    >
                      <TableProperties className="w-4 h-4 text-[#173B59] dark:text-[#7DB4DD] shrink-0" />
                      <div>
                        <div className="font-semibold">{uiLang === 'fa' ? 'ضمائم، پروفیل‌ها و جداول' : 'Appendices & Steel Tables'}</div>
                        <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? 'جداول W، خیز تیرها و مصالح' : 'W-shapes, deflections & materials'}</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsResourcesOpen(false);
                        openAssignments('solved');
                      }}
                      className="w-full text-start px-3 py-2.5 rounded-xl hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] flex items-center gap-2.5 text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                    >
                      <BookOpenCheck className="w-4 h-4 text-[#D49A42] shrink-0" />
                      <div>
                        <div className="font-semibold">{uiLang === 'fa' ? 'مسائل حل‌شده و آزمون‌ها' : 'Solved Problems & Exams'}</div>
                        <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? '۳۴ مسئله تشریحی و آزمون نمره‌دار' : '34 worked examples & 5 exams'}</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsResourcesOpen(false);
                        openAdvanced();
                      }}
                      className="w-full text-start px-3 py-2.5 rounded-xl hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] flex items-center gap-2.5 text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-[#173B59] dark:text-[#7DB4DD] shrink-0" />
                      <div>
                        <div className="font-semibold">{uiLang === 'fa' ? '۱۸ مبحث پیشرفته سازه' : '18 Advanced Topics'}</div>
                        <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? 'کمانش، شکست، تحلیل ماتریسی' : 'Buckling, failure & FEM'}</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsResourcesOpen(false);
                        openSaved();
                      }}
                      className="w-full text-start px-3 py-2.5 rounded-xl hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] flex items-center gap-2.5 text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                    >
                      <Bookmark className="w-4 h-4 text-[#D49A42] shrink-0" />
                      <div>
                        <div className="font-semibold">
                          {uiLang === 'fa' ? `نشان‌شده‌ها (${savedIds.length}) و پشتیبان` : `Saved (${savedIds.length}) & Backup`}
                        </div>
                        <div className="text-[11px] text-[#647783] dark:text-[#94A8B6]">{uiLang === 'fa' ? 'ذخیره و انتقال پیشرفت مطالعه' : 'Bookmarks & JSON backup'}</div>
                      </div>
                    </button>
                  </div>
                </>
              )}
            </div>
          </nav>

          {/* Zone 3: Calm Utility Controls (Integrated Language, Theme & Gold Search CTA) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Desktop & Tablet Language Switcher */}
            <div className="hidden md:flex items-center p-0.5 rounded-lg bg-white/10 border border-white/15">
              {(
                [
                  { id: 'fa', label: 'فارسی' },
                  { id: 'bi', label: 'دوزبانه' },
                  { id: 'en', label: 'EN' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleLangModeChange(opt.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    langMode === opt.id
                      ? 'bg-white text-[#173B59] font-semibold shadow-xs'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Theme Toggle (Comfortable 40px touch target on mobile) */}
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              className="min-h-[40px] min-w-[40px] sm:min-h-[36px] sm:min-w-[36px] px-2.5 rounded-xl border border-white/20 bg-white/10 text-white/90 hover:text-white hover:bg-white/20 transition-colors inline-flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer"
              aria-label={theme === 'light' ? (uiLang === 'fa' ? 'حالت شب (راحتی چشم)' : 'Dark mode') : (uiLang === 'fa' ? 'حالت روز' : 'Light mode')}
              title={theme === 'light' ? (uiLang === 'fa' ? 'حالت شب' : 'Dark mode') : (uiLang === 'fa' ? 'حالت روز' : 'Light mode')}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-[#E1AE5F]" />}
            </button>

            {/* Primary Search Action (Engineering Gold #D49A42 with High-Contrast Deep Navy Ink) */}
            <button
              type="button"
              onClick={() => {
                setIsMobileNavOpen(false);
                setIsResourcesOpen(false);
                setIsSearchOpen(true);
              }}
              aria-label={uiLang === 'fa' ? 'جستجو' : 'Search'}
              className="min-h-[40px] min-w-[40px] sm:min-h-[36px] px-2.5 sm:px-3.5 rounded-xl text-xs font-bold bg-[#D49A42] hover:bg-[#C08630] text-[#0F273B] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">{uiLang === 'fa' ? 'جستجو' : 'Search'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Layout: Spacious, Eye-Friendly Stage with Mobile Bottom-Bar Clearance */}
      <div className={`flex-1 ${activeView === 'calculators' ? 'max-w-[1680px]' : 'max-w-[1320px]'} w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 md:pb-10`}>

        {/* Main Workspace Stage */}
        <main className="flex-1 min-w-0">
          {!storageAvailable && (
            <div className="mb-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                {t(
                  'حالت ذخیره‌سازی مرورگر (localStorage) محدود است؛ پیشرفت این جلسه موقتاً در حافظه نگهداری می‌شود.',
                  'Browser storage (localStorage) is restricted; progress stays in memory during this session only.'
                )}
              </span>
            </div>
          )}
          <ErrorBoundary langMode={langMode} onReset={openHome}>
          <Suspense fallback={viewLoadingFallback}>
            {/* VIEW: HOME (Civil Engineering Digital University Portal) */}
            {activeView === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <UniversityHomeView
                  langMode={langMode}
                  heroAnimPhase={heroAnimPhase}
                  chapters={data.chapters.map((ch) => {
                    const { done, total } = getChapterProgress(ch);
                    const disp = getChapterDisplay(ch);
                    const rich = CHAPTERS_RICH[ch.id];
                    return {
                      id: ch.id,
                      num: ch.num,
                      faShort: disp.faShort,
                      enShort: disp.enShort,
                      subtitleFa: rich?.subtitleFa,
                      subtitleEn: rich?.subtitleEn,
                      done,
                      total,
                    };
                  })}
                  totalModulesCount={totalModulesCount}
                  onOpenFaculties={(facId = null, lessonId = null) => openFaculties(facId, lessonId)}
                  onOpenCivilIntro={openCivilIntro}
                  onOpenIntro={openIntro}
                  onOpenChaptersOverview={openChaptersOverview}
                  onOpenChapter={openChapter}
                  onOpenCalculators={(calcId, opts) =>
                    openCalculatorsTo(
                      calcId,
                      undefined,
                      undefined,
                      undefined,
                      undefined,
                      undefined,
                      undefined,
                      opts?.seismicMode,
                      opts?.waterMode,
                      undefined,
                      undefined,
                      opts?.specialMode
                    )
                  }
                  onOpenAnimations={openAnimations}
                  onOpenAppendices={openAppendices}
                  onOpenAssignments={openAssignments}
                  onOpenAdvanced={openAdvanced}
                />
              </motion.div>
            )}

            {/* VIEW: ALL 16 CHAPTERS DIRECTORY & CONCEPT EXPLORER */}
            {activeView === 'chapters' && (
              <motion.div
                key="chapters-overview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-6"
              >
                <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={openHome} className="hover:text-teal-700 cursor-pointer">
                        {uiLang === 'fa' ? 'خانه' : 'Home'}
                      </button>
                      <span aria-hidden="true">/</span>
                      <button type="button" onClick={() => openFaculties('fac01')} className="hover:text-teal-700 cursor-pointer">
                        {uiLang === 'fa' ? 'دانشکده ۱ (استاتیک و مصالح)' : 'Faculty 1 (Statics & Mechanics)'}
                      </button>
                      <span aria-hidden="true">/</span>
                      <span className="text-slate-800 dark:text-slate-200 font-medium">
                        {uiLang === 'fa' ? '۱۶ فصل پایه' : '16 Core Chapters'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={openIntro}
                        className="px-3 py-1 rounded-lg text-xs font-semibold bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300 hover:border-teal-500 cursor-pointer flex items-center gap-1.5"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{uiLang === 'fa' ? 'فصل ۰: مقدمه مقاومت مصالح' : 'Ch. 0: Intro'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openFaculties('fac01')}
                        className="px-3 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-600 cursor-pointer"
                      >
                        {uiLang === 'fa' ? 'ورود به دانشکده ۱' : 'Faculty 1'}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                        {t('نقشه جامع ۱۶ فصل پایه مقاومت مصالح (دانشکده ۱)', 'Core Mechanics of Materials · 16-Chapter Directory')}
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        {t(
                          'فهرست مباحث کلیدی، روابط اصلی و تمام ۱۶۴ ماژول تعاملی به صورت دوزبانه.',
                          'Browse key engineering topics, core formulas, and all 164 interactive modules across 16 chapters.'
                        )}
                      </p>
                    </div>

                    <div className="relative w-full sm:w-72 shrink-0">
                      <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                      <input
                        type="text"
                        value={allChaptersSearch}
                        onChange={(e) => setAllChaptersSearch(e.target.value)}
                        placeholder={t('فیلتر فصل یا مبحث...', 'Filter chapters or topics...')}
                        className="w-full ps-9 pe-8 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                      />
                      {allChaptersSearch && (
                        <button
                          type="button"
                          onClick={() => setAllChaptersSearch('')}
                          className="absolute top-1/2 -translate-y-1/2 end-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredChaptersOverview.map((ch) => {
                    const disp = getChapterDisplay(ch);
                    const rich = CHAPTERS_RICH[ch.id];
                    const { done, total } = getChapterProgress(ch);

                    return (
                      <section
                        key={ch.id}
                        className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                          <div className="space-y-1">
                            <div className="text-xs font-mono-tabular text-teal-700 dark:text-teal-400 font-semibold">
                              {rich?.code || ch.id.toUpperCase()} · {total} {uiLang === 'fa' ? 'ماژول' : 'modules'} · {done} {uiLang === 'fa' ? 'تکمیل‌شده' : 'done'}
                            </div>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                              {disp.primaryTitle}
                            </h2>
                            {langMode === 'bi' && (
                              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400" dir="ltr">
                                {disp.enTitle}
                              </div>
                            )}
                            {rich && (
                              <div className="space-y-1 pt-1">
                                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                                  {langMode === 'bi'
                                    ? `${rich.subtitleFa} — ${rich.subtitleEn}`
                                    : langMode === 'fa'
                                    ? rich.subtitleFa
                                    : rich.subtitleEn}
                                </p>
                                <div className="text-[11px] font-mono-tabular text-slate-400 dark:text-slate-500" dir="ltr">
                                  {rich.references}
                                </div>
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => openChapter(ch.id)}
                            className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                          >
                            {t('باز کردن آزمایشگاه و ماژول‌ها', 'Open Chapter Studio')}
                          </button>
                        </div>

                        {rich && (
                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                            <div className="lg:col-span-6 space-y-1.5">
                              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                {t('سرفصل‌های کلیدی', 'Key Topics')}
                              </div>
                              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                                {rich.topics.map((tp, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <span className="text-teal-700 dark:text-teal-400 font-mono-tabular">•</span>
                                    <span>
                                      {langMode === 'bi'
                                        ? `${tp.fa} (${tp.en})`
                                        : langMode === 'fa'
                                        ? tp.fa
                                        : tp.en}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="lg:col-span-6 space-y-2">
                              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                {t('روابط کلیدی فصل', 'Core Equations')}
                              </div>
                              <div className="space-y-1.5">
                                {rich.formulas.map((f, i) => (
                                  <div
                                    key={i}
                                    className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                  >
                                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                      <RichMathText text={langMode === 'en' ? f.labelEn : f.labelFa} />
                                    </span>
                                    <div dir="ltr" className="text-teal-800 dark:text-teal-300">
                                      <TextbookMath expr={f.eq} displayMode size="xs" />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* VIEW: CHAPTER STUDIO (Unified Inside Faculty 1 / Faculty 2 With Sidebar + Prev/Next) */}
            {activeView === 'chapter' && (
              <motion.div
                key={`chapter-${currentChapter.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="flex flex-col lg:flex-row gap-6 items-start"
              >
                <FacultySidebarNav
                  langMode={langMode}
                  activeFaculty={ownerFaculty}
                  nodes={ownerFacultyNodes}
                  activeNodeKey={`chapter:${currentChapter.id}`}
                  completedLessonIds={completedLessonIds}
                  completedModuleKeys={completedIds}
                  chapterModuleKeysMap={chapterModuleKeysMap}
                  onSelectFaculty={(fid) => openFaculties(fid, null)}
                  onSelectOverview={() => openFaculties(ownerFaculty.id, null)}
                  onSelectNode={(node: FacultyCurriculumNode) => {
                    if (node.kind === 'lesson') {
                      openFaculties(ownerFaculty.id, node.targetId);
                    } else if (node.kind === 'chapter') {
                      openChapter(node.targetId);
                    } else if (node.kind === 'advanced') {
                      openAdvancedTo(node.targetId);
                    }
                  }}
                  collapsed={chapterSidebarCollapsed}
                  onToggleCollapse={() => setChapterSidebarCollapsed((c) => !c)}
                  mobileOpen={chapterMobileOutlineOpen}
                  onCloseMobile={() => setChapterMobileOutlineOpen(false)}
                />

                <div className="flex-1 min-w-0 w-full space-y-6">
                {/* Chapter Header */}
                <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={openHome}
                        className="hover:text-teal-700 dark:hover:text-teal-400 cursor-pointer"
                      >
                        {uiLang === 'fa' ? 'خانه' : 'Home'}
                      </button>
                      <span aria-hidden="true">/</span>
                      <button
                        type="button"
                        onClick={() => openFaculties(ownerFaculty.id)}
                        className="hover:text-teal-700 dark:hover:text-teal-400 cursor-pointer font-semibold text-teal-700 dark:text-teal-400"
                      >
                        {uiLang === 'fa'
                          ? `دانشکده ${ownerFaculty.num}: ${ownerFaculty.titleFa}`
                          : `Faculty ${ownerFaculty.num}: ${ownerFaculty.titleEn}`}
                      </button>
                      <span aria-hidden="true">/</span>
                      <span className="text-slate-800 dark:text-slate-200 font-medium">
                        {getChapterDisplay(currentChapter).primaryTitle}
                      </span>
                    </div>

                    {/* Scoped Chapter Switcher Toggle + Mobile Sidebar + Prev / Next Chapter Navigation */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setChapterMobileOutlineOpen(true)}
                        className="lg:hidden px-2.5 py-1 rounded-md text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Menu className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                        <span>{uiLang === 'fa' ? 'فهرست دانشکده' : 'Outline'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsChapterSwitcherOpen((prev) => !prev)}
                        className="px-2.5 py-1 rounded-md text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:border-teal-600 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Layers className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                        <span>{uiLang === 'fa' ? 'فصول ۱ تا ۱۶' : 'All 16 Ch.'}</span>
                      </button>
                      {prevChapter && (
                        <button
                          type="button"
                          onClick={() => openChapter(prevChapter.id)}
                          className="px-2.5 py-1 rounded-md text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          {isRtl ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                          <span>{uiLang === 'fa' ? 'فصل قبلی' : 'Prev Chapter'}</span>
                        </button>
                      )}
                      {nextChapter && (
                        <button
                          type="button"
                          onClick={() => openChapter(nextChapter.id)}
                          className="px-2.5 py-1 rounded-md text-xs font-medium bg-teal-700 text-white hover:bg-teal-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <span>{uiLang === 'fa' ? 'فصل بعدی' : 'Next Chapter'}</span>
                          {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Scoped Horizontal Chapter Index (visible only inside #chapter when toggled) */}
                  {isChapterSwitcherOpen && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D161A] p-3">
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setIsChapterSwitcherOpen(false);
                            openIntro();
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-start border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] hover:border-teal-600 text-teal-700 dark:text-teal-300 font-semibold truncate cursor-pointer"
                        >
                          00. {uiLang === 'fa' ? 'مقدمه مصالح' : 'Mechanics Intro'}
                        </button>
                        {data.chapters.map((ch) => {
                          const disp = getChapterDisplay(ch);
                          const isCurrent = ch.id === currentChapter.id;
                          return (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => {
                                setIsChapterSwitcherOpen(false);
                                openChapter(ch.id);
                              }}
                              className={`px-2.5 py-1.5 rounded-lg text-start border truncate cursor-pointer ${
                                isCurrent
                                  ? 'bg-teal-700 border-teal-700 text-white font-semibold'
                                  : 'bg-white dark:bg-[#111D22] border-slate-200 dark:border-slate-700 hover:border-teal-600 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {ch.num !== null ? String(ch.num).padStart(2, '0') : 'A'}. {langMode === 'en' ? disp.enShort : disp.faShort}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                        {getChapterDisplay(currentChapter).primaryTitle}
                      </h1>
                      {langMode === 'bi' && (
                        <div className="text-sm font-medium text-teal-700 dark:text-teal-400" dir="ltr">
                          {getChapterDisplay(currentChapter).enTitle}
                        </div>
                      )}
                      {CHAPTERS_RICH[currentChapter.id] && (
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                          {langMode === 'en'
                            ? CHAPTERS_RICH[currentChapter.id].subtitleEn
                            : CHAPTERS_RICH[currentChapter.id].subtitleFa}
                        </p>
                      )}
                      <p className="text-xs text-slate-500 dark:text-slate-400 pt-1 font-mono-tabular">
                        {currentChapter.movies.length} {uiLang === 'fa' ? 'ماژول آموزشی' : 'modules'} ·{' '}
                        {getChapterProgress(currentChapter).done} {uiLang === 'fa' ? 'تکمیل شده' : 'completed'}
                      </p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2 shrink-0">
                      {/* Chapter-local filter input */}
                      <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                        <input
                          type="text"
                          value={chapterSearch}
                          onChange={(e) => setChapterSearch(e.target.value)}
                          placeholder={t('فیلتر در این فصل...', 'Filter this chapter...')}
                          className="w-full ps-9 pe-8 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                        />
                        {chapterSearch && (
                          <button
                            type="button"
                            onClick={() => setChapterSearch('')}
                            className="absolute top-1/2 -translate-y-1/2 end-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowFormulas((p) => !p)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Sigma className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
                        <span>
                          {showFormulas
                            ? uiLang === 'fa'
                              ? 'بستن درسنامه، فرمول‌ها و شبیه‌ساز'
                              : 'Hide Study Guide, Formulas & Lab'
                            : uiLang === 'fa'
                            ? 'نمایش درسنامه، فرمول‌ها و شبیه‌ساز'
                            : 'Show Study Guide, Formulas & Lab'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Interactive Segmented Filter Bar + Quick Jump to Formulas */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
                      {(
                        [
                          { id: 'all', fa: 'همه', en: 'All', count: categoryCounts.all },
                          { id: 'example', fa: 'مثال‌ها', en: 'Examples', count: categoryCounts.example },
                          { id: 'tryone', fa: 'حل تمرین (Try One)', en: 'Try One', count: categoryCounts.tryone },
                          { id: 'checkpoint', fa: 'چک‌پوینت', en: 'Checkpoints', count: categoryCounts.checkpoint },
                          { id: 'theory', fa: 'تئوری و بازی', en: 'Theory & Games', count: categoryCounts.theory },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setCategoryFilter(tab.id)}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                            categoryFilter === tab.id
                              ? 'bg-teal-700 text-white shadow-xs font-semibold'
                              : tab.count === 0
                              ? 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <span>{uiLang === 'fa' ? tab.fa : tab.en}</span>
                          <span
                            className={`font-mono-tabular text-[10px] px-1.5 py-0.5 rounded ${
                              categoryFilter === tab.id
                                ? 'bg-white/20 text-white'
                                : 'bg-slate-200/80 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {tab.count}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono-tabular">
                        {uiLang === 'fa'
                          ? `نمایش ${filteredMovies.length} از ${currentChapter.movies.length} ماژول`
                          : `Showing ${filteredMovies.length} of ${currentChapter.movies.length}`}
                      </span>
                      {CHAPTERS_RICH[currentChapter.id] && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!showFormulas) setShowFormulas(true);
                            setTimeout(() => {
                              formulasSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }, 60);
                          }}
                          className="px-2.5 py-1 rounded-md border border-teal-600/30 text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/30 font-semibold cursor-pointer whitespace-nowrap"
                        >
                          {uiLang === 'fa' ? 'درسنامه جامع و پارامترها ↓' : 'Full Study Guide & Params ↓'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Chapter-Specific 3D & Blueprint Animation (Cantilever Video Replica for Ch.7/Ch.10 + Dedicated Stage for Ch.1..16) */}
                {currentChapter.id in TOPIC_ANIM_META && (
                  <section className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                        <Activity className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                        <span>
                          {uiLang === 'fa'
                            ? `انیمیشن اختصاصی ${TOPIC_ANIM_META[currentChapter.id as TopicAnimId].fa}`
                            : `Topic Animation: ${TOPIC_ANIM_META[currentChapter.id as TopicAnimId].en}`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowChapterAnim((v) => !v)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] text-slate-600 dark:text-slate-300 hover:border-cyan-500 cursor-pointer"
                      >
                        {showChapterAnim
                          ? uiLang === 'fa'
                            ? 'جمع‌کردن انیمیشن'
                            : 'Collapse Animation'
                          : uiLang === 'fa'
                          ? 'نمایش انیمیشن سه‌بعدی فصل'
                          : 'Show Chapter 3D Animation'}
                      </button>
                    </div>
                    {showChapterAnim && (
                      <Suspense fallback={viewLoadingFallback}>
                        <TopicAnimationPlayer
                          topicId={currentChapter.id as TopicAnimId}
                          langMode={langMode}
                          compact
                        />
                      </Suspense>
                    )}
                  </section>
                )}

                {/* Modules Grid (Placed directly below Filter Bar for immediate visual response!) */}
                {filteredMovies.length === 0 ? (
                  <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {uiLang === 'fa'
                        ? 'در این فصل ماژولی با این دسته‌بندی وجود ندارد.'
                        : 'No modules match this category in this chapter.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryFilter('all');
                        setChapterSearch('');
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white cursor-pointer"
                    >
                      {uiLang === 'fa' ? 'نمایش همه ماژول‌ها' : 'Reset Filters'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {filteredMovies.map(({ movie, idx }) => {
                      const disp = getMovieDisplay(currentChapter.id, movie, idx);
                      const modKey = getModuleKey(currentChapter.id, movie.file, idx);
                      const modSpec = getModuleSpec(modKey);
                      const isDone = completedIds.includes(modKey);
                      const isSaved = savedIds.includes(modKey);
                      const targetScene =
                        categoryFilter === 'tryone' || categoryFilter === 'checkpoint'
                          ? 2
                          : categoryFilter === 'theory' && modSpec.gameType
                          ? 2
                          : categoryFilter === 'example'
                          ? 1
                          : undefined;
                      const targetSubTab =
                        categoryFilter === 'tryone'
                          ? ('tryone' as const)
                          : categoryFilter === 'checkpoint'
                          ? ('checkpoint' as const)
                          : categoryFilter === 'theory' && modSpec.gameType
                          ? ('game' as const)
                          : undefined;

                      return (
                        <article
                          key={`${movie.file}-${idx}`}
                          className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 hover:border-teal-600/70 dark:hover:border-teal-500/70 rounded-xl overflow-hidden transition-colors flex flex-col"
                        >
                          <button
                            type="button"
                            onClick={() => openMoviePlayer(currentChapter.id, movie, idx, targetScene, targetSubTab)}
                            className="block w-full aspect-[380/220] bg-slate-50 dark:bg-[#0C161A] border-b border-slate-100 dark:border-slate-800 overflow-hidden relative group cursor-pointer"
                          >
                            <div className="w-full h-full group-hover:scale-[1.02] transition-transform duration-300">
                              <EngineeringDiagram
                                diagram={modSpec.diagram}
                                modKey={modKey}
                                mode="thumb"
                                langMode={langMode}
                              />
                            </div>
                          </button>

                          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                            <div className="space-y-2">
                              <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                                <span>{disp.primaryCategory}</span>
                                {isDone && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                      {uiLang === 'fa' ? 'تکمیل‌شده' : 'Completed'}
                                    </span>
                                  </>
                                )}
                              </div>

                              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                                <button
                                  type="button"
                                  onClick={() => openMoviePlayer(currentChapter.id, movie, idx, targetScene, targetSubTab)}
                                  className="text-start hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer"
                                >
                                  {disp.primaryTitle}
                                </button>
                              </h2>

                              {disp.secondaryTitle && (
                                <div className="text-xs font-medium text-teal-700/85 dark:text-teal-400/85" dir="ltr">
                                  {disp.secondaryTitle}
                                </div>
                              )}

                              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                {disp.primaryComment}
                              </p>

                              {disp.secondaryComment && (
                                <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed" dir="ltr">
                                  {disp.secondaryComment}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                              <button
                                type="button"
                                onClick={() => openMoviePlayer(currentChapter.id, movie, idx, targetScene, targetSubTab)}
                                className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                              >
                                <Play className="w-3.5 h-3.5" />
                                <span>
                                  {categoryFilter === 'tryone'
                                    ? uiLang === 'fa'
                                      ? 'شروع حل تمرین (Try One)'
                                      : 'Launch Try One'
                                    : categoryFilter === 'checkpoint'
                                    ? uiLang === 'fa'
                                      ? 'شروع چک‌پوینت'
                                      : 'Start Checkpoint'
                                    : categoryFilter === 'example'
                                    ? uiLang === 'fa'
                                      ? 'مشاهده مثال عددی'
                                      : 'Open Example'
                                    : disp.actionLabel}
                                </span>
                              </button>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={(e) => toggleCompleted(modKey, e)}
                                  title={uiLang === 'fa' ? 'علامت‌گذاری به عنوان تکمیل‌شده' : 'Mark completed'}
                                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                    isDone
                                      ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
                                      : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                  }`}
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>

                                <button
                                  type="button"
                                  onClick={(e) => toggleSaved(modKey, e)}
                                  title={uiLang === 'fa' ? 'نشان‌گذاری ماژول' : 'Bookmark module'}
                                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                    isSaved
                                      ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40'
                                      : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                  }`}
                                >
                                  <Bookmark className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Chapter Textbook Study Guide + Bilingual Equations + Interactive Two-Zone Sandbox */}
                {showFormulas && CHAPTERS_RICH[currentChapter.id] && (
                  <div ref={formulasSectionRef} className="space-y-5 pt-2">
                    <ChapterStudyGuide
                      chapterMeta={CHAPTERS_RICH[currentChapter.id]}
                      langMode={langMode}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {CHAPTERS_RICH[currentChapter.id].formulas.map((f, idx) => (
                        <div
                          key={idx}
                          className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                              <RichMathText
                                text={
                                  langMode === 'bi'
                                    ? `${f.labelFa} · ${f.labelEn}`
                                    : langMode === 'fa'
                                    ? f.labelFa
                                    : f.labelEn
                                }
                              />
                            </span>
                          </div>
                          <div
                            dir="ltr"
                            className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex items-center justify-center text-teal-800 dark:text-teal-300 overflow-x-auto"
                          >
                            <TextbookMath expr={f.eq} displayMode size="md" />
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                            <RichMathText text={langMode === 'en' ? f.varsEn : f.varsFa} />
                          </div>
                        </div>
                      ))}
                    </div>

                    <ChapterSandbox chapterId={currentChapter.id} langMode={langMode} />
                  </div>
                )}

                {/* Embedded Full Appendices Tables & Composite Section Builder inside Chapter 16 */}
                {currentChapter.id === 'ch16' && (
                  <AppendicesReference langMode={langMode} />
                )}

                {/* Bottom Prev / Next Chapter Progression Bar */}
                <nav
                  aria-label={uiLang === 'fa' ? 'ناوبری پایان فصل' : 'Bottom chapter navigation'}
                  className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  {prevChapter ? (
                    <button
                      type="button"
                      onClick={() => openChapter(prevChapter.id)}
                      className="text-start p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] hover:border-teal-600 transition-colors flex items-center gap-3 cursor-pointer"
                    >
                      {isRtl ? <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" /> : <ChevronLeft className="w-5 h-5 text-slate-500 shrink-0" />}
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {uiLang === 'fa' ? 'فصل قبلی' : 'Previous Chapter'}
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {getChapterDisplay(prevChapter).primaryTitle}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openFaculties(ownerFaculty.id)}
                      className="text-start p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] hover:border-teal-600 transition-colors flex items-center gap-3 cursor-pointer"
                    >
                      {isRtl ? <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" /> : <ChevronLeft className="w-5 h-5 text-slate-500 shrink-0" />}
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {uiLang === 'fa' ? 'بازگشت به دانشکده' : 'Faculty Overview'}
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {langMode === 'en' ? ownerFaculty.titleEn : ownerFaculty.titleFa}
                        </div>
                      </div>
                    </button>
                  )}

                  {nextChapter ? (
                    <button
                      type="button"
                      onClick={() => openChapter(nextChapter.id)}
                      className="text-start p-4 rounded-xl border border-teal-700 bg-teal-700 hover:bg-teal-800 text-white transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[11px] font-semibold text-teal-100">
                          {uiLang === 'fa' ? 'فصل بعدی' : 'Next Chapter'}
                        </div>
                        <div className="text-sm font-bold text-white truncate">
                          {getChapterDisplay(nextChapter).primaryTitle}
                        </div>
                      </div>
                      {isRtl ? <ChevronLeft className="w-5 h-5 text-white shrink-0" /> : <ChevronRight className="w-5 h-5 text-white shrink-0" />}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openFaculties(ownerFaculty.id)}
                      className="text-start p-4 rounded-xl border border-teal-700 bg-teal-700 hover:bg-teal-800 text-white transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-[11px] font-semibold text-teal-100">
                          {uiLang === 'fa' ? 'پایان فصول مقاومت مصالح' : 'End of Mechanics Chapters'}
                        </div>
                        <div className="text-sm font-bold text-white truncate">
                          {uiLang === 'fa' ? 'بازگشت به دانشکده ۱' : 'Return to Faculty 1'}
                        </div>
                      </div>
                      {isRtl ? <ChevronLeft className="w-5 h-5 text-white shrink-0" /> : <ChevronRight className="w-5 h-5 text-white shrink-0" />}
                    </button>
                  )}
                </nav>
                </div>
              </motion.div>
            )}

            {/* VIEW: INTRODUCTION (What Is Mechanics of Materials?) */}
            {activeView === 'intro' && (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <MechanicsIntroView
                  langMode={langMode}
                  onOpenChapter={openChapter}
                  onOpenChapters={openChaptersOverview}
                  onOpenFaculty1={() => openFaculties('fac01')}
                  onBackHome={openHome}
                />
              </motion.div>
            )}

            {/* VIEW: COMPLETE APPENDICES (Beam Deflections, Centroids, Moments of Inertia & Composite Builder) */}
            {activeView === 'appendices' && (
              <motion.div
                key="appendices"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-5"
              >
                <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    <button type="button" onClick={openHome} className="hover:text-teal-700 cursor-pointer">
                      {uiLang === 'fa' ? 'خانه' : 'Home'}
                    </button>
                    <span aria-hidden="true">/</span>
                    <span className="text-slate-800 dark:text-slate-200 font-medium">
                      {t('ضمائم و جداول جامع مهندسی', 'Engineering Reference Appendices')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAssignments('finalexam')}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 cursor-pointer"
                  >
                    {t('آزمون از فرمول‌های ضمائم ←', 'Test Yourself on Appendices →')}
                  </button>
                </div>

                <AppendicesReference key={`app-${appendixInitialTab}`} langMode={langMode} initialTab={appendixInitialTab} />
              </motion.div>
            )}

            {/* VIEW: FRESHMAN PRE-CHAPTER 0 (High School -> Civil Engineering) */}
            {activeView === 'civil_intro' && (
              <motion.div
                key="civil-intro"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <CivilIntroView
                  langMode={langMode}
                  onBackHome={openHome}
                  onOpenFaculty={(facId) => openFaculties(facId)}
                  onOpenMechanicsIntro={openIntro}
                />
              </motion.div>
            )}

            {/* VIEW: 11-FACULTY DIGITAL UNIVERSITY PORTAL (PHASE 1) */}
            {activeView === 'faculties' && (
              <motion.div
                key={`faculties-${selectedFacultyId || 'all'}-${selectedLessonId || 'list'}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <FacultiesPortalView
                  langMode={langMode}
                  selectedFacultyId={selectedFacultyId}
                  selectedLessonId={selectedLessonId}
                  onSelectFaculty={(fid, lid) => openFaculties(fid, lid ?? null)}
                  onNavigateAsset={navigateFacultyAsset}
                  onOpenAllChapters={openChaptersOverview}
                  onOpenCivilIntro={openCivilIntro}
                  onOpenMechanicsIntro={openIntro}
                  completedModuleKeys={completedIds}
                  chapterModuleKeysMap={chapterModuleKeysMap}
                  onOpenChapter={openChapter}
                  onOpenAdvancedTopic={(topicId) => openAdvancedTo(topicId)}
                  onOpenHome={openHome}
                />
              </motion.div>
            )}

            {/* VIEW: ENGINEERING CALCULATORS SUITE */}
            {activeView === 'calculators' && (
              <motion.div
                key="calculators"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <EngineeringCalculatorsView
                  key={`calc-${calcInitialId}-${staticsInitialMode || 'default'}-${structuralInitialMode || 'default'}-${geotechInitialMode || 'default'}-${highwayInitialMode || 'default'}-${concreteInitialMode || 'default'}-${steelInitialMode || 'default'}-${seismicInitialMode || 'default'}-${waterInitialMode || 'default'}-${surveyingInitialMode || 'default'}-${constructionInitialMode || 'default'}-${specialInitialMode || 'default'}`}
                  langMode={langMode}
                  initialCalcId={calcInitialId}
                  initialStaticsMode={staticsInitialMode}
                  initialStructuralMode={structuralInitialMode}
                  initialGeotechMode={geotechInitialMode}
                  initialHighwayMode={highwayInitialMode}
                  initialConcreteMode={concreteInitialMode}
                  initialSteelMode={steelInitialMode}
                  initialSeismicMode={seismicInitialMode}
                  initialWaterMode={waterInitialMode}
                  initialSurveyingMode={surveyingInitialMode}
                  initialConstructionMode={constructionInitialMode}
                  initialSpecialMode={specialInitialMode}
                />
              </motion.div>
            )}

            {/* VIEW: ADVANCED TOPICS (Separate Track Outside Core Ch. 1-16) */}
            {activeView === 'advanced' && (
              <motion.div
                key="advanced"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <AdvancedTopicsView key={`adv-${advancedInitialTopicId}`} langMode={langMode} theme={theme} initialTopicId={advancedInitialTopicId} />
              </motion.div>
            )}

            {/* VIEW: 3D FEM & STRUCTURAL FRACTURE ANIMATIONS STUDIO */}
            {activeView === 'animations' && (
              <motion.div
                key="animations"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-4"
              >
                <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    <button type="button" onClick={openHome} className="hover:text-teal-700 cursor-pointer">
                      {uiLang === 'fa' ? 'خانه' : 'Home'}
                    </button>
                    <span aria-hidden="true">/</span>
                    <span className="text-slate-800 dark:text-slate-200 font-medium">
                      {t('استودیو انیمیشن‌های سه‌بعدی FEM و شکست', '3D FEM & Fracture Animation Studio')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={openCalculators}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-700 hover:bg-sky-800 text-white cursor-pointer"
                  >
                    {t('تحلیلگر قاب دوبعدی (FEM)', '2D Frame FEA Analyzer')}
                  </button>
                </div>

                <StructuralAnimationStudio
                  langMode={langMode}
                  initialScene={animInitialScene}
                  theme={theme}
                />
              </motion.div>
            )}

            {/* VIEW: ASSIGNMENTS (100% Native Suite) */}
            {activeView === 'assignments' && (
              <motion.div
                key="assignments"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <NativeAssignmentsView
                  chapters={data.chapters}
                  langMode={langMode}
                  theme={theme}
                  completedIds={completedIds}
                  activeTab={activeAssignmentTab}
                  onChangeTab={setActiveAssignmentTab}
                  onOpenModule={(chId, movie, idx, scene) => openMoviePlayer(chId, movie, idx, scene)}
                  onOpenChapter={(chId) => openChapter(chId)}
                  onBackHome={openHome}
                />
              </motion.div>
            )}

            {/* VIEW: SAVED MODULES & PROGRESS BACKUP */}
            {activeView === 'saved' && (
              <motion.div
                key="saved"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-6"
              >
                <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <button type="button" onClick={openHome} className="hover:text-teal-700 cursor-pointer">
                        {uiLang === 'fa' ? 'خانه' : 'Home'}
                      </button>
                      <span aria-hidden="true">/</span>
                      <span className="text-slate-800 dark:text-slate-200 font-medium">
                        {t('نشان‌شده‌ها و پشتیبان', 'Saved & Backup')}
                      </span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                      {t('ماژول‌های نشان‌شده و پشتیبان پیشرفت', 'Bookmarked Modules & Progress Backup')}
                    </h1>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {t(
                        'پیشرفت مطالعه به‌صورت محلی در مرورگر ذخیره می‌شود. می‌توانید خروجی JSON بگیرید یا فایل پشتیبان را بازیابی کنید.',
                        'Study progress is stored locally in your browser. Export or restore a JSON backup anytime.'
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleExportProgress}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-teal-600/40 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200 hover:bg-teal-100 dark:hover:bg-teal-900/50 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{uiLang === 'fa' ? 'دانلود پشتیبان JSON' : 'Export JSON'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => importFileInputRef.current?.click()}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uiLang === 'fa' ? 'بازیابی از JSON' : 'Import JSON'}</span>
                    </button>
                    <input
                      ref={importFileInputRef}
                      type="file"
                      accept="application/json,.json"
                      onChange={handleImportProgressFile}
                      className="hidden"
                      aria-label={uiLang === 'fa' ? 'انتخاب فایل پشتیبان JSON' : 'Choose backup JSON file'}
                    />
                  </div>
                </div>

                {importFeedback && (
                  <div
                    className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
                      importFeedback.ok
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300'
                        : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300'
                    }`}
                  >
                    {uiLang === 'fa' ? importFeedback.fa : importFeedback.en}
                  </div>
                )}

                {savedModules.length === 0 ? (
                  <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
                    <Compass className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {uiLang === 'fa'
                        ? 'هنوز ماژولی نشان‌گذاری نکرده‌اید. روی آیکون بوکمارک در هر ماژول کلیک کنید.'
                        : 'No modules saved yet. Click the bookmark icon on any module card to save it here.'}
                    </p>
                    <button
                      type="button"
                      onClick={openChaptersOverview}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white cursor-pointer"
                    >
                      {t('مشاهده کل فصول', 'Browse All Chapters')}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedModules.map(({ chapter, movie, key, idx }) => {
                      const disp = getMovieDisplay(chapter.id, movie, idx);
                      const chDisp = getChapterDisplay(chapter);
                      return (
                        <div
                          key={key}
                          className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-center gap-4"
                        >
                          <div className="w-28 aspect-[380/220] rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
                            <EngineeringDiagram diagram={getModuleSpec(key).diagram} modKey={key} mode="thumb" langMode={langMode} />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {langMode === 'en' ? chDisp.enShort : chDisp.faShort} · {disp.primaryCategory}
                            </div>
                            <button
                              type="button"
                              onClick={() => openMoviePlayer(chapter.id, movie, idx)}
                              className="text-sm font-bold text-slate-900 dark:text-white hover:text-teal-700 dark:hover:text-teal-400 text-start truncate block w-full cursor-pointer"
                            >
                              {disp.primaryTitle}
                            </button>
                            <div className="flex items-center gap-3 pt-1">
                              <button
                                type="button"
                                onClick={() => openMoviePlayer(chapter.id, movie, idx)}
                                className="text-xs font-semibold text-teal-700 dark:text-teal-400 cursor-pointer"
                              >
                                {disp.actionLabel}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleSaved(key)}
                                className="text-xs text-slate-400 hover:text-rose-600 cursor-pointer"
                              >
                                {uiLang === 'fa' ? 'حذف' : 'Remove'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      {/* Quiet Academic Footer */}
      <footer className="border-t border-[#647783]/20 dark:border-[#1E3549] bg-white dark:bg-[#0F2030] py-5 mt-auto mb-16 md:mb-0">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#647783] dark:text-[#94A8B6]">
          <div className="flex items-center gap-2.5">
            <Compass className="w-4 h-4 text-[#D49A42] shrink-0" />
            <span className="font-bold text-[#173B59] dark:text-white">
              {uiLang === 'fa' ? 'دانشگاه عمران' : 'Civil Engineering University'}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span>
              {uiLang === 'fa'
                ? 'توسعه‌دهنده: مرتضی عبدی'
                : 'Developer: Morteza Abdi'}
            </span>
            <span aria-hidden="true">·</span>
            <a
              href="mailto:morteza.abdi@gmail.com"
              dir="ltr"
              className="font-mono-tabular text-[#173B59] dark:text-[#E1AE5F] font-medium hover:underline"
            >
              morteza.abdi@gmail.com
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Thumb-Zone Bottom Tab Bar (Compact 56px + Safe Area) */}
      <nav
        aria-label={uiLang === 'fa' ? 'ناوبری سریع موبایل' : 'Mobile bottom navigation'}
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#244D70] dark:border-[#1E3B56] bg-[#173B59] dark:bg-[#0F273B] pb-safe shadow-lg"
      >
        <div className="grid grid-cols-4 h-14">
          <button
            type="button"
            onClick={openHome}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
              activeView === 'home' && !isMobileNavOpen
                ? 'text-[#E8BA6B] font-bold'
                : 'text-white/75 hover:text-white'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>{uiLang === 'fa' ? 'خانه' : 'Home'}</span>
          </button>

          <button
            type="button"
            onClick={() => openFaculties(null)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
              (activeView === 'faculties' || activeView === 'chapter' || activeView === 'chapters') && !isMobileNavOpen
                ? 'text-[#E8BA6B] font-bold'
                : 'text-white/75 hover:text-white'
            }`}
          >
            <Building2 className="w-5 h-5" />
            <span>{uiLang === 'fa' ? 'دانشکده‌ها' : 'Faculties'}</span>
          </button>

          <button
            type="button"
            onClick={openCalculators}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
              activeView === 'calculators' && !isMobileNavOpen
                ? 'text-[#E8BA6B] font-bold'
                : 'text-white/75 hover:text-white'
            }`}
          >
            <Calculator className="w-5 h-5" />
            <span>{uiLang === 'fa' ? 'آزمایشگاه' : 'Labs'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMobileNavOpen((prev) => !prev)}
            aria-expanded={isMobileNavOpen}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
              isMobileNavOpen || ['animations', 'civil_intro', 'intro', 'appendices', 'assignments', 'advanced', 'saved'].includes(activeView)
                ? 'text-[#E8BA6B] font-bold'
                : 'text-white/75 hover:text-white'
            }`}
          >
            {isMobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span>{uiLang === 'fa' ? 'بیشتر' : 'More'}</span>
          </button>
        </div>
      </nav>

      {/* Mobile Calm Bottom Sheet Menu (Language, Progress & Secondary Destinations) */}
      <AnimatePresence>
        {isMobileNavOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="md:hidden fixed inset-0 z-40 bg-[#0C2133]/60 backdrop-blur-xs flex items-end"
            onClick={() => setIsMobileNavOpen(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0.9 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0.9 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[82vh] overflow-y-auto rounded-t-3xl bg-white dark:bg-[#122333] border-t border-[#647783]/25 dark:border-[#243B4E] px-5 pt-4 pb-20 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#173B59] dark:text-white">
                  {uiLang === 'fa' ? 'تنظیمات و سایر بخش‌ها' : 'Settings & More'}
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileNavOpen(false)}
                  aria-label={uiLang === 'fa' ? 'بستن منو' : 'Close menu'}
                  className="min-h-[44px] min-w-[44px] -me-2 rounded-xl flex items-center justify-center text-[#647783] hover:text-[#173B59] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Language Mode Control */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-[#647783] dark:text-[#94A8B6]">
                  {uiLang === 'fa' ? 'زبان نمایش محتوا' : 'Display Language'}
                </div>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E]">
                  {(
                    [
                      { id: 'fa', label: 'فارسی' },
                      { id: 'bi', label: 'دوزبانه' },
                      { id: 'en', label: 'English' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleLangModeChange(opt.id)}
                      className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        langMode === opt.id
                          ? 'bg-[#173B59] text-white shadow-xs'
                          : 'text-[#647783] dark:text-[#94A8B6]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quiet Progress Summary */}
              <div className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] px-4 py-3 flex items-center justify-between text-xs text-[#647783] dark:text-[#94A8B6]">
                <span>{uiLang === 'fa' ? 'پیشرفت مطالعه شما' : 'Your Study Progress'}</span>
                <span className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#E1AE5F]">
                  {completedLessonIds.length} {uiLang === 'fa' ? 'درس' : 'lessons'} · {completedIds.length} {uiLang === 'fa' ? 'ماژول' : 'modules'}
                </span>
              </div>

              {/* Clean Single-Column Touch List */}
              <div className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
                <button
                  type="button"
                  onClick={openCivilIntro}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <GraduationCap className="w-4 h-4 text-[#D49A42] shrink-0" />
                    <span>{uiLang === 'fa' ? 'پیش‌فصل ۰: شروع از پایه' : 'Pre-Ch. 0: Start From Zero'}</span>
                  </span>
                  {isRtl ? <ChevronLeft className="w-4 h-4 text-[#647783]" /> : <ChevronRight className="w-4 h-4 text-[#647783]" />}
                </button>
                <button
                  type="button"
                  onClick={() => openAnimations('tension_comp')}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Cpu className="w-4 h-4 text-[#173B59] dark:text-[#7DB4DD] shrink-0" />
                    <span>{uiLang === 'fa' ? 'استودیو سه‌بعدی FEM' : '3D FEM Studio'}</span>
                  </span>
                  {isRtl ? <ChevronLeft className="w-4 h-4 text-[#647783]" /> : <ChevronRight className="w-4 h-4 text-[#647783]" />}
                </button>
                <button
                  type="button"
                  onClick={() => openAssignments('solved')}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <BookOpenCheck className="w-4 h-4 text-[#D49A42] shrink-0" />
                    <span>{uiLang === 'fa' ? 'مسائل حل‌شده و آزمون‌ها' : 'Solved Problems & Exams'}</span>
                  </span>
                  {isRtl ? <ChevronLeft className="w-4 h-4 text-[#647783]" /> : <ChevronRight className="w-4 h-4 text-[#647783]" />}
                </button>
                <button
                  type="button"
                  onClick={() => openAppendices()}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <TableProperties className="w-4 h-4 text-[#173B59] dark:text-[#7DB4DD] shrink-0" />
                    <span>{uiLang === 'fa' ? 'ضمائم، پروفیل‌ها و جداول' : 'Appendices & Tables'}</span>
                  </span>
                  {isRtl ? <ChevronLeft className="w-4 h-4 text-[#647783]" /> : <ChevronRight className="w-4 h-4 text-[#647783]" />}
                </button>
                <button
                  type="button"
                  onClick={() => openAdvanced()}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Sparkles className="w-4 h-4 text-[#D49A42] shrink-0" />
                    <span>{uiLang === 'fa' ? '۱۸ مبحث پیشرفته سازه' : '18 Advanced Topics'}</span>
                  </span>
                  {isRtl ? <ChevronLeft className="w-4 h-4 text-[#647783]" /> : <ChevronRight className="w-4 h-4 text-[#647783]" />}
                </button>
                <button
                  type="button"
                  onClick={openSaved}
                  className="w-full min-h-[48px] py-2.5 flex items-center justify-between text-sm font-medium text-[#1A242D] dark:text-[#E6EDF3] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Bookmark className="w-4 h-4 text-[#D49A42] shrink-0" />
                    <span>{uiLang === 'fa' ? `نشان‌شده‌ها (${savedIds.length}) و پشتیبان` : `Saved (${savedIds.length}) & Backup`}</span>
                  </span>
                  {isRtl ? <ChevronLeft className="w-4 h-4 text-[#647783]" /> : <ChevronRight className="w-4 h-4 text-[#647783]" />}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Command Search Palette Modal */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 z-50 bg-[#0C2133]/60 backdrop-blur-xs flex items-start justify-center pt-6 sm:pt-16 px-3 sm:px-4"
            onClick={() => setIsSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -8 }}
              transition={{ duration: 0.14 }}
              className="w-full max-w-2xl bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b border-[#647783]/20 dark:border-[#243B4E] flex items-center gap-3">
                <Search className="w-4 h-4 text-[#D49A42] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={globalQuery}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  placeholder={
                    uiLang === 'fa'
                      ? 'جستجو در دانشکده‌ها، آزمایشگاه‌ها و دروس (مثلاً زلزله، بتن، پل)...'
                      : 'Search faculties, solvers & modules (e.g. seismic, bridge, Mohr)...'
                  }
                  className="flex-1 bg-transparent text-base sm:text-sm text-[#1A242D] dark:text-white focus:outline-none placeholder:text-[#647783] min-h-[40px]"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  aria-label={uiLang === 'fa' ? 'بستن پنجره جستجو' : 'Close search'}
                  className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#647783] hover:text-[#173B59] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-[70vh] sm:max-h-96 overflow-y-auto p-2.5 space-y-2">
                {!globalQuery.trim() ? (
                  <div className="p-8 text-center text-xs text-[#647783] dark:text-[#94A8B6]">
                    {uiLang === 'fa'
                      ? 'نام دانشکده، سرفصل درسی، آزمایشگاه محاسباتی (۰۱ تا ۲۷) یا کد ماژول (M1.1) را تایپ کنید.'
                      : 'Type a faculty, subtopic, engineering solver (01–27), or module code (e.g. M1.1).'}
                  </div>
                ) : globalFacultyResults.length === 0 && globalCalcResults.length === 0 && globalResults.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#647783] dark:text-[#94A8B6]">
                    {uiLang === 'fa' ? 'نتیجه‌ای یافت نشد.' : 'No matching items found.'}
                  </div>
                ) : (
                  <>
                    {globalFacultyResults.length > 0 && (
                      <div className="space-y-1">
                        <div className="px-2.5 pt-1 text-[11px] font-bold text-[#173B59] dark:text-[#E1AE5F]">
                          {uiLang === 'fa' ? 'دانشکده‌ها و دروس تخصصی' : 'Faculties & Academic Subtopics'}
                        </div>
                        {globalFacultyResults.slice(0, 8).map((hit, idx) => (
                          <button
                            key={`${hit.facultyId}-${hit.subtopicId || 'fac'}-${idx}`}
                            type="button"
                            onClick={() => {
                              setIsSearchOpen(false);
                              openFaculties(hit.facultyId, hit.subtopicId || null);
                            }}
                            className="w-full text-start p-2.5 rounded-xl hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] transition-colors flex items-center gap-3 cursor-pointer"
                          >
                            <div className="w-10 h-10 rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] flex items-center justify-center shrink-0">
                              <Building2 className="w-4 h-4 text-[#173B59] dark:text-[#E1AE5F]" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#1A242D] dark:text-white truncate">
                                {langMode === 'en' ? hit.titleEn : hit.titleFa}
                              </div>
                              <div className="text-[11px] text-[#647783] dark:text-[#94A8B6] truncate">
                                {hit.facultyCode} · {langMode === 'en' ? hit.facultyEn : hit.facultyFa}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {globalCalcResults.length > 0 && (
                      <div className="space-y-1">
                        <div className="px-2.5 pt-1 text-[11px] font-bold text-[#173B59] dark:text-[#E1AE5F]">
                          {uiLang === 'fa' ? 'آزمایشگاه‌ها و ماشین‌حساب‌ها (۲۷)' : 'Engineering Calculators (27)'}
                        </div>
                        {globalCalcResults.slice(0, 6).map((calc) => (
                          <button
                            key={calc.id}
                            type="button"
                            onClick={() => {
                              setIsSearchOpen(false);
                              openCalculatorsTo(calc.id);
                            }}
                            className="w-full text-start p-2.5 rounded-xl hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] transition-colors flex items-center gap-3 cursor-pointer"
                          >
                            <div className="w-10 h-10 rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] flex items-center justify-center shrink-0 font-mono-tabular text-xs font-bold text-[#D49A42]">
                              {calc.num}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#1A242D] dark:text-white truncate">
                                {langMode === 'en' ? calc.en : calc.fa}
                              </div>
                              <div className="text-[11px] text-[#647783] dark:text-[#94A8B6] truncate font-mono-tabular">
                                {calc.chapterRef}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {globalResults.length > 0 && (
                      <div className="space-y-1">
                        <div className="px-2.5 pt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {uiLang === 'fa' ? 'ماژول‌های پایه (۱۶۴)' : 'Core Foundation Modules (164)'}
                        </div>
                        {globalResults.slice(0, 12).map(({ chapter, movie, idx }) => {
                          const disp = getMovieDisplay(chapter.id, movie, idx);
                          const chDisp = getChapterDisplay(chapter);
                          const modKey = getModuleKey(chapter.id, movie.file, idx);
                          return (
                            <button
                              key={`${chapter.id}-${movie.file}-${idx}`}
                              type="button"
                              onClick={() => openMoviePlayer(chapter.id, movie, idx)}
                              className="w-full text-start p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-3 cursor-pointer"
                            >
                              <div className="w-16 aspect-[380/220] rounded-md border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
                                <EngineeringDiagram diagram={getModuleSpec(modKey).diagram} modKey={modKey} mode="thumb" langMode={langMode} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                  {disp.primaryTitle}
                                </div>
                                {disp.secondaryTitle && (
                                  <div className="text-[11px] text-teal-700 dark:text-teal-400 truncate" dir="ltr">
                                    {disp.secondaryTitle}
                                  </div>
                                )}
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                  {langMode === 'en' ? chDisp.enShort : chDisp.faShort} · {disp.primaryCategory}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}
