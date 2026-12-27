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
// pattern-<flavor-id>.mp3 for each "Ounahe eth X" sentence: the author's own
// voice. Beside either, an optional <key>.<castId>.mp3 (CAST_IDS, stage/cast.ts)
// is the same line in that character's voice, made by tools/audio-voice.py. A
// character's line plays their own file, else the plain one; a word with no
// speaker plays the plain file, else any character's.
//
// Frames (planning/lessons-plan.md §15): each moment line's frame is resolved
// here (its own frame: override, else its word's), and the face icons for the
// frames a lesson uses are drawn here, so the player only places them.
//
// It also checks the vendored character library (src/vendor/characters/, copied
// from the scratch lab by scripts/sync-characters.mjs): a file whose sha256 no
// longer matches SOURCE.json was hand-edited. That warns, once per build.

import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { publicDir } from './site-paths';
import { FLAVORS } from './scene-art';
import { CAST, CAST_IDS } from './stage/cast';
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

const recordingsWarned = new Set<string>();
const voicesWarned = new Set<string>();

/**
 * Every "<key>.<castId>" a lesson's steps can speak. tools/audio-voice.py works out
 * the same list (spoken_pairs) to know what to convert: change them together.
 */
function spokenPairs(d: any): string[] {
  const out = new Set<string>();
  const flavors: string[] = d.words.filter((w: any) => w.kind === 'flavor').map((w: any) => w.id);
  for (const s of d.steps) {
    if (s.type === 'present') for (const l of d.moments[s.moment].lines) out.add(`${l.say}.${l.who}`);
    // the answer, and the line before it (its bubble has a play button)
    if (s.type === 'bubble') for (const l of d.moments[s.moment].lines.slice(Math.max(0, s.blank - 1), s.blank + 1)) out.add(`${l.say}.${l.who}`);
    if (s.type === 'order-listen') out.add(`pattern-${s.flavor}.${s.customer}`);
    // a wrong order is said too: any flavour on offer (all of them on the letter board)
    if (s.type === 'order-say')
      for (const f of s.mode === 'type' ? flavors : [s.flavor, ...(s.distractors ?? []).filter((w: string) => flavors.includes(w))]) out.add(`pattern-${f}.${s.customer}`);
  }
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
    if (!holds.startsWith('cone:')) fail(`${where}: holds must look like "cone:mint+mango"`);
    for (const f of holds.slice(5).split('+')) if (!FLAVORS[f]) fail(`${where}: unknown cone flavour "${f}"`);
  };

  for (const a of d.cover.actors) cast(a.who, 'cover');
  // each line's frame, resolved: its own override, else its word's ('none' drops it)
  const moments: Record<string, any> = {};
  for (const [mid, m] of Object.entries<any>(d.moments)) {
    for (const a of m.actors) { cast(a.who, `moment ${mid}`); cone(a.holds, `moment ${mid}`); }
    const lines = m.lines.map((l: any, i: number) => {
      const where = `moment ${mid} line ${i}`;
      const w = word(l.say, where);
      cone(l.holds, where);
      if (!m.actors.some((a: any) => a.who === l.who)) fail(`${where}: "${l.who}" isn't on stage`);
      if (l.frame === 'none' && !w.frame) fail(`${where}: frame: none, but "${l.say}" has no frame to drop`);
      const frame: Frame | null = l.frame === 'none' ? null : (l.frame ?? w.frame ?? null);
      if (l.subject === 'other' && !frame) fail(`${where}: subject: other, but the line has no frame`);
      return { ...l, frame, subject: l.subject ?? 'speaker' };
    });
    moments[mid] = { ...m, lines };
  }
  d.steps.forEach((s: any, i: number) => {
    const where = `step ${i} (${s.type})`;
    if (s.type === 'present' || s.type === 'bubble') {
      const m = moments[s.moment] ?? fail(`${where}: unknown moment "${s.moment}"`);
      if (s.type === 'bubble') {
        const line = m.lines[s.blank] ?? fail(`${where}: moment ${s.moment} has no line ${s.blank}`);
        if (s.options) {
          s.options.forEach((o: string) => word(o, where));
          if (s.options[0] !== line.say) fail(`${where}: first option must be the answer "${line.say}"`);
        }
      }
    }
    if (s.type === 'flavor-meet' || s.type === 'flavor-name') flavor(s.flavor, where);
    if (s.type === 'flavor-name' && s.options) {
      s.options.forEach((o: string) => flavor(o, where));
      if (s.options[0] !== s.flavor) fail(`${where}: first option must be the answer "${s.flavor}"`);
    }
    if (s.type === 'order-listen' || s.type === 'order-say') {
      if (!d.pattern) fail(`${where}: needs a pattern block`);
      cast(s.customer, where);
      flavor(s.flavor, where);
      s.ponder.forEach((f: string) => flavor(f, where));
      (s.distractors ?? []).forEach((w: string) => word(w, where));
    }
    if (s.type === 'roots') s.words.forEach((w: string) => word(w, where));
  });

  // which recordings exist: the plain ones under their key, a character's under <key>.<castId>
  const audio: Record<string, string> = {};
  const keys = [...Object.keys(words)];
  if (d.pattern) keys.push(...d.words.filter((w: any) => w.kind === 'flavor').map((w: any) => `pattern-${w.id}`));
  let missing = 0;
  for (const k of keys) {
    const rel = `audio/lessons/${id}/${k}.mp3`;
    if (existsSync(publicDir + rel)) audio[k] = base + rel;
    for (const who of CAST_IDS) {
      const own = `audio/lessons/${id}/${k}.${who}.mp3`;
      if (existsSync(publicDir + own)) audio[`${k}.${who}`] = base + own;
    }
    // pending = nobody's voice has it
    if (!audio[k] && !CAST_IDS.some((who) => audio[`${k}.${who}`])) missing++;
  }
  // once per lesson: the index page and the lesson page both prepare it
  if (missing && !recordingsWarned.has(id) && recordingsWarned.add(id)) console.warn(`[picture-lessons] ${id}: ${missing}/${keys.length} recordings pending (public/audio/lessons/${id}/)`);
  // once a lesson has any character voices, say which of its spoken lines still lack one
  const spoken = spokenPairs(d);
  const unvoiced = spoken.filter((p) => !audio[p]);
  if (Object.keys(audio).some((k) => k.includes('.')) && unvoiced.length && !voicesWarned.has(id) && voicesWarned.add(id))
    console.warn(`[picture-lessons] ${id}: ${unvoiced.length}/${spoken.length} character lines without their own voice (tools/audio-voice.py --lesson ${id})`);

  // the face icon of every frame the lesson uses
  const used = new Set<Frame>();
  for (const w of d.words) if (w.frame) used.add(w.frame);
  if (d.pattern?.frame) used.add(d.pattern.frame);
  for (const m of Object.values<any>(moments)) for (const l of m.lines) if (l.frame) used.add(l.frame);
  const frameIcons: Partial<Record<Frame, string>> = {};
  for (const f of used) frameIcons[f] = frameIconSVG(f);

  return { id, words, pattern: d.pattern ?? null, moments, steps: d.steps, audio, frameIcons, base, next: next ?? null };
}

/**
 * A lesson's cover picture: pre-rendered from the canvas stage by
 * scripts/stage-covers.mjs into public/lessons/covers/<id>.png (the stage draws
 * in a browser, so covers are made ahead of the build, not during it).
 * null when it hasn't been rendered yet.
 */
export function coverURL(id: string, base: string): string | null {
  return existsSync(`${publicDir}lessons/covers/${id}.png`) ? `${base}lessons/covers/${id}.png` : null;
}
