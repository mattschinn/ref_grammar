/* lib/roster-format.js — what a roster is: checking one, comparing two, and writing lib/roster.js.
   Shared by the editor page (cast.html), the local server and scripts/export-roster.mjs. No DOM, no files.

     { version: 1, look: "watercolour",
       members: { "goats-saanen": { in: true, params: { legLen: 60 }, ranges: { height: [0.9, 1.1] } }, … } }

   A member holds whether it is in the lesson and only what differs from its species: { head, params,
   ranges, gait }, as withOverrides() in lib/species.js takes them. A member that is out keeps its changes. */

import { PARAMS, GAITS } from "./gait.js";
import { LOOKS, RANGES, withOverrides } from "./species.js";

export const ROSTER_VERSION = 1;
/** the most a roster may weigh, as JSON */
export const MAX_BYTES = 1024 * 1024;
const ID = /^[a-z0-9-]+$/, KEY = /^[A-Za-z][A-Za-z0-9]*$/, TEXT = /^[\w #%.,()+-]{0,80}$/, BANNED = new Set(["constructor", "prototype"]);
const PARAM_KEYS = new Set([...PARAMS.map((p) => p.key), "neck"]), PARTS = ["in", "head", "params", "ranges", "gait"];
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v), own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/* plain data: numbers, true/false, short plain text, and lists or groups of those, with keys sorted */
function plain(v, at, errs, depth = 0) {
  if (typeof v === "number") { if (!Number.isFinite(v) || Math.abs(v) > 1e4) errs.push(`${at} is not a usable number`); return v; }
  if (typeof v === "boolean") return v;
  if (typeof v === "string") { if (!TEXT.test(v)) errs.push(`${at} has characters that are not allowed`); return v; }
  if (depth > 6) { errs.push(`${at} is nested too deeply`); return 0; }
  if (Array.isArray(v)) { if (v.length > 400) { errs.push(`${at} is too long`); return []; } return v.map((x, i) => plain(x, `${at}[${i}]`, errs, depth + 1)); }
  if (isObject(v)) {
    const o = {};
    for (const k of Object.keys(v).sort()) { if (!KEY.test(k) || BANNED.has(k)) { errs.push(`${at} has a name that is not allowed`); continue; } o[k] = plain(v[k], `${at}.${k}`, errs, depth + 1); }
    return o;
  }
  errs.push(`${at} is not plain data`); return 0;
}

/** Check a roster from outside. Returns { roster (tidied: sorted, nothing empty), errors: [text, …] }; use roster only when errors is empty. */
export function checkRoster(raw) {
  const errors = [], out = { version: ROSTER_VERSION, look: "watercolour", members: {} };
  if (!isObject(raw)) return { roster: out, errors: ["a roster is an object"] };
  for (const k of Object.keys(raw)) if (!["version", "look", "members"].includes(k)) errors.push(`unknown field ${k.slice(0, 40)}`);
  if (raw.version !== ROSTER_VERSION) errors.push(`version should be ${ROSTER_VERSION}`);
  if (typeof raw.look === "string" && own(LOOKS, raw.look)) out.look = raw.look; else errors.push("unknown look");
  if (!isObject(raw.members)) { errors.push("members should be an object"); return { roster: out, errors }; }
  const ids = Object.keys(raw.members).sort(); if (ids.length > 5000) { errors.push("too many members"); return { roster: out, errors }; }
  for (const id of ids) {
    if (errors.length > 20) break;
    if (!ID.test(id) || id.length > 100 || BANNED.has(id)) { errors.push(`not an id: ${id.slice(0, 40)}`); continue; }
    const m = raw.members[id]; if (!isObject(m)) { errors.push(`${id} should be an object`); continue; }
    for (const k of Object.keys(m)) if (!PARTS.includes(k)) errors.push(`${id}: unknown field ${k.slice(0, 40)}`);
    if (typeof m.in !== "boolean") errors.push(`${id}: "in" should be true or false`);
    const t = { in: m.in === true };
    if (m.head !== undefined) { if (!isObject(m.head)) errors.push(`${id}: head should be an object`); else { const h = plain(m.head, `${id}: head`, errors); if (Object.keys(h).length) t.head = h; } }
    if (m.params !== undefined) {
      if (!isObject(m.params)) errors.push(`${id}: params should be an object`);
      else { const p = {}; for (const k of Object.keys(m.params).sort()) { if (!PARAM_KEYS.has(k)) errors.push(`${id}: unknown setting ${k.slice(0, 40)}`); else if (typeof m.params[k] !== "number") errors.push(`${id}: ${k} should be a number`); else p[k] = plain(m.params[k], `${id}: ${k}`, errors); } if (Object.keys(p).length) t.params = p; }
    }
    if (m.ranges !== undefined) {
      if (!isObject(m.ranges)) errors.push(`${id}: ranges should be an object`);
      else {
        const r = {};
        for (const k of Object.keys(m.ranges).sort()) {
          const v = m.ranges[k];
          if (!own(RANGES, k)) errors.push(`${id}: unknown range ${k.slice(0, 40)}`);
          else if (!Array.isArray(v) || v.length !== 2 || !v.every((x) => typeof x === "number" && x >= 0.1 && x <= 5) || v[0] > v[1]) errors.push(`${id}: ${k} should be [low, high], each from 0.1 to 5`);
          else r[k] = [...v];
        }
        if (Object.keys(r).length) t.ranges = r;
      }
    }
    if (m.gait !== undefined) { if (typeof m.gait === "string" && own(GAITS, m.gait)) t.gait = m.gait; else errors.push(`${id}: unknown walk`); }
    if (t.in || Object.keys(t).length > 1) out.members[id] = t;                 // out and unchanged: nothing to remember
  }
  return { roster: out, errors };
}

/** a short fingerprint of a roster's content, to tell whether two are the same */
export function revisionOf(roster) {
  const s = JSON.stringify(checkRoster(roster).roster); let a = 2166136261, b = 5381;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = (Math.imul(b, 33) + c) | 0; }
  return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
}

/** the ids whose entry differs between two rosters */
export function changedIds(a, b) { const A = checkRoster(a).roster.members, B = checkRoster(b).roster.members; return [...new Set([...Object.keys(A), ...Object.keys(B)])].filter((id) => JSON.stringify(A[id]) !== JSON.stringify(B[id])).sort(); }

/** The finished characters: every member that is in, with its changes applied. species: SPECIES from species-all.js. missing: ids with no species. */
export function resolveRoster(roster, species) {
  const characters = {}, missing = [];
  for (const [id, m] of Object.entries(roster.members)) { if (!m.in) continue; if (!own(species, id)) { missing.push(id); continue; } const { in: _, ...changes } = m; characters[id] = JSON.parse(JSON.stringify(withOverrides(species[id], changes))); }
  return { characters, missing };
}

const lines = (o, pad) => { const E = Object.entries(o); return E.length ? `{\n${E.map(([k, v]) => `${pad}  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n")}\n${pad}}` : "{}"; };
const EXPORT = "export";                                    // so scripts/build-cast.mjs doesn't take the lines below for this module's own
/** the text of lib/roster.js. Returns { text, missing, count } */
export function rosterFile(roster, species) {
  const { characters, missing } = resolveRoster(roster, species), count = Object.keys(characters).length;
  const text = `/* lib/roster.js — which characters are in the lesson, and exactly how they look. ${count} ${count === 1 ? "is" : "are"} in.

   GENERATED by the character editor (cast.html: Save). Don't edit CHARACTERS by hand. If you change
   ROSTER, or a species' own data, bring it up to date with: node scripts/export-roster.mjs

   ROSTER       what was chosen in the editor: the look, who is in, and only what differs from the species.
   CHARACTERS   the finished result: plain data for each character that is in. This is what a lesson uses:

     import { ROSTER, CHARACTERS } from "./lib/roster.js";
     import { LOOKS, makeIndividual } from "./lib/species.js";
     const A = makeIndividual(CHARACTERS["goats-saanen"], { seed: 7 });   // same seed, same individual
     // A.params → makeGait() or makePoser(); A.head → drawFigure(); LOOKS[ROSTER.look].pencil → Pencil options

   A lesson copies lib/*.js and needs neither species-all.js nor the species-*.js files.             */

${EXPORT} const ROSTER = {
  "version": ${roster.version},
  "look": ${JSON.stringify(roster.look)},
  "members": ${lines(roster.members, "  ")}
};

${EXPORT} const CHARACTERS = ${lines(characters, "")};
`;
  return { text, missing, count };
}

/** ROSTER out of the text of a roster file, without running it */
export function readRosterFile(text) {
  const m = text.replace(/\r\n/g, "\n").match(/^export const ROSTER = (\{\n[\s\S]*?\n\});$/m); if (!m) throw Error("no ROSTER found in the file");
  const { roster, errors } = checkRoster(JSON.parse(m[1])); if (errors.length) throw Error("the file's ROSTER has a problem: " + errors[0]);
  return roster;
}
