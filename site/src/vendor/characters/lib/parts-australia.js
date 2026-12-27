/* lib/parts-australia.js — muzzles, big ears, quills, a frill, and five bush flowers.
   How a part works: lib/parts.js; a pot's top: lib/parts-plants.js.

   Points written (f, u, v) are forward, sideways and down from the head's
   centre, in head half-heights.                                          */

import { solid, oval } from "./parts.js";
import { at3, hull, clearOfHead } from "./parts-birds.js";
import { petal, blob, brush, fill, lines, rough, dark, pale } from "./parts-plants.js";

const D2R = Math.PI / 180, TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;

/* ---- on a head ---- */
const ringAt = (g, f, y, w, h) => Array.from({ length: 14 }, (_, i) => { const a = TAU * i / 14; return at3(g, f, w * Math.cos(a), y + h * Math.sin(a)); });
export const AU_PARTS = {
  /* a muzzle or a bill standing off the face, under the mouth: { rings: [[forward of the face, y, half width, half height], …], colour,
     nose: { colour, w, h, y } on its end, teeth (how many a side), nostrils (colour),
     colours: one for each stretch instead of colour } */
  auMuzzle: { layer: "face", draw(c, g, p) {
    const S = p.rings, name = c.part, y0 = S[0][1], R = g.rxA / g.hR * Math.sqrt(Math.max(0.1, 1 - y0 * y0)) * 0.96, L = S.map(([f, y, w, h]) => ringAt(g, R + f, y, w, h));
    const [f1, y1, w1, h1] = S[S.length - 1], k = Math.max(0.5, Math.abs(g.cP)), [ex] = at3(g, R + f1, 0, 0);
    c.part = name; for (let i = 0; i < S.length - 1; i++) { const P = clearOfHead(g, hull([...L[i], ...L[i + 1]])); if (P) { const col = p.colours?.[i] ?? p.colour; if (p.colours) c.part = name + "." + i; solid(c, P, col); g.marks.push([P, col]); } }
    if (g.cP < -0.15) return;
    if (p.teeth && g.cP > -0.1) { c.part = name + "t"; c.fillStyle = "#FBF6E9"; c.beginPath(); for (const m of [1, -1]) if (m * g.sP < 0.3) for (let i = 0; i < p.teeth; i++) { const t = (i + 0.7) / p.teeth, j = Math.min(S.length - 2, Math.floor(t * (S.length - 1))), q = t * (S.length - 1) - j, a = S[j], b = S[j + 1], [x, y] = at3(g, R + lerp(a[0], b[0], q), m * lerp(a[2], b[2], q) * 0.86, lerp(a[1] + a[3] * 0.5, b[1] + b[3] * 0.5, q)), s = 0.075 * g.hR; c.moveTo(x - s, y); c.lineTo(x, y + s * 2.9); c.lineTo(x + s, y); c.closePath(); } c.fill(); }
    if (p.nostrils) for (const m of [1, -1]) { const [x, y] = at3(g, R + f1 - 0.02, m * w1 * 0.36, y1 - h1 * 0.62); c.part = name + "h" + m; solid(c, oval(x, y, 0.03 * g.hR, 0.038 * g.hR, 0, 10), p.nostrils); }
    const n = p.nose; if (n) { c.part = name + "n"; solid(c, oval(ex, (n.y ?? y1 - h1 * 0.55) * g.hR, n.w * g.hR * k, n.h * g.hR, 0, 22), n.colour); }
  } },
  /* a broad bare nose flat on the face: { y, w, h, colour } */
  auNose: { layer: "front", draw(c, g, p) { const q = g.surf(0, p.y ?? 0.05, 1.02); if (q.depth < -0.15) return; solid(c, blob([[0, -1], [0.72, -0.72], [1, 0.1], [0.72, 0.85], [0, 1], [-0.72, 0.85], [-1, 0.1], [-0.72, -0.72]].map(([x, y]) => [q.x + x * p.w * g.hR * Math.max(0.5, q.depth), q.y + y * p.h * g.hR])), p.colour); } },
  /* quills or thorns standing on the head: { at: [[lon, y, length, half width], …], back (how far they lean to the nape), colour, tip }.
     List it twice, once with layer "back": each listing draws only its own half */
  auSpikes: { layer: "skin", draw(c, g, p) {
    const A = [], T = [], X = g.hRx / g.hR;
    for (const [lon, y, len, w = 0.07] of p.at) {
      const q = Math.sqrt(1 - y * y), a = lon * D2R, d = Math.cos(a + g.psi); if ((d < 0.05) !== (p.layer === "back")) continue;
      const P = [Math.cos(a) * q * X, Math.sin(a) * q * X, y], D = [Math.cos(a) * q - (p.back ?? 0), Math.sin(a) * q, y - 0.12], B = at3(g, P[0] * 0.95, P[1] * 0.95, P[2] * 0.95), E = at3(g, P[0] + D[0] * len, P[1] + D[1] * len, P[2] + D[2] * len);
      const dx = E[0] - B[0], dy = E[1] - B[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w * g.hR, ny = dx / l * w * g.hR, M = [lerp(B[0], E[0], 0.6), lerp(B[1], E[1], 0.6)];
      A.push([B[0] + nx, B[1] + ny, ...E, B[0] - nx, B[1] - ny]); T.push([M[0] + nx * 0.42, M[1] + ny * 0.42, ...E, M[0] - nx * 0.42, M[1] - ny * 0.42]);
    }
    const all = (L, col) => { if (!L.length) return; c.fillStyle = col; c.beginPath(); for (const P of L) { c.moveTo(P[0], P[1]); c.lineTo(P[2], P[3]); c.lineTo(P[4], P[5]); c.closePath(); } c.fill(); }, name = c.part;
    all(A, p.colour); if (p.tip) { c.part = name + "t"; all(T, p.tip); }
  } },
  /* a ruff of skin round the neck, held open: { r, colour, inner, rib } */
  auFrill: { layer: "back", draw(c, g, p) {
    const n = 18, name = c.part, disc = (k, f, wave) => { const o = []; for (let i = 0; i < n * 4; i++) { const a = TAU * i / (n * 4), q = p.r * k * (1 + wave * Math.abs(Math.sin(a * n / 2))); o.push(...at3(g, f, Math.sin(a) * q * 1.12, 0.02 - Math.cos(a) * q)); } return o; };
    c.part = name + "o"; solid(c, disc(1, -0.42, 0.06), p.colour); c.part = name + "i"; solid(c, disc(0.8, -0.32, 0.03), p.inner);
    c.part = name + "r"; c.strokeStyle = p.rib; c.lineWidth = 0.03 * g.hR; c.beginPath(); for (let i = 0; i < n; i++) { const a = TAU * i / n, q = (k, f) => at3(g, f, Math.sin(a) * p.r * k * 1.12, 0.02 - Math.cos(a) * p.r * k); c.moveTo(...q(0.6, -0.25)); c.lineTo(...q(1, -0.42)); } c.stroke();
  } },
  /* a cassowary's helmet: a tall rounded blade along the crown: { h, colour } */
  auCasque: { layer: "back", draw(c, g, p) { const P = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10, f = 0.1 + 0.56 * Math.cos(a) - 0.2 * Math.sin(a), v = -0.72 - p.h * Math.sin(a) ** 1.15, u = 0.36 - 0.27 * Math.sin(a); for (const m of [-1, 1]) P.push(at3(g, f, m * u, v)); } solid(c, hull(P), p.colour); } },
  /* a round knob behind the head, a thorny devil's false one: { at: [f, u, v], r, colour } */
  auKnob: { layer: "back", draw(c, g, p) { const [x, y] = at3(g, ...p.at); solid(c, oval(x, y, p.r * g.hR, p.r * g.hR), p.colour); } },
};

/* ears take earLen, earW, earY, earLean (degrees outward), earC, earInner from the head */
const furred = (P) => rough(P, ["curl", 0.2, 0.055]);
export const AU_EARS = {
  /* a tall leaf: kangaroos, bilbies, possums */
  auLeaf: { rad: 0.62, draw(c, { hR, C, hd }) {
    const L = hd.earLen ?? 1, w = hd.earW ?? 1, a = (hd.earLean ?? 14) * D2R, y0 = hd.earY ?? -0.5, s = Math.sin(a), k = Math.cos(a);
    const leaf = (q, b, t) => blob([[-0.1, 0], [-0.22, -0.4], [-0.17, -0.8], [0, -1.05], [0.17, -0.8], [0.22, -0.4], [0.1, 0]].map(([x, y]) => { const X = x * w * q, Y = (b + (y + b) * t) * L; return [(X * k - Y * s) * hR, (y0 + X * s + Y * k) * hR]; }));
    solid(c, leaf(1, 0, 1), hd.earC ?? C.skin); if (hd.earInner !== "none") solid(c, leaf(0.56, -0.13, 0.74), hd.earInner ?? C.blush);
  } },
  /* a koala's: round, wide and shaggy, white inside */
  auFluffy: { rad: 0.98, draw(c, { hR, C, hd }) {
    const r = hd.earLen ?? 0.46, y = hd.earY ?? -0.5, S = (P) => P.map((v) => v * hR);
    solid(c, S(furred(oval(0.12, y, r, r * 0.96, 0, 36))), hd.earC ?? C.skin); solid(c, S(oval(0.17, y + 0.07, r * 0.6, r * 0.6, 0, 30)), hd.earInner ?? "#F8F3E8");
  } },
};

/* ---- in a pot ---- */
const squash = (psi, lo = 0.5) => lo + (1 - lo) * Math.abs(Math.cos(psi));
const top = (draw) => (c, u, psi, T) => { c.save(); c.scale(u / 82, u / 82); draw(c, psi, T, squash(psi)); c.restore(); };
const LEAF = "#7FA257";
const leaves = (c, k, L, col, o) => L.forEach(([x, y, l, w, a], i) => fill(c, "leaf" + i, petal(x * k, y, l, w, -90 + a * k, 0.55, 0.8), i % 2 ? dark(col, 0.07) : col, { tex: ["fade", 10, 0.3, dark(col, 0.2), 0.35], ...o }));
export const AU_TOPS = {
  /* a dome of hooked florets on a ruff of bracts: { colour, bract, leaf } */
  auWaratah: top((c, psi, T, k) => {
    leaves(c, k, [[0, 6, 78, 25, -66], [0, 6, 78, 25, 66], [0, 2, 62, 22, -38], [0, 2, 62, 22, 38]], T.leaf ?? LEAF, { edge: ["spike", 11, 3] });
    fill(c, "stem0", brush([[0, 16], [0, -20], [0, -44]], 9), dark(T.leaf ?? LEAF, 0.1));
    [-168, -146, -34, -12, 14, 166, 40, 140, 66, 114, 90].forEach((a, i) => fill(c, "bract" + i, petal(0, -46, 54 * lerp(1, k, Math.abs(Math.cos(a * D2R))), 23, a, 0.45, 1), i % 2 ? dark(T.bract, 0.08) : T.bract));
    fill(c, "dome", blob([[0, -112], [27, -100], [40, -72], [32, -44], [0, -34], [-32, -44], [-40, -72], [-27, -100]]), T.colour, { edge: ["curl", 11, 4] });
    for (let j = 0; j < 5; j++) { const n = [6, 7, 6, 5, 3][j], y = -46 - j * 13, w = [30, 34, 31, 23, 11][j]; fill(c, "floret" + j, Array.from({ length: n }, (_, i) => { const t = n > 1 ? lerp(-1, 1, i / (n - 1)) : 0, x = t * w; return brush([[x, y + 7], [x + t * 5, y - 4], [x + t * 2 - 3, y - 11], [x - 6, y - 7]], 6, 5); }), j % 2 ? T.colour : pale(T.colour, 0.2), { line: 0.7 }); }
  }),
  /* a bristling candle: { colour, tip, leaf } */
  auBanksia: top((c, psi, T, k) => {
    leaves(c, k, [[0, 8, 92, 19, -72], [0, 8, 92, 19, 72], [0, 2, 88, 19, -46], [0, 2, 88, 19, 46], [0, 0, 74, 17, -24], [0, 0, 74, 17, 24]], T.leaf ?? LEAF, { edge: ["spike", 9, 4] });
    fill(c, "cob", blob([[0, -122], [21, -114], [29, -92], [31, -58], [27, -24], [0, -12], [-27, -24], [-31, -58], [-29, -92], [-21, -114]]), T.colour, { edge: ["fur", 6, 7] });
    for (let j = 0; j < 8; j++) { const y = -20 - j * 12, w = j > 6 ? 15 : 25, L = []; for (let i = 0; i < 6; i++) { const t = lerp(-1, 1, (i + (j % 2) * 0.5) / 5.5), x = t * w; L.push(petal(x, y + 3, 14, 5, -90 + t * 58, 0.75, 0)); } fill(c, "bristle" + j, L, j % 2 ? T.tip : pale(T.tip, 0.25), { line: 0.5 }); }
  }),
  /* sprays of fluffy balls: { colour, leaf, balls: [[x, y, r], …] } */
  auWattle: top((c, psi, T, k) => {
    const S = [[[0, 14], [-10, -50], [-58, -92]], [[0, 14], [10, -54], [60, -84]], [[0, 14], [4, -60], [4, -112]]];
    S.forEach((P, i) => fill(c, "twig" + i, brush(P.map(([x, y]) => [x * k, y]), 6, 3), "#A08A5E"));
    leaves(c, k, [[-6, -14, 84, 15, -78], [6, -14, 84, 15, 80], [-10, -40, 74, 13, -46], [12, -44, 74, 13, 44], [0, -66, 60, 12, -14], [2, -50, 66, 12, 20]], T.leaf ?? "#86A478");
    T.balls.forEach(([x, y, r], i) => fill(c, "ball" + i, oval(x * k + 5 * Math.sin(psi + i), y, r, r, 0, 26), i % 3 ? T.colour : pale(T.colour, 0.22), { edge: ["fur", 4, 3], tex: ["dots", 4, 0.35, dark(T.colour, 0.12), 0.3] }));
  }),
  /* furry red stems, and claws of green tubes that open like a paw: { colour, tip, leaf } */
  auPaw: top((c, psi, T, k) => {
    leaves(c, k, [[-6, 8, 86, 13, -56], [6, 8, 86, 13, 58], [-4, 6, 78, 12, -30], [4, 6, 76, 12, 32]], T.leaf ?? LEAF);
    [[-46, -74, -30, 0.92], [48, -66, 32, 0.88], [0, -88, 0, 1.08]].forEach(([x, y, lean, s], i) => {
      const X = x * k; fill(c, "pawstem" + i, brush([[0, 14], [X * 0.25, y * 0.45], [X, y]], 8, 7), T.colour, { edge: ["fur", 6, 1.6] });
      [-74, 74, -40, 40, 0].forEach((a, j) => {
        const q = (-90 + lean * 0.5 + a) * D2R, l = 38 * s, at = (t, o) => [X + Math.cos(q) * l * t - Math.sin(q) * o, y + Math.sin(q) * l * t + Math.cos(q) * o], b = -Math.sign(a) * 6;
        fill(c, `claw${i}.${j}`, [-0.42, 0, 0.42].map((d) => { const e = at(1, b * 0.4); return petal(...e, 15 * s, 6.5 * s, q / D2R + b * 3 + d * 110, 0.4, 1); }), pale(T.tip, 0.35), { line: 0.8 });
        fill(c, `tube${i}.${j}`, brush([at(0, 0), at(0.55, b), at(1.08, b * 0.4)], 10 * s, 13 * s), T.tip, { edge: ["fur", 6, 1.4] });
        fill(c, `base${i}.${j}`, brush([at(-0.05, 0), at(0.2, b * 0.55), at(0.44, b * 0.9)], 11 * s, 12 * s), T.colour, { line: 0.7 });
      });
    });
  }),
  /* a ring of hanging scarlet flowers, each with a black boss: { colour, boss, leaf } */
  auPea: top((c, psi, T, k) => {
    const col = T.leaf ?? "#94AC8C"; [[-78, 1], [78, 1], [-46, 0.95], [46, 0.95]].forEach(([a, s], i) => { const q = (-90 + a * k) * D2R, P = [], X = (t) => Math.cos(q) * 88 * s * t, Y = (t) => Math.sin(q) * 88 * s * t; for (let j = 1; j < 6; j++) for (const m of [-1, 1]) P.push(petal(X(j / 6), Y(j / 6), 22, 11, q / D2R + m * 62, 0.55, 0.4)); P.push(petal(X(0.95), Y(0.95), 20, 11, q / D2R, 0.55, 0.4)); fill(c, "rib" + i, brush([[0, 8], [X(1), Y(1)]], 4), dark(col, 0.12)); fill(c, "leaflets" + i, P, col, { line: 0.7 }); });
    fill(c, "stem0", brush([[0, 14], [-2, -50], [0, -98]], 8, 6), dark(col, 0.1));
    [[-44, -84, 40], [44, -84, -40], [-22, -96, 16], [22, -96, -16], [0, -92, 0]].forEach(([x, y, r], i) => {
      const X = x * k, s = i === 4 ? 1.08 : 0.94, at = (a) => a + r * k;
      fill(c, "flag" + i, petal(X, y, 38 * s, 25 * s, at(-90), 0.42, 1), T.colour); fill(c, "keel" + i, petal(X, y, 56 * s, 25 * s, at(90), 0.4, 1), dark(T.colour, 0.06));
      fill(c, "boss" + i, oval(X, y, 11 * s, 9.5 * s), T.boss, { line: 0.6 }); fill(c, "shine" + i, oval(X - 3.5 * s, y - 3 * s, 2.6 * s, 2 * s, 0, 8), "#CFC8D6", { line: 0 });
    });
  }),
};
