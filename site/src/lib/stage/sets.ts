// Stage sets for the picture lessons (planning/lessons-plan.md §14.1, §15): the
// Ŕlthsné Éaskrií, an ice cream shop on a Maine wharf, 1964, redrawn for the pencil-outline +
// watercolour stage.
//
// Each set is plain Canvas 2D drawing (paths, rects, ellipses, curves; fill and
// stroke; save/restore/translate/rotate/scale), so the lab's pencil Recorder
// (src/vendor/characters/lib/pencil.js) can trace it. No text, gradients, clips
// or dashes: the stage letters the painting itself, once it is dry (GEOM.labels, GEOM.menu). How the
// Recorder reads the calls:
// - an opaque fill is a SHAPE: its colour goes to the wash (pinned by `c.part`),
//   it erases the pencil lines under it, and its outline is traced in graphite.
//   Consecutive fills of one colour and part share one outline (their union);
// - a dark (lightness < 33) stroke or fill is a graphite MARK. pline() draws them
//   for clapboard, beadboard, plank and waffle lines; mark() for dots;
// - so every colour fill goes through wc(), which lifts too-dark palette colours
//   (navy, spruce, chocolate's dark) just over that threshold to keep them paint.
//
// Composed after scene-art.ts's streetBack / counterBack / counterFront / cardBack
// and its ingredient() / cone(), at twice the size (set units: 1600 × 900) and
// simplified: the stage can be ~380 CSS px wide on a phone, where small details
// turn to mush, so there are fewer and bolder shapes. The Kodachrome filter, grain
// and vignette are gone (the paper and the wash replace them). Flavour colours,
// the tub order and the palette come from scene-art.ts, so they stay single-sourced.
//
// Keep TypeScript syntax erasable (no enums/namespaces), like scene-art.ts.

import { FLAVORS, TUB_ORDER, PAL } from '../scene-art';
import { parseTreat, SPRINKLES, SPRINKLE_COLOURS, type Treat } from './treat';

export const SET_W = 1600, SET_H = 900;
/**
 * counter: the shop, cabinet on the right, customers queueing from the left.
 * aisle: the same room a few steps on, past the cabinet's right-hand end (WORLD: one
 * painting serves both, and the stage slides it to follow someone across).
 * card: a specimen plate for one treat. plain: bare paper and a soft wash, for people
 * with nothing round them. boardwalk: outdoors by the sea, very quiet.
 */
export type SetName = 'street' | 'counter' | 'aisle' | 'card' | 'plain' | 'boardwalk';
export type Ctx = any; // a Canvas-2D-like context (pencil Recorder)
export interface Rect { x: number; y: number; w: number; h: number }
export interface SetGeom {
  floor: number;                       // ground line (y) where customers / street people stand
  spots: Record<string, number>;       // named x positions: street {left, right}; counter and aisle {keeper, front, gap: how far apart people queue behind the front one}
  keeperFloor?: number;                // counter: the keeper's ground line, behind the cabinet
  tubs?: { flavor: string; rect: Rect }[];   // counter: one region per tub (TUB_ORDER), in set units
  gapFor?: (n: number) => number;      // counter: how far apart n people queue, so they fit (from 5 on the last may trail off the left edge), in set units
  spotsFor?: (n: number) => number[];  // aisle: standing places (x, set units) for n people, all at once; [0] is the head of the line, farthest right
  menu?: { board: Rect; rows: Rect[]; font: number };   // counter, aisle: the felt menu board (aisle: mostly off the left edge); the names go in the rows (up to 5), centred, `font` set units tall
  labels?: { rect: Rect; text: string; role: 'sign' }[]; // painted lettering
  door?: { opening: Rect; sill: number };   // street: the shop door's opening, and the ground line in it
  tag?: { x: number; y: number };      // card: where an HTML name tag's tail points (below the cone)
}

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const LINE = '#4A4540';                // pencil-line colour (dark: traced as graphite)

/* ------------------------------------------------------------- colours */

function hexToHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.length === 4 ? hex.slice(1).split('').map((ch) => ch + ch).join('') : hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslToHex(h: number, s: number, l: number) {
  const k = (n: number) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n: number) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
  return '#' + [f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, '0')).join('');
}
const WC = new Map<string, string>();
/** A colour the pencil paints rather than shading as graphite: lightness at least 0.36. */
function wc(col: string) {
  let v = WC.get(col);
  if (v) return v;
  v = col;
  if (col[0] === '#') { const [h, s, l] = hexToHsl(col); if (l < 0.36) v = hslToHex(h, s, 0.36); }
  WC.set(col, v);
  return v;
}

/** Deterministic PRNG (specks don't jump between paints). */
function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------- drawing kit */

function paint(c: Ctx, part: string, col: string) { c.part = part; c.fillStyle = wc(col); c.globalAlpha = 1; c.fill(); }
function box(c: Ctx, part: string, x: number, y: number, w: number, h: number, col: string, r = 0) {
  c.beginPath();
  if (r > 0) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
  paint(c, part, col);
}
function oval(c: Ctx, part: string, x: number, y: number, rx: number, ry: number, col: string, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); paint(c, part, col);
}
/** a filled polygon from a flat [x0, y0, x1, y1, …] list */
function poly(c: Ctx, part: string, pts: number[], col: string) {
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath(); paint(c, part, col);
}
/** a pencil line: a dark stroke at alpha a (≥ 0.3) becomes graphite at that pressure */
function pline(c: Ctx, x0: number, y0: number, x1: number, y1: number, a = 0.4, w = 1.6) {
  c.part = 'lines'; c.strokeStyle = LINE; c.globalAlpha = a; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.globalAlpha = 1;
}
/** a pencil polyline through a flat point list */
function plines(c: Ctx, pts: number[], a = 0.4, w = 1.6) {
  c.part = 'lines'; c.strokeStyle = LINE; c.globalAlpha = a; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.stroke(); c.globalAlpha = 1;
}
/** a graphite dot (eyes, beans, crumbs) */
function mark(c: Ctx, x: number, y: number, rx: number, ry = rx, a = 0.85, rot = 0) {
  c.part = 'marks'; c.fillStyle = LINE; c.globalAlpha = a;
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); c.globalAlpha = 1;
}
/** a hand-lettered squiggle (illegible on purpose) */
function squiggle(c: Ctx, x: number, y: number, w: number, amp: number, a = 0.6, lw = 1.6) {
  c.part = 'lines'; c.strokeStyle = LINE; c.globalAlpha = a; c.lineWidth = lw; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y);
  const n = Math.max(2, Math.round(w / (amp * 2.4)));
  for (let i = 0; i < n; i++) { const x0 = x + (i * w) / n, x1 = x + ((i + 1) * w) / n; c.quadraticCurveTo((x0 + x1) / 2, y + (i % 2 ? amp : -amp), x1, y); }
  c.stroke(); c.globalAlpha = 1;
}

/* ------------------------------------------------------------- flavours */

/* well-spaced speck positions on a unit disc (x right, y down), visited from a seeded start */
const SPOTS = [[-0.48, -0.2], [0.12, -0.46], [0.52, -0.08], [-0.12, 0.2], [0.34, 0.36], [-0.56, 0.36], [0.02, -0.02], [0.6, 0.26], [-0.3, -0.5]];

/** a few bold specks on a scoop or heap (cx, cy, radii rx × ry); dark ones are graphite */
function specks(c: Ctx, flavor: string, cx: number, cy: number, rx: number, ry: number, seed: string) {
  const f = FLAVORS[flavor] ?? FLAVORS.vanilla, R = rng(seed);
  let k = Math.floor(R() * SPOTS.length);
  const spot = () => { const [u, v] = SPOTS[k++ % SPOTS.length]; return [cx + (u + (R() - 0.5) * 0.1) * rx, cy + (v + (R() - 0.5) * 0.1) * ry]; };
  const r = Math.min(rx, ry * 1.6);
  switch (f.specks) {
    // vanilla seeds: tiny black dots, colour only (a tone), since a pencil outline would make them heavy at this size
    case 'beans':
      c.part = 'bean'; c.tag = 'tone'; c.fillStyle = f.speck; c.globalAlpha = 1;
      for (let i = 0; i < 9; i++) { const [x, y] = spot(), q = r * (0.03 + 0.025 * R()); c.beginPath(); c.ellipse(x, y, q, q, 0, 0, TAU); c.fill(); }
      c.tag = null;
      break;
    case 'chips': for (let i = 0; i < 5; i++) { const [x, y] = spot(); mark(c, x, y, r * 0.09, r * 0.06, 0.85, R() * 3); } break;
    case 'crumbs': for (let i = 0; i < 7; i++) { const [x, y] = spot(); mark(c, x, y, r * (0.04 + 0.05 * R()), r * 0.045, 0.9, R() * 3); } break;
    case 'seeds': for (let i = 0; i < 6; i++) { const [x, y] = spot(); oval(c, 'seed', x, y, r * 0.05, r * 0.08, f.speck); } break;
    case 'bits': for (let i = 0; i < 5; i++) { const [x, y] = spot(); oval(c, 'bit', x, y, r * 0.07, r * 0.06, f.speck, R() * 3); } break;
    case 'flakes': for (let i = 0; i < 4; i++) { const [x, y] = spot(); oval(c, 'flake', x, y, r * 0.13, r * 0.04, f.speck, R() * Math.PI); } break;
    // a ribbon across a flat heap; none on a round scoop, where any curve or pair of dashes reads as a face
    case 'swirl':
      if (ry < rx * 0.6) {
        c.part = 'swirl'; c.strokeStyle = wc(f.speck); c.globalAlpha = 1; c.lineWidth = ry * 0.22; c.lineCap = 'round';
        c.beginPath(); c.moveTo(cx - rx * 0.5, cy + ry * 0.15); c.quadraticCurveTo(cx - rx * 0.05, cy - ry * 0.6, cx + rx * 0.45, cy - ry * 0.05); c.stroke();
      }
      break;
  }
}

/** one scoop: a scalloped skirt, the ball, a few specks. sq: squashed (> 0) or stretched (< 0), from its underside */
export function scoop(c: Ctx, cx: number, cy: number, r: number, flavor: string, seed: string, sq = 0) {
  const f = FLAVORS[flavor] ?? FLAVORS.vanilla;
  if (sq) { c.save(); c.translate(cx, cy + r * 0.8); c.scale(1 + sq * 0.8, 1 - sq); c.translate(-cx, -cy - r * 0.8); scoop(c, cx, cy, r, flavor, seed); c.restore(); return; }
  for (let i = 0; i < 4; i++) oval(c, 'skirt', cx - r * 0.6 + i * r * 0.4, cy + r * 0.68, r * 0.28, r * 0.28, f.dark);
  if (flavor === 'coconut') {
    // white has to stay white: the wash tints a white shape's shadows cream or violet unless the shape's first
    // piece is tiny (it takes it for an eye), so a speck goes first.
    c.part = 'scoop'; c.fillStyle = f.base; c.beginPath(); c.ellipse(cx, cy, r * 0.03, r * 0.03, 0, 0, TAU); c.fill();
    oval(c, 'scoop', cx, cy, r, r, f.base);
    return;
  }
  oval(c, 'scoop', cx, cy, r, r, f.base);
  specks(c, flavor, cx, cy, r, r, seed);
}

/**
 * A held ice-cream cone prop. (x, y) is where a fist grips it: the middle of the
 * cone. At s = 1 the scoop radius is 30 set units and the waffle cone is 52 long
 * and 44 wide at the top; flavours stack bottom-up, 1–3 scoops (FLAVORS ids).
 */
export function drawCone(c: Ctx, x: number, y: number, s: number, flavors: string[], mayBeEmpty = false, sq = 0) {
  const r = 30 * s, top = y - 0.875 * r, tip = y + 0.875 * r, half = 0.74 * r;
  poly(c, 'cone', [x - half, top, x + half, top, x, tip], '#E3AF72');
  // the waffle: lines parallel to each side, kept inside the triangle
  const ax = x - half, bx = x + half, n = 3;
  for (let k = 1; k <= n; k++) {
    const t = k / (n + 1);
    pline(c, ax + t * (bx - ax), top, t * bx + (1 - t) * x, t * top + (1 - t) * tip, 0.42, 0.05 * r);
    pline(c, bx + t * (ax - bx), top, t * ax + (1 - t) * x, t * top + (1 - t) * tip, 0.42, 0.05 * r);
  }
  const fl = flavors.length || mayBeEmpty ? flavors.slice(0, 3) : ['vanilla'];
  if (!fl.length) { // an empty cone shows the inside of its rim, so it doesn't read as a carrot
    oval(c, 'coneRim', x, top, half, half * 0.26, '#E3AF72'); oval(c, 'coneIn', x, top, half * 0.8, half * 0.17, '#B98450');
  }
  fl.forEach((f, i) => scoop(c, x, top - r * 0.6 - i * r * 1.12, r, f, f + i, i === fl.length - 1 ? sq : 0));
}
/** the middle of the i-th scoop of a held treat, below (+) or above (-) the grip, at s = 1 */
export const scoopAt = (t: Treat, i: number) => 30 * ((t.vessel === 'cup' ? -1.04 : -1.475) - i * 1.12);

/** a paper cup of ice cream, gripped at the cup's middle; the same scoop size as drawCone */
function drawCup(c: Ctx, x: number, y: number, s: number, flavors: string[], sq = 0) {
  const r = 30 * s, top = y - 0.62 * r, bot = y + 0.72 * r;
  flavors.slice(0, 3).forEach((f, i, fl) => scoop(c, x, top - r * 0.42 - i * r * 1.12, r, f, f + i, i === fl.length - 1 ? sq : 0));
  poly(c, 'cup', [x - 1.08 * r, top, x + 1.08 * r, top, x + 0.74 * r, bot, x - 0.74 * r, bot], PAL.paper);
  poly(c, 'cupBand', [x - 0.99 * r, y - 0.26 * r, x + 0.99 * r, y - 0.26 * r, x + 0.86 * r, y + 0.26 * r, x - 0.86 * r, y + 0.26 * r], PAL.salmon);
  box(c, 'cupRim', x - 1.14 * r, top - 0.1 * r, 2.28 * r, 0.2 * r, PAL.paper, 0.1 * r);
}
/** sprinkles over one scoop at (cx, cy) */
function sprinkle(c: Ctx, cx: number, cy: number, r: number) {
  SPRINKLES.forEach(([u, v, deg, k], i) => {
    c.save(); c.translate(cx + u * r, cy + v * r); c.rotate(deg * DEG);
    box(c, 'sprinkle' + i, -0.17 * r, -0.07 * r, 0.34 * r, 0.14 * r, SPRINKLE_COLOURS[k], 0.07 * r);
    c.restore();
  });
}
/** Any treat (treat.ts), gripped at (x, y). An empty vessel is drawn empty. sq: the top scoop squashed as it lands. */
export function drawTreat(c: Ctx, x: number, y: number, s: number, t: Treat, sq = 0) {
  const r = 30 * s, cup = t.vessel === 'cup', n = Math.min(3, t.flavors.length);
  if (cup) drawCup(c, x, y, s, t.flavors, sq); else drawCone(c, x, y, s, t.flavors, true, sq);
  if (t.sprinkles && n) sprinkle(c, x, y + scoopAt(t, n - 1) * s, r);   // on the top one only
}

/** extents of drawCone at (x, y, s) with n scoops: for placing things around it */
export function coneBox(x: number, y: number, s: number, n = 1): Rect {
  const r = 30 * s, top = y - 0.875 * r - r * 0.6 - (Math.min(3, Math.max(1, n)) - 1) * r * 1.12 - r;
  return { x: x - r, y: top, w: 2 * r, h: y + 0.875 * r - top };
}

/* ------------------------------------------------------------- ingredients */

function leaf(c: Ctx, x: number, y: number, k: number, rot: number, col = '#7DB07A') {
  c.save(); c.translate(x, y); c.rotate(rot * DEG); c.scale(k, k);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(13, -15, 0, -32); c.quadraticCurveTo(-13, -15, 0, 0); c.closePath();
  paint(c, 'leaf', col);
  pline(c, 0, -4, 0, -26, 0.4, 1.4);
  c.restore();
}

/** The "what's in it" picture beside a flavour (scene-art ingredient()), centred on (x, y), ~90 units tall at k = 1. */
export function drawIngredient(c: Ctx, flavor: string, x: number, y: number, k = 1, mirror = false) {
  c.save(); c.translate(x, y); c.scale(mirror ? -k : k, k);
  switch (flavor) {
    case 'vanilla': // a pod and an orchid
      c.save(); c.rotate(-28 * DEG); box(c, 'pod', -46, -6, 92, 11, '#5A4636', 5.5); c.restore();
      for (let i = 0; i < 5; i++) { c.save(); c.translate(18, -18); c.rotate(i * 72 * DEG); oval(c, 'petal', 0, -16, 9, 17, '#FBF1D6'); c.restore(); }
      oval(c, 'orchid', 18, -18, 6, 6, '#EFC35A');
      break;
    case 'chocolate':
      box(c, 'bar', -40, -30, 80, 60, '#6B432B', 9);
      for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) box(c, 'square', -34 + q * 24, -24 + r * 26, 20, 22, '#8A5A40', 4);
      break;
    case 'coconut':
      oval(c, 'nut', -14, 4, 30, 30, '#86624A');
      mark(c, -22, -6, 3.6); mark(c, -10, -8, 3.6); mark(c, -16, 4, 3.6);
      oval(c, 'shell', 26, 18, 30, 18, '#86624A');
      oval(c, 'flesh', 26, 14, 24, 12, '#F7F3EA');
      break;
    case 'mint':
      leaf(c, -8, 32, 1.5, -25); leaf(c, 10, 32, 1.35, 30, '#6EA56E'); leaf(c, 0, 34, 1.1, 0, '#8CBF86');
      break;
    case 'strawberry': {
      for (let i = 0; i < 5; i++) { c.save(); c.translate(0, -22); c.rotate((i * 72 - 144) * DEG); oval(c, 'calyx', 0, -8, 5, 12, '#7DB07A'); c.restore(); }
      c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(26, -26, 24, 2); c.quadraticCurveTo(20, 26, 0, 36); c.quadraticCurveTo(-20, 26, -24, 2); c.quadraticCurveTo(-26, -26, 0, -22); c.closePath();
      paint(c, 'berry', '#D8545A');
      const R = rng('sb');
      for (let i = 0; i < 7; i++) oval(c, 'pip', -14 + R() * 28, -10 + R() * 34, 2, 3, '#F1DC8C');
      break;
    }
    case 'pistachio':
      for (const [dx, dy, r] of [[-20, 8, -20], [20, 0, 25], [0, -26, 5]]) {
        c.save(); c.translate(dx, dy); c.rotate(r * DEG);
        oval(c, 'shell', 0, 0, 17, 24, '#E4D5B2'); oval(c, 'kernel', 0, -2, 9, 17, '#98B95E');
        c.restore();
      }
      break;
    case 'oreo': // a plain sandwich cookie (no logo), side and face
      box(c, 'cookie', -44, 4, 56, 12, '#3B3835', 6); box(c, 'creme', -42, 14, 52, 8, '#F4F0E8', 4); box(c, 'cookie', -44, 21, 56, 12, '#3B3835', 6);
      oval(c, 'face', 26, -10, 26, 26, '#3B3835'); oval(c, 'faceIn', 26, -10, 19, 19, '#4A4543');
      for (let i = 0; i < 8; i++) mark(c, 26 + Math.cos(i * 0.785) * 12, -10 + Math.sin(i * 0.785) * 12, 2.4);
      break;
    case 'mango':
      // an oblong, kidney-shaped fruit, tilted, with a blush, a stem and a leaf at the top end
      c.save(); c.rotate(-22 * DEG);
      c.beginPath(); c.moveTo(-42, 4); c.quadraticCurveTo(-44, -26, -6, -26); c.quadraticCurveTo(34, -28, 42, -4); c.quadraticCurveTo(48, 18, 16, 24); c.quadraticCurveTo(-38, 32, -42, 4); c.closePath();
      paint(c, 'mango', '#F2B04E');
      c.part = 'blush'; c.tag = 'tone'; c.fillStyle = '#E2836F'; c.globalAlpha = 0.55; c.beginPath(); c.ellipse(20, -10, 18, 11, 0, 0, TAU); c.fill(); c.globalAlpha = 1; c.tag = null;
      box(c, 'stem', -44, -12, 12, 5, '#86624A', 2.5); leaf(c, -40, -12, 0.8, -40);
      c.restore();
      break;
    case 'hazelnut':
      for (const [dx, dy, rr] of [[-18, 8, 1], [20, 4, 0.9]]) {
        c.save(); c.translate(dx, dy); c.scale(rr, rr);
        c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(22, -22, 22, 4); c.quadraticCurveTo(20, 28, 0, 28); c.quadraticCurveTo(-20, 28, -22, 4); c.quadraticCurveTo(-22, -22, 0, -26); c.closePath();
        paint(c, 'hazel', '#A4703F');
        c.beginPath(); c.moveTo(-20, -6); c.quadraticCurveTo(0, -34, 20, -6); c.quadraticCurveTo(0, -12, -20, -6); c.closePath();
        paint(c, 'hazelCap', '#D3B27E');
        c.restore();
      }
      break;
  }
  c.restore();
}

/* ------------------------------------------------------------- geometry */

// street: the shack (scene-art ×2)
const SH = { L: 496, R: 1104, top: 400, floor: 796, apex: 196 };
const SIGN: Rect = { x: 596, y: 428, w: 408, h: 92 };
const DOOR: Rect = { x: 744, y: 548, w: 112, h: 240 };

// the shop: the dipping cabinet (front layer) and the felt menu board (back). Customers come in from the
// left, are served at the cabinet's left end, and leave past it to the right, where the aisle set picks them up.
// All of it is one room, ROOM_W wide, painted in one piece: counter shows its left end and aisle the part
// that starts PAN further right, so walls, floor, board and cabinet are the same ones in both.
const CAB = { x: 760, w: 800, top: 548 };
/** how far right of counter's view aisle's is: the cabinet's end, the edge of the menu board and one side of the keeper are left in the picture */
export const PAN = 1240;
const ROOM_W = SET_W + PAN;
const COLW = CAB.w / TUB_ORDER.length;               // 160 units: ~38 CSS px on a 380 px phone stage
const TUB = { w: 140, y: 664, h: 136 };              // one row of big tubs, heaped well up behind the glass
const BOARD: Rect = { x: 740, y: 26, w: 800, h: 170 };   // hung high: its frame ends at y 212, above the moose's antlers (the stage letters it)
const MENU_FONT = 50;                                // as large as the longest name (thráaweii) allows in a third of the board
const CLOCK = { x: 616, y: 112, r: 46 };
// two windows with different views: pines and a low sun over the cove by the queue, the open harbour by the way out
const WINDOWS: { view: 'pines' | 'harbour'; r: Rect }[] = [
  { view: 'pines', r: { x: 110, y: 70, w: 380, h: 270 } },
  { view: 'harbour', r: { x: PAN + 860, y: 70, w: 460, h: 270 } },
];

/** which painting a set is a view of, how far right the view starts, and how wide the painting is (set units) */
export const WORLD: Record<SetName, { paint: Exclude<SetName, 'aisle'>; x: number; w: number }> = {
  street: { paint: 'street', x: 0, w: SET_W }, card: { paint: 'card', x: 0, w: SET_W },
  plain: { paint: 'plain', x: 0, w: SET_W }, boardwalk: { paint: 'boardwalk', x: 0, w: SET_W },
  counter: { paint: 'counter', x: 0, w: ROOM_W }, aisle: { paint: 'counter', x: PAN, w: ROOM_W },
};

// card: the specimen plate
const CARD_CONE = { x: 800, y: 470, s: 3.6 };

function menuRows(dx = 0): Rect[] {
  // three names over two, centred, so the lettering can be big enough for a phone
  const pad = 12, colW = (BOARD.w - 2 * pad) / 3, rh = (BOARD.h - 2 * pad) / 2;
  return [0, 1, 2, 0.5, 1.5].map((col, i) => ({ x: Math.round(BOARD.x - dx + pad + col * colW), y: Math.round(BOARD.y + pad + (i < 3 ? 0 : rh)), w: Math.round(colW), h: Math.round(rh) }));
}

export const GEOM: Record<SetName, SetGeom> = {
  street: {
    floor: 870,
    spots: { left: 490, right: 1110 },
    labels: [{ rect: { x: SIGN.x + 10, y: SIGN.y + 10, w: SIGN.w - 20, h: SIGN.h - 20 }, text: 'Ŕlthsné Éaskrií', role: 'sign' }],
    door: { opening: DOOR, sill: 790 },
  },
  counter: {
    floor: 862,
    spots: { keeper: 1110, front: 610, gap: 196 },
    gapFor: (n) => (n <= 3 ? 196 : n === 4 ? 178 : 160),
    keeperFloor: 700,   // his chest clears the cabinet top (548), so a cone he hands over shows; his head stays under the menu board (the moose stands lower still: CAST sink)
    tubs: TUB_ORDER.map((flavor, i) => ({ flavor, rect: { x: Math.round(CAB.x + i * COLW), y: CAB.top, w: Math.round(COLW), h: 310 } })),
    menu: { board: { ...BOARD }, rows: menuRows(), font: MENU_FONT },
  },
  aisle: {
    floor: 862,
    spots: { keeper: 24, front: 1000, gap: 250 },   // the keeper is cut off by the left edge, on purpose: he belongs there but isn't what to look at
    spotsFor: (n) => {
      const gap = n <= 2 ? 330 : n === 3 ? 320 : n === 4 ? 262 : Math.min(226, 960 / (n - 1)), last = n === 1 ? 960 : Math.min(1480, 960 + (gap * (n - 1)) / 2);
      return Array.from({ length: n }, (_, i) => Math.round(last - i * gap));
    },
    keeperFloor: 700,
    menu: { board: { ...BOARD, x: BOARD.x - PAN }, rows: menuRows(PAN), font: MENU_FONT },
  },
  plain: { floor: 838, spots: { center: 800, left: 520, right: 1080 } },
  boardwalk: { floor: 846, spots: { center: 800, left: 520, right: 1080 } },
  card: {
    floor: 860,
    spots: { center: 800 },
    tag: { x: CARD_CONE.x, y: Math.round(CARD_CONE.y + 0.875 * 30 * CARD_CONE.s + 26) },
  },
};

/* ------------------------------------------------------------- street */

function buoy(c: Ctx, x: number, y: number, bands: string[], i: number) {
  const w = 24, h = 72, r = w / 2;
  pline(c, x, y - 22, x, y + 2, 0.5, 2);
  box(c, 'buoy' + i, x - r, y, w, h, bands[2], r);
  box(c, 'buoyTop' + i, x - r, y, w, (h * 2) / 3, bands[0], r);
  box(c, 'buoyMid' + i, x - r, y + h / 3, w, h / 3, bands[1]);
}

function spruce(c: Ctx, x: number, base: number, h: number, col: string, i: number) {
  const w = h * 0.34;
  poly(c, 'spruce' + i, [x - w, base, x + w, base, x, base - h * 0.62], col);
  poly(c, 'spruce' + i, [x - w * 0.72, base - h * 0.36, x + w * 0.72, base - h * 0.36, x, base - h], col);
}

function trap(c: Ctx, x: number, y: number, w: number, h: number, col: string, i: number) {
  box(c, 'trap' + i, x, y, w, h, col, 4);
  for (let k = 1; k < 4; k++) pline(c, x + (k * w) / 4, y + 7, x + (k * w) / 4, y + h - 7, 0.38, 1.6);
  box(c, 'trapRail' + i, x, y, w, 7, '#8C7457', 3);
  box(c, 'trapRail' + i, x, y + h - 7, w, 7, '#8C7457', 3);
}

function picnicTable(c: Ctx, cx: number, y: number) {
  c.part = 'tableLegs'; c.strokeStyle = wc(PAL.butterDk); c.globalAlpha = 1; c.lineWidth = 11; c.lineCap = 'round';
  for (const sd of [-1, 1]) {
    c.beginPath(); c.moveTo(cx + sd * 64, y + 10); c.lineTo(cx + sd * 108, y + 88); c.stroke();
    c.beginPath(); c.moveTo(cx + sd * 108, y + 10); c.lineTo(cx + sd * 64, y + 88); c.stroke();
  }
  box(c, 'bench', cx - 150, y + 48, 300, 13, PAL.butter, 3);
  box(c, 'tableTop', cx - 128, y, 256, 17, PAL.butter, 3);
}

function puffin(c: Ctx, cx: number, cy: number, r: number) {
  oval(c, 'emblem', cx, cy, r, r, PAL.navy);
  c.save(); c.translate(cx, cy); const k = r / 27; c.scale(k, k);
  oval(c, 'puffin', 0, 6, 10, 14, '#5E5E66');                 // body (a soft grey, so it paints)
  oval(c, 'puffinBelly', 0, 9, 6.5, 10, PAL.cream);
  oval(c, 'puffin', 0, -9, 8.5, 8.5, '#5E5E66');              // head
  oval(c, 'puffinFace', 0.8, -8, 6, 5.2, '#EDE6D6');
  poly(c, 'beak', [3.5, -10, 13, -7, 3.5, -4], '#E58A3C');
  mark(c, 1.4, -9.6, 1.1);
  poly(c, 'cap', [-8, -14, 8, -14, 5.5, -19.5, -5.5, -19.5], PAL.paper);
  c.restore();
}

function streetBack(c: Ctx) {
  const W = SET_W, { L, R, top, floor, apex } = SH;
  // sky, one perfect cloud
  box(c, 'sky', -60, -60, W + 120, 560, PAL.sky);
  for (const [x, y, rx, ry] of [[336, 128, 104, 30], [292, 108, 48, 30], [364, 94, 52, 38], [412, 116, 40, 24]]) oval(c, 'cloud', x, y, rx, ry, '#F7F4EC');
  // far shore of spruce, mirrored about the centre line
  box(c, 'shore', -60, 446, W + 120, 32, PAL.spruceDk);
  const trees = [[36, 150], [104, 196], [176, 140], [252, 214], [330, 160], [410, 200]];
  trees.forEach(([x, h], i) => { for (const m of [x, W - x]) spruce(c, m, 474, h, i % 2 ? PAL.spruceDk : PAL.spruce, i); });
  // calm grey-blue water, a few ripples
  box(c, 'water', -60, 472, W + 120, 340, PAL.water);
  for (const [x, y, w] of [[120, 524, 140], [1040, 516, 180], [140, 600, 100], [60, 700, 92], [1200, 590, 80]]) pline(c, x, y, x + w, y, 0.32, 1.6);
  // granite ledge and the little lighthouse, to the right
  poly(c, 'ledge', [1212, 804, 1244, 704, 1300, 668, 1380, 644, 1484, 636, 1568, 656, 1660, 648, 1660, 804], PAL.granite);
  plines(c, [1300, 668, 1336, 720, 1324, 790], 0.4, 2); plines(c, [1484, 636, 1472, 700], 0.4, 2); plines(c, [1380, 644, 1400, 704], 0.4, 2);
  const lx = 1456, lb = 644, lt = 372, hw = (y: number) => 22 + (12 * (y - lt)) / (lb - lt);
  poly(c, 'tower', [lx - 34, lb, lx + 34, lb, lx + 22, lt, lx - 22, lt], PAL.paper);
  for (let i = 0; i < 3; i++) {
    const y0 = lt + 22 + i * 88, y1 = y0 + 44;
    poly(c, 'towerBand', [lx - hw(y0), y0, lx + hw(y0), y0, lx + hw(y1), y1, lx - hw(y1), y1], PAL.lobster);
  }
  box(c, 'lantern', lx - 18, lt - 52, 36, 40, PAL.seaglass);
  pline(c, lx - 6, lt - 50, lx - 6, lt - 14, 0.5, 2); pline(c, lx + 6, lt - 50, lx + 6, lt - 14, 0.5, 2);
  box(c, 'gallery', lx - 32, lt - 14, 64, 14, PAL.navy, 2);
  c.beginPath(); c.moveTo(lx - 25, lt - 50); c.quadraticCurveTo(lx, lt - 86, lx + 25, lt - 50); c.closePath(); paint(c, 'dome', PAL.navy);
  pline(c, lx, lt - 76, lx, lt - 92, 0.6, 3);
  box(c, 'lhDoor', lx - 10, lb - 44, 20, 44, PAL.navy, 8);

  // the wharf: planks, a few joints
  box(c, 'wharf', -60, 792, W + 120, 200, PAL.plank);
  for (const y of [812, 838, 870]) pline(c, -10, y, W + 10, y, 0.32, 1.8);
  for (const [x, y0, y1] of [[180, 792, 812], [620, 812, 838], [1310, 792, 812], [420, 838, 870], [1100, 838, 870], [860, 870, 900], [80, 870, 900], [1480, 870, 900]]) pline(c, x, y0 + 2, x, y1 - 2, 0.3, 1.6);

  // stacked lobster traps beside the shack; a butter-yellow picnic table at each side
  trap(c, 328, 744, 78, 50, '#7E9C78', 0); trap(c, 408, 744, 78, 50, PAL.butterDk, 1); trap(c, 368, 694, 78, 50, PAL.seaglassDk, 2);
  picnicTable(c, 170, 730); picnicTable(c, 1430, 730);

  // — the shack — wall and gable in one shape, clapboard as pencil lines
  poly(c, 'shack', [L, floor, L, top, 800, apex, R, top, R, floor], PAL.pistachio);
  for (let y = apex + 24; y < floor - 8; y += 22) {
    const half = y < top ? ((y - apex) / (top - apex)) * (R - L) / 2 : (R - L) / 2;
    pline(c, 800 - half + 4, y, 800 + half - 4, y, 0.3, 1.6);
  }
  box(c, 'corner', L, top, 20, floor - top, PAL.salmon); box(c, 'corner', R - 20, top, 20, floor - top, PAL.salmon);
  box(c, 'sill', L - 8, floor - 16, R - L + 16, 16, PAL.salmon);
  // roof rakes: cedar bands with shingle ticks, a salmon fascia under each
  for (const sd of [-1, 1]) {
    const x1 = 800 + sd * 364, y0 = 170, y1 = 424, th = 34;
    poly(c, 'fascia' + sd, [800, y0 + th - 2, x1, y1 + th - 2, x1, y1 + th + 9, 800, y0 + th + 9], PAL.salmon);
    poly(c, 'roof' + sd, [800, y0, x1, y1, x1, y1 + th, 800, y0 + th], PAL.cedar);
    for (let k = 1; k < 12; k++) { const t = k / 12, x = 800 + sd * 364 * t, y = y0 + (y1 - y0) * t; pline(c, x, y + 4, x, y + th - 4, 0.38, 1.6); }
  }
  // the oversized fibreglass cone on the peak (strawberry, vanilla, mint)
  box(c, 'pole', 794, 150, 12, 26, '#B4B4AE', 2);
  drawCone(c, 800, 132, 0.85, ['strawberry', 'vanilla', 'mint']);
  // the emblem in the gable; the navy sign (lettered by the stage: GEOM.street.labels)
  puffin(c, 800, 318, 50);
  box(c, 'sign', SIGN.x, SIGN.y, SIGN.w, SIGN.h, PAL.navy, 6);
  // painted lobster buoys, in matching pairs on both walls
  let bi = 0;
  for (const sd of [-1, 1]) {
    buoy(c, 800 + sd * 258, 448, [PAL.lobster, PAL.cream, PAL.navy], bi++);
    buoy(c, 800 + sd * 226, 462, [PAL.butter, PAL.seaglassDk, PAL.lobster], bi++);
  }
  // two identical service windows under scalloped awnings
  for (const sd of [-1, 1]) {
    const cx = 800 + sd * 184;
    box(c, 'winFrame' + sd, cx - 88, 592, 176, 116, PAL.salmon, 4);
    box(c, 'winGlass' + sd, cx - 76, 602, 152, 96, '#5D6B63', 2);
    for (let i = 0; i < 3; i++) box(c, 'winTub' + sd, cx - 58 + i * 44, 664, 28, 34, '#EFE5D1', 4);
    box(c, 'winSill' + sd, cx - 98, 700, 196, 14, PAL.salmon, 3);
    for (let i = 0; i < 7; i++) {
      const col = i % 2 ? PAL.paper : PAL.salmon, x = cx - 98 + i * 28, part = 'awning' + sd + '-' + i;
      box(c, part, x, 546, 28, 40, col);
      oval(c, part, x + 14, 586, 14, 14, col);
    }
    box(c, 'awningBar' + sd, cx - 104, 536, 208, 12, PAL.salmon, 5);
  }
  // the centred screen door
  box(c, 'door', 736, 540, 128, 256, PAL.salmon, 3);
  box(c, 'doorScreen', 748, 552, 104, 106, '#7F8C88', 2);
  box(c, 'doorScreen', 748, 674, 104, 104, '#7F8C88', 2);
  for (const y of [580, 620, 704, 744]) pline(c, 752, y, 848, y, 0.3, 1.4);
  box(c, 'handle', 822, 660, 22, 8, PAL.silver, 4);
  box(c, 'step', 728, 784, 144, 14, PAL.salmonLt, 3);
}

/** the screen door standing open: lamplight and the counter's end inside, the door itself swung out to the left. Drawn over the painted, shut one. */
export function drawOpenDoor(c: Ctx): void {
  const { x, y, w, h } = DOOR;
  box(c, 'inside', x, y, w, h, '#FBE7B4');
  box(c, 'insideFloor', x, y + h - 34, w, 34, PAL.honey);
  box(c, 'insideCab', x + w * 0.62, y + h - 92, w * 0.38, 62, '#DCE8E6'); box(c, 'insideBase', x + w * 0.62, y + h - 42, w * 0.38, 18, PAL.salmon);
  poly(c, 'leaf', [x - 4, y - 8, x - 62, y + 10, x - 62, y + h + 22, x - 4, y + h + 6], PAL.salmon);
  poly(c, 'leafScreen', [x - 14, y + 8, x - 52, y + 22, x - 52, y + 112, x - 14, y + 104], '#7F8C88');
  poly(c, 'leafScreen', [x - 14, y + 122, x - 52, y + 130, x - 52, y + h, x - 14, y + h - 10], '#7F8C88');
  c.part = 'body'; c.globalAlpha = 1; c.tag = null;
}

/* ------------------------------------------------------------- counter */

/** colour with no pencil line round it (light, haze) */
function glow(c: Ctx, part: string, col: string, a: number, path: () => void) {
  c.part = part; c.tag = 'tone'; c.fillStyle = col; c.globalAlpha = a; c.beginPath(); path(); c.fill(); c.globalAlpha = 1; c.tag = null;
}
/** a pine: three skirts, narrowing */
function pine(c: Ctx, x: number, base: number, h: number, col: string, part: string) {
  const w = h * 0.3;
  box(c, part + 'trunk', x - h * 0.03, base - h * 0.14, h * 0.06, h * 0.14, PAL.cedar);
  for (const [y, k, t] of [[0.1, 1, 0.5], [0.34, 0.78, 0.74], [0.58, 0.54, 1]]) poly(c, part, [x - w * k, base - h * y, x + w * k, base - h * y, x, base - h * t], col);
}
/** a window: pines and a low sun over the cove, or the open harbour */
function shopWindow(c: Ctx, { view, r }: (typeof WINDOWS)[number], i: number) {
  const id = 'win' + i, X = (u: number) => r.x + r.w * u, Y = (v: number) => r.y + r.h * v;
  box(c, id + 'Frame', r.x - 16, r.y - 16, r.w + 32, r.h + 32, PAL.paper, 6);
  if (view === 'pines') {
    box(c, id + 'Sky', r.x, r.y, r.w, r.h * 0.66, '#F6E7C4');
    oval(c, id + 'Sun', X(0.3), Y(0.3), r.h * 0.13, r.h * 0.13, '#F6C65B');
    box(c, id + 'Sea', r.x, Y(0.62), r.w, r.h * 0.38, '#A9C3C6');
    glow(c, id + 'Path', '#F7D98C', 0.8, () => c.ellipse(X(0.3), Y(0.78), r.w * 0.07, r.h * 0.11, 0, 0, TAU));
    // the near bank, rising to the right, with its pines
    c.beginPath(); c.moveTo(X(0.46), Y(1)); c.quadraticCurveTo(X(0.66), Y(0.78), X(1), Y(0.74)); c.lineTo(X(1), Y(1)); c.closePath(); paint(c, id + 'Bank', '#9DB37E');
    pine(c, X(0.66), Y(0.9), r.h * 0.5, '#7FA083', id + 'PineA'); pine(c, X(0.88), Y(0.88), r.h * 0.74, '#668B72', id + 'PineB');
  } else {
    box(c, id + 'Sky', r.x, r.y, r.w, r.h * 0.62, PAL.sky);
    oval(c, id + 'Cloud', X(0.3), Y(0.24), r.w * 0.13, r.h * 0.07, '#F7F4EC');
    // an islet with two small pines on the horizon
    pine(c, X(0.2), Y(0.6), r.h * 0.26, '#7FA083', id + 'PineA'); pine(c, X(0.27), Y(0.6), r.h * 0.2, '#8CAA8B', id + 'PineB');
    box(c, id + 'Sea', r.x, Y(0.6), r.w, r.h * 0.4, PAL.water);
    oval(c, id + 'Isle', X(0.23), Y(0.605), r.w * 0.13, r.h * 0.035, '#A49E94');
    const bx = X(0.7), by = Y(0.72);
    poly(c, id + 'Sail', [bx, by - 8, bx, by - 84, bx + 46, by - 8], PAL.paper);
    poly(c, id + 'Boat', [bx - 34, by, bx + 54, by, bx + 38, by + 20, bx - 20, by + 20], PAL.lobster);
  }
  box(c, id + 'Bar', r.x + r.w / 2 - 6, r.y - 2, 12, r.h + 4, PAL.paper);
  box(c, id + 'Sill', r.x - 30, r.y + r.h + 14, r.w + 60, 16, PAL.paper, 4);
}

/** the whole room (ROOM_W wide) */
function shopBack(c: Ctx) {
  const W = ROOM_W, cx0 = CAB.x, cx1 = cx0 + CAB.w;
  // plain mint wall above, beadboard wainscot below a chair rail, crown and baseboard
  box(c, 'wall', -60, -60, W + 120, 760, PAL.mint);
  box(c, 'wainscot', -60, 438, W + 120, 240, PAL.mintDk);
  // (behind the cabinet the lines stop at its top: the front layer hides the rest)
  for (let x = 16; x < W; x += 34) pline(c, x, 446, x, x > cx0 - 24 && x < cx1 + 24 ? CAB.top + 8 : 672, 0.3, 1.6);
  box(c, 'trim', -60, -60, W + 120, 82, '#A9CCB5');
  box(c, 'trim', -60, 426, W + 120, 16, '#A9CCB5');
  box(c, 'trim', -60, 674, W + 120, 26, '#A9CCB5');
  // honey pine floor
  box(c, 'floor', -60, 700, W + 120, 260, PAL.honey);
  for (const y of [728, 766, 816, 876]) pline(c, -10, y, W + 10, y, 0.32, 1.8);
  for (const [x, y0, y1] of [[120, 700, 728], [560, 728, 766], [1420, 700, 728], [300, 766, 816], [1240, 766, 816], [60, 816, 876], [980, 816, 876], [1520, 816, 876], [1790, 766, 816], [2010, 700, 728], [2230, 816, 876], [2380, 728, 766], [2660, 766, 816]]) pline(c, x, y0 + 2, x, y1 - 2, 0.3, 1.6);
  // the low sun comes in and lies on the floor
  glow(c, 'sunFloor', '#F9E2A0', 0.55, () => { c.moveTo(250, 716); c.lineTo(560, 716); c.lineTo(720, 850); c.lineTo(360, 850); c.closePath(); });
  WINDOWS.forEach((w, i) => shopWindow(c, w, i));
  // the school clock
  const { x: cx, y: cy, r } = CLOCK;
  oval(c, 'clockRim', cx, cy, r, r, PAL.navy);
  oval(c, 'clockFace', cx, cy, r - 7, r - 7, '#FBF8F0');
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, s = Math.sin(a), k = -Math.cos(a); pline(c, cx + s * (r - 15), cy + k * (r - 15), cx + s * (r - 11), cy + k * (r - 11), 0.85, 2.4); }
  pline(c, cx, cy, cx, cy - (r - 17), 1, 4); pline(c, cx, cy, cx + (r - 23), cy + 6, 1, 3.4);
  oval(c, 'clockPin', cx, cy, 4, 4, PAL.lobster);
  // the black felt menu board in a honey frame (the stage writes the flavour names: GEOM.counter.menu)
  const B = BOARD;
  box(c, 'menuFrame', B.x - 16, B.y - 16, B.w + 32, B.h + 32, PAL.honeyDk, 6);
  box(c, 'felt', B.x, B.y, B.w, B.h, '#55535C', 2);
}

function tubAt(c: Ctx, cx: number, y: number, w: number, h: number, flavor: string, i: number) {
  const f = FLAVORS[flavor] ?? FLAVORS.vanilla, R = rng('flag' + flavor);
  // the flag on a toothpick, all leaning the same way (a little too orderly), with illegible lettering
  const fx = cx + w * 0.14, fy = y - w * 0.5;
  pline(c, cx + w * 0.08, y - w * 0.1, fx, fy, 0.55, 2.2);
  box(c, 'flag' + i, fx, fy - 2, w * 0.36, w * 0.22, PAL.paper, 2);
  squiggle(c, fx + w * 0.05, fy + w * 0.05, w * (0.18 + 0.08 * R()), w * 0.025, 0.6, 1.8);
  squiggle(c, fx + w * 0.05, fy + w * 0.13, w * (0.14 + 0.1 * R()), w * 0.025, 0.5, 1.6);
  // the cardboard tub with its printed band, the ice cream heaped on top
  box(c, 'tub' + i, cx - w / 2, y, w, h, '#EFE5D1', 6);
  box(c, 'tubBand' + i, cx - w / 2, y + h * 0.28, w, h * 0.2, PAL.salmon);
  for (let k = 0; k < 4; k++) oval(c, 'heapSkirt' + i, cx - w * 0.33 + k * w * 0.22, y + 3, w * 0.13, w * 0.11, f.dark);
  if (flavor === 'coconut') oval(c, 'heap' + i, cx, y - w * 0.07, 2, 2, f.base);   // (a speck first keeps it white: see scoop)
  oval(c, 'heap' + i, cx, y - w * 0.07, w * 0.43, w * 0.19, f.base);
  specks(c, flavor, cx, y - w * 0.07, w * 0.43, w * 0.19, 'tub' + flavor);
}

function shopFront(c: Ctx) {
  const { x: x0, w, top } = CAB, x1 = x0 + w;
  // the long glass dipping cabinet: one row of big tubs behind the glass
  box(c, 'glass', x0, top + 14, w, 254, '#DCE8E6');
  TUB_ORDER.forEach((f, i) => tubAt(c, x0 + (i + 0.5) * COLW, TUB.y, TUB.w, TUB.h, f, i));
  box(c, 'rim', x0 - 10, top, w + 20, 18, PAL.silver, 4);
  box(c, 'rail', x0, 800, w, 14, PAL.silver);
  // salmon base with an inset panel under each column
  box(c, 'base', x0, 814, w, 44, PAL.salmon);
  for (let i = 0; i < TUB_ORDER.length; i++) box(c, 'inset', x0 + (i + 0.5) * COLW - 62, 822, 124, 28, PAL.salmonLt, 4);
  // pistachio corner posts
  box(c, 'post', x0 - 22, top - 6, 28, 868 - top, PAL.pistachio, 4);
  box(c, 'post', x1 - 6, top - 6, 28, 868 - top, PAL.pistachio, 4);
}

/* ------------------------------------------------------------- card */

/** a glass jar full of sprinkles, a few spilt beside it */
function sprinkleJar(c: Ctx, x: number, y: number) {
  box(c, 'jar', x - 104, y - 120, 208, 290, '#E3EEEC', 34);
  box(c, 'jarLid', x - 112, y - 156, 224, 48, PAL.salmon, 12);
  const R = rng('jar'), bit = (i: number, bx: number, by: number) => {
    c.save(); c.translate(bx, by); c.rotate(R() * Math.PI);
    box(c, 'bit' + (i % 4), -21, -8, 42, 16, SPRINKLE_COLOURS[i % 4], 8); c.restore();
  };
  let i = 0;
  for (let row = 0; row < 6; row++) for (let q = 0; q < 4; q++) bit(i++ + row, x - 72 + q * 48 + (R() - 0.5) * 14, y + 142 - row * 38 + (R() - 0.5) * 12);
  for (const [dx, dy] of [[-150, 176], [138, 180], [166, 150]]) bit(i++, x + dx, y + dy);
}

function cardBack(c: Ctx, flavor?: string) {
  const W = SET_W, H = SET_H;
  const treat = parseTreat(flavor), thing = !!treat || flavor === 'sprinkles';
  if (!thing && (!flavor || !FLAVORS[flavor])) {
    // a title card: paper inside a soft salmon frame, a pencil rule inside it
    const t = 64;
    box(c, 'frame', -60, -60, W + 120, 60 + t, PAL.salmon);
    box(c, 'frame', -60, H - t, W + 120, 60 + t, PAL.salmon);
    box(c, 'frame', -60, t - 1, 60 + t, H - 2 * t + 2, PAL.salmon);
    box(c, 'frame', W - t, t - 1, 60 + t, H - 2 * t + 2, PAL.salmon);
    plines(c, [t + 22, t + 22, W - t - 22, t + 22, W - t - 22, H - t - 22, t + 22, H - t - 22, t + 22, t + 22], 0.4, 1.8);
    return;
  }
  // a specimen on the plain paper the bunnies stand on: nothing beside it to look at
  plainBack(c);
  if (treat) {
    const n = treat.flavors.length, s = n > 2 ? 2.75 : n > 1 ? 3.2 : 3.6;
    drawTreat(c, CARD_CONE.x, CARD_CONE.y + (n > 2 ? 36 : n > 1 ? 16 : n ? 0 : -40), s, treat);
    return;
  }
  if (thing) { sprinkleJar(c, 800, 380); return; }
  drawIngredient(c, flavor!, 336, 428, 2.5);
  drawIngredient(c, flavor!, 1264, 428, 2.5, true);
  drawCone(c, CARD_CONE.x, CARD_CONE.y, CARD_CONE.s, [flavor!]);
}

/* -------------------------------------------------- plain and boardwalk */

/** a flavour's own backdrop: [the wash, the ground]. Each goes with its ice cream but stays clear of its colour, so the scoop still shows. */
export const TINTS: Record<string, [string, string]> = {
  vanilla: ['#F5DA8C', '#E6C58A'], chocolate: ['#EBC6A6', '#D9AF8C'], strawberry: ['#F7C9CC', '#E9B7A9'], mint: ['#BFE3CB', '#A9CFAE'], coconut: ['#A9DBE0', '#EBD9AE'],
};
/** paper with a soft wash behind whoever stands there: no line anywhere. Cool, so that white and yellow ice cream both show; with a flavour, in its colours and wider. */
function plainBack(c: Ctx, flavor?: string) {
  const W = SET_W, H = SET_H, tint = TINTS[flavor ?? ''];
  if (tint) {
    glow(c, 'wash', tint[0], 0.8, () => {
      c.moveTo(34, 470); c.bezierCurveTo(10, 120, 400, 22, 800, 34); c.bezierCurveTo(1280, 14, 1590, 140, 1566, 480);
      c.bezierCurveTo(1580, 760, 1330, 838, 800, 846); c.bezierCurveTo(280, 846, 20, 770, 34, 470); c.closePath();
    });
    glow(c, 'ground', tint[1], 0.75, () => c.ellipse(W / 2, H - 46, 760, 78, 0, 0, TAU));
    return;
  }
  glow(c, 'wash', '#D5E4EA', 0.62, () => {
    c.moveTo(120, 470); c.bezierCurveTo(90, 190, 420, 70, 800, 84); c.bezierCurveTo(1230, 66, 1520, 210, 1490, 480);
    c.bezierCurveTo(1500, 700, 1300, 800, 800, 806); c.bezierCurveTo(330, 806, 110, 720, 120, 470); c.closePath();
  });
  glow(c, 'ground', '#E9D9B8', 0.6, () => c.ellipse(W / 2, H - 52, 700, 74, 0, 0, TAU));
}

/** planks, sea, far pines, sky: pale, and nothing nearer than the horizon to look at */
function boardwalkBack(c: Ctx) {
  const W = SET_W, hz = 430;
  glow(c, 'sky', '#CFE3EA', 0.7, () => c.rect(-60, -60, W + 120, hz + 80));
  glow(c, 'haze', '#F6DDC4', 0.5, () => c.ellipse(1180, 330, 420, 110, 0, 0, TAU));
  oval(c, 'sun', 1300, 150, 48, 48, '#F9E09A');
  // the far shore: one soft row of pines at each side, lower toward the middle, no outlines
  // (their feet overlap, on a bank, so they are one mass; each is its own shape, or the wash blurs the lot)
  const far: [number, number][] = [[10, 120], [66, 158], [128, 128], [190, 168], [250, 124], [306, 100], [356, 76], [1240, 74], [1292, 100], [1346, 136], [1404, 112], [1462, 156], [1522, 126], [1584, 166]];
  far.forEach(([x, h], i) => glow(c, 'farPine' + i, i % 2 ? '#8FB3A1' : '#A3C2B1', 0.8, () => { c.moveTo(x - h * 0.34, hz + 4); c.lineTo(x, hz - h); c.lineTo(x + h * 0.34, hz + 4); c.closePath(); }));
  glow(c, 'bankL', '#9DBCAA', 0.8, () => c.ellipse(150, hz, 330, 20, 0, 0, TAU)); glow(c, 'bankR', '#9DBCAA', 0.8, () => c.ellipse(1450, hz, 320, 20, 0, 0, TAU));
  box(c, 'sea', -60, hz, W + 120, 250, '#BCD0D4');
  for (const [x, y, w] of [[150, 478, 150], [1160, 494, 190], [420, 540, 110], [1330, 580, 90], [60, 600, 90]]) pline(c, x, y, x + w, y, 0.3, 1.4);
  // the planks run away from us
  box(c, 'planks', -60, 660, W + 120, 300, '#DCC8A6');
  for (let i = -9; i <= 9; i++) pline(c, 800 + i * 104 + 52, 668, 800 + i * 150 + 75, 900, 0.3, 1.5);
  box(c, 'edge', -60, 648, W + 120, 18, '#CDB68F');
}

/* ------------------------------------------------------------- API */

/** the layer behind everyone: the whole painting of a set (WORLD.w wide; aisle is a view of counter's, from WORLD.aisle.x) */
export function drawBack(c: Ctx, set: SetName, o: { flavor?: string } = {}): void {
  if (set === 'street') streetBack(c);
  else if (WORLD[set].paint === 'counter') shopBack(c);
  else if (set === 'plain') plainBack(c, o.flavor);
  else if (set === 'boardwalk') boardwalkBack(c);
  else cardBack(c, o.flavor);
  c.part = 'body'; c.globalAlpha = 1; c.tag = null;
}

/** a layer drawn over the keeper but under the customers (counter: the dipping cabinet front, hiding the keeper's legs); a no-op where there is none */
export function drawFront(c: Ctx, set: SetName, _o: {} = {}): void {
  if (WORLD[set].paint === 'counter') shopFront(c);
  c.part = 'body'; c.globalAlpha = 1; c.tag = null;
}
