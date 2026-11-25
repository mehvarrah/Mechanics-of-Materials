import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  X,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { UNIVERSITY_FACULTIES, type UniversityFaculty } from '../data/university_faculties';
import type { FacultyCurriculumNode } from '../lib/study_progress';

interface FacultySidebarNavProps {
  langMode: LangMode;
  activeFaculty: UniversityFaculty;
  nodes: FacultyCurriculumNode[];
  activeNodeKey: string | null; // e.g. 'overview' | 'lesson:f4_intro' | 'chapter:ch01'
  completedLessonIds: string[];
  completedModuleKeys: string[];
  chapterModuleKeysMap?: Record<string, string[]>;
  onSelectFaculty: (facId: string) => void;
  onSelectOverview: () => void;
  onSelectNode: (node: FacultyCurriculumNode) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const FacultySidebarNav: React.FC<FacultySidebarNavProps> = ({
  langMode,
  activeFaculty,
  nodes,
  activeNodeKey,
  completedLessonIds,
  completedModuleKeys,
  chapterModuleKeysMap = {},
  onSelectFaculty,
  onSelectOverview,
  onSelectNode,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const [facultyDropdownOpen, setFacultyDropdownOpen] = useState(false);

  const groupedNodes = useMemo(() => {
    const groups: { titleFa: string; titleEn: string; items: FacultyCurriculumNode[] }[] = [];
    for (const node of nodes) {
      const last = groups[groups.length - 1];
      if (!last || last.titleFa !== node.groupFa) {
        groups.push({ titleFa: node.groupFa, titleEn: node.groupEn, items: [node] });
      } else {
        last.items.push(node);
      }
    }
    return groups;
  }, [nodes]);

  const isNodeDone = (node: FacultyCurriculumNode): boolean => {
    if (node.kind === 'lesson') {
      return completedLessonIds.includes(node.targetId);
    }
    if (node.kind === 'chapter') {
      const keys = chapterModuleKeysMap[node.targetId] || [];
      return keys.length > 0 && keys.every((k) => completedModuleKeys.includes(k));
    }
    return false;
  };

  const doneCount = useMemo(
    () => nodes.filter((n) => isNodeDone(n)).length,
    [nodes, completedLessonIds, completedModuleKeys, chapterModuleKeysMap]
  );

  const pct = nodes.length > 0 ? Math.round((doneCount / nodes.length) * 100) : 0;

  const renderBody = (isMobileDrawer = false) => (
    <div className="flex flex-col h-full">
      {/* Faculty Quick Switcher */}
      <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {uiLang === 'fa' ? 'ناوبری دانشکده‌ها (۱ تا ۱۱)' : 'Switch Faculty (1–11)'}
          </span>
          {!isMobileDrawer && onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={uiLang === 'fa' ? 'جمع‌کردن فهرست' : 'Collapse sidebar'}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
          {isMobileDrawer && onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={uiLang === 'fa' ? 'بستن فهرست' : 'Close menu'}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setFacultyDropdownOpen((o) => !o)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:border-teal-600 text-start flex items-center justify-between gap-2 cursor-pointer transition-colors"
          >
            <div className="min-w-0">
              <div className="text-[11px] font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                {activeFaculty.code} · {uiLang === 'fa' ? `دانشکده ${activeFaculty.num}` : `Faculty ${activeFaculty.num}`}
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {langMode === 'en' ? activeFaculty.titleEn : activeFaculty.titleFa}
              </div>
            </div>
            <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${facultyDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {facultyDropdownOpen && (
            <div className="absolute start-0 end-0 top-full mt-1.5 z-30 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] shadow-xl max-h-72 overflow-y-auto p-1.5 space-y-0.5">
              {UNIVERSITY_FACULTIES.map((fac) => {
                const isCurr = fac.id === activeFaculty.id;
                return (
                  <button
                    key={fac.id}
                    type="button"
                    onClick={() => {
                      setFacultyDropdownOpen(false);
                      onSelectFaculty(fac.id);
                      onCloseMobile?.();
                    }}
                    className={`w-full text-start px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      isCurr
                        ? 'bg-teal-700 text-white font-semibold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="truncate">
                      {fac.num}. {langMode === 'en' ? fac.titleEn : fac.titleFa}
                    </span>
                    <span className={`font-mono-tabular text-[10px] shrink-0 ${isCurr ? 'text-teal-100' : 'text-slate-400'}`}>
                      {fac.code}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Faculty Progress Meter */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>{uiLang === 'fa' ? 'پیشرفت این دانشکده' : 'Faculty Progress'}</span>
            <span className="font-mono-tabular font-semibold text-slate-800 dark:text-slate-200">
              {doneCount}/{nodes.length} ({pct}%)
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-teal-600 dark:bg-teal-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Overview Shortcut */}
      <div className="p-2.5 border-b border-slate-100 dark:border-slate-800/80">
        <button
          type="button"
          onClick={() => {
            onSelectOverview();
            onCloseMobile?.();
          }}
          className={`w-full px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
            activeNodeKey === 'overview' || !activeNodeKey
              ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {uiLang === 'fa' ? 'نمای کلی و درسنامه دانشکده' : 'Faculty Overview & Theory'}
          </span>
        </button>
      </div>

      {/* Curriculum Tree */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
        {groupedNodes.map((grp, gIdx) => (
          <div key={gIdx} className="space-y-1">
            <div className="px-2 py-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
              {uiLang === 'fa' ? grp.titleFa : grp.titleEn}
            </div>
            <div className="space-y-0.5">
              {grp.items.map((node, nIdx) => {
                const isActive = activeNodeKey === node.key;
                const done = isNodeDone(node);
                return (
                  <button
                    key={node.key}
                    type="button"
                    onClick={() => {
                      onSelectNode(node);
                      onCloseMobile?.();
                    }}
                    className={`w-full text-start px-2.5 py-2 rounded-lg text-xs transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                      isActive
                        ? 'bg-teal-700 text-white font-semibold shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <span className="mt-0.5 shrink-0">
                        {done ? (
                          <CheckCircle2 className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-200' : 'text-emerald-600 dark:text-emerald-400'}`} />
                        ) : node.kind === 'chapter' ? (
                          <Layers className={`w-3.5 h-3.5 ${isActive ? 'text-teal-100' : 'text-sky-600 dark:text-sky-400'}`} />
                        ) : node.kind === 'advanced' ? (
                          <Sparkles className={`w-3.5 h-3.5 ${isActive ? 'text-teal-100' : 'text-violet-600 dark:text-violet-400'}`} />
                        ) : (
                          <BookOpen className={`w-3.5 h-3.5 ${isActive ? 'text-teal-100' : 'text-slate-400'}`} />
                        )}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="leading-snug line-clamp-2">
                          <span className={`font-mono-tabular text-[10px] me-1 ${isActive ? 'text-teal-100' : 'text-slate-400'}`}>
                            {String(nIdx + 1).padStart(2, '0')}
                          </span>
                          {langMode === 'en' ? node.titleEn : node.titleFa}
                        </div>
                        {node.moduleCount !== undefined && (
                          <div className={`text-[10px] font-mono-tabular ${isActive ? 'text-teal-100' : 'text-slate-400'}`}>
                            {node.moduleCount} {uiLang === 'fa' ? 'ماژول تعاملی' : 'interactive modules'}
                          </div>
                        )}
                      </div>
                    </div>
                    {isRtl ? (
                      <ChevronLeft className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${isActive ? 'text-white' : 'opacity-40'}`} />
                    ) : (
                      <ChevronRight className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${isActive ? 'text-white' : 'opacity-40'}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Collapsible Sidebar */}
      {collapsed ? (
        <div className="hidden lg:flex flex-col items-center shrink-0">
          <button
            type="button"
            onClick={onToggleCollapse}
            title={uiLang === 'fa' ? 'باز کردن فهرست دروس دانشکده' : 'Expand course outline'}
            className="sticky top-20 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111D22] text-slate-700 dark:text-slate-200 hover:border-teal-600 cursor-pointer flex flex-col items-center gap-1.5 shadow-xs"
          >
            <PanelLeftOpen className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            <span className="text-[10px] font-semibold">
              {uiLang === 'fa' ? 'فهرست' : 'Menu'}
            </span>
          </button>
        </div>
      ) : (
        <aside className="hidden lg:block w-72 xl:w-80 shrink-0">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
            {renderBody(false)}
          </div>
        </aside>
      )}

      {/* Mobile / Tablet Slide-over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-950/50 backdrop-blur-xs flex"
          onClick={onCloseMobile}
        >
          <div
            className="w-80 max-w-[88vw] h-full bg-white dark:bg-[#111D22] border-e border-slate-200 dark:border-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderBody(true)}
          </div>
        </div>
      )}
    </>
  );
};
