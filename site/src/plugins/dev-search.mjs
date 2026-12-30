// Search under `astro dev`. Starlight's search box reads a Pagefind index that only
// exists after a build, so in dev the box says so instead of searching. This makes the
// index from the running dev server's own pages and serves it where the box looks for it.
//
//   - Same pages, same Pagefind, same box as the built site: results match production.
//   - The index is made when someone first searches, and again at the first search after a
//     page under src/content/docs/ changes. If making it fails, the reason is logged and
//     the search box finds nothing until the next try, rather than answering from old pages.
//   - Dev only: under `astro build` this integration adds nothing at all.

import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as pagefind from 'pagefind';

const SEARCH_BOX = /@astrojs\/starlight\/components\/Search\.astro$/;
const TYPES = { js: 'text/javascript', css: 'text/css', json: 'application/json' };
const QUIET_MS = 400; // build-content rewrites many files at once: wait for it to finish

export default function devSearch() {
  let base = '';
  let docsDir = '';
  return {
    name: 'dev-search',
    hooks: {
      'astro:config:setup'({ command, config, updateConfig, logger }) {
        if (command !== 'dev') return;
        base = config.base.replace(/\/$/, '');
        docsDir = path.join(fileURLToPath(config.srcDir), 'content', 'docs');
        updateConfig({
          vite: {
            optimizeDeps: { include: ['@pagefind/default-ui'] },
            plugins: [
              {
                // the box checks import.meta.env.DEV to show its "only in production" note
                name: 'dev-search:box',
                enforce: 'pre',
                async load(id) {
                  if (!SEARCH_BOX.test(id.replace(/\\/g, '/'))) return;
                  const src = await readFile(id, 'utf8');
                  const out = src.replaceAll('import.meta.env.DEV', 'false');
                  if (out === src) logger.warn("Starlight's Search.astro has changed: the search box may stay off in dev (src/plugins/dev-search.mjs)");
                  return out;
                },
              },
            ],
          },
        });
      },

      'astro:server:setup'({ server, logger }) {
        const files = new Map(); // path -> bytes; older indexes stay, for pages already open
        let stale = true;
        let changedAt = 0;
        let making = null;

        const touched = (file) => {
          if (!path.resolve(file).startsWith(docsDir)) return;
          stale = true;
          changedAt = Date.now();
        };
        for (const ev of ['add', 'change', 'unlink']) server.watcher.on(ev, touched);

        async function make() {
          while (Date.now() - changedAt < QUIET_MS) await new Promise((ok) => setTimeout(ok, QUIET_MS));
          const t0 = Date.now();
          const madeFrom = changedAt;
          const { index, errors } = await pagefind.createIndex();
          if (!index) throw new Error(errors.join('; '));
          try {
            const pages = (await readdir(docsDir, { recursive: true }))
              .filter((f) => /\.mdx?$/.test(f))
              .map((f) => '/' + f.replace(/\\/g, '/').replace(/(^|\/)index\.mdx?$|\.mdx?$/, '$1').replace(/\/?$/, '/'));
            const origin = `http://localhost:${server.httpServer.address().port}`;
            for (const url of pages) {
              // right after a start or a rewrite, Astro answers 404 until it has read the file
              let res = await fetch(origin + base + url);
              for (let i = 0; res.status === 404 && i < 40; i++) {
                await new Promise((ok) => setTimeout(ok, 500));
                res = await fetch(origin + base + url);
              }
              if (!res.ok) throw new Error(`${url} answered ${res.status}`);
              const added = await index.addHTMLFile({ url, content: await res.text() });
              if (added.errors.length) throw new Error(`${url}: ${added.errors.join('; ')}`);
            }
            const made = await index.getFiles();
            if (made.errors.length) throw new Error(made.errors.join('; '));
            for (const f of made.files) files.set(f.path.replace(/\\/g, '/'), Buffer.from(f.content));
            stale = changedAt !== madeFrom;
            logger.info(`search index made from ${pages.length} pages in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
          } finally {
            await index.deleteIndex();
          }
        }

        server.middlewares.use(async (req, res, next) => {
          const url = decodeURIComponent((req.url || '').split('?')[0]);
          const at = url.startsWith(`${base}/pagefind/`) ? base.length : 0;
          if (!url.startsWith('/pagefind/', at)) return next();
          const name = url.slice(at + '/pagefind/'.length);
          try {
            // the entry file is what a page reads first, and reads afresh: the moment to be current
            if (stale && (!files.size || name === 'pagefind-entry.json' || name === 'pagefind.js')) await (making ??= make().finally(() => { making = null; }));
          } catch (e) {
            logger.error(`could not make the search index: ${e.message}`);
            res.statusCode = 503;
            return res.end();
          }
          const body = files.get(name);
          if (!body) return next();
          res.setHeader('Content-Type', TYPES[name.split('.').pop()] ?? 'application/octet-stream');
          res.setHeader('Cache-Control', 'no-store');
          res.end(body);
        });
      },
    },
  };
}
