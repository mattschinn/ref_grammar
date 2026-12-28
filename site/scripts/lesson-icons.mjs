// Pre-render the lesson icons (src/lib/icon-art/) to public/lessons/icons/<name>.png:
//
//   npx astro dev --port 4410          # in another terminal (or any running dev server)
//   node scripts/lesson-icons.mjs [--port 4410] [--name bell,ear]
//   node scripts/lesson-icons.mjs --frames [--name tile]   # the paper pieces (frames.ts), to frames/<name>.png
//
// Headless Edge (or Chrome) opens /lessons/icon-sheet/?png=1, which paints each
// icon with the pencil and the WebGL wash and prints it as a data URL; this script
// shrinks it to 192 px and saves a palette PNG. Look at them on dark and light at
// /lessons/icon-sheet/?saved=1. Rerun after changing a drawing.

import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const port = opt('port', '4321');
const only = opt('name', ''), frames = args.includes('--frames');

const browser = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].find((b) => existsSync(b));
if (!browser) { console.error('lesson-icons: no Edge or Chrome found'); process.exit(1); }

const profile = await mkdtemp(path.join(tmpdir(), 'lesson-icons-'));
const url = `http://localhost:${port}/ref_grammar/lessons/icon-sheet/?png=1${frames ? '&frames=1' : ''}${only ? `&name=${encodeURIComponent(only)}` : ''}`;
const dom = await new Promise((resolve, reject) => {
  const p = spawn(browser, [
    '--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--window-size=1300,900',
    '--virtual-time-budget=20000', `--user-data-dir=${profile}`, '--dump-dom', url,
  ]);
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.on('error', reject);
  p.on('close', () => resolve(out));
});
await rm(profile, { recursive: true, force: true }).catch(() => {});

const m = dom.match(/PNGS:(\{.*?\}):END/s);
if (!m) {
  console.error(`lesson-icons: no pictures (${dom.match(/ERROR:([^<]*)/)?.[1].trim() ?? `is a dev server running on port ${port}?`})`);
  process.exit(1);
}
const dir = path.join(site, 'public', 'lessons', 'icons', frames ? 'frames' : '');
await mkdir(dir, { recursive: true });
for (const [name, data] of Object.entries(JSON.parse(m[1]))) {
  const file = path.join(dir, `${name}.png`);
  const pic = sharp(Buffer.from(data.split(',')[1], 'base64'));
  const { size } = await (frames ? pic : pic.resize(192, 192)).png({ palette: true, colours: 128, effort: 10 }).toFile(file);
  console.log(`${file}  ${(size / 1024).toFixed(1)} KB`);
}
