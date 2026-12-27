import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

function localContentApiPlugin(): Plugin {
  return {
    name: 'local-content-api',
    configureServer(server) {
      server.middlewares.use('/api/save-content', (req, res, next) => {
        if (req.method !== 'POST') return next();
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            const outPath = path.resolve(process.cwd(), 'public', 'content.json');
            fs.mkdirSync(path.dirname(outPath), { recursive: true });

            // Keep rolling backups before overwriting so edits are never lost
            if (fs.existsSync(outPath)) {
              const backupDir = path.resolve(process.cwd(), '.content-backups');
              fs.mkdirSync(backupDir, { recursive: true });
              const stamp = new Date().toISOString().replace(/[:.]/g, '-');
              fs.copyFileSync(outPath, path.join(backupDir, `content-${stamp}.json`));
              const files = fs
                .readdirSync(backupDir)
                .filter((f) => f.startsWith('content-'))
                .sort();
              while (files.length > 30) {
                const oldest = files.shift();
                if (oldest) fs.unlinkSync(path.join(backupDir, oldest));
              }
            }

            fs.writeFileSync(outPath, JSON.stringify(parsed, null, 2), 'utf-8');
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, path: 'public/content.json' }));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: String(err) }));
          }
        });
      });

      server.middlewares.use('/api/upload-resource', (req, res, next) => {
        if (req.method !== 'POST') return next();
        const url = new URL(req.url || '/', 'http://127.0.0.1');
        const rawName = url.searchParams.get('name') || 'upload.bin';
        const safeName = path
          .basename(rawName)
          .replace(/[^a-zA-Z0-9._-]/g, '-');
        const chunks: Buffer[] = [];
        req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        req.on('end', () => {
          try {
            const outDir = path.resolve(process.cwd(), 'public', 'resources');
            fs.mkdirSync(outDir, { recursive: true });
            const outFile = path.join(outDir, safeName);
            fs.writeFileSync(outFile, Buffer.concat(chunks));
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                ok: true,
                filename: safeName,
                href: `/resources/${safeName}`,
              })
            );
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: String(err) }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localContentApiPlugin()],
  server: {
    watch: {
      ignored: ['**/public/resources/**', '**/.content-backups/**'],
    },
  },
});
