/* lib/parts.js — things that sit on a turning head: markings painted on its
   surface, and parts stuck to it (crests, beaks, hair, antlers).

   Species data names parts: head.parts = [{ kind: "patch", lon: 24, y: -0.2, w: 0.3, h: 0.36, colour: "#4A4450" }, …].
   A part is { layer, draw(c, g, p) }: c a canvas-like context whose origin is
   the head's centre, g the geometry below, p the data. Layers, back to front:
     "back"   behind the head            "skin"   on the head, under ears and face
     "face"   over the skin, under the eyes and mouth      "front"  over everything

   Units: y in head half-heights (−1 crown … 1 chin); lon in degrees round the
   head (0 = the nose, + = the viewer's right when it faces the camera).    */

import { TEXTURES } from "./wash.js";

const TAU = Math.PI * 2, D2R = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/** several { name: part } maps as one; a name used twice is an error, not a silent swap */
export function merged(...maps) { const o = {}; for (const m of maps) for (const k of Object.keys(m)) { if (k in o) throw Error("two parts are called " + k); o[k] = m[k]; } return o; }
/** a flat [x, y, …] ellipse */
export function oval(x, y, rx, ry = rx, rot = 0, n = 28) { const o = [], c = Math.cos(rot * D2R), s = Math.sin(rot * D2R); for (let i = 0; i < n; i++) { const a = TAU * i / n, u = rx * Math.cos(a), v = ry * Math.sin(a); o.push(x + u * c - v * s, y + u * s + v * c); } return o; }
/** fill a flat polygon as an ordinary shape (it gets a pencil outline) */
export function solid(c, P, colour) { c.fillStyle = colour; c.beginPath(); for (let i = 0; i < P.length; i += 2) i ? c.lineTo(P[i], P[i + 1]) : c.moveTo(P[i], P[i + 1]); c.closePath(); c.fill(); }
function inPoly(P, x, y) { let r = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if ((P[i + 1] > y) !== (P[j + 1] > y) && x < (P[j] - P[i]) * (y - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) r = !r; return r; }
/**
 * Paint a marking: flat polygons, kept inside clip (a flat polygon), no outline.
 * o: { soft (0…1 feather), tex ([name, scale, cover, colour, blur, angle°], see wash.js TEXTURES;
 *      scale in the caller's units), only (true: just the texture), line (outline weight), load }
 */
export function mark(c, polys, colour, clip, o = {}) {
  const L = typeof polys[0] === "number" ? [polys] : polys;
  if (!L.length) return;
  if (!c.paint) { if (o.only) return; c.save(); if (clip) { c.beginPath(); for (let i = 0; i < clip.length; i += 2) i ? c.lineTo(clip[i], clip[i + 1]) : c.moveTo(clip[i], clip[i + 1]); c.closePath(); c.clip(); } for (const P of L) solid(c, P, colour); c.restore(); return; }
  const p = { line: o.line ?? 0, glaze: 0, mottle: 0.5, wWob: 0.2, fringe: 0.15, soft: o.soft ?? 0, load: o.load ?? 1, only: !!o.only };
  if (o.tex) { const [name, scale = 0.2, amt = 0.5, col = colour, blur = 0.12, ang = 0] = o.tex; Object.assign(p, { tex: TEXTURES[name], amt, blur, ang: ang * D2R, style2: o.only ? null : col }); if (name === "meridian" || name === "radial") { p.n = scale; p.scale = 10; } else p.scale = scale; if (o.only) colour = col; }
  c.paint(L, colour, p, clip ? [clip] : null);
}

/**
 * The geometry a part gets. o: { hR, hRx (half width facing the camera), rxA (half width as turned),
 *   psi, C (colours), outline (flat polygon of the head as drawn; default its ellipse), skin (default C.skin) }
 */
export function geometry(o) {
  const g = { sP: Math.sin(o.psi), cP: Math.cos(o.psi), marks: [], skin: o.skin ?? o.C.skin, ...o };
  g.outline ??= oval(0, 0, g.rxA, g.hR, 0, 48);
  /** a point on the surface → { x, y (px), depth (1 facing the viewer … −1 behind) }; out: × the radius, > 1 stands off it */
  g.surf = (lon, y, out = 1) => { const a = lon * D2R + g.psi, k = Math.sqrt(Math.max(0, 1 - y * y)); return { x: g.rxA * k * Math.sin(a) * out, y: y * g.hR, depth: Math.cos(a) }; };
  /** an outline given as [[lon, y], …] on the surface → flat px polygon, or null when it is round the back */
  g.wrap = (P) => { const o2 = []; let seen = false; for (const [lon, y] of P) { const q = g.surf(lon, clamp(y, -0.999, 0.999)); if (q.depth > 0) seen = true; else q.x = Math.sign(q.x || 1) * g.rxA * Math.sqrt(Math.max(0, 1 - y * y)) * 1.02; o2.push(q.x, q.y); } return seen ? o2 : null; };
  /** paint a marking that wraps round the head; it counts for the contrast of any feature on top of it */
  g.paint = (c, P, colour, q = {}) => { const w = g.wrap(P); if (!w) return; mark(c, w, colour, g.outline, q); if (!q.only) g.marks.push([w, colour]); };
  /** the colour under a point (px, head space) */
  g.under = (x, y) => { for (let i = g.marks.length - 1; i >= 0; i--) if (inPoly(g.marks[i][0], x, y)) return g.marks[i][1]; return g.skin; };
  return g;
}
/** an ellipse on the surface, as [[lon, y], …]: w and h are half sizes in head half-heights */
export const spot = (lon, y, w, h = w, rot = 0, n = 26) => { const F = oval(0, 0, w, h, rot, n), o = []; for (let i = 0; i < F.length; i += 2) o.push([lon + F[i] / D2R, y + F[i + 1]]); return o; };

export const CORE_PARTS = {
  /* { lon, y, w, h, rot, colour, soft, both (mirror it to −lon) } */
  patch: { layer: "skin", draw(c, g, p) { for (const m of p.both ? [1, -1] : [1]) g.paint(c, spot(m * (p.lon ?? 0), p.y ?? 0, p.w, p.h ?? p.w, m * (p.rot ?? 0)), p.colour, { soft: p.soft }); } },
  /* a free shape on the surface: { points: [[lon, y], …], colour, soft, both } */
  shape: { layer: "skin", draw(c, g, p) { for (const m of p.both ? [1, -1] : [1]) g.paint(c, p.points.map(([l, y]) => [m * l, y]), p.colour, { soft: p.soft }); } },
  /* everything above or below a line, or between two: { from, to (y), colour, soft } */
  band: { layer: "skin", draw(c, g, p) { const o = [], f = p.from ?? -1, t = p.to ?? 1, e = g.rxA * 1.05; o.push(-e, f * g.hR * (f <= -1 ? 1.1 : 1), e, f * g.hR * (f <= -1 ? 1.1 : 1), e, t * g.hR * (t >= 1 ? 1.1 : 1), -e, t * g.hR * (t >= 1 ? 1.1 : 1)); mark(c, o, p.colour, g.outline, { soft: p.soft }); g.marks.push([o, p.colour]); } },
  /* a second pigment over the whole head: { tex: [name, scale (head half-heights), cover, colour, blur, angle] } */
  texture: { layer: "skin", draw(c, g, p) { const [n, s, ...r] = p.tex; mark(c, g.outline, r[1], g.outline, { only: true, tex: [n, n === "meridian" || n === "radial" ? s : s * g.hR, ...r] }); } },
};
/** draw the parts of one layer, in the order listed */
export function drawParts(c, g, list, layer, registry) {
  if (!list) return;
  const was = c.part;
  list.forEach((p, i) => { const K = registry[p.kind]; if (!K) throw Error("no such part: " + p.kind); if ((p.layer ?? K.layer) !== layer) return; c.save(); c.part = `${p.kind}${i}`; K.draw(c, g, p); c.restore(); });
  c.part = was;
}
