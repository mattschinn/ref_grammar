/* lib/pose.js — standing poses: body language for the figure, drawn a few
   drawings at a time.

   Kinematics only (no canvas, no DOM). A pose is a short list of DRAWINGS
   (keyframes) meant to be shown one after another at 6–12 fps with no
   tweening, like held cels. Each drawing sets joint angles for a figure that
   stands still: the arms, a shoulder shrug, the lean, a twist of the chest,
   the head's tilt and nod, a bend at the knees. makePoser() turns a drawing
   into the same joint set lib/gait.js writes ({ pelvis, hipR, …, head }), so
   lib/figure.js draws it unchanged.

   Poses are named by how they look (stand, arms-crossed, hip-and-pump, shrug,
   jostle, wave, reach-out, hold-close, arm-up, sweep-aside, slump, lean-in),
   never by what they mean. Each pose comes in a few VARIANTS (how
   big the shrug is, how high the fist pumps, …) so a user can pick one; a
   variant lists its drawings and how long each is held (its `play`).
   SEQUENCES string poses into short scenes, each beat with the face it wears
   (lib/face.js), and sequence() flattens one into ticks for a frame rate.

   Coordinates as in lib/gait.js: x forward, y up, z = the figure's right.
   Units are world px; angles in degrees.

   Usage:
     const poser = makePoser({ ...DEFAULTS, ...BODIES.Chubby });
     const J = poser.pose(POSES.shrug.variants.big.frames[1]);   // reused object
     const ticks = sequence("shrug", { shrug: "big" }, 8);       // 8 fps
     ticks[i] → { drawing, key, pose, variant, beat, expression, faceT }
     carry(gait.worldPose(t, X), gait.params, "R");             // walk with the right arm held (see CARRY)  */

const D2R = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;

/* The joints a pose writes: lib/gait.js's JOINTS, plus a fingertip per hand
   (tipR, tipL) for hand shapes that need a direction (an open palm). */
export const POSE_JOINTS = ["pelvis", "hipR", "kneeR", "ankleR", "heelR", "toeR", "hipL", "kneeL", "ankleL", "heelL", "toeL",
  "base", "chest", "shR", "elbowR", "handR", "shL", "elbowL", "handL", "neck", "head", "tipR", "tipL"];

/* ---------------------------------------------------------------------------
   A DRAWING. Every field is optional; missing ones take these defaults.
     R, L      the arms (the figure's right and left):
               up   [flex, abd]  upper-arm direction: flex swings it forward
                    from hanging (90 = straight ahead, 180 = straight up),
                    abd swings it out to its own side (negative = across);
               fore [flex, abd]  forearm direction, the same way, in the body
                    frame (not relative to the upper arm);
               reach             forearm length × (a little cartoon stretch);
               hand "mitt" | "fist" | "palm" (see lib/figure.js);
               palm [flex, abd]  where an open palm's fingers point;
               lift              this shoulder raised (world px)
     shrug     both shoulders raised (world px); the head sinks by nearly as much (the shoulders hide under a big head, so the sink is what shows)
     lean      chest tipped forward (deg);  side  tipped to its right (deg)
     twist     chest turned toward its right (deg)
     tilt      head tipped toward its right shoulder (deg)
     nod       head tipped down (deg)
     knees     bend at the knees (deg): the body sinks
--------------------------------------------------------------------------- */
const ARM0 = { up: [4, 16], fore: [10, 12], reach: 1, hand: "mitt", palm: null, lift: 0 };
const BODY0 = { shrug: 0, lean: 0, side: 0, twist: 0, tilt: 0, nod: 0, knees: 0 };
const arm = (o = {}) => ({ ...ARM0, ...o });
/** a full drawing from a partial one */
export function drawing(o = {}) { return { ...BODY0, ...o, R: arm(o.R), L: arm(o.L) }; }

/** a breakdown drawing a fraction u of the way from a to b (angles blended;
    the hand shape is the nearer one's) */
export function between(a, b, u) {
  const mixArm = (p, q) => ({
    up: [lerp(p.up[0], q.up[0], u), lerp(p.up[1], q.up[1], u)],
    fore: [lerp(p.fore[0], q.fore[0], u), lerp(p.fore[1], q.fore[1], u)],
    reach: lerp(p.reach, q.reach, u), hand: u < 0.5 ? p.hand : q.hand,
    palm: u < 0.5 ? p.palm : q.palm, lift: lerp(p.lift, q.lift, u),
  });
  const o = { R: mixArm(a.R, b.R), L: mixArm(a.L, b.L) };
  for (const k in BODY0) o[k] = lerp(a[k], b[k], u);
  return o;
}

/* ---------------------------------------------------------------------------
   THE POSER. params: lib/gait.js params (proportions: legLen, thighR, footLen,
   torso, hipW, shW, armLen, headR, limbW, girth; stepW sets the stance).
--------------------------------------------------------------------------- */
const set = (p, x, y, z) => { p.x = x; p.y = y; p.z = z; return p; };
export function newPoseJoints() {
  const J = { gc: 0, gam: 0, swingR: 0, swingL: 0, tilt: 0, nod: 0, hands: { R: "mitt", L: "mitt" } };
  for (const k of POSE_JOINTS) J[k] = { x: 0, y: 0, z: 0 };
  return J;
}

export function makePoser(params) {
  const P = params, OUT = newPoseJoints();
  const V = { x: 0, y: 0, z: 0 };
  // rotate a chest-frame vector: side lean (about x), forward lean (about z), twist (about y)
  let cs = 1, ss = 0, cl = 1, sl = 0, ct = 1, st = 0;
  const rot = (x, y, z) => {
    let y1 = y * cs - z * ss, z1 = y * ss + z * cs;                 // side: up → toward +z
    let x2 = x * cl + y1 * sl, y2 = -x * sl + y1 * cl;              // lean: up → toward +x
    V.x = x2 * ct - z1 * st; V.y = y2; V.z = x2 * st + z1 * ct;     // twist: front → toward +z
    return V;
  };
  const dir = (fa, sg) => {                                         // [flex, abd] → unit vector (body frame)
    const f = fa[0] * D2R, a = fa[1] * D2R;
    return rot(Math.sin(f) * Math.cos(a), -Math.cos(f) * Math.cos(a), sg * Math.sin(a));
  };

  /** the joints for drawing d (from drawing()), standing on the ground (y = 0) */
  function pose(d, out = OUT) {
    const J = out;
    cs = Math.cos(d.side * D2R); ss = Math.sin(d.side * D2R);
    cl = Math.cos(d.lean * D2R); sl = Math.sin(d.lean * D2R);
    ct = Math.cos(d.twist * D2R); st = Math.sin(d.twist * D2R);

    // legs: a relaxed stance, toes turned out a little so the feet read from the front
    const Lt = P.legLen * P.thighR, Ls = P.legLen - Lt, Lf = P.footLen, kb = d.knees * D2R, hf = kb * 0.5;
    let low = Infinity;
    for (const sg of [1, -1]) {
      const s = sg > 0 ? "R" : "L", hz = sg * P.hipW, fz = sg * (P.hipW + 0.25 * P.stepW);
      set(J["hip" + s], 0, 0, hz);
      const knee = set(J["knee" + s], Math.sin(hf) * Lt, -Math.cos(hf) * Lt, lerp(hz, fz, 0.5));
      const ank = set(J["ankle" + s], knee.x + Math.sin(hf - kb) * Ls, knee.y - Math.cos(hf - kb) * Ls, fz);
      const out = 14 * D2R, fx = Math.cos(out), fzd = sg * Math.sin(out), sole = Lf * 0.22;
      set(J["heel" + s], ank.x - fx * Lf * 0.28, ank.y - sole, ank.z - fzd * Lf * 0.28);
      set(J["toe" + s], ank.x + fx * Lf * 0.80, ank.y - sole, ank.z + fzd * Lf * 0.80);
      low = Math.min(low, ank.y - sole);
    }
    set(J.pelvis, 0, 0, 0);

    // spine
    const base = set(J.base, 0, P.torso * 0.06, 0);
    let r = rot(0, P.torso, 0);
    const chest = set(J.chest, base.x + r.x, base.y + r.y, base.z + r.z);
    for (const sg of [1, -1]) {
      const s = sg > 0 ? "R" : "L", A = d[s];
      r = rot(0, -P.torso * 0.12 + d.shrug + A.lift, sg * P.shW);
      const sh = set(J["sh" + s], chest.x + r.x, chest.y + r.y, chest.z + r.z);
      const Lu = P.armLen * 0.52, Lfa = P.armLen * 0.48 * A.reach;
      r = dir(A.up, sg);
      const el = set(J["elbow" + s], sh.x + r.x * Lu, sh.y + r.y * Lu, sh.z + r.z * Lu);
      r = dir(A.fore, sg);
      const hd = set(J["hand" + s], el.x + r.x * Lfa, el.y + r.y * Lfa, el.z + r.z * Lfa);
      r = dir(A.palm || A.fore, sg);
      const tl = P.limbW * 0.9;
      set(J["tip" + s], hd.x + r.x * tl, hd.y + r.y * tl, hd.z + r.z * tl);
      J.hands[s] = A.hand;
    }
    // head: on the neck, sinking into a shrug, tipped by tilt and nod
    r = rot(0, P.torso * 0.04 - d.shrug * 0.9, 0);
    const neck = set(J.neck, chest.x + r.x, chest.y + r.y, chest.z + r.z);
    const hdist = P.headR * 0.78 + P.limbW * 0.25 + (P.neck || 0), ti = d.tilt * D2R, no = d.nod * D2R;
    r = rot(Math.sin(no) * Math.cos(ti) * 0.5, Math.cos(no) * Math.cos(ti), Math.sin(ti) * 0.6);
    const n = Math.hypot(r.x, r.y, r.z) || 1;
    set(J.head, neck.x + (r.x / n) * hdist, neck.y + (r.y / n) * hdist, neck.z + (r.z / n) * hdist);

    // stand on the floor
    for (const k of POSE_JOINTS) J[k].y -= low;
    J.gc = d.twist * D2R; J.gam = 0; J.tilt = d.tilt; J.nod = d.nod;
    return J;
  }
  return { params: P, pose };
}

/** the head's on-screen tilt in degrees (lib/head.js's `tilt`, + = clockwise)
    for a pose's tilt seen from a camera at orbit phi (lib/figure.js view):
    facing the camera (phi = 90°), the figure's right is the viewer's left. */
export function screenTilt(J, phi) { return -J.tilt * Math.sin(phi); }

/* ---------------------------------------------------------------------------
   CARRY: hold one arm still on a moving figure. lib/gait.js's walk swings
   both arms; a figure carrying something needs one arm held. carry()
   overwrites one arm's elbow, hand and fingertip in an existing joint set
   (from gait's worldPose(), or from a poser) with a held arm, posed in that
   joint set's own chest frame (taken from its base → chest line and its
   shoulders, so it leans and turns with the walk), and sets that hand's
   shape in J.hands. A gait joint set has neither fingertips nor hands: both
   are added to J (J.tipR / J.tipL, J.hands = { R, L }); project with
   POSE_JOINTS so the fingertip is kept, and pass hands: J.hands to
   drawFigure. Call it after every worldPose() (which rewrites the arms).
     J        the joint set (changed in place, and returned)
     params   the body's params (armLen, limbW): the ones the walk or poser used
     side     "R" (the figure's right: nearest the camera at the usual
              orbits, 29°–90°) or "L"
     armSpec  an arm as in a drawing ({ up, fore, reach, hand, palm });
              missing fields as in drawing(); default HOLD_ARM (a fist held
              up at chest height)
   The prop goes at J["hand" + side]; J["tip" + side] is a point a little
   beyond it along the forearm (or the palm), for its direction.
--------------------------------------------------------------------------- */
export function carry(J, params, side = "R", armSpec = HOLD_ARM) {
  const A = { ...ARM0, ...armSpec }, sg = side === "L" ? -1 : 1;
  const sh = J["sh" + side], shO = J["sh" + (side === "L" ? "R" : "L")], base = J.base, chest = J.chest;
  // chest frame: u (up), r (toward the figure's right), f (forward) = u × r
  let ux = chest.x - base.x, uy = chest.y - base.y, uz = chest.z - base.z;
  let n = Math.hypot(ux, uy, uz) || 1; ux /= n; uy /= n; uz /= n;
  let rx = (sh.x - shO.x) * sg, ry = (sh.y - shO.y) * sg, rz = (sh.z - shO.z) * sg;
  const k = rx * ux + ry * uy + rz * uz; rx -= k * ux; ry -= k * uy; rz -= k * uz;
  n = Math.hypot(rx, ry, rz);
  if (n < 1e-6) { rx = 0; ry = 0; rz = 1; } else { rx /= n; ry /= n; rz /= n; }
  const fx = uy * rz - uz * ry, fy = uz * rx - ux * rz, fz = ux * ry - uy * rx;
  const put = (p, from, fa, len) => {                                // from + len × [flex, abd] in the chest frame
    const f = fa[0] * D2R, a = fa[1] * D2R;
    const cf = Math.sin(f) * Math.cos(a), cu = -Math.cos(f) * Math.cos(a), cr = sg * Math.sin(a);
    p.x = from.x + (fx * cf + ux * cu + rx * cr) * len;
    p.y = from.y + (fy * cf + uy * cu + ry * cr) * len;
    p.z = from.z + (fz * cf + uz * cu + rz * cr) * len;
    return p;
  };
  const el = put(J["elbow" + side], sh, A.up, params.armLen * 0.52);
  const hd = put(J["hand" + side], el, A.fore, params.armLen * 0.48 * A.reach);
  const tk = "tip" + side, os = side === "L" ? "R" : "L", ot = "tip" + os, oh = J["hand" + os];
  if (!J[tk]) J[tk] = { x: 0, y: 0, z: 0 };
  put(J[tk], hd, A.palm || A.fore, params.limbW * 0.9);
  if (!J.hands) J.hands = { R: "mitt", L: "mitt" };
  J.hands[side] = A.hand;
  // the other fingertip: kept if that hand is an open palm (a poser's), else parked on its hand so projecting POSE_JOINTS works
  if (!J[ot]) J[ot] = { x: oh.x, y: oh.y, z: oh.z };
  else if (J.hands[os] !== "palm") { J[ot].x = oh.x; J[ot].y = oh.y; J[ot].z = oh.z; }
  return J;
}

/* ---------------------------------------------------------------------------
   THE POSES. Angles are tuned for the Chubby body (lib/gait.js BODIES) seen
   from the front or a three-quarter view; other bodies take them too.
   play: [[drawing index, hold], …]; hold is a number of ticks, or "1.2s".
--------------------------------------------------------------------------- */
const HANG = { up: [4, 16], fore: [10, 12] };                          // relaxed, clear of the belly
const HANG_OUT = { up: [6, 24], fore: [14, 22] };

const stand = drawing({ R: HANG, L: HANG });

/* arms crossed: elbows forward at the sides, the forearms stacked across the
   chest (a cartoon stretch lets them reach): the figure's right forearm lower
   and in front, the left one higher, just under the chin. hand: "fist" shows
   the fists at the far elbows, "tucked" hides them. elbowsIn: the elbows
   hang near the sides and the forearms lie close across the chest, so the
   arms don't jut forward when the figure is seen from the side. */
function crossed({ tilt = 6, nod = 4, lean = 0, hand = "fist", elbowsIn = false } = {}) {
  return drawing({
    R: elbowsIn ? { up: [38, -6], fore: [78, -74], reach: 1.3, hand } : { up: [62, -12], fore: [84, -66], reach: 1.45, hand },
    L: elbowsIn ? { up: [50, -8], fore: [86, -84], reach: 1.25, hand } : { up: [80, -14], fore: [94, -78], reach: 1.4, hand },
    tilt, nod, lean, shrug: 0.5,
  });
}

/* the back hand on the hip, elbow out; the front (right) arm pumps a fist.
   The fist stays out beside the head: a big head hides anything raised in
   front of the shoulders. */
const HIP = { up: [-14, 58], fore: [12, -48], hand: "fist" };
function pump(cock, fistUp, fistDown) {
  const R = (a) => ({ up: a[0], fore: a[1], reach: a[2] ?? 1, hand: "fist" });
  return {
    cock: drawing({ L: HIP, R: R(cock), shrug: 0.5 }),
    up: drawing({ L: HIP, R: R(fistUp), lean: -2, shrug: 1.5, nod: -3 }),
    down: drawing({ L: HIP, R: R(fistDown), lean: 3, knees: 6, nod: 4 }),
  };
}

/* the shrug: elbows in at the sides, forearms up and out, palms up, shoulders
   hiked so the head sinks; s scales it. The fall: arms and head drop a little. */
function shrugs({ s = 1, tilt = 0, drop = true } = {}) {
  const A = { up: [lerp(4, 6, s), lerp(16, 12, s)], fore: [lerp(10, 155, s), lerp(12, 45, s)], hand: "palm", palm: [lerp(10, 95, s), lerp(12, 75, s)] };
  const top = drawing({ R: A, L: A, shrug: 7 * s, tilt, nod: -2 });
  const half = between(stand, top, 0.5);
  const fall = between(top, stand, drop ? 0.3 : 0.1);
  fall.nod = drop ? 7 : 2; fall.knees = drop ? 5 : 0; fall.tilt = tilt * 1.2;
  return { half, top, fall };
}

/* the held arm: the upper arm hangs a little forward and out, the forearm
   comes up forward and out, so the fist sits at chest height just clear of
   the belly and outside the head's silhouette: something held upright in
   it (a cone) shows from the front, a three-quarter view and the side.
   carry() uses it by default. */
export const HOLD_ARM = Object.freeze({ up: [28, 24], fore: [140, 30], reach: 1.15, hand: "fist" });

/* wave drawings: the forearm rocks out and in, palm open, fingers up.
   high: the elbow out at shoulder height and a little back, so the hand is
   beside the head and clear of it from the three-quarter view and the
   side (flex past 180 swings an arm up and back). small: the elbow low and
   out, the hand at shoulder height. */
function waves(high = true) {
  const body = { L: HANG, tilt: -3, nod: -2 };
  const W = (up, reach) => (fore, palm) => ({ up, fore, reach, hand: "palm", palm });
  const A = high ? W([236, 76], 1.3) : W([14, 62], 1.05);
  const f = high
    ? [[[189, 46], [195, 54]], [[187, 28], [191, 32]], [[184, 10], [186, 6]]]
    : [[[128, 62], [140, 66]], [[138, 40], [150, 40]], [[146, 18], [160, 14]]];
  const [out, mid, inn] = f.map(([fore, palm], i) => drawing({ R: A(fore, palm), ...body, tilt: i === 2 ? -2 : -3 }));
  // on the way up: the arm out to the side, the hand coming up
  const rise = drawing({ R: { up: high ? [10, 66] : [8, 40], fore: high ? [70, 70] : [60, 56], hand: "palm", palm: high ? [96, 70] : [80, 60] }, L: HANG, tilt: -1 });
  return { out, mid, inn, rise };
}

export const POSES = {
  stand: {
    label: "Stand",
    variants: {
      relaxed: { label: "arms at the sides", frames: [stand], play: [[0, 1]] },
      loose: { label: "arms a little out", frames: [drawing({ R: HANG_OUT, L: HANG_OUT })], play: [[0, 1]] },
    },
  },
  "arms-crossed": {
    label: "Arms crossed",
    variants: (() => {
      // a breakdown on the way in, the pose, then the head tips a little further (a second thought)
      const v = (label, o, o2) => {
        const a = crossed(o), b = crossed({ ...o, ...o2 });
        return { label, frames: [between(stand, a, 0.55), a, b], play: [[0, 1], [1, "1.2s"], [2, "1.1s"]] };
      };
      return {
        fists: v("fists showing, small tilt", { tilt: 6, nod: 3 }, { tilt: 9, nod: 5 }),
        tucked: v("hands tucked, small tilt", { tilt: 6, nod: 3, hand: "tucked" }, { tilt: 9, nod: 5, hand: "tucked" }),
        tipped: v("fists showing, head well over", { tilt: 12, nod: 7, lean: 2 }, { tilt: 17, nod: 10, lean: 3 }),
        // a side view shrinks a head tilt on screen (by sin of the orbit), so this one tips a little more
        "elbows-in": v("elbows in, forearms close; reads from the side", { tilt: 10, nod: 4, elbowsIn: true }, { tilt: 14, nod: 6, elbowsIn: true }),
      };
    })(),
  },
  "hip-and-pump": {
    label: "Hip and pump",
    variants: (() => {
      // wind-up, then (fist up, fist down) × times, then the fist held down
      const v = (label, p, times) => {
        const play = [[0, 1]];
        for (let i = 0; i < times; i++) play.push([1, 1], [2, 1]);
        play.push([2, "1.3s"]);
        return { label, frames: [p.cock, p.up, p.down], play };
      };
      // [upper arm, forearm, reach] for the wind-up, the fist up and the fist pulled down
      const side = pump([[10, 60], [120, 10]], [[30, 85], [175, 5], 1.35], [[-25, 8], [95, 0], 1.15]);
      const high = pump([[60, 55], [150, 25], 1.1], [[150, 50], [160, 38], 1.3], [[-20, 10], [92, 0], 1.15]);
      return {
        side: v("fist beside the head, twice", side, 2),
        high: v("fist up high, twice", high, 2),
        once: v("fist up high, once", high, 1),
      };
    })(),
  },
  shrug: {
    label: "Shrug",
    variants: (() => {
      const v = (label, o) => { const s = shrugs(o); return { label, frames: [s.half, s.top, s.fall], play: [[0, 1], [1, "1.4s"], [2, "0.9s"]] }; };
      return {
        big: v("big, then a drop", { s: 1, tilt: 0 }),
        tilted: v("big, head tilted, drop", { s: 1, tilt: 10 }),
        small: v("small, no drop", { s: 0.65, tilt: 0, drop: false }),
      };
    })(),
  },
  jostle: {
    label: "Jostle",
    /* A quiet, pleased little bounce: both arms lift a touch and settle,
       slowly (each drawing held a quarter second, so a bounce takes about a
       second at any frame rate), and the head all but still: at most a
       one- or two-degree tilt. Bounce drawings: settled (a hair below the
       stand), halfway, lifted; a bounce is halfway, lifted, halfway, settled.
       Also a slight nod with the arms still, and one slow arc of the front
       arm. */
    variants: (() => {
      const HOLD = "0.25s";
      const lifted = (k) => ({ up: [4 + 6 * k, 16 + 12 * k], fore: [10 + 28 * k, 12 + 26 * k] });   // k: how far; out as much as forward, so it shows from any side
      // inPhase: both arms together; else they take turns. lift: shoulder lift on the lift; tilt: the head's tilt (deg)
      // knees: the settle at the bottom of a bounce (0 keeps the whole figure, head included, still)
      const bounce = ({ k = 1, lift = 0.8, tilt = 0, inPhase = true, times = 3, knees = 1.5 }) => {
        const settled = drawing({ R: lifted(0), L: lifted(0), knees });
        const up = inPhase
          ? drawing({ R: lifted(k), L: lifted(k), shrug: lift, tilt })
          : drawing({ R: lifted(k), L: lifted(0.15), shrug: lift * 0.5, tilt });
        const up2 = inPhase ? up : drawing({ R: lifted(0.15), L: lifted(k), shrug: lift * 0.5, tilt: -tilt });
        const frames = [settled, between(settled, up, 0.5), up];
        if (!inPhase) frames.push(between(settled, up2, 0.5), up2);
        const play = [];
        for (let i = 0; i < times; i++) {
          const top = inPhase || i % 2 === 0 ? 2 : 4, mid = top - 1;
          play.push([mid, HOLD], [top, HOLD], [mid, HOLD], [0, HOLD]);
        }
        play.push([0, "0.4s"]);
        return { frames, play };
      };
      return {
        // the default: only the arms move (no shoulder lift, no settle, no tilt), so the head stays exactly still
        "tiny-once": { label: "both arms, tiny, once, head still", ...bounce({ k: 0.55, lift: 0, tilt: 0, times: 1, knees: 0 }) },
        small: { label: "both arms, small and slow, faint tilt", ...bounce({ k: 1, lift: 1.2, tilt: 1.5 }) },
        tiny: { label: "both arms, tiny, head still, twice", ...bounce({ k: 0.55, lift: 0.5, tilt: 0, times: 2 }) },
        nod: (() => {
          // a slight nod: the head dips and comes back once; the arms stay put
          const rest = drawing({ R: lifted(0), L: lifted(0) });
          const dip = drawing({ R: lifted(0.05), L: lifted(0.05), nod: 10, tilt: 1 });
          return { label: "a slight nod, arms still", frames: [rest, between(rest, dip, 0.5), dip], play: [[1, HOLD], [2, "0.5s"], [1, HOLD], [0, "0.6s"]] };
        })(),
        swing: (() => {
          // the front arm swings out and forward in one slow arc and comes back; the other arm and the head stay put
          const rest = drawing({ R: lifted(0), L: lifted(0) });
          const peak = drawing({ R: { up: [16, 36], fore: [34, 36] }, L: lifted(0), tilt: 1 });
          const frames = [rest, between(rest, peak, 0.35), between(rest, peak, 0.75), peak];
          return { label: "one slow arc of the front arm", frames, play: [[1, HOLD], [2, HOLD], [3, "0.5s"], [2, HOLD], [1, HOLD], [0, "0.5s"]] };
        })(),
      };
    })(),
  },
  wave: {
    label: "Wave",
    /* The front (right) hand up beside the head, out to the side, palm open,
       fingers up; the forearm rocks out and in a few times, then the hand
       is held up (the halfway drawing). Drawings: out, halfway, in, and the
       arm on its way up. */
    variants: (() => {
      const v = (label, high, times) => {
        const w = waves(high);
        const play = [[3, 1]];
        for (let i = 0; i < times; i++) play.push([0, 1], [1, 1], [2, 1], [1, 1]);
        play.push([0, 1], [1, "1.1s"]);
        return { label, frames: [w.out, w.mid, w.inn, w.rise], play };
      };
      return {
        high: v("hand beside the head, three waves", true, 3),
        small: v("hand at the shoulder, two waves", false, 2),
        once: v("hand beside the head, one wave", true, 1),
      };
    })(),
  },
  "reach-out": {
    label: "Reach out",
    /* One arm held out forward at chest height, fist closed (holding
       something out); a slight lean and nod after it. By default the back
       (left) arm, a little out to its side: from the three-quarter view it
       reaches clear of the body. The front-arm variants read from the side. */
    variants: (() => {
      // twist: the chest turns a little toward the reach (the right arm's reach crosses to its left)
      // side: which arm reaches; the other hangs
      const v = (label, { up, fore, reach, lean, nod, twist = -12, side = "R" }) => {
        const other = side === "R" ? "L" : "R";
        const out = drawing({ [side]: { up, fore, reach, hand: "fist" }, [other]: HANG, lean, nod, twist, knees: 2 });
        const half = between(stand, out, 0.5);
        const settle = drawing({ [side]: { up: [up[0] - 4, up[1]], fore: [fore[0] - 4, fore[1]], reach, hand: "fist" }, [other]: HANG, lean: lean * 0.8, nod: nod + 2, twist, knees: 2 });
        return { label, frames: [half, out, settle], play: [[0, 1], [1, "0.9s"], [2, "1.2s"]] };
      };
      return {
        // the default: the back (left) arm, forward and a little out, so the fist is clear of the body from a
        // three-quarter view and from the side (the front arm's reach crosses the belly at three-quarters)
        "back-arm": v("back arm out forward, slight lean", { up: [80, 22], fore: [88, 18], reach: 1.3, lean: 6, nod: 4, twist: 10, side: "L" }),
        forward: v("front arm out forward, slight lean (side view)", { up: [80, -14], fore: [86, -20], reach: 1.3, lean: 6, nod: 4 }),
        far: v("front arm well out, more lean", { up: [86, -12], fore: [90, -16], reach: 1.45, lean: 11, nod: 6, twist: -16 }),
        low: v("front arm out low, a short reach", { up: [56, -10], fore: [74, -16], reach: 1.15, lean: 4, nod: 5 }),
      };
    })(),
  },
  "hold-close": {
    label: "Hold close",
    /* The front (right) forearm up, fist at chest height out to the side and
       a little forward (HOLD_ARM), gripping something held upright; the other
       arm hangs. Reads from a three-quarter view and the near-profile camera. */
    variants: (() => {
      const v = (label, R, body, L = HANG) => {
        const held = drawing({ R, L, ...body });
        const look = drawing({ R, L, ...body, nod: (body.nod || 0) + 4, tilt: (body.tilt || 0) + 3 });
        return { label, frames: [between(stand, held, 0.5), held, look], play: [[0, 1], [1, "1.2s"], [2, "1.4s"]] };
      };
      return {
        side: v("fist up at the side, head over it", HOLD_ARM, { tilt: 3, nod: 2 }),
        front: v("fist up a little more in front", { up: [30, 12], fore: [134, 16], reach: 1.15, hand: "fist" }, { tilt: 2, nod: 4 }),
        "both-low": v("fist up at the side, other hand loose", HOLD_ARM, { tilt: 2, nod: 1 }, HANG_OUT),
      };
    })(),
  },
  "arm-up": {
    label: "Arm up",
    /* The front (right) arm raised high and out, fist closed (holding
       something up); a dip at the knees first, then the body straightens.
       Drawings: dip (arm on its way), up. */
    variants: (() => {
      // the dip: the arm out to the side on its way up, fist already closed
      const v = (label, upArm, { dip = 6, lift = 1.5, L = HANG } = {}) => {
        const rise = drawing({ R: { up: [10, 70], fore: [96, 72], reach: 1.1, hand: "fist" }, L, knees: dip, nod: 4, lean: 2 });
        const up = drawing({ R: { ...upArm, hand: "fist" }, L, lean: -3, shrug: lift, nod: -4, tilt: -2 });
        return { label, frames: [rise, up], play: [[0, 2], [1, "1.6s"]] };
      };
      // high: up, out and a little back (flex past 180), so the fist clears the head from the three-quarter view and the side
      const HIGH = { up: [214, 60], fore: [200, 34], reach: 1.45 };
      return {
        high: v("fist high and out", HIGH),
        side: v("fist up beside the head", { up: [34, 84], fore: [174, 8], reach: 1.35 }, { dip: 4 }),
        "both-out": v("fist high, other arm out", HIGH, { L: HANG_OUT, dip: 8 }),
      };
    })(),
  },
  "sweep-aside": {
    label: "Sweep aside",
    /* The front (right) arm starts low across the front, sweeps out to the
       side and a little forward, palm up and open; the body gives a small
       bow (lean + nod) and holds it. Drawings: start, sweep, held. */
    variants: (() => {
      const v = (label, out, { lean = 8, nod = 10 } = {}) => {
        const start = drawing({ R: { up: [28, -6], fore: [52, -26], hand: "palm", palm: [60, -30] }, L: HANG, nod: 3 });
        const sweep = drawing({ R: { ...out, hand: "palm" }, L: HANG, lean: lean * 0.5, nod: nod * 0.5 });
        const held = drawing({ R: { ...out, hand: "palm" }, L: HANG, lean, nod, tilt: 3, knees: 2 });
        return { label, frames: [start, sweep, held], play: [[0, 1], [1, 1], [2, "1.6s"]] };
      };
      return {
        out: v("arm out to the side, small bow", { up: [36, 58], fore: [62, 70], reach: 1.15, palm: [66, 84] }),
        // for the side view (an arm swept out to the side points at the camera there): forward more than out
        forward: v("arm out forward, small bow (side view)", { up: [66, -6], fore: [80, 4], reach: 1.4, palm: [88, 24] }),
        deep: v("arm out to the side, deeper bow", { up: [36, 58], fore: [62, 70], reach: 1.15, palm: [66, 84] }, { lean: 14, nod: 16 }),
      };
    })(),
  },
  slump: {
    label: "Slump",
    /* Shoulders dropped, the head nodded well down, arms hanging a little
       forward, a little bend at the knees; no raised hands. Drawings: on the
       way down, slumped, a little lower. */
    variants: (() => {
      // the shoulders drop by each arm's lift (a negative shrug would lift the head: it sinks by the shrug)
      const fwd = (s, k) => ({ up: [14 + 4 * s, 10], fore: [20 + 6 * s, 8], lift: -2.5 * k * s });
      const v = (label, s) => {
        const down = drawing({ R: fwd(s, 1), L: fwd(s, 1), shrug: 0.8 * s, nod: 26 * s, lean: 9 * s, knees: 6 * s, tilt: 2 * s });
        const lower = drawing({ R: fwd(s, 1.2), L: fwd(s, 1.2), shrug: 1.2 * s, nod: 32 * s, lean: 11 * s, knees: 7 * s, tilt: 3 * s });
        return { label, frames: [between(stand, down, 0.5), down, lower], play: [[0, 1], [1, "0.8s"], [2, "1.4s"]] };
      };
      return {
        deep: v("head well down, knees bent", 1),
        slight: v("head down a little", 0.6),
      };
    })(),
  },
  "lean-in": {
    label: "Lean in",
    /* The head tipped to one side and the chest leaning a little forward,
       arms relaxed at the sides. Drawings: halfway, leaning in, the head
       tipped a little further. */
    variants: (() => {
      const v = (label, { tilt, lean, nod = -2, twist = 0 }) => {
        const inn = drawing({ R: HANG, L: HANG, tilt, lean, nod, twist, knees: 2 });
        const more = drawing({ R: HANG, L: HANG, tilt: tilt * 1.3, lean: lean * 1.1, nod, twist, knees: 2 });
        return { label, frames: [between(stand, inn, 0.5), inn, more], play: [[0, 1], [1, "0.9s"], [2, "1.3s"]] };
      };
      return {
        tilted: v("head tilted, chest forward a little", { tilt: 12, lean: 8 }),
        far: v("head well over, more lean", { tilt: 18, lean: 12, nod: 0 }),
        // tilted toward the camera side's shoulder, for a figure seen from its left
        left: v("head tilted the other way", { tilt: -12, lean: 8 }),
      };
    })(),
  },
};
export const POSE_NAMES = Object.keys(POSES);
export const DEFAULT_VARIANTS = Object.fromEntries(POSE_NAMES.map((n) => [n, Object.keys(POSES[n].variants)[0]]));

/* ---------------------------------------------------------------------------
   SEQUENCES: beats, each a pose (in the chosen variant) and the face it wears.
   A breakdown (halfway drawing) is put in where one beat's last drawing meets
   the next beat's first, unless the beat says `cut: true`.
--------------------------------------------------------------------------- */
export const SEQUENCES = {
  "ponder-resolve": {
    label: "ponder → resolve",
    beats: [
      { pose: "stand", expression: "neutral", hold: "0.8s" },
      { pose: "arms-crossed", expression: "pondering" },
      { pose: "hip-and-pump", expression: "resolute", cut: true },
      { pose: "stand", expression: "neutral", hold: "0.9s" },
    ],
  },
  shrug: {
    label: "shrug",
    beats: [
      { pose: "stand", expression: "neutral", hold: "0.8s" },
      { pose: "shrug", expression: "resigned", cut: true },
      { pose: "stand", expression: "neutral", hold: "0.9s" },
    ],
  },
  jostle: {
    label: "jostle",
    beats: [
      { pose: "stand", expression: "neutral", hold: "0.8s" },
      { pose: "jostle", expression: "content" },
      { pose: "stand", expression: "content", hold: "0.6s" },
      { pose: "stand", expression: "neutral", hold: "0.6s", cut: true },
    ],
  },
  // one pose each, from stand and back: for looking at a pose on its own
  ...Object.fromEntries([
    ["wave", "content"], ["reach-out", "neutral"], ["hold-close", "content"], ["arm-up", "beaming"],
    ["sweep-aside", "content"], ["slump", "resigned"], ["lean-in", "pondering"],
  ].map(([pose, expression]) => [pose, {
    label: pose,
    beats: [
      { pose: "stand", expression: "neutral", hold: "0.8s" },
      { pose, expression },
      { pose: "stand", expression: "neutral", hold: "0.9s" },
    ],
  }])),
};
export const SEQUENCE_NAMES = Object.keys(SEQUENCES);

const ticksOf = (hold, fps) => (typeof hold === "string" ? Math.max(1, Math.round(parseFloat(hold) * fps)) : Math.max(1, hold | 0));

/**
 * Flatten a sequence into ticks at fps. variants: { pose name: variant name }
 * (missing = DEFAULT_VARIANTS). Each tick: { drawing, key (the same for every
 * tick showing the same drawing: cache on it), pose, variant, beat (index),
 * expression, faceT (seconds since this face appeared), label }.
 */
export function sequence(name, variants = {}, fps = 8) {
  const S = SEQUENCES[name] || SEQUENCES[SEQUENCE_NAMES[0]], out = [];
  let prev = null, prevKey = "", face = "", faceStart = 0;
  S.beats.forEach((b, bi) => {
    const vn = variants[b.pose] && POSES[b.pose].variants[variants[b.pose]] ? variants[b.pose] : DEFAULT_VARIANTS[b.pose];
    const V = POSES[b.pose].variants[vn];
    if (b.expression !== face) { face = b.expression; faceStart = out.length; }
    const push = (drawing, key) => out.push({ drawing, key, pose: b.pose, variant: vn, beat: bi, expression: face, faceT: (out.length - faceStart) / fps, label: V.label });
    const play = b.hold ? [[V.play[0][0], b.hold]] : V.play;
    play.forEach(([i, hold], pi) => {
      const d = V.frames[i], key = `${b.pose}/${vn}/${i}`;
      if (pi === 0 && prev && !b.cut && prevKey !== key) push(between(prev, d, 0.5), `${prevKey}>${key}`);
      for (let n = ticksOf(hold, fps); n > 0; n--) push(d, key);
      prev = d; prevKey = key;
    });
  });
  return out;
}
