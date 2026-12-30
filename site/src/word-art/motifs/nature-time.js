/* word-art/motifs/nature-time.js — sky and time props for the nature-time
   theme: sun, moon, cloud, raindrops, puddle, hills, star, clock face,
   calendar page. Owned by the nature-time theme; other themes may import. */

import { PAL, INK, TAU, shape, ellipse, circle, rrect, poly, tube, glaze, ink, inkLine, inkDot, rng, wobblyRing, blobPath } from "../kit.js";

/** A sun: a disc with tube rays. o: { rays (count), len, spin (rad), disc, ray, part, face (true: a sleepy smile) } */
export function sun(c, x, y, r, o = {}) {
  const n = o.rays ?? 10, len = o.len ?? r * 0.55, spin = o.spin ?? 0, part = o.part ?? "sun";
  for (let i = 0; i < n; i++) {
    const a = spin + (i / n) * TAU, r0 = r * 1.22, r1 = r0 + len * (i % 2 ? 0.7 : 1);
    tube(c, part + "-ray" + i, o.ray ?? PAL.butter, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], Math.max(6, r * 0.16));
  }
  circle(c, part, o.disc ?? PAL.yolk, x, y, r);
  if (o.face) {
    if (o.face === "awake") { inkDot(c, x - r * 0.33, y - r * 0.1, r * 0.08); inkDot(c, x + r * 0.33, y - r * 0.1, r * 0.08); }
    else ink(c, 2.4, () => { for (const ex of [-0.33, 0.33]) { c.moveTo(x + (ex - 0.14) * r, y - r * 0.08); c.quadraticCurveTo(x + ex * r, y + r * 0.04, x + (ex + 0.14) * r, y - r * 0.08); } });
    ink(c, 2.4, () => { c.arc(x, y + r * 0.18, r * 0.3, 0.35, Math.PI - 0.35); });
    glaze(c, part + "-cheek", PAL.blush, 0.45, () => { c.ellipse(x - r * 0.55, y + r * 0.2, r * 0.16, r * 0.1, 0, 0, TAU); c.ellipse(x + r * 0.55, y + r * 0.2, r * 0.16, r * 0.1, 0, 0, TAU); });
  }
}

/** A crescent moon, horns pointing right by default. o: { thin (width at the middle as a fraction of r, 0.2…0.7), rot, colour, part } */
export function crescent(c, x, y, r, o = {}) {
  const thin = o.thin ?? 0.4, rot = o.rot ?? 0, part = o.part ?? "moon", k = -(1 - thin) * r / 0.75;
  c.save(); c.translate(x, y); c.rotate(rot);
  shape(c, part, o.colour ?? PAL.butter, () => {
    c.arc(0, 0, r, Math.PI * 0.5, Math.PI * 1.5, false);          // outer (left) rim
    c.bezierCurveTo(k, -r * 0.6, k, r * 0.6, 0, r);   // inner rim
    c.closePath();
  });
  c.restore();
}

/** A full moon with soft craters. */
export function fullMoon(c, x, y, r, o = {}) {
  const part = o.part ?? "moon";
  glaze(c, part + "-glow", o.glow ?? PAL.butter, 0.25, () => c.ellipse(x, y, r * 1.45, r * 1.45, 0, 0, TAU));
  circle(c, part, o.colour ?? PAL.cream, x, y, r);
  glaze(c, part + "-craters", PAL.tan, 0.45, () => {
    c.ellipse(x - r * 0.3, y - r * 0.2, r * 0.2, r * 0.17, 0, 0, TAU);
    c.ellipse(x + r * 0.32, y + r * 0.25, r * 0.15, r * 0.13, 0, 0, TAU);
    c.ellipse(x + r * 0.15, y - r * 0.45, r * 0.09, r * 0.08, 0, 0, TAU);
  });
}

/** A puffy cloud centred on (x, y), w wide. One outline (same part + colour merges). o: { colour, part, seed, flat } */
export function cloud(c, x, y, w, o = {}) {
  const part = o.part ?? "cloud", col = o.colour ?? PAL.cloud, r = rng(o.seed ?? 4), h = w * 0.42;
  const puffs = [[-0.36, 0.12, 0.2], [-0.15, -0.1, 0.27], [0.12, -0.18, 0.3], [0.34, 0.02, 0.22], [0, 0.14, 0.26]];
  shape(c, part, col, () => {
    for (const [px, py, pr] of puffs) {
      const k = 1 + (r() - 0.5) * 0.12;
      c.moveTo(x + px * w + pr * w * k, y + py * h * 1.6);
      c.ellipse(x + px * w, y + py * h * 1.6, pr * w * k, pr * w * k * 0.85, 0, 0, TAU);
    }
  });
  if (o.shade !== false) glaze(c, part + "-belly", o.shadeColour ?? PAL.slate, 0.28, () => c.ellipse(x, y + h * 0.42, w * 0.38, h * 0.16, 0, 0, TAU));
}

/** A teardrop, point up, bottom centre at (x, y), size r (bottom radius). */
export function drop(c, part, x, y, r, colour = PAL.sky, tilt = 0) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  shape(c, part, colour, () => {
    c.moveTo(0, -r * 2.6);
    c.bezierCurveTo(r * 0.35, -r * 1.7, r, -r * 1.2, r, -r * 0.1);
    c.arc(0, -r * 0.1, r, 0, Math.PI, false);
    c.bezierCurveTo(-r, -r * 1.2, -r * 0.35, -r * 1.7, 0, -r * 2.6);
    c.closePath();
  });
  c.restore();
}

/** Rain falling from y0 to y1 across [x0, x1]: drops at phase t (0…1), looping. o: { n, r, colour, seed, slant, part } */
export function rain(c, t, x0, x1, y0, y1, o = {}) {
  const n = o.n ?? 9, r = rng(o.seed ?? 11), dr = o.r ?? 7, slant = o.slant ?? 0.12, span = y1 - y0;
  const hits = [];
  for (let i = 0; i < n; i++) {
    const bx = x0 + (x1 - x0) * ((i + 0.5) / n) + (r() - 0.5) * 18, ph = (t + r()) % 1;
    const y = y0 + ph * span, x = bx - (y - y0) * slant;
    drop(c, (o.part ?? "rain") + i, x, y, dr, o.colour ?? PAL.sky, slant);
    hits.push([bx - span * slant, ph]);
  }
  return hits;   // where each drop will land, and its phase
}

/** A puddle at (x, y): a pale glaze with pencil rim, plus ripple rings at phases. ripples: [[x, phase], …] */
export function puddle(c, x, y, rx, ry, ripples = [], o = {}) {
  shape(c, o.part ?? "puddle", o.colour ?? PAL.sky, () => blobPath(c, wobblyRing(x, y, rx, ry, 0.08, 10, o.seed ?? 5)));
  glaze(c, (o.part ?? "puddle") + "-shine", PAL.white, 0.5, () => c.ellipse(x - rx * 0.3, y - ry * 0.25, rx * 0.3, ry * 0.18, 0, 0, TAU));
  for (const [px, ph] of ripples) {
    if (ph < 0 || ph > 1) continue;
    const rr = 6 + ph * 34;
    ink(c, 1.6, () => { c.ellipse(px, y, rr, rr * ry / rx * 0.9, 0, 0, TAU); }, 0.75 * (1 - ph * 0.7));
  }
}

/** A splash crown: little droplets thrown up from (x, y). k: 0…1 size. */
export function splash(c, part, x, y, k = 1, colour = PAL.sky) {
  for (const [dx, dy, rr] of [[-14, -10, 3.4], [-6, -18, 3], [6, -18, 3], [14, -10, 3.4]]) circle(c, part, colour, x + dx * k, y + dy * k, rr * (0.6 + k * 0.4));
}

/** Rolling hills: back and front layers, top edge from a few points. */
export function hill(c, part, colour, pts, base = 376) {
  shape(c, part, colour, () => {
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], mx = (ax + bx) / 2;
      c.bezierCurveTo(mx, ay, mx, by, bx, by);
    }
    const [lx, ly] = pts[pts.length - 1], fx = pts[0][0];
    c.lineTo(lx, base - 10); c.quadraticCurveTo(lx, base, lx - 10, base); c.lineTo(fx + 10, base); c.quadraticCurveTo(fx, base, fx, base - 10); c.closePath();
  });
}

/** A four-point twinkle star. k scales the long rays (twinkle). */
export function sparkle(c, part, x, y, r, k = 1, colour = PAL.gold) {
  const L = r * k, s = r * 0.28;
  poly(c, part, colour, [[x, y - L], [x + s, y - s], [x + L, y], [x + s, y + s], [x, y + L], [x - s, y + s], [x - L, y], [x - s, y - s]]);
}

/** A clock face at (x, y) radius r; hands at hour h (0…12) and minute m (0…60). o: { rim, face, part } */
export function clockFace(c, x, y, r, h = 3, m = 0, o = {}) {
  const part = o.part ?? "clock";
  circle(c, part + "-rim", o.rim ?? PAL.red, x, y, r);
  circle(c, part, o.face ?? PAL.white, x, y, r * 0.84);
  ink(c, 2.4, () => {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU, r0 = r * (i % 3 ? 0.72 : 0.64), r1 = r * 0.78;
      c.moveTo(x + Math.sin(a) * r0, y - Math.cos(a) * r0); c.lineTo(x + Math.sin(a) * r1, y - Math.cos(a) * r1);
    }
  });
  const ah = ((h % 12) + m / 60) / 12 * TAU, am = (m / 60) * TAU;
  ink(c, 5, () => { c.moveTo(x, y); c.lineTo(x + Math.sin(ah) * r * 0.42, y - Math.cos(ah) * r * 0.42); });
  ink(c, 3.4, () => { c.moveTo(x, y); c.lineTo(x + Math.sin(am) * r * 0.62, y - Math.cos(am) * r * 0.62); });
  inkDot(c, x, y, 5);
}

/** A wall-calendar page, top-left (x, y), w × h: header band, two rings, a grid
    of day cells (pencil boxes). Returns { cells: [[cx, cy], …], cw, ch, gridTop }. o: { header, cols, rows, part, blank } */
export function calendarPage(c, x, y, w, h, o = {}) {
  const part = o.part ?? "calendar", cols = o.cols ?? 5, rows = o.rows ?? 4, hh = h * 0.24;
  rrect(c, part, o.page ?? PAL.white, x, y, w, h, 10);
  shape(c, part + "-head", o.header ?? PAL.red, () => { c.roundRect(x, y, w, hh, [10, 10, 0, 0]); });
  for (const fx of [0.3, 0.7]) tube(c, part + "-ring" + fx, PAL.steel, [[x + w * fx, y - 14], [x + w * fx, y + 12]], 9);
  const pad = w * 0.08, gw = w - pad * 2, gTop = y + hh + pad * 0.8, gh = h - hh - pad * 1.6;
  const cw = gw / cols, ch = gh / rows, cells = [];
  if (!o.blank) ink(c, 1.3, () => {
    for (let i = 0; i <= cols; i++) { c.moveTo(x + pad + i * cw, gTop); c.lineTo(x + pad + i * cw, gTop + gh); }
    for (let j = 0; j <= rows; j++) { c.moveTo(x + pad, gTop + j * ch); c.lineTo(x + pad + gw, gTop + j * ch); }
  }, 0.55);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) cells.push([x + pad + (i + 0.5) * cw, gTop + (j + 0.5) * ch]);
  return { cells, cw, ch, gridTop: gTop };
}

/** Pencil tally marks: n strokes in gates of five, starting at (x, y), height h. */
export function tally(c, x, y, n, h = 40, gap = 12, width = 3) {
  ink(c, width, () => {
    let cx = x;
    for (let i = 0; i < n; i++) {
      const inGate = i % 5;
      if (inGate === 4) { c.moveTo(cx - gap * 4 - 4, y + h * 0.75); c.lineTo(cx + 2, y + h * 0.2); cx += gap * 1.2; continue; }
      c.moveTo(cx, y + (inGate % 2) * 2); c.lineTo(cx + 1.5, y + h);
      cx += gap;
    }
  });
}

/** A snowflake: a small pencil asterisk. */
export function flake(c, x, y, r, rot = 0, alpha = 0.8) {
  ink(c, 1.6, () => { for (let i = 0; i < 3; i++) { const a = rot + (i / 3) * Math.PI; c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } }, alpha);
}
