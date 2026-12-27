/* lib/parts-produce.js — what grows on fruit and vegetables: thorns, seeds, leaves, cut faces, neighbours.
   Lengths are in head half-heights. Fruit is seldom an ellipse, so these parts read the
   half width from the outline itself; lon is in degrees, 0 = the nose.                 */

import { mark, solid } from "./parts.js";

const D2R = Math.PI / 180, TAU = Math.PI * 2;

/* the outline's middle and half width at a height (px) */
function widthAt(g, y) {
  const P = g.outline; let a = Infinity, b = -Infinity;
  for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if ((P[i + 1] > y) !== (P[j + 1] > y)) { const x = P[i] + (P[j] - P[i]) * (y - P[i + 1]) / (P[j + 1] - P[i + 1]); a = Math.min(a, x); b = Math.max(b, x); }
  return a > b ? [0, 0] : [(a + b) / 2, (b - a) / 2];
}
function bounds(P) { let a = 1e9, b = -1e9, t = 1e9, d = -1e9; for (let i = 0; i < P.length; i += 2) { a = Math.min(a, P[i]); b = Math.max(b, P[i]); t = Math.min(t, P[i + 1]); d = Math.max(d, P[i + 1]); } return { x: (a + b) / 2, y: (t + d) / 2, rx: (b - a) / 2, ry: (d - t) / 2, top: t, bottom: d }; }
const ring = (x, y, rx, ry, rot = 0, bump = 0, amp = 0.07, n = bump ? bump * 6 : 22) => { const o = [], c = Math.cos(rot * D2R), s = Math.sin(rot * D2R); for (let i = 0; i < n; i++) { const a = TAU * i / n, k = bump ? 1 - amp + amp * 2 * Math.abs(Math.sin(a * bump / 2)) : 1, u = rx * k * Math.cos(a), v = ry * k * Math.sin(a); o.push(x + u * c - v * s, y + u * s + v * c); } return o; };
/* a leaf along a bending spine. at: where it is widest, blunt: 0 pointed … 1 round, frill: waves along the edge */
function leaf(x0, y0, cx, cy, x1, y1, w, { at = 0.5, blunt = 0.3, frill = 0 } = {}) {
  const L = [], R = [], n = frill ? 24 : 12;
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1, dx = u * (cx - x0) + t * (x1 - cx), dy = u * (cy - y0) + t * (y1 - cy), m = Math.hypot(dx, dy) || 1;
    const q = (t - at) / (1 - at), h = t < at ? 0.24 + 0.76 * Math.sin(Math.PI / 2 * t / at) : (1 - blunt) * (1 - q ** 1.5) + blunt * Math.sqrt(Math.max(0, 1 - q * q)), k = w * h * (frill && i % 2 && t < 0.99 ? 1 - 0.3 * frill : 1);
    L.push(x - dy / m * k, y + dx / m * k); R.unshift([x + dy / m * k, y - dx / m * k]);
  }
  return [...L, ...R.flat()];
}
/* leaves that spring from one point and lean outwards: list [[lon, lean (0 up … 180 down), length, half width], …] */
function foliage(c, u, psi, p, y = 0, front = null) {
  const L = p.list.map(([lon, lean, len, w], i) => ({ a: lon * D2R + psi, lean: lean * D2R, len, w, i })).sort((a, b) => Math.cos(a.a) - Math.cos(b.a));
  for (const { a, lean, len, w, i } of L) {
    const s = Math.sin(a), d = Math.cos(a), out = Math.sin(lean); if (front === true && d <= 0) continue; if (lean > 1.4 && d < -0.45) continue;
    const l = u * len * (front ? 0.3 + 0.7 * Math.abs(s) : 1), tx = s * out * l, ty = (-Math.cos(lean) + d * out * 0.42) * l, up = lean < 1.4 ? 0.75 : 0.35;
    c.part = "leaf" + i; solid(c, leaf(0, y, tx * (lean < 1.4 ? 0.3 : 0.55), y + ty * up, tx, y + ty, u * w * (0.62 + 0.38 * Math.abs(lean < 1.4 ? d : 1)), p), Array.isArray(p.colour) ? p.colour[i % p.colour.length] : p.colour);
    if (p.vein) { c.part = "vein" + i; c.strokeStyle = p.vein; c.lineWidth = u * (p.veinW ?? 0.06); c.lineCap = "round"; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(tx * 0.3, y + ty * up, tx * 0.82, y + ty * 0.84); c.stroke(); }
  }
}
function stem(c, u, p) { const h = p.stemH ?? 0.36, w = p.stemW ?? 0.11; c.part = "stem"; solid(c, leaf(0, u * 0.1, 0, -u * h * 0.6, u * h * (p.bend ?? 0.4), -u * h, u * w * 0.7, { at: 0.9, blunt: 1 }), p.stem); }
/* a list of lumps [[x, y, z, rx, ry, rot], …] round the head's axis, far ones first */
function lumps(c, u, psi, p) {
  p.list.map(([x, y, z, rx, ry = rx, rot = 0], i) => ({ x: x * Math.cos(psi) + z * Math.sin(psi), d: z * Math.cos(psi) - x * Math.sin(psi), y, rx, ry, rot: rot * Math.cos(psi), i })).sort((a, b) => a.d - b.d)
    .forEach((q) => { c.part = "lump" + q.i; solid(c, ring(q.x * u, q.y * u, q.rx * u, q.ry * u, q.rot, p.bump), Array.isArray(p.colour) ? p.colour[q.i % p.colour.length] : p.colour); });
}

const STUDS = {
  /* each: (c, x, y, tipx, tipy, r (px), squash 0…1) → polygon */
  thorn: (x, y, tx, ty, r) => { const dx = tx - x, dy = ty - y, m = Math.hypot(dx, dy) || 1, nx = -dy / m * r, ny = dx / m * r; return [x + nx, y + ny, tx, ty, x - nx, y - ny, x - dx * 0.25, y - dy * 0.25]; },
  bead: (x, y, tx, ty, r, k) => ring(x, y, r * (0.55 + 0.45 * k), r),
  kernel: (x, y, tx, ty, r, k) => ring(x, y, r * (0.3 + 0.7 * k), r * 0.72),
  seed: (x, y, tx, ty, r, k) => ring(x, y, r * 0.62 * (0.4 + 0.6 * k), r),
  dash: (x, y, tx, ty, r, k) => ring(x, y, r * (0.4 + 0.6 * k), r * 0.34),
  scale: (x, y, tx, ty, r) => leaf(x, y, (x + tx) / 2, (y + ty) / 2, tx, ty, r, { at: 0.4, blunt: 0.35 }),
  cone: (x, y, tx, ty, r) => [x - r, y + r * 0.5, x - r * 0.5, y - r * 0.4, tx, ty, x + r * 0.5, y - r * 0.4, x + r, y + r * 0.5, x, y + r * 0.8],
  hair: (x, y, tx, ty, r) => leaf(x, y, x + (tx - x) * 0.7, y + (ty - y) * 0.3, tx, ty, r, { at: 0.25, blunt: 0.1 }),
};
export const PRODUCE_PARTS = {
  /* small things in staggered rows all round: { shape (above), rows, n (per full turn), r, len, up (tips lift), from, to, colour or [colours],
     clear: [half lon, middle y, half height] keeps the face free, flat: true paints them without outlines, wild (0…1 disorder) } */
  fruitStuds: { layer: "skin", draw(c, g, p) {
    const u = g.hR, B = bounds(g.outline), y0 = p.from ?? B.top / u + 0.12, y1 = p.to ?? B.bottom / u - 0.12, L = [], K = p.clear, cols = [].concat(p.colour);
    for (let j = 0; j < p.rows; j++) for (let i = 0; i < p.n; i++) {
      const h = Math.sin(j * 12.9898 + i * 78.233) * 43758.5453, f = h - Math.floor(h), e = p.wild ?? 0.25;
      let lon = (i + (j % 2) * 0.5 + (f - 0.5) * e) * 360 / p.n; lon = ((lon + 540) % 360) - 180; const y = y0 + (y1 - y0) * (p.rows > 1 ? (j + ((f * 7) % 1 - 0.5) * e) / (p.rows - 1) : 0.5);
      if (K && (lon / K[0]) ** 2 + ((y - K[1]) / K[2]) ** 2 < 1) continue;
      const a = lon * D2R + g.psi, d = Math.cos(a); if (d < (p.flat ? 0.12 : -0.12)) continue;
      const [mx, w] = widthAt(g, y * u), [, w2] = widthAt(g, (y + 0.06) * u), q = (w2 - w) / (0.06 * u), m = Math.hypot(1, q), s = Math.sin(a), l = (p.len ?? 0) * u, x = mx + w * s;
      L.push({ d: d - Math.abs(y) * 0.2, k: Math.max(0, d), i: j * p.n + i, P: STUDS[p.shape](x, y * u, x + s / m * l, y * u + (-q / m * Math.min(1, 1.4 - d) - (p.up ?? 0.3) * (0.3 + 0.7 * d)) * l, (p.r ?? 0.1) * u, Math.max(0, d)) });
    }
    L.sort((a, b) => a.d - b.d); const was = c.part;
    if (p.flat) cols.forEach((col, k) => { c.part = was + "c" + k; const F = L.filter((s) => s.i % cols.length === k).map((s) => s.P); if (F.length) mark(c, F, col, g.outline, { line: p.line ?? 0 }); });
    else for (const s of L) { c.part = was + "s" + s.i; solid(c, s.P, cols[(s.i * 7 + (s.i >> 2)) % cols.length]); }
  } },
  /* the fruit cut open, facing the way the face does: { rings: [[size, colour], …] outside in (sizes of the outline), oval: [half w, half h, y] for a window
     instead, wedges: { n, colour, from, to }, hub: [size, colour] a calm middle for the face, seeds: { n, at, w, h, colour, arc: [from, to]° } } */
  fruitCut: { layer: "skin", draw(c, g, p) {
    const cp = Math.cos(g.psi), sp = Math.sin(g.psi), u = g.hR; if (cp < 0.1) return;
    const B = p.oval ? { x: 0, y: (p.oval[2] ?? 0) * u, rx: p.oval[0] * u, ry: p.oval[1] * u } : bounds(g.outline), G = bounds(g.outline), base = p.oval ? ring(0, B.y, B.rx, B.ry, 0, 0, 0, 32) : g.outline, big = p.oval ? Math.min(0.95, B.rx / G.rx) : p.rings[0][0], off = (p.d ?? Math.sqrt(1 - big * big)) * G.rx * sp;
    const at = (x, y) => [off + x * cp, y], was = c.part, put = (P, col, name, o) => { c.part = was + name; mark(c, P, col, g.outline, o); }, scaled = (s) => { const o = []; for (let i = 0; i < base.length; i += 2) o.push(...at(B.x + (base[i] - B.x) * s, B.y + (base[i + 1] - B.y) * s)); return o; };
    p.rings.forEach(([s, col, tex], i) => { const P = scaled(p.oval ? s : s); put(P, col, "r" + i, { line: i ? 0.25 : 0.7, tex: tex && [tex[0], tex[0] === "radial" ? tex[1] : tex[1] * u, ...tex.slice(2)] }); g.marks.push([P, col]); });
    const pol = (r, a) => at(B.x + Math.cos(a) * r * B.rx, B.y + Math.sin(a) * r * B.ry);
    if (p.wedges) { const { n, colour, from = 0.4, to = 0.82, gap = 0.09 } = p.wedges, L = []; for (let i = 0; i < n; i++) { const a = TAU * i / n - Math.PI / 2, h = Math.PI / n, o = []; for (const [r, t] of [[from, -0.5], [to * 0.9, -1], [to, -0.55], [to * 1.02, 0], [to, 0.55], [to * 0.9, 1], [from, 0.5]]) o.push(...pol(r, a + t * (h - gap * 0.5))); L.push(o); } L.forEach((P, i) => put(P, colour, "w" + i, { line: 0.4 })); }
    if (p.hub) { const P = ring(...at(B.x, B.y + (p.hub[2] ?? 0) * u), B.rx * p.hub[0] * cp, B.ry * (p.hub[3] ?? p.hub[0])); put(P, p.hub[1], "hub", { soft: 0.1 }); g.marks.push([P, p.hub[1]]); }
    if (p.seeds) { const { n, at: r, w, h, colour, arc = [0, 360] } = p.seeds, L = []; for (let i = 0; i < n; i++) { const a = (arc[0] + (i + 0.5) / n * (arc[1] - arc[0]) - 90) * D2R, rr = Array.isArray(r) ? r[i % r.length] : r, [x, y] = pol(rr, a), R = ring(0, 0, h * u, w * u, Math.atan2(Math.sin(a) * B.ry, Math.cos(a) * B.rx) / D2R, 0, 0, 12); for (let k = 0; k < R.length; k += 2) { R[k] = R[k] * cp + x; R[k + 1] += y; } L.push(R); } put(L, colour, "seeds", { line: p.seeds.line ?? 0.4 }); }
  } },
  /* a skin left on below a wavy line: { y, colour, wave } */
  fruitPeel: { layer: "skin", draw(c, g, p) { const u = g.hR, B = bounds(g.outline), o = []; for (let i = 0; i <= 24; i++) { const s = i / 12 - 1; o.push(B.x + s * B.rx * 1.05, (p.y + (p.wave ?? 0.07) * Math.sin(5 * (Math.asin(s) - g.psi))) * u); } o.push(B.x + B.rx * 1.05, B.bottom + u * 0.1, B.x - B.rx * 1.05, B.bottom + u * 0.1); mark(c, o, p.colour, g.outline); g.marks.push([o, p.colour]); } },
  /* packed beads on a cut face: { w, top, bottom, r, colour or [colours], clear: [half w, y, half h], d (how far out the face lies) } */
  fruitRoe: { layer: "skin", draw(c, g, p) {
    const cp = Math.cos(g.psi), u = g.hR, was = c.part, cols = [].concat(p.colour); if (cp < 0.12) return;
    const R = bounds(g.outline).rx, m = (p.top + p.bottom) / 2, H = (p.bottom - p.top) / 2, L = cols.map(() => []); let i = 0;
    for (let j = 0, y = p.top + p.r; y <= p.bottom - p.r * 0.5; y += p.r * 1.75, j++) for (let x = -p.w + (j % 2 ? p.r : 0); x <= p.w; x += p.r * 2) { if ((x / p.w) ** 2 + ((y - m) / H) ** 2 > 0.92 || (p.clear && (x / p.clear[0]) ** 2 + ((y - p.clear[1]) / p.clear[2]) ** 2 < 1)) continue; L[i++ % cols.length].push(ring((x * cp + Math.sin(g.psi) * (p.d ?? 0.4) * R / u) * u, y * u, p.r * u * cp, p.r * u, 0, 0, 0, 12)); }
    L.forEach((P, k) => { if (P.length) { c.part = was + "c" + k; mark(c, P, cols[k], g.outline, { line: 0.5 }); } });
  } },
  /* crossing spirals, as on a pineapple: { n (each way), slope (degrees round, top to bottom), colour, clear: [half lon, y, half height] } */
  fruitLattice: { layer: "skin", draw(c, g, p) {
    const u = g.hR, B = bounds(g.outline), was = c.part, K = p.clear;
    for (const s of [1, -1]) for (let i = 0; i < p.n; i++) {
      let run = [], k = 0; const end = () => { if (run.length > 1) { c.part = `${was}${s}_${i}_${k++}`; c.strokeStyle = p.colour; c.lineWidth = u * 0.045; c.lineCap = "round"; c.beginPath(); run.forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } run = []; };
      for (let q = 0; q <= 16; q++) { const t = q / 16, y = B.top + (B.bottom - B.top) * (0.03 + 0.94 * t), lon = ((i * 360 / p.n + s * t * p.slope + 540) % 360) - 180, a = lon * D2R + g.psi, [m, w] = widthAt(g, y); if (Math.cos(a) < 0.05 || (K && (lon / K[0]) ** 2 + ((y / u - K[1]) / K[2]) ** 2 < 1)) end(); else run.push([m + w * Math.sin(a), y]); }
      end();
    }
  } },
  /* stripes from pole to pole: { lons: [...], w (half width, degrees), colour, from, to, jag, soft, clear: [half lon, y the stripe stops at] } */
  fruitRibs: { layer: "skin", draw(c, g, p) {
    const u = g.hR, B = bounds(g.outline), was = c.part;
    p.lons.forEach((lon, i) => {
      const y0 = (p.from ?? B.top / u) * u, y1 = (p.clear && Math.abs(lon) < p.clear[0] ? p.clear[1] : p.to ?? B.bottom / u) * u, L = [], R = [], a = lon * D2R + g.psi; if (Math.cos(a) < -0.1) return;
      for (let k = 0; k <= 14; k++) { const y = y0 + (y1 - y0) * k / 14, [m, w] = widthAt(g, y), j = p.w * (1 + (p.jag ?? 0) * (k % 2 ? 1 : -1)) * D2R; const e = (b) => Math.max(-Math.PI / 2, Math.min(Math.PI / 2, b)); L.push(m + w * Math.sin(e(a - j)), y); R.unshift([m + w * Math.sin(e(a + j)), y]); }
      c.part = was + "l" + i; mark(c, [...L, ...R.flat()], p.colour, g.outline, { soft: p.soft ?? 0.05, load: p.load });
    });
  } },
  /* a ribbed body, like a pumpkin's: { n lobes, w (half width of one), colour, alt } */
  fruitLobes: { layer: "skin", draw(c, g, p) {
    const B = bounds(g.outline), was = c.part, L = []; for (let i = 0; i < p.n; i++) { const a = TAU * i / p.n + g.psi; if (Math.cos(a) > -0.3) L.push([a, i]); }
    L.sort((a, b) => Math.cos(a[0]) - Math.cos(b[0]));
    for (const [a, i] of L) { const d = Math.max(0, Math.cos(a)), s = Math.sin(a); c.part = was + "o" + i; solid(c, ring(B.x + s * B.rx * (1 - p.w), B.y + (1 - d) * B.ry * 0.03, B.rx * p.w, B.ry * (0.86 + 0.14 * d) * (p.tall ?? 1)), i % 2 && p.alt ? p.alt : p.colour); }
  } },
  /* others of the bunch, behind: { list: [[x, y, z, size, rot], …], colour or [colours], stem: [x, y, colour] joins each to that point } */
  fruitKin: { layer: "back", draw(c, g, p) {
    const u = g.hR, cols = [].concat(p.colour), was = c.part, B = bounds(g.outline), sp = Math.sin(g.psi), cp = Math.cos(g.psi);
    p.list.forEach(([x, y, z, s, rot = 0], i) => {
      const X = (x * cp + z * sp) * u, Y = y * u, r = rot * D2R * (p.stiff ? 1 : cp), C = Math.cos(r), S = Math.sin(r), P = []; for (let k = 0; k < g.outline.length; k += 2) { const a = g.outline[k] * s, b = g.outline[k + 1] * s; P.push(X + a * C - b * S, Y + a * S + b * C); }
      if (p.stem) { c.part = was + "t" + i; c.strokeStyle = p.stem[2]; c.lineWidth = u * 0.09; c.lineCap = "round"; c.beginPath(); c.moveTo(X, Y + B.top * s * 0.9); c.quadraticCurveTo(X * 0.7, p.stem[1] * u * 0.8, p.stem[0] * u, p.stem[1] * u); c.stroke(); }
      c.part = was + "k" + i; solid(c, P, cols[i % cols.length]);
      if (p.cap) { c.part = was + "cap" + i; solid(c, ring(X + p.cap[0] * s * u * S * -1, Y + p.cap[0] * s * u * C, u * p.cap[1] * s, u * p.cap[1] * s * 0.5, r / D2R, 5, 0.18), p.cap[2]); }
    });
  } },
  /* lumps round the head's axis: florets, knuckles. { list: [[x, y, z, rx, ry, rot], …], colour or [colours], bump: scallops } */
  fruitLumps: { layer: "back", draw(c, g, p) { lumps(c, g.hR, g.psi, p); } },
  /* leaves from below that stand round the head: as the "leafCrown" top, from height y. layer "front" shortens the ones across the face */
  fruitCollar: { layer: "back", draw(c, g, p) { foliage(c, g.hR, g.psi, p, (p.y ?? 0.95) * g.hR, p.layer === "front"); } },
  /* flat marks that do not turn (a banana has no other side): { list: [[x, y, rx, ry, rot], …], colour, soft } */
  fruitBlot: { layer: "skin", draw(c, g, p) { const u = g.hR; mark(c, p.list.map(([x, y, rx, ry = rx, rot = 0]) => ring(x * u, y * u, rx * u, ry * u, rot)), p.colour, g.outline, { soft: p.soft ?? 0.1 }); } },
  /* pencil-thin creases on the surface: { list: [[[lon, y], …], …], colour, w } */
  fruitCrease: { layer: "skin", draw(c, g, p) { const u = g.hR, was = c.part; p.list.forEach((L, i) => { const Q = L.map(([lon, y]) => { const a = lon * D2R + g.psi, [m, w] = widthAt(g, y * u); return [m + w * Math.sin(a), y * u, Math.cos(a)]; }); if (Q.some((q) => q[2] < 0.05)) return; c.part = was + "e" + i; c.strokeStyle = p.colour; c.lineWidth = u * (p.w ?? 0.045); c.lineCap = "round"; c.beginPath(); Q.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }); } },
  /* the pod peas sit in: layer "back" is its far wall, "front" its near lip */
  peaPod: { layer: "back", draw(c, g, p) {
    const u = g.hR, k = Math.max(0.42, Math.abs(Math.cos(g.psi))) * u, w = p.w ?? 2, y = p.y ?? 0.2;
    solid(c, p.layer === "front" ? leaf(-w * k, y * u - 0.1 * u, 0, u * (y + 1.42), w * k, y * u - 0.1 * u, u * 0.2, { at: 0.5, blunt: 0.2 }) : leaf(-w * k, y * u - 0.1 * u, 0, u * (y + 0.9), w * k, y * u - 0.1 * u, u * 0.52, { at: 0.5, blunt: 0.1 }), p.colour);
  } },
};
export const PRODUCE_TOPS = {
  /* leaves in a tuft, a hull or a cap: { list: [[lon, lean, length, half width], …], colour or [colours], at, blunt, frill, vein, stem, stemH, stemW, bend } */
  leafCrown(c, u, psi, T) { if (T.stem && T.stemBehind) stem(c, u, T); foliage(c, u, psi, T); if (T.stem && !T.stemBehind) stem(c, u, T); },
  /* just a stem: { stem, stemH, stemW, bend, leaf (colour, optional) } */
  fruitStem(c, u, psi, T) { stem(c, u, T); if (T.leaf) foliage(c, u, psi, { list: [[60, 62, T.leafL ?? 0.6, 0.15]], colour: T.leaf, blunt: 0.2 }, -u * 0.12); },
  /* florets or another squash on top: as the "fruitLumps" part */
  fruitHeap(c, u, psi, T) { lumps(c, u, psi, T); if (T.stem) { c.translate(0, -u * (T.at ?? 0.6)); stem(c, u, T); } },
};
