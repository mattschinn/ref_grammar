// Build-time preparation for picture lessons (Chapter 1+). Cross-checks every
// id a lesson file uses (words, cast, flavours, moments), so a typo fails the
// build instead of breaking a drill at runtime. It also looks up which author
// recordings exist. Missing audio warns but never blocks (same contract as
// src/lib/lessons.ts).
//
// Audio convention: public/audio/lessons/<lesson-id>/<word-id>.mp3, plus
// pattern-<flavor-id>.mp3 for each "Ounahe eth X" sentence.

import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CAST, FLAVORS } from './scene-art';

const publicDir = fileURLToPath(new URL('../../public/', import.meta.url));

export function preparePictureLesson(id: string, d: any, base: string, next?: { href: string; title: string }) {
  const fail = (m: string) => {
    throw new Error(`[picture-lessons] ${id}: ${m}`);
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
  const cast = (who: string, where: string) => CAST[who] ?? fail(`${where}: unknown cast member "${who}"`);
  const cone = (holds: string | undefined, where: string) => {
    if (!holds) return;
    if (!holds.startsWith('cone:')) fail(`${where}: holds must look like "cone:mint+mango"`);
    for (const f of holds.slice(5).split('+')) if (!FLAVORS[f]) fail(`${where}: unknown cone flavour "${f}"`);
  };

  for (const a of d.cover.actors) cast(a.who, 'cover');
  for (const [mid, m] of Object.entries<any>(d.moments)) {
    for (const a of m.actors) { cast(a.who, `moment ${mid}`); cone(a.holds, `moment ${mid}`); }
    m.lines.forEach((l: any, i: number) => {
      word(l.say, `moment ${mid} line ${i}`);
      cone(l.holds, `moment ${mid} line ${i}`);
      if (!m.actors.some((a: any) => a.who === l.who)) fail(`moment ${mid} line ${i}: "${l.who}" isn't on stage`);
    });
  }
  d.steps.forEach((s: any, i: number) => {
    const where = `step ${i} (${s.type})`;
    if (s.type === 'present' || s.type === 'bubble') {
      const m = d.moments[s.moment] ?? fail(`${where}: unknown moment "${s.moment}"`);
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

  // which recordings exist
  const audio: Record<string, string> = {};
  const keys = [...Object.keys(words)];
  if (d.pattern) keys.push(...d.words.filter((w: any) => w.kind === 'flavor').map((w: any) => `pattern-${w.id}`));
  let missing = 0;
  for (const k of keys) {
    const rel = `audio/lessons/${id}/${k}.mp3`;
    if (existsSync(publicDir + rel)) audio[k] = base + rel;
    else missing++;
  }
  if (missing) console.warn(`[picture-lessons] ${id}: ${missing}/${keys.length} recordings pending (public/audio/lessons/${id}/)`);

  return { id, words, pattern: d.pattern ?? null, moments: d.moments, steps: d.steps, audio, base, next: next ?? null };
}
