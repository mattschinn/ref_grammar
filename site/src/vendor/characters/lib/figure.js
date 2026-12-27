/* lib/figure.js — the chubby figure: capsule limbs, a shirt torso and a
   lib/head.js head, stacked in a depth order decided where parts cross.

   Taken from renderers/gait-lab.html (2026-12-23). Draws onto anything that
   behaves like a Canvas 2D context: a real canvas, the pencil recorder
   (lib/pencil.js) or svg-ctx.js. It sets the hints the recorder reads:
     c.part  which body part a fill or stroke belongs to ("legR", "torso",
             "head", "ear1", …), so paint and line wobble stay pinned to it;
     c.tag   "fade" on a cross-faded second copy of a part (see the stacking
             notes below), "tone" on shading.
   On a real canvas these are harmless extra properties.

   Input is a projected pose: { joint: {x, y, d} } in CSS px (d = depth toward
   the viewer, in world units), from projectPose(); and a view {phi, eps, S, …}
   (camera orbit and elevation in radians, S = px per world unit).

   A frame allocates almost nothing: parts come from a pool, colours are
   memoised per head / hue / saturation.                                   */

import { drawAnyHead } from "./head-kinds.js";
import { JOINTS } from "./gait.js";
import { mark, oval } from "./parts.js";

const D2R = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function angDiff(a, b) { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d <= -Math.PI) d += TAU; return d; }

export const SHIRT_HUE_SHIFT = 233;
export const BARE_HEAD_INK = "#3B3835";

/* ---------------------------------------------------------------------------
   CAMERA: orthographic, orbit yaw phi, elevation eps. The view is a plain
   object the caller owns and mutates:
     { phi, eps, S (px per world unit), cx, gy (screen point of the world
       origin's x = view.x on the ground), x (world x the camera follows) }
--------------------------------------------------------------------------- */
export function makeView(o = {}) {
  return Object.assign({ phi: 0, eps: 0, S: 1, cx: 0, gy: 0, x: 0, _phi: NaN, _eps: NaN, _cp: 1, _sp: 0, _ce: 1, _se: 0 }, o);
}
/** project a world point {x,y,z} to {x, y, d}: screen px and depth */
export function project(p, v, out = { x: 0, y: 0, d: 0 }) {
  if (v.phi !== v._phi) { v._phi = v.phi; v._cp = Math.cos(v.phi); v._sp = Math.sin(v.phi); }
  if (v.eps !== v._eps) { v._eps = v.eps; v._ce = Math.cos(v.eps); v._se = Math.sin(v.eps); }
  const x = p.x - v.x, y = p.y, z = p.z;
  const x1 = x * v._cp - z * v._sp, z1 = x * v._sp + z * v._cp;
  const yup = y * v._ce - z1 * v._se;
  out.x = v.cx + x1 * v.S; out.y = v.gy - yup * v.S; out.d = z1 * v._ce + y * v._se;
  return out;
}
/* keys: the joints to keep (default lib/gait.js's JOINTS; lib/pose.js's POSE_JOINTS adds the fingertips) */
export function newProjection(keys = JOINTS) { const o = {}; for (const k of keys) o[k] = { x: 0, y: 0, d: 0 }; return o; }
/** project every joint of a pose (from lib/gait.js or lib/pose.js) into out (from newProjection(keys)) */
export function projectPose(J, v, out = newProjection(), keys = JOINTS) { for (const k of keys) project(J[k], v, out[k]); return out; }

/** Where the head looks: partly toward the viewer, limited by the neck.
    look (0…1) and headNod (deg) are gait params; gc is the pose's thorax
    counter-rotation. Writes { psi (head turn, rad), gaze (−1…1), faceDrop }. */
export function headTurn(v, gc, look, headNod, out = { psi: 0, gaze: 0, faceDrop: 0 }) {
  const toViewer = angDiff(Math.PI / 2 - v.phi, 0);
  const giveUp = 1 - sstep(110 * D2R, Math.PI, Math.abs(toViewer));   // straight behind, face forward rather than whip from shoulder to shoulder
  const yaw = clamp(toViewer, -70 * D2R, 70 * D2R) * giveUp * look + gc * 0.3;
  const fx = Math.cos(yaw), fz = Math.sin(yaw), c = Math.cos(v.phi), s = Math.sin(v.phi);
  out.psi = Math.atan2(fx * c - fz * s, fx * s + fz * c);
  out.gaze = -Math.sin(out.psi) * look;                                  // pupils take up what the neck didn't
  out.faceDrop = Math.sin(v.eps) * 0.45 + Math.sin(headNod * D2R) * 0.55;
  return out;
}

/* ---------------------------------------------------------------------------
   COLOURS. Body colours follow the head's hue, lightness and saturation; the
   shirt is the hue turned by SHIRT_HUE_SHIFT. sat multiplies saturation.
   A far limb is a little darker: skinAt(n) / footAt(n), n = 0 far … 1 near,
   in 33 steps so the strings (and the paint caches keyed on them) repeat.
--------------------------------------------------------------------------- */
const CMEMO = new WeakMap();
export function bodyColours(hd, hue = hd.hue, sat = 1) {
  if (hd.body) return bodyColours(hd.body, hd.body.hue + hue - hd.hue, sat);     // a body that isn't the head's colour (a suit, a potted plant)
  let byHue = CMEMO.get(hd); if (!byHue) CMEMO.set(hd, byHue = new Map());
  let bySat = byHue.get(hue); if (!bySat) byHue.set(hue, bySat = new Map());
  let C = bySat.get(sat); if (C) return C;
  const h = hue, s = clamp(hd.sat * sat, 0, 100), l = hd.light;
  const sk = (k = 1, sm = 1) => `hsl(${h} ${Math.min(100, s * sm)}% ${clamp(l * k, l >= 34 ? 34 : 4, 96)}%)`;     // see colours() in head.js
  const skins = [], feet = [];
  for (let i = 0; i <= 32; i++) { skins.push(sk(lerp(0.86, 1, i / 32))); feet.push(sk(lerp(0.70, 0.80, i / 32))); }
  C = {
    skin: sk(1), shirt: hd.shirt ?? `hsl(${(h + SHIRT_HUE_SHIFT) % 360} ${clamp(70 * sat, 0, 100)}% 64%)`,
    skinAt: (n) => skins[Math.round(clamp(n, 0, 1) * 32)], footAt: (n) => feet[Math.round(clamp(n, 0, 1) * 32)],
  };
  bySat.set(sat, C);
  return C;
}

/* ---------------------------------------------------------------------------
   STACKING ORDER. Which of two parts is in front is decided where they
   actually cross on screen: over the overlap, compare the depth of their
   front surfaces and take the winner by (depth-weighted) area. Averages over
   whole limbs, or depth against the pelvis, go wrong once the camera is
   raised or a limb points at the viewer. A part is a run of capsules
   {a, b, r} in screen px with depth d in px, or an ellipse (the head).
   Joined parts (a hand on its arm) have no true winner; between clear front
   and clear back the part is drawn behind and a faded copy over the top.
--------------------------------------------------------------------------- */
const FADE = 0.25;                     // how even a contest must be before it is cross-faded
const LIMB = 0, TORSO = 1, HEAD = 2, MAXN = 32;
const NCAP = 14;                        // most capsules in one part (a curled tail)
const newCap = () => ({ ax: 0, ay: 0, ad: 0, bx: 0, by: 0, bd: 0, r: 0, kz: 1 });
const POOL = [];
let NP = 0;
function prim(kind, part) {
  let p = POOL[NP];
  if (!p) p = POOL[NP] = { kind: 0, part: "", limb: false, link: null, linkK: 0, caps: Array.from({ length: NCAP }, newCap), nc: 0,
    segA: Array(NCAP).fill(""), segB: Array(NCAP).fill(""), segW: Array(NCAP).fill(0), ns: 0, col: "", d: 0, box: [0, 0, 0, 0], over: [], nOver: 0, alpha: -1,
    ex: 0, ey: 0, erx: 0, ery: 0, erz: 0, tax: 0, tay: 0, tbx: 0, tby: 0, half: 0, len: 0 };
  NP++;
  p.kind = kind; p.part = part; p.limb = kind === LIMB; p.link = null; p.linkK = 0; p.nc = 0; p.ns = 0; p.nOver = 0; p.alpha = -1;
  return p;
}
function copyPrim(L) {
  const p = prim(L.kind, L.part);
  p.link = L.link; p.linkK = L.linkK; p.nc = L.nc; p.ns = L.ns; p.col = L.col; p.d = L.d;
  for (let i = 0; i < L.nc; i++) { Object.assign(p.caps[i], L.caps[i]); p.segA[i] = L.segA[i]; p.segB[i] = L.segB[i]; p.segW[i] = L.segW[i]; }
  for (let i = 0; i < 4; i++) p.box[i] = L.box[i];
  p.ex = L.ex; p.ey = L.ey; p.erx = L.erx; p.ery = L.ery; p.erz = L.erz;
  p.tax = L.tax; p.tay = L.tay; p.tbx = L.tbx; p.tby = L.tby; p.half = L.half; p.len = L.len;
  return p;
}
function surfAt(v, x, y) {
  if (v.kind === HEAD) { const dx = (x - v.ex) / v.erx, dy = (y - v.ey) / v.ery, q = 1 - dx * dx - dy * dy; return q > 0 ? v.d + v.erz * Math.sqrt(q) : -Infinity; }
  let m = -Infinity;
  for (let k = 0; k < v.nc; k++) {
    const c = v.caps[k], kz = c.kz || 1;
    for (let i = 0; i <= 5; i++) {
      const u = i / 5, dx = x - c.ax - (c.bx - c.ax) * u, dy = y - c.ay - (c.by - c.ay) * u, q = c.r * c.r - dx * dx - dy * dy;
      if (q > 0) m = Math.max(m, c.ad + (c.bd - c.ad) * u + kz * Math.sqrt(q));
    }
  }
  return m;
}
function boundsOf(v) {
  const b = v.box;
  if (v.kind === HEAD) { b[0] = v.ex - v.erx; b[1] = v.ey - v.ery; b[2] = v.ex + v.erx; b[3] = v.ey + v.ery; return; }
  b[0] = b[1] = 1e9; b[2] = b[3] = -1e9;
  for (let k = 0; k < v.nc; k++) {
    const c = v.caps[k];
    b[0] = Math.min(b[0], c.ax - c.r, c.bx - c.r); b[1] = Math.min(b[1], c.ay - c.r, c.by - c.r);
    b[2] = Math.max(b[2], c.ax + c.r, c.bx + c.r); b[3] = Math.max(b[3], c.ay + c.r, c.by + c.r);
  }
}
/* >0: A in front. CW = weighted overlap (0 = they don't meet), CS = how one-sided, −1…1 */
let CW = 0, CS = 0;
function contest(A, B, soft) {
  const a = A.box, b = B.box, x0 = Math.max(a[0], b[0]), y0 = Math.max(a[1], b[1]), x1 = Math.min(a[2], b[2]), y1 = Math.min(a[3], b[3]);
  CW = 0; CS = 0;
  if (x1 <= x0 || y1 <= y0) return;
  const N = 10, hx = (x1 - x0) / N, hy = (y1 - y0) / N; let w = 0, n = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = x0 + (i + 0.5) * hx, y = y0 + (j + 0.5) * hy, p = surfAt(A, x, y); if (p === -Infinity) continue;
    const q = surfAt(B, x, y); if (q === -Infinity) continue; w += Math.tanh((p - q) / soft); n++;
  }
  CW = w * hx * hy; CS = n ? w / n : 0;
}
const WT = new Float64Array(MAXN * MAXN), LEFT = new Int32Array(MAXN), ORDER = new Int32Array(MAXN), PR = [];
/* back-to-front order that breaks the fewest contests (none, unless parts interlock in a ring) */
function stackOrder(n) {
  let m = n; for (let i = 0; i < n; i++) LEFT[i] = i;
  for (let o = 0; o < n; o++) {
    let best = 0, bc = Infinity;
    for (let k = 0; k < m; k++) {
      const p = LEFT[k]; let c = 0;
      for (let t = 0; t < m; t++) { const q = LEFT[t]; if (q !== p) c += Math.max(0, WT[p * MAXN + q]); }
      c += 1e-6 * PR[p].d; if (c < bc) { bc = c; best = k; }
    }
    ORDER[o] = LEFT[best]; for (let k = best; k < m - 1; k++) LEFT[k] = LEFT[k + 1]; m--;
  }
}

/* part names, so a frame builds no strings */
const SIDES = ["R", "L"].map((sd) => {
  const o = sd === "R" ? "L" : "R";
  return { hip: "hip" + sd, hipO: "hip" + o, sh: "sh" + sd, shO: "sh" + o, knee: "knee" + sd, ankle: "ankle" + sd, heel: "heel" + sd, toe: "toe" + sd,
    elbow: "elbow" + sd, hand: "hand" + sd, leg: "leg" + sd, foot: "foot" + sd, heelP: "heel" + sd, arm: "arm" + sd, handP: "hand" + sd,
    side: sd, tip: "tip" + sd };
});

function capsule(c, a, b, w, col) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round";
  c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
}
function capsuleXY(c, ax, ay, bx, by, w, col) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round";
  c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
}

const PLAIN = {}, TAILJ = Array.from({ length: NCAP + 1 }, (_, i) => "tail" + i);
/* a second pigment over a body part: head.patterns = { shell | torso | tail | arm | leg | wing: [texture, scale (world units), cover, colour, blur, angle°] } */
function capPoly(ax, ay, bx, by, r) {
  const a = Math.atan2(by - ay, bx - ax), o = [], n = 8;
  for (let i = 0; i <= n; i++) { const t = a - Math.PI / 2 + Math.PI * i / n; o.push(bx + Math.cos(t) * r, by + Math.sin(t) * r); }
  for (let i = 0; i <= n; i++) { const t = a + Math.PI / 2 + Math.PI * i / n; o.push(ax + Math.cos(t) * r, ay + Math.sin(t) * r); }
  return o;
}
function pattern(c, tex, S, part, ax, ay, bx, by, r) {
  const [n, sc, ...q] = tex, P = capPoly(ax, ay, bx, by, r), was = c.part, along = Math.atan2(by - ay, bx - ax) / D2R - 90;
  c.part = part + "tex"; mark(c, P, q[1], P, { only: true, tex: [n, n === "meridian" || n === "radial" ? sc : sc * S, q[0], q[1], q[2], (q[3] ?? 0) + along] }); c.part = was;
}
/** set .list to an array to collect the colour under each feature drawn (scripts/check-species.mjs) */
export const HEAD_LOG = { list: null };
const HEAD_OPTS = { hR: 40, psi: 0, tilt: 0, expression: "neutral", look: undefined, twinkle: 1, gazeX: 0, blink: 0, faceDrop: 0, hue: 0, sat: 1 };
/**
 * The head alone (for the wire and point-light styles), or a plain dot of
 * colour o.bare when there is no head.
 */
export function drawFigureHead(c, Pj, v, o) {
  const P = o.params, S = v.S;
  if (o.bare) { c.part = "head"; c.fillStyle = o.bare; c.beginPath(); c.arc(Pj.head.x, Pj.head.y, Math.max(0, P.headR * S * 0.55), 0, TAU); c.fill(); return; }
  const H = HEAD_OPTS, hd = o.head;
  H.hR = P.headR * S; H.psi = o.psi ?? 0; H.tilt = P.headTilt ?? 0; H.expression = o.expression ?? "neutral"; H.look = o.faceLook; H.mouth = o.mouth;   // always set: H is reused
  H.twinkle = o.twinkle ?? 1; H.gazeX = o.gaze ?? 0; H.blink = o.blink ?? 0; H.faceDrop = o.faceDrop ?? 0;
  H.hue = o.hue ?? hd.hue; H.sat = o.sat ?? 1;
  H.log = HEAD_LOG.list;
  const savedA = c.globalAlpha;
  c.save(); c.globalAlpha = savedA;
  drawAnyHead(c, Pj.head.x, Pj.head.y, hd, H);
  c.restore();
}

/**
 * Draw the chubby figure for a projected pose.
 * c:  a Canvas-2D-like context, transformed so Pj's units are its units.
 * Pj: projected joints (projectPose), v: the view (its phi, eps and S are used).
 * o:  { params (gait params: limbW, girth, headR, footLen, armLen, hipW, shW,
 *       headTilt), head (an entry of HEADS: also sets the body colours),
 *       hue, sat (1 = as designed), expression, faceLook (face.js look),
 *       mouth (a face.js SPEECH_MOUTHS name while talking; see visemes.js),
 *       twinkle (glint size, from twinkleAt), blink, psi, gaze, faceDrop
 *       (from headTurn), bare (a colour: a plain dot instead of the head),
 *       ghost (true: half-transparent, hard cuts; the x-ray style),
 *       hands ({ R, L }: "mitt" (default, a round hand), "fist" (a little
 *       smaller), "palm" (an open hand reaching from the wrist to the
 *       fingertip joint tipR / tipL, which Pj must then hold; see lib/pose.js),
 *       "tucked" (no hand: tucked out of sight, as under a crossed arm)) }
 */
export function drawFigure(c, Pj, v, o) {
  const P = o.params, S = v.S, hd = o.head, C = bodyColours(hd, o.hue ?? hd.hue, o.sat ?? 1);
  const lw = P.limbW * S, ghost = !!o.ghost;
  NP = 0; PR.length = 0;
  const cosE = Math.cos(v.eps);
  // the far limb is a little darker; the change is eased in as it goes round
  const nearness = (k, ko, w) => sstep(-0.75, -0.1, (Pj[k].d - Pj[ko].d) / (2 * Math.max(1, w) * cosE));
  const piece = (part, col, link, linkK) => { const p = prim(LIMB, part); p.col = col; p.link = link; p.linkK = linkK; PR.push(p); return p; };
  const seg = (p, a, b, w) => {
    const i = p.ns++, cp = p.caps[p.nc++], A = Pj[a], B = Pj[b];
    p.segA[i] = a; p.segB[i] = b; p.segW[i] = w;
    cp.ax = A.x; cp.ay = A.y; cp.ad = A.d * S; cp.bx = B.x; cp.by = B.y; cp.bd = B.d * S; cp.r = w / 2; cp.kz = 1;
  };
  const depth = (p) => { let t = 0; for (let i = 0; i < p.nc; i++) t += p.caps[i].ad + p.caps[i].bd; p.d = t / (2 * p.nc); };
  const B = hd.build || PLAIN, legW = lw * (B.legW ?? 1), armW = lw * (B.armW ?? 1);
  if (hd.tail) {                                           // three points running back (−x) from the pelvis
    const T = hd.tail, cp = Math.cos(v.phi), sp = Math.sin(v.phi), at = (b, u, z) => ({ x: Pj.pelvis.x + (-b * cp - z * sp) * S, y: Pj.pelvis.y - u * S, d: Pj.pelvis.d - b * sp + z * cp });
    // a curve back and up; curl (degrees) winds its tip on into a spiral
    const L = T.len, g = P.girth * 0.55, bend = T.bend ?? 0, up = (T.up ?? 0) * L, bk = L * (T.back ?? 1), N = 5, X = [];
    for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t; X.push([g + 2 * u * t * L * 0.6 + t * t * bk, 4 + 2 * u * t * up * 0.4 + t * t * up, 2 * u * t * bend * 0.5 + t * t * bend]); }
    if (T.curl) { const K = 8, st = L * 0.075; let [x0, y0] = X[N - 1], [x, y, z] = X[N], h = Math.atan2(y - y0, x - x0); for (let i = 0; i < K; i++) { h += T.curl * D2R / K; x += Math.cos(h) * st * (1 - i * 0.07); y += Math.sin(h) * st * (1 - i * 0.07); X.push([x, y, z]); } }
    const p = piece("tail", T.colour ?? C.skinAt(0.7), null, 0), n1 = X.length - 1;
    X.forEach((q, i) => { Pj[TAILJ[i]] = at(q[0], q[1], q[2]); if (i) seg(p, TAILJ[i - 1], TAILJ[i], T.w * lerp(1, T.taper ?? 0.8, (i - 1) / (n1 - 1)) * S); });
    depth(p);
    // more of them, by hand: extra: [{ colour, w, taper, paths: [[[back, up, side], …], …] }], in world units from the pelvis; at most NCAP stretches in one
    if (T.extra) T.extra.forEach((E, k) => { const q = piece("plume" + k, E.colour, null, 0); E.paths.forEach((Q, j) => { const m = Q.length - 1, nm = "pl" + k + "." + j + "."; Q.forEach((v3, i) => { Pj[nm + i] = at(v3[0], v3[1], v3[2]); if (i) seg(q, nm + (i - 1), nm + i, E.w * lerp(1, E.taper ?? 1, m > 1 ? (i - 1) / (m - 1) : 0) * S); }); }); depth(q); });
  }
  if (hd.shell) {                                          // a domed back (turtles): { r, out, colour }, in world units
    const T = hd.shell, cp = Math.cos(v.phi), sp = Math.sin(v.phi), at = (u) => ({ x: Pj.pelvis.x - T.out * cp * S, y: Pj.pelvis.y - u * P.torso * S, d: Pj.pelvis.d - T.out * sp });
    Pj.shell0 = at(0.3); Pj.shell1 = at(0.72);
    const p = piece("shell", T.colour, null, 0); seg(p, "shell0", "shell1", T.r * 2 * S); depth(p);
  }
  if (P.neck > 4) { const p = piece("neck", B.neck ?? C.skin, null, 0); seg(p, "neck", "head", lw * (B.neckW ?? 1.1)); depth(p); }
  for (const sd of SIDES) {
    const nl = nearness(sd.hip, sd.hipO, P.hipW), na = nearness(sd.sh, sd.shO, P.shW);
    let p = piece(sd.leg, B.leg ?? C.skinAt(nl), null, 0); seg(p, sd.hip, sd.knee, legW); seg(p, sd.knee, sd.ankle, legW * 0.92); depth(p);
    // joined parts have no true winner: a hand or foot sits over its limb unless it points well away from the viewer
    const toe = 1 - sstep(0.35, 0.65, (Pj[sd.ankle].d - Pj[sd.toe].d) / P.footLen);
    const mitt = 1 - sstep(0.75, 0.95, (Pj[sd.elbow].d - Pj[sd.hand].d) / (P.armLen * 0.48));
    const foot = B.foot ?? C.footAt(nl), footW = lw * (B.footW ?? 1);
    p = piece(sd.foot, foot, sd.leg, toe); seg(p, sd.heel, sd.toe, footW * 0.78); seg(p, sd.ankle, sd.heel, footW * 0.85); depth(p);
    if (toe < 0.99) { p = piece(sd.heelP, foot, sd.leg, 1); seg(p, sd.ankle, sd.heel, footW * 0.85); depth(p); }   // from behind, the heel still shows
    if (B.wing) {                                          // flight feathers hanging from the forearm, under the arm
      const e = Pj[sd.elbow], h = Pj[sd.hand], a = "fa" + sd.side, b = "fb" + sd.side, k = lw * 0.95;
      Pj[a] = { x: lerp(e.x, h.x, 0.25), y: lerp(e.y, h.y, 0.25) + k, d: e.d }; Pj[b] = { x: lerp(e.x, h.x, 0.75), y: lerp(e.y, h.y, 0.75) + k * 0.7, d: h.d };
      p = piece("wing" + sd.side, B.wing, sd.arm, 0); seg(p, sd.elbow, a, armW * 0.75); seg(p, sd.hand, b, armW * 0.75); depth(p);
    }
    p = piece(sd.arm, B.arm ?? C.skinAt(na), null, 0); seg(p, sd.sh, sd.elbow, armW * 0.85); seg(p, sd.elbow, sd.hand, armW * 0.8); depth(p);
    const hs = o.hands ? o.hands[sd.side] : "mitt";
    if (hs !== "tucked") {
      p = piece(sd.handP, B.hand ?? C.footAt(na), sd.arm, mitt);
      if (hs === "palm" && Pj[sd.tip]) seg(p, sd.hand, sd.tip, lw * 0.95);
      else seg(p, sd.hand, sd.hand, lw * (hs === "fist" ? 1.0 : 1.1));
      depth(p);
    }
  }
  // torso: elliptical cross-section seen from the current azimuth
  const rel = v.phi;
  const half = Math.hypot(P.girth * Math.cos(rel), P.girth * 0.75 * Math.sin(rel)) * S, deep = Math.hypot(P.girth * Math.sin(rel), P.girth * 0.75 * Math.cos(rel)) * S;
  const lo = Pj.base, hi = Pj.chest;
  const dx = hi.x - lo.x, dy = hi.y - lo.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const inset = Math.min(half * 0.7, len * 0.35);
  {
    const t = prim(TORSO, "torso"), cp = t.caps[t.nc++];
    t.tax = lo.x + ux * inset * 0.4; t.tay = lo.y + uy * inset * 0.4; t.tbx = hi.x - ux * inset; t.tby = hi.y - uy * inset; t.half = half; t.len = len;
    cp.ax = t.tax; cp.ay = t.tay; cp.ad = lerp(lo.d, hi.d, inset * 0.4 / len) * S;
    cp.bx = t.tbx; cp.by = t.tby; cp.bd = lerp(lo.d, hi.d, 1 - inset / len) * S; cp.r = half; cp.kz = deep / half;
    t.d = Pj.pelvis.d * S; t.col = C.shirt; PR.push(t);
  }
  // the head takes its place among the limbs too, so a hand can pass in front of the chin
  {
    const hR = P.headR * S, h = prim(HEAD, "head"), psi = o.psi ?? 0;
    h.ex = Pj.head.x; h.ey = Pj.head.y; h.d = Pj.head.d * S;
    if (!o.bare) { const hx = hR * hd.aspect; h.erx = Math.hypot(hx * Math.cos(psi), hx * 0.92 * Math.sin(psi)); h.ery = hR; h.erz = Math.hypot(hx * Math.sin(psi), hx * 0.92 * Math.cos(psi)); }
    else h.erx = h.ery = h.erz = hR * 0.55;
    PR.push(h);
  }

  const n = PR.length, soft = lw * 0.35;
  for (const p of PR) boundsOf(p);
  WT.fill(0);
  const setW = (i, j, w) => { WT[i * MAXN + j] = w; WT[j * MAXN + i] = -w; };
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const A = PR[i], B = PR[j]; contest(A, B, soft); const rw = CW, rs = CS; setW(i, j, rw);
    // k: how much of limb L belongs in front. In between, L is left behind and a second copy is faded in over the top
    let L = i, big = j, k;
    if (A.link && A.link === B.part) k = A.linkK;
    else if (B.link && B.link === A.part) { L = j; big = i; k = B.linkK; }
    else if (A.limb && !B.limb && rw) k = B.part === "torso" && A.part.startsWith("leg") ? sstep(0.55, 0.85, rs) : sstep(-FADE, FADE, rs);   // hips stay under the shirt until the thigh is clearly raised
    else continue;
    if (ghost) k = k > 0.5 ? 1 : 0;
    const m = Math.abs(rw) + 1e-3;
    if (k >= 0.99) setW(L, big, A.link || B.link ? m + lw * lw : m);
    else { setW(L, big, -m); if (k > 0.01) { const Lp = PR[L]; Lp.over[Lp.nOver * 2] = big; Lp.over[Lp.nOver * 2 + 1] = k; Lp.nOver++; } }
  }
  for (let i = 0; i < n; i++) {
    const L = PR[i]; if (!L.nOver) continue;
    const k = PR.length; if (k >= MAXN) break;
    let al = Infinity; for (let t = 0; t < L.nOver; t++) al = Math.min(al, L.over[t * 2 + 1]);
    const cp = copyPrim(L); cp.alpha = al; PR.push(cp);
    for (let t = 0; t < k; t++) WT[k * MAXN + t] = WT[i * MAXN + t];          // row k = row i
    for (let r = 0; r < k; r++) WT[r * MAXN + k] = r === i ? 0 : WT[r * MAXN + i];   // column k = column i
    for (let t = 0; t < L.nOver; t++) { const j = L.over[t * 2]; WT[k * MAXN + j] = Math.abs(WT[i * MAXN + j]); WT[j * MAXN + k] = -WT[k * MAXN + j]; }
    WT[k * MAXN + i] = 1; WT[i * MAXN + k] = -1; WT[k * MAXN + k] = 0;
  }
  const total = PR.length;
  stackOrder(total);
  const ga = ghost ? 0.45 : 1;
  for (let o2 = 0; o2 < total; o2++) {
    const p = PR[ORDER[o2]];
    c.globalAlpha = ga * (p.alpha >= 0 ? p.alpha : 1); if (p.alpha >= 0) c.tag = "fade";
    if (p.kind === LIMB) { c.part = p.part; for (let s = 0; s < p.ns; s++) capsule(c, Pj[p.segA[s]], Pj[p.segB[s]], p.segW[s], p.col);
      if (p.part === "tail" && (hd.tail.rings || hd.tail.tip)) for (let s = 0; s < p.ns; s++) {   // rings: every other stretch; tip: the last two
        const col = hd.tail.tip && s >= p.ns - 2 ? hd.tail.tip : hd.tail.rings && s % 2 ? hd.tail.rings : null; if (!col) continue;
        const A = Pj[p.segA[s]], B = Pj[p.segB[s]], r = p.segW[s] / 2, last = s === p.ns - 1, P = capPoly(A.x, A.y, B.x, B.y, r);
        const l = Math.hypot(B.x - A.x, B.y - A.y) || 1, nx = -(B.y - A.y) / l * r, ny = (B.x - A.x) / l * r;
        c.part = "tailring" + s; mark(c, last ? P : [A.x + nx, A.y + ny, B.x + nx, B.y + ny, B.x - nx, B.y - ny, A.x - nx, A.y - ny], col, null); c.part = p.part;
      }
      const X = hd.patterns?.[p.part.replace(/[RL]$/, "")]; if (X) for (let s = 0; s < p.ns; s++) { const A = Pj[p.segA[s]], B = Pj[p.segB[s]]; pattern(c, X, S, p.part + s, A.x, A.y, B.x, B.y, p.segW[s] / 2); } }
    else if (p.kind === TORSO) {
      c.part = "torso";
      const g0 = c.globalAlpha, h = p.half, a1 = p.tax, a2 = p.tay, b1 = p.tbx, b2 = p.tby;
      capsuleXY(c, a1, a2, b1, b2, h * 2, p.col);
      if (hd.patterns?.torso) pattern(c, hd.patterns.torso, S, "torso", a1, a2, b1, b2, h);
      const sf = Math.sin(v.phi);
      if (hd.chest && sf > 0.12) {                         // a bib or chest mark, on the front: { colour, w, h (× the torso), y (0 hem … 1 collar) }
        const K = hd.chest, y = K.y ?? 0.72; c.part = "chest";
        mark(c, oval(lerp(a1, b1, y) + Math.cos(v.phi) * h * 0.72, lerp(a2, b2, y), h * (K.w ?? 0.5) * sf, p.len * (K.h ?? 0.3)), K.colour, capPoly(a1, a2, b1, b2, h)); c.part = "torso";
      }
      c.globalAlpha = 0.13; capsuleXY(c, a1 - h * 0.35, a2 - p.len * 0.05, b1 - h * 0.35, b2, h * 0.7, "#fff");
      c.globalAlpha = 0.07; capsuleXY(c, a1 + h * 0.4, a2, b1 + h * 0.4, b2 + p.len * 0.2, h * 0.7, "#000");
      c.globalAlpha = g0;
    } else drawFigureHead(c, Pj, v, o);
    c.tag = null;
  }
  c.globalAlpha = 1;
}
