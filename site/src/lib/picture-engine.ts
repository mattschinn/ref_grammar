// Client runtime for picture lessons: a step machine over one stage (the
// canvas stage in stage/stage.ts, pencil + watercolour, plus an HTML overlay
// for bubbles). No English on screen: what to do is read from the picture.
// Labels for screen readers (aria-label) stay in English.
//
// Two ways to answer:
// - Word tiles (drag): drag a tile to where it belongs, or tap it.
// - The typewriter (type): lesson-parts/typewriter.ts. The next key blinks, a wrong letter
//   doesn't go in, a missed mark does but is noted. The scene draws back while it is up,
//   so that nobody in it is hidden (fit()).
// Either way the empty bubble shows one blank per word (.pl-slots), so a whole
// sentence looks like one before it is there. Where two orders of a sentence are right
// ("in a cup with sprinkles"), both ways take both (lesson-parts/sentence-match.ts).
//
// Bubbles: fill() writes every one. Each word is a button that opens its dictionary entry in
// a pane at the side (lesson-parts/dictionary-pane.ts), and the small speaker, or a click on
// the bubble's paper, plays the recording again. Neither ever answers an exercise.
//
// Mouths follow the recordings (lipsync.ts): one follower for each audio player.
//
// ?log=1 (used by scripts/play-lessons.mjs): window.plStage is the stage, plAsk the answer the
// step is waiting for, plSpeaker() where the one who speaks is on the page.
//
//
// Drops are forgiving (draggable): anywhere on the picture counts, and the
// nearest open target wins, a speaker counting as much as their bubble.
//
// The start: the first picture is the cover, alive, with nobody moving on or off. A click
// anywhere starts it (and lets the sound through); begin().
//
// Scenes: when the next step is somewhere else (sceneOf()), the picture goes white and the
// next one comes up out of the white. It starts to go while the last walkers are still
// moving (parting()), so nothing is seen to stop. Bubbles and voices wait for seen().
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
// A lesson with `patterns:` (lessons 3-7) builds its sentences from parts: a frame,
// a flavour, and whichever of the count, the cup or cone and the sprinkles a step
// asks for (lesson-sentences.ts). Its steps: match, judge, tell, chain, build and serve; how a sentence starts: start-meet and start-name; and scene, a moment the learner speaks in.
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
import { ingredientPicture } from './stage/treat-art';
import { iconHTML, type IconName } from './lesson-icons';
import { createStage, W, H, type ActorState, type Anchors, type Mover, type SceneSpec } from './stage/stage';
import { GEOM, SET_W, type SetName } from './stage/sets';
import { CAST_IDS, CHILD_IDS, KEEPER_ID, KID_IDS } from './stage/cast';
import { parseTreat, treatText, type Treat } from './stage/treat';
import { START_CLIP, lead, startFrame, startWithEnd, startWords, type Pattern, type Part, type Start } from './lesson-sentences';
import { acceptedOrders, clipsToPlay, endedUpWith, fitsSomeOrder, ordersSoFar, texts, whatWentWrong, type Order } from './lesson-parts/sentence-match';
import { createTypewriter, typewriterSounds } from './lesson-parts/typewriter';
import { bubbleContent, createDictionaryPane } from './lesson-parts/dictionary-pane';
import { createLipsync, preloadCues } from './lipsync';
import type { Frame, Subject } from './frame-faces';

type Word = { id: string; kind: 'word' | 'flavor' | 'count' | 'phrase'; form: string; gloss: string; frame?: Frame };
/** Something that happens before a line is said: an ice cream served, someone lost in thought, a mind made up, a walk to another place, an ice cream handed on, two changed. */
type Beat =
  | { do: 'serve'; who: string; holds: string; wrong?: boolean }
  | { do: 'ponder' | 'decide'; who: string }
  | { do: 'go'; who: string; to: number; look: ActorState['look'] }
  | { do: 'hand'; who: string; to: string; wrong?: boolean }
  | { do: 'swap'; who: string; with: string; by?: string };
/** frame is resolved at build time (the line's override, else its word's); subject is who the frame is about. */
/** text, clips: a sentence put together, or a question (picture-lessons.ts); say is then only its ids. wants: the ice cream in the speaker's thoughts. */
type Line = { who: string; say: string | string[]; wants?: string; text?: string; clips?: string[]; clip?: string; frame: Frame | null; subject: Subject; before?: Beat[] } & Partial<ActorState>;
type Side = 'left' | 'right';
/** at: left out in the shop, it's the next place in line. thinks: letting the others go first: they wait with a smile, whatever they were wondering about. */
type MActor = Omit<ActorState, 'at'> & { at?: number; enter?: Side; exit?: Side; thinks?: boolean };
type Moment = { set: SetName; actors: MActor[]; lines: Line[] };
interface Data {
  id: string;
  words: Record<string, Word>;
  patterns: Partial<Record<Frame, Pattern>>;
  moments: Record<string, Moment>;
  steps: any[];
  cover: SceneSpec;
  /** a word's gloss and dictionary entry, by its bare spelling */
  lookup: Record<string, { gloss?: string; lemma?: string }>;
  /** the shopkeeper's asides, written */
  asides: Record<string, string>;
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
/** Whole letters: a mark without a precomposed form stays with its letter. */
const split = (s: string) => s.normalize('NFC').match(/\P{M}\p{M}*/gu) ?? [];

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
  const log = new URLSearchParams(location.search).get('log') === '1' ? (window as any) : null;
  if (log) log.plStage = art; // for poking at the stage from the console
  /** For scripts/play-lessons.mjs (?log=1): the tile the step waits for and one that is wrong, or the order to scoop. */
  const ask = (a: { tile?: string; wrong?: string; order?: Treat } | null) => { if (log) log.plAsk = a; };
  const icon = (name: IconName) => iconHTML(name, data.base);

  /* ----------------------------------------------------------- sound */
  let muted = localStorage.getItem('pl-mute') === '1';
  const syncMute = () => {
    muteBtn.innerHTML = icon(muted ? 'sound-off' : 'sound-on');
    muteBtn.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on');
  };
  syncMute();
  muteBtn.addEventListener('click', (e) => {
    letGo(e);
    muted = !muted;
    localStorage.setItem('pl-mute', muted ? '1' : '0');
    if (muted) hush();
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
  /** Another child's recording, for a single word a child has none of their own for (*O!*): better than silence. */
  const lent = (key: string, who: string) => ((CHILD_IDS as string[]).includes(who) ? CHILD_IDS.map((c) => data.audio[`${key}.${c}`]).find(Boolean) : undefined);
  /** A character's line: their own voice, else the plain recording. No speaker: the plain one, else any character's. */
  const audioFor = (key: string, who?: string): string | undefined =>
    who
      ? data.audio[`${key}.${who}`] ?? data.audio[key]
      : data.audio[key] ?? CAST_IDS.map((c) => data.audio[`${key}.${c}`]).find(Boolean);
  /** The one player for every recording (leaving a step stops it). One, since a phone only lets a player sound that a tap has started once. */
  const player = new Audio();
  /** Whoever speaks moves their mouth. One follower for each player, since they can sound at once. */
  const follower = () => createLipsync({ onMouth: (who, m) => art.mouth(who, m) });
  const lips = follower(), lips2 = follower(), lips3 = follower();
  const SILENCE = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
  const play = (key: string, who?: string) => speak([key], who);
  /** Clips one after another, as one sentence. False when one is missing or the sound is off: nothing plays then. */
  function speak(keys: string[], who?: string) {
    return speakUrls(urlsFor(keys, who), who);
  }
  const urlsFor = (keys: string[], who?: string) => keys.map((k) => audioFor(k, who) ?? (who && keys.length === 1 ? lent(k, who) : undefined));
  /** Two people saying the same thing at once: the second has a player of their own. */
  const second = new Audio();
  function duet(key: string, a: string, b: string) {
    speak([key], a);
    const url = urlsFor([key], b)[0];
    if (!url || muted) return;
    second.src = url;
    lips2.start(second, url, b);
    run.end(() => second.pause());
    run.later(() => second.play().catch(() => {}), 70);
  }
  /** who: whose mouth moves, if anyone's. */
  function speakUrls(urls: (string | undefined)[], who?: string) {
    if (muted || !urls.length || urls.some((u) => !u)) return false;
    let i = 0;
    const one = () => { const url = urls[i++]!; player.src = url; lips.start(player, url, who); player.play().catch(() => {}); };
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
  /** Everything quiet, mouths too: the step is left, or the sound turned off. */
  function hush() {
    for (const p of [player, second, noise]) p.pause();
    for (const l of [lips, lips2, lips3]) l.stop();
  }
  type Noise = 'mm-hm' | 'chuckle' | 'laugh' | 'grunt' | 'hum' | 'oh-dear';
  const VOLUME: Record<Noise, number> = { 'mm-hm': 0.8, chuckle: 0.6, laugh: 0.7, grunt: 0.5, hum: 0.4, 'oh-dear': 0.8 };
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
    lips3.start(noise, url, KEEPER_ID);
    noise.play().catch(() => {});
    return true;
  }
  /** What the shopkeeper says in passing. Only once it is recorded: it isn't part of any exercise. */
  async function aside(kind: 'hello-all' | 'your-turn' | 'bye-all') {
    const url = nextOf(kind);
    if (!url || !anchors[KEEPER_ID] || !data.asides[kind]) return;
    const b = fill(speech(KEEPER_ID, ''), { text: data.asides[kind], play: () => speakUrls([url], KEEPER_ID) });
    pop(b);
    speakUrls([url], KEEPER_ID);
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
    for (const p of [player, second, noise]) if (p.paused) {
      p.onended = null;
      p.src = SILENCE;
      p.play().catch(() => {});
    }
  };
  for (const type of ['click', 'keydown']) document.addEventListener(type, unlock, { once: true, capture: true });

  /** What a bubble says when its paper is clicked. */
  const lines = new WeakMap<HTMLElement, () => void>();
  function clickable(b: HTMLElement, say: (() => void) | null) {
    b.classList.toggle('is-say', !!say);
    if (say) lines.set(b, say); else lines.delete(b);
  }
  /** The dictionary at the side, over the page and outside the lesson. It keeps clear of the speaker. */
  const dict = createDictionaryPane({ base: data.base, speaker: () => clear(), play: (url) => { speakUrls([url]); } });
  interface Said {
    text: string;
    /** a word before the sentence: a cry, or yes or no */
    cry?: string;
    /** a picture before the words (HTML) */
    lead?: string;
    /** its recordings, in `who`'s voice; or play, for anything else. Without either there is no speaker icon */
    keys?: string[];
    who?: string;
    play?: () => void;
  }
  /** Write a bubble: the picture, the words (each opens its dictionary entry), and the speaker, when all of it is recorded. */
  function fill(b: HTMLElement, s: Said) {
    const say = s.play ?? (s.keys?.length && urlsFor(s.keys, s.who).every(Boolean) ? () => { speak(s.keys!, s.who); } : null);
    const again = say && (() => { pop(b); say(); });
    const part = (text: string, lead?: string, play?: (() => void) | null) => bubbleContent({
      base: data.base, text, lead, play,
      word: (w) => data.lookup[w.normalize('NFC').toLowerCase()],
      open: (ref, o) => { void dict.openEntry(ref, o); },
    });
    b.replaceChildren();
    if (s.cry) { b.append(part(s.cry, undefined, s.text ? null : again)); b.lastElementChild?.classList.add('pl-cry'); }
    if (s.text) b.append(part(s.text, s.lead, again));
    clickable(b, again);
    layout();
    return b;
  }
  /** Where the one who speaks is on the page, with what they say, and the typewriter: the dictionary stays off them. */
  function clear() {
    const b = [...overlay.querySelectorAll<HTMLElement>('.pl-bubble:not(.is-dim, .is-away)')].pop(), rs = [b, tw?.el].flatMap((x) => (x ? [x.getBoundingClientRect()] : []));
    if (b?.dataset.who && anchors[b.dataset.who]) rs.push(bodyOf(b.dataset.who));
    if (!rs.length) return null;
    const l = Math.min(...rs.map((r) => r.left)), t = Math.min(...rs.map((r) => r.top));
    return new DOMRect(l, t, Math.max(...rs.map((r) => r.right)) - l, Math.max(...rs.map((r) => r.bottom)) - t);
  }
  if (log) log.plSpeaker = () => { const b = [...overlay.querySelectorAll<HTMLElement>('.pl-bubble')].pop(); return b?.dataset.who && anchors[b.dataset.who] ? bodyOf(b.dataset.who).toJSON() : null; };
  const bubbleAt = (e: Event) => {
    const t = e.target as HTMLElement;
    return t.closest('button') ? null : t.closest<HTMLElement>('.is-say'); // a button in a bubble is its own
  };
  root.addEventListener('click', (e) => { const b = bubbleAt(e); if (b) lines.get(b)?.(); });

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
    if (s.moment) {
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
    // a moment that says where everybody stands (a family in the shop) has no line behind it
    const m = data.steps[at]?.moment && data.moments[data.steps[at].moment];
    if (m && m.actors.every((a: MActor) => a.who === KEEPER_ID || a.at !== undefined)) return actors;
    const line: string[] = [], here = actors.map((a) => a.who), gap = lineGap();
    const add = (who: string) => { if (!here.includes(who) && !line.includes(who)) line.push(who); };
    (ownLine ?? data.steps.slice(at + 1, sectionEnd(at)).flatMap(counterPeople)).forEach(add);
    const rear = Math.min(CUSTOMER_AT + gap, ...actors.filter((a) => a.who !== KEEPER_ID).map((a) => a.at));
    // a long line trails off the left edge; nobody out of sight is drawn
    return [...actors, ...line.map((who, i): ActorState => ({ who, at: rear - gap * (i + 1), look: 'right' })).filter((a) => a.at > OFF.left)];
  }
  function paint(spec: SceneSpec, title = '') {
    lift();
    const actors = crowd(spec.set, spec.actors ?? []);
    const r = art.show({ ...spec, actors }, title);
    note(spec.set, actors);
    anchors = r.anchors;
    uncover();
  }

  /* ------------------------------------------------ from scene to scene */
  // a layer of white over the picture and its bubbles
  const veil = document.createElement('div');
  veil.className = 'pl-veil';
  stage.append(veil);
  let white = false, rising: Promise<void> = Promise.resolve();
  /** The picture goes white. Whatever is shown next (paint, walk) comes up out of it by itself. */
  async function whiteOut(ms = 300) {
    if (REDUCE) return;
    white = true;
    veil.style.transitionDuration = `${ms}ms`;
    veil.classList.add('is-on');
    await run.read(ms + 40);
  }
  /** Out of the white, once the new picture has been drawn. */
  function lift() {
    if (!white) return;
    white = false;
    rising = new Promise<void>((res) => requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!white) { veil.style.transitionDuration = '260ms'; veil.classList.remove('is-on'); }
      setTimeout(res, 190);
    })));
  }
  /** Settles when the scene can be seen: bubbles and voices wait for this. */
  const seen = () => run.until(rising);

  /** (A new step type needs its case here.) Where a step is, and with whom, as a key: two steps with the same key are one scene. At the counter and in the aisle people walk in and out, so it is one scene whoever is there. */
  function sceneOf(i: number): { set: SetName; key: string } {
    const s = data.steps[i], as = (set: SetName, ...with_: unknown[]) => ({ set, key: [set, ...(['counter', 'aisle'].includes(set) ? [] : with_)].join(' ') });
    if (!s) return as('boardwalk', 'end');
    switch (s.type) {
      case 'phase': return sceneOf(i + 1);
      case 'present': case 'bubble': case 'scene': { const m = data.moments[s.moment]; return as(m.set, ...m.actors.map((a) => a.who)); }
      case 'flavor-meet': case 'flavor-name': return as('plain', s.flavor, ...s.cast);
      case 'word-meet': case 'word-name': case 'build': return as('plain', s.pic, s.who);
      case 'start-meet': case 'start-name': return as(startFrame(s.start) ? 'boardwalk' : 'plain', JSON.stringify([s.start, s.who, s.pics ?? s.pic]));
      case 'match': return as(s.set ?? 'boardwalk', JSON.stringify(s.items));
      case 'tell': case 'judge': return as('aisle');
      default: return as('counter');
    }
  }
  /** The scene that is up. */
  let scene = 'cover';
  const moves = (to: number) => sceneOf(to).key !== scene || (floor.set !== '' && floor.set !== sceneOf(to).set);
  /** Have the sets of the coming steps painted before they are needed. */
  const treatFlavor = (t: string) => parseTreat(t)?.flavors[0] ?? (t === 'sprinkles' ? 'vanilla' : undefined);
  function paintAhead() {
    const all = new Map<string, { set: SetName; flavor?: string }>();
    for (let i = at; i <= total && all.size < 4; i++) {
      const { set } = sceneOf(i), s = data.steps[i], flavor = set === 'plain' ? s.flavor ?? (s.pic ?? s.pics ? treatFlavor(s.pic ?? s.pics[0]) : undefined) : undefined;
      all.set(`${set} ${flavor}`, { set, flavor });
    }
    art.preload([...all.values()]);
  }

  /** The cover picture lies over the canvas until the first picture is on it. */
  let cover = host.querySelector<HTMLElement>('.pl-cover');
  function uncover() {
    const c = cover;
    if (!c) return;
    cover = null;
    void art.ready().then(() => requestAnimationFrame(() => requestAnimationFrame(() => { c.classList.add('is-gone'); setTimeout(() => c.remove(), 300); })));
  }
  /** Pleased: a hop, but the moose only ever smiles. */
  const cheer = (who: string, how: 'hop' | 'smile' = 'hop') => art.cheer(who, who === KEEPER_ID ? 'smile' : how);
  const clearOverlay = () => (overlay.innerHTML = '');
  /** A framed line's bubble icon, for the bubble's leading edge ('' if the line has no frame). */
  const frameIcon = (f: Frame | null | undefined) =>
    f && data.frameIcons[f] ? `<span class="pl-frame" data-frame="${f}" aria-hidden="true">${data.frameIcons[f]}</span>` : '';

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
    // (offsets: where they are once they have popped up, whatever size the scene is drawn at)
    const box = (b: HTMLElement) => ({ l: b.offsetLeft, r: b.offsetLeft + b.offsetWidth, t: b.offsetTop, b: b.offsetTop + b.offsetHeight });
    for (let i = bs.length - 1; i > 0; i--) {
      const later = box(bs[i]);
      for (let j = 0; j < i; j++) {
        const r = box(bs[j]);
        if (r.l >= later.r || later.l >= r.r || r.t >= later.b || later.t >= r.b) continue;
        // up out of its way, but never off the top: in a small picture they may touch
        const own = parseFloat(getComputedStyle(bs[j]).marginBottom);
        bs[j].style.marginBottom = `${own + Math.min(r.b - later.t + 6, Math.max(0, r.t - 2))}px`;
      }
    }
    const trail = () => overlay.querySelectorAll<HTMLElement>('.pl-thought').forEach(puffs);
    trail();
  }
  new ResizeObserver(() => layout()).observe(stage);

  /* ---------------------------------------------- the typewriter's room */
  /** The machine that is up, and the size it has (until there has been one: about what the styles make it). */
  let tw: ReturnType<typeof createTypewriter> | null = null;
  let room: { w: number; h: number } | null = null;
  /**
   * While a step is typed, the scene draws back so that the machine covers nobody: smaller above
   * it, or beside it in a low window. On a tall screen it is under the scene anyway. Only a transform:
   * another size would have the stage paint its sets again.
   */
  function fit() {
    const on = root.dataset.mode === 'type' && matchMedia('(min-aspect-ratio: 11/10)').matches;
    let to = '', shift = '';
    if (on) {
      const key = Math.min(46.4, Math.max(30.4, Math.min(innerWidth * 0.09, innerHeight * 0.05)));
      const { w, h } = room ?? { w: key * 10.9, h: key * 6 };
      const sw = stage.offsetWidth, sh = stage.offsetHeight, across = root.parentElement!.clientWidth, down = root.clientHeight - stage.offsetTop;
      const over = Math.min(1, (down - h - 8) / sh), beside = Math.min(1, down / sh, (across - w - 40) / sw);
      if (beside > over * 1.15) {
        const left = (across - (sw * beside + 16 + w)) / 2;      // the two, centred as one
        to = `translateX(${left - (across - sw) / 2}px) scale(${beside})`;
        shift = `${left + sw * beside + 16 + w / 2 - across / 2}px`;
      } else to = `translateX(${(sw * (1 - over)) / 2}px) scale(${over})`;
    }
    stage.style.transform = to;
    below.style.translate = shift;
  }
  addEventListener('resize', () => { room = tw && { w: tw.el.offsetWidth, h: tw.el.offsetHeight }; fit(); });
  /** The answer typed on the machine, any of `answers`. Resolves with which one it was; the machine stays, finished, until the dock is cleared. */
  function type(answers: string[], onWords: (words: string[]) => void) {
    return run.promise<number>((res) => {
      const m = createTypewriter(below, { answers, sounds: typewriterSounds(tone), signal: run.signal, onWords, onDone: (r) => res(r.index) });
      tw = m;
      run.end(() => { if (tw === m) tw = null; });
      room = { w: m.el.offsetWidth, h: m.el.offsetHeight };
      fit();
      grabFocus(m.el);
    });
  }

  function speech(who: string, html: string, cls = '', at: { side?: Side; gap?: number } = {}) {
    const a = anchors[who];
    const b = document.createElement('div');
    b.className = `pl-bubble ${cls}`;
    b.dataset.who = who;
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
    if (past > 0) { b.style.marginRight = past + 'px'; b.style.marginTop = '-1.4em'; } // and up, off the words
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
    lift();
    uncover();
    note(set, [...others, ...movers.filter((m) => m.to > 0 && m.to < W).map((m) => ({ ...m.actor, at: m.to }))]);
    await run.until(art.walk(set, others, movers, title));
    await run.wait(120);
  }
  /** For people on their way out: give it a head start, but nobody waits for the last of them to be gone. Before a change of scene, it's over while they are still moving. */
  async function parting(p: Promise<void>, ms = 1700) {
    quiet(p);
    let over = false;
    p.then(() => { over = true; }, () => { over = true; });
    const fades = !REDUCE && moves(next), end = performance.now() + (REDUCE ? Math.min(ms, 350) : ms);
    await run.read(60);
    while (!over && performance.now() < end && !(fades && art.left() < 0.45)) await run.read(40);
  }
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
    if (jumped || data.steps[at - 1]?.type === 'chain') { jumped = false; paint({ set: 'counter', actors }, title); await seen(); return; }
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
    const all = aisleSteps(), by = all.find(({ s }) => s.by)?.s.by as string | undefined;
    const xs = GEOM.aisle.spotsFor!(all.length + (by ? 1 : 0)).map(N).sort((a, b) => b - a);
    // whoever got it for them stands at the head of the line, looking back at the children
    const mom: ActorState[] = by ? [{ who: by, at: xs.shift()!, look: 'left', face: 'big-smile' }] : [];
    return [AISLE_KEEPER, ...mom, ...all.map(({ s, i }, k): ActorState => i === at && now
      ? { ...now, at: xs[k] }
      : { who: s.customer, at: xs[k], look: 'right', pose: 'hold', holds: s.has, face: i < at && wentWrong(s) ? 'accepting' : undefined })];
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

  /** An empty bubble's blanks, one for each of `labels`, as wide as its word; the next to fill is active. given: blanks (by number) that are written already. */
  function blanks(el: HTMLElement, labels: string[], again?: HTMLElement, given: number[] = []) {
    el.innerHTML = `<span class="pl-slots">${labels.map((l) => `<span class="pl-slot" style="--n:${split(l).filter((c) => !PUNCT.test(c)).length}"></span>`).join('')}</span>`;
    if (again) el.append(again);
    const els = [...el.querySelectorAll<HTMLElement>('.pl-slot')], full = labels.map(() => false), mine = labels.flatMap((_, i) => (given.includes(i) ? [] : [i]));
    const write = (i: number, text: string) => { full[i] = true; els[i].classList.add('is-filled'); els[i].innerHTML = `<span class="pl-cl">${esc(text)}</span>`; };
    given.forEach((i) => write(i, labels[i]));
    const aim = () => { els.forEach((s, i) => s.classList.toggle('is-active', i === full.indexOf(false))); layout(); };
    aim();
    return {
      els,
      /** The blanks still open, in order. */
      open: () => labels.flatMap((_, i) => (full[i] ? [] : [i])),
      /** The words so far, from the first: what is being typed. */
      show(words: string[]) {
        mine.forEach((i, k) => { if (k < words.length) return write(i, words[k]); full[i] = false; els[i].classList.remove('is-filled'); els[i].innerHTML = ''; });
        aim();
      },
      fill(i: number, text: string) { write(i, text); aim(); },
    };
  }
  /** Fill a bubble's blanks with word tiles. fits: may this tile go there, with those already `got`? Resolves with the tiles' keys, in order. */
  function fillByTiles(el: HTMLElement, b: ReturnType<typeof blanks>, items: { key: string; label: string }[], fits: (key: string, i: number, got: string[]) => boolean) {
    return run.promise<string[]>((res) => {
      const got: string[] = [];
      const waits = () => {
        const left = items.filter((x) => !got.includes(x.key)), i = b.open()[0];
        ask({ tile: left.find((x) => fits(x.key, i, got))?.key, wrong: left.find((x) => !b.open().some((j) => fits(x.key, j, got)))?.key });
      };
      const bank = tileBank(shuffle(items), () => b.open().map((i) => ({ el: b.els[i] })), (key, on) => {
        // the blank it was dropped on, else the next one
        const i = [b.els.indexOf(on as HTMLElement), b.open()[0]].find((j) => j >= 0 && fits(key, j, got));
        if (i === undefined) { shake(el); return false; }
        got[i] = key;
        b.fill(i, items.find((x) => x.key === key)!.label);
        click();
        if (!b.open().length) { ask(null); bank.el.remove(); res(got); } else waits();
        return true;
      });
      waits();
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
      // (author, 2026-12-29: whoever let someone go first waits with a plain smile, and no thought bubble)
      ...(thinks ? { mood: undefined, look: a.look ?? 'right' } : {}),
      at: x ?? (a.who === KEEPER_ID ? KEEPER.at : CUSTOMER_AT - lineGap() * place++),
    }));
    for (let k = 0; k <= i; k++) {
      const { who, say, frame, subject, wants, before = [], ...over } = m.lines[k];
      const part = k === i && upTo !== undefined;
      for (const b of part ? before.slice(0, upTo) : before) {
        const a = st.find((x) => x.who === b.who)!;
        if (b.do === 'serve') {
          Object.assign(a, { holds: b.holds, pose: 'hold', look: 'right' }, b.wrong ? TAKEN_ABACK : { mood: 'glee' });
          // (he may have been holding it out since an earlier line)
          const keeper = st.find((x) => x.who === KEEPER_ID);
          if (keeper) Object.assign(keeper, { holds: undefined, pose: undefined });
        }
        if (b.do === 'decide') Object.assign(a, { mood: undefined, look: 'right' });
        if (b.do === 'go') Object.assign(a, { at: b.to, look: b.look, mood: undefined, face: undefined, pose: a.holds ? 'hold' : undefined });
        if (b.do === 'hand' || b.do === 'swap') {
          const o = st.find((x) => x.who === (b.do === 'hand' ? b.to : b.with))!, [mine, theirs] = [a.holds, o.holds];
          const after = (x: ActorState, holds: string | undefined, other: ActorState) => Object.assign(x, { holds, pose: holds ? 'hold' : undefined, look: other.at > x.at ? 'right' : 'left', mood: undefined, face: undefined });
          after(a, theirs, o);
          after(o, mine, a);
          if (b.do === 'hand' && b.wrong) Object.assign(o, TAKEN_ABACK);
        }
      }
      if (!part) Object.assign(st.find((x) => x.who === who)!, over, saysNo(say) && !frame ? SHY : {});
    }
    return st;
  }
  /** Not what they had asked for. */
  const TAKEN_ABACK: Partial<ActorState> = { mood: undefined, face: 'surprised' };
  /** No is said a little apologetically, and still with a smile (author, 2026-12-29). */
  const SHY: Partial<ActorState> = { mood: undefined, face: 'shy' };
  const saysNo = (say: string | string[]) => [say].flat()[0] === 'no';
  const ALT: Record<SetName, string> = {
    street: 'Outside the ice cream shop, Ŕlthsné Éaskrií, on the wharf', counter: 'Inside the shop, at the dipping cabinet', aisle: 'Inside the shop, just past the counter',
    boardwalk: 'On the boardwalk, by the sea', plain: 'On plain paper', card: 'A picture',
  };
  const altFor = (m: Moment) => ALT[m.set];
  /** What they already have in hand from the moment before stays there. */
  const keepCones = (set: SetName, list: ActorState[]) =>
    list.map((a) => { const had = floor.set === set ? floor.who.get(a.who)?.holds : undefined; return had && !a.holds && a.who !== KEEPER_ID ? { ...a, holds: had, pose: a.pose ?? 'hold' } : a; });
  /** Play a beat. Handing something over that they already hold (a drill on the same moment) is skipped. */
  async function beat(m: Moment, i: number, k: number) {
    const b = m.lines[i].before![k];
    if (b.do === 'serve' && floor.set === m.set && floor.who.get(b.who)?.holds === b.holds) return;
    const now = keepCones(m.set, actorsAt(m, i, k)), title = altFor(m);
    clearOverlay();
    if (b.do === 'serve') {
      paint({ set: m.set, actors: now.map((a) => (a.who === KEEPER_ID ? { ...a, pose: 'offer', holds: b.holds } : a.who === b.who ? { ...a, look: 'right', pose: undefined } : a)) }, title);
      await run.wait(1100);
      paint({ set: m.set, actors: keepCones(m.set, actorsAt(m, i, k + 1)) }, title);
      if (b.wrong) bonk(); else ding();
      await run.wait(900);
    } else if (b.do === 'go' || b.do === 'hand' || b.do === 'swap') {
      paint({ set: m.set, actors: now }, title);
      await seen();
      await run.until(b.do === 'go' ? art.stroll(b.who, b.to, b.look) : b.do === 'hand' ? art.handOver(b.who, b.to) : art.swap(b.who, b.with, b.by));
      note(m.set, art.states()); // before anything asks who holds what
      paint({ set: m.set, actors: keepCones(m.set, actorsAt(m, i, k + 1)) }, title);
      if (b.do === 'go') return;
      if (b.do === 'hand' && b.wrong) bonk(); else ding();
      await run.wait(b.do === 'swap' ? 700 : 500);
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
  /** A word in a bubble; a flavour has a small picture of what it is made of beside it. */
  const wordSaid = (w: Word, who: string, keys = [w.id]): Said => ({ text: w.form, lead: w.kind === 'flavor' ? ingredientPicture(w.id) : '', keys, who });
  /** Someone says one word. */
  const sayWord = (who: string, w: Word, cls = '') => fill(speech(who, '', cls), wordSaid(w, who));
  /** A moment line's bubble: the frame icon (if any), then the words. */
  const lineSaid = (l: Line): Said => {
    const w = l.text ? null : wordSaid(W_(l.say as string), l.who);
    return { text: l.text ?? w!.text, lead: frameIcon(l.frame) + (w?.lead ?? ''), keys: clipsOf(l), who: l.who };
  };
  const lineBubble = (l: Line, cls = '') => fill(speech(l.who, '', cls, cls === 'is-dim' ? {} : beside(l.who, l.wants)), lineSaid(l));
  /** The line before goes if it would lie over the face of the one who speaks now. */
  function offFace(who: string) {
    const d = overlay.querySelector<HTMLElement>('.pl-bubble.is-dim'), a = anchors[who], k = stage.clientWidth / W;
    if (!d || !a) return;
    const x = a.head.x * k, y = a.head.y * k, r = a.headHalf * k * 0.8;
    if (d.offsetLeft < x + r && d.offsetLeft + d.offsetWidth > x - r && d.offsetTop < y + r && d.offsetTop + d.offsetHeight > y - r) d.remove();
  }
  /** A line's recordings: its own (`clip`) if there is one, else the word's; a sentence has several. */
  const clipsOf = (l: Line) => l.clips ?? [l.clip && audioFor(l.clip, l.who) ? l.clip : (l.say as string)];

  /** A moment played through. asks (a scene): the lines the learner says. */
  async function present(s: any) {
    const asks: any[] = s.asks ?? [];
    const m = data.moments[s.moment], hello = greeting, cut = jumped || hello;
    greeting = false;
    await gather(m);
    // people with somewhere to come from walk on first
    const enter = m.actors.filter((a) => a.enter);
    if (enter.length && !cut) {
      clearOverlay();
      const start = actorsAt(m, -1), comes = start.filter((a) => enter.some((e) => e.who === a.who));
      await walk(m.set, start.filter((a) => !comes.includes(a)), comes.map((a) => ({ actor: a, from: OFF[enter.find((e) => e.who === a.who)!.enter!], to: a.at })), altFor(m));
    }
    // two people who say the same thing say it together
    const [one, two] = m.lines, both = !asks.length && m.lines.length === 2 && one.say === two.say && !one.before?.length && !two.before?.length;
    if (both) {
      paint({ set: m.set, actors: keepCones(m.set, actorsAt(m, 1)) }, altFor(m));
      await seen();
      clearOverlay();
      const bs = [lineBubble(one), lineBubble(two)];
      bs.forEach(pop);
      duet(clipsOf(one)[0], one.who, two.who);
      void acts(one);
    }
    for (let i = 0; i < (both ? 0 : m.lines.length); i++) {
      for (let k = 0; k < (m.lines[i].before?.length ?? 0); k++) await beat(m, i, k);
      paint({ set: m.set, actors: keepCones(m.set, actorsAt(m, i)) }, altFor(m));
      await seen();
      clearOverlay();
      if (i > 0) lineBubble(m.lines[i - 1], 'is-dim');
      if (m.lines[i].wants) { wish(m.lines[i].who, m.lines[i].wants!); await run.read(700); }
      const mine = asks.find((a) => a.line === i);
      if (mine) { await askLine(m, i, mine); continue; }
      const b = lineBubble(m.lines[i]);
      offFace(m.lines[i].who);
      pop(b);
      speak(clipsOf(m.lines[i]), m.lines[i].who);
      void acts(m.lines[i]);
      if (i < m.lines.length - 1) { await run.wait(m.lines[i].text ? 2700 : 1900); if (m.lines[i].text) await run.until(voiceDone()); }
    }
    // the click that began the lesson carries on by itself
    if (hello) { await run.until(voiceDone()); await run.read(900); }
    else await nextButton();
    // whoever leaves at the end of the scene goes now
    const exit = m.actors.filter((a) => a.exit);
    if (exit.length) {
      clearOverlay();
      const end = [...floor.who.values()], goes = end.filter((a) => exit.some((e) => e.who === a.who));
      // from the street into the shop: through its door
      if (m.set === 'street' && sceneOf(next).set === 'counter') { await parting(run.until(art.enter(goes.map((a) => a.who), altFor(m))), 6000); return; }
      await parting(walk(m.set, end.filter((a) => !goes.includes(a)), goes.map((a) => ({ actor: { ...a, pose: a.holds ? 'hold' : undefined }, from: a.at, to: OFF[exit.find((e) => e.who === a.who)!.exit!] })), altFor(m)), 2600);
    }
  }

  /** A line of a scene, said by the learner: one word, or a sentence from its words. Then the scene goes on by itself. */
  async function askLine(m: Moment, i: number, q: { mode: 'drag' | 'type'; options?: string[]; distractors?: string[] }) {
    const line = m.lines[i], layOut = (mode: string) => { root.dataset.mode = mode; fit(); layout(); };
    layOut(q.mode);
    const b = speech(line.who, '', 'is-blank is-you', beside(line.who, line.wants));
    offFace(line.who);
    if (!line.text) await askWord(b, W_(line.say as string), q.mode, q.options ?? []);
    else if (q.mode === 'type') await spell(b, [line.text]);
    else {
      const labels = line.text.split(/\s+/), items = [...labels, ...strays(q.distractors ?? [])].map((label, k) => ({ key: `${k}:${label}`, label }));
      await fillByTiles(b, blanks(b, labels), items, (k, j) => labelOf(k) === labels[j]);
    }
    speak(clipsOf(line), line.who);
    await answered(b, lineSaid(line), () => gladly(m, line, i));
    await run.until(voiceDone());
    below.innerHTML = '';
    layOut('look');
    if (i < m.lines.length - 1) await run.read(500);
  }

  /** Have the learner fill a blank bubble with one word (or set phrase): a single tile, or typed. */
  async function askWord(el: HTMLElement, w: Word, mode: 'drag' | 'type', opts: string[]) {
    if (mode === 'type') await spell(el, [w.form]);
    else await fillByTiles(el, blanks(el, [w.form]), opts.map((k) => ({ key: k, label: W_(k).form })), (k) => k === w.id);
  }
  /** Type a line, any of `answers`; each word shows in the bubble as it is finished. Resolves with which answer it was. */
  async function spell(el: HTMLElement, answers: string[], again?: HTMLElement) {
    const b = blanks(el, answers[0].split(/\s+/), again);
    return type(answers, (words) => b.show(words));
  }
  /** What was filled in, said: the words, the praise, and whatever the scene does about it. */
  async function answered(el: HTMLElement, said: Said, after: () => void | Promise<unknown>) {
    el.classList.remove('is-blank');
    fill(el, said);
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
    const m = data.moments[s.moment], line = m.lines[s.blank], answer = W_(line.say as string);
    await gather(m);
    // whoever has an ice cream by now is seen to be handed it
    for (let i = 0; i <= s.blank; i++) for (let k = 0; k < (m.lines[i].before?.length ?? 0); k++) if (m.lines[i].before![k].do === 'serve') await beat(m, i, k);
    paint({ set: m.set, actors: keepCones(m.set, actorsAt(m, s.blank)) }, altFor(m));
    await seen();
    clearOverlay();
    // the line before it is heard as well as read
    const prev = m.lines[s.blank - 1];
    if (prev) { lineBubble(prev, 'is-dim'); speak(clipsOf(prev), prev.who); }
    const b = speech(line.who, '', 'is-blank');
    // the icon comes with the words: a blank bubble doesn't give the frame away
    await askWord(b, answer, s.mode, s.options ?? others(answer));
    speak(clipsOf(line), line.who);
    await answered(b, lineSaid(line), () => gladly(m, line, s.blank));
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
    paint({ set: 'plain', flavor: s.flavor, actors: tasters(s) }, `Eating ice cream: ${w.gloss}`);
    await seen();
    clearOverlay();
    pop(sayWord(who, w));
    play(w.id, who);
    void cheer(who, 'smile');
    await nextButton();
  }

  /** What is it called? When it's right they all jump and shout it. */
  async function flavorName(s: any) {
    const w = W_(s.flavor), who = lead(s.cast as string[]);
    paint({ set: 'plain', flavor: s.flavor, actors: tasters(s) }, 'Eating ice cream. What is it called?');
    await seen();
    clearOverlay();
    const b = speech(who, '', 'is-blank');
    await askWord(b, w, s.mode, s.options ?? others(w));
    play(w.id, who);
    await answered(b, wordSaid(w, who), async () => {
      for (const x of s.cast) if (x !== who) {
        const c = sayWord(x, w, 'is-shout');
        pop(c);
      }
      await run.until(art.cheerAll(s.cast));
    });
  }

  const big = (who: string, holds: string): ActorState[] => [{ who, at: W / 2, look: 'center', pose: 'hold', holds, size: HUGE, centre: 'cone' }];
  /** One big bunny with an ice cream (or a cup, or a cone) in the middle of the picture; or, for `pic: sprinkles`, with a vanilla cone and sprinkles raining down. */
  async function show(s: any, holds = s.pic as string, title = '') {
    const loose = holds === 'sprinkles';
    paint({ set: 'plain', flavor: treatFlavor(holds), actors: big(s.who, loose ? 'cone:vanilla' : holds) }, title);
    if (loose) art.rain(true); // (it stops when the scene changes)
    await seen();
    clearOverlay();
  }

  async function wordMeet(s: any) {
    const w = W_(s.word), t = parseTreat(s.pic);
    // a count: the last scoop drops on as we watch
    if (t && w.kind === 'count') {
      await show(s, treatText({ ...t, flavors: t.flavors.slice(1) }), 'A cone, and another scoop on its way');
      await run.wait(700);
      await run.until(art.plop(s.who, s.pic));
      click();
    } else await show(s, s.pic, w.gloss);
    pop(sayWord(s.who, w));
    play(w.id, s.who);
    await nextButton();
  }

  async function wordName(s: any) {
    const w = W_(s.word);
    await show(s, s.pic, 'What is it called?');
    const b = speech(s.who, '', 'is-blank');
    await askWord(b, w, s.mode, s.options ?? others(w));
    play(w.id, s.who);
    await answered(b, wordSaid(w, s.who), () => cheer(s.who, 'smile'));
  }

  /* ------------------------------------------- how sentences start */

  /** A start said with one ice cream: its words, and its recordings. */
  const startOf = (start: Start, pic: string) => startWithEnd(start, parseTreat(pic)!, data.patterns, form);
  /**
   * The picture of a start, the same wherever it is taught, so that it becomes familiar. Going ahead
   * with: empty hands, and the ice cream in their thoughts (thinksOf). Got myself: in hand. Ended up
   * with: one in hand, another in their thoughts. Got me: in hand, and mom beside them.
   */
  function startActors(s: { start?: Start; say?: string; who: string; by?: string }, pic: string, x: number, size: number): ActorState[] {
    const frame = startFrame(s.start ?? s.say!), holds = frame === 'go-ahead' ? undefined : pic;
    const me: ActorState = { who: s.who, at: x, look: s.by ? 'right' : 'center', size, holds, pose: holds ? 'hold' : undefined, face: frame === 'end-up' ? 'accepting' : frame === 'go-ahead' ? undefined : 'big-smile' };
    return [me, ...(s.by ? [{ who: s.by, at: x + MOM_GAP * size, look: 'left', size, face: 'big-smile' } as ActorState] : [])];
  }
  const MOM_GAP = 118;
  /** Where its bubble goes: clear of the ice cream they think of, and of mom's face. */
  const besideStart = (s: { who: string; by?: string }, wants?: string) => (s.by ? { side: 'left' as Side, gap: -46 } : beside(s.who, wants));
  const thinksOf = (start: Start, pic: string, wants?: string) => wants ?? (startFrame(start) === 'go-ahead' ? pic : undefined);
  const startX = (s: any) => (s.by ? W / 2 - 60 : W / 2);
  const paintStart = (s: any, pic: string, title: string) => paint({ set: 'boardwalk', actors: startActors(s, pic, startX(s), 1.25) }, title);

  /** The same start with two different ends, then alone. The start never moves: only the end and the picture change. */
  async function startMeet(s: any) {
    const both = (s.pics as string[]).map((p) => startOf(s.start, p)), { frame } = both[0], who: string = s.who, alt = 'The same words, with two different ice creams';
    const said = (k: number): Said => ({ text: both[k].text, lead: frameIcon(frame), keys: both[k].clips, who });
    let b!: HTMLElement;
    /** The end goes (and with all, whatever stands before the start too). */
    const fade = (k: number, all: boolean) => [...b.querySelectorAll('.lp-line > span')].forEach((w, i) => {
      if (i >= both[k].before.length + both[k].words.length || (all && i < both[k].before.length)) w.classList.add('is-ending');
    });
    for (const k of [0, 1]) {
      const pic = s.pics[k] as string, t = parseTreat(pic)!;
      if (k) fade(0, false);
      if (frame) {
        paintStart(s, pic, alt);
        if (!k) { await seen(); clearOverlay(); }
        overlay.querySelector('.pl-thought')?.remove();
        const wants = thinksOf(s.start, pic, s.wants);
        if (wants) wish(who, wants);
        await run.read(wants ? 1100 : 700);
      } else {
        // the scoop drops into a cup, then onto a cone
        paint({ set: 'plain', flavor: treatFlavor(s.pics[0]), actors: big(who, `${t.vessel}:`) }, alt);
        if (!k) { await seen(); clearOverlay(); }
        await run.read(900);
        await run.until(art.plop(who, pic));
        click();
      }
      if (!k) {
        // as wide as the longer of the two, so that the start stays where it is
        b = speech(who, '', 'is-start', besideStart(s, thinksOf(s.start, pic, s.wants)));
        const wide = both.map((_, j) => fill(b, said(j)).offsetWidth);
        b.style.minWidth = `${Math.max(...wide) + 1}px`;
      }
      fill(b, said(k));
      if (k) [...b.querySelectorAll('.lp-line > span')].slice(-both[k].end.length).forEach(pop); else pop(b);
      const heard = speak(both[k].clips, who);
      if (frame) quiet(run.until(art.act(who, frame)));
      await run.read(1500);
      await run.until(voiceDone());
      await run.read(heard ? 900 : 1300);
    }
    // the end fades away, and what stays is the start
    fade(1, true);
    await run.wait(450);
    b.classList.add('is-alone');
    const alone = frame ? [START_CLIP[frame]] : [];
    fill(b, { text: startWords(s.start, data.patterns, form).join(' '), lead: frameIcon(frame), keys: alone, who });
    b.querySelector('.lp-line')!.insertAdjacentHTML('beforeend', ' <i class="pl-end-line"></i>');
    layout();
    pop(b);
    speak(alone, who);
    await nextButton();
  }

  /** The start asked for, with its end written already. */
  async function startName(s: any) {
    const st = startOf(s.start, s.pic), { frame } = st, who: string = s.who, wants = thinksOf(s.start, s.pic, s.wants);
    if (frame) {
      paintStart(s, s.pic, 'How does it begin?');
      await seen();
      clearOverlay();
      if (wants) { wish(who, wants); await run.read(900); }
    } else await show(s, s.pic, 'How does it begin?');
    const b = speech(who, '', 'is-blank', besideStart(s, wants));
    const labels = [...st.before, ...st.words, ...st.end], from = st.before.length, given = labels.flatMap((_, i) => (i >= from && i < from + st.words.length ? [] : [i]));
    const empty = blanks(b, labels, undefined, given);
    if (s.mode === 'type') await type([st.words.join(' ')], (words) => empty.show(words));
    else await fillByTiles(b, empty, [...st.words, ...strays(s.options ?? [])].map((label, i) => ({ key: `${i}:${label}`, label })), (k, i) => labelOf(k) === labels[i]);
    speak(st.clips, who);
    await answered(b, { text: st.text, lead: frameIcon(frame), keys: st.clips, who }, async () => {
      if (frame) await run.until(art.act(who, frame));
      if (frame === 'end-up') paintStart(s, s.pic, 'How does it begin?');
      else await run.until(cheer(who, 'smile'));
    });
    await run.until(voiceDone());
  }

  /* ----------------------------------------------------------- orders */

  /** A customer at the cabinet: making up their mind, and with it made up. */
  const thinking = (who: string): ActorState => ({ who, at: CUSTOMER_AT, look: 'up-right', mood: 'think' });
  const decided = (who: string): ActorState => ({ who, at: CUSTOMER_AT, look: 'right', mood: 'happy' });
  /** "Going ahead with" a flavour: lesson 2's sentence. */
  const orderSaid = (flavorId: string, who: string): Said => ({ text: sentence(flavorId), lead: frameIcon('go-ahead'), keys: ['pattern-' + flavorId], who });
  const sentence = (flavorId: string) => `${data.patterns['go-ahead']!.form} ${W_(flavorId).form}`;

  const chosen = (treat: string) => `<span class="pl-chosen" data-treat="${treat}">${treatIcon(parseTreat(treat)!, 96).replace("<img ", "<img style=\"width:100%;height:100%;object-fit:contain\" ")}</span>`;
  /**
   * The customer makes up their mind: three dots swell in turn, then a "!".
   * `reveal` then shows the ice cream they settled on: only for the learner's own order,
   * since on anyone else's it would answer the question. `made`: from the "!" on (seen again).
   */
  async function decide(r: Run, who: string, reveal?: string, made = false) {
    paint({ set: 'counter', actors: [KEEPER, made ? decided(who) : thinking(who)] }, reveal ? 'You are the customer, deciding' : 'A customer at the cabinet, thinking');
    await r.until(rising);
    // the go-ahead line is pondered before it's said: arms crossed while the dots go by
    if (!made) art.ponder(who);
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
  async function serve(customer: ActorState, treat: string, happy: boolean, beside: ActorState[] = []) {
    paint({ set: 'counter', actors: [{ ...KEEPER, pose: 'offer', holds: treat }, customer, ...beside] });
    await run.wait(800);
    const got: ActorState = { ...customer, pose: 'hold', holds: treat };
    paint({ set: 'counter', actors: [{ ...KEEPER, face: happy ? 'big-smile' : undefined }, happy ? { ...got, mood: 'glee' } : { ...got, face: 'surprised' }, ...beside] });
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
      await art.act(s.customer, 'go-ahead');
    };
    const again = seeButton('Hear it again', say);
    blankLine(b, again.el);
    quiet(run.until(say()).then(() => nod(() => b.classList.contains('is-blank') && !again.el.disabled)));
    let picked: (f: string) => void = () => {};
    const opts: string[] = s.options ?? flavorWords.map((w) => w.id);
    const asks = () => ask({ tile: s.flavor, wrong: opts.find((f) => f !== s.flavor) });
    asks();
    const bank = tileBank(shuffle(opts).map((k) => ({ key: k, label: W_(k).form })), () => [{ el: b, near: () => bodyOf(s.customer) }], (k) => { picked(k); return true; });
    for (;;) {
      const f = await run.promise<string>((res) => (picked = res)), right = f === s.flavor;
      ask(null);
      again.lock(true);
      bank.lock(true);
      if (right) {
        b.classList.remove('is-blank');
        fill(b, orderSaid(f, s.customer));
        pop(b);
        praise(b);
      } else shake(b);
      await serve(calm, `cone:${f}`, right);
      if (right) break;
      paint({ set: 'counter', actors: [KEEPER, calm] }, 'A customer waiting for the flavor they asked for');
      bank.restore();
      bank.lock(false);
      asks();
      again.lock(false, true);
    }
    below.innerHTML = '';
    await leave(s.customer);
  }

  /** The learner is the customer: they see what they decided on, then ask for it. */
  async function orderSay(s: any) {
    const calm = decided(s.customer), frameWords = data.patterns['go-ahead']!.form.split(/\s+/);
    await arrive(s.customer);
    await aside('your-turn');
    await run.part((r) => decide(r, s.customer, `cone:${s.flavor}`)).done;

    let b!: HTMLElement;
    const bubble = (cls = '') => { clearOverlay(); b = speech(s.customer, '', `is-you ${cls}`); };
    const again = rethink(s.customer, `cone:${s.flavor}`, () => b);
    const labels = [...frameWords, W_(s.flavor).form];
    /** An empty bubble again: the sentence's blanks and the arrow. */
    const blank = () => { bubble('is-blank'); return blanks(b, labels, again.el); };
    /** The order, said (whichever flavour it names) and served. Is it the one they wanted? */
    const place = async (flavor: string) => {
      bubble();
      pop(fill(b, orderSaid(flavor, s.customer)));
      play('pattern-' + flavor, s.customer);
      const right = flavor === s.flavor;
      if (right) praise(b);
      // the customer acts the line's frame, and the keeper serves once the beat is over
      await run.until(Promise.all([acts({ who: s.customer, frame: 'go-ahead' }), run.wait(700)]));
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
      bubble('is-blank');
      await spell(b, [sentence(s.flavor)], again.el);
      again.stop();
      await place(s.flavor);
    }
    below.innerHTML = '';
    await leave(s.customer);
  }

  /* ------------------------------------------- sentences from parts */

  const form = (id: string) => W_(id).form;
  /** The right ways to say it: a sentence's accepted orders, the usual one first. */
  const orders = (frame: Frame | null, t: Treat, parts: Part[]) => acceptedOrders(frame, frame ? data.patterns[frame]! : null, t, parts, form);
  /**
   * How it went: "got myself …" for what they wanted (or when nobody asked), else "ended up with …",
   * naming only what went wrong. No orders: there is no sentence for it (sprinkles alone), only a cry.
   */
  function went(has: Treat, wanted: Treat | null | undefined, parts: Part[]): { frame: Frame; ways: Order[] } {
    if (!wanted || !whatWentWrong(has, wanted, parts).length) return { frame: 'get-oneself', ways: orders('get-oneself', has, parts) };
    const known = (k: string) => W_(k)?.form ?? (lacking = true, k);
    let lacking = false;
    const ways = endedUpWith(data.patterns['end-up']!, has, wanted, parts, known);
    return { frame: 'end-up', ways: lacking ? [] : ways };
  }
  const wentWrong = (s: any) => !!s.wanted && whatWentWrong(parseTreat(s.has)!, parseTreat(s.wanted)!, s.parts ?? []).length > 0;
  const clipsOfOrder = (o: Order, who: string) => clipsToPlay(o, (k) => !!audioFor(k, who));
  const orderText = (frame: Frame | null, o: Order, who: string): Said => ({ text: o.text, lead: frameIcon(frame), keys: clipsOfOrder(o, who), who });
  /** What they had wanted, kept in view on one side of their head, their words on the other. */
  const wishSide = (who: string): Side => (anchors[who].x < W * 0.4 ? 'left' : 'right');
  /** small: when there are more of them, or the picture is full */
  function wish(who: string, treat: string, small = false) {
    const th = thought(who, chosen(treat), `is-wish ${small ? 'is-small' : ''}`, wishSide(who), 40), k = stage.clientWidth / W;
    // somebody tall beside them: over that head, not in front of the face
    for (const [other, a] of Object.entries(anchors)) {
      if (other === who || a.head.y > anchors[who].head.y - 15) continue;
      const x = a.head.x * k, r = a.headHalf * k;
      if (th.offsetLeft < x + r && th.offsetLeft + th.offsetWidth > x - r) { th.dataset.ay = String(Math.min(Number(th.dataset.ay), a.y + 14)); layout(); }
    }
    pop(th);
  }
  /** A bubble that leaves room for the wish. */
  const beside = (who: string, wanted?: string) => (wanted ? { side: (wishSide(who) === 'left' ? 'right' : 'left') as Side, gap: -26 } : {});
  const sayIt = (o: Order, who: string) => speak(clipsOfOrder(o, who), who);

  /** Wrong tiles: a word's, or, for "frame:end-up", the words of another frame. */
  const strays = (ids: string[]) => ids.flatMap((k) => (k.startsWith('frame:') ? data.patterns[k.slice(6) as Frame]!.form.split(/\s+/) : [form(k)]));
  /** The word on a tile whose key is "<number>:<word>". */
  const labelOf = (k: string | undefined) => k?.slice(k.indexOf(':') + 1);
  /** Fill an empty bubble with a sentence, tile by tile or typed, in any of its right orders. Resolves with the one they made. */
  async function assemble(el: HTMLElement, who: string, frame: Frame | null, ways: Order[], mode: 'drag' | 'type', extra: string[], again?: HTMLElement): Promise<Order> {
    let o = ways[0];
    if (mode === 'type') o = ways[await spell(el, texts(ways), again)] ?? o;
    else {
      const labels = o.tokens.map((k) => k.label), items = [...labels, ...strays(extra)].map((label, i) => ({ key: `${i}:${label}`, label }));
      const got = await fillByTiles(el, blanks(el, labels, again), items, (k, i, down) => fitsSomeOrder(ways, labels.map((_, j) => labelOf(down[j])), i, labelOf(k)!));
      o = ordersSoFar(ways, got.map(labelOf))[0] ?? o;
    }
    el.classList.remove('is-blank');
    fill(el, orderText(frame, o, who));
    pop(el);
    praise(el);
    return o;
  }

  /** Two or three people, each with an empty bubble: every tile to the right one. A sentence start turns into its whole sentence there. */
  async function match(s: any) {
    const items: any[] = s.items, set: SetName = s.set ?? 'boardwalk', framed = items.some((it) => it.say.startsWith('frame:'));
    // whoever has mom beside them takes the room of two
    const rooms = items.reduce((n, it) => n + (it.by ? 2 : 1), 0), all = rooms > 2 ? [165, 400, 635] : [250, 550], size = rooms > items.length ? 1.05 : 1.25;
    let room = 0;
    const picOf = (it: any): string => it.holds ?? it.wants;
    const states: ActorState[] = items.flatMap((it): ActorState[] => {
      const x = all[room];
      room += it.by ? 2 : 1;
      if (it.say.startsWith('frame:')) return startActors(it, picOf(it), it.by ? x + 40 : x, size);
      return [{ who: it.who, at: x, look: 'center', holds: it.holds, pose: it.pose ?? (it.holds ? 'hold' : undefined), mood: it.mood, size, ...(saysNo(it.say) ? SHY : {}) }];
    });
    paint({ set, actors: states }, 'Who says what?');
    await seen();
    clearOverlay();
    const wants = (it: any): string | undefined => (it.say.startsWith('frame:') ? thinksOf(it.say, picOf(it), it.wants) : undefined);
    const label = (say: string) => (say.startsWith('frame:') ? startWords(say, data.patterns, form).join(' ') : form(say));
    /** what is said once the tile is there */
    const saidBy = (it: any): Said => {
      if (!it.say.startsWith('frame:')) return wordSaid(W_(it.say), it.who);
      const st = startOf(it.say, picOf(it));
      return { text: st.text, lead: frameIcon(st.frame), keys: st.clips, who: it.who };
    };
    if (framed) for (const it of items) if (wants(it)) wish(it.who, wants(it)!, true);
    if (framed) await run.read(1100);
    const bubbles: HTMLElement[] = items.map((it) => speech(it.who, '', 'is-blank', it.by ? besideStart(it) : {}));
    // every blank is as wide as the longest answer: its size mustn't give it away
    const long = items.map((it) => label(it.say)).sort((a, b) => b.length - a.length)[0];
    bubbles.forEach((b) => blanks(b, [long]));
    const open = () => bubbles.filter((b) => b.classList.contains('is-blank'));
    const sayOf = (b: HTMLElement) => items[bubbles.indexOf(b)].say as string;
    // the one a tapped tile goes to pulses; tapping another bubble moves it there
    const aim = (b?: HTMLElement) => { bubbles.forEach((x) => { x.classList.toggle('is-aim', x === b); x.querySelector('.pl-slot')?.classList.toggle('is-active', x === b); if (x === b) ask({ tile: sayOf(b), wrong: open().map(sayOf).find((k) => k !== sayOf(b)) }); }); layout(); }; // (the open blank is wider)
    bubbles.forEach((b) => run.on(b, 'click', () => { if (b.classList.contains('is-blank')) aim(b); }));
    aim(bubbles[0]);
    await run.promise<void>((res) => {
      tileBank(shuffle(items).map((it) => ({ key: it.say, label: label(it.say) })), () => open().map((b) => ({ el: b, near: () => bodyOf(items[bubbles.indexOf(b)].who) })), (key, on) => {
        const b = (on as HTMLElement | null) ?? bubbles.find((x) => x.classList.contains('is-aim'))!, it = items[bubbles.indexOf(b)];
        if (it.say !== key) { shake(b); return false; }
        b.classList.remove('is-blank', 'is-aim');
        const said = saidBy(it);
        fill(b, said);
        pop(b);
        praise(b);
        speak(said.keys!, it.who);
        if (it.say === 'frame:end-up') { /* it isn't what they wanted: no hop */ }
        else if (it.mood !== 'sad' && !['nod', 'shake'].includes(it.pose)) quiet(run.until(cheer(it.who)));
        run.later(layout, 450); // measured again at full size, so neighbours stack clear of each other
        const left = open();
        aim(left[0]);
        if (!left.length) { ask(null); res(); }
        return true;
      });
    });
    await run.read(1700);
    await run.until(voiceDone());
  }

  /** A customer with an ice cream says something about it, heard only: is it so? Yes or no, and then it's written, and put right. */
  async function judge(s: any) {
    const has = parseTreat(s.has)!, says = parseTreat(s.says)!, parts: Part[] = s.parts ?? [], wanted = s.wanted ? parseTreat(s.wanted) : null;
    // what they claim, and how it really went
    const claim = went(says, wanted, parts), real = went(has, wanted, parts), said = claim.ways[0], so = real.ways[0], meh = real.frame === 'end-up';
    const me: ActorState = { who: s.customer, at: 0, look: 'right', pose: 'hold', holds: s.has, face: meh ? 'glum' : undefined };
    await intoAisle('Customers with their ice creams');
    paint({ set: 'aisle', actors: aisleScene(me) }, 'A customer talks about their ice cream. Is it so?');
    await seen();
    if (s.wanted) { wish(s.customer, s.wanted); await run.read(1200); }
    const b = speech(s.customer, '', 'is-blank', beside(s.customer, s.wanted));
    const say = async () => {
      pop(b);
      sayIt(said, s.customer);
      await art.act(s.customer, claim.frame);
      paint({ set: 'aisle', actors: aisleScene(me) });
    };
    const again = seeButton('Hear it again', say);
    // a claim that isn't recorded yet can't be heard: then it is there to read
    if (clipsOfOrder(said, s.customer).every((k) => audioFor(k, s.customer))) blankLine(b, again.el);
    else fill(b, orderText(claim.frame, said, s.customer));
    quiet(run.until(say()));
    const truth = said.text === so.text, answer = truth ? 'yes' : 'no';
    ask({ tile: answer, wrong: truth ? 'no' : 'yes' });
    await run.promise<void>((res) => {
      const bank = tileBank(['yes', 'no'].map((k) => ({ key: k, label: form(k) })), () => [{ el: b, near: () => bodyOf(s.customer) }], (k) => {
        if (k !== answer) { shake(b); return false; }
        bank.lock(true);
        ask(null);
        res();
        return true;
      });
    });
    again.stop();
    b.classList.remove('is-blank');
    // what they had said…
    fill(b, orderText(claim.frame, said, s.customer));
    pop(b);
    praise(b);
    await run.read(truth ? 900 : 1700);
    // …and how it really is
    const keys = [answer, ...clipsOfOrder(so, s.customer)];
    fill(b, { ...orderText(real.frame, so, s.customer), cry: form(answer), keys });
    pop(b);
    speak(keys, s.customer);
    paint({ set: 'aisle', actors: aisleScene({ ...me, face: meh ? 'accepting' : truth ? 'big-smile' : 'shy' }) });
    await run.until(Promise.all([meh ? null : cheer(s.customer), run.read(2200)]));
    await outOfAisle();
  }

  /** In the aisle: how it went, said by the customer (listen) or by the learner for them. */
  async function tellOutcome(customer: string, hasText: string, wanted: string | undefined, parts: Part[], mode: 'listen' | 'drag' | 'type', extra: string[], by?: string) {
    const { frame, ways } = by ? { frame: 'got-me' as Frame, ways: orders('got-me', parseTreat(hasText)!, parts) } : went(parseTreat(hasText)!, wanted ? parseTreat(wanted) : null, parts), meh = frame === 'end-up';
    let said = ways[0];
    const me: ActorState = { who: customer, at: 0, look: meh ? 'down' : 'right', pose: 'hold', holds: hasText, mood: meh ? 'sad' : undefined, face: by ? 'big-smile' : undefined };
    paint({ set: 'aisle', actors: aisleScene(me) }, 'A customer with an ice cream');
    await seen();
    if (wanted) { wish(customer, wanted); await run.read(mode === 'listen' ? 1900 : 900); }
    const b = speech(customer, '', mode === 'listen' ? '' : 'is-blank is-you', beside(customer, wanted));
    if (mode === 'listen') pop(fill(b, orderText(frame, said, customer)));
    else said = await assemble(b, customer, frame, ways, mode, extra);
    sayIt(said, customer);
    await run.until(art.act(customer, frame));
    paint({ set: 'aisle', actors: aisleScene({ ...me, look: 'right', mood: undefined, face: meh ? 'accepting' : 'big-smile' }) });
    if (!meh && mode !== 'listen') await run.until(cheer(customer));
    if (mode === 'listen') await nextButton();
    else await run.read(900);
  }
  async function tell(s: any) {
    await intoAisle('Customers with their ice creams');
    await tellOutcome(s.customer, s.has, s.wanted, s.parts ?? [], s.mode, s.distractors ?? [], s.by);
    await outOfAisle();
  }

  /** The whole visit: ask for it at the counter, get it (or something else), and say how it went. */
  async function chain(s: any) {
    const order = parseTreat(s.order)!, gets: string = s.gets ?? s.order, parts: Part[] = s.parts ?? [], right = !whatWentWrong(parseTreat(gets)!, order, parts).length;
    const calm = decided(s.customer), extra: string[] = s.distractors ?? [];
    await arrive(s.customer);
    await aside('your-turn');
    await run.part((r) => decide(r, s.customer, s.order)).done;
    const b = speech(s.customer, '', 'is-blank is-you');
    const again = rethink(s.customer, s.order, () => b);
    const said = await assemble(b, s.customer, 'go-ahead', orders('go-ahead', order, parts), s.mode, extra, again.el);
    again.stop();
    sayIt(said, s.customer);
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
    await show(s, s.pic, 'An ice cream. What is it?');
    const b = speech(s.who, '', 'is-blank');
    sayIt(await assemble(b, s.who, null, orders(null, t, parts), s.mode, s.distractors ?? []), s.who);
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
    let people = shuffle([...KID_IDS] as string[]);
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
    async function customer(who: string, order: Order, first: boolean) {
      const calm = decided(who);
      below.innerHTML = '';
      await arrive(who);
      if (first) await aside('hello-all'); // to the whole line
      paint({ set: 'counter', actors: [KEEPER, calm] }, 'A customer orders. Scoop what they ask for.');
      overlay.append(score);
      const b = speech(who, '', 'is-blank');
      const say = async (r: Run) => {
        const heard = sayIt(orders('go-ahead', order.t, order.parts)[0], who);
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
      ask({ order: order.t });
      const order1 = run.part(say);
      quiet(order1.done.then(() => nod(() => b.isConnected && !desk.inert && !made.flavors.length)));
      await run.promise<void>((res) => bell.addEventListener('click', () => { if (made.flavors.length) res(); }));
      ask(null);
      tone([1320, 1980], 0.09, 'sine', 0.05);
      order1.stop();
      again.lock(true);
      desk.inert = true;

      // what they got, in their own words
      // What an order leaves unsaid still means something: one scoop, and no sprinkles. Only a cup or a cone
      // nobody mentioned is the shopkeeper's to choose. When only the sprinkles are wrong there is no sentence: just the cry.
      const got = treatText(made), { frame, ways } = went(made, order.t, order.parts), right = frame === 'get-oneself', said = ways[0] as Order | undefined;
      const cry = right ? 'uu' : 'iip', keys = [cry, ...(said ? clipsOfOrder(said, who) : [])];
      if (right) { served++; streak++; } else streak = 0;
      b.remove();
      await serve(calm, got, right);
      tally();
      if (right) pop(score);
      const r = fill(speech(who, ''), { text: '', ...(said && orderText(frame, said, who)), cry: form(cry), keys, who });
      pop(r);
      if (right) praise(r);
      speak(keys, who);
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
    if (!cast.length) cast.push(...shuffle([...KID_IDS]).slice(0, 4));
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
    'order-listen': orderListen, 'order-say': orderSay, 'start-meet': startMeet, 'start-name': startName, scene: present, match, judge, tell, chain, build, serve: shopkeeping,
  };
  /** How the page is laid out for a step (.pl-lesson[data-mode]): only a picture, word tiles, the typewriter, or the scooping station. */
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
    waiting = false;
    next = Math.max(0, Math.min(total, to));
    run.stop();
    hush();
    greeting = false;
    jumped = true;
    art.settle(); // a walk left unfinished would otherwise take its walker off in the next step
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
    root.classList.toggle('is-waiting', waiting);
    root.dataset.step = at < total ? String(at) : 'finish';
    root.dataset.mode = modeOf(data.steps[at]);
    ask(null);
    fit();
    const pc = Math.round((at / total) * 100);
    $('.pl-bar-fill').style.width = `${pc}%`;
    $('.pl-bar').setAttribute('aria-valuenow', String(pc));
    backBtn.disabled = before(at) < 0;
    skipBtn.disabled = at === total;
    menu.querySelector<HTMLButtonElement>('[data-to="next"]')!.disabled = at === total;
    const here = String(at === total ? total : starts.filter((i) => i <= at).pop());
    menu.querySelectorAll<HTMLElement>('[data-to]').forEach((b) => (b.dataset.to === here ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
  }

  /** Not started yet. */
  let waiting = at === 0;
  /** The first moment follows straight on from the cover: its people are there already, and say hello. */
  let greeting = false;
  /**
   * The start. The first picture is the cover's own scene, so the canvas takes over from the cover
   * unseen. Then a click on anything (or a key, or the arrow) starts the lesson; the same click
   * lets the sound through. Skip, Back and the menu do what they always do.
   */
  async function begin() {
    art.show(data.cover, 'The start of the lesson. Click anywhere to begin.');
    uncover();
    paintAhead();
    const tap = new Run(run);
    await run.promise<void>((res) => {
      const start = (e: Event) => { if (!(e.target as Element).closest?.('.pl-top, a, header, nav, dialog, input')) { e.preventDefault(); res(); } };
      tap.on(document, 'click', start);
      tap.on(document, 'keydown', (e: KeyboardEvent) => { if (['Enter', ' ', 'ArrowRight'].includes(e.key)) start(e); });
      quiet(nextButton().then(res));
    });
    tap.stop();
    waiting = false;
    root.classList.remove('is-waiting');
    below.innerHTML = '';
    const first = data.steps.find((s) => s.type !== 'phase'), m = first?.type === 'present' ? data.moments[first.moment] : null;
    const same = (a: { who: string; at?: number }[]) => a.map((x) => `${x.who} ${x.at}`).sort().join();
    greeting = !!m && m.set === data.cover.set && same(m.actors) === same(data.cover.actors ?? []);
    if (greeting) scene = sceneOf(0).key;
  }

  preloadCues([...Object.values(data.audio), ...Object.values(data.keeper).flat()]);
  (async () => {
    for (;;) {
      run = new Run();
      next = at + 1;
      reset();
      try {
        if (waiting) await begin();
        const s = data.steps[at];
        // (at the end of a step the picture has gone white already; after Skip or Back it does so quickly now)
        if (s?.type !== 'phase' && moves(at)) {
          if (!white && !cover) await whiteOut(130);
          art.rain(false);
          scene = sceneOf(at).key;
        }
        paintAhead();
        await (s ? RUN[s.type](s) : finish());
        if (s.type !== 'phase') {
          played.add(at);
          jumped = false;
          if (moves(next)) await whiteOut();
        }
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
