import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  Compass,
  Expand,
  Image as ImageIcon,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sigma,
  SlidersHorizontal,
  Waves,
  X,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { TextbookMath } from './TextbookMath';

// Vite-bundled bespoke high-resolution studio illustrations generated specifically for Chopra Ch. 1
export const CH01_BESPOKE_PLATES = [
  {
    id: 'idealization',
    secTag: 'Sec. 1.1 – 1.2 & 1.6',
    src: new URL('../assets/images/ch01_sdof_idealization_1796384733338.webp', import.meta.url).href,
    titleFa: 'نگاره ۱.۱ · ایده‌آل‌سازی سازه‌های واقعی (سوله و برج آب) به مدل جرم–فنر–میراگر (SDOF)',
    titleEn: 'Plate 1.1 · Idealizing Real Civil Structures (Portal Frame & Water Tower) to an SDOF System',
    captionFa:
      'تبدیل قاب یک‌طبقه صنعتی و برج مخزن آب هوایی به یک درجه آزادی افقی u(t): کل جرم در تراز بام/مخزن متمرکز (m)، سختی خمشی ستون‌ها معادل فنر خطی (k) و اتلاف انرژی معادل میراگر ویسکوز (c) مدل می‌شود.',
    captionEn:
      'Translating a real one-story industrial portal frame and elevated water tower into a single horizontal coordinate u(t) with lumped mass m, equivalent elastic spring k, and viscous dashpot c.',
    calloutsFa: [
      'تمرکز جرم سقف و مخزن در تراز فوقانی و صرف‌نظر از جرم ناچیز ستون‌ها',
      'معادل‌سازی سختی جانبی ستون‌ها با فنر خطی بدون جرم (f_S = ku)',
      'تجمیع تمام مکانیزم‌های اتلاف انرژی در میراگر ویسکوز معادل (f_D = c u̇)',
    ],
    calloutsEn: [
      'Mass lumped at roof/tank level; column mass & axial shortening neglected',
      'Lateral column bending stiffness idealized as massless linear spring (f_S = ku)',
      'Distributed energy dissipation condensed into viscous dashpot (f_D = c u̇)',
    ],
  },
  {
    id: 'dalembert',
    secTag: 'Sec. 1.3 – 1.5',
    src: new URL('../assets/images/ch01_dalembert_equilibrium_1796384734317.webp', import.meta.url).href,
    titleFa: 'نگاره ۱.۲ · تعادل دینامیکی دالامبر، سختی خمشی و میراگر ویسکوز تحت جک دینامیکی',
    titleEn: 'Plate 1.2 · d’Alembert Dynamic Equilibrium, Column Double-Curvature & Hydraulic Dashpot',
    captionFa:
      'آزمایشگاه دینامیک سازه: جک هیدرولیک نیروی p(t) را به دال سقف وارد می‌کند و در هر لحظه تعادل دقیق میان نیروی اینرسی f_I = mü، نیروی میرایی ویسکوز f_D = cu̇ و نیروی بازگرداننده ستون‌ها f_S = ku برقرار است.',
    captionEn:
      'Dynamic testing rig: a horizontal actuator drives the heavy roof slab while columns flex in double curvature alongside a helical spring and cutaway viscous oil dashpot obeying f_I + f_D + f_S = p(t).',
    calloutsFa: [
      'خمش دوگانه (S-شکل) ستون‌ها بین فونداسیون گیردار و دال صلب سقف',
      'مقاومت متناسب با سرعت پیستون سوراخ‌دار داخل سیال ویسکوز میراگر',
      'تعادل لحظه‌ای بردارها: f_I(t) + f_D(t) + f_S(t) = p(t)',
    ],
    calloutsEn: [
      'S-shaped double curvature in columns between rigid roof slab and fixed base',
      'Velocity-proportional resistance inside the hydraulic viscous dashpot',
      'Instantaneous dynamic equilibrium: f_I(t) + f_D(t) + f_S(t) = p(t)',
    ],
  },
  {
    id: 'earthquake_peff',
    secTag: 'Sec. 1.7',
    src: new URL('../assets/images/ch01_earthquake_effective_force_1796384735676.webp', import.meta.url).href,
    titleFa: 'نگاره ۱.۳ · تحریک زلزله روی میز لرزه، جابه‌جایی نسبی u(t) و نیروی زلزله مؤثر p_eff(t)',
    titleEn: 'Plate 1.3 · Shake-Table Earthquake Excitation, Relative Drift u(t) & Effective Force p_eff(t)',
    captionFa:
      'حرکت افقی میز لرزه u_g(t) به پای ستون‌ها وارد می‌شود؛ اما دال سنگین سقف به‌دلیل اینرسی عقب می‌ماند و تغییرشکل نسبی u = u^t - u_g ایجاد می‌کند که دقیقاً معادل اعمال نیروی −mü_g(t) به سازه پایه‌ثابت است.',
    captionEn:
      'Horizontal shake-table motion u_g(t) shifts the foundation while roof inertia creates relative column drift u = u^t - u_g — dynamically identical to applying p_eff(t) = -mü_g(t) on a fixed-base frame.',
    calloutsFa: [
      'شتاب کل بام (ü^t = ü + ü_g) عامل تولید نیروی اینرسی در تراز سقف است',
      'نیروهای داخلی ستون‌ها (f_S = ku) فقط تابع تغییرشکل نسبی u هستند نه u_g',
      'هم‌ارزی طلایی فصل ۱: p_eff(t) = −m ü_g(t)',
    ],
    calloutsEn: [
      'Total roof acceleration (ü^t = ü + ü_g) mobilizes roof inertial force',
      'Column shear & bending depend strictly on relative drift u, never rigid-body u_g',
      'Golden Ch. 1 equivalence: p_eff(t) = −m ü_g(t)',
    ],
  },
  {
    id: 'appendix1_stiffness',
    secTag: 'Sec. 1.8 & Appendix 1',
    src: new URL('../assets/images/ch01_flexural_stiffness_app1_1796384739344.webp', import.meta.url).href,
    titleFa: 'نگاره ۱.۴ · مقایسه آزمایشگاهی ضرایب سختی خمشی ضمیمه ۱ (پای گیردار، مفصلی و تیر انعطاف‌پذیر)',
    titleEn: 'Plate 1.4 · Appendix 1 Flexural Stiffness Comparison: Fixed Base, Pinned Base & Flexible Girder',
    captionFa:
      'سه نمونه قاب تحت جابه‌جایی جانبی برابر: (چپ) پای گیردار با تیر صلب و انحنای دوگانه (12EI/h³)، (وسط) پای مفصلی برنجی با انحنای تک‌گانه و سختی یک‌چهارم (3EI/h³)، و (راست) تیر انعطاف‌پذیر با دوران گره‌های فوقانی (تابع ρ).',
    captionEn:
      'Three precision frame specimens under equal lateral sway: fixed-base double curvature (12EI/h³), brass-pinned single curvature (3EI/h³ — 4× softer), and flexible-girder joint rotation governed by ρ.',
    calloutsFa: [
      'تبدیل پای گیردار به مفصلی، سختی جانبی قاب را دقیقاً به یک‌چهارم (۲۵٪) کاهش می‌دهد',
      'در قاب با تیر انعطاف‌پذیر، دوران گره بام نقطه عطف ستون را جابه‌جا و سختی را کم می‌کند',
      'فرمول دقیق چوپرا: k = (24EI_c/h³)·(12ρ+1)/(12ρ+4)',
    ],
    calloutsEn: [
      'Changing fixed column bases to pins drops lateral stiffness by exactly 75% (factor of 1/4)',
      'Flexible roof girder rotation reduces lateral stiffness continuously via ρ = (I_b/L)/(2I_c/h)',
      'Exact Chopra formula: k = (24EI_c/h³)·(12ρ+1)/(12ρ+4)',
    ],
  },
] as const;

type Ch01SceneId = 'idealization' | 'fbd_dalembert' | 'earthquake_equiv' | 'springs_bmd' | 'appendix1_rho';

interface ChopraCh01MasteryStudioProps {
  langMode: LangMode;
}

function springCoilSvg(x1: number, y1: number, x2: number, y2: number, coils = 8, amp = 7): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const lead = Math.min(14, len * 0.14);
  const body = Math.max(6, len - 2 * lead);
  const segs: string[] = [`M ${x1.toFixed(1)} ${y1.toFixed(1)}`];
  segs.push(`L ${(x1 + ux * lead).toFixed(1)} ${(y1 + uy * lead).toFixed(1)}`);
  for (let i = 0; i < coils; i++) {
    const f1 = (i + 0.25) / coils;
    const f2 = (i + 0.75) / coils;
    segs.push(
      `L ${(x1 + ux * (lead + f1 * body) + nx * amp).toFixed(1)} ${(y1 + uy * (lead + f1 * body) + ny * amp).toFixed(1)}`
    );
    segs.push(
      `L ${(x1 + ux * (lead + f2 * body) - nx * amp).toFixed(1)} ${(y1 + uy * (lead + f2 * body) - ny * amp).toFixed(1)}`
    );
  }
  segs.push(`L ${(x2 - ux * lead).toFixed(1)} ${(y2 - uy * lead).toFixed(1)}`);
  segs.push(`L ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  return segs.join(' ');
}

function forceArrow(
  x: number,
  y: number,
  dx: number,
  color: string,
  label: string,
  labelOffsetY = -10
) {
  const absDx = Math.abs(dx);
  if (absDx < 3) return null;
  const dir = dx >= 0 ? 1 : -1;
  const x2 = x + dx;
  const head = Math.min(9, absDx * 0.45);
  return (
    <g>
      <line x1={x} y1={y} x2={x2} y2={y} stroke={color} strokeWidth="3.2" strokeLinecap="round" />
      <polygon
        points={`${x2},${y} ${x2 - dir * head},${y - 4.5} ${x2 - dir * head},${y + 4.5}`}
        fill={color}
      />
      <text
        x={(x + x2) / 2}
        y={y + labelOffsetY}
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill={color}
        className="font-mono"
      >
        {label}
      </text>
    </g>
  );
}

export const ChopraCh01MasteryStudio: React.FC<ChopraCh01MasteryStudioProps> = ({ langMode }) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => (uiLang === 'fa' ? fa : en);

  const [activeScene, setActiveScene] = useState<Ch01SceneId>('earthquake_equiv');
  const [isPlaying, setIsPlaying] = useState(true);
  const [simTime, setSimTime] = useState(0);
  const [speed, setSpeed] = useState(1);

  // Interactive Engineering Parameters for Chapter 1
  const [idealModel, setIdealModel] = useState<'portal' | 'water_tank'>('portal');
  const [massTon, setMassTon] = useState(60); // ton
  const [stiffK, setStiffK] = useState(2400); // kN/m
  const [zeta, setZeta] = useState(0.08);
  const [p0kN, setP0kN] = useState(120);
  const [driveFreqRatio, setDriveFreqRatio] = useState(0.75);
  const [showGravityProof, setShowGravityProof] = useState(false);
  const [eqAg0G, setEqAg0G] = useState(0.35);
  const [eqFreqHz, setEqFreqHz] = useState(1.25);
  const [springsTab, setSpringsTab] = useState<'springs' | 'bmd'>('springs');
  const [k1, setK1] = useState(1800);
  const [k2, setK2] = useState(900);
  const [colBasePin, setColBasePin] = useState(false);
  const [rhoRatio, setRhoRatio] = useState(0.5); // Beam-to-column stiffness ratio rho = (Ib/L)/(2*Ic/h)
  const [zoomPlateId, setZoomPlateId] = useState<string | null>(null);

  // Smooth 60fps animation clock
  useEffect(() => {
    if (!isPlaying) return undefined;
    let rafId = 0;
    let prev = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      setSimTime((cur) => cur + dt * speed);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed]);

  // Derived SDOF physics for Scenes 1–4
  const physics = useMemo(() => {
    const wn = Math.sqrt(stiffK / Math.max(1, massTon));
    const Tn = (2 * Math.PI) / wn;
    const c = 2 * zeta * massTon * wn;
    const wDrive = driveFreqRatio * wn;
    const den = Math.sqrt((1 - driveFreqRatio ** 2) ** 2 + (2 * zeta * driveFreqRatio) ** 2);
    const Rd = 1 / Math.max(0.05, den);
    const phi = Math.atan2(2 * zeta * driveFreqRatio, 1 - driveFreqRatio ** 2);
    const uAmpM = (p0kN / stiffK) * Rd;

    // Instantaneous harmonic steady-state values at simTime (exact ODE satisfaction: m*a + c*v + k*u === p(t))
    const pNow = p0kN * Math.sin(wDrive * simTime);
    const uNowM = uAmpM * Math.sin(wDrive * simTime - phi);
    const vNowMs = uAmpM * wDrive * Math.cos(wDrive * simTime - phi);
    const aNowMs2 = -uAmpM * wDrive * wDrive * Math.sin(wDrive * simTime - phi);
    const fS = stiffK * uNowM;
    const fD = c * vNowMs;
    const fI = massTon * aNowMs2;
    const balanceErr = Math.abs(fI + fD + fS - pNow);

    // Earthquake harmonic ground motion u_g(t) for Scene 3 twin equivalence
    const wg = 2 * Math.PI * eqFreqHz;
    const agAmp = eqAg0G * 9.81; // m/s^2
    const ugAmpM = agAmp / (wg * wg); // m
    const agNow = agAmp * Math.sin(wg * simTime);
    const ugNowM = -ugAmpM * Math.sin(wg * simTime); // d2/dt2(-A sin wt) = +A w^2 sin wt = agNow!
    const pEffNow = -massTon * agNow; // kN
    const bg = wg / wn;
    const denG = Math.sqrt((1 - bg * bg) ** 2 + (2 * zeta * bg) ** 2);
    const phiG = Math.atan2(2 * zeta * bg, 1 - bg * bg);
    const uRelAmpM = (massTon * agAmp / stiffK) / Math.max(0.05, denG);
    const uRelNowM = -uRelAmpM * Math.sin(wg * simTime - phiG);
    const uTotNowM = ugNowM + uRelNowM;

    // Appendix 1 flexural stiffness ratio
    const kRigidFactor = 1.0; // 24 EI_c / h^3
    const kPinnedFactor = 0.25; // 6 EI_c / h^3
    const kFlexFactor = (12 * rhoRatio + 1) / (12 * rhoRatio + 4);
    const kParallel = k1 + k2;
    const kSeries = (k1 * k2) / Math.max(1, k1 + k2);

    return {
      wn,
      Tn,
      c,
      pNow,
      uNowM,
      uAmpM,
      vNowMs,
      aNowMs2,
      fS,
      fD,
      fI,
      balanceErr,
      agNow,
      ugNowM,
      ugAmpM,
      pEffNow,
      uRelNowM,
      uRelAmpM,
      uTotNowM,
      kRigidFactor,
      kPinnedFactor,
      kFlexFactor,
      kParallel,
      kSeries,
    };
  }, [stiffK, massTon, zeta, driveFreqRatio, p0kN, simTime, eqFreqHz, eqAg0G, rhoRatio, k1, k2]);

  const activeZoomPlate = zoomPlateId ? CH01_BESPOKE_PLATES.find((p) => p.id === zoomPlateId) ?? null : null;

  const SCENES: { id: Ch01SceneId; sec: string; fa: string; en: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'idealization', sec: '1.1–1.2', fa: 'ایده‌آل‌سازی SDOF (سوله و برج آب)', en: 'SDOF Idealization', icon: Building2 },
    { id: 'fbd_dalembert', sec: '1.3–1.5', fa: 'FBD و تعادل دالامبر', en: 'FBD & d’Alembert', icon: Activity },
    { id: 'earthquake_equiv', sec: '1.7', fa: 'هم‌ارزی زلزله و −mü_g', en: 'Earthquake p_eff', icon: Waves },
    { id: 'springs_bmd', sec: '1.6, 1.8', fa: 'فنر موازی/سری و لنگر ستون', en: 'Springs & Column BMD', icon: Layers },
    { id: 'appendix1_rho', sec: 'App. 1', fa: 'ضمیمه ۱: سختی خمشی و ρ', en: 'App. 1 Stiffness & ρ', icon: Compass },
  ];

  // Helper cubic S-curve column
  const colSCurve = (bx: number, by: number, tx: number, ty: number) =>
    `M ${bx.toFixed(1)} ${by.toFixed(1)} C ${bx.toFixed(1)} ${(by - (by - ty) * 0.42).toFixed(1)}, ${tx.toFixed(1)} ${(ty + (by - ty) * 0.42).toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
  // Helper single-curvature pinned-base column
  const colPinCurve = (bx: number, by: number, tx: number, ty: number) =>
    `M ${bx.toFixed(1)} ${by.toFixed(1)} Q ${(bx + (tx - bx) * 0.35).toFixed(1)} ${(ty + (by - ty) * 0.35).toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;

  return (
    <section
      className="bg-white dark:bg-[#122333] border border-[#647783]/25 dark:border-[#243B4E] rounded-2xl overflow-hidden shadow-sm space-y-0"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* ================================================================= */}
      {/* HEADER BANNER — BESPOKE CHOPRA CHAPTER 1 VISUAL & ANIMATION LAB   */}
      {/* ================================================================= */}
      <div className="bg-gradient-to-l from-[#173B59] via-[#12304A] to-[#0D2337] text-white px-5 py-4 sm:px-6 sm:py-5 border-b border-[#D49A42]/40">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold text-[#E8BA6B]">
              <Activity className="w-3.5 h-3.5" />
              <span>{t('استودیوی انیمیشن و نگاره‌های اختصاصی فصل ۱ چوپرا (بخش‌های 1.1 تا 1.11 + ضمیمه ۱)', 'Bespoke Chopra Chapter 1 Animation & Visual Plates Studio (Sec. 1.1–1.11 + App. 1)')}</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold leading-snug">
              {t('آزمایشگاه زنده معادله حرکت، نیروی زلزله مؤثر و ضرایب سختی خمشی', 'Live Equation of Motion, Effective Earthquake Force & Flexural Stiffness Lab')}
            </h3>
          </div>

          {/* Playback Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="min-h-[34px] px-3 py-1 rounded-lg bg-[#D49A42] hover:bg-[#E0AA54] text-[#0F273B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? t('توقف', 'Pause') : t('پخش انیمیشن', 'Play')}</span>
            </button>
            <div className="flex items-center rounded-lg border border-white/20 overflow-hidden text-[11px] font-mono" dir="ltr">
              {[0.5, 1, 1.8].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={`px-2 py-1 cursor-pointer ${
                    speed === sp ? 'bg-white/25 text-white font-bold' : 'text-white/70 hover:bg-white/10'
                  }`}
                >
                  {sp}×
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSimTime(0)}
              title={t('شروع مجدد زمان', 'Reset time')}
              className="min-h-[34px] px-2 py-1 rounded-lg border border-white/20 text-white/85 hover:bg-white/10 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 5 Chapter-1 Scene Selector Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 mt-4">
          {SCENES.map((sc) => {
            const Icon = sc.icon;
            const active = activeScene === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setActiveScene(sc.id)}
                className={`text-start px-3 py-2 rounded-xl border transition-[background-color,border-color,color,box-shadow] cursor-pointer flex flex-col gap-0.5 ${
                  active
                    ? 'bg-white text-[#173B59] border-white shadow-sm'
                    : 'bg-white/8 hover:bg-white/14 text-white border-white/15'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className={active ? 'text-[#B57D24] font-bold' : 'text-[#E8BA6B]'}>Sec. {sc.sec}</span>
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#173B59]' : 'text-[#E8BA6B]'}`} />
                </div>
                <span className="text-[11px] font-bold leading-snug truncate">{uiLang === 'fa' ? sc.fa : sc.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* INTERACTIVE ANIMATION STAGE + LIVE CONTROLS                       */}
      {/* ================================================================= */}
      <div className="p-4 sm:p-5 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_310px] gap-4 items-start">
        {/* LIVE SVG ENGINEERING ANIMATION STAGE */}
        <div className="space-y-3 min-w-0">
          {/* SCENE 1: REAL STRUCTURE -> SDOF IDEALIZATION (Sec. 1.1–1.2) */}
          {activeScene === 'idealization' && (
            <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#091521] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#0E1E2E] text-xs">
                <span className="font-bold text-[#173B59] dark:text-[#E1AE5F]">
                  {t('انیمیشن ۱ · نگاشت همزمان سازه واقعی به مدل ریاضی SDOF (فصل ۱.۱ و ۱.۲)', 'Scene 1 · Live Mapping: Real Civil Structure → Equivalent SDOF Model')}
                </span>
                <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums" dir="ltr">
                  Tₙ = {physics.Tn.toFixed(2)} s · ωₙ = {physics.wn.toFixed(2)} rad/s
                </span>
              </div>

              <svg viewBox="0 0 680 300" className="w-full h-[265px] sm:h-[300px] block select-none">
                <defs>
                  <pattern id="ch01Grid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" className="text-slate-300/45 dark:text-slate-700/35" strokeWidth="0.7" />
                  </pattern>
                </defs>
                <rect width="680" height="300" fill="url(#ch01Grid)" />

                {(() => {
                  const uPx = Math.max(-44, Math.min(44, (physics.uNowM / Math.max(0.01, physics.uAmpM)) * 38));
                  const leftCx = 175;
                  const baseY = 248;
                  return (
                    <>
                      {/* LEFT HALF: Real Structure (Portal Frame OR Elevated Water Tower) */}
                      <text x={leftCx} y={24} textAnchor="middle" fontSize="11.5" fontWeight="700" className="fill-[#173B59] dark:fill-sky-300">
                        {idealModel === 'portal'
                          ? t('سازه واقعی: قاب یک‌طبقه با سقف سنگین', 'Real Structure: One-Story Portal Frame')
                          : t('سازه واقعی: برج مخزن آب هوایی (چوپرا شکل 1.1.3)', 'Real Structure: Elevated Water Tower (Fig. 1.1.3)')}
                      </text>
                      <rect x={60} y={baseY} width={230} height={14} rx={3} className="fill-slate-700 dark:fill-slate-600" />
                      <line x1={leftCx} y1={42} x2={leftCx} y2={baseY} stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1" />

                      {idealModel === 'portal' ? (
                        <g>
                          {/* Ghost undeformed */}
                          <path d={`M ${leftCx - 64} ${baseY} L ${leftCx - 64} 112 L ${leftCx + 64} 112 L ${leftCx + 64} ${baseY}`} fill="none" stroke="#94a3b8" strokeOpacity="0.35" strokeDasharray="4 4" strokeWidth="2" />
                          {/* Deformed Columns */}
                          <path d={colSCurve(leftCx - 64, baseY, leftCx - 64 + uPx, 112)} fill="none" stroke="#1F4E75" className="dark:stroke-sky-400" strokeWidth="6" strokeLinecap="round" />
                          <path d={colSCurve(leftCx + 64, baseY, leftCx + 64 + uPx, 112)} fill="none" stroke="#1F4E75" className="dark:stroke-sky-400" strokeWidth="6" strokeLinecap="round" />
                          {/* Heavy Concrete Roof Mass Slab */}
                          <rect x={leftCx - 78 + uPx} y={92} width={156} height={24} rx={4} className="fill-[#173B59] dark:fill-[#1F4E75] stroke-[#D49A42]" strokeWidth="2" />
                          <text x={leftCx + uPx} y={108} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff" className="font-mono">
                            m = {massTon} t (Rigid Roof)
                          </text>
                        </g>
                      ) : (
                        <g>
                          {/* Slender Cantilever Tower Shaft */}
                          <line x1={leftCx} y1={baseY} x2={leftCx} y2={108} stroke="#94a3b8" strokeOpacity="0.35" strokeDasharray="4 4" strokeWidth="2" />
                          <path
                            d={`M ${leftCx - 16} ${baseY} Q ${leftCx - 16 + uPx * 0.25} 180, ${leftCx - 12 + uPx} 118`}
                            fill="none"
                            stroke="#1F4E75"
                            className="dark:stroke-sky-400"
                            strokeWidth="5"
                          />
                          <path
                            d={`M ${leftCx + 16} ${baseY} Q ${leftCx + 16 + uPx * 0.25} 180, ${leftCx + 12 + uPx} 118`}
                            fill="none"
                            stroke="#1F4E75"
                            className="dark:stroke-sky-400"
                            strokeWidth="5"
                          />
                          {/* Diagonal bracing lines */}
                          <line x1={leftCx - 15 + uPx * 0.1} y1={210} x2={leftCx + 14 + uPx * 0.45} y2={162} stroke="#64748b" strokeWidth="1.6" />
                          <line x1={leftCx + 15 + uPx * 0.1} y1={210} x2={leftCx - 14 + uPx * 0.45} y2={162} stroke="#64748b" strokeWidth="1.6" />
                          {/* Concrete Cylindrical Water Tank with sloshing water */}
                          <g transform={`translate(${leftCx + uPx}, 86) rotate(${(uPx * 0.14).toFixed(1)})`}>
                            <rect x={-48} y={-28} width={96} height={58} rx={10} className="fill-[#173B59] dark:fill-[#1F4E75] stroke-[#D49A42]" strokeWidth="2.2" />
                            {/* Water fill inside cutaway */}
                            <path
                              d={`M -42 ${-2 - uPx * 0.12} Q 0 ${-6 + uPx * 0.08} 42 ${-2 + uPx * 0.12} L 42 24 L -42 24 Z`}
                              fill="#0ea5e9"
                              fillOpacity="0.45"
                            />
                            <text x={0} y={8} textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" className="font-mono">
                              m = {massTon} t
                            </text>
                          </g>
                        </g>
                      )}

                      {/* Displacement u(t) dimension arrow */}
                      {forceArrow(leftCx, 48, uPx, '#D49A42', `u(t) = ${(physics.uNowM * 1000).toFixed(0)} mm`, -8)}

                      {/* CENTER EQUIVALENCE ARROW */}
                      <g>
                        <line x1={318} y1={155} x2={362} y2={155} stroke="#D49A42" strokeWidth="3" />
                        <polygon points="366,155 356,149 356,161" fill="#D49A42" />
                        <text x={340} y={142} textAnchor="middle" fontSize="10" fontWeight="700" className="fill-[#B57D24] dark:fill-[#E8BA6B] font-mono">
                          SDOF
                        </text>
                      </g>

                      {/* RIGHT HALF: Precision Mass-Spring-Damper Model on Frictionless Rollers */}
                      <text x={522} y={24} textAnchor="middle" fontSize="11.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">
                        {t('مدل ایده‌آل چوپرا (بخش ۱.۶): جرم، فنر و میراگر', 'Idealized Chopra Model (Sec. 1.6): m – k – c')}
                      </text>
                      {/* Fixed wall */}
                      <rect x={386} y={90} width={12} height={128} className="fill-slate-700 dark:fill-slate-500" />
                      {/* Frictionless Rail */}
                      <line x1={398} y1={218} x2={654} y2={218} stroke="#64748b" strokeWidth="3" />

                      {/* Spring k */}
                      <path d={springCoilSvg(398, 126, 512 + uPx, 126, 8, 9)} fill="none" stroke="#0d9488" strokeWidth="2.8" />
                      <text x={455 + uPx * 0.4} y={108} textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400 font-mono">
                        k = {stiffK} kN/m
                      </text>

                      {/* Viscous Damper c */}
                      <line x1={398} y1={174} x2={446} y2={174} stroke="#64748b" strokeWidth="2.4" />
                      <rect x={446} y={160} width={44} height={28} rx={2} fill="#f59e0b" fillOpacity="0.18" stroke="#d97706" strokeWidth="2.2" />
                      <line x1={512 + uPx} y1={174} x2={468 + uPx * 0.45} y2={174} stroke="#d97706" strokeWidth="3" />
                      <line x1={468 + uPx * 0.45} y1={164} x2={468 + uPx * 0.45} y2={184} stroke="#d97706" strokeWidth="4" />
                      <text x={455 + uPx * 0.25} y={204} textAnchor="middle" fontSize="10" fontWeight="700" className="fill-amber-700 dark:fill-amber-400 font-mono">
                        c = {physics.c.toFixed(1)} kN·s/m
                      </text>

                      {/* Lumped Mass Block on Rollers */}
                      <rect x={512 + uPx} y={104} width={78} height={96} rx={7} className="fill-[#173B59] dark:fill-[#1F4E75] stroke-[#D49A42]" strokeWidth="2.4" />
                      <text x={551 + uPx} y={148} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" className="font-mono">
                        m
                      </text>
                      <text x={551 + uPx} y={166} textAnchor="middle" fontSize="10" fill="#E8BA6B" className="font-mono">
                        {massTon} ton
                      </text>
                      <circle cx={528 + uPx} cy={209} r={7.5} fill="#94a3b8" stroke="#173B59" strokeWidth="2" />
                      <circle cx={574 + uPx} cy={209} r={7.5} fill="#94a3b8" stroke="#173B59" strokeWidth="2" />

                      {/* Identical u(t) marker */}
                      <line x1={551} y1={60} x2={551} y2={104} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.2" />
                      {forceArrow(551, 72, uPx, '#D49A42', `u(t) = ${(physics.uNowM * 1000).toFixed(0)} mm`, -8)}

                      {/* Footer note */}
                      <text x={340} y={286} textAnchor="middle" fontSize="10.5" className="fill-slate-600 dark:fill-slate-300 font-semibold">
                        {t('هر دو سازه در هر لحظه t تغییرمکان یکسان u(t) و معادله حرکت یکسان mü + cu̇ + ku = p(t) دارند.', 'Both real and idealized systems share identical displacement u(t) and EOM: mü + cu̇ + ku = p(t).')}
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>
          )}

          {/* SCENE 2: LIVE FREE-BODY DIAGRAM & D'ALEMBERT DYNAMIC EQUILIBRIUM (Sec. 1.3–1.5) */}
          {activeScene === 'fbd_dalembert' && (
            <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#091521] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#0E1E2E] text-xs">
                <span className="font-bold text-[#173B59] dark:text-[#E1AE5F]">
                  {showGravityProof
                    ? t('اثبات خنثی‌شدن وزن W = mg در ارتعاش قائم از تعادل استاتیکی (بخش ۱.۵.۲)', 'Gravity Weight Cancellation Proof in Vertical SDOF (Sec. 1.5.2)')
                    : t('نمودار جسم آزاد زنده (FBD) و تعادل دینامیکی دالامبر در هر لحظه (بخش ۱.۵)', 'Live Free-Body Diagram (FBD) & d’Alembert Dynamic Equilibrium (Sec. 1.5)')}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400" dir="ltr">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  ΣF = {physics.balanceErr.toFixed(3)} kN
                </span>
              </div>

              <svg viewBox="0 0 680 305" className="w-full h-[270px] sm:h-[305px] block select-none">
                <rect width="680" height="305" fill="url(#ch01Grid)" />

                {showGravityProof ? (
                  (() => {
                    const uPy = Math.max(-30, Math.min(30, (physics.uNowM / Math.max(0.01, physics.uAmpM)) * 28));
                    const wForce = massTon * 9.81;
                    const deltaStMm = (wForce / stiffK) * 1000;
                    return (
                      <>
                        {/* Panel 1: Unstretched */}
                        <text x={125} y={24} textAnchor="middle" fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                          {t('۱. فنر بدون بار', '1. Unstretched')}
                        </text>
                        <rect x={85} y={36} width={80} height={10} className="fill-slate-700 dark:fill-slate-500" />
                        <path d={springCoilSvg(125, 46, 125, 132, 7, 8)} fill="none" stroke="#0d9488" strokeWidth="2.5" />
                        <line x1={125} y1={132} x2={560} y2={132} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />

                        {/* Panel 2: Static Equilibrium k*delta_st = mg */}
                        <text x={335} y={24} textAnchor="middle" fontSize="11" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">
                          {t('۲. تعادل استاتیکی (kΔ_st = mg)', '2. Static Equil. (kΔ_st = mg)')}
                        </text>
                        <rect x={295} y={36} width={80} height={10} className="fill-slate-700 dark:fill-slate-500" />
                        <path d={springCoilSvg(335, 46, 335, 178, 7, 8)} fill="none" stroke="#0d9488" strokeWidth="2.5" />
                        <rect x={303} y={178} width={64} height={44} rx={5} className="fill-[#173B59] stroke-[#D49A42]" strokeWidth="2" />
                        <text x={335} y={204} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff" className="font-mono">W=mg</text>
                        <line x1={335} y1={178} x2={560} y2={178} stroke="#D49A42" strokeDasharray="4 3" strokeWidth="1.3" />
                        <text x={252} y={160} textAnchor="end" fontSize="10" fontWeight="700" className="fill-[#B57D24] dark:fill-[#E8BA6B] font-mono">
                          Δ_st = {deltaStMm.toFixed(0)} mm
                        </text>

                        {/* Panel 3: Dynamic Oscillation Measured from Static Equilibrium */}
                        <text x={545} y={24} textAnchor="middle" fontSize="11" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">
                          {t('۳. نوسان دینامیکی u(t)', '3. Dynamic Motion u(t)')}
                        </text>
                        <rect x={505} y={36} width={80} height={10} className="fill-slate-700 dark:fill-slate-500" />
                        <path d={springCoilSvg(545, 46, 545, 178 + uPy, 7, 8)} fill="none" stroke="#0d9488" strokeWidth="2.5" />
                        <rect x={513} y={178 + uPy} width={64} height={44} rx={5} className="fill-[#173B59] stroke-rose-400" strokeWidth="2" />
                        <text x={545} y={204 + uPy} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff" className="font-mono">m</text>

                        <rect x={48} y={246} width={584} height={46} rx={8} className="fill-white/90 dark:fill-[#0E1E2E] stroke-slate-200 dark:stroke-[#243B4E]" />
                        <text x={340} y={266} textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-[#173B59] dark:fill-slate-100 font-mono">
                          k(Δ_st + u) − mg = kΔ_st + ku − mg = ku  ⇒  mü + cu̇ + ku = p(t)
                        </text>
                        <text x={340} y={283} textAnchor="middle" fontSize="10" className="fill-teal-700 dark:fill-teal-400">
                          {t('چون W = kΔ_st در تعادل استاتیکی خنثی می‌شود، وزن mg در معادله دینامیکی ظاهر نمی‌گردد!', 'Because W = kΔ_st cancels at static equilibrium, gravity vanishes from the dynamic EOM!')}
                        </text>
                      </>
                    );
                  })()
                ) : (
                  (() => {
                    const maxF = Math.max(10, p0kN, Math.abs(physics.fS), Math.abs(physics.fI), Math.abs(physics.fD)) * 1.15;
                    const scaleF = (f: number) => Math.max(-105, Math.min(105, (f / maxF) * 98));
                    const uPx = Math.max(-36, Math.min(36, (physics.uNowM / Math.max(0.01, physics.uAmpM)) * 32));
                    const cx = 335 + uPx;
                    const cy = 128;

                    return (
                      <>
                        {/* Cut-Free Mass Block (FBD) */}
                        <rect
                          x={cx - 64}
                          y={cy - 44}
                          width={128}
                          height={88}
                          rx={10}
                          className="fill-[#173B59] dark:fill-[#1F4E75] stroke-[#D49A42]"
                          strokeWidth="2.8"
                        />
                        <text x={cx} y={cy - 6} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" className="font-mono">
                          FBD · m={massTon}t
                        </text>
                        <text x={cx} y={cy + 14} textAnchor="middle" fontSize="10" fill="#E8BA6B" className="font-mono">
                          u = {(physics.uNowM * 1000).toFixed(1)} mm
                        </text>
                        <text x={cx} y={cy + 30} textAnchor="middle" fontSize="9.5" fill="#94a3b8" className="font-mono">
                          v = {(physics.vNowMs * 1000).toFixed(0)} mm/s
                        </text>

                        {/* 4 LIVE FORCE VECTORS */}
                        {/* External Force p(t) on RIGHT */}
                        {forceArrow(cx + 68, cy - 16, scaleF(physics.pNow), '#2563eb', `p(t) = ${physics.pNow.toFixed(0)} kN`, -9)}

                        {/* Resisting Forces acting opposite to motion: -f_S, -f_D, -f_I */}
                        {forceArrow(cx - 68, cy - 26, scaleF(-physics.fS), '#0d9488', `f_S = ku = ${physics.fS.toFixed(0)} kN`, -9)}
                        {forceArrow(cx - 68, cy + 4, scaleF(-physics.fD), '#d97706', `f_D = cu̇ = ${physics.fD.toFixed(0)} kN`, -9)}
                        {forceArrow(cx - 68, cy + 34, scaleF(-physics.fI), '#e11d48', `f_I = mü = ${physics.fI.toFixed(0)} kN`, 15)}

                        {/* LIVE EQUILIBRIUM METER AT BOTTOM */}
                        <rect x={36} y={224} width={608} height={68} rx={10} className="fill-white/95 dark:fill-[#0E1E2E] stroke-slate-200 dark:stroke-[#243B4E]" />
                        <text x={340} y={244} textAnchor="middle" fontSize="11" fontWeight="700" className="fill-[#173B59] dark:fill-[#E1AE5F] font-mono">
                          d&apos;Alembert Check:  f_I ({physics.fI.toFixed(1)}) + f_D ({physics.fD.toFixed(1)}) + f_S ({physics.fS.toFixed(1)}) = {(physics.fI + physics.fD + physics.fS).toFixed(1)} kN  ≡  p(t) = {physics.pNow.toFixed(1)} kN
                        </text>

                        {/* Visual Stacked Contribution Bar */}
                        {[
                          { lbl: 'f_I (Inertia)', val: Math.abs(physics.fI), color: '#e11d48', x: 56 },
                          { lbl: 'f_D (Damping)', val: Math.abs(physics.fD), color: '#d97706', x: 248 },
                          { lbl: 'f_S (Spring)', val: Math.abs(physics.fS), color: '#0d9488', x: 440 },
                        ].map((b) => {
                          const wBar = Math.min(165, (b.val / maxF) * 165);
                          return (
                            <g key={b.lbl}>
                              <text x={b.x} y={266} fontSize="9.5" fontWeight="700" fill={b.color} className="font-mono">
                                {b.lbl}
                              </text>
                              <rect x={b.x} y={272} width={165} height={8} rx={3} className="fill-slate-200 dark:fill-slate-800" />
                              <rect x={b.x} y={272} width={Math.max(3, wBar)} height={8} rx={3} fill={b.color} />
                            </g>
                          );
                        })}
                      </>
                    );
                  })()
                )}
              </svg>
            </div>
          )}

          {/* SCENE 3: EARTHQUAKE SHAKING BASE === FIXED BASE + p_eff(t) = -m*a_g(t) (Sec. 1.7) */}
          {activeScene === 'earthquake_equiv' && (
            <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#091521] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#0E1E2E] text-xs">
                <span className="font-bold text-[#173B59] dark:text-[#E1AE5F]">
                  {t('انیمیشن طلایی بخش ۱.۷ · هم‌ارزی زلزله زمین (چپ) با سازه پایه‌ثابت + نیروی −mü_g(t) (راست)', 'Sec. 1.7 Master Equivalence · Shaking Ground (Left) ≡ Fixed Base + p_eff(t) = −mü_g(t) (Right)')}
                </span>
                <span className="font-mono text-[11px] font-bold text-rose-600 dark:text-rose-400 tabular-nums" dir="ltr">
                  p_eff(t) = {physics.pEffNow.toFixed(0)} kN
                </span>
              </div>

              <svg viewBox="0 0 680 308" className="w-full h-[275px] sm:h-[308px] block select-none">
                <rect width="680" height="308" fill="url(#ch01Grid)" />
                <line x1={340} y1={16} x2={340} y2={288} stroke="#94a3b8" strokeDasharray="5 4" strokeWidth="1.2" />

                {(() => {
                  const maxShift = Math.max(0.01, physics.ugAmpM + physics.uRelAmpM);
                  const ugPx = Math.max(-34, Math.min(34, (physics.ugNowM / maxShift) * 44));
                  const uRelPx = Math.max(-44, Math.min(44, (physics.uRelNowM / maxShift) * 52));
                  const uTotPx = ugPx + uRelPx;
                  const baseY = 236;
                  const roofY = 114;
                  const lx = 170;
                  const rx = 510;
                  const halfSpan = 54;
                  const pEffPx = Math.max(-68, Math.min(68, (physics.pEffNow / Math.max(10, massTon * eqAg0G * 9.81)) * 62));

                  return (
                    <>
                      {/* LEFT: REAL EARTHQUAKE GROUND MOTION u_g(t) */}
                      <text x={lx} y={24} textAnchor="middle" fontSize="11.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">
                        {t('۱. مسئله واقعی زلزله (حرکت زمین u_g)', '1. Real Earthquake (Moving Ground u_g)')}
                      </text>
                      {/* Fixed World Reference Axis */}
                      <line x1={lx} y1={36} x2={lx} y2={baseY + 28} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1.1" />
                      {/* Moving Ground Reference Axis */}
                      <line x1={lx + ugPx} y1={56} x2={lx + ugPx} y2={baseY} stroke="#0d9488" strokeDasharray="3 3" strokeWidth="1.1" />

                      {/* Shake-table plinth moving by ugPx */}
                      <rect x={lx - 86 + ugPx} y={baseY} width={172} height={15} rx={3} className="fill-slate-700 dark:fill-slate-500" />
                      <circle cx={lx - 58 + ugPx} cy={baseY + 21} r={5} fill="#D49A42" />
                      <circle cx={lx + ugPx} cy={baseY + 21} r={5} fill="#D49A42" />
                      <circle cx={lx + 58 + ugPx} cy={baseY + 21} r={5} fill="#D49A42" />
                      <line x1={48} y1={baseY + 27} x2={292} y2={baseY + 27} stroke="#64748b" strokeWidth="2" />

                      {/* Flexing Columns: Base at ugPx, Top at uTotPx = ugPx + uRelPx */}
                      <path d={colSCurve(lx - halfSpan + ugPx, baseY, lx - halfSpan + uTotPx, roofY)} fill="none" stroke="#1F4E75" className="dark:stroke-sky-400" strokeWidth="5.5" strokeLinecap="round" />
                      <path d={colSCurve(lx + halfSpan + ugPx, baseY, lx + halfSpan + uTotPx, roofY)} fill="none" stroke="#1F4E75" className="dark:stroke-sky-400" strokeWidth="5.5" strokeLinecap="round" />
                      <rect x={lx - halfSpan - 12 + uTotPx} y={roofY - 18} width={halfSpan * 2 + 24} height={24} rx={4} className="fill-[#173B59] dark:fill-[#1F4E75] stroke-[#D49A42]" strokeWidth="2" />
                      <text x={lx + uTotPx} y={roofY - 2} textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" className="font-mono">
                        m · ü^t
                      </text>

                      {/* 3 Crystal-Clear Dimension Arrows: u_g, u (relative), u^t (total) */}
                      {forceArrow(lx, baseY + 44, ugPx, '#d97706', `u_g = ${(physics.ugNowM * 1000).toFixed(0)}mm`, 13)}
                      {forceArrow(lx + ugPx, roofY - 34, uRelPx, '#0d9488', `u = ${(physics.uRelNowM * 1000).toFixed(0)}mm`, -8)}
                      {forceArrow(lx, 54, uTotPx, '#e11d48', `u^t = u_g + u = ${(physics.uTotNowM * 1000).toFixed(0)}mm`, -8)}

                      {/* CENTER EQUIVALENCE SYMBOL */}
                      <circle cx={340} cy={166} r={18} className="fill-[#173B59] stroke-[#D49A42]" strokeWidth="2" />
                      <text x={340} y={171} textAnchor="middle" fontSize="16" fontWeight="800" fill="#E8BA6B">
                        ≡
                      </text>

                      {/* RIGHT: FIXED-BASE MODEL + EFFECTIVE EARTHQUAKE FORCE p_eff(t) = -m*a_g(t) */}
                      <text x={rx} y={24} textAnchor="middle" fontSize="11.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">
                        {t('۲. مدل معادل چوپرا (پایه ثابت + p_eff)', '2. Equivalent Fixed-Base + p_eff(t)')}
                      </text>
                      <line x1={rx} y1={56} x2={rx} y2={baseY} stroke="#0d9488" strokeDasharray="3 3" strokeWidth="1.1" />
                      {/* Fixed motionless base */}
                      <rect x={rx - 86} y={baseY} width={172} height={15} rx={3} className="fill-slate-700 dark:fill-slate-500" />
                      {Array.from({ length: 10 }).map((_, i) => (
                        <line key={i} x1={rx - 76 + i * 17} y1={baseY + 15} x2={rx - 83 + i * 17} y2={baseY + 23} stroke="#64748b" strokeWidth="1.2" />
                      ))}
                      <text x={rx} y={baseY + 42} textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-500 dark:fill-slate-400 font-mono">
                        Fixed Base (u_g = 0)
                      </text>

                      {/* Columns deform by EXACT SAME uRelPx! */}
                      <path d={colSCurve(rx - halfSpan, baseY, rx - halfSpan + uRelPx, roofY)} fill="none" stroke="#0d9488" strokeWidth="5.5" strokeLinecap="round" />
                      <path d={colSCurve(rx + halfSpan, baseY, rx + halfSpan + uRelPx, roofY)} fill="none" stroke="#0d9488" strokeWidth="5.5" strokeLinecap="round" />
                      <rect x={rx - halfSpan - 12 + uRelPx} y={roofY - 18} width={halfSpan * 2 + 24} height={24} rx={4} className="fill-[#173B59] dark:fill-[#1F4E75] stroke-teal-400" strokeWidth="2" />
                      <text x={rx + uRelPx} y={roofY - 2} textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" className="font-mono">
                        m · ü
                      </text>

                      {/* Effective Force Arrow p_eff(t) = -m*a_g(t) */}
                      {forceArrow(rx + halfSpan + 16 + uRelPx, roofY - 6, pEffPx, '#e11d48', `p_eff = −mü_g`, -10)}
                      {forceArrow(rx, roofY - 34, uRelPx, '#0d9488', `u = ${(physics.uRelNowM * 1000).toFixed(0)}mm (IDENTICAL!)`, -8)}

                      <text x={340} y={299} textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-[#173B59] dark:fill-[#E1AE5F]">
                        {t('انحنای ستون‌ها و تغییرشکل نسبی u(t) در هر دو شکل در تمام لحظات ۱۰۰٪ یکسان است!', 'Column bending curvature & relative drift u(t) are 100% identical in both frames at every instant!')}
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>
          )}

          {/* SCENE 4: PARALLEL vs SERIES SPRINGS (1.6) & LIVE COLUMN BMD/SFD (1.8) */}
          {activeScene === 'springs_bmd' && (
            <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#091521] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#0E1E2E] text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSpringsTab('springs')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                      springsTab === 'springs' ? 'bg-[#173B59] text-white' : 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    {t('بخش ۱.۶: فنرهای موازی و سری', 'Sec. 1.6: Parallel vs. Series')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpringsTab('bmd')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                      springsTab === 'bmd' ? 'bg-[#173B59] text-white' : 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    {t('بخش ۱.۸: نیروی معادل f_S و دیاگرام لنگر ستون‌ها', 'Sec. 1.8: Equivalent f_S & Live Column BMD')}
                  </button>
                </div>
                <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300" dir="ltr">
                  {springsTab === 'springs'
                    ? `k_par=${physics.kParallel} | k_ser=${physics.kSeries.toFixed(0)} kN/m`
                    : `V_b = f_S = ${physics.fS.toFixed(0)} kN`}
                </span>
              </div>

              <svg viewBox="0 0 680 296" className="w-full h-[265px] sm:h-[296px] block select-none">
                <rect width="680" height="296" fill="url(#ch01Grid)" />

                {springsTab === 'springs' ? (
                  (() => {
                    const osc = Math.sin(simTime * 3.0);
                    const fTest = 100 * osc; // kN
                    const uParPx = (fTest / physics.kParallel) * 420;
                    const u1SerPx = (fTest / k1) * 260;
                    const u2SerPx = (fTest / k2) * 260;
                    const uTotSerPx = Math.max(-52, Math.min(52, u1SerPx + u2SerPx));
                    const uMidSerPx = Math.max(-34, Math.min(34, u1SerPx));

                    return (
                      <>
                        {/* TOP ROW: PARALLEL SPRINGS */}
                        <text x={340} y={24} textAnchor="middle" fontSize="11.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400">
                          {t(`۱. فنرهای موازی (ستون‌های یک طبقه): تغییرمکان برابر u₁ = u₂ = u  ⇒  k_eq = k₁ + k₂ = ${physics.kParallel} kN/m`, `1. Parallel Springs (Columns in a Story): u₁ = u₂ = u  ⇒  k_eq = k₁ + k₂ = ${physics.kParallel} kN/m`)}
                        </text>
                        <rect x={90} y={40} width={12} height={82} className="fill-slate-700 dark:fill-slate-500" />
                        <path d={springCoilSvg(102, 62, 340 + uParPx, 62, 9, 7)} fill="none" stroke="#0d9488" strokeWidth="2.5" />
                        <path d={springCoilSvg(102, 102, 340 + uParPx, 102, 9, 7)} fill="none" stroke="#2563eb" strokeWidth="2.5" />
                        <text x={220} y={50} textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400 font-mono">k₁ = {k1}</text>
                        <text x={220} y={118} textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-blue-600 dark:fill-blue-400 font-mono">k₂ = {k2}</text>
                        <rect x={340 + uParPx} y={44} width={64} height={74} rx={6} className="fill-[#173B59] stroke-[#D49A42]" strokeWidth="2" />
                        <text x={372 + uParPx} y={85} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff" className="font-mono">F={fTest.toFixed(0)}</text>
                        {forceArrow(408 + uParPx, 81, osc * 48, '#D49A42', `u = ${((fTest / physics.kParallel) * 1000).toFixed(0)}mm`, -9)}

                        <line x1={30} y1={146} x2={650} y2={146} stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1" />

                        {/* BOTTOM ROW: SERIES SPRINGS */}
                        <text x={340} y={172} textAnchor="middle" fontSize="11.5" fontWeight="700" className="fill-rose-600 dark:fill-rose-400">
                          {t(`۲. فنرهای سری (ستون + خاک زیر پی): نیروی برابر و u = u₁ + u₂  ⇒  k_eq = ${physics.kSeries.toFixed(0)} kN/m`, `2. Series Springs (Column + Soil): Same Force, u = u₁ + u₂  ⇒  k_eq = ${physics.kSeries.toFixed(0)} kN/m`)}
                        </text>
                        <rect x={90} y={190} width={12} height={74} className="fill-slate-700 dark:fill-slate-500" />
                        <path d={springCoilSvg(102, 226, 250 + uMidSerPx, 226, 7, 8)} fill="none" stroke="#0d9488" strokeWidth="2.5" />
                        <circle cx={250 + uMidSerPx} cy={226} r={5.5} fill="#D49A42" />
                        <path d={springCoilSvg(255 + uMidSerPx, 226, 415 + uTotSerPx, 226, 7, 8)} fill="none" stroke="#2563eb" strokeWidth="2.5" />
                        <text x={176} y={208} textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-teal-700 dark:fill-teal-400 font-mono">k₁ = {k1}</text>
                        <text x={335 + uMidSerPx * 0.5} y={208} textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-blue-600 dark:fill-blue-400 font-mono">k₂ = {k2}</text>
                        <rect x={415 + uTotSerPx} y={194} width={64} height={64} rx={6} className="fill-[#173B59] stroke-rose-400" strokeWidth="2" />
                        <text x={447 + uTotSerPx} y={230} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff" className="font-mono">F={fTest.toFixed(0)}</text>
                        {forceArrow(483 + uTotSerPx, 226, osc * 48, '#e11d48', `u = ${((fTest / physics.kSeries) * 1000).toFixed(0)}mm`, -9)}
                      </>
                    );
                  })()
                ) : (
                  (() => {
                    const uPx = Math.max(-36, Math.min(36, (physics.uNowM / Math.max(0.01, physics.uAmpM)) * 32));
                    const fS = physics.fS;
                    const vCol = fS / 2;
                    const hM = 4.0;
                    const mTop = colBasePin ? vCol * hM : (vCol * hM) / 2;
                    const mBot = colBasePin ? 0 : -(vCol * hM) / 2;
                    const mScale = 34 / Math.max(20, (p0kN * 2 * hM) / 4);
                    const mTopPx = Math.max(-44, Math.min(44, mTop * mScale));
                    const mBotPx = Math.max(-44, Math.min(44, mBot * mScale));
                    const baseY = 244;
                    const roofY = 98;
                    const cx = 340;
                    const span = 180;
                    const lx = cx - span / 2;
                    const rx = cx + span / 2;

                    return (
                      <>
                        <text x={cx} y={24} textAnchor="middle" fontSize="11.5" fontWeight="700" className="fill-[#173B59] dark:fill-[#E1AE5F]">
                          {t('تبدیل تغییرمکان u(t) به نیروی استاتیکی معادل f_S = ku و دیاگرام زنده لنگر خمشی (BMD) ستون‌ها', 'Equivalent Static Force f_S(t) = ku(t) → Live Column Bending Moment Diagram (BMD)')}
                        </text>

                        <rect x={lx - 45} y={baseY} width={span + 90} height={14} rx={3} className="fill-slate-700 dark:fill-slate-600" />
                        {/* Columns */}
                        <path
                          d={colBasePin ? colPinCurve(lx, baseY, lx + uPx, roofY) : colSCurve(lx, baseY, lx + uPx, roofY)}
                          fill="none"
                          stroke="#1F4E75"
                          className="dark:stroke-sky-400"
                          strokeWidth="5"
                        />
                        <path
                          d={colBasePin ? colPinCurve(rx, baseY, rx + uPx, roofY) : colSCurve(rx, baseY, rx + uPx, roofY)}
                          fill="none"
                          stroke="#1F4E75"
                          className="dark:stroke-sky-400"
                          strokeWidth="5"
                        />

                        {/* Pin Hinges if pinned base */}
                        {colBasePin && (
                          <>
                            <circle cx={lx} cy={baseY - 2} r={6} fill="#D49A42" stroke="#173B59" strokeWidth="1.6" />
                            <circle cx={rx} cy={baseY - 2} r={6} fill="#D49A42" stroke="#173B59" strokeWidth="1.6" />
                          </>
                        )}

                        {/* LIVE BENDING MOMENT DIAGRAM SHADING ON BOTH COLUMNS */}
                        {[lx, rx].map((bx, i) => {
                          const tx = bx + uPx;
                          return (
                            <polygon
                              key={i}
                              points={`${bx},${baseY} ${bx + mBotPx},${baseY} ${tx + mTopPx},${roofY} ${tx},${roofY}`}
                              fill="#e11d48"
                              fillOpacity="0.28"
                              stroke="#e11d48"
                              strokeWidth="1.8"
                            />
                          );
                        })}

                        {/* Roof Beam */}
                        <rect x={lx - 14 + uPx} y={roofY - 18} width={span + 28} height={22} rx={4} className="fill-[#173B59] stroke-[#D49A42]" strokeWidth="2" />
                        <text x={cx + uPx} y={roofY - 3} textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" className="font-mono">
                          f_S(t) = ku = {fS.toFixed(0)} kN
                        </text>

                        {forceArrow(rx + 20 + uPx, roofY - 7, Math.max(-65, Math.min(65, (fS / Math.max(40, p0kN * 1.5)) * 55)), '#e11d48', `f_S = ${fS.toFixed(0)} kN`, -10)}

                        {/* Moment Readouts */}
                        <text x={rx + 56} y={roofY + 26} fontSize="10" fontWeight="700" className="fill-rose-600 dark:fill-rose-400 font-mono">
                          M_top = {Math.abs(mTop).toFixed(1)} kN·m
                        </text>
                        <text x={rx + 56} y={baseY - 12} fontSize="10" fontWeight="700" className="fill-rose-600 dark:fill-rose-400 font-mono">
                          M_bot = {Math.abs(mBot).toFixed(1)} kN·m
                        </text>
                        <text x={cx} y={282} textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-600 dark:fill-slate-300 font-mono">
                          V_col = f_S/2 = {vCol.toFixed(1)} kN | h = {hM.toFixed(1)} m | {colBasePin ? 'Pinned Base: M_top = V·h, M_bot = 0' : 'Fixed Base: M_top = M_bot = V·h/2 (Inflection at h/2)'}
                        </text>
                      </>
                    );
                  })()
                )}
              </svg>
            </div>
          )}

          {/* SCENE 5: APPENDIX 1 — FLEXURAL STIFFNESS 12EI/h³, 3EI/h³ & GIRDER FLEXIBILITY ρ */}
          {activeScene === 'appendix1_rho' && (
            <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#091521] overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#0E1E2E] text-xs">
                <span className="font-bold text-[#173B59] dark:text-[#E1AE5F]">
                  {t('ضمیمه ۱ چوپرا · مقایسه زنده ۳ سیستم خمشی و اثر نسبت سختی تیر به ستون ρ', 'Chopra Appendix 1 · Live 3-Frame Stiffness Comparison & Girder Ratio ρ')}
                </span>
                <span className="font-mono text-[11px] font-bold text-teal-700 dark:text-teal-400" dir="ltr">
                  k(ρ={rhoRatio.toFixed(2)}) = {(physics.kFlexFactor * 100).toFixed(1)}% of Rigid
                </span>
              </div>

              <svg viewBox="0 0 680 310" className="w-full h-[275px] sm:h-[310px] block select-none">
                <rect width="680" height="310" fill="url(#ch01Grid)" />

                {(() => {
                  const osc = Math.sin(simTime * 2.5);
                  // Apply SAME lateral force to all 3 frames -> stiffer frame moves less, softer frame moves 4x more!
                  const baseY = 212;
                  const roofY = 92;
                  const uRigid = 14 * osc;
                  const uPinned = Math.max(-44, Math.min(44, uRigid / 0.25)); // 4x larger drift!
                  const uFlex = Math.max(-44, Math.min(44, uRigid / physics.kFlexFactor));
                  const jointRot = (1 - physics.kFlexFactor) * uFlex * 0.55; // visible beam curvature!

                  const frames = [
                    {
                      cx: 112,
                      u: uRigid,
                      title: t('۱. پای گیردار + تیر صلب', '1. Fixed + Rigid'),
                      formula: 'k = 24EI / h³ (100%)',
                      color: '#0d9488',
                      kind: 'fixed' as const,
                    },
                    {
                      cx: 340,
                      u: uPinned,
                      title: t('۲. پای مفصلی + تیر صلب', '2. Pinned + Rigid'),
                      formula: 'k = 6EI / h³ (25%)',
                      color: '#e11d48',
                      kind: 'pinned' as const,
                    },
                    {
                      cx: 568,
                      u: uFlex,
                      title: t(`۳. تیر انعطاف‌پذیر (ρ=${rhoRatio.toFixed(2)})`, `3. Flexible Girder (ρ=${rhoRatio.toFixed(2)})`),
                      formula: `k = ${(physics.kFlexFactor * 24).toFixed(1)}EI/h³ (${(physics.kFlexFactor * 100).toFixed(0)}%)`,
                      color: '#D49A42',
                      kind: 'flex' as const,
                    },
                  ];

                  return (
                    <>
                      {frames.map((fr) => {
                        const hw = 42;
                        const lx = fr.cx - hw;
                        const rx = fr.cx + hw;
                        return (
                          <g key={fr.kind}>
                            <text x={fr.cx} y={24} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={fr.color}>
                              {fr.title}
                            </text>
                            <rect x={fr.cx - 64} y={baseY} width={128} height={11} rx={2} className="fill-slate-700 dark:fill-slate-600" />
                            <line x1={fr.cx} y1={42} x2={fr.cx} y2={baseY} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />

                            {/* Columns */}
                            {fr.kind === 'pinned' ? (
                              <>
                                <path d={colPinCurve(lx, baseY, lx + fr.u, roofY)} fill="none" stroke={fr.color} strokeWidth="4.5" strokeLinecap="round" />
                                <path d={colPinCurve(rx, baseY, rx + fr.u, roofY)} fill="none" stroke={fr.color} strokeWidth="4.5" strokeLinecap="round" />
                                <circle cx={lx} cy={baseY - 2} r={5.5} fill="#D49A42" stroke="#173B59" strokeWidth="1.5" />
                                <circle cx={rx} cy={baseY - 2} r={5.5} fill="#D49A42" stroke="#173B59" strokeWidth="1.5" />
                              </>
                            ) : (
                              <>
                                <path d={colSCurve(lx, baseY, lx + fr.u, roofY)} fill="none" stroke={fr.color} strokeWidth="4.5" strokeLinecap="round" />
                                <path d={colSCurve(rx, baseY, rx + fr.u, roofY)} fill="none" stroke={fr.color} strokeWidth="4.5" strokeLinecap="round" />
                              </>
                            )}

                            {/* Roof Girder (Rigid block vs Flexing S-curved girder!) */}
                            {fr.kind === 'flex' ? (
                              <path
                                d={`M ${lx + fr.u} ${roofY} C ${lx + fr.u + 28} ${roofY + jointRot}, ${rx + fr.u - 28} ${roofY - jointRot}, ${rx + fr.u} ${roofY}`}
                                fill="none"
                                stroke="#D49A42"
                                strokeWidth="6"
                                strokeLinecap="round"
                              />
                            ) : (
                              <rect
                                x={lx - 6 + fr.u}
                                y={roofY - 12}
                                width={hw * 2 + 12}
                                height={14}
                                rx={3}
                                className="fill-[#173B59] dark:fill-[#1F4E75]"
                                stroke={fr.color}
                                strokeWidth="1.6"
                              />
                            )}

                            {/* Drift indicator */}
                            <text x={fr.cx} y={baseY + 28} textAnchor="middle" fontSize="9.8" fontWeight="700" className="fill-slate-700 dark:fill-slate-200 font-mono">
                              {fr.formula}
                            </text>
                          </g>
                        );
                      })}

                      {/* Mini Continuous Curve: k(rho)/k_rigid vs rho */}
                      <rect x={44} y={252} width={592} height={48} rx={8} className="fill-white/95 dark:fill-[#0E1E2E] stroke-slate-200 dark:stroke-[#243B4E]" />
                      <text x={340} y={271} textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-[#173B59] dark:fill-slate-100 font-mono">
                        Chopra App. 1:  ρ = (I_b / L) / (2 I_c / h) = {rhoRatio.toFixed(2)}  ⇒  k / k_rigid = (12ρ + 1) / (12ρ + 4) = {(physics.kFlexFactor * 100).toFixed(1)}%
                      </text>
                      <text x={340} y={289} textAnchor="middle" fontSize="10" className="fill-slate-500 dark:fill-slate-400">
                        {t('با نیروی جانبی برابر، قاب پای‌مفصلی ۴ برابر بیشتر از پای‌گیردار تغییرمکان می‌دهد؛ کاهش ρ باعث دوران گره تیر و نرم‌شدن قاب می‌شود.', 'Under equal lateral force, the pinned-base frame sways 4× farther than fixed-base; lowering ρ induces girder bending and softens the frame.')}
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>
          )}

          {/* LIVE SYNCED KATEX FORMULA CARD */}
          <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#173B59] dark:text-[#E1AE5F]">
              <Sigma className="w-4 h-4 shrink-0" />
              <span>{t('رابطه حاکم صحنه فعال:', 'Active Scene Governing Law:')}</span>
            </div>
            <div dir="ltr" className="overflow-x-auto text-teal-800 dark:text-teal-300">
              <TextbookMath
                size="sm"
                expr={
                  activeScene === 'idealization'
                    ? `m\\ddot{u} + c\\dot{u} + k u = p(t), \\quad \\omega_n = \\sqrt{\\frac{k}{m}} = ${physics.wn.toFixed(2)}\\,\\text{rad/s}`
                    : activeScene === 'fbd_dalembert'
                    ? showGravityProof
                      ? `k(\\Delta_{\\text{st}} + u) - mg = k u \\implies m\\ddot{u} + c\\dot{u} + k u = p(t)`
                      : `f_I + f_D + f_S = p(t) \\;\\;\\Longrightarrow\\;\\; (${physics.fI.toFixed(0)}) + (${physics.fD.toFixed(0)}) + (${physics.fS.toFixed(0)}) = ${physics.pNow.toFixed(0)}\\,\\text{kN}`
                    : activeScene === 'earthquake_equiv'
                    ? `u^t(t) = u_g(t) + u(t), \\quad m\\ddot{u} + c\\dot{u} + k u = -m\\ddot{u}_g(t) = p_{\\text{eff}}(t)`
                    : activeScene === 'springs_bmd'
                    ? springsTab === 'springs'
                      ? `k_{\\parallel} = k_1 + k_2 = ${physics.kParallel}, \\quad k_{\\text{ser}} = \\frac{k_1 k_2}{k_1 + k_2} = ${physics.kSeries.toFixed(0)}\\,\\text{kN/m}`
                      : `f_S(t) = k u(t) = ${physics.fS.toFixed(0)}\\,\\text{kN}, \\quad V_c = \\frac{f_S}{2}, \\quad M_{\\text{fix}} = \\frac{V_c h}{2}`
                    : `k(\\rho) = \\frac{24EI_c}{h^3}\\cdot\\frac{12\\rho + 1}{12\\rho + 4} = ${(physics.kFlexFactor * 100).toFixed(1)}\\%\\,k_{\\text{rigid}}`
                }
              />
            </div>
          </div>
        </div>

        {/* RIGHT INTERACTIVE PARAMETER CONTROLS */}
        <div className="rounded-xl border border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-3.5 space-y-3.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#173B59] dark:text-white border-b border-slate-200 dark:border-[#243B4E] pb-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#D49A42]" />
            <span>{t('تنظیمات تعاملی صحنه فعال', 'Interactive Scene Controls')}</span>
          </div>

          {activeScene === 'idealization' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'portal', fa: 'قاب یک‌طبقه', en: 'Portal Frame' },
                    { id: 'water_tank', fa: 'برج مخزن آب', en: 'Water Tower' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setIdealModel(opt.id)}
                    className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      idealModel === opt.id
                        ? 'bg-[#173B59] text-white border-[#173B59]'
                        : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-[#243B4E] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {uiLang === 'fa' ? opt.fa : opt.en}
                  </button>
                ))}
              </div>
              <ControlRange label={t('جرم سقف / مخزن m', 'Lumped Mass m')} value={massTon} min={20} max={200} step={5} unit="ton" onChange={setMassTon} />
              <ControlRange label={t('سختی جانبی ستون‌ها k', 'Lateral Stiffness k')} value={stiffK} min={600} max={8000} step={100} unit="kN/m" onChange={setStiffK} />
              <ControlRange label={t('نسبت میرایی ζ', 'Damping Ratio ζ')} value={zeta} min={0.01} max={0.35} step={0.01} onChange={setZeta} />
            </div>
          )}

          {activeScene === 'fbd_dalembert' && (
            <div className="space-y-3">
              <label className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#122333] p-2.5 rounded-lg border border-slate-200 dark:border-[#243B4E] cursor-pointer">
                <span>{t('نمایش اثبات خنثی‌شدن وزن W=mg', 'Show Gravity Weight Proof')}</span>
                <input type="checkbox" checked={showGravityProof} onChange={(e) => setShowGravityProof(e.target.checked)} className="accent-[#173B59]" />
              </label>
              <ControlRange label={t('دامنه نیروی خارجی p₀', 'External Force p₀')} value={p0kN} min={30} max={300} step={10} unit="kN" onChange={setP0kN} />
              <ControlRange label={t('نسبت فرکانس تحریک ω/ωₙ', 'Freq Ratio ω/ωₙ')} value={driveFreqRatio} min={0.2} max={1.8} step={0.05} onChange={setDriveFreqRatio} />
              <ControlRange label={t('نسبت میرایی ζ', 'Damping Ratio ζ')} value={zeta} min={0.02} max={0.4} step={0.02} onChange={setZeta} />
              <ControlRange label={t('جرم m', 'Mass m')} value={massTon} min={20} max={200} step={5} unit="ton" onChange={setMassTon} />
            </div>
          )}

          {activeScene === 'earthquake_equiv' && (
            <div className="space-y-3">
              <ControlRange label={t('بیشینه شتاب زمین a_g0', 'Peak Ground Accel a_g0')} value={eqAg0G} min={0.1} max={0.8} step={0.05} unit="g" onChange={setEqAg0G} />
              <ControlRange label={t('فرکانس موج زلزله f_g', 'Ground Wave Freq f_g')} value={eqFreqHz} min={0.4} max={2.5} step={0.05} unit="Hz" onChange={setEqFreqHz} />
              <ControlRange label={t('جرم سقف m', 'Roof Mass m')} value={massTon} min={20} max={200} step={5} unit="ton" onChange={setMassTon} />
              <ControlRange label={t('سختی جانبی قاب k', 'Frame Stiffness k')} value={stiffK} min={600} max={8000} step={100} unit="kN/m" onChange={setStiffK} />
            </div>
          )}

          {activeScene === 'springs_bmd' && (
            <div className="space-y-3">
              {springsTab === 'springs' ? (
                <>
                  <ControlRange label={t('سختی فنر اول k₁', 'Spring 1 Stiffness k₁')} value={k1} min={400} max={4000} step={100} unit="kN/m" onChange={setK1} />
                  <ControlRange label={t('سختی فنر دوم k₂', 'Spring 2 Stiffness k₂')} value={k2} min={400} max={4000} step={100} unit="kN/m" onChange={setK2} />
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setColBasePin(false)}
                      className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        !colBasePin ? 'bg-[#173B59] text-white border-[#173B59]' : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-[#243B4E] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t('پای گیردار (Fixed)', 'Fixed Base')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setColBasePin(true)}
                      className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        colBasePin ? 'bg-[#173B59] text-white border-[#173B59]' : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-[#243B4E] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t('پای مفصلی (Pinned)', 'Pinned Base')}
                    </button>
                  </div>
                  <ControlRange label={t('دامنه نیرو p₀', 'Force Amplitude p₀')} value={p0kN} min={40} max={300} step={10} unit="kN" onChange={setP0kN} />
                  <ControlRange label={t('سختی جانبی k', 'Lateral Stiffness k')} value={stiffK} min={800} max={6000} step={100} unit="kN/m" onChange={setStiffK} />
                </>
              )}
            </div>
          )}

          {activeScene === 'appendix1_rho' && (
            <div className="space-y-3">
              <ControlRange label={t('نسبت سختی تیر به ستون ρ', 'Beam-to-Column Ratio ρ')} value={rhoRatio} min={0.02} max={5.0} step={0.02} onChange={setRhoRatio} />
              <div className="grid grid-cols-3 gap-1">
                {[
                  { r: 0.02, lbl: 'ρ≈0 (تیر نرم)' },
                  { r: 0.5, lbl: 'ρ=0.5 (متعارف)' },
                  { r: 5.0, lbl: 'ρ=5 (تیر صلب)' },
                ].map((pr) => (
                  <button
                    key={pr.r}
                    type="button"
                    onClick={() => setRhoRatio(pr.r)}
                    className="py-1.5 px-1 rounded-lg text-[10px] font-bold border border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#122333] hover:border-[#D49A42] text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    {pr.lbl}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(
                  'وقتی ρ → 0 (تیر بسیار نرم)، سختی قاب به یک‌چهارم (25%) حالت تیر صلب می‌رسد؛ یعنی مشابه ستون مفصلی عمل می‌کند!',
                  'As ρ → 0 (very flexible girder), frame stiffness drops to 25% of the rigid-girder limit — matching a pinned-top shear frame!'
                )}
              </p>
            </div>
          )}

          {/* Mini Key Takeaway Box */}
          <div className="rounded-lg bg-white dark:bg-[#122333] border border-[#D49A42]/35 p-2.5 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong className="text-[#173B59] dark:text-[#E1AE5F] block mb-0.5">
              {t('نکته کلیدی امتحانی فصل ۱:', 'Chapter 1 Exam Insight:')}
            </strong>
            {activeScene === 'idealization'
              ? t('جرم سقف m و سختی ستون‌ها k دوره تناوب طبیعی Tₙ = 2π√(m/k) را تعیین می‌کنند.', 'Roof mass m and column stiffness k fix the natural period Tₙ = 2π√(m/k).')
              : activeScene === 'fbd_dalembert'
              ? t('نیروی اینرسی f_I = mü همیشه در خلاف جهت شتاب است و در لحظه اوج تغییرمکان (v=0)، نیروی میرایی صفر می‌شود.', 'Inertia force f_I = mü opposes acceleration; at peak displacement (v=0), viscous damping vanishes.')
              : activeScene === 'earthquake_equiv'
              ? t('در زلزله، سختی و میرایی به تغییرشکل نسبی u وابسته‌اند ولی اینرسی تابع شتاب کل ü^t = ü + ü_g است.', 'In earthquakes, stiffness and damping depend on relative drift u, while inertia depends on total acceleration ü^t.')
              : activeScene === 'springs_bmd'
              ? t('ستون‌های یک طبقه همواره موازی‌اند (سختی جمع می‌شود) اما اتصال پی انعطاف‌پذیر با ستون سری است.', 'Columns in a story act in parallel (stiffnesses add), whereas foundation soil flexibility acts in series.')
              : t('در قاب یک‌دهانه پای‌گیردار، ضریب (12ρ+1)/(12ρ+4) دقیقاً میزان افت سختی ناشی از خمش تیر سقف را می‌دهد.', 'The factor (12ρ+1)/(12ρ+4) quantifies exact lateral stiffness loss from roof girder flexure.')}
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* BESPOKE HIGH-RESOLUTION VISUAL PLATES GALLERY (4 STUDIO RENDERS)  */}
      {/* ================================================================= */}
      <div className="border-t border-slate-200 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0B1722] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#D49A42]" />
            <h4 className="text-sm font-bold text-[#173B59] dark:text-white">
              {t('گالری ۴ نگاره مهندسی اختصاصی فصل ۱ چوپرا (کلیک برای بزرگ‌نمایی)', '4 Bespoke Studio Engineering Plates for Chopra Chapter 1 (Click to Inspect)')}
            </h4>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Sec. 1.1 → Appendix 1
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CH01_BESPOKE_PLATES.map((plate) => (
            <div
              key={plate.id}
              className="group rounded-xl border border-slate-200 dark:border-[#243B4E] bg-white dark:bg-[#122333] overflow-hidden shadow-xs flex flex-col"
            >
              <button
                type="button"
                onClick={() => setZoomPlateId(plate.id)}
                className="relative aspect-video w-full overflow-hidden bg-[#0B1722] cursor-pointer text-start"
              >
                <img
                  src={plate.src}
                  alt={uiLang === 'fa' ? plate.titleFa : plate.titleEn}
                  width={1376}
                  height={768}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute top-2.5 start-2.5 px-2.5 py-1 rounded-md bg-[#0F273B]/85 backdrop-blur-xs border border-[#D49A42]/50 text-[10px] font-mono font-bold text-[#E8BA6B]" dir="ltr">
                  {plate.secTag}
                </div>
                <div className="absolute bottom-2.5 end-2.5 w-8 h-8 rounded-lg bg-[#0F273B]/80 text-white flex items-center justify-center opacity-85 group-hover:opacity-100">
                  <Expand className="w-4 h-4" />
                </div>
              </button>

              <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <h5 className="text-xs sm:text-[13px] font-bold text-[#173B59] dark:text-white leading-snug">
                    {uiLang === 'fa' ? plate.titleFa : plate.titleEn}
                  </h5>
                  <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {uiLang === 'fa' ? plate.captionFa : plate.captionEn}
                  </p>
                </div>
                <ul className="space-y-1 pt-2 border-t border-slate-100 dark:border-[#243B4E] text-[11px] text-slate-600 dark:text-slate-300">
                  {(uiLang === 'fa' ? plate.calloutsFa : plate.calloutsEn).map((c, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-[#D49A42] font-bold mt-0.5">▸</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* LIGHTBOX MODAL FOR FULL-RESOLUTION PLATE INSPECTION */}
      {activeZoomPlate && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setZoomPlateId(null)}
        >
          <div
            className="max-w-5xl w-full bg-white dark:bg-[#122333] rounded-2xl border border-[#D49A42]/50 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 dark:border-[#243B4E]">
              <div className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white">
                {uiLang === 'fa' ? activeZoomPlate.titleFa : activeZoomPlate.titleEn}
              </div>
              <button
                type="button"
                onClick={() => setZoomPlateId(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={activeZoomPlate.src}
              alt={uiLang === 'fa' ? activeZoomPlate.titleFa : activeZoomPlate.titleEn}
              width={1376}
              height={768}
              decoding="async"
              className="w-full max-h-[70vh] object-contain bg-[#091521]"
            />
            <div className="p-4 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {uiLang === 'fa' ? activeZoomPlate.captionFa : activeZoomPlate.captionEn}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

const ControlRange: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step, unit, onChange }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-[11px]">
      <span className="font-semibold text-slate-700 dark:text-slate-200">{label}</span>
      <span className="font-mono font-bold text-[#173B59] dark:text-[#E1AE5F] tabular-nums" dir="ltr">
        {step < 1 ? value.toFixed(2) : value.toFixed(0)}
        {unit ? ` ${unit}` : ''}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-[#173B59] dark:accent-[#D49A42] h-1.5 cursor-pointer"
    />
  </div>
);
