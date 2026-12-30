// The lesson parts, used as a learner would:  node src/lib/lesson-parts/test/check.mjs
// Real key presses, clicks and taps in a headless browser. No lesson form is written here:
// answers come from the lesson file, or are made-up strings that test one rule each.
import { open } from './browser.mjs';
import { layoutText, readEditor } from '../sync-editor-layout.mjs';
import { readFileSync } from 'node:fs';

let bad = 0;
const ok = (what, yes, got) => { if (!yes) bad++; console.log(`${yes ? '  ok  ' : ' FAIL '} ${what}${yes ? '' : `  → ${JSON.stringify(got)}`}`); };
const eq = (what, a, b) => ok(what, JSON.stringify(a) === JSON.stringify(b), a);

const editor = readEditor();
ok('the layout is the Editor’s', readFileSync(new URL('../editor-layout.json', import.meta.url), 'utf8').replace(/\r\n/g, '\n') === layoutText());

const page = await open('index.html?bare', { w: 1280, h: 800 });
const type = (...answers) => page.run(`void T.type(${JSON.stringify(answers)})`);
const press = async (keys) => { for (const k of keys) await page.key(k); };
const next = () => page.run(`document.querySelector('.tw-key.is-next')?.dataset.k ?? null`);
const line = () => page.run(`document.querySelector('.tw-line').textContent.replace(/\\u200b/g, '')`);
const missed = () => page.run(`[...document.querySelectorAll('.tw-ch.is-missed')].map((e) => e.firstChild.data)`);
const heard = () => page.run('T.heard.slice()');
const result = () => page.until('T.results[0]', 5000);
/** Follow the blink to the end, by `how`. */
const follow = async (how) => { const did = []; for (let i = 0; i < 200; i++) { const k = await next(); if (k === null || (await page.run(`!!document.querySelector('.tw.is-done')`))) break; did.push(k); await how(k); } return did; };
try {
  await page.until('window.T && document.fonts.status === "loaded"');
  const forms = await page.run('[...Object.values(T.forms), ...Object.values(T.patterns)].map((w) => w.form)');
  // and the settled spellings, on their way into the lessons
  try { forms.push(...[...readFileSync(new URL('../../../../../planning/lesson-forms.md', import.meta.url), 'utf8').split('\n## ').find((s) => s.startsWith('Changes at a glance')).matchAll(/\| \*\*(.+?)\*\* \|/g)].map((m) => m[1])); } catch {}

  console.log('\nTyping');
  let mismatch = [];
  for (const f of forms) {
    await type(f);
    const keys = await follow((k) => page.key(k)), r = await result();
    // the same keys in the Editor give the same letters (ä, retired, has no key)
    let v = '';
    for (const k of keys) { const e = k === 'Enter' ? null : editor.orthoKey(v, v.length, k, 'NFC'); v = e ? v.slice(0, e.from) + e.text : v + k; }
    const plain = (s) => s.normalize('NFC').toLowerCase().replace(/ä/g, 'a').replace(/[^\p{L}\p{M} ]/gu, '');
    if (r.missed.length || r.answer !== f || r.typed !== f || plain(v) !== plain(f)) mismatch.push([f, r, v]);
  }
  ok(`following the blink types every lesson form (${forms.length}) without a miss, as in the Editor`, !mismatch.length, mismatch);

  await type('tab');
  await press('x'); eq('a wrong letter stays out', [await line(), await next(), (await heard()).at(-1)], ['', 't', 'wrong']);
  await press('TAB'); eq('capital letters are fine', (await result()).typed, 'tab');

  await type('kommi');
  await press('kom'); eq('a doubled letter: the same key again, and it shows', [await next(), await page.run(`document.querySelector('.tw-key.is-next').classList.contains('is-again')`)], ['m', true]);
  await press('i'); eq('leaving out the second is a wrong letter, not a missed mark', [await line(), await missed(), (await heard()).at(-1)], ['kom', [], 'wrong']);
  await press('mi'); eq('…and it can be put in', [(await result()).missed, (await result()).wrong], [[], 1]);

  await type('kóta');
  await press('ko'); eq('the mark’s key comes after its letter', await next(), 'f');
  await press('t'); eq('a missing mark goes in, red, with its own sound', [await line(), await missed(), (await heard()).at(-1)], ['kot', ['o'], 'missed']);
  await press('a');
  eq('…and is noted', (await result()).missed, [{ at: 1, word: 0, wanted: 'ó', typed: 'o' }]);
  eq('the finished line has the right spelling, still marked', [await missed(), await page.run(`document.querySelector('.tw-ch.is-missed s').textContent`)], [['ó'], 'o']);
  const look = await page.run(`(() => { const e = document.querySelector('.tw-ch.is-missed'), s = getComputedStyle(e); return [s.fontWeight, s.color, getComputedStyle(e, '::after').backgroundImage.includes('png')]; })()`);
  eq('bold, red and underlined', look, ['700', 'rgb(179, 38, 30)', true]);

  await type('kóta');
  await press('koj'); eq('a wrong mark goes in, red', [await line(), await missed(), (await heard()).at(-1)], ['kǫ', ['ǫ'], 'missed']);
  await press(['Backspace']); eq('Backspace takes the mark off first', [await line(), await missed(), await next()], ['ko', [], 'f']);
  await press('fta'); eq('…and put right, it isn’t noted', (await result()).missed, []);

  await type('ą́b'); await press('a'); const two = [await next()]; await press('j'); two.push(await next()); await press('fb');
  eq('two marks, one after the other', [two, (await result()).missed], [['j', 'f'], []]);
  await type('táab'); await press('ta'); const aa = [await next()]; await press('f'); aa.push(await next(), await page.run(`document.querySelector('.tw-key.is-next').classList.contains('is-again')`)); await press('ab');
  eq('a long vowel with a mark on its first half: the second half shows as a repeat', [aa, (await result()).missed], [['f', 'a', true], []]);
  await type('bélló'); await press('bello'); await press(['Enter']); eq('two acutes, both missed: two notes', (await result()).missed.map((m) => m.at), [1, 4]);
  await type('bélló'); await press('beflloj'); const half = await missed(); await press(['Backspace']); await press(['Enter']); eq('…and each judged for itself', [half, (await result()).missed.map((m) => m.at)], [['ǫ'], [4]]);
  await type('Ŕl'); await press('rf'); eq('ŕ straight from r', [await line(), await missed()], ['Ŕ', []]);
  await type('Ŕl'); await press('rv'); const dot = [await line(), await missed(), await next()]; await press('fl'); eq('…or by way of ṙ', [dot, (await result()).missed], [['Ṙ', [], 'f'], []]);
  await type('Ŕl'); await press('rvl'); eq('…but the dot alone is a miss', (await result()).missed.map((m) => [m.wanted, m.typed]), [['Ŕ', 'Ṙ']]);
  await type('kǫ'); await press('ko'); eq('a mark missing at the very end waits', [await next(), await page.run('T.results.length')], ['j', 0]);
  await press(['Enter']); eq('Enter ends it without', (await result()).missed.length, 1);
  await type('kó'); await press(['k', 'ó']); eq('a keyboard that has the letter can type it whole', (await result()).missed, []);

  await type('Ab c, d·e!');
  await press('ab'); eq('the space bar is next', await next(), ' ');
  await press('cde'); eq('spaces, commas, · and ! see to themselves', [(await result()).typed, (await result()).wrong], ['Ab c, d·e!', 0]);
  await type('ab, c'); await press(['a', 'b', ',', ' ', ' ', 'c']); eq('typing them does no harm', [(await result()).typed, (await result()).wrong], ['ab, c', 0]);
  await type('ab cd'); await press(['a', 'b', ' ', 'c', 'Backspace', 'Backspace', 'Backspace', 'Backspace', 'Backspace']); eq('Backspace goes all the way back', [await line(), await next()], ['', 'a']);

  console.log('\nTwo orders');
  const both = await page.run('T.texts(T.orders)');
  ok('there are two', both.length === 2 && both[0] !== both[1], both);
  await page.run('void T.type(T.texts(T.orders))');
  const fork = [...both[0]].findIndex((c, i) => c !== both[1][i]);
  await press([...both[0].slice(0, fork).normalize('NFD').replace(/\p{M}/gu, '')].filter((c) => /[a-z ]/i.test(c)));
  const usual = await next(), other = both[1][fork].normalize('NFD')[0];
  await press(other);
  ok('the blink goes over to the order the learner started', usual !== other && (await line()).trimEnd().endsWith(other), [usual, other, await line()]);
  await follow((k) => page.key(k)); eq('…to its end', [(await result()).answer, (await result()).index], [both[1], 1]);
  eq('the bubble is told the finished words', await page.run('T.words'), both[1].split(' '));

  console.log('\nSentences');
  const s = await page.run(`(() => { const { orders: o, form, patterns: p, parseTreat: t } = T, L = (x) => x.tokens.map((k) => k.label);
    const down = L(o[1]).map(() => undefined), n = L(o[0]).length, first = L(o[0]).findIndex((l, i) => l !== L(o[1])[i]);
    const put = [...down]; put[first] = L(o[1])[first];
    const all = ['count', 'vessel', 'topping'], end = (got, wanted, parts = all) => T.endedUpWith(p['end-up'], t(got), t(wanted), parts, form).map((x) => x.ids.join(' '));
    const got = T.endedUpWith(p['end-up'], t('cup:mint*'), t('cup:mint+mint*'), all, form);
    return { either: [T.fitsSomeOrder(o, down, first, L(o[0])[first]), T.fitsSomeOrder(o, down, first, L(o[1])[first])],
      mixed: T.fitsSomeOrder(o, put, first + 1, L(o[0])[first + 1]), one: T.acceptedOrders('get-oneself', p['get-oneself'], t('cup:mint'), ['vessel', 'topping'], form).length,
      clips: o.map((x) => x.clips), got: got.map((x) => [x.text, x.clips]), want: p['end-up'].form + ' ' + form('one'),
      ends: [end('cup:chocolate*', 'cup:mint*'), end('cup:chocolate+chocolate*', 'cup:mint*'), end('cup:mint', 'cone:mint+mint', ['count']), end('cone:chocolate', 'cup:mint'), end('cup:chocolate*', 'cone:mint'), end('cone:chocolate', 'cone:mint*'), end('cone:mint', 'cone:mint+mint*')],
      play: [['cup:mint', 'cone:mint'], ['cone:mint', 'cone:mint+mint'], ['cup:mint', 'cone:mint+mint'], ['cone:hoho'.replace('hoho', 'chocolate'), 'cone:mint']].map(([g, w]) => { const o = T.endedUpWith(p['end-up'], t(g), t(w), all, form)[0]; return [T.clipsToPlay(o, () => true).join(' '), T.clipsToPlay(o, () => false).join(' ')]; }),
      vessel: [['cup:mint', 'cone:mint'], ['cone:mint*', 'cup:mint'], ['cup:mint', 'cone:mint*']].map(([g, w]) => T.endedUpWith(p['end-up'], t(g), t(w), all, form).map((x) => [x.text, x.clips])),
      vesselWant: ['cup', 'cone', 'cup'].map((v) => [[[p['end-up'].form, form('a'), form(v)].join(' '), ['ended', 'a', v]]]),
      none: [['cone:mint', 'cone:mint*'], ['cone:mint*', 'cone:mint'], ['cone:mint', 'cone:mint']].map(([g, w]) => [end(g, w).length, !!T.outcomeProblem(t(g), t(w), all)]) }; })()`);
  eq('tiles: either phrase may come first, but they don’t mix', [s.either, s.mixed], [[true, true], false]);
  eq('one phrase: one order', s.one, 1);
  eq('recordings follow the order', s.clips, [['got-mint', 'two', 'in-cup', 'with-sprinkles'], ['got-mint', 'two', 'with-sprinkles', 'in-cup']]);
  eq('only the number wrong: no flavor', s.got, [[s.want, ['ended', 'one']]]);
  eq('named: only the flavor; flavor and number; a cup nobody mentioned isn’t; flavor and cone; all three, both orders; missing sprinkles passed over', s.ends, [['chocolate'], ['chocolate two'], ['one'], ['chocolate in-cone'], ['chocolate in-cup with-sprinkles', 'chocolate with-sprinkles in-cup'], ['chocolate'], ['one']]);
  eq('one recording for the whole if there is one, else the pieces', s.play, [['ended-cup', 'ended a cup'], ['ended-one-scoop', 'ended one'], ['ended-one-scoop in-cup', 'ended one in-cup'], ['ended-chocolate', 'ended-chocolate']]);
  eq('only the cup or cone wrong, sprinkles or not: “ended up with a cup”', s.vessel, s.vesselWant);
  eq('sprinkles alone: none made up, and a reason', s.none, Array(3).fill([0, true]));

  // "in a cup" as three words, whatever the lesson file has at the moment
  const three = await page.run(`(() => { const { patterns: p, parseTreat: t } = T, f = (id) => id.startsWith('in-') ? 'enhhii ' + T.form('a') + ' ' + T.form(id.slice(3)) : T.form(id);
    const L = (o) => o.tokens.map((k) => k.label);
    /** set the tiles of one order down from the left: does each fit, and nothing of the other order once they have parted? */
    const lay = (o, k) => { const down = L(o[k]).map(() => undefined), mine = L(o[k]), other = L(o[1 - k]); let apart = false; return mine.every((l, i) => { const fine = T.fitsSomeOrder(o, down, i, l) && !(apart && other[i] !== l && T.fitsSomeOrder(o, down, i, other[i])); down[i] = l; apart ||= other[i] !== l; return fine; }); };
    return ['cup', 'cone'].map((v) => { const o = T.acceptedOrders('get-oneself', p['get-oneself'], t(v + ':mint*'), ['vessel', 'topping'], f), lead = p['get-oneself'].form + ' ' + f('mint') + ' ';
      return { texts: T.texts(o), want: [lead + f('in-' + v) + ' ' + f('with-sprinkles'), lead + f('with-sprinkles') + ' ' + f('in-' + v)], tiles: [lay(o, 0), lay(o, 1)], sound: [T.articleProblem(v, f), !!T.articleProblem(v, (id) => id.startsWith('in-') ? 'enhhiía ' + T.form(v) : T.form(id))] }; }); })()`);
  for (const v of three) {
    eq(`three words stay together when the phrases swap: ${v.want[1]}`, [v.texts, v.tiles], [v.want, [true, true]]);
    eq('…and hold the one article', v.sound, [null, true]);
    for (const k of [0, 1]) {
      await page.run(`void T.type(${JSON.stringify(v.texts)})`);
      const at = [...v.texts[k]].findIndex((c, i) => c !== v.texts[1 - k][i]), bare = (s) => [...s.normalize('NFD').replace(/\p{M}/gu, '')];
      await press(bare(v.texts[k].slice(0, at + 1)));
      await follow((x) => page.key(x)); const got = await result();
      eq(`typed to its end, ${k ? 'swapped' : 'as usual'}`, [got.answer, got.missed, got.wrong], [v.texts[k], [], 0]);
    }
  }

  console.log('\nLeaving in the middle');
  await type('kóta'); await press('ko'); await page.run('T.abort()');
  await press('tafx'); await page.sleep(300);
  eq('all gone, silent, and nothing reported', [await page.run(`document.querySelectorAll('.tw').length`), (await heard()).length, await page.run('T.results.length')], [0, 2, 0]);
  await type('ko'); await press('ko'); await page.run('T.abort()'); await page.sleep(900);
  eq('…also between the last letter and the end', await page.run('T.results.length'), 0);

  console.log('\nThe dictionary');
  const entry = { slug: 'tst', headword: 'kóta', ipa: '/x/', pos: 'n.', gloss: 'a test', html: '<h4>Etymology</h4><p>See <a class="cl-ref cl-dict" href="/ref_grammar/dictionary/#two"><em>two</em></a>.</p><p class="cl-entry-more"><a href="/ref_grammar/dictionary/dictionary/#kóta">the full entry</a></p>', audio: ['/a.mp3'] };
  await page.run(`(() => { const E = ${JSON.stringify(entry)}; window.fetch = async (u) => { const J = (x) => new Response(JSON.stringify(x));
    if (u.endsWith('entries/index.json')) return J({ slugs: ['tst', 'two'], forms: { 'kóta': 'tst', two: 'two' } });
    if (u.endsWith('/tst.json')) return J(E); if (u.endsWith('/two.json')) return J({ ...E, slug: 'two', headword: 'two' }); return new Response('', { status: 404 }); }; })()`);
  const shown = () => page.run(`[...document.querySelectorAll('.lp-pane .lp-headword, .lp-pane .lp-here')].map((e) => e.textContent.trim())`);
  await page.run(`void (T.type(['kota']), T.say('Kóta, zed!'))`);
  const c0 = await page.run('T.lessonClicks');
  await page.click('.lp-word'); await page.until(`document.querySelector('.lp-headword')`); await page.sleep(350);
  eq('a word opens its entry', await shown(), ['kóta']);
  eq('…without the lesson hearing of it', await page.run('T.lessonClicks'), c0);
  const over = await page.run(`(() => { const a = document.querySelector('.lp-pane').getBoundingClientRect(), b = document.querySelector('.who').getBoundingClientRect(), c = document.querySelector('.pl-bubble').getBoundingClientRect(); const hit = (r) => a.left < r.right && r.left < a.right && a.top < r.bottom && r.top < a.bottom; return [hit(b), hit(c)]; })()`);
  eq('it covers neither the speaker nor the bubble', over, [false, false]);
  await press('ko'); eq('typing goes on beside it', await line(), 'ko');
  await page.run(`window.open = (u) => { window.opened = decodeURIComponent(u); }`); await page.click('.cl-entry-more a');
  ok('“the full entry” opens beside the lesson', await page.run(`window.opened?.endsWith('#kóta') && document.querySelector('.lp-headword').textContent === 'kóta'`));
  await page.click('.lp-entry a'); await page.until(`document.querySelector('.lp-headword').textContent === 'two'`); ok('a link to another entry opens in the pane', true);
  await page.click('.lp-fold'); eq('it folds', await page.run(`[document.querySelector('.lp-fold').ariaExpanded, getComputedStyle(document.querySelector('.lp-body')).display]`), ['false', 'none']);
  await page.click('.lp-fold'); await page.key('Escape');
  eq('Escape closes it and the focus goes back to the word', await page.run(`[T.pane.isOpen, document.activeElement.className]`), [false, 'lp-word']);
  await page.key('Tab'); await page.key('Enter'); await page.sleep(400);
  eq('by keyboard; a word without an entry has the lesson’s form', [await page.run('T.pane.isOpen'), await shown()], [true, ['zed']]);
  await page.click('.lp-close'); await page.sleep(300); eq('the cross closes it', await page.run(`document.querySelector('.lp-pane').hidden`), true);
  await page.run(`void T.pane.openEntry('zedth', { word: { form: 'zedth', gloss: 'zedded', lemma: 'kóta' } })`); await page.until(`document.querySelector('.lp-headword')`);
  eq('an inflected word names its entry', await shown(), ['zedth zedded', 'kóta']);
  eq('index shapes', await page.run(`[{ a: 's' }, { forms: { a: 's' } }, { a: { slug: 's' } }, { a: ['s'] }, [{ slug: 's', headword: 'a' }], { slugs: { s: 'a' } }].map((d) => T.readIndex(d)('A!'))`), Array(6).fill('s'));
  await page.run('T.pane.close()');
  // from here on the real dictionary, on a fresh page: each word of a phrase by itself, clicked
  await page.run('delete window.T; location.reload()').catch(() => {}); await page.until('window.T && document.fonts.status === "loaded"');
  const slugs = readFileSync(new URL('../../../../../planning/lesson-forms.md', import.meta.url), 'utf8').split('\n').filter((l) => /\`\s*\|$/.test(l)).flatMap((l) => [...l.split('|').at(-2).matchAll(/\`([^\`]+)\`/g)].map((m) => m[1]));
  const lost = await page.run(`fetch('/ref_grammar/dictionary/entries/index.json').then((r) => r.json()).then((d) => { const look = T.readIndex(d); return ${JSON.stringify(slugs)}.filter((s) => look(s) !== s); })`);
  ok(`every lesson word’s entry is there (${slugs.length})`, slugs.length > 20 && !lost.length, lost);
  await page.run(`void T.pane.openEntry('O', { word: { form: 'O!', lemma: 'o-thanks' } })`); await page.until(`document.querySelector('.lp-headword')`);
  eq('“O!” opens its own entry, not the other o', await page.run(`document.querySelector('.cl-entry-more a').hash`).then(decodeURIComponent), '#o-thanks'); await page.key('Escape'); await page.sleep(300);
  for (const phrase of ['enhhii a rhip', 'enhhii a hǫ']) {
    await page.run(`T.say(${JSON.stringify(phrase)})`);
    const opened = [];
    for (let i = 0; i < 3; i++) {
      await page.run(`document.querySelectorAll('.lp-word').forEach((b, i) => (b.id = 'w' + i))`);
      await page.click('#w' + i);
      opened.push(await page.until(`document.querySelector('.lp-headword')?.textContent`));
      await page.key('Escape'); await page.sleep(300);
    }
    eq(`each word of “${phrase}” opens its own entry`, opened, phrase.split(' '));
  }

  console.log('\nA phone');
  await page.size(360, 700, true);
  await page.run(`void T.type([T.form('coconut') + ' ' + T.form('in-cone')])`); await page.sleep(100);
  await follow((k) => page.tap(`.tw-key[data-k="${k}"]`)); const r = await result();
  eq('tapped to the end, each tap once', [r.missed, r.wrong, r.typed === r.answer], [[], 0, true]);
  await type('hokwa'); eq('nothing hangs over the edge', await page.run(`[document.documentElement.scrollWidth <= innerWidth, document.querySelector('.tw-body').getBoundingClientRect().left >= 0]`), [true, true]);
  await page.run(`void T.pane.openEntry('kóta')`); await page.sleep(500);
  eq('the dictionary is a sheet at the bottom', await page.run(`(() => { const p = document.querySelector('.lp-pane'), r = p.getBoundingClientRect(); return [p.dataset.side, r.width, Math.round(r.bottom)]; })()`), ['bottom', 360, 700]);
  eq('no errors in the page', page.errors, []);
} finally { await page.close(); }
console.log(bad ? `\n${bad} failed` : '\nall well');
process.exitCode = bad ? 1 : 0;
