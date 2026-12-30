/* word-art/motifs/talking.js — props for the "talking" theme: speech
   bubbles, an open talking mouth, question / exclamation marks, a heart, a
   sweat drop, a phone and a paper plane. Owned by the talking theme.        */

import { HEADS } from "../../vendor/characters/lib/head.js";
import { PAL, INK, TAU, shape, ellipse, circle, tube, ink, inkDot, rng, wobblyRing, blobPath, curvePath } from "../kit.js";

/** Where a cast member's mouth sits for a head drawn at (x, y) with radius hR, turned psi. */
export function mouthAt(who, x, y, hR = 40, psi = 0) {
  const hd = HEADS[who], eyeRad = hR * hd.aspect * 0.98;
  return [x + Math.sin(psi) * eyeRad * 0.96, y + (-0.175 + hd.mouthDrop) * hR];
}

/** An open, talking mouth: a graphite D with a little tongue, over a head drawn
    with expression "neutral" (whose flat mouth line it covers). open 0…1; below
    0.08 nothing is drawn and the neutral mouth shows. Draw it after the head. */
export function talkMouth(c, who, x, y, hR, open = 1, psi = 0, part = "mouth") {
  if (open < 0.08) return;
  const [mx, my] = mouthAt(who, x, y, hR, psi);
  const w = hR * 0.38 * (0.7 + 0.3 * Math.cos(psi)), h = hR * (0.08 + 0.28 * open);
  shape(c, part, INK, () => {
    c.moveTo(mx - w / 2, my - hR * 0.02);
    c.quadraticCurveTo(mx, my - hR * 0.06, mx + w / 2, my - hR * 0.02);
    c.bezierCurveTo(mx + w / 2, my + h, mx - w / 2, my + h, mx - w / 2, my - hR * 0.02);
    c.closePath();
  });
  if (open > 0.4) ellipse(c, part + "-tongue", PAL.rose, mx + w * 0.05, my + h * 0.55, w * 0.25, h * 0.17);
}

/** A speech bubble: a wobbly oval round (cx, cy) with a tail pointing at (tx, ty). o: { fill, seed, wob, tailW } */
export function bubble(c, part, cx, cy, rx, ry, tx, ty, o = {}) {
  const pts = wobblyRing(cx, cy, rx, ry, o.wob ?? 0.04, 10, o.seed ?? 4);
  const a = Math.atan2(ty - cy, tx - cx), tw = o.tailW ?? 0.32;
  const ex = (d) => [cx + Math.cos(a + d) * rx * 0.8, cy + Math.sin(a + d) * ry * 0.8];
  const [ax, ay] = ex(-tw), [bx, by] = ex(tw);
  shape(c, part, o.fill ?? PAL.white, () => {
    blobPath(c, pts);
    c.moveTo(ax, ay); c.quadraticCurveTo((ax + tx) / 2 + 4, (ay + ty) / 2, tx, ty); c.quadraticCurveTo((bx + tx) / 2, (by + ty) / 2 - 2, bx, by); c.closePath();
  });
}

/** A chunky question mark, about `h` tall, its dot's centre at (x, y + h/2). */
export function qmark(c, part, x, y, h, colour = PAL.orange, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const k = h / 100;
  tube(c, part, colour, [[-24 * k, -26 * k], [-16 * k, -44 * k], [2 * k, -50 * k], [22 * k, -40 * k], [22 * k, -20 * k], [4 * k, -4 * k], [0, 14 * k]], 17 * k);
  circle(c, part + "-dot", colour, 0, 40 * k, 10 * k);
  c.restore();
}
/** A chunky exclamation mark, about `h` tall, centred on (x, y). */
export function bang(c, part, x, y, h, colour = PAL.red, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const k = h / 100;
  shape(c, part, colour, () => { c.moveTo(-13 * k, -50 * k); c.lineTo(13 * k, -50 * k); c.lineTo(6 * k, 18 * k); c.lineTo(-6 * k, 18 * k); c.closePath(); });
  circle(c, part + "-dot", colour, 0, 40 * k, 10 * k);
  c.restore();
}
/** A plump heart centred on (x, y), r ≈ half its width. */
export function heart(c, part, x, y, r, colour = PAL.rose) {
  shape(c, part, colour, () => {
    c.moveTo(x, y + r * 0.95);
    c.bezierCurveTo(x - r * 0.35, y + r * 0.62, x - r * 1.05, y + r * 0.2, x - r, y - r * 0.32);
    c.bezierCurveTo(x - r * 0.95, y - r * 0.95, x - r * 0.15, y - r * 1.0, x, y - r * 0.42);
    c.bezierCurveTo(x + r * 0.15, y - r * 1.0, x + r * 0.95, y - r * 0.95, x + r, y - r * 0.32);
    c.bezierCurveTo(x + r * 1.05, y + r * 0.2, x + r * 0.35, y + r * 0.62, x, y + r * 0.95);
    c.closePath();
  });
}
/** A sweat drop, point up, its round bottom centred on (x, y). */
export function sweat(c, part, x, y, r = 9, colour = PAL.sky) {
  shape(c, part, colour, () => { c.moveTo(x, y - r * 2.3); c.bezierCurveTo(x + r * 0.4, y - r * 1.2, x + r, y - r * 0.6, x + r, y); c.arc(x, y, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * 0.6, x - r * 0.4, y - r * 1.2, x, y - r * 2.3); c.closePath(); });
  ink(c, 1.4, () => { c.moveTo(x - r * 0.45, y - r * 0.1); c.quadraticCurveTo(x - r * 0.5, y + r * 0.4, x - r * 0.1, y + r * 0.6); }, 0.6);
}
/** A four-point sparkle in graphite at (x, y). */
export function twinkle(c, x, y, r, width = 2) {
  const k = r * 0.16;
  ink(c, width, () => { c.moveTo(x, y - r); c.quadraticCurveTo(x + k, y - k, x + r, y); c.quadraticCurveTo(x + k, y + k, x, y + r); c.quadraticCurveTo(x - k, y + k, x - r, y); c.quadraticCurveTo(x - k, y - k, x, y - r); c.closePath(); });
}

/** A phone, centred on (x, y), w × h, turned rot. o: { body, screen, part }.
    Calls o.onScreen(c, w, h) in the phone's local frame (origin at its centre) to draw on the screen. */
export function phone(c, x, y, w, h, rot = 0, o = {}) {
  const part = o.part ?? "phone";
  c.save(); c.translate(x, y); c.rotate(rot);
  shape(c, part, o.body ?? PAL.navy, () => c.roundRect(-w / 2, -h / 2, w, h, w * 0.16));
  shape(c, part + "-screen", o.screen ?? PAL.sky, () => c.roundRect(-w / 2 + w * 0.09, -h / 2 + h * 0.09, w * 0.82, h * 0.78, w * 0.06));
  ink(c, 3, () => { c.moveTo(-w * 0.1, -h / 2 + h * 0.045); c.lineTo(w * 0.1, -h / 2 + h * 0.045); });
  if (o.onScreen) o.onScreen(c, w, h);
  c.restore();
}

/** A folded paper plane flying toward angle rot (0 = right), centred on (x, y), `size` long. */
export function plane(c, part, x, y, size, rot = 0, colour = PAL.cream) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const k = size / 100;
  shape(c, part + "-far", PAL.tan, () => { c.moveTo(50 * k, 0); c.lineTo(-42 * k, -30 * k); c.lineTo(-24 * k, 2 * k); c.closePath(); });
  shape(c, part, colour, () => { c.moveTo(50 * k, 0); c.lineTo(-50 * k, 34 * k); c.lineTo(-30 * k, 6 * k); c.lineTo(-24 * k, 2 * k); c.closePath(); });
  ink(c, 1.8, () => { c.moveTo(50 * k, 0); c.lineTo(-30 * k, 6 * k); }, 0.7);
  c.restore();
}

/** Short graphite "sound" arcs fanning out from (x, y) toward angle a. */
export function soundArcs(c, x, y, a, n = 3, r0 = 14, gap = 11, spread = 0.7, width = 2.4) {
  ink(c, width, () => { for (let i = 0; i < n; i++) { const r = r0 + i * gap; c.moveTo(x + Math.cos(a - spread) * r, y + Math.sin(a - spread) * r); c.arc(x, y, r, a - spread, a + spread); } });
}

/** Curved motion lines (a wave or a beckon), as arcs round (x, y) from angle a0 to a1. */
export function swish(c, x, y, r, a0, a1, n = 2, gap = 12, width = 2.2) {
  ink(c, width, () => { for (let i = 0; i < n; i++) { const rr = r + i * gap; c.moveTo(x + Math.cos(a0) * rr, y + Math.sin(a0) * rr); c.arc(x, y, rr, a0, a1, a1 < a0); } }, 0.85);
}

/** An open hand with spread fingers at the wrist (x, y), fingers pointing along angle a.
    o: { r (palm size, default 20), colour, part, spread (finger fan, rad), curl (0…1: the fingertips bend round, up to 2.2 rad, away from the thumb’s turn), thumb (+1 / -1: which side the thumb is on), thumbA (its angle off the fingers, default 1.05), thumbL (its length × r), splay (finger bases’ spread across the palm, × r; small = side view) } */
export function openHand(c, x, y, a = -Math.PI / 2, o = {}) {
  const r = o.r ?? 20, col = o.colour ?? PAL.skin, part = o.part ?? "hand", spread = o.spread ?? 0.42, curl = o.curl ?? 0, th = o.thumb ?? 1;
  const ca = Math.cos(a), sa = Math.sin(a), P = (u, v) => [x + ca * u - sa * v, y + sa * u + ca * v];   // u along the fingers, v across
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const t = (i - 1.5) / 1.5, base = P(r * 0.95, t * r * (o.splay ?? 0.62)), fa = a + t * spread * 0.5, L = r * (0.95 - Math.abs(t) * 0.18);
    const mid = [base[0] + Math.cos(fa) * L * 0.55, base[1] + Math.sin(fa) * L * 0.55];
    const ka = fa - th * curl * 2.2, tip = [mid[0] + Math.cos(ka) * L * 0.5, mid[1] + Math.sin(ka) * L * 0.5];
    fingers.push([base, mid, tip]);
  }
  const tb = P(r * 0.45, -th * r * 0.75), tA = a - th * (o.thumbA ?? 1.05), tL = r * (o.thumbL ?? 0.75);
  tube(c, part, col, [tb, [tb[0] + Math.cos(tA) * tL, tb[1] + Math.sin(tA) * tL]], r * 0.46);
  for (const f of fingers) tube(c, part, col, f, r * 0.42);
  shape(c, part, col, () => { const [cx, cy] = P(r * 0.55, 0); c.ellipse(cx, cy, r * 0.75, r * 0.7, a, 0, TAU); });
}

/** An arm (sleeve tube) from (sx, sy) through pts, ending in an open hand. o: { sleeve, width, hand, part, r, spread, curl, thumb, thumbA, thumbL, splay, angle } */
export function armOpen(c, sx, sy, pts, o = {}) {
  const part = o.part ?? "arm", all = [[sx, sy], ...pts], n = all.length;
  tube(c, part, o.sleeve ?? PAL.denim, all, o.width ?? 24);
  const [ax, ay] = all[n - 2], [bx, by] = all[n - 1];
  openHand(c, bx, by, o.angle ?? Math.atan2(by - ay, bx - ax), { colour: o.hand, part: part + "-hand", r: o.r, spread: o.spread, curl: o.curl, thumb: o.thumb, thumbA: o.thumbA, thumbL: o.thumbL, splay: o.splay });
}

/** A graphite arrow along a smooth curve through pts, with a head at the last point. o: { width, head (size), alpha } */
export function arrow(c, pts, o = {}) {
  const w = o.width ?? 3, hs = o.head ?? 16, n = pts.length;
  const [ax, ay] = pts[n - 2], [bx, by] = pts[n - 1], a = Math.atan2(by - ay, bx - ax);
  ink(c, w, () => {
    curvePath(c, pts);
    c.moveTo(bx + Math.cos(a + 2.5) * hs, by + Math.sin(a + 2.5) * hs); c.lineTo(bx, by); c.lineTo(bx + Math.cos(a - 2.5) * hs, by + Math.sin(a - 2.5) * hs);
  }, o.alpha ?? 0.9);
}

/** A beckoning hand seen from the side, palm up, wrist at (x, y), reaching left (dir -1) or right (dir 1):
    a loose fist with the index finger out, crooking up by curl (0 straight … 1 hooked). o: { r, colour, part } */
export function crookHand(c, x, y, curl = 0, dir = -1, o = {}) {
  const r = o.r ?? 26, col = o.colour ?? PAL.skin, part = o.part ?? "hand";
  const fx = x + dir * r * 0.95, fy = y;
  shape(c, part + "-thumb", col, () => c.ellipse(fx - dir * r * 0.35, fy - r * 0.6, r * 0.5, r * 0.26, -dir * 0.3, 0, TAU));
  shape(c, part, col, () => c.ellipse(fx, fy, r * 0.95, r * 0.72, 0, 0, TAU));
  // the folded fingers
  ink(c, 1.8, () => { for (let k = 0; k < 3; k++) { const xx = fx + dir * (r * 0.05 + k * r * 0.22); c.moveTo(xx, fy + r * 0.05); c.quadraticCurveTo(xx + dir * r * 0.12, fy + r * 0.35, xx, fy + r * 0.6); } }, 0.6);
  // the index finger, out over the fist: two joints, bending up as it crooks
  const a1 = (dir < 0 ? Math.PI : 0) - dir * curl * 0.75, a2 = a1 - dir * curl * 1.6;
  const b = [fx + dir * r * 0.5, fy - r * 0.3], m = [b[0] + Math.cos(a1) * r * 0.85, b[1] + Math.sin(a1) * r * 0.85], t = [m[0] + Math.cos(a2) * r * 0.7, m[1] + Math.sin(a2) * r * 0.7];
  tube(c, part + "-index", col, [b, m, t], r * 0.46);
}

/** A pinch ("just a tiny bit"): a hand raised with the thumb and index finger almost
    touching, the tips at about pinchGap(x, y, r). gap in units. o: { r, colour, part } */
export function pinchHand(c, x, y, gap = 8, o = {}) {
  const r = o.r ?? 26, col = o.colour ?? PAL.skin, part = o.part ?? "hand";
  shape(c, part, col, () => c.ellipse(x, y - r * 0.15, r * 0.8, r * 0.78, 0.3, 0, TAU));
  ink(c, 1.8, () => { for (let k = 0; k < 3; k++) { const yy = y - r * 0.4 + k * r * 0.26; c.moveTo(x + r * 0.1, yy); c.quadraticCurveTo(x + r * 0.5, yy - r * 0.08, x + r * 0.62, yy + r * 0.08); } }, 0.6);
  // index finger above, thumb below, both pointing left, tips nearly touching
  tube(c, part + "-index", col, [[x - r * 0.3, y - r * 0.55], [x - r * 1.0, y - r * 0.78], [x - r * 1.62, y - r * 0.62 - gap / 2]], r * 0.44);
  tube(c, part + "-thumb", col, [[x - r * 0.3, y + r * 0.18], [x - r * 1.0, y + r * 0.08], [x - r * 1.58, y - r * 0.1 + gap / 2]], r * 0.48);
}
/** Where the pinch's fingertips nearly meet, for marks around the gap. */
export const pinchGap = (x, y, r = 26) => [x - r * 1.62, y - r * 0.36];

/** A stopwatch centred on (x, y), radius r. hand: angle of the hand (0 = up, clockwise, rad);
    wedge: [from, to] angles of a coloured slice of time (optional). o: { body, slice } */
export function stopwatch(c, x, y, r, hand = 0, wedge = null, o = {}) {
  rrectTop(c, x, y, r);
  ellipse(c, "watch", o.body ?? PAL.steel, x, y, r, r);
  ellipse(c, "watch-face", PAL.white, x, y, r * 0.8, r * 0.8);
  if (wedge) shape(c, "watch-slice", o.slice ?? PAL.orange, () => { c.moveTo(x, y); c.arc(x, y, r * 0.72, wedge[0] - Math.PI / 2, wedge[1] - Math.PI / 2); c.closePath(); });
  ink(c, 2, () => { for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, r0 = r * (k % 3 ? 0.7 : 0.62); c.moveTo(x + Math.sin(a) * r0, y - Math.cos(a) * r0); c.lineTo(x + Math.sin(a) * r * 0.78, y - Math.cos(a) * r * 0.78); } }, 0.7);
  ink(c, 3.4, () => { c.moveTo(x, y); c.lineTo(x + Math.sin(hand) * r * 0.66, y - Math.cos(hand) * r * 0.66); });
  inkDot(c, x, y, 4);
}
function rrectTop(c, x, y, r) {
  shape(c, "watch-crown", PAL.steel, () => c.roundRect(x - r * 0.14, y - r * 1.28, r * 0.28, r * 0.34, 3));
  shape(c, "watch-knob", PAL.slate, () => c.roundRect(x - r * 0.26, y - r * 1.42, r * 0.52, r * 0.18, 4));
}

/** Graphite dashes along a smooth curve through pts (a flight trail). */
export function dashes(c, pts, dash = 10, gapLen = 9, width = 2.2, alpha = 0.75) {
  // sample the curve as a polyline, then pen every other stretch
  const P = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < 16; k++) {
      const t = k / 16, t2 = t * t, t3 = t2 * t;
      const f = (a, b, cc, d) => 0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (-a + 3 * b - 3 * cc + d) * t3);
      P.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  P.push(pts[pts.length - 1]);
  ink(c, width, () => {
    let acc = 0, on = true;
    c.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length; i++) {
      const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); acc += d;
      if (on) c.lineTo(P[i][0], P[i][1]); else c.moveTo(P[i][0], P[i][1]);
      if (acc > (on ? dash : gapLen)) { acc = 0; on = !on; }
    }
  }, alpha);
}
