// Play the picture lessons in a real (headless) browser, start to finish, by answering
// every step: tiles are dragged and tapped, sentences typed, ice creams scooped.
//
//   node scripts/play-lessons.mjs                       # all lessons, two at a time
//   node scripts/play-lessons.mjs c1-l3 --shots out/    # one lesson, with a picture of every step
//   options: --wrong        a wrong answer first, in every exercise
//            --phone        390 × 844 with a finger, instead of 1280 × 800 with a mouse
//            --size 844x390 another window
//            --step 12 / --step 12-15   only these steps (0-based, as in the page's ?step=)
//            --film 700      with --shots: also a picture every 700 ms of the lesson's time, for what happens between the exercises (use --speed 1 or 2)
//            --speed 8      how much faster than life (1: as a learner sees it)
//            --no-gpu       for a machine without a graphics card (about five times slower)
//            --port 4417    for its own dev server; --use-port 4321: one that is already running
//
// It fails (exit 1) on an error in the console, a step that doesn't finish, a bubble off the
// picture, or a typewriter over the one who speaks. The page's clock runs faster (timers,
// performance.now, recordings); the lesson's own code is the one everybody gets. What to answer
// comes from the player itself, with ?log=1 (window.plAsk in src/lib/picture-engine.ts).

import { mkdirSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { browse } from '../src/lib/lesson-parts/test/browser.mjs';

const site = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2), VALUES = ['shots', 'size', 'step', 'speed', 'film', 'port', 'use-port'], FLAGS = ['wrong', 'phone', 'no-gpu'];
const opt = {}, ids = [];
for (let i = 0; i < args.length; i++) {
  const k = args[i].replace(/^--/, '');
  if (!args[i].startsWith('--')) ids.push(args[i]);
  else if (VALUES.includes(k)) opt[k] = args[++i];
  else if (FLAGS.includes(k)) opt[k] = true;
  else { console.error(`unknown option ${args[i]}`); process.exit(2); }
}
const all = readdirSync(path.join(site, 'src/content/picture-lessons')).filter((f) => f.endsWith('.yaml')).map((f) => f.slice(0, -5)).sort();
const lessons = ids.length ? ids : all;
for (const id of lessons) if (!all.includes(id)) { console.error(`no lesson ${id} (there are ${all.join(', ')})`); process.exit(2); }
const [w, h] = (opt.size ?? (opt.phone ? '390x844' : '1280x800')).split('x').map(Number);
const speed = Number(opt.speed ?? 8);
const [from, to] = opt.step ? [Number(opt.step.split('-')[0]), Number(opt.step.split('-')[1] ?? opt.step.split('-')[0])] : [0, Infinity];
if (opt.shots) mkdirSync(opt.shots, { recursive: true });

/** The faster clock. Only waiting is shorter: everything still happens, in the same order. */
const clock = (k) => `(() => {
  const k = ${k}, t0 = performance.now(), d0 = Date.now(), now = performance.now.bind(performance), date = Date.now, set = window.setTimeout, raf = window.requestAnimationFrame;
  performance.now = () => t0 + (now() - t0) * k;
  Date.now = () => d0 + (date() - d0) * k;
  window.setTimeout = (fn, ms = 0, ...a) => set(fn, ms / k, ...a);
  window.requestAnimationFrame = (fn) => raf(() => fn(performance.now()));
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { this.defaultPlaybackRate = this.playbackRate = Math.min(16, k); return play.call(this); };
})();`;

/** What the page is waiting for, and whether everything is where it should be. */
const LOOK = `(() => {
  const root = document.querySelector('.pl-lesson'), q = (s) => root.querySelector(s), box = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
  const mid = (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
  const over = q('.pl-overlay'), bad = [];
  for (const b of over.querySelectorAll('.pl-bubble:not(.is-away), .pl-thought:not(.is-gone)')) {
    const off = Math.max(-b.offsetLeft, -b.offsetTop, b.offsetLeft + b.offsetWidth - over.clientWidth, b.offsetTop + b.offsetHeight - over.clientHeight);
    for (const c of b.querySelectorAll('.pl-slots, .lp-line')) if (c.offsetLeft + c.offsetWidth > b.offsetWidth) bad.push('words stick out of a bubble');
    if (off > 2) bad.push('a bubble is ' + Math.round(off) + ' px off the picture: ' + b.textContent.trim().slice(0, 60));
  }
  const tw = q('.tw'), who = window.plSpeaker?.();
  if (tw && who && !document.getAnimations().some((a) => a.effect?.target === q('.pl-stage'))) {
    const t = box(tw), x = Math.min(t.x + t.w, who.x + who.width) - Math.max(t.x, who.x), y = Math.min(t.y + t.h, who.y + who.height) - Math.max(t.y, who.y);
    if (x > 4 && y > 4) bad.push('the typewriter covers ' + Math.round(y) + ' px of the one who speaks');
    if (t.x < -1 || t.x + t.w > innerWidth + 1 || t.y + t.h > innerHeight + 1) bad.push('the typewriter is ' + Math.round(Math.max(-t.x, t.x + t.w - innerWidth, t.y + t.h - innerHeight)) + ' px off the screen');
  }
  const ask = window.plAsk, tile = (k) => { const e = k && [...root.querySelectorAll('.pl-tile:not(:disabled)')].find((t) => t.dataset.key === k && !t.closest('.is-locked')); return e ? mid(e) : null; };
  const next = q('.pl-next'), spot = q('.pl-slot.is-active') ?? q('.pl-bubble.is-aim') ?? q('.pl-bubble.is-blank'), desk = q('.pl-desk');
  const scoops = desk && !desk.inert && ask?.order ? { order: ask.order, on: [...desk.querySelectorAll('.pl-scoop')].map((e) => ({ cls: e.className, label: e.getAttribute('aria-label'), at: mid(e) })), bell: mid(desk.querySelector('.pl-bell')), ready: !desk.querySelector('.pl-bell').disabled } : null;
  return {
    step: root.dataset.step, waiting: root.classList.contains('is-waiting'), white: !!q('.pl-veil.is-on'), bad, bubbles: over.querySelectorAll('.pl-bubble').length,
    next: next ? mid(next) : null, stage: mid(q('.pl-stage')), spot: spot ? mid(spot) : null,
    ask: ask ? { ...ask, at: tile(ask.tile), wrongAt: tile(ask.wrong) } : null,
    key: tw && !tw.inert ? tw.querySelector('.tw-key.is-next')?.dataset.k ?? null : null,
    typed: tw?.querySelector('.tw-line').textContent, scoops, close: q('.pl-close') ? mid(q('.pl-close')) : null,
  };
})()`;

async function playLesson(id, port) {
  const t0 = Date.now(), problems = new Set(), add = (step, m) => problems.add(`${id} step ${step}: ${m}`);
  const p = await browse(`http://localhost:${port}/ref_grammar/lessons/chapter/${id}/?log=1${from ? `&step=${from}` : ''}`, { w, h, phone: !!opt.phone, init: clock(speed), angle: opt['no-gpu'] ? 'swiftshader' : 'default' });
  const tap = async (at) => { await p.point('down', at); await p.point('up', at); };
  /** the first tile of a step is dragged, the others are tapped */
  const drag = async (a, b) => { await p.point('down', a); for (const f of [0.1, 0.5, 1]) await p.point('move', { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }); await p.point('up', b); };
  let step = null, steps = 0, moved = Date.now(), shot = '', dragged = false, erred = 0;
  const wrongDone = new Set();
  try {
    await p.until(`document.querySelector('.pl-lesson')?.dataset.step !== undefined`, 60000);
    const total = await p.run(`JSON.parse(document.querySelector('script.pl-data').textContent).steps.length`);
    const last = Math.min(to, total - 1);
    const types = await p.run(`JSON.parse(document.querySelector('script.pl-data').textContent).steps.map((s) => s.type + (s.mode ? ' ' + s.mode : ''))`);
    const picture = async (name) => { if (opt.shots && shot !== name) { shot = name; await p.until(`!document.querySelector('.pl-stage').getAnimations().length`, 2000).catch(() => {}); await p.shot(path.join(opt.shots, `${id}-${name}.png`)); } };
    let film = 0, frames = 0;
    for (;;) {
      if (opt.film && step !== null && Date.now() >= film) { film = Date.now() + Number(opt.film) / speed; await p.shot(path.join(opt.shots, `${id}-${String(step).padStart(2, '0')}-film-${String(frames++).padStart(3, '0')}.png`)); }
      const s = await p.run(LOOK), now = Date.now();
      while (erred < p.errors.length) add(step ?? '?', `console: ${p.errors[erred++].slice(0, 300)}`);
      for (const b of s.bad) add(step, `${b} (${types[step] ?? 'end'})`);
      if (s.step !== step) {
        step = s.step; moved = now; dragged = false;
        if (types[step] && types[step] !== 'phase') steps++;
        if (step === 'finish' || Number(step) > last) break;
      }
      if (now - moved > 25000) {
        add(step, `doesn't finish (${types[step]}); it was waiting for ${JSON.stringify({ ask: s.ask, key: s.key, next: !!s.next })}`);
        await p.shot(path.join(opt.shots ?? tmpdir(), `stuck-${id}-${step}.png`));
        await p.run(`document.querySelector('.pl-skip').click()`);
        moved = Date.now();
        continue;
      }
      const name = `${String(step).padStart(2, '0')}-${(types[step] ?? '').replace(' ', '-')}`;
      const did = () => { moved = Date.now(); };
      if (s.waiting) { await picture('start'); await tap(s.stage); await p.sleep(80); }
      else if (s.key) {
        await picture(name);
        const first = opt.wrong && !wrongDone.has(step);
        if (first) { wrongDone.add(step); await p.key(s.key === 'q' ? 'z' : 'q'); if ((await p.run(LOOK)).typed !== s.typed) add(step, 'a wrong letter went in'); }
        const k = { '.': '.', ' ': ' ' }[s.key] ?? s.key;
        if (opt.phone && steps % 2) await p.run(`(() => { const b = document.querySelector('.tw-key.is-next'); for (const t of ['pointerdown', 'pointerup', 'click']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true })); })()`);
        else await p.key(k);
        did();
      } else if (s.ask?.at && !s.white) {
        await picture(name);
        const key = `${step} ${s.ask.tile}`;
        if (opt.wrong && s.ask.wrongAt && !wrongDone.has(step)) { wrongDone.add(step); await tap(s.ask.wrongAt); await p.sleep(400 / speed); did(); continue; }
        if (!dragged && s.spot) { dragged = true; await drag(s.ask.at, s.spot); } else await tap(s.ask.at);
        did();
        // it is used up, or bounced back, before the next look
        await p.until(`window.plAsk?.tile !== ${JSON.stringify(s.ask.tile)} || !(${LOOK}).ask?.at`, 1500).catch(() => add(step, `the tile ${key} did nothing`));
      } else if (s.scoops) {
        await picture(name);
        const { order, on } = s.scoops, press = (f) => { const b = on.find(f); return b && tap(b.at); };
        const kinds = await p.run(`(() => { const d = JSON.parse(document.querySelector('script.pl-data').textContent); return Object.values(d.words).filter((w) => w.kind === 'flavor').map((w) => [w.id, w.form]); })()`);
        const miss = opt.wrong && steps && !wrongDone.has(on.length + JSON.stringify(order)) && wrongDone.size < 4;
        if (miss) wrongDone.add(on.length + JSON.stringify(order));
        // wrong in a different way each time: the flavour, the count, the cup, the sprinkles
        const way = miss ? wrongDone.size : 0, want = structuredClone(order);
        if (way === 1) want.flavors = want.flavors.map(() => kinds.find(([k]) => k !== order.flavors[0])[0]);
        if (way === 2) want.flavors = want.flavors.length > 1 ? want.flavors.slice(1) : [...want.flavors, want.flavors[0]];
        if (way === 3) want.vessel = want.vessel === 'cup' ? 'cone' : 'cup';
        if (way === 4) want.sprinkles = !want.sprinkles;
        await press((b) => b.cls.includes(`is-${want.vessel}`));
        for (const f of want.flavors) await press((b) => b.label === kinds.find(([k]) => k === f)[1]);
        if (want.sprinkles) await press((b) => b.cls.includes('is-top'));
        await p.sleep(60);
        await tap(s.scoops.bell);
        await p.until(`!window.plAsk`, 3000).catch(() => add(step, 'the bell did nothing'));
        await p.until(`document.querySelector('.pl-overlay .pl-cry')`, 15000).then(() => p.sleep(60)).then(() => picture(`${name}-${wrongDone.size}`)).catch(() => {});
        did();
      } else if (s.close) { await tap(s.close); did(); await p.sleep(100); }
      else if (s.next && !s.white) { await picture(name); await tap(s.next); did(); await p.sleep(60); }
      else {
        if (!s.white && s.bubbles && Number(step) >= from && opt.shots && now - moved > 600) await picture(name);
        await p.sleep(40);
      }
    }
    if (step === 'finish') { await p.sleep(600); await picture('finish'); }
  } catch (e) { add(step ?? 'start', `${e.message} (${await p.run('location.href').catch(() => '')})`); }
  await p.close();
  console.log(`${id}: ${steps} steps in ${((Date.now() - t0) / 1000).toFixed(0)} s${problems.size ? `, ${problems.size} problem${problems.size > 1 ? 's' : ''}` : ', all well'}`);
  return [...problems];
}

let server = null, port = Number(opt['use-port'] ?? 0);
if (!port) {
  process.env.ASTRO_TELEMETRY_DISABLED = '1';
  process.chdir(site);
  const t0 = Date.now(), warn = console.warn;
  console.warn = (...a) => { if (!String(a[0]).startsWith('[conlang-links]')) warn(...a); };
  const { dev } = await import('astro');
  // caches of its own, so a dev server that is running already is left alone
  const cache = path.join(tmpdir(), 'play-lessons');
  server = await dev({ root: site, cacheDir: path.join(cache, 'astro'), logLevel: 'error', server: { port: Number(opt.port ?? 4417) }, vite: { cacheDir: path.join(cache, 'vite'), server: { hmr: false, watch: null } } });
  port = server.address.port;
  await fetch(`http://localhost:${port}/ref_grammar/lessons/chapter/${lessons[0]}/`).then((r) => r.text()); // compiled once, before two browsers ask
  console.log(`server up in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
const problems = [], queue = [...lessons];
await Promise.all([0, 1].map(async () => { for (let id; (id = queue.shift());) problems.push(...(await playLesson(id, port))); }));
await server?.stop();
if (problems.length) console.log('\n' + problems.join('\n'));
process.exit(problems.length ? 1 : 0);
