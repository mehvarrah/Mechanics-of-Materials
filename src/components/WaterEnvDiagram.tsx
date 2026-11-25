import React from 'react';
import type { LessonDiagramType } from '../data/university_lessons_types';
import { SvgSymText } from './TextbookMath';

interface WaterEnvDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const WaterEnvDiagram: React.FC<WaterEnvDiagramProps> = ({
  type,
  params = {},
  lang = 'fa',
}) => {
  const num = (k: string, fb: number) => {
    const v = Number(params[k]);
    return Number.isFinite(v) ? v : fb;
  };

  if (type === 'water_pipe_egl') {
    const Dmm = num('D_mm', 300);
    const QLs = num('Q_Ls', 110);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Pipe Flow EGL and HGL Profile">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {/* Reservoir tank */}
        <rect x="25" y="42" width="52" height="118" fill="#bae6fd" fillOpacity="0.65" stroke="#0284c7" strokeWidth="2" />
        <line x1="25" y1="54" x2="77" y2="54" stroke="#0284c7" strokeWidth="2" />
        {/* Pipe conduit */}
        <rect x="77" y="128" width="305" height="22" fill="#e0f2fe" stroke="#334155" strokeWidth="2" />
        {/* EGL & HGL slope lines */}
        <line x1="77" y1="54" x2="380" y2="96" stroke="#dc2626" strokeWidth="2.4" />
        <line x1="77" y1="68" x2="380" y2="110" stroke="#0d9488" strokeWidth="2.2" strokeDasharray="5 3" />
        {/* Velocity head V^2/2g gap */}
        <line x1="230" y1="75" x2="230" y2="89" stroke="#d97706" strokeWidth="2" />
        <text x="236" y="84" textAnchor="start" className="fill-amber-700 dark:fill-amber-400 text-[9px] font-bold">V²/2g</text>
        <text x="150" y="56" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">EGL (Total Energy)</text>
        <text x="315" y="118" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">HGL (P/γ + z)</text>
        <text x="230" y="143" textAnchor="middle" className="fill-slate-800 text-[10px] font-bold">D = {Dmm} mm · Q = {QLs} L/s</text>
        <text x="210" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'خط انرژی کل (EGL)، خط پیزومتریک (HGL) و افت اصطکاکی لوله تحت فشار' : 'Energy Grade Line (EGL), Hydraulic Grade Line (HGL) & Pipe Friction Loss'}
        </text>
      </svg>
    );
  }

  if (type === 'water_open_channel') {
    const b = num('b_m', 3.5);
    const y = num('y_m', 1.4);
    const z = num('z_side', 1.5);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Trapezoidal Open Channel Cross Section">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {/* Channel earth bank */}
        <path d="M 45 55 L 115 55 L 155 155 L 265 155 L 305 55 L 375 55" fill="none" stroke="#475569" strokeWidth="3.2" />
        {/* Water fill */}
        <polygon points="128,88 292,88 265,155 155,155" fill="#38bdf8" fillOpacity="0.35" stroke="#0284c7" strokeWidth="2" />
        <text x="210" y="80" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-bold">Top Width T</text>
        <line x1="210" y1="88" x2="210" y2="155" stroke="#0d9488" strokeWidth="2" strokeDasharray="3 3" />
        <text x="216" y="124" textAnchor="start" className="fill-teal-800 dark:fill-teal-300 text-[10px] font-bold">y = {y} m</text>
        <text x="210" y="172" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-bold">b = {b} m (Side Slope 1 : {z})</text>
        <text x="210" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'مقطع کانال باز ذوزنقه‌ای، محیط خیس‌شده P و شعاع هیدرولیکی R = A/P' : 'Trapezoidal Open Channel Geometry, Wetted Perimeter P & Hydraulic Radius'}
        </text>
      </svg>
    );
  }

  if (type === 'water_hydraulic_jump') {
    const y1 = num('y1_jump_m', 0.42);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Hydraulic Jump Stilling Basin">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {/* Spillway toe & apron */}
        <path d="M 30 38 Q 65 42 85 155 L 385 155" fill="none" stroke="#334155" strokeWidth="3.5" />
        {/* Supercritical sheet -> Jump -> Subcritical tailwater */}
        <path d="M 85 136 L 165 136 Q 195 134 218 82 L 385 82 L 385 155 L 85 155 Z" fill="#0ea5e9" fillOpacity="0.32" stroke="#0284c7" strokeWidth="2.2" />
        {/* Energy line */}
        <path d="M 75 50 L 165 55 Q 200 68 235 76 L 385 78" fill="none" stroke="#dc2626" strokeWidth="2" strokeDasharray="5 3" />
        <text x="125" y="128" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[9px] font-bold">y₁ = {y1}m (Fr₁ &gt; 1)</text>
        <text x="305" y="75" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[9px] font-bold">y₂ Sequent Depth (Fr₂ &lt; 1)</text>
        <text x="220" y="50" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">Energy Loss ΔE</text>
        <text x="210" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'جهش هیدرولیکی پای سرریز، تبدیل رژیم فوق‌بحرانی به زیربحرانی و استهلاک انرژی ΔE' : 'Hydraulic Jump Transition from Supercritical (y₁) to Subcritical (y₂)'}
        </text>
      </svg>
    );
  }

  if (type === 'water_treatment_basin') {
    const L = num('L_tank_m', 32);
    const H = num('H_tank_m', 3.6);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Rectangular Sedimentation Basin Flow Path">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        <rect x="45" y="55" width="330" height="105" fill="#e0f2fe" fillOpacity="0.45" stroke="#334155" strokeWidth="2.5" />
        {/* Baffle & weir */}
        <line x1="75" y1="55" x2="75" y2="122" stroke="#0d9488" strokeWidth="2.5" />
        <line x1="345" y1="88" x2="345" y2="160" stroke="#0d9488" strokeWidth="2.5" />
        {/* Settling particle vector */}
        <line x1="85" y1="70" x2="295" y2="155" stroke="#dc2626" strokeWidth="2" strokeDasharray="5 3" />
        <line x1="85" y1="70" x2="180" y2="70" stroke="#0284c7" strokeWidth="2" />
        <text x="140" y="64" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold"><SvgSymText text="v_h" /></text>
        <text x="210" y="108" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold"><SvgSymText text="Settling v_s > SOR" /></text>
        <text x="210" y="176" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold">L = {L} m · H = {H} m (Sludge Zone Below)</text>
        <text x="210" y="203" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'حوضچه ته‌نشینی مستطیلی، مسیر سقوط ذره و نرخ بارگذاری سطحی SOR' : 'Rectangular Clarifier Trajectory: Settling Velocity vs. Surface Overflow Rate'}
        </text>
      </svg>
    );
  }

  // water_do_sag
  const DOsat = num('DO_sat_mgL', 9.1);
  return (
    <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Streeter-Phelps Dissolved Oxygen Sag Curve">
      <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
      <line x1="55" y1="168" x2="385" y2="168" stroke="#64748b" strokeWidth="1.6" />
      <line x1="55" y1="168" x2="55" y2="28" stroke="#64748b" strokeWidth="1.6" />
      {/* DO saturation line */}
      <line x1="55" y1="45" x2="385" y2="45" stroke="#0d9488" strokeWidth="1.5" strokeDasharray="5 3" />
      {/* Sag curve */}
      <path d="M 55 72 Q 130 156 175 142 Q 250 112 380 58" fill="none" stroke="#0284c7" strokeWidth="3" />
      <circle cx="152" cy="143" r="5" fill="#dc2626" />
      <line x1="152" y1="45" x2="152" y2="143" stroke="#dc2626" strokeWidth="1.4" strokeDasharray="3 3" />
      <text x="290" y="38" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold"><SvgSymText text={`DO_sat = ${DOsat} mg/L`} /></text>
      <text x="158" y="102" textAnchor="start" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold"><SvgSymText text="D_c (Critical Deficit at t_c)" /></text>
      <text x="215" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
        {lang === 'fa' ? 'منحنی افت اکسیژن محلول استریتر–فلپس در پایین‌دست تخلیه فاضلاب' : 'Streeter-Phelps River Dissolved Oxygen (DO) Sag Profile'}
      </text>
    </svg>
  );
};
