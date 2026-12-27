/* lib/contrast.js — keeps eyes, brows and mouths readable on any face.

   A feature is drawn in dark ink or, on dark paint, in a pale lifted-out mark.
   Which one is decided per feature from the colour actually under it (coat,
   patch, mask, iris), measured as a contrast ratio (WCAG: 1 = same, 21 = black
   on white; it asks at least 3 of graphics). INK and PALE are far enough apart
   that one of them always clears MIN_CONTRAST. No drawing calls here.       */

import { INK } from "./face.js";

export const PALE = "#FFF6E2";
/** the least contrast a feature may have with what is under it */
export const MIN_CONTRAST = 3.2;
/** ink is used down to this ratio; below it, pale marks read better */
const INK_FLOOR = 4.1;

const MEMO = new Map();
/** "#rrggbb", "#rgb" or "hsl(h s% l%)" to [r, g, b], 0…255 */
export function toRgb(c) {
  let v = MEMO.get(c); if (v) return v;
  if (c[0] === "#") { const h = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join("") : c.slice(1); v = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); }
  else {
    const [h, s, l] = c.match(/-?[\d.]+/g).map(Number), a = (s / 100) * Math.min(l / 100, 1 - l / 100);
    v = [0, 8, 4].map((n) => { const k = (n + (((h % 360) + 360) % 360) / 30) % 12; return 255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); });
  }
  if (MEMO.size > 2000) MEMO.clear(); MEMO.set(c, v); return v;
}
export const toHex = (v) => "#" + v.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
export const blend = (a, b, t) => { const A = toRgb(a), B = toRgb(b); return toHex(A.map((x, i) => x + (B[i] - x) * t)); };
export function luminance(c) {
  const [r, g, b] = toRgb(c).map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

/** How to draw a feature over `ground`: { pale (null = dark ink, else the light colour), ratio } */
export function markOn(ground) {
  const d = contrast(INK, ground);
  return d >= INK_FLOOR ? { pale: null, ratio: d } : { pale: PALE, ratio: contrast(PALE, ground) };
}
