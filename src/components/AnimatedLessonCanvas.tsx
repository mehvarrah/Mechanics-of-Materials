import React, { useId } from 'react';
import { DiagramType } from '../data/module_specs';
import { AnimSceneKind } from '../data/lesson_storyboards';
import type { LangMode } from './ChapterSandbox';
import { EngineeringDiagram } from './EngineeringDiagram';
import { SvgSymText } from './TextbookMath';

interface AnimatedLessonCanvasProps {
  diagram: DiagramType;
  animScene: AnimSceneKind;
  params: Record<string, number>;
  t: number; // 0..1 keyframe progress within current slide
  langMode: LangMode;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function seg(t: number, start: number, end: number) {
  return clamp01((t - start) / Math.max(0.0001, end - start));
}

export const AnimatedLessonCanvas: React.FC<AnimatedLessonCanvasProps> = ({
  diagram,
  animScene,
  params,
  t,
  langMode,
}) => {
  const uid = useId().replace(/:/g, '');
  const hatchId = `l-hatch-${uid}`;
  const gridId = `l-grid-${uid}`;
  const arrTeal = `l-arr-teal-${uid}`;
  const arrAmber = `l-arr-amber-${uid}`;
  const arrRose = `l-arr-rose-${uid}`;
  const arrBlue = `l-arr-blue-${uid}`;

  const p = {
    P: 45,
    b: 60,
    t: 10,
    d: 16,
    theta: 30,
    A: 500,
    L: 6,
    a: 2,
    E: 200,
    nu: 0.3,
    T: 800,
    c: 25,
    V: 60,
    M: 25,
    w: 16,
    sx: 80,
    sy: -20,
    txy: 40,
    p: 2.0,
    r: 400,
    ...params,
  };

  const isEn = langMode === 'en';
  const isDouble = diagram === 'double_shear';

  // ---------------------------------------------------------------------------
  // PIN & CLEVIS / DOUBLE SHEAR BESPOKE STORYBOARD SCENES (M1.1 Exact Match!)
  // ---------------------------------------------------------------------------
  const isPinFamily = diagram === 'pin_clevis' || diagram === 'double_shear';

  if (isPinFamily && animScene !== 'live_lab') {
    const nShear = isDouble ? 2 : 1;
    const sGross = (p.P * 1000) / (p.b * p.t);
    const sNet = (p.P * 1000) / (Math.max(5, p.b - p.d) * p.t);
    const tauPin = (p.P * 1000) / (nShear * ((Math.PI * p.d * p.d) / 4));
    const sBearing = (p.P * 1000) / (p.d * p.t);

    // 1. Overview & Load Path
    if (animScene === 'overview') {
      const flowShift = (t * 80) % 40;
      const pull = Math.sin(t * Math.PI) * 5;
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Wall & Clevis Arm */}
          <rect x="30" y="65" width="16" height="120" fill={`url(#${hatchId})`} className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.5" />
          <path d="M 46,78 L 195,78 A 20,20 0 0 1 215,98 L 215,103 L 46,103 Z" className="fill-slate-300/80 dark:fill-slate-700/85 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
          {isDouble && (
            <path d="M 46,147 L 215,147 L 215,152 A 20,20 0 0 1 195,172 L 46,172 Z" className="fill-slate-300/80 dark:fill-slate-700/85 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
          )}

          {/* Moving Pulling Link */}
          <g transform={`translate(${pull}, 0)`}>
            {/* 3D Isometric Top Face Hint */}
            <polygon points="154,104 374,104 388,92 168,92" className="fill-teal-600/35 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.4" />
            <rect x="154" y="104" width="220" height="42" rx="6" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            {/* Pin Cylinder */}
            <circle cx="185" cy="125" r="14" className="fill-amber-400 dark:fill-amber-500 stroke-amber-800 dark:stroke-amber-100" strokeWidth="2.2" />
            <circle cx="185" cy="125" r="5" className="fill-amber-700/40" />

            {/* Moving Force Flow Particles */}
            {[0, 1, 2].map((i) => {
              const px = 340 - ((flowShift + i * 48) % 145);
              return <circle key={i} cx={px} cy="125" r="3.5" className="fill-amber-500" />;
            })}

            {/* P Force Vector */}
            <line x1="374" y1="125" x2="432" y2="125" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3.5" markerEnd={`url(#${arrAmber})`} />
            <text x="405" y="110" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[13px] font-bold">
              P = {p.P} kN
            </text>
          </g>

          {/* Left Reaction Arrow */}
          <line x1="72" y1="90" x2="26" y2="90" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" markerEnd={`url(#${arrTeal})`} />
          {isDouble && <line x1="72" y1="160" x2="26" y2="160" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" markerEnd={`url(#${arrTeal})`} />}

          {/* Callout Labels */}
          <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[13px] font-bold">
            {isEn ? `Pin Connection (${isDouble ? 'Double Shear' : 'Single Shear'}): Force Flow Through Joint` : `مسیر انتقال نیروی P از میله به پین و چنگک (${isDouble ? 'دوبرشی' : 'تک‌برشی'})`}
          </text>
          <text x="230" y="216" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 font-mono-tabular text-[12px]">
            b = {p.b} mm · t = {p.t} mm · d = {p.d} mm
          </text>
        </svg>
      );
    }

    // 2. Exploded View & Action/Reaction Transfer
    if (animScene === 'explode_load') {
      const sep = seg(t, 0.08, 0.72) * 34;
      const showVec = seg(t, 0.55, 0.95);
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Top Clevis Arm moving Up */}
          <g transform={`translate(${-sep * 0.4}, ${-sep})`}>
            <path d="M 60,78 L 210,78 A 14,14 0 0 1 224,92 L 224,104 L 60,104 Z" className="fill-slate-300/85 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
            <circle cx="194" cy="91" r="10" className="fill-slate-50 dark:fill-[#0C161A] stroke-slate-500" strokeDasharray="3 2" />
            {showVec > 0.1 && (
              <line x1="194" y1="91" x2={194 + 34 * showVec} y2="91" className="stroke-rose-500" strokeWidth="2.4" markerEnd={`url(#${arrRose})`} />
            )}
          </g>

          {/* Center Pin staying centered with forces */}
          <g>
            <rect x="182" y="102" width="24" height="46" rx="6" className="fill-amber-400/90 dark:fill-amber-500 stroke-amber-800 dark:stroke-amber-100" strokeWidth="2" />
            {showVec > 0.1 && (
              <>
                <line x1="182" y1="108" x2={182 - 34 * showVec} y2="108" className="stroke-teal-700 dark:stroke-teal-300" strokeWidth="2.4" markerEnd={`url(#${arrTeal})`} />
                {isDouble && <line x1="182" y1="142" x2={182 - 34 * showVec} y2="142" className="stroke-teal-700 dark:stroke-teal-300" strokeWidth="2.4" markerEnd={`url(#${arrTeal})`} />}
                <line x1="208" y1="125" x2={208 + 38 * showVec} y2="125" className="stroke-amber-600 dark:stroke-amber-300" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
              </>
            )}
          </g>

          {/* Bottom Clevis Arm moving Down (if double) */}
          {isDouble && (
            <g transform={`translate(${-sep * 0.4}, ${sep})`}>
              <path d="M 60,146 L 224,146 L 224,158 A 14,14 0 0 1 210,172 L 60,172 Z" className="fill-slate-300/85 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" />
              <circle cx="194" cy="159" r="10" className="fill-slate-50 dark:fill-[#0C161A] stroke-slate-500" strokeDasharray="3 2" />
            </g>
          )}

          {/* Pulling Bar moving Right */}
          <g transform={`translate(${sep * 1.35}, 0)`}>
            <rect x="174" y="106" width="180" height="38" rx="6" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
            <circle cx="204" cy="125" r="12" className="fill-slate-50 dark:fill-[#0C161A] stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.6" />
            <line x1="354" y1="125" x2="404" y2="125" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
            <text x="380" y="110" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
              P
            </text>
          </g>

          <text x="230" y="230" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[12px] font-semibold">
            {isDouble
              ? `Top & Bottom Clevis Arms: P/2 = ${(p.P / 2).toFixed(1)} kN each`
              : `Single Overlap Action-Reaction: F = ${p.P} kN`}
          </text>
        </svg>
      );
    }

    // 3. Gross Section Cut Away from Pin Hole
    if (animScene === 'cut_gross') {
      const cutDrop = seg(t, 0.0, 0.35);
      const slide = seg(t, 0.35, 0.72) * 58;
      const stressGrow = seg(t, 0.65, 1.0);
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Left Portion of Bar with Pin Hole */}
          <rect x="48" y="88" width="170" height="74" rx="5" className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="102" cy="125" r="16" className="fill-amber-400/80 stroke-amber-800" strokeWidth="1.8" />
          <line x1="48" y1="125" x2="14" y2="125" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />

          {/* Sweeping Red Dashed Cutting Plane */}
          <line
            x1="218"
            y1={56}
            x2="218"
            y2={56 + cutDrop * 138}
            strokeDasharray="6 4"
            className="stroke-rose-500"
            strokeWidth="2.5"
          />

          {/* Right Cut-Out Isometric Segment Sliding Open */}
          <g transform={`translate(${slide}, 0)`}>
            {/* Exposed Solid Cross Section Polygon (Full b x t) */}
            <polygon
              points="218,88 238,76 238,150 218,162"
              fill={`url(#${hatchId})`}
              className="stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth="2.4"
            />
            {/* Bar Body */}
            <polygon
              points="238,76 356,76 356,150 238,150"
              className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400"
              strokeWidth="2"
            />
            <polygon
              points="218,88 238,76 356,76 336,88"
              className="fill-teal-700/25 stroke-teal-700 dark:stroke-teal-400"
              strokeWidth="1.6"
            />
            {/* Uniform Normal Stress Vectors growing left from exposed cut face */}
            {stressGrow > 0.05 &&
              [-22, -7, 8, 23].map((dy, idx) => (
                <line
                  key={idx}
                  x1={226}
                  y1={120 + dy}
                  x2={226 - 36 * stressGrow}
                  y2={120 + dy}
                  className="stroke-rose-500"
                  strokeWidth="2"
                  markerEnd={`url(#${arrRose})`}
                />
              ))}
          </g>

          <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[13px] font-bold">
            <SvgSymText
              text={
                isEn
                  ? `Gross Area Exposed: A_gross = ${p.b} × ${p.t} = ${p.b * p.t} mm²`
                  : `مقطع برش کامل (ناخالص): A_gross = ${p.b} × ${p.t} = ${p.b * p.t} mm²`
              }
            />
          </text>
          <text x="230" y="222" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[13px] font-bold">
            <SvgSymText text={`σ_gross = P / (b·t) = ${sGross.toFixed(1)} MPa`} />
          </text>
        </svg>
      );
    }

    // 4. Net Section Cut Right Through the Pin Hole Centerline!
    if (animScene === 'cut_net') {
      const cutDrop = seg(t, 0.0, 0.35);
      const slide = seg(t, 0.35, 0.72) * 62;
      const stressGrow = seg(t, 0.65, 1.0);
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Left Portion Ending Halfway Across Hole */}
          <path d="M 54,82 L 164,82 L 164,106 A 19,19 0 0 0 164,144 L 164,168 L 54,168 Z" className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <line x1="54" y1="125" x2="18" y2="125" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />

          {/* Red Cutting Plane Through Hole Center */}
          <line x1="166" y1="54" x2="166" y2={54 + cutDrop * 142} strokeDasharray="6 4" className="stroke-rose-500" strokeWidth="2.5" />

          {/* Right Sliding Portion Showing TWO SEPARATE LIGAMENT RECTANGLES! */}
          <g transform={`translate(${slide}, 0)`}>
            {/* Top ligament exposed rectangle */}
            <polygon points="166,82 186,70 186,94 166,106" fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="2.4" />
            {/* Hole Semi-Cylinder Gap */}
            <path d="M 166,106 A 19,19 0 0 1 166,144" fill="none" strokeDasharray="3 2" className="stroke-slate-400" strokeWidth="1.6" />
            {/* Bottom ligament exposed rectangle */}
            <polygon points="166,144 186,132 186,156 166,168" fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="2.4" />

            {/* Right Bar Body */}
            <rect x="186" y="70" width="150" height="86" className="fill-teal-600/20 dark:fill-teal-400/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />

            {/* Taller / Stronger Stress Vectors on Top & Bottom Ligaments only (NONE in hole!) */}
            {stressGrow > 0.05 && (
              <>
                <line x1="176" y1="88" x2={176 - 46 * stressGrow} y2="88" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrRose})`} />
                <line x1="176" y1="98" x2={176 - 46 * stressGrow} y2="98" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrRose})`} />
                <line x1="176" y1="150" x2={176 - 46 * stressGrow} y2="150" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrRose})`} />
                <line x1="176" y1="160" x2={176 - 46 * stressGrow} y2="160" className="stroke-rose-500" strokeWidth="2.5" markerEnd={`url(#${arrRose})`} />
              </>
            )}
          </g>

          <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[13px] font-bold">
            <SvgSymText
              text={
                isEn
                  ? `Net Section Missing Hole d=${p.d}mm: A_net = (${p.b}-${p.d})×${p.t} = ${(p.b - p.d) * p.t} mm²`
                  : `مقطع خالص پس از کسر سوراخ d=${p.d}mm: دو نوار مجزا به مساحت ${(p.b - p.d) * p.t} mm²`
              }
            />
          </text>
          <text x="230" y="222" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[13px] font-bold">
            <SvgSymText text={`σ_net = ${sNet.toFixed(1)} MPa  >  σ_gross (${sGross.toFixed(1)} MPa)`} />
          </text>
        </svg>
      );
    }

    // 5. Pin Shear Slicing Animation
    if (animScene === 'shear_cut') {
      const sliceShift = seg(t, 0.25, 0.85) * 32;
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Top Clevis Pin Segment (Fixed left) */}
          <rect x="195" y="52" width="38" height="44" rx="4" className="fill-amber-400/90 dark:fill-amber-500 stroke-amber-800 dark:stroke-amber-100" strokeWidth="2" />
          {/* Exposed Top Shear Plane Ellipse */}
          <ellipse cx={214 + sliceShift * 0.5} cy="98" rx="19" ry="7" fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="2.2" />

          {/* Middle Sliced Pin Plug Moving Right with Bar! */}
          <g transform={`translate(${sliceShift}, 0)`}>
            <rect x="195" y="102" width="38" height="46" rx="3" className="fill-teal-600/30 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
            <line x1="234" y1="125" x2="310" y2="125" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="3.5" markerEnd={`url(#${arrAmber})`} />
            <text x="288" y="112" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[12px] font-bold">
              P = {p.P} kN
            </text>
          </g>

          {/* Bottom Pin Segment (if double shear) */}
          {isDouble ? (
            <>
              <ellipse cx={214 + sliceShift * 0.5} cy="152" rx="19" ry="7" fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="2.2" />
              <rect x="195" y="154" width="38" height="44" rx="4" className="fill-amber-400/90 dark:fill-amber-500 stroke-amber-800 dark:stroke-amber-100" strokeWidth="2" />
            </>
          ) : (
            <line x1="170" y1="98" x2="290" y2="98" strokeDasharray="5 3" className="stroke-rose-500" strokeWidth="1.8" />
          )}

          {/* Tangent Shear Stress Arrows along Cut Plane(s) */}
          <line x1="195" y1="98" x2="152" y2="98" className="stroke-rose-500" strokeWidth="2.4" markerEnd={`url(#${arrRose})`} />
          {isDouble && <line x1="195" y1="152" x2="152" y2="152" className="stroke-rose-500" strokeWidth="2.4" markerEnd={`url(#${arrRose})`} />}

          <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[13px] font-bold">
            <SvgSymText
              text={
                isEn
                  ? `${isDouble ? 'Double Shear (2 Circular Faces)' : 'Single Shear (1 Circular Face)'}: A_pin = πd²/4 = ${((Math.PI * p.d * p.d) / 4).toFixed(0)} mm²`
                  : `برش عرضی پین در ${nShear} مقطع دایره‌ای: A_pin = ${((Math.PI * p.d * p.d) / 4).toFixed(0)} mm²`
              }
            />
          </text>
          <text x="230" y="226" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[13px] font-bold">
            <SvgSymText text={`τ_pin = ${tauPin.toFixed(1)} MPa`} />
          </text>
        </svg>
      );
    }

    // 6. Bearing Stress Projected Rectangular Area Animation
    if (animScene === 'bearing_proj') {
      const pullPin = seg(t, 0.15, 0.55) * 48;
      const projGlow = seg(t, 0.5, 1.0);
      return (
        <svg viewBox="0 0 460 250" className="w-full h-full select-none">
          {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
          {/* Bar Half with Semi-Circular Crushed Wall Highlight */}
          <path d="M 110,76 L 340,76 L 340,174 L 110,174 L 110,149 A 24,24 0 0 0 110,101 Z" className="fill-teal-600/15 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          {/* Inner curved wall glowing amber */}
          <path d="M 110,101 A 24,24 0 0 1 110,149" fill="none" className="stroke-amber-500" strokeWidth="6" strokeOpacity={0.35 + 0.55 * projGlow} />

          {/* Projected Flat Rectangular Area d x t */}
          <rect
            x="168"
            y="101"
            width="28"
            height="48"
            fill={`url(#${hatchId})`}
            className="stroke-amber-600 dark:stroke-amber-400"
            strokeWidth="2.5"
            opacity={projGlow}
          />
          {projGlow > 0.2 && (
            <>
              <line x1="168" y1="112" x2="128" y2="112" className="stroke-amber-600" strokeWidth="2.4" markerEnd={`url(#${arrAmber})`} />
              <line x1="168" y1="138" x2="128" y2="138" className="stroke-amber-600" strokeWidth="2.4" markerEnd={`url(#${arrAmber})`} />
              <text x="182" y="92" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                t = {p.t}
              </text>
              <text x="216" y="130" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
                d = {p.d}
              </text>
            </>
          )}

          {/* Cylindrical Pin sliding left to expose wall */}
          <g transform={`translate(${-pullPin}, 0)`}>
            <circle cx="110" cy="125" r="22" className="fill-amber-400/90 stroke-amber-800" strokeWidth="2" />
            <line x1="86" y1="125" x2="40" y2="125" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
          </g>

          <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[13px] font-bold">
            <SvgSymText
              text={
                isEn
                  ? `Projected Bearing Rectangle: A_b = d × t = ${p.d} × ${p.t} = ${p.d * p.t} mm²`
                  : `سطح تصویر اتکایی (له‌شدگی): A_b = d × t = ${p.d * p.t} mm²`
              }
            />
          </text>
          <text x="230" y="222" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[13px] font-bold">
            <SvgSymText text={`σ_b = P / (d·t) = ${sBearing.toFixed(1)} MPa`} />
          </text>
        </svg>
      );
    }
  }

  // ---------------------------------------------------------------------------
  // WEDGE FBD / INCLINED PLANE ANIMATION
  // ---------------------------------------------------------------------------
  if (diagram === 'inclined_plane' && animScene === 'wedge_fbd') {
    const deg = p.theta || 30;
    const rad = (deg * Math.PI) / 180;
    const dx = Math.tan(rad) * 38;
    const slide = seg(t, 0.25, 0.7) * 28;
    const vecGrow = seg(t, 0.55, 1.0);
    const s0 = (p.P * 1000) / p.A;
    const N = p.P * Math.cos(rad);
    const V = p.P * Math.sin(rad);

    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        {/* Wedge Left FBD */}
        <polygon points={`76,84 ${220 + dx},84 ${220 - dx},164 76,164`} className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
        <line x1="76" y1="124" x2="28" y2="124" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />

        {/* Detached Right Half Sliding Away */}
        <g transform={`translate(${slide + 14}, 0)`} opacity={1 - seg(t, 0.5, 0.9) * 0.55}>
          <polygon points={`${220 + dx},84 352,84 352,164 ${220 - dx},164`} className="fill-slate-300/60 dark:fill-slate-700/60 stroke-slate-500" strokeWidth="1.6" strokeDasharray="4 3" />
        </g>

        {/* N & V Resolved Vectors on Inclined Cut */}
        {vecGrow > 0.05 && (
          <>
            <line
              x1="220"
              y1="124"
              x2={220 + 52 * vecGrow * Math.cos(rad)}
              y2={124 - 52 * vecGrow * Math.sin(rad)}
              className="stroke-teal-700 dark:stroke-teal-300"
              strokeWidth="2.8"
              markerEnd={`url(#${arrTeal})`}
            />
            <line
              x1="220"
              y1="124"
              x2={220 + 44 * vecGrow * Math.sin(rad)}
              y2={124 + 44 * vecGrow * Math.cos(rad)}
              className="stroke-rose-500"
              strokeWidth="2.8"
              markerEnd={`url(#${arrRose})`}
            />
          </>
        )}

        <text x="230" y="34" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 font-mono-tabular text-[12px] font-bold">
          N = P·cos({deg}°) = {N.toFixed(1)} kN  ·  V = P·sin({deg}°) = {V.toFixed(1)} kN
        </text>
        <text x="230" y="220" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
          <SvgSymText text={`σ_θ = ${(s0 * Math.cos(rad) ** 2).toFixed(1)} MPa  ·  |τ_θ| = ${(s0 * Math.sin(rad) * Math.cos(rad)).toFixed(1)} MPa`} />
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // BEAM SHEAR & MOMENT MOVING SECTION CUT SWEEP
  // ---------------------------------------------------------------------------
  if (animScene === 'beam_sweep') {
    const L = p.L || 6;
    const a = Math.min(p.a || 2, L - 0.5);
    const xCutFrac = clamp01(0.05 + t * 0.9);
    const xPos = 66 + xCutFrac * 328;
    const xLoad = 66 + (a / L) * 328;
    const Ra = (p.P * (L - a)) / L;
    const Rb = p.P - Ra;
    const Mmax = Ra * a;
    const curX = xCutFrac * L;
    const curM = curX <= a ? Ra * curX : Rb * (L - curX);

    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        {/* Top Beam */}
        <line x1="66" y1="54" x2="394" y2="54" className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="4" />
        <polygon points="66,56 56,72 76,72" className="fill-teal-700 dark:fill-teal-400" />
        <circle cx="394" cy="63" r="6" className="fill-teal-700 dark:fill-teal-400" />
        <line x1={xLoad} y1="16" x2={xLoad} y2="48" className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />

        {/* Animated Sweeping Section Cut Plane */}
        <line x1={xPos} y1="22" x2={xPos} y2="215" strokeDasharray="5 3" className="stroke-rose-500" strokeWidth="2" />
        <circle cx={xPos} cy="54" r="4.5" className="fill-rose-500" />

        {/* Progressive Shear Diagram V(x) */}
        <line x1="66" y1="122" x2="394" y2="122" className="stroke-slate-400" strokeWidth="1" />
        {xPos <= xLoad ? (
          <polygon points={`66,122 66,94 ${xPos},94 ${xPos},122`} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
        ) : (
          <>
            <polygon points={`66,122 66,94 ${xLoad},94 ${xLoad},122`} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.8" />
            <polygon points={`${xLoad},122 ${xLoad},146 ${xPos},146 ${xPos},122`} className="fill-rose-500/25 stroke-rose-500" strokeWidth="1.8" />
          </>
        )}

        {/* Progressive Moment Diagram M(x) */}
        <line x1="66" y1="200" x2="394" y2="200" className="stroke-slate-400" strokeWidth="1" />
        {xPos <= xLoad ? (
          <polygon
            points={`66,200 ${xPos},${200 - 44 * (curM / Math.max(1, Mmax))} ${xPos},200`}
            className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400"
            strokeWidth="2"
          />
        ) : (
          <polygon
            points={`66,200 ${xLoad},156 ${xPos},${200 - 44 * (curM / Math.max(1, Mmax))} ${xPos},200`}
            className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400"
            strokeWidth="2"
          />
        )}

        <text x="230" y="232" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 font-mono-tabular text-[12px] font-bold">
          x = {curX.toFixed(2)} m · V(x) = {(curX <= a ? Ra : -Rb).toFixed(1)} kN · M(x) = {curM.toFixed(1)} kN·m
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // MOHR'S CIRCLE STEP-BY-STEP CONSTRUCTION & ROTATION
  // ---------------------------------------------------------------------------
  if (animScene === 'mohr_build') {
    const cx = 268;
    const cy = 118;
    const r = 64;
    const startAngle = -0.58; // initial (sx, txy) angle
    const sweepCircle = seg(t, 0.15, 0.55);
    const rotProgress = seg(t, 0.55, 1.0);
    const cur2Theta = startAngle * (1 - rotProgress); // rotates to principal axis (0 rad)!
    const curThetaDeg = ((cur2Theta * 180) / Math.PI) / 2;
    const px = cx + r * Math.cos(cur2Theta);
    const py = cy + r * Math.sin(cur2Theta);
    const px2 = cx - r * Math.cos(cur2Theta);
    const py2 = cy - r * Math.sin(cur2Theta);
    const C = (p.sx + p.sy) / 2;
    const R = Math.sqrt(((p.sx - p.sy) / 2) ** 2 + p.txy ** 2);

    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        {/* Axes */}
        <line x1="168" y1={cy} x2="390" y2={cy} className="stroke-slate-400" strokeWidth="1.5" />
        <line x1="226" y1="30" x2="226" y2="206" className="stroke-slate-400" strokeWidth="1.5" />

        {/* Mohr Circle sweeping circumference */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          strokeDasharray={`${sweepCircle * 2 * Math.PI * r} ${2 * Math.PI * r}`}
          className="stroke-teal-700 dark:stroke-teal-400"
          strokeWidth="2.6"
        />

        {/* Rotating Diameter X <-> Y */}
        <line x1={px} y1={py} x2={px2} y2={py2} className="stroke-amber-500" strokeWidth="2.2" />
        <circle cx={cx} cy={cy} r="4" className="fill-teal-700 dark:fill-teal-300" />
        <circle cx={px} cy={py} r="5.5" className="fill-amber-500" />
        <circle cx={px2} cy={py2} r="5.5" className="fill-rose-500" />

        {/* Synchronized Rotating Physical Stress Element at Left */}
        <g transform={`translate(88, 118) rotate(${curThetaDeg})`}>
          <rect x="-26" y="-26" width="52" height="52" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" />
          <line x1="26" y1="0" x2="54" y2="0" className="stroke-amber-600" strokeWidth="2.4" markerEnd={`url(#${arrAmber})`} />
          <line x1="-26" y1="0" x2="-54" y2="0" className="stroke-amber-600" strokeWidth="2.4" markerEnd={`url(#${arrAmber})`} />
        </g>

        <text x="88" y="196" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[11px] font-bold">
          θ = {curThetaDeg.toFixed(1)}°
        </text>
        <text x="278" y="226" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 font-mono-tabular text-[12px] font-bold">
          C = {C.toFixed(1)} · R = {R.toFixed(1)} · σ₁ = {(C + R).toFixed(1)} MPa
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // PLANK HORIZONTAL SLIP (TRANSVERSE SHEAR Q)
  // ---------------------------------------------------------------------------
  if (animScene === 'shear_slip') {
    const bend = seg(t, 0.1, 0.85) * 26;
    const cutY = 66 + seg(t, 0.2, 0.85) * 44;
    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        {/* Unbonded Top & Bottom Planks Sliding at Ends When Bent */}
        <path d={`M ${42 - bend * 0.4},68 Q 145,${68 + bend} ${248 + bend * 0.4},68`} fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="14" strokeLinecap="round" strokeOpacity="0.65" />
        <path d={`M 42,88 Q 145,${88 + bend} 248,88`} fill="none" className="stroke-amber-500" strokeWidth="14" strokeLinecap="round" strokeOpacity="0.55" />

        {/* Cross-section on right showing sweeping Q area A' and parabolic tau curve */}
        <rect x="304" y="54" width="64" height="114" className="fill-slate-200/50 dark:fill-slate-800/50 stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
        <rect x="304" y="54" width="64" height={Math.max(4, cutY - 54)} fill={`url(#${hatchId})`} className="stroke-rose-500" strokeWidth="1.8" />
        <line x1="292" y1={cutY} x2="384" y2={cutY} strokeDasharray="4 3" className="stroke-rose-500" strokeWidth="2" />
        <path d={`M 392,54 Q 442,111 392,168 Z`} className="fill-rose-500/25 stroke-rose-500" strokeWidth="2" />

        <text x="230" y="218" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
          <SvgSymText text={`Q = A′ · ȳ′   ⇒   τ_max = ${((1.5 * p.V * 1000) / ((params.b || 100) * (params.h || 200))).toFixed(2)} MPa`} />
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // CENTROID DECOMPOSITION & BENDING STRESS BOWTIE BUILD (CH8 / CH16)
  // ---------------------------------------------------------------------------
  if (animScene === 'centroid_build') {
    const splitY = seg(t, 0.1, 0.45) * 14;
    const joinNA = seg(t, 0.5, 0.9);
    const tauLinear = seg(t, 0.55, 1.0);
    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        {/* Top Flange separating upward then settling */}
        <g transform={`translate(0, ${-splitY * (1 - joinNA * 0.5)})`}>
          <rect x="88" y="48" width="128" height="28" className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="152" cy="62" r="4" className="fill-amber-500" />
        </g>
        {/* Web */}
        <g transform={`translate(0, ${splitY * (1 - joinNA * 0.5)})`}>
          <rect x="136" y="76" width="32" height="106" className="fill-sky-600/20 stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
          <circle cx="152" cy="129" r="4" className="fill-sky-600" />
        </g>
        {/* Combined Neutral Axis sliding into place */}
        <line x1="60" y1="98" x2="395" y2="98" strokeDasharray="6 3" className="stroke-amber-500" strokeWidth="2" opacity={0.3 + 0.7 * joinNA} />
        {/* Linear Flexure Bowtie Stress Distribution */}
        <line x1="305" y1="48" x2="305" y2="182" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="2" />
        <polygon
          points={`305,48 ${305 - 52 * tauLinear},48 305,98 ${305 + 68 * tauLinear},182 305,182`}
          className="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400"
          strokeWidth="2.2"
        />
        <text x="230" y="220" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[12px] font-bold">
          <SvgSymText text="ȳ = Σ(ỹ_i·A_i) / ΣA_i   ·   σ(y) = -(M·y) / I_x" />
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // TORSIONAL SHAFT TWIST GRADIENT & LINEAR SHEAR PROFILE (CH6)
  // ---------------------------------------------------------------------------
  if (animScene === 'torsion_twist') {
    const twist = seg(t, 0.05, 0.9) * 28;
    const shearGrow = seg(t, 0.4, 1.0);
    const tauMax = (2 * p.T * 1000) / (Math.PI * p.c ** 3);
    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        <rect x="48" y="64" width="16" height="114" fill={`url(#${hatchId})`} className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.6" />
        <rect x="64" y="88" width="230" height="66" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
        {/* Reference horizontal fiber + twisted helical fiber */}
        <line x1="64" y1="121" x2="294" y2="121" strokeDasharray="4 3" className="stroke-slate-400" strokeWidth="1.4" />
        <line x1="64" y1="121" x2="294" y2={121 - twist} className="stroke-amber-500" strokeWidth="2.8" />
        {/* End Cross-Section with linear shear stress arrows */}
        <circle cx="362" cy="121" r="44" className="fill-amber-500/15 stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.2" />
        {[0, 0.35, 0.7, 1].map((f, i) => (
          <line
            key={i}
            x1="362"
            y1={121 - f * 44}
            x2={362 + f * 36 * shearGrow}
            y2={121 - f * 44}
            className="stroke-rose-500"
            strokeWidth="2.2"
            markerEnd={`url(#${arrRose})`}
          />
        ))}
        <text x="230" y="216" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[12px] font-bold">
          <SvgSymText text={`φ(x) = T·x / (G·J)   ·   τ_max = T·c / J = ${tauMax.toFixed(1)} MPa`} />
        </text>
      </svg>
    );
  }

  // ---------------------------------------------------------------------------
  // PRESSURE VESSEL HALF-CYLINDER FREE-BODY CUT (CH14 / CH15)
  // ---------------------------------------------------------------------------
  if (animScene === 'vessel_cut') {
    const open = seg(t, 0.15, 0.65) * 28;
    const arrows = seg(t, 0.5, 1.0);
    const hoop = (p.p * p.r) / (p.t || 12);
    return (
      <svg viewBox="0 0 460 250" className="w-full h-full select-none">
        {renderDefs(gridId, hatchId, arrTeal, arrAmber, arrRose, arrBlue)}
        {/* Upper Half-Shell */}
        <path
          d={`M 90,${118 - open} A 140,68 0 0 1 370,${118 - open} L 354,${118 - open} A 124,54 0 0 0 106,${118 - open} Z`}
          className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400"
          strokeWidth="2.2"
        />
        {/* Cut Wall Stress Arrows */}
        {arrows > 0.1 && (
          <>
            <line x1="98" y1={118 - open} x2="98" y2={118 - open + 36 * arrows} className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
            <line x1="362" y1={118 - open} x2="362" y2={118 - open + 36 * arrows} className="stroke-amber-600" strokeWidth="3" markerEnd={`url(#${arrAmber})`} />
            <line x1="230" y1="144" x2="230" y2={144 - 40 * arrows} className="stroke-rose-500" strokeWidth="2.6" markerEnd={`url(#${arrRose})`} />
          </>
        )}
        <text x="230" y="218" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 font-mono-tabular text-[12px] font-bold">
          <SvgSymText text={`2(σ_hoop · t · L) = p · (2r · L)  ⇒  σ_hoop = ${hoop.toFixed(1)} MPa`} />
        </text>
      </svg>
    );
  }

  // Fallback / Live Lab / Curve Trace / Other Modes delegate cleanly to enhanced parametric EngineeringDiagram
  return <EngineeringDiagram diagram={diagram} params={params} animPhase={t} mode="stage" langMode={langMode} />;
};

function renderDefs(
  gridId: string,
  hatchId: string,
  arrTeal: string,
  arrAmber: string,
  arrRose: string,
  arrBlue: string
) {
  return (
    <>
      <defs>
        <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
        </pattern>
        <pattern id={hatchId} width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.6" />
        </pattern>
        <marker id={arrTeal} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-teal-700 dark:fill-teal-400" />
        </marker>
        <marker id={arrAmber} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-amber-600 dark:fill-amber-400" />
        </marker>
        <marker id={arrRose} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-rose-500" />
        </marker>
        <marker id={arrBlue} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" className="fill-sky-600 dark:fill-sky-400" />
        </marker>
      </defs>
      <rect width="460" height="250" className="fill-slate-50 dark:fill-[#0C161A]" />
      <rect width="460" height="250" fill={`url(#${gridId})`} className="text-slate-700 dark:text-slate-300" />
    </>
  );
}
