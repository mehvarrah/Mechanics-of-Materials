import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  Sparkles,
  TableProperties,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { TextbookMath } from './TextbookMath';
import {
  UNIVERSITY_FACULTIES,
  getFacultyStats,
  type FacultyId,
  type UniversityFaculty,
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

type FacultyCluster = 'all' | 'structures' | 'infra' | 'mgmt_special';
type ObservatoryDiscipline = 'structures' | 'seismic' | 'infra' | 'special';

const CLUSTER_IDS: Record<Exclude<FacultyCluster, 'all'>, FacultyId[]> = {
  structures: ['fac01', 'fac02', 'fac05', 'fac06', 'fac07'],
  infra: ['fac03', 'fac04', 'fac08'],
  mgmt_special: ['fac09', 'fac10', 'fac11'],
};

const CODE_TEXT_COLOR: Record<UniversityFaculty['accentColor'], string> = {
  teal: 'text-teal-700 dark:text-teal-400',
  sky: 'text-sky-700 dark:text-sky-400',
  amber: 'text-amber-700 dark:text-amber-400',
  emerald: 'text-emerald-700 dark:text-emerald-400',
  violet: 'text-violet-700 dark:text-violet-400',
  cyan: 'text-cyan-700 dark:text-cyan-400',
  rose: 'text-rose-700 dark:text-rose-400',
  indigo: 'text-indigo-700 dark:text-indigo-400',
  slate: 'text-slate-700 dark:text-slate-300',
};

const HOVER_BORDER_COLOR: Record<UniversityFaculty['accentColor'], string> = {
  teal: 'hover:border-teal-600 dark:hover:border-teal-500',
  sky: 'hover:border-sky-600 dark:hover:border-sky-500',
  amber: 'hover:border-amber-600 dark:hover:border-amber-500',
  emerald: 'hover:border-emerald-600 dark:hover:border-emerald-500',
  violet: 'hover:border-violet-600 dark:hover:border-violet-500',
  cyan: 'hover:border-cyan-600 dark:hover:border-cyan-500',
  rose: 'hover:border-rose-600 dark:hover:border-rose-500',
  indigo: 'hover:border-indigo-600 dark:hover:border-indigo-500',
  slate: 'hover:border-slate-500 dark:hover:border-slate-400',
};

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
  const [showExpandedChapters, setShowExpandedChapters] = useState<boolean>(false);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const stats = useMemo(() => getFacultyStats(), []);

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
          labFa: 'آزمایشگاه زلزله (ابزار ۲۳)',
          labEn: 'Seismic Lab (Tool 23)',
          onFaculty: () => onOpenFaculties('fac07'),
          onLab: () => onOpenCalculators('seismic_lab', { seismicMode: 'sdof_vibration' }),
          sway,
        };
      case 'infra':
        return {
          titleFa: 'ژئوتکنیک، هیدرولیک کانال، لوله‌ها و راهسازی',
          titleEn: 'Geotechnics, Open-Channel Hydraulics & Highway Curves',
          facCode: 'CE-300 · CE-400 · CE-800',
          eq: 'q_u = cN_c + qN_q + \\tfrac{1}{2}\\gamma B N_\\gamma \\quad , \\quad Q = \\dfrac{1}{n}AR^{2/3}S_0^{1/2}',
          actionFa: 'دانشکده آب و محیط‌زیست',
          actionEn: 'Open Water Faculty',
          labFa: 'آزمایشگاه آب (ابزار ۲۴)',
          labEn: 'Water Lab (Tool 24)',
          onFaculty: () => onOpenFaculties('fac08'),
          onLab: () => onOpenCalculators('water_env_lab', { waterMode: 'open_channel' }),
          sway,
        };
      case 'special':
        return {
          titleFa: 'پل‌های دهانه بلند، تونل Q-System، برج و سازه دریایی',
          titleEn: 'Long-Span Bridges, Q-System Tunnels, Tall Towers & Offshore',
          facCode: 'CE-990',
          eq: 'Q = \\dfrac{RQD}{J_n}\\cdot\\dfrac{J_r}{J_a}\\cdot\\dfrac{J_w}{SRF} \\quad , \\quad M_u = 1.25M_{DC} + 1.75M_{LL+IM}',
          actionFa: 'دانشکده سازه‌های خاص',
          actionEn: 'Open Special Structures',
          labFa: 'آزمایشگاه سازه‌های خاص (۲۷)',
          labEn: 'Special Structures Lab (27)',
          onFaculty: () => onOpenFaculties('fac11'),
          onLab: () => onOpenCalculators('special_structures_lab', { specialMode: 'bridge_girder' }),
          sway,
        };
      default:
        return {
          titleFa: 'تحلیل قاب FEM، بتن‌آرمه، فولاد و مقاومت مصالح',
          titleEn: '2D Frame FEM, Reinforced Concrete, Steel & Mechanics',
          facCode: 'CE-100 · CE-200 · CE-500 · CE-600',
          eq: '[K]\\{\\Delta\\} = \\{F\\} \\quad , \\quad \\sigma = \\dfrac{P}{A} \\pm \\dfrac{My}{I}',
          actionFa: 'دانشکده تحلیل سازه',
          actionEn: 'Open Structural Faculty',
          labFa: 'تحلیلگر قاب دوبعدی (FEM)',
          labEn: '2D Frame FEM Analyzer',
          onFaculty: () => onOpenFaculties('fac02'),
          onLab: () => onOpenCalculators('frame_2d'),
          sway,
        };
    }
  }, [observatory, heroAnimPhase, onOpenFaculties, onOpenCalculators]);

  const displayedChapters = showExpandedChapters ? chapters : chapters.slice(0, 8);

  return (
    <div className="space-y-10">
      {/* =================================================================== */}
      {/* 1. UNIVERSITY HERO & INTERACTIVE MULTI-DISCIPLINE OBSERVATORY       */}
      {/* =================================================================== */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-stretch">
          {/* Hero Narrative & Primary Entry */}
          <div className="xl:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="text-xs font-semibold text-teal-700 dark:text-teal-400 flex flex-wrap items-center gap-2">
                <span>{uiLang === 'fa' ? 'دانشگاه دیجیتال مهندسی عمران' : 'Civil Engineering Digital University'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {uiLang === 'fa' ? '۱۱ دانشکده تخصصی' : '11 Faculties'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {uiLang === 'fa' ? '۲۷ آزمایشگاه محاسباتی' : '27 Engineering Solvers'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-slate-900 dark:text-white leading-[1.28] [text-wrap:balance]">
                {langMode === 'en'
                  ? 'The Complete Interactive Digital University of Civil Engineering'
                  : 'دانشگاه جامع و تعاملی مهندسی عمران'}
              </h1>

              {langMode === 'bi' && (
                <p className="text-sm font-medium text-teal-700 dark:text-teal-400" dir="ltr">
                  Civil Engineering Digital University · 11 Faculties, 168 Curriculum Subtopics & 27 Live Solvers
                </p>
              )}

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {langMode === 'en'
                  ? 'Built upon a complete interactive Mechanics of Materials foundation, this digital university unifies 11 civil engineering faculties—spanning Statics, Structural Analysis, Geotechnics, Highways, Concrete, Steel, Earthquake Dynamics, Hydraulics, Surveying, Construction Management, and Special Structures.'
                  : 'پلتفرم یکپارچه آموزش و محاسبات مهندسی عمران از پایه استاتیک و مقاومت مصالح تا تحلیل سازه، مکانیک خاک و پی، راهسازی، بتن‌آرمه، فولاد، مهندسی زلزله، آب و محیط‌زیست، نقشه‌برداری، مدیریت ساخت و سازه‌های خاص — همراه با دروس ۱۶بخشی دوزبانه، دیاگرام‌های زنده و ۲۷ ابزار تحلیلی استاندارد SI.'}
              </p>
            </div>

            {/* Clean Action Hierarchy: Primary Faculties + Freshman Pre-Chapter 0 + Solvers */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenFaculties(null)}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Building2 className="w-4 h-4" />
                <span>{t('ورود به ۱۱ دانشکده تخصصی', 'Explore 11 Faculties')}</span>
                {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={onOpenCivilIntro}
                className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <GraduationCap className="w-4 h-4" />
                <span>{t('پیش‌فصل ۰: تازه از دبیرستان اومدی؟ عمران چیست؟', 'Pre-Ch. 0: New From High School?')}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenCalculators()}
                className="px-4 py-2.5 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:border-teal-600 dark:hover:border-teal-500 text-slate-800 dark:text-slate-100 transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Calculator className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <span>{t('۲۷ آزمایشگاه و قاب FEM', '27 Solvers & 2D FEM')}</span>
              </button>
            </div>
          </div>

          {/* Right Stage: Interactive Multi-Discipline Blueprint Observatory */}
          <div className="xl:col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0C161A] p-4 gap-3">
            {/* Discipline Switcher Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-1 p-1 rounded-lg bg-slate-200/75 dark:bg-slate-800/80">
              {(
                [
                  { id: 'structures', fa: 'سازه و FEM', en: 'Structures' },
                  { id: 'seismic', fa: 'زلزله و دینامیک', en: 'Seismic' },
                  { id: 'infra', fa: 'خاک، راه و آب', en: 'Geo & Water' },
                  { id: 'special', fa: 'پل، تونل و برج', en: 'Bridges & Tall' },
                ] as const
              ).map((tab) => {
                const active = observatory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setObservatory(tab.id)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'bg-white dark:bg-[#111D22] text-teal-700 dark:text-teal-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {uiLang === 'fa' ? tab.fa : tab.en}
                  </button>
                );
              })}
            </div>

            {/* Live Engineering Blueprint SVG */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#091216] overflow-hidden">
              <svg viewBox="0 0 380 185" className="w-full h-44 select-none" aria-label={obsData.titleEn}>
                {/* Subtle Engineering Grid */}
                <defs>
                  <pattern id="uni-obs-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.07" strokeWidth="0.8" />
                  </pattern>
                </defs>
                <rect width="380" height="185" fill="url(#uni-obs-grid)" className="text-slate-500" />

                {observatory === 'structures' && (
                  <g>
                    {/* 2-Bay Portal Frame + Live Bending Moment Envelope */}
                    <line x1="40" y1="158" x2="340" y2="158" stroke="#64748B" strokeWidth="2" />
                    {/* Columns */}
                    <line x1="75" y1="158" x2={75 + obsData.sway * 0.45} y2="62" stroke="#0F766E" strokeWidth="4" />
                    <line x1="190" y1="158" x2={190 + obsData.sway * 0.45} y2="62" stroke="#0F766E" strokeWidth="4" />
                    <line x1="305" y1="158" x2={305 + obsData.sway * 0.45} y2="62" stroke="#0F766E" strokeWidth="4" />
                    {/* Girders */}
                    <line
                      x1={75 + obsData.sway * 0.45}
                      y1="62"
                      x2={305 + obsData.sway * 0.45}
                      y2="62"
                      stroke="#0F766E"
                      strokeWidth="4.5"
                    />
                    {/* Parabolic Bending Moment Shaded Curve */}
                    <path
                      d={`M ${75 + obsData.sway * 0.45} 62 Q ${132 + obsData.sway * 0.45} 112 ${190 + obsData.sway * 0.45} 62 Q ${248 + obsData.sway * 0.45} 112 ${305 + obsData.sway * 0.45} 62`}
                      fill="#0EA5E9"
                      fillOpacity="0.18"
                      stroke="#0284C7"
                      strokeWidth="2"
                    />
                    {/* Distributed Load Arrows */}
                    {[95, 130, 165, 215, 250, 285].map((xPos) => (
                      <g key={xPos} transform={`translate(${obsData.sway * 0.45}, 0)`}>
                        <line x1={xPos} y1="30" x2={xPos} y2="54" stroke="#D97706" strokeWidth="1.5" />
                        <polygon points={`${xPos},57 ${xPos - 3},51 ${xPos + 3},51`} fill="#D97706" />
                      </g>
                    ))}
                    <text x="190" y="22" textAnchor="middle" fontSize="10" fontWeight="700" fill="#D97706">
                      w (UDL) · BMD / SFD / FEM 2D
                    </text>
                  </g>
                )}

                {observatory === 'seismic' && (
                  <g>
                    {/* Base Isolator Pad + 3-Story Swaying Tower + Response Spectrum */}
                    <line x1="35" y1="162" x2="185" y2="162" stroke="#64748B" strokeWidth="2" />
                    <rect x="75" y="151" width="70" height="9" rx="2" fill="#E11D48" fillOpacity="0.85" />
                    {/* 3-Story Frame */}
                    <line x1="82" y1="151" x2={82 + obsData.sway * 0.5} y2="115" stroke="#0F766E" strokeWidth="3" />
                    <line x1="138" y1="151" x2={138 + obsData.sway * 0.5} y2="115" stroke="#0F766E" strokeWidth="3" />
                    <line x1={80 + obsData.sway * 0.5} y1="115" x2={140 + obsData.sway * 0.5} y2="115" stroke="#0F766E" strokeWidth="4" />

                    <line x1={82 + obsData.sway * 0.5} y1="115" x2={82 + obsData.sway * 1.0} y2="79" stroke="#0F766E" strokeWidth="3" />
                    <line x1={138 + obsData.sway * 0.5} y1="115" x2={138 + obsData.sway * 1.0} y2="79" stroke="#0F766E" strokeWidth="3" />
                    <line x1={80 + obsData.sway * 1.0} y1="79" x2={140 + obsData.sway * 1.0} y2="79" stroke="#0F766E" strokeWidth="4" />

                    <line x1={82 + obsData.sway * 1.0} y1="79" x2={82 + obsData.sway * 1.35} y2="43" stroke="#0F766E" strokeWidth="3" />
                    <line x1={138 + obsData.sway * 1.0} y1="79" x2={138 + obsData.sway * 1.35} y2="43" stroke="#0F766E" strokeWidth="3" />
                    <line x1={80 + obsData.sway * 1.35} y1="43" x2={140 + obsData.sway * 1.35} y2="43" stroke="#0F766E" strokeWidth="4" />

                    {/* Response Spectrum Plot */}
                    <line x1="210" y1="145" x2="355" y2="145" stroke="#64748B" strokeWidth="1.5" />
                    <line x1="210" y1="145" x2="210" y2="38" stroke="#64748B" strokeWidth="1.5" />
                    <path
                      d="M 210 112 L 232 58 L 278 58 Q 308 82 350 128"
                      fill="none"
                      stroke="#E11D48"
                      strokeWidth="2.5"
                    />
                    <circle cx={255 + obsData.sway * 1.1} cy="58" r="4" fill="#E11D48" />
                    <text x="282" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#E11D48">
                      Sa(T) Spectrum · MDOF
                    </text>
                  </g>
                )}

                {observatory === 'infra' && (
                  <g>
                    {/* Open Channel Trapezoidal Cross-Section + Retaining Wall & Slip Wedge */}
                    <path
                      d="M 28 70 L 58 142 L 152 142 L 182 70"
                      fill="none"
                      stroke="#475569"
                      strokeWidth="3.5"
                    />
                    <path
                      d={`M 42 ${102 + obsData.sway * 0.25} L 58 142 L 152 142 L 168 ${102 + obsData.sway * 0.25} Z`}
                      fill="#06B6D4"
                      fillOpacity="0.28"
                      stroke="#0891B2"
                      strokeWidth="2"
                    />
                    <text x="105" y="162" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0891B2">
                      Manning Fr · Hydraulics
                    </text>

                    {/* Retaining Wall + Soil Pressure Wedge */}
                    <path d="M 225 46 L 238 46 L 246 142 L 218 142 Z" fill="#64748B" />
                    <line x1="205" y1="142" x2="355" y2="142" stroke="#475569" strokeWidth="2" />
                    <polygon points="246,142 292,142 246,68" fill="#D97706" fillOpacity="0.25" stroke="#D97706" strokeWidth="1.8" />
                    <line x1="246" y1="68" x2="352" y2="68" stroke="#D97706" strokeWidth="1.5" strokeDasharray="4 3" />
                    <text x="292" y="162" textAnchor="middle" fontSize="10" fontWeight="700" fill="#D97706">
                      Rankine Ka · Bearing
                    </text>
                  </g>
                )}

                {observatory === 'special' && (
                  <g>
                    {/* Cable-Stayed / Suspension Bridge + Rock Tunnel Arch */}
                    <line x1="20" y1="126" x2="360" y2="126" stroke="#0F766E" strokeWidth="4" />
                    {/* Towers */}
                    <line x1="108" y1="42" x2="108" y2="162" stroke="#475569" strokeWidth="4" />
                    <line x1="272" y1="42" x2="272" y2="162" stroke="#475569" strokeWidth="4" />
                    {/* Stay Cables */}
                    {[42, 72, 144, 174].map((x) => (
                      <line key={`l-${x}`} x1="108" y1="46" x2={x} y2="124" stroke="#7C3AED" strokeWidth="1.4" />
                    ))}
                    {[206, 236, 308, 338].map((x) => (
                      <line key={`r-${x}`} x1="272" y1="46" x2={x} y2="124" stroke="#7C3AED" strokeWidth="1.4" />
                    ))}
                    {/* Moving HL-93 Truck Indicator */}
                    <g transform={`translate(${175 + obsData.sway * 2.2}, 111)`}>
                      <rect x="-18" y="0" width="36" height="11" rx="2" fill="#D97706" />
                      <circle cx="-11" cy="13" r="3" fill="#0F172A" />
                      <circle cx="11" cy="13" r="3" fill="#0F172A" />
                    </g>
                    <text x="190" y="28" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7C3AED">
                      HL-93 Bridge · Q-Tunnel · Tall Wind
                    </text>
                  </g>
                )}
              </svg>
            </div>

            {/* Governing Equation & Launch Bar */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-800 dark:text-slate-100 truncate">
                  {uiLang === 'fa' ? obsData.titleFa : obsData.titleEn}
                </span>
                <span className="font-mono-tabular text-[11px] font-semibold text-teal-700 dark:text-teal-400 shrink-0" dir="ltr">
                  {obsData.facCode}
                </span>
              </div>

              <div
                dir="ltr"
                className="rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 px-3 py-2 text-center text-teal-800 dark:text-teal-300 overflow-x-auto"
              >
                <TextbookMath expr={obsData.eq} displayMode={false} size="xs" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={obsData.onFaculty}
                  className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>{uiLang === 'fa' ? obsData.actionFa : obsData.actionEn}</span>
                  {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={obsData.onLab}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  {uiLang === 'fa' ? obsData.labFa : obsData.labEn}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quantitative Proof Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
          <div>
            <div className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
              {stats.totalFaculties}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('دانشکده فعال (CE-100 تا CE-990)', 'Active Faculties (CE-100 to CE-990)')}
            </div>
          </div>
          <div>
            <div className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
              {stats.totalSubtopics}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('سرفصل درسی متصل با درس ۱۶بخشی', 'Connected Academic Subtopics')}
            </div>
          </div>
          <div>
            <div className="font-mono-tabular text-2xl font-bold text-teal-700 dark:text-teal-400">
              27
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('آزمایشگاه محاسباتی SI و تحلیلگر FEM', 'Validated Solvers & 2D FEM')}
            </div>
          </div>
          <div>
            <div className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
              {totalModulesCount} + 34
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('ماژول تعاملی پایه و مسئله حل‌شده', 'Interactive Modules & Solved Problems')}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. COMPLETE 11-FACULTY ACADEMIC DIRECTORY                           */}
      {/* =================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {t('دانشکده‌های تخصصی دانشگاه عمران (۱۱ دانشکده)', 'The 11 Specialized Civil Engineering Faculties')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {t(
                'تمامی گرایش‌های کارشناسی و ارشد مهندسی عمران با درسنامه‌های ۱۶بخشی، دیاگرام‌های تحلیلی و آزمایشگاه اختصاصی.',
                'Browse every civil engineering discipline with 16-section lessons, analytical diagrams, and dedicated solvers.'
              )}
            </p>
          </div>

          {/* Functional Segmented Filter Controls */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/75 dark:bg-slate-800 self-start md:self-auto">
            {(
              [
                { id: 'all', fa: 'همه (۱۱)', en: 'All (11)' },
                { id: 'structures', fa: 'سازه و زلزله', en: 'Structures & Seismic' },
                { id: 'infra', fa: 'خاک، راه و آب', en: 'Geo, Road & Water' },
                { id: 'mgmt_special', fa: 'ژئوماتیک، اجرا و خاص', en: 'Survey, Mgmt & Special' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFacultyCluster(btn.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  facultyCluster === btn.id
                    ? 'bg-white dark:bg-[#111D22] text-teal-700 dark:text-teal-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {uiLang === 'fa' ? btn.fa : btn.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleFaculties.map((fac) => {
            const lessonSubtopics = fac.subtopics.filter((s) => s.hasLesson).slice(0, 3);
            return (
              <div
                key={fac.id}
                className={`bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 ${HOVER_BORDER_COLOR[fac.accentColor]} rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors`}
              >
                <div className="space-y-2.5">
                  {/* Quiet unboxed metadata line */}
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${CODE_TEXT_COLOR[fac.accentColor]}`}>
                        {fac.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {uiLang === 'fa' ? `دانشکده ${fac.num}` : `Faculty ${fac.num}`}
                      </span>
                    </div>
                    <span>
                      {fac.subtopics.length} {uiLang === 'fa' ? 'سرفصل' : 'topics'}
                    </span>
                  </div>

                  {/* Faculty Title */}
                  <button
                    type="button"
                    onClick={() => onOpenFaculties(fac.id)}
                    className="text-start w-full group cursor-pointer space-y-0.5"
                  >
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                      {langMode === 'en' ? fac.titleEn : fac.titleFa}
                    </h3>
                    {langMode === 'bi' && (
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400" dir="ltr">
                        {fac.titleEn}
                      </div>
                    )}
                  </button>

                  {/* Summary */}
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {langMode === 'en' ? fac.summaryEn : fac.summaryFa}
                  </p>

                  {/* Quick Jump Subtopics */}
                  {lessonSubtopics.length > 0 && (
                    <div className="pt-1 space-y-1">
                      {lessonSubtopics.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => onOpenFaculties(fac.id, st.id)}
                          className="w-full text-start px-2.5 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#0D171B] hover:bg-teal-50 dark:hover:bg-teal-950/40 hover:text-teal-800 dark:hover:text-teal-300 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="truncate">
                            {langMode === 'en' ? st.titleEn : st.titleFa}
                          </span>
                          {isRtl ? (
                            <ChevronLeft className="w-3.5 h-3.5 shrink-0 opacity-60" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Card Footer */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-mono-tabular">
                    {fac.canonicalAssets.length} {uiLang === 'fa' ? 'ابزار و مرجع' : 'linked labs'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenFaculties(fac.id)}
                    className="font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>{uiLang === 'fa' ? 'شروع درسنامه و تئوری' : 'Textbook & Faculty'}</span>
                    {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. FOUR CORE LABS & ACADEMIC ENGINES OF THE UNIVERSITY              */}
      {/* =================================================================== */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onOpenCalculators()}
          className="text-start bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 hover:border-teal-600 rounded-xl p-5 space-y-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-sky-700 dark:text-sky-400">
              <Calculator className="w-4 h-4" />
              <span>{uiLang === 'fa' ? '۲۷ ابزار محاسباتی' : '27 Solvers'}</span>
            </span>
            <span className="font-mono-tabular">SI · FEM</span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {t('ماشین‌حساب‌های مهندسی و قاب FEM', 'Engineering Calculators & 2D FEM')}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t(
              'از استاتیک و مقاومت مصالح تا خاک، راه، بتن، فولاد، زلزله، آب، نقشه‌برداری، ساخت و پل.',
              'Dedicated solvers for all 11 faculties plus interactive 2D frame/truss FEM with P-Delta.'
            )}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenAnimations('tension_comp')}
          className="text-start bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 hover:border-cyan-600 rounded-xl p-5 space-y-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-cyan-700 dark:text-cyan-400">
              <Cpu className="w-4 h-4" />
              <span>{uiLang === 'fa' ? 'شبیه‌ساز سه‌بعدی' : '3D FEM Studio'}</span>
            </span>
            <span className="font-mono-tabular">4 Scenes</span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {t('استودیو انیمیشن‌های سه‌بعدی و شکست', '3D FEM & Fracture Animations')}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t(
              'کشش و کمانش، تیر طره‌ای با ترک ۴۵°، منشور تنش مقطع و تست همزمان فولاد و بتن.',
              'Interactive 3D heatmaps for tension necking, cantilever fracture, section prisms & UTM.'
            )}
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenAppendices}
          className="text-start bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 hover:border-teal-600 rounded-xl p-5 space-y-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-teal-700 dark:text-teal-400">
              <TableProperties className="w-4 h-4" />
              <span>{uiLang === 'fa' ? 'مرجع استاندارد' : 'Reference Tables'}</span>
            </span>
            <span className="font-mono-tabular">App. A–E</span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {t('ضمائم مهندسی، پروفیل فولادی و فرمول‌ها', 'Appendices, Steel Shapes & Materials')}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t(
              'جداول پروفیل‌های W-Shapes، خواص مصالح، مرکز سطح، ممان اینرسی، سازنده مقطع و خیز تیرها.',
              'W-shape steel tables, engineering material properties, centroids, inertia & beam deflection formulas.'
            )}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenAssignments('solved')}
          className="text-start bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 hover:border-amber-600 rounded-xl p-5 space-y-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-400">
              <GraduationCap className="w-4 h-4" />
              <span>{uiLang === 'fa' ? 'تمرین و ارزیابی' : 'Practice & Exams'}</span>
            </span>
            <span className="font-mono-tabular">34 + 22</span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {t('۳۴ مسئله حل‌شده و آزمون‌های نمره‌دار', '34 Solved Problems & Graded Exams')}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t(
              'بانک تشریحی مسائل گام‌به‌گام به همراه ۵ آزمون تعاملی میان‌ترم و پایان‌ترم با ثبت سابقه.',
              'Step-by-step solved problem bank plus 5 interactive midterm and final exams with score tracking.'
            )}
          </p>
        </button>
      </section>

      {/* =================================================================== */}
      {/* 4. GUIDED ACADEMIC STUDY PATHWAYS                                   */}
      {/* =================================================================== */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t('مسیرهای پیشنهادی مطالعه در دانشگاه عمران', 'Recommended Study Pathways')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t(
                'بسته به سطح تحصیلی یا پروژه خود، مستقیم از مسیر مناسب وارد سرفصل‌های مرتبط شوید.',
                'Choose your academic or engineering focus to jump directly into the right sequence.'
              )}
            </p>
          </div>
          <Compass className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Pathway 1: Core Foundations */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D171B] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-teal-700 dark:text-teal-400 font-mono-tabular">
                {t('مسیر ۰۱ · دروس پایه مهندسی', 'Pathway 01 · Engineering Foundations')}
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('شروع از صفر: استاتیک و مقاومت مصالح', 'Start Here: Statics & Mechanics of Materials')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(
                  'مناسب تازه‌واردان از دبیرستان و ترم‌های ۱ تا ۴: پیش‌فصل آشنایی با کل عمران، مفاهیم پایه استاتیک و مقاومت مصالح.',
                  'Ideal from day 1 after high school: overall Civil Eng. Pre-Chapter 0, Statics & Mechanics intuition.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenCivilIntro}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 cursor-pointer"
              >
                {uiLang === 'fa' ? 'پیش‌فصل ۰: عمران چیست؟' : 'Pre-Ch. 0: Civil Eng.'}
              </button>
              <button
                type="button"
                onClick={onOpenIntro}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer"
              >
                {uiLang === 'fa' ? 'فصل ۰: مصالح' : 'Ch. 0: Mechanics'}
              </button>
              <button
                type="button"
                onClick={() => onOpenFaculties('fac01')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 hover:border-teal-600 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {uiLang === 'fa' ? 'دانشکده ۱' : 'Faculty 1'}
              </button>
              <button
                type="button"
                onClick={() => onOpenChapter('ch03')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 hover:border-teal-600 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {uiLang === 'fa' ? 'آزمایشگاه σ–ε' : 'σ–ε Lab'}
              </button>
            </div>
          </div>

          {/* Pathway 2: Structural & Seismic Design */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D171B] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-sky-700 dark:text-sky-400 font-mono-tabular">
                {t('مسیر ۰۲ · طراحی سازه و زلزله', 'Pathway 02 · Structural & Seismic')}
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('تحلیل ماتریسی، بتن‌آرمه، فولاد و لرزه‌ای', 'Analysis, RC, Steel & Earthquake Engineering')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(
                  'از هاردی‌کراس و خطوط تأثیر تا بلوک ویتنی، کمانش LTB فولاد، طیف طرح زلزله و مباحث پیشرفته.',
                  'From Hardy Cross and influence lines to ACI flexure, AISC LTB, response spectra, and failure criteria.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenFaculties('fac02')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 hover:border-sky-600 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {uiLang === 'fa' ? 'تحلیل سازه' : 'Analysis'}
              </button>
              <button
                type="button"
                onClick={() => onOpenFaculties('fac05')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 hover:border-emerald-600 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {uiLang === 'fa' ? 'بتن‌آرمه' : 'Concrete'}
              </button>
              <button
                type="button"
                onClick={() => onOpenFaculties('fac06')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 hover:border-violet-600 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {uiLang === 'fa' ? 'فولاد' : 'Steel'}
              </button>
              <button
                type="button"
                onClick={() => onOpenFaculties('fac07')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 hover:border-rose-600 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {uiLang === 'fa' ? 'زلزله' : 'Seismic'}
              </button>
            </div>
          </div>

          {/* Pathway 3: Infrastructure, Execution & Special */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D171B] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-amber-700 dark:text-amber-400 font-mono-tabular">
                {t('مسیر ۰۳ · زیربنا، اجرا و سازه‌های خاص', 'Pathway 03 · Infrastructure & Execution')}
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('خاک، راه، آب، نقشه‌برداری، ساخت و پل/تونل', 'Geotech, Highway, Water, Survey, Mgmt & Bridges')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(
                  'مجموعه کامل مهندسی محیط و اجرا: تحکیم و پی، قوس‌های مسیر، هیدرولیک، پیمایش باودیچ، EVM و پل/تونل.',
                  'Site & infrastructure disciplines: foundations, road curves, hydraulics, traversing, EVM & special structures.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenFaculties('fac03')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 hover:border-amber-600 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {uiLang === 'fa' ? 'خاک و پی' : 'Geotech'}
              </button>
              <button
                type="button"
                onClick={() => onOpenFaculties('fac08')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 hover:border-cyan-600 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {uiLang === 'fa' ? 'آب' : 'Water'}
              </button>
              <button
                type="button"
                onClick={() => onOpenFaculties('fac10')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 hover:border-amber-600 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {uiLang === 'fa' ? 'ساخت' : 'Mgmt'}
              </button>
              <button
                type="button"
                onClick={() => onOpenFaculties('fac11')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 hover:border-violet-600 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {uiLang === 'fa' ? 'سازه‌های خاص' : 'Special'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 5. FOUNDATIONAL LIBRARY: MECHANICS OF MATERIALS (16 CHAPTERS)       */}
      {/* =================================================================== */}
      <section className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
              {t('کتابخانه پایه دانشکده ۱ (CE-100) · ۱۶ فصل و ۱۶۴ ماژول', 'Core Foundation Library (CE-100) · 16 Chapters & 164 Modules')}
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {t('دسترسی سریع به ۱۶ فصل پایه مقاومت مصالح و مباحث پیشرفته', 'Quick Access to Core Mechanics Chapters & Advanced Topics')}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenAdvanced}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-violet-500 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
              <span>{t('۱۲ مبحث پیشرفته', '12 Advanced Topics')}</span>
            </button>
            <button
              type="button"
              onClick={onOpenChaptersOverview}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer whitespace-nowrap"
            >
              {t('نقشه کامل ۱۶ فصل', 'Full 16-Chapter Index')}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {displayedChapters.map((ch) => {
            const pct = ch.total > 0 ? Math.round((ch.done / ch.total) * 100) : 0;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onOpenChapter(ch.id)}
                className="text-start rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D171B] hover:border-teal-600 dark:hover:border-teal-500 p-3.5 flex flex-col justify-between gap-2.5 transition-colors cursor-pointer"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                    <span className="font-bold text-teal-700 dark:text-teal-400">
                      {ch.num !== null
                        ? uiLang === 'fa'
                          ? `فصل ${ch.num}`
                          : `Ch. ${ch.num}`
                        : uiLang === 'fa'
                        ? 'ضمائم'
                        : 'App.'}
                    </span>
                    <span>
                      {ch.total} {uiLang === 'fa' ? 'ماژول' : 'mod'}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {langMode === 'en' ? ch.enShort : ch.faShort}
                  </div>
                  {langMode === 'bi' && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                      {ch.enShort}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="w-full h-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-teal-600 dark:bg-teal-400" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="text-[10px] font-mono-tabular text-slate-500 dark:text-slate-400 flex justify-between">
                    <span>
                      {ch.done}/{ch.total}
                    </span>
                    <span className="text-teal-700 dark:text-teal-400 font-semibold">
                      {uiLang === 'fa' ? 'باز کردن' : 'Open'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {chapters.length > 8 && (
          <div className="flex items-center justify-center pt-1">
            <button
              type="button"
              onClick={() => setShowExpandedChapters((prev) => !prev)}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-teal-600 text-slate-700 dark:text-slate-200 cursor-pointer flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              <span>
                {showExpandedChapters
                  ? t('نمایش فشرده (۸ فصل اول)', 'Show Compact (First 8)')
                  : t(`نمایش هر ${chapters.length} فصل پایه`, `Show All ${chapters.length} Chapters`)}
              </span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
