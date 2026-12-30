/* word-art/motifs/home-hands.js — props for the "home-hands" theme: sparkles,
   hearts, sleep-z's, paw prints, a wrapped gift, a watering can. Owned by the
   home-hands theme; other themes may import. */

import { PAL, TAU, shape, ellipse, rrect, poly, tube, ink, inkLine, inkDot, glaze, curvePath } from "../kit.js";

/** Add a heart sub-path centred on (x, y), s = half-width. */
export function heartPath(c, x, y, s) {
  c.moveTo(x, y + s * 0.95);
  c.bezierCurveTo(x - s * 1.3, y + s * 0.05, x - s * 1.05, y - s * 1.05, x, y - s * 0.4);
  c.bezierCurveTo(x + s * 1.05, y - s * 1.05, x + s * 1.3, y + s * 0.05, x, y + s * 0.95);
  c.closePath();
}
export function heart(c, part, fill, x, y, s) { shape(c, part, fill, () => heartPath(c, x, y, s)); }

/** A painted four-point twinkle star at (x, y), radius r (0 = nothing). */
export function sparkle(c, part, x, y, r, fill = PAL.butter) {
  if (r <= 1) return;
  const k = r * 0.26;
  shape(c, part, fill, () => {
    c.moveTo(x, y - r); c.quadraticCurveTo(x + k, y - k, x + r, y); c.quadraticCurveTo(x + k, y + k, x, y + r);
    c.quadraticCurveTo(x - k, y + k, x - r, y); c.quadraticCurveTo(x - k, y - k, x, y - r); c.closePath();
  });
}

/** A drawn sleep "z" (a pencil mark, not type), size s, at (x, y). */
export function zMark(c, x, y, s, alpha = 0.9) {
  ink(c, 2.4, () => { c.moveTo(x - s / 2, y - s / 2); c.lineTo(x + s / 2, y - s / 2); c.lineTo(x - s / 2, y + s / 2); c.lineTo(x + s / 2, y + s / 2); }, alpha);
}

/** A graphite paw print at (x, y), size s, pointing along angle a (0 = up). */
export function pawPrint(c, x, y, s = 10, a = 0, alpha = 0.75) {
  const ca = Math.cos(a), sa = Math.sin(a), P = (dx, dy) => [x + dx * ca - dy * sa, y + dx * sa + dy * ca];
  const [px, py] = P(0, 0.25 * s); inkDot(c, px, py, s * 0.55, alpha);
  for (const [dx, dy] of [[-0.75, -0.55], [-0.26, -0.95], [0.26, -0.95], [0.75, -0.55]]) { const [tx, ty] = P(dx * s, dy * s); inkDot(c, tx, ty, s * 0.24, alpha); }
}

/** A wrapped gift box, base centred on (cx, base). o: { w, h, paper, ribbon, part, lid (lift of the lid) } */
export function gift(c, cx, base, o = {}) {
  const w = o.w ?? 110, h = o.h ?? 90, p = o.part ?? "gift", paper = o.paper ?? PAL.rose, rib = o.ribbon ?? PAL.butter;
  const x0 = cx - w / 2, top = base - h, lid = o.lid ?? 0;
  rrect(c, p, paper, x0 + 4, top + h * 0.2, w - 8, h * 0.8, 6);
  shape(c, p + "-rib", rib, () => c.rect(cx - w * 0.09, top + h * 0.2, w * 0.18, h * 0.8));
  rrect(c, p + "-lid", paper, x0 - 3, top - lid, w + 6, h * 0.24, 6);
  shape(c, p + "-lidrib", rib, () => c.rect(cx - w * 0.09, top - lid, w * 0.18, h * 0.24));
  // bow: two loops and a knot
  const by = top - lid;
  shape(c, p + "-bow", rib, () => {
    c.moveTo(cx, by); c.bezierCurveTo(cx - w * 0.42, by - h * 0.5, cx - w * 0.46, by + h * 0.05, cx, by);
    c.moveTo(cx, by); c.bezierCurveTo(cx + w * 0.42, by - h * 0.5, cx + w * 0.46, by + h * 0.05, cx, by);
  });
  ellipse(c, p + "-knot", rib, cx, by - 2, w * 0.08, h * 0.08);
}

/** A watering can standing on y = base, spout to the left. tip: tilt in radians (+ = pour). Returns the spout tip [x, y], with .handle (top of the handle). */
export function wateringCan(c, cx, base, o = {}) {
  const tip = o.tip ?? 0, col = o.colour ?? PAL.teal, p = o.part ?? "can";
  c.save(); c.translate(cx - 50, base); c.rotate(-tip); c.translate(50, 0);
  tube(c, p + "-handle", col, [[-18, -96], [10, -128], [44, -104], [44, -40]], 14);
  tube(c, p + "-spout", col, [[-40, -40], [-84, -82], [-100, -104]], 15, false);
  shape(c, p + "-rose", col, () => { c.ellipse(-104, -110, 14, 9, -0.75, 0, TAU); });
  shape(c, p, col, () => { c.moveTo(-46, -94); c.lineTo(46, -94); c.lineTo(52, 0); c.lineTo(-52, 0); c.closePath(); });
  ellipse(c, p + "-top", PAL.sea, 0, -94, 46, 9);
  c.restore();
  const a = -tip, P = (px, py) => { const dx = px + 50, dy = py; return [cx - 50 + dx * Math.cos(a) - dy * Math.sin(a), base + dx * Math.sin(a) + dy * Math.cos(a)]; };
  const out = P(-104, -110); out.handle = P(14, -126);
  return out;
}
