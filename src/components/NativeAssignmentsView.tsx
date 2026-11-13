import React, { useState, useMemo } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Gamepad2,
  GraduationCap,
  Play,
  RefreshCw,
  Search,
  XCircle,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { FA_CHAPTERS, FA_MOVIES, translateCategory } from '../data/translations_fa';
import { getModuleSpec } from '../data/module_specs';

export type AssignmentTab = 'calendar' | 'exercises' | 'checkpoints' | 'finalexam';

interface AssignmentMovie {
  file: string;
  title: string;
  thumb: string;
  category: string;
  comment: string;
}

interface AssignmentChapter {
  id: string;
  num: number | null;
  title: string;
  movies: AssignmentMovie[];
}

interface NativeAssignmentsViewProps {
  chapters: AssignmentChapter[];
  langMode: LangMode;
  completedIds: string[];
  activeTab: AssignmentTab;
  onChangeTab: (t: AssignmentTab) => void;
  onOpenModule: (chId: string, movie: AssignmentMovie, idx: number, initialScene?: number) => void;
  onBackHome: () => void;
}

const SEMESTER_WEEKS: {
  week: number;
  topicFa: string;
  topicEn: string;
  chId: string;
  moduleIndices: number[];
}[] = [
  { week: 1, topicFa: 'تنش نرمال، برشی و اتکایی', topicEn: 'Normal, Direct Shear & Bearing Stress', chId: 'ch01', moduleIndices: [0, 1, 2, 3] },
  { week: 2, topicFa: 'اتصالات پیچی، برش پانچ و سطوح مایل', topicEn: 'Bolted Joints, Punch Shear & Inclined Planes', chId: 'ch01', moduleIndices: [6, 7, 9, 10] },
  { week: 3, topicFa: 'کرنش نرمال، مکانیزم‌ها و کرنش برشی', topicEn: 'Normal Strain, Linkages & Shear Strain', chId: 'ch02', moduleIndices: [0, 1, 3, 4] },
  { week: 4, topicFa: 'آزمایش کشش، قانون هوک و ضریب پواسون', topicEn: 'Tension Test, Hooke’s Law & Poisson Ratio', chId: 'ch03', moduleIndices: [0, 1, 2] },
  { week: 5, topicFa: 'ضریب اطمینان و طراحی بر اساس تنش مجاز', topicEn: 'Factor of Safety & Allowable Stress Design', chId: 'ch04', moduleIndices: [0, 1, 2] },
  { week: 6, topicFa: 'تغییرطول محوری، میله‌های مرکب و تنش حرارتی', topicEn: 'Axial Deformation, Indeterminate Rods & Thermal Stress', chId: 'ch05', moduleIndices: [0, 6, 10, 11] },
  { week: 7, topicFa: 'پیچش شفت‌ها، ممان قطبی و قطار چرخ‌دنده', topicEn: 'Torsion, Angle of Twist & Gear Trains', chId: 'ch06', moduleIndices: [0, 4, 8, 13] },
  { week: 8, topicFa: 'نمودارهای نیروی برشی V و لنگر خمشی M', topicEn: 'Shear Force (V) & Bending Moment (M) Diagrams', chId: 'ch07', moduleIndices: [0, 1, 4, 7] },
  { week: 9, topicFa: 'مرکز سطح، ممان اینرسی و تنش خمشی', topicEn: 'Centroids, Moment of Inertia & Flexure', chId: 'ch08', moduleIndices: [0, 1, 7, 15] },
  { week: 10, topicFa: 'تنش برشی عرضی و جریان برشی در اتصال‌دهنده‌ها', topicEn: 'Transverse Shear Stress & Fastener Shear Flow', chId: 'ch09', moduleIndices: [0, 2, 4, 8] },
  { week: 11, topicFa: 'خیز تیرها، خط الاستیک و شرایط مرزی', topicEn: 'Beam Deflection, Boundary Conditions & Superposition', chId: 'ch10', moduleIndices: [0, 1, 3, 5] },
  { week: 12, topicFa: 'تیرهای نامعین استاتیکی', topicEn: 'Statically Indeterminate Beams', chId: 'ch11', moduleIndices: [0, 1, 3] },
  { week: 13, topicFa: 'تبدیل تنش صفحه‌ای و دایره مور تنش', topicEn: 'Stress Transformation & Mohr’s Circle', chId: 'ch12', moduleIndices: [0, 2, 9, 10] },
  { week: 14, topicFa: 'تبدیل کرنش، گل‌سنگ کرنش و مخازن جدارنازک', topicEn: 'Strain Rosettes & Thin-Walled Pressure Vessels', chId: 'ch13', moduleIndices: [0, 1, 2] },
  { week: 15, topicFa: 'بارگذاری‌های مرکب سه‌بعدی و مرور جامع پایان‌ترم', topicEn: 'Combined 3D Loadings & Final Exam Review', chId: 'ch15', moduleIndices: [0, 2, 4] },
];

export const NativeAssignmentsView: React.FC<NativeAssignmentsViewProps> = ({
  chapters,
  langMode,
  completedIds,
  activeTab,
  onChangeTab,
  onOpenModule,
  onBackHome,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [exFilterCh, setExFilterCh] = useState<string>('all');
  const [exQuery, setExQuery] = useState<string>('');

  // Final exam generator seed
  const [examSeed, setExamSeed] = useState<number>(1);
  const [examAnswers, setExamAnswers] = useState<Record<number, number>>({});
  const [examSubmitted, setExamSubmitted] = useState<boolean>(false);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const getModKey = (chId: string, file: string, idx: number) =>
    chId === 'ch12' && idx === 13 ? 'ch12/m12_14_dup' : `${chId}/${file}`;

  const getModTitle = (chId: string, m: AssignmentMovie, idx: number) => {
    const key = `${chId}/${m.file}`;
    const isDup = chId === 'ch12' && idx === 13;
    const enTitle = isDup || m.title.trim() === ':' ? 'M12.14: Stress Element Orientation Sketching' : m.title;
    const faTitle = isDup ? 'M12.14: ترسیم المان تبدیل تنش' : FA_MOVIES[key]?.title || enTitle;
    return langMode === 'en' ? enTitle : faTitle;
  };

  // Exercises & Try-One list
  const tryOneModules = useMemo(() => {
    const list: { chId: string; chTitleFa: string; chTitleEn: string; movie: AssignmentMovie; idx: number; key: string }[] = [];
    chapters.forEach((ch) => {
      ch.movies.forEach((m, idx) => {
        const cat = m.category.toLowerCase();
        if (cat.includes('try one') || cat.includes('example')) {
          if (exFilterCh === 'all' || exFilterCh === ch.id) {
            const title = getModTitle(ch.id, m, idx).toLowerCase();
            if (!exQuery.trim() || title.includes(exQuery.toLowerCase())) {
              list.push({
                chId: ch.id,
                chTitleFa: FA_CHAPTERS[ch.id] || ch.title,
                chTitleEn: ch.title,
                movie: m,
                idx,
                key: getModKey(ch.id, m.file, idx),
              });
            }
          }
        }
      });
    });
    return list;
  }, [chapters, exFilterCh, exQuery, langMode]);

  // Checkpoints & Games list
  const checkpointModules = useMemo(() => {
    const list: { chId: string; chTitleFa: string; chTitleEn: string; movie: AssignmentMovie; idx: number; key: string; isGame: boolean }[] = [];
    chapters.forEach((ch) => {
      ch.movies.forEach((m, idx) => {
        const cat = m.category.toLowerCase();
        const key = getModKey(ch.id, m.file, idx);
        const spec = getModuleSpec(key);
        if (cat.includes('checkpoint') || cat.includes('game') || !!spec.gameType) {
          list.push({
            chId: ch.id,
            chTitleFa: FA_CHAPTERS[ch.id] || ch.title,
            chTitleEn: ch.title,
            movie: m,
            idx,
            key,
            isGame: !!spec.gameType || cat.includes('game'),
          });
        }
      });
    });
    return list;
  }, [chapters]);

  // 10-question randomized Final Exam across chapters
  const finalExamQuestions = useMemo(() => {
    const pool: {
      chId: string;
      chTitleFa: string;
      chTitleEn: string;
      qFa: string;
      qEn: string;
      options: { fa: string; en: string }[];
      answerIdx: number;
      explainFa: string;
      explainEn: string;
    }[] = [];

    chapters.forEach((ch) => {
      const m = ch.movies[0];
      if (!m) return;
      const key = getModKey(ch.id, m.file, 0);
      const spec = getModuleSpec(key);
      spec.checkpoints.forEach((cp) => {
        pool.push({
          chId: ch.id,
          chTitleFa: FA_CHAPTERS[ch.id] || ch.title,
          chTitleEn: ch.title,
          ...cp,
        });
      });
    });

    // Deterministic shuffle based on examSeed
    const copy = [...pool];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = ((i + 3) * (examSeed * 7 + 11)) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(10, copy.length));
  }, [chapters, examSeed]);

  const examScore = useMemo(() => {
    return finalExamQuestions.filter((q, idx) => examAnswers[idx] === q.answerIdx).length;
  }, [finalExamQuestions, examAnswers]);

  const tabs: { id: AssignmentTab; fa: string; en: string; icon: React.ReactNode }[] = [
    { id: 'calendar', fa: 'برنامه ۱۵ هفته‌ای ترم', en: 'Semester Calendar', icon: <Calendar className="w-3.5 h-3.5" /> },
    { id: 'exercises', fa: 'فهرست تمرین‌ها و Try One', en: 'Exercises Matrix', icon: <ClipboardCheck className="w-3.5 h-3.5" /> },
    { id: 'checkpoints', fa: 'چک‌پوینت‌ها و بازی‌ها', en: 'Checkpoints & Games', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
    { id: 'finalexam', fa: 'شبیه‌ساز آزمون پایان‌ترم', en: 'Final Exam Simulator', icon: <GraduationCap className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <button type="button" onClick={onBackHome} className="hover:text-teal-700 cursor-pointer">
            {uiLang === 'fa' ? 'خانه' : 'Home'}
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-slate-800 dark:text-slate-200 font-medium">
            {t('تکالیف، چک‌پوینت‌ها و آزمون پایان‌ترم', 'Assignments & Exam Prep')}
          </span>
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {t('برنامه درسی، بانک تمرین‌ها و آمادگی امتحان پایان‌ترم', 'Course Schedule, Practice Index & Final Exam Prep')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
            {t(
              'پیاده‌سازی کامل و بومی بدون وابستگی خارجی — با کلیک روی هر آیتم مستقیم وارد شبیه‌ساز یا حل تمرین شوید.',
              '100% native interactive study planner — click any row to launch the native module lab or Try-One solver.'
            )}
          </p>
        </div>

        {/* 4 Section Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 w-fit">
          {tabs.map((tb) => (
            <button
              key={tb.id}
              type="button"
              onClick={() => onChangeTab(tb.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === tb.id
                  ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tb.icon}
              <span>{langMode === 'bi' ? `${tb.fa} · ${tb.en}` : langMode === 'fa' ? tb.fa : tb.en}</span>
            </button>
          ))}
        </div>
      </section>

      {/* TAB 1: SEMESTER CALENDAR */}
      {activeTab === 'calendar' && (
        <div className="space-y-3">
          {SEMESTER_WEEKS.map((wk) => {
            const ch = chapters.find((c) => c.id === wk.chId);
            if (!ch) return null;
            return (
              <div
                key={wk.week}
                className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                    {uiLang === 'fa' ? `هفته ${wk.week} · ${FA_CHAPTERS[wk.chId]}` : `Week ${wk.week} · ${ch.title}`}
                  </div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {langMode === 'bi' ? `${wk.topicFa} · ${wk.topicEn}` : langMode === 'fa' ? wk.topicFa : wk.topicEn}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {wk.moduleIndices.map((mIdx) => {
                    const m = ch.movies[mIdx];
                    if (!m) return null;
                    const key = getModKey(ch.id, m.file, mIdx);
                    const done = completedIds.includes(key);
                    return (
                      <button
                        key={`${wk.week}-${mIdx}`}
                        type="button"
                        onClick={() => onOpenModule(ch.id, m, mIdx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
                          done
                            ? 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D171B] hover:border-teal-600'
                        }`}
                      >
                        {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Play className="w-3 h-3 text-amber-600" />}
                        <span className="truncate max-w-[180px]">{getModTitle(ch.id, m, mIdx)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: EXERCISES & TRY-ONE MATRIX */}
      {activeTab === 'exercises' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <select
              value={exFilterCh}
              onChange={(e) => setExFilterCh(e.target.value)}
              className="px-3 py-2 rounded-lg text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D171B] text-slate-900 dark:text-white"
            >
              <option value="all">{uiLang === 'fa' ? 'همه فصل‌ها (۱ تا ۱۶)' : 'All 16 Chapters'}</option>
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {uiLang === 'fa' ? `${FA_CHAPTERS[ch.id] || ch.title}` : ch.title}
                </option>
              ))}
            </select>

            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="text"
                value={exQuery}
                onChange={(e) => setExQuery(e.target.value)}
                placeholder={t('جستجو در عنوان تمرین...', 'Filter exercise title...')}
                className="w-full ps-9 pe-3 py-2 rounded-lg text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D171B]"
              />
            </div>

            <div className="text-xs font-mono-tabular text-slate-500">
              {tryOneModules.length} {uiLang === 'fa' ? 'تمرین' : 'exercises'}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {tryOneModules.map((item) => {
              const done = completedIds.includes(item.key);
              const catText = langMode === 'en' ? item.movie.category : translateCategory(item.movie.category);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onOpenModule(item.chId, item.movie, item.idx, 3)}
                  className="text-start bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 hover:border-teal-600 rounded-xl p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {langMode === 'en' ? item.chTitleEn : item.chTitleFa} · {catText}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {getModTitle(item.chId, item.movie, item.idx)}
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    {done && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    <span className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-slate-950">
                      {uiLang === 'fa' ? 'حل تعاملی' : 'Solve'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: CHECKPOINTS & GAMES HUB */}
      {activeTab === 'checkpoints' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {checkpointModules.map((item) => {
            const done = completedIds.includes(item.key);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onOpenModule(item.chId, item.movie, item.idx, 3)}
                className="text-start bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 hover:border-amber-500 rounded-xl p-5 flex items-center justify-between gap-4 cursor-pointer transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                    {item.isGame ? (uiLang === 'fa' ? 'بازی آموزشی' : 'Engineering Game') : uiLang === 'fa' ? 'چک‌پوینت مفهومی' : 'Concept Checkpoint'} ·{' '}
                    {langMode === 'en' ? item.chTitleEn : item.chTitleFa}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {getModTitle(item.chId, item.movie, item.idx)}
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  <span className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white">
                    {uiLang === 'fa' ? 'شروع' : 'Start'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 4: FINAL EXAM SIMULATOR */}
      {activeTab === 'finalexam' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {t('آزمون جامع شبیه‌سازی‌شده پایان‌ترم (۱۰ سوال از فصول ۱ تا ۱۶)', 'Comprehensive Final Exam Simulator (10 Questions)')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {examSubmitted
                    ? `${uiLang === 'fa' ? 'نمره شما:' : 'Score:'} ${examScore} / ${finalExamQuestions.length}`
                    : uiLang === 'fa'
                    ? 'گزینه صحیح را برای هر سوال انتخاب کرده و سپس دکمه تصحیح را بزنید.'
                    : 'Select answers across chapters and grade your attempt.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setExamSeed((s) => s + 1);
                  setExamAnswers({});
                  setExamSubmitted(false);
                }}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? 'آزمون جدید' : 'New Exam'}</span>
              </button>

              {!examSubmitted && (
                <button
                  type="button"
                  onClick={() => setExamSubmitted(true)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 cursor-pointer"
                >
                  {uiLang === 'fa' ? 'تصحیح و نمایش کارنامه' : 'Grade Final Exam'}
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {finalExamQuestions.map((q, qIdx) => {
              const chosen = examAnswers[qIdx];
              return (
                <div key={qIdx} className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
                  <div className="text-xs font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                    {uiLang === 'fa' ? `سوال ${qIdx + 1} · ${q.chTitleFa}` : `Question ${qIdx + 1} · ${q.chTitleEn}`}
                  </div>
                  {langMode !== 'en' && <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{q.qFa}</h3>}
                  {langMode !== 'fa' && (
                    <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300" dir="ltr">
                      {q.qEn}
                    </p>
                  )}

                  <div className="grid grid-cols-1 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = chosen === optIdx;
                      const isAnswer = optIdx === q.answerIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={examSubmitted}
                          onClick={() => setExamAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                          className={`text-start p-3 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default transition-colors ${
                            examSubmitted && isAnswer
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 font-semibold'
                              : examSubmitted && isSelected && !isAnswer
                              ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30'
                              : isSelected
                              ? 'border-teal-700 bg-teal-50 dark:bg-teal-950/30 font-semibold'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D171B] hover:border-teal-600'
                          }`}
                        >
                          <span>{langMode === 'bi' ? `${opt.fa} · ${opt.en}` : langMode === 'fa' ? opt.fa : opt.en}</span>
                          {examSubmitted && isAnswer && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                          {examSubmitted && isSelected && !isAnswer && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {examSubmitted && (
                    <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#0D171B] rounded-lg p-3">
                      {langMode !== 'en' && <p>{q.explainFa}</p>}
                      {langMode !== 'fa' && <p dir="ltr">{q.explainEn}</p>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
