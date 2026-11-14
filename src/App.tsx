/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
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
import { NativeModulePlayer } from './components/NativeModulePlayer';
import { NativeAssignmentsView, AssignmentTab } from './components/NativeAssignmentsView';
import { TextbookMath, RichMathText } from './components/TextbookMath';
import { getModuleSpec } from './data/module_specs';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  CheckCircle2,
  Calendar,
  Sun,
  Moon,
  X,
  Compass,
  Play,
  Layers,
  Sigma,
} from 'lucide-react';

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
type ActiveView = 'home' | 'chapters' | 'chapter' | 'assignments' | 'saved' | 'player';

const STORAGE_COMPLETED = 'mecmovies_completed_v1';
const STORAGE_SAVED = 'mecmovies_saved_v1';
const STORAGE_LANG = 'mecmovies_lang_mode_v1';
const STORAGE_THEME = 'mecmovies_theme_v1';

export default function App() {
  const data = mecmoviesDataRaw as { chapters: Chapter[]; assignments: AssignmentItem[] };

  const [langMode, setLangMode] = useState<LangMode>(() => {
    const saved = localStorage.getItem(STORAGE_LANG);
    if (saved === 'bi' || saved === 'fa' || saved === 'en') return saved;
    return 'bi';
  });

  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem(STORAGE_THEME);
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  });

  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('ch01');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [chapterSearch, setChapterSearch] = useState<string>('');
  const [allChaptersSearch, setAllChaptersSearch] = useState<string>('');
  const [isMobileChaptersOpen, setIsMobileChaptersOpen] = useState<boolean>(false);
  const [showFormulas, setShowFormulas] = useState<boolean>(true);

  // Command search palette
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [globalQuery, setGlobalQuery] = useState<string>('');

  // Progress & Bookmarks
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_COMPLETED) || '[]');
    } catch {
      return [];
    }
  });

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_SAVED) || '[]');
    } catch {
      return [];
    }
  });

  // Native Module Player & Assignments State
  const [activeMovie, setActiveMovie] = useState<Movie | null>(null);
  const [activeMovieIdx, setActiveMovieIdx] = useState<number | undefined>(undefined);
  const [playerInitialScene, setPlayerInitialScene] = useState<number | undefined>(undefined);
  const [activeAssignmentTab, setActiveAssignmentTab] = useState<AssignmentTab>('calendar');
  const [heroAnimPhase, setHeroAnimPhase] = useState<number>(0.25);

  const searchInputRef = useRef<HTMLInputElement>(null);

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

  // Bilingual text helper
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  // Sync HTML lang, dir, dark class, and cookie
  useEffect(() => {
    document.documentElement.lang = langMode === 'en' ? 'en' : 'fa';
    document.documentElement.dir = langMode === 'en' ? 'ltr' : 'rtl';
    localStorage.setItem(STORAGE_LANG, langMode);
    document.cookie = `mec_lang=${langMode}; path=/; max-age=31536000`;
  }, [langMode]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_THEME, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_COMPLETED, JSON.stringify(completedIds));
  }, [completedIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_SAVED, JSON.stringify(savedIds));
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

  // Sync URL hash
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (!hash || hash === 'home') {
        setActiveView('home');
      } else if (hash === 'chapters') {
        setActiveView('chapters');
      } else if (hash === 'assignments') {
        setActiveView('assignments');
      } else if (hash === 'saved') {
        setActiveView('saved');
      } else if (data.chapters.some((c) => c.id === hash)) {
        setSelectedChapterId(hash);
        setActiveView('chapter');
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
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
          ? 'MecMovies 4.0 · Mechanics of Materials'
          : 'MecMovies 4.0 · آموزش دوزبانه مقاومت مصالح';
    } else if (activeView === 'chapters') {
      document.title =
        langMode === 'en'
          ? 'All 16 Chapters · MecMovies 4.0'
          : 'کل ۱۶ فصل مقاومت مصالح · MecMovies 4.0';
    } else if (activeView === 'assignments') {
      document.title =
        langMode === 'en' ? 'Assignments · MecMovies 4.0' : 'تکالیف و برنامه ترمی · MecMovies 4.0';
    } else if (activeView === 'saved') {
      document.title =
        langMode === 'en' ? 'Saved Modules · MecMovies 4.0' : 'نشان‌شده‌ها · MecMovies 4.0';
    } else if (activeView === 'chapter') {
      document.title = `${getChapterDisplay(currentChapter).primaryTitle} · MecMovies 4.0`;
    } else if (activeView === 'player') {
      document.title = `${playerTitle} · MecMovies 4.0`;
    }
  }, [langMode, activeView, currentChapter, playerTitle]);

  // Subtle live hero simulation motion on Home view
  useEffect(() => {
    if (activeView !== 'home') return;
    let rafId = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      setHeroAnimPhase((p) => {
        const nxt = p + dt * 0.12;
        return nxt > 1 ? nxt - 1 : nxt;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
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
    setIsMobileChaptersOpen(false);
    window.history.pushState(null, '', '#home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openChaptersOverview = () => {
    setActiveView('chapters');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileChaptersOpen(false);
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
    setIsMobileChaptersOpen(false);
    window.history.pushState(null, '', `#${chId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAssignments = (tab?: AssignmentTab) => {
    if (tab) setActiveAssignmentTab(tab);
    setActiveView('assignments');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileChaptersOpen(false);
    window.history.pushState(null, '', '#assignments');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSaved = () => {
    setActiveView('saved');
    setActiveMovie(null);
    setActiveMovieIdx(undefined);
    setPlayerInitialScene(undefined);
    setIsMobileChaptersOpen(false);
    window.history.pushState(null, '', '#saved');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openMoviePlayer = (chId: string, movie: Movie, idx?: number, initialScene?: number) => {
    document.cookie = `mec_lang=${langMode}; path=/; max-age=31536000`;
    setSelectedChapterId(chId);
    setActiveMovie(movie);
    setActiveMovieIdx(idx);
    setPlayerInitialScene(initialScene);
    setActiveView('player');
    setIsSearchOpen(false);
    window.scrollTo({ top: 0 });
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

  // Global bilingual search across all 164 modules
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

    return (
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
        onSelectAdjacentModule={(delta) => {
          const targetIdx = currentIdx + delta;
          const targetMovie = currentChapter.movies[targetIdx];
          if (targetMovie) {
            openMoviePlayer(selectedChapterId, targetMovie, targetIdx);
          }
        }}
      />
    );
  }

  // ---------------------------------------------------------------------------
  // MAIN MODERN BILINGUAL STUDIO SHELL
  // ---------------------------------------------------------------------------
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B1316] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Top Bar Contract: Exactly 3 Zones, Single Row */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0F1B20]/95 backdrop-blur-sm">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={openHome}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
          >
            {langMode === 'en' ? 'MecMovies 4.0' : 'مقاومت مصالح · MecMovies'}
          </button>

          {/* Zone 2: 4 Concise Single-line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={openHome}
              className={`whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors hover:text-slate-950 dark:hover:text-white ${
                activeView === 'home'
                  ? 'text-teal-700 dark:text-teal-400 font-semibold underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              {uiLang === 'fa' ? 'خانه' : 'Home'}
            </button>
            <button
              type="button"
              onClick={openChaptersOverview}
              className={`whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors hover:text-slate-950 dark:hover:text-white ${
                activeView === 'chapters' || activeView === 'chapter'
                  ? 'text-teal-700 dark:text-teal-400 font-semibold underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              {uiLang === 'fa' ? 'کل فصول (۱۶)' : 'All Chapters'}
            </button>
            <button
              type="button"
              onClick={() => openAssignments()}
              className={`whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors hover:text-slate-950 dark:hover:text-white ${
                activeView === 'assignments'
                  ? 'text-teal-700 dark:text-teal-400 font-semibold underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              {uiLang === 'fa' ? 'تکالیف' : 'Assignments'}
            </button>
            <button
              type="button"
              onClick={openSaved}
              className={`whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors hover:text-slate-950 dark:hover:text-white ${
                activeView === 'saved'
                  ? 'text-teal-700 dark:text-teal-400 font-semibold underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              {uiLang === 'fa' ? 'نشان‌شده‌ها' : 'Saved'}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{uiLang === 'fa' ? 'جستجو در ۱۶۴ ماژول' : 'Search 164 Modules'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Toolbar (Bilingual 3-way switcher, mobile chapters button, progress) */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-[#0E181D]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Mobile Chapter Drawer Trigger */}
            <button
              type="button"
              onClick={() => setIsMobileChaptersOpen((p) => !p)}
              className="lg:hidden px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              <span>{uiLang === 'fa' ? 'فهرست ۱۶ فصل' : '16 Chapters'}</span>
            </button>

            <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
              <span className="font-mono-tabular font-semibold text-slate-800 dark:text-slate-200">
                {completedIds.length} / {totalModulesCount}
              </span>
              <span>{uiLang === 'fa' ? 'تکمیل‌شده' : 'completed'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular font-semibold text-slate-800 dark:text-slate-200">
                {savedIds.length}
              </span>
              <span>{uiLang === 'fa' ? 'نشان‌شده' : 'saved'}</span>
            </div>
          </div>

          {/* 3-Mode Bilingual Language Control & Theme Toggle */}
          <div className="flex items-center gap-2">
            <div className="flex items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => handleLangModeChange('bi')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  langMode === 'bi'
                    ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                دوزبانه FA+EN
              </button>
              <button
                type="button"
                onClick={() => handleLangModeChange('fa')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  langMode === 'fa'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                فارسی
              </button>
              <button
                type="button"
                onClick={() => handleLangModeChange('en')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  langMode === 'en'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                English
              </button>
            </div>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer whitespace-nowrap"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
              <span className="hidden sm:inline">
                {theme === 'light' ? (uiLang === 'fa' ? 'شب' : 'Dark') : (uiLang === 'fa' ? 'روز' : 'Light')}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Layout: Editorial 16-Chapter Sidebar + Primary Workspace */}
      <div className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-8">
        {/* Sidebar: All 16 Chapters + Assignments */}
        <aside className={`lg:w-76 shrink-0 ${isMobileChaptersOpen ? 'block' : 'hidden lg:block'}`}>
          <div className="lg:sticky lg:top-24 bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <div className="px-2.5 py-2 mb-1 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>{t('سرفصل‌های کتاب (۱۶ فصل)', 'Course Chapters (16)')}</span>
              <button
                type="button"
                onClick={openChaptersOverview}
                className="text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
              >
                {uiLang === 'fa' ? 'نمای کلی' : 'Overview'}
              </button>
            </div>

            <ul className="space-y-0.5">
              {data.chapters.map((ch) => {
                const isActive = activeView === 'chapter' && selectedChapterId === ch.id;
                const { done, total } = getChapterProgress(ch);
                const chNumStr = ch.num !== null ? String(ch.num).padStart(2, '0') : 'A';
                const disp = getChapterDisplay(ch);

                return (
                  <li key={ch.id}>
                    <button
                      type="button"
                      onClick={() => openChapter(ch.id)}
                      className={`w-full text-start px-2.5 py-2 rounded-lg text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-teal-700 text-white font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <span className="flex items-start gap-2 min-w-0">
                        <span
                          className={`font-mono-tabular text-xs shrink-0 mt-0.5 ${
                            isActive ? 'text-amber-300' : 'text-teal-700 dark:text-teal-400 font-semibold'
                          }`}
                        >
                          {chNumStr}.
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate">
                            {langMode === 'en' ? disp.enShort : disp.faShort}
                          </span>
                          {langMode === 'bi' && (
                            <span
                              className={`block truncate text-[11px] ${
                                isActive ? 'text-teal-100' : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              {disp.enShort}
                            </span>
                          )}
                        </span>
                      </span>
                      <span
                        className={`font-mono-tabular text-[11px] shrink-0 ${
                          isActive ? 'text-teal-100' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {done > 0 ? `${done}/${total}` : total}
                      </span>
                    </button>
                  </li>
                );
              })}

              <li className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => openAssignments()}
                  className={`w-full text-start px-2.5 py-2 rounded-lg text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    activeView === 'assignments'
                      ? 'bg-amber-600 text-white font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Calendar
                      className={`w-4 h-4 shrink-0 ${
                        activeView === 'assignments' ? 'text-white' : 'text-amber-600 dark:text-amber-400'
                      }`}
                    />
                    <span className="truncate">{t('تکالیف و امتحانات', 'Assignments')}</span>
                  </span>
                  <span className="font-mono-tabular text-[11px] opacity-75">4</span>
                </button>
              </li>
            </ul>
          </div>
        </aside>

        {/* Main Workspace Stage */}
        <main className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            {/* VIEW: HOME */}
            {activeView === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-8"
              >
                {/* Hero Banner */}
                <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 grid grid-cols-1 xl:grid-cols-12 gap-8 items-center">
                  <div className="xl:col-span-7 space-y-4">
                    <div className="text-xs font-medium text-teal-700 dark:text-teal-400">
                      {t(
                        'مقاومت مصالح · تیموتی ای. فیلپات · ۱۶ فصل و ۱۶۴ ماژول تعاملی',
                        'Mechanics of Materials · Timothy A. Philpot · 16 Chapters & 164 Interactive Modules'
                      )}
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
                      {langMode === 'en'
                        ? 'Bilingual Interactive Learning Studio for Mechanics of Materials'
                        : 'استودیو دوزبانه آموزش تعاملی مقاومت مصالح (فارسی و انگلیسی)'}
                    </h1>

                    {langMode === 'bi' && (
                      <p className="text-sm font-medium text-teal-700 dark:text-teal-400" dir="ltr">
                        Complete 16-Chapter Interactive Mechanics of Materials Studio · Persian & English
                      </p>
                    )}

                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                      {langMode === 'en'
                        ? 'Explore all 16 chapters with interactive formula sandboxes, animated examples, graded Try-One problems, Concept Checkpoints, and engineering games with instant Persian/English switching.'
                        : 'مجموعه کامل ۱۶ فصل و ۱۶۴ ماژول انیمیشنی، حل تمرین‌های تعاملی (Try One)، چک‌پوینت‌های مفهومی و آزمایشگاه فرمول‌ها همراه با ترجمه فارسی دقیق و امکان مقایسه همزمان با متن اصلی انگلیسی.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={openChaptersOverview}
                        className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        <Layers className="w-4 h-4" />
                        <span>{t('مرور کل ۱۶ فصل', 'Explore All 16 Chapters')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openChapter('ch01')}
                        className="px-5 py-2.5 rounded-lg text-sm font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <span>{t('شروع از فصل ۱', 'Start Chapter 1')}</span>
                      </button>
                    </div>
                  </div>

                  <div className="xl:col-span-5">
                    <div className="aspect-[380/220] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0C161A]">
                      <EngineeringDiagram
                        diagram="mohr_circle"
                        mode="hero"
                        animPhase={heroAnimPhase}
                        langMode={langMode}
                      />
                    </div>
                  </div>
                </section>

                {/* Complete 16-Chapter Curriculum Grid */}
                <section className="space-y-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        {t('فهرست کامل ۱۶ فصل آموزشی', 'Complete 16-Chapter Curriculum')}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {t(
                          'هر فصل شامل شبیه‌ساز تعاملی فرمول‌ها + ماژول‌های انیمیشنی است.',
                          'Each chapter includes an interactive formula sandbox plus all animated modules.'
                        )}
                      </p>
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular shrink-0">
                      {data.chapters.length} · {totalModulesCount} {uiLang === 'fa' ? 'ماژول' : 'modules'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {data.chapters.map((ch) => {
                      const { done, total } = getChapterProgress(ch);
                      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                      const disp = getChapterDisplay(ch);
                      const rich = CHAPTERS_RICH[ch.id];

                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => openChapter(ch.id)}
                          className="text-start bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 hover:border-teal-600 dark:hover:border-teal-500 rounded-xl p-4 transition-colors group cursor-pointer flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular flex items-center gap-2">
                              <span className="text-teal-700 dark:text-teal-400 font-semibold">
                                {ch.num !== null
                                  ? uiLang === 'fa'
                                    ? `فصل ${ch.num}`
                                    : `Chapter ${ch.num}`
                                  : uiLang === 'fa'
                                  ? 'ضمائم'
                                  : 'Appendices'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {total} {uiLang === 'fa' ? 'ماژول' : 'modules'}
                              </span>
                            </div>

                            <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                              {langMode === 'en' ? disp.enShort : disp.faShort}
                            </h3>

                            {langMode === 'bi' && (
                              <div className="text-xs font-medium text-teal-700/80 dark:text-teal-400/80" dir="ltr">
                                {disp.enShort}
                              </div>
                            )}

                            {rich && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                                {langMode === 'en' ? rich.subtitleEn : rich.subtitleFa}
                              </p>
                            )}
                          </div>

                          <div className="space-y-1.5 pt-1">
                            <div className="w-full h-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full bg-teal-600 dark:bg-teal-400 transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between font-mono-tabular">
                              <span>
                                {done} / {total} {uiLang === 'fa' ? 'تکمیل شده' : 'completed'}
                              </span>
                              <span className="text-teal-700 dark:text-teal-400 font-semibold">
                                {uiLang === 'fa' ? 'ورود به فصل ←' : 'Open →'}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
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
                <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                      {t('نقشه جامع ۱۶ فصل مقاومت مصالح', 'Complete 16-Chapter Curriculum Directory')}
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

            {/* VIEW: CHAPTER STUDIO (Formulas + Live Sandbox + All Modules) */}
            {activeView === 'chapter' && (
              <motion.div
                key={`chapter-${currentChapter.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-6"
              >
                {/* Chapter Header */}
                <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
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
                        onClick={openChaptersOverview}
                        className="hover:text-teal-700 dark:hover:text-teal-400 cursor-pointer"
                      >
                        {uiLang === 'fa' ? 'فصل‌ها' : 'Chapters'}
                      </button>
                      <span aria-hidden="true">/</span>
                      <span className="text-slate-800 dark:text-slate-200 font-medium">
                        {getChapterDisplay(currentChapter).primaryTitle}
                      </span>
                    </div>

                    {/* Prev / Next Chapter Navigation */}
                    <div className="flex items-center gap-2">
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
                          className="px-2.5 py-1 rounded-md text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <span>{uiLang === 'fa' ? 'فصل بعدی' : 'Next Chapter'}</span>
                          {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                  </div>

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

                  {/* Interactive Segmented Filter Bar */}
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg w-fit">
                    {[
                      { id: 'all', fa: 'همه', en: 'All' },
                      { id: 'example', fa: 'مثال‌ها', en: 'Examples' },
                      { id: 'tryone', fa: 'حل تمرین (Try One)', en: 'Try One' },
                      { id: 'checkpoint', fa: 'چک‌پوینت', en: 'Checkpoints' },
                      { id: 'theory', fa: 'تئوری و بازی', en: 'Theory & Games' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCategoryFilter(tab.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          categoryFilter === tab.id
                            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {uiLang === 'fa' ? tab.fa : tab.en}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chapter Textbook Study Guide + Bilingual Equations + Interactive Two-Zone Sandbox */}
                {showFormulas && CHAPTERS_RICH[currentChapter.id] && (
                  <div className="space-y-5">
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

                {/* Modules Grid */}
                {filteredMovies.length === 0 ? (
                  <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {uiLang === 'fa' ? 'ماژولی با این فیلتر پیدا نشد.' : 'No modules match this filter.'}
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
                      const isDone = completedIds.includes(modKey);
                      const isSaved = savedIds.includes(modKey);

                      return (
                        <article
                          key={`${movie.file}-${idx}`}
                          className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 hover:border-teal-600/70 dark:hover:border-teal-500/70 rounded-xl overflow-hidden transition-colors flex flex-col"
                        >
                          <button
                            type="button"
                            onClick={() => openMoviePlayer(currentChapter.id, movie, idx)}
                            className="block w-full aspect-[380/220] bg-slate-50 dark:bg-[#0C161A] border-b border-slate-100 dark:border-slate-800 overflow-hidden relative group cursor-pointer"
                          >
                            <div className="w-full h-full group-hover:scale-[1.02] transition-transform duration-300">
                              <EngineeringDiagram
                                diagram={getModuleSpec(modKey).diagram}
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
                                  onClick={() => openMoviePlayer(currentChapter.id, movie, idx)}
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
                                onClick={() => openMoviePlayer(currentChapter.id, movie, idx)}
                                className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                              >
                                <Play className="w-3.5 h-3.5" />
                                <span>{disp.actionLabel}</span>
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
                  completedIds={completedIds}
                  activeTab={activeAssignmentTab}
                  onChangeTab={setActiveAssignmentTab}
                  onOpenModule={(chId, movie, idx, scene) => openMoviePlayer(chId, movie, idx, scene)}
                  onBackHome={openHome}
                />
              </motion.div>
            )}

            {/* VIEW: SAVED MODULES */}
            {activeView === 'saved' && (
              <motion.div
                key="saved"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="space-y-6"
              >
                <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {t('ماژول‌های نشان‌شده', 'Bookmarked Modules')}
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {t(
                      'دسترسی سریع به ماژول‌هایی که برای مرور بیشتر نشان‌گذاری کرده‌اید.',
                      'Quick access to modules you saved for review.'
                    )}
                  </p>
                </div>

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
                            <EngineeringDiagram diagram={getModuleSpec(key).diagram} mode="thumb" langMode={langMode} />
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
          </AnimatePresence>
        </main>
      </div>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1B20] py-5 mt-auto">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            <span className="font-semibold text-slate-800 dark:text-slate-200">MecMovies 4.0</span>
            <span aria-hidden="true">·</span>
            <span>{t('مقاومت مصالح', 'Mechanics of Materials')}</span>
          </div>
          <div>
            {uiLang === 'fa'
              ? 'MecMovies © تیموتی ای. فیلپات ۲۰۰۱-۲۰۱۶'
              : 'MecMovies © Timothy A. Philpot 2001-2016'}
          </div>
        </div>
      </footer>

      {/* Command Search Palette Modal */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-start justify-center pt-16 px-4"
            onClick={() => setIsSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -8 }}
              transition={{ duration: 0.14 }}
              className="w-full max-w-2xl bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={globalQuery}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  placeholder={
                    uiLang === 'fa'
                      ? 'جستجوی فارسی یا انگلیسی (مثلاً تنش، دایره مور، پیچش، Mohr، M6.5)...'
                      : 'Search in English or Persian (e.g. shear, Mohr, torsion, M6.5)...'
                  }
                  className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-96 overflow-y-auto p-2">
                {!globalQuery.trim() ? (
                  <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                    {uiLang === 'fa'
                      ? 'نام مبحث، کد ماژول (مثل M1.1) یا کلمه کلیدی فارسی/انگلیسی را تایپ کنید.'
                      : 'Type a topic, module code (e.g. M1.1), or keyword across all 164 modules.'}
                  </div>
                ) : globalResults.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                    {uiLang === 'fa' ? 'نتیجه‌ای یافت نشد.' : 'No matching modules found.'}
                  </div>
                ) : (
                  globalResults.slice(0, 20).map(({ chapter, movie, idx }) => {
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
                          <EngineeringDiagram diagram={getModuleSpec(modKey).diagram} mode="thumb" langMode={langMode} />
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
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
