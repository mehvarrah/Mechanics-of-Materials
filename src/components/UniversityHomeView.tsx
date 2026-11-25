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
import { readLastStudiedLesson } from '../lib/study_progress';
import {
  UNIVERSITY_FACULTIES,
  getFacultyById,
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
  teal: 'hover:border-teal-600/70 dark:hover:border-teal-500',
  sky: 'hover:border-sky-600/70 dark:hover:border-sky-500',
  amber: 'hover:border-amber-600/70 dark:hover:border-amber-500',
  emerald: 'hover:border-emerald-600/70 dark:hover:border-emerald-500',
  violet: 'hover:border-violet-600/70 dark:hover:border-violet-500',
  cyan: 'hover:border-cyan-600/70 dark:hover:border-cyan-500',
  rose: 'hover:border-rose-600/70 dark:hover:border-rose-500',
  indigo: 'hover:border-indigo-600/70 dark:hover:border-indigo-500',
  slate: 'hover:border-slate-500/70 dark:hover:border-slate-400',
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
          labFa: 'آزمایشگاه زلزله',
          labEn: 'Seismic Lab',
          onFaculty: () => onOpenFaculties('fac07'),
          onLab: () => onOpenCalculators('seismic_lab', { seismicMode: 'sdof_vibration' }),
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
    <div className="space-y-12 lg:space-y-16 pb-6">
      {/* =================================================================== */}
      {/* 1. CALM ARCHITECTURAL HERO & INTERACTIVE PREVIEW                    */}
      {/* =================================================================== */}
      <section className="pt-2 sm:pt-4 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Primary Editorial Narrative */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-7 py-1">
            <div className="space-y-4">
              <div className="text-xs font-semibold text-teal-700 dark:text-teal-400 flex flex-wrap items-center gap-2">
                <span>{uiLang === 'fa' ? 'دانشگاه دیجیتال مهندسی عمران' : 'Civil Engineering Digital University'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {uiLang === 'fa' ? '۱۱ دانشکده تخصصی' : '11 Specialized Faculties'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.5rem] font-bold text-slate-900 dark:text-white leading-[1.32] tracking-tight [text-wrap:balance]">
                {langMode === 'en'
                  ? 'The Complete Interactive Digital University of Civil Engineering'
                  : 'دانشگاه جامع و تعاملی مهندسی عمران'}
              </h1>

              {langMode === 'bi' && (
                <p className="text-sm font-medium text-teal-700 dark:text-teal-400" dir="ltr">
                  Civil Engineering Digital University
                </p>
              )}

              <p className="text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-[1.85] max-w-xl">
                {langMode === 'en'
                  ? 'Learn every civil engineering discipline step by step—from Statics and Mechanics of Materials to Structural Analysis, Geotechnics, Highways, Earthquake Engineering, and 2D/3D simulations.'
                  : 'آموزش ساده، شهودی و یکپارچه از استاتیک و مقاومت مصالح تا تحلیل سازه، خاک و پی، راهسازی، بتن، فولاد، زلزله و آب — همراه با آزمایشگاه‌های محاسباتی و شبیه‌سازی سه‌بعدی.'}
              </p>
            </div>

            <div className="space-y-4">
              {/* Calm Two-Button CTA Hierarchy */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenFaculties(null)}
                  className="px-6 py-3 rounded-xl text-sm font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Building2 className="w-4 h-4" />
                  <span>{t('ورود به ۱۱ دانشکده', 'Explore 11 Faculties')}</span>
                  {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={onOpenCivilIntro}
                  className="px-5 py-3 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] hover:border-teal-600 dark:hover:border-teal-500 text-slate-800 dark:text-slate-100 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <GraduationCap className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  <span>{t('شروع از پایه (پیش‌فصل ۰)', 'Start From Zero (Pre-Ch. 0)')}</span>
                </button>
              </div>

              {/* Clean Single-Line Resume Strip (only when user has history) */}
              {lastStudied && lastStudiedFaculty && lastStudiedSubtopic && (
                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="min-w-0 text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-teal-700 dark:text-teal-400">
                      {uiLang === 'fa' ? 'ادامه آخرین مطالعه:' : 'Resume:'}{' '}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {langMode === 'en' ? lastStudiedSubtopic.titleEn : lastStudiedSubtopic.titleFa}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500 ms-1.5 font-mono-tabular">
                      ({lastStudiedFaculty.code})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenFaculties(lastStudiedFaculty.id, lastStudied.lessonId)}
                    className="inline-flex items-center gap-1 font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Play className="w-3 h-3" />
                    <span>{uiLang === 'fa' ? 'ادامه درس' : 'Resume'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Stage: Quiet Single-Elevation Interactive Engineering Preview */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111D22] p-5 gap-4">
            {/* Compact Discipline Switcher */}
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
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
                    className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'bg-white dark:bg-[#16242A] text-teal-700 dark:text-teal-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {uiLang === 'fa' ? tab.fa : tab.en}
                  </button>
                );
              })}
            </div>

            {/* Clean Live Engineering Blueprint SVG */}
            <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0A1317] overflow-hidden">
              <svg viewBox="0 0 380 175" className="w-full h-44 select-none" aria-label={obsData.titleEn}>
                <defs>
                  <pattern id="uni-obs-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="0.8" />
                  </pattern>
                </defs>
                <rect width="380" height="175" fill="url(#uni-obs-grid)" className="text-slate-500" />

                {observatory === 'structures' && (
                  <g>
                    <line x1="40" y1="150" x2="340" y2="150" stroke="#64748B" strokeWidth="2" />
                    <line x1="75" y1="150" x2={75 + obsData.sway * 0.45} y2="56" stroke="#0F766E" strokeWidth="4" />
                    <line x1="190" y1="150" x2={190 + obsData.sway * 0.45} y2="56" stroke="#0F766E" strokeWidth="4" />
                    <line x1="305" y1="150" x2={305 + obsData.sway * 0.45} y2="56" stroke="#0F766E" strokeWidth="4" />
                    <line
                      x1={75 + obsData.sway * 0.45}
                      y1="56"
                      x2={305 + obsData.sway * 0.45}
                      y2="56"
                      stroke="#0F766E"
                      strokeWidth="4.5"
                    />
                    <path
                      d={`M ${75 + obsData.sway * 0.45} 56 Q ${132 + obsData.sway * 0.45} 106 ${190 + obsData.sway * 0.45} 56 Q ${248 + obsData.sway * 0.45} 106 ${305 + obsData.sway * 0.45} 56`}
                      fill="#0EA5E9"
                      fillOpacity="0.16"
                      stroke="#0284C7"
                      strokeWidth="2"
                    />
                    {[95, 130, 165, 215, 250, 285].map((xPos) => (
                      <g key={xPos} transform={`translate(${obsData.sway * 0.45}, 0)`}>
                        <line x1={xPos} y1="26" x2={xPos} y2="48" stroke="#D97706" strokeWidth="1.5" />
                        <polygon points={`${xPos},51 ${xPos - 3},45 ${xPos + 3},45`} fill="#D97706" />
                      </g>
                    ))}
                  </g>
                )}

                {observatory === 'seismic' && (
                  <g>
                    <line x1="35" y1="154" x2="185" y2="154" stroke="#64748B" strokeWidth="2" />
                    <rect x="75" y="143" width="70" height="9" rx="2" fill="#E11D48" fillOpacity="0.85" />
                    <line x1="82" y1="143" x2={82 + obsData.sway * 0.5} y2="107" stroke="#0F766E" strokeWidth="3" />
                    <line x1="138" y1="143" x2={138 + obsData.sway * 0.5} y2="107" stroke="#0F766E" strokeWidth="3" />
                    <line x1={80 + obsData.sway * 0.5} y1="107" x2={140 + obsData.sway * 0.5} y2="107" stroke="#0F766E" strokeWidth="4" />

                    <line x1={82 + obsData.sway * 0.5} y1="107" x2={82 + obsData.sway * 1.0} y2="71" stroke="#0F766E" strokeWidth="3" />
                    <line x1={138 + obsData.sway * 0.5} y1="107" x2={138 + obsData.sway * 1.0} y2="71" stroke="#0F766E" strokeWidth="3" />
                    <line x1={80 + obsData.sway * 1.0} y1="71" x2={140 + obsData.sway * 1.0} y2="71" stroke="#0F766E" strokeWidth="4" />

                    <line x1={82 + obsData.sway * 1.0} y1="71" x2={82 + obsData.sway * 1.35} y2="35" stroke="#0F766E" strokeWidth="3" />
                    <line x1={138 + obsData.sway * 1.0} y1="71" x2={138 + obsData.sway * 1.35} y2="35" stroke="#0F766E" strokeWidth="3" />
                    <line x1={80 + obsData.sway * 1.35} y1="35" x2={140 + obsData.sway * 1.35} y2="35" stroke="#0F766E" strokeWidth="4" />

                    <line x1="210" y1="138" x2="355" y2="138" stroke="#64748B" strokeWidth="1.5" />
                    <line x1="210" y1="138" x2="210" y2="34" stroke="#64748B" strokeWidth="1.5" />
                    <path
                      d="M 210 106 L 232 52 L 278 52 Q 308 76 350 122"
                      fill="none"
                      stroke="#E11D48"
                      strokeWidth="2.5"
                    />
                    <circle cx={255 + obsData.sway * 1.1} cy="52" r="4" fill="#E11D48" />
                  </g>
                )}

                {observatory === 'infra' && (
                  <g>
                    <path d="M 28 64 L 58 136 L 152 136 L 182 64" fill="none" stroke="#475569" strokeWidth="3.5" />
                    <path
                      d={`M 42 ${96 + obsData.sway * 0.25} L 58 136 L 152 136 L 168 ${96 + obsData.sway * 0.25} Z`}
                      fill="#06B6D4"
                      fillOpacity="0.28"
                      stroke="#0891B2"
                      strokeWidth="2"
                    />
                    <path d="M 225 40 L 238 40 L 246 136 L 218 136 Z" fill="#64748B" />
                    <line x1="205" y1="136" x2="355" y2="136" stroke="#475569" strokeWidth="2" />
                    <polygon points="246,136 292,136 246,62" fill="#D97706" fillOpacity="0.24" stroke="#D97706" strokeWidth="1.8" />
                    <line x1="246" y1="62" x2="352" y2="62" stroke="#D97706" strokeWidth="1.5" strokeDasharray="4 3" />
                  </g>
                )}

                {observatory === 'special' && (
                  <g>
                    <line x1="20" y1="120" x2="360" y2="120" stroke="#0F766E" strokeWidth="4" />
                    <line x1="108" y1="36" x2="108" y2="154" stroke="#475569" strokeWidth="4" />
                    <line x1="272" y1="36" x2="272" y2="154" stroke="#475569" strokeWidth="4" />
                    {[42, 72, 144, 174].map((x) => (
                      <line key={`l-${x}`} x1="108" y1="40" x2={x} y2="118" stroke="#7C3AED" strokeWidth="1.4" />
                    ))}
                    {[206, 236, 308, 338].map((x) => (
                      <line key={`r-${x}`} x1="272" y1="40" x2={x} y2="118" stroke="#7C3AED" strokeWidth="1.4" />
                    ))}
                    <g transform={`translate(${175 + obsData.sway * 2.2}, 105)`}>
                      <rect x="-18" y="0" width="36" height="11" rx="2" fill="#D97706" />
                      <circle cx="-11" cy="13" r="3" fill="#0F172A" />
                      <circle cx="11" cy="13" r="3" fill="#0F172A" />
                    </g>
                  </g>
                )}
              </svg>
            </div>

            {/* Clean Equation & Launch */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                  {uiLang === 'fa' ? obsData.titleFa : obsData.titleEn}
                </span>
                <span className="font-mono-tabular text-[11px] font-semibold text-teal-700 dark:text-teal-400 shrink-0" dir="ltr">
                  {obsData.facCode}
                </span>
              </div>

              <div
                dir="ltr"
                className="rounded-xl bg-slate-50 dark:bg-[#0A1317] border border-slate-100 dark:border-slate-800 px-3 py-2 text-center text-teal-800 dark:text-teal-300 overflow-x-auto"
              >
                <TextbookMath expr={obsData.eq} displayMode={false} size="xs" />
              </div>

              <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
                <button
                  type="button"
                  onClick={obsData.onFaculty}
                  className="font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <span>{uiLang === 'fa' ? obsData.actionFa : obsData.actionEn}</span>
                  {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={obsData.onLab}
                  className="px-3.5 py-1.5 rounded-lg font-semibold bg-slate-900 dark:bg-slate-100 hover:bg-teal-700 dark:hover:bg-teal-400 text-white dark:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {uiLang === 'fa' ? obsData.labFa : obsData.labEn}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet 4-Column Hairline Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-7 border-t border-slate-200/80 dark:border-slate-800">
          <div>
            <div className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
              {stats.totalFaculties}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('دانشکده تخصصی عمران', 'Specialized Faculties')}
            </div>
          </div>
          <div>
            <div className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
              {stats.totalSubtopics}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('سرفصل درسی ۱۶بخشی', '16-Section Curriculum Topics')}
            </div>
          </div>
          <div>
            <div className="font-mono-tabular text-2xl font-bold text-teal-700 dark:text-teal-400">
              27
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t('آزمایشگاه محاسباتی و FEM', 'Interactive Solvers & 2D FEM')}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenFaculties('fac01')}
            className="text-start group cursor-pointer"
          >
            <div className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
              {totalModulesCount}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t(
                `ماژول مقاومت مصالح در دانشکده ۱ (${completedModulesCount} تکمیل‌شده)`,
                `Mechanics Modules in Fac. 1 (${completedModulesCount} done)`
              )}
            </div>
          </button>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. CLEAN, UNCLUTTERED 11-FACULTY DIRECTORY                          */}
      {/* =================================================================== */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('دانشکده‌های دانشگاه عمران', 'The 11 Faculties')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {t(
                'برای شروع یادگیری، دانشکده مورد نظر خود را انتخاب کنید.',
                'Select a faculty to enter its curriculum, 16-section lessons, and labs.'
              )}
            </p>
          </div>

          {/* Segmented Cluster Filter */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-800/90 self-start md:self-auto">
            {(
              [
                { id: 'all', fa: 'همه (۱۱)', en: 'All (11)' },
                { id: 'structures', fa: 'سازه و زلزله', en: 'Structures' },
                { id: 'infra', fa: 'خاک، راه و آب', en: 'Geo & Infra' },
                { id: 'mgmt_special', fa: 'اجرا و خاص', en: 'Mgmt & Special' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFacultyCluster(btn.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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

        {/* Sleek, Single-Level Cards (No nested inner boxes or cluttered chips) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {visibleFaculties.map((fac) => (
            <button
              key={fac.id}
              type="button"
              onClick={() => onOpenFaculties(fac.id)}
              className={`group text-start bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 ${HOVER_BORDER_COLOR[fac.accentColor]} rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                  <span className={`font-bold ${CODE_TEXT_COLOR[fac.accentColor]}`}>
                    {fac.code}
                  </span>
                  <span>
                    {fac.subtopics.length} {uiLang === 'fa' ? 'درس' : 'lessons'}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                    {langMode === 'en' ? fac.titleEn : fac.titleFa}
                  </h3>
                  {langMode === 'bi' && (
                    <div className="text-xs text-slate-400 dark:text-slate-500 truncate" dir="ltr">
                      {fac.titleEn}
                    </div>
                  )}
                </div>

                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-[1.75] line-clamp-2">
                  {langMode === 'en' ? fac.summaryEn : fac.summaryFa}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs font-semibold text-teal-700 dark:text-teal-400 pt-1">
                <span>{uiLang === 'fa' ? 'مشاهده سرفصل‌ها' : 'Open Faculty'}</span>
                {isRtl ? (
                  <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
                ) : (
                  <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                )}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 3. UNIFIED LABS, TOOLS & QUICK REFERENCES STRIP                     */}
      {/* =================================================================== */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            {t('آزمایشگاه‌ها و ابزارهای کاربردی', 'Labs & Quick Tools')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {t(
              'دسترسی مستقیم به ماشین‌حساب‌های مهندسی، شبیه‌ساز سه‌بعدی، آزمون‌ها و جداول مرجع.',
              'Direct access to engineering solvers, 3D structural simulations, exams, and reference tables.'
            )}
          </p>
        </div>

        {/* Single Clean Hairline-Divided Bar (4 Core Tools) */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111D22] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-slate-200 dark:divide-slate-800 overflow-hidden">
          <button
            type="button"
            onClick={() => onOpenCalculators()}
            className="text-start p-5 hover:bg-slate-50 dark:hover:bg-[#16242A] transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-400">
              <Calculator className="w-4 h-4 shrink-0" />
              <span>{uiLang === 'fa' ? '۲۷ آزمایشگاه SI' : '27 SI Solvers'}</span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {t('ماشین‌حساب‌ها و قاب FEM', 'Calculators & 2D FEM')}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('تحلیل قاب، بتن، فولاد، خاک، زلزله و آب.', 'Frame FEM, concrete, steel, soil, seismic & water.')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenAnimations('tension_comp')}
            className="text-start p-5 hover:bg-slate-50 dark:hover:bg-[#16242A] transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
              <Cpu className="w-4 h-4 shrink-0" />
              <span>{uiLang === 'fa' ? 'شبیه‌ساز ۳بعدی' : '3D FEM Studio'}</span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {t('استودیو انیمیشن و شکست', '3D Fracture & Buckling')}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('تست کشش، ترک ۴۵ درجه تیر طره و منشور تنش.', 'Tension necking, cantilever fracture & section prism.')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenAssignments('solved')}
            className="text-start p-5 hover:bg-slate-50 dark:hover:bg-[#16242A] transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>{uiLang === 'fa' ? 'تمرین و ارزیابی' : 'Practice & Exams'}</span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {t('۳۴ مسئله حل‌شده و آزمون', '34 Problems & 5 Exams')}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('حل گام‌به‌گام تشریحی همراه با آزمون‌های نمره‌دار.', 'Worked solutions alongside interactive graded exams.')}
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenAppendices}
            className="text-start p-5 hover:bg-slate-50 dark:hover:bg-[#16242A] transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
              <TableProperties className="w-4 h-4 shrink-0" />
              <span>{uiLang === 'fa' ? 'جداول مهندسی' : 'Reference Tables'}</span>
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {t('ضمائم، پروفیل‌ها و فرمول‌ها', 'Appendices & W-Shapes')}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {t('جداول مقاطع فولادی، خواص مصالح و خیز تیرها.', 'Steel tables, material data & beam deflection guides.')}
            </p>
          </button>
        </div>

        {/* Quiet Quick Links Row for Foundation Resources inside Faculty 1 */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-1 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <button
              type="button"
              onClick={() => onOpenFaculties('fac01')}
              className="hover:text-teal-700 dark:hover:text-teal-400 font-medium cursor-pointer transition-colors"
            >
              {t('دانشکده ۱: استاتیک و کل مقاومت مصالح (۱۶ فصل)', 'Faculty 1: Statics & Mechanics (16 Ch.)')}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenIntro}
              className="hover:text-teal-700 dark:hover:text-teal-400 font-medium cursor-pointer transition-colors"
            >
              {t('مقدمه حسی مصالح', 'Intro to Mechanics')}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onOpenChapter('ch03')}
              className="hover:text-teal-700 dark:hover:text-teal-400 font-medium cursor-pointer transition-colors"
            >
              {t('آزمایشگاه تنش–کرنش (σ–ε)', 'Stress-Strain Lab')}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenAdvanced}
              className="hover:text-teal-700 dark:hover:text-teal-400 font-medium cursor-pointer transition-colors"
            >
              {t('۱۲ مبحث پیشرفته سازه', '12 Advanced Topics')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
