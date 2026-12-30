/* word-art/index.js — the registry of picture-dictionary drawings.

   Each theme file (words/<theme>.js) exports { id: def }. A def names the
   dictionary entry it illustrates by slug (src/generated/entries.json), and
   an entry with several senses or readings gets several drawings, ordered by
   `sense`. DOM-free: Node imports this for checks (scripts/word-art-check.mjs). */

import kitchenDrink from "./words/kitchen-drink.js";
import food from "./words/food.js";
import homeHands from "./words/home-hands.js";
import travelWork from "./words/travel-work.js";
import natureTime from "./words/nature-time.js";
import feelings from "./words/feelings.js";
import mind from "./words/mind.js";
import talking from "./words/talking.js";
import soundSize from "./words/sound-size.js";

export const THEMES = {
  "kitchen-drink": kitchenDrink, food, "home-hands": homeHands, "travel-work": travelWork,
  "nature-time": natureTime, feelings, mind, talking, "sound-size": soundSize,
};

export const ART = {};
for (const [theme, defs] of Object.entries(THEMES)) {
  for (const [id, def] of Object.entries(defs)) {
    if (ART[id]) throw new Error(`word-art: drawing id "${id}" is defined in both ${ART[id].theme} and ${theme}`);
    ART[id] = Object.assign(def, { id, theme });
  }
}

const BY_SLUG = {};
for (const def of Object.values(ART)) for (const s of [].concat(def.slug)) (BY_SLUG[s] ||= []).push(def.id);
for (const ids of Object.values(BY_SLUG)) ids.sort((a, b) => (ART[a].sense ?? 0) - (ART[b].sense ?? 0));

/** Drawing ids for a dictionary slug, in sense order ([] if none). */
export function artForSlug(slug) { return BY_SLUG[slug] || []; }
export const ART_BY_SLUG = BY_SLUG;
