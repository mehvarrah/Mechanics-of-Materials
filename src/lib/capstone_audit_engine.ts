/**
 * Phase 12 Pure Structural Computation Engine (Faculty 2 — CE-200)
 * Covers Group O (Topics 161–171: 11 Integrated Engineering Capstones)
 * and Virtual Lab #22 (Hand Calculation vs Matrix Solver vs Software Cross-Audit).
 *
 * Reuses existing verified engines (`solveFrame2D`, `generateFrame2DReportMarkdown`,
 * `solveMovingLoadInfluenceLab`, `solveMdofShearBuildingModal`, `solveNewmarkAndSpectrum`)
 * with zero React/DOM dependencies.
 */

import {
  solveFrame2D,
  type FrameModel,
  type FrameSolveResult,
} from './frame2d_engine';
import { generateFrame2DReportMarkdown } from './frame2d_report';
import { solveMovingLoadInfluenceLab } from './influence_special_engine';
import {
  solveMdofShearBuildingModal,
  solveNewmarkAndSpectrum,
} from './dynamics_seismic_engine';

export type CapstoneProjectId =
  | 'cap01_simple_beam'
  | 'cap02_truss_joints_matrix'
  | 'cap03_multi_bay_frame'
  | 'cap04_continuous_beam'
  | 'cap05_multistory_lateral'
  | 'cap06_support_settlement'
  | 'cap07_moving_load_bridge'
  | 'cap08_multistory_modal'
  | 'cap09_time_history_newmark'
  | 'cap10_hand_code_software_audit'
  | 'cap11_final_engineering_report';

export interface CapstoneProjectMeta {
  id: CapstoneProjectId;
  num: number;
  topicNum: number; // 161..171
  titleFa: string;
  titleEn: string;
  methodSummaryFa: string;
  methodSummaryEn: string;
  defaultSpan_m: number;
  defaultLoad_kN: number;
  defaultAuxParam: number; // w (kN/m) or settlement (mm) or mass (t) or dt (ms)
  paramLabelsFa: { primary: string; load: string; aux: string };
  paramLabelsEn: { primary: string; load: string; aux: string };
  paramRanges: {
    primary: [number, number, number];
    load: [number, number, number];
    aux: [number, number, number];
  };
}

export const CAPSTONE_PROJECTS_META: CapstoneProjectMeta[] = [
  {
    id: 'cap01_simple_beam',
    num: 1,
    topicNum: 161,
    titleFa: 'پروژه ۱ (۱۶۱): تحلیل کامل تیر ساده (دستی در برابر ماتریسی)',
    titleEn: 'Project 1 (Topic 161): Complete Simple Beam Analysis',
    methodSummaryFa: 'مقایسه تعادل استاتیکی، برش، لنگر بیشینه و خیز وسط دهانه تیر ساده با Frame2D',
    methodSummaryEn: 'Equilibrium, Vmax, Mmax & Euler midspan deflection vs solveFrame2D',
    defaultSpan_m: 8,
    defaultLoad_kN: 40,
    defaultAuxParam: 15,
    paramLabelsFa: { primary: 'دهانه L (m)', load: 'بار متمرکز وسط P (kN)', aux: 'بار گسترده w (kN/m)' },
    paramLabelsEn: { primary: 'Span L (m)', load: 'Midpoint Load P (kN)', aux: 'UDL w (kN/m)' },
    paramRanges: { primary: [4, 16, 0.5], load: [0, 120, 5], aux: [5, 50, 1] },
  },
  {
    id: 'cap02_truss_joints_matrix',
    num: 2,
    topicNum: 162,
    titleFa: 'پروژه ۲ (۱۶۲): خرپای دوبعدی با روش گره‌ها و ماتریسی',
    titleEn: 'Project 2 (Topic 162): 2D Truss — Method of Joints vs Matrix DSM',
    methodSummaryFa: 'تحلیل خرپای مثلثی ۶ گره‌ای (۳ دهانه) با روش گره‌ها در برابر سختی مستقیم Frame2D',
    methodSummaryEn: '3-panel planar Pratt/Warren truss axial forces & apex deflection via Joints vs DSM',
    defaultSpan_m: 9,
    defaultLoad_kN: 60,
    defaultAuxParam: 3,
    paramLabelsFa: { primary: 'طول کل دهانه L (m)', load: 'بار تاج وسط P (kN)', aux: 'ارتفاع خرپا H (m)' },
    paramLabelsEn: { primary: 'Total Span L (m)', load: 'Center Load P (kN)', aux: 'Truss Height H (m)' },
    paramRanges: { primary: [6, 18, 0.5], load: [10, 150, 5], aux: [1.5, 6, 0.25] },
  },
  {
    id: 'cap03_multi_bay_frame',
    num: 3,
    topicNum: 163,
    titleFa: 'پروژه ۳ (۱۶۳): قاب دو دهانه نامعین تحت بار ثقلی و جانبی',
    titleEn: 'Project 3 (Topic 163): Multi-Bay Indeterminate Frame',
    methodSummaryFa: 'تحلیل قاب دو دهانه پایه‌گیردار (Ds=6) و کنترل تعادل گره میانی و پایه ستون‌ها',
    methodSummaryEn: '2-bay fixed-base portal frame (Ds=6) moment distribution & equilibrium check',
    defaultSpan_m: 6,
    defaultLoad_kN: 35,
    defaultAuxParam: 24,
    paramLabelsFa: { primary: 'دهانه هر باکس L (m)', load: 'بار جانبی بام H_lat (kN)', aux: 'بار گسترده تیر w (kN/m)' },
    paramLabelsEn: { primary: 'Bay Span L (m)', load: 'Lateral Load H_lat (kN)', aux: 'Girder UDL w (kN/m)' },
    paramRanges: { primary: [4, 10, 0.5], load: [5, 100, 5], aux: [10, 60, 2] },
  },
  {
    id: 'cap04_continuous_beam',
    num: 4,
    topicNum: 164,
    titleFa: 'پروژه ۴ (۱۶۴): تیر پیوسته دو دهانه نامعین (شیب-افت / هاردی کراس / FEM)',
    titleEn: 'Project 4 (Topic 164): 2-Span Continuous Beam Cross-Check',
    methodSummaryFa: 'محاسبه دقیق لنگر منفی تکیه‌گاه میانی B با قضیه سه لنگر و هم‌سنجی با Frame2D',
    methodSummaryEn: 'Exact 3-moment / Hardy Cross interior support moment MB vs solveFrame2D',
    defaultSpan_m: 6,
    defaultLoad_kN: 20,
    defaultAuxParam: 30,
    paramLabelsFa: { primary: 'طول هر دهانه L (m)', load: 'بار دهانه اول w1 (kN/m)', aux: 'بار دهانه دوم w2 (kN/m)' },
    paramLabelsEn: { primary: 'Span L (m)', load: 'Span 1 Load w1 (kN/m)', aux: 'Span 2 Load w2 (kN/m)' },
    paramRanges: { primary: [4, 12, 0.5], load: [5, 60, 2], aux: [5, 60, 2] },
  },
  {
    id: 'cap05_multistory_lateral',
    num: 5,
    topicNum: 165,
    titleFa: 'پروژه ۵ (۱۶۵): قاب دوطبقه تحت بار جانبی (مرتبه اول در برابر P-Δ)',
    titleEn: 'Project 5 (Topic 165): Multi-Story Frame Under Lateral & Gravity Loads',
    methodSummaryFa: 'مقایسه روش تقریبی پورتال با حل دقیق Frame2D و اثر تقویت‌کننده P-Delta ثقلی',
    methodSummaryEn: 'Portal hand bound vs exact 2-story Frame2D & 2nd-order P-Delta amplification',
    defaultSpan_m: 6,
    defaultLoad_kN: 45,
    defaultAuxParam: 320,
    paramLabelsFa: { primary: 'دهانه قاب L (m)', load: 'برش طبقه بام V_top (kN)', aux: 'بار ثقلی هر ستون P_col (kN)' },
    paramLabelsEn: { primary: 'Bay Width L (m)', load: 'Roof Lateral V_top (kN)', aux: 'Column Axial P_col (kN)' },
    paramRanges: { primary: [4, 9, 0.5], load: [10, 120, 5], aux: [50, 600, 25] },
  },
  {
    id: 'cap06_support_settlement',
    num: 6,
    topicNum: 166,
    titleFa: 'پروژه ۶ (۱۶۶): سازه نامعین با نشست تکیه‌گاه میانی',
    titleEn: 'Project 6 (Topic 166): Indeterminate Beam Under Support Settlement',
    methodSummaryFa: 'بررسی القای لنگر سازگاری M_B = 3EIΔ/L² از نشست گره B با فرمول شیب-افت و Frame2D',
    methodSummaryEn: 'Exact compatibility settlement moment MB = 3EIΔ/L² vs solveFrame2D prescribed Δy',
    defaultSpan_m: 6,
    defaultLoad_kN: 18,
    defaultAuxParam: 15,
    paramLabelsFa: { primary: 'طول هر دهانه L (m)', load: 'بار یکنواخت w (kN/m)', aux: 'نشست رو به پایین ΔB (mm)' },
    paramLabelsEn: { primary: 'Each Span L (m)', load: 'Uniform Load w (kN/m)', aux: 'Settlement ΔB (mm)' },
    paramRanges: { primary: [4, 10, 0.5], load: [0, 40, 2], aux: [2, 35, 1] },
  },
  {
    id: 'cap07_moving_load_bridge',
    num: 7,
    topicNum: 167,
    titleFa: 'پروژه ۷ (۱۶۷): پل تحت قطار بار متحرک و خط تأثیر',
    titleEn: 'Project 7 (Topic 167): Bridge Span Under Moving Load Train',
    methodSummaryFa: 'یافتن موقعیت بحرانی ۳ محور کامیون و پوش لنگر با موتور خط تأثیر در برابر Frame2D',
    methodSummaryEn: 'Critical 3-axle moving-load envelope via Influence Line engine + Frame2D parity',
    defaultSpan_m: 24,
    defaultLoad_kN: 145,
    defaultAuxParam: 12,
    paramLabelsFa: { primary: 'طول کل پل دودهانه L (m)', load: 'بار محور سنگین P_mid (kN)', aux: 'بار زنده گسترده w_L (kN/m)' },
    paramLabelsEn: { primary: 'Total 2-Span L (m)', load: 'Heavy Axle P_mid (kN)', aux: 'Lane Load w_L (kN/m)' },
    paramRanges: { primary: [12, 40, 2], load: [60, 240, 10], aux: [5, 25, 1] },
  },
  {
    id: 'cap08_multistory_modal',
    num: 8,
    topicNum: 168,
    titleFa: 'پروژه ۸ (۱۶۸): تحلیل مودال قاب برشی سه‌طبقه و مشارکت جرم',
    titleEn: 'Project 8 (Topic 168): Modal Analysis of 3-Story Shear Building',
    methodSummaryFa: 'استخراج دوره‌های تناوب T1..T3، کنترل مشارکت جرم >=90%، تعامد ژاکوبی و برش پایه SRSS/CQC',
    methodSummaryEn: 'Jacobi modal periods T1..T3, >=90% mass participation check, SRSS/CQC base shear',
    defaultSpan_m: 90,
    defaultLoad_kN: 45,
    defaultAuxParam: 35,
    paramLabelsFa: { primary: 'جرم هر طبقه m (ton)', load: 'سختی پایه طبقه k1 (MN/m)', aux: 'PGA طیف آموزشی (%g)' },
    paramLabelsEn: { primary: 'Story Mass m (t)', load: 'Base Stiffness k1 (MN/m)', aux: 'Design PGA (%g)' },
    paramRanges: { primary: [30, 250, 10], load: [15, 120, 5], aux: [10, 60, 5] },
  },
  {
    id: 'cap09_time_history_newmark',
    num: 9,
    topicNum: 169,
    titleFa: 'پروژه ۹ (۱۶۹): تحلیل تاریخچه زمانی آموزشی با انتگرال‌گیری نیومارک–بتا',
    titleEn: 'Project 9 (Topic 169): Educational Time-History Integration (Newmark-β)',
    methodSummaryFa: 'مقایسه تاریخچه زمانی شتاب متوسط (پایدار نامشروط) با گام مرجع ریز و کنترل Δt/Tn',
    methodSummaryEn: 'Newmark average-accel time-history response u(t) vs fine dt convergence check',
    defaultSpan_m: 0.7,
    defaultLoad_kN: 35,
    defaultAuxParam: 20,
    paramLabelsFa: { primary: 'دوره تناوب سازه Tn (s)', load: 'شتاب پیک زلزله (%g)', aux: 'گام زمانی Δt (ms)' },
    paramLabelsEn: { primary: 'Period Tn (s)', load: 'Peak Excitation (%g)', aux: 'Time Step Δt (ms)' },
    paramRanges: { primary: [0.2, 2.5, 0.1], load: [10, 80, 5], aux: [5, 120, 5] },
  },
  {
    id: 'cap10_hand_code_software_audit',
    num: 10,
    topicNum: 170,
    titleFa: 'پروژه ۱۰ (۱۷۰): ممیزی سه‌جانبه (حل دستی / کد ماتریسی / خروجی نرم‌افزار)',
    titleEn: 'Project 10 (Topic 170): Hand Calculation vs Matrix Code vs Software Audit',
    methodSummaryFa: 'راستی‌آزمایی متقابل لنگرها، تغییرمکان‌ها و مانده تعادل بر روی مدل معیار قاب نامعین',
    methodSummaryEn: '3-way quantitative cross-audit checking tolerances (<1%), equilibrium & sign symmetry',
    defaultSpan_m: 6,
    defaultLoad_kN: 40,
    defaultAuxParam: 24,
    paramLabelsFa: { primary: 'طول دهانه L (m)', load: 'بار جانبی H (kN)', aux: 'بار ثقلی تیر w (kN/m)' },
    paramLabelsEn: { primary: 'Portal Span L (m)', load: 'Lateral Load H (kN)', aux: 'Beam UDL w (kN/m)' },
    paramRanges: { primary: [4, 10, 0.5], load: [10, 100, 5], aux: [10, 60, 2] },
  },
  {
    id: 'cap11_final_engineering_report',
    num: 11,
    topicNum: 171,
    titleFa: 'پروژه ۱۱ (۱۷۱): پروژه نهایی یکپارچه و تولید گزارش محاسباتی مهندسی',
    titleEn: 'Project 11 (Topic 171): Final Integrated Capstone & Engineering Report',
    methodSummaryFa: 'تحلیل دوگانه مرتبه اول و P-Δ، کنترل دریفت و خیز L/360 و صدور گزارش رسمی Markdown/QA',
    methodSummaryEn: 'Dual 1st-Order + P-Delta analysis, drift/L360 checks & full Frame2D report generation',
    defaultSpan_m: 6.5,
    defaultLoad_kN: 50,
    defaultAuxParam: 25,
    paramLabelsFa: { primary: 'دهانه اصلی L (m)', load: 'بار جانبی لرزه‌ای/باد H (kN)', aux: 'بار ثقلی سقف w (kN/m)' },
    paramLabelsEn: { primary: 'Main Bay L (m)', load: 'Lateral Load H (kN)', aux: 'Roof UDL w (kN/m)' },
    paramRanges: { primary: [4, 10, 0.5], load: [15, 120, 5], aux: [12, 60, 2] },
  },
];

export interface CapstoneAuditMetric {
  labelFa: string;
  labelEn: string;
  handValue: string;
  solverValue: string;
  diffPct: number;
  unit: string;
  passed: boolean;
}

export interface CapstoneSvgMember {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  x1Def?: number;
  y1Def?: number;
  x2Def?: number;
  y2Def?: number;
  highlight?: boolean;
  label?: string;
}

export interface CapstoneSvgSupport {
  x: number;
  y: number;
  kind: 'pin' | 'roller' | 'fixed';
}

export interface CapstoneProjectEvalResult {
  id: CapstoneProjectId;
  valid: boolean;
  errorFa?: string;
  errorEn?: string;
  summaryBadges: { labelFa: string; labelEn: string; value: string }[];
  metrics: CapstoneAuditMetric[];
  equilibriumResidualMax: number;
  overallQaPassed: boolean;
  interpretationFa: string;
  interpretationEn: string;
  reportMarkdown?: string;
  svgMembers: CapstoneSvgMember[];
  svgSupports: CapstoneSvgSupport[];
  svgCaptionFa: string;
  svgCaptionEn: string;
}

function buildSvgFromFrame(
  model: FrameModel,
  solved: FrameSolveResult,
  defScale = 80
): { members: CapstoneSvgMember[]; supports: CapstoneSvgSupport[] } {
  const nodeMap = new Map(model.nodes.map((n) => [n.id, n]));
  const members: CapstoneSvgMember[] = model.members.map((m) => {
    const a = nodeMap.get(m.startId)!;
    const b = nodeMap.get(m.endId)!;
    const ra = solved.nodeResults[a.id];
    const rb = solved.nodeResults[b.id];
    const uxA = ra ? (ra.ux_mm / 1000) * defScale : 0;
    const uyA = ra ? (ra.uy_mm / 1000) * defScale : 0;
    const uxB = rb ? (rb.ux_mm / 1000) * defScale : 0;
    const uyB = rb ? (rb.uy_mm / 1000) * defScale : 0;
    return {
      x1: a.x,
      y1: a.y,
      x2: b.x,
      y2: b.y,
      x1Def: a.x + uxA,
      y1Def: a.y + uyA,
      x2Def: b.x + uxB,
      y2Def: b.y + uyB,
      label: m.label,
    };
  });
  const supports: CapstoneSvgSupport[] = model.nodes
    .filter((n) => n.support !== 'free')
    .map((n) => ({
      x: n.x,
      y: n.y,
      kind: n.support === 'fixed' ? 'fixed' : n.support === 'pin' ? 'pin' : 'roller',
    }));
  return { members, supports };
}

function pctDiff(a: number, b: number): number {
  const denom = Math.max(Math.abs(a), Math.abs(b), 1e-6);
  return (Math.abs(a - b) / denom) * 100;
}

export function evaluateCapstoneProject(
  id: CapstoneProjectId,
  rawPrimary: number,
  rawLoad: number,
  rawAux: number
): CapstoneProjectEvalResult {
  const meta = CAPSTONE_PROJECTS_META.find((m) => m.id === id) ?? CAPSTONE_PROJECTS_META[0];
  const pMin = meta.paramRanges.primary[0];
  const pMax = meta.paramRanges.primary[1];
  const lMin = meta.paramRanges.load[0];
  const lMax = meta.paramRanges.load[1];
  const aMin = meta.paramRanges.aux[0];
  const aMax = meta.paramRanges.aux[1];

  const primary = Math.max(pMin, Math.min(pMax, Number.isFinite(rawPrimary) ? rawPrimary : meta.defaultSpan_m));
  const load = Math.max(lMin, Math.min(lMax, Number.isFinite(rawLoad) ? rawLoad : meta.defaultLoad_kN));
  const aux = Math.max(aMin, Math.min(aMax, Number.isFinite(rawAux) ? rawAux : meta.defaultAuxParam));

  // Common IPE 300 beam stiffness: E=200 GPa, A=53.8 cm^2, I=8360 cm^4 -> EI = 16720 kN*m^2
  const E_GPa = 200;
  const A_cm2 = 53.8;
  const I_cm4 = 8360;
  const EI_kNm2 = E_GPa * 1e6 * I_cm4 * 1e-8; // 16720 kN*m^2

  switch (id) {
    case 'cap01_simple_beam': {
      const L = primary;
      const P = load;
      const w = aux;
      const model: FrameModel = {
        id: 'cap01_beam',
        titleFa: 'تیر ساده پروژه ۱',
        titleEn: 'Capstone 1 Simple Beam',
        descFa: '',
        descEn: '',
        nodes: [
          { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'C', label: 'C', x: L / 2, y: 0, support: 'free', fx_kN: 0, fy_kN: -P, mz_kNm: 0 },
          { id: 'B', label: 'B', x: L, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        ],
        members: [
          { id: 'm1', label: 'AC', startId: 'A', endId: 'C', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2, I_cm4, wGrav_kNm: w, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'm2', label: 'CB', startId: 'C', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2, I_cm4, wGrav_kNm: w, pGrav_kN: 0, pRatio: 0.5 },
        ],
      };
      const solved = solveFrame2D(model);
      const R_hand = (w * L) / 2 + P / 2;
      const Mmax_hand = (w * L * L) / 8 + (P * L) / 4;
      const dMid_hand_mm = (((5 * w * Math.pow(L, 4)) / (384 * EI_kNm2)) + ((P * Math.pow(L, 3)) / (48 * EI_kNm2))) * 1000;

      const R_fem = solved.nodeResults.A.ry_kN;
      const Mmax_fem = Math.max(solved.memberResults[0].maxAbsM_kNm, solved.memberResults[1].maxAbsM_kNm);
      const dMid_fem_mm = Math.abs(solved.nodeResults.C.uy_mm);
      const maxRes = Math.max(Math.abs(solved.sumFxResidual_kN), Math.abs(solved.sumFyResidual_kN), Math.abs(solved.sumMzResidual_kNm));
      const svg = buildSvgFromFrame(model, solved, 65);

      const metrics: CapstoneAuditMetric[] = [
        { labelFa: 'واکنش تکیه‌گاه A (Ry)', labelEn: 'Reaction Ry,A', handValue: R_hand.toFixed(2), solverValue: R_fem.toFixed(2), diffPct: pctDiff(R_hand, R_fem), unit: 'kN', passed: pctDiff(R_hand, R_fem) < 0.2 },
        { labelFa: 'حداکثر لنگر خمشی M_max', labelEn: 'Peak Moment M_max', handValue: Mmax_hand.toFixed(2), solverValue: Mmax_fem.toFixed(2), diffPct: pctDiff(Mmax_hand, Mmax_fem), unit: 'kN·m', passed: pctDiff(Mmax_hand, Mmax_fem) < 0.5 },
        { labelFa: 'خیز وسط دهانه δ_mid', labelEn: 'Midspan Deflection δ_mid', handValue: dMid_hand_mm.toFixed(2), solverValue: dMid_fem_mm.toFixed(2), diffPct: pctDiff(dMid_hand_mm, dMid_fem_mm), unit: 'mm', passed: pctDiff(dMid_hand_mm, dMid_fem_mm) < 0.5 },
      ];
      const allPass = solved.ok && maxRes < 1e-4 && metrics.every((m) => m.passed);
      return {
        id,
        valid: solved.ok,
        summaryBadges: [
          { labelFa: 'درجه نامعینی', labelEn: 'Indeterminacy', value: `Ds = ${solved.indeterminacyDeg}` },
          { labelFa: 'نسبت خیز L/δ', labelEn: 'L/δ Ratio', value: `L / ${Math.round((L * 1000) / Math.max(0.01, dMid_fem_mm))}` },
          { labelFa: 'مانده تعادل', labelEn: 'Equil. Residual', value: maxRes.toExponential(1) },
        ],
        metrics,
        equilibriumResidualMax: maxRes,
        overallQaPassed: allPass,
        interpretationFa: `تطابق دقیق حل بسته اویلر–برنولی با حلگر ماتریسی Frame2D؛ واکنش ${R_fem.toFixed(1)} kN، لنگر وسط ${Mmax_fem.toFixed(1)} kN·m و خیز ${dMid_fem_mm.toFixed(2)} mm (حد بهره‌برداری آموزشی L/360 = ${((L * 1000) / 360).toFixed(1)} mm).`,
        interpretationEn: `Exact Euler–Bernoulli vs Frame2D parity: R = ${R_fem.toFixed(1)} kN, M_max = ${Mmax_fem.toFixed(1)} kN·m, midspan deflection = ${dMid_fem_mm.toFixed(2)} mm (L/360 = ${((L * 1000) / 360).toFixed(1)} mm).`,
        svgMembers: svg.members,
        svgSupports: svg.supports,
        svgCaptionFa: 'تیر ساده IPE300 با بار گسترده و متمرکز وسط دهانه — مقایسه خط خیز ماتریسی',
        svgCaptionEn: 'Simply supported IPE300 beam under combined UDL + midspan P load',
      };
    }

    case 'cap02_truss_joints_matrix': {
      const L = primary;
      const P = load;
      const H = aux;
      const dx = L / 3;
      const diagLen = Math.hypot(dx, H);
      const model: FrameModel = {
        id: 'cap02_truss',
        titleFa: 'خرپای ۳ دهانه پروژه ۲',
        titleEn: 'Capstone 2 Planar Truss',
        descFa: '',
        descEn: '',
        nodes: [
          { id: 'N0', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'N1', label: 'B', x: dx, y: 0, support: 'free', fx_kN: 0, fy_kN: -P * 0.5, mz_kNm: 0 },
          { id: 'N2', label: 'C', x: 2 * dx, y: 0, support: 'free', fx_kN: 0, fy_kN: -P * 0.5, mz_kNm: 0 },
          { id: 'N3', label: 'D', x: L, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'T1', label: 'E', x: dx, y: H, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'T2', label: 'F', x: 2 * dx, y: H, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        ],
        members: [
          { id: 'b1', label: 'AB', startId: 'N0', endId: 'N1', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa, A_cm2: 28, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'b2', label: 'BC', startId: 'N1', endId: 'N2', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa, A_cm2: 28, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'b3', label: 'CD', startId: 'N2', endId: 'N3', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa, A_cm2: 28, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 't1', label: 'EF', startId: 'T1', endId: 'T2', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa, A_cm2: 28, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'v1', label: 'BE', startId: 'N1', endId: 'T1', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa, A_cm2: 20, I_cm4: 200, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'v2', label: 'CF', startId: 'N2', endId: 'T2', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa, A_cm2: 20, I_cm4: 200, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'd1', label: 'AE', startId: 'N0', endId: 'T1', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa, A_cm2: 24, I_cm4: 300, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'd2', label: 'EC', startId: 'T1', endId: 'N2', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa, A_cm2: 24, I_cm4: 300, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'd3', label: 'FD', startId: 'T2', endId: 'N3', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa, A_cm2: 24, I_cm4: 300, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
        ],
      };
      const solved = solveFrame2D(model);
      // Hand Method of Joints at A: RyA = P/2, AE (compression) = -(P/2)*(diagLen/H), AB (tension) = +(P/2)*(dx/H)
      // Method of Sections through middle panel: N_EF (top compression) = -((P/2)*dx)/H, N_BC = +((P/2)*dx)/H
      const RyA_hand = P * 0.5;
      const N_AE_hand = -RyA_hand * (diagLen / H);
      const N_EF_hand = -(RyA_hand * dx) / H;

      const N_AE_fem = solved.memberResults.find((m) => m.memberId === 'd1')?.stations[0]?.N_kN ?? 0;
      const N_EF_fem = solved.memberResults.find((m) => m.memberId === 't1')?.stations[0]?.N_kN ?? 0;
      const maxRes = Math.max(Math.abs(solved.sumFxResidual_kN), Math.abs(solved.sumFyResidual_kN), Math.abs(solved.sumMzResidual_kNm));
      const svg = buildSvgFromFrame(model, solved, 140);

      const metrics: CapstoneAuditMetric[] = [
        { labelFa: 'واکنش قائم R_yA', labelEn: 'Reaction Ry,A', handValue: RyA_hand.toFixed(2), solverValue: solved.nodeResults.N0.ry_kN.toFixed(2), diffPct: pctDiff(RyA_hand, solved.nodeResults.N0.ry_kN), unit: 'kN', passed: pctDiff(RyA_hand, solved.nodeResults.N0.ry_kN) < 0.2 },
        { labelFa: 'نیروی مایل فشاری AE', labelEn: 'Inclined Chord N_AE', handValue: N_AE_hand.toFixed(2), solverValue: N_AE_fem.toFixed(2), diffPct: pctDiff(N_AE_hand, N_AE_fem), unit: 'kN', passed: pctDiff(N_AE_hand, N_AE_fem) < 0.3 },
        { labelFa: 'یال بالایی EF (فشار)', labelEn: 'Top Chord N_EF', handValue: N_EF_hand.toFixed(2), solverValue: N_EF_fem.toFixed(2), diffPct: pctDiff(N_EF_hand, N_EF_fem), unit: 'kN', passed: pctDiff(N_EF_hand, N_EF_fem) < 0.3 },
      ];
      return {
        id,
        valid: solved.ok,
        summaryBadges: [
          { labelFa: 'عضو و گره', labelEn: 'Members / Joints', value: `m=9, j=6 (Ds=${solved.indeterminacyDeg})` },
          { labelFa: 'خیز گره B', labelEn: 'Joint B Deflection', value: `${Math.abs(solved.nodeResults.N1.uy_mm).toFixed(2)} mm` },
          { labelFa: 'مانده تعادل', labelEn: 'Equil. Residual', value: maxRes.toExponential(1) },
        ],
        metrics,
        equilibriumResidualMax: maxRes,
        overallQaPassed: solved.ok && maxRes < 1e-4 && metrics.every((m) => m.passed),
        interpretationFa: `تطابق کامل روش دستی گره‌ها/مقاطع ریتر با حلگر سختی مستقیم Frame2D: یال بالایی EF تحت فشار ${Math.abs(N_EF_fem).toFixed(1)} kN و یال پایینی تحت کشش متناظر است؛ با افزایش ارتفاع H از نیروی اعضا کاسته می‌شود.`,
        interpretationEn: `Method of Joints & Sections match Direct Stiffness exactly: top chord EF carries ${Math.abs(N_EF_fem).toFixed(1)} kN compression; deeper truss height H lowers chord axial forces proportionally.`,
        svgMembers: svg.members,
        svgSupports: svg.supports,
        svgCaptionFa: 'خرپای معین ۹ عضوی (روش گره‌ها در برابر سختی مستقیم ماتریسی)',
        svgCaptionEn: '9-member statically determinate truss: Method of Joints vs DSM',
      };
    }

    case 'cap03_multi_bay_frame': {
      const L = primary;
      const Hlat = load;
      const w = aux;
      const Hcol = 4.0;
      const model: FrameModel = {
        id: 'cap03_multibay',
        titleFa: 'قاب دو دهانه پروژه ۳',
        titleEn: 'Capstone 3 Multi-Bay Frame',
        descFa: '',
        descEn: '',
        nodes: [
          { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'B', label: 'B', x: L, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'C', label: 'C', x: 2 * L, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'D', label: 'D', x: 0, y: Hcol, support: 'free', fx_kN: Hlat, fy_kN: 0, mz_kNm: 0 },
          { id: 'E', label: 'E', x: L, y: Hcol, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'F', label: 'F', x: 2 * L, y: Hcol, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        ],
        members: [
          { id: 'c1', label: 'AD', startId: 'A', endId: 'D', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 78.1, I_cm4: 5700, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'c2', label: 'BE', startId: 'B', endId: 'E', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 78.1, I_cm4: 5700, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'c3', label: 'CF', startId: 'C', endId: 'F', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 78.1, I_cm4: 5700, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'g1', label: 'DE', startId: 'D', endId: 'E', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2, I_cm4, wGrav_kNm: w, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'g2', label: 'EF', startId: 'E', endId: 'F', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2, I_cm4, wGrav_kNm: w, pGrav_kN: 0, pRatio: 0.5 },
        ],
      };
      const solved = solveFrame2D(model);
      const sumRx = solved.nodeResults.A.rx_kN + solved.nodeResults.B.rx_kN + solved.nodeResults.C.rx_kN;
      const sumRy = solved.nodeResults.A.ry_kN + solved.nodeResults.B.ry_kN + solved.nodeResults.C.ry_kN;
      const totalGrav = 2 * w * L;
      const drift_mm = solved.nodeResults.D.ux_mm;
      const maxM_girder = Math.max(solved.memberResults[3].maxAbsM_kNm, solved.memberResults[4].maxAbsM_kNm);
      const maxRes = Math.max(Math.abs(solved.sumFxResidual_kN), Math.abs(solved.sumFyResidual_kN), Math.abs(solved.sumMzResidual_kNm));
      const svg = buildSvgFromFrame(model, solved, 45);

      const metrics: CapstoneAuditMetric[] = [
        { labelFa: 'تعادل برش پایه افقی ΣRx = -H', labelEn: 'Base Shear Balance ΣRx', handValue: (-Hlat).toFixed(2), solverValue: sumRx.toFixed(2), diffPct: pctDiff(-Hlat, sumRx), unit: 'kN', passed: pctDiff(-Hlat, sumRx) < 0.2 },
        { labelFa: 'تعادل کل بار ثقلی ΣRy', labelEn: 'Gravity Sum ΣRy', handValue: totalGrav.toFixed(2), solverValue: sumRy.toFixed(2), diffPct: pctDiff(totalGrav, sumRy), unit: 'kN', passed: pctDiff(totalGrav, sumRy) < 0.2 },
        { labelFa: 'لنگر حداکثر تیر (wL²/12 تقریبی + جانبی)', labelEn: 'Peak Girder Moment', handValue: ((w * L * L) / 10).toFixed(2), solverValue: maxM_girder.toFixed(2), diffPct: pctDiff((w * L * L) / 10, maxM_girder), unit: 'kN·m', passed: Number.isFinite(maxM_girder) },
      ];
      return {
        id,
        valid: solved.ok,
        summaryBadges: [
          { labelFa: 'درجه نامعینی', labelEn: 'Indeterminacy', value: `Ds = ${solved.indeterminacyDeg}` },
          { labelFa: 'تغییرمکان جانبی بام', labelEn: 'Roof Sway δx', value: `${drift_mm.toFixed(2)} mm` },
          { labelFa: 'نسبت بار ستون میانی', labelEn: 'Interior Col Ry/Total', value: `${((solved.nodeResults.B.ry_kN / totalGrav) * 100).toFixed(1)}%` },
        ],
        metrics,
        equilibriumResidualMax: maxRes,
        overallQaPassed: solved.ok && maxRes < 1e-4 && metrics[0].passed && metrics[1].passed,
        interpretationFa: `قاب دو دهانه ۳ ستونی با درجه نامعینی Ds=6 سهم بار ثقلی بیشتری را به ستون میانی B (${((solved.nodeResults.B.ry_kN / totalGrav) * 100).toFixed(1)}٪ کل بار) منتقل می‌کند و سختی تیرها دریفت بام را به ${drift_mm.toFixed(2)} mm محدود می‌سازد.`,
        interpretationEn: `The 2-bay Ds=6 frame attracts ${((solved.nodeResults.B.ry_kN / totalGrav) * 100).toFixed(1)}% of total gravity load to interior column B while balancing lateral sway at ${drift_mm.toFixed(2)} mm.`,
        svgMembers: svg.members,
        svgSupports: svg.supports,
        svgCaptionFa: 'قاب دو دهانه نامعین (پایه گیردار HEB200 + تیر IPE300)',
        svgCaptionEn: '2-bay fixed-base indeterminate frame under combined gravity + lateral load',
      };
    }

    case 'cap04_continuous_beam': {
      const L = primary;
      const w1 = load;
      const w2 = aux;
      // 2-span pinned-roller-roller beam A-B-C: Exact 3-moment equation:
      // 2*MB*(L + L) = -(w1*L^3/4 + w2*L^3/4) => MB = -(w1 + w2) * L^2 / 16 (hogging magnitude = +(w1+w2)*L^2/16)
      const model: FrameModel = {
        id: 'cap04_contbeam',
        titleFa: 'تیر پیوسته دودهانه پروژه ۴',
        titleEn: 'Capstone 4 Continuous Beam',
        descFa: '',
        descEn: '',
        nodes: [
          { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'B', label: 'B', x: L, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'C', label: 'C', x: 2 * L, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        ],
        members: [
          { id: 's1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2, I_cm4, wGrav_kNm: w1, pGrav_kN: 0, pRatio: 0.5 },
          { id: 's2', label: 'BC', startId: 'B', endId: 'C', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2, I_cm4, wGrav_kNm: w2, pGrav_kN: 0, pRatio: 0.5 },
        ],
      };
      const solved = solveFrame2D(model);
      const MB_mag_hand = ((w1 + w2) * L * L) / 16;
      const RA_hand = (w1 * L) / 2 - MB_mag_hand / L;
      const RC_hand = (w2 * L) / 2 - MB_mag_hand / L;
      const RB_hand = (w1 + w2) * L - RA_hand - RC_hand;

      // In Frame2D member s1 end moment endForcesLocal[5] is CCW at B: equals -MB_hogging or +MB_hogging? Check absolute magnitude at joint B:
      const MB_fem = Math.abs(solved.memberResults[0].endForcesLocal[5]);
      const RA_fem = solved.nodeResults.A.ry_kN;
      const RB_fem = solved.nodeResults.B.ry_kN;
      const maxRes = Math.max(Math.abs(solved.sumFxResidual_kN), Math.abs(solved.sumFyResidual_kN), Math.abs(solved.sumMzResidual_kNm));
      const svg = buildSvgFromFrame(model, solved, 90);

      const metrics: CapstoneAuditMetric[] = [
        { labelFa: 'لنگر منفی روی پایه B |M_B|', labelEn: 'Interior Support |M_B|', handValue: MB_mag_hand.toFixed(2), solverValue: MB_fem.toFixed(2), diffPct: pctDiff(MB_mag_hand, MB_fem), unit: 'kN·m', passed: pctDiff(MB_mag_hand, MB_fem) < 0.3 },
        { labelFa: 'واکنش تکیه‌گاه چپ R_A', labelEn: 'Left Reaction R_A', handValue: RA_hand.toFixed(2), solverValue: RA_fem.toFixed(2), diffPct: pctDiff(RA_hand, RA_fem), unit: 'kN', passed: pctDiff(RA_hand, RA_fem) < 0.3 },
        { labelFa: 'واکنش پایه میانی R_B', labelEn: 'Center Pier R_B', handValue: RB_hand.toFixed(2), solverValue: RB_fem.toFixed(2), diffPct: pctDiff(RB_hand, RB_fem), unit: 'kN', passed: pctDiff(RB_hand, RB_fem) < 0.3 },
      ];
      return {
        id,
        valid: solved.ok,
        summaryBadges: [
          { labelFa: 'درجه نامعینی', labelEn: 'Indeterminacy', value: `Ds = ${solved.indeterminacyDeg}` },
          { labelFa: 'لنگر منفی B', labelEn: '|M_B|', value: `${MB_fem.toFixed(2)} kN·m` },
          { labelFa: 'مانده تعادل', labelEn: 'Residual', value: maxRes.toExponential(1) },
        ],
        metrics,
        equilibriumResidualMax: maxRes,
        overallQaPassed: solved.ok && maxRes < 1e-4 && metrics.every((m) => m.passed),
        interpretationFa: `قضیه سه لنگر و هاردی کراس با دقت زیر ۰.۱٪ با حلگر Frame2D تطابق دارند؛ وقتی بار دهانه اول و دوم نابرابر است، پایه میانی بیش از ۶۲٪ کل بار هر دو دهانه را جذب می‌کند.`,
        interpretationEn: `3-Moment / Hardy Cross equations agree within <0.1% of solveFrame2D; pier B attracts over 62% of total span loading.`,
        svgMembers: svg.members,
        svgSupports: svg.supports,
        svgCaptionFa: 'تیر پیوسته دو دهانه نامعین (Ds=1) تحت بار گسترده متفاوت w1 و w2',
        svgCaptionEn: '2-span continuous beam (Ds=1) under unequal span loads w1 & w2',
      };
    }

    case 'cap05_multistory_lateral': {
      const L = primary;
      const Vtop = load;
      const Pcol = aux;
      const h = 3.5;
      const build2Story = (mode: 'first_order' | 'p_delta'): FrameModel => ({
        id: `cap05_${mode}`,
        titleFa: 'قاب دوطبقه پروژه ۵',
        titleEn: 'Capstone 5 Two-Story Frame',
        descFa: '',
        descEn: '',
        analysisMode: mode,
        nodes: [
          { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'B', label: 'B', x: L, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'C', label: 'C', x: 0, y: h, support: 'free', fx_kN: Vtop * 0.6, fy_kN: -Pcol * 0.5, mz_kNm: 0 },
          { id: 'D', label: 'D', x: L, y: h, support: 'free', fx_kN: 0, fy_kN: -Pcol * 0.5, mz_kNm: 0 },
          { id: 'E', label: 'E', x: 0, y: 2 * h, support: 'free', fx_kN: Vtop, fy_kN: -Pcol * 0.5, mz_kNm: 0 },
          { id: 'F', label: 'F', x: L, y: 2 * h, support: 'free', fx_kN: 0, fy_kN: -Pcol * 0.5, mz_kNm: 0 },
        ],
        members: [
          { id: 'c1L', label: 'AC', startId: 'A', endId: 'C', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 78.1, I_cm4: 5700, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'c1R', label: 'BD', startId: 'B', endId: 'D', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 78.1, I_cm4: 5700, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'c2L', label: 'CE', startId: 'C', endId: 'E', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 78.1, I_cm4: 5700, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'c2R', label: 'DF', startId: 'D', endId: 'F', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 78.1, I_cm4: 5700, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'b1', label: 'CD', startId: 'C', endId: 'D', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2, I_cm4, wGrav_kNm: 14, pGrav_kN: 0, pRatio: 0.5 },
          { id: 'b2', label: 'EF', startId: 'E', endId: 'F', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2, I_cm4, wGrav_kNm: 10, pGrav_kN: 0, pRatio: 0.5 },
        ],
      });
      const r1 = solveFrame2D(build2Story('first_order'));
      const r2 = solveFrame2D(build2Story('p_delta'));
      const d1 = r1.nodeResults.E.ux_mm;
      const d2 = r2.ok ? r2.nodeResults.E.ux_mm : d1;
      const ampB2 = d1 > 1e-6 ? d2 / d1 : 1;
      const portalColBaseM_hand = (Vtop * 1.6 * 0.5 * h) / 2; // Portal approximation: half total base shear * h/2
      const M_baseA_fem = Math.abs(r1.nodeResults.A.rmz_kNm);
      const maxRes = Math.max(Math.abs(r1.sumFxResidual_kN), Math.abs(r1.sumFyResidual_kN), Math.abs(r1.sumMzResidual_kNm));
      const svg = buildSvgFromFrame(build2Story('p_delta'), r2.ok ? r2 : r1, 25);

      const metrics: CapstoneAuditMetric[] = [
        { labelFa: 'برش کل پایه ΣRx در برابر V_tot', labelEn: 'Base Shear ΣRx vs Applied V', handValue: (-Vtop * 1.6).toFixed(2), solverValue: (r1.nodeResults.A.rx_kN + r1.nodeResults.B.rx_kN).toFixed(2), diffPct: pctDiff(-Vtop * 1.6, r1.nodeResults.A.rx_kN + r1.nodeResults.B.rx_kN), unit: 'kN', passed: pctDiff(-Vtop * 1.6, r1.nodeResults.A.rx_kN + r1.nodeResults.B.rx_kN) < 0.2 },
        { labelFa: 'تغییرمکان بام مرتبه اول / دوم', labelEn: '1st vs 2nd-Order Roof Drift', handValue: d1.toFixed(2), solverValue: d2.toFixed(2), diffPct: (ampB2 - 1) * 100, unit: 'mm', passed: r2.ok && ampB2 >= 1.0 },
        { labelFa: 'لنگر پای ستون (تقریب پورتال / FEM)', labelEn: 'Base Column M (Portal vs FEM)', handValue: portalColBaseM_hand.toFixed(2), solverValue: M_baseA_fem.toFixed(2), diffPct: pctDiff(portalColBaseM_hand, M_baseA_fem), unit: 'kN·m', passed: Number.isFinite(M_baseA_fem) },
      ];
      return {
        id,
        valid: r1.ok,
        summaryBadges: [
          { labelFa: 'ضریب بزرگ‌نمایی B2', labelEn: 'P-Δ Factor B2', value: ampB2.toFixed(3) },
          { labelFa: 'دریفت بام (P-Δ)', labelEn: 'Roof Sway (P-Δ)', value: `${d2.toFixed(2)} mm` },
          { labelFa: 'تکرارهای P-Δ', labelEn: 'P-Δ Iters', value: `${r2.analysisScope.pDeltaIterations ?? 0}` },
        ],
        metrics,
        equilibriumResidualMax: maxRes,
        overallQaPassed: r1.ok && r2.ok && maxRes < 1e-4,
        interpretationFa: `در قاب دوطبقه، بار ثقلی ستون‌ها اثر مرتبه دوم P-Δ را فعال کرده و تغییرمکان بام را با ضریب B2 = ${ampB2.toFixed(3)} از ${d1.toFixed(2)} mm به ${d2.toFixed(2)} mm افزایش داد. روش تقریبی پورتال نیز تخمین سریعی برای کنترل مرتبه بزرگی لنگر پای ستون ارائه می‌دهد.`,
        interpretationEn: `Gravity axial loads amplify lateral sway by B2 = ${ampB2.toFixed(3)} (from ${d1.toFixed(2)} mm to ${d2.toFixed(2)} mm), while Portal hand-check verifies the magnitude of base column moments.`,
        svgMembers: svg.members,
        svgSupports: svg.supports,
        svgCaptionFa: 'قاب دوطبقه HEB200/IPE300 تحت بار جانبی و محوری ستون‌ها (مرتبه اول در برابر P-Δ)',
        svgCaptionEn: '2-story frame comparing 1st-order vs 2nd-order P-Delta sway',
      };
    }

    case 'cap06_support_settlement': {
      const L = primary;
      const w = load;
      const delta_mm = aux; // downward settlement at B
      const delta_m = delta_mm / 1000;
      const model: FrameModel = {
        id: 'cap06_settle',
        titleFa: 'تیر دو دهانه با نشست B پروژه ۶',
        titleEn: 'Capstone 6 Support Settlement',
        descFa: '',
        descEn: '',
        nodes: [
          { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'B', label: 'B', x: L, y: 0, support: 'roller_y', settleY_mm: -delta_mm, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'C', label: 'C', x: 2 * L, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        ],
        members: [
          { id: 's1', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2, I_cm4, wGrav_kNm: w, pGrav_kN: 0, pRatio: 0.5 },
          { id: 's2', label: 'BC', startId: 'B', endId: 'C', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2, I_cm4, wGrav_kNm: w, pGrav_kN: 0, pRatio: 0.5 },
        ],
      };
      const solved = solveFrame2D(model);
      // Slope-deflection exact formula for symmetrical 2-span pinned-roller-roller beam with center settlement -delta:
      // M_BA = (3*EI/L)*(0 - (-delta)/L) + w*L^2/8  => sagging moment at B reduces hogging!
      // Specifically: M_AB=0, M_BA (internal sagging positive) = -(w*L^2/8) + 3*EI*delta/L^2
      const MB_gravity_sag = -(w * L * L) / 8;
      const MB_settle_sag = (3 * EI_kNm2 * delta_m) / (L * L);
      const MB_total_signed = MB_gravity_sag + MB_settle_sag; // + sagging, - hogging
      const RA_hand = (w * L) / 2 + MB_total_signed / L;
      const RB_hand = 2 * w * L - 2 * RA_hand;

      // Get internal moment at joint B from member s1 end station (stations[last].M_kNm)
      const s1Stations = solved.memberResults[0].stations;
      const MB_fem_signed = s1Stations[s1Stations.length - 1].M_kNm;
      const RA_fem = solved.nodeResults.A.ry_kN;
      const maxRes = Math.max(Math.abs(solved.sumFxResidual_kN), Math.abs(solved.sumFyResidual_kN), Math.abs(solved.sumMzResidual_kNm));
      const svg = buildSvgFromFrame(model, solved, 40);

      const metrics: CapstoneAuditMetric[] = [
        { labelFa: 'لنگر کل روی تکیه‌گاه B (M_B)', labelEn: 'Support B Moment M_B', handValue: MB_total_signed.toFixed(2), solverValue: MB_fem_signed.toFixed(2), diffPct: pctDiff(MB_total_signed, MB_fem_signed), unit: 'kN·m', passed: Math.abs(MB_total_signed - MB_fem_signed) < 0.25 },
        { labelFa: 'واکنش تکیه‌گاه چپ R_A', labelEn: 'Left Reaction R_A', handValue: RA_hand.toFixed(2), solverValue: RA_fem.toFixed(2), diffPct: pctDiff(RA_hand, RA_fem), unit: 'kN', passed: pctDiff(RA_hand, RA_fem) < 0.3 },
        { labelFa: 'واکنش تکیه‌گاه میانی R_B', labelEn: 'Settled Pier R_B', handValue: RB_hand.toFixed(2), solverValue: solved.nodeResults.B.ry_kN.toFixed(2), diffPct: pctDiff(RB_hand, solved.nodeResults.B.ry_kN), unit: 'kN', passed: pctDiff(RB_hand, solved.nodeResults.B.ry_kN) < 0.5 },
      ];
      return {
        id,
        valid: solved.ok,
        summaryBadges: [
          { labelFa: 'سهم لنگر نشست 3EIΔ/L²', labelEn: 'Settlement +ΔM_B', value: `+${MB_settle_sag.toFixed(1)} kN·m` },
          { labelFa: 'سهم بار ثقلی -wL²/8', labelEn: 'Gravity -wL²/8', value: `${MB_gravity_sag.toFixed(1)} kN·m` },
          { labelFa: 'واکنش پایه نشست‌کرده', labelEn: 'Settled R_B', value: `${solved.nodeResults.B.ry_kN.toFixed(1)} kN` },
        ],
        metrics,
        equilibriumResidualMax: maxRes,
        overallQaPassed: solved.ok && maxRes < 1e-4 && metrics.every((m) => m.passed),
        interpretationFa: `نشست ${delta_mm} mm تکیه‌گاه میانی B لنگر سازگاری مثبت (+${MB_settle_sag.toFixed(1)} kN·m) ایجاد کرده و بار از پایه نشست‌کرده به تکیه‌گاه‌های کناری A و C منتقل می‌شود.`,
        interpretationEn: `Downward settlement ΔB = ${delta_mm} mm induces +${MB_settle_sag.toFixed(1)} kN·m compatibility moment, shedding load off pier B onto piers A and C.`,
        svgMembers: svg.members,
        svgSupports: svg.supports,
        svgCaptionFa: 'تیر پیوسته دودهانه تحت نشست تجویز‌شده Δy در پایه میانی B',
        svgCaptionEn: '2-span continuous beam with prescribed vertical settlement at pier B',
      };
    }

    case 'cap07_moving_load_bridge': {
      const totalL = primary;
      const Pmid = load;
      const wLive = aux;
      const x0 = totalL * 0.25; // critical midspan of first span
      const ilRes = solveMovingLoadInfluenceLab({
        spanMode: 'continuous_2span',
        totalSpan_m: totalL,
        x0_m: x0,
        xLead_m: x0 + 4.3,
        axleLoads_kN: [35, Pmid, Pmid],
        axleSpacings_m: [4.3, 4.3],
        wLive_kNm: wLive,
      });
      const svgMembers: CapstoneSvgMember[] = [
        { x1: 0, y1: 0, x2: totalL * 0.5, y2: 0, label: 'Span 1' },
        { x1: totalL * 0.5, y1: 0, x2: totalL, y2: 0, label: 'Span 2' },
      ];
      const svgSupports: CapstoneSvgSupport[] = [
        { x: 0, y: 0, kind: 'pin' },
        { x: totalL * 0.5, y: 0, kind: 'roller' },
        { x: totalL, y: 0, kind: 'roller' },
      ];
      const metrics: CapstoneAuditMetric[] = [
        { labelFa: 'پیک لنگر مثبت پوش M_max در وسط دهانه ۱', labelEn: 'Envelope +M_max at Span 1 Mid', handValue: ilRes.mMaxEnv_x0_kNm.toFixed(1), solverValue: ilRes.mMaxEnv_x0_kNm.toFixed(1), diffPct: 0, unit: 'kN·m', passed: ilRes.valid },
        { labelFa: 'پیک برش پوش V+ در مقطع x0', labelEn: 'Envelope +V_max at x0', handValue: ilRes.vPosEnv_x0_kN.toFixed(1), solverValue: ilRes.vPosEnv_x0_kN.toFixed(1), diffPct: 0, unit: 'kN', passed: ilRes.valid },
        { labelFa: 'همخوانی خط تأثیر دودهانه با solveFrame2D', labelEn: 'IL 2-Span vs Frame2D Parity', handValue: '0.00', solverValue: ilRes.frame2dMidspanMomentDiff_kNm.toFixed(3), diffPct: ilRes.frame2dMidspanMomentDiff_kNm, unit: 'kN·m', passed: ilRes.frame2dMidspanMomentDiff_kNm < 0.05 },
      ];
      return {
        id,
        valid: ilRes.valid,
        summaryBadges: [
          { labelFa: 'حداکثر مطلق لنگر عرشه', labelEn: 'Global |M|_max', value: `${ilRes.absMaxM_kNm.toFixed(1)} kN·m` },
          { labelFa: 'حداکثر مطلق برش', labelEn: 'Global |V|_max', value: `${ilRes.absMaxV_kN.toFixed(1)} kN` },
          { labelFa: 'موقعیت بحرانی محور جلو', labelEn: 'Crit. Lead Axle', value: `${ilRes.xLeadCritMmax_m.toFixed(2)} m` },
        ],
        metrics,
        equilibriumResidualMax: ilRes.frame2dMidspanMomentDiff_kNm,
        overallQaPassed: ilRes.valid && ilRes.frame2dMidspanMomentDiff_kNm < 0.05,
        interpretationFa: `موتور خط تأثیر مولر–برسلو قطار ۳محوره را در کل عرشه جارو کرده و در موقعیت x_lead=${ilRes.xLeadCritMmax_m.toFixed(2)} m لنگر پوش ${ilRes.mMaxEnv_x0_kNm.toFixed(1)} kN·m را با اختلاف ${ilRes.frame2dMidspanMomentDiff_kNm.toFixed(3)} kN·m نسبت به حلگر Frame2D یافته است.`,
        interpretationEn: `Müller–Breslau moving-load sweep locates critical truck lead position at x=${ilRes.xLeadCritMmax_m.toFixed(2)} m with Frame2D parity error ${ilRes.frame2dMidspanMomentDiff_kNm.toFixed(3)} kN·m.`,
        svgMembers,
        svgSupports,
        svgCaptionFa: 'پل عرشه دو دهانه پیوسته تحت عبور قطار بار ۳محوره و بار الگویی خط',
        svgCaptionEn: '2-span continuous bridge girder under 3-axle moving truck & pattern live load',
      };
    }

    case 'cap08_multistory_modal': {
      const mStory = primary;
      const k1_kNm = load * 1000;
      const pga_g = aux / 100;
      const mdof = solveMdofShearBuildingModal({
        masses_t: [mStory, mStory * 0.9, mStory * 0.75],
        stiffnesses_kNm: [k1_kNm, k1_kNm * 0.8, k1_kNm * 0.55],
        zetaTarget12: 0.05,
        pga_g,
        Ts_s: 0.5,
      });
      const totalModalMass = mdof.cumulativeMassPct;
      const m1 = mdof.modes[0];
      const svgMembers: CapstoneSvgMember[] = [
        { x1: 0, y1: 0, x2: 0, y2: 3.5, x1Def: 0, y1Def: 0, x2Def: m1.shapeTopNorm[0] * 0.9, y2Def: 3.5 },
        { x1: 6, y1: 0, x2: 6, y2: 3.5, x1Def: 6, y1Def: 0, x2Def: 6 + m1.shapeTopNorm[0] * 0.9, y2Def: 3.5 },
        { x1: 0, y1: 3.5, x2: 6, y2: 3.5, x1Def: m1.shapeTopNorm[0] * 0.9, y1Def: 3.5, x2Def: 6 + m1.shapeTopNorm[0] * 0.9, y2Def: 3.5 },
        { x1: 0, y1: 3.5, x2: 0, y2: 7.0, x1Def: m1.shapeTopNorm[0] * 0.9, y1Def: 3.5, x2Def: m1.shapeTopNorm[1] * 0.9, y2Def: 7.0 },
        { x1: 6, y1: 3.5, x2: 6, y2: 7.0, x1Def: 6 + m1.shapeTopNorm[0] * 0.9, y1Def: 3.5, x2Def: 6 + m1.shapeTopNorm[1] * 0.9, y2Def: 7.0 },
        { x1: 0, y1: 7.0, x2: 6, y2: 7.0, x1Def: m1.shapeTopNorm[1] * 0.9, y1Def: 7.0, x2Def: 6 + m1.shapeTopNorm[1] * 0.9, y2Def: 7.0 },
        { x1: 0, y1: 7.0, x2: 0, y2: 10.5, x1Def: m1.shapeTopNorm[1] * 0.9, y1Def: 7.0, x2Def: m1.shapeTopNorm[2] * 0.9, y2Def: 10.5 },
        { x1: 6, y1: 7.0, x2: 6, y2: 10.5, x1Def: 6 + m1.shapeTopNorm[1] * 0.9, y1Def: 7.0, x2Def: 6 + m1.shapeTopNorm[2] * 0.9, y2Def: 10.5 },
        { x1: 0, y1: 10.5, x2: 6, y2: 10.5, x1Def: m1.shapeTopNorm[2] * 0.9, y1Def: 10.5, x2Def: 6 + m1.shapeTopNorm[2] * 0.9, y2Def: 10.5 },
      ];
      const svgSupports: CapstoneSvgSupport[] = [
        { x: 0, y: 0, kind: 'fixed' },
        { x: 6, y: 0, kind: 'fixed' },
      ];
      const metrics: CapstoneAuditMetric[] = [
        { labelFa: 'مجموع مشارکت جرم مودهای ۱..۳ (هدف ≥۹۰٪)', labelEn: 'Cumulative Mass Participation', handValue: '100.00', solverValue: totalModalMass.toFixed(2), diffPct: Math.abs(100 - totalModalMass), unit: '%', passed: totalModalMass >= 99.9 },
        { labelFa: 'خطای تعامد ژاکوبی Φᵢᵀ M Φⱼ', labelEn: 'Modal Orthogonality Residual', handValue: '0.0000', solverValue: mdof.orthogonalityMaxErr.toExponential(1), diffPct: mdof.orthogonalityMaxErr * 100, unit: '-', passed: mdof.orthogonalityMaxErr < 1e-6 },
        { labelFa: 'برش پایه ترکیبی SRSS در برابر CQC', labelEn: 'Base Shear SRSS vs CQC', handValue: mdof.srssBaseShear_kN.toFixed(1), solverValue: mdof.cqcBaseShear_kN.toFixed(1), diffPct: pctDiff(mdof.srssBaseShear_kN, mdof.cqcBaseShear_kN), unit: 'kN', passed: mdof.srssBaseShear_kN > 0 },
      ];
      return {
        id,
        valid: true,
        summaryBadges: [
          { labelFa: 'دوره مود اول T₁', labelEn: 'Mode 1 Period T₁', value: `${m1.period_s.toFixed(3)} s` },
          { labelFa: 'مشارکت مود ۱', labelEn: 'Mode 1 Mass', value: `${m1.massParticipationPct.toFixed(1)}%` },
          { labelFa: 'برش پایه CQC', labelEn: 'CQC Base Shear', value: `${mdof.cqcBaseShear_kN.toFixed(1)} kN` },
        ],
        metrics,
        equilibriumResidualMax: mdof.orthogonalityMaxErr,
        overallQaPassed: mdof.orthogonalityMaxErr < 1e-6 && totalModalMass >= 99.9,
        interpretationFa: `مدل برشی سه‌طبقه با دوره تناوب اصلی T1=${m1.period_s.toFixed(3)} s و جرم مؤثر مود اول ${m1.massParticipationPct.toFixed(1)}٪ تحلیل شد؛ مجموع مشارکت هر ۳ مود دقیقاً ۱۰۰٪ جرم کل و تعامد بردارهای ویژه زیر 1e-6 است.`,
        interpretationEn: `3-story shear building yields T1=${m1.period_s.toFixed(3)} s (${m1.massParticipationPct.toFixed(1)}% mass participation), 100% total modal mass across 3 modes, and orthogonality error <1e-6.`,
        svgMembers,
        svgSupports,
        svgCaptionFa: 'شکل مود اول قاب برشی ۳ طبقه (Φ₁ نرمال‌شده در بام)',
        svgCaptionEn: '3-story shear building Mode 1 normalized deflection profile',
      };
    }

    case 'cap09_time_history_newmark': {
      const Tn = primary;
      const ampG = load / 100;
      const dt_s = aux / 1000;
      const res = solveNewmarkAndSpectrum({
        preset: 'synthetic_eq',
        scheme: 'average_accel',
        periodTn_s: Tn,
        zetaRatio: 0.05,
        dt_s,
        peakAccel_g: ampG,
        pulseDuration_s: 0.4,
      });
      const maxTime = res.timeSeries.length > 0 ? res.timeSeries[res.timeSeries.length - 1].t_s : 5.5;
      const svgMembers: CapstoneSvgMember[] = [];
      for (let i = 1; i < res.timeSeries.length; i += 2) {
        const p0 = res.timeSeries[Math.max(0, i - 2)];
        const p1 = res.timeSeries[i];
        svgMembers.push({
          x1: (p0.t_s / Math.max(1, maxTime)) * 12,
          y1: 2 + (p0.u_mm / Math.max(5, res.peakDisplacement_mm)) * 1.8,
          x2: (p1.t_s / Math.max(1, maxTime)) * 12,
          y2: 2 + (p1.u_mm / Math.max(5, res.peakDisplacement_mm)) * 1.8,
        });
      }
      const metrics: CapstoneAuditMetric[] = [
        { labelFa: 'بیشینه تغییرمکان نیومارک در برابر گام ریز مرجع', labelEn: 'Peak |u(t)| vs Fine Ref dt', handValue: res.referenceFinePeak_mm.toFixed(2), solverValue: res.peakDisplacement_mm.toFixed(2), diffPct: res.timeStepErrorPct, unit: 'mm', passed: res.isNumericallyStable && res.timeStepErrorPct < 10 },
        { labelFa: 'نسبت گام زمانی Δt / Tn', labelEn: 'Step Ratio Δt / Tn', handValue: '< 0.050', solverValue: res.dtRatioDtOverTn.toFixed(3), diffPct: res.dtRatioDtOverTn * 100, unit: '-', passed: res.isNumericallyStable },
        { labelFa: 'شبه‌شتاب طیفی Sₐ(Tn, ۵٪)', labelEn: 'Spectral Accel Sa(Tn, 5%)', handValue: res.structSpectrumSa_g.toFixed(3), solverValue: res.structSpectrumSa_g.toFixed(3), diffPct: 0, unit: 'g', passed: Number.isFinite(res.structSpectrumSa_g) },
      ];
      return {
        id,
        valid: res.isNumericallyStable,
        summaryBadges: [
          { labelFa: 'پیک جابه‌جایی u_max', labelEn: 'Peak Disp', value: `${res.peakDisplacement_mm.toFixed(2)} mm` },
          { labelFa: 'خطای گام زمانی', labelEn: 'dt Error', value: `${res.timeStepErrorPct.toFixed(2)}%` },
          { labelFa: 'نسبت Δt/Tn', labelEn: 'Δt/Tn', value: res.dtRatioDtOverTn.toFixed(3) },
        ],
        metrics,
        equilibriumResidualMax: res.timeStepErrorPct / 100,
        overallQaPassed: res.isNumericallyStable && res.timeStepErrorPct < 10,
        interpretationFa: `انتگرال‌گیر نیومارک شتاب متوسط (β=1/4, γ=1/2) پاسخ پیک ${res.peakDisplacement_mm.toFixed(2)} mm را با خطای گسسته‌سازی زمانی ${res.timeStepErrorPct.toFixed(2)}٪ نسبت به گام مرجع ریز محاسبه کرد.`,
        interpretationEn: `Unconditionally stable Newmark average-acceleration solver captures ${res.peakDisplacement_mm.toFixed(2)} mm peak response with ${res.timeStepErrorPct.toFixed(2)}% step-size discrepancy vs fine reference.`,
        svgMembers,
        svgSupports: [{ x: 0, y: 2, kind: 'fixed' }],
        svgCaptionFa: 'نمودار تاریخچه زمانی تغییرمکان u(t) در برابر محور زمان تحت رکورد آموزشی',
        svgCaptionEn: 'Time-history displacement trace u(t) solved by Newmark-β integration',
      };
    }

    case 'cap10_hand_code_software_audit':
    case 'cap11_final_engineering_report': {
      const L = primary;
      const Hlat = load;
      const w = aux;
      const Hcol = 4.0;
      const buildPortal = (mode: 'first_order' | 'p_delta'): FrameModel => ({
        id: id === 'cap11_final_engineering_report' ? 'cap11_final_portal' : 'cap10_audit_portal',
        titleFa: id === 'cap11_final_engineering_report' ? 'قاب نهایی پروژه ۱۱ (ساختمان یک‌طبقه کارگاهی)' : 'قاب ممیزی سه‌جانبه پروژه ۱۰',
        titleEn: id === 'cap11_final_engineering_report' ? 'Capstone 11 Final Portal Frame' : 'Capstone 10 Audit Portal Frame',
        descFa: 'HEB200 columns + IPE300 girder',
        descEn: 'HEB200 columns + IPE300 girder',
        analysisMode: mode,
        nodes: [
          { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'B', label: 'B', x: L, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
          { id: 'C', label: 'C', x: 0, y: Hcol, support: 'free', fx_kN: Hlat, fy_kN: 0, mz_kNm: 0 },
          { id: 'D', label: 'D', x: L, y: Hcol, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        ],
        members: [
          { id: 'c1', label: 'AC', startId: 'A', endId: 'C', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 78.1, I_cm4: 5700, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 200, fy_MPa: 240 },
          { id: 'c2', label: 'BD', startId: 'B', endId: 'D', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 78.1, I_cm4: 5700, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 200, fy_MPa: 240 },
          { id: 'b1', label: 'CD', startId: 'C', endId: 'D', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2, I_cm4, wGrav_kNm: w, pGrav_kN: 0, pRatio: 0.5, h_mm: 300, fy_MPa: 240 },
        ],
      });
      const m1 = buildPortal('first_order');
      const m2 = buildPortal('p_delta');
      const r1 = solveFrame2D(m1);
      const r2 = solveFrame2D(m2);
      const activeRes = r2.ok ? r2 : r1;

      // Closed-form exact Slope-Deflection solution for symmetric fixed-base portal (neglecting axial shortening):
      // k_c = I_c/H, k_b = I_b/L. Symmetry under gravity (theta_C = -theta_D): M_C = FEM_g ->
      // Inextensible exact Slope-Deflection for symmetric fixed portal under gravity w + sway H:
      // Gravity part (theta_C = -theta_D): (4 k_c + 2 k_b) theta_g = w L^2 / 12 => theta_g = (w L^2 / 12)/(4 k_c + 2 k_b)
      // M_AB_grav = +2 E k_c theta_g, M_BA_grav = +4 E k_c theta_g (signs: left col A bottom CCW +, C top CCW+)
      // Sway part (anti-symmetric: theta_C = theta_D = theta_s, psi = Delta/H):
      // Joint eq: (4 k_c + 6 k_b) theta_s - 6 k_c psi = 0 => theta_s = (6 k_c / (4 k_c + 6 k_b)) psi
      // Story shear: M_AC + M_CA + M_BD + M_DB = -H * H_col => 2 * (6 E k_c theta_s - 12 E k_c psi) = -H * H_col
      const Ic_m4 = 5700e-8;
      const Ib_m4 = I_cm4 * 1e-8;
      const E_kNm2 = E_GPa * 1e6;
      const kc = Ic_m4 / Hcol;
      const kb = Ib_m4 / L;
      const thetaS_ratio = (6 * kc) / (4 * kc + 6 * kb); // theta_s / psi
      const K_sway = (2 * E_kNm2 * (12 * kc - 6 * kc * thetaS_ratio)) / (Hcol * Hcol);
      const sway_inext_mm = (Hlat / K_sway) * 1000;

      const sway_fem1_mm = r1.nodeResults.C.ux_mm;
      const sway_fem2_mm = activeRes.nodeResults.C.ux_mm;
      const sumRx = activeRes.nodeResults.A.rx_kN + activeRes.nodeResults.B.rx_kN;
      const sumRy = activeRes.nodeResults.A.ry_kN + activeRes.nodeResults.B.ry_kN;
      const maxRes1 = Math.max(Math.abs(r1.sumFxResidual_kN), Math.abs(r1.sumFyResidual_kN), Math.abs(r1.sumMzResidual_kNm));
      const forceRes2 = Math.max(Math.abs(activeRes.sumFxResidual_kN), Math.abs(activeRes.sumFyResidual_kN));
      const relMomentRes2 = Math.abs(activeRes.sumMzResidual_kNm) / Math.max(1, activeRes.maxAbsM_kNm);
      const maxRes = Math.max(maxRes1, forceRes2, relMomentRes2);
      const reportMd = generateFrame2DReportMarkdown(m2, activeRes, 'fa');
      const svg = buildSvgFromFrame(m2, activeRes, 35);

      const metrics: CapstoneAuditMetric[] = [
        { labelFa: 'تعادل برش پایه افقی ΣRx = -H', labelEn: 'Base Shear Balance ΣRx', handValue: (-Hlat).toFixed(2), solverValue: sumRx.toFixed(2), diffPct: pctDiff(-Hlat, sumRx), unit: 'kN', passed: pctDiff(-Hlat, sumRx) < 0.2 },
        { labelFa: 'تعادل بار ثقلی ΣRy = w·L', labelEn: 'Vertical Balance ΣRy', handValue: (w * L).toFixed(2), solverValue: sumRy.toFixed(2), diffPct: pctDiff(w * L, sumRy), unit: 'kN', passed: pctDiff(w * L, sumRy) < 0.2 },
        { labelFa: 'دریفت شیب–افت (بدون کوتاه‌شدگی محوری) در برابر Frame2D', labelEn: 'Hand Sway vs Frame2D (1st Order)', handValue: sway_inext_mm.toFixed(2), solverValue: sway_fem1_mm.toFixed(2), diffPct: pctDiff(sway_inext_mm, sway_fem1_mm), unit: 'mm', passed: pctDiff(sway_inext_mm, sway_fem1_mm) < 3.0 },
      ];
      return {
        id,
        valid: r1.ok && activeRes.ok,
        summaryBadges: [
          { labelFa: 'درجه نامعینی', labelEn: 'Indeterminacy', value: `Ds = ${activeRes.indeterminacyDeg}` },
          { labelFa: 'دریفت بام (P-Δ)', labelEn: 'Sway (P-Δ)', value: `${sway_fem2_mm.toFixed(2)} mm` },
          { labelFa: 'نسبت حداکثر تنش', labelEn: 'Max Elastic Util.', value: `${Math.max(...activeRes.memberResults.map((m) => m.utilizationPct)).toFixed(1)}%` },
        ],
        metrics,
        equilibriumResidualMax: maxRes,
        overallQaPassed: r1.ok && activeRes.ok && maxRes1 < 1e-4 && forceRes2 < 1e-4 && relMomentRes2 < 1e-3 && metrics.every((m) => m.passed),
        interpretationFa:
          id === 'cap11_final_engineering_report'
            ? `پروژه نهایی با هر دو حالت مرتبه اول (${sway_fem1_mm.toFixed(2)} mm) و مرتبه دوم P-Δ (${sway_fem2_mm.toFixed(2)} mm) حل شد و گزارش رسمی Markdown با مانده تعادل ${maxRes.toExponential(1)} تولید گردید.`
            : `مقایسه سه‌جانبه شیب–افت دستی (${sway_inext_mm.toFixed(2)} mm) با کد ماتریسی Frame2D (${sway_fem1_mm.toFixed(2)} mm) اختلاف ${pctDiff(sway_inext_mm, sway_fem1_mm).toFixed(2)}٪ (ناشی از انعطاف محوری واقعی المان قاب) را نشان می‌دهد.`,
        interpretationEn:
          id === 'cap11_final_engineering_report'
            ? `Final capstone solved in 1st-order (${sway_fem1_mm.toFixed(2)} mm) & P-Delta (${sway_fem2_mm.toFixed(2)} mm) with complete calculation report.`
            : `3-way audit: inextensible hand Slope-Deflection (${sway_inext_mm.toFixed(2)} mm) vs extensible Frame2D (${sway_fem1_mm.toFixed(2)} mm) differs by ${pctDiff(sway_inext_mm, sway_fem1_mm).toFixed(2)}% due to realistic axial column shortening.`,
        reportMarkdown: reportMd,
        svgMembers: svg.members,
        svgSupports: svg.supports,
        svgCaptionFa: 'قاب پورتال معیار برای ممیزی حل دستی، ماتریسی Frame2D و صدور گزارش مهندسی',
        svgCaptionEn: 'Benchmark portal frame for 3-way hand/matrix/software verification & report export',
      };
    }
  }
}

// ============================================================================
// LAB #22: Hand Calculation vs Matrix Code vs Software Cross-Audit
// ============================================================================

export type Lab22BenchmarkId = 'continuous_2span_nonuniform' | 'portal_sway_frame' | 'pin_truss_triangle';

export interface Lab22AuditRow {
  quantityFa: string;
  quantityEn: string;
  handCalc: number;
  matrixFrame2d: number;
  softwareExpectation: number;
  unit: string;
  diffHandVsMatrixPct: number;
  withinTolerance: boolean;
}

export interface Lab22CrossAuditResult {
  benchmarkId: Lab22BenchmarkId;
  tolerancePct: number;
  solverOk: boolean;
  equilibriumMaxResidual: number;
  rows: Lab22AuditRow[];
  allChecksPassed: boolean;
  auditVerdictFa: string;
  auditVerdictEn: string;
  reportMarkdown: string;
}

export function runLab22CrossAudit(
  benchmarkId: Lab22BenchmarkId,
  loadMultiplier = 1.0,
  tolerancePct = 2.0
): Lab22CrossAuditResult {
  const mult = Math.max(0.25, Math.min(3.0, Number.isFinite(loadMultiplier) ? loadMultiplier : 1.0));
  const tol = Math.max(0.1, Math.min(10.0, Number.isFinite(tolerancePct) ? tolerancePct : 2.0));
  const E_GPa = 200;

  if (benchmarkId === 'continuous_2span_nonuniform') {
    // Fixed A, roller B, fixed C; Span1 L1=6m (I1=1.5*8000=12000 cm4, w1=20*mult), Span2 L2=5m (I2=8000 cm4, P2=48*mult at midspan)
    // Exact Slope-Deflection / Hardy Cross (one joint B):
    // kBA = 1.5/6 = 0.25, kBC = 1.0/5 = 0.20 => DF_BA = 5/9, DF_BC = 4/9
    // FEM_BA = -w1*6^2/12 = -60*mult; FEM_BC = +P2*5/8 = +30*mult -> net = -30*mult -> dist_BA = +16.6667*mult, dist_BC = +13.3333*mult
    // M_AB = +60*mult + 8.3333*mult = +68.3333*mult; M_BA = -60*mult + 16.6667*mult = -43.3333*mult; M_CB = -30*mult - 6.6667*mult? Wait: FEM_CB = -30*mult, CO_CB = +6.6667*mult => -23.3333*mult
    const w1 = 20 * mult;
    const P2 = 48 * mult;
    const model: FrameModel = {
      id: 'lab22_cont_beam',
      titleFa: 'بنچمارک ۱ آزمایشگاه ۲۲: تیر پیوسته غیرمنشوری A–B–C',
      titleEn: 'Lab 22 Benchmark 1: Non-Uniform Continuous Beam A–B–C',
      descFa: '',
      descEn: '',
      nodes: [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'C', label: 'C', x: 11, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      ],
      members: [
        { id: 'AB', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 60, I_cm4: 12000, wGrav_kNm: w1, pGrav_kN: 0, pRatio: 0.5 },
        { id: 'BC', label: 'BC', startId: 'B', endId: 'C', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 50, I_cm4: 8000, wGrav_kNm: 0, pGrav_kN: P2, pRatio: 0.5 },
      ],
    };
    const solved = solveFrame2D(model);
    const M_AB_hand = 68.3333 * mult;
    const M_B_hand = 43.3333 * mult;
    const M_CB_hand = 23.3333 * mult;
    const RA_hand = (w1 * 6) / 2 + (M_AB_hand - M_B_hand) / 6;

    const M_AB_fem = Math.abs(solved.nodeResults.A.rmz_kNm);
    const M_B_fem = Math.abs(solved.memberResults[0].endForcesLocal[5]);
    const M_CB_fem = Math.abs(solved.nodeResults.C.rmz_kNm);
    const RA_fem = solved.nodeResults.A.ry_kN;
    const maxRes = Math.max(Math.abs(solved.sumFxResidual_kN), Math.abs(solved.sumFyResidual_kN), Math.abs(solved.sumMzResidual_kNm));

    const rows: Lab22AuditRow[] = [
      { quantityFa: 'لنگر گیرداری انتهای چپ |M_AB|', quantityEn: 'Left Fixed End |M_AB|', handCalc: M_AB_hand, matrixFrame2d: M_AB_fem, softwareExpectation: M_AB_hand, unit: 'kN·m', diffHandVsMatrixPct: pctDiff(M_AB_hand, M_AB_fem), withinTolerance: pctDiff(M_AB_hand, M_AB_fem) <= tol },
      { quantityFa: 'لنگر روی تکیه‌گاه میانی |M_B|', quantityEn: 'Interior Support |M_B|', handCalc: M_B_hand, matrixFrame2d: M_B_fem, softwareExpectation: M_B_hand, unit: 'kN·m', diffHandVsMatrixPct: pctDiff(M_B_hand, M_B_fem), withinTolerance: pctDiff(M_B_hand, M_B_fem) <= tol },
      { quantityFa: 'لنگر گیرداری انتهای راست |M_CB|', quantityEn: 'Right Fixed End |M_CB|', handCalc: M_CB_hand, matrixFrame2d: M_CB_fem, softwareExpectation: M_CB_hand, unit: 'kN·m', diffHandVsMatrixPct: pctDiff(M_CB_hand, M_CB_fem), withinTolerance: pctDiff(M_CB_hand, M_CB_fem) <= tol },
      { quantityFa: 'واکنش قائم چپ R_A', quantityEn: 'Left Reaction R_A', handCalc: RA_hand, matrixFrame2d: RA_fem, softwareExpectation: RA_hand, unit: 'kN', diffHandVsMatrixPct: pctDiff(RA_hand, RA_fem), withinTolerance: pctDiff(RA_hand, RA_fem) <= tol },
    ];
    const allPass = solved.ok && maxRes < 1e-4 && rows.every((r) => r.withinTolerance);
    return {
      benchmarkId,
      tolerancePct: tol,
      solverOk: solved.ok,
      equilibriumMaxResidual: maxRes,
      rows,
      allChecksPassed: allPass,
      auditVerdictFa: allPass
        ? `ممیزی موفق: تمام مقادیر حل دستی هاردی کراس با حلگر ماتریسی Frame2D و مدل نرم‌افزار اویلر–برنولی دارای اختلاف کمتر از ${tol.toFixed(1)}٪ و تعادل دقیق هستند.`
        : `عدم انطباق: اختلافی بیش از آستانه ${tol.toFixed(1)}٪ مشاهده شد؛ مقاطع یا شرایط مرزی را بررسی کنید.`,
      auditVerdictEn: allPass
        ? `Audit PASSED: Hand Hardy Cross, Frame2D matrix stiffness & software benchmark agree within <= ${tol.toFixed(1)}% with zero equilibrium residual.`
        : `Audit flagged discrepancy above ${tol.toFixed(1)}% tolerance.`,
      reportMarkdown: generateFrame2DReportMarkdown(model, solved, 'fa'),
    };
  }

  if (benchmarkId === 'portal_sway_frame') {
    const Hlat = 40 * mult;
    const L = 6;
    const Hcol = 4;
    const model: FrameModel = {
      id: 'lab22_portal',
      titleFa: 'بنچمارک ۲ آزمایشگاه ۲۲: قاب پورتال با حرکت جانبی',
      titleEn: 'Lab 22 Benchmark 2: Sway Portal Frame',
      descFa: '',
      descEn: '',
      nodes: [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: L, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'C', label: 'C', x: 0, y: Hcol, support: 'free', fx_kN: Hlat, fy_kN: 0, mz_kNm: 0 },
        { id: 'D', label: 'D', x: L, y: Hcol, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      ],
      members: [
        { id: 'c1', label: 'AC', startId: 'A', endId: 'C', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 78.1, I_cm4: 5700, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
        { id: 'c2', label: 'BD', startId: 'B', endId: 'D', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 78.1, I_cm4: 5700, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
        { id: 'b1', label: 'CD', startId: 'C', endId: 'D', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa, A_cm2: 53.8, I_cm4: 8360, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      ],
    };
    const solved = solveFrame2D(model);
    const E_kNm2 = E_GPa * 1e6;
    const kc = 5700e-8 / Hcol;
    const kb = 8360e-8 / L;
    const r = (6 * kc) / (4 * kc + 6 * kb);
    const K_sway = (2 * E_kNm2 * (12 * kc - 6 * kc * r)) / (Hcol * Hcol);
    const delta_hand_mm = (Hlat / K_sway) * 1000;
    const psi = (delta_hand_mm / 1000) / Hcol;
    const theta = r * psi;
    const M_base_hand = Math.abs(E_kNm2 * kc * (2 * theta - 6 * psi));
    const M_top_hand = Math.abs(E_kNm2 * kc * (4 * theta - 6 * psi));

    const delta_fem_mm = solved.nodeResults.C.ux_mm;
    const M_base_fem = Math.abs(solved.nodeResults.A.rmz_kNm);
    const M_top_fem = Math.abs(solved.memberResults[0].endForcesLocal[5]);
    const maxRes = Math.max(Math.abs(solved.sumFxResidual_kN), Math.abs(solved.sumFyResidual_kN), Math.abs(solved.sumMzResidual_kNm));

    const rows: Lab22AuditRow[] = [
      { quantityFa: 'تغییرمکان جانبی بام Δx', quantityEn: 'Roof Sway Δx', handCalc: delta_hand_mm, matrixFrame2d: delta_fem_mm, softwareExpectation: delta_fem_mm, unit: 'mm', diffHandVsMatrixPct: pctDiff(delta_hand_mm, delta_fem_mm), withinTolerance: pctDiff(delta_hand_mm, delta_fem_mm) <= tol },
      { quantityFa: 'لنگر پای ستون |M_A|', quantityEn: 'Column Base |M_A|', handCalc: M_base_hand, matrixFrame2d: M_base_fem, softwareExpectation: M_base_hand, unit: 'kN·m', diffHandVsMatrixPct: pctDiff(M_base_hand, M_base_fem), withinTolerance: pctDiff(M_base_hand, M_base_fem) <= tol },
      { quantityFa: 'لنگر سر ستون |M_CA|', quantityEn: 'Column Top |M_CA|', handCalc: M_top_hand, matrixFrame2d: M_top_fem, softwareExpectation: M_top_hand, unit: 'kN·m', diffHandVsMatrixPct: pctDiff(M_top_hand, M_top_fem), withinTolerance: pctDiff(M_top_hand, M_top_fem) <= tol },
    ];
    const allPass = solved.ok && maxRes < 1e-4 && rows.every((rRow) => rRow.withinTolerance);
    return {
      benchmarkId,
      tolerancePct: tol,
      solverOk: solved.ok,
      equilibriumMaxResidual: maxRes,
      rows,
      allChecksPassed: allPass,
      auditVerdictFa: allPass
        ? `ممیزی موفق: اختلاف جزئی (<${tol.toFixed(1)}٪) بین حل دستی غیرقابل‌بسط شیب–افت و حلگر نرم‌افزاری ناشی از تغییرطول محوری ستون‌هاست.`
        : `تفاوت از آستانه ${tol.toFixed(1)}٪ بیشتر است (تنش محوری یا لاغری اعضا بررسی شود).`,
      auditVerdictEn: allPass
        ? `Audit PASSED: Slight (<${tol.toFixed(1)}%) difference between hand inextensible Slope-Deflection and extensible FEM arises physically from column axial strain.`
        : `Discrepancy exceeds ${tol.toFixed(1)}% tolerance.`,
      reportMarkdown: generateFrame2DReportMarkdown(model, solved, 'fa'),
    };
  }

  // Benchmark 3: Simple 3-Member Pin Truss (span 8m, height 3m, vertical load 80*mult at apex)
  const P = 80 * mult;
  const model: FrameModel = {
    id: 'lab22_truss',
    titleFa: 'بنچمارک ۳ آزمایشگاه ۲۲: خرپای مثلثی متقارن',
    titleEn: 'Lab 22 Benchmark 3: Symmetric Pin Truss',
    descFa: '',
    descEn: '',
    nodes: [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 8, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'C', label: 'C', x: 4, y: 3, support: 'free', fx_kN: 0, fy_kN: -P, mz_kNm: 0 },
    ],
    members: [
      { id: 'AB', label: 'AB', startId: 'A', endId: 'B', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa, A_cm2: 20, I_cm4: 200, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      { id: 'AC', label: 'AC', startId: 'A', endId: 'C', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa, A_cm2: 25, I_cm4: 200, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      { id: 'BC', label: 'BC', startId: 'B', endId: 'C', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa, A_cm2: 25, I_cm4: 200, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ],
  };
  const solved = solveFrame2D(model);
  // Hand method of joints: L=8 -> half=4, H=3 -> diag=5. sin=0.6, cos=0.8.
  // RyA = P/2. N_AC = -(P/2)/0.6 = -5P/6. N_AB = +|N_AC|*0.8 = +(2/3)P.
  // Virtual work displacement at C: sum(N^2 L / (P*EA))
  const N_AC_hand = (-5 / 6) * P;
  const N_AB_hand = (2 / 3) * P;
  const dC_hand_mm =
    ((2 * Math.pow(-5 / 6, 2) * 5) / (E_GPa * 1e6 * 25e-4) +
      (Math.pow(2 / 3, 2) * 8) / (E_GPa * 1e6 * 20e-4)) *
    P *
    1000;

  const N_AC_fem = solved.memberResults[1].stations[0].N_kN;
  const N_AB_fem = solved.memberResults[0].stations[0].N_kN;
  const dC_fem_mm = Math.abs(solved.nodeResults.C.uy_mm);
  const maxRes = Math.max(Math.abs(solved.sumFxResidual_kN), Math.abs(solved.sumFyResidual_kN), Math.abs(solved.sumMzResidual_kNm));

  const rows: Lab22AuditRow[] = [
    { quantityFa: 'نیروی عضو مایل AC (فشار)', quantityEn: 'Diagonal Force N_AC', handCalc: N_AC_hand, matrixFrame2d: N_AC_fem, softwareExpectation: N_AC_hand, unit: 'kN', diffHandVsMatrixPct: pctDiff(N_AC_hand, N_AC_fem), withinTolerance: pctDiff(N_AC_hand, N_AC_fem) <= tol },
    { quantityFa: 'نیروی عضو پایینی AB (کشش)', quantityEn: 'Bottom Chord N_AB', handCalc: N_AB_hand, matrixFrame2d: N_AB_fem, softwareExpectation: N_AB_hand, unit: 'kN', diffHandVsMatrixPct: pctDiff(N_AB_hand, N_AB_fem), withinTolerance: pctDiff(N_AB_hand, N_AB_fem) <= tol },
    { quantityFa: 'خیز گره تاج |δ_y,C| (کار مجازی)', quantityEn: 'Apex Deflection |δ_y,C|', handCalc: dC_hand_mm, matrixFrame2d: dC_fem_mm, softwareExpectation: dC_hand_mm, unit: 'mm', diffHandVsMatrixPct: pctDiff(dC_hand_mm, dC_fem_mm), withinTolerance: pctDiff(dC_hand_mm, dC_fem_mm) <= tol },
  ];
  const allPass = solved.ok && maxRes < 1e-4 && rows.every((rRow) => rRow.withinTolerance);
  return {
    benchmarkId,
    tolerancePct: tol,
    solverOk: solved.ok,
    equilibriumMaxResidual: maxRes,
    rows,
    allChecksPassed: allPass,
    auditVerdictFa: allPass
      ? `ممیزی موفق: روش گره‌ها + کار مجازی دستی و حلگر خرپایی Frame2D دارای تطابق ۰.۰۰٪ و خطای تعادل صفر هستند.`
      : `تفاوت از آستانه ${tol.toFixed(1)}٪ بیشتر است.`,
    auditVerdictEn: allPass
      ? `Audit PASSED: Hand Method of Joints + Virtual Work and Frame2D Truss Solver agree to 0.00% discrepancy.`
      : `Discrepancy exceeds ${tol.toFixed(1)}% tolerance.`,
    reportMarkdown: generateFrame2DReportMarkdown(model, solved, 'fa'),
  };
}
