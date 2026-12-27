/* lib/parts-misc.js — mushroom caps, microbe trimmings, robot fittings and pot markings.

   Sizes are in head units (1 = the head's half height), x to the viewer's right
   when it faces the camera. Two ways to turn: a "panel" is wrapped round the
   head like a label on a tin; a "bit" stands beside or behind the head, draws
   in as the head turns and stays behind it.                                 */

import { mark, oval } from "./parts.js";
import { fill, lines, petal, blob, brush, rough, dark, pale } from "./parts-plants.js";

const TAU = Math.PI * 2, D2R = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const squash = (psi, lo = 0.6) => lo + (1 - lo) * Math.abs(Math.cos(psi));
const xy = (P, f) => { const o = []; for (let i = 0; i < P.length; i += 2) o.push(...f(P[i], P[i + 1])); return o; };

/** the outline a panel or bit describes: { x, y, w, h (half sizes), r (corner), round, rot, points: [[x, y], …], smooth } */
function outlineOf(p) {
  if (p.points) return p.smooth ? blob(p.points) : p.points.flatMap(([x, y], i) => { const [X, Y] = p.points[(i + 1) % p.points.length]; return [0, 0.25, 0.5, 0.75].flatMap((t) => [x + (X - x) * t, y + (Y - y) * t]); });
  const { x = 0, y = 0, w, h = w, rot = 0 } = p; if (p.round) return oval(x, y, w, h, rot, 30);
  const r = Math.min(p.r ?? 0.08, w, h), o = [], c = Math.cos(rot * D2R), s = Math.sin(rot * D2R), put = (a, b) => o.push(x + a * c - b * s, y + a * s + b * c);
  for (const [sx, sy, a0] of [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]]) { for (let k = 0; k <= 4; k++) { const a = (a0 + k * 22.5) * D2R; put(sx * (w - r) + r * Math.cos(a), sy * (h - r) + r * Math.sin(a)); } if (sy === (sx > 0 ? -1 : 1)) continue; const m = sy > 0 ? 1 : -1; for (const t of [0.6, 0.2, -0.2, -0.6]) put(m * t * (w - r), m * h); }
  return o;
}
const flipped = (P) => xy(P, (x, y) => [-x, y]);
/* the outline's left and right edge at height y, or null above and below it */
function edges(O, y) { let a = Infinity, b = -Infinity; for (let i = 0, j = O.length - 2; i < O.length; j = i, i += 2) if ((O[i + 1] > y) !== (O[j + 1] > y)) { const x = O[i] + (O[j] - O[i]) * (y - O[i + 1]) / (O[j + 1] - O[i + 1]); a = Math.min(a, x); b = Math.max(b, x); } return a < b ? [a, b] : null; }
/* wrap a front-view polygon round the head, kept inside its outline; null when it is all round the back */
function wrapped(g, P) { let seen = false; const o = xy(P, (x, y) => { const a = Math.asin(clamp(x * g.hR / g.rxA, -1, 1)) + g.psi; if (Math.cos(a) > 0) seen = true; const e = edges(g.outline, y * g.hR), X = Math.cos(a) > 0 ? g.rxA * Math.sin(a) : Math.sign(Math.sin(a)) * g.rxA * 1.02; return [e ? clamp(X, e[0], e[1]) : X, y * g.hR]; }); return seen ? o : null; }
/* points spaced along a closed outline: [x, y, nx, ny] (n points outward) */
function along(P, n, from = 0) {
  const m = P.length / 2, L = [0]; let area = 0; for (let i = 0; i < m; i++) { const j = (i + 1) % m; L.push(L[i] + Math.hypot(P[2 * j] - P[2 * i], P[2 * j + 1] - P[2 * i + 1])); area += P[2 * i] * P[2 * j + 1] - P[2 * j] * P[2 * i + 1]; }
  const o = [], sg = area > 0 ? 1 : -1; let k = 0;
  for (let i = 0; i < n; i++) { const s = (i + from) / n * L[m]; while (k < m - 1 && L[k + 1] < s) k++; const j = (k + 1) % m, l = L[k + 1] - L[k] || 1, dx = (P[2 * j] - P[2 * k]) / l, dy = (P[2 * j + 1] - P[2 * k + 1]) / l; o.push([P[2 * k] + dx * (s - L[k]), P[2 * k + 1] + dy * (s - L[k]), dy * sg, -dx * sg]); }
  return o;
}
/* what stands on an envelope: polygons from the base (0, 0) pointing along +x, length 1 */
const SPIKES = {
  club: [[0, -0.08, 0.75, -0.07, 0.75, 0.07, 0, 0.08], oval(0.78, -0.16, 0.2, 0.2, 0, 12), oval(0.78, 0.16, 0.2, 0.2, 0, 12), oval(0.94, 0, 0.18, 0.18, 0, 12)],
  petal: [petal(0, 0, 1, 0.36, 0, 0.75, 0.1)], hair: [[0, -0.07, 1, 0, 0, 0.07]], block: [[0, -0.24, 1, -0.3, 1, 0.3, 0, 0.24]],
  hammer: [[0, -0.07, 0.8, -0.07, 0.8, -0.34, 1.05, -0.34, 1.05, 0.34, 0.8, 0.34, 0.8, 0.07, 0, 0.07]], knob: [[0, -0.07, 0.8, -0.07, 0.8, 0.07, 0, 0.07], oval(0.9, 0, 0.2, 0.2, 0, 14)],
};

export const MISC_PARTS = {
  /* a ring of dots round a pot: { y, n, r, colour } */
  potdots: { layer: "skin", draw(c, g, p) { for (let i = 0; i < p.n; i++) { const q = g.surf(i * 360 / p.n, p.y); if (q.depth < 0.12) continue; const P = oval(q.x, q.y, p.r * g.hR * Math.max(0.35, q.depth), p.r * g.hR, 0, 12); c.part = "potdot" + i; mark(c, P, p.colour, g.outline); g.marks.push([P, p.colour]); } } },
  /* a zigzag line round it: { y, h, n, colour } */
  potzig: { layer: "skin", draw(c, g, p) { const U = [], L = []; for (let i = 0; i <= p.n * 2; i++) { const x = Math.sin((-90 + 90 * i / p.n) * D2R) * g.rxA, y = (p.y + (i % 2 ? -1 : 1) * p.h * 0.5) * g.hR, w = 0.03 * g.hR; U.push([x, y - w]); L.push([x, y + w]); } const P = [...U, ...L.reverse()].flat(); mark(c, P, p.colour, g.outline); g.marks.push([P, p.colour]); } },
  /* a wavy line: { y, h, n, colour } */
  potwave: { layer: "skin", draw(c, g, p) { const U = [], L = []; for (let i = 0; i <= 48; i++) { const x = (i / 24 - 1) * g.rxA, y = (p.y + Math.sin(i / 48 * TAU * p.n + g.psi * 2) * p.h * 0.5) * g.hR, w = 0.028 * g.hR; U.push([x, y - w]); L.push([x, y + w]); } mark(c, [...U, ...L.reverse()].flat(), p.colour, g.outline); } },

  /* a flat shape on the front (a screen, a window, a plate): see outlineOf; { colour, line, soft, tex (scale in head units), edge, both } */
  panel: { layer: "skin", draw(c, g, p) { for (const m of p.both ? [1, -1] : [1]) { let P = outlineOf(p); if (m < 0) P = flipped(P); P = wrapped(g, p.edge ? rough(P, p.edge) : P); if (!P) continue; c.part = `panel${p.colour}${p.x ?? 0}${p.y ?? 0}${m}`; mark(c, P, p.colour, g.outline, { line: p.line ?? 0.9, soft: p.soft, tex: p.tex && [p.tex[0], p.tex[1] * g.hR, ...p.tex.slice(2)] }); g.marks.push([P, p.colour]); } } },
  /* pencil lines on the front: { paths: [[x, y, …], …], w, a, both } */
  etch: { layer: "skin", draw(c, g, p) { const L = []; for (const P of p.both ? [...p.paths, ...p.paths.map(flipped)] : p.paths) { const q = wrapped(g, P), R = []; if (!q) continue; for (let i = 0; i < q.length; i += 2) { const e = edges(g.outline, q[i + 1]); if (e && q[i] > e[0] + 0.03 * g.hR && q[i] < e[1] - 0.03 * g.hR) R.push(q[i], q[i + 1]); } if (R.length > 2) L.push(R); } if (L.length) lines(c, "etch" + p.paths[0].join(), L, (p.w ?? 0.03) * g.hR, p.a ?? 0.5); } },
  /* a shape beside or behind the head: outlineOf, or path: [[x, y], …] with w0, w1 (a tube); { colour, both, tex, edge, line, back (how far behind: it swings the other way) }. layer: "front" puts it over the chin */
  bit: { layer: "back", draw(c, g, p) { const k = squash(g.psi, p.stay ?? 0.6), sh = (p.back ?? 0) * -Math.sin(g.psi); let P = p.path ? brush(p.path, p.w0, p.w1 ?? p.w0) : outlineOf(p); if (p.edge) P = rough(P, p.edge); for (const m of p.both ? [1, -1] : [1]) fill(c, `bit${p.colour}${(p.path ?? p.points)?.[0] ?? [p.x ?? 0, p.y ?? 0]}${m}`, xy(P, (x, y) => [(m * x * k + sh) * g.hR, y * g.hR]), p.colour, { line: p.line ?? 1, soft: p.soft, tex: p.tex && [p.tex[0], p.tex[1] * g.hR, ...p.tex.slice(2)] }); } },
  /* the other cells of a cluster or chain: { list: [[x, y, r, colour?], …] far to near, colour } */
  cells: { layer: "back", draw(c, g, p) { const k = squash(g.psi, 0.72); p.list.forEach(([x, y, r, col], i) => { const f = col ?? p.colour; fill(c, "cell" + i, oval(x * k * g.hR, y * g.hR, r * g.hR, r * g.hR, 0, 30), f, { tex: ["bleed", 0.16 * g.hR, 0.35, dark(f, 0.16), 0.4] }); }); } },
  /* flagella: { list: [[x, y, angle°, length], …], colour, w, amp } */
  whips: { layer: "back", draw(c, g, p) { const k = squash(g.psi, 0.6); p.list.forEach(([x, y, a, l], j) => { const P = [], C = Math.cos(a * D2R), S = Math.sin(a * D2R); for (let i = 0; i <= 7; i++) { const t = i / 7, s = Math.sin(t * 9 + j) * (p.amp ?? 0.1) * Math.min(1, t * 3); P.push([(x + C * l * t - S * s) * k * g.hR, (y + S * l * t + C * s) * g.hR]); } fill(c, "whip" + j, brush(P, p.w * g.hR, p.w * 0.5 * g.hR), p.colour, { line: 0.7 }); }); } },
  /* spikes all round the outline: { shape (SPIKES), n, len, colour, every, shape2, radial (point away from the middle, not square to the edge), colour2 (every n-th one is different), from }; none point down at the shirt */
  spikes: { layer: "back", draw(c, g, p) { const A = [], B = []; along(g.outline, p.n, p.from).forEach(([x, y, a, b], i) => { if (p.radial) { const l = Math.hypot(x, y) || 1; a = x / l; b = y / l; } if (b > 0.8 && y > 0.5 * g.hR) return; const alt = p.every && i % p.every === 1, l = p.len * g.hR, put = SPIKES[alt ? p.shape2 : p.shape].map((P) => xy(P, (u, v) => [x - a * 0.05 * g.hR + (a * u - b * v) * l, y - b * 0.05 * g.hR + (b * u + a * v) * l])); (alt ? B : A).push(...put); }); fill(c, "spikes", A, p.colour, { line: 0.85 }); if (B.length) fill(c, "spikes2", B, p.colour2, { line: 0.85 }); } },
  /* the facets of a many-sided shell: an inner outline scaled by k, and an edge to each corner: { k, colour, cy } */
  facets: { layer: "skin", draw(c, g, p) { const O = g.outline, n = O.length / 2, sh = Math.sin(g.psi) * 0.22 * g.rxA, cy = (p.cy ?? 0) * g.hR, I = xy(O, (x, y) => [x * p.k * squash(g.psi, 0.5) + sh, cy + (y - cy) * p.k]); if (g.cP < -0.2) return; for (let i = 0; i < n; i++) { const j = (i + 1) % n, P = [O[2 * i], O[2 * i + 1], O[2 * j], O[2 * j + 1], I[2 * j], I[2 * j + 1], I[2 * i], I[2 * i + 1]]; c.part = "facet" + i; mark(c, P, i % 2 ? dark(p.colour, 0.1) : pale(p.colour, 0.12), g.outline, { line: 0.6 }); g.marks.push([P, p.colour]); } c.part = "facetfront"; mark(c, I, pale(p.colour, 0.25), g.outline, { line: 0.8 }); g.marks.push([I, pale(p.colour, 0.25)]); } },
  /* bands that follow the outline, outermost first: { list: [[scale, colour], …], cy } */
  zones: { layer: "skin", draw(c, g, p) { const sh = Math.sin(g.psi) * 0.12 * g.rxA; p.list.forEach(([k, col], i) => { const P = xy(g.outline, (x, y) => [x * k + sh * (1 - k) * 2, (p.cy + (y / g.hR - p.cy) * k) * g.hR]); c.part = "zone" + i; mark(c, P, col, g.outline, { soft: p.soft ?? 0.03 }); g.marks.push([P, col]); }); } },
  /* small shapes scattered on the surface: { list: [[lon, y, size], …], colour, shape: "drop" | "dot" | "scale", line } */
  studs: { layer: "skin", draw(c, g, p) { p.list.forEach(([lon, y, r], i) => { const q = g.surf(lon, y, 0.94); if (q.depth < 0.1) return; const s = r * g.hR, f = Math.max(0.4, q.depth), D = p.shape === "drop" ? petal(0, -s, s * 2.3, s * 1.7, 90, 0.68, 0) : p.shape === "scale" ? petal(0, -s, s * 2.4, s * 1.5, 90, 0.45, 0.8) : oval(0, 0, s, s, 0, 14), P = xy(D, (u, v) => [q.x + u * f, q.y + v]), col = Array.isArray(p.colour) ? p.colour[i % p.colour.length] : p.colour; c.part = "stud" + i; mark(c, P, col, p.over ? null : g.outline, { line: p.line ?? 0.6 }); g.marks.push([P, col]); }); } },
  /* rows of rounded bricks round a rod: { rows: [y, …], n (per turn), w, h, colour } */
  bricks: { layer: "skin", draw(c, g, p) { p.rows.forEach((y, j) => { for (const e of [0, 1]) { const L = []; for (let i = e; i < p.n; i += 2) { const a = (i + (j % 2) * 0.5) * TAU / p.n + g.psi, z = Math.cos(a); if (z < 0.05) continue; L.push(oval(Math.sin(a) * g.rxA * 0.98, y * g.hR, p.w * g.hR * Math.max(0.35, z), p.h * g.hR, 0, 14)); } if (!L.length) continue; c.part = `brick${j}.${e}`; mark(c, L, e ? dark(p.colour, 0.06) : p.colour, g.outline, { line: 0.7 }); } }); } },
  /* a coat of icicles that leaves the face clear: { rows: [[y, half width, count, length, gap (half width left open)], …], colour } */
  icicles: { layer: "face", draw(c, g, p) { p.rows.forEach(([y, w, n, l, gap = 0], j) => { for (const k of [0, 1]) { const L = []; for (let i = k; i < n; i += 2) { const x = -w + 2 * w * i / (n - 1), fx = 0.86 * Math.sin(g.psi); if (gap && Math.abs(x - fx) < gap) continue; L.push(petal(x * g.hR, y * g.hR, l * g.hR * (0.9 + 0.2 * ((i * 0.618) % 1)), 0.24 * g.hR, 90 - x * 10, 0.3, 1)); } if (L.length) fill(c, `icicle${j}.${k}`, L, k ? dark(p.colour, 0.05) : p.colour, { line: 0.55 }); } }); } },
  /* threads ending in curls of spores: { list: [[angle°, length], …], colour, spore } */
  curls: { layer: "back", draw(c, g, p) { const k = squash(g.psi, 0.7); p.list.forEach(([a, l], j) => { const C = Math.cos(a * D2R), S = Math.sin(a * D2R), m = C < 0 ? -1 : 1, at = (x, y) => [x * k * g.hR, y * g.hR]; fill(c, "thread" + j, brush([at(C * 0.5, S * 0.5), at(C * l * 0.6 - S * 0.1 * m, S * l * 0.6 + C * 0.1 * m), at(C * l, S * l)], 0.17 * g.hR, 0.1 * g.hR), p.colour, { line: 0.8 }); const O = []; for (let i = 0; i < 8; i++) { const t = a * D2R + m * (i * 0.85 - 0.6), r = 0.26 - i * 0.026, q = at(C * l + Math.cos(t) * r - S * 0.18 * m, S * l + Math.sin(t) * r + C * 0.18 * m); O.push(oval(q[0], q[1], 0.09 * g.hR, 0.09 * g.hR, 0, 12)); } for (const e of [0, 1]) fill(c, `spore${j}.${e}`, O.filter((_, i) => i % 2 === e), p.spore, { line: 0.7 }); }); } },
};

/* profiles of a mushroom cap, in a box ±1 wide, −1 (top) … 0 (rim) */
const CAPS = {
  dome: [[-1, -0.08], [-0.86, -0.6], [-0.4, -0.96], [0, -1.02], [0.4, -0.96], [0.86, -0.6], [1, -0.08], [0.6, 0.1], [0, 0.16], [-0.6, 0.1]],
  flat: [[-1, -0.1], [-0.7, -0.5], [0, -0.66], [0.7, -0.5], [1, -0.1], [0.6, 0.08], [0, 0.14], [-0.6, 0.08]],
  bell: [[-1, 0.02], [-0.72, -0.4], [-0.36, -0.92], [0, -1.08], [0.36, -0.92], [0.72, -0.4], [1, 0.02], [0.5, 0.1], [0, 0.12], [-0.5, 0.1]],
  dish: [[-1, -0.5], [-0.84, -0.76], [-0.4, -0.52], [0, -0.42], [0.4, -0.52], [0.84, -0.76], [1, -0.5], [0.7, 0], [0.3, 0.2], [-0.3, 0.2], [-0.7, 0]],
  bun: [[-0.94, -0.05], [-1, -0.5], [-0.6, -0.95], [0, -1.05], [0.6, -0.95], [1, -0.5], [0.94, -0.05], [0.5, 0.12], [0, 0.16], [-0.5, 0.12]],
  tall: [[-0.8, 0.1], [-0.92, -0.5], [-0.6, -1.3], [0, -1.6], [0.6, -1.3], [0.92, -0.5], [0.8, 0.1], [0, 0.18]],
};
export const MISC_TOPS = {
  /* a mushroom's cap over its stem: { shape (CAPS), w, h, y (rim), colour, tex, edge, spots: { colour, list: [[lon, height 0…1, size], …] }, gill, gillC, skirt (a frilled ring) , rings (darker circles in a dish) } */
  cap(c, u, psi, T, cover) {
    c.save(); c.scale(u, u); const y = T.y ?? 0, { w, h } = T, sh = Math.sin(psi) * 0.04, P = blob(CAPS[T.shape ?? "dome"].map(([a, b]) => [a * w + sh, y + b * h]));
    if (T.skirt) fill(c, "skirt", blob([[-0.6, y + 0.02], [0, y + 0.08], [0.6, y + 0.02], [0.82, y + 0.24], [0, y + 0.33], [-0.82, y + 0.24]]), T.skirt, { edge: ["frill", 0.12, 0.045] });
    if (T.gill) fill(c, "gill", oval(sh, y + 0.02, w * 0.9, T.gillH ?? 0.19), T.gill, { tex: ["radial", 0.55, 0.5, T.gillC ?? dark(T.gill, 0.3), 0.15] });
    fill(c, "cap", P, T.colour, { tex: T.tex, edge: T.edge }); cover?.(P.map((q) => q * u), T.colour);
    if (T.over) { c.part = "capover"; mark(c, P, T.over[3], P, { only: true, tex: T.over }); }
    if (T.rings) for (const r of [0.8, 0.5]) { c.part = "capring" + r; mark(c, brush([[-w * r, y - h * 0.62], [0, y - h * (0.5 - r * 0.36)], [w * r, y - h * 0.62]], 0.07), T.rings, P, { soft: 0.15 }); }
    if (T.spots) T.spots.list.forEach(([lon, v, r], i) => { const a = lon * D2R + psi, z = Math.cos(a); if (z < 0.05) return; c.part = "wart" + i; mark(c, rough(oval(w * 0.94 * Math.sqrt(1 - v * v) * Math.sin(a) + sh, y - h * v * 0.94 + 0.09 * z, r * Math.max(0.45, z), r * 0.85, 0, 16), ["ragged", 0.07, 0.03]), T.spots.colour, P, { line: 0.6 }); });
    c.restore();
  },
  /* a bunch of tiny mushrooms: { colour, stem, list: [[x, y, foot], …] back to front } */
  pins(c, u, psi, T) { c.save(); c.scale(u, u); const k = squash(psi, 0.7); T.list.forEach(([x, y, b], i) => { fill(c, "pinstem" + i, brush([[b * k, 0.5], [(b + x) / 2 * k, y * 0.45], [x * k, y]], 0.12, 0.1), T.stem, { line: 0.8 }); fill(c, "pin" + i, blob([[x * k - 0.17, y + 0.04], [x * k - 0.13, y - 0.12], [x * k, y - 0.19], [x * k + 0.13, y - 0.12], [x * k + 0.17, y + 0.04], [x * k, y + 0.08]]), T.colour); }); c.restore(); },
};
