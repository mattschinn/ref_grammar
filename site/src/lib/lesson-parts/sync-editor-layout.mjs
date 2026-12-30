// Copy the author's keyboard layout out of the Editor (tools/notepad/index.html) into
// editor-layout.json, which the lessons' typewriter reads. The Editor stays the one place
// the layout is decided: never edit the JSON.
//
//   node src/lib/lesson-parts/sync-editor-layout.mjs            # rewrite it
//   node src/lib/lesson-parts/sync-editor-layout.mjs --check    # exit 1 if it is out of date
//
// (The Editor is one 100 KB page; importing it whole would send it to every learner.)

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const EDITOR = fileURLToPath(new URL('../../../../tools/notepad/index.html', import.meta.url));
const OUT = fileURLToPath(new URL('./editor-layout.json', import.meta.url));

export function readEditor() {
  const html = readFileSync(EDITOR, 'utf8');
  const core = html.match(/<script id="core">([\s\S]*?)<\/script>/)?.[1];
  const rows = html.match(/const KB_ROWS = (\[.*?\]);/)?.[1], start = html.match(/const KB_START = (\[.*?\]);/)?.[1];
  if (!core || !rows || !start) throw new Error('sync-editor-layout: the Editor no longer has its core script, KB_ROWS or KB_START where expected');
  const ed = vm.runInNewContext(`${core};({ TYPER_KEYS, BELOW_MARK, INTERPUNCT, markName, MARKS, markGlyph, orthoKey })`, { Intl });
  return { ...ed, rows: vm.runInNewContext(rows), start: vm.runInNewContext(start) };
}
export function layoutText() {
  const ed = readEditor();
  const keys = Object.fromEntries(Object.entries(ed.TYPER_KEYS).map(([k, t]) => {
    const marks = [...new Set(typeof t.mark === 'string' ? [t.mark] : Object.values(t.mark))];
    // what the key shows at rest: its marks on the letters the Editor draws them on
    const face = marks.map((c) => ed.markGlyph(ed.MARKS.find((m) => m.c === c && !m.dup))).join('');
    return [k, { mark: t.mark, side: t.side, on: t.on, face, names: marks.map(ed.markName) }];
  }));
  return JSON.stringify({ from: 'tools/notepad/index.html, by sync-editor-layout.mjs: do not edit', rows: ed.rows, start: ed.start, interpunct: ed.INTERPUNCT, keys }, null, 2) + '\n';
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const text = layoutText();
  let old = '';
  try { old = readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n'); } catch {}
  if (old === text) console.log('editor-layout.json is up to date');
  else if (process.argv.includes('--check')) { console.error('editor-layout.json is out of date: node src/lib/lesson-parts/sync-editor-layout.mjs'); process.exitCode = 1; }
  else { writeFileSync(OUT, text); console.log('editor-layout.json written'); }
}
