import React from 'react';
import type { LessonDiagramType } from '../data/university_lessons_types';
import { SvgSymText } from './TextbookMath';

interface ConcreteDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const ConcreteDiagram: React.FC<ConcreteDiagramProps> = ({
  type,
  params = {},
  lang = 'fa',
}) => {
  const num = (k: string, fb: number) => {
    const v = Number(params[k]);
    return Number.isFinite(v) ? v : fb;
  };

  if (type === 'conc_mix_volumes') {
    const wc = num('wc_ratio', 0.48);
    const Ww = num('W_water_kg', 185);
    const air = num('air_pct', 2.0);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Concrete Absolute Volume Proportions">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="28" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-bold">
          1.00 m³ Absolute Volume Composition (w/c = {wc.toFixed(2)}, Water = {Ww.toFixed(0)} kg)
        </text>
        {/* Horizontal stacked volume bar */}
        <rect x="35" y="60" width="48" height="72" fill="#475569" />
        <rect x="83" y="60" width="66" height="72" fill="#0284c7" />
        <rect x="149" y="60" width="136" height="72" fill="#78716c" />
        <rect x="285" y="60" width="90" height="72" fill="#d97706" fillOpacity="0.82" />
        <rect x="375" y="60" width="12" height="72" fill="#e2e8f0" stroke="#94a3b8" />
        <text x="59" y="100" textAnchor="middle" className="fill-white text-[9px] font-bold">Cement</text>
        <text x="116" y="100" textAnchor="middle" className="fill-white text-[9px] font-bold">Water</text>
        <text x="217" y="100" textAnchor="middle" className="fill-white text-[10px] font-bold">Coarse Agg</text>
        <text x="330" y="100" textAnchor="middle" className="fill-white text-[10px] font-bold">Fine Agg</text>
        <text x="381" y="50" textAnchor="middle" className="fill-slate-500 text-[9px]">Air {air.toFixed(1)}%</text>
        <text x="210" y="162" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-semibold">
          <SvgSymText text="V_c + V_w + V_CA + V_FA + V_air = 1.000 m³" />
        </text>
        <text x="210" y="200" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'توازن حجم مطلق اجزای بتن در یک مترمکعب (روش ACI 211)' : 'ACI 211 Absolute Volume Method for 1 m³ Concrete'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_cement_kiln_hydration') {
    return (
      <svg viewBox="0 0 420 230" className="w-full h-auto" role="img" aria-label="Cement Kiln & Hydration Calorimetry Stages">
        <rect x="0" y="0" width="420" height="230" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="22" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
          {lang === 'fa' ? 'تولید کلینکر (۱۴۵۰°C) و منحنی ۵مرحله‌ای نرخ گرمای هیدراتاسیون' : 'Clinker Production (1450°C) & 5-Stage Hydration Heat Rate'}
        </text>
        {/* Top strip: Kiln process flow */}
        <rect x="20" y="34" width="76" height="28" rx="5" fill="#e2e8f0" stroke="#64748b" />
        <text x="58" y="51" textAnchor="middle" className="fill-slate-800 text-[8.5px] font-bold">CaCO₃ + Clay</text>
        <line x1="96" y1="48" x2="118" y2="48" stroke="#475569" strokeWidth="1.5" />
        <polygon points="118,45 124,48 118,51" fill="#475569" />
        <rect x="124" y="34" width="108" height="28" rx="5" fill="#ea580c" fillOpacity="0.16" stroke="#c2410c" />
        <text x="178" y="47" textAnchor="middle" className="fill-orange-800 dark:fill-orange-300 text-[8.5px] font-bold">Rotary Kiln 1450°C</text>
        <text x="178" y="57" textAnchor="middle" className="fill-orange-700 dark:fill-orange-400 text-[7.5px]">C₃S · C₂S · C₃A · C₄AF</text>
        <line x1="232" y1="48" x2="254" y2="48" stroke="#475569" strokeWidth="1.5" />
        <polygon points="254,45 260,48 254,51" fill="#475569" />
        <rect x="260" y="34" width="140" height="28" rx="5" fill="#059669" fillOpacity="0.14" stroke="#047857" />
        <text x="330" y="47" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-300 text-[8.5px] font-bold">+ 3–5% Gypsum → Mill</text>
        <text x="330" y="57" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[7.5px]">Prevents C₃A Flash Set</text>

        {/* Bottom chart: Calorimetry heat evolution curve */}
        <line x1="48" y1="188" x2="394" y2="188" stroke="#64748b" strokeWidth="1.3" />
        <line x1="48" y1="84" x2="48" y2="188" stroke="#64748b" strokeWidth="1.3" />
        <text x="20" y="138" textAnchor="middle" transform="rotate(-90 20 138)" className="fill-slate-500 text-[8px]">Heat Rate (dQ/dt)</text>
        <text x="220" y="216" textAnchor="middle" className="fill-slate-500 text-[8px]">
          {lang === 'fa' ? 'زمان از اختلاط با آب (مقیاس لگاریتمی: دقیقه ← ساعت ← روز)' : 'Time After Mixing (Log Scale: min → hr → days)'}
        </text>
        {/* Stage vertical markers */}
        <line x1="88" y1="86" x2="88" y2="188" stroke="#cbd5e1" strokeDasharray="3 3" />
        <line x1="150" y1="86" x2="150" y2="188" stroke="#cbd5e1" strokeDasharray="3 3" />
        <line x1="252" y1="86" x2="252" y2="188" stroke="#cbd5e1" strokeDasharray="3 3" />
        <line x1="334" y1="86" x2="334" y2="188" stroke="#cbd5e1" strokeDasharray="3 3" />
        {/* Curve */}
        <path
          d="M 52 102 C 62 112, 72 174, 88 176 L 146 175 C 175 170, 210 100, 248 98 C 276 98, 294 148, 334 166 C 358 176, 378 180, 392 182"
          fill="none"
          stroke="#047857"
          strokeWidth="2.6"
        />
        {/* Stage labels */}
        <text x="68" y="94" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7.5px] font-bold">I. Initial</text>
        <text x="119" y="168" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[7.5px] font-bold">II. Dormant</text>
        <text x="202" y="94" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[7.5px] font-bold">III. Acceleration</text>
        <text x="294" y="114" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7.5px] font-bold">IV. Decel.</text>
        <text x="364" y="162" textAnchor="middle" className="fill-slate-500 text-[7.5px]">V. Steady</text>
        {/* Initial & Final Set annotations */}
        <circle cx="158" cy="170" r="3.5" fill="#d97706" />
        <text x="164" y="201" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[7.5px] font-bold">Initial Set (~2–4h)</text>
        <circle cx="222" cy="116" r="3.5" fill="#dc2626" />
        <text x="278" y="201" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[7.5px] font-bold">Final Set (~5–8h)</text>
      </svg>
    );
  }

  if (type === 'conc_agg_gradation_ssd') {
    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto" role="img" aria-label="Four Aggregate Moisture States OD AD SSD Wet">
        <rect x="0" y="0" width="420" height="225" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
          {lang === 'fa' ? 'چهار حالت رطوبتی سنگ‌دانه و اثر آن بر آب اختلاط (مبنا: SSD)' : 'Four Aggregate Moisture States & Effect on Mix Water'}
        </text>
        {[
          { x: 24, label: '1. Oven-Dry (OD)', sub: 'Absorbs Full w_abs', fill: '#cbd5e1', ring: 'none', badge: '−Water', col: '#b45309' },
          { x: 120, label: '2. Air-Dry (AD)', sub: 'Absorbs (w_abs−w)', fill: '#93c5fd', ring: 'none', badge: '−Water', col: '#b45309' },
          { x: 216, label: '3. SSD (Baseline)', sub: 'Zero Water Shift', fill: '#0284c7', ring: 'none', badge: 'ΔW = 0', col: '#047857' },
          { x: 312, label: '4. Wet / Damp', sub: 'Adds Free Water', fill: '#0284c7', ring: '#0ea5e9', badge: '+Water', col: '#dc2626' },
        ].map((st, idx) => (
          <g key={idx}>
            <rect x={st.x} y="42" width="84" height="142" rx="8" className="fill-white dark:fill-[#122333]" stroke={idx === 2 ? '#059669' : '#cbd5e1'} strokeWidth={idx === 2 ? '2' : '1'} />
            {/* Aggregate rock with internal pores */}
            <circle cx={st.x + 42} cy="94" r="24" fill="#94a3b8" stroke={st.ring === 'none' ? '#475569' : st.ring} strokeWidth={st.ring === 'none' ? '1.5' : '4.5'} />
            <circle cx={st.x + 34} cy="88" r="5" fill={st.fill} />
            <circle cx={st.x + 49} cy="96" r="6" fill={st.fill} />
            <circle cx={st.x + 38} cy="103" r="4.5" fill={st.fill} />
            <text x={st.x + 42} y="140" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[8.5px] font-bold">{st.label}</text>
            <text x={st.x + 42} y="155" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[7.5px]">{st.sub}</text>
            <text x={st.x + 42} y="173" textAnchor="middle" fill={st.col} className="text-[8.5px] font-bold">{st.badge}</text>
          </g>
        ))}
        <text x="210" y="208" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[9.5px] font-semibold">
          <SvgSymText text="W_field = W_OD (1 + w_field)   ·   ΔW_w = W_field − W_SSD" />
        </text>
      </svg>
    );
  }

  if (type === 'conc_water_quality') {
    return (
      <svg viewBox="0 0 420 215" className="w-full h-auto" role="img" aria-label="Mixing Water Impurity Limits">
        <rect x="0" y="0" width="420" height="215" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="24" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
          {lang === 'fa' ? 'حدود راهنمای املاح آب اختلاط (ASTM C1602 — مقایسه بتن ساده، مسلح و پیش‌تنیده)' : 'ASTM C1602 Mixing Water Limits (Prestressed vs. RC vs. Plain)'}
        </text>
        {[
          { y: 54, label: 'Cl⁻ (Prestressed)', val: '≤ 500 ppm', w: 62, col: '#dc2626' },
          { y: 88, label: 'Cl⁻ (Reinforced RC)', val: '≤ 1,000 ppm', w: 124, col: '#d97706' },
          { y: 122, label: 'SO₄²⁻ (Sulfates)', val: '≤ 3,000 ppm', w: 196, col: '#0284c7' },
          { y: 156, label: 'Alkalis (Na₂O eq)', val: '≤ 600 ppm', w: 74, col: '#059669' },
        ].map((bar, i) => (
          <g key={i}>
            <text x="22" y={bar.y + 13} className="fill-slate-700 dark:fill-slate-200 text-[9px] font-semibold">{bar.label}</text>
            <rect x="135" y={bar.y} width="210" height="18" rx="4" fill="#e2e8f0" />
            <rect x="135" y={bar.y} width={bar.w} height="18" rx="4" fill={bar.col} fillOpacity="0.85" />
            <text x="355" y={bar.y + 13} className="fill-slate-700 dark:fill-slate-200 text-[9px] font-mono font-bold">{bar.val}</text>
          </g>
        ))}
        <text x="210" y="198" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8.5px]">
          {lang === 'fa' ? 'آب غیرشرب نیازمند آزمون مقاومت ۷روزه ≥ ۹۰٪ شاهد و کنترل گیرش است' : 'Non-potable water requires 7-day strength ≥ 90% of control & setting-time check'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_beam_flexure') {
    const b = num('b_mm', 300);
    const d = num('d_mm', 520);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="RC Beam Whitney Stress Block">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Beam cross section */}
        <rect x="38" y="34" width="84" height="145" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
        <line x1="38" y1="88" x2="122" y2="88" stroke="#0f766e" strokeWidth="1.5" strokeDasharray="4 3" />
        <circle cx="56" cy="158" r="4.5" fill="#dc2626" />
        <circle cx="80" cy="158" r="4.5" fill="#dc2626" />
        <circle cx="104" cy="158" r="4.5" fill="#dc2626" />
        <text x="80" y="25" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">b = {b.toFixed(0)} mm</text>
        <text x="80" y="173" textAnchor="middle" className="fill-rose-700 text-[9px] font-bold"><SvgSymText text={`A_s (d=${d.toFixed(0)})`} /></text>
        {/* Linear strain profile */}
        <line x1="195" y1="34" x2="195" y2="158" stroke="#64748b" strokeWidth="1.8" />
        <line x1="230" y1="34" x2="155" y2="158" stroke="#0284c7" strokeWidth="2.5" />
        <line x1="195" y1="34" x2="230" y2="34" stroke="#0284c7" strokeWidth="2" />
        <line x1="155" y1="158" x2="195" y2="158" stroke="#dc2626" strokeWidth="2" />
        <text x="234" y="37" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold"><SvgSymText text="ε_cu=0.003" /></text>
        <text x="150" y="171" textAnchor="end" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold"><SvgSymText text="ε_t" /></text>
        {/* Whitney rectangular stress block */}
        <line x1="295" y1="34" x2="295" y2="158" stroke="#64748b" strokeWidth="1.8" />
        <rect x="295" y="34" width="65" height="46" fill="#0f766e" fillOpacity="0.28" stroke="#0f766e" strokeWidth="2" />
        <line x1="360" y1="57" x2="310" y2="57" stroke="#0f766e" strokeWidth="2.5" />
        <polygon points="304,57 314,52 314,62" className="fill-teal-700" />
        <line x1="295" y1="158" x2="368" y2="158" stroke="#dc2626" strokeWidth="2.5" />
        <polygon points="374,158 364,153 364,163" className="fill-rose-600" />
        <text x="366" y="47" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-bold"><SvgSymText text="0.85 f′_c" /></text>
        <text x="366" y="61" className="fill-teal-700 dark:fill-teal-300 text-[9px] font-semibold"><SvgSymText text="C_c (a = β₁c)" /></text>
        <text x="374" y="148" textAnchor="end" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold"><SvgSymText text="T_s = A_s f_s" /></text>
        <text x="210" y="206" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'پروفیل کرنش خطی و بلوک مستطیلی تنش معادل ویتنی (ACI 318)' : 'Linear Strain Compatibility & Whitney Rectangular Stress Block'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_shear_truss') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="RC Beam Shear Crack and Stirrups">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <rect x="40" y="55" width="340" height="102" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
        {/* Top/bottom longitudinal bars */}
        <line x1="48" y1="68" x2="372" y2="68" stroke="#334155" strokeWidth="3" />
        <line x1="48" y1="144" x2="372" y2="144" stroke="#dc2626" strokeWidth="4" />
        {/* Stirrups spaced s */}
        {[85, 130, 175, 220, 265, 310].map((x) => (
          <line key={x} x1={x} y1="68" x2={x} y2="144" stroke="#0284c7" strokeWidth="2.5" />
        ))}
        {/* Diagonal 45° shear crack */}
        <path d="M 110 155 L 155 112 L 175 94 L 210 62" fill="none" stroke="#e11d48" strokeWidth="3" strokeDasharray="5 3" />
        <text x="152" y="46" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-bold">Stirrup Spacing s</text>
        <text x="275" y="112" className="fill-rose-700 text-[10px] font-bold">45° Diagonal Crack</text>
        <text x="210" y="200" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          <SvgSymText text={lang === 'fa' ? 'مقاومت برشی مرکب بتن (V_c) و خاموت‌های عرضی (V_s = A_v f_yt d / s)' : 'Combined Concrete (V_c) + Stirrup (V_s) Diagonal Tension Resistance'} />
        </text>
      </svg>
    );
  }

  if (type === 'conc_column_pm') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="RC Column P-M Interaction Diagram">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <line x1="75" y1="175" x2="365" y2="175" stroke="#64748b" strokeWidth="1.8" />
        <line x1="75" y1="175" x2="75" y2="25" stroke="#64748b" strokeWidth="1.8" />
        {/* Nominal P-M curve */}
        <path d="M 75 36 Q 210 62 290 105 Q 250 148 165 175" fill="#0f766e" fillOpacity="0.12" stroke="#0f766e" strokeWidth="3" />
        {/* Design phi P-M inner curve + cap */}
        <line x1="75" y1="74" x2="175" y2="74" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="5 3" />
        <path d="M 175 74 Q 222 92 232 108 Q 202 146 146 175" fill="none" stroke="#0284c7" strokeWidth="2.5" />
        <circle cx="290" cy="105" r="4.5" className="fill-rose-600" />
        <text x="298" y="103" className="fill-rose-700 dark:fill-rose-400 text-[10px] font-bold"><SvgSymText text="Balanced (P_b, M_b)" /></text>
        <text x="82" y="38" className="fill-teal-700 dark:fill-teal-300 text-[10px] font-bold"><SvgSymText text="P_0" /></text>
        <text x="82" y="67" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-semibold"><SvgSymText text="0.80 φP_0 Cap" /></text>
        <text x="355" y="190" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-bold">M (kN·m)</text>
        <text x="210" y="208" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'نمودار اندرکنش محوری–خمشی ستون (ناحیه فشارکنترل بالای نقطه بالانس)' : 'Column P-M Interaction Envelope (Nominal vs. Factored Design)'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_slab_two_way') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="One-Way vs Two-Way Slab Load Path">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Two-way slab */}
        <rect x="40" y="45" width="145" height="115" fill="#0f766e" fillOpacity="0.16" stroke="#0f766e" strokeWidth="2.2" />
        <line x1="40" y1="45" x2="97" y2="102" stroke="#64748b" strokeDasharray="4 3" />
        <line x1="40" y1="160" x2="97" y2="102" stroke="#64748b" strokeDasharray="4 3" />
        <line x1="185" y1="45" x2="128" y2="102" stroke="#64748b" strokeDasharray="4 3" />
        <line x1="185" y1="160" x2="128" y2="102" stroke="#64748b" strokeDasharray="4 3" />
        <line x1="97" y1="102" x2="128" y2="102" stroke="#64748b" strokeDasharray="4 3" />
        <text x="112" y="176" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[10px] font-bold"><SvgSymText text="Two-Way (l_y / l_x < 2)" /></text>
        {/* One-way slab */}
        <rect x="230" y="45" width="150" height="72" fill="#0284c7" fillOpacity="0.16" stroke="#0284c7" strokeWidth="2.2" />
        <line x1="305" y1="54" x2="305" y2="108" stroke="#0284c7" strokeWidth="2.5" />
        <text x="305" y="138" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-[10px] font-bold"><SvgSymText text="One-Way (l_y / l_x ≥ 2)" /></text>
        <text x="210" y="206" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'مسیر انتقال بار دوطرفه به ۴ تیر در برابر خمش یک‌طرفه در دهانه کوتاه' : 'Tributary Load Paths in Two-Way vs. One-Way RC Slabs'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_footing_shear') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="RC Footing One-Way and Punching Shear">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Footing pad */}
        <rect x="65" y="96" width="290" height="58" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
        {/* Column */}
        <rect x="180" y="34" width="60" height="62" fill="#64748b" stroke="#1e293b" strokeWidth="2" />
        {/* Punching d/2 cones */}
        <line x1="180" y1="96" x2="150" y2="154" stroke="#dc2626" strokeWidth="2.4" strokeDasharray="4 3" />
        <line x1="240" y1="96" x2="270" y2="154" stroke="#dc2626" strokeWidth="2.4" strokeDasharray="4 3" />
        {/* One-way shear at d */}
        <line x1="125" y1="88" x2="125" y2="162" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="3 3" />
        <text x="125" y="79" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-bold">1-Way (at d)</text>
        <text x="282" y="130" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">Punching (d/2)</text>
        <text x="210" y="176" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[10px] font-semibold"><SvgSymText text="q_u Upward Soil Bearing" /></text>
        <text x="210" y="205" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'مقاطع بحرانی برش یک‌طرفه (فاصله d) و برش پانچ (فاصله d/2 از بر ستون)' : 'Critical Shear Perimeters in Isolated RC Footings (d and d/2)'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_anchorage_lap') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Rebar Development Length and Lap Splice">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <rect x="35" y="55" width="350" height="105" rx="6" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.8" />
        {/* Lap spliced bars */}
        <line x1="50" y1="98" x2="265" y2="98" stroke="#dc2626" strokeWidth="5" />
        <line x1="155" y1="112" x2="370" y2="112" stroke="#0f766e" strokeWidth="5" />
        <line x1="155" y1="74" x2="265" y2="74" stroke="#0284c7" strokeWidth="2" />
        <text x="210" y="67" textAnchor="middle" className="fill-sky-700 text-[10px] font-bold"><SvgSymText text="Lap Splice Length (1.3 l_d)" /></text>
        <text x="210" y="142" textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold"><SvgSymText text="Bond Transfer Stress τ_b" /></text>
        <text x="210" y="198" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
          {lang === 'fa' ? 'انتقال تنش پیوستگی بتن و میلگرد در طول مهاری و وصله پوششی رده B' : 'Steel-Concrete Bond Stress Transfer & Class B Lap Splice'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_admixtures_scm') {
    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto" role="img" aria-label="PCE Steric Dispersion and Pozzolanic Secondary C-S-H">
        <rect x="0" y="0" width="420" height="225" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Left: Flocculated vs PCE Steric Hindrance */}
        <rect x="14" y="16" width="188" height="170" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        <text x="108" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
          {lang === 'fa' ? 'ممانعت فضایی فوق‌روان‌کننده (PCE)' : 'PCE Steric Hindrance Dispersion'}
        </text>
        {/* Flocculated cluster */}
        <circle cx="52" cy="82" r="14" fill="#64748b" />
        <circle cx="72" cy="96" r="13" fill="#475569" />
        <circle cx="54" cy="112" r="12" fill="#64748b" />
        <text x="62" y="140" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8.5px] font-semibold">
          {lang === 'fa' ? 'کلوخه‌شدن (آب محبوس)' : 'Flocculated (Trapped H₂O)'}
        </text>
        {/* Arrow */}
        <line x1="94" y1="96" x2="116" y2="96" stroke="#0d9488" strokeWidth="2.2" />
        <polygon points="116,92 124,96 116,100" fill="#0d9488" />
        {/* Dispersed with PCE side-chains */}
        <circle cx="152" cy="76" r="12" fill="#0f766e" />
        <circle cx="152" cy="76" r="18" fill="none" stroke="#14b8a6" strokeWidth="1.5" strokeDasharray="2 2" />
        <circle cx="174" cy="114" r="11" fill="#0f766e" />
        <circle cx="174" cy="114" r="17" fill="none" stroke="#14b8a6" strokeWidth="1.5" strokeDasharray="2 2" />
        <text x="158" y="148" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[8.5px] font-semibold">
          {lang === 'fa' ? 'پخش‌شدن + آزادسازی آب' : 'Dispersed + Free Water'}
        </text>
        <text x="108" y="172" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8px]">
          {lang === 'fa' ? 'کاهش آب ۱۲ تا ۳۰٪ بدون افت روانی' : '12–30% Water Reduction'}
        </text>

        {/* Right: Pozzolanic Reaction SCM */}
        <rect x="218" y="16" width="188" height="170" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        <text x="312" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10px] font-bold">
          {lang === 'fa' ? 'واکنش پوزولانی (SCM)' : 'Pozzolanic Pore Refinement'}
        </text>
        <rect x="234" y="50" width="66" height="32" rx="5" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />
        <text x="267" y="64" textAnchor="middle" className="fill-amber-900 text-[8.5px] font-bold">Ca(OH)₂</text>
        <text x="267" y="76" textAnchor="middle" className="fill-amber-700 text-[7.5px]">
          {lang === 'fa' ? 'ضعیف و حل‌شونده' : 'Weak Portlandite'}
        </text>
        <text x="312" y="70" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[12px] font-bold">+</text>
        <rect x="324" y="50" width="68" height="32" rx="5" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.3" />
        <text x="358" y="64" textAnchor="middle" className="fill-sky-900 text-[8.5px] font-bold">SiO₂ (SCM)</text>
        <text x="358" y="76" textAnchor="middle" className="fill-sky-700 text-[7.5px]">
          {lang === 'fa' ? 'سیلیس آمورف' : 'Amorphous Silica'}
        </text>
        {/* Down arrow */}
        <line x1="312" y1="88" x2="312" y2="110" stroke="#0f766e" strokeWidth="2.2" />
        <polygon points="308,110 312,118 316,110" fill="#0f766e" />
        <rect x="234" y="122" width="158" height="36" rx="6" fill="#ccfbf1" stroke="#0f766e" strokeWidth="1.6" />
        <text x="313" y="138" textAnchor="middle" className="fill-teal-900 text-[9.5px] font-bold">Secondary C–S–H Gel</text>
        <text x="313" y="151" textAnchor="middle" className="fill-teal-800 text-[8px]">
          {lang === 'fa' ? 'پرکردن منافذ موئینه و تقویت ITZ' : 'Dense Capillaries & Stronger ITZ'}
        </text>
        <text x="312" y="175" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8px]">
          {lang === 'fa' ? 'سرباره · خاکستر بادی · میکروسیلیس' : 'Slag · Fly Ash · Silica Fume'}
        </text>

        <text x="210" y="208" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
          {lang === 'fa'
            ? 'افزودنی‌های شیمیایی (کارایی و گیرش) + مکمل‌های سیمانی (ریزساختار و دوام)'
            : 'Chemical Admixtures (Rheology & Set) + SCMs (Microstructure & Durability)'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_mix_flowchart') {
    return (
      <svg viewBox="0 0 420 228" className="w-full h-auto" role="img" aria-label="ACI 211 Absolute Volume Mix Design Flowchart">
        <rect x="0" y="0" width="420" height="228" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* Step boxes top row */}
        <rect x="16" y="20" width="84" height="44" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
        <text x="58" y="38" textAnchor="middle" className="fill-sky-900 text-[9px] font-bold">1. f&apos;cr &amp; Exp.</text>
        <text x="58" y="52" textAnchor="middle" className="fill-sky-700 text-[8px]">{lang === 'fa' ? 'مقاومت + دوام' : 'Strength + Exp.'}</text>

        <line x1="100" y1="42" x2="116" y2="42" stroke="#64748b" strokeWidth="1.8" />
        <polygon points="116,38 122,42 116,46" fill="#64748b" />

        <rect x="122" y="20" width="86" height="44" rx="6" fill="#ccfbf1" stroke="#0f766e" strokeWidth="1.5" />
        <text x="165" y="38" textAnchor="middle" className="fill-teal-900 text-[9px] font-bold">2. Water &amp; Air</text>
        <text x="165" y="52" textAnchor="middle" className="fill-teal-800 text-[8px]">{lang === 'fa' ? 'اسلامپ و d_max' : 'Slump & d_max'}</text>

        <line x1="208" y1="42" x2="224" y2="42" stroke="#64748b" strokeWidth="1.8" />
        <polygon points="224,38 230,42 224,46" fill="#64748b" />

        <rect x="230" y="20" width="84" height="44" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
        <text x="272" y="38" textAnchor="middle" className="fill-amber-900 text-[9px] font-bold">3. min(w/cm)</text>
        <text x="272" y="52" textAnchor="middle" className="fill-amber-800 text-[8px]">{lang === 'fa' ? 'عیار کل سیمان' : 'Binder Mass'}</text>

        <line x1="314" y1="42" x2="330" y2="42" stroke="#64748b" strokeWidth="1.8" />
        <polygon points="330,38 336,42 330,46" fill="#64748b" />

        <rect x="336" y="20" width="68" height="44" rx="6" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
        <text x="370" y="38" textAnchor="middle" className="fill-slate-900 text-[9px] font-bold">4. CA &amp; FA</text>
        <text x="370" y="52" textAnchor="middle" className="fill-slate-700 text-[8px]">ΣV = 1.000 m³</text>

        {/* Down arrow from 4 to 5 */}
        <line x1="370" y1="64" x2="370" y2="86" stroke="#64748b" strokeWidth="1.8" />
        <polygon points="366,86 370,92 374,86" fill="#64748b" />

        {/* Bottom row: Moisture Correction -> Trial Batch */}
        <rect x="218" y="92" width="186" height="48" rx="7" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.5" />
        <text x="311" y="111" textAnchor="middle" className="fill-rose-900 text-[9.5px] font-bold">
          {lang === 'fa' ? '۵. تصحیح رطوبت کارگاهی (SSD → Field)' : '5. Field Moisture Adjustment (SSD → Field)'}
        </text>
        <text x="311" y="128" textAnchor="middle" className="fill-rose-700 text-[8px]">
          W_mixer = W_SSD − (M_CA − M_CA,SSD) − (M_FA − M_FA,SSD)
        </text>

        <line x1="218" y1="116" x2="196" y2="116" stroke="#dc2626" strokeWidth="2" />
        <polygon points="196,112 188,116 196,120" fill="#dc2626" />

        <rect x="16" y="92" width="172" height="48" rx="7" fill="#0f766e" />
        <text x="102" y="111" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
          {lang === 'fa' ? '۶. بچ آزمایشی الزامی (Trial Batch)' : '6. Mandatory Lab Trial Batch'}
        </text>
        <text x="102" y="128" textAnchor="middle" className="fill-teal-100 text-[8px]">
          {lang === 'fa' ? 'اسلامپ · هوا · جرم حجمی · نمونه ۲۸ روزه' : 'Slump · Air · Density · 28-day Cylinders'}
        </text>

        {/* Absolute volume bar summary */}
        <rect x="24" y="156" width="372" height="24" rx="4" className="fill-slate-200 dark:fill-slate-800" />
        <rect x="24" y="156" width="46" height="24" rx="3" fill="#475569" />
        <rect x="70" y="156" width="66" height="24" fill="#0284c7" />
        <rect x="136" y="156" width="14" height="24" fill="#cbd5e1" />
        <rect x="150" y="156" width="148" height="24" fill="#d97706" />
        <rect x="298" y="156" width="98" height="24" rx="3" fill="#0f766e" />
        <text x="47" y="172" textAnchor="middle" className="fill-white text-[8px] font-bold">Binder</text>
        <text x="103" y="172" textAnchor="middle" className="fill-white text-[8px] font-bold">Water</text>
        <text x="224" y="172" textAnchor="middle" className="fill-white text-[8px] font-bold">Coarse Agg (SSD)</text>
        <text x="347" y="172" textAnchor="middle" className="fill-white text-[8px] font-bold">Fine Agg (SSD)</text>

        <text x="210" y="206" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">
          {lang === 'fa'
            ? 'چرخه کامل طرح اختلاط حجم مطلق ACI 211.1 تا اعتبارسنجی بچ آزمایشی'
            : 'Complete ACI 211.1 Absolute-Volume Cycle from f\'cr to Trial Batch Validation'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_fresh_slump_bleed') {
    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto" role="img" aria-label="ASTM C143 Slump Forms and Fresh Concrete Bleeding">
        <rect x="0" y="0" width="420" height="225" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        {/* 1. True Slump */}
        <polygon points="34,154 50,62 86,62 102,154" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M 32 154 Q 44 96 68 96 Q 92 96 104 154 Z" fill="#0f766e" fillOpacity="0.82" />
        <line x1="68" y1="62" x2="68" y2="96" stroke="#dc2626" strokeWidth="1.8" />
        <text x="80" y="82" className="fill-rose-700 dark:fill-rose-400 text-[8px] font-bold">Slump</text>
        <text x="68" y="172" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[9px] font-bold">
          {lang === 'fa' ? 'اسلامپ حقیقی (True)' : 'True Slump (Valid)'}
        </text>

        {/* 2. Shear Slump */}
        <polygon points="154,154 170,62 206,62 222,154" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
        <polygon points="154,154 170,84 196,88 188,154" fill="#d97706" fillOpacity="0.82" />
        <polygon points="188,154 198,108 232,126 226,154" fill="#f59e0b" fillOpacity="0.85" />
        <text x="188" y="172" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[9px] font-bold">
          {lang === 'fa' ? 'برشی (Shear — نامعتبر)' : 'Shear (Retest)'}
        </text>

        {/* 3. Collapse Slump & Bleeding */}
        <polygon points="282,154 298,62 334,62 350,154" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M 262 154 Q 316 118 372 154 Z" fill="#dc2626" fillOpacity="0.72" />
        <line x1="274" y1="138" x2="358" y2="138" stroke="#0284c7" strokeWidth="2" strokeDasharray="3 2" />
        <text x="316" y="129" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[8px] font-bold">
          {lang === 'fa' ? 'آب‌انداختگی / جداشدگی' : 'Bleeding & Segregation'}
        </text>
        <text x="316" y="172" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">
          {lang === 'fa' ? 'فروریخته (Collapse)' : 'Collapse (Segregated)'}
        </text>

        {/* Base plate */}
        <line x1="20" y1="154" x2="400" y2="154" stroke="#334155" strokeWidth="2.5" />
        <text x="210" y="194" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8.8px] font-semibold">
          {lang === 'fa'
            ? 'مخروط آبرامز: ارتفاع 300mm · قطر بالا 100mm · قطر پایین 200mm (۳ لایه × ۲۵ ضربه)'
            : 'Abrams Cone: H = 300 mm · Top Ø100 mm · Base Ø200 mm (3 Layers × 25 Tamps)'}
        </text>
        <text x="210" y="210" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8.5px]">
          {lang === 'fa'
            ? 'هشدار: اسلامپ به‌تنهایی هرگز مقاومت یا دوام بتن را اثبات نمی‌کند'
            : 'Warning: Slump alone never proves concrete strength or durability'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_microstructure_itz') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Concrete Microstructure and ITZ">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="20" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.5px] font-bold">
          {lang === 'fa'
            ? 'ریزساختار بتن: مقایسه ناحیه انتقال ضعیف (ITZ) و ITZ متراکم با دوده سیلیسی'
            : 'Concrete Microstructure: Porous Normal ITZ vs. Silica-Fume Densified ITZ'}
        </text>

        {/* Left Panel: Normal Concrete Porous ITZ */}
        <rect x="16" y="34" width="188" height="148" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        {/* Coarse Aggregate */}
        <path d="M 16 112 Q 72 82 96 124 Q 104 160 66 182 L 16 182 Z" fill="#64748b" fillOpacity="0.88" stroke="#334155" strokeWidth="1.4" />
        <text x="54" y="150" textAnchor="middle" className="fill-white text-[9px] font-bold">
          {lang === 'fa' ? 'سنگ‌دانه' : 'Aggregate'}
        </text>
        {/* Porous ITZ Halo (20-50 um) */}
        <path d="M 16 86 Q 92 58 122 118 Q 128 158 92 182 L 66 182 Q 104 160 96 124 Q 72 82 16 112 Z" fill="#fef3c7" fillOpacity="0.85" stroke="#d97706" strokeWidth="1.2" strokeDasharray="3 2" />
        {/* CH hexagonal crystals & capillary pores in ITZ */}
        <polygon points="94,86 101,82 108,86 108,94 101,98 94,94" fill="#f59e0b" fillOpacity="0.8" />
        <circle cx="112" cy="118" r="5" fill="#0ea5e9" fillOpacity="0.55" />
        <circle cx="105" cy="144" r="4" fill="#0ea5e9" fillOpacity="0.55" />
        <path d="M 88 98 L 106 112 L 116 108" fill="none" stroke="#dc2626" strokeWidth="1.5" />
        {/* Bulk Paste labels */}
        <text x="156" y="64" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8.5px] font-semibold">
          {lang === 'fa' ? 'خمیر اصلی' : 'Bulk Paste'}
        </text>
        <text x="156" y="76" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[7.5px]">
          C–S–H + CH
        </text>
        <text x="154" y="138" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[8px] font-bold">
          ITZ (20–50 µm)
        </text>
        <text x="154" y="150" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[7.5px]">
          {lang === 'fa' ? 'تخلخل بالا + ریزترک' : 'High w/c · Microcracks'}
        </text>
        <text x="110" y="198" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[8.5px] font-bold">
          {lang === 'fa' ? 'بتن معمولی (w/c ≈ 0.55 — حلقه ضعیف)' : 'Normal Concrete (w/c ≈ 0.55 — Weak Link)'}
        </text>

        {/* Right Panel: Densified ITZ with Silica Fume */}
        <rect x="216" y="34" width="188" height="148" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
        <path d="M 216 112 Q 272 82 296 124 Q 304 160 266 182 L 216 182 Z" fill="#475569" fillOpacity="0.92" stroke="#1e293b" strokeWidth="1.4" />
        <text x="254" y="150" textAnchor="middle" className="fill-white text-[9px] font-bold">
          {lang === 'fa' ? 'سنگ‌دانه' : 'Aggregate'}
        </text>
        {/* Thin Dense ITZ */}
        <path d="M 216 102 Q 280 72 306 120 Q 312 160 278 182 L 266 182 Q 304 160 296 124 Q 272 82 216 112 Z" fill="#ccfbf1" fillOpacity="0.88" stroke="#0d9488" strokeWidth="1.2" />
        {/* Secondary C-S-H dots */}
        <circle cx="284" cy="96" r="2.2" fill="#0f766e" />
        <circle cx="300" cy="118" r="2.2" fill="#0f766e" />
        <circle cx="294" cy="146" r="2.2" fill="#0f766e" />
        <circle cx="330" cy="106" r="2.4" fill="#0d9488" />
        <circle cx="354" cy="126" r="2.4" fill="#0d9488" />
        <text x="352" y="64" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[8.5px] font-semibold">
          {lang === 'fa' ? 'خمیر متراکم C–S–H' : 'Dense C–S–H Matrix'}
        </text>
        <text x="352" y="77" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[7.5px]">
          {lang === 'fa' ? 'پرکننده + پوزولانی' : 'Filler + Pozzolanic'}
        </text>
        <text x="352" y="148" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[7.8px] font-bold">
          {lang === 'fa' ? 'ITZ نازک و کم‌نفوذ' : 'Thin Low-Porosity ITZ'}
        </text>
        <text x="310" y="198" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[8.5px] font-bold">
          {lang === 'fa' ? 'بتن توانمند (w/cm ≤ 0.35 + میکروسیلیس)' : 'HPC (w/cm ≤ 0.35 + Silica Fume)'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_hardened_stress_strain') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Concrete Stress-Strain Curves and Cube vs Cylinder">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.2px] font-bold">
          {lang === 'fa'
            ? 'منحنی تنش–کرنش بتن: مقایسه معمولی، پرمقاومت ترد و محصورشده'
            : 'Concrete Stress–Strain Curves: Normal vs. Brittle HSC vs. Confined'}
        </text>

        {/* Axes */}
        <line x1="52" y1="172" x2="274" y2="172" stroke="#475569" strokeWidth="1.6" />
        <line x1="52" y1="172" x2="52" y2="34" stroke="#475569" strokeWidth="1.6" />
        <text x="46" y="42" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-bold">σ (MPa)</text>
        <text x="272" y="186" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-bold">ε (Strain)</text>

        {/* 1. Normal Strength 30 MPa */}
        <path d="M 52 172 Q 86 112 114 112 Q 140 112 178 158" fill="none" stroke="#0284c7" strokeWidth="2.4" />
        <text x="150" y="152" className="fill-sky-700 dark:fill-sky-300 text-[7.8px] font-bold">
          {lang === 'fa' ? 'معمولی (30 MPa)' : 'NSC (30 MPa)'}
        </text>

        {/* 2. High Strength 70 MPa (steep linear rise, sharp brittle drop) */}
        <path d="M 52 172 L 106 54 Q 116 44 126 56 L 146 164" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeDasharray="5 2.5" />
        <text x="128" y="46" className="fill-rose-700 dark:fill-rose-400 text-[7.8px] font-bold">
          {lang === 'fa' ? 'پرمقاومت ترد (70 MPa)' : 'Brittle HSC (70 MPa)'}
        </text>

        {/* 3. Confined Concrete (Mander) */}
        <path d="M 52 172 Q 94 94 148 84 Q 204 80 264 112" fill="none" stroke="#0d9488" strokeWidth="2.5" />
        <text x="210" y="84" className="fill-teal-700 dark:fill-teal-300 text-[7.8px] font-bold">
          {lang === 'fa' ? 'محصورشده با خاموت' : 'Confined (Ductile)'}
        </text>

        {/* Secant Ec line */}
        <line x1="52" y1="172" x2="90" y2="112" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 2" />
        <text x="64" y="132" className="fill-slate-600 dark:fill-slate-300 text-[7.5px] font-semibold">Ec</text>

        {/* Right Inset: Platen Friction Cube vs Cylinder */}
        <rect x="292" y="38" width="114" height="136" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.1" />
        <text x="349" y="53" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8px] font-bold">
          {lang === 'fa' ? 'مکعب در برابر استوانه' : 'Cube vs. Cylinder'}
        </text>
        {/* Cube */}
        <rect x="305" y="76" width="32" height="32" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
        <polygon points="305,76 337,76 321,92" fill="#f59e0b" fillOpacity="0.45" />
        <polygon points="305,108 337,108 321,92" fill="#f59e0b" fillOpacity="0.45" />
        <text x="321" y="122" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[7.5px] font-bold">L/D = 1</text>
        {/* Cylinder */}
        <rect x="358" y="62" width="28" height="56" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
        <polygon points="358,62 386,62 372,78" fill="#f59e0b" fillOpacity="0.4" />
        <polygon points="358,118 386,118 372,102" fill="#f59e0b" fillOpacity="0.4" />
        <text x="372" y="130" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[7.5px] font-bold">L/D = 2</text>
        <text x="349" y="150" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[7.4px]">
          {lang === 'fa' ? 'محدودیت فک در مکعب' : 'Platen restraint'}
        </text>
        <text x="349" y="162" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[7.6px] font-bold">
          f_cyl ≈ 0.80–0.86 f_cube
        </text>

        <text x="210" y="206" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[8.5px]">
          {lang === 'fa'
            ? 'ε₀ ≈ 0.0020–0.0026 (اوج تنش) · Ec ≈ 4700√f\'c (وزن معمولی) · شکل‌پذیری نیازمند محصورشدگی است'
            : 'ε₀ ≈ 0.0020–0.0026 · Ec ≈ 4700√f\'c (normal-weight) · Transverse confinement unlocks post-peak ductility'}
        </text>
      </svg>
    );
  }

  if (type === 'conc_lab_compression_ndt') {
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Concrete Laboratory Destructive and NDT Hierarchy">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
        <text x="210" y="19" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[10.2px] font-bold">
          {lang === 'fa'
            ? 'سلسله‌مراتب آزمایشگاه بتن: مخرب استاندارد، مغزه‌گیری و غیرمخرب (NDT)'
            : 'Concrete Lab Reliability Hierarchy: Standard Cylinders, Cores & NDT'}
        </text>

        {/* Box 1: ASTM C39 Compression Press */}
        <rect x="16" y="34" width="122" height="142" rx="8" className="fill-white dark:fill-slate-900 stroke-emerald-500/70" strokeWidth="1.4" />
        <text x="77" y="50" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[8.5px] font-bold">
          {lang === 'fa' ? '۱. جک فشاری C39' : '1. ASTM C39 Press'}
        </text>
        {/* Top & Bottom platens */}
        <rect x="52" y="60" width="50" height="8" fill="#334155" />
        <rect x="52" y="124" width="50" height="8" fill="#334155" />
        {/* Cylinder with Type 1 cones */}
        <rect x="61" y="68" width="32" height="56" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
        <polygon points="61,68 93,68 77,94" fill="#10b981" fillOpacity="0.45" />
        <polygon points="61,124 93,124 77,98" fill="#10b981" fillOpacity="0.45" />
        <text x="77" y="146" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[7.8px] font-semibold">
          {lang === 'fa' ? 'الگوی نوع ۱ (معتبر)' : 'Type 1 Cone (Valid)'}
        </text>
        <text x="77" y="160" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[7.5px]">
          {lang === 'fa' ? 'مرجع پذیرش بچ' : 'Batch Acceptance Ref'}
        </text>

        {/* Box 2: Core Drilling ASTM C42 */}
        <rect x="149" y="34" width="122" height="142" rx="8" className="fill-white dark:fill-slate-900 stroke-sky-500/70" strokeWidth="1.4" />
        <text x="210" y="50" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[8.5px] font-bold">
          {lang === 'fa' ? '۲. مغزه‌گیری C42' : '2. ASTM C42 Cores'}
        </text>
        <rect x="174" y="66" width="72" height="52" rx="4" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" />
        <rect x="196" y="72" width="28" height="40" fill="#0284c7" fillOpacity="0.35" stroke="#0369a1" strokeWidth="1.4" strokeDasharray="3 2" />
        <text x="210" y="96" textAnchor="middle" className="fill-sky-900 dark:fill-sky-200 text-[8px] font-bold">L/D</text>
        <text x="210" y="136" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[7.8px] font-semibold">
          {lang === 'fa' ? 'ارزیابی بتن درجا' : 'In-Place Strength'}
        </text>
        <text x="210" y="150" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[7.5px]">
          Mean ≥ 0.85 f&apos;c
        </text>
        <text x="210" y="163" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[7.5px]">
          Min ≥ 0.75 f&apos;c
        </text>

        {/* Box 3: NDT (Schmidt C805 & UPV C597) */}
        <rect x="282" y="34" width="122" height="142" rx="8" className="fill-white dark:fill-slate-900 stroke-amber-500/70" strokeWidth="1.4" />
        <text x="343" y="50" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[8.5px] font-bold">
          {lang === 'fa' ? '۳. غیرمخرب (NDT)' : '3. NDT (C805 / C597)'}
        </text>
        {/* UPV Transducers & wave */}
        <rect x="300" y="76" width="12" height="24" fill="#d97706" rx="2" />
        <rect x="374" y="76" width="12" height="24" fill="#d97706" rx="2" />
        <path d="M 314 88 Q 326 76 338 88 T 362 88 T 372 88" fill="none" stroke="#f59e0b" strokeWidth="2" />
        <text x="343" y="116" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[7.8px] font-semibold">
          UPV (km/s) · Rebound R
        </text>
        <text x="343" y="138" textAnchor="middle" className="fill-amber-800 dark:fill-amber-300 text-[7.6px] font-bold">
          {lang === 'fa' ? 'تخمین و یکنواختی' : 'Uniformity & Estimate'}
        </text>
        <text x="343" y="154" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[7.4px] font-bold">
          {lang === 'fa' ? 'جایگزین مغزه نیست!' : 'Not Standalone Code Proof'}
        </text>

        <text x="210" y="200" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.6px] font-semibold">
          {lang === 'fa'
            ? 'ایمنی آزمایشگاه: بستن حفاظ جک فشاری، عینک ایمنی و دستکش در برابر شکست انفجاری الزامی است'
            : 'Lab Safety: Closed press shield, safety goggles & gloves are mandatory against explosive concrete failure'}
        </text>
      </svg>
    );
  }

  // conc_prestress_tendon
  return (
    <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Prestressed Concrete Tendon Drape">
      <rect x="0" y="0" width="420" height="220" rx="12" className="fill-slate-50 dark:fill-[#0B1722]" />
      <rect x="45" y="58" width="330" height="92" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
      <line x1="45" y1="104" x2="375" y2="104" stroke="#94a3b8" strokeDasharray="4 3" />
      {/* Parabolic tendon */}
      <path d="M 45 104 Q 210 154 375 104" fill="none" stroke="#0f766e" strokeWidth="3.5" />
      <line x1="210" y1="104" x2="210" y2="129" stroke="#dc2626" strokeWidth="2" />
      <text x="220" y="122" className="fill-rose-700 text-[10px] font-bold"><SvgSymText text="e_p" /></text>
      <text x="32" y="108" textAnchor="end" className="fill-teal-700 text-[10px] font-bold"><SvgSymText text="P_i" /></text>
      <text x="388" y="108" textAnchor="start" className="fill-teal-700 text-[10px] font-bold"><SvgSymText text="P_i" /></text>
      <text x="210" y="45" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
        σ = −P/A ± P·e·y/I ± M·y/I
      </text>
      <text x="210" y="196" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">
        {lang === 'fa' ? 'پروفیل سهموی کابل پیش‌تنیدگی و پیش‌فشردگی تار کششی تیر' : 'Parabolic Prestressing Tendon Drape Balancing Gravity Tension'}
      </text>
    </svg>
  );
};
