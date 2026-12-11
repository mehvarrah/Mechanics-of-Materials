import { detectSoftwareWebGL } from './webgl_detect';
import { prefersReducedMotion } from './motion_preferences';

export interface LiquidGlassRuntimeSignals {
  hasDom: boolean;
  isReducedMotion: boolean;
  isSoftwareWebGL: boolean;
  viewportWidth: number;
  deviceMemoryGb?: number | null;
  saveData?: boolean;
}

/**
 * Pure capability gate deciding whether real WebGL2 Liquid Glass refraction
 * (from bilalgursen/liquid-glass) should activate on a focal surface, or whether
 * to stay on the lightweight high-contrast CSS Frosted Liquid Glass surface.
 *
 * Keeps mobile devices, low-memory hardware, Save-Data connections, software WebGL
 * (SwiftShader/llvmpipe), SSR, and prefers-reduced-motion users fast and jank-free.
 */
export function shouldEnableWebGLGlass(signals: LiquidGlassRuntimeSignals): boolean {
  if (!signals.hasDom) return false;
  if (signals.isReducedMotion) return false;
  if (signals.isSoftwareWebGL) return false;
  if (signals.saveData) return false;
  if (signals.viewportWidth < 768) return false;
  if (typeof signals.deviceMemoryGb === 'number' && signals.deviceMemoryGb > 0 && signals.deviceMemoryGb < 4) {
    return false;
  }
  return true;
}

export function detectLiquidGlassWebGLEligibility(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return shouldEnableWebGLGlass({
    hasDom: true,
    isReducedMotion: prefersReducedMotion(),
    isSoftwareWebGL: detectSoftwareWebGL(),
    viewportWidth: window.innerWidth,
    deviceMemoryGb: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null,
    saveData: Boolean(nav.connection?.saveData),
  });
}
