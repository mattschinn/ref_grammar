// Which recording plays for which dictionary entry.
//
// Two sources, in this order:
//   public/audio/words/<slug>.mp3   recorded for the entry itself; found by name, no list
//   src/data/entry-audio.json       headword -> recording(s) under public/audio/, for
//                                   recordings made for something else (the lessons).
//                                   List the plain voice; a character's take
//                                   (<key>.<castId>.mp3) only when there is no plain one.
//
// A headword the dictionary doesn't have (yet) is named in one warning and skipped, so a
// line can be written before its entry is. A listed file that isn't there is a content issue.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { contentIssue } from '../src/lib/content-issues.mjs';

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const audioDir = path.join(siteRoot, 'public', 'audio');
const MAP = 'src/data/entry-audio.json';

/** Sets entry.audio (paths under public/, e.g. "audio/lessons/c1-l2/mint.mp3") on every entry that has any. */
export function attachAudio(entries) {
  const map = JSON.parse(readFileSync(path.join(siteRoot, MAP), 'utf8'));
  const has = (rel) => existsSync(path.join(audioDir, rel));
  for (const e of entries) {
    const list = has(`words/${e.slug}.mp3`) ? [`words/${e.slug}.mp3`] : [];
    for (const rel of [].concat(map[e.headword] ?? [])) {
      if (!has(rel)) { contentIssue(MAP, `"${e.headword}": public/audio/${rel} is missing — not played`); continue; }
      const plain = rel.replace(/\.[^./]+\.mp3$/, '.mp3');
      if (plain !== rel && has(plain)) contentIssue(MAP, `"${e.headword}": ${rel} is a character's voice, and there is a plain ${plain} — list that instead`);
      list.push(rel);
    }
    if (list.length) e.audio = list.map((rel) => `audio/${rel}`);
  }
  const heads = new Set(entries.map((e) => e.headword));
  const unknown = Object.keys(map).filter((h) => !heads.has(h));
  if (unknown.length) console.warn(`[entry-audio] in ${MAP} but not in the dictionary, so not played: ${unknown.join(', ')}`);
}
