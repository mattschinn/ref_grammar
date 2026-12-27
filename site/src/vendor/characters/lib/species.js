/* lib/species.js — characters as data, in layers. Each layer overrides the one above.

     LOOKS        how it is painted                       (watercolour, graphite, flat)
     BODY_TYPES   the skeleton's proportions and walk     (biped, bird)
     a species    { id, name, kind, type, head, params, ranges, gait }: lib/species-*.js, all in lib/species-all.js
     individual   makeIndividual(species, { seed, set }): exact values inside its ranges

   Everything here is plain JSON: no functions, so an editor can change it, a
   file can store it, and another repo can copy it. ids are permanent.       */

import { DEFAULTS, BODIES, GAITS } from "./gait.js";

export const LOOKS = {
  watercolour: { label: "Watercolour and pencil", pencil: { wash: "water", load: 1.12, edge: 0.95, mottle: 0.95, glaze: 0.45, wWob: 0.8, bleed: 0.75, pool: 0.75, bloom: 0.7 } },
  graphite:    { label: "Graphite only", pencil: { wash: "paper" } },
  flat:        { label: "Flat colour and pencil", pencil: { wash: "colour" } },
};

export const BODY_TYPES = {
  biped: { label: "Biped", params: { ...BODIES.Chubby, look: 0.5 }, gait: "Normal" },
  bird:  { label: "Bird", params: { ...BODIES.Bird, look: 0.55, pelvRot: 8, sway: 5, armOut: 16 }, gait: "Brisk" },
};

/* what may vary between individuals, unless a species says otherwise:
   [low, high], × the species' own value */
export const RANGES = {
  height:   { label: "Height", range: [0.92, 1.08] },
  girth:    { label: "Roundness", range: [0.92, 1.1] },
  headR:    { label: "Head size", range: [0.95, 1.05] },
  eyeSpace: { label: "Eye spacing", range: [0.92, 1.08] },
  cadence:  { label: "Walking pace", range: [0.92, 1.08] },
};

/** what most animal heads share; a species' head spreads it and changes what it needs */
export const FACE = { eyeSpace: 0.54, eyeScale: 1.2, pupil: 0.14, noseShape: 0, noseSize: 1, mouthDrop: 0.45, mouthW: 0.5, blush: 0.09, aspect: 1.14 };

/**
 * A species with an editor's changes laid over it. ov: { head, params, ranges, gait }, each merged
 * key by key (head.eyes, head.body and head.build one level deeper). Returns a new species.
 */
export function withOverrides(sp, ov) {
  if (!ov) return sp;
  const head = { ...sp.head, ...ov.head }; for (const k of ["eyes", "body", "build"]) if (ov.head?.[k]) head[k] = { ...sp.head[k], ...ov.head[k] };
  return { ...sp, head, params: { ...sp.params, ...ov.params }, ranges: { ...sp.ranges, ...ov.ranges }, gait: ov.gait ?? sp.gait };
}

const rand = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
/** the range of one trait for a species */
export const rangeOf = (sp, key) => sp.ranges?.[key] ?? RANGES[key].range;
/**
 * One individual. o: { seed (any string or number: same seed, same individual),
 *   set ({ trait: exact value }, wins over the seed), gait (a GAITS name) }
 * Returns { id, traits, params (for makeGait / makePoser), head (for drawFigure), scale }.
 */
export function makeIndividual(sp, o = {}) {
  const id = sp.id, T = BODY_TYPES[sp.type], traits = {};
  for (const k of Object.keys(RANGES)) { const [a, b] = rangeOf(sp, k); traits[k] = o.set?.[k] ?? (o.seed === undefined ? (a + b) / 2 : a + (b - a) * rand(`${id}/${k}/${o.seed}`)); }
  const params = { ...DEFAULTS, ...T.params, ...GAITS[o.gait ?? sp.gait ?? T.gait], look: T.params.look, ...sp.params };
  params.girth *= traits.girth; params.headR *= traits.headR; params.cadence *= traits.cadence;
  return { id, traits, params, head: { ...sp.head, eyeSpace: (sp.head.eyeSpace ?? 0.5) * traits.eyeSpace }, scale: traits.height };
}
