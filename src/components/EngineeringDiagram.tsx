import React, { useId } from 'react';
import { DiagramType } from '../data/module_specs';
import type { LangMode } from './ChapterSandbox';
import { SvgSymText } from './TextbookMath';

interface EngineeringDiagramProps {
  diagram: DiagramType;
  params?: Record<string, number>;
  animPhase?: number; // 0..1 continuous loop
  mode?: 'thumb' | 'stage' | 'hero';
  langMode?: LangMode;
}

const DEFAULT_PARAMS: Record<string, number> = {
  P: 55,
  b: 60,
  t: 12,
  d: 18,
  A: 500,
  theta: 30,
  dx: 0.9,
  h: 220,
  delta: 2.0,
  L: 3.0,
  sigma: 140,
  E: 200,
  nu: 0.3,
  sigmaY: 250,
  FS: 1.8,
  dT: 55,
  T: 800,
  c: 25,
  T1: 300,
  ratio: 2.5,
  d2: 50,
  a: 2,
  M: 25,
  V: 60,
  Q: 300,
  I: 80,
  Fn: 8,
  EI: 10,
  w: 16,
  sx: 80,
  sy: -20,
  txy: 40,
  ex: 400,
  ey: -100,
  gxy: 300,
  p: 2.2,
  r: 400,
  Ix: 60,
  Iy: 20,
  Ixy: 15,
  bf: 120,
  tf: 20,
  hw: 120,
};

export const EngineeringDiagram: React.FC<EngineeringDiagramProps> = ({
  diagram,
  params = {},
  animPhase = 0.55,
  mode = 'stage',
  langMode = 'bi',
}) => {
  const uid = useId().replace(/:/g, '');
  const p = { ...DEFAULT_PARAMS, ...params };
  const isThumb = mode === 'thumb';
  const showLabels = !isThumb;
  const phase = Math.max(0, Math.min(1, animPhase));
  const wave = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2);

  // Common Arrow Marker IDs unique per SVG instance
  const arrowTeal = `arr-teal-${uid}`;
  const arrowAmber = `arr-amber-${uid}`;
  const arrowRose = `arr-rose-${uid}`;
  const hatchId = `hatch-${uid}`;
  const gridId = `grid-${uid}`;

  const renderContent = () => {
    switch (diagram) {
      case 'pin_clevis':
      case 'double_shear': {
        const isDouble = diagram === 'double_shear';
        const dScale = Math.max(10, Math.min(24, (p.d || 16) * 0.9));
        const pull = phase * 10;
        const shearForce = (p.P || 45) / (isDouble ? 2 : 1);
        return (
          <g>
            {/* Left wall support */}
            <rect x="34" y="62" width="14" height="96" fill={`url(#${hatchId})`} className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.5" />
            <line x1="48" y1="54" x2="48" y2="166" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="2.5" />

            {/* Clevis Fork (Top & Bottom if double shear, else Single lap plate) */}
            {isDouble ? (
              <>
                <path d="M 48,74 L 160,74 A 10,10 0 0 1 170,84 L 170,92 L 48,92 Z" className="fill-slate-300/80 dark:fill-slate-700/80 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
                <path d="M 48,128 L 170,128 L 170,136 A 10,10 0 0 1 160,146 L 48,146 Z" className="fill-slate-300/80 dark:fill-slate-700/80 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
              </>
            ) : (
              <rect x="48" y="82" width="122" height="28" rx="4" className="fill-slate-300/80 dark:fill-slate-700/80 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
            )}

            {/* Moving Tension Bar */}
            <g transform={`translate(${pull}, 0)`}>
              <rect
                x="118"
                y={isDouble ? 93 : 111}
                width="168"
                height={isDouble ? 34 : 28}
                rx="4"
                className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400"
                strokeWidth="2"
              />
              {/* Pin Circle */}
              <circle
                cx="148"
                cy={isDouble ? 110 : 110}
                r={dScale * 0.52}
                className="fill-amber-400/90 dark:fill-amber-500/85 stroke-amber-700 dark:stroke-amber-200"
                strokeWidth="2"
              />
              {/* Force Vector P */}
              <line x1="286" y1={isDouble ? 110 : 125} x2="346" y2={isDouble ? 110 : 125} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />
              {showLabels && (
                <text x="320" y={isDouble ? 96 : 112} textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
                  P = {p.P} kN
                </text>
              )}
            </g>

            {/* Shear Planes */}
            <line x1="148" y1="68" x2="148" y2="152" strokeDasharray="4 3" className="stroke-rose-500" strokeWidth="1.8" />
            {showLabels && (
              <>
                <text x="200" y="34" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold">
                  {isDouble
                    ? langMode === 'en'
                      ? `Double Shear (2 Planes): V = ${shearForce.toFixed(1)} kN each`
                      : `برش مضاعف (۲ صفحه): V = ${shearForce.toFixed(1)} kN`
                    : langMode === 'en'
                    ? `Single Shear Pin (d = ${p.d} mm, t = ${p.t} mm)`
                    : `اتصال تک‌برشی (d = ${p.d} mm, t = ${p.t} mm)`}
                </text>
                <text x="148" y="176" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`τ_pin = ${((p.P * 1000) / ((isDouble ? 2 : 1) * ((Math.PI * p.d * p.d) / 4))).toFixed(1)} MPa`} />
                </text>
              </>
            )}
          </g>
        );
      }

      case 'punch_shear': {
        const drop = phase * 18;
        const dW = Math.max(36, Math.min(82, (p.d || 20) * 2.4));
        const tH = Math.max(16, Math.min(34, (p.t || 8) * 2.4));
        const cx = 190;
        const cy = 122;
        return (
          <g>
            {/* Die Support */}
            <rect x="64" y={cy + tH} width="84" height="36" className="fill-slate-300 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.6" />
            <rect x={cx + dW / 2 + 6} y={cy + tH} width="84" height="36" className="fill-slate-300 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.6" />
            {/* Metal Plate */}
            <rect x="64" y={cy} width={cx - dW / 2 - 64} height={tH} className="fill-teal-600/25 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
            <rect x={cx + dW / 2} y={cy} width={252 - dW / 2} height={tH} className="fill-teal-600/25 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
            {/* Sheared Slug */}
            <rect x={cx - dW / 2} y={cy + drop * 0.45} width={dW} height={tH} className="fill-amber-500/30 stroke-rose-500" strokeWidth="1.6" strokeDasharray="3 2" />
            {/* Punch Cylinder moving down */}
            <g transform={`translate(0, ${drop})`}>
              <rect x={cx - dW / 2} y="48" width={dW} height={cy - 48} className="fill-slate-700 dark:fill-slate-300 stroke-slate-900 dark:stroke-white" strokeWidth="1.6" />
              <line x1={cx} y1="16" x2={cx} y2="44" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3.5" markerEnd={`url(#${arrowAmber})`} />
              {showLabels && (
                <text x={cx + 12} y="32" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
                  P = {p.P} kN
                </text>
              )}
            </g>
            {showLabels && (
              <text x="190" y="198" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText text={`A_v = π·d·t = ${(Math.PI * p.d * p.t).toFixed(0)} mm²  ·  τ = ${((p.P * 1000) / (Math.PI * p.d * p.t)).toFixed(1)} MPa`} />
              </text>
            )}
          </g>
        );
      }

      case 'inclined_plane': {
        const thetaDeg = p.theta || 30;
        const rad = (thetaDeg * Math.PI) / 180;
        const s0 = (p.P * 1000) / (p.A || 500);
        const sTheta = s0 * Math.cos(rad) ** 2;
        const tTheta = s0 * Math.sin(rad) * Math.cos(rad);
        const cx = 190;
        const cy = 112;
        const dx = Math.tan(rad) * 34;
        return (
          <g>
            {/* Left half */}
            <polygon
              points={`62,78 ${cx + dx},78 ${cx - dx},146 62,146`}
              className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400"
              strokeWidth="2"
            />
            {/* Right half sliding slightly along cut */}
            <polygon
              points={`${cx + dx + 6},78 318,78 318,146 ${cx - dx + 6},146`}
              transform={`translate(${phase * 6}, 0)`}
              className="fill-slate-300/50 dark:fill-slate-700/50 stroke-slate-500 dark:stroke-slate-400"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            {/* Inclined cut highlight */}
            <line x1={cx + dx} y1="78" x2={cx - dx} y2="146" className="stroke-rose-500" strokeWidth="2.6" />
            {/* Axial forces */}
            <line x1="62" y1="112" x2="22" y2="112" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />
            <line x1="322" y1="112" x2="362" y2="112" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />
            {/* Normal and Shear stress arrows on inclined plane */}
            <line
              x1={cx}
              y1={cy}
              x2={cx + 34 * Math.cos(rad)}
              y2={cy - 34 * Math.sin(rad)}
              className="stroke-teal-600 dark:stroke-teal-300"
              strokeWidth="2.4"
              markerEnd={`url(#${arrowTeal})`}
            />
            <line
              x1={cx}
              y1={cy}
              x2={cx + 26 * Math.sin(rad)}
              y2={cy + 26 * Math.cos(rad)}
              className="stroke-rose-500"
              strokeWidth="2.4"
              markerEnd={`url(#${arrowRose})`}
            />
            {showLabels && (
              <>
                <text x="190" y="34" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[12px] font-bold">
                  <SvgSymText text={`θ = ${thetaDeg}° · σ_θ = ${sTheta.toFixed(1)} MPa · |τ_θ| = ${tTheta.toFixed(1)} MPa`} />
                </text>
                <text x="42" y="98" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                  P = {p.P} kN
                </text>
              </>
            )}
          </g>
        );
      }

      case 'shear_strain_plate': {
        const skew = 14 + phase * 18;
        return (
          <g>
            {/* Dashed undeformed rectangle */}
            <rect x="110" y="56" width="160" height="106" fill="none" strokeDasharray="5 3" className="stroke-slate-400" strokeWidth="1.5" />
            {/* Deformed parallelogram */}
            <polygon
              points={`${110 + skew},56 ${270 + skew},56 270,162 110,162`}
              className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400"
              strokeWidth="2.2"
            />
            {/* Fixed Base */}
            <line x1="90" y1="162" x2="290" y2="162" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="3" />
            {/* Displacement vector */}
            <line x1="110" y1="42" x2={110 + skew} y2="42" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.5" markerEnd={`url(#${arrowAmber})`} />
            {showLabels && (
              <>
                <text x="190" y="30" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                  Δx = {p.dx} mm  ·  γ = {((p.dx / p.h) * 1000).toFixed(2)} mrad
                </text>
                <text x="95" y="114" textAnchor="end" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[11px]">
                  h = {p.h}
                </text>
              </>
            )}
          </g>
        );
      }

      case 'tension_test':
      case 'hooke_poisson': {
        const prog = phase;
        const pts = '64,166 112,72 130,80 184,56 252,44 300,66';
        const curX = 64 + prog * 210;
        const curY = prog < 0.25 ? 166 - (prog / 0.25) * 94 : prog < 0.7 ? 72 - ((prog - 0.25) / 0.45) * 28 : 44 + ((prog - 0.7) / 0.3) * 22;
        return (
          <g>
            {/* Axes */}
            <line x1="64" y1="166" x2="328" y2="166" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="2" />
            <line x1="64" y1="166" x2="64" y2="30" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="2" />
            {/* Elastic shaded triangle */}
            <polygon points="64,166 112,72 112,166" className="fill-teal-500/15" />
            {/* Stress-strain curve */}
            <polyline points={pts} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {/* Animated tracer */}
            <circle cx={curX} cy={curY} r="5.5" className="fill-amber-500 stroke-white dark:stroke-slate-900" strokeWidth="2" />
            {showLabels && (
              <>
                <text x="58" y="34" textAnchor="end" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-bold">
                  σ
                </text>
                <text x="330" y="182" textAnchor="end" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-bold">
                  ε
                </text>
                <text x="200" y="196" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                  E = {p.E} GPa · ν = {p.nu} · G = {(p.E / (2 * (1 + p.nu))).toFixed(1)} GPa
                </text>
              </>
            )}
          </g>
        );
      }

      case 'thermal_axial': {
        const expand = phase * 22;
        return (
          <g>
            {/* Left wall */}
            <rect x="44" y="64" width="14" height="90" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            {/* Right gap wall */}
            <rect x="318" y="64" width="14" height="90" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            {/* Bar warming from teal to amber */}
            <rect
              x="58"
              y="88"
              width={236 + expand}
              height="42"
              rx="3"
              fill={phase > 0.5 ? 'rgba(217, 119, 6, 0.28)' : 'rgba(13, 148, 136, 0.25)'}
              className="stroke-amber-600 dark:stroke-amber-400"
              strokeWidth="2.2"
            />
            {showLabels && (
              <>
                <text x="188" y="62" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
                  <SvgSymText text={`ΔT = +${p.dT} °C  ·  δ_T = ${(12e-6 * p.dT * p.L * 1000).toFixed(2)} mm`} />
                </text>
                <text x="188" y="156" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`|σ_constrained| = ${(p.E * 1000 * 12e-6 * p.dT).toFixed(1)} MPa`} />
                </text>
              </>
            )}
          </g>
        );
      }

      case 'torsion_shaft':
      case 'gear_train':
      case 'coaxial_torsion': {
        const isGear = diagram === 'gear_train';
        const rot = phase * 360;
        if (isGear) {
          return (
            <g>
              {/* Small Gear 1 */}
              <g transform={`translate(132, 110) rotate(${rot})`}>
                <circle r="34" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" strokeDasharray="8 5" />
                <circle r="10" className="fill-slate-700 dark:fill-slate-300" />
                <line x1="-26" y1="0" x2="26" y2="0" className="stroke-teal-700 dark:stroke-teal-300" strokeWidth="2" />
              </g>
              {/* Large Gear 2 */}
              <g transform={`translate(226, 110) rotate(${-rot / (p.ratio || 2)})`}>
                <circle r="58" className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.5" strokeDasharray="10 6" />
                <circle r="14" className="fill-slate-700 dark:fill-slate-300" />
                <line x1="-46" y1="0" x2="46" y2="0" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
              </g>
              {showLabels && (
                <text x="190" y="196" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-semibold">
                  T₁ = {p.T1} N·m  ·  Ratio = {p.ratio}  ⇒  T₂ = {(p.T1 * p.ratio).toFixed(0)} N·m
                </text>
              )}
            </g>
          );
        }
        return (
          <g>
            {/* Wall */}
            <rect x="46" y="60" width="14" height="100" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            {/* Shaft Cylinder */}
            <rect x="60" y="84" width="210" height="52" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            {/* Twisting Helix Line */}
            <line x1="60" y1="110" x2="270" y2={110 - phase * 18} className="stroke-amber-500" strokeWidth="2.5" strokeDasharray="5 3" />
            {/* End Cross-section circle */}
            <ellipse cx="270" cy="110" rx="14" ry="26" className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.2" />
            {/* Torque Arc */}
            <path d="M 288,78 A 34,34 0 0 1 288,142" fill="none" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrowRose})`} />
            {showLabels && (
              <>
                <text x="165" y="64" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
                  T = {p.T} N·m · c = {p.c} mm
                </text>
                <text x="165" y="168" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText text={`τ_max = ${((2 * p.T * 1000) / (Math.PI * p.c ** 3)).toFixed(1)} MPa`} />
                </text>
              </>
            )}
          </g>
        );
      }

      case 'beam_diagrams':
      case 'beam_deflection':
      case 'indeterminate_beam': {
        const L = p.L || 6;
        const a = Math.min(p.a || 2, L - 0.5);
        const xLoad = 56 + (a / L) * 268;
        const sag = 8 + phase * 22;
        const isDefl = diagram === 'beam_deflection' || diagram === 'indeterminate_beam';
        return (
          <g>
            {/* Simply supported or Propped Cantilever beam */}
            <line x1="56" y1="68" x2="324" y2="68" className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="4" strokeLinecap="round" />
            {/* Left Support */}
            {diagram === 'indeterminate_beam' ? (
              <rect x="44" y="42" width="12" height="54" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            ) : (
              <polygon points="56,70 46,88 66,88" className="fill-teal-700/80 dark:fill-teal-400/80" />
            )}
            {/* Right Roller */}
            <circle cx="324" cy="78" r="7" className="fill-teal-700/80 dark:fill-teal-400/80" />
            {/* Point Load Arrow */}
            <line x1={xLoad} y1="22" x2={xLoad} y2="60" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />

            {isDefl ? (
              <>
                {/* Elastic deflection curve */}
                <path
                  d={`M 56,68 Q ${(56 + 324) / 2},${68 + sag * 2.2} 324,68`}
                  fill="none"
                  className="stroke-teal-600 dark:stroke-teal-400"
                  strokeWidth="2.8"
                />
                <line x1="190" y1="68" x2="190" y2={68 + sag * 1.1} strokeDasharray="3 2" className="stroke-rose-500" strokeWidth="2" />
                {showLabels && (
                  <text x="190" y="168" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                    <SvgSymText
                      text={
                        diagram === 'indeterminate_beam'
                          ? `R_B = ${(0.375 * (p.w || 16) * L).toFixed(1)} kN  ·  M_A = ${(((p.w || 16) * L * L) / 8).toFixed(1)} kN·m`
                          : `δ_max = ${(((p.P * 1e3 * L ** 3) / (48 * p.EI * 1e6)) * 1000).toFixed(2)} mm`
                      }
                    />
                  </text>
                )}
              </>
            ) : (
              <>
                {/* V(x) step diagram */}
                <line x1="56" y1="122" x2="324" y2="122" className="stroke-slate-400" strokeWidth="1" />
                <polygon points={`56,122 56,102 ${xLoad},102 ${xLoad},122`} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.5" />
                <polygon points={`${xLoad},122 ${xLoad},142 324,142 324,122`} className="fill-rose-500/25 stroke-rose-500" strokeWidth="1.5" />
                {/* M(x) peak triangle */}
                <polygon points={`56,184 ${xLoad},148 324,184`} className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.8" />
                {showLabels && (
                  <text x="190" y="206" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                    <SvgSymText text={`M_max = ${(((p.P * (L - a)) / L) * a).toFixed(1)} kN·m · L = ${L} m`} />
                  </text>
                )}
              </>
            )}
          </g>
        );
      }

      case 'centroid_t_u':
      case 'beam_flexure':
      case 'composite_beam':
      case 'eccentric_c_clamp': {
        // Show T-section / Beam cross section with Neutral Axis & Linear Stress Profile
        const stressShift = (phase - 0.5) * 14;
        return (
          <g>
            {/* T-Section Cross Section */}
            <polygon
              points="76,50 184,50 184,74 142,74 142,164 118,164 118,74 76,74"
              className="fill-teal-600/25 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400"
              strokeWidth="2"
            />
            {/* Neutral Axis */}
            <line x1="60" y1="94" x2="322" y2="94" strokeDasharray="5 3" className="stroke-amber-500" strokeWidth="1.8" />
            {/* Stress Distribution Bowtie */}
            <line x1="258" y1="50" x2="258" y2="164" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.6" />
            <polygon
              points={`258,50 ${222 - stressShift},50 258,94 ${304 + stressShift},164 258,164`}
              className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400"
              strokeWidth="2"
            />
            {showLabels && (
              <>
                <text x="208" y="88" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">
                  N.A. (ȳ)
                </text>
                <text x="190" y="196" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                  <SvgSymText
                    text={
                      diagram === 'centroid_t_u'
                        ? `b_f=${p.bf}  h_w=${p.hw}  t_f=${p.tf} mm`
                        : `M = ${p.M} kN·m · σ = -M·y / I`
                    }
                  />
                </text>
              </>
            )}
          </g>
        );
      }

      case 'transverse_shear':
      case 'fastener_shear_flow': {
        return (
          <g>
            {/* Box / Rectangle section with nails */}
            <rect x="86" y="54" width="84" height="110" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            <line x1="72" y1="109" x2="184" y2="109" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="1.5" />
            {/* Nail fasteners */}
            {diagram === 'fastener_shear_flow' && (
              <>
                <circle cx="102" cy="64" r="4" className="fill-amber-500" />
                <circle cx="154" cy="64" r="4" className="fill-amber-500" />
              </>
            )}
            {/* Parabolic Shear Profile */}
            <line x1="230" y1="54" x2="230" y2="164" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.6" />
            <path
              d={`M 230,54 Q ${295 + phase * 24},109 230,164 Z`}
              className="fill-rose-500/25 stroke-rose-500"
              strokeWidth="2.2"
            />
            {showLabels && (
              <text x="190" y="196" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText
                  text={
                    diagram === 'fastener_shear_flow'
                      ? `q = VQ/I = ${((p.V * 1000 * p.Q * 1e3) / (p.I * 1e6)).toFixed(1)} N/mm`
                      : `τ_max = 1.5(V/A) = ${((1.5 * p.V * 1000) / (p.b * p.h)).toFixed(2)} MPa`
                  }
                />
              </text>
            )}
          </g>
        );
      }

      case 'stress_element':
      case 'mohr_circle':
      case 'strain_rosette':
      case 'inertia_mohr': {
        const angle = phase * Math.PI * 2;
        const cx = 205;
        const cy = 108;
        const r = 56;
        const px = cx + r * Math.cos(angle);
        const py = cy + r * Math.sin(angle);
        const px2 = cx - r * Math.cos(angle);
        const py2 = cy - r * Math.sin(angle);
        const C = diagram === 'inertia_mohr' ? (p.Ix + p.Iy) / 2 : diagram === 'strain_rosette' ? (p.ex + p.ey) / 2 : (p.sx + p.sy) / 2;
        const R =
          diagram === 'inertia_mohr'
            ? Math.sqrt(((p.Ix - p.Iy) / 2) ** 2 + p.Ixy ** 2)
            : diagram === 'strain_rosette'
            ? Math.sqrt(((p.ex - p.ey) / 2) ** 2 + (p.gxy / 2) ** 2)
            : Math.sqrt(((p.sx - p.sy) / 2) ** 2 + p.txy ** 2);

        return (
          <g>
            {/* Axes */}
            <line x1="90" y1={cy} x2="320" y2={cy} className="stroke-slate-400" strokeWidth="1.5" />
            <line x1="160" y1="30" x2="160" y2="186" className="stroke-slate-400" strokeWidth="1.5" />
            {/* Mohr Circle */}
            <circle cx={cx} cy={cy} r={r} className="fill-teal-600/10 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.4" />
            {/* Rotating Diameter */}
            <line x1={px} y1={py} x2={px2} y2={py2} className="stroke-amber-500" strokeWidth="2" />
            <circle cx={px} cy={py} r="5" className="fill-amber-500" />
            <circle cx={px2} cy={py2} r="5" className="fill-rose-500" />
            <circle cx={cx} cy={cy} r="3.5" className="fill-teal-700 dark:fill-teal-300" />
            {/* Small Stress Square at top-left */}
            <g transform={`translate(56, 62) rotate(${(angle * 90) / Math.PI})`}>
              <rect x="-18" y="-18" width="36" height="36" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            </g>
            {showLabels && (
              <text x="190" y="204" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                C = {C.toFixed(1)} · R = {R.toFixed(1)} · Max = {(C + R).toFixed(1)}
              </text>
            )}
          </g>
        );
      }

      case 'pressure_vessel': {
        const pulse = 1 + wave * 0.04;
        const hoop = (p.p * p.r) / (p.t || 12);
        const axial = hoop / 2;
        return (
          <g transform={`translate(190, 108) scale(${pulse}) translate(-190, -108)`}>
            {/* Cylindrical Pressure Vessel */}
            <rect x="78" y="64" width="224" height="88" rx="44" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" />
            {/* Hoop Band */}
            <ellipse cx="190" cy="108" rx="18" ry="44" fill="none" className="stroke-amber-500" strokeWidth="2.4" strokeDasharray="5 3" />
            {/* Internal Pressure Vectors */}
            <line x1="190" y1="108" x2="190" y2="74" className="stroke-rose-500" strokeWidth="2" markerEnd={`url(#${arrowRose})`} />
            <line x1="190" y1="108" x2="190" y2="142" className="stroke-rose-500" strokeWidth="2" markerEnd={`url(#${arrowRose})`} />
            {showLabels && (
              <text x="190" y="190" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                <SvgSymText text={`p = ${p.p} MPa · σ_hoop = ${hoop.toFixed(1)} MPa · σ_axial = ${axial.toFixed(1)} MPa`} />
              </text>
            )}
          </g>
        );
      }

      case 'combined_3d': {
        return (
          <g>
            <rect x="44" y="64" width="14" height="92" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            <rect x="58" y="88" width="210" height="44" rx="4" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            {/* Point K marker */}
            <circle cx="96" cy="88" r="5" className="fill-rose-500 stroke-white" strokeWidth="1.5" />
            {/* Combined Loads P, M, T */}
            <line x1="270" y1="110" x2="330" y2="110" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.8" markerEnd={`url(#${arrowAmber})`} />
            <line x1="268" y1="42" x2="268" y2="82" className="stroke-rose-500" strokeWidth="2.8" markerEnd={`url(#${arrowRose})`} />
            <path d="M 294,82 A 26,26 0 0 1 294,138" fill="none" className="stroke-teal-600 dark:stroke-teal-400" strokeWidth="2.4" markerEnd={`url(#${arrowTeal})`} />
            {showLabels && (
              <text x="190" y="190" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-semibold">
                P = {p.P} kN · M = {p.M} kN·m · T = {p.T} N·m
              </text>
            )}
          </g>
        );
      }

      case 'hero' as DiagramType:
      case 'axial_bar':
      case 'bolted_flange':
      case 'strain_bars':
      case 'strain_linkage':
      case 'beam_strut_fs':
      case 'compound_axial':
      case 'three_bar_truss':
      case 'coaxial_axial':
      case 'rigid_bar_rods':
      default: {
        // Multi-mode Axial / Truss / Linkage / Flange visual
        const isTruss = diagram === 'three_bar_truss';
        const isFlange = diagram === 'bolted_flange';
        const isRigid = diagram === 'rigid_bar_rods' || diagram === 'beam_strut_fs' || diagram === 'strain_linkage';
        const deltaPx = phase * 16;

        if (isFlange) {
          return (
            <g>
              <circle cx="190" cy="110" r="64" className="fill-slate-200/70 dark:fill-slate-800/70 stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
              <circle cx="190" cy="110" r="24" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
              {[0, 60, 120, 180, 240, 300].map((deg) => {
                const rad = ((deg + phase * 20) * Math.PI) / 180;
                return (
                  <circle
                    key={deg}
                    cx={190 + 44 * Math.cos(rad)}
                    cy={110 + 44 * Math.sin(rad)}
                    r="6.5"
                    className="fill-amber-500 stroke-amber-800 dark:stroke-amber-200"
                    strokeWidth="1.5"
                  />
                );
              })}
              {showLabels && (
                <text x="190" y="198" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[11px] font-semibold">
                  P = {p.P} kN · 6 Bolts (Shear Connection)
                </text>
              )}
            </g>
          );
        }

        if (isTruss || isRigid) {
          return (
            <g>
              {/* Top rigid bar / pin supports */}
              <line x1="70" y1="54" x2="310" y2="54" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="3" />
              {/* Three / Two angled members */}
              <line x1="90" y1="54" x2="190" y2={140 + deltaPx * 0.4} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="5" />
              <line x1="190" y1="54" x2="190" y2={140 + deltaPx * 0.4} className="stroke-teal-600 dark:stroke-teal-300" strokeWidth="5" />
              <line x1="290" y1="54" x2="190" y2={140 + deltaPx * 0.4} className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="5" />
              <circle cx="190" cy={140 + deltaPx * 0.4} r="7" className="fill-amber-500 stroke-white dark:stroke-slate-900" strokeWidth="2" />
              <line x1="190" y1={147 + deltaPx * 0.4} x2="190" y2={182 + deltaPx * 0.4} className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />
              {showLabels && (
                <text x="248" y="176" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                  P = {p.P} kN
                </text>
              )}
            </g>
          );
        }

        // Default compound / stepped axial bar
        return (
          <g>
            <rect x="44" y="64" width="14" height="92" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.5" />
            <rect x="58" y="84" width="122" height="52" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            <rect x="180" y="92" width={104 + deltaPx} height="36" className="fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
            <line x1={284 + deltaPx} y1="110" x2={342 + deltaPx} y2="110" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrowAmber})`} />
            {showLabels && (
              <>
                <text x="200" y="54" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 font-mono-tabular text-[12px] font-bold">
                  P = {p.P} kN · L = {p.L} m · A = {p.A} mm²
                </text>
                <text x="200" y="180" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-semibold">
                  σ = {((p.P * 1000) / (p.A || 500)).toFixed(1)} MPa · δ = {(((p.P * 1000 * p.L * 1000) / ((p.A || 500) * 200000))).toFixed(2)} mm
                </text>
              </>
            )}
          </g>
        );
      }
    }
  };

  return (
    <svg
      viewBox="0 0 380 220"
      className="w-full h-full select-none"
      role="img"
      aria-label={`Mechanics engineering diagram: ${diagram}`}
    >
      <defs>
        <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
        </pattern>
        <pattern id={hatchId} width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
        </pattern>
        <marker id={arrowTeal} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-teal-600 dark:fill-teal-400" />
        </marker>
        <marker id={arrowAmber} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-amber-600 dark:fill-amber-400" />
        </marker>
        <marker id={arrowRose} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-rose-500" />
        </marker>
      </defs>

      <rect width="380" height="220" className="fill-slate-50 dark:fill-[#0C161A]" />
      <rect width="380" height="220" fill={`url(#${gridId})`} className="text-slate-700 dark:text-slate-300" />

      {renderContent()}
    </svg>
  );
};
