// The picture lessons' cast and body vocabulary on the canvas stage
// (planning/lessons-plan.md §15). The animals come from the scratch lab
// (src/vendor/characters/, never hand-edited); who plays whom, and what a lesson's
// pose or mood means in the lab's poses, is decided here, on the site's side.
//
// Keep TypeScript syntax erasable (no enums/namespaces), like scene-art.ts.

import LAB_CAST from '../../vendor/characters/cast.json';

/** The lesson cast. Ids are what lesson files use in `who:`. */
export type CastId = 'moose' | 'fox' | 'raccoon' | 'coon-cat' | 'puffin' | 'blue-jay';

export interface CastMember {
  /** the name a person reads (alt text) */
  name: string;
  /**
   * The lab character (an id in its lib/roster.js): head, body, colours and size.
   * scripts/sync-characters.mjs reads these ids from this file and copies just those
   * characters into vendor/characters/cast.json, so resync after changing one.
   */
  character: string;
  /** a shirt colour, where the lab's own would match the shopkeeper's */
  shirt?: string;
  /** the lab walk (lib/gait.js GAITS) */
  gait: 'Normal' | 'Brisk' | 'Tired';
  /** size against the stage's customer scale (1), on top of the animal's own height */
  k: number;
  /** where a speech bubble's tail points: this many head radii above the head's centre (ears that stand up need more) */
  lift: number;
  /** the shopkeeper stands behind the counter's cabinet */
  keeper?: boolean;
  /** how much lower than the keeper's floor they stand, in set units (hidden by the cabinet; a tall keeper has to fit under the menu board) */
  sink?: number;
}

/**
 * Who plays whom (2026-12-26): animals found in Maine, all from the lab's roster.
 * The moose keeps the shop; the fox and the raccoon are the two children (Brisk), the
 * Maine coon is the woman. The puffin and the blue jay are extra customers in the order drills.
 */
export const CAST: Record<CastId, CastMember> = {
  moose: { name: 'the moose', character: 'deer-moose', gait: 'Normal', k: 0.8, lift: 1.3, keeper: true, sink: 90 },
  fox: { name: 'the fox', character: 'foxes-red-fox', gait: 'Brisk', k: 0.88, lift: 1.6 },
  raccoon: { name: 'the raccoon', character: 'raccoons-northern-raccoon', gait: 'Brisk', k: 0.88, lift: 1.35 },
  'coon-cat': { name: 'the Maine coon', character: 'cats-maine-coon', gait: 'Normal', k: 0.9, lift: 1.7, shirt: 'hsl(44 74% 64%)' },
  puffin: { name: 'the puffin', character: 'waterbirds-atlantic-puffin', gait: 'Brisk', k: 1, lift: 1.25 },
  'blue-jay': { name: 'the blue jay', character: 'songbirds-blue-jay', gait: 'Brisk', k: 1, lift: 1.6 },
};
export const CAST_IDS = Object.keys(CAST) as CastId[];
export const KEEPER_ID: CastId = 'moose';

/** a cast member's lab data (lib/species.js makeIndividual takes it) */
export function labCharacter(c: CastMember): any {
  const sp = (LAB_CAST as Record<string, any>)[c.character];
  if (!sp) throw new Error(`stage: "${c.character}" is not in vendor/characters/cast.json; run npm run sync-characters`);
  return c.shirt ? { ...sp, head: { ...sp.head, shirt: c.shirt } } : sp;
}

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
