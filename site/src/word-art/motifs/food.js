/* word-art/motifs/food.js — props the "food" theme draws more than once:
   bread slices, apples, cutlery, candles, chairs, tables, sandwiches.
   Owned by the food theme; other themes may import. */

import { PAL, TAU, shape, blob, ellipse, circle, rrect, poly, tube, ink, inkLine, inkDot, glaze, rng, wobblyRing, blobPath } from "../kit.js";

/** A slice of bread/toast, face on, its top edge at y = top, centred on cx.
    o: { w, h, rot, crust, face, part, butter } */
export function breadSlice(c, cx, top, o = {}) {
  const w = o.w ?? 100, h = o.h ?? 130, part = o.part ?? "slice";
  const P = [[-0.42, 0.5], [-0.2, 0.52], [0.2, 0.52], [0.42, 0.5], [0.42, -0.1], [0.5, -0.28], [0.45, -0.45], [0.2, -0.52], [0, -0.45], [-0.2, -0.52], [-0.45, -0.45], [-0.5, -0.28], [-0.42, -0.1]];
  c.save(); c.translate(cx, top + h / 2); c.rotate(o.rot ?? 0);
  const at = (k, dy = 0) => P.map(([x, y]) => [x * w * k, y * h * k + dy]);
  blob(c, part, o.crust ?? PAL.crust, at(1), 0.9);
  blob(c, part + "-face", o.face ?? PAL.caramel, at(0.82, 3), 0.9);
  const r = rng(o.seed ?? 5);
  for (let i = 0; i < 7; i++) inkDot(c, (r() - 0.5) * w * 0.6, (r() - 0.45) * h * 0.55, 1.3 + r(), 0.4);
  if (o.butter) { c.rotate(-0.12); rrect(c, part + "-butter", PAL.butter, -w * 0.2, -h * 0.12, w * 0.4, h * 0.22, 6); }
  c.restore();
}

/** An apple centred at (cx, cy), radius r. o: { colour, part, leaf (false: none), bite } */
export function apple(c, cx, cy, r = 40, o = {}) {
  const part = o.part ?? "apple", col = o.colour ?? PAL.red;
  tube(c, part + "-stem", PAL.bark, [[cx, cy - r * 0.62], [cx + r * 0.05, cy - r * 0.95], [cx + r * 0.16, cy - r * 1.15]], r * 0.14);
  blob(c, part, col, [[cx, cy - r * 0.66], [cx + r * 0.55, cy - r * 0.95], [cx + r, cy - r * 0.35], [cx + r * 0.85, cy + r * 0.55], [cx + r * 0.35, cy + r * 0.92], [cx, cy + r * 0.8], [cx - r * 0.35, cy + r * 0.92], [cx - r * 0.85, cy + r * 0.55], [cx - r, cy - r * 0.35], [cx - r * 0.55, cy - r * 0.95]]);
  if (o.leaf !== false) blob(c, part + "-leaf", PAL.leaf, [[cx + r * 0.1, cy - r * 0.98], [cx + r * 0.45, cy - r * 1.28], [cx + r * 0.85, cy - r * 1.2], [cx + r * 0.5, cy - r * 0.95]]);
  glaze(c, part + "-shine", PAL.white, 0.5, () => c.ellipse(cx - r * 0.48, cy - r * 0.3, r * 0.14, r * 0.26, 0.4, 0, TAU));
}

/** A fork lying tines-up, from (x, y0) handle end to (x, y1) tines end, seen from above. */
export function fork(c, x, y0, y1, o = {}) {
  const part = o.part ?? "fork", col = o.colour ?? PAL.steel, w = o.w ?? 12;
  const dir = Math.sign(y1 - y0) || -1, L = Math.abs(y1 - y0);
  tube(c, part, col, [[x, y0], [x, y0 + dir * L * 0.62]], w, false);
  shape(c, part + "-head", col, () => {
    const yb = y0 + dir * L * 0.58, yt = y0 + dir * L;
    c.moveTo(x - 4, yb); c.bezierCurveTo(x - w * 1.3, yb + dir * 12, x - w * 1.4, yb + dir * 22, x - w * 1.4, yt);
    c.lineTo(x + w * 1.4, yt); c.bezierCurveTo(x + w * 1.4, yb + dir * 22, x + w * 1.3, yb + dir * 12, x + 4, yb); c.closePath();
  });
  ink(c, 2, () => { const yt = y0 + dir * L, yc = yt - dir * L * 0.2; for (const k of [-0.47, 0.47]) { c.moveTo(x + k * w, yt); c.lineTo(x + k * w, yc); } });
}

/** A table knife from (x, y0) handle end to (x, y1) blade tip. */
export function knife(c, x, y0, y1, o = {}) {
  const part = o.part ?? "knife", col = o.colour ?? PAL.steel, w = o.w ?? 13;
  const dir = Math.sign(y1 - y0) || -1, L = Math.abs(y1 - y0), ym = y0 + dir * L * 0.45;
  tube(c, part + "-handle", o.handle ?? col, [[x, y0], [x, ym]], w, false);
  shape(c, part, col, () => {
    c.moveTo(x - w * 0.5, ym); c.lineTo(x - w * 0.5, y1 - dir * 8); c.quadraticCurveTo(x - w * 0.4, y1, x + w * 0.3, y1);
    c.bezierCurveTo(x + w * 0.9, y1 - dir * L * 0.2, x + w * 0.75, ym, x + w * 0.5, ym); c.closePath();
  });
}

/** A spoon from handle end (x, y0) to bowl end (x, y1). */
export function spoon(c, x, y0, y1, o = {}) {
  const part = o.part ?? "spoon", col = o.colour ?? PAL.steel, dir = Math.sign(y1 - y0) || -1, L = Math.abs(y1 - y0);
  tube(c, part + "-handle", col, [[x, y0], [x, y1 - dir * L * 0.25]], o.w ?? 10, false);
  ellipse(c, part, col, x, y1 - dir * L * 0.14, 15, L * 0.16);
}

/** A candle in a brass holder standing on y = base. f: flicker frame (0…n). */
export function candle(c, cx, base, f = 0, o = {}) {
  const h = o.h ?? 120, w = o.w ?? 30, wax = o.wax ?? PAL.cream, p = o.part ?? "candle";
  const top = base - 22 - h;
  const fl = [[0, 1], [-2.5, 0.92], [2.5, 1.06], [-1, 0.97]][f % 4];
  glaze(c, p + "-glow", PAL.gold, 0.28 + 0.05 * (f % 2), () => c.ellipse(cx, top - 26, 46 + 3 * (f % 3), 52, 0, 0, TAU));
  ellipse(c, p + "-dish", PAL.brass, cx, base - 6, w * 1.35, 9);
  rrect(c, p + "-cup", PAL.brass, cx - w * 0.75, base - 24, w * 1.5, 18, 6);
  rrect(c, p, wax, cx - w / 2, top, w, h + 4, 5);
  blob(c, p + "-drip", wax, [[cx - w / 2, top + 2], [cx - w / 2 - 3, top + 26], [cx - w / 2 + 4, top + 30], [cx - w / 2 + 6, top + 6]]);
  inkLine(c, [[cx, top + 1], [cx + 1, top - 9]], 2);
  blob(c, p + "-flame", PAL.yolk, [[cx + fl[0], top - 10 - 36 * fl[1]], [cx + 9, top - 22], [cx + 6, top - 9], [cx, top - 5], [cx - 6, top - 9], [cx - 9, top - 22]]);
  blob(c, p + "-flame-in", PAL.orange, [[cx + fl[0] * 0.5, top - 12 - 16 * fl[1]], [cx + 4, top - 14], [cx, top - 9], [cx - 4, top - 14]]);
}

/** A side-on chair facing `face` (1: seat to the right of the back, i.e. facing right). Seat top at y = seat, legs to y = floor. */
export function chair(c, x, seat, floor, face = 1, o = {}) {
  const p = o.part ?? "chair", col = o.colour ?? PAL.wood, sw = o.w ?? 74, back = o.back ?? 120;
  const bx = x - face * sw / 2, fx = x + face * sw / 2;
  tube(c, p + "-legs", col, [[bx, seat], [bx, floor]], 11, false);
  tube(c, p + "-legf", col, [[fx - face * 4, seat], [fx - face * 4, floor]], 11, false);
  tube(c, p + "-rung", col, [[bx, floor - 40], [fx - face * 4, floor - 40]], 7, false);
  rrect(c, p + "-back", col, bx - 7, seat - back, 14, back + 6, 6);
  rrect(c, p + "-rail", col, Math.min(bx, bx + face * 34) - 3, seat - back + 6, 40, 18, 7);
  rrect(c, p + "-seat", o.cushion ?? col, Math.min(bx, fx) - 6, seat - 6, sw + 12, 16, 6);
}

/** Tablecloth draped over a table top: top edge band from x0…x1 at y, hanging down `drop`, with a scalloped hem. */
export function tablecloth(c, x0, x1, y, drop, o = {}) {
  const p = o.part ?? "cloth", col = o.colour ?? PAL.white, n = o.scallops ?? 7;
  shape(c, p, col, () => {
    c.moveTo(x0 - 4, y); c.lineTo(x1 + 4, y); c.lineTo(x1 + 8, y + drop);
    const w = (x1 - x0 + 16) / n;
    for (let i = 0; i < n; i++) { const xa = x1 + 8 - i * w; c.quadraticCurveTo(xa - w / 2, y + drop + 13, xa - w, y + drop); }
    c.closePath();
  });
  if (o.check) ink(c, 1.3, () => { for (let xx = x0 + 18; xx < x1; xx += 26) { c.moveTo(xx, y + 4); c.lineTo(xx + (xx - (x0 + x1) / 2) * 0.03, y + drop - 2); } }, 0.45);
  ink(c, 1.6, () => { for (const k of [0.28, 0.72]) { const xx = x0 + (x1 - x0) * k; c.moveTo(xx, y + 6); c.quadraticCurveTo(xx + 3, y + drop * 0.6, xx - 1, y + drop - 4); } }, 0.5);
}

/** A triangle sandwich standing on its long edge, face on, centred at (cx, base). */
export function sandwich(c, cx, base, w = 110, o = {}) {
  const p = o.part ?? "sandwich", h = w * 0.78;
  const tri = (dx, dy, k) => [[cx - w / 2 * k + dx, base + dy], [cx + w / 2 * k + dx, base + dy], [cx + dx + w * 0.08, base - h * k + dy]];
  poly(c, p + "-back", PAL.crust, tri(8, -6, 1));
  poly(c, p + "-fill", o.filling ?? PAL.leaf, tri(4, -2, 1.02));
  poly(c, p, PAL.crust, tri(0, 0, 1));
  poly(c, p + "-crumb", PAL.cream, [[cx - w / 2 + 12, base - 6], [cx + w / 2 - 12, base - 6], [cx + w * 0.08, base - h + 16]]);
}
