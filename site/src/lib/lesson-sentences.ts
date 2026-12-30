// Sentences about an ice cream, built from parts (lessons 2-7 of Chapter 1):
//
//   frame + flavour [, count] [in a cup / cone] [with sprinkles]
//   Rímmase benh, esquúp tóem enhhií a rhip ṙith esprínkws
//
// The forms all come from the lesson file: `patterns:` (one per verb frame) and its
// words, by id: the flavours; one, two, three; in-cone, in-cup, with-sprinkles.
// Used at build time (checking ids, listing recordings) and in the player.
//
// Keep TypeScript syntax erasable (no enums/namespaces), like scene-art.ts.

import type { Frame } from './frame-faces';
import type { Treat } from './stage/treat';

/** subject: the word said before it ("Baam rímmii …"), by its id */
export interface Pattern { form: string; gloss: string; frame?: Frame; subject?: string }
/** What a sentence says beyond the flavour. */
export type Part = 'count' | 'vessel' | 'topping';
/** One tile. `comma`: a comma follows it in writing. */
export interface Token { label: string; comma?: boolean; frame?: boolean }

/** Of a few children on one slide, the one who says the word: the middle one. */
export const lead = <T,>(cast: readonly T[]) => cast[Math.floor(cast.length / 2)];

export const COUNT_IDS = ['one', 'two', 'three'];
export const countId = (t: Treat) => COUNT_IDS[t.flavors.length - 1];
export const vesselId = (t: Treat) => `in-${t.vessel}`;
/** The recording of a frame with a flavour: <prefix>-<flavour>. (Lesson 2 named the go-ahead ones "pattern-…".) */
export const CLIP_PREFIX: Record<Frame, string> = { 'go-ahead': 'pattern', 'get-oneself': 'got', 'end-up': 'ended', get: 'get', 'got-me': 'mom-got' };
/** The recording of a sentence start by itself. */
export const START_CLIP: Record<Frame, string> = { ...CLIP_PREFIX, 'got-me': 'got-me' };

/** The ids of the words a sentence uses, in order (the frame aside). */
export function wordIds(t: Treat, parts: readonly Part[]): string[] {
  return [t.flavors[0], ...(parts.includes('count') ? [countId(t)] : []), ...(parts.includes('vessel') ? [vesselId(t)] : []), ...(parts.includes('topping') && t.sprinkles ? ['with-sprinkles'] : [])];
}
/** The recordings that make up a sentence, in order. */
export function clipsFor(frame: Frame | null, t: Treat, parts: readonly Part[]): string[] {
  const [flavor, ...rest] = wordIds(t, parts);
  return [frame ? `${CLIP_PREFIX[frame]}-${flavor}` : flavor, ...rest];
}
/** The sentence as tiles. A count is one tile; "in a cup" and "with sprinkles" are two each. */
export function sentenceTokens(frame: Pattern | null, t: Treat, parts: readonly Part[], form: (id: string) => string): Token[] {
  const out: Token[] = (frame ? [...(frame.subject ? form(frame.subject).split(/\s+/) : []), ...frame.form.split(/\s+/)] : []).map((label) => ({ label, frame: true }));
  for (const id of wordIds(t, parts)) {
    if (COUNT_IDS.includes(id)) out.push({ label: form(id) });
    else if (id === t.flavors[0]) out.push({ label: form(id), comma: parts.includes('count') });
    else out.push(...form(id).split(/\s+/).map((label) => ({ label })));
  }
  return out;
}
/**
 * A start: what a sentence or a phrase opens with, taught by itself. "frame:end-up" is a verb
 * frame's words; ["in", "a"] the words that open "in a cup". With one ice cream, it is said like
 * this: `before` (the subject, "Baam"), the start itself, and its end.
 */
export type Start = string | string[];
export const startFrame = (s: Start): Frame | null => (typeof s === 'string' ? (s.slice('frame:'.length) as Frame) : null);
export function startWords(s: Start, patterns: Partial<Record<Frame, Pattern>>, form: (id: string) => string): string[] {
  const frame = startFrame(s);
  return frame ? patterns[frame]!.form.split(/\s+/) : (s as string[]).flatMap((id) => form(id).split(/\s+/));
}
export function startWithEnd(s: Start, t: Treat, patterns: Partial<Record<Frame, Pattern>>, form: (id: string) => string) {
  const frame = startFrame(s), words = startWords(s, patterns, form), subject = frame && patterns[frame]!.subject;
  const before = subject ? form(subject).split(/\s+/) : [];
  const all = frame ? sentenceTokens(patterns[frame]!, t, [], form).map((x) => x.label) : form(vesselId(t)).split(/\s+/);
  return { frame, before, words, end: all.slice(before.length + words.length), text: all.join(' '), clips: frame ? clipsFor(frame, t, []) : [vesselId(t)] };
}
export const sentenceText = (ts: Token[]) => ts.map((t) => t.label + (t.comma ? ',' : '')).join(' ');
