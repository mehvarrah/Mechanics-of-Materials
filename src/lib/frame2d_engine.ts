/**
 * 2D Frame & Truss Direct Stiffness Method (DSM) Structural Analysis Engine
 *
 * Units (consistent SI engineering convention):
 *  - Coordinates x, y: meters (m)
 *  - Young's modulus E: GPa -> kN/m^2 (1 GPa = 1e6 kN/m^2)
 *  - Cross-sectional area A: cm^2 -> m^2 (1 cm^2 = 1e-4 m^2)
 *  - Moment of inertia I: cm^4 -> m^4 (1 cm^4 = 1e-8 m^4)
 *  - Section depth h: mm (optional, defaults to 200 mm for stress utilization)
 *  - Yield strength fy: MPa (optional, defaults to 240 MPa)
 *  - Forces Fx, Fy, P, N, V: kN
 *  - Distributed loads w1 -> w2: kN/m (uniform if wEnd_kNm is undefined)
 *  - Moments Mz, M: kN*m
 *  - Displacements ux, uy: mm; rotation theta: mrad
 */

export type SupportType = 'free' | 'pin' | 'roller_y' | 'roller_x' | 'fixed';
export type LoadDirection = 'gravity' | 'global_x' | 'local_n';

export interface FrameNode {
  id: string;
  label: string;
  x: number; // m
  y: number; // m
  support: SupportType;
  /** Support rotation angle in degrees (CCW from horizontal floor, e.g. 0 = bottom, 90 = right wall, 180 = ceiling) */
  supportAngleDeg?: number;
  fx_kN: number; // + right
  fy_kN: number; // + up
  mz_kNm: number; // + CCW
}

export type MemberKind = 'frame' | 'truss';

export interface MemberPointLoad {
  id: string;
  p_kN: number;
  ratio: number; // 0.02..0.98 along member
  dir?: LoadDirection;
}

export interface MemberMomentLoad {
  id: string;
  m0_kNm: number; // +CCW
  ratio: number; // 0.02..0.98 along member
}

export interface MemberDistLoad {
  id: string;
  w1_kNm: number;
  w2_kNm?: number;
  dir?: LoadDirection;
  startRatio?: number; // 0..1 default 0
  endRatio?: number; // 0..1 default 1
}

export interface FrameMember {
  id: string;
  label: string;
  startId: string;
  endId: string;
  kind: MemberKind;
  releaseStart: boolean;
  releaseEnd: boolean;
  E_GPa: number;
  A_cm2: number;
  I_cm4: number;
  /** Primary distributed load at start (kN/m) in wDir direction (default: gravity -Y) */
  wGrav_kNm: number;
  /** Optional distributed load at end (kN/m) for linear/trapezoidal/triangular loads */
  wEnd_kNm?: number;
  /** Direction of distributed load: 'gravity' (-Y), 'global_x' (+X), or 'local_n' (-e_y inward normal) */
  wDir?: LoadDirection;
  /** Primary point load along member (kN) */
  pGrav_kN: number;
  pRatio: number;
  pDir?: LoadDirection;
  /** Optional concentrated moment along member (kN*m, +CCW) at mRatio in (0, 1) */
  m0_kNm?: number;
  mRatio?: number;
  /** Optional combinable multi-load arrays (superimposed cleanly by solver) */
  pointLoads?: MemberPointLoad[];
  momentLoads?: MemberMomentLoad[];
  distLoads?: MemberDistLoad[];
  /** Optional section profile depth h (mm) and yield stress fy (MPa) for stress checks */
  sectionName?: string;
  h_mm?: number;
  fy_MPa?: number;
}

export function getMemberPointLoads(m: FrameMember): MemberPointLoad[] {
  if (m.pointLoads !== undefined) {
    return m.pointLoads.filter((l) => Math.abs(l.p_kN) > 1e-6);
  }
  if (Math.abs(m.pGrav_kN) > 1e-6) {
    return [{ id: 'P1', p_kN: m.pGrav_kN, ratio: m.pRatio ?? 0.5, dir: m.pDir }];
  }
  return [];
}

export function getMemberMomentLoads(m: FrameMember): MemberMomentLoad[] {
  if (m.momentLoads !== undefined) {
    return m.momentLoads.filter((l) => Math.abs(l.m0_kNm) > 1e-6);
  }
  if (Math.abs(m.m0_kNm ?? 0) > 1e-6) {
    return [{ id: 'M1', m0_kNm: m.m0_kNm ?? 0, ratio: m.mRatio ?? 0.5 }];
  }
  return [];
}

export function getMemberDistLoads(m: FrameMember): MemberDistLoad[] {
  if (m.distLoads !== undefined) {
    return m.distLoads.filter((l) => Math.abs(l.w1_kNm) > 1e-6 || Math.abs(l.w2_kNm ?? l.w1_kNm) > 1e-6);
  }
  if (Math.abs(m.wGrav_kNm) > 1e-6 || Math.abs(m.wEnd_kNm ?? 0) > 1e-6) {
    return [
      {
        id: 'W1',
        w1_kNm: m.wGrav_kNm,
        w2_kNm: m.wEnd_kNm ?? m.wGrav_kNm,
        dir: m.wDir,
        startRatio: 0,
        endRatio: 1,
      },
    ];
  }
  return [];
}

export function syncMemberLegacyLoadFields(m: FrameMember): FrameMember {
  const pts = m.pointLoads ?? getMemberPointLoads(m);
  const moms = m.momentLoads ?? getMemberMomentLoads(m);
  const dists = m.distLoads ?? getMemberDistLoads(m);
  const firstP = pts[0];
  const firstM = moms[0];
  const firstW = dists[0];
  return {
    ...m,
    pointLoads: pts,
    momentLoads: moms,
    distLoads: dists,
    pGrav_kN: firstP ? firstP.p_kN : 0,
    pRatio: firstP ? firstP.ratio : 0.5,
    pDir: firstP?.dir,
    m0_kNm: firstM ? firstM.m0_kNm : 0,
    mRatio: firstM ? firstM.ratio : 0.5,
    wGrav_kNm: firstW ? firstW.w1_kNm : 0,
    wEnd_kNm: firstW ? (firstW.w2_kNm ?? firstW.w1_kNm) : 0,
    wDir: firstW?.dir,
  };
}

export interface SectionProfilePreset {
  id: string;
  name: string;
  A_cm2: number;
  I_cm4: number;
  h_mm: number;
  E_GPa: number;
  fy_MPa: number;
}

export const SECTION_PROFILES: SectionProfilePreset[] = [
  { id: 'IPE160', name: 'IPE 160 (Steel)', A_cm2: 20.1, I_cm4: 869, h_mm: 160, E_GPa: 200, fy_MPa: 240 },
  { id: 'IPE200', name: 'IPE 200 (Steel)', A_cm2: 28.5, I_cm4: 1940, h_mm: 200, E_GPa: 200, fy_MPa: 240 },
  { id: 'IPE240', name: 'IPE 240 (Steel)', A_cm2: 39.1, I_cm4: 3890, h_mm: 240, E_GPa: 200, fy_MPa: 240 },
  { id: 'IPE300', name: 'IPE 300 (Steel)', A_cm2: 53.8, I_cm4: 8360, h_mm: 300, E_GPa: 200, fy_MPa: 240 },
  { id: 'HEB200', name: 'HEB 200 (Column)', A_cm2: 78.1, I_cm4: 5700, h_mm: 200, E_GPa: 200, fy_MPa: 240 },
  { id: 'HEB260', name: 'HEB 260 (Column)', A_cm2: 118.4, I_cm4: 14920, h_mm: 260, E_GPa: 200, fy_MPa: 240 },
  { id: 'BOX120', name: 'Box 120×120×6', A_cm2: 26.8, I_cm4: 575, h_mm: 120, E_GPa: 200, fy_MPa: 240 },
  { id: 'AL_RECT', name: 'Al 6061 (100×150)', A_cm2: 150, I_cm4: 2813, h_mm: 150, E_GPa: 69, fy_MPa: 275 },
  { id: 'RC_3050', name: 'Concrete 300×500', A_cm2: 1500, I_cm4: 312500, h_mm: 500, E_GPa: 25, fy_MPa: 25 },
];

export interface FrameModel {
  id: string;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  nodes: FrameNode[];
  members: FrameMember[];
}

export interface NodeResult {
  nodeId: string;
  label: string;
  ux_mm: number;
  uy_mm: number;
  theta_mrad: number;
  rx_kN: number;
  ry_kN: number;
  rmz_kNm: number;
}

export interface MemberStation {
  s: number; // 0..L in meters
  x: number; // undeformed global x (m)
  y: number; // undeformed global y (m)
  dx_m: number; // global displacement x (m)
  dy_m: number; // global displacement y (m)
  vLocal_mm: number; // transverse deflection perpendicular to member (mm)
  N_kN: number; // axial force (+ tension)
  V_kN: number; // shear force (standard beam sign)
  M_kNm: number; // bending moment (+ sagging)
  sigmaMax_MPa: number; // |N|/A + |M|*c/I
}

export interface MemberResult {
  memberId: string;
  label: string;
  startId: string;
  endId: string;
  length_m: number;
  angleDeg: number;
  endForcesLocal: [number, number, number, number, number, number];
  maxAbsN_kN: number;
  maxAbsV_kN: number;
  maxAbsM_kNm: number;
  maxLocalDefl_mm: number;
  axialStress_MPa: number;
  maxCombinedStress_MPa: number;
  utilizationPct: number;
  stations: MemberStation[];
}

export interface FrameSolveResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  warningsFa: string[];
  warningsEn: string[];
  dofCount: number;
  freeDofCount: number;
  reactionCount: number;
  indeterminacyDeg: number;
  nodeResults: Record<string, NodeResult>;
  memberResults: MemberResult[];
  maxDisp_mm: number;
  maxAbsN_kN: number;
  maxAbsV_kN: number;
  maxAbsM_kNm: number;
  maxStress_MPa: number;
  maxUtilizationPct: number;
  sumFxResidual_kN: number;
  sumFyResidual_kN: number;
  sumMzResidual_kNm: number;
}

interface ResolvedDistLoad {
  w1: number;
  w2: number;
  wGx: number;
  wGy: number;
  a: number;
  b: number;
  qx1: number;
  qx2: number;
  qy1: number;
  qy2: number;
}

interface ResolvedPointLoad {
  p: number;
  pGx: number;
  pGy: number;
  Px: number;
  Py: number;
  aDist: number;
}

interface ResolvedMomentLoad {
  M0: number;
  mDist: number;
}

interface LocalElementData {
  member: FrameMember;
  n1Idx: number;
  n2Idx: number;
  L: number;
  c: number;
  s: number;
  kLocal: number[][];
  T: number[][];
  kGlobal: number[][];
  fEqLocal: number[];
  fEqGlobal: number[];
  effReleaseStart: boolean;
  effReleaseEnd: boolean;
  EI: number;
  EA: number;
  distItems: ResolvedDistLoad[];
  pointItems: ResolvedPointLoad[];
  momentItems: ResolvedMomentLoad[];
}

function zeroMat(n: number): number[][] {
  return Array.from({ length: n }, () => Array(n).fill(0));
}

function matMul(A: number[][], B: number[][]): number[][] {
  const r = A.length;
  const kLen = B.length;
  const c = B[0].length;
  const out = zeroMat(r).map(() => Array(c).fill(0));
  for (let i = 0; i < r; i++) {
    for (let k = 0; k < kLen; k++) {
      const aik = A[i][k];
      if (aik === 0) continue;
      for (let j = 0; j < c; j++) {
        out[i][j] += aik * B[k][j];
      }
    }
  }
  return out;
}

function transpose(A: number[][]): number[][] {
  const r = A.length;
  const c = A[0].length;
  const out = zeroMat(c).map(() => Array(r).fill(0));
  for (let i = 0; i < r; i++) {
    for (let j = 0; j < c; j++) {
      out[j][i] = A[i][j];
    }
  }
  return out;
}

function matVec(A: number[][], v: number[]): number[] {
  return A.map((row) => row.reduce((sum, val, idx) => sum + val * v[idx], 0));
}

function solveLinearSystem(K: number[][], F: number[]): number[] | null {
  const n = F.length;
  if (n === 0) return [];
  const A = K.map((row, i) => [...row, F[i]]);

  let maxDiag = 0;
  for (let i = 0; i < n; i++) {
    maxDiag = Math.max(maxDiag, Math.abs(A[i][i]));
  }
  if (maxDiag < 1e-12) return null;
  const tol = maxDiag * 1e-11;

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let pivotAbs = Math.abs(A[col][col]);
    for (let r = col + 1; r < n; r++) {
      const candidate = Math.abs(A[r][col]);
      if (candidate > pivotAbs) {
        pivotAbs = candidate;
        pivotRow = r;
      }
    }
    if (pivotAbs <= tol || !Number.isFinite(pivotAbs)) {
      return null;
    }
    if (pivotRow !== col) {
      const tmp = A[col];
      A[col] = A[pivotRow];
      A[pivotRow] = tmp;
    }
    const pivot = A[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = A[r][col] / pivot;
      if (factor === 0) continue;
      for (let j = col; j <= n; j++) {
        A[r][j] -= factor * A[col][j];
      }
    }
  }

  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = A[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= A[i][j] * x[j];
    }
    x[i] = sum / A[i][i];
    if (!Number.isFinite(x[i])) return null;
  }
  return x;
}

function unitDirVector(dir: LoadDirection | undefined, c: number, s: number): [number, number] {
  if (dir === 'global_x') return [1, 0]; // +X right
  if (dir === 'local_n') return [s, -c]; // -e_y (inward normal onto member top)
  return [0, -1]; // 'gravity': -Y downward
}

export function solveFrame2D(model: FrameModel): FrameSolveResult {
  const fail = (fa: string, en: string): FrameSolveResult => ({
    ok: false,
    errorFa: fa,
    errorEn: en,
    warningsFa: [],
    warningsEn: [],
    dofCount: model.nodes.length * 3,
    freeDofCount: 0,
    reactionCount: 0,
    indeterminacyDeg: 0,
    nodeResults: {},
    memberResults: [],
    maxDisp_mm: 0,
    maxAbsN_kN: 0,
    maxAbsV_kN: 0,
    maxAbsM_kNm: 0,
    maxStress_MPa: 0,
    maxUtilizationPct: 0,
    sumFxResidual_kN: 0,
    sumFyResidual_kN: 0,
    sumMzResidual_kNm: 0,
  });

  if (model.nodes.length < 2 || model.members.length < 1) {
    return fail(
      'برای تحلیل سازه حداقل ۲ گره و ۱ عضو لازم است.',
      'At least 2 nodes and 1 member are required for analysis.'
    );
  }

  const nodeIdxMap = new Map<string, number>();
  model.nodes.forEach((n, idx) => nodeIdxMap.set(n.id, idx));

  const nNodes = model.nodes.length;
  const ndof = nNodes * 3;
  const nodeHasRotStiff = Array(nNodes).fill(false);
  const nodeHasConnectedMember = Array(nNodes).fill(false);
  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  const trussSpanLoadedLabels: string[] = [];
  const elements: LocalElementData[] = [];
  let totalReleases = 0;

  for (const m of model.members) {
    const n1Idx = nodeIdxMap.get(m.startId);
    const n2Idx = nodeIdxMap.get(m.endId);
    if (n1Idx === undefined || n2Idx === undefined || n1Idx === n2Idx) {
      return fail(
        `عضو ${m.label} دارای گره ابتدا/انتهای نامعتبر است.`,
        `Member ${m.label} references invalid or identical start/end nodes.`
      );
    }
    const n1 = model.nodes[n1Idx];
    const n2 = model.nodes[n2Idx];
    const dx = n2.x - n1.x;
    const dy = n2.y - n1.y;
    const L = Math.hypot(dx, dy);
    if (L < 1e-6) {
      return fail(
        `طول عضو ${m.label} تقریباً صفر است.`,
        `Member ${m.label} has zero length.`
      );
    }
    if (m.E_GPa <= 0 || m.A_cm2 <= 0 || (m.kind === 'frame' && m.I_cm4 <= 0)) {
      return fail(
        `مشخصات مصالح/مقطع عضو ${m.label} باید مثبت باشد.`,
        `Material and section properties for ${m.label} must be positive.`
      );
    }

    const c = dx / L;
    const s = dy / L;

    const E_kNm2 = m.E_GPa * 1e6;
    const A_m2 = m.A_cm2 * 1e-4;
    const I_m4 = m.I_cm4 * 1e-8;
    const EA = E_kNm2 * A_m2;
    const EI = E_kNm2 * I_m4;

    nodeHasConnectedMember[n1Idx] = true;
    nodeHasConnectedMember[n2Idx] = true;

    const effRel1 = m.kind === 'truss' ? true : m.releaseStart;
    const effRel2 = m.kind === 'truss' ? true : m.releaseEnd;

    if (!effRel1) nodeHasRotStiff[n1Idx] = true;
    else totalReleases++;
    if (!effRel2) nodeHasRotStiff[n2Idx] = true;
    else totalReleases++;

    const kL = zeroMat(6);
    const ka = EA / L;
    kL[0][0] = ka;
    kL[0][3] = -ka;
    kL[3][0] = -ka;
    kL[3][3] = ka;

    if (!effRel1 && !effRel2) {
      const c1 = (12 * EI) / (L * L * L);
      const c2 = (6 * EI) / (L * L);
      const c3 = (4 * EI) / L;
      const c4 = (2 * EI) / L;
      kL[1][1] = c1; kL[1][2] = c2; kL[1][4] = -c1; kL[1][5] = c2;
      kL[2][1] = c2; kL[2][2] = c3; kL[2][4] = -c2; kL[2][5] = c4;
      kL[4][1] = -c1; kL[4][2] = -c2; kL[4][4] = c1; kL[4][5] = -c2;
      kL[5][1] = c2; kL[5][2] = c4; kL[5][4] = -c2; kL[5][5] = c3;
    } else if (effRel1 && !effRel2) {
      const b1 = (3 * EI) / (L * L * L);
      const b2 = (3 * EI) / (L * L);
      const b3 = (3 * EI) / L;
      kL[1][1] = b1; kL[1][4] = -b1; kL[1][5] = b2;
      kL[4][1] = -b1; kL[4][4] = b1; kL[4][5] = -b2;
      kL[5][1] = b2; kL[5][4] = -b2; kL[5][5] = b3;
    } else if (!effRel1 && effRel2) {
      const b1 = (3 * EI) / (L * L * L);
      const b2 = (3 * EI) / (L * L);
      const b3 = (3 * EI) / L;
      kL[1][1] = b1; kL[1][2] = b2; kL[1][4] = -b1;
      kL[2][1] = b2; kL[2][2] = b3; kL[2][4] = -b2;
      kL[4][1] = -b1; kL[4][2] = -b2; kL[4][4] = b1;
    }

    const rawDists = getMemberDistLoads(m);
    const rawPoints = getMemberPointLoads(m);
    const rawMoments = getMemberMomentLoads(m);

    const distItems: ResolvedDistLoad[] = [];
    const pointItems: ResolvedPointLoad[] = [];
    const momentItems: ResolvedMomentLoad[] = [];

    // 3-point Gauss-Legendre points/weights (exact up to degree 5 polynomials)
    const gpT = [-Math.sqrt(3 / 5), 0, Math.sqrt(3 / 5)];
    const gpW = [5 / 9, 8 / 9, 5 / 9];

    let fu1 = 0;
    let fv1 = 0;
    let fth1 = 0;
    let fu2 = 0;
    let fv2 = 0;
    let fth2 = 0;
    let fv1PinPin = 0;
    let fv2PinPin = 0;

    for (const dl of rawDists) {
      const sr = Math.min(0.98, Math.max(0, dl.startRatio ?? 0));
      const er = Math.min(1, Math.max(sr + 0.02, dl.endRatio ?? 1));
      const a = sr * L;
      const b = er * L;
      const Lseg = b - a;
      if (Lseg < 1e-6) continue;
      const w1 = dl.w1_kNm;
      const w2 = dl.w2_kNm !== undefined ? dl.w2_kNm : dl.w1_kNm;
      const [wGx, wGy] = unitDirVector(dl.dir, c, s);
      const projX = c * wGx + s * wGy;
      const projY = -s * wGx + c * wGy;
      const qx1 = w1 * projX;
      const qx2 = w2 * projX;
      const qy1 = w1 * projY;
      const qy2 = w2 * projY;
      distItems.push({ w1, w2, wGx, wGy, a, b, qx1, qx2, qy1, qy2 });

      const midS = 0.5 * (a + b);
      const halfS = 0.5 * Lseg;
      for (let g = 0; g < 3; g++) {
        const sPos = midS + halfS * gpT[g];
        const wt = gpW[g] * halfS;
        const alpha = (sPos - a) / Lseg;
        const qxs = qx1 + (qx2 - qx1) * alpha;
        const qys = qy1 + (qy2 - qy1) * alpha;
        const xi = sPos / L;
        const xi2 = xi * xi;
        const xi3 = xi2 * xi;

        fu1 += wt * qxs * (1 - xi);
        fu2 += wt * qxs * xi;

        const Nv1 = 1 - 3 * xi2 + 2 * xi3;
        const Nth1 = L * (xi - 2 * xi2 + xi3);
        const Nv2 = 3 * xi2 - 2 * xi3;
        const Nth2 = L * (-xi2 + xi3);

        fv1 += wt * qys * Nv1;
        fth1 += wt * qys * Nth1;
        fv2 += wt * qys * Nv2;
        fth2 += wt * qys * Nth2;

        fv1PinPin += wt * qys * (1 - xi);
        fv2PinPin += wt * qys * xi;
      }
    }

    for (const pl of rawPoints) {
      const ratio = Math.min(0.98, Math.max(0.02, pl.ratio || 0.5));
      const aDist = ratio * L;
      const bDist = L - aDist;
      const [pGx, pGy] = unitDirVector(pl.dir, c, s);
      const Px = pl.p_kN * (c * pGx + s * pGy);
      const Py = pl.p_kN * (-s * pGx + c * pGy);
      pointItems.push({ p: pl.p_kN, pGx, pGy, Px, Py, aDist });

      fu1 += (Px * bDist) / L;
      fu2 += (Px * aDist) / L;
      fv1 += (Py * bDist * bDist * (3 * aDist + bDist)) / (L * L * L);
      fth1 += (Py * aDist * bDist * bDist) / (L * L);
      fv2 += (Py * aDist * aDist * (aDist + 3 * bDist)) / (L * L * L);
      fth2 -= (Py * aDist * aDist * bDist) / (L * L);

      fv1PinPin += (Py * bDist) / L;
      fv2PinPin += (Py * aDist) / L;
    }

    for (const ml of rawMoments) {
      const ratio = Math.min(0.98, Math.max(0.02, ml.ratio ?? 0.5));
      const mDist = ratio * L;
      const mbDist = L - mDist;
      const M0 = ml.m0_kNm ?? 0;
      momentItems.push({ M0, mDist });

      fv1 -= (6 * M0 * mDist * mbDist) / (L * L * L);
      fth1 -= (M0 * mbDist * (2 * mDist - mbDist)) / (L * L);
      fv2 += (6 * M0 * mDist * mbDist) / (L * L * L);
      fth2 -= (M0 * mDist * (2 * mbDist - mDist)) / (L * L);

      fv1PinPin -= M0 / L;
      fv2PinPin += M0 / L;
    }

    // Static condensation for moment releases
    if (effRel1 && !effRel2) {
      fv1 = fv1 - (1.5 / L) * fth1;
      fv2 = fv2 + (1.5 / L) * fth1;
      fth2 = fth2 - 0.5 * fth1;
      fth1 = 0;
    } else if (!effRel1 && effRel2) {
      fv1 = fv1 - (1.5 / L) * fth2;
      fv2 = fv2 + (1.5 / L) * fth2;
      fth1 = fth1 - 0.5 * fth2;
      fth2 = 0;
    } else if (effRel1 && effRel2) {
      fv1 = fv1PinPin;
      fv2 = fv2PinPin;
      fth1 = 0;
      fth2 = 0;
    }

    const fEqLocal = [fu1, fv1, fth1, fu2, fv2, fth2];

    const T = [
      [c, s, 0, 0, 0, 0],
      [-s, c, 0, 0, 0, 0],
      [0, 0, 1, 0, 0, 0],
      [0, 0, 0, c, s, 0],
      [0, 0, 0, -s, c, 0],
      [0, 0, 0, 0, 0, 1],
    ];
    const Tt = transpose(T);
    const kGlobal = matMul(matMul(Tt, kL), T);
    const fEqGlobal = matVec(Tt, fEqLocal);

    if (
      m.kind === 'truss' &&
      (distItems.length > 0 || pointItems.length > 0 || momentItems.length > 0)
    ) {
      trussSpanLoadedLabels.push(m.label);
    }

    elements.push({
      member: m,
      n1Idx,
      n2Idx,
      L,
      c,
      s,
      kLocal: kL,
      T,
      kGlobal,
      fEqLocal,
      fEqGlobal,
      effReleaseStart: effRel1,
      effReleaseEnd: effRel2,
      EI,
      EA,
      distItems,
      pointItems,
      momentItems,
    });
  }

  const isolatedLabels = model.nodes
    .filter((_, idx) => !nodeHasConnectedMember[idx])
    .map((n) => n.label);
  if (isolatedLabels.length > 0) {
    return fail(
      `گره${isolatedLabels.length > 1 ? '‌های' : ''} ${isolatedLabels.join('، ')} به هیچ عضوی متصل نیست${isolatedLabels.length > 1 ? 'ند' : ''}؛ آن را متصل یا حذف کنید.`,
      `Isolated node${isolatedLabels.length > 1 ? 's' : ''} ${isolatedLabels.join(', ')} ${isolatedLabels.length > 1 ? 'have' : 'has'} no connected members. Connect or delete it.`
    );
  }

  if (trussSpanLoadedLabels.length > 0) {
    warningsFa.push(
      `عضو خرپایی (${trussSpanLoadedLabels.join('، ')}) فقط بار گره‌ای و محوری می‌پذیرد؛ بار روی دهانه به گره‌های انتهایی منتقل شد (M=0). برای تحلیل خمشی عضو را به «قابی» تغییر دهید.`
    );
    warningsEn.push(
      `Truss member (${trussSpanLoadedLabels.join(', ')}) carries pure axial force only; span loads were statically transferred to end joints (M=0). Switch to Frame for bending.`
    );
  }

  const K = zeroMat(ndof);
  const F = Array(ndof).fill(0);

  model.nodes.forEach((n, idx) => {
    const base = idx * 3;
    F[base] += n.fx_kN;
    F[base + 1] += n.fy_kN;
    F[base + 2] += n.mz_kNm;
  });

  for (const el of elements) {
    const map = [
      el.n1Idx * 3,
      el.n1Idx * 3 + 1,
      el.n1Idx * 3 + 2,
      el.n2Idx * 3,
      el.n2Idx * 3 + 1,
      el.n2Idx * 3 + 2,
    ];
    for (let i = 0; i < 6; i++) {
      F[map[i]] += el.fEqGlobal[i];
      for (let j = 0; j < 6; j++) {
        K[map[i]][map[j]] += el.kGlobal[i][j];
      }
    }
  }

  // Rotated / inclined support transformation matrix T_sup (nodal CCW rotation)
  const nodeEffAngles = model.nodes.map((n) => {
    if (n.support === 'free') return 0;
    const baseAngle = n.support === 'roller_x' ? -90 : 0;
    return baseAngle + (n.supportAngleDeg ?? 0);
  });
  const hasRotatedSupport = nodeEffAngles.some((deg) => Math.abs(deg % 360) > 1e-9);

  const Tsup = zeroMat(ndof);
  for (let idx = 0; idx < nNodes; idx++) {
    const base = idx * 3;
    const rad = (nodeEffAngles[idx] * Math.PI) / 180;
    const ca = Math.cos(rad);
    const sa = Math.sin(rad);
    Tsup[base][base] = ca;
    Tsup[base][base + 1] = sa;
    Tsup[base + 1][base] = -sa;
    Tsup[base + 1][base + 1] = ca;
    Tsup[base + 2][base + 2] = 1;
  }
  const TsupT = hasRotatedSupport ? transpose(Tsup) : Tsup;
  const Krot = hasRotatedSupport ? matMul(matMul(Tsup, K), TsupT) : K;
  const Frot = hasRotatedSupport ? matVec(Tsup, F) : F;

  const isRestrained = Array(ndof).fill(false);
  let reactionCount = 0;
  model.nodes.forEach((n, idx) => {
    const base = idx * 3;
    if (n.support === 'fixed') {
      isRestrained[base] = true;
      isRestrained[base + 1] = true;
      isRestrained[base + 2] = true;
      reactionCount += 3;
    } else if (n.support === 'pin') {
      isRestrained[base] = true;
      isRestrained[base + 1] = true;
      reactionCount += 2;
    } else if (n.support === 'roller_y' || n.support === 'roller_x') {
      isRestrained[base + 1] = true;
      reactionCount += 1;
    }
    if (!nodeHasRotStiff[idx]) {
      isRestrained[base + 2] = true;
    }
  });

  if (reactionCount < 3) {
    return fail(
      `تعداد واکنش‌های تکیه‌گاهی (${reactionCount}) کمتر از ۳ است؛ سازه از نظر خارجی ناپایدار است.`,
      `Only ${reactionCount} support reaction component(s) present (< 3 required); structure is externally unstable.`
    );
  }

  const freeDofs: number[] = [];
  for (let i = 0; i < ndof; i++) {
    if (!isRestrained[i]) freeDofs.push(i);
  }

  const nf = freeDofs.length;
  let df: number[] | null = [];
  if (nf > 0) {
    const Kff = zeroMat(nf);
    const Ff = Array(nf).fill(0);
    for (let i = 0; i < nf; i++) {
      Ff[i] = Frot[freeDofs[i]];
      for (let j = 0; j < nf; j++) {
        Kff[i][j] = Krot[freeDofs[i]][freeDofs[j]];
      }
    }

    df = solveLinearSystem(Kff, Ff);
    if (!df) {
      return fail(
        'سازه ناپایدار است (ماتریس سختی تکین / مکانیزم هندسی). تکیه‌گاه‌ها یا مهاربندی را بررسی کنید.',
        'Structure is kinematically unstable (singular stiffness matrix / mechanism). Check supports or bracing.'
      );
    }
  }

  const dRot = Array(ndof).fill(0);
  freeDofs.forEach((dofIdx, i) => {
    dRot[dofIdx] = df[i];
  });
  const dGlobal = hasRotatedSupport ? matVec(TsupT, dRot) : dRot;

  const KrotD = matVec(Krot, dRot);
  const Rrot = KrotD.map((val, i) => val - Frot[i]);

  const nodeResults: Record<string, NodeResult> = {};
  let maxDisp_mm = 0;

  model.nodes.forEach((n, idx) => {
    const base = idx * 3;
    const ux_mm = dGlobal[base] * 1000;
    const uy_mm = dGlobal[base + 1] * 1000;
    const theta_mrad = dGlobal[base + 2] * 1000;
    maxDisp_mm = Math.max(maxDisp_mm, Math.hypot(ux_mm, uy_mm));

    const rad = (nodeEffAngles[idx] * Math.PI) / 180;
    const ca = Math.cos(rad);
    const sa = Math.sin(rad);
    const rt = n.support === 'pin' || n.support === 'fixed' ? Rrot[base] : 0;
    const rn = n.support !== 'free' ? Rrot[base + 1] : 0;
    const physRx = ca * rt - sa * rn;
    const physRy = sa * rt + ca * rn;
    const physMz = n.support === 'fixed' ? Rrot[base + 2] : 0;

    nodeResults[n.id] = {
      nodeId: n.id,
      label: n.label,
      ux_mm,
      uy_mm,
      theta_mrad,
      rx_kN: physRx,
      ry_kN: physRy,
      rmz_kNm: physMz,
    };
  });

  const memberResults: MemberResult[] = [];
  let maxAbsN_kN = 0;
  let maxAbsV_kN = 0;
  let maxAbsM_kNm = 0;
  let maxStress_MPa = 0;
  let maxUtilizationPct = 0;

  const STATIONS = 32;
  for (const el of elements) {
    const n1 = model.nodes[el.n1Idx];
    const map = [
      el.n1Idx * 3,
      el.n1Idx * 3 + 1,
      el.n1Idx * 3 + 2,
      el.n2Idx * 3,
      el.n2Idx * 3 + 1,
      el.n2Idx * 3 + 2,
    ];
    const dEl = map.map((idx) => dGlobal[idx]);
    const uLocal = matVec(el.T, dEl);
    const ku = matVec(el.kLocal, uLocal);
    const rLocal = ku.map((val, i) => val - el.fEqLocal[i]);

    const ru1 = rLocal[0];
    const rv1 = rLocal[1];
    const rth1 = rLocal[2];
    const u1 = uLocal[0];
    const v1 = uLocal[1];
    const u2 = uLocal[3];
    const v2 = uLocal[4];

    const evalDistLoadEffects = (s: number) => {
      let intQx = 0;
      let intQy = 0;
      let intIntQy = 0;
      let intI2 = 0;
      for (const dl of el.distItems) {
        if (s <= dl.a) continue;
        const Lseg = dl.b - dl.a;
        if (Lseg < 1e-9) continue;
        const mx = (dl.qx2 - dl.qx1) / Lseg;
        const my = (dl.qy2 - dl.qy1) / Lseg;
        if (s <= dl.b) {
          const u = s - dl.a;
          const u2p = u * u;
          const u3p = u2p * u;
          const u4p = u3p * u;
          const u5p = u4p * u;
          intQx += dl.qx1 * u + 0.5 * mx * u2p;
          intQy += dl.qy1 * u + 0.5 * my * u2p;
          intIntQy += 0.5 * dl.qy1 * u2p + (my / 6) * u3p;
          intI2 += (1 / 24) * dl.qy1 * u4p + (my / 120) * u5p;
        } else {
          const t = s - dl.b;
          const Lseg2 = Lseg * Lseg;
          const Lseg3 = Lseg2 * Lseg;
          const Lseg4 = Lseg3 * Lseg;
          const Lseg5 = Lseg4 * Lseg;
          const Wx = 0.5 * (dl.qx1 + dl.qx2) * Lseg;
          const Wy = 0.5 * (dl.qy1 + dl.qy2) * Lseg;
          const Mb = 0.5 * dl.qy1 * Lseg2 + (my / 6) * Lseg3;
          const thB = (1 / 6) * dl.qy1 * Lseg3 + (my / 24) * Lseg4;
          const vB = (1 / 24) * dl.qy1 * Lseg4 + (my / 120) * Lseg5;
          intQx += Wx;
          intQy += Wy;
          intIntQy += Mb + Wy * t;
          intI2 += vB + thB * t + 0.5 * Mb * t * t + (Wy / 6) * t * t * t;
        }
      }
      return { intQx, intQy, intIntQy, intI2 };
    };

    const evalI2 = (s: number): number => {
      if (el.EI <= 0) return 0;
      const { intI2 } = evalDistLoadEffects(s);
      let ptTerm = 0;
      for (const pl of el.pointItems) {
        if (s > pl.aDist) {
          ptTerm += (pl.Py / 6) * Math.pow(s - pl.aDist, 3);
        }
      }
      let mTerm = 0;
      for (const ml of el.momentItems) {
        if (s > ml.mDist) {
          mTerm -= 0.5 * ml.M0 * Math.pow(s - ml.mDist, 2);
        }
      }
      return (-0.5 * rth1 * s * s + (rv1 / 6) * s * s * s + intI2 + ptTerm + mTerm) / el.EI;
    };

    const I2L = evalI2(el.L);
    const slopeCorr = (v2 - v1 - I2L) / el.L;

    const stations: MemberStation[] = [];
    let mMaxN = 0;
    let mMaxV = 0;
    let mMaxM = 0;
    let mMaxDefl = 0;
    let mMaxSigma = 0;

    const area_m2 = el.member.A_cm2 * 1e-4;
    const inertia_m4 = el.member.I_cm4 * 1e-8;
    const c_m = ((el.member.h_mm ?? 200) / 2) * 1e-3;
    const fy_MPa = el.member.fy_MPa ?? 240;

    const evalShearAt = (sPos: number): number => {
      let intQyS = 0;
      for (const dl of el.distItems) {
        if (sPos <= dl.a) continue;
        const Lseg = dl.b - dl.a;
        if (Lseg < 1e-9) continue;
        if (sPos <= dl.b) {
          const u = sPos - dl.a;
          const my = (dl.qy2 - dl.qy1) / Lseg;
          intQyS += dl.qy1 * u + 0.5 * my * u * u;
        } else {
          intQyS += 0.5 * (dl.qy1 + dl.qy2) * Lseg;
        }
      }
      let ptVyS = 0;
      for (const pl of el.pointItems) {
        if (sPos > pl.aDist) ptVyS += pl.Py;
      }
      return rv1 + intQyS + ptVyS;
    };

    const rawSValues: number[] = [];
    for (let k = 0; k <= STATIONS; k++) {
      rawSValues.push((k / STATIONS) * el.L);
    }
    for (const dl of el.distItems) {
      if (dl.a > 1e-5) rawSValues.push(Math.max(0, dl.a - 1e-6), dl.a);
      if (dl.b < el.L - 1e-5) rawSValues.push(dl.b, Math.min(el.L, dl.b + 1e-6));
    }
    for (const pl of el.pointItems) {
      rawSValues.push(Math.max(0, pl.aDist - 1e-6), pl.aDist, Math.min(el.L, pl.aDist + 1e-6));
    }
    for (const ml of el.momentItems) {
      rawSValues.push(Math.max(0, ml.mDist - 1e-6), ml.mDist, Math.min(el.L, ml.mDist + 1e-6));
    }
    rawSValues.sort((a, b) => a - b);

    // Deduplicate slightly close stations before root scanning
    const baseSValues: number[] = [];
    for (const sv of rawSValues) {
      if (baseSValues.length === 0 || sv - baseSValues[baseSValues.length - 1] > 1e-8) {
        baseSValues.push(sv);
      }
    }

    // Refine exact zero-shear (V(s*) = 0) extrema inside smooth sub-intervals
    const zeroShearRoots: number[] = [];
    for (let idx = 0; idx < baseSValues.length - 1; idx++) {
      const sA = baseSValues[idx];
      const sB = baseSValues[idx + 1];
      const h = sB - sA;
      if (h <= 1e-4) continue;
      // Avoid tiny point-load discontinuity brackets (already sampled at +-1e-6)
      const hasDiscontInside =
        el.distItems.some((dl) => (dl.a > sA + 1e-6 && dl.a < sB - 1e-6) || (dl.b > sA + 1e-6 && dl.b < sB - 1e-6)) ||
        el.pointItems.some((pl) => pl.aDist > sA + 1e-6 && pl.aDist < sB - 1e-6);
      if (hasDiscontInside) continue;

      const V0 = evalShearAt(sA + 1e-7);
      const Vm = evalShearAt(sA + 0.5 * h);
      const V1 = evalShearAt(sB - 1e-7);
      const c0 = V0;
      const c1 = (-3 * V0 + 4 * Vm - V1) / h;
      const c2 = (2 * V0 - 4 * Vm + 2 * V1) / (h * h);

      const scaleRef = Math.max(1, Math.abs(V0), Math.abs(Vm), Math.abs(V1));
      if (Math.abs(c2) * h * h < 1e-9 * scaleRef) {
        if (Math.abs(c1) * h > 1e-9 * scaleRef) {
          const tRoot = -c0 / c1;
          if (tRoot > 1e-5 && tRoot < h - 1e-5) {
            zeroShearRoots.push(sA + tRoot);
          }
        }
      } else {
        const disc = c1 * c1 - 4 * c2 * c0;
        if (disc >= 0) {
          const sq = Math.sqrt(disc);
          for (const tRoot of [(-c1 - sq) / (2 * c2), (-c1 + sq) / (2 * c2)]) {
            if (tRoot > 1e-5 && tRoot < h - 1e-5) {
              zeroShearRoots.push(sA + tRoot);
            }
          }
        }
      }
    }

    const sValues = [...baseSValues, ...zeroShearRoots].sort((a, b) => a - b);

    for (const s of sValues) {
      const { intQx, intQy, intIntQy } = evalDistLoadEffects(s);
      let ptNx = 0;
      let ptVy = 0;
      let ptM = 0;
      for (const pl of el.pointItems) {
        if (s > pl.aDist) {
          ptNx += pl.Px;
          ptVy += pl.Py;
          ptM += pl.Py * (s - pl.aDist);
        }
      }
      let mJump = 0;
      for (const ml of el.momentItems) {
        if (s > ml.mDist) {
          mJump += ml.M0;
        }
      }

      const N_kN = -ru1 - intQx - ptNx;
      const V_kN = rv1 + intQy + ptVy;
      const M_kNm =
        el.member.kind === 'truss'
          ? 0
          : -rth1 + rv1 * s + intIntQy + ptM - mJump;

      const xi = s / el.L;
      const u_s = u1 * (1 - xi) + u2 * xi;
      const v_s = v1 + evalI2(s) + slopeCorr * s;

      const dx_m = el.c * u_s - el.s * v_s;
      const dy_m = el.s * u_s + el.c * v_s;
      const vLocal_mm = v_s * 1000;

      const sigmaAxial_MPa = Math.abs(N_kN) / area_m2 / 1000;
      const sigmaBend_MPa = inertia_m4 > 0 ? (Math.abs(M_kNm) * c_m) / inertia_m4 / 1000 : 0;
      const sigmaMax_MPa = sigmaAxial_MPa + sigmaBend_MPa;

      maxDisp_mm = Math.max(maxDisp_mm, Math.hypot(dx_m * 1000, dy_m * 1000));
      mMaxN = Math.max(mMaxN, Math.abs(N_kN));
      mMaxV = Math.max(mMaxV, Math.abs(V_kN));
      mMaxM = Math.max(mMaxM, Math.abs(M_kNm));
      mMaxDefl = Math.max(mMaxDefl, Math.abs(vLocal_mm));
      mMaxSigma = Math.max(mMaxSigma, sigmaMax_MPa);

      stations.push({
        s,
        x: n1.x + el.c * s,
        y: n1.y + el.s * s,
        dx_m,
        dy_m,
        vLocal_mm,
        N_kN,
        V_kN,
        M_kNm,
        sigmaMax_MPa,
      });
    }

    maxAbsN_kN = Math.max(maxAbsN_kN, mMaxN);
    maxAbsV_kN = Math.max(maxAbsV_kN, mMaxV);
    maxAbsM_kNm = Math.max(maxAbsM_kNm, mMaxM);
    maxStress_MPa = Math.max(maxStress_MPa, mMaxSigma);
    const utilPct = (mMaxSigma / Math.max(1, fy_MPa)) * 100;
    maxUtilizationPct = Math.max(maxUtilizationPct, utilPct);

    const midStation = stations[Math.floor(stations.length / 2)];
    const axialStress_MPa = midStation ? midStation.N_kN / area_m2 / 1000 : 0;

    memberResults.push({
      memberId: el.member.id,
      label: el.member.label,
      startId: el.member.startId,
      endId: el.member.endId,
      length_m: el.L,
      angleDeg: (Math.atan2(el.s, el.c) * 180) / Math.PI,
      endForcesLocal: [rLocal[0], rLocal[1], rLocal[2], rLocal[3], rLocal[4], rLocal[5]],
      maxAbsN_kN: mMaxN,
      maxAbsV_kN: mMaxV,
      maxAbsM_kNm: mMaxM,
      maxLocalDefl_mm: mMaxDefl,
      axialStress_MPa,
      maxCombinedStress_MPa: mMaxSigma,
      utilizationPct: utilPct,
      stations,
    });
  }

  // Global static equilibrium verification
  let sumFx = 0;
  let sumFy = 0;
  let sumMz = 0;
  model.nodes.forEach((n) => {
    const nr = nodeResults[n.id];
    const fxTotal = n.fx_kN + nr.rx_kN;
    const fyTotal = n.fy_kN + nr.ry_kN;
    sumFx += fxTotal;
    sumFy += fyTotal;
    sumMz += n.mz_kNm + nr.rmz_kNm + n.x * fyTotal - n.y * fxTotal;
  });

  for (const el of elements) {
    const n1 = model.nodes[el.n1Idx];

    for (const dl of el.distItems) {
      const Lseg = dl.b - dl.a;
      const wTot = Lseg * 0.5 * (dl.w1 + dl.w2);
      const Fwx = wTot * dl.wGx;
      const Fwy = wTot * dl.wGy;
      const sOff = Math.abs(dl.w1 + dl.w2) > 1e-12
        ? dl.a + Lseg * ((dl.w1 + 2 * dl.w2) / (3 * (dl.w1 + dl.w2)))
        : dl.a + Lseg * 0.5;
      const xStart = n1.x + el.c * dl.a;
      const yStart = n1.y + el.s * dl.a;
      // Note: integral over [dl.a, dl.b] of (s * w(s)) ds = (n1 + e_x * dl.a) cross Fw + (e_x cross g) * int_0^Lseg u * w(a+u) du
      const intU_w = Lseg * Lseg * ((dl.w1 + 2 * dl.w2) / 6);
      const Mz_w =
        xStart * Fwy -
        yStart * Fwx +
        (el.c * dl.wGy - el.s * dl.wGx) * intU_w;
      void sOff;
      sumFx += Fwx;
      sumFy += Fwy;
      sumMz += Mz_w;
    }

    for (const pl of el.pointItems) {
      const Fpx = pl.p * pl.pGx;
      const Fpy = pl.p * pl.pGy;
      const xP = n1.x + el.c * pl.aDist;
      const yP = n1.y + el.s * pl.aDist;
      sumFx += Fpx;
      sumFy += Fpy;
      sumMz += xP * Fpy - yP * Fpx;
    }

    for (const ml of el.momentItems) {
      sumMz += ml.M0;
    }
  }

  // Static determinacy degree for planar frame/truss: Ds = 3*m + r - 3*j - releases
  // Note: for pure truss nodes where rotation isn't active, adjust cleanly
  const activeJointEqs = model.nodes.reduce(
    (acc, _, i) => acc + (nodeHasRotStiff[i] ? 3 : 2),
    0
  );
  const memberUnknowns = elements.reduce(
    (acc, el) =>
      acc + (el.effReleaseStart && el.effReleaseEnd ? 1 : el.effReleaseStart || el.effReleaseEnd ? 2 : 3),
    0
  );
  const indeterminacyDeg = memberUnknowns + reactionCount - activeJointEqs;

  return {
    ok: true,
    warningsFa,
    warningsEn,
    dofCount: ndof,
    freeDofCount: freeDofs.length,
    reactionCount,
    indeterminacyDeg,
    nodeResults,
    memberResults,
    maxDisp_mm,
    maxAbsN_kN,
    maxAbsV_kN,
    maxAbsM_kNm,
    maxStress_MPa,
    maxUtilizationPct,
    sumFxResidual_kN: sumFx,
    sumFyResidual_kN: sumFy,
    sumMzResidual_kNm: sumMz,
  };
}

export const FRAME_2D_PRESETS: FrameModel[] = [
  {
    id: 'portal_frame',
    titleFa: 'قاب پورتال یک‌دهانه (باد + بار گسترده)',
    titleEn: 'Single-Bay Portal Frame (Wind + Roof UDL)',
    descFa: 'قاب صلب فولادی با تکیه‌گاه گیردار در چپ و مفصل در راست تحت نیروی جانبی باد $F_x$ و بار سقف $w$.',
    descEn: 'Steel rigid frame (fixed left base, pinned right base) under lateral wind load $F_x$ and roof UDL $w$.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 0, y: 4, support: 'free', fx_kN: 25, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 6, y: 4, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N4', label: 'D', x: 6, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'N1', endId: 'N2', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 53.8, I_cm4: 3690, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 240, fy_MPa: 240 },
      { id: 'M2', label: 'BC', startId: 'N2', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 45.9, I_cm4: 5790, wGrav_kNm: 18, pGrav_kN: 20, pRatio: 0.5, h_mm: 270, fy_MPa: 240 },
      { id: 'M3', label: 'CD', startId: 'N3', endId: 'N4', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 53.8, I_cm4: 3690, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 240, fy_MPa: 240 },
    ],
  },
  {
    id: 'warren_truss',
    titleFa: 'خرپای وارن پل ۶ گره‌ای (اعضای محوری خالص)',
    titleEn: '6-Node Warren Bridge Truss (Pure Axial)',
    descFa: 'خرپای مثلثی متقارن با تکیه‌گاه مفصل و غلتک تحت بارگذاری گره‌ای پایین؛ نمایش دقیق نیروهای کششی و فشاری.',
    descEn: 'Symmetric Warren truss on pin-roller supports under bottom-chord joint loads showing exact tension & compression forces.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: -60, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 8, y: 0, support: 'free', fx_kN: 0, fy_kN: -80, mz_kNm: 0 },
      { id: 'N4', label: 'D', x: 12, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N5', label: 'E', x: 2, y: 3, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N6', label: 'F', x: 6, y: 3, support: 'free', fx_kN: 15, fy_kN: -30, mz_kNm: 0 },
      { id: 'N7', label: 'G', x: 10, y: 3, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'N1', endId: 'N2', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 30, I_cm4: 500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 160, fy_MPa: 240 },
      { id: 'M2', label: 'BC', startId: 'N2', endId: 'N3', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 30, I_cm4: 500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 160, fy_MPa: 240 },
      { id: 'M3', label: 'CD', startId: 'N3', endId: 'N4', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 30, I_cm4: 500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 160, fy_MPa: 240 },
      { id: 'M4', label: 'EF', startId: 'N5', endId: 'N6', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 30, I_cm4: 500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 160, fy_MPa: 240 },
      { id: 'M5', label: 'FG', startId: 'N6', endId: 'N7', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 30, I_cm4: 500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 160, fy_MPa: 240 },
      { id: 'M6', label: 'AE', startId: 'N1', endId: 'N5', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 25, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
      { id: 'M7', label: 'EB', startId: 'N5', endId: 'N2', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 25, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
      { id: 'M8', label: 'BF', startId: 'N2', endId: 'N6', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 25, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
      { id: 'M9', label: 'FC', startId: 'N6', endId: 'N3', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 25, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
      { id: 'M10', label: 'CG', startId: 'N3', endId: 'N7', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 25, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
      { id: 'M11', label: 'GD', startId: 'N7', endId: 'N4', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 25, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
    ],
  },
  {
    id: 'gable_roof',
    titleFa: 'سوله شیروانی صنعتی (بار برف + باد جانبی)',
    titleEn: 'Industrial Gable Roof Frame (Snow + Wind)',
    descFa: 'سوله دو شیب با بار گسترده افقی باد روی ستون بادگیر و بار برف عمود بر سقف شیب‌دار.',
    descEn: 'Pitched gable steel shed with horizontal distributed wind pressure on left column and gravity snow load on rafters.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 0, y: 4, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 5, y: 6, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N4', label: 'D', x: 10, y: 4, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N5', label: 'E', x: 10, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'N1', endId: 'N2', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 53.8, I_cm4: 8360, wGrav_kNm: 8, wEnd_kNm: 14, wDir: 'global_x', pGrav_kN: 0, pRatio: 0.5, h_mm: 300, fy_MPa: 240 },
      { id: 'M2', label: 'BC', startId: 'N2', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 39.1, I_cm4: 3890, wGrav_kNm: 14, wDir: 'gravity', pGrav_kN: 0, pRatio: 0.5, h_mm: 240, fy_MPa: 240 },
      { id: 'M3', label: 'CD', startId: 'N3', endId: 'N4', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 39.1, I_cm4: 3890, wGrav_kNm: 14, wDir: 'gravity', pGrav_kN: 0, pRatio: 0.5, h_mm: 240, fy_MPa: 240 },
      { id: 'M4', label: 'DE', startId: 'N4', endId: 'N5', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 53.8, I_cm4: 8360, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 300, fy_MPa: 240 },
    ],
  },
  {
    id: 'continuous_beam',
    titleFa: 'تیر ممتد دو دهانه نامعین استاتیکی',
    titleEn: '2-Span Indeterminate Continuous Beam',
    descFa: 'مقایسه مستقیم با فصل ۱۱: یک تکیه‌گاه گیردار در انتها و دو دهانه نامعین تحت بار گسترده و متمرکز.',
    descEn: 'Direct link to Ch. 11: statically indeterminate continuous beam with propped/fixed supports and mixed loads.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 5, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 9, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'N1', endId: 'N2', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 60, I_cm4: 8350, wGrav_kNm: 16, pGrav_kN: 0, pRatio: 0.5, h_mm: 300, fy_MPa: 240 },
      { id: 'M2', label: 'BC', startId: 'N2', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 60, I_cm4: 8350, wGrav_kNm: 10, pGrav_kN: 35, pRatio: 0.5, h_mm: 300, fy_MPa: 240 },
    ],
  },
  {
    id: 'gerber_hinge_beam',
    titleFa: 'تیر گربر با مفصل داخلی (M_H = 0)',
    titleEn: 'Gerber Beam with Internal Hinge (M_H = 0)',
    descFa: 'آزادسازی لنگر خمشی در مفصل میانی $H$؛ لنگر در مفصل دقیقاً صفر می‌شود و بار کنسول به تکیه‌گاه مجاور منتقل می‌گردد.',
    descEn: 'Internal moment release at hinge $H$ enforces $M_H = 0$ and cleanly shows cantilever shear transfer.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'H', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'B', x: 8, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N4', label: 'C', x: 10, y: 0, support: 'free', fx_kN: 0, fy_kN: -20, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AH', startId: 'N1', endId: 'N2', kind: 'frame', releaseStart: false, releaseEnd: true, E_GPa: 200, A_cm2: 50, I_cm4: 6000, wGrav_kNm: 12, pGrav_kN: 0, pRatio: 0.5, h_mm: 260, fy_MPa: 240 },
      { id: 'M2', label: 'HB', startId: 'N2', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 6000, wGrav_kNm: 12, pGrav_kN: 0, pRatio: 0.5, h_mm: 260, fy_MPa: 240 },
      { id: 'M3', label: 'BC', startId: 'N3', endId: 'N4', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 6000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 260, fy_MPa: 240 },
    ],
  },
  {
    id: 'cantilever_bracket',
    titleFa: 'براکت L-شکل طره‌ای (کاربرد مکانیک)',
    titleEn: 'Cantilever L-Bracket Frame (Mechanical)',
    descFa: 'ستون گیردار متصل به بازوی افقی و دستک مایل برای تحمل بار جرثقیل کارگاهی.',
    descEn: 'Fixed mast with horizontal jib arm and inclined brace supporting a workshop crane load.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 0, y: 2.5, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 0, y: 4.0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N4', label: 'D', x: 3.5, y: 4.0, support: 'free', fx_kN: 10, fy_kN: -45, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'N1', endId: 'N2', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 65, I_cm4: 9000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 300, fy_MPa: 240 },
      { id: 'M2', label: 'BC', startId: 'N2', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 65, I_cm4: 9000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 300, fy_MPa: 240 },
      { id: 'M3', label: 'CD', startId: 'N3', endId: 'N4', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 45, I_cm4: 5500, wGrav_kNm: 5, pGrav_kN: 0, pRatio: 0.5, h_mm: 240, fy_MPa: 240 },
      { id: 'M4', label: 'BD', startId: 'N2', endId: 'N4', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 24, I_cm4: 300, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
    ],
  },
  {
    id: 'hydrostatic_wall',
    titleFa: 'دیوار حایل تحت فشار مثلثی آب و خاک',
    titleEn: 'Retaining Wall (Triangular Hydrostatic Load)',
    descFa: 'تحلیل دیوار حایل با بار گسترده خطی از $0$ در تاج تا $40\\text{ kN/m}$ در پای دیوار و بند مهاربند میانی.',
    descEn: 'Propped retaining wall under triangular lateral pressure from $0$ at crest to $40\\text{ kN/m}$ at base.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 0, y: 4, support: 'roller_x', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 0, y: 5.5, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'N1', endId: 'N2', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 25, A_cm2: 1500, I_cm4: 312500, wGrav_kNm: 40, wEnd_kNm: 10, wDir: 'global_x', pGrav_kN: 0, pRatio: 0.5, h_mm: 500, fy_MPa: 25 },
      { id: 'M2', label: 'BC', startId: 'N2', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 25, A_cm2: 1500, I_cm4: 312500, wGrav_kNm: 10, wEnd_kNm: 0, wDir: 'global_x', pGrav_kN: 0, pRatio: 0.5, h_mm: 500, fy_MPa: 25 },
    ],
  },
  {
    id: 'two_story_frame',
    titleFa: 'قاب دوطبقه نامتقارن تحت زلزله و بار ثقلی',
    titleEn: '2-Story Asymmetric Frame (Lateral + Gravity)',
    descFa: 'مدل قاب ساختمانی دوطبقه با بار جانبی در تراز طبقات و بار گسترده سقف‌ها؛ نامعینی درجه ۶.',
    descEn: '2-story building frame under lateral story shear forces and gravity floor loads (6× indeterminate).',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 5, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 0, y: 3.5, support: 'free', fx_kN: 20, fy_kN: 0, mz_kNm: 0 },
      { id: 'N4', label: 'D', x: 5, y: 3.5, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N5', label: 'E', x: 0, y: 7.0, support: 'free', fx_kN: 30, fy_kN: 0, mz_kNm: 0 },
      { id: 'N6', label: 'F', x: 5, y: 7.0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AC', startId: 'N1', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 65, I_cm4: 8500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 280, fy_MPa: 240 },
      { id: 'M2', label: 'BD', startId: 'N2', endId: 'N4', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 65, I_cm4: 8500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 280, fy_MPa: 240 },
      { id: 'M3', label: 'CD', startId: 'N3', endId: 'N4', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 6200, wGrav_kNm: 22, pGrav_kN: 0, pRatio: 0.5, h_mm: 260, fy_MPa: 240 },
      { id: 'M4', label: 'CE', startId: 'N3', endId: 'N5', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 55, I_cm4: 7000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 260, fy_MPa: 240 },
      { id: 'M5', label: 'DF', startId: 'N4', endId: 'N6', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 55, I_cm4: 7000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 260, fy_MPa: 240 },
      { id: 'M6', label: 'EF', startId: 'N5', endId: 'N6', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 45, I_cm4: 5400, wGrav_kNm: 14, pGrav_kN: 0, pRatio: 0.5, h_mm: 240, fy_MPa: 240 },
    ],
  },
];
