// Import an animal, then customise it (README.md in this folder).
//
// A cast member (cast.ts) names a lab character and lays changes over it, in order:
//   lab character → each of its `presets` → its own `tweaks`
// Every layer has the same shape (Layer). `params`, `head`, `ranges` and `gait` go
// through the lab's own withOverrides (lib/species.js), so they mean what they mean in
// the lab's editor. `times` multiplies whatever number is there so far, so one preset
// fits any body: a puffin's short legs and a moose's long ones both get shorter.
//
// Apart from cast.ts so that code that only needs the cast's ids doesn't load the lab.
// Keep TypeScript syntax erasable (no enums/namespaces), like scene-art.ts.

import LAB_CAST from '../../vendor/characters/cast.json';
import { DEFAULTS } from '../../vendor/characters/lib/gait.js';
import { BODY_TYPES, withOverrides } from '../../vendor/characters/lib/species.js';
import { PRESETS, type CastMember, type Layer } from './cast';

/** one layer laid over a lab character */
function lay(sp: any, l: Layer): any {
  const out = withOverrides(sp, l);
  if (!l.times) return out;
  // a species only stores the numbers that differ from its body type's
  const base: any = { ...DEFAULTS, ...(BODY_TYPES as any)[sp.type].params, ...out.params };
  const scaled = (from: any, by: Record<string, number> | undefined, what: string) =>
    Object.fromEntries(Object.entries(by ?? {}).map(([key, n]) => {
      if (typeof from[key] !== 'number') throw new Error(`stage: times.${what}.${key}: "${sp.id}" has no such number to multiply`);
      return [key, from[key] * n];
    }));
  return withOverrides(out, { params: scaled(base, l.times.params, 'params'), head: scaled(out.head, l.times.head, 'head') });
}

/** a cast member's finished lab data, for lib/species.js makeIndividual */
export function labCharacter(c: CastMember): any {
  const sp = (LAB_CAST as Record<string, any>)[c.character];
  if (!sp) throw new Error(`stage: "${c.character}" is not in vendor/characters/cast.json; run npm run sync-characters`);
  const out = [...(c.presets ?? []).map((p) => PRESETS[p]), c.tweaks ?? {}].reduce(lay, sp), more = out.head.extraParts;
  // `extraParts`: parts on top of the lab's own list (`parts` replaces it)
  return more ? { ...out, head: { ...out.head, parts: [...(out.head.parts ?? []), ...more], extraParts: undefined } } : out;
}
