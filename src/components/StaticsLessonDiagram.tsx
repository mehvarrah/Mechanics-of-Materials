import React from 'react';
import type { LessonDiagramType } from '../data/university_lessons_types';
import { SvgSymText } from './TextbookMath';

interface StaticsLessonDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number>;
  lang?: 'fa' | 'en';
}

export const StaticsLessonDiagram: React.FC<StaticsLessonDiagramProps> = ({
  type,
  params,
  lang = 'fa',
}) => {
  // Keep vector labels clean & LTR inside technical SVG diagrams
  if (type === 'statics_fbd_intro') {
    return (
      <svg viewBox="0 0 420 200" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="stArrTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f766e" />
          </marker>
          <marker id="stArrRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        <line x1="60" y1="22" x2="360" y2="22" stroke="#64748b" strokeWidth="3" />
        {/* Two hoist tensions */}
        <line x1="120" y1="95" x2="120" y2="30" stroke="#0f766e" strokeWidth="2.5" markerEnd="url(#stArrTeal)" />
        <line x1="300" y1="95" x2="300" y2="30" stroke="#0f766e" strokeWidth="2.5" markerEnd="url(#stArrTeal)" />
        <text x="130" y="60" fontSize="12" fontWeight="700" fill="#0f766e">T₁ = W/2</text>
        <text x="310" y="60" fontSize="12" fontWeight="700" fill="#0f766e">T₂ = W/2</text>
        {/* Rigid Beam Body */}
        <rect x="85" y="95" width="250" height="32" rx="4" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
        <circle cx="210" cy="111" r="4" fill="#0f172a" />
        <text x="218" y="114" fontSize="11" fontWeight="600" fill="#0f172a">G (CG)</text>
        {/* Weight vector */}
        <line x1="210" y1="115" x2="210" y2="178" stroke="#e11d48" strokeWidth="2.8" markerEnd="url(#stArrRose)" />
        <text x="220" y="168" fontSize="12" fontWeight="700" fill="#e11d48">W = m·g</text>
        <text x="16" y="188" fontSize="11" fill="#64748b">
          {lang === 'fa' ? 'نمودار جسم آزاد (FBD) — تعادل صلب: ΣFy = T₁ + T₂ - W = 0' : 'Free-Body Diagram: Rigid Equilibrium ΣFy = T₁ + T₂ - W = 0'}
        </text>
      </svg>
    );
  }

  if (type === 'vector_parallelogram') {
    const f1 = params?.F1_kN ?? 40;
    const t1 = ((params?.theta1_deg ?? 30) * Math.PI) / 180;
    const f2 = params?.F2_kN ?? 30;
    const t2 = ((params?.theta2_deg ?? 120) * Math.PI) / 180;
    const f3 = params?.F3_kN ?? 0;
    const t3 = ((params?.theta3_deg ?? -60) * Math.PI) / 180;

    const scale = 65 / Math.max(20, f1, f2, f3, Math.hypot(f1 * Math.cos(t1) + f2 * Math.cos(t2) + f3 * Math.cos(t3), f1 * Math.sin(t1) + f2 * Math.sin(t2) + f3 * Math.sin(t3)));
    const ox = 185;
    const oy = 112;
    const x1 = ox + f1 * Math.cos(t1) * scale;
    const y1 = oy - f1 * Math.sin(t1) * scale;
    const x2 = ox + f2 * Math.cos(t2) * scale;
    const y2 = oy - f2 * Math.sin(t2) * scale;
    const x3 = ox + f3 * Math.cos(t3) * scale;
    const y3 = oy - f3 * Math.sin(t3) * scale;
    const rx = x1 + (x2 - ox) + (f3 > 0 ? x3 - ox : 0);
    const ry = y1 + (y2 - oy) + (f3 > 0 ? y3 - oy : 0);

    return (
      <svg viewBox="0 0 420 210" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="vecSky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
          </marker>
          <marker id="vecAmber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#d97706" />
          </marker>
          <marker id="vecRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        <line x1="35" y1={oy} x2="385" y2={oy} stroke="#cbd5e1" strokeDasharray="4 3" />
        <line x1={ox} y1="18" x2={ox} y2="195" stroke="#cbd5e1" strokeDasharray="4 3" />
        <text x="372" y={oy - 6} fontSize="11" fill="#64748b">+x</text>
        <text x={ox + 6} y="25" fontSize="11" fill="#64748b">+y</text>

        {f1 > 0 && <line x1={ox} y1={oy} x2={x1} y2={y1} stroke="#0284c7" strokeWidth="2.4" markerEnd="url(#vecSky)" />}
        {f2 > 0 && <line x1={ox} y1={oy} x2={x2} y2={y2} stroke="#d97706" strokeWidth="2.4" markerEnd="url(#vecAmber)" />}
        {f3 > 0 && <line x1={ox} y1={oy} x2={x3} y2={y3} stroke="#7c3aed" strokeWidth="2.0" markerEnd="url(#vecSky)" />}
        <line x1={ox} y1={oy} x2={rx} y2={ry} stroke="#e11d48" strokeWidth="3" markerEnd="url(#vecRose)" />

        {f1 > 0 && <text x={x1 + 5} y={y1 - 4} fontSize="11" fontWeight="700" fill="#0284c7">F₁</text>}
        {f2 > 0 && <text x={x2 - 14} y={y2 - 5} fontSize="11" fontWeight="700" fill="#d97706">F₂</text>}
        <text x={rx + 6} y={ry - 4} fontSize="12" fontWeight="700" fill="#e11d48">R = ΣF</text>
        <circle cx={ox} cy={oy} r="3.5" fill="#0f172a" />
      </svg>
    );
  }

  if (type === 'moment_varignon_couple') {
    const x = params?.x_m ?? 3;
    const y = params?.y_m ?? 1.5;
    const px = 110 + Math.max(-60, Math.min(200, x * 45));
    const py = 148 - Math.max(-45, Math.min(95, y * 42));
    return (
      <svg viewBox="0 0 420 200" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="momArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f766e" />
          </marker>
          <marker id="momRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        <line x1="65" y1="148" x2="365" y2="148" stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="110" y1="20" x2="110" y2="178" stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="110" y1="148" x2={px} y2={py} stroke="#0f766e" strokeWidth="2.2" markerEnd="url(#momArr)" />
        <text x={(110 + px) / 2 - 14} y={(148 + py) / 2 - 6} fontSize="11" fontWeight="700" fill="#0f766e">r(x,y)</text>
        <line x1={px} y1={py} x2={px + 42} y2={py} stroke="#0284c7" strokeWidth="2" strokeDasharray="3 2" markerEnd="url(#momArr)" />
        <line x1={px} y1={py} x2={px} y2={py + 44} stroke="#e11d48" strokeWidth="2.2" markerEnd="url(#momRed)" />
        <text x={px + 44} y={py + 4} fontSize="11" fontWeight="700" fill="#0284c7">Fx</text>
        <text x={px + 6} y={py + 42} fontSize="11" fontWeight="700" fill="#e11d48">Fy</text>
        <circle cx="110" cy="148" r="4.5" fill="#0f172a" />
        <text x="92" y="164" fontSize="12" fontWeight="700" fill="#0f172a">O</text>
        <path d="M 134 134 A 26 26 0 1 1 92 126" fill="none" stroke="#d97706" strokeWidth="2" markerEnd="url(#momRed)" />
        <text x="20" y="34" fontSize="11" fontWeight="600" fill="#d97706"><SvgSymText text="M_O = x·Fy − y·Fx" /></text>
      </svg>
    );
  }

  if (type === 'equilibrium_beam_fbd') {
    const L = Math.max(1, params?.L_m ?? 6);
    const a = Math.max(0, Math.min(L, params?.a_m ?? 2));
    const axPos = 70 + (a / L) * 280;
    return (
      <svg viewBox="0 0 420 200" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="eqArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f766e" />
          </marker>
          <marker id="eqLoad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        {/* UDL */}
        <rect x="70" y="68" width="280" height="22" fill="#fee2e2" stroke="#fca5a5" strokeWidth="1" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={i} x1={70 + i * 46.6} y1="68" x2={70 + i * 46.6} y2="95" stroke="#e11d48" strokeWidth="1.5" markerEnd="url(#eqLoad)" />
        ))}
        <text x="200" y="60" fontSize="11" fontWeight="700" fill="#e11d48">w (kN/m)</text>
        {/* Point Load P */}
        <line x1={axPos - 14} y1="30" x2={axPos} y2="96" stroke="#be123c" strokeWidth="2.6" markerEnd="url(#eqLoad)" />
        <text x={axPos - 26} y="25" fontSize="11" fontWeight="700" fill="#be123c">P∠α</text>
        {/* Beam */}
        <rect x="70" y="100" width="280" height="12" rx="2" fill="#94a3b8" stroke="#334155" strokeWidth="1.8" />
        {/* Reactions at A & B */}
        <line x1="25" y1="106" x2="64" y2="106" stroke="#0f766e" strokeWidth="2.2" markerEnd="url(#eqArr)" />
        <text x="20" y="98" fontSize="11" fontWeight="700" fill="#0f766e">Ax</text>
        <line x1="70" y1="158" x2="70" y2="118" stroke="#0f766e" strokeWidth="2.5" markerEnd="url(#eqArr)" />
        <text x="52" y="172" fontSize="11" fontWeight="700" fill="#0f766e">Ay (Pin A)</text>
        <line x1="350" y1="158" x2="350" y2="118" stroke="#0f766e" strokeWidth="2.5" markerEnd="url(#eqArr)" />
        <text x="322" y="172" fontSize="11" fontWeight="700" fill="#0f766e">By (Roller B)</text>
      </svg>
    );
  }

  if (type === 'truss_joint_section') {
    return (
      <svg viewBox="0 0 420 200" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="trLoad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        {/* Truss Members */}
        <line x1="70" y1="150" x2="350" y2="150" stroke="#0284c7" strokeWidth="4" />
        <line x1="70" y1="150" x2="210" y2="55" stroke="#d97706" strokeWidth="4" />
        <line x1="350" y1="150" x2="210" y2="55" stroke="#d97706" strokeWidth="4" />
        <line x1="210" y1="55" x2="210" y2="150" stroke="#94a3b8" strokeWidth="2.2" strokeDasharray="4 3" />
        {/* Section cut */}
        <line x1="152" y1="45" x2="152" y2="178" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="5 4" />
        <text x="115" y="188" fontSize="10.5" fontWeight="700" fill="#e11d48">Section Cut a–a</text>
        {/* External Load */}
        <line x1="210" y1="12" x2="210" y2="48" stroke="#e11d48" strokeWidth="2.8" markerEnd="url(#trLoad)" />
        <text x="218" y="28" fontSize="11.5" fontWeight="700" fill="#e11d48">P = 24 kN</text>
        {/* Joints */}
        {[[70, 150, 'A'], [350, 150, 'B'], [210, 55, 'C'], [210, 150, 'D']].map(([cx, cy, lbl]) => (
          <g key={String(lbl)}>
            <circle cx={Number(cx)} cy={Number(cy)} r="5.5" fill="#fff" stroke="#0f172a" strokeWidth="2" />
            <text x={Number(cx) + 8} y={Number(cy) + 14} fontSize="11" fontWeight="700" fill="#0f172a">{lbl}</text>
          </g>
        ))}
        <text x="242" y="142" fontSize="10.5" fontWeight="700" fill="#0284c7">Tension (T)</text>
        <text x="92" y="90" fontSize="10.5" fontWeight="700" fill="#d97706">Comp. (C)</text>
      </svg>
    );
  }

  if (type === 'frame_two_force_member') {
    return (
      <svg viewBox="0 0 420 200" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="frArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f766e" />
          </marker>
          <marker id="frLoad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        {/* Wall */}
        <line x1="70" y1="30" x2="70" y2="180" stroke="#475569" strokeWidth="5" />
        {/* Beam AB */}
        <line x1="70" y1="62" x2="320" y2="62" stroke="#0284c7" strokeWidth="7" strokeLinecap="round" />
        {/* Two-force strut CB */}
        <line x1="70" y1="162" x2="320" y2="62" stroke="#d97706" strokeWidth="5" strokeLinecap="round" />
        {/* Load P */}
        <line x1="195" y1="16" x2="195" y2="54" stroke="#e11d48" strokeWidth="2.8" markerEnd="url(#frLoad)" />
        <text x="204" y="34" fontSize="11.5" fontWeight="700" fill="#e11d48">P = 30 kN</text>
        {/* Strut compression force */}
        <line x1="278" y1="86" x2="314" y2="70" stroke="#0f766e" strokeWidth="2.4" markerEnd="url(#frArr)" />
        <text x="210" y="138" fontSize="11" fontWeight="700" fill="#d97706"><SvgSymText text="F_BC (Two-Force Strut)" /></text>
        <circle cx="70" cy="62" r="5" fill="#fff" stroke="#0f172a" strokeWidth="2" />
        <circle cx="320" cy="62" r="5" fill="#fff" stroke="#0f172a" strokeWidth="2" />
        <circle cx="70" cy="162" r="5" fill="#fff" stroke="#0f172a" strokeWidth="2" />
        <text x="80" y="54" fontSize="11" fontWeight="700" fill="#0f172a">A (Multi-Force AB)</text>
        <text x="328" y="66" fontSize="11" fontWeight="700" fill="#0f172a">B</text>
        <text x="80" y="172" fontSize="11" fontWeight="700" fill="#0f172a">C</text>
      </svg>
    );
  }

  // friction_incline_wedge
  const theta = Math.max(5, Math.min(55, params?.theta_slope_deg ?? 25));
  return (
    <svg viewBox="0 0 420 200" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
      <defs>
        <marker id="fricTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f766e" />
        </marker>
        <marker id="fricRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
        </marker>
      </defs>
      {/* Horizontal Base */}
      <line x1="40" y1="175" x2="380" y2="175" stroke="#475569" strokeWidth="2.5" />
      <g transform={`translate(90, 175) rotate(${-theta})`}>
        {/* Incline Plane */}
        <line x1="0" y1="0" x2="275" y2="0" stroke="#334155" strokeWidth="3.5" />
        {/* Block */}
        <rect x="110" y="-44" width="66" height="44" rx="4" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
        {/* Normal N */}
        <line x1="143" y1="-22" x2="143" y2="-84" stroke="#0f766e" strokeWidth="2.4" markerEnd="url(#fricTeal)" />
        <text x="150" y="-76" fontSize="11.5" fontWeight="700" fill="#0f766e">N</text>
        {/* Uphill friction f */}
        <line x1="176" y1="-6" x2="232" y2="-6" stroke="#d97706" strokeWidth="2.4" markerEnd="url(#fricTeal)" />
        <text x="218" y="-14" fontSize="11.5" fontWeight="700" fill="#d97706">f ≤ μsN</text>
        {/* Uphill pull P */}
        <line x1="176" y1="-28" x2="242" y2="-28" stroke="#0284c7" strokeWidth="2.4" markerEnd="url(#fricTeal)" />
        <text x="234" y="-34" fontSize="11.5" fontWeight="700" fill="#0284c7">P</text>
      </g>
      {/* Vertical Weight */}
      <text x="35" y="160" fontSize="12" fontWeight="700" fill="#334155">θ = {theta.toFixed(0)}°</text>
      <text x="25" y="28" fontSize="11" fontWeight="700" fill="#e11d48">W = mg (Vertical Down)</text>
    </svg>
  );
};
