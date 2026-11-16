/**
 * Validated Engineering Calculators Engine (Mechanics of Materials).
 * Pure, framework-independent mathematical functions for all 15 engineering calculators.
 * Returns structured results, KaTeX-ready derivation steps, assumption warnings, and input error messages.
 */

export interface CalcStep {
  labelFa: string;
  labelEn: string;
  eqLatex: string;
}

export interface CalcResultItem {
  id: string;
  labelFa: string;
  labelEn: string;
  value: number;
  unit: string;
  decimals?: number;
  highlight?: boolean;
}

export interface CalcOutput {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  warningsFa: string[];
  warningsEn: string[];
  results: CalcResultItem[];
  steps: CalcStep[];
}

function fail(errorFa: string, errorEn: string): CalcOutput {
  return { ok: false, errorFa, errorEn, warningsFa: [], warningsEn: [], results: [], steps: [] };
}

function fmt(v: number, d = 2): string {
  if (!Number.isFinite(v)) return '—';
  const abs = Math.abs(v);
  if (abs > 0 && abs < 0.001) return v.toExponential(3);
  return v.toFixed(d);
}

// 1. Axial Stress Calculator
export function calcAxialStress(P_kN: number, A_mm2: number, dHole_mm: number, t_mm: number): CalcOutput {
  if (A_mm2 <= 0) return fail('مساحت مقطع A باید بزرگ‌تر از صفر باشد.', 'Cross-sectional area A must be > 0.');
  if (t_mm <= 0) return fail('ضخامت قطعه t باید مثبت باشد.', 'Thickness t must be > 0.');
  if (dHole_mm < 0) return fail('قطر سوراخ نمی‌تواند منفی باشد.', 'Hole diameter cannot be negative.');

  const widthEquiv = A_mm2 / t_mm;
  if (dHole_mm >= widthEquiv) {
    return fail('قطر سوراخ از عرض معادل مقطع بزرگ‌تر است (مقطع خالص وجود ندارد).', 'Hole diameter exceeds effective section width (A_net ≤ 0).');
  }

  const sigmaGross = (P_kN * 1000) / A_mm2; // MPa
  const netArea = A_mm2 - dHole_mm * t_mm;
  const sigmaNet = (P_kN * 1000) / netArea;
  const bearingStress = dHole_mm > 0 ? (P_kN * 1000) / (dHole_mm * t_mm) : 0;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (dHole_mm > 0) {
    warningsFa.push('این محاسبه تنش میانگین خالص را می‌دهد؛ تمرکز تنش موضعی در لبه سوراخ لحاظ نشده است.');
    warningsEn.push('Nominal average net stress shown; local hole stress concentration factor K_t is not applied.');
  }

  const steps: CalcStep[] = [
    {
      labelFa: 'تنش نرمال ناخالص',
      labelEn: 'Gross Normal Stress',
      eqLatex: `\\sigma_{\\text{gross}} = \\frac{P}{A} = \\frac{${fmt(P_kN, 2)} \\times 10^3\\text{ N}}{${fmt(A_mm2, 1)}\\text{ mm}^2} = ${fmt(sigmaGross, 2)}\\text{ MPa}`,
    },
    {
      labelFa: 'سطح مقطع خالص و تنش خالص',
      labelEn: 'Net Area & Net Stress',
      eqLatex: `A_{\\text{net}} = A - d\\cdot t = ${fmt(netArea, 1)}\\text{ mm}^2 \\;\\Rightarrow\\; \\sigma_{\\text{net}} = ${fmt(sigmaNet, 2)}\\text{ MPa}`,
    },
  ];
  if (dHole_mm > 0) {
    steps.push({
      labelFa: 'تنش اتکایی (تماسی) تصویرشده',
      labelEn: 'Projected Bearing Stress',
      eqLatex: `\\sigma_b = \\frac{P}{d\\cdot t} = \\frac{${fmt(P_kN, 2)} \\times 10^3}{${fmt(dHole_mm, 1)} \\times ${fmt(t_mm, 1)}} = ${fmt(bearingStress, 2)}\\text{ MPa}`,
    });
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'sigma_gross', labelFa: 'تنش نرمال ناخالص σ_gross', labelEn: 'Gross Stress σ_gross', value: sigmaGross, unit: 'MPa', highlight: true },
      { id: 'sigma_net', labelFa: 'تنش نرمال خالص σ_net', labelEn: 'Net Stress σ_net', value: sigmaNet, unit: 'MPa' },
      { id: 'A_net', labelFa: 'مساحت خالص A_net', labelEn: 'Net Area A_net', value: netArea, unit: 'mm²', decimals: 1 },
      ...(dHole_mm > 0 ? [{ id: 'sigma_b', labelFa: 'تنش اتکایی σ_b', labelEn: 'Bearing Stress σ_b', value: bearingStress, unit: 'MPa' }] : []),
    ],
    steps,
  };
}

// 2. Normal & Shear Strain Calculator
export function calcStrain(deltaL_mm: number, L0_mm: number, nu: number, deltaS_mm: number, h_mm: number): CalcOutput {
  if (L0_mm <= 0 || h_mm <= 0) return fail('طول اولیه L₀ و ارتفاع برشی h باید بزرگ‌تر از صفر باشند.', 'Initial length L₀ and shear height h must be > 0.');
  if (nu < 0 || nu >= 0.5) return fail('ضریب پواسون همسانگرد باید در بازه [0, 0.5) باشد.', 'Isotropic Poisson ratio ν must satisfy 0 ≤ ν < 0.5.');

  const eps = deltaL_mm / L0_mm;
  const microStrain = eps * 1e6;
  const epsLat = -nu * eps;
  const gammaRad = deltaS_mm / h_mm;
  const gammaMicro = gammaRad * 1e6;

  return {
    ok: true,
    warningsFa: Math.abs(eps) > 0.02 ? ['کرنش بیش از ۲٪ است؛ تقریب کرنش مهندسی کوچک باید با احتیاط تفسیر شود.'] : [],
    warningsEn: Math.abs(eps) > 0.02 ? ['Strain exceeds 2%; verify small-strain assumption applicability.'] : [],
    results: [
      { id: 'eps_micro', labelFa: 'کرنش نرمال ε (میکروکرنش)', labelEn: 'Normal Strain ε', value: microStrain, unit: 'με', decimals: 1, highlight: true },
      { id: 'eps_lat', labelFa: 'کرنش عرضی ε_lat', labelEn: 'Lateral Strain ε_lat', value: epsLat * 1e6, unit: 'με', decimals: 1 },
      { id: 'gamma_rad', labelFa: 'کرنش برشی مهندسی γ', labelEn: 'Shear Strain γ', value: gammaMicro, unit: 'μrad', decimals: 1 },
    ],
    steps: [
      {
        labelFa: 'تعریف کرنش نرمال مهندسی',
        labelEn: 'Engineering Normal Strain',
        eqLatex: `\\varepsilon = \\frac{\\Delta L}{L_0} = \\frac{${fmt(deltaL_mm, 3)}}{${fmt(L0_mm, 1)}} = ${fmt(eps, 6)} = ${fmt(microStrain, 1)}\\,\\mu\\varepsilon`,
      },
      {
        labelFa: 'کرنش عرضی پواسون',
        labelEn: 'Lateral Poisson Strain',
        eqLatex: `\\varepsilon_{\\text{lat}} = -\\nu\\,\\varepsilon = -(${fmt(nu, 2)})(${fmt(microStrain, 1)}\\,\\mu\\varepsilon) = ${fmt(epsLat * 1e6, 1)}\\,\\mu\\varepsilon`,
      },
      {
        labelFa: 'کرنش برشی مهندسی',
        labelEn: 'Engineering Shear Strain',
        eqLatex: `\\gamma = \\frac{\\delta_s}{h} = \\frac{${fmt(deltaS_mm, 3)}}{${fmt(h_mm, 1)}} = ${fmt(gammaRad, 6)}\\text{ rad} = ${fmt(gammaMicro, 1)}\\,\\mu\\text{rad}`,
      },
    ],
  };
}

// 3. Axial Deformation Calculator (2-Segment + Thermal)
export function calcAxialDeformation(
  N1_kN: number, L1_m: number, A1_mm2: number,
  N2_kN: number, L2_m: number, A2_mm2: number,
  E_GPa: number, alpha_1e6: number, dT_C: number
): CalcOutput {
  if (A1_mm2 <= 0 || A2_mm2 <= 0 || E_GPa <= 0) {
    return fail('مساحت‌های مقطع (A₁, A₂) و مدول یانگ E باید بزرگ‌تر از صفر باشند.', 'Areas (A₁, A₂) and Elastic Modulus E must be > 0.');
  }
  if (L1_m < 0 || L2_m < 0) return fail('طول قطعات نمی‌تواند منفی باشد.', 'Segment lengths cannot be negative.');

  const E_MPa = E_GPa * 1000;
  const d1 = (N1_kN * 1000 * (L1_m * 1000)) / (A1_mm2 * E_MPa);
  const d2 = (N2_kN * 1000 * (L2_m * 1000)) / (A2_mm2 * E_MPa);
  const dT = alpha_1e6 * 1e-6 * dT_C * ((L1_m + L2_m) * 1000);
  const dTotal = d1 + d2 + dT;
  const sigma1 = (N1_kN * 1000) / A1_mm2;
  const sigma2 = (N2_kN * 1000) / A2_mm2;

  return {
    ok: true,
    warningsFa: [],
    warningsEn: [],
    results: [
      { id: 'd_total', labelFa: 'تغییرطول کل δ_total', labelEn: 'Total Elongation δ_total', value: dTotal, unit: 'mm', decimals: 3, highlight: true },
      { id: 'd_mech', labelFa: 'تغییرطول مکانیکی δ_mech', labelEn: 'Mechanical δ_mech', value: d1 + d2, unit: 'mm', decimals: 3 },
      { id: 'd_therm', labelFa: 'تغییرطول حرارتی δ_T', labelEn: 'Thermal δ_T', value: dT, unit: 'mm', decimals: 3 },
      { id: 's1', labelFa: 'تنش بخش ۱ (σ₁)', labelEn: 'Segment 1 Stress σ₁', value: sigma1, unit: 'MPa', decimals: 2 },
    ],
    steps: [
      {
        labelFa: 'تغییرشکل الاستیک قطعات',
        labelEn: 'Segment Elastic Elongations',
        eqLatex: `\\delta_{\\text{mech}} = \\frac{N_1 L_1}{A_1 E} + \\frac{N_2 L_2}{A_2 E} = ${fmt(d1, 3)} + (${fmt(d2, 3)}) = ${fmt(d1 + d2, 3)}\\text{ mm}`,
      },
      {
        labelFa: 'انبساط حرارتی آزاد و برهم‌نهی کل',
        labelEn: 'Thermal Expansion & Total Superposition',
        eqLatex: `\\delta_T = \\alpha\\,\\Delta T\\,(L_1+L_2) = ${fmt(dT, 3)}\\text{ mm} \\;\\Rightarrow\\; \\delta_{\\text{total}} = ${fmt(dTotal, 3)}\\text{ mm}`,
      },
    ],
  };
}

// 4. Shaft Torsion Angle Calculator
export function calcTorsionAngle(T_Nm: number, L_m: number, dOut_mm: number, dIn_mm: number, G_GPa: number): CalcOutput {
  if (dOut_mm <= 0 || L_m <= 0 || G_GPa <= 0) return fail('قطر خارجی، طول شفت و مدول برشی باید بزرگ‌تر از صفر باشند.', 'Outer diameter, shaft length, and shear modulus G must be > 0.');
  if (dIn_mm < 0 || dIn_mm >= dOut_mm) return fail('قطر داخلی باید کوچک‌تر از قطر خارجی و غیرمنفی باشد.', 'Inner diameter must satisfy 0 ≤ d_in < d_out.');

  const rOut = dOut_mm / 2;
  const rIn = dIn_mm / 2;
  const J = (Math.PI / 2) * (rOut ** 4 - rIn ** 4); // mm^4
  const G_MPa = G_GPa * 1000;
  const T_Nmm = T_Nm * 1000;
  const L_mm = L_m * 1000;
  const phiRad = (T_Nmm * L_mm) / (G_MPa * J);
  const phiDeg = (phiRad * 180) / Math.PI;
  const tauMax = (T_Nmm * rOut) / J;

  return {
    ok: true,
    warningsFa: ['روابط پیچش فقط برای مقاطع دایره‌ای توپر یا حلقوی هم‌مرکز در محدوده الاستیک معتبر است.'],
    warningsEn: ['Valid strictly for linearly elastic circular solid or concentric hollow shafts.'],
    results: [
      { id: 'phi_deg', labelFa: 'زاویه پیچش φ (درجه)', labelEn: 'Angle of Twist φ (deg)', value: phiDeg, unit: '°', decimals: 3, highlight: true },
      { id: 'phi_rad', labelFa: 'زاویه پیچش φ (رادیان)', labelEn: 'Angle of Twist φ (rad)', value: phiRad, unit: 'rad', decimals: 5 },
      { id: 'tau_max', labelFa: 'تنش برشی بیشینه τ_max', labelEn: 'Max Shear Stress τ_max', value: tauMax, unit: 'MPa', decimals: 2 },
      { id: 'J', labelFa: 'ممان اینرسی قطبی J', labelEn: 'Polar Inertia J', value: J / 1e4, unit: '×10⁴ mm⁴', decimals: 2 },
    ],
    steps: [
      {
        labelFa: 'ممان اینرسی قطبی مقطع',
        labelEn: 'Polar Moment of Inertia J',
        eqLatex: `J = \\frac{\\pi}{32}\\left(d_o^4 - d_i^4\\right) = ${fmt(J, 0)}\\text{ mm}^4`,
      },
      {
        labelFa: 'زاویه پیچش کل',
        labelEn: 'Total Angle of Twist',
        eqLatex: `\\varphi = \\frac{T\\,L}{G\\,J} = \\frac{(${fmt(T_Nm, 1)}\\times 10^3)(${fmt(L_mm, 0)})}{(${fmt(G_MPa, 0)})(${fmt(J, 0)})} = ${fmt(phiRad, 5)}\\text{ rad} = ${fmt(phiDeg, 3)}^\\circ`,
      },
    ],
  };
}

// 5. Torsional Shear Stress Calculator (including Power P -> Torque T)
export function calcTorsionShear(
  inputMode: 'torque' | 'power',
  T_Nm: number,
  power_kW: number,
  rpm: number,
  dOut_mm: number,
  dIn_mm: number,
  rho_mm: number
): CalcOutput {
  if (dOut_mm <= 0) return fail('قطر خارجی شفت باید مثبت باشد.', 'Outer diameter must be > 0.');
  if (dIn_mm < 0 || dIn_mm >= dOut_mm) return fail('قطر داخلی نامعتبر است.', 'Inner diameter must satisfy 0 ≤ d_in < d_out.');
  if (inputMode === 'power' && rpm <= 0) return fail('سرعت دورانی (rpm) باید بزرگ‌تر از صفر باشد.', 'Rotational speed (rpm) must be > 0.');

  const rOut = dOut_mm / 2;
  const rIn = dIn_mm / 2;
  if (rho_mm < rIn || rho_mm > rOut) {
    return fail(`شعاع بررسی ρ باید داخل جداره مقطع (${fmt(rIn, 1)} تا ${fmt(rOut, 1)} mm) باشد.`, `Inspection radius ρ must lie within wall [${fmt(rIn, 1)}, ${fmt(rOut, 1)}] mm.`);
  }

  const effectiveT = inputMode === 'power' ? (power_kW * 1000) / ((2 * Math.PI * rpm) / 60) : T_Nm;
  const J = (Math.PI / 2) * (rOut ** 4 - rIn ** 4);
  const tauRho = (effectiveT * 1000 * rho_mm) / J;
  const tauMax = (effectiveT * 1000 * rOut) / J;
  const tauInner = (effectiveT * 1000 * rIn) / J;

  const steps: CalcStep[] = [];
  if (inputMode === 'power') {
    steps.push({
      labelFa: 'تبدیل توان و دور موتور به گشتاور پیچشی',
      labelEn: 'Power-to-Torque Conversion',
      eqLatex: `T = \\frac{P}{\\omega} = \\frac{${fmt(power_kW, 1)}\\times 10^3}{2\\pi(${fmt(rpm, 0)})/60} = ${fmt(effectiveT, 2)}\\text{ N}\\!\\cdot\\!\\text{m}`,
    });
  }
  steps.push({
    labelFa: 'تنش برشی بیشینه و در شعاع ρ',
    labelEn: 'Maximum & Radial Shear Stress',
    eqLatex: `\\tau_{\\max} = \\frac{T\\,c}{J} = ${fmt(tauMax, 2)}\\text{ MPa} \\;,\\quad \\tau(\\rho) = \\frac{T\\,\\rho}{J} = ${fmt(tauRho, 2)}\\text{ MPa}`,
  });

  return {
    ok: true,
    warningsFa: [],
    warningsEn: [],
    results: [
      { id: 'tau_max', labelFa: 'تنش برشی بیشینه (سطح بیرونی)', labelEn: 'Max Shear Stress τ_max', value: tauMax, unit: 'MPa', highlight: true },
      { id: 'tau_rho', labelFa: 'تنش برشی در شعاع ρ', labelEn: 'Shear at Radius ρ', value: tauRho, unit: 'MPa' },
      { id: 'tau_in', labelFa: 'تنش برشی دیواره داخلی', labelEn: 'Inner Wall Shear', value: tauInner, unit: 'MPa' },
      { id: 'T_eff', labelFa: 'گشتاور پیچشی مؤثر T', labelEn: 'Effective Torque T', value: effectiveT, unit: 'N·m', decimals: 1 },
    ],
    steps,
  };
}

// 6. Area Moment of Inertia Calculator
export type InertiaShapeType = 'rect' | 'hollow_rect' | 'circle' | 'hollow_circle' | 'triangle' | 'tee' | 'ibeam';
export function calcSectionInertia(
  shape: InertiaShapeType,
  b_mm: number,
  h_mm: number,
  t1_mm: number,
  t2_mm: number
): CalcOutput {
  if (b_mm <= 0 || h_mm <= 0) return fail('عرض و ارتفاع (یا قطر خارجی) باید مثبت باشند.', 'Primary dimensions must be > 0.');

  let A = 0;
  let yBar = 0;
  let Ix = 0;
  let Iy = 0;
  let formulaStr = '';

  if (shape === 'rect') {
    A = b_mm * h_mm;
    yBar = h_mm / 2;
    Ix = (b_mm * h_mm ** 3) / 12;
    Iy = (h_mm * b_mm ** 3) / 12;
    formulaStr = `I_x = \\frac{b h^3}{12}`;
  } else if (shape === 'hollow_rect') {
    if (t1_mm <= 0 || 2 * t1_mm >= b_mm || 2 * t1_mm >= h_mm) {
      return fail('ضخامت دیواره t باید مثبت و کوچک‌تر از نصف عرض و ارتفاع باشد.', 'Wall thickness must satisfy 0 < 2t < min(b, h).');
    }
    const bi = b_mm - 2 * t1_mm;
    const hi = h_mm - 2 * t1_mm;
    A = b_mm * h_mm - bi * hi;
    yBar = h_mm / 2;
    Ix = (b_mm * h_mm ** 3 - bi * hi ** 3) / 12;
    Iy = (h_mm * b_mm ** 3 - hi * bi ** 3) / 12;
    formulaStr = `I_x = \\frac{B H^3 - b_i h_i^3}{12}`;
  } else if (shape === 'circle') {
    const r = b_mm / 2;
    A = Math.PI * r ** 2;
    yBar = r;
    Ix = (Math.PI * r ** 4) / 4;
    Iy = Ix;
    formulaStr = `I_x = \\frac{\\pi d^4}{64}`;
  } else if (shape === 'hollow_circle') {
    if (h_mm < 0 || h_mm >= b_mm) return fail('قطر داخلی d_i باید کوچک‌تر از قطر خارجی d_o باشد.', 'Inner diameter d_i must satisfy 0 ≤ d_i < d_o.');
    const ro = b_mm / 2;
    const ri = h_mm / 2;
    A = Math.PI * (ro ** 2 - ri ** 2);
    yBar = ro;
    Ix = (Math.PI / 4) * (ro ** 4 - ri ** 4);
    Iy = Ix;
    formulaStr = `I_x = \\frac{\\pi}{64}\\left(d_o^4 - d_i^4\\right)`;
  } else if (shape === 'triangle') {
    A = 0.5 * b_mm * h_mm;
    yBar = h_mm / 3;
    Ix = (b_mm * h_mm ** 3) / 36;
    Iy = (h_mm * b_mm ** 3) / 48; // isosceles centered
    formulaStr = `\\bar{I}_x = \\frac{b h^3}{36} \\;(\\text{Centroid at } h/3)`;
  } else if (shape === 'tee') {
    // b_mm = flange width bf, t1_mm = flange thickness tf, h_mm = web height hw, t2_mm = web thickness tw
    if (t1_mm <= 0 || t2_mm <= 0 || t2_mm > b_mm) return fail('ابعاد بال و جان سپری معتبر نیستند.', 'Invalid flange/web dimensions for T-section.');
    const A1 = t2_mm * h_mm; // web
    const y1 = h_mm / 2;
    const A2 = b_mm * t1_mm; // flange top
    const y2 = h_mm + t1_mm / 2;
    A = A1 + A2;
    yBar = (A1 * y1 + A2 * y2) / A;
    Ix = (t2_mm * h_mm ** 3) / 12 + A1 * (y1 - yBar) ** 2 + (b_mm * t1_mm ** 3) / 12 + A2 * (y2 - yBar) ** 2;
    Iy = (h_mm * t2_mm ** 3) / 12 + (t1_mm * b_mm ** 3) / 12;
    formulaStr = `I_x = \\sum\\left(\\bar{I}_{x,i} + A_i d_{y,i}^2\\right)`;
  } else {
    // ibeam: bf=b_mm, hw=h_mm, tf=t1_mm, tw=t2_mm
    if (t1_mm <= 0 || t2_mm <= 0 || t2_mm > b_mm) return fail('ابعاد بال و جان تیرآهن معتبر نیستند.', 'Invalid dimensions for I-beam section.');
    const totalH = h_mm + 2 * t1_mm;
    const Afl = b_mm * t1_mm;
    const Aweb = t2_mm * h_mm;
    A = 2 * Afl + Aweb;
    yBar = totalH / 2;
    const dyFl = h_mm / 2 + t1_mm / 2;
    Ix = (t2_mm * h_mm ** 3) / 12 + 2 * ((b_mm * t1_mm ** 3) / 12 + Afl * dyFl ** 2);
    Iy = (h_mm * t2_mm ** 3) / 12 + 2 * ((t1_mm * b_mm ** 3) / 12);
    formulaStr = `I_x = \\frac{t_w h_w^3}{12} + 2\\left(\\frac{b_f t_f^3}{12} + b_f t_f d_y^2\\right)`;
  }

  const totalDepth = shape === 'tee' ? h_mm + t1_mm : shape === 'ibeam' ? h_mm + 2 * t1_mm : shape === 'circle' || shape === 'hollow_circle' ? b_mm : h_mm;
  const cMax = Math.max(yBar, totalDepth - yBar);
  const Sx = Ix / cMax;
  const rx = Math.sqrt(Ix / A);

  return {
    ok: true,
    warningsFa: [],
    warningsEn: [],
    results: [
      { id: 'Ix', labelFa: 'ممان اینرسی I_x', labelEn: 'Inertia I_x', value: Ix / 1e6, unit: '×10⁶ mm⁴', decimals: 3, highlight: true },
      { id: 'Iy', labelFa: 'ممان اینرسی I_y', labelEn: 'Inertia I_y', value: Iy / 1e6, unit: '×10⁶ mm⁴', decimals: 3 },
      { id: 'A', labelFa: 'مساحت مقطع A', labelEn: 'Area A', value: A, unit: 'mm²', decimals: 1 },
      { id: 'yBar', labelFa: 'فاصله مرکز سطح ȳ (از کف)', labelEn: 'Centroid ȳ (bottom)', value: yBar, unit: 'mm', decimals: 2 },
      { id: 'Sx', labelFa: 'مدول مقطع الاستیک S_x', labelEn: 'Section Modulus S_x', value: Sx / 1e3, unit: '×10³ mm³', decimals: 2 },
      { id: 'rx', labelFa: 'شعاع ژیراسیون r_x', labelEn: 'Radius of Gyration r_x', value: rx, unit: 'mm', decimals: 2 },
    ],
    steps: [
      {
        labelFa: 'قضیه محورهای موازی / ممان اینرسی مرکزسطحی',
        labelEn: 'Centroidal Moment of Inertia',
        eqLatex: `${formulaStr} = ${fmt(Ix / 1e6, 3)}\\times 10^6\\text{ mm}^4`,
      },
      {
        labelFa: 'مدول مقطع و شعاع ژیراسیون',
        labelEn: 'Section Modulus & Radius of Gyration',
        eqLatex: `S_x = \\frac{I_x}{c_{\\max}} = ${fmt(Sx / 1e3, 2)}\\times 10^3\\text{ mm}^3 \\;,\\quad r_x = \\sqrt{\\frac{I_x}{A}} = ${fmt(rx, 2)}\\text{ mm}`,
      },
    ],
  };
}

// 7. Bending Stress Calculator
export function calcBendingStress(M_kNm: number, I_1e6mm4: number, c_mm: number, y_mm: number): CalcOutput {
  if (I_1e6mm4 <= 0 || c_mm <= 0) return fail('ممان اینرسی I و فاصله دورترین تار c باید بزرگ‌تر از صفر باشند.', 'I and outer distance c must be > 0.');
  if (Math.abs(y_mm) > c_mm) return fail('فاصله y نباید از فاصله دورترین تار مقطع c بزرگ‌تر باشد.', '|y| cannot exceed outer fiber distance c.');

  const M_Nmm = M_kNm * 1e6;
  const I_mm4 = I_1e6mm4 * 1e6;
  const sigmaMax = (Math.abs(M_Nmm) * c_mm) / I_mm4;
  const sigmaAtY = -(M_Nmm * y_mm) / I_mm4; // Flexure sign convention: positive M puts +y in compression
  const S_1e3mm3 = (I_mm4 / c_mm) / 1e3;

  return {
    ok: true,
    warningsFa: ['قرارداد علامت خمش: برای لنگر مثبت (+M)، تارهای بالایی (+y) تحت فشار (−σ) و تارهای پایینی (−y) تحت کشش (+σ) هستند.'],
    warningsEn: ['Sign convention: positive bending moment +M compresses upper fibers (+y) and tensions lower fibers (−y).'],
    results: [
      { id: 'sigma_max', labelFa: 'تنش خمشی بیشینه |σ_max|', labelEn: 'Max Bending Stress |σ_max|', value: sigmaMax, unit: 'MPa', decimals: 2, highlight: true },
      { id: 'sigma_y', labelFa: 'تنش در ارتفاع y (با علامت)', labelEn: 'Signed Stress at y', value: sigmaAtY, unit: 'MPa', decimals: 2 },
      { id: 'S', labelFa: 'مدول مقطع S = I/c', labelEn: 'Section Modulus S', value: S_1e3mm3, unit: '×10³ mm³', decimals: 2 },
    ],
    steps: [
      {
        labelFa: 'رابطه خمش اويلر-برنولی در تار y',
        labelEn: 'Flexure Formula at Fiber y',
        eqLatex: `\\sigma(y) = -\\frac{M\\,y}{I} = -\\frac{(${fmt(M_kNm, 2)}\\times 10^6)(${fmt(y_mm, 1)})}{${fmt(I_1e6mm4, 2)}\\times 10^6} = ${fmt(sigmaAtY, 2)}\\text{ MPa}`,
      },
      {
        labelFa: 'تنش بیشینه در دورترین تار c',
        labelEn: 'Maximum Outer Fiber Stress',
        eqLatex: `\\sigma_{\\max} = \\frac{|M|\\,c}{I} = \\frac{|M|}{S} = ${fmt(sigmaMax, 2)}\\text{ MPa}`,
      },
    ],
  };
}

// 8. Transverse Shear Stress in Beams
export function calcTransverseShear(V_kN: number, Q_1e3mm3: number, I_1e6mm4: number, t_mm: number): CalcOutput {
  if (I_1e6mm4 <= 0 || t_mm <= 0) return fail('ممان اینرسی I و ضخامت مقطع در تراز برش t باید بزرگ‌تر از صفر باشند.', 'I and shear width t must be > 0.');
  if (Q_1e3mm3 < 0) return fail('گشتاور اول سطح Q نمی‌تواند منفی باشد.', 'First moment of area Q cannot be negative.');

  const V_N = Math.abs(V_kN) * 1000;
  const Q_mm3 = Q_1e3mm3 * 1e3;
  const I_mm4 = I_1e6mm4 * 1e6;
  const shearFlow_Nmm = (V_N * Q_mm3) / I_mm4; // N/mm = kN/m
  const tau_MPa = shearFlow_Nmm / t_mm;

  return {
    ok: true,
    warningsFa: ['در تیرهای بال‌دار (I یا T)، بیشترین تنش برشی عموماً در تراز محور خنثی و داخل جان نازک t_w رخ می‌دهد.'],
    warningsEn: ['For flanged sections (I/T), peak transverse shear occurs at the neutral axis inside the web thickness t_w.'],
    results: [
      { id: 'tau', labelFa: 'تنش برشی عرضی τ', labelEn: 'Transverse Shear Stress τ', value: tau_MPa, unit: 'MPa', decimals: 2, highlight: true },
      { id: 'q', labelFa: 'شار برشی q = VQ/I', labelEn: 'Shear Flow q', value: shearFlow_Nmm, unit: 'kN/m (N/mm)', decimals: 2 },
    ],
    steps: [
      {
        labelFa: 'محاسبه شار برشی (نیروی برشی در واحد طول)',
        labelEn: 'Shear Flow q = VQ / I',
        eqLatex: `q = \\frac{V\\,Q}{I} = \\frac{(${fmt(Math.abs(V_kN), 1)}\\times 10^3)(${fmt(Q_1e3mm3, 1)}\\times 10^3)}{${fmt(I_1e6mm4, 2)}\\times 10^6} = ${fmt(shearFlow_Nmm, 2)}\\text{ N/mm}`,
      },
      {
        labelFa: 'تنش برشی ژورافسکی',
        labelEn: 'Jourawski Shear Stress Formula',
        eqLatex: `\\tau = \\frac{V\\,Q}{I\\,t} = \\frac{${fmt(shearFlow_Nmm, 2)}}{${fmt(t_mm, 1)}} = ${fmt(tau_MPa, 2)}\\text{ MPa}`,
      },
    ],
  };
}

// 9. Beam Support Reactions & Max V/M
export type BeamReactionType = 'ss_point_udl' | 'cantilever_point_udl' | 'overhang_end_load';
export function calcBeamReactions(
  beamType: BeamReactionType,
  L_m: number,
  a_m: number,
  P_kN: number,
  w_kNm: number
): CalcOutput {
  if (L_m <= 0) return fail('طول دهانه L باید بزرگ‌تر از صفر باشد.', 'Beam span L must be > 0.');
  if (a_m < 0 || (beamType !== 'overhang_end_load' && a_m > L_m)) {
    return fail('موقعیت بار a باید بین 0 و L باشد.', 'Load position a must satisfy 0 ≤ a ≤ L.');
  }

  let RA = 0;
  let RB = 0;
  let MA = 0; // reaction moment at A (magnitude or signed)
  let Vmax = 0;
  let Mmax = 0;
  let eq1 = '';
  let eq2 = '';

  if (beamType === 'ss_point_udl') {
    const b = L_m - a_m;
    RA = (P_kN * b) / L_m + (w_kNm * L_m) / 2;
    RB = (P_kN * a_m) / L_m + (w_kNm * L_m) / 2;
    Vmax = Math.max(Math.abs(RA), Math.abs(RB));
    // M(x) peak for combined SS + UDL + point load: check both segments
    const xZeroLeft = w_kNm > 0 ? Math.min(a_m, Math.max(0, RA / w_kNm)) : a_m;
    const M1 = RA * xZeroLeft - 0.5 * w_kNm * xZeroLeft ** 2;
    const M_at_a = RA * a_m - 0.5 * w_kNm * a_m ** 2;
    const xZeroRight = w_kNm > 0 ? Math.min(b, Math.max(0, RB / w_kNm)) : b;
    const M2 = RB * xZeroRight - 0.5 * w_kNm * xZeroRight ** 2;
    Mmax = Math.max(Math.abs(M1), Math.abs(M_at_a), Math.abs(M2));
    eq1 = `R_A = \\frac{P(L-a)}{L} + \\frac{wL}{2} = ${fmt(RA, 2)}\\text{ kN} \\;,\\quad R_B = ${fmt(RB, 2)}\\text{ kN}`;
    eq2 = `V_{\\max} = ${fmt(Vmax, 2)}\\text{ kN} \\;,\\quad M_{\\max} = ${fmt(Mmax, 2)}\\text{ kN}\\!\\cdot\\!\\text{m}`;
  } else if (beamType === 'cantilever_point_udl') {
    RA = P_kN + w_kNm * L_m;
    MA = -(P_kN * a_m + (w_kNm * L_m ** 2) / 2);
    Vmax = Math.abs(RA);
    Mmax = Math.abs(MA);
    eq1 = `R_A = P + wL = ${fmt(RA, 2)}\\text{ kN} \\;,\\quad M_A = -\\left(Pa + \\frac{wL^2}{2}\\right) = ${fmt(MA, 2)}\\text{ kN}\\!\\cdot\\!\\text{m}`;
    eq2 = `V_{\\max} = ${fmt(Vmax, 2)}\\text{ kN} \\;,\\quad |M_{\\max}| = ${fmt(Mmax, 2)}\\text{ kN}\\!\\cdot\\!\\text{m}`;
  } else {
    // Simple span L with overhang a_m to right carrying point load P at tip + UDL w on full (L + a_m)
    const Ltot = L_m + a_m;
    RB = (P_kN * Ltot + 0.5 * w_kNm * Ltot ** 2) / L_m;
    RA = P_kN + w_kNm * Ltot - RB;
    const M_over_B = -(P_kN * a_m + 0.5 * w_kNm * a_m ** 2);
    const M_pos = RA > 0 && w_kNm > 0 ? (RA ** 2) / (2 * w_kNm) : Math.max(0, RA * L_m - 0.5 * w_kNm * L_m ** 2);
    Vmax = Math.max(Math.abs(RA), Math.abs(RB - P_kN - w_kNm * a_m), Math.abs(P_kN + w_kNm * a_m));
    Mmax = Math.max(Math.abs(M_over_B), Math.abs(M_pos));
    eq1 = `\\Sigma M_A = 0 \\Rightarrow R_B = ${fmt(RB, 2)}\\text{ kN} \\;,\\quad R_A = ${fmt(RA, 2)}\\text{ kN}`;
    eq2 = `M_B = ${fmt(M_over_B, 2)}\\text{ kN}\\!\\cdot\\!\\text{m} \\;,\\quad |M|_{\\max} = ${fmt(Mmax, 2)}\\text{ kN}\\!\\cdot\\!\\text{m}`;
  }

  return {
    ok: true,
    warningsFa: [],
    warningsEn: [],
    results: [
      { id: 'RA', labelFa: 'واکنش تکیه‌گاه چپ R_A', labelEn: 'Reaction R_A', value: RA, unit: 'kN', decimals: 2, highlight: true },
      ...(beamType === 'cantilever_point_udl'
        ? [{ id: 'MA', labelFa: 'لنگر گیردار M_A', labelEn: 'Fixed Moment M_A', value: MA, unit: 'kN·m', decimals: 2 }]
        : [{ id: 'RB', labelFa: 'واکنش تکیه‌گاه دوم R_B', labelEn: 'Reaction R_B', value: RB, unit: 'kN', decimals: 2, highlight: true }]),
      { id: 'Vmax', labelFa: 'بیشینه برش |V_max|', labelEn: 'Max Shear |V_max|', value: Vmax, unit: 'kN', decimals: 2 },
      { id: 'Mmax', labelFa: 'بیشینه لنگر |M_max|', labelEn: 'Max Moment |M_max|', value: Mmax, unit: 'kN·m', decimals: 2 },
    ],
    steps: [
      { labelFa: 'معادلات تعادل استاتیکی', labelEn: 'Global Equilibrium Equations', eqLatex: eq1 },
      { labelFa: 'مقادیر بحرانی برش و لنگر خمشی', labelEn: 'Peak Internal Shear & Moment', eqLatex: eq2 },
    ],
  };
}

// 10. Beam Deflection Calculator
export type DeflectionCaseId = 'ss_center_P' | 'ss_udl' | 'cant_end_P' | 'cant_udl' | 'fixed_udl';
export function calcBeamDeflection(
  caseId: DeflectionCaseId,
  loadVal: number,
  L_m: number,
  E_GPa: number,
  I_1e6mm4: number
): CalcOutput {
  if (L_m <= 0 || E_GPa <= 0 || I_1e6mm4 <= 0) {
    return fail('طول دهانه L، مدول E و ممان اینرسی I باید بزرگ‌تر از صفر باشند.', 'Span L, Modulus E, and Inertia I must be > 0.');
  }

  const EI = E_GPa * I_1e6mm4 * 1e9; // N·mm²
  const Lmm = L_m * 1000;
  let vMaxMm = 0;
  let thetaMaxMrad = 0;
  let formula = '';

  if (caseId === 'ss_center_P') {
    const PN = loadVal * 1000;
    vMaxMm = (PN * Lmm ** 3) / (48 * EI);
    thetaMaxMrad = ((PN * Lmm ** 2) / (16 * EI)) * 1000;
    formula = `|v_{\\max}| = \\frac{P L^3}{48 E I}`;
  } else if (caseId === 'ss_udl') {
    vMaxMm = (5 * loadVal * Lmm ** 4) / (384 * EI);
    thetaMaxMrad = ((loadVal * Lmm ** 3) / (24 * EI)) * 1000;
    formula = `|v_{\\max}| = \\frac{5 w L^4}{384 E I}`;
  } else if (caseId === 'cant_end_P') {
    const PN = loadVal * 1000;
    vMaxMm = (PN * Lmm ** 3) / (3 * EI);
    thetaMaxMrad = ((PN * Lmm ** 2) / (2 * EI)) * 1000;
    formula = `|v_{\\max}| = \\frac{P L^3}{3 E I}`;
  } else if (caseId === 'cant_udl') {
    vMaxMm = (loadVal * Lmm ** 4) / (8 * EI);
    thetaMaxMrad = ((loadVal * Lmm ** 3) / (6 * EI)) * 1000;
    formula = `|v_{\\max}| = \\frac{w L^4}{8 E I}`;
  } else {
    vMaxMm = (loadVal * Lmm ** 4) / (384 * EI);
    thetaMaxMrad = 0;
    formula = `|v_{\\max}| = \\frac{w L^4}{384 E I}`;
  }

  const ratio = vMaxMm > 0 ? Lmm / vMaxMm : Infinity;
  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (ratio < 240) {
    warningsFa.push(`خیز از حد مرسوم بهره‌برداری L/240 فراتر رفته است (L/v ≈ ${fmt(ratio, 0)}).`);
    warningsEn.push(`Deflection exceeds typical L/240 serviceability limit (L/v ≈ ${fmt(ratio, 0)}).`);
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'vMax', labelFa: 'خیز بیشینه |v_max|', labelEn: 'Max Deflection |v_max|', value: vMaxMm, unit: 'mm', decimals: 3, highlight: true },
      { id: 'thetaMax', labelFa: 'شیب بیشینه θ_max', labelEn: 'Max Slope θ_max', value: thetaMaxMrad, unit: 'mrad', decimals: 3 },
      { id: 'L_ratio', labelFa: 'نسبت دهانه به خیز (L / v)', labelEn: 'Span/Deflection Ratio', value: Number.isFinite(ratio) ? ratio : 0, unit: '', decimals: 0 },
    ],
    steps: [
      {
        labelFa: 'سختی خمشی مقطع EI',
        labelEn: 'Flexural Rigidity EI',
        eqLatex: `EI = (${fmt(E_GPa, 1)}\\text{ GPa})(${fmt(I_1e6mm4, 1)}\\times 10^6\\text{ mm}^4) = ${fmt(EI / 1e12, 3)}\\text{ MN}\\!\\cdot\\!\\text{m}^2`,
      },
      {
        labelFa: 'خیز بیشینه تیر',
        labelEn: 'Maximum Beam Deflection',
        eqLatex: `${formula} = ${fmt(vMaxMm, 3)}\\text{ mm} \\;,\\quad \\theta_{\\max} = ${fmt(thetaMaxMrad, 3)}\\text{ mrad}`,
      },
    ],
  };
}

// 11. Stress Transformation & Mohr's Circle
export function calcStressTransformation(sx_MPa: number, sy_MPa: number, txy_MPa: number, theta_deg: number): CalcOutput {
  const rad2 = (2 * theta_deg * Math.PI) / 180;
  const sAvg = (sx_MPa + sy_MPa) / 2;
  const halfDiff = (sx_MPa - sy_MPa) / 2;
  const R = Math.sqrt(halfDiff ** 2 + txy_MPa ** 2);

  const sxPrime = sAvg + halfDiff * Math.cos(rad2) + txy_MPa * Math.sin(rad2);
  const syPrime = sAvg - halfDiff * Math.cos(rad2) - txy_MPa * Math.sin(rad2);
  const txyPrime = -halfDiff * Math.sin(rad2) + txy_MPa * Math.cos(rad2);

  const sigma1 = sAvg + R;
  const sigma2 = sAvg - R;
  const thetaP_deg = (Math.atan2(txy_MPa, halfDiff) * 180) / (2 * Math.PI);
  // 3D absolute max shear stress: max(|σ1-σ2|, |σ1-0|, |σ2-0|) / 2
  const tauMaxAbs = Math.max(R, Math.abs(sigma1) / 2, Math.abs(sigma2) / 2);

  return {
    ok: true,
    warningsFa: [],
    warningsEn: [],
    results: [
      { id: 'sx_p', labelFa: "تنش نرمال صفحه چرخیده σ_x'", labelEn: "Transformed Normal σ_x'", value: sxPrime, unit: 'MPa', decimals: 2, highlight: true },
      { id: 'sy_p', labelFa: "تنش عمود بر آن σ_y'", labelEn: "Orthogonal Normal σ_y'", value: syPrime, unit: 'MPa', decimals: 2 },
      { id: 'txy_p', labelFa: "تنش برشی صفحه چرخیده τ_x'y'", labelEn: "Transformed Shear τ_x'y'", value: txyPrime, unit: 'MPa', decimals: 2 },
      { id: 's1', labelFa: 'تنش اصلی ماکزیمم σ₁', labelEn: 'Principal Stress σ₁', value: sigma1, unit: 'MPa', decimals: 2, highlight: true },
      { id: 's2', labelFa: 'تنش اصلی مینیمم σ₂', labelEn: 'Principal Stress σ₂', value: sigma2, unit: 'MPa', decimals: 2 },
      { id: 'theta_p', labelFa: 'زاویه صفحه اصلی θ_p', labelEn: 'Principal Angle θ_p', value: thetaP_deg, unit: '°', decimals: 2 },
      { id: 'tau_in', labelFa: 'بیشینه برش درون‌صفحه R', labelEn: 'In-Plane Max Shear', value: R, unit: 'MPa', decimals: 2 },
      { id: 'tau_abs', labelFa: 'بیشینه برش مطلق (سه‌بعدی)', labelEn: 'Absolute Max Shear (3D)', value: tauMaxAbs, unit: 'MPa', decimals: 2 },
    ],
    steps: [
      {
        labelFa: 'مرکز و شعاع دایره مور',
        labelEn: "Mohr's Circle Center & Radius",
        eqLatex: `\\sigma_{\\text{avg}} = \\frac{\\sigma_x+\\sigma_y}{2} = ${fmt(sAvg, 2)}\\text{ MPa} \\;,\\quad R = \\sqrt{\\left(\\frac{\\sigma_x-\\sigma_y}{2}\\right)^2 + \\tau_{xy}^2} = ${fmt(R, 2)}\\text{ MPa}`,
      },
      {
        labelFa: 'تنش‌های اصلی و زاویه صفحه اصلی',
        labelEn: 'Principal Stresses & Orientation',
        eqLatex: `\\sigma_{1,2} = \\sigma_{\\text{avg}} \\pm R = (${fmt(sigma1, 2)},\\,${fmt(sigma2, 2)})\\text{ MPa} \\;,\\quad \\theta_p = ${fmt(thetaP_deg, 2)}^\\circ`,
      },
      {
        labelFa: `تنش روی صفحه با زاویه θ = ${fmt(theta_deg, 1)}°`,
        labelEn: `Stresses on Plane θ = ${fmt(theta_deg, 1)}°`,
        eqLatex: `\\sigma_{x'} = ${fmt(sxPrime, 2)}\\text{ MPa} \\;,\\quad \\tau_{x'y'} = ${fmt(txyPrime, 2)}\\text{ MPa} \\;,\\quad \\sigma_{x'}+\\sigma_{y'}=${fmt(sxPrime + syPrime, 2)}`,
      },
    ],
  };
}

// 12. Thin-Walled Pressure Vessels
export function calcPressureVessel(
  vesselType: 'cylinder' | 'sphere',
  p_MPa: number,
  rIn_mm: number,
  t_mm: number,
  weldBeta_deg: number
): CalcOutput {
  if (rIn_mm <= 0 || t_mm <= 0) return fail('شعاع داخلی r و ضخامت دیواره t باید بزرگ‌تر از صفر باشند.', 'Inner radius r and thickness t must be > 0.');
  const ratio = rIn_mm / t_mm;
  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (ratio < 10) {
    warningsFa.push(`نسبت r/t = ${fmt(ratio, 1)} کمتر از ۱۰ است! فرض جدارنازک دقیق نیست و باید از تئوری مخازن جدارضخیم لامه (Lamé) استفاده شود.`);
    warningsEn.push(`Ratio r/t = ${fmt(ratio, 1)} < 10! Thin-walled theory loses accuracy; use Lamé thick-cylinder equations.`);
  }

  const hoop = vesselType === 'cylinder' ? (p_MPa * rIn_mm) / t_mm : (p_MPa * rIn_mm) / (2 * t_mm);
  const axial = (p_MPa * rIn_mm) / (2 * t_mm);
  const tauInPlane = vesselType === 'cylinder' ? (hoop - axial) / 2 : 0;
  const tauAbsMax = hoop / 2; // 3D outer surface (sigma_3 = 0) or inner max: hoop / 2 vs (hoop - (-p))/2; standard thin-walled ignores -p (~ sigma_1/2)

  // Stress on helical weld inclined at beta from longitudinal axis (normal perpendicular to weld = theta = 90 - beta from hoop, let's transform cleanly: sigma_1 = axial, sigma_2 = hoop -> normal to weld)
  const rad = (weldBeta_deg * Math.PI) / 180;
  const sigmaWeldN = axial * Math.sin(rad) ** 2 + hoop * Math.cos(rad) ** 2;
  const tauWeld = Math.abs((hoop - axial) * Math.sin(rad) * Math.cos(rad));

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'hoop', labelFa: 'تنش محیطی (حلقوی) σ₁', labelEn: 'Hoop Stress σ₁', value: hoop, unit: 'MPa', decimals: 2, highlight: true },
      { id: 'axial', labelFa: 'تنش طولی (محوری) σ₂', labelEn: 'Axial Stress σ₂', value: axial, unit: 'MPa', decimals: 2 },
      { id: 'tau_abs', labelFa: 'بیشینه برش مطلق دیواره', labelEn: 'Max Absolute Shear τ_max,abs', value: tauAbsMax, unit: 'MPa', decimals: 2 },
      { id: 'tau_in', labelFa: 'برش بیشینه درون‌صفحه', labelEn: 'In-Plane Max Shear', value: tauInPlane, unit: 'MPa', decimals: 2 },
      { id: 'r_t', labelFa: 'نسبت هندسی r / t', labelEn: 'Thin-Wall Ratio r/t', value: ratio, unit: '', decimals: 1 },
      ...(vesselType === 'cylinder'
        ? [
            { id: 'weld_n', labelFa: 'تنش عمود بر درز جوش σ_n', labelEn: 'Weld Normal Stress σ_n', value: sigmaWeldN, unit: 'MPa', decimals: 2 },
            { id: 'weld_t', labelFa: 'تنش برشی روی درز جوش τ_weld', labelEn: 'Weld Shear Stress τ_weld', value: tauWeld, unit: 'MPa', decimals: 2 },
          ]
        : []),
    ],
    steps: [
      {
        labelFa: 'تنش‌های غشایی اصلی در دیواره',
        labelEn: 'Principal Membrane Wall Stresses',
        eqLatex:
          vesselType === 'cylinder'
            ? `\\sigma_1 = \\frac{p\\,r}{t} = ${fmt(hoop, 2)}\\text{ MPa} \\;,\\quad \\sigma_2 = \\frac{p\\,r}{2t} = ${fmt(axial, 2)}\\text{ MPa}`
            : `\\sigma_1 = \\sigma_2 = \\frac{p\\,r}{2t} = ${fmt(hoop, 2)}\\text{ MPa}`,
      },
      {
        labelFa: 'بیشینه تنش برشی سه‌بعدی (نقطه سطح بیرونی σ₃ = 0)',
        labelEn: 'Absolute Max Shear (Outer Surface σ₃ = 0)',
        eqLatex: `\\tau_{\\max,\\text{abs}} = \\frac{\\sigma_1 - 0}{2} = ${fmt(tauAbsMax, 2)}\\text{ MPa}`,
      },
    ],
  };
}

// 13. Combined Loading (Axial + Bending + Torsion + Transverse Shear on Solid Circular Shaft)
export function calcCombinedLoading(
  N_kN: number,
  M_kNm: number,
  T_Nm: number,
  V_kN: number,
  d_mm: number
): CalcOutput {
  if (d_mm <= 0) return fail('قطر شفت d باید بزرگ‌تر از صفر باشد.', 'Shaft diameter d must be > 0.');
  const r = d_mm / 2;
  const A = Math.PI * r ** 2;
  const I = (Math.PI * r ** 4) / 4;
  const J = 2 * I;

  const sigmaAxial = (N_kN * 1000) / A;
  const sigmaBend = (Math.abs(M_kNm) * 1e6 * r) / I;
  // Worst-case normal fiber (same sign superposition magnitude)
  const sigmaX = sigmaAxial >= 0 ? sigmaAxial + sigmaBend : sigmaAxial - sigmaBend;

  // Point K1: Extreme bending fiber (top/bottom): V shear = 0, Torsion tau_T is peak
  const tauT = (Math.abs(T_Nm) * 1000 * r) / J;
  // Point K2: Neutral axis of bending (sigmaBend = 0): sigma_x = sigmaAxial, tau = tauT + 4V/(3A)
  const tauV_NA = (4 * Math.abs(V_kN) * 1000) / (3 * A);
  const tauNA = tauT + tauV_NA;

  // Principal stresses & von Mises at extreme fiber K1
  const sAvg = sigmaX / 2;
  const R = Math.sqrt(sAvg ** 2 + tauT ** 2);
  const s1 = sAvg + R;
  const s2 = sAvg - R;
  const vmStress = Math.sqrt(sigmaX ** 2 + 3 * tauT ** 2);

  // Also check NA fiber von Mises in case V is huge
  const vmNA = Math.sqrt(sigmaAxial ** 2 + 3 * tauNA ** 2);
  const governingVM = Math.max(vmStress, vmNA);

  return {
    ok: true,
    warningsFa: ['بررسی در دو نقطه بحرانی انجام شده است: نقطه K₁ (دورترین تار خمشی با بیشینه σ_b و τ_T) و نقطه K₂ (روی محور خنثی با برش مستقیم 4V/3A).'],
    warningsEn: ['Evaluated at both critical surface points: extreme bending fiber K₁ (max σ_b + τ_T) and neutral-axis fiber K₂ (σ_axial + τ_T + 4V/3A).'],
    results: [
      { id: 'sigma_x', labelFa: 'تنش نرمال کل σ_x (در نقطه K₁)', labelEn: 'Combined Normal Stress σ_x', value: sigmaX, unit: 'MPa', decimals: 2, highlight: true },
      { id: 'tau_T', labelFa: 'برش پیچشی سطحی τ_T', labelEn: 'Torsional Shear τ_T', value: tauT, unit: 'MPa', decimals: 2 },
      { id: 'tau_V', labelFa: 'برش عرضی محور خنثی τ_V', labelEn: 'Transverse Shear at NA', value: tauV_NA, unit: 'MPa', decimals: 2 },
      { id: 's1', labelFa: 'تنش اصلی ماکزیمم σ₁ (نقطه K₁)', labelEn: 'Principal Stress σ₁ (K₁)', value: s1, unit: 'MPa', decimals: 2, highlight: true },
      { id: 's2', labelFa: 'تنش اصلی مینیمم σ₂ (نقطه K₁)', labelEn: 'Principal Stress σ₂ (K₁)', value: s2, unit: 'MPa', decimals: 2 },
      { id: 'tau_max', labelFa: 'بیشینه برش درون‌صفحه τ_max', labelEn: 'Max In-Plane Shear τ_max', value: R, unit: 'MPa', decimals: 2 },
      { id: 'vm', labelFa: 'تنش معادل فون‌میسز حاکم σ_vM', labelEn: 'Governing von Mises σ_vM', value: governingVM, unit: 'MPa', decimals: 2 },
    ],
    steps: [
      {
        labelFa: 'مؤلفه‌های تنش در دورترین تار خمشی K₁',
        labelEn: 'Superposition at Extreme Fiber K₁',
        eqLatex: `\\sigma_x = \\frac{N}{A} \\pm \\frac{M\\,c}{I} = ${fmt(sigmaAxial, 2)} \\pm ${fmt(sigmaBend, 2)} \\Rightarrow ${fmt(sigmaX, 2)}\\text{ MPa} \\;,\\quad \\tau_T = \\frac{T\\,c}{J} = ${fmt(tauT, 2)}\\text{ MPa}`,
      },
      {
        labelFa: 'تنش‌های اصلی و معیار فون‌میسز',
        labelEn: 'Principal Stresses & von Mises Criterion',
        eqLatex: `\\sigma_{1,2} = \\frac{\\sigma_x}{2} \\pm \\sqrt{\\left(\\frac{\\sigma_x}{2}\\right)^2 + \\tau_T^2} = (${fmt(s1, 2)},\\,${fmt(s2, 2)})\\text{ MPa} \\;,\\quad \\sigma_{\\text{vM}} = ${fmt(governingVM, 2)}\\text{ MPa}`,
      },
    ],
  };
}

// 14. Factor of Safety & Required Sizing
export function calcFactorOfSafety(
  P_kN: number,
  sigmaFail_MPa: number,
  targetFS: number,
  actualArea_mm2: number
): CalcOutput {
  if (sigmaFail_MPa <= 0 || targetFS <= 0 || actualArea_mm2 <= 0) {
    return fail('تنش گسیختگی/تسلیم، ضریب اطمینان هدف و مساحت مقطع باید بزرگ‌تر از صفر باشند.', 'Failure strength, target FS, and area must be > 0.');
  }

  const sigmaAllow = sigmaFail_MPa / targetFS;
  const reqArea = (Math.abs(P_kN) * 1000) / sigmaAllow;
  const reqDiam = Math.sqrt((4 * reqArea) / Math.PI);
  const actualStress = (Math.abs(P_kN) * 1000) / actualArea_mm2;
  const actualFS = actualStress > 0 ? sigmaFail_MPa / actualStress : Infinity;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (actualFS < targetFS) {
    warningsFa.push(`مقطع فعلی ناایمن است! ضریب اطمینان واقعی (${fmt(actualFS, 2)}) کمتر از ضریب هدف (${fmt(targetFS, 2)}) است.`);
    warningsEn.push(`Section fails target safety! Actual FS (${fmt(actualFS, 2)}) < Target FS (${fmt(targetFS, 2)}).`);
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'sigma_allow', labelFa: 'تنش مجاز σ_allow', labelEn: 'Allowable Stress σ_allow', value: sigmaAllow, unit: 'MPa', decimals: 2, highlight: true },
      { id: 'req_A', labelFa: 'حداقل مساحت موردنیاز A_req', labelEn: 'Required Area A_req', value: reqArea, unit: 'mm²', decimals: 1 },
      { id: 'req_d', labelFa: 'حداقل قطر میلگرد d_req', labelEn: 'Required Solid Dia d_req', value: reqDiam, unit: 'mm', decimals: 2 },
      { id: 'act_FS', labelFa: 'ضریب اطمینان واقعی فعلی FS_act', labelEn: 'Actual Factor of Safety', value: Number.isFinite(actualFS) ? actualFS : 999, unit: '', decimals: 2, highlight: true },
    ],
    steps: [
      {
        labelFa: 'تنش مجاز طراحی و سطح مقطع موردنیاز',
        labelEn: 'Allowable Stress & Required Area',
        eqLatex: `\\sigma_{\\text{allow}} = \\frac{\\sigma_{\\text{fail}}}{FS_{\\text{req}}} = \\frac{${fmt(sigmaFail_MPa, 1)}}{${fmt(targetFS, 2)}} = ${fmt(sigmaAllow, 2)}\\text{ MPa} \\;\\Rightarrow\\; A_{\\text{req}} = \\frac{P}{\\sigma_{\\text{allow}}} = ${fmt(reqArea, 1)}\\text{ mm}^2`,
      },
      {
        labelFa: 'ارزیابی مقطع موجود',
        labelEn: 'Actual Section Verification',
        eqLatex: `\\sigma_{\\text{actual}} = ${fmt(actualStress, 2)}\\text{ MPa} \\;\\Rightarrow\\; FS_{\\text{actual}} = \\frac{\\sigma_{\\text{fail}}}{\\sigma_{\\text{actual}}} = ${fmt(actualFS, 2)}`,
      },
    ],
  };
}

// 15. Euler Column Buckling Preliminaries
export function calcColumnBuckling(
  E_GPa: number,
  Imin_1e6mm4: number,
  A_mm2: number,
  L_m: number,
  K: number,
  sigmaY_MPa: number
): CalcOutput {
  if (E_GPa <= 0 || Imin_1e6mm4 <= 0 || A_mm2 <= 0 || L_m <= 0 || K <= 0 || sigmaY_MPa <= 0) {
    return fail('تمام پارامترهای ستون (E, I_min, A, L, K, σ_Y) باید بزرگ‌تر از صفر باشند.', 'All column parameters must be > 0.');
  }

  const E_MPa = E_GPa * 1000;
  const I_mm4 = Imin_1e6mm4 * 1e6;
  const Le_mm = K * L_m * 1000;
  const rMin = Math.sqrt(I_mm4 / A_mm2); // mm
  const slenderness = Le_mm / rMin;
  const Pcr_N = (Math.PI ** 2 * E_MPa * I_mm4) / Le_mm ** 2;
  const Pcr_kN = Pcr_N / 1000;
  const sigmaCr_MPa = Pcr_N / A_mm2;
  const ccSlenderness = Math.sqrt((2 * Math.PI ** 2 * E_MPa) / sigmaY_MPa);

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (sigmaCr_MPa > sigmaY_MPa) {
    warningsFa.push(`هشدار: تنش بحرانی اویلر (${fmt(sigmaCr_MPa, 1)} MPa) از تنش تسلیم (${fmt(sigmaY_MPa, 1)} MPa) بیشتر شد! ستون در ناحیه کمانش غیرالاستیک یا تسلیم قرار دارد و فرمول اویلر به‌تنهایی معتبر نیست.`);
    warningsEn.push(`Warning: Euler stress (${fmt(sigmaCr_MPa, 1)} MPa) exceeds yield strength (${fmt(sigmaY_MPa, 1)} MPa). Column is intermediate/short; inelastic buckling or yielding governs!`);
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'Pcr', labelFa: 'بار بحرانی اویلر P_cr', labelEn: 'Euler Critical Load P_cr', value: Pcr_kN, unit: 'kN', decimals: 2, highlight: true },
      { id: 'sigma_cr', labelFa: 'تنش بحرانی اویلر σ_cr', labelEn: 'Euler Critical Stress σ_cr', value: sigmaCr_MPa, unit: 'MPa', decimals: 2 },
      { id: 'slender', labelFa: 'ضریب لاغری مؤثر KL/r', labelEn: 'Slenderness Ratio KL/r', value: slenderness, unit: '', decimals: 1, highlight: true },
      { id: 'r_min', labelFa: 'حداقل شعاع ژیراسیون r_min', labelEn: 'Min Radius of Gyration r_min', value: rMin, unit: 'mm', decimals: 2 },
      { id: 'slend_limit', labelFa: 'ضریب لاغری مرزی الاستیک √(2π²E/σ_Y)', labelEn: 'Elastic Slenderness Transition', value: ccSlenderness, unit: '', decimals: 1 },
    ],
    steps: [
      {
        labelFa: 'طول مؤثر، حداقل شعاع ژیراسیون و ضریب لاغری',
        labelEn: 'Effective Length & Slenderness Ratio',
        eqLatex: `L_e = K\\,L = ${fmt(K * L_m, 2)}\\text{ m} \\;,\\quad r_{\\min} = \\sqrt{\\frac{I_{\\min}}{A}} = ${fmt(rMin, 2)}\\text{ mm} \\;\\Rightarrow\\; \\frac{K L}{r} = ${fmt(slenderness, 1)}`,
      },
      {
        labelFa: 'بار بحرانی و تنش کمانش اویلر',
        labelEn: 'Euler Buckling Load & Stress',
        eqLatex: `P_{\\text{cr}} = \\frac{\\pi^2 E\\,I_{\\min}}{(K L)^2} = ${fmt(Pcr_kN, 2)}\\text{ kN} \\;,\\quad \\sigma_{\\text{cr}} = \\frac{P_{\\text{cr}}}{A} = ${fmt(sigmaCr_MPa, 2)}\\text{ MPa}`,
      },
    ],
  };
}
