/**
 * Standard 16-Section Academic Lesson Contract (Specification Section 5)
 * Used across Faculties 1–11 cleanly without duplicating UI renderers.
 */

export type LessonDiagramType =
  | 'statics_fbd_intro'
  | 'vector_parallelogram'
  | 'equilibrium_beam_fbd'
  | 'moment_varignon_couple'
  | 'truss_joint_section'
  | 'frame_two_force_member'
  | 'friction_incline_wedge'
  | 'struct_determinacy'
  | 'struct_force_method'
  | 'struct_disp_method'
  | 'struct_slope_deflection'
  | 'struct_moment_dist'
  | 'struct_influence_line'
  | 'struct_3d_space'
  | 'geo_phase_block'
  | 'geo_classification_chart'
  | 'geo_seepage_flownet'
  | 'geo_effective_stress'
  | 'geo_consolidation'
  | 'geo_lateral_pressure'
  | 'geo_bearing_failure'
  | 'geo_deep_piles'
  | 'hwy_functional_crosssection'
  | 'hwy_horizontal_curve'
  | 'hwy_vertical_sight'
  | 'hwy_pavement_layers'
  | 'hwy_traffic_greenshields'
  | 'hwy_drainage_ditch'
  | 'hwy_earthwork_masshaul'
  | 'hwy_maintenance_pci';

import type { HighwayModeId } from '../lib/highway_calculator';

export interface LessonDefinitionItem {
  termFa: string;
  termEn: string;
  defFa: string;
  defEn: string;
}

export interface LessonFormulaItem {
  nameFa: string;
  nameEn: string;
  latex: string;
  symbolsFa: string;
  symbolsEn: string;
}

export interface LessonUnitItem {
  quantityFa: string;
  quantityEn: string;
  siUnit: string;
  noteFa: string;
  noteEn: string;
}

export interface LessonWorkedStep {
  fa: string;
  en: string;
  latex?: string;
}

export interface LessonExerciseItem {
  id: string;
  questionFa: string;
  questionEn: string;
  solutionFa: string;
  solutionEn: string;
  solutionLatex?: string;
}

export interface StandardUniversityLesson {
  subtopicId: string;
  facultyId: string;
  code: string;
  // 1. عنوان درس
  titleFa: string;
  titleEn: string;
  // 2. پیش‌نیازها
  prerequisitesFa: string[];
  prerequisitesEn: string[];
  // 3. اهداف یادگیری
  learningObjectivesFa: string[];
  learningObjectivesEn: string[];
  // 4. مقدمه و کاربرد مهندسی
  introductionFa: string;
  introductionEn: string;
  // 5. آموزش مفهومی
  conceptualExplanationFa: string[];
  conceptualExplanationEn: string[];
  // 6. تعاریف و اصطلاحات
  definitions: LessonDefinitionItem[];
  // 7. فرمول‌ها و تعریف نمادها
  formulas: LessonFormulaItem[];
  // 8. واحدهای اندازه‌گیری
  units: LessonUnitItem[];
  // 9. مثال حل‌شده مرحله‌به‌مرحله
  workedExample: {
    titleFa: string;
    titleEn: string;
    givenFa: string;
    givenEn: string;
    steps: LessonWorkedStep[];
    answerFa: string;
    answerEn: string;
  };
  // 10. شکل و نمودار آموزشی
  diagramType: LessonDiagramType;
  diagramCaptionFa: string;
  diagramCaptionEn: string;
  // 11. اشتباهات رایج
  commonMistakesFa: string[];
  commonMistakesEn: string[];
  // 12. نکات کاربردی
  practicalNotesFa: string[];
  practicalNotesEn: string[];
  // 13 & 14. تمرین‌های آموزشی + پاسخ تشریحی
  exercises: LessonExerciseItem[];
  // 15. خلاصه درس
  summaryFa: string;
  summaryEn: string;
  // 16. منابع معتبر
  references: string[];
  // اتصال اختیاری به ماشین‌حساب کانونیکال
  recommendedCalcId?: 'statics_lab' | 'structural_lab' | 'geotech_lab' | 'highway_lab' | 'frame_2d' | 'stress_transform' | 'bending_stress';
  recommendedStaticsMode?: 'resultant' | 'moment_couple' | 'rigid_eq' | 'friction';
  recommendedStructuralMode?: 'slope_deflection' | 'moment_dist' | 'influence_line';
  recommendedGeotechMode?: 'phase_uscs' | 'effective_stress' | 'consolidation' | 'lateral_earth' | 'bearing_capacity';
  recommendedHighwayMode?: HighwayModeId;
}
