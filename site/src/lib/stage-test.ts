// Stage test (planning/lessons-plan.md §15): one scene in pencil outline +
// watercolour fill at a low frame rate. The first trial of the canvas stage;
// not a lesson, not linked from the sidebar or the lesson index.
//
// Follows the scene recipe in the lab's lib/README.md and §15's performance rules:
// - the set (Tenpenny Creamery counter, simplified from scene-art.ts) is recorded
//   through a Recorder and painted once through Pencil + wash into two cached
//   bitmaps: the back (wall, floor, menu board, clock) and the cabinet front,
//   so the keeper stands between them with his legs hidden;
// - figure drawings are cached in a FrameCache, keyed (as a number, so a tick
//   builds no strings) on character | drawing (walk frame or pose drawing) |
//   expression | saturation step | boil state | glint step;
// - the customer's acting comes from the lab's pose module (lib/pose.js): after
//   the walk Bun keeps facing the counter and ponders there (arms crossed, the
//   pondering face), then turns to the viewer as he resolves and the bubble
//   appears (back hand on the hip, the fist pumps twice, the resolute face, the
//   glint, colour eased up), and eases back to standing. The timeline is built
//   once per frame rate from the poses' own keyframes and holds;
// - the keeper wears the same neutral face as everyone (author, 2026-12-24: no
//   separate NPC face for now; the lab's beaming face is kept but unused);
// - each tick repaints only the union of the boxes that changed;
// - everything runs behind the frame tick; the loop stops while the tab is hidden.
//
// The character art is the vendored lab copy (src/vendor/characters/, never
// hand-edited). The frame → face mapping comes from frame-faces.ts.
// Debug URL params: ?t=<s> holds the sequence at t seconds; ?fps=6|8|12;
// ?q=sharp|normal|fast; ?rm=1 forces reduced motion; ?log=1 logs the meter.

import { makeGait, GAITS, BODIES } from '../vendor/characters/lib/gait.js';
import { makeView, projectPose, newProjection, headTurn, drawFigure } from '../vendor/characters/lib/figure.js';
import { HEADS } from '../vendor/characters/lib/head.js';
import { twinkleAt, TWINKLE_SECONDS } from '../vendor/characters/lib/face.js';
import { Recorder, Pencil, FrameCache, drawFrame, boilState } from '../vendor/characters/lib/pencil.js';
import { makePoser, POSES, DEFAULT_VARIANTS, POSE_JOINTS, between, screenTilt } from '../vendor/characters/lib/pose.js';
import { FRAME_FACES, LESSON_LOOK, frameIconSVG } from './frame-faces';

type Ctx = any; // a Canvas-2D-like context (a real one or the pencil Recorder)

/* ---------------------------------------------------------------------------
   Layout, in set units (the stage is SET_W × SET_H, 16:9).
--------------------------------------------------------------------------- */
const SET_W = 1600, SET_H = 900;
const QUALITY: Record<string, number> = { sharp: 1.5, normal: 1, fast: 0.7 };
const BASE_S = 3.1;                  // set units per world unit (lib/gait.js units) for the customer
const EPS = 0.18;                    // camera elevation, rad
const STAND = 31;                    // drawing index: the standing drawing (before the poses take over, and for the keeper)
const POSE0 = 16;                    // drawing indices from here up are pose drawings (walk frames stay below)
const CAB = { x0: 560, x1: 1520, top: 580 };

/* Timeline, seconds */
const SETTLE = 0.375, SAY = 2.6, EASE = 0.375, GAP = 0.7, REPLY = 1.8;
const PONDER = [0.75, 0.625];        // holds for the two arms-crossed drawings (after one tick of the breakdown)
/* The customer's camera: the walk is seen nearly side-on, and he stays that way,
   facing the ice creams, through the stop and the ponder (lab pose-lab's
   near-profile camera, orbit 29°). He turns to the three-quarter view (orbit 64°)
   as he resolves: the pump's wind-up drawing is seen halfway round. */
const PHI_WALK = 0.5, PHI_TURN = 0.8, PHI_POSE = 64 * Math.PI / 180;

/* Placeholder cast and hues (planning/lessons-plan.md §15: the lab's animals). */
const STAND_GAIT = { hipAmp: 0, kneeAmp: 0, ankleAmp: 0, armSwing: 0, elbowSw: 0, pelvRot: 0, list: 0, sway: 0, bounce: 0, lean: 0, stepW: 3, armOut: 9, elbow: 14 };

const GO_AHEAD = FRAME_FACES['go-ahead'];
// expression index → lab face name. Pondering is the stage's own beat before the
// line (not a frame face), so it is named here rather than in frame-faces.ts.
const EXPR = ['neutral', GO_AHEAD.face, 'pondering'];
const NEUTRAL = 0, RESOLUTE = 1, PONDERING = 2;

type Char = {
  who: number; head: any; hue: number; x: number; floor: number; k: number;
  walk: any; stand: any; view: any; shadow: number[] | null;
  // tick state
  frame: number; dx: number; pdx: number; expr: number; sat: number; tw: number; boil: number;
  key: number; f: any; bx0: number; by0: number; bx1: number; by1: number;
};

function standGait(look: number) {
  const g = makeGait({ ...BODIES.Chubby, ...STAND_GAIT, look });
  g.params.hipOff = -g.legAngles(0).hip;   // thighs straight down (the hip curve's mean is ~7° forward)
  g.invalidate();
  return g;
}

/* ---------------------------------------------------------------------------
   The set, in plain Canvas 2D calls (traceable by the Recorder). Simplified
   from scene-art.ts counterBack / counterFront; colours from its PAL.
--------------------------------------------------------------------------- */
const LINE = '#4A4540';
function box(c: Ctx, part: string, x: number, y: number, w: number, h: number, col: string, r = 0) {
  c.part = part; c.fillStyle = col; c.beginPath();
  if (r > 0) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
  c.fill();
}
function oval(c: Ctx, part: string, x: number, y: number, rx: number, ry: number, col: string) {
  c.part = part; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
}
/** a pencil line: a dark stroke at alpha a becomes graphite at that pressure */
function pline(c: Ctx, x0: number, y0: number, x1: number, y1: number, a: number, w: number) {
  c.part = 'lines'; c.strokeStyle = LINE; c.globalAlpha = a; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.globalAlpha = 1;
}

const TUBS = ['#F6EBC8', '#ACA0CB', '#8A5A40', '#B4DDC6', '#F2AFB5', '#E0B67F', '#C6D59A', '#ECE8E0', '#F4C26A', '#946650', '#F7F3EA', '#C7A483'];
const TUBS_DK = ['#E6D6A6', '#9184B8', '#6F4631', '#96CBB0', '#E5949E', '#CC9E62', '#AABF7C', '#D2CDC3', '#EAA94C', '#7A513E', '#E3DCCB', '#AD8A66'];

function drawSetBack(c: Ctx) {
  // mint beadboard wall, trim and baseboard
  // (big shapes run past the frame, so their soft wash edges and outlines fall outside it)
  box(c, 'wall', -60, -60, SET_W + 120, 772, '#C3DFCB');
  for (let x = 20; x < SET_W; x += 27) pline(c, x, 24, x, 690, 0.3, 1.6);
  box(c, 'trim', -60, -60, SET_W + 120, 82, '#A9CCB5');
  box(c, 'baseboard', -60, 688, SET_W + 120, 24, '#AFD1BA');
  // honey pine floor
  box(c, 'floor', -60, 712, SET_W + 120, SET_H - 712 + 60, '#D8A863');
  for (const y of [742, 780, 826, 878]) pline(c, 0, y, SET_W, y, 0.32, 1.6);
  for (let i = 0; i < 9; i++) { const x = (i * 211 + (i % 2) * 90) % SET_W + 40, y = [712, 742, 780, 826][i % 4]; pline(c, x, y + 2, x, y + [30, 38, 46, 52][i % 4] - 2, 0.3, 1.6); }
  // black felt menu board in a honey frame, centred above the keeper
  const mx = 836, my = 112, mw = 408, mh = 228;
  box(c, 'menuFrame', mx - 14, my - 14, mw + 28, mh + 28, '#C59350', 6);
  box(c, 'felt', mx, my, mw, mh, '#55535C', 2);
  for (let i = 0; i < 7; i++) {
    const y = my + 26 + i * 29;
    oval(c, 'swatch' + i, mx + 30, y, 8, 8, TUBS[(i * 5) % 12]);
    box(c, 'row' + i, mx + 48, y - 5, 92 + ((i * 37) % 64), 10, '#EEE8DC', 5);
  }
  pline(c, mx + 268, my + 22, mx + 268, my + mh - 22, 0.5, 2);
  for (let i = 0; i < 3; i++) box(c, 'price' + i, mx + 300, my + 40 + i * 62, 70, 14, '#EEE8DC', 6);
  // the round school clock, centred above the menu
  const cx = 1040, cy = 62;
  oval(c, 'clockRim', cx, cy, 38, 38, '#46557A');
  oval(c, 'clockFace', cx, cy, 31, 31, '#FBF8F0');
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, s = Math.sin(a), k = -Math.cos(a); pline(c, cx + s * 24, cy + k * 24, cx + s * 28, cy + k * 28, 0.85, 2.4); }
  pline(c, cx, cy, cx, cy - 21, 1, 4); pline(c, cx, cy, cx + 15, cy + 6, 1, 3.4);
  oval(c, 'clockPin', cx, cy, 4, 4, '#C8473A');
}

function drawSetFront(c: Ctx) {
  const { x0, x1, top } = CAB, w = x1 - x0;
  // the long glass dipping cabinet: a row of round tubs behind the glass
  box(c, 'glass', x0, top + 12, w, 136, '#DCE8E6');
  for (let i = 0; i < 12; i++) {
    const x = x0 + 40 + i * 80;
    box(c, 'tub' + i, x - 27, 664, 54, 50, '#EFE5D1', 4);
    oval(c, 'heap' + i, x, 664, 28, 13, TUBS[i]);
    oval(c, 'heapTop' + i, x - 5, 658, 15, 8, TUBS_DK[i]);
  }
  box(c, 'rim', x0 - 8, top, w + 16, 16, '#C3C8CD', 4);
  box(c, 'rail', x0, top + 146, w, 14, '#C3C8CD');
  // salmon base with inset panels
  box(c, 'base', x0, top + 160, w, 850 - (top + 160), '#E9978A');
  for (let i = 0; i < 8; i++) box(c, 'inset' + i, x0 + 20 + i * 118, top + 178, 96, 84, '#F4C2B5', 4);
  // pistachio corner posts
  box(c, 'postL', x0 - 18, top - 4, 26, 864 - top + 4, '#B7CE9B', 4);
  box(c, 'postR', x1 - 8, top - 4, 26, 864 - top + 4, '#B7CE9B', 4);
}

/* ---------------------------------------------------------------------------
   The page
--------------------------------------------------------------------------- */
export function mountStageTest(root: HTMLElement) {
  const q = new URLSearchParams(location.search);
  const stage = root.querySelector<HTMLElement>('.st-stage')!;
  const cv = root.querySelector<HTMLCanvasElement>('.st-canvas')!;
  const overlay = root.querySelector<HTMLElement>('.st-overlay')!;
  const ctx = cv.getContext('2d')!;
  const fpsSel = root.querySelector<HTMLSelectElement>('.st-fps')!;
  const qSel = root.querySelector<HTMLSelectElement>('.st-quality')!;
  const out = (k: string) => root.querySelector<HTMLElement>(`[data-m="${k}"]`)!;
  const M = { paint: out('paint'), miss: out('miss'), hit: out('hit'), cache: out('cache'), dpr: out('dpr'), set: out('set'), size: out('size') };

  const reduce = q.get('rm') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frozen = q.has('t') ? Math.max(0, Number(q.get('t')) || 0) : -1;
  const log = q.get('log') === '1';
  let fps = Number(q.get('fps')) || 8; if (![6, 8, 12].includes(fps)) fps = 8;
  fpsSel.value = String(fps);
  const small = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, innerWidth) < 700;
  // small screens start Sharp: at 0.7 the pencil grain and wobble read too coarse on a
  // phone-sized stage (author, 2026-12-24, after the phone test); desktop stays Normal
  let quality = q.get('q') && QUALITY[q.get('q')!] ? q.get('q')! : small ? 'sharp' : 'normal';
  qSel.value = quality;

  /* the cast */
  const mk = (who: number, head: any, hue: number, x: number, floor: number, k: number, phi: number, look: number, shadow: boolean): Char => ({
    who, head, hue, x, floor, k,
    walk: makeGait({ ...BODIES.Chubby, ...GAITS.Brisk, look: 0.5 }), stand: standGait(look),
    view: makeView({ phi, eps: EPS }), shadow: shadow ? [0, 0, 0, 0, 0.5] : null,
    frame: -1, dx: 0, pdx: 0, expr: 0, sat: 0, tw: 0, boil: 0, key: -1, f: null, bx0: 0, by0: 0, bx1: 0, by1: 0,
  });
  // the keeper behind the cabinet, turned a little toward the customer; the customer walks in from the left
  const keeper = mk(0, HEADS.Biscuit, 36, 1040, 772, 0.92, Math.PI / 2 + 0.3, 0.5, false);
  const cust = mk(1, HEADS.Bun, 345, 430, 862, 1, PHI_WALK, 0.7, true);
  const CAST = [keeper, cust];

  /* the walk: whole cycles, ending where the customer stands */
  const gw = cust.walk, cps = gw.cyclesPerSecond(), cosPhi = Math.cos(cust.view.phi);
  const cycles = reduce ? 0 : Math.ceil((cust.x + 170) / (BASE_S * cosPhi) / gw.stride);
  const walkEnd = cycles / cps;
  const startX = cust.x - cycles * gw.stride * cosPhi * BASE_S;
  let N = 8;                                 // drawings per walk cycle, at the chosen fps
  const setN = () => { N = Math.max(4, Math.round(fps / cps)); };
  setN();
  /* the acting: a list of segments built once per frame rate (no allocation per tick).
     Each holds a pose drawing (index POSE0 + n into DRAW) until t1, at a camera
     orbit and with a face; the bubble, glint and colour follow tSay / tSayEnd. */
  const poser = makePoser(cust.stand.params);
  // the figure params for pose drawings (headTilt set per drawing). How far the head turns to the
  // camera: in the walk's view, the walk's own look, so he faces exactly as he walked from the last
  // walk drawing through the stop and the ponder; once turned, the stand's (more to the viewer).
  const PP = { ...cust.stand.params, headTilt: 0 };
  const LOOK_WALK = cust.walk.params.look, LOOK_TURNED = cust.stand.params.look;
  type Seg = { id: number; phi: number; expr: number; t1: number };
  const DRAW: any[] = [], DPHI: number[] = [], SEGS: Seg[] = [];
  let tSay = 0, tSayEnd = 0, tReply = 0, tReplyEnd = 0;
  const holdSec = (h: number | string) => (typeof h === 'string' ? parseFloat(h) : h / fps);
  function buildTimeline() {
    DRAW.length = 0; DPHI.length = 0; SEGS.length = 0;
    let t = walkEnd;
    const push = (d: any, phi: number, expr: number, dur: number) => {
      let i = DRAW.findIndex((x, k) => x === d && DPHI[k] === phi);
      if (i < 0) { i = DRAW.length; DRAW.push(d); DPHI.push(phi); }
      t += Math.max(1 / fps, dur);
      SEGS.push({ id: POSE0 + i, phi, expr, t1: t });
    };
    const tick = 1 / fps;
    const stand = POSES.stand.variants[DEFAULT_VARIANTS.stand].frames[0];
    const X = POSES['arms-crossed'].variants['elbows-in'];   // the arms-crossed variant that reads from the side
    const Pu = POSES['hip-and-pump'].variants[DEFAULT_VARIANTS['hip-and-pump']];  // fist beside the head, twice
    // the turn, a moment standing, then the ponder: the breakdown, the pose, the head tipped a little further
    push(stand, PHI_WALK, 0, SETTLE);
    if (!reduce) push(X.frames[0], PHI_WALK, PONDERING, tick);
    if (!reduce) push(X.frames[1], PHI_WALK, PONDERING, PONDER[0]);
    push(X.frames[2], PHI_WALK, PONDERING, reduce ? PONDER[0] + PONDER[1] : PONDER[1]);
    // the resolve, with the line: the pose's own play list (wind-up, up, down, up, down, held), the hold stretched to fill SAY
    tSay = t;
    const play = reduce ? Pu.play.slice(-1) : Pu.play;
    let used = 0;
    for (let i = 0; i < play.length - 1; i++) used += Math.max(tick, holdSec(play[i][1]));
    play.forEach(([fi, h]: [number, number | string], i: number) =>
      push(Pu.frames[fi], i === 0 && !reduce ? PHI_TURN : PHI_POSE, RESOLUTE, i === play.length - 1 ? Math.max(holdSec(h), SAY - used) : holdSec(h)));
    tSayEnd = t;
    // back to standing: a breakdown while the colour eases down, then stand
    const last = Pu.frames[play[play.length - 1][0]];
    if (!reduce) push(between(last, stand, 0.5), PHI_POSE, 0, tick);
    push(stand, PHI_POSE, 0, 1e9);
    tReply = tSayEnd + EASE + GAP; tReplyEnd = tReply + REPLY;
  }
  buildTimeline();
  if (log) console.log(`[stage] stride=${gw.stride.toFixed(1)} cycles=${cycles} walkEnd=${walkEnd.toFixed(2)} ponder=${(walkEnd + SETTLE).toFixed(2)} say=${tSay.toFixed(2)}-${tSayEnd.toFixed(2)} reply=${tReply.toFixed(2)}-${tReplyEnd.toFixed(2)}`);

  /* bubbles: made once, shown and hidden */
  const bubble = (html: string, title: string) => {
    const b = document.createElement('div');
    b.className = 'pl-bubble st-bubble'; b.hidden = true; b.title = title; b.innerHTML = html;
    overlay.append(b); return b;
  };
  const sayB = bubble(`<span class="pl-frame" data-frame="go-ahead" aria-hidden="true">${frameIconSVG('go-ahead')}</span><span class="pl-cl">Ounahe eth benh</span>`, '“I’m going ahead with mint”');
  const replyB = bubble('<span class="pl-cl">O!</span>', '“thanks!”');
  const anchor = { say: { x: 0, y: 0 }, reply: { x: 0, y: 0 } };

  /* drawing state */
  let W = 0, H = 0, dpr = 1, U = 1, cw = 0, chh = 0;
  const back = document.createElement('canvas'), bctx = back.getContext('2d')!;
  let front: any = null;
  const figPen = new Pencil({ dpr: 1 }), rec = new Recorder(), setRec = new Recorder();
  const cache = new FrameCache(64);
  const Pj = newProjection(), PjP = newProjection(POSE_JOINTS), HT = { psi: 0, gaze: 0, faceDrop: 0 };
  const FIG: any = { params: null, head: null, hue: 0, sat: 1, expression: 'neutral', faceLook: LESSON_LOOK, twinkle: 0, blink: 0, psi: 0, gaze: 0, faceDrop: 0, hands: null };
  const R: any = { scale: 1, boil: 0, flick: 0, shadow: null };
  let setMs = 0, full = true;

  function layout() {
    const r = stage.getBoundingClientRect();
    const nd = Math.min(QUALITY[quality] || 1, devicePixelRatio || 1);
    const nw = Math.max(1, Math.round(r.width * nd)), nh = Math.max(1, Math.round(r.height * nd));
    if (nw === cw && nh === chh && nd === dpr && front) { placeBubbles(); return; }
    W = r.width; H = r.height; dpr = nd; U = W / SET_W; cw = nw; chh = nh;
    cv.width = cw; cv.height = chh; back.width = cw; back.height = chh;
    figPen.setDensity(dpr);
    cache.clear();
    for (const ch of CAST) {
      const v = ch.view, S = BASE_S * ch.k * U;
      v.S = S; v.cx = ch.x * U; v.gy = ch.floor * U;
      if (ch.shadow) {
        const rx = (ch.stand.params.girth + ch.stand.params.hipW) * S * 0.9 * dpr;
        ch.shadow[0] = v.cx * dpr; ch.shadow[1] = v.gy * dpr; ch.shadow[2] = rx; ch.shadow[3] = Math.max(3, rx * Math.sin(EPS) * 1.1);
      }
      ch.key = -1; ch.f = null;
    }
    paintSet();
    // bubble anchors: above each standing head (Bun's ears stand up; Biscuit's flop)
    {
      // the customer speaks in the pose view, standing; the bubble sits over his head there
      const v = cust.view, J = poser.pose(DRAW[0]), phi = v.phi;
      v.phi = PHI_POSE; v.x = 0; projectPose(J, v, PjP, POSE_JOINTS); v.phi = phi;
      anchor.say.x = PjP.head.x / U; anchor.say.y = (PjP.head.y - cust.stand.params.headR * v.S * 1.75) / U;
      const K = keeper.stand.worldPose(0, 0); keeper.view.x = K.pelvis.x; projectPose(K, keeper.view, Pj);
      anchor.reply.x = Pj.head.x / U; anchor.reply.y = (Pj.head.y - keeper.stand.params.headR * keeper.view.S * 1.2) / U;
    }
    placeBubbles();
    full = true;
  }

  function paintSet() {
    const t0 = performance.now();
    const pen = new Pencil({ dpr });                 // dropped after the set is painted (its buffers are stage-sized)
    const S = BASE_S * U;
    setRec.reset(dpr); setRec.scale(U, U); drawSetBack(setRec);
    pen.begin(cw, chh); pen.background(bctx);
    const t1 = performance.now();
    pen.replay(setRec, { scale: S });
    const t2 = performance.now();
    pen.finish(bctx, 0, 0, { grainOver: true });
    const t3 = performance.now();
    setRec.reset(dpr); setRec.scale(U, U); drawSetFront(setRec);
    const b = setRec.bounds(Math.ceil(16 * dpr));
    front = pen.renderDrawing(setRec, { scale: S, box: { x: b.x, y: b.y, w: b.w, h: b.h }, paperX: b.x, paperY: b.y });
    setMs = performance.now() - t0;
    if (log) console.log(`[stage] set: begin+paper ${(t1 - t0).toFixed(0)} ms, back replay ${(t2 - t1).toFixed(0)} ms, back finish (wash) ${(t3 - t2).toFixed(0)} ms, front ${(performance.now() - t3).toFixed(0)} ms; wash ${pen.water ? 'WebGL' : 'off'}`);
  }

  function placeBubbles() {
    place(sayB, anchor.say.x, anchor.say.y);
    place(replyB, anchor.reply.x, anchor.reply.y);
  }
  function place(b: HTMLElement, ax: number, ay: number) {
    if (b.hidden) return;
    const sw = stage.clientWidth, sh = stage.clientHeight, px = ax * sw / SET_W, py = ay * sh / SET_H, bw = b.offsetWidth, m = 6;
    const left = Math.max(m, Math.min(sw - bw - m, px - bw / 2));
    b.style.left = `${left}px`; b.style.bottom = `${sh - py}px`;
    b.style.setProperty('--tail', `${Math.max(14, Math.min(bw - 14, px - left))}px`);
  }
  let shown = 0;                                       // 0 none, 1 the customer's line, 2 the keeper's
  function bubbles(t: number) {
    const want = t >= tSay && t < tSayEnd ? 1 : t >= tReply && t < tReplyEnd ? 2 : 0;
    if (want === shown) return;
    shown = want;
    sayB.hidden = want !== 1; replyB.hidden = want !== 2;
    if (want === 1) place(sayB, anchor.say.x, anchor.say.y);
    if (want === 2) place(replyB, anchor.reply.x, anchor.reply.y);
  }

  /* per-tick state: the pose frame, offset, face, saturation step and glint step */
  function customerAt(t: number, boil: number) {
    const c = cust;
    c.expr = 0; c.sat = 0; c.tw = 0; c.dx = 0; c.boil = boil;
    if (t < walkEnd) {
      const qn = Math.floor(t * cps * N);
      c.frame = qn % N; c.boil = 0;                    // a walk changes drawing every tick anyway
      c.dx = Math.round((startX + gw.travel(qn / N) * cosPhi * BASE_S - c.x) * U * dpr);
      return;
    }
    let k = 0; while (k < SEGS.length - 1 && t >= SEGS[k].t1) k++;
    c.frame = SEGS[k].id; c.expr = SEGS[k].expr;
    if (t >= tSay && t < tSayEnd) {
      // the speaker is the go-ahead frame's subject: resolute, colour eased up, the glint flashes once
      c.expr = RESOLUTE; c.sat = Math.min(3, Math.floor(((t - tSay) / EASE) * 3) + 1);
      if (t - tSay < TWINKLE_SECONDS) c.tw = Math.floor((t - tSay) * fps) + 1;
    } else if (t >= tSayEnd && t < tSayEnd + EASE) {
      c.sat = 2 - Math.min(2, Math.floor(((t - tSayEnd) / EASE) * 3));   // 2, 1, 0
      c.expr = c.sat >= 2 ? RESOLUTE : 0;
    }
  }
  const keyOf = (c: Char) => (((((c.who * 32 + c.frame) * 4 + c.expr) * 4 + c.sat) * 4 + c.boil) * 16 + c.tw);

  function protect(c: Char) {                          // keep a held drawing from being recycled by the LRU
    const m = cache.map, f = m.get(c.key);
    if (f) { m.delete(c.key); m.set(c.key, f); }
  }
  let missed = false;
  function drawing(c: Char, key: number) {
    let f = cache.get(key);
    if (f) return f;
    missed = true;
    for (const o of CAST) if (o !== c) protect(o);
    const v = c.view;
    if (c.frame >= POSE0 && c.frame !== STAND) {
      // a pose drawing (lib/pose.js), seen from its own camera orbit
      const i = c.frame - POSE0, J = poser.pose(DRAW[i]);
      v.phi = DPHI[i]; v.x = 0; projectPose(J, v, PjP, POSE_JOINTS); headTurn(v, J.gc, DPHI[i] === PHI_WALK ? LOOK_WALK : LOOK_TURNED, J.nod, HT);
      PP.headTilt = screenTilt(J, v.phi);
      rec.reset(dpr);
      FIG.params = PP; FIG.hands = J.hands;
      return finish(c, key, PjP);
    }
    const walking = c.frame !== STAND, g = walking ? c.walk : c.stand;
    if (c === cust) v.phi = PHI_WALK;                    // back to the walk's side-on view
    const J = g.worldPose(walking ? c.frame / N : 0, 0);
    v.x = J.pelvis.x; projectPose(J, v, Pj); headTurn(v, J.gc, g.params.look, g.params.headNod, HT);
    rec.reset(dpr);
    FIG.params = g.params; FIG.hands = null;
    return finish(c, key, Pj);
  }
  function finish(c: Char, key: number, Pq: any) {
    const v = c.view;
    FIG.head = c.head; FIG.hue = c.hue;
    FIG.sat = 1 + (GO_AHEAD.saturation - 1) * c.sat / 3;
    FIG.expression = EXPR[c.expr];
    FIG.twinkle = c.tw ? twinkleAt((c.tw - 0.5) / fps) : 0;
    FIG.psi = HT.psi; FIG.gaze = HT.gaze; FIG.faceDrop = HT.faceDrop;
    drawFigure(rec, Pq, v, FIG);
    R.scale = v.S; R.boil = c.boil; R.shadow = c.shadow;
    return cache.render(key, figPen, rec, R);
  }

  /* dirty rectangle, device px */
  let dx0 = 0, dy0 = 0, dx1 = 0, dy1 = 0, dirty = false;
  const grow = (x0: number, y0: number, x1: number, y1: number) => {
    if (!dirty) { dirty = true; dx0 = x0; dy0 = y0; dx1 = x1; dy1 = y1; return; }
    if (x0 < dx0) dx0 = x0; if (y0 < dy0) dy0 = y0; if (x1 > dx1) dx1 = x1; if (y1 > dy1) dy1 = y1;
  };
  function update(c: Char, key: number) {
    if (key === c.key && c.dx === c.pdx && c.f && !full) return;
    if (c.f) grow(c.bx0, c.by0, c.bx1, c.by1);
    c.pdx = c.dx;
    c.f = drawing(c, key); c.key = key;
    c.bx0 = c.f.x + c.dx; c.by0 = c.f.y; c.bx1 = c.bx0 + c.f.w; c.by1 = c.by0 + c.f.h;
    grow(c.bx0, c.by0, c.bx1, c.by1);
  }
  function paint(x0: number, y0: number, x1: number, y1: number) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(cw, Math.ceil(x1)); y1 = Math.min(chh, Math.ceil(y1));
    const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    ctx.drawImage(back, x0, y0, w, h, x0, y0, w, h);
    drawFrame(ctx, keeper.f, keeper.dx, 0);
    if (front) drawFrame(ctx, front, 0, 0);
    drawFrame(ctx, cust.f, cust.dx, 0);
    ctx.restore();
  }

  /* the meter */
  const P = { sum: 0, n: 0, missSum: 0, missN: 0, hitSum: 0, hitN: 0, last: 0, lastMiss: 0 };
  function meter(wall: number) {
    if (wall - P.last < 0.5) return;
    P.last = wall;
    M.paint.textContent = P.n ? `${(P.sum / P.n).toFixed(2)} ms` : '–';
    M.miss.textContent = P.missN ? `${(P.missSum / P.missN).toFixed(1)} ms (last ${P.lastMiss.toFixed(1)})` : P.lastMiss ? `last ${P.lastMiss.toFixed(1)} ms` : '–';
    M.hit.textContent = P.hitN ? `${(P.hitSum / P.hitN).toFixed(2)} ms` : '–';
    M.cache.textContent = `${cache.hits} hits · ${cache.misses} misses · ${cache.map.size} kept`;
    M.dpr.textContent = `${dpr} (device ${devicePixelRatio || 1})`;
    M.set.textContent = `${setMs.toFixed(0)} ms`;
    M.size.textContent = `${cw}×${chh}`;
    if (log) console.log(`[stage] t=${seq.toFixed(2)} paint=${M.paint.textContent} miss=${M.miss.textContent} hit=${M.hit.textContent} cache=${M.cache.textContent} dpr=${dpr} set=${M.set.textContent} size=${cw}x${chh}`);
    P.sum = P.n = P.missSum = P.missN = P.hitSum = P.hitN = 0;
  }

  /* the loop: rAF, gated to the frame tick */
  let raf = 0, last = 0, wall = 0, next = 0, seq = 0, seqStart = 0;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    let dt = now - last; last = now;
    if (dt > 100) dt = 100; else if (dt < 0) dt = 0;
    wall += dt / 1000;
    if (wall < next) return;
    next += 1 / fps; if (next < wall) next = wall + 1 / fps;
    tick();
  }
  function tick() {
    const t0 = performance.now();
    seq = frozen >= 0 ? frozen : wall - seqStart;
    bubbles(seq);
    const boil = reduce ? 0 : boilState(wall, fps / 2, 3);
    keeper.frame = STAND; keeper.expr = NEUTRAL; keeper.sat = 0; keeper.tw = 0; keeper.boil = boil; keeper.dx = 0;
    customerAt(seq, boil);
    missed = false; dirty = false;
    update(keeper, keyOf(keeper));
    update(cust, keyOf(cust));
    if (full) { full = false; paint(0, 0, cw, chh); }
    else if (dirty) paint(dx0, dy0, dx1, dy1);
    else { meter(wall); return; }
    const ms = performance.now() - t0;
    P.sum += ms; P.n++;
    if (missed) { P.missSum += ms; P.missN++; P.lastMiss = ms; } else { P.hitSum += ms; P.hitN++; }
    meter(wall);
  }
  function start() { if (raf) return; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  function replay() { seqStart = wall; shown = -1; bubbles(0); }

  /* controls */
  root.querySelector('.st-replay')!.addEventListener('click', replay);
  fpsSel.addEventListener('change', () => { fps = Number(fpsSel.value); setN(); buildTimeline(); cache.clear(); for (const c of CAST) { c.key = -1; c.f = null; } full = true; next = wall; });
  qSel.addEventListener('change', () => { quality = qSel.value; layout(); });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  /* resize: respond at once, then at most every 250 ms, plus once when it settles (it repaints the set) */
  let rt = 0, lastResize = -1e9;
  new ResizeObserver(() => {
    clearTimeout(rt);
    if (performance.now() - lastResize > 250) { lastResize = performance.now(); layout(); }
    else rt = window.setTimeout(() => { lastResize = performance.now(); layout(); }, 150);
  }).observe(stage);

  layout();
  replay();
  if (!document.hidden) start();
}
