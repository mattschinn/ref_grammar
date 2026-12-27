/* lib/species-all.js — every character's data in one map, for the editor and the checks.
   A lesson imports lib/roster.js instead, which holds only the ones opted in.

   An id is `${kind}-${slug(name)}` and never changes: a roster refers to it.  */

import { MAMMALS } from "./species-mammals.js";
import { BIRDS } from "./species-birds.js";
import { HERPS } from "./species-herps.js";
import { PRODUCE } from "./species-produce.js";
import { PLANTS } from "./species-plants.js";
import { MISC } from "./species-misc.js";
import { BOWLS } from "./species-bowls.js";
import { AUSTRALIA } from "./species-australia.js";

export const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const SPECIES = {};
for (const part of [MAMMALS, BIRDS, HERPS, PRODUCE, PLANTS, MISC, BOWLS, AUSTRALIA]) for (const [id, sp] of Object.entries(part)) {
  if (SPECIES[id]) throw Error("two species share the id " + id);
  SPECIES[id] = { id, ...sp };
}
/* kinds that have no drawing in lib/cast/ */
export const NEW_KINDS = [
  { id: "goats", name: "Goats", group: "Mammals", blurb: "Bar pupils, beards and opinions." },
  { id: "sheep", name: "Sheep", group: "Mammals", blurb: "Mostly wool; the face says which." },
  { id: "deer", name: "Deer and moose", group: "Mammals", blurb: "Told apart by what grows on top." },
  { id: "aumammals", name: "Australian mammals", group: "Australia", blurb: "Pouches, egg-layers and one dog." },
  { id: "aubirds", name: "Australian birds", group: "Australia", blurb: "Loud, bright, or taller than you." },
  { id: "auherps", name: "Australian reptiles and frogs", group: "Australia", blurb: "Frills, thorns and a mouthful of teeth." },
  { id: "ausea", name: "Australian sea life", group: "Australia", blurb: "From the cool southern reefs, by bowl." },
  { id: "auplants", name: "Bush flowers", group: "Australia", word: "flowers", blurb: "Built for birds, drought and fire." },
];
/* kinds left out for now, and why */
export const BACK_BURNER = { snakes: "No limbs to pose. A glass bowl would suit them later." };
