import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  GraduationCap,
  Layers,
  Library,
  Sparkles,
  Target,
  Volume2,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { FAC13_SKILL_TREE } from '../data/fac13_placement_and_skills';
import { FAC13_BIBLIOGRAPHY } from '../data/fac13_bibliography';
import type { EnglishLearnerState, PlacementResult } from '../data/fac13_english_types';
import {
  ENGLISH_ACHIEVEMENT_CATALOG,
  computeEnglishDashboardSummary,
  readEnglishLearnerState,
  recordPlacementCompletion,
  saveEnglishLearnerState,
  setEnglishSpeechPreferences,
} from '../lib/english_progress';
import { getRecommendedSkillNode } from '../lib/english_placement';
import { STUDY_PROGRESS_EVENT } from '../lib/study_progress';
import { EnglishPlacementView } from './english/EnglishPlacementView';
import { EnglishSkillTreeView } from './english/EnglishSkillTreeView';
import { EnglishBibliographyView } from './english/EnglishBibliographyView';

interface EnglishCoreHubProps {
  langMode: LangMode;
  onOpenCrossFaculty?: (facultyId: string) => void;
}

type EnglishHubTab = 'dashboard' | 'placement' | 'skill_tree' | 'library';

export const EnglishCoreHub: React.FC<EnglishCoreHubProps> = ({
  langMode,
  onOpenCrossFaculty,
}) => {
  const isEnOnly = langMode === 'en';
  const [activeTab, setActiveTab] = useState<EnglishHubTab>('dashboard');
  const [learner, setLearner] = useState<EnglishLearnerState>(() => readEnglishLearnerState());

  useEffect(() => {
    const sync = () => setLearner(readEnglishLearnerState());
    if (typeof window !== 'undefined') {
      window.addEventListener(STUDY_PROGRESS_EVENT, sync);
      return () => window.removeEventListener(STUDY_PROGRESS_EVENT, sync);
    }
    return undefined;
  }, []);

  const summary = useMemo(() => computeEnglishDashboardSummary(learner), [learner]);
  const recommendedNode = useMemo(
    () =>
      getRecommendedSkillNode(
        FAC13_SKILL_TREE,
        learner.completedNodeIds,
        learner.placementResult
      ),
    [learner.completedNodeIds, learner.placementResult]
  );

  const handleCompletePlacement = (result: PlacementResult) => {
    const updated = recordPlacementCompletion(learner, result);
    saveEnglishLearnerState(updated);
    setLearner(updated);
  };

  const handleSpeechPrefChange = (prefs: {
    accentPreference?: 'en-US' | 'en-GB';
    speechRate?: 0.75 | 1 | 1.15;
  }) => {
    const updated = setEnglishSpeechPreferences(learner, prefs);
    saveEnglishLearnerState(updated);
    setLearner(updated);
  };

  const tabs: { id: EnglishHubTab; fa: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'dashboard',
      fa: 'داشبورد و مسیر یادگیری',
      en: 'Dashboard & Path',
      icon: <GraduationCap className="w-4 h-4" />,
    },
    {
      id: 'placement',
      fa: 'تعیین سطح CEFR',
      en: 'CEFR Placement',
      icon: <Compass className="w-4 h-4" />,
    },
    {
      id: 'skill_tree',
      fa: 'نقشه مهارت‌ها',
      en: 'Skill Tree',
      icon: <Layers className="w-4 h-4" />,
    },
    {
      id: 'library',
      fa: `کتاب‌نامه معتبر (${FAC13_BIBLIOGRAPHY.length})`,
      en: `Verified Library (${FAC13_BIBLIOGRAPHY.length})`,
      icon: <Library className="w-4 h-4" />,
    },
  ];

  const unlockedSet = useMemo(
    () => new Set(learner.unlockedAchievementIds),
    [learner.unlockedAchievementIds]
  );

  return (
    <section
      aria-label={
        isEnOnly
          ? 'Faculty of General and Civil Engineering English Hub'
          : 'هاب دانشکده زبان انگلیسی عمومی و تخصصی عمران'
      }
      className="space-y-6"
    >
      {/* Top Interactive Studio Bar + Workspace Tabs */}
      <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-semibold text-[#9A6A1D] dark:text-[#E1AE5F]">
              {isEnOnly ? (
                <>
                  <span dir="ltr" className="inline-block whitespace-nowrap">ENG-000</span>
                  {' · English-Only Interactive Workspace · '}
                  <span dir="ltr" className="inline-block whitespace-nowrap">CEFR Pre-A1–C2</span>
                  {' · 7 Civil ESP Domains · M.Sc. 1264'}
                </>
              ) : (
                <>
                  <span dir="ltr" className="inline-block whitespace-nowrap">ENG-000</span>
                  {' · میز کار تعاملی زبان انگلیسی · '}
                  <span dir="ltr" className="inline-block whitespace-nowrap">Pre-A1</span>
                  {' تا '}
                  <span dir="ltr" className="inline-block whitespace-nowrap">C2</span>
                  {' · ۷ گرایش عمران · ارشد ۱۲۶۴'}
                </>
              )}
            </p>
            <h2 className="text-base sm:text-lg font-bold text-[#173B59] dark:text-slate-100 leading-snug">
              {isEnOnly
                ? 'General & Civil English Learning Studio (Zero Locking Hearts · Real Progress)'
                : (
                  <>
                    استودیوی یادگیری زبان انگلیسی و مرور فاصله‌دار{' '}
                    <span dir="ltr" className="inline-block whitespace-nowrap">SM-2</span>
                  </>
                )}
            </h2>
          </div>

          {/* Speech Accent & Speed Controls */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Volume2 className="w-3.5 h-3.5" />
              {isEnOnly ? 'Voice:' : 'لهجه تلفظ:'}
            </span>
            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#0D1C29]">
              {(['en-US', 'en-GB'] as const).map((acc) => (
                <button
                  key={acc}
                  type="button"
                  onClick={() => handleSpeechPrefChange({ accentPreference: acc })}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    learner.accentPreference === acc
                      ? 'bg-[#173B59] text-white dark:bg-[#E1AE5F] dark:text-[#0B1C2C]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {acc === 'en-US' ? 'US' : 'UK'}
                </button>
              ))}
            </div>
            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#0D1C29]">
              {([0.75, 1, 1.15] as const).map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => handleSpeechPrefChange({ speechRate: rate })}
                  className={`px-2 py-1 rounded-md font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    learner.speechRate === rate
                      ? 'bg-[#173B59] text-white dark:bg-[#E1AE5F] dark:text-[#0B1C2C]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label={isEnOnly ? 'English Faculty Sections' : 'بخش‌های دانشکده زبان'}
          className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#173B59] text-white dark:bg-[#E1AE5F] dark:text-[#0B1C2C]'
                    : 'bg-slate-100/80 dark:bg-[#0D1C29] text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {tab.icon}
                <span>{isEnOnly ? tab.en : tab.fa}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================== TAB 1: DASHBOARD ===================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* 4 Real Metric Cards (Zero Fabricated Numbers) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isEnOnly ? 'Estimated CEFR Level' : 'سطح فعلی CEFR'}
              </div>
              <div className="text-2xl font-bold text-[#173B59] dark:text-[#E1AE5F] tabular-nums">
                {learner.placementResult
                  ? learner.placementResult.overallLevel
                  : isEnOnly
                    ? 'Not Tested'
                    : 'تعیین‌سطح نشده'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {learner.placementResult
                  ? `${learner.placementResult.score}/${learner.placementResult.total} (${learner.placementResult.weightedPercent}%)`
                  : isEnOnly
                    ? 'Take the 16-item diagnostic'
                    : 'با آزمون ۱۶سؤالی شروع کنید'}
              </div>
            </div>

            <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isEnOnly ? 'Meaningful XP & Daily Goal' : 'امتیاز یادگیری (XP) و هدف روزانه'}
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {learner.xpTotal} XP
              </div>
              <div className="space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {isEnOnly ? 'Today:' : 'امروز:'} {summary.todayXp} / {learner.dailyGoalXp} XP
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-[#D49A42] rounded-full"
                    style={{ width: `${summary.dailyGoalPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#D49A42]" />
                <span>{isEnOnly ? 'Active Study Streak' : 'استمرار روزانه (Streak)'}</span>
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {learner.currentStreak} {isEnOnly ? 'days' : 'روز'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {isEnOnly
                  ? `Best: ${learner.longestStreak}d · Study: ${summary.totalMinutes} min`
                  : `رکورد: ${learner.longestStreak} روز · زمان مطالعه: ${summary.totalMinutes} دقیقه`}
              </div>
            </div>

            <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-1.5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {isEnOnly ? 'Accuracy & Smart Review' : 'دقت واقعی و مرور هوشمند'}
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {summary.accuracyPercent !== null
                  ? `${summary.accuracyPercent}%`
                  : isEnOnly
                    ? '—'
                    : '—'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {isEnOnly
                  ? `SRS Due: ${summary.dueSrsCount} · Mistakes: ${summary.unresolvedMistakes}`
                  : `کارت‌های آماده مرور: ${summary.dueSrsCount} · اشتباهات باز: ${summary.unresolvedMistakes}`}
              </div>
            </div>
          </div>

          {/* Primary Action & Daily Quests Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#9A6A1D] dark:text-[#E1AE5F]">
                  <Target className="w-4 h-4" />
                  <span>
                    {learner.placementResult
                      ? isEnOnly
                        ? 'Your Personalized Next Step'
                        : 'گام پیشنهادی بعدی بر اساس عملکرد شما'
                      : isEnOnly
                        ? 'Step 1 · Start With CEFR Placement'
                        : 'گام اول · تعیین سطح استاندارد CEFR'}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {learner.placementResult && recommendedNode
                    ? isEnOnly
                      ? `${recommendedNode.code}: ${recommendedNode.titleEn}`
                      : `${recommendedNode.code}: ${recommendedNode.titleFa}`
                    : isEnOnly
                      ? 'Calibrate Your General & Civil Engineering English Level'
                      : 'سطح انگلیسی عمومی و آمادگی متون عمران خود را بسنجید'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {learner.placementResult
                    ? isEnOnly
                      ? learner.placementResult.recommendedSummaryEn
                      : learner.placementResult.recommendedSummaryFa
                    : isEnOnly
                      ? 'Complete the 16-question diagnostic covering Grammar, Vocabulary, Reading, and Civil ESP to calibrate your starting node on the Skill Tree.'
                      : 'با پاسخ به ۱۶ سؤال کوتاه در گرامر، واژگان، درک مطلب و اصطلاحات عمران، نقطه شروع دقیق خود را در نقشه مهارت‌ها مشخص کنید.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setActiveTab(learner.placementResult ? 'skill_tree' : 'placement')
                  }
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#173B59] hover:bg-[#1E4B70] text-white text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  {learner.placementResult
                    ? isEnOnly
                      ? 'Open Recommended Skill Tree'
                      : 'ورود به نقشه مهارت‌ها'
                    : isEnOnly
                      ? 'Start CEFR Placement Test'
                      : 'شروع آزمون تعیین سطح CEFR'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('library')}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isEnOnly ? 'Browse Verified References' : 'مرور کتاب‌نامه معتبر'}
                </button>
              </div>
            </div>

            {/* Daily Quests */}
            <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D49A42]" />
                  <span>{isEnOnly ? 'Daily Quests' : 'مأموریت‌های روزانه'}</span>
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {isEnOnly ? 'Real study only' : 'مبتنی بر مطالعه واقعی'}
                </span>
              </div>

              <div className="space-y-3.5">
                {summary.quests.map((quest) => {
                  const pct = Math.min(100, Math.round((quest.current / quest.target) * 100));
                  return (
                    <div key={quest.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <span className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          {quest.completed && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                          {isEnOnly ? quest.titleEn : quest.titleFa}
                        </span>
                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                          {quest.current}/{quest.target}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            quest.completed ? 'bg-emerald-600' : 'bg-[#173B59] dark:bg-[#E1AE5F]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Achievements + Phased Rollout Transparency */}
          <div className="bg-white dark:bg-[#122333] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Award className="w-4 h-4 text-[#D49A42]" />
                <span>{isEnOnly ? 'Progress Achievements' : 'نشان‌های پیشرفت واقعی'}</span>
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {learner.unlockedAchievementIds.length} / {ENGLISH_ACHIEVEMENT_CATALOG.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {ENGLISH_ACHIEVEMENT_CATALOG.map((ach) => {
                const isUnlocked = unlockedSet.has(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-xl border p-3.5 space-y-1 ${
                      isUnlocked
                        ? 'border-[#D49A42]/70 bg-[#FDF9F0] dark:bg-[#1A2D3F]'
                        : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D1C29] opacity-75'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between gap-1">
                      <span>{isEnOnly ? ach.titleEn : ach.titleFa}</span>
                      {isUnlocked && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {isEnOnly ? ach.descriptionEn : ach.descriptionFa}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Transparent Rollout Status of Phases 4–7 */}
          <div className="bg-slate-50 dark:bg-[#0D1C29] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              <BookOpen className="w-4 h-4 text-[#173B59] dark:text-[#E1AE5F] mt-0.5 shrink-0" />
              <span>
                {isEnOnly
                  ? 'Phase 3 Foundation Active: CEFR Placement, Skill Tree, SM-2/XP Engines & Verified Library. Next phases activate General English Lessons + 16 Exercise Types (Phase 4), 7-Domain Civil ESP + Glossary (Phase 5), SRS Studio + M.Sc. 1264 Prep (Phase 6), and AI Tutor (Phase 7).'
                  : 'فاز ۳ فعال شد: تعیین سطح CEFR، نقشه مهارت‌ها، موتورهای SM-2/XP و کتاب‌نامه معتبر. در فازهای بعدی دروس انگلیسی عمومی و ۱۶ نوع تمرین (فاز ۴)، ۷ حوزه ESP و واژه‌نامه تخصصی (فاز ۵)، استودیوی مرور هوشمند و آمادگی ارشد ۱۲۶۴ (فاز ۶) و دستیار هوش مصنوعی (فاز ۷) اضافه می‌شوند.'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB 2: PLACEMENT ===================== */}
      {activeTab === 'placement' && (
        <EnglishPlacementView
          langMode={langMode}
          existingResult={learner.placementResult}
          accent={learner.accentPreference}
          speechRate={learner.speechRate}
          onCompletePlacement={handleCompletePlacement}
          onJumpToSkillTree={() => setActiveTab('skill_tree')}
        />
      )}

      {/* ===================== TAB 3: SKILL TREE ===================== */}
      {activeTab === 'skill_tree' && (
        <EnglishSkillTreeView
          langMode={langMode}
          completedNodeIds={learner.completedNodeIds}
          recommendedNodeId={recommendedNode?.id}
          onOpenCrossFaculty={onOpenCrossFaculty}
        />
      )}

      {/* ===================== TAB 4: VERIFIED LIBRARY ===================== */}
      {activeTab === 'library' && <EnglishBibliographyView langMode={langMode} />}
    </section>
  );
};
