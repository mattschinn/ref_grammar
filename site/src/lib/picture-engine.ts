// Client runtime for picture lessons: a step machine over one stage (the
// canvas stage in stage/stage.ts, pencil + watercolour, plus an HTML overlay
// for bubbles). No English on screen: what to do is read from the picture.
// Labels for screen readers (aria-label) stay in English.
//
// Two ways to answer:
// - Word tiles (drag): drag a tile to where it belongs, or tap it.
// - The spelling board (type): letter tiles on a rack, spelled out on a board
//   (BOARD_LOOK 'tiles'; the round-2 felt letter board is kept as 'felt'). The
//   rack holds the letters the answer needs and a few strays. Drag or tap them
//   into the board's squares; a physical keyboard works too. Wrong letters pop
//   back out. Spelling ignores accent marks: tiles are bare letters, and answers
//   are compared bare. When the word is right, its tiles turn into the proper
//   spelling, marks and all.
// Either way the empty bubble shows one blank per word (.pl-slots), so a whole
// sentence looks like one before it is there.
//
// Drops are forgiving (draggable): anywhere on the picture counts, and the
// nearest open target wins, a speaker counting as much as their bubble.
//
// Orders: a customer making up their mind shows three pulsing dots, then a "!".
// What they decided is shown only when the learner is that customer (order-say,
// chain). The curved arrow in the bubble shows it again, from the "!" on.
//
// Listening (order-listen, judge, serve): the bubble is blank from the start
// (.pl-blankline) and the recording is played; the arrow plays it again. A line
// not recorded yet is silent: the answer is found by trying. The words come up
// once the answer is right.
//
// A speech bubble whose line uses a verb frame (a word's or the pattern's
// `frame:`, or a line's override) shows that frame's face icon at its leading
// edge. The icons are drawn at build time (picture-lessons.ts, frame-faces.ts).
// When the speaker is the frame's subject, the stage also acts it: the frame's
// face, colour and body language (planning/lessons-plan.md §15).
//
// A lesson with `patterns:` (lessons 3-5) builds its sentences from parts: a frame,
// a flavour, and whichever of the count, the cup or cone and the sprinkles a step
// asks for (lesson-sentences.ts). Its steps: match, judge, tell, chain, build and serve.
//
// Sections: a `phase` step is a marker, never a slide. It names a section for the
// menu, and it decides who is in the shop: everyone a section needs comes in
// together. At the counter they stand in line and move up (crowd(), flow()); in the
// aisle each has a place of their own from the start and they leave together
// (aisleScene(), intoAisle(), outOfAisle()).
//
// A right answer always shows: a thumbs-up bursts from the bubble, and whoever got
// what they wanted hops. The moose only smiles, and someone who ended up with
// something else blinks and smiles under sad brows (`accepting`), never a hop.
//
// Every step can be left at any moment (Skip, Back, the section list). A step
// runs inside a Run: its waits, timers, listeners and cleanups all belong to
// it. Leaving a step stops its Run, so whatever it was awaiting rejects with
// Skipped and nothing of it carries on into the next one. In a step, never
// await or listen except through the Run.

import { treatIcon } from './scene-art';
import { iconHTML, type IconName } from './lesson-icons';
import { createStage, W, H, type ActorState, type Anchors, type Mover, type SceneSpec } from './stage/stage';
import { GEOM, SET_W, type SetName } from './stage/sets';
import { CAST_IDS, KEEPER_ID } from './stage/cast';
import { parseTreat, treatText, type Treat } from './stage/treat';
import { clipsFor, lead, sentenceTokens, sentenceText, type Pattern, type Part, type Token } from './lesson-sentences';
import type { Frame, Subject } from './frame-faces';

type Word = { id: string; kind: 'word' | 'flavor' | 'count' | 'phrase'; form: string; gloss: string; frame?: Frame };
/** Something that happens before a line is said: an ice cream handed over, someone lost in thought, a mind made up. */
type Beat = { do: 'serve'; who: string; holds: string } | { do: 'ponder' | 'decide'; who: string };
/** frame is resolved at build time (the line's override, else its word's); subject is who the frame is about. */
type Line = { who: string; say: string; clip?: string; frame: Frame | null; subject: Subject; before?: Beat[] } & Partial<ActorState>;
type Side = 'left' | 'right';
/** at: left out in the shop, it's the next place in line. thinks: still making up their mind, for as long as the moment lasts. */
type MActor = Omit<ActorState, 'at'> & { at?: number; enter?: Side; exit?: Side; thinks?: boolean };
type Moment = { set: SetName; actors: MActor[]; lines: Line[] };
interface Data {
  id: string;
  words: Record<string, Word>;
  pattern: { form: string; gloss: string; frame?: Frame } | null;
  patterns: Partial<Record<Frame, Pattern>>;
  moments: Record<string, Moment>;
  steps: any[];
  /** the chalkboard, for a lesson without the flavours */
  menu?: string[];
  /** recordings that exist: <key> is the plain one, <key>.<castId> the same line in a character's voice */
  audio: Record<string, string>;
  /** the shopkeeper's noises and asides that are recorded, by kind (several of a kind take turns) */
  keeper: Record<string, string[]>;
  /** The face icon (SVG) of each frame the lesson uses. */
  frameIcons: Partial<Record<Frame, string>>;
  base: string;
  next: { href: string; title: string } | null;
}

/** set units → the scene units used here (the sets are drawn at twice the scale) */
const N = (x: number) => (x * W) / SET_W;
const SPOT = (set: SetName, name: string) => N(GEOM[set].spots[name]);
const KEEPER: ActorState = { who: KEEPER_ID, at: SPOT('counter', 'keeper'), look: 'left' };
/** in the aisle the keeper looks the other way, toward whoever is next */
const AISLE_KEEPER: ActorState = { who: KEEPER_ID, at: SPOT('aisle', 'keeper'), look: 'left' };
const CUSTOMER_AT = SPOT('counter', 'front');
/** where a line comes in: just out of sight, so nobody waits for them */
const DOOR = -70;
/** how many the mini-game's line holds: one shift */
const SHIFT = 8;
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
  const muteBtn = $('.pl-mute');
  /** The step being played (replaced for each step, by the loop at the end of mount). */
  let run = new Run();

  const W_ = (id: string) => data.words[id];
  const flavorWords = Object.values(data.words).filter((w) => w.kind === 'flavor');
  const art = createStage(host, { menu: data.menu ?? flavorWords.map((w) => w.form) });
  stage.classList.add('is-canvas');
  if (new URLSearchParams(location.search).get('log') === '1') (window as any).plStage = art; // for poking at the stage from the console
  const icon = (name: IconName) => iconHTML(name, data.base);
  /** Every bare letter the lesson's words use: the pool for stray letters in the tray. */
  const LESSON_TEXT = bareLetters([...Object.values(data.words), data.pattern, ...Object.values(data.patterns)].map((w) => w?.form ?? '').join(''));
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
    if (muted) { player.pause(); noise.pause(); }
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
  /** The one player for every recording (leaving a step stops it). One, since a phone only lets a player sound that a tap has started once. */
  const player = new Audio();
  const SILENCE = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
  const play = (key: string, who?: string) => speak([key], who);
  /** Clips one after another, as one sentence. False when one is missing or the sound is off: nothing plays then. */
  function speak(keys: string[], who?: string) {
    return speakUrls(keys.map((k) => audioFor(k, who)));
  }
  function speakUrls(urls: (string | undefined)[]) {
    if (muted || !urls.length || urls.some((u) => !u)) return false;
    let i = 0;
    const one = () => { player.src = urls[i++]!; player.play().catch(() => {}); };
    player.onended = () => { if (i < urls.length) one(); };
    one();
    return true;
  }
  /** Is someone speaking? (The silence that unlocks the players doesn't count.) */
  const talking = () => !player.paused && !player.ended && player.src !== SILENCE;
  /** Settles when nobody is speaking any more (or after a while, whatever happens). */
  const voiceDone = () => new Promise<void>((res) => {
    const end = Date.now() + 8000;
    const look = () => !talking() || Date.now() > end ? res() : void setTimeout(look, 80);
    setTimeout(look, 80);
  });

  /** The shopkeeper's noises have a player of their own, under the voices. */
  const noise = new Audio();
  type Noise = 'mm-hm' | 'hm' | 'chuckle' | 'laugh' | 'grunt' | 'hum' | 'oh-dear';
  const VOLUME: Record<Noise, number> = { 'mm-hm': 0.8, hm: 0.9, chuckle: 0.6, laugh: 0.7, grunt: 0.5, hum: 0.4, 'oh-dear': 0.8 };
  const turns: Record<string, number> = {};
  /** The next recording of its kind, so the same one never comes twice running. */
  const nextOf = (kind: string): string | undefined => {
    const all = data.keeper[kind];
    if (!all?.length) return;
    turns[kind] = (turns[kind] ?? Math.floor(Math.random() * all.length)) + 1;
    return all[turns[kind] % all.length];
  };
  /** Make a noise, unless someone is speaking: the learner is listening to them. False when nothing plays. */
  function noises(kind: Noise, then?: () => void) {
    const url = nextOf(kind);
    if (!url || muted || talking()) return false;
    noise.onended = then ?? null;
    noise.src = url;
    noise.volume = VOLUME[kind];
    noise.play().catch(() => {});
    return true;
  }
  /** What the shopkeeper says in passing. Only once it is recorded: it isn't part of any exercise. */
  const ASIDES = { 'hello-all': 'Ohii!', 'your-turn': 'Ouhe!', 'bye-all': 'Hiia Nobex!' };
  async function aside(kind: keyof typeof ASIDES) {
    const url = nextOf(kind);
    if (!url || !anchors[KEEPER_ID]) return;
    const b = speech(KEEPER_ID, `<span class="pl-cl">${ASIDES[kind]}</span>`);
    clickable(b, () => { pop(b); speakUrls([url]); });
    pop(b);
    speakUrls([url]);
    await run.until(Promise.all([voiceDone(), run.read(1300)]));
    b.remove();
  }
  /** An order has been given: the shopkeeper has heard it. */
  async function nod(still = () => true) {
    await run.until(voiceDone());
    if (still() && noises('mm-hm')) await run.read(700);
  }

  // the first tap or key anywhere lets the sound through from then on
  const unlock = () => {
    void actx?.resume();
    for (const p of [player, noise]) if (p.paused) {
      p.onended = null;
      p.src = SILENCE;
      p.play().catch(() => {});
    }
  };
  for (const type of ['click', 'keydown']) document.addEventListener(type, unlock, { once: true, capture: true });
  /** Does the browser keep the page silent until it is tapped? (It does when the lesson is opened directly or reloaded.) */
  async function silenced() {
    if (muted || !Object.keys(data.audio).length) return false;
    player.src = SILENCE;
    const no = player.play().then(() => false, (e) => e?.name === 'NotAllowedError');
    return Promise.race([no, new Promise<boolean>((r) => setTimeout(() => r(false), 1500))]);
  }

  /** What a bubble says when it is clicked. */
  const lines = new WeakMap<HTMLElement, () => void>();
  function clickable(b: HTMLElement, say: (() => void) | null) {
    b.classList.toggle('is-say', !!say);
    if (say) { lines.set(b, say); b.tabIndex = 0; b.setAttribute('role', 'button'); }
    else { lines.delete(b); b.removeAttribute('tabindex'); b.removeAttribute('role'); }
  }
  /** Clicking this bubble plays its line again (when all of it is recorded). */
  function saying(b: HTMLElement, keys: string[], who?: string) {
    const ok = keys.length > 0 && keys.every((k) => audioFor(k, who));
    clickable(b, ok ? () => { pop(b); speak(keys, who); } : null);
    return b;
  }
  const bubbleAt = (e: Event) => {
    const t = e.target as HTMLElement;
    return t.closest('button') ? null : t.closest<HTMLElement>('.is-say'); // a button in a bubble is its own
  };
  root.addEventListener('click', (e) => { const b = bubbleAt(e); if (b) lines.get(b)?.(); });
  root.addEventListener('keydown', (e) => {
    const b = e.key === 'Enter' || e.key === ' ' ? bubbleAt(e) : null;
    if (b) { e.preventDefault(); lines.get(b)?.(); }
  });

  /* ----------------------------------------------------------- stage */
  let anchors: Anchors['anchors'] = {};
  /** who is where, as last shown (a walk is recorded as where it ends) */
  let floor: { set: string; who: Map<string, ActorState> } = { set: '', who: new Map() };
  const note = (set: string, actors: ActorState[]) => { floor = { set, who: new Map(actors.map((a) => [a.who, a])) }; };
  /** The mini-game keeps its own line; every other step's line is the people of its section. */
  let ownLine: string[] | null = null;

  /* the section a step is in: the steps between two phase markers */
  const sectionStart = (i: number) => { while (i > 0 && data.steps[i - 1].type !== 'phase') i--; return i; };
  const sectionEnd = (i: number) => { while (i < data.steps.length && data.steps[i].type !== 'phase') i++; return i; };

  /** The people a step brings to the counter, first in line first. */
  function counterPeople(s: any): string[] {
    if (s.type === 'present' || s.type === 'bubble') {
      const m = data.moments[s.moment];
      return m.set === 'counter' ? m.actors.filter((a) => a.who !== KEEPER_ID).map((a) => a.who) : [];
    }
    return ['order-listen', 'order-say', 'chain'].includes(s.type) ? [s.customer] : [];
  }
  /** How far apart they stand: so that the section's whole line fits. */
  const lineGap = () => N(GEOM.counter.gapFor!(ownLine ? SHIFT : new Set(data.steps.slice(sectionStart(at), sectionEnd(at)).flatMap(counterPeople)).size));
  /** A shop scene's people, with the line behind them. */
  function crowd(set: string, actors: ActorState[]): ActorState[] {
    if (set !== 'counter') return actors;
    const line: string[] = [], here = actors.map((a) => a.who), gap = lineGap();
    const add = (who: string) => { if (!here.includes(who) && !line.includes(who)) line.push(who); };
    (ownLine ?? data.steps.slice(at + 1, sectionEnd(at)).flatMap(counterPeople)).forEach(add);
    const rear = Math.min(CUSTOMER_AT + gap, ...actors.filter((a) => a.who !== KEEPER_ID).map((a) => a.at));
    // a long line trails off the left edge; nobody out of sight is drawn
    return [...actors, ...line.map((who, i): ActorState => ({ who, at: rear - gap * (i + 1), look: 'right' })).filter((a) => a.at > OFF.left)];
  }
  function paint(spec: SceneSpec, title = '') {
    const actors = crowd(spec.set, spec.actors ?? []);
    const r = art.show({ ...spec, actors }, title);
    note(spec.set, actors);
    anchors = r.anchors;
  }
  /** Pleased: a hop, but the moose only ever smiles. */
  const cheer = (who: string, how: 'hop' | 'smile' = 'hop') => art.cheer(who, who === KEEPER_ID ? 'smile' : how);
  const clearOverlay = () => (overlay.innerHTML = '');
  /** A framed line's bubble icon, for the bubble's leading edge ('' if the line has no frame). */
  const frameIcon = (f: Frame | null | undefined) =>
    f && data.frameIcons[f] ? `<span class="pl-frame" data-frame="${f}" aria-hidden="true">${data.frameIcons[f]}</span>` : '';
  const patternIcon = () => frameIcon(data.pattern?.frame);

  /**
   * Absolutely place an overlay element so its tail tip sits on (ax, ay). data-side puts it
   * to the left or right of that point instead of over it, data-gap px away (less than 0: overlapping it).
   */
  function place(b: HTMLElement) {
    const ax = Number(b.dataset.ax), ay = Number(b.dataset.ay), gap = Number(b.dataset.gap ?? 0), side = b.dataset.side;
    const sw = stage.clientWidth, sh = stage.clientHeight;
    const px = (ax / W) * sw, py = (ay / H) * sh;
    const bw = b.offsetWidth;
    const m = 6;
    const left = Math.max(m, Math.min(sw - bw - m, side === 'right' ? px + gap : side === 'left' ? px - gap - bw : px - bw / 2));
    b.style.left = `${left}px`;
    b.style.bottom = `${sh - py}px`;
    b.style.setProperty('--tail', `${Math.max(14, Math.min(bw - 14, px - left))}px`);
    const over = m - b.offsetTop; // never off the top: a big bunny's bubble slides down instead
    if (over > 0) b.style.bottom = `${sh - py - over}px`;
  }
  /** A thought's three puffs, from the bubble (the first, nearest it) down to the thinker's head. */
  function puffs(b: HTMLElement) {
    const el = [...b.querySelectorAll<HTMLElement>(':scope > .pl-puff')];
    const k = stage.clientWidth / W, w = b.offsetWidth, h = b.offsetHeight;
    // the head's centre, in the bubble's own box
    const hx = Number(b.dataset.hx) * k - b.offsetLeft - b.clientLeft, hy = Number(b.dataset.hy) * k - b.offsetTop - b.clientTop;
    const cx = w / 2 - b.clientLeft, cy = h / 2 - b.clientTop, dx = cx - hx, dy = cy - hy, far = Math.hypot(dx, dy) || 1;
    const from = (Number(b.dataset.hr) * k) / far;                          // out of the head…
    const to = 1 - 1 / Math.max(1, Math.hypot(dx / (w / 2), dy / (h / 2))); // …to the cloud's edge
    el.forEach((p, i) => {
      const t = to + (from - to) * [0.16, 0.56, 0.92][i];
      p.style.left = `${hx + dx * t}px`;
      p.style.top = `${hy + dy * t}px`;
      p.style.translate = '-50% -50%';
    });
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
    const trail = () => overlay.querySelectorAll<HTMLElement>('.pl-thought').forEach(puffs);
    trail();
    setTimeout(trail, 260); // a lifted bubble glides there
  }
  new ResizeObserver(() => layout()).observe(stage);

  function speech(who: string, html: string, cls = '', at: { side?: Side; gap?: number } = {}) {
    const a = anchors[who];
    const b = document.createElement('div');
    b.className = `pl-bubble ${cls}`;
    b.dataset.ax = String(a.x);
    b.dataset.ay = String(a.y);
    if (at.side) { b.dataset.side = at.side; b.dataset.gap = String(at.gap ?? 0); }
    b.innerHTML = html;
    overlay.append(b);
    layout();
    return b;
  }
  /** Over their head and toward the middle of the frame (or to the side asked for), its puffs starting at the head. */
  function thought(who: string, inner = '', cls = '', side: Side = anchors[who].x < W / 2 ? 'right' : 'left', gap = -24) {
    const a = anchors[who];
    const b = document.createElement('div');
    b.className = `pl-thought ${cls}`;
    b.dataset.ax = String(a.x);
    b.dataset.ay = String(a.y - 6);
    b.dataset.side = side;
    b.dataset.gap = String(gap);
    b.dataset.hx = String(a.head.x);
    b.dataset.hy = String(a.head.y);
    b.dataset.hr = String(a.headHalf);
    b.innerHTML = `<i class="pl-puff"></i><i class="pl-puff"></i><i class="pl-puff"></i><span class="pl-thought-in">${inner}</span>`;
    overlay.append(b);
    layout();
    return b;
  }
  const DOTS = '<span class="pl-dots"><i></i><i></i><i></i></span>';
  /** A right answer: a thumbs-up and a burst of colour on the bubble, and a bright chime. */
  function praise(el: HTMLElement) {
    const b = document.createElement('span');
    b.className = 'pl-yay';
    b.setAttribute('role', 'img');
    b.setAttribute('aria-label', 'Right!');
    b.innerHTML = icon('thumbs-up') + '<i></i>'.repeat(8);
    el.append(b);
    // a bubble at the edge of the picture: pull the thumb back inside it (offsets, since both are still popping up)
    const past = el.offsetLeft + el.clientLeft + b.offsetLeft + b.offsetWidth - overlay.clientWidth + 2;
    if (past > 0) { b.style.marginRight = past + 'px'; b.style.marginTop = '-0.4em'; } // and up, off the words
    tone([784, 988, 1319], 0.085, 'triangle', 0.08);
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
  /**
   * Walk people across the set (side view), then hand the frame back to the
   * standing front view. `others` stay put while the movers walk.
   */
  async function walk(set: SetName, others: ActorState[], movers: Mover[], title = '') {
    if (REDUCE || !movers.length) { paint({ set, actors: others }, title); return; }
    note(set, [...others, ...movers.filter((m) => m.to > 0 && m.to < W).map((m) => ({ ...m.actor, at: m.to }))]);
    await run.until(art.walk(set, others, movers, title));
    await run.wait(120);
  }
  /** For people on their way out: give it a head start, but nobody waits for the last of them to be gone. */
  const parting = (p: Promise<void>, ms = 1700) => { quiet(p); return Promise.race([p, run.wait(ms)]); };
  const customers = (list: Iterable<ActorState>) => [...list].filter((a) => a.who !== KEEPER_ID).sort((a, b) => b.at - a.at);
  /** Someone on their way out, wearing how it went. */
  const going = (a: ActorState): Mover => ({ actor: { ...a, mood: a.face === 'accepting' || a.mood === 'sad' ? undefined : 'joy' }, from: a.at, to: OFF.right });
  /**
   * Bring the counter about by walking: whoever is done leaves to the right, the line moves
   * up, newcomers come in from the left, all in one line. `actors` is who the step wants (the
   * line is added). After a jump (Skip, Back), or back from following someone down the
   * aisle, people are simply there.
   */
  async function flow(actors: ActorState[], title = '') {
    const all = crowd('counter', actors), here = floor.set === 'counter' && customers(floor.who.values()).length > 0;
    clearOverlay();
    if (jumped || data.steps[at - 1]?.type === 'chain') { jumped = false; paint({ set: 'counter', actors }, title); await run.wait(150); return; } // (the picture is drawn a tick later than the bubbles)
    const still: ActorState[] = [], movers: Mover[] = [];
    for (const a of all) {
      const was = here ? floor.who.get(a.who) : undefined;
      if (a.who === KEEPER_ID || was?.at === a.at) still.push(a);
      // a new line walks in as it will stand; one more at the end of it steps up with the rest
      else movers.push({ actor: a, from: was ? was.at : here ? Math.min(a.at - lineGap(), OFF.left) : a.at - (CUSTOMER_AT - DOOR), to: a.at });
    }
    if (here) for (const a of customers(floor.who.values())) if (!all.some((x) => x.who === a.who)) movers.push(going(a));
    const w = walk('counter', still, movers, title);
    await (movers.every((m) => m.to === OFF.right) ? parting(w, 1000) : w);
    paint({ set: 'counter', actors }, title);
  }
  /** Served: off to the right, past the end of the counter. If the section has someone else to serve, its flow() sees them off. */
  async function leave(who: string) {
    clearOverlay();
    const a = floor.who.get(who);
    if (!a || data.steps.slice(at + 1, sectionEnd(at)).some((s) => counterPeople(s).length)) return;
    await parting(walk('counter', [...floor.who.values()].filter((x) => x.who !== who), [going(a)]));
  }

  /** The aisle steps of this section: everyone in them has a place from the start. */
  const aisleSteps = () => data.steps.map((s, i) => ({ s, i })).slice(sectionStart(at), sectionEnd(at)).filter(({ s }) => s.type === 'tell' || s.type === 'judge');
  /** The aisle with everybody in their place; `now` is the one speaking, as they are at the moment. */
  function aisleScene(now?: ActorState): ActorState[] {
    if (data.steps[at].type === 'chain') return [AISLE_KEEPER, { ...now!, at: SOLO_AT }]; // the customer we followed here
    const all = aisleSteps(), xs = GEOM.aisle.spotsFor!(all.length).map(N).sort((a, b) => b - a);
    return [AISLE_KEEPER, ...all.map(({ s, i }, k): ActorState => i === at && now
      ? { ...now, at: xs[k] }
      : { who: s.customer, at: xs[k], look: 'right', pose: 'hold', holds: s.has, face: i < at && outcome(s.has, s.wanted) === 'end-up' ? 'accepting' : undefined })];
  }
  const SOLO_AT = N(GEOM.aisle.spotsFor!(1)[0]);
  /** Everyone comes from the counter in single file, the one who speaks first in front, and each stops at their place. */
  async function intoAisle(title: string) {
    const all = aisleScene(), here = floor.set === 'aisle' && all.every((a) => floor.who.has(a.who));
    clearOverlay();
    if (!here && !jumped) await walk('aisle', [AISLE_KEEPER], customers(all).map((a, i) => ({ actor: a, from: DOOR - i * 86, to: a.at })), title);
    jumped = false;
  }
  /** After the section's last question they all go, together. */
  async function outOfAisle() {
    below.innerHTML = '';
    if (aisleSteps().some(({ i }) => i > at)) return;
    clearOverlay();
    await parting(walk('aisle', [AISLE_KEEPER], customers(floor.who.values()).map(going)), 2400);
  }
  /** a framed line, spoken: the speaker acts it when they are its subject (§15) */
  const acts = (l: { who: string; frame: Frame | null | undefined; subject?: Subject }) =>
    l.frame && (l.subject ?? 'speaker') === 'speaker' ? art.act(l.who, l.frame) : Promise.resolve();

  /* ------------------------------------------------------- controls */
  /** Move the keyboard to a step's own control, unless it is on the top bar (skipping along). */
  const grabFocus = (el: HTMLElement | null) => { if (!document.activeElement?.closest('.pl-top')) el?.focus({ preventScroll: true }); };
  /** After a mouse click a button lets go of the keyboard, so Enter means the step's own button again. */
  const letGo = (e: MouseEvent) => { if (e.detail > 0) (e.currentTarget as HTMLElement).blur(); };

  function nextButton() {
    return run.promise<void>((res) => {
      const b = document.createElement('button');
      b.className = 'pl-next';
      b.innerHTML = icon('next');
      b.setAttribute('aria-label', 'Continue');
      b.addEventListener('click', () => { b.remove(); res(); }, { once: true });
      below.append(b);
      grabFocus(b);
    });
  }

  /**
   * The curved arrow inside a bubble: shows something once more, as often as asked. A new
   * showing, or stop(), ends the one before. Whoever writes the bubble puts `el` back in it.
   */
  function seeButton(label: string, show: (r: Run) => Promise<void>) {
    const b = document.createElement('button');
    b.className = 'pl-see';
    b.innerHTML = icon('replay');
    b.setAttribute('aria-label', label);
    let now: { stop: () => void } | null = null;
    const stop = () => { now?.stop(); now = null; };
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      letGo(e);
      stop();
      b.classList.remove('is-hint');
      const p = run.part(show);
      now = p;
      quiet(p.done);
    });
    return {
      el: b,
      stop,
      /** Off while the keeper serves (the stage is busy). Coming back after a miss, it draws the eye. */
      lock(on: boolean, hint = false) { stop(); b.disabled = on; b.classList.toggle('is-hint', hint); },
    };
  }
  /** A line that is heard, not read: a blank in the bubble, and the arrow. */
  function blankLine(b: HTMLElement, again: HTMLElement) {
    b.innerHTML = '<span class="pl-blankline" role="img" aria-label="Something said"></span>';
    b.append(again);
    clickable(b, () => again.click());
    layout();
  }

  /** Something a tile can go to. near: other places that count as being on it (its speaker). */
  type Target = { el: Element; near?: () => DOMRect };
  interface Drag {
    targets: () => Target[];
    /** Anywhere in here counts as a drop, on the nearest target. */
    field: () => Element;
    /** How far (px) outside the field and the targets a drop still counts. */
    reach?: number;
    /** May it be picked up at all? */
    can: () => boolean;
    tap: () => void;
    /** Must remove the ghost or fly it back. */
    drop: (target: Element, ghost: HTMLElement) => void;
    /** A drop on nothing: fly back by default. */
    miss?: (ghost: HTMLElement) => void;
  }
  /**
   * Make `src` draggable. The nearest open target wins, measured from the tile's centre or
   * the pointer, whichever is closer. A press without a real drag is a tap.
   * Everything is worked out again at the moment of release, and the pointer is captured, so
   * a quick flick, a target that moved, or leaving the window can't lose the drop.
   */
  function draggable(src: HTMLElement, d: Drag) {
    const reach = d.reach ?? 48;
    const away = (z: DOMRect, p: { x: number; y: number }) => Math.hypot(Math.max(z.left - p.x, 0, p.x - z.right), Math.max(z.top - p.y, 0, p.y - z.bottom));
    const nearest = (pts: { x: number; y: number }[]) => {
      const field = d.field().getBoundingClientRect(), inField = pts.some((p) => away(field, p) === 0);
      let best: Element | null = null, bd = Infinity;
      for (const t of d.targets()) {
        const own = t.el.getBoundingClientRect();
        for (const z of t.near ? [own, t.near()] : [own]) for (const p of pts) {
          const dist = away(z, p);
          if (!inField && dist > reach) continue;
          // on two at once: the one whose centre is closer
          const s = dist + Math.hypot(p.x - (z.left + z.right) / 2, p.y - (z.top + z.bottom) / 2) / 1e3;
          if (s < bd) { bd = s; best = t.el; }
        }
      }
      return best;
    };
    src.addEventListener('click', (e) => { if (e.detail === 0 && d.can()) d.tap(); }); // keyboard Enter/Space
    src.addEventListener('dragstart', (e) => e.preventDefault()); // the browser's own drag would cancel ours
    src.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || !d.can()) return;
      e.preventDefault();
      try { src.setPointerCapture(e.pointerId); } catch {}
      const r = src.getBoundingClientRect();
      const off = { x: e.clientX - r.left, y: e.clientY - r.top };
      const start = { x: e.clientX, y: e.clientY };
      let ghost: HTMLElement | null = null;
      let over: Element | null = null;
      const held = new Run(run); // the listeners of this one press
      const under = (ev: PointerEvent) => nearest([{ x: ev.clientX - off.x + r.width / 2, y: ev.clientY - off.y + r.height / 2 }, { x: ev.clientX, y: ev.clientY }]);
      const move = (ev: PointerEvent) => {
        if (ev.pointerId !== e.pointerId) return;
        if (!ghost && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 6) {
          ghost = src.cloneNode(true) as HTMLElement;
          ghost.classList.remove('is-placed', 'is-wrong', 'is-shake');
          ghost.classList.add('pl-ghost');
          Object.assign(ghost.style, { position: 'fixed', zIndex: '1000', margin: '0', pointerEvents: 'none', width: `${r.width}px`, height: `${r.height}px`, font: getComputedStyle(src).font });
          root.append(ghost); // inside the lesson, for its styles
          const g = ghost;
          run.end(() => g.remove()); // the step can end mid-drag, or while it flies back
          src.classList.add('is-lifted');
        }
        if (!ghost) return;
        ghost.style.left = `${ev.clientX - off.x}px`;
        ghost.style.top = `${ev.clientY - off.y}px`;
        const u = under(ev);
        if (u !== over) { over?.classList.remove('is-over'); u?.classList.add('is-over'); over = u; }
      };
      const up = (ev: PointerEvent) => {
        if (ev.pointerId !== e.pointerId) return;
        held.stop();
        over?.classList.remove('is-over');
        if (!ghost) { if (ev.type === 'pointerup') d.tap(); return; }
        src.classList.remove('is-lifted');
        // a cancelled drag (the system took the pointer) has no position of its own: where it last was
        const on = ev.type === 'pointerup' ? under(ev) : over;
        if (on) return d.drop(on, ghost);
        // a tap with a shaky finger: it never left the tile
        if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 18) { ghost.remove(); return d.tap(); }
        if (d.miss) d.miss(ghost);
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
  /** Where a person stands on the page, head to floor: a tile dropped on them is meant for their bubble. */
  function bodyOf(who: string) {
    const a = anchors[who], r = stage.getBoundingClientRect(), k = r.width / W, half = a.headHalf * 1.6;
    return new DOMRect(r.left + (a.x - half) * k, r.top + a.y * k, half * 2 * k, r.height - a.y * k);
  }

  /**
   * Word tiles: drag one anywhere on the picture (the nearest of `targets` gets it), tap it, or
   * press Enter. pick() decides, with the target it was dropped on or null for a tap: true (the
   * tile is used up) or false (it bounces back).
   */
  function tileBank(items: { key: string; label: string }[], targets: () => Target[], pick: (key: string, on: Element | null) => boolean) {
    const bank = document.createElement('div');
    bank.className = 'pl-bank';
    let locked = false;
    const handle = (tile: HTMLButtonElement, on: Element | null, ghost: HTMLElement | null) => {
      if (tile.disabled || locked) { if (ghost) quiet(flyBack(ghost, tile)); return; }
      if (pick(tile.dataset.key!, on)) {
        tile.classList.add('is-used');
        tile.disabled = true;
        ghost?.remove();
        return;
      }
      shake(tile);
      bonk();
      if (ghost) quiet(flyBack(ghost, tile)); // the others stay usable meanwhile
    };
    for (const it of items) {
      const t = document.createElement('button');
      t.className = 'pl-tile';
      t.dataset.key = it.key;
      t.innerHTML = `<span class="pl-cl">${esc(it.label)}</span>`;
      draggable(t, { targets, field: () => stage, can: () => !t.disabled && !locked, tap: () => handle(t, null, null), drop: (on, ghost) => handle(t, on, ghost) });
      bank.append(t);
    }
    below.append(bank);
    return {
      el: bank,
      /** No picking for now, and it looks it. */
      lock(on: boolean) { locked = bank.inert = on; bank.classList.toggle('is-locked', on); bank.style.opacity = on ? '0.4' : ''; },
      /** Put used tiles back. */
      restore() { bank.querySelectorAll<HTMLButtonElement>('.is-used').forEach((t) => { t.classList.remove('is-used'); t.disabled = false; }); },
    };
  }

  /* ----------------------------------------------- blanks in a bubble */

  /** An empty bubble's blanks, one for each of `labels`, as wide as its word; the next to fill is active. */
  function blanks(el: HTMLElement, labels: string[], again?: HTMLElement) {
    el.innerHTML = `<span class="pl-slots">${labels.map((l) => `<span class="pl-slot" style="--n:${split(l).filter((c) => !PUNCT.test(c)).length}"></span>`).join('')}</span>`;
    if (again) el.append(again);
    const els = [...el.querySelectorAll<HTMLElement>('.pl-slot')], full = labels.map(() => false);
    const aim = () => { els.forEach((s, i) => s.classList.toggle('is-active', i === full.indexOf(false))); layout(); };
    aim();
    return {
      els,
      /** The blanks still open, in order. */
      open: () => labels.flatMap((_, i) => (full[i] ? [] : [i])),
      fill(i: number, text: string) {
        full[i] = true;
        els[i].classList.add('is-filled');
        els[i].innerHTML = `<span class="pl-cl">${esc(text)}</span>`;
        aim();
      },
    };
  }
  /** Fill a bubble's blanks with word tiles. fits: may this tile go there? Resolves with the tiles' keys, in order. */
  function fillByTiles(el: HTMLElement, b: ReturnType<typeof blanks>, items: { key: string; label: string }[], fits: (key: string, i: number) => boolean) {
    return run.promise<string[]>((res) => {
      const got: string[] = [];
      const bank = tileBank(shuffle(items), () => b.open().map((i) => ({ el: b.els[i] })), (key, on) => {
        // the blank it was dropped on, else the next one
        const i = [b.els.indexOf(on as HTMLElement), b.open()[0]].find((j) => j >= 0 && fits(key, j));
        if (i === undefined) { shake(el); return false; }
        got[i] = key;
        b.fill(i, items.find((x) => x.key === key)!.label);
        click();
        if (!b.open().length) { bank.el.remove(); res(got); }
        return true;
      });
    });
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
  type Slot = { el: HTMLElement; want: string | null; proper: string; tile: HTMLButtonElement | null; locked: boolean; free: boolean; word: number };
  interface BoardSpec {
    /** Fixed rows spell a known answer (one slot per letter). A free row takes up to `free` letters, any word. */
    rows: ({ text: string } | { free: number })[];
    supply: string[];
    /** A word of the fixed rows is right (counted from 0 across them): the bubble above can show it. */
    onWord?: (i: number) => void;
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
      let words = 0;
      const told = new Set<number>();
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
            slots.push({ el: s, want: null, proper: '', tile: null, locked: false, free: true, word: -1 });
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
                slots.push({ el: s, want: bare(ch), proper: cap(ch), tile: null, locked: false, free: false, word: words });
              }
              wd.append(s);
            }
            r.append(wd);
            words++;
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
        bell.setAttribute('aria-label', 'Ring the bell');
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
        for (let i = 0; i < words; i++) if (!told.has(i) && fixed.every((s) => s.word !== i || s.locked)) { told.add(i); spec.onWord?.(i); }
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
      // (a drop anywhere on the board, or a square and a half from it, goes to the nearest open square)
      const reach = Math.max(40, (slots[0]?.el.offsetWidth ?? 40) * 1.5);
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
        draggable(t, {
          targets: () => slots.filter((s) => !s.locked).map((s) => ({ el: s.el })),
          field: () => board,
          reach,
          can: () => !busy && !slots.find((x) => x.tile === t)?.locked,
          tap,
          drop: (target, ghost) => {
            ghost.remove();
            const s = slotOf(target);
            if (busy || !s || s.locked) return;
            if (s.free && !s.tile) toSlot(t, free.find((x) => !x.tile) ?? s);
            else toSlot(t, s);
          },
          // a placed tile dragged off the board goes back to the rack
          miss: (ghost) => {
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
        if (e.key === 'Enter' && (e.target as HTMLElement)?.closest?.('.pl-top, .pl-see, .is-say')) return;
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

      layout();
      grabFocus(tray.querySelector<HTMLElement>('.pl-lt'));
    });
  }

  /* ------------------------------------------------------------ steps */

  /**
   * A moment's people once line i has been reached (-1: as it starts): each line's changes
   * add up, and so do the beats before it. upTo: only this many of line i's own beats, and
   * not yet its line.
   */
  function actorsAt(m: Moment, i: number, upTo?: number): ActorState[] {
    let place = 0;
    const st: ActorState[] = m.actors.map(({ enter, exit, thinks, at: x, ...a }) => ({
      ...a,
      ...(thinks ? { mood: 'think', look: a.look ?? 'up-right' } : {}),
      at: x ?? (a.who === KEEPER_ID ? KEEPER.at : CUSTOMER_AT - lineGap() * place++),
    }));
    for (let k = 0; k <= i; k++) {
      const { who, say, frame, subject, before = [], ...over } = m.lines[k];
      const part = k === i && upTo !== undefined;
      for (const b of part ? before.slice(0, upTo) : before) {
        const a = st.find((x) => x.who === b.who)!;
        if (b.do === 'serve') Object.assign(a, { holds: b.holds, pose: 'hold', mood: 'glee', look: 'right' });
        if (b.do === 'decide') Object.assign(a, { mood: undefined, look: 'right' });
      }
      if (!part) Object.assign(st.find((x) => x.who === who)!, over);
    }
    return st;
  }
  const ALT: Record<SetName, string> = {
    street: 'Outside the Tenpenny Creamery, on the wharf', counter: 'Inside the creamery, at the dipping cabinet', aisle: 'Inside the creamery, just past the counter',
    boardwalk: 'On the boardwalk, by the sea', plain: 'On plain paper', card: 'A picture',
  };
  const altFor = (m: Moment) => ALT[m.set];
  /** What they already have in hand from the moment before stays there. */
  const keepCones = (set: SetName, list: ActorState[]) =>
    list.map((a) => { const had = floor.set === set ? floor.who.get(a.who)?.holds : undefined; return had && !a.holds && a.who !== KEEPER_ID ? { ...a, holds: had, pose: a.pose ?? 'hold' } : a; });
  /** Whoever is still making up their mind in this moment, with their dots. */
  function ponderers(m: Moment, i: number) {
    for (const a of m.actors) if (a.thinks && !m.lines.slice(0, i + 1).some((l) => l.before?.some((b) => b.do === 'decide' && b.who === a.who))) thought(a.who, DOTS, '', 'left', -30);
  }
  /** Play a beat. Handing something over that they already hold (a drill on the same moment) is skipped. */
  async function beat(m: Moment, i: number, k: number) {
    const b = m.lines[i].before![k];
    if (b.do === 'serve' && floor.set === m.set && floor.who.get(b.who)?.holds === b.holds) return;
    const now = keepCones(m.set, actorsAt(m, i, k)), title = altFor(m);
    clearOverlay();
    if (b.do === 'serve') {
      paint({ set: m.set, actors: now.map((a) => (a.who === KEEPER_ID ? { ...a, pose: 'offer', holds: b.holds } : a.who === b.who ? { ...a, look: 'right', pose: undefined } : a)) }, title);
      ponderers(m, i - 1);
      await run.wait(1100);
      paint({ set: m.set, actors: keepCones(m.set, actorsAt(m, i, k + 1)) }, title);
      ding();
      await run.wait(900);
    } else {
      paint({ set: m.set, actors: now.map((a) => (a.who === b.who ? { ...a, mood: 'think', look: 'up-right' } : a)) }, title);
      if (b.do === 'ponder') art.ponder(b.who);
      const th = thought(b.who, DOTS, '', 'left', -30);
      await run.read(b.do === 'ponder' ? 2200 : 1200);
      if (b.do === 'decide') await bang(run, th);
      th.remove();
    }
  }
  /** The "!" of a mind made up. */
  async function bang(r: Run, th: HTMLElement) {
    th.querySelector('.pl-thought-in')!.innerHTML = '<i class="pl-bang" role="img" aria-label="!"></i>';
    th.classList.add('is-decided');
    tone([523, 659, 784], 0.08);
    await r.read(1000);
  }
  /** Get a moment's people into place, as it starts. */
  async function gather(m: Moment) {
    if (m.set === 'counter') await flow(keepCones(m.set, actorsAt(m, -1)), altFor(m));
    else jumped = false;
  }
  const bubbleText = (w: Word) => `<span class="pl-cl">${esc(w.form)}</span>`;
  /** A moment line's bubble: the frame icon (if any), then the words. */
  const lineText = (l: Line) => frameIcon(l.frame) + bubbleText(W_(l.say));
  /** A moment line's bubble, said again when clicked. */
  const lineBubble = (l: Line, cls = '') => saying(speech(l.who, lineText(l), cls), [clipOf(l)], l.who);
  /** A line's own recording (`clip`) if there is one, else the word's. */
  const clipOf = (l: Line) => (l.clip && audioFor(l.clip, l.who) ? l.clip : l.say);

  async function present(s: any) {
    const m = data.moments[s.moment], cut = jumped;
    await gather(m);
    // people with somewhere to come from walk on first
    const enter = m.actors.filter((a) => a.enter);
    if (enter.length && !cut) {
      clearOverlay();
      const start = actorsAt(m, -1), comes = start.filter((a) => enter.some((e) => e.who === a.who));
      await walk(m.set, start.filter((a) => !comes.includes(a)), comes.map((a) => ({ actor: a, from: OFF[enter.find((e) => e.who === a.who)!.enter!], to: a.at })), altFor(m));
    }
    for (let i = 0; i < m.lines.length; i++) {
      for (let k = 0; k < (m.lines[i].before?.length ?? 0); k++) await beat(m, i, k);
      paint({ set: m.set, actors: keepCones(m.set, actorsAt(m, i)) }, altFor(m));
      clearOverlay();
      ponderers(m, i);
      if (i > 0) lineBubble(m.lines[i - 1], 'is-dim');
      const b = lineBubble(m.lines[i]);
      pop(b);
      play(clipOf(m.lines[i]), m.lines[i].who);
      void acts(m.lines[i]);
      if (i < m.lines.length - 1) await run.wait(1900);
    }
    await nextButton();
    // the arrow sends off whoever leaves at the end of the scene
    const exit = m.actors.filter((a) => a.exit);
    if (exit.length) {
      clearOverlay();
      const end = [...floor.who.values()], goes = end.filter((a) => exit.some((e) => e.who === a.who));
      await parting(walk(m.set, end.filter((a) => !goes.includes(a)), goes.map((a) => ({ actor: { ...a, pose: a.holds ? 'hold' : undefined }, from: a.at, to: OFF[exit.find((e) => e.who === a.who)!.exit!] })), altFor(m)), 2600);
    }
  }

  /**
   * Have the learner fill a blank bubble with one word (or set phrase): a single tile, or
   * spelled on the board, word by word.
   */
  async function askWord(el: HTMLElement, w: Word, mode: 'drag' | 'type', opts: string[]) {
    if (mode === 'type') await spell(el, w.form.split(/\s+/), w.form);
    else await fillByTiles(el, blanks(el, [w.form]), opts.map((k) => ({ key: k, label: W_(k).form })), (k) => k === w.id);
  }
  /** Spell out a line on the board; each word shows in the bubble as it comes right. */
  async function spell(el: HTMLElement, words: string[], text: string, again?: HTMLElement) {
    const b = blanks(el, words, again);
    await letterBoard({ rows: [{ text }], supply: supplyFor([text]), onWord: (i) => b.fill(i, words[i]) });
  }
  /** What was filled in, said: the words, the praise, and whatever the scene does about it. */
  async function answered(el: HTMLElement, html: string, after: () => void | Promise<unknown>) {
    el.classList.remove('is-blank');
    el.innerHTML = html;
    layout();
    pop(el);
    praise(el);
    await run.until(Promise.all([after(), run.read(1500)]));
  }
  /** The line's speaker, pleased: after what they said has been acted. Not over a frown or a gesture that is the point. */
  async function gladly(m: Moment, l: Line, i: number) {
    await run.wait(400);
    if (l.frame) {
      await run.until(acts(l));
      if (l.frame === 'end-up') paint({ set: m.set, actors: keepCones(m.set, actorsAt(m, i)).map((a) => (a.who === l.who ? { ...a, mood: undefined, face: 'accepting' } : a)) }, altFor(m));
    } else if (!['nod', 'shake', 'hop'].includes(l.pose ?? '') && l.mood !== 'sad' && l.face !== 'surprised') await run.until(cheer(l.who, l.pose === 'after-you' ? 'smile' : 'hop'));
  }

  async function bubbleDrill(s: any) {
    const m = data.moments[s.moment], line = m.lines[s.blank], answer = W_(line.say);
    await gather(m);
    // whoever has an ice cream by now is seen to be handed it
    for (let i = 0; i <= s.blank; i++) for (let k = 0; k < (m.lines[i].before?.length ?? 0); k++) if (m.lines[i].before![k].do === 'serve') await beat(m, i, k);
    paint({ set: m.set, actors: keepCones(m.set, actorsAt(m, s.blank)) }, altFor(m));
    clearOverlay();
    ponderers(m, s.blank);
    if (s.blank > 0) lineBubble(m.lines[s.blank - 1], 'is-dim');
    const b = speech(line.who, '', 'is-blank');
    // the icon comes with the words: a blank bubble doesn't give the frame away
    await askWord(b, answer, s.mode, s.options ?? others(answer));
    play(clipOf(line), line.who);
    saying(b, [clipOf(line)], line.who);
    await answered(b, lineText(line), () => gladly(m, line, s.blank));
  }
  /** The answer and two more of its kind. */
  const others = (w: Word) => [w.id, ...shuffle(Object.values(data.words).filter((x) => x.id !== w.id && x.kind === w.kind)).slice(0, 2).map((x) => x.id)];

  /* ------------------------------------------- words and big bunnies */

  /** Children in a row, big, on plain paper: each holds the flavour and wears some of it. */
  function tasters(s: any, on: Partial<ActorState> = {}): ActorState[] {
    const n = s.cast.length, gap = n > 1 ? Math.min(250, 520 / (n - 1)) : 0;
    return s.cast.map((who: string, i: number): ActorState => ({
      who, at: W / 2 + (i - (n - 1) / 2) * gap, look: 'center', pose: 'hold', holds: `cone:${s.flavor}`, smear: s.flavor, size: BIG, ...on,
    }));
  }
  const BIG = 1.5, HUGE = 1.55;

  async function flavorMeet(s: any) {
    const w = W_(s.flavor), who = lead(s.cast as string[]);
    paint({ set: 'plain', actors: tasters(s) }, `Eating ice cream: ${w.gloss}`);
    clearOverlay();
    pop(saying(speech(who, bubbleText(w)), [w.id], who));
    play(w.id, who);
    void cheer(who, 'smile');
    await nextButton();
  }

  /** What is it called? When it's right they all jump and shout it. */
  async function flavorName(s: any) {
    const w = W_(s.flavor), who = lead(s.cast as string[]);
    paint({ set: 'plain', actors: tasters(s) }, 'Eating ice cream. What is it called?');
    clearOverlay();
    const b = speech(who, '', 'is-blank');
    await askWord(b, w, s.mode, s.options ?? others(w));
    play(w.id, who);
    await answered(saying(b, [w.id], who), bubbleText(w), async () => {
      for (const x of s.cast) if (x !== who) {
        const c = saying(speech(x, bubbleText(w), 'is-shout'), [w.id], x);
        c.style.fontSize = 'clamp(12px, 2.4cqw, 22px)';
        pop(c);
      }
      await run.until(art.cheerAll(s.cast));
    });
  }

  /** One big bunny with an ice cream (or a cup, or a cone) in the middle of the picture; or, for `pic: sprinkles`, with a heap of them. */
  function show(s: any, holds = s.pic as string, title = '') {
    const loose = holds === 'sprinkles';
    paint({ set: 'plain', actors: [loose ? { who: s.who, at: W / 2 + 90, look: 'center', size: HUGE } : { who: s.who, at: W / 2, look: 'center', pose: 'hold', holds, size: HUGE, centre: 'cone' }] }, title);
    clearOverlay();
    if (!loose) return;
    const p = document.createElement('img');
    p.className = 'pl-heap';
    p.src = `${data.base}lessons/icons/frames/sprinkles.png`;
    p.alt = '';
    p.draggable = false;
    p.style.cssText = 'position:absolute;left:24%;top:44%;width:21%;margin:0;pointer-events:none';
    overlay.append(p);
  }

  async function wordMeet(s: any) {
    const w = W_(s.word), t = parseTreat(s.pic);
    // a count: the last scoop drops on as we watch
    if (t && w.kind === 'count') {
      show(s, treatText({ ...t, flavors: t.flavors.slice(1) }), 'A cone, and another scoop on its way');
      await run.wait(700);
      await run.until(art.plop(s.who, s.pic));
      click();
    } else show(s, s.pic, w.gloss);
    pop(saying(speech(s.who, bubbleText(w)), [w.id], s.who));
    play(w.id, s.who);
    await nextButton();
  }

  async function wordName(s: any) {
    const w = W_(s.word);
    show(s, s.pic, 'What is it called?');
    const b = speech(s.who, '', 'is-blank');
    await askWord(b, w, s.mode, s.options ?? others(w));
    play(w.id, s.who);
    await answered(saying(b, [w.id], s.who), bubbleText(w), () => cheer(s.who, 'smile'));
  }

  /* ----------------------------------------------------------- orders */

  /** A customer at the cabinet: making up their mind, and with it made up. */
  const thinking = (who: string): ActorState => ({ who, at: CUSTOMER_AT, look: 'up-right', mood: 'think' });
  const decided = (who: string): ActorState => ({ who, at: CUSTOMER_AT, look: 'right', mood: 'happy' });
  const sentence = (flavorId: string) => `${data.pattern!.form} ${W_(flavorId).form}`;

  const chosen = (treat: string) => `<span class="pl-chosen" data-treat="${treat}">${treatIcon(parseTreat(treat)!, 96).replace("<img ", "<img style=\"width:100%;height:100%;object-fit:contain\" ")}</span>`;
  /**
   * The customer makes up their mind: three dots swell in turn, then a "!".
   * `reveal` then shows the ice cream they settled on: only for the learner's own order,
   * since on anyone else's it would answer the question. `made`: from the "!" on (seen again).
   */
  async function decide(r: Run, who: string, reveal?: string, made = false) {
    paint({ set: 'counter', actors: [KEEPER, made ? decided(who) : thinking(who)] }, reveal ? 'You are the customer, deciding' : 'A customer at the cabinet, thinking');
    // the go-ahead line is pondered before it's said: arms crossed while the dots go by
    if (!made && (data.pattern?.frame ?? 'go-ahead') === 'go-ahead') art.ponder(who);
    const th = thought(who, made ? '' : DOTS);
    r.end(() => { th.remove(); paint({ set: 'counter', actors: [KEEPER, decided(who)] }); layout(); });
    if (!made) await r.read(2200);
    await bang(r, th);
    if (reveal) {
      th.querySelector('.pl-thought-in')!.innerHTML = chosen(reveal);
      await r.read(1900);
    }
    th.classList.add('is-gone');
    await r.wait(REDUCE ? 0 : 320);
  }
  /** The learner's own order shown once more, their bubble stepping aside for it (they'd sit on top of each other). */
  const rethink = (who: string, treat: string, bubble: () => HTMLElement) => seeButton('See the order again', async (r) => {
    const mine = bubble();
    mine.classList.add('is-away');
    r.end(() => { mine.classList.remove('is-away'); layout(); });
    await decide(r, who, treat, true);
  });

  /** The shopkeeper hands over a treat; the customer beams and hops, or is taken aback and droops. */
  async function serve(customer: ActorState, treat: string, happy: boolean) {
    paint({ set: 'counter', actors: [{ ...KEEPER, pose: 'offer', holds: treat }, customer] });
    await run.wait(800);
    const got: ActorState = { ...customer, pose: 'hold', holds: treat };
    paint({ set: 'counter', actors: [{ ...KEEPER, face: happy ? 'big-smile' : undefined }, happy ? { ...got, mood: 'glee' } : { ...got, face: 'surprised' }] });
    if (happy) {
      ding();
      if (++pleased % 2) run.later(() => noises('chuckle'), 350); // every other time, so it stays a treat
      await run.until(Promise.all([cheer(customer.who), run.read(1300)]));
      return;
    }
    bonk();
    await run.read(800);
    paint({ set: 'counter', actors: [KEEPER, { ...got, mood: 'sad', look: 'down' }] });
    await run.read(noises('oh-dear') ? 1900 : 1200);
  }
  let pleased = 0;
  /** The line moves up: the next customer is at the cabinet. */
  const arrive = (customer: string) => flow([KEEPER, { who: customer, at: CUSTOMER_AT, look: 'right' }], 'A customer comes up to the counter');

  /**
   * The learner keeps the shop: a customer orders, and the learner picks the flavour they
   * asked for by name. The order is only heard: the written one would give the name away.
   */
  async function orderListen(s: any) {
    const calm = decided(s.customer), key = 'pattern-' + s.flavor;
    await arrive(s.customer);
    await run.part((r) => decide(r, s.customer)).done;
    const b = speech(s.customer, '', 'is-blank');
    const say = async () => {
      pop(b);
      play(key, s.customer);
      await art.act(s.customer, data.pattern?.frame ?? 'go-ahead');
    };
    const again = seeButton('Hear it again', say);
    blankLine(b, again.el);
    quiet(run.until(say()).then(() => nod(() => b.classList.contains('is-blank') && !again.el.disabled)));
    let picked: (f: string) => void = () => {};
    const opts: string[] = s.options ?? flavorWords.map((w) => w.id);
    const bank = tileBank(shuffle(opts).map((k) => ({ key: k, label: W_(k).form })), () => [{ el: b, near: () => bodyOf(s.customer) }], (k) => { picked(k); return true; });
    for (;;) {
      const f = await run.promise<string>((res) => (picked = res)), right = f === s.flavor;
      again.lock(true);
      bank.lock(true);
      if (right) {
        b.classList.remove('is-blank');
        b.innerHTML = `${patternIcon()}<span class="pl-cl">${esc(sentence(f))}</span>`;
        saying(b, [key], s.customer);
        layout();
        pop(b);
        praise(b);
      } else shake(b);
      await serve(calm, `cone:${f}`, right);
      if (right) break;
      paint({ set: 'counter', actors: [KEEPER, calm] }, 'A customer waiting for the flavor they asked for');
      bank.restore();
      bank.lock(false);
      again.lock(false, true);
    }
    below.innerHTML = '';
    await leave(s.customer);
  }

  /** The learner is the customer: they see what they decided on, then ask for it. */
  async function orderSay(s: any) {
    const calm = decided(s.customer), frameWords = data.pattern!.form.split(/\s+/);
    await arrive(s.customer);
    await aside('your-turn');
    await run.part((r) => decide(r, s.customer, `cone:${s.flavor}`)).done;

    let b!: HTMLElement;
    const bubble = (html: string, cls = '') => { clearOverlay(); b = speech(s.customer, html, `is-you ${cls}`); };
    const again = rethink(s.customer, `cone:${s.flavor}`, () => b);
    const labels = [...frameWords, W_(s.flavor).form];
    /** An empty bubble again: the sentence's blanks and the arrow. */
    const blank = () => { bubble('', 'is-blank'); return blanks(b, labels, again.el); };
    /** The order, said (whichever flavour it names) and served. Is it the one they wanted? */
    const place = async (flavor: string) => {
      bubble(`${patternIcon()}<span class="pl-cl">${esc(sentence(flavor))}</span>`);
      pop(saying(b, ['pattern-' + flavor], s.customer));
      play('pattern-' + flavor, s.customer);
      const right = flavor === s.flavor;
      if (right) praise(b);
      // the customer acts the line's frame, and the keeper serves once the beat is over
      await run.until(Promise.all([acts({ who: s.customer, frame: data.pattern?.frame }), run.wait(700)]));
      await nod();
      await serve(calm, `cone:${flavor}`, right);
      if (!right) paint({ set: 'counter', actors: [KEEPER, calm] }, 'Your turn to order');
      return right;
    };

    if (s.mode === 'drag') {
      const items = [
        ...frameWords.map((t, i) => ({ key: `frame:${i}`, label: t })),
        { key: s.flavor, label: W_(s.flavor).form },
        ...(s.distractors ?? []).map((k: string) => ({ key: k, label: W_(k).form })),
      ];
      for (;;) {
        const up = blank();
        const said = await fillByTiles(b, up, items, (k, i) => (i < frameWords.length ? k === `frame:${i}` : W_(k)?.kind === 'flavor'));
        again.lock(true);
        if (await place(said[said.length - 1])) break;
        again.lock(false, true);
      }
    } else {
      // the letter board: the frame on the top row, the flavour in a free row below, then ring the bell
      let up = blank(), misses = 0;
      const forms = flavorWords.map((w) => w.form), done: number[] = [];
      await letterBoard({
        rows: [{ text: data.pattern!.form }, { free: Math.max(...forms.map((f) => bareLetters(f).length)) }],
        supply: supplyFor(forms, data.pattern!.form),
        onWord: (i) => { done.push(i); up.fill(i, frameWords[i]); },
        onSubmit: async (text, hint) => {
          const f = flavorWords.find((w) => bare(w.form) === text);
          again.lock(true);
          if (f) {
            if (await place(f.id)) return f.form;
          } else {
            // the shopkeeper didn't catch that
            paint({ set: 'counter', actors: [{ ...KEEPER, mood: 'puzzled' }, calm] });
            bubble(`${patternIcon()}<span class="pl-cl">${esc(data.pattern!.form)} ${esc(text.toLowerCase())}?</span>`, 'is-dim');
            if (!noises('hm')) bonk();
            await run.read(1500);
            paint({ set: 'counter', actors: [KEEPER, calm] }, 'Your turn to order');
          }
          // the board is still up: fix the flavour and ring again
          if (++misses >= 2) hint(W_(s.flavor).form);
          up = blank();
          done.forEach((i) => up.fill(i, frameWords[i]));
          again.lock(false, true);
          return null;
        },
      });
    }
    below.innerHTML = '';
    await leave(s.customer);
  }

  /* ------------------------------------------- sentences from parts */

  const form = (id: string) => W_(id).form;
  const tokensOf = (frame: Frame | null, t: Treat, parts: Part[]) => sentenceTokens(frame ? data.patterns[frame]! : null, t, parts, form);
  const written = (ts: Token[]) => ts.map((t) => `<span class="pl-cl">${esc(t.label)}${t.comma ? ',' : ''}</span>`).join(' ');
  /** Which frame tells how it went: got what they wanted (or nobody asked), or something else. */
  const outcome = (has: string, wanted?: string): Frame => (!wanted || wanted === has ? 'get-oneself' : 'end-up');
  /** What they had wanted, kept in view on one side of their head, their words on the other. */
  const wishSide = (who: string): Side => (anchors[who].x < W * 0.4 ? 'left' : 'right');
  const wish = (who: string, treat: string) => pop(thought(who, chosen(treat), 'is-wish', wishSide(who), 40));
  /** A bubble that leaves room for the wish. */
  const beside = (who: string, wanted?: string) => (wanted ? { side: (wishSide(who) === 'left' ? 'right' : 'left') as Side, gap: -26 } : {});
  const sayIt = (frame: Frame | null, t: Treat, parts: Part[], who?: string) => speak(clipsFor(frame, t, parts), who);

  /** Fill an empty bubble with a sentence, tile by tile or spelled on the board. */
  async function assemble(el: HTMLElement, frame: Frame | null, t: Treat, parts: Part[], mode: 'drag' | 'type', extra: string[], again?: HTMLElement) {
    const tokens = tokensOf(frame, t, parts);
    if (mode === 'type') {
      const text = sentenceText(tokens);
      await spell(el, text.split(/\s+/), text, again);
    } else {
      // a stray is a word, or "frame:end-up" for another frame's words
      const strays = extra.flatMap((k) => (k.startsWith('frame:') ? data.patterns[k.slice(6) as Frame]!.form.split(/\s+/) : [form(k)]));
      const items = [...tokens.map((k) => k.label), ...strays].map((label, i) => ({ key: `${i}:${label}`, label }));
      await fillByTiles(el, blanks(el, tokens.map((k) => k.label), again), items, (k, i) => k.slice(k.indexOf(':') + 1) === tokens[i].label);
    }
    el.classList.remove('is-blank');
    el.innerHTML = frameIcon(frame) + written(tokens);
    layout();
    pop(el);
    praise(el);
  }

  /** Two or three people, each with an empty bubble: every tile to the right one. */
  async function match(s: any) {
    const n = s.items.length, xs = n > 2 ? [165, 400, 635] : [250, 550], set: SetName = s.set ?? 'boardwalk';
    const states: ActorState[] = s.items.map((it: any, i: number) => ({ who: it.who, at: xs[i], look: 'center', holds: it.holds, pose: it.pose ?? (it.holds ? 'hold' : undefined), mood: it.mood, size: 1.25 }));
    paint({ set, actors: states }, 'Who says what?');
    clearOverlay();
    const bubbles: HTMLElement[] = s.items.map((it: any) => speech(it.who, '', 'is-blank'));
    // every blank is as wide as the longest answer: its size mustn't give it away
    const long = form((s.items as any[]).map((it) => it.say).sort((a, b) => form(b).length - form(a).length)[0]);
    bubbles.forEach((b) => blanks(b, [long]));
    const open = () => bubbles.filter((b) => b.classList.contains('is-blank'));
    // the one a tapped tile goes to pulses; tapping another bubble moves it there
    const aim = (b?: HTMLElement) => bubbles.forEach((x) => { x.classList.toggle('is-aim', x === b); x.querySelector('.pl-slot')?.classList.toggle('is-active', x === b); });
    bubbles.forEach((b) => run.on(b, 'click', () => { if (b.classList.contains('is-blank')) aim(b); }));
    aim(bubbles[0]);
    await run.promise<void>((res) => {
      tileBank(shuffle(s.items as any[]).map((it) => ({ key: it.say, label: form(it.say) })), () => open().map((b) => ({ el: b, near: () => bodyOf(s.items[bubbles.indexOf(b)].who) })), (key, on) => {
        const b = (on as HTMLElement | null) ?? bubbles.find((x) => x.classList.contains('is-aim'))!, it = s.items[bubbles.indexOf(b)];
        if (it.say !== key) { shake(b); return false; }
        b.classList.remove('is-blank', 'is-aim');
        b.innerHTML = bubbleText(W_(key));
        saying(b, [key], it.who);
        layout();
        pop(b);
        praise(b);
        play(key, it.who);
        if (it.mood !== 'sad' && !['nod', 'shake'].includes(it.pose)) quiet(run.until(cheer(it.who)));
        run.later(layout, 450); // measured again at full size, so neighbours stack clear of each other
        const left = open();
        aim(left[0]);
        if (!left.length) res();
        return true;
      });
    });
    await run.read(1700);
  }

  /** A customer with an ice cream says something about it, heard only: is it so? Yes or no, and then it's written, and put right. */
  async function judge(s: any) {
    const has = parseTreat(s.has)!, says = parseTreat(s.says)!, parts: Part[] = s.parts ?? [], frame = outcome(s.has, s.wanted), meh = frame === 'end-up';
    const me: ActorState = { who: s.customer, at: 0, look: 'right', pose: 'hold', holds: s.has, face: meh ? 'glum' : undefined };
    await intoAisle('Customers with their ice creams');
    paint({ set: 'aisle', actors: aisleScene(me) }, 'A customer talks about their ice cream. Is it so?');
    if (s.wanted) { wish(s.customer, s.wanted); await run.read(1200); }
    const b = speech(s.customer, '', 'is-blank', beside(s.customer, s.wanted));
    const say = async () => {
      pop(b);
      sayIt(frame, says, parts, s.customer);
      await art.act(s.customer, frame);
      paint({ set: 'aisle', actors: aisleScene(me) });
    };
    const again = seeButton('Hear it again', say);
    blankLine(b, again.el);
    quiet(run.until(say()));
    const truth = treatText(has) === treatText(says), answer = truth ? 'yes' : 'no';
    await run.promise<void>((res) => {
      const bank = tileBank(['yes', 'no'].map((k) => ({ key: k, label: form(k) })), () => [{ el: b, near: () => bodyOf(s.customer) }], (k) => {
        if (k !== answer) { shake(b); return false; }
        bank.lock(true);
        res();
        return true;
      });
    });
    again.stop();
    b.classList.remove('is-blank');
    // what they had said…
    b.innerHTML = frameIcon(frame) + written(tokensOf(frame, says, parts));
    saying(b, clipsFor(frame, says, parts), s.customer);
    layout();
    pop(b);
    praise(b);
    await run.read(truth ? 900 : 1700);
    // …and how it really is
    b.innerHTML = `<span class="pl-cl pl-cry">${esc(form(answer))}</span>${frameIcon(frame)}${written(tokensOf(frame, has, parts))}`;
    layout();
    pop(b);
    saying(b, [answer, ...clipsFor(frame, has, parts)], s.customer);
    speak([answer, ...clipsFor(frame, has, parts)], s.customer);
    paint({ set: 'aisle', actors: aisleScene({ ...me, face: meh ? 'accepting' : 'big-smile' }) });
    await run.until(Promise.all([meh ? null : cheer(s.customer), run.read(2200)]));
    await outOfAisle();
  }

  /** In the aisle: how it went, said by the customer (listen) or by the learner for them. */
  async function tellOutcome(customer: string, hasText: string, wanted: string | undefined, parts: Part[], mode: 'listen' | 'drag' | 'type', extra: string[]) {
    const has = parseTreat(hasText)!, frame = outcome(hasText, wanted), meh = frame === 'end-up';
    const me: ActorState = { who: customer, at: 0, look: meh ? 'down' : 'right', pose: 'hold', holds: hasText, mood: meh ? 'sad' : undefined };
    paint({ set: 'aisle', actors: aisleScene(me) }, 'A customer with an ice cream');
    if (wanted) { wish(customer, wanted); await run.read(mode === 'listen' ? 1900 : 900); }
    const b = speech(customer, '', mode === 'listen' ? '' : 'is-blank is-you', beside(customer, wanted));
    if (mode === 'listen') {
      b.innerHTML = frameIcon(frame) + written(tokensOf(frame, has, parts));
      layout();
      pop(b);
    } else await assemble(b, frame, has, parts, mode, extra);
    saying(b, clipsFor(frame, has, parts), customer);
    sayIt(frame, has, parts, customer);
    await run.until(art.act(customer, frame));
    paint({ set: 'aisle', actors: aisleScene({ ...me, look: 'right', mood: undefined, face: meh ? 'accepting' : 'big-smile' }) });
    if (!meh && mode !== 'listen') await run.until(cheer(customer));
    if (mode === 'listen') await nextButton();
    else await run.read(900);
  }
  async function tell(s: any) {
    await intoAisle('Customers with their ice creams');
    await tellOutcome(s.customer, s.has, s.wanted, s.parts ?? [], s.mode, s.distractors ?? []);
    await outOfAisle();
  }

  /** The whole visit: ask for it at the counter, get it (or something else), and say how it went. */
  async function chain(s: any) {
    const order = parseTreat(s.order)!, gets: string = s.gets ?? s.order, parts: Part[] = s.parts ?? [], right = gets === s.order;
    const calm = decided(s.customer), extra: string[] = s.distractors ?? [];
    await arrive(s.customer);
    await aside('your-turn');
    await run.part((r) => decide(r, s.customer, s.order)).done;
    const b = speech(s.customer, '', 'is-blank is-you');
    const again = rethink(s.customer, s.order, () => b);
    await assemble(b, 'go-ahead', order, parts, s.mode, extra, again.el);
    again.stop();
    saying(b, clipsFor('go-ahead', order, parts), s.customer);
    sayIt('go-ahead', order, parts, s.customer);
    await run.until(art.act(s.customer, 'go-ahead'));
    await nod();
    await serve(calm, gets, right);
    clearOverlay();
    below.innerHTML = '';
    // off to the right, past the counter, and we go along
    const me = { ...floor.who.get(s.customer)!, mood: right ? 'joy' : 'sad' };
    const there = [AISLE_KEEPER];
    anchors = (await run.until(art.follow(s.customer, there, SOLO_AT))).anchors;
    note('aisle', [...there, { ...me, at: SOLO_AT }]);
    const other: Frame = right ? 'end-up' : 'get-oneself';
    await tellOutcome(s.customer, gets, right ? undefined : s.order, parts, s.mode, [...extra, ...(data.patterns[other] ? [`frame:${other}`] : [])]);
    below.innerHTML = '';
    clearOverlay();
    await parting(walk('aisle', there, [going(floor.who.get(s.customer)!)]));
  }

  /** An ice cream described without a verb frame, by whoever is holding it: "chocolate with sprinkles". */
  async function build(s: any) {
    const t = parseTreat(s.pic)!, parts: Part[] = s.parts ?? [];
    show(s, s.pic, 'An ice cream. What is it?');
    const b = speech(s.who, '', 'is-blank');
    await assemble(b, null, t, parts, s.mode, s.distractors ?? []);
    saying(b, clipsFor(null, t, parts), s.who);
    sayIt(null, t, parts, s.who);
    await run.until(Promise.all([cheer(s.who, 'smile'), run.read(1600)]));
  }

  /* ------------------------------------------------------- mini-game */

  /**
   * A shift of eight customers, all in line from the start: hear the order, scoop it, ring the
   * bell. Then the shop can close, or another eight come in.
   * The order is only spoken. A blank can't be guessed here as it can in the other listening
   * steps, so an order that isn't recorded yet is shown as a small picture (never words),
   * which hides again after a moment. With recordings that goes away by itself.
   */
  async function shopkeeping() {
    const flavors = flavorWords.map((w) => w.id);
    let people = shuffle(CAST_IDS.filter((c) => c !== KEEPER_ID) as string[]);
    let served = 0, streak = 0, last = '', vessel = Math.random() < 0.5, shift = 0;
    const score = document.createElement('div');
    score.className = 'pl-score';
    const tally = () => { score.innerHTML = `${treatIcon({ vessel: 'cone', flavors: ['strawberry'], sprinkles: false }, 30)}<b>${served}</b>${streak > 2 ? `<span class="pl-streak">×${streak}</span>` : ''}`; };
    tally();

    // what each customer of a shift says beyond the flavour: one thing each, then two, then all of it.
    // Cups, cones and sprinkles from the first customers on: five of each in the first eight.
    const FIRST: Part[][] = [['topping'], ['vessel'], ['count'], ['vessel', 'topping'], ['count', 'vessel'], ['count', 'topping'], ['count', 'vessel', 'topping'], ['count', 'vessel', 'topping']];
    const LATER: Part[][] = [...FIRST.slice(3), ...FIRST.slice(5)];
    type Order = { t: Treat; parts: Part[] };
    const makeOrder = (parts: Part[]): Order => {
      const flavor = shuffle(flavors.filter((f) => f !== last))[0];
      last = flavor;
      if (parts.includes('vessel')) vessel = !vessel; // cups and cones take turns
      return { t: { vessel: parts.includes('vessel') && vessel ? 'cup' : 'cone', flavors: Array(parts.includes('count') ? 1 + Math.floor(Math.random() * 3) : 1).fill(flavor), sprinkles: parts.includes('topping') }, parts };
    };
    /**
     * How what was made differs from the order. What an order leaves unsaid still means something: one
     * scoop, and no sprinkles. Only a cup or a cone nobody mentioned is the shopkeeper's to choose.
     */
    const misses = (made: Treat, o: Order): (Part | 'flavor')[] => [
      ...(made.flavors[0] !== o.t.flavors[0] ? ['flavor' as const] : []),
      ...(made.flavors.length !== o.t.flavors.length ? ['count' as const] : []),
      ...(o.parts.includes('vessel') && made.vessel !== o.t.vessel ? ['vessel' as const] : []),
      ...(made.sprinkles !== o.t.sprinkles ? ['topping' as const] : []),
    ];

    async function customer(who: string, order: Order, first: boolean) {
      const calm = decided(who);
      below.innerHTML = '';
      await arrive(who);
      if (first) await aside('hello-all'); // to the whole line
      paint({ set: 'counter', actors: [KEEPER, calm] }, 'A customer orders. Scoop what they ask for.');
      overlay.append(score);
      const b = speech(who, '', 'is-blank');
      const say = async (r: Run) => {
        const heard = sayIt('go-ahead', order.t, order.parts, who);
        quiet(run.until(art.act(who, 'go-ahead')));
        if (heard) return;
        // no recording yet: the picture, for a moment
        b.innerHTML = chosen(treatText(order.t));
        layout();
        pop(b);
        r.end(() => blankLine(b, again.el));
        await r.read(1700 + order.parts.length * 700);
      };
      const again = seeButton('Hear it again', say);
      blankLine(b, again.el);

      // the scooping station
      const made: Treat = { vessel: 'cone', flavors: [], sprinkles: false };
      const desk = document.createElement('div');
      desk.className = 'pl-desk';
      const btn = (cls: string, html: string, label: string, fn: () => void) => {
        const e = document.createElement('button');
        e.className = `pl-scoop ${cls}`;
        e.innerHTML = html;
        e.setAttribute('aria-label', label);
        e.addEventListener('click', (ev) => { letGo(ev); fn(); });
        return e;
      };
      const group = (...els: HTMLElement[]) => { const g = document.createElement('div'); g.className = 'pl-desk-group'; g.append(...els); desk.append(g); };
      const pic = (t: Partial<Treat>) => treatIcon({ vessel: 'cone', flavors: [], sprinkles: false, ...t }, 44);
      const cones = (['cone', 'cup'] as const).map((v) => btn(`is-${v}`, pic({ vessel: v }), form(`in-${v}`), () => { made.vessel = v; update(); }));
      const top = btn('is-top', '<span class="pl-sprinkles"></span>'.repeat(5), form('with-sprinkles'), () => { made.sprinkles = !made.sprinkles; update(); });
      group(...cones);
      // the same flavour again is one more scoop, up to three; another flavour replaces what's there
      group(...flavors.map((f) => btn('is-flavor', pic({ flavors: [f] }), form(f), () => { if (!made.flavors.length) noises('grunt'); made.flavors = made.flavors[0] === f ? [...made.flavors, f].slice(0, 3) : [f]; update(); })));
      const bell = document.createElement('button');
      bell.className = 'pl-bell';
      bell.innerHTML = icon('bell');
      bell.setAttribute('aria-label', 'Serve it');
      // start over: an empty cone again, as at the beginning
      const over = btn('is-over', icon('replay'), 'Start over', () => { made.vessel = 'cone'; made.flavors = []; made.sprinkles = false; update(); });
      over.disabled = true;
      group(top, over, bell);
      const update = () => {
        click();
        cones.forEach((c, i) => c.classList.toggle('is-on', made.vessel === (i ? 'cup' : 'cone')));
        top.classList.toggle('is-on', made.sprinkles);
        bell.disabled = !made.flavors.length;
        over.disabled = made.vessel === 'cone' && !made.flavors.length && !made.sprinkles;
        paint({ set: 'counter', actors: [{ ...KEEPER, pose: 'offer', holds: treatText(made) }, calm] });
      };
      cones[0].classList.add('is-on');
      bell.disabled = true;
      below.append(desk);
      const order1 = run.part(say);
      quiet(order1.done.then(() => nod(() => b.isConnected && !desk.inert && !made.flavors.length)));
      await run.promise<void>((res) => bell.addEventListener('click', () => { if (made.flavors.length) res(); }));
      tone([1320, 1980], 0.09, 'sine', 0.05);
      order1.stop();
      again.lock(true);
      desk.inert = true;

      // what they got, in their own words
      const wrong = misses(made, order), right = !wrong.length, got = treatText(made), frame: Frame = right ? 'get-oneself' : 'end-up';
      // (what went wrong is always said, even if the order hadn't mentioned it: two scoops, sprinkles)
      const parts = (['count', 'vessel', 'topping'] as Part[]).filter((p) => order.parts.includes(p) || wrong.includes(p)), cry = right ? 'uu' : 'iip';
      if (right) { served++; streak++; } else streak = 0;
      b.remove();
      await serve(calm, got, right);
      tally();
      if (right) pop(score);
      const r = speech(who, `<span class="pl-cl pl-cry">${esc(form(cry))}</span>${frameIcon(frame)}${written(tokensOf(frame, made, parts))}`);
      pop(r);
      if (right) praise(r);
      saying(r, [cry, ...clipsFor(frame, made, parts)], who);
      speak([cry, ...clipsFor(frame, made, parts)], who);
      await run.until(Promise.all([art.act(who, frame), run.read(2400)]));
      paint({ set: 'counter', actors: [KEEPER, { ...calm, pose: 'hold', holds: got, face: right ? 'big-smile' : 'accepting' }] });
    }

    for (;;) {
      const orders = (shift++ ? shuffle(LATER) : FIRST).map(makeOrder);
      ownLine = people.slice(0, SHIFT);
      const crew = [...ownLine];
      for (let i = 0; i < crew.length; i++) {
        ownLine = crew.slice(i + 1);
        await customer(crew[i], orders[i], !i);
      }
      // that was everyone: they've gone, and the shop can close or go on
      clearOverlay();
      below.innerHTML = '';
      await walk('counter', [KEEPER], customers(floor.who.values()).map(going));
      paint({ set: 'counter', actors: [{ ...KEEPER, face: 'big-smile' }] }, 'Everyone has been served');
      overlay.append(score);
      const row = document.createElement('div');
      row.className = 'pl-finish';
      row.innerHTML = `<button class="pl-close" aria-label="Close up shop">${icon('thumbs-up')}</button><button class="pl-again" aria-label="Serve another line">${icon('replay')}</button>`;
      below.append(row);
      tone([523, 659, 784, 1046], 0.1);
      // alone in the shop: a laugh, then a tune to himself
      run.later(() => { if (row.isConnected) noises('laugh', () => { if (row.isConnected) run.later(() => row.isConnected && noises('hum'), 700); }); }, 600);
      const more = await run.promise<boolean>((res) => {
        row.querySelector('.pl-close')!.addEventListener('click', () => res(false));
        row.querySelector('.pl-again')!.addEventListener('click', () => res(true));
      });
      noise.pause();
      below.innerHTML = '';
      if (!more) { await aside('bye-all'); return; }
      // the two who sat this one out come first next time
      people = [...people.slice(SHIFT), ...shuffle(people.slice(0, SHIFT))];
    }
  }

  async function finish() {
    // ticked off only if they played at least half of it (section markers don't count); if not, no thumbs-up
    const drills = data.steps.filter((s) => s.type !== 'phase').length;
    const done = played.size * 2 >= drills;
    if (done) {
      try {
        const all = new Set(JSON.parse(localStorage.getItem('pl-done') || '[]'));
        all.add(data.id);
        localStorage.setItem('pl-done', JSON.stringify([...all]));
      } catch {}
    }
    const nav = document.createElement('div');
    nav.className = 'pl-finish';
    nav.innerHTML =
      `<a class="pl-all" href="${esc(data.base)}lessons/" aria-label="All lessons">${icon('sections')}</a>` +
      `<button class="pl-again" aria-label="${done ? 'Again' : 'Again: most of this lesson was skipped, so it is not ticked off yet'}">${icon('replay')}</button>` +
      (data.next ? `<a class="pl-next-lesson" href="${esc(data.next.href)}" aria-label="Next: ${esc(data.next.title)}">${icon('next')}</a>` : '');
    below.append(nav);
    nav.querySelector('.pl-again')!.addEventListener('click', () => { played.clear(); goTo(0); });
    // whoever was in the lesson, smiling
    const cast = [...new Set(data.steps.flatMap((s) => [s.customer, s.who, ...(s.cast ?? []), ...(s.items ?? []).map((i: any) => i.who), ...(s.moment ? data.moments[s.moment].actors.map((a) => a.who) : [])]))]
      .filter((c): c is string => !!c && c !== KEEPER_ID).slice(0, 4);
    if (!cast.length) cast.push(...shuffle(CAST_IDS.filter((c) => c !== KEEPER_ID)).slice(0, 4));
    paint({ set: 'boardwalk', actors: cast.map((who, i): ActorState => ({ who, at: W / 2 + (i - (cast.length - 1) / 2) * 175, look: 'center', face: 'big-smile' })) }, 'The end of the lesson');
    if (done) {
      const p = document.createElement('div');
      p.className = 'pl-phase is-done';
      p.innerHTML = `<span class="pl-phase-icon" role="img" aria-label="Lesson done">${icon('thumbs-up')}</span>`;
      overlay.append(p);
      pop(p);
      tone([523, 659, 784, 1046], 0.1);
      await run.until(art.cheerAll(cast));
    }
    await run.promise(() => {}); // until they go back in
  }

  const RUN: Record<string, (s: any) => Promise<void>> = {
    phase: async () => {}, // a marker, not a slide
    present, bubble: bubbleDrill, 'flavor-meet': flavorMeet, 'flavor-name': flavorName, 'word-meet': wordMeet, 'word-name': wordName,
    'order-listen': orderListen, 'order-say': orderSay, match, judge, tell, chain, build, serve: shopkeeping,
  };
  /** How the page is laid out for a step (.pl-lesson[data-mode]): only a picture, word tiles, the spelling board, or the scooping station. */
  const modeOf = (s: any) =>
    s?.type === 'serve' ? 'desk' : s?.mode === 'drag' || s?.mode === 'type' ? s.mode : ['order-listen', 'match', 'judge'].includes(s?.type) ? 'drag' : 'look';

  /* -------------------------------------------- playing and skipping */

  const total = data.steps.length;
  // ?step=N starts at step N (0-based): for checking a step without playing up to it
  let at = Math.min(total - 1, Math.max(0, Number(new URLSearchParams(location.search).get('step')) || 0));
  let next = at + 1;
  /** Skip or Back was used: the next scene is simply there, nobody walks up to it. */
  let jumped = false;
  /** Steps (section markers aside) played to their end. */
  const played = new Set<number>();

  /** Leave the step that's running, whatever it's in the middle of, for step `to` (`total`: the end). */
  function goTo(to: number) {
    next = Math.max(0, Math.min(total, to));
    run.stop();
    noise.pause();
    jumped = true;
    art.settle(); // a walk left unfinished would otherwise take its walker off in the next step
    player.pause();
  }

  // the top bar: back, skip, and the list of sections (each phase marker starts one), as pictures only
  // After a tile has been dragged by finger, the browser can swallow the click of the next tap (seen in
  // Chromium). So a finger that goes down and up on one button presses it, click or no click.
  let held: Element | null = null, late = 0, made: Element | null = null;
  const buttonAt = (e: Event) => (e.target as Element).closest?.('button, a, .is-say') ?? null;
  root.addEventListener('pointerdown', (e) => { held = e.pointerType === 'mouse' || e.defaultPrevented ? null : buttonAt(e); made = null; });
  root.addEventListener('pointerup', (e) => {
    const b = held as HTMLElement | null;
    held = null;
    if (!b || buttonAt(e) !== b) return;
    clearTimeout(late);
    late = window.setTimeout(() => { if (!b.isConnected) return; b.click(); made = b; }, 120);
  });
  root.addEventListener('click', (e) => {
    if (!e.isTrusted) return;
    clearTimeout(late);
    if (made && buttonAt(e) === made) { e.preventDefault(); e.stopPropagation(); } // it did come, only later
    made = null;
  }, true);

  const backBtn = $<HTMLButtonElement>('.pl-back'), skipBtn = $<HTMLButtonElement>('.pl-skip');
  const menuBtn = $<HTMLButtonElement>('.pl-menu-btn'), menu = $('.pl-menu');
  const starts = data.steps.flatMap((s, i) => (s.type === 'phase' ? [i] : []));
  /** The step before, markers aside (-1: none). */
  const before = (i: number) => { do i--; while (i >= 0 && data.steps[i].type === 'phase'); return i; };
  const nextSection = () => starts.find((i) => i > at) ?? total;
  const openMenu = (on: boolean) => { menu.hidden = !on; menuBtn.setAttribute('aria-expanded', String(on)); };
  menu.innerHTML =
    `<button data-to="next" aria-label="Skip this section">${icon('skip')}</button><hr>` +
    starts.map((i) => `<button data-to="${i}" aria-label="${esc(data.steps[i].label)}">${icon(data.steps[i].icon)}</button>`).join('') +
    `<button data-to="${total}" aria-label="The end">${icon('thumbs-up')}</button>` +
    (data.next ? `<hr><a href="${esc(data.next.href)}" aria-label="Next: ${esc(data.next.title)}">${icon('next')}</a>` : '');
  backBtn.addEventListener('click', (e) => { letGo(e); goTo(before(at)); });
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
    ownLine = null;
    clearOverlay();
    root.dataset.step = at < total ? String(at) : 'finish';
    root.dataset.mode = modeOf(data.steps[at]);
    const pc = Math.round((at / total) * 100);
    $('.pl-bar-fill').style.width = `${pc}%`;
    $('.pl-bar').setAttribute('aria-valuenow', String(pc));
    backBtn.disabled = before(at) < 0;
    skipBtn.disabled = at === total;
    menu.querySelector<HTMLButtonElement>('[data-to="next"]')!.disabled = at === total;
    const here = String(at === total ? total : starts.filter((i) => i <= at).pop());
    menu.querySelectorAll<HTMLElement>('[data-to]').forEach((b) => (b.dataset.to === here ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
  }

  /** One tap to begin, over the first picture, when the browser would keep the voices silent without it. */
  async function begin() {
    if (!(await run.until(silenced()))) return;
    // the place it starts in, with nobody there yet
    const first = data.steps.slice(at).find((s) => s.type !== 'phase');
    art.show({ set: data.moments[first?.moment]?.set ?? 'boardwalk', actors: [] }, 'Tap the arrow to start');
    await run.promise<void>((res) => {
      const b = document.createElement('button');
      b.className = 'pl-start';
      b.innerHTML = icon('next');
      b.setAttribute('aria-label', 'Start');
      b.addEventListener('click', () => { b.remove(); res(); }, { once: true });
      overlay.append(b);
      grabFocus(b);
    });
  }
  let begun = false;

  (async () => {
    for (;;) {
      run = new Run();
      next = at + 1;
      reset();
      try {
        if (!begun) { begun = true; await begin(); }
        const s = data.steps[at];
        await (s ? RUN[s.type](s) : finish());
        if (s.type !== 'phase') { played.add(at); jumped = false; }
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
