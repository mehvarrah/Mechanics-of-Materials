import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GraduationCap,
  Play,
  TableProperties,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { TextbookMath } from './TextbookMath';
import { FacultyCardHoverChrome, FacultyEmblemBadge } from './FacultyEmblem';
import { readLastStudiedLesson } from '../lib/study_progress';
import {
  UNIVERSITY_FACULTIES,
  getFacultyById,
  getFacultyStats,
  type FacultyId,
} from '../data/university_faculties';
import type { CalculatorId } from './EngineeringCalculatorsView';
import type { AnimationSceneId } from './StructuralAnimationStudio';
import type { AssignmentTab } from './NativeAssignmentsView';
import type { SpecialStructuresModeId } from '../lib/special_structures_calculator';
import type { SeismicModeId } from '../lib/seismic_calculator';
import type { WaterEnvModeId } from '../lib/water_env_calculator';

export interface HomeChapterSummary {
  id: string;
  num: number | null;
  faShort: string;
  enShort: string;
  subtitleFa?: string;
  subtitleEn?: string;
  done: number;
  total: number;
}

interface UniversityHomeViewProps {
  langMode: LangMode;
  heroAnimPhase: number;
  chapters: HomeChapterSummary[];
  totalModulesCount: number;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenCivilIntro: () => void;
  onOpenIntro: () => void;
  onOpenChaptersOverview: () => void;
  onOpenChapter: (chId: string) => void;
  onOpenCalculators: (
    calcId?: CalculatorId,
    opts?: {
      seismicMode?: SeismicModeId;
      waterMode?: WaterEnvModeId;
      specialMode?: SpecialStructuresModeId;
    }
  ) => void;
  onOpenAnimations: (sceneId?: AnimationSceneId) => void;
  onOpenAppendices: () => void;
  onOpenAssignments: (tab?: AssignmentTab) => void;
  onOpenAdvanced: () => void;
}

type FacultyCluster = 'all' | 'foundations' | 'structures' | 'infra' | 'mgmt_special';
type ObservatoryDiscipline = 'structures' | 'seismic' | 'infra' | 'special';

const CLUSTER_IDS: Record<Exclude<FacultyCluster, 'all'>, FacultyId[]> = {
  foundations: ['fac12'],
  structures: ['fac01', 'fac02', 'fac05', 'fac06', 'fac07'],
  infra: ['fac03', 'fac04', 'fac08'],
  mgmt_special: ['fac09', 'fac10', 'fac11'],
};

// Unified Academic Civil Engineering Palette — zero multi-color clutter across faculty cards
const UNIFIED_FACULTY_CODE = 'text-[#173B59] dark:text-[#E1AE5F]';
const UNIFIED_FACULTY_HOVER = 'hover:border-[#D49A42]/80 dark:hover:border-[#E1AE5F]/70';

export const UniversityHomeView: React.FC<UniversityHomeViewProps> = ({
  langMode,
  heroAnimPhase,
  chapters,
  totalModulesCount,
  onOpenFaculties,
  onOpenCivilIntro,
  onOpenIntro,
  onOpenChaptersOverview,
  onOpenChapter,
  onOpenCalculators,
  onOpenAnimations,
  onOpenAppendices,
  onOpenAssignments,
  onOpenAdvanced,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const [facultyCluster, setFacultyCluster] = useState<FacultyCluster>('all');
  const [observatory, setObservatory] = useState<ObservatoryDiscipline>('structures');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const stats = useMemo(() => getFacultyStats(), []);
  const completedModulesCount = useMemo(
    () => chapters.reduce((sum, ch) => sum + ch.done, 0),
    [chapters]
  );

  const lastStudied = useMemo(() => readLastStudiedLesson(), []);
  const lastStudiedFaculty = useMemo(
    () => (lastStudied ? getFacultyById(lastStudied.facultyId) : null),
    [lastStudied]
  );
  const lastStudiedSubtopic = useMemo(
    () =>
      lastStudiedFaculty && lastStudied
        ? lastStudiedFaculty.subtopics.find(
            (s) => s.lessonId === lastStudied.lessonId || s.id === lastStudied.lessonId
          )
        : null,
    [lastStudiedFaculty, lastStudied]
  );

  const visibleFaculties = useMemo(() => {
    if (facultyCluster === 'all') return UNIVERSITY_FACULTIES;
    const allowed = new Set<string>(CLUSTER_IDS[facultyCluster]);
    return UNIVERSITY_FACULTIES.filter((f) => allowed.has(f.id));
  }, [facultyCluster]);

  const obsData = useMemo(() => {
    const wave = Math.sin(heroAnimPhase * Math.PI * 2);
    const sway = wave * 12;

    switch (observatory) {
      case 'seismic':
        return {
          titleFa: 'دینامیک سازه، طیف طرح و ایزولاسیون لرزه‌ای',
          titleEn: 'Structural Dynamics, Response Spectra & Base Isolation',
          facCode: 'CE-700',
          eq: 'T_n = 2\\pi\\sqrt{\\dfrac{m}{k}} \\quad , \\quad V = \\dfrac{S_a(T_1)}{R/I}\\,W',
          actionFa: 'ورود به دانشکده زلزله',
          actionEn: 'Open Seismic Faculty',
          labFa: 'استودیوی دینامیک چوپرا',
          labEn: 'Chopra Dynamics Studio',
          onFaculty: () => onOpenFaculties('fac07'),
          onLab: () => onOpenCalculators('chopra_dynamics'),
          sway,
        };
      case 'infra':
        return {
          titleFa: 'ژئوتکنیک، هیدرولیک کانال و مهندسی راهسازی',
          titleEn: 'Geotechnics, Open-Channel Hydraulics & Highway Design',
          facCode: 'CE-300 · CE-400 · CE-800',
          eq: 'q_u = cN_c + qN_q + \\tfrac{1}{2}\\gamma B N_\\gamma \\quad , \\quad Q = \\dfrac{1}{n}AR^{2/3}S_0^{1/2}',
          actionFa: 'ورود به دانشکده آب',
          actionEn: 'Open Water Faculty',
          labFa: 'آزمایشگاه هیدرولیک',
          labEn: 'Hydraulics Lab',
          onFaculty: () => onOpenFaculties('fac08'),
          onLab: () => onOpenCalculators('water_env_lab', { waterMode: 'open_channel' }),
          sway,
        };
      case 'special':
        return {
          titleFa: 'پل‌های دهانه بلند، تونل Q-System و برج‌های بلند',
          titleEn: 'Long-Span Bridges, Tunnels & Tall Structures',
          facCode: 'CE-990',
          eq: 'Q = \\dfrac{RQD}{J_n}\\cdot\\dfrac{J_r}{J_a}\\cdot\\dfrac{J_w}{SRF} \\quad , \\quad M_u = 1.25M_{DC} + 1.75M_{LL+IM}',
          actionFa: 'دانشکده سازه‌های خاص',
          actionEn: 'Special Structures',
          labFa: 'آزمایشگاه پل و تونل',
          labEn: 'Special Structures Lab',
          onFaculty: () => onOpenFaculties('fac11'),
          onLab: () => onOpenCalculators('special_structures_lab', { specialMode: 'bridge_girder' }),
          sway,
        };
      default:
        return {
          titleFa: 'تحلیل قاب FEM، استاتیک، بتن‌آرمه و فولاد',
          titleEn: '2D Frame FEM, Statics, Concrete & Steel Design',
          facCode: 'CE-100 · CE-200',
          eq: '[K]\\{\\Delta\\} = \\{F\\} \\quad , \\quad \\sigma = \\dfrac{P}{A} \\pm \\dfrac{My}{I}',
          actionFa: 'ورود به تحلیل سازه',
          actionEn: 'Structural Analysis',
          labFa: 'تحلیلگر قاب دوبعدی',
          labEn: '2D Frame Analyzer',
          onFaculty: () => onOpenFaculties('fac02'),
          onLab: () => onOpenCalculators('frame_2d'),
          sway,
        };
    }
  }, [observatory, heroAnimPhase, onOpenFaculties, onOpenCalculators]);

  return (
    <div className="space-y-10 lg:space-y-14 pb-6">
      {/* =================================================================== */}
      {/* 1. GRAND ARCHITECTURAL UNIVERSITY ENTRANCE GRAPHIC HEADER           */}
      {/* =================================================================== */}
      <section className="relative overflow-hidden -mx-4 sm:mx-0 -mt-5 sm:mt-0 rounded-none sm:rounded-3xl bg-[#0F273B] border-b sm:border border-[#647783]/25 dark:border-[#243B4E] shadow-md">
        {/* Top Engineering Gold Architectural Hairline Accent */}
        <div
          className="h-[3px] w-full bg-gradient-to-l from-[#D49A42] via-[#E6BA72] to-[#173B59]"
          aria-hidden="true"
        />

        {/* Mobile Full-Width Panoramic Visual Crest (< lg): spans 100% edge-to-edge cleanly */}
        <div className="relative lg:hidden h-56 sm:h-72 w-full overflow-hidden bg-[#0F273B]">
          {!heroImgFailed ? (
            <img
              src="/images/civil_campus_panorama.jpg"
              alt={
                uiLang === 'fa'
                  ? 'نمای پانورامای پل کابلی و پردیس مدرن دانشگاه مهندسی عمران'
                  : 'Panoramic view of the cable-stayed bridge and modern Civil Engineering University campus'
              }
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#173B59] via-[#102B42] to-[#0B1E2E]" />
          )}
          {/* Smooth bottom fade into petroleum navy body & subtle golden corner drafting marks */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0F273B] via-[#0F273B]/20 to-[#0B1E2E]/25"
            aria-hidden="true"
          />
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none opacity-40"
            viewBox="0 0 600 260"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line x1="18" y1="18" x2="64" y2="18" stroke="#D49A42" strokeWidth="1.2" />
            <line x1="18" y1="18" x2="18" y2="50" stroke="#D49A42" strokeWidth="1.2" />
            <line x1="582" y1="18" x2="536" y2="18" stroke="#D49A42" strokeWidth="1.2" />
            <line x1="582" y1="18" x2="582" y2="50" stroke="#D49A42" strokeWidth="1.2" />
          </svg>
        </div>

        {/* Desktop Full-Bleed 100% Edge-to-Edge Architectural Graphic Stage (lg+) */}
        <div className="relative">
          {/* Desktop Continuous Panoramic Background */}
          <div className="hidden lg:block absolute inset-0 overflow-hidden" aria-hidden="true">
            {!heroImgFailed ? (
              <img
                src="/images/civil_campus_panorama.jpg"
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className={`w-full h-full object-cover object-center ${
                  isRtl ? '-scale-x-100' : ''
                }`}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#173B59] via-[#102B42] to-[#0B1E2E]" />
            )}

            {/* Smooth Translucent Petroleum-Navy Scrim (preserves full 100% panoramic depth while guaranteeing WCAG AA text contrast) */}
            <div
              className={`absolute inset-0 ${
                isRtl
                  ? 'bg-[linear-gradient(270deg,rgba(11,30,46,0.92)_0%,rgba(15,39,59,0.82)_38%,rgba(15,39,59,0.48)_58%,rgba(15,39,59,0.14)_78%,rgba(11,28,43,0.08)_100%)]'
                  : 'bg-[linear-gradient(90deg,rgba(11,30,46,0.92)_0%,rgba(15,39,59,0.82)_38%,rgba(15,39,59,0.48)_58%,rgba(15,39,59,0.14)_78%,rgba(11,28,43,0.08)_100%)]'
              }`}
            />

            {/* Soft Top & Bottom Depth Vignette */}
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0B1E2E]/65 via-transparent to-[#0B1E2E]/30"
              aria-hidden="true"
            />

            {/* Bespoke Architectural Blueprint Geometry & Golden Elevation Drafting Lines */}
            <svg
              className={`absolute inset-0 w-full h-full pointer-events-none ${!isRtl ? '-scale-x-100' : ''}`}
              viewBox="0 0 1200 440"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <pattern id="hero-draft-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="#D49A42"
                    strokeOpacity="0.065"
                    strokeWidth="0.75"
                  />
                </pattern>
                <linearGradient id="hero-grid-mask-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="white" stopOpacity="0" />
                  <stop offset="48%" stopColor="white" stopOpacity="0.15" />
                  <stop offset="68%" stopColor="white" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="white" stopOpacity="1" />
                </linearGradient>
                <mask id="hero-grid-mask">
                  <rect width="1200" height="440" fill="url(#hero-grid-mask-grad)" />
                </mask>
              </defs>

              {/* Drafting Grid over Editorial Blueprint Side */}
              <rect width="1200" height="440" fill="url(#hero-draft-grid)" mask="url(#hero-grid-mask)" />

              {/* Subtle Golden Structural Arch Compass & Elevation Arcs */}
              <g stroke="#D49A42" fill="none" opacity="0.22">
                <circle cx="1095" cy="95" r="145" strokeWidth="0.9" strokeDasharray="4 5" />
                <circle cx="1095" cy="95" r="95" strokeWidth="0.8" />
                <line x1="720" y1="36" x2="1164" y2="36" strokeWidth="0.8" opacity="0.7" />
                <line x1="1164" y1="36" x2="1164" y2="112" strokeWidth="1.2" />
                <line x1="36" y1="36" x2="92" y2="36" strokeWidth="1.2" opacity="0.9" />
                <line x1="36" y1="36" x2="36" y2="92" strokeWidth="1.2" opacity="0.9" />
              </g>

              {/* Fine Architectural Truss Horizon Line Connecting Photo & Blueprint */}
              <line
                x1="640"
                y1="398"
                x2="1164"
                y2="398"
                stroke="#D49A42"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              <path
                d="M 1152 398 L 1164 398 L 1164 386"
                fill="none"
                stroke="#D49A42"
                strokeOpacity="0.55"
                strokeWidth="1.4"
              />
            </svg>
          </div>

          {/* Editorial Content Overlay Container */}
          <div className="relative z-10 px-5 sm:px-8 lg:px-12 pt-5 pb-7 sm:py-9 lg:py-12">
            <div className="lg:max-w-[54%] space-y-6">
              {/* Architectural University Crest + Clean Unboxed Identity Kicker */}
              <div className="flex items-center gap-3.5">
                <div
                  className="w-11 h-11 rounded-xl bg-[#173B59]/90 border border-[#D49A42]/45 flex items-center justify-center shrink-0 shadow-xs"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 36 36" className="w-6 h-6">
                    {/* Geometric Civil Engineering Crest: Cable-Stayed Pylon + Arch + Datum Base */}
                    <path
                      d="M 5 27 L 31 27"
                      stroke="#D49A42"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 8 27 Q 18 14 28 27"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M 18 7 L 18 27"
                      stroke="#D49A42"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 18 9 L 9 23 M 18 9 L 27 23 M 18 14 L 12 24 M 18 14 L 24 24"
                      stroke="#E5B567"
                      strokeWidth="1.15"
                      strokeLinecap="round"
                      opacity="0.85"
                    />
                  </svg>
                </div>

                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs sm:text-[13px] font-bold text-[#E6BA72]">
                    {uiLang === 'fa'
                      ? 'دانشگاه دیجیتال مهندسی عمران'
                      : 'Digital University of Civil Engineering'}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#C6D5E1] flex flex-wrap items-center gap-1.5">
                    <span>
                      {uiLang === 'fa' ? `${stats.totalFaculties} دانشکده تخصصی` : `${stats.totalFaculties} Specialized Faculties`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {uiLang === 'fa' ? 'آموزش تعاملی و آزمایشگاه‌های SI' : 'Interactive SI Labs & FEM'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Hero Display Headline */}
              <div className="space-y-3">
                <h1 className="text-2xl sm:text-4xl lg:text-[2.55rem] font-bold text-white leading-[1.32] ltr:tracking-tight [text-wrap:balance]">
                  {langMode === 'en'
                    ? 'The Complete Interactive Digital University of Civil Engineering'
                    : 'دانشگاه جامع و تعاملی مهندسی عمران'}
                </h1>

                {langMode === 'bi' && (
                  <p className="text-sm font-medium text-[#B8CAD8]" dir="ltr">
                    Civil Engineering Digital University
                  </p>
                )}

                <p className="text-[14px] sm:text-[15.5px] text-[#DCE6EE] leading-[1.9] max-w-xl">
                  {langMode === 'en'
                    ? 'Master every civil engineering discipline step by step—from Statics and Mechanics of Materials to Structural Analysis, Geotechnics, Highways, Concrete, Steel, Earthquake, and Water Engineering.'
                    : 'آموزش دقیق، شهودی و دانشگاهی از استاتیک و مقاومت مصالح تا تحلیل سازه، خاک و پی، راهسازی، بتن‌آرمه، سازه‌های فولادی، زلزله و آب — همراه با آزمایشگاه‌های محاسباتی و شبیه‌سازی سه‌بعدی.'}
                </p>
              </div>

              {/* Primary Gold CTA (#D49A42) + Secondary Architectural Navy/Glass CTA */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenFaculties(null)}
                  className="min-h-[46px] px-6 py-3 rounded-xl text-sm font-bold bg-[#D49A42] hover:bg-[#C08630] text-[#0F273B] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm whitespace-nowrap"
                >
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span>{t(`ورود به ${stats.totalFaculties} دانشکده`, `Explore ${stats.totalFaculties} Faculties`)}</span>
                  {isRtl ? (
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                  ) : (
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenCivilIntro}
                  className="min-h-[46px] px-5 py-3 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/18 text-white border border-white/25 backdrop-blur-xs transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <GraduationCap className="w-4 h-4 text-[#E6BA72] shrink-0" />
                  <span>{t('شروع از پایه (پیش‌فصل ۰)', 'Start From Zero (Pre-Ch. 0)')}</span>
                </button>
              </div>

              {/* Clean Single-Line Resume Strip (only when user has history) */}
              {lastStudied && lastStudiedFaculty && lastStudiedSubtopic && (
                <div className="pt-3.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="min-w-0 text-[#C6D5E1]">
                    <span className="font-semibold text-[#E6BA72]">
                      {uiLang === 'fa' ? 'ادامه آخرین مطالعه:' : 'Resume:'}{' '}
                    </span>
                    <span className="font-semibold text-white">
                      {langMode === 'en' ? lastStudiedSubtopic.titleEn : lastStudiedSubtopic.titleFa}
                    </span>
                    <span className="text-[#9AB1C2] ms-1.5 font-mono-tabular">
                      ({lastStudiedFaculty.code})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenFaculties(lastStudiedFaculty.id, lastStudied.lessonId)}
                    className="inline-flex items-center gap-1 font-bold text-[#E6BA72] hover:underline cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Play className="w-3 h-3 text-[#D49A42]" />
                    <span>{uiLang === 'fa' ? 'ادامه درس' : 'Resume'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Integrated Architectural Metrics Strip (4-Column Proof Bar at Base of Entrance Header) */}
        <div className="relative z-10 bg-[#0B1E2E]/90 border-t border-white/12 px-5 sm:px-8 lg:px-12 py-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-4 gap-x-6 lg:divide-x rtl:lg:divide-x-reverse lg:divide-white/12">
            <div className="lg:pe-4">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-white">
                {stats.totalFaculties}
              </div>
              <div className="text-[11px] sm:text-xs text-[#B4C6D4] mt-0.5">
                {t('دانشکده تخصصی عمران', 'Specialized Faculties')}
              </div>
            </div>
            <div className="lg:px-5">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-white">
                {stats.totalSubtopics}
              </div>
              <div className="text-[11px] sm:text-xs text-[#B4C6D4] mt-0.5">
                {t('سرفصل درسی ۱۶بخشی', '16-Section Curriculum Topics')}
              </div>
            </div>
            <div className="lg:px-5">
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#E6BA72]">
                27
              </div>
              <div className="text-[11px] sm:text-xs text-[#B4C6D4] mt-0.5">
                {t('آزمایشگاه محاسباتی و FEM', 'Interactive Solvers & 2D FEM')}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenFaculties('fac01')}
              className="text-start group cursor-pointer lg:ps-5"
            >
              <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-white group-hover:text-[#E6BA72] transition-colors">
                {totalModulesCount}
              </div>
              <div className="text-[11px] sm:text-xs text-[#B4C6D4] mt-0.5">
                {t(
                  `ماژول مقاومت مصالح در دانشکده ۱ (${completedModulesCount} تکمیل‌شده)`,
                  `Mechanics Modules in Fac. 1 (${completedModulesCount} done)`
                )}
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 1B. INTERACTIVE ENGINEERING OBSERVATORY (LIVE BLUEPRINT PREVIEW)    */}
      {/* =================================================================== */}
      <section className="rounded-2xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-4 sm:p-6 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-center">
          {/* Interactive Live Blueprint Canvas */}
          <div className="lg:col-span-7 rounded-xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0B1722] overflow-hidden">
            <svg viewBox="0 0 380 175" className="w-full h-44 sm:h-48 select-none" aria-label={obsData.titleEn}>
              <defs>
                <pattern id="uni-obs-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#647783" strokeOpacity="0.14" strokeWidth="0.8" />
                </pattern>
              </defs>
              <rect width="380" height="175" fill="url(#uni-obs-grid)" />

              {observatory === 'structures' && (
                <g>
                  <line x1="40" y1="150" x2="340" y2="150" stroke="#647783" strokeWidth="2" />
                  <line x1="75" y1="150" x2={75 + obsData.sway * 0.45} y2="56" stroke="#173B59" strokeWidth="4" />
                  <line x1="190" y1="150" x2={190 + obsData.sway * 0.45} y2="56" stroke="#173B59" strokeWidth="4" />
                  <line x1="305" y1="150" x2={305 + obsData.sway * 0.45} y2="56" stroke="#173B59" strokeWidth="4" />
                  <line
                    x1={75 + obsData.sway * 0.45}
                    y1="56"
                    x2={305 + obsData.sway * 0.45}
                    y2="56"
                    stroke="#173B59"
                    strokeWidth="4.5"
                  />
                  <path
                    d={`M ${75 + obsData.sway * 0.45} 56 Q ${132 + obsData.sway * 0.45} 106 ${190 + obsData.sway * 0.45} 56 Q ${248 + obsData.sway * 0.45} 106 ${305 + obsData.sway * 0.45} 56`}
                    fill="#173B59"
                    fillOpacity="0.14"
                    stroke="#2A6391"
                    strokeWidth="2"
                  />
                  {[95, 130, 165, 215, 250, 285].map((xPos) => (
                    <g key={xPos} transform={`translate(${obsData.sway * 0.45}, 0)`}>
                      <line x1={xPos} y1="26" x2={xPos} y2="48" stroke="#D49A42" strokeWidth="1.6" />
                      <polygon points={`${xPos},51 ${xPos - 3},45 ${xPos + 3},45`} fill="#D49A42" />
                    </g>
                  ))}
                </g>
              )}

              {observatory === 'seismic' && (
                <g>
                  <line x1="35" y1="154" x2="185" y2="154" stroke="#647783" strokeWidth="2" />
                  <rect x="75" y="143" width="70" height="9" rx="2" fill="#D49A42" fillOpacity="0.92" />
                  <line x1="82" y1="143" x2={82 + obsData.sway * 0.5} y2="107" stroke="#173B59" strokeWidth="3" />
                  <line x1="138" y1="143" x2={138 + obsData.sway * 0.5} y2="107" stroke="#173B59" strokeWidth="3" />
                  <line x1={80 + obsData.sway * 0.5} y1="107" x2={140 + obsData.sway * 0.5} y2="107" stroke="#173B59" strokeWidth="4" />

                  <line x1={82 + obsData.sway * 0.5} y1="107" x2={82 + obsData.sway * 1.0} y2="71" stroke="#173B59" strokeWidth="3" />
                  <line x1={138 + obsData.sway * 0.5} y1="107" x2={138 + obsData.sway * 1.0} y2="71" stroke="#173B59" strokeWidth="3" />
                  <line x1={80 + obsData.sway * 1.0} y1="71" x2={140 + obsData.sway * 1.0} y2="71" stroke="#173B59" strokeWidth="4" />

                  <line x1={82 + obsData.sway * 1.0} y1="71" x2={82 + obsData.sway * 1.35} y2="35" stroke="#173B59" strokeWidth="3" />
                  <line x1={138 + obsData.sway * 1.0} y1="71" x2={138 + obsData.sway * 1.35} y2="35" stroke="#173B59" strokeWidth="3" />
                  <line x1={80 + obsData.sway * 1.35} y1="35" x2={140 + obsData.sway * 1.35} y2="35" stroke="#173B59" strokeWidth="4" />

                  <line x1="210" y1="138" x2="355" y2="138" stroke="#647783" strokeWidth="1.5" />
                  <line x1="210" y1="138" x2="210" y2="34" stroke="#647783" strokeWidth="1.5" />
                  <path
                    d="M 210 106 L 232 52 L 278 52 Q 308 76 350 122"
                    fill="none"
                    stroke="#D49A42"
                    strokeWidth="2.5"
                  />
                  <circle cx={255 + obsData.sway * 1.1} cy="52" r="4" fill="#173B59" stroke="#D49A42" strokeWidth="1.5" />
                </g>
              )}

              {observatory === 'infra' && (
                <g>
                  <path d="M 28 64 L 58 136 L 152 136 L 182 64" fill="none" stroke="#647783" strokeWidth="3.5" />
                  <path
                    d={`M 42 ${96 + obsData.sway * 0.25} L 58 136 L 152 136 L 168 ${96 + obsData.sway * 0.25} Z`}
                    fill="#173B59"
                    fillOpacity="0.22"
                    stroke="#173B59"
                    strokeWidth="2"
                  />
                  <path d="M 225 40 L 238 40 L 246 136 L 218 136 Z" fill="#647783" />
                  <line x1="205" y1="136" x2="355" y2="136" stroke="#647783" strokeWidth="2" />
                  <polygon points="246,136 292,136 246,62" fill="#D49A42" fillOpacity="0.24" stroke="#D49A42" strokeWidth="1.8" />
                  <line x1="246" y1="62" x2="352" y2="62" stroke="#D49A42" strokeWidth="1.5" strokeDasharray="4 3" />
                </g>
              )}

              {observatory === 'special' && (
                <g>
                  <line x1="20" y1="120" x2="360" y2="120" stroke="#173B59" strokeWidth="4" />
                  <line x1="108" y1="36" x2="108" y2="154" stroke="#647783" strokeWidth="4" />
                  <line x1="272" y1="36" x2="272" y2="154" stroke="#647783" strokeWidth="4" />
                  {[42, 72, 144, 174].map((x) => (
                    <line key={`l-${x}`} x1="108" y1="40" x2={x} y2="118" stroke="#647783" strokeWidth="1.4" />
                  ))}
                  {[206, 236, 308, 338].map((x) => (
                    <line key={`r-${x}`} x1="272" y1="40" x2={x} y2="118" stroke="#647783" strokeWidth="1.4" />
                  ))}
                  <g transform={`translate(${175 + obsData.sway * 2.2}, 105)`}>
                    <rect x="-18" y="0" width="36" height="11" rx="2" fill="#D49A42" />
                    <circle cx="-11" cy="13" r="3" fill="#173B59" />
                    <circle cx="11" cy="13" r="3" fill="#173B59" />
                  </g>
                </g>
              )}
            </svg>
          </div>

          {/* Discipline Switcher, Governing Equation & Quick Lab Launcher */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#647783] dark:text-[#94A8B6]">
                  {uiLang === 'fa' ? 'پیش‌نمایش زنده آزمایشگاه‌های مهندسی' : 'Live Engineering Lab Preview'}
                </span>
                <span className="font-mono-tabular text-[11px] font-bold text-[#D49A42] shrink-0" dir="ltr">
                  {obsData.facCode}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/15 dark:border-[#1E3549]">
                {(
                  [
                    { id: 'structures', fa: 'سازه', en: 'Struct' },
                    { id: 'seismic', fa: 'زلزله', en: 'Seismic' },
                    { id: 'infra', fa: 'زیربنا', en: 'Infra' },
                    { id: 'special', fa: 'پل و خاص', en: 'Bridges' },
                  ] as const
                ).map((tab) => {
                  const active = observatory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setObservatory(tab.id)}
                      className={`min-h-[38px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? 'bg-[#173B59] text-white shadow-xs'
                          : 'text-[#647783] dark:text-[#94A8B6] hover:text-[#173B59] dark:hover:text-white'
                      }`}
                    >
                      {uiLang === 'fa' ? tab.fa : tab.en}
                    </button>
                  );
                })}
              </div>

              <div className="text-sm font-bold text-[#173B59] dark:text-white">
                {uiLang === 'fa' ? obsData.titleFa : obsData.titleEn}
              </div>

              <div
                dir="ltr"
                className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] px-3 py-2.5 text-center text-[#173B59] dark:text-[#9AC0DC] overflow-x-auto"
              >
                <TextbookMath expr={obsData.eq} displayMode={false} size="xs" />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
              <button
                type="button"
                onClick={obsData.onFaculty}
                className="min-h-[40px] font-semibold text-[#173B59] dark:text-[#E1AE5F] hover:underline cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>{uiLang === 'fa' ? obsData.actionFa : obsData.actionEn}</span>
                {isRtl ? (
                  <ChevronLeft className="w-3.5 h-3.5 text-[#D49A42]" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-[#D49A42]" />
                )}
              </button>
              <button
                type="button"
                onClick={obsData.onLab}
                className="min-h-[40px] px-4 py-2 rounded-xl font-semibold bg-[#173B59] hover:bg-[#102B42] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {uiLang === 'fa' ? obsData.labFa : obsData.labEn}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. CLEAN, UNCLUTTERED 11-FACULTY DIRECTORY                          */}
      {/* =================================================================== */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#173B59] dark:text-white">
              {t('دانشکده‌های دانشگاه عمران', `The ${stats.totalFaculties} Faculties`)}
            </h2>
            <p className="text-xs sm:text-sm text-[#647783] dark:text-[#94A8B6]">
              {t(
                'برای شروع یادگیری، دانشکده مورد نظر خود را انتخاب کنید.',
                'Select a faculty to enter its curriculum, 16-section lessons, and labs.'
              )}
            </p>
          </div>

          {/* Segmented Cluster Filter (Clean Horizontal Scroll on Mobile) */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] overflow-x-auto no-scrollbar max-w-full">
            {(
              [
                { id: 'all', fa: `همه (${stats.totalFaculties})`, en: `All (${stats.totalFaculties})` },
                { id: 'foundations', fa: 'ریاضیات و محاسبات', en: 'Math & Computing' },
                { id: 'structures', fa: 'سازه و زلزله', en: 'Structures' },
                { id: 'infra', fa: 'خاک، راه و آب', en: 'Geo & Infra' },
                { id: 'mgmt_special', fa: 'اجرا و خاص', en: 'Mgmt & Special' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFacultyCluster(btn.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  facultyCluster === btn.id
                    ? 'bg-[#173B59] text-white shadow-xs'
                    : 'text-[#647783] dark:text-[#94A8B6] hover:text-[#173B59] dark:hover:text-white'
                }`}
              >
                {uiLang === 'fa' ? btn.fa : btn.en}
              </button>
            ))}
          </div>
        </div>

        {/* Architectural Civil Engineering Faculty Entry Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {visibleFaculties.map((fac) => {
            const activeLessons = fac.subtopics.filter((s) => s.status !== 'upcoming').length;
            const totalLessons = fac.subtopics.length;
            const readinessRatio = totalLessons > 0 ? Math.round((activeLessons / totalLessons) * 100) : 0;

            return (
              <button
                key={fac.id}
                type="button"
                onClick={() => onOpenFaculties(fac.id)}
                className={`group relative overflow-hidden text-start bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] ${UNIFIED_FACULTY_HOVER} rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_14px_30px_-14px_rgba(15,39,59,0.2)] dark:hover:shadow-[0_16px_32px_-14px_rgba(0,0,0,0.55)] cursor-pointer shadow-xs motion-reduce:transform-none`}
              >
                <FacultyCardHoverChrome isRtl={isRtl} />

                <div className="relative z-10 space-y-3.5">
                  {/* Emblem Medallion + Clean Unboxed Metadata */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <FacultyEmblemBadge facultyId={fac.id} size="md" />
                      <div className="min-w-0 space-y-0.5">
                        <div className={`text-xs font-mono-tabular font-bold ${UNIFIED_FACULTY_CODE}`}>
                          {String(fac.num).padStart(2, '0')} · {fac.code}
                        </div>
                        <div className="text-[11px] font-mono-tabular text-[#647783] dark:text-[#94A8B6]">
                          {totalLessons} {uiLang === 'fa' ? 'سرفصل درسی' : 'lessons'}
                          <span aria-hidden="true"> · </span>
                          {fac.canonicalAssets.length} {uiLang === 'fa' ? 'منبع' : 'assets'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Faculty Title & Summary */}
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#173B59] dark:text-white group-hover:text-[#1F4E75] dark:group-hover:text-[#E1AE5F] transition-colors leading-snug">
                      {langMode === 'en' ? fac.titleEn : fac.titleFa}
                    </h3>
                    {langMode === 'bi' && (
                      <div className="text-xs text-[#647783] dark:text-[#94A8B6] truncate" dir="ltr">
                        {fac.titleEn}
                      </div>
                    )}
                    <p className="text-[13px] sm:text-sm text-[#1A242D]/80 dark:text-[#CBD6DF] leading-[1.8] line-clamp-2 pt-0.5">
                      {langMode === 'en' ? fac.summaryEn : fac.summaryFa}
                    </p>
                  </div>
                </div>

                {/* Footer Action Strip with Subtle Readiness Line */}
                <div className="relative z-10 space-y-2.5 pt-1">
                  <svg
                    viewBox="0 0 100 2"
                    preserveAspectRatio="none"
                    className="w-full h-[2px] rounded-full overflow-hidden block"
                    aria-hidden="true"
                  >
                    <rect
                      x="0"
                      y="0"
                      width="100"
                      height="2"
                      className="fill-[#647783]/15 dark:fill-[#243B4E]"
                    />
                    <rect
                      x={isRtl ? 100 - Math.max(readinessRatio, 12) : 0}
                      y="0"
                      width={Math.max(readinessRatio, 12)}
                      height="2"
                      className="fill-[#D49A42] dark:fill-[#E1AE5F] opacity-75 group-hover:opacity-100 transition-opacity duration-200"
                    />
                  </svg>

                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F]">
                    <span className="transition-colors group-hover:text-[#0F273B] dark:group-hover:text-[#ECC789]">
                      {uiLang === 'fa' ? 'ورود به دانشکده' : 'Open Faculty'}
                    </span>
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#F4F6F8] dark:bg-[#0D1C29] border border-[#647783]/18 dark:border-[#243B4E] group-hover:bg-[#173B59] group-hover:border-[#173B59] dark:group-hover:bg-[#D49A42] dark:group-hover:border-[#D49A42] transition-colors duration-200">
                      {isRtl ? (
                        <ArrowLeft className="w-3.5 h-3.5 text-[#D49A42] group-hover:text-white dark:group-hover:text-[#0F273B] transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transform-none" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-[#D49A42] group-hover:text-white dark:group-hover:text-[#0F273B] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none" />
                      )}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. UNIFIED LABS, TOOLS & QUICK REFERENCES STRIP                     */}
      {/* =================================================================== */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-white">
            {t('آزمایشگاه‌ها و ابزارهای کاربردی', 'Labs & Quick Tools')}
          </h2>
          <p className="text-xs sm:text-sm text-[#647783] dark:text-[#94A8B6]">
            {t(
              'دسترسی مستقیم به ماشین‌حساب‌های مهندسی، شبیه‌ساز سه‌بعدی، آزمون‌ها و جداول مرجع.',
              'Direct access to engineering solvers, 3D structural simulations, exams, and reference tables.'
            )}
          </p>
        </div>

        {/* Single Clean Hairline-Divided Bar (4 Core Tools — Navy & Gold Icon Pairing) */}
        <div className="rounded-2xl border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[#647783]/20 dark:divide-[#243B4E] overflow-hidden shadow-xs">
          <button
            type="button"
            onClick={() => onOpenCalculators()}
            className="text-start p-5 hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F]">
              <Calculator className="w-4 h-4 text-[#D49A42] shrink-0" />
              <span>{uiLang === 'fa' ? '۲۸ آزمایشگاه SI' : '28 SI Solvers'}</span>
            </div>
            <div className="text-sm font-bold text-[#173B59] dark:text-white">
              {t('ماشین‌حساب‌ها، قاب FEM و استودیو چوپرا', 'Calculators, 2D FEM & Chopra Studio')}
            </div>
            <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed">
              {t('تحلیل قاب، بتن، فولاد، خاک، زلزله و آب.', 'Frame FEM, concrete, steel, soil, seismic & water.')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenAnimations('tension_comp')}
            className="text-start p-5 hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F]">
              <Cpu className="w-4 h-4 text-[#D49A42] shrink-0" />
              <span>{uiLang === 'fa' ? 'شبیه‌ساز ۳بعدی' : '3D FEM Studio'}</span>
            </div>
            <div className="text-sm font-bold text-[#173B59] dark:text-white">
              {t('استودیو انیمیشن و شکست', '3D Fracture & Buckling')}
            </div>
            <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed">
              {t('تست کشش، ترک ۴۵ درجه تیر طره و منشور تنش.', 'Tension necking, cantilever fracture & section prism.')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenAssignments('solved')}
            className="text-start p-5 hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F]">
              <GraduationCap className="w-4 h-4 text-[#D49A42] shrink-0" />
              <span>{uiLang === 'fa' ? 'تمرین و ارزیابی' : 'Practice & Exams'}</span>
            </div>
            <div className="text-sm font-bold text-[#173B59] dark:text-white">
              {t('۳۴ مسئله حل‌شده و آزمون', '34 Problems & 5 Exams')}
            </div>
            <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed">
              {t('حل گام‌به‌گام تشریحی همراه با آزمون‌های نمره‌دار.', 'Worked solutions alongside interactive graded exams.')}
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenAppendices}
            className="text-start p-5 hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F]">
              <TableProperties className="w-4 h-4 text-[#D49A42] shrink-0" />
              <span>{uiLang === 'fa' ? 'جداول مهندسی' : 'Reference Tables'}</span>
            </div>
            <div className="text-sm font-bold text-[#173B59] dark:text-white">
              {t('ضمائم، پروفیل‌ها و فرمول‌ها', 'Appendices & W-Shapes')}
            </div>
            <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed">
              {t('جداول مقاطع فولادی، خواص مصالح و خیز تیرها.', 'Steel tables, material data & beam deflection guides.')}
            </p>
          </button>
        </div>

        {/* Quiet Quick Links Row for Foundation Resources inside Faculty 1 */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-1 text-xs text-[#647783] dark:text-[#94A8B6]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <button
              type="button"
              onClick={() => onOpenFaculties('fac01')}
              className="hover:text-[#173B59] dark:hover:text-[#E1AE5F] font-medium cursor-pointer transition-colors"
            >
              {t('دانشکده ۱: استاتیک و کل مقاومت مصالح (۱۶ فصل)', 'Faculty 1: Statics & Mechanics (16 Ch.)')}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenIntro}
              className="hover:text-[#173B59] dark:hover:text-[#E1AE5F] font-medium cursor-pointer transition-colors"
            >
              {t('مقدمه حسی مصالح', 'Intro to Mechanics')}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onOpenChapter('ch03')}
              className="hover:text-[#173B59] dark:hover:text-[#E1AE5F] font-medium cursor-pointer transition-colors"
            >
              {t('آزمایشگاه تنش–کرنش (σ–ε)', 'Stress-Strain Lab')}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenAdvanced}
              className="hover:text-[#173B59] dark:hover:text-[#E1AE5F] font-medium cursor-pointer transition-colors"
            >
              {t('۱۲ مبحث پیشرفته سازه', '12 Advanced Topics')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
