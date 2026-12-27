// The picture lessons' cast and body vocabulary on the canvas stage
// (planning/lessons-plan.md §15). The animals come from the scratch lab
// (src/vendor/characters/, never hand-edited); who plays whom, how each is customised
// (README.md in this folder; customise.ts does the merging), and what a lesson's
// pose or mood means in the lab's poses, is decided here, on the site's side.
//
// Keep TypeScript syntax erasable (no enums/namespaces), like scene-art.ts.

/** The lesson cast. Ids are what lesson files use in `who:`. */
export type CastId = 'moose' | 'bun' | 'dutch' | 'lop' | 'angora' | 'puffin';

/** Changes laid over a lab character (customise.ts merges them; README.md explains). All parts are optional. */
export interface Layer {
  /** exact values: the body (lib/gait.js PARAMS: legLen, torso, headR, …) */
  params?: Record<string, number>;
  /** exact values: the head, colours, shirt, tail (lib/head.js; `eyes`, `body` and `build` merge key by key) */
  head?: Record<string, any>;
  /** how far individuals vary; the lessons use the middle */
  ranges?: Record<string, [number, number]>;
  /** multipliers on whatever numbers are there so far, so they fit any animal */
  times?: { params?: Record<string, number>; head?: Record<string, number> };
}

export interface CastMember {
  /** the name a person reads (alt text) */
  name: string;
  /**
   * The lab character (an id in its lib/roster.js): head, body, colours.
   * scripts/sync-characters.mjs reads these ids from this file and copies just those
   * characters into vendor/characters/cast.json, so resync after changing one.
   */
  character: string;
  /** named layers from PRESETS, laid on in order */
  presets?: (keyof typeof PRESETS)[];
  /** this one's own layer, laid on last */
  tweaks?: Layer;
  /** the lab walk (lib/gait.js GAITS) */
  gait: 'Normal' | 'Brisk' | 'Tired';
  /** standing height in set units (900 to the picture), floor to the top of the head, ears and antlers not counted */
  tall: number;
  /** where a speech bubble's tail points: this many head radii above the head's centre (ears that stand up need more) */
  lift: number;
  /** the shopkeeper stands behind the counter's cabinet */
  keeper?: boolean;
  /** how much lower than the keeper's floor they stand, in set units (hidden by the cabinet; a tall keeper has to fit under the menu board) */
  sink?: number;
}

/** Named layers any animal can wear. */
const layers = <K extends string>(o: Record<K, Layer>) => o;
export const PRESETS = layers({
  /** a child: a big head on a short body, stubby legs */
  kid: { times: { params: { legLen: 0.7, torso: 0.82, armLen: 0.92, shW: 0.92, hipW: 0.92, girth: 0.92, headR: 1.08 } } },
});

/** how tall the children stand (the moose is 492) */
const KID = 350;
const shirt = (colour: string): Layer => ({ head: { shirt: colour } });

/**
 * Who plays whom (author, 2026-12-26). The moose keeps the shop; the customers are
 * children: four breeds of rabbit and one puffin. Shirts differ from each other and
 * from the moose's green.
 */
export const CAST: Record<CastId, CastMember> = {
  moose: { name: 'the moose', character: 'deer-moose', gait: 'Normal', tall: 492.2, lift: 1.3, keeper: true, sink: 90 },
  bun: {
    name: 'the pink bunny', character: 'rabbits-bun', presets: ['kid'], gait: 'Brisk', tall: KID, lift: 1.75,
    // a softer pink than the lab's, with rosy ears and cheeks (they are mint there)
    tweaks: { head: { shirt: 'hsl(218 70% 64%)', sat: 62, light: 85, blushC: '#EE9FB0' } },
  },
  dutch: { name: 'the Dutch rabbit', character: 'rabbits-dutch', presets: ['kid'], tweaks: shirt('hsl(4 62% 66%)'), gait: 'Brisk', tall: KID, lift: 1.75 },
  lop: {
    name: 'the lop-eared rabbit', character: 'rabbits-english-lop', presets: ['kid'], gait: 'Brisk', tall: KID, lift: 1.3,
    // eyes a little closer and ears a little narrower than the lab's, so both eyes clear the ears at the three-quarter view (side-on, the far eye is behind an ear)
    // silver-grey with a small white muzzle: the lab's brown coat and white blaze read as a beagle here
    tweaks: { head: { shirt: 'hsl(46 72% 66%)', hue: 232, sat: 14, light: 76, earC: '#A9A6BA', parts: [], muzzle: '#FBF6EA', muzzleW: 0.3 }, times: { head: { eyeSpace: 0.88, earW: 0.85 } } },
  },
  angora: {
    name: 'the woolly rabbit', character: 'rabbits-english-angora', presets: ['kid'], gait: 'Brisk', tall: KID, lift: 1.75,
    // slimmer than the lab's, whose body swallows short crossed arms;
    // curls instead of the lab's pointed locks, which read as a lion's mane at this size
    tweaks: { ranges: { girth: [1, 1.06] }, head: { shirt: 'hsl(284 34% 68%)', earInner: '#EFC4C0', parts: [
      { kind: 'mFur', colour: '#EBE1D6', curl: true, r: 1.02, amp: 0.17, n: 18, tex: ['bleed', 0.2, 0.3, '#D3C5BC', 0.3] },
      { kind: 'mTuft', colour: '#F4EDE4', y: -0.86, n: 5, len: 0.42, spread: 75, w: 0.24 },
    ] } },
  },
  puffin: {
    name: 'the puffin', character: 'waterbirds-atlantic-puffin', presets: ['kid'], gait: 'Brisk', tall: 335, lift: 1.25,
    // a sailor's striped jersey over the white front
    tweaks: { head: { patterns: { torso: ['stripes', 9, 0.4, '#5C86B8', 0.1, 0] } } },
  },
};
export const CAST_IDS = Object.keys(CAST) as CastId[];
export const KEEPER_ID: CastId = 'moose';

/**
 * A lesson file's `pose:` → the lab pose (lib/pose.js, named by look) that acts it.
 * A lab pose the vendored copy doesn't have yet falls back to `stand`.
 */
export const LAB_POSE: Record<string, string> = {
  rest: 'stand',
  wave: 'wave',
  offer: 'reach-out',
  hold: 'hold-close',
  'after-you': 'sweep-aside',
  up: 'arm-up',
  point: 'stand',
};

/**
 * Lab variants the lessons use instead of the lab's default. `sweep-aside`
 * "after you": the forward sweep points toward the person being let ahead
 * (the default sweeps out to the side, away from them at the three-quarter view).
 */
export const LAB_VARIANT: Record<string, string> = {
  'sweep-aside': 'forward',
};

/**
 * The arm each lab pose acts with, from the lab (lib/pose.js, default variants;
 * R is nearest the camera at the three-quarter and side views), and whether its
 * hand grips something. A held cone goes in a gripping hand; otherwise the
 * other arm takes the lab's held-arm (`HOLD_ARM`) and the cone goes there.
 */
export const POSE_ARM: Record<string, { arm: 'R' | 'L'; grips: boolean }> = {
  'hold-close': { arm: 'R', grips: true },
  'reach-out': { arm: 'L', grips: true },
  'arm-up': { arm: 'R', grips: true },
  wave: { arm: 'R', grips: false },
  'sweep-aside': { arm: 'R', grips: false },
};

/**
 * Moods no longer change faces: every face is neutral unless a framed line is
 * being spoken by its subject (§15, "Frame faces"). The two moods that carried a
 * story beat (a wrong cone, an order the keeper didn't catch) move to the body.
 * All other moods (happy, joy, calm, think) stand plainly; `look:` still turns
 * the head. Interim, pending the author's mood decision (§15).
 */
export const MOOD_POSE: Record<string, string> = {
  sad: 'slump',
  puzzled: 'lean-in',
};
