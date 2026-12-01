import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import type { LangMode } from './ChapterSandbox';

interface Advanced3DViewerProps {
  mode: 'buckling' | 'fracture';
  langMode: LangMode;
  colK?: number;
  crackRatio?: number; // a / a_crit (0..1.5)
  theme?: 'light' | 'dark';
}

export const Advanced3DViewer: React.FC<Advanced3DViewerProps> = ({
  mode,
  langMode,
  colK = 1.0,
  crackRatio = 0.5,
  theme = 'light',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const isPlayingRef = useRef(true);
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    const host = mountRef.current;
    if (!host || typeof window === 'undefined') return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = Math.max(260, host.clientWidth || 380);
    const height = Math.max(200, host.clientHeight || 240);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(3.2, 2.2, 4.2);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.15);
    dirLight.position.set(4, 6, 5);
    scene.add(dirLight);

    const grid = new THREE.GridHelper(6, 12, theme === 'dark' ? 0x334155 : 0xcbd5e1, theme === 'dark' ? 0x1e293b : 0xe2e8f0);
    grid.position.y = -1.6;
    scene.add(grid);

    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    const segs = 28;
    const colSegMeshes: THREE.Mesh[] = [];
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, metalness: 0.35, roughness: 0.35 });
    const warnMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: 0.25, roughness: 0.4 });
    const plateMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5, roughness: 0.35 });

    let upperCrackHalf: THREE.Mesh | null = null;
    let lowerCrackHalf: THREE.Mesh | null = null;
    let crackTipRing: THREE.Mesh | null = null;

    if (mode === 'buckling') {
      // Base & top platens
      const botPlate = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 1.4), plateMat);
      botPlate.position.y = -1.5;
      dynamicGroup.add(botPlate);
      const topPlate = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 1.4), plateMat);
      topPlate.position.y = 1.5;
      dynamicGroup.add(topPlate);

      // Segmented column rod
      const segH = 2.9 / segs;
      const segGeo = new THREE.CylinderGeometry(0.11, 0.11, segH * 1.04, 18);
      for (let i = 0; i < segs; i++) {
        const m = new THREE.Mesh(segGeo, baseMat.clone());
        dynamicGroup.add(m);
        colSegMeshes.push(m);
      }

      // Undeformed ghost axis
      const ghostGeo = new THREE.CylinderGeometry(0.03, 0.03, 2.9, 8);
      const ghostMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, wireframe: true, transparent: true, opacity: 0.35 });
      dynamicGroup.add(new THREE.Mesh(ghostGeo, ghostMat));
    } else {
      // 3D Edge-Crack Mode-I Specimen (two hinged jaws opening about crack tip)
      const geo = new THREE.BoxGeometry(2.2, 0.85, 0.7);
      upperCrackHalf = new THREE.Mesh(geo, baseMat);
      lowerCrackHalf = new THREE.Mesh(geo, baseMat);
      dynamicGroup.add(upperCrackHalf);
      dynamicGroup.add(lowerCrackHalf);

      const tipGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.76, 16);
      tipGeo.rotateX(Math.PI / 2);
      crackTipRing = new THREE.Mesh(tipGeo, warnMat);
      dynamicGroup.add(crackTipRing);
    }

    let rafId = 0;
    let phase = 0;
    let last = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (isPlayingRef.current) {
        phase += dt * 1.65;
      }
      const amp = 0.55 + 0.45 * Math.sin(phase);

      if (mode === 'buckling') {
        colSegMeshes.forEach((mesh, i) => {
          const s = (i + 0.5) / segs;
          const y = -1.45 + s * 2.9;
          const sway =
            colK === 0.5
              ? 0.48 * amp * 0.5 * (1 - Math.cos(2 * Math.PI * s))
              : colK === 2.0
              ? 0.62 * amp * (1 - Math.cos((Math.PI * s) / 2))
              : colK === 0.7
              ? 0.48 * amp * Math.sin(Math.PI * s) * s
              : 0.52 * amp * Math.sin(Math.PI * s);
          mesh.position.set(sway, y, 0);
          const mMat = mesh.material as THREE.MeshStandardMaterial;
          const stressMix = Math.min(1, Math.abs(sway) * 2.1);
          mMat.color.setRGB(0.06 + stressMix * 0.82, 0.46 - stressMix * 0.3, 0.43 - stressMix * 0.25);
        });
      } else if (upperCrackHalf && lowerCrackHalf && crackTipRing) {
        const crackDepth = Math.min(1.5, Math.max(0.25, crackRatio * 0.85));
        const openAngle = Math.min(0.24, 0.04 + amp * Math.min(0.18, crackRatio * 0.14));
        const tipX = -1.1 + crackDepth;
        upperCrackHalf.position.set(0, 0.43 + openAngle * 0.65, 0);
        upperCrackHalf.rotation.z = openAngle;
        lowerCrackHalf.position.set(0, -0.43 - openAngle * 0.65, 0);
        lowerCrackHalf.rotation.z = -openAngle;
        crackTipRing.position.set(tipX, 0, 0);
        const rScale = crackRatio >= 1 ? 1.55 : 1.0;
        crackTipRing.scale.set(rScale, rScale, 1);
      }

      controls.update();
      renderer!.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    const onResize = () => {
      if (!host || !renderer) return;
      const w = Math.max(260, host.clientWidth || 380);
      const h = Math.max(200, host.clientHeight || 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafId);
      controls.dispose();
      renderer?.dispose();
    };
  }, [mode, colK, crackRatio, theme]);

  const handleReset = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(3.2, 2.2, 4.2);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px]">
        <span className="font-semibold text-teal-700 dark:text-teal-400 flex items-center gap-1.5">
          <Box className="w-3.5 h-3.5" />
          {mode === 'buckling'
            ? uiLang === 'fa'
              ? `شبیه‌ساز ۳D کمانش ستون (K = ${colK})`
              : `3D Buckled Column Mode (K = ${colK})`
            : uiLang === 'fa'
            ? 'شبیه‌ساز ۳D بازشدگی ترک مد I (چرخش با ماوس)'
            : '3D Mode-I Crack-Tip Opening (Drag to Orbit)'}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer flex items-center gap-1"
          >
            {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isPlaying ? (uiLang === 'fa' ? 'توقف' : 'Pause') : uiLang === 'fa' ? 'اجرا' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="p-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            title={uiLang === 'fa' ? 'بازنشانی زاویه دید' : 'Reset Camera'}
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>
      <div ref={mountRef} className="w-full h-56 relative flex items-center justify-center text-xs text-slate-400">
        {uiLang === 'fa' ? 'نمای تعاملی سه‌بعدی (WebGL)' : 'Interactive 3D Viewport (WebGL)'}
      </div>
    </div>
  );
};
