import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Bookmark,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  HardHat,
  HelpCircle,
  ImageOff,
  Lightbulb,
  ListChecks,
  Maximize2,
  Menu,
  Sigma,
  X,
  XCircle,
} from 'lucide-react';
import { HighwayVisualStudio, type VisualStudioTabId } from './HighwayVisualStudio';
import type { LangMode } from './ChapterSandbox';
import type { LessonVisualFigure, StandardUniversityLesson } from '../data/university_lessons_types';
import { TextbookMath, RichMathText } from './TextbookMath';
import { FAC02_BIBLIOGRAPHY } from '../data/fac02_core_curriculum';
import { FAC03_BIBLIOGRAPHY } from '../data/fac03_core_curriculum';
import { FAC04_BIBLIOGRAPHY } from '../data/fac04_core_curriculum';
import {
  readCompletedLessonIds,
  readLessonBookmarks,
  readLessonNotes,
  saveLessonNote,
  toggleLessonBookmark,
  toggleLessonCompleted,
  writeLastStudiedLesson,
  type FacultyCurriculumNode,
} from '../lib/study_progress';
import { StaticsLessonDiagram } from './StaticsLessonDiagram';
import { StructuralDiagram } from './StructuralDiagram';
import { StructuralIntroSandbox } from './StructuralIntroSandbox';
import { DeterminateStructuresLab } from './DeterminateStructuresLab';
import { IndeterminateStructuresLab } from './IndeterminateStructuresLab';
import { EnergyMethodsLab } from './EnergyMethodsLab';
import { MatrixStiffnessLab } from './MatrixStiffnessLab';
import { MovingLoadSpecialLab } from './MovingLoadSpecialLab';
import { StabilityNonlinearLab } from './StabilityNonlinearLab';
import { DynamicsSeismicLab } from './DynamicsSeismicLab';
import { FemSoftwareLab } from './FemSoftwareLab';
import { BeforeYouStartDiagnostics, InteractiveStepTutor } from './InteractiveStepTutor';
import { GeotechDiagram } from './GeotechDiagram';
import { HighwayDiagram } from './HighwayDiagram';
import { ConcreteDiagram } from './ConcreteDiagram';
import { SteelDiagram } from './SteelDiagram';
import { SeismicDiagram } from './SeismicDiagram';
import { WaterEnvDiagram } from './WaterEnvDiagram';
import { SurveyingDiagram } from './SurveyingDiagram';
import { ConstructionDiagram } from './ConstructionDiagram';
import { SpecialStructuresDiagram } from './SpecialStructuresDiagram';
import type { CalculatorId } from './EngineeringCalculatorsView';
import type { StaticsModeId } from '../lib/statics_calculator';
import type { StructuralLabModeId } from '../lib/structural_analysis_calculator';
import type { GeotechModeId } from '../lib/geotech_calculator';
import type { HighwayModeId } from '../lib/highway_calculator';
import type { ConcreteModeId } from '../lib/concrete_calculator';
import type { SteelModeId } from '../lib/steel_calculator';
import type { SeismicModeId } from '../lib/seismic_calculator';
import type { WaterEnvModeId } from '../lib/water_env_calculator';
import type { SurveyingModeId } from '../lib/surveying_calculator';
import type { ConstructionModeId } from '../lib/construction_calculator';
import type { SpecialStructuresModeId } from '../lib/special_structures_calculator';

interface UniversityLessonViewProps {
  lesson: StandardUniversityLesson;
  langMode: LangMode;
  onBackToFaculty: () => void;
  facultyTitleFa?: string;
  facultyTitleEn?: string;
  curriculumPositionLabel?: string;
  prevNode?: FacultyCurriculumNode | null;
  nextNode?: FacultyCurriculumNode | null;
  onNavigateNode?: (node: FacultyCurriculumNode) => void;
  onOpenMobileOutline?: () => void;
  onOpenCalculator?: (
    calcId: CalculatorId,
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
  ) => void;
}

export const UniversityLessonView: React.FC<UniversityLessonViewProps> = ({
  lesson,
  langMode,
  onBackToFaculty,
  facultyTitleFa,
  facultyTitleEn,
  curriculumPositionLabel,
  prevNode = null,
  nextNode = null,
  onNavigateNode,
  onOpenMobileOutline,
  onOpenCalculator,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const [revealedExercises, setRevealedExercises] = useState<Record<string, boolean>>({});
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [noteOpen, setNoteOpen] = useState<boolean>(false);
  const [noteDraft, setNoteDraft] = useState<string>('');
  const [noteSavedToast, setNoteSavedToast] = useState<boolean>(false);
  const [readyAnswers, setReadyAnswers] = useState<Record<string, number>>({});
  const [readyChecked, setReadyChecked] = useState<boolean>(false);
  const [tieredQuizAnswers, setTieredQuizAnswers] = useState<Record<string, number>>({});
  const [tieredQuizChecked, setTieredQuizChecked] = useState<Record<string, boolean>>({});
  const defaultVisualTab: VisualStudioTabId | null =
    lesson.subtopicId === 'f4_machinery' || lesson.subtopicId === 'f4_earthwork' || lesson.subtopicId === 'f4_maintenance'
      ? 'machinery'
      : lesson.subtopicId === 'f4_flex_pave' || lesson.subtopicId === 'f4_rigid_pave' || lesson.subtopicId === 'f4_pave_eval'
      ? 'layers'
      : lesson.subtopicId === 'f4_materials' || lesson.subtopicId === 'f4_mix_lab'
      ? 'materials'
      : lesson.subtopicId === 'f4_software_bim' || lesson.subtopicId === 'f4_capstone_labs'
      ? 'stage12_capstone'
      : null;
  const [showVisualStudio, setShowVisualStudio] = useState<boolean>(defaultVisualTab !== null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightboxFigure, setLightboxFigure] = useState<LessonVisualFigure | null>(null);

  useEffect(() => {
    writeLastStudiedLesson(lesson.facultyId, lesson.subtopicId);
    setIsBookmarked(readLessonBookmarks().includes(lesson.subtopicId));
    setIsCompleted(readCompletedLessonIds().includes(lesson.subtopicId));
    const notesMap = readLessonNotes();
    setNoteDraft(notesMap[lesson.subtopicId] || '');
    setNoteOpen(false);
    setLightboxFigure(null);
    setShowVisualStudio(defaultVisualTab !== null);
    setRevealedExercises({});
    setReadyAnswers({});
    setReadyChecked(false);
    setTieredQuizAnswers({});
    setTieredQuizChecked({});
    setFailedImages({});
  }, [lesson.facultyId, lesson.subtopicId, defaultVisualTab]);

  useEffect(() => {
    if (!lightboxFigure || typeof window === 'undefined') return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setLightboxFigure(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxFigure]);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const toggleExercise = (id: string) => {
    setRevealedExercises((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleBookmark = () => {
    const next = toggleLessonBookmark(lesson.subtopicId);
    setIsBookmarked(next.includes(lesson.subtopicId));
  };

  const handleToggleCompleted = () => {
    const next = toggleLessonCompleted(lesson.subtopicId);
    setIsCompleted(next.includes(lesson.subtopicId));
  };

  const handleSaveNote = () => {
    saveLessonNote(lesson.subtopicId, noteDraft);
    setNoteSavedToast(true);
    if (typeof window !== 'undefined') {
      window.setTimeout(() => setNoteSavedToast(false), 1800);
    }
  };

  const ext = lesson.academicExt;
  const allBibliographies = [...FAC02_BIBLIOGRAPHY, ...FAC03_BIBLIOGRAPHY, ...FAC04_BIBLIOGRAPHY];
  const resolvedBibliography = ext?.bibliographyIds
    ? allBibliographies.filter((b) => ext.bibliographyIds!.includes(b.id))
    : [];
  const rubricTotal = ext?.qualityRubric
    ? ext.qualityRubric.depth25 +
      ext.qualityRubric.fromZero20 +
      ext.qualityRubric.examples15 +
      ext.qualityRubric.practical15 +
      ext.qualityRubric.refs10 +
      ext.qualityRubric.practice10 +
      ext.qualityRubric.ux5
    : null;

  return (
    <div className="space-y-5">
      {/* Unified Breadcrumb + Lesson Quick Controls */}
      <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={onBackToFaculty}
              className="font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer truncate max-w-[260px]"
            >
              {langMode === 'en'
                ? facultyTitleEn || 'Faculty Syllabus'
                : facultyTitleFa || 'سرفصل‌های دانشکده'}
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-mono-tabular font-semibold text-slate-800 dark:text-slate-200">
              {lesson.code}
            </span>
            {curriculumPositionLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                  {curriculumPositionLabel}
                </span>
              </>
            )}
          </div>

          {onOpenMobileOutline && (
            <button
              type="button"
              onClick={onOpenMobileOutline}
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
            >
              <Menu className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              <span>{uiLang === 'fa' ? 'فهرست دروس' : 'Outline'}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToFaculty}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 dark:bg-[#0D161A] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-600 cursor-pointer"
            >
              {isRtl ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
              <span>{uiLang === 'fa' ? 'نمای کلی دانشکده' : 'Faculty Hub'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleCompleted}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                isCompleted
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white dark:bg-[#0D161A] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {isCompleted
                  ? uiLang === 'fa' ? 'تکمیل‌شده ✓' : 'Completed ✓'
                  : uiLang === 'fa' ? 'ثبت تکمیل درس' : 'Mark Complete'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleBookmark}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-400 text-amber-800 dark:text-amber-300'
                  : 'bg-white dark:bg-[#0D161A] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-600'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>
                {isBookmarked
                  ? uiLang === 'fa' ? 'نشان‌شده' : 'Saved'
                  : uiLang === 'fa' ? 'نشانک' : 'Save'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setNoteOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                noteOpen || noteDraft.trim().length > 0
                  ? 'bg-sky-50 dark:bg-sky-950/30 border-sky-400 text-sky-800 dark:text-sky-300'
                  : 'bg-white dark:bg-[#0D161A] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-600'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{uiLang === 'fa' ? 'یادداشت' : 'Note'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onNavigateNode && (prevNode || nextNode) && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!prevNode}
                  onClick={() => prevNode && onNavigateNode(prevNode)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D161A] text-slate-700 dark:text-slate-200 hover:border-teal-600 disabled:opacity-40 cursor-pointer disabled:cursor-default"
                >
                  {isRtl ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                  <span>{uiLang === 'fa' ? 'قبلی' : 'Prev'}</span>
                </button>
                <button
                  type="button"
                  disabled={!nextNode}
                  onClick={() => nextNode && onNavigateNode(nextNode)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white disabled:opacity-40 cursor-pointer disabled:cursor-default"
                >
                  <span>{uiLang === 'fa' ? 'بعدی' : 'Next'}</span>
                  {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}

        {lesson.recommendedCalcId && onOpenCalculator && (
          <button
            type="button"
            onClick={() =>
              onOpenCalculator(
                lesson.recommendedCalcId!,
                lesson.recommendedStaticsMode,
                lesson.recommendedStructuralMode,
                lesson.recommendedGeotechMode,
                lesson.recommendedHighwayMode,
                lesson.recommendedConcreteMode,
                lesson.recommendedSteelMode,
                lesson.recommendedSeismicMode,
                lesson.recommendedWaterMode,
                lesson.recommendedSurveyingMode,
                lesson.recommendedConstructionMode,
                lesson.recommendedSpecialMode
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
                : lesson.recommendedCalcId === 'concrete_lab'
                ? uiLang === 'fa' ? 'اجرا در آزمایشگاه بتن و بتن‌آرمه (ابزار ۲۱)' : 'Open Concrete & RC Lab (Tool 21)'
                : lesson.recommendedCalcId === 'steel_lab'
                ? uiLang === 'fa' ? 'اجرا در آزمایشگاه مهندسی فولاد (ابزار ۲۲)' : 'Open Steel Design Lab (Tool 22)'
                : lesson.recommendedCalcId === 'seismic_lab'
                ? uiLang === 'fa' ? 'اجرا در آزمایشگاه زلزله و دینامیک سازه (ابزار ۲۳)' : 'Open Seismic & Dynamics Lab (Tool 23)'
                : lesson.recommendedCalcId === 'water_env_lab'
                ? uiLang === 'fa' ? 'اجرا در آزمایشگاه مهندسی آب و محیط زیست (ابزار ۲۴)' : 'Open Water & Environmental Lab (Tool 24)'
                : lesson.recommendedCalcId === 'surveying_lab'
                ? uiLang === 'fa' ? 'اجرا در آزمایشگاه نقشه‌برداری و ژئوماتیک (ابزار ۲۵)' : 'Open Surveying & Geomatics Lab (Tool 25)'
                : lesson.recommendedCalcId === 'construction_lab'
                ? uiLang === 'fa' ? 'اجرا در آزمایشگاه مدیریت ساخت و اجرا (ابزار ۲۶)' : 'Open Construction Management Lab (Tool 26)'
                : lesson.recommendedCalcId === 'special_structures_lab'
                ? uiLang === 'fa' ? 'اجرا در آزمایشگاه سازه‌های خاص و نوین (ابزار ۲۷)' : 'Open Special & Advanced Structures Lab (Tool 27)'
                : lesson.recommendedCalcId === 'bending_stress'
                ? uiLang === 'fa' ? 'اجرا در ماشین‌حساب تنش خمشی دال/تیر (ابزار ۰۷)' : 'Open Beam/Slab Bending Calculator (Tool 07)'
                : lesson.recommendedCalcId === 'stress_transform'
                ? uiLang === 'fa' ? 'اجرا در ماشین‌حساب دایره مور (ابزار ۱۱)' : 'Open Mohr Circle Calculator (Tool 11)'
                : uiLang === 'fa' ? 'اجرا در آزمایشگاه ماشین‌حساب استاتیک' : 'Open Statics Calculator Lab'}
            </span>
          </button>
        )}
        </div>
        </div>
      </div>

      {/* Personal Lesson Note Drawer (All 11 Faculties) */}
      {noteOpen && (
        <section className="bg-white dark:bg-[#111D22] border border-sky-200 dark:border-sky-900/60 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>{t('یادداشت شخصی برای این درس (ذخیره در مرورگر)', 'Personal Lesson Note (Saved Locally)')}</span>
            </span>
            {noteSavedToast && (
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                {uiLang === 'fa' ? 'ذخیره شد ✓' : 'Saved ✓'}
              </span>
            )}
          </div>
          <textarea
            rows={3}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder={
              uiLang === 'fa'
                ? 'نکات کلیدی، فرمول‌ها یا یادآوری‌های پروژه خود را اینجا بنویسید...'
                : 'Write key takeaways, formula notes, or design reminders here...'
            }
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] p-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleSaveNote}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer"
            >
              {uiLang === 'fa' ? 'ذخیره یادداشت' : 'Save Note'}
            </button>
          </div>
        </section>
      )}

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
            {ext && (
              <>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                  <CalendarCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  <span>{uiLang === 'fa' ? 'بازبینی علمی:' : 'Reviewed:'}</span>
                  <span dir="ltr" className="font-mono-tabular font-semibold">{ext.lastReviewedDate}</span>
                </span>
              </>
            )}
            {rubricTotal !== null && (
              <>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-emerald-700 dark:text-emerald-400">
                  <Award className="w-3.5 h-3.5" />
                  <span>{rubricTotal}/100</span>
                </span>
              </>
            )}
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

        {ext && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <RichMathText text={langMode === 'en' ? ext.standardDisclaimerEn : ext.standardDisclaimerFa} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="rounded-xl bg-slate-50 dark:bg-[#0D161A] border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-amber-600" />
              <span>{t('۲. پیش‌نیازها', '2. Prerequisites')}</span>
            </div>
            <ul className="list-disc ps-5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              {(langMode === 'en' ? lesson.prerequisitesEn : lesson.prerequisitesFa).map((p, i) => (
                <li key={i}><RichMathText text={p} /></li>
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
                <li key={i}><RichMathText text={o} /></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* قبل از شروع این فصل چه چیزهایی باید بدانم؟ (تشخیص و آموزش جبرانی بدون سرزنش) */}
      {ext?.beforeYouStartPrereqs && ext.beforeYouStartPrereqs.length > 0 && (
        <BeforeYouStartDiagnostics items={ext.beforeYouStartPrereqs} langMode={langMode} />
      )}

      {/* 11-Point Beginner Onboarding Section (when academicExt.beginnerOrientation exists) */}
      {ext?.beginnerOrientation && (
        <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>{t('۰. راهنمای ۱۱موردی ورود از صفر به این درس', '0. 11-Point Zero-Prerequisite Course Guide')}</span>
            </h2>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {uiLang === 'fa' ? 'ویژه دانشجوی مبتدی و مرور پایه' : 'Beginner Friendly Guide'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] p-3.5 space-y-1">
              <div className="font-bold text-teal-800 dark:text-teal-300">
                {uiLang === 'fa' ? 'چرایی و موضوع درس' : 'What & Why'}
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText text={langMode === 'en' ? ext.beginnerOrientation.whatAndWhyEn : ext.beginnerOrientation.whatAndWhyFa} />
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] p-3.5 space-y-1">
              <div className="font-bold text-teal-800 dark:text-teal-300">
                {uiLang === 'fa' ? 'نقش مهندس در این گام' : 'Engineer Role'}
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText text={langMode === 'en' ? ext.beginnerOrientation.whatEngineerDoesEn : ext.beginnerOrientation.whatEngineerDoesFa} />
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] p-3.5 space-y-1">
              <div className="font-bold text-teal-800 dark:text-teal-300">
                {uiLang === 'fa' ? 'مسئله انسانی حل‌شده' : 'Human Problem Solved'}
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText text={langMode === 'en' ? ext.beginnerOrientation.humanProblemSolvedEn : ext.beginnerOrientation.humanProblemSolvedFa} />
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/15 p-3.5 space-y-1.5">
              <div className="font-bold text-amber-900 dark:text-amber-300">
                {uiLang === 'fa' ? 'مثال‌های ملموس روزمره' : 'Everyday Physical Examples'}
              </div>
              <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
                {(langMode === 'en' ? ext.beginnerOrientation.everydayExamplesEn : ext.beginnerOrientation.everydayExamplesFa).map((ex, i) => (
                  <li key={i}><RichMathText text={ex} /></li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] p-3.5 space-y-1.5">
              <div className="font-bold text-slate-900 dark:text-white">
                {uiLang === 'fa' ? 'نرم‌افزارها و نقشه مطالعه درس' : 'Tools & Lesson Roadmap'}
              </div>
              <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
                {(langMode === 'en' ? ext.beginnerOrientation.toolsAndSoftwareEn : ext.beginnerOrientation.toolsAndSoftwareFa).map((tItem, i) => (
                  <li key={`t-${i}`}><RichMathText text={tItem} /></li>
                ))}
                {(langMode === 'en' ? ext.beginnerOrientation.lessonRoadmapEn : ext.beginnerOrientation.lessonRoadmapFa).map((rItem, i) => (
                  <li key={`r-${i}`}><RichMathText text={rItem} /></li>
                ))}
              </ul>
            </div>
          </div>

          {ext.beginnerOrientation.readinessQuestions.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {t('سنجش سریع آمادگی پیش از مطالعه عمیق', 'Quick Readiness Check')}
                </span>
                <button
                  type="button"
                  onClick={() => setReadyChecked((p) => !p)}
                  className="px-3 py-1 rounded-lg text-[11px] font-semibold bg-teal-700 text-white cursor-pointer"
                >
                  {readyChecked
                    ? uiLang === 'fa' ? 'مخفی کردن پاسخ' : 'Hide Check'
                    : uiLang === 'fa' ? 'بررسی پاسخ' : 'Check Answer'}
                </button>
              </div>
              {ext.beginnerOrientation.readinessQuestions.map((rq) => (
                <div key={rq.id} className="space-y-2">
                  <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    <RichMathText text={langMode === 'en' ? rq.qEn : rq.qFa} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(langMode === 'en' ? rq.optionsEn : rq.optionsFa).map((opt, oIdx) => {
                      const chosen = readyAnswers[rq.id] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => setReadyAnswers((p) => ({ ...p, [rq.id]: oIdx }))}
                          className={`text-start px-3 py-1.5 rounded-lg border text-xs cursor-pointer flex items-center justify-between gap-2 ${
                            readyChecked && oIdx === rq.correctIndex
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                              : readyChecked && chosen && oIdx !== rq.correctIndex
                              ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
                              : chosen
                              ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <RichMathText text={opt} />
                          {readyChecked && oIdx === rq.correctIndex && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                          {readyChecked && chosen && oIdx !== rq.correctIndex && <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {readyChecked && (
                    <div className="text-[11px] text-emerald-800 dark:text-emerald-300">
                      <RichMathText text={langMode === 'en' ? rq.explanationEn : rq.explanationFa} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 4. مقدمه و کاربرد مهندسی + 5. آموزش مفهومی + 6. تعاریف */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        {lesson.visualFigures && lesson.visualFigures.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-2.5">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <span>{t('۴. مقدمه و کاربرد مهندسی', '4. Introduction & Engineering Application')}</span>
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText text={langMode === 'en' ? lesson.introductionEn : lesson.introductionFa} />
              </p>
            </div>
            {(() => {
              const primaryFig = lesson.visualFigures[0];
              const isBroken = !!failedImages[primaryFig.src];
              return (
                <figure className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D161A] overflow-hidden">
                  <div className="relative aspect-[4/3] w-full bg-slate-100 dark:bg-[#091216] overflow-hidden">
                    {!isBroken ? (
                      <button
                        type="button"
                        onClick={() => setLightboxFigure(primaryFig)}
                        aria-label={uiLang === 'fa' ? `بزرگ‌نمایی: ${primaryFig.titleFa}` : `Zoom: ${primaryFig.titleEn}`}
                        className="group relative block w-full h-full cursor-zoom-in focus:outline-none"
                      >
                        <img
                          src={primaryFig.src}
                          alt={langMode === 'en' ? primaryFig.titleEn : primaryFig.titleFa}
                          referrerPolicy="no-referrer"
                          loading="eager"
                          onError={() => setFailedImages((p) => ({ ...p, [primaryFig.src]: true }))}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <span className="absolute bottom-2.5 end-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900/75 text-white text-[11px] font-semibold backdrop-blur-xs">
                          <Maximize2 className="w-3 h-3" />
                          <span>{uiLang === 'fa' ? 'بزرگ‌نمایی' : 'Inspect'}</span>
                        </span>
                      </button>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center text-slate-500 dark:text-slate-400">
                        <ImageOff className="w-6 h-6 text-slate-400" />
                        <span className="text-xs font-semibold">
                          {langMode === 'en' ? primaryFig.titleEn : primaryFig.titleFa}
                        </span>
                      </div>
                    )}
                  </div>
                  <figcaption className="p-3 space-y-1 border-t border-slate-200/80 dark:border-slate-800">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      <RichMathText text={langMode === 'en' ? primaryFig.titleEn : primaryFig.titleFa} />
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      <RichMathText text={langMode === 'en' ? primaryFig.captionEn : primaryFig.captionFa} />
                    </p>
                  </figcaption>
                </figure>
              );
            })()}
          </div>
        ) : (
          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              <span>{t('۴. مقدمه و کاربرد مهندسی', '4. Introduction & Engineering Application')}</span>
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <RichMathText text={langMode === 'en' ? lesson.introductionEn : lesson.introductionFa} />
            </p>
          </div>
        )}

        <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t('۵. آموزش مفهومی (به زبان ساده پیش از فرمول)', '5. Plain-Language Conceptual Intuition')}
            </h2>
            {lesson.facultyId === 'fac04' && (
              <button
                type="button"
                onClick={() => setShowVisualStudio((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-teal-300 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 text-teal-800 dark:text-teal-300 hover:border-teal-600 cursor-pointer"
              >
                <HardHat className="w-3.5 h-3.5" />
                <span>
                  {showVisualStudio
                    ? uiLang === 'fa'
                      ? 'بستن کارگاه انیمیشن تعاملی'
                      : 'Hide Animated Lab'
                    : uiLang === 'fa'
                    ? 'باز کردن انیمیشن ماشین‌آلات، لایه‌ها و مصالح'
                    : 'Open Animated Machines, Layers & Materials'}
                </span>
              </button>
            )}
          </div>
          <div className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {(langMode === 'en' ? lesson.conceptualExplanationEn : lesson.conceptualExplanationFa).map((para, i) => (
              <p key={i}><RichMathText text={para} /></p>
            ))}
          </div>
          {lesson.facultyId === 'fac04' && showVisualStudio && (
            <div className="pt-3">
              <HighwayVisualStudio
                langMode={langMode}
                initialTab={defaultVisualTab ?? 'machinery'}
                compactMode
                onOpenCalculatorMode={
                  onOpenCalculator
                    ? (m) => onOpenCalculator('highway_lab', undefined, undefined, undefined, m)
                    : undefined
                }
              />
            </div>
          )}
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
            {lesson.formulas.map((f, i) => {
              const deep = ext?.formulaDetails?.find((fd) => fd.formulaIndex === i);
              return (
                <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] p-4 space-y-2.5">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    <RichMathText text={langMode === 'en' ? f.nameEn : f.nameFa} />
                  </div>
                  <div dir="ltr" className="bg-white dark:bg-[#111D22] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2 flex justify-center overflow-x-auto text-teal-800 dark:text-teal-300">
                    <TextbookMath expr={f.latex} displayMode size="sm" />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    <RichMathText text={langMode === 'en' ? f.symbolsEn : f.symbolsFa} />
                  </p>
                  {deep && (
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                      <div>
                        <strong className="text-teal-800 dark:text-teal-300">
                          {uiLang === 'fa' ? 'منطق و استخراج: ' : 'Derivation: '}
                        </strong>
                        <RichMathText text={langMode === 'en' ? deep.derivationEn : deep.derivationFa} />
                      </div>
                      <div>
                        <strong className="text-slate-800 dark:text-slate-200">
                          {uiLang === 'fa' ? 'فرضیات: ' : 'Assumptions: '}
                        </strong>
                        <RichMathText text={(langMode === 'en' ? deep.assumptionsEn : deep.assumptionsFa).join(' · ')} />
                      </div>
                      <div>
                        <strong className="text-amber-800 dark:text-amber-300">
                          {uiLang === 'fa' ? 'محدودیت: ' : 'Limits: '}
                        </strong>
                        <RichMathText text={(langMode === 'en' ? deep.limitationsEn : deep.limitationsFa).join(' · ')} />
                      </div>
                      <div dir="ltr" className="text-[10px] font-mono-tabular text-slate-500">
                        <RichMathText text={deep.standardBasis} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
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
                    <td className="py-2 pe-3 font-semibold text-slate-800 dark:text-slate-200">
                      <RichMathText text={langMode === 'en' ? u.quantityEn : u.quantityFa} />
                    </td>
                    <td dir="ltr" className="py-2 px-3 font-mono-tabular text-teal-700 dark:text-teal-400 font-bold">{u.siUnit}</td>
                    <td className="py-2 ps-3 text-slate-600 dark:text-slate-300">
                      <RichMathText text={langMode === 'en' ? u.noteEn : u.noteFa} />
                    </td>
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
            <RichMathText text={langMode === 'en' ? lesson.workedExample.titleEn : lesson.workedExample.titleFa} />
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
          ) : lesson.diagramType.startsWith('conc_') ? (
            <ConcreteDiagram type={lesson.diagramType} lang={uiLang} />
          ) : lesson.diagramType.startsWith('steel_') ? (
            <SteelDiagram type={lesson.diagramType} lang={uiLang} />
          ) : lesson.diagramType.startsWith('seis_') ? (
            <SeismicDiagram type={lesson.diagramType} lang={uiLang} />
          ) : lesson.diagramType.startsWith('water_') ? (
            <WaterEnvDiagram type={lesson.diagramType} lang={uiLang} />
          ) : lesson.diagramType.startsWith('surv_') ? (
            <SurveyingDiagram type={lesson.diagramType} lang={uiLang} />
          ) : lesson.diagramType.startsWith('const_') ? (
            <ConstructionDiagram type={lesson.diagramType} lang={uiLang} />
          ) : lesson.diagramType.startsWith('spec_') ? (
            <SpecialStructuresDiagram type={lesson.diagramType} lang={uiLang} />
          ) : (
            <StaticsLessonDiagram type={lesson.diagramType} lang={uiLang} />
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            <RichMathText text={langMode === 'en' ? lesson.diagramCaptionEn : lesson.diagramCaptionFa} />
          </p>
          {lesson.visualFigures && lesson.visualFigures.length > 1 && (
            <div className="grid grid-cols-1 gap-3 pt-2">
              {lesson.visualFigures.slice(1).map((fig) => {
                const isBroken = !!failedImages[fig.src];
                return (
                  <figure
                    key={fig.src}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D161A] overflow-hidden"
                  >
                    <div className="relative aspect-[4/3] w-full bg-slate-100 dark:bg-[#091216] overflow-hidden">
                      {!isBroken ? (
                        <button
                          type="button"
                          onClick={() => setLightboxFigure(fig)}
                          className="group relative block w-full h-full cursor-zoom-in focus:outline-none"
                        >
                          <img
                            src={fig.src}
                            alt={langMode === 'en' ? fig.titleEn : fig.titleFa}
                            referrerPolicy="no-referrer"
                            loading="eager"
                            onError={() => setFailedImages((p) => ({ ...p, [fig.src]: true }))}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </button>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <ImageOff className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    <figcaption className="p-2.5 text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5">
                      <div className="font-bold text-slate-900 dark:text-white">
                        <RichMathText text={langMode === 'en' ? fig.titleEn : fig.titleFa} />
                      </div>
                      <div>
                        <RichMathText text={langMode === 'en' ? fig.captionEn : fig.captionFa} />
                      </div>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          )}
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

      {/* Physical Interpretation (Block 14) & Method Comparison (Block 16) when provided */}
      {ext && (ext.physicalInterpretationFa || ext.methodComparisonFa) && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ext.physicalInterpretationFa && (
            <div className="bg-white dark:bg-[#111D22] border border-teal-200 dark:border-teal-900/50 rounded-2xl p-5 space-y-2">
              <h2 className="text-sm sm:text-base font-bold text-teal-800 dark:text-teal-300">
                {t('۱۴ب. تفسیر فیزیکی و رفتار سازه‌ای', '14B. Physical Meaning & Structural Behavior')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText text={langMode === 'en' ? ext.physicalInterpretationEn || ext.physicalInterpretationFa : ext.physicalInterpretationFa} />
              </p>
            </div>
          )}
          {ext.methodComparisonFa && (
            <div className="bg-white dark:bg-[#111D22] border border-sky-200 dark:border-sky-900/50 rounded-2xl p-5 space-y-2">
              <h2 className="text-sm sm:text-base font-bold text-sky-800 dark:text-sky-300">
                {t('۱۶ب. مقایسه روش‌ها و موارد کاربرد', '16B. Method Comparison & Applicability')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <RichMathText text={langMode === 'en' ? ext.methodComparisonEn || ext.methodComparisonFa : ext.methodComparisonFa} />
              </p>
            </div>
          )}
        </section>
      )}

      {/* Embedded Phase 3 / 4 / 5 Interactive Lab Sandboxes */}
      {ext?.interactiveSandboxType === 'support_dof_load' && (
        <StructuralIntroSandbox langMode={langMode} />
      )}
      {ext?.interactiveSandboxType === 'determinate_beams_trusses' && (
        <DeterminateStructuresLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'truss_2d' ||
            ext.interactiveSandboxDefaultTab === 'frame_arch'
              ? ext.interactiveSandboxDefaultTab
              : 'beam_nvm'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'indeterminate_classical' && (
        <IndeterminateStructuresLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'slope_deflection_sway' ||
            ext.interactiveSandboxDefaultTab === 'hardy_cross_table'
              ? ext.interactiveSandboxDefaultTab
              : 'force_method'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'energy_methods_lab' && (
        <EnergyMethodsLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'truss_unit_load_least_work' ||
            ext.interactiveSandboxDefaultTab === 'potential_energy_spring_beam'
              ? ext.interactiveSandboxDefaultTab
              : 'unit_load_beam_frame'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'matrix_stiffness_lab' && (
        <MatrixStiffnessLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'global_assembly_solve' ||
            ext.interactiveSandboxDefaultTab === 'conditioning_ill_diag'
              ? ext.interactiveSandboxDefaultTab
              : 'element_transform'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'moving_special_lab' && (
        <MovingLoadSpecialLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'truss_bridge_il' ||
            ext.interactiveSandboxDefaultTab === 'arch_cable_3d'
              ? ext.interactiveSandboxDefaultTab
              : 'moving_load_il'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'stability_nonlinear_lab' && (
        <StabilityNonlinearLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'p_delta_frame' ||
            ext.interactiveSandboxDefaultTab === 'nonlinear_pushover'
              ? ext.interactiveSandboxDefaultTab
              : 'buckling_euler'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'dynamics_seismic_lab' && (
        <DynamicsSeismicLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'mdof_modal_rayleigh' ||
            ext.interactiveSandboxDefaultTab === 'spectrum_newmark'
              ? ext.interactiveSandboxDefaultTab
              : 'sdof_freq_damping'
          }
        />
      )}
      {ext?.interactiveSandboxType === 'fem_software_lab' && (
        <FemSoftwareLab
          langMode={langMode}
          defaultTab={
            ext.interactiveSandboxDefaultTab === 'fem_beam_convergence' ||
            ext.interactiveSandboxDefaultTab === 'software_workflow_audit'
              ? ext.interactiveSandboxDefaultTab
              : 'fem_bar_shapes'
          }
        />
      )}

      {/* Tiered Worked Examples (Basic -> Intermediate -> Advanced) + Case Studies */}
      {ext && (ext.tieredExamples?.length || ext.caseStudies?.length) ? (
        <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          {ext.tieredExamples && ext.tieredExamples.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t('۹ب. مثال‌های حل‌شده سه‌سطحی (مقدماتی، متوسط، پیشرفته)', '9B. 3-Level Solved Examples (Basic, Intermediate, Advanced)')}
              </h2>
              <div className="space-y-4">
                {ext.tieredExamples.map((ex, idx) => (
                  <article
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D161A] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-teal-800 dark:text-teal-300">
                        <RichMathText text={langMode === 'en' ? ex.levelEn : ex.levelFa} />
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        <RichMathText text={langMode === 'en' ? ex.standardBasisEn : ex.standardBasisFa} />
                      </span>
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      <RichMathText text={langMode === 'en' ? ex.titleEn : ex.titleFa} />
                    </h3>
                    <p className="text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-lg p-3 leading-relaxed">
                      <RichMathText text={langMode === 'en' ? ex.givenEn : ex.givenFa} />
                    </p>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      <strong>{uiLang === 'fa' ? 'فرضیات: ' : 'Assumptions: '}</strong>
                      <RichMathText text={(langMode === 'en' ? ex.assumptionsEn : ex.assumptionsFa).join(' · ')} />
                    </div>
                    <div className="space-y-2">
                      {ex.steps.map((st, sIdx) => (
                        <div key={sIdx} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111D22] p-3 space-y-1.5">
                          <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                            <RichMathText text={langMode === 'en' ? st.en : st.fa} />
                          </div>
                          {st.latex && (
                            <div dir="ltr" className="overflow-x-auto flex justify-center text-teal-800 dark:text-teal-300">
                              <TextbookMath expr={st.latex} displayMode size="sm" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                      <RichMathText text={langMode === 'en' ? ex.answerEn : ex.answerFa} />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {ext.caseStudies && ext.caseStudies.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t('۱۰ب. مطالعه موردی مهندسی و درس‌آموخته‌ها', '10B. Engineering Case Study & Lessons Learned')}
              </h2>
              {ext.caseStudies.map((cs) => (
                <article
                  key={cs.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D161A] p-4 space-y-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      <RichMathText text={langMode === 'en' ? cs.titleEn : cs.titleFa} />
                    </h3>
                    <span className="font-mono-tabular text-[11px] text-amber-800 dark:text-amber-300 font-semibold">
                      {cs.isHypothetical
                        ? uiLang === 'fa' ? 'مطالعه آموزشی فرضی (شفاف)' : 'Hypothetical Educational Case'
                        : uiLang === 'fa' ? 'پروژه مستند' : 'Documented Project'}
                    </span>
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">
                    <RichMathText text={`${langMode === 'en' ? cs.contextEn : cs.contextFa} · ${cs.standardBasis}`} />
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong>{uiLang === 'fa' ? 'صورت مسئله: ' : 'Challenge: '}</strong>
                    <RichMathText text={langMode === 'en' ? cs.problemEn : cs.problemFa} />
                  </p>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong>{uiLang === 'fa' ? 'راه‌حل مهندسی: ' : 'Engineering Solution: '}</strong>
                    <RichMathText text={langMode === 'en' ? cs.solutionSummaryEn : cs.solutionSummaryFa} />
                  </p>
                  <ul className="list-disc ps-4 space-y-1 text-slate-700 dark:text-slate-300">
                    {(langMode === 'en' ? cs.lessonsLearnedEn : cs.lessonsLearnedFa).map((lItem, i) => (
                      <li key={i}><RichMathText text={lItem} /></li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {/* Interactive Step-by-Step Tutor (Solve-First vs Walkthrough + Misconception Feedback) */}
      {ext?.interactiveWalkthroughs && ext.interactiveWalkthroughs.length > 0 && (
        <InteractiveStepTutor problems={ext.interactiveWalkthroughs} langMode={langMode} />
      )}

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

        {/* 4-Tier Practice Bank & End-of-Chapter Quiz */}
        {ext?.tieredExercises && ext.tieredExercises.length > 0 && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t('بسته تمرینی ۴رده (مفهومی، عددی، ترکیبی، آزمون پایان فصل)', '4-Tier Practice Bank (Conceptual, Numerical, Combined, Quiz)')}
            </h3>
            <div className="space-y-3">
              {ext.tieredExercises.map((tex) => {
                const shown = !!revealedExercises[tex.id];
                const isQuiz = tex.category === 'quiz' && tex.optionsFa && tex.optionsFa.length > 0;
                const qChecked = !!tieredQuizChecked[tex.id];
                const selectedOpt = tieredQuizAnswers[tex.id];

                return (
                  <div key={tex.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1 flex-1">
                        <div className="text-[11px] font-bold text-teal-700 dark:text-teal-400">
                          {langMode === 'en' ? tex.categoryEn : tex.categoryFa}
                        </div>
                        <div className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
                          <RichMathText text={langMode === 'en' ? tex.questionEn : tex.questionFa} />
                        </div>
                      </div>

                      {!isQuiz ? (
                        <button
                          type="button"
                          onClick={() => toggleExercise(tex.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-600 cursor-pointer shrink-0"
                        >
                          {shown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{shown ? (uiLang === 'fa' ? 'پنهان کردن پاسخ' : 'Hide Solution') : (uiLang === 'fa' ? 'نمایش پاسخ تشریحی' : 'Show Solution')}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setTieredQuizChecked((p) => ({ ...p, [tex.id]: !p[tex.id] }))}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white cursor-pointer shrink-0"
                        >
                          {qChecked
                            ? uiLang === 'fa' ? 'پنهان کردن پاسخ' : 'Hide Check'
                            : uiLang === 'fa' ? 'بررسی گزینه' : 'Check Answer'}
                        </button>
                      )}
                    </div>

                    {isQuiz && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(langMode === 'en' ? tex.optionsEn || tex.optionsFa! : tex.optionsFa!).map((opt, oIdx) => {
                          const chosen = selectedOpt === oIdx;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => setTieredQuizAnswers((p) => ({ ...p, [tex.id]: oIdx }))}
                              className={`text-start px-3 py-2 rounded-lg border text-xs cursor-pointer flex items-center justify-between gap-2 ${
                                qChecked && oIdx === tex.correctIndex
                                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                                  : qChecked && chosen && oIdx !== tex.correctIndex
                                  ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
                                  : chosen
                                  ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <RichMathText text={opt} />
                              {qChecked && oIdx === tex.correctIndex && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                              {qChecked && chosen && oIdx !== tex.correctIndex && <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {((!isQuiz && shown) || (isQuiz && qChecked)) && (
                      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                        <p className="text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 leading-relaxed">
                          <RichMathText text={langMode === 'en' ? tex.solutionEn : tex.solutionFa} />
                        </p>
                        {tex.solutionLatex && (
                          <div dir="ltr" className="bg-white dark:bg-[#111D22] border border-emerald-200/80 dark:border-emerald-900/60 rounded-lg px-3 py-2 flex justify-center overflow-x-auto text-emerald-800 dark:text-emerald-300">
                            <TextbookMath expr={tex.solutionLatex} displayMode size="sm" />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 15. خلاصه درس + 16. منابع معتبر */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t('۱۵. خلاصه درس', '15. Lesson Summary')}
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.85]">
            <RichMathText text={langMode === 'en' ? lesson.summaryEn : lesson.summaryFa} />
          </p>
        </div>
        {ext?.glossaryAdditions && ext.glossaryAdditions.length > 0 && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {t('۲۱. واژه‌نامه دوزبانه تخصصی این فصل', '21. Bilingual Technical Glossary')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {ext.glossaryAdditions.map((g, gIdx) => (
                <div key={gIdx} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2 font-bold text-teal-800 dark:text-teal-300">
                    <span>{langMode === 'en' ? g.termEn : `${g.termFa} (${g.termEn})`}</span>
                    {g.symbol && (
                      <span dir="ltr" className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                        {g.symbol}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    <RichMathText text={langMode === 'en' ? g.noteEn : g.noteFa} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {t('۱۶. منابع معتبر دانشگاهی', '16. Academic References')}
          </h2>
          <ul className="list-disc ps-5 space-y-1 text-xs text-slate-600 dark:text-slate-400" dir="ltr">
            {lesson.references.map((ref, i) => (
              <li key={i}><RichMathText text={ref} /></li>
            ))}
          </ul>

          {resolvedBibliography.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2">
              {resolvedBibliography.map((bib) => (
                <div
                  key={bib.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D161A] p-3 text-[11px] space-y-1"
                >
                  <div className="font-bold text-slate-900 dark:text-white">{bib.title}</div>
                  <div className="text-slate-600 dark:text-slate-300">
                    {bib.authorsOrOrg} · {bib.publisher} ({bib.edition}, {bib.year})
                  </div>
                  <div className="flex items-center justify-between gap-2 text-slate-500 dark:text-slate-400">
                    <span dir="ltr" className="font-mono-tabular">{bib.isbnOrDoi}</span>
                    <a
                      href={bib.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400 font-semibold hover:underline"
                    >
                      <span>{uiLang === 'fa' ? 'لینک رسمی' : 'Portal'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
            {uiLang === 'fa'
              ? 'تذکر آموزشی: مطالب این درسنامه صرفاً جهت یادگیری مفاهیم مهندسی است و در پروژه‌های اجرایی رعایت آیین‌نامه‌های معتبر و تأیید مهندس مسئول الزامی است.'
              : 'Educational notice: Concepts and examples are for academic study; real structural designs require qualified engineering verification under applicable codes.'}
          </p>
        </div>
      </section>

      {/* Bottom Lesson Progression & Prev/Next Bar */}
      <nav
        aria-label={uiLang === 'fa' ? 'ناوبری پایان درس' : 'End of lesson navigation'}
        className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              {uiLang === 'fa' ? 'مطالعه این درس به پایان رسید' : 'End of Lesson'}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {uiLang === 'fa'
                ? 'وضعیت تکمیل را ثبت کنید و به درس بعدی یا قبلی دانشکده بروید.'
                : 'Mark this lesson complete and continue to the next or previous topic.'}
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleCompleted}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              isCompleted
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {isCompleted
                ? uiLang === 'fa' ? 'این درس تکمیل شد ✓' : 'Lesson Completed ✓'
                : uiLang === 'fa' ? 'ثبت تکمیل این درس' : 'Mark Lesson Completed'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {prevNode && onNavigateNode ? (
            <button
              type="button"
              onClick={() => onNavigateNode(prevNode)}
              className="text-start p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] hover:border-teal-600 transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                {isRtl ? <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" /> : <ChevronLeft className="w-5 h-5 text-slate-500 shrink-0" />}
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {uiLang === 'fa' ? 'درس قبلی' : 'Previous Lesson'} · <span className="font-mono-tabular">{prevNode.code}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {langMode === 'en' ? prevNode.titleEn : prevNode.titleFa}
                  </div>
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={onBackToFaculty}
              className="text-start p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0D161A] hover:border-teal-600 transition-colors flex items-center gap-3 cursor-pointer"
            >
              {isRtl ? <ChevronRight className="w-5 h-5 text-slate-500 shrink-0" /> : <ChevronLeft className="w-5 h-5 text-slate-500 shrink-0" />}
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'آغاز سرفصل' : 'Start of Faculty'}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {uiLang === 'fa' ? 'بازگشت به نمای کلی دانشکده' : 'Back to Faculty Overview'}
                </div>
              </div>
            </button>
          )}

          {nextNode && onNavigateNode ? (
            <button
              type="button"
              onClick={() => onNavigateNode(nextNode)}
              className="text-start p-4 rounded-xl border border-teal-700 bg-teal-700 hover:bg-teal-800 text-white transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-semibold text-teal-100">
                  {nextNode.kind === 'chapter'
                    ? uiLang === 'fa' ? 'ادامه مسیر: فصل بعدی مقاومت مصالح' : 'Next: Mechanics Chapter'
                    : uiLang === 'fa' ? 'درس بعدی' : 'Next Lesson'}{' '}
                  · <span className="font-mono-tabular">{nextNode.code}</span>
                </div>
                <div className="text-sm font-bold text-white truncate">
                  {langMode === 'en' ? nextNode.titleEn : nextNode.titleFa}
                </div>
              </div>
              {isRtl ? <ChevronLeft className="w-5 h-5 text-white shrink-0" /> : <ChevronRight className="w-5 h-5 text-white shrink-0" />}
            </button>
          ) : (
            <button
              type="button"
              onClick={onBackToFaculty}
              className="text-start p-4 rounded-xl border border-teal-700 bg-teal-700 hover:bg-teal-800 text-white transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11px] font-semibold text-teal-100">
                  {uiLang === 'fa' ? 'پایان سرفصل فعلی دانشکده' : 'End of Faculty Sequence'}
                </div>
                <div className="text-sm font-bold text-white truncate">
                  {uiLang === 'fa' ? 'بازگشت به سرفصل‌های دانشکده' : 'Return to Faculty Syllabus'}
                </div>
              </div>
              {isRtl ? <ChevronLeft className="w-5 h-5 text-white shrink-0" /> : <ChevronRight className="w-5 h-5 text-white shrink-0" />}
            </button>
          )}
        </div>
      </nav>

      {lightboxFigure && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={langMode === 'en' ? lightboxFigure.titleEn : lightboxFigure.titleFa}
          onClick={() => setLightboxFigure(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full rounded-2xl border border-slate-700 bg-[#0D161A] overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 text-white">
              <div className="text-sm font-bold truncate">
                <RichMathText text={langMode === 'en' ? lightboxFigure.titleEn : lightboxFigure.titleFa} />
              </div>
              <button
                type="button"
                onClick={() => setLightboxFigure(null)}
                aria-label={uiLang === 'fa' ? 'بستن تصویر' : 'Close image'}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>{uiLang === 'fa' ? 'بستن' : 'Close'}</span>
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[75vh]">
              <img
                src={lightboxFigure.src}
                alt={langMode === 'en' ? lightboxFigure.titleEn : lightboxFigure.titleFa}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
            <div className="px-4 py-3 text-xs text-slate-300 leading-relaxed border-t border-slate-800">
              <RichMathText text={langMode === 'en' ? lightboxFigure.captionEn : lightboxFigure.captionFa} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
