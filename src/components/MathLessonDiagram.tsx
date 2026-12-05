import React from 'react';
import { SvgSymText } from './TextbookMath';

export type MathDiagramType =
  | 'math_a_algebra_log'
  | 'math_a_trig_vectors'
  | 'math_a_functions_units'
  | 'math_b_limit_deriv'
  | 'math_b_extrema_beam'
  | 'math_b_integral_dam'
  | 'math_c_polar_surface'
  | 'math_c_gradient_seepage'
  | 'math_c_multiple_flux';

interface MathLessonDiagramProps {
  type: MathDiagramType;
  lang: 'fa' | 'en';
}

export const MathLessonDiagram: React.FC<MathLessonDiagramProps> = ({ type, lang }) => {
  const isFa = lang === 'fa';

  return (
    <div className="w-full rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 p-3 sm:p-4 overflow-x-auto">
      <svg
        viewBox="0 0 640 270"
        className="w-full max-w-[640px] mx-auto h-auto select-none"
        role="img"
        aria-label={type}
      >
        <defs>
          <marker id="mathArrowNavy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#173B59" />
          </marker>
          <marker id="mathArrowGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#D49A42" />
          </marker>
          <marker id="mathArrowTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E" />
          </marker>
        </defs>

        {type === 'math_a_algebra_log' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'مقیاس خطی در برابر مقیاس لگاریتمی (منحنی دانه‌بندی خاک و بزرگی زلزله)' : 'Linear vs. Logarithmic Scale (Soil Gradation & Earthquake Magnitude)'}
            </text>
            {/* Axes */}
            <line x1="70" y1="220" x2="590" y2="220" stroke="#64748B" strokeWidth="1.5" markerEnd="url(#mathArrowNavy)" />
            <line x1="70" y1="220" x2="70" y2="45" stroke="#64748B" strokeWidth="1.5" markerEnd="url(#mathArrowNavy)" />
            {/* Log grid lines */}
            {[
              { x: 110, label: '0.01 mm' },
              { x: 220, label: '0.1 mm' },
              { x: 330, label: '1.0 mm' },
              { x: 440, label: '10 mm' },
              { x: 550, label: '100 mm' },
            ].map((tick) => (
              <g key={tick.label}>
                <line x1={tick.x} y1="55" x2={tick.x} y2="220" stroke="#CBD5E1" strokeDasharray="3 3" />
                <text x={tick.x} y="238" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-mono">
                  {tick.label}
                </text>
              </g>
            ))}
            {/* S-shaped soil gradation curve */}
            <path
              d="M 110 212 C 180 208, 255 182, 330 132 C 395 88, 455 62, 540 58"
              fill="none"
              stroke="#173B59"
              strokeWidth="3"
            />
            {/* Key points D10, D30, D60 */}
            <circle cx="245" cy="186" r="4.5" fill="#D49A42" />
            <text x="253" y="198" className="fill-[#B45309] dark:fill-[#E1AE5F] text-[11px] font-bold">
              <SvgSymText text="D_10 (10%)" />
            </text>
            <circle cx="356" cy="116" r="4.5" fill="#0F766E" />
            <text x="364" y="114" className="fill-teal-700 dark:fill-teal-300 text-[11px] font-bold">
              <SvgSymText text="D_60 (60%)" />
            </text>
            <text x="28" y="135" transform="rotate(-90 28 135)" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
              {isFa ? 'درصد عبوری (%)' : 'Percent Passing (%)'}
            </text>
            <text x="330" y="258" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
              {isFa ? 'قطر دانه در مقیاس log₁₀(d) — هر گام برابر ×۱۰' : 'Particle diameter on log₁₀(d) scale (each decade = ×10)'}
            </text>
          </>
        )}

        {type === 'math_a_trig_vectors' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'تجزیه بردار نیروی مهاربند مایل به مؤلفه‌های افقی و قائم' : 'Resolving an Inclined Brace Force into Orthogonal Components'}
            </text>
            <line x1="90" y1="215" x2="540" y2="215" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#mathArrowNavy)" />
            <line x1="120" y1="230" x2="120" y2="48" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#mathArrowNavy)" />
            {/* Main vector F */}
            <line x1="120" y1="215" x2="430" y2="75" stroke="#173B59" strokeWidth="3.2" markerEnd="url(#mathArrowNavy)" />
            {/* Horizontal component Fx */}
            <line x1="120" y1="215" x2="430" y2="215" stroke="#0F766E" strokeWidth="2.8" markerEnd="url(#mathArrowTeal)" />
            {/* Vertical component Fy */}
            <line x1="430" y1="215" x2="430" y2="75" stroke="#D49A42" strokeWidth="2.8" strokeDasharray="6 4" markerEnd="url(#mathArrowGold)" />
            {/* Angle arc */}
            <path d="M 185 215 A 65 65 0 0 0 179 188" fill="none" stroke="#D49A42" strokeWidth="2" />
            <text x="196" y="205" className="fill-[#B45309] dark:fill-[#E1AE5F] text-[12px] font-bold">θ = 30°</text>
            <text x="260" y="130" className="fill-[#173B59] dark:fill-slate-100 text-[12.5px] font-bold">
              F = 100 kN
            </text>
            <text x="275" y="236" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[12px] font-bold">
              <SvgSymText text="F_x = F cos(θ) = 86.6 kN" />
            </text>
            <text x="445" y="150" className="fill-[#B45309] dark:fill-[#E1AE5F] text-[12px] font-bold">
              <SvgSymText text="F_y = F sin(θ) = 50.0 kN" />
            </text>
            <text x="108" y="60" className="fill-slate-500 text-[11px] font-mono">y</text>
            <text x="536" y="232" className="fill-slate-500 text-[11px] font-mono">x</text>
          </>
        )}

        {type === 'math_a_functions_units' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'مفهوم تابع مهندسی (تنش بر حسب کرنش) و سازگاری یکاهای SI' : 'Engineering Function Mapping (Stress vs. Strain) & SI Consistency'}
            </text>
            {/* Input box */}
            <rect x="45" y="75" width="155" height="90" rx="12" fill="#E2E8F0" className="dark:fill-slate-800" stroke="#173B59" strokeWidth="1.5" />
            <text x="122" y="106" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[12px] font-bold">
              {isFa ? 'ورودی (دامنه)' : 'Input (Domain)'}
            </text>
            <text x="122" y="128" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[12px] font-mono">
              ε = ΔL / L (mm/mm)
            </text>
            <text x="122" y="148" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10.5px]">
              0 ≤ ε ≤ 0.002
            </text>
            {/* Function machine */}
            <line x1="200" y1="120" x2="245" y2="120" stroke="#D49A42" strokeWidth="2.5" markerEnd="url(#mathArrowGold)" />
            <rect x="250" y="65" width="145" height="110" rx="14" fill="#173B59" />
            <text x="322" y="103" textAnchor="middle" className="fill-[#E1AE5F] text-[12px] font-bold">
              {isFa ? 'قاعده تابع (قانون هوک)' : 'Function Rule'}
            </text>
            <text x="322" y="128" textAnchor="middle" className="fill-white text-[14px] font-mono font-bold">
              σ(ε) = E · ε
            </text>
            <text x="322" y="152" textAnchor="middle" className="fill-slate-200 text-[10.5px] font-mono">
              E = 200,000 MPa
            </text>
            <line x1="395" y1="120" x2="440" y2="120" stroke="#D49A42" strokeWidth="2.5" markerEnd="url(#mathArrowGold)" />
            {/* Output box */}
            <rect x="445" y="75" width="155" height="90" rx="12" fill="#CCFBF1" className="dark:fill-teal-950/60" stroke="#0F766E" strokeWidth="1.5" />
            <text x="522" y="106" textAnchor="middle" className="fill-teal-900 dark:fill-teal-200 text-[12px] font-bold">
              {isFa ? 'خروجی یکتا (برد)' : 'Unique Output (Range)'}
            </text>
            <text x="522" y="128" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[12px] font-mono">
              σ (MPa = N/mm²)
            </text>
            <text x="522" y="148" textAnchor="middle" className="fill-teal-700 dark:fill-teal-400 text-[10.5px]">
              1 MPa = 1000 kN/m²
            </text>
            {/* Unit strip */}
            <rect x="85" y="200" width="470" height="44" rx="10" fill="#FEF3C7" className="dark:fill-amber-950/40" stroke="#D49A42" strokeWidth="1.2" />
            <text x="320" y="226" textAnchor="middle" className="fill-amber-900 dark:fill-amber-200 text-[11.5px] font-semibold">
              {isFa ? 'کنترل ابعادی: [MPa] × [بی‌بعد] = [MPa] ✓  |  هرگز kN را با N یا m را با mm بدون تبدیل مخلوط نکنید!' : 'Dimensional check: [MPa] × [1] = [MPa] ✓ | Never mix kN/N or m/mm without explicit conversion!'}
            </text>
          </>
        )}

        {type === 'math_b_limit_deriv' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'همگرایی خط قاطع به خط مماس: شیب نمودار لنگر = نیروی برشی V(x)' : 'Secant-to-Tangent Convergence: Slope of Moment Curve = Shear V(x)'}
            </text>
            <line x1="70" y1="220" x2="585" y2="220" stroke="#64748B" strokeWidth="1.5" markerEnd="url(#mathArrowNavy)" />
            <line x1="70" y1="220" x2="70" y2="42" stroke="#64748B" strokeWidth="1.5" markerEnd="url(#mathArrowNavy)" />
            {/* Parabola M(x) */}
            <path d="M 90 220 Q 320 15, 550 220" fill="none" stroke="#173B59" strokeWidth="3" />
            {/* Secant line */}
            <line x1="170" y1="156" x2="410" y2="116" stroke="#D49A42" strokeWidth="2" strokeDasharray="6 4" />
            {/* Tangent line at x0 */}
            <line x1="125" y1="196" x2="310" y2="68" stroke="#0F766E" strokeWidth="2.5" />
            {/* Points */}
            <circle cx="195" cy="147" r="5" fill="#0F766E" />
            <circle cx="370" cy="123" r="5" fill="#D49A42" />
            <text x="195" y="134" textAnchor="end" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-bold">P(x₀, M(x₀))</text>
            <text x="378" y="114" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">Q(x₀+Δx)</text>
            <text x="480" y="75" className="fill-teal-700 dark:fill-teal-300 text-[11.5px] font-bold">
              {isFa ? 'خط مماس: V = dM/dx' : 'Tangent: V = dM/dx'}
            </text>
            <text x="480" y="95" className="fill-amber-700 dark:fill-amber-300 text-[11px]">
              {isFa ? 'خط قاطع: ΔM/Δx (با Δx→0)' : 'Secant: ΔM/Δx (as Δx→0)'}
            </text>
            <text x="572" y="238" className="fill-slate-500 text-[11px] font-mono">x (m)</text>
            <text x="28" y="130" transform="rotate(-90 28 130)" textAnchor="middle" className="fill-slate-500 text-[11px] font-mono">M(x) kN·m</text>
          </>
        )}

        {type === 'math_b_extrema_beam' && (
          <>
            <text x="320" y="20" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'کاربرد مشتق در تیر: محل صفرشدن برش V(x)=0 دقیقاً محل لنگر بیشینه M_max است' : 'Extrema in Beams: Zero Shear V(x)=0 Pinpoints Maximum Moment M_max'}
            </text>
            {/* Shear V(x) top */}
            <line x1="90" y1="95" x2="550" y2="95" stroke="#64748B" strokeWidth="1.2" />
            <path d="M 110 55 L 530 135" fill="none" stroke="#0F766E" strokeWidth="2.8" />
            <polygon points="110,95 110,55 320,95" fill="#0F766E" fillOpacity="0.14" />
            <polygon points="320,95 530,95 530,135" fill="#D49A42" fillOpacity="0.16" />
            <circle cx="320" cy="95" r="4.5" fill="#DC2626" />
            <text x="115" y="50" className="fill-teal-700 dark:fill-teal-300 text-[11px] font-bold">V(x) = +20 kN</text>
            <text x="528" y="148" textAnchor="end" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">V(x) = -20 kN</text>
            <text x="330" y="86" className="fill-rose-600 dark:fill-rose-400 text-[11px] font-bold">V(5) = 0</text>
            {/* Vertical alignment line */}
            <line x1="320" y1="55" x2="320" y2="238" stroke="#DC2626" strokeWidth="1.4" strokeDasharray="4 4" />
            {/* Moment M(x) bottom */}
            <line x1="90" y1="238" x2="550" y2="238" stroke="#64748B" strokeWidth="1.2" />
            <path d="M 110 238 Q 320 132, 530 238" fill="#173B59" fillOpacity="0.12" stroke="#173B59" strokeWidth="2.8" />
            <circle cx="320" cy="185" r="5" fill="#DC2626" />
            <line x1="255" y1="185" x2="385" y2="185" stroke="#DC2626" strokeWidth="1.8" />
            <text x="320" y="175" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11.5px] font-bold">
              <SvgSymText text="M_max = 50 kN·m (مماس افقی)" />
            </text>
          </>
        )}

        {type === 'math_b_integral_dam' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'تفسیر انتگرال معین: جمع مستطیل‌های ریمان و نیروی هیدرواستاتیک سد' : 'Definite Integral: Riemann Rectangles & Hydrostatic Dam Thrust'}
            </text>
            {/* Left panel: Riemann sums */}
            <line x1="45" y1="220" x2="300" y2="220" stroke="#64748B" strokeWidth="1.4" />
            <line x1="45" y1="220" x2="45" y2="55" stroke="#64748B" strokeWidth="1.4" />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const x = 60 + i * 36;
              const h = 22 + i * 24;
              return (
                <rect
                  key={i}
                  x={x}
                  y={220 - h}
                  width="36"
                  height={h}
                  fill="#0F766E"
                  fillOpacity="0.22"
                  stroke="#0F766E"
                  strokeWidth="1.2"
                />
              );
            })}
            <path d="M 60 210 Q 170 165, 276 64" fill="none" stroke="#173B59" strokeWidth="2.6" />
            <text x="170" y="246" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[11px] font-semibold">
              {isFa ? 'جمع ریمان: Σ f(xᵢ)Δx → ∫ f(x)dx' : 'Riemann Sum: Σ f(xᵢ)Δx → ∫ f(x)dx'}
            </text>

            {/* Right panel: Hydrostatic wedge on dam */}
            <polygon points="485,60 540,60 580,220 485,220" fill="#CBD5E1" className="dark:fill-slate-700" stroke="#334155" strokeWidth="1.8" />
            <polygon points="485,75 485,220 365,220" fill="#0284C7" fillOpacity="0.24" stroke="#0284C7" strokeWidth="2" />
            {[95, 130, 165, 200].map((y, idx) => (
              <line
                key={y}
                x1={460 - idx * 24}
                y1={y}
                x2="482"
                y2={y}
                stroke="#0284C7"
                strokeWidth="2"
                markerEnd="url(#mathArrowNavy)"
              />
            ))}
            <text x="415" y="132" textAnchor="middle" className="fill-[#173B59] dark:fill-sky-300 text-[11px] font-bold">
              p(y) = γy
            </text>
            <text x="460" y="246" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[11px] font-semibold">
              {isFa ? 'نیروی کل سد: F = ∫₀ᴴ γy dy = ½γH²' : 'Total Thrust: F = ∫₀ᴴ γy dy = ½γH²'}
            </text>
          </>
        )}

        {type === 'math_c_polar_surface' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'مختصات قطبی پیرامون تونل دایره‌ای (r, θ) و سطح چندمتغیره z(x,y)' : 'Polar Coordinates Around a Circular Tunnel (r, θ) & Multivariable Surface'}
            </text>
            {/* Polar Tunnel */}
            <circle cx="185" cy="142" r="78" fill="#E2E8F0" fillOpacity="0.45" stroke="#64748B" strokeDasharray="4 4" />
            <circle cx="185" cy="142" r="42" fill="#FFFFFF" className="dark:fill-[#0B1722]" stroke="#173B59" strokeWidth="2.6" />
            <line x1="90" y1="142" x2="285" y2="142" stroke="#94A3B8" strokeWidth="1.2" />
            <line x1="185" y1="50" x2="185" y2="232" stroke="#94A3B8" strokeWidth="1.2" />
            <line x1="185" y1="142" x2="245" y2="94" stroke="#D49A42" strokeWidth="2.5" markerEnd="url(#mathArrowGold)" />
            <circle cx="245" cy="94" r="4" fill="#D49A42" />
            <text x="252" y="88" className="fill-[#B45309] dark:fill-[#E1AE5F] text-[11px] font-bold">(r, θ)</text>
            <text x="185" y="250" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
              x = r cosθ , y = r sinθ
            </text>

            {/* Right: Contour surface */}
            {[82, 62, 42, 22].map((rx, idx) => (
              <ellipse
                key={rx}
                cx="465"
                cy="142"
                rx={rx}
                ry={rx * 0.62}
                fill="#0F766E"
                fillOpacity={0.08 + idx * 0.07}
                stroke="#0F766E"
                strokeWidth="1.6"
              />
            ))}
            <circle cx="465" cy="142" r="3.5" fill="#173B59" />
            <text x="465" y="250" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px]">
              {isFa ? 'خطوط تراز z(x,y) = c (نقشه توپوگرافی / نشست پی)' : 'Level Contours z(x,y) = c (Terrain / Settlement)'}
            </text>
          </>
        )}

        {type === 'math_c_gradient_seepage' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'تعامد بردار گرادیان ∇h بر خطوط هم‌پتانسیل (جریان نشت دارسی در خاک)' : 'Gradient Orthogonality to Equipotential Contours (Darcy Seepage)'}
            </text>
            {/* Equipotential curves */}
            {[115, 200, 290, 385, 480].map((x, idx) => (
              <g key={x}>
                <path
                  d={`M ${x} 52 Q ${x + 35} 140, ${x - 10} 225`}
                  fill="none"
                  stroke="#173B59"
                  strokeWidth="2"
                  strokeDasharray={idx === 2 ? undefined : '5 3'}
                />
                <text x={x} y="242" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-mono">
                  h={20 - idx * 3}m
                </text>
              </g>
            ))}
            {/* Flow lines perpendicular (-grad h) */}
            <path d="M 110 105 C 215 112, 340 116, 495 110" fill="none" stroke="#0F766E" strokeWidth="2.6" markerEnd="url(#mathArrowTeal)" />
            <path d="M 105 170 C 215 178, 340 176, 485 168" fill="none" stroke="#0F766E" strokeWidth="2.6" markerEnd="url(#mathArrowTeal)" />
            {/* +grad h arrow pointing opposite */}
            <line x1="304" y1="114" x2="232" y2="112" stroke="#D49A42" strokeWidth="3" markerEnd="url(#mathArrowGold)" />
            <circle cx="304" cy="114" r="4.5" fill="#D49A42" />
            <text x="245" y="96" textAnchor="middle" className="fill-[#B45309] dark:fill-[#E1AE5F] text-[11.5px] font-bold">
              +∇h ({isFa ? 'بیشترین افزایش هد' : 'steepest rise'})
            </text>
            <text x="418" y="98" textAnchor="middle" className="fill-teal-700 dark:fill-teal-300 text-[11.5px] font-bold">
              v = -k∇h ({isFa ? 'مسیر جریان آب' : 'seepage flow'})
            </text>
          </>
        )}

        {type === 'math_c_multiple_flux' && (
          <>
            <text x="320" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[13px] font-bold">
              {isFa ? 'نگاشت ژاکوبین المان FEM و قضیه دیورژانس گاوس (شار حجم کنترل)' : 'FEM Jacobian Element Mapping & Gauss Divergence Control Volume'}
            </text>
            {/* Reference element -> Physical distorted element */}
            <rect x="55" y="85" width="90" height="90" fill="#173B59" fillOpacity="0.12" stroke="#173B59" strokeWidth="2" />
            <text x="100" y="134" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[11.5px] font-mono">dξ dη</text>
            <line x1="155" y1="130" x2="205" y2="130" stroke="#D49A42" strokeWidth="2.5" markerEnd="url(#mathArrowGold)" />
            <text x="180" y="118" textAnchor="middle" className="fill-[#B45309] dark:fill-[#E1AE5F] text-[11px] font-bold">det(J)</text>
            <polygon points="220,92 315,75 300,180 212,168" fill="#0F766E" fillOpacity="0.16" stroke="#0F766E" strokeWidth="2" />
            <text x="262" y="134" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[11px] font-mono">dx dy = |J|dξdη</text>

            {/* Right: Control volume Gauss Divergence */}
            <rect x="415" y="80" width="120" height="100" rx="14" fill="#0284C7" fillOpacity="0.14" stroke="#173B59" strokeWidth="2.2" />
            <line x1="365" y1="130" x2="410" y2="130" stroke="#0F766E" strokeWidth="2.5" markerEnd="url(#mathArrowTeal)" />
            <line x1="538" y1="130" x2="588" y2="130" stroke="#D49A42" strokeWidth="2.5" markerEnd="url(#mathArrowGold)" />
            <line x1="475" y1="78" x2="475" y2="48" stroke="#D49A42" strokeWidth="2.2" markerEnd="url(#mathArrowGold)" />
            <text x="475" y="134" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[12px] font-bold">
              ∭ (∇·F) dV
            </text>
            <text x="475" y="208" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[11px] font-semibold">
              {isFa ? 'شار خروجی سطحی = ∬ F·n dS' : 'Surface Flux = ∬ F·n dS'}
            </text>
          </>
        )}
      </svg>
    </div>
  );
};
