/* lib/head-kinds.js — what can sit on the shared biped's shoulders.

     (none)    an animal head: lib/head.js
     "object"  the thing itself is the head: fruit, vegetables, mushrooms, microbes
     "pot"     a plant pot with the face on it, and the plant for hair
     "bowl"    a glass bowl; the creature inside makes the face and works the
               body, which is a suit and not its own

   Every kind takes drawHead()'s arguments, turns with psi, and shows every
   expression, so a lesson never needs to know which one it has. Shapes are in
   head units (1 = the head's half height).                                  */

import { drawHead, colours, azimuth, contrastPlace, PARTS } from "./head.js";
import { drawParts, geometry, merged } from "./parts.js";
import { PRODUCE_TOPS } from "./parts-produce.js";
import { PLANT_TOPS } from "./parts-plants.js";
import { MISC_TOPS } from "./parts-misc.js";
import { AU_TOPS } from "./parts-australia.js";
import { MORE_PILOTS } from "./parts-pilots.js";
import { drawFeatures, DEFAULT_LOOK } from "./face.js";

const TAU = Math.PI * 2, D2R = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ell = (c, x, y, rx, ry, f, rot = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); c.fill(); };
const shape = (c, P, f) => { c.fillStyle = f; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
/* a smooth closed curve through the midpoints of P */
const smooth = (c, P, f) => { const n = P.length, m = (i) => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2]; c.fillStyle = f; c.beginPath(); c.moveTo(...m(n - 1)); for (let i = 0; i < n; i++) c.quadraticCurveTo(P[i][0], P[i][1], ...m(i)); c.closePath(); c.fill(); };
/* the right half of an outline (x ≥ 0, top to bottom) → the whole of it */
const mirror = (P, sx, sy) => [...P.map(([x, y]) => [x * sx, y * sy]), ...[...P].reverse().filter(([x]) => x > 0.001).map(([x, y]) => [-x * sx, y * sy])];

/* the outline as flat px polygon, sampled along the same curve smooth() draws */
function flatten(P) { const n = P.length, o = [], m = (i) => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2]; for (let i = 0; i < n; i++) { const a = m(i + n - 1), b = P[i], e = m(i); for (let k = 0; k < 4; k++) { const t = k / 4, u = 1 - t; o.push(u * u * a[0] + 2 * u * t * b[0] + t * t * e[0], u * u * a[1] + 2 * u * t * b[1] + t * t * e[1]); } } return o; }

/* the face on a round surface of radius r (units of hR), its middle at (0, y) */
export function faceOn(c, hd, o, r, y, s, ground, skin, g) {
  const hR = o.hR * s, psi = o.psi ?? 0, eyeRad = o.hR * r, drop = (o.faceDrop ?? 0) * hR, bl = o.blink ?? 0;
  const place = (al, rad, py, fm, w, draw) => { const a = azimuth(al, psi, rad, fm, w); if (a.vis <= 0.01) return; c.save(); c.globalAlpha *= a.vis; c.translate(a.x, py + drop * Math.max(0, a.depth)); c.scale(a.fore, 1); draw(); c.restore(); };
  const eyeY = y * o.hR, az = Math.asin(clamp((hd.eyeSpace ?? 0.5) * hR / eyeRad, -0.98, 0.98));
  c.part = "face";
  if (hd.blush) for (const sg of [1, -1]) place(sg * Math.min(1.25, az * 1.5), eyeRad, eyeY + 0.27 * hR, 0, 0, () => { c.globalAlpha *= 0.8; c.tag = "tone"; c.part = "blush" + sg; ell(c, 0, 0, 0.12 * hR, 0.1 * hR, hd.blush); c.tag = null; c.part = "face"; });
  drawFeatures(c, o.expression ?? "neutral", { hR, eyeY, eyeAz: az, eyeRad, kb: bl > 0 ? 1 - Math.sin(clamp(bl / 0.16, 0, 1) * Math.PI) * 0.9 : 1, gazeX: o.gazeX ?? 0, twinkle: o.twinkle ?? 1,
    dotR: (hd.dot ?? 0.2) * hR, mouthY: eyeY + (hd.mouthDrop ?? 0.4) * hR, mouthW: (hd.mouthW ?? 0.5) * hR, eyes: hd.eyes, skin, mouth: o.mouth }, contrastPlace(c, place, (al, rad, py) => (g ? g.under(rad * Math.sin(al + psi), py) : ground), o.log), o.look ?? DEFAULT_LOOK);
}

/* ---- plants and toppings, drawn from (0, 0) = where they join, y up is negative ---- */
const TOPS = merged(PRODUCE_TOPS, PLANT_TOPS, MISC_TOPS, AU_TOPS, {
  none() {},
  stalk(c, u, psi, T) {                                    // an apple's stem and one leaf
    c.part = "stem"; c.strokeStyle = T.stem; c.lineWidth = u * 0.1; c.lineCap = "round"; c.beginPath(); c.moveTo(0, u * 0.12); c.quadraticCurveTo(0, -u * 0.15, u * 0.1, -u * 0.32); c.stroke();
    const f = Math.max(0.35, Math.abs(Math.cos(psi - 0.5))); c.part = "leaf"; c.save(); c.translate(u * 0.06, -u * 0.12); c.rotate(-0.45); ell(c, u * 0.3 * f, 0, u * 0.3 * f, u * 0.13, T.leaf); c.restore();
  },
  cactus(c, u, psi, T) {                                   // a saguaro: the arms go round with the turn
    const arm = (sg) => { const x = Math.cos(psi + (sg > 0 ? 0 : Math.PI)) * u * 0.62, y = sg > 0 ? -0.55 : -0.4; c.part = "carm" + sg; c.strokeStyle = T.colour; c.lineWidth = u * 0.26; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(0, u * y); c.lineTo(x, u * y); c.lineTo(x, u * (y - 0.42)); c.stroke(); };
    arm(1); arm(-1);
    c.part = "cactus"; c.strokeStyle = T.colour; c.lineWidth = u * 0.62; c.lineCap = "round"; c.beginPath(); c.moveTo(0, u * 0.3); c.lineTo(0, -u * 1.0); c.stroke();
    c.globalAlpha = 0.5; c.strokeStyle = "#2E3A26"; c.lineWidth = u * 0.03; for (const a of [-50, 0, 50]) { const x = Math.sin(a * D2R + psi * 0.3) * u * 0.28; c.part = "rib" + a; c.beginPath(); c.moveTo(x, -u * 0.1); c.lineTo(x * 0.9, -u * 1.05); c.stroke(); } c.globalAlpha = 1;
    c.part = "bloom"; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; ell(c, Math.cos(a) * u * 0.14, -u * 1.36 + Math.sin(a) * u * 0.12, u * 0.12, u * 0.1, T.flower); } c.part = "eye of bloom"; ell(c, 0, -u * 1.36, u * 0.08, u * 0.08, "#F6D860");
  },
});
/* ---- who is in the bowl: faces the way the head turns; r = its half height. A pilot draws its own
   face with faceOn(), or returns { r, y, s, ground } and has it drawn (lib/parts-pilots.js) ---- */
const PILOTS = merged(MORE_PILOTS, {
  fish(c, hd, o, u, C) {
    const p = hd.pilot, sP = Math.sin(o.psi ?? 0), cP = Math.cos(o.psi ?? 0), r = u * 0.7, rx = Math.hypot(r * 0.86 * cP, r * 1.12 * sP);
    c.part = "ptail"; smooth(c, [[-sP * r * 0.8, 0], [-sP * r * 1.65 - r * 0.24 * cP, -r * 0.62], [-sP * r * 1.4, 0], [-sP * r * 1.65 + r * 0.24 * cP, r * 0.62]], p.fin);
    c.part = "dorsal"; smooth(c, [[-r * 0.34, -r * 0.7], [-sP * r * 0.5 - r * 0.1, -r * 1.45], [r * 0.34, -r * 0.7]], p.fin);
    for (const sg of [1, -1]) { const a = azimuth(sg * 85 * D2R, o.psi ?? 0, r * 0.95); if (a.depth > 0.6) continue; c.part = "pfin" + sg; c.save(); c.translate(a.x, r * 0.22); c.rotate(Math.sign(a.x || 1) * 0.5); ell(c, Math.sign(a.x || 1) * r * 0.24, 0, r * 0.36, r * 0.2, p.fin); c.restore(); }
    c.part = "pbody"; ell(c, 0, 0, rx, r, C.skin);
    if (p.band) { c.part = "pband"; const a = -r * 0.62, w = Math.sqrt(1 - 0.62 ** 2) * rx; smooth(c, [[-w, a - r * 0.08], [0, a - r * 0.02], [w, a - r * 0.08], [w * 1.12, a + r * 0.14], [0, a + r * 0.24], [-w * 1.12, a + r * 0.14]], p.band); }
    faceOn(c, hd, o, 0.65, -0.02, 0.88, C.skin, C.skin);
  },
  cuttlefish(c, hd, o, u, C) {
    const p = hd.pilot, r = u * 0.68, sP = Math.sin(o.psi ?? 0);
    c.part = "skirt"; ell(c, 0, -r * 0.42, r * 0.98, r * 0.92, p.fin);
    for (let i = 0; i < 6; i++) { const x = (i - 2.5) / 2.5; c.part = "tent" + i; c.strokeStyle = C.skin; c.lineWidth = r * 0.24; c.lineCap = "round"; c.beginPath(); c.moveTo(x * r * 0.55 + sP * r * 0.1, r * 0.42); c.quadraticCurveTo(x * r * 0.75, r * 0.95, x * r * 0.95 + sP * r * 0.2, r * (1.16 - 0.16 * Math.abs(x))); c.stroke(); }
    c.part = "pbody"; smooth(c, mirror([[0, -1.34], [0.62, -1.22], [0.84, -0.4], [0.9, 0.3], [0.56, 0.86], [0, 0.9]], r, r), C.skin);
    faceOn(c, hd, o, 0.6, -0.04, 0.8, C.skin, C.skin);
  },
});
const KINDS = {
  object(c, hd, o, C) {
    // outline: the right half, top to bottom, [[x, y], …] in head units; or whole: true for all the way round. corners: true keeps them sharp
    const u = o.hR, w = u * hd.aspect, P = hd.whole ? hd.outline.map(([x, y]) => [x * w, y * u]) : mirror(hd.outline, w, u), flat = hd.corners ? P.flat() : flatten(P);
    const g = geometry({ hR: u, hRx: w, rxA: w, psi: o.psi ?? 0, C, outline: flat }), top = () => { if (!hd.top) return; c.save(); c.translate(0, (hd.topY ?? -0.8) * u); const ty = (hd.topY ?? -0.8) * u; TOPS[hd.top.kind](c, u * (hd.top.size ?? 1), o.psi ?? 0, hd.top, (P, col) => g.marks.push([P.map((q, i) => (i % 2 ? q + ty : q)), col])); c.restore(); };   // the last argument reports paint a brow might cross
    drawParts(c, g, hd.parts, "back", PARTS); if (hd.top?.behind) top();
    c.part = "head"; hd.corners ? shape(c, P, C.skin) : smooth(c, P, C.skin);
    drawParts(c, g, hd.parts, "skin", PARTS); if (!hd.top?.behind) top();
    drawParts(c, g, hd.parts, "face", PARTS);
    faceOn(c, hd, o, hd.faceR ?? hd.aspect * 0.86, hd.faceY ?? 0, hd.faceS ?? 0.95, C.skin, C.skin, g);
    drawParts(c, g, hd.parts, "front", PARTS);
  },
  pot(c, hd, o, C) {
    const u = o.hR, w = hd.aspect * u;
    c.save(); c.translate(0, -u * 0.62); TOPS[hd.top.kind](c, u * (hd.top.size ?? 1), o.psi ?? 0, hd.top); c.restore();
    const body = [[-w * 0.94, -u * 0.6], [w * 0.94, -u * 0.6], [w * 0.7, u * 0.92], [w * 0.6, u], [-w * 0.6, u], [-w * 0.7, u * 0.92]], g = geometry({ hR: u, hRx: w, rxA: w, psi: o.psi ?? 0, C, outline: body.flat() });
    c.part = "head"; shape(c, body, C.skin); drawParts(c, g, hd.parts, "skin", PARTS);
    c.part = "rim"; c.beginPath(); c.roundRect(-w * 1.06, -u * 0.8, w * 2.12, u * 0.36, u * 0.1); c.fillStyle = hd.rim ?? C.skin; c.fill();
    faceOn(c, hd, o, hd.aspect * 0.8, hd.faceY ?? 0.02, 0.9, C.skin, C.skin, g);
  },
  bowl(c, hd, o, C) {
    const u = o.hR, R = u * 1.12;
    c.part = "collar"; c.beginPath(); c.roundRect(-u * 0.72, u * 0.82, u * 1.44, u * 0.34, u * 0.15); c.fillStyle = hd.collar; c.fill();
    c.part = "water"; ell(c, 0, 0, R, R, hd.water);
    c.part = "bubble"; if (hd.bubbles !== false) for (const [x, y, r] of [[0.74, -0.42, 0.07], [0.62, -0.66, 0.05], [-0.8, 0.28, 0.05]]) ell(c, x * u, y * u, r * u, r * u, "#F8FCFB");
    c.save(); c.translate(0, u * 0.08); const f = PILOTS[hd.pilot.kind](c, hd, o, u, C); if (f) faceOn(c, hd, o, f.r, f.y ?? 0, f.s ?? 0.88, f.ground ?? C.skin, f.ground ?? C.skin); c.restore();
    c.part = "glint"; c.strokeStyle = "#FFFFFF"; c.lineWidth = u * 0.09; c.lineCap = "round"; c.beginPath(); c.arc(0, 0, R * 0.86, Math.PI * 1.12, Math.PI * 1.34); c.stroke();
  },
};

/** drawHead() for any kind of head */
export function drawAnyHead(c, x, y, hd, o = {}) {
  if (!hd.kind) return drawHead(c, x, y, hd, o);
  c.save(); c.translate(x, y); c.rotate((o.tilt ?? 0) * D2R);
  KINDS[hd.kind](c, hd, o, colours(hd, { hue: o.hue ?? hd.hue, sat: o.sat ?? 1 }));
  c.restore();
}
