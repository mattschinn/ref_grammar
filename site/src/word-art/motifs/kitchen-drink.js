/* word-art/motifs/kitchen-drink.js — props for the kitchen-drink theme that
   other themes may reuse: a glass tumbler, an ice cube, a drop, a cut citrus
   half, a crescent moon, a sleepy "z", gas-ring flames. Owned by kitchen-drink. */

import { PAL, TAU, shape, ellipse, rrect, ink, inkLine, inkDot, rng } from "../kit.js";

/** A clear glass tumbler standing on y = base, centred on cx, tapering to the foot.
    o: { w (rim width), h, taper (px narrower at the foot, per side), liquid (colour), fill (0…1 of height), part,
         behind (fn(c, g): painted after the glass, before the liquid — e.g. a straw the liquid hides) }
    Paint order: glass, behind(), liquid, then the caller's contents (ice, straw), then glassRim(). Returns geometry. */
export function tumbler(c, cx, base, o = {}) {
  const w = o.w ?? 130, h = o.h ?? 220, tp = o.taper ?? 12, part = o.part ?? "glass";
  const top = base - h, x0 = cx - w / 2, x1 = cx + w / 2;
  const edgeX = (y, side) => cx + side * (w / 2 - tp * ((y - top) / h));   // the wall at height y
  shape(c, part, PAL.white, () => {
    c.moveTo(x0, top); c.lineTo(x1, top); c.lineTo(x1 - tp, base - 10);
    c.quadraticCurveTo(x1 - tp, base, x1 - tp - 10, base); c.lineTo(x0 + tp + 10, base); c.quadraticCurveTo(x0 + tp, base, x0 + tp, base - 10); c.closePath();
  });
  const g = { top, base, x0, x1, cx, edgeX, surf: null, w, h };
  if (o.behind) o.behind(c, g);
  if (o.liquid) {
    const fill = o.fill ?? 0.75, ly = base - 14 - (h - 24) * fill, i = 7, lb = base - 12;
    const L = (y) => edgeX(y, -1) + i, R = (y) => edgeX(y, 1) - i;
    shape(c, part + "-liquid", o.liquid, () => {
      c.moveTo(L(ly), ly); c.lineTo(R(ly), ly); c.lineTo(R(lb), lb - 6);
      c.quadraticCurveTo(R(lb), lb, R(lb) - 8, lb); c.lineTo(L(lb) + 8, lb); c.quadraticCurveTo(L(lb), lb, L(lb), lb - 6); c.closePath();
    });
    g.surf = { y: ly, rx: (R(ly) - L(ly)) / 2 };
  }
  return g;
}
/** The tumbler's liquid surface, rim and glints, painted after the contents. g = tumbler()'s return.
    o: { surface (colour of the liquid's top), part } */
export function glassRim(c, g, o = {}) {
  const part = o.part ?? "glass";
  if (g.surf && o.surface) ellipse(c, part + "-surface", o.surface, g.cx, g.surf.y, g.surf.rx, 7);
  ink(c, 1.4, () => { c.ellipse(g.cx, g.top, g.w / 2, 10, 0, 0, TAU); }, 0.85);
  inkLine(c, [[g.x0 + 15, g.top + 34], [g.x0 + 18, g.top + 96]], 2.2, 0.35);
  inkLine(c, [[g.x0 + 19, g.top + 110], [g.x0 + 20, g.top + 126]], 2.2, 0.35);
}

/** An ice cube centred at (x, y), side ~ s, turned by rot. */
export function iceCube(c, part, x, y, s = 34, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  rrect(c, part, PAL.white, -s / 2, -s / 2, s, s, s * 0.22);
  inkLine(c, [[-s * 0.28, -s * 0.1], [-s * 0.1, -s * 0.28]], 1.6, 0.45);
  c.restore();
}

/** A teardrop, point up, its round bottom centred at (x, y). */
export function drop(c, part, colour, x, y, r = 8) {
  shape(c, part, colour, () => {
    c.moveTo(x, y - r * 2.1);
    c.bezierCurveTo(x + r * 0.5, y - r * 1.2, x + r, y - r * 0.6, x + r, y);
    c.arc(x, y, r, 0, Math.PI);
    c.bezierCurveTo(x - r, y - r * 0.6, x - r * 0.5, y - r * 1.2, x, y - r * 2.1); c.closePath();
  });
}

/** An orange (or lime, lemon) cut in half, face to the viewer, centred at (cx, cy).
    o: { r, tilt (squash 0…1), part, peel, flesh } */
export function orangeHalf(c, cx, cy, o = {}) {
  const r = o.r ?? 56, k = o.tilt ?? 0.82, part = o.part ?? "orange";
  ellipse(c, part + "-peel", o.peel ?? PAL.orange, cx, cy, r, r * k);
  ellipse(c, part + "-pith", PAL.cream, cx - 2, cy - 2, r * 0.88, r * k * 0.88);
  ellipse(c, part + "-flesh", o.flesh ?? PAL.yolk, cx - 2, cy - 2, r * 0.78, r * k * 0.78);
  ink(c, 1.5, () => {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.2;
      c.moveTo(cx - 2 + Math.cos(a) * r * 0.1, cy - 2 + Math.sin(a) * r * k * 0.1);
      c.lineTo(cx - 2 + Math.cos(a) * r * 0.72, cy - 2 + Math.sin(a) * r * k * 0.72);
    }
  }, 0.7);
  const rr = rng(5);
  for (let i = 0; i < 5; i++) { const a = rr() * TAU, d = 0.3 + rr() * 0.3; inkDot(c, cx - 2 + Math.cos(a) * r * d, cy - 2 + Math.sin(a) * r * k * d, 1.6, 0.45); }
}

/** A crescent moon, horns to the right, its disc centred at (x, y), radius R. */
export function crescent(c, part, colour, x, y, R = 30, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  shape(c, part, colour, () => {
    c.arc(0, 0, R, Math.PI - 1.3, Math.PI + 1.3, false);
    c.arc(R * 0.5, 0, R * 1.232, -2.242, 2.242, true); c.closePath();
  });
  c.restore();
}

/** A sleepy "z" in graphite at (x, y), size k. */
export function zee(c, x, y, k = 16, alpha = 0.85) {
  ink(c, 2.4, () => { c.moveTo(x, y); c.lineTo(x + k, y); c.lineTo(x, y + k); c.lineTo(x + k, y + k); }, alpha);
}

/** Gas-ring flames along a row under a pan: n licks across cx ± rx at baseline cy, flickering per frame (seeded). o: { h } */
export function flames(c, s, cx, cy, rx, n = 7, o = {}) {
  const f = s.anim === "tap" ? s.f + 11 : s.f, r = rng(31 + f * 7), hgt = o.h ?? 30;
  for (let i = 0; i < n; i++) {
    const x = cx - rx + (2 * rx * (i + 0.5)) / n, hh = hgt * (0.7 + r() * 0.5), lean = (r() - 0.5) * 8;
    shape(c, "flame" + i, PAL.orange, () => {
      c.moveTo(x - 9, cy); c.quadraticCurveTo(x - 9, cy - hh * 0.5, x + lean, cy - hh); c.quadraticCurveTo(x + 9, cy - hh * 0.5, x + 9, cy); c.closePath();
    });
    shape(c, "flame-core" + i, PAL.yolk, () => {
      c.moveTo(x - 4, cy); c.quadraticCurveTo(x - 4, cy - hh * 0.3, x + lean * 0.5, cy - hh * 0.55); c.quadraticCurveTo(x + 4, cy - hh * 0.3, x + 4, cy); c.closePath();
    });
  }
}
