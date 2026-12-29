import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { buildPatchedExtensionFiles, createExtensionZipBuffer } from './server/patcher';
import { DEFAULT_STUDIO_CONFIG } from './src/data/defaults';
import type { StudioConfig } from './src/types';

const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    const baseExists = fs.existsSync(path.resolve(process.cwd(), 'extension-base/index.js'));
    res.json({ ok: true, baseExtensionLoaded: baseExists });
  });

  app.get('/api/patch-diff', (_req, res) => {
    try {
      const result = buildPatchedExtensionFiles(DEFAULT_STUDIO_CONFIG);
      res.json({
        baseVersion: '3.4.0 (référence API)',
        forkVersion: '4.6.0',
        patches: result.patches,
        allApplied: result.patches.every((p) => p.applied),
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Erreur lecture patchs' });
    }
  });

  app.post('/api/export-extension', async (req, res) => {
    try {
      const config = (req.body?.config || DEFAULT_STUDIO_CONFIG) as StudioConfig;
      const zipBuffer = await createExtensionZipBuffer(config);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="notsosilly-opus-pro.zip"');
      res.setHeader('Content-Length', String(zipBuffer.length));
      res.send(zipBuffer);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Erreur export ZIP' });
    }
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(express.static(distDir));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NotSoSilly Opus Studio running on http://localhost:${PORT}`);
  });
}

startServer();
