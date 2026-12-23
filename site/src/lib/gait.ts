// Procedural walking for the picture lessons, ported from
// scratch-explore-characters/renderers/gait-lab.html (the "Gait Lab").
//
// Same three layers as the lab, reduced to the side view the scenes need:
// 1. Joint curves: normative hip/knee/ankle angles over one gait cycle
//    (Winter 1991; Perry 1992), smoothed into a truncated Fourier series.
// 2. Pelvis and upper body: pelvic rotation and list, a counter-rotating
//    thorax, arms swinging against the legs (Boulic et al. 1990).
// 3. Ground contact: the pelvis sits wherever puts the lowest heel/toe on the
//    floor, and the body advances by whatever keeps the planted foot still.
//    So the bob, the stride length and the speed are all derived, and the
//    feet never slide.
// What's dropped from the lab: the camera, the 3D depth axis (only its effect
// on x/y survives), the plots and the controls.
//
// Coordinates: x forward, y up, origin at the pelvis on the ground line.
// Units are scene units at size 1. Erasable TypeScript only (see scene-art.ts).

const D2R = Math.PI / 180, TAU = Math.PI * 2;
const frac = (t: number) => t - Math.floor(t);
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* -------- 1. normative joint angles, % of the cycle from right heel strike */
const NORM = {
  hip: [[0, 23], [10, 22], [30, 6], [50, -13], [57, -11], [65, 1], [75, 18], [87, 27], [100, 23]],
  knee: [[0, 4], [15, 18], [38, 4], [48, 8], [62, 40], [72, 62], [85, 35], [96, 5], [100, 4]],
  ankle: [[0, 0], [7, -6], [22, 4], [45, 10], [54, 4], [63, -18], [72, -6], [85, 1], [100, 0]],
};
const NH = 6, NS = 256, K = 4; // 4 harmonics reproduce the curves closely (lab default)
function sampleKeys(keys: number[][], t: number) {
  const x = t * 100;
  for (let i = 0; i < keys.length - 1; i++) {
    const [x0, y0] = keys[i], [x1, y1] = keys[i + 1];
    if (x >= x0 && x <= x1) { const u = (x - x0) / (x1 - x0); return y0 + (y1 - y0) * u * u * (3 - 2 * u); }
  }
  return keys[0][1];
}
function fourier(keys: number[][]) {
  const ys: number[] = [];
  for (let i = 0; i < NS; i++) ys.push(sampleKeys(keys, i / NS));
  const a = [0], b = [0];
  const a0 = ys.reduce((s, y) => s + y, 0) / NS;
  for (let k = 1; k <= NH; k++) {
    let ak = 0, bk = 0;
    for (let i = 0; i < NS; i++) { const w = (TAU * k * i) / NS; ak += ys[i] * Math.cos(w); bk += ys[i] * Math.sin(w); }
    a.push((2 * ak) / NS); b.push((2 * bk) / NS);
  }
  return { a0, a, b };
}
const FS = { hip: fourier(NORM.hip), knee: fourier(NORM.knee), ankle: fourier(NORM.ankle) };
function fEval(c: { a0: number; a: number[]; b: number[] }, t: number) {
  let v = c.a0;
  for (let k = 1; k <= K; k++) { const w = TAU * k * t; v += c.a[k] * Math.cos(w) + c.b[k] * Math.sin(w); }
  return v;
}
const HIPM = FS.hip.a0;

/* ------------------------------------------------------------ 2. parameters */
export interface GaitBody {
  legLen: number; thighR: number; footLen: number; torso: number;
  hipW: number; shW: number; armLen: number;
}
export interface GaitStyle {
  cadence: number; // steps per minute
  hipAmp: number; kneeAmp: number; ankleAmp: number;
  pelvRot: number; list: number; lean: number; counter: number;
  armSwing: number; armOff: number; elbow: number; elbowSw: number;
  bounce: number; clear: number;
}
/** The lab's "Normal" preset. */
export const NORMAL: GaitStyle = {
  cadence: 108, hipAmp: 1, kneeAmp: 1, ankleAmp: 1, pelvRot: 5, list: 4, lean: 3, counter: 1,
  armSwing: 18, armOff: 0, elbow: 16, elbowSw: 14, bounce: 0, clear: 0.03,
};
/** The lab's "Brisk" preset, a little bouncier: for children. */
export const BRISK: GaitStyle = { ...NORMAL, cadence: 132, hipAmp: 1.2, kneeAmp: 1.1, armSwing: 30, elbow: 22, elbowSw: 24, lean: 5, bounce: 0.25, pelvRot: 7 };
/** Unhurried and upright: for the shopkeeper and grown-ups. */
export const STROLL: GaitStyle = { ...NORMAL, cadence: 100, hipAmp: 0.95, armSwing: 14, elbow: 12, elbowSw: 10, lean: 1 };

export type P2 = { x: number; y: number };
export interface GaitPose {
  hipR: P2; kneeR: P2; ankleR: P2; heelR: P2; toeR: P2;
  hipL: P2; kneeL: P2; ankleL: P2; heelL: P2; toeL: P2;
  base: P2; chest: P2; neck: P2;
  shR: P2; elbowR: P2; handR: P2;
  shL: P2; elbowL: P2; handL: P2;
  lean: number; // radians, for tilting the torso drawing
}

const sstep = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
/** How "in swing" a leg is at its own phase (toe-off ≈ 62%, heel strike = 100%). */
const swingW = (p: number) => { p = frac(p); return sstep(0.6, 0.67, p) * (1 - sstep(0.93, 0.995, p)); };

/* --------------------------------------------------------- 3. the walker */
export interface Gait {
  /** scene units travelled per gait cycle (two steps) */
  stride: number;
  /** gait cycles per second */
  freq: number;
  /** pose at gait phase t (cycles), plus where the pelvis is */
  at(t: number): { J: GaitPose; h: number; X: number };
  /** the standing pose, for the first and last frame */
  stand(): { J: GaitPose; h: number };
}

export function makeGait(B: GaitBody, S: GaitStyle): Gait {
  const legAngles = (t: number) => {
    t = frac(t);
    return {
      hip: HIPM + S.hipAmp * (fEval(FS.hip, t) - HIPM),
      knee: Math.max(0, S.kneeAmp * fEval(FS.knee, t)),
      ankle: S.ankleAmp * fEval(FS.ankle, t),
    };
  };

  // one leg in the pelvis frame; lift = extra swing flexion from the clearance constraint
  function legFK(J: any, side: 'R' | 'L', hip: P2, a: { hip: number; knee: number; ankle: number }, lift: number) {
    const Lt = B.legLen * B.thighR, Ls = B.legLen - Lt, Lf = B.footLen;
    const th = (a.hip + lift) * D2R, ts = (a.hip - a.knee - 0.6 * lift) * D2R, tf = ts + (a.ankle + 0.7 * lift) * D2R;
    const knee = { x: hip.x + Math.sin(th) * Lt, y: hip.y - Math.cos(th) * Lt };
    const ankle = { x: knee.x + Math.sin(ts) * Ls, y: knee.y - Math.cos(ts) * Ls };
    const fd = { x: Math.cos(tf), y: Math.sin(tf) }, dn = { x: Math.sin(tf), y: -Math.cos(tf) };
    const sole = Lf * 0.22;
    J['hip' + side] = hip; J['knee' + side] = knee; J['ankle' + side] = ankle;
    J['heel' + side] = { x: ankle.x - fd.x * Lf * 0.28 + dn.x * sole, y: ankle.y - fd.y * Lf * 0.28 + dn.y * sole };
    J['toe' + side] = { x: ankle.x + fd.x * Lf * 0.8 + dn.x * sole, y: ankle.y + fd.y * Lf * 0.8 + dn.y * sole };
    return Math.min(J['heel' + side].y, J['toe' + side].y);
  }

  function pose(t: number, standing = false): GaitPose {
    const ph = TAU * t;
    const k = standing ? 0 : 1;
    const gam = k * S.pelvRot * D2R * Math.cos(ph); // pelvic rotation: right hip forward at t = 0
    const bet = k * S.list * D2R * Math.sin(ph + TAU * 0.1); // list: the swing side drops
    const J: any = {};
    const legs = (['R', 'L'] as const).map((side, i) => {
      const sg = i ? -1 : 1, off = i ? 0.5 : 0;
      const hip = { x: sg * B.hipW * Math.sin(gam), y: sg * B.hipW * Math.sin(bet) };
      const a = standing ? { hip: 0, knee: 0, ankle: 0 } : legAngles(t + off);
      const low = legFK(J, side, hip, a, 0);
      return { side, hip, a, low, w: standing ? 0 : swingW(t + off) };
    });
    // toe clearance: when the swinging toe would scuff, bisect for the extra flexion that lifts it
    for (const [i, j] of [[0, 1], [1, 0]]) {
      const L = legs[i];
      if (L.w <= 0.001) continue;
      const need = legs[j].low + S.clear * B.legLen;
      if (L.low >= need) continue;
      let lo = 0, hi = 60;
      for (let n = 0; n < 9; n++) { const m = (lo + hi) / 2; legFK(J, L.side, L.hip, L.a, m) >= need ? (hi = m) : (lo = m); }
      L.low = legFK(J, L.side, L.hip, L.a, hi * L.w);
    }
    J.swingR = legs[0].w; J.swingL = legs[1].w;

    const lean = (standing ? 0 : S.lean) * D2R, gc = -gam * S.counter;
    const base = { x: 0, y: B.torso * 0.06 };
    const chest = { x: base.x + Math.sin(lean) * B.torso, y: base.y + Math.cos(lean) * B.torso };
    const roll = -bet * 0.6;
    J.base = base; J.chest = chest; J.lean = lean;
    J.neck = { x: chest.x, y: chest.y + B.torso * 0.04 };
    for (const [side, sg, off] of [['R', 1, 0], ['L', -1, 0.5]] as const) {
      const sh = { x: chest.x + sg * B.shW * Math.sin(gc), y: chest.y - B.torso * 0.12 + sg * B.shW * Math.sin(roll) };
      const s = standing ? 0 : -Math.cos(TAU * (t + off - 0.04)); // −1 when the same-side leg is forward
      const phi = (S.armOff + S.armSwing * s) * D2R;
      const el = (S.elbow * (standing ? 0.4 : 1) + S.elbowSw * Math.max(0, (s + 1) / 2) * k) * D2R;
      const Lu = B.armLen * 0.52, Lfa = B.armLen * 0.48;
      const elbow = { x: sh.x + Math.sin(phi) * Lu, y: sh.y - Math.cos(phi) * Lu };
      const hand = { x: elbow.x + Math.sin(phi + el) * Lfa, y: elbow.y - Math.cos(phi + el) * Lfa };
      J['sh' + side] = sh; J['elbow' + side] = elbow; J['hand' + side] = hand;
    }
    return J as GaitPose;
  }
  const CONTACTS = ['heelR', 'toeR', 'heelL', 'toeL'] as const;
  const lowest = (J: any) => Math.min(...CONTACTS.map((k) => J[k].y));

  // ground-contact table: pelvis height h(t), and the root travel X(t) that holds the planted foot still
  const NT = 120;
  const eps = Math.max(0.6, B.legLen * 0.012);
  const poses: GaitPose[] = [], h: number[] = [];
  for (let i = 0; i <= NT; i++) { const J = pose(i / NT); poses.push(J); h.push(-lowest(J)); }
  const hMin = Math.min(...h);
  const X = [0];
  for (let i = 0; i < NT; i++) {
    const A: any = poses[i], Bp: any = poses[i + 1];
    const yA = lowest(A);
    let ws = 0, dx = 0;
    for (const k of CONTACTS) {
      const sw = A[k.endsWith('R') ? 'swingR' : 'swingL'];
      const w = Math.exp(-(A[k].y - yA) / eps) * (1 - 0.97 * sw); // a swinging foot is never the anchor
      ws += w; dx += w * (Bp[k].x - A[k].x);
    }
    X.push(X[i] - dx / ws);
  }
  const stride = X[NT];
  const look = (arr: number[], t: number) => { const f = frac(t) * NT, i = Math.floor(f), u = f - i; return lerp(arr[i], arr[Math.min(NT, i + 1)], u); };

  return {
    stride,
    freq: S.cadence / 120,
    at(t: number) {
      const hh = look(h, t);
      return { J: pose(frac(t)), h: hh + S.bounce * (hh - hMin) * 1.6, X: look(X, t) + Math.floor(t) * stride };
    },
    stand() {
      const J = pose(0, true);
      return { J, h: -lowest(J) };
    },
  };
}
