import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

// Load native chapter & module catalog
const mecmoviesDataPath = path.resolve(__dirname, 'src/data/mecmovies.json');
let mecmoviesData = { chapters: [], assignments: [] };
if (fs.existsSync(mecmoviesDataPath)) {
  try {
    mecmoviesData = JSON.parse(fs.readFileSync(mecmoviesDataPath, 'utf-8'));
  } catch (err) {
    console.error('Error loading mecmovies.json:', err);
  }
}

app.get('/api/chapters', (_req: Request, res: Response) => {
  res.json(mecmoviesData);
});

async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MecMovies 4.0 Native Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
