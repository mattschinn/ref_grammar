/* word-art/dev-registry.js — the bench's registry: loads each theme file on
   its own, so one theme with a syntax error (mid-edit) doesn't break the
   others. Pages use index.js; the bench and the screenshot tool use this. */

export const THEME_FILES = ["kitchen-drink", "food", "home-hands", "travel-work", "nature-time", "feelings", "mind", "talking", "sound-size"];

export async function loadArt(only = null, bust = "") {
  const ART = {}, errors = [];
  for (const theme of THEME_FILES) {
    if (only && !only.has(theme)) continue;
    try {
      const defs = (await import(`./words/${theme}.js${bust}`)).default;
      for (const [id, def] of Object.entries(defs)) {
        if (ART[id]) { errors.push(`drawing id "${id}" is in both ${ART[id].theme} and ${theme}`); continue; }
        ART[id] = Object.assign(def, { id, theme });
      }
    } catch (e) { errors.push(`theme ${theme} failed to load: ${e && e.message || e}`); }
  }
  return { ART, errors };
}
