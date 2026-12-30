/* word-art/motifs/mind.js — reusable props for the "mind" theme: thought
   clouds and their bubble trails, a lightbulb, a question mark and an
   exclamation mark as painted shapes, gears, a four-point sparkle, a
   thumbs-up hand, a jigsaw piece. Owned by the mind theme; others may import. */

import { PAL, INK, TAU, shape, circle, ellipse, rrect, tube, glaze, ink, inkLine, inkDot, burst, rng, clamp } from "../kit.js";

/* ------------------------------------------------------------ thought cloud */
/** Scalloped cloud outline round (cx, cy): n puffs on an ellipse, seeded wobble. */
export function cloudPath(c, cx, cy, rx, ry, n = 9, seed = 2, puff = 1.22) {
  const r = rng(seed), pts = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / n) * TAU + (r() - 0.5) * 0.18;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, a]);
  }
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    let a = (p[2] + q[2] + (i === n - 1 ? TAU : 0)) / 2;
    const k = puff + (r() - 0.5) * 0.12;
    c.quadraticCurveTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, q[0], q[1]);
  }
  c.closePath();
}

/** A thought cloud with its trail of shrinking bubbles. tail: [[x, y, r], …]
    from the cloud toward the thinker. o: { fill, seed, n, puff, show (0…1:
    how much of trail+cloud has appeared, for a pop-in), scale } */
export function thoughtCloud(c, part, cx, cy, rx, ry, tail = [], o = {}) {
  const fill = o.fill ?? PAL.white, show = o.show ?? 1, sc = o.scale ?? 1;
  const steps = tail.length + 1, upto = Math.round(show * steps);
  // the trail, smallest (nearest the head) first
  for (let i = tail.length - 1; i >= 0; i--) {
    if (tail.length - i > upto) continue;
    const [x, y, r] = tail[i];
    circle(c, `${part}-b${i}`, fill, x, y, r);
  }
  if (upto >= steps) shape(c, part, fill, () => cloudPath(c, cx, cy, rx * sc, ry * sc, o.n ?? 9, o.seed ?? 2, o.puff ?? 1.22));
  return upto >= steps;
}

/** A rounded speech bubble, box (x, y, w, h), its tail pointing to (tx, ty). */
export function speechBubble(c, part, x, y, w, h, tx, ty, fill = PAL.white) {
  const r = Math.min(w, h) * 0.32, bx = clamp(tx, x + r + 8, x + w - r - 22);
  shape(c, part, fill, () => {
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(bx + 20, y + h); c.quadraticCurveTo(bx + 10, y + h + (ty - y - h) * 0.5, tx, ty); c.quadraticCurveTo(bx + 2, y + h + 6, bx, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  });
}

/* --------------------------------------------------------------- lightbulb */
/** A lightbulb, bulb centred at (x, y), radius r. on: 0 (off) … 1 (lit), glow > 1 pops the rays. */
export function lightbulb(c, part, x, y, r, on = 1, o = {}) {
  const lit = on > 0.5;
  if (lit) glaze(c, part + "-glow", PAL.butter, 0.38 * Math.min(1, on), () => c.ellipse(x, y, r * (1.75 + 0.15 * (on - 1)), r * (1.75 + 0.15 * (on - 1)), 0, 0, TAU));
  shape(c, part, lit ? PAL.butter : PAL.cloud, () => {
    c.moveTo(x - r * 0.42, y + r * 1.25);
    c.bezierCurveTo(x - r * 0.48, y + r * 0.78, x - r * 1.0, y + r * 0.55, x - r * 1.0, y - r * 0.05);
    c.bezierCurveTo(x - r * 1.0, y - r * 0.62, x - r * 0.58, y - r * 1.0, x, y - r * 1.0);
    c.bezierCurveTo(x + r * 0.58, y - r * 1.0, x + r * 1.0, y - r * 0.62, x + r * 1.0, y - r * 0.05);
    c.bezierCurveTo(x + r * 1.0, y + r * 0.55, x + r * 0.48, y + r * 0.78, x + r * 0.42, y + r * 1.25);
    c.closePath();
  });
  if (lit) glaze(c, part + "-core", PAL.yolk, 0.4, () => c.ellipse(x, y - r * 0.05, r * 0.5, r * 0.45, 0, 0, TAU));
  // filament
  inkLine(c, [[x - r * 0.22, y + r * 1.2], [x - r * 0.25, y + r * 0.25], [x - r * 0.12, y + r * 0.05], [x, y + r * 0.22], [x + r * 0.12, y + r * 0.05], [x + r * 0.25, y + r * 0.25], [x + r * 0.22, y + r * 1.2]], 1.6, 0.8);
  // highlight
  inkLine(c, [[x - r * 0.68, y - r * 0.2], [x - r * 0.55, y - r * 0.6], [x - r * 0.25, y - r * 0.8]], 1.6, 0.5);
  rrect(c, part + "-base", PAL.steel, x - r * 0.48, y + r * 1.22, r * 0.96, r * 0.62, r * 0.12);
  ink(c, 1.6, () => { for (const k of [0.43, 0.63]) { c.moveTo(x - r * 0.46, y + r * (1.22 + k * 0.62 * 1.0)); c.lineTo(x + r * 0.46, y + r * (1.22 + k * 0.62 * 1.0 - 0.1)); } }, 0.7);
  ellipse(c, part + "-tip", PAL.slate, x, y + r * 1.9, r * 0.22, r * 0.12);
  if (lit && (o.rays ?? true)) burst(c, x, y - r * 0.1, r * (1.35 + 0.1 * (on - 1)), r * (1.75 + 0.3 * (on - 1)), 7, -Math.PI / 2 - 1.5, 3.0, 2.6);
}

/* ---------------------------------------------------- question, exclamation */
/** A painted question mark, centred at (x, y), height h. */
export function qmark(c, part, x, y, h, fill = PAL.plum, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const s = h / 100;
  tube(c, part, fill, [[-26 * s, -24 * s], [-20 * s, -42 * s], [0, -50 * s], [22 * s, -42 * s], [26 * s, -22 * s], [14 * s, -6 * s], [0, 4 * s], [0, 18 * s]], 15 * s);
  circle(c, part + "-dot", fill, 0, 40 * s, 9 * s);
  c.restore();
}
/** A painted exclamation mark, centred at (x, y), height h. */
export function exclaim(c, part, x, y, h, fill = PAL.red, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const s = h / 100;
  shape(c, part, fill, () => {
    c.moveTo(-11 * s, -46 * s); c.quadraticCurveTo(0, -54 * s, 11 * s, -46 * s);
    c.lineTo(5 * s, 18 * s); c.quadraticCurveTo(0, 23 * s, -5 * s, 18 * s); c.closePath();
  });
  circle(c, part + "-dot", fill, 0, 39 * s, 8.5 * s);
  c.restore();
}

/* ------------------------------------------------------------------- gears */
/** A gear at (x, y): outer radius r, n teeth, turned by rot (rad). A paper hub hole and pencil spokes. */
export function gear(c, part, x, y, r, n, rot = 0, fill = PAL.brass) {
  const ri = r * 0.8, tw = Math.PI / n;               // tooth half-pitch
  shape(c, part, fill, () => {
    for (let i = 0; i < n; i++) {
      const a = rot + i * 2 * tw;
      const pts = [[ri, a - tw * 0.5], [r, a - tw * 0.32], [r, a + tw * 0.32], [ri, a + tw * 0.5], [ri, a + tw * 1.5]];
      pts.forEach(([rr, aa], k) => {
        const X = x + Math.cos(aa) * rr, Y = y + Math.sin(aa) * rr;
        if (i === 0 && k === 0) c.moveTo(X, Y); else c.lineTo(X, Y);
      });
    }
    c.closePath();
  });
  circle(c, part + "-hub", PAL.paper, x, y, r * 0.24);
  ink(c, 1.5, () => { for (let k = 0; k < 3; k++) { const a = rot + k * TAU / 3 + 0.5; c.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3); c.lineTo(x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66); } }, 0.55);
}

/* ---------------------------------------------------------------- sparkle */
/** A four-point star, painted. */
export function sparkle(c, part, x, y, R, fill = PAL.gold, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const k = R * 0.16;
  shape(c, part, fill, () => {
    c.moveTo(0, -R); c.quadraticCurveTo(k, -k, R * 0.72, 0); c.quadraticCurveTo(k, k, 0, R);
    c.quadraticCurveTo(-k, k, -R * 0.72, 0); c.quadraticCurveTo(-k, -k, 0, -R); c.closePath();
  });
  c.restore();
}

/* -------------------------------------------------------------- thumbs up */
/** A thumbs-up fist centred at (x, y), size s (fist height); up = false turns it down. */
export function thumb(c, part, x, y, s, up = true, fill = PAL.skin, cuff = null) {
  c.save(); c.translate(x, y); if (!up) c.scale(1, -1);
  if (cuff) rrect(c, part + "-cuff", cuff, -s * 0.62, s * 0.42, s * 0.78, s * 0.42, s * 0.12);
  tube(c, part + "-thumb", fill, [[-s * 0.12, -s * 0.2], [-s * 0.16, -s * 0.62], [-s * 0.08, -s * 0.86]], s * 0.32);
  shape(c, part, fill, () => c.roundRect(-s * 0.5, -s * 0.38, s * 1.0, s * 0.86, s * 0.3));
  // finger creases
  ink(c, 1.4, () => { for (const k of [-0.08, 0.14, 0.34]) { c.moveTo(s * 0.18, s * k); c.lineTo(s * 0.5, s * k); } }, 0.6);
  c.restore();
}

/* ------------------------------------------------------------ jigsaw piece */
/** A jigsaw piece, top-left (x, y), side s: right "tab" | "hole" | "flat"; left likewise. */
export function puzzlePiece(c, part, fill, x, y, s, right = "tab", left = "flat") {
  const r = s * 0.19, A = Math.acos(-0.6);
  shape(c, part, fill, () => {
    c.moveTo(x, y); c.lineTo(x + s, y);
    if (right === "tab") { c.lineTo(x + s, y + s / 2 - r * 0.8); c.arc(x + s + r * 0.6, y + s / 2, r, -A, A, false); }
    else if (right === "hole") { c.lineTo(x + s, y + s / 2 - r * 0.8); c.arc(x + s - r * 0.6, y + s / 2, r, -(Math.PI - A), Math.PI - A, true); }
    c.lineTo(x + s, y + s); c.lineTo(x, y + s);
    if (left === "hole") { c.lineTo(x, y + s / 2 + r * 0.8); c.arc(x + r * 0.6, y + s / 2, r, A, -A, true); }
    else if (left === "tab") { c.lineTo(x, y + s / 2 + r * 0.8); c.arc(x - r * 0.6, y + s / 2, r, Math.PI - A, -(Math.PI - A), false); }
    c.closePath();
  });
}

export { INK };
