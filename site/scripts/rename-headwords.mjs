// After dictionary headwords are respelled, move everything on the site side that is keyed
// by the old spelling to the new one.
//
//   node scripts/rename-headwords.mjs "ṙilth=ṙlth" "beniíä=beniía"
//   node scripts/rename-headwords.mjs table.txt          one "old=new" a line (# comments)
//   add --dry to only list what would change
//
// Give headwords as they stand after "###" in dictionary.md ("hoho (n.)"); slugs are worked
// out from them. All pairs apply at once, so a=b with b=c is safe. It changes:
//   src/word-art/words/*.js                       slug
//   src/data/word-images.json, entry-audio.json   key
//   src/data/entry-forms.json                     the headword a form points to
//   ../tools/word-image-queries.json              key
// Then it is up to you to run `node scripts/build-content.mjs`, which names anything still lost.

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { slug } from 'github-slugger';

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const lines = args.filter((a) => a !== '--dry').flatMap((a) => (existsSync(a) ? readFileSync(a, 'utf8').split(/\r?\n/) : [a]));
const heads = new Map();
for (const line of lines) {
  if (!line.trim() || line.trim().startsWith('#')) continue;
  const [from, to, more] = line.normalize('NFC').split('=').map((s) => s.trim());
  if (!from || !to || more !== undefined) { console.error(`not "old=new": ${line}`); process.exit(2); }
  heads.set(from, to);
}
if (!heads.size) { console.error('usage: node scripts/rename-headwords.mjs [--dry] "old=new" … | table.txt'); process.exit(2); }
const slugs = new Map([...heads].map(([a, b]) => [slug(a), slug(b)]));

const used = new Set();
function change(rel, edit) {
  const file = path.join(siteRoot, rel);
  const before = readFileSync(file, 'utf8');
  const swap = (map, quoted) => {
    const s = JSON.parse(quoted);
    if (!map.has(s)) return quoted;
    used.add(s);
    console.log(`${rel}: ${s} → ${map.get(s)}`);
    return JSON.stringify(map.get(s));
  };
  const after = edit(before, swap);
  if (after !== before && !dry) writeFileSync(file, after);
}
const STR = '"(?:[^"\\\\]|\\\\.)*"';
const keys = (text, swap) => text.replace(new RegExp(`^(\\s*)(${STR})(?=\\s*:)`, 'gm'), (_m, pad, k) => pad + swap(heads, k));

for (const f of readdirSync(path.join(siteRoot, 'src/word-art/words'))) {
  change(`src/word-art/words/${f}`, (text, swap) =>
    text.replace(new RegExp(`\\bslug: (?:${STR}|\\[[^\\]]*\\])`, 'g'), (m) => m.replace(new RegExp(STR, 'g'), (q) => swap(slugs, q))));
}
change('src/data/word-images.json', keys);
change('src/data/entry-audio.json', keys);
change('../tools/word-image-queries.json', keys);
change('src/data/entry-forms.json', (text, swap) => text.replace(new RegExp(`(:\\s*)(${STR})`, 'g'), (_m, c, v) => c + swap(heads, v)));

const idle = [...heads.keys()].filter((h) => !used.has(h) && !used.has(slug(h)));
if (idle.length) console.log(`nothing on the site side was keyed by: ${idle.join(', ')}`);
if (dry) console.log('(--dry: nothing written)');
