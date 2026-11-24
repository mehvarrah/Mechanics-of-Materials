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
  | 'hwy_culvert_subsurface'
  | 'hwy_earthwork_masshaul'
  | 'hwy_maintenance_pci'
  | 'hwy_construction_fleet'
  | 'hwy_transit_brt'
  | 'hwy_railway_track'
  | 'hwy_its_v2x'
  | 'hwy_transport_cba'
  | 'hwy_noise_emissions'
  | 'hwy_green_resilience'
  | 'hwy_bim_workflow'
  | 'hwy_capstone_cycle'
  | 'hwy_intersection_interchange'
  | 'hwy_signal_queue'
  | 'hwy_rigid_slab'
  | 'hwy_pavement_distress'
  | 'hwy_cbr_gradation'
  | 'hwy_marshall_volumetrics'
  | 'hwy_four_step_planning'
  | 'hwy_user_equilibrium'
  | 'hwy_safety_eb_clearzone'
  | 'hwy_roadside_workzone'
  | 'conc_mix_volumes'
  | 'conc_beam_flexure'
  | 'conc_shear_truss'
  | 'conc_column_pm'
  | 'conc_slab_two_way'
  | 'conc_footing_shear'
  | 'conc_anchorage_lap'
  | 'conc_prestress_tendon'
  | 'steel_stress_curve'
  | 'steel_tension_block'
  | 'steel_column_buckling'
  | 'steel_beam_ltb'
  | 'steel_plate_girder'
  | 'steel_bolted_conn'
  | 'steel_welded_conn'
  | 'steel_frame_bracing'
  | 'seis_fault_waves'
  | 'seis_sdof_resonance'
  | 'seis_mdof_modes'
  | 'seis_design_spectrum'
  | 'seis_ductility_pushover'
  | 'seis_torsion_plan'
  | 'seis_base_isolation'
  | 'seis_capacity_design'
  | 'water_pipe_egl'
  | 'water_open_channel'
  | 'water_hydraulic_jump'
  | 'water_treatment_basin'
  | 'water_do_sag'
  | 'surv_leveling_loop'
  | 'surv_traverse_compass'
  | 'surv_curve_layout'
  | 'surv_earthwork_prism'
  | 'surv_photogram_gnss'
  | 'const_cpm_network'
  | 'const_evm_scurve'
  | 'const_takeoff_frame'
  | 'const_fleet_cycle'
  | 'const_qc_hse_bell'
  | 'spec_bridge_hl93'
  | 'spec_tunnel_qsys'
  | 'spec_tall_wind'
  | 'spec_offshore_wave'
  | 'spec_shell_cable';

import type { HighwayModeId } from '../lib/highway_calculator';
import type { ConcreteModeId } from '../lib/concrete_calculator';
import type { SteelModeId } from '../lib/steel_calculator';
import type { SeismicModeId } from '../lib/seismic_calculator';
import type { WaterEnvModeId } from '../lib/water_env_calculator';
import type { SurveyingModeId } from '../lib/surveying_calculator';
import type { ConstructionModeId } from '../lib/construction_calculator';
import type { SpecialStructuresModeId } from '../lib/special_structures_calculator';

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

export interface AcademicBibliographyEntry {
  id: string;
  title: string;
  authorsOrOrg: string;
  publisher: string;
  year: string;
  edition: string;
  isbnOrDoi: string;
  language: 'EN' | 'FA' | 'EN/FA';
  level: 'Introductory' | 'Undergraduate' | 'Graduate / Code' | 'Reference Portal';
  topicsFa: string;
  topicsEn: string;
  sourceType: 'Textbook' | 'Design Code / Manual' | 'Official Agency Portal' | 'Open Courseware';
  accessType: 'Commercial Print/eBook' | 'Official Free / Open Access' | 'Subscription / Standards Body';
  officialUrl: string;
  verifiedDate: string;
}

export interface ReadinessCheckItem {
  id: string;
  qFa: string;
  qEn: string;
  optionsFa: string[];
  optionsEn: string[];
  correctIndex: number;
  explanationFa: string;
  explanationEn: string;
}

export interface BeginnerOrientation11 {
  whatAndWhyFa: string;
  whatAndWhyEn: string;
  whatEngineerDoesFa: string;
  whatEngineerDoesEn: string;
  humanProblemSolvedFa: string;
  humanProblemSolvedEn: string;
  realProjectAppsFa: string[];
  realProjectAppsEn: string[];
  everydayExamplesFa: string[];
  everydayExamplesEn: string[];
  foundationalTerms: LessonDefinitionItem[];
  mathPhysicsPrereqsFa: string[];
  mathPhysicsPrereqsEn: string[];
  civilBranchesConnectionFa: string;
  civilBranchesConnectionEn: string;
  toolsAndSoftwareFa: string[];
  toolsAndSoftwareEn: string[];
  lessonRoadmapFa: string[];
  lessonRoadmapEn: string[];
  readinessQuestions: ReadinessCheckItem[];
}

export interface FormulaDeepDetail {
  formulaIndex: number;
  derivationFa: string;
  derivationEn: string;
  assumptionsFa: string[];
  assumptionsEn: string[];
  limitationsFa: string[];
  limitationsEn: string[];
  standardBasis: string;
}

export interface LeveledWorkedExample {
  level: 'basic' | 'intermediate' | 'advanced';
  levelFa: string;
  levelEn: string;
  standardBasisFa: string;
  standardBasisEn: string;
  titleFa: string;
  titleEn: string;
  givenFa: string;
  givenEn: string;
  assumptionsFa: string[];
  assumptionsEn: string[];
  steps: LessonWorkedStep[];
  answerFa: string;
  answerEn: string;
}

export interface EngineeringCaseStudy {
  id: string;
  titleFa: string;
  titleEn: string;
  contextFa: string;
  contextEn: string;
  isHypothetical: boolean;
  standardBasis: string;
  problemFa: string;
  problemEn: string;
  solutionSummaryFa: string;
  solutionSummaryEn: string;
  lessonsLearnedFa: string[];
  lessonsLearnedEn: string[];
}

export interface TieredPracticeItem {
  id: string;
  category: 'conceptual' | 'numerical' | 'combined' | 'quiz';
  categoryFa: string;
  categoryEn: string;
  questionFa: string;
  questionEn: string;
  optionsFa?: string[];
  optionsEn?: string[];
  correctIndex?: number;
  solutionFa: string;
  solutionEn: string;
  solutionLatex?: string;
}

export interface AcademicModuleMetadata {
  lastReviewedDate: string;
  standardDisclaimerFa: string;
  standardDisclaimerEn: string;
  beginnerOrientation?: BeginnerOrientation11;
  formulaDetails?: FormulaDeepDetail[];
  tieredExamples?: LeveledWorkedExample[];
  caseStudies?: EngineeringCaseStudy[];
  tieredExercises?: TieredPracticeItem[];
  glossaryAdditions?: { termFa: string; termEn: string; symbol?: string; noteFa: string; noteEn: string }[];
  bibliographyIds?: string[];
  qualityRubric?: {
    depth25: number;
    fromZero20: number;
    examples15: number;
    practical15: number;
    refs10: number;
    practice10: number;
    ux5: number;
  };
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
  recommendedCalcId?: 'statics_lab' | 'structural_lab' | 'geotech_lab' | 'highway_lab' | 'concrete_lab' | 'steel_lab' | 'seismic_lab' | 'water_env_lab' | 'surveying_lab' | 'construction_lab' | 'special_structures_lab' | 'frame_2d' | 'stress_transform' | 'bending_stress';
  recommendedStaticsMode?: 'resultant' | 'moment_couple' | 'rigid_eq' | 'friction';
  recommendedStructuralMode?: 'slope_deflection' | 'moment_dist' | 'influence_line';
  recommendedGeotechMode?: 'phase_uscs' | 'effective_stress' | 'consolidation' | 'lateral_earth' | 'bearing_capacity';
  recommendedHighwayMode?: HighwayModeId;
  recommendedConcreteMode?: ConcreteModeId;
  recommendedSteelMode?: SteelModeId;
  recommendedSeismicMode?: SeismicModeId;
  recommendedWaterMode?: WaterEnvModeId;
  recommendedSurveyingMode?: SurveyingModeId;
  recommendedConstructionMode?: ConstructionModeId;
  recommendedSpecialMode?: SpecialStructuresModeId;
  // افزونه استاندارد عمیق دانشگاهی (برای مراحل توسعه تخصصی)
  academicExt?: AcademicModuleMetadata;
}
