/* word-art/motifs/tableware.js — cups, saucers, plates, steam: props more
   than one theme draws. Owned by the foundation (kitchen-drink may add). */

import { PAL, TAU, shape, ellipse, tube, ink, inkLine, glaze, curvePath } from "../kit.js";

/** A mug standing on y = base, centred on cx. o: { w, h, body, band, handle (1 right / -1 left), liquid } */
export function mug(c, cx, base, o = {}) {
  const w = o.w ?? 130, h = o.h ?? 120, body = o.body ?? PAL.cream, side = o.handle ?? 1;
  const x0 = cx - w / 2, x1 = cx + w / 2, top = base - h;
  tube(c, "mug-handle", body, [[cx + side * (w / 2 - 6), top + h * 0.22], [cx + side * (w / 2 + 34), top + h * 0.28], [cx + side * (w / 2 + 30), top + h * 0.7], [cx + side * (w / 2 - 6), top + h * 0.74]], 17);
  shape(c, "mug", body, () => {
    c.moveTo(x0, top); c.lineTo(x1, top);
    c.bezierCurveTo(x1, top + h * 0.6, x1 - 4, base - 4, x1 - 14, base);
    c.lineTo(x0 + 14, base); c.bezierCurveTo(x0 + 4, base - 4, x0, top + h * 0.6, x0, top); c.closePath();
  });
  if (o.band) shape(c, "mug-band", o.band, () => { c.moveTo(x0 + 1, top + h * 0.34); c.lineTo(x1 - 1, top + h * 0.34); c.lineTo(x1 - 2.5, top + h * 0.5); c.lineTo(x0 + 2.5, top + h * 0.5); c.closePath(); });
  ellipse(c, "mug-rim", PAL.white, cx, top, w / 2, 13);
  if (o.liquid) ellipse(c, "liquid", o.liquid, cx, top + 2, w / 2 - 8, 9);
  return { top, x0, x1 };
}

/** A saucer under something standing on y = base. */
export function saucer(c, cx, base, w = 210) {
  ellipse(c, "saucer", PAL.white, cx, base + 2, w / 2, 20);
  ellipse(c, "saucer-well", PAL.paper, cx, base - 1, w / 2 - 34, 10);
}

/** Steam: n wisps rising from (cx, y), drifting with the phase s.t (0…1). Loops cleanly. */
export function steam(c, s, cx, y, o = {}) {
  const n = o.n ?? 3, spread = o.spread ?? 34, rise = o.rise ?? 110, col = o.colour ?? PAL.cloud;
  for (let i = 0; i < n; i++) {
    const ph = (s.t + i / n) % 1, x = cx + (i - (n - 1) / 2) * spread, y0 = y - 8 - ph * 30, len = rise * (0.65 + 0.35 * Math.sin(ph * Math.PI));
    const sw = 10 * Math.sin(TAU * (ph + i * 0.3));
    const pts = [];
    for (let k = 0; k <= 4; k++) { const u = k / 4; pts.push([x + Math.sin(u * 5 + ph * TAU + i) * (9 + sw * u), y0 - u * len]); }
    tube(c, "steam" + i, col, pts, 9 * (1 - ph * 0.5));
  }
}

/** A round plate seen from slightly above, centred on (cx, cy). */
export function plate(c, cx, cy, rx = 140, ry = 46, rim = PAL.white, well = PAL.paper) {
  ellipse(c, "plate", rim, cx, cy, rx, ry);
  ellipse(c, "plate-well", well, cx, cy + 2, rx * 0.72, ry * 0.68);
}
