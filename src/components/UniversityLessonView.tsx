import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  HelpCircle,
  Lightbulb,
  ListChecks,
  Sigma,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import type { StandardUniversityLesson } from '../data/university_lessons_types';
import { TextbookMath, RichMathText } from './TextbookMath';
import { StaticsLessonDiagram } from './StaticsLessonDiagram';
import { StructuralDiagram } from './StructuralDiagram';
import { GeotechDiagram } from './GeotechDiagram';
import { HighwayDiagram } from './HighwayDiagram';
import type { CalculatorId } from './EngineeringCalculatorsView';
import type { StaticsModeId } from '../lib/statics_calculator';
import type { StructuralLabModeId } from '../lib/structural_analysis_calculator';
import type { GeotechModeId } from '../lib/geotech_calculator';
import type { HighwayModeId } from '../lib/highway_calculator';

interface UniversityLessonViewProps {
  lesson: StandardUniversityLesson;
  langMode: LangMode;
  onBackToFaculty: () => void;
  onOpenCalculator?: (
    calcId: CalculatorId,
    staticsMode?: StaticsModeId,
    structuralMode?: StructuralLabModeId,
    geotechMode?: GeotechModeId,
    highwayMode?: HighwayModeId
  ) => void;
}

export const UniversityLessonView: React.FC<UniversityLessonViewProps> = ({
  lesson,
  langMode,
  onBackToFaculty,
  onOpenCalculator,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const [revealedExercises, setRevealedExercises] = useState<Record<string, boolean>>({});

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const toggleExercise = (id: string) => {
    setRevealedExercises((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToFaculty}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-600 cursor-pointer"
        >
          {isRtl ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          <span>{t('بازگشت به سرفصل‌های دانشکده', 'Back to Faculty Syllabus')}</span>
        </button>

        {lesson.recommendedCalcId && onOpenCalculator && (
          <button
            type="button"
            onClick={() =>
              onOpenCalculator(
                lesson.recommendedCalcId!,
                lesson.recommendedStaticsMode,
                lesson.recommendedStructuralMode,
                lesson.recommendedGeotechMode,
                lesson.recommendedHighwayMode
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>
              {lesson.recommendedCalcId === 'frame_2d'
                ? uiLang === 'fa' ? 'اجرا در تحلیلگر قاب و خرپای دوبعدی' : 'Open 2D Frame & Truss FEM'
                : lesson.recommendedCalcId === 'structural_lab'
                ? uiLang === 'fa' ? 'اجرا در آزمایشگاه روش‌های تحلیل سازه' : 'Open Classical Structural Lab'
                : lesson.recommendedCalcId === 'geotech_lab'
                ? uiLang === 'fa' ? 'اجرا در آزمایشگاه مکانیک خاک و پی (ابزار ۱۹)' : 'Open Geotechnical Lab (Tool 19)'
                : lesson.recommendedCalcId === 'highway_lab'
                ? uiLang === 'fa' ? 'اجرا در آزمایشگاه راهسازی و ترافیک (ابزار ۲۰)' : 'Open Highway & Traffic Lab (Tool 20)'
                : lesson.recommendedCalcId === 'bending_stress'
                ? uiLang === 'fa' ? 'اجرا در ماشین‌حساب تنش خمشی دال/تیر (ابزار ۰۷)' : 'Open Beam/Slab Bending Calculator (Tool 07)'
                : lesson.recommendedCalcId === 'stress_transform'
                ? uiLang === 'fa' ? 'اجرا در ماشین‌حساب دایره مور (ابزار ۱۱)' : 'Open Mohr Circle Calculator (Tool 11)'
                : uiLang === 'fa' ? 'اجرا در آزمایشگاه ماشین‌حساب استاتیک' : 'Open Statics Calculator Lab'}
            </span>
          </button>
        )}
      </div>

      {/* 1. عنوان درس + 2. پیش‌نیازها + 3. اهداف یادگیری */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 font-mono-tabular font-bold text-teal-800 dark:text-teal-300">
              {lesson.code}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {t('درسنامه استاندارد دانشگاهی (۱۶ بخش)', 'Standard 16-Section University Lesson')}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {langMode === 'en' ? lesson.titleEn : lesson.titleFa}
          </h1>
          {langMode === 'bi' && (
            <div className="text-sm font-semibold text-teal-700 dark:text-teal-400" dir="ltr">
              {lesson.titleEn}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="rounded-xl bg-slate-50 dark:bg-[#0D161A] border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-amber-600" />
              <span>{t('۲. پیش‌نیازها', '2. Prerequisites')}</span>
            </div>
            <ul className="list-disc ps-5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              {(langMode === 'en' ? lesson.prerequisitesEn : lesson.prerequisitesFa).map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#0D161A] border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <ListChecks className="w-3.5 h-3.5 text-teal-600" />
              <span>{t('۳. اهداف یادگیری', '3. Learning Objectives')}</span>
            </div>
            <ul className="list-disc ps-5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              {(langMode === 'en' ? lesson.learningObjectivesEn : lesson.learningObjectivesFa).map((o, i) => (
                <li key={i}>{o}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. مقدمه و کاربرد مهندسی + 5. آموزش مفهومی + 6. تعاریف */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            <span>{t('۴. مقدمه و کاربرد مهندسی', '4. Introduction & Engineering Application')}</span>
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {langMode === 'en' ? lesson.introductionEn : lesson.introductionFa}
          </p>
        </div>

        <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t('۵. آموزش مفهومی', '5. Conceptual Explanation')}
          </h2>
          <div className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {(langMode === 'en' ? lesson.conceptualExplanationEn : lesson.conceptualExplanationFa).map((para, i) => (
              <p key={i}><RichMathText text={para} /></p>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t('۶. تعاریف و اصطلاحات کلیدی', '6. Key Definitions & Terminology')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {lesson.definitions.map((d, i) => (
              <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] p-3.5 space-y-1">
                <div className="text-xs font-bold text-teal-800 dark:text-teal-300">
                  <RichMathText text={langMode === 'en' ? d.termEn : d.termFa} />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <RichMathText text={langMode === 'en' ? d.defEn : d.defFa} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. فرمول‌ها و تعریف نمادها + 8. واحدهای اندازه‌گیری */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sigma className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            <span>{t('۷. فرمول‌ها و تعریف نمادها', '7. Governing Formulas & Symbol Definitions')}</span>
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {lesson.formulas.map((f, i) => (
              <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] p-4 space-y-2">
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  <RichMathText text={langMode === 'en' ? f.nameEn : f.nameFa} />
                </div>
                <div dir="ltr" className="bg-white dark:bg-[#111D22] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2 flex justify-center overflow-x-auto text-teal-800 dark:text-teal-300">
                  <TextbookMath expr={f.latex} displayMode size="sm" />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  <RichMathText text={langMode === 'en' ? f.symbolsEn : f.symbolsFa} />
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t('۸. واحدهای اندازه‌گیری (SI)', '8. Consistent Engineering Units (SI)')}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="text-start py-2 pe-3">{uiLang === 'fa' ? 'کمیت' : 'Quantity'}</th>
                  <th className="text-start py-2 px-3">{uiLang === 'fa' ? 'واحد SI' : 'SI Unit'}</th>
                  <th className="text-start py-2 ps-3">{uiLang === 'fa' ? 'توضیح تبدیل' : 'Notes'}</th>
                </tr>
              </thead>
              <tbody>
                {lesson.units.map((u, i) => (
                  <tr key={i} className="border-b border-slate-100 dark:border-slate-800/60">
                    <td className="py-2 pe-3 font-semibold text-slate-800 dark:text-slate-200">{langMode === 'en' ? u.quantityEn : u.quantityFa}</td>
                    <td dir="ltr" className="py-2 px-3 font-mono-tabular text-teal-700 dark:text-teal-400 font-bold">{u.siUnit}</td>
                    <td className="py-2 ps-3 text-slate-600 dark:text-slate-300">{langMode === 'en' ? u.noteEn : u.noteFa}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 9. مثال حل‌شده مرحله‌به‌مرحله + 10. شکل و نمودار آموزشی */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{t('۹. مثال حل‌شده مرحله‌به‌مرحله', '9. Step-by-Step Worked Example')}</span>
          </h2>
          <div className="text-sm font-bold text-teal-800 dark:text-teal-300">
            {langMode === 'en' ? lesson.workedExample.titleEn : lesson.workedExample.titleFa}
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#0D161A] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <RichMathText text={langMode === 'en' ? lesson.workedExample.givenEn : lesson.workedExample.givenFa} />
          </p>
          <div className="space-y-2.5">
            {lesson.workedExample.steps.map((st, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0D161A] p-3 space-y-1.5">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <RichMathText text={langMode === 'en' ? st.en : st.fa} />
                </div>
                {st.latex && (
                  <div dir="ltr" className="bg-white dark:bg-[#111D22] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2 flex justify-center overflow-x-auto text-teal-800 dark:text-teal-300">
                    <TextbookMath expr={st.latex} displayMode size="sm" />
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            <RichMathText text={langMode === 'en' ? lesson.workedExample.answerEn : lesson.workedExample.answerFa} />
          </div>
        </div>

        <div className="xl:col-span-5 space-y-2.5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t('۱۰. شکل و نمودار آموزشی', '10. Educational Engineering Diagram')}
          </h2>
          {lesson.diagramType.startsWith('struct_') ? (
            <StructuralDiagram type={lesson.diagramType} lang={uiLang} />
          ) : lesson.diagramType.startsWith('geo_') ? (
            <GeotechDiagram type={lesson.diagramType} lang={uiLang} />
          ) : lesson.diagramType.startsWith('hwy_') ? (
            <HighwayDiagram type={lesson.diagramType} lang={uiLang} />
          ) : (
            <StaticsLessonDiagram type={lesson.diagramType} lang={uiLang} />
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            <RichMathText text={langMode === 'en' ? lesson.diagramCaptionEn : lesson.diagramCaptionFa} />
          </p>
        </div>
      </section>

      {/* 11. اشتباهات رایج + 12. نکات کاربردی */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#111D22] border border-rose-200 dark:border-rose-900/50 rounded-2xl p-5 space-y-2.5">
          <h2 className="text-sm sm:text-base font-bold text-rose-800 dark:text-rose-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{t('۱۱. اشتباهات رایج', '11. Common Mistakes')}</span>
          </h2>
          <ul className="list-disc ps-5 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            {(langMode === 'en' ? lesson.commonMistakesEn : lesson.commonMistakesFa).map((m, i) => (
              <li key={i}><RichMathText text={m} /></li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-[#111D22] border border-amber-200 dark:border-amber-900/50 rounded-2xl p-5 space-y-2.5">
          <h2 className="text-sm sm:text-base font-bold text-amber-800 dark:text-amber-300 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 shrink-0" />
            <span>{t('۱۲. نکات کاربردی و محدودیت‌ها', '12. Practical Engineering Notes')}</span>
          </h2>
          <ul className="list-disc ps-5 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            {(langMode === 'en' ? lesson.practicalNotesEn : lesson.practicalNotesFa).map((n, i) => (
              <li key={i}><RichMathText text={n} /></li>
            ))}
          </ul>
        </div>
      </section>

      {/* 13. تمرین‌های آموزشی + 14. پاسخ تشریحی */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-sky-600" />
          <span>{t('۱۳ و ۱۴. تمرین‌های آموزشی و پاسخ تشریحی', '13 & 14. Practice Exercises & Worked Solutions')}</span>
        </h2>
        <div className="space-y-3">
          {lesson.exercises.map((ex, idx) => {
            const shown = !!revealedExercises[ex.id];
            return (
              <div key={ex.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed flex-1">
                    <span className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400 me-2">
                      #{idx + 1}
                    </span>
                    <RichMathText text={langMode === 'en' ? ex.questionEn : ex.questionFa} />
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleExercise(ex.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-600 cursor-pointer shrink-0"
                  >
                    {shown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{shown ? (uiLang === 'fa' ? 'پنهان کردن پاسخ' : 'Hide Solution') : (uiLang === 'fa' ? 'نمایش پاسخ تشریحی' : 'Show Solution')}</span>
                  </button>
                </div>

                {shown && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                    <p className="text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 leading-relaxed">
                      <RichMathText text={langMode === 'en' ? ex.solutionEn : ex.solutionFa} />
                    </p>
                    {ex.solutionLatex && (
                      <div dir="ltr" className="bg-white dark:bg-[#111D22] border border-emerald-200/80 dark:border-emerald-900/60 rounded-lg px-3 py-2 flex justify-center overflow-x-auto text-emerald-800 dark:text-emerald-300">
                        <TextbookMath expr={ex.solutionLatex} displayMode size="sm" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 15. خلاصه درس + 16. منابع معتبر */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t('۱۵. خلاصه درس', '15. Lesson Summary')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <RichMathText text={langMode === 'en' ? lesson.summaryEn : lesson.summaryFa} />
          </p>
        </div>
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {t('۱۶. منابع معتبر دانشگاهی', '16. Academic References')}
          </h2>
          <ul className="list-disc ps-5 space-y-1 text-xs text-slate-600 dark:text-slate-400" dir="ltr">
            {lesson.references.map((ref, i) => (
              <li key={i}>{ref}</li>
            ))}
          </ul>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
            {uiLang === 'fa'
              ? 'تذکر آموزشی: مطالب این درسنامه صرفاً جهت یادگیری مفاهیم مهندسی است و در پروژه‌های اجرایی رعایت آیین‌نامه‌های معتبر و تأیید مهندس مسئول الزامی است.'
              : 'Educational notice: Concepts and examples are for academic study; real structural designs require qualified engineering verification under applicable codes.'}
          </p>
        </div>
      </section>
    </div>
  );
};
