import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Building2,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  Pause,
  Play,
  Sigma,
  SlidersHorizontal,
  TableProperties,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { TextbookMath } from './TextbookMath';
import {
  FacultyCardHoverChrome,
  FacultyEmblemBadge,
  handleIosCardPointerMove,
} from './FacultyEmblem';
import { readLastStudiedLesson } from '../lib/study_progress';
import {
  UNIVERSITY_FACULTIES,
  getFacultyById,
  getFacultyStats,
  type FacultyId,
} from '../data/university_faculties';
import { CALCULATORS, type CalculatorId } from '../data/calculators_catalog';
import { FAC12_ACTIVE_VIRTUAL_LABS_COUNT } from '../lib/faculty_lessons_loader';
import type { AnimationSceneId } from './StructuralAnimationStudio';
import type { AssignmentTab } from './NativeAssignmentsView';
import type { SpecialStructuresModeId } from '../lib/special_structures_calculator';
import type { SeismicModeId } from '../lib/seismic_calculator';
import type { WaterEnvModeId } from '../lib/water_env_calculator';

import heroCampusImg from '../assets/images/hero_civil_campus_1796553683826.webp';
import studioStructuralLabImg from '../assets/images/studio_structural_lab_1796553684402.webp';
import studioBridgeViaductImg from '../assets/images/studio_bridge_viaduct_1796553684719.webp';
import { getImageDeliveryAttrs } from '../lib/image_asset_policy';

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
  heroAnimPhase?: number;
  chapters: HomeChapterSummary[];
  totalModulesCount: number;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onPrefetchFaculty?: (facId: string) => void;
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
type ObservatoryDiscipline = 'structures' | 'math' | 'seismic' | 'infra' | 'special';

const CLUSTER_IDS: Record<Exclude<FacultyCluster, 'all'>, FacultyId[]> = {
  foundations: ['fac12', 'fac13', 'fac01'],
  structures: ['fac02', 'fac05', 'fac06', 'fac07'],
  infra: ['fac03', 'fac04', 'fac08'],
  mgmt_special: ['fac09', 'fac10', 'fac11'],
};

const UNIFIED_FACULTY_CODE = 'text-[#173B59] dark:text-[#E1AE5F]';
const UNIFIED_FACULTY_HOVER = 'hover:border-[#D49A42]/80 dark:hover:border-[#E1AE5F]/70';

function buildGaussianPath(
  meanX: number,
  sigmaX: number,
  peakY: number,
  baseY: number,
  xStart: number,
  xEnd: number,
  steps = 48
): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = xStart + ((xEnd - xStart) * i) / steps;
    const z = (x - meanX) / sigmaX;
    const y = baseY - peakY * Math.exp(-0.5 * z * z);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

function buildGaussianOverlapFill(
  meanS: number,
  sigmaS: number,
  peakS: number,
  meanR: number,
  sigmaR: number,
  peakR: number,
  baseY: number,
  xStart: number,
  xEnd: number,
  steps = 56
): string {
  const pts: string[] = [`M ${xStart.toFixed(1)} ${baseY.toFixed(1)}`];
  for (let i = 0; i <= steps; i++) {
    const x = xStart + ((xEnd - xStart) * i) / steps;
    const hS = peakS * Math.exp(-0.5 * Math.pow((x - meanS) / sigmaS, 2));
    const hR = peakR * Math.exp(-0.5 * Math.pow((x - meanR) / sigmaR, 2));
    const y = baseY - Math.min(hS, hR);
    pts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  pts.push(`L ${xEnd.toFixed(1)} ${baseY.toFixed(1)} Z`);
  return pts.join(' ');
}

interface LiveObservatoryProps {
  langMode: LangMode;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenCalculators: UniversityHomeViewProps['onOpenCalculators'];
}

/**
 * Self-contained Live Engineering Observatory.
 * Owns its own requestAnimationFrame phase loop and pauses automatically when off-screen,
 * hidden, paused, or under `prefers-reduced-motion: reduce` so the 13 faculty entry cards
 * below never experience background React re-renders.
 */
const LiveEngineeringObservatory: React.FC<LiveObservatoryProps> = memo(
  ({ langMode, onOpenFaculties, onOpenCalculators }) => {
    const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
    const isRtl = langMode !== 'en';

    const t = (fa: string, en: string) => {
      if (langMode === 'fa') return fa;
      if (langMode === 'en') return en;
      return `${fa} · ${en}`;
    };

    const [observatory, setObservatory] = useState<ObservatoryDiscipline>('structures');
    const [loadFactor, setLoadFactor] = useState<number>(1.15);
    const [isObsPaused, setIsObsPaused] = useState<boolean>(false);
    const [animPhase, setAnimPhase] = useState<number>(0.25);
    const sectionRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
      if (isObsPaused) return;
      const motionQuery =
        typeof window !== 'undefined' && typeof window.matchMedia === 'function'
          ? window.matchMedia('(prefers-reduced-motion: reduce)')
          : null;
      if (motionQuery?.matches) return;

      let rafId = 0;
      let isInView = true;
      let last = performance.now();

      const stopLoop = () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      };

      const startLoop = () => {
        if (rafId || !isInView || document.visibilityState === 'hidden' || motionQuery?.matches) {
          return;
        }
        const MIN_FRAME_INTERVAL_MS = 45; // ~22fps is visually smooth for an 8.3s sway cycle while cutting React/SVG CPU by ~65%
        last = performance.now();
        const step = (now: number) => {
          if (!isInView || document.visibilityState === 'hidden' || motionQuery?.matches) {
            rafId = 0;
            return;
          }
          const elapsedMs = now - last;
          if (elapsedMs >= MIN_FRAME_INTERVAL_MS) {
            const dt = Math.min(0.08, elapsedMs / 1000);
            last = now;
            setAnimPhase((p) => {
              const nxt = p + dt * 0.12;
              return nxt > 1 ? nxt - 1 : nxt;
            });
          }
          rafId = requestAnimationFrame(step);
        };
        rafId = requestAnimationFrame(step);
      };

      let observer: IntersectionObserver | null = null;
      if (typeof IntersectionObserver !== 'undefined' && sectionRef.current) {
        observer = new IntersectionObserver(
          (entries) => {
            isInView = entries.some((entry) => entry.isIntersecting);
            if (isInView) startLoop();
            else stopLoop();
          },
          { rootMargin: '80px 0px' }
        );
        observer.observe(sectionRef.current);
      }

      const onVisChange = () => {
        if (document.visibilityState === 'hidden') stopLoop();
        else startLoop();
      };

      const onMotionChange = (ev: MediaQueryListEvent) => {
        if (ev.matches) stopLoop();
        else startLoop();
      };

      startLoop();
      document.addEventListener('visibilitychange', onVisChange);
      motionQuery?.addEventListener('change', onMotionChange);

      return () => {
        stopLoop();
        observer?.disconnect();
        document.removeEventListener('visibilitychange', onVisChange);
        motionQuery?.removeEventListener('change', onMotionChange);
      };
    }, [isObsPaused]);

    const obsData = useMemo(() => {
      const phase = isObsPaused ? 0.22 : animPhase;
      const wave = Math.sin(phase * Math.PI * 2);
      const sway = wave * 11 * loadFactor;

      switch (observatory) {
        case 'math': {
          const muR = 260;
          const muS = 115 * loadFactor;
          const sigmaR = 26;
          const sigmaS = 18 * loadFactor;
          const beta = (muR - muS) / Math.sqrt(sigmaR * sigmaR + sigmaS * sigmaS);
          const safe = beta >= 2.5;
          return {
            titleFa: 'آمار مهندسی، قابلیت اطمینان سازه (LRFD) و مونت‌کارلو',
            titleEn: 'Engineering Statistics, Structural Reliability & Monte Carlo',
            facCode: 'CE-000',
            eq: '\\beta = \\dfrac{\\mu_R - \\mu_S}{\\sqrt{\\sigma_R^2 + \\sigma_S^2}} \\quad , \\quad P_f = \\Phi(-\\beta)',
            sliderLabelFa: 'نسبت بار بهره‌برداری (S)',
            sliderLabelEn: 'Demand Load Ratio (S)',
            metric1LabelFa: 'شاخص ایمنی β',
            metric1LabelEn: 'Reliability β',
            metric1Value: beta.toFixed(2),
            metric2LabelFa: 'وضعیت طرح',
            metric2LabelEn: 'Design State',
            metric2Value: safe
              ? uiLang === 'fa'
                ? 'ایمن (β ≥ 2.5)'
                : 'Safe (β ≥ 2.5)'
              : uiLang === 'fa'
                ? 'هشدار ایمنی'
                : 'Elevated Risk',
            actionFa: 'ورود به دانشکده ریاضیات',
            actionEn: 'Open Math Faculty',
            labFa: 'آزمایشگاه قابلیت اطمینان',
            labEn: 'Reliability & MC Lab',
            onFaculty: () => onOpenFaculties('fac12'),
            onLab: () => onOpenFaculties('fac12', 'f12_h6'),
            sway,
            muS,
            beta,
          };
        }
        case 'seismic': {
          const sa = 0.38 * loadFactor;
          const driftPct = 0.65 * loadFactor;
          return {
            titleFa: 'دینامیک سازه، طیف طرح و ایزولاسیون لرزه‌ای',
            titleEn: 'Structural Dynamics, Response Spectra & Base Isolation',
            facCode: 'CE-700',
            eq: 'T_n = 2\\pi\\sqrt{\\dfrac{m}{k}} \\quad , \\quad V = \\dfrac{S_a(T_1)}{R/I}\\,W',
            sliderLabelFa: 'شدت شتاب زلزله (PGA)',
            sliderLabelEn: 'Ground Motion Intensity',
            metric1LabelFa: 'شتاب طیفی Sa',
            metric1LabelEn: 'Spectral Sa',
            metric1Value: `${sa.toFixed(2)} g`,
            metric2LabelFa: 'دریفت نسبی',
            metric2LabelEn: 'Story Drift',
            metric2Value: `${driftPct.toFixed(2)} %`,
            actionFa: 'ورود به دانشکده زلزله',
            actionEn: 'Open Seismic Faculty',
            labFa: 'استودیوی دینامیک چوپرا',
            labEn: 'Chopra Dynamics Studio',
            onFaculty: () => onOpenFaculties('fac07'),
            onLab: () => onOpenCalculators('chopra_dynamics'),
            sway,
            muS: 140,
            beta: 3,
          };
        }
        case 'infra': {
          const depthM = 1.2 + 0.65 * loadFactor;
          const discharge = 11.8 * Math.pow(loadFactor, 1.45);
          return {
            titleFa: 'ژئوتکنیک، هیدرولیک کانال باز و مهندسی راهسازی',
            titleEn: 'Geotechnics, Open-Channel Hydraulics & Highway Design',
            facCode: 'CE-300 · CE-400 · CE-800',
            eq: 'q_u = cN_c + qN_q + \\tfrac{1}{2}\\gamma B N_\\gamma \\quad , \\quad Q = \\dfrac{1}{n}AR^{2/3}S_0^{1/2}',
            sliderLabelFa: 'ضریب دبی سیلاب و فشار خاک',
            sliderLabelEn: 'Flow & Earth Pressure Factor',
            metric1LabelFa: 'عمق جریان y',
            metric1LabelEn: 'Flow Depth y',
            metric1Value: `${depthM.toFixed(2)} m`,
            metric2LabelFa: 'دبی کانال Q',
            metric2LabelEn: 'Discharge Q',
            metric2Value: `${discharge.toFixed(1)} m³/s`,
            actionFa: 'ورود به دانشکده آب',
            actionEn: 'Open Water Faculty',
            labFa: 'آزمایشگاه هیدرولیک',
            labEn: 'Hydraulics Lab',
            onFaculty: () => onOpenFaculties('fac08'),
            onLab: () => onOpenCalculators('water_env_lab', { waterMode: 'open_channel' }),
            sway,
            muS: 140,
            beta: 3,
          };
        }
        case 'special': {
          const momentMu = 2650 * loadFactor;
          const cableTension = 1480 * loadFactor;
          return {
            titleFa: 'پل‌های کابلی دهانه بلند، تونل Q-System و برج‌ها',
            titleEn: 'Long-Span Cable Bridges, Tunnels & Tall Structures',
            facCode: 'CE-990',
            eq: 'Q = \\dfrac{RQD}{J_n}\\cdot\\dfrac{J_r}{J_a}\\cdot\\dfrac{J_w}{SRF} \\quad , \\quad M_u = 1.25M_{DC} + 1.75M_{LL+IM}',
            sliderLabelFa: 'ضریب بار زنده کامیون HL-93',
            sliderLabelEn: 'HL-93 Live Load Factor',
            metric1LabelFa: 'لنگر عرشه Mu',
            metric1LabelEn: 'Deck Moment Mu',
            metric1Value: `${momentMu.toFixed(0)} kN·m`,
            metric2LabelFa: 'کشش کابل T',
            metric2LabelEn: 'Stay Tension T',
            metric2Value: `${cableTension.toFixed(0)} kN`,
            actionFa: 'دانشکده سازه‌های خاص',
            actionEn: 'Special Structures',
            labFa: 'آزمایشگاه پل و تونل',
            labEn: 'Bridge & Tunnel Lab',
            onFaculty: () => onOpenFaculties('fac11'),
            onLab: () => onOpenCalculators('special_structures_lab', { specialMode: 'bridge_girder' }),
            sway,
            muS: 140,
            beta: 3,
          };
        }
        default: {
          const deltaMm = 7.4 * loadFactor;
          const maxMoment = 142 * loadFactor;
          return {
            titleFa: 'تحلیل قاب FEM، استاتیک، بتن‌آرمه و فولاد',
            titleEn: '2D Frame FEM, Statics, Concrete & Steel Design',
            facCode: 'CE-100 · CE-200',
            eq: '[K]\\{\\Delta\\} = \\{F\\} \\quad , \\quad \\sigma = \\dfrac{P}{A} \\pm \\dfrac{My}{I}',
            sliderLabelFa: 'شدت بار گسترده و جانبی',
            sliderLabelEn: 'Gravity & Lateral Load Factor',
            metric1LabelFa: 'حداکثر تغییرمکان Δ',
            metric1LabelEn: 'Max Deflection Δ',
            metric1Value: `${deltaMm.toFixed(1)} mm`,
            metric2LabelFa: 'لنگر بحرانی M',
            metric2LabelEn: 'Peak Moment M',
            metric2Value: `${maxMoment.toFixed(0)} kN·m`,
            actionFa: 'ورود به تحلیل سازه',
            actionEn: 'Structural Analysis',
            labFa: 'تحلیلگر قاب دوبعدی',
            labEn: '2D Frame Analyzer',
            onFaculty: () => onOpenFaculties('fac02'),
            onLab: () => onOpenCalculators('frame_2d'),
            sway,
            muS: 140,
            beta: 3,
          };
        }
      }
    }, [observatory, animPhase, isObsPaused, loadFactor, uiLang, onOpenFaculties, onOpenCalculators]);

    const mathSvg = useMemo(() => {
      const sMeanPx = 82 + loadFactor * 52;
      const rMeanPx = 266;
      const sSigmaPx = 22 + loadFactor * 7;
      const rSigmaPx = 28;
      const baseY = 148;
      return {
        sMeanPx,
        rMeanPx,
        sCurve: buildGaussianPath(sMeanPx, sSigmaPx, 86, baseY, 24, 356),
        rCurve: buildGaussianPath(rMeanPx, rSigmaPx, 92, baseY, 24, 356),
        overlap: buildGaussianOverlapFill(sMeanPx, sSigmaPx, 86, rMeanPx, rSigmaPx, 92, baseY, 24, 356),
      };
    }, [loadFactor]);

    return (
      <section
        ref={sectionRef}
        id="live-observatory"
        className="scroll-mt-20 rounded-2xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-5 sm:p-6 lg:p-7 shadow-xs space-y-5"
      >
        {/* Top Observatory Header + 5-Discipline Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#647783]/15 dark:border-[#243B4E]">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#D49A42] dark:text-[#E1AE5F] flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>{t('میز شبیه‌سازی زنده دانشگاه', 'Live Interactive Engineering Bench')}</span>
              <span aria-hidden="true" className="text-[#647783]">
                ·
              </span>
              <span className="font-mono-tabular text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                {obsData.facCode}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#173B59] dark:text-white">
              {uiLang === 'fa' ? obsData.titleFa : obsData.titleEn}
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/18 dark:border-[#1E3549] overflow-x-auto no-scrollbar max-w-full">
            {(
              [
                { id: 'structures', fa: 'سازه و FEM', en: 'Structures' },
                { id: 'math', fa: 'آمار و ایمنی', en: 'Reliability' },
                { id: 'seismic', fa: 'زلزله', en: 'Seismic' },
                { id: 'infra', fa: 'خاک و آب', en: 'Infra' },
                { id: 'special', fa: 'پل و خاص', en: 'Bridges' },
              ] as const
            ).map((tab) => {
              const active = observatory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setObservatory(tab.id)}
                  className={`ios-tab-press min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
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
        </div>

        {/* Two-Zone Educational Simulation Split (Blueprint Stage + Interactive Control Deck) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
          {/* Blueprint Simulation Canvas */}
          <div className="lg:col-span-7 rounded-xl border border-[#243B4E] bg-[#0B1B2B] overflow-hidden relative flex flex-col justify-between">
            <svg viewBox="0 0 380 185" className="w-full h-52 sm:h-60 select-none" aria-label={obsData.titleEn}>
              <defs>
                <pattern id="uni-obs-blueprint-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#6BA0C7" strokeOpacity="0.14" strokeWidth="0.7" />
                </pattern>
              </defs>
              <rect width="380" height="185" fill="url(#uni-obs-blueprint-grid)" />

              {/* Subtle Golden Drafting Registration Marks */}
              <path d="M 10 24 L 10 10 L 24 10" fill="none" stroke="#D49A42" strokeWidth="1" opacity="0.55" />
              <path d="M 370 24 L 370 10 L 356 10" fill="none" stroke="#D49A42" strokeWidth="1" opacity="0.55" />
              <path d="M 10 161 L 10 175 L 24 175" fill="none" stroke="#D49A42" strokeWidth="1" opacity="0.55" />
              <path d="M 370 161 L 370 175 L 356 175" fill="none" stroke="#D49A42" strokeWidth="1" opacity="0.55" />

              {observatory === 'structures' && (
                <g>
                  <line x1="40" y1="154" x2="340" y2="154" stroke="#6BA0C7" strokeOpacity="0.6" strokeWidth="2" />
                  {[75, 190, 305].map((bx) => (
                    <g key={bx}>
                      <line x1={bx - 12} y1="154" x2={bx + 12} y2="154" stroke="#E1AE5F" strokeWidth="2.5" />
                      <line x1={bx - 8} y1="154" x2={bx - 13} y2="162" stroke="#6BA0C7" strokeWidth="1.2" />
                      <line x1={bx} y1="154" x2={bx - 5} y2="162" stroke="#6BA0C7" strokeWidth="1.2" />
                      <line x1={bx + 8} y1="154" x2={bx + 3} y2="162" stroke="#6BA0C7" strokeWidth="1.2" />
                    </g>
                  ))}
                  <path
                    d="M 75 154 L 75 60 L 305 60 L 305 154 M 190 154 L 190 60"
                    fill="none"
                    stroke="#6BA0C7"
                    strokeOpacity="0.24"
                    strokeDasharray="3 3"
                    strokeWidth="1.5"
                  />
                  <line x1="75" y1="154" x2={75 + obsData.sway * 0.55} y2="60" stroke="#E6EDF3" strokeWidth="3.8" />
                  <line x1="190" y1="154" x2={190 + obsData.sway * 0.55} y2="60" stroke="#E6EDF3" strokeWidth="3.8" />
                  <line x1="305" y1="154" x2={305 + obsData.sway * 0.55} y2="60" stroke="#E6EDF3" strokeWidth="3.8" />
                  <line
                    x1={75 + obsData.sway * 0.55}
                    y1="60"
                    x2={305 + obsData.sway * 0.55}
                    y2="60"
                    stroke="#E6EDF3"
                    strokeWidth="4.2"
                  />
                  <path
                    d={`M ${75 + obsData.sway * 0.55} 60 Q ${132 + obsData.sway * 0.55} ${60 + 34 * loadFactor} ${190 + obsData.sway * 0.55} 60 Q ${248 + obsData.sway * 0.55} ${60 + 34 * loadFactor} ${305 + obsData.sway * 0.55} 60`}
                    fill="#72A8D1"
                    fillOpacity="0.22"
                    stroke="#72A8D1"
                    strokeWidth="2"
                  />
                  {[95, 130, 165, 215, 250, 285].map((xPos) => {
                    const arrowTop = Math.max(16, 46 - 14 * loadFactor);
                    return (
                      <g key={xPos} transform={`translate(${obsData.sway * 0.55}, 0)`}>
                        <line x1={xPos} y1={arrowTop} x2={xPos} y2="51" stroke="#E1AE5F" strokeWidth="1.6" />
                        <polygon points={`${xPos},55 ${xPos - 3.2},48 ${xPos + 3.2},48`} fill="#E1AE5F" />
                      </g>
                    );
                  })}
                  <text x="190" y="176" textAnchor="middle" fill="#9AC0DC" fontSize="9.5">
                    {uiLang === 'fa' ? 'تغییرمکان قاب و دیاگرام لنگر خمشی (FEM)' : '2D Portal Frame Drift & Bending Moment'}
                  </text>
                </g>
              )}

              {observatory === 'math' && (
                <g>
                  <line x1="26" y1="148" x2="354" y2="148" stroke="#6BA0C7" strokeWidth="1.4" />
                  <line x1="26" y1="148" x2="26" y2="26" stroke="#6BA0C7" strokeWidth="1.2" opacity="0.65" />
                  <path d={mathSvg.overlap} fill="#E05A47" fillOpacity="0.48" />
                  <path d={mathSvg.sCurve} fill="none" stroke="#E6BA72" strokeWidth="2.4" />
                  <path d={mathSvg.rCurve} fill="none" stroke="#72A8D1" strokeWidth="2.4" />
                  <line
                    x1={mathSvg.sMeanPx}
                    y1="56"
                    x2={mathSvg.sMeanPx}
                    y2="148"
                    stroke="#E6BA72"
                    strokeDasharray="3 3"
                    strokeWidth="1.1"
                    opacity="0.8"
                  />
                  <line
                    x1={mathSvg.rMeanPx}
                    y1="50"
                    x2={mathSvg.rMeanPx}
                    y2="148"
                    stroke="#72A8D1"
                    strokeDasharray="3 3"
                    strokeWidth="1.1"
                    opacity="0.8"
                  />
                  <text x={mathSvg.sMeanPx} y="44" textAnchor="middle" fill="#ECC789" fontSize="10" fontWeight="700">
                    S (Load)
                  </text>
                  <text x={mathSvg.rMeanPx} y="38" textAnchor="middle" fill="#9AC0DC" fontSize="10" fontWeight="700">
                    R (Resistance)
                  </text>
                  <text x="190" y="173" textAnchor="middle" fill="#C6D5E1" fontSize="9.5">
                    {uiLang === 'fa'
                      ? 'ناحیه همپوشانی قرمز: احتمال گسیختگی Pf = P(R < S)'
                      : 'Shaded Overlap Tail: Failure Probability Pf = P(R < S)'}
                  </text>
                </g>
              )}

              {observatory === 'seismic' && (
                <g>
                  <line x1="30" y1="156" x2="184" y2="156" stroke="#6BA0C7" strokeWidth="2" />
                  <rect x="74" y="144" width="68" height="10" rx="2" fill="#D49A42" />
                  <line x1="82" y1="144" x2={82 + obsData.sway * 0.45} y2="108" stroke="#E6EDF3" strokeWidth="3" />
                  <line x1="134" y1="144" x2={134 + obsData.sway * 0.45} y2="108" stroke="#E6EDF3" strokeWidth="3" />
                  <line x1={78 + obsData.sway * 0.45} y1="108" x2={138 + obsData.sway * 0.45} y2="108" stroke="#72A8D1" strokeWidth="4" />

                  <line x1={82 + obsData.sway * 0.45} y1="108" x2={82 + obsData.sway * 0.92} y2="72" stroke="#E6EDF3" strokeWidth="3" />
                  <line x1={134 + obsData.sway * 0.45} y1="108" x2={134 + obsData.sway * 0.92} y2="72" stroke="#E6EDF3" strokeWidth="3" />
                  <line x1={78 + obsData.sway * 0.92} y1="72" x2={138 + obsData.sway * 0.92} y2="72" stroke="#72A8D1" strokeWidth="4" />

                  <line x1={82 + obsData.sway * 0.92} y1="72" x2={82 + obsData.sway * 1.3} y2="36" stroke="#E6EDF3" strokeWidth="3" />
                  <line x1={134 + obsData.sway * 0.92} y1="72" x2={134 + obsData.sway * 1.3} y2="36" stroke="#E6EDF3" strokeWidth="3" />
                  <line x1={78 + obsData.sway * 1.3} y1="36" x2={138 + obsData.sway * 1.3} y2="36" stroke="#E6BA72" strokeWidth="4" />

                  <line x1="208" y1="144" x2="354" y2="144" stroke="#6BA0C7" strokeWidth="1.4" />
                  <line x1="208" y1="144" x2="208" y2="32" stroke="#6BA0C7" strokeWidth="1.4" />
                  <path
                    d={`M 208 ${120 - 10 * loadFactor} L 230 ${Math.max(38, 92 - 26 * loadFactor)} L 278 ${Math.max(38, 92 - 26 * loadFactor)} Q 308 ${105 - 12 * loadFactor} 350 132`}
                    fill="none"
                    stroke="#E6BA72"
                    strokeWidth="2.4"
                  />
                  <circle
                    cx={254 + obsData.sway * 0.65}
                    cy={Math.max(38, 92 - 26 * loadFactor)}
                    r="4.5"
                    fill="#0B1B2B"
                    stroke="#E6BA72"
                    strokeWidth="2"
                  />
                  <text x="282" y="166" textAnchor="middle" fill="#9AC0DC" fontSize="9.5">
                    Sa(T) Design Spectrum
                  </text>
                </g>
              )}

              {observatory === 'infra' && (
                <g>
                  <path d="M 28 60 L 58 140 L 154 140 L 184 60" fill="none" stroke="#C6D5E1" strokeWidth="3.5" />
                  <path
                    d={`M ${48 - 7 * loadFactor} ${124 - 22 * loadFactor + obsData.sway * 0.14} L 58 140 L 154 140 L ${164 + 7 * loadFactor} ${124 - 22 * loadFactor + obsData.sway * 0.14} Z`}
                    fill="#72A8D1"
                    fillOpacity="0.34"
                    stroke="#72A8D1"
                    strokeWidth="2"
                  />
                  <path d="M 224 44 L 238 44 L 248 140 L 216 140 Z" fill="#94A8B6" />
                  <line x1="204" y1="140" x2="356" y2="140" stroke="#6BA0C7" strokeWidth="2" />
                  <polygon
                    points={`248,140 ${248 + 34 * loadFactor},140 248,62`}
                    fill="#D49A42"
                    fillOpacity="0.28"
                    stroke="#E6BA72"
                    strokeWidth="1.8"
                  />
                  <line x1="248" y1="62" x2="354" y2="62" stroke="#E6BA72" strokeWidth="1.4" strokeDasharray="4 3" />
                  <text x="106" y="168" textAnchor="middle" fill="#9AC0DC" fontSize="9.5">
                    {uiLang === 'fa' ? 'کانال هیدرولیکی' : 'Open Channel'}
                  </text>
                  <text x="292" y="168" textAnchor="middle" fill="#ECC789" fontSize="9.5">
                    {uiLang === 'fa' ? 'فشار خاک رانکین' : 'Rankine Earth Pressure'}
                  </text>
                </g>
              )}

              {observatory === 'special' && (
                <g>
                  <line x1="108" y1="32" x2="108" y2="156" stroke="#C6D5E1" strokeWidth="4" />
                  <line x1="272" y1="32" x2="272" y2="156" stroke="#C6D5E1" strokeWidth="4" />
                  {[42, 72, 144, 174].map((x) => (
                    <line key={`l-${x}`} x1="108" y1="38" x2={x} y2="120" stroke="#E6BA72" strokeOpacity="0.78" strokeWidth="1.3" />
                  ))}
                  {[206, 236, 308, 338].map((x) => (
                    <line key={`r-${x}`} x1="272" y1="38" x2={x} y2="120" stroke="#E6BA72" strokeOpacity="0.78" strokeWidth="1.3" />
                  ))}
                  <path
                    d={`M 20 120 L 108 120 Q 190 ${120 + 6.5 * loadFactor} 272 120 L 360 120`}
                    fill="none"
                    stroke="#72A8D1"
                    strokeWidth="4"
                  />
                  <g transform={`translate(${182 + obsData.sway * 1.9}, ${105 + 2.2 * loadFactor})`}>
                    <rect x="-18" y="0" width="36" height="11" rx="2" fill="#D49A42" />
                    <circle cx="-11" cy="13" r="3" fill="#E6EDF3" />
                    <circle cx="11" cy="13" r="3" fill="#E6EDF3" />
                  </g>
                  <text x="190" y="172" textAnchor="middle" fill="#9AC0DC" fontSize="9.5">
                    {uiLang === 'fa' ? 'پل کابلی تحت بار متحرک HL-93' : 'Cable-Stayed Deck under Moving HL-93 Load'}
                  </text>
                </g>
              )}
            </svg>

            {/* Live Tabular Numerical Readout Strip inside Blueprint Stage */}
            <div className="bg-[#081522]/90 border-t border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <div>
                  <span className="text-[#9AB1C2] me-1.5">
                    {uiLang === 'fa' ? obsData.metric1LabelFa : obsData.metric1LabelEn}:
                  </span>
                  <span className="font-mono-tabular font-bold text-[#ECC789]" dir="ltr">
                    {obsData.metric1Value}
                  </span>
                </div>
                <div>
                  <span className="text-[#9AB1C2] me-1.5">
                    {uiLang === 'fa' ? obsData.metric2LabelFa : obsData.metric2LabelEn}:
                  </span>
                  <span className="font-mono-tabular font-bold text-white" dir="ltr">
                    {obsData.metric2Value}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsObsPaused((p) => !p)}
                className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/16 text-[#DCE6EE] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {isObsPaused ? (
                  <>
                    <Play className="w-3 h-3 text-[#ECC789]" />
                    <span>{uiLang === 'fa' ? 'پخش' : 'Play'}</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3 h-3 text-[#ECC789]" />
                    <span>{uiLang === 'fa' ? 'توقف' : 'Pause'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Interactive Control & Governing Equation Deck */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label
                    htmlFor="home-obs-load-slider"
                    className="font-semibold text-[#173B59] dark:text-[#E6EDF3] inline-flex items-center gap-1.5"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#D49A42] shrink-0" />
                    <span>{uiLang === 'fa' ? obsData.sliderLabelFa : obsData.sliderLabelEn}</span>
                  </label>
                  <span className="font-mono-tabular font-bold text-[#173B59] dark:text-[#ECC789]" dir="ltr">
                    {loadFactor.toFixed(2)}×
                  </span>
                </div>
                <input
                  id="home-obs-load-slider"
                  type="range"
                  min={0.45}
                  max={1.95}
                  step={0.05}
                  value={loadFactor}
                  onChange={(e) => setLoadFactor(Number(e.target.value))}
                  className="w-full home-eng-slider"
                />
                <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#647783] dark:text-[#94A8B6]" dir="ltr">
                  <span>0.45×</span>
                  <span>1.20×</span>
                  <span>1.95×</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#647783] dark:text-[#94A8B6]">
                  {uiLang === 'fa' ? 'معادله حاکم بر مدل:' : 'Governing Engineering Equation:'}
                </div>
                <div
                  dir="ltr"
                  className="rounded-xl bg-[#F4F6F8] dark:bg-[#0B1722] border border-[#647783]/20 dark:border-[#243B4E] px-3.5 py-3 text-center text-[#173B59] dark:text-[#9AC0DC] overflow-x-auto"
                >
                  <TextbookMath expr={obsData.eq} displayMode={false} size="xs" />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={obsData.onFaculty}
                className="min-h-[42px] text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F] hover:underline cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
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
                className="ios-tab-press min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold bg-[#173B59] hover:bg-[#102B42] dark:bg-[#1F4E75] dark:hover:bg-[#2A6391] text-white cursor-pointer whitespace-nowrap"
              >
                {uiLang === 'fa' ? obsData.labFa : obsData.labEn}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }
);

export const UniversityHomeView: React.FC<UniversityHomeViewProps> = ({
  langMode,
  chapters,
  totalModulesCount,
  onOpenFaculties,
  onPrefetchFaculty,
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

  const [heroImgStage, setHeroImgStage] = useState<0 | 1 | 2>(0);
  const [labImgFailed, setLabImgFailed] = useState<boolean>(false);
  const [bridgeImgFailed, setBridgeImgFailed] = useState<boolean>(false);

  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const stats = useMemo(() => getFacultyStats(), []);
  const activeMathLabsCount = FAC12_ACTIVE_VIRTUAL_LABS_COUNT;
  const totalInteractiveLabs = CALCULATORS.length + activeMathLabsCount;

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

  const fac12Info = useMemo(() => getFacultyById('fac12'), []);
  const fac12ActiveLessons = useMemo(
    () => (fac12Info ? fac12Info.subtopics.filter((s) => s.status !== 'upcoming').length : 48),
    [fac12Info]
  );

  const visibleFaculties = useMemo(() => {
    if (facultyCluster === 'all') return UNIVERSITY_FACULTIES;
    const allowed = new Set<string>(CLUSTER_IDS[facultyCluster]);
    return UNIVERSITY_FACULTIES.filter((f) => allowed.has(f.id));
  }, [facultyCluster]);

  const scrollToSection = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectRoadmapCluster = (cluster: Exclude<FacultyCluster, 'all'>) => {
    setFacultyCluster(cluster);
    scrollToSection('faculties-directory');
  };

  const heroSrc = heroImgStage === 0 ? heroCampusImg : '/images/civil_campus_panorama.webp';

  const roadmapStages = useMemo(
    () =>
      [
        {
          num: '01',
          cluster: 'foundations' as const,
          codes: 'CE-000 · ENG-000 · CE-100',
          titleFa: 'پایه‌های ریاضی، زبان و مکانیک',
          titleEn: 'Math, English & Mechanics Core',
          descFa: 'ریاضیات مهندسی، زبان انگلیسی عمومی و تخصصی عمران، استاتیک و مقاومت مصالح',
          descEn: 'Calculus, linear algebra, General & Civil English, statics & mechanics of materials.',
        },
        {
          num: '02',
          cluster: 'structures' as const,
          codes: 'CE-200 · CE-500 · CE-600 · CE-700',
          titleFa: 'تحلیل و طراحی سازه و زلزله',
          titleEn: 'Structures & Earthquake',
          descFa: 'تحلیل ماتریسی و FEM، طراحی بتن‌آرمه، سازه‌های فولادی و دینامیک چوپرا',
          descEn: 'Matrix FEM analysis, reinforced concrete, steel design & seismic dynamics.',
        },
        {
          num: '03',
          cluster: 'infra' as const,
          codes: 'CE-300 · CE-400 · CE-800',
          titleFa: 'ژئوتکنیک، راه و منابع آب',
          titleEn: 'Geotech, Highways & Water',
          descFa: 'مکانیک خاک و مهندسی پی، طرح هندسی راه و ترافیک، هیدرولیک و هیدرولوژی',
          descEn: 'Soil mechanics, foundations, highway geometry, hydraulics & hydrology.',
        },
        {
          num: '04',
          cluster: 'mgmt_special' as const,
          codes: 'CE-900 · CE-950 · CE-990',
          titleFa: 'اجرا، ژئوماتیک و سازه‌های خاص',
          titleEn: 'Delivery, Geomatics & Special',
          descFa: 'نقشه‌برداری، مدیریت پروژه و متره، پل‌های دهانه‌بلند، تونل و برج‌ها',
          descEn: 'Surveying, construction management, long-span bridges & tunneling.',
        },
      ] as const,
    []
  );

  return (
    <div className="space-y-12 lg:space-y-16 pb-8">
      {/* =================================================================== */}
      {/* 1. MONUMENTAL ARCHITECTURAL UNIVERSITY CAMPUS ENTRANCE              */}
      {/* =================================================================== */}
      <section className="relative overflow-hidden -mx-4 sm:mx-0 -mt-5 sm:mt-0 rounded-none sm:rounded-[28px] bg-[#0B1C2C] border-b sm:border border-[#647783]/25 dark:border-[#243B4E] shadow-[0_24px_60px_-24px_rgba(11,28,44,0.45)]">
        {/* Crown Architectural Hairline Accent */}
        <div
          className="h-[3px] w-full bg-gradient-to-l from-[#D49A42] via-[#ECC789] to-[#173B59]"
          aria-hidden="true"
        />

        {/* Mobile Full-Bleed Architectural Campus Crest (< lg) */}
        <div className="relative lg:hidden h-64 sm:h-80 w-full overflow-hidden bg-[#0B1C2C]">
          {heroImgStage < 2 ? (
            <img
              src={heroSrc}
              alt={
                uiLang === 'fa'
                  ? 'نمای پانورامای پردیس مدرن دانشگاه دیجیتال مهندسی عمران و پل کابلی در گرگ‌ومیش'
                  : 'Twilight architectural panorama of the Digital University of Civil Engineering campus and cable-stayed bridge'
              }
              {...getImageDeliveryAttrs('hero', 'panorama_16_9')}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgStage((s) => (s === 0 ? 1 : 2))}
              className="w-full h-full object-cover object-center hero-cinematic-drift"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#173B59] via-[#102B42] to-[#081522]" />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0B1C2C] via-[#0B1C2C]/30 to-[#0B1C2C]/25"
            aria-hidden="true"
          />
          {/* Crisp Architectural Corner Registration Marks */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none opacity-55"
            viewBox="0 0 600 280"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M 18 46 L 18 18 L 54 18" fill="none" stroke="#D49A42" strokeWidth="1.3" />
            <path d="M 582 46 L 582 18 L 546 18" fill="none" stroke="#D49A42" strokeWidth="1.3" />
          </svg>
        </div>

        {/* Main Hero Architectural Stage */}
        <div className="relative lg:min-h-[530px] flex flex-col justify-between">
          {/* Desktop Full-Bleed Atmospheric Photography Layer (lg+) */}
          <div className="hidden lg:block absolute inset-0 overflow-hidden" aria-hidden="true">
            {heroImgStage < 2 ? (
              <img
                src={heroSrc}
                alt=""
                {...getImageDeliveryAttrs('hero', 'panorama_16_9')}
                referrerPolicy="no-referrer"
                onError={() => setHeroImgStage((s) => (s === 0 ? 1 : 2))}
                className={`w-full h-full object-cover object-[35%_center] ${
                  isRtl ? 'hero-cinematic-drift' : 'hero-cinematic-drift-flip'
                }`}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#173B59] via-[#102B42] to-[#081522]" />
            )}

            {/* Measured Architectural Gradient Scrim:
                Preserves crystal-clear golden pavilion & cable-stayed bridge while guaranteeing WCAG AA text contrast */}
            <div
              className={`absolute inset-0 ${
                isRtl
                  ? 'bg-[linear-gradient(270deg,rgba(8,21,34,0.94)_0%,rgba(11,28,44,0.86)_36%,rgba(11,28,44,0.52)_56%,rgba(11,28,44,0.16)_76%,rgba(8,21,34,0.06)_100%)]'
                  : 'bg-[linear-gradient(90deg,rgba(8,21,34,0.94)_0%,rgba(11,28,44,0.86)_36%,rgba(11,28,44,0.52)_56%,rgba(11,28,44,0.16)_76%,rgba(8,21,34,0.06)_100%)]'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081522]/80 via-transparent to-[#081522]/35" />

            {/* Subtle Architectural Blueprint Elevation Geometry Overlay */}
            <svg
              className={`absolute inset-0 w-full h-full pointer-events-none ${!isRtl ? '-scale-x-100' : ''}`}
              viewBox="0 0 1280 540"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <pattern id="hero-monograph-grid" width="44" height="44" patternUnits="userSpaceOnUse">
                  <path
                    d="M 44 0 L 0 0 0 44"
                    fill="none"
                    stroke="#D49A42"
                    strokeOpacity="0.065"
                    strokeWidth="0.75"
                  />
                </pattern>
                <linearGradient id="hero-monograph-mask-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="white" stopOpacity="0" />
                  <stop offset="46%" stopColor="white" stopOpacity="0.14" />
                  <stop offset="68%" stopColor="white" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="white" stopOpacity="1" />
                </linearGradient>
                <mask id="hero-monograph-mask">
                  <rect width="1280" height="540" fill="url(#hero-monograph-mask-grad)" />
                </mask>
              </defs>

              <rect width="1280" height="540" fill="url(#hero-monograph-grid)" mask="url(#hero-monograph-mask)" />

              {/* Precision Golden Corner Brackets & Compass Arcs */}
              <g stroke="#D49A42" fill="none">
                <path d="M 32 76 L 32 32 L 76 32" strokeWidth="1.25" opacity="0.55" />
                <path d="M 1248 76 L 1248 32 L 1204 32" strokeWidth="1.25" opacity="0.55" />
                <circle cx="1175" cy="96" r="168" strokeWidth="0.85" strokeDasharray="3 6" opacity="0.2" />
                <circle cx="1175" cy="96" r="112" strokeWidth="0.75" opacity="0.18" />
                <line x1="760" y1="32" x2="1190" y2="32" strokeWidth="0.7" opacity="0.22" />
                <line x1="720" y1="504" x2="1248" y2="504" strokeWidth="0.85" opacity="0.25" />
                <path d="M 1234 504 L 1248 504 L 1248 490" strokeWidth="1.3" opacity="0.5" />
              </g>
            </svg>
          </div>

          {/* Foreground Hero Grid: Editorial Narrative + Open-Side Frosted Architectural Plate */}
          <div className="relative z-10 px-5 sm:px-8 lg:px-12 pt-5 pb-7 sm:py-10 lg:py-14 flex-1 flex flex-col justify-center">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-end">
              {/* Primary Editorial Column */}
              <div className="lg:max-w-[58%] xl:max-w-none xl:col-span-7 space-y-6">
                {/* Bespoke Architectural University Seal + Clean Unboxed Identity Line */}
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-2xl bg-[#122D45]/90 border border-[#D49A42]/50 flex items-center justify-center shrink-0 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)]"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 40 40" className="w-7 h-7">
                      <circle cx="20" cy="20" r="16" fill="none" stroke="#D49A42" strokeWidth="0.9" strokeDasharray="2 2.5" opacity="0.65" />
                      <path d="M 6 29 L 34 29" stroke="#D49A42" strokeWidth="2" strokeLinecap="round" />
                      <path d="M 9 29 Q 20 14 31 29" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
                      <path d="M 20 7 L 20 29" stroke="#D49A42" strokeWidth="2.1" strokeLinecap="round" />
                      <path
                        d="M 20 9.5 L 10 25 M 20 9.5 L 30 25 M 20 15 L 13.5 26 M 20 15 L 26.5 26"
                        stroke="#ECC789"
                        strokeWidth="1.15"
                        strokeLinecap="round"
                        opacity="0.9"
                      />
                    </svg>
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs sm:text-[13px] font-bold text-[#ECC789]">
                      {uiLang === 'fa'
                        ? 'دانشگاه دیجیتال مهندسی عمران'
                        : 'Digital University of Civil Engineering'}
                    </div>
                    <div className="text-[11px] sm:text-xs text-[#C6D5E1] flex flex-wrap items-center gap-1.5">
                      <span>
                        {uiLang === 'fa'
                          ? `${stats.totalFaculties} دانشکده تخصصی`
                          : `${stats.totalFaculties} Specialized Faculties`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{uiLang === 'fa' ? 'استاندارد بین‌المللی SI' : 'International SI Standard'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{uiLang === 'fa' ? 'شبیه‌سازی زنده و FEM' : 'Live Solvers & FEM'}</span>
                    </div>
                  </div>
                </div>

                {/* Commanding Balanced Display Headline */}
                <div className="space-y-3.5">
                  <h1 className="text-[1.95rem] sm:text-[2.65rem] lg:text-[3.05rem] font-bold text-white leading-[1.24] ltr:tracking-tight [text-wrap:balance]">
                    {langMode === 'en'
                      ? 'The Complete Interactive University of Civil Engineering'
                      : 'دانشگاه جامع و تعاملی مهندسی عمران'}
                  </h1>

                  {langMode === 'bi' && (
                    <p className="text-sm font-medium text-[#B8CAD8]" dir="ltr">
                      Civil Engineering Digital University · Architecture of Computation & Structure
                    </p>
                  )}

                  <p className="text-[14.5px] sm:text-[16px] text-[#DCE6EE] leading-[1.95] max-w-xl">
                    {langMode === 'en'
                      ? 'From foundational mathematics, statics, and mechanics of materials to 2D frame FEM, geotechnics, concrete, steel, seismic dynamics, and long-span bridges—crafted as one living engineering campus.'
                      : 'از نخستین معادلهٔ ریاضیات مهندسی، استاتیک و مقاومت مصالح تا تحلیل قاب FEM، مکانیک خاک، بتن‌آرمه، فولاد، دینامیک زلزله و پل‌های دهانه‌بلند — در یک پردیس دانشگاهی زنده و تعاملی.'}
                  </p>
                </div>

                {/* Focused Action Hierarchy: 1 Primary Gold CTA + 1 Glass Secondary + Live Lab Anchor */}
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenFaculties(null)}
                    className="min-h-[48px] px-6 py-3 rounded-xl text-sm font-bold bg-[#D49A42] hover:bg-[#E1AE5F] text-[#0B1C2C] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_10px_28px_-10px_rgba(212,154,66,0.65)] whitespace-nowrap shrink-0"
                  >
                    <Building2 className="w-4 h-4 shrink-0" />
                    <span>
                      {t(`ورود به ${stats.totalFaculties} دانشکده`, `Explore ${stats.totalFaculties} Faculties`)}
                    </span>
                    {isRtl ? (
                      <ArrowLeft className="w-4 h-4 shrink-0" />
                    ) : (
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onOpenCivilIntro}
                    className="min-h-[48px] px-5 py-3 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/18 text-white border border-white/25 backdrop-blur-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <GraduationCap className="w-4 h-4 text-[#ECC789] shrink-0" />
                    <span>{t('شروع از صفر (پیش‌فصل ۰)', 'Start From Zero (Pre-Ch. 0)')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('live-observatory')}
                    className="min-h-[44px] px-3 py-2 text-xs sm:text-[13px] font-semibold text-[#C6D5E1] hover:text-[#ECC789] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>{t('تجربه آزمایشگاه زنده', 'Try Live Observatory')}</span>
                    <ArrowDown className="w-3.5 h-3.5 text-[#D49A42]" />
                  </button>
                </div>

                {/* Inline Resume Strip on Mobile / Tablet / Standard Desktop (< xl) */}
                {lastStudied && lastStudiedFaculty && lastStudiedSubtopic && (
                  <div className="xl:hidden pt-3.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="min-w-0 text-[#C6D5E1]">
                      <span className="font-semibold text-[#ECC789]">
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
                      className="inline-flex items-center gap-1 font-bold text-[#ECC789] hover:underline cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <Play className="w-3 h-3 text-[#D49A42]" />
                      <span>{uiLang === 'fa' ? 'ادامه درس' : 'Resume'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* XL Open-Side Architectural Spotlight Plate (Floats cleanly over dark reflecting canal, zero headline overlap) */}
              <div className="hidden xl:flex xl:col-span-5 justify-end">
                {lastStudied && lastStudiedFaculty && lastStudiedSubtopic ? (
                  <div className="w-full max-w-[330px] rounded-2xl bg-[#091826]/78 backdrop-blur-md border border-white/18 p-5 space-y-3.5 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.65)]">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#ECC789]">
                      <span>{uiLang === 'fa' ? 'ادامه آخرین مطالعه شما' : 'Continue Where You Left Off'}</span>
                      <span className="font-mono-tabular text-[#A8B7C1]" dir="ltr">
                        {lastStudiedFaculty.code}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-white leading-snug line-clamp-2">
                        {langMode === 'en' ? lastStudiedSubtopic.titleEn : lastStudiedSubtopic.titleFa}
                      </div>
                      <div className="text-xs text-[#B4C6D4] truncate">
                        {langMode === 'en' ? lastStudiedFaculty.titleEn : lastStudiedFaculty.titleFa}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenFaculties(lastStudiedFaculty.id, lastStudied.lessonId)}
                      className="w-full min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold bg-[#D49A42] hover:bg-[#E1AE5F] text-[#0B1C2C] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 shrink-0" />
                      <span>{uiLang === 'fa' ? 'ورود مستقیم به درس' : 'Resume Lesson'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="w-full max-w-[330px] rounded-2xl bg-[#091826]/76 backdrop-blur-md border border-white/18 p-5 space-y-3.5 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.65)]">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#ECC789]">
                      <span>{uiLang === 'fa' ? 'ویژه دانشجویان جدید' : 'Featured Foundation Faculty'}</span>
                      <span className="font-mono-tabular text-[#A8B7C1]" dir="ltr">
                        CE-000
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-white leading-snug">
                        {uiLang === 'fa'
                          ? 'دانشکده ریاضیات و محاسبات مهندسی'
                          : 'Faculty of Civil Engineering Mathematics'}
                      </div>
                      <div className="text-xs text-[#C6D5E1] leading-relaxed">
                        {uiLang === 'fa'
                          ? `${fac12ActiveLessons} درسنامه جامع · ${activeMathLabsCount} آزمایشگاه تعاملی (حسابان، ماتریس، فوریه، مونت‌کارلو)`
                          : `${fac12ActiveLessons} full lessons · ${activeMathLabsCount} interactive labs (Calculus, Matrices, Fourier, Monte Carlo)`}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenFaculties('fac12')}
                      className="w-full min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold bg-white/12 hover:bg-white/20 text-white border border-white/20 transition-colors inline-flex items-center justify-between gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Sigma className="w-3.5 h-3.5 text-[#ECC789] shrink-0" />
                        <span>{uiLang === 'fa' ? 'مشاهده دانشکده پایه (CE-000)' : 'Explore Math Core (CE-000)'}</span>
                      </span>
                      {isRtl ? (
                        <ChevronLeft className="w-4 h-4 text-[#ECC789] shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-[#ECC789] shrink-0" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Integrated 4-Column Architectural Proof Plinth (100% Live Registry Numbers) */}
        <div className="relative z-10 bg-[#081522]/92 border-t border-white/12 px-5 sm:px-8 lg:px-12 py-4 sm:py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-4 gap-x-6 lg:divide-x rtl:lg:divide-x-reverse lg:divide-white/12">
            <button
              type="button"
              onClick={() => scrollToSection('faculties-directory')}
              className="text-start group cursor-pointer lg:pe-4"
            >
              <div className="font-mono-tabular text-2xl sm:text-[1.75rem] font-bold text-white group-hover:text-[#ECC789] transition-colors">
                {stats.totalFaculties}
              </div>
              <div className="text-[11px] sm:text-xs text-[#B4C6D4] mt-0.5">
                {t('دانشکده تخصصی عمران', 'Specialized Faculties')}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenFaculties(null)}
              className="text-start group cursor-pointer lg:px-5"
            >
              <div className="font-mono-tabular text-2xl sm:text-[1.75rem] font-bold text-white group-hover:text-[#ECC789] transition-colors">
                {stats.totalSubtopics}
              </div>
              <div className="text-[11px] sm:text-xs text-[#B4C6D4] mt-0.5">
                {t('سرفصل و درسنامه تخصصی', 'University Curriculum Topics')}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenCalculators()}
              className="text-start group cursor-pointer lg:px-5"
            >
              <div className="font-mono-tabular text-2xl sm:text-[1.75rem] font-bold text-[#ECC789] group-hover:text-white transition-colors">
                {totalInteractiveLabs}
              </div>
              <div className="text-[11px] sm:text-xs text-[#B4C6D4] mt-0.5">
                {t('آزمایشگاه محاسباتی، ریاضی و FEM', 'Interactive Solvers, Math & FEM Labs')}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenFaculties('fac01')}
              className="text-start group cursor-pointer lg:ps-5"
            >
              <div className="font-mono-tabular text-2xl sm:text-[1.75rem] font-bold text-white group-hover:text-[#ECC789] transition-colors">
                {totalModulesCount}
              </div>
              <div className="text-[11px] sm:text-xs text-[#B4C6D4] mt-0.5">
                {t(
                  `ماژول مقاومت مصالح (${completedModulesCount} تکمیل‌شده)`,
                  `Mechanics Modules (${completedModulesCount} completed)`
                )}
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. INTERACTIVE ENGINEERING OBSERVATORY (LIVE BLUEPRINT BENCH)       */}
      {/* =================================================================== */}
      <LiveEngineeringObservatory
        langMode={langMode}
        onOpenFaculties={onOpenFaculties}
        onOpenCalculators={onOpenCalculators}
      />

      {/* =================================================================== */}
      {/* 3. GUIDED 4-STAGE ACADEMIC ROADMAP (WHERE TO START)                 */}
      {/* =================================================================== */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#173B59] dark:text-white">
              {t('نقشه راه تحصیل در دانشگاه عمران', 'Your 4-Stage Engineering Curriculum')}
            </h2>
            <p className="text-xs sm:text-sm text-[#647783] dark:text-[#94A8B6]">
              {t(
                'روی هر مرحله کلیک کنید تا دانشکده‌های متناظر آن فیلتر شوند.',
                'Select any academic stage to filter its corresponding faculties below.'
              )}
            </p>
          </div>
        </div>

        <div className="relative">
          {/* Connecting Hairline Architectural Rail on Desktop */}
          <div
            className="hidden lg:block absolute top-8 inset-x-10 h-px bg-gradient-to-l from-[#D49A42]/50 via-[#647783]/30 to-[#173B59]/40 pointer-events-none"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {roadmapStages.map((stage) => {
              const isSelected = facultyCluster === stage.cluster;
              return (
                <button
                  key={stage.num}
                  type="button"
                  onClick={() => handleSelectRoadmapCluster(stage.cluster)}
                  onPointerMove={handleIosCardPointerMove}
                  className={`ios-entry-card group text-start rounded-2xl p-5 border cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#173B59] text-white border-[#173B59] shadow-md'
                      : 'bg-white dark:bg-[#122333] border-[#647783]/22 dark:border-[#243B4E] hover:border-[#D49A42]/80 dark:hover:border-[#E1AE5F]/70 shadow-xs'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
                  >
                    <span className="ios-card-spotlight pointer-events-none absolute inset-0" />
                  </span>
                  <div className="relative z-10 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`ios-emblem-spring w-9 h-9 rounded-xl font-mono-tabular text-sm font-bold flex items-center justify-center border ${
                          isSelected
                            ? 'bg-[#D49A42] text-[#0B1C2C] border-[#D49A42]'
                            : 'bg-[#F4F6F8] dark:bg-[#0B1722] text-[#173B59] dark:text-[#ECC789] border-[#647783]/20 dark:border-[#243B4E] group-hover:border-[#D49A42]/60'
                        }`}
                      >
                        {stage.num}
                      </span>
                      <span
                        className={`font-mono-tabular text-[11px] truncate ${
                          isSelected ? 'text-[#ECC789]' : 'text-[#647783] dark:text-[#94A8B6]'
                        }`}
                        dir="ltr"
                      >
                        {stage.codes}
                      </span>
                    </div>

                    <div
                      className={`text-sm font-bold leading-snug ${
                        isSelected ? 'text-white' : 'text-[#173B59] dark:text-white'
                      }`}
                    >
                      {uiLang === 'fa' ? stage.titleFa : stage.titleEn}
                    </div>

                    <p
                      className={`text-xs leading-[1.8] ${
                        isSelected ? 'text-[#DCE6EE]' : 'text-[#647783] dark:text-[#94A8B6]'
                      }`}
                    >
                      {uiLang === 'fa' ? stage.descFa : stage.descEn}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 4. ARCHITECTURAL 12-FACULTY DIRECTORY                               */}
      {/* =================================================================== */}
      <section id="faculties-directory" className="scroll-mt-20 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#173B59] dark:text-white">
              {t('دانشکده‌های دانشگاه عمران', `The ${stats.totalFaculties} Specialized Faculties`)}
            </h2>
            <p className="text-xs sm:text-sm text-[#647783] dark:text-[#94A8B6]">
              {t(
                'هر دانشکده شامل درسنامه‌های جامع دانشگاهی، نمودارهای فنی و آزمایشگاه تعاملی است.',
                'Each faculty includes comprehensive university lessons, technical diagrams, and interactive labs.'
              )}
            </p>
          </div>

          {/* Segmented Cluster Filter */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] overflow-x-auto no-scrollbar max-w-full">
            {(
              [
                { id: 'all', fa: `همه (${stats.totalFaculties})`, en: `All (${stats.totalFaculties})` },
                { id: 'foundations', fa: 'پایه، ریاضی و زبان (۳)', en: 'Foundations (3)' },
                { id: 'structures', fa: 'سازه و زلزله (۴)', en: 'Structures (4)' },
                { id: 'infra', fa: 'خاک، راه و آب (۳)', en: 'Geo & Infra (3)' },
                { id: 'mgmt_special', fa: 'اجرا و خاص (۳)', en: 'Mgmt & Special (3)' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFacultyCluster(btn.id)}
                className={`ios-tab-press min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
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
          {visibleFaculties.map((fac, idx) => {
            const activeLessons = fac.subtopics.filter((s) => s.status !== 'upcoming').length;
            const totalLessons = fac.subtopics.length;
            const readinessRatio = totalLessons > 0 ? Math.round((activeLessons / totalLessons) * 100) : 0;
            const enterDelayMs = Math.min(idx * 24, 192);

            return (
              <button
                key={`${facultyCluster}-${fac.id}`}
                type="button"
                onClick={() => onOpenFaculties(fac.id)}
                onPointerEnter={() => onPrefetchFaculty?.(fac.id)}
                onFocus={() => onPrefetchFaculty?.(fac.id)}
                onPointerMove={handleIosCardPointerMove}
                style={{ '--ios-enter-delay': `${enterDelayMs}ms` } as React.CSSProperties}
                className={`ios-entry-card ios-card-enter group text-start bg-white dark:bg-[#122333] border border-[#647783]/22 dark:border-[#243B4E] ${UNIFIED_FACULTY_HOVER} rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 cursor-pointer shadow-xs`}
              >
                <FacultyCardHoverChrome isRtl={isRtl} />

                <div className="relative z-10 space-y-3.5">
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

                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#173B59] dark:text-white group-hover:text-[#1F4E75] dark:group-hover:text-[#E1AE5F] transition-colors duration-200 leading-snug">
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
                    <rect x="0" y="0" width="100" height="2" className="fill-[#647783]/15 dark:fill-[#243B4E]" />
                    <rect
                      x={isRtl ? 100 - Math.max(readinessRatio, 12) : 0}
                      y="0"
                      width={Math.max(readinessRatio, 12)}
                      height="2"
                      className="fill-[#D49A42] dark:fill-[#E1AE5F] opacity-75 group-hover:opacity-100 transition-opacity duration-300"
                    />
                  </svg>

                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F]">
                    <span className="transition-colors duration-200 group-hover:text-[#0F273B] dark:group-hover:text-[#ECC789]">
                      {uiLang === 'fa' ? 'ورود به دانشکده' : 'Open Faculty'}
                    </span>
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#F4F6F8] dark:bg-[#0D1C29] border border-[#647783]/18 dark:border-[#243B4E] group-hover:bg-[#173B59] group-hover:border-[#173B59] dark:group-hover:bg-[#D49A42] dark:group-hover:border-[#D49A42] transition-colors duration-250">
                      {isRtl ? (
                        <ArrowLeft className="w-3.5 h-3.5 text-[#D49A42] group-hover:text-white dark:group-hover:text-[#0F273B] ios-arrow-glide-rtl" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-[#D49A42] group-hover:text-white dark:group-hover:text-[#0F273B] ios-arrow-glide-ltr" />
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
      {/* 5. ASYMMETRIC ENGINEERING STUDIOS & LABS EDITORIAL SHOWCASE         */}
      {/* =================================================================== */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-[#173B59] dark:text-white">
            {t('آزمایشگاه‌ها، استودیو سه‌بعدی و منابع مرجع', 'Engineering Studios, Solvers & Reference Vault')}
          </h2>
          <p className="text-xs sm:text-sm text-[#647783] dark:text-[#94A8B6]">
            {t(
              'محیط‌های محاسباتی واقعی برای تحلیل قاب، شبیه‌سازی سه‌بعدی شکست، آزمون‌ها و جداول مهندسی.',
              'Computational workbenches for frame analysis, 3D fracture simulation, graded exams, and steel tables.'
            )}
          </p>
        </div>

        {/* Asymmetric Photographic Bento Pair (7 / 5 Desktop Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Marquee Photographic Studio Card 1: Structural & SI Computational Labs */}
          <button
            type="button"
            onClick={() => onOpenCalculators()}
            onPointerMove={handleIosCardPointerMove}
            className="ios-entry-card lg:col-span-7 group rounded-2xl border border-[#243B4E] hover:border-[#D49A42]/75 bg-[#0B1C2C] text-start min-h-[260px] sm:min-h-[290px] flex flex-col justify-end p-6 sm:p-7 cursor-pointer shadow-sm"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
            >
              {!labImgFailed ? (
                <img
                  src={studioStructuralLabImg}
                  alt={
                    uiLang === 'fa'
                      ? 'تالار آزمایشگاه سازه و بارگذاری تیر بتنی با جک هیدرولیک'
                      : 'Modern structural engineering testing hall with hydraulic portal load frame'
                  }
                  {...getImageDeliveryAttrs('card', 'panorama_16_9')}
                  referrerPolicy="no-referrer"
                  onError={() => setLabImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover object-center studio-card-photo"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#173B59] via-[#102B42] to-[#081522]" />
              )}

              {/* Measured Scrim for WCAG AA Contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#081522]/96 via-[#0B1C2C]/62 to-[#0B1C2C]/18" />
              <span className="ios-card-spotlight pointer-events-none absolute inset-0" />
            </span>

            <div className="relative z-10 space-y-2.5 max-w-lg">
              <div className="text-xs font-semibold text-[#ECC789] flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#D49A42] shrink-0" />
                <span className="font-mono-tabular">
                  {uiLang === 'fa'
                    ? `${CALCULATORS.length} ماشین‌حساب SI · قاب FEM · استودیو چوپرا`
                    : `${CALCULATORS.length} SI Solvers · 2D Frame FEM · Chopra Studio`}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                {t('مرکز آزمایشگاه‌های محاسباتی عمران', 'Computational Civil Engineering Labs')}
              </h3>
              <p className="text-xs sm:text-sm text-[#DCE6EE] leading-relaxed">
                {t(
                  'تحلیل مستقیم قاب دوبعدی، طراحی تیر و ستون بتن و فولاد، ژئوتکنیک، زلزله و هیدرولیک با خروجی گام‌به‌گام.',
                  'Run 2D frame FEM, concrete & steel member checks, soil consolidation, seismic spectra, and open-channel flow.'
                )}
              </p>
              <div className="pt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#ECC789] group-hover:text-white transition-colors duration-200">
                <span>{uiLang === 'fa' ? 'ورود به آزمایشگاه‌ها' : 'Open Engineering Labs'}</span>
                {isRtl ? (
                  <ArrowLeft className="w-3.5 h-3.5 ios-arrow-glide-rtl" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5 ios-arrow-glide-ltr" />
                )}
              </div>
            </div>
          </button>

          {/* Marquee Photographic Studio Card 2: 3D Animation, Fracture & Bridges Studio */}
          <button
            type="button"
            onClick={() => onOpenAnimations('tension_comp')}
            onPointerMove={handleIosCardPointerMove}
            className="ios-entry-card lg:col-span-5 group rounded-2xl border border-[#243B4E] hover:border-[#D49A42]/75 bg-[#0B1C2C] text-start min-h-[260px] sm:min-h-[290px] flex flex-col justify-end p-6 sm:p-7 cursor-pointer shadow-sm"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
            >
              {!bridgeImgFailed ? (
                <img
                  src={studioBridgeViaductImg}
                  alt={
                    uiLang === 'fa'
                      ? 'پل کابلی دهانه بلند بر فراز دره در گرگ‌ومیش با نورپردازی طلایی'
                      : 'Modern cable-stayed concrete and steel bridge viaduct spanning a misty gorge at twilight'
                  }
                  {...getImageDeliveryAttrs('card', 'panorama_16_9')}
                  referrerPolicy="no-referrer"
                  onError={() => setBridgeImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover object-center studio-card-photo"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#173B59] via-[#102B42] to-[#081522]" />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#081522]/96 via-[#0B1C2C]/62 to-[#0B1C2C]/18" />
              <span className="ios-card-spotlight pointer-events-none absolute inset-0" />
            </span>

            <div className="relative z-10 space-y-2.5">
              <div className="text-xs font-semibold text-[#ECC789] flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#D49A42] shrink-0" />
                <span>{uiLang === 'fa' ? 'شبیه‌ساز تعاملی ۳بعدی' : 'Interactive 3D WebGL Studio'}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                {t('استودیو انیمیشن، شکست و کمانش', '3D Fracture, Buckling & Dynamics')}
              </h3>
              <p className="text-xs sm:text-sm text-[#DCE6EE] leading-relaxed">
                {t(
                  'تست کشش و گلویی‌شدن فولاد، ترک ۴۵ درجه برشی تیر طره، کمانش اوئلر و منشور تنش سه‌بعدی.',
                  'Explore steel necking, cantilever shear cracks, Euler column buckling, and 3D stress prisms.'
                )}
              </p>
              <div className="pt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#ECC789] group-hover:text-white transition-colors duration-200">
                <span>{uiLang === 'fa' ? 'اجرای استودیو ۳بعدی' : 'Launch 3D Studio'}</span>
                {isRtl ? (
                  <ArrowLeft className="w-3.5 h-3.5 ios-arrow-glide-rtl" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5 ios-arrow-glide-ltr" />
                )}
              </div>
            </div>
          </button>
        </div>

        {/* Hairline-Divided 3-Column Academic Utility Strip */}
        <div className="rounded-2xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-[#647783]/18 dark:divide-[#243B4E] overflow-hidden shadow-xs">
          <button
            type="button"
            onClick={() => onOpenAssignments('solved')}
            className="text-start p-5 sm:p-6 hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] transition-colors cursor-pointer space-y-2 group"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F]">
              <BookOpenCheck className="w-4 h-4 text-[#D49A42] shrink-0" />
              <span>{uiLang === 'fa' ? 'تمرین و ارزیابی دانشگاهی' : 'Practice & Graded Exams'}</span>
            </div>
            <div className="text-sm font-bold text-[#173B59] dark:text-white group-hover:text-[#1F4E75] dark:group-hover:text-[#ECC789] transition-colors">
              {t('۳۴ مسئله حل‌شده تشریحی و ۵ آزمون', '34 Worked Problems & 5 Exams')}
            </div>
            <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed">
              {t(
                'حل گام‌به‌گام همراه با آزمون‌های استاندارد نمره‌دار برای سنجش تسلط.',
                'Step-by-step worked solutions paired with interactive graded engineering exams.'
              )}
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenAppendices}
            className="text-start p-5 sm:p-6 hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] transition-colors cursor-pointer space-y-2 group"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F]">
              <TableProperties className="w-4 h-4 text-[#D49A42] shrink-0" />
              <span>{uiLang === 'fa' ? 'بانک جداول و استانداردها' : 'Reference Tables & Profiles'}</span>
            </div>
            <div className="text-sm font-bold text-[#173B59] dark:text-white group-hover:text-[#1F4E75] dark:group-hover:text-[#ECC789] transition-colors">
              {t('ضمائم، پروفیل‌های فولادی W و خیز تیرها', 'Appendices, W-Shapes & Deflections')}
            </div>
            <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed">
              {t(
                'جداول مقاطع فولادی، خواص مکانیکی مصالح و فرمول‌های خیز استاندارد.',
                'Structural steel section tables, material properties, and beam deflection charts.'
              )}
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenAdvanced}
            className="text-start p-5 sm:p-6 hover:bg-[#F4F6F8] dark:hover:bg-[#182C3F] transition-colors cursor-pointer space-y-2 group"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#173B59] dark:text-[#E1AE5F]">
              <Layers className="w-4 h-4 text-[#D49A42] shrink-0" />
              <span>{uiLang === 'fa' ? 'مباحث تکمیلی کارشناسی ارشد' : 'Graduate & Special Topics'}</span>
            </div>
            <div className="text-sm font-bold text-[#173B59] dark:text-white group-hover:text-[#1F4E75] dark:group-hover:text-[#ECC789] transition-colors">
              {t('۱۸ مبحث پیشرفته سازه و مکانیک محیط پیوسته', '18 Advanced Structural Topics')}
            </div>
            <p className="text-xs text-[#647783] dark:text-[#94A8B6] leading-relaxed">
              {t(
                'خمش نامتقارن، تحلیل پلاستیک، روش انرژی و پایداری ارتجاعی سازه‌ها.',
                'Unsymmetric bending, plastic analysis, energy methods, and elastic stability.'
              )}
            </p>
          </button>
        </div>

        {/* Quiet Quick-Access Links Row for Foundation Modules */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-1 text-xs text-[#647783] dark:text-[#94A8B6]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <button
              type="button"
              onClick={() => onOpenFaculties('fac01')}
              className="hover:text-[#173B59] dark:hover:text-[#E1AE5F] font-medium cursor-pointer transition-colors"
            >
              {t('دانشکده ۱: استاتیک و مقاومت مصالح (۱۶ فصل)', 'Faculty 1: Statics & Mechanics (16 Ch.)')}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenChaptersOverview}
              className="hover:text-[#173B59] dark:hover:text-[#E1AE5F] font-medium cursor-pointer transition-colors"
            >
              {t('فهرست کامل فصل‌های مقاومت مصالح', 'All Mechanics Chapters')}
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
          </div>
        </div>
      </section>
    </div>
  );
};
