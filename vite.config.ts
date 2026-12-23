import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const DATA_MARKER = '// === WRAPPED_DATA_START ===';
const ALLOWED_FOLDERS = new Set(['photos', 'illustrations', 'audio', 'video']);

function sanitizeFileName(raw: string): string {
  const ext = path.extname(raw).toLowerCase();
  const base = path
    .basename(raw, path.extname(raw))
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  const safeBase = base || `media-${Date.now()}`;
  const safeExt = ext.replace(/[^a-z0-9.]/g, '') || '.bin';
  return `${safeBase}${safeExt}`;
}

function listFolderFiles(folder: string): string[] {
  const dir = path.resolve(process.cwd(), 'public/media', folder);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `/media/${folder}/${entry.name}`)
    .sort((a, b) => a.localeCompare(b));
}

function devWrappedCmsPlugin(): Plugin {
  return {
    name: 'dev-wrapped-cms',
    apply: 'serve',
    configureServer(server) {
      // 1. Save wrappedData.ts directly to disk
      server.middlewares.use('/__dev/save-wrapped-data', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }

        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body) as { data?: unknown };
            if (!parsed || typeof parsed.data !== 'object' || parsed.data === null) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: false, error: 'Missing data payload' }));
              return;
            }

            const filePath = path.resolve(process.cwd(), 'src/data/wrappedData.ts');
            const existing = fs.readFileSync(filePath, 'utf-8');
            const markerIdx = existing.indexOf(DATA_MARKER);

            if (markerIdx === -1) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(
                JSON.stringify({
                  ok: false,
                  error: 'Marker // === WRAPPED_DATA_START === not found in wrappedData.ts',
                })
              );
              return;
            }

            const header = existing.slice(0, markerIdx + DATA_MARKER.length);
            const serialized = JSON.stringify(parsed.data, null, 2);
            const nextFile = `${header}\nexport const wrappedData: WrappedConfig = ${serialized};\n`;

            fs.writeFileSync(filePath, nextFile, 'utf-8');

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true }));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                ok: false,
                error: err instanceof Error ? err.message : 'Unknown error',
              })
            );
          }
        });
      });

      // 2. List existing media files in public/media/{photos,illustrations,audio,video}
      server.middlewares.use('/__dev/list-media', (req, res, next) => {
        if (req.method !== 'GET') {
          next();
          return;
        }
        try {
          const payload = {
            ok: true,
            photos: listFolderFiles('photos'),
            illustrations: listFolderFiles('illustrations'),
            audio: listFolderFiles('audio'),
            video: listFolderFiles('video'),
          };
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(payload));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              ok: false,
              error: err instanceof Error ? err.message : 'Failed to list media',
            })
          );
        }
      });

      // 3. Upload raw binary media file directly into public/media/<folder>/
      server.middlewares.use('/__dev/upload-media', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }
        try {
          const parsedUrl = new URL(req.url ?? '', 'http://localhost');
          const folder = parsedUrl.searchParams.get('folder') ?? '';
          const rawName = parsedUrl.searchParams.get('filename') ?? '';

          if (!ALLOWED_FOLDERS.has(folder)) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: 'Invalid media folder' }));
            return;
          }

          const safeName = sanitizeFileName(rawName || `upload-${Date.now()}`);
          const targetDir = path.resolve(process.cwd(), 'public/media', folder);
          fs.mkdirSync(targetDir, { recursive: true });
          const targetPath = path.join(targetDir, safeName);

          const chunks: Buffer[] = [];
          req.on('data', (chunk: Buffer) => {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          });
          req.on('end', () => {
            try {
              const fileBuffer = Buffer.concat(chunks);
              fs.writeFileSync(targetPath, fileBuffer);
              const publicPath = `/media/${folder}/${safeName}`;
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: true, path: publicPath }));
            } catch (writeErr) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(
                JSON.stringify({
                  ok: false,
                  error: writeErr instanceof Error ? writeErr.message : 'Write failed',
                })
              );
            }
          });
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              ok: false,
              error: err instanceof Error ? err.message : 'Upload failed',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devWrappedCmsPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-motion': ['framer-motion', 'lucide-react'],
        },
      },
    },
  },
  server: {
    watch: {
      usePolling: true,
      interval: 600,
    },
  },
});
