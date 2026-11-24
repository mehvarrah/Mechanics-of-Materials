import React from 'react';
import type { LessonDiagramType } from '../data/university_lessons_types';

interface SteelDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const SteelDiagram: React.FC<SteelDiagramProps> = ({
  type,
  params = {},
  lang = 'fa',
}) => {
  const num = (k: string, fb: number) => {
    const v = Number(params[k]);
    return Number.isFinite(v) ? v : fb;
  };

  if (type === 'steel_stress_curve') {
    const Fy = num('Fy_MPa', 240);
    const Fu = num('Fu_MPa', 370);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Structural Steel Stress Strain Curve">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {/* Axes */}
        <line x1="55" y1="180" x2="385" y2="180" stroke="#64748b" strokeWidth="1.8" />
        <line x1="55" y1="180" x2="55" y2="25" stroke="#64748b" strokeWidth="1.8" />
        {/* Curve */}
        <path
          d="M 55 180 L 92 92 L 145 92 Q 210 52 275 48 Q 335 48 365 78"
          fill="none"
          stroke="#7c3aed"
          strokeWidth="3"
        />
        <line x1="55" y1="92" x2="145" y2="92" stroke="#0d9488" strokeWidth="1.2" strokeDasharray="4 3" />
        <line x1="55" y1="48" x2="275" y2="48" stroke="#dc2626" strokeWidth="1.2" strokeDasharray="4 3" />
        <circle cx="92" cy="92" r="4" fill="#0d9488" />
        <circle cx="275" cy="48" r="4" fill="#dc2626" />
        <circle cx="365" cy="78" r="4" fill="#ea580c" />
        <text x="48" y="95" textAnchor="end" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">Fy={Fy}</text>
        <text x="48" y="51" textAnchor="end" className="fill-rose-600 dark:fill-rose-400 text-[9px] font-bold">Fu={Fu}</text>
        <text x="118" y="84" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px]">Yield Plateau</text>
        <text x="215" y="42" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px]">Strain Hardening</text>
        <text x="345" y="96" textAnchor="middle" className="fill-orange-600 text-[9px]">Necking</text>
        <text x="220" y="204" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'منحنی تنش–کرنش فولاد ساختمانی (E = 200 GPa و شکل‌پذیری بالا)' : 'Structural Steel Stress–Strain Curve (Elastic, Yield Plateau, Hardening)'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_tension_block') {
    const nBolts = num('n_bolts_sec', 2);
    const dBolt = num('d_bolt_mm', 20);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Bolted Steel Tension Member & Block Shear">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {/* Tension plate */}
        <rect x="55" y="55" width="290" height="100" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
        {/* Block shear U-zone highlight */}
        <rect x="225" y="75" width="120" height="60" fill="#ef4444" fillOpacity="0.16" stroke="#dc2626" strokeWidth="1.8" strokeDasharray="5 3" />
        {/* Bolts */}
        {[245, 295].map((cx) =>
          [85, 125].map((cy) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="7" fill="#334155" stroke="#0f172a" strokeWidth="1.5" />
          ))
        )}
        {/* Tension pull arrows */}
        <line x1="15" y1="105" x2="52" y2="105" stroke="#0284c7" strokeWidth="3" />
        <polygon points="12,105 22,99 22,111" fill="#0284c7" />
        <line x1="348" y1="105" x2="395" y2="105" stroke="#0284c7" strokeWidth="3" />
        <polygon points="402,105 390,99 390,111" fill="#0284c7" />
        <text x="32" y="92" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-bold">Tu</text>
        <text x="145" y="108" textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold">Gross Ag | {nBolts}×M{dBolt} Holes</text>
        <text x="285" y="46" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">Block Shear Planes (Anv + Ant)</text>
        <text x="210" y="198" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'صفحات گسیختگی مقطع خالص و برش بلوکی در عضو کششی' : 'Net Section Rupture & Block Shear Planes in Bolted Tension Plate'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_column_buckling') {
    const KL = num('KL_m', 4.2);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="AISC Column Buckling Curve">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        <line x1="55" y1="175" x2="380" y2="175" stroke="#64748b" strokeWidth="1.6" />
        <line x1="55" y1="175" x2="55" y2="28" stroke="#64748b" strokeWidth="1.6" />
        {/* Euler curve (dashed) */}
        <path d="M 135 32 Q 190 115 370 162" fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="5 4" />
        {/* AISC Fcr curve */}
        <path d="M 55 46 Q 145 55 210 108 T 370 164" fill="none" stroke="#0d9488" strokeWidth="3" />
        {/* Transition marker 4.71*sqrt(E/Fy) */}
        <line x1="210" y1="35" x2="210" y2="175" stroke="#d97706" strokeWidth="1.4" strokeDasharray="4 3" />
        <circle cx="210" cy="108" r="4.5" fill="#d97706" />
        <text x="210" y="30" textAnchor="middle" className="fill-amber-600 text-[9px] font-bold">4.71√(E/Fy)</text>
        <text x="125" y="75" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold">Inelastic 0.658^(Fy/Fe)</text>
        <text x="305" y="130" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">Elastic 0.877 Fe</text>
        <text x="215" y="200" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? `منحنی کمانش غیرالاستیک و الاستیک ستون (KL = ${KL.toFixed(1)} m)` : `AISC Column Buckling Curve Fcr vs. KL/r (KL = ${KL.toFixed(1)} m)`}
        </text>
      </svg>
    );
  }

  if (type === 'steel_beam_ltb') {
    const Lb = num('Lb_m', 4.0);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Lateral-Torsional Buckling Curve">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        <line x1="55" y1="175" x2="380" y2="175" stroke="#64748b" strokeWidth="1.6" />
        <line x1="55" y1="175" x2="55" y2="28" stroke="#64748b" strokeWidth="1.6" />
        {/* Zone 1, 2, 3 */}
        <path d="M 55 48 L 135 48 L 255 112 Q 315 142 370 158" fill="none" stroke="#7c3aed" strokeWidth="3" />
        <line x1="135" y1="35" x2="135" y2="175" stroke="#0d9488" strokeWidth="1.3" strokeDasharray="4 3" />
        <line x1="255" y1="35" x2="255" y2="175" stroke="#dc2626" strokeWidth="1.3" strokeDasharray="4 3" />
        <text x="95" y="40" textAnchor="middle" className="fill-teal-700 text-[9px] font-bold">Zone 1: Mp</text>
        <text x="195" y="72" textAnchor="middle" className="fill-violet-700 text-[9px] font-bold">Zone 2: Inelastic</text>
        <text x="315" y="122" textAnchor="middle" className="fill-rose-700 text-[9px] font-bold">Zone 3: Elastic</text>
        <text x="135" y="189" textAnchor="middle" className="fill-teal-700 text-[9px] font-bold">Lp</text>
        <text x="255" y="189" textAnchor="middle" className="fill-rose-700 text-[9px] font-bold">Lr</text>
        <text x="215" y="208" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? `مقاومت خمش در برابر طول مهارنشده جانبی Lb = ${Lb.toFixed(1)} m` : `Beam Flexural Resistance vs. Unbraced Length (Lb = ${Lb.toFixed(1)} m)`}
        </text>
      </svg>
    );
  }

  if (type === 'steel_plate_girder') {
    const hw = num('hw_mm', 1100);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Plate Girder Web Stiffeners and Composite Column">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {/* Elevation of Plate Girder */}
        <rect x="25" y="45" width="225" height="12" fill="#334155" />
        <rect x="25" y="155" width="225" height="12" fill="#334155" />
        <rect x="25" y="57" width="225" height="98" fill="#cbd5e1" fillOpacity="0.6" stroke="#475569" strokeWidth="1.5" />
        {/* Vertical Stiffeners */}
        {[30, 100, 170, 240].map((x) => (
          <rect key={x} x={x} y="57" width="6" height="98" fill="#0f766e" />
        ))}
        {/* Tension field diagonal */}
        <line x1="106" y1="57" x2="170" y2="155" stroke="#dc2626" strokeWidth="3" strokeDasharray="6 3" />
        <text x="138" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[10px] font-bold">Plate Girder (hw = {hw.toFixed(0)} mm)</text>
        {/* Composite column section on right */}
        <rect x="290" y="50" width="100" height="110" rx="6" fill="#94a3b8" fillOpacity="0.4" stroke="#475569" strokeWidth="2" />
        {/* Embedded W-shape */}
        <path d="M 315 70 H 365 V 80 H 345 V 130 H 365 V 140 H 315 V 130 H 335 V 80 H 315 Z" fill="#1e293b" />
        <text x="340" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[10px] font-bold">Composite Col</text>
        <text x="210" y="200" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'تیرورق با سخت‌کننده عرضی (میدان کششی) و مقطع ستون مرکب' : 'Stiffened Plate Girder Tension-Field Web & Encased Composite Column'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_bolted_conn') {
    const n = num('N_bolts_tot', 4);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="High Strength Bolted Splice Connection">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {/* Main plate 1 & 2 */}
        <rect x="35" y="75" width="170" height="58" fill="#cbd5e1" stroke="#475569" strokeWidth="1.8" />
        <rect x="215" y="75" width="170" height="58" fill="#cbd5e1" stroke="#475569" strokeWidth="1.8" />
        {/* Splice plates top & bottom */}
        <rect x="115" y="55" width="190" height="20" fill="#64748b" stroke="#334155" strokeWidth="1.5" />
        <rect x="115" y="133" width="190" height="20" fill="#64748b" stroke="#334155" strokeWidth="1.5" />
        {/* Bolts passing through */}
        {[145, 185, 235, 275].map((x) => (
          <g key={x}>
            <rect x={x - 5} y="48" width="10" height="112" fill="#0f766e" rx="2" />
            <rect x={x - 9} y="44" width="18" height="8" fill="#1e293b" rx="1" />
            <rect x={x - 9} y="156" width="18" height="8" fill="#1e293b" rx="1" />
          </g>
        ))}
        <text x="210" y="30" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-bold">
          Double-Shear Splice · {n} High-Strength Bolts
        </text>
        <text x="210" y="198" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'برش دوصفحه‌ای پیچ‌های پرمقاومت و توزیع تنش اتکایی/لهیدگی' : 'High-Strength Bolted Double-Shear Splice & Plate Bearing Zone'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_welded_conn') {
    const w = num('w_weld_mm', 8);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Fillet Weld Leg and Effective Throat">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
        {/* Base plate */}
        <rect x="55" y="140" width="310" height="32" fill="#94a3b8" stroke="#334155" strokeWidth="1.8" />
        {/* Vertical stem plate */}
        <rect x="175" y="35" width="40" height="105" fill="#cbd5e1" stroke="#334155" strokeWidth="1.8" />
        {/* Left & right 45-degree fillet welds */}
        <polygon points="175,140 175,85 120,140" fill="#ea580c" fillOpacity="0.85" stroke="#9a3412" strokeWidth="1.8" />
        <polygon points="215,140 215,85 270,140" fill="#ea580c" fillOpacity="0.85" stroke="#9a3412" strokeWidth="1.8" />
        {/* Effective throat line */}
        <line x1="215" y1="140" x2="242.5" y2="112.5" stroke="#fef08a" strokeWidth="2.4" strokeDasharray="3 2" />
        <text x="275" y="102" textAnchor="start" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-bold">te = 0.707 w = {(0.707 * w).toFixed(1)} mm</text>
        <text x="115" y="128" textAnchor="end" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-bold">w = {w} mm</text>
        <text x="210" y="200" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'هندسه ساق جوش (w) و صفحه گسيختگی گلوی مؤثر ۴۵ درجه (t_e)' : '45° Fillet Weld Leg Size w & Effective Shear Throat te = 0.707 w'}
        </text>
      </svg>
    );
  }

  // steel_frame_bracing
  return (
    <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Steel Braced vs Moment Frame Systems">
      <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1418]" />
      {/* Left: CBF X/Chevron Braced Frame */}
      <line x1="45" y1="165" x2="45" y2="45" stroke="#1e293b" strokeWidth="4" />
      <line x1="175" y1="165" x2="175" y2="45" stroke="#1e293b" strokeWidth="4" />
      <line x1="45" y1="45" x2="175" y2="45" stroke="#1e293b" strokeWidth="4" />
      <line x1="45" y1="105" x2="175" y2="105" stroke="#1e293b" strokeWidth="3" />
      <line x1="45" y1="165" x2="110" y2="105" stroke="#0d9488" strokeWidth="3" />
      <line x1="175" y1="165" x2="110" y2="105" stroke="#0d9488" strokeWidth="3" />
      <line x1="45" y1="105" x2="110" y2="45" stroke="#0d9488" strokeWidth="3" />
      <line x1="175" y1="105" x2="110" y2="45" stroke="#0d9488" strokeWidth="3" />
      <text x="110" y="28" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-bold">CBF Braced Frame</text>

      {/* Right: EBF Eccentric Shear Link */}
      <line x1="235" y1="165" x2="235" y2="45" stroke="#1e293b" strokeWidth="4" />
      <line x1="365" y1="165" x2="365" y2="45" stroke="#1e293b" strokeWidth="4" />
      <line x1="235" y1="45" x2="365" y2="45" stroke="#1e293b" strokeWidth="4" />
      <line x1="235" y1="165" x2="282" y2="45" stroke="#0284c7" strokeWidth="3" />
      <line x1="365" y1="165" x2="318" y2="45" stroke="#0284c7" strokeWidth="3" />
      {/* Active ductile link */}
      <line x1="282" y1="45" x2="318" y2="45" stroke="#dc2626" strokeWidth="6" />
      <text x="300" y="28" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-bold">EBF Ductile Link (e)</text>
      <text x="210" y="200" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
        {lang === 'fa' ? 'سیستم مهاربندی هم‌محور (CBF) در برابر مهاربند برون‌محور شکل‌پذیر (EBF)' : 'Concentrically Braced (CBF) vs. Eccentrically Braced Shear Link (EBF)'}
      </text>
    </svg>
  );
};
