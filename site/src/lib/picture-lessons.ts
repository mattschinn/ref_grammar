// Build-time preparation for picture lessons (Chapter 1+). Cross-checks every
// id a lesson file uses (words, cast, flavours, moments), so a typo never
// breaks a drill at runtime: a lesson with a broken id is left out of the site
// (no page, no index card) and the first problem is reported through
// contentIssue() (src/lib/content-issues.mjs), which STRICT_CONTENT=1 turns into
// a build failure. One bad lesson never takes the rest of the build down.
// It also looks up which author recordings exist. Missing audio warns but
// never blocks (same contract as src/lib/lessons.ts).
//
// Audio convention: public/audio/lessons/<lesson-id>/<word-id>.mp3, plus
// pattern-<flavor-id>.mp3 for each "Ounaheth X" sentence: the author's own
// voice. Beside either, an optional <key>.<castId>.mp3 (CAST_IDS, stage/cast.ts)
// is the same line in that character's voice, made by tools/audio-voice.py. A
// character's line plays their own file, else the plain one; a word with no
// speaker plays the plain file, else any character's.
//
// A moment line can also be a sentence (say: [word, frame:<frame>, word]): its text and
// recordings are worked out here (sentenceLine).
//
// Sentences are built from `patterns:` and the words (src/lib/lesson-sentences.ts): one recording per
// frame and flavour (pattern-mint, got-mint, ended-mint; mom-got-mint has *Baam* in it too), plus the
// counts and phrases on their own, played one after another. A sentence start alone is pattern, got,
// ended or got-me; the shopkeeper's offers are ask-<flavour>. A recording can sit in
// any lesson of the chapter: the lesson's own folder first, then the others.
//
// "Ended up with …" names only what went wrong (lesson-parts/sentence-match.ts). Without a flavour it is best
// recorded in one go: ended-cup, ended-cone, ended-one-scoop, ended-two-scoops, ended-three-scoops. Until
// those exist it is put together from its pieces (ended, a, cup, …).
//
// Dictionary: each word a bubble can show gets the entry it opens (lookup): the lesson's own `lemma:`, else
// the "Dictionary slug" column of planning/lesson-forms.md.
//
// Frames (planning/lessons-plan.md §15): each moment line's frame is resolved
// here (its own frame: override, else its word's), and the face icons for the
// frames a lesson uses are drawn here, so the player only places them.
//
// It also checks the vendored character library (src/vendor/characters/, copied
// from the scratch lab by scripts/sync-characters.mjs): a file whose sha256 no
// longer matches SOURCE.json was hand-edited. That warns, once per build.

import { createHash } from 'node:crypto';
import { statSync, existsSync, readdirSync } from 'node:fs';
import { coversDir, publicDir } from './site-paths';
import { FLAVORS } from './scene-art';
import { CAST, CAST_IDS, CHILD_IDS, KEEPER_ID, KID_IDS } from './stage/cast';
import { parseTreat } from './stage/treat';
import { CLIP_PREFIX, START_CLIP, lead, sentenceTokens, sentenceText, startFrame, startWithEnd, startWords, wordIds, type Part, type Start } from './lesson-sentences';
import { articleProblem, endedUpWith, outcomeProblem, whatWentWrong, type Order } from './lesson-parts/sentence-match';
import { frameIconSVG, type Frame } from './frame-faces';
import { contentIssue } from './content-issues.mjs';

// The vendored files go through Vite (not node:fs), so the check sees the source
// tree in dev and at build alike. ?raw is the file's UTF-8 text, so hashing it
// again as UTF-8 gives the file's own bytes.
const VENDOR = '../vendor/characters/';
const vendorFiles = import.meta.glob<string>('../vendor/characters/{lib,icons}/*', { query: '?raw', import: 'default', eager: true });
const vendorSource = Object.values(
  import.meta.glob<{ commit: string; files: Record<string, string> }>('../vendor/characters/SOURCE.json', { import: 'default', eager: true })
)[0];

let vendorChecked = false;
/** Warn when a vendored character file no longer matches its fingerprint in SOURCE.json (hand-edited). */
export function checkVendoredCharacters() {
  if (vendorChecked) return;
  vendorChecked = true;
  const warn = (m: string) => console.warn(`[picture-lessons] vendor/characters: ${m}`);
  const fix = 'resync with `npm run sync-characters`; a change goes to the lab as a request, not a patch here';
  if (!vendorSource) return warn(`SOURCE.json is missing; ${fix}`);
  const have: Record<string, string> = {};
  for (const [k, text] of Object.entries(vendorFiles)) have[k.slice(VENDOR.length)] = text;
  const edited: string[] = [], missing: string[] = [];
  for (const [rel, sum] of Object.entries(vendorSource.files)) {
    if (have[rel] === undefined) missing.push(rel);
    else if (createHash('sha256').update(have[rel], 'utf8').digest('hex') !== sum) edited.push(rel);
  }
  const extra = Object.keys(have).filter((rel) => !vendorSource.files[rel]);
  if (edited.length) warn(`${edited.join(', ')} no longer match${edited.length === 1 ? 'es' : ''} SOURCE.json (hand-edited?); ${fix}`);
  if (missing.length) warn(`${missing.join(', ')} listed in SOURCE.json but missing; ${fix}`);
  if (extra.length) warn(`${extra.join(', ')} not in SOURCE.json (added by hand?); ${fix}`);
}

class LessonProblem extends Error {}

/* The settled forms and their dictionary entries, from planning/lesson-forms.md (optional: without it, words
   are looked up by their spelling). Read by column name; words and patterns are separate tables. */
type Settled = { form: string; slugs: string[] };
const settled: Record<'Words' | 'Patterns', Record<string, Settled>> = { Words: {}, Patterns: {} };
{
  const doc = Object.values(import.meta.glob<string>('../../../planning/lesson-forms.md', { query: '?raw', import: 'default', eager: true }))[0] ?? '';
  for (const part of doc.split(/^## /m).slice(1)) {
    const table = settled[part.split(/\r?\n/)[0].trim() as 'Words' | 'Patterns'];
    if (!table) continue;
    const rows = part.split(/\r?\n/).filter((l) => l.startsWith('|')).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
    const col = (name: string) => rows[0].findIndex((c) => c.toLowerCase() === name);
    const id = col('lesson id'), form = col('settled form'), before = col('in the lesson now'), slug = col('dictionary slug');
    if (id < 0 || form < 0) continue;
    for (const r of rows.slice(2)) {
      table[r[id].replace(/ \(command\)$/, '').replace('got me', 'got-me')] = {
        form: r[form].match(/\*\*(.+?)\*\*/)?.[1] ?? r[before] ?? '',
        slugs: slug < 0 ? [] : [...(r[slug] ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]),
      };
    }
  }
}
/** What a word in a bubble opens, by its bare spelling: its gloss (if it has one to itself) and its entry. */
function lookupOf(d: any): Record<string, { gloss?: string; lemma?: string }> {
  const out: Record<string, { gloss?: string; lemma?: string }> = {};
  const add = (form: string, gloss: string, own: string | string[] | undefined, table: Record<string, Settled>, id: string) => {
    const ws = form.split(/\s+/), slugs = own ? [own].flat() : table[id]?.slugs ?? [], last = ws.length - 1;
    ws.forEach((w, i) => {
      const key = w.normalize('NFC').toLowerCase().replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}]+$/gu, '');
      // one entry for each word, or one for them all; an older spelling can have fewer words than entries
      const lemma = slugs.length === ws.length ? slugs[i] : i === last ? slugs[slugs.length - 1] : slugs[0];
      if (key) out[key] ??= { gloss: !last || slugs.length === 1 ? gloss : undefined, lemma };
    });
  };
  const alone = (w: any) => !/\s/.test(w.form);
  for (const w of [...d.words.filter(alone), ...d.words.filter((w: any) => !alone(w))]) add(w.form, w.gloss, w.lemma, settled.Words, w.id);
  for (const [f, p] of Object.entries<any>(d.patterns)) add(p.form, p.gloss, p.lemma, settled.Patterns, f);
  return out;
}
/** The shopkeeper's asides: the lesson's own form of the word, else the settled one. */
const ASIDES = { 'hello-all': 'hello', 'your-turn': 'go-ahead', 'bye-all': 'bye' };

/** The player's data for one lesson, or null (reported) when one of its ids doesn't resolve. */
export function preparePictureLesson(id: string, d: any, base: string, next?: { href: string; title: string }) {
  try {
    return prepare(id, d, base, next);
  } catch (e) {
    if (!(e instanceof LessonProblem)) throw e;
    contentIssue(`picture-lessons/${id}`, `${e.message} — lesson left out of the site`);
    return null;
  }
}

/** Steps whose lines are built from parts. */
const BUILT = ['judge', 'tell', 'chain', 'serve'];
const isFlavor = (w: any) => w.kind === 'flavor';
/** Every plain recording a lesson wants. */
function lessonKeys(d: any): string[] {
  const flavors = d.words.filter(isFlavor).map((w: any) => w.id);
  const keys = d.words.map((w: any) => w.id);
  for (const f of Object.keys(d.patterns) as Frame[]) keys.push(...flavors.map((x: string) => `${CLIP_PREFIX[f]}-${x}`));
  for (const m of Object.values<any>(d.moments)) for (const l of m.lines) if (l.ask) keys.push(`ask-${l.say}`);
  for (const s of d.steps) if (s.type === 'start-meet' && startFrame(s.start)) keys.push(START_CLIP[startFrame(s.start)!]);
  return [...new Set<string>(keys)];
}
/** Every "ended up with …" the lesson's steps can need. The mini-game can go wrong in any way. */
function endedSentences(d: any): Order[] {
  const pattern = d.patterns['end-up'], out: Order[] = [];
  if (!pattern) return out;
  const form = (id: string) => d.words.find((w: any) => w.id === id)?.form ?? id;
  const add = (got: string | undefined, wanted: string | undefined, parts: Part[]) => {
    const g = got && parseTreat(got), w = wanted && parseTreat(wanted);
    if (g && w) out.push(...endedUpWith(pattern, g, w, parts, form));
  };
  for (const s of d.steps) {
    // an "ended up with" of a moment, or of a start, always names a flavour: nothing to add
    if (s.type === 'tell' || s.type === 'judge') { add(s.has, s.wanted, s.parts ?? []); add(s.says, s.wanted, s.parts ?? []); }
    if (s.type === 'chain') add(s.gets, s.order, s.parts ?? []);
    if (s.type === 'serve') {
      const f = d.words.find(isFlavor)?.id;
      for (const n of [1, 2, 3]) add(`cone:${Array(n).fill(f).join('+')}`, `cone:${Array(n === 1 ? 2 : 1).fill(f).join('+')}`, ['count']);
      add(`cup:${f}`, `cone:${f}`, ['vessel']);
      add(`cone:${f}`, `cup:${f}`, ['vessel']);
    }
  }
  return out;
}
/** The recordings of a moment's line, in order. A frame, the flavour after it and its subject (*Baam*) are one recording. */
function lineClips(l: any, d: any): string[] {
  if (l.ask) return [`ask-${l.say}`];
  if (!Array.isArray(l.say)) return [l.clip ?? l.say];
  const out: string[] = [];
  l.say.forEach((k: string, i: number) => {
    if (k.startsWith('frame:')) return;
    const then = l.say[i + 1];
    if (then?.startsWith('frame:') && d.patterns[then.slice(6)]?.subject === k) return;
    const f = l.say[i - 1]?.startsWith('frame:') && d.words.find((w: any) => w.id === k)?.kind === 'flavor' ? (l.say[i - 1].slice(6) as Frame) : null;
    out.push(f ? `${CLIP_PREFIX[f]}-${k}` : k);
  });
  return out;
}

const advised = new Set<string>();
const draftsWarned = new Set<string>();
const recordingsWarned = new Set<string>();
const voicesWarned = new Set<string>();

/**
 * Every "<key>.<castId>" a lesson's steps can speak. tools/audio-voice.py works out
 * the same list (spoken_pairs) to know what to convert: change them together.
 */
function spokenPairs(d: any): string[] {
  const out = new Set<string>();
  const clipsOfStart = (start: Start, pic: string) => startWithEnd(start, parseTreat(pic)!, d.patterns, (id) => d.words.find((w: any) => w.id === id)?.form ?? id).clips;
  const flavors: string[] = d.words.filter((w: any) => w.kind === 'flavor').map((w: any) => w.id);
  for (const s of d.steps) {
    if (s.type === 'present' || s.type === 'scene') for (const l of d.moments[s.moment].lines) for (const k of lineClips(l, d)) out.add(`${k}.${l.who}`);
    // the answer, and the line before it (its bubble has a play button)
    if (s.type === 'bubble') for (const l of d.moments[s.moment].lines.slice(Math.max(0, s.blank - 1), s.blank + 1)) for (const k of lineClips(l, d)) out.add(`${k}.${l.who}`);
    // of the children on a flavour slide, one says it
    if (s.type === 'flavor-meet' || s.type === 'flavor-name') out.add(`${s.flavor}.${lead(s.cast)}`);
    if (s.type === 'word-meet' || s.type === 'word-name') out.add(`${s.word}.${s.who}`);
    if (s.type === 'build') for (const w of wordIds(parseTreat(s.pic)!, s.parts ?? [])) out.add(`${w}.${s.who}`);
    if (s.type === 'start-meet' || s.type === 'start-name') {
      for (const p of s.pics ?? [s.pic]) for (const k of clipsOfStart(s.start, p)) out.add(`${k}.${s.who}`);
      if (s.type === 'start-meet' && startFrame(s.start)) out.add(`${START_CLIP[startFrame(s.start)!]}.${s.who}`);
    }
    if (s.type === 'order-listen') out.add(`pattern-${s.flavor}.${s.customer}`);
    // a wrong order is said too: any flavour on offer (all of them on the letter board)
    if (s.type === 'order-say')
      for (const f of s.mode === 'type' ? flavors : [s.flavor, ...(s.distractors ?? []).filter((w: string) => flavors.includes(w))]) out.add(`pattern-${f}.${s.customer}`);
  }
  // sentences built from parts: whoever speaks in one may need any of the lesson's clips
  const speakers = new Set<string>();
  for (const s of d.steps) if (BUILT.includes(s.type)) s.type === 'serve' ? KID_IDS.forEach((c) => speakers.add(c)) : speakers.add(s.customer);
  // (yes and no too: a claim is put right with one of them first)
  const clips = [...lessonKeys(d), ...endedSentences(d).flatMap((o) => o.whole?.[0] ?? [])].filter((k) => !flavors.includes(k));
  for (const who of speakers) for (const k of clips) out.add(`${k}.${who}`);
  for (const s of d.steps) if (s.type === 'match') for (const it of s.items) for (const k of it.say.startsWith('frame:') ? clipsOfStart(it.say, it.holds ?? it.wants) : [it.say]) out.add(`${k}.${it.who}`);
  return [...out];
}

function prepare(id: string, d: any, base: string, next?: { href: string; title: string }) {
  checkVendoredCharacters();
  const fail = (m: string): never => {
    throw new LessonProblem(m);
  };
  const words: Record<string, any> = {};
  for (const w of d.words) {
    if (words[w.id]) fail(`duplicate word id "${w.id}"`);
    if (w.kind === 'flavor' && !FLAVORS[w.id]) fail(`flavour word "${w.id}" has no art in scene-art.ts FLAVORS`);
    words[w.id] = w;
  }
  const word = (wid: string, where: string) => words[wid] ?? fail(`${where}: unknown word "${wid}"`);
  const flavor = (fid: string, where: string) => {
    const w = word(fid, where);
    if (w.kind !== 'flavor') fail(`${where}: "${fid}" is not a flavour word`);
  };
  const cast = (who: string, where: string) => (CAST as Record<string, unknown>)[who] ?? fail(`${where}: unknown cast member "${who}" (stage/cast.ts)`);
  const cone = (holds: string | undefined, where: string) => {
    if (!holds) return;
    const t = parseTreat(holds) ?? fail(`${where}: "${holds}" isn't an ice cream like "cone:mint+vanilla"`);
    for (const f of t.flavors) if (!FLAVORS[f]) fail(`${where}: unknown flavour "${f}"`);
  };
  /** A treat a sentence is about: one flavour, up to three scoops, every word it needs defined. */
  const said = (text: string, parts: Part[] = [], where: string) => {
    cone(text, where);
    const t = parseTreat(text)!;
    if (!t.flavors.length || new Set(t.flavors).size > 1) fail(`${where}: "${text}" must be scoops of one flavour`);
    wordIds(t, parts).forEach((w) => word(w, where));
    flavor(t.flavors[0], where);
  };
  const advise = (m: string) => { if (!advised.has(id + m) && advised.add(id + m)) console.warn(`[picture-lessons] ${id}: ${m}`); };
  // "in a cup" has the article and the cup in it: one spelling of each
  for (const v of ['cup', 'cone'] as const) if (words.a && words[v] && words[`in-${v}`]) { const p = articleProblem(v, (k) => words[k].form); if (p) advise(p); }
  const strays = (list: string[] = [], where: string) =>
    list.forEach((k) => (k.startsWith('frame:') ? d.patterns[k.slice(6)] ?? fail(`${where}: no pattern for "${k}"`) : word(k, where)));
  /** How it went, as a sentence: every word it needs defined, and a sentence there to be said. */
  const went = (got: string, wanted: string | undefined, parts: Part[] = [], where: string): string => {
    said(got, [], where);
    if (wanted) said(wanted, [], where);
    const g = parseTreat(got)!, w = wanted ? parseTreat(wanted)! : null, form = (k: string) => word(k, where).form;
    if (!w || !whatWentWrong(g, w, parts).length) {
      needs(where, 'get-oneself');
      return sentenceText(sentenceTokens(d.patterns['get-oneself'], g, parts, form));
    }
    needs(where, 'end-up');
    const problem = outcomeProblem(g, w, parts);
    if (problem) fail(`${where}: ${problem}`);
    return endedUpWith(d.patterns['end-up'], g, w, parts, form)[0].text;
  };
  const needs = (where: string, ...frames: Frame[]) => frames.forEach((f) => d.patterns[f] ?? fail(`${where}: needs a "${f}" pattern`));

  for (const [f, p] of Object.entries<any>(d.patterns)) {
    if (p.subject) word(p.subject, `the "${f}" pattern`);
    if (f === 'got-me' && !p.subject) fail(`the "got-me" pattern needs a subject: who got it`);
  }
  /** A start and the ice cream that ends it: "frame:end-up", or [in, a]. */
  const starts = (s: any, pic: string, where: string) => {
    said(pic, [], where);
    if (parseTreat(pic)!.flavors.length > 1) fail(`${where}: "${pic}" must be one scoop`);
    const frame = startFrame(s.start);
    if (!frame) {
      s.start.forEach((k: string) => word(k, where));
      const v = `in-${parseTreat(pic)!.vessel}`, opens = startWords(s.start, d.patterns, (k) => words[k].form).join(' ');
      if (!word(v, where).form.startsWith(`${opens} `)) fail(`${where}: "${v}" is written "${words[v].form}", which doesn't open with "${opens}"`);
      return;
    }
    needs(where, frame);
    if (s.wants) said(s.wants, [], where);
    if (frame === 'end-up' && (!s.wants || parseTreat(s.wants)!.flavors[0] === parseTreat(pic)!.flavors[0])) fail(`${where}: "ended up with" needs a wants: of another flavour`);
    if ((frame === 'got-me') !== !!s.by) fail(`${where}: by: goes with "got me", and "got me" needs one`);
    if (s.by) grown(s.by, where);
  };
  const grown = (who: string, where: string) => { cast(who, where); if (!(CAST as any)[who].grown) fail(`${where}: "${who}" isn't a grown-up`); };
  for (const a of d.cover.actors) cast(a.who, 'cover');
  /** One of the children who eat ice cream: anyone but the keeper. */
  const child = (who: string | undefined, where: string) => {
    if (!who) fail(`${where}: needs a who`);
    cast(who!, where);
    if (!CHILD_IDS.includes(who as any)) fail(`${where}: "${who}" isn't one of the children`);
  };
  // a section's people come in together, so nobody can be in its line, or in the aisle, twice
  let seen = new Set<string>();
  const once = (place: string, who: string, where: string) => {
    if (seen.has(place + who)) fail(`${where}: "${who}" already has a turn in this section`);
    seen.add(place + who);
  };
  // each line's frame, resolved: its own override, else its word's ('none' drops it)
  const moments: Record<string, any> = {};
  for (const [mid, m] of Object.entries<any>(d.moments)) {
    for (const a of m.actors) {
      cast(a.who, `moment ${mid}`);
      cone(a.holds, `moment ${mid}`);
      if (a.at === undefined && m.set !== 'counter') fail(`moment ${mid}: "${a.who}" needs an at: (only the counter has a line to stand in)`);
    }
    const now: Record<string, any> = Object.fromEntries(m.actors.map((a: any) => [a.who, { ...a }]));
    const lines = m.lines.map((l: any, i: number) => {
      const where = `moment ${mid} line ${i}`;
      const many = Array.isArray(l.say), ids: string[] = many ? l.say : [l.say];
      const said_ = ids.map((k, j) => {
        if (!k.startsWith('frame:')) return word(k, where);
        if (j === ids.length - 1 || word(ids[j + 1], where).kind !== 'flavor') fail(`${where}: "${k}" needs a flavour after it`);
        return { ...(d.patterns[k.slice(6)] ?? fail(`${where}: no pattern for "${k}"`)), frame: k.slice(6) };
      });
      if (many && l.ask) fail(`${where}: ask: is for a single word`);
      const w = { frame: said_.find((x: any) => x.frame)?.frame };
      cone(l.holds, where);
      cone(l.wants, where);
      for (const b of l.before ?? []) {
        for (const who of [b.who, b.do === 'hand' ? b.to : undefined, b.with, b.by]) if (who && !m.actors.some((a: any) => a.who === who)) fail(`${where}: "${who}" isn't on stage`);
        cone(b.holds, where);
        // who holds what, and where they stand, by now
        const a = now[b.who];
        if (b.do === 'serve') a.holds = b.holds;
        if (b.do === 'go') a.at = b.to;
        if (b.do === 'hand' || b.do === 'swap') {
          const other = now[b.do === 'hand' ? b.to : b.with], far = Math.abs((a.at ?? NaN) - (other.at ?? NaN));
          if (!a.holds || (b.do === 'swap' && !other.holds)) fail(`${where}: nothing to ${b.do === 'hand' ? 'hand over' : 'swap'}`);
          if (!(b.do === 'hand' ? far >= 90 && far <= 140 : far <= 240)) advise(`${where}: "${b.who}" and "${b.do === 'hand' ? b.to : b.with}" stand ${far} apart; 90 to 140 is best for handing over, up to 240 for a swap`);
          [a.holds, other.holds] = [other.holds, a.holds];
        }
      }
      if (!m.actors.some((a: any) => a.who === l.who)) fail(`${where}: "${l.who}" isn't on stage`);
      if (l.frame === 'none' && !w.frame) fail(`${where}: frame: none, but "${ids.join(' ')}" has no frame to drop`);
      const frame: Frame | null = l.frame === 'none' ? null : (l.frame ?? w.frame ?? null);
      if (l.subject === 'other' && !frame) fail(`${where}: subject: other, but the line has no frame`);
      // a sentence, or a question, carries its own text and recordings
      const own = many || l.ask ? { text: said_.map((x: any) => x.form).join(' ') + (l.ask ? '?' : ''), clips: lineClips(l, d) } : {};
      return { ...l, ...own, frame, subject: l.subject ?? 'speaker', wants: l.wants };
    });
    moments[mid] = { ...m, lines };
  }
  d.steps.forEach((s: any, i: number) => {
    const where = `step ${i} (${s.type})`;
    if (s.type === 'phase') seen = new Set();
    if (s.type === 'present' || s.type === 'bubble' || s.type === 'scene') {
      const m = moments[s.moment] ?? fail(`${where}: unknown moment "${s.moment}"`);
      if (s.type === 'scene') {
        if (new Set(s.asks.map((a: any) => a.line)).size < s.asks.length) fail(`${where}: a line is asked for twice`);
        for (const a of s.asks) {
          const line = m.lines[a.line] ?? fail(`${where}: moment ${s.moment} has no line ${a.line}`);
          strays(a.options, where);
          strays(a.distractors, where);
          if (Array.isArray(line.say) ? a.options : a.distractors) fail(`${where}: line ${a.line} is ${Array.isArray(line.say) ? 'a sentence: distractors:, not options:' : 'one word: options:, not distractors:'}`);
          if (!Array.isArray(line.say) && a.mode === 'drag' && a.options?.[0] !== line.say) fail(`${where}: line ${a.line} needs options, the answer "${line.say}" first`);
        }
      }
      if (s.type === 'bubble') {
        const line = m.lines[s.blank] ?? fail(`${where}: moment ${s.moment} has no line ${s.blank}`);
        if (line.text) fail(`${where}: line ${s.blank} is a sentence; only a single word can be the blank`);
        if (s.options) {
          s.options.forEach((o: string) => word(o, where));
          if (s.options[0] !== line.say) fail(`${where}: first option must be the answer "${line.say}"`);
        }
      }
    }
    if (s.type === 'flavor-meet' || s.type === 'flavor-name') { flavor(s.flavor, where); s.cast.forEach((w: string) => child(w, where)); }
    if ((s.type === 'flavor-name' || s.type === 'order-listen') && s.options) {
      s.options.forEach((o: string) => flavor(o, where));
      if (s.options[0] !== s.flavor) fail(`${where}: first option must be the answer "${s.flavor}"`);
    }
    if (s.type === 'order-listen' || s.type === 'order-say') {
      needs(where, 'go-ahead');
      child(s.customer, where);
      once('counter ', s.customer, where);
      flavor(s.flavor, where);
      (s.distractors ?? []).forEach((w: string) => word(w, where));
    }
    if (s.type === 'word-meet' || s.type === 'word-name') {
      word(s.word, where);
      child(s.who, where);
      if (s.pic !== 'sprinkles') cone(s.pic, where);
      (s.options ?? []).forEach((o: string) => word(o, where));
      if (s.options && s.options[0] !== s.word) fail(`${where}: first option must be the answer "${s.word}"`);
    }
    if (s.type === 'match') {
      if (new Set(s.items.map((it: any) => it.say)).size < s.items.length) fail(`${where}: two people say the same thing`);
      for (const it of s.items) {
        child(it.who, where);
        cone(it.holds, where);
        cone(it.wants, where);
        if (!it.say.startsWith('frame:')) { word(it.say, where); continue; }
        starts({ start: it.say, by: it.by, wants: it.wants }, it.holds ?? it.wants ?? fail(`${where}: "${it.say}" needs holds:, or wants:`), where);
      }
    }
    if (s.type === 'start-meet') {
      child(s.who, where);
      s.pics.forEach((p: string) => starts(s, p, where));
      const [a, b] = s.pics.map((p: string) => parseTreat(p)!);
      if (startFrame(s.start) ? a.flavors[0] === b.flavors[0] : a.vessel === b.vessel) fail(`${where}: the two pictures have the same end`);
    }
    if (s.type === 'start-name') {
      child(s.who, where);
      starts(s, s.pic, where);
      const own = startWords(s.start, d.patterns, (k) => words[k].form);
      for (const o of s.options ?? []) if (own.includes(word(o, where).form)) fail(`${where}: options: are wrong tiles only, and "${o}" is right`);
    }
    if (s.type === 'tell' || s.type === 'judge' || s.type === 'chain') {
      child(s.customer, where);
      once(s.type === 'chain' ? 'counter ' : 'aisle ', s.customer, where);
      strays(s.distractors, where);
      const had = s.type === 'chain' ? s.order : s.wanted, got = s.type === 'chain' ? s.gets ?? s.order : s.has;
      if (s.by) {
        grown(s.by, where);
        if (s.wanted) fail(`${where}: by: ("mom got me") and wanted: ("ended up with") don't go together`);
        needs(where, 'got-me');
        said(s.has, s.parts, where);
        // one grown-up at the head of the line, for everybody in it
        for (let j = i + 1; d.steps[j] && d.steps[j].type !== 'phase'; j++) if (['tell', 'judge'].includes(d.steps[j].type) && d.steps[j].by !== s.by) fail(`${where}: everyone in the section needs by: ${s.by}`);
      }
      const now = s.by ? '' : went(got, had, s.parts, where);
      if (s.type === 'chain') { said(s.order, s.parts, where); needs(where, 'go-ahead'); }
      if (s.type === 'judge') {
        // is it so? The two sentences decide, so they must differ whenever the ice creams do
        if ((went(s.says, had, s.parts, where) === now) !== (s.says === s.has)) fail(`${where}: "${s.says}" and "${s.has}" come out as the same sentence; name the difference in parts:`);
        word('yes', where);
        word('no', where);
      }
    }
    if (s.type === 'build') { child(s.who, where); said(s.pic, s.parts, where); strays(s.distractors, where); }
    if (s.type === 'serve') {
      needs(where, 'go-ahead', 'get-oneself', 'end-up');
      for (const w of ['one', 'two', 'three', 'in-cone', 'in-cup', 'with-sprinkles', 'uu', 'iip']) word(w, where);
      // without these a wrong cup or cone gets only a cry
      const lack = ['a', 'cup', 'cone'].filter((w) => !words[w]);
      if (lack.length) advise(`${where}: no word ${lack.map((w) => `"${w}"`).join(', ')}, so "ended up with a cup" can't be said`);
    }
  });

  // which recordings exist: the plain ones under their key, a character's under <key>.<castId>
  const audio: Record<string, string> = {};
  const ended = endedSentences(d);
  const keys = [...new Set([...lessonKeys(d), ...ended.flatMap((o) => o.whole?.[0] ?? [])])];
  // recordings made for one line; the word's own recording stands in, so none is ever pending
  const clips = new Set<string>(Object.values<any>(d.moments ?? {}).flatMap((m) => m.lines.map((l: any) => l.clip).filter(Boolean)));
  // …and the pieces an unrecorded "ended up with a cup" is put together from
  for (const o of ended) if (o.whole) o.clips.forEach((k) => clips.add(k));
  const root = `${publicDir}audio/lessons/`;
  const folders = [id, ...(existsSync(root) ? readdirSync(root).filter((f) => f !== id && f.startsWith(`c${d.chapter}-`)).sort() : [])];
  const find = (file: string) => { const f = folders.find((x) => existsSync(`${root}${x}/${file}`)); return f && `${base}audio/lessons/${f}/${file}`; };
  let missing = 0;
  for (const k of [...keys, ...clips]) {
    const plain = find(`${k}.mp3`);
    if (plain) audio[k] = plain;
    for (const who of CAST_IDS) {
      const own = find(`${k}.${who}.mp3`);
      if (own) audio[`${k}.${who}`] = own;
    }
    // a brother or sister without recordings speaks with the voice their cast entry names
    for (const who of CHILD_IDS) { const as = CAST[who].voice; if (as && !audio[`${k}.${who}`] && audio[`${k}.${as}`]) audio[`${k}.${who}`] = audio[`${k}.${as}`]; }
    // pending = nobody's voice has it
    if (!(clips.has(k) && !keys.includes(k)) && !audio[k] && !CAST_IDS.some((who) => audio[`${k}.${who}`])) missing++;
  }
  // the shopkeeper's noises and asides, by kind: keeper/<kind>-<n>.mp3, from tools/audio-voice.py
  const keeper: Record<string, string[]> = {};
  if (existsSync(`${root}keeper`)) for (const f of readdirSync(`${root}keeper`).sort()) {
    const kind = f.match(/^(.+)-\d+\.mp3$/)?.[1];
    if (kind) (keeper[kind] ??= []).push(`${base}audio/lessons/keeper/${f}`);
  }
  // once per lesson: the index page and the lesson page both prepare it
  if (missing && !recordingsWarned.has(id) && recordingsWarned.add(id)) console.warn(`[picture-lessons] ${id}: ${missing}/${keys.length} recordings pending (public/audio/lessons/${id}/)`);
  // once a lesson has any character voices, say which of its spoken lines still lack one
  const spoken = spokenPairs(d);
  const unvoiced = spoken.filter((p) => !audio[p]);
  if (Object.keys(audio).some((k) => k.includes('.')) && unvoiced.length && !voicesWarned.has(id) && voicesWarned.add(id))
    console.warn(`[picture-lessons] ${id}: ${unvoiced.length}/${spoken.length} character lines without their own voice (tools/audio-voice.py --lesson ${id})`);

  // forms the author still has to give or confirm
  const drafts = [...d.words, ...Object.values<any>(d.patterns)].filter((w: any) => w.draft).map((w: any) => `"${w.form}" (${w.gloss})`);
  if (drafts.length && !draftsWarned.has(id) && draftsWarned.add(id)) console.warn(`[picture-lessons] ${id}: draft forms awaiting the author: ${drafts.join('; ')}`);

  // the face icon of every frame the lesson uses
  const used = new Set<Frame>();
  for (const w of d.words) if (w.frame) used.add(w.frame);
  for (const f of Object.keys(d.patterns) as Frame[]) used.add(f);
  for (const m of Object.values<any>(moments)) for (const l of m.lines) if (l.frame) used.add(l.frame);
  const frameIcons: Partial<Record<Frame, string>> = {};
  for (const f of used) frameIcons[f] = frameIconSVG(f);

  const asides = Object.fromEntries(Object.entries(ASIDES).map(([kind, w]) => [kind, words[w]?.form ?? settled.Words[w]?.form ?? '']));
  return { id, lookup: lookupOf(d), asides, words, patterns: d.patterns, moments, steps: d.steps, cover: d.cover, menu: d.menu, audio, keeper, frameIcons, base, next: next ?? null };
}

/**
 * A lesson's cover picture: pre-rendered from the canvas stage by
 * scripts/stage-covers.mjs into site/covers/<id>.png (the stage draws in a browser,
 * so covers are made ahead of the build, not during it). Those originals are 1.7 MB each
 * and not published: the page gets a small WebP.
 * null when it hasn't been rendered yet.
 */
export function coverURL(id: string, base: string): string | null {
  // (src/pages/lessons/cover/[id].webp.ts); the date makes a redrawn one a new address
  const png = `${coversDir}${id}.png`;
  return existsSync(png) ? `${base}lessons/cover/${id}.webp?v=${Math.round(statSync(png).mtimeMs / 1000).toString(36)}` : null;
}
