/* lib/parts-herps.js — warts, gills, spines, beards, casques, turret eyes. */

import { solid, oval } from "./parts.js";
import { at3, hull, clearOfHead } from "./parts-birds.js";

const D2R = Math.PI / 180;
/* a spike from a base of half width w round (x, y), pointing along (dx, dy) */
const spike = (x, y, dx, dy, w) => { const L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w; return [x + nx, y + ny, x + dx, y + dy, x - nx, y - ny]; };
/* fixed places for bumps, clear of the eyes and the mouth: [lon, y, size] */
const BUMPS = [[-14, -0.72, 0.9], [12, -0.6, 1.1], [-6, -0.42, 0.8], [38, -0.3, 0.9], [-40, -0.24, 1.1], [58, -0.02, 1.2], [-60, -0.04, 1], [62, 0.32, 0.8], [-66, 0.34, 1], [88, -0.4, 1.1], [-90, -0.36, 1.1], [100, 0.12, 1], [-102, 0.16, 1.1], [130, -0.3, 1.1], [-134, -0.3, 1], [165, 0, 1.2], [180, -0.5, 1], [-160, 0.3, 1]];

export const HERP_PARTS = {
  /* { size, colour } */
  warts: { layer: "skin", draw(c, g, p) { const name = c.part; BUMPS.forEach(([lon, y, s], i) => { const q = g.surf(lon, y, 0.98); if (q.depth < 0.1) return; const r = (p.size ?? 0.075) * s * g.hR; c.part = name + "." + i; solid(c, oval(q.x, q.y, r * (0.5 + 0.5 * q.depth), r, 0, 14), p.colour); }); } },
  /* two nostrils: { y, lon } */
  nostrils: { layer: "face", draw(c, g, p) { const name = c.part; for (const m of [1, -1]) { const q = g.surf(m * (p.lon ?? 6), p.y ?? 0.08); if (q.depth < 0.15) continue; c.part = name + m; solid(c, oval(q.x, q.y, 0.028 * g.hR, 0.036 * g.hR, 0, 10), p.colour ?? "#4A423C"); } } },
  /* the front of the head drawn out into a snout; seen in profile, one outline with the head: { len, y, h, w } */
  snout: { layer: "back", draw(c, g, p) { const R = g.rxA / g.hR * 0.8, y = p.y ?? 0.26, h = p.h ?? 0.44, w = p.w ?? 0.5, P = []; for (const [f, k] of [[0, 1], [0.2 + (p.len ?? 0.32) * 0.7, 0.8], [0.2 + (p.len ?? 0.32), 0.45]]) for (let i = 0; i < 12; i++) { const a = i * 30 * D2R; P.push(at3(g, R + f, w * k * Math.cos(a), y + h * k * Math.sin(a))); } const q = clearOfHead(g, hull(P)); if (q) { c.part = "head"; solid(c, q, p.colour ?? g.C.skin); } } },
  /* an axolotl's plumes, three a side, swept back: { len, w, colour } */
  gills: { layer: "back", draw(c, g, p) {
    const name = c.part, L = p.len ?? 0.62, w = p.w ?? 0.13, X = g.hRx / g.hR;
    for (const m of [1, -1]) for (const [i, y, up] of [[0, -0.36, 0.62], [1, -0.02, 0.22], [2, 0.3, -0.16]]) {
      const l = L * (i === 2 ? 0.86 : 1), t0 = Math.abs(g.sP), f = -0.1 - 0.55 * t0, [x0, y0] = at3(g, f, m * X * 0.72, y), [x1, y1] = at3(g, f - l * (0.75 + 0.6 * t0), m * (X * 0.9 + l), y - up), dx = x1 - x0, dy = y1 - y0, D = Math.hypot(dx, dy) || 1, nx = -dy / D, ny = dx / D, A = [], B = [];
      for (let k = 0; k <= 10; k++) { const t = k / 10, r = w * g.hR * (k % 2 ? 1.25 : 0.72) * (t > 0.86 ? 0.5 : 1), b = Math.sin(t * Math.PI) * 0.06 * g.hR; A.push(x0 + dx * t + nx * r, y0 + dy * t + ny * r - b); B.unshift(x0 + dx * t - nx * r, y0 + dy * t - ny * r - b); }
      c.part = name + m + "." + i; solid(c, [...A, x1 + dx / D * w * g.hR, y1 + dy / D * w * g.hR, ...B], p.colour);
    } } },
  /* a row of points over the crown from brow to nape: { from, to (degrees from straight up, + forward), n, len, w, colour } */
  spines: { layer: "back", draw(c, g, p) { const name = c.part, n = p.n ?? 7, R = g.hRx * 0.92 / g.hR; for (let i = 0; i < n; i++) { const a = ((p.from ?? 35) + ((p.to ?? -100) - (p.from ?? 35)) * i / (n - 1)) * D2R, l = (p.len ?? 0.3) * (0.7 + 0.3 * Math.sin(Math.PI * (i + 0.5) / n)), [x, y] = at3(g, Math.sin(a) * R * 0.9, 0, -Math.cos(a) * 0.9), [x1, y1] = at3(g, Math.sin(a - 0.25) * (R + l), 0, -Math.cos(a - 0.25) * (0.98 + l)); c.part = name + "." + i; solid(c, spike(x, y, x1 - x, y1 - y, (p.w ?? 0.13) * g.hR), p.colour); } } },
  /* spikes standing out round the jaw and cheeks: { from, to (degrees round from the crown), n, len, w, colour } */
  jawSpikes: { layer: "back", draw(c, g, p) { const name = c.part, n = p.n ?? 6; for (const m of [1, -1]) for (let i = 0; i < n; i++) { const a = ((p.from ?? 90) + ((p.to ?? 172) - (p.from ?? 90)) * i / Math.max(1, n - 1)) * D2R, x = m * Math.sin(a), y = -Math.cos(a), l = (p.len ?? 0.24) * g.hR; c.part = name + m + "." + i; solid(c, spike(x * g.rxA * 0.9, y * g.hR * 0.9, x * (g.rxA * 0.1 + l), y * (g.hR * 0.1 + l), (p.w ?? 0.13) * g.hR), p.colour); } } },
  /* a chameleon's helmet: { h, back } one outline with the head */
  casque: { layer: "back", draw(c, g, p) { const h = p.h ?? 0.5, R = g.hRx * 0.92 / g.hR, P = []; for (const [f, v, w] of [[0.55, -0.7, 0.3], [-0.1, -0.95 - h * 0.62, 0.12], [-(p.back ?? 0.5), -0.98 - h, 0.05], [-R * 0.92, -0.2, 0.4], [0, -0.3, 0.8]]) for (const u of [-w, w]) P.push(at3(g, f, u, v)); c.part = "head"; solid(c, hull(P), p.colour ?? g.C.skin); } },
  /* raised cones for the eyes to sit on: { lon, y, r, colour } */
  turrets: { layer: "face", draw(c, g, p) { const name = c.part; for (const m of [1, -1]) { const q = g.surf(m * p.lon, p.y ?? -0.175, 1.02); if (q.depth < -0.25) continue; const r = (p.r ?? 0.27) * g.hR; [[1, p.colour], [0.68, p.inner ?? p.colour]].forEach(([k, col], i) => { const P = oval(q.x, q.y, r * k * (0.55 + 0.45 * Math.max(0, q.depth)), r * k, 0, 24); c.part = name + m + "." + i; solid(c, P, col); g.marks.push([P, col]); }); } } },
  /* points over each eye: horns (one, long) or lashes (several, short): { lon, y, n, len, w, colour } */
  brows: { layer: "back", draw(c, g, p) { const name = c.part, n = p.n ?? 1; for (const m of [1, -1]) for (let i = 0; i < n; i++) { const o = i - (n - 1) / 2, q = g.surf(m * (p.lon + o * (p.gap ?? 9)), p.y ?? -0.7, 1); if (q.depth < -0.3) continue; const l = (p.len ?? 0.4) * g.hR, a = (m * (p.lean ?? 16) + m * o * 12) * D2R; c.part = name + m + "." + i; solid(c, spike(q.x, q.y, Math.sin(a) * l, -Math.cos(a) * l, (p.w ?? 0.14) * g.hR), p.colour); } } },
  /* a flap of skin under the chin: { len, w, colour } */
  dewlap: { layer: "back", draw(c, g, p) { if (g.cP < -0.2) return; const l = p.len ?? 0.4, P = []; for (const [f, v, u] of [[0.75, 0.6, 0.2], [0.6, 1 + l * 0.8, 0.14], [0.3, 1 + l, 0.16], [-0.2, 0.9, 0.3]]) for (const m of [-1, 1]) P.push(at3(g, f, m * u * (p.w ?? 1), v)); solid(c, hull(P), p.colour); } },
  /* a tongue, below the mouth line: { y, side, colour } */
  tongue: { layer: "face", draw(c, g, p) { const q = g.surf(p.lon ?? 8, p.y ?? 0.36, 0.98); if (q.depth < 0.1) return; const r = 0.12 * g.hR; solid(c, oval(q.x, q.y + r * 1.1, r * (0.5 + 0.5 * q.depth), r * 1.5, -8, 20), p.colour); } },
};
