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
