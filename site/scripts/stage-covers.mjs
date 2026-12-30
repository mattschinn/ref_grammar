// Pre-render the picture lessons' cover pictures from the canvas stage
// (planning/lessons-plan.md §15). The stage paints in a browser (pencil + the
// WebGL wash), so covers are made ahead of the build, like the quickrefs:
//
//   npx astro dev --port 4410          # in another terminal (or any running dev server)
//   node scripts/stage-covers.mjs [--port 4410] [--id c1-l1]
//
// For each lesson in src/content/picture-lessons/, headless Edge (or Chrome)
// with SwiftShader WebGL opens /lessons/stage-cover/?id=<id>, which draws the
// lesson's `cover:` and prints the picture as a data URL; this script writes it
// to site/covers/<id>.png, which is not published: the lesson page and the lesson index
// use a small WebP made from it (src/pages/lessons/cover/[id].webp.ts). Rerun after changing a
// cover, the cast or a set.

import { readdir, mkdir, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const port = opt('port', '4321');
const only = opt('id', null);

const BROWSERS = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
];
const browser = BROWSERS.find((b) => existsSync(b));
if (!browser) { console.error('stage-covers: no Edge or Chrome found'); process.exit(1); }

function dumpDom(url) {
  return new Promise(async (resolve, reject) => {
    const profile = await mkdtemp(path.join(tmpdir(), 'stage-covers-'));
    const p = spawn(browser, [
      '--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars',
      '--window-size=1300,900', '--virtual-time-budget=20000', `--user-data-dir=${profile}`, '--dump-dom', url,
    ]);
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.on('error', reject);
    p.on('close', async () => { await rm(profile, { recursive: true, force: true }).catch(() => {}); resolve(out); });
  });
}

const dir = path.join(site, 'src', 'content', 'picture-lessons');
const ids = (await readdir(dir)).filter((f) => f.endsWith('.yaml')).map((f) => f.replace(/\.yaml$/, '')).filter((id) => !only || id === only);
const outDir = path.join(site, 'covers');
await mkdir(outDir, { recursive: true });
let failed = 0;
for (const id of ids) {
  const url = `http://localhost:${port}/ref_grammar/lessons/stage-cover/?id=${encodeURIComponent(id)}&q=normal`;
  const dom = await dumpDom(url);
  const m = dom.match(/PNG:data:image\/png;base64,([A-Za-z0-9+/=]+)/);
  if (!m) {
    failed++;
    const err = dom.match(/ERROR:([^<]*)/);
    console.error(`${id}: no picture${err ? ` (${err[1].trim()})` : dom ? '' : ` (is a dev server running on port ${port}?)`}`);
    continue;
  }
  const file = path.join(outDir, `${id}.png`);
  await writeFile(file, Buffer.from(m[1], 'base64'));
  console.log(file);
}
process.exit(failed ? 1 : 0);
