// Scene art for the picture lessons (Chapter 1: the ice cream shop).
//
// Pure string-building SVG generators, with no DOM. The same module renders cover
// thumbnails at build time and live scenes in the browser. The character
// builder is a port of buildCharacter() from scratch-explore-characters/
// renderers/character-stream.html (the chubby-vector-characters house style):
// flat fills, big oval heads, capsule limbs, matte catchlights, derived
// blush/brow colours. Additions here: fixed cast specs (not random), arm
// poses, moods, gaze, held props, a keeper's hat + apron.
//
// Keep TypeScript syntax erasable (no enums/namespaces) so
// `node --experimental-strip-types` can import this file for previews.

export const W = 800;
export const H = 450;

/* ------------------------------------------------------------------ utils */

const f1 = (n: number) => (Math.round(n * 100) / 100).toString();
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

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
const g = (inner: string, a: Record<string, any> = {}) => `<g${attrs(a)}>${inner}</g>`;
const INK = '#2E2A26';
const stroke = (w = 2.5) => ({ fill: 'none', stroke: INK, 'stroke-width': w, 'stroke-linecap': 'round' });

function hexToHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, gg = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l * 100];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = mx === r ? (gg - b) / d + (gg < b ? 6 : 0) : mx === gg ? (b - r) / d + 2 : (r - gg) / d + 4;
  return [h * 60, s * 100, l * 100];
}
const hsl = (h: number, s: number, l: number) => `hsl(${f1(h % 360)} ${f1(s)}% ${f1(l)}%)`;
function shade(hex: string, dl: number) {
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

/* --------------------------------------------------------------- flavours */

type Specks = 'beans' | 'none' | 'flakes' | 'chips' | 'seeds' | 'bits' | 'crumbs' | 'swirl';
interface Flavor { base: string; dark: string; speck: string; specks: Specks; label: string }

/** Keyed by the flavour ids lesson files use (`kind: flavor` words). */
export const FLAVORS: Record<string, Flavor> = {
  vanilla:    { base: '#FBEFC9', dark: '#EEDDA8', speck: '#5A4636', specks: 'beans',  label: 'vanilla' },
  chocolate:  { base: '#8E5B3D', dark: '#734630', speck: '#5C3622', specks: 'none',   label: 'chocolate' },
  coconut:    { base: '#FAF7F0', dark: '#E6E0D2', speck: '#D8CDB6', specks: 'flakes', label: 'coconut' },
  mint:       { base: '#A6E3CB', dark: '#86CFB3', speck: '#4A3428', specks: 'chips',  label: 'mint' },
  strawberry: { base: '#F7AABA', dark: '#EC90A4', speck: '#D9455E', specks: 'seeds',  label: 'strawberry' },
  pistachio:  { base: '#CAD98F', dark: '#AFC373', speck: '#7E9A4A', specks: 'bits',   label: 'pistachio' },
  oreo:       { base: '#ECE9E4', dark: '#D3CFC8', speck: '#2E2A26', specks: 'crumbs', label: 'cookies & cream' },
  mango:      { base: '#FBC15E', dark: '#F2A53E', speck: '#F7D78E', specks: 'swirl',  label: 'mango' },
  hazelnut:   { base: '#C9A27E', dark: '#AE8762', speck: '#7A5638', specks: 'bits',   label: 'hazelnut' },
};

function specksFor(f: Flavor, cx: number, cy: number, r: number, seed: string) {
  const R = rng(seed);
  let s = '';
  const spot = () => {
    // random point in the upper ~80% of the disc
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
    waffle += el('line', { x1: ox - r, y1: top - r * 0.2, x2: ox + r, y2: tip + r * 0.2, stroke: '#C98B4E', 'stroke-width': r * 0.07 });
    waffle += el('line', { x1: ox + r, y1: top - r * 0.2, x2: ox - r, y2: tip + r * 0.2, stroke: '#C98B4E', 'stroke-width': r * 0.07 });
  }
  let s = `<clipPath id="${uid}">${path(tri, '#000')}</clipPath>`;
  s += path(tri, '#E8B06E');
  s += g(waffle, { 'clip-path': `url(#${uid})` });
  flavors.slice(0, 3).forEach((fl, i) => { s += scoop(x, top - r * 0.6 - i * r * 1.12, r, fl, fl + i); });
  return s;
}

/** A tub in the display case. (x, y) = centre of the tub's top rim. */
export function tub(x: number, y: number, flavor: string, interactive = true) {
  const f = FLAVORS[flavor] ?? FLAVORS.vanilla;
  let s = '';
  s += rect(x - 21, y, 42, 27, 5, '#C9D3DE');
  s += rect(x - 21, y + 5, 42, 5, 0, '#B6C3D1');
  for (let i = 0; i < 4; i++) s += circle(x - 14 + i * 9.3, y + 1, 6.2, f.dark);
  s += ellipse(x, y - 4, 19, 9, f.base);
  s += ellipse(x - 7, y - 8, 6, 2.6, shade(f.base, 7));
  s += specksFor(f, x, y - 4, 13, 'tub' + flavor).replace(/<path[^>]*>/g, '');
  const hit = rect(x - 24, y - 16, 48, 46, 8, 'transparent', { class: 'ry-tub-hit' });
  return interactive
    ? g(hit + s, { class: 'ry-tub', 'data-flavor': flavor, role: 'button', tabindex: '-1', 'aria-label': f.label })
    : g(s);
}

/* ------------------------------------------------------------ ingredients */

const leaf = (x: number, y: number, k: number, rot: number, fill = '#6FBF73') =>
  g(path('M0,0 Q 13,-15 0,-32 Q -13,-15 0,0 Z', fill) +
    el('line', { x1: 0, y1: -3, x2: 0, y2: -27, stroke: shade(fill, -14), 'stroke-width': 2, 'stroke-linecap': 'round' }),
    { transform: `translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${k})` });

/** The "what's in it" picture beside a flavour, centred on (x, y), ~90px tall at k=1. */
export function ingredient(flavor: string, x: number, y: number, k = 1) {
  let s = '';
  switch (flavor) {
    case 'vanilla': // pod + orchid
      s += rect(-46, -6, 92, 11, 5.5, '#5A4636', { transform: 'rotate(-28)' });
      for (let i = 0; i < 5; i++) s += ellipse(18, -34, 9, 17, '#FDF4D8', { transform: `rotate(${i * 72} 18 -18)` });
      s += circle(18, -18, 6, '#F6C453');
      break;
    case 'chocolate':
      s += rect(-40, -30, 80, 60, 9, '#6E4429');
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) s += rect(-34 + c * 24, -24 + r * 26, 20, 22, 4, '#8E5B3D');
      break;
    case 'coconut':
      s += circle(-14, 4, 30, '#8A6349');
      s += circle(-22, -6, 4, '#6B4A33') + circle(-10, -8, 4, '#6B4A33') + circle(-16, 4, 4, '#6B4A33');
      s += ellipse(26, 18, 30, 18, '#8A6349');
      s += ellipse(26, 14, 24, 12, '#FAF7F0');
      break;
    case 'mint':
      s += leaf(-8, 32, 1.5, -25) + leaf(10, 32, 1.35, 30, '#5FB26A') + leaf(0, 34, 1.1, 0, '#7CC97F');
      break;
    case 'strawberry':
      s += path('M0,-22 Q26,-26 24,2 Q20,26 0,36 Q-20,26 -24,2 Q-26,-26 0,-22 Z', '#E8505B');
      { const R = rng('sb'); for (let i = 0; i < 9; i++) s += ellipse(-15 + R() * 30, -12 + R() * 36, 1.8, 2.8, '#F6E08A'); }
      for (let i = 0; i < 5; i++) s += ellipse(0, -30, 5, 12, '#6FBF73', { transform: `rotate(${i * 72 - 144} 0 -22)` });
      break;
    case 'pistachio':
      for (const [dx, dy, r] of [[-20, 8, -20], [20, 0, 25], [0, -26, 5]] as const) {
        s += g(ellipse(0, 0, 17, 24, '#E6D6B0') + ellipse(0, -2, 9, 17, '#9BBE5A') + ellipse(-3, -8, 3, 6, '#B7D47A'),
          { transform: `translate(${dx} ${dy}) rotate(${r})` });
      }
      break;
    case 'oreo': // a plain sandwich cookie (no logo), side + face
      s += rect(-44, 4, 56, 12, 6, '#3B3835') + rect(-42, 14, 52, 8, 4, '#F5F1EA') + rect(-44, 21, 56, 12, 6, '#3B3835');
      s += circle(26, -10, 26, '#3B3835') + circle(26, -10, 19, '#4A4543');
      for (let i = 0; i < 8; i++) s += circle(26 + Math.cos(i * 0.785) * 12, -10 + Math.sin(i * 0.785) * 12, 2.4, '#3B3835');
      break;
    case 'mango':
      s += path('M-30,10 Q-36,-30 2,-34 Q38,-34 34,4 Q30,34 -2,34 Q-26,34 -30,10 Z', '#F6A54C');
      s += ellipse(14, -14, 14, 10, '#E8836F', { opacity: 0.55 });
      s += rect(-2, -44, 5, 12, 2.5, '#8A6349') + leaf(4, -38, 0.75, 62);
      break;
    case 'hazelnut':
      for (const [dx, dy, rr] of [[-18, 8, 1], [20, 4, 0.9]] as const) {
        s += g(path('M0,-26 Q22,-22 22,4 Q20,28 0,28 Q-20,28 -22,4 Q-22,-22 0,-26 Z', '#A8723F') +
          path('M-20,-6 Q0,-34 20,-6 Q0,-12 -20,-6 Z', '#D6B37C') + ellipse(-8, 10, 3, 9, '#8F5E33'),
          { transform: `translate(${dx} ${dy}) scale(${rr})` });
      }
      break;
  }
  return g(s, { transform: `translate(${f1(x)} ${f1(y)}) scale(${k})` });
}

/* ------------------------------------------------------------- characters */

export type Pose = 'rest' | 'wave' | 'up' | 'offer' | 'hold' | 'after-you' | 'point';
export type Mood = 'happy' | 'joy' | 'sad' | 'puzzled' | 'think' | 'calm';
export type Look = 'left' | 'right' | 'up' | 'down' | 'center' | 'up-left' | 'up-right';
export const POSES: Pose[] = ['rest', 'wave', 'up', 'offer', 'hold', 'after-you', 'point'];
export const MOODS: Mood[] = ['happy', 'joy', 'sad', 'puzzled', 'think', 'calm'];
export const LOOKS: Look[] = ['left', 'right', 'up', 'down', 'center', 'up-left', 'up-right'];

interface CharSpec {
  name: string; // learner-facing only in alt text
  skin: string; shirt: string;
  ears: 'cat' | 'round' | 'bunny' | 'floppy' | 'none';
  headR: number; bodyW: number; torsoH: number; legLen: number; armLen: number; faceAspect: number;
  eyeSpace: number; eyeShape: number; eyeTilt: number; eyeScale: number; pupil: number;
  noseShape: number; noseSize: number; mouthDrop: number; mouthW: number; smile: number; blush: number;
  keeper?: boolean;
  sway: [number, number]; // amplitude deg, period s
}

/** The Chapter 1 cast. Original designs in the house style. */
export const CAST: Record<string, CharSpec> = {
  bear: { name: 'the shopkeeper', skin: '#C89B6B', shirt: '#F2A6A0', ears: 'round', headR: 30, bodyW: 22, torsoH: 38, legLen: 18, armLen: 27,
    faceAspect: 1.2, eyeSpace: 0.55, eyeShape: 0.15, eyeTilt: 0, eyeScale: 1.1, pupil: 0.15, noseShape: 0, noseSize: 1.25,
    mouthDrop: 0.44, mouthW: 0.5, smile: 0.7, blush: 0.1, keeper: true, sway: [1.6, 4.4] },
  bun: { name: 'a bunny', skin: '#5EC1B4', shirt: '#F6C453', ears: 'bunny', headR: 27, bodyW: 17, torsoH: 32, legLen: 22, armLen: 23,
    faceAspect: 1.12, eyeSpace: 0.56, eyeShape: 0, eyeTilt: 0, eyeScale: 1.25, pupil: 0.16, noseShape: 0, noseSize: 0.9,
    mouthDrop: 0.4, mouthW: 0.45, smile: 0.8, blush: 0.11, sway: [2.6, 2.8] },
  kit: { name: 'a cat', skin: '#F6A54C', shirt: '#8FB4DE', ears: 'cat', headR: 28, bodyW: 19, torsoH: 34, legLen: 20, armLen: 24,
    faceAspect: 1.25, eyeSpace: 0.58, eyeShape: 0.55, eyeTilt: 8, eyeScale: 1.1, pupil: 0.15, noseShape: 1, noseSize: 1,
    mouthDrop: 0.38, mouthW: 0.42, smile: 0.6, blush: 0.09, sway: [2.1, 3.4] },
  pup: { name: 'a dog', skin: '#B9B4C7', shirt: '#6FBF73', ears: 'floppy', headR: 29, bodyW: 21, torsoH: 33, legLen: 17, armLen: 24,
    faceAspect: 1.3, eyeSpace: 0.6, eyeShape: 0.1, eyeTilt: 0, eyeScale: 1.15, pupil: 0.17, noseShape: 0, noseSize: 1.4,
    mouthDrop: 0.45, mouthW: 0.55, smile: 0.75, blush: 0.08, sway: [1.9, 3.9] },
};

export interface ActorState {
  who: string; at: number;
  pose?: Pose; mood?: Mood; look?: Look;
  holds?: string; // "cone:vanilla" or "cone:vanilla+mint+mango"
  you?: boolean; // the learner's own character (gold floor halo)
}

export interface DrawnActor {
  svg: string;
  /** scene coords of the bubble anchor (just above the head/ears) */
  anchor: { x: number; y: number };
  /** half-width of the head in scene units (for side placement) */
  headHalf: number;
}

let UID = 0;

/** Draw one actor standing on `floor` at scale `size`. */
export function drawActor(a: ActorState, floor: number, size: number, opts: { animate?: boolean } = {}): DrawnActor {
  const p = CAST[a.who];
  if (!p) throw new Error(`[scene-art] unknown cast member "${a.who}"`);
  const pose = a.pose ?? 'rest', mood = a.mood ?? 'happy';
  const look = a.look ?? 'center';
  const id = 'a' + UID++;
  const animate = opts.animate !== false;

  const [hh, ss, ll] = hexToHsl(p.skin);
  const skin = p.skin;
  const foot = hsl(hh, ss, ll * 0.82);
  const blushC = hsl(hh + 180, clamp(ss, 45, 60), 78);
  const browC = hsl(hh, Math.min(100, ss * 1.05), ll * 0.4);
  const markC = hsl(hh, Math.min(100, ss * 1.1), ll * 0.62);

  const hR = p.headR, bW = p.bodyW, tH = p.torsoH;
  const hRx = hR * p.faceAspect, U = hR / 80;
  const headCy = -tH - hR * 0.6;
  const shoulderY = -tH * 0.62, shoulderX = bW * 0.92;
  const hipX = bW * 0.5;
  const legW = clamp(bW * 0.5, 7, 12), armW = clamp(bW * 0.42, 6, 10);
  const footBottom = p.legLen + 4;

  // which side the active arm is on: toward where they're looking
  const side = look === 'left' || look === 'up-left' ? -1 : 1;
  const ang: Record<number, number> = { [-1]: 14, [1]: 14 };
  if (pose === 'wave') ang[side] = 128;
  if (pose === 'up') { ang[-1] = 122; ang[1] = 122; }
  if (pose === 'offer') ang[side] = 80;
  if (pose === 'hold') ang[side] = 38;
  if (pose === 'after-you') ang[side] = 62;
  if (pose === 'point') ang[side] = 132;
  // a held cone goes in the free hand when the active arm is busy gesturing
  const busy = pose === 'wave' || pose === 'after-you' || pose === 'point';
  const propSide = busy ? -side : side;
  if (a.holds && pose !== 'offer' && pose !== 'up') ang[propSide] = Math.max(ang[propSide], 38);

  const hand = (s: number) => {
    const rot = (-s * ang[s] * Math.PI) / 180;
    return { x: s * shoulderX - Math.sin(rot) * p.armLen, y: shoulderY + Math.cos(rot) * p.armLen };
  };

  let legs = '';
  for (const s of [-1, 1]) {
    legs += rect(s * hipX - legW / 2, 0, legW, p.legLen, legW / 2, skin);
    legs += ellipse(s * hipX, p.legLen, legW * 0.8, 4, foot);
  }

  let arms = '';
  for (const s of [-1, 1]) {
    const rot = -s * ang[s];
    const sx = s * shoulderX;
    let a1 = rect(sx - armW / 2, shoulderY, armW, p.armLen, armW / 2, skin) + ellipse(sx, shoulderY + p.armLen, armW * 0.7, armW * 0.6, foot);
    const wiggle = animate && pose === 'wave' && s === side
      ? `<animateTransform attributeName="transform" type="rotate" values="${rot} ${f1(sx)} ${f1(shoulderY)};${rot + s * 16} ${f1(sx)} ${f1(shoulderY)};${rot} ${f1(sx)} ${f1(shoulderY)}" dur="0.7s" repeatCount="indefinite"/>`
      : '';
    arms += g(a1 + wiggle, { transform: `rotate(${rot} ${f1(sx)} ${f1(shoulderY)})` });
  }

  let shirt = rect(-bW, -tH, 2 * bW, tH + 8, bW * 0.72, p.shirt);
  if (p.keeper) {
    // apron: cream bib + skirt, with a pocket
    shirt += rect(-bW * 0.72, -tH * 0.6, bW * 1.44, tH * 0.6 + 10, bW * 0.3, '#FDF9F1');
    shirt += rect(-bW * 0.3, -tH * 0.32, bW * 0.6, tH * 0.2, 3, '#F3E3C7');
  }

  let ears = '';
  if (p.ears === 'round') for (const s of [-1, 1]) {
    ears += circle(s * hRx * 0.7, headCy - hR * 0.66, hR * 0.375, skin);
    ears += circle(s * hRx * 0.7, headCy - hR * 0.64, hR * 0.19, blushC);
  }
  if (p.ears === 'cat') for (const s of [-1, 1]) {
    ears += path(`M ${f1(s * hRx * 0.3)} ${f1(headCy - hR * 0.55)} L ${f1(s * hRx * 0.98)} ${f1(headCy - hR * 0.42)} L ${f1(s * hRx * 0.86)} ${f1(headCy - hR * 1.5)} Z`, skin);
    ears += path(`M ${f1(s * hRx * 0.5)} ${f1(headCy - hR * 0.62)} L ${f1(s * hRx * 0.86)} ${f1(headCy - hR * 0.55)} L ${f1(s * hRx * 0.82)} ${f1(headCy - hR * 1.18)} Z`, blushC);
  }
  if (p.ears === 'bunny') for (const s of [-1, 1]) {
    const ex = s * hRx * 0.42, ey = headCy - hR * 1.0;
    ears += ellipse(ex, ey, hR * 0.2, hR * 0.62, skin, { transform: `rotate(${s * 7} ${f1(ex)} ${f1(ey)})` });
    ears += ellipse(ex, ey, hR * 0.1, hR * 0.44, blushC, { transform: `rotate(${s * 7} ${f1(ex)} ${f1(ey)})` });
  }
  let earsFront = '';
  if (p.ears === 'floppy') for (const s of [-1, 1]) {
    const ex = s * hRx * 0.9, ey = headCy + hR * 0.12;
    earsFront += ellipse(ex, ey, hR * 0.22, hR * 0.5, markC, { transform: `rotate(${s * 32} ${f1(ex)} ${f1(ey)})` });
  }

  // — face —
  let face = ellipse(0, headCy, hRx, hR, skin);
  const eyeX = p.eyeSpace * hR, eyeY = headCy - 0.175 * hR;
  const eyeShape = p.eyeShape;
  const w = lerp(16, 22, eyeShape) * U, h = lerp(21.3, 10, eyeShape) * U, sI = lerp(0, 12, eyeShape) * U;
  const lens = `M ${f1(-w)} 0 C ${f1(-w + sI)} ${f1(-h)}, ${f1(w - sI)} ${f1(-h)}, ${f1(w)} 0 C ${f1(w - sI)} ${f1(h)}, ${f1(-w + sI)} ${f1(h)}, ${f1(-w)} 0 Z`;
  const pr = p.pupil * hR / p.eyeScale;
  const gaze = {
    left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], center: [0, 0], 'up-left': [-0.75, -0.75], 'up-right': [0.75, -0.75],
  }[mood === 'sad' && look === 'center' ? 'down' : mood === 'think' && look === 'center' ? 'up-left' : look]!;
  const travel = Math.max(0, w - 0.75 * pr);
  const [gx, gy] = [gaze[0] * travel, gaze[1] * Math.max(0, h * 0.75 - pr * 0.9)];

  const arcEyes = mood === 'joy';
  let eyes = '';
  for (const s of [-1, 1]) {
    let inner = '';
    if (arcEyes) {
      const aw = lerp(10, 14, eyeShape) * U, ah = lerp(11, 6.5, eyeShape) * U, y0 = 2 * U;
      inner += path(`M ${f1(-aw)} ${f1(y0)} Q 0 ${f1(-(ah + y0) * 1.6)} ${f1(aw)} ${f1(y0)}`, 'none', stroke(2.5 / p.eyeScale));
    } else {
      const cid = `${id}e${s}`;
      inner += path(lens, '#FBF3E4');
      inner += `<clipPath id="${cid}">${path(lens, '#000')}</clipPath>`;
      inner += g(circle(gx, gy, pr, INK) + circle(gx - 0.38 * pr, gy - 0.38 * pr, 0.26 * pr, '#5A554F'), { 'clip-path': `url(#${cid})` });
    }
    eyes += g(g(inner, { transform: `rotate(${-s * p.eyeTilt}) scale(${p.eyeScale})` }), { transform: `translate(${f1(s * eyeX)} ${f1(eyeY)})` });
  }
  face += arcEyes || !animate ? eyes : g(eyes, { class: 'ry-blink', style: `animation-delay:-${f1((UID * 1.37) % 4)}s` });

  // brows only when the mood calls for them
  const brow = { sad: [22, 22], puzzled: [18, -6], think: [8, 8] }[mood as 'sad'] as number[] | undefined;
  if (brow) {
    const bl = 0.14 * hR * p.eyeScale, bY = eyeY - (0.24 * hR * p.eyeScale + 0.09 * hR) - (mood === 'puzzled' ? 2 : 0);
    [-1, 1].forEach((s, i) => {
      face += g(el('line', { x1: -bl, y1: 0, x2: bl, y2: 0, stroke: browC, 'stroke-width': 0.05 * hR, 'stroke-linecap': 'round' }),
        { transform: `translate(${f1(s * eyeX)} ${f1(bY - (mood === 'puzzled' && i === 0 ? 3 : 0))}) rotate(${s * brow[i]})` });
    });
  }

  const nw = lerp(9, 3.2, p.noseShape) * U * p.noseSize, nh = lerp(9, 17, p.noseShape) * U * p.noseSize;
  face += rect(-nw / 2, eyeY - nh / 2, nw, nh, nw / 2, '#55504B');

  const mW = p.mouthW * hR, mY = eyeY + p.mouthDrop * hR, mC = p.smile * hR * 0.4;
  if (mood === 'joy') {
    const jw = mW * 0.62, jd = hR * 0.36;
    const cid = id + 'm';
    const mouth = `M ${f1(-jw)} ${f1(mY - 1)} Q 0 ${f1(mY + jd * 1.5)} ${f1(jw)} ${f1(mY - 1)} Z`;
    face += path(mouth, '#4A322E') + `<clipPath id="${cid}">${path(mouth, '#000')}</clipPath>` +
      g(ellipse(0, mY + jd * 0.78, jw * 0.6, jd * 0.38, '#E58880'), { 'clip-path': `url(#${cid})` });
  } else if (mood === 'sad') {
    face += path(`M ${f1(-mW * 0.38)} ${f1(mY + mC * 0.5)} Q 0 ${f1(mY - mC * 0.4)} ${f1(mW * 0.38)} ${f1(mY + mC * 0.5)}`, 'none', stroke());
  } else if (mood === 'puzzled') {
    face += circle(hR * 0.05, mY + 1, hR * 0.075, INK);
  } else if (mood === 'think') {
    face += path(`M ${f1(-mW * 0.22)} ${f1(mY + 1)} Q ${f1(mW * 0.05)} ${f1(mY + mC * 0.2)} ${f1(mW * 0.25)} ${f1(mY - 1)}`, 'none', stroke());
  } else {
    const k = mood === 'calm' ? 0.6 : 1;
    face += path(`M ${f1(-mW / 2 * k)} ${f1(mY)} Q 0 ${f1(mY + mC * k)} ${f1(mW / 2 * k)} ${f1(mY)}`, 'none', stroke());
  }

  if (p.blush > 0.01) {
    const bx = Math.min(eyeX + 0.33 * hR, hRx - (p.blush * hR + 0.1 * hR));
    for (const s of [-1, 1]) face += circle(s * bx, eyeY + 0.28 * hR, p.blush * hR * (mood === 'joy' ? 1.25 : 1), blushC);
  }

  let hat = '';
  if (p.keeper) {
    // a paper soda-fountain cap between the ears
    const hy = headCy - hR * 0.78;
    hat += path(`M ${f1(-hRx * 0.58)} ${f1(hy + 4)} L ${f1(-hRx * 0.44)} ${f1(hy - hR * 0.4)} Q 0 ${f1(hy - hR * 0.52)} ${f1(hRx * 0.44)} ${f1(hy - hR * 0.4)} L ${f1(hRx * 0.58)} ${f1(hy + 4)} Q 0 ${f1(hy - 3)} ${f1(-hRx * 0.58)} ${f1(hy + 4)} Z`, '#FDF9F1');
    hat += path(`M ${f1(-hRx * 0.53)} ${f1(hy - 3)} Q 0 ${f1(hy - 10)} ${f1(hRx * 0.53)} ${f1(hy - 3)} L ${f1(hRx * 0.55)} ${f1(hy + 2)} Q 0 ${f1(hy - 5)} ${f1(-hRx * 0.55)} ${f1(hy + 2)} Z`, '#F2A6A0');
  }

  // held prop, drawn in front at the active hand
  let prop = '';
  if (a.holds?.startsWith('cone:')) {
    const hnd = hand(propSide);
    prop = cone(hnd.x, hnd.y - 2, 9.5, a.holds.slice(5).split('+'), id + 'cn');
  }

  const body = ears + legs + arms + shirt + g(face, {}) + earsFront + hat + prop;

  const baseY = floor - footBottom * size;
  const earTop = p.ears === 'bunny' ? 1.62 : p.ears === 'cat' ? 1.5 : p.ears === 'round' || p.keeper ? 1.25 : 1.05;
  const anchor = { x: a.at, y: baseY + (headCy - hR * earTop) * size - 6 };

  let halo = '';
  if (a.you) halo = ellipse(a.at, floor + 2, bW * size * 1.7, 9 * size, '#F6C453', { opacity: 0.55 });
  const shadow = ellipse(a.at, floor + 2, bW * size * 1.05, 5 * size, '#7A6A55', { opacity: 0.18 });

  const inner = g(body, {
    class: animate ? 'ry-ch' : undefined,
    style: animate ? `--a:${p.sway[0]}deg;--d:${p.sway[1]}s;animation-delay:-${f1((UID * 0.83) % p.sway[1])}s` : undefined,
  });
  const svg = halo + shadow + g(g(inner, { transform: `scale(${size})` }), {
    transform: `translate(${f1(a.at)} ${f1(baseY)})`, class: 'ry-actor', 'data-who': a.who,
  });
  return { svg, anchor, headHalf: hRx * size };
}

/* -------------------------------------------------------------- backdrops */

export type SetName = 'street' | 'counter' | 'card';
export const SETS: SetName[] = ['street', 'counter', 'card'];

/** Tub row in the counter's display case (also the clickable picker in L2). */
export const TUB_ORDER = ['vanilla', 'chocolate', 'strawberry', 'mint', 'pistachio', 'coconut', 'mango', 'hazelnut', 'oreo'];

function streetBack() {
  let s = rect(0, 0, W, H, 0, '#E4EDF4');
  s += circle(742, 40, 26, '#F6C453');
  s += ellipse(110, 38, 34, 14, '#FFFFFF') + ellipse(140, 28, 26, 14, '#FFFFFF') + ellipse(168, 40, 28, 12, '#FFFFFF');
  s += ellipse(560, 30, 26, 11, '#FFFFFF') + ellipse(586, 22, 20, 11, '#FFFFFF');
  s += rect(40, 70, 720, 345, 0, '#FBE4DC');
  s += rect(30, 62, 740, 18, 9, '#E8836F');
  // sign: a cone and a row of flavour dots, no lettering
  s += rect(250, 88, 300, 50, 25, '#FDF9F1');
  s += cone(400, 117, 9, ['strawberry'], 'signcone');
  TUB_ORDER.slice(0, 8).forEach((f, i) => { s += circle(i < 4 ? 285 + i * 22 : 449 + (i - 4) * 22, 113, 7, FLAVORS[f].base); });
  // awning stripes + scalloped edge
  const stripe = 40;
  for (let i = 0; i < 18; i++) {
    const x = 40 + i * stripe, c = i % 2 ? '#FDF9F1' : '#F2A6A0';
    s += rect(x, 150, stripe, 36, 0, c) + circle(x + stripe / 2, 186, stripe / 2, c);
  }
  // window with shop interior hints
  s += rect(86, 222, 300, 160, 14, '#FDF9F1');
  s += rect(96, 232, 280, 140, 8, '#CFE3EE');
  s += rect(96, 318, 280, 8, 0, '#B7D0DE');
  ['vanilla', 'strawberry', 'mint', 'chocolate', 'mango'].forEach((f, i) => { s += tub(128 + i * 54, 300, f, false); });
  s += rect(233, 232, 6, 140, 0, '#FDF9F1');
  // door
  s += rect(520, 222, 124, 193, 14, '#E8836F');
  s += circle(582, 278, 28, '#CFE3EE');
  s += circle(626, 334, 5.5, '#F6C453');
  // potted plant
  s += circle(704, 330, 22, '#6FBF73') + circle(690, 312, 16, '#5FB26A') + circle(716, 310, 14, '#7CC97F');
  s += rect(684, 348, 40, 64, 9, '#C98B4E');
  // sidewalk
  s += rect(0, 412, W, 38, 0, '#EADFC8') + rect(0, 440, W, 10, 0, '#D8CBB0');
  return s;
}

function counterBack() {
  let s = rect(0, 0, W, H, 0, '#FBF3E4');
  s += rect(0, 196, W, 230, 0, '#F3E8D2');
  for (let i = 0; i < 20; i++) s += rect(i * 40 + 4, 200, 32, 22, 6, i % 2 ? '#F7ECD8' : '#EFE2CA');
  // window with sky
  s += rect(36, 34, 210, 140, 18, '#FDF9F1');
  s += rect(46, 44, 190, 120, 12, '#E4EDF4');
  s += circle(196, 82, 18, '#F6C453') + ellipse(92, 76, 26, 10, '#FFFFFF') + ellipse(112, 70, 18, 9, '#FFFFFF');
  s += rect(138, 44, 6, 120, 0, '#FDF9F1');
  // pendant lamps
  for (const x of [420, 640]) s += rect(x - 1.5, 0, 3, 40, 1.5, '#8A8580') + path(`M ${x - 26} 62 Q ${x} 26 ${x + 26} 62 Z`, '#F6C453');
  // menu board: a 3×3 grid of scoop swatches, no lettering
  s += rect(668, 76, 116, 116, 14, '#4A5568');
  TUB_ORDER.forEach((f, i) => { s += scoop(694 + (i % 3) * 32, 104 + Math.floor(i / 3) * 32, 10, f, 'menu' + f); });
  // floor
  s += rect(0, 418, W, 32, 0, '#E6D6BC');
  for (let i = 0; i < 20; i++) s += rect(i * 40, 418 + (i % 2) * 16, 40, 16, 0, '#DCC9AA');
  return s;
}

function counterFront(pickable: boolean) {
  let s = rect(330, 252, 470, 86, 0, '#EEF4F8');
  TUB_ORDER.forEach((f, i) => { s += tub(356 + i * 50.5, 296, f, pickable); });
  s += el('path', { d: 'M 360 252 L 400 252 L 370 330 L 330 330 Z M 560 252 L 585 252 L 555 330 L 530 330 Z', fill: '#FFFFFF', opacity: 0.35, 'pointer-events': 'none' });
  s += rect(324, 246, 482, 9, 4.5, '#FDF9F1');
  s += rect(320, 334, 490, 120, 0, '#F2A6A0');
  s += rect(320, 334, 490, 11, 0, '#E8836F');
  for (let i = 0; i < 10; i++) s += rect(338 + i * 48, 360, 30, 70, 15, '#F7BDB5');
  // stack of cones on the counter end
  for (let i = 0; i < 3; i++) s += path(`M ${776 - 9} ${236 - i * 5} L ${776 + 9} ${236 - i * 5} L 776 ${262 - i * 5} Z`, i % 2 ? '#E8B06E' : '#D99A55');
  return s;
}

function cardBack() {
  let s = rect(0, 0, W, H, 0, '#FBF3E4');
  s += circle(300, 212, 150, '#E6F0DC');
  s += circle(560, 212, 110, '#FBE4DC');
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

const FLOOR: Record<SetName, number> = { street: 432, counter: 436, card: 430 };
const SIZE: Record<SetName, number> = { street: 1.9, counter: 1.8, card: 1.8 };

/** Compose a full 800×450 scene. `title` becomes the SVG's accessible name. */
export function renderScene(spec: SceneSpec, opts: { title?: string; animate?: boolean } = {}): RenderedScene {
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
    // the keeper stands behind the case: lower body hidden by the counter
    body = counterBack() + keeper.map((a) => draw(a, 330, 2.0)).join('') + counterFront(!!spec.pickable) +
      front.map((a) => draw(a, FLOOR.counter, SIZE.counter)).join('');
  } else {
    body = cardBack();
    if (spec.flavor) {
      body += cone(300, 236, 58, [spec.flavor], 'cardcone');
      body += ingredient(spec.flavor, 560, 214, 1.7);
      tag = { x: 300, y: 392 };
    }
    body += actors.map((a) => draw(a, FLOOR.card, SIZE.card)).join('');
  }
  const title = opts.title ? `<title>${opts.title.replace(/[<&]/g, '')}</title>` : '';
  const svg = `<svg class="ry-scene-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" preserveAspectRatio="xMidYMid meet">${title}${body}</svg>`;
  return { svg, anchors, tag };
}

/** A lone cone (for thought bubbles and roots cards). */
export function coneIcon(flavors: string[], size = 64) {
  const uid = 'ci' + CLIP++;
  return `<svg viewBox="0 0 64 80" width="${size}" height="${f1(size * 1.25)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${cone(32, 50, 15, flavors, uid)}</svg>`;
}
