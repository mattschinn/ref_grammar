/* word-art/kit.js — the shared drawing kit for the picture-dictionary art.

   Every drawing is ordinary Canvas 2D calls on a 400 × 400 box (y down),
   replayed by the vendored pencil (graphite outlines) and wash (watercolour).
   This module is DOM-free, so Node can import the registry for build-time
   checks. The rules a drawing must follow are in ./README.md.

   Owned by the word-art foundation: subagents and theme files import from
   here and do not edit it. Add theme-specific props to motifs/<theme>.js. */

import { drawHead, HEADS } from "../vendor/characters/lib/head.js";

export const BOX = 400;
export const TAU = Math.PI * 2;
export const INK = "#2E2A26";          // graphite marks (any colour darker than lightness 33 draws as pencil)

/* Watercolour palette. Every wash colour stays above the graphite threshold
   (max + min channel ≥ 170), so it paints as colour with a pencil outline.
   `white` and `paper` are above lightness 90: RESERVED WHITE (the wash lifts
   paint there and adds none; the outline is still drawn): porcelain, snow,
   highlights. Anything you want tinted pale must stay at or below 90. */
export const PAL = {
  white: "#FDFBF4", paper: "#F7F3EA", cream: "#F4E7C9", butter: "#F3D57E", yolk: "#F2B840",
  ochre: "#DDA74A", toast: "#CF9254", crust: "#B57A45", wood: "#C49468", bark: "#9C7454",
  coffee: "#8E6447", caramel: "#D7A26A", tan: "#E3C29A", skin: "#F0CDA8", blush: "#F2A9A0",
  pink: "#F4C2C6", rose: "#E58E96", red: "#D85A4E", tomato: "#E46E4F", orange: "#EE9A4D",
  carrot: "#EC8A3E", peach: "#F5BE95", lime: "#C6DC7A", leaf: "#8DBF6A", green: "#6FA35A",
  sage: "#AFC6A0", mint: "#A8DCC0", teal: "#62AAA2", sea: "#9ED3D0", sky: "#A8CDEA",
  blue: "#6B98D0", denim: "#5B7FB3", navy: "#4D6A9A", lilac: "#BEADDA", plum: "#9478B5",
  grey: "#C3BFB7", stone: "#9C978F", steel: "#B5C4CF", slate: "#8A99A8", night: "#56628C",
  cloud: "#D9DEE7", snow: "#D8E2EC", gold: "#E9C25A", brass: "#CDA45A", milk: "#F0E8D4",
};

/* ------------------------------------------------------------- randomness */
/** A seeded generator: same seed, same drawing (so cached frames agree). */
export function rng(seed = 1) {
  let a = seed | 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
/** The frame's phase as a loop: 0…1 around a circle, for bobbing and swaying. */
export const wave = (s, cycles = 1, offset = 0) => Math.sin(TAU * (s.t * cycles + offset));

/* ------------------------------------------------------------ path pieces */
/** Closed smooth curve through points [[x, y], …] (Catmull-Rom → Bézier). */
export function blobPath(c, pts, tension = 1) {
  const n = pts.length; if (n < 3) return;
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n], k = tension / 6;
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]);
  }
  c.closePath();
}
/** Open smooth curve through points. */
export function curvePath(c, pts, tension = 1) {
  const n = pts.length; if (n < 2) return;
  c.moveTo(pts[0][0], pts[0][1]);
  if (n === 2) { c.lineTo(pts[1][0], pts[1][1]); return; }
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)], k = tension / 6;
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]);
  }
}
/** A wobbly circle-ish blob: n points round (cx, cy), radii jittered by `wob` (0…1), seeded. */
export function wobblyRing(cx, cy, rx, ry, wob = 0.06, n = 9, seed = 1, rot = 0) {
  const r = rng(seed), pts = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU, k = 1 + (r() * 2 - 1) * wob;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return pts;
}

/* --------------------------------------------------------- painted shapes
   Each call sets c.part (the paint and outline belong to that name; keep it
   the same across frames) and fills once.                                 */
/** A washed shape with a pencil outline. `path` adds sub-paths to the current path. */
export function shape(c, part, fill, path) {
  c.part = part; c.fillStyle = fill; c.globalAlpha = 1; c.tag = null;
  c.beginPath(); path(c); c.fill();
}
export function blob(c, part, fill, pts, tension = 1) { shape(c, part, fill, () => blobPath(c, pts, tension)); }
export function ellipse(c, part, fill, cx, cy, rx, ry, rot = 0) { shape(c, part, fill, () => c.ellipse(cx, cy, rx, ry, rot, 0, TAU)); }
export function circle(c, part, fill, cx, cy, r) { ellipse(c, part, fill, cx, cy, r, r); }
export function rrect(c, part, fill, x, y, w, h, r = 8) { shape(c, part, fill, () => c.roundRect(x, y, w, h, r)); }
export function poly(c, part, fill, pts) {
  shape(c, part, fill, () => { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); });
}
/** A fat light stroke, washed as round capsules with an outline (straws, handles, steam, stems). */
export function tube(c, part, colour, pts, width, smooth = true) {
  c.part = part; c.strokeStyle = colour; c.lineWidth = width; c.lineCap = "round"; c.lineJoin = "round"; c.globalAlpha = 1; c.tag = null;
  c.beginPath(); smooth ? curvePath(c, pts) : (c.moveTo(pts[0][0], pts[0][1]), pts.slice(1).forEach((p) => c.lineTo(p[0], p[1]))); c.stroke();
}
/** Colour only, no outline: a soft glaze (shading, glow, a puddle, a blush). alpha 0.2…0.6. */
export function glaze(c, part, fill, alpha, path) {
  c.save(); c.part = part; c.fillStyle = fill; c.globalAlpha = alpha; c.tag = "tone";
  c.beginPath(); path(c); c.fill(); c.restore(); c.tag = null; c.globalAlpha = 1;
}

/* ---------------------------------------------------------- graphite marks */
/** Pencil lines: details, creases, hatching, motion lines, scribbled "writing". */
export function ink(c, width, path, alpha = 1) {
  c.part = "ink"; c.strokeStyle = INK; c.lineWidth = width; c.lineCap = "round"; c.lineJoin = "round"; c.globalAlpha = alpha; c.tag = null;
  c.beginPath(); path(c); c.stroke(); c.globalAlpha = 1;
}
export function inkLine(c, pts, width = 2.2, alpha = 1) { ink(c, width, () => curvePath(c, pts), alpha); }
/** Solid graphite (pupils, seeds, a dot). */
export function inkDot(c, x, y, r, alpha = 1) {
  c.part = "ink"; c.fillStyle = INK; c.globalAlpha = alpha; c.tag = null;
  c.beginPath(); c.ellipse(x, y, r, r, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
}
/** Parallel hatching inside a box, at an angle: shading by pencil. */
export function hatch(c, x, y, w, h, gap = 7, angle = -0.8, width = 1.2, alpha = 0.55) {
  const ca = Math.cos(angle), sa = Math.sin(angle), L = Math.hypot(w, h);
  ink(c, width, () => {
    for (let d = -L; d <= L; d += gap) {
      const cx = x + w / 2 + d * -sa, cy = y + h / 2 + d * ca;
      const x0 = clamp(cx - ca * L, x, x + w), y0 = clamp(cy - sa * L, y, y + h), x1 = clamp(cx + ca * L, x, x + w), y1 = clamp(cy + sa * L, y, y + h);
      if (Math.hypot(x1 - x0, y1 - y0) > 3) { c.moveTo(x0, y0); c.lineTo(x1, y1); }
    }
  }, alpha);
}
/** Little motion/emphasis ticks radiating from (cx, cy). */
export function burst(c, cx, cy, r0, r1, n = 6, a0 = 0, spread = TAU, width = 2.4) {
  ink(c, width, () => {
    for (let i = 0; i < n; i++) { const a = a0 + (n === 1 ? 0 : spread * i / (spread >= TAU ? n : n - 1)); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); }
  });
}
/** Scribbled lines standing in for writing (the pencil can't set type). */
export function scribble(c, x, y, w, rows = 3, gap = 14, seed = 3, width = 1.8) {
  const r = rng(seed);
  ink(c, width, () => {
    for (let i = 0; i < rows; i++) {
      const yy = y + i * gap, ww = w * (i === rows - 1 ? 0.55 + r() * 0.2 : 0.85 + r() * 0.15);
      c.moveTo(x, yy);
      for (let xx = x; xx < x + ww; xx += 9) c.quadraticCurveTo(xx + 2.5, yy - 3 - r() * 2, xx + 4.5, yy + (r() - 0.5) * 2), c.quadraticCurveTo(xx + 7, yy + 3, xx + 9, yy);
    }
  }, 0.8);
}

/* ------------------------------------------------------------- characters */
/** The cast's animal heads (vendored character lab): Mabel (cat), Bun (bunny),
    Pip (round ears), Biscuit (floppy ears), Ollie (no ears).
    o: { hR (radius, default 40), expression ("neutral" | "content" | "resolute"
    | "resigned" | "pondering" | "beaming"), psi (turn, rad), tilt (deg), gazeX (−1…1),
    blink (0 open … 0.16), hue, sat }. Sets part "head" itself. */
export function head(c, x, y, who = "Bun", o = {}) {
  c.save(); c.part = "head"; c.tag = null; c.globalAlpha = 1;
  drawHead(c, x, y, HEADS[who], { hR: 40, expression: "neutral", ...o });
  c.restore();
}
export const CAST = Object.keys(HEADS);
