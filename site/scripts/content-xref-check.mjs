#!/usr/bin/env node
// Content cross-reference audit: does every conlang reference in the site's own
// authored content still resolve against the canon artifacts in src/generated/?
//
//   node scripts/content-xref-check.mjs            table of misses; exit 1 on any
//   node scripts/content-xref-check.mjs --all      also list the references that resolve
//
// It reads src/generated/{entries,examples}.json as they stand: run
// `node scripts/build-content.mjs` first if the docs changed since the last build.
//
// Checked (a miss fails):
//   lessons/*.yaml          dialogue ex, activity prompts + reply-match choices, speak  -> examples.json
//                           vocab word                                                  -> entries.json headword
//                           dialogue image, picture-choice choices                      -> public/img/lessons/<id>.svg
//   picture-lessons/*.yaml  every word id a moment line, bubble option, roots step,
//                           order step or flavour step names                           -> the lesson's own words[]
//   data/word-images.json   manifest key                                                -> entries.json headword
//                           file                                                        -> public/<file>
//   word-art/words/*.js     slug                                                        -> entries.json slug
// Reported, never failing (info):
//   picture-lessons words[].form that is not a dictionary headword. By design for now:
//   the chapter-1 forms are the author's lesson sketch, not dictionary entries yet
//   (planning/lessons-plan.md §14).
//
// Why: a canon respelling (e.g. the 2026-11-21 Dimples reform) changes headwords and
// can renumber examples; this lists every site-side reference left behind.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(siteRoot, 'src');
const pub = path.join(siteRoot, 'public');
const readJSON = (p) => JSON.parse(readFileSync(p, 'utf8'));
const rel = (p) => path.relative(siteRoot, p).split(path.sep).join('/');

const ENTRIES = readJSON(path.join(src, 'generated', 'entries.json'));
const EXAMPLES = readJSON(path.join(src, 'generated', 'examples.json'));
const SLUGS = new Set(Object.values(ENTRIES).map((e) => e.slug));
const HEAD_FOLD = new Map(Object.keys(ENTRIES).map((h) => [h.normalize('NFC').toLowerCase(), h]));

const rows = []; // { ok, file, where, kind, ref, note }
const info = [];
const add = (ok, file, where, kind, ref, note = '') => rows.push({ ok, file, where, kind, ref, note });

// A near-miss hint for a stale headword: same letters once diacritics are stripped.
const bare = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[ıǀ]/g, 'i').toLowerCase();
const BARE = new Map();
for (const h of Object.keys(ENTRIES)) BARE.set(bare(h), [...(BARE.get(bare(h)) ?? []), h]);
const hint = (w) => (BARE.get(bare(w)) ? `did you mean ${BARE.get(bare(w)).join(' / ')}?` : '');

const yamlFiles = (dir) =>
  existsSync(dir) ? readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)).map((f) => path.join(dir, f)) : [];

// ---------------------------------------------------------------- lessons
for (const f of yamlFiles(path.join(src, 'content', 'lessons'))) {
  const d = yaml.load(readFileSync(f, 'utf8'));
  const file = rel(f);
  const ex = (eid, where) => add(Boolean(EXAMPLES[eid]), file, where, 'example', eid, EXAMPLES[eid] ? '' : 'not in examples.json');
  const img = (id, where) => {
    const ok = existsSync(path.join(pub, 'img', 'lessons', `${id}.svg`));
    add(ok, file, where, 'image', id, ok ? '' : `public/img/lessons/${id}.svg missing`);
  };
  (d.dialogue ?? []).forEach((ln, i) => { ex(ln.ex, `dialogue ${i + 1}`); img(ln.image, `dialogue ${i + 1}`); });
  (d.activities ?? []).forEach((a, i) => {
    const where = `activity ${i + 1} (${a.type})`;
    ex(a.prompt, `${where} prompt`);
    for (const c of a.choices ?? []) (a.type === 'picture-choice' ? img : ex)(c, `${where} choice`);
  });
  (d.speak ?? []).forEach((eid) => ex(eid, 'speak'));
  (d.vocab ?? []).forEach((v) => {
    const ok = Boolean(ENTRIES[v.word]);
    add(ok, file, 'vocab', 'headword', v.word, ok ? '' : `not a headword. ${hint(v.word)}`.trim());
  });
}

// ---------------------------------------------------------------- picture lessons
for (const f of yamlFiles(path.join(src, 'content', 'picture-lessons'))) {
  const d = yaml.load(readFileSync(f, 'utf8'));
  const file = rel(f);
  const ids = new Set((d.words ?? []).map((w) => w.id));
  // a line says one word, or a list: words, and "frame:<name>" for a sentence pattern
  const wid = (ref, where) => {
    for (const id of [].concat(ref)) {
      const frame = String(id).match(/^frame:(.+)$/)?.[1];
      const ok = frame ? Boolean(d.patterns?.[frame]) : ids.has(id);
      add(ok, file, where, frame ? 'pattern' : 'word id', id, ok ? '' : `not in this lesson's ${frame ? 'patterns' : 'words[]'}`);
    }
  };
  for (const [mid, m] of Object.entries(d.moments ?? {})) (m.lines ?? []).forEach((l, i) => wid(l.say, `moment ${mid} line ${i}`));
  (d.steps ?? []).forEach((s, i) => {
    const where = `step ${i} (${s.type})`;
    for (const o of s.options ?? []) wid(o, where);
    for (const w of s.words ?? []) wid(w, where);
    if (s.flavor) wid(s.flavor, where);
    for (const w of s.ponder ?? []) wid(w, where);
    for (const w of s.distractors ?? []) wid(w, where);
    if (s.spotlight) wid(s.spotlight, where);
  });
  for (const w of d.words ?? []) {
    const plain = w.form.normalize('NFC').replace(/[!?.,;:"“”‘’¡¿…]/g, '').trim().toLowerCase();
    const head = HEAD_FOLD.get(plain);
    info.push({ file, id: w.id, form: w.form, note: head ? `= headword ${head}` : `not a headword ${hint(plain) ? '(' + hint(plain) + ')' : ''}`.trim() });
  }
}

// ---------------------------------------------------------------- word-photo manifest
{
  const f = path.join(src, 'data', 'word-images.json');
  const file = rel(f);
  for (const [k, v] of Object.entries(readJSON(f))) {
    const ok = Boolean(ENTRIES[k]);
    add(ok, file, 'key', 'headword', k, ok ? '' : `not a headword (photo orphaned). ${hint(k)}`.trim());
    if (v.file) {
      const fok = existsSync(path.join(pub, v.file));
      add(fok, file, `"${k}".file`, 'file', v.file, fok ? '' : `public/${v.file} missing`);
    }
  }
}

// ---------------------------------------------------------------- word-art drawings
{
  const { ART } = await import(pathToFileURL(path.join(src, 'word-art', 'index.js')).href);
  for (const d of Object.values(ART)) {
    for (const s of [].concat(d.slug)) {
      const ok = SLUGS.has(s);
      add(ok, `src/word-art/words/${d.theme}.js`, d.id, 'slug', s, ok ? '' : `not a dictionary slug. ${hint(s)}`.trim());
    }
  }
}

// ---------------------------------------------------------------- report
const table = (list, cols) => {
  const w = cols.map((c) => Math.max(c.length, ...list.map((r) => String(r[c] ?? '').length)));
  const line = (r) => cols.map((c, i) => String(r[c] ?? '').padEnd(w[i])).join('  ').trimEnd();
  console.log(line(Object.fromEntries(cols.map((c) => [c, c]))));
  console.log(w.map((n) => '-'.repeat(n)).join('  '));
  for (const r of list) console.log(line(r));
};

const misses = rows.filter((r) => !r.ok);
const byFile = {};
for (const r of rows) (byFile[r.file] ??= { refs: 0, misses: 0 }), byFile[r.file].refs++, r.ok || byFile[r.file].misses++;

console.log('Content cross-reference check (against src/generated/ + public/)\n');
table(Object.entries(byFile).map(([file, c]) => ({ file, refs: c.refs, misses: c.misses })), ['file', 'refs', 'misses']);

if (process.argv.includes('--all')) {
  console.log('\nAll references:');
  table(rows.map((r) => ({ ...r, status: r.ok ? 'ok' : 'MISS' })), ['status', 'file', 'where', 'kind', 'ref', 'note']);
}

if (info.length) {
  console.log('\nInfo (not failing): picture-lesson forms vs dictionary headwords');
  table(info, ['file', 'id', 'form', 'note']);
}

if (misses.length) {
  console.log(`\n${misses.length} unresolved reference${misses.length === 1 ? '' : 's'}:`);
  table(misses, ['file', 'where', 'kind', 'ref', 'note']);
  process.exit(1);
}
console.log(`\nAll ${rows.length} references resolve.`);
