// The canvas stage for picture lessons (planning/lessons-plan.md §15): the
// lab's animals on a pencil-outline, watercolour-fill set, drawn frame by frame
// at a low rate (6–12 fps, default 8), like cels on twos or threes.
//
// Grown out of the one-scene prototype (stage-test.ts) and its performance
// rules (§15, "Performance rules for the stage"):
// - a set is recorded through a pencil Recorder and painted ONCE into two
//   bitmaps, a back layer and a front layer (the counter's cabinet, which hides
//   the keeper's legs); painted sets are kept (a few, LRU) so lessons that go
//   back and forth between sets don't repaint them;
// - figure drawings live in a FrameCache; each actor plays a "clip" (a list of
//   held drawings built once when its state changes, never per tick); a held
//   pose is one drawing per boil state, and a walk is 8–16 drawings;
// - line boil cycles three fixed states; each tick repaints only the union of
//   the boxes that changed; the loop stops while the tab is hidden;
// - three things don't wait for that tick: a walker's next drawing (WALK_FPS a second), a
//   speaking mouth (mouth(): only the speaker is redrawn, one kept drawing per mouth), and
//   whatever moves smoothly (glide(): the picture sliding, ice creams in the air);
// - show() and walk() draw at once, so a bubble put up after them never comes before its speaker;
// - pixel density is capped by a quality setting (1.5 / 1 / 0.7): phones start
//   Sharp, desktops Normal, and a device that can't keep up steps down by itself
//   (the first few cache-miss drawings are timed against a budget) and
//   remembers it.
//
// Everybody smiles gently at rest, and a state can ask for another face (lab-extras.ts).
// A framed line spoken by its subject is ACTED (§15): the
// frame's face, its saturation eased in and out on the speaker only, and its body
// language (go-ahead: ponder with arms crossed, then resolve with the hand on the
// hip and the fist pumping; end-up: a shrug; get-oneself: a small jostle; get: a
// hand held out). The
// mapping frame → face lives in frame-faces.ts; frame → body here.
//
// Coordinates: the stage's callers (picture-engine.ts) work in the old scene
// space, 800 × 450; sets are drawn in set units, 1600 × 900 (sets.ts).
//
// Debug URL params: ?q=sharp|normal|fast, ?fps=6|8|12, ?log=1 (paint times).

import { makeGait } from '../../vendor/characters/lib/gait.js';
import { makeView, projectPose, newProjection, headTurn, drawFigure } from '../../vendor/characters/lib/figure.js';
import { makeIndividual, LOOKS } from '../../vendor/characters/lib/species.js';
import { twinkleAt, TWINKLE_SECONDS, EXPRESSIONS, SPEECH_MOUTHS } from '../../vendor/characters/lib/face.js';
import { Recorder, Pencil, PENCIL_DEFAULTS, FrameCache, drawFrame, boilState } from '../../vendor/characters/lib/pencil.js';
import { getWash } from '../../vendor/characters/lib/wash.js';
import * as PoseLib from '../../vendor/characters/lib/pose.js';
import { raise, turnBy } from '../../vendor/characters/lib/reactions.js'; // also adds its poses and faces to the lab's tables
import { FRAME_FACES, LESSON_LOOK, type Frame } from '../frame-faces';
import { SET_W, SET_H, GEOM, WORLD, PAN, drawBack, drawFront, drawOpenDoor, drawTreat, scoop, scoopAt, type SetName } from './sets';
import { parseTreat, SPRINKLE_COLOURS, type Treat } from './treat';
import { treatDensity } from './treat-art'; // also turns scene-art.ts's treat icons into pencil and watercolour
import { FACES, LIVE, dressed, type Face, type FaceLook } from './lab-extras'; // also adds our faces and walks to the lab's tables
import { CAST, LAB_POSE, LAB_VARIANT, LOOPING, MOOD_FACE, MOOD_POSE, POSE_ARM, type CastId, type CastMember } from './cast';
import { labCharacter } from './customise';

getWash(); // start compiling the watercolour shaders at once, so the first scene waits less

const { makePoser, POSES, DEFAULT_VARIANTS, POSE_JOINTS, between, screenTilt, drawing: fullDrawing } = PoseLib as any;
/** lab helper for walking with one arm held (lib/pose.js `carry`), when the vendored copy has it */
const carry: ((...a: any[]) => void) | undefined = (PoseLib as any).carry;

/* ------------------------------------------------------------------ types */

/** The old scene space the lesson engine works in. */
export const W = 800, H = 450;
const K = SET_W / W; // set units per scene unit

export type Look = 'left' | 'right' | 'up' | 'down' | 'center' | 'up-left' | 'up-right';
export interface ActorState {
  who: string;
  at: number;             // x, scene units
  pose?: string;          // a lesson pose (cast.ts LAB_POSE)
  mood?: string;          // cast.ts MOOD_POSE; other moods stand plainly
  look?: Look;
  holds?: string;         // a treat: 'cone:mint+mango' (treat.ts)
  you?: boolean;          // the learner plays this one (no effect on the drawing)
  size?: number;          // times the usual height (a big bunny holding a flavour), default 1
  smear?: string;         // a flavour id: ice cream round the mouth and on the cheeks
  centre?: 'cone';        // `at` is where the held cone goes, not the body
  face?: Face;            // else the mood's (cast.ts MOOD_FACE), else 'smile'
}
export type { Face };
export interface SceneSpec { set: SetName; actors?: ActorState[]; flavor?: string; pickable?: boolean }
/** x, y: where a speech bubble's tail points, above the head; head: the middle of the head, where thought puffs start */
export interface Anchors { anchors: Record<string, { x: number; y: number; headHalf: number; head: { x: number; y: number } }>; tag?: { x: number; y: number } }
/** rate: times the usual walking speed */
export type Mover = { actor: ActorState; from: number; to: number; rate?: number };

/* -------------------------------------------------------------- constants */

const QUALITY: Record<string, number> = { sharp: 1.5, normal: 1, fast: 0.7 };
const LEVELS = ['sharp', 'normal', 'fast'];
const BUDGET_MS = 24;          // a figure drawing (a cache miss) slower than this (median) means step down:
                               // a scene change can draw three at once, inside one 125 ms tick at 8 fps
const BASE_S = 3.1;            // set units per world unit (lib/gait.js units) for a figure at k = 1
const CONE_K = 0.78;           // held cones are one size, whoever holds them…
const coneScale = (a: { size: number; last: ActorState | null }) => CONE_K * a.size * (a.last?.centre ? 1.7 : 1 + 0.35 * Math.min(1, Math.max(0, a.size - 1)));   // …except in a big picture, where the cone is the point
const FIGURE_PX = 26e6;        // pixels of figure drawings kept (about 100 MB): big bunnies are big bitmaps
const KEEP = 9;                // painted sets kept: the shop, the street, the boardwalk, and plain paper in each flavour's colours
const GAP = 200;               // set units kept between people walking in a line
const EPS = 0.18;              // camera elevation, rad
/**
 * How much faster than its gait everybody walks: the one dial for every walk (author, 2026-12-29:
 * "about 30% faster"). Part of it is longer steps, the rest quicker ones, and the ground covered
 * always follows from the two, so feet don't slide.
 */
const WALK_SPEED = 1.3;
const WALK_REACH = 1 + (WALK_SPEED - 1) * 0.35;
const WALK_FPS = 12;           // drawings a second while walking
const PHI_WALK = 0.5;          // a walk is seen nearly side-on…
const PHI_TURN = 0.8;          // …a turn passes through here…
const PHI_3Q = 64 * Math.PI / 180;   // …to the three-quarter view (the right arm nearest)
const PHI_SWEEP = 0.6;         // "after you" is seen more from the side: the arm swept forward foreshortens to nothing at three-quarter view
const TURN_MIN = 0.3;          // a facing change bigger than this gets a breakdown drawing
const LOOK_HEAD = 0.6;         // how far a standing head turns toward the viewer (0…1)
const SAY = 2.6, EASE = 0.375; // a framed line's acted beat, and its colour easing

/** every face an actor can wear: the lesson's own (FACES), then the frames' (frame-faces.ts), which are the lab's by name */
const EXPR: FaceLook[] = [...Object.values(FACES), { expr: 'resolute' }, { expr: 'content' }, { expr: 'resigned' }];   // (get's face, site-big, is one of the lesson's own)
/** a face that blinks as it appears, with its eyes shut: face index → index of its shut-eyed twin */
const SHUT = new Map<number, number>();
EXPR.slice().forEach((e, i) => { if (e.blink) SHUT.set(i, EXPR.push({ ...e, lids: -1 }) - 1); });
const BLINK = 0.3;             // how long a blink stays shut, seconds
const FACE_IX = Object.fromEntries(Object.keys(FACES).map((f, i) => [f, i])) as Record<Face, number>;
const X_SMILE = FACE_IX.smile, X_BIG = FACE_IX['big-smile'];
const exprIndex = (labFace: string) => Math.max(0, EXPR.findIndex((e) => e.expr === labFace));
/** the face a state asks for */
const faceOf = (s: { face?: Face; mood?: string }) => FACE_IX[s.face ?? MOOD_FACE[s.mood ?? ''] ?? 'smile'] ?? X_SMILE;

/** frame → the body that acts it (the face and saturation come from frame-faces.ts) */
const FRAME_BODY: Record<Frame, { pose: string }> = {
  'go-ahead': { pose: 'hip-and-pump' },
  'end-up': { pose: 'shrug' },
  'get-oneself': { pose: 'jostle' },
  get: { pose: 'reach-out' }, // an open hand toward whoever it is for (a stand-in, like its face)
  'got-me': { pose: 'jostle' }, // as pleased as with something they got themselves
};

/** the sets with a shop counter, which the keeper stands behind */
const SHOP = (s: SetName | null) => s === 'counter' || s === 'aisle';

const STAND_GAIT = { hipAmp: 0, kneeAmp: 0, ankleAmp: 0, armSwing: 0, elbowSw: 0, pelvRot: 0, list: 0, sway: 0, bounce: 0, lean: 0, stepW: 3, armOut: 9, elbow: 14 };

/* --------------------------------------------------------------- drawings */

/** a pose's variant: the chosen one, else the lab default, else the first */
function variantOf(pose: string, v?: string) {
  const P = POSES[pose] ?? POSES.stand;
  return P.variants[v ?? DEFAULT_VARIANTS[pose]] ?? P.variants[DEFAULT_VARIANTS[pose]] ?? Object.values(P.variants)[0];
}
const hasPose = (p: string) => !!POSES[p];
const standDrawing = () => variantOf('stand').frames[0];

/** ids for drawing objects (lab drawings are stable objects; derived ones are memoised) */
const DRAW_ID = new WeakMap<object, number>();
let nextDrawId = 1;
const idOf = (d: object) => { let i = DRAW_ID.get(d); if (!i) DRAW_ID.set(d, (i = nextDrawId++)); return i; };
const DERIVED = new Map<string, any>();
/** mirror a drawing (facing left, so the arm that acts stays nearest the camera), tip the head, give one hand a held arm */
function derive(d: any, o: { mirror?: boolean; nod?: number; hold?: { side: 'R' | 'L'; arm: any } | null }) {
  if (!o.mirror && !o.nod && !o.hold) return d;
  const key = `${idOf(d)}|${o.mirror ? 1 : 0}|${o.nod ?? 0}|${o.hold ? o.hold.side + idOf(o.hold.arm) : ''}`;
  let r = DERIVED.get(key);
  if (r) return r;
  r = { ...d, R: d.R, L: d.L };
  if (o.hold) r[o.hold.side] = o.hold.arm;
  if (o.mirror) { const R = r.R; r.R = r.L; r.L = R; r.tilt = -r.tilt; r.side = -r.side; r.twist = -r.twist; if (r.turn) r.turn = -r.turn; }
  if (o.nod) r.nod = (r.nod ?? 0) + o.nod;
  DERIVED.set(key, r);
  return r;
}

/** facing for a look: the camera orbit, whether drawings mirror, and a head tip */
function facing(look: Look | undefined, keeper: boolean) {
  const turn = keeper ? 0.45 : Math.PI / 2 - PHI_3Q; // the keeper turns less, toward a customer
  switch (look) {
    case 'right': return { phi: Math.PI / 2 - turn, mirror: false, nod: 0 };
    case 'up-right': return { phi: Math.PI / 2 - turn, mirror: false, nod: -12 };
    case 'left': return { phi: Math.PI / 2 + turn, mirror: true, nod: 0 };
    case 'up-left': return { phi: Math.PI / 2 + turn, mirror: true, nod: -12 };
    case 'down': return { phi: Math.PI / 2, mirror: false, nod: 16 };
    case 'up': return { phi: Math.PI / 2, mirror: false, nod: -12 };
    default: return { phi: Math.PI / 2, mirror: false, nod: 0 };
  }
}

/** the lab's held arm (a fist at chest height: the hold-close arm), for a hand with a prop */
const HOLD_POSE = 'hold-close';
// the lab exports it as a partial arm; fill in the rest of an arm's fields the way drawing() does
const HOLD_ARM = (PoseLib as any).HOLD_ARM ? fullDrawing({ R: (PoseLib as any).HOLD_ARM }).R : null;
/** the same arm held well out to the side, for a cone that is the middle of the picture (centre: 'cone'): three scoops stand clear of the face */
const SHOW_ARM = fullDrawing({ R: { up: [14, 52], fore: [84, 74], reach: 1.35, hand: 'fist' } }).R;
const other = (s: 'R' | 'L'): 'R' | 'L' => (s === 'R' ? 'L' : 'R');
/**
 * Where a held cone goes in a pose (before mirroring): a gripping hand holds it as
 * posed; otherwise the arm the pose doesn't act with takes the held arm.
 */
function holding(pose: string, centre?: string): { prop: 'R' | 'L'; hold: { side: 'R' | 'L'; arm: any } | null } {
  if (centre && !(POSE_ARM[pose] && !POSE_ARM[pose].grips)) return { prop: 'R', hold: { side: 'R', arm: SHOW_ARM } };
  const pa = POSE_ARM[pose];
  if (pa?.grips) return { prop: pa.arm, hold: null };
  const side = pa ? other(pa.arm) : 'R';
  return { prop: side, hold: HOLD_ARM ? { side, arm: HOLD_ARM } : null };
}

/* ------------------------------------------------------------------ clips */

const WALK = 0, POSE = 1;
type Draw = { kind: number; t: number; d: any; phi: number; mirror: boolean; prop: 'R' | 'L' | null };
type Entry = { draw: number; x: number; expr: number; sat: number; tw: number; t1: number; keys: string[] | null; sq: number; far: Far | null };   // sq: how squashed the top scoop is
/** walking off into the picture: smaller (k), higher up (up, set units), fainter (a), and cut off by the door's opening */
type Far = { k: number; up: number; a: number; door: boolean };
type Actor = {
  who: string; cast: CastMember; head: any; hue: number; k: number; size: number; smear: string; behind: boolean;
  org: number;                       // where in the room (WORLD) their x is counted from: a set's own left edge
  last: ActorState | null;           // the state last asked for
  walk: any; pace: number; stand: any; poser: any; view: any; PP: any; Pj: any; PjP: any;
  draws: Draw[]; drawIx: Map<string, number>;
  clip: Entry[]; start: number; ei: number; satTo: number; holds: string; treat: Treat | null;
  loopAt: number; loopEnd: number;   // a looping clip goes from loopEnd (seconds) back to entry loopAt; 0 = plays once
  leaving: boolean;                  // walking off on their own: scenes shown meanwhile leave them be
  sig: string; phi: number; sp: number; mirror: boolean; x: number; gone: boolean; uid: number; placed: number;
  waits: { t: number; res: () => void }[];
  // tick state
  /** the speaking mouth (null: at rest); until: when a closing one is back at rest; quick: redrawn as soon as the clip moves on, not at the next tick */
  mouth: Mouth | null; until: number; quick: boolean; hot: boolean; pfar: Far | null;
  key: string; f: any; dx: number; pdx: number; bx0: number; by0: number; bx1: number; by1: number; shadow: number[];
};

/** a talking mouth: a name in the lab's SPEECH_MOUTHS (lib/face.js), as given by lib/visemes.js mouthAt() */
export type Mouth = 'shut' | 'tuck' | 'narrow' | 'wide' | 'mid' | 'open' | 'round' | 'tight' | 'tongue';

export interface Stage {
  /** show a scene: the set, and everyone in it in their (new) state; returns where bubbles point. It is on the canvas when this returns. */
  show(spec: SceneSpec, title?: string): Anchors;
  /** walk people on, off or along; `others` stand still. Resolves when everyone has arrived; nobody waits for those walking off, unless they are the only ones. */
  walk(set: SetName, others: ActorState[], movers: Mover[], title?: string): Promise<void>;
  /**
   * From the counter past its right-hand end, in one shot: the picture moves along with
   * the walker (set units `to` are the aisle's) and ends on the set 'aisle'. `others` are
   * the aisle's other actors; whoever else was at the counter is left behind.
   */
  follow(who: string, others: ActorState[], to: number): Promise<Anchors>;
  /** from the street into the shop: they walk up to the door one after another, it opens, and they go in. Resolves when the last is inside; they are gone then. */
  enter(whos: string[], title?: string): Promise<void>;
  /** one person walks along to `to` (scene units) in front of whoever is there, and stands there looking `look`; what they hold comes along. Up to the counter and back, for instance. */
  stroll(who: string, to: number, look?: Look): Promise<void>;
  /**
   * `from` gives the ice cream they hold to `to`: they turn to each other, `from` holds it out, it
   * passes across, and `to` has it (pose: 'hold'). They should stand about 90–140 scene units apart.
   */
  handOver(from: string, to: string): Promise<void>;
  /** two people who each hold an ice cream change them: they turn to each other, hold them out, and the two cross in the air. `by`: someone who sees to it, who reaches out too. */
  swap(a: string, b: string, by?: string): Promise<void>;
  /**
   * Draw this person with a talking mouth instead of their face's own, whatever else they are
   * doing; null: at rest again (a mouth that was open closes over one short drawing first).
   * Call it as often as the mouth changes (lib/visemes.js mouthAt(), 12 a second): the speaker
   * alone is redrawn, on the next screen frame. Unknown people and mouths are ignored.
   */
  mouth(who: string, m: Mouth | null): void;
  /** sprinkles raining down over the whole picture, until false */
  rain(on: boolean): void;
  /** everyone as they now stand, walks and hand-overs included */
  states(): ActorState[];
  /** seconds until the last walker has stopped or is gone (0: nobody is walking) */
  left(): number;
  /** paint sets that are coming up, whenever nothing is moving, so that a scene change doesn't wait for them */
  preload(sets: { set: SetName; flavor?: string }[]): void;
  /** a big smile, and with 'hop' (the default) two hops; resolves when they have landed (the smile stays until their next state). The keeper only ever smiles. */
  cheer(who: string, how?: 'hop' | 'smile'): Promise<void>;
  /** everyone hops, slightly out of step */
  cheerAll(whos: string[]): Promise<void>;
  /** a scoop falls onto the treat they hold, which becomes `treat` (its last flavour is the one that falls) */
  plop(who: string, treat: string): Promise<void>;
  /** the first beat of the go-ahead frame, before the line: arms crossed, still facing as before */
  ponder(who: string): void;
  /** act a framed line by its subject; resolves when the line's beat is over (the body then eases back). The keeper only smiles. */
  act(who: string, frame: Frame): Promise<void>;
  /** the tub buttons (counter, when pickable) */
  tubs(): HTMLElement[];
  /** jump every clip to its end (covers, reduced motion) */
  settle(): void;
  /** resolves when the set's lettering has its fonts: wait for it before snapshot() */
  ready(): Promise<void>;
  /** the current picture as a canvas (cover export) */
  snapshot(): HTMLCanvasElement;
}

/* ================================================================== stage */

export function createStage(host: HTMLElement, opts: { menu?: string[] } = {}): Stage {
  const q = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const log = q.get('log') === '1';
  let fps = Number(q.get('fps')) || 8; if (![6, 8, 12].includes(fps)) fps = 8;
  const small = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, innerWidth) < 700;
  let stored: string | null = null;
  try { stored = localStorage.getItem('pl-stage-q'); } catch {}
  let quality = q.get('q') && QUALITY[q.get('q')!] ? q.get('q')! : stored && QUALITY[stored] ? stored : small ? 'sharp' : 'normal';
  const pinned = !!q.get('q');

  /* DOM: the canvas and a layer for tub buttons, under whatever is there already (the lesson's cover, until the caller takes it away) */
  const cv = document.createElement('canvas');
  cv.className = 'stg-canvas';
  cv.setAttribute('role', 'img');
  const hits = document.createElement('div'); hits.className = 'stg-hits';
  host.prepend(cv, hits);
  const ctx = cv.getContext('2d')!;
  const N = (n: number) => n / K; // set units → scene units

  /* drawing state */
  let Wpx = 0, U = 1, dpr = 1, cw = 0, chh = 0;
  let set: SetName | null = null, flavor = '', pickable = false;
  let cam = 0;                   // while the picture moves along: how far it still is from the set's own view (set units, negative = to its left)
  const org = () => (set ? WORLD[set].x : 0);
  const figPen = new Pencil({ dpr: 1, opts: { ...PENCIL_DEFAULTS, ...LOOKS.watercolour.pencil } }), rec = new Recorder();
  const cache = new FrameCache(144);
  const HT = { psi: 0, gaze: 0, faceDrop: 0 };
  const FIG: any = { params: null, head: null, hue: 0, sat: 1, expression: 'neutral', faceLook: LESSON_LOOK, twinkle: 0, blink: 0, psi: 0, gaze: 0, faceDrop: 0, hands: null };
  const RO: any = { scale: 1, boil: 0, flick: 0, shadow: null };
  const actors: Actor[] = [];
  let nextUid = 1;
  let full = true;

  /* painted sets, kept */
  type Painted = { key: string; paint: string; back: HTMLCanvasElement; front: any; lettered: boolean };
  const painted: Painted[] = [];
  let cur: Painted | null = null;

  const setKey = (s: SetName, fl: string) => `${WORLD[s].paint}|${['card', 'plain'].includes(WORLD[s].paint) ? fl : ''}|${cw}x${chh}|${dpr}`;
  function paintSet() { if (set && cw) cur = painting(set, flavor); }
  function painting(set: SetName, flavor: string): Painted {
    const world = WORLD[set], key = setKey(set, flavor);
    const pw = Math.round(world.w * U * dpr);   // the painting can be wider than the picture (the shop)
    const hit = painted.findIndex((p) => p.key === key);
    if (hit >= 0) { const p = painted[hit]; painted.splice(hit, 1); painted.unshift(p); return p; }
    const t0 = performance.now();
    const back = document.createElement('canvas'); back.width = pw; back.height = chh;
    const bctx = back.getContext('2d')!;
    const pen = new Pencil({ dpr });
    const S = BASE_S * U;
    const r = new Recorder();
    r.reset(dpr); r.scale(U, U); drawBack(r, set, { flavor: flavor || undefined });
    pen.begin(pw, chh); pen.background(bctx);
    pen.replay(r, { scale: S });
    pen.finish(bctx, 0, 0, { grainOver: true });
    r.reset(dpr); r.scale(U, U); drawFront(r, set, {});
    let front: any = null;
    if (r.nops) {
      const b = r.bounds(Math.ceil(16 * dpr));
      const f = pen.renderDrawing(r, { scale: S, box: { x: b.x, y: b.y, w: b.w, h: b.h }, paperX: b.x, paperY: b.y });
      // keep a copy: the pen (and its buffers) is dropped after this
      front = keepCopy(f);
    }
    const p: Painted = { key, paint: world.paint, back, front, lettered: false };
    lettering(p);
    painted.unshift(p);
    if (painted.length > KEEP) painted.splice(painted[KEEP] === cur ? KEEP - 1 : KEEP, 1);
    if (log) console.log(`[stage] set ${key}: ${(performance.now() - t0).toFixed(0)} ms`);
    return p;
  }

  /* The set's lettering (the menu's names, the shop sign), written on the dry painting: so it is behind
     whoever walks past, and slides with the picture. It waits for its fonts, which the page preloads. */
  const MENU = "400 40px 'PL Chalk'", SIGN = "800 40px 'PL Sign'";
  let fonts = false;
  const fontsIn = Promise.all([document.fonts.load(MENU, (opts.menu ?? []).join('').toUpperCase() || 'A'), document.fonts.load(SIGN, 'Ŕlthsné Éaskrií')]).catch(() => {}).then(() => {
    fonts = true;
    for (const p of painted) lettering(p);
    full = true;
  });
  function lettering(p: Painted) {
    if (!fonts || p.lettered) return;
    p.lettered = true;
    const g = p.back.getContext('2d')!, u = U * dpr;
    g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    if (p.paint === 'counter' && opts.menu) {
      const m = GEOM.counter.menu!;
      g.fillStyle = '#F4F0E6'; g.font = MENU.replace('40px', `${m.font * u}px`);
      if ('letterSpacing' in g) (g as any).letterSpacing = `${0.03 * m.font * u}px`;
      m.rows.forEach((r, i) => { const t = opts.menu![i]?.toUpperCase(); if (t) g.fillText(t, (r.x + r.w / 2) * u - g.measureText(t).width / 2, (r.y + r.h / 2) * u + m.font * u * 0.36); });
    }
    if (p.paint === 'street') for (const l of GEOM.street.labels!) {
      const t = l.text, r = l.rect; let size = 62;
      const wide = () => { g.font = SIGN.replace('40px', `${size * u}px`); return g.measureText(t).width; };
      while (size > 20 && wide() > (r.w - 26) * u) size--;
      const x = (r.x + r.w / 2) * u - wide() / 2, y = (r.y + r.h / 2) * u + size * u * 0.31;
      g.fillStyle = '#F6EEDC'; g.fillText(t, x, y);
    }
    g.restore();
  }

  /* sets painted ahead of time, one per pause */
  const ahead: { set: SetName; flavor: string }[] = [];
  let coming = 0;
  const idle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 200)) as number;
  function paintAhead() {
    coming = 0;
    while (ahead.length && cw && painted.some((p) => p.key === setKey(ahead[0].set, ahead[0].flavor))) ahead.shift();
    if (!ahead.length) return;
    if (cw && !moving()) { const n = ahead.shift()!; painting(n.set, n.flavor); }
    coming = window.setTimeout(() => idle(paintAhead), 160);
  }
  const moving = () => !!(pan || drop || air.length || actors.some((a) => a.quick || (a.clip[a.ei] && isFinite(a.clip[a.ei].t1) && !a.loopEnd)));

  /* the tub buttons, as HTML in % of the stage */
  const pct = (r: { x: number; y: number; w: number; h: number }) =>
    `left:${(r.x / SET_W) * 100}%;top:${(r.y / SET_H) * 100}%;width:${(r.w / SET_W) * 100}%;height:${(r.h / SET_H) * 100}%`;
  function buttons() {
    hits.innerHTML = '';
    if (!set) return;
    const g = GEOM[set];
    if (pickable && g.tubs) {
      g.tubs.forEach((t, i) => {
        const b = document.createElement('button');
        b.className = 'ry-tub'; b.dataset.flavor = t.flavor; b.style.cssText = pct(t.rect);
        b.setAttribute('aria-label', `Tub ${i + 1}`);
        hits.append(b);
      });
    }
  }

  /* ------------------------------------------------------------- actors */

  function makeActor(who: string): Actor {
    const c = CAST[who as CastId];
    if (!c) throw new Error(`stage: unknown cast id "${who}"`);
    // no seed: the middle of the animal's ranges, so it is the same individual everywhere
    const A: any = makeIndividual(labCharacter(c), { gait: c.gait }), head = A.head;
    const plain = makeGait({ ...A.params, look: 0.5 }), walk = makeGait({ ...A.params, hipAmp: A.params.hipAmp * WALK_REACH, look: 0.5 });
    // steps a second, so that ground covered a second is WALK_SPEED times the gait's own
    const pace = (WALK_SPEED * plain.stride * plain.cyclesPerSecond()) / walk.stride;
    const stand = makeGait({ ...A.params, ...STAND_GAIT, look: LOOK_HEAD });
    (stand.params as any).hipOff = -stand.legAngles(0).hip; stand.invalidate();
    // sized to the height the cast asks for, floor to crown, whatever the animal's proportions
    const poser = makePoser(stand.params), crown = poser.pose(standDrawing()).head.y + stand.params.headR;
    return {
      who, cast: c, head, hue: head.hue, k: c.tall / (crown * BASE_S), size: 1, smear: '', behind: false, org: org(), last: null,
      walk, pace, stand, poser, view: makeView({ phi: Math.PI / 2, eps: EPS }),
      PP: { ...stand.params, headTilt: 0 }, Pj: newProjection(), PjP: newProjection(POSE_JOINTS),
      draws: [], drawIx: new Map(), clip: [], start: 0, ei: 0, satTo: 1, holds: '', treat: null, loopAt: 0, loopEnd: 0, leaving: false,
      sig: '', phi: Math.PI / 2, sp: Math.PI / 2, mirror: false, x: 0, gone: false, waits: [], uid: nextUid++, placed: 0,
      mouth: null, until: 0, quick: false, hot: true, pfar: null, key: '', f: null, dx: 0, pdx: 0, bx0: 0, by0: 0, bx1: 0, by1: 0, shadow: [0, 0, 0, 0, 0.5],
    };
  }
  const find = (who: string) => actors.find((a) => a.who === who && !a.gone && !a.leaving);
  const take = (a: Actor, holds: string | undefined) => { a.holds = holds ?? ''; a.treat = parseTreat(a.holds); };

  function drawIndex(a: Actor, kind: number, t: number, d: any, phi: number, mirror: boolean, prop: 'R' | 'L' | null) {
    const k = `${kind}|${kind === WALK ? t : idOf(d)}|${phi.toFixed(3)}|${prop ?? ''}`;
    let i = a.drawIx.get(k);
    if (i === undefined) { i = a.draws.length; a.draws.push({ kind, t, d, phi, mirror, prop }); a.drawIx.set(k, i); }
    return i;
  }

  /** where the actor's ground point is, on the set, and its floor */
  function floorOf(a: Actor) {
    const g = GEOM[set!];
    if (a.behind) return (g.keeperFloor ?? g.floor) + (a.cast.sink ?? 0);
    // someone drawn big stands below the picture's edge, so that the ears stay in it
    return Math.max(g.floor, a.size > 1 ? a.cast.tall * a.size * 1.2 + 24 : 0);
  }

  /* clip building: entries hold a drawing until t1 (seconds from the clip's start) */
  type Seg = { d: any; phi: number; mirror: boolean; expr: number; dur: number; sat?: number; tw?: number; x?: number; walkT?: number; sq?: number; far?: Far };
  /** prop: the hand a held cone is drawn in (after mirroring), or null */
  function setClip(a: Actor, segs: Seg[], satTo = 1, prop: 'R' | 'L' | null = null, loopAt = -1) {
    let t = 0;
    if (!a.treat) prop = null;
    a.clip = segs.map((s) => {
      t += s.dur;
      const draw = s.walkT !== undefined ? drawIndex(a, WALK, s.walkT, null, s.phi, false, prop) : drawIndex(a, POSE, 0, s.d, s.phi, s.mirror, prop);
      return { draw, x: s.x ?? a.x, expr: s.expr, sat: s.sat ?? 0, tw: s.tw ?? 0, t1: t, keys: null, sq: s.sq ?? 0, far: s.far ?? null };
    });
    a.loopAt = Math.max(0, loopAt); a.loopEnd = loopAt >= 0 ? t : 0;
    a.clip[a.clip.length - 1].t1 = Infinity; a.quick = false;
    a.start = wall; a.ei = 0; a.satTo = satTo; a.hot = true;
    if (reduce && !a.loopEnd) a.ei = a.clip.length - 1;
  }
  /** resolve when the actor's clip reaches t seconds */
  const until = (a: Actor, t: number) => new Promise<void>((res) => { if (reduce || !isFinite(t)) return res(); a.waits.push({ t: a.start + t, res }); });

  const tick = () => 1 / fps;
  const holdSec = (h: number | string) => (typeof h === 'string' ? parseFloat(h) : h / fps);

  /** a pose's play list as segments (breakdowns are in the pose's own drawings) */
  function poseSegs(a: Actor, pose: string, phi: number, mirror: boolean, nod: number, expr: number, h: { side: 'R' | 'L'; arm: any } | null, variant?: string): Seg[] {
    const v = variantOf(hasPose(pose) ? pose : 'stand', variant);
    const play: [number, number | string][] = v.play ?? v.frames.map((_: any, i: number) => [i, 1]);
    const list = reduce && !LOOPING.has(pose) ? play.slice(-1) : play;
    return list.map(([fi, hd]) => ({ d: derive(v.frames[fi], { mirror, nod, hold: h }), phi, mirror, expr, dur: Math.max(tick(), holdSec(hd)) }));
  }
  /** the facing last drawn on screen, which a turn starts from (a clip set this same moment has not been drawn) */
  const shownPhi = (a: Actor) => a.sp;
  /** a breakdown drawing when the facing turns a long way */
  function turnSegs(a: Actor, toPhi: number, d: any, mirror: boolean): Seg[] {
    const from = shownPhi(a);
    if (reduce || Math.abs(toPhi - from) < TURN_MIN) return [];
    return [{ d, phi: (from + toPhi) / 2, mirror, expr: X_SMILE, dur: tick() }];
  }

  /** what a lesson state looks like as a lab pose */
  function bodyOf(s: ActorState) {
    const fromPose = s.pose ? LAB_POSE[s.pose] ?? 'stand' : '';
    const fromMood = s.mood ? MOOD_POSE[s.mood] : '';
    // a mood's body wins over a plain stand or a held cone; an explicit gesture wins over the mood
    if (fromMood && (!fromPose || fromPose === 'stand' || fromPose === HOLD_POSE)) return fromMood;
    return fromPose || 'stand';
  }

  /** put an actor into a standing state (a new clip only if the state changed) */
  function stateTo(a: Actor, s: ActorState) {
    const body = bodyOf(s);
    // what the drawing shows, not how the lesson says it (moods without a body don't restart anything)
    const expr = faceOf(s);
    const sig = `${s.at}|${body}|${s.look ?? ''}|${s.holds ?? ''}|${expr}|${s.smear ?? ''}|${s.centre ?? ''}`;
    a.last = s;
    if (sig === a.sig) return;
    a.sig = sig;
    a.smear = s.smear ?? '';
    take(a, s.holds);
    const f = facing(s.look, !!a.cast.keeper);
    if (body === 'sweep-aside' && f.phi !== Math.PI / 2) f.phi = f.mirror ? Math.PI - PHI_SWEEP : PHI_SWEEP;
    const hd = holding(body, s.centre), held = !!a.treat;
    const turn = turnSegs(a, f.phi, derive(standDrawing(), { mirror: f.mirror, hold: held ? hd.hold : null }), f.mirror);
    const segs = [...turn, ...poseSegs(a, body, f.phi, f.mirror, f.nod, expr, held ? hd.hold : null, LAB_VARIANT[body])];
    const shut = SHUT.get(expr), end = segs[segs.length - 1];
    if (shut !== undefined && !reduce && !LOOPING.has(body)) { end.dur = 0.5; segs.push({ ...end, expr: shut, dur: BLINK }, { ...end, dur: 1 }); }   // one blink, then the eyes stay open
    a.phi = f.phi; a.mirror = f.mirror;
    setClip(a, segs, 1, f.mirror ? other(hd.prop) : hd.prop, LOOPING.has(body) ? turn.length : -1);
  }

  /* ---------------------------------------------------- figure drawings */

  let missed = false;
  function keyFor(a: Actor, e: Entry, boil: number) {
    if (!e.keys) {
      // a cached drawing is baked at the actor's place: the key names the instance and its placing
      const b = `${a.uid}.${a.placed}|${e.draw}|${e.expr}|${e.sat}|${e.tw}|${a.holds}|${a.smear}|${e.sq}|`;
      e.keys = [b + 0, b + 1, b + 2];
    }
    return e.keys[boil];
  }
  function render(a: Actor, e: Entry, key: string, boil: number) {
    let f = cache.get(key);
    if (f) return f;
    missed = true;
    const t0 = performance.now();
    for (const o of actors) if (o !== a && o.f) protect(o);
    const D = a.draws[e.draw], v = a.view;
    v.phi = D.phi;
    let J: any, Pq: any, params: any;
    if (D.kind === WALK) {
      J = a.walk.worldPose(D.t, 0);
      if (a.treat && carry && D.prop) carry(J, a.walk.params, D.prop, HOLD_ARM ?? undefined);
      v.x = J.pelvis.x;
      const keys = J.tipR ? POSE_JOINTS : undefined;
      Pq = keys ? a.PjP : a.Pj;
      projectPose(J, v, Pq, keys);
      headTurn(v, J.gc, a.walk.params.look, a.walk.params.headNod, HT);
      params = a.walk.params; FIG.hands = J.hands ?? null;
    } else {
      J = raise(a.poser.pose(D.d), D.d.hop);
      v.x = 0; Pq = a.PjP;
      projectPose(J, v, Pq, POSE_JOINTS);
      headTurn(v, J.gc, LOOK_HEAD, J.nod, HT);
      a.PP.headTilt = screenTilt(J, v.phi);
      params = a.PP; FIG.hands = J.hands;
    }
    rec.reset(dpr);
    const face = EXPR[e.expr];
    FIG.params = params; FIG.head = dressed(a.head, face.lids, face.brows, a.smear, face.flush); FIG.hue = a.hue;
    FIG.sat = 1 + (a.satTo - 1) * e.sat / 3;
    FIG.expression = face.expr; FIG.mouth = a.mouth ?? face.say; LIVE.faceDrop = HT.faceDrop;
    FIG.twinkle = e.tw ? twinkleAt((e.tw - 0.5) / fps) : 0;   // the glint flashes once, then is gone
    FIG.psi = HT.psi + (D.kind === POSE ? turnBy(D.d) : 0); FIG.gaze = HT.gaze; FIG.faceDrop = HT.faceDrop;
    drawFigure(rec, Pq, v, FIG);
    if (a.treat && D.prop) {
      const hnd = Pq['hand' + D.prop];
      if (hnd) { rec.save(); rec.translate(hnd.x, hnd.y); rec.scale(U * coneScale(a), U * coneScale(a)); drawTreat(rec, 0, 0, 1, a.treat, e.sq); rec.restore(); }
    }
    RO.scale = v.S; RO.boil = boil; RO.shadow = a.behind ? null : a.shadow;
    const r = cache.render(key, figPen, rec, RO);
    trim();
    if (a.size <= 1.2) budget(performance.now() - t0);   // (a big picture is slower and stands still: it says nothing about walking)
    return r;
  }
  /** keep the drawings within FIGURE_PX, dropping the longest unused (on-screen ones are the newest) */
  function trim() {
    const px = (f: any) => (f.canvas ? f.canvas.width * f.canvas.height : 0), kept = [...cache.map.entries()] as [string, any][];
    let sum = 0;
    for (let i = kept.length - 1; i >= 0; i--) {
      sum += px(kept[i][1]);
      if (sum > FIGURE_PX && i < kept.length - 8) { const c = kept[i][1].canvas; cache.map.delete(kept[i][0]); if (c) c.width = c.height = 0; }
    }
    // spares are reused by whoever comes next, whatever their size: a few are enough
    while (cache.spare.length > 24) { const f: any = cache.spare.pop(); if (f?.canvas) f.canvas.width = f.canvas.height = 0; }
  }
  function protect(o: Actor) { const m = cache.map, f = m.get(o.key); if (f) { m.delete(o.key); m.set(o.key, f); } }

  /** where an actor is recorded: its view at its base x (a walk moves the cached drawing with dx) */
  function placeView(a: Actor) {
    a.placed++; a.org = org();
    for (const e of a.clip) e.keys = null;
    const v = a.view, S = BASE_S * a.k * a.size * U;
    v.S = S; v.cx = a.x * U; v.gy = floorOf(a) * U;
    const rx = (a.stand.params.girth + a.stand.params.hipW) * S * 0.9 * dpr;
    a.shadow[0] = v.cx * dpr; a.shadow[1] = v.gy * dpr; a.shadow[2] = rx; a.shadow[3] = Math.max(3, rx * Math.sin(EPS) * 1.1);
    a.key = ''; a.f = null;
  }

  /* -------------------------------------------------------------- layout */

  function layout() {
    const r = host.getBoundingClientRect();
    if (r.width < 2) return;
    const nd = Math.min(QUALITY[quality] || 1, devicePixelRatio || 1);
    const nw = Math.max(1, Math.round(r.width * nd)), nh = Math.max(1, Math.round(r.height * nd));
    if (nw === cw && nh === chh && nd === dpr) return;
    Wpx = r.width; dpr = nd; U = Wpx / SET_W; cw = nw; chh = nh;
    cv.width = cw; cv.height = chh;
    figPen.setDensity(dpr); treatDensity(dpr);
    cache.clear();
    painted.length = 0;
    for (const a of actors) placeView(a);
    paintSet();
    full = true;
  }

  /* --------------------------------------------------------------- paint */

  let dx0 = 0, dy0 = 0, dx1 = 0, dy1 = 0, dirty = false;
  const grow = (x0: number, y0: number, x1: number, y1: number) => {
    if (!dirty) { dirty = true; dx0 = x0; dy0 = y0; dx1 = x1; dy1 = y1; return; }
    if (x0 < dx0) dx0 = x0; if (y0 < dy0) dy0 = y0; if (x1 > dx1) dx1 = x1; if (y1 > dy1) dy1 = y1;
  };
  function update(a: Actor, boil: number) {
    const e = a.clip[a.ei];
    if (!e) return;
    // (a speaker's line doesn't boil: only the mouth changes, so a word costs a handful of drawings, each made once)
    const wob = a.draws[e.draw].kind === WALK || e.tw || a.mouth ? 0 : boil, key = keyFor(a, e, wob) + (a.mouth ? '~' + a.mouth : '');
    let x = e.x;
    // while the picture moves (every screen frame), the walker moves with it, not in 8 jumps a second
    if (cam) { const n = a.clip[a.ei + 1], t0 = a.ei ? a.clip[a.ei - 1].t1 : 0; if (n && isFinite(e.t1)) x += (n.x - e.x) * Math.min(1, Math.max(0, (wall - a.start - t0) / (e.t1 - t0))); }
    a.dx = Math.round((x - a.x + a.org - org() - cam) * U * dpr);
    if (key === a.key && a.dx === a.pdx && e.far === a.pfar && a.f && !full) return;
    if (a.f) grow(a.bx0, a.by0, a.bx1, a.by1);
    a.pdx = a.dx; a.pfar = e.far;
    a.f = render(a, e, key, wob); a.key = key; a.sp = a.draws[e.draw].phi;
    const k = e.far?.k ?? 1, gx = a.shadow[0], gy = a.shadow[1], up = (e.far?.up ?? 0) * U * dpr;
    a.bx0 = gx + (a.f.x - gx) * k + a.dx; a.by0 = gy + (a.f.y - gy) * k - up; a.bx1 = a.bx0 + a.f.w * k; a.by1 = a.by0 + a.f.h * k;
    grow(a.bx0, a.by0, a.bx1, a.by1);
  }
  function put(a: Actor) {
    const far = a.pfar;
    if (!far) return drawFrame(ctx, a.f, a.dx, 0);
    const u = U * dpr, gx = a.shadow[0], gy = a.shadow[1], d = GEOM.street.door!.opening;
    ctx.save();
    if (far.door) { ctx.beginPath(); ctx.rect(d.x * u, d.y * u, d.w * u, d.h * u + 0.5 * u); ctx.clip(); }
    ctx.globalAlpha = far.a; ctx.translate(gx + a.dx, gy - far.up * u); ctx.scale(far.k, far.k); ctx.translate(-gx, -gy);
    drawFrame(ctx, a.f, 0, 0);
    ctx.restore();
  }
  /** the open door, drawn over the shut one (street) */
  let door: any = null, open = false;
  function openDoor() {
    rec.reset(dpr); rec.scale(U, U); drawOpenDoor(rec);
    door = keepCopy(new Pencil({ dpr }).renderDrawing(rec, { scale: BASE_S * U }));
    open = true; full = true;
  }
  /** a drawing out of the pencil's own buffer, which the next drawing overwrites */
  function keepCopy(f: any) {
    const c = document.createElement('canvas'); c.width = f.w; c.height = f.h;
    c.getContext('2d')!.drawImage(f.canvas as unknown as HTMLCanvasElement, 0, 0, f.w, f.h, 0, 0, f.w, f.h);
    return { canvas: c, x: f.x, y: f.y, w: f.w, h: f.h };
  }
  function paint(x0: number, y0: number, x1: number, y1: number) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(cw, Math.ceil(x1)); y1 = Math.min(chh, Math.ceil(y1));
    const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0 || !cur) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    const px = Math.max(0, Math.min(cur.back.width - cw, Math.round((org() + cam) * U * dpr)));
    ctx.drawImage(cur.back, x0 + px, y0, w, h, x0, y0, w, h);
    if (open && door && set === 'street') drawFrame(ctx, door, 0, 0);
    for (const a of actors) if (a.behind && a.f && !a.gone) put(a);
    if (cur.front) drawFrame(ctx, cur.front, -px, 0);
    for (const a of actors) if (!a.behind && a.f && !a.gone) put(a);
    for (const t of air) drawFrame(ctx, t.f, t.x, t.y);
    if (drop) drawFrame(ctx, drop.f, 0, drop.y);
    ctx.restore();
  }

  /* --------------------------------------------- the loop and the meter */

  let raf = 0, last = 0, wall = 0, next = 0;
  /** the picture on the move (follow) and a scoop in the air (plop): these two are drawn every screen frame, not at the drawings' rate */
  let pan: { t0: number; dur: number; from: number; res: () => void } | null = null;
  let drop: { f: any; t0: number; dur: number; h: number; y: number; res: () => void } | null = null;
  /** ice creams passing from hand to hand */
  type Flight = { f: any; t0: number; dur: number; from: { x: number; y: number }; to: { x: number; y: number }; arc: number; x: number; y: number; res: () => void };
  let air: Flight[] = [];
  const over = (t: Flight) => grow(t.f.x + t.x, t.f.y + t.y, t.f.x + t.x + t.f.w, t.f.y + t.y + t.f.h);
  function glide() {
    for (const t of air.slice()) {
      over(t);
      const u = Math.min(1, (wall - t.t0) / t.dur), s = u * u * (3 - 2 * u);
      t.x = Math.round((t.from.x + (t.to.x - t.from.x) * s) * U * dpr); t.y = Math.round((t.from.y + (t.to.y - t.from.y) * s - t.arc * 4 * u * (1 - u)) * U * dpr);
      if (u >= 1) { air.splice(air.indexOf(t), 1); t.res(); } else over(t);
    }
    if (drop) {
      const u = Math.min(1, (wall - drop.t0) / drop.dur), y = Math.round(-drop.h * (1 - u * u));
      const f = drop.f; grow(f.x, f.y + Math.min(y, drop.y), f.x + f.w, f.y + f.h + Math.max(y, drop.y));
      drop.y = y;
      if (u >= 1) { const r = drop.res; drop = null; r(); }
    }
    if (pan) {
      const u = Math.min(1, (wall - pan.t0) / pan.dur);
      cam = pan.from * (1 - u * u * (3 - 2 * u));
      if (u >= 1) { cam = 0; const r = pan.res; pan = null; r(); }
      full = true;
    }
  }
  const M = { seen: 0, times: [] as number[], stepped: false };
  let stepDown = false;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    let dt = now - last; last = now;
    if (dt > 100) dt = 100; else if (dt < 0) dt = 0;
    wall += dt / 1000;
    const tock = wall >= next;
    if (tock) { next += 1 / fps; if (next < wall) next = wall + 1 / fps; }
    step(tock);
  }
  let lastBoil = 0;
  /** one screen frame. tock: the drawings' own tick, when everyone may change; in between only what can't wait does */
  function step(tock = true) {
    if (!cur || !cw) return;
    if (tock) lastBoil = reduce ? 0 : boilState(wall, fps / 2, 3);
    missed = false; dirty = false;
    if (pan || drop || air.length) glide();
    for (const a of actors) {
      if (a.gone) continue;
      if (a.until && wall >= a.until) { a.until = 0; a.mouth = null; a.hot = true; }
      const tc = wall - a.start, was = a.ei;
      if (a.loopEnd && tc >= a.loopEnd) { const t0 = a.loopAt ? a.clip[a.loopAt - 1].t1 : 0; a.start = wall - t0; a.ei = a.loopAt; }
      else while (a.ei < a.clip.length - 1 && tc >= a.clip[a.ei].t1) a.ei++;
      if (a.waits.length) for (let i = a.waits.length - 1; i >= 0; i--) if (wall >= a.waits[i].t) { a.waits[i].res(); a.waits.splice(i, 1); }
      if (tock || full || a.hot || (a.quick && a.ei !== was)) { a.hot = false; update(a, lastBoil); }
    }
    if (full) { full = false; paint(0, 0, cw, chh); }
    else if (dirty) paint(dx0, dy0, dx1, dy1);
    if (stepDown) { stepDown = false; layout(); }   // after the tick: layout() clears the cache the tick drew from
  }
  /** the first figure drawings (cache misses) decide whether this device keeps its quality */
  // the median of 8 drawings, skipping the first 2 at each quality (they pay one-time costs:
  // the paper is baked and the wash's shaders compile)
  function budget(ms: number) {
    if (pinned || M.stepped) return;
    if (++M.seen <= 2) return;
    M.times.push(ms);
    if (M.times.length < 8) return;
    const med = M.times.sort((a, b) => a - b)[4];
    if (log) console.log(`[stage] ${quality}: figure drawings, median ${med.toFixed(1)} ms`);
    M.times.length = 0; M.seen = 0;
    if (med > BUDGET_MS) {
      const i = LEVELS.indexOf(quality);
      if (i < LEVELS.length - 1) {
        quality = LEVELS[i + 1];
        try { localStorage.setItem('pl-stage-q', quality); } catch {}
        if (log) console.log(`[stage] stepping down to ${quality}`);
        stepDown = true;
        return;
      }
    }
    M.stepped = true;
  }
  function start() { if (raf) return; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  let rt = 0, lastResize = -1e9;
  new ResizeObserver(() => {
    clearTimeout(rt);
    if (performance.now() - lastResize > 250) { lastResize = performance.now(); layout(); }
    else rt = window.setTimeout(() => { lastResize = performance.now(); layout(); }, 150);
  }).observe(host);

  /* ------------------------------------------------------------- the API */

  function setScene(s: SetName, fl: string, pick: boolean, title: string) {
    if (title) cv.setAttribute('aria-label', title);
    if (cam || pan) { cam = 0; const r = pan?.res; pan = null; full = true; r?.(); }
    if (drop) { const r = drop.res; drop = null; full = true; r(); }
    land();
    if (open) { open = false; full = true; }
    const changed = s !== set || fl !== flavor;
    const pickChanged = pick !== pickable;
    set = s; flavor = fl; pickable = pick;
    if (changed) {
      layout(); paintSet(); full = true;
      for (const a of actors) { if (a.leaving) a.gone = true; a.behind = !!a.cast.keeper && SHOP(set); if (a.org !== org()) a.sig = ''; placeView(a); }
    }
    if (changed || pickChanged) buttons();
  }
  /** whatever is in the air arrives now */
  function land() { const all = air; air = []; for (const t of all) { full = true; t.res(); } }

  /** bring the cast in line with a list of states: new actors appear, missing ones leave (`keep`: walkers about to move) */
  function cast(list: ActorState[], keep: string[] = []) {
    for (const a of actors) if (a.leaving ? list.some((s) => s.who === a.who) || keep.includes(a.who) : !list.some((s) => s.who === a.who) && !keep.includes(a.who)) a.gone = true;
    for (let i = actors.length - 1; i >= 0; i--) if (actors[i].gone) { actors.splice(i, 1); full = true; }
    for (const s of list) {
      let a = find(s.who);
      const fresh = !a;
      if (!a) { a = makeActor(s.who); actors.push(a); a.phi = facing(s.look, !!a.cast.keeper).phi; a.mirror = facing(s.look, !!a.cast.keeper).mirror; a.sp = a.phi; }
      const behind = !!a.cast.keeper && SHOP(set), size = s.size ?? 1, x = placeOf(a, s, size);
      if (fresh || behind !== a.behind || a.x !== x || a.size !== size || a.org !== org()) { a.behind = behind; a.x = x; a.size = size; a.last = s; a.sig = ''; placeView(a); }
      stateTo(a, s);
    }
    if (!cw) layout();
  }

  /** a drawing's joints in the picture, in set units */
  function jointsOf(a: Actor, d: any, phi: number, x: number, size = a.size): any {
    const v = makeView({ phi, eps: EPS, S: BASE_S * a.k * size, cx: x, gy: floorOf(a) }), P: any = newProjection(POSE_JOINTS);
    return projectPose(a.poser.pose(d), v, P, POSE_JOINTS);
  }
  /** where an actor stands (set units): `at`, or with centre: 'cone' wherever puts the held cone there */
  function placeOf(a: Actor, s: ActorState, size: number) {
    if (s.centre !== 'cone' || !parseTreat(s.holds)) return s.at * K;
    const body = bodyOf(s), hd = holding(body, s.centre), f = facing(s.look, !!a.cast.keeper), v = variantOf(hasPose(body) ? body : 'stand', LAB_VARIANT[body]);
    const P = jointsOf(a, derive(v.frames[v.frames.length - 1], { mirror: f.mirror, hold: hd.hold }), f.phi, 0, size);
    return s.at * K - P['hand' + (f.mirror ? other(hd.prop) : hd.prop)].x;
  }
  /** where a held ice cream is gripped in a state (set units, in the picture) */
  function gripOf(a: Actor, s: ActorState) {
    const body = bodyOf(s), hd = holding(body, s.centre), f = facing(s.look, !!a.cast.keeper), v = variantOf(hasPose(body) ? body : 'stand', LAB_VARIANT[body]);
    const P = jointsOf(a, derive(v.frames[v.play ? v.play[v.play.length - 1][0] : v.frames.length - 1], { mirror: f.mirror, nod: f.nod, hold: hd.hold }), f.phi, a.x + a.org - org());
    const h = P['hand' + (f.mirror ? other(hd.prop) : hd.prop)];
    return { x: h.x, y: h.y };
  }
  /** an ice cream through the air */
  function fly(treat: string, scale: number, from: { x: number; y: number }, to: { x: number; y: number }, arc: number, dur = 0.42) {
    const t = parseTreat(treat);
    if (!t || reduce || !cw) return Promise.resolve();
    rec.reset(dpr); rec.scale(U * scale, U * scale); drawTreat(rec, 0, 0, 1, t);
    const f = keepCopy(figPen.renderDrawing(rec, { scale: BASE_S * U }));
    return new Promise<void>((res) => { air.push({ f, t0: wall, dur, from, to, arc, x: Math.round(from.x * U * dpr), y: Math.round(from.y * U * dpr), res }); });
  }

  /* Sprinkles falling over the whole picture, on a canvas of their own in front of it: pencil and wash
     like the rest, each colour drawn once at a few angles, then only moved. */
  let wet: { cv: HTMLCanvasElement; raf: number } | null = null;
  function rain(on: boolean) {
    if (!on) { if (wet) { cancelAnimationFrame(wet.raf); wet.cv.remove(); wet = null; } return; }
    if (wet || !cw) return;
    const c = document.createElement('canvas'), g = c.getContext('2d')!, ANGLES = 6, L = 17, u = U * dpr;
    c.className = 'stg-canvas stg-rain'; c.width = cw; c.height = chh; c.setAttribute('aria-hidden', 'true');
    cv.after(c);
    const bits = SPRINKLE_COLOURS.flatMap((col) => Array.from({ length: ANGLES }, (_, i) => {
      rec.reset(dpr); rec.scale(U, U); rec.rotate((i / ANGLES) * Math.PI);
      rec.part = 'sprinkle'; rec.fillStyle = col; rec.beginPath(); rec.roundRect(-L / 2, -L * 0.2, L, L * 0.4, L * 0.2); rec.fill();
      return keepCopy(figPen.renderDrawing(rec, { scale: BASE_S * U }));
    }));
    const drops = Array.from({ length: 90 }, (_, i) => ({ x: ((i * 0.618) % 1) * SET_W, y: Math.random() * (SET_H + 80), v: 150 + Math.random() * 130, sway: 8 + Math.random() * 14, ph: Math.random() * 6.3, col: i % SPRINKLE_COLOURS.length, a: Math.random() * ANGLES, spin: (Math.random() - 0.5) * 5 }));
    const t0 = performance.now(), me = (wet = { cv: c, raf: 0 });
    const draw = (now: number) => {
      const t = reduce ? 0 : Math.max(0, now - t0) / 1000;
      g.clearRect(0, 0, cw, chh);
      for (const d of drops) {
        // it starts as a shower, from the top
        const fall = d.y + t * d.v, y = reduce ? fall - 40 : fall - SET_H - 90;
        if (y < -30) continue;
        const f = bits[d.col * ANGLES + (((Math.floor(d.a + t * d.spin) % ANGLES) + ANGLES) % ANGLES)];
        g.drawImage(f.canvas, Math.round((d.x + Math.sin(t * 1.4 + d.ph) * d.sway) * u + f.x), Math.round((y % (SET_H + 80) - 30) * u + f.y));
      }
      if (!reduce) me.raf = requestAnimationFrame(draw);
    };
    draw(t0);
  }

  /** a speech bubble's tail point (above the standing head) and the head's middle, in scene units */
  function anchorOf(a: Actor) {
    const P = jointsOf(a, standDrawing(), a.phi, a.x + a.org - org()), r = a.stand.params.headR * BASE_S * a.k * a.size;
    return { x: N(P.head.x), y: N(P.head.y - r * a.cast.lift), headHalf: N(r), head: { x: N(P.head.x), y: N(P.head.y) } };
  }
  function anchors(): Anchors {
    const out: Anchors = { anchors: {} };
    for (const a of actors) out.anchors[a.who] = anchorOf(a);
    const t = set ? GEOM[set].tag : undefined;
    if (t) out.tag = { x: N(t.x), y: N(t.y) };
    return out;
  }

  /* ------------------------------------------------------------- walking */

  type Plan = { a: Actor; actor: ActorState; dir: number; phi: number; from: number; to: number; x0: number; x1: number; span: number; cycles: number; cps: number; delay: number; out: boolean; entering: boolean };
  /** one walk, worked out but not started: whole cycles of steps from x0 to x1 (set units). exact: start just where they are, even off the picture */
  function plan(m: Mover, o: { behind?: boolean; exact?: boolean } = {}): Plan {
    let a = find(m.actor.who);
    if (!a) { a = makeActor(m.actor.who); actors.push(a); }
    const size = m.actor.size ?? 1;
    a.behind = !!o.behind; a.size = size; a.smear = m.actor.smear ?? ''; a.last = m.actor;
    take(a, m.actor.holds);
    const from = m.from * K, to = m.to * K, dir = Math.sign(to - from) || 1;
    const phi = dir > 0 ? PHI_WALK : Math.PI - PHI_WALK, g = a.walk;
    const step1 = g.stride * Math.abs(Math.cos(phi)) * BASE_S * a.k * size * (a.cast.glide ?? 1);
    const out = m.to < 0 || m.to > W, along = o.exact || (!out && m.from >= 0 && m.from <= W), far = Math.abs(to - from);
    const cycles = Math.max(1, along ? Math.round(far / step1) : Math.ceil(far / step1));
    // moving along between two spots: whole cycles, the steps a touch longer or shorter to fit
    const span = dir * (along ? far / cycles : step1);
    // enter: whole cycles ending exactly on the spot; exit: whole cycles from the spot, ending past the edge
    const x0 = out ? from : to - cycles * span;
    return { a, actor: m.actor, dir, phi, from, to, x0, x1: x0 + cycles * span, span, cycles, cps: a.pace * (m.rate ?? 1), delay: 0, out, entering: !out };
  }
  const lasts = (p: Plan) => p.delay + p.cycles / p.cps;
  const whereAt = (p: Plan, t: number) => p.x0 + (p.x1 - p.x0) * Math.min(1, Math.max(0, (t - p.delay) / (lasts(p) - p.delay)));
  /**
   * People walking the same way keep their order: each has a pace of their own, but whoever
   * would run into the one in front sets off a moment later, or walks a little slower.
   */
  function lineUp(plans: Plan[]) {
    for (const dir of [1, -1]) {
      const line = plans.filter((p) => p.dir === dir).sort((p, q) => (q.from - p.from) * dir || (q.to - p.to) * dir);
      line.forEach((p, i) => {
        if (!i) return;
        const q = line[i - 1], cps = p.cps;
        // as far apart as where they stand allows. Going off, where they end is only somewhere past the edge, so it says nothing
        const near = Math.min(GAP, p.out ? GAP : Math.max(60, (q.x1 - p.x1) * dir), p.x0 > 0 && p.x0 < SET_W ? Math.max(60, (q.x0 - p.x0) * dir) : GAP);
        const clear = () => {
          const T = lasts(p), Tq = lasts(q);
          for (let t = 0; t <= T; t += 0.1) {
            if (q.out && t >= Tq) return true;
            const x = whereAt(p, t);
            if (x > -120 && x < SET_W + 120 && (whereAt(q, t) - x) * dir < near - 1) return false;
          }
          return true;
        };
        for (p.delay = q.delay; p.delay < q.delay + 4; p.delay += tick()) {
          for (const r of [1, 0.95, 0.9, 0.85, 0.8]) { p.cps = cps * r; if (clear()) return; }
        }
      });
    }
  }
  /** set off; returns how long it takes */
  function setOff(p: Plan) {
    const { a, phi, x0, span, cycles, cps } = p, g = a.walk, expr = faceOf(p.actor);
    a.x = p.entering ? p.to : p.from; a.phi = phi; a.sp = phi; a.mirror = false;
    placeView(a);
    const n = Math.max(5, Math.round(Math.max(fps, WALK_FPS) / cps)), segs: Seg[] = [], ps: 'R' | 'L' = p.dir > 0 ? 'R' : 'L';   // a cone goes in the hand nearest the camera
    const still = a.treat && HOLD_ARM ? derive(standDrawing(), { hold: { side: ps, arm: HOLD_ARM } }) : standDrawing();
    if (p.delay) segs.push({ d: still, phi, mirror: false, expr, dur: p.delay, x: x0 });
    for (let qn = 0; qn <= cycles * n; qn++) segs.push({ d: null, walkT: (qn % n) / n, phi, mirror: false, expr, dur: 1 / (cps * n), x: x0 + (g.travel(qn / n) / g.stride) * span });
    // stop: stand still, still facing the way they walked
    segs.push({ d: still, phi, mirror: false, expr, dur: 1e9, x: p.x1 });
    setClip(a, segs, 1, ps);
    a.sig = '';
    a.quick = true; a.leaving = p.out;
    return segs.slice(0, -1).reduce((t, x) => t + x.dur, 0);
  }

  /** a smile, and nothing else moves */
  function beam(a: Actor) {
    for (const e of a.clip) { e.expr = X_BIG; e.keys = null; }
    a.sig = '';
  }
  /** a smile and two hops, from `wait` seconds on */
  function hop(a: Actor, wait = 0) {
    const right = shownPhi(a) <= Math.PI / 2 + 1e-6, phi = right ? PHI_3Q : Math.PI - PHI_3Q, mirror = !right;
    const hd = holding('happy-hop', a.last?.centre), held = !!a.treat, segs = poseSegs(a, 'happy-hop', phi, mirror, 0, X_BIG, held ? hd.hold : null);
    if (wait) segs.unshift({ d: derive(standDrawing(), { mirror, hold: held ? hd.hold : null }), phi, mirror, expr: X_BIG, dur: wait });
    a.phi = phi; a.mirror = mirror; a.sig = '';
    setClip(a, segs, 1, mirror ? other(hd.prop) : hd.prop);
    return until(a, segs.reduce((t, s) => t + s.dur, 0) - 0.01);
  }
  const sleep = (s: number) => new Promise<void>((res) => setTimeout(res, reduce ? 0 : s * 1000));

  const api: Stage = {
    show(spec, title = '') {
      setScene(spec.set, spec.flavor ?? '', !!spec.pickable, title);
      cast(spec.actors ?? []);
      step();
      start();
      return anchors();
    },

    async walk(s, others, movers, title = '') {
      setScene(s, '', false, title);
      cast(others, movers.map((m) => m.actor.who));
      start();
      if (reduce || !movers.length) return step();
      const done: Promise<void>[] = [], off: Promise<void>[] = [], plans = movers.map((m) => plan(m));
      lineUp(plans);
      for (const p of plans) {
        const T = setOff(p), { a, out } = p;
        (out ? off : done).push(until(a, T).then(() => { if (out) { a.gone = true; full = true; } }));
      }
      step();
      await Promise.all(done.length ? done : off);
    },

    async follow(who, others, to) {
      const a = find(who), end: ActorState = { ...(a?.last ?? { who, at: 0 }), at: to, look: 'right', pose: undefined };
      if (!a || set !== 'counter' || reduce || !cw) return api.show({ set: 'aisle', actors: [...others, end] });
      // the same painting, seen from further right in a moment: nothing is repainted or redrawn
      set = 'aisle'; pickable = false; cam = -PAN; full = true;
      paintSet(); buttons();
      const keeper = others.find((o) => CAST[o.who as CastId]?.keeper), k = keeper && find(keeper.who);
      const inAisle = (x: Actor) => (x.x + x.org - PAN) / K;
      cast(others.filter((o) => !k || o !== keeper), actors.map((x) => x.who));
      const p = plan({ actor: end, from: inAisle(a), to }, { exact: true });
      // brisk: it is a long way, and nobody else has anything to do
      p.cycles = Math.max(4, Math.round(p.cycles / 1.2)); p.span = (p.x1 - p.x0) / p.cycles; p.cps *= 1.15;
      const T = setOff(p), waits = [until(a, T), new Promise<void>((res) => { pan = { t0: wall, dur: T, from: -PAN, res }; })];
      if (k && keeper && Math.abs(inAisle(k) - keeper.at) > 1) {
        const kp = plan({ actor: keeper, from: inAisle(k), to: keeper.at, rate: 1.15 }, { behind: true, exact: true });
        kp.delay = Math.max(0, Math.min(0.8, T - lasts(kp)));
        waits.push(until(k, setOff(kp)));
      }
      await Promise.all(waits);
      for (const x of actors) if (x !== a && !others.some((o) => o.who === x.who)) { x.gone = true; full = true; }
      return anchors();
    },

    ponder(who) {
      const a = find(who);
      if (!a) return;
      if (!hasPose('arms-crossed')) return;
      // still side-on to the ice creams, as they walked in (the arms-crossed variant that reads from the side)
      const right = shownPhi(a) <= Math.PI / 2 + 1e-6;
      const phi = right ? PHI_WALK : Math.PI - PHI_WALK;
      a.phi = phi; a.mirror = !right;
      const segs = poseSegs(a, 'arms-crossed', phi, !right, 0, X_SMILE, null, 'elbows-in');
      a.sig = '';
      setClip(a, segs);
    },

    async cheer(who, how = 'hop') {
      const a = find(who);
      if (!a) return;
      if (how === 'smile' || a.cast.keeper) { beam(a); return sleep(0.8); }
      await hop(a);
    },

    async enter(whos, title = '') {
      if (title) cv.setAttribute('aria-label', title);
      const D = GEOM.street.door!, mid = D.opening.x + D.opening.w / 2, going = whos.map(find).filter((a): a is Actor => !!a).sort((a, b) => Math.abs(a.x - mid) - Math.abs(b.x - mid));
      if (set !== 'street' || reduce || !cw) { for (const a of going) a.gone = true; full = true; step(); return; }
      start();
      const rise = floorOf(going[0]) - D.sill, SMALL = 0.56, ends: Promise<void>[] = [];
      going.forEach((a, i) => {
        const right = mid > a.x, away = right ? -0.5 : Math.PI + 0.5, back = right ? -Math.PI / 2 : Math.PI * 1.5, expr = X_SMILE;
        const n = Math.max(5, Math.round(WALK_FPS / a.pace)), dur = 1 / (a.pace * n), far = Math.abs(mid - a.x), x0 = a.x, step1 = (a.walk.stride * Math.abs(Math.cos(PHI_WALK)) * BASE_S * a.k * (a.cast.glide ?? 1)) / n;
        const still = derive(standDrawing(), {}), segs: Seg[] = i ? [{ d: still, phi: right ? PHI_3Q : Math.PI - PHI_3Q, mirror: !right, expr, dur: 0.62 * i, x: x0 }] : [];
        let t = 0.62 * i, q = 0, opens = 0;
        segs.push({ d: null, walkT: 0, phi: right ? 0 : Math.PI, mirror: false, expr, dur, x: x0 }); t += dur;
        // up to the door: smaller with distance, and the steps with it
        for (let gone = 0; gone < far;) {
          const u = gone / far, k = 1 - (1 - SMALL) * u;
          segs.push({ d: null, walkT: (++q % n) / n, phi: away, mirror: false, expr, dur, x: x0 + (right ? gone : -gone), far: { k, up: rise * u, a: 1, door: false } });
          t += dur; if (!opens && u > 0.45) opens = t;
          gone += step1 * k;
        }
        // and through it, their back to us
        for (let j = 1; j <= n; j++, t += dur) segs.push({ d: null, walkT: (++q % n) / n, phi: j === 1 ? (away + back) / 2 : back, mirror: false, expr, dur, x: mid, far: { k: SMALL - 0.012 * j, up: rise + 1.6 * j, a: Math.min(1, (1.25 * (n + 1 - j)) / n), door: j > 1 } });
        segs.push({ ...segs[segs.length - 1], dur: 1e9, far: { k: SMALL, up: rise, a: 0, door: true } });
        setClip(a, segs); a.sig = ''; a.quick = true; a.leaving = true;
        if (!i) void until(a, opens).then(() => { if (set === 'street' && !open) openDoor(); });
        ends.push(until(a, t).then(() => { a.gone = true; full = true; }));
      });
      // who is nearer the door is drawn in front
      await Promise.all(ends);
    },

    async stroll(who, to, look = 'right') {
      const a = find(who);
      if (!a || !set) return;
      const end: ActorState = { ...(a.last ?? { who, at: to }), at: to, look, pose: a.holds ? 'hold' : undefined, mood: undefined, face: undefined };
      const from = (a.x + a.org - org()) / K;
      if (!reduce && cw && Math.abs(from - to) > 4) {
        actors.push(...actors.splice(actors.indexOf(a), 1));
        await until(a, setOff(plan({ actor: end, from, to }, { exact: true, behind: a.behind })));
        if (a.gone || find(who) !== a) return;
      } else { a.x = to * K; a.org = org(); a.sig = ''; placeView(a); }
      stateTo(a, end); full = true;
    },

    async handOver(from, to) {
      const a = find(from), b = find(to), t = a?.holds;
      if (!a || !b || !t || !a.last || !b.last) return;
      const [la, lb]: Look[] = b.x > a.x ? ['right', 'left'] : ['left', 'right'];
      const give = { ...a.last, look: la, pose: 'offer', mood: undefined, holds: t }, got: ActorState = { ...b.last, look: lb, pose: 'hold', mood: undefined, holds: t };
      stateTo(a, give); stateTo(b, { ...b.last, look: lb, mood: undefined, pose: b.holds ? b.last.pose : 'offer' });
      await until(a, 0.75);
      // into the hand that reaches for it; then they hold it as they always do
      const took: ActorState = { ...got, pose: 'offer' }, start = gripOf(a, give), end = gripOf(b, took);
      stateTo(a, { ...give, pose: undefined, holds: undefined });
      await fly(t, coneScale(a), start, end, 14, 0.3);
      stateTo(b, took);
      await until(b, 0.4);
      stateTo(b, got);
      await until(b, 0.3);
    },

    async swap(who1, who2, by) {
      const a = find(who1), b = find(who2), c = by ? find(by) : undefined, ta = a?.holds, tb = b?.holds;
      if (!a || !b || !ta || !tb || !a.last || !b.last) return;
      const [la, lb]: Look[] = b.x > a.x ? ['right', 'left'] : ['left', 'right'];
      const ga = { ...a.last, look: la, pose: 'offer', mood: undefined, face: undefined, holds: ta }, gb = { ...b.last, look: lb, pose: 'offer', mood: undefined, face: undefined, holds: tb };
      const was = c?.last;
      stateTo(a, ga); stateTo(b, gb);
      if (c && was) stateTo(c, { ...was, pose: 'offer', mood: undefined, look: b.x > c.x ? 'right' : 'left' });
      await until(a, 0.8);
      const na = { ...ga, pose: 'hold', holds: tb }, nb = { ...gb, pose: 'hold', holds: ta };
      const pa = gripOf(a, ga), pb = gripOf(b, gb), qa = gripOf(a, { ...na, pose: 'offer' }), qb = gripOf(b, { ...nb, pose: 'offer' });
      stateTo(a, { ...ga, holds: undefined }); stateTo(b, { ...gb, holds: undefined });
      await Promise.all([fly(ta, coneScale(a), pa, qb, 96, 0.6), fly(tb, coneScale(b), pb, qa, 8, 0.6)]);
      stateTo(a, { ...na, pose: 'offer' }); stateTo(b, { ...nb, pose: 'offer' });
      await until(a, 0.4);
      stateTo(a, na); stateTo(b, nb);
      if (c && was) stateTo(c, was);
      await until(a, 0.3);
    },

    mouth(who, m) {
      const a = find(who);
      if (!a || (m && !(SPEECH_MOUTHS as any)[m])) return;
      if (m === null) {
        if (!a.mouth || a.until) return;
        if (a.mouth === 'shut' || a.mouth === 'tuck' || a.mouth === 'narrow') a.mouth = null;
        else { a.mouth = 'narrow'; a.until = wall + 1 / 12; }
      } else { a.until = 0; if (m === a.mouth) return; a.mouth = m; }
      a.hot = true;
    },

    rain(on) { rain(on); },

    states: () => actors.filter((a) => !a.gone && !a.leaving && a.last).map((a) => ({ ...a.last!, holds: a.holds || undefined })),

    left: () => Math.max(0, ...actors.filter((a) => a.quick && !a.gone && a.clip.length > 1).map((a) => a.start + a.clip[a.clip.length - 2].t1 - wall)),

    preload(list) {
      for (const s of list) if (!ahead.some((x) => x.set === s.set && x.flavor === (s.flavor ?? ''))) ahead.push({ set: s.set, flavor: s.flavor ?? '' });
      if (!coming && ahead.length) coming = window.setTimeout(() => idle(paintAhead), 250);
    },

    async cheerAll(whos) {
      const all = whos.map(find).filter((a): a is Actor => !!a);
      let i = 0;
      await Promise.all(all.map((a) => (a.cast.keeper ? (beam(a), sleep(0.8)) : hop(a, (i++ % 3) * 1.5 * tick()))));
    },

    async plop(who, treat) {
      const a = find(who), t = parseTreat(treat), n = t?.flavors.length ?? 0;
      if (!a || !t) return;
      const at = a.clip[a.clip.length - 1], D = a.draws[at.draw], prop = D.prop;
      const settle_ = () => {
        // what they hold is now `treat`; the scoop squashes, springs and sits, and the knees give a little under it
        take(a, treat); a.sig = '';
        if (a.last) a.last = { ...a.last, holds: treat };
        const give = (o: any) => ({ ...D.d, ...o }), base = { phi: D.phi, mirror: D.mirror, expr: at.expr, x: at.x };
        if (D.kind !== POSE) return;
        setClip(a, reduce ? [{ ...base, d: D.d, dur: 1 }] : [
          { ...base, d: give({ knees: (D.d.knees ?? 0) + 16, nod: (D.d.nod ?? 0) + 3 }), dur: tick(), sq: 0.3 },
          { ...base, d: give({ knees: (D.d.knees ?? 0) + 7 }), dur: tick(), sq: -0.12 },
          { ...base, d: D.d, dur: tick(), sq: 0.07 },
          { ...base, d: D.d, dur: 1 },
        ], 1, prop ?? 'R');
      };
      if (reduce || !prop || D.kind !== POSE || !n || !cw) { settle_(); full = true; return; }
      // the scoop alone, drawn where it will land; it falls from above the picture
      const P = jointsOf(a, D.d, D.phi, a.x + a.org - org()), h = P['hand' + prop], s = coneScale(a), y = h.y + scoopAt(t, n - 1) * s;
      rec.reset(dpr); rec.scale(U, U); scoop(rec, h.x, y, 30 * s, t.flavors[n - 1], t.flavors[n - 1] + (n - 1));
      const f = figPen.renderDrawing(rec, { scale: BASE_S * a.k * a.size * U });
      const held = keepCopy(f);
      if (drop) { const r = drop.res; drop = null; r(); }
      const fall = f.y + f.h;
      await new Promise<void>((res) => { drop = { f: held, t0: wall, dur: 0.44, h: fall, y: -fall, res: () => { settle_(); res(); } }; });
      await until(a, 4 * tick());
    },

    async act(who, fr) {
      const a = find(who);
      if (!a) return;
      if (a.cast.keeper) { beam(a); return sleep(SAY); }
      const face = FRAME_FACES[fr], body = FRAME_BODY[fr];
      const ex = exprIndex(face.face);
      // turn to the three-quarter view, toward where they were facing
      const was = shownPhi(a), right = was <= Math.PI / 2 + 1e-6;
      const phi = right ? PHI_3Q : Math.PI - PHI_3Q, mirror = !right;
      const segs: Seg[] = [], hd = holding(body.pose), hold = a.treat ? hd.hold : null;   // what they carry stays in hand
      const v = variantOf(body.pose);
      const play: [number, number | string][] = reduce ? v.play.slice(-1) : v.play;
      let used = 0;
      for (let i = 0; i < play.length - 1; i++) used += Math.max(tick(), holdSec(play[i][1]));
      const twN = (EXPRESSIONS as any)[face.face]?.twinkle && !reduce ? Math.max(1, Math.round(TWINKLE_SECONDS * fps)) : 0;
      let t = 0, k = 0;
      play.forEach(([fi, h], i) => {
        const d = derive(v.frames[fi], { mirror, hold });
        const dur = i === play.length - 1 ? Math.max(holdSec(h), SAY - used) : Math.max(tick(), holdSec(h));
        const phiI = i === 0 && !reduce && Math.abs(was - phi) > TURN_MIN ? (was + phi) / 2 : phi;
        // split each drawing into ticks while the colour eases up and the glint flashes
        let left = dur;
        while (left > 1e-6) {
          const sat = reduce ? 3 : Math.min(3, Math.floor((t / EASE) * 3) + 1);
          const tw = k < twN ? k + 1 : 0;
          const easing = sat < 3 || tw > 0;
          const d1 = easing ? Math.min(left, tick()) : left;
          segs.push({ d, phi: phiI, mirror, expr: ex, dur: d1, sat, tw });
          left -= d1; t += d1; k++;
        }
      });
      const sayEnd = t;
      // ease back: the colour steps down, then a breakdown toward standing, then stand
      const lastD = derive(v.frames[play[play.length - 1][0]], { mirror, hold });
      const stand = derive(standDrawing(), { mirror, hold });
      if (!reduce) {
        segs.push({ d: lastD, phi, mirror, expr: ex, dur: EASE / 3, sat: 2 });
        segs.push({ d: between(lastD, stand, 0.5), phi, mirror, expr: X_SMILE, dur: EASE / 3, sat: 1 });
      }
      segs.push({ d: stand, phi, mirror, expr: X_SMILE, dur: 1e9, sat: 0 });
      a.phi = phi; a.mirror = mirror;
      // the state it ends in, so a following show() of the same standing state doesn't restart it
      a.sig = `${a.x / K}|stand|${right ? 'right' : 'left'}|${a.holds}|${X_SMILE}|${a.smear}|`;
      setClip(a, segs, face.saturation, mirror ? other(hd.prop) : hd.prop);
      await until(a, sayEnd);
    },

    tubs: () => [...hits.querySelectorAll<HTMLElement>('.ry-tub')],

    async ready() {
      await fontsIn;
    },

    settle() {
      if (pan) { const r = pan.res; pan = null; cam = 0; r(); }
      land();
      if (drop) { const r = drop.res; drop = null; r(); }
      for (const a of actors) { a.ei = a.clip.length - 1; if (a.leaving) a.gone = true; for (const w of a.waits) w.res(); a.waits.length = 0; }
      full = true; step();
    },

    snapshot() {
      step();
      const c = document.createElement('canvas'); c.width = cw; c.height = chh;
      c.getContext('2d')!.drawImage(cv, 0, 0);
      return c;
    },
  };
  return api;
}
