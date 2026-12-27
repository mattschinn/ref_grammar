/* lib/parts-birds.js — bills, crests, combs, wattles and pompoms.

   A bird's bill is a run of rings along the way the head points: [forward, top,
   bottom, half width], in head half-heights. Each pair of neighbours is filled
   as one convex shape, so it is a wedge in profile and foreshortens properly
   when it faces the camera. Shapes of one colour and part share an outline.  */

import { solid } from "./parts.js";

const TAU = Math.PI * 2, D2R = Math.PI / 180;

/** the convex hull of [[x, y], …] as a flat polygon */
export function hull(P) {
  const S = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), X = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (L) => { const h = []; for (const p of L) { while (h.length > 1 && X(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  return [...half(S), ...half(S.reverse())].flat();
}
/** forward f, sideways u, height v (head half-heights, from the head's centre) → px as the head is turned */
export const at3 = (g, f, u, v) => [(f * g.sP + u * g.cP) * g.hR, v * g.hR];
/** once the head has turned past profile, only what stands clear of it shows: returns null when nothing does */
export function clearOfHead(g, P) {
  if (g.cP >= 0) return P;
  let out = false; const o = P.slice();
  for (let i = 0; i < P.length; i += 2) { const e = g.rxA * 0.98 * Math.sqrt(Math.max(0, 1 - (P[i + 1] / g.hR) ** 2)), s = Math.sign(g.sP) || 1; if (P[i] * s > e + g.hR * 0.02) out = true; else o[i] = s * e; }
  return out ? o : null;
}
const BILLS = {
  cone:    [[-0.12, -0.17, 0.21, 0.24], [0.4, 0.07, 0.13, 0.02]],
  fine:    [[-0.12, -0.12, 0.17, 0.17], [0.46, 0.06, 0.1, 0.015]],
  dagger:  [[-0.12, -0.18, 0.22, 0.24], [0.3, -0.07, 0.2, 0.14], [0.6, 0.1, 0.16, 0.02]],
  hook:    [[-0.14, -0.22, 0.14, 0.23], [0.14, -0.21, 0.18, 0.19], [0.28, -0.06, 0.28, 0.12], [0.3, 0.2, 0.38, 0.03]],
  flat:    [[-0.14, -0.15, 0.14, 0.24], [0.24, 0.02, 0.2, 0.25], [0.5, 0.11, 0.28, 0.31], [0.6, 0.17, 0.29, 0.22]],
  wedge:   [[-0.12, -0.34, 0.34, 0.27], [0.1, -0.3, 0.33, 0.24], [0.24, -0.2, 0.3, 0.2], [0.37, -0.08, 0.27, 0.15], [0.5, 0.1, 0.22, 0.04]],
  huge:    [[-0.14, -0.3, 0.2, 0.25], [0.32, -0.3, 0.24, 0.25], [0.72, -0.14, 0.33, 0.23], [0.94, 0.06, 0.42, 0.18], [1.04, 0.32, 0.5, 0.06]],
  crook:   [[-0.14, -0.17, 0.13, 0.19], [0.22, -0.13, 0.17, 0.17], [0.4, 0.02, 0.36, 0.14], [0.42, 0.34, 0.5, 0.05]],
  pelican: [[-0.14, -0.14, 0.08, 0.24], [0.65, 0.1, 0.24, 0.22], [1.24, 0.34, 0.46, 0.17], [1.32, 0.42, 0.55, 0.07]],
  owl:     [[-0.12, -0.18, 0.14, 0.14], [0.1, -0.12, 0.2, 0.13], [0.14, 0.12, 0.28, 0.02]],
};
const KITE = { cone: 1, fine: 1, dagger: 1, wedge: 1, owl: 1 };        // these are a kite from the front, the rest are round
const kite = (g, R, [f, t, b, w], s, y) => [[0, t], [w, t + (b - t) * 0.36], [0, b], [-w, t + (b - t) * 0.36]].map(([u, v]) => at3(g, R + f * s, u * s, y + v * s));
const ring = (g, R, [f, t, b, w], s, y) => Array.from({ length: 14 }, (_, i) => { const a = TAU * i / 14; return at3(g, R + f * s, w * s * Math.cos(a), y + s * ((t + b) / 2 + (b - t) / 2 * Math.sin(a))); });
/* a leaf from (x0, y0) to (x1, y1), w px wide; tip 0 round … 1 pointed */
function leaf(x0, y0, x1, y1, w, tip = 0.4) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, N = 9, A = [], B = [];
  for (let i = 0; i <= N; i++) { const t = i / N, r = Math.min(1, 0.55 + t), k = w / 2 * (tip > 0.99 ? Math.max(0, 1 - t) : r * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.5 * (1 - tip)) / (1 - 0.5 * (1 - tip))) ** (2 - tip)))); A.push([x0 + dx * t + nx * k, y0 + dy * t + ny * k]); B.push([x0 + dx * t - nx * k, y0 + dy * t - ny * k]); }
  return [...A, ...B.reverse()].flat();
}

export const BIRD_PARTS = {
  /* { shape (a BILLS name), size, y, colour, tip (colour of the end), tipAt (first ring that has it),
       base (colour of the first stretch), pouch (a pelican's, colour), knob (a swan's, colour) } */
  bill: { layer: "front", draw(c, g, p) {
    const S = BILLS[p.shape ?? "cone"], s = p.size ?? 1, y = p.y ?? 0.06, R = g.rxA / g.hR * Math.sqrt(1 - y * y) * 0.96, name = c.part, R0 = S.map((q) => (KITE[p.shape ?? "cone"] ? kite : ring)(g, R, q, s, y));
    const fill = (P, col, part) => { const h = clearOfHead(g, hull(P)); if (h) { c.part = name + part; solid(c, h, col); } };
    if (p.pouch) fill([...ring(g, R, [-0.1, 0, 0.34, 0.24], s, y), ...ring(g, R, [0.45, 0.05, 0.6, 0.36], s, y), ...ring(g, R, [1.15, 0.34, 0.46, 0.12], s, y)], p.pouch, "pouch");
    const last = S.length - 1, tipAt = p.tipAt ?? last;
    for (let i = 0; i < last; i++) { const tip = p.tip && i + 1 >= tipAt, base = p.base && i === 0; fill([...R0[i], ...R0[i + 1]], tip ? p.tip : base ? p.base : p.colour, tip ? "tip" : base ? "base" : ""); }
    if (p.knob) fill(ring(g, R, [0.02, -0.25, -0.07, 0.09], s, y), p.knob, "knob");
  } },
  /* feathers (or a comb's points) standing on the crown, behind the head: { feathers: [[lean° (0 up, + back), length, width,
     base (forward of the middle), side (− left … + right)], …], y (where they start), tip (0 round … 1 pointed), colour } */
  crest: { layer: "back", draw(c, g, p) {
    const y = p.y ?? -0.78, name = c.part;
    p.feathers.forEach(([a, l, w, b = 0, u = 0], i) => { const s = Math.sin(a * D2R) * l, v = Math.cos(a * D2R) * l, P0 = at3(g, b, u * 0.5, y), P1 = at3(g, b - s, u, y - v); c.part = p.join ? name : name + "." + i; solid(c, leaf(...P0, ...P1, w * g.hR, p.tip), p.colours ? p.colours[i % p.colours.length] : p.colour); });
  } },
  /* two lobes hanging under the bill, clear of the mouth: { lon, y, w, h, colour } */
  wattle: { layer: "front", draw(c, g, p) { const name = c.part; for (const m of [1, -1]) { const q = g.surf(m * (p.lon ?? 10), p.y ?? 0.84, 1); if (q.depth < 0.12) continue; const w = (p.w ?? 0.115) * g.hR * (0.6 + 0.4 * q.depth), h = (p.h ?? 0.32) * g.hR; c.part = name + m; solid(c, leaf(q.x, q.y - h * 0.3, q.x + m * w * 0.15, q.y + h, w * 2, 0), p.colour); } } },
  /* a pompom on the crown: { r, y, n, spiky (petals, like a chrysanthemum), colour } */
  puff: { layer: "front", draw(c, g, p) {
    const r = (p.r ?? 0.42) * g.hR, y = (p.y ?? -0.98) * g.hR, x = -g.sP * 0.1 * g.hR, n = p.n ?? 11, name = c.part;
    if (p.spiky) { for (const [k, m] of [[1, n], [0.62, n - 4]]) for (let i = 0; i < m; i++) { const a = TAU * (i + (k < 1 ? 0.5 : 0)) / m, dn = Math.sin(a) > 0 ? 0.74 : 1; c.part = name + k + "." + i; solid(c, leaf(x, y, x + Math.cos(a) * r * k * 1.25, y + Math.sin(a) * r * k * dn, r * 0.42, 0.25), p.colour); } return; }
    c.fillStyle = p.colour; c.beginPath(); for (let i = 0; i < n; i++) { const a = TAU * i / n, X = x + Math.cos(a) * r * 0.95, Y = y + Math.sin(a) * r * 0.6; c.moveTo(X + r * 0.36, Y); c.arc(X, Y, r * 0.36, 0, TAU); } c.moveTo(x + r, y); c.ellipse(x, y, r, r * 0.68, 0, 0, TAU); c.fill();
  } },
};
