#!/usr/bin/env node
// Builds index.html (one self-contained page) from template.html, engine.js and the live docs.
//
//   node tools/long-vowel-tester/build.mjs            rebuild the page
//   node tools/long-vowel-tester/build.mjs --report   also print counts, collisions and the not-sure list
//
// Reads, never writes: docs/dictionary/dictionary.md, docs/reference/examples.md,
// data/paradigms/lvc-paradigm.csv, site/src/content/picture-lessons/*.yaml.
// Rerun it whenever one of those changes.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { analyse, NOW, readings } from './engine.js';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '').normalize('NFC');
const yaml = createRequire(path.join(ROOT, 'site/package.json'))('js-yaml');

// ------------------------------------------------ spelling + IPA → segments
const isV = c => /[aeiouäö]/.test(c);
const ACUTE = '\u0301', OGONEK = '\u0328';
// letters → the vowels they may stand for in the IPA (length optional where the canon varies)
const LETTERS = {
  iiy: ['iː', 'i'], iie: ['iɛ'], ii: ['i', 'iː'], oö: ['oe'], ou: ['oː'], au: ['ɑ', 'ɑː'], iu: ['ɪː', 'ɨː'],
  ea: ['ɛː', 'eː'], ei: ['ei', 'ɛi', 'ɛ'], ia: ['iɑ', 'ia', 'iɐ'],
  aa: ['ɑ', 'ɑː'], uu: ['uː', 'u', 'ɪː', 'ɨː'], oo: ['oː'],
  a: ['ɑ', 'ɐ', 'a', 'ɑː'], e: ['ɛ', 'e'], i: ['ɪ', 'i', 'iː'], o: ['o', 'oː'], ä: ['æ', 'ɐ'], u: ['u'],
};
function cells(word) {
  const out = [];
  for (const ch of word.normalize('NFD')) {
    if (/[\u0300-\u036f]/.test(ch)) out.at(-1).m += ch; else out.push({ c: ch, m: '' });
  }
  for (const x of out) if (x.m.includes('\u0308')) x.c = (x.c + '\u0308').normalize('NFC');
  return out;
}
const ipaVowels = ipa => (ipa.replace(/\([^)]*\)/g, '').normalize('NFD').replace(/[\u0300-\u036fˈˌ.\s]/g, '').match(/[iɪɨuʊeɛæaɑɐoɔʌə]ː?/g) || []);

// every way to cut the word into letters, checked against the IPA's vowels when there are any
function cuts(cs, vow) {
  const res = [], low = cs.map(x => x.c.toLowerCase());
  const go = (i, v, acc) => {
    if (i >= cs.length) { if (!vow || v === vow.length) res.push(acc); return; }
    if (!isV(low[i]) || (low[i] === 'u' && low[i - 1] === 'q')) return go(i + 1, v, acc);
    for (const [g, sounds] of Object.entries(LETTERS)) {
      if (low.slice(i, i + g.length).join('') !== g) continue;
      if (!vow) { if (g !== 'u') go(i + g.length, v, [...acc, { i, g }]); continue; }
      for (const s of sounds) {
        const want = s.match(/.ː?/g);
        if (want.every((x, k) => vow[v + k] === x)) go(i + g.length, v + want.length, [...acc, { i, g, snd: s }]);
      }
    }
  };
  go(0, 0, []);
  return res;
}
const KIND = { ou: 'O', au: 'A', iu: 'U', ä: 'E', a: 'a', aa: 'A', oo: 'q', uu: 'q', u: 'q' };

/** → { segs, sure, why[] } */
export function segment(word, ipa) {
  const cs = cells(word), why = [];
  const add = g => t => { if (!why.some(x => x[1] === t)) why.push([g, t]); }, left = add('left'), rule = add('rule'), look = add('look');
  const text = (a, b) => cs.slice(a, b).map(x => (x.c.normalize('NFD') + x.m.replace(/\u0308/g, '')).normalize('NFC')).join('');
  const vow = ipa ? ipaVowels(ipa) : null;
  let found = vow ? cuts(cs, vow) : [], fromIpa = found.length > 0;
  if (vow && !fromIpa) look(`The IPA /${ipa}/ doesn't line up with the spelling.`);
  if (fromIpa && new Set(found.map(c => c.filter(x => KIND[x.g]).map(x => x.g + x.i + x.snd).join())).size > 1) look('The IPA fits the spelling in more than one way.');
  if (!fromIpa) {
    // no usable IPA: read by the spelling rules, longest letter first
    const low = cs.map(x => x.c.toLowerCase()), acc = [];
    for (let i = 0; i < cs.length;) {
      if (low[i] === 'u' && low[i - 1] === 'q' && low[i + 1] === 'u') { acc.push({ i, g: 'uu' }); i += 2; continue; }
      if (!isV(low[i]) || (low[i] === 'u' && low[i - 1] === 'q')) { i++; continue; }
      const g = ['iiy', 'iie', 'ii', 'oö', 'ou', 'au', 'iu', 'ea', 'ei', 'ia', 'aa', 'uu', 'oo'].find(g => low.slice(i, i + g.length).join('') === g
        && !(g === 'ia' && (low[i + 2] === 'u' || low[i + 2] === 'a')) && !(g === 'ei' && low[i + 2] === 'i') && !(g === 'ea' && (low[i + 2] === 'a' || low[i + 2] === 'u'))) || low[i];
      acc.push({ i, g }); i += g.length;
    }
    found = [acc];
  }
  const cut = found[0];
  // which nuclei are in the final vowel run (orthography.md §3.7): an acute there is stress
  const lastV = cut.at(-1), gapAfter = (x, y) => y.i > x.i + x.g.length;
  let runStart = cut.length - 1;
  while (runStart > 0 && !gapAfter(cut[runStart - 1], cut[runStart])) runStart--;
  const segs = []; let at = 0;
  cut.forEach((n, idx) => {
    let k = KIND[n.g]; const mk = cs.slice(n.i, n.i + n.g.length).map(x => x.m);
    
    if (!k) return;
    if (k === 'a') { if (!fromIpa) k = 'q'; else if (n.snd !== 'ɑ' && n.snd !== 'ɑː') { if (n.snd === 'ɐ') return segs.push(text(at, n.i), { t: text(n.i, n.i + 1), k: 'q', snd: '/ɐ/' }), at = n.i + 1; k = 'q'; } }
    if (n.g === 'o') return;
    const seg = { t: text(n.i, n.i + n.g.length), k };
    if (k === 'a') look('Its a is transcribed /ɑ/, but that may predate /ɐ/, and no one has rechecked it by ear (orthography.md §6). Treated as /ɑ/.');
    if (mk.some(m => m.includes(OGONEK))) seg.n = 1;
    const ac = mk.map(m => m.includes(ACUTE));
    if (n.g.length > 1 && n.g !== 'aa') { if (ac[0]) seg.p = 1; if (ac[1]) seg.s = 1; }
    else if (ac[0] || ac[1]) {   // aa takes any mark on its first letter, so position tells pitch from stress
      const later = cut.slice(idx + 1).some(x => cs.slice(x.i, x.i + x.g.length).some(c => c.m.includes(ACUTE)));
      seg[idx >= runStart && !later ? 's' : 'p'] = 1;
    }
    if (n.g === 'au') look('Still has the old au, now spelled aa.');
    if (n.g === 'ou' || n.g === 'au' || n.g === 'iu') if (mk[0].includes(OGONEK)) look(`The nasal hook sits on the first letter of ${seg.t}; the rule puts it on the second.`);
    if (k === 'q') {
      if (n.g === 'a') left(fromIpa ? `Its a is written /${n.snd}/ in the IPA, neither /ɑ/ nor /ɐ/. Left as a.` : 'No IPA, so its a could be /ɑ/ or /ɐ/. Left as a.');
      else if (n.g === 'u' && !fromIpa) { /* explained below */ }
      else if (n.g === 'u') left('Its IPA has a short /u/ after qu, a vowel the inventory lacks and no spelling covers. If it is the vowel now spelled iu, the all-uu spelling would be quuu. Left as it is.');
      else if (cs[n.i - 1]?.c === 'q') left('It has quu, but qu already spells /kʷ/: the rules read it as qu + u, not q + uu. No IPA. Left as it is.');
      else left(`It already has ${n.g}, and no IPA says which vowel that is. Left as it is.`);
    } else if (!fromIpa && k !== 'E') rule(`No IPA: ${n.g} was read by the spelling rule.`);
    segs.push(text(at, n.i), seg); at = n.i + n.g.length;
  });
  segs.push(text(at, cs.length));
  // vowels the choice is about, but spelled some other way
  if (fromIpa) cut.forEach(n => { if (n.g === 'o' && n.snd === 'oː') left('Spelled with plain o, but the IPA has /oː/. Left as o.'); });
  if (!fromIpa && /(^|[^aioqu])u(?!u)|'u/.test(word.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase())) left('It has a u that belongs to no vowel spelling in use now.');
  return { segs: segs.filter(s => s !== ''), why, fromIpa };
}

// ------------------------------------------------ sources
// IPA given in the running text of the reference docs, as "*word* /ipa/", for words the dictionary has none for
const cited = new Map();
function citations() {
  for (const f of ['orthography', 'phonology', 'verbal-system', 'language_reference', 'ideophones']) {
    const t = read(`docs/reference/${f}.md`).split(/^## .*(?:Versioning [Nn]otes|Changelog)/m)[0];
    for (const m of t.matchAll(/\*([^*\n]+)\*\s*\/([^/\n]+)\//g)) {
      const w = m[1].toLowerCase(), v = ipaVowels(m[2]);
      if (!cited.has(w) && v.length && cuts(cells(w), v).length) cited.set(w, { ipa: m[2], from: f + '.md' });
    }
  }
}
const GLOSS = { esquúp: 'scoop', bélló: 'a whole lot', ei: 'one', a: 'a', ṙith: 'with', tóem: 'two', thriíem: 'three', hiía: 'see you', enhhií: 'inside', ounahéth: 'going ahead with', rímmii: 'got me', ŕlthsné: 'the shop’s name' };   // words the lessons gloss only inside a phrase
const strip = s => s.replace(/<!--.*?-->/g, '').replace(/\[(?:Open|Provisional)[^\]]*\]/g, '').replace(/\*\*?|`/g, '').replace(/\s+/g, ' ').trim();
const clip = (s, n = 70) => s.length > n ? s.slice(0, n).replace(/\s\S*$/, '') + '…' : s;
const words = [];                       // { w, ipa, gloss, src, segs, why }
const index = new Map();                // lower-case form → word record
function addWord(w, ipa, gloss, src) {
  const old = words.find(x => x.w === w && (x.gloss === gloss || src === 'lesson'));
  if (old) return old;
  const known = !ipa && (index.get(w.toLowerCase()) || cited.get(w.toLowerCase()));
  const r = { w, ipa: ipa || known?.ipa || '', gloss, src };
  Object.assign(r, segment(w, r.ipa));
  words.push(r); if (!index.has(w.toLowerCase())) index.set(w.toLowerCase(), r);
  return r;
}

function dictionary() {
  const d = read('docs/dictionary/dictionary.md');
  const body = d.slice(d.indexOf('## 4. Entries'), d.indexOf('## 5. Changelog'));
  for (const e of body.split(/^### /m).slice(1)) {
    const head = e.split('\n')[0].replace(/\s*\{#.*$/, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
    const field = (e.match(/\*\*IPA:\*\*\s*(.*)/) || [])[1] || '';
    const ipa = (field.match(/^\/([^/]+)\//) || [])[1] || '';
    const def = (e.match(/#### Definitions?[^\n]*\n([\s\S]*?)(?=\n#### |\n---|$)/) || [])[1] || '';
    const line = def.split('\n').map(strip).find(x => /^\d+\./.test(x)) || strip((e.match(/#### Etymology\s*\n(.*)/) || [])[1] || '');
    const gloss = clip(line.replace(/^\d+\.\s*/, '').split(/\s\d+\.\s/)[0].replace(/^\([^)]*\)\s*/, '').split(/(?<=[^.\s]{2})\.\s|\s(?:Cf\.|— <)/)[0].replace(/\.$/, ''));
    addWord(head, ipa, gloss, 'dictionary');
    const hs = head.toLowerCase().split(' '), is = ipa.split(' ');   // *bet bat*: each half is a word in the texts
    if (hs.length > 1 && hs.length === is.length) hs.forEach((h, k) => { if (!cited.has(h)) cited.set(h, { ipa: is[k], from: 'dictionary.md' }); });
  }
}
function paradigm() {
  const [h, ...rows] = read('data/paradigms/lvc-paradigm.csv').trim().split('\n').map(r => r.split(','));
  const f = h.indexOf('conlang_form'), g = h.indexOf('ga_source'), i = h.indexOf('ipa');
  for (const r of rows) if (r[f]) addWord(r[f], (r[i] || '').replace(/\//g, ''), r[g].replace(/\s+/g, ' '), 'verb table');
}
const TOKEN = /[\p{L}\p{M}'·-]+/gu;
const sentences = [];
// a sentence is a list of plain strings and word numbers
function tokens(text, glosses) {
  const out = []; let at = 0, n = 0;
  for (const m of text.matchAll(TOKEN)) {
    const cap = /^\p{Lu}/u.test(m[0]), low = m[0].toLowerCase();
    let r = index.get(low);
    if (!r) r = addWord(low, '', glosses?.[n] || GLOSS[low] || '', glosses ? 'corpus' : 'lesson');
    out.push(text.slice(at, m.index), { i: words.indexOf(r), cap }); at = m.index + m[0].length; n++;
  }
  out.push(text.slice(at));
  return out.filter(x => x !== '');
}
function corpus() {
  const t = read('docs/reference/examples.md');
  const all = [];
  for (const b of t.slice(t.indexOf('## 5. Entries')).split(/^### /m).slice(1)) {
    const f = k => (b.match(new RegExp(`^- \\*\\*${k}:\\*\\* (.+)$`, 'm')) || [])[1];
    const con = f('Conlang'); if (!con) continue;
    const ch = con.split('|').map(s => s.trim()), et = (f('Etymological') || '').split('|').map(s => s.trim());
    // give each word its chunk's source gloss when the chunks line up
    const gl = []; ch.forEach((c, k) => { for (const _ of c.match(TOKEN) || []) gl.push(et.length === ch.length ? et[k].replace(/[.,!?…"]+$/, '') : ''); });
    const ipa = (f('IPA') || '').replace(/^\/—\/.*/, '');
    all.push({ set: 'corpus', id: b.split(/\s/)[0], toks: tokens(ch.join(' '), gl), ipa, gloss: (f('Translation') || '').replace(/^"|"$/g, '') });
  }
  sentences.push(...all);
}
// planning/lesson-forms.md: the settled spelling of each lesson form, with IPA
const settled = new Map();
function lessonForms() {
  let t; try { t = read('planning/lesson-forms.md'); } catch { return; }
  for (const line of t.split('\n')) {
    const c = line.split('|').slice(1, -1).map(x => x.trim());
    if (c.length < 7 || c[0] === 'Lesson id' || /^-+$/.test(c[0])) continue;
    const now = c[1], form = (c[2].match(/\*\*([^*]+)\*\*/) || [])[1];
    const to = form && form !== 'ask' ? form : now, ipa = (c[3].match(/\/([^/]+)\//) || [])[1];
    if (/^\(/.test(now)) { if (ipa) cited.set(to.toLowerCase(), { ipa, from: 'lesson-forms.md' }); continue; }
    settled.set(now, to);
    for (const e of (c[7] || '').split(', ')) if (e !== '—' && !settled.has(e)) settled.set(e, to);
    const ws = to.toLowerCase().match(TOKEN) || [], is = (ipa || '').split(/\s+/);
    if (ipa && ws.length === is.length) ws.forEach((w, k) => { const v = ipaVowels(is[k]); if (cuts(cells(w), v).length) cited.set(w, { ipa: is[k], from: 'lesson-forms.md' }); });
  }
}
function lessons() {
  const dir = path.join(ROOT, 'site/src/content/picture-lessons'), pats = new Map(), seen = new Set();
  const add = (id, text, gloss) => { if (!seen.has(text)) { seen.add(text); sentences.push({ set: 'lesson', id, toks: tokens(text), gloss }); } };
  const clean = g => g.replace(/\s*…\s*$/, '');
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.yaml')).sort()) {
    const y = yaml.load(read('site/src/content/picture-lessons/' + file)), id = `Lesson ${y.lesson}`;
    for (const w of [...(y.words || []), ...Object.values(y.patterns || {}), ...(y.pattern ? [y.pattern] : [])]) w.form = settled.get(w.form) || w.form;
    const W = Object.fromEntries((y.words || []).map(w => [w.id, w]));
    const P = y.patterns || (y.pattern ? { 'go-ahead': y.pattern } : {});
    for (const w of y.words || []) if (!/\s/.test(w.form)) { const f = w.form.match(TOKEN)?.[0]; if (f) addWord(f.toLowerCase(), '', w.gloss.replace(/[!?]$/, ''), 'lesson'); }
    for (const w of y.words || []) add(id, w.form, w.gloss);
    // two built sentences for each verb frame: short, and as long as the lesson allows
    const fl = Object.values(W).filter(w => w.kind === 'flavor');
    let n = pats.size;
    for (const [id2, p] of Object.entries(P)) {
      if (!p?.form || !fl.length) continue;
      // "ended up with" names only what went wrong (author, 2026-12-29)
      const extra = (id2 === 'end-up' ? [] : ['two', 'in-cone', 'with-sprinkles']).map(k => W[k]).filter(Boolean);
      const key = p.form + extra.length; if (pats.has(key)) continue; pats.set(key, 1);
      const a = fl[n++ % fl.length], b = fl[n % fl.length];
      add(id, `${p.form} ${a.form}`, `${clean(p.gloss)} ${a.gloss}`);
      if (extra.length) add(id, `${p.form} ${b.form}, ${extra.map(x => x.form).join(' ')}`, `${clean(p.gloss)} ${b.gloss}, ${extra.map(x => x.gloss).join(' ')}`);
    }
  }
}
citations(); lessonForms(); dictionary(); paradigm(); lessons();
sentences.push({ set: 'lesson', id: 'Lesson 4', toks: tokens('Énrpth a rhip'), gloss: '(I) ended up with a cup' }, { set: 'lesson', id: 'Lesson 4', toks: tokens('Énrpth a hǫ'), gloss: '(I) ended up with a cone' }, { set: 'lesson', id: 'Lesson 5', toks: tokens('Baam rímmii benh'), gloss: 'mom got me mint' }, { set: 'lesson', id: 'The shop', toks: tokens('Ŕlthsné Éaskrií'), gloss: 'the shop, after Wolf’s Neck in Maine' });
corpus();

// The lesson words keep their glosses; a corpus word that is also in a lesson counts once.
const target = w => w.segs.some(s => s.k && s.snd !== '/ɐ/') || w.why.length;
const data = { built: new Date().toISOString().slice(0, 10), words: words.map(({ w, ipa, gloss, src, segs, why }) => ({ w, ipa, gloss, src, segs, why })), sentences };

const font = n => `data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, 'tools/orthography-explorer/fonts', n)).toString('base64')}`;
let html = fs.readFileSync(path.join(HERE, 'template.html'), 'utf8');
html = html.replace(/%%FONT:([^%]+)%%/g, (_, n) => font(n))
  .replace('/*%%ENGINE%%*/', () => fs.readFileSync(path.join(HERE, 'engine.js'), 'utf8').replace(/^export .*$/m, ''))
  .replace('/*%%DATA%%*/', () => 'const DATA = ' + JSON.stringify(data).replace(/</g, '\\u003c') + ';');
fs.writeFileSync(path.join(HERE, 'index.html'), html);
console.log(`index.html: ${words.length} words (${words.filter(target).length} concern this choice), ${sentences.length} sentences`);

if (process.argv.includes('--report')) {
  const base = { ...NOW, asWritten: false };
  const sets = { 'as today': {}, 'au (before)': { A: false }, 'aa for every /ɑ/': { a: true }, 'uu alone': { U: true }, 'oo alone': { O: true }, 'uu + oo': { O: true, U: true }, 'uu + oo + every /ɑ/': { O: true, U: true, a: true } };
  const bySrc = r => Object.entries(r.reduce((m, x) => (m[x.w.src] = (m[x.w.src] || 0) + 1, m), {})).map(([k, n]) => `${n} ${k}`).join(', ');
  for (const [name, o] of Object.entries(sets)) {
    const r = analyse(data.words, { ...base, ...o });
    console.log(`\n== ${name}: ${r.changed.length} words (${bySrc(r.changed)}); average length ${r.avg.toFixed(2)}`);
    console.log('  same:', r.same.map(p => p.map(x => `${x.now}→${x.out} "${x.w.gloss}"`).join(' = ')).join(' ; ') || 'none');
    console.log('  near:', r.near.map(p => p.map(x => `${x.now}→${x.out} "${x.w.gloss}"`).join(' ~ ')).join(' ; ') || 'none');
    console.log('  odd:', r.odd.map(x => `${x.r.now}→${x.r.out} [${x.before.length}→${x.after.length}: ${x.after.join(' / ')}]`).join(' ; ') || 'none');
    console.log('  sounds:', Object.entries(r.sounds).map(([k, v]) => `${k}: ${Object.entries(v).map(([s, ws]) => `${s} ${ws.size}`).join(', ')}`).join(' | '));
    if (name === 'uu + oo + every /ɑ/') console.log('  words:', r.changed.map(x => `${x.now}→${x.out}`).join('  '));
  }
  console.log('\nNot sure:'); for (const w of data.words) if (w.why.length) console.log(`  ${w.w} (${w.src}): ${w.why.map(x => x.join(': ')).join(' ')}`);
}
