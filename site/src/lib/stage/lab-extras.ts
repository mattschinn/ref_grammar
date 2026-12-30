// The site's own additions to the lab's tables: faces, walks, and a few things that sit
// on a head (closed eyes, sad brows, smeared ice cream, the shopkeeper's bow tie). Importing this file adds them, the way
// the lab's lib/reactions.js adds its poses; nothing in vendor/ is edited.
//
// - FACES: what each lesson face (`Face`) looks like. Only `surprised` has the lab's
//   hollow ring eyes (author, 2026-12-27: they look empty anywhere else).
// - Walks: one per cast member, in the lab's gait parameters (lib/gait.js PARAMS).
// - Parts: `siteEyes` draws curved closed eyes (the lab has only flat ones);
//   `siteBrows` draws brows that slope down at the outside (sad ones);
//   `siteSmear` is ice cream round a mouth. stage.ts lays them over a head for as long
//   as a drawing needs them (dressed()).
//
// Keep TypeScript syntax erasable (no enums/namespaces), like scene-art.ts.

import { EXPRESSIONS, INK } from '../../vendor/characters/lib/face.js';
import { GAITS } from '../../vendor/characters/lib/gait.js';
import { PARTS, azimuth } from '../../vendor/characters/lib/head.js';
import { markOn } from '../../vendor/characters/lib/contrast.js';
import { mark } from '../../vendor/characters/lib/parts.js';
import '../../vendor/characters/lib/reactions.js'; // glum
import { FLAVORS } from '../scene-art';

/* ------------------------------------------------------------------ faces */

/** What a lesson can ask an actor's face to be. `smile` is everybody's resting face, the moose's too. */
export type Face = 'smile' | 'big-smile' | 'accepting' | 'surprised' | 'glum' | 'pondering' | 'shy';

const X = EXPRESSIONS as Record<string, any>;
X['site-smile'] = { label: 'Gentle smile', eyes: 'dot', brows: null, mouth: { kind: 'curve', w: 0.78, curve: 0.1 } };
X['site-big'] = { label: 'Big smile', eyes: 'dot', brows: null, mouth: { kind: 'cup', w: 0.98, d: 0.29 } };
X['site-accepting'] = { label: 'Mild smile under sad brows', eyes: 'dot', brows: null, mouth: { kind: 'curve', w: 0.72, curve: 0.085 } };
X['site-shy'] = { label: 'Shy smile under drooped brows', eyes: 'dot', brows: null, mouth: { kind: 'curve', w: 0.58, curve: 0.105 } };
X['site-surprised'] = { label: 'Surprised', eyes: 'ring', brows: null, mouth: { kind: 'curve', w: 0.3, curve: 0 } };

/** face → the lab expression; `lids`: curved closed eyes instead of dots, bowed up (a laugh) or down (at peace); `brows`: sad ones; `flush`: rosier cheeks; `blink`: the eyes close once as the face appears, then open; `say`: a speaking mouth (lib/face.js SPEECH_MOUTHS) */
export interface FaceLook { expr: string; lids?: 1 | -1; brows?: boolean; flush?: boolean; blink?: boolean; say?: string }
export const FACES: Record<Face, FaceLook> = {
  smile: { expr: 'site-smile' },
  'big-smile': { expr: 'site-big', lids: 1 },
  accepting: { expr: 'site-accepting', brows: true, blink: true },
  surprised: { expr: 'site-surprised', say: 'tight' },
  glum: { expr: 'glum' },
  pondering: { expr: 'pondering' },
  // saying no (author, 2026-12-29): a little apologetic, and still smiling
  shy: { expr: 'site-shy', brows: true, flush: true },
};

/* ------------------------------------------------------------------ walks */

/**
 * One walk per cast member: about 1.4 times the speed of the lab's Brisk on the same
 * body, all within a tenth of each other so a line stays a line, but no two alike in
 * stride, bounce, sway and arms. Speed comes from the stride as much as from the
 * cadence: at 8 drawings a second a faster cadence only means fewer drawings a step.
 */
Object.assign(GAITS as Record<string, any>, {
  'site-bouncy': { cadence: 150, hipAmp: 1.5, kneeAmp: 1.2, bounce: 1.1, armSwing: 34, elbow: 30, elbowSw: 26, lean: 5, pelvRot: 7 },
  'site-marching': { cadence: 156, hipAmp: 1.45, kneeLift: 20, bounce: 0.2, armSwing: 46, elbow: 8, elbowSw: 8, lean: -1, sway: 1, list: 2, pelvRot: 4 },
  'site-rolling': { cadence: 152, hipAmp: 1.85, bounce: 0.3, armSwing: 26, armOut: 20, elbow: 18, lean: -3, sway: 8, list: 8, pelvRot: 14, counter: 1.5 },
  'site-pattering': { cadence: 188, hipAmp: 1.45, bounce: 0.35, armSwing: 10, armOut: 24, elbow: 34, elbowSw: 6, lean: 3, sway: 5, list: 5 },
  'site-waddling': { cadence: 212, hipAmp: 1.95, kneeAmp: 0.8, stepW: 13, sway: 13, list: 13, armOut: 38, armSwing: 14, elbow: 20, lean: 2, bounce: 0.5 },
  'site-loping': { cadence: 134, hipAmp: 1.65, bounce: 0.7, armSwing: 38, elbow: 40, elbowSw: 26, lean: 9, pelvRot: 9 },
  'site-dainty': { cadence: 176, hipAmp: 1.55, ankleAmp: 1.4, bounce: 0.6, armSwing: 14, armOut: 34, elbow: 12, lean: -2, sway: 2, headNod: -5 },
  'site-skipping': { cadence: 146, hipAmp: 1.4, kneeLift: 30, bounce: 1.7, armSwing: 40, elbow: 24, elbowSw: 30, lean: 3 },
  'site-plodding': { cadence: 134, hipAmp: 1.9, bounce: 0.1, armSwing: 20, armOut: 16, elbow: 10, lean: 7, sway: 9, list: 6, headNod: 4 },
  'site-strolling': { cadence: 158, hipAmp: 1.7, bounce: 0.25, armSwing: 24, elbow: 12, elbowSw: 12, lean: 1, sway: 3, pelvRot: 9 },
});

/* --------------------------------------------------- parts on a head */

/** set by stage.ts for the drawing being made: how far the features slide down as the head nods (lib/figure.js headTurn) */
export const LIVE = { faceDrop: 0 };
const D2R = Math.PI / 180;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** the lab's place() for a feature: on the head's surface, sliding and narrowing as the head turns */
function onHead(c: any, g: any, alpha: number, radius: number, y: number, foreMin: number, wrap: number, draw: () => void) {
  const a = azimuth(alpha, g.psi, radius, foreMin, wrap);
  if (a.vis <= 0.01) return;
  c.save(); c.globalAlpha = a.vis; c.translate(a.x, y + LIVE.faceDrop * g.hR * Math.max(0, a.depth)); c.scale(a.fore, 1); draw(); c.restore();
}

const P = PARTS as Record<string, any>;
P.siteEyes = {
  layer: 'face',
  // p: { bow (1 up, -1 down), space, y, r (all from the head's own eyes) }
  draw(c: any, g: any, p: any) {
    const rad = g.hRx * 0.98, az = Math.asin(clamp((p.space * g.hR) / rad, -0.98, 0.98)), w = p.r * g.hR * 1.05, y = p.y * g.hR;
    for (const sg of [1, -1]) onHead(c, g, sg * az, rad, y, 0.45, 0, () => {
      const was = c.pale;
      c.pale = markOn(g.under(rad * Math.sin(sg * az + g.psi), y)).pale;
      c.part = 'face'; c.strokeStyle = INK; c.lineCap = c.lineJoin = 'round'; c.lineWidth = Math.max(1.1, 0.075 * g.hR);
      const h = w * 0.72 * p.bow;
      c.beginPath(); c.moveTo(-w, h * 0.5); c.bezierCurveTo(-w * 0.62, -h * 0.75, w * 0.62, -h * 0.75, w, h * 0.5); c.stroke();
      c.pale = was;
    });
  },
};

P.siteBrows = {
  layer: 'face',
  // p: { space, y, r } as for siteEyes. High at the nose, low at the outside, well clear of the eye.
  draw(c: any, g: any, p: any) {
    const rad = g.hRx * 0.98, az = Math.asin(clamp((p.space * g.hR) / rad, -0.98, 0.98)), pale = (sg: number, y: number) => markOn(g.under(rad * Math.sin(sg * az + g.psi), y)).pale;
    // (an eye in a dark patch on a white face keeps its brow inside the patch, or it is lost between patch and ear)
    const high = (p.y - p.r - 0.1) * g.hR, y = pale(1, p.y * g.hR) && !pale(1, high) ? (p.y - p.r - 0.03) * g.hR : high;
    for (const sg of [1, -1]) onHead(c, g, sg * az, rad, y, 0.45, 0, () => {
      const was = c.pale, w = 0.17 * g.hR, h = w * Math.tan(24 * D2R);
      c.pale = pale(sg, y);
      c.part = 'face'; c.strokeStyle = INK; c.lineCap = c.lineJoin = 'round'; c.lineWidth = Math.max(1.3, 0.095 * g.hR);
      c.beginPath(); c.moveTo(-sg * w, -h); c.quadraticCurveTo(sg * w * 0.2, -h * 0.45, sg * w, h); c.stroke();
      c.pale = was;
    });
  },
};

P.siteBow = {
  layer: 'back',
  // p: { y }. A black bow tie at the throat, just under the chin: it turns with the head, which hides its top
  draw(c: any, g: any, p: any) {
    const a = azimuth(0, g.psi, g.hRx * 0.5, 0.55, 0.6), w = 0.4 * g.hR * a.fore, h = 0.17 * g.hR, y = p.y * g.hR, k = 0.075 * g.hR;
    c.part = 'bow'; c.fillStyle = INK;
    for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(a.x, y - k * 0.6); c.quadraticCurveTo(a.x + sg * w * 0.7, y - h * 1.35, a.x + sg * w, y - h * 0.8); c.quadraticCurveTo(a.x + sg * w * 1.1, y, a.x + sg * w, y + h * 0.9); c.quadraticCurveTo(a.x + sg * w * 0.7, y + h * 1.25, a.x, y + k * 0.6); c.closePath(); c.fill(); }
    c.beginPath(); c.ellipse(a.x, y, k, k * 1.15, 0, 0, Math.PI * 2); c.fill();
  },
};

/** a lumpy closed outline round (cx, cy) on the head: [degrees round the head, y]; rot tips it */
function blob(cx: number, cy: number, rx: number, ry: number, amp: number, rot = 0, n = 24): [number, number][] {
  const out: [number, number][] = [], co = Math.cos(rot * D2R), si = Math.sin(rot * D2R);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, k = 1 + amp * Math.sin(2 * a + cx) + amp * 0.7 * Math.sin(3 * a + cy * 9 + 1), u = Math.cos(a) * rx * k, v = Math.sin(a) * ry * k;
    out.push([cx + (u * co - v * si) / D2R, cy + u * si + v * co]);
  }
  return out;
}
/**
 * Where the ice cream is: [degrees round the head, y from the mouth, half width, half height, tip].
 * One lumpy patch over the mouth, about as tall as wide, and loose dabs on the cheeks and
 * the nose. A wide patch reads as lips or a moustache, one with a hole for the mouth as
 * fangs, and anything running down from the mouth as a wound.
 */
const MESS: { ring: number[][]; loose: number[][] } = {
  ring: [[1, 0.05, 0.25, 0.18, 0], [-13, 0.0, 0.1, 0.1, 0], [15, 0.0, 0.13, 0.13, 0], [8, 0.17, 0.16, 0.09, -8], [-8, 0.15, 0.1, 0.075, 0]],
  loose: [[-42, -0.06, 0.14, 0.12, 12], [-30, 0.13, 0.055, 0.05, 0], [3, -0.225, 0.075, 0.055, 0], [38, -0.07, 0.13, 0.075, -30], [49, -0.19, 0.055, 0.045, 0], [36, 0.13, 0.05, 0.045, 0]],
};
P.siteSmear = {
  layer: 'face',
  // p: { flavor, y: the mouth's height }
  draw(c: any, g: any, p: any) {
    const y0 = p.y + LIVE.faceDrop, white = p.flavor === 'coconut';
    // chocolate goes on thin, a milk chocolate: at the scoop's own brown it is a moustache, and the smile is lost in it
    const col = p.flavor === 'chocolate' ? '#B07E59' : (FLAVORS[p.flavor] ?? FLAVORS.vanilla).base;
    const put = (part: string, dabs: number[][]) => {
      const L = dabs.map(([lon, y, rx, ry, rot]) => g.wrap(blob(lon, y0 + y, rx, ry, 0.09, rot))).filter(Boolean);
      if (!L.length) return;
      c.part = part;
      if (white) {   // (the lab's washes tint a marking; a plain fill keeps white white. The first shape is a speck: see sets.ts scoop)
        c.fillStyle = col; c.beginPath();
        for (const Q of [[L[0][0], L[0][1], L[0][0] + 0.5, L[0][1], L[0][0], L[0][1] + 0.5], ...L]) { for (let i = 0; i < Q.length; i += 2) i ? c.lineTo(Q[i], Q[i + 1]) : c.moveTo(Q[i], Q[i + 1]); c.closePath(); }
        c.fill();
      } else mark(c, L, col, g.outline, { line: 0.5 });
      for (const Q of L) g.marks.push([Q, col]);
    };
    put('smear', MESS.ring);
    MESS.loose.forEach((d, i) => put('smear' + i, [d]));
  },
};

/** a head wearing a face's closed eyes, its sad brows and a smear, as a lab head of its own (one object per head and outfit, since the lab memoises by head) */
const DRESSED = new WeakMap<object, Map<string, any>>();
export function dressed(head: any, lids: 1 | -1 | undefined, brows: boolean | undefined, smear: string, flush?: boolean) {
  if (!lids && !brows && !smear && !flush) return head;
  let m = DRESSED.get(head);
  if (!m) DRESSED.set(head, (m = new Map()));
  const key = `${lids ?? 0}|${brows ? 1 : 0}|${flush ? 1 : 0}|${smear}`;
  let h = m.get(key);
  if (h) return h;
  const eyeY = head.eyeY ?? -0.175, parts = [...(head.parts ?? [])];
  if (smear) parts.push({ kind: 'siteSmear', flavor: smear, y: eyeY + head.mouthDrop });
  if (lids) parts.push({ kind: 'siteEyes', bow: lids, space: head.eyeSpace, y: eyeY, r: head.pupil * head.eyeScale });
  if (brows) parts.push({ kind: 'siteBrows', space: head.eyeSpace, y: eyeY, r: head.pupil * head.eyeScale });
  h = { ...head, parts };
  if (flush && h.blush) h.blush *= 1.45;
  if (lids) h.pupil = 0;   // the dots themselves are gone
  m.set(key, h);
  return h;
}
