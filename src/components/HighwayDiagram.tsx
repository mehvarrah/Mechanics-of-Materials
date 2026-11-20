import React from 'react';
import type { LessonDiagramType } from '../data/university_lessons_types';

interface HighwayDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const HighwayDiagram: React.FC<HighwayDiagramProps> = ({
  type,
  params = {},
  lang = 'fa',
}) => {
  const num = (k: string, fb: number) => {
    const v = Number(params[k]);
    return Number.isFinite(v) ? v : fb;
  };

  if (type === 'hwy_horizontal_curve') {
    const R = num('R_m', 360);
    const Delta = num('Delta_deg', 36);
    const e = num('e_pct', 6);
    const V = num('V_kmh', 90);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Horizontal Circular Curve Plan">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {/* Tangents & PI */}
        <line x1="40" y1="165" x2="210" y2="42" stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" />
        <line x1="210" y1="42" x2="380" y2="165" stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" />
        {/* Circular arc PC -> PT */}
        <path d="M 92 127 Q 210 56 328 127" fill="none" stroke="#0f766e" strokeWidth="4" />
        {/* Long Chord & Middle Ordinate */}
        <line x1="92" y1="127" x2="328" y2="127" stroke="#0284c7" strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="210" y1="91" x2="210" y2="127" stroke="#f59e0b" strokeWidth="2" />
        {/* External distance E */}
        <line x1="210" y1="42" x2="210" y2="91" stroke="#e11d48" strokeWidth="2" />
        {/* Radii to Center O */}
        <line x1="92" y1="127" x2="210" y2="200" stroke="#94a3b8" strokeWidth="1.4" />
        <line x1="328" y1="127" x2="210" y2="200" stroke="#94a3b8" strokeWidth="1.4" />
        <circle cx="92" cy="127" r="4" className="fill-teal-700" />
        <circle cx="328" cy="127" r="4" className="fill-teal-700" />
        <circle cx="210" cy="42" r="4" className="fill-rose-600" />
        <circle cx="210" cy="200" r="3.5" className="fill-slate-600" />
        <text x="210" y="32" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[11px] font-bold">
          PI (Δ = {Delta.toFixed(0)}°)
        </text>
        <text x="72" y="128" textAnchor="end" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-bold">PC</text>
        <text x="348" y="128" textAnchor="start" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-bold">PT</text>
        <text x="220" y="70" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-semibold">E</text>
        <text x="220" y="114" className="fill-amber-700 dark:fill-amber-400 text-[10px] font-semibold">M</text>
        <text x="210" y="141" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[10px] font-semibold">Long Chord C</text>
        <text x="142" y="172" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">R = {R.toFixed(0)} m</text>
        <text x="210" y="213" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          O | V = {V.toFixed(0)} km/h, e = {e.toFixed(1)}%
        </text>
      </svg>
    );
  }

  if (type === 'hwy_vertical_sight') {
    const g1 = num('g1_pct', 3.5);
    const g2 = num('g2_pct', -2.5);
    const SSD = num('SSD', 185);
    const isSag = g1 < g2;
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Vertical Curve & Sight Distance">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {!isSag ? (
          <>
            <line x1="40" y1="155" x2="210" y2="55" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
            <line x1="210" y1="55" x2="380" y2="145" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
            <path d="M 75 135 Q 210 56 345 127" fill="none" stroke="#0f766e" strokeWidth="4" />
            <line x1="120" y1="100" x2="305" y2="100" stroke="#e11d48" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="210" cy="55" r="4" className="fill-rose-600" />
            <text x="210" y="42" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[11px] font-bold">
              PVI (Crest: g₁={g1.toFixed(1)}%, g₂={g2.toFixed(1)}%)
            </text>
            <text x="210" y="114" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-semibold">
              Sight Line SSD ({SSD.toFixed(0)} m), h₁=1.08m, h₂=0.60m
            </text>
          </>
        ) : (
          <>
            <line x1="40" y1="65" x2="210" y2="160" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
            <line x1="210" y1="160" x2="380" y2="70" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
            <path d="M 75 84 Q 210 158 345 88" fill="none" stroke="#0f766e" strokeWidth="4" />
            <line x1="115" y1="98" x2="295" y2="112" stroke="#f59e0b" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="210" cy="160" r="4" className="fill-rose-600" />
            <text x="210" y="177" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[11px] font-bold">
              PVI (Sag: g₁={g1.toFixed(1)}%, g₂={g2.toFixed(1)}%)
            </text>
            <text x="210" y="88" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[10px] font-semibold">
              Headlight Beam (β=1°, h=0.60m) | SSD ≈ {SSD.toFixed(0)} m
            </text>
          </>
        )}
        <line x1="75" y1="190" x2="345" y2="190" stroke="#0284c7" strokeWidth="1.8" />
        <text x="210" y="205" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-bold">
          {lang === 'fa' ? 'طول افقی قوس قائم L (از PVC تا PVT)' : 'Horizontal Curve Length L (PVC to PVT)'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_pavement_layers') {
    const D1 = num('D1_cm', 12);
    const D2 = num('D2_cm', 20);
    const D3 = num('D3_cm', 25);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Pavement Layer System">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {/* Wheel load */}
        <rect x="182" y="16" width="56" height="20" rx="6" className="fill-slate-800 dark:fill-slate-200" />
        <line x1="210" y1="36" x2="210" y2="54" stroke="#e11d48" strokeWidth="2.5" />
        <polygon points="210,56 205,47 215,47" className="fill-rose-600" />
        {/* Layer 1: Surface HMA / PCC */}
        <rect x="45" y="56" width="330" height="28" fill="#334155" />
        <text x="210" y="74" textAnchor="middle" className="fill-white text-[11px] font-bold">
          HMA Surface Course (a₁, D₁ = {D1.toFixed(0)} cm)
        </text>
        {/* Layer 2: Base */}
        <rect x="45" y="84" width="330" height="34" fill="#64748b" />
        <text x="210" y="105" textAnchor="middle" className="fill-white text-[11px] font-semibold">
          Crushed Aggregate Base (a₂, m₂, D₂ = {D2.toFixed(0)} cm)
        </text>
        {/* Layer 3: Subbase */}
        <rect x="45" y="118" width="330" height="38" fill="#cbd5e1" />
        <text x="210" y="141" textAnchor="middle" className="fill-slate-900 text-[11px] font-semibold">
          Granular Subbase (a₃, m₃, D₃ = {D3.toFixed(0)} cm)
        </text>
        {/* Subgrade */}
        <rect x="45" y="156" width="330" height="42" fill="#d97706" fillOpacity="0.28" stroke="#d97706" strokeDasharray="4 3" />
        <text x="210" y="180" textAnchor="middle" className="fill-amber-900 dark:fill-amber-300 text-[11px] font-bold">
          Natural Subgrade (M_R, CBR)
        </text>
        {/* Load dispersion lines */}
        <line x1="185" y1="56" x2="105" y2="156" stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="235" y1="56" x2="315" y2="156" stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="210" y="212" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'پخش تنش چرخ از رویه با مدول بالا به بستر خاک' : 'Wheel stress dispersion from stiff surface to subgrade'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_traffic_greenshields') {
    const uf = num('uf_kmh', 100);
    const kj = num('kj_vpkpl', 140);
    const k = num('k_vpkpl', 42);
    const kRatio = Math.min(1, Math.max(0, k / Math.max(1, kj)));
    const qNorm = 4 * kRatio * (1 - kRatio);
    const px = 65 + kRatio * 290;
    const py = 175 - qNorm * 120;
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Greenshields Flow Density Curve">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {/* Axes */}
        <line x1="65" y1="175" x2="370" y2="175" stroke="#64748b" strokeWidth="1.8" />
        <line x1="65" y1="175" x2="65" y2="32" stroke="#64748b" strokeWidth="1.8" />
        {/* Parabolic q-k curve */}
        <path d="M 65 175 Q 210 -65 355 175" fill="none" stroke="#0f766e" strokeWidth="3.2" />
        {/* Capacity line */}
        <line x1="210" y1="55" x2="210" y2="175" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="4 3" />
        <circle cx="210" cy="55" r="4" className="fill-sky-600" />
        {/* Operating point */}
        <circle cx={px} cy={py} r="5.5" className="fill-rose-600" />
        <text x="210" y="44" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-bold">
          q_max = {((uf * kj) / 4).toFixed(0)} veh/h/ln @ k_m = {(kj / 2).toFixed(0)}
        </text>
        <text x="355" y="192" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px]">
          k_j = {kj.toFixed(0)}
        </text>
        <text x="65" y="25" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-bold">q (veh/h)</text>
        <text x="210" y="208" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-semibold">
          {lang === 'fa' ? `نقطه عملیاتی فعلی: k = ${k.toFixed(0)} veh/km/ln` : `Operating Point: k = ${k.toFixed(0)} veh/km/ln`}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_earthwork_masshaul') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Earthwork Cut Fill and Mass Haul Diagram">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {/* Datum / Grade Line */}
        <line x1="35" y1="115" x2="385" y2="115" stroke="#475569" strokeWidth="1.8" />
        {/* Cut hill + Fill valley */}
        <path d="M 45 115 Q 125 45 205 115" fill="#d97706" fillOpacity="0.28" stroke="#d97706" strokeWidth="2.4" />
        <path d="M 205 115 Q 290 175 375 115" fill="#0284c7" fillOpacity="0.22" stroke="#0284c7" strokeWidth="2.4" />
        {/* Mass Haul balance arrow */}
        <line x1="125" y1="88" x2="290" y2="136" stroke="#0f766e" strokeWidth="2" strokeDasharray="4 3" />
        <text x="125" y="72" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[11px] font-bold">
          {lang === 'fa' ? 'ناحیه خاکبرداری (Cut)' : 'Cut Section (+)'}
        </text>
        <text x="290" y="160" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[11px] font-bold">
          {lang === 'fa' ? 'ناحیه خاکریزی (Fill)' : 'Fill Section (−)'}
        </text>
        <text x="205" y="106" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-semibold">Balance Point</text>
        <text x="210" y="205" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'انتقال حجم خاک متراکم از برش به خاکریز (منحنی بروکنر / Mass Haul)' : 'Haul from Cut to Fill (Mass-Haul Balance)'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_drainage_ditch') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Highway Crown Drainage and Side Ditch">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {/* Crowned roadway + ditches */}
        <polyline points="20,90 55,155 95,155 120,108 210,96 300,108 325,155 365,155 400,90" fill="none" stroke="#334155" strokeWidth="3" />
        {/* Water surface in ditches */}
        <polygon points="48,140 102,140 95,155 55,155" fill="#0284c7" fillOpacity="0.35" />
        <polygon points="318,140 372,140 365,155 325,155" fill="#0284c7" fillOpacity="0.35" />
        {/* Surface runoff arrows */}
        <line x1="195" y1="90" x2="128" y2="100" stroke="#0284c7" strokeWidth="2" />
        <line x1="225" y1="90" x2="292" y2="100" stroke="#0284c7" strokeWidth="2" />
        <text x="210" y="80" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-bold">
          Crown (e_c ≈ 2%)
        </text>
        <text x="75" y="175" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-semibold">Side Ditch</text>
        <text x="345" y="175" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-semibold">Side Ditch</text>
        <text x="210" y="205" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'شیب عرضی تاج جاده، جوی کنار و انتقال دبی رواناب Q = CIA/360' : 'Crowned cross-slope & roadside ditch carrying Rational runoff Q'}
        </text>
      </svg>
    );
  }

  if (type === 'hwy_maintenance_pci') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Pavement PCI Deterioration Curve">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        <line x1="55" y1="175" x2="380" y2="175" stroke="#64748b" strokeWidth="1.8" />
        <line x1="55" y1="175" x2="55" y2="30" stroke="#64748b" strokeWidth="1.8" />
        {/* PCI curve */}
        <path d="M 55 42 C 180 48 245 78 360 168" fill="none" stroke="#0f766e" strokeWidth="3.2" />
        {/* Preventive treatment jump */}
        <line x1="210" y1="84" x2="210" y2="48" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="3 3" />
        <path d="M 210 48 C 280 54 325 75 370 112" fill="none" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="5 3" />
        <text x="55" y="22" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-bold">PCI (100)</text>
        <text x="210" y="102" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-semibold">Preventive Seal</text>
        <text x="320" y="160" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-semibold">Rehab Zone</text>
        <text x="215" y="205" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'منحنی افت کیفیت روسازی (PCI) و صرفه نگهداری پیشگیرانه' : 'Pavement Condition Index (PCI) curve & preventive trigger'}
        </text>
      </svg>
    );
  }

  // Default: hwy_functional_crosssection
  return (
    <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Highway Typical Cross Section">
      <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
      {/* ROW boundary */}
      <line x1="25" y1="36" x2="25" y2="178" stroke="#94a3b8" strokeDasharray="4 3" />
      <line x1="395" y1="36" x2="395" y2="178" stroke="#94a3b8" strokeDasharray="4 3" />
      {/* Travel lanes + shoulders */}
      <rect x="75" y="108" width="45" height="16" fill="#94a3b8" />
      <rect x="120" y="106" width="90" height="18" fill="#334155" />
      <rect x="210" y="106" width="90" height="18" fill="#334155" />
      <rect x="300" y="108" width="45" height="16" fill="#94a3b8" />
      <line x1="210" y1="106" x2="210" y2="124" stroke="#facc15" strokeWidth="2.5" strokeDasharray="3 2" />
      <text x="165" y="96" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[10px] font-bold">Lane (3.65m)</text>
      <text x="255" y="96" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[10px] font-bold">Lane (3.65m)</text>
      <text x="97" y="140" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px]">Shoulder</text>
      <text x="322" y="140" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px]">Shoulder</text>
      <text x="210" y="42" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-bold">Right-of-Way (ROW)</text>
      <text x="210" y="202" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
        {lang === 'fa' ? 'اجزای نیم‌رخ عرضی استاندارد: خط عبور، شانه، شیب عرضی و حریم راه' : 'Typical Highway Cross-Section: Travel Lanes, Shoulders & ROW'}
      </text>
    </svg>
  );
};
