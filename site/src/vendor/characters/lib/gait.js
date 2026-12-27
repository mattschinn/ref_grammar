/* lib/gait.js — a parametric walk: joint curves → Fourier → forward kinematics.

   Taken from renderers/gait-lab.html (2026-12-23). Kinematics only: no canvas,
   no DOM. The walk is built in three layers, with no physics solver:

   1. JOINT CURVES. Sagittal hip / knee / ankle angles across one gait cycle,
      taken as keyframes from normative clinical gait data (Winter 1991;
      Perry 1992). Each curve becomes a truncated Fourier series, the way
      Troje (2002) decomposes walkers: f(t) = a0 + Σ ak cos 2πkt + bk sin 2πkt.
      Four harmonics reproduce the curves closely; one gives a plain sine swing.
   2. PELVIS & UPPER BODY. Boulic, Magnenat-Thalmann & Thalmann (1990):
      pelvic rotation, list, lateral sway, a counter-rotating thorax, and arms
      swinging against the legs, all sinusoids of the same phase.
   3. GROUND CONTACT. Nothing scripts height or speed. The pelvis sits at
      whatever height puts the lowest heel/toe on the floor (so the bob falls
      out of the leg geometry), and the body advances by whatever keeps the
      contact point still (so stride length and speed are derived, and the
      feet never slide).

   Coordinates: x forward, y up, z = walker's right. Units are "world px".
   Phase t is in gait cycles (right heel strike = 0); one cycle is two steps.

   Usage:
     const g = makeGait({ ...BODIES.Chubby, ...GAITS.Brisk });
     const J = g.pose(t);              // joints in the pelvis frame (reused object)
     const W = g.worldPose(t, X, out); // joints in the world: lifted by heightAt(t), moved by X
     g.params.cadence = 120; g.invalidate();   // after changing params
   pose() writes into an object it reuses (or into `out`), so a frame
   allocates nothing. Make one with newPose() to keep a pose.               */

const D2R = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const frac = (t) => t - Math.floor(t);
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
function angDiff(a, b) { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d <= -Math.PI) d += TAU; return d; }

/* Normative sagittal joint angles, [% of gait cycle from right heel strike, degrees].
   hip: thigh flexion from vertical (+ = forward); knee: flexion (+ = bent);
   ankle: dorsiflexion (+ = toes up). Approximated from Winter's adult data. */
export const NORM = {
  hip:   [[0, 23], [10, 22], [30, 6], [50, -13], [57, -11], [65, 1], [75, 18], [87, 27], [100, 23]],
  knee:  [[0, 4], [15, 18], [38, 4], [48, 8], [62, 40], [72, 62], [85, 35], [96, 5], [100, 4]],
  ankle: [[0, 0], [7, -6], [22, 4], [45, 10], [54, 4], [63, -18], [72, -6], [85, 1], [100, 0]],
};
const NH = 10, NS = 256;
function sampleKeys(keys, t) {               // smooth periodic interpolation of keyframes
  const x = t * 100;
  for (let i = 0; i < keys.length - 1; i++) {
    const [x0, y0] = keys[i], [x1, y1] = keys[i + 1];
    if (x >= x0 && x <= x1) { const u = (x - x0) / (x1 - x0); const s = u * u * (3 - 2 * u); return y0 + (y1 - y0) * s; }
  }
  return keys[0][1];
}
function fourier(keys) {                     // DFT of the sampled keyframe curve
  const ys = []; for (let i = 0; i < NS; i++) ys.push(sampleKeys(keys, i / NS));
  const a = [0], b = [0]; let a0 = 0;
  for (const y of ys) a0 += y; a0 /= NS;
  for (let k = 1; k <= NH; k++) {
    let ak = 0, bk = 0;
    for (let i = 0; i < NS; i++) { const w = TAU * k * i / NS; ak += ys[i] * Math.cos(w); bk += ys[i] * Math.sin(w); }
    a.push(2 * ak / NS); b.push(2 * bk / NS);
  }
  return { a0, a, b };
}
const FS = { hip: fourier(NORM.hip), knee: fourier(NORM.knee), ankle: fourier(NORM.ankle) };
function fEval(c, t, K) {
  let v = c.a0;
  for (let k = 1; k <= K; k++) { const w = TAU * k * t; v += c.a[k] * Math.cos(w) + c.b[k] * Math.sin(w); }
  return v;
}
const HIPM = FS.hip.a0;

/* The parameters, with their ranges. `group` is how the gait lab lays them out. */
export const PARAMS = [
  { group: "Model",       key: "harm",     label: "Fourier harmonics",           lo: 1,    hi: 8,    step: 1,     val: 4 },
  { group: "Model",       key: "cadence",  label: "Cadence (steps / min)",       lo: 40,   hi: 200,  step: 1,     val: 108 },
  { group: "Legs",        key: "hipAmp",   label: "Stride (hip swing ×)",        lo: 0,    hi: 2,    step: 0.02,  val: 1 },
  { group: "Legs",        key: "hipOff",   label: "Hip flexion offset°",         lo: -15,  hi: 30,   step: 1,     val: 0 },
  { group: "Legs",        key: "kneeAmp",  label: "Knee bend ×",                 lo: 0,    hi: 2,    step: 0.02,  val: 1 },
  { group: "Legs",        key: "kneeLift", label: "Knee lift (march)°",          lo: 0,    hi: 70,   step: 1,     val: 0 },
  { group: "Legs",        key: "crouch",   label: "Crouch°",                     lo: 0,    hi: 50,   step: 1,     val: 0 },
  { group: "Legs",        key: "ankleAmp", label: "Ankle roll / push-off ×",     lo: 0,    hi: 2,    step: 0.02,  val: 1 },
  { group: "Legs",        key: "stepW",    label: "Step width",                  lo: 0,    hi: 30,   step: 0.5,   val: 6 },
  { group: "Legs",        key: "clear",    label: "Toe clearance (× leg)",       lo: 0,    hi: 0.25, step: 0.005, val: 0.03 },
  { group: "Legs",        key: "bounce",   label: "Cartoon bounce (air)",        lo: 0,    hi: 2,    step: 0.05,  val: 0 },
  { group: "Pelvis",      key: "pelvRot",  label: "Pelvic rotation°",            lo: 0,    hi: 20,   step: 0.5,   val: 5 },
  { group: "Pelvis",      key: "list",     label: "Pelvic list (hip drop)°",     lo: 0,    hi: 15,   step: 0.5,   val: 4 },
  { group: "Pelvis",      key: "sway",     label: "Lateral sway",                lo: 0,    hi: 25,   step: 0.5,   val: 3 },
  { group: "Upper body",  key: "lean",     label: "Torso lean°",                 lo: -15,  hi: 40,   step: 1,     val: 3 },
  { group: "Upper body",  key: "counter",  label: "Shoulder counter-rotation ×", lo: 0,    hi: 3,    step: 0.05,  val: 1 },
  { group: "Upper body",  key: "armSwing", label: "Arm swing°",                  lo: 0,    hi: 70,   step: 1,     val: 18 },
  { group: "Upper body",  key: "armOff",   label: "Arm forward offset°",         lo: -20,  hi: 95,   step: 1,     val: 0 },
  { group: "Upper body",  key: "armOut",   label: "Arms out (abduction)°",       lo: 0,    hi: 60,   step: 1,     val: 8 },
  { group: "Upper body",  key: "elbow",    label: "Elbow bend°",                 lo: 0,    hi: 110,  step: 1,     val: 16 },
  { group: "Upper body",  key: "elbowSw",  label: "Elbow bend on fore-swing°",   lo: 0,    hi: 60,   step: 1,     val: 14 },
  { group: "Upper body",  key: "headNod",  label: "Head down°",                  lo: -20,  hi: 40,   step: 1,     val: 0 },
  { group: "Upper body",  key: "headTilt", label: "Head tilt°",                  lo: -25,  hi: 25,   step: 1,     val: 0 },
  { group: "Upper body",  key: "look",     label: "Look at viewer",              lo: 0,    hi: 1,    step: 0.05,  val: 0.35 },
  { group: "Proportions", key: "legLen",   label: "Leg length",                  lo: 20,   hi: 120,  step: 1,     val: 46 },
  { group: "Proportions", key: "thighR",   label: "Thigh share of leg",          lo: 0.35, hi: 0.65, step: 0.01,  val: 0.5 },
  { group: "Proportions", key: "footLen",  label: "Foot length",                 lo: 5,    hi: 40,   step: 1,     val: 14 },
  { group: "Proportions", key: "torso",    label: "Torso length",                lo: 15,   hi: 110,  step: 1,     val: 38 },
  { group: "Proportions", key: "hipW",     label: "Hip half-width",              lo: 4,    hi: 24,   step: 0.5,   val: 9 },
  { group: "Proportions", key: "shW",      label: "Shoulder half-width",         lo: 6,    hi: 34,   step: 0.5,   val: 17 },
  { group: "Proportions", key: "armLen",   label: "Arm length",                  lo: 12,   hi: 100,  step: 1,     val: 34 },
  { group: "Proportions", key: "girth",    label: "Body girth",                  lo: 8,    hi: 40,   step: 0.5,   val: 20 },
  { group: "Proportions", key: "limbW",    label: "Limb thickness",              lo: 3,    hi: 18,   step: 0.5,   val: 10 },
  { group: "Proportions", key: "headR",    label: "Head radius",                 lo: 8,    hi: 50,   step: 1,     val: 30 },
];
export const DEFAULTS = Object.freeze(Object.fromEntries(PARAMS.map((p) => [p.key, p.val])));
/* the keys a gait preset sets (legs, pelvis, upper body, cadence), and a body preset */
export const GAIT_KEYS = PARAMS.filter((p) => p.group === "Legs" || p.group === "Pelvis" || p.group === "Upper body").map((p) => p.key).concat(["cadence"]);
export const BODY_KEYS = PARAMS.filter((p) => p.group === "Proportions").map((p) => p.key);

/* Gaits are bundles of the legs / pelvis / upper-body knobs (missing keys = default).
   Named by how the walk looks. */
export const GAITS = {
  Normal:  {},
  Brisk:   { cadence: 132, hipAmp: 1.2, kneeAmp: 1.1, armSwing: 30, elbow: 22, elbowSw: 24, lean: 5, bounce: 0.25, pelvRot: 7 },
  Tired:   { cadence: 78, hipAmp: 0.65, kneeAmp: 0.8, ankleAmp: 0.5, armSwing: 5, elbow: 8, elbowSw: 4, lean: 14, headNod: 24, sway: 5, list: 2, look: 0 },
  Sneak:   { cadence: 66, hipAmp: 0.9, crouch: 30, kneeAmp: 1.1, lean: 24, armSwing: 6, armOff: 30, elbow: 85, elbowSw: 10, armOut: 20, headNod: -8, look: 0.6 },
  March:   { cadence: 116, kneeLift: 48, hipAmp: 0.9, armSwing: 42, elbow: 4, elbowSw: 4, lean: -3, counter: 0.4, pelvRot: 2, sway: 1, look: 0 },
  Swagger: { cadence: 96, pelvRot: 15, list: 9, sway: 9, counter: 1.8, armSwing: 24, armOut: 20, elbow: 26, lean: -6, headTilt: -8, look: 0.6 },
  Toddler: { cadence: 170, hipAmp: 0.75, kneeAmp: 0.7, stepW: 16, sway: 12, list: 8, armOut: 42, armOff: 18, armSwing: 10, elbow: 46, lean: 2, bounce: 0.5 },
  Zombie:  { cadence: 58, hipAmp: 0.7, kneeAmp: 0.35, ankleAmp: 0.3, armOff: 88, armSwing: 4, elbow: 4, elbowSw: 0, armOut: 8, lean: 10, headTilt: 18, headNod: 12, sway: 10, list: 9, look: 0 },
};
export const BODIES = {
  Chubby:     { legLen: 46, thighR: 0.5,  footLen: 14, torso: 38, hipW: 9, shW: 17, armLen: 34, girth: 20, limbW: 10, headR: 30 },
  Bird:       { legLen: 34, thighR: 0.42, footLen: 17, torso: 40, hipW: 8, shW: 18, armLen: 36, girth: 23, limbW: 10, headR: 27 },
  Lanky:      { legLen: 78, thighR: 0.5,  footLen: 16, torso: 52, hipW: 8, shW: 14, armLen: 56, girth: 15, limbW: 7,  headR: 22 },
  "Human 7½": { legLen: 92, thighR: 0.53, footLen: 24, torso: 62, hipW: 9, shW: 19, armLen: 72, girth: 16, limbW: 8,  headR: 12 },
  Toddler:    { legLen: 30, thighR: 0.48, footLen: 11, torso: 30, hipW: 8, shW: 12, armLen: 24, girth: 19, limbW: 9,  headR: 30 },
};

/* Joints of a pose, all {x, y, z}. A pose also carries swingR / swingL (0…1,
   how far into swing each leg is), gam (pelvic rotation, rad) and gc (thorax
   counter-rotation, rad). */
export const JOINTS = ["pelvis", "hipR", "kneeR", "ankleR", "heelR", "toeR", "hipL", "kneeL", "ankleL", "heelL", "toeL",
  "base", "chest", "shR", "elbowR", "handR", "shL", "elbowL", "handL", "neck", "head"];
export function newPose() {
  const J = { swingR: 0, swingL: 0, gam: 0, gc: 0 };
  for (const k of JOINTS) J[k] = { x: 0, y: 0, z: 0 };
  return J;
}
const set = (p, x, y, z) => { p.x = x; p.y = y; p.z = z; return p; };
const LEG = [
  { hip: "hipR", knee: "kneeR", ankle: "ankleR", heel: "heelR", toe: "toeR", sg: 1, off: 0 },
  { hip: "hipL", knee: "kneeL", ankle: "ankleL", heel: "heelL", toe: "toeL", sg: -1, off: 0.5 },
];
const ARM = [{ sh: "shR", elbow: "elbowR", hand: "handR", sg: 1, off: 0 }, { sh: "shL", elbow: "elbowL", hand: "handL", sg: -1, off: 0.5 }];
const CONTACTS = ["heelR", "toeR", "heelL", "toeL"];
const CONTACT_SWING = ["swingR", "swingR", "swingL", "swingL"];
function lowest(J) { let m = Infinity; for (const k of CONTACTS) m = Math.min(m, J[k].y); return m; }
/* how "in swing" a leg is at its own phase p (toe-off ≈ 62%, heel strike = 100%) */
const swingW = (p) => { p = frac(p); return sstep(0.60, 0.67, p) * (1 - sstep(0.93, 0.995, p)); };
const wrapGauss = (t, mu, sig) => { const d = angDiff(TAU * t, TAU * mu) / TAU; return Math.exp(-0.5 * (d / sig) ** 2); };

/**
 * A walker. params: any of PARAMS' keys (the rest default).
 * opts: { clearance (lift a scuffing swing toe, default true),
 *         footLock (advance by the planted foot, default true; false = constant speed) }
 * Returns { params, clearance, footLock, invalidate(), legAngles(t, out?), pose(t, out?),
 *           heightAt(t), progressAt(t), travel(c), worldPose(t, X, out?), cyclesPerSecond(),
 *           stride, hMin, hMax }.
 * After changing params (or clearance), call invalidate(); the ground-contact
 * table is rebuilt on the next query.
 */
export function makeGait(params = {}, opts = {}) {
  const P = Object.assign({}, DEFAULTS, params);
  const NT = 240, H = new Float64Array(NT + 1), X = new Float64Array(NT + 1);
  const A0 = newPose(), A1 = newPose(), SCR = newPose(), WRL = newPose();
  const legS = [{ a: { hip: 0, knee: 0, ankle: 0 }, hx: 0, hy: 0, hz: 0, footZ: 0, low: 0, w: 0 },
                { a: { hip: 0, knee: 0, ankle: 0 }, hx: 0, hy: 0, hz: 0, footZ: 0, low: 0, w: 0 }];
  let dirty = true, hMin = 0, hMax = 0, stride = 0;

  const g = {
    params: P, clearance: opts.clearance ?? true, footLock: opts.footLock ?? true,
    invalidate() { dirty = true; },
    get stride() { ensure(); return stride; },
    get hMin() { ensure(); return hMin; },
    get hMax() { ensure(); return hMax; },
    cyclesPerSecond: () => P.cadence / 120,
    legAngles, pose, heightAt, progressAt, travel, worldPose,
  };

  function legAngles(t, out = { hip: 0, knee: 0, ankle: 0 }) {
    t = frac(t); const K = P.harm;
    out.hip = HIPM + P.hipAmp * (fEval(FS.hip, t, K) - HIPM) + P.hipOff + P.crouch * 0.55 + P.kneeLift * 0.6 * wrapGauss(t, 0.76, 0.09);
    out.knee = Math.max(0, P.kneeAmp * fEval(FS.knee, t, K) + P.crouch + P.kneeLift * wrapGauss(t, 0.71, 0.08));
    out.ankle = P.ankleAmp * fEval(FS.ankle, t, K) + P.crouch * 0.45;
    return out;
  }

  /* one leg, in the pelvis frame. lift = extra swing flexion (deg) from the
     clearance constraint: hip +lift, knee +1.6·lift, ankle +0.7·lift. */
  function legFK(J, k, L, lift) {
    const Lt = P.legLen * P.thighR, Ls = P.legLen - Lt, Lf = P.footLen, a = L.a;
    const th = (a.hip + lift) * D2R, ts = (a.hip - a.knee - 0.6 * lift) * D2R, tf = ts + (a.ankle + 0.7 * lift) * D2R;
    set(J[k.hip], L.hx, L.hy, L.hz);
    const knee = set(J[k.knee], L.hx + Math.sin(th) * Lt, L.hy - Math.cos(th) * Lt, lerp(L.hz, L.footZ, 0.5));
    const ankle = set(J[k.ankle], knee.x + Math.sin(ts) * Ls, knee.y - Math.cos(ts) * Ls, L.footZ);
    const fdx = Math.cos(tf), fdy = Math.sin(tf), dnx = Math.sin(tf), dny = -Math.cos(tf), sole = Lf * 0.22;
    const heel = set(J[k.heel], ankle.x + fdx * -Lf * 0.28 + dnx * sole, ankle.y + fdy * -Lf * 0.28 + dny * sole, ankle.z);
    const toe = set(J[k.toe], ankle.x + fdx * Lf * 0.80 + dnx * sole, ankle.y + fdy * Lf * 0.80 + dny * sole, ankle.z);
    return Math.min(heel.y, toe.y);
  }

  /** Whole-body pose at gait phase t, pelvis at the origin. Writes into out
      (default: an internal object, overwritten by the next call). */
  function pose(t, out = SCR) {
    const J = out, ph = TAU * t;
    const gam = P.pelvRot * D2R * Math.cos(ph);                 // pelvic rotation: right hip forward at t=0
    const bet = P.list * D2R * Math.sin(ph + TAU * 0.1);        // list: stance side up, swing side drops
    const sway = P.sway * Math.sin(ph);                         // toward the stance leg
    set(J.pelvis, 0, 0, sway);
    const cb = Math.cos(bet), sb = Math.sin(bet), cg = Math.cos(gam), sgm = Math.sin(gam);
    for (let i = 0; i < 2; i++) {
      const k = LEG[i], L = legS[i], z0 = k.sg * P.hipW;
      const y1 = z0 * sb, z1 = z0 * cb;                         // rotX(bet), then rotY(gam)
      L.hx = z1 * sgm; L.hy = y1; L.hz = z1 * cg + sway;
      L.footZ = k.sg * (P.hipW * 0.6 + P.stepW) + sway * 0.35;
      legAngles(t + k.off, L.a);
      L.low = legFK(J, k, L, 0);
      L.w = swingW(t + k.off);
    }
    /* TOE CLEARANCE. Real swing feet clear the floor by ~1–2 cm, so any tweak
       to the curves can make the swinging toe dip below the planted foot.
       When it would, bisect for the extra flexion that lifts it to the
       clearance margin (what people do too: hike the hip, bend the knee). */
    if (g.clearance) {
      for (let i = 0; i < 2; i++) {
        const L = legS[i], k = LEG[i]; if (L.w <= 0.001) continue;
        const need = legS[1 - i].low + P.clear * P.legLen;
        if (L.low >= need) continue;
        let lo = 0, hi = 60;
        for (let n = 0; n < 9; n++) { const m = (lo + hi) / 2; (legFK(J, k, L, m) >= need) ? hi = m : lo = m; }
        L.low = legFK(J, k, L, hi * L.w);
      }
    }
    J.swingR = legS[0].w; J.swingL = legS[1].w;

    // spine: lean forward, roll back against the pelvic list, thorax counter-rotates
    const lean = P.lean * D2R, gc = -gam * P.counter, ux = Math.sin(lean), uy = Math.cos(lean);
    const base = set(J.base, 0, P.torso * 0.06, sway);
    const chest = set(J.chest, base.x + ux * P.torso, base.y + uy * P.torso, base.z);
    const roll = -bet * 0.6, cr = Math.cos(roll), sr = Math.sin(roll), cc = Math.cos(gc), sc = Math.sin(gc);
    for (const k of ARM) {
      const y0 = -P.torso * 0.12, z0 = k.sg * P.shW;
      const y1 = y0 * cr + z0 * sr, z1 = -y0 * sr + z0 * cr;    // rotX(roll), then rotY(gc)
      const sh = set(J[k.sh], chest.x + z1 * sc, chest.y + y1, chest.z + z1 * cc);
      const s = -Math.cos(TAU * (t + k.off - 0.04));             // −1 when the same-side leg is forward
      const phi = (P.armOff + P.armSwing * s) * D2R;
      const el = (P.elbow + P.elbowSw * Math.max(0, (s + 1) / 2)) * D2R;
      const ab = P.armOut * D2R, Lu = P.armLen * 0.52, Lfa = P.armLen * 0.48;
      let x = Math.sin(phi) * Math.cos(ab), y = -Math.cos(phi) * Math.cos(ab), z = k.sg * Math.sin(ab);
      const ex = sh.x + (x * cc + z * sc) * Lu, ey = sh.y + y * Lu, ez = sh.z + (-x * sc + z * cc) * Lu;
      set(J[k.elbow], ex, ey, ez);
      x = Math.sin(phi + el) * Math.cos(ab * 0.7); y = -Math.cos(phi + el) * Math.cos(ab * 0.7); z = k.sg * Math.sin(ab * 0.7);
      set(J[k.hand], ex + (x * cc + z * sc) * Lfa, ey + y * Lfa, ez + (-x * sc + z * cc) * Lfa);
    }
    // the head is stabilised: it inherits only part of the lean
    const hl = (P.lean * 0.45) * D2R, hd = P.headR * 0.78 + P.limbW * 0.25 + (P.neck || 0);
    const neck = set(J.neck, chest.x, chest.y + P.torso * 0.04, chest.z);
    set(J.head, neck.x + Math.sin(hl) * hd, neck.y + Math.cos(hl) * hd, neck.z);
    J.gam = gam; J.gc = gc;
    return J;
  }

  /* Ground-contact table. For each phase sample: pelvis height h(t) = −(lowest
     contact y), and the root velocity that holds the contact point still, as
     a soft-min weighted blend over heel/toe points (smooth through double
     support). Integrating that velocity gives X(t); X(1) is the stride.   */
  function ensure() {
    if (!dirty) return;
    dirty = false;
    const eps = Math.max(0.6, P.legLen * 0.012);
    let A = pose(0, A0), B = A1;
    H[0] = -lowest(A); X[0] = 0; hMin = hMax = H[0];
    for (let i = 0; i < NT; i++) {
      pose((i + 1) / NT, B);
      H[i + 1] = -lowest(B); hMin = Math.min(hMin, H[i + 1]); hMax = Math.max(hMax, H[i + 1]);
      const yA = lowest(A);
      let ws = 0, dx = 0;
      for (let c = 0; c < 4; c++) {
        const k = CONTACTS[c];
        const w = Math.exp(-(A[k].y - yA) / eps) * (1 - 0.97 * A[CONTACT_SWING[c]]);   // a swinging foot is never the anchor
        ws += w; dx += w * (B[k].x - A[k].x);
      }
      X[i + 1] = X[i] - dx / ws;
      const T = A; A = B; B = T;
    }
    stride = X[NT];
  }
  const tab = (arr, t) => { const f = frac(t) * NT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NT, i + 1)], u); };
  /** pelvis height at phase t (the bob), plus any cartoon bounce, which only ever lifts */
  function heightAt(t) { ensure(); const h = tab(H, t); return h + P.bounce * (h - hMin) * 1.6; }
  /** forward offset within one cycle */
  function progressAt(t) { ensure(); return g.footLock ? tab(X, t) : stride * frac(t); }
  /** forward distance travelled from phase 0 to phase c (c may span many cycles) */
  function travel(c) { return progressAt(c) + Math.floor(c) * g.stride; }
  /** the pose in the world: lifted by heightAt(t) and moved forward by X */
  function worldPose(t, Xw = 0, out = WRL) {
    const J = pose(t, SCR), h = heightAt(t);
    for (const k of JOINTS) { const p = J[k]; set(out[k], p.x + Xw, p.y + h, p.z); }
    out.swingR = J.swingR; out.swingL = J.swingL; out.gam = J.gam; out.gc = J.gc;
    return out;
  }
  return g;
}
