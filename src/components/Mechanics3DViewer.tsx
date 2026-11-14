import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { DiagramType } from '../data/module_specs';
import type { LangMode } from './ChapterSandbox';
import { DiagramSubVariant, resolveSubVariant } from './EngineeringDiagram';
import { Eye, EyeOff, Grid, Layers, Pause, Play, RotateCcw, X } from 'lucide-react';

export type Mode3D =
  | 'beam'
  | 'torsion'
  | 'axial'
  | 'vessel'
  | 'stress_cube'
  | 'pin_clevis'
  | 'punch_shear'
  | 'shear_key'
  | 'inclined_cut'
  | 'truss'
  | 'lever_rods'
  | 'gear_train'
  | 'eccentric_frame'
  | 'combined_3d';

export function mapDiagramTo3DMode(diagram: DiagramType, modKey?: string): Mode3D {
  const sv = resolveSubVariant(diagram, modKey);
  if (sv === 'pin_single' || sv === 'pin_double' || sv === 'bolted_flange' || sv === 'bolted_splice') {
    return 'pin_clevis';
  }
  if (sv === 'punch_shear') return 'punch_shear';
  if (sv === 'shear_key_gear') return 'shear_key';
  if (sv === 'inclined_plane') return 'inclined_cut';
  if (
    sv === 'two_bar_truss' ||
    sv === 'three_bar_truss' ||
    sv === 'beam_strut_fs' ||
    sv === 'strain_truss' ||
    sv === 'strain_bars' ||
    sv === 'rotating_mechanism'
  ) {
    return 'truss';
  }
  if (sv === 'rigid_bar_rods' || sv === 'rigid_bar_opposing' || sv === 'right_angle_bar') {
    return 'lever_rods';
  }
  if (sv === 'gear_train_2' || sv === 'gear_train_3') return 'gear_train';
  if (
    sv === 'torsion_solid' ||
    sv === 'pipe_torsion' ||
    sv === 'compound_torsion' ||
    sv === 'power_shaft' ||
    sv === 'coaxial_torsion'
  ) {
    return 'torsion';
  }
  if (sv === 'c_clamp' || sv === 'corbel_bracket' || sv === 'tree_bending' || sv === 'jib_crane') {
    return 'eccentric_frame';
  }
  if (
    sv === 'beam_diagrams' ||
    sv === 'centroid_t' ||
    sv === 'centroid_u' ||
    sv === 'beam_flexure_rect' ||
    sv === 'beam_flexure_w' ||
    sv === 'composite_beam' ||
    sv === 'transverse_shear_rect' ||
    sv === 'transverse_shear_tee' ||
    sv === 'box_beam_nails' ||
    sv === 'u_beam_nails' ||
    sv === 'back_channels' ||
    sv === 'cantilever_deflection' ||
    sv === 'overhang_deflection' ||
    sv === 'simple_deflection' ||
    sv === 'indeterminate_beam'
  ) {
    return 'beam';
  }
  if (
    sv === 'spherical_vessel' ||
    sv === 'cylindrical_vessel' ||
    sv === 'helical_weld' ||
    sv === 'tank_strain_gage'
  ) {
    return 'vessel';
  }
  if (
    sv === 'stress_element' ||
    sv === 'mohr_circle' ||
    sv === 'strain_rosette_arms' ||
    sv === 'strain_mohr' ||
    sv === 'shear_strain_plate' ||
    sv === 'inertia_mohr'
  ) {
    return 'stress_cube';
  }
  if (
    sv === 'combined_cyl_shaft' ||
    sv === 'combined_t_beam' ||
    sv === 'combined_rect_tube' ||
    sv === 'combined_w_beam' ||
    sv === 'combined_periscope'
  ) {
    return 'combined_3d';
  }
  return 'axial';
}

interface Mechanics3DViewerProps {
  mode: Mode3D;
  diagram?: DiagramType;
  modKey?: string;
  params: Record<string, number>;
  langMode: LangMode;
  externalPhase?: number; // 0..1 when driven by parent timeline
  isDarkTheme?: boolean;
  onSelectMode?: (m: Mode3D) => void;
  showModeSwitcher?: boolean;
}

interface PartMeta {
  id: string;
  fa: string;
  en: string;
  faDesc: string;
  enDesc: string;
}

interface BuiltAssembly {
  disposeFns: Array<() => void>;
  update: (ctx: {
    dt: number;
    simClock: number;
    wave: number;
    params: Record<string, number>;
    showStress: boolean;
    showWire: boolean;
    explode: number;
    isAnimating: boolean;
  }) => void;
  inspectables: THREE.Object3D[];
}

// Module-scope reusable math helpers (zero per-frame GC allocations)
const _tmpColor = new THREE.Color();
const _tmpVec = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3(0, 0.25, 0);
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();

const GROUND_Y = -1.24;
const TARGET_CENTER = new THREE.Vector3(0, 0.25, 0);

function stressColorInto(normSigned: number, out: THREE.Color): THREE.Color {
  // normSigned in [-1..+1]: -1 = compression cobalt, 0 = neutral emerald/teal, +1 = tension crimson
  const clamped = Math.max(-1, Math.min(1, normSigned));
  if (clamped >= 0) {
    out.setRGB(
      0.06 + 0.87 * clamped,
      0.58 - 0.36 * clamped,
      0.53 - 0.28 * clamped
    );
  } else {
    const a = -clamped;
    out.setRGB(
      0.06 + 0.10 * a,
      0.58 - 0.19 * a,
      0.53 + 0.40 * a
    );
  }
  return out;
}

function disposeObjectTree(root: THREE.Object3D, includeShared = false) {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  root.traverse((obj) => {
    const meshLike = obj as THREE.Mesh | THREE.Line | THREE.LineSegments;
    if (meshLike.geometry && (includeShared || !meshLike.geometry.userData?.shared)) {
      geos.add(meshLike.geometry);
    }
    const rawMat = meshLike.material;
    if (rawMat) {
      const list = Array.isArray(rawMat) ? rawMat : [rawMat];
      list.forEach((m) => {
        if (m && (includeShared || !m.userData?.shared)) {
          mats.add(m);
        }
      });
    }
  });
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
}

function prepStressGeometry(geo: THREE.BufferGeometry): Float32Array {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const origPos = new Float32Array(pos.array);
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    colors[i * 3] = 0.06;
    colors[i * 3 + 1] = 0.58;
    colors[i * 3 + 2] = 0.53;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return origPos;
}

function makeInspectable(mesh: THREE.Mesh, meta: PartMeta, inspectables: THREE.Object3D[]) {
  if (mesh.material && !Array.isArray(mesh.material)) {
    const cloned = mesh.material.clone();
    cloned.userData = {
      shared: false,
      baseEmissive: cloned instanceof THREE.MeshStandardMaterial ? cloned.emissive.getHex() : 0x000000,
      baseEmissiveIntensity: cloned instanceof THREE.MeshStandardMaterial ? cloned.emissiveIntensity : 0,
    };
    mesh.material = cloned;
  }
  mesh.userData.partMeta = meta;
  inspectables.push(mesh);
}

function createForceArrow(mat: THREE.Material, shaftLen = 0.85): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, shaftLen, 14), mat);
  shaft.position.y = shaftLen * 0.5 + 0.25;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 14), mat);
  tip.rotation.x = Math.PI;
  tip.position.y = 0.14;
  g.add(shaft, tip);
  return g;
}

function createGroundedPedestal(
  x: number,
  z: number,
  topY: number,
  width: number,
  depth: number,
  mat: THREE.Material
): THREE.Mesh {
  const h = Math.max(0.12, topY - GROUND_Y);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, h, depth), mat);
  mesh.position.set(x, GROUND_Y + h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createWallColumn(
  x: number,
  topY: number,
  depth: number,
  mat: THREE.Material,
  boltMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const h = Math.max(0.5, topY - GROUND_Y);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.32, h, depth), mat);
  wall.position.set(x, GROUND_Y + h / 2, 0);
  wall.castShadow = true;
  wall.receiveShadow = true;
  g.add(wall);

  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, depth + 0.3), mat);
  foot.position.set(x, GROUND_Y + 0.06, 0);
  foot.receiveShadow = true;
  g.add(foot);

  if (boltMat) {
    const boltGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.38, 6);
    boltGeo.rotateZ(Math.PI / 2);
    [
      [topY - 0.3, depth * 0.34],
      [topY - 0.3, -depth * 0.34],
      [GROUND_Y + 0.55, depth * 0.34],
      [GROUND_Y + 0.55, -depth * 0.34],
    ].forEach(([by, bz]) => {
      const bolt = new THREE.Mesh(boltGeo, boltMat);
      bolt.position.set(x + 0.02, by, bz);
      g.add(bolt);
    });
  }
  return g;
}

function traceSubdividedPolygon(shape: THREE.Shape, pts: Array<[number, number]>, segSubdiv = 4) {
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    for (let s = 1; s <= segSubdiv; s++) {
      const f = s / segSubdiv;
      shape.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f);
    }
  }
}

function createExtrudedProfileBeam(
  profile: 't_section' | 'w_flange' | 'u_channel' | 'rect_tube',
  length: number,
  steps: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  if (profile === 't_section') {
    traceSubdividedPolygon(shape, [
      [-0.48, 0.34],
      [0.48, 0.34],
      [0.48, 0.18],
      [0.12, 0.18],
      [0.12, -0.34],
      [-0.12, -0.34],
      [-0.12, 0.18],
      [-0.48, 0.18],
    ], 4);
  } else if (profile === 'w_flange') {
    traceSubdividedPolygon(shape, [
      [-0.44, 0.36],
      [0.44, 0.36],
      [0.44, 0.22],
      [0.10, 0.22],
      [0.10, -0.22],
      [0.44, -0.22],
      [0.44, -0.36],
      [-0.44, -0.36],
      [-0.44, -0.22],
      [-0.10, -0.22],
      [-0.10, 0.22],
      [-0.44, 0.22],
    ], 3);
  } else if (profile === 'u_channel') {
    traceSubdividedPolygon(shape, [
      [-0.42, 0.34],
      [-0.24, 0.34],
      [-0.24, -0.18],
      [0.24, -0.18],
      [0.24, 0.34],
      [0.42, 0.34],
      [0.42, -0.34],
      [-0.42, -0.34],
    ], 4);
  } else {
    // rect_tube
    traceSubdividedPolygon(shape, [
      [-0.42, 0.34],
      [0.42, 0.34],
      [0.42, -0.34],
      [-0.42, -0.34],
    ], 5);
    const hole = new THREE.Path();
    hole.moveTo(-0.24, -0.18);
    hole.lineTo(0.24, -0.18);
    hole.lineTo(0.24, 0.18);
    hole.lineTo(-0.24, 0.18);
    hole.lineTo(-0.24, -0.18);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    steps,
    bevelEnabled: false,
  });
  geo.rotateY(Math.PI / 2);
  geo.translate(-length / 2, 0, 0);
  return geo;
}

function createSpurGearGeometry(
  pitchR: number,
  teeth: number,
  thickness: number,
  boreR: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const toothH = Math.min(0.16, (pitchR * 2 * Math.PI) / (teeth * 3.1));
  const outerR = pitchR + toothH * 0.58;
  const rootR = pitchR - toothH * 0.48;
  const stepAngle = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * stepAngle;
    const a1 = a0 + stepAngle * 0.18;
    const a2 = a0 + stepAngle * 0.32;
    const a3 = a0 + stepAngle * 0.54;
    const a4 = a0 + stepAngle * 0.68;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    steps: 1,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

function createHollowTubeGeometry(
  outerR: number,
  innerR: number,
  length: number,
  radialSegs: number,
  lengthSteps: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    steps: lengthSteps,
    curveSegments: radialSegs,
    bevelEnabled: false,
  });
  geo.rotateY(Math.PI / 2);
  geo.translate(-length / 2, 0, 0);
  return geo;
}

function alignRodBetween(rod: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
  _vDir.subVectors(b, a);
  const len = Math.max(0.001, _vDir.length());
  rod.position.copy(a).addScaledVector(_vDir, 0.5);
  _vDir.divideScalar(len);
  _quat.setFromUnitVectors(_vUp, _vDir);
  rod.quaternion.copy(_quat);
  rod.scale.set(1, len, 1);
}

const ASSEMBLY_TITLES: Record<Mode3D, { fa: string; en: string }> = {
  beam: { fa: 'تحلیل خمش و برش تیر سه‌بعدی', en: '3D Beam Flexure & Shear' },
  torsion: { fa: 'پیچش شفت و لوله جدارضخیم', en: '3D Shaft & Pipe Torsion' },
  axial: { fa: 'بارگذاری محوری، ترکیبی و حرارتی', en: '3D Axial, Coaxial & Thermal' },
  vessel: { fa: 'مخزن تحت فشار جدارنازک', en: '3D Thin-Walled Pressure Vessel' },
  stress_cube: { fa: 'المان تنش، کرنش و روزت', en: '3D Stress & Strain Rosette' },
  pin_clevis: { fa: 'اتصال پین و چنگکی (برش ساده/مضاعف)', en: '3D Pin Clevis & Bolted Joint' },
  punch_shear: { fa: 'برش پانچ ورق و ماتریس', en: '3D Punching Shear Die' },
  shear_key: { fa: 'خار برشی و توپی چرخ‌دنده', en: '3D Keyed Gear Hub Shear' },
  inclined_cut: { fa: 'تنش در صفحه مایل برش θ', en: '3D Oblique Section Plane θ' },
  truss: { fa: 'خرپای مفصلی و مکانیزم تغییرشکل', en: '3D Pin-Jointed Truss & Strain' },
  lever_rods: { fa: 'تیر صلب با میله‌های الاستیک', en: '3D Rigid Lever & Elastic Rods' },
  gear_train: { fa: 'قطار چرخ‌دنده‌های درگیر پیچشی', en: '3D Meshing Spur Gear Train' },
  eccentric_frame: { fa: 'بارگذاری خارج از مرکز (کلمپ C / جرثقیل)', en: '3D Eccentric C-Clamp / Crane' },
  combined_3d: { fa: 'بارگذاری ترکیبی سه‌بعدی (P + M + T)', en: '3D Combined Loading (P+M+T)' },
};

export const Mechanics3DViewer: React.FC<Mechanics3DViewerProps> = ({
  mode,
  diagram,
  modKey,
  params,
  langMode,
  externalPhase,
  isDarkTheme = false,
  onSelectMode,
  showModeSwitcher = false,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<boolean>(false);
  const [isAnimating, setIsAnimating] = useState<boolean>(true);
  const [showStressColors, setShowStressColors] = useState<boolean>(true);
  const [showWireframe, setShowWireframe] = useState<boolean>(false);
  const [explode, setExplode] = useState<number>(0);
  const [hudOpen, setHudOpen] = useState<boolean>(true);
  const [cameraPreset, setCameraPreset] = useState<'iso' | 'front' | 'top'>('iso');
  const [inspectedPart, setInspectedPart] = useState<PartMeta | null>(null);
  const [hoveredPart, setHoveredPart] = useState<PartMeta | null>(null);

  const subVariant: DiagramSubVariant = useMemo(
    () => (diagram ? resolveSubVariant(diagram, modKey) : 'axial_basic'),
    [diagram, modKey]
  );

  const resolvedMode: Mode3D = useMemo(
    () => (diagram ? mapDiagramTo3DMode(diagram, modKey) : mode),
    [diagram, modKey, mode]
  );

  // If user switches mode explicitly via Mode Switcher (Appendices mode), honor `mode` prop
  const activeMode: Mode3D = showModeSwitcher ? mode : resolvedMode;
  const activeVariant: DiagramSubVariant = showModeSwitcher
    ? mode === 'beam'
      ? 'beam_flexure_w'
      : mode === 'torsion'
      ? 'torsion_solid'
      : mode === 'vessel'
      ? 'cylindrical_vessel'
      : mode === 'stress_cube'
      ? 'stress_element'
      : mode === 'gear_train'
      ? 'gear_train_2'
      : mode === 'pin_clevis'
      ? 'pin_double'
      : mode === 'combined_3d'
      ? 'combined_cyl_shaft'
      : 'axial_basic'
    : subVariant;

  const sceneSpecKey = `${activeMode}|${activeVariant}`;

  const stateRef = useRef({
    activeMode,
    activeVariant,
    params,
    isAnimating,
    showStressColors,
    showWireframe,
    explode,
    isDarkTheme,
    cameraPreset,
    presetDirty: false,
    externalPhase,
    prevExternalPhase: externalPhase,
    pinnedId: '' as string,
    hoveredId: '' as string,
  });

  useEffect(() => {
    stateRef.current.activeMode = activeMode;
    stateRef.current.activeVariant = activeVariant;
    stateRef.current.params = params;
    stateRef.current.isAnimating = isAnimating;
    stateRef.current.showStressColors = showStressColors;
    stateRef.current.showWireframe = showWireframe;
    stateRef.current.explode = explode;
    stateRef.current.isDarkTheme = isDarkTheme;
    stateRef.current.externalPhase = externalPhase;
    stateRef.current.pinnedId = inspectedPart?.id || '';
    stateRef.current.hoveredId = hoveredPart?.id || '';
  }, [
    activeMode,
    activeVariant,
    params,
    isAnimating,
    showStressColors,
    showWireframe,
    explode,
    isDarkTheme,
    externalPhase,
    inspectedPart,
    hoveredPart,
  ]);

  useEffect(() => {
    stateRef.current.cameraPreset = cameraPreset;
    stateRef.current.presetDirty = true;
  }, [cameraPreset]);

  const rebuildFnRef = useRef<((m: Mode3D, v: DiagramSubVariant) => void) | null>(null);
  const builtKeyRef = useRef<string>('');

  // Rebuild active 3D assembly cleanly whenever module/variant changes without tearing down WebGL
  useEffect(() => {
    if (rebuildFnRef.current && builtKeyRef.current !== sceneSpecKey) {
      builtKeyRef.current = sceneSpecKey;
      setInspectedPart(null);
      setHoveredPart(null);
      rebuildFnRef.current(activeMode, activeVariant);
    }
  }, [sceneSpecKey, activeMode, activeVariant]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL guard
    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const glProbe = probeCanvas.getContext('webgl2');
      if (!glProbe) {
        isSoftwareGl = true;
      } else {
        const ext = glProbe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : glProbe.RENDERER;
        const gpu = String(glProbe.getParameter(param) || '');
        glProbe.getExtension('WEBGL_lose_context')?.loseContext();
        isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      }
    } catch {
      isSoftwareGl = true;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(220, container.clientHeight);
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.cursor = 'grab';

    const scene = new THREE.Scene();
    let appliedThemeDark = stateRef.current.isDarkTheme;
    const initBg = appliedThemeDark ? 0x0c161a : 0xf1f5f9;
    scene.background = new THREE.Color(initBg);
    scene.fog = new THREE.Fog(initBg, 14, 34);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(5.2, 3.1, 5.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.8;
    controls.maxDistance = 15;
    controls.target.copy(TARGET_CENTER);

    controls.addEventListener('start', () => {
      stateRef.current.presetDirty = false;
    });

    // 3-Point Warm/Cool Studio Rig
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.55);
    keyLight.position.set(6, 9, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 6.5;
    keyLight.shadow.camera.bottom = -6.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Grounded engineering workbench grid + shadow plane
    const gridHelper = new THREE.GridHelper(16, 24, 0x0d9488, 0x64748b);
    gridHelper.position.y = GROUND_Y - 0.01;
    const gridMats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.22;
    });
    scene.add(gridHelper);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.ShadowMaterial({ opacity: 0.17 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = GROUND_Y;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Shared Palette Materials (tagged userData.shared = true so per-assembly swap keeps them alive)
    const supportMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.78,
      roughness: 0.28,
    });
    const accentBrassMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.84,
      roughness: 0.22,
    });
    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      metalness: 0.82,
      roughness: 0.25,
    });
    const arrowMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.3,
      roughness: 0.4,
      emissive: 0x78350f,
      emissiveIntensity: 0.25,
    });
    const shearGlowMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      metalness: 0.2,
      roughness: 0.35,
      emissive: 0x991b1b,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    const sleeveGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      metalness: 0.15,
      roughness: 0.25,
      transparent: true,
      opacity: 0.46,
      side: THREE.DoubleSide,
    });
    const stressMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      metalness: 0.26,
      roughness: 0.42,
      wireframe: false,
    });
    const stressDoubleMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      metalness: 0.26,
      roughness: 0.42,
      side: THREE.DoubleSide,
      wireframe: false,
    });
    const neutralSteelMat = new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      metalness: 0.68,
      roughness: 0.24,
      wireframe: false,
    });
    const neutralDoubleMat = new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      metalness: 0.68,
      roughness: 0.24,
      side: THREE.DoubleSide,
      wireframe: false,
    });

    [
      supportMat,
      accentBrassMat,
      copperMat,
      arrowMat,
      shearGlowMat,
      sleeveGlassMat,
      stressMat,
      stressDoubleMat,
      neutralSteelMat,
      neutralDoubleMat,
    ].forEach((m) => {
      m.userData = { shared: true };
    });

    const modelRoot = new THREE.Group();
    scene.add(modelRoot);

    let activeAssembly: BuiltAssembly | null = null;
    let prevShowStress = stateRef.current.showStressColors;

    // -------------------------------------------------------------------------
    // COMPOSITE 3D ASSEMBLY BUILDER (14 distinct interactive engineering rigs)
    // -------------------------------------------------------------------------
    function buildAssembly(targetMode: Mode3D, variant: DiagramSubVariant): BuiltAssembly {
      const inspectables: THREE.Object3D[] = [];
      const disposeFns: Array<() => void> = [];
      const stressBindings: Array<{
        mesh: THREE.Mesh;
        mStress: THREE.MeshStandardMaterial;
        mNeutral: THREE.MeshStandardMaterial;
      }> = [];

      const bindStressMesh = (mesh: THREE.Mesh, doubleSide = false) => {
        if (mesh.material && !Array.isArray(mesh.material) && mesh.material.userData?.shared === false) {
          mesh.material.dispose();
        }
        const mStress = (doubleSide ? stressDoubleMat : stressMat).clone();
        const mNeutral = (doubleSide ? neutralDoubleMat : neutralSteelMat).clone();
        mStress.userData = { shared: false, baseEmissive: 0x000000, baseEmissiveIntensity: 0 };
        mNeutral.userData = { shared: false, baseEmissive: 0x000000, baseEmissiveIntensity: 0 };
        mesh.material = stateRef.current.showStressColors ? mStress : mNeutral;
        disposeFns.push(() => {
          mStress.dispose();
          mNeutral.dispose();
        });
        stressBindings.push({ mesh, mStress, mNeutral });
      };

      const syncStressMats = (showStress: boolean, showWire: boolean) => {
        stressMat.wireframe = showWire;
        stressDoubleMat.wireframe = showWire;
        neutralSteelMat.wireframe = showWire;
        neutralDoubleMat.wireframe = showWire;
        if (prevShowStress !== showStress) {
          prevShowStress = showStress;
        }
        stressBindings.forEach(({ mesh, mStress, mNeutral }) => {
          mStress.wireframe = showWire;
          mNeutral.wireframe = showWire;
          const desired = showStress ? mStress : mNeutral;
          if (mesh.material !== desired) mesh.material = desired;
        });
      };

      // =====================================================================
      // 1. BEAM BENDING ASSEMBLY (Rect, T, W-Flange, U-Channel, Box Nails, Composite, Cantilever, Overhang, Propped)
      // =====================================================================
      if (targetMode === 'beam') {
        const isCantilever = variant === 'cantilever_deflection';
        const isOverhang = variant === 'overhang_deflection';
        const isPropped = variant === 'indeterminate_beam';
        const isComposite = variant === 'composite_beam';
        const isBoxNails = variant === 'box_beam_nails';
        const isT = variant === 'centroid_t' || variant === 'transverse_shear_tee';
        const isW = variant === 'beam_flexure_w';
        const isU =
          variant === 'centroid_u' || variant === 'u_beam_nails' || variant === 'back_channels';

        const beamCenterY = 0.28;
        const len = 5.4;

        let beamGeo: THREE.BufferGeometry;
        if (isT) beamGeo = createExtrudedProfileBeam('t_section', len, 40);
        else if (isW) beamGeo = createExtrudedProfileBeam('w_flange', len, 40);
        else if (isU) beamGeo = createExtrudedProfileBeam('u_channel', len, 40);
        else if (isComposite) beamGeo = new THREE.BoxGeometry(len, 0.36, 0.72, 40, 4, 4);
        else beamGeo = new THREE.BoxGeometry(len, 0.56, 0.72, 40, 6, 4);

        const origPos = prepStressGeometry(beamGeo);
        const beamMesh = new THREE.Mesh(beamGeo, stressMat);
        beamMesh.position.y = isComposite ? beamCenterY - 0.1 : beamCenterY;
        beamMesh.castShadow = true;
        makeInspectable(
          beamMesh,
          {
            id: 'beam_body',
            fa: isT ? 'تیر مقطع T' : isW ? 'تیر بال‌پهن W' : isU ? 'ناودانی U' : isComposite ? 'هسته فولادی تیر مرکب' : 'بدنه تیر خمشی',
            en: isT ? 'T-Section Beam' : isW ? 'W-Flange I-Beam' : isU ? 'U-Channel Beam' : isComposite ? 'Composite Steel Core' : 'Elastic Beam Body',
            faDesc: 'الیاف بالایی زیر فشار (آبی) و الیاف کششی پایین (قرمز) متناسب با لنگر خمشی M(x).',
            enDesc: 'Top compression (blue) and bottom tension (red) proportional to bending moment M(x).',
          },
          inspectables
        );
        // Keep stress switching cleanly via cloned inspectable OR direct stressBindings
        bindStressMesh(beamMesh);
        modelRoot.add(beamMesh);

        // Optional Composite Top Plate or Box Nails
        let topPlateMesh: THREE.Mesh | null = null;
        let topPlateOrig: Float32Array | null = null;
        const nailMeshes: THREE.Mesh[] = [];

        if (isComposite) {
          const topGeo = new THREE.BoxGeometry(len, 0.22, 0.72, 40, 3, 4);
          topPlateOrig = prepStressGeometry(topGeo);
          topPlateMesh = new THREE.Mesh(topGeo, accentBrassMat);
          topPlateMesh.position.y = beamCenterY + 0.21;
          topPlateMesh.castShadow = true;
          makeInspectable(
            topPlateMesh,
            {
              id: 'comp_plate',
              fa: 'لایه برنجی/آلومینیومی بالایی',
              en: 'Bonded Upper Brass Plate',
              faDesc: 'با نسبت مدول n = E₂/E₁ در تحلیل سطح مقطع معادل تبدیل می‌شود.',
              enDesc: 'Transformed by modular ratio n = E₂/E₁ across the bonded interface.',
            },
            inspectables
          );
          modelRoot.add(topPlateMesh);
        }

        if (isBoxNails || isU) {
          const nailGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.24, 10);
          for (let k = -4; k <= 4; k++) {
            const nail = new THREE.Mesh(nailGeo, accentBrassMat);
            nail.position.set(k * 0.55, beamCenterY + 0.34, 0.26);
            modelRoot.add(nail);
            nailMeshes.push(nail);
          }
        }

        // Grounded Supports
        if (isCantilever || isPropped) {
          const wall = createWallColumn(-2.85, 1.35, 1.4, supportMat, accentBrassMat);
          modelRoot.add(wall);
        }
        if (!isCantilever && !isPropped) {
          const pinX = -2.45;
          const pinCone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 4), supportMat);
          pinCone.rotation.y = Math.PI / 4;
          pinCone.position.set(pinX, -0.22, 0);
          pinCone.castShadow = true;
          const pedL = createGroundedPedestal(pinX, 0, -0.42, 0.75, 0.95, supportMat);
          makeInspectable(
            pedL,
            {
              id: 'pin_supp',
              fa: 'تکیه‌گاه مفصلی (Pin)',
              en: 'Pinned Left Support',
              faDesc: 'ممانعت از جابجایی عمودی و افقی با آزادی دوران.',
              enDesc: 'Restrains vertical and horizontal translation; permits rotation.',
            },
            inspectables
          );
          modelRoot.add(pinCone, pedL);
        }
        if (!isCantilever) {
          const rollerX = isOverhang ? 1.15 : 2.45;
          const rollerCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.84, 20), accentBrassMat);
          rollerCyl.rotation.x = Math.PI / 2;
          rollerCyl.position.set(rollerX, -0.18, 0);
          const pedR = createGroundedPedestal(rollerX, 0, -0.36, 0.75, 0.95, supportMat);
          makeInspectable(
            pedR,
            {
              id: 'roller_supp',
              fa: isOverhang ? 'غلتک میانی (طره از راست)' : 'تکیه‌گاه غلتکی راست',
              en: isOverhang ? 'Interior Roller Support' : 'Right Roller Support',
              faDesc: 'تأمین عکس‌العمل قائم R_B در محل غلتک.',
              enDesc: 'Supplies vertical reaction R_B while permitting axial expansion.',
            },
            inspectables
          );
          modelRoot.add(rollerCyl, pedR);
        }

        // Load Arrows (Single point load or distributed array)
        const isDist = variant === 'beam_diagrams' || variant === 'simple_deflection';
        const arrows: THREE.Group[] = [];
        const arrowCount = isDist ? 5 : 1;
        for (let a = 0; a < arrowCount; a++) {
          const arr = createForceArrow(arrowMat, isDist ? 0.58 : 0.9);
          const ax = isDist ? -1.8 + a * 0.9 : isCantilever ? 2.45 : isOverhang ? 2.45 : 0;
          arr.position.set(ax, beamCenterY + 0.35, 0);
          modelRoot.add(arr);
          arrows.push(arr);
        }

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const P = p.P || p.M || p.w || 55;
            const amp = Math.min(0.68, (P / 85) * 0.48) * wave;
            const pos = beamGeo.attributes.position as THREE.BufferAttribute;
            const col = beamGeo.attributes.color as THREE.BufferAttribute;

            const shapeAt = (u: number) => {
              if (isCantilever) return u * u * (3 - u) * 0.5;
              if (isPropped) return u * u * (1 - u) * (0.45 + 0.55 * (1 - u)) * 5.2;
              if (isOverhang) {
                const rollerU = (1.15 + 2.7) / 5.4;
                if (u <= rollerU) {
                  const s = u / rollerU;
                  return 0.45 * Math.sin(Math.PI * s) - 0.18 * s * (1 - s);
                }
                const ov = (u - rollerU) / (1 - rollerU);
                return ov * ov * 1.15;
              }
              return 16 * (u * u * (1 - u) * (1 - u));
            };

            const momentAt = (u: number) => {
              if (isCantilever) return -(1 - u);
              if (isOverhang) {
                const rollerU = (1.15 + 2.7) / 5.4;
                return u < rollerU ? 0.5 * Math.sin(Math.PI * (u / rollerU)) - 0.5 * (u / rollerU) : -(1 - u) * 1.4;
              }
              if (isPropped) return (1 - u) * 1.1 - 0.45;
              return 1 - Math.abs(u - 0.5) * 2;
            };

            for (let i = 0; i < pos.count; i++) {
              const ox = origPos[i * 3];
              const oy = origPos[i * 3 + 1];
              const oz = origPos[i * 3 + 2];
              const u = Math.max(0, Math.min(1, (ox + len / 2) / len));
              const dy = -amp * shapeAt(u);
              const u2 = Math.min(1, u + 0.01);
              const slope = (shapeAt(u2) - shapeAt(u)) / 0.01;
              pos.setXYZ(i, ox - oy * (-amp * slope * 0.12), oy + dy, oz);

              if (showStress) {
                const signed = (-oy / 0.34) * momentAt(u) * (0.4 + 0.6 * wave);
                stressColorInto(signed, _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
            }
            pos.needsUpdate = true;
            if (showStress) col.needsUpdate = true;
            beamGeo.computeVertexNormals();

            if (topPlateMesh && topPlateOrig) {
              const tPos = topPlateMesh.geometry.attributes.position as THREE.BufferAttribute;
              for (let i = 0; i < tPos.count; i++) {
                const ox = topPlateOrig[i * 3];
                const oy = topPlateOrig[i * 3 + 1];
                const oz = topPlateOrig[i * 3 + 2];
                const u = Math.max(0, Math.min(1, (ox + len / 2) / len));
                tPos.setXYZ(i, ox, oy - amp * shapeAt(u) + ex * 0.55, oz);
              }
              tPos.needsUpdate = true;
              topPlateMesh.geometry.computeVertexNormals();
            }

            nailMeshes.forEach((n) => {
              const u = Math.max(0, Math.min(1, (n.position.x + len / 2) / len));
              n.position.y = beamCenterY + 0.34 - amp * shapeAt(u) + ex * 0.45;
            });

            arrows.forEach((arr) => {
              const u = Math.max(0, Math.min(1, (arr.position.x + len / 2) / len));
              arr.position.y = beamCenterY + 0.42 - amp * shapeAt(u) + ex * 0.55;
            });
          },
        };
      }

      // =====================================================================
      // 2. PIN CLEVIS & BOLTED JOINTS (Single Shear, Double Shear, Bolted Splice)
      // =====================================================================
      if (targetMode === 'pin_clevis') {
        const isDouble = variant === 'pin_double' || variant === 'bolted_splice';
        const isBolted = variant === 'bolted_flange' || variant === 'bolted_splice';

        const wall = createWallColumn(-2.65, 1.35, 1.8, supportMat);
        modelRoot.add(wall);

        const rightPlateGeo = new THREE.BoxGeometry(2.6, 0.36, 1.15, 14, 2, 4);
        const rightOrig = prepStressGeometry(rightPlateGeo);
        const rightPlate = new THREE.Mesh(rightPlateGeo, stressMat);
        rightPlate.position.set(1.1, isDouble ? 0.3 : 0.48, 0);
        rightPlate.castShadow = true;
        makeInspectable(
          rightPlate,
          {
            id: 'clevis_tongue',
            fa: 'تسمه کششی متحرک',
            en: 'Pulling Tongue Plate',
            faDesc: 'نیروی کششی P را به مقطع پین یا پیچ‌ها منتقل می‌کند (کنترل تنش تکیه‌گاهی σ_b).',
            enDesc: 'Transfers tensile force P onto the pin bore (bearing stress σ_b).',
          },
          inspectables
        );
        bindStressMesh(rightPlate);
        modelRoot.add(rightPlate);

        const forkUpper = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.28, 1.15), supportMat);
        const forkLower = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.28, 1.15), supportMat);
        forkLower.position.set(-1.1, isDouble ? -0.1 : 0.1, 0);
        makeInspectable(
          forkLower,
          {
            id: 'clevis_fork',
            fa: isDouble ? 'چنگک دوشاخه بالایی و پایینی' : 'صفحه پایینی مفصل',
            en: isDouble ? 'Upper & Lower Clevis Forks' : 'Lower Lap Plate',
            faDesc: isDouble
              ? 'در برش مضاعف نیروی P بین دو صفحه بالایی و پایینی تقسیم می‌شود (τ = P/2A).'
              : 'در برش ساده تمام نیروی P از یک صفحه مشترک عبور می‌کند (τ = P/A).',
            enDesc: isDouble
              ? 'Double shear splits load P equally across top and bottom prongs (τ = P/2A).'
              : 'Single shear transfers entire load P across one shear plane (τ = P/A).',
          },
          inspectables
        );
        modelRoot.add(forkLower);
        if (isDouble) {
          forkUpper.position.set(-1.1, 0.7, 0);
          modelRoot.add(forkUpper);
        }

        // Pin or 4-Bolt Pattern
        const pins: THREE.Mesh[] = [];
        const boltOffsets = isBolted
          ? [
              [-0.28, 0.28],
              [-0.28, -0.28],
              [0.28, 0.28],
              [0.28, -0.28],
            ]
          : [[0, 0]];
        const pinR = isBolted ? 0.11 : 0.23;
        const pinH = isDouble ? 1.32 : 0.92;

        boltOffsets.forEach(([px, pz], idx) => {
          const pin = new THREE.Mesh(new THREE.CylinderGeometry(pinR, pinR, pinH, 20), accentBrassMat);
          pin.position.set(px, 0.3, pz);
          pin.castShadow = true;
          if (idx === 0) {
            makeInspectable(
              pin,
              {
                id: 'shear_pin',
                fa: isBolted ? 'پیچ‌های برشی اتصال' : 'پین استوانه‌ای برشی',
                en: isBolted ? 'Shear Bolt Pattern' : 'Cylindrical Shear Pin',
                faDesc: isDouble
                  ? 'دارای دو سطح مقطع برشی فعال؛ هر مقطع P/2 را تحمل می‌کند.'
                  : 'تنها یک سطح مقطع برشی فعال تحت کل نیروی P.',
                enDesc: isDouble
                  ? 'Two active shear planes; each cross-section carries P/2.'
                  : 'Single active shear cross-section carrying full load P.',
              },
              inspectables
            );
          }
          modelRoot.add(pin);
          pins.push(pin);
        });

        // Glowing shear plane rings
        const ringGeo = new THREE.RingGeometry(0.12, 0.34, 24);
        ringGeo.rotateX(Math.PI / 2);
        const shearRing1 = new THREE.Mesh(ringGeo, shearGlowMat);
        shearRing1.position.set(0, isDouble ? 0.5 : 0.29, 0);
        modelRoot.add(shearRing1);

        let shearRing2: THREE.Mesh | null = null;
        if (isDouble) {
          shearRing2 = new THREE.Mesh(ringGeo, shearGlowMat);
          shearRing2.position.set(0, 0.1, 0);
          modelRoot.add(shearRing2);
        }

        const pullArr = createForceArrow(arrowMat, 0.85);
        pullArr.rotation.z = -Math.PI / 2;
        pullArr.position.set(2.55, isDouble ? 0.3 : 0.48, 0);
        modelRoot.add(pullArr);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const P = p.P || 55;
            const slide = Math.min(0.24, (P / 120) * 0.18) * wave;
            const rx = 1.1 + slide + ex * 0.45;
            rightPlate.position.set(rx, isDouble ? 0.3 : 0.48 + ex * 0.28, 0);
            forkLower.position.y = (isDouble ? -0.1 : 0.1) - ex * 0.28;
            if (isDouble) forkUpper.position.y = 0.7 + ex * 0.36;

            pins.forEach((pn) => {
              pn.position.y = 0.3 + ex * 1.15;
              pn.rotation.z = -slide * 0.35;
            });

            shearRing1.position.y = (isDouble ? 0.5 : 0.29) + ex * 0.18;
            if (shearRing2) shearRing2.position.y = 0.1 - ex * 0.15;
            pullArr.position.set(rx + 1.45, rightPlate.position.y, 0);

            if (showStress) {
              const col = rightPlateGeo.attributes.color as THREE.BufferAttribute;
              const pos = rightPlateGeo.attributes.position as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = rightOrig[i * 3];
                const bearPeak = ox < -0.6 ? 0.95 : 0.45;
                stressColorInto(bearPeak * (0.4 + 0.6 * wave), _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
              col.needsUpdate = true;
            }
          },
        };
      }

      // =====================================================================
      // 3. PUNCHING SHEAR DIE & SLUG
      // =====================================================================
      if (targetMode === 'punch_shear') {
        const dieGeo = createHollowTubeGeometry(1.75, 0.65, 0.95, 32, 2);
        dieGeo.rotateZ(Math.PI / 2);
        const dieMesh = new THREE.Mesh(dieGeo, supportMat);
        dieMesh.position.y = GROUND_Y + 0.48;
        dieMesh.castShadow = true;
        dieMesh.receiveShadow = true;
        makeInspectable(
          dieMesh,
          {
            id: 'punch_die',
            fa: 'قالب ماتریس زیرین',
            en: 'Circular Lower Die Block',
            faDesc: 'تکیه‌گاه پیرامونی ورق که اجازه می‌دهد قرص بریده شده به داخل حفره سقوط کند.',
            enDesc: 'Supports the outer plate annulus while allowing the sheared slug to drop.',
          },
          inspectables
        );
        modelRoot.add(dieMesh);

        const sheetGeo = new THREE.CylinderGeometry(1.68, 1.68, 0.24, 36, 4);
        const sheetOrig = prepStressGeometry(sheetGeo);
        const sheetMesh = new THREE.Mesh(sheetGeo, stressMat);
        sheetMesh.position.y = GROUND_Y + 1.08;
        sheetMesh.castShadow = true;
        makeInspectable(
          sheetMesh,
          {
            id: 'punch_plate',
            fa: 'ورق تحت پانچ',
            en: 'Target Sheet Plate',
            faDesc: 'تنش برشی روی سطح استوانه‌ای پیرامون سنبه متمرکز می‌شود: A_s = π d t.',
            enDesc: 'Shear stress concentrates along cylindrical perimeter wall A_s = π d t.',
          },
          inspectables
        );
        bindStressMesh(sheetMesh);
        modelRoot.add(sheetMesh);

        const punchMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.45, 28), accentBrassMat);
        punchMesh.position.y = 0.72;
        punchMesh.castShadow = true;
        makeInspectable(
          punchMesh,
          {
            id: 'punch_ram',
            fa: 'سنبه استوانه‌ای پانچ',
            en: 'Hardened Cylindrical Punch',
            faDesc: 'نیروی فشاری P را به دایره برش ورق اعمال می‌کند.',
            enDesc: 'Drives downward force P into the circular shear perimeter.',
          },
          inspectables
        );
        modelRoot.add(punchMesh);

        const slugMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 28), copperMat);
        slugMesh.position.y = GROUND_Y + 1.07;
        modelRoot.add(slugMesh);

        const shearCollar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.61, 0.61, 0.27, 28, 1, true),
          shearGlowMat
        );
        shearCollar.position.y = GROUND_Y + 1.08;
        modelRoot.add(shearCollar);

        const pArrow = createForceArrow(arrowMat, 0.85);
        pArrow.position.set(0, 1.5, 0);
        modelRoot.add(pArrow);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const P = p.P || 65;
            const stroke = Math.min(0.45, (P / 120) * 0.38) * wave;
            punchMesh.position.y = 0.72 - stroke + ex * 0.75;
            pArrow.position.y = punchMesh.position.y + 0.78;
            slugMesh.position.y = GROUND_Y + 1.06 - stroke * 1.15 - ex * 0.55;
            shearCollar.position.y = GROUND_Y + 1.08 - stroke * 0.4;

            if (showStress) {
              const col = sheetGeo.attributes.color as THREE.BufferAttribute;
              const pos = sheetGeo.attributes.position as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = sheetOrig[i * 3];
                const oz = sheetOrig[i * 3 + 2];
                const r = Math.hypot(ox, oz);
                const nearEdge = Math.exp(-Math.pow((r - 0.58) / 0.35, 2));
                stressColorInto(nearEdge * (0.35 + 0.65 * wave), _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
              col.needsUpdate = true;
            }
          },
        };
      }

      // =====================================================================
      // 4. SHEAR KEY & GEAR HUB
      // =====================================================================
      if (targetMode === 'shear_key') {
        const pedL = createGroundedPedestal(-2.0, 0, 0.15, 0.55, 1.1, supportMat);
        const pedR = createGroundedPedestal(2.0, 0, 0.15, 0.55, 1.1, supportMat);
        modelRoot.add(pedL, pedR);

        const shaftGeo = new THREE.CylinderGeometry(0.42, 0.42, 4.6, 26, 20);
        shaftGeo.rotateZ(Math.PI / 2);
        const shaftOrig = prepStressGeometry(shaftGeo);
        const shaft = new THREE.Mesh(shaftGeo, stressMat);
        shaft.position.y = 0.35;
        shaft.castShadow = true;
        bindStressMesh(shaft);
        modelRoot.add(shaft);

        const keyMesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.2, 0.22), accentBrassMat);
        keyMesh.position.set(0, 0.78, 0);
        keyMesh.castShadow = true;
        makeInspectable(
          keyMesh,
          {
            id: 'brass_key',
            fa: 'خار برشی مستطیلی (Key)',
            en: 'Rectangular Brass Shear Key',
            faDesc: 'گشتاور T را با برش افقی در میانه خار (A = b·L_key) به چرخ‌دنده منتقل می‌کند.',
            enDesc: 'Transmits shaft torque T via horizontal mid-plane shear area b·L.',
          },
          inspectables
        );
        modelRoot.add(keyMesh);

        const gearGeo = createSpurGearGeometry(1.22, 16, 0.85, 0.44);
        gearGeo.rotateY(Math.PI / 2);
        const gearMesh = new THREE.Mesh(gearGeo, supportMat);
        gearMesh.position.set(0, 0.35, 0);
        gearMesh.castShadow = true;
        makeInspectable(
          gearMesh,
          {
            id: 'keyed_gear',
            fa: 'توپی چرخ‌دنده شیاردار',
            en: 'Slotted Spur Gear Hub',
            faDesc: 'با اسلایدر «انفجار» چرخ‌دنده کنار رفته و خار برشی دیده می‌شود.',
            enDesc: 'Use Explode slider to slide gear axially and inspect seated keyway.',
          },
          inspectables
        );
        modelRoot.add(gearMesh);

        const shearZone = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.26), shearGlowMat);
        shearZone.rotation.x = Math.PI / 2;
        shearZone.position.set(0, 0.78, 0);
        modelRoot.add(shearZone);

        const tTorus = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.055, 10, 32, Math.PI * 1.25), arrowMat);
        tTorus.rotation.y = Math.PI / 2;
        tTorus.position.set(0, 0.35, 0);
        modelRoot.add(tTorus);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const rot = 0.25 * wave;
            gearMesh.position.x = ex * 1.35;
            gearMesh.rotation.x = rot;
            tTorus.position.x = gearMesh.position.x;
            tTorus.rotation.x = rot;
            keyMesh.rotation.x = rot * 0.6;
            if (showStress) {
              const col = shaftGeo.attributes.color as THREE.BufferAttribute;
              const pos = shaftGeo.attributes.position as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = shaftOrig[i * 3];
                const oy = shaftOrig[i * 3 + 1];
                const peak = Math.abs(ox) < 0.7 && oy > 0.2 ? 0.95 : 0.35;
                stressColorInto(peak * (0.4 + 0.6 * wave), _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
              col.needsUpdate = true;
            }
          },
        };
      }

      // =====================================================================
      // 5. INCLINED OBLIQUE PLANE CUT (θ slider updates real cut face!)
      // =====================================================================
      if (targetMode === 'inclined_cut') {
        const wall = createWallColumn(-2.65, 1.35, 1.6, supportMat, accentBrassMat);
        modelRoot.add(wall);

        const leftGeo = new THREE.BoxGeometry(2.3, 0.86, 0.86, 14, 6, 4);
        leftGeo.translate(-1.15, 0, 0);
        const leftOrig = prepStressGeometry(leftGeo);
        const leftMesh = new THREE.Mesh(leftGeo, stressMat);
        leftMesh.position.set(-0.05, 0.3, 0);
        leftMesh.castShadow = true;
        bindStressMesh(leftMesh);
        modelRoot.add(leftMesh);

        const rightGeo = new THREE.BoxGeometry(2.3, 0.86, 0.86, 14, 6, 4);
        rightGeo.translate(1.15, 0, 0);
        const rightOrig = prepStressGeometry(rightGeo);
        const rightMesh = new THREE.Mesh(rightGeo, stressMat);
        rightMesh.position.set(0.05, 0.3, 0);
        rightMesh.castShadow = true;
        makeInspectable(
          rightMesh,
          {
            id: 'oblique_wedge',
            fa: 'نیمه برش‌خورده مایل با زاویه θ',
            en: 'Oblique Section Wedge (Angle θ)',
            faDesc: 'سطح مقطع مایل A_θ = A₀/cosθ بوده و تنش عمودی و برشی توامان ایجاد می‌کند.',
            enDesc: 'Oblique face A_θ = A₀/cosθ develops simultaneous σ_θ and τ_θ.',
          },
          inspectables
        );
        bindStressMesh(rightMesh);
        modelRoot.add(rightMesh);

        const cutPlaneMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.05), shearGlowMat);
        cutPlaneMesh.rotation.y = Math.PI / 2;
        cutPlaneMesh.position.set(0, 0.3, 0);
        modelRoot.add(cutPlaneMesh);

        const normalArrow = createForceArrow(arrowMat, 0.65);
        const shearArrow = createForceArrow(copperMat, 0.55);
        modelRoot.add(normalArrow, shearArrow);

        const pullArr = createForceArrow(arrowMat, 0.8);
        pullArr.rotation.z = -Math.PI / 2;
        modelRoot.add(pullArr);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const thetaDeg = Math.max(-62, Math.min(62, p.theta ?? 30));
            const thetaRad = (thetaDeg * Math.PI) / 180;
            const tanT = Math.tan(thetaRad);
            const gap = 0.08 + 0.14 * wave + ex * 0.72;

            // Morph left & right halves cleanly along oblique cut at x=0
            const updateHalf = (geo: THREE.BufferGeometry, orig: Float32Array, isRight: boolean) => {
              const pos = geo.attributes.position as THREE.BufferAttribute;
              const col = geo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = orig[i * 3];
                const oy = orig[i * 3 + 1];
                const oz = orig[i * 3 + 2];
                // Weight skew = 1 right at x=0, 0 at far clamped/free end
                const w = Math.max(0, 1 - Math.abs(ox) / 2.3);
                const skewX = -oy * tanT * w;
                pos.setXYZ(i, ox + skewX, oy, oz);
                if (showStress) {
                  const sVal = (isRight && w > 0.75 ? 0.9 : 0.45) * (0.4 + 0.6 * wave);
                  stressColorInto(sVal, _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              geo.computeVertexNormals();
            };

            updateHalf(leftGeo, leftOrig, false);
            updateHalf(rightGeo, rightOrig, true);

            rightMesh.position.set(gap, 0.3 - ex * 0.15 * Math.sin(thetaRad), 0);
            cutPlaneMesh.position.set(gap * 0.5, 0.3, 0);
            cutPlaneMesh.rotation.set(0, Math.PI / 2, -thetaRad);
            cutPlaneMesh.scale.set(1, 1 / Math.max(0.35, Math.cos(thetaRad)), 1);

            normalArrow.position.set(gap * 0.5 + 0.15, 0.3, 0);
            normalArrow.rotation.z = -Math.PI / 2 + thetaRad;
            shearArrow.position.set(gap * 0.5, 0.3, 0.55);
            shearArrow.rotation.z = thetaRad;
            pullArr.position.set(2.5 + gap, 0.3, 0);
          },
        };
      }

      // =====================================================================
      // 6. PIN-JOINTED TRUSS & STRAIN LINKAGE
      // =====================================================================
      if (targetMode === 'truss') {
        const isThree = variant === 'three_bar_truss';
        const mast = createWallColumn(-2.35, 1.55, 1.15, supportMat, accentBrassMat);
        modelRoot.add(mast);

        const cylUnitGeo = new THREE.CylinderGeometry(0.11, 0.11, 1, 16);
        const makeRod = (colorHex: number, meta: PartMeta) => {
          const mat = new THREE.MeshStandardMaterial({
            color: colorHex,
            metalness: 0.5,
            roughness: 0.35,
          });
          const m = new THREE.Mesh(cylUnitGeo, mat);
          m.castShadow = true;
          makeInspectable(m, meta, inspectables);
          modelRoot.add(m);
          return m;
        };

        const topBar = makeRod(0xef4444, {
          id: 'truss_tension',
          fa: 'عضو کششی بالایی (Tension)',
          en: 'Upper Tension Tie Member',
          faDesc: 'تحت کشش طول آن ΔL = FL/EA افزایش می‌یابد.',
          enDesc: 'Elongates by ΔL = FL/EA under axial tension.',
        });
        const botStrut = makeRod(0x2563eb, {
          id: 'truss_comp',
          fa: 'دستک فشاری مایل (Compression)',
          en: 'Inclined Compression Strut',
          faDesc: 'بار را به دیوار منتقل کرده و دچار کوتاه‌شدگی محوری می‌شود.',
          enDesc: 'Carries axial compression to lower pin and shortens slightly.',
        });
        const midRod = isThree
          ? makeRod(0x0d9488, {
              id: 'truss_mid',
              fa: 'میله سوم میانی خرپا',
              en: 'Central Redundant Truss Bar',
              faDesc: 'خرپای سه‌میله‌ای نامعین استاتیکی با سازگاری تغییرشکل گره.',
              enDesc: '3rd bar creating statically indeterminate joint compatibility.',
            })
          : null;

        const jointPin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.65, 20), accentBrassMat);
        jointPin.rotation.x = Math.PI / 2;
        modelRoot.add(jointPin);

        const loadArr = createForceArrow(arrowMat, 0.85);
        modelRoot.add(loadArr);

        const aTop = new THREE.Vector3(-2.15, 1.25, 0);
        const aBot = new THREE.Vector3(-2.15, -0.55, 0);
        const aMid = new THREE.Vector3(-2.15, 0.35, 0);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showWire }) => {
            syncStressMats(true, showWire);
            const P = p.P || 50;
            const dY = -Math.min(0.45, (P / 100) * 0.34) * wave;
            const dX = Math.min(0.18, (P / 120) * 0.14) * wave;
            _vA.set(2.05 + dX, 0.35 + dY, 0);

            alignRodBetween(topBar, aTop, _vA);
            alignRodBetween(botStrut, aBot, _vA);
            if (midRod) alignRodBetween(midRod, aMid, _vA);

            jointPin.position.copy(_vA);
            loadArr.position.set(_vA.x, _vA.y - 1.15, 0);
          },
        };
      }

      // =====================================================================
      // 7. RIGID LEVER BAR + ELASTIC HANGING RODS / BELLCRANK
      // =====================================================================
      if (targetMode === 'lever_rods') {
        const isOpposing = variant === 'rigid_bar_opposing';
        const isBell = variant === 'right_angle_bar';

        // Portal Gantry Frame
        const legL = createGroundedPedestal(-2.35, 0, 1.65, 0.34, 0.9, supportMat);
        const legR = createGroundedPedestal(2.35, 0, 1.65, 0.34, 0.9, supportMat);
        const topBeam = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.28, 0.9), supportMat);
        topBeam.position.set(0, 1.68, 0);
        modelRoot.add(legL, legR, topBeam);

        const leverPivot = new THREE.Group();
        leverPivot.position.set(-2.1, 0.05, 0);
        const barMesh = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.28, 0.45), supportMat);
        barMesh.position.set(2.25, 0, 0);
        barMesh.castShadow = true;
        makeInspectable(
          barMesh,
          {
            id: 'rigid_lever',
            fa: isBell ? 'بازوی زانویی صلب (L-Shape)' : 'تیر صلب افقی (Rigid Bar)',
            en: isBell ? 'Rigid Right-Angle Bellcrank' : 'Rigid Pivoting Lever Bar',
            faDesc: 'تیر تغییر شکل نمی‌دهد و جابجایی میله‌ها به نسبت خطی فاصله از مفصل است.',
            enDesc: 'Remains straight; rod elongations scale linearly with distance from hinge.',
          },
          inspectables
        );
        leverPivot.add(barMesh);
        if (isBell) {
          const vertArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.25, 0.45), supportMat);
          vertArm.position.set(0, 0.62, 0);
          leverPivot.add(vertArm);
        }
        modelRoot.add(leverPivot);

        const rodGeo = new THREE.CylinderGeometry(0.085, 0.085, 1, 14);
        const rod1 = new THREE.Mesh(rodGeo, accentBrassMat.clone());
        const rod2 = new THREE.Mesh(rodGeo, copperMat.clone());
        makeInspectable(
          rod1,
          {
            id: 'elastic_rod1',
            fa: 'میله الاستیک ۱',
            en: 'Elastic Rod #1',
            faDesc: 'طول‌شدگی δ₁ متناسب با زاویه دوران θ تیر صلب.',
            enDesc: 'Axial elongation δ₁ compatible with rigid lever angle θ.',
          },
          inspectables
        );
        makeInspectable(
          rod2,
          {
            id: 'elastic_rod2',
            fa: 'میله الاستیک ۲',
            en: 'Elastic Rod #2',
            faDesc: 'در تعادل استاتیکی ΣM_A = 0 با میله اول مشارکت دارد.',
            enDesc: 'Shares static moment equilibrium ΣM_A = 0 with Rod #1.',
          },
          inspectables
        );
        modelRoot.add(rod1, rod2);

        const pArr = createForceArrow(arrowMat, 0.78);
        modelRoot.add(pArr);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p }) => {
            const P = p.P || 55;
            const tilt = Math.min(0.18, (P / 120) * 0.14) * wave;
            leverPivot.rotation.z = -tilt;

            _vA.set(-0.5, 1.54, 0);
            _vB.set(-2.1 + 1.6 * Math.cos(tilt), 0.05 - 1.6 * Math.sin(tilt), 0);
            alignRodBetween(rod1, _vA, _vB);

            if (isOpposing) {
              _vA.set(1.2, GROUND_Y + 0.05, 0);
            } else {
              _vA.set(1.2, 1.54, 0);
            }
            _vB.set(-2.1 + 3.3 * Math.cos(tilt), 0.05 - 3.3 * Math.sin(tilt), 0);
            alignRodBetween(rod2, _vA, _vB);

            pArr.position.set(2.15, 0.05 - 4.25 * Math.sin(tilt) + 0.25, 0);
          },
        };
      }

      // =====================================================================
      // 8. AXIAL, COAXIAL SLEEVE+CORE, STEPPED COMPOUND, AND THERMAL FIXED BAR
      // =====================================================================
      if (targetMode === 'axial') {
        const isCoaxial = variant === 'coaxial_axial' || variant === 'rod_and_post';
        const isThermal = variant === 'thermal_axial' || variant === 'misfit_bar';
        const isCompound = variant === 'compound_axial';

        const wallL = createWallColumn(-2.6, 1.35, 1.7, supportMat, accentBrassMat);
        modelRoot.add(wallL);

        if (isThermal) {
          const wallR = createWallColumn(2.6, 1.35, 1.7, supportMat, accentBrassMat);
          modelRoot.add(wallR);
        }

        const barGeo = isCoaxial
          ? new THREE.CylinderGeometry(0.32, 0.32, 4.5, 24, 24)
          : isCompound
          ? new THREE.CylinderGeometry(0.45, 0.45, 2.4, 24, 16)
          : new THREE.BoxGeometry(4.5, 0.82, 0.82, 26, 4, 4);
        if (isCoaxial || isCompound) barGeo.rotateZ(Math.PI / 2);

        const barOrig = prepStressGeometry(barGeo);
        const barMesh = new THREE.Mesh(barGeo, stressMat);
        barMesh.position.set(isCompound ? -1.2 : -0.15, 0.3, 0);
        barMesh.castShadow = true;
        makeInspectable(
          barMesh,
          {
            id: 'axial_core',
            fa: isThermal ? 'میله تحت تنش حرارتی محصور' : isCoaxial ? 'هسته داخلی هم‌محور' : 'نمونه محوری و اثر پواسون',
            en: isThermal ? 'Constrained Thermal Bar' : isCoaxial ? 'Coaxial Inner Core' : 'Axial & Poisson Specimen',
            faDesc: isThermal
              ? 'جلوگیری از انبساط α·ΔT·L تنش فشاری σ = -EαΔT ایجاد می‌کند.'
              : 'تغییر طول ΔL = PL/EA همراه با انقباض عرضی ε_lat = -ν·ε_x.',
            enDesc: isThermal
              ? 'Restraining α·ΔT·L expansion induces compressive stress σ = -EαΔT.'
              : 'Axial elongation ΔL = PL/EA coupled with Poisson lateral contraction ν.',
          },
          inspectables
        );
        bindStressMesh(barMesh);
        modelRoot.add(barMesh);

        // Coaxial outer translucent brass sleeve OR Compound second stepped segment OR Poisson wireframe
        let outerSleeve: THREE.Mesh | null = null;
        let stepRod: THREE.Mesh | null = null;
        let endCap: THREE.Mesh | null = null;

        if (isCoaxial) {
          const slvGeo = createHollowTubeGeometry(0.68, 0.42, 4.5, 28, 12);
          outerSleeve = new THREE.Mesh(slvGeo, sleeveGlassMat);
          outerSleeve.position.set(-0.15, 0.3, 0);
          makeInspectable(
            outerSleeve,
            {
              id: 'coaxial_sleeve',
              fa: 'غلاف بیرونی هم‌محور',
              en: 'Coaxial Outer Sleeve',
              faDesc: 'مجموعه هسته و غلاف دارای تغییر طول مشترک δ هستند (اسلایدر انفجار را بکشید).',
              enDesc: 'Core & sleeve share identical displacement δ (drag Explode to separate).',
            },
            inspectables
          );
          endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.2, 24), supportMat);
          endCap.rotation.z = Math.PI / 2;
          endCap.position.set(2.2, 0.3, 0);
          modelRoot.add(outerSleeve, endCap);
        } else if (isCompound) {
          const stGeo = new THREE.CylinderGeometry(0.26, 0.26, 2.2, 22, 12);
          stGeo.rotateZ(Math.PI / 2);
          stepRod = new THREE.Mesh(stGeo, accentBrassMat);
          stepRod.position.set(1.1, 0.3, 0);
          stepRod.castShadow = true;
          modelRoot.add(stepRod);
        } else if (!isThermal) {
          const ghost = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(4.5, 0.82, 0.82)),
            new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 })
          );
          ghost.position.set(-0.15, 0.3, 0);
          modelRoot.add(ghost);
        }

        const pullArr = createForceArrow(arrowMat, 0.85);
        pullArr.rotation.z = isThermal ? Math.PI / 2 : -Math.PI / 2;
        pullArr.position.set(2.35, 0.3, 0);
        modelRoot.add(pullArr);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const P = p.P || 55;
            const nu = p.nu || 0.3;
            const dT = p.dT || 55;
            const stretch = isThermal
              ? 0
              : Math.min(0.28, (P / 120) * 0.24) * wave;
            const lat = isThermal
              ? 1 + Math.min(0.14, (dT / 120) * 0.1) * wave
              : 1 - nu * stretch * 0.65;

            const pos = barGeo.attributes.position as THREE.BufferAttribute;
            const col = barGeo.attributes.color as THREE.BufferAttribute;
            const barLen = isCompound ? 2.4 : 4.5;
            for (let i = 0; i < pos.count; i++) {
              const ox = barOrig[i * 3];
              const oy = barOrig[i * 3 + 1];
              const oz = barOrig[i * 3 + 2];
              const frac = (ox + barLen / 2) / barLen;
              pos.setXYZ(i, -barLen / 2 + frac * barLen * (1 + stretch), oy * lat, oz * lat);
              if (showStress) {
                const sVal = isThermal ? -(0.35 + 0.65 * Math.min(1, dT / 80) * wave) : 0.35 + 0.65 * wave;
                stressColorInto(sVal, _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
            }
            pos.needsUpdate = true;
            if (showStress) col.needsUpdate = true;
            barGeo.computeVertexNormals();

            if (outerSleeve && endCap) {
              outerSleeve.scale.x = 1 + stretch;
              outerSleeve.position.x = -0.15 + ex * 1.45;
              endCap.position.x = 2.2 + 4.5 * stretch * 0.55 + ex * 1.65;
            }
            if (stepRod) {
              stepRod.scale.x = 1 + stretch * 1.35;
              stepRod.position.x = 1.1 + 2.4 * stretch + ex * 0.5;
            }
            pullArr.position.x = (isThermal ? 2.0 : 2.25) + 4.5 * stretch * 0.6 + ex * 1.65;
          },
        };
      }

      // =====================================================================
      // 9. TORSION SHAFT, HOLLOW ANNULAR PIPE, COMPOUND & COAXIAL TORSION
      // =====================================================================
      if (targetMode === 'torsion') {
        const isPipe = variant === 'pipe_torsion';
        const isCoaxial = variant === 'coaxial_torsion';
        const isCompound = variant === 'compound_torsion' || variant === 'power_shaft';

        const wall = createWallColumn(-2.65, 1.35, 1.8, supportMat, accentBrassMat);
        modelRoot.add(wall);

        const shaftGeo = isPipe
          ? createHollowTubeGeometry(0.66, 0.38, 4.7, 30, 32)
          : new THREE.CylinderGeometry(isCoaxial ? 0.36 : 0.62, isCoaxial ? 0.36 : 0.62, 4.7, 28, 32);
        if (!isPipe) shaftGeo.rotateZ(-Math.PI / 2);

        const shaftOrig = prepStressGeometry(shaftGeo);
        const shaftMesh = new THREE.Mesh(shaftGeo, stressMat);
        shaftMesh.position.set(-0.1, 0.3, 0);
        shaftMesh.castShadow = true;
        makeInspectable(
          shaftMesh,
          {
            id: 'torsion_body',
            fa: isPipe ? 'لوله توخالی تحت پیچش' : isCoaxial ? 'شفت هسته داخلی پیچشی' : 'شفت استوانه‌ای تحت پیچش',
            en: isPipe ? 'Hollow Annular Torsion Pipe' : isCoaxial ? 'Inner Torsion Core' : 'Solid Cylindrical Torsion Shaft',
            faDesc: 'تنش برشی پیچشی از محور صفر تا رویه خارجی خطی افزایش می‌یابد: τ = Tr/J.',
            enDesc: 'Torsional shear stress varies linearly with radius: τ = Tr/J.',
          },
          inspectables
        );
        bindStressMesh(shaftMesh);
        modelRoot.add(shaftMesh);

        // Helical visual surface rib line
        const ribPts = new Float32Array(33 * 3);
        const ribGeo = new THREE.BufferGeometry();
        ribGeo.setAttribute('position', new THREE.BufferAttribute(ribPts, 3));
        const ribLine = new THREE.Line(
          ribGeo,
          new THREE.LineBasicMaterial({ color: 0xf59e0b })
        );
        ribLine.position.set(-0.1, 0.3, 0);
        modelRoot.add(ribLine);

        let outerSleeve: THREE.Mesh | null = null;
        let midFlange: THREE.Mesh | null = null;
        if (isCoaxial) {
          outerSleeve = new THREE.Mesh(createHollowTubeGeometry(0.72, 0.45, 4.7, 28, 24), sleeveGlassMat);
          outerSleeve.position.set(-0.1, 0.3, 0);
          modelRoot.add(outerSleeve);
        }
        if (isCompound) {
          midFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.24, 24), accentBrassMat);
          midFlange.rotation.z = Math.PI / 2;
          midFlange.position.set(0.1, 0.3, 0);
          modelRoot.add(midFlange);
        }

        const torqueTorus = new THREE.Mesh(
          new THREE.TorusGeometry(0.95, 0.055, 12, 34, Math.PI * 1.4),
          arrowMat
        );
        torqueTorus.rotation.y = Math.PI / 2;
        torqueTorus.position.set(2.35, 0.3, 0);
        modelRoot.add(torqueTorus);

        const rOuter = isPipe ? 0.67 : isCoaxial ? 0.37 : 0.63;

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const T = p.T || 800;
            const maxTwist = Math.min(1.15, (T / 1200) * 0.85) * wave;
            const pos = shaftGeo.attributes.position as THREE.BufferAttribute;
            const col = shaftGeo.attributes.color as THREE.BufferAttribute;

            for (let i = 0; i < pos.count; i++) {
              const ox = shaftOrig[i * 3];
              const oy = shaftOrig[i * 3 + 1];
              const oz = shaftOrig[i * 3 + 2];
              const frac = (ox + 2.35) / 4.7;
              const ang = frac * maxTwist;
              const ny = oy * Math.cos(ang) - oz * Math.sin(ang);
              const nz = oy * Math.sin(ang) + oz * Math.cos(ang);
              pos.setXYZ(i, ox, ny, nz);
              if (showStress) {
                const rNorm = Math.min(1, Math.hypot(oy, oz) / rOuter);
                stressColorInto(rNorm * (0.35 + 0.65 * wave), _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
            }
            pos.needsUpdate = true;
            if (showStress) col.needsUpdate = true;
            shaftGeo.computeVertexNormals();

            const rPos = ribGeo.attributes.position as THREE.BufferAttribute;
            for (let k = 0; k < 33; k++) {
              const frac = k / 32;
              const rx = -2.35 + frac * 4.7;
              const ang = frac * maxTwist;
              rPos.setXYZ(k, rx, rOuter * Math.cos(ang), rOuter * Math.sin(ang));
            }
            rPos.needsUpdate = true;

            torqueTorus.rotation.x = maxTwist;
            if (outerSleeve) {
              outerSleeve.position.x = -0.1 + ex * 1.45;
              outerSleeve.rotation.x = maxTwist * 0.65;
            }
            if (midFlange) {
              midFlange.rotation.x = maxTwist * 0.5;
            }
          },
        };
      }

      // =====================================================================
      // 10. MESHING SPUR GEAR TRAIN (2-Gear & 3-Gear Parallel Shafts)
      // =====================================================================
      if (targetMode === 'gear_train') {
        const isThree = variant === 'gear_train_3';
        const baseBed = createGroundedPedestal(0, 0, -0.78, 5.2, isThree ? 3.8 : 2.8, supportMat);
        modelRoot.add(baseBed);

        const shaft1Geo = new THREE.CylinderGeometry(0.18, 0.18, 3.6, 18);
        shaft1Geo.rotateZ(Math.PI / 2);
        const shaft1 = new THREE.Mesh(shaft1Geo, neutralSteelMat);
        shaft1.position.set(0, 0.35, -0.82);

        const shaft2 = new THREE.Mesh(shaft1Geo, neutralSteelMat);
        shaft2.position.set(0, 0.35, 0.83);

        // Pinion (12T, r=0.62) & Driven (20T, r=1.03) -> distance = 1.65!
        const gear1 = new THREE.Mesh(createSpurGearGeometry(0.62, 12, 0.38, 0.19), accentBrassMat);
        gear1.rotation.y = Math.PI / 2;
        gear1.position.set(0.2, 0.35, -0.82);
        gear1.castShadow = true;
        makeInspectable(
          gear1,
          {
            id: 'pinion_gear',
            fa: 'پینیون محرک (۱۲ دندانه)',
            en: 'Driver Pinion Gear (12T)',
            faDesc: 'زاویه پیچش و سرعت زاویه‌ای آن به نسبت تعداد دندانه‌ها معکوس دنده خروجی است.',
            enDesc: 'Rotates faster by inverse gear ratio N₂/N₁ and drives tangential tooth force.',
          },
          inspectables
        );

        const gear2 = new THREE.Mesh(createSpurGearGeometry(1.03, 20, 0.38, 0.19), supportMat);
        gear2.rotation.y = Math.PI / 2;
        gear2.position.set(0.2, 0.35, 0.83);
        gear2.castShadow = true;
        makeInspectable(
          gear2,
          {
            id: 'driven_gear',
            fa: 'چرخ‌دنده متحرک (۲۰ دندانه)',
            en: 'Driven Output Gear (20T)',
            faDesc: 'گشتاور خروجی برابر T₂ = T₁ · (N₂/N₁) و دوران در جهت عکس پینیون.',
            enDesc: 'Delivers amplified torque T₂ = T₁·(N₂/N₁) in opposite rotation.',
          },
          inspectables
        );

        // Pillow bearing blocks grounded on baseBed
        const brg1L = createGroundedPedestal(-1.6, -0.82, 0.55, 0.28, 0.45, supportMat);
        const brg2L = createGroundedPedestal(-1.6, 0.83, 0.55, 0.28, 0.45, supportMat);
        const brg1R = createGroundedPedestal(1.6, -0.82, 0.55, 0.28, 0.45, supportMat);
        const brg2R = createGroundedPedestal(1.6, 0.83, 0.55, 0.28, 0.45, supportMat);

        modelRoot.add(shaft1, shaft2, gear1, gear2, brg1L, brg2L, brg1R, brg2R);

        let gear3: THREE.Mesh | null = null;
        if (isThree) {
          const shaft3 = new THREE.Mesh(shaft1Geo, neutralSteelMat);
          shaft3.position.set(0, 2.0, 0.83);
          const brg3L = createGroundedPedestal(-1.6, 0.83, 2.15, 0.24, 0.36, supportMat);
          const brg3R = createGroundedPedestal(1.6, 0.83, 2.15, 0.24, 0.36, supportMat);
          gear3 = new THREE.Mesh(createSpurGearGeometry(0.62, 12, 0.38, 0.19), copperMat);
          gear3.rotation.y = Math.PI / 2;
          gear3.position.set(-0.6, 2.0, 0.83);
          gear3.castShadow = true;
          makeInspectable(
            gear3,
            {
              id: 'third_gear',
              fa: 'چرخ‌دنده سوم (۱۲ دندانه خروجی)',
              en: 'Third Stage Spur Gear (12T)',
              faDesc: 'انتقال قدرت سه‌مرحله‌ای با نسبت سرعت کل و جهت دوران متناوب.',
              enDesc: 'Three-stage gear train transferring stepped torque and reversing rotation.',
            },
            inspectables
          );
          const gear2b = new THREE.Mesh(createSpurGearGeometry(1.03, 20, 0.38, 0.19), supportMat);
          gear2b.rotation.y = Math.PI / 2;
          gear2b.position.set(-0.6, 0.35, 0.83);
          gear2b.castShadow = true;
          modelRoot.add(shaft3, brg3L, brg3R, gear3, gear2b);
        }

        const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.045, 10, 28, Math.PI * 1.3), arrowMat);
        tRing.rotation.y = Math.PI / 2;
        tRing.position.set(1.85, 0.35, -0.82);
        modelRoot.add(tRing);

        return {
          disposeFns,
          inspectables,
          update: ({ simClock, params: p, explode: ex, isAnimating: anim }) => {
            const ratio = p.ratio || 20 / 12;
            const ang1 = anim ? simClock * 1.35 : 0.4;
            gear1.rotation.x = ang1;
            shaft1.rotation.x = ang1;
            tRing.rotation.x = ang1;

            const ang2 = -ang1 / ratio + 0.16;
            gear2.rotation.x = ang2;
            shaft2.rotation.x = ang2;
            if (gear3) gear3.rotation.x = -ang2 * ratio;

            gear1.position.x = 0.2 + ex * 0.75;
            gear2.position.x = 0.2 - ex * 0.75;
          },
        };
      }

      // =====================================================================
      // 11. ECCENTRIC FRAME (C-Clamp, Corbel Bracket, Tree Trunk, Jib Crane)
      // =====================================================================
      if (targetMode === 'eccentric_frame') {
        const isTree = variant === 'tree_bending';
        const isCorbel = variant === 'corbel_bracket' || variant === 'jib_crane';

        if (isTree) {
          const base = createGroundedPedestal(0, 0, -0.95, 1.8, 1.8, supportMat);
          const trunkGeo = new THREE.CylinderGeometry(0.28, 0.56, 2.8, 22, 20);
          const trunkOrig = prepStressGeometry(trunkGeo);
          const trunk = new THREE.Mesh(trunkGeo, stressMat);
          trunk.position.set(0, 0.45, 0);
          trunk.castShadow = true;
          makeInspectable(
            trunk,
            {
              id: 'tree_trunk',
              fa: 'تنه درخت تحت باد جانبی (خمش + برش)',
              en: 'Tapered Trunk Under Wind Load',
              faDesc: 'مقطع ریشه بیشترین لنگر خمشی M = F·h را تحمل می‌کند.',
              enDesc: 'Base root section resists peak bending moment M = F·h.',
            },
            inspectables
          );
          bindStressMesh(trunk);
          const windArr = createForceArrow(arrowMat, 0.9);
          windArr.rotation.z = -Math.PI / 2;
          windArr.position.set(-1.3, 1.45, 0);
          modelRoot.add(base, trunk, windArr);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p, showStress, showWire }) => {
              syncStressMats(showStress, showWire);
              const amp = Math.min(0.45, ((p.P || 50) / 100) * 0.35) * wave;
              const pos = trunkGeo.attributes.position as THREE.BufferAttribute;
              const col = trunkGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = trunkOrig[i * 3];
                const oy = trunkOrig[i * 3 + 1];
                const oz = trunkOrig[i * 3 + 2];
                const u = (oy + 1.4) / 2.8;
                pos.setXYZ(i, ox + amp * u * u, oy, oz);
                if (showStress) {
                  const s = (-ox / 0.45) * (1 - u * 0.8) * (0.4 + 0.6 * wave);
                  stressColorInto(s, _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              trunkGeo.computeVertexNormals();
            },
          };
        }

        if (isCorbel) {
          const colPed = createGroundedPedestal(-1.35, 0, 1.45, 0.78, 0.95, supportMat);
          const armGeo = new THREE.BoxGeometry(2.6, 0.46, 0.68, 20, 4, 4);
          const armOrig = prepStressGeometry(armGeo);
          const arm = new THREE.Mesh(armGeo, stressMat);
          arm.position.set(0.25, 0.9, 0);
          arm.castShadow = true;
          makeInspectable(
            arm,
            {
              id: 'corbel_arm',
              fa: variant === 'jib_crane' ? 'بازوی طره‌ای جرثقیل' : 'کنسول کُربل خارج از محور',
              en: variant === 'jib_crane' ? 'Jib Crane Cantilever Boom' : 'Eccentric Corbel Bracket',
              faDesc: 'بار P با بازوی خروج از مرکز e هم خمش M = P·e و هم نیروی محوری/برشی ایجاد می‌کند.',
              enDesc: 'Eccentric load P at offset e induces combined bending M = P·e and axial/shear.',
            },
            inspectables
          );
          bindStressMesh(arm);
          modelRoot.add(colPed, arm);

          if (variant === 'jib_crane') {
            const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.7, 12), accentBrassMat);
            brace.position.set(-0.35, 0.28, 0);
            brace.rotation.z = -Math.PI / 4;
            modelRoot.add(brace);
          }

          const pArr = createForceArrow(arrowMat, 0.8);
          pArr.position.set(1.25, 1.25, 0);
          modelRoot.add(pArr);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p, showStress, showWire }) => {
              syncStressMats(showStress, showWire);
              const amp = Math.min(0.32, ((p.P || 55) / 110) * 0.25) * wave;
              const pos = armGeo.attributes.position as THREE.BufferAttribute;
              const col = armGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = armOrig[i * 3];
                const oy = armOrig[i * 3 + 1];
                const oz = armOrig[i * 3 + 2];
                const u = (ox + 1.3) / 2.6;
                pos.setXYZ(i, ox, oy - amp * u * u, oz);
                if (showStress) {
                  stressColorInto((oy / 0.23) * (1 - u * 0.6) * (0.4 + 0.6 * wave), _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              armGeo.computeVertexNormals();
              pArr.position.y = 1.25 - amp * 0.9;
            },
          };
        }

        // Iconic 3D C-Clamp
        const clampBase = createGroundedPedestal(-0.9, 0, -0.78, 1.35, 1.2, supportMat);
        const spineGeo = new THREE.BoxGeometry(0.55, 2.25, 0.65, 4, 16, 4);
        const spineOrig = prepStressGeometry(spineGeo);
        const spine = new THREE.Mesh(spineGeo, stressMat);
        spine.position.set(-0.95, 0.35, 0);
        spine.castShadow = true;
        makeInspectable(
          spine,
          {
            id: 'c_clamp_spine',
            fa: 'تنه C-Clamp (خمش + کشش)',
            en: 'C-Clamp Frame Spine (P/A + Mc/I)',
            faDesc: 'لبه داخلی گلوگاه تحت بیشترین کشش σ = P/A + Pe·c/I قرار می‌گیرد.',
            enDesc: 'Inner throat face carries additive tension σ = P/A + Pe·c/I.',
          },
          inspectables
        );
        bindStressMesh(spine);

        const topJaw = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 0.65), supportMat);
        topJaw.position.set(-0.35, 1.26, 0);
        const botJaw = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 0.65), supportMat);
        botJaw.position.set(-0.35, -0.56, 0);
        const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.55, 14), accentBrassMat);
        screw.position.set(0.28, 0.55, 0);
        const tHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 12), accentBrassMat);
        tHandle.rotation.z = Math.PI / 2;
        tHandle.position.set(0.28, 1.35, 0);
        modelRoot.add(clampBase, spine, topJaw, botJaw, screw, tHandle);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, showStress, showWire }) => {
            syncStressMats(showStress, showWire);
            const flex = 0.07 * wave;
            topJaw.position.y = 1.26 + flex;
            if (showStress) {
              const col = spineGeo.attributes.color as THREE.BufferAttribute;
              const pos = spineGeo.attributes.position as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = spineOrig[i * 3];
                const oy = spineOrig[i * 3 + 1];
                const innerFactor = (ox / 0.275) * 0.75 + 0.25;
                const midFactor = 1 - Math.abs(oy) / 1.4;
                stressColorInto(innerFactor * midFactor * (0.4 + 0.6 * wave), _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
              col.needsUpdate = true;
            }
          },
        };
      }

      // =====================================================================
      // 12. PRESSURE VESSEL (Spherical Cutaway, Cylindrical Tank, Helical Weld, Tank Gage)
      // =====================================================================
      if (targetMode === 'vessel') {
        const isSphere = variant === 'spherical_vessel';
        const isHelical = variant === 'helical_weld';
        const isGage = variant === 'tank_strain_gage';

        const saddle1 = createGroundedPedestal(isSphere ? 0 : -1.0, 0, -0.62, 0.45, 1.4, supportMat);
        modelRoot.add(saddle1);
        if (!isSphere) {
          const saddle2 = createGroundedPedestal(1.0, 0, -0.62, 0.45, 1.4, supportMat);
          modelRoot.add(saddle2);
        }

        if (isSphere) {
          const backHemiGeo = new THREE.SphereGeometry(1.22, 32, 20, 0, Math.PI);
          const backOrig = prepStressGeometry(backHemiGeo);
          const backHemi = new THREE.Mesh(backHemiGeo, stressDoubleMat);
          backHemi.position.y = 0.45;
          backHemi.rotation.y = Math.PI;
          bindStressMesh(backHemi, true);

          const frontHemiGeo = new THREE.SphereGeometry(1.22, 32, 20, 0, Math.PI);
          const frontOrig = prepStressGeometry(frontHemiGeo);
          const frontHemi = new THREE.Mesh(frontHemiGeo, stressDoubleMat);
          frontHemi.position.y = 0.45;
          makeInspectable(
            frontHemi,
            {
              id: 'sphere_shell',
              fa: 'پوسته کروی جدارنازک (برش نیم‌کره)',
              en: 'Spherical Vessel Cutaway Shell',
              faDesc: 'در مخزن کروی تنش همه‌جهته یکسان است: σ = pr/(2t). اسلایدر انفجار نیم‌کره را باز می‌کند.',
              enDesc: 'Uniform membrane stress σ = pr/(2t) in every tangent direction.',
            },
            inspectables
          );
          bindStressMesh(frontHemi, true);

          // Inner pressure arrows
          const pGroup = new THREE.Group();
          pGroup.position.y = 0.45;
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2;
            const pArr = createForceArrow(arrowMat, 0.48);
            pArr.position.set(Math.cos(ang) * 0.45, Math.sin(ang) * 0.45, 0);
            pArr.rotation.z = ang + Math.PI / 2;
            pGroup.add(pArr);
          }

          modelRoot.add(backHemi, frontHemi, pGroup);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
              syncStressMats(showStress, showWire);
              const exp = 1 + Math.min(0.16, ((p.p || 2.2) / 5) * 0.13) * wave;
              const applyShell = (geo: THREE.BufferGeometry, orig: Float32Array) => {
                const pos = geo.attributes.position as THREE.BufferAttribute;
                const col = geo.attributes.color as THREE.BufferAttribute;
                for (let i = 0; i < pos.count; i++) {
                  pos.setXYZ(i, orig[i * 3] * exp, orig[i * 3 + 1] * exp, orig[i * 3 + 2] * exp);
                  if (showStress) {
                    stressColorInto(0.45 + 0.55 * wave, _tmpColor);
                    col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                  }
                }
                pos.needsUpdate = true;
                if (showStress) col.needsUpdate = true;
                geo.computeVertexNormals();
              };
              applyShell(backHemiGeo, backOrig);
              applyShell(frontHemiGeo, frontOrig);
              frontHemi.position.z = 0.22 + ex * 1.15;
              pGroup.scale.setScalar(0.85 + 0.2 * wave);
            },
          };
        }

        // Cylindrical Tank (+ Caps + Hoop Bands / Helical Weld / Strain Gages)
        const cylGeo = new THREE.CylinderGeometry(1.02, 1.02, 3.4, 34, 16, true);
        cylGeo.rotateZ(Math.PI / 2);
        const cylOrig = prepStressGeometry(cylGeo);
        const cylShell = new THREE.Mesh(cylGeo, stressDoubleMat);
        cylShell.position.y = 0.42;
        cylShell.castShadow = true;
        makeInspectable(
          cylShell,
          {
            id: 'cyl_tank',
            fa: isHelical ? 'مخزن استوانه‌ای با جوش مارپیچ' : 'پوسته استوانه‌ای تحت فشار',
            en: isHelical ? 'Helically-Welded Pressure Tank' : 'Cylindrical Pressure Shell',
            faDesc: 'تنش محیطی σ₁ = pr/t دو برابر تنش محوری σ₂ = pr/2t است.',
            enDesc: 'Hoop stress σ₁ = pr/t is twice the axial stress σ₂ = pr/(2t).',
          },
          inspectables
        );
        bindStressMesh(cylShell, true);

        const capL = new THREE.Mesh(
          new THREE.SphereGeometry(1.02, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
          neutralDoubleMat
        );
        capL.rotation.z = Math.PI / 2;
        capL.position.set(-1.7, 0.42, 0);
        const capR = new THREE.Mesh(
          new THREE.SphereGeometry(1.02, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
          neutralDoubleMat
        );
        capR.rotation.z = -Math.PI / 2;
        capR.position.set(1.7, 0.42, 0);
        modelRoot.add(cylShell, capL, capR);

        const extraExpParts: THREE.Object3D[] = [];
        if (isHelical) {
          const pts: THREE.Vector3[] = [];
          for (let k = 0; k <= 64; k++) {
            const u = k / 64;
            const ang = u * Math.PI * 3.2;
            pts.push(new THREE.Vector3(-1.55 + u * 3.1, Math.cos(ang) * 1.05, Math.sin(ang) * 1.05));
          }
          const weldTube = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.048, 8, false),
            accentBrassMat
          );
          weldTube.position.y = 0.42;
          modelRoot.add(weldTube);
          extraExpParts.push(weldTube);
        } else {
          const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.04, 10, 36), accentBrassMat);
          ring1.rotation.y = Math.PI / 2;
          ring1.position.set(-0.65, 0.42, 0);
          const ring2 = ring1.clone();
          ring2.position.set(0.65, 0.42, 0);
          modelRoot.add(ring1, ring2);
          extraExpParts.push(ring1, ring2);
        }

        if (isGage) {
          const gageHoop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.45), copperMat);
          gageHoop.position.set(0.15, 1.46, 0);
          const gageAxial = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.14), copperMat);
          gageAxial.position.set(-0.25, 1.46, 0);
          modelRoot.add(gageHoop, gageAxial);
        }

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const exp = 1 + Math.min(0.16, ((p.p || 2.2) / 5) * 0.13) * wave;
            const pos = cylGeo.attributes.position as THREE.BufferAttribute;
            const col = cylGeo.attributes.color as THREE.BufferAttribute;
            for (let i = 0; i < pos.count; i++) {
              pos.setXYZ(i, cylOrig[i * 3], cylOrig[i * 3 + 1] * exp, cylOrig[i * 3 + 2] * exp);
              if (showStress) {
                stressColorInto(0.4 + 0.6 * wave, _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
            }
            pos.needsUpdate = true;
            if (showStress) col.needsUpdate = true;
            cylGeo.computeVertexNormals();

            capL.position.x = -1.7 - ex * 0.65;
            capR.position.x = 1.7 + ex * 0.65;
            extraExpParts.forEach((o) => o.scale.set(1, exp, exp));
          },
        };
      }

      // =====================================================================
      // 13. STRESS CUBE, STRAIN ROSETTE PLATE, SHEAR STRAIN BLOCK, INERTIA SECTION
      // =====================================================================
      if (targetMode === 'stress_cube') {
        const isRosette = variant === 'strain_rosette_arms' || variant === 'strain_mohr';
        const isShearStrain = variant === 'shear_strain_plate';
        const isInertia = variant === 'inertia_mohr';

        if (isRosette) {
          const ped = createGroundedPedestal(0, 0, -0.45, 2.2, 1.4, supportMat);
          const plateGeo = new THREE.BoxGeometry(2.8, 1.8, 0.24, 16, 12, 2);
          const plateOrig = prepStressGeometry(plateGeo);
          const plate = new THREE.Mesh(plateGeo, stressMat);
          plate.position.y = 0.55;
          plate.castShadow = true;
          makeInspectable(
            plate,
            {
              id: 'rosette_plate',
              fa: 'صفحه نمونه با کرنش‌سنج روزت ۰°-۴۵°-۹۰°',
              en: 'Specimen Plate with 0°-45°-90° Strain Rosette',
              faDesc: 'از سه کرنش ε_a, ε_b, ε_c مولفه کرنش برشی γ_xy و کرنش‌های اصلی به دست می‌آید.',
              enDesc: 'Captures ε_a, ε_b, ε_c along three copper foil arms to solve ε₁, ε₂, γ_xy.',
            },
            inspectables
          );
          bindStressMesh(plate);
          modelRoot.add(ped, plate);

          // 3 Copper foil strain gage arms at 0, 45, 90 deg
          const armGeo = new THREE.BoxGeometry(0.68, 0.1, 0.05);
          [0, Math.PI / 4, Math.PI / 2].forEach((ang) => {
            const arm = new THREE.Mesh(armGeo, copperMat);
            arm.position.set(Math.cos(ang) * 0.34, 0.55 + Math.sin(ang) * 0.34, 0.14);
            arm.rotation.z = ang;
            modelRoot.add(arm);
          });

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p, showStress, showWire }) => {
              syncStressMats(showStress, showWire);
              const sx = 1 + ((p.sx || 60) / 800) * wave;
              const sy = 1 + ((p.sy || -20) / 800) * wave;
              const pos = plateGeo.attributes.position as THREE.BufferAttribute;
              const col = plateGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = plateOrig[i * 3];
                const oy = plateOrig[i * 3 + 1];
                pos.setXYZ(i, ox * sx, oy * sy, plateOrig[i * 3 + 2]);
                if (showStress) {
                  stressColorInto((Math.hypot(ox, oy) / 1.5) * (0.4 + 0.6 * wave), _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
            },
          };
        }

        if (isShearStrain) {
          const base = createGroundedPedestal(0, 0, -0.5, 2.8, 1.4, supportMat);
          const blkGeo = new THREE.BoxGeometry(2.0, 1.8, 0.9, 10, 10, 4);
          const blkOrig = prepStressGeometry(blkGeo);
          const blk = new THREE.Mesh(blkGeo, stressMat);
          blk.position.y = 0.4;
          blk.castShadow = true;
          bindStressMesh(blk);
          const refWire = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(2.0, 1.8, 0.9)),
            new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 })
          );
          refWire.position.y = 0.4;
          modelRoot.add(base, blk, refWire);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, showStress, showWire }) => {
              syncStressMats(showStress, showWire);
              const shear = 0.45 * wave;
              const pos = blkGeo.attributes.position as THREE.BufferAttribute;
              const col = blkGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = blkOrig[i * 3];
                const oy = blkOrig[i * 3 + 1];
                const hFrac = (oy + 0.9) / 1.8;
                pos.setXYZ(i, ox + shear * hFrac, oy, blkOrig[i * 3 + 2]);
                if (showStress) {
                  stressColorInto(0.45 + 0.55 * wave, _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              blkGeo.computeVertexNormals();
            },
          };
        }

        if (isInertia) {
          const ped = createGroundedPedestal(0, 0, -0.65, 1.2, 1.2, supportMat);
          const zShape = new THREE.Shape();
          traceSubdividedPolygon(zShape, [
            [-0.95, 0.85],
            [0.15, 0.85],
            [0.15, -0.55],
            [0.95, -0.55],
            [0.95, -0.85],
            [-0.15, -0.85],
            [-0.15, 0.55],
            [-0.95, 0.55],
          ], 3);
          const zGeo = new THREE.ExtrudeGeometry(zShape, { depth: 0.36, steps: 2, bevelEnabled: false });
          zGeo.translate(0, 0, -0.18);
          prepStressGeometry(zGeo);
          const zMesh = new THREE.Mesh(zGeo, stressMat);
          zMesh.position.y = 0.5;
          bindStressMesh(zMesh);
          const uAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.7, 10), accentBrassMat);
          uAxis.rotation.z = Math.PI / 2;
          const vAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.7, 10), copperMat);
          const axGroup = new THREE.Group();
          axGroup.position.y = 0.5;
          axGroup.add(uAxis, vAxis);
          modelRoot.add(ped, zMesh, axGroup);

          return {
            disposeFns,
            inspectables,
            update: ({ simClock, params: p, showStress, showWire, isAnimating: anim }) => {
              syncStressMats(showStress, showWire);
              const th = ((p.theta || 25) * Math.PI) / 180 + (anim ? Math.sin(simClock * 0.9) * 0.35 : 0);
              axGroup.rotation.z = th;
            },
          };
        }

        // Standard 3D Stress Cube + Mohr Rotation
        const cubeGroup = new THREE.Group();
        cubeGroup.position.y = 0.45;
        const cubeGeo = new THREE.BoxGeometry(1.75, 1.75, 1.75, 6, 6, 6);
        prepStressGeometry(cubeGeo);
        const cubeMesh = new THREE.Mesh(cubeGeo, stressMat);
        cubeMesh.castShadow = true;
        makeInspectable(
          cubeMesh,
          {
            id: 'mohr_cube',
            fa: 'المان تنش سه‌بعدی چرخان با زاویه θ',
            en: 'Rotating 3D Stress Element (Angle θ)',
            faDesc: 'با چرخش المان، σ_x′, σ_y′ و τ_x′y′ روی دایره مور حرکت می‌کنند.',
            enDesc: 'Rotating face angle θ maps stresses directly around Mohr’s circle.',
          },
          inspectables
        );
        bindStressMesh(cubeMesh);

        const cubeEdges = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(1.77, 1.77, 1.77)),
          new THREE.LineBasicMaterial({ color: 0xf59e0b })
        );
        const ax1 = createForceArrow(arrowMat, 0.65);
        ax1.rotation.z = -Math.PI / 2;
        ax1.position.set(1.0, 0, 0);
        const ax2 = createForceArrow(arrowMat, 0.65);
        ax2.rotation.z = Math.PI / 2;
        ax2.position.set(-1.0, 0, 0);
        const ay1 = createForceArrow(copperMat, 0.65);
        ay1.rotation.z = Math.PI;
        ay1.position.set(0, 1.0, 0);
        cubeGroup.add(cubeMesh, cubeEdges, ax1, ax2, ay1);
        modelRoot.add(cubeGroup);

        return {
          disposeFns,
          inspectables,
          update: ({ simClock, wave, params: p, showStress, showWire, isAnimating: anim }) => {
            syncStressMats(showStress, showWire);
            const thetaRad = ((p.theta || 30) * Math.PI) / 180;
            cubeGroup.rotation.z = thetaRad * 0.6 + (anim ? Math.sin(simClock * 0.9) * 0.3 : 0);
            cubeGroup.rotation.y = anim ? simClock * 0.35 : 0.4;
            if (showStress) {
              const pos = cubeGeo.attributes.position as THREE.BufferAttribute;
              const col = cubeGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = pos.getX(i);
                const oy = pos.getY(i);
                stressColorInto(((ox * 0.55 - oy * 0.35) / 0.88) * (0.5 + 0.5 * wave), _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
              col.needsUpdate = true;
            }
          },
        };
      }

      // =====================================================================
      // 14. COMBINED 3D LOADING (Axial P + Bending F + Torsion T + Point K Probe)
      // =====================================================================
      const isPeriscope = variant === 'combined_periscope';
      const wall = createWallColumn(-2.6, 1.45, 1.75, supportMat, accentBrassMat);
      modelRoot.add(wall);

      let bodyGeo: THREE.BufferGeometry;
      if (variant === 'combined_t_beam') bodyGeo = createExtrudedProfileBeam('t_section', 4.6, 36);
      else if (variant === 'combined_w_beam') bodyGeo = createExtrudedProfileBeam('w_flange', 4.6, 36);
      else if (variant === 'combined_rect_tube') bodyGeo = createExtrudedProfileBeam('rect_tube', 4.6, 36);
      else {
        bodyGeo = new THREE.CylinderGeometry(0.5, 0.5, isPeriscope ? 3.2 : 4.6, 26, 28);
        bodyGeo.rotateZ(-Math.PI / 2);
      }

      const bodyOrig = prepStressGeometry(bodyGeo);
      const bodyMesh = new THREE.Mesh(bodyGeo, stressMat);
      bodyMesh.position.set(isPeriscope ? -0.9 : -0.15, 0.4, 0);
      bodyMesh.castShadow = true;
      makeInspectable(
        bodyMesh,
        {
          id: 'combined_member',
          fa: isPeriscope ? 'لوله L-شکل تحت پیچش و خمش توأم' : 'عضو تحت بارگذاری ترکیبی (P + M + T)',
          en: isPeriscope ? 'L-Periscope Under Combined M + T' : 'Combined Loading Member (P + M + T)',
          faDesc: 'برهم‌نهی تنش‌های محوری P/A، خمشی My/I، برشی VQ/It و پیچشی Tr/J در نقطه بحرانی K.',
          enDesc: 'Superposes axial P/A, bending My/I, shear VQ/It, and torsion Tr/J at critical Point K.',
        },
        inspectables
      );
      bindStressMesh(bodyMesh);
      modelRoot.add(bodyMesh);

      if (isPeriscope) {
        const elbowArm = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.85, 22), accentBrassMat);
        elbowArm.rotation.x = Math.PI / 2;
        elbowArm.position.set(0.65, 0.4, 0.92);
        modelRoot.add(elbowArm);
      }

      // Critical Stress Probe Point K
      const probeK = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), arrowMat);
      probeK.position.set(-1.6, 0.92, 0.05);
      makeInspectable(
        probeK,
        {
          id: 'point_k',
          fa: 'نقطه بحرانی تنش K (پایه دیوار)',
          en: 'Critical Stress Probe Point K',
          faDesc: 'حداکثر لنگر خمشی + گشتاور پیچشی در ریشه تکیه‌گاه صلب جمع می‌شوند.',
          enDesc: 'Root wall experiences peak combined bending moment and torque.',
        },
        inspectables
      );
      modelRoot.add(probeK);

      const loadP = createForceArrow(arrowMat, 0.72);
      loadP.rotation.z = -Math.PI / 2;
      loadP.position.set(isPeriscope ? 0.65 : 2.3, 0.4, isPeriscope ? 1.85 : 0);

      const loadV = createForceArrow(copperMat, 0.72);
      loadV.position.set(isPeriscope ? 0.65 : 2.0, 0.95, isPeriscope ? 1.8 : 0);

      const loadT = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.045, 10, 28, Math.PI * 1.35), arrowMat);
      loadT.rotation.y = Math.PI / 2;
      loadT.position.set(isPeriscope ? 0.65 : 2.0, 0.4, 0);
      loadT.visible = !isPeriscope;

      modelRoot.add(loadP, loadV, loadT);

      return {
        disposeFns,
        inspectables,
        update: ({ wave, params: p, showStress, showWire }) => {
          syncStressMats(showStress, showWire);
          const bendAmp = Math.min(0.32, ((p.P || p.M || 45) / 110) * 0.25) * wave;
          const twistMax = Math.min(0.55, ((p.T || 600) / 1400) * 0.42) * wave;
          const bLen = isPeriscope ? 3.2 : 4.6;
          const pos = bodyGeo.attributes.position as THREE.BufferAttribute;
          const col = bodyGeo.attributes.color as THREE.BufferAttribute;
          for (let i = 0; i < pos.count; i++) {
            const ox = bodyOrig[i * 3];
            const oy = bodyOrig[i * 3 + 1];
            const oz = bodyOrig[i * 3 + 2];
            const u = Math.max(0, Math.min(1, (ox + bLen / 2) / bLen));
            const ang = u * twistMax;
            const ty = oy * Math.cos(ang) - oz * Math.sin(ang);
            const tz = oy * Math.sin(ang) + oz * Math.cos(ang);
            pos.setXYZ(i, ox, ty - bendAmp * u * u, tz);
            if (showStress) {
              const s = ((oy / 0.5) * (1 - u * 0.7) + 0.35 * (Math.hypot(oy, oz) / 0.5)) * (0.4 + 0.6 * wave);
              stressColorInto(s, _tmpColor);
              col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
            }
          }
          pos.needsUpdate = true;
          if (showStress) col.needsUpdate = true;
          bodyGeo.computeVertexNormals();
          loadT.rotation.x = twistMax;
          loadV.position.y = 0.95 - bendAmp * 0.85;
        },
      };
    }

    // Wire rebuild hook & initial build
    rebuildFnRef.current = (m: Mode3D, v: DiagramSubVariant) => {
      activeAssembly?.disposeFns.forEach((fn) => fn());
      disposeObjectTree(modelRoot, false);
      modelRoot.clear();
      activeAssembly = buildAssembly(m, v);
      if (!isSoftwareGl) renderer.compile(scene, camera);
    };
    builtKeyRef.current = sceneSpecKey;
    activeAssembly = buildAssembly(stateRef.current.activeMode, stateRef.current.activeVariant);

    // -------------------------------------------------------------------------
    // RAYCASTER INTERACTION (Click to Inspect + Throttled Hover Highlight)
    // -------------------------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let lastHoverCheck = 0;

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return;
      if (!activeAssembly || activeAssembly.inspectables.length === 0) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(activeAssembly.inspectables, false);
      if (hits.length > 0) {
        const meta = hits[0].object.userData?.partMeta as PartMeta | undefined;
        setInspectedPart(meta || null);
      } else {
        setInspectedPart(null);
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 55) return;
      lastHoverCheck = now;
      if (!activeAssembly || activeAssembly.inspectables.length === 0) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(activeAssembly.inspectables, false);
      if (hits.length > 0) {
        renderer.domElement.style.cursor = 'pointer';
        const meta = hits[0].object.userData?.partMeta as PartMeta | undefined;
        if (meta && stateRef.current.hoveredId !== meta.id) {
          setHoveredPart(meta);
        }
      } else {
        renderer.domElement.style.cursor = 'grab';
        if (stateRef.current.hoveredId) {
          setHoveredPart(null);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // Resize & Context Safety
    const handleResize = () => {
      if (!container) return;
      const w = Math.max(280, container.clientWidth);
      const h = Math.max(200, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // -------------------------------------------------------------------------
    // ANIMATION TICK LOOP
    // -------------------------------------------------------------------------
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let simClock = 0;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick(now?: number) {
      if (disposed) return;
      const tNow = typeof now === 'number' ? now : performance.now();
      const dt = Math.min(0.08, (tNow - lastTime) / 1000);
      lastTime = tNow;

      const st = stateRef.current;

      // Sync externalPhase smoothly if parent scrubbed or drove slideProgress
      if (typeof st.externalPhase === 'number') {
        if (
          st.prevExternalPhase !== undefined &&
          Math.abs(st.externalPhase - st.prevExternalPhase) > 0.0005
        ) {
          simClock = st.externalPhase * Math.PI;
        }
        st.prevExternalPhase = st.externalPhase;
      }
      if (st.isAnimating) {
        simClock += dt;
      }

      // Theme background update ONLY on change
      if (appliedThemeDark !== st.isDarkTheme) {
        appliedThemeDark = st.isDarkTheme;
        const targetBg = appliedThemeDark ? 0x0c161a : 0xf1f5f9;
        if (scene.background instanceof THREE.Color) scene.background.setHex(targetBg);
        if (scene.fog instanceof THREE.Fog) scene.fog.color.setHex(targetBg);
      }

      // Smooth Camera Preset & Target Reset Transition
      if (st.presetDirty) {
        if (st.cameraPreset === 'iso') _tmpVec.set(5.2, 3.1, 5.8);
        else if (st.cameraPreset === 'front') _tmpVec.set(0, 0.85, 7.4);
        else _tmpVec.set(0.01, 7.8, 0.75);

        const alpha = 1 - Math.exp(-6.5 * dt);
        camera.position.lerp(_tmpVec, alpha);
        controls.target.lerp(_tmpTarget, alpha);
        if (
          camera.position.distanceTo(_tmpVec) < 0.04 &&
          controls.target.distanceTo(_tmpTarget) < 0.02
        ) {
          camera.position.copy(_tmpVec);
          controls.target.copy(_tmpTarget);
          st.presetDirty = false;
        }
      }

      const wave = 0.55 + 0.45 * Math.sin(simClock * 2.1);

      if (activeAssembly) {
        activeAssembly.update({
          dt,
          simClock,
          wave,
          params: st.params,
          showStress: st.showStressColors,
          showWire: st.showWireframe,
          explode: st.explode,
          isAnimating: st.isAnimating,
        });

        // Apply subtle emissive highlight on inspected/hovered parts
        const activeId = st.pinnedId || st.hoveredId;
        activeAssembly.inspectables.forEach((obj) => {
          const m = (obj as THREE.Mesh).material;
          if (!(m instanceof THREE.MeshStandardMaterial) || m.userData?.shared) return;
          const id = obj.userData?.partMeta?.id;
          if (id && id === activeId) {
            m.emissive.setHex(st.pinnedId === id ? 0x0d9488 : 0xd97706);
            m.emissiveIntensity = 0.35;
          } else {
            m.emissive.setHex(m.userData?.baseEmissive ?? 0x000000);
            m.emissiveIntensity = m.userData?.baseEmissiveIntensity ?? 0;
          }
        });
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(() => tick());
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      rebuildFnRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      activeAssembly?.disposeFns.forEach((fn) => fn());
      disposeObjectTree(scene, true);
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-[#0C161A] text-xs text-slate-600 dark:text-slate-300 p-6 text-center">
        {uiLang === 'fa'
          ? 'مرورگر شما در این لحظه امکان رندر WebGL سه‌بعدی را ندارد؛ از نمای دوبعدی تعاملی استفاده کنید.'
          : 'WebGL 3D context is unavailable; please use the 2D interactive simulation.'}
      </div>
    );
  }

  const modeLabels: { id: Mode3D; fa: string; en: string }[] = [
    { id: 'beam', fa: 'خمش تیر', en: 'Beam' },
    { id: 'torsion', fa: 'پیچش شفت', en: 'Torsion' },
    { id: 'gear_train', fa: 'چرخ‌دنده', en: 'Gears' },
    { id: 'pin_clevis', fa: 'پین برشی', en: 'Clevis' },
    { id: 'axial', fa: 'محوری', en: 'Axial' },
    { id: 'vessel', fa: 'مخزن', en: 'Vessel' },
    { id: 'combined_3d', fa: 'ترکیبی', en: 'Combined' },
    { id: 'stress_cube', fa: 'تنش/روزت', en: 'Stress' },
  ];

  const activeInfo = inspectedPart || hoveredPart;
  const titleObj = ASSEMBLY_TITLES[activeMode] || ASSEMBLY_TITLES.axial;

  return (
    <div className="relative w-full h-full min-h-[300px] overflow-hidden select-none">
      {/* Isolated WebGL Mount Ref (No sibling HUD inside!) */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Top Legend & Part Inspection Callout (Solid surface, no backdrop-blur over WebGL) */}
      <div className="absolute top-3 start-3 end-3 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto bg-white/95 dark:bg-[#0F1B20]/95 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 dark:text-slate-200 flex flex-wrap items-center gap-2.5 shadow-xs">
          <span>{uiLang === 'fa' ? titleObj.fa : titleObj.en}</span>
          <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
            {uiLang === 'fa' ? '• کلیک روی قطعه' : '• Click part'}
          </span>
          {showStressColors && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-mono-tabular">
              <span className="inline-block w-2.5 h-2.5 rounded-xs bg-rose-500" />
              <span>{uiLang === 'fa' ? 'کشش' : 'Tension'}</span>
              <span className="inline-block w-2.5 h-2.5 rounded-xs bg-blue-600 ms-1" />
              <span>{uiLang === 'fa' ? 'فشار' : 'Comp.'}</span>
            </span>
          )}
        </div>

        {activeInfo && (
          <div className="pointer-events-auto max-w-[270px] bg-white/95 dark:bg-[#0F1B20]/95 border border-teal-500/60 rounded-lg px-2.5 py-1.5 text-[11px] shadow-sm flex items-start gap-2">
            <div className="min-w-0">
              <div className="font-bold text-teal-700 dark:text-teal-300 truncate">
                {uiLang === 'fa' ? activeInfo.fa : activeInfo.en}
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-300 leading-snug">
                {uiLang === 'fa' ? activeInfo.faDesc : activeInfo.enDesc}
              </div>
            </div>
            {inspectedPart && (
              <button
                type="button"
                onClick={() => setInspectedPart(null)}
                className="p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                aria-label="Clear selection"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}

        {showModeSwitcher && onSelectMode && (
          <div className="pointer-events-auto flex flex-wrap gap-1 bg-white/95 dark:bg-[#0F1B20]/95 border border-slate-200 dark:border-slate-700 rounded-lg p-1">
            {modeLabels.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMode(m.id)}
                className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                  activeMode === m.id
                    ? 'bg-teal-700 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {uiLang === 'fa' ? m.fa : m.en}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Collapsible Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 max-w-[96%] flex flex-col items-center gap-1 z-10">
        <button
          type="button"
          onClick={() => setHudOpen((o) => !o)}
          className="px-2.5 py-0.5 rounded-t-md bg-white/95 dark:bg-[#0F1B20]/95 border border-b-0 border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1 cursor-pointer"
        >
          {hudOpen ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          <span>{hudOpen ? (uiLang === 'fa' ? 'مخفی کردن کنترل‌ها' : 'Hide Controls') : uiLang === 'fa' ? 'نمایش کنترل‌ها' : 'Show Controls'}</span>
        </button>

        {hudOpen && (
          <div className="bg-white/95 dark:bg-[#0F1B20]/95 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 shadow-sm flex flex-wrap items-center justify-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => setIsAnimating((p) => !p)}
              className="px-2.5 py-1 rounded-md bg-teal-700 text-white font-semibold flex items-center gap-1 cursor-pointer"
            >
              {isAnimating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{isAnimating ? (uiLang === 'fa' ? 'توقف' : 'Pause') : uiLang === 'fa' ? 'حرکت' : 'Animate'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowStressColors((p) => !p)}
              className={`px-2 py-1 rounded-md border font-semibold cursor-pointer ${
                showStressColors
                  ? 'border-amber-500 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {uiLang === 'fa' ? 'کانتور تنش' : 'Stress Map'}
            </button>

            <button
              type="button"
              onClick={() => setShowWireframe((p) => !p)}
              className={`px-2 py-1 rounded-md border font-semibold flex items-center gap-1 cursor-pointer ${
                showWireframe
                  ? 'border-teal-600 text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/30'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Grid className="w-3 h-3" />
              <span>{uiLang === 'fa' ? 'شبکه' : 'Mesh'}</span>
            </button>

            {/* Interactive Explode / Cutaway Slider */}
            <label className="flex items-center gap-1.5 border-s border-slate-200 dark:border-slate-700 ps-2 text-[10px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              <Layers className="w-3 h-3 text-teal-600 dark:text-teal-400" />
              <span>{uiLang === 'fa' ? 'انفجار' : 'Explode'}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={explode}
                onChange={(e) => setExplode(parseFloat(e.target.value))}
                aria-label="Explode cutaway view"
                className="w-16 accent-teal-700 h-1 cursor-pointer"
              />
              <span className="font-mono-tabular w-7 text-end">{Math.round(explode * 100)}%</span>
            </label>

            <div className="flex items-center gap-1 border-s border-slate-200 dark:border-slate-700 ps-2">
              {(['iso', 'front', 'top'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setCameraPreset(preset);
                    stateRef.current.presetDirty = true;
                  }}
                  className={`px-2 py-1 rounded font-semibold cursor-pointer ${
                    cameraPreset === preset
                      ? 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {preset === 'iso'
                    ? uiLang === 'fa'
                      ? 'سه‌رخ'
                      : 'Iso'
                    : preset === 'front'
                    ? uiLang === 'fa'
                      ? 'روبه'
                      : 'Front'
                    : uiLang === 'fa'
                    ? 'بالا'
                    : 'Top'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setCameraPreset('iso');
                  setExplode(0);
                  setInspectedPart(null);
                  stateRef.current.cameraPreset = 'iso';
                  stateRef.current.presetDirty = true;
                }}
                title={uiLang === 'fa' ? 'بازنشانی دوربین و مدل' : 'Reset camera & model'}
                className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
