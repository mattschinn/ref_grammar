// Client runtime for picture lessons: a step machine over one stage (the
// canvas stage in stage/stage.ts, pencil + watercolour, plus an HTML overlay
// for bubbles).
//
// Two ways to answer:
// - Word tiles (drag mode): drag a tile into the empty bubble, or tap it.
// - The spelling board (type mode): letter tiles on a wooden rack, spelled
//   out on a game-board strip (BOARD_LOOK 'tiles'; the round-2 felt letter
//   board is kept as 'felt'). The rack holds the letters the answer needs and
//   a few strays. Drag or tap them into the board's squares; a physical
//   keyboard works too. Wrong letters pop back out; right ones stay put, a
//   little off-kilter. Spelling ignores accent marks: tiles are bare letters,
//   and answers are compared bare. When the word is right, its tiles turn into
//   the proper spelling, marks and all.
//
// Drops are forgiving: a word tile counts as dropped if it lands anywhere on
// the picture, and a letter tile goes to the nearest square within reach.
//
// People walk on and off with the lab's procedural walk (via the stage).
//
// Orders: a customer making up their mind shows three pulsing dots, then a "!".
// What they decided is shown only when the learner is that customer (order-say).
// When the learner keeps the shop (order-listen) the order is said, its flavour
// goes blank, and they pick the flavour's name. "See it again" replays either.
//
// A speech bubble whose line uses a verb frame (a word's or the pattern's
// `frame:`, or a line's override) shows that frame's face icon at its leading
// edge. The icons are drawn at build time (picture-lessons.ts, frame-faces.ts).
// When the speaker is the frame's subject, the stage also acts it: the frame's
// face, colour and body language (planning/lessons-plan.md §15). The go-ahead
// order sentence is pondered first (arms crossed) while the customer decides.
//
// Every step can be left at any moment (Skip, Back, the section list). A step
// runs inside a Run: its waits, timers, listeners and cleanups all belong to
// it. Leaving a step stops its Run, so whatever it was awaiting rejects with
// Skipped and nothing of it carries on into the next one. In a step, never
// await or listen except through the Run.

import { coneIcon } from './scene-art';
import { iconHTML, type IconName } from './lesson-icons';
import { createStage, W, H, type ActorState, type SceneSpec } from './stage/stage';
import { GEOM, SET_W } from './stage/sets';
import { CAST_IDS, KEEPER_ID } from './stage/cast';
import type { Frame, Subject } from './frame-faces';

type Word = { id: string; kind: 'word' | 'flavor'; form: string; gloss: string; root?: string; note?: string; frame?: Frame };
/** frame is resolved at build time (the line's override, else its word's); subject is who the frame is about. */
type Line = { who: string; say: string; frame: Frame | null; subject: Subject } & Partial<ActorState>;
type Side = 'left' | 'right';
type MActor = ActorState & { enter?: Side; exit?: Side };
type Moment = { set: 'street' | 'counter'; actors: MActor[]; lines: Line[] };
interface Data {
  id: string;
  words: Record<string, Word>;
  pattern: { form: string; gloss: string; root: string; note?: string; frame?: Frame } | null;
  moments: Record<string, Moment>;
  steps: any[];
  /** recordings that exist: <key> is the plain one, <key>.<castId> the same line in a character's voice */
  audio: Record<string, string>;
  /** The face icon (SVG) of each frame the lesson uses. */
  frameIcons: Partial<Record<Frame, string>>;
  base: string;
  next: { href: string; title: string } | null;
}

/** named spots in scene units (the sets are drawn at twice the scale) */
const SPOT = (set: 'street' | 'counter', name: string) => (GEOM[set].spots[name] * W) / SET_W;
const SPOTS = {
  street: { left: SPOT('street', 'left'), right: SPOT('street', 'right') },
  counter: { keeper: SPOT('counter', 'keeper'), left: SPOT('counter', 'left'), right: SPOT('counter', 'right') },
};
const KEEPER: ActorState = { who: KEEPER_ID, at: SPOTS.counter.keeper, look: 'left' };
const CUSTOMER_AT = SPOTS.counter.left;
const OFF = { left: -120, right: W + 120 }; // far enough that a walker of the canvas cast is fully off

/* ------------------------------------------------------------- runs */

/** What a step's awaits reject with when the learner leaves the step. */
class Skipped extends Error {}

const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** One step's life, or a part of it (a parent's stop stops its parts). Everything started through it ends with it. */
class Run {
  ctl = new AbortController();
  constructor(parent?: Run) {
    if (parent?.signal.aborted) this.stop();
    else parent?.end(() => this.stop(), this.signal);
  }
  get signal() { return this.ctl.signal; }
  stop() { if (!this.signal.aborted) this.ctl.abort(new Skipped()); }
  /** Call fn when the run ends, however it ends (`unless` forgets it first). */
  end(fn: () => void, unless?: AbortSignal) { this.signal.addEventListener('abort', fn, { once: true, signal: unless }); }
  promise<T>(start: (res: (v: T) => void, rej: (e: unknown) => void) => void) {
    return new Promise<T>((res, rej) => {
      if (this.signal.aborted) return rej(this.signal.reason);
      const over = new AbortController();
      this.end(() => rej(this.signal.reason), over.signal);
      start((v) => { over.abort(); res(v); }, (e) => { over.abort(); rej(e); });
    });
  }
  until<T>(p: Promise<T>) { return this.promise<T>((res, rej) => p.then(res, rej)); }
  later(fn: () => void, ms: number) {
    const over = new AbortController();
    const t = setTimeout(() => { over.abort(); fn(); }, ms);
    this.end(() => clearTimeout(t), over.signal);
  }
  /** Time to read something: never shortened. */
  read(ms: number) { return this.promise<void>((res) => this.later(() => res(), ms)); }
  /** A pause for a movement to play out: short when motion is reduced. */
  wait(ms: number) { return this.read(REDUCE ? Math.min(ms, 350) : ms); }
  on(el: EventTarget, type: string, fn: (e: any) => void) { el.addEventListener(type, fn, { signal: this.signal }); }
  /** A part of this run, with cleanups of its own: they happen when fn is done, or stop() is called. */
  part(fn: (r: Run) => Promise<void>) {
    const r = new Run(this);
    return { stop: () => r.stop(), done: fn(r).finally(() => r.stop()) };
  }
}
/** For work nobody awaits: being skipped is not an error. */
const quiet = (p: Promise<unknown>) => { p.catch((e) => { if (!(e instanceof Skipped)) console.error(e); }); };

/* ---------------------------------------------------------- letters */

const PUNCT = /[!?.,;:"“”‘’'¡¿…·\-]/;
/** The board's letters are capitals. */
const cap = (s: string) => s.normalize('NFC').toUpperCase();
/** Whole letters: a mark without a precomposed form stays with its letter. */
const split = (s: string) => s.normalize('NFC').match(/\P{M}\p{M}*/gu) ?? [];
/** Letters whose stroke or shape isn't a combining mark, so NFD leaves them alone. */
const STROKED: Record<string, string> = { Đ: 'D', Ð: 'D', Ø: 'O', Ł: 'L', Ħ: 'H', Ŧ: 'T', Ɨ: 'I', Ʉ: 'U', Ƀ: 'B', Ǥ: 'G' };
/** Capitals without their marks: what tiles show and answers are compared by. */
const bare = (s: string) => [...s.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()].map((c) => STROKED[c] ?? c).join('');
const bareLetters = (s: string) => [...bare(s)].filter((c) => /\p{L}/u.test(c));

/** The spelling board's look: 'tiles' (letter tiles, round 3) or 'felt' (the felt letter board, round 2). */
const BOARD_LOOK: 'tiles' | 'felt' = 'tiles';
const LT_CLASS = BOARD_LOOK === 'tiles' ? 'is-tile' : 'is-felt';
/** A tile set down by hand never lands square: a small random tilt and nudge. */
function tilt(t: HTMLElement, deg: number, px: number) {
  if (BOARD_LOOK !== 'tiles') return;
  const r = (n: number) => ((Math.random() * 2 - 1) * n).toFixed(2);
  t.style.setProperty('--tilt', `${r(deg)}deg`);
  t.style.setProperty('--nx', `${r(px)}px`);
  t.style.setProperty('--ny', `${r(px)}px`);
}

const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function mount(root: HTMLElement) {
  const data: Data = JSON.parse(root.querySelector<HTMLScriptElement>('script.pl-data')!.textContent!);
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const stage = $('.pl-stage');
  const host = $('.pl-svg');
  const overlay = $('.pl-overlay');
  const below = $('.pl-below');
  const rootsHost = $('.pl-roots');
  const muteBtn = $('.pl-mute');
  /** The step being played (replaced for each step, by the loop at the end of mount). */
  let run = new Run();

  const W_ = (id: string) => data.words[id];
  const flavorWords = Object.values(data.words).filter((w) => w.kind === 'flavor');
  const art = createStage(host, { menu: flavorWords.map((w) => w.form) });
  stage.classList.add('is-canvas');
  if (new URLSearchParams(location.search).get('log') === '1') (window as any).plStage = art; // for poking at the stage from the console
  const icon = (name: IconName) => iconHTML(name, data.base);
  /** Every bare letter the lesson's words use: the pool for stray letters in the tray. */
  const LESSON_TEXT = bareLetters(Object.values(data.words).map((w) => w.form).join('') + (data.pattern?.form ?? ''));
  const ALPHABET = [...new Set(LESSON_TEXT)];
  /** A tile's point value: the rarer the letter in this lesson's words, the more it's worth (1–5). */
  const LETTER_COUNT = LESSON_TEXT.reduce((m, c) => m.set(c, (m.get(c) ?? 0) + 1), new Map<string, number>());
  const points = (c: string) => { const n = LETTER_COUNT.get(c) ?? 0; return n >= 9 ? 1 : n >= 5 ? 2 : n >= 3 ? 3 : n >= 2 ? 4 : 5; };

  /* ----------------------------------------------------------- sound */
  let muted = localStorage.getItem('pl-mute') === '1';
  const syncMute = () => {
    muteBtn.innerHTML = icon(muted ? 'sound-off' : 'sound-on');
    muteBtn.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on');
  };
  syncMute();
  muteBtn.addEventListener('click', () => {
    muted = !muted;
    localStorage.setItem('pl-mute', muted ? '1' : '0');
    if (muted) voice?.pause();
    syncMute();
  });
  let actx: AudioContext | null = null;
  function tone(freqs: number[], dur = 0.11, type: OscillatorType = 'sine', gain = 0.07) {
    if (muted) return;
    try {
      actx ??= new AudioContext();
      freqs.forEach((f, i) => {
        const o = actx!.createOscillator(), gn = actx!.createGain();
        const t = actx!.currentTime + i * dur * 0.9;
        o.type = type;
        o.frequency.value = f;
        gn.gain.setValueAtTime(gain, t);
        gn.gain.exponentialRampToValueAtTime(0.001, t + dur * 1.6);
        o.connect(gn).connect(actx!.destination);
        o.start(t);
        o.stop(t + dur * 1.7);
      });
    } catch {}
  }
  const ding = () => tone([660, 990]);
  const bonk = () => tone([196, 165], 0.13, 'triangle', 0.08);
  const click = () => tone([1800], 0.018, 'square', 0.025); // a letter set down
  /** A character's line: their own voice, else the plain recording. No speaker: the plain one, else any character's. */
  const audioFor = (key: string, who?: string): string | undefined =>
    who
      ? data.audio[`${key}.${who}`] ?? data.audio[key]
      : data.audio[key] ?? CAST_IDS.map((c) => data.audio[`${key}.${c}`]).find(Boolean);
  /** The recording playing now (leaving a step stops it). */
  let voice: HTMLAudioElement | null = null;
  function play(key: string, who?: string) {
    const url = audioFor(key, who);
    if (!url || muted) return;
    voice?.pause();
    voice = new Audio(url);
    voice.play().catch(() => {});
  }
  const speakerBtn = (key: string, who?: string) =>
    audioFor(key, who) ? `<button class="pl-say" data-audio="${esc(key)}"${who ? ` data-who="${esc(who)}"` : ''} aria-label="Play">${icon('sound-on')}</button>` : '';
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.pl-say');
    if (b) play(b.dataset.audio!, b.dataset.who);
  });


  /* ----------------------------------------------------------- stage */
  let anchors: Record<string, { x: number; y: number; headHalf: number }> = {};
  let tagAt: { x: number; y: number } | undefined;
  function paint(spec: SceneSpec, title = '') {
    const r = art.show(spec, title);
    anchors = r.anchors;
    tagAt = r.tag;
  }
  const clearOverlay = () => (overlay.innerHTML = '');
  /** A framed line's bubble icon, for the bubble's leading edge ('' if the line has no frame). */
  const frameIcon = (f: Frame | null | undefined) =>
    f && data.frameIcons[f] ? `<span class="pl-frame" data-frame="${f}" aria-hidden="true">${data.frameIcons[f]}</span>` : '';
  const patternIcon = () => frameIcon(data.pattern?.frame);

  /** Absolutely place an overlay element so its tail tip sits on (ax, ay). */
  function place(b: HTMLElement) {
    const ax = Number(b.dataset.ax), ay = Number(b.dataset.ay);
    const sw = stage.clientWidth, sh = stage.clientHeight;
    const px = (ax / W) * sw, py = (ay / H) * sh;
    const bw = b.offsetWidth;
    const m = 6;
    const left = Math.max(m, Math.min(sw - bw - m, px - bw / 2));
    b.style.left = `${left}px`;
    b.style.bottom = `${sh - py}px`;
    b.style.setProperty('--tail', `${Math.max(14, Math.min(bw - 14, px - left))}px`);
  }
  /** Re-place everything, then lift earlier bubbles that collide with later ones. */
  function layout() {
    const bs = [...overlay.querySelectorAll<HTMLElement>('[data-ax]:not(.is-away)')];
    bs.forEach((b) => { b.style.marginBottom = ''; place(b); });
    for (let i = bs.length - 1; i > 0; i--) {
      const later = bs[i].getBoundingClientRect();
      for (let j = 0; j < i; j++) {
        const r = bs[j].getBoundingClientRect();
        const overlapX = r.left < later.right && later.left < r.right;
        const overlapY = r.top < later.bottom && later.top < r.bottom;
        if (overlapX && overlapY) bs[j].style.marginBottom = `calc(0.9em + ${later.bottom - r.top + 6}px)`;
      }
    }
  }
  new ResizeObserver(() => layout()).observe(stage);

  function speech(who: string, html: string, cls = '') {
    const a = anchors[who];
    const b = document.createElement('div');
    b.className = `pl-bubble ${cls}`;
    b.dataset.ax = String(a.x);
    b.dataset.ay = String(a.y);
    b.innerHTML = html;
    overlay.append(b);
    layout();
    return b;
  }
  function thought(who: string) {
    const a = anchors[who];
    const b = document.createElement('div');
    b.className = 'pl-thought';
    // float toward the middle of the frame, puffs trailing back to the thinker
    b.dataset.ax = String(a.x < W / 2 ? a.x + 46 : a.x - 46);
    b.dataset.ay = String(a.y - 14);
    b.innerHTML = '<span class="pl-thought-in"></span>';
    overlay.append(b);
    layout();
    return b;
  }
  const shake = (el: Element) => {
    el.classList.remove('is-shake');
    void (el as HTMLElement).offsetWidth;
    el.classList.add('is-shake');
  };
  const pop = (el: Element) => {
    el.classList.remove('is-pop');
    void (el as HTMLElement).offsetWidth;
    el.classList.add('is-pop');
  };

  /* --------------------------------------------------------- walking */
  type Mover = { actor: ActorState; from: number; to: number };
  /**
   * Walk people across the set (side view), then hand the frame back to the
   * standing front view. `others` stay put while the movers walk.
   */
  async function walk(set: 'street' | 'counter', others: ActorState[], movers: Mover[], title = '') {
    if (REDUCE || !movers.length) { paint({ set, actors: others }, title); return; }
    await run.until(art.walk(set, others, movers, title));
    await run.wait(120);
  }
  /** a framed line, spoken: the speaker acts it when they are its subject (§15) */
  const acts = (l: { who: string; frame: Frame | null | undefined; subject?: Subject }) =>
    l.frame && (l.subject ?? 'speaker') === 'speaker' ? art.act(l.who, l.frame) : Promise.resolve();

  /* ------------------------------------------------------- controls */
  /** Move the keyboard to a step's own control, unless it is on the top bar (skipping along). */
  const grabFocus = (el: HTMLElement | null) => { if (!document.activeElement?.closest('.pl-top')) el?.focus({ preventScroll: true }); };
  /** After a mouse click a button lets go of the keyboard, so Enter means the step's own button again. */
  const letGo = (e: MouseEvent) => { if (e.detail > 0) (e.currentTarget as HTMLElement).blur(); };

  function nextButton(label = '→') {
    return run.promise<void>((res) => {
      const b = document.createElement('button');
      b.className = 'pl-next';
      b.textContent = label;
      b.setAttribute('aria-label', 'Continue');
      b.addEventListener('click', () => { b.remove(); res(); }, { once: true });
      below.append(b);
      grabFocus(b);
    });
  }

  /** A button that shows something once more, as often as asked. A new showing, or stop(), ends the one before. */
  function againButton(label: string, show: (r: Run) => Promise<void>) {
    const row = document.createElement('div');
    row.className = 'pl-see-row';
    const b = document.createElement('button');
    b.className = 'pl-see';
    b.innerHTML = `${icon('replay')}<span>${esc(label)}</span>`;
    row.append(b);
    let now: { stop: () => void } | null = null;
    const stop = () => { now?.stop(); now = null; };
    b.addEventListener('click', (e) => {
      letGo(e);
      stop();
      b.classList.remove('is-hint');
      stage.scrollIntoView({ block: 'nearest', behavior: REDUCE ? 'auto' : 'smooth' });
      const p = run.part(show);
      now = p;
      quiet(p.done);
    });
    below.append(row);
    return {
      stop,
      /** Off while the keeper serves (the stage is busy). Coming back after a miss, it draws the eye. */
      lock(on: boolean, hint = false) { stop(); b.disabled = on; b.classList.toggle('is-hint', hint); },
    };
  }

  type DropZone = {
    /** The area that counts as "on" a target: the target itself by default. */
    zone?: (target: Element) => Element | null;
    /** How far (px) outside that area a drop still counts. */
    reach?: number;
    /** A drop that hits nothing: fly back by default. */
    onMiss?: (ghost: HTMLElement) => void;
  };
  /**
   * Make `src` draggable onto elements matching `sel`. A short press is a tap.
   * The target is the one nearest the dragged tile's centre (or the pointer),
   * within `reach` of its zone, so near misses still land.
   * onDrop gets the target and the ghost; it must remove the ghost or fly it back.
   */
  function draggable(src: HTMLElement, sel: string, can: () => boolean, onTap: () => void, onDrop: (target: Element, ghost: HTMLElement) => void, dz: DropZone = {}) {
    const reach = dz.reach ?? 24;
    const nearest = (pts: { x: number; y: number }[]) => {
      let best: Element | null = null, bd = Infinity;
      for (const el of document.querySelectorAll(sel)) {
        const z = (dz.zone?.(el) ?? el).getBoundingClientRect();
        for (const p of pts) {
          const d = Math.hypot(Math.max(z.left - p.x, 0, p.x - z.right), Math.max(z.top - p.y, 0, p.y - z.bottom));
          // inside two zones at once (nested): prefer the one whose centre is closer
          const tie = d === 0 ? Math.hypot(p.x - (z.left + z.right) / 2, p.y - (z.top + z.bottom) / 2) / 1e4 : 0;
          if (d + tie < bd) { bd = d + tie; best = el; }
        }
      }
      return bd <= reach ? best : null;
    };
    src.addEventListener('click', (e) => { if (e.detail === 0 && can()) onTap(); }); // keyboard Enter/Space
    src.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || !can()) return;
      e.preventDefault();
      const r = src.getBoundingClientRect();
      const off = { x: e.clientX - r.left, y: e.clientY - r.top };
      const start = { x: e.clientX, y: e.clientY };
      let ghost: HTMLElement | null = null;
      let over: Element | null = null;
      const held = new Run(run); // the listeners of this one press
      const move = (ev: PointerEvent) => {
        if (!ghost && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 6) {
          ghost = src.cloneNode(true) as HTMLElement;
          ghost.classList.remove('is-placed', 'is-wrong');
          ghost.classList.add('pl-ghost');
          ghost.style.width = `${r.width}px`;
          ghost.style.height = `${r.height}px`;
          ghost.style.font = getComputedStyle(src).font; // the ghost lives outside the lesson's styles
          document.body.append(ghost);
          const g = ghost;
          run.end(() => g.remove()); // the step can end mid-drag, or while it flies back
          src.classList.add('is-lifted');
        }
        if (!ghost) return;
        const gx = ev.clientX - off.x, gy = ev.clientY - off.y;
        ghost.style.left = `${gx}px`;
        ghost.style.top = `${gy}px`;
        const under = nearest([{ x: gx + r.width / 2, y: gy + r.height / 2 }, { x: ev.clientX, y: ev.clientY }]);
        if (under !== over) { over?.classList.remove('is-over'); under?.classList.add('is-over'); over = under; }
      };
      const up = (ev: PointerEvent) => {
        held.stop();
        over?.classList.remove('is-over');
        if (!ghost) { if (ev.type === 'pointerup') onTap(); return; }
        src.classList.remove('is-lifted');
        if (over) onDrop(over, ghost);
        else if (dz.onMiss) dz.onMiss(ghost);
        else quiet(flyBack(ghost, src));
      };
      held.on(window, 'pointermove', move);
      held.on(window, 'pointerup', up);
      held.on(window, 'pointercancel', up);
    });
  }
  /** Send a dragged tile's ghost home; resolves when it's there. */
  function flyBack(ghost: HTMLElement, to: HTMLElement) {
    const r = to.getBoundingClientRect();
    ghost.style.transition = 'left .22s ease, top .22s ease';
    ghost.style.left = `${r.left}px`;
    ghost.style.top = `${r.top}px`;
    return run.wait(230).then(() => ghost.remove());
  }

  /**
   * Word tiles. Drag one onto the active `.pl-drop`, or tap it / press Enter.
   * onPick decides: true (the tile is used up) or false (it bounces back).
   */
  function tileBank(items: { key: string; label: string }[], onPick: (key: string) => boolean) {
    const bank = document.createElement('div');
    bank.className = 'pl-bank';
    let busy = false;
    const handle = async (tile: HTMLButtonElement, ghost: HTMLElement | null) => {
      if (busy) return ghost?.remove();
      if (onPick(tile.dataset.key!)) {
        tile.classList.add('is-used');
        tile.disabled = true;
        ghost?.remove();
        return;
      }
      shake(tile);
      bonk();
      if (!ghost) return;
      busy = true;
      await flyBack(ghost, tile);
      busy = false;
    };
    for (const it of items) {
      const t = document.createElement('button');
      t.className = 'pl-tile';
      t.dataset.key = it.key;
      t.innerHTML = `<span class="pl-cl">${esc(it.label)}</span>`;
      // there is one blank at a time, so the whole picture is the drop zone
      draggable(t, '.pl-drop.is-active', () => !t.disabled && !busy && !bank.inert, () => quiet(handle(t, null)), (_o, ghost) => quiet(handle(t, ghost)), { zone: (el) => el.closest('.pl-stage'), reach: 0 });
      bank.append(t);
    }
    below.append(bank);
    return {
      el: bank,
      /** No picking for now (`hide`: out of sight too, its room kept). */
      lock(on: boolean, hide = false) { bank.inert = on; bank.classList.toggle('is-hidden', on && hide); },
      /** Put used tiles back. */
      restore() { bank.querySelectorAll<HTMLButtonElement>('.is-used').forEach((t) => { t.classList.remove('is-used'); t.disabled = false; }); },
    };
  }

  /* ---------------------------------------------------- letter board */

  /**
   * The tray's letters, bare and sorted like a letter box: enough to spell `base`
   * plus any one of `words` (so a wrong order can really be spelled), and a few strays.
   */
  function supplyFor(words: string[], base = '') {
    const most = new Map<string, number>();
    for (const w of words) {
      const n = new Map<string, number>();
      for (const c of bareLetters(w)) n.set(c, (n.get(c) ?? 0) + 1);
      for (const [c, k] of n) most.set(c, Math.max(most.get(c) ?? 0, k));
    }
    const bag = bareLetters(base);
    for (const [c, k] of most) for (let i = 0; i < k; i++) bag.push(c);
    const strays = shuffle(ALPHABET.filter((c) => !bag.includes(c)));
    bag.push(...strays.slice(0, Math.max(3, Math.round(bag.length * 0.3))));
    return bag.sort((a, b) => a.localeCompare(b));
  }

  /** want: the bare letter a square takes; proper: the same letter in the word's own spelling */
  type Slot = { el: HTMLElement; want: string | null; proper: string; tile: HTMLButtonElement | null; locked: boolean; free: boolean };
  interface BoardSpec {
    /** Fixed rows spell a known answer (one slot per letter). A free row takes up to `free` letters, any word. */
    rows: ({ text: string } | { free: number })[];
    supply: string[];
    /**
     * Free boards are submitted with the bell, as bare letters. Return the word's proper spelling
     * when the board is done, or null to leave it up; hint() ghosts a word into the free row.
     */
    onSubmit?: (freeText: string, hint: (word: string) => void) => Promise<string | null>;
  }
  /** The spelling board and its tray of letters. Resolves when the answer is up. */
  function letterBoard(spec: BoardSpec) {
    return run.promise<void>((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = `pl-boardwrap ${BOARD_LOOK === 'tiles' ? 'is-tiles' : 'is-felt'}`;
      const board = document.createElement('div');
      board.className = 'pl-board';
      board.setAttribute('role', 'group');
      board.setAttribute('aria-label', 'Letter board');
      const felt = document.createElement('div');
      felt.className = 'pl-felt';
      board.append(felt);
      const slots: Slot[] = [];
      const hasFree = spec.rows.some((r) => 'free' in r);
      for (const row of spec.rows) {
        const r = document.createElement('div');
        r.className = 'pl-groove';
        if ('free' in row) {
          r.classList.add('is-free');
          for (let i = 0; i < row.free; i++) {
            const s = document.createElement('span');
            s.className = 'pl-slot';
            r.append(s);
            slots.push({ el: s, want: null, proper: '', tile: null, locked: false, free: true });
          }
        } else {
          for (const word of row.text.split(/\s+/)) {
            const wd = document.createElement('span');
            wd.className = 'pl-word';
            for (const ch of split(word)) {
              const s = document.createElement('span');
              if (PUNCT.test(ch)) {
                s.className = 'pl-slot is-fixed';
                s.innerHTML = `<span class="pl-lt ${BOARD_LOOK === 'tiles' ? 'is-punct' : LT_CLASS} is-placed is-locked">${esc(ch)}</span>`;
              } else {
                s.className = 'pl-slot';
                slots.push({ el: s, want: bare(ch), proper: cap(ch), tile: null, locked: false, free: false });
              }
              wd.append(s);
            }
            r.append(wd);
          }
        }
        felt.append(r);
      }
      const tray = document.createElement('div');
      tray.className = 'pl-tray';
      tray.setAttribute('aria-label', 'Letters');
      wrap.append(board, tray);
      let bell: HTMLButtonElement | null = null;
      if (hasFree) {
        bell = document.createElement('button');
        bell.className = 'pl-bell';
        bell.innerHTML = icon('bell');
        bell.setAttribute('aria-label', 'Order');
        wrap.append(bell);
      }
      below.append(wrap);

      let busy = false, misses = 0;
      const home = new Map<HTMLButtonElement, HTMLElement>();
      const fixed = slots.filter((s) => !s.free), free = slots.filter((s) => s.free);
      const slotOf = (el: Element) => slots.find((s) => s.el === el);
      const nextEmpty = () => fixed.find((s) => !s.tile) ?? free.find((s) => !s.tile);

      const toTray = (t: HTMLButtonElement) => {
        const s = slots.find((x) => x.tile === t);
        if (s) s.tile = null;
        t.classList.remove('is-placed', 'is-wrong');
        tilt(t, 1.5, 0);
        home.get(t)!.append(t);
        packFree();
      };
      const toSlot = (t: HTMLButtonElement, s: Slot) => {
        if (s.locked) return;
        if (s.tile && s.tile !== t) toTray(s.tile);
        const prev = slots.find((x) => x.tile === t);
        if (prev) prev.tile = null;
        s.tile = t;
        s.el.append(t);
        t.classList.add('is-placed');
        tilt(t, 5, 2);
        click();
        packFree();
        changed();
      };
      // a free row has no gaps: letters slide left
      function packFree() {
        const tiles = free.map((s) => s.tile).filter(Boolean) as HTMLButtonElement[];
        free.forEach((s, i) => { s.tile = tiles[i] ?? null; if (s.tile) s.el.append(s.tile); });
      }
      function changed() {
        if (!hasFree && fixed.every((s) => s.tile)) {
          busy = true;
          run.later(() => quiet(check()), 320);
        }
      }
      function ghosts(all: boolean) {
        for (const s of fixed) {
          if (s.locked) continue;
          s.el.dataset.ghost = s.want!;
          if (!all) break;
        }
      }
      /** The finished word's tile, in its proper spelling. */
      function settle(s: Slot) {
        const t = s.tile!;
        if (s.proper !== t.dataset.ch) {
          t.firstChild!.textContent = s.proper;
          t.classList.add('is-marked');
        }
        pop(t);
      }
      const hint = (word: string) => split(bare(word)).forEach((c, i) => { if (free[i]) free[i].el.dataset.ghost = c; });
      async function check() {
        let wrong = 0;
        for (const s of fixed) {
          if (!s.tile) { wrong++; continue; }
          if (s.tile.dataset.ch === s.want) {
            s.locked = true;
            s.tile.classList.add('is-locked');
            s.el.classList.add('is-locked');
            delete s.el.dataset.ghost;
          } else {
            wrong++;
            s.tile.classList.add('is-wrong');
          }
        }
        if (wrong) {
          bonk();
          shake(board);
          misses++;
          await run.wait(450);
          for (const s of fixed) if (s.tile && !s.locked) toTray(s.tile);
          if (misses >= 2) ghosts(misses >= 3);
          busy = false;
          return;
        }
        if (hasFree) {
          const text = free.map((s) => s.tile?.dataset.ch ?? '').join('');
          if (!text) { shake(board); busy = false; return; }
          const word = await spec.onSubmit!(text, hint);
          if (word === null) { busy = false; return; }
          split(cap(word)).forEach((c, i) => (free[i].proper = c));
        }
        // done: in reading order, every letter gives a little press and takes on the marks of the proper spelling
        keys.stop();
        const marked = slots.some((s) => s.tile && s.proper !== s.tile.dataset.ch);
        slots.forEach((s, i) => s.tile && run.later(() => settle(s), i * 60));
        await run.read(slots.length * 60 + (marked ? 1300 : 500));
        wrap.remove();
        resolve();
      }

      // the tray: one compartment per letter, so an empty compartment shows where a letter lives
      // (a drop within ~¾ of a square of a square lands in it)
      const reach = Math.max(20, (slots[0]?.el.offsetWidth ?? 40) * 0.75);
      for (const ch of spec.supply) {
        const cell = document.createElement('span');
        cell.className = 'pl-cell';
        const t = document.createElement('button');
        t.className = `pl-lt ${LT_CLASS}`;
        t.dataset.ch = ch;
        t.textContent = ch;
        if (BOARD_LOOK === 'tiles') {
          t.insertAdjacentHTML('beforeend', `<span class="pl-pts" aria-hidden="true">${points(ch)}</span>`);
          tilt(t, 1.5, 0);
        }
        t.setAttribute('aria-label', ch);
        cell.append(t);
        tray.append(cell);
        home.set(t, cell);
        const tap = () => {
          if (busy) return;
          const s = slots.find((x) => x.tile === t);
          if (s) { if (!s.locked) { toTray(t); click(); } return; }
          const e = nextEmpty();
          if (e) toSlot(t, e);
        };
        draggable(t, '.pl-slot:not(.is-fixed):not(.is-locked)', () => !busy && !slots.find((x) => x.tile === t)?.locked, tap, (target, ghost) => {
          ghost.remove();
          const s = slotOf(target);
          if (!s || s.locked) return;
          if (s.free && !s.tile) toSlot(t, free.find((x) => !x.tile) ?? s);
          else toSlot(t, s);
        }, {
          reach,
          // a placed tile dragged off the board goes back to the rack
          onMiss: (ghost) => {
            if (slots.some((x) => x.tile === t)) { ghost.remove(); toTray(t); click(); }
            else quiet(flyBack(ghost, t));
          },
        });
      }

      // a physical keyboard types too: a key, accented or not, picks its bare letter from the tray
      const keys = new Run(run);
      const onKey = (e: KeyboardEvent) => {
        if (busy || e.ctrlKey || e.metaKey || e.altKey) return;
        if ((e.target as HTMLElement)?.closest?.('input, textarea')) return;
        if (e.key === 'Backspace') {
          const last = [...slots].reverse().find((s) => s.tile && !s.locked);
          if (last) { e.preventDefault(); toTray(last.tile!); click(); }
          return;
        }
        // on one of the lesson's other buttons, Enter presses that button
        if (e.key === 'Enter' && (e.target as HTMLElement)?.closest?.('.pl-top, .pl-see, .pl-say')) return;
        if (e.key === 'Enter' && bell) { e.preventDefault(); bell.click(); return; }
        if (e.key.length !== 1 || !/\p{L}/u.test(e.key)) return;
        const k = bare(e.key);
        const t = [...tray.querySelectorAll<HTMLButtonElement>('.pl-lt')].find((x) => x.dataset.ch === k);
        const s = nextEmpty();
        if (t && s) { e.preventDefault(); toSlot(t, s); }
      };
      keys.on(document, 'keydown', onKey);
      bell?.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        tone([1320, 1980], 0.09, 'sine', 0.05);
        quiet(check());
      });

      // the bubble above stays blank while the board is up
      layout();
      grabFocus(tray.querySelector<HTMLElement>('.pl-lt'));
    });
  }

  /* ------------------------------------------------------------ steps */

  function actorsAt(m: Moment, i: number): ActorState[] {
    const st: ActorState[] = m.actors.map(({ enter, exit, ...a }) => ({ ...a }));
    for (let k = 0; k <= i; k++) {
      const { who, say, frame, subject, ...over } = m.lines[k];
      const a = st.find((x) => x.who === who)!;
      Object.assign(a, over);
    }
    return st;
  }
  const altFor = (m: Moment) => (m.set === 'street' ? 'Outside the Tenpenny Creamery, on the wharf' : 'Inside the creamery, at the dipping cabinet');
  const bubbleText = (w: Word, who?: string) => `<span class="pl-cl">${esc(w.form)}</span>${speakerBtn(w.id, who)}`;
  /** A moment line's bubble: the frame icon (if any), then the words. */
  const lineText = (l: Line) => frameIcon(l.frame) + bubbleText(W_(l.say), l.who);

  async function present(s: any) {
    const m = data.moments[s.moment];
    // people with somewhere to come from walk on first
    const enter = m.actors.filter((a) => a.enter);
    if (enter.length) {
      clearOverlay();
      const still = actorsAt(m, -1).filter((a) => !enter.some((e) => e.who === a.who));
      await walk(m.set, still, enter.map((a) => ({ actor: { who: a.who, at: a.at, holds: a.holds }, from: OFF[a.enter!], to: a.at })), altFor(m));
    }
    for (let i = 0; i < m.lines.length; i++) {
      paint({ set: m.set, actors: actorsAt(m, i) }, altFor(m));
      clearOverlay();
      if (i > 0) speech(m.lines[i - 1].who, lineText(m.lines[i - 1]), 'is-dim');
      const b = speech(m.lines[i].who, lineText(m.lines[i]));
      pop(b);
      play(m.lines[i].say, m.lines[i].who);
      void acts(m.lines[i]);
      if (i < m.lines.length - 1) await run.wait(1900);
    }
    const exit = m.actors.filter((a) => a.exit);
    if (exit.length) {
      await run.wait(1500);
      clearOverlay();
      const end = actorsAt(m, m.lines.length - 1);
      const still = end.filter((a) => !exit.some((e) => e.who === a.who));
      await walk(m.set, still, exit.map((a) => { const now = end.find((x) => x.who === a.who)!; return { actor: { who: a.who, at: now.at, holds: now.holds }, from: now.at, to: OFF[a.exit!] }; }), altFor(m));
      paint({ set: m.set, actors: still }, altFor(m));
    }
    await nextButton();
  }

  /** Have the learner fill a blank bubble or tag (`el`) with a word: by tile, or spelled on the board. */
  async function ask(el: HTMLElement, w: Word, mode: 'drag' | 'type', opts: string[], what: string, fill: () => void) {
    if (mode === 'type') {
      el.innerHTML = '<span class="pl-wait" aria-hidden="true">…</span>';
      layout();
      await letterBoard({ rows: [{ text: w.form }], supply: supplyFor([w.form]) });
      fill();
    } else {
      el.innerHTML = `<span class="pl-drop is-active" aria-label="${what}"></span>`;
      layout();
      await run.promise<void>((res) => {
        const bank = tileBank(shuffle(opts).map((k) => ({ key: k, label: W_(k).form })), (k) => {
          if (k !== w.id) { shake(el); return false; }
          bank.lock(true);
          fill();
          res();
          return true;
        });
      });
    }
    await run.read(1300);
  }

  async function bubbleDrill(s: any) {
    const m = data.moments[s.moment];
    const line = m.lines[s.blank];
    const answer = W_(line.say);
    paint({ set: m.set, actors: actorsAt(m, s.blank) }, altFor(m));
    clearOverlay();
    if (s.blank > 0) speech(m.lines[s.blank - 1].who, lineText(m.lines[s.blank - 1]), 'is-dim');
    const b = speech(line.who, '', 'is-blank');
    const opts: string[] = s.options ?? [answer.id, ...shuffle(Object.keys(data.words).filter((k) => k !== answer.id && W_(k).kind === answer.kind)).slice(0, 2)];
    // the icon comes with the words: a blank bubble doesn't give the frame away
    await ask(b, answer, s.mode, opts, 'Empty speech bubble', () => {
      b.classList.remove('is-blank');
      b.innerHTML = lineText(line);
      layout();
      pop(b);
      ding();
      play(answer.id, line.who);
      void acts(line);
    });
  }

  function nameTag(html: string, cls = '') {
    const t = document.createElement('div');
    t.className = `pl-tag ${cls}`;
    t.dataset.ax = String(tagAt!.x);
    t.dataset.ay = String(tagAt!.y);
    t.innerHTML = html;
    overlay.append(t);
    layout();
    return t;
  }

  async function flavorMeet(s: any) {
    const w = W_(s.flavor);
    paint({ set: 'card', flavor: s.flavor }, `An ice cream cone: ${w.gloss}`);
    clearOverlay();
    const t = nameTag(bubbleText(w));
    pop(t);
    play(w.id);
    if (w.note) {
      const n = document.createElement('p');
      n.className = 'pl-note';
      n.innerHTML = `${icon('ear')} ${esc(w.note)}`;
      below.append(n);
    }
    await nextButton();
  }

  async function flavorName(s: any) {
    const w = W_(s.flavor);
    paint({ set: 'card', flavor: s.flavor }, 'An ice cream cone. Which flavor?');
    clearOverlay();
    const t = nameTag('', 'is-blank');
    const opts: string[] = s.options ?? [w.id, ...shuffle(flavorWords.filter((f) => f.id !== w.id)).slice(0, 2).map((f) => f.id)];
    await ask(t, w, s.mode, opts, 'Empty name tag', () => {
      t.classList.remove('is-blank');
      t.innerHTML = bubbleText(w);
      layout();
      pop(t);
      ding();
      play(w.id);
    });
  }

  /* ----------------------------------------------------------- orders */

  /** A customer at the cabinet: making up their mind, and with it made up. */
  const thinking = (who: string): ActorState => ({ who, at: CUSTOMER_AT, look: 'up-right', mood: 'think' });
  const decided = (who: string): ActorState => ({ who, at: CUSTOMER_AT, look: 'right', mood: 'happy' });
  const sentence = (flavorId: string) => `${data.pattern!.form} ${W_(flavorId).form}`;

  /**
   * The customer makes up their mind: three dots swell in turn, then a "!".
   * `reveal` then shows the cone they settled on: only for the learner's own order,
   * since on anyone else's it would answer the question.
   */
  async function decide(r: Run, who: string, reveal?: string) {
    paint({ set: 'counter', actors: [KEEPER, thinking(who)] }, reveal ? 'You are the customer, deciding' : 'A customer at the cabinet, thinking');
    // the go-ahead line is pondered before it's said: arms crossed while the dots go by
    if (data.pattern?.frame === 'go-ahead') art.ponder(who);
    const th = thought(who);
    r.end(() => { th.remove(); paint({ set: 'counter', actors: [KEEPER, decided(who)] }); layout(); });
    const inner = th.querySelector<HTMLElement>('.pl-thought-in')!;
    inner.innerHTML = '<span class="pl-dots"><i></i><i></i><i></i></span>';
    await r.read(2400);
    inner.innerHTML = '<span class="pl-bang">!</span>';
    th.classList.add('is-decided');
    tone([523, 659, 784], 0.08);
    await r.read(1200);
    if (reveal) {
      inner.innerHTML = `<span class="pl-chosen">${coneIcon([reveal], 44)}</span>`;
      await r.read(1900);
    }
    th.classList.add('is-gone');
    await r.wait(REDUCE ? 0 : 320);
  }

  /** The shopkeeper hands over a cone; the customer reacts. */
  async function serve(customer: ActorState, flavor: string, happy: boolean) {
    paint({ set: 'counter', actors: [{ ...KEEPER, pose: 'offer', holds: `cone:${flavor}` }, { ...customer, mood: 'happy' }] });
    await run.wait(800);
    paint({
      set: 'counter',
      actors: [{ ...KEEPER, mood: happy ? 'happy' : 'puzzled' }, { ...customer, pose: 'hold', holds: `cone:${flavor}`, mood: happy ? 'joy' : 'sad', look: happy ? 'right' : 'down' }],
    });
    happy ? ding() : bonk();
    await run.read(happy ? 1300 : 1700);
  }
  /** A served customer walks off with their cone. */
  async function leave(customer: ActorState, flavor: string) {
    clearOverlay();
    await walk('counter', [KEEPER], [{ actor: { who: customer.who, at: customer.at, holds: `cone:${flavor}`, mood: 'joy' }, from: customer.at, to: OFF.left }]);
    paint({ set: 'counter', actors: [KEEPER] }, 'The shopkeeper, waiting for the next customer');
  }
  /** The next customer walks up to the cabinet. */
  async function arrive(customer: string) {
    clearOverlay();
    await walk('counter', [KEEPER], [{ actor: { who: customer, at: CUSTOMER_AT }, from: OFF.left, to: CUSTOMER_AT }], 'A customer comes in');
  }

  /**
   * The learner keeps the shop: a customer orders, and the learner picks the
   * flavour they asked for by name. The written order would give the name away, so
   * its flavour goes blank: at once when there's a recording to listen to, else
   * after a moment to read it.
   */
  async function orderListen(s: any) {
    const calm = decided(s.customer), key = 'pattern-' + s.flavor;
    await arrive(s.customer);
    await run.part((r) => decide(r, s.customer)).done;
    const b = speech(s.customer, '');
    const put = (flavor: string | null) => {
      b.innerHTML = `${patternIcon()}<span class="pl-cl">${esc(data.pattern!.form)}</span>${flavor ? `<span class="pl-cl">${esc(W_(flavor).form)}</span>` : '<span class="pl-drop is-active" aria-label="The flavor they asked for"></span>'}${speakerBtn(key, s.customer)}`;
      layout();
    };
    let bank: ReturnType<typeof tileBank> | null = null;
    const say = async (r: Run) => {
      const heard = !muted && !!audioFor(key, s.customer);
      put(heard ? null : s.flavor);
      pop(b);
      play(key, s.customer);
      void acts({ who: s.customer, frame: data.pattern?.frame });
      if (heard) return;
      // the name tiles stay out of sight meanwhile: matching two written words isn't the exercise
      bank?.lock(true, true);
      r.end(() => { put(null); bank?.lock(false); });
      await r.read(2800);
    };
    await run.part(say).done;
    const again = againButton(audioFor(key, s.customer) ? 'Hear it again' : 'See it again', say);
    let picked: (f: string) => void = () => {};
    const opts: string[] = s.options ?? flavorWords.map((w) => w.id);
    bank = tileBank(shuffle(opts).map((k) => ({ key: k, label: W_(k).form })), (k) => { picked(k); return true; });
    for (;;) {
      const f = await run.promise<string>((res) => (picked = res));
      const right = f === s.flavor;
      again.lock(true);
      bank.lock(true);
      put(f);
      pop(b);
      await serve(calm, f, right);
      if (right) break;
      paint({ set: 'counter', actors: [KEEPER, calm] }, 'A customer waiting for the flavor they asked for');
      put(null);
      bank.restore();
      bank.lock(false);
      again.lock(false, true);
    }
    below.innerHTML = '';
    await leave(calm, s.flavor);
  }

  /** The learner is the customer: they see what they decided on, then ask for it. */
  async function orderSay(s: any) {
    const calm = decided(s.customer);
    await arrive(s.customer);
    await run.part((r) => decide(r, s.customer, s.flavor)).done;

    let b!: HTMLElement;
    const bubble = (html: string, cls = '') => { clearOverlay(); b = speech(s.customer, html, `is-you ${cls}`); };
    const again = againButton('See it again', async (r) => {
      // the bubble steps aside for the thought (they'd sit on top of each other)
      const mine = b;
      mine.classList.add('is-away');
      r.end(() => { mine.classList.remove('is-away'); layout(); });
      await r.part((p) => decide(p, s.customer, s.flavor)).done;
    });
    /** The order, said (whichever flavour it names) and served. Is it the one they wanted? */
    const place = async (flavor: string) => {
      pop(b);
      play('pattern-' + flavor, s.customer);
      // the customer acts the line's frame, and the keeper serves once the beat is over
      await run.until(Promise.all([acts({ who: s.customer, frame: data.pattern?.frame }), run.wait(700)]));
      const right = flavor === s.flavor;
      await serve(calm, flavor, right);
      if (!right) paint({ set: 'counter', actors: [KEEPER, calm] }, 'Your turn to order');
      return right;
    };

    if (s.mode === 'drag') {
      const frameTokens = data.pattern!.form.split(/\s+/);
      const items = [
        ...frameTokens.map((t, i) => ({ key: `frame:${i}`, label: t })),
        { key: s.flavor, label: W_(s.flavor).form },
        ...(s.distractors ?? []).map((k: string) => ({ key: k, label: W_(k).form })),
      ];
      for (;;) {
        bubble('<span class="pl-said"></span><span class="pl-drop is-active" aria-label="Next word"></span>', 'is-blank');
        const saidEl = b.querySelector<HTMLElement>('.pl-said')!;
        let bank!: ReturnType<typeof tileBank>;
        const said = await run.promise<string>((res) => {
          let idx = 0;
          bank = tileBank(shuffle(items), (k) => {
            again.stop();
            if (idx < frameTokens.length) {
              if (k !== `frame:${idx}`) { shake(b); return false; }
              if (idx === 0) b.insertAdjacentHTML('afterbegin', patternIcon()); // the line now uses the frame
              saidEl.innerHTML += `<span class="pl-cl">${esc(frameTokens[idx])}</span> `;
              idx++;
              layout();
              return true;
            }
            if (W_(k)?.kind !== 'flavor') { shake(b); return false; }
            saidEl.innerHTML += `<span class="pl-cl">${esc(W_(k).form)}</span>`;
            b.querySelector('.pl-drop')?.remove();
            layout();
            res(k);
            return true;
          });
        });
        b.classList.remove('is-blank');
        again.lock(true);
        bank.el.remove();
        if (await place(said)) break;
        again.lock(false, true);
      }
    } else {
      // the letter board: the frame on the top row, the flavour in a free row below, then ring the bell
      const blank = () => bubble('<span class="pl-wait" aria-hidden="true">…</span>', 'is-blank');
      blank();
      const forms = flavorWords.map((w) => w.form);
      let misses = 0;
      await letterBoard({
        rows: [{ text: data.pattern!.form }, { free: Math.max(...forms.map((f) => bareLetters(f).length)) }],
        supply: supplyFor(forms, data.pattern!.form),
        onSubmit: async (text, hint) => {
          const f = flavorWords.find((w) => bare(w.form) === text);
          again.lock(true);
          if (f) {
            bubble(`${patternIcon()}<span class="pl-cl">${esc(sentence(f.id))}</span>`);
            if (await place(f.id)) return f.form;
          } else {
            // the shopkeeper didn't catch that
            paint({ set: 'counter', actors: [{ ...KEEPER, mood: 'puzzled' }, calm] });
            bubble(`${patternIcon()}<span class="pl-cl">${esc(data.pattern!.form)} ${esc(text.toLowerCase())}?</span>`, 'is-dim');
            bonk();
            await run.read(1500);
            paint({ set: 'counter', actors: [KEEPER, calm] }, 'Your turn to order');
          }
          // the board is still up: fix the flavour and ring again
          if (++misses >= 2) hint(W_(s.flavor).form);
          blank();
          again.lock(false, true);
          return null;
        },
      });
    }
    below.innerHTML = '';
    await leave(calm, s.flavor);
  }

  async function roots(s: any) {
    stage.hidden = true;
    rootsHost.hidden = false;
    const card = (front: string, back: string, cls = '') =>
      `<button class="pl-flip ${cls}" aria-pressed="false"><span class="pl-flip-front">${front}</span><span class="pl-flip-back" hidden>${back}</span></button>`;
    let html = '<div class="pl-flips">';
    for (const id of s.words) {
      const w = W_(id);
      const icon = w.kind === 'flavor' ? coneIcon([w.id], 40) : '';
      const spot = s.spotlight === id;
      html += card(
        `${icon}<span class="pl-cl">${esc(w.form)}</span>`,
        `<span class="pl-root">← ${esc(w.root ?? w.gloss)}</span><span class="pl-gloss">${esc(w.gloss)}</span>${spot && w.note ? `<span class="pl-spot-note">${esc(w.note)}</span>` : ''}`,
        spot ? 'is-spot' : '',
      );
    }
    if (s.pattern && data.pattern) {
      const p = data.pattern;
      html += card(
        `<span class="pl-cl">${esc(p.form)} …</span>`,
        `<span class="pl-root">← ${esc(p.root)}</span><span class="pl-gloss">${esc(p.gloss)}</span>${p.note ? `<span class="pl-spot-note">${esc(p.note)}</span>` : ''}`,
        'is-spot',
      );
    }
    rootsHost.innerHTML = html + '</div>';
    rootsHost.querySelectorAll<HTMLButtonElement>('.pl-flip').forEach((b) =>
      b.addEventListener('click', () => {
        const back = b.querySelector<HTMLElement>('.pl-flip-back')!;
        const front = b.querySelector<HTMLElement>('.pl-flip-front')!;
        const flip = back.hidden;
        back.hidden = !flip;
        front.hidden = flip;
        b.setAttribute('aria-pressed', String(flip));
      })
    );
    await nextButton();
  }

  async function phase(s: any) {
    paint({ set: 'card' });
    clearOverlay();
    const p = document.createElement('div');
    p.className = 'pl-phase';
    p.innerHTML = `<span class="pl-phase-icon" aria-hidden="true">${icon(s.icon)}</span><span class="pl-phase-label">${esc(s.label)}</span>`;
    overlay.append(p);
    pop(p);
    await nextButton();
  }

  async function finish() {
    const S = SPOTS.street;
    const treat = 'cone:strawberry+mint+vanilla';
    // ticked off only if they played at least half of it (section cards don't count)
    const drills = data.steps.filter((s) => s.type !== 'phase').length;
    const done = played.size * 2 >= drills;
    if (done) {
      try {
        const all = new Set(JSON.parse(localStorage.getItem('pl-done') || '[]'));
        all.add(data.id);
        localStorage.setItem('pl-done', JSON.stringify([...all]));
      } catch {}
    }
    // the links come up at once: nobody has to wait for the walk
    const nav = document.createElement('div');
    nav.className = 'pl-finish';
    nav.innerHTML =
      (done ? '' : '<p class="pl-note">You skipped most of this one, so it isn’t ticked off yet.</p>') +
      (data.next ? `<a class="pl-next-lesson" href="${esc(data.next.href)}">${esc(data.next.title)} →</a>` : '') +
      `<a href="${esc(data.base)}lessons/">All lessons</a><button class="pl-again">↻ Again</button>`;
    below.append(nav);
    nav.querySelector('.pl-again')!.addEventListener('click', () => { played.clear(); goTo(0); });
    await walk('street', [], [
      { actor: { who: 'bun', at: S.left, holds: treat, mood: 'joy' }, from: OFF.left, to: S.left },
      { actor: { who: 'dutch', at: S.right, mood: 'joy' }, from: OFF.right, to: S.right },
    ]);
    paint({
      set: 'street',
      actors: [
        { who: 'bun', at: S.left, pose: 'up', mood: 'joy', look: 'right', holds: treat },
        { who: 'dutch', at: S.right, pose: 'wave', mood: 'joy', look: 'left' },
      ],
    }, 'The end of the lesson');
    if (done) {
      const p = document.createElement('div');
      p.className = 'pl-phase is-done';
      p.innerHTML = `<span class="pl-phase-icon" aria-hidden="true">${icon('party')}</span>`;
      overlay.append(p);
      pop(p);
      tone([523, 659, 784, 1046], 0.1);
    }
    await run.promise(() => {}); // until they go back in
  }

  const RUN: Record<string, (s: any) => Promise<void>> = {
    phase, present, bubble: bubbleDrill, 'flavor-meet': flavorMeet, 'flavor-name': flavorName,
    'order-listen': orderListen, 'order-say': orderSay, roots,
  };

  /* -------------------------------------------- playing and skipping */

  const total = data.steps.length;
  // ?step=N starts at step N (0-based): for checking a step without playing up to it
  let at = Math.min(total - 1, Math.max(0, Number(new URLSearchParams(location.search).get('step')) || 0));
  let next = at + 1;
  /** Steps (section cards aside) played to their end. */
  const played = new Set<number>();

  /** Leave the step that's running, whatever it's in the middle of, for step `to` (`total`: the end). */
  function goTo(to: number) {
    next = Math.max(0, Math.min(total, to));
    run.stop();
    art.settle(); // a walk left unfinished would otherwise take its walker off in the next step
    voice?.pause();
  }

  // the top bar: back, skip, and the list of sections (each phase card starts one)
  const backBtn = $<HTMLButtonElement>('.pl-back'), skipBtn = $<HTMLButtonElement>('.pl-skip');
  const menuBtn = $<HTMLButtonElement>('.pl-menu-btn'), menu = $('.pl-menu');
  const starts = data.steps.flatMap((s, i) => (s.type === 'phase' ? [i] : []));
  const nextSection = () => starts.find((i) => i > at) ?? total;
  const openMenu = (on: boolean) => { menu.hidden = !on; menuBtn.setAttribute('aria-expanded', String(on)); };
  menu.innerHTML =
    `<button data-to="next">${icon('skip')}<span>Skip this section</span></button><hr>` +
    starts.map((i) => `<button data-to="${i}">${icon(data.steps[i].icon)}<span>${esc(data.steps[i].label)}</span></button>`).join('') +
    `<button data-to="${total}">${icon('party')}<span>The end</span></button>` +
    (data.next ? `<hr><a href="${esc(data.next.href)}">${esc(data.next.title)} →</a>` : '');
  backBtn.addEventListener('click', (e) => { letGo(e); goTo(at - 1); });
  skipBtn.addEventListener('click', (e) => { letGo(e); goTo(at + 1); });
  menuBtn.addEventListener('click', () => openMenu(menu.hidden));
  menu.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-to]');
    if (!b) return;
    openMenu(false);
    goTo(b.dataset.to === 'next' ? nextSection() : Number(b.dataset.to));
  });
  document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !(e.target as HTMLElement).closest('.pl-menu, .pl-menu-btn')) openMenu(false); });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { openMenu(false); menuBtn.focus(); } });

  /** A clean page for the next step, whatever state the last one was left in. */
  function reset() {
    below.innerHTML = '';
    clearOverlay();
    stage.hidden = false;
    rootsHost.hidden = true;
    rootsHost.innerHTML = '';
    root.dataset.step = at < total ? String(at) : 'finish';
    const pc = Math.round((at / total) * 100);
    $('.pl-bar-fill').style.width = `${pc}%`;
    $('.pl-bar').setAttribute('aria-valuenow', String(pc));
    backBtn.disabled = at === 0;
    skipBtn.disabled = at === total;
    menu.querySelector<HTMLButtonElement>('[data-to="next"]')!.disabled = at === total;
    const here = String(at === total ? total : starts.filter((i) => i <= at).pop());
    menu.querySelectorAll<HTMLElement>('[data-to]').forEach((b) => (b.dataset.to === here ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
  }

  (async () => {
    for (;;) {
      run = new Run();
      next = at + 1;
      reset();
      try {
        const s = data.steps[at];
        await (s ? RUN[s.type](s) : finish());
        if (s.type !== 'phase') played.add(at);
      } catch (e) {
        // a step that breaks is reported and passed over; the end has nowhere to pass to
        if (!(e instanceof Skipped)) { console.error(e); if (at === total) return; }
        await new Promise((r) => setTimeout(r)); // let what was cancelled finish unwinding
      }
      run.stop();
      at = next;
    }
  })();
}
