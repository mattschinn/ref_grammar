// Check the word-art registry against the dictionary, and report coverage.
//   node scripts/word-art-check.mjs            # errors exit 1
//   node scripts/word-art-check.mjs --list     # also list entries without art
// build-content.mjs runs the same check on every dev start and build.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ART, ART_BY_SLUG } from "../src/word-art/index.js";

const bare = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}
/** The undrawn entry a lost slug most likely became: near in spelling, or sharing the drawing's English. */
function became(def, slug, entries) {
  const en = (def.en || "").split(/[;,(]/)[0].trim().toLowerCase();
  const score = (e) => distance(bare(slug), bare(e.slug)) - (en && e.shortDef.toLowerCase().includes(en) ? 3 : 0);
  const best = entries.filter((e) => !ART_BY_SLUG[e.slug]).sort((a, b) => score(a) - score(b))[0];
  return best && score(best) <= 1 ? ` — now "${best.slug}"?` : "";
}

/** entries: the dictionary's entry records. errs is empty when every drawing is sound and finds its entry. */
export function checkWordArt(entries) {
  const slugs = new Set(entries.map((e) => e.slug));
  const errs = [];
  for (const d of Object.values(ART)) {
    for (const s of [].concat(d.slug)) if (!slugs.has(s)) errs.push(`${d.theme}.js, ${d.id}: slug "${s}" is not in the dictionary${became(d, s, entries)}`);
    if (typeof d.draw !== "function") errs.push(`${d.id}: no draw()`);
    if (!d.alt) errs.push(`${d.id}: no alt text`);
    for (const a of ["idle", "tap"]) if (d[a] && !(d[a].frames >= 1)) errs.push(`${d.id}: ${a}.frames must be ≥ 1`);
    if (d.idle?.hold && d.idle.hold.length !== d.idle.frames) errs.push(`${d.id}: idle.hold length ≠ frames`);
    if (d.tap?.hold && d.tap.hold.length !== d.tap.frames) errs.push(`${d.id}: tap.hold length ≠ frames`);
  }
  return { errs };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "generated", "entries.json");
  const entries = Object.values(JSON.parse(readFileSync(file, "utf8")));
  const withDef = entries.filter((e) => e.shortDef);
  const covered = withDef.filter((e) => ART_BY_SLUG[e.slug]);
  console.log(`${Object.keys(ART).length} drawings; ${covered.length}/${withDef.length} defined entries illustrated`);
  const byTheme = {};
  for (const d of Object.values(ART)) byTheme[d.theme] = (byTheme[d.theme] || 0) + 1;
  console.log(Object.entries(byTheme).map(([t, n]) => `${t} ${n}`).join(" · "));
  if (process.argv.includes("--list")) console.log("no art: " + withDef.filter((e) => !ART_BY_SLUG[e.slug]).map((e) => e.headword).join(", "));
  const { errs } = checkWordArt(entries);
  if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
}
