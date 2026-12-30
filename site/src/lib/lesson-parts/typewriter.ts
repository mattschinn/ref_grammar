// The lessons' typewriter: a small pencil-and-watercolour machine. The answer is typed onto
// its paper, tapped on its keys or on a real keyboard, and the next key to press blinks.
//
//   const tw = createTypewriter(host, { answers, sounds, signal, onDone });
//
// What a key does is typing.ts (with the layout of the author's Editor). Here is only what
// it looks and sounds like. Its styles: lesson-parts.css, which the page must load.
//
// - Aborting `signal` takes everything away: the machine, its listeners, its timers. onDone
//   is not called after that. The machine stays up after onDone, showing the finished line,
//   until the signal is aborted or remove() is called.
// - A letter with a missed mark is red, bold and underlined with a pencil squiggle. The
//   finished line shows its right spelling, with what was typed small above it.
// - Someone whose keyboard lacks a mark can always go on: with the next letter, and at the
//   very end with Enter (or a space, or the machine's own return key).
// - No English is shown; the labels for screen readers are in English.

import { createTyping, MARK_KEYS, ROWS, ROW_START, INTERPUNCT, type TypingResult, type View } from './typing';

export type { TypingResult, Missed } from './typing';
export interface TypewriterSounds {
  /** a letter or a mark goes in */ key?: () => void;
  space?: () => void;
  back?: () => void;
  /** a wrong letter: soft */ wrong?: () => void;
  /** a letter went in with its mark missing or wrong: not like any of the others */ missed?: () => void;
  /** the line is finished */ done?: () => void;
}
export interface TypewriterOptions {
  /** every accepted sentence, the usual one first */
  answers: string[];
  sounds?: TypewriterSounds;
  signal: AbortSignal;
  onDone: (result: TypingResult) => void;
  /** the words finished so far, rightly spelled: for the blanks in the speech bubble */
  onWords?: (words: string[]) => void;
}
/** The sounds, made with the player's own tone(). */
export function typewriterSounds(tone: (freqs: number[], dur?: number, type?: OscillatorType, gain?: number) => void): TypewriterSounds {
  return {
    key: () => tone([1500], 0.016, 'square', 0.022),
    space: () => tone([620], 0.02, 'square', 0.02),
    back: () => tone([900], 0.016, 'square', 0.016),
    wrong: () => tone([150], 0.07, 'sine', 0.06),
    missed: () => tone([440, 415], 0.12, 'triangle', 0.07),
    done: () => tone([1568, 2093], 0.12, 'sine', 0.045), // the carriage bell
  };
}

const REDUCE = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const NAME: Record<string, string> = { ' ': 'Space', Backspace: 'Backspace', Enter: 'Finish the line' };
const labelOf = (k: string) => NAME[k] ?? (MARK_KEYS[k] ? `${k.toUpperCase()}: adds ${MARK_KEYS[k].names.map((n) => n.replace(/ \(.*/, '')).join(' or ')}` : k === '.' ? `Interpunct` : k.toUpperCase());

function keyHTML(k: string, at: string) {
  const d = MARK_KEYS[k];
  const face = d ? `<small>${k.toUpperCase()}</small><b class="${[...d.face.normalize('NFC')].length > 1 ? 'is-two' : ''}">${d.face}</b>` : k === '.' ? `<b>${INTERPUNCT}</b>` : k === ' ' || k === 'Backspace' || k === 'Enter' ? '' : esc(k.toUpperCase());
  const cls = d ? ' is-mark' : k === ' ' ? ' is-space' : k === 'Backspace' ? ' is-back' : k === 'Enter' ? ' is-return' : '';
  return `<button type="button" class="tw-key${cls}" data-k="${k}" tabindex="-1" aria-label="${esc(labelOf(k))}" style="${at}"><span class="tw-face">${face}</span></button>`;
}

export function createTypewriter(host: HTMLElement, o: TypewriterOptions) {
  const typing = createTyping(o.answers), s = o.sounds ?? {};
  const el = document.createElement('div');
  el.className = 'tw';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Typewriter');
  el.tabIndex = -1;
  el.innerHTML =
    `<div class="tw-paper"><div class="tw-line" aria-hidden="true"></div></div><div class="tw-roller" aria-hidden="true"></div><div class="tw-body"><div class="tw-keys">` +
    ROWS.map((row, r) => [...row].map((k, i) => keyHTML(k, `grid-area:${r + 1}/${ROW_START[r] + i * 2}/auto/span 2`)).join('')).join('') +
    keyHTML('Backspace', 'grid-area:4/2/auto/span 3') + keyHTML(' ', 'grid-area:4/5/auto/span 12') + keyHTML('Enter', 'grid-area:4/17/auto/span 3') +
    `</div></div><div class="tw-say" role="status"></div>`;
  const line = el.querySelector<HTMLElement>('.tw-line')!, say = el.querySelector<HTMLElement>('.tw-say')!;
  const keys = new Map([...el.querySelectorAll<HTMLButtonElement>('.tw-key')].map((b) => [b.dataset.k!, b] as const));

  const own = new AbortController(); // everything of ours ends with this
  const { signal } = own;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const later = (fn: () => void, ms: number) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  function remove() {
    if (signal.aborted) return;
    own.abort();
    timers.forEach(clearTimeout);
    timers.clear();
    el.remove();
  }
  const handle = { el, remove, press };
  if (o.signal.aborted) { own.abort(); return handle; }
  o.signal.addEventListener('abort', remove, { once: true, signal });

  let words = '';
  /** Draw the line and point out the next key. stamp: the last letter has just been struck. */
  function draw(v: View, stamp = false, finished = false) {
    let html = '', word = -1;
    v.letters.forEach((l, i) => {
      if (l.word !== word) { html += `${word < 0 ? '' : '</span> '}<span class="tw-word">`; word = l.word; }
      const cls = ['tw-ch', l.missed && 'is-missed', stamp && i === v.letters.length - 1 && 'is-new'].filter(Boolean).join(' ');
      html += esc(l.before) + `<span class="${cls}">${esc(finished ? l.wanted : l.shown)}${finished && l.missed ? `<s>${esc(l.shown)}</s>` : ''}</span>` + esc(l.after);
    });
    const caret = finished ? '' : '<i class="tw-caret"></i>';
    line.innerHTML = word < 0 ? `<span class="tw-word">&#8203;${caret}</span>` : v.gap ? `${html}</span> <span class="tw-word">&#8203;${caret}</span>` : `${html}${caret}</span>`;
    el.classList.toggle('has-missed', finished && v.letters.some((l) => l.missed));
    const lastCh = v.letters[v.letters.length - 1];
    for (const [k, b] of keys) {
      const on = k === v.next;
      b.classList.remove('is-next', 'is-again');
      if (on) {
        void b.offsetWidth; // the blink starts over, so a second press of the same key is a new one
        b.classList.add('is-next');
        b.classList.toggle('is-again', v.again);
      }
      b.setAttribute('aria-label', labelOf(k) + (on ? (v.again ? ', next, once more' : ', next') : ''));
      // a mark key that is next shows the letter it will make
      const face = b.querySelector('b'), d = MARK_KEYS[k];
      if (face && d) {
        const made = on && lastCh ? makes(k) : null;
        face.textContent = made ?? d.face;
        face.classList.toggle('is-two', !made && [...d.face.normalize('NFC')].length > 1);
      }
    }
    const now = v.words.join(' ');
    if (now !== words) { words = now; o.onWords?.(v.words); }
  }
  /** What the last letter becomes with this key's mark. */
  function makes(k: string): string {
    const v = typing.view(), l = v.letters[v.letters.length - 1], d = MARK_KEYS[k];
    const marks = typeof d.mark === 'string' ? [d.mark] : Object.values(d.mark);
    const m = [...l.wanted.normalize('NFD')].find((c) => marks.includes(c));
    return (l.shown + (m ?? '')).normalize('NFC').toLowerCase();
  }

  const flash = (k: string, cls: string) => {
    const b = keys.get(k);
    if (!b) return;
    b.classList.remove(cls);
    void b.offsetWidth;
    b.classList.add(cls);
    later(() => b.classList.remove(cls), cls === 'is-down' ? 110 : 320);
  };
  /** The key of the machine that a typed character belongs to. */
  const keyFor = (k: string) => (keys.has(k) ? k : k.normalize('NFD')[0].toLowerCase());

  function press(k: string) {
    if (signal.aborted || el.inert) return;
    const { did, missed } = typing.press(k), v = typing.view(), key = keyFor(k);
    flash(key, 'is-down');
    if (did === 'ignored') return;
    if (did === 'wrong') {
      flash(key, 'is-wrong');
      s.wrong?.();
      say.textContent = `Not ${key === ' ' ? 'a space' : key.toUpperCase()}. Next: ${v.next ? labelOf(v.next) : ''}`;
      return;
    }
    if (missed) {
      s.missed?.();
      const l = v.letters.filter((x) => x.missed).pop();
      if (l) say.textContent = `Mark missed: ${l.shown} should be ${l.wanted}`;
    } else if (did !== 'done') { (did === 'space' ? s.space : did === 'back' ? s.back : s.key)?.(); say.textContent = ''; }
    draw(v, did !== 'back' && did !== 'space');
    if (v.done) finish(v, missed);
  }
  function finish(v: View, missedNow: boolean) {
    const r = typing.result();
    el.inert = true;
    el.classList.add('is-done');
    listening.abort(); // the keyboard is the lesson's again
    const beat = REDUCE() ? 0 : 1;
    later(() => {
      s.done?.();
      draw(v, false, true);
      say.textContent = r.missed.length ? `${r.answer}. ${r.missed.length} ${r.missed.length === 1 ? 'mark' : 'marks'} missed: ${r.missed.map((m) => `${m.typed} should be ${m.wanted}`).join('; ')}` : r.answer;
      // time to look at what was put right
      later(() => o.onDone(r), r.missed.length ? Math.min(3200, 1500 + r.missed.length * 300) : 450);
    }, missedNow ? 420 : 160 * beat);
  }

  /* tapping: on the way down, like a key; a click without one comes from a screen reader or a switch */
  let tapped = false;
  const keyAt = (e: Event) => (e.target as Element).closest<HTMLButtonElement>('.tw-key');
  el.addEventListener('pointerdown', (e) => {
    const b = keyAt(e);
    if (!b || e.button > 0) return;
    e.preventDefault(); // the keyboard stays where it was
    tapped = true;
    press(b.dataset.k!);
  }, { signal });
  el.addEventListener('mousedown', (e) => { if (keyAt(e)) e.preventDefault(); }, { signal });
  el.addEventListener('click', (e) => {
    const b = keyAt(e);
    if (b && !tapped) press(b.dataset.k!);
    tapped = false;
  }, { signal });
  el.addEventListener('contextmenu', (e) => { if (keyAt(e)) e.preventDefault(); }, { signal }); // a long press

  /* a real keyboard, wherever the focus is, but not while someone writes in a field */
  const listening = new AbortController();
  signal.addEventListener('abort', () => listening.abort(), { once: true });
  document.addEventListener('keydown', (e) => {
    const altGr = e.getModifierState('AltGraph');
    if (e.defaultPrevented || e.isComposing || e.metaKey || ((e.ctrlKey || e.altKey) && !altGr)) return;
    const at = e.target instanceof Element ? e.target : null;
    if (at?.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
    // on another button or link, Enter and the space bar press that
    if ((e.key === 'Enter' || e.key === ' ') && at?.closest('button, a, summary, [role="button"]')) return;
    let k = e.key;
    if (k.length === 1 && /\p{L}/u.test(k) && !/\p{Script=Latin}/u.test(k) && /^Key[A-Z]$/.test(e.code)) k = e.code[3].toLowerCase(); // a Cyrillic or Greek layout: by the key's place
    if (k !== 'Backspace' && k !== 'Enter' && [...k].length !== 1) return;
    e.preventDefault();
    if (e.repeat && k !== 'Backspace') return;
    press(k);
  }, { signal: listening.signal });

  host.append(el);
  // the sheet is as long as the answer needs from the start, so that nothing moves while it is typed
  line.innerHTML = o.answers[0].split(/\s+/).map((w) => `<span class="tw-word">${esc(w)}</span>`).join(' ');
  line.style.minHeight = `${line.offsetHeight}px`;
  draw(typing.view());
  return handle;
}
