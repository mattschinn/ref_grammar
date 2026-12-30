/* word-art/motifs/sound-size.js — props for the "sound-size" theme: music
   notes, sound arcs, jagged noise, a pointing hand, a standing cast member,
   a pumpkin. Owned by the sound-size theme; other themes may import. */

import { HEADS } from "../../vendor/characters/lib/head.js";
import { PAL, TAU, shape, ellipse, circle, tube, ink, inkLine, inkDot, poly, head, rng, curvePath } from "../kit.js";
import { skinOf } from "./cast.js";

/** Where a cast head's mouth sits, for a head drawn at (x, y) with { hR, psi, tilt (deg) }. */
export function mouthAt(x, y, who, o = {}) {
  const hd = HEADS[who], hR = o.hR ?? 40, psi = o.psi ?? 0, tl = (o.tilt ?? 0) * Math.PI / 180;
  const lx = hR * hd.aspect * 0.98 * 0.96 * Math.sin(psi), ly = (-0.175 + hd.mouthDrop) * hR;
  return [x + lx * Math.cos(tl) - ly * Math.sin(tl), y + lx * Math.sin(tl) + ly * Math.cos(tl)];
}

/** An eighth note: a washed head at (x, y) with a graphite stem and flag. o: { r, colour, stem, flag, lean } */
export function note(c, part, x, y, o = {}) {
  const r = o.r ?? 14, col = o.colour ?? PAL.plum, st = o.stem ?? r * 3.4, lean = o.lean ?? 0;
  ellipse(c, part, col, x, y, r * 1.28, r * 0.95, -0.4);
  const sx = x + r * 1.08, top = y - st;
  ink(c, 2.8, () => {
    c.moveTo(sx, y - r * 0.25); c.lineTo(sx + lean, top);
    if (o.flag !== false) c.bezierCurveTo(sx + lean + r * 0.4, top + r * 1.1, sx + lean + r * 1.9, top + r * 1.3, sx + lean + r * 1.3, top + r * 2.7);
  });
}

/** Two beamed eighth notes: heads at (x, y) and (x + dx, y + dy). */
export function notePair(c, part, x, y, dx, dy, o = {}) {
  const r = o.r ?? 13, col = o.colour ?? PAL.blue, st = o.stem ?? r * 3.4;
  ellipse(c, part + "a", col, x, y, r * 1.28, r * 0.95, -0.4);
  ellipse(c, part + "b", col, x + dx, y + dy, r * 1.28, r * 0.95, -0.4);
  const ax = x + r * 1.08, bx = x + dx + r * 1.08, ta = y - st, tb = y + dy - st;
  ink(c, 2.8, () => { c.moveTo(ax, y - r * 0.25); c.lineTo(ax, ta); c.moveTo(bx, y + dy - r * 0.25); c.lineTo(bx, tb); });
  ink(c, 7, () => { c.moveTo(ax, ta + 2); c.lineTo(bx, tb + 2); });
}

/** Concentric sound arcs round (x, y), opening toward angle a. o: { n, r0, gap, span, width, colour, phase (0…1, outward drift), part } */
export function soundArcs(c, x, y, a, o = {}) {
  const n = o.n ?? 3, r0 = o.r0 ?? 36, gap = o.gap ?? 34, span = o.span ?? 0.6, w = o.width ?? 10, col = o.colour ?? PAL.sky, ph = o.phase ?? 0, part = o.part ?? "arc";
  for (let i = 0; i < n; i++) {
    const k = (i + ph) % n, r = r0 + k * gap, sp = span * (0.75 + 0.25 * (k / Math.max(1, n - 1))), pts = [];
    for (let j = 0; j <= 6; j++) { const u = a - sp + (2 * sp * j) / 6; pts.push([x + Math.cos(u) * r, y + Math.sin(u) * r]); }
    tube(c, part + i, col, pts, w * (1.1 - 0.45 * k / n));
  }
}

/** A jagged "noise" bolt: a zigzag tube from p0 to p1 with n teeth of height amp, jittered by seed. */
export function zig(c, part, p0, p1, o = {}) {
  const n = o.n ?? 6, amp = o.amp ?? 14, r = rng(o.seed ?? 1), pts = [];
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (let i = 0; i <= n; i++) {
    const u = i / n, side = i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * amp * (0.7 + r() * 0.6);
    pts.push([p0[0] + dx * u + nx * side + (r() - 0.5) * 4, p0[1] + dy * u + ny * side + (r() - 0.5) * 4]);
  }
  tube(c, part, o.colour ?? PAL.red, pts, o.width ?? 9, false);
}

/** A spiky starburst (a clang) centred on (x, y). */
export function spikes(c, part, x, y, r0, r1, o = {}) {
  const n = o.n ?? 9, r = rng(o.seed ?? 2), pts = [], rot = o.rot ?? 0;
  for (let i = 0; i < n * 2; i++) { const a = rot + (i / (n * 2)) * TAU, rr = i % 2 ? r0 : r1 * (0.82 + r() * 0.3); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  poly(c, part, o.colour ?? PAL.yolk, pts);
}

/** A pointing hand at (x, y): a fist with the index finger out along angle a. o: { r, colour, part } */
export function pointer(c, x, y, a, o = {}) {
  const r = o.r ?? 17, col = o.colour ?? PAL.skin, part = o.part ?? "hand";
  c.save(); c.translate(x, y); c.rotate(a);
  tube(c, part + "-finger", col, [[r * 0.4, -r * 0.3], [r * 2.05, -r * 0.34]], r * 0.66);
  shape(c, part, col, () => c.ellipse(0, 0.08 * r, r, r * 0.86, 0, 0, TAU));
  ink(c, 1.4, () => { c.moveTo(r * 0.55, r * 0.12); c.quadraticCurveTo(r * 0.75, r * 0.3, r * 0.55, r * 0.5); }, 0.6);
  c.restore();
}

/** A sleeved arm ending in a pointing hand: shoulder (sx, sy), then points; the last is the wrist. */
export function pointArm(c, sx, sy, pts, o = {}) {
  const all = [[sx, sy], ...pts], n = all.length, part = o.part ?? "arm";
  tube(c, part, o.sleeve ?? PAL.denim, all, o.width ?? 22);
  const [ax, ay] = all[n - 2], [bx, by] = all[n - 1];
  pointer(c, bx, by, o.a ?? Math.atan2(by - ay, bx - ax), { colour: o.hand ?? PAL.skin, part: part + "-hand", r: o.r });
}

/** A whole cast member standing with feet on y = footY, centred on x.
    o: { hR (46), shirt, pants, shoe, expression, psi, tilt, gazeX, blink, lean (upper-body x shift),
         feet: [[dx, dy], [dx, dy]] foot offsets (dy < 0 lifts), toe (1 right / -1 left), lift (head bob) }
    Returns { shoulderL, shoulderR, headX, headY, hR, skin, mouth }. Arms are the caller's. */
export function stander(c, x, footY, who = "Bun", o = {}) {
  const hR = o.hR ?? 46, k = hR / 46, shirt = o.shirt ?? PAL.denim, pants = o.pants ?? PAL.navy, shoe = o.shoe ?? PAL.coffee;
  const lean = o.lean ?? 0, toe = o.toe ?? 1, legL = 58 * k, hipY = footY - legL - 6 * k, shY = hipY - 78 * k;
  const cx = x + lean, headY = shY - hR * 0.8 + (o.lift ?? 0);
  const feet = o.feet ?? [[-14 * k, 0], [14 * k, 0]];
  feet.forEach(([fx, fy], i) => {
    const hx = x + (i ? 12 : -12) * k, foot = [x + fx, footY - 7 * k + fy];
    tube(c, "leg" + i, pants, [[hx, hipY - 10 * k], [lerpN(hx, foot[0], 0.5), lerpN(hipY, foot[1], 0.5)], foot], 22 * k);
    const tilt = o.tiptoe?.[i] ? 0.55 * toe : 0;
    ellipse(c, "shoe" + i, shoe, foot[0] + toe * 7 * k, foot[1] + 4 * k, 16 * k, 8.5 * k, tilt);
  });
  const w0 = 27 * k, w1 = 37 * k, b = hipY + 4 * k;
  shape(c, "torso", shirt, () => {
    c.moveTo(cx - w0, shY); c.quadraticCurveTo(cx, shY - 9 * k, cx + w0, shY);
    c.bezierCurveTo(cx + w1 + 8 * k, shY + 26 * k, x + w1 + 6 * k, b - 16 * k, x + w1, b);
    c.quadraticCurveTo(x, b + 10 * k, x - w1, b);
    c.bezierCurveTo(x - w1 - 6 * k, b - 16 * k, cx - w1 - 8 * k, shY + 26 * k, cx - w0, shY); c.closePath();
  });
  const ho = { hR, expression: o.expression ?? "content", psi: o.psi, tilt: o.tilt, gazeX: o.gazeX, blink: o.blink };
  head(c, cx, headY, who, ho);
  return { shoulderL: [cx - w0 - 3 * k, shY + 14 * k], shoulderR: [cx + w0 + 3 * k, shY + 14 * k], headX: cx, headY, hR, skin: skinOf(who), mouth: mouthAt(cx, headY, who, ho) };
}
const lerpN = (a, b, t) => a + (b - a) * t;

/** A round pumpkin sitting on y = base, centred on x, radius r (half its width). */
export function pumpkin(c, x, base, r, o = {}) {
  const col = o.colour ?? PAL.orange, deep = o.deep ?? PAL.carrot, h = r * 0.78, cy = base - h, p = o.part ?? "pk";
  ellipse(c, p + "-l", deep, x - r * 0.52, cy, r * 0.5, h * 0.96);
  ellipse(c, p + "-r", deep, x + r * 0.52, cy, r * 0.5, h * 0.96);
  ellipse(c, p + "-cl", col, x - r * 0.2, cy, r * 0.42, h);
  ellipse(c, p + "-cr", col, x + r * 0.2, cy, r * 0.42, h);
  ellipse(c, p + "-c", col, x, cy + h * 0.02, r * 0.3, h * 0.99);
  tube(c, p + "-stem", PAL.green, [[x - r * 0.02, cy - h * 0.88], [x + r * 0.02, cy - h * 1.12], [x + r * 0.12, cy - h * 1.26]], Math.max(5, r * 0.13));
  if (o.leaf !== false) {
    shape(c, p + "-leaf", PAL.leaf, () => { const lx = x + r * 0.08, ly = cy - h * 0.95; c.moveTo(lx, ly); c.bezierCurveTo(lx + r * 0.2, ly - r * 0.3, lx + r * 0.5, ly - r * 0.2, lx + r * 0.55, ly - r * 0.05); c.bezierCurveTo(lx + r * 0.4, ly + r * 0.05, lx + r * 0.18, ly + r * 0.05, lx, ly); c.closePath(); });
    if (r > 30) inkLine(c, [[x - r * 0.05, cy - h * 1.0], [x - r * 0.22, cy - h * 1.12], [x - r * 0.16, cy - h * 1.25], [x - r * 0.3, cy - h * 1.3]], Math.max(1.2, r * 0.014), 0.7);
  }
  if (r > 30) ink(c, Math.max(1, r * 0.012), () => { c.moveTo(x - r * 0.55, cy + h * 0.5); c.quadraticCurveTo(x - r * 0.7, cy + h * 0.2, x - r * 0.66, cy - h * 0.1); c.moveTo(x + r * 0.62, cy + h * 0.45); c.quadraticCurveTo(x + r * 0.74, cy + h * 0.15, x + r * 0.7, cy - h * 0.15); }, 0.45);
  return { top: cy - h, cy, h };
}
