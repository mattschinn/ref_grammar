// The respelling logic, shared by build.mjs and the page (build.mjs pastes it in, minus `export`).
//
// A word is a list of segments: a plain string is copied as it is; an object is a vowel under
// discussion: { t: today's letters, k: kind, p: pitch accent, s: written stress, n: nasal }.
// Kinds:  O  ou /oː/     A  aa /ɑ/ (was au)     U  iu /ɪː/     a  plain a said /ɑ/     E  ä, now /ɐ/
//         q  a vowel left alone because its sound isn't certain
const ACUTE = '\u0301', OGONEK = '\u0328';
// [switch off, switch on]. The docs today: O off, A on, U off. A plain a, when respelled, follows A.
const PAIR = { O: ['ou', 'oo'], A: ['au', 'aa'], U: ['iu', 'uu'] };
const bare = s => s.normalize('NFD').replace(/[\u0301\u0328]/g, '').normalize('NFC');
const noMarks = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');

// opts: { O, A, U, a, E: booleans; tune: today|split|first|second|both; nose: first|second|both }
const target = (seg, o) => seg.k === 'a' ? (o.a ? PAIR.A[+!!o.A] : bare(seg.t).toLowerCase()) : seg.k === 'E' ? (o.E ? 'a' : 'ä') : PAIR[seg.k][+!!o[seg.k]];

function marked(seg, letters, o) {
  const m = [new Set(), new Set()];
  const put = (mark, where) => { if (where !== 'second') m[0].add(mark); if (where !== 'first') m[1].add(mark); };
  // "today": pitch on the first letter, stress on the second; but aa takes either on the first (eáa, thráaei)
  const tune = o.tune === 'today' && letters === 'aa' ? 'first' : o.tune;
  const split = tune === 'split' || tune === 'today';
  if (seg.n) put(OGONEK, o.nose);
  if (seg.p) put(ACUTE, split ? 'first' : tune);
  if (seg.s) put(ACUTE, split ? 'second' : tune);
  return m.map((x, i) => (letters[i] + (x.has(OGONEK) ? OGONEK : '') + (x.has(ACUTE) ? ACUTE : '')).normalize('NFC')).join('');
}
function segOut(seg, o) {
  if (typeof seg === 'string') return seg;
  if (o.asWritten || seg.k === 'q') return seg.t;
  const to = target(seg, o);
  if (to.length === 1) return seg.k === 'E' && o.E ? seg.t.normalize('NFD').replace(/\u0308/g, '').normalize('NFC') : seg.t;
  if (o.tune === 'today' && o.nose === 'second' && bare(seg.t).toLowerCase() === to) return seg.t;
  const out = marked(seg, to, o);
  return /^\p{Lu}/u.test(seg.t) ? out[0].toUpperCase() + out.slice(1) : out;
}
const spell = (segs, o) => segs.map(s => segOut(s, o)).join('');
const NOW = { O: false, A: true, U: false, a: false, E: false, tune: 'today', nose: 'second', asWritten: true };
const differs = (seg, o) => typeof seg !== 'string' && segOut(seg, o) !== seg.t;

// How many ways can the spelling be cut into the letters of the system? 1 is what we want;
// 0 means the rules can't read it; 2 or more means it is ambiguous. Marks are ignored.
function readings(word, o) {
  const vowels = ['a', 'e', 'i', 'o', 'ä', 'ii', 'iiy', 'iie', 'ea', 'ei', 'ia', 'oö'];
  vowels.push(o.O ? 'oo' : 'ou', o.A ? 'aa' : 'au', o.U ? 'uu' : 'iu');
  const all = [];
  const go = (w, i, prev, acc) => {
    if (i >= w.length) { all.push(acc.join('|')); return; }
    const c = w[i];
    if (!/[aeiouäö]/.test(c)) {
      if (c === 'q') { if (w[i + 1] === 'u') go(w, i + 2, '', [...acc, 'qu']); return; }
      go(w, i + 1, '', [...acc, c]); return;
    }
    for (const g of vowels) if (w.startsWith(g, i)) {
      // two vowels in a row may not meet in the same letter where doubling means one vowel
      if (prev && prev === g[0] && (g[0] === 'i' || (g[0] === 'o' && o.O) || (g[0] === 'a' && o.A) || (g[0] === 'u' && o.U))) continue;
      go(w, i + g.length, g.at(-1), [...acc, g]);
    }
  };
  for (const part of bare(word.toLowerCase()).split(/[^\p{L}]+/u)) if (part) {
    const n = all.length; go(part, 0, '', []);
    if (all.length === n) return [];
    if (all.length > n + 1) return all.slice(n);
  }
  return [all.join(' ')];
}

function analyse(words, o) {
  const rows = words.map(w => ({ w, now: spell(w.segs, NOW), out: spell(w.segs, o) }));
  const changed = rows.filter(r => r.now !== r.out);
  const by = {};
  for (const k of ['O', 'A', 'U', 'a', 'E']) by[k] = rows.filter(r => r.w.segs.some(s => s.k === k && differs(s, o))).length;
  const len = s => [...s.normalize('NFC')].length;
  const total = changed.reduce((n, r) => n + len(r.out) - len(r.now), 0);
  // pairs: identical, or identical once the marks are off
  const pairsBy = f => {
    const m = new Map(), out = [];
    rows.forEach(r => { const key = f(r.out).toLowerCase(); (m.get(key) || m.set(key, []).get(key)).push(r); });
    for (const g of m.values()) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++)
      if (g[i].now.toLowerCase() !== g[j].now.toLowerCase()) out.push([g[i], g[j]]);
    return out;
  };
  const same = pairsBy(s => s);
  const near = pairsBy(noMarks).filter(([a, b]) => a.out.toLowerCase() !== b.out.toLowerCase() && noMarks(a.now).toLowerCase() !== noMarks(b.now).toLowerCase());
  const already = [];
  const seen = new Map();
  rows.forEach(r => { const k = r.now.toLowerCase(); if (seen.has(k)) already.push([seen.get(k), r]); else seen.set(k, r); });
  // strings the rules read in no way, or in several, and didn't before
  const odd = rows.map(r => ({ r, before: readings(r.now, NOW), after: readings(r.out, o) }))
    .filter(x => !x.after.length || x.after.length > Math.max(1, x.before.length));
  // letters → sounds under this choice
  const sounds = {};
  const add = (letters, sound, r) => { const s = (sounds[letters] ??= {}); (s[sound] ??= new Set()).add(r.out); };
  const SOUND = { O: '/oː/', A: '/ɑ/', U: '/ɪː/', a: '/ɑ/', E: '/ɐ/' };
  for (const r of rows) for (const s of r.w.segs) {
    if (typeof s === 'string') continue;
    add(bare(segOut(s, o)).toLowerCase(), s.snd ? s.snd : s.k === 'q' ? 'not recorded' : s.k === 'E' && !o.E ? '/æ/, now /ɐ/' : SOUND[s.k], r);
  }
  return { rows, changed, by, total, avg: changed.length ? total / changed.length : 0, same, near, already, odd, sounds };
}

export { spell, segOut, target, differs, NOW, analyse, readings, bare, noMarks };
