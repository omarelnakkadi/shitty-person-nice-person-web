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

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function prerenderContentPlugin(): Plugin {
  return {
    name: 'prerender-content-html',
    apply: 'build',
    transformIndexHtml(html) {
      const contentPath = path.resolve(process.cwd(), 'public', 'content.json');
      if (!fs.existsSync(contentPath)) return html;
      const data = JSON.parse(fs.readFileSync(contentPath, 'utf-8')) as {
        title?: string;
        subtitle?: string;
        sections?: Array<{ id: string; heading?: string; body?: string }>;
        resourcesHeading?: string;
        resources?: Array<{
          id: string;
          tag?: string;
          title?: string;
          description?: string;
          href?: string;
        }>;
      };

      const title = data.title || 'Shitty Person, Nice Person';
      const subtitle = (data.subtitle || '').trim();
      const resources = Array.isArray(data.resources) ? data.resources : [];
      const bookResource =
        resources.find((r) => r.id === 'manuscript-pdf') ??
        resources.find(
          (r) =>
            (r.title || '').toLowerCase().includes('manuscript') ||
            (r.href || '').toLowerCase().endsWith('.pdf')
        );

      const topBookHtml = bookResource
        ? `<div class="top-book-link"><strong>Book / Manuscript:</strong> <a href="${escapeHtml(
            bookResource.href || ''
          )}" target="_blank" rel="noopener noreferrer">${escapeHtml(
            bookResource.title || ''
          )}</a> <span class="mono">[${escapeHtml(bookResource.tag || '')}${
            bookResource.description
              ? ` · ${escapeHtml(bookResource.description)}`
              : ''
          }]</span></div>`
        : '';

      const sectionsHtml = (data.sections || [])
        .filter((s) => (s.heading || '').trim() || (s.body || '').trim())
        .map((sec) => {
          const headingHtml = (sec.heading || '').trim()
            ? `<h2>${escapeHtml(sec.heading || '')}</h2>`
            : '';
          const parasHtml = (sec.body || '')
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean)
            .map(
              (p) =>
                `<p style="white-space:pre-line">${escapeHtml(p)}</p>`
            )
            .join('');
          return `<section id="${escapeHtml(sec.id)}">${headingHtml}${parasHtml}<hr /></section>`;
        })
        .join('');

      const resourcesHtml = resources
        .map(
          (res) =>
            `<li><a href="${escapeHtml(
              res.href || ''
            )}" target="_blank" rel="noopener noreferrer">${escapeHtml(
              res.title || ''
            )}</a> <span class="mono">[${escapeHtml(res.tag || '')}${
              res.description ? ` · ${escapeHtml(res.description)}` : ''
            }]</span></li>`
        )
        .join('');

      const prerendered = `<div id="top"><header><h1>${escapeHtml(title)}</h1>${
        subtitle ? `<p class="small">${escapeHtml(subtitle)}</p>` : ''
      }${topBookHtml}</header><hr /><main>${sectionsHtml}<section id="resources"><fieldset><legend>${escapeHtml(
        data.resourcesHeading || 'Resources'
      )}</legend><ul>${resourcesHtml}</ul></fieldset></section></main><hr /><footer class="small"><a href="#top">Back to top</a></footer></div>`;

      const safeJson = JSON.stringify(data).replace(/</g, '\\u003c');
      const inlineScript = `<script>window.__INITIAL_CONTENT__=${safeJson};</script>`;

      return html
        .replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(title)}</title>`)
        .replace(
          '<div id="root"></div>',
          `${inlineScript}<div id="root">${prerendered}</div>`
        );
    },
  };
}

export default defineConfig({
  plugins: [react(), localContentApiPlugin(), prerenderContentPlugin()],
  server: {
    watch: {
      ignored: ['**/public/resources/**', '**/.content-backups/**'],
    },
  },
});
