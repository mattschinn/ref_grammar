#!/usr/bin/env node
// Checks the picture lessons against the author's teaching pattern, the settled forms,
// the dictionary and the recordings. Reads only; takes about a second.
//
//   node .claude/skills/lesson-builder/scripts/check-lessons.mjs               every lesson
//     --lesson c1-l4        report one lesson (earlier ones are still read, for what is known)
//     --dir planning/chapter-1-draft   check drafts there instead of the site's lessons
//     --recordings          only the recording list, ready to read aloud
//     --where <form>        every place a spelling is used, for carrying a correction through
//     --note-recorded a,b   remember that these recordings say the forms as spelled now
//
// Exit code: 0 nothing to fix, 1 something to fix, 2 the check itself couldn't run
// (an unknown step type, unreadable yaml): add the step type to step-types.mjs.
//
// Says nothing about whether a scene reads, a joke lands or a form sounds right.

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALONE, STEP_TYPES } from './step-types.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const at = (...p) => path.join(repo, ...p);
const read = (p) => readFileSync(p, 'utf8').normalize('NFC');
const stop = (m) => { console.error(`CAN'T CHECK: ${m}`); process.exit(2); };
const args = process.argv.slice(2);
const KNOWN_ARGS = ['--lesson', '--dir', '--recordings', '--where', '--note-recorded'];
for (const a of args) if (a.startsWith('--') && !KNOWN_ARGS.includes(a)) stop(`unknown option ${a}`);
const opt = (k) => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1] ?? stop(`${k} needs a value`); };

const LESSONS = path.resolve(repo, opt('--dir') ?? 'site/src/content/picture-lessons');
if (!existsSync(LESSONS)) stop(`no folder ${LESSONS}`);
const AUDIO = at('site/public/audio/lessons');
const FORMS = at('planning/lesson-forms.md');
const RECORDED = path.join(here, '..', 'recorded-forms.json');

// --- spelling helpers
const bare = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').normalize('NFC');
const clean = (s) => s.normalize('NFC').toLowerCase().replace(/[!?.,…*`"“”]/g, '').replace(/\s+/g, ' ').trim();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const finder = (form) => new RegExp(`(?<![\\p{L}\\p{M}])${esc(clean(form))}(?![\\p{L}\\p{M}])`, 'giu');

// --- where a spelling is used
const files = (dir, re) => (existsSync(at(dir)) ? readdirSync(at(dir), { recursive: true }).filter((f) => re.test(f)).map((f) => path.join(dir, f).split(path.sep).join('/')) : []);
const CARRIERS = () => [...files('docs', /\.md$/), ...files('data/paradigms', /\.csv$/), ...files('site/src/content/picture-lessons', /\.yaml$/), 'planning/lesson-forms.md', 'planning/lessons-round-7-brief.md', 'site/src/pages/index.astro', ...files('site/src/lib', /\.(ts|js|mjs)$/), ...files('site/src/data', /\.json$/)].filter((f) => existsSync(at(f)));
/** Lines using a form. The dated notes at the end of a doc keep old spellings on purpose, and are left out. */
function uses(form, list = CARRIERS()) {
  const re = finder(form), out = [];
  for (const f of list) {
    let history = false;
    read(at(f)).split('\n').forEach((l, i) => {
      if (f.endsWith('.md') && /^#{1,3} /.test(l)) history = /changelog|versioning notes/i.test(l) || (history && /^###/.test(l));
      if (!history && (re.lastIndex = 0, re.test(l))) out.push({ file: f, line: i + 1, text: l.trim() });
    });
  }
  return out;
}
if (opt('--where')) {
  const hits = uses(opt('--where'));
  for (const h of hits) console.log(`${h.file}:${h.line}  ${h.text.slice(0, 140)}`);
  console.log(`\n${hits.length} line${hits.length === 1 ? '' : 's'} (dated change notes left out).`);
  process.exit(0);
}

// --- the site's own rules, read from its source so there is no second copy here
const need = createRequire(at('site/package.json'));
let yaml, esbuild;
try { yaml = need('js-yaml'); esbuild = need('esbuild'); } catch (e) { stop(`run "npm install" in site/ first (${e.message.split('\n')[0]})`); }
const siteModule = async (rel) => {
  const { outputFiles: [{ text: code }] } = esbuild.buildSync({ entryPoints: [at('site/src/lib', rel)], bundle: true, write: false, format: 'esm', logLevel: 'silent' });
  try { return await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`); } catch (e) { return stop(`site/src/lib/${rel} no longer loads on its own: ${e.message}`); }
};
const [{ clipsFor: siteClips, wordIds, lead, CLIP_PREFIX: SITE_PREFIX }, { endedUpWith, whatWentWrong }, { parseTreat }, { KID_IDS }] = await Promise.all(['lesson-sentences.ts', 'lesson-parts/sentence-match.ts', 'stage/treat.ts', 'stage/cast.ts'].map(siteModule));
// "Mom got me …" (its recordings have mom in them): the site's own prefix wins once it has one
const CLIP_PREFIX = { 'got-me': 'mom-got', ...SITE_PREFIX };
const clipsFor = (frame, t, parts) => { const [first, ...rest] = siteClips(null, t, parts); return [frame ? `${CLIP_PREFIX[frame]}-${first}` : first, ...rest]; };

// step types the site has and the table hasn't: fail even before a lesson uses one
const schema = read(at('site/src/content.config.ts')).split('const pictureLessons')[1]?.split(/\n\t\tsteps: /)[1];
if (!schema) stop('no picture-lesson steps found in site/src/content.config.ts (was it reorganised?)');
const siteTypes = [...schema.matchAll(/\btype: z\.literal\('([^']+)'\)/g)].map((m) => m[1]);
const problemsWithTable = siteTypes.filter((t) => !Object.hasOwn(STEP_TYPES, t));
if (problemsWithTable.length) stop(`step type${problemsWithTable.length > 1 ? 's' : ''} ${problemsWithTable.map((t) => `"${t}"`).join(', ')} in site/src/content.config.ts not described in step-types.mjs. Say there what a learner meets, is asked and hears in it.`);

// --- read the lessons, in teaching order
const lessons = readdirSync(LESSONS).filter((f) => f.endsWith('.yaml')).map((f) => {
  let d; try { d = yaml.load(read(path.join(LESSONS, f))); } catch (e) { stop(`${f}: ${e.message}`); }
  return { id: f.replace(/\.yaml$/, ''), d };
}).sort((a, b) => a.d.chapter - b.d.chapter || a.d.lesson - b.d.lesson);
const only = opt('--lesson');
if (only && !lessons.some((l) => l.id === only)) stop(`no lesson "${only}"`);

for (const L of lessons) {
  const { d } = L;
  L.items = new Map(d.words.map((w) => [w.id, { form: w.form, gloss: w.gloss, draft: w.draft, kind: w.kind ?? 'word' }]));
  if (d.pattern) L.items.set(`frame:${d.pattern.frame ?? 'go-ahead'}`, { ...d.pattern, kind: 'frame' });
  for (const [f, p] of Object.entries(d.patterns ?? {})) L.items.set(`frame:${f}`, { ...p, kind: 'frame' });
  const tools = {
    clipsFor, wordIds, endedUpWith, whatWentWrong, lead, CLIP_PREFIX, kids: KID_IDS, patterns: d.patterns ?? {},
    form: (id) => L.items.get(id)?.form ?? (() => { throw new Error(`needs the word "${id}"`); })(),
    flavors: d.words.filter((w) => w.kind === 'flavor').map((w) => w.id),
    moment: (id) => d.moments?.[id] ?? (() => { throw new Error(`no moment "${id}"`); })(),
    treat: (t) => parseTreat(t) ?? (() => { throw new Error(`"${t}" isn't an ice cream`); })(),
  };
  let section = 0;
  L.steps = d.steps.map((s, i) => {
    if (!Object.hasOwn(STEP_TYPES, s.type)) stop(`${L.id} step ${i}: unknown step type "${s.type}". Describe it in step-types.mjs.`);
    if (s.type === 'phase') section++;
    try { return { i, type: s.type, section, label: s.label, events: [], clips: [], ...STEP_TYPES[s.type](s, tools) }; } catch (e) { return stop(`${L.id} step ${i} (${s.type}): ${e.message}`); }
  });
}

// --- the settled forms: the tables in planning/lesson-forms.md, read by their column names
// (an id column, a "Settled" column, and any column of older spellings: "now", "earlier", "old").
// "same" in the settled column means the older one stands; "ask" means the author hasn't answered yet.
function settledForms() {
  if (!existsSync(FORMS)) return null;
  const rows = []; let col = null, heading = '';
  for (const l of read(FORMS).split('\n')) {
    if (/^#/.test(l)) heading = l;
    if (!l.trim().startsWith('|')) { col = null; continue; }
    const cells = l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.replace(/[*`]/g, '').trim());
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    if (!col) {
      const find = (re) => cells.findIndex((c) => re.test(c));
      col = { id: find(/\bids?\b/i), settled: find(/settled/i), old: cells.flatMap((c, i) => (/\bnow\b|earlier|\bold\b/i.test(c) && !/settled/i.test(c) ? [i] : [])) };
      continue;
    }
    if (col.id < 0 || col.settled < 0) continue;
    const olds = col.old.flatMap((i) => (cells[i] ?? '').split(/\s*[,;]\s*/)).filter((o) => /\p{L}/u.test(o) && !/^\(/.test(o));
    const open = /\bask\b/i.test(cells[col.settled]), form = cells[col.settled].replace(/,?\s*\bask\b/i, '').trim();
    const id = cells[col.id].replace(/\s*\(.*\)$/, '');
    rows.push({ id: /pattern|frame/i.test(heading) ? `frame:${id}` : id, settled: /^same$/i.test(form) || !form ? olds[0] : form, old: olds, open });
  }
  if (!rows.length || rows.some((r) => !r.settled)) stop('planning/lesson-forms.md: every table needs an "id" and a "Settled" column, and "same" needs an older form beside it');
  return rows;
}
const settled = settledForms();
/** The row for a lesson's form: the one that agrees with it, else the one with its id. */
const settledFor = (id, form) => settled?.find((r) => clean(r.settled) === clean(form) && r.id.startsWith('frame:') === id.startsWith('frame:')) ?? settled?.find((r) => r.id === id)
  // one word of a settled phrase: "enhhii" of "enhhii a rhip"
  ?? (settled?.some((r) => clean(r.settled).split(' ').includes(clean(form))) ? { id, settled: form, old: [] } : undefined);

// --- the dictionary's headwords
const heads = read(at('docs/dictionary/dictionary.md')).split(/^## 4\. Entries/m)[1]?.split(/^## 5\./m)[0].match(/^### .+$/gm)?.map((h) => clean(h.slice(4).replace(/\s*\([^)]*\)\s*$/, ''))) ?? stop('no "## 4. Entries" in dictionary.md');
const headSet = new Set(heads), headBare = new Map(heads.map((h) => [bare(h), h]));

// --- the recordings
const audioFiles = new Map(); // key -> set of speakers ('' = the plain file)
if (existsSync(AUDIO)) for (const dir of readdirSync(AUDIO).filter((x) => /^c\d+-/.test(x))) for (const f of readdirSync(path.join(AUDIO, dir))) {
  const m = /^([^.]+)(?:\.([^.]+))?\.mp3$/.exec(f);
  if (m) { const k = `${dir.split('-')[0]} ${m[1]}`; if (!audioFiles.has(k)) audioFiles.set(k, new Set()); audioFiles.get(k).add(m[2] ?? ''); }
}
const PREFIX_FRAME = Object.fromEntries(Object.entries(CLIP_PREFIX).map(([f, p]) => [p, f]));
/** What a recording says, in its settled spelling. */
function clipText(L, key) {
  const item = (id) => { const it = L.items.get(id); return it && { ...it, form: settledFor(id, it.form)?.settled ?? it.form }; };
  if (item(key)) return [item(key).form, item(key).gloss];
  const start = Object.keys(ALONE).find((f) => ALONE[f] === key), fr = start && item(`frame:${start}`);
  if (fr) return [fr.form, `${fr.gloss} (the start alone)`];
  if (key.startsWith('ask-') && item(key.slice(4))) { const w = item(key.slice(4)); return [`${w.form.replace(/[!.]$/, '')}?`, `${w.gloss}? (asking back)`]; }
  const prefix = Object.keys(PREFIX_FRAME).filter((p) => key.startsWith(`${p}-`)).sort((a, b) => b.length - a.length)[0];
  const f = prefix && item(`frame:${PREFIX_FRAME[prefix]}`), end = prefix && key.slice(prefix.length + 1);
  if (!f) return null;
  const w = item(/^(one|two|three)-scoops?$/.exec(end)?.[1] ?? end);
  if (!w) return null;
  // "ended up with a cup": the article comes between; "mom got me mint": who did it comes first
  const art = ['cup', 'cone'].includes(end) ? item('a') : null, subj = f.subject && item(f.subject);
  return [[subj?.form, f.form, art?.form, w.form].filter(Boolean).join(' '), `${subj ? `${subj.gloss} ` : ''}${f.gloss.replace('…', `${art ? 'a ' : ''}${w.gloss}`)}`];
}
const recorded = existsSync(RECORDED) ? JSON.parse(read(RECORDED)) : {};
if (opt('--note-recorded')) {
  for (const k of opt('--note-recorded').split(',')) {
    const L = lessons.findLast((x) => clipText(x, k) && audioFiles.has(`c${x.d.chapter} ${k}`)) ?? stop(`"${k}": no such recording, or no lesson says it`);
    recorded[`c${L.d.chapter} ${k}`] = clipText(L, k)[0];
  }
  writeFileSync(RECORDED, `${JSON.stringify(Object.fromEntries(Object.entries(recorded).sort()), null, 1)}\n`);
  console.log(`noted in ${path.relative(repo, RECORDED)}`);
  process.exit(0);
}

// --- one lesson
const NEW_WORDS_MAX = 8;
const seenBefore = new Map(); // item -> lesson that taught it
const formBefore = new Map(); // item -> { form, lesson }
const open = new Set(), toRecord = new Map(), stale = new Map(), noEntry = new Map();
let failures = 0;

for (const L of lessons) {
  const must = [], should = [], notes = [];
  const name = (id) => { const it = L.items.get(id); return it ? `*${it.form}*${it.kind === 'frame' ? ' …' : ''} (${it.gloss.replace(/\s*…\s*/, '').trim()})` : id; };
  const where = (s) => `step ${s.i}`;
  const events = L.steps.flatMap((s) => s.events.map(([act, item, alone]) => ({ act, item, alone, s })));
  const taught = [...new Set(events.filter((e) => e.act !== 'offer').map((e) => e.item))];
  for (const item of new Set(events.map((e) => e.item))) if (!L.items.has(item)) must.push(`${item} is used but not among the lesson's words or patterns.`);
  const fresh = taught.filter((x) => !seenBefore.has(x)), known = taught.filter((x) => seenBefore.has(x));

  // introduced -> picked out against other words -> spelled -> put in sentences
  for (const item of fresh) {
    const ev = events.filter((e) => e.item === item && e.act !== 'offer');
    const first = (f) => ev.find(f)?.s;
    const meet = first((e) => e.act === 'meet'), hear = first((e) => e.act === 'hear');
    const asked = first((e) => e.act === 'test' || e.act === 'spell');
    const pick = first((e) => e.act === 'test' && e.alone), spell = first((e) => e.act === 'spell' && e.alone);
    const inTiles = first((e) => e.act === 'test' && !e.alone), inTyping = first((e) => e.act === 'spell' && !e.alone), used = [inTiles, inTyping].filter(Boolean).sort((a, b) => a.i - b.i)[0];
    if (asked && !(meet && meet.i < asked.i)) must.push(hear && hear.i <= asked.i
      ? `${name(item)} has no introduction of its own: first heard inside a sentence (${where(hear)}), then asked for (${where(asked)}).`
      : `${name(item)} is asked for (${where(asked)}) before it is introduced${meet ? ` (${where(meet)})` : ' at all'}.`);
    const early = events.find((e) => e.item === item && e.act === 'offer');
    const firstShown = [meet, hear].filter(Boolean).sort((a, b) => a.i - b.i)[0];
    if (early && (!firstShown || early.s.i < firstShown.i)) should.push(`${name(item)} is a wrong answer (${where(early.s)}) before it is introduced.`);
    if (!asked) must.push(`${name(item)} is introduced but never tested or spelled.`);
    else {
      if (!pick) must.push(`${name(item)} is never picked out against other words by itself${used ? ' (only inside sentences)' : ''}.`);
      if (!spell) (inTyping ? should : must).push(`${name(item)} is ${inTyping ? `spelled only inside a sentence (${where(inTyping)})` : 'never spelled'}.`);
      if (pick && spell && spell.i < pick.i) should.push(`${name(item)} is spelled (${where(spell)}) before it is picked out against other words (${where(pick)}).`);
      const late = [['picked out', pick], ['spelled', spell]].filter(([, s]) => s && used && used.i < s.i);
      if (late.length) should.push(`${name(item)} is used in a sentence (${where(used)}) before it is ${late.map(([w, s]) => `${w} by itself (${where(s)})`).join(' or ')}.`);
      if (inTyping && inTiles && inTyping.i < inTiles.i) should.push(`${name(item)}: a sentence is typed (${where(inTyping)}) before one is built from tiles (${where(inTiles)}).`);
    }
  }
  // a piece of a phrase nobody was shown: "in a" inside "in a cup"
  const single = new Set(L.d.words.flatMap((w) => (w.kind === 'phrase' || w.kind === 'count' ? [] : clean(w.form).split(' '))));
  for (const f of L.items) if (f[1].kind === 'frame') clean(f[1].form).split(' ').forEach((x) => single.add(x));
  const pieces = new Map();
  for (const id of fresh) if (['phrase', 'count'].includes(L.items.get(id)?.kind)) for (const p of clean(L.items.get(id).form).split(' ')) if (!single.has(p)) pieces.set(p, [...(pieces.get(p) ?? []), id]);
  for (const [p, list] of pieces) should.push(`*${p}* appears only inside ${list.map(name).join(', ')}; it has no panel of its own.`);

  if (fresh.length > NEW_WORDS_MAX) should.push(`${fresh.length} new words and frames; the plan's limit is ${NEW_WORDS_MAX}.`);
  const idle = [...L.items.keys()].filter((id) => !events.some((e) => e.item === id));
  if (idle.length) notes.push(`Listed but never used: ${idle.map(name).join(', ')}.`);

  // sections
  const sections = Map.groupBy(L.steps.filter((s) => s.type !== 'phase'), (s) => s.section);
  const label = (n) => L.steps.find((s) => s.type === 'phase' && s.section === n)?.label ?? 'before the first section';
  for (const [n, steps] of sections) {
    const turns = Map.groupBy(steps.filter((s) => s.turn), (s) => s.turn);
    for (const [who, ss] of turns) if (ss.length > 1) must.push(`${who} has ${ss.length} turns in "${label(n)}" (${ss.map(where).join(', ')}).`);
  }
  for (const [n] of L.steps.filter((s) => s.type === 'phase').map((s) => [s.section])) if (!sections.has(n)) must.push(`Section "${label(n)}" is empty.`);
  const played = L.steps.filter((s) => s.stage), scene = played.find((s) => s.stage === 'scene' || s.stage === 'game'), lastScene = played.findLast((s) => s.stage === 'scene' || s.stage === 'game');
  if (!scene) notes.push('It never ends on a many-scene exercise (order, then what they got).');
  else {
    const after = played.find((s) => s.i > lastScene.i && s.stage !== lastScene.stage);
    if (after) should.push(`Sections out of order: "${label(after.section)}" (${where(after)}) comes after the many-scene exercises; those go last.`);
    for (const item of fresh) { const m = events.find((e) => e.item === item && e.act === 'meet'); if (m && m.s.i > scene.i) must.push(`Sections out of order: ${name(item)} is introduced (${where(m.s)}) after the many-scene exercises begin (${where(scene)}).`); }
  }

  // forms
  for (const [id, it] of L.items) {
    const b = formBefore.get(id);
    if (b && b.form !== it.form) must.push(`${id}: *${it.form}* here, *${b.form}* in ${b.lesson}.`);
    formBefore.set(id, { form: it.form, lesson: L.id });
    if (settled) {
      const r = settledFor(id, it.form);
      if (!r) should.push(`${id}: *${it.form}* isn't in planning/lesson-forms.md.`);
      else {
        if (clean(r.settled) !== clean(it.form)) must.push(`${id}: *${it.form}* should be *${r.settled}* (planning/lesson-forms.md).`);
        if (r.open) open.add(r.settled);
      }
    }
    if (it.draft) notes.push(`Draft form, for the author: *${it.form}* (${it.draft}).`);
    for (const t of clean(settledFor(id, it.form)?.settled ?? it.form).split(' ')) if (!headSet.has(t)) {
      const near = headBare.get(bare(t));
      if (!noEntry.has(t)) noEntry.set(t, { near, frame: id.startsWith("frame:"), lessons: new Set() });
      noEntry.get(t).lessons.add(L.id);
    }
  }

  // recordings: a speaker plays their own file, else the plain one
  let silent = 0; const ch = `c${L.d.chapter}`, wants = new Map(), alias = new Map();
  for (const s of L.steps) for (const [key0, who, word] of s.clips) {
    const key = word && !audioFiles.has(`${ch} ${key0}`) ? word : key0; // a line's own recording is optional
    if (word && key !== word) alias.set(key, word);
    if (!wants.has(key)) wants.set(key, new Set());
    wants.get(key).add(who);
  }
  for (const [key, whos] of wants) {
    const have = audioFiles.get(`${ch} ${key}`) ?? new Set(), text = clipText(L, alias.get(key) ?? key);
    if (!text) { must.push(`Recording "${key}": the lesson has no words for it.`); continue; }
    const lack = have.has('') ? [] : [...whos].filter((w) => !have.has(w));
    if (lack.length) { silent++; const k = `${ch} ${key}`; if (!toRecord.has(k)) toRecord.set(k, { key, text, who: new Set(), lessons: new Set(), some: have.size > 0 }); lack.forEach((w) => toRecord.get(k).who.add(w)); toRecord.get(k).lessons.add(L.id); }
    const then = recorded[`${ch} ${key}`];
    if (have.size && then && clean(then) !== clean(text[0])) { if (!stale.has(key)) stale.set(key, { then, now: text[0], lessons: new Set() }); stale.get(key).lessons.add(L.id); }
  }
  if (silent) notes.push(`${silent} of ${wants.size} recordings missing for at least one speaker (list below).`);

  fresh.forEach((x) => seenBefore.set(x, L.id));
  if (only && L.id !== only) continue;
  if (must.length) failures++;
  if (args.includes('--recordings')) continue;
  console.log(`\n${L.id}  ${L.d.title}  (${L.steps.filter((s) => s.type !== 'phase').length} slides, ${sections.size} sections)`);
  console.log(`  New: ${fresh.map(name).join(', ') || 'nothing'}`);
  if (known.length) console.log(`  Known from earlier: ${known.map((x) => `${name(x)} [${seenBefore.get(x)}]`).join(', ')}`);
  for (const [head, list] of [['FIX', must], ['LOOK AT', should], ['NOTE', notes]]) for (const m of list) console.log(`  ${head}: ${m}`);
}

const shown = (o) => !only || o.lessons.has(only);
if (!args.includes('--recordings')) {
  const missing = [...noEntry].filter(([, o]) => shown(o));
  console.log(`\nWords with no dictionary entry in their settled spelling: ${missing.length || 'none'}`);
  for (const [t, o] of missing) console.log(`  *${t}*${o.near ? ` (compare *${o.near}*)` : ''}${o.frame ? " (part of a verb frame: may belong in verbal-system.md instead)" : ""}  ${[...o.lessons].join(', ')}`);
  if (settled) {
    const old = settled.flatMap((r) => r.old.filter((o) => clean(o) !== clean(r.settled)).map((o) => ({ o, now: r.settled, hits: uses(o, CARRIERS().filter((f) => !f.startsWith('planning/'))) }))).filter((x) => x.hits.length);
    console.log(`\nOld spellings still in use: ${old.length || 'none'}`);
    for (const x of old) console.log(`  *${x.o}* (now *${x.now}*): ${[...Map.groupBy(x.hits, (h) => h.file)].map(([f, h]) => `${f} ×${h.length}`).join(', ')}`);
    if (open.size) console.log(`\nSpellings waiting for the author (settle these before recording): ${[...open].map((x) => `*${x}*`).join(', ')}`);
  } else console.log('\nForms were compared between lessons only: planning/lesson-forms.md is not there.');
}
const redo = [...stale].filter(([, o]) => shown(o));
if (redo.length) {
  console.log(`\nRecorded under an older spelling: ${redo.length}. Listen, and record again if the sound changed.`);
  for (const [k, o] of redo) console.log(`  ${k}: read as *${o.then}*, now *${o.now}*${bare(clean(o.then)) === bare(clean(o.now)) ? ' (only the marks differ)' : ''}`);
}
const list = [...toRecord.values()].filter(shown);
console.log(`\nTo record: ${list.length || 'nothing'}${list.length ? '. Say the number, then the line two or three times.' : ''}`);
list.forEach((r, i) => console.log(`  ${String(i + 1).padStart(2)}. ${r.text[0]}   "${r.text[1]}"   file ${r.key}; ${r.who.size > 4 ? `any child, one plain take (${r.who.size} speakers)` : [...r.who].join(', ')}${r.some ? ' (others have it)' : ''}${[...open].some((o) => r.text[0].includes(o)) ? ' [spelling still open]' : ''}`));
process.exit(failures ? 1 : 0);
