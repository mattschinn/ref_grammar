// Every sound in every cue file has a mouth, and no lip closure is lost at the site's rate.
//   node tools/lipsync/check.mjs            (build.py --check looks at the files themselves)
//   node tools/lipsync/check.mjs c1-l2/mint prints that clip's mouths, 12 a second
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { SPEECH_MOUTHS } from "../../site/src/vendor/characters/lib/face.js";
import { mouthOf, mouthTrack } from "../../site/src/vendor/characters/lib/visemes.js";

const DIR = new URL("../../site/public/audio/lessons/", import.meta.url), FPS = 12, LEAD = 0.04, bad = [], want = process.argv.slice(2);
let clips = 0, shut = 0;
for (const folder of readdirSync(DIR)) {
  const f = new URL(`${folder}/cues.json`, DIR);
  if (!existsSync(f)) continue;
  for (const [name, c] of Object.entries(JSON.parse(readFileSync(f, "utf8")).clips)) {
    if (!c.phones) continue;
    const id = `${folder}/${name}`, phones = c.phones.map(([p, t0, t1]) => ({ p, t0, t1 })), { ticks } = mouthTrack({ duration: c.dur, phones }, { fps: FPS });
    clips++;
    if (want.includes(id)) console.log(id, c.ipa, "\n  " + ticks.map((m) => m ?? "·").join(" "));
    for (const m of new Set(ticks)) if (m && !SPEECH_MOUTHS[m]) bad.push(`${id}: no drawing for the mouth "${m}"`);
    for (const { p, t0, t1 } of phones) {
      if (!mouthOf(p)) bad.push(`${id}: no mouth for /${p}/`);
      if (mouthOf(p) !== "shut") continue;
      shut++;
      if (!ticks.slice(Math.max(0, Math.floor((t0 - LEAD) * FPS) - 1), Math.ceil(t1 * FPS) + 1).includes("shut")) bad.push(`${id}: the lips never shut for /${p}/`);
    }
  }
}
console.log(`${clips} clips, ${shut} lip closures checked`);
if (bad.length) { console.error(bad.map((b) => "  ✗ " + b).join("\n")); process.exit(1); }
console.log("all good");
