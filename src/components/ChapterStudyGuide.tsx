import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  Lightbulb,
  ListChecks,
  Sigma,
  Wrench,
} from 'lucide-react';
import type { ChapterRichMeta } from '../data/chapters_rich';
import { CHAPTER_FULL_LESSONS } from '../data/chapter_lessons_full';
import type { LangMode } from './ChapterSandbox';
import { RichMathText, TextbookMath } from './TextbookMath';

interface ChapterStudyGuideProps {
  chapterMeta: ChapterRichMeta;
  langMode: LangMode;
  compactHeader?: boolean;
}

type StudyTab = 'concepts' | 'method' | 'pitfalls' | 'conventions';

export const ChapterStudyGuide: React.FC<ChapterStudyGuideProps> = ({
  chapterMeta,
  langMode,
  compactHeader = false,
}) => {
  const [activeTab, setActiveTab] = useState<StudyTab>('concepts');
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const fullLesson = CHAPTER_FULL_LESSONS[chapterMeta.id];

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const tabs: { id: StudyTab; fa: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'concepts',
      fa: '۱. پارامترها و درسنامه جامع',
      en: '1. Parameters & Full Lesson',
      icon: <BookOpen className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'method',
      fa: '۲. روش حل گام‌به‌گام',
      en: '2. Solving Workflow',
      icon: <ListChecks className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'pitfalls',
      fa: '۳. اشتباهات رایج و تله‌ها',
      en: '3. Common Pitfalls',
      icon: <AlertTriangle className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'conventions',
      fa: '۴. قرارداد علامت و کاربردها',
      en: '4. Conventions & Apps',
      icon: <Compass className="w-3.5 h-3.5 shrink-0" />,
    },
  ];

  return (
    <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
      {/* Header & Reference Attribution */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E181D] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
            <span>
              {compactHeader
                ? t('درسنامه جامع و تشریح پارامترهای فصل', 'Comprehensive Chapter Guide & Parameters')
                : t('درسنامه جامع مهندسی فصل (پارامترها، مفاهیم و مثال حل‌شده)', 'Complete Chapter Textbook Guide (Parameters, Theory & Worked Example)')}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular" dir="ltr">
            {chapterMeta.code} · {chapterMeta.references}
          </div>
        </div>

        {/* Segmented Tab Controls */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-800/80">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{uiLang === 'fa' ? tab.fa : tab.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-5 sm:p-6">
        {activeTab === 'concepts' && (
          <div className="space-y-7">
            {/* PART 1 (FIRST): COMPLETE PARAMETER & SYMBOL GLOSSARY */}
            {fullLesson && fullLesson.parameters.length > 0 && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-teal-800 dark:text-teal-300">
                    <Sigma className="w-4 h-4 shrink-0" />
                    <span>
                      {t(
                        'بخش ۱ (پیش‌نیاز): معرفی و توضیح کامل تمام پارامترها و نمادهای فصل',
                        'Part 1 (First): Complete Guide to Every Parameter & Symbol'
                      )}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                    {uiLang === 'fa'
                      ? `${fullLesson.parameters.length} پارامتر کلیدی`
                      : `${fullLesson.parameters.length} core parameters`}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {fullLesson.parameters.map((param, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0D171B] p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            dir="ltr"
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#111D22] border border-teal-200 dark:border-teal-800/70 text-teal-800 dark:text-teal-300 font-semibold shrink-0"
                          >
                            <TextbookMath expr={param.symbol} displayMode={false} size="sm" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                              <RichMathText text={langMode === 'en' ? param.nameEn : param.nameFa} />
                            </div>
                            {langMode === 'bi' && (
                              <div className="text-[11px] text-teal-700 dark:text-teal-400 font-medium" dir="ltr">
                                <RichMathText text={param.nameEn} />
                              </div>
                            )}
                          </div>
                        </div>

                        <span
                          dir="ltr"
                          className="text-[11px] font-mono-tabular px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 shrink-0"
                        >
                          {param.unit}
                        </span>
                      </div>

                      {langMode !== 'en' && (
                        <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                          <RichMathText text={param.roleFa} />
                        </p>
                      )}
                      {langMode !== 'fa' && (
                        <p
                          className={`leading-relaxed ${
                            langMode === 'bi'
                              ? 'text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-800'
                              : 'text-xs sm:text-[13px] text-slate-600 dark:text-slate-300'
                          }`}
                          dir="ltr"
                        >
                          <RichMathText text={param.roleEn} />
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PART 2: CHAPTER OVERVIEW & CORE LEARNING OBJECTIVES */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="lg:col-span-8 space-y-3">
                <div className="text-xs sm:text-sm font-bold text-teal-700 dark:text-teal-400">
                  {t('بخش ۲: تصویر کلی و مبانی فیزیکی فصل', 'Part 2: Physical Principles & Big Picture')}
                </div>

                {langMode !== 'en' && (
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    <RichMathText text={chapterMeta.overviewFa} />
                  </p>
                )}

                {langMode !== 'fa' && (
                  <p
                    className={`leading-relaxed ${
                      langMode === 'bi'
                        ? 'text-xs sm:text-sm text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80'
                        : 'text-sm text-slate-700 dark:text-slate-200'
                    }`}
                    dir="ltr"
                  >
                    <RichMathText text={chapterMeta.overviewEn} />
                  </p>
                )}
              </div>

              <div className="lg:col-span-4 bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {t('سرفصل‌های کلیدی این فصل', 'Core Learning Objectives')}
                </div>
                <ul className="space-y-2">
                  {chapterMeta.topics.map((tp, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <span className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400 shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <div className="space-y-0.5 min-w-0">
                        {langMode !== 'en' && (
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            <RichMathText text={tp.fa} />
                          </div>
                        )}
                        {langMode !== 'fa' && (
                          <div
                            className={
                              langMode === 'bi'
                                ? 'text-[11px] text-slate-500 dark:text-slate-400'
                                : 'font-medium text-slate-800 dark:text-slate-200'
                            }
                            dir="ltr"
                          >
                            <RichMathText text={tp.en} />
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* PART 3: STRUCTURED TEXTBOOK SUB-LESSONS */}
            {fullLesson && fullLesson.lessons.length > 0 && (
              <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs sm:text-sm font-bold text-teal-800 dark:text-teal-300">
                  {t('بخش ۳: شرح جامع درس به درس (روابط، مفاهیم و شهود مهندسی)', 'Part 3: Comprehensive Topic-by-Topic Textbook Notes')}
                </div>

                <div className="space-y-4">
                  {fullLesson.lessons.map((sec, idx) => (
                    <article
                      key={idx}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D171B] p-5 space-y-3"
                    >
                      <div className="space-y-0.5">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                          <RichMathText text={langMode === 'en' ? sec.titleEn : sec.titleFa} />
                        </h3>
                        {langMode === 'bi' && (
                          <div className="text-xs font-semibold text-teal-700 dark:text-teal-400" dir="ltr">
                            <RichMathText text={sec.titleEn} />
                          </div>
                        )}
                      </div>

                      {langMode !== 'en' && (
                        <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                          <RichMathText text={sec.bodyFa} />
                        </div>
                      )}

                      {langMode !== 'fa' && (
                        <div
                          className={`leading-relaxed whitespace-pre-line ${
                            langMode === 'bi'
                              ? 'text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-slate-800'
                              : 'text-xs sm:text-sm text-slate-700 dark:text-slate-200'
                          }`}
                          dir="ltr"
                        >
                          <RichMathText text={sec.bodyEn} />
                        </div>
                      )}

                      {sec.formula && (
                        <div
                          dir="ltr"
                          className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex items-center justify-center text-teal-800 dark:text-teal-300 overflow-x-auto"
                        >
                          <TextbookMath expr={sec.formula} displayMode size="sm" />
                        </div>
                      )}

                      <div className="rounded-lg border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 px-3.5 py-2.5 flex items-start gap-2.5">
                        <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="space-y-1 text-xs leading-relaxed">
                          <span className="font-bold text-amber-800 dark:text-amber-300">
                            {uiLang === 'fa' ? 'شهود مهندسی: ' : 'Engineering Intuition: '}
                          </span>
                          {langMode !== 'en' && (
                            <span className="text-amber-950 dark:text-amber-100">
                              <RichMathText text={sec.intuitionFa} />
                            </span>
                          )}
                          {langMode === 'bi' && <span className="mx-1 text-amber-500">·</span>}
                          {langMode !== 'fa' && (
                            <span className="text-amber-900/90 dark:text-amber-200/90" dir="ltr">
                              <RichMathText text={sec.intuitionEn} />
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* PART 4: WORKED NUMERICAL EXAMPLE */}
            {fullLesson && fullLesson.workedExample && (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/15 p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  <Calculator className="w-4 h-4 shrink-0" />
                  <span>
                    <RichMathText
                      text={
                        langMode === 'en'
                          ? fullLesson.workedExample.titleEn
                          : fullLesson.workedExample.titleFa
                      }
                    />
                  </span>
                </div>

                <div className="rounded-lg bg-white dark:bg-[#111D22] border border-emerald-200/80 dark:border-emerald-900/50 p-3.5 space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {t('صورت مسئله و داده‌ها', 'Problem Statement & Given Data')}
                  </div>
                  {langMode !== 'en' && (
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      <RichMathText text={fullLesson.workedExample.givenFa} />
                    </p>
                  )}
                  {langMode !== 'fa' && (
                    <p
                      className={
                        langMode === 'bi'
                          ? 'text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800'
                          : 'text-xs sm:text-sm text-slate-700 dark:text-slate-200'
                      }
                      dir="ltr"
                    >
                      <RichMathText text={fullLesson.workedExample.givenEn} />
                    </p>
                  )}
                </div>

                <ol className="space-y-2">
                  {(langMode === 'en'
                    ? fullLesson.workedExample.stepsEn
                    : fullLesson.workedExample.stepsFa
                  ).map((step, sIdx) => (
                    <li
                      key={sIdx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-md bg-emerald-700 text-white font-mono-tabular text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {sIdx + 1}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <RichMathText text={step} />
                        {langMode === 'bi' && fullLesson.workedExample.stepsEn[sIdx] && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400" dir="ltr">
                            <RichMathText text={fullLesson.workedExample.stepsEn[sIdx]} />
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="rounded-lg bg-emerald-100/70 dark:bg-emerald-950/40 border border-emerald-300/70 dark:border-emerald-800/70 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                  <div>
                    <RichMathText
                      text={
                        langMode === 'en'
                          ? fullLesson.workedExample.resultEn
                          : fullLesson.workedExample.resultFa
                      }
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'method' && (
          <div className="space-y-4">
            <div className="text-xs font-bold text-teal-700 dark:text-teal-400">
              {t('الگوریتم گام‌به‌گام حل مسائل این فصل', 'Systematic Problem-Solving Recipe')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {chapterMeta.solvingSteps.map((st, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-md bg-teal-700 text-white font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="space-y-0.5 min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        <RichMathText text={langMode === 'en' ? st.titleEn : st.titleFa} />
                      </h3>
                      {langMode === 'bi' && (
                        <div className="text-[11px] font-semibold text-teal-700 dark:text-teal-400" dir="ltr">
                          <RichMathText text={st.titleEn} />
                        </div>
                      )}
                    </div>
                  </div>

                  {langMode !== 'en' && (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      <RichMathText text={st.detailFa} />
                    </p>
                  )}
                  {langMode !== 'fa' && (
                    <p
                      className={`leading-relaxed ${
                        langMode === 'bi'
                          ? 'text-xs text-slate-500 dark:text-slate-400'
                          : 'text-xs sm:text-sm text-slate-600 dark:text-slate-300'
                      }`}
                      dir="ltr"
                    >
                      <RichMathText text={st.detailEn} />
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'pitfalls' && (
          <div className="space-y-4">
            <div className="text-xs font-bold text-amber-700 dark:text-amber-400">
              {t('تله‌های امتحانی و اشتباهات رایج دانشجویان (همراه با راه‌حل صحیح)', 'Common Student Pitfalls & How to Avoid Them')}
            </div>

            <div className="space-y-3">
              {chapterMeta.pitfalls.map((pf, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Common Mistake */}
                  <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/20 p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-400">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{uiLang === 'fa' ? `اشتباه رایج ${idx + 1}` : `Common Mistake ${idx + 1}`}</span>
                    </div>
                    {langMode !== 'en' && (
                      <p className="text-xs sm:text-sm text-rose-950 dark:text-rose-100 leading-relaxed">
                        <RichMathText text={pf.mistakeFa} />
                      </p>
                    )}
                    {langMode !== 'fa' && (
                      <p
                        className={
                          langMode === 'bi'
                            ? 'text-xs text-rose-700/85 dark:text-rose-300/80'
                            : 'text-xs sm:text-sm text-rose-950 dark:text-rose-100'
                        }
                        dir="ltr"
                      >
                        <RichMathText text={pf.mistakeEn} />
                      </p>
                    )}
                  </div>

                  {/* Engineering Fix */}
                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/20 p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{uiLang === 'fa' ? 'روش صحیح مهندسی' : 'Correct Practice'}</span>
                    </div>
                    {langMode !== 'en' && (
                      <p className="text-xs sm:text-sm text-emerald-950 dark:text-emerald-100 leading-relaxed">
                        <RichMathText text={pf.fixFa} />
                      </p>
                    )}
                    {langMode !== 'fa' && (
                      <p
                        className={
                          langMode === 'bi'
                            ? 'text-xs text-emerald-700/85 dark:text-emerald-300/80'
                            : 'text-xs sm:text-sm text-emerald-950 dark:text-emerald-100'
                        }
                        dir="ltr"
                      >
                        <RichMathText text={pf.fixEn} />
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'conventions' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400">
                <Compass className="w-4 h-4 shrink-0" />
                <span>{t('قرارداد علامت، یکاها و محدودیت فرمول‌ها', 'Sign Conventions, Units & Validity Limits')}</span>
              </div>
              {langMode !== 'en' && (
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <RichMathText text={chapterMeta.conventionsFa} />
                </p>
              )}
              {langMode !== 'fa' && (
                <p
                  className={
                    langMode === 'bi'
                      ? 'text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-slate-800'
                      : 'text-xs sm:text-sm text-slate-700 dark:text-slate-200'
                  }
                  dir="ltr"
                >
                  <RichMathText text={chapterMeta.conventionsEn} />
                </p>
              )}
            </div>

            <div className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                <Wrench className="w-4 h-4 shrink-0" />
                <span>{t('کاربردهای واقعی در مهندسی سازه و مکانیک', 'Real-World Engineering Applications')}</span>
              </div>
              {langMode !== 'en' && (
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <RichMathText text={chapterMeta.applicationsFa} />
                </p>
              )}
              {langMode !== 'fa' && (
                <p
                  className={
                    langMode === 'bi'
                      ? 'text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-slate-800'
                      : 'text-xs sm:text-sm text-slate-700 dark:text-slate-200'
                  }
                  dir="ltr"
                >
                  <RichMathText text={chapterMeta.applicationsEn} />
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
