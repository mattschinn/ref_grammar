#!/usr/bin/env node
// Respell canon from the v3 orthography to Dimples (orthography.md v4.0).
// Spec: drafts/dimples-orthography.md. Roadmap: planning/dimples-reform-plan.md.
//
//   node tools/respell-dimples.mjs --test            check the word converter against the explorer table
//   node tools/respell-dimples.mjs --dry  <files…>   report what would change
//   node tools/respell-dimples.mjs --write <files…>  rewrite the files in place
//
// What it converts (and nothing else):
//   - italic and bold spans whose words are conlang forms (a known form, or a word with a
//     character only the conlang uses), skipping GA contexts ("< *…*", "GA *…*", the first
//     line under "#### Etymology");
//   - "- **Conlang:**" lines in examples.md and "### headword" lines in dictionary.md §4;
//   - the conlang columns of data/paradigms/*.csv.
// RUN IT ONCE, ON v3 TEXT. It is not idempotent: it would read a v4 `rh` (/ɾ̥/) as a v3 `rh` (/ɻ/).
// The canon was respelt with it on 2026-11-21; use it now only for inbox drafts still in v3 spelling.
//
// It never touches IPA, backtick spans, or anything after a document's Versioning Notes /
// Changelog heading: history stays in the old spelling. Backtick graphemes are reported
// for hand editing.

import fs from 'fs';
import path from 'path';
import os from 'os';

const NFD = s => s.normalize('NFD');
const NFC = s => s.normalize('NFC');
const ACUTE = '́', GRAVE = '̀', CIRC = '̂', TILDE = '̃', OGONEK = '̨', DIAER = '̈';
const TUNE = new Set([ACUTE, GRAVE, CIRC]);

// ---------------------------------------------------------------- lexical rulings
// Forms whose Dimples spelling is not a mechanical respell (draft §5.6–5.7, author rulings 2026-11-21).
const OVERRIDES = {
  'ea': 'eá',                    // "at all": stressed hiatus, marked by its acute
  'beunheun': 'beąhen',          // "went ahead": revised form
  'beųheun': 'beąhen',           // the paradigm spelling of the same particle (flagged for review)
  'nóuśshè': 'nóus·shé',         // "in a nutshell", formal headword
  'nóuśshe': 'nóus·she',
  'hoʔnʔnts': 'hoxnxnts',
  'rhiboet': 'ṙiboöx',            // the unmarked spelling of rhibôet (diphthong, final /ʔ/)
  'rekriiâkm': 'rékriiákm',      // inherits rekriiâ's ruled pitch accent
};
// /ʔ/ written with a single t (handoff §8). Every tt is /ʔ/ and converts mechanically.
const T_GLOTTAL = new Set(['pot', 'rérèyt', 'réreyt', 'reut', 'hóhonìt', 'hóhonit', 'rhibôet', 'rhibóet',
  'split', 'nobêt', 'nobet', 'ŕeut', 'ŕéut', 'beńt', 'rhitmmtm']);
// /ʔ/ is the t before the nasal in benx: the nasal is plain before x (author ruling).
const AFTER = { 'benht': 'benx', 'benhx': 'benx', 'ṙixmmtm': 'ṙixmmxm', 'ṙitmmxm': 'ṙixmmxm' };
// A tune-marked o + e that is the diphthong (v3 folded the diaeresis away). Checked against IPA.
const FOLDED_OE = new Set(['rhibôet', 'rhibóet']);
// Former or superseded forms cited as history in body text: never respelt.
const HISTORICAL = new Set(['rhémmen·bèm', 'rhémm·bèm', 'rhémmemmèm', 'þri·ei·iiǫ', 'þoṙeıįõ', 'rékriiyæ', 'rékriiyä',
  'rékwıì', 'toś', 'ouś', 'nóè', 'boeś', 'ŕéuʔ', 'ounohen', 'emii', 'epplii', 'pikkp', 'ritsstw', 'piies']);
// IPA or GA-phonetic material that sometimes sits in italics
const IPA_CHAR = /[ˈˌəɪɛɑɔʊʌɾɻʒŋːɫ̩̥]/u;

// ---------------------------------------------------------------- the word converter
const VOW = new Set(['a', 'e', 'i', 'o', 'u', 'ä', 'ö']);

function toCells(word) {
  const cells = [];
  for (const ch of NFD(word)) {
    if (/[̀-ͯ]/.test(ch)) { if (cells.length) cells[cells.length - 1].m.push(ch); }
    else cells.push({ c: ch, m: [] });
  }
  return cells;
}
const fromCells = cells => NFC(cells.map(x => x.c + x.m.join('')).join(''));

function body(word, report) {
  let w = NFD(word);
  // æ → ä ; ı → i ; ʔ → x
  w = w.replace(/æ/g, 'ä').replace(/ı/g, 'i').replace(/ʔ/g, 'x').replace(/š/g, 'sh');
  let cells = toCells(NFC(w));
  const out = [];
  for (let i = 0; i < cells.length; i++) {
    const x = cells[i], nx = cells[i + 1];
    const has = m => x.m.includes(m);
    // th /tʰ/ → t (before þ → th, so the two never meet)
    if (x.c === 't' && nx && nx.c === 'h' && !nx.m.length) { out.push({ c: 't', m: x.m }); i++; continue; }
    // rh /ɻ/ → ṙ ; rr /ɻ/ → ṙ
    if (x.c === 'r' && !x.m.length && nx && (nx.c === 'h' || nx.c === 'r') && !nx.m.length) { out.push({ c: 'r', m: ['̇'] }); i++; continue; }
    // ŕ ń ḿ → rh nh mh (word-initial nasal: prothetic e) ; ś → s
    if (has(ACUTE) && 'rnm'.includes(x.c)) {
      const initial = out.length === 0 || /[-·]/.test(out[out.length - 1].c);
      if (initial && x.c !== 'r') out.push({ c: 'e', m: [] });
      out.push({ c: x.c, m: [] }, { c: 'h', m: [] }); continue;
    }
    if (x.c === 's' && has(ACUTE)) { out.push({ c: 's', m: [] }); continue; }
    // þ ð → th dh
    if (x.c === 'þ') { out.push({ c: 't', m: [] }, { c: 'h', m: [] }); continue; }
    if (x.c === 'ð') { out.push({ c: 'd', m: [] }, { c: 'h', m: [] }); continue; }
    // tt → x
    if (x.c === 't' && nx && nx.c === 't') { out.push({ c: 'x', m: [] }); i++; continue; }
    // nasal tilde on i y w → ogonek
    if (has(TILDE)) { out.push({ c: x.c, m: x.m.map(m => m === TILDE ? OGONEK : m) }); continue; }
    // oë → oö
    if (x.c === 'e' && has(DIAER) && out.length && out[out.length - 1].c === 'o') { out.push({ c: 'o', m: x.m }); continue; }
    out.push({ c: x.c, m: [...x.m] });
  }
  // eu → ea (the u of qu is not a vowel)
  for (let i = 0; i + 1 < out.length; i++) {
    if (out[i].c === 'e' && out[i + 1].c === 'u' && !(i > 0 && out[i - 1].c === 'q')) out[i + 1].c = 'a';
  }
  return out;
}

// nuclei over cells; returns [{start, end, kind}]
function nuclei(cells) {
  // cells hold base letter + combining marks, so ö and ä appear as o / a with a diaeresis
  const L = cells.map(x => { const c = x.c.toLowerCase(); return x.m.includes(DIAER) && (c === 'o' || c === 'a') ? (c === 'o' ? 'ö' : 'ä') : c; });
  const isV = j => VOW.has(L[j]) && !(L[j] === 'u' && j > 0 && L[j - 1] === 'q');
  const res = [];
  for (let j = 0; j < L.length;) {
    if (!isV(j)) { j++; continue; }
    const s3 = L.slice(j, j + 3).join(''), s2 = L.slice(j, j + 2).join('');
    let n = 1, kind = 'v';
    if (s3 === 'iiy') { n = 3; kind = 'iiy'; }
    else if (s3 === 'iie' && !(L[j + 3] && VOW.has(L[j + 3]))) { n = 3; kind = 'iie'; }
    else if (s2 === 'ii') { n = 2; kind = 'ii'; }
    else if (['ea', 'au', 'iu', 'ou'].includes(s2) && isV(j + 1)) { n = 2; kind = 'len'; }
    else if (s2 === 'oö') { n = 2; kind = 'oö'; }
    else if (s2 === 'ei' && L[j + 2] !== 'i') { n = 2; kind = 'ei'; }
    else if (s2 === 'ia' && L[j - 1] !== 'i') { n = 2; kind = 'ia'; }
    res.push({ start: j, end: j + n, kind });
    j += n;
  }
  return res;
}
const isCons = c => /[a-zäöṙ]/i.test(c) && !VOW.has(c.toLowerCase()) || c === 'ṙ';

// write the tune by the v4.0 rule (orthography.md §3.7)
function tune(cells, word, report) {
  const grave = cells.some(x => x.m.includes(GRAVE));
  const marks = cells.map(x => ({ p: x.m.includes(ACUTE) || x.m.includes(CIRC), s: x.m.includes(GRAVE) || x.m.includes(CIRC) }));
  for (const x of cells) x.m = x.m.filter(m => !TUNE.has(m));
  const nuc = nuclei(cells);
  // final run: the nuclei after the last consonant that precedes the final nucleus
  // (trailing consonants are the prosodic appendix, outside the run)
  const lastN = nuc.length ? nuc[nuc.length - 1].start : -1;
  let lastC = -1;
  cells.forEach((x, j) => { if (j < lastN && !nuc.some(n => j >= n.start && j < n.end) && /\p{L}/u.test(x.c)) lastC = j; });
  const run = nuc.filter(n => n.start > lastC);
  const nucOf = j => nuc.find(n => j >= n.start && j < n.end);
  // stress
  let stress = null, stressCons = null;
  marks.forEach((m, j) => { if (m.s) { const n = nucOf(j); if (n) stress = n; else stressCons = j; } });
  if (!stress && !stressCons) {
    if (run.length === 1) stress = run[0];
    else if (run.length > 1) {
      const inRun = run.filter(n => marks.slice(n.start, n.end).some(m => m.p));
      if (inRun.length === 1) stress = inRun[0];
      else report.push({ word, issue: 'stress unknown in a multi-vowel final run' });
    }
  }
  // pitch accent: a pitch mark off the stressed nucleus
  const pitch = [];
  marks.forEach((m, j) => { if (m.p) { const n = nucOf(j); if (n && n !== stress && !pitch.includes(n)) pitch.push(n); } });
  const put = (n, which) => {
    let j = n.start;
    if (which === 'stress' && ['len', 'ii', 'iiy', 'iie'].includes(n.kind)) j = n.start + 1;
    cells[j].m.push(ACUTE);
  };
  for (const n of pitch) put(n, 'pitch');
  const writeStress = run.length > 1 || (grave && pitch.length > 0);
  if (writeStress && stress && !pitch.includes(stress)) put(stress, 'stress');
  if (stressCons !== null && grave && pitch.length > 0) cells[stressCons].m.push(ACUTE);
  return cells;
}

export function respellWord(word, report = [], useExplorer = true) {
  if (!word) return word;
  const cap = word[0] !== word[0].toLowerCase() && word[0] === word[0].toUpperCase();
  let w = cap ? word[0].toLowerCase() + word.slice(1) : word;
  const lead = w.match(/^-*/)[0]; w = w.slice(lead.length);
  let out;
  if (HISTORICAL.has(NFC(w))) return word;
  if (OVERRIDES[NFC(w)]) out = OVERRIDES[NFC(w)];
  else if (useExplorer && EXPLORER.has(NFC(w))) out = EXPLORER.get(NFC(w));
  else {
    let src = NFC(w);
    if (T_GLOTTAL.has(src)) src = src.replace(/t(?!.*t)/, 'tt');
    if (FOLDED_OE.has(NFC(w))) src = NFD(src).replace(/o([̀-ͯ]*)e/, 'o$1ë');
    out = src.split('-').map(part => fromCells(tune(body(part, report), part, report))).join('-');
    out = AFTER[out] || out;
  }
  out = lead + out;
  return cap ? out[0].toUpperCase() + out.slice(1) : out;
}

// ---------------------------------------------------------------- recognising conlang words
const CONLANG_CHAR = /[ąęįǫųĩỹŕńḿśþðıìèàòùẁỳêôîâûëäœæ]|w̃|ṙ/;   // ʔ is left out: it is transcription; hoʔnʔnts converts as a known form
const WORD = /[\p{L}\p{M}'·ʔ-]+/gu;

function knownForms(root) {
  const K = new Set();
  const add = t => { t = NFC(t).replace(/^[-]+|[-]+$/g, ''); if (t && /\p{L}/u.test(t)) K.add(t.toLowerCase()); };
  const dict = fs.readFileSync(path.join(root, 'docs/dictionary/dictionary.md'), 'utf8');
  const body = dict.slice(dict.indexOf('## 4. Entries'), dict.indexOf('## 5. Changelog'));
  for (const m of body.matchAll(/^### (.+)$/gm)) for (const t of m[1].match(WORD) || []) add(t);
  const ex = fs.readFileSync(path.join(root, 'docs/reference/examples.md'), 'utf8');
  for (const m of ex.matchAll(/^- \*\*Conlang:\*\* (.+)$/gm)) for (const t of m[1].match(WORD) || []) add(t);
  for (const f of fs.readdirSync(path.join(root, 'data/paradigms'))) {
    const rows = fs.readFileSync(path.join(root, 'data/paradigms', f), 'utf8').replace(/^﻿/, '').split(/\r?\n/).map(r => r.split(','));
    const cols = rows[0].map((h, i) => /conlang|_dl$|form$/.test(h) ? i : -1).filter(i => i >= 0);
    for (const r of rows.slice(1)) for (const i of cols) for (const t of (r[i] || '').match(WORD) || []) add(t);
  }
  // forms cited in prose that are neither headwords nor example words (found by scanning for v3 letter patterns)
  for (const t of EXTRA_FORMS) K.add(t);
  return K;
}
const EXTRA_FORMS = ['bemmorret', 'beussnou', 'beussourin', 'beustou', 'eus', 'meirtt', 'notto', 'osoheun', 'pikttp',
  'reutto', 'rhiboet', 'rhiitsto', 'rhiiyeplii', 'rhikriuri', 'rhi·iiniir·ros', 'rhi·ii·rhii·niies', 'rhob'];

// ---------------------------------------------------------------- document pass
const STOP = /^## .*(Versioning [Nn]otes|Changelog)/m;

// English words that share a v3 letter pattern (rh, rr, eu, tt); everything else with one is taken as conlang.
const ENGLISH_LOOKALIKE = /^(rhot|rhyth|arr|att|batt|bett|carr|chatt|clutt|committ|corr|curr|gett|irr|lett|matt|mirr|narr|neut|noncommitt|omitt|patt|pitt|putt|recurr|resurr|reuse|settl|sitt|slott|splitt|surr|terr|uncommitt|unsettl|utt|worr|best-att|deferr|preferr|latt)/;
const hasConlangChar = t => CONLANG_CHAR.test(NFC(t).toLowerCase());

function convertSpanText(text, K, log, ctx) {
  const words = text.match(WORD) || [];
  const norm = t => NFC(t).toLowerCase().replace(/^-+|-+$/g, '');
  const known = t => K.has(norm(t));
  // unambiguous: a letter only the conlang uses (a stray æ is GA or IPA unless the form is known)
  const sure = t => hasConlangChar(t) && !(/æ/.test(t) && !known(t)) && !HISTORICAL.has(NFC(t));
  const looksOld = t => /eu|^rh|tt|rr/.test(norm(t)) && !ENGLISH_LOOKALIKE.test(norm(t));
  const conlangish = t => sure(t) || known(t);
  if (IPA_CHAR.test(text) || !words.length) return text;
  // a known plain-ASCII form (split, nott, e, o …) converts only when the whole span reads as conlang
  const whole = words.every(conlangish);
  return text.replace(WORD, t => {
    if (!(sure(t) || (whole && (known(t) || looksOld(t))))) return t;
    const r = [], o = respellWord(t, r);
    for (const x of r) log.review.push({ ...x, ctx });
    if (o !== t) log.changes.push({ from: t, to: o, ctx });
    return o;
  });
}

// Non-conlang words that carry a conlang-looking letter
const NAME_STOP = /^(itô|voilà|naïve|café)/i;

// One pass over a line's words, so no word is converted twice.
//  - a word with a conlang-only letter converts wherever it stands (outside GA italics);
//  - a known plain-ASCII form converts only inside an italic span that reads wholly as conlang.
function convertLine(line, K, log, ctx, etymLine, protect) {
  const norm = t => NFC(t).toLowerCase().replace(/^-+|-+$/g, '');
  const known = t => K.has(norm(t));
  const sure = t => hasConlangChar(t) && !(/æ/.test(t) && !known(t)) && !HISTORICAL.has(NFC(t)) && !NAME_STOP.test(t) && !IPA_CHAR.test(t);
  const looksOld = t => /eu|^rh|tt|rr/.test(norm(t)) && !ENGLISH_LOOKALIKE.test(norm(t));
  const conlangish = t => sure(t) || known(t);
  // IPA between slashes or in phonetic brackets
  // (a slash span with no spaces is always IPA: /ð/, /oːˈðɛː/)
  line = line.replace(/\/[^\/\n*]+\/|\[[^\]\n\s]+\]/g, m => IPA_CHAR.test(m) || /ː/.test(m) || (m[0] === '/' && !/\s/.test(m)) ? protect(m) : m);
  // italic ranges, with bold markers masked out
  const masked = line.replace(/\*\*/g, '\u0001\u0001');
  const ranges = [];
  let first = true;
  for (const m of masked.matchAll(/\*([^*\n]+?)\*/g)) {
    const start = m.index + 1, end = start + m[1].length;
    const before = masked.slice(Math.max(0, m.index - 4), m.index);
    const ga = /<\s*\(?\s*$|GA\s+$/.test(before) || (etymLine && first);
    first = false;
    const words = m[1].match(WORD) || [];
    ranges.push({ start, end, ga, whole: words.length > 0 && words.every(conlangish) && !IPA_CHAR.test(m[1]) });
  }
  const rangeAt = off => ranges.find(r => off >= r.start && off < r.end);
  return line.replace(WORD, (t, off) => {
    const r = rangeAt(off);
    if (r && r.ga) return t;
    if (!(sure(t) || (r && r.whole && known(t)))) return t;
    const rep = [], o = respellWord(t, rep);
    for (const x of rep) log.review.push({ ...x, ctx });
    if (o !== t) log.changes.push({ from: t, to: o, ctx });
    return o;
  });
}

// A backtick span: a whole form is respelt; a grapheme or fragment gets the letter changes only;
// a bracketed tag ([Lexicon: …]) has its conlang words respelt, GA words left alone.
function convertTick(inner, K) {
  if (/\.md|\.py|\.mjs|^#/.test(inner) || IPA_CHAR.test(inner) || HISTORICAL.has(NFC(inner))) return inner;
  const known = t => K.has(NFC(t).toLowerCase()) || EXPLORER.has(NFC(t));
  if (!/\s/.test(inner)) {
    const bare = inner.replace(/^-+|-+$|[.]$/g, '');
    if (!(hasConlangChar(bare) || /rh|rr|eu|tt|th|š/.test(bare) || known(bare))) return inner;
    return inner.replace(bare, known(bare) || bare.length > 4 ? respellWord(bare) : fromCells(body(bare, [])));
  }
  return inner.replace(WORD, (tok, off) => {
    if (/(<|GA)\s*\*?$/.test(inner.slice(Math.max(0, off - 4), off))) return tok;
    return (hasConlangChar(tok) && !/æ/.test(tok)) || known(tok) ? respellWord(tok) : tok;
  });
}

// ⟨…⟩ grapheme brackets: letter changes only (a whole known form is respelt in full)
function convertAngle(inner, K) {
  if (IPA_CHAR.test(inner) || HISTORICAL.has(NFC(inner)) || /œ/.test(inner)) return inner;
  const bare = inner.replace(/^[-‑]+|[-‑]+$/g, '');
  if (!(hasConlangChar(bare) || /rh|rr|eu|tt|th|š/.test(bare))) return inner;
  const known = K.has(NFC(bare).toLowerCase()) || EXPLORER.has(NFC(bare));
  return inner.replace(bare, known ? respellWord(bare) : fromCells(body(bare, [])));
}

function convertMarkdown(src, file, K, log) {
  const stop = src.search(STOP);
  const head = stop >= 0 ? src.slice(0, stop) : src, tail = stop >= 0 ? src.slice(stop) : '';
  const isDict = file.endsWith('dictionary.md');
  const lines = head.split('\n');
  let afterEtym = false, inEntries = false, inFront = false;
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    // dictionary §2–§3 (collation, orthographic notes) are rewritten by hand
    if (isDict && /^## 2\. Collation/.test(line)) inFront = true;
    if (isDict && /^## 4\. Entries/.test(line)) { inEntries = true; inFront = false; }
    if (inFront) continue;
    if (/^- \*\*(Revised|Added):\*\*/.test(line)) continue;   // history lines in examples.md
    const ctx = `${path.basename(file)}:${i + 1}`;
    if (/^#### Etymology/.test(line)) { afterEtym = true; continue; }
    const etymLine = afterEtym && line.trim() !== '';
    if (etymLine) afterEtym = false;
    if (isDict && inEntries && /^### /.test(line)) {
      lines[i] = '### ' + convertSpanText(line.slice(4), new Set([...K, ...((line.slice(4).match(WORD) || []).map(t => NFC(t).toLowerCase()))]), log, ctx);
      continue;
    }
    if (/^- \*\*Conlang:\*\* /.test(line)) {
      const pre = '- **Conlang:** ', rest = line.slice(pre.length);
      lines[i] = pre + rest.replace(WORD, t => { const r = [], o = respellWord(t, r); r.forEach(x => log.review.push({ ...x, ctx })); if (o !== t) log.changes.push({ from: t, to: o, ctx }); return o; });
      continue;
    }
    // backtick spans: protect, and report any that hold an old grapheme
    const ticks = [];
    line = line.replace(/`[^`]*`/g, m => {
      const o = '`' + convertTick(m.slice(1, -1), K) + '`';
      if (o !== m) log.ticks.push({ ctx, span: m, to: o });
      ticks.push(o); return `\u0000${ticks.length - 1}\u0000`;
    });
    line = line.replace(/⟨([^⟩]*)⟩/g, (m, inner) => {
      const o = '⟨' + convertAngle(inner, K) + '⟩';
      if (o !== m) log.ticks.push({ ctx, span: m, to: o });
      ticks.push(o); return `\u0000${ticks.length - 1}\u0000`;
    });
    const protect = m => { ticks.push(m); return `\u0000${ticks.length - 1}\u0000`; };
    line = convertLine(line, K, log, ctx, etymLine, protect);
    for (let k = 0; k < 3; k++) line = line.replace(/\u0000(\d+)\u0000/g, (m, n) => ticks[+n]);
    lines[i] = line;
  }
  return lines.join('\n') + tail;
}

function convertCsv(src, file, K, log) {
  const bom = src.startsWith('﻿') ? '﻿' : '';
  const nl = src.includes('\r\n') ? '\r\n' : '\n';
  const rows = src.replace(/^﻿/, '').split(/\r?\n/).map(r => r.split(','));
  const cols = rows[0].map((h, i) => /conlang|_dl$|form$/.test(h) ? i : -1).filter(i => i >= 0);
  rows.slice(1).forEach((r, k) => cols.forEach(i => {
    if (!r[i]) return;
    r[i] = r[i].replace(WORD, t => { const rep = [], o = respellWord(t, rep); rep.forEach(x => log.review.push({ ...x, ctx: `${path.basename(file)}:${k + 2}` })); if (o !== t) log.changes.push({ from: t, to: o, ctx: `${path.basename(file)}:${k + 2}` }); return o; });
  }));
  return bom + rows.map(r => r.join(',')).join(nl);
}

// ---------------------------------------------------------------- test against the explorer
// The explorer's Dimples columns predate the 2026-11-21 rulings; apply those to its output.
const nth = (s, orig, re, ore, f) => { const ot = [...orig.matchAll(ore)].map(m => m[0]); let n = 0; return s.replace(re, m => f(ot[n++], m)); };
export function ruled(orig, d) {
  if (OVERRIDES[NFC(orig)]) return OVERRIDES[NFC(orig)];
  let s = nth(d, orig, /ss/g, /ś|ss/g, o => o === 'ś' ? 's' : 'ss');
  s = nth(s, orig, /th/g, /þ|ð|th/g, o => o === 'ð' ? 'dh' : o === 'th' ? 't' : 'th');
  s = NFC(NFD(s).replace(/(^|[^q])e([̀-ͯ]*)u/g, '$1e$2a').replace(/š/g, 'sh')).replace(/tt/g, 'x');
  if (T_GLOTTAL.has(NFC(orig))) s = s.replace(/t(?!.*t)/, 'x');
  return AFTER[s] || s;
}
const EXPLORER = new Map();
function loadExplorer(root) {
  for (const w of explorerTable(root)) {
    const formal = NFD(w[0]).includes(GRAVE);
    EXPLORER.set(NFC(w[0]), ruled(w[0], w[formal ? 6 : 5]));
  }
}

function explorerTable(root) {
  const html = fs.readFileSync(path.join(root, 'tools/orthography-explorer/index.html'), 'utf8');
  return JSON.parse(html.match(/^const W = (.*);$/m)[1]);
}

function main() {
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
  const args = process.argv.slice(2);
  loadExplorer(root);
  if (args[0] === '--test') {
    // Tests the rule-based converter alone (explorer lookup off).
    let ok = 0, bad = [];
    for (const w of explorerTable(root)) {
      const formal = NFD(w[0]).includes(GRAVE);
      const got = respellWord(w[0], [], false);
      const want = ruled(w[0], w[formal ? 6 : 5]);
      if (NFC(got) === NFC(want)) ok++; else bad.push(`${w[0]}  got ${got}  explorer ${want}`);
    }
    console.log(`${ok} agree, ${bad.length} differ`); bad.forEach(b => console.log('  ' + b));
    return;
  }
  const write = args[0] === '--write';
  const files = args.slice(1);
  const K = knownForms(root);
  const log = { changes: [], review: [], ticks: [] };
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    const crlf = src.includes('\r\n');
    const norm = src.replace(/\r\n/g, '\n');
    let out = f.endsWith('.csv') ? convertCsv(src, f, K, log) : convertMarkdown(norm, f, K, log);
    if (crlf && !f.endsWith('.csv')) out = out.replace(/\n/g, '\r\n');
    if (write && out !== src) fs.writeFileSync(f, out);
  }
  const uniq = new Map();
  for (const c of log.changes) { const k = c.from + ' → ' + c.to; uniq.set(k, (uniq.get(k) || 0) + 1); }
  const rep = [`# Dimples respell report`, ``, `${log.changes.length} tokens changed (${uniq.size} distinct).`, ``, `## Needs review`, ``,
    ...[...new Map(log.review.map(r => [r.word + r.issue, r])).values()].map(r => `- *${r.word}* — ${r.issue} (${r.ctx})`), ``,
    `## Backtick spans converted (check those that named an old mark)`, ``, ...log.ticks.map(t => `- ${t.ctx}: ${t.span} → ${t.to}`), ``,
    `## Distinct changes`, ``, ...[...uniq].sort().map(([k, n]) => `- ${k}${n > 1 ? ` (${n})` : ''}`), ``];
  const rp = args.find(a => a.startsWith('--report=')) ;
  console.log(rep.slice(0, 3).join('\n'));
  const reportPath = process.env.REPORT || path.join(os.tmpdir(), 'respell-dimples-report.md');
  fs.writeFileSync(reportPath, rep.join('\n'));
  console.log(`Report: ${reportPath}`);
}

if (process.argv[1] && process.argv[1].endsWith('respell-dimples.mjs')) main();
