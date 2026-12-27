/* lib/parts-plants.js — what grows out of a plant pot: flowers and cacti.

   A top is (c, u, psi, T), drawn from (0, 0) at the pot's rim, y up negative.
   Inside, sizes are in card units like lib/cast/ (82 = one head half-height),
   so a bloom is about 50 across and the plant stays under 125 high. A flat
   bloom turns with the pot: it narrows, and shows its green back from behind. */

import { mark, oval } from "./parts.js";
import { blend } from "./contrast.js";

const TAU = Math.PI * 2, D2R = Math.PI / 180, GREEN = "#7FA257", UNIT = 82;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
export const dark = (c, t = 0.25) => blend(c, "#2B2140", t);
export const pale = (c, t = 0.4) => blend(c, "#FBF4E4", t);

/* ---- flat polygons (the same shapes as lib/cast/kit.js) ---- */
/** a petal or leaf from its base; ang in degrees (−90 = up); widest at `at`; tip: 0 round … 1 pointed */
export function petal(x, y, len, w, ang, at = 0.6, tip = 0.3) {
  const o = [], n = 10, c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), e = lerp(0.5, 1.15, tip);
  const wd = (t) => w / 2 * (t < at ? Math.sin(Math.PI / 2 * (0.12 + 0.88 * t / at)) : Math.max(0, 1 - ((t - at) / (1 - at)) ** (2.4 - tip)) ** e);
  for (const m of [1, -1]) for (let i = 0; i <= n; i++) { const t = m > 0 ? i / n : 1 - i / n, h = m * wd(t); o.push(x + c * len * t - s * h, y + s * len * t + c * h); }
  return o;
}
function spline(P, closed, k = 6) {
  const n = P.length, o = [], at = (i) => (closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < k; j++) { const t = j / k; for (const q of [0, 1]) o.push(0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)); } }
  if (!closed) o.push(P[n - 1][0], P[n - 1][1]);
  return o;
}
/** a smooth closed shape through [[x, y], …] */
export const blob = (P) => spline(P, true);
/** a smooth stroke through the points, w0 wide at the start and w1 at the end */
export function brush(P, w0, w1 = w0) {
  const c = P.length > 2 ? spline(P, false) : P.flat(), n = c.length / 2, L = [], R = [];
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = c[2 * b] - c[2 * a], dy = c[2 * b + 1] - c[2 * a + 1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (n - 1)) / 2; L.push([c[2 * i] - dy / l * w, c[2 * i + 1] + dx / l * w]); R.push([c[2 * i] + dy / l * w, c[2 * i + 1] - dx / l * w]); }
  return [...L, ...R.reverse()].flat();
}
/** a circle whose radius is a function of the angle */
export const polar = (x, y, r, n = 64) => { const o = []; for (let i = 0; i < n; i++) { const a = TAU * i / n, q = r(a); o.push(x + q * Math.cos(a), y + q * Math.sin(a)); } return o; };
const wob = (i, k = 1) => { const v = Math.sin(i * 12.9898 * k + 4.1) * 43758.5453; return v - Math.floor(v); };     // fixed "random" numbers
/** roughen a contour: [kind, step, height]; kind: "fur" (tufts), "curl" (scallops), "spike", "frill", "ragged" */
export function rough(P, [kind, step, amp]) {
  const n = P.length / 2, L = [0]; let area = 0, k = 0;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; L.push(L[i] + Math.hypot(P[2 * j] - P[2 * i], P[2 * j + 1] - P[2 * i + 1])); area += P[2 * i] * P[2 * j + 1] - P[2 * j] * P[2 * i + 1]; }
  const tot = L[n], m = clamp(Math.round(tot / step), 5, 60), sg = area > 0 ? 1 : -1, o = [];
  const put = (s, h) => { s = ((s % tot) + tot) % tot; if (s < L[k]) k = 0; while (k < n - 1 && L[k + 1] < s) k++; const j = (k + 1) % n, l = L[k + 1] - L[k] || 1, t = (s - L[k]) / l, dx = (P[2 * j] - P[2 * k]) / l, dy = (P[2 * j + 1] - P[2 * k + 1]) / l; o.push(P[2 * k] + dx * l * t + dy * sg * h, P[2 * k + 1] + dy * l * t - dx * sg * h); };
  for (let i = 0; i < m; i++) {
    const s = (i + (kind === "spike" ? 0 : (wob(i) - 0.5) * 0.35)) * tot / m, d = tot / m, h = amp * (0.7 + 0.6 * wob(i, 2)); put(s, 0);
    if (kind === "curl") for (const t of [0.2, 0.5, 0.8]) put(s + d * t, h * Math.sin(Math.PI * t));
    else if (kind === "frill") { put(s + d * 0.3, h * 0.9); put(s + d * 0.65, h * 0.35); }
    else if (kind === "ragged") put(s + d * 0.5, h * (wob(i, 3) - 0.35) * 1.4);
    else put(s + d * 0.5, h);
  }
  return o;
}

/* ---- paint ---- */
/** an outlined shape (or several, joined); o: mark()'s, plus edge (see rough) */
export function fill(c, part, P, colour, o = {}) { const L = typeof P[0] === "number" ? [P] : P; c.part = part; mark(c, o.edge ? L.map((q) => rough(q, o.edge)) : L, colour, null, { line: 1, ...o }); }
/** thin pencil lines: [[x, y, x, y, …], …] */
export function lines(c, part, L, w = 1.4, a = 0.55) { c.part = part; const g = c.globalAlpha; c.globalAlpha = g * a; c.strokeStyle = "#3A3340"; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); for (const P of L) for (let i = 0; i < P.length; i += 2) i ? c.lineTo(P[i], P[i + 1]) : c.moveTo(P[i], P[i + 1]); c.stroke(); c.globalAlpha = g; }
/** fine needles: [[x, y, angle°], …] */
export const needles = (c, part, L, len, colour, w = 2.4) => { if (L.length) fill(c, part, L.map(([x, y, a]) => { const s = Math.sin(a * D2R), q = Math.cos(a * D2R); return [x - s * w / 2, y + q * w / 2, x + q * len, y + s * len, x + s * w / 2, y - q * w / 2]; }), colour, { line: 0.45 }); };
const squash = (psi, lo = 0.5) => lo + (1 - lo) * Math.abs(Math.cos(psi));
/** a flat thing facing the way the pot faces; draw(front) */
function facing(c, psi, x, y, s, draw) { c.save(); c.translate(x * squash(psi) + 9 * Math.sin(psi), y); c.scale(s * Math.max(0.42, Math.abs(Math.cos(psi))), s); draw(Math.cos(psi) > -0.12); c.restore(); }

/* ---- stems and leaves. T: { leaves: "side" | "strap" | "low" | "none", leaf, stem, leafEdge } ---- */
function stalk(c, psi, T, x, y, i = 0) { fill(c, "stem" + i, brush([[0, 16], [x * 0.35, y * 0.5], [x, y]], T.stemW ?? 7), T.stem ?? T.leaf ?? GREEN); }
function foliage(c, psi, T, kind = T.leaves ?? "side") {
  if (kind === "none") return;
  const col = T.leaf ?? GREEN, k = squash(psi), tex = ["fade", 10, 0.35, dark(col, 0.22), 0.35];
  const L = { side: [[-1, 82, 31, 66, -8], [1, 80, 30, 62, -12]], strap: [[-1, 98, 24, 36, 4], [1, 84, 24, 42, 4]], low: [[-1, 88, 29, 68, 0], [1, 84, 29, 66, 0]] }[kind];
  for (const [m, l, w, a, y] of L) fill(c, "leaf" + m, petal(0, y, l, w, -90 + m * a * k, 0.5, kind === "low" ? 0.3 : 0.8), col, { tex, edge: T.leafEdge });
}
/* blooms: T.at = [[x, y, size], …], the last one nearest */
const blooms = (c, psi, T, draw, y = -73) => { const L = T.at ?? [[0, y, T.grow ?? 1.2]]; L.forEach(([x, q], i) => stalk(c, psi, T, x * squash(psi), q, i)); foliage(c, psi, T); L.forEach(([x, q, s], i) => facing(c, psi, x, q, s, (front) => draw(c, i, front))); };
const sepals = (c, i) => fill(c, "calyx" + i, polar(0, 0, (a) => 20 + 6 * Math.cos(a * 5)), "#7FA257");
/* a ring of petals, laid in two passes so each keeps its own outline */
function ring(c, part, n, col, o, make) { for (const k of [0, 1]) { const L = []; for (let i = k; i < n; i += 2) L.push(make(i)); fill(c, part + k, L, k ? dark(col, 0.05) : col, o); } }

const top = (draw) => (c, u, psi, T) => { c.save(); c.scale(u / UNIT, u / UNIT); draw(c, psi, T); c.restore(); };

const LIPS = {
  moth(c, T) { fill(c, "lip", [petal(0, 5, 25, 16, 28, 0.6, 0.2), petal(0, 5, 25, 16, 152, 0.6, 0.2), petal(0, 3, 38, 22, 90, 0.55, 0.6)], T.lip, { tex: ["bleed", 6, 0.35, "#F2C04A", 0.25] }); fill(c, "column", oval(0, 0, 9, 8), pale(T.lip, 0.55)); },
  frill(c, T) { fill(c, "lip", blob([[-11, 0], [11, 0], [32, 26], [22, 48], [0, 52], [-22, 48], [-32, 26]]), T.lip, { edge: ["frill", 9, 6] }); fill(c, "throat", blob([[-9, 2], [9, 2], [13, 22], [0, 32], [-13, 22]]), "#F0B93A", { line: 0.5, soft: 0.1 }); },
  tongue(c, T) { fill(c, "lip", blob([[-11, 2], [11, 2], [21, 26], [0, 45], [-21, 26]]), "#FAF0E0", { edge: ["frill", 7, 2] }); fill(c, "freckles", [[-7, 14], [6, 12], [-11, 25], [0, 23], [11, 26], [-4, 34], [6, 35]].map(([x, y]) => oval(x, y, 2.6, 2.6, 0, 8)), T.lip, { line: 0 }); fill(c, "column", oval(0, -1, 9, 8), "#F0E3A8"); },
  slipper(c, T) { for (const m of [-1, 1]) fill(c, "lock" + m, brush([[m * 5, 0], [m * 28, -5], [m * 36, 16], [m * 48, 24], [m * 44, 46]], 11, 5), T.sep); fill(c, "lip", blob([[-13, -6], [13, -6], [28, 18], [23, 42], [0, 52], [-23, 42], [-28, 18]]), T.lip, { tex: ["bleed", 9, 0.3, "#E0A52C", 0.4] }); fill(c, "mouth of slipper", oval(0, 2, 13, 7), dark(T.lip, 0.3), { line: 0.6 }); },
  bee(c, T) { fill(c, "lip", blob([[-12, 0], [12, 0], [28, 20], [20, 46], [0, 54], [-20, 46], [-28, 20]]), T.lip, { edge: ["fur", 6, 4] }); fill(c, "beeband", blob([[-13, 14], [0, 9], [13, 14], [15, 29], [0, 36], [-15, 29]]), "#F0CE62", { line: 0.5 }); fill(c, "beespot", oval(0, 22, 8, 6.5), T.lip, { line: 0.4 }); fill(c, "column", oval(0, -3, 11, 10), "#C2C76A"); },
  monkey(c, T) { fill(c, "monkey", oval(0, 0, 25, 25), T.lip, { edge: ["fur", 6, 4] }); fill(c, "monkeyface", blob([[-17, -8], [-9, -16], [0, -10], [9, -16], [17, -8], [13, 9], [0, 18], [-13, 9]]), "#F2D9C2", { line: 0.5 }); fill(c, "monkeyeyes", [oval(-6, -4, 2.7), oval(6, -4, 2.7)], "#3A2C30", { line: 0 }); lines(c, "monkeymouth", [[-6, 7, 0, 10, 6, 7]], 1.6, 0.9); },
};

/* ---- cacti ---- */
const cactusTex = (col) => ["meridian", 0.9, 0.3, dark(col, 0.2), 0.2];
/* a little flower seen from the side or above */
function posy(c, i, x, y, r, col, eye = "#F6D860", n = 7) { fill(c, "posy" + i, Array.from({ length: n }, (_, k) => petal(x, y, r, r * 0.72, k * 360 / n - 90, 0.6, 0.4)), col, { line: 0.85 }); fill(c, "posyeye" + i, oval(x, y, r * 0.3, r * 0.3, 0, 12), eye, { line: 0.5 }); }

export const PLANT_TOPS = {
  /* { colour, w, h, tip, flare, edge, tex, stroke (a green flame up each petal), full (a peony tulip) } */
  tulip: top((c, psi, T) => {
    const q0 = { w: 40, h: 74, tip: 0.55, flare: 0, leaves: "strap", ...T }, d = { ...q0, w: q0.w * 1.22, h: q0.h * 1.22 }, col = T.colour, b = -32, back = dark(col, 0.13), q = { tex: d.tex, edge: d.edge }, sh = 7 * Math.sin(psi);
    stalk(c, psi, d, 0, b); foliage(c, psi, d);
    if (d.full) for (let j = 0; j < 4; j++) ring(c, "tp" + j, 6 - j, j % 2 ? col : back, q, (i) => petal(sh * j / 4, b, d.h * (1 - j * 0.14), 34 - j * 2, -90 + (i - (5 - j) / 2) * (25 - j * 2), 0.66, 0.1));
    else {
      fill(c, "tback", [petal(-10, b, d.h * 0.98, d.w, -106 - d.flare * 0.5, 0.55, d.tip), petal(10, b, d.h * 0.98, d.w, -74 + d.flare * 0.5, 0.55, d.tip), petal(-sh, b, d.h, d.w, -90, 0.55, d.tip)], back, q);
      for (const m of [-1, 1]) fill(c, "tside" + m, d.flare ? petal(m * 8, b + 1, d.h * 1.02, d.w * 0.86, -90 + m * (12 + d.flare), 0.42, 1) : blob([[m * 2, b + 1], [m * d.w * 0.7, b - d.h * 0.22], [m * d.w * 0.92, b - d.h * 0.6], [m * d.w * 0.76, b - d.h * 0.97], [m * d.w * 0.3, b - d.h * 0.66]]), col, q);
      fill(c, "tfront", blob([[0, b + 2], [d.w * 0.52, b - d.h * 0.2], [d.w * 0.58 + sh, b - d.h * 0.55], [d.w * 0.2 + sh, b - d.h * 0.86], [sh, b - d.h * (0.9 + d.tip * 0.08)], [-d.w * 0.2 + sh, b - d.h * 0.86], [-d.w * 0.58 + sh, b - d.h * 0.55], [-d.w * 0.52, b - d.h * 0.2]]), pale(col, 0.08), q);
      if (d.flare) for (const m of [-1, 1]) fill(c, "tcurl" + m, petal(m * 22, b - d.h * 0.62, 32, 17, -90 + m * 52, 0.3, 1), pale(col, 0.1), { tex: d.tex });
      if (d.stroke) fill(c, "tflame", [petal(-27, b - 6, 48, 13, -99, 0.4, 1), petal(27, b - 6, 48, 13, -81, 0.4, 1), petal(sh, b - 2, 54, 15, -90, 0.4, 1)], d.stroke, { line: 0, soft: 0.12 });
    }
  }),
  /* a daisy: { n, r, w, tip, at_ (widest point), rows, step, colour, colour2 (inner rows), tex, edge, droop, disc, discR, discEdge, dots, inner (a second disc), cone } */
  ray: top((c, psi, T) => blooms(c, psi, T, (c2, i, front) => {
    const d = { n: 18, r: 52, w: 14, tip: 0.6, wide: 0.55, rows: 1, step: 0.17, discR: 20, ...T };
    for (let j = 0; j < d.rows; j++) ring(c, `ray${i}.${j}.`, d.n - j * (d.fewer ?? 0), d.colour2 && d.rows > 1 ? blend(d.colour, d.colour2, j / (d.rows - 1)) : j % 2 ? dark(d.colour, 0.07) : d.colour, { tex: d.tex, edge: d.edge, line: 0.9 }, (k) => {
      const n = d.n - j * (d.fewer ?? 0), P = petal(0, 0, d.r * (1 - j * d.step) * (0.95 + 0.1 * wob(k)), d.w, (k + (j % 2) * 0.5) * 360 / n - 90, d.wide, d.tip);
      return d.droop ? P.map((v, q) => (q % 2 ? v * 0.8 + 0.0085 * P[q - 1] ** 2 : v)) : P;
    });
    if (!front) return sepals(c, i);
    if (d.disc) fill(c, "disc" + i, d.cone ? oval(0, -6, d.discR, d.discR * 1.06) : oval(0, 0, d.discR), d.disc, { edge: d.discEdge, tex: d.dots ? ["dots", 5, 0.7, d.dots, 0.2] : undefined });
    if (d.inner) fill(c, "inner" + i, oval(0, 0, d.discR * 0.62), d.inner, { line: 0.6 });
  })),
  /* { colour, core, rings: [petals per ring], r, pt, tex, edge, quilt } */
  rose: top((c, psi, T) => blooms(c, psi, { leaf: "#6E8C4C", leafEdge: ["spike", 7, 2], ...T }, (c2, i, front) => {
    const d = { r: 48, rings: [7, 5, 4], pt: 0.15, ...T }, core = d.core ?? dark(d.colour, 0.3), m = d.rings.length;
    fill(c, "sepal" + i, [petal(0, 26, 36, 11, 135, 0.3, 1), petal(0, 26, 36, 11, 45, 0.3, 1)], "#7FA257");
    d.rings.forEach((n, j) => { const R = d.r * (1 - j * 0.72 / m), col = blend(d.colour, core, j / m * 0.85); ring(c, `rose${i}.${j}.`, n, col, { tex: d.tex, edge: d.edge }, (k) => petal(0, 0, R * 1.06, R * 6.3 / n, k * 360 / n + j * 31 + 12, 0.7, d.pt)); });
    if (!front) return sepals(c, i);
    const r = d.r * 0.3; fill(c, "heart" + i, oval(0, 0, r), blend(d.colour, core, 0.85), { tex: d.tex });
    if (d.quilt) lines(c, "quilt" + i, [0, 72, 144, 216, 288].map((a) => [Math.cos(a * D2R) * 4, Math.sin(a * D2R) * 4, Math.cos((a + 40) * D2R) * r * 1.5, Math.sin((a + 40) * D2R) * r * 1.5]), 1.8, 0.55);
    else lines(c, "whorl" + i, [[r * 0.8, 2, r * 0.4, -r * 0.7, -r * 0.4, -r * 0.7, -r * 0.7, 0, -r * 0.2, r * 0.5, r * 0.25, r * 0.1, 0, -r * 0.2]], 1.8, 0.6);
  })),
  /* a few broad petals: { n, r, notch, w, colour, tex, edge, eye, eyeR, stamens, blotch, pistil } */
  flat: top((c, psi, T) => blooms(c, psi, T, (c2, i, front) => {
    const d = { n: 5, r: 50, w: 1, eyeR: 12, ...T }, s = d.r / 46;
    ring(c, `flat${i}.`, d.n, d.colour, { tex: d.tex, edge: d.edge }, (k) => { const a = (k * 360 / d.n + (d.turn ?? 0)) * D2R, q = Math.cos(a), n = Math.sin(a); return blob((d.notch === 0 ? [[0, 0], [20, -14], [29, -36], [13, -47], [-13, -47], [-29, -36], [-20, -14]] : [[0, 0], [20, -16], [27, -40], [10, -47], [0, -40], [-10, -47], [-27, -40], [-20, -16]]).map(([x, y]) => [(x * d.w * q - y * n) * s, (x * d.w * n + y * q) * s])); });
    if (!front) return sepals(c, i);
    if (d.blotch) fill(c, "blotch" + i, oval(0, 0, d.blotchR ?? 23), d.blotch, { soft: 0.25, line: 0 });
    if (d.stamens) { lines(c, "filaments" + i, Array.from({ length: 12 }, (_, k) => [0, 0, Math.cos(k * 30 * D2R) * 21, Math.sin(k * 30 * D2R) * 21]), 1.2, 0.4); fill(c, "stamens" + i, Array.from({ length: 12 }, (_, k) => oval(Math.cos(k * 30 * D2R) * (20 + 3 * (k % 2)), Math.sin(k * 30 * D2R) * (20 + 3 * (k % 2)), 3, 3, 0, 9)), d.stamens, { line: 0.5 }); }
    if (d.eye) fill(c, "flateye" + i, oval(0, 0, d.eyeR), d.eye, { tex: d.eyeTex });
    if (d.pistil) { fill(c, "pistil" + i, brush([[2, -2], [18, -18], [38, -30]], 6, 5), pale(d.pistil, 0.4)); fill(c, "pollen" + i, [[28, -31], [33, -21], [37, -37], [42, -27], [45, -35]].map(([x, y]) => oval(x, y, 3.4, 3.4, 0, 9)), d.pistil, { line: 0.6 }); }
  })),
  /* { sep, pet, lip (colours), lipKind (LIPS), sl sw (sepals), pl pw pa pt (petals), sa (sepal angles), st, tex, petEdge, edge, bud } */
  orchid: top((c, psi, T) => {
    const d = { sl: 48, sw: 28, pl: 54, pw: 50, pa: 78, st: 0.4, pt: 0.05, sa: [-90, 40, 140], leaves: "low", leaf: "#6E9450", stem: "#7E8E50", ...T }, y = -76;
    foliage(c, psi, d); fill(c, "stem0", brush([[-6, 14], [-14, -30], [0, y]], 7, 6), d.stem);
    facing(c, psi, 0, y, 1.18, (front) => {
      fill(c, "sepals", d.sa.map((a) => petal(0, 0, d.sl, d.sw, a, 0.55, d.st)), d.sep, { tex: d.tex, edge: d.edge });
      if (d.pl) for (const m of [-1, 1]) fill(c, "opetal" + m, petal(0, 0, d.pl, d.pw, -90 + m * d.pa, 0.6, d.pt), d.pet ?? d.sep, { tex: d.tex, edge: d.petEdge ?? d.edge });
      if (d.tails) fill(c, "tails", [petal(-4, -24, 58, 8, -132, 0.2, 1), petal(4, -24, 58, 8, -48, 0.2, 1)], d.tails);
      front ? LIPS[d.lipKind ?? "moth"](c, d) : sepals(c, 0);
    });
  }),
  pansy: top((c, psi, T) => blooms(c, psi, T, (c2, i, front) => {
    const e = ["frill", 13, 2.4], P = (x, y, l, w, a) => petal(x, y, l, w, a, 0.62, 0);
    fill(c, "pup", [P(-4, -2, 52, 56, -118), P(4, -2, 52, 56, -62)], T.colour, { edge: e }); if (!front) return sepals(c, i);
    for (const m of [-1, 1]) fill(c, "pside" + m, P(0, 0, 52, 50, m > 0 ? 8 : 172), T.lower, { edge: e }); fill(c, "plow", P(0, -2, 52, 68, 90), T.lower, { edge: e });
    fill(c, "pmask", [petal(-4, 0, 32, 28, 170, 0.6, 0.3), petal(4, 0, 32, 28, 10, 0.6, 0.3), petal(0, 0, 36, 34, 90, 0.6, 0.2)], T.mask, { line: 0, edge: ["fur", 6, 4] }); fill(c, "peye", oval(0, 0, 7), "#F6D860", { line: 0.6 });
  }, -68)),
  iris: top((c, psi, T) => {
    const y = -66, e = ["frill", 10, 2.6], k = squash(psi, 0.65) * 1.12, t = ["radial", 0.6, 0.3, pale(T.fall, 0.75), 0.12]; stalk(c, psi, T, 0, y); foliage(c, psi, T, "strap");
    c.save(); c.translate(6 * Math.sin(psi), y); c.scale(k, 1.12);
    fill(c, "std", [petal(-3, 0, 58, 40, -118, 0.6, 0.1), petal(3, 0, 58, 40, -62, 0.6, 0.1)], dark(T.colour, 0.07), { edge: e }); fill(c, "std0", petal(0, 0, 62, 42, -90, 0.6, 0.1), T.colour, { edge: e });
    for (const m of [-1, 1]) fill(c, "fall" + m, petal(m * 3, 0, 54, 34, m > 0 ? 28 : 152, 0.65, 0), T.fall, { tex: t, edge: e }); fill(c, "fall0", petal(0, -4, 50, 42, 90, 0.65, 0), T.fall, { tex: t, edge: e });
    if (Math.cos(psi) > -0.12) fill(c, "beard", petal(0, -4, 30, 12, 90, 0.5, 0.3), T.beard, { edge: ["fur", 4, 3], line: 0.6 }); c.restore();
  }),
  lotus: top((c, psi, T) => {
    const y = -20, q = { tex: ["fade", 12, 0.4, T.tips, 0.3, 180] }, sh = 5 * Math.sin(psi);
    fill(c, "pad", blob([[-92, -14], [-40, -24], [40, -24], [92, -13], [60, 6], [-60, 6]]), T.leaf ?? "#6FA078");
    [[[-152, -28, -121, -59, -90], 88, 34], [[-164, -16, -137, -43, -106, -74], 74, 34], [[-150, -30, -118, -62, -90], 58, 34]].forEach(([L, l, w], j) => { for (const [i, a] of L.entries()) fill(c, `lotus${j}.${i}`, petal(sh * (j - 1), y, l, w, a, 0.6, 0.8), T.colour, q); });
  }),
  /* a ball of four-petalled florets: { from, to (colours across it) } */
  mophead: top((c, psi, T) => {
    stalk(c, psi, T, 0, -40); foliage(c, psi, { ...T, leafEdge: ["spike", 7, 2] }); fill(c, "mop", oval(0, -76, 54, 46), blend(T.from, T.to, 0.5), { edge: ["curl", 12, 3] });
    const G = [[], [], [], []], E = []; for (let i = 0; i < 27; i++) { const a = i * 137.5 * D2R + psi * 0.4, r = Math.sqrt((i + 0.4) / 27) * 47, x = Math.cos(a) * r, y = -76 + Math.sin(a) * r * 0.86; G[clamp(Math.floor((x + 50) / 25 + wob(i) - 0.5), 0, 3)].push([0, 1, 2, 3].map((k) => petal(x, y, 11.5, 11.5, k * 90 + i * 25, 0.6, 0.2)).flat()); E.push(oval(x, y, 2.1, 2.1, 0, 8)); }
    G.forEach((L, i) => L.length && fill(c, "floret" + i, L, blend(T.from, T.to, i / 3), { line: 0.7 })); fill(c, "floreteyes", E, "#F9F3DC", { line: 0 });
  }),
  /* upright spikes of small flowers: { colour, spikes: [[x at the top, height, x at the base], …] } */
  spikes: top((c, psi, T) => {
    const k = squash(psi); foliage(c, psi, T, "strap");
    T.spikes.forEach(([x0, h, b], i) => { const x = x0 * k; fill(c, "wire" + i, brush([[b * k, 12], [lerp(b * k, x, 0.6), -h * 0.45], [x, -h]], 4), T.leaf); for (const s of [0, 1]) { const L = []; for (let j = s; j < 6; j += 2) { const y = -h + j * 10 + 3, w = 0.8 + j * 0.09, X = lerp(x, b * k, j * 0.09); L.push(petal(X, y + 6, 15 * w, 11 * w, -148, 0.6, 0.2), petal(X, y + 6, 15 * w, 11 * w, -32, 0.6, 0.2), petal(X, y + 7, 16 * w, 11 * w, -90, 0.6, 0.2)); } fill(c, `dab${i}.${s}`, L, s ? dark(T.colour, 0.14) : T.colour, { line: 0.8 }); } });
  }),
  /* nodding bells on an arched stem: { colour, mark } */
  nod: top((c, psi, T) => {
    foliage(c, psi, T, "strap"); const k = squash(psi), one = (i, x, y, s) => { const X = x * k; fill(c, "arch" + i, brush([[0, 14], [X * 0.1, y - 14], [X * 0.55, y - 34 * s], [X, y - 20 * s], [X, y - 8 * s]], 5, 4), T.leaf); fill(c, "ovary" + i, oval(X, y - 6 * s, 8 * s, 9 * s), dark(T.leaf, 0.08)); for (const m of [-1, 1]) fill(c, `drop${i}.${m}`, petal(X, y - 2, 52 * s, 25 * s, 90 - m * 30, 0.65, 0.3), T.colour); fill(c, "tube" + i, petal(X, y, 40 * s, 30 * s, 90, 0.7, 0), T.colour); fill(c, "hem" + i, blob([[X - 12 * s, y + 27 * s], [X, y + 32 * s], [X + 12 * s, y + 27 * s], [X + 8 * s, y + 38 * s], [X, y + 35 * s], [X - 8 * s, y + 38 * s]]), T.mark, { line: 0.4 }); fill(c, "drop0" + i, petal(X - 7 * s, y - 3, 50 * s, 24 * s, 99, 0.62, 0.2), T.colour); };
    one(0, -44, -56, 0.72); one(1, 40, -78, 1.05);
  }),
  /* bells up a spire: { colour, inside, freckle } */
  spire: top((c, psi, T) => {
    foliage(c, psi, T, "low"); fill(c, "stem0", brush([[0, 14], [2, -50], [0, -122]], 9, 4), T.leaf);
    for (let j = 0; j < 5; j++) for (const m of j % 2 ? [-1, 1] : [1, -1]) { const y = -118 + j * 22, s = 0.5 + j * 0.17, a = m > 0 ? 36 : 144, x = m * 2, l = 42 * s * squash(psi, 0.7), ex = x + Math.cos(a * D2R) * l * 0.86, ey = y + Math.sin(a * D2R) * l * 0.86; fill(c, `bell${j}.${m}`, petal(x, y, l, 30 * s, a, 0.85, 0), j % 2 ? dark(T.colour, 0.06) : T.colour); if (j > 1) { fill(c, `lip${j}.${m}`, oval(ex, ey, 12 * s, 8.5 * s, a), T.inside, { line: 0.6 }); fill(c, `freck${j}.${m}`, [oval(ex - 3 * s, ey, 2 * s, 2 * s, 0, 8), oval(ex + 4 * s, ey + 2 * s, 2 * s, 2 * s, 0, 8)], T.freckle, { line: 0 }); } }
  }),
  /* a dandelion clock */
  clock: top((c, psi, T) => {
    const y = -76, A = [], B = []; stalk(c, psi, T, 0, y); foliage(c, psi, { ...T, leafEdge: ["spike", 11, 4] }, "low"); fill(c, "halo", oval(0, y, 47), "#F3F0E6", { soft: 0.12, line: 0 });
    for (let i = 0; i < 30; i++) { const a = i * 137.5 * D2R + psi * 0.3, r = 31 + 21 * ((i * 0.618) % 1), x = Math.cos(a) * r, q = y + Math.sin(a) * r; A.push([Math.cos(a) * 12, y + Math.sin(a) * 12, x, q]); for (const b of [-52, -18, 18, 52]) { const t = a + b * D2R; B.push([x, q, x + Math.cos(t) * 10, q + Math.sin(t) * 10]); } }
    lines(c, "threads", A, 1.1, 0.4); lines(c, "tufts", B, 1.1, 0.5); fill(c, "seeds", oval(0, y, 15), T.colour, { edge: ["curl", 5, 2] });
  }),
  /* a round cactus: { colour, rx, ry, y, ribs, lobes, edge, tex, spine: { colour, len, n }, crown: { colour, eye, r, n (in a ring) }, crest (a woolly cap), dots (white), graft (a green stock under it), shape: "mitre" } */
  globe: top((c, psi, T) => {
    const d = { rx: 56, ry: 46, y: -40, ribs: 7, ...T }, { rx, ry, y } = d, at = (lon, v, out = 1) => { const a = lon * D2R + psi, k = Math.sqrt(1 - v * v); return [rx * k * Math.sin(a) * out, y + ry * v * out, Math.cos(a)]; };
    if (d.graft) fill(c, "graft", blob([[-17, 14], [17, 14], [15, y + ry * 0.4], [-15, y + ry * 0.4]]), d.graft, { tex: cactusTex(d.graft) });
    if (d.pups) fill(c, "pups", d.pups.map(([x, q, r]) => oval(x * squash(psi), q, r)), dark(d.colour, 0.05));
    const P = d.shape === "mitre" ? blob([[0, y - ry * 1.12], [rx * 0.52, y - ry * 0.5], [rx, y + ry * 0.45], [rx * 0.8, y + ry], [0, y + ry * 1.1], [-rx * 0.8, y + ry], [-rx, y + ry * 0.45], [-rx * 0.52, y - ry * 0.5]]) : polar(0, y, (a) => 1).map((v, i) => (i % 2 ? y + (v - y) * ry : v * rx));
    const S = d.spine, m = P.length / 2;
    if (S) { const L = []; for (let i = 0; i < S.n; i++) { const j = Math.round(i * m / S.n) % m, x = P[2 * j], q = P[2 * j + 1]; if (q > y + ry * 0.75) continue; const a = Math.atan2((q - y) / ry, x / rx) / D2R; L.push([x * 0.95, y + (q - y) * 0.95, a - 16], [x * 0.95, y + (q - y) * 0.95, a + 16]); } needles(c, "spines", L, S.len, S.colour, 3); }
    fill(c, "globe", P, d.colour, { edge: d.lobes ? ["curl", (rx + ry) * Math.PI / d.lobes, 4] : d.edge, tex: d.tex ?? cactusTex(d.colour) });
    const R = [], W = []; for (let i = 0; i < d.ribs; i++) { const lon = i * 360 / d.ribs + 8; if (Math.cos(lon * D2R + psi) < 0.12) continue; const L = []; for (let j = 0; j <= 8; j++) { const v = -0.94 + j * 0.23, q = d.shape === "mitre" ? [Math.sin(lon * D2R + psi) * rx * (0.12 + 0.72 * j / 8), y - ry * 1.05 + ry * 2 * j / 8] : at(lon, clamp(v, -0.99, 0.99)); L.push(q[0], q[1]); if (j % 2 && j < 8) W.push([q[0], q[1]]); } R.push(L); }
    if (R.length) lines(c, "ribs", R, 1.8, 0.42);
    if (d.dots) fill(c, "wool", W.map(([x, q]) => oval(x, q, 3.6, 3.6, 0, 9)), d.dots, { line: 0.4 });
    if (S && !S.rim) needles(c, "stars", W.flatMap(([x, q], i) => [-150, -90, -30].map((a) => [x, q, a + 9 * (i % 3)])), S.len * 0.72, S.colour);
    if (d.crest) fill(c, "crest", oval(0, y - ry * 0.9, rx * 0.4, ry * 0.2), d.crest, { edge: ["fur", 5, 3] });
    const w = d.crown; if (w) for (let i = 0; i < (w.n ?? 1); i++) { const n = w.n ?? 1; if (n === 1) { posy(c, 0, 0, y - ry * (d.shape === "mitre" ? 1.12 : 0.9), w.r, w.colour, w.eye, 9); continue; } const a = i * TAU / n + psi, z = Math.cos(a); if (z < -0.5) continue; posy(c, i, Math.sin(a) * rx * 0.66, y - ry * 0.72 + z * ry * 0.2, w.r, w.colour, w.eye); }
  }),
  /* standing columns: { colour, list: [[lon, out, height, width], …], spine, wool (hair colour), bloom: { colour, inner, r } } */
  columns: top((c, psi, T) => {
    const L = T.list.map(([lon, o, h, w], i) => { const a = lon * D2R + psi; return { x: Math.sin(a) * o, z: o ? Math.cos(a) * o : 0, h, w, i }; }).sort((a, b) => a.z - b.z);
    for (const { x, h, w, i } of L) {
      const P = [], n = 10; for (let k = 0; k <= n; k++) { const a = Math.PI + Math.PI * k / n; P.push(x + Math.cos(a) * w, -h + w + Math.sin(a) * w); } P.push(x + w, 14, x - w, 14);
      if (T.spine) { const S = []; for (let k = 0; k < 7; k++) { const y = -h + w * 0.7 + k * 13; if (y > -16) break; S.push([x - w * 0.95, y, 190], [x + w * 0.95, y, -10]); } needles(c, "spines" + i, S, T.spine.len, T.spine.colour, 3); }
      fill(c, "column" + i, P, T.colour, { tex: cactusTex(T.colour), edge: T.wool ? ["fur", 9, 7] : undefined });
      if (T.wool) for (let j = 0; j < 5; j++) fill(c, `wool${i}.${j}`, Array.from({ length: 5 }, (_, k) => petal(x - w * 0.95 + k * w * 0.46 + (j % 2) * 4, -h - 4 + j * 19, 34 + 6 * wob(k + j * 5), 13, 90 + (2 - k) * 9, 0.35, 1)), T.wool, { line: 0.6 });
      else { const e = [-0.42, 0.42].map((t) => { const s = clamp(Math.sin(Math.asin(t) + psi * 0.35), -0.8, 0.8); return [x + s * w, -h + w * 0.55, x + s * w, 0]; }); lines(c, "crib" + i, e, 1.8, 0.4); if (T.spine) needles(c, "stitch" + i, e.flatMap(([X, y]) => [0, 1, 2, 3].flatMap((k) => (y + 8 + k * 16 > -14 ? [] : [[X, y + 8 + k * 16, 200], [X, y + 8 + k * 16, -20]]))), T.spine.len * 0.7, T.spine.colour); }
    }
    const b = T.bloom; if (b) facing(c, psi, b.x ?? 0, b.y, 1, (front) => { fill(c, "outer", Array.from({ length: 11 }, (_, k) => petal(0, 0, b.r * 1.22, 11, k * 360 / 11 - 90, 0.45, 1)), b.outer, { line: 0.8 }); ring(c, "night", 12, b.colour, {}, (k) => petal(0, 0, b.r, 21, k * 30 - 75, 0.6, 0.7)); if (front) fill(c, "nighteye", oval(0, 0, 14), b.eye, { edge: ["fur", 5, 4] }); });
  }),
  /* flat pads: { colour, list: [[x, y, rx, ry, rot], …] back to front, dots, fruit: { colour, at: [[x, y, rot], …] } } */
  pads: top((c, psi, T) => {
    const k = squash(psi, 0.55); if (T.fruit) T.fruit.at.forEach(([x, y, r], i) => fill(c, "fruit" + i, petal(x * k, y, 24, 15, r - 90, 0.62, 0), T.fruit.colour));
    T.list.forEach(([x, y, a, b, r], i) => { const P = oval(x * k, y, a * squash(psi, 0.7), b, r), D = []; fill(c, "pad" + i, P, i % 2 ? dark(T.colour, 0.06) : T.colour); for (const [p, q] of [[0, -0.62], [-0.45, -0.25], [0.45, -0.25], [0, 0.08], [-0.42, 0.42], [0.42, 0.42]]) { const s = Math.sin(r * D2R), n = Math.cos(r * D2R), X = p * a, Y = q * b; D.push([(x + X * n - Y * s) * k, y + X * s + Y * n]); } T.prick ? needles(c, "pprick" + i, D.flatMap(([X, Y]) => [-130, -50].map((t) => [X, Y, t])), 8, T.dots) : fill(c, "pdots" + i, D.map(([X, Y]) => oval(X, Y, 3, 3, 0, 9)), T.dots, { line: 0 }); });
  }),
  /* a fuzzy branching cholla */
  cholla: top((c, psi, T) => {
    const k = squash(psi, 0.55), arm = (i, a, b, d, e, r) => { const P = brush([[a * k, b], [(a + d) / 2 * k, (b + e) / 2 - 2], [d * k, e]], r * 2), O = [...oval(d * k, e, r, r, 0, 16)], N = []; for (let j = 0; j < 16; j++) { const t = j / 8 - 0.05, m = j % 2 ? 1 : -1, L = Math.hypot((d - a) * k, e - b) || 1, nx = -(e - b) / L * m, ny = (d - a) * k / L * m; if (t > 1) { const q = (-160 + (j - 9) * 28) * D2R; N.push([d * k + Math.cos(q) * r * 0.9, e + Math.sin(q) * r * 0.9, q / D2R]); } else N.push([lerp(a, d, t) * k + nx * r * 0.9, lerp(b, e, t) + ny * r * 0.9, Math.atan2(ny, nx) / D2R]); } needles(c, "fuzz" + i, N, 13, T.spine, 4); fill(c, "arm" + i, [P, O], T.colour, { edge: ["fur", 5, 3] }); };
    arm(0, 0, -26, -44, -54, 14); arm(1, -42, -52, -52, -88, 12); arm(2, 0, -40, 46, -66, 14); arm(3, 44, -66, 56, -98, 12); arm(4, 0, 12, 0, -92, 20);
    needles(c, "stars", [[-7, -84], [8, -70], [-8, -54], [7, -38], [-4, -24]].flatMap(([x, y]) => [-150, -95, -40].map((a) => [x, y, a])), 10, T.spine, 3);
  }),
  /* arching chains of flat links with a flower at each end */
  links: top((c, psi, T) => {
    const k = squash(psi, 0.6); let id = 0;
    for (const [m, n, a0, d] of [[-1, 4, -88, 31], [1, 4, -84, 31], [-1, 3, -112, 14], [1, 3, -108, 12]]) { let x = m * 8, y = 2; for (let i = 0; i < n; i++) { const a = (a0 + i * d) * D2R, X = x + m * Math.cos(a) * 30, Y = y + Math.sin(a) * 30; fill(c, "link" + id++, petal(x * k, y, 34, 24, Math.atan2(Y - y, (X - x) * k) / D2R, 0.65, 0), i % 2 ? dark(T.colour, 0.07) : T.colour, { edge: ["spike", 11, 2.6] }); x = X; y = Y; } const e = Math.atan2(Math.sin((a0 + n * d) * D2R), m * Math.cos((a0 + n * d) * D2R)) / D2R; fill(c, "trumpet" + id, [-38, 0, 38].map((t) => petal(x * k, y, 30, 14, e + t, 0.5, 0.8)), T.flower, { line: 0.9 }); }
  }),
  /* zigzag ribbons spilling over the rim */
  zigzag: top((c, psi, T) => {
    const k = squash(psi, 0.6); T.ribbons.forEach((R, r) => { const S = spline(R.map(([x, y]) => [x * k, y]), false, 8), n = S.length / 2, A = [], B = [], C = []; for (let i = 0; i < n; i += 2) { const p = Math.max(0, i - 1), q = Math.min(n - 1, i + 1), dx = S[2 * q] - S[2 * p], dy = S[2 * q + 1] - S[2 * p + 1], l = Math.hypot(dx, dy) || 1, z = i % 4 ? 15 : 5, w = i % 4 ? 5 : 15; A.push([S[2 * i] - dy / l * z, S[2 * i + 1] + dx / l * z]); B.push([S[2 * i] + dy / l * w, S[2 * i + 1] - dx / l * w]); C.push(S[2 * i], S[2 * i + 1]); } fill(c, "ribbon" + r, [...A, ...B.reverse()].flat(), r % 2 ? dark(T.colour, 0.08) : T.colour); lines(c, "midrib" + r, [C], 1.4, 0.4); });
  }),
};
