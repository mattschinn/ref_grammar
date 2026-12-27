/* lib/parts-mammals.js — ears, fur, stripes, hair, horns and antlers. How a part works: lib/parts.js.

   Points written [x, y] here are in FRONT units: x = −1…1 across the head as it
   faces the camera (+ = the viewer's right), y = −1 crown … 1 chin; |x| past the
   edge wraps on round the side. Points written [r, u, f] are 3-D, in head
   half-heights from the head's centre: right, up, forward.                   */

import { mark, solid, spot, oval } from "./parts.js";

const D2R = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const jit = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };      // a fixed 0…1 per index
/* a smooth closed curve through [[x, y], …] */
const smooth = (P, k = 5) => { const n = P.length, o = []; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((j) => P[(i + j + n) % n]); for (let j = 0; j < k; j++) { const t = j / k; o.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } } return o; };
/* a tapering stroke along [[x, y], …], widths w0 → w1, as a flat polygon */
const tube = (P, w0, w1) => { const n = P.length, S = []; for (let i = 0; i < n - 1; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((j) => P[clamp(i + j, 0, n - 1)]); for (let j = 0; j < 5; j++) { const t = j / 5; S.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } } S.push(P[n - 1]);
  const L = [], R = []; S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = lerp(w0, w1, i / (S.length - 1)) / 2, nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; L.push(p[0] + nx, p[1] + ny); R.unshift([p[0] - nx, p[1] - ny]); }); return [...L, ...R.flat()]; };
/* several flat polygons as one shape with one outline */
const union = (c, polys, colour) => { c.fillStyle = colour; c.beginPath(); for (const P of polys) { for (let i = 0; i < P.length; i += 2) i ? c.lineTo(P[i], P[i + 1]) : c.moveTo(P[i], P[i + 1]); c.closePath(); } c.fill(); };
/* front units → [lon, y] */
const onHead = ([x, y]) => { const u = x / Math.sqrt(Math.max(0.02, 1 - Math.min(1, y * y))), a = Math.abs(u); return [Math.sign(u) * (a < 1 ? Math.asin(a) / D2R : Math.min(150, 90 + (a - 1) * 60)), clamp(y, -0.999, 0.999)]; };
const at3 = (g, [r, u, f]) => [(r * g.cP + f * g.sP) * g.hR, -u * g.hR];
const texOf = (g, t) => t && [t[0], t[0] === "meridian" || t[0] === "radial" ? t[1] : t[1] * g.hR, ...t.slice(2)];
/* is a part at this azimuth in front? A sided part is listed twice, once with layer "front"; each listing draws only its own half */
const mine = (g, p, lon) => (Math.cos(lon * D2R + g.psi) > -0.12) === (p.layer === "front");

/* a cap over the head (or, up: false, a beard under it). line: [[|lon|, y], …], where its edge runs from the nose (0) to the nape (180) */
function cover(g, p, up = true) {
  const L = p.line, edge = (lon) => { lon = Math.abs(lon); let i = 1; while (i < L.length - 1 && L[i][0] < lon) i++; const [a, u] = L[i - 1], [b, v] = L[i]; return lerp(u, v, clamp((lon - a) / (b - a), 0, 1)); };
  const o = [], out = p.out ?? 1.04, psi = g.psi / D2R, [amp, freq] = p.bump ?? [0, 1]; let y0 = 0, y1 = 0;
  for (let a = -90; a <= 90; a += 3) { const lon = ((a - psi + 540) % 360 + 360) % 360 - 180, y = clamp(edge(lon) + amp * Math.abs(Math.sin(lon * freq * D2R)), -0.97, 0.97); if (a === -90) y0 = y; y1 = y; o.push(g.rxA * out * Math.sqrt(1 - y * y) * Math.sin(a * D2R), y * g.hR); }
  const from = Math.asin(y1), to = up ? -Math.PI - Math.asin(y0) : Math.PI - Math.asin(y0), n = 40;
  for (let i = 1; i < n; i++) { const t = lerp(from, to, i / n), s = Math.sin(t), k = 1 + (p.fuzz ?? 0) * (i % 2 ? 1 : 0); o.push(g.rxA * out * Math.cos(t) * k, g.hR * out * s * ((up ? s < 0 : s > 0) ? lerp(1, p.dome ?? 1, Math.abs(s)) : 1) * k); }
  return o;
}

/* antlers, one side, mirrored for the other: beam, tines and palms as [r, u, f] */
const ANTLERS = {
  roe: { beam: [[0.26, 0.8, 0], [0.3, 1.2, 0], [0.36, 1.62, -0.04]], w: 0.15, tines: [[[0.31, 1.24, 0], [0.4, 1.4, 0.24]], [[0.32, 1.36, 0], [0.54, 1.62, -0.2]]] },
  red: { beam: [[0.3, 0.78, 0], [0.62, 1.1, -0.1], [0.84, 1.5, -0.16], [0.74, 1.98, -0.12]], w: 0.15, tines: [[[0.4, 0.88, 0], [0.42, 1.08, 0.34], [0.36, 1.24, 0.42]], [[0.68, 1.2, -0.1], [0.46, 1.44, 0.14]], [[0.82, 1.5, -0.16], [1.12, 1.76, -0.2]], [[0.82, 1.68, -0.16], [0.52, 1.86, 0]]] },
  fallow: { beam: [[0.3, 0.78, 0], [0.56, 1.06, -0.1], [0.72, 1.36, -0.14]], w: 0.15, tines: [[[0.4, 0.9, 0], [0.36, 1.18, 0.36]]], palm: [[0.58, 1.16, -0.06], [0.84, 1.32, -0.16], [1.02, 1.56, -0.26], [1.2, 1.84, -0.34], [1.03, 1.82, -0.28], [1.06, 2.04, -0.28], [0.89, 1.96, -0.2], [0.82, 2.12, -0.16], [0.68, 1.9, -0.06], [0.58, 1.62, 0.02], [0.52, 1.34, 0]] },
  reindeer: { beam: [[0.28, 0.78, 0], [0.7, 1.0, -0.36], [1.02, 1.44, -0.36], [0.92, 1.96, -0.04], [0.74, 2.14, 0.12]], w: 0.13, tines: [[[0.34, 0.86, 0], [0.24, 1.04, 0.36], [0.08, 1.2, 0.5]], [[0.24, 1.04, 0.36], [0.36, 1.26, 0.52]], [[0.86, 1.14, -0.36], [1.14, 1.12, -0.6]], [[1.02, 1.5, -0.32], [1.3, 1.66, -0.4]], [[0.99, 1.72, -0.2], [1.22, 1.96, -0.2]], [[0.95, 1.9, -0.08], [1.0, 2.2, 0]]] },
  moose: { beam: [[0.3, 0.76, 0], [0.62, 0.86, 0], [0.92, 0.98, 0]], w: 0.18, tines: [], palm: [[0.76, 0.86, 0.05], [1.1, 0.74, 0.24], [1.48, 0.84, 0.32], [1.78, 0.98, 0.3], [1.64, 1.08, 0.2], [1.84, 1.26, 0.12], [1.65, 1.3, 0.04], [1.8, 1.54, -0.08], [1.58, 1.5, -0.14], [1.62, 1.76, -0.28], [1.41, 1.62, -0.26], [1.36, 1.82, -0.36], [1.2, 1.56, -0.3], [1.0, 1.32, -0.18], [0.84, 1.08, -0.05]] },
};

export const MAMMAL_PARTS = {
  /* an ellipse in front units: { x, y, rx, ry, rot, colour, soft, both } */
  mOval: { layer: "skin", draw(c, g, p) { for (const m of p.both ? [1, -1] : [1]) { const F = oval(m * (p.x ?? 0), p.y, p.rx, p.ry ?? p.rx, m * (p.rot ?? 0), 30), P = []; for (let i = 0; i < F.length; i += 2) P.push(onHead([F[i], F[i + 1]])); g.paint(c, P, p.colour, { soft: p.soft }); } } },
  /* a smooth shape through points in front units: { points, colour, soft, both, sharp } */
  mShape: { layer: "skin", draw(c, g, p) { for (const m of p.both ? [1, -1] : [1]) { const P = p.points.map(([x, y]) => [m * x, y]); g.paint(c, (p.sharp ? P : smooth(P)).map(onHead), p.colour, { soft: p.soft }); } } },
  /* tapering brow bars, and with cheeks two on each cheek: { colour, xs, top, bottom, w, cheeks } */
  mBars: { layer: "skin", draw(c, g, p) {
    const w = p.w ?? 0.07, t = p.top ?? -0.92, b = p.bottom ?? -0.48;
    for (const x of p.xs ?? [-0.3, 0, 0.3]) g.paint(c, [[x - w, t], [x + w, t], [x * 0.92 + w * 0.7, (t + b) / 2], [x * 0.8, b], [x * 0.92 - w * 0.7, (t + b) / 2]].map(onHead), p.colour);
    if (p.cheeks) for (const m of [1, -1]) for (const y of [0.06, 0.32]) g.paint(c, [[m * 1.08, y - 0.08], [m * 1.08, y + 0.08], [m * 0.68, y + 0.05]].map(onHead), p.colour);
  } },
  /* round spots: { at: [[x, y, r], …] front units, colour } */
  mSpots: { layer: "skin", draw(c, g, p) { for (const [x, y, r] of p.at) { const [lon, v] = onHead([x, y]); g.paint(c, spot(lon, v, r, r, 0, 14), p.colour); } } },
  /* shaggy or curly fur round the outline, from behind: { r, amp, n, y (centre), sx, sy, arc (degrees each way from the crown), curl, colour, tex } */
  mFur: { layer: "back", draw(c, g, p) {
    const n = p.n ?? 26, r = p.r ?? 0.98, amp = p.amp ?? 0.14, arc = (p.arc ?? 180) * D2R, o = [], rx = g.rxA * (p.sx ?? 1), ry = g.hR * (p.sy ?? 1), y0 = (p.y ?? 0) * g.hR;
    const put = (a, k, drop = 0) => o.push(rx * k * Math.sin(a), y0 - ry * k * Math.cos(a) + drop * g.hR);
    for (let i = 0; i < n; i++) { const a = -arc + 2 * arc * i / n, d = 2 * arc / n, h = amp * (0.6 + 0.8 * jit(i)); if (p.curl) for (const t of [0.02, 0.25, 0.5, 0.75, 0.98]) put(a + d * t, r + amp * Math.sin(Math.PI * t) ** 0.6); else { const t = 0.5 + 0.3 * Math.sin(a + d / 2); put(a, r); put(a + d * t * 0.45, r + h * 0.72, h * 0.12); put(a + d * t, r + h, h * 0.4); put(a + d * lerp(t, 1, 0.45), r + h * 0.5, h * 0.3); } }
    if (arc < 3.1) put(arc, r);
    mark(c, o, p.colour, null, { line: 1, tex: texOf(g, p.tex) });
  } },
  /* a tuft of hairs on the crown: { x, y, n, len, w, spread (deg), lean (deg), colour, tip (a second colour), sharp (true: straight spikes) } */
  mTuft: { layer: "front", draw(c, g, p) {
    const q = g.surf(...onHead([p.x ?? 0, p.y ?? -0.9])); if (p.layer !== "back" && q.depth < -0.5) return;
    const n = p.n ?? 5, L = (p.len ?? 0.4) * g.hR, w = (p.w ?? 0.16) * g.hR, L2 = [], T = [];
    for (let i = 0; i < n; i++) { const a = ((p.lean ?? 0) * g.cP + (n > 1 ? lerp(-1, 1, i / (n - 1)) : 0) * (p.spread ?? 50)) * D2R, l = L * (0.8 + 0.35 * jit(i + 3)), s = Math.sin(a), k = -Math.cos(a), at = (t, h) => [q.x + s * l * t - k * h * w, q.y + k * l * t + s * h * w]; if (p.sharp) { L2.push([at(0, -0.5), at(1, 0), at(0, 0.5)].flat()); T.push([at(0.74, -0.13), at(1, 0), at(0.74, 0.13)].flat()); continue; } L2.push(smooth([at(0, -0.3), at(0.5, -0.55), at(1, 0), at(0.5, 0.55), at(0, 0.3)]).flat()); T.push(smooth([at(0.68, -0.4), at(0.88, -0.17), at(1, 0), at(0.88, 0.17), at(0.68, 0.4), at(0.76, 0)]).flat()); }
    union(c, L2, p.colour); if (p.tip) { c.part += "t"; union(c, T, p.tip); }
  } },
  /* hair, a hood or a turban over the head: { line [[|lon|, y], …], out, dome, bump [height, frequency], fuzz, colour, tex } */
  mCap: { layer: "face", draw(c, g, p) { const P = cover(g, p); mark(c, P, p.colour, null, { line: 1, tex: texOf(g, p.tex) }); g.marks.push([P, p.colour]); } },
  /* a full beard, under the mouth's line and round the jaw: as mCap */
  mFullBeard: { layer: "face", draw(c, g, p) { const P = cover(g, p, false); mark(c, P, p.colour, null, { line: 1, tex: texOf(g, p.tex) }); g.marks.push([P, p.colour]); } },
  /* a block of hair behind the head, down to y: { w (× the head's half width), y, colour, tex } */
  mHairBack: { layer: "back", draw(c, g, p) { const w = g.rxA * (p.w ?? 1.1), h = g.hR, y = p.y ?? 0.9; mark(c, smooth([[-w * 0.98, y * h], [-w * 1.02, 0], [-w * 0.8, -0.78 * h], [0, -1.08 * h], [w * 0.8, -0.78 * h], [w * 1.02, 0], [w * 0.98, y * h], [w * 0.8, (y + 0.08) * h], [-w * 0.8, (y + 0.08) * h]]).flat(), p.colour, null, { line: 1, tex: texOf(g, p.tex) }); } },
  /* hanging plaits: { lons, y, len, w, colour, cuff } — list it twice, once with layer "front" */
  mBraids: { layer: "back", draw(c, g, p) { for (const m of [1, -1]) p.lons.forEach((l, i) => { if (!mine(g, p, m * l)) return; const q = g.surf(m * l, p.y ?? -0.3, 1.04), s = Math.sign(q.x) || 1, h = g.hR, len = (p.len ?? 1.3) * (1 - 0.06 * i), w = (p.w ?? 0.15) * h, x = q.x, was = c.part; c.part = was + "s" + m + i; mark(c, tube([[x, q.y], [x + s * 0.07 * h, q.y + len * 0.5 * h], [x + s * 0.03 * h, q.y + len * h]], w, w * 0.75), p.colour, null, { line: 1, tex: ["stripes", 0.13 * h, 0.45, p.dark, 0.2] }); if (p.cuff) { c.part = was + "c" + m + i; solid(c, oval(x + s * 0.04 * h, q.y + (len - 0.14) * h, w * 0.62, w * 0.38, 0, 12), p.cuff); } c.part = was; }); } },
  /* two bunches with a tie: { colour, tie, tex } — list it twice, once with layer "front" */
  mPigtails: { layer: "back", draw(c, g, p) { for (const m of [1, -1]) { if (!mine(g, p, m * 96)) continue; const q = g.surf(m * 96, -0.36, 1.06), s = Math.sign(q.x) || 1, k = Math.abs(q.x) / g.rxA, h = g.hR, f = (x, y) => [q.x + s * x * h * lerp(0.5, 1, k), q.y + y * h], was = c.part; c.part = was + "s" + m;
    mark(c, smooth([f(-0.04, -0.08), f(0.4, -0.2), f(0.72, 0.2), f(0.66, 0.92), f(0.5, 0.74), f(0.36, 0.96), f(0.24, 0.6), f(0.16, 0.3)]).flat(), p.colour, null, { line: 1, tex: texOf(g, p.tex) }); c.part = was + "t" + m; solid(c, oval(q.x + s * 0.06 * h, q.y, 0.12 * h, 0.16 * h, 0, 14), p.tie); c.part = was; } } },
  /* a round ball at a 3-D point: a hair bun, a pompom: { at, r, colour, tex, curl } */
  mBall: { layer: "back", draw(c, g, p) { const [x, y] = at3(g, p.at), R = p.r * g.hR, o = []; for (let i = 0; i < 48; i++) { const a = TAU * i / 48, k = p.curl ? 1 + 0.1 * Math.abs(Math.sin(a * 5)) : 1; o.push(x + R * k * Math.cos(a), y + R * k * Math.sin(a) * 0.94); } mark(c, o, p.colour, null, { line: 1, tex: texOf(g, p.tex) }); } },
  /* gelled spikes standing on the crown, behind a cap of hair: { at: [[lon, y, length], …], colour, tip } */
  mSpikes: { layer: "back", draw(c, g, p) { const L = [], T = []; for (const [lon, y, len] of p.at) { const q = g.surf(lon, y, 0.88), t = g.surf(lon, y, 1.3), w = 0.27 * g.hR, a = [q.x - w, y * g.hR * 0.7], b = [q.x + w, y * g.hR * 0.7], z = [t.x, (y - len) * g.hR], m = (u) => [lerp(u[0], z[0], 0.6), lerp(u[1], z[1], 0.6)]; L.push([...a, ...z, ...b]); T.push([...m(a), ...z, ...m(b)]); } union(c, L, p.colour); c.part += "t"; union(c, T, p.tip); } },
  /* wire spectacles round the eyes: { x, y (front units), r, colour } */
  mGlasses: { layer: "front", draw(c, g, p) {
    const x = p.x ?? 0.47, y = p.y ?? -0.175, r = (p.r ?? 0.25) * g.hR, L = onHead([x, y])[0], q = [1, -1].map((m) => ({ ...g.surf(m * L, y, 1.03), k: Math.abs(Math.cos(m * L * D2R + g.psi)) }));
    c.strokeStyle = p.colour ?? "#4A4048"; c.lineWidth = Math.max(1, 0.035 * g.hR);
    q.forEach((e) => { if (e.depth < 0.12) return; c.beginPath(); c.ellipse(e.x, e.y, r * Math.max(0.3, e.k), r, 0, 0, TAU); c.stroke(); });
    if (q[0].depth > 0.12 && q[1].depth > 0.12) { const a = q[0].x - r * q[0].k, b = q[1].x + r * q[1].k; if (a > b) { c.beginPath(); c.moveTo(b, q[1].y); c.quadraticCurveTo((a + b) / 2, q[0].y - 0.08 * g.hR, a, q[0].y); c.stroke(); } }
  } },
  /* two nostrils: { y, gap, r, colour } */
  mNostrils: { layer: "face", draw(c, g, p) { for (const m of [1, -1]) { const q = g.surf(m * (p.gap ?? 5), p.y ?? 0.04, p.out ?? 1); if (q.depth < 0.1) continue; solid(c, oval(q.x, q.y, (p.r ?? 0.035) * g.hR * Math.max(0.5, q.depth), (p.r ?? 0.035) * 1.35 * g.hR, 0, 12), p.colour ?? "#5A4040"); } } },
  /* a long muzzle standing off the face, drawn under the mouth: { y, w, h, out, colour } */
  mSnout: { layer: "face", draw(c, g, p) { const y = p.y ?? 0.42, k = Math.sqrt(1 - Math.min(0.9, y * y)), w = (p.w ?? 0.5) * g.hR, cx = g.sP * g.rxA * k * (p.out ?? 0.75), P = smooth([[0, -1], [0.62, -0.72], [0.86, 0], [1, 0.5], [0.62, 0.95], [0, 1.02], [-0.62, 0.95], [-1, 0.5], [-0.86, 0], [-0.62, -0.72]].map(([a, b]) => [cx + a * w, (y + b * (p.h ?? 0.5)) * g.hR])).flat(); if (g.cP < -0.25) return; solid(c, P, p.colour); g.marks.push([P, p.colour]); } },
  /* a long soft nose hanging between the eyes and the mouth: { top, y (its end), w, out, colour } */
  mNose: { layer: "front", draw(c, g, p) { if (g.cP < -0.1) return; const w = (p.w ?? 0.17) * g.hR, t = p.top ?? -0.16, b = p.y ?? 0.34, X = (o) => g.sP * g.rxA * o, h = g.hR; solid(c, smooth([[X(0.96) - w * 0.4, t * h], [X(0.96) + w * 0.4, t * h], [X(1.1) + w * 0.9, lerp(t, b, 0.55) * h], [X(1.16) + w, lerp(t, b, 0.85) * h], [X(1.14), b * h], [X(1.02) - w, lerp(t, b, 0.85) * h], [X(1) - w * 0.9, lerp(t, b, 0.55) * h]]).flat(), p.colour); } },
  /* the sweeping moustache of an emperor tamarin: { colour, y } */
  mMoustache: { layer: "front", draw(c, g, p) { for (const m of [1, -1]) { const y = p.y ?? 0.12, A = [[0.02, y], [0.34, y + 0.06], [0.72, y + 0.42], [0.8, 1.0], [0.62, 1.34]].map(([x, v]) => at3(g, [m * x * 1.1, -v, Math.sqrt(Math.max(0, 1 - x * x)) * 0.98])); if (g.cP * 0.9 - m * g.sP * 0.6 < -0.1) continue; c.part = "moustache" + m; union(c, [tube(A, 0.2 * g.hR, 0.07 * g.hR)], p.colour); } } },
  /* a bow or a folded towel at a 3-D point on the crown: { at, w, colour, knot } */
  mBow: { layer: "front", draw(c, g, p) { const [x, y] = at3(g, p.at ?? [0, 0.98, 0.2]), w = (p.w ?? 0.3) * g.hR, k = Math.max(0.45, Math.abs(g.cP)); for (const m of [1, -1]) { c.part = "bow" + m; solid(c, smooth([[x, y], [x + m * w * 0.7 * k, y - w * 0.62], [x + m * w * 1.15 * k, y - w * 0.2], [x + m * w * 1.05 * k, y + w * 0.42], [x + m * w * 0.6 * k, y + w * 0.36]]).flat(), p.colour); } c.part = "bowK"; solid(c, oval(x, y, w * 0.24, w * 0.28, 0, 14), p.knot); } },
  mTowel: { layer: "front", draw(c, g, p) { const w = 0.46 * g.hR * Math.max(0.7, Math.abs(g.cP)), y = -1.02 * g.hR, h = 0.11 * g.hR; for (const i of [0, 1]) { c.part = "towel" + i; const v = y - i * h * 1.5, u = w * (1 - i * 0.06); solid(c, smooth([[-u, v - h * 0.7], [0, v - h * 0.95], [u, v - h * 0.7], [u * 1.04, v + h * 0.5], [0, v + h * 0.75], [-u * 1.04, v + h * 0.5]]).flat(), p.colour); } } },
  /* antlers: { style (roe, red, fallow, reindeer, moose), size, colour } */
  mAntlers: { layer: "back", draw(c, g, p) { const A = ANTLERS[p.style], s = p.size ?? 1, h = g.hR; for (const m of [1, -1]) { const at = (P) => P.map(([r, u, f]) => at3(g, [m * (0.28 + (r - 0.28) * s), 0.78 + (u - 0.78) * s, f * s])); c.part = "antler" + m; const L = [tube(at(A.beam), A.w * h * s, A.w * 0.5 * h * s), ...A.tines.map((t) => tube(at(t), A.w * 0.7 * h * s, A.w * 0.25 * h * s))]; if (A.palm) L.push(at(A.palm).flat()); union(c, L, p.colour); } } },
  /* horns along a 3-D line, mirrored: { path [[r, u, f], …], w, colour } */
  mHorns: { layer: "back", draw(c, g, p) { for (const m of [1, -1]) { c.part = "mhorn" + m + p.path[0][0]; solid(c, tube(p.path.map(([r, u, f]) => at3(g, [m * r, u, f])), (p.w ?? 0.24) * g.hR, 0.05 * g.hR), p.colour); } } },
  /* a ram's horn curled beside the cheek: { r, y, colour, turns } — list it twice, once with layer "front" */
  mRam: { layer: "back", draw(c, g, p) { for (const m of [1, -1]) { if (!mine(g, p, m * 82)) continue; const k = Math.max(0.4, Math.abs(g.cP)), R = p.r ?? 0.34, P = [], x0 = m * g.cP * g.rxA * 0.98 + (Math.abs(g.cP) < 0.3 ? 0 : 0), s = m * (g.cP >= 0 ? 1 : -1); for (let i = 0; i <= 11; i++) { const t = i / 11, a = -2.5 + t * 6.0 * (p.turns ?? 1), q = R * (1 - 0.66 * t); P.push([x0 + s * (0.12 + q * Math.cos(a)) * g.hR * k, (-(p.y ?? 0.12) + q * Math.sin(a)) * g.hR]); } P.unshift([x0 - s * 0.38 * g.hR * k, (-(p.y ?? 0.12) - R * 1.15) * g.hR]); c.part = "ram" + m; solid(c, tube(P, 0.26 * g.hR, 0.08 * g.hR), p.colour); } } },
};

/* ears take { earC (its colour), earC2 (the viewer's left one), earInner, earTip, earLen, earW, earY } from the head */
const flatten = (P, h) => smooth(P).map(([x, y]) => [x * h, y * h]).flat();
const col = (C, hd, sg) => (sg < 0 && hd.earC2) || hd.earC || C.skin;
/* an ear from outline points; inner: scaled toward (cx, cy) */
function earShape(c, h, P, colour, inner, q = {}) {
  solid(c, flatten(P, h), colour);
  if (inner) solid(c, flatten(P.map(([x, y]) => [lerp(q.cx, x, q.k ?? 0.56), lerp(q.cy, y, q.k ?? 0.56)]), h), inner);
}
/* pointed, with a tip colour and tufts */
const pointed = (c, { hR, C, hd, sg }, P, tip) => {
  const w = hd.earW ?? 1, Q = P.map(([x, y]) => [x * w, y]), B = [(Q[0][0] + Q[1][0]) / 2, (Q[0][1] + Q[1][1]) / 2], T = [tip[0] * w, tip[1]], tri = (k, sh = 0) => [Q[0], Q[1], T].map(([x, y]) => [lerp(B[0], x, k) * hR, (lerp(B[1], y, k) + sh) * hR]);
  const draw = ([a, b, t], colour) => { const bow = 0.12 * (b[0] - a[0]); c.fillStyle = colour; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.quadraticCurveTo((b[0] + t[0]) / 2 + bow, (b[1] + t[1]) / 2, t[0] + bow * 0.4, t[1]); c.lineTo(t[0] - bow * 0.4, t[1]); c.quadraticCurveTo((a[0] + t[0]) / 2 - bow, (a[1] + t[1]) / 2, ...a); c.closePath(); c.fill(); };
  draw(tri(1), col(C, hd, sg));
  if (hd.earTip) { const [a, b, t] = tri(1), m = (u, v) => [lerp(u[0], v[0], 0.62), lerp(u[1], v[1], 0.62)]; draw([m(a, t), m(b, t), t], hd.earTip); }
  if (hd.earInner !== "none") draw(tri(0.6, -0.05), hd.earInner ?? C.inner);
  if (hd.earTuft) for (const d of [-0.14, 0.02, 0.18]) { c.fillStyle = hd.earTuft; c.beginPath(); c.moveTo((T[0] - 0.04) * hR, (T[1] + 0.06) * hR); c.lineTo((T[0] + d) * hR, (T[1] - 0.32 + Math.abs(d) * 0.5) * hR); c.lineTo((T[0] + 0.05) * hR, (T[1] + 0.06) * hR); c.closePath(); c.fill(); }
};
const round = (c, { hR, C, hd, sg }, x, y, r) => { solid(c, oval(x * hR, y * hR, r * hR, r * hR * 1.04, 0, 30), col(C, hd, sg)); if (hd.earInner !== "none") solid(c, oval((x + 0.02) * hR, (y + 0.03) * hR, r * 0.6 * hR, r * 0.64 * hR, 0, 26), hd.earInner ?? C.blush); };
const hang = (c, { hR, C, hd, sg }) => { const L = hd.earLen ?? 0.4, w = hd.earW ?? 1, y = hd.earY ?? 0; solid(c, flatten([[-0.5, -0.8 + y], [-0.16, -0.94 + y], [0.18 * w, -0.66 + y], [0.36 * w, -0.1 + y], [0.42 * w, L - 0.24], [0.24 * w, L], [0.02, L - 0.12], [-0.06, L * 0.4 - 0.22], [-0.2, -0.52 + y]], hR), hd.earC || hd.earC2 ? col(C, hd, sg) : C.mark); };
export const MAMMAL_EARS = {
  point: { rad: 0.64, draw(c, o) { pointed(c, o, [[-0.38, -0.6], [0.4, -0.4]], [0.24, -0.6 - 0.86 * (o.hd.earLen ?? 1)]); } },
  bat: { rad: 0.68, draw(c, o) { const L = o.hd.earLen ?? 1, w = o.hd.earW ?? 1; earShape(c, o.hR, [[-0.4, -0.62], [0.24, -0.38], [0.6 * w, -0.62 - 0.4 * L], [0.52 * w, -0.68 - 0.95 * L], [0.34 * w, -0.72 - 1.1 * L], [0.02, -0.7 - 0.7 * L]], col(o.C, o.hd, o.sg), o.hd.earInner ?? o.C.blush, { cx: 0.16 * w, cy: -0.6 - 0.36 * L, k: 0.66 }); if (o.hd.earTip) solid(c, flatten([[0.18 * w, -0.72 - 0.98 * L], [0.35 * w, -0.74 - 1.13 * L], [0.52 * w, -0.7 - 0.95 * L], [0.38 * w, -0.66 - 0.86 * L]], o.hR), o.hd.earTip); } },
  fold: { rad: 0.64, draw(c, o) { solid(c, flatten([[-0.5, -0.82], [-0.12, -1.06], [0.26, -0.72], [0.24, -0.42], [0, -0.52], [-0.2, -0.68]], o.hR), o.hd.earC ?? o.C.mark); } },
  button: { rad: 0.74, draw(c, o) { solid(c, flatten([[-0.52, -0.78], [-0.16, -0.98], [0.26, -0.72], [0.36, -0.16], [0.16, -0.12], [-0.12, -0.5]], o.hR), col(o.C, o.hd, o.sg)); } },
  tipped: { rad: 0.64, draw(c, o) { const h = o.hR; solid(c, flatten([[-0.44, -0.62], [0.34, -0.4], [0.42, -0.92], [0.24, -1.24], [-0.06, -1.24], [-0.3, -0.96]], h), col(o.C, o.hd, o.sg)); solid(c, flatten([[-0.08, -1.26], [0.26, -1.28], [0.6, -0.98], [0.62, -0.78], [0.3, -0.94]], h), o.hd.earTip ?? o.C.mark); } },
  curl: { rad: 0.64, draw(c, o) { earShape(c, o.hR, [[-0.4, -0.66], [0.34, -0.4], [0.5, -0.9], [0.34, -1.34], [0.02, -1.54], [-0.24, -1.42], [0.02, -1.24], [-0.1, -0.94]], col(o.C, o.hd, o.sg), o.hd.earInner ?? o.C.blush, { cx: 0.14, cy: -0.84, k: 0.55 }); } },
  hang: { rad: 0.88, draw: hang },
  lop: { rad: 0.8, draw: hang },
  tall: { rad: 0.44, draw(c, o) { const L = o.hd.earLen ?? 1, w = o.hd.earW ?? 1, h = o.hR, P = (k, y) => smooth([[-0.1 * k, -0.42], [-0.21 * w * k, -0.42 - 0.62 * L], [-0.1 * w * k, -0.42 - 1.12 * L * y], [0.06, -0.42 - 1.24 * L * y], [0.2 * w * k, -0.42 - 1.08 * L * y], [0.26 * w * k, -0.42 - 0.6 * L], [0.12 * k, -0.42]]).map(([x, v]) => [(x - (v + 0.42) * 0.12) * h, v * h]).flat(); solid(c, P(1, 1), col(o.C, o.hd, o.sg)); if (o.hd.earTip) solid(c, smooth([[-0.12 * w, -0.42 - 1.04 * L], [-0.06 * w, -0.42 - 1.16 * L], [0.06, -0.42 - 1.25 * L], [0.17 * w, -0.42 - 1.14 * L], [0.21 * w, -0.42 - 1.0 * L], [0.04, -0.42 - 0.94 * L]]).map(([x, v]) => [(x - (v + 0.42) * 0.12) * h, v * h]).flat(), o.hd.earTip); solid(c, P(0.5, 0.86), o.hd.earInner ?? o.C.blush); } },
  disc: { rad: 0.72, draw(c, o) { round(c, o, 0, o.hd.earY ?? -0.66, o.hd.earLen ?? 0.36); } },
  dish: { rad: 0.88, draw(c, o) { round(c, o, 0.06, o.hd.earY ?? -0.66, o.hd.earLen ?? 0.5); } },
  side: { rad: 0.95, draw(c, o) { const r = o.hd.earLen ?? 0.2; round(c, o, r * 0.35, o.hd.earY ?? -0.06, r); } },
};
