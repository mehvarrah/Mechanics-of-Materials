import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

// Load native chapter & module catalog with readiness tracking
const mecmoviesDataPath = path.resolve(__dirname, 'src/data/mecmovies.json');
let mecmoviesData: { chapters: unknown[]; assignments: unknown[] } = { chapters: [], assignments: [] };
let dataLoaded = false;

if (fs.existsSync(mecmoviesDataPath)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(mecmoviesDataPath, 'utf-8'));
    if (parsed && Array.isArray(parsed.chapters) && parsed.chapters.length > 0) {
      mecmoviesData = parsed;
      dataLoaded = true;
    } else {
      console.error('mecmovies.json loaded but contains empty chapters list.');
    }
  } catch (err) {
    console.error('Error loading mecmovies.json:', err);
  }
} else {
  console.error('mecmovies.json not found at:', mecmoviesDataPath);
}

// Baseline HTTP security headers (iframe-compatible: omit X-Frame-Options)
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  next();
});

app.get('/healthz', (_req: Request, res: Response) => {
  res.status(200).json({ ok: true, service: 'mecmovies', timestamp: new Date().toISOString() });
});

app.get('/readyz', (_req: Request, res: Response) => {
  if (!dataLoaded) {
    res.status(503).json({ ready: false, reason: 'Catalog data unavailable' });
    return;
  }
  res.status(200).json({ ready: true, chapters: mecmoviesData.chapters.length });
});

app.get('/api/chapters', (_req: Request, res: Response) => {
  if (!dataLoaded) {
    res.status(503).json({ error: 'Catalog data unavailable' });
    return;
  }
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.json(mecmoviesData);
});

async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (!isDev && !dataLoaded) {
    console.error('Fatal: cannot start production server without valid mecmovies.json catalog.');
    process.exit(1);
  }

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          const norm = filePath.replace(/\\/g, '/');
          if (norm.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-store');
          } else if (norm.includes('/assets/')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=3600');
          }
        },
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MecMovies 4.1 Native Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
