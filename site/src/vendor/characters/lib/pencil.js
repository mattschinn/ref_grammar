/* lib/pencil.js — graphite line art (and a watercolour wash) from ordinary
   Canvas 2D drawing.

   Taken from renderers/gait-lab.html (2026-12-23). Two parts:

   RECORDER. `new Recorder()` stands in for a Canvas 2D context: it implements
   the calls lib/head.js, lib/face.js and lib/figure.js make and keeps every
   fill and stroke as device-pixel polylines, with the `part` and `tag` hints
   (see lib/figure.js). It is reused: reset() empties it without freeing its
   buffers, so a frame allocates nothing once it has warmed up.

   PENCIL. A `Pencil` replays a recording in paint order inside a box:
     · opaque fills, and the fat round-capped limb strokes (turned into capsule
       polygons), become SHAPES: their colour goes to the wash (or the canvas),
       and in the graphite layer they first erase whatever lines lie under them
       (so near limbs occlude far ones) and then trace their own outline.
       Consecutive shapes of one colour and part are a group (thigh + shin)
       and trace only their union, so the knee gets no seam.
     · dark fills (eyes, nose) and dark strokes (mouth, brows, whiskers)
       become graphite MARKS.
     · translucent or tagged fills (shading, highlights, blush) are TONES:
       colour only, or light graphite shading when the wash is "paper".
   Graphite uses the deposit model from pencil-texture.html: a paper height
   field, a pressure threshold with a floor (continuous, grainy lines), 1D
   streaks across the stroke and a soft saturation cap. The paper is a
   tileable 1024² field, baked once per pixel density and shared.

     · painted shapes (Recorder.paint, used by lib/cast/) are washes with their
       own second pigment, edge and clip, and choose how firmly they are traced.

   Wash modes: "water" (lib/wash.js, WebGL 2; falls back to flat colour),
   "colour" (flat fills), "paper" (graphite shading, no colour).

   A frame: pen.begin(w, h) → pen.shadow / pen.tone / pen.replay(rec, …) →
   pen.finish(ctx). Or, for a cacheable bitmap, pen.renderDrawing(rec, …).
   Line boil is a small integer state (boilState()), so a few drawings cycle
   and every one of them can be cached.                                     */

import { getWash, WASH_DEFAULTS } from "./wash.js";

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const up32 = (v) => Math.ceil(v / 32) * 32;
export const PAPER = "#F7F3EA";
const T = 1024, TM = T - 1;

/* the options a Pencil reads (callers may pass their own object and mutate it) */
export const PENCIL_DEFAULTS = {
  grade: 3,           // graphite grade index: 2 = HB … 6 = 8B
  wash: "water",      // "water" | "colour" | "paper"
  lines: true,        // trace outlines
  weight: 1.1, pres: 0.75, wobble: 1,
  paper: 0.2,         // strength of the paper grain over colour (1 = full)
  ...WASH_DEFAULTS,
};

/** Line boil as a small cycle of states: re-rolls `rate` times a second
    through `states` drawings (gait-oil uses three), so frames can be cached. */
export function boilState(seconds, rate, states = 3) { return rate > 0 ? Math.floor(seconds * rate) % states : 0; }

const mul = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const SN = new Float32Array(4097);
{ const r0 = mul(12345); for (let i = 0; i < 4096; i++) SN[i] = r0(); SN[4096] = SN[0]; }
const sn = (v) => { v %= 4096; if (v < 0) v += 4096; const i = v | 0, t = v - i; return SN[i] + (SN[i + 1] - SN[i]) * t * t * (3 - 2 * t); };

/* graphite presets per grade, made once */
const GPC = [], SOFTC = [];
const GP = (gi) => GPC[gi] || (GPC[gi] = { fl0: 0.14, fl1: 0.26, sp: 0.3, al: 0.8, ed: 3, reach: 0.3 + 0.07 * gi, base: 0.05, flow: 0.6 + 0.16 * gi, cap: 0.45 + 0.2 * gi, burn: 0.35, sa: 0.36 - 0.02 * gi, sf: 0.75, sm: 0.09, pf: 0.5, tone: false });
// tones: the same grain, but smooth enough to read as shading
const soft = (gi) => SOFTC[gi] || (SOFTC[gi] = { ...GP(gi), fl0: 0.5, fl1: 0.25, sm: 0.16, tone: true });

/* paper alpha for a graphite amount g: 255·0.88·(1 − e^(−1.7 g)), as a table */
const ALUT = new Uint8ClampedArray(4096);
for (let i = 0; i < 4096; i++) ALUT[i] = Math.round(255 * 0.88 * (1 - Math.exp(-1.7 * (i + 0.5) / 2048)));

/* ---------------------------------------------------------------------------
   PAPER: value-noise layers whose cell counts divide the tile, plus fibres.
   h = tooth height (0…1) for the graphite; tile = the grain the colour sits
   on (tone + raking-light emboss), as a canvas. Baked once per density.
--------------------------------------------------------------------------- */
const PAPERS = new Map();
export function paperFor(px) {
  let p = PAPERS.get(px); if (p) return p;
  const r = mul(17), h = new Float32Array(T * T);
  const layer = (cell, amp) => {
    const n = Math.max(2, Math.round(T / (cell * px))), cs = T / n, g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = r() * 2 - 1;
    for (let y = 0; y < T; y++) {
      const fy = y / cs, j = fy | 0; let ty = fy - j; ty = ty * ty * (3 - 2 * ty); const j0 = (j % n) * n, j1 = ((j + 1) % n) * n;
      for (let x = 0; x < T; x++) {
        const fx = x / cs, i = fx | 0; let tx = fx - i; tx = tx * tx * (3 - 2 * tx); const i0 = i % n, i1 = (i + 1) % n,
          a = g[j0 + i0], b = g[j0 + i1], c = g[j1 + i0], d = g[j1 + i1];
        h[y * T + x] += amp * ((a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty);
      }
    }
  };
  layer(1.2, 0.42); layer(2.6, 0.45); layer(6, 0.2); layer(16, 0.06);
  const nf = (T * T * 0.0025 / (px * px)) | 0;          // fibres, wrapped
  for (let k = 0; k < nf; k++) {
    let x = r() * T, y = r() * T, a = r() * TAU; const len = (6 + r() * 26) * px, cu = (r() - 0.5) * 0.08 / px, s = 0.35 * (r() < 0.6 ? 1 : -1) * (0.5 + r());
    for (let t = 0; t < len; t += 0.8) { a += cu; x += Math.cos(a) * 0.8; y += Math.sin(a) * 0.8; h[((y | 0) & TM) * T + ((x | 0) & TM)] += s; }
  }
  let m = 0, q = 0; for (let i = 0; i < T * T; i++) { m += h[i]; q += h[i] * h[i]; } m /= T * T; const sd = Math.sqrt(Math.max(1e-6, q / (T * T) - m * m));
  for (let i = 0; i < T * T; i++) h[i] = 1 / (1 + Math.exp(-1.8 * (h[i] - m) / sd));
  const tile = document.createElement("canvas"); tile.width = tile.height = T;
  const tx = tile.getContext("2d"), id = tx.createImageData(T, T), d = id.data;
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const i = y * T + x, ul = h[((y - 1) & TM) * T + ((x - 1) & TM)], dr = h[((y + 1) & TM) * T + ((x + 1) & TM)],
      v = Math.min(255, 255 * (0.94 + 0.06 * h[i]) * (1 + 0.08 * (dr - ul)));
    d[i * 4] = v; d[i * 4 + 1] = v * 0.995; d[i * 4 + 2] = v * 0.985; d[i * 4 + 3] = 255;
  }
  tx.putImageData(id, 0, 0);
  p = { px, h, tile };
  PAPERS.set(px, p);
  return p;
}

/* ---------------------------------------------------------------------------
   ARENA: flat xy points in one growable Float32Array, cut into polygons
   {b, o, n, closed} (buffer, offset of the first x, point count). Cleared,
   not freed, between frames. A polygon keeps the buffer it was written in,
   so growing mid-frame leaves earlier polygons valid.
--------------------------------------------------------------------------- */
class Arena {
  constructor(cap = 8192) { this.b = new Float32Array(cap); this.len = 0; this.polys = []; this.np = 0; this.cur = null; }
  clear() { this.len = 0; this.np = 0; this.cur = null; }
  open() {
    let p = this.polys[this.np]; if (!p) p = this.polys[this.np] = { b: null, o: 0, n: 0, closed: false };
    this.np++; p.b = this.b; p.o = this.len; p.n = 0; p.closed = false; this.cur = p; return p;
  }
  add(x, y) {
    if (this.len + 2 > this.b.length) { const nb = new Float32Array(this.b.length * 2); nb.set(this.b); this.b = nb; if (this.cur) this.cur.b = nb; }
    this.b[this.len++] = x; this.b[this.len++] = y; this.cur.n++;
  }
}

/* ---------------------------------------------------------------------------
   RECORDER
--------------------------------------------------------------------------- */
const newOp = () => ({ k: 0, p0: 0, p1: 0, style: "", a: 1, tag: null, part: "", m2: 0, m3: 1, lw: 1, c0: 0, c1: 0, u: 1, ang: 0, paint: null, pale: null });
const OP_SAVE = 0, OP_RESTORE = 1, OP_FILL = 2, OP_STROKE = 3, OP_CLIP = 4, OP_PAINT = 5;
export class Recorder {
  get lifts() { return true; }                       // `pale` marks are lifted out by the pencil; a plain canvas is given the light colour itself (lib/face.js)
  constructor(scale = 1) {
    this.arena = new Arena(); this.ops = []; this.nops = 0; this.stack = []; this.depth = 0;
    this.reset(scale);
  }
  /** empty the recording (buffers are kept); scale = device px per unit (e.g. devicePixelRatio) */
  reset(scale = 1) {
    this.arena.clear(); this.nops = 0; this.depth = 0;
    this.m0 = scale; this.m1 = 0; this.m2 = 0; this.m3 = scale; this.m4 = 0; this.m5 = 0;
    this.pathStart = 0; this.sub = null; this.lx = 0; this.ly = 0;
    this.fillStyle = "#000"; this.strokeStyle = "#000"; this.lineWidth = 1; this.globalAlpha = 1;
    this.lineCap = "butt"; this.lineJoin = "miter"; this.tag = null; this.part = "body"; this.pale = null;
    this.x0 = this.y0 = Infinity; this.x1 = this.y1 = -Infinity; this.maxLw = 0;
    return this;
  }
  _op(k) { let o = this.ops[this.nops]; if (!o) o = this.ops[this.nops] = newOp(); this.nops++; o.k = k; return o; }
  save() {
    let s = this.stack[this.depth]; if (!s) s = this.stack[this.depth] = {};
    this.depth++;
    s.m0 = this.m0; s.m1 = this.m1; s.m2 = this.m2; s.m3 = this.m3; s.m4 = this.m4; s.m5 = this.m5;
    s.fillStyle = this.fillStyle; s.strokeStyle = this.strokeStyle; s.lineWidth = this.lineWidth; s.globalAlpha = this.globalAlpha; s.lineCap = this.lineCap; s.tag = this.tag;
    this._op(OP_SAVE);
  }
  restore() {
    if (this.depth > 0) {
      const s = this.stack[--this.depth];
      this.m0 = s.m0; this.m1 = s.m1; this.m2 = s.m2; this.m3 = s.m3; this.m4 = s.m4; this.m5 = s.m5;
      this.fillStyle = s.fillStyle; this.strokeStyle = s.strokeStyle; this.lineWidth = s.lineWidth; this.globalAlpha = s.globalAlpha; this.lineCap = s.lineCap; this.tag = s.tag;
    }
    this._op(OP_RESTORE);
  }
  translate(x, y) { this.m4 += this.m0 * x + this.m2 * y; this.m5 += this.m1 * x + this.m3 * y; }
  scale(x, y) { this.m0 *= x; this.m1 *= x; this.m2 *= y; this.m3 *= y; }
  rotate(a) {
    const c = Math.cos(a), s = Math.sin(a), a0 = this.m0, b0 = this.m1, c0 = this.m2, d0 = this.m3;
    this.m0 = a0 * c + c0 * s; this.m1 = b0 * c + d0 * s; this.m2 = -a0 * s + c0 * c; this.m3 = -b0 * s + d0 * c;
  }
  setTransform(a, b, c, d, e, f) { this.m0 = a; this.m1 = b; this.m2 = c; this.m3 = d; this.m4 = e; this.m5 = f; }
  _pt(x, y) {
    const X = this.m0 * x + this.m2 * y + this.m4, Y = this.m1 * x + this.m3 * y + this.m5;
    if (X < this.x0) this.x0 = X; if (X > this.x1) this.x1 = X; if (Y < this.y0) this.y0 = Y; if (Y > this.y1) this.y1 = Y;
    this.arena.add(X, Y);
  }
  beginPath() { this.pathStart = this.arena.np; this.sub = null; }
  moveTo(x, y) { this.sub = this.arena.open(); this._pt(x, y); this.lx = x; this.ly = y; }
  lineTo(x, y) { if (!this.sub) return this.moveTo(x, y); this._pt(x, y); this.lx = x; this.ly = y; }
  quadraticCurveTo(cx, cy, x, y) {
    const x0 = this.lx, y0 = this.ly;
    for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t; this.lineTo(u * u * x0 + 2 * u * t * cx + t * t * x, u * u * y0 + 2 * u * t * cy + t * t * y); }
  }
  bezierCurveTo(ax, ay, bx, by, x, y) {
    const x0 = this.lx, y0 = this.ly;
    for (let i = 1; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      this.lineTo(u * u * u * x0 + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * x, u * u * u * y0 + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * y);
    }
  }
  arc(x, y, r, a0, a1, ccw) { this.ellipse(x, y, r, r, 0, a0, a1, ccw); }
  ellipse(x, y, rx, ry, rot, a0, a1, ccw) {
    let d = a1 - a0; if (Math.abs(d) >= TAU - 1e-6) d = TAU * Math.sign(d || 1); else if (ccw && d > 0) d -= TAU; else if (!ccw && d < 0) d += TAU;
    const n = Math.max(8, Math.ceil(Math.abs(d) / TAU * 48)), cr = Math.cos(rot), sr = Math.sin(rot);
    for (let i = 0; i <= n; i++) {
      const a = a0 + d * i / n, px = rx * Math.cos(a), py = ry * Math.sin(a), X = x + px * cr - py * sr, Y = y + px * sr + py * cr;
      (i === 0 && !this.sub) ? this.moveTo(X, Y) : this.lineTo(X, Y);
    }
  }
  roundRect(x, y, w, h, r) {
    r = Math.min(+r || 0, w / 2, h / 2); this.sub = null;
    this.ellipse(x + w - r, y + r, r, r, 0, -Math.PI / 2, 0); this.ellipse(x + w - r, y + h - r, r, r, 0, 0, Math.PI / 2);
    this.ellipse(x + r, y + h - r, r, r, 0, Math.PI / 2, Math.PI); this.ellipse(x + r, y + r, r, r, 0, Math.PI, Math.PI * 1.5); this.closePath();
  }
  rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  closePath() { if (this.sub) this.sub.closed = true; }
  _paint(k, style) {
    const o = this._op(k); o.p0 = this.pathStart; o.p1 = this.arena.np; o.style = style; o.a = this.globalAlpha; o.tag = this.tag; o.part = this.part; o.pale = this.pale;
    return o;
  }
  fill() { const o = this._paint(OP_FILL, this.fillStyle); o.m2 = this.m2; o.m3 = this.m3; }
  stroke() {
    const o = this._paint(OP_STROKE, this.strokeStyle);
    o.lw = this.lineWidth * Math.sqrt(Math.abs(this.m0 * this.m3 - this.m1 * this.m2));
    if (o.lw > this.maxLw) this.maxLw = o.lw;
  }
  /**
   * A painted wash over polygons (each a flat [x, y, …], closed), unioned.
   * paint: { tex, style2, scale, n, amt, blur, ang, only, soft, … (see fx in
   *   wash.js; scale is in this recording's units), load, through, seed,
   *   line (outline weight, 1 = normal, 0 = none), press }
   * clip: polygons it stays inside. A clipped wash is a marking: it leaves the
   * pencil lines under it alone. (`pale`, a colour, on the recorder turns the
   * dark marks that follow into lifted-out light ones, for dark faces.)
   */
  paint(polys, style, paint, clip = null) {
    const A = this.arena, put = (P) => { A.open(); for (let i = 0; i < P.length; i += 2) this._pt(P[i], P[i + 1]); A.cur.closed = true; };
    const a = A.np; for (const P of polys) put(P);
    const b = A.np; if (clip) { const bx = [this.x0, this.y0, this.x1, this.y1]; for (const P of clip) put(P); [this.x0, this.y0, this.x1, this.y1] = bx; }
    const o = this._op(OP_PAINT); o.p0 = a; o.p1 = b; o.c0 = b; o.c1 = A.np; o.style = style; o.a = this.globalAlpha; o.tag = null; o.part = this.part; o.paint = paint;
    o.m2 = this.m2; o.m3 = this.m3; o.u = Math.hypot(this.m0, this.m1); o.ang = Math.atan2(this.m1, this.m0); this.sub = null;
  }
  clip() { const o = this._op(OP_CLIP); o.p0 = this.pathStart; o.p1 = this.arena.np; }
  setLineDash() {} fillRect() {}
  /** the box (device px) holding everything recorded, padded; writes {x, y, w, h} integers */
  bounds(pad = 0, out = { x: 0, y: 0, w: 0, h: 0 }) {
    if (!(this.x1 >= this.x0)) { out.x = out.y = 0; out.w = out.h = 1; return out; }
    const m = pad + this.maxLw / 2;
    out.x = Math.floor(this.x0 - m); out.y = Math.floor(this.y0 - m);
    out.w = Math.ceil(this.x1 + m) - out.x; out.h = Math.ceil(this.y1 + m) - out.y;
    return out;
  }
  /** move every recorded point by (dx, dy) device px */
  offset(dx, dy) {
    const A = this.arena;
    for (let i = 0; i < A.np; i++) { const p = A.polys[i], b = p.b; for (let j = 0, k = p.o; j < p.n; j++, k += 2) { b[k] += dx; b[k + 1] += dy; } }
    this.x0 += dx; this.x1 += dx; this.y0 += dy; this.y1 += dy;
  }
}

/* colour lightness (0…100), cached */
const LC = new Map();
function light(s) {
  if (typeof s !== "string") return 50; let v = LC.get(s); if (v !== undefined) return v;
  if (s.startsWith("hsl")) { const m = s.match(/-?[\d.]+/g); v = m && m.length > 2 ? +m[2] : 50; }
  else if (s[0] === "#") { const c = s.length === 4 ? [1, 2, 3].map((i) => parseInt(s[i] + s[i], 16)) : [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); v = (Math.max(...c) + Math.min(...c)) / 5.1; }
  else v = 50;
  if (LC.size > 600) LC.clear(); LC.set(s, v); return v;
}
/* paint keys: "part:n", the n-th shape of a part this frame (a faded second copy
   gets the same paint as the first), interned so a frame builds no strings */
const KEYS = new Map(), LINEKEYS = new Map(), IDS = new Map();
function keyStr(p, n) {
  let a = KEYS.get(p); if (!a) KEYS.set(p, a = []);
  return a[n] || (a[n] = p.replace("earF", "ear") + ":" + n);
}
const lineKey = (p) => LINEKEYS.get(p) || (LINEKEYS.set(p, "line " + p), LINEKEYS.get(p));
function idOf(s) {   // line wobble belongs to the part, whatever the order
  let v = IDS.get(s); if (v !== undefined) return v;
  let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973;
  IDS.set(s, h); return h;
}

/* ---------------------------------------------------------------------------
   PENCIL
--------------------------------------------------------------------------- */
export class Pencil {
  /**
   * o: { dpr (device px per CSS px; the paper is baked per density),
   *      opts (an options object to read, default a copy of PENCIL_DEFAULTS) }
   * Use one Pencil per box size you render at often (e.g. one for the whole
   * stage, one for cached figure frames): its buffers fit the last box.
   */
  constructor(o = {}) {
    this.opts = o.opts || { ...PENCIL_DEFAULTS };
    this.W = 0; this.H = 0; this.G = null; this.ox = 0; this.oy = 0;
    this.gcv = document.createElement("canvas"); this.gcv.width = this.gcv.height = 1; this.gx = this.gcv.getContext("2d");
    this.col = null;                                   // flat-colour layer, made when needed
    this.rects = new Int32Array(64); this.nr = 0; this.prev = new Int32Array(64); this.np = 0;
    this.ax0 = 0; this.ay0 = 0; this.ax1 = 0; this.ay1 = 0; this.acc = false;
    this.img = null; this.arena = new Arena(); this.shapes = []; this.ns = 0;
    this.FR = []; this.POLYS = []; this.CLIPS = []; this.L = new Float64Array(256); this.RUN = new Float32Array(1024);
    this.KEEP = new Uint8Array(1024); this.BB = new Float64Array(64); this.XS = new Float64Array(64); this.SP = new Int32Array(3 * 256);
    this.grp = { on: false, style: "", polys: [], shapes: [], white: false, a: 1, who: "", fade: false, id: 0 };
    this.seenP = new Map(); this.seenF = new Map();
    this.grain = { canvas: null, strength: 0, ox: 0, oy: 0 };
    this.water = false; this.bg = null; this.bgKey = { w: 0, h: 0, s: -1, ox: 0, oy: 0, tile: null }; this.colUsed = false;
    this.setDensity(o.dpr || 1);
  }
  setDensity(px) { if (px === this.dpr) return; this.dpr = px; this.paper = paperFor(px); this.W = this.H = 0; this.bg = null; }

  /**
   * Start a drawing in a w×h box (device px). paperX/Y: where the box sits on
   * the paper (pass the box's screen position to keep the grain fixed to the
   * screen; 0 makes it travel with the box).
   */
  begin(w, h, paperX = 0, paperY = 0) {
    w = Math.max(1, w | 0); h = Math.max(1, h | 0);
    const gx = this.gx;
    if (w !== this.W || h !== this.H) {
      const need = w * h;
      if (!this.G || this.G.length < need) this.G = new Float32Array(need); else this.G.fill(0, 0, need);
      if (this.gcv.width < w || this.gcv.height < h) { this.gcv.width = Math.max(this.gcv.width, up32(w)); this.gcv.height = Math.max(this.gcv.height, up32(h)); }
      else gx.clearRect(0, 0, w, h);
      this.W = w; this.H = h; this.np = 0;
    } else {
      const G = this.G, W = this.W, R = this.prev;
      for (let k = 0; k < this.np; k++) {
        const x0 = R[4 * k], y0 = R[4 * k + 1], x1 = R[4 * k + 2], y1 = R[4 * k + 3];
        for (let y = y0; y <= y1; y++) G.fill(0, y * W + x0, y * W + x1 + 1);
        gx.clearRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
      }
      this.np = 0;
    }
    this.nr = 0; this.acc = false; this.ox = paperX | 0; this.oy = paperY | 0;
    this.arena.clear(); this.ns = 0; this.colUsed = false;
    const O = this.opts;
    this.wash = O.wash === "water" ? getWash() : null;
    this.water = !!(this.wash && this.wash.ok);
    if (this.water) this.wash.begin(w, h, this.dpr, O);
    return this;
  }

  /* dirty-rectangle bookkeeping for the graphite layer */
  _grow(x0, y0, x1, y1) {
    if (!this.acc) { this.acc = true; this.ax0 = x0; this.ay0 = y0; this.ax1 = x1; this.ay1 = y1; return; }
    if (x0 < this.ax0) this.ax0 = x0; if (y0 < this.ay0) this.ay0 = y0; if (x1 > this.ax1) this.ax1 = x1; if (y1 > this.ay1) this.ay1 = y1;
  }
  _push() {
    if (!this.acc) return; this.acc = false;
    if (4 * (this.nr + 1) > this.rects.length) { const n = new Int32Array(this.rects.length * 2); n.set(this.rects); this.rects = n; }
    const R = this.rects, k = 4 * this.nr++; R[k] = this.ax0; R[k + 1] = this.ay0; R[k + 2] = this.ax1; R[k + 3] = this.ay1;
  }
  _render(k) {
    const R = this.rects, x0 = R[4 * k], y0 = R[4 * k + 1], w = R[4 * k + 2] - x0 + 1, hh = R[4 * k + 3] - y0 + 1;
    let img = this.img;
    if (!img || img.width < w || img.height < hh) {
      img = this.img = this.gx.createImageData(Math.max(w, img ? img.width : 0), Math.max(hh, img ? img.height : 0));
      const d = img.data; for (let i = 0; i < d.length; i += 4) { d[i] = 44; d[i + 1] = 46; d[i + 2] = 52; }
    }
    const d = img.data, iw = img.width, G = this.G, W = this.W;
    for (let y = 0; y < hh; y++) {
      let i = (y + y0) * W + x0, o = y * iw * 4 + 3;
      for (let x = 0; x < w; x++, i++, o += 4) { const g = G[i]; d[o] = g > 0 ? ALUT[g >= 2 ? 4095 : (g * 2048) | 0] : 0; }
    }
    this.gx.putImageData(img, x0, y0, 0, 0, w, hh);
  }

  /** draw the baked background (paper colour × grain at opts.paper) over the box at (x, y) of target */
  background(target, x = 0, y = 0) {
    const W = this.W, H = this.H, s = this.opts.paper, K = this.bgKey;
    if (!this.bg || K.w !== W || K.h !== H || K.s !== s || K.ox !== this.ox || K.oy !== this.oy || K.tile !== this.paper.tile) {
      const c = this.bg || document.createElement("canvas"); c.width = W; c.height = H;
      const g = c.getContext("2d"); g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
      if (s > 0) { g.globalAlpha = s; g.globalCompositeOperation = "multiply"; g.fillStyle = g.createPattern(this.paper.tile, "repeat"); g.translate(-this.ox, -this.oy); g.fillRect(this.ox, this.oy, W, H); }
      this.bg = c; K.w = W; K.h = H; K.s = s; K.ox = this.ox; K.oy = this.oy; K.tile = this.paper.tile;
    }
    target.save(); target.setTransform(1, 0, 0, 1, 0, 0); target.drawImage(this.bg, x, y); target.restore();
  }

  /**
   * Composite the drawing onto target with the box's top-left at (x, y)
   * device px: the wash (carrying the paper grain), any flat colour, then
   * the graphite. o: { time (seconds; drives wash flicker),
   *   grainOver (true when target holds an opaque plain-paper background:
   *   without a wash, the grain is then multiplied over the whole box) }
   */
  finish(target, x = 0, y = 0, o = {}) {
    this._push();
    for (let k = 0; k < this.nr; k++) this._render(k);
    const t = this.prev; this.prev = this.rects; this.rects = t; this.np = this.nr; this.nr = 0;
    const W = this.W, H = this.H, s = this.opts.paper;
    target.save(); target.setTransform(1, 0, 0, 1, 0, 0);
    if (this.water) {
      const g = this.grain; g.canvas = this.paper.tile; g.strength = s; g.ox = this.ox; g.oy = this.oy;
      const r = this.wash.end(o.time || 0, g);
      if (r) target.drawImage(r.canvas, 0, 0, r.sw, r.sh, x, y, W, H);
    } else if (this.colUsed) target.drawImage(this.col, 0, 0, W, H, x, y, W, H);
    if (!this.water && o.grainOver && s > 0) {
      if (this._patSrc !== this.paper.tile || this._patCtx !== target) { this._pat = target.createPattern(this.paper.tile, "repeat"); this._patSrc = this.paper.tile; this._patCtx = target; }
      target.globalAlpha = s; target.globalCompositeOperation = "multiply"; target.fillStyle = this._pat;
      target.translate(x - this.ox, y - this.oy); target.fillRect(this.ox, this.oy, W, H); target.setTransform(1, 0, 0, 1, 0, 0);
    }
    target.globalAlpha = 1; target.globalCompositeOperation = "source-over";
    target.drawImage(this.gcv, 0, 0, W, H, x, y, W, H);
    target.restore();
  }

  /**
   * Render a recording to a bitmap of its own, cropped to a box: the path for
   * cached frames. The recording's points are moved into the box.
   * o: { box ({x, y, w, h} device px in the recording's coordinates; default
   *      its bounds plus pad), pad (default 12% of the size + 8 px), canvas
   *      (reused when big enough), scale, boil, flick, time,
   *      shadow ([cx, cy, rx, ry, strength] in recording coordinates),
   *      paperX, paperY (default 0: the grain travels with the bitmap) }
   * Returns { canvas, x, y, w, h }: draw canvas (0, 0, w, h) at (x, y) device
   * px in the recording's space. Transparent where nothing was drawn.
   */
  renderDrawing(rec, o = {}, out = { canvas: null, x: 0, y: 0, w: 0, h: 0 }) {
    let b = o.box;
    if (!b) {
      const bb = rec.bounds(0, this._bb || (this._bb = { x: 0, y: 0, w: 0, h: 0 }));
      const pad = o.pad ?? Math.ceil(0.12 * Math.max(bb.w, bb.h) + 8 * this.dpr);
      bb.x -= pad; bb.y -= pad; bb.w += 2 * pad; bb.h += 2 * pad;
      if (o.shadow) {
        const [cx, cy, rx, ry] = o.shadow, x0 = Math.floor(cx - rx * 1.4), y0 = Math.floor(cy - ry * 1.8), x1 = Math.ceil(cx + rx * 1.4), y1 = Math.ceil(cy + ry * 1.8);
        const nx = Math.min(bb.x, x0), ny = Math.min(bb.y, y0); bb.w = Math.max(bb.x + bb.w, x1) - nx; bb.h = Math.max(bb.y + bb.h, y1) - ny; bb.x = nx; bb.y = ny;
      }
      b = bb;
    }
    rec.offset(-b.x, -b.y);
    this.begin(b.w, b.h, o.paperX ?? 0, o.paperY ?? 0);
    if (o.shadow) { const s = o.shadow; this.shadow(s[0] - b.x, s[1] - b.y, s[2], s[3], s[4] ?? 0.55, o.flick || 0); }
    this.replay(rec, o);
    let cv = o.canvas || out.canvas;
    if (!cv) cv = document.createElement("canvas");
    if (cv.width < b.w || cv.height < b.h) { cv.width = Math.max(cv.width, up32(b.w)); cv.height = Math.max(cv.height, up32(b.h)); }
    const c = cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, b.w, b.h);
    this.finish(c, 0, 0, o);
    out.canvas = cv; out.x = b.x; out.y = b.y; out.w = b.w; out.h = b.h;
    return out;
  }

  /* one stamp of the tip: tooth threshold set by pressure, with a floor */
  _dep(x, y, r, p, ang, step, P, off) {
    const W = this.W, H = this.H;
    const ca = Math.cos(ang), sa = Math.sin(ang), ra = r * P.al, R = Math.max(ra, r) + 1;
    const x0 = Math.max(0, Math.floor(x - R)), x1 = Math.min(W - 1, Math.ceil(x + R)), y0 = Math.max(0, Math.floor(y - R)), y1 = Math.min(H - 1, Math.ceil(y + R));
    if (x1 < x0 || y1 < y0) return; this._grow(x0, y0, x1, y1);
    const G = this.G, h = this.paper.h, ox = this.ox, oy = this.oy;
    const thr = 1 - P.base - P.reach * p, sm = P.sm, sA = P.sa, sf = P.sf / this.dpr, cap = P.cap, ed = P.ed * 0.5, fl = P.fl0 + P.fl1 * p, flow = P.flow * (1 - P.pf + P.pf * p) * step / (2 * ra);
    const burn = P.burn, lo = thr - sm, sm2 = 2 * sm, sq = ed === 1.5;
    for (let py = y0; py <= y1; py++) {
      const hr = ((py + oy) & TM) * T;
      for (let px = x0; px <= x1; px++) {
        const dx = px + 0.5 - x, dy = py + 0.5 - y, u = (dx * ca + dy * sa) / ra, v = -dx * sa + dy * ca, vn = v / r, e = u * u + vn * vn; if (e >= 1) continue;
        const i = py * W + px, cur = G[i]; if (cur >= cap) continue;
        const sv = v * sf + off, S = 0.65 * sn(sv) + 0.35 * sn(sv * 2.7 + 50);
        let k = (h[hr + ((px + ox) & TM)] + cur * burn + (S - 0.5) * sA - lo) / sm2; k = k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k); k = fl + (1 - fl) * k;
        G[i] = cur + (1 - (sq ? e * Math.sqrt(e) : Math.pow(e, ed))) * k * flow * (1 - cur / cap);
      }
    }
  }
  /* a hand-drawn line along a polyline (flat xy b[o…]): wobble, pressure drift, heavier on the shadow side */
  _stroke(b, o, n, closed, r, pres, P, seed, orient, taper) {
    if (n < 2) return;
    if (this.L.length < n) this.L = new Float64Array(Math.max(n, this.L.length * 2));
    const L = this.L; L[0] = 0;
    for (let i = 1; i < n; i++) L[i] = L[i - 1] + Math.hypot(b[o + 2 * i] - b[o + 2 * i - 2], b[o + 2 * i + 1] - b[o + 2 * i - 1]);
    const tot = L[n - 1] + (closed ? Math.hypot(b[o] - b[o + 2 * n - 2], b[o + 1] - b[o + 2 * n - 1]) : 0); if (tot < 0.5) return;
    const dpr = this.dpr, step = Math.max(0.5, r * P.sp), A = this.opts.wobble * dpr * 0.7, off = seed * 17.3;
    let j = 0;
    for (let s = 0; s <= tot; s += step) {
      while (j < n - 1 && L[j + 1] < s) j++;
      const ia = o + 2 * j, ib = j < n - 1 ? ia + 2 : o;
      const axp = b[ia], ayp = b[ia + 1], bxp = b[ib], byp = b[ib + 1];
      const sl = (j < n - 1 ? L[j + 1] : tot) - L[j] || 1, u = Math.min(1, (s - L[j]) / sl);
      const tx = (bxp - axp) / sl, ty = (byp - ayp) / sl, nx = -ty, ny = tx;
      const w = A * ((sn(s / (16 * dpr) + off) - 0.5) * 2 + (sn(s / (5 * dpr) + off * 1.7) - 0.5) * 0.5);
      let p = pres * (0.82 + 0.36 * sn(s / (45 * dpr) + off + 91)), rr = r;
      if (orient) { const d = Math.max(0, orient * (nx * 0.55 + ny * 0.83)); p *= 0.8 + 0.45 * d; rr *= 0.8 + 0.5 * d; }
      if (taper) { const e = Math.min(s, tot - s) / (4 * r); if (e < 1) { p *= 0.35 + 0.65 * e; rr *= 0.6 + 0.4 * e; } }
      this._dep(axp + (bxp - axp) * u + nx * w, ayp + (byp - ayp) * u + ny * w, Math.max(0.7, rr), Math.min(1, p), Math.atan2(ty, tx), step, P, off);
    }
  }
  /* scanline spans of a polygon, clipped to the box: SP = [y, xa, xb]…; returns the count */
  _spans(poly) {
    const b = poly.b, o = poly.o, n = poly.n, W = this.W, H = this.H;
    let y0 = Infinity, y1 = -Infinity, x0 = Infinity, x1 = -Infinity;
    for (let i = 0; i < n; i++) { const x = b[o + 2 * i], y = b[o + 2 * i + 1]; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
    y0 = Math.max(0, Math.ceil(y0 - 0.5)); y1 = Math.min(H - 1, Math.floor(y1 - 0.5)); if (y1 < y0) return 0;
    this._grow(Math.max(0, Math.floor(x0)), y0, Math.min(W - 1, Math.ceil(x1)), y1);
    if (this.XS.length < n) this.XS = new Float64Array(n * 2);
    const XS = this.XS; let ns = 0;
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5; let m = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = b[o + 2 * i], ay = b[o + 2 * i + 1], bx = b[o + 2 * j], by = b[o + 2 * j + 1];
        if ((ay > yc) !== (by > yc)) {
          const v = ax + (yc - ay) / (by - ay) * (bx - ax);
          let k = m++; while (k > 0 && XS[k - 1] > v) { XS[k] = XS[k - 1]; k--; } XS[k] = v;   // insertion sort
        }
      }
      for (let k = 0; k + 1 < m; k += 2) {
        const xa = Math.max(0, Math.ceil(XS[k] - 0.5)), xb = Math.min(W - 1, Math.floor(XS[k + 1] - 0.5)); if (xb < xa) continue;
        if (3 * (ns + 1) > this.SP.length) { const nsp = new Int32Array(this.SP.length * 2); nsp.set(this.SP); this.SP = nsp; }
        this.SP[3 * ns] = y; this.SP[3 * ns + 1] = xa; this.SP[3 * ns + 2] = xb; ns++;
      }
    }
    return ns;
  }
  _clear(poly, a = 1) {
    const k = a > 0.99 ? 0 : 1 - a, ns = this._spans(poly), SP = this.SP, G = this.G, W = this.W;
    for (let s = 0; s < ns; s++) { const r = SP[3 * s] * W; for (let x = SP[3 * s + 1], e = SP[3 * s + 2]; x <= e; x++) G[r + x] *= k; }
  }
  /* graphite laid over an area: dark marks, shading tones, the floor shadow (fall: an ellipse fade) */
  _fill(poly, p, P, ang, clip, fcx = 0, fcy = 0, frx = 0, fry = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), thr = 1 - P.base - P.reach * p, sm = P.sm, sf = P.sf / this.dpr, cap = P.cap, fl = P.fl0 + P.fl1 * p;
    const flow = P.flow * (1 - P.pf + P.pf * p) * 0.9 * (P.tone ? p : 1);   // a tone lays down graphite in proportion to pressure
    const ns = this._spans(poly), SP = this.SP, G = this.G, W = this.W, h = this.paper.h, ox = this.ox, oy = this.oy, burn = P.burn, sA = P.sa;
    let cx0 = 0, cy0 = 0, cx1 = 0, cy1 = 0;
    if (clip) { cx0 = Infinity; cy0 = Infinity; cx1 = -Infinity; cy1 = -Infinity; for (let i = 0; i < clip.n; i++) { const x = clip.b[clip.o + 2 * i], y = clip.b[clip.o + 2 * i + 1]; if (x < cx0) cx0 = x; if (x > cx1) cx1 = x; if (y < cy0) cy0 = y; if (y > cy1) cy1 = y; } }
    for (let s = 0; s < ns; s++) {
      const y = SP[3 * s], row = y * W, hr = ((y + oy) & TM) * T;
      for (let x = SP[3 * s + 1], e = SP[3 * s + 2]; x <= e; x++) {
        if (clip) { const qx = x + 0.5, qy = y + 0.5; if (qx < cx0 || qx > cx1 || qy < cy0 || qy > cy1 || !pip(clip, qx, qy)) continue; }
        let m = 1; if (frx) { const dx = (x - fcx) / frx, dy = (y - fcy) / fry, q = dx * dx + dy * dy; if (q >= 1) continue; m = 1 - q * q; }
        const i = row + x, cur = G[i]; if (cur >= cap) continue;
        const v = (-(x + ox) * sa + (y + oy) * ca) * sf, S = 0.65 * sn(v) + 0.35 * sn(v * 2.7 + 50);
        let k = (h[hr + ((x + ox) & TM)] + cur * burn + (S - 0.5) * sA - (thr - sm)) / (2 * sm); k = k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k); k = fl + (1 - fl) * k;
        G[i] = cur + m * k * flow * (1 - cur / cap);
      }
    }
  }
  _resample(poly, sp) {
    const b = poly.b, o = poly.o, n = poly.n, A = this.arena, out = A.open();
    for (let i = 0; i < n; i++) {
      const ax = b[o + 2 * i], ay = b[o + 2 * i + 1], j = (i + 1) % n, bx = b[o + 2 * j], by = b[o + 2 * j + 1];
      const d = Math.hypot(bx - ax, by - ay), k = Math.max(1, Math.ceil(d / sp));
      for (let s = 0; s < k; s++) A.add(ax + (bx - ax) * s / k, ay + (by - ay) * s / k);
    }
    return out;
  }
  _capsule(ax, ay, bx, by, r) {
    const ang = Math.atan2(by - ay, bx - ax), A = this.arena, p = A.open();
    for (let i = 0; i <= 12; i++) { const t = ang - Math.PI / 2 + Math.PI * i / 12; A.add(bx + Math.cos(t) * r, by + Math.sin(t) * r); }
    for (let i = 0; i <= 12; i++) { const t = ang + Math.PI / 2 + Math.PI * i / 12; A.add(ax + Math.cos(t) * r, ay + Math.sin(t) * r); }
    return p;
  }
  _ellipse(cx, cy, rx, ry) { const A = this.arena, p = A.open(); for (let i = 0; i < 40; i++) { const a = TAU * i / 40; A.add(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); } return p; }
  _shape(poly, ox, oy, ax, ay, R, key) {
    let s = this.shapes[this.ns]; if (!s) s = this.shapes[this.ns] = { poly: null, ox: 0, oy: 0, ax: 1, ay: 0, R: 1, key: "" };
    this.ns++; s.poly = poly; s.ox = ox; s.oy = oy; s.ax = ax; s.ay = ay; s.R = R; s.key = key; return s;
  }
  /* trace the union of a group of same-colour shapes */
  _outline(polys, count, r, pres, P, seed) {
    if (this.BB.length < 4 * count) this.BB = new Float64Array(8 * count);
    const BB = this.BB;
    for (let k = 0; k < count; k++) {
      const q = polys[k]; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i < q.n; i++) { const x = q.b[q.o + 2 * i], y = q.b[q.o + 2 * i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      BB[4 * k] = x0; BB[4 * k + 1] = y0; BB[4 * k + 2] = x1; BB[4 * k + 3] = y1;
    }
    for (let k = 0; k < count; k++) {
      const poly = polys[k], pts = this._resample(poly, 1.5 * this.dpr), n = pts.n; if (n < 3) continue;
      const b = pts.b, o = pts.o;
      if (this.KEEP.length < n) this.KEEP = new Uint8Array(n * 2);
      const keep = this.KEEP; let all = true;
      for (let i = 0; i < n; i++) {
        const x = b[o + 2 * i], y = b[o + 2 * i + 1]; let kp = 1;
        for (let j = 0; j < count; j++) {
          if (j === k || x < BB[4 * j] || x > BB[4 * j + 2] || y < BB[4 * j + 1] || y > BB[4 * j + 3]) continue;
          if (pip(polys[j], x, y)) { kp = 0; break; }
        }
        keep[i] = kp; if (!kp) all = false;
      }
      let cx = 0, cy = 0; for (let i = 0; i < poly.n; i++) { cx += poly.b[poly.o + 2 * i]; cy += poly.b[poly.o + 2 * i + 1]; } cx /= poly.n; cy /= poly.n;
      const t0x = b[o + 2] - b[o], t0y = b[o + 3] - b[o + 1], orient = Math.sign(-t0y * (b[o] - cx) + t0x * (b[o + 1] - cy)) || 1;
      const sd = seed + k * 3.1;
      if (all) { this._stroke(b, o, n, true, r, pres, P, sd, orient, false); continue; }
      let st = 0; while (keep[st]) st++;
      if (this.RUN.length < 2 * n) this.RUN = new Float32Array(4 * n);
      const RUN = this.RUN; let rn = 0;
      for (let q = 1; q <= n; q++) {
        const i = (st + q) % n;
        if (keep[i]) { RUN[2 * rn] = b[o + 2 * i]; RUN[2 * rn + 1] = b[o + 2 * i + 1]; rn++; }
        else { if (rn > 2) this._stroke(RUN, 0, rn, false, r, pres, P, sd + q, orient, true); rn = 0; }
      }
      if (rn > 2) this._stroke(RUN, 0, rn, false, r, pres, P, sd + n, orient, true);
    }
  }
  _keyOf(p, fade) {
    const m = fade ? this.seenF : this.seenP, n = (m.get(p) || 0) + 1; m.set(p, n);
    return keyStr(p, n);
  }
  /* where a filled shape sits: its centre, its rotation, and a size that ignores foreshortening */
  _frameOf(poly, m2, m3, key) {
    const b = poly.b, o = poly.o, n = poly.n;
    let x = 0, y = 0; for (let i = 0; i < n; i++) { x += b[o + 2 * i]; y += b[o + 2 * i + 1]; } x /= n; y /= n;
    const l = Math.hypot(m2, m3) || 1, ayx = m2 / l, ayy = m3 / l; let r = 1;
    for (let i = 0; i < n; i++) r = Math.max(r, Math.abs((b[o + 2 * i] - x) * ayx + (b[o + 2 * i + 1] - y) * ayy));
    return this._shape(poly, x, y, ayy, -ayx, r, key);
  }
  _washGroup(shapes, count, style, kind, load, through, flick, fx) { this.wash.wash(shapes, count, style, kind, load, through, flick, fx); }

  /* one Recorder.paint(): wash (or flat colour), then its outline */
  _painted(op, RP, real, lineR, boilSeed, flick, Pl) {
    const p = op.paint, polys = [], clips = [], O = this.opts;
    for (let i = op.p0; i < op.p1; i++) if (RP[i].n > 2) polys.push(RP[i]);
    for (let i = op.c0; i < op.c1; i++) clips.push(RP[i]);
    if (!polys.length) return;
    const marking = clips.length > 0 || p.only;
    if (!marking && !(p.soft > 0.15)) for (const q of polys) this._clear(q);
    const key = this._keyOf(op.part, false), id = idOf(key);
    if (this.water) {
      const sh = polys.map((q, i) => this._frameOf(q, op.m2, op.m3, key + "/" + i));
      const fx = { ...p, tex: p.tex || 0, soft: p.soft || 0, scale: (p.scale || 1) * op.u, ang: (p.ang || 0) + op.ang, seed: (id * 0.37) % 1,
        clip: clips.length ? clips.map((q) => this._frameOf(q, op.m2, op.m3, key + "c")) : null };
      this._washGroup(sh, sh.length, op.style, 0, op.a * (p.load ?? 1), p.through ?? (p.only ? 0.3 : undefined), flick, fx);
    } else if (O.wash === "paper") {                     // graphite only: a marking is a tone, by how dark its colour is
      const t = (100 - light(op.style)) / 100; if (!p.only && t > 0.25) for (const q of polys) this._fill(q, Math.min(0.6, t * 0.6) * O.pres, soft(O.grade), 0.7, clips[0] || null);
    } else if (real && !p.only) {
      const add = (L) => { real.beginPath(); for (const q of L) { for (let i = 0; i < q.n; i++) i ? real.lineTo(q.b[q.o + 2 * i], q.b[q.o + 2 * i + 1]) : real.moveTo(q.b[q.o], q.b[q.o + 1]); real.closePath(); } };
      real.save(); if (clips.length) { add(clips); real.clip(); }
      real.globalAlpha = op.a * Math.min(1, p.load ?? 1); real.fillStyle = op.style; add(polys); real.fill(); real.restore();
    }
    const ln = p.line ?? (marking ? 0 : 1);
    if (O.lines && ln > 0) this._outline(polys, polys.length, lineR * (0.55 + 0.45 * ln), Math.min(1, O.pres * (p.press ?? Math.min(1, ln))), Pl, id + boilSeed);
  }

  /**
   * Replay a recording in paint order.
   * o: { scale (figure px per world unit: sets the line weight), boil (small
   *      integer from boilState()), flick (wash flicker 0…1), colour (a 2D
   *      context for flat-colour fills, in the box's device px; default an
   *      internal layer composited by finish) }
   */
  replay(rec, o = {}) {
    const water = this.water, O = this.opts, dpr = this.dpr, A = rec.arena, ops = rec.ops, RP = A.polys;
    const Pl = GP(O.grade), Pm = GP(6), Pt = soft(O.grade);
    const lineR = O.weight * dpr * clamp((o.scale ?? 2.4) / 2.4, 0.6, 1.7), boilSeed = (o.boil | 0) * 13, flick = o.flick || 0;
    this.seenP.clear(); this.seenF.clear();
    let real = null;
    if (!water) {
      real = o.colour || null;
      if (!real) {
        if (!this.col) { this.col = document.createElement("canvas"); this.cx = this.col.getContext("2d"); }
        if (this.col.width < this.W || this.col.height < this.H) { this.col.width = Math.max(this.col.width, up32(this.W)); this.col.height = Math.max(this.col.height, up32(this.H)); }
        real = this.cx; if (!this.colUsed) { real.setTransform(1, 0, 0, 1, 0, 0); real.clearRect(0, 0, this.W, this.H); this.colUsed = true; }
      }
      real.save(); real.setTransform(1, 0, 0, 1, 0, 0);
    }
    const each = (q) => { const b = q.b; for (let i = 0; i < q.n; i++) i ? real.lineTo(b[q.o + 2 * i], b[q.o + 2 * i + 1]) : real.moveTo(b[q.o], b[q.o + 1]); real.closePath(); };
    const path = (p0, p1, polys, count) => {
      real.beginPath();
      if (polys) for (let i = 0; i < count; i++) each(polys[i]); else for (let i = p0; i < p1; i++) each(RP[i]);
    };
    const CL = this.CLIPS; CL.length = 0; let clip = null;
    const G = this.grp; G.on = false;
    const POLYS = this.POLYS, FR = this.FR;
    let nf = -1;                                         // framed shapes of this op, computed on demand
    const flush = () => {
      if (!G.on) return; G.on = false;
      for (let i = 0; i < G.polys.length; i++) this._clear(G.polys[i], G.fade ? G.a : 1);
      if (water) this._washGroup(G.shapes, G.shapes.length, G.style, G.white ? 1 : 0, G.a, G.fade ? 1 - (1 - O.through) * G.a : undefined, flick);
      if (water && G.white && O.bleed > 0 && G.shapes[0].R > 4 * (o.scale ?? 2.4) * dpr) this._washGroup(G.shapes, G.shapes.length, G.style, 0, G.a * 0.8, 1, flick);   // white fur is painted too: its shadows, not its colour (eyes and small marks stay clean)
      if (O.wash === "paper" && light(G.style) < 43) for (const q of G.polys) this._fill(q, 0.5 * O.pres * G.a, Pt, 0.7, null);   // graphite only: a dark coat is shaded
      if (O.lines) this._outline(G.polys, G.polys.length, lineR, Math.min(1, G.a * O.pres), Pl, G.id + boilSeed);
    };
    for (let idx = 0; idx < rec.nops; idx++) {
      const op = ops[idx];
      if (op.k === OP_SAVE) { if (real) real.save(); CL.push(clip); continue; }
      if (op.k === OP_RESTORE) { if (real) real.restore(); clip = CL.length ? CL.pop() : null; continue; }
      if (op.k === OP_CLIP) { if (real) { path(op.p0, op.p1); real.clip(); } clip = op.p1 > op.p0 ? RP[op.p0] : null; continue; }
      if (op.a <= 0.01) continue;
      if (op.k === OP_PAINT) { flush(); this._painted(op, RP, real, lineR, boilSeed, flick, Pl); continue; }
      const lt = light(op.style), dark = lt < 33 && op.a >= 0.3 && op.tag !== "tone";   // faint dark fills are shading, not marks
      if (op.pale && dark && O.wash !== "paper") {       // a light mark on a dark face: lift the paint out (graphite only: the face is bare paper, so it stays dark)
        flush(); const L = [];
        for (let i = op.p0; i < op.p1; i++) { const s = RP[i]; if (op.k === OP_FILL) { if (s.n > 2) L.push(s); } else for (let j = 1; j < s.n; j++) L.push(this._capsule(s.b[s.o + 2 * j - 2], s.b[s.o + 2 * j - 1], s.b[s.o + 2 * j], s.b[s.o + 2 * j + 1], op.lw * 0.5)); }
        if (water) this._washGroup(L.map((q) => this._frameOf(q, 0, 1, "pale")), L.length, op.pale, 0, 1, 0, 0);
        else { real.fillStyle = op.pale; path(0, 0, L, L.length); real.fill(); }
        continue;
      }
      if (op.k === OP_STROKE && dark) {
        flush();
        for (let i = op.p0; i < op.p1; i++) { const s = RP[i]; this._stroke(s.b, s.o, s.n, s.closed, Math.max(0.8 * dpr, op.lw * 0.42), Math.min(1, op.a * 0.95), Pm, idx + boilSeed, 0, true); }
        continue;
      }
      // the op's polygons: fills as they are, strokes as one capsule per segment
      POLYS.length = 0;
      const fill = op.k === OP_FILL, r = op.lw / 2;
      for (let i = op.p0; i < op.p1; i++) {
        const s = RP[i], b = s.b;
        if (fill) { if (s.n > 2) POLYS.push(s); continue; }
        if (s.n === 1) POLYS.push(this._capsule(b[s.o], b[s.o + 1], b[s.o], b[s.o + 1], r));
        else for (let j = 1; j < s.n; j++) POLYS.push(this._capsule(b[s.o + 2 * j - 2], b[s.o + 2 * j - 1], b[s.o + 2 * j], b[s.o + 2 * j + 1], r));
      }
      const np = POLYS.length; if (!np) continue;
      nf = -1;
      const framed = () => {                             // paint frames, one per polygon, each with its own key
        FR.length = 0; const fade = op.tag === "fade";
        if (fill) for (let i = 0; i < np; i++) FR.push(this._frameOf(POLYS[i], op.m2, op.m3, this._keyOf(op.part, fade)));
        else {
          let k = 0;
          for (let i = op.p0; i < op.p1; i++) {
            const s = RP[i], b = s.b, segs = s.n === 1 ? 1 : s.n - 1;
            for (let j = 0; j < segs; j++, k++) {
              const ia = s.o + 2 * j, ib = s.n === 1 ? ia : ia + 2, ax = b[ia], ay = b[ia + 1], dx = b[ib] - ax, dy = b[ib + 1] - ay, l = Math.hypot(dx, dy);
              FR.push(this._shape(POLYS[k], ax, ay, l > 1e-3 ? dx / l : 1, l > 1e-3 ? dy / l : 0, op.lw * 1.1, this._keyOf(op.part, fade)));
            }
          }
        }
        return (nf = FR.length);
      };
      if (fill && dark) { flush(); for (let i = 0; i < np; i++) this._fill(POLYS[i], Math.min(1, 0.95 * op.a), Pm, 0.7, clip); continue; }
      const fade = op.tag === "fade", tone = !fade && (op.tag === "tone" || op.a < 0.3 || (clip && op.a < 0.9));
      if (water) {                                       // washes make their own light and shade; only blush and the crown patch are dropped in
        if (tone) { if (op.tag === "tone") { flush(); this._washGroup(FR, framed(), op.style, 2, op.a * 1.5, op.part.startsWith("blush") ? 0.25 : 1, flick); } continue; }
        if (clip || op.style === "#6A655F") { flush(); for (let i = 0; i < np; i++) this._clear(POLYS[i]); this._washGroup(FR, framed(), op.style, 1, op.a, undefined, 0); continue; }   // a pupil highlight
      } else if (O.wash !== "paper" || !tone) {
        real.globalAlpha = op.a; real.fillStyle = O.wash === "paper" ? PAPER : op.style; path(0, 0, POLYS, np); real.fill(); real.globalAlpha = 1;
      }
      if (tone) { if (O.wash === "paper" && lt < 82) { flush(); for (let i = 0; i < np; i++) this._fill(POLYS[i], Math.min(1, op.a * 0.5 * O.pres), Pt, -0.8, clip); } continue; }
      if (clip) { flush(); for (let i = 0; i < np; i++) this._clear(POLYS[i]); continue; }   // a light dot inside a clip: the pupil highlight
      if (water) framed();
      const pt = op.part, who = pt === "head" || pt === "ear1" || pt === "ear-1" ? "head" : pt;   // only one part's own shapes, or the head and the ears behind it, share an outline
      if (G.on && G.style === op.style && G.who === who && G.fade === fade) {
        for (let i = 0; i < np; i++) G.polys.push(POLYS[i]);
        if (water) for (let i = 0; i < nf; i++) G.shapes.push(FR[i]);
      } else {
        flush();
        G.on = true; G.style = op.style; G.polys.length = 0; G.shapes.length = 0; G.white = lt > 90; G.a = op.a; G.who = who; G.fade = fade;
        for (let i = 0; i < np; i++) G.polys.push(POLYS[i]);
        if (water) for (let i = 0; i < nf; i++) G.shapes.push(FR[i]);
        G.id = idOf(this._keyOf(lineKey(pt), fade));
      }
    }
    flush();
    if (real) real.restore();
    this._push();
  }

  /** the soft floor shadow under a figure (device px in the box) */
  shadow(cx, cy, rx, ry, p, flick = 0) {
    const poly = this._ellipse(cx, cy, rx, ry);
    if (this.water) { const s = this._shape(poly, cx, cy, 1, 0, Math.max(ry * 1.3, rx * 0.35), "shadow"); this.FR.length = 0; this.FR.push(s); this._washGroup(this.FR, 1, "#A9A6B8", 0, p * 1.1, 1, flick); return; }
    this._fill(poly, p, soft(this.opts.grade), -0.5, null, cx, cy, rx, ry); this._push();
  }
  /** a light tone over a polygon (flat xy, n points, device px in the box), e.g. a footprint */
  tone(xy, n, p, key, flick = 0) {
    const A = this.arena, poly = A.open(); for (let i = 0; i < n; i++) A.add(xy[2 * i], xy[2 * i + 1]);
    if (this.water) {
      let x = 0, y = 0; for (let i = 0; i < n; i++) { x += xy[2 * i] / n; y += xy[2 * i + 1] / n; }
      const a = Math.atan2(xy[3] - xy[1], xy[2] - xy[0]);
      const s = this._shape(poly, x, y, Math.cos(a), Math.sin(a), Math.hypot(xy[2] - xy[0], xy[3] - xy[1]) * 0.5 + 4, key);
      this.FR.length = 0; this.FR.push(s); this._washGroup(this.FR, 1, "#A9A6B8", 0, p * 1.3, 1, flick); return;
    }
    this._fill(poly, p, soft(this.opts.grade), 0.6, null); this._push();
  }
}

function pip(poly, x, y) {
  const b = poly.b, o = poly.o, n = poly.n; let c = false;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const ax = b[o + 2 * i], ay = b[o + 2 * i + 1], bx = b[o + 2 * j], by = b[o + 2 * j + 1];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c;
  }
  return c;
}

/* ---------------------------------------------------------------------------
   FRAME CACHE: a small LRU of rendered bitmaps, keyed by whatever decides the
   drawing (character, pose frame, expression, boil state, flicker beat…).
   Evicted canvases are reused for new frames.
--------------------------------------------------------------------------- */
export class FrameCache {
  constructor(max = 48) { this.max = max; this.map = new Map(); this.spare = []; this.hits = 0; this.misses = 0; }
  /** the cached frame for key, or undefined */
  get(key) {
    const f = this.map.get(key);
    if (f) { this.map.delete(key); this.map.set(key, f); this.hits++; } else this.misses++;
    return f;
  }
  /** render a frame into a recycled canvas with pen.renderDrawing(rec, o) and keep it */
  render(key, pen, rec, o = {}) {
    let f = this.map.get(key);
    if (f) this.map.delete(key);
    else {
      if (this.map.size >= this.max) { const old = this.map.keys().next().value; this.spare.push(this.map.get(old)); this.map.delete(old); }
      f = this.spare.pop() || { canvas: null, x: 0, y: 0, w: 0, h: 0 };
    }
    o.canvas = f.canvas;
    pen.renderDrawing(rec, o, f);
    o.canvas = null;
    this.map.set(key, f);
    return f;
  }
  clear() { for (const f of this.map.values()) this.spare.push(f); this.map.clear(); }
}
/** draw a cached frame with its box origin offset by (x, y) device px */
export function drawFrame(ctx, f, x = 0, y = 0) { ctx.drawImage(f.canvas, 0, 0, f.w, f.h, f.x + x, f.y + y, f.w, f.h); }
