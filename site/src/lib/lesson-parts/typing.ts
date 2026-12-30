// The typewriter's rules, without a screen: what has been typed so far, what a key does
// to it, and which key comes next. typewriter.ts draws it.
//
// - The layout is the author's Editor's (editor-layout.json): a letter first, then the key
//   of each of its marks. A mark key pressed twice takes its mark off again.
// - A wrong base letter doesn't go in. That includes the second of a doubled consonant:
//   leaving it out makes the next letter the wrong one. `again` says the next letter is the
//   last one over again, whether or not a mark came between (áa).
// - A letter with a mark missing, too many or wrong goes in, and counts as `missed` from the
//   moment nothing can still put it right without going back.
// - Capitals: either case will do; the line takes the answer's own. Commas, "!" and · print
//   themselves. A space can be typed, and types itself when the next word is begun.
// - Several answers may be right (sentence-match.ts). Whichever the letters so far belong to
//   is followed, the first of them when it is still open.
// - A mark that no key makes (on that letter) is given with its letter. ŕ is a dotted ṙ
//   with the pitch on it, so the dot on the way to it is no mistake.
//
// Keep TypeScript syntax erasable (no enums/namespaces), like scene-art.ts.

import LAYOUT from './editor-layout.json';

type KeyDef = { mark: string | Record<string, string>; side: string; on: string; face: string; names: string[] };
export const ROWS: string[] = LAYOUT.rows;
export const ROW_START: number[] = LAYOUT.start;
export const MARK_KEYS = LAYOUT.keys as Record<string, KeyDef>;
export const INTERPUNCT: string = LAYOUT.interpunct;

const marksOf = (d: KeyDef) => (typeof d.mark === 'string' ? [d.mark] : Object.values(d.mark));
/** the key that makes a mark, and which side of the letter it is on */
const KEY_OF = new Map(Object.entries(MARK_KEYS).flatMap(([k, d]) => marksOf(d).map((m) => [m, k] as const)));
const sideOf = (mark: string) => MARK_KEYS[KEY_OF.get(mark)!].side;
/** Does a key put this mark on this letter? */
const makes = (mark: string, base: string) => { const d = MARK_KEYS[KEY_OF.get(mark) ?? '']; return !!d && d.on.includes(base) && (typeof d.mark === 'string' ? d.mark : d.mark[base]) === mark; };
const LETTER_KEYS = new Set(ROWS.join('').replace(/[^a-z]/g, ''));
/** letters whose stroke isn't a combining mark */
const STROKED: Record<string, string> = { đ: 'd', ð: 'd', ø: 'o', ł: 'l', ħ: 'h', ŧ: 't', ɨ: 'i', ʉ: 'u', ƀ: 'b', ǥ: 'g', ı: 'i' };

/** A letter as keys see it: its bare lower-case base, the marks keys can make, and the ones they can't. */
function parts(ch: string) {
  const [first, ...marks] = ch.toLowerCase().normalize('NFD');
  const base = STROKED[first] ?? first;
  return { base, marks: marks.filter((m) => makes(m, base)), given: marks.filter((m) => !makes(m, base)) };
}
/** ŕ stands for ṙ with an acute: its dot, put on first, is halfway there */
const DOT = '\u0307', ACUTE = '\u0301';
const onTheWay = (m: string, u: Unit) => m === DOT && u.base === 'r' && u.marks.includes(ACUTE);
const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** One letter of an answer, with the punctuation that prints itself round it. */
interface Unit { text: string; base: string; marks: string[]; given: string[]; word: number; before: string; after: string }
function unitsOf(answer: string): Unit[] {
  const out: Unit[] = [];
  answer.normalize('NFC').trim().split(/\s+/).forEach((w, word) => {
    let before = '';
    for (const ch of w.match(/\P{M}\p{M}*/gu) ?? []) {
      const p = parts(ch);
      if (LETTER_KEYS.has(p.base)) { out.push({ text: ch, ...p, word, before, after: '' }); before = ''; }
      else if (out.length && out[out.length - 1].word === word) out[out.length - 1].after += ch;
      else before += ch;
    }
  });
  return out;
}

interface Typed { base: string; marks: string[]; /** a space was typed after it */ gap: boolean }
/** What a key did. 'ignored': nothing, and nothing to remark on (a second space, a comma). */
export type Did = 'letter' | 'mark' | 'space' | 'back' | 'wrong' | 'ignored' | 'done';
export interface Press { did: Did; /** a letter was just accepted without the right marks */ missed: boolean }
export interface Missed { /** place among the answer's letters */ at: number; word: number; wanted: string; typed: string }
export interface TypingResult {
  /** the answer that was typed, in its right spelling, and which of `answers` it is */
  answer: string; index: number;
  /** as typed, marks and all */
  typed: string;
  missed: Missed[];
  /** how many wrong letters were turned away */
  wrong: number;
}
export interface Letter { shown: string; wanted: string; word: number; before: string; after: string; missed: boolean }
export interface View {
  letters: Letter[];
  /** the key to press next: a letter, ' ', 'Enter' (it ends as it stands); null when done */
  next: string | null;
  /** next is the last letter once more: a doubled letter */
  again: boolean;
  /** the words finished so far, in their right spelling */
  words: string[];
  gap: boolean; done: boolean;
}

export function createTyping(answers: readonly string[]) {
  const all = [...new Set(answers.map((a) => a.normalize('NFC').trim()))].map((text) => ({ text, units: unitsOf(text), index: answers.findIndex((a) => a.normalize('NFC').trim() === text) })).filter((a) => a.units.length);
  if (!all.length) throw new Error('typewriter: no answer to type');
  const typed: Typed[] = [];
  let done = false, wrong = 0, lastMark = '';

  const last = () => typed[typed.length - 1] as Typed | undefined;
  const wordEnd = (u: Unit[], i: number) => i + 1 >= u.length || u[i + 1].word !== u[i].word;
  /** The answers the letters so far can belong to. */
  const open = () => all.filter(({ units: u }) => typed.length <= u.length && typed.every((t, i) => u[i].base === t.base && (!t.gap || wordEnd(u, i))));
  /** Past the point where its marks can still be added by simply going on. */
  const settled = (i: number) => done || i < typed.length - 1 || typed[i].gap;
  const missedAt = (u: Unit[], i: number) => (settled(i) ? !same(typed[i].marks, u[i].marks) : typed[i].marks.some((m) => !u[i].marks.includes(m) && !onTheWay(m, u[i])));
  const misses = (u: Unit[]) => typed.filter((_, i) => missedAt(u, i)).length;
  /** The answer being followed: of those still open, the one with the fewest marks missed. */
  const now = () => open().reduce((a, b) => (misses(b.units) < misses(a.units) ? b : a));
  const shown = (t: Typed, u: Unit) => {
    const s = (t.base + t.marks.join('') + u.given.join('')).normalize('NFC');
    // (a stroked letter, or one with nothing amiss, is shown just as the answer has it)
    return same(t.marks, u.marks) ? u.text : u.text !== u.text.toLowerCase() ? s.toUpperCase() : s;
  };

  function view(): View {
    const { units: u } = now(), n = typed.length, t = last();
    let next: string | null = null;
    if (!done) {
      const lacks = t && !settled(n - 1) && !missedAt(u, n - 1) ? u[n - 1].marks.find((m) => !t.marks.includes(m)) : undefined;
      next = lacks ? KEY_OF.get(lacks)! : n === u.length ? 'Enter' : t && !t.gap && wordEnd(u, n - 1) ? ' ' : u[n].base;
    }
    const letters = typed.map((x, i): Letter => {
      // what follows a letter prints once the letter is finished with
      const over = settled(i) || same(x.marks, u[i].marks);
      return { shown: shown(x, u[i]), wanted: u[i].text, word: u[i].word, before: u[i].before, after: over ? u[i].after : '', missed: missedAt(u, i) };
    });
    const words: string[] = [];
    for (let i = 0; i < n; i++) if (wordEnd(u, i) && (settled(i) || (i === n - 1 && same(typed[i].marks, u[i].marks)))) words.push(u.filter((x) => x.word === u[i].word).map((x) => x.before + x.text + x.after).join(''));
    return { letters, next, again: !!t && !t.gap && n < u.length && u[n].word === u[n - 1].word && next === u[n].base && next === t.base, words, gap: !!t?.gap, done };
  }

  /** The mark a key puts on the last letter: one an answer still wants, else what the Editor makes of it. */
  function markFor(key: string, wantedOnly: boolean): string | null {
    const d = MARK_KEYS[key], t = last();
    if (!d || !t || t.gap) return null;
    for (const { units } of open()) for (const m of units[typed.length - 1].marks) if (KEY_OF.get(m) === key && !t.marks.includes(m)) return m;
    if (wantedOnly) return null;
    const on = t.marks.find((m) => KEY_OF.get(m) === key); // pressed twice: off again
    return on ?? (d.on.includes(t.base) ? (typeof d.mark === 'string' ? d.mark : d.mark[t.base]) ?? null : null);
  }
  function putMark(m: string): Did {
    const t = last()!;
    if (t.marks.includes(m)) { t.marks = t.marks.filter((x) => x !== m); lastMark = ''; }
    else { t.marks = [...t.marks.filter((x) => sideOf(x) !== sideOf(m)), m]; lastMark = m; }
    return 'mark';
  }

  function act(key: string): Did {
    const t = last();
    if (key === 'Backspace') {
      if (!t) return 'ignored';
      if (t.gap) t.gap = false;
      else if (lastMark && t.marks.includes(lastMark)) t.marks = t.marks.filter((m) => m !== lastMark); // straight after a mark: only the mark
      else {
        const u = now().units;
        typed.pop();
        if (typed.length && wordEnd(u, typed.length - 1)) last()!.gap = true; // back to the start of the word
      }
      lastMark = '';
      return 'back';
    }
    const full = open().some((a) => a.units.length === typed.length);
    if (key === 'Enter' || (key === ' ' && full && t && !t.gap)) {
      if (!full) return 'ignored';
      done = true;
      return 'done';
    }
    if (key === ' ') {
      if (!t || t.gap) return 'ignored';
      if (!open().some((a) => wordEnd(a.units, typed.length - 1))) return 'wrong';
      t.gap = true;
      lastMark = '';
      return 'space';
    }
    if (!/^\p{L}\p{M}*$/u.test(key.normalize('NFC'))) return 'ignored'; // it prints itself, or isn't needed
    const p = parts(key), plain = !p.marks.length && !p.given.length;
    const wanted = plain ? markFor(p.base, true) : null;
    if (wanted) return putMark(wanted);
    if (open().some((a) => a.units[typed.length]?.base === p.base)) {
      typed.push({ base: p.base, marks: p.marks, gap: false });
      lastMark = '';
      return 'letter';
    }
    const other = plain ? markFor(p.base, false) : null;
    if (other) return putMark(other);
    return 'wrong';
  }

  return {
    view,
    press(key: string): Press {
      if (done) return { did: 'ignored', missed: false };
      const before = typed.length ? misses(now().units) : 0;
      let did = act(key);
      if (did === 'wrong') wrong++;
      // the last letter, and right: there is nothing left to wait for
      if (did === 'letter' || did === 'mark') { const u = now().units, n = typed.length; if (n === u.length && same(last()!.marks, u[n - 1].marks)) { done = true; did = 'done'; } }
      return { did, missed: did !== 'back' && typed.length > 0 && misses(now().units) > before };
    },
    result(): TypingResult {
      const a = now(), v = view();
      const line = (f: (l: Letter) => string) => v.letters.map((l, i) => (i && l.word !== v.letters[i - 1].word ? ' ' : '') + l.before + f(l) + l.after).join('');
      return { answer: a.text, index: a.index, typed: line((l) => l.shown), missed: v.letters.flatMap((l, at) => (l.missed ? [{ at, word: l.word, wanted: l.wanted, typed: l.shown }] : [])), wrong };
    },
  };
}
