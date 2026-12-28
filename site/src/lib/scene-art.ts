// Scene art for the picture lessons (Chapter 1: the Tenpenny Creamery).
//
// Pure string-building SVG generators, with no DOM. The same module renders
// cover thumbnails at build time and live scenes in the browser.
//
// Art direction: drafts/chapter-1-revisions-round-2.md. A still frame from a
// Wes Anderson film: a tiny ice cream shack on a rocky Maine harbor, summer
// 1964. Dead-on, symmetrical, flat like a diorama, the subject in the exact
// centre. Palette: pistachio, salmon, butter, Atlantic navy, sea-glass, with
// touches of lobster red. The faded Kodachrome finish is a CSS filter
// (picture-lessons.css), so the colours here stay clean.
//
// Drawing conventions kept from the chubby-vector-characters house style:
// flat fills, capsule limbs, ink #2E2A26 for face strokes, matte grey
// catchlights, an idle sway and blink. The people are slender 1964 humans.
// Each has a front view (standing, posing) and a side view for walking, which
// gait.ts drives (ported from scratch-explore-characters' gait-lab.html).
//
// Keep TypeScript syntax erasable (no enums/namespaces) so
// `node --experimental-strip-types` can import this file for previews.

import { SPRINKLES, SPRINKLE_COLOURS, type Treat } from './stage/treat';
import { makeGait, NORMAL, BRISK, STROLL, type GaitStyle, type GaitPose, type Gait } from './gait';

export const W = 800;
export const H = 450;

/* ------------------------------------------------------------------ utils */

const f1 = (n: number) => (Math.round(n * 100) / 100).toString();
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function attrs(a: Record<string, string | number | undefined>) {
  let s = '';
  for (const k in a) if (a[k] !== undefined) s += ` ${k}="${typeof a[k] === 'number' ? f1(a[k] as number) : a[k]}"`;
  return s;
}
const el = (tag: string, a: Record<string, string | number | undefined>, inner = '') =>
  inner ? `<${tag}${attrs(a)}>${inner}</${tag}>` : `<${tag}${attrs(a)}/>`;
const circle = (cx: number, cy: number, r: number, fill: string, extra: Record<string, any> = {}) =>
  el('circle', { cx, cy, r, fill, ...extra });
const ellipse = (cx: number, cy: number, rx: number, ry: number, fill: string, extra: Record<string, any> = {}) =>
  el('ellipse', { cx, cy, rx, ry, fill, ...extra });
const rect = (x: number, y: number, w: number, h: number, rx: number, fill: string, extra: Record<string, any> = {}) =>
  el('rect', { x, y, width: w, height: h, rx, fill, ...extra });
const path = (d: string, fill: string, extra: Record<string, any> = {}) => el('path', { d, fill, ...extra });
const line = (x1: number, y1: number, x2: number, y2: number, stroke: string, w: number, extra: Record<string, any> = {}) =>
  el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-linecap': 'round', ...extra });
const poly = (pts: number[][], fill: string, extra: Record<string, any> = {}) =>
  el('polygon', { points: pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' '), fill, ...extra });
const g = (inner: string, a: Record<string, any> = {}) => `<g${attrs(a)}>${inner}</g>`;
/** A stroked polyline with round joins: limbs. */
const limb = (pts: number[][], color: string, w: number) =>
  path('M ' + pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L '), 'none', { stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const INK = '#2E2A26';
const CATCH = '#5A554F';

function hexToHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, gg = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l * 100];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (gg - b) / d + (gg < b ? 6 : 0) : mx === gg ? (b - r) / d + 2 : (r - gg) / d + 4;
  return [h * 60, s * 100, l * 100];
}
const hsl = (h: number, s: number, l: number) => `hsl(${f1(h % 360)} ${f1(s)}% ${f1(l)}%)`;
function shade(hex: string, dl: number) {
  if (!hex.startsWith('#')) return hex;
  const [h, s, l] = hexToHsl(hex);
  return hsl(h, s, clamp(l + dl, 0, 100));
}

/** Deterministic PRNG so specks/sprinkles don't jump between renders. */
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

/* ---------------------------------------------------------------- palette */

export const PAL = {
  pistachio: '#B7CE9B', pistachioDk: '#9FBA82', salmon: '#E9978A', salmonLt: '#F4C2B5',
  butter: '#F1D886', butterDk: '#DDBE68', navy: '#26324D', navyLt: '#3A4866',
  seaglass: '#A3CBC4', seaglassDk: '#86B3AC', lobster: '#C8473A', cream: '#F6EEDC', paper: '#FBF7EE',
  sky: '#DCE8E2', water: '#93AAB2', waterLt: '#A9BEC3', spruce: '#3D5848', spruceDk: '#2F4639',
  granite: '#A49E94', graniteDk: '#87817A', plank: '#B89C79', plankDk: '#A58A68', plankEdge: '#8C7457',
  cedar: '#946C4E', cedarDk: '#7C5940', mint: '#C3DFCB', mintDk: '#AFD1BA', honey: '#D8A863', honeyDk: '#C59350',
  felt: '#1F1E22', feltGroove: '#151417', silver: '#C3C8CD',
};

/* --------------------------------------------------------------- flavours */

type Specks = 'beans' | 'none' | 'flakes' | 'chips' | 'seeds' | 'bits' | 'crumbs' | 'swirl';
interface Flavor { base: string; dark: string; speck: string; specks: Specks; label: string }

/**
 * Keyed by the flavour ids lesson files use (`kind: flavor` words). The shop sells the ones in TUB_ORDER.
 * Vanilla and coconut (author, 2026-12-27): vanilla a pale cream with tiny black seeds, like the
 * real thing; coconut plain white with nothing on it. The wash lets a colour's neighbours run into it,
 * and a brighter or redder yellow than this comes out orange in places.
 */
export const FLAVORS: Record<string, Flavor> = {
  vanilla:    { base: '#F0EBC2', dark: '#E6DFA8', speck: '#2E2824', specks: 'beans',  label: 'vanilla' },
  chocolate:  { base: '#8A5A40', dark: '#6F4631', speck: '#5C3622', specks: 'none',   label: 'chocolate' },
  coconut:    { base: '#FFFFFF', dark: '#F1F0EE', speck: '#FFFFFF', specks: 'none',   label: 'coconut' },
  mint:       { base: '#B4DDC6', dark: '#96CBB0', speck: '#4A3428', specks: 'chips',  label: 'mint' },
  strawberry: { base: '#F2AFB5', dark: '#E5949E', speck: '#C8473A', specks: 'seeds',  label: 'strawberry' },
  pistachio:  { base: '#C6D59A', dark: '#AABF7C', speck: '#7E9A4A', specks: 'bits',   label: 'pistachio' },
  oreo:       { base: '#ECE8E0', dark: '#D2CDC3', speck: '#2E2A26', specks: 'crumbs', label: 'cookies & cream' },
  mango:      { base: '#F4C26A', dark: '#EAA94C', speck: '#F7DA9A', specks: 'swirl',  label: 'mango' },
  hazelnut:   { base: '#C7A483', dark: '#AD8A66', speck: '#7A5638', specks: 'bits',   label: 'hazelnut' },
  blueberry:  { base: '#ACA0CB', dark: '#9184B8', speck: '#4E3F7A', specks: 'bits',   label: 'blueberry buckle' },
  moxie:      { base: '#946650', dark: '#7A513E', speck: '#EBDCC4', specks: 'swirl',  label: 'Moxie swirl' },
  maple:      { base: '#E0B67F', dark: '#CC9E62', speck: '#7A5638', specks: 'bits',   label: 'maple walnut' },
};

function specksFor(f: Flavor, cx: number, cy: number, r: number, seed: string) {
  const R = rng(seed);
  let s = '';
  const spot = () => {
    const a = R() * Math.PI * 2, d = Math.sqrt(R()) * r * 0.68;
    return [cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.85 - r * 0.05];
  };
  if (f.specks === 'beans') for (let i = 0; i < 9; i++) { const [x, y] = spot(); s += circle(x, y, r * 0.035, f.speck); }
  if (f.specks === 'chips' || f.specks === 'crumbs') {
    const n = f.specks === 'chips' ? 6 : 8;
    for (let i = 0; i < n; i++) {
      const [x, y] = spot(), w = r * (f.specks === 'chips' ? 0.16 : lerp(0.07, 0.15, R()));
      s += rect(x - w / 2, y - w * 0.35, w, w * 0.7, w * 0.25, f.speck, { transform: `rotate(${f1(R() * 90 - 45)} ${f1(x)} ${f1(y)})` });
    }
  }
  if (f.specks === 'flakes') for (let i = 0; i < 6; i++) {
    const [x, y] = spot();
    s += ellipse(x, y, r * 0.12, r * 0.035, f.speck, { transform: `rotate(${f1(R() * 180)} ${f1(x)} ${f1(y)})` });
  }
  if (f.specks === 'seeds') for (let i = 0; i < 7; i++) { const [x, y] = spot(); s += ellipse(x, y, r * 0.06, r * 0.09, f.speck); }
  if (f.specks === 'bits') for (let i = 0; i < 7; i++) { const [x, y] = spot(); s += circle(x, y, r * lerp(0.05, 0.08, R()), f.speck); }
  if (f.specks === 'swirl') s += path(`M ${f1(cx - r * 0.5)} ${f1(cy + r * 0.05)} Q ${f1(cx - r * 0.1)} ${f1(cy - r * 0.45)} ${f1(cx + r * 0.45)} ${f1(cy - r * 0.15)}`,
    'none', { stroke: f.speck, 'stroke-width': r * 0.14, 'stroke-linecap': 'round' });
  return s;
}

/** One scoop: scalloped skirt + disc + flat highlight + specks. */
export function scoop(cx: number, cy: number, r: number, flavor: string, seed = flavor) {
  const f = FLAVORS[flavor] ?? FLAVORS.vanilla;
  let s = '';
  for (let i = 0; i < 4; i++) s += circle(cx - r * 0.6 + i * (r * 0.4), cy + r * 0.7, r * 0.27, f.dark);
  s += circle(cx, cy, r, f.base);
  s += ellipse(cx - r * 0.36, cy - r * 0.42, r * 0.3, r * 0.17, shade(f.base, 7), { transform: `rotate(-32 ${f1(cx - r * 0.36)} ${f1(cy - r * 0.42)})` });
  s += specksFor(f, cx, cy, r, seed);
  return s;
}

let CLIP = 0;
/** A waffle cone with 1–3 scoops. (x, y) is the grip point, ~40% down the cone. */
export function cone(x: number, y: number, r: number, flavors: string[], uid = 'c' + CLIP++) {
  const top = y - r * 0.55, tip = y + r * 1.2, half = r * 0.74;
  const tri = `M ${f1(x - half)} ${f1(top)} L ${f1(x + half)} ${f1(top)} L ${f1(x)} ${f1(tip)} Z`;
  let waffle = '';
  for (let i = -3; i <= 3; i++) {
    const ox = x + i * r * 0.42;
    waffle += line(ox - r, top - r * 0.2, ox + r, tip + r * 0.2, '#C28A52', r * 0.07);
    waffle += line(ox + r, top - r * 0.2, ox - r, tip + r * 0.2, '#C28A52', r * 0.07);
  }
  let s = `<clipPath id="${uid}">${path(tri, '#000')}</clipPath>`;
  s += path(tri, '#E3AF72');
  s += g(waffle, { 'clip-path': `url(#${uid})` });
  flavors.slice(0, 3).forEach((fl, i) => { s += scoop(x, top - r * 0.6 - i * r * 1.12, r, fl, fl + i); });
  return s;
}

/** A round cardboard tub in the dipping cabinet, with its hand-lettered flag. (x, y) = centre of the tub's top. */
export function tub(x: number, y: number, flavor: string, interactive = true) {
  const f = FLAVORS[flavor] ?? FLAVORS.vanilla;
  const R = rng('flag' + flavor);
  let s = '';
  // the flag on a toothpick, all leaning the same way (a little too orderly)
  s += line(x + 6, y - 2, x + 7, y - 27, '#D9C7A4', 1.2);
  s += path(`M ${f1(x + 7)} ${f1(y - 27)} L ${f1(x + 25)} ${f1(y - 25)} L ${f1(x + 24)} ${f1(y - 16)} L ${f1(x + 7)} ${f1(y - 18)} Z`, PAL.paper);
  // illegible hand lettering: the flag is a prop, not a crib sheet
  for (let i = 0; i < 2; i++) {
    const yy = y - 24 + i * 3.6, w = 9 + R() * 6;
    s += path(`M ${f1(x + 9.5)} ${f1(yy)} q 1.5 -1.4 3 0 t 3 0 t 3 0${w > 12 ? ' t 3 0' : ''}`, 'none', { stroke: i ? PAL.navy : PAL.lobster, 'stroke-width': 0.9, 'stroke-linecap': 'round' });
  }
  // tub: cardboard wall with a printed band, ice cream heaped on top
  s += rect(x - 17, y, 34, 26, 3, '#EFE5D1');
  s += rect(x - 17, y + 8, 34, 6, 0, PAL.salmon);
  s += rect(x - 17, y + 15.5, 34, 1.4, 0, PAL.navy);
  s += ellipse(x, y + 26, 17, 3.2, '#E2D6BE');
  s += ellipse(x, y, 17, 5.5, '#E2D6BE');
  for (let i = 0; i < 4; i++) s += circle(x - 11 + i * 7.3, y - 1.5, 4.6, f.dark);
  s += ellipse(x, y - 4.5, 14.5, 7, f.base);
  s += ellipse(x - 5, y - 7.5, 5, 2, shade(f.base, 7));
  s += specksFor(f, x, y - 4.5, 10, 'tub' + flavor).replace(/<path[^>]*>/g, '');
  const hit = rect(x - 21, y - 30, 42, 60, 6, 'transparent', { class: 'ry-tub-hit' });
  return interactive
    ? g(hit + s, { class: 'ry-tub', 'data-flavor': flavor, role: 'button', tabindex: '-1', 'aria-label': f.label })
    : g(s);
}

/* ------------------------------------------------------------ ingredients */

const leaf = (x: number, y: number, k: number, rot: number, fill = '#7DB07A') =>
  g(path('M0,0 Q 13,-15 0,-32 Q -13,-15 0,0 Z', fill) + line(0, -3, 0, -27, shade(fill, -14), 2),
    { transform: `translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${k})` });

/** The "what's in it" picture beside a flavour, centred on (x, y), ~90px tall at k=1. */
export function ingredient(flavor: string, x: number, y: number, k = 1, mirror = false) {
  let s = '';
  switch (flavor) {
    case 'vanilla': // pod + orchid
      s += rect(-46, -6, 92, 11, 5.5, '#5A4636', { transform: 'rotate(-28)' });
      for (let i = 0; i < 5; i++) s += ellipse(18, -34, 9, 17, '#FBF1D6', { transform: `rotate(${i * 72} 18 -18)` });
      s += circle(18, -18, 6, '#EFC35A');
      break;
    case 'chocolate':
      s += rect(-40, -30, 80, 60, 9, '#6B432B');
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) s += rect(-34 + c * 24, -24 + r * 26, 20, 22, 4, '#8A5A40');
      break;
    case 'coconut':
      s += circle(-14, 4, 30, '#86624A');
      s += circle(-22, -6, 4, '#664834') + circle(-10, -8, 4, '#664834') + circle(-16, 4, 4, '#664834');
      s += ellipse(26, 18, 30, 18, '#86624A');
      s += ellipse(26, 14, 24, 12, '#F7F3EA');
      break;
    case 'mint':
      s += leaf(-8, 32, 1.5, -25) + leaf(10, 32, 1.35, 30, '#6EA56E') + leaf(0, 34, 1.1, 0, '#8CBF86');
      break;
    case 'strawberry':
      s += path('M0,-22 Q26,-26 24,2 Q20,26 0,36 Q-20,26 -24,2 Q-26,-26 0,-22 Z', '#D8545A');
      { const R = rng('sb'); for (let i = 0; i < 9; i++) s += ellipse(-15 + R() * 30, -12 + R() * 36, 1.8, 2.8, '#F1DC8C'); }
      for (let i = 0; i < 5; i++) s += ellipse(0, -30, 5, 12, '#7DB07A', { transform: `rotate(${i * 72 - 144} 0 -22)` });
      break;
    case 'pistachio':
      for (const [dx, dy, r] of [[-20, 8, -20], [20, 0, 25], [0, -26, 5]] as const) {
        s += g(ellipse(0, 0, 17, 24, '#E4D5B2') + ellipse(0, -2, 9, 17, '#98B95E') + ellipse(-3, -8, 3, 6, '#B4CF7E'),
          { transform: `translate(${dx} ${dy}) rotate(${r})` });
      }
      break;
    case 'oreo': // a plain sandwich cookie (no logo), side + face
      s += rect(-44, 4, 56, 12, 6, '#3B3835') + rect(-42, 14, 52, 8, 4, '#F4F0E8') + rect(-44, 21, 56, 12, 6, '#3B3835');
      s += circle(26, -10, 26, '#3B3835') + circle(26, -10, 19, '#4A4543');
      for (let i = 0; i < 8; i++) s += circle(26 + Math.cos(i * 0.785) * 12, -10 + Math.sin(i * 0.785) * 12, 2.4, '#3B3835');
      break;
    case 'mango':
      s += path('M-30,10 Q-36,-30 2,-34 Q38,-34 34,4 Q30,34 -2,34 Q-26,34 -30,10 Z', '#F0A651');
      s += ellipse(14, -14, 14, 10, '#E2836F', { opacity: 0.55 });
      s += rect(-2, -44, 5, 12, 2.5, '#86624A') + leaf(4, -38, 0.75, 62);
      break;
    case 'hazelnut':
      for (const [dx, dy, rr] of [[-18, 8, 1], [20, 4, 0.9]] as const) {
        s += g(path('M0,-26 Q22,-22 22,4 Q20,28 0,28 Q-20,28 -22,4 Q-22,-22 0,-26 Z', '#A4703F') +
          path('M-20,-6 Q0,-34 20,-6 Q0,-12 -20,-6 Z', '#D3B27E') + ellipse(-8, 10, 3, 9, '#8C5D34'),
          { transform: `translate(${dx} ${dy}) scale(${rr})` });
      }
      break;
  }
  return g(s, { transform: `translate(${f1(x)} ${f1(y)}) scale(${mirror ? -k : k} ${k})` });
}

/* ------------------------------------------------------------- characters */

export type Pose = 'rest' | 'wave' | 'up' | 'offer' | 'hold' | 'after-you' | 'point';
export type Mood = 'happy' | 'joy' | 'sad' | 'puzzled' | 'think' | 'calm';
export type Look = 'left' | 'right' | 'up' | 'down' | 'center' | 'up-left' | 'up-right';
export const POSES: Pose[] = ['rest', 'wave', 'up', 'offer', 'hold', 'after-you', 'point'];
export const MOODS: Mood[] = ['happy', 'joy', 'sad', 'puzzled', 'think', 'calm'];
export const LOOKS: Look[] = ['left', 'right', 'up', 'down', 'center', 'up-left', 'up-right'];

type HairStyle = 'bob' | 'crop' | 'scarf' | 'gray';
interface Person {
  name: string; // alt text only
  skin: string; hair: string; brow: string; hairStyle: HairStyle;
  accent: string; // headband, headscarf, bow tie
  top: string; stripe?: string; collar?: string; sleeves: 'short' | 'long';
  bottom: 'dress' | 'shorts' | 'capri' | 'trousers'; bottomColor: string;
  socks?: string; sockH?: number; shoes: string;
  mustache?: boolean; freckles?: boolean; sunglasses?: boolean; keeper?: boolean;
  headRx: number; headRy: number; torso: number; shW: number; hipW: number;
  legLen: number; armLen: number; footLen: number; limbW: number;
  gait: GaitStyle;
  sway: [number, number]; // amplitude deg, period s
}

/** The Chapter 1 cast: the shopkeeper and three summer customers. Original designs. */
export const CAST: Record<string, Person> = {
  keeper: {
    name: 'the shopkeeper', skin: '#EBCBAA', hair: '#B9B5AD', brow: '#8E8981', hairStyle: 'gray', accent: PAL.navy,
    top: '#FAF8F2', sleeves: 'long', bottom: 'trousers', bottomColor: '#3C4760', shoes: '#2E2A26', mustache: true, keeper: true,
    headRx: 12.5, headRy: 16.5, torso: 58, shW: 16.5, hipW: 10.5, legLen: 82, armLen: 64, footLen: 16, limbW: 8,
    gait: STROLL, sway: [0.35, 5.2],
  },
  girl: {
    name: 'a girl', skin: '#F0CEAF', hair: '#9A5A3D', brow: '#7A4630', hairStyle: 'bob', accent: PAL.navy,
    top: PAL.butter, collar: PAL.paper, sleeves: 'short', bottom: 'dress', bottomColor: PAL.butter, socks: PAL.paper, sockH: 0.42, shoes: PAL.lobster,
    headRx: 14, headRy: 16, torso: 40, shW: 12.5, hipW: 10, legLen: 56, armLen: 44, footLen: 12, limbW: 7.5,
    gait: BRISK, sway: [0.9, 3.1],
  },
  boy: {
    name: 'a boy', skin: '#E0B38C', hair: '#4E3526', brow: '#3E2A1E', hairStyle: 'crop', accent: PAL.lobster,
    top: '#F4EFE4', stripe: PAL.navy, sleeves: 'short', bottom: 'shorts', bottomColor: '#C9B48A', socks: '#F4EFE4', sockH: 0.16, shoes: '#6B4A33', freckles: true,
    headRx: 14.5, headRy: 16.5, torso: 42, shW: 13.5, hipW: 10.5, legLen: 58, armLen: 46, footLen: 12.5, limbW: 8,
    gait: BRISK, sway: [0.8, 3.6],
  },
  lady: {
    name: 'a woman', skin: '#C48D6A', hair: '#2E2420', brow: '#2E2420', hairStyle: 'scarf', accent: PAL.salmon,
    top: PAL.seaglass, sleeves: 'short', bottom: 'capri', bottomColor: PAL.navy, shoes: PAL.butterDk, sunglasses: true,
    headRx: 13, headRy: 16, torso: 52, shW: 14.5, hipW: 12.5, legLen: 76, armLen: 58, footLen: 14, limbW: 7.5,
    gait: STROLL, sway: [0.5, 4.4],
  },
};

export interface ActorState {
  who: string; at: number;
  pose?: Pose; mood?: Mood; look?: Look;
  holds?: string; // "cone:vanilla" or "cone:vanilla+mint+mango"
  you?: boolean; // the learner's own character (butter floor halo)
}

export interface DrawnActor {
  svg: string;
  /** scene coords of the bubble anchor (just above the head) */
  anchor: { x: number; y: number };
  /** half-width of the head in scene units (for side placement) */
  headHalf: number;
}

let UID = 0;
const deg = (d: number) => (d * Math.PI) / 180;
/** Direction for an absolute limb angle θ (0 = straight down, +90 = outward toward side s, 180 = up). SVG y down. */
const dir = (s: number, th: number) => [s * Math.sin(deg(th)), Math.cos(deg(th))];

/** [upper arm, forearm] absolute angles for each pose. */
const ARM: Record<string, [number, number]> = {
  rest: [7, 3], wave: [104, 168], up: [150, 172], offer: [34, 92], hold: [38, 170], 'after-you': [44, 72], point: [132, 140], scoop: [10, -168],
};

/** Mood → [inner, outer] brow lift for the two eyes (negative = up), in head units. */
const BROWS: Record<Mood, [number, number, number, number]> = {
  happy: [-0.3, -0.3, -0.3, -0.3], calm: [0, 0, 0, 0], joy: [-1.2, -1.0, -1.2, -1.0],
  sad: [-2.2, 0.9, -2.2, 0.9], puzzled: [-2.6, -2.4, 0.2, 0.4], think: [-1, -1.3, -1, -1.3],
};

function headFront(p: Person, hcy: number, mood: Mood, look: Look, id: string, animate: boolean) {
  const rx = p.headRx, ry = p.headRy, k = rx / 13;
  let back = '', s = '';
  // hair behind the head
  if (p.hairStyle === 'bob') back += rect(-rx * 1.14, hcy - ry * 1.06, rx * 2.28, ry * 1.7, rx * 0.95, p.hair);
  // ears
  for (const sd of [-1, 1]) s += ellipse(sd * rx * 0.97, hcy + ry * 0.06, 2.3 * k, 3.6 * k, shade(p.skin, -6));
  s += ellipse(0, hcy, rx, ry, p.skin);
  // cheeks: faded salmon, a little stronger in joy
  for (const sd of [-1, 1]) s += circle(sd * rx * 0.56, hcy + ry * 0.34, rx * 0.17, PAL.salmon, { opacity: mood === 'joy' ? 0.5 : 0.32 });
  if (p.freckles) {
    const R = rng('fr' + p.name);
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) s += circle(sd * rx * (0.44 + R() * 0.26), hcy + ry * (0.18 + R() * 0.16), 0.55 * k, '#B07657');
  }

  // eyes: deadpan dots with a matte catchlight; arcs in joy
  const eyeY = hcy + ry * 0.02, eyeX = rx * 0.4;
  const gz = ({ left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], center: [0, 0], 'up-left': [-0.75, -0.75], 'up-right': [0.75, -0.75] } as Record<string, number[]>)[
    mood === 'sad' && look === 'center' ? 'down' : mood === 'think' && look === 'center' ? 'up-left' : look];
  const gx = gz[0] * 1.15 * k, gy = gz[1] * 0.9 * k;
  let eyes = '';
  for (const sd of [-1, 1]) {
    const ex = sd * eyeX;
    if (mood === 'joy') eyes += path(`M ${f1(ex - 2.6 * k)} ${f1(eyeY + 0.8 * k)} Q ${f1(ex)} ${f1(eyeY - 3.4 * k)} ${f1(ex + 2.6 * k)} ${f1(eyeY + 0.8 * k)}`, 'none', { stroke: INK, 'stroke-width': 1.4 * k, 'stroke-linecap': 'round' });
    else eyes += ellipse(ex + gx, eyeY + gy, 1.6 * k, 2.2 * k, INK) + circle(ex + gx - 0.55 * k, eyeY + gy - 0.8 * k, 0.5 * k, CATCH);
  }
  s += mood === 'joy' || !animate ? eyes : g(eyes, { class: 'ry-blink', style: `animation-delay:-${f1((UID * 1.37) % 4)}s` });

  // brows
  const b = BROWS[mood];
  [-1, 1].forEach((sd, i) => {
    const cx = sd * eyeX, by = eyeY - 5.2 * k;
    const inner = b[i * 2] * k, outer = b[i * 2 + 1] * k;
    s += line(cx - sd * 2.5 * k, by + inner, cx + sd * 2.6 * k, by + outer, p.brow, 1.35 * k);
  });

  // nose
  s += path(`M ${f1(0.4 * k)} ${f1(eyeY + 1.5 * k)} Q ${f1(2 * k)} ${f1(eyeY + 6.2 * k)} ${f1(-0.3 * k)} ${f1(eyeY + 6.6 * k)}`, 'none', { stroke: shade(p.skin, -20), 'stroke-width': 1.1 * k, 'stroke-linecap': 'round' });

  // mouth (below the mustache, if there is one)
  const mY = hcy + ry * (p.mustache ? 0.64 : 0.55);
  const st = { fill: 'none', stroke: INK, 'stroke-width': 1.35 * k, 'stroke-linecap': 'round' };
  if (mood === 'joy') {
    const cid = id + 'm';
    const d = `M ${f1(-3.8 * k)} ${f1(mY - 0.6 * k)} Q 0 ${f1(mY + 5.6 * k)} ${f1(3.8 * k)} ${f1(mY - 0.6 * k)} Z`;
    s += path(d, '#6E3530') + `<clipPath id="${cid}">${path(d, '#000')}</clipPath>` + g(ellipse(0, mY + 3.4 * k, 2.4 * k, 1.5 * k, '#D9877F'), { 'clip-path': `url(#${cid})` });
  } else if (mood === 'sad') s += path(`M ${f1(-3 * k)} ${f1(mY + 1.8 * k)} Q 0 ${f1(mY - 1.3 * k)} ${f1(3 * k)} ${f1(mY + 1.8 * k)}`, 'none', st);
  else if (mood === 'puzzled') s += circle(0.7 * k, mY + 0.8 * k, 1.25 * k, INK);
  else if (mood === 'think') s += path(`M ${f1(-1.2 * k)} ${f1(mY + 0.9 * k)} L ${f1(2.8 * k)} ${f1(mY + 0.1 * k)}`, 'none', st);
  else if (mood === 'calm') s += path(`M ${f1(-2.6 * k)} ${f1(mY + 0.6 * k)} L ${f1(2.6 * k)} ${f1(mY + 0.6 * k)}`, 'none', st);
  else s += path(`M ${f1(-3.4 * k)} ${f1(mY)} Q 0 ${f1(mY + 2.6 * k)} ${f1(3.4 * k)} ${f1(mY)}`, 'none', st);

  if (p.mustache) s += path(`M ${f1(-rx * 0.44)} ${f1(hcy + ry * 0.5)} Q ${f1(-rx * 0.22)} ${f1(hcy + ry * 0.3)} 0 ${f1(hcy + ry * 0.37)} Q ${f1(rx * 0.22)} ${f1(hcy + ry * 0.3)} ${f1(rx * 0.44)} ${f1(hcy + ry * 0.5)} Q 0 ${f1(hcy + ry * 0.47)} ${f1(-rx * 0.44)} ${f1(hcy + ry * 0.5)} Z`, '#A29D94');

  // hair, hats, scarves in front
  if (p.hairStyle === 'bob') {
    s += path(`M ${f1(-rx * 1.14)} ${f1(hcy + ry * 0.62)} L ${f1(-rx * 1.14)} ${f1(hcy - ry * 0.2)} C ${f1(-rx * 1.14)} ${f1(hcy - ry * 1.28)} ${f1(rx * 1.14)} ${f1(hcy - ry * 1.28)} ${f1(rx * 1.14)} ${f1(hcy - ry * 0.2)} L ${f1(rx * 1.14)} ${f1(hcy + ry * 0.62)} L ${f1(rx * 0.84)} ${f1(hcy + ry * 0.62)} L ${f1(rx * 0.84)} ${f1(hcy - ry * 0.36)} L ${f1(-rx * 0.84)} ${f1(hcy - ry * 0.36)} L ${f1(-rx * 0.84)} ${f1(hcy + ry * 0.62)} Z`, p.hair);
    s += path(`M ${f1(-rx * 1.02)} ${f1(hcy - ry * 0.5)} Q 0 ${f1(hcy - ry * 1.32)} ${f1(rx * 1.02)} ${f1(hcy - ry * 0.5)}`, 'none', { stroke: p.accent, 'stroke-width': 3 * k, 'stroke-linecap': 'round' });
  } else if (p.hairStyle === 'crop') {
    s += path(`M ${f1(-rx * 1.03)} ${f1(hcy - ry * 0.05)} C ${f1(-rx * 1.12)} ${f1(hcy - ry * 1.3)} ${f1(rx * 1.12)} ${f1(hcy - ry * 1.3)} ${f1(rx * 1.03)} ${f1(hcy - ry * 0.05)} L ${f1(rx * 0.9)} ${f1(hcy - ry * 0.3)} Q ${f1(rx * 0.3)} ${f1(hcy - ry * 0.66)} ${f1(-rx * 0.3)} ${f1(hcy - ry * 0.5)} L ${f1(-rx * 0.92)} ${f1(hcy - ry * 0.28)} Z`, p.hair);
  } else if (p.hairStyle === 'scarf') {
    s += path(`M ${f1(-rx * 0.86)} ${f1(hcy - ry * 0.3)} Q 0 ${f1(hcy - ry * 0.7)} ${f1(rx * 0.86)} ${f1(hcy - ry * 0.3)} L ${f1(rx * 0.9)} ${f1(hcy - ry * 0.6)} L ${f1(-rx * 0.9)} ${f1(hcy - ry * 0.6)} Z`, p.hair);
    s += path(`M ${f1(-rx * 1.16)} ${f1(hcy + ry * 0.3)} C ${f1(-rx * 1.28)} ${f1(hcy - ry * 1.38)} ${f1(rx * 1.28)} ${f1(hcy - ry * 1.38)} ${f1(rx * 1.16)} ${f1(hcy + ry * 0.3)} L ${f1(rx * 0.92)} ${f1(hcy + ry * 0.22)} C ${f1(rx * 0.96)} ${f1(hcy - ry * 0.62)} ${f1(-rx * 0.96)} ${f1(hcy - ry * 0.62)} ${f1(-rx * 0.92)} ${f1(hcy + ry * 0.22)} Z`, p.accent);
    for (const sd of [-1, 1]) s += limb([[sd * rx * 1.02, hcy + ry * 0.25], [sd * rx * 0.3, hcy + ry * 1.02]], p.accent, 3.4 * k);
    s += ellipse(0, hcy + ry * 1.05, 2.6 * k, 2 * k, shade(p.accent, -8));
    s += limb([[0, hcy + ry * 1.05], [-2.5 * k, hcy + ry * 1.38]], p.accent, 2.4 * k) + limb([[0, hcy + ry * 1.05], [2.8 * k, hcy + ry * 1.34]], p.accent, 2.4 * k);
    if (p.sunglasses) {
      const gy0 = hcy - ry * 0.82;
      for (const sd of [-1, 1]) s += path(`M ${f1(sd * 1.2 * k)} ${f1(gy0)} Q ${f1(sd * 4.5 * k)} ${f1(gy0 - 3.4 * k)} ${f1(sd * 8.6 * k)} ${f1(gy0 - 2.6 * k)} Q ${f1(sd * 8 * k)} ${f1(gy0 + 2.6 * k)} ${f1(sd * 4 * k)} ${f1(gy0 + 2.4 * k)} Q ${f1(sd * 1.4 * k)} ${f1(gy0 + 2 * k)} ${f1(sd * 1.2 * k)} ${f1(gy0)} Z`, INK);
      s += line(-1.4 * k, gy0 - 0.3 * k, 1.4 * k, gy0 - 0.3 * k, INK, 1 * k);
    }
  } else if (p.hairStyle === 'gray') {
    for (const sd of [-1, 1]) s += path(`M ${f1(sd * rx * 1.02)} ${f1(hcy - ry * 0.52)} L ${f1(sd * rx * 1.04)} ${f1(hcy + ry * 0.04)} L ${f1(sd * rx * 0.84)} ${f1(hcy - ry * 0.1)} L ${f1(sd * rx * 0.8)} ${f1(hcy - ry * 0.52)} Z`, p.hair);
    // folded paper soda-jerk cap, with a navy piping on the fold
    s += path(`M ${f1(-rx * 1.1)} ${f1(hcy - ry * 0.58)} L ${f1(rx * 1.1)} ${f1(hcy - ry * 0.58)} L ${f1(rx * 0.86)} ${f1(hcy - ry * 1.2)} Q 0 ${f1(hcy - ry * 1.42)} ${f1(-rx * 0.86)} ${f1(hcy - ry * 1.2)} Z`, PAL.paper);
    s += line(-rx * 1.0, hcy - ry * 0.78, rx * 1.0, hcy - ry * 0.78, PAL.navy, 1.1);
    s += line(-rx * 0.86, hcy - ry * 1.2, rx * 0.86, hcy - ry * 1.2, '#DAD4C8', 0.9);
  }
  return { back, front: s, top: hcy - ry * (p.hairStyle === 'gray' ? 1.42 : p.hairStyle === 'scarf' ? 1.32 : 1.25) };
}

/** Silver scoop held upright: grip at (x, y). */
function silverScoop(x: number, y: number) {
  return rect(x - 1.6, y - 14, 3.2, 20, 1.6, '#AEB4BA') + path(`M ${f1(x - 6)} ${f1(y - 15)} A 6 6 0 0 1 ${f1(x + 6)} ${f1(y - 15)} Z`, '#D3D8DD') +
    ellipse(x, y - 15, 6, 1.4, '#B6BCC2') + ellipse(x - 2.2, y - 18, 1.4, 1, '#EEF1F3');
}

/** Draw one actor standing (front view) on `floor` at scale `size`. */
export function drawActor(a: ActorState, floor: number, size: number, opts: { animate?: boolean } = {}): DrawnActor {
  const p = CAST[a.who];
  if (!p) throw new Error(`[scene-art] unknown cast member "${a.who}"`);
  const pose = a.pose ?? 'rest', mood = a.mood ?? (p.keeper ? 'calm' : 'happy');
  const look = a.look ?? 'center';
  const id = 'a' + UID++;
  const animate = opts.animate !== false;

  const sole = p.footLen * 0.22;
  const hipY = -(p.legLen + sole);
  const shY = hipY - p.torso;
  const hcy = shY - 3.5 - p.headRy * 0.92;
  const lx = p.hipW * 0.55;

  // which arm is active: toward where they're looking
  const side = look === 'left' || look === 'up-left' ? -1 : 1;
  const angles: Record<number, [number, number]> = { [-1]: ARM.rest, [1]: ARM.rest };
  if (pose === 'up') { angles[-1] = ARM.up; angles[1] = ARM.up; }
  else if (pose !== 'rest') angles[side] = ARM[pose];
  const busy = pose === 'wave' || pose === 'after-you' || pose === 'point';
  const propSide = busy ? -side : side;
  const coneFl = a.holds?.startsWith('cone:') ? a.holds.slice(5).split('+') : null;
  if (coneFl && pose !== 'offer' && pose !== 'up') angles[propSide] = ARM.hold;
  // the shopkeeper's other hand keeps the silver scoop upright
  const scoopSide = p.keeper && pose !== 'up' ? (coneFl ? -propSide : -side) : 0;
  if (scoopSide) angles[scoopSide] = ARM.scoop;

  const Lu = p.armLen * 0.52, Lf = p.armLen * 0.48;
  const armPts = (s: number) => {
    const [tu, tf] = angles[s];
    const sh = [s * (p.shW - 3), shY + 4];
    const du = dir(s, tu), df = dir(s, tf);
    const elb = [sh[0] + du[0] * Lu, sh[1] + du[1] * Lu];
    const hand = [elb[0] + df[0] * Lf, elb[1] + df[1] * Lf];
    return { sh, elb, hand };
  };

  // — legs, socks, shoes —
  let legs = '';
  const legColor = p.bottom === 'trousers' ? p.bottomColor : p.skin;
  for (const s of [-1, 1]) {
    const x = s * lx, top = hipY + 2, ank = -sole - 1;
    legs += limb([[x, top], [x, ank]], legColor, p.limbW);
    if (p.bottom === 'capri') legs += limb([[x, top], [x, lerp(top, ank, 0.74)]], p.bottomColor, p.limbW + 1.2);
    if (p.socks) legs += limb([[x, ank - p.legLen * (p.sockH ?? 0.2)], [x, ank]], p.socks, p.limbW + 0.6);
    legs += ellipse(x + s * 1.5, -sole * 0.7, p.footLen * 0.4, sole * 0.75 + 2, p.shoes);
  }
  if (p.bottom === 'shorts') legs += rect(-lx - p.limbW / 2 - 2, hipY - 6, 2 * lx + p.limbW + 4, p.legLen * 0.34 + 6, 3, p.bottomColor) + line(0, hipY + 2, 0, hipY + p.legLen * 0.3, shade(p.bottomColor, -10), 1);
  if (p.bottom === 'trousers' || p.bottom === 'capri') legs += rect(-lx - p.limbW / 2 - 1, hipY - 6, 2 * lx + p.limbW + 2, 14, 4, p.bottomColor);

  // — torso —
  const torsoD = `M ${f1(-p.shW)} ${f1(shY + 6)} Q ${f1(-p.shW)} ${f1(shY)} ${f1(-p.shW + 6)} ${f1(shY)} L ${f1(p.shW - 6)} ${f1(shY)} Q ${f1(p.shW)} ${f1(shY)} ${f1(p.shW)} ${f1(shY + 6)} L ${f1(p.hipW + 3)} ${f1(hipY + 3)} L ${f1(-p.hipW - 3)} ${f1(hipY + 3)} Z`;
  let torso = rect(-3.4, shY - 6, 6.8, 9, 2, shade(p.skin, -4)); // neck
  torso += path(torsoD, p.top);
  if (p.stripe) {
    const cid = id + 't';
    let st = '';
    for (let y = shY + 4; y < hipY; y += 6.2) st += rect(-p.shW, y, p.shW * 2, 2.4, 0, p.stripe);
    torso += `<clipPath id="${cid}">${path(torsoD, '#000')}</clipPath>` + g(st, { 'clip-path': `url(#${cid})` });
  }
  if (p.bottom === 'dress') {
    const hem = hipY + p.legLen * 0.42;
    torso += path(`M ${f1(-p.hipW - 2)} ${f1(hipY - 8)} L ${f1(p.hipW + 2)} ${f1(hipY - 8)} L ${f1(p.hipW * 1.75)} ${f1(hem - 2)} Q 0 ${f1(hem + 3)} ${f1(-p.hipW * 1.75)} ${f1(hem - 2)} Z`, p.bottomColor);
    torso += line(-p.hipW - 1.5, hipY - 8, p.hipW + 1.5, hipY - 8, shade(p.bottomColor, -10), 1.6);
  }
  if (p.collar) for (const s of [-1, 1]) torso += ellipse(s * 3.6, shY + 2, 4.6, 2.8, p.collar, { transform: `rotate(${s * 18} ${f1(s * 3.6)} ${f1(shY + 2)})` });
  if (p.keeper) {
    // white short jacket: lapels, buttons, a hem; navy bow tie at the throat
    torso += path(`M -4 ${f1(shY)} L 0 ${f1(shY + 14)} L 4 ${f1(shY)}`, 'none', { stroke: '#DCD7CC', 'stroke-width': 1.2 });
    for (let i = 0; i < 3; i++) torso += circle(2.2, shY + 20 + i * 10, 1.2, '#CFC9BD');
    torso += line(-p.hipW - 2.5, hipY + 1, p.hipW + 2.5, hipY + 1, '#E4DFD4', 1.4);
    torso += path(`M 0 ${f1(shY + 1.5)} L -6 ${f1(shY - 1.8)} L -6 ${f1(shY + 4.8)} Z M 0 ${f1(shY + 1.5)} L 6 ${f1(shY - 1.8)} L 6 ${f1(shY + 4.8)} Z`, p.accent) + circle(0, shY + 1.5, 1.6, p.accent);
  }

  // — arms (in front of the torso) and props —
  let arms = '', props = '';
  for (const s of [-1, 1]) {
    const { sh, elb, hand } = armPts(s);
    const rot0 = 0;
    let a1 = limb([sh, elb, hand], p.skin, p.limbW * 0.92);
    if (p.sleeves === 'long') a1 += limb([sh, elb, [lerp(elb[0], hand[0], 0.8), lerp(elb[1], hand[1], 0.8)]], p.top, p.limbW + 1.2);
    else a1 += limb([sh, [lerp(sh[0], elb[0], 0.55), lerp(sh[1], elb[1], 0.55)]], p.stripe ? shade(p.top, -3) : p.top, p.limbW + 1.6);
    a1 += circle(hand[0], hand[1], p.limbW * 0.62, p.skin);
    const waving = animate && pose === 'wave' && s === side;
    if (waving) {
      // the forearm wags about the elbow
      const fore = limb([elb, hand], p.skin, p.limbW * 0.92) + circle(hand[0], hand[1], p.limbW * 0.62, p.skin);
      a1 = limb([sh, elb], p.skin, p.limbW * 0.92) + (p.sleeves === 'long' ? limb([sh, elb], p.top, p.limbW + 1.2) : limb([sh, [lerp(sh[0], elb[0], 0.55), lerp(sh[1], elb[1], 0.55)]], p.top, p.limbW + 1.6)) +
        g(fore + `<animateTransform attributeName="transform" type="rotate" values="${rot0} ${f1(elb[0])} ${f1(elb[1])};${s * 18} ${f1(elb[0])} ${f1(elb[1])};${rot0} ${f1(elb[0])} ${f1(elb[1])}" dur="0.75s" repeatCount="indefinite"/>`);
    }
    arms += a1;
    if (coneFl && s === propSide) props += cone(hand[0], hand[1] - 2, 7, coneFl, id + 'cn');
    if (s === scoopSide) props += silverScoop(hand[0], hand[1] + 1);
  }

  const head = headFront(p, hcy, mood, look, id, animate);
  const body = head.back + legs + torso + arms + head.front + props;

  const baseY = floor;
  const anchor = { x: a.at, y: baseY + head.top * size - 6 };
  let halo = '';
  if (a.you) halo = ellipse(a.at, floor + 2, p.shW * size * 2, 8 * size, PAL.butter, { opacity: 0.7 });
  const shadow = ellipse(a.at, floor + 1, p.shW * size * 1.25, 4 * size, '#5F5546', { opacity: 0.16 });
  const inner = g(body, {
    class: animate ? 'ry-ch' : undefined,
    style: animate ? `--a:${p.sway[0]}deg;--d:${p.sway[1]}s;animation-delay:-${f1((UID * 0.83) % p.sway[1])}s` : undefined,
  });
  const svg = halo + shadow + g(g(inner, { transform: `scale(${size})` }), {
    transform: `translate(${f1(a.at)} ${f1(baseY)})`, class: 'ry-actor', 'data-who': a.who,
  });
  return { svg, anchor, headHalf: p.headRx * size };
}

/* ------------------------------------------------------------- side view */

function headSide(p: Person, cx: number, cy: number, mood: Mood) {
  const rx = p.headRx * 1.04, ry = p.headRy, k = p.headRx / 13;
  let back = '', s = '';
  if (p.hairStyle === 'bob') back += path(`M ${f1(cx + rx * 0.5)} ${f1(cy - ry * 0.98)} C ${f1(cx - rx * 0.7)} ${f1(cy - ry * 1.3)} ${f1(cx - rx * 1.36)} ${f1(cy - ry * 0.3)} ${f1(cx - rx * 1.14)} ${f1(cy + ry * 0.64)} L ${f1(cx - rx * 0.05)} ${f1(cy + ry * 0.64)} Z`, p.hair);
  s += ellipse(cx, cy, rx, ry, p.skin);
  // nose
  s += path(`M ${f1(cx + rx * 0.94)} ${f1(cy - ry * 0.06)} Q ${f1(cx + rx * 1.2)} ${f1(cy + ry * 0.26)} ${f1(cx + rx * 0.9)} ${f1(cy + ry * 0.34)} Z`, p.skin);
  s += circle(cx + rx * 0.52, cy + ry * 0.34, rx * 0.16, PAL.salmon, { opacity: 0.32 });
  // eye, brow, mouth
  const ex = cx + rx * 0.58, ey = cy + ry * 0.02;
  s += mood === 'joy'
    ? path(`M ${f1(ex - 2.2 * k)} ${f1(ey + 0.8 * k)} Q ${f1(ex)} ${f1(ey - 3 * k)} ${f1(ex + 2 * k)} ${f1(ey + 0.8 * k)}`, 'none', { stroke: INK, 'stroke-width': 1.3 * k, 'stroke-linecap': 'round' })
    : ellipse(ex, ey, 1.4 * k, 2.1 * k, INK) + circle(ex - 0.4 * k, ey - 0.8 * k, 0.45 * k, CATCH);
  s += line(ex - 2.4 * k, ey - 5.2 * k, ex + 2.2 * k, ey - 5.4 * k, p.brow, 1.3 * k);
  const mY = cy + ry * (p.mustache ? 0.64 : 0.56);
  s += mood === 'sad'
    ? path(`M ${f1(cx + rx * 0.6)} ${f1(mY + 1.2 * k)} Q ${f1(cx + rx * 0.74)} ${f1(mY - 0.6 * k)} ${f1(cx + rx * 0.88)} ${f1(mY + 0.6 * k)}`, 'none', { stroke: INK, 'stroke-width': 1.3 * k, 'stroke-linecap': 'round' })
    : path(`M ${f1(cx + rx * 0.6)} ${f1(mY)} Q ${f1(cx + rx * 0.76)} ${f1(mY + 1.6 * k)} ${f1(cx + rx * 0.9)} ${f1(mY - 0.4 * k)}`, 'none', { stroke: INK, 'stroke-width': 1.3 * k, 'stroke-linecap': 'round' });
  if (p.mustache) s += path(`M ${f1(cx + rx * 0.5)} ${f1(cy + ry * 0.5)} Q ${f1(cx + rx * 0.72)} ${f1(cy + ry * 0.3)} ${f1(cx + rx * 0.98)} ${f1(cy + ry * 0.4)} Q ${f1(cx + rx * 0.8)} ${f1(cy + ry * 0.52)} ${f1(cx + rx * 0.5)} ${f1(cy + ry * 0.5)} Z`, '#A29D94');
  if (p.freckles) for (let i = 0; i < 3; i++) s += circle(cx + rx * (0.42 + i * 0.1), cy + ry * (0.22 + (i % 2) * 0.08), 0.55 * k, '#B07657');
  // ear
  const ear = ellipse(cx - rx * 0.12, cy + ry * 0.06, 2.4 * k, 3.6 * k, shade(p.skin, -6));
  if (p.hairStyle === 'bob') {
    s += path(`M ${f1(cx + rx * 0.82)} ${f1(cy - ry * 0.4)} Q ${f1(cx + rx * 0.9)} ${f1(cy - ry * 1.05)} ${f1(cx)} ${f1(cy - ry * 1.06)} Q ${f1(cx - rx * 0.9)} ${f1(cy - ry * 0.95)} ${f1(cx - rx * 1.05)} ${f1(cy - ry * 0.1)} L ${f1(cx - rx * 0.05)} ${f1(cy - ry * 0.1)} L ${f1(cx + rx * 0.2)} ${f1(cy - ry * 0.4)} Z`, p.hair);
    s += path(`M ${f1(cx - rx * 0.2)} ${f1(cy - ry * 1.02)} Q ${f1(cx + rx * 0.5)} ${f1(cy - ry * 0.98)} ${f1(cx + rx * 0.72)} ${f1(cy - ry * 0.62)}`, 'none', { stroke: p.accent, 'stroke-width': 3 * k, 'stroke-linecap': 'round' });
  } else if (p.hairStyle === 'crop') {
    s += ear + path(`M ${f1(cx + rx * 0.92)} ${f1(cy - ry * 0.42)} Q ${f1(cx + rx * 0.9)} ${f1(cy - ry * 1.12)} ${f1(cx)} ${f1(cy - ry * 1.1)} Q ${f1(cx - rx * 1.05)} ${f1(cy - ry * 0.95)} ${f1(cx - rx * 0.98)} ${f1(cy + ry * 0.12)} L ${f1(cx - rx * 0.4)} ${f1(cy + ry * 0.05)} L ${f1(cx - rx * 0.3)} ${f1(cy - ry * 0.45)} Z`, p.hair);
  } else if (p.hairStyle === 'scarf') {
    s += path(`M ${f1(cx + rx * 0.86)} ${f1(cy - ry * 0.36)} Q ${f1(cx + rx * 0.7)} ${f1(cy - ry * 0.7)} ${f1(cx + rx * 0.3)} ${f1(cy - ry * 0.6)} L ${f1(cx + rx * 0.5)} ${f1(cy - ry * 0.3)} Z`, p.hair);
    s += path(`M ${f1(cx + rx * 0.74)} ${f1(cy - ry * 0.62)} C ${f1(cx + rx * 0.5)} ${f1(cy - ry * 1.42)} ${f1(cx - rx * 1.45)} ${f1(cy - ry * 1.2)} ${f1(cx - rx * 1.1)} ${f1(cy + ry * 0.4)} L ${f1(cx + rx * 0.3)} ${f1(cy + ry * 1.0)} L ${f1(cx + rx * 0.2)} ${f1(cy + ry * 0.55)} L ${f1(cx - rx * 0.4)} ${f1(cy + ry * 0.3)} L ${f1(cx - rx * 0.1)} ${f1(cy - ry * 0.4)} Z`, p.accent);
    s += ellipse(cx + rx * 0.3, cy + ry * 1.02, 2.4 * k, 1.9 * k, shade(p.accent, -8));
    if (p.sunglasses) s += path(`M ${f1(cx + rx * 0.05)} ${f1(cy - ry * 0.8)} Q ${f1(cx + rx * 0.45)} ${f1(cy - ry * 0.98)} ${f1(cx + rx * 0.78)} ${f1(cy - ry * 0.7)} Q ${f1(cx + rx * 0.45)} ${f1(cy - ry * 0.58)} ${f1(cx + rx * 0.05)} ${f1(cy - ry * 0.8)} Z`, INK);
  } else if (p.hairStyle === 'gray') {
    s += ear + path(`M ${f1(cx - rx * 0.2)} ${f1(cy - ry * 0.6)} Q ${f1(cx - rx * 1.06)} ${f1(cy - ry * 0.6)} ${f1(cx - rx * 0.98)} ${f1(cy + ry * 0.12)} L ${f1(cx - rx * 0.56)} ${f1(cy + ry * 0.04)} L ${f1(cx - rx * 0.3)} ${f1(cy - ry * 0.3)} Z`, p.hair);
    s += path(`M ${f1(cx - rx * 1.06)} ${f1(cy - ry * 0.56)} L ${f1(cx + rx * 1.0)} ${f1(cy - ry * 0.6)} L ${f1(cx + rx * 0.72)} ${f1(cy - ry * 1.16)} Q ${f1(cx)} ${f1(cy - ry * 1.4)} ${f1(cx - rx * 0.78)} ${f1(cy - ry * 1.14)} Z`, PAL.paper);
    s += line(cx - rx * 0.96, cy - ry * 0.76, cx + rx * 0.92, cy - ry * 0.78, PAL.navy, 1.1);
  }
  return back + s;
}

/** One frame of a walking figure (side view, facing +x), from a gait pose. Local coords: feet on y = 0. */
function walkerBody(p: Person, J: GaitPose, h: number, holds: string[] | null, mood: Mood, uid: string) {
  const P = (q: { x: number; y: number }) => [q.x, -(q.y + h)];
  const far = (c: string) => shade(c, -9);
  const leg = (side: 'R' | 'L', near: boolean) => {
    const hip = P((J as any)['hip' + side]), knee = P((J as any)['knee' + side]), ank = P((J as any)['ankle' + side]);
    const heel = P((J as any)['heel' + side]), toe = P((J as any)['toe' + side]);
    const c = (x: string) => (near ? x : far(x));
    let s = limb([hip, knee, ank], c(p.bottom === 'trousers' ? p.bottomColor : p.skin), p.limbW);
    if (p.bottom === 'capri') s += limb([hip, knee, [lerp(knee[0], ank[0], 0.5), lerp(knee[1], ank[1], 0.5)]], c(p.bottomColor), p.limbW + 1.2);
    if (p.bottom === 'shorts') s += limb([hip, [lerp(hip[0], knee[0], 0.62), lerp(hip[1], knee[1], 0.62)]], c(p.bottomColor), p.limbW + 3);
    if (p.socks) {
      const k0 = 1 - (p.sockH ?? 0.2) * 2;
      s += limb([[lerp(knee[0], ank[0], k0), lerp(knee[1], ank[1], k0)], ank], c(p.socks), p.limbW + 0.6);
    }
    s += limb([ank, heel, toe], c(p.shoes), p.footLen * 0.36);
    return s;
  };
  const arm = (side: 'R' | 'L', near: boolean) => {
    const sh = P((J as any)['sh' + side]), elb = P((J as any)['elbow' + side]), hand = P((J as any)['hand' + side]);
    const c = (x: string) => (near ? x : far(x));
    let s = limb([sh, elb, hand], c(p.skin), p.limbW * 0.92);
    if (p.sleeves === 'long') s += limb([sh, elb, [lerp(elb[0], hand[0], 0.8), lerp(elb[1], hand[1], 0.8)]], c(p.top), p.limbW + 1.2);
    else s += limb([sh, [lerp(sh[0], elb[0], 0.55), lerp(sh[1], elb[1], 0.55)]], c(p.top), p.limbW + 1.6);
    s += circle(hand[0], hand[1], p.limbW * 0.62, c(p.skin));
    if (near && holds) s += cone(hand[0] + 2, hand[1] - 3, 7, holds, uid + 'wc');
    return s;
  };
  const base = P(J.base), chest = P(J.chest), neck = P(J.neck);
  const depth = p.shW * 1.4;
  let torso = limb([base, chest], p.top, depth);
  if (p.stripe) {
    for (let i = 1; i < 7; i++) {
      const t = i / 7, x = lerp(base[0], chest[0], t), y = lerp(base[1], chest[1], t);
      torso += line(x - depth * 0.46, y, x + depth * 0.46, y, p.stripe, 2.2, { 'stroke-linecap': 'butt' });
    }
  }
  if (p.bottom === 'dress') {
    const hem = -(h - p.legLen * 0.42);
    torso += path(`M ${f1(base[0] - depth * 0.46)} ${f1(base[1] - 4)} L ${f1(base[0] + depth * 0.46)} ${f1(base[1] - 4)} L ${f1(base[0] + depth * 0.95)} ${f1(hem)} Q ${f1(base[0])} ${f1(hem + 3)} ${f1(base[0] - depth * 0.85)} ${f1(hem)} Z`, p.bottomColor);
  } else if (p.bottom !== 'shorts') torso += limb([[base[0], base[1] + 2], [base[0], base[1] - 4]], p.bottomColor, depth * 0.96);
  else torso += limb([[base[0], base[1] + 2], [base[0], base[1] - 4]], p.bottomColor, depth * 0.98);
  if (p.keeper) torso += path(`M ${f1(chest[0] + depth * 0.42)} ${f1(chest[1] - 1)} l 5 -3 l 0 6 Z`, p.accent);
  if (p.collar) torso += ellipse(chest[0] + depth * 0.25, chest[1] - 1, 4, 2.4, p.collar);
  const nk = limb([chest, [neck[0], neck[1] - 3]], shade(p.skin, -4), 6.5);
  const head = headSide(p, neck[0] + Math.sin(J.lean * 0.45) * p.headRy, neck[1] - 3 - p.headRy * 0.92, mood);
  return arm('L', false) + leg('L', false) + leg('R', true) + nk + torso + head + arm('R', true);
}

export interface Walker {
  gait: Gait;
  /** SVG for the figure at gait phase t (cycles), standing on (x, floor), facing dir (±1). */
  frame(t: number | null, x: number, floor: number, facing: number): string;
}

/** A walker for one cast member at scene scale `size`. Pass t = null for the standing side view. */
export function makeWalker(who: string, size: number, opts: { holds?: string; mood?: Mood } = {}): Walker {
  const p = CAST[who];
  if (!p) throw new Error(`[scene-art] unknown cast member "${who}"`);
  const gait = makeGait({ legLen: p.legLen, thighR: 0.5, footLen: p.footLen, torso: p.torso, hipW: p.hipW, shW: p.shW * 0.5, armLen: p.armLen }, p.gait);
  const holds = opts.holds?.startsWith('cone:') ? opts.holds.slice(5).split('+') : null;
  const uid = 'w' + UID++;
  return {
    gait,
    frame(t, x, floor, facing) {
      const st = t === null ? gait.stand() : gait.at(t);
      const body = walkerBody(p, st.J, st.h, holds, opts.mood ?? 'happy', uid);
      const shadow = ellipse(x, floor + 1, p.shW * size * 1.2, 4 * size, '#5F5546', { opacity: 0.16 });
      return shadow + g(body, { transform: `translate(${f1(x)} ${f1(floor)}) scale(${f1(facing * size)} ${f1(size)})`, class: 'ry-walker', 'data-who': who });
    },
  };
}

/* -------------------------------------------------------------- backdrops */

export type SetName = 'street' | 'counter' | 'card';
export const SETS: SetName[] = ['street', 'counter', 'card'];

/** The tubs in the dipping cabinet, left to right: the five flavours the shop sells (FLAVORS keeps the art of others). */
export const TUB_ORDER = ['mint', 'vanilla', 'strawberry', 'coconut', 'chocolate'];
const TUB_X0 = 200, TUB_DX = 100, TUB_Y = 336;

/** Where people stand in each set. */
export const SPOTS = { street: { left: 270, right: 530 }, counter: { keeper: 400, left: 82, right: 718 } };

function spruce(x: number, base: number, h: number, c: string) {
  const w = h * 0.36;
  let s = rect(x - 1.5, base - h * 0.12, 3, h * 0.12, 0, '#4B3A2E');
  for (let i = 0; i < 4; i++) {
    const tY = base - h * 0.12 - i * h * 0.22, ww = w * (1 - i * 0.2);
    s += poly([[x - ww, tY], [x + ww, tY], [x, tY - h * 0.36]], c);
  }
  return s;
}

function buoy(x: number, y: number, bands: string[]) {
  let s = line(x, y - 10, x, y, '#6F655A', 1);
  const w = 9, hh = 30;
  const cid = 'bu' + CLIP++;
  s += `<clipPath id="${cid}">${rect(x - w / 2, y, w, hh, w / 2, '#000')}</clipPath>`;
  s += g(bands.map((c, i) => rect(x - w / 2, y + (i * hh) / bands.length, w, hh / bands.length + 0.5, 0, c)).join(''), { 'clip-path': `url(#${cid})` });
  s += rect(x - 1.2, y + hh - 1, 2.4, 5, 1, '#8A7B69');
  return s;
}

function picnicTable(cx: number, y: number) {
  const c = PAL.butter, d = PAL.butterDk;
  let s = '';
  for (const sd of [-1, 1]) s += line(cx + sd * 36, y + 4, cx + sd * 56, y + 46, d, 5) + line(cx + sd * 56, y + 4, cx + sd * 36, y + 46, d, 5);
  s += rect(cx - 64, y, 128, 8, 2, c) + rect(cx - 64, y + 8, 128, 2.5, 0, d);
  s += rect(cx - 76, y + 24, 152, 6, 2, c) + rect(cx - 76, y + 30, 152, 2, 0, d);
  return s;
}

function lobsterTrap(x: number, y: number, w: number, c: string) {
  let s = rect(x, y, w, 24, 3, c);
  for (let i = 1; i < 6; i++) s += line(x + (i * w) / 6, y + 2, x + (i * w) / 6, y + 22, shade(c, -12), 1);
  s += line(x + 2, y + 12, x + w - 2, y + 12, shade(c, -12), 1);
  s += rect(x, y, w, 3, 1.5, '#8C7457') + rect(x, y + 21, w, 3, 1.5, '#8C7457');
  return s;
}

/** The puffin emblem: a puffin in a paper soda-jerk cap, holding a cone. */
function puffinEmblem(cx: number, cy: number, r: number) {
  const k = r / 26;
  let s = circle(cx, cy, r, PAL.navy) + circle(cx, cy, r - 2.4 * k, 'none', { stroke: PAL.cream, 'stroke-width': 1.3 * k });
  const T = (inner: string) => g(inner, { transform: `translate(${f1(cx)} ${f1(cy)}) scale(${f1(k)})` });
  let b = ellipse(0, 7, 9, 12, '#2A2A2E') + ellipse(0, 9, 6, 9, PAL.cream); // body + white front
  b += circle(0, -8, 7.5, '#2A2A2E') + ellipse(0.5, -7, 5.4, 4.6, '#EDE6D6'); // head + face patch
  b += path('M 3 -8.5 L 11 -6 L 3 -4 Z', '#E58A3C') + path('M 3 -8.5 L 7 -7.4 L 3 -6.6 Z', PAL.lobster); // beak
  b += circle(1.2, -8.6, 0.9, INK);
  b += path('M -7 -13 L 7 -13 L 5 -17.5 Q 0 -19 -5 -17.5 Z', PAL.paper) + line(-6.5, -14.3, 6.5, -14.3, PAL.salmon, 0.8); // paper cap
  b += cone(-10, 4, 3.2, ['strawberry'], 'pfc' + CLIP++) + ellipse(-8, 6, 3, 2, '#2A2A2E'); // wing holding a cone
  b += path('M -3 20 l -2 3 l 4 0 Z M 3 20 l -2 3 l 4 0 Z', '#E58A3C');
  s += T(b);
  return s;
}

function streetBack() {
  let s = rect(0, 0, W, H, 0, PAL.sky);
  // one perfect cloud
  s += ellipse(168, 64, 52, 15, '#F7F4EC') + ellipse(146, 54, 24, 15, '#F7F4EC') + ellipse(182, 47, 26, 19, '#F7F4EC') + ellipse(206, 58, 20, 12, '#F7F4EC');
  // far shore of spruce, mirrored about the centre line
  s += rect(0, 222, W, 16, 0, PAL.spruceDk);
  const trees = [[14, 74], [40, 96], [66, 70], [92, 104], [120, 82], [146, 112], [172, 78], [198, 96], [222, 70]];
  for (const [x, h] of trees) for (const m of [x, W - x]) s += spruce(m, 236, h, (x / 26) % 2 < 1 ? PAL.spruce : PAL.spruceDk);
  // calm gray-blue water
  s += rect(0, 236, W, 170, 0, PAL.water);
  for (const [x, y, w] of [[60, 262, 70], [520, 258, 90], [690, 286, 60], [140, 300, 50], [600, 340, 40], [40, 350, 46]]) s += rect(x, y, w, 2, 1, PAL.waterLt);
  // granite ledge and the little lighthouse, to the right
  s += path('M 606 400 L 622 352 L 650 334 L 690 322 L 742 318 L 784 328 L 800 324 L 800 400 Z', PAL.granite);
  s += path('M 650 334 L 668 360 L 662 400 M 742 318 L 736 350 M 690 322 L 700 352', 'none', { stroke: PAL.graniteDk, 'stroke-width': 2 });
  const lx = 728, lb = 322, lt = 186;
  const towerCid = 'lh' + CLIP++;
  const tower = `M ${lx - 17} ${lb} L ${lx + 17} ${lb} L ${lx + 11} ${lt} L ${lx - 11} ${lt} Z`;
  s += `<clipPath id="${towerCid}">${path(tower, '#000')}</clipPath>` + path(tower, PAL.paper);
  let bands = '';
  for (let i = 0; i < 3; i++) bands += rect(lx - 20, lt + 10 + i * 44, 40, 22, 0, PAL.lobster);
  s += g(bands, { 'clip-path': `url(#${towerCid})` });
  s += rect(lx - 16, lt - 6, 32, 6, 1, PAL.navy) + rect(lx - 9, lt - 26, 18, 20, 2, PAL.seaglass);
  s += line(lx - 3, lt - 26, lx - 3, lt - 6, PAL.navy, 1.2) + line(lx + 3, lt - 26, lx + 3, lt - 6, PAL.navy, 1.2);
  s += path(`M ${lx - 12} ${lt - 25} Q ${lx} ${lt - 42} ${lx + 12} ${lt - 25} Z`, PAL.navy) + line(lx, lt - 38, lx, lt - 46, PAL.navy, 1.6);
  s += rect(lx - 5, lb - 22, 10, 22, 4, PAL.navy);

  // the wharf
  s += rect(0, 396, W, 54, 0, PAL.plank);
  for (let i = 0; i < 6; i++) s += rect(0, 396 + i * 9, W, 1.3, 0, PAL.plankDk);
  const R = rng('wharf');
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) s += rect(((j * 173 + i * 61) % 800), 397 + i * 9, 1.3, 8, 0, PAL.plankDk, { opacity: 0.8 });
  for (let i = 0; i < 18; i++) s += circle(20 + R() * 760, 400 + Math.floor(R() * 6) * 9, 0.9, '#7C6650');
  s += rect(0, 444, W, 6, 0, PAL.plankEdge);

  // stacked lobster traps beside the shack, and a kid on a bicycle at the edge of frame
  s += lobsterTrap(164, 372, 38, '#7E9C78') + lobsterTrap(204, 372, 38, PAL.butterDk) + lobsterTrap(184, 348, 38, PAL.seaglassDk);
  s += kidOnBike(38, 442);

  // — the shack —
  const L = 248, Rr = 552, top = 200, floor = 398;
  s += rect(L, top, Rr - L, floor - top, 0, PAL.pistachio);
  // gable
  s += poly([[L, top + 1], [400, 98], [Rr, top + 1]], PAL.pistachio);
  const cid = 'cb' + CLIP++;
  let clap = '';
  for (let y = 104; y < floor; y += 10) clap += rect(L, y, Rr - L, 1.5, 0, PAL.pistachioDk);
  s += `<clipPath id="${cid}">${poly([[L, top + 1], [400, 98], [Rr, top + 1], [Rr, floor], [L, floor]], '#000')}</clipPath>` + g(clap, { 'clip-path': `url(#${cid})` });
  // corner boards and a sill, salmon trim
  s += rect(L, top, 10, floor - top, 0, PAL.salmon) + rect(Rr - 10, top, 10, floor - top, 0, PAL.salmon);
  s += rect(L - 4, floor - 8, Rr - L + 8, 8, 0, PAL.salmon);
  // roof rakes with cedar shingles; salmon fascia under them
  for (const sd of [-1, 1]) {
    const x0 = 400, y0 = 86, x1 = 400 + sd * 182, y1 = 212;
    const band = [[x0, y0], [x1, y1], [x1, y1 + 16], [x0, y0 + 16]];
    const rid = 'rf' + CLIP++;
    let sh = '';
    for (let i = 0; i < 26; i++) {
      const t = i / 25, x = lerp(x0, x1, t), y = lerp(y0, y1, t);
      sh += rect(x - 4, y - 2, 8, 20, 1.5, i % 2 ? PAL.cedar : PAL.cedarDk);
    }
    s += `<clipPath id="${rid}">${poly(band, '#000')}</clipPath>` + poly(band, PAL.cedar) + g(sh, { 'clip-path': `url(#${rid})` });
    s += line(x0, y0 + 17, x1, y1 + 17, PAL.salmon, 4);
  }
  // the oversized fiberglass cone bolted to the peak (strawberry, vanilla, mint)
  s += rect(397, 74, 6, 14, 1, '#8C8C88');
  s += cone(400, 66, 12.5, ['strawberry', 'vanilla', 'mint'], 'roofcone');
  // the emblem in the gable
  s += puffinEmblem(400, 160, 25);
  // navy sign with cream serif lettering
  s += rect(298, 216, 204, 44, 3, PAL.navy) + rect(302, 220, 196, 36, 2, 'none', { stroke: PAL.cream, 'stroke-width': 0.8 });
  s += el('text', { x: 400, y: 241, 'text-anchor': 'middle', 'font-family': 'PL Sign, Georgia, serif', 'font-weight': 800, 'font-size': 16, fill: PAL.cream }, 'Tenpenny Creamery');
  s += el('text', { x: 400, y: 252, 'text-anchor': 'middle', 'font-family': 'PL Sign, Georgia, serif', 'font-weight': 800, 'font-size': 6, 'letter-spacing': 0.6, fill: PAL.cream }, 'EST. 1931 · SPRUCE HEAD, MAINE');
  // painted lobster buoys, in matching pairs on both walls
  for (const sd of [-1, 1]) {
    s += buoy(400 + sd * 128, 224, [PAL.lobster, PAL.cream, PAL.navy]);
    s += buoy(400 + sd * 112, 230, [PAL.butter, PAL.seaglassDk, PAL.lobster]);
  }
  // two identical service windows under scalloped pink-and-white awnings
  for (const sd of [-1, 1]) {
    const cx = 400 + sd * 92;
    s += rect(cx - 44, 296, 88, 58, 2, PAL.salmon) + rect(cx - 39, 300, 78, 50, 1, '#5D6B63');
    s += rect(cx - 39, 300, 78, 12, 0, '#6E7C73');
    for (let i = 0; i < 3; i++) s += rect(cx - 30 + i * 22, 334, 14, 16, 2, '#EFE5D1');
    s += rect(cx - 48, 350, 96, 7, 1, PAL.salmon);
    const aw = 7, wx = cx - 49;
    for (let i = 0; i < aw; i++) {
      const c = i % 2 ? PAL.paper : PAL.salmon, x = wx + i * 14;
      s += rect(x, 272, 14, 20, 0, c) + circle(x + 7, 292, 7, c);
    }
    s += rect(wx - 2, 268, 102, 5, 2, PAL.salmon);
  }
  // centred screen door
  s += rect(368, 270, 64, 128, 2, PAL.salmon) + rect(374, 276, 52, 54, 1, '#7F8C88') + rect(374, 338, 52, 52, 1, '#7F8C88');
  for (let x = 378; x < 426; x += 4) s += line(x, 276, x, 330, '#8C9A96', 0.6) + line(x, 338, x, 390, '#8C9A96', 0.6);
  s += rect(374, 330, 52, 8, 0, PAL.salmon) + rect(412, 330, 10, 3, 1.5, PAL.silver);
  s += rect(366, 392, 68, 6, 1, PAL.salmonLt);

  // butter-yellow picnic tables, one on each side
  s += picnicTable(104, 370) + picnicTable(696, 370);
  return s;
}

function kidOnBike(x: number, floor: number) {
  // a small figure in profile, astride a red bicycle, waiting
  let s = '';
  const wr = 14;
  for (const wx of [x - 20, x + 22]) s += circle(wx, floor - wr, wr, 'none', { stroke: '#3B3835', 'stroke-width': 2.4 }) + circle(wx, floor - wr, 2, '#3B3835');
  s += path(`M ${x - 20} ${floor - wr} L ${x - 2} ${floor - wr} L ${x + 14} ${floor - 36} L ${x - 8} ${floor - 36} Z M ${x + 14} ${floor - 36} L ${x + 22} ${floor - wr} M ${x - 8} ${floor - 36} L ${x - 10} ${floor - 42}`, 'none', { stroke: PAL.lobster, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  s += line(x + 14, floor - 36, x + 12, floor - 46, '#3B3835', 2) + line(x + 8, floor - 47, x + 18, floor - 45, '#3B3835', 2.4);
  s += rect(x - 16, floor - 44, 12, 3, 1.5, '#3B3835');
  // kid
  s += limb([[x - 9, floor - 44], [x - 2, floor - 30], [x - 6, floor - 8]], '#C9B48A', 6) + limb([[x - 6, floor - 8], [x - 1, floor - 6]], '#6B4A33', 5);
  s += limb([[x - 9, floor - 44], [x - 6, floor - 66]], PAL.seaglassDk, 13);
  s += limb([[x - 6, floor - 62], [x + 4, floor - 54], [x + 12, floor - 47]], '#E3B48E', 4.6);
  s += ellipse(x - 4, floor - 76, 8, 9.5, '#E3B48E') + circle(x + 0.5, floor - 77, 1.1, INK);
  s += path(`M ${x - 13} ${floor - 77} Q ${x - 6} ${floor - 91} ${x + 5} ${floor - 82} L ${x + 12} ${floor - 81} L ${x + 4} ${floor - 79} Z`, PAL.lobster);
  return s;
}

/** The black felt menu board, with white pressed-on letters in two columns. */
function menuBoard(names: string[]) {
  const x = 290, y = 62, w = 220, h = 112;
  let s = rect(x - 7, y - 7, w + 14, h + 14, 3, PAL.honeyDk) + rect(x - 4, y - 4, w + 8, h + 8, 2, PAL.honey);
  s += rect(x, y, w, h, 0, PAL.felt);
  for (let yy = y + 4; yy < y + h; yy += 4.6) s += rect(x, yy, w, 0.8, 0, PAL.feltGroove);
  const font = { 'font-family': 'PL Board, Arial Narrow, sans-serif', 'font-weight': 600, fill: '#F2EEE6' };
  // left column: the flavour names when the lesson knows them, colour swatches when it doesn't.
  // Never both: a swatch beside a name would be a crib sheet for the listening drills.
  const rows = Math.max(names.length, 9);
  const rh = (h - 16) / rows;
  for (let i = 0; i < rows; i++) {
    const ry = y + 12 + i * rh;
    if (names.length) {
      if (names[i]) s += el('text', { x: x + 14, y: ry + rh / 2 + 1.5, 'font-size': 8, 'letter-spacing': 0.5, ...font }, esc(names[i].toUpperCase()));
    } else s += circle(x + 14, ry + rh / 2 - 1.5, 3.2, FLAVORS[TUB_ORDER[i % TUB_ORDER.length]].base) + rect(x + 22, ry + rh / 2 - 2.5, 30 + ((i * 37) % 40), 2.2, 1.1, '#F2EEE6', { opacity: 0.85 });
  }
  // right column: prices, pictured (cones 15¢, double 25¢, frappes 30¢)
  const px = x + 150;
  s += line(px - 12, y + 12, px - 12, y + h - 12, '#3A383E', 1);
  const price = (yy: number, label: string) => el('text', { x: px + 52, y: yy, 'text-anchor': 'end', 'font-size': 11, 'letter-spacing': 0.6, ...font }, label);
  s += cone(px + 6, y + 30, 4.4, ['vanilla'], 'mb1') + price(y + 34, '15¢');
  s += cone(px + 6, y + 64, 4.4, ['strawberry', 'mint'], 'mb2') + price(y + 68, '25¢');
  s += path(`M ${px} ${y + 86} L ${px + 12} ${y + 86} L ${px + 9} ${y + 104} L ${px + 3} ${y + 104} Z`, '#EDE6DA') + rect(px + 4.6, y + 79, 1.4, 9, 0.7, PAL.lobster) + ellipse(px + 6, y + 86, 6, 2.2, '#F3E3D3');
  s += price(y + 100, '30¢');
  return s;
}

function jarShelf(x0: number, y: number, colors: string[]) {
  let s = rect(x0 - 6, y, 132, 5, 1, PAL.honey) + rect(x0 - 6, y + 5, 132, 2, 0, PAL.honeyDk);
  colors.forEach((c, i) => {
    const cx = x0 + 8 + i * 24;
    s += rect(cx - 8, y - 26, 16, 26, 3, '#E9F1EE', { opacity: 0.85 });
    s += rect(cx - 7, y - 17, 14, 16, 2, c);
    const R = rng('jar' + c + y);
    for (let j = 0; j < 7; j++) s += rect(cx - 6 + R() * 11, y - 16 + R() * 13, 2.6, 1, 0.5, shade(c, R() > 0.5 ? 10 : -10));
    s += rect(cx - 6, y - 30, 12, 5, 1.5, PAL.silver);
  });
  return s;
}

function frame(x: number, y: number, w: number, h: number, inner: string) {
  return rect(x - 6, y - 6, w + 12, h + 12, 1, PAL.honeyDk) + rect(x - 3, y - 3, w + 6, h + 6, 0, PAL.cream) + rect(x, y, w, h, 0, '#E6DFCD') + inner;
}

function counterBack(menu: string[]) {
  let s = rect(0, 0, W, H, 0, PAL.mint);
  for (let x = 4; x < W; x += 9) s += rect(x, 0, 1.4, 415, 0, PAL.mintDk);
  s += rect(0, 0, W, 6, 0, '#A9CCB5');
  // round school clock, centred above the menu
  s += circle(400, 36, 18, PAL.navy) + circle(400, 36, 15, '#FBF8F0');
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; s += line(400 + Math.sin(a) * 12, 36 - Math.cos(a) * 12, 400 + Math.sin(a) * 13.6, 36 - Math.cos(a) * 13.6, INK, 1); }
  s += line(400, 36, 400, 26, INK, 1.6) + line(400, 36, 407, 39, INK, 1.4) + circle(400, 36, 1.4, PAL.lobster);
  // one ceiling fan, turning slowly (CSS flips the blades)
  s += line(400, 0, 400, 5, '#8C8C88', 2) + ellipse(400, 7, 7, 3, '#8C8C88');
  s += g(ellipse(400, 8, 64, 2.2, '#9C7A55'), { class: 'ry-fan' }) + g(ellipse(400, 8, 64, 2.2, '#8E6E4C'), { class: 'ry-fan ry-fan-b' });
  s += menuBoard(menu);
  // matching shelves of sprinkle jars, sorted by colour like a specimen collection
  const spr = ['#E9978A', '#F1D886', '#B7CE9B', '#A3CBC4', '#9AA6D6'];
  const spr2 = ['#F7F3EA', '#E7B6C7', '#C8473A', '#7A5638', '#2E2A26'];
  s += jarShelf(152, 116, spr) + jarShelf(152, 170, spr2) + jarShelf(536, 116, spr) + jarShelf(536, 170, spr2);
  // prize lobster on one side, prize cow on the other
  s += frame(42, 74, 70, 88, path('M 77 96 q -12 6 -10 20 q 2 14 10 22 q 8 -8 10 -22 q 2 -14 -10 -20 Z', PAL.lobster) +
    path('M 70 98 q -14 -6 -12 -18 M 84 98 q 14 -6 12 -18', 'none', { stroke: PAL.lobster, 'stroke-width': 3, 'stroke-linecap': 'round' }) + rect(56, 146, 42, 3, 1.5, '#B9AE98'));
  s += frame(688, 74, 70, 88, rect(688, 132, 70, 30, 0, '#B8C9A0') + ellipse(722, 120, 22, 12, PAL.paper) + ellipse(714, 118, 7, 5, INK) + ellipse(732, 123, 5, 4, INK) +
    ellipse(742, 112, 7, 6, PAL.paper) + line(708, 130, 708, 142, '#E8E3D8', 3) + line(736, 130, 736, 142, '#E8E3D8', 3) + rect(702, 146, 42, 3, 1.5, '#B9AE98'));
  // honey pine floor
  s += rect(0, 412, W, 38, 0, PAL.honey);
  for (let i = 0; i < 4; i++) s += rect(0, 412 + i * 10, W, 1.2, 0, PAL.honeyDk);
  for (let i = 0; i < 9; i++) s += rect((i * 97 + (i % 2) * 40) % 800, 413 + (i % 4) * 10, 1.2, 9, 0, PAL.honeyDk);
  return s;
}

function counterFront(pickable: boolean) {
  // a long glass-front dipping cabinet: twelve tubs in a tidy row
  const x0 = 128, x1 = 672;
  let s = rect(x0, 286, x1 - x0, 92, 3, '#DCE8E6');
  s += rect(x0, 286, x1 - x0, 6, 2, PAL.silver);
  TUB_ORDER.forEach((f, i) => { s += tub(TUB_X0 + i * TUB_DX, TUB_Y, f, pickable); });
  s += el('path', { d: `M ${x0 + 40} 292 L ${x0 + 70} 292 L ${x0 + 40} 372 L ${x0 + 10} 372 Z M ${x1 - 140} 292 L ${x1 - 120} 292 L ${x1 - 150} 372 L ${x1 - 170} 372 Z`, fill: '#FFFFFF', opacity: 0.22, 'pointer-events': 'none' });
  s += rect(x0, 368, x1 - x0, 8, 0, PAL.silver);
  s += rect(x0, 376, x1 - x0, 40, 0, PAL.salmon) + rect(x0, 376, x1 - x0, 3, 0, '#D8857A');
  for (let i = 0; i < 8; i++) s += rect(x0 + 14 + i * 66.5, 384, 50, 24, 3, PAL.salmonLt);
  s += rect(x0 - 6, 282, 12, 134, 2, PAL.pistachio) + rect(x1 - 6, 282, 12, 134, 2, PAL.pistachio);
  return s;
}

function cardBack(withFlavor: boolean) {
  if (!withFlavor) {
    // a title card: salmon, with a cream double rule
    let s = rect(0, 0, W, H, 0, PAL.salmon);
    s += rect(22, 22, W - 44, H - 44, 2, 'none', { stroke: PAL.cream, 'stroke-width': 2.2 }) + rect(30, 30, W - 60, H - 60, 1, 'none', { stroke: PAL.cream, 'stroke-width': 0.9 });
    return s;
  }
  // a specimen plate: the flavour centred, its ingredient mirrored on each side
  let s = rect(0, 0, W, H, 0, PAL.cream);
  s += path(`M 300 400 L 300 150 A 100 100 0 0 1 500 150 L 500 400 Z`, PAL.pistachio);
  s += path(`M 312 400 L 312 150 A 88 88 0 0 1 488 150 L 488 400`, 'none', { stroke: PAL.paper, 'stroke-width': 1.2 });
  for (const x of [168, 632]) s += ellipse(x, 290, 74, 12, PAL.butterDk, { opacity: 0.5 }) + circle(x, 216, 78, PAL.butter, { opacity: 0.55 });
  s += rect(0, 400, W, 50, 0, PAL.navy);
  return s;
}

/* ------------------------------------------------------------------ scene */

export interface SceneSpec {
  set: SetName;
  actors?: ActorState[];
  /** card set: the flavour on show */
  flavor?: string;
  /** counter set: make the tubs clickable */
  pickable?: boolean;
}

export interface RenderedScene {
  svg: string;
  anchors: Record<string, { x: number; y: number; headHalf: number }>;
  /** card set: where the name tag goes */
  tag?: { x: number; y: number };
}

export const FLOOR: Record<SetName, number> = { street: 440, counter: 438, card: 430 };
export const SIZE: Record<SetName, number> = { street: 1.22, counter: 1.22, card: 1.1 };
const KEEPER_FLOOR = 404, KEEPER_SIZE = 1.2;

/** Compose a full 800×450 scene. `title` becomes the SVG's accessible name; `menu` lists flavour names for the menu board. */
export function renderScene(spec: SceneSpec, opts: { title?: string; animate?: boolean; menu?: string[] } = {}): RenderedScene {
  const anchors: RenderedScene['anchors'] = {};
  const draw = (a: ActorState, floor: number, size: number) => {
    const d = drawActor(a, floor, size, { animate: opts.animate });
    anchors[a.who] = { ...d.anchor, headHalf: d.headHalf };
    return d.svg;
  };
  let body = '';
  let tag: RenderedScene['tag'];
  const actors = spec.actors ?? [];
  if (spec.set === 'street') {
    body = streetBack() + actors.map((a) => draw(a, FLOOR.street, SIZE.street)).join('');
  } else if (spec.set === 'counter') {
    const keeper = actors.filter((a) => CAST[a.who]?.keeper);
    const front = actors.filter((a) => !CAST[a.who]?.keeper);
    // the shopkeeper stands behind the cabinet: only his top half shows
    body = counterBack(opts.menu ?? []) + keeper.map((a) => draw(a, KEEPER_FLOOR, KEEPER_SIZE)).join('') + counterFront(!!spec.pickable) +
      front.map((a) => draw(a, FLOOR.counter, SIZE.counter)).join('');
  } else {
    body = cardBack(!!spec.flavor);
    if (spec.flavor) {
      body += cone(400, 236, 54, [spec.flavor], 'cardcone');
      body += ingredient(spec.flavor, 168, 214, 1.25) + ingredient(spec.flavor, 632, 214, 1.25, true);
      tag = { x: 400, y: 404 };
    }
    body += actors.map((a) => draw(a, FLOOR.card, SIZE.card)).join('');
  }
  const title = opts.title ? `<title>${esc(opts.title)}</title>` : '';
  const svg = `<svg class="ry-scene-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" preserveAspectRatio="xMidYMid meet">${title}${body}</svg>`;
  return { svg, anchors, tag };
}

/**
 * The stage's treat painter (stage/treat-art.ts): the same pictures in pencil and
 * watercolour, as an <img>. Set once the stage has loaded, so this file stays free of
 * the canvas code (it is also read at build time); until then icons are plain SVG.
 */
let paintTreat: ((t: Treat, size: number) => string) | null = null;
export const setTreatPainter = (f: typeof paintTreat) => { paintTreat = f; };

/** A lone cone (for thought bubbles and roots cards). */
export function coneIcon(flavors: string[], size = 64) {
  if (paintTreat) return paintTreat({ vessel: 'cone', flavors, sprinkles: false }, size);
  const uid = 'ci' + CLIP++;
  return `<svg viewBox="0 0 64 80" width="${size}" height="${f1(size * 1.25)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${cone(32, 50, 15, flavors, uid)}</svg>`;
}

/** Any treat (stage/treat.ts) as a small picture: for thought bubbles and buttons. */
export function treatIcon(t: Treat, size = 64) {
  if (paintTreat) return paintTreat(t, size);
  const n = Math.min(3, t.flavors.length), r = n > 2 ? 10.5 : n > 1 ? 12.5 : 15, x = 32, cup = t.vessel === 'cup';
  const y = 78 - r * (cup ? 0.95 : 1.3), top = y - r * (cup ? 0.62 : 0.55);
  let s = '';
  const at = (i: number) => top - r * (cup ? 0.42 : 0.6) - i * r * 1.12;
  if (cup) {
    t.flavors.slice(0, 3).forEach((f, i) => { s += scoop(x, at(i), r, f, f + i); });
    const w = (k: number) => f1(k * r);
    s += `<path d="M ${f1(x - 1.1 * r)} ${f1(top)} h ${w(2.2)} l ${w(-0.34)} ${w(1.4)} h ${w(-1.52)} Z" fill="#FBF7EE" stroke="#4A4540" stroke-width="1.4"/>`;
    s += `<path d="M ${f1(x - 1.0 * r)} ${f1(top + 0.4 * r)} h ${w(2)} l ${w(-0.12)} ${w(0.5)} h ${w(-1.76)} Z" fill="${PAL.salmon}"/>`;
  } else s += cone(x, y, r, t.flavors);
  if (t.sprinkles && n) for (const [u, v, deg, k] of SPRINKLES) { // on the top scoop only
    const px = f1(x + u * r), py = f1(at(n - 1) + v * r);
    s += `<rect x="${f1(x + (u - 0.17) * r)}" y="${f1(at(n - 1) + (v - 0.07) * r)}" width="${f1(0.34 * r)}" height="${f1(0.15 * r)}" rx="${f1(0.07 * r)}" fill="${SPRINKLE_COLOURS[k]}" transform="rotate(${deg} ${px} ${py})"/>`;
  }
  // short ones are cropped to what's there, so they don't sit small at the bottom
  const y0 = Math.max(0, Math.min(at(n - 1) - r * 1.25, n ? 30 : 36)), side = 80 - y0, x0 = n > 1 ? 0 : 32 - side * 0.4, w = n > 1 ? 64 : side * 0.8;
  return `<svg viewBox="${f1(x0)} ${f1(y0)} ${f1(w)} ${f1(side)}" width="${size}" height="${f1(size * 1.25)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${s}</svg>`;
}
