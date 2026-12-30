// The picture lessons' cast and body vocabulary on the canvas stage
// (planning/lessons-plan.md §15). The animals come from the scratch lab
// (src/vendor/characters/, never hand-edited); who plays whom, how each is customised
// (README.md in this folder; customise.ts does the merging), and what a lesson's
// pose or mood means in the lab's poses, is decided here, on the site's side.
//
// Keep TypeScript syntax erasable (no enums/namespaces), like scene-art.ts.

import type { Face } from './lab-extras';

/** The lesson cast. Ids are what lesson files use in `who:`. */
export type CastId = 'moose' | 'bun' | 'dutch' | 'lop' | 'angora' | 'puffin' | 'hare' | 'hotot' | 'spot' | 'giant' | 'himalayan'
  | 'mama' | 'hare2' | 'hare3' | 'mama2' | 'dutch2';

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
  /** the walk: the lab's (lib/gait.js GAITS) or one of ours (lab-extras.ts), one per customer so nobody walks in step */
  gait: 'Normal' | 'Brisk' | 'Tired' | `site-${'bouncy' | 'marching' | 'rolling' | 'pattering' | 'waddling' | 'loping' | 'dainty' | 'skipping' | 'plodding' | 'strolling'}`;
  /** how far each step carries them beyond what their legs reach (1 = no sliding): lets short legs keep up */
  glide?: number;
  /** standing height in set units (900 to the picture), floor to the top of the head, ears and antlers not counted */
  tall: number;
  /** where a speech bubble's tail points: this many head radii above the head's centre (ears that stand up need more) */
  lift: number;
  /** the shopkeeper stands behind the counter's cabinet */
  keeper?: boolean;
  /** a grown-up who comes along with the children: never a customer in a drill or the mini-game */
  grown?: boolean;
  /** a brother or sister who only comes with the family: never one of the mini-game's customers or a plain customer (KID_IDS), but a child all the same (CHILD_IDS) */
  sibling?: boolean;
  /** whose recordings they speak with, when they have no voice of their own */
  voice?: CastId;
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

const around = (n: number, f: (cos: number, sin: number) => number[][]) => Array.from({ length: n }, (_, i) => f(Math.cos((i / n) * Math.PI * 2), Math.sin((i / n) * Math.PI * 2)));
/**
 * A mother's clothes: a flowered sundress and a shoulder bag. The lab has no skirts or bags,
 * but a figure's tail can carry extra pieces (lib/figure.js, `tail.extra`): capsules at
 * [back, up, sideways] from the hips, in the lab's body units, turned and stacked with the
 * rest of the body. So the skirt is a ring of them, and the bag hangs from its strap.
 */
function sundress(dress: string, flowers: string, bag: string): Record<string, any> {
  const dots = ['dots', 7, 0.42, flowers, 0.1, 0];
  return {
    shirt: dress,
    patterns: { torso: dots, plume0: dots },
    // (the first four are the lab's own rabbit tail)
    tail: {
      len: 5, w: 12, up: 0.6, colour: '#FBF6EA',
      extra: [
        { colour: dress, w: 17, paths: around(8, (c, s) => [[c * 7, 5, s * 8], [c * 17, -21, s * 18]]) },
        { colour: bag, w: 3.4, paths: [[[2, 40, -10], [13, 24, 2], [12, 4, 20]], [[0, 41, -9], [-19, 27, 1], [-13, 4, 20]]] },
        { colour: bag, w: 16, paths: [[[7, -9, 27], [-7, -9, 27]]] },
      ],
    },
  };
}

/**
 * Who plays whom (author, 2026-12-26). The moose keeps the shop; the customers are
 * children: nine breeds of rabbit and one puffin (five more rabbits 2026-12-27, so
 * lessons can vary who comes in). Shirts differ from each other and from the moose's
 * green; heights differ a little, by breed.
 */
export const CAST: Record<CastId, CastMember> = {
  // dressed for work: a green vest over a white button-up, sleeves to the wrist, and a black bow tie.
  // (the bell under his chin is left off: it hung over the tie)
  moose: {
    name: 'the moose', character: 'deer-moose', gait: 'Normal', tall: 492.2, lift: 1.3, keeper: true, sink: 90,
    tweaks: { head: { shirt: 'hsl(140 34% 47%)', beard: null, build: { arm: '#FBF8F1' }, extraParts: [{ kind: 'siteBow', y: 1.2 }] } },
  },
  bun: {
    name: 'the pink bunny', character: 'rabbits-bun', presets: ['kid'], gait: 'site-bouncy', tall: KID, lift: 1.75,
    // a softer pink than the lab's, with rosy ears and cheeks (they are mint there)
    tweaks: { head: { shirt: 'hsl(218 70% 64%)', sat: 62, light: 85, blushC: '#EE9FB0' } },
  },
  dutch: { name: 'the Dutch rabbit', character: 'rabbits-dutch', presets: ['kid'], tweaks: shirt('hsl(4 62% 66%)'), gait: 'site-marching', tall: KID, lift: 1.75 },
  lop: {
    name: 'the lop-eared rabbit', character: 'rabbits-english-lop', presets: ['kid'], gait: 'site-rolling', tall: KID, lift: 1.3,
    // eyes a little closer and ears a little narrower than the lab's, so both eyes clear the ears at the three-quarter view (side-on, the far eye is behind an ear)
    // silver-grey with a small white muzzle: the lab's brown coat and white blaze read as a beagle here
    tweaks: { head: { shirt: 'hsl(46 72% 66%)', hue: 232, sat: 14, light: 76, earC: '#A9A6BA', parts: [], muzzle: '#FBF6EA', muzzleW: 0.3 }, times: { head: { eyeSpace: 0.88, earW: 0.85 } } },
  },
  angora: {
    name: 'the woolly rabbit', character: 'rabbits-english-angora', presets: ['kid'], gait: 'site-pattering', tall: KID, lift: 1.75,
    // slimmer than the lab's, whose body swallows short crossed arms;
    // curls instead of the lab's pointed locks, which read as a lion's mane at this size
    tweaks: { ranges: { girth: [1, 1.06] }, head: { shirt: 'hsl(284 34% 68%)', earInner: '#EFC4C0', parts: [
      { kind: 'mFur', colour: '#EBE1D6', curl: true, r: 1.02, amp: 0.17, n: 18, tex: ['bleed', 0.2, 0.3, '#D3C5BC', 0.3] },
      { kind: 'mTuft', colour: '#F4EDE4', y: -0.86, n: 5, len: 0.42, spread: 75, w: 0.24 },
    ] } },
  },
  puffin: {
    name: 'the puffin', character: 'waterbirds-atlantic-puffin', presets: ['kid'], gait: 'site-waddling', glide: 1.12, tall: 335, lift: 1.25,
    // a sailor's striped jersey over the white front
    tweaks: { head: { patterns: { torso: ['stripes', 9, 0.4, '#5C86B8', 0.1, 0] } } },
  },
  hare: { name: 'the red hare', character: 'rabbits-belgian-hare', presets: ['kid'], tweaks: shirt('hsl(172 42% 56%)'), gait: 'site-loping', tall: 368, lift: 1.85 },
  // big dark eyes for the breed's eyeliner: the lab's drawn rings look like hollow eyes, which only surprise has here
  hotot: { name: 'the white rabbit', character: 'rabbits-blanc-de-hotot', presets: ['kid'], tweaks: { head: { shirt: 'hsl(24 82% 62%)', parts: [], pupil: 0.2 } }, gait: 'site-dainty', tall: 332, lift: 1.7 },
  spot: {
    name: 'the spotted rabbit', character: 'rabbits-english-spot', presets: ['kid'],
    // a smaller, paler butterfly on the nose than the lab's, which reads as a moustache over a smile
    tweaks: { head: { shirt: 'hsl(338 58% 66%)', parts: [
      { kind: 'mOval', both: true, colour: '#645C6C', x: 0.48, y: -0.18, rx: 0.19, ry: 0.21 },
      { kind: 'mOval', both: true, colour: '#8D8493', x: 0.085, y: -0.055, rx: 0.12, ry: 0.085, rot: 24 },
      { kind: 'mSpots', colour: '#645C6C', at: [[0.8, 0.22, 0.08], [-0.8, 0.22, 0.08], [1.15, 0.1, 0.1], [-1.15, 0.1, 0.1]] },
    ] } },
    gait: 'site-skipping', tall: 345, lift: 1.75,
  },
  giant: { name: 'the big sandy rabbit', character: 'rabbits-flemish-giant', presets: ['kid'], tweaks: shirt('hsl(200 50% 48%)'), gait: 'site-plodding', tall: 376, lift: 1.8 },
  himalayan: {
    name: 'the sooty-eared rabbit', character: 'rabbits-himalayan', presets: ['kid'], gait: 'site-strolling', tall: 342, lift: 1.75,
    // the soot stays on the nose, clear of the mouth, so the smile shows
    tweaks: { head: { shirt: 'hsl(250 46% 68%)', parts: [{ kind: 'mOval', colour: '#8A828D', x: 0, y: -0.07, rx: 0.19, ry: 0.15, soft: 0.25 }] } },
  },
  // Two families (author, 2026-12-29). A mother has the coat of her children, a head taller, in
  // grown-up proportions (no `kid`), with a flowered sundress and a shoulder bag. Her children differ
  // from each other by shirt and height. The first child of each family is also a plain customer.
  //   red hares: mama, hare (the eldest), hare2, hare3        Dutch rabbits: mama2, dutch, dutch2
  mama: {
    name: 'the mother rabbit', character: 'rabbits-belgian-hare', gait: 'Normal', tall: 488, lift: 1.85, grown: true,
    tweaks: { head: sundress('hsl(46 84% 68%)', '#FFFDF4', '#4E9A93') },
  },
  hare2: {
    name: 'the middle hare', character: 'rabbits-belgian-hare', presets: ['kid'], gait: 'site-skipping', tall: 322, lift: 1.75, sibling: true, voice: 'hare',
    tweaks: { head: { shirt: 'hsl(334 58% 68%)' }, times: { head: { earLen: 0.88 } } },
  },
  hare3: {
    name: 'the littlest hare', character: 'rabbits-belgian-hare', presets: ['kid'], gait: 'site-pattering', tall: 284, lift: 1.65, sibling: true, voice: 'hare',
    tweaks: { head: { shirt: 'hsl(214 62% 66%)' }, times: { params: { headR: 1.06 }, head: { earLen: 0.76 } } },
  },
  mama2: {
    name: 'the Dutch mother', character: 'rabbits-dutch', gait: 'Normal', tall: 484, lift: 1.75, grown: true,
    tweaks: { head: sundress('hsl(196 50% 62%)', '#FFFDF4', '#E07A62') },
  },
  dutch2: {
    name: 'the little Dutch rabbit', character: 'rabbits-dutch', presets: ['kid'], gait: 'site-skipping', tall: 300, lift: 1.7, sibling: true, voice: 'dutch',
    tweaks: { head: { shirt: 'hsl(46 78% 64%)' }, times: { params: { headR: 1.04 } } },
  },
};
export const CAST_IDS = Object.keys(CAST) as CastId[];
/** every child: whoever can eat an ice cream in a lesson file */
export const CHILD_IDS = CAST_IDS.filter((id) => !CAST[id].keeper && !CAST[id].grown);
/** the children who come on their own: the mini-game's customers (tools/audio-voice.py CUSTOMERS lists the same ones) */
export const KID_IDS = CHILD_IDS.filter((id) => !CAST[id].sibling);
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
  hop: 'happy-hop',
  nod: 'nod-yes',
  shake: 'head-shake',
};
/** Lab poses that go on for as long as the scene is up (a nod that happens once is easily missed). */
export const LOOPING = new Set(['nod-yes', 'head-shake']);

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
 * The two moods with body language: a wrong cone, an order the keeper didn't catch.
 * All other moods stand plainly; `look:` still turns the head.
 */
export const MOOD_POSE: Record<string, string> = {
  sad: 'slump',
  puzzled: 'lean-in',
};

/**
 * A mood's face, when a state gives no `face:` of its own. Every other mood, and no
 * mood at all, is the gentle smile everybody wears at rest (author, 2026-12-27). `think` too: the lab's
 * pondering face, lids down and mouth askew, reads as cross (author, 2026-12-29), so
 * someone choosing looks up, with the dots over their head, and smiles.
 */
export const MOOD_FACE: Record<string, Face> = { sad: 'glum', glee: 'big-smile', joy: 'big-smile', puzzled: 'pondering' };
