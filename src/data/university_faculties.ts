/**
 * Civil Engineering Digital University — 11-Faculty Structural Registry (Phase 1)
 *
 * Pure architectural catalog separating faculty/subtopic hierarchy from UI components.
 * Links existing MecMovies 4.1 modules, calculators, 3D labs, and appendices canonically
 * without duplicating any component or altering existing module IDs / routes.
 */

import type { CalculatorId } from '../components/EngineeringCalculatorsView';
import type { AnimationSceneId } from '../components/StructuralAnimationStudio';
import type { AssignmentTab } from '../components/NativeAssignmentsView';
import type { StaticsModeId } from '../lib/statics_calculator';
import type { StructuralLabModeId } from '../lib/structural_analysis_calculator';
import type { GeotechModeId } from '../lib/geotech_calculator';
import type { HighwayModeId } from '../lib/highway_calculator';

export type FacultyId =
  | 'fac01'
  | 'fac02'
  | 'fac03'
  | 'fac04'
  | 'fac05'
  | 'fac06'
  | 'fac07'
  | 'fac08'
  | 'fac09'
  | 'fac10'
  | 'fac11';

export type AppendixTabId =
  | 'deflections'
  | 'centroids'
  | 'inertia'
  | 'composite'
  | 'steel_shapes'
  | 'materials'
  | 'equations';

export type FacultyAssetTarget =
  | { kind: 'intro' }
  | { kind: 'chapter'; chapterId: string }
  | { kind: 'calculator'; calcId: CalculatorId; staticsMode?: StaticsModeId; structuralMode?: StructuralLabModeId; geotechMode?: GeotechModeId; highwayMode?: HighwayModeId }
  | { kind: 'advanced'; topicId: string }
  | { kind: 'appendix'; tab: AppendixTabId }
  | { kind: 'animation'; sceneId: AnimationSceneId }
  | { kind: 'assignments'; tab: AssignmentTab };

export interface FacultyAssetLink {
  id: string;
  labelFa: string;
  labelEn: string;
  badge: string;
  isPrimaryHome?: boolean;
  target: FacultyAssetTarget;
}

export interface FacultySubtopic {
  id: string;
  titleFa: string;
  titleEn: string;
  status: 'active' | 'shared_tool' | 'upcoming';
  targetPhase: number;
  linkedAssetId?: string;
  hasLesson?: boolean;
  lessonId?: string;
}

export type FacultyReadiness = 'active' | 'partial' | 'roadmap';

export interface UniversityFaculty {
  id: FacultyId;
  num: number;
  code: string;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
  accentColor: 'teal' | 'sky' | 'amber' | 'emerald' | 'violet' | 'cyan' | 'rose' | 'indigo' | 'slate';
  readiness: FacultyReadiness;
  targetPhase: number;
  subtopics: FacultySubtopic[];
  canonicalAssets: FacultyAssetLink[];
}

export const UNIVERSITY_FACULTIES: UniversityFaculty[] = [
  {
    id: 'fac01',
    num: 1,
    code: 'CE-100',
    titleFa: 'استاتیک و مقاومت مصالح',
    titleEn: 'Statics & Mechanics of Materials',
    summaryFa:
      'پایه علمی تحلیل تنش، کرنش، پیچش، خمش، برش، تغییرشکل تیرها، دایره مور و معیارهای شکست (شامل تمام ۱۶ فصل و ۱۶۴ ماژول MecMovies).',
    summaryEn:
      'Core foundation covering equilibrium, stress, strain, torsion, bending, shear, beam deflections, Mohr’s circle, and failure criteria (all 16 MecMovies chapters & 164 modules).',
    accentColor: 'teal',
    readiness: 'active',
    targetPhase: 2,
    subtopics: [
      { id: 'f1_statics_basics', titleFa: 'مبانی استاتیک', titleEn: 'Statics Fundamentals', status: 'active', targetPhase: 2, linkedAssetId: 'f1_calc_statics', hasLesson: true },
      { id: 'f1_vectors', titleFa: 'بردارها و تجزیه نیروها', titleEn: 'Vectors & Force Resolution', status: 'active', targetPhase: 2, linkedAssetId: 'f1_calc_statics', hasLesson: true },
      { id: 'f1_equilibrium', titleFa: 'تعادل ذرات و اجسام صلب', titleEn: 'Equilibrium of Particles & Rigid Bodies', status: 'active', targetPhase: 2, linkedAssetId: 'f1_calc_statics_eq', hasLesson: true },
      { id: 'f1_moments', titleFa: 'گشتاور و زوج نیرو', titleEn: 'Moments & Force Couples', status: 'active', targetPhase: 2, linkedAssetId: 'f1_calc_statics_mom', hasLesson: true },
      { id: 'f1_trusses', titleFa: 'خرپاها', titleEn: 'Trusses', status: 'active', targetPhase: 2, linkedAssetId: 'f1_frame2d', hasLesson: true },
      { id: 'f1_frames_machines', titleFa: 'قابها و ماشینها', titleEn: 'Frames & Machines', status: 'active', targetPhase: 2, linkedAssetId: 'f1_frame2d', hasLesson: true },
      { id: 'f1_friction', titleFa: 'اصطکاک', titleEn: 'Friction', status: 'active', targetPhase: 2, linkedAssetId: 'f1_calc_statics_fric', hasLesson: true },
      { id: 'f1_centroid', titleFa: 'مرکز سطح و مرکز جرم', titleEn: 'Centroid & Center of Mass', status: 'active', targetPhase: 2, linkedAssetId: 'f1_app_centroids' },
      { id: 'f1_inertia', titleFa: 'ممان اینرسی سطح', titleEn: 'Moment of Inertia of Area', status: 'active', targetPhase: 2, linkedAssetId: 'f1_calc_inertia' },
      { id: 'f1_stress_strain', titleFa: 'تنش و کرنش', titleEn: 'Stress & Strain', status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch01' },
      { id: 'f1_hooke', titleFa: 'قانون هوک', titleEn: "Hooke's Law & Material Properties", status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch03' },
      { id: 'f1_axial', titleFa: 'بارگذاری محوری', titleEn: 'Axial Loading & Deformation', status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch05' },
      { id: 'f1_torsion', titleFa: 'پیچش', titleEn: 'Torsion', status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch06' },
      { id: 'f1_bending', titleFa: 'خمش تیرها', titleEn: 'Beam Bending', status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch08' },
      { id: 'f1_vm', titleFa: 'نیروی برشی و لنگر خمشی', titleEn: 'Shear Force & Bending Moment', status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch07' },
      { id: 'f1_deflection', titleFa: 'تغییرشکل تیرها', titleEn: 'Beam Deflections', status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch10' },
      { id: 'f1_buckling', titleFa: 'کمانش ستونها', titleEn: 'Column Buckling', status: 'active', targetPhase: 2, linkedAssetId: 'f1_adv_buckling' },
      { id: 'f1_mohr', titleFa: 'دایره مور', titleEn: "Mohr's Circle (Stress & Strain)", status: 'active', targetPhase: 2, linkedAssetId: 'f1_ch12' },
      { id: 'f1_failure', titleFa: 'معیارهای شکست', titleEn: 'Failure & Yield Criteria', status: 'active', targetPhase: 2, linkedAssetId: 'f1_adv_failure' },
    ],
    canonicalAssets: [
      { id: 'f1_calc_statics', labelFa: 'آزمایشگاه استاتیک: برآیند بردارهای نیرو (ابزار ۱۷)', labelEn: 'Statics Lab: 2D Force Resultants (Tool 17)', badge: 'Calc 17', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'statics_lab', staticsMode: 'resultant' } },
      { id: 'f1_calc_statics_mom', labelFa: 'آزمایشگاه استاتیک: گشتاور وارینیون و زوج نیرو', labelEn: 'Statics Lab: Moment & Force Couple', badge: 'Calc 17', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'statics_lab', staticsMode: 'moment_couple' } },
      { id: 'f1_calc_statics_eq', labelFa: 'آزمایشگاه استاتیک: تعادل جسم صلب و واکنش تکیه‌گاه', labelEn: 'Statics Lab: Rigid-Body Equilibrium', badge: 'Calc 17', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'statics_lab', staticsMode: 'rigid_eq' } },
      { id: 'f1_calc_statics_fric', labelFa: 'آزمایشگاه استاتیک: اصطکاک خشک کولمب روی سطح شیب‌دار', labelEn: 'Statics Lab: Coulomb Dry Friction', badge: 'Calc 17', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'statics_lab', staticsMode: 'friction' } },
      { id: 'f1_intro', labelFa: 'مقدمه: مقاومت مصالح چیست؟', labelEn: 'Ch. 0: What Is Mechanics of Materials?', badge: 'Ch.0', isPrimaryHome: true, target: { kind: 'intro' } },
      { id: 'f1_ch01', labelFa: 'فصل ۱: تنش (۱۳ ماژول)', labelEn: 'Ch. 1: Stress (13 Modules)', badge: 'Ch.1', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch01' } },
      { id: 'f1_ch02', labelFa: 'فصل ۲: کرنش (۵ ماژول)', labelEn: 'Ch. 2: Strain (5 Modules)', badge: 'Ch.2', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch02' } },
      { id: 'f1_ch03', labelFa: 'فصل ۳: خواص مکانیکی مصالح و آزمایش کشش', labelEn: 'Ch. 3: Mechanical Properties & Tensile Lab', badge: 'Ch.3', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch03' } },
      { id: 'f1_ch04', labelFa: 'فصل ۴: مفاهیم طراحی و ضریب اطمینان', labelEn: 'Ch. 4: Design Concepts & Factor of Safety', badge: 'Ch.4', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch04' } },
      { id: 'f1_ch05', labelFa: 'فصل ۵: تغییرشکل محوری و حرارتی (۱۵ ماژول)', labelEn: 'Ch. 5: Axial Deformation (15 Modules)', badge: 'Ch.5', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch05' } },
      { id: 'f1_ch06', labelFa: 'فصل ۶: پیچش شفت‌ها (۲۴ ماژول)', labelEn: 'Ch. 6: Torsion (24 Modules)', badge: 'Ch.6', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch06' } },
      { id: 'f1_ch07', labelFa: 'فصل ۷: تعادل تیرها و کاتالوگ ۴۸ تیر', labelEn: 'Ch. 7: Equilibrium of Beams & 48 Beams', badge: 'Ch.7', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch07' } },
      { id: 'f1_ch08', labelFa: 'فصل ۸: خمش خالص و مرکب (۲۳ ماژول)', labelEn: 'Ch. 8: Bending (23 Modules)', badge: 'Ch.8', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch08' } },
      { id: 'f1_ch09', labelFa: 'فصل ۹: تنش برشی عرضی و شار برشی (۱۳ ماژول)', labelEn: 'Ch. 9: Transverse Shear Stress (13 Modules)', badge: 'Ch.9', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch09' } },
      { id: 'f1_ch10', labelFa: 'فصل ۱۰: خیز و تغییرشکل تیرها (۱۴ ماژول)', labelEn: 'Ch. 10: Beam Deflections (14 Modules)', badge: 'Ch.10', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch10' } },
      { id: 'f1_ch12', labelFa: 'فصل ۱۲: تبدیل تنش و دایره مور (۱۹ ماژول)', labelEn: 'Ch. 12: Stress Transformations (19 Modules)', badge: 'Ch.12', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch12' } },
      { id: 'f1_ch13', labelFa: 'فصل ۱۳: تبدیل کرنش و رُزت‌ها (۷ ماژول)', labelEn: 'Ch. 13: Strain Transformations (7 Modules)', badge: 'Ch.13', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch13' } },
      { id: 'f1_ch14', labelFa: 'فصل ۱۴: مخازن تحت فشار جدارنازک (۵ ماژول)', labelEn: 'Ch. 14: Thin-Walled Pressure Vessels (5 Modules)', badge: 'Ch.14', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch14' } },
      { id: 'f1_ch15', labelFa: 'فصل ۱۵: بارگذاری ترکیبی (۷ ماژول)', labelEn: 'Ch. 15: Combined Loads (7 Modules)', badge: 'Ch.15', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch15' } },
      { id: 'f1_ch16', labelFa: 'فصل ۱۶: پیوست‌های مرکز سطح و ممان اینرسی', labelEn: 'Ch. 16: Appendices Modules (6 Modules)', badge: 'Ch.16', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch16' } },
      { id: 'f1_calc_axial', labelFa: 'ماشین‌حساب تنش محوری، کرنش و پیچش', labelEn: 'Axial, Strain & Torsion Calculators', badge: 'Calc 01–05', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'axial_stress' } },
      { id: 'f1_calc_inertia', labelFa: 'محاسبه‌گر ممان اینرسی و مدول مقطع', labelEn: 'Moment of Inertia & Section Calculator', badge: 'Calc 06', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'section_inertia' } },
      { id: 'f1_calc_mohr', labelFa: 'ماشین‌حساب تبدیل تنش و دایره مور', labelEn: "Mohr's Circle Calculator", badge: 'Calc 11', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'stress_transform' } },
      { id: 'f1_adv_buckling', labelFa: 'مبحث پیشرفته: کمانش ستون‌ها و فرمول سکانت', labelEn: 'Advanced: Column Buckling & Secant Formula', badge: 'Adv.01', isPrimaryHome: true, target: { kind: 'advanced', topicId: 'buckling_columns' } },
      { id: 'f1_adv_failure', labelFa: 'مبحث پیشرفته: تئوری‌های گسیختگی و شکست', labelEn: 'Advanced: Failure Theories & Fracture', badge: 'Adv.07', isPrimaryHome: true, target: { kind: 'advanced', topicId: 'failure_theories' } },
      { id: 'f1_app_centroids', labelFa: 'ضمائم A–E و سازنده مقطع مرکب', labelEn: 'Appendices A–E & Composite Builder', badge: 'App.A–E', isPrimaryHome: true, target: { kind: 'appendix', tab: 'centroids' } },
      { id: 'f1_anim_studio', labelFa: 'استودیو سه‌بعدی آزمایش کشش و تغییرشکل', labelEn: '3D Tension & Material Lab Studio', badge: '3D Lab', isPrimaryHome: true, target: { kind: 'animation', sceneId: 'material_lab' } },
      { id: 'f1_frame2d', labelFa: 'تحلیلگر قاب و خرپای دوبعدی (ابزار مشترک)', labelEn: '2D Frame & Truss Analyzer (Shared)', badge: 'Shared FEM', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'frame_2d' } },
      { id: 'f1_solved', labelFa: 'بانک ۳۴ مسئله حل‌شده و ۲۲ سوال آزمون', labelEn: '34 Solved Problems & 22 Exam Questions', badge: 'Practice', isPrimaryHome: true, target: { kind: 'assignments', tab: 'solved' } },
    ],
  },
  {
    id: 'fac02',
    num: 2,
    code: 'CE-200',
    titleFa: 'تحلیل سازه',
    titleEn: 'Structural Analysis',
    summaryFa:
      'تحلیل سازه‌های معین و نامعین استاتیکی، خرپا و قاب، روش‌های انرژی و کار مجازی، تحلیل ماتریسی، مبانی اجزای محدود و تحلیل مرتبه دوم P-Δ.',
    summaryEn:
      'Determinate & indeterminate structures, trusses, frames, energy & virtual work methods, matrix stiffness analysis, FEM basics, and 2nd-order P-Δ analysis.',
    accentColor: 'sky',
    readiness: 'active',
    targetPhase: 3,
    subtopics: [
      { id: 'f2_det_indet', titleFa: 'سازههای معین و نامعین', titleEn: 'Determinate & Indeterminate Structures', status: 'active', targetPhase: 3, linkedAssetId: 'f2_ch11', hasLesson: true },
      { id: 'f2_truss_analysis', titleFa: 'تحلیل خرپا', titleEn: 'Truss Analysis', status: 'active', targetPhase: 3, linkedAssetId: 'f2_frame2d' },
      { id: 'f2_frame_analysis', titleFa: 'تحلیل قاب', titleEn: 'Frame Analysis (1st Order & P-Δ)', status: 'active', targetPhase: 3, linkedAssetId: 'f2_frame2d' },
      { id: 'f2_force_method', titleFa: 'روش نیرو', titleEn: 'Force Method (Consistent Deformation)', status: 'active', targetPhase: 3, linkedAssetId: 'f2_adv_energy', hasLesson: true },
      { id: 'f2_disp_method', titleFa: 'روش تغییرمکان', titleEn: 'Displacement Method', status: 'active', targetPhase: 3, linkedAssetId: 'f2_frame2d', hasLesson: true },
      { id: 'f2_slope_deflection', titleFa: 'روش شیب و افت', titleEn: 'Slope-Deflection Method', status: 'active', targetPhase: 3, linkedAssetId: 'f2_calc_slope', hasLesson: true },
      { id: 'f2_moment_dist', titleFa: 'روش توزیع لنگر', titleEn: 'Moment Distribution (Hardy Cross)', status: 'active', targetPhase: 3, linkedAssetId: 'f2_calc_hardy', hasLesson: true },
      { id: 'f2_influence_lines', titleFa: 'خطوط تأثیر', titleEn: 'Influence Lines', status: 'active', targetPhase: 3, linkedAssetId: 'f2_calc_il', hasLesson: true },
      { id: 'f2_matrix', titleFa: 'تحلیل ماتریسی', titleEn: 'Matrix Structural Analysis', status: 'active', targetPhase: 3, linkedAssetId: 'f2_adv_fem' },
      { id: 'f2_stiffness', titleFa: 'روش سختی', titleEn: 'Direct Stiffness Method', status: 'active', targetPhase: 3, linkedAssetId: 'f2_frame2d' },
      { id: 'f2_3d_structures', titleFa: 'تحلیل سازههای سهبعدی', titleEn: '3D Structural Analysis', status: 'active', targetPhase: 3, linkedAssetId: 'f2_frame2d', hasLesson: true },
      { id: 'f2_fem_basics', titleFa: 'مبانی روش اجزای محدود', titleEn: 'Finite Element Method Basics', status: 'active', targetPhase: 3, linkedAssetId: 'f2_adv_fem' },
    ],
    canonicalAssets: [
      { id: 'f2_frame2d', labelFa: 'تحلیلگر قاب و خرپای دوبعدی (FEM + P-Δ + گزارش)', labelEn: '2D Frame & Truss FEM + P-Δ + Report', badge: 'FEM Primary', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'frame_2d' } },
      { id: 'f2_calc_slope', labelFa: 'آزمایشگاه تحلیل سازه: روش شیب و افت با نشست (ابزار ۱۸)', labelEn: 'Structural Lab: Slope-Deflection with Settlement (Tool 18)', badge: 'Calc 18', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'structural_lab', structuralMode: 'slope_deflection' } },
      { id: 'f2_calc_hardy', labelFa: 'آزمایشگاه تحلیل سازه: توزیع لنگر هاردی کراس (ابزار ۱۸)', labelEn: 'Structural Lab: Moment Distribution (Tool 18)', badge: 'Calc 18', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'structural_lab', structuralMode: 'moment_dist' } },
      { id: 'f2_calc_il', labelFa: 'آزمایشگاه تحلیل سازه: خطوط تأثیر و بار زنده (ابزار ۱۸)', labelEn: 'Structural Lab: Influence Lines & Envelopes (Tool 18)', badge: 'Calc 18', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'structural_lab', structuralMode: 'influence_line' } },
      { id: 'f2_ch11', labelFa: 'فصل ۱۱: تیرهای نامعین استاتیکی (۴ ماژول)', labelEn: 'Ch. 11: Statically Indeterminate Beams', badge: 'Ch.11', isPrimaryHome: true, target: { kind: 'chapter', chapterId: 'ch11' } },
      { id: 'f2_ch07_shared', labelFa: 'تعادل تیرها و تحلیلگر ۴۸ تیر کلاسیک (مشترک)', labelEn: 'Beam Equilibrium & 48-Beam Explorer (Shared)', badge: 'Shared Ch.7', isPrimaryHome: false, target: { kind: 'chapter', chapterId: 'ch07' } },
      { id: 'f2_calc_beam', labelFa: 'ماشین‌حساب واکنش و خیز تیرها (۰۹ و ۱۰)', labelEn: 'Beam Reactions & Deflections (09–10)', badge: 'Calc 09–10', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'beam_reactions' } },
      { id: 'f2_adv_energy', labelFa: 'مبحث پیشرفته: کار مجازی و قضیه کاستیلیانو', labelEn: 'Advanced: Virtual Work & Castigliano', badge: 'Adv.02–03', isPrimaryHome: true, target: { kind: 'advanced', topicId: 'energy_methods' } },
      { id: 'f2_adv_fem', labelFa: 'مبحث پیشرفته: ماتریس سختی و مبانی FEM', labelEn: 'Advanced: Stiffness Matrix & FEM Basics', badge: 'Adv.10', isPrimaryHome: true, target: { kind: 'advanced', topicId: 'fem_basics' } },
      { id: 'f2_app_deflections', labelFa: 'جدول فرمول‌های خیز و شیب تیرها (پیوست E)', labelEn: 'Beam Deflection Tables (Appendix E)', badge: 'App.E', isPrimaryHome: false, target: { kind: 'appendix', tab: 'deflections' } },
    ],
  },
  {
    id: 'fac03',
    num: 3,
    code: 'CE-300',
    titleFa: 'مکانیک خاک و مهندسی پی',
    titleEn: 'Soil Mechanics & Foundation Engineering',
    summaryFa:
      'فیزیک و طبقه‌بندی خاک، نفوذپذیری و تراوش، تنش مؤثر، تحکیم، مقاومت برشی، فشار جانبی، دیوار حائل، ظرفیت باربری، نشست و طراحی پی سطحی و عمیق.',
    summaryEn:
      'Soil classification, seepage, effective stress, consolidation, shear strength, earth pressure, retaining walls, bearing capacity, settlement, and shallow/deep foundations.',
    accentColor: 'amber',
    readiness: 'active',
    targetPhase: 4,
    subtopics: [
      { id: 'f3_origin', titleFa: 'منشأ و تشکیل خاک', titleEn: 'Soil Origin & Formation', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_phase', hasLesson: true, lessonId: 'f3_phase' },
      { id: 'f3_phase', titleFa: 'مشخصات فیزیکی خاک', titleEn: 'Phase Relationships & Index Properties', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_phase', hasLesson: true },
      { id: 'f3_gradation', titleFa: 'دانهبندی', titleEn: 'Grain Size Distribution', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_phase', hasLesson: true, lessonId: 'f3_classification' },
      { id: 'f3_atterberg', titleFa: 'حدود اتربرگ', titleEn: 'Atterberg Limits', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_phase', hasLesson: true, lessonId: 'f3_classification' },
      { id: 'f3_classification', titleFa: 'طبقهبندی خاک', titleEn: 'Soil Classification (USCS / AASHTO)', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_phase', hasLesson: true },
      { id: 'f3_compaction', titleFa: 'تراکم', titleEn: 'Soil Compaction', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_phase', hasLesson: true },
      { id: 'f3_permeability', titleFa: 'نفوذپذیری', titleEn: 'Permeability & Darcy Law', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_eff', hasLesson: true },
      { id: 'f3_seepage', titleFa: 'جریان آب در خاک', titleEn: 'Seepage & Flow Nets', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_eff', hasLesson: true, lessonId: 'f3_permeability' },
      { id: 'f3_effective_stress', titleFa: 'تنش مؤثر', titleEn: 'Effective Stress Principle', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_eff', hasLesson: true },
      { id: 'f3_consolidation', titleFa: 'تحکیم', titleEn: '1D Consolidation', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_cons', hasLesson: true },
      { id: 'f3_shear_strength', titleFa: 'مقاومت برشی خاک', titleEn: 'Shear Strength & Mohr-Coulomb', status: 'shared_tool', targetPhase: 4, linkedAssetId: 'f3_mohr_shared', hasLesson: true },
      { id: 'f3_lab_tests', titleFa: 'آزمایشهای مکانیک خاک', titleEn: 'Geotechnical Lab Tests', status: 'active', targetPhase: 4, linkedAssetId: 'f3_mohr_shared', hasLesson: true, lessonId: 'f3_shear_strength' },
      { id: 'f3_lateral_pressure', titleFa: 'فشار جانبی خاک', titleEn: 'Lateral Earth Pressure (Rankine / Coulomb)', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_lat', hasLesson: true },
      { id: 'f3_retaining_wall', titleFa: 'دیوار حائل', titleEn: 'Retaining Walls', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_lat', hasLesson: true, lessonId: 'f3_lateral_pressure' },
      { id: 'f3_bearing', titleFa: 'ظرفیت باربری', titleEn: 'Bearing Capacity', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_bc', hasLesson: true },
      { id: 'f3_settlement', titleFa: 'نشست پی', titleEn: 'Foundation Settlement', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_cons', hasLesson: true, lessonId: 'f3_consolidation' },
      { id: 'f3_shallow_fdn', titleFa: 'پی سطحی', titleEn: 'Shallow Foundations', status: 'shared_tool', targetPhase: 4, linkedAssetId: 'f3_rc_flow', hasLesson: true, lessonId: 'f3_bearing' },
      { id: 'f3_deep_fdn', titleFa: 'پی عمیق', titleEn: 'Deep Foundations', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_bc', hasLesson: true },
      { id: 'f3_piles', titleFa: 'شمعها', titleEn: 'Pile Foundations', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_bc', hasLesson: true, lessonId: 'f3_deep_fdn' },
      { id: 'f3_improvement', titleFa: 'بهسازی خاک', titleEn: 'Ground Improvement', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_bc', hasLesson: true, lessonId: 'f3_deep_fdn' },
      { id: 'f3_excavation', titleFa: 'گودبرداری و پایدارسازی', titleEn: 'Excavation & Slope Stability', status: 'active', targetPhase: 4, linkedAssetId: 'f3_calc_lat', hasLesson: true, lessonId: 'f3_deep_fdn' },
    ],
    canonicalAssets: [
      { id: 'f3_calc_phase', labelFa: 'آزمایشگاه خاک: روابط فازی و اتربرگ (ابزار ۱۹)', labelEn: 'Geotech Lab: Phase Relations & USCS (Tool 19)', badge: 'Calc 19', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'geotech_lab', geotechMode: 'phase_uscs' } },
      { id: 'f3_calc_eff', labelFa: 'آزمایشگاه خاک: تنش مؤثر و گرادیان بحرانی (ابزار ۱۹)', labelEn: 'Geotech Lab: Effective Stress & i_cr (Tool 19)', badge: 'Calc 19', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'geotech_lab', geotechMode: 'effective_stress' } },
      { id: 'f3_calc_cons', labelFa: 'آزمایشگاه خاک: تحکیم یک‌بعدی و زمان نشست (ابزار ۱۹)', labelEn: 'Geotech Lab: 1D Consolidation Settlement (Tool 19)', badge: 'Calc 19', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'geotech_lab', geotechMode: 'consolidation' } },
      { id: 'f3_calc_lat', labelFa: 'آزمایشگاه خاک: فشار جانبی رانکین دیوار حائل (ابزار ۱۹)', labelEn: 'Geotech Lab: Rankine Lateral Pressure (Tool 19)', badge: 'Calc 19', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'geotech_lab', geotechMode: 'lateral_earth' } },
      { id: 'f3_calc_bc', labelFa: 'آزمایشگاه پی: ظرفیت باربری پی سطحی (ابزار ۱۹)', labelEn: 'Foundation Lab: Bearing Capacity (Tool 19)', badge: 'Calc 19', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'geotech_lab', geotechMode: 'bearing_capacity' } },
      { id: 'f3_mohr_shared', labelFa: 'دایره مور تنش‌ها (پیش‌نیاز تحلیل گسیختگی مور–کولمب)', labelEn: "Mohr's Stress Circle (Basis for Mohr-Coulomb)", badge: 'Shared Calc 11', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'stress_transform' } },
      { id: 'f3_rc_flow', labelFa: 'شبیه‌ساز جریان بار از سازه به پی و بستر خاک (سه‌بعدی)', labelEn: '3D Structure-to-Footing Soil Load Transfer', badge: 'Shared 3D', isPrimaryHome: false, target: { kind: 'animation', sceneId: 'cantilever' } },
    ],
  },
  {
    id: 'fac04',
    num: 4,
    code: 'CE-400',
    titleFa: 'راهسازی و مهندسی حمل‌ونقل',
    titleEn: 'Highway & Transportation Engineering',
    summaryFa:
      'مطالعات مسیر، طراحی هندسی قوس‌های افقی و قائم، دید توقف و سبقت، روسازی انعطاف‌پذیر و صلب، مهندسی ترافیک، زهکشی و عملیات خاکی.',
    summaryEn:
      'Route selection, horizontal & vertical alignment, sight distance, flexible & rigid pavements, traffic engineering, drainage, earthwork, and pavement maintenance.',
    accentColor: 'slate',
    readiness: 'active',
    targetPhase: 5,
    subtopics: [
      { id: 'f4_intro', titleFa: 'مبانی راهسازی', titleEn: 'Highway Engineering Basics', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_horiz', hasLesson: true },
      { id: 'f4_classification', titleFa: 'طبقه‌بندی راه‌ها', titleEn: 'Functional Road Classification', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_horiz', hasLesson: true, lessonId: 'f4_intro' },
      { id: 'f4_route', titleFa: 'مطالعات مسیر', titleEn: 'Route Studies & Alignment', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_earth', hasLesson: true, lessonId: 'f4_intro' },
      { id: 'f4_geometric', titleFa: 'طراحی هندسی راه', titleEn: 'Geometric Design of Highways', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_horiz', hasLesson: true },
      { id: 'f4_curves', titleFa: 'قوس افقی و قائم', titleEn: 'Horizontal & Vertical Curves', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_horiz', hasLesson: true },
      { id: 'f4_grades', titleFa: 'شیب طولی و عرضی', titleEn: 'Longitudinal Grades & Superelevation', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_vert', hasLesson: true, lessonId: 'f4_curves' },
      { id: 'f4_sight', titleFa: 'دید توقف و سبقت', titleEn: 'Stopping & Passing Sight Distance', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_vert', hasLesson: true },
      { id: 'f4_flex_pave', titleFa: 'روسازی انعطاف‌پذیر', titleEn: 'Flexible Pavement Design', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_pave', hasLesson: true },
      { id: 'f4_rigid_pave', titleFa: 'روسازی صلب', titleEn: 'Rigid Concrete Pavement', status: 'shared_tool', targetPhase: 5, linkedAssetId: 'f4_frame_pavement', hasLesson: true },
      { id: 'f4_layers', titleFa: 'لایه‌های روسازی', titleEn: 'Pavement Layer Systems', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_pave', hasLesson: true, lessonId: 'f4_flex_pave' },
      { id: 'f4_materials', titleFa: 'مصالح راهسازی', titleEn: 'Bitumen & Aggregate Materials', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_pave', hasLesson: true },
      { id: 'f4_tests', titleFa: 'آزمایش‌های خاک و آسفالت', titleEn: 'CBR, Marshall & Superpave Tests', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_pave', hasLesson: true, lessonId: 'f4_materials' },
      { id: 'f4_traffic', titleFa: 'مهندسی ترافیک', titleEn: 'Traffic Flow Theory', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_traf', hasLesson: true },
      { id: 'f4_capacity', titleFa: 'ظرفیت راه', titleEn: 'Highway Capacity & LOS', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_traf', hasLesson: true, lessonId: 'f4_traffic' },
      { id: 'f4_safety', titleFa: 'ایمنی راه', titleEn: 'Road Safety Audits', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_vert', hasLesson: true, lessonId: 'f4_traffic' },
      { id: 'f4_drainage', titleFa: 'زهکشی راه', titleEn: 'Highway Drainage', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_earth', hasLesson: true },
      { id: 'f4_earthwork', titleFa: 'عملیات خاکی', titleEn: 'Cut-Fill & Mass Haul Diagram', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_earth', hasLesson: true },
      { id: 'f4_machinery', titleFa: 'ماشین‌آلات راهسازی', titleEn: 'Highway Construction Equipment', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_earth', hasLesson: true, lessonId: 'f4_earthwork' },
      { id: 'f4_maintenance', titleFa: 'نگهداری و بهسازی راه', titleEn: 'Pavement Management & Rehabilitation', status: 'active', targetPhase: 5, linkedAssetId: 'f4_calc_pave', hasLesson: true, lessonId: 'f4_earthwork' },
    ],
    canonicalAssets: [
      { id: 'f4_calc_horiz', labelFa: 'آزمایشگاه راهسازی: طراحی قوس افقی و دوربرگرد (ابزار ۲۰)', labelEn: 'Highway Lab: Horizontal Curve & Superelevation (Tool 20)', badge: 'Calc 20', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'horizontal_curve' } },
      { id: 'f4_calc_vert', labelFa: 'آزمایشگاه راهسازی: مسافت دید توقف SSD و قوس قائم (ابزار ۲۰)', labelEn: 'Highway Lab: Stopping Sight Distance & Vertical Curve (Tool 20)', badge: 'Calc 20', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'vertical_sight' } },
      { id: 'f4_calc_pave', labelFa: 'آزمایشگاه روسازی: عدد سازه‌ای AASHTO 93 (ابزار ۲۰)', labelEn: 'Pavement Lab: AASHTO 93 Flexible Structural Number (Tool 20)', badge: 'Calc 20', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'pavement_sn' } },
      { id: 'f4_calc_traf', labelFa: 'آزمایشگاه ترافیک: مدل گرین‌شیلدز، ظرفیت و LOS (ابزار ۲۰)', labelEn: 'Traffic Lab: Greenshields Flow, Capacity & LOS (Tool 20)', badge: 'Calc 20', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'traffic_flow' } },
      { id: 'f4_calc_earth', labelFa: 'آزمایشگاه راهسازی: عملیات خاکی و رواناب منطقی (ابزار ۲۰)', labelEn: 'Highway Lab: Earthwork Mass Balance & Runoff (Tool 20)', badge: 'Calc 20', isPrimaryHome: true, target: { kind: 'calculator', calcId: 'highway_lab', highwayMode: 'earthwork_drainage' } },
      { id: 'f4_frame_pavement', labelFa: 'تنش خمشی در دال و تیر صلب زیر بار متمرکز (مرجع پایه)', labelEn: 'Beam/Slab Bending Stress Foundation (Shared Reference)', badge: 'Shared Calc 07', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'bending_stress' } },
    ],
  },
  {
    id: 'fac05',
    num: 5,
    code: 'CE-500',
    titleFa: 'مهندسی بتن و بتن‌آرمه',
    titleEn: 'Concrete Technology & Reinforced Concrete',
    summaryFa:
      'تکنولوژی و طرح اختلاط بتن، دوام، رفتار مرکب فولاد و بتن، طراحی تیر، ستون، دال، دیوار برشی، پی، برش/پیچش، کنترل ترک و بتن پیش‌تنیده.',
    summaryEn:
      'Concrete materials & mix design, durability, RC beam/column/slab/shear-wall/footing design, shear & torsion, anchorage, crack/deflection control, and prestressed concrete.',
    accentColor: 'emerald',
    readiness: 'roadmap',
    targetPhase: 6,
    subtopics: [
      { id: 'f5_cement_agg', titleFa: 'سیمان و سنگدانه', titleEn: 'Cement & Aggregates', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_fresh_hard', titleFa: 'خواص بتن تازه و سختشده', titleEn: 'Fresh & Hardened Concrete Properties', status: 'shared_tool', targetPhase: 6, linkedAssetId: 'f5_mat_table' },
      { id: 'f5_mix_design', titleFa: 'طرح اختلاط', titleEn: 'Concrete Mix Design', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_durability', titleFa: 'دوام بتن', titleEn: 'Concrete Durability', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_tests', titleFa: 'آزمایشهای بتن', titleEn: 'Slump & Compression Cylinder Tests', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_rebar', titleFa: 'مشخصات میلگرد', titleEn: 'Reinforcing Steel Properties', status: 'shared_tool', targetPhase: 6, linkedAssetId: 'f5_stress_strain' },
      { id: 'f5_rc_behavior', titleFa: 'رفتار بتنآرمه', titleEn: 'Composite RC Flexural Behavior', status: 'shared_tool', targetPhase: 6, linkedAssetId: 'f5_rc_studio' },
      { id: 'f5_beam_design', titleFa: 'طراحی تیر', titleEn: 'RC Beam Design', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_col_design', titleFa: 'طراحی ستون', titleEn: 'RC Column & P-M Interaction', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_slab_design', titleFa: 'طراحی دال', titleEn: 'One-Way & Two-Way Slabs', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_shear_wall', titleFa: 'طراحی دیوار برشی', titleEn: 'RC Shear Walls', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_footing', titleFa: 'طراحی پی', titleEn: 'RC Footings', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_shear_torsion', titleFa: 'برش و پیچش', titleEn: 'RC Shear & Torsion', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_anchorage', titleFa: 'طول مهاری و وصله', titleEn: 'Development Length & Splices', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_serviceability', titleFa: 'کنترل ترک و خیز', titleEn: 'Crack Width & Deflection Control', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_detailing', titleFa: 'جزئیات اجرایی', titleEn: 'RC Detailing', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_prestressed', titleFa: 'بتن پیشتنیده', titleEn: 'Prestressed Concrete', status: 'upcoming', targetPhase: 6 },
      { id: 'f5_advanced_conc', titleFa: 'فناوریهای نوین بتن', titleEn: 'SCC, FRC & Ultra-High Performance Concrete', status: 'upcoming', targetPhase: 6 },
    ],
    canonicalAssets: [
      { id: 'f5_rc_studio', labelFa: 'استودیو سه‌بعدی رفتار خمش، ترک و آرماتور کششی', labelEn: '3D Cantilever & Composite Cracking Visualizer', badge: 'Shared 3D', isPrimaryHome: false, target: { kind: 'animation', sceneId: 'cantilever' } },
      { id: 'f5_stress_strain', labelFa: 'آزمایشگاه منحنی تنش–کرنش فولاد و بتن (فصل ۳)', labelEn: 'Stress-Strain Curve Lab (Shared Ch.3)', badge: 'Shared Ch.3', isPrimaryHome: false, target: { kind: 'chapter', chapterId: 'ch03' } },
      { id: 'f5_mat_table', labelFa: 'جدول خواص مصالح مهندسی (ضمائم)', labelEn: 'Engineering Material Properties Table', badge: 'App. D', isPrimaryHome: false, target: { kind: 'appendix', tab: 'materials' } },
    ],
  },
  {
    id: 'fac06',
    num: 6,
    code: 'CE-600',
    titleFa: 'مهندسی فولاد',
    titleEn: 'Structural Steel Design',
    summaryFa:
      'رفتار فولاد ساختمانی، اعضای کششی و فشاری، کمانش کلی و موضعی، طراحی تیر و ستون و تیرورق، اتصالات پیچی و جوشی، مهاربندها، خستگی و حفاظت.',
    summaryEn:
      'Structural steel mechanics, tension & compression members, global & local buckling, beam/column/plate-girder design, bolted & welded connections, bracing, fatigue & corrosion.',
    accentColor: 'violet',
    readiness: 'partial',
    targetPhase: 7,
    subtopics: [
      { id: 'f6_properties', titleFa: 'خواص فولاد ساختمانی', titleEn: 'Structural Steel Properties', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_materials' },
      { id: 'f6_stress_strain', titleFa: 'منحنی تنش و کرنش', titleEn: 'Steel Stress-Strain Curve', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_mat_lab' },
      { id: 'f6_tension', titleFa: 'اعضای کششی', titleEn: 'Tension Members & Net Area', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_calc_axial' },
      { id: 'f6_compression', titleFa: 'اعضای فشاری', titleEn: 'Compression Members', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_calc_buckling' },
      { id: 'f6_buckling', titleFa: 'کمانش کلی و موضعی', titleEn: 'Global & Local Buckling', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_adv_buckling' },
      { id: 'f6_beams', titleFa: 'طراحی تیر فولادی', titleEn: 'Steel Beam Design', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_shapes' },
      { id: 'f6_columns', titleFa: 'طراحی ستون', titleEn: 'Beam-Column Design', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_calc_buckling' },
      { id: 'f6_plate_girder', titleFa: 'تیرورق', titleEn: 'Plate Girders', status: 'upcoming', targetPhase: 7 },
      { id: 'f6_composite_col', titleFa: 'ستون مرکب', titleEn: 'Composite Columns', status: 'upcoming', targetPhase: 7 },
      { id: 'f6_bolted', titleFa: 'اتصالات پیچی', titleEn: 'Bolted Connections', status: 'upcoming', targetPhase: 7 },
      { id: 'f6_welded', titleFa: 'اتصالات جوشی', titleEn: 'Welded Connections', status: 'upcoming', targetPhase: 7 },
      { id: 'f6_frames', titleFa: 'قابهای فولادی', titleEn: 'Moment & Braced Steel Frames', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_frame2d' },
      { id: 'f6_bracing', titleFa: 'مهاربندها', titleEn: 'Bracing Systems (CBF / EBF)', status: 'upcoming', targetPhase: 7 },
      { id: 'f6_stability', titleFa: 'پایداری سازه', titleEn: 'Frame Stability & Second-Order P-Δ', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_frame2d' },
      { id: 'f6_fatigue', titleFa: 'خستگی و شکست', titleEn: 'Fatigue & Fracture Mechanics', status: 'shared_tool', targetPhase: 7, linkedAssetId: 'f6_adv_fatigue' },
      { id: 'f6_corrosion', titleFa: 'خوردگی و حفاظت', titleEn: 'Corrosion & Fire Protection', status: 'upcoming', targetPhase: 7 },
      { id: 'f6_detailing', titleFa: 'جزئیات اجرایی', titleEn: 'Steel Detailing', status: 'upcoming', targetPhase: 7 },
    ],
    canonicalAssets: [
      { id: 'f6_shapes', labelFa: 'جداول پروفیل‌های فولادی استاندارد (W-Shapes)', labelEn: 'Standard Steel W-Shapes Table (Appendix)', badge: 'App. Steel', isPrimaryHome: true, target: { kind: 'appendix', tab: 'steel_shapes' } },
      { id: 'f6_calc_buckling', labelFa: 'محاسبه‌گر کمانش ستون (اویلر / پارابولای جانسون)', labelEn: 'Column Buckling (Euler / Johnson)', badge: 'Shared Calc 15', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'column_buckling' } },
      { id: 'f6_calc_axial', labelFa: 'محاسبه‌گر تنش محوری، سوراخ و اتکایی (۰۱)', labelEn: 'Axial Net-Area & Bearing Stress (01)', badge: 'Shared Calc 01', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'axial_stress' } },
      { id: 'f6_adv_buckling', labelFa: 'مبحث پیشرفته کمانش، تمرکز تنش و مرکز برش', labelEn: 'Advanced: Buckling & Shear Center (Open Sections)', badge: 'Shared Adv.', isPrimaryHome: false, target: { kind: 'advanced', topicId: 'shear_center' } },
      { id: 'f6_adv_fatigue', labelFa: 'مبحث پیشرفته خستگی (S-N) و مکانیک شکست (KI)', labelEn: 'Advanced: Fatigue S-N & Fracture KI', badge: 'Shared Adv.', isPrimaryHome: false, target: { kind: 'advanced', topicId: 'fatigue_sn' } },
      { id: 'f6_mat_lab', labelFa: 'آزمایشگاه سه‌بعدی تست کشش فلزات', labelEn: '3D Structural Steel Tensile Studio', badge: 'Shared 3D', isPrimaryHome: false, target: { kind: 'animation', sceneId: 'material_lab' } },
      { id: 'f6_frame2d', labelFa: 'تحلیلگر قاب فولادی مرتبه دوم P-Δ و تشخیص کمانش', labelEn: '2D Frame P-Δ Stability & Buckling Solver', badge: 'Shared FEM', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'frame_2d' } },
      { id: 'f6_materials', labelFa: 'جدول خواص مکانیکی فولاد و آلیاژها', labelEn: 'Steel & Alloy Mechanical Properties', badge: 'Shared App.', isPrimaryHome: false, target: { kind: 'appendix', tab: 'materials' } },
    ],
  },
  {
    id: 'fac07',
    num: 7,
    code: 'CE-700',
    titleFa: 'مهندسی زلزله و دینامیک سازه',
    titleEn: 'Earthquake Engineering & Structural Dynamics',
    summaryFa:
      'لرزه‌شناسی مهندسی، ارتعاش سیستم‌های SDOF و MDOF، طیف پاسخ، تحلیل طیفی و تاریخچه زمانی، رفتار غیرخطی، شکل‌پذیری، جداسازهای لرزه‌ای و بهسازی.',
    summaryEn:
      'Engineering seismology, SDOF/MDOF vibration, response spectra, modal & time-history analysis, inelastic behavior, ductility, base isolation, dampers, and seismic retrofit.',
    accentColor: 'rose',
    readiness: 'roadmap',
    targetPhase: 8,
    subtopics: [
      { id: 'f7_seismology', titleFa: 'مبانی زلزلهشناسی', titleEn: 'Fundamentals of Seismology', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_faults', titleFa: 'گسلها و خطر لرزهای', titleEn: 'Faults & Seismic Hazard Analysis', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_waves', titleFa: 'امواج لرزهای', titleEn: 'Seismic Waves', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_dynamics', titleFa: 'دینامیک سازه', titleEn: 'Structural Dynamics', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_vibration', titleFa: 'ارتعاش آزاد و اجباری', titleEn: 'Free & Forced Vibration', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_sdof', titleFa: 'سیستم یک درجه آزادی', titleEn: 'Single-Degree-of-Freedom (SDOF)', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_mdof', titleFa: 'سیستم چند درجه آزادی', titleEn: 'Multi-Degree-of-Freedom (MDOF)', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_spectrum', titleFa: 'طیف پاسخ', titleEn: 'Elastic & Inelastic Response Spectra', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_equiv_static', titleFa: 'تحلیل استاتیکی معادل', titleEn: 'Equivalent Lateral Force Method', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_modal_spec', titleFa: 'تحلیل طیفی', titleEn: 'Modal Response Spectrum Analysis', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_time_history', titleFa: 'تحلیل تاریخچه زمانی', titleEn: 'Linear & Nonlinear Time-History', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_nonlinear', titleFa: 'رفتار غیرخطی', titleEn: 'Nonlinear Inelastic Response', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_ductility', titleFa: 'شکلپذیری', titleEn: 'Ductility & Force Reduction Factor (R)', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_irregularity', titleFa: 'نامنظمی سازه', titleEn: 'Plan & Vertical Irregularities', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_torsion', titleFa: 'پیچش سازه', titleEn: 'Accidental & Inherent Structural Torsion', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_isolators', titleFa: 'جداسازهای لرزهای', titleEn: 'Seismic Base Isolation', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_dampers', titleFa: 'میراگرها', titleEn: 'Supplemental Energy Dissipators', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_retrofit', titleFa: 'بهسازی لرزهای', titleEn: 'Seismic Retrofitting', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_vulnerability', titleFa: 'ارزیابی آسیبپذیری', titleEn: 'Vulnerability & Fragility Assessment', status: 'upcoming', targetPhase: 8 },
      { id: 'f7_seismic_design', titleFa: 'اصول طراحی لرزهای سازههای فولادی و بتنی', titleEn: 'Seismic Design of Steel & RC Buildings', status: 'upcoming', targetPhase: 8 },
    ],
    canonicalAssets: [
      { id: 'f7_frame2d_lateral', labelFa: 'تحلیل بار جانبی استاتیکی و P-Δ روی قاب دوبعدی (مشترک)', labelEn: '2D Lateral Load & P-Δ Frame Analysis (Shared)', badge: 'Shared FEM', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'frame_2d' } },
    ],
  },
  {
    id: 'fac08',
    num: 8,
    code: 'CE-800',
    titleFa: 'مهندسی آب و محیط‌زیست',
    titleEn: 'Water Resources & Environmental Engineering',
    summaryFa:
      'مکانیک سیالات، هیدرولیک کانال‌های باز و لوله‌های تحت فشار، هیدرولوژی، سازه‌های هیدرولیکی، منابع آب و تصفیه آب و فاضلاب.',
    summaryEn:
      'Fluid mechanics, open-channel & pipe hydraulics, engineering hydrology, hydraulic structures, water resources, water/wastewater treatment, and environmental engineering.',
    accentColor: 'cyan',
    readiness: 'roadmap',
    targetPhase: 9,
    subtopics: [
      { id: 'f8_fluids', titleFa: 'مکانیک سیالات', titleEn: 'Fluid Mechanics', status: 'upcoming', targetPhase: 9 },
      { id: 'f8_hydraulics', titleFa: 'هیدرولیک', titleEn: 'Hydraulics', status: 'upcoming', targetPhase: 9 },
      { id: 'f8_hydrology', titleFa: 'هیدرولوژی', titleEn: 'Engineering Hydrology', status: 'upcoming', targetPhase: 9 },
      { id: 'f8_open_channel', titleFa: 'جریان در کانالها', titleEn: 'Open-Channel Flow', status: 'upcoming', targetPhase: 9 },
      { id: 'f8_pipe_flow', titleFa: 'جریان در لولهها', titleEn: 'Closed-Conduit Pipe Flow', status: 'shared_tool', targetPhase: 9, linkedAssetId: 'f8_vessel_shared' },
      { id: 'f8_structures', titleFa: 'سازههای هیدرولیکی', titleEn: 'Hydraulic Structures (Weirs, Dams, Spillways)', status: 'upcoming', targetPhase: 9 },
      { id: 'f8_water_res', titleFa: 'منابع آب', titleEn: 'Water Resources Planning', status: 'upcoming', targetPhase: 9 },
      { id: 'f8_water_ww', titleFa: 'مهندسی آب و فاضلاب', titleEn: 'Water Supply & Sewerage', status: 'upcoming', targetPhase: 9 },
      { id: 'f8_water_treat', titleFa: 'تصفیه آب', titleEn: 'Water Treatment Processes', status: 'upcoming', targetPhase: 9 },
      { id: 'f8_ww_treat', titleFa: 'تصفیه فاضلاب', titleEn: 'Wastewater Treatment', status: 'upcoming', targetPhase: 9 },
      { id: 'f8_env', titleFa: 'مهندسی محیط زیست', titleEn: 'Environmental Engineering', status: 'upcoming', targetPhase: 9 },
    ],
    canonicalAssets: [
      { id: 'f8_vessel_shared', labelFa: 'تحلیل تنش محیطی و طولی در لوله‌ها و مخازن تحت فشار (فصل ۱۴)', labelEn: 'Pipe & Pressure Vessel Hoop/Longitudinal Stress (Ch.14)', badge: 'Shared Calc 12', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'pressure_vessel' } },
    ],
  },
  {
    id: 'fac09',
    num: 9,
    code: 'CE-900',
    titleFa: 'نقشه‌برداری و ژئوماتیک',
    titleEn: 'Surveying & Geomatics Engineering',
    summaryFa:
      'ترازیابی، پیمایش، نقشه‌برداری مسیر و ساختمانی، ژئودزی، تعیین موقعیت ماهواره‌ای GPS/GNSS، فتوگرامتری، GIS و محاسبه حجم عملیات خاکی.',
    summaryEn:
      'Leveling, traversing, route & construction surveying, geodesy, GPS/GNSS positioning, photogrammetry, GIS, and area/earthwork volume calculations.',
    accentColor: 'indigo',
    readiness: 'roadmap',
    targetPhase: 9,
    subtopics: [
      { id: 'f9_basics', titleFa: 'مبانی نقشهبرداری', titleEn: 'Surveying Fundamentals & Error Theory', status: 'upcoming', targetPhase: 9 },
      { id: 'f9_leveling', titleFa: 'ترازیابی', titleEn: 'Differential & Trigonometric Leveling', status: 'upcoming', targetPhase: 9 },
      { id: 'f9_traversing', titleFa: 'پیمایش', titleEn: 'Traversing & Coordinate Adjustment', status: 'upcoming', targetPhase: 9 },
      { id: 'f9_route', titleFa: 'نقشهبرداری مسیر', titleEn: 'Route & Curve Layout', status: 'upcoming', targetPhase: 9 },
      { id: 'f9_building', titleFa: 'نقشهبرداری ساختمانی', titleEn: 'Construction & As-Built Layout', status: 'upcoming', targetPhase: 9 },
      { id: 'f9_geodetic', titleFa: 'نقشهبرداری ژئودتیک', titleEn: 'Geodetic Surveying & Map Projections', status: 'upcoming', targetPhase: 9 },
      { id: 'f9_gnss', titleFa: 'GPS و GNSS', titleEn: 'GPS / GNSS & RTK Positioning', status: 'upcoming', targetPhase: 9 },
      { id: 'f9_photogram', titleFa: 'فتوگرامتری', titleEn: 'Photogrammetry & UAV Mapping', status: 'upcoming', targetPhase: 9 },
      { id: 'f9_gis', titleFa: 'GIS', titleEn: 'Geographic Information Systems', status: 'upcoming', targetPhase: 9 },
      { id: 'f9_volumes', titleFa: 'محاسبات مساحت و حجم عملیات خاکی', titleEn: 'Area & Earthwork Volume Calculations', status: 'upcoming', targetPhase: 9 },
    ],
    canonicalAssets: [],
  },
  {
    id: 'fac10',
    num: 10,
    code: 'CE-950',
    titleFa: 'مدیریت ساخت و اجرا',
    titleEn: 'Construction Engineering & Management',
    summaryFa:
      'اصول اجرای ساختمان، برنامه‌ریزی و کنترل پروژه (CPM/PERT/EVM)، متره و برآورد، صورت‌وضعیت، مدیریت هزینه و منابع، ایمنی کارگاه و BIM.',
    summaryEn:
      'Building construction practices, scheduling & control (CPM/PERT/EVM), quantity take-off, progress billing, cost & resource management, site safety, QA/QC, and BIM.',
    accentColor: 'amber',
    readiness: 'roadmap',
    targetPhase: 9,
    subtopics: [
      { id: 'f10_execution', titleFa: 'اصول اجرای ساختمان', titleEn: 'Building Construction Methods', status: 'upcoming', targetPhase: 9 },
      { id: 'f10_pm', titleFa: 'مدیریت پروژه', titleEn: 'Project Management & Contracts', status: 'upcoming', targetPhase: 9 },
      { id: 'f10_planning', titleFa: 'برنامهریزی پروژه', titleEn: 'Project Scheduling (CPM / PERT)', status: 'upcoming', targetPhase: 9 },
      { id: 'f10_control', titleFa: 'کنترل پروژه', titleEn: 'Project Control (Earned Value EVM)', status: 'upcoming', targetPhase: 9 },
      { id: 'f10_takeoff', titleFa: 'متره و برآورد', titleEn: 'Quantity Take-Off & Cost Estimation', status: 'upcoming', targetPhase: 9 },
      { id: 'f10_billing', titleFa: 'صورتوضعیت', titleEn: 'Progress Billing & Adjustments', status: 'upcoming', targetPhase: 9 },
      { id: 'f10_cost', titleFa: 'مدیریت هزینه', titleEn: 'Cost & Cash-Flow Management', status: 'upcoming', targetPhase: 9 },
      { id: 'f10_resources', titleFa: 'مدیریت منابع', titleEn: 'Resource Leveling & Allocation', status: 'upcoming', targetPhase: 9 },
      { id: 'f10_hse', titleFa: 'ایمنی کارگاه', titleEn: 'Site Safety (HSE)', status: 'upcoming', targetPhase: 9 },
      { id: 'f10_qc', titleFa: 'کنترل کیفیت', titleEn: 'Construction QA / QC', status: 'upcoming', targetPhase: 9 },
      { id: 'f10_equipment', titleFa: 'ماشینآلات ساختمانی', titleEn: 'Construction Equipment Productivity', status: 'upcoming', targetPhase: 9 },
      { id: 'f10_modern', titleFa: 'فناوریهای نوین ساخت', titleEn: 'BIM, Modular & Industrialized Building', status: 'upcoming', targetPhase: 9 },
    ],
    canonicalAssets: [],
  },
  {
    id: 'fac11',
    num: 11,
    code: 'CE-990',
    titleFa: 'سازه‌های خاص',
    titleEn: 'Special Structures (Bridges, Tunnels & Tall Buildings)',
    summaryFa:
      'پل‌سازی و طراحی مقدماتی پل، تونل و سازه‌های زیرزمینی، ساختمان‌های بلندمرتبه، سازه‌های صنعتی، دریایی و مهندسی سواحل.',
    summaryEn:
      'Bridge engineering, tunnels & underground structures, tall buildings, industrial facilities, offshore structures, coastal engineering, and special shells/spatial structures.',
    accentColor: 'violet',
    readiness: 'roadmap',
    targetPhase: 10,
    subtopics: [
      { id: 'f11_bridges', titleFa: 'پلسازی', titleEn: 'Bridge Engineering Systems', status: 'upcoming', targetPhase: 10 },
      { id: 'f11_bridge_design', titleFa: 'طراحی مقدماتی پل', titleEn: 'Preliminary Bridge Design', status: 'upcoming', targetPhase: 10 },
      { id: 'f11_tunnels', titleFa: 'تونل', titleEn: 'Tunnel Engineering', status: 'upcoming', targetPhase: 10 },
      { id: 'f11_underground', titleFa: 'سازههای زیرزمینی', titleEn: 'Underground Structures', status: 'upcoming', targetPhase: 10 },
      { id: 'f11_tall', titleFa: 'سازههای بلند', titleEn: 'Tall Buildings & Lateral Systems', status: 'upcoming', targetPhase: 10 },
      { id: 'f11_industrial', titleFa: 'سازههای صنعتی', titleEn: 'Industrial Structures & Crane Girders', status: 'upcoming', targetPhase: 10 },
      { id: 'f11_offshore', titleFa: 'سازههای دریایی', titleEn: 'Offshore & Marine Structures', status: 'upcoming', targetPhase: 10 },
      { id: 'f11_coastal', titleFa: 'مهندسی سواحل', titleEn: 'Coastal Engineering', status: 'upcoming', targetPhase: 10 },
      { id: 'f11_special', titleFa: 'سازههای خاص', titleEn: 'Shells, Domes & Cable/Membrane Structures', status: 'shared_tool', targetPhase: 10, linkedAssetId: 'f11_composite_adv' },
    ],
    canonicalAssets: [
      { id: 'f11_composite_adv', labelFa: 'مبحث پیشرفته: لمینت‌های کامپوزیت و خمش نامتقارن (مشترک)', labelEn: 'Advanced: Composite Laminae & Unsymmetrical Bending', badge: 'Shared Adv.', isPrimaryHome: false, target: { kind: 'advanced', topicId: 'composite_materials' } },
      { id: 'f11_frame2d_bridge', labelFa: 'مدل قاب پل و دهانه پیوسته در تحلیلگر دوبعدی (مشترک)', labelEn: 'Continuous Bridge Frame in 2D FEM Analyzer', badge: 'Shared FEM', isPrimaryHome: false, target: { kind: 'calculator', calcId: 'frame_2d' } },
    ],
  },
];

export function getFacultyById(id: string | null | undefined): UniversityFaculty {
  return UNIVERSITY_FACULTIES.find((f) => f.id === id) || UNIVERSITY_FACULTIES[0];
}

export function getFacultyStats() {
  const totalFaculties = UNIVERSITY_FACULTIES.length;
  const totalSubtopics = UNIVERSITY_FACULTIES.reduce((s, f) => s + f.subtopics.length, 0);
  const activeSubtopics = UNIVERSITY_FACULTIES.reduce(
    (s, f) => s + f.subtopics.filter((st) => st.status === 'active').length,
    0
  );
  const sharedToolSubtopics = UNIVERSITY_FACULTIES.reduce(
    (s, f) => s + f.subtopics.filter((st) => st.status === 'shared_tool').length,
    0
  );
  return {
    totalFaculties,
    totalSubtopics,
    activeSubtopics,
    sharedToolSubtopics,
    upcomingSubtopics: totalSubtopics - activeSubtopics - sharedToolSubtopics,
  };
}
