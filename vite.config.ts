import { defineConfig, type Plugin, type Connect } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.join(ROOT, 'assets');
const VIRTUAL_ID = 'virtual:asset-manifest';
const RESOLVED_VIRTUAL_ID = '\0' + VIRTUAL_ID;

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.json': 'application/json',
  '.csv': 'text/csv; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};
const IMAGE_EXT = /\.(jpe?g|png|webp|avif|gif|svg)$/i;

/** Recursively list every image under assets/, returned as public `/assets/...` URLs. */
function listAssetImages(dir = ASSETS_DIR, rel = ''): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const childRel = rel ? `${rel}/${entry.name}` : entry.name;
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listAssetImages(abs, childRel));
    else if (IMAGE_EXT.test(entry.name)) out.push(`/assets/${childRel}`);
  }
  return out.sort();
}

/** Serve files from ./assets in the dev server at /assets/* (404 instead of SPA fallback). */
const serveAssets: Connect.NextHandleFunction = (req, res, next) => {
  const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0]);
  const abs = path.normalize(path.join(ASSETS_DIR, urlPath));
  if (!abs.startsWith(ASSETS_DIR)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }
  fs.stat(abs, (err, stat) => {
    if (err || !stat.isFile()) {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }
    res.setHeader('Content-Type', MIME[path.extname(abs).toLowerCase()] ?? 'application/octet-stream');
    res.setHeader('Content-Length', String(stat.size));
    res.setHeader('Cache-Control', 'no-cache');
    fs.createReadStream(abs).pipe(res);
  });
  void next;
};

/**
 * Drawable assets plugin
 *  - dev:   /assets/* is served straight from ./assets
 *  - build: ./assets is copied verbatim to dist/assets (no hashing, paths stay stable)
 *  - both:  `virtual:asset-manifest` exports the list of image paths for the admin picker
 */
function drawableAssets(): Plugin {
  let outDir = path.join(ROOT, 'dist');
  return {
    name: 'drawable-assets',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID;
      return null;
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_ID) return `export default ${JSON.stringify(listAssetImages())};`;
      return null;
    },
    configureServer(server) {
      server.watcher.add(ASSETS_DIR);
      const refreshManifest = (file: string) => {
        if (!path.normalize(file).startsWith(ASSETS_DIR)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
      };
      server.watcher.on('add', refreshManifest);
      server.watcher.on('unlink', refreshManifest);
      server.middlewares.use('/assets', serveAssets);
    },
    closeBundle() {
      if (!fs.existsSync(ASSETS_DIR)) return;
      fs.cpSync(ASSETS_DIR, path.join(outDir, 'assets'), {
        recursive: true,
        // Skip dotfiles and the folder's README/notes so they are not deployed.
        filter: (src) => !path.basename(src).startsWith('.') && !/\.md$/i.test(src),
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), drawableAssets()],
  // Keep the real public/ folder for favicons etc. Your images live in ./assets.
  publicDir: 'public',
  build: {
    outDir: 'dist',
    // Vite's hashed JS/CSS go to /static so they never collide with /assets/*
    assetsDir: 'static',
    sourcemap: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: (id) => (id.includes('node_modules/@firebase/firestore') || id.includes('node_modules/firebase/firestore') ? 'firestore' : undefined),
      },
    },
  },
  server: { port: 5173 },
});
