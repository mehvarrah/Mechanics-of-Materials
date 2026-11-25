import React from 'react';
import type { LessonDiagramType } from '../data/university_lessons_types';
import { SvgSymText } from './TextbookMath';

interface StructuralDiagramProps {
  type: LessonDiagramType;
  params?: Record<string, number | string>;
  lang?: 'fa' | 'en';
}

export const StructuralDiagram: React.FC<StructuralDiagramProps> = ({
  type,
  params,
  lang = 'fa',
}) => {
  if (type === 'struct_determinacy') {
    return (
      <svg viewBox="0 0 420 210" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
        {/* Top: Determinate beam r=3 */}
        <text x="16" y="22" fontSize="11" fontWeight="700" fill="#0f766e">
          {lang === 'fa' ? '۱. معین استاتیکی (r = 3, Ds = 0)' : '1. Statically Determinate (r = 3, Ds = 0)'}
        </text>
        <line x1="40" y1="54" x2="360" y2="54" stroke="#334155" strokeWidth="4" />
        <polygon points="40,54 32,70 48,70" fill="#0f766e" />
        <circle cx="360" cy="61" r="6" fill="#0284c7" />
        <line x1="346" y1="70" x2="374" y2="70" stroke="#64748b" strokeWidth="2" />
        <text x="54" y="45" fontSize="10" fill="#64748b">Pin (Rx, Ry)</text>
        <text x="305" y="45" fontSize="10" fill="#64748b">Roller (Ry)</text>

        {/* Middle: Indeterminate frame Ds = 3 */}
        <text x="16" y="106" fontSize="11" fontWeight="700" fill="#0284c7">
          {lang === 'fa' ? '۲. نامعین از درجه ۳ (3m + r - 3j = 3)' : '2. Indeterminate Frame (Ds = 3m + r - 3j = 3)'}
        </text>
        <polyline points="80,178 80,124 220,124 220,178" fill="none" stroke="#0284c7" strokeWidth="4" />
        <line x1="65" y1="180" x2="95" y2="180" stroke="#334155" strokeWidth="3" />
        <line x1="205" y1="180" x2="235" y2="180" stroke="#334155" strokeWidth="3" />
        <text x="96" y="142" fontSize="10" fill="#0284c7">m=3, j=4, r=6</text>

        {/* Bottom right: Unstable parallel rollers */}
        <text x="255" y="128" fontSize="10" fontWeight="700" fill="#e11d48">
          {lang === 'fa' ? 'ناپایدار هندسی' : 'Geometrically Unstable'}
        </text>
        <line x1="265" y1="156" x2="385" y2="156" stroke="#e11d48" strokeWidth="3.5" />
        <circle cx="275" cy="163" r="5" fill="#e11d48" />
        <circle cx="375" cy="163" r="5" fill="#e11d48" />
        <text x="276" y="182" fontSize="9.5" fill="#e11d48">ΣFx ≠ 0 (3 Rollers)</text>
      </svg>
    );
  }

  if (type === 'struct_force_method') {
    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="fmRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
          <marker id="fmTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f766e" />
          </marker>
        </defs>
        {/* Top: Primary system under real load -> Delta_10 */}
        <rect x="30" y="30" width="8" height="44" fill="#334155" />
        <line x1="38" y1="52" x2="345" y2="52" stroke="#334155" strokeWidth="3.5" />
        <path d="M 38 52 Q 210 56 345 84" fill="none" stroke="#e11d48" strokeWidth="2.2" strokeDasharray="5 3" />
        <line x1="345" y1="52" x2="345" y2="82" stroke="#e11d48" strokeWidth="2" markerEnd="url(#fmRed)" />
        <text x="150" y="42" fontSize="11" fontWeight="700" fill="#e11d48">w (Real Load)</text>
        <text x="352" y="74" fontSize="11" fontWeight="700" fill="#e11d48">Δ₁₀</text>

        {/* Bottom: Unit redundant X1 = 1 -> f_11 */}
        <rect x="30" y="122" width="8" height="44" fill="#334155" />
        <line x1="38" y1="144" x2="345" y2="144" stroke="#334155" strokeWidth="3.5" />
        <path d="M 38 144 Q 210 140 345 112" fill="none" stroke="#0f766e" strokeWidth="2.2" strokeDasharray="5 3" />
        <line x1="345" y1="168" x2="345" y2="147" stroke="#0f766e" strokeWidth="2.5" markerEnd="url(#fmTeal)" />
        <text x="352" y="164" fontSize="11" fontWeight="700" fill="#0f766e">X₁ = 1</text>
        <text x="352" y="120" fontSize="11" fontWeight="700" fill="#0f766e">f₁₁</text>
        <text x="16" y="194" fontSize="10.5" fontWeight="600" fill="#475569">
          {lang === 'fa' ? 'سازگاری تغییرشکل: Δ₁₀ + f₁₁ · X₁ = 0' : 'Compatibility Equation: Δ₁₀ + f₁₁ · X₁ = 0'}
        </text>
      </svg>
    );
  }

  if (type === 'struct_disp_method') {
    return (
      <svg viewBox="0 0 420 200" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="dmSky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
          </marker>
        </defs>
        <rect x="32" y="70" width="8" height="50" fill="#334155" />
        <rect x="380" y="70" width="8" height="50" fill="#334155" />
        <line x1="40" y1="95" x2="380" y2="95" stroke="#334155" strokeWidth="3.5" />
        <polygon points="210,95 202,113 218,113" fill="#0284c7" />
        <path d="M 40 95 Q 125 96 210 95 Q 295 94 380 95" fill="none" stroke="#94a3b8" strokeWidth="1" />
        {/* Rotated tangent curve at B */}
        <path d="M 40 95 Q 130 120 210 95 Q 290 70 380 95" fill="none" stroke="#0284c7" strokeWidth="2.4" strokeDasharray="5 3" />
        <path d="M 192 84 A 20 20 0 0 1 228 84" fill="none" stroke="#e11d48" strokeWidth="2" markerEnd="url(#dmSky)" />
        <text x="196" y="72" fontSize="12" fontWeight="700" fill="#e11d48"><SvgSymText text="θ_B (DOF)" /></text>
        <text x="48" y="84" fontSize="10.5" fill="#475569">A (Fixed)</text>
        <text x="330" y="84" fontSize="10.5" fill="#475569">C (Fixed)</text>
        <text x="18" y="176" fontSize="11" fontWeight="600" fill="#0f766e">
          <SvgSymText text="[K] · {d} = {F}  →  K_BB · θ_B = M_0  (4EI/L₁ + 4EI/L₂)" />
        </text>
      </svg>
    );
  }

  if (type === 'struct_slope_deflection') {
    const L1 = Number(params?.L1_m ?? 6);
    const L2 = Number(params?.L2_m ?? 5);
    const dB = Number(params?.deltaB_mm ?? 0);
    const supC = params?.supportC === 'pinned' ? 'pinned' : 'fixed';
    const settlePx = Math.max(-18, Math.min(24, dB * 0.6));

    return (
      <svg viewBox="0 0 420 210" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="sdArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#e11d48" />
          </marker>
        </defs>
        {/* Reference axis */}
        <line x1="40" y1="88" x2="380" y2="88" stroke="#cbd5e1" strokeDasharray="4 3" />
        {/* Fixed A */}
        <rect x="32" y="64" width="8" height="48" fill="#334155" />
        {/* Support C */}
        {supC === 'fixed' ? (
          <rect x="380" y="64" width="8" height="48" fill="#334155" />
        ) : (
          <circle cx="380" cy="96" r="7" fill="#0284c7" />
        )}
        {/* Deformed / chord beam lines with optional settlement deltaB */}
        <line x1="40" y1="88" x2="220" y2={88 + settlePx} stroke="#0f766e" strokeWidth="3.5" />
        <line x1="220" y1={88 + settlePx} x2="380" y2="88" stroke="#0284c7" strokeWidth="3.5" />
        {/* Roller B */}
        <circle cx="220" cy={96 + settlePx} r="7" fill="#d97706" />
        {Math.abs(dB) > 0.1 && (
          <>
            <line x1="220" y1="88" x2="220" y2={88 + settlePx} stroke="#e11d48" strokeWidth="2" markerEnd="url(#sdArr)" />
            <text x="228" y={88 + settlePx / 2 + 4} fontSize="10" fontWeight="700" fill="#e11d48">ΔB={dB}mm</text>
          </>
        )}
        {/* Loads indicator */}
        <text x="108" y="72" fontSize="10.5" fontWeight="700" fill="#0f766e">AB (L₁={L1}m, w₁)</text>
        <text x="270" y="72" fontSize="10.5" fontWeight="700" fill="#0284c7">BC (L₂={L2}m, P₂)</text>
        <text x="48" y="138" fontSize="10" fill="#475569"><SvgSymText text="M_AB" /></text>
        <text x="180" y="138" fontSize="10" fill="#475569"><SvgSymText text="M_BA | M_BC" /></text>
        <text x="342" y="138" fontSize="10" fill="#475569"><SvgSymText text={supC === 'pinned' ? 'M_CB=0' : 'M_CB'} /></text>
        <text x="16" y="185" fontSize="10.5" fontWeight="600" fill="#0f766e">
          <SvgSymText text="M_ij = (2EI/L)(2θ_i + θ_j - 3ψ_ij) + FEM_ij  (CCW +)" />
        </text>
      </svg>
    );
  }

  if (type === 'struct_moment_dist') {
    return (
      <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
        <defs>
          <marker id="mdArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#7c3aed" />
          </marker>
        </defs>
        <rect x="34" y="68" width="8" height="44" fill="#334155" />
        <rect x="378" y="68" width="8" height="44" fill="#334155" />
        <line x1="42" y1="90" x2="378" y2="90" stroke="#334155" strokeWidth="3.5" />
        <polygon points="210,90 202,107 218,107" fill="#d97706" />

        {/* Distribution boxes around joint B */}
        <rect x="135" y="42" width="66" height="24" rx="5" fill="#e0f2fe" stroke="#0284c7" />
        <text x="145" y="58" fontSize="10.5" fontWeight="700" fill="#0369a1"><SvgSymText text="DF_BA" /></text>
        <rect x="219" y="42" width="66" height="24" rx="5" fill="#dcfce7" stroke="#15803d" />
        <text x="229" y="58" fontSize="10.5" fontWeight="700" fill="#15803d"><SvgSymText text="DF_BC" /></text>

        {/* Carry-over curved arrows */}
        <path d="M 168 116 Q 105 150 48 116" fill="none" stroke="#7c3aed" strokeWidth="2" markerEnd="url(#mdArr)" />
        <path d="M 252 116 Q 315 150 372 116" fill="none" stroke="#7c3aed" strokeWidth="2" markerEnd="url(#mdArr)" />
        <text x="72" y="148" fontSize="10" fontWeight="700" fill="#7c3aed">COF = 0.5 → A</text>
        <text x="275" y="148" fontSize="10" fontWeight="700" fill="#7c3aed">COF = 0.5 → C</text>
        <text x="24" y="186" fontSize="10.5" fill="#475569">
          <SvgSymText text={lang === 'fa' ? 'DF_BA + DF_BC = 1.0 · لنگر متعادل‌کننده = -DF · ΔM_B' : 'DF_BA + DF_BC = 1.0 · Balanced Moment = -DF · ΔM_B'} />
        </text>
      </svg>
    );
  }

  if (type === 'struct_influence_line') {
    const L = Math.max(1, Number(params?.L_m ?? 12));
    const x0 = Math.max(0.5, Math.min(L - 0.5, Number(params?.x0_m ?? 4)));
    const ratio = x0 / L;
    const x0Px = 40 + ratio * 330;

    // Peak heights scaled cleanly
    const vNegPx = ratio * 34;
    const vPosPx = (1 - ratio) * 34;

    return (
      <svg viewBox="0 0 420 225" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
        {/* Top Beam */}
        <line x1="40" y1="30" x2="370" y2="30" stroke="#334155" strokeWidth="3.5" />
        <polygon points="40,30 34,42 46,42" fill="#0f766e" />
        <circle cx="370" cy="36" r="5" fill="#0284c7" />
        <line x1={x0Px} y1="16" x2={x0Px} y2="210" stroke="#94a3b8" strokeDasharray="3 3" />
        <text x={x0Px - 12} y="14" fontSize="10" fontWeight="700" fill="#e11d48">x₀={x0}m</text>

        {/* IL(V_x0) */}
        <line x1="40" y1="88" x2="370" y2="88" stroke="#cbd5e1" strokeWidth="1.2" />
        <polygon points={`40,88 ${x0Px},88 ${x0Px},${88 + vNegPx}`} fill="#fecdd3" fillOpacity="0.65" stroke="#e11d48" strokeWidth="1.8" />
        <polygon points={`${x0Px},88 ${x0Px},${88 - vPosPx} 370,88`} fill="#bbf7d0" fillOpacity="0.7" stroke="#0f766e" strokeWidth="1.8" />
        <text x="14" y="84" fontSize="10" fontWeight="700" fill="#0f766e">IL(V)</text>
        <text x={x0Px + 5} y={88 - vPosPx + 10} fontSize="9.5" fontWeight="700" fill="#0f766e">+{(1 - ratio).toFixed(2)}</text>
        <text x={x0Px - 36} y={88 + vNegPx + 4} fontSize="9.5" fontWeight="700" fill="#e11d48">-{ratio.toFixed(2)}</text>

        {/* IL(M_x0) */}
        <line x1="40" y1="184" x2="370" y2="184" stroke="#cbd5e1" strokeWidth="1.2" />
        <polygon points={`40,184 ${x0Px},140 370,184`} fill="#bae6fd" fillOpacity="0.65" stroke="#0284c7" strokeWidth="2" />
        <text x="12" y="176" fontSize="10" fontWeight="700" fill="#0284c7">IL(M)</text>
        <text x={x0Px + 6} y="148" fontSize="10" fontWeight="700" fill="#0284c7">
          {((x0 * (L - x0)) / L).toFixed(2)} m
        </text>
      </svg>
    );
  }

  // struct_3d_space
  return (
    <svg viewBox="0 0 420 205" className="w-full h-auto rounded-xl bg-white dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800">
      <defs>
        <marker id="spArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
        </marker>
      </defs>
      {/* 3D isometric space frame bay */}
      <polygon points="105,65 255,40 325,78 175,103" fill="#e0f2fe" fillOpacity="0.4" stroke="#0284c7" strokeWidth="2.4" />
      <line x1="105" y1="65" x2="105" y2="165" stroke="#334155" strokeWidth="2.5" />
      <line x1="175" y1="103" x2="175" y2="185" stroke="#0f766e" strokeWidth="2.8" />
      <line x1="325" y1="78" x2="325" y2="160" stroke="#334155" strokeWidth="2.5" />
      <line x1="255" y1="40" x2="255" y2="122" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="4 3" />

      {/* 6-DOF triad at node */}
      <line x1="175" y1="103" x2="220" y2="103" stroke="#e11d48" strokeWidth="2" markerEnd="url(#spArr)" />
      <line x1="175" y1="103" x2="175" y2="60" stroke="#0f766e" strokeWidth="2" markerEnd="url(#spArr)" />
      <line x1="175" y1="103" x2="145" y2="128" stroke="#d97706" strokeWidth="2" markerEnd="url(#spArr)" />
      <text x="223" y="106" fontSize="10" fontWeight="700" fill="#e11d48">ux, θx</text>
      <text x="180" y="64" fontSize="10" fontWeight="700" fill="#0f766e">uy, θy</text>
      <text x="115" y="138" fontSize="10" fontWeight="700" fill="#d97706">uz, θz</text>
      <text x="20" y="194" fontSize="10.5" fontWeight="600" fill="#475569">
        {lang === 'fa' ? 'گره فضایی ۶ درجه آزادی (6 DOF/Node → ماتریس موضعی 12×12)' : '3D Frame Node: 6 DOFs/Node → 12×12 Element Stiffness'}
      </text>
    </svg>
  );
};
