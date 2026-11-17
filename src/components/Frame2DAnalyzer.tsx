import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Download,
  Eraser,
  FilePlus2,
  Hand,
  Maximize2,
  MousePointerClick,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  Sigma,
  SlidersHorizontal,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { LangMode } from './ChapterSandbox';
import { RichMathText, TextbookMath } from './TextbookMath';
import {
  FRAME_2D_PRESETS,
  FrameMember,
  FrameModel,
  FrameNode,
  LoadDirection,
  SECTION_PROFILES,
  SupportType,
  solveFrame2D,
} from '../lib/frame2d_engine';

type DiagramOverlay = 'loads' | 'bmd' | 'sfd' | 'afd' | 'deformed' | 'stress';
type CanvasTool =
  | 'select'
  | 'pan'
  | 'add_node'
  | 'add_frame'
  | 'add_truss'
  | 'hinge_release'
  | 'delete_item'
  | 'sup_pin'
  | 'sup_roller_y'
  | 'sup_roller_x'
  | 'sup_fixed'
  | 'sup_free'
  | 'load_fy'
  | 'load_fx'
  | 'load_mz'
  | 'load_w'
  | 'load_p'
  | 'load_m0';

type MenuKey = 'member' | 'support' | 'load' | 'diagram' | null;
type InspectorTab = 'editor' | 'member_diag' | 'nodes_table' | 'members_table' | 'equations';

interface CameraState {
  cx: number;
  cy: number;
  pxPerM: number;
}

type DragInfo =
  | {
      kind: 'pan';
      startClientX: number;
      startClientY: number;
      origCx: number;
      origCy: number;
      moved: boolean;
    }
  | {
      kind: 'node';
      nodeId: string;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      moved: boolean;
    }
  | {
      kind: 'member';
      memberId: string;
      startId: string;
      endId: string;
      startClientX: number;
      startClientY: number;
      origStartX: number;
      origStartY: number;
      origEndX: number;
      origEndY: number;
      moved: boolean;
    }
  | {
      kind: 'draw_member';
      memberKind: 'frame' | 'truss';
      startNodeId: string;
      startClientX: number;
      startClientY: number;
      moved: boolean;
    }
  | { kind: 'move_p'; memberId: string; moved: boolean }
  | { kind: 'scale_p'; memberId: string; moved: boolean }
  | { kind: 'move_m0'; memberId: string; moved: boolean }
  | { kind: 'scale_m0'; memberId: string; startClientY: number; origM0: number; moved: boolean }
  | { kind: 'scale_w1' | 'scale_w2' | 'scale_w_both'; memberId: string; moved: boolean }
  | {
      kind: 'scale_node_fy' | 'scale_node_fx' | 'scale_node_mz';
      nodeId: string;
      startClientY: number;
      origVal: number;
      moved: boolean;
    };

interface Frame2DAnalyzerProps {
  langMode: LangMode;
  compact?: boolean;
}

const SVG_W = 680;
const SVG_H = 420;
const PAD_X = 78;
const PAD_Y = 72;

// Crisp CAD Toolbar Icons (inspired by SW Frame 2D)
const CadSvgIcon: React.FC<{
  kind:
    | 'node'
    | 'member'
    | 'hinge'
    | 'fixed'
    | 'pin'
    | 'roller'
    | 'point_load'
    | 'udl'
    | 'moment'
    | 'diagram'
    | 'section';
}> = ({ kind }) => {
  switch (kind) {
    case 'node':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="9" cy="11" r="4.5" fill="currentColor" stroke="none" />
          <path d="M14.5 3.5v4M12.5 5.5h4" strokeLinecap="round" />
        </svg>
      );
    case 'member':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2">
          <line x1="4" y1="16" x2="16" y2="4" strokeLinecap="round" />
        </svg>
      );
    case 'hinge':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
          <line x1="3.5" y1="16.5" x2="16.5" y2="3.5" strokeLinecap="round" />
          <circle cx="10" cy="10" r="3" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );
    case 'section':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M5 4h10M10 4v12M5 16h10" strokeLinecap="round" />
        </svg>
      );
    case 'fixed':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M10 4v9M4 13h12" strokeLinecap="round" />
          <path d="M5.5 13l-1.5 3.5M8.5 13l-1.5 3.5M11.5 13l-1.5 3.5M14.5 13l-1.5 3.5" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'pin':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7">
          <polygon points="10,4 4.5,13.5 15.5,13.5" strokeLinejoin="round" />
          <line x1="3.5" y1="15.5" x2="16.5" y2="15.5" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'roller':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="10" cy="8.5" r="4" />
          <line x1="4" y1="15" x2="16" y2="15" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'point_load':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9">
          <path d="M15 5L5.5 14.5M5.5 9.5v5h5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'udl':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M3.5 6l13 3v5.5h-13z" />
          <path d="M6.5 7v5M10 8v4M13.5 9v3" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'moment':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M14.5 7.5A5.5 5.5 0 1 0 15 12" strokeLinecap="round" />
          <path d="M12.5 7.5h2.5V5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'diagram':
      return (
        <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M3 10h14M3 10c2.5-6 5.5-6 7 0s4.5 6 7 0" strokeLinecap="round" />
        </svg>
      );
  }
};

// High-Contrast Pill Label for SVG Load & Diagram Numbers (never smears or collides)
const SvgBadge: React.FC<{
  x: number;
  y: number;
  text: string;
  textClass: string;
  boxClass?: string;
  anchor?: 'middle' | 'start' | 'end';
}> = ({
  x,
  y,
  text,
  textClass,
  boxClass = 'fill-white/95 dark:fill-[#0B1418]/95 stroke-slate-300 dark:stroke-slate-700',
  anchor = 'middle',
}) => {
  const w = Math.max(30, text.length * 6.9 + 14);
  const h = 19;
  const rx = anchor === 'middle' ? x - w / 2 : anchor === 'start' ? x - 4 : x - w + 4;
  const tx = anchor === 'middle' ? x : anchor === 'start' ? x + 3 : x - 3;
  return (
    <g className="pointer-events-none">
      <rect x={rx} y={y - h / 2} width={w} height={h} rx={4.5} className={boxClass} strokeWidth="1.1" />
      <text
        x={tx}
        y={y + 3.8}
        textAnchor={anchor}
        stroke="none"
        className={`font-mono-tabular text-[11px] font-bold ${textClass}`}
      >
        {text}
      </text>
    </g>
  );
};

function cloneModel(m: FrameModel): FrameModel {
  return {
    ...m,
    nodes: m.nodes.map((n) => ({ ...n })),
    members: m.members.map((mem) => ({ ...mem })),
  };
}

function computeFitCamera(nodes: FrameNode[]): CameraState {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  nodes.forEach((n) => {
    minX = Math.min(minX, n.x);
    maxX = Math.max(maxX, n.x);
    minY = Math.min(minY, n.y);
    maxY = Math.max(maxY, n.y);
  });
  if (!Number.isFinite(minX)) {
    minX = 0;
    maxX = 6;
    minY = 0;
    maxY = 4;
  }
  const spanX = Math.max(3, maxX - minX);
  const spanY = Math.max(2.6, maxY - minY);
  const availW = SVG_W - 2 * PAD_X;
  const availH = SVG_H - 2 * PAD_Y;
  const rawPx = Math.min(availW / (spanX * 1.32), availH / (spanY * 1.48));
  const pxPerM = Math.max(12, Math.min(160, rawPx));
  return {
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    pxPerM,
  };
}

function loadDirUnitScreen(dir: LoadDirection | undefined, dxPx: number, dyPx: number): [number, number] {
  const len = Math.hypot(dxPx, dyPx) || 1;
  const ux = dxPx / len;
  const uy = dyPx / len;
  if (dir === 'global_x') return [1, 0];
  if (dir === 'local_n') return [-uy, ux];
  return [0, 1];
}

const BLANK_STARTER_MODEL: FrameModel = {
  id: 'custom_blank',
  titleFa: 'مدل سفارشی جدید',
  titleEn: 'Custom Blank Model',
  descFa:
    'سازه پایه آماده ویرایش؛ گره‌ها، اعضا و بارها را مستقیماً با ماوس بکشید، با اسکرول زوم کنید و از نوار ابزار بالا گره، عضو، تکیه‌گاه و بار اضافه نمایید.',
  descEn:
    'Starter span ready for CAD editing: drag nodes, whole members, and loads directly with the mouse, or use the CAD icon ribbon above.',
  nodes: [
    { id: 'N1', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    { id: 'N2', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
  ],
  members: [
    {
      id: 'M1',
      label: 'AB',
      startId: 'N1',
      endId: 'N2',
      kind: 'frame',
      releaseStart: false,
      releaseEnd: false,
      E_GPa: 200,
      A_cm2: 39.1,
      I_cm4: 3890,
      wGrav_kNm: 12,
      wEnd_kNm: 12,
      wDir: 'gravity',
      pGrav_kN: 20,
      pRatio: 0.5,
      m0_kNm: 0,
      mRatio: 0.5,
      h_mm: 240,
      fy_MPa: 240,
    },
  ],
};

export const Frame2DAnalyzer: React.FC<Frame2DAnalyzerProps> = ({
  langMode,
  compact = false,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';

  const [presetId, setPresetId] = useState<string>(FRAME_2D_PRESETS[0].id);
  const [history, setHistory] = useState<FrameModel[]>(() => [cloneModel(FRAME_2D_PRESETS[0])]);
  const [histIdx, setHistIdx] = useState<number>(0);

  const model = history[histIdx] || history[0];

  const [camera, setCamera] = useState<CameraState>(() => computeFitCamera(FRAME_2D_PRESETS[0].nodes));
  const [snapStep, setSnapStep] = useState<number>(0.5);
  const [overlay, setOverlay] = useState<DiagramOverlay>('bmd');
  const [tool, setTool] = useState<CanvasTool>('select');
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const [brushVal, setBrushVal] = useState<number>(20);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('editor');
  const [selectedNodeId, setSelectedNodeId] = useState<string>(FRAME_2D_PRESETS[0].nodes[1]?.id || 'N1');
  const [selectedMemberId, setSelectedMemberId] = useState<string>(FRAME_2D_PRESETS[0].members[1]?.id || 'M1');
  const [pendingStartNodeId, setPendingStartNodeId] = useState<string | null>(null);
  const [deformScale, setDeformScale] = useState<number>(45);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [animPhase, setAnimPhase] = useState<number>(1);
  const [hoverInfo, setHoverInfo] = useState<{ wx: number; wy: number; snapNodeId: string | null } | null>(null);
  const [activeDragKind, setActiveDragKind] = useState<DragInfo['kind'] | null>(null);
  const [probeRatio, setProbeRatio] = useState<number>(0.5);

  const svgRef = useRef<SVGSVGElement>(null);
  const ribbonRef = useRef<HTMLDivElement>(null);
  const dragInfoRef = useRef<DragInfo | null>(null);
  const suppressClickRef = useRef<boolean>(false);

  const commitModel = (updater: (prev: FrameModel) => FrameModel) => {
    setHistory((prevHist) => {
      const idx = liveRef.current.histIdx;
      const curr = prevHist[idx] || prevHist[0];
      const next = updater(cloneModel(curr));
      const trimmed = prevHist.slice(0, idx + 1);
      const updated = [...trimmed, next].slice(-35);
      const nextIdx = updated.length - 1;
      liveRef.current.histIdx = nextIdx;
      liveRef.current.model = next;
      setHistIdx(nextIdx);
      return updated;
    });
  };

  const replaceCurrentHistoryModel = (updater: (prev: FrameModel) => FrameModel) => {
    setHistory((prevHist) => {
      const idx = liveRef.current.histIdx;
      return prevHist.map((h, i) => (i === idx ? updater(cloneModel(h)) : h));
    });
  };

  const liveRef = useRef({
    model,
    histIdx,
    camera,
    snapStep,
    tool,
    selectedNodeId,
    selectedMemberId,
    pendingStartNodeId,
    canUndo: false,
    canRedo: false,
  });

  liveRef.current = {
    model,
    histIdx,
    camera,
    snapStep,
    tool,
    selectedNodeId,
    selectedMemberId,
    pendingStartNodeId,
    canUndo: histIdx > 0,
    canRedo: histIdx < history.length - 1,
  };

  const canUndo = histIdx > 0;
  const canRedo = histIdx < history.length - 1;

  // Close CAD ribbon dropdowns on outside click
  useEffect(() => {
    const onDocDown = (e: MouseEvent) => {
      if (ribbonRef.current && !ribbonRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, []);

  // Animation loop for Deformed shape
  useEffect(() => {
    if (!isAnimating || overlay !== 'deformed') {
      setAnimPhase(1);
      return;
    }
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setIsAnimating(false);
      setAnimPhase(1);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const s = 0.5 + 0.5 * Math.sin(((now - t0) / 1000) * 3.1);
      setAnimPhase(s);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isAnimating, overlay]);

  const bounds = useMemo(() => {
    const { cx, cy, pxPerM } = camera;
    return {
      cx,
      cy,
      pxPerM,
      toPxX: (wx: number) => SVG_W / 2 + (wx - cx) * pxPerM,
      toPxY: (wy: number) => SVG_H / 2 - (wy - cy) * pxPerM,
      toWorldX: (px: number) => cx + (px - SVG_W / 2) / pxPerM,
      toWorldY: (py: number) => cy - (py - SVG_H / 2) / pxPerM,
    };
  }, [camera]);

  const snapVal = (v: number, step: number) => Math.round(v / step) * step;

  const clientToSvgAndSnap = (clientX: number, clientY: number) => {
    const svgEl = svgRef.current;
    const cam = liveRef.current.camera;
    const step = liveRef.current.snapStep;
    const curModel = liveRef.current.model;
    if (!svgEl) return { px: 0, py: 0, wx: 0, wy: 0, snapNodeId: null as string | null };
    const rect = svgEl.getBoundingClientRect();
    const px = ((clientX - rect.left) / Math.max(1, rect.width)) * SVG_W;
    const py = ((clientY - rect.top) / Math.max(1, rect.height)) * SVG_H;
    const rawWx = cam.cx + (px - SVG_W / 2) / cam.pxPerM;
    const rawWy = cam.cy - (py - SVG_H / 2) / cam.pxPerM;

    let snapNodeId: string | null = null;
    let bestDist = 15;
    for (const n of curModel.nodes) {
      const nx = SVG_W / 2 + (n.x - cam.cx) * cam.pxPerM;
      const ny = SVG_H / 2 - (n.y - cam.cy) * cam.pxPerM;
      const d = Math.hypot(px - nx, py - ny);
      if (d < bestDist) {
        bestDist = d;
        snapNodeId = n.id;
      }
    }

    const snappedNode = snapNodeId ? curModel.nodes.find((n) => n.id === snapNodeId) : undefined;
    const wx = snappedNode ? snappedNode.x : snapVal(rawWx, step);
    const wy = snappedNode ? snappedNode.y : snapVal(rawWy, step);
    return { px, py, wx, wy, snapNodeId };
  };

  const applyModelUpdate = (movedFlag: boolean, updater: (prev: FrameModel) => FrameModel) => {
    if (!movedFlag) {
      commitModel(updater);
    } else {
      replaceCurrentHistoryModel(updater);
    }
  };

  const getOrCreateNodeAt = (
    curNodes: FrameNode[],
    wx: number,
    wy: number,
    preferredId: string | null
  ): { node: FrameNode; added: FrameNode | null } => {
    if (preferredId) {
      const ex = curNodes.find((n) => n.id === preferredId);
      if (ex) return { node: ex, added: null };
    }
    const nearExisting = curNodes.find((n) => Math.hypot(n.x - wx, n.y - wy) < 0.08);
    if (nearExisting) return { node: nearExisting, added: null };

    const nextIdx = curNodes.length + 1;
    const newId = `N${Date.now().toString().slice(-4)}_${nextIdx}`;
    const letter = String.fromCharCode(64 + ((nextIdx - 1) % 26) + 1);
    const created: FrameNode = {
      id: newId,
      label: `${letter}${nextIdx > 26 ? nextIdx : ''}`,
      x: wx,
      y: wy,
      support: 'free',
      fx_kN: 0,
      fy_kN: 0,
      mz_kNm: 0,
    };
    return { node: created, added: created };
  };

  const addMemberBetween = (startId: string, endId: string, memberKind: 'frame' | 'truss', extraNode?: FrameNode) => {
    if (startId === endId) return;
    commitModel((prev) => {
      const nodes = extraNode ? [...prev.nodes, extraNode] : prev.nodes;
      const n1 = nodes.find((n) => n.id === startId);
      const n2 = nodes.find((n) => n.id === endId);
      if (!n1 || !n2 || Math.hypot(n2.x - n1.x, n2.y - n1.y) < 0.1) return prev;
      const isTruss = memberKind === 'truss';
      const newId = `M${Date.now().toString().slice(-4)}_${prev.members.length + 1}`;
      const newMem: FrameMember = {
        id: newId,
        label: `${n1.label}${n2.label}`,
        startId: n1.id,
        endId: n2.id,
        kind: memberKind,
        releaseStart: isTruss,
        releaseEnd: isTruss,
        E_GPa: 200,
        A_cm2: isTruss ? 25 : 39.1,
        I_cm4: isTruss ? 400 : 3890,
        wGrav_kNm: 0,
        wEnd_kNm: 0,
        wDir: 'gravity',
        pGrav_kN: 0,
        pRatio: 0.5,
        m0_kNm: 0,
        mRatio: 0.5,
        h_mm: isTruss ? 150 : 240,
        fy_MPa: 240,
      };
      setSelectedMemberId(newId);
      return { ...prev, nodes, members: [...prev.members, newMem] };
    });
  };

  // Global Mouse Drag, Wheel-to-Cursor Zoom, and Keyboard Shortcuts
  useEffect(() => {
    const svgEl = svgRef.current;

    const handleWheel = (e: WheelEvent) => {
      if (!svgEl) return;
      e.preventDefault();
      const rect = svgEl.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * SVG_W;
      const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * SVG_H;
      const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
      setCamera((prev) => {
        const nextPx = Math.max(12, Math.min(220, prev.pxPerM * factor));
        const wx = prev.cx + (px - SVG_W / 2) / prev.pxPerM;
        const wy = prev.cy - (py - SVG_H / 2) / prev.pxPerM;
        return {
          cx: wx - (px - SVG_W / 2) / nextPx,
          cy: wy + (py - SVG_H / 2) / nextPx,
          pxPerM: nextPx,
        };
      });
    };

    if (svgEl) {
      svgEl.addEventListener('wheel', handleWheel, { passive: false });
    }

    const handleWinMouseMove = (e: MouseEvent) => {
      const drag = dragInfoRef.current;
      if (!drag || !svgEl) return;

      const rect = svgEl.getBoundingClientRect();
      const cam = liveRef.current.camera;
      const step = liveRef.current.snapStep;
      const curModel = liveRef.current.model;

      if (drag.kind === 'pan') {
        const dxClient = e.clientX - drag.startClientX;
        const dyClient = e.clientY - drag.startClientY;
        if (Math.hypot(dxClient, dyClient) > 3) {
          drag.moved = true;
          suppressClickRef.current = true;
        }
        const dxSvg = (dxClient / Math.max(1, rect.width)) * SVG_W;
        const dySvg = (dyClient / Math.max(1, rect.height)) * SVG_H;
        setCamera({
          cx: drag.origCx - dxSvg / cam.pxPerM,
          cy: drag.origCy + dySvg / cam.pxPerM,
          pxPerM: cam.pxPerM,
        });
        return;
      }

      if (drag.kind === 'draw_member') {
        const { wx, wy, snapNodeId } = clientToSvgAndSnap(e.clientX, e.clientY);
        setHoverInfo({ wx, wy, snapNodeId });
        if (Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY) > 10) {
          drag.moved = true;
        }
        return;
      }

      const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * SVG_W;
      const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * SVG_H;

      if (drag.kind === 'node') {
        const dxWorld = ((e.clientX - drag.startClientX) / Math.max(1, rect.width)) * (SVG_W / cam.pxPerM);
        const dyWorld = -((e.clientY - drag.startClientY) / Math.max(1, rect.height)) * (SVG_H / cam.pxPerM);
        const nx = snapVal(drag.origX + dxWorld, step);
        const ny = snapVal(drag.origY + dyWorld, step);
        const curNode = curModel.nodes.find((n) => n.id === drag.nodeId);
        if (!curNode || (curNode.x === nx && curNode.y === ny)) return;

        const connectedBad = curModel.members.some((m) => {
          const otherId = m.startId === drag.nodeId ? m.endId : m.endId === drag.nodeId ? m.startId : null;
          if (!otherId) return false;
          const other = curModel.nodes.find((n) => n.id === otherId);
          return other ? Math.hypot(other.x - nx, other.y - ny) < 0.2 : false;
        });
        if (connectedBad) return;

        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          nodes: prev.nodes.map((n) => (n.id === drag.nodeId ? { ...n, x: nx, y: ny } : n)),
        }));
        return;
      }

      if (drag.kind === 'member') {
        const dxWorld = snapVal(((e.clientX - drag.startClientX) / Math.max(1, rect.width)) * (SVG_W / cam.pxPerM), step);
        const dyWorld = snapVal(-((e.clientY - drag.startClientY) / Math.max(1, rect.height)) * (SVG_H / cam.pxPerM), step);
        const nStart = curModel.nodes.find((n) => n.id === drag.startId);
        const nEnd = curModel.nodes.find((n) => n.id === drag.endId);
        const targetStartX = drag.origStartX + dxWorld;
        const targetStartY = drag.origStartY + dyWorld;
        const targetEndX = drag.origEndX + dxWorld;
        const targetEndY = drag.origEndY + dyWorld;
        if (
          !nStart ||
          !nEnd ||
          (nStart.x === targetStartX && nStart.y === targetStartY && nEnd.x === targetEndX && nEnd.y === targetEndY)
        ) {
          return;
        }
        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          nodes: prev.nodes.map((n) => {
            if (n.id === drag.startId) return { ...n, x: targetStartX, y: targetStartY };
            if (n.id === drag.endId) return { ...n, x: targetEndX, y: targetEndY };
            return n;
          }),
        }));
        return;
      }

      if (drag.kind === 'move_p' || drag.kind === 'move_m0') {
        const mem = curModel.members.find((m) => m.id === drag.memberId);
        const n1 = mem ? curModel.nodes.find((n) => n.id === mem.startId) : undefined;
        const n2 = mem ? curModel.nodes.find((n) => n.id === mem.endId) : undefined;
        if (!mem || !n1 || !n2) return;
        const x1 = SVG_W / 2 + (n1.x - cam.cx) * cam.pxPerM;
        const y1 = SVG_H / 2 - (n1.y - cam.cy) * cam.pxPerM;
        const x2 = SVG_W / 2 + (n2.x - cam.cx) * cam.pxPerM;
        const y2 = SVG_H / 2 - (n2.y - cam.cy) * cam.pxPerM;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len2 = dx * dx + dy * dy;
        if (len2 < 1) return;
        const rawT = ((px - x1) * dx + (py - y1) * dy) / len2;
        const ratio = Math.round(Math.min(0.95, Math.max(0.05, rawT)) * 20) / 20;

        if (drag.kind === 'move_p' && mem.pRatio !== ratio) {
          const wasMoved = drag.moved;
          drag.moved = true;
          suppressClickRef.current = true;
          applyModelUpdate(wasMoved, (prev) => ({
            ...prev,
            members: prev.members.map((m) => (m.id === drag.memberId ? { ...m, pRatio: ratio } : m)),
          }));
        } else if (drag.kind === 'move_m0' && (mem.mRatio ?? 0.5) !== ratio) {
          const wasMoved = drag.moved;
          drag.moved = true;
          suppressClickRef.current = true;
          applyModelUpdate(wasMoved, (prev) => ({
            ...prev,
            members: prev.members.map((m) => (m.id === drag.memberId ? { ...m, mRatio: ratio } : m)),
          }));
        }
        return;
      }

      if (drag.kind === 'scale_p') {
        const mem = curModel.members.find((m) => m.id === drag.memberId);
        const n1 = mem ? curModel.nodes.find((n) => n.id === mem.startId) : undefined;
        const n2 = mem ? curModel.nodes.find((n) => n.id === mem.endId) : undefined;
        if (!mem || !n1 || !n2) return;
        const x1 = SVG_W / 2 + (n1.x - cam.cx) * cam.pxPerM;
        const y1 = SVG_H / 2 - (n1.y - cam.cy) * cam.pxPerM;
        const x2 = SVG_W / 2 + (n2.x - cam.cx) * cam.pxPerM;
        const y2 = SVG_H / 2 - (n2.y - cam.cy) * cam.pxPerM;
        const bx = x1 + (x2 - x1) * mem.pRatio;
        const by = y1 + (y2 - y1) * mem.pRatio;
        const [pDx, pDy] = loadDirUnitScreen(mem.pDir, x2 - x1, y2 - y1);
        const proj = (bx - px) * pDx + (by - py) * pDy;
        let nextP = Math.max(-250, Math.min(250, Math.round(proj * 0.85)));
        if (Math.abs(nextP) < 2) nextP = nextP >= 0 ? 2 : -2;
        if (nextP === mem.pGrav_kN) return;
        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          members: prev.members.map((m) => (m.id === drag.memberId ? { ...m, pGrav_kN: nextP } : m)),
        }));
        return;
      }

      if (drag.kind === 'scale_m0') {
        const mem = curModel.members.find((m) => m.id === drag.memberId);
        if (!mem) return;
        let nextM0 = Math.max(-300, Math.min(300, Math.round(drag.origM0 + (drag.startClientY - e.clientY) * 0.6)));
        if (Math.abs(nextM0) < 2) nextM0 = nextM0 >= 0 ? 2 : -2;
        if (nextM0 === (mem.m0_kNm ?? 0)) return;
        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          members: prev.members.map((m) => (m.id === drag.memberId ? { ...m, m0_kNm: nextM0 } : m)),
        }));
        return;
      }

      if (drag.kind === 'scale_w1' || drag.kind === 'scale_w2' || drag.kind === 'scale_w_both') {
        const mem = curModel.members.find((m) => m.id === drag.memberId);
        const n1 = mem ? curModel.nodes.find((n) => n.id === mem.startId) : undefined;
        const n2 = mem ? curModel.nodes.find((n) => n.id === mem.endId) : undefined;
        if (!mem || !n1 || !n2) return;
        const x1 = SVG_W / 2 + (n1.x - cam.cx) * cam.pxPerM;
        const y1 = SVG_H / 2 - (n1.y - cam.cy) * cam.pxPerM;
        const x2 = SVG_W / 2 + (n2.x - cam.cx) * cam.pxPerM;
        const y2 = SVG_H / 2 - (n2.y - cam.cy) * cam.pxPerM;
        const [wDx, wDy] = loadDirUnitScreen(mem.wDir, x2 - x1, y2 - y1);
        const bx = drag.kind === 'scale_w1' ? x1 : drag.kind === 'scale_w2' ? x2 : (x1 + x2) / 2;
        const by = drag.kind === 'scale_w1' ? y1 : drag.kind === 'scale_w2' ? y2 : (y1 + y2) / 2;
        const proj = (bx - px) * wDx + (by - py) * wDy;
        const curW2 = mem.wEnd_kNm ?? mem.wGrav_kNm;
        let clampedW = Math.max(-150, Math.min(150, Math.round(proj * 0.85)));
        if (
          (drag.kind === 'scale_w_both' && Math.abs(clampedW) < 2) ||
          (drag.kind === 'scale_w1' && Math.abs(curW2) < 1e-3 && Math.abs(clampedW) < 2) ||
          (drag.kind === 'scale_w2' && Math.abs(mem.wGrav_kNm) < 1e-3 && Math.abs(clampedW) < 2)
        ) {
          clampedW = clampedW >= 0 ? 2 : -2;
        }
        const nextW = clampedW;
        if (
          (drag.kind === 'scale_w1' && nextW === mem.wGrav_kNm) ||
          (drag.kind === 'scale_w2' && nextW === curW2) ||
          (drag.kind === 'scale_w_both' && nextW === mem.wGrav_kNm && nextW === curW2)
        ) {
          return;
        }
        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          members: prev.members.map((m) => {
            if (m.id !== drag.memberId) return m;
            if (drag.kind === 'scale_w1') return { ...m, wGrav_kNm: nextW, wEnd_kNm: m.wEnd_kNm ?? m.wGrav_kNm };
            if (drag.kind === 'scale_w2') return { ...m, wEnd_kNm: nextW };
            return { ...m, wGrav_kNm: nextW, wEnd_kNm: nextW };
          }),
        }));
        return;
      }

      if (drag.kind === 'scale_node_fy' || drag.kind === 'scale_node_fx' || drag.kind === 'scale_node_mz') {
        const node = curModel.nodes.find((n) => n.id === drag.nodeId);
        if (!node) return;
        const nodePxX = SVG_W / 2 + (node.x - cam.cx) * cam.pxPerM;
        const nodePxY = SVG_H / 2 - (node.y - cam.cy) * cam.pxPerM;
        let nextVal = 0;
        if (drag.kind === 'scale_node_fy') {
          nextVal = Math.max(-300, Math.min(300, -Math.round((nodePxY - py) * 0.9)));
        } else if (drag.kind === 'scale_node_fx') {
          nextVal = Math.max(-300, Math.min(300, Math.round((nodePxX - px) * 0.9)));
        } else {
          nextVal = Math.max(-300, Math.min(300, Math.round(drag.origVal + (drag.startClientY - e.clientY) * 0.6)));
        }
        if (Math.abs(nextVal) < 2) nextVal = nextVal >= 0 ? 2 : -2;
        const wasMoved = drag.moved;
        drag.moved = true;
        suppressClickRef.current = true;
        applyModelUpdate(wasMoved, (prev) => ({
          ...prev,
          nodes: prev.nodes.map((n) => {
            if (n.id !== drag.nodeId) return n;
            if (drag.kind === 'scale_node_fy') return { ...n, fy_kN: nextVal };
            if (drag.kind === 'scale_node_fx') return { ...n, fx_kN: nextVal };
            return { ...n, mz_kNm: nextVal };
          }),
        }));
      }
    };

    const handleWinMouseUp = (e: MouseEvent) => {
      const drag = dragInfoRef.current;
      if (!drag) return;

      if (drag.kind === 'draw_member' && drag.moved) {
        const { wx, wy, snapNodeId } = clientToSvgAndSnap(e.clientX, e.clientY);
        const curNodes = liveRef.current.model.nodes;
        const { node: endNode, added } = getOrCreateNodeAt(curNodes, wx, wy, snapNodeId);
        if (endNode.id !== drag.startNodeId) {
          addMemberBetween(drag.startNodeId, endNode.id, drag.memberKind, added || undefined);
          setPendingStartNodeId(null);
          suppressClickRef.current = true;
        }
      }

      dragInfoRef.current = null;
      setActiveDragKind(null);
      if (suppressClickRef.current) {
        setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'Escape') {
        setOpenMenu(null);
        setPendingStartNodeId(null);
        setTool('select');
        dragInfoRef.current = null;
        setActiveDragKind(null);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (liveRef.current.canUndo) {
          e.preventDefault();
          setHistIdx((i) => Math.max(0, i - 1));
        }
      } else if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        if (liveRef.current.canRedo) {
          e.preventDefault();
          setHistIdx((i) => i + 1);
        }
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        const curM = liveRef.current.model;
        if (liveRef.current.selectedMemberId && curM.members.length > 1) {
          e.preventDefault();
          const rem = curM.members.filter((m) => m.id !== liveRef.current.selectedMemberId);
          commitModel((prev) => ({ ...prev, members: rem }));
          setSelectedMemberId(rem[0]?.id || '');
        }
      }
    };

    window.addEventListener('mousemove', handleWinMouseMove);
    window.addEventListener('mouseup', handleWinMouseUp);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      if (svgEl) svgEl.removeEventListener('wheel', handleWheel);
      window.removeEventListener('mousemove', handleWinMouseMove);
      window.removeEventListener('mouseup', handleWinMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const solved = useMemo(() => solveFrame2D(model), [model]);

  const resetToModel = (target: FrameModel, nextPresetId: string) => {
    const cloned = cloneModel(target);
    setPresetId(nextPresetId);
    setHistory([cloned]);
    setHistIdx(0);
    setSelectedNodeId(cloned.nodes[1]?.id || cloned.nodes[0]?.id || '');
    setSelectedMemberId(cloned.members[0]?.id || '');
    setPendingStartNodeId(null);
    setTool('select');
    setOpenMenu(null);
    setCamera(computeFitCamera(cloned.nodes));
  };

  const handleSelectPreset = (id: string) => {
    const found = FRAME_2D_PRESETS.find((p) => p.id === id) || FRAME_2D_PRESETS[0];
    resetToModel(found, found.id);
  };

  const handleNewBlank = () => {
    resetToModel(BLANK_STARTER_MODEL, 'custom_blank');
  };

  const handleReset = () => {
    if (presetId === 'custom_blank') {
      resetToModel(BLANK_STARTER_MODEL, 'custom_blank');
    } else {
      handleSelectPreset(presetId);
    }
  };

  const fitCamera = useMemo(() => computeFitCamera(model.nodes), [model.nodes]);
  const zoomPct = Math.round((camera.pxPerM / Math.max(1, fitCamera.pxPerM)) * 100);

  const handleZoomBy = (factor: number) => {
    setCamera((prev) => ({
      ...prev,
      pxPerM: Math.max(12, Math.min(220, prev.pxPerM * factor)),
    }));
  };

  const handleFitView = () => {
    setCamera(computeFitCamera(model.nodes));
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `frame2d-${model.id}-${overlay}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const payload = { model, solved };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `frame2d-report-${model.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeNode = model.nodes.find((n) => n.id === selectedNodeId) || null;
  const activeMember = model.members.find((m) => m.id === selectedMemberId) || model.members[0] || null;
  const activeMemberResult =
    solved.ok && activeMember
      ? solved.memberResults.find((mr) => mr.memberId === activeMember.id) || null
      : null;

  const probeStation = useMemo(() => {
    if (!activeMemberResult || activeMemberResult.stations.length === 0) return null;
    const targetS = probeRatio * activeMemberResult.length_m;
    let best = activeMemberResult.stations[0];
    let bestDist = Infinity;
    for (const st of activeMemberResult.stations) {
      const d = Math.abs(st.s - targetS);
      if (d < bestDist) {
        bestDist = d;
        best = st;
      }
    }
    return best;
  }, [activeMemberResult, probeRatio]);

  const updateNode = (id: string, patch: Partial<FrameNode>) => {
    commitModel((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === id ? { ...n, ...patch } : n)),
    }));
  };

  const updateMember = (id: string, patch: Partial<FrameMember>) => {
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const deleteNode = (id: string) => {
    if (model.nodes.length <= 2) return;
    const remNodes = model.nodes.filter((n) => n.id !== id);
    const remMembers = model.members.filter((m) => m.startId !== id && m.endId !== id);
    commitModel((prev) => ({ ...prev, nodes: remNodes, members: remMembers }));
    setSelectedNodeId(remNodes[0]?.id || '');
    if (!remMembers.some((m) => m.id === selectedMemberId)) {
      setSelectedMemberId(remMembers[0]?.id || '');
    }
  };

  const deleteMember = (id: string) => {
    if (model.members.length <= 1) return;
    const rem = model.members.filter((m) => m.id !== id);
    commitModel((prev) => ({ ...prev, members: rem }));
    setSelectedMemberId(rem[0]?.id || '');
  };

  const handleSvgMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    setOpenMenu(null);
    if (e.button === 1 || tool === 'pan' || (tool === 'select' && e.target === e.currentTarget)) {
      e.preventDefault();
      dragInfoRef.current = {
        kind: 'pan',
        startClientX: e.clientX,
        startClientY: e.clientY,
        origCx: camera.cx,
        origCy: camera.cy,
        moved: false,
      };
      setActiveDragKind('pan');
      return;
    }

    if ((tool === 'add_frame' || tool === 'add_truss') && e.button === 0) {
      e.preventDefault();
      const { wx, wy, snapNodeId } = clientToSvgAndSnap(e.clientX, e.clientY);
      if (!pendingStartNodeId) {
        let startId = snapNodeId;
        if (!startId) {
          const { node, added } = getOrCreateNodeAt(model.nodes, wx, wy, null);
          startId = node.id;
          if (added) {
            commitModel((prev) => ({ ...prev, nodes: [...prev.nodes, added] }));
          }
        }
        setPendingStartNodeId(startId);
        setSelectedNodeId(startId);
        dragInfoRef.current = {
          kind: 'draw_member',
          memberKind: tool === 'add_truss' ? 'truss' : 'frame',
          startNodeId: startId,
          startClientX: e.clientX,
          startClientY: e.clientY,
          moved: false,
        };
        setActiveDragKind('draw_member');
      } else {
        const { node: endNode, added } = getOrCreateNodeAt(model.nodes, wx, wy, snapNodeId);
        if (endNode.id !== pendingStartNodeId) {
          addMemberBetween(pendingStartNodeId, endNode.id, tool === 'add_truss' ? 'truss' : 'frame', added || undefined);
        }
        setPendingStartNodeId(null);
      }
    }
  };

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (dragInfoRef.current) return;
    const { wx, wy, snapNodeId } = clientToSvgAndSnap(e.clientX, e.clientY);
    setHoverInfo({ wx, wy, snapNodeId });
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (suppressClickRef.current) return;
    if (tool !== 'add_node') return;
    const { wx, wy, snapNodeId } = clientToSvgAndSnap(e.clientX, e.clientY);
    if (snapNodeId) {
      setSelectedNodeId(snapNodeId);
      return;
    }
    const { node, added } = getOrCreateNodeAt(model.nodes, wx, wy, null);
    if (added) {
      commitModel((prev) => ({ ...prev, nodes: [...prev.nodes, added] }));
    }
    setSelectedNodeId(node.id);
    setInspectorTab('editor');
  };

  const handleNodeMouseDown = (e: React.MouseEvent, node: FrameNode) => {
    if (e.button === 1) return;
    setOpenMenu(null);
    if (tool === 'select') {
      e.stopPropagation();
      setSelectedNodeId(node.id);
      dragInfoRef.current = {
        kind: 'node',
        nodeId: node.id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origX: node.x,
        origY: node.y,
        moved: false,
      };
      setActiveDragKind('node');
    } else if (tool === 'add_frame' || tool === 'add_truss') {
      e.stopPropagation();
      if (!pendingStartNodeId) {
        setPendingStartNodeId(node.id);
        setSelectedNodeId(node.id);
        dragInfoRef.current = {
          kind: 'draw_member',
          memberKind: tool === 'add_truss' ? 'truss' : 'frame',
          startNodeId: node.id,
          startClientX: e.clientX,
          startClientY: e.clientY,
          moved: false,
        };
        setActiveDragKind('draw_member');
      } else if (pendingStartNodeId !== node.id) {
        addMemberBetween(pendingStartNodeId, node.id, tool === 'add_truss' ? 'truss' : 'frame');
        setPendingStartNodeId(null);
      } else {
        setPendingStartNodeId(null);
      }
    }
  };

  const handleNodeDoubleClick = (e: React.MouseEvent, node: FrameNode) => {
    if (tool !== 'select') return;
    e.stopPropagation();
    const order: SupportType[] = ['free', 'pin', 'roller_y', 'fixed', 'roller_x'];
    const nextSup = order[(order.indexOf(node.support) + 1) % order.length];
    updateNode(node.id, { support: nextSup });
    setSelectedNodeId(node.id);
  };

  const handleNodeClick = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    if (suppressClickRef.current) return;

    const supportToolMap: Partial<Record<CanvasTool, SupportType>> = {
      sup_pin: 'pin',
      sup_roller_y: 'roller_y',
      sup_roller_x: 'roller_x',
      sup_fixed: 'fixed',
      sup_free: 'free',
    };
    const sup = supportToolMap[tool];
    if (sup) {
      updateNode(nodeId, { support: sup });
      setSelectedNodeId(nodeId);
      return;
    }

    if (tool === 'load_fy') {
      updateNode(nodeId, { fy_kN: e.shiftKey ? 0 : -Math.abs(brushVal) });
      setSelectedNodeId(nodeId);
      return;
    }
    if (tool === 'load_fx') {
      updateNode(nodeId, { fx_kN: e.shiftKey ? 0 : brushVal });
      setSelectedNodeId(nodeId);
      return;
    }
    if (tool === 'load_mz') {
      updateNode(nodeId, { mz_kNm: e.shiftKey ? 0 : brushVal });
      setSelectedNodeId(nodeId);
      return;
    }
    if (tool === 'delete_item') {
      deleteNode(nodeId);
      return;
    }

    setSelectedNodeId(nodeId);
  };

  const handleMemberMouseDown = (e: React.MouseEvent, m: FrameMember) => {
    if (e.button === 1) return;
    setOpenMenu(null);
    if (tool === 'select') {
      e.stopPropagation();
      setSelectedMemberId(m.id);
      const n1 = model.nodes.find((n) => n.id === m.startId);
      const n2 = model.nodes.find((n) => n.id === m.endId);
      if (n1 && n2) {
        dragInfoRef.current = {
          kind: 'member',
          memberId: m.id,
          startId: n1.id,
          endId: n2.id,
          startClientX: e.clientX,
          startClientY: e.clientY,
          origStartX: n1.x,
          origStartY: n1.y,
          origEndX: n2.x,
          origEndY: n2.y,
          moved: false,
        };
        setActiveDragKind('member');
      }
    }
  };

  const handleMemberClick = (e: React.MouseEvent, m: FrameMember) => {
    e.stopPropagation();
    if (suppressClickRef.current) return;

    const n1 = model.nodes.find((n) => n.id === m.startId);
    const n2 = model.nodes.find((n) => n.id === m.endId);
    let clickRatio = 0.5;
    if (n1 && n2) {
      const { px, py } = clientToSvgAndSnap(e.clientX, e.clientY);
      const x1 = bounds.toPxX(n1.x);
      const y1 = bounds.toPxY(n1.y);
      const x2 = bounds.toPxX(n2.x);
      const y2 = bounds.toPxY(n2.y);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len2 = dx * dx + dy * dy;
      if (len2 > 1) {
        const raw = ((px - x1) * dx + (py - y1) * dy) / len2;
        clickRatio = Math.round(Math.min(0.95, Math.max(0.05, raw)) * 20) / 20;
      }
    }

    if (tool === 'delete_item') {
      deleteMember(m.id);
      return;
    }
    if (tool === 'hinge_release') {
      if (m.kind === 'truss') return;
      if (clickRatio < 0.5) {
        updateMember(m.id, { releaseStart: !m.releaseStart });
      } else {
        updateMember(m.id, { releaseEnd: !m.releaseEnd });
      }
      setSelectedMemberId(m.id);
      return;
    }
    if (tool === 'load_w') {
      updateMember(m.id, { wGrav_kNm: e.shiftKey ? 0 : brushVal, wEnd_kNm: e.shiftKey ? 0 : brushVal });
      setSelectedMemberId(m.id);
      return;
    }
    if (tool === 'load_p') {
      updateMember(m.id, { pGrav_kN: e.shiftKey ? 0 : brushVal, pRatio: clickRatio });
      setSelectedMemberId(m.id);
      return;
    }
    if (tool === 'load_m0') {
      updateMember(m.id, { m0_kNm: e.shiftKey ? 0 : brushVal, mRatio: clickRatio });
      setSelectedMemberId(m.id);
      return;
    }

    setSelectedMemberId(m.id);
  };

  const DIAG_MAX_PX = 44 * Math.min(1.45, Math.max(0.75, zoomPct / 100));
  const maxValForOverlay =
    overlay === 'bmd'
      ? Math.max(1e-3, solved.maxAbsM_kNm)
      : overlay === 'sfd'
      ? Math.max(1e-3, solved.maxAbsV_kN)
      : Math.max(1e-3, solved.maxAbsN_kN);

  const deformPxFactor =
    solved.ok && solved.maxDisp_mm > 1e-6
      ? (deformScale / 100) * (54 / solved.maxDisp_mm) * (zoomPct / 100) * (overlay === 'deformed' ? animPhase : 1)
      : 0;

  // Dynamic numbered axis grid based on camera scale
  const gridLines = useMemo(() => {
    const step = camera.pxPerM >= 42 ? 1 : camera.pxPerM >= 18 ? 2 : 5;
    const minWorldX = bounds.toWorldX(0);
    const maxWorldX = bounds.toWorldX(SVG_W);
    const minWorldY = bounds.toWorldY(SVG_H);
    const maxWorldY = bounds.toWorldY(0);
    const gx0 = Math.floor(minWorldX / step) * step;
    const gx1 = Math.ceil(maxWorldX / step) * step;
    const gy0 = Math.floor(minWorldY / step) * step;
    const gy1 = Math.ceil(maxWorldY / step) * step;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let x = gx0; x <= gx1; x += step) xs.push(x);
    for (let y = gy0; y <= gy1; y += step) ys.push(y);
    return { xs, ys };
  }, [bounds, camera.pxPerM]);

  const activePresetMeta =
    presetId === 'custom_blank'
      ? BLANK_STARTER_MODEL
      : FRAME_2D_PRESETS.find((p) => p.id === presetId);

  const selectCadTool = (id: CanvasTool) => {
    setTool(id);
    setPendingStartNodeId(null);
    setOpenMenu(null);
  };

  const isMemberMenuActive = tool === 'add_frame' || tool === 'add_truss' || tool === 'hinge_release';
  const isSupportMenuActive =
    tool === 'sup_fixed' || tool === 'sup_pin' || tool === 'sup_roller_y' || tool === 'sup_roller_x' || tool === 'sup_free';
  const isLoadMenuActive =
    tool === 'load_fy' || tool === 'load_fx' || tool === 'load_mz' || tool === 'load_w' || tool === 'load_p' || tool === 'load_m0';

  const toolHint = useMemo(() => {
    switch (tool) {
      case 'select':
        return uiLang === 'fa'
          ? 'انتخاب و جابجایی: گره‌ها، اعضا یا برچسب بارها (w / P / M₀) را بکشید؛ اسکرول = زوم.'
          : 'Select / Drag: move nodes, whole members, or P/M₀/w handles · Drag empty grid to pan · Scroll to zoom.';
      case 'pan':
        return uiLang === 'fa'
          ? 'جابجایی بوم: صفحه را با ماوس بکشید؛ اسکرول = زوم دقیق روی نشانگر.'
          : 'Pan View: drag anywhere on the canvas · Scroll zooms toward cursor.';
      case 'add_node':
        return uiLang === 'fa'
          ? 'افزودن گره: روی تقاطع شبکه کلیک کنید.'
          : 'Add Node: click anywhere on the grid.';
      case 'add_frame':
      case 'add_truss':
        return pendingStartNodeId
          ? uiLang === 'fa'
            ? 'نقطه یا گره دوم را انتخاب کنید تا عضو متصل شود (Esc = لغو).'
            : 'Click or release on end grid point / node to finish member.'
          : uiLang === 'fa'
          ? 'ترسیم عضو: روی بوم یا گره کلیک-درگ یا کلیک-کلیک کنید.'
          : 'Draw Member: click-drag or click-click across nodes/grid.';
      case 'hinge_release':
        return uiLang === 'fa'
          ? 'مفصل داخلی (M=0): روی نیمه ابتدا یا انتهای عضو کلیک کنید.'
          : 'Add Internal Pin/Hinge: click start or end half of a frame element.';
      case 'delete_item':
        return uiLang === 'fa'
          ? 'حذف: روی گره یا عضو کلیک کنید تا حذف شود.'
          : 'Delete Tool: click any node or member to remove it.';
      case 'sup_fixed':
      case 'sup_pin':
      case 'sup_roller_y':
      case 'sup_roller_x':
      case 'sup_free':
        return uiLang === 'fa'
          ? 'اعمال تکیه‌گاه: روی گره مورد نظر کلیک کنید.'
          : 'Assign Support: select a node on the canvas.';
      case 'load_fy':
      case 'load_fx':
      case 'load_mz':
        return uiLang === 'fa'
          ? `اعمال بار گره‌ای (${brushVal}): روی گره کلیک کنید (Shift+کلیک = حذف).`
          : `Nodal Load (${brushVal}): click node (Shift+Click clears).`;
      case 'load_w':
        return uiLang === 'fa'
          ? `بار گسترده (${brushVal} kN/m): روی عضو کلیک کنید (Shift+کلیک = حذف).`
          : `Distributed Load (${brushVal} kN/m): click member (Shift+Click clears).`;
      case 'load_p':
        return uiLang === 'fa'
          ? `بار نقطه‌ای (${brushVal} kN): در موقعیت دلخواه روی عضو کلیک کنید.`
          : `Point Load (${brushVal} kN): click along member span.`;
      case 'load_m0':
        return uiLang === 'fa'
          ? `ممان عضو (${brushVal} kN·m): روی عضو قابی کلیک کنید.`
          : `Add Moment (${brushVal} kN·m): select frame element position.`;
    }
  }, [tool, pendingStartNodeId, brushVal, uiLang]);

  return (
    <div className="space-y-4">
      {/* Studio Header & Presets Bar */}
      <div className="bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono-tabular text-teal-700 dark:text-teal-400 font-semibold">
              {uiLang === 'fa'
                ? 'ایستگاه CAD تحلیل سازه دوبعدی (FEM / DSM) · کشیدن گره، عضو و بار با ماوس و زوم اسکرولی'
                : '2D Structural CAD & FEA Workstation · Direct Dragging, SW-Style Ribbon & Readable Load Badges'}
            </div>
            <h2 className={`${compact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'} font-bold text-slate-900 dark:text-white mt-0.5`}>
              {langMode === 'en'
                ? '2D Frame & Truss Structural Workstation'
                : 'ایستگاه کاری تحلیل قاب، خرپا و تیرهای دوبعدی (FEM)'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleNewBlank}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>{uiLang === 'fa' ? 'مدل جدید' : 'Blank'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{uiLang === 'fa' ? 'بازنشانی' : 'Reset'}</span>
            </button>
            <button
              type="button"
              onClick={handleExportSvg}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>SVG</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>JSON</span>
            </button>
          </div>
        </div>

        {/* Benchmark Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          {FRAME_2D_PRESETS.map((p) => {
            const active = p.id === presetId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPreset(p.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {uiLang === 'fa' ? p.titleFa : p.titleEn}
              </button>
            );
          })}
        </div>

        {activePresetMeta && (
          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <RichMathText text={uiLang === 'fa' ? activePresetMeta.descFa : activePresetMeta.descEn} />
          </div>
        )}
      </div>

      {/* Main CAD Workspace: Full-Width Canvas + Right Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* CAD Viewport Card */}
        <div className="xl:col-span-8 bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 space-y-2.5">
          {/* SW Frame 2D Inspired Top CAD Icon Ribbon */}
          <div
            ref={ribbonRef}
            className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 dark:bg-[#172126] border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-2"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Select / Move */}
              <button
                type="button"
                onClick={() => selectCadTool('select')}
                title={uiLang === 'fa' ? 'انتخاب و کشیدن با ماوس' : 'Select & Drag'}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  tool === 'select'
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                <MousePointerClick className="w-4 h-4" />
                <span className="hidden sm:inline">{uiLang === 'fa' ? 'انتخاب' : 'Select'}</span>
              </button>

              {/* Pan */}
              <button
                type="button"
                onClick={() => selectCadTool('pan')}
                title={uiLang === 'fa' ? 'جابجایی بوم' : 'Pan View'}
                className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                  tool === 'pan'
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                <Hand className="w-4 h-4" />
              </button>

              <span className="w-px h-5 bg-slate-300 dark:bg-slate-700 mx-0.5" />

              {/* 1. Node Tool */}
              <button
                type="button"
                onClick={() => selectCadTool('add_node')}
                title={uiLang === 'fa' ? 'افزودن گره' : 'Add Node'}
                className={`px-2 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                  tool === 'add_node'
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                <CadSvgIcon kind="node" />
                <span className="hidden md:inline text-[11px]">{uiLang === 'fa' ? 'گره' : 'Node'}</span>
              </button>

              {/* 2. Member Dropdown (Frame, Truss, Section, Internal Hinge) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === 'member' ? null : 'member'))}
                  title={uiLang === 'fa' ? 'اعضا و مفصل داخلی' : 'Members & Hinges'}
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                    isMemberMenuActive
                      ? 'bg-amber-500 text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <CadSvgIcon kind="member" />
                  <span className="hidden md:inline text-[11px]">{uiLang === 'fa' ? 'عضو' : 'Member'}</span>
                  <ChevronDown className="w-3 h-3 opacity-75" />
                </button>
                {openMenu === 'member' && (
                  <div className="absolute top-full mt-1.5 start-0 z-30 min-w-[225px] bg-white dark:bg-[#1C2329] border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-1.5 space-y-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => selectCadTool('add_frame')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'add_frame'
                          ? 'bg-teal-700 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CadSvgIcon kind="member" />
                      <span>{uiLang === 'fa' ? 'افزودن عضو قابی (خمشی)' : 'Add Frame Element'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCadTool('add_truss')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'add_truss'
                          ? 'bg-teal-700 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CadSvgIcon kind="member" />
                      <span>{uiLang === 'fa' ? 'افزودن عضو خرپایی (محوری)' : 'Add Truss Element'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInspectorTab('editor');
                        setOpenMenu(null);
                      }}
                      className="w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <CadSvgIcon kind="section" />
                      <span>{uiLang === 'fa' ? 'انتخاب پروفیل و مقاطع (IPE/HEB)' : 'Member Sections'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCadTool('hinge_release')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'hinge_release'
                          ? 'bg-teal-700 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CadSvgIcon kind="hinge" />
                      <span>{uiLang === 'fa' ? 'مفصل داخلی رهاسازی لنگر (M=0)' : 'Add Internal Pin / Hinge'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* 3. Supports Dropdown (Fixed, Pin, Roller Y, Roller X, Free) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === 'support' ? null : 'support'))}
                  title={uiLang === 'fa' ? 'تکیه‌گاه‌ها' : 'Supports'}
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                    isSupportMenuActive
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <CadSvgIcon kind="fixed" />
                  <span className="hidden md:inline text-[11px]">{uiLang === 'fa' ? 'تکیه‌گاه' : 'Support'}</span>
                  <ChevronDown className="w-3 h-3 opacity-75" />
                </button>
                {openMenu === 'support' && (
                  <div className="absolute top-full mt-1.5 start-0 z-30 min-w-[215px] bg-white dark:bg-[#1C2329] border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-1.5 space-y-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => selectCadTool('sup_fixed')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'sup_fixed'
                          ? 'bg-teal-700 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CadSvgIcon kind="fixed" />
                      <span>{uiLang === 'fa' ? 'تکیه‌گاه گیردار (Fixed)' : 'Fixed Support'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCadTool('sup_pin')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'sup_pin'
                          ? 'bg-teal-700 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CadSvgIcon kind="pin" />
                      <span>{uiLang === 'fa' ? 'تکیه‌گاه مفصلی (Pin)' : 'Hinge / Pin Support'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCadTool('sup_roller_y')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'sup_roller_y'
                          ? 'bg-teal-700 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CadSvgIcon kind="roller" />
                      <span>{uiLang === 'fa' ? 'غلتک افقی (Roller Y)' : 'Roller Support (Y)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCadTool('sup_roller_x')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'sup_roller_x'
                          ? 'bg-teal-700 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CadSvgIcon kind="roller" />
                      <span>{uiLang === 'fa' ? 'غلتک قائم (Roller X)' : 'Roller Support (X)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCadTool('sup_free')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'sup_free'
                          ? 'bg-rose-600 text-white'
                          : 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30'
                      }`}
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span>{uiLang === 'fa' ? 'حذف تکیه‌گاه (آزاد)' : 'Delete Support'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* 4. Loads & Moments Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === 'load' ? null : 'load'))}
                  title={uiLang === 'fa' ? 'بارها و ممان‌ها' : 'Loads & Moments'}
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                    isLoadMenuActive
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
                  }`}
                >
                  <CadSvgIcon kind="point_load" />
                  <span className="hidden md:inline text-[11px]">{uiLang === 'fa' ? 'بار / ممان' : 'Loads'}</span>
                  <ChevronDown className="w-3 h-3 opacity-75" />
                </button>
                {openMenu === 'load' && (
                  <div className="absolute top-full mt-1.5 start-0 z-30 min-w-[225px] bg-white dark:bg-[#1C2329] border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-1.5 space-y-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => selectCadTool('load_fy')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'load_fy'
                          ? 'bg-rose-600 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CadSvgIcon kind="point_load" />
                      <span>{uiLang === 'fa' ? 'بار متمرکز گره (قائم Fy)' : 'Nodal Point Load (Fy)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCadTool('load_fx')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'load_fx'
                          ? 'bg-rose-600 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CadSvgIcon kind="point_load" />
                      <span>{uiLang === 'fa' ? 'بار متمرکز گره (افقی Fx)' : 'Nodal Lateral Load (Fx)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCadTool('load_p')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'load_p'
                          ? 'bg-rose-600 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CadSvgIcon kind="point_load" />
                      <span>{uiLang === 'fa' ? 'بار متمرکز روی عضو (P)' : 'Member Point Load (P)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCadTool('load_w')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'load_w'
                          ? 'bg-amber-500 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CadSvgIcon kind="udl" />
                      <span>{uiLang === 'fa' ? 'بار گسترده روی عضو (w)' : 'Distributed Load (w)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCadTool('load_m0')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'load_m0'
                          ? 'bg-violet-600 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CadSvgIcon kind="moment" />
                      <span>{uiLang === 'fa' ? 'ممان متمرکز روی عضو (M₀)' : 'Member Moment (M₀)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCadTool('load_mz')}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 cursor-pointer ${
                        tool === 'load_mz'
                          ? 'bg-violet-600 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CadSvgIcon kind="moment" />
                      <span>{uiLang === 'fa' ? 'ممان متمرکز گره (Mz)' : 'Nodal Moment (Mz)'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* 5. Diagrams Overlay Dropdown (with SW Frame 2D radio look!) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === 'diagram' ? null : 'diagram'))}
                  title={uiLang === 'fa' ? 'نمودارهای تحلیلی' : 'Analysis Diagrams'}
                  className="px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 border border-slate-200 dark:border-slate-700 whitespace-nowrap"
                >
                  <CadSvgIcon kind="diagram" />
                  <span>
                    {overlay === 'loads'
                      ? uiLang === 'fa'
                        ? 'بار و عکس‌العمل'
                        : 'Loads / FBD'
                      : overlay === 'bmd'
                      ? uiLang === 'fa'
                        ? 'نمودار لنگر M'
                        : 'BMD (M)'
                      : overlay === 'sfd'
                      ? uiLang === 'fa'
                        ? 'نمودار برش V'
                        : 'SFD (V)'
                      : overlay === 'afd'
                      ? uiLang === 'fa'
                        ? 'محوری N'
                        : 'AFD (N)'
                      : overlay === 'deformed'
                      ? uiLang === 'fa'
                        ? 'تغییرشکل'
                        : 'Deflection'
                      : uiLang === 'fa'
                      ? 'تنش σ/fy'
                      : 'Stress %'}
                  </span>
                  <ChevronDown className="w-3 h-3 opacity-75" />
                </button>
                {openMenu === 'diagram' && (
                  <div className="absolute top-full mt-1.5 start-0 z-30 min-w-[235px] bg-white dark:bg-[#1C2329] border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-1.5 space-y-0.5 text-xs">
                    {(
                      [
                        { id: 'loads', fa: 'فقط بارها و عکس‌العمل‌ها', en: 'None (Loads & Reactions)' },
                        { id: 'afd', fa: 'نمودار نیروی محوری (AFD)', en: 'Axial Force Diagram' },
                        { id: 'sfd', fa: 'نمودار نیروی برشی (SFD)', en: 'Shear Force Diagram' },
                        { id: 'bmd', fa: 'نمودار لنگر خمشی (BMD)', en: 'Bending Moment Diagram' },
                        { id: 'deformed', fa: 'منحنی تغییرشکل و خیز', en: 'Deflection (Scaled)' },
                        { id: 'stress', fa: 'نسبت تنش و کنترل مقطع', en: 'Combined Stress Ratio' },
                      ] as const
                    ).map((opt) => {
                      const active = overlay === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setOverlay(opt.id);
                            setOpenMenu(null);
                          }}
                          className="w-full px-2.5 py-2 rounded-lg flex items-center justify-between gap-3 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <span>{uiLang === 'fa' ? opt.fa : opt.en}</span>
                          <span
                            className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              active ? 'border-teal-600 dark:border-teal-400' : 'border-slate-400 dark:border-slate-500'
                            }`}
                          >
                            {active && <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 6. Delete Click Tool */}
              <button
                type="button"
                onClick={() => selectCadTool('delete_item')}
                title={uiLang === 'fa' ? 'حذف گره یا عضو با کلیک' : 'Delete Node/Member'}
                className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                  tool === 'delete_item'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                <Eraser className="w-4 h-4" />
              </button>
            </div>

            {/* Snap Step Selector */}
            <div className="flex items-center gap-1.5 bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 px-2 py-1 rounded-lg text-[11px]">
              <span className="text-slate-500 dark:text-slate-400">
                {uiLang === 'fa' ? 'گرید:' : 'Grid:'}
              </span>
              <select
                value={snapStep}
                onChange={(e) => setSnapStep(Number(e.target.value))}
                dir="ltr"
                className="bg-transparent font-mono-tabular font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <option value={0.25}>0.25m</option>
                <option value={0.5}>0.5m</option>
                <option value={1}>1.0m</option>
              </select>
            </div>
          </div>

          {/* Contextual Brush Value Bar when assigning a load or moment */}
          {isLoadMenuActive && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-50/70 dark:bg-[#1A161B] border border-rose-200/80 dark:border-rose-900/40 rounded-xl px-3 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-rose-700 dark:text-rose-300">
                  {tool === 'load_w'
                    ? uiLang === 'fa'
                      ? 'مقدار بار گسترده w (kN/m):'
                      : 'UDL Value w (kN/m):'
                    : tool === 'load_p' || tool === 'load_fy' || tool === 'load_fx'
                    ? uiLang === 'fa'
                      ? 'مقدار نیرو (kN):'
                      : 'Force Value (kN):'
                    : uiLang === 'fa'
                    ? 'مقدار ممان (kN·m):'
                    : 'Moment Value (kN·m):'}
                </span>
                <input
                  type="number"
                  step="5"
                  dir="ltr"
                  value={brushVal}
                  onChange={(e) => setBrushVal(Number(e.target.value) || 0)}
                  className="w-20 px-2 py-1 rounded-md bg-white dark:bg-[#111D22] border border-slate-300 dark:border-slate-700 font-mono-tabular font-bold text-slate-900 dark:text-white"
                />
                <div className="flex items-center gap-1" dir="ltr">
                  {[10, 20, 35, 50, -20].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setBrushVal(v)}
                      className={`px-2 py-0.5 rounded font-mono-tabular text-[11px] cursor-pointer ${
                        brushVal === v
                          ? 'bg-rose-600 text-white'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => selectCadTool('select')}
                className="px-2.5 py-1 rounded-md bg-teal-700 text-white text-[11px] font-semibold cursor-pointer"
              >
                {uiLang === 'fa' ? 'بازگشت به انتخاب' : 'Done'}
              </button>
            </div>
          )}

          {overlay === 'deformed' && (
            <div className="flex items-center gap-3 text-xs bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2">
              <button
                type="button"
                onClick={() => setIsAnimating((v) => !v)}
                className="px-2.5 py-1 rounded-md bg-teal-700 text-white font-semibold flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
              >
                {isAnimating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isAnimating ? (uiLang === 'fa' ? 'توقف' : 'Pause') : uiLang === 'fa' ? 'پخش نوسان' : 'Animate'}</span>
              </button>
              <SlidersHorizontal className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
              <span className="text-slate-600 dark:text-slate-300 whitespace-nowrap">
                {uiLang === 'fa' ? 'بزرگنمایی' : 'Scale'}
              </span>
              <input
                type="range"
                min={10}
                max={120}
                step={5}
                value={deformScale}
                onChange={(e) => setDeformScale(Number(e.target.value))}
                className="w-full accent-teal-700 cursor-pointer"
              />
              <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400 whitespace-nowrap">
                {deformScale}%
              </span>
            </div>
          )}

          {/* Full-Width Interactive 2D CAD Viewport Stage */}
          <div className="relative bg-slate-50 dark:bg-[#0B1216] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              onMouseDown={handleSvgMouseDown}
              onMouseMove={handleSvgMouseMove}
              onMouseLeave={() => setHoverInfo(null)}
              onClick={handleSvgClick}
              className={`w-full h-auto block select-none ${
                tool === 'add_node' || tool === 'add_frame' || tool === 'add_truss'
                  ? 'cursor-crosshair'
                  : tool === 'pan' || activeDragKind === 'pan'
                  ? 'cursor-grabbing'
                  : 'cursor-default'
              }`}
            >
              {/* Coordinate Grid & Axis Numbers (inspired by SW Frame 2D) */}
              <g className="stroke-slate-200/80 dark:stroke-slate-800/75 pointer-events-none" strokeWidth="1">
                {gridLines.xs.map((gx) => {
                  const px = bounds.toPxX(gx);
                  const isZero = Math.abs(gx) < 1e-6;
                  return (
                    <g key={`gx-${gx}`}>
                      <line
                        x1={px}
                        y1={0}
                        x2={px}
                        y2={SVG_H}
                        className={isZero ? 'stroke-slate-400/70 dark:stroke-slate-600/80' : undefined}
                        strokeWidth={isZero ? 1.4 : 1}
                      />
                      {px > 26 && px < SVG_W - 70 && (
                        <text
                          x={px + 3}
                          y={SVG_H - 7}
                          stroke="none"
                          className="fill-slate-400 dark:fill-slate-500 font-mono-tabular text-[10px]"
                        >
                          {gx}
                        </text>
                      )}
                    </g>
                  );
                })}
                {gridLines.ys.map((gy) => {
                  const py = bounds.toPxY(gy);
                  const isZero = Math.abs(gy) < 1e-6;
                  return (
                    <g key={`gy-${gy}`}>
                      <line
                        x1={0}
                        y1={py}
                        x2={SVG_W}
                        y2={py}
                        className={isZero ? 'stroke-slate-400/70 dark:stroke-slate-600/80' : undefined}
                        strokeWidth={isZero ? 1.4 : 1}
                      />
                      {py > 14 && py < SVG_H - 22 && (
                        <text
                          x={6}
                          y={py - 3}
                          stroke="none"
                          className="fill-slate-400 dark:fill-slate-500 font-mono-tabular text-[10px]"
                        >
                          {gy}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>

              {/* Coordinate Origin Triad Gizmo (Bottom-Left: Red Y, Blue X) */}
              <g className="pointer-events-none" transform={`translate(28, ${SVG_H - 26})`}>
                <line x1="0" y1="0" x2="0" y2="-22" stroke="#EF4444" strokeWidth="2" />
                <line x1="0" y1="0" x2="22" y2="0" stroke="#38BDF8" strokeWidth="2" />
                <text x="-3" y="-25" stroke="none" fill="#EF4444" className="font-mono-tabular text-[10px] font-bold">
                  Y
                </text>
                <text x="25" y="3" stroke="none" fill="#38BDF8" className="font-mono-tabular text-[10px] font-bold">
                  X
                </text>
              </g>

              {/* Hover Snap Crosshair for Add/Draw */}
              {(tool === 'add_node' || tool === 'add_frame' || tool === 'add_truss') && hoverInfo && (
                <circle
                  cx={bounds.toPxX(hoverInfo.wx)}
                  cy={bounds.toPxY(hoverInfo.wy)}
                  r={hoverInfo.snapNodeId ? 10 : 6}
                  className="fill-amber-400/25 stroke-amber-500 pointer-events-none"
                  strokeWidth="1.6"
                  strokeDasharray={hoverInfo.snapNodeId ? undefined : '2 2'}
                />
              )}

              {/* Rubber-band preview when drawing Frame/Truss member */}
              {(tool === 'add_frame' || tool === 'add_truss') &&
                pendingStartNodeId &&
                hoverInfo &&
                (() => {
                  const startN = model.nodes.find((n) => n.id === pendingStartNodeId);
                  if (!startN) return null;
                  const x1 = bounds.toPxX(startN.x);
                  const y1 = bounds.toPxY(startN.y);
                  const x2 = bounds.toPxX(hoverInfo.wx);
                  const y2 = bounds.toPxY(hoverInfo.wy);
                  const dist = Math.hypot(hoverInfo.wx - startN.x, hoverInfo.wy - startN.y);
                  const ang = (Math.atan2(hoverInfo.wy - startN.y, hoverInfo.wx - startN.x) * 180) / Math.PI;
                  return (
                    <g className="pointer-events-none">
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        className="stroke-amber-500"
                        strokeWidth="2.4"
                        strokeDasharray={tool === 'add_truss' ? '5 3' : '6 4'}
                      />
                      <SvgBadge
                        x={(x1 + x2) / 2}
                        y={(y1 + y2) / 2 - 14}
                        text={`L=${dist.toFixed(2)}m (${ang.toFixed(0)}°)`}
                        textClass="fill-amber-700 dark:fill-amber-300"
                      />
                    </g>
                  );
                })()}

              {/* Internal Force Diagrams (BMD / SFD / AFD) */}
              {solved.ok &&
                (overlay === 'bmd' || overlay === 'sfd' || overlay === 'afd') &&
                solved.memberResults.map((mr) => {
                  const n1 = model.nodes.find((n) => n.id === mr.startId);
                  const n2 = model.nodes.find((n) => n.id === mr.endId);
                  if (!n1 || !n2 || mr.stations.length < 2) return null;

                  const angle = (mr.angleDeg * Math.PI) / 180;
                  const nxScreen = -Math.sin(angle);
                  const nyScreen = -Math.cos(angle);
                  const signFlip = overlay === 'bmd' ? -1 : 1;

                  const pts: string[] = [];
                  pts.push(`${bounds.toPxX(n1.x).toFixed(1)},${bounds.toPxY(n1.y).toFixed(1)}`);

                  let peakVal = 0;
                  let peakPxX = 0;
                  let peakPxY = 0;

                  mr.stations.forEach((st) => {
                    const val = overlay === 'bmd' ? st.M_kNm : overlay === 'sfd' ? st.V_kN : st.N_kN;
                    const offset = (val / maxValForOverlay) * DIAG_MAX_PX * signFlip;
                    const sx = bounds.toPxX(st.x) + nxScreen * offset;
                    const sy = bounds.toPxY(st.y) + nyScreen * offset;
                    pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
                    if (Math.abs(val) >= Math.abs(peakVal)) {
                      peakVal = val;
                      peakPxX = sx;
                      peakPxY = sy;
                    }
                  });
                  pts.push(`${bounds.toPxX(n2.x).toFixed(1)},${bounds.toPxY(n2.y).toFixed(1)}`);

                  const strokeCls =
                    overlay === 'bmd'
                      ? 'stroke-rose-600 dark:stroke-rose-400 fill-rose-500/20'
                      : overlay === 'sfd'
                      ? 'stroke-sky-600 dark:stroke-sky-400 fill-sky-500/20'
                      : peakVal >= 0
                      ? 'stroke-teal-700 dark:stroke-teal-400 fill-teal-500/20'
                      : 'stroke-amber-600 dark:stroke-amber-400 fill-amber-500/20';

                  const peakTextCls =
                    overlay === 'bmd'
                      ? 'fill-rose-700 dark:fill-rose-300'
                      : overlay === 'sfd'
                      ? 'fill-sky-700 dark:fill-sky-300'
                      : 'fill-teal-700 dark:fill-teal-300';

                  return (
                    <g key={`diag-${mr.memberId}`} className="pointer-events-none">
                      <polygon points={pts.join(' ')} className={strokeCls} strokeWidth="1.8" />
                      {Math.abs(peakVal) > 0.05 && (
                        <SvgBadge
                          x={peakPxX}
                          y={peakPxY + (peakVal * signFlip >= 0 ? -12 : 14)}
                          text={peakVal.toFixed(1)}
                          textClass={peakTextCls}
                        />
                      )}
                    </g>
                  );
                })}

              {/* Deformed Shape Curve */}
              {solved.ok &&
                overlay === 'deformed' &&
                solved.memberResults.map((mr) => {
                  const pts = mr.stations
                    .map((st) => {
                      const sx = bounds.toPxX(st.x) + st.dx_m * 1000 * deformPxFactor;
                      const sy = bounds.toPxY(st.y) - st.dy_m * 1000 * deformPxFactor;
                      return `${sx.toFixed(1)},${sy.toFixed(1)}`;
                    })
                    .join(' ');
                  return (
                    <polyline
                      key={`def-${mr.memberId}`}
                      points={pts}
                      fill="none"
                      className="stroke-rose-600 dark:stroke-rose-400 pointer-events-none"
                      strokeWidth="2.8"
                    />
                  );
                })}

              {/* Members + Interactive Loads & Readable SvgBadges */}
              {model.members.map((m) => {
                const n1 = model.nodes.find((n) => n.id === m.startId);
                const n2 = model.nodes.find((n) => n.id === m.endId);
                if (!n1 || !n2) return null;
                const x1 = bounds.toPxX(n1.x);
                const y1 = bounds.toPxY(n1.y);
                const x2 = bounds.toPxX(n2.x);
                const y2 = bounds.toPxY(n2.y);
                const dxPx = x2 - x1;
                const dyPx = y2 - y1;
                const pxLen = Math.hypot(dxPx, dyPx) || 1;
                const ux = dxPx / pxLen;
                const uy = dyPx / pxLen;
                const isSel = m.id === (activeMember?.id ?? selectedMemberId);
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2;

                const mr = solved.ok ? solved.memberResults.find((r) => r.memberId === m.id) : undefined;
                const util = mr?.utilizationPct ?? 0;

                const memberStrokeClass =
                  overlay === 'stress' && mr
                    ? util > 100
                      ? 'stroke-rose-600 dark:stroke-rose-400'
                      : util > 75
                      ? 'stroke-amber-500 dark:stroke-amber-400'
                      : 'stroke-emerald-600 dark:stroke-emerald-400'
                    : isSel
                    ? 'stroke-teal-700 dark:stroke-teal-400'
                    : overlay === 'deformed'
                    ? 'stroke-slate-400/60 dark:stroke-slate-600/60'
                    : 'stroke-slate-800 dark:stroke-slate-200';

                const w1 = m.wGrav_kNm;
                const w2 = m.wEnd_kNm !== undefined ? m.wEnd_kNm : m.wGrav_kNm;
                const hasDist = Math.abs(w1) > 1e-6 || Math.abs(w2) > 1e-6;
                const [wDx, wDy] = loadDirUnitScreen(m.wDir, dxPx, dyPx);
                const maxW = Math.max(1, Math.abs(w1), Math.abs(w2));
                const [pDx, pDy] = loadDirUnitScreen(m.pDir, dxPx, dyPx);

                return (
                  <g key={m.id}>
                    <g
                      onMouseDown={(e) => handleMemberMouseDown(e, m)}
                      onClick={(e) => handleMemberClick(e, m)}
                      className={tool === 'select' ? 'cursor-move' : 'cursor-pointer'}
                    >
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="14" />
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        className={memberStrokeClass}
                        strokeWidth={overlay === 'stress' ? 5.5 : isSel ? 4.4 : 3.2}
                        strokeDasharray={m.kind === 'truss' ? '6 3' : undefined}
                      />
                    </g>

                    {overlay === 'stress' && mr && (
                      <SvgBadge
                        x={mx}
                        y={my - 14}
                        text={`${util.toFixed(0)}% ${util > 100 ? 'OVER' : 'OK'}`}
                        textClass={
                          util > 100
                            ? 'fill-rose-600 dark:fill-rose-400'
                            : util > 75
                            ? 'fill-amber-600 dark:fill-amber-300'
                            : 'fill-emerald-700 dark:fill-emerald-300'
                        }
                      />
                    )}

                    {(m.kind === 'truss' || m.releaseStart) && (
                      <circle
                        cx={x1 + ux * 11}
                        cy={y1 + uy * 11}
                        r="3.6"
                        className="fill-white dark:fill-[#0B1216] stroke-amber-500 pointer-events-none"
                        strokeWidth="1.9"
                      />
                    )}
                    {(m.kind === 'truss' || m.releaseEnd) && (
                      <circle
                        cx={x2 - ux * 11}
                        cy={y2 - uy * 11}
                        r="3.6"
                        className="fill-white dark:fill-[#0B1216] stroke-amber-500 pointer-events-none"
                        strokeWidth="1.9"
                      />
                    )}

                    {/* Distributed Load w1 -> w2 with crisp SvgBadge */}
                    {hasDist && (() => {
                      const h1 = (w1 / maxW) * 28;
                      const h2 = (w2 / maxW) * 28;
                      const tx1 = x1 - wDx * h1;
                      const ty1 = y1 - wDy * h1;
                      const tx2 = x2 - wDx * h2;
                      const ty2 = y2 - wDy * h2;
                      return (
                        <g className="stroke-amber-600 dark:stroke-amber-400 fill-amber-500/18">
                          <polygon
                            points={`${x1},${y1} ${tx1},${ty1} ${tx2},${ty2} ${x2},${y2}`}
                            strokeWidth="1.3"
                            className="pointer-events-none"
                          />
                          {[0.14, 0.38, 0.62, 0.86].map((t) => {
                            const bx = x1 + dxPx * t;
                            const by = y1 + dyPx * t;
                            const ht = h1 + (h2 - h1) * t;
                            if (Math.abs(ht) < 2) return null;
                            const sx = bx - wDx * ht;
                            const sy = by - wDy * ht;
                            const tipX = bx - wDx * 4;
                            const tipY = by - wDy * 4;
                            return <line key={t} x1={sx} y1={sy} x2={tipX} y2={tipY} strokeWidth="1.4" className="pointer-events-none" />;
                          })}

                          {tool === 'select' && (
                            <>
                              <line
                                x1={tx1}
                                y1={ty1}
                                x2={tx2}
                                y2={ty2}
                                stroke="transparent"
                                strokeWidth="10"
                                className="cursor-ns-resize"
                                onMouseDown={(e) => {
                                  e.stopPropagation();
                                  setSelectedMemberId(m.id);
                                  dragInfoRef.current = { kind: 'scale_w_both', memberId: m.id, moved: false };
                                  setActiveDragKind('scale_w_both');
                                }}
                              />
                              <circle
                                cx={tx1}
                                cy={ty1}
                                r="4.5"
                                className="fill-amber-500 stroke-white dark:stroke-slate-900 cursor-ns-resize"
                                strokeWidth="1.5"
                                onMouseDown={(e) => {
                                  e.stopPropagation();
                                  setSelectedMemberId(m.id);
                                  dragInfoRef.current = { kind: 'scale_w1', memberId: m.id, moved: false };
                                  setActiveDragKind('scale_w1');
                                }}
                              />
                              <circle
                                cx={tx2}
                                cy={ty2}
                                r="4.5"
                                className="fill-amber-500 stroke-white dark:stroke-slate-900 cursor-ns-resize"
                                strokeWidth="1.5"
                                onMouseDown={(e) => {
                                  e.stopPropagation();
                                  setSelectedMemberId(m.id);
                                  dragInfoRef.current = { kind: 'scale_w2', memberId: m.id, moved: false };
                                  setActiveDragKind('scale_w2');
                                }}
                              />
                            </>
                          )}

                          <SvgBadge
                            x={(tx1 + tx2) / 2 - wDx * 14}
                            y={(ty1 + ty2) / 2 - wDy * 14}
                            text={Math.abs(w1 - w2) < 1e-3 ? `w = ${w1} kN/m` : `w = ${w1}→${w2} kN/m`}
                            textClass="fill-amber-700 dark:fill-amber-300"
                          />
                        </g>
                      );
                    })()}

                    {/* Point Load P with crisp SvgBadge */}
                    {Math.abs(m.pGrav_kN) > 1e-6 && (() => {
                      const bx = x1 + dxPx * m.pRatio;
                      const by = y1 + dyPx * m.pRatio;
                      const signP = m.pGrav_kN >= 0 ? 1 : -1;
                      const lenP = Math.max(24, Math.min(48, Math.abs(m.pGrav_kN) * 0.9 + 16));
                      const sx = bx - pDx * signP * lenP;
                      const sy = by - pDy * signP * lenP;
                      const ex = bx - pDx * signP * 5;
                      const ey = by - pDy * signP * 5;
                      return (
                        <g className="stroke-rose-600 dark:stroke-rose-400 fill-rose-600 dark:fill-rose-400">
                          <g
                            className={tool === 'select' ? 'cursor-grab active:cursor-grabbing' : undefined}
                            onMouseDown={(e) => {
                              if (tool !== 'select') return;
                              e.stopPropagation();
                              setSelectedMemberId(m.id);
                              dragInfoRef.current = { kind: 'move_p', memberId: m.id, moved: false };
                              setActiveDragKind('move_p');
                            }}
                          >
                            <line x1={sx} y1={sy} x2={ex} y2={ey} stroke="transparent" strokeWidth="14" />
                            <line x1={sx} y1={sy} x2={ex} y2={ey} strokeWidth="2.4" />
                            <circle cx={ex} cy={ey} r="2.8" />
                            <SvgBadge
                              x={sx - pDx * signP * 14}
                              y={sy - pDy * signP * 14}
                              text={`P = ${m.pGrav_kN} kN`}
                              textClass="fill-rose-700 dark:fill-rose-300"
                            />
                          </g>
                          {tool === 'select' && (
                            <circle
                              cx={sx}
                              cy={sy}
                              r="4.6"
                              className="fill-rose-500 stroke-white dark:stroke-slate-900 cursor-ns-resize"
                              strokeWidth="1.5"
                              onMouseDown={(e) => {
                                e.stopPropagation();
                                setSelectedMemberId(m.id);
                                dragInfoRef.current = { kind: 'scale_p', memberId: m.id, moved: false };
                                setActiveDragKind('scale_p');
                              }}
                            />
                          )}
                        </g>
                      );
                    })()}

                    {/* Concentrated Member Moment M0 with crisp SvgBadge */}
                    {Math.abs(m.m0_kNm ?? 0) > 1e-6 && (() => {
                      const mrRatio = m.mRatio ?? 0.5;
                      const cx = x1 + dxPx * mrRatio;
                      const cy = y1 + dyPx * mrRatio;
                      return (
                        <g className="stroke-violet-600 dark:stroke-violet-400 fill-none">
                          <g
                            className={tool === 'select' ? 'cursor-grab active:cursor-grabbing' : undefined}
                            onMouseDown={(e) => {
                              if (tool !== 'select') return;
                              e.stopPropagation();
                              setSelectedMemberId(m.id);
                              dragInfoRef.current = { kind: 'move_m0', memberId: m.id, moved: false };
                              setActiveDragKind('move_m0');
                            }}
                          >
                            <circle cx={cx} cy={cy} r="15" fill="transparent" stroke="none" />
                            <path d={`M ${cx - 10},${cy - 9} A 13 13 0 1 1 ${cx + 10},${cy - 9}`} strokeWidth="2.2" />
                            <circle cx={cx} cy={cy} r="3" className="fill-violet-600" />
                            <SvgBadge
                              x={cx}
                              y={cy - 24}
                              text={`M₀ = ${m.m0_kNm} kN·m`}
                              textClass="fill-violet-700 dark:fill-violet-300"
                            />
                          </g>
                          {tool === 'select' && (
                            <circle
                              cx={cx + 10}
                              cy={cy - 9}
                              r="4.5"
                              className="fill-violet-600 stroke-white dark:stroke-slate-900 cursor-ns-resize"
                              strokeWidth="1.5"
                              onMouseDown={(e) => {
                                e.stopPropagation();
                                setSelectedMemberId(m.id);
                                dragInfoRef.current = {
                                  kind: 'scale_m0',
                                  memberId: m.id,
                                  startClientY: e.clientY,
                                  origM0: m.m0_kNm ?? 0,
                                  moved: false,
                                };
                                setActiveDragKind('scale_m0');
                              }}
                            />
                          )}
                        </g>
                      );
                    })()}

                    {overlay !== 'stress' && (
                      <text
                        x={mx + (Math.abs(uy) > 0.5 ? 14 : 0)}
                        y={my + (Math.abs(uy) > 0.5 ? 4 : 15)}
                        textAnchor="middle"
                        stroke="none"
                        className="pointer-events-none fill-slate-500 dark:fill-slate-400 font-mono-tabular text-[11px] font-semibold"
                      >
                        {m.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Member Station Probe Cursor */}
              {probeStation && activeMember && (
                <circle
                  cx={bounds.toPxX(probeStation.x)}
                  cy={bounds.toPxY(probeStation.y)}
                  r="5.5"
                  className="fill-amber-400 stroke-slate-900 dark:stroke-white pointer-events-none"
                  strokeWidth="1.8"
                />
              )}

              {/* Support Symbols, Interactive Nodal Loads with SvgBadges, Reactions & Nodes */}
              {model.nodes.map((n) => {
                const px = bounds.toPxX(n.x);
                const py = bounds.toPxY(n.y);
                const isSel = n.id === selectedNodeId || n.id === pendingStartNodeId;
                const nr = solved.ok ? solved.nodeResults[n.id] : undefined;

                return (
                  <g key={n.id}>
                    <g
                      onMouseDown={(e) => handleNodeMouseDown(e, n)}
                      onDoubleClick={(e) => handleNodeDoubleClick(e, n)}
                      onClick={(e) => handleNodeClick(e, n.id)}
                      className={tool === 'select' ? 'cursor-move' : 'cursor-pointer'}
                    >
                      <circle cx={px} cy={py} r="14" fill="transparent" />
                      {n.support === 'fixed' && (
                        <g className="stroke-slate-600 dark:stroke-slate-300">
                          <line x1={px - 12} y1={py + 4} x2={px + 12} y2={py + 4} strokeWidth="2.4" />
                          {[-9, -3, 3, 9].map((dx) => (
                            <line key={dx} x1={px + dx} y1={py + 4} x2={px + dx - 4} y2={py + 11} strokeWidth="1.4" />
                          ))}
                        </g>
                      )}
                      {n.support === 'pin' && (
                        <g className="stroke-slate-600 dark:stroke-slate-300 fill-slate-200 dark:fill-slate-700">
                          <polygon points={`${px},${py + 2} ${px - 9},${py + 14} ${px + 9},${py + 14}`} strokeWidth="1.6" />
                          <line x1={px - 12} y1={py + 14} x2={px + 12} y2={py + 14} strokeWidth="1.8" />
                        </g>
                      )}
                      {n.support === 'roller_y' && (
                        <g className="stroke-slate-600 dark:stroke-slate-300 fill-slate-200 dark:fill-slate-700">
                          <polygon points={`${px},${py + 2} ${px - 8},${py + 12} ${px + 8},${py + 12}`} strokeWidth="1.5" />
                          <circle cx={px - 5} cy={py + 15} r="2.2" />
                          <circle cx={px + 5} cy={py + 15} r="2.2" />
                          <line x1={px - 11} y1={py + 18} x2={px + 11} y2={py + 18} strokeWidth="1.6" />
                        </g>
                      )}
                      {n.support === 'roller_x' && (
                        <g className="stroke-slate-600 dark:stroke-slate-300 fill-slate-200 dark:fill-slate-700">
                          <polygon points={`${px - 2},${py} ${px - 12},${py - 8} ${px - 12},${py + 8}`} strokeWidth="1.5" />
                          <circle cx={px - 15} cy={py - 4} r="2" />
                          <circle cx={px - 15} cy={py + 4} r="2" />
                          <line x1={px - 18} y1={py - 11} x2={px - 18} y2={py + 11} strokeWidth="1.6" />
                        </g>
                      )}

                      <circle
                        cx={px}
                        cy={py}
                        r={isSel ? 6.8 : 5.2}
                        className={
                          isSel
                            ? 'fill-amber-500 stroke-white dark:stroke-slate-900'
                            : 'fill-teal-700 dark:fill-teal-400 stroke-white dark:stroke-slate-900'
                        }
                        strokeWidth="2"
                      />
                      <text
                        x={px + 9}
                        y={py - 8}
                        stroke="none"
                        className="fill-slate-800 dark:fill-slate-100 font-mono-tabular text-[11px] font-bold pointer-events-none"
                      >
                        {n.label}
                      </text>
                    </g>

                    {/* Interactive Nodal Fx */}
                    {Math.abs(n.fx_kN) > 1e-3 && (() => {
                      const dir = n.fx_kN > 0 ? 1 : -1;
                      const lenF = Math.max(24, Math.min(48, Math.abs(n.fx_kN) * 0.8 + 16));
                      const startX = px - dir * lenF;
                      const endX = px - dir * 7;
                      return (
                        <g className="stroke-rose-600 dark:stroke-rose-400 fill-rose-600 dark:fill-rose-400">
                          <line x1={startX} y1={py} x2={endX} y2={py} strokeWidth="2.4" className="pointer-events-none" />
                          <polygon points={`${endX - dir * 5},${py - 3.5} ${endX - dir * 5},${py + 3.5} ${endX},${py}`} className="pointer-events-none" />
                          <SvgBadge
                            x={startX - dir * 10}
                            y={py - 14}
                            text={`Fx = ${n.fx_kN} kN`}
                            textClass="fill-rose-700 dark:fill-rose-300"
                            anchor={dir > 0 ? 'end' : 'start'}
                          />
                          {tool === 'select' && (
                            <circle
                              cx={startX}
                              cy={py}
                              r="4.5"
                              className="fill-rose-500 stroke-white dark:stroke-slate-900 cursor-ew-resize"
                              strokeWidth="1.5"
                              onMouseDown={(e) => {
                                e.stopPropagation();
                                setSelectedNodeId(n.id);
                                dragInfoRef.current = {
                                  kind: 'scale_node_fx',
                                  nodeId: n.id,
                                  startClientY: e.clientY,
                                  origVal: n.fx_kN,
                                  moved: false,
                                };
                                setActiveDragKind('scale_node_fx');
                              }}
                            />
                          )}
                        </g>
                      );
                    })()}

                    {/* Interactive Nodal Fy */}
                    {Math.abs(n.fy_kN) > 1e-3 && (() => {
                      const down = n.fy_kN < 0;
                      const lenF = Math.max(24, Math.min(48, Math.abs(n.fy_kN) * 0.8 + 16));
                      const startY = down ? py - lenF : py + lenF;
                      const endY = down ? py - 7 : py + 7;
                      return (
                        <g className="stroke-rose-600 dark:stroke-rose-400 fill-rose-600 dark:fill-rose-400">
                          <line x1={px} y1={startY} x2={px} y2={endY} strokeWidth="2.4" className="pointer-events-none" />
                          <polygon points={`${px - 3.5},${endY + (down ? -5 : 5)} ${px + 3.5},${endY + (down ? -5 : 5)} ${px},${endY}`} className="pointer-events-none" />
                          <SvgBadge
                            x={px}
                            y={startY + (down ? -14 : 16)}
                            text={`Fy = ${Math.abs(n.fy_kN)} kN`}
                            textClass="fill-rose-700 dark:fill-rose-300"
                          />
                          {tool === 'select' && (
                            <circle
                              cx={px}
                              cy={startY}
                              r="4.5"
                              className="fill-rose-500 stroke-white dark:stroke-slate-900 cursor-ns-resize"
                              strokeWidth="1.5"
                              onMouseDown={(e) => {
                                e.stopPropagation();
                                setSelectedNodeId(n.id);
                                dragInfoRef.current = {
                                  kind: 'scale_node_fy',
                                  nodeId: n.id,
                                  startClientY: e.clientY,
                                  origVal: n.fy_kN,
                                  moved: false,
                                };
                                setActiveDragKind('scale_node_fy');
                              }}
                            />
                          )}
                        </g>
                      );
                    })()}

                    {/* Interactive Nodal Mz */}
                    {Math.abs(n.mz_kNm) > 1e-3 && (
                      <g className="stroke-violet-600 dark:stroke-violet-400 fill-none">
                        <path d={`M ${px - 10},${py - 8} A 13 13 0 1 1 ${px + 10},${py - 8}`} strokeWidth="2" className="pointer-events-none" />
                        <SvgBadge
                          x={px}
                          y={py - 26}
                          text={`Mz = ${n.mz_kNm} kN·m`}
                          textClass="fill-violet-700 dark:fill-violet-300"
                        />
                        {tool === 'select' && (
                          <circle
                            cx={px + 10}
                            cy={py - 8}
                            r="4.5"
                            className="fill-violet-600 stroke-white dark:stroke-slate-900 cursor-ns-resize"
                            strokeWidth="1.5"
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              setSelectedNodeId(n.id);
                              dragInfoRef.current = {
                                kind: 'scale_node_mz',
                                nodeId: n.id,
                                startClientY: e.clientY,
                                origVal: n.mz_kNm,
                                moved: false,
                              };
                              setActiveDragKind('scale_node_mz');
                            }}
                          />
                        )}
                      </g>
                    )}

                    {/* Support Reactions Badge in Loads view */}
                    {solved.ok && nr && overlay === 'loads' && n.support !== 'free' && (() => {
                      const parts = [
                        Math.abs(nr.rx_kN) > 0.05 ? `Rx=${nr.rx_kN.toFixed(1)}` : '',
                        Math.abs(nr.ry_kN) > 0.05 ? `Ry=${nr.ry_kN.toFixed(1)}` : '',
                        Math.abs(nr.rmz_kNm) > 0.05 ? `M=${nr.rmz_kNm.toFixed(1)}` : '',
                      ].filter(Boolean);
                      if (parts.length === 0) return null;
                      return (
                        <SvgBadge
                          x={px}
                          y={py + 34}
                          text={parts.join('  ')}
                          textClass="fill-teal-700 dark:fill-teal-300"
                        />
                      );
                    })()}
                  </g>
                );
              })}
            </svg>

            {/* SW Frame 2D Style Floating Undo / Redo (Top-Right) */}
            <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
              <button
                type="button"
                onClick={() => canUndo && setHistIdx((i) => i - 1)}
                disabled={!canUndo}
                title={uiLang === 'fa' ? 'واگرد (Ctrl+Z)' : 'Undo'}
                className="p-2 rounded-lg bg-white/90 dark:bg-[#1A2429]/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm disabled:opacity-35 cursor-pointer hover:bg-white dark:hover:bg-slate-800"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => canRedo && setHistIdx((i) => i + 1)}
                disabled={!canRedo}
                title={uiLang === 'fa' ? 'ازنو (Ctrl+Y)' : 'Redo'}
                className="p-2 rounded-lg bg-white/90 dark:bg-[#1A2429]/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm disabled:opacity-35 cursor-pointer hover:bg-white dark:hover:bg-slate-800"
              >
                <Redo2 className="w-4 h-4" />
              </button>
            </div>

            {/* SW Frame 2D Style Floating Zoom + Fit Stack (Bottom-Right) */}
            <div className="absolute bottom-8 right-2.5 flex flex-col items-end gap-1.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleFitView}
                  title={uiLang === 'fa' ? 'فیت کردن سازه در صفحه' : 'Fit View'}
                  className="p-2 rounded-lg bg-white/90 dark:bg-[#1A2429]/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm cursor-pointer hover:bg-white dark:hover:bg-slate-800"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleZoomBy(1.2)}
                  title={uiLang === 'fa' ? 'بزرگ‌نمایی' : 'Zoom In'}
                  className="p-2 rounded-lg bg-white/90 dark:bg-[#1A2429]/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm cursor-pointer hover:bg-white dark:hover:bg-slate-800"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-1">
                <span dir="ltr" className="px-2 py-1 rounded-md bg-white/90 dark:bg-[#1A2429]/90 border border-slate-200 dark:border-slate-700 font-mono-tabular text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  {zoomPct}%
                </span>
                <button
                  type="button"
                  onClick={() => handleZoomBy(1 / 1.2)}
                  title={uiLang === 'fa' ? 'کوچک‌نمایی' : 'Zoom Out'}
                  className="p-2 rounded-lg bg-white/90 dark:bg-[#1A2429]/90 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm cursor-pointer hover:bg-white dark:hover:bg-slate-800"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Bottom Prompt Status Bar (inspired by SW Frame 2D) */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white/90 dark:bg-[#121B20]/95 border-t border-slate-200 dark:border-slate-800 px-3 py-1.5 text-[11px] text-slate-700 dark:text-slate-200">
              <span>{toolHint}</span>
              {hoverInfo && (
                <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400 shrink-0">
                  X={hoverInfo.wx.toFixed(2)}m · Y={hoverInfo.wy.toFixed(2)}m
                </span>
              )}
            </div>
          </div>

          {/* Quick Selection Context Strip */}
          {activeMember && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-slate-700 dark:text-slate-200">
                <span className="font-bold text-teal-700 dark:text-teal-400">
                  {uiLang === 'fa' ? `عضو ${activeMember.label}` : `Member ${activeMember.label}`}
                </span>
                <span>·</span>
                <span>
                  w={activeMember.wGrav_kNm}→{activeMember.wEnd_kNm ?? activeMember.wGrav_kNm} kN/m
                </span>
                <span>·</span>
                <span>
                  P={activeMember.pGrav_kN} kN @{activeMember.pRatio.toFixed(2)}L
                </span>
                <span>·</span>
                <span>
                  M₀={activeMember.m0_kNm ?? 0} @{(activeMember.mRatio ?? 0.5).toFixed(2)}L
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => updateMember(activeMember.id, { wGrav_kNm: activeMember.wGrav_kNm ? 0 : 12, wEnd_kNm: activeMember.wGrav_kNm ? 0 : 12 })}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {activeMember.wGrav_kNm ? (uiLang === 'fa' ? 'حذف w' : 'Clear w') : '+ w'}
                </button>
                <button
                  type="button"
                  onClick={() => updateMember(activeMember.id, { pGrav_kN: activeMember.pGrav_kN ? 0 : 25, pRatio: 0.5 })}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {activeMember.pGrav_kN ? (uiLang === 'fa' ? 'حذف P' : 'Clear P') : '+ P'}
                </button>
                <button
                  type="button"
                  onClick={() => updateMember(activeMember.id, { m0_kNm: activeMember.m0_kNm ? 0 : 20, mRatio: 0.5 })}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {activeMember.m0_kNm ? (uiLang === 'fa' ? 'حذف M₀' : 'Clear M₀') : '+ M₀'}
                </button>
              </div>
            </div>
          )}

          {/* 6-KPI Readout Strip */}
          {!solved.ok ? (
            <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 rounded-xl p-3 flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <span>{uiLang === 'fa' ? solved.errorFa : solved.errorEn}</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
              <div className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'حداکثر خیز' : 'Max Disp'}
                </div>
                <div dir="ltr" className="font-mono-tabular font-bold text-xs sm:text-sm text-slate-900 dark:text-white mt-0.5">
                  {solved.maxDisp_mm.toFixed(2)} mm
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'بیشینه |M|' : 'Peak |M|'}
                </div>
                <div dir="ltr" className="font-mono-tabular font-bold text-xs sm:text-sm text-rose-600 dark:text-rose-400 mt-0.5">
                  {solved.maxAbsM_kNm.toFixed(1)} kN·m
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'بیشینه |V|' : 'Peak |V|'}
                </div>
                <div dir="ltr" className="font-mono-tabular font-bold text-xs sm:text-sm text-sky-600 dark:text-sky-400 mt-0.5">
                  {solved.maxAbsV_kN.toFixed(1)} kN
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'بیشینه |N|' : 'Peak |N|'}
                </div>
                <div dir="ltr" className="font-mono-tabular font-bold text-xs sm:text-sm text-teal-700 dark:text-teal-400 mt-0.5">
                  {solved.maxAbsN_kN.toFixed(1)} kN
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'نسبت تنش' : 'Stress %'}
                </div>
                <div
                  dir="ltr"
                  className={`font-mono-tabular font-bold text-xs sm:text-sm mt-0.5 ${
                    solved.maxUtilizationPct > 100
                      ? 'text-rose-600 dark:text-rose-400'
                      : solved.maxUtilizationPct > 75
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {solved.maxUtilizationPct.toFixed(0)}% {solved.maxUtilizationPct > 100 ? 'OVER' : 'OK'}
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'نامعینی (Ds)' : 'Indet. (Ds)'}
                </div>
                <div className="font-mono-tabular font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-100 mt-0.5">
                  {solved.indeterminacyDeg === 0
                    ? uiLang === 'fa'
                      ? 'معین (0)'
                      : 'Det. (0)'
                    : `${solved.indeterminacyDeg}°`}
                </div>
              </div>
            </div>
          )}

          {solved.ok && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              <div className="flex items-center gap-1.5 text-teal-700 dark:text-teal-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {uiLang === 'fa' ? 'تعادل استاتیکی تایید شد' : 'Global Equilibrium Verified'}
                </span>
              </div>
              <div dir="ltr" className="font-mono-tabular">
                Free DOF: {solved.freeDofCount}/{solved.dofCount} · ΣFx={solved.sumFxResidual_kN.toExponential(1)} · ΣFy={solved.sumFyResidual_kN.toExponential(1)}
              </div>
            </div>
          )}
        </div>

        {/* Right Inspector Deck */}
        <div className="xl:col-span-4 bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
            {(
              [
                { id: 'editor', fa: 'ویرایش عددی', en: 'Edit' },
                { id: 'member_diag', fa: 'نمودار عضو', en: 'Plot' },
                { id: 'nodes_table', fa: 'گره‌ها', en: 'Nodes' },
                { id: 'members_table', fa: 'اعضا', en: 'Members' },
                { id: 'equations', fa: 'فرمول FEM', en: 'DSM' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setInspectorTab(t.id)}
                className={`px-2 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  inspectorTab === t.id
                    ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {uiLang === 'fa' ? t.fa : t.en}
              </button>
            ))}
          </div>

          {inspectorTab === 'editor' && (
            <div className="space-y-4 text-xs">
              {/* Node Editor */}
              <div className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
                    <span>{uiLang === 'fa' ? 'گره' : 'Node'}</span>
                    <select
                      value={selectedNodeId}
                      onChange={(e) => setSelectedNodeId(e.target.value)}
                      className="px-2 py-1 rounded bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular text-xs"
                    >
                      {model.nodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.label} ({n.x}, {n.y})
                        </option>
                      ))}
                    </select>
                  </div>
                  {activeNode && model.nodes.length > 2 && (
                    <button
                      type="button"
                      onClick={() => deleteNode(activeNode.id)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      aria-label="Delete Node"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {activeNode && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">X (m)</span>
                      <input
                        type="number"
                        step="0.5"
                        dir="ltr"
                        value={activeNode.x}
                        onChange={(e) => updateNode(activeNode.id, { x: Number(e.target.value) || 0 })}
                        className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">Y (m)</span>
                      <input
                        type="number"
                        step="0.5"
                        dir="ltr"
                        value={activeNode.y}
                        onChange={(e) => updateNode(activeNode.id, { y: Number(e.target.value) || 0 })}
                        className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                      />
                    </label>
                    <label className="space-y-1 col-span-2 sm:col-span-1">
                      <span className="text-[11px] text-slate-500">{uiLang === 'fa' ? 'تکیه‌گاه' : 'Support'}</span>
                      <select
                        value={activeNode.support}
                        onChange={(e) => updateNode(activeNode.id, { support: e.target.value as SupportType })}
                        className="w-full px-1.5 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700"
                      >
                        <option value="free">{uiLang === 'fa' ? 'آزاد' : 'Free'}</option>
                        <option value="pin">{uiLang === 'fa' ? 'مفصلی' : 'Pin'}</option>
                        <option value="roller_y">{uiLang === 'fa' ? 'غلتکی افقی' : 'Roller Y'}</option>
                        <option value="roller_x">{uiLang === 'fa' ? 'غلتکی قائم' : 'Roller X'}</option>
                        <option value="fixed">{uiLang === 'fa' ? 'گیردار' : 'Fixed'}</option>
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">Fx (kN)</span>
                      <input
                        type="number"
                        step="5"
                        dir="ltr"
                        value={activeNode.fx_kN}
                        onChange={(e) => updateNode(activeNode.id, { fx_kN: Number(e.target.value) || 0 })}
                        className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">Fy (kN)</span>
                      <input
                        type="number"
                        step="5"
                        dir="ltr"
                        value={activeNode.fy_kN}
                        onChange={(e) => updateNode(activeNode.id, { fy_kN: Number(e.target.value) || 0 })}
                        className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-slate-500">Mz (kN·m)</span>
                      <input
                        type="number"
                        step="5"
                        dir="ltr"
                        value={activeNode.mz_kNm}
                        onChange={(e) => updateNode(activeNode.id, { mz_kNm: Number(e.target.value) || 0 })}
                        className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Member Editor */}
              <div className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
                    <span>{uiLang === 'fa' ? 'عضو' : 'Member'}</span>
                    <select
                      value={activeMember?.id || ''}
                      onChange={(e) => setSelectedMemberId(e.target.value)}
                      className="px-2 py-1 rounded bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular text-xs"
                    >
                      {model.members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label} ({m.kind})
                        </option>
                      ))}
                    </select>
                  </div>
                  {activeMember && model.members.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteMember(activeMember.id)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      aria-label="Delete Member"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {activeMember && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">
                          {uiLang === 'fa' ? 'پروفیل استاندارد' : 'Profile'}
                        </span>
                        <select
                          value={activeMember.sectionName || 'custom'}
                          onChange={(e) => {
                            const prof = SECTION_PROFILES.find((p) => p.id === e.target.value);
                            if (prof) {
                              updateMember(activeMember.id, {
                                sectionName: prof.id,
                                A_cm2: prof.A_cm2,
                                I_cm4: prof.I_cm4,
                                h_mm: prof.h_mm,
                                E_GPa: prof.E_GPa,
                                fy_MPa: prof.fy_MPa,
                              });
                            } else {
                              updateMember(activeMember.id, { sectionName: 'custom' });
                            }
                          }}
                          className="w-full px-1.5 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700"
                        >
                          <option value="custom">{uiLang === 'fa' ? 'سفارشی' : 'Custom'}</option>
                          {SECTION_PROFILES.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">{uiLang === 'fa' ? 'نوع عضو' : 'Behavior'}</span>
                        <select
                          value={activeMember.kind}
                          onChange={(e) =>
                            updateMember(activeMember.id, {
                              kind: e.target.value as 'frame' | 'truss',
                            })
                          }
                          className="w-full px-1.5 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700"
                        >
                          <option value="frame">{uiLang === 'fa' ? 'قابی (خمشی)' : 'Frame'}</option>
                          <option value="truss">{uiLang === 'fa' ? 'خرپایی (محوری)' : 'Truss'}</option>
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">w₁ (kN/m)</span>
                        <input
                          type="number"
                          step="2"
                          dir="ltr"
                          value={activeMember.wGrav_kNm}
                          onChange={(e) => {
                            const val = Number(e.target.value) || 0;
                            const syncEnd = activeMember.wEnd_kNm === undefined || activeMember.wEnd_kNm === activeMember.wGrav_kNm;
                            updateMember(activeMember.id, {
                              wGrav_kNm: val,
                              ...(syncEnd ? { wEnd_kNm: val } : {}),
                            });
                          }}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">w₂ (kN/m)</span>
                        <input
                          type="number"
                          step="2"
                          dir="ltr"
                          value={activeMember.wEnd_kNm ?? activeMember.wGrav_kNm}
                          onChange={(e) => updateMember(activeMember.id, { wEnd_kNm: Number(e.target.value) || 0 })}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">{uiLang === 'fa' ? 'جهت w' : 'Dir w'}</span>
                        <select
                          value={activeMember.wDir || 'gravity'}
                          onChange={(e) => updateMember(activeMember.id, { wDir: e.target.value as LoadDirection })}
                          className="w-full px-1 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700"
                        >
                          <option value="gravity">{uiLang === 'fa' ? 'ثقلی ↓' : 'Gravity'}</option>
                          <option value="global_x">{uiLang === 'fa' ? 'افقی →' : 'Lateral'}</option>
                          <option value="local_n">{uiLang === 'fa' ? 'عمود ⊥' : 'Normal'}</option>
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">P (kN)</span>
                        <input
                          type="number"
                          step="5"
                          dir="ltr"
                          value={activeMember.pGrav_kN}
                          onChange={(e) => updateMember(activeMember.id, { pGrav_kN: Number(e.target.value) || 0 })}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">a/L (P)</span>
                        <input
                          type="number"
                          step="0.05"
                          min="0.05"
                          max="0.95"
                          dir="ltr"
                          value={activeMember.pRatio}
                          onChange={(e) => updateMember(activeMember.id, { pRatio: Math.min(0.95, Math.max(0.05, Number(e.target.value) || 0.5)) })}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">M₀ (kN·m)</span>
                        <input
                          type="number"
                          step="5"
                          dir="ltr"
                          value={activeMember.m0_kNm ?? 0}
                          onChange={(e) => updateMember(activeMember.id, { m0_kNm: Number(e.target.value) || 0 })}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">a/L (M₀)</span>
                        <input
                          type="number"
                          step="0.05"
                          min="0.05"
                          max="0.95"
                          dir="ltr"
                          value={activeMember.mRatio ?? 0.5}
                          onChange={(e) => updateMember(activeMember.id, { mRatio: Math.min(0.95, Math.max(0.05, Number(e.target.value) || 0.5)) })}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">E (GPa)</span>
                        <input
                          type="number"
                          step="10"
                          dir="ltr"
                          value={activeMember.E_GPa}
                          onChange={(e) => updateMember(activeMember.id, { E_GPa: Number(e.target.value) || 200 })}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">A (cm²)</span>
                        <input
                          type="number"
                          step="5"
                          dir="ltr"
                          value={activeMember.A_cm2}
                          onChange={(e) => updateMember(activeMember.id, { A_cm2: Number(e.target.value) || 10 })}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">I (cm⁴)</span>
                        <input
                          type="number"
                          step="500"
                          dir="ltr"
                          value={activeMember.I_cm4}
                          onChange={(e) => updateMember(activeMember.id, { I_cm4: Number(e.target.value) || 100 })}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">h (mm)</span>
                        <input
                          type="number"
                          step="20"
                          dir="ltr"
                          value={activeMember.h_mm ?? 240}
                          onChange={(e) => updateMember(activeMember.id, { h_mm: Number(e.target.value) || 240 })}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-slate-500">fy (MPa)</span>
                        <input
                          type="number"
                          step="10"
                          dir="ltr"
                          value={activeMember.fy_MPa ?? 240}
                          onChange={(e) => updateMember(activeMember.id, { fy_MPa: Number(e.target.value) || 240 })}
                          className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-[#111D22] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                        />
                      </label>
                    </div>

                    {activeMember.kind === 'frame' && (
                      <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-slate-600 dark:text-slate-300">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={activeMember.releaseStart}
                            onChange={(e) => updateMember(activeMember.id, { releaseStart: e.target.checked })}
                            className="accent-teal-700"
                          />
                          <span>{uiLang === 'fa' ? 'مفصل ابتدا (M₁=0)' : 'Hinge Start'}</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={activeMember.releaseEnd}
                            onChange={(e) => updateMember(activeMember.id, { releaseEnd: e.target.checked })}
                            className="accent-teal-700"
                          />
                          <span>{uiLang === 'fa' ? 'مفصل انتها (M₂=0)' : 'Hinge End'}</span>
                        </label>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {inspectorTab === 'member_diag' && activeMemberResult && (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-800 dark:text-white">
                  {uiLang === 'fa' ? 'بررسی مقطعی عضو' : 'Section Probe'} {activeMemberResult.label}
                </span>
                <select
                  value={activeMemberResult.memberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="px-2 py-1 rounded bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                >
                  {solved.memberResults.map((mr) => (
                    <option key={mr.memberId} value={mr.memberId}>
                      {mr.label} ({mr.length_m.toFixed(2)} m)
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex justify-between font-mono-tabular">
                  <span>{uiLang === 'fa' ? 'مکان مقطع s' : 'Position s'}</span>
                  <span dir="ltr" className="font-bold text-teal-700 dark:text-teal-400">
                    {(probeStation?.s ?? 0).toFixed(2)} / {activeMemberResult.length_m.toFixed(2)} m
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={probeRatio}
                  onChange={(e) => setProbeRatio(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                {probeStation && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono-tabular">
                    <div>
                      <div className="text-[10px] text-slate-500">N(s)</div>
                      <div className="font-bold text-teal-700 dark:text-teal-400">{probeStation.N_kN.toFixed(2)} kN</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">V(s)</div>
                      <div className="font-bold text-sky-600 dark:text-sky-400">{probeStation.V_kN.toFixed(2)} kN</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">M(s)</div>
                      <div className="font-bold text-rose-600 dark:text-rose-400">{probeStation.M_kNm.toFixed(2)} kN·m</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">σ_max(s)</div>
                      <div className="font-bold text-slate-900 dark:text-white">{probeStation.sigmaMax_MPa.toFixed(1)} MPa</div>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5">
                <svg viewBox="0 0 340 165" className="w-full h-40 select-none">
                  {(() => {
                    const L = Math.max(0.01, activeMemberResult.length_m);
                    const maxV = Math.max(1e-3, activeMemberResult.maxAbsV_kN);
                    const maxM = Math.max(1e-3, activeMemberResult.maxAbsM_kNm);
                    const x0 = 36;
                    const x1 = 318;
                    const mapX = (s: number) => x0 + (s / L) * (x1 - x0);
                    const vZero = 44;
                    const mZero = 118;
                    const vPts = activeMemberResult.stations.map((st) => `${mapX(st.s).toFixed(1)},${(vZero - (st.V_kN / maxV) * 28).toFixed(1)}`).join(' ');
                    const mPts = activeMemberResult.stations.map((st) => `${mapX(st.s).toFixed(1)},${(mZero + (st.M_kNm / maxM) * 30).toFixed(1)}`).join(' ');
                    const pxProbe = mapX(probeStation?.s ?? 0);
                    return (
                      <>
                        <line x1={x0} y1={vZero} x2={x1} y2={vZero} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
                        <line x1={x0} y1={mZero} x2={x1} y2={mZero} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
                        <polygon points={`${x0},${vZero} ${vPts} ${x1},${vZero}`} className="fill-sky-500/20 stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.8" />
                        <polygon points={`${x0},${mZero} ${mPts} ${x1},${mZero}`} className="fill-rose-500/20 stroke-rose-600 dark:stroke-rose-400" strokeWidth="1.8" />
                        <line x1={pxProbe} y1={10} x2={pxProbe} y2={152} className="stroke-amber-500" strokeWidth="1.5" strokeDasharray="3 2" />
                        <text x="8" y={vZero + 3} className="fill-sky-700 dark:fill-sky-400 font-mono-tabular text-[10px] font-bold">V</text>
                        <text x="8" y={mZero + 3} className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold">M</text>
                        <text x="177" y="158" textAnchor="middle" className="fill-slate-500 font-mono-tabular text-[9px]">
                          s = 0 .. {L.toFixed(2)} m · |V|max = {activeMemberResult.maxAbsV_kN.toFixed(1)} kN · |M|max = {activeMemberResult.maxAbsM_kNm.toFixed(1)} kN·m
                        </text>
                      </>
                    );
                  })()}
                </svg>
              </div>
            </div>
          )}

          {inspectorTab === 'nodes_table' && solved.ok && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-1 text-start">{uiLang === 'fa' ? 'گره' : 'Node'}</th>
                    <th className="py-2 px-1 text-end" dir="ltr">ux</th>
                    <th className="py-2 px-1 text-end" dir="ltr">uy</th>
                    <th className="py-2 px-1 text-end" dir="ltr">Rx</th>
                    <th className="py-2 px-1 text-end" dir="ltr">Ry</th>
                    <th className="py-2 px-1 text-end" dir="ltr">Mz</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono-tabular">
                  {model.nodes.map((n) => {
                    const nr = solved.nodeResults[n.id];
                    return (
                      <tr key={n.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2 px-1 font-bold text-slate-800 dark:text-slate-200">{n.label}</td>
                        <td className="py-2 px-1 text-end" dir="ltr">{nr.ux_mm.toFixed(2)}</td>
                        <td className="py-2 px-1 text-end" dir="ltr">{nr.uy_mm.toFixed(2)}</td>
                        <td className="py-2 px-1 text-end text-teal-700 dark:text-teal-400" dir="ltr">
                          {Math.abs(nr.rx_kN) > 1e-3 ? nr.rx_kN.toFixed(1) : '—'}
                        </td>
                        <td className="py-2 px-1 text-end text-teal-700 dark:text-teal-400" dir="ltr">
                          {Math.abs(nr.ry_kN) > 1e-3 ? nr.ry_kN.toFixed(1) : '—'}
                        </td>
                        <td className="py-2 px-1 text-end text-amber-600 dark:text-amber-400" dir="ltr">
                          {Math.abs(nr.rmz_kNm) > 1e-3 ? nr.rmz_kNm.toFixed(1) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {inspectorTab === 'members_table' && solved.ok && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-1 text-start">{uiLang === 'fa' ? 'عضو' : 'Mem'}</th>
                    <th className="py-2 px-1 text-end" dir="ltr">|N|</th>
                    <th className="py-2 px-1 text-end" dir="ltr">|V|</th>
                    <th className="py-2 px-1 text-end" dir="ltr">|M|</th>
                    <th className="py-2 px-1 text-end" dir="ltr">Ratio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono-tabular">
                  {solved.memberResults.map((mr) => (
                    <tr key={mr.memberId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2 px-1 font-bold text-slate-800 dark:text-slate-200">{mr.label}</td>
                      <td className="py-2 px-1 text-end text-teal-700 dark:text-teal-400" dir="ltr">{mr.maxAbsN_kN.toFixed(1)}</td>
                      <td className="py-2 px-1 text-end text-sky-600 dark:text-sky-400" dir="ltr">{mr.maxAbsV_kN.toFixed(1)}</td>
                      <td className="py-2 px-1 text-end text-rose-600 dark:text-rose-400" dir="ltr">{mr.maxAbsM_kNm.toFixed(1)}</td>
                      <td
                        className={`py-2 px-1 text-end font-bold ${
                          mr.utilizationPct > 100
                            ? 'text-rose-600 dark:text-rose-400'
                            : mr.utilizationPct > 75
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                        dir="ltr"
                      >
                        {mr.utilizationPct.toFixed(0)}% {mr.utilizationPct > 100 ? 'OVER' : 'OK'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {inspectorTab === 'equations' && (
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
                <Sigma className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <span>
                  {uiLang === 'fa'
                    ? 'ماتریس سختی المان قاب و بارهای متمرکز / ذوزنقه‌ای'
                    : '2D Frame Stiffness Matrix & Work-Equivalent Nodal Loads'}
                </span>
              </div>
              <div dir="ltr" className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-3 overflow-x-auto text-teal-800 dark:text-teal-300">
                <TextbookMath
                  expr={`[K^{(e)}] = [T]^T [k^{(e)}]_{\\text{local}} [T] \\;,\\quad \\sigma_{\\max} = \\dfrac{|N|}{A} + \\dfrac{|M|\\,(h/2)}{I} \\le f_y`}
                  displayMode
                  size="sm"
                />
              </div>
              <div dir="ltr" className="bg-slate-50 dark:bg-[#0D171B] border border-slate-200 dark:border-slate-800 rounded-xl p-3 overflow-x-auto text-slate-800 dark:text-slate-200">
                <TextbookMath
                  expr={`r_{v1}^{(M_0)} = +\\dfrac{6 M_0 a b}{L^3} \\;,\\quad r_{\\theta 1}^{(M_0)} = \\dfrac{M_0 b(2a - b)}{L^2}`}
                  displayMode
                  size="sm"
                />
              </div>
              <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
                <RichMathText
                  text={
                    uiLang === 'fa'
                      ? 'علاوه بر بارهای گسترده خطی ($w_1 \\to w_2$) و نقطه‌ای ($P$)، ممان متمرکز $M_0$ روی دهانه نیز با فرمول دقیق هرمی‌تی تبدیل و در نمودار $M(s)$ با پرش دقیق نمایش داده می‌شود.'
                      : 'In addition to linear distributed loads ($w_1 \\to w_2$) and point forces ($P$), concentrated member moments $M_0$ use exact Hermite fixed-end actions.'
                  }
                />
              </div>
            </div>
          )}

          {inspectorTab !== 'equations' && (
            <div dir="ltr" className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-center overflow-x-auto text-teal-800 dark:text-teal-300">
              <TextbookMath
                expr={`[K]_{ff}\\,\\{d_f\\} = \\{F_f\\} + \\{F_{\\text{eq},f}\\} \\;\\;\\longrightarrow\\;\\; \\sigma_{\\max} = \\dfrac{|N|}{A} + \\dfrac{|M|\\,c}{I}`}
                size="sm"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
