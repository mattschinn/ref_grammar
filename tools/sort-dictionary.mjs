#!/usr/bin/env node
// Re-sort dictionary.md §4 entries into the conlang collation order of dictionary.md §2 (Dimples, v4.0).
//   node tools/sort-dictionary.mjs [--check]
// --check prints the new order without writing.

import fs from 'fs';

const FILE = 'docs/dictionary/dictionary.md';
const ORDER = ['a', 'ą', 'ä', 'b', 'c', 'dh', 'd', 'e', 'ę', 'f', 'g', 'h', 'i', 'į', 'ii', 'j', 'k', 'l', 'm', 'n',
  'o', 'ǫ', 'ö', 'p', 'q', 'r', 'ṙ', 'rh', 's', 't', 'th', 'u', 'ų', 'v', 'w', 'w̨', 'x', 'y', 'y̨', 'z'];
const RANK = new Map(ORDER.map((u, i) => [u, i]));
const UNITS = ['dh', 'rh', 'th', 'ii', 'w̨', 'y̨'];

function key(headword) {
  let s = headword.normalize('NFC').toLowerCase().replace(/\s*\(.*\)\s*$/, '');  // "o (interj.)" sorts as "o"
  const acutes = (s.normalize('NFD').match(/́/g) || []).length;
  s = s.normalize('NFD').replace(/́/g, '').normalize('NFC').replace(/[·'’\- ]/g, '');
  const out = [];
  for (let i = 0; i < s.length;) {
    const u = UNITS.find(x => s.startsWith(x, i));
    if (u) { out.push(RANK.get(u)); i += u.length; continue; }
    const c = s[i];
    out.push(RANK.has(c) ? RANK.get(c) : 1000 + c.codePointAt(0));
    i++;
  }
  return { out, acutes };
}
function cmp(a, b) {
  const A = key(a), B = key(b);
  for (let i = 0; i < Math.min(A.out.length, B.out.length); i++) if (A.out[i] !== B.out[i]) return A.out[i] - B.out[i];
  return (A.out.length - B.out.length) || (A.acutes - B.acutes);
}

const raw = fs.readFileSync(FILE, 'utf8');
const crlf = raw.includes('\r\n');
const src = raw.replace(/\r\n/g, '\n');
const start = src.indexOf('## 4. Entries\n') + '## 4. Entries\n'.length;
const end = src.indexOf('\n## 5. Changelog');
const bodyText = src.slice(start, end);
const blocks = bodyText.split(/\n(?=### )/).map(b => b.trim()).filter(Boolean);
const clean = blocks.map(b => b.replace(/\n+---\s*$/, '').trimEnd());
const heads = clean.map(b => b.match(/^### (.+)$/m)[1]);
const order = clean.map((b, i) => i).sort((i, j) => cmp(heads[i], heads[j]));
if (process.argv.includes('--check')) { console.log(order.map(i => heads[i]).join('\n')); process.exit(0); }
const rebuilt = '\n' + order.map(i => clean[i]).join('\n\n---\n\n') + '\n\n---\n\n';
let out = src.slice(0, start) + rebuilt + src.slice(end + 1);
if (crlf) out = out.replace(/\n/g, '\r\n');
fs.writeFileSync(FILE, out);
console.log(`${clean.length} entries sorted.`);
