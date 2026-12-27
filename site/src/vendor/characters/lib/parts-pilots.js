/* lib/parts-pilots.js — the creatures that sit in a glass bowl and drive the suit.

   A pilot's data (head.pilot) is short: a kind, some sizes, colours, markings.
   Its builder in BUILD turns that into a small 3D scene of three primitives,
   which draw() turns with the head and paints back to front:

     ball   an ellipsoid        { at: [x, y, z], r: [w, h, l], col, marks, tex, edge, blunt }
     tube   a tapering stroke   { pts: [[x, y, z], …], w: [start, middle, end], col, bands, dots }
     flat   a cut-out           { pts: [[a, b], …], at, plane, col, marks, edge }
              plane "front" lies across the creature, "side" along it, "bill" always faces the viewer

   Units: 1 = the head's half height; x to its left as we see it from the front +,
   y down, z forward. Any scene part may have o (draw order, + nearer) and both
   (mirror x). Any pilot takes add: [parts] for whatever its builder lacks.
   turn: how far (radians) the body is turned beyond the face, so its side shows.
   A colour is CSS or "skin" / "shade" / "mark" (from the head's hue, sat, light).
   Everything is squeezed softly to stay inside the glass.                       */

import { CORE_PARTS, geometry, mark, solid } from "./parts.js";

const TAU = Math.PI * 2, D2R = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;

/* ---- outlines: lists of [x, y] ---- */
function spline(P, closed, k = 6) {
  const n = P.length, o = [], at = (i) => (closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; o.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } }
  if (!closed) o.push(P[n - 1]);
  return o;
}
/* a stroke's outline; w = [start, middle, end] full widths */
function stroke(C, w) {
  const n = C.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, t = i / (n - 1);
    const q = 0.5 * lerp(t < 0.5 ? w[0] : w[2], w[1], Math.sin(t * Math.PI)); L.push([C[i][0] - dy / l * q, C[i][1] + dx / l * q]); R.push([C[i][0] + dy / l * q, C[i][1] - dx / l * q]);
  }
  return [L, R];
}
/* rough a contour: edge = ["spike" | "frill", how many, how far] */
function rough(P, [kind, n, amp]) {
  const N = P.length, len = [0]; for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N]; len.push(len[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  let area = 0; for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N]; area += a[0] * b[1] - b[0] * a[1]; }
  const o = [], m = n * 6, T = len[N], s = area > 0 ? 1 : -1; let j = 0;
  for (let i = 0; i < m; i++) { const d = T * i / m; while (len[j + 1] < d) j++; const a = P[j], b = P[(j + 1) % N], l = len[j + 1] - len[j] || 1, t = (d - len[j]) / l, f = (i % 6) / 6, h = amp * (kind === "spike" ? 1 - Math.abs(f - 0.5) * 2 : Math.sin(f * Math.PI)); o.push([lerp(a[0], b[0], t) + (b[1] - a[1]) / l * h * s, lerp(a[1], b[1], t) - (b[0] - a[0]) / l * h * s]); }
  return o;
}
const ring = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos(TAU * i / n), y + ry * Math.sin(TAU * i / n)]);
const spiral = (x, y, r, turns, a0 = 0.6, n = 40) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = a0 - t * turns * TAU, q = r * (1 - t) ** 1.1; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });

/* ---- markings on a ball, besides CORE_PARTS: lon 0 = its front, ±90 = its flanks ---- */
const BALL_MARKS = {
  ...CORE_PARTS,
  /* a hoop round the body's long axis, from t[0] to t[1] (−1 tail … 1 nose) */
  hoop: { layer: "skin", draw(c, g, p) {
    let [t0, t1] = p.t, k = g.cP, s = g.sP; if (k < 0) { [t0, t1] = [-t1, -t0]; k = -k; s = -s; }   // seen from behind: the same, back to front
    const S = Math.abs(s), dir = s < 0 ? -1 : 1, limb = (a0) => { const o = []; for (let i = 0; i <= 12; i++) { const a = a0 * (1 - i / 12); o.push([Math.cos(a) * 1.05, Math.sin(a) * 1.05]); } return o; };
    // the upper edge of all that lies in front of t, as seen: the hoop where it shows, then the limb
    const edge = (t) => {
      const q = Math.sqrt(Math.max(0, 1 - t * t)); if (t <= -1 || t * k <= -q * S) return limb(Math.PI); if (t >= 1) return [[t * S, 0], [t * S, 0]];
      const all = t * k >= q * S, f = all ? 0 : Math.acos(Math.max(-1, Math.min(1, t * k / S / q))), o = []; for (let i = 0; i <= 16; i++) { const a = lerp(Math.PI, f, i / 16); o.push([t * S + q * Math.cos(a) * k, q * Math.sin(a)]); }
      return all ? o : [...o, ...limb(Math.atan2(o[16][1], o[16][0]))];
    };
    const A = edge(t0), B = edge(t1).reverse(), e = (P) => [P[0], -0.03];
    mark(c, [-1, 1].map((m) => [e(A[0]), ...A, e(A[A.length - 1]), e(B[0]), ...B, e(B[B.length - 1])].flatMap(([x, y]) => [x * dir * g.rxA, m * y * g.hR])), p.colour, g.outline, { soft: p.soft });
  } },
  /* { at: [[lon, y], …], r, colour, both } */
  dots: { layer: "skin", draw(c, g, p) { const L = []; for (const m of p.both ? [1, -1] : [1]) for (const [lon, y] of p.at) { const q = g.surf(m * lon, y); if (q.depth > 0.12) L.push(ring(q.x, q.y, p.r * g.hR * Math.max(0.35, q.depth), p.r * g.hR, 14).flat()); } if (L.length) mark(c, L, p.colour, g.outline); } },
  /* a stroke over the surface: { pts: [[lon, y], …], w, colour, both } */
  line: { layer: "skin", draw(c, g, p) { for (const m of p.both ? [1, -1] : [1]) { const Q = spline(p.pts, false).map(([lon, y]) => g.surf(m * lon, y)).filter((q) => q.depth > -0.05).map((q) => [q.x, q.y]); if (Q.length < 3) continue; const [L, R] = stroke(Q, [p.w * g.hR, p.w * g.hR, (p.w1 ?? p.w) * g.hR]); mark(c, [...L, ...R.reverse()].flat(), p.colour, g.outline); } } },
};

/* ---- the scene painter ---- */
function draw(c, hd, o, U, C) {
  const p = hd.pilot; let S = SCENES.get(p); if (!S) SCENES.set(p, S = BUILD[p.kind](p));
  const z = p.scale ?? S.scale ?? 1, u = U * z;
  const psi = o.psi ?? 0, yaw = psi + (S.turn ?? 0), s = Math.sin(yaw), k = Math.cos(yaw), col = (v) => C[v] ?? v;
  const fit = ([x, y]) => { const X = x * z, v = y * z + 0.08, d = Math.hypot(X, v); if (d <= 0.84) return [x * u, y * u]; const q = (0.84 + 0.17 * Math.tanh((d - 0.84) / 0.2)) / d; return [X * q * U, (v * q - 0.08) * U]; };
  const to = ([x, y, z = 0]) => [x * k + z * s, y], depth = ([x, , z = 0]) => z * k - x * s, flat = (P) => P.map(fit).flat();
  const paint = (P, q, L = P) => { c.part = q.id; solid(c, flat(q.edge ? rough(P, q.edge) : P), col(q.col)); return flat(L); };
  const DRAW = {
    ball(q) {
      const [x, y] = to(q.at), [w, h, l] = q.r, rx = Math.hypot(w * k, l * s), e = 2 / (q.blunt ?? 2), P = ring(0, 0, 1, 1, 44).map(([a, b]) => [x + rx * Math.sign(a) * Math.abs(a) ** e, y + h * b]);
      const R = q.edge ? rough(P, q.edge) : P; c.part = q.id; solid(c, flat(R), col(q.col));
      const out = P.map(fit).map(([a, b]) => [a - x * u, b - y * u]).flat();
      c.save(); c.translate(x * u, y * u); const g = geometry({ hR: h * u, hRx: w * u, rxA: rx * u, psi: Math.atan2(l * s, w * k), C, outline: out });
      if (q.tex) { const [n, sc, ...r] = q.tex; mark(c, out, r[1], out, { only: true, tex: [n, n === "meridian" || n === "radial" ? sc : sc * u, ...r] }); }
      if (q.marks) { const was = c.part, M = q.marks.map((m) => (C[m.colour] ? { ...m, colour: C[m.colour] } : m)); M.forEach((m, i) => { c.part = q.id + "m" + i; const K = BALL_MARKS[m.kind]; if (!K) throw Error("no such marking: " + m.kind); K.draw(c, g, m); }); c.part = was; }
      c.restore();
    },
    tube(q) {
      const L3 = q.pts.length > 2 ? spline(q.pts, false) : [q.pts[0], q.pts[0].map((v, i) => (v + q.pts[1][i]) / 2), q.pts[1]], M = L3.map(to), [L, R] = stroke(M, q.w), P = [...L, ...[...R].reverse()], clip = paint(P, q), n = M.length - 1;
      if (q.bands) { const [N, duty, colour] = q.bands, B = []; for (let i = 0; i < N; i++) { const a = Math.round((i + 0.3) / N * n), b = Math.max(a + 1, Math.round((i + 0.3 + duty) / N * n)); if (b <= n) B.push(flat([...L.slice(a, b + 1), ...R.slice(a, b + 1).reverse()])); } c.part = q.id + "b"; mark(c, B, col(colour), clip); }
      if (q.dots) { const [N, r, colour] = q.dots, B = []; for (let i = 1; i <= N; i++) { const a = Math.round(i / (N + 1) * n), m = [lerp(M[a][0], R[a][0], 0.35), lerp(M[a][1], R[a][1], 0.35)]; B.push(flat(ring(...m, r, r, 12))); } c.part = q.id + "d"; mark(c, B, col(colour), clip); }
      if (q.stripe) { const [w, colour, off = 0] = q.stripe, Q = M.map((m, i) => [lerp(m[0], (off > 0 ? R : L)[i][0], Math.abs(off)), lerp(m[1], (off > 0 ? R : L)[i][1], Math.abs(off))]), [a, b] = stroke(Q, [w, w, w * 0.6]); c.part = q.id + "s"; mark(c, flat([...a, ...b.reverse()]), col(colour), clip); }
    },
    flat(q) {
      const [ox, oy, oz = 0] = q.at ?? [0, 0, 0], base = to([ox, oy, oz]), sg = q.m ?? 1, thin = (v) => (Math.abs(v) < (q.thin ?? 0.25) ? (v < 0 ? -1 : 1) * (q.thin ?? 0.25) : v);
      const f = q.plane === "side" ? ([a, b]) => [base[0] + a * thin(s), oy + b] : q.plane === "bill" ? ([a, b]) => [base[0] + a * sg, oy + b] : ([a, b]) => [base[0] + a * sg * thin(k), oy + b];
      const P = (q.sharp ? q.pts : spline(q.pts, true)).map(f), clip = paint(P, q);
      (q.marks ?? []).forEach((m, i) => {
        const Q = []; if (m.dots) for (const [x, y, r, r2] of m.dots) Q.push(flat(ring(x, y, r, r2 ?? r, 14).map(f)));
        for (const l of m.lines ?? (m.line ? [m.line] : [])) { const [a, b] = stroke(l.length > 2 ? spline(l, false) : [l[0], [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2], l[1]], [m.w, m.w, m.w1 ?? m.w]); Q.push(flat([...a, ...b.reverse()].map(f))); }
        if (m.pts) Q.push(flat(spline(m.pts, true).map(f)));
        c.part = q.id + "m" + i; mark(c, Q, col(m.colour), clip, { soft: m.soft });
      });
      if (q.tex) { const [n, sc, ...r] = q.tex; c.part = q.id + "t"; mark(c, clip, r[1], clip, { only: true, tex: [n, n === "meridian" || n === "radial" ? sc : sc * u, ...r] }); }
    },
  };
  if (p.floor) {                                            // a terrarium: moss along the bottom of the glass, and a leaf
    const G = []; for (let i = 0; i <= 24; i++) { const a = lerp(0.2, 0.8, i / 24) * Math.PI; G.push([Math.cos(a) * 1.1, Math.sin(a) * 1.1 - 0.08]); }
    const y = G[0][1]; for (let i = 1; i < 12; i++) G.push([lerp(-0.86, 0.86, i / 12), y - 0.05 - 0.035 * Math.sin(i * 2.1)]);
    c.part = "floor"; solid(c, G.map(([a, b]) => [a * U, b * U]).flat(), p.floor);
    if (p.leaf !== false) for (const [x, a, l] of [[0.72, -62, 0.42], [0.66, -104, 0.32], [-0.74, -112, 0.34]]) { const e = [x + Math.cos(a * D2R) * l, 0.64 + Math.sin(a * D2R) * l], [A, B] = stroke(spline([[x, 0.64], [(x + e[0]) / 2, (0.64 + e[1]) / 2], e], false), [0.03, 0.14, 0.02]); c.part = "frond" + x; solid(c, flat([...A, ...B.reverse()].map(([a, b]) => [a / z, b / z])), p.leaf ?? "#7FA85A"); }
  }
  for (const q of S.sorted ??= expand(S.parts)) q.d = (q.o ?? 0) + (q.at ? depth(q.at) : depth(q.pts[Math.floor(q.pts.length * 0.6)]));
  for (const q of [...S.sorted].sort((a, b) => a.d - b.d)) DRAW[q.type](q);
  const F = S.face; let X = to(F.at)[0];
  if (S.hull) {                                             // keep the far eye on the fish, and the fish's face inside the glass
    const [w, l, z0] = S.hull, m = X < 0 ? -1 : 1, az = Math.asin(Math.min(0.98, (hd.eyeSpace ?? 0.5) * F.s / F.r)), lim = Math.min(z0 * s * m + Math.hypot(w * k, l * s), 0.95 / z) - F.r * Math.sin(Math.min(Math.PI / 2, Math.max(0, psi * m) + az)) - 0.07;
    X = m * Math.min(X * m, Math.max(0, lim));
    if (p.clear) {                                          // stripes stop short of the eyes: a little bare skin round each
      const P = flat(ring(z0 * s, p.y ?? 0.02, Math.hypot(w * k, l * s), p.h ?? 0.6, 40)), q = 0.27 * F.s, dy = (o.faceDrop ?? 0) * F.s; c.part = "clear";
      for (const e of [az, -az]) { const d = Math.cos(e + psi); if (d > 0.05) { c.part = "clear" + (e > 0 ? 1 : 0); mark(c, flat(ring(X + F.r * Math.sin(e + psi), F.at[1] + dy * d, q * Math.max(0.4, d), q * 1.05)), col(F.ground ?? p.ground ?? "skin"), P); } }
    }
  }
  c.translate(X * u, 0);
  return { r: F.r * z, y: F.at[1] * z, s: F.s * z, ground: col(F.ground ?? p.ground ?? "skin") };
}
const SCENES = new WeakMap();
/* mirror the paired parts, and give each a name of its own */
function expand(L) {
  const o = [], neg = (P) => [-P[0], ...P.slice(1)];
  L.filter(Boolean).forEach((q, i) => { o.push({ ...q, id: "p" + i }); if (q.both) o.push({ ...q, id: "p" + i + "r", m: -1, ...(q.at && { at: neg(q.at) }), ...(q.type === "tube" && { pts: q.pts.map(neg) }) }); });
  return o;
}

/* ---- the builders ---- */
const TAILS = {                                            // [back, y] from the stalk; × length, × half height
  fork: [[0.1, -0.2], [-0.5, -0.8], [-1, -1], [-0.62, 0], [-1, 1], [-0.5, 0.8], [0.1, 0.2]],
  moon: [[0.1, -0.2], [-0.4, -0.75], [-1.15, -1.1], [-0.5, -0.3], [-0.5, 0.3], [-1.15, 1.1], [-0.4, 0.75], [0.1, 0.2]],
  fan: [[0.1, -0.25], [-0.6, -0.75], [-1, -0.9], [-1.05, 0], [-1, 0.9], [-0.6, 0.75], [0.1, 0.25]],
  round: [[0.1, -0.3], [-0.5, -0.8], [-1, -0.5], [-1.1, 0], [-1, 0.5], [-0.5, 0.8], [0.1, 0.3]],
  shark: [[0.1, -0.2], [-0.5, -0.7], [-1.1, -1.5], [-0.62, 0], [-0.9, 0.8], [-0.4, 0.45], [0.1, 0.2]],
  veil: [[0.1, -0.2], [-0.5, -0.9], [-1.2, -0.7], [-0.9, -0.1], [-1.3, 0.7], [-0.7, 1.2], [0.1, 0.3]],
};
const DORSALS = {                                          // [z, height], front to back; z × body length
  even: [[0.5, 0], [0.38, 0.8], [0, 1], [-0.5, 0.85], [-0.72, 0]],
  sail: [[0.4, 0], [0.24, 1], [-0.1, 0.95], [-0.45, 0.5], [-0.6, 0]],
  back: [[0.4, 0], [0.05, 0.45], [-0.5, 0.95], [-0.95, 1.25], [-0.62, 0]],
  shark: [[0.36, 0], [0.05, 0.7], [-0.3, 1.1], [-0.24, 0.5], [-0.24, 0]],
  small: [[0.1, 0], [-0.02, 0.9], [-0.28, 0.85], [-0.32, 0]],
  two: [[0.45, 0], [0.3, 0.9], [0.05, 0.4], [-0.2, 0.9], [-0.55, 0.6], [-0.62, 0]],
};
const BUILD = {
  /* a fish ("swim"). h, w, l: half height, width, length; tail [shape, length, half height, colour]; dorsal, anal [shape, height, colour];
     pec (colour); clear: bare skin round the eyes, for a fish whose stripes would cross them; marks on the body (hoop = a bar, line = a stripe, …); face at the front, size s */
  swim(p) {
    const h = p.h ?? 0.6, w = p.w ?? 0.5, l = p.l ?? 0.74, z = p.z ?? 0.12, y = p.y ?? 0.02, fin = p.fin ?? "shade", [tk, tl, th, tc = fin, tm] = p.tail ?? ["fan", 0.34, 0.36], L = [];
    const top = (S, H, cl, sg, m) => ({ type: "flat", plane: "side", at: [0, y, z], o: -0.35, col: cl, sharp: false, marks: m, pts: [...DORSALS[S].map(([a, b]) => [a * l, sg * (h * Math.sqrt(Math.max(0, 1 - a * a)) * 0.86 + b * H)]), [0, sg * h * 0.4]] });
    L.push({ type: "flat", plane: "side", at: [0, y + (p.tailY ?? 0), z - l * 0.88], thin: 0.3, o: -0.2, col: tc, edge: p.tailEdge, marks: tm, pts: TAILS[tk].map(([a, b]) => [a * tl, b * th]) });
    if (p.dorsal !== false) { const [S, H, cl = fin, m] = p.dorsal ?? ["sail", 0.24]; L.push(top(S, H, cl, -1, m)); }
    if (p.anal !== false) { const [S, H, cl = fin, m] = p.anal ?? ["small", 0.16]; L.push(top(S, H, cl, 1, m)); }
    if (p.pec !== false) { const s = p.pecL ?? 0.3; L.push({ type: "tube", both: true, pts: [[w * 0.8, y + h * 0.28, z + 0.05], [w + s * 0.45, y + h * 0.36, z - 0.06], [w + s * 0.8, y + h * 0.5 + (p.pecDrop ?? 0), z - 0.22]], w: [s * 0.3, s * (p.pecW ?? 0.8), s * 0.24], col: p.pec ?? fin, o: 0.1, bands: p.pecBands }); }
    L.push({ type: "ball", at: [0, y, z], r: [w, h, l], blunt: p.blunt ?? 2.25, col: p.col ?? "skin", marks: p.marks, tex: p.tex, edge: p.edge });
    const r = p.faceR ?? Math.min(w, 0.5) * 1.02;
    return { scale: 1.2, hull: [w, l, z], turn: p.turn ?? 0.62, parts: [...L, ...(p.add ?? [])], face: { at: [0, y + (p.faceY ?? -0.1), z + l - r - (p.faceBack ?? -0.06)], r, s: p.s ?? 0.84 } };
  },
  /* a long fish: a head in front, the body looped up behind it. girth; bands, stripe, dots along the body */
  long(p) {
    const g = p.girth ?? 0.44, c = p.col ?? "skin", fin = p.fin ?? "shade", [w, h, l] = p.head ?? [0.42, 0.42, 0.5];
    const path = p.path ?? [[0, 0.26, 0.2], [0, 0.42, -0.4], [0, 0.1, -0.86], [0, -0.42, -0.72], [0, -0.7, -0.2], [0, -0.66, 0.3]], P = path.map((q) => [...q]), e = P[P.length - 1], [tk, tl, th, tc = fin] = p.tail ?? [null];
    return { scale: 1.14, turn: p.turn ?? 0.75, parts: [
      p.ridge && { type: "tube", pts: P, w: [g * 1.25, g * 1.42, p.tip ?? 0.12], col: p.ridge, edge: p.ridgeEdge, o: -0.45 },
      tk && { type: "flat", plane: "side", at: e, thin: 0.5, o: -0.3, col: tc, pts: TAILS[tk].map(([a, b]) => [-a * tl, b * th]) },
      { type: "tube", pts: P, w: [g * 0.9, g, p.tip ?? 0.12], col: c, bands: p.bands, stripe: p.stripe, dots: p.dots, o: -0.4 },
      p.pec !== false && { type: "tube", both: true, pts: [[w * 0.7, 0.3, 0], [w + 0.14, 0.38, -0.08], [w + 0.24, 0.52, -0.16]], w: [0.08, 0.2, 0.06], col: p.pec ?? fin, o: 0.05 },
      { type: "ball", at: [0, 0.2, 0.3], r: [w, h, l], col: c, blunt: 2.2, marks: p.marks, tex: p.tex }, ...(p.add ?? [])],
      face: { at: [0, p.faceY ?? 0.12, 0.3 + l - w - 0.02], r: w, s: p.s ?? 0.78 } };
  },
  /* an octopus or squid. mantle [w, h], its top: "dome" or "point"; fins { y, w, h, col }; arms { n, len, w, col, dots, bands }; web colour; clubs (two long arms) */
  octo(p) {
    const [w, h] = p.mantle ?? [0.54, 0.6], c = p.col ?? "skin", A = p.arms ?? {}, n = A.n ?? 8, W = A.w ?? 0.2, len = A.len ?? 1, y = p.y ?? -0.12, y0 = y + h * 0.72, L = [], pt = p.top === "point";
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, X = Math.sin(a), Z = Math.cos(a), up = (i % 2 ? 0.1 : 0) + (A.up ?? 0); L.push({ type: "tube", pts: [[X * w * 0.55, y0 + 0.02, Z * w * 0.55], [X * 0.52 * len, y0 + 0.24, Z * 0.52 * len], [X * 0.8 * len, y0 + 0.32 - up, Z * 0.8 * len], [X * 0.98 * len, y0 + 0.12 - up * 1.5, Z * 0.98 * len], [X * 0.84 * len, y0 - 0.02 - up, Z * 0.84 * len]], w: [W * 1.3, W, W * 0.32], col: A.col ?? c, dots: A.dots, bands: A.bands, o: Z > 0 ? 0.25 : -0.3 }); }
    if (p.web) L.push({ type: "flat", plane: "bill", at: [0, y0, 0], col: p.web, o: 0.3, edge: p.webEdge, pts: [[-w * 0.5, -0.2], [w * 0.5, -0.2], [w * 1.25, 0.26], [w * 0.7, 0.36], [0, 0.42], [-w * 0.7, 0.36], [-w * 1.25, 0.26]] });
    if (p.fins) { const f = p.fins; L.push({ type: "flat", both: true, plane: "front", thin: 0.45, at: [w * (f.in ?? 0.55), y + f.y, -0.08], col: f.col ?? c, edge: f.edge, o: -0.2, pts: [[-0.12, -f.h * 0.4], [f.w * 0.6, -f.h * 0.5 - (f.up ?? 0)], [f.w, -(f.up ?? 0) * 0.8], [f.w * 0.6, f.h * 0.4], [-0.12, f.h * 0.5]] }); }
    if (pt) L.push({ type: "flat", plane: "bill", at: [0, y, 0], col: c, o: 0.02, marks: p.stripes, tex: p.tex, pts: [[0, -h * 1.3], [w * 0.4, -h * 1.02], [w * 0.82, -h * 0.35], [w * 0.96, h * 0.25], [w * 0.7, h * 0.78], [0, h * 0.9], [-w * 0.7, h * 0.78], [-w * 0.96, h * 0.25], [-w * 0.82, -h * 0.35], [-w * 0.4, -h * 1.02]] });
    else L.push({ type: "ball", at: [0, y, 0], r: [w, h, w * 1.08], col: c, marks: p.marks, tex: p.tex, edge: p.edge, o: 0.35 });
    return { scale: 1.1, turn: 0, parts: [...L, ...(p.add ?? [])], face: { at: [0, p.faceY ?? -0.17, 0], r: w * 0.96, s: p.s ?? 0.84 } };
  },
  /* a head in front of a shell: snails, nautilus. shell { r, at, col, spiral [colour, width, turns], bands [[f, colour, w]], marks, edge, pts };
     stalks { len, col, tip }; foot colour; feelers { n, col } */
  shell(p) {
    const s = p.shell, c = p.col ?? "skin", R = s.r ?? 0.62, at = s.at ?? [0, -0.16, -0.42], r = p.headR ?? 0.44, hy = p.headY ?? 0.24, L = [], rib = [];
    for (const [f, cl, w] of s.bands ?? []) rib.push({ line: spiral(0, 0, R * f, s.turns ?? 2.2), w, w1: 0.02, colour: cl });
    if (s.spiral !== false) rib.push({ line: spiral(0, 0, R * 0.97, s.turns ?? 2.2), w: 0.045, w1: 0.03, colour: s.spiral ?? "#5B4A48" });
    L.push({ type: "flat", plane: "bill", at, col: s.col, edge: s.edge, tex: s.tex, marks: [...(s.marks ?? []), ...rib], pts: s.pts ?? ring(0, 0, R * 1.02, R, 16), o: -0.1 });
    if (p.foot !== false) L.push({ type: "tube", pts: [[0, 0.62, 0.55], [0, 0.72, 0], [0, 0.7, -0.5], [0, 0.72, -0.95]], w: [0.4, 0.34, 0.08], col: p.foot ?? c, o: -0.2 });
    if (p.stalks) { const q = p.stalks, tp = [0.27, hy - r * 0.7 - (q.len ?? 0.34), 0.36]; L.push({ type: "tube", both: true, pts: [[0.16, hy - r * 0.6, 0.26], [0.2, hy - r - 0.12, 0.3], tp], w: [0.12, 0.09, 0.08], col: q.col ?? c, o: 0.05 }, { type: "ball", both: true, at: tp, r: [q.r ?? 0.07, q.r ?? 0.07, q.r ?? 0.07], col: q.tip ?? "#4E4650", o: 0.1 }); }
    if (p.feelers) { const { n = 7, col, len = 0.4 } = p.feelers; for (let i = 0; i < n; i++) { const x = lerp(-1, 1, i / (n - 1)); L.push({ type: "tube", pts: [[x * r * 0.7, hy + r * 0.5, 0.34], [x * r * 1.05, hy + r + 0.1, 0.42], [x * (r + len * 0.75), hy + r + len * (0.62 - 0.35 * Math.abs(x)), 0.46]], w: [0.12, 0.1, 0.05], col: col ?? c, o: -0.05 }); } }
    L.push({ type: "ball", at: [0, hy, 0.24], r: [r, p.headH ?? r, r * 1.05], col: c, marks: p.marks, tex: p.tex, o: 0.3 });
    return { scale: 1.16, turn: p.turn ?? 0.6, parts: [...L, ...(p.add ?? [])], face: { at: [0, hy + (p.faceY ?? -0.06), 0.24], r: r * 0.98, s: p.s ?? 0.76 } };
  },
  /* an insect: a face in front, its back rising behind. back { r, at, col, marks, seam, edge }; head [w, h]; collar (the plate between) colour;
     wings { col, len, w, ang [..], n }; feelers { len, col, club, out }; legs colour */
  bug(p) {
    const [w, h] = p.head ?? [0.5, 0.44], hy = p.headY ?? 0.18, b = p.back, L = [], c = p.col ?? "skin";
    if (b) { const at = b.at ?? [0, -0.1, -0.3], r = b.r ?? [0.76, 0.72, 0.7]; L.push({ type: "ball", at, r, col: b.col, tex: b.tex, edge: b.edge, marks: [...(b.marks ?? []), ...(b.seam === false ? [] : [{ kind: "line", pts: [[0, -0.99], [0, -0.5], [0, 0], [0, 0.6]], w: 0.05, colour: b.seam ?? "#4A4450" }])] }); }
    if (p.collar) L.push({ type: "ball", at: [0, hy - 0.16, -0.02], r: [w * 1.18, h * 1.0, 0.44], col: p.collar, marks: p.collarMarks });
    if (p.wings) for (const [ang, len, wd, y = 0] of p.wings.set) { const a = ang * D2R, X = Math.cos(a), Y = Math.sin(a); L.push({ type: "flat", both: true, plane: "front", thin: 0.4, at: [w * 0.4, hy - 0.2 + y, -0.2], o: p.wings.o ?? -0.3, col: p.wings.col, tex: p.wings.tex, marks: p.wings.marks, pts: [[0, 0], [0.5, -0.4], [0.85, -0.42], [1, 0], [0.85, 0.42], [0.5, 0.4]].map(([t, v]) => [X * t * len - Y * v * wd, Y * t * len + X * v * wd]) }); }
    if (p.legs) for (const [y, x] of [[0.5, 0.86], [0.66, 0.74]]) L.push({ type: "tube", both: true, pts: [[w * 0.7, y - 0.06, 0], [x * 0.92, y - 0.12, 0.05], [x, y + 0.14, 0.05]], w: [0.09, 0.09, 0.05], col: p.legs, o: -0.2 });
    if (p.feelers !== false) { const f = p.feelers ?? {}, len = f.len ?? 0.42, out = f.out ?? 0.3, y = hy - h * 0.86, cl = f.col ?? "#4E4650", tip = [0.16 + out, y - len, 0.3]; L.push({ type: "tube", both: true, pts: [[0.15, y + 0.04, 0.2], [0.16 + out * 0.3, y - len * 0.7, 0.26], tip], w: [0.06, 0.055, 0.045], col: cl, o: 0.4 }); if (f.club) L.push({ type: "ball", both: true, at: tip, r: [f.club, f.club, f.club], col: f.tip ?? cl, o: 0.42 }); }
    L.push({ type: "ball", at: [0, hy, 0.2], r: [w, h, w], col: c, marks: p.marks, tex: p.tex, edge: p.edge, blunt: p.blunt, o: 0.25 });
    return { scale: 1.12, turn: p.turn ?? 0.12, parts: [...L, ...(p.add ?? [])], face: { at: [0, hy + (p.faceY ?? -0.11), 0.2], r: w * 0.98, s: p.s ?? 0.84 } };
  },
  /* a butterfly: fore and hind wing outlines (the right one; mirrored) with marks, a small body, a face */
  flutter(p) {
    const W = (q, i) => ({ type: "flat", both: true, plane: "front", thin: 0.42, at: [0.04, 0, -0.25 + i * 0.02], o: i * 0.1, col: q.col, tex: q.tex, edge: q.edge, marks: q.marks, pts: q.pts }), r = p.headR ?? 0.33, hy = p.headY ?? -0.02;
    const f = p.feelers ?? {}, y = hy - r * 0.8, tip = [0.3, y - 0.36, 0.2];
    return { scale: 1.12, turn: 0, parts: [...(p.tails ?? []).map((T) => ({ type: "tube", both: true, pts: T, w: [0.18, 0.12, 0.1], col: p.hind.col, o: -0.2 })), W(p.hind, 0), W(p.fore, 1),
      { type: "tube", both: true, pts: [[0.1, y + 0.05, 0.12], [0.14, y - 0.22, 0.16], tip], w: f.feather ? [0.05, 0.17, 0.04] : [0.05, 0.045, 0.04], col: f.col ?? "#4E4650", o: 0.05 }, !f.feather && { type: "ball", both: true, at: tip, r: [0.055, 0.055, 0.055], col: f.col ?? "#4E4650", o: 0.06 },
      { type: "ball", at: [0, hy + r + 0.24, 0], r: [p.bodyW ?? 0.17, 0.4, 0.19], col: p.body ?? "skin", marks: p.bodyMarks, edge: p.fuzz, o: 0.05 }, { type: "ball", at: [0, hy, 0.08], r: [r, r * 0.94, r], col: "skin", edge: p.fuzz, marks: p.marks, o: 0.2 }, ...(p.add ?? [])],
      face: { at: [0, hy - 0.05, 0.08], r: r * 0.98, s: p.s ?? 0.64 } };
  },
  /* anything else: the scene itself, { parts, face: { at, r, s }, turn } */
  model: (p) => ({ scale: 1.1, turn: p.turn, parts: p.parts, face: p.face }),
};
export const MORE_PILOTS = Object.fromEntries(Object.keys(BUILD).map((k) => [k, draw]));
