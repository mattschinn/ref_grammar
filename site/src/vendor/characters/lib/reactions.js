/* lib/reactions.js — quick reactions for a standing figure: a happy hop, a
   nod, a shake of the head, a big smile and a frown.

   Importing this module adds to the shared tables, so everything that looks a
   pose or a face up by name finds them:
     POSES (lib/pose.js):        "happy-hop", "nod-yes", "head-shake"
     EXPRESSIONS (lib/face.js):  "glum", "delighted"
   Named by how they look, as everywhere in lib/. The hop is meant to be worn
   with the "delighted" face.

   Two extra fields on a drawing, which makePoser() doesn't know about. The
   caller applies them after posing:
     hop    the whole figure is this far off the ground (world px): raise(J, d.hop)
     turn   the head turned by this much more, deg, + = toward the figure's
            right: add turnBy(d) to headTurn()'s psi
   The shadow stays on the ground, which is what makes the hop read.

   Try them: renderers/reactions.html */

import { POSES, DEFAULT_VARIANTS, POSE_JOINTS, drawing, HOLD_ARM } from "./pose.js";
import { EXPRESSIONS } from "./face.js";

/** lift every joint of a posed figure by `hop` */
export function raise(J, hop) {
  if (hop) for (const k of POSE_JOINTS) if (J[k]) J[k].y += hop;
  return J;
}
/** a drawing's extra head turn, in radians */
export const turnBy = (d) => ((d && d.turn) || 0) * Math.PI / 180;

/* mouth corners down, plain dot eyes */
EXPRESSIONS.glum = { label: "Glum", eyes: "dot", brows: null, mouth: { kind: "curve", w: 0.8, curve: -0.15, drop: 0.05 } };
/* a big smile: beaming, but wide */
EXPRESSIONS.delighted = { label: "Delighted", eyes: "ring", brows: null, mouth: { kind: "cup", w: 1.05, d: 0.36 } };

const plus = (o, extra) => ({ ...drawing(o), ...extra });
const HANG = { up: [4, 16], fore: [10, 12] };

/* THE HOP. A dip with the arms back, then up off the ground with the arms
   flung out, twice; then a soft landing, held. `hold`: the right fist stays up
   at chest height, so something held in it rides along. */
function hop({ high = 13, times = 2, hold = false } = {}) {
  const fling = { up: [30, 74], fore: [120, 50], reach: 1.1 }, back = { up: [-14, 26], fore: [4, 24] };
  const R = (a) => (hold ? HOLD_ARM : a);
  const dip = plus({ R: R(back), L: back, knees: 26, lean: 5, nod: 4 }, { hop: 0 });
  const air = plus({ R: R(fling), L: fling, shrug: 1.5, nod: -7, lean: -2 }, { hop: high });
  const land = plus({ R: R({ up: [16, 46], fore: [60, 40] }), L: { up: [16, 46], fore: [60, 40] }, knees: 14, nod: 1 }, { hop: 0 });
  const rest = plus({ R: R(HANG), L: HANG, tilt: 3 }, { hop: 0 });
  const play = [];
  for (let i = 0; i < times; i++) play.push([0, 1], [1, 2]);
  play.push([2, 1], [3, "0.7s"]);
  return { frames: [dip, air, land, rest], play };
}

/* YES: the head dips twice, then rests. NO: the head turns side to side
   twice, chin a little down. Both end level, so they can be looped. */
function nods(deep) {
  const at = (nod) => drawing({ R: HANG, L: HANG, nod });
  return { frames: [at(0), at(deep * 0.5), at(deep), at(-deep * 0.35)], play: [[1, 1], [2, 2], [3, 2], [2, 2], [3, 1], [0, "0.9s"]] };
}
function shakes(far) {
  const at = (turn) => plus({ R: HANG, L: HANG, nod: 4, twist: turn * 0.12 }, { turn });
  return { frames: [at(0), at(far), at(-far)], play: [[1, 2], [0, 1], [2, 2], [0, 1], [1, 2], [0, 1], [2, 2], [0, "0.9s"]] };
}

export const REACTIONS = {
  "happy-hop": {
    label: "Happy hop",
    variants: {
      twice: { label: "two hops, arms flung out", ...hop() },
      once: { label: "one hop", ...hop({ times: 1 }) },
      holding: { label: "two hops, the right fist held up", ...hop({ hold: true }) },
    },
  },
  "nod-yes": { label: "Nod", variants: { clear: { label: "two clear nods", ...nods(24) }, slight: { label: "two small nods", ...nods(13) } } },
  "head-shake": { label: "Head shake", variants: { clear: { label: "side to side, twice", ...shakes(34) }, slight: { label: "a small shake", ...shakes(20) } } },
};
for (const [name, P] of Object.entries(REACTIONS)) {
  POSES[name] = P;
  DEFAULT_VARIANTS[name] = Object.keys(P.variants)[0];
}
