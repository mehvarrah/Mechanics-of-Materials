/**
 * Lightweight Node ESM customization hook for running Vite-oriented React SSR
 * verification scripts (e.g., scripts/verify_ui_render.tsx) directly under Node/tsx.
 *
 * Maps static asset imports (.webp, .png, .jpg, .svg, .woff2, .css, etc.) to
 * their normalized asset URL string as default export, matching Vite's behavior.
 */
import { register } from 'node:module';

const hookSource = `
const ASSET_EXT_RE = /\\.(webp|png|jpe?g|gif|svg|avif|ico|woff2?|ttf|eot|css)(\\?.*)?$/i;

export async function load(url, context, nextLoad) {
  if (url.startsWith('file:') && ASSET_EXT_RE.test(url)) {
    const pathname = decodeURIComponent(new URL(url).pathname);
    const marker = '/src/';
    const idx = pathname.lastIndexOf(marker);
    const assetUrl = idx >= 0 ? pathname.slice(idx) : pathname;
    return {
      format: 'module',
      shortCircuit: true,
      source: 'export default ' + JSON.stringify(assetUrl) + ';',
    };
  }
  return nextLoad(url, context);
}
`;

register('data:text/javascript;base64,' + Buffer.from(hookSource).toString('base64'));
