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
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Axes */}
        <line x1="55" y1="180" x2="385" y2="180" stroke="#647783" strokeWidth="1.8" />
        <line x1="55" y1="180" x2="55" y2="25" stroke="#647783" strokeWidth="1.8" />
        {/* Curve */}
        <path
          d="M 55 180 L 92 92 L 145 92 Q 210 52 275 48 Q 335 48 365 78"
          fill="none"
          stroke="#173B59"
          strokeWidth="3"
        />
        <line x1="55" y1="92" x2="145" y2="92" stroke="#D49A42" strokeWidth="1.4" strokeDasharray="4 3" />
        <line x1="55" y1="48" x2="275" y2="48" stroke="#B91C1C" strokeWidth="1.3" strokeDasharray="4 3" />
        <circle cx="92" cy="92" r="4.5" fill="#D49A42" />
        <circle cx="275" cy="48" r="4.5" fill="#B91C1C" />
        <circle cx="365" cy="78" r="4" fill="#647783" />
        <text x="48" y="95" textAnchor="end" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[9px] font-bold">Fy={Fy}</text>
        <text x="48" y="51" textAnchor="end" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">Fu={Fu}</text>
        <text x="118" y="84" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9px]">Yield Plateau</text>
        <text x="215" y="42" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9px]">Strain Hardening</text>
        <text x="345" y="96" textAnchor="middle" className="fill-[#D49A42] text-[9px] font-semibold">Necking</text>
        <text x="220" y="204" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? 'منحنی تنش–کرنش فولاد ساختمانی (E = 200 GPa و شکل‌پذیری بالا)' : 'Structural Steel Stress–Strain Curve (Elastic, Yield Plateau, Hardening)'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_frame_anatomy_loadpath') {
    return (
      <svg viewBox="0 0 460 245" className="w-full h-auto" role="img" aria-label="Steel Frame Anatomy and Gravity/Lateral Load Path">
        <rect x="0" y="0" width="460" height="245" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Gravity Load Arrows */}
        {[90, 145, 200, 255, 310].map((x) => (
          <g key={`gl-${x}`}>
            <line x1={x} y1="18" x2={x} y2="38" stroke="#D49A42" strokeWidth="2.2" />
            <polygon points={`${x},43 ${x - 4},35 ${x + 4},35`} fill="#D49A42" />
          </g>
        ))}
        {/* Lateral Wind/Seismic Force Arrow */}
        <line x1="16" y1="54" x2="54" y2="54" stroke="#B91C1C" strokeWidth="2.6" />
        <polygon points="60,54 50,49 50,59" fill="#B91C1C" />
        <text x="36" y="45" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[9px] font-bold">V (Wind/EQ)</text>

        {/* Roof deck / slab */}
        <rect x="65" y="46" width="270" height="9" rx="2" fill="#647783" fillOpacity="0.45" stroke="#173B59" strokeWidth="1.2" />
        {/* Floor slab */}
        <rect x="65" y="114" width="270" height="9" rx="2" fill="#647783" fillOpacity="0.45" stroke="#173B59" strokeWidth="1.2" />

        {/* Columns */}
        {[75, 200, 325].map((x) => (
          <rect key={`sc-${x}`} x={x - 5} y="55" width="10" height="135" fill="#173B59" />
        ))}
        {/* Primary Girders */}
        <rect x="80" y="55" width="240" height="7" fill="#173B59" />
        <rect x="80" y="123" width="240" height="8" fill="#173B59" />
        {/* Braces in right bay */}
        <line x1="205" y1="190" x2="262" y2="131" stroke="#D49A42" strokeWidth="3.2" />
        <line x1="320" y1="190" x2="262" y2="131" stroke="#D49A42" strokeWidth="3.2" />
        <line x1="205" y1="123" x2="262" y2="62" stroke="#D49A42" strokeWidth="3.2" />
        <line x1="320" y1="123" x2="262" y2="62" stroke="#D49A42" strokeWidth="3.2" />
        {/* Moment connection highlights in left bay */}
        <circle cx="80" cy="127" r="7" fill="#D49A42" fillOpacity="0.35" stroke="#D49A42" strokeWidth="2" />
        <circle cx="195" cy="127" r="7" fill="#D49A42" fillOpacity="0.35" stroke="#D49A42" strokeWidth="2" />

        {/* Base plates & concrete footings */}
        {[75, 200, 325].map((x) => (
          <g key={`bp-${x}`}>
            <rect x={x - 14} y="190" width="28" height="6" fill="#D49A42" stroke="#173B59" strokeWidth="1.2" />
            <rect x={x - 24} y="196" width="48" height="14" rx="2" fill="#647783" fillOpacity="0.35" stroke="#647783" strokeWidth="1.4" />
          </g>
        ))}

        {/* Right Load-Path Callout Box */}
        <rect x="348" y="40" width="102" height="168" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.35" />
        <text x="399" y="58" textAnchor="middle" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[9px] font-bold">Load Path</text>
        {[
          { y: 78, txt: '1. Deck / Purlin' },
          { y: 102, txt: '2. Joist -> Girder' },
          { y: 126, txt: '3. Joint / Brace' },
          { y: 150, txt: '4. Column (C1)' },
          { y: 174, txt: '5. Base Plate' },
          { y: 196, txt: '6. Footing -> Soil' },
        ].map((item) => (
          <text key={item.y} x="399" y={item.y} textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-semibold">
            {item.txt}
          </text>
        ))}

        <text x="137" y="146" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">Moment Bay (G1)</text>
        <text x="262" y="182" textAnchor="middle" className="fill-[#8C5D18] dark:fill-[#E1AE5F] text-[8.5px] font-bold">Braced Bay (CBF)</text>
        <text x="230" y="232" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa'
            ? 'کالبدشکافی اسکلت فولادی و مسیر انتقال بارهای ثقلی و جانبی از عرشه تا صفحه‌ستون و پی'
            : 'Steel Frame Anatomy & Gravity/Lateral Load Path from Deck to Base Plate & Footing'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_temp_charpy_curve') {
    return (
      <svg viewBox="0 0 460 230" className="w-full h-auto" role="img" aria-label="Steel Fire Reduction and Charpy V-Notch DBTT Curve">
        <rect x="0" y="0" width="460" height="230" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />

        {/* Left Panel: Elevated Temperature EN 1993-1-2 */}
        <rect x="14" y="16" width="210" height="178" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="119" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[9.5px] font-bold">Fire Softening (EN 1993-1-2)</text>
        <line x1="42" y1="165" x2="208" y2="165" stroke="#647783" strokeWidth="1.3" />
        <line x1="42" y1="165" x2="42" y2="48" stroke="#647783" strokeWidth="1.3" />
        {/* ky curve */}
        <path d="M 42 54 L 106 54 L 124 78 L 144 113 L 166 140 L 204 160" fill="none" stroke="#173B59" strokeWidth="2.6" />
        {/* kE curve */}
        <path d="M 42 54 L 58 54 L 106 88 L 124 98 L 144 131 L 204 160" fill="none" stroke="#D49A42" strokeWidth="2.2" strokeDasharray="4 2" />
        {/* 550°C vertical line */}
        <line x1="134" y1="48" x2="134" y2="165" stroke="#B91C1C" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="134" y="178" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8.5px] font-bold">550°C</text>
        <text x="72" y="48" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[8.5px] font-bold">ky,θ</text>
        <text x="88" y="106" textAnchor="middle" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[8.5px] font-bold">kE,θ</text>
        <text x="37" y="58" textAnchor="end" className="fill-[#647783] text-[8px] font-mono">1.0</text>
        <text x="37" y="112" textAnchor="end" className="fill-[#647783] text-[8px] font-mono">0.5</text>

        {/* Right Panel: Charpy V-Notch DBTT */}
        <rect x="236" y="16" width="210" height="178" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="341" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[9.5px] font-bold">Charpy V-Notch (DBTT)</text>
        <line x1="264" y1="165" x2="430" y2="165" stroke="#647783" strokeWidth="1.3" />
        <line x1="264" y1="165" x2="264" y2="48" stroke="#647783" strokeWidth="1.3" />
        {/* S-shaped transition curve */}
        <path d="M 268 156 C 305 155, 325 148, 344 108 C 362 68, 382 58, 426 56" fill="none" stroke="#173B59" strokeWidth="2.8" />
        <rect x="324" y="48" width="40" height="117" fill="#D49A42" fillOpacity="0.16" />
        <text x="295" y="145" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8.5px] font-bold">Brittle</text>
        <text x="344" y="178" textAnchor="middle" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[8.5px] font-bold">DBTT Zone</text>
        <text x="398" y="72" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[8.5px] font-bold">Ductile Shelf</text>

        <text x="230" y="216" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa'
            ? 'چپ: افت مقاومت و سختی فولاد در حریق (۵۵۰°C بحرانی) · راست: گذار شکست نرم به ترد در آزمون شارپی (DBTT)'
            : 'Left: Fire Strength/Stiffness Drop (550°C Critical) · Right: Charpy V-Notch Ductile-to-Brittle Transition'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_section_plastic_compactness') {
    return (
      <svg viewBox="0 0 460 230" className="w-full h-auto" role="img" aria-label="Steel I-Section Dimensions, Plastic Stress Block and Local Buckling Limits">
        <rect x="0" y="0" width="460" height="230" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Left: Dimensioned I-Section */}
        <rect x="14" y="16" width="136" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="82" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[9.5px] font-bold">I / H Section</text>
        <rect x="44" y="48" width="76" height="12" fill="#173B59" />
        <rect x="44" y="156" width="76" height="12" fill="#173B59" />
        <rect x="77" y="60" width="10" height="96" fill="#173B59" />
        <line x1="28" y1="108" x2="136" y2="108" stroke="#D49A42" strokeWidth="1.2" strokeDasharray="3 2" />
        <text x="82" y="44" textAnchor="middle" className="fill-[#647783] text-[8.5px] font-mono font-bold">bf</text>
        <text x="36" y="111" textAnchor="end" className="fill-[#647783] text-[8.5px] font-mono font-bold">d</text>
        <text x="124" y="57" className="fill-[#B57D2A] text-[8px] font-mono font-bold">tf</text>
        <text x="91" y="96" className="fill-[#173B59] dark:fill-sky-300 text-[8px] font-mono font-bold">tw</text>
        <text x="82" y="183" textAnchor="middle" className="fill-[#647783] text-[8px] font-mono">λf=bf/2tf · λw=h/tw</text>

        {/* Middle: Elastic vs Plastic Stress */}
        <rect x="160" y="16" width="142" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="231" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[9.5px] font-bold">My (S) → Mp (Z)</text>
        {/* Elastic triangle */}
        <line x1="196" y1="52" x2="196" y2="162" stroke="#647783" strokeWidth="1.2" />
        <polygon points="196,107 174,52 196,52" fill="#173B59" fillOpacity="0.28" stroke="#173B59" strokeWidth="1.4" />
        <polygon points="196,107 218,162 196,162" fill="#D49A42" fillOpacity="0.32" stroke="#D49A42" strokeWidth="1.4" />
        <text x="196" y="178" textAnchor="middle" className="fill-[#647783] text-[8.5px] font-bold">Elastic</text>
        {/* Plastic rectangle */}
        <line x1="266" y1="52" x2="266" y2="162" stroke="#647783" strokeWidth="1.2" />
        <rect x="244" y="52" width="22" height="55" fill="#173B59" fillOpacity="0.3" stroke="#173B59" strokeWidth="1.4" />
        <rect x="266" y="107" width="22" height="55" fill="#D49A42" fillOpacity="0.35" stroke="#D49A42" strokeWidth="1.4" />
        <text x="266" y="178" textAnchor="middle" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[8.5px] font-bold">Plastic</text>

        {/* Right: Compactness Zones */}
        <rect x="312" y="16" width="134" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="379" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[9.5px] font-bold">AISC Table B4.1b</text>
        <line x1="326" y1="158" x2="436" y2="158" stroke="#647783" strokeWidth="1.3" />
        <line x1="326" y1="158" x2="326" y2="48" stroke="#647783" strokeWidth="1.3" />
        <path d="M 326 62 L 364 62 L 402 104 Q 420 128 434 140" fill="none" stroke="#173B59" strokeWidth="2.6" />
        <line x1="364" y1="48" x2="364" y2="158" stroke="#D49A42" strokeWidth="1.3" strokeDasharray="3 2" />
        <line x1="402" y1="48" x2="402" y2="158" stroke="#B91C1C" strokeWidth="1.3" strokeDasharray="3 2" />
        <text x="345" y="56" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[8px] font-bold">Mp</text>
        <text x="364" y="172" textAnchor="middle" className="fill-[#B57D2A] text-[8.5px] font-mono font-bold">λp</text>
        <text x="402" y="172" textAnchor="middle" className="fill-rose-700 text-[8.5px] font-mono font-bold">λr</text>

        <text x="230" y="216" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa'
            ? 'هندسه مقطع، تبدیل توزیع تنش الاستیک (My) به پلاستیک (Mp) و مرزهای فشردگی (λp و λr)'
            : 'Cross-Section Geometry, Elastic-to-Plastic Stress Block (My -> Mp) & Compactness Limits (λp, λr)'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_lrfd_asd_reliability') {
    return (
      <svg viewBox="0 0 460 230" className="w-full h-auto" role="img" aria-label="Probabilistic Load vs Resistance Reliability Beta and LRFD vs ASD">
        <rect x="0" y="0" width="460" height="230" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Left: Load Q vs Resistance R PDFs */}
        <rect x="14" y="16" width="212" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="120" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[9.5px] font-bold">Reliability Index β (Q vs R)</text>
        <line x1="26" y1="164" x2="214" y2="164" stroke="#647783" strokeWidth="1.3" />
        {/* Load Q bell */}
        <path d="M 32 164 C 54 164, 62 66, 82 66 C 102 66, 110 164, 134 164" fill="#D49A42" fillOpacity="0.22" stroke="#D49A42" strokeWidth="2.2" />
        {/* Resistance R bell */}
        <path d="M 106 164 C 130 164, 140 58, 162 58 C 184 58, 192 164, 210 164" fill="#173B59" fillOpacity="0.2" stroke="#173B59" strokeWidth="2.4" />
        {/* Overlap tail highlight */}
        <path d="M 108 164 Q 120 138 132 164 Z" fill="#B91C1C" fillOpacity="0.55" />
        <text x="82" y="56" textAnchor="middle" className="fill-[#8C5D18] dark:fill-[#E1AE5F] text-[8.5px] font-bold">Load Q</text>
        <text x="162" y="50" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[8.5px] font-bold">Resistance R</text>
        <text x="120" y="180" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[8px] font-bold">Pf (R &lt; Q) · Target β ≈ 3.0</text>

        {/* Right: LRFD vs ASD */}
        <rect x="236" y="16" width="210" height="176" rx="8" className="fill-white dark:fill-[#122333]" stroke="#647783" strokeOpacity="0.25" />
        <text x="341" y="33" textAnchor="middle" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[9.5px] font-bold">LRFD vs ASD Formats</text>
        <rect x="252" y="50" width="178" height="52" rx="6" fill="#173B59" fillOpacity="0.1" stroke="#173B59" strokeWidth="1.3" />
        <text x="341" y="69" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[9.5px] font-extrabold">LRFD: Σ γi Qi ≤ φ Rn</text>
        <text x="341" y="88" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-mono">1.2D + 1.6L ≤ 0.90 Rn</text>

        <rect x="252" y="114" width="178" height="52" rx="6" fill="#D49A42" fillOpacity="0.14" stroke="#D49A42" strokeWidth="1.3" />
        <text x="341" y="133" textAnchor="middle" className="fill-[#8C5D18] dark:fill-[#E1AE5F] text-[9.5px] font-extrabold">ASD: Σ Qi ≤ Rn / Ω</text>
        <text x="341" y="152" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-mono">D + L ≤ Rn / 1.67 (Ω = 1.5/φ)</text>

        <text x="230" y="216" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa'
            ? 'چپ: توزیع آماری بار (Q) و مقاومت (R) و شاخص اطمینان β · راست: ساختار ایمنی LRFD در برابر ASD'
            : 'Left: Probabilistic Load (Q) vs Resistance (R) & Reliability Index β · Right: LRFD vs ASD Formats'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_tension_block') {
    const nBolts = num('n_bolts_sec', 2);
    const dBolt = num('d_bolt_mm', 20);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Bolted Steel Tension Member & Block Shear">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Tension plate */}
        <rect x="55" y="55" width="290" height="100" rx="4" fill="#CBD5E1" stroke="#173B59" strokeWidth="2" />
        {/* Block shear U-zone highlight */}
        <rect x="225" y="75" width="120" height="60" fill="#D49A42" fillOpacity="0.22" stroke="#D49A42" strokeWidth="2" strokeDasharray="5 3" />
        {/* Bolts */}
        {[245, 295].map((cx) =>
          [85, 125].map((cy) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="7" fill="#173B59" stroke="#0F273B" strokeWidth="1.5" />
          ))
        )}
        {/* Tension pull arrows */}
        <line x1="15" y1="105" x2="52" y2="105" stroke="#D49A42" strokeWidth="3" />
        <polygon points="12,105 22,99 22,111" fill="#D49A42" />
        <line x1="348" y1="105" x2="395" y2="105" stroke="#D49A42" strokeWidth="3" />
        <polygon points="402,105 390,99 390,111" fill="#D49A42" />
        <text x="32" y="92" textAnchor="middle" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[10px] font-bold">Tu</text>
        <text x="145" y="108" textAnchor="middle" className="fill-[#173B59] text-[10px] font-semibold">Gross Ag | {nBolts}×M{dBolt} Holes</text>
        <text x="285" y="46" textAnchor="middle" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[9px] font-bold">Block Shear Planes (Anv + Ant)</text>
        <text x="210" y="198" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? 'صفحات گسیختگی مقطع خالص و برش بلوکی در عضو کششی' : 'Net Section Rupture & Block Shear Planes in Bolted Tension Plate'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_column_buckling') {
    const KL = num('KL_m', 4.2);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="AISC Column Buckling Curve">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        <line x1="55" y1="175" x2="380" y2="175" stroke="#647783" strokeWidth="1.6" />
        <line x1="55" y1="175" x2="55" y2="28" stroke="#647783" strokeWidth="1.6" />
        {/* Euler curve (dashed) */}
        <path d="M 135 32 Q 190 115 370 162" fill="none" stroke="#94A8B6" strokeWidth="1.8" strokeDasharray="5 4" />
        {/* AISC Fcr curve */}
        <path d="M 55 46 Q 145 55 210 108 T 370 164" fill="none" stroke="#173B59" strokeWidth="3" />
        {/* Transition marker 4.71*sqrt(E/Fy) */}
        <line x1="210" y1="35" x2="210" y2="175" stroke="#D49A42" strokeWidth="1.6" strokeDasharray="4 3" />
        <circle cx="210" cy="108" r="4.5" fill="#D49A42" />
        <text x="210" y="30" textAnchor="middle" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[9px] font-bold">4.71√(E/Fy)</text>
        <text x="125" y="75" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9px] font-bold">Inelastic 0.658^(Fy/Fe)</text>
        <text x="305" y="130" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9px] font-bold">Elastic 0.877 Fe</text>
        <text x="215" y="200" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? `منحنی کمانش غیرالاستیک و الاستیک ستون (KL = ${KL.toFixed(1)} m)` : `AISC Column Buckling Curve Fcr vs. KL/r (KL = ${KL.toFixed(1)} m)`}
        </text>
      </svg>
    );
  }

  if (type === 'steel_beam_ltb') {
    const Lb = num('Lb_m', 4.0);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Lateral-Torsional Buckling Curve">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        <line x1="55" y1="175" x2="380" y2="175" stroke="#647783" strokeWidth="1.6" />
        <line x1="55" y1="175" x2="55" y2="28" stroke="#647783" strokeWidth="1.6" />
        {/* Zone 1, 2, 3 */}
        <path d="M 55 48 L 135 48 L 255 112 Q 315 142 370 158" fill="none" stroke="#173B59" strokeWidth="3" />
        <line x1="135" y1="35" x2="135" y2="175" stroke="#D49A42" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="255" y1="35" x2="255" y2="175" stroke="#647783" strokeWidth="1.4" strokeDasharray="4 3" />
        <text x="95" y="40" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[9px] font-bold">Zone 1: Mp</text>
        <text x="195" y="72" textAnchor="middle" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[9px] font-bold">Zone 2: Inelastic</text>
        <text x="315" y="122" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9px] font-bold">Zone 3: Elastic</text>
        <text x="135" y="189" textAnchor="middle" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[9px] font-bold">Lp</text>
        <text x="255" y="189" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[9px] font-bold">Lr</text>
        <text x="215" y="208" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? `مقاومت خمش در برابر طول مهارنشده جانبی Lb = ${Lb.toFixed(1)} m` : `Beam Flexural Resistance vs. Unbraced Length (Lb = ${Lb.toFixed(1)} m)`}
        </text>
      </svg>
    );
  }

  if (type === 'steel_plate_girder') {
    const hw = num('hw_mm', 1100);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Plate Girder Web Stiffeners and Composite Column">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Elevation of Plate Girder */}
        <rect x="25" y="45" width="225" height="12" fill="#173B59" />
        <rect x="25" y="155" width="225" height="12" fill="#173B59" />
        <rect x="25" y="57" width="225" height="98" fill="#CBD5E1" fillOpacity="0.6" stroke="#647783" strokeWidth="1.5" />
        {/* Vertical Stiffeners */}
        {[30, 100, 170, 240].map((x) => (
          <rect key={x} x={x} y="57" width="6" height="98" fill="#173B59" />
        ))}
        {/* Tension field diagonal */}
        <line x1="106" y1="57" x2="170" y2="155" stroke="#D49A42" strokeWidth="3.2" strokeDasharray="6 3" />
        <text x="138" y="34" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[10px] font-bold">Plate Girder (hw = {hw.toFixed(0)} mm)</text>
        {/* Composite column section on right */}
        <rect x="290" y="50" width="100" height="110" rx="6" fill="#647783" fillOpacity="0.25" stroke="#647783" strokeWidth="2" />
        {/* Embedded W-shape */}
        <path d="M 315 70 H 365 V 80 H 345 V 130 H 365 V 140 H 315 V 130 H 335 V 80 H 315 Z" fill="#173B59" />
        <text x="340" y="34" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[10px] font-bold">Composite Col</text>
        <text x="210" y="200" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? 'تیرورق با سخت‌کننده عرضی (میدان کششی) و مقطع ستون مرکب' : 'Stiffened Plate Girder Tension-Field Web & Encased Composite Column'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_bolted_conn') {
    const n = num('N_bolts_tot', 4);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="High Strength Bolted Splice Connection">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Main plate 1 & 2 */}
        <rect x="35" y="75" width="170" height="58" fill="#CBD5E1" stroke="#647783" strokeWidth="1.8" />
        <rect x="215" y="75" width="170" height="58" fill="#CBD5E1" stroke="#647783" strokeWidth="1.8" />
        {/* Splice plates top & bottom */}
        <rect x="115" y="55" width="190" height="20" fill="#647783" stroke="#173B59" strokeWidth="1.5" />
        <rect x="115" y="133" width="190" height="20" fill="#647783" stroke="#173B59" strokeWidth="1.5" />
        {/* Bolts passing through */}
        {[145, 185, 235, 275].map((x) => (
          <g key={x}>
            <rect x={x - 5} y="48" width="10" height="112" fill="#D49A42" rx="2" />
            <rect x={x - 9} y="44" width="18" height="8" fill="#173B59" rx="1" />
            <rect x={x - 9} y="156" width="18" height="8" fill="#173B59" rx="1" />
          </g>
        ))}
        <text x="210" y="30" textAnchor="middle" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[10px] font-bold">
          Double-Shear Splice · {n} High-Strength Bolts
        </text>
        <text x="210" y="198" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? 'برش دوصفحه‌ای پیچ‌های پرمقاومت و توزیع تنش اتکایی/لهیدگی' : 'High-Strength Bolted Double-Shear Splice & Plate Bearing Zone'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_welded_conn') {
    const w = num('w_weld_mm', 8);
    return (
      <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Fillet Weld Leg and Effective Throat">
        <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Base plate */}
        <rect x="55" y="140" width="310" height="32" fill="#647783" fillOpacity="0.45" stroke="#173B59" strokeWidth="1.8" />
        {/* Vertical stem plate */}
        <rect x="175" y="35" width="40" height="105" fill="#CBD5E1" stroke="#173B59" strokeWidth="1.8" />
        {/* Left & right 45-degree fillet welds */}
        <polygon points="175,140 175,85 120,140" fill="#D49A42" fillOpacity="0.9" stroke="#8C5D18" strokeWidth="1.8" />
        <polygon points="215,140 215,85 270,140" fill="#D49A42" fillOpacity="0.9" stroke="#8C5D18" strokeWidth="1.8" />
        {/* Effective throat line */}
        <line x1="215" y1="140" x2="242.5" y2="112.5" stroke="#173B59" strokeWidth="2.4" strokeDasharray="3 2" />
        <text x="275" y="102" textAnchor="start" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[10px] font-bold">te = 0.707 w = {(0.707 * w).toFixed(1)} mm</text>
        <text x="115" y="128" textAnchor="end" className="fill-[#647783] dark:fill-slate-300 text-[10px] font-bold">w = {w} mm</text>
        <text x="210" y="200" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa' ? 'هندسه ساق جوش (w) و صفحه گسيختگی گلوی مؤثر ۴۵ درجه (t_e)' : '45° Fillet Weld Leg Size w & Effective Shear Throat te = 0.707 w'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_beam_column_pm') {
    return (
      <svg viewBox="0 0 460 245" className="w-full h-auto" role="img" aria-label="AISC H1-1 Beam-Column P-M Interaction and Second-Order P-delta vs P-Delta">
        <rect x="0" y="0" width="460" height="245" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
        {/* Left Panel: Bilinear AISC H1-1a / H1-1b Interaction Envelope */}
        <text x="128" y="24" textAnchor="middle" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[10px] font-bold">
          AISC H1-1a / H1-1b Interaction
        </text>
        {/* Axes: Origin at (44, 192), X to 212 (length 168), Y to 42 (length 150) */}
        <line x1="44" y1="192" x2="218" y2="192" stroke="#647783" strokeWidth="1.6" />
        <line x1="44" y1="192" x2="44" y2="38" stroke="#647783" strokeWidth="1.6" />
        {/* Safe Envelope Polygon: (0,0)->(0,1.0)->(0.9,0.2)->(1.0,0) */}
        {/* x(m) = 44 + m*155, y(p) = 192 - p*142 */}
        <polygon
          points="44,192 44,50 183.5,163.6 199,192"
          fill="#173B59"
          fillOpacity="0.14"
          stroke="#173B59"
          strokeWidth="2.4"
        />
        {/* Transition dashed line p = 0.20 */}
        <line x1="44" y1="163.6" x2="183.5" y2="163.6" stroke="#D49A42" strokeWidth="1.4" strokeDasharray="4 3" />
        <circle cx="183.5" cy="163.6" r="4" fill="#D49A42" />
        {/* Sample operating point (m=0.55, p=0.40 -> H1-1a = 0.889) */}
        <circle cx="129" cy="135" r="4.5" fill="#D49A42" stroke="#173B59" strokeWidth="1.5" />
        <text x="129" y="126" textAnchor="middle" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[8.5px] font-bold">
          (0.55, 0.40) OK
        </text>
        <text x="38" y="53" textAnchor="end" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">1.0</text>
        <text x="38" y="166" textAnchor="end" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[8.5px] font-bold">0.2</text>
        <text x="199" y="206" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">1.0</text>
        <text x="128" y="207" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[8.5px] font-semibold">
          Mrx/Mcx + Mry/Mcy
        </text>
        <text x="18" y="118" textAnchor="middle" transform="rotate(-90 18 118)" className="fill-[#647783] dark:fill-[#94A8B6] text-[8.5px] font-semibold">
          Pr / Pc
        </text>
        <text x="115" y="96" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[8.5px] font-bold">H1-1a (Pr/Pc ≥ 0.2)</text>
        <text x="148" y="182" textAnchor="middle" className="fill-[#8C5D18] dark:fill-[#E1AE5F] text-[8px] font-bold">H1-1b</text>

        {/* Divider */}
        <line x1="238" y1="22" x2="238" y2="212" stroke="#647783" strokeOpacity="0.3" strokeDasharray="3 3" />

        {/* Right Panel: P-delta (B1) vs P-Delta (B2) */}
        <text x="348" y="24" textAnchor="middle" className="fill-[#173B59] dark:fill-[#E1AE5F] text-[10px] font-bold">
          P–δ (B1) vs. P–Δ (B2)
        </text>
        {/* P-delta braced column */}
        <line x1="286" y1="54" x2="286" y2="184" stroke="#647783" strokeWidth="1.2" strokeDasharray="3 3" />
        <path d="M 286 54 Q 308 119 286 184" fill="none" stroke="#173B59" strokeWidth="3" />
        <line x1="286" y1="119" x2="297" y2="119" stroke="#D49A42" strokeWidth="1.8" />
        <text x="307" y="122" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[8.5px] font-bold">δ</text>
        <line x1="286" y1="34" x2="286" y2="50" stroke="#B91C1C" strokeWidth="2.2" />
        <polygon points="286,54 282,47 290,47" fill="#B91C1C" />
        <text x="286" y="198" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">B1 (P–δ)</text>

        {/* P-Delta sway frame column */}
        <line x1="382" y1="54" x2="382" y2="184" stroke="#647783" strokeWidth="1.2" strokeDasharray="3 3" />
        <path d="M 412 54 C 412 104 382 134 382 184" fill="none" stroke="#173B59" strokeWidth="3" />
        <line x1="382" y1="54" x2="412" y2="54" stroke="#D49A42" strokeWidth="1.8" />
        <text x="397" y="48" textAnchor="middle" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[8.5px] font-bold">Δ</text>
        <line x1="412" y1="34" x2="412" y2="50" stroke="#B91C1C" strokeWidth="2.2" />
        <polygon points="412,54 408,47 416,47" fill="#B91C1C" />
        <text x="396" y="198" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">B2 (P–Δ)</text>

        <text x="230" y="232" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa'
            ? 'پوش اندرکنش دوجمله‌ای AISC H1-1a/b و تفکیک اثرات مرتبه دوم موضعی (B1) و جانبی طبقه (B2)'
            : 'Bilinear AISC H1-1a/b Interaction Envelope & Second-Order P–δ (B1) vs. Story Sway P–Δ (B2)'}
        </text>
      </svg>
    );
  }

  if (type === 'steel_moment_panel_zone') {
    return (
      <svg viewBox="0 0 460 240" className="w-full h-auto" role="img" aria-label="Beam to Column Moment Connection Panel Zone and M-Theta Classification">
        <rect x="0" y="0" width="460" height="240" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />

        {/* Left panel: Beam-to-column moment connection elevation */}
        <text x="128" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[10px] font-bold">
          {lang === 'fa' ? 'مسیر نیرو و چشمه اتصال (Panel Zone)' : 'Moment Joint Force Path & Panel Zone'}
        </text>

        {/* Column flanges & web */}
        <rect x="52" y="34" width="12" height="168" fill="#173B59" />
        <rect x="124" y="34" width="12" height="168" fill="#173B59" />
        <rect x="64" y="34" width="60" height="168" fill="#647783" fillOpacity="0.22" />

        {/* Panel zone highlight & doubler plate cross-hatch */}
        <rect x="64" y="84" width="60" height="72" fill="#D49A42" fillOpacity="0.22" stroke="#D49A42" strokeWidth="1.5" strokeDasharray="4 2" />
        {/* Diagonal shear compression/tension struts inside panel zone */}
        <line x1="68" y1="88" x2="120" y2="152" stroke="#173B59" strokeWidth="1.8" strokeDasharray="3 2" />
        <line x1="120" y1="88" x2="68" y2="152" stroke="#D49A42" strokeWidth="1.8" />
        <text x="94" y="123" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[9px] font-bold">Vpz</text>

        {/* Continuity plates aligned with beam flanges */}
        <rect x="64" y="82" width="60" height="8" fill="#D49A42" stroke="#173B59" strokeWidth="0.9" />
        <rect x="64" y="150" width="60" height="8" fill="#D49A42" stroke="#173B59" strokeWidth="0.9" />

        {/* Beam framing from right */}
        <rect x="136" y="82" width="102" height="10" fill="#173B59" />
        <rect x="136" y="148" width="102" height="10" fill="#173B59" />
        <rect x="136" y="92" width="102" height="56" fill="#647783" fillOpacity="0.30" />

        {/* Shear tab & 3 bolts */}
        <rect x="136" y="100" width="28" height="40" fill="#647783" fillOpacity="0.65" stroke="#173B59" strokeWidth="1" />
        <circle cx="152" cy="109" r="3" fill="#FFFFFF" stroke="#173B59" strokeWidth="1.2" />
        <circle cx="152" cy="120" r="3" fill="#FFFFFF" stroke="#173B59" strokeWidth="1.2" />
        <circle cx="152" cy="131" r="3" fill="#FFFFFF" stroke="#173B59" strokeWidth="1.2" />

        {/* CJP flange welds */}
        <polygon points="136,82 144,82 136,92" fill="#D49A42" />
        <polygon points="136,158 144,158 136,148" fill="#D49A42" />

        {/* Force couple arrows T (top) and C (bottom) */}
        <line x1="168" y1="73" x2="218" y2="73" stroke="#173B59" strokeWidth="2.2" />
        <polygon points="222,73 214,69 214,77" fill="#173B59" />
        <text x="195" y="67" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">T = M/(d−tf)</text>

        <line x1="218" y1="168" x2="168" y2="168" stroke="#D49A42" strokeWidth="2.2" />
        <polygon points="164,168 172,164 172,172" fill="#D49A42" />
        <text x="195" y="180" textAnchor="middle" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[8.5px] font-bold">C = M/(d−tf)</text>

        {/* Shear arrow Vr */}
        <line x1="226" y1="106" x2="226" y2="134" stroke="#647783" strokeWidth="2" />
        <polygon points="226,138 222,130 230,130" fill="#647783" />
        <text x="234" y="123" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-bold">Vr</text>

        {/* Callouts */}
        <text x="94" y="76" textAnchor="middle" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[8px] font-bold">
          {lang === 'fa' ? 'ورق پیوستگی' : 'Continuity Pl.'}
        </text>
        <text x="94" y="170" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8px]">
          {lang === 'fa' ? 'ورق مضاعف (در نیاز)' : 'Doubler Pl.'}
        </text>

        {/* Divider */}
        <line x1="258" y1="28" x2="258" y2="206" stroke="#647783" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 3" />

        {/* Right panel: M-Theta Moment-Rotation Classification */}
        <text x="358" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[10px] font-bold">
          {lang === 'fa' ? 'طبقه‌بندی لنگر–دوران (M–θ)' : 'Moment–Rotation (M–θ)'}
        </text>
        <line x1="282" y1="186" x2="438" y2="186" stroke="#647783" strokeWidth="1.5" />
        <line x1="282" y1="186" x2="282" y2="42" stroke="#647783" strokeWidth="1.5" />
        <text x="434" y="198" textAnchor="end" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-bold">θ (rad)</text>
        <text x="288" y="48" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-bold">M / Mp</text>

        {/* FR curve (Fully Restrained) */}
        <path d="M 282 186 L 298 68 Q 304 58 345 58 L 418 58" fill="none" stroke="#173B59" strokeWidth="2.6" />
        <text x="366" y="52" className="fill-[#173B59] dark:fill-[#93C0E0] text-[8.5px] font-bold">FR (گیردار)</text>

        {/* PR curve (Partially Restrained) */}
        <path d="M 282 186 Q 315 112 365 104 L 424 100" fill="none" stroke="#D49A42" strokeWidth="2.4" />
        <text x="372" y="95" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[8.5px] font-bold">PR (نیمه‌صلب)</text>

        {/* Simple Shear curve */}
        <path d="M 282 186 Q 325 162 424 156" fill="none" stroke="#647783" strokeWidth="2" strokeDasharray="4 3" />
        <text x="370" y="150" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-bold">Simple (مفصلی)</text>

        <text x="230" y="226" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
          {lang === 'fa'
            ? 'انتقال لنگر با زوج نیروی بال (T/C)، برش جان (Vr)، تقویت چشمه اتصال (AISC J10) و منحنی M–θ'
            : 'Flange Force Couple (T/C), Web Shear (Vr), Panel Zone Reinforcement (AISC J10) & M–θ Response'}
        </text>
      </svg>
    );
  }

  // steel_frame_bracing
  return (
    <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Steel Braced vs Moment Frame Systems">
      <rect x="0" y="0" width="420" height="220" rx="12" className="fill-[#F4F6F8] dark:fill-[#0B1722]" />
      {/* Left: CBF X/Chevron Braced Frame */}
      <line x1="45" y1="165" x2="45" y2="45" stroke="#173B59" strokeWidth="4" />
      <line x1="175" y1="165" x2="175" y2="45" stroke="#173B59" strokeWidth="4" />
      <line x1="45" y1="45" x2="175" y2="45" stroke="#173B59" strokeWidth="4" />
      <line x1="45" y1="105" x2="175" y2="105" stroke="#173B59" strokeWidth="3" />
      <line x1="45" y1="165" x2="110" y2="105" stroke="#647783" strokeWidth="3" />
      <line x1="175" y1="165" x2="110" y2="105" stroke="#647783" strokeWidth="3" />
      <line x1="45" y1="105" x2="110" y2="45" stroke="#647783" strokeWidth="3" />
      <line x1="175" y1="105" x2="110" y2="45" stroke="#647783" strokeWidth="3" />
      <text x="110" y="28" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[10px] font-bold">CBF Braced Frame</text>

      {/* Right: EBF Eccentric Shear Link */}
      <line x1="235" y1="165" x2="235" y2="45" stroke="#173B59" strokeWidth="4" />
      <line x1="365" y1="165" x2="365" y2="45" stroke="#173B59" strokeWidth="4" />
      <line x1="235" y1="45" x2="365" y2="45" stroke="#173B59" strokeWidth="4" />
      <line x1="235" y1="165" x2="282" y2="45" stroke="#647783" strokeWidth="3" />
      <line x1="365" y1="165" x2="318" y2="45" stroke="#647783" strokeWidth="3" />
      {/* Active ductile link */}
      <line x1="282" y1="45" x2="318" y2="45" stroke="#D49A42" strokeWidth="6" />
      <text x="300" y="28" textAnchor="middle" className="fill-[#B57D2A] dark:fill-[#E1AE5F] text-[10px] font-bold">EBF Ductile Link (e)</text>
      <text x="210" y="200" textAnchor="middle" className="fill-[#647783] dark:fill-[#94A8B6] text-[10px]">
        {lang === 'fa' ? 'سیستم مهاربندی هم‌محور (CBF) در برابر مهاربند برون‌محور شکل‌پذیر (EBF)' : 'Concentrically Braced (CBF) vs. Eccentrically Braced Shear Link (EBF)'}
      </text>
    </svg>
  );
};
