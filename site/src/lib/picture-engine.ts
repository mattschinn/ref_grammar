// Client runtime for picture lessons: a step machine over one stage (the
// canvas stage in stage/stage.ts, pencil + watercolour, plus an HTML overlay
// for bubbles).
//
// Two ways to answer:
// - Word tiles (drag mode): drag a tile into the empty bubble, or tap it.
// - The spelling board (type mode): letter tiles on a wooden rack, spelled
//   out on a game-board strip (BOARD_LOOK 'tiles'; the round-2 felt letter
//   board is kept as 'felt'). The rack holds the letters the answer needs "and
//   then some" (the bare letter beside each accented one, and a few strays).
//   Drag or tap them into the board's squares; a physical keyboard works too.
//   Wrong letters pop back out; right ones stay put, a little off-kilter.
//
// Drops are forgiving: a word tile counts as dropped if it lands anywhere on
// the picture, and a letter tile goes to the nearest square within reach.
//
// People walk on and off with the lab's procedural walk (via the stage).
// Deciding customers think in a slot-machine thought bubble.
//
// A speech bubble whose line uses a verb frame (a word's or the pattern's
// `frame:`, or a line's override) shows that frame's face icon at its leading
// edge. The icons are drawn at build time (picture-lessons.ts, frame-faces.ts).
// When the speaker is the frame's subject, the stage also acts it: the frame's
// face, colour and body language (planning/lessons-plan.md §15). The go-ahead
// order sentence is pondered first (arms crossed) while the customer decides.

import { coneIcon } from './scene-art';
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

/* ---------------------------------------------------------- letters */

const PUNCT = /[!?.,;:"“”‘’'¡¿…·\-]/;
/** The board's letters are capitals; compare by NFC capital. */
const cap = (s: string) => s.normalize('NFC').toUpperCase();
const baseOf = (c: string) => c.normalize('NFD')[0];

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
  const stage = root.querySelector<HTMLElement>('.pl-stage')!;
  const host = stage.querySelector<HTMLElement>('.pl-svg')!;
  const overlay = stage.querySelector<HTMLElement>('.pl-overlay')!;
  const below = root.querySelector<HTMLElement>('.pl-below')!;
  const barFill = root.querySelector<HTMLElement>('.pl-bar-fill')!;
  const rootsHost = root.querySelector<HTMLElement>('.pl-roots')!;
  const muteBtn = root.querySelector<HTMLButtonElement>('.pl-mute')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const W_ = (id: string) => data.words[id];
  const flavorWords = Object.values(data.words).filter((w) => w.kind === 'flavor');
  const art = createStage(host, { menu: flavorWords.map((w) => w.form) });
  stage.classList.add('is-canvas');
  if (new URLSearchParams(location.search).get('log') === '1') (window as any).plStage = art; // for poking at the stage from the console
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, reduce ? Math.min(ms, 350) : ms));
  /** Every capital letter the lesson's words use: the pool for stray letters in the tray. */
  const LESSON_TEXT = [...cap(Object.values(data.words).map((w) => w.form).join('') + (data.pattern?.form ?? ''))].filter((c) => /\p{L}/u.test(c));
  const ALPHABET = [...new Set(LESSON_TEXT)];
  /** A tile's point value: the rarer the letter in this lesson's words, the more it's worth (1–5). */
  const LETTER_COUNT = LESSON_TEXT.reduce((m, c) => m.set(c, (m.get(c) ?? 0) + 1), new Map<string, number>());
  const points = (c: string) => { const n = LETTER_COUNT.get(c) ?? 0; return n >= 9 ? 1 : n >= 5 ? 2 : n >= 3 ? 3 : n >= 2 ? 4 : 5; };

  /* ----------------------------------------------------------- sound */
  let muted = localStorage.getItem('pl-mute') === '1';
  const syncMute = () => {
    muteBtn.textContent = muted ? '🔇' : '🔊';
    muteBtn.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on');
  };
  syncMute();
  muteBtn.addEventListener('click', () => {
    muted = !muted;
    localStorage.setItem('pl-mute', muted ? '1' : '0');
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
  const click = () => tone([1800], 0.018, 'square', 0.025); // a letter pressed into felt; a reel ticking past
  /** A character's line: their own voice, else the plain recording. No speaker: the plain one, else any character's. */
  const audioFor = (key: string, who?: string): string | undefined =>
    who
      ? data.audio[`${key}.${who}`] ?? data.audio[key]
      : data.audio[key] ?? CAST_IDS.map((c) => data.audio[`${key}.${c}`]).find(Boolean);
  function play(key: string, who?: string) {
    const url = audioFor(key, who);
    if (url && !muted) new Audio(url).play().catch(() => {});
  }
  const speakerBtn = (key: string, who?: string) =>
    audioFor(key, who) ? `<button class="pl-say" data-audio="${esc(key)}"${who ? ` data-who="${esc(who)}"` : ''} aria-label="Play">🔊</button>` : '';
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
    const bs = [...overlay.querySelectorAll<HTMLElement>('[data-ax]')];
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
    if (reduce || !movers.length) { paint({ set, actors: others }, title); return; }
    await art.walk(set, others, movers, title);
    await wait(120);
  }
  /** a framed line, spoken: the speaker acts it when they are its subject (§15) */
  const acts = (l: { who: string; frame: Frame | null | undefined; subject?: Subject }) =>
    l.frame && (l.subject ?? 'speaker') === 'speaker' ? art.act(l.who, l.frame) : Promise.resolve();

  /* ------------------------------------------------------- controls */
  function nextButton(label = '→'): Promise<void> {
    return new Promise((res) => {
      const b = document.createElement('button');
      b.className = 'pl-next';
      b.textContent = label;
      b.setAttribute('aria-label', 'Continue');
      b.addEventListener('click', () => { b.remove(); res(); }, { once: true });
      below.append(b);
      b.focus({ preventScroll: true });
    });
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
      const move = (ev: PointerEvent) => {
        if (!ghost && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 6) {
          ghost = src.cloneNode(true) as HTMLElement;
          ghost.classList.remove('is-placed', 'is-wrong');
          ghost.classList.add('pl-ghost');
          ghost.style.width = `${r.width}px`;
          ghost.style.height = `${r.height}px`;
          ghost.style.font = getComputedStyle(src).font; // the ghost lives outside the lesson's styles
          document.body.append(ghost);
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
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        over?.classList.remove('is-over');
        if (!ghost) { if (ev.type === 'pointerup') onTap(); return; }
        src.classList.remove('is-lifted');
        if (over) onDrop(over, ghost);
        else if (dz.onMiss) dz.onMiss(ghost);
        else flyBack(ghost, src);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    });
  }
  async function flyBack(ghost: HTMLElement, to: HTMLElement) {
    const r = to.getBoundingClientRect();
    ghost.style.transition = 'left .22s ease, top .22s ease';
    ghost.style.left = `${r.left}px`;
    ghost.style.top = `${r.top}px`;
    await wait(230);
    ghost.remove();
  }

  type DropResult = 'ok' | 'no' | 'keep';
  /**
   * Word tiles. Drag one onto the active `.pl-drop`, or tap it / press Enter.
   * onPick decides: 'ok' (tile is used up), 'no' (bounce back), 'keep' (accepted, stays available).
   */
  function tileBank(items: { key: string; label: string }[], onPick: (key: string) => Promise<DropResult> | DropResult) {
    const bank = document.createElement('div');
    bank.className = 'pl-bank';
    let busy = false;
    const handle = async (tile: HTMLButtonElement, ghost: HTMLElement | null) => {
      if (busy) return;
      busy = true;
      const res = await onPick(tile.dataset.key!);
      if (res === 'ok') {
        tile.classList.add('is-used');
        tile.disabled = true;
        ghost?.remove();
      } else {
        if (res === 'no') { shake(tile); bonk(); }
        if (ghost) await flyBack(ghost, tile);
      }
      busy = false;
    };
    for (const it of items) {
      const t = document.createElement('button');
      t.className = 'pl-tile';
      t.dataset.key = it.key;
      t.innerHTML = `<span class="pl-cl">${esc(it.label)}</span>`;
      // there is one blank at a time, so the whole picture is the drop zone
      draggable(t, '.pl-drop.is-active', () => !t.disabled && !busy, () => handle(t, null), (_o, ghost) => handle(t, ghost), { zone: (el) => el.closest('.pl-stage'), reach: 0 });
      bank.append(t);
    }
    below.append(bank);
    return bank;
  }

  /* ---------------------------------------------------- letter board */

  /**
   * The tray's letters, sorted like a letter box: enough to spell `base` plus
   * `need`, or `base` plus any of the `alts` (so a wrong order can really be
   * spelled); the bare letter beside each accented one; and a few strays.
   */
  function supplyFor(need: string, alts: string[] = [], base = '') {
    const letters = (s: string) => [...cap(s)].filter((c) => /\p{L}/u.test(c));
    const count = (cs: string[]) => cs.reduce((m, c) => m.set(c, (m.get(c) ?? 0) + 1), new Map<string, number>());
    const most = new Map<string, number>();
    for (const w of [need, ...alts]) for (const [c, k] of count(letters(w))) most.set(c, Math.max(most.get(c) ?? 0, k));
    const bag = letters(base);
    for (const [c, k] of most) for (let i = 0; i < k; i++) bag.push(c);
    for (const c of new Set(bag)) { const b = baseOf(c); if (b !== c && !bag.includes(b)) bag.push(b); }
    const strays = shuffle(ALPHABET.filter((c) => !bag.includes(c)));
    bag.push(...strays.slice(0, Math.max(3, Math.round(letters(base + need).length * 0.3))));
    return bag.sort((a, b) => baseOf(a).localeCompare(baseOf(b)) || a.localeCompare(b));
  }

  type Slot = { el: HTMLElement; want: string | null; tile: HTMLButtonElement | null; locked: boolean; free: boolean };
  interface BoardSpec {
    /** Fixed rows spell a known answer (one slot per letter). A free row takes up to `free` letters, any word. */
    rows: ({ text: string } | { free: number })[];
    supply: string[];
    /** Free boards are submitted with the bell. Return true when the board is done. */
    onSubmit?: (freeText: string) => Promise<boolean> | boolean;
  }
  /** A felt letter board and its tray of letters. Resolves when the answer is up. */
  function letterBoard(spec: BoardSpec) {
    return new Promise<void>((resolve) => {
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
            slots.push({ el: s, want: null, tile: null, locked: false, free: true });
          }
        } else {
          for (const word of row.text.split(/\s+/)) {
            const wd = document.createElement('span');
            wd.className = 'pl-word';
            for (const ch of word.normalize('NFC')) {
              const s = document.createElement('span');
              if (PUNCT.test(ch)) {
                s.className = 'pl-slot is-fixed';
                s.innerHTML = `<span class="pl-lt ${BOARD_LOOK === 'tiles' ? 'is-punct' : LT_CLASS} is-placed is-locked">${esc(ch)}</span>`;
              } else {
                s.className = 'pl-slot';
                slots.push({ el: s, want: cap(ch), tile: null, locked: false, free: false });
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
        bell.textContent = '🛎️';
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
          setTimeout(check, 320);
        }
      }
      function ghosts(all: boolean) {
        for (const s of fixed) {
          if (s.locked) continue;
          s.el.dataset.ghost = s.want!;
          if (!all) break;
        }
      }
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
          await wait(450);
          for (const s of fixed) if (s.tile && !s.locked) toTray(s.tile);
          if (misses >= 2) ghosts(misses >= 3);
          busy = false;
          return;
        }
        if (hasFree) {
          const text = free.map((s) => s.tile?.dataset.ch ?? '').join('');
          if (!text) { shake(board); busy = false; return; }
          const ok = await spec.onSubmit!(text);
          if (!ok) { busy = false; return; }
        }
        // done: every letter gives a little press, in reading order
        slots.forEach((s, i) => s.tile && setTimeout(() => pop(s.tile!), i * 40));
        document.removeEventListener('keydown', onKey);
        await wait(500 + slots.length * 40);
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
        draggable(t, '.pl-slot:not(.is-fixed):not(.is-locked)', () => !busy && !slots.find((x) => x.tile === t)?.locked, tap, async (target, ghost) => {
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
            else flyBack(ghost, t);
          },
        });
      }

      // a physical keyboard types too: a key picks its letter from the tray (the bare one first)
      const onKey = (e: KeyboardEvent) => {
        if (busy || e.ctrlKey || e.metaKey || e.altKey) return;
        if ((e.target as HTMLElement)?.closest?.('input, textarea')) return;
        if (e.key === 'Backspace') {
          const last = [...slots].reverse().find((s) => s.tile && !s.locked);
          if (last) { e.preventDefault(); toTray(last.tile!); click(); }
          return;
        }
        if (e.key === 'Enter' && bell) { e.preventDefault(); bell.click(); return; }
        if (e.key.length !== 1 || !/\p{L}/u.test(e.key)) return;
        const k = cap(e.key);
        const inTray = [...tray.querySelectorAll<HTMLButtonElement>('.pl-lt')];
        const t = inTray.find((x) => x.dataset.ch === k) ?? inTray.find((x) => baseOf(x.dataset.ch!) === baseOf(k));
        const s = nextEmpty();
        if (t && s) { e.preventDefault(); toSlot(t, s); }
      };
      document.addEventListener('keydown', onKey);
      bell?.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        tone([1320, 1980], 0.09, 'sine', 0.05);
        check();
      });

      // the bubble above stays blank while the board is up
      layout();
      (tray.querySelector('.pl-lt') as HTMLElement | null)?.focus({ preventScroll: true });
      // expose hinting for free rows (used by orders)
      (wrap as any).hintFree = (text: string) => {
        [...cap(text)].forEach((c, i) => { if (free[i]) free[i].el.dataset.ghost = c; });
      };
    });
  }
  const currentBoard = () => below.querySelector<HTMLElement>('.pl-boardwrap') as any;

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
      if (i < m.lines.length - 1) await wait(1900);
    }
    const exit = m.actors.filter((a) => a.exit);
    if (exit.length) {
      await wait(1500);
      clearOverlay();
      const end = actorsAt(m, m.lines.length - 1);
      const still = end.filter((a) => !exit.some((e) => e.who === a.who));
      await walk(m.set, still, exit.map((a) => { const now = end.find((x) => x.who === a.who)!; return { actor: { who: a.who, at: now.at, holds: now.holds }, from: now.at, to: OFF[a.exit!] }; }), altFor(m));
      paint({ set: m.set, actors: still }, altFor(m));
    }
    await nextButton();
  }

  async function bubbleDrill(s: any) {
    const m = data.moments[s.moment];
    const line = m.lines[s.blank];
    const answer = W_(line.say);
    paint({ set: m.set, actors: actorsAt(m, s.blank) }, altFor(m));
    clearOverlay();
    if (s.blank > 0) speech(m.lines[s.blank - 1].who, lineText(m.lines[s.blank - 1]), 'is-dim');
    const b = speech(line.who, '', 'is-blank');
    // the icon comes with the words: a blank bubble doesn't give the frame away
    const fill = () => {
      b.classList.remove('is-blank');
      b.innerHTML = lineText(line);
      layout();
      pop(b);
      ding();
      play(answer.id, line.who);
      void acts(line);
    };
    if (s.mode === 'drag') {
      b.innerHTML = '<span class="pl-drop is-active" aria-label="Empty speech bubble"></span>';
      layout();
      const opts: string[] = s.options ?? [answer.id, ...shuffle(Object.keys(data.words).filter((k) => k !== answer.id && W_(k).kind === answer.kind)).slice(0, 2)];
      await new Promise<void>((res) => {
        tileBank(shuffle(opts).map((k) => ({ key: k, label: W_(k).form })), (k) => {
          if (k !== answer.id) { shake(b); return 'no'; }
          fill();
          res();
          return 'ok';
        });
      });
    } else {
      b.innerHTML = '<span class="pl-wait" aria-hidden="true">…</span>';
      layout();
      await letterBoard({ rows: [{ text: answer.form }], supply: supplyFor(answer.form) });
      fill();
    }
    await wait(1300);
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
      n.textContent = `👂 ${w.note}`;
      below.append(n);
    }
    await nextButton();
  }

  async function flavorName(s: any) {
    const w = W_(s.flavor);
    paint({ set: 'card', flavor: s.flavor }, 'An ice cream cone. Which flavor?');
    clearOverlay();
    const t = nameTag('', 'is-blank');
    const fill = () => {
      t.classList.remove('is-blank');
      t.innerHTML = bubbleText(w);
      layout();
      pop(t);
      ding();
      play(w.id);
    };
    if (s.mode === 'drag') {
      t.innerHTML = '<span class="pl-drop is-active" aria-label="Empty name tag"></span>';
      layout();
      const opts: string[] = s.options ?? [w.id, ...shuffle(flavorWords.filter((f) => f.id !== w.id)).slice(0, 2).map((f) => f.id)];
      await new Promise<void>((res) => {
        tileBank(shuffle(opts).map((k) => ({ key: k, label: W_(k).form })), (k) => {
          if (k !== w.id) { shake(t); return 'no'; }
          fill();
          res();
          return 'ok';
        });
      });
    } else {
      t.innerHTML = '<span class="pl-wait" aria-hidden="true">…</span>';
      layout();
      await letterBoard({ rows: [{ text: w.form }], supply: supplyFor(w.form) });
      fill();
    }
    await wait(1300);
  }

  /**
   * The customer makes up their mind: flavours scroll through the thought
   * bubble like a slot machine, slow down, and stop. The one in the middle is
   * the decision. `ponder` are the near misses, shown just before it lands.
   */
  async function deliberate(customer: string, ponder: string[], target: string) {
    const th = thought(customer);
    const inner = th.querySelector<HTMLElement>('.pl-thought-in')!;
    const pool = shuffle(flavorWords.map((w) => w.id).filter((f) => f !== target && !ponder.includes(f)));
    const fill = Array.from({ length: 7 }, (_, i) => pool[i % Math.max(1, pool.length)] ?? ponder[i % ponder.length]);
    const seq = [...fill, ...ponder, target, pool[0] ?? ponder[0]];
    const ti = seq.length - 2;
    inner.innerHTML = `<span class="pl-reel"><span class="pl-reel-strip">${seq.map((f, i) => `<span class="pl-reel-item" data-i="${i}">${coneIcon([f], 44)}</span>`).join('')}</span></span>`;
    layout();
    const strip = inner.querySelector<HTMLElement>('.pl-reel-strip')!;
    const win = inner.querySelector<HTMLElement>('.pl-reel')!;
    const items = [...strip.children] as HTMLElement[];
    const ih = items[0].offsetHeight || 50;
    const centre = (win.clientHeight - ih) / 2;
    const yFor = (i: number) => centre - i * ih;
    if (reduce) {
      strip.style.transform = `translateY(${yFor(ti)}px)`;
    } else {
      const anim = strip.animate([{ transform: `translateY(${yFor(0)}px)` }, { transform: `translateY(${yFor(ti)}px)` }], {
        duration: 2900, easing: 'cubic-bezier(.12,.62,.2,1)', fill: 'forwards',
      });
      // tick as each cone passes the middle
      let last = 0;
      const tick = () => {
        const m = new DOMMatrixReadOnly(getComputedStyle(strip).transform);
        const i = Math.round((centre - m.m42) / ih);
        if (i !== last) { last = i; click(); }
        if (anim.playState === 'running') requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      await anim.finished;
      strip.style.transform = `translateY(${yFor(ti)}px)`;
      anim.cancel();
    }
    items[ti].classList.add('is-chosen');
    th.classList.add('is-locked');
    tone([523, 659, 784], 0.08);
    await wait(1200);
    th.classList.add('is-gone');
    await wait(reduce ? 0 : 320);
    th.remove();
  }
  /** The decided thought, held still (the 💭 peek). */
  function decidedThought(customer: string, flavor: string) {
    const th = thought(customer);
    th.querySelector('.pl-thought-in')!.innerHTML = `<span class="pl-reel"><span class="pl-reel-strip"><span class="pl-reel-item is-chosen">${coneIcon([flavor], 44)}</span></span></span>`;
    th.classList.add('is-locked', 'is-still');
    layout();
    return th;
  }
  const sentence = (flavorId: string) => `${data.pattern!.form} ${W_(flavorId).form}`;

  /** The shopkeeper hands over a cone; the customer reacts. */
  async function serve(customer: ActorState, flavor: string, happy: boolean) {
    paint({ set: 'counter', actors: [{ ...KEEPER, pose: 'offer', holds: `cone:${flavor}` }, { ...customer, mood: 'happy' }] });
    await wait(800);
    paint({
      set: 'counter',
      actors: [{ ...KEEPER, mood: happy ? 'happy' : 'puzzled' }, { ...customer, pose: 'hold', holds: `cone:${flavor}`, mood: happy ? 'joy' : 'sad', look: happy ? 'right' : 'down' }],
    });
    happy ? ding() : bonk();
  }
  /** A served customer walks off with their cone. */
  async function leave(customer: ActorState, flavor: string) {
    await walk('counter', [KEEPER], [{ actor: { who: customer.who, at: customer.at, holds: `cone:${flavor}`, mood: 'joy' }, from: customer.at, to: OFF.left }]);
    paint({ set: 'counter', actors: [KEEPER] }, 'The shopkeeper, waiting for the next customer');
  }
  /** The next customer walks up to the cabinet. */
  async function arrive(customer: string) {
    clearOverlay();
    await walk('counter', [KEEPER], [{ actor: { who: customer, at: CUSTOMER_AT }, from: OFF.left, to: CUSTOMER_AT }], 'A customer comes in');
  }

  async function orderListen(s: any) {
    const cust: ActorState = { who: s.customer, at: CUSTOMER_AT, look: 'up-right', mood: 'think' };
    await arrive(s.customer);
    paint({ set: 'counter', actors: [KEEPER, cust] }, 'A customer at the cabinet, thinking');
    clearOverlay();
    // the go-ahead line is pondered before it's said: arms crossed while the reel spins
    if (data.pattern?.frame === 'go-ahead') art.ponder(s.customer);
    await deliberate(s.customer, s.ponder, s.flavor);
    const calm: ActorState = { ...cust, look: 'right', mood: 'happy' };
    const draw = (pickable: boolean) => {
      paint({ set: 'counter', actors: [KEEPER, calm], pickable }, 'A customer orders. Pick their tub.');
    };
    draw(true);
    const b = speech(s.customer, `${patternIcon()}<span class="pl-cl">${esc(sentence(s.flavor))}</span>${speakerBtn('pattern-' + s.flavor, s.customer)}`);
    pop(b);
    play('pattern-' + s.flavor, s.customer);
    void acts({ who: s.customer, frame: data.pattern?.frame });
    stage.classList.add('is-picking');
    const cue = document.createElement('p');
    cue.className = 'pl-note';
    cue.textContent = '👆 🍨';
    cue.setAttribute('aria-label', 'Tap the tub they asked for');
    below.append(cue);
    await new Promise<void>((res) => {
      let busy = false;
      const pick = async (f: string) => {
        if (busy) return;
        busy = true;
        stage.classList.remove('is-picking');
        const right = f === s.flavor;
        await serve(calm, f, right);
        if (right) {
          stage.removeEventListener('click', onClick);
          stage.removeEventListener('keydown', onKey);
          res();
          return;
        }
        await wait(1500);
        draw(true);
        stage.classList.add('is-picking');
        busy = false;
      };
      const onClick = (e: Event) => {
        const t = (e.target as Element).closest<SVGGElement>('.ry-tub');
        if (t) pick(t.dataset.flavor!);
      };
      const onKey = (e: KeyboardEvent) => {
        const t = (e.target as Element).closest<SVGGElement>('.ry-tub');
        if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(t.dataset.flavor!); }
      };
      stage.addEventListener('click', onClick);
      stage.addEventListener('keydown', onKey);
    });
    await wait(1300);
    cue.remove();
    await leave(calm, s.flavor);
  }

  async function orderSay(s: any) {
    const cust: ActorState = { who: s.customer, at: CUSTOMER_AT, look: 'up-right', mood: 'think', you: true };
    const calm: ActorState = { ...cust, look: 'right', mood: 'happy' };
    await arrive(s.customer);
    paint({ set: 'counter', actors: [KEEPER, cust] }, 'You are the customer, deciding');
    clearOverlay();
    if (data.pattern?.frame === 'go-ahead') art.ponder(s.customer);
    await deliberate(s.customer, s.ponder, s.flavor);
    /** the order, said (whichever flavour it names): the customer acts its frame, and the keeper serves once the beat is over */
    const sayIt = (flavor: string) => {
      play('pattern-' + flavor, s.customer);
      return Promise.all([acts({ who: s.customer, frame: data.pattern?.frame }), wait(700)]);
    };
    const frameTokens = data.pattern!.form.split(/\s+/);

    const peekBtn = () => {
      const peek = document.createElement('button');
      peek.className = 'pl-peek';
      peek.textContent = '💭';
      peek.setAttribute('aria-label', 'What did I decide?');
      peek.addEventListener('click', async () => {
        const th = decidedThought(s.customer, s.flavor);
        await wait(1400);
        th.remove();
        layout();
      });
      below.append(peek);
      return peek;
    };

    if (s.mode === 'drag') {
      for (;;) {
        paint({ set: 'counter', actors: [KEEPER, calm] }, 'Your turn to order');
        clearOverlay();
        const b = speech(s.customer, '', 'is-blank is-you');
        const peek = peekBtn();
        b.innerHTML = '<span class="pl-said"></span><span class="pl-drop is-active" aria-label="Next word"></span>';
        layout();
        const saidEl = b.querySelector<HTMLElement>('.pl-said')!;
        const items = [
          ...frameTokens.map((t, i) => ({ key: `frame:${i}`, label: t })),
          { key: s.flavor, label: W_(s.flavor).form },
          ...(s.distractors ?? []).map((k: string) => ({ key: k, label: W_(k).form })),
        ];
        const said = await new Promise<string>((res) => {
          let idx = 0;
          tileBank(shuffle(items), (k) => {
            if (idx < frameTokens.length) {
              if (k !== `frame:${idx}`) { shake(b); return 'no'; }
              if (idx === 0) b.insertAdjacentHTML('afterbegin', patternIcon()); // the line now uses the frame
              saidEl.innerHTML += `<span class="pl-cl">${esc(frameTokens[idx])}</span> `;
              idx++;
              layout();
              return 'ok';
            }
            if (W_(k)?.kind !== 'flavor') { shake(b); return 'no'; }
            saidEl.innerHTML += `<span class="pl-cl">${esc(W_(k).form)}</span>`;
            b.querySelector('.pl-drop')?.remove();
            layout();
            res(k);
            return 'ok';
          });
        });
        b.classList.remove('is-blank');
        layout();
        pop(b);
        peek.remove();
        below.querySelector('.pl-bank')?.remove();
        await sayIt(said);
        const right = said === s.flavor;
        await serve(calm, said, right);
        if (right) break;
        await wait(1200);
        await nextButton('↻');
      }
    } else {
      // the letter board: the frame on the top row, the flavour in a free row below, then ring the bell
      paint({ set: 'counter', actors: [KEEPER, calm] }, 'Your turn to order');
      clearOverlay();
      let b = speech(s.customer, '<span class="pl-wait" aria-hidden="true">…</span>', 'is-blank is-you');
      const peek = peekBtn();
      const decoy = s.ponder[s.ponder.length - 1];
      const maxLen = Math.max(...flavorWords.map((w) => [...w.form].length)) + 2;
      let tries = 0;
      let said = '';
      await letterBoard({
        rows: [{ text: data.pattern!.form }, { free: maxLen }],
        supply: supplyFor(W_(s.flavor).form, [W_(decoy).form], data.pattern!.form),
        onSubmit: async (text) => {
          const f = flavorWords.find((w) => cap(w.form) === text);
          clearOverlay();
          if (!f) {
            // the shopkeeper didn't catch that
            paint({ set: 'counter', actors: [{ ...KEEPER, mood: 'puzzled' }, calm] });
            b = speech(s.customer, `${patternIcon()}<span class="pl-cl">${esc(data.pattern!.form)} ${esc(text.toLowerCase())}?</span>`, 'is-you is-dim');
            bonk();
            if (++tries >= 2) currentBoard()?.hintFree(W_(s.flavor).form);
            await wait(1300);
            paint({ set: 'counter', actors: [KEEPER, calm] });
            clearOverlay();
            b = speech(s.customer, '<span class="pl-wait" aria-hidden="true">…</span>', 'is-blank is-you');
            return false;
          }
          said = f.id;
          b = speech(s.customer, `${patternIcon()}<span class="pl-cl">${esc(sentence(f.id))}</span>`, 'is-you');
          pop(b);
          await sayIt(f.id);
          const right = f.id === s.flavor;
          await serve(calm, f.id, right);
          if (right) return true;
          // the wrong cone: sad, but the board is still up: fix the flavour and ring again
          if (++tries >= 2) currentBoard()?.hintFree(W_(s.flavor).form);
          await wait(1600);
          paint({ set: 'counter', actors: [KEEPER, calm] });
          clearOverlay();
          b = speech(s.customer, '<span class="pl-wait" aria-hidden="true">…</span>', 'is-blank is-you');
          return false;
        },
      });
      peek.remove();
      void said;
    }
    await wait(1300);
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
    rootsHost.hidden = true;
    stage.hidden = false;
  }

  async function phase(s: any) {
    paint({ set: 'card' });
    clearOverlay();
    const p = document.createElement('div');
    p.className = 'pl-phase';
    p.innerHTML = `<span class="pl-phase-icon" aria-hidden="true">${s.icon}</span><span class="pl-phase-label">${esc(s.label)}</span>`;
    overlay.append(p);
    pop(p);
    await nextButton();
  }

  async function finish() {
    const S = SPOTS.street;
    clearOverlay();
    const pair: ActorState[] = [
      { who: 'fox', at: S.left, pose: 'up', mood: 'joy', look: 'right', holds: 'cone:strawberry+mint+mango' },
      { who: 'raccoon', at: S.right, pose: 'wave', mood: 'joy', look: 'left' },
    ];
    await walk('street', [], [
      { actor: { who: 'fox', at: S.left, holds: 'cone:strawberry+mint+mango', mood: 'joy' }, from: OFF.left, to: S.left },
      { actor: { who: 'raccoon', at: S.right, mood: 'joy' }, from: OFF.right, to: S.right },
    ]);
    paint({ set: 'street', actors: pair }, 'Lesson complete');
    const p = document.createElement('div');
    p.className = 'pl-phase is-done';
    p.innerHTML = `<span class="pl-phase-icon" aria-hidden="true">🎉</span>`;
    overlay.append(p);
    pop(p);
    tone([523, 659, 784, 1046], 0.1);
    try {
      const done = new Set(JSON.parse(localStorage.getItem('pl-done') || '[]'));
      done.add(data.id);
      localStorage.setItem('pl-done', JSON.stringify([...done]));
    } catch {}
    const nav = document.createElement('div');
    nav.className = 'pl-finish';
    nav.innerHTML =
      (data.next ? `<a class="pl-next-lesson" href="${esc(data.next.href)}">${esc(data.next.title)} →</a>` : '') +
      `<a href="${esc(data.base)}lessons/">All lessons</a><button class="pl-again">↻ Again</button>`;
    below.append(nav);
    nav.querySelector('.pl-again')!.addEventListener('click', () => location.reload());
  }

  const RUN: Record<string, (s: any) => Promise<void>> = {
    phase, present, bubble: bubbleDrill, 'flavor-meet': flavorMeet, 'flavor-name': flavorName,
    'order-listen': orderListen, 'order-say': orderSay, roots,
  };

  (async () => {
    const total = data.steps.length;
    // ?step=N starts at step N (0-based): for checking a step without playing up to it
    const from = Math.min(total - 1, Math.max(0, Number(new URLSearchParams(location.search).get("step")) || 0));
    for (let i = from; i < total; i++) {
      below.innerHTML = '';
      barFill.style.width = `${(i / total) * 100}%`;
      root.dataset.step = String(i);
      await RUN[data.steps[i].type](data.steps[i]);
    }
    below.innerHTML = '';
    barFill.style.width = '100%';
    root.dataset.step = 'finish';
    await finish();
  })();
}
