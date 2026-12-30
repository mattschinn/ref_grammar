/* word-art/motifs/travel-work.js — props for the travel-work theme: a side-view
   car, coins and banknotes, a walking cast figure, a suitcase, a pencil.
   Owned by the travel-work theme; other themes may import. */

import { PAL, TAU, shape, ellipse, circle, rrect, poly, tube, glaze, ink, inkLine, inkDot, head } from "../kit.js";
import { arm, skinOf } from "./cast.js";

/** A friendly little car in side view, facing right, tyres on y = base, centred on cx.
    o: { body, w, spin (wheel turn, rad), bob (body lift), part (name prefix) } */
export function car(c, cx, base, o = {}) {
  const w = o.w ?? 290, k = w / 290, p = o.part ?? "car", col = o.body ?? PAL.tomato, bob = o.bob ?? 0;
  const L = cx - 145 * k, R = cx + 145 * k, y = (d) => base - bob - d * k, X = (d) => cx + d * k;
  shape(c, p, col, () => {
    c.moveTo(L + 14 * k, y(40)); c.lineTo(R - 14 * k, y(40));
    c.bezierCurveTo(R + 2 * k, y(44), R + 4 * k, y(86), R - 10 * k, y(104));
    c.bezierCurveTo(X(108), y(116), X(76), y(118), X(52), y(122));
    c.bezierCurveTo(X(36), y(168), X(18), y(186), X(-24), y(188));
    c.bezierCurveTo(X(-80), y(190), X(-102), y(178), X(-116), y(124));
    c.bezierCurveTo(X(-140), y(118), L - 2 * k, y(100), L + 2 * k, y(70));
    c.bezierCurveTo(L + 2 * k, y(50), L + 6 * k, y(40), L + 14 * k, y(40)); c.closePath();
  });
  // windows: back pane and front pane, split by the door pillar
  shape(c, p + "-glass", PAL.sky, () => {
    c.moveTo(X(-100), y(126)); c.bezierCurveTo(X(-90), y(166), X(-72), y(176), X(-36), y(177)); c.lineTo(X(-28), y(177)); c.lineTo(X(-28), y(126)); c.closePath();
    c.moveTo(X(-14), y(126)); c.lineTo(X(-14), y(177)); c.bezierCurveTo(X(14), y(176), X(26), y(160), X(38), y(126)); c.closePath();
  });
  inkLine(c, [[X(-80), y(168)], [X(-60), y(138)]], 1.6, 0.5);
  inkLine(c, [[X(4), y(170)], [X(20), y(140)]], 1.6, 0.5);
  // door seam, handle, a highlight edge
  ink(c, 1.8, () => { c.moveTo(X(-21), y(122)); c.lineTo(X(-21), y(50)); c.moveTo(X(-10), y(104)); c.lineTo(X(6), y(104)); }, 0.8);
  inkLine(c, [[L + 26 * k, y(96)], [X(-40), y(102)], [R - 30 * k, y(98)]], 1.4, 0.45);
  // lights and bumpers
  ellipse(c, p + "-lamp", PAL.butter, R - 14 * k, y(84), 9 * k, 12 * k);
  rrect(c, p + "-tail", PAL.red, L - 2 * k, y(92), 10 * k, 18 * k, 4 * k);
  rrect(c, p + "-bumper", PAL.grey, R - 26 * k, y(54), 34 * k, 13 * k, 6 * k);
  rrect(c, p + "-bumper-b", PAL.grey, L - 8 * k, y(54), 30 * k, 13 * k, 6 * k);
  // wheels (they don't bob)
  for (const [i, wx] of [[0, X(-82)], [1, X(86)]]) {
    const wy = base - 32 * k;
    circle(c, p + "-tyre" + i, PAL.night, wx, wy, 32 * k);
    circle(c, p + "-hub" + i, PAL.grey, wx, wy, 14 * k);
    const a = o.spin ?? 0;
    ink(c, 2, () => { for (let j = 0; j < 3; j++) { const b = a + j * TAU / 3; c.moveTo(wx + Math.cos(b) * 4 * k, wy + Math.sin(b) * 4 * k); c.lineTo(wx + Math.cos(b) * 12 * k, wy + Math.sin(b) * 12 * k); } }, 0.8);
  }
  return { L, R, top: y(188), exhaust: [L - 4 * k, base - 46 * k] };
}

/** A coin, face-on (flip 1) or turned edge-on (flip → 0). o: { part, colour } */
export function coin(c, x, y, r = 30, flip = 1, o = {}) {
  const p = o.part ?? "coin", col = o.colour ?? PAL.gold, f = Math.max(0.12, Math.abs(flip));
  ellipse(c, p, col, x, y, r * f, r);
  if (f > 0.4) {
    ink(c, 1.6, () => { c.ellipse(x, y, r * f * 0.72, r * 0.72, 0, 0, TAU); }, 0.55);
    // a little star stamp
    ink(c, 1.8, () => { for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + j * TAU / 5 * 2; const px = x + Math.cos(a) * r * 0.34 * f, py = y + Math.sin(a) * r * 0.34; j ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); }, 0.7);
  } else ink(c, 1.4, () => { c.moveTo(x, y - r * 0.8); c.lineTo(x, y + r * 0.8); }, 0.5);
}

/** A stack of coins seen from slightly above, bottom on y = base. */
export function coinStack(c, x, base, n = 4, r = 32, part = "stack") {
  for (let i = 0; i < n; i++) {
    const y = base - 10 - i * 13;
    shape(c, part + i, i % 2 ? PAL.gold : PAL.brass, () => { c.ellipse(x, y, r, r * 0.34, 0, 0, Math.PI); c.lineTo(x - r, y - 6); c.ellipse(x, y - 6, r, r * 0.34, 0, Math.PI, TAU); c.closePath(); });
  }
  const ty = base - 16 - (n - 1) * 13;
  ellipse(c, part + "-top", PAL.gold, x, ty, r, r * 0.34);
  ink(c, 1.4, () => { c.ellipse(x, ty, r * 0.66, r * 0.2, 0, 0, TAU); }, 0.5);
  return ty;
}

/** A banknote centred on (x, y), rotated by rot. */
export function banknote(c, x, y, w = 200, h = 104, rot = 0, part = "note") {
  c.save(); c.translate(x, y); c.rotate(rot);
  rrect(c, part, PAL.sage, -w / 2, -h / 2, w, h, 8);
  ink(c, 1.6, () => { c.roundRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 5); }, 0.5);
  ellipse(c, part + "-oval", PAL.mint, 0, 0, h * 0.3, h * 0.34);
  ink(c, 1.8, () => { c.arc(0, -4, h * 0.1, 0, TAU); c.moveTo(-h * 0.17, h * 0.24); c.quadraticCurveTo(0, h * 0.02, h * 0.17, h * 0.24); }, 0.7);
  for (const sx of [-1, 1]) { circle(c, part + "-c" + (sx > 0 ? "r" : "l"), PAL.leaf, sx * (w / 2 - 30), -h / 2 + 30, 13); circle(c, part + "-d" + (sx > 0 ? "r" : "l"), PAL.leaf, -sx * (w / 2 - 30), h / 2 - 30, 9); }
  c.restore();
}

/** A suitcase standing on y = base, centred on x. o: { w, h, colour, part } */
export function suitcase(c, x, base, o = {}) {
  const w = o.w ?? 70, h = o.h ?? 56, p = o.part ?? "case", col = o.colour ?? PAL.ochre;
  tube(c, p + "-handle", PAL.bark, [[x - w * 0.2, base - h + 2], [x - w * 0.18, base - h - 12], [x + w * 0.18, base - h - 12], [x + w * 0.2, base - h + 2]], 6, false);
  rrect(c, p, col, x - w / 2, base - h, w, h, 9);
  for (const sx of [-0.28, 0.28]) rrect(c, p + "-strap" + (sx > 0 ? "r" : "l"), PAL.bark, x + sx * w - 4, base - h, 8, h, 2);
  return { top: base - h - 12, handle: [x, base - h - 12] };
}

/** A walking cast member in side view, facing right (dir 1) or left (-1), feet on y = base.
    o: { hR, shirt, trousers, step (−1…1 leg swing), expression, psi, tilt, blink,
         armBack(g), armFront(g) — callbacks that draw arms behind / in front of the body } */
export function walker(c, x, base, who = "Bun", o = {}) {
  const hR = o.hR ?? 46, dir = o.dir ?? 1, st = o.step ?? 0, shirt = o.shirt ?? PAL.denim, legs = o.trousers ?? PAL.navy;
  const hip = base - 58, top = hip - 92, hy = top - hR * 0.55;
  const g = { hip, top, hy, hR, dir, x, shoulder: [x + dir * 4, top + 26], skin: skinOf(who) };
  const leg = (part, sw) => {
    const fx = x + dir * sw * 26, kx = x + dir * sw * 14 + dir * 6;
    tube(c, part, legs, [[x + dir * sw * 4, hip - 6], [kx, hip + 28], [fx, base - 12]], 22);
    ellipse(c, part + "-shoe", PAL.bark, fx + dir * 9, base - 7, 18, 9);
  };
  leg("leg-b", -st);
  if (o.armBack) o.armBack(g);
  shape(c, "torso", shirt, () => {
    c.moveTo(x - 30, top + 6); c.bezierCurveTo(x - 46, top + 30, x - 44, hip - 10, x - 34, hip + 4);
    c.lineTo(x + 34, hip + 4); c.bezierCurveTo(x + 44, hip - 10, x + 46, top + 30, x + 30, top + 6);
    c.bezierCurveTo(x + 14, top - 4, x - 14, top - 4, x - 30, top + 6); c.closePath();
  });
  leg("leg-f", st);
  head(c, x + dir * 4, hy, who, { hR, expression: o.expression ?? "content", psi: o.psi ?? dir * 0.9, tilt: o.tilt, blink: o.blink, gazeX: o.gazeX });
  if (o.armFront) o.armFront(g);
  return g;
}

/** A yellow pencil from its tip (x, y) back along angle a (radians), length len. */
export function pencil(c, x, y, a, len = 150, part = "pencil") {
  c.save(); c.translate(x, y); c.rotate(a);
  poly(c, part + "-wood", PAL.tan, [[0, 0], [30, -11], [30, 11]]);
  rrect(c, part, PAL.yolk, 28, -11, len - 52, 22, 3);
  rrect(c, part + "-band", PAL.steel, len - 26, -11, 10, 22, 2);
  rrect(c, part + "-rubber", PAL.pink, len - 18, -11, 18, 22, 7);
  inkDot(c, 3, 0, 3.4);
  ink(c, 1.3, () => { c.moveTo(32, 0); c.lineTo(len - 26, 0); }, 0.4);
  c.restore();
}
