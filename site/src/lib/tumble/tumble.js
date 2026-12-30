// The opening, in the browser (the order of events is in plan.js). One canvas carries
// everything that moves; the two things to tap (the name, then the coconut) are real
// buttons that ride along on top of it. Everything falls under the one gravity. Only what
// has a place to be (the letters, the coconut, the monkey) stands on the floor line; the
// rest falls past it and out of view.

import { ART } from '../../word-art/index.js';
import { animOf } from '../../word-art/runtime.js';
import { Recorder, Pencil } from '../../vendor/characters/lib/pencil.js';
import { NAME, letterWidth, drawLetter, drawTail } from './art.js';
import { LOOSE, DELUGE } from './plan.js';
import { makeMonkey, FUR } from './monkey.js';

const TAIL_CELS = 16, GAP = 22;
/** how long a letter's jump takes */
const HOP = 0.42;
/** the tail's visit, in seconds: down, a while of swaying and curling, and up again */
const PEEK = { down: 0.5, stay: 2.5, up: 0.4 };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand = (a, b) => a + Math.random() * (b - a);
const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

/**
 * scene: the element holding the canvas and the buttons.
 * on: { landed(), coconut(), monkeyDown(), deluge(), prepare(), progress(p), feed(), gone(), bounds() } — the page's
 * side of the story: the letters are gone; name the coconut; the monkey has landed; clear the way for what falls;
 * get the feed ready out of sight; drop it in; the last thing has left.
 * on.progress(p): how far the downpour has got, 0…1 (the page colours and rules itself by it).
 * bounds(): the middle column, [left, right] in scene px; what falls, falls inside it.
 */
export function mountTumble(scene, on) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = scene.querySelector('.tb-stage'), ctx = cv.getContext('2d');
  const btn = Object.fromEntries(['name', 'coconut'].map((k) => [k, scene.querySelector(`[data-tap="${k}"]`)]));
  const rec = new Recorder(), monkey = makeMonkey();
  let W = 0, H = 0, dpr = 1, line = 2.6, pen, floor = 0, spot = 0, g = 1, unit = 150;
  let phase = 'letters', clock = 0, since = 0, last = 0, nextHop = 2.4, shake = 0, spawned = 0, hit = false, done = false, progress = 0;
  let x0 = 0, x1 = 0, CW = 0;                         // the middle column
  let bodies = [];                                    // { kind, bmp, x, y, r, vx, vy, a, va, s, … }; drop: nothing holds it up
  const pics = new Map();                             // drawing → bitmap
  let coco = null, monk = null, tail = null;

  const go = (p) => { phase = p; since = clock; scene.dataset.phase = p; };

  /* ---- drawing things once */
  /** paint into its own bitmap: `draw` works on the 400-unit box shown at `px` CSS px */
  function bitmap(key, px, draw, bleed = 40) {
    let b = pics.get(key);
    if (b) return b;
    const k = px / 400 * dpr, w = Math.ceil((400 + 2 * bleed) * k);
    rec.reset(k); rec.translate(bleed, bleed); draw(rec);
    rec.part = 'body'; rec.tag = null; rec.globalAlpha = 1;
    const box = rec.bounds(0), fr = pen.renderDrawing(rec, { box: { x: 0, y: 0, w, h: w }, scale: line, boil: 0, flick: 0 });
    // turn about the middle of what's drawn, and be about as big as it
    b = { canvas: fr.canvas, w, h: w, ox: box.x + box.w / 2, oy: box.y + box.h / 2, r: (box.w + box.h) / 4 / dpr * 0.9, half: box.h / 2 / dpr };
    pics.set(key, b);
    return b;
  }
  const art = (id, anim = 'idle', f = 0) => bitmap(`${id}|${anim}|${f}`, anim === 'loose' ? unit * 0.84 : id === 'coconut' ? unit * 1.35 : unit, (c) => {
    const spec = animOf(ART[id], anim === 'tap' ? 'tap' : 'idle');
    ART[id].draw(c, { f, n: spec.frames, t: f / spec.frames, anim: anim === 'tap' ? 'tap' : 'idle' });
  });
  const body = (o) => ({ x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, s: 1, sq: 0, vs: 0, fixed: false, drop: false, ...o });
  const tall = () => Math.min(H * 0.4, CW * 0.62);

  /* ---- the beginning */
  function letters() {
    const total = NAME.reduce((n, [ch]) => n + letterWidth(ch) + 70 - 62 + GAP, -GAP);
    const px = Math.min(CW * 0.84, H * 1.5) / total * 400, k = px / 400;
    let x = spot - total * k / 2;
    NAME.forEach(([ch, col], i) => {
      const bmp = bitmap('letter' + i, px, (c) => drawLetter(c, ch, col)), w = (letterWidth(ch) + 8) * k;
      bodies.push(body({ kind: 'letter', bmp, x: x + w / 2, y: floor - bmp.half, r: bmp.r, half: w / 2, fixed: true, hopAt: -9 }));
      x += w + GAP * k;
    });
    placeName();
  }
  /** the name is one button, over all its letters */
  function placeName() {
    const l = bodies.filter((b) => b.kind === 'letter'), a = l[0], z = l[l.length - 1], h = a.bmp.half * 2;
    ride(btn.name, (a.x - a.half + z.x + z.half) / 2, floor - h / 2, z.x + z.half - a.x + a.half + 24, h + 24);
  }
  function dropCoconut() {
    const bmp = art('coconut');
    coco = body({ kind: 'coconut', bmp, r: bmp.half, x: spot, y: reduced ? floor - bmp.half : -bmp.half * 1.5, a: reduced ? 0 : -1.2, va: 2, home: true, tapAt: -1 });
    go('coconut'); nextHop = clock + 3.6;
    if (reduced) bodies = [];                         // no fall to watch: the letters have simply gone
    else tail = { at: clock + 0.1, x: spot + Math.min(unit * 1.15, CW * 0.3) };
    bodies.push(coco);
    if (reduced) land();
  }
  /** the coconut has landed on the name, and can be tapped */
  function land() {
    hit = true;
    for (const b of bodies) if (b.kind === 'letter') {
      // knocked up and outward, then down like anything else
      const d = (b.x - spot) / (CW / 2) || rand(-0.1, 0.1);
      b.fixed = false; b.drop = true;
      b.vx = (Math.sign(d) * rand(0.1, 0.35) + d * 0.35) * CW; b.vy = -rand(0.5, 1.15) * H; b.va = rand(4, 11) * (Math.random() < 0.5 ? -1 : 1);
    }
    shake = reduced ? 0 : 0.25;
    btn.coconut.hidden = false; ride(btn.coconut, coco.x, coco.y, coco.r * 2.3, coco.r * 2.3);
    if (document.activeElement === btn.name) btn.coconut.focus({ preventScroll: true });     // a keyboard stays with the story
    btn.name.hidden = true;
    on.landed();
  }

  /* ---- taps */
  btn.name.addEventListener('click', (e) => {
    if (phase !== 'letters') return;
    // the letters jump, starting with the one that was clicked
    const x = e.detail ? e.clientX - scene.getBoundingClientRect().left : spot;
    for (const b of bodies) b.hopAt = clock + Math.abs(b.x - x) / CW * 0.3;
    dropCoconut(); wake();
  });
  btn.coconut.addEventListener('click', () => {
    if (phase !== 'coconut') return;
    coco.tapAt = clock; coco.vs += 2.5;
    if (tail) tail.at = Math.min(tail.at, clock - PEEK.down - PEEK.stay);     // seen: gone
    on.coconut(); go('cracked'); wake();
  });
  // during the downpour, a click, key or scroll means "yes, yes"
  const hurry = () => { if (phase === 'deluge' && clock - since > 0.8) go('last'); };
  scene.addEventListener('pointerdown', hurry); addEventListener('wheel', hurry, { passive: true }); addEventListener('keydown', hurry);

  /** straight to the feed */
  function finish() {
    if (done) return;
    done = true; go('feed'); bodies = []; monk = tail = null; wake.off(); on.progress(1);
    for (const b of Object.values(btn)) b.hidden = true;
    on.prepare(); on.feed(); on.gone();
  }

  /* ---- the story, a tick at a time */
  function story() {
    const p = phase, t = clock - since;          // one phase a tick: t belongs to the phase it started in
    if (p === 'cracked' && t > (reduced ? 0.3 : 1.2)) {
      monk = { x: spot, y: reduced ? 0 : H * 1.1, vy: 0, a: reduced ? 0 : rand(-4, -3), va: 6, sq: 0, vs: 0, landed: reduced ? clock : 0, pose: reduced ? 'wave' : 'arm-up', poseAt: clock };
      if (reduced) { bodies = []; on.monkeyDown(); }
      go('monkey');
    }
    // it waves, and then: oh. Everything else
    if (p === 'monkey' && monk.landed && clock - monk.landed > (reduced ? 2.6 : 2.1)) {
      if (reduced) return finish();
      monk.pose = 'shrug'; monk.poseAt = clock;
      on.deluge(); coco.drop = true; btn.coconut.hidden = true; on.prepare(); shake = 0.9;
      go('deluge');
    }
    if (p === 'deluge' && t > 0.45) {
      const u = clamp((t - 0.45) / DELUGE.seconds, 0, 1), want = Math.ceil(DELUGE.count * u ** 1.25);   // a few, then the lot
      while (spawned < want) spawn(spawned++);
      if (u >= 1) go('last');
    }
    if (p === 'last') {
      if (monk && !monk.free) knock();
      if (t > 0.3 && !done) { done = true; on.feed(); }
      if (done && !bodies.length && progress > 0.999) { go('feed'); on.gone(); }
    }
    if (p === 'deluge' || p === 'last') {
      const to = p === 'last' ? 1 : 0.92 * clamp((t - 0.45) / DELUGE.seconds, 0, 1);
      progress = to - (to - progress) * 0.9;
      on.progress(progress);
    }
  }
  function spawn(i) {
    const ready = LOOSE.filter((id) => pics.has(id + '|loose|0'));
    const id = ready[(i * 7 + (Math.random() * 3 | 0)) % Math.max(1, ready.length)] ?? 'coconut', bmp = art(id, 'loose'), s = rand(0.75, 1.3), r = bmp.r * s;
    // all across the column, no two running in the same place; the first one is for the monkey
    const x = i ? x0 + r + ((i * 0.618) % 1) * Math.max(0, CW - 2 * r) : spot;
    bodies.push(body({ kind: 'loose', bmp, s, r, drop: true, x, y: -r * rand(1.2, 2.6), vx: rand(-0.06, 0.06) * CW, vy: H * rand(0.1, 0.5), a: rand(0, 6), va: rand(-6, 6) }));
  }

  /* ---- physics */
  function move(dt) {
    for (const b of bodies) {
      if (b.fixed) continue;
      b.vy += g * dt;
      if (b.home) b.vx += ((spot - b.x) * 14 - b.vx * 4) * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      if (b.x < x0 + b.r) { b.x = x0 + b.r; b.vx = Math.abs(b.vx) * 0.7; } else if (b.x > x1 - b.r) { b.x = x1 - b.r; b.vx = -Math.abs(b.vx) * 0.7; }
      if (b.kind !== 'coconut') continue;
      b.vs += (-420 * b.sq - 17 * b.vs) * dt; b.sq += b.vs * dt;
      if (!hit && b.y > floor - b.r * 1.7) land();
      if (b.drop || b.y < floor - b.r) continue;
      const v = b.vy; b.y = floor - b.r;
      if (v > H * 0.2) { b.vy = -v * 0.5; b.vs += Math.min(6, v / H * 2.4); } else if (v > 0) b.vy = 0;
      // roll, and slow down; at home, come to rest the right way up
      b.va += (b.vx / b.r - b.va) * Math.min(1, 9 * dt); b.vx *= Math.exp(-(b.home ? 1.6 : 0.25) * dt);
      if (b.home) { b.va *= Math.exp(-6 * dt); const up = Math.round(b.a / (2 * Math.PI)) * 2 * Math.PI; b.a += (up - b.a) * Math.min(1, 6 * dt); }
    }
    bodies = bodies.filter((b) => b.y < H + b.r * 2.5);                      // gone, out the bottom
  }
  function moveMonkey(dt) {
    if (!monk || monk.free) return;
    const m = monk;                                  // y: height of the feet above the floor
    m.vy -= g * dt; m.y += m.vy * dt; m.vs += (-300 * m.sq - 14 * m.vs) * dt; m.sq += m.vs * dt;
    if (!m.landed) m.a += m.va * dt; else m.a += -m.a * Math.min(1, 14 * dt);
    if (m.y <= 0) {
      const v = -m.vy; m.y = 0;
      if (v > H * 0.25) {
        m.vs += Math.min(5, v / H * 1.8); m.vy = v * 0.3;
        if (!m.landed) {
          m.landed = clock; m.a = 0; m.pose = 'wave'; m.poseAt = clock + 0.6; shake = 0.35;
          // the coconut is sent rolling: to one side, and back behind the monkey to the other
          coco.home = false; coco.vx = -CW * 1.05; coco.vy = -H * 0.45; coco.va = -7;
          on.monkeyDown();
        }
      } else m.vy = 0;
    }
    // the first thing to land on its head takes it along
    if (phase === 'deluge' && bodies.some((b) => b.kind === 'loose' && Math.abs(b.x - m.x) < b.r + tall() * 0.2 && b.y > floor - tall() * 0.72)) knock();
  }
  function knock() {
    const t = tall(), mid = t * 0.35, bmp = monkeyNow();                  // just as it was sitting, turning about its middle
    bodies.push(body({ kind: 'monkey', bmp: { ...bmp, oy: bmp.oy - mid * dpr }, x: monk.x, y: floor - monk.y - mid, r: t * 0.32, drop: true, vx: CW * 0.25 * (Math.random() < 0.5 ? -1 : 1), vy: -H * 0.9, va: rand(5, 8) }));
    monk.free = true;
  }
  const monkeyBmp = (pose, n, sit) => monkey.frame(pose, n, tall(), dpr, line, pen, 'neutral', sit);
  /** the drawing the monkey is in at this moment */
  function monkeyNow() {
    const m = monk, t = clock - m.poseAt;
    // it waves, rests, waves again
    const loop = m.pose === 'wave' ? ((t % 3.6) + 3.6) % 3.6 : t, pose = m.pose === 'wave' && (t < 0 || loop > 2.4) ? 'stand' : m.pose;
    return monkeyBmp(pose, pose === 'arm-up' ? 1 : reduced && pose === 'wave' ? 1 : monkey.at(pose, loop), m.landed);
  }

  /* ---- drawing a tick */
  function put(b, x, y, a, sx, sy) {
    const c = Math.cos(a), s = Math.sin(a);
    ctx.setTransform(c * sx, s * sx, -s * sy, c * sy, x * dpr, y * dpr);
    ctx.drawImage(b.canvas, 0, 0, b.w, b.h, -b.ox, -b.oy, b.w, b.h);
  }
  function shadow(x, r, up) {
    const k = clamp(1 - up / H * 1.1, 0.2, 1);
    ctx.setTransform(1, 0, 0, 0.12, x * dpr, (floor + 3) * dpr);
    ctx.fillStyle = `rgba(92,88,120,${(0.26 * k * k).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(0, 0, r * k * dpr, 0, 7); ctx.fill();
  }
  function ride(el, x, y, w, h) { el.style.cssText = `width:${w}px;height:${h}px;transform:translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px)`; }
  function paint() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    const j = shake > 0 && !reduced ? shake * 7 : 0;
    cv.style.transform = j ? `translate(${rand(-j, j).toFixed(1)}px,${rand(-j, j).toFixed(1)}px)` : '';
    // only what stands on the floor has a shadow there
    for (const b of bodies) if (!b.drop && b.y > -b.r) shadow(b.x, b.r * 0.95, floor - b.y - b.r);
    if (monk && !monk.free) shadow(monk.x, tall() * (monk.landed ? 0.36 : 0.24), monk.y);
    if (tail) {
      const t = clock - tail.at, up = t - PEEK.down - PEEK.stay, px = unit * 1.7;
      if (up > PEEK.up) tail = null;
      else if (t > 0) {
        // part of the way down; a second thought, a little lower; then up and away
        const out = ease(t / PEEK.down) * 0.66 + 0.12 * ease((t - 1.3) / 0.6) - ease(up / PEEK.up) * 1.1;
        const f = Math.floor(clock * 10) % TAIL_CELS, b = bitmap('tail' + f, px, (c) => drawTail(c, f, TAIL_CELS, FUR), 120);
        const y = -px * 1.02 * (1 - out), a = 0.12 * Math.sin(t * 2.6), c = Math.cos(a), s = Math.sin(a);
        ctx.setTransform(c, s, -s, c, tail.x * dpr, y * dpr);
        ctx.drawImage(b.canvas, 0, 0, b.w, b.h, -(320 / 400) * px * dpr, -(120 / 400) * px * dpr, b.w, b.h);
      }
    }
    for (const b of bodies) {
      let bmp = b.bmp, sx = b.s, sy = sx;
      if (b.kind === 'coconut') {
        const spec = animOf(ART.coconut, 'tap'), f = b.tapAt < 0 ? -1 : Math.floor((clock - b.tapAt) * spec.fps);
        if (f >= 0 && f < spec.frames) bmp = { ...art('coconut', 'tap', f), ox: b.bmp.ox, oy: b.bmp.oy };
        const q = clamp(b.sq, -0.25, 0.3); sx *= 1 + q * 0.6; sy *= 1 - q;
        put(bmp, b.x, b.y + b.r * (1 - sy), b.a, sx, sy);
        if (!btn.coconut.hidden) ride(btn.coconut, b.x, b.y, b.r * 2.3, b.r * 2.3);
        continue;
      }
      if (b.fixed) {                                   // a letter, standing, or in its little jump
        const h = clamp((clock - b.hopAt) / HOP, 0, 1);
        put(bmp, b.x, b.y - 4 * h * (1 - h) * bmp.half * 0.3, b.a + 0.07 * Math.sin(h * Math.PI * 2), sx, sy);
      } else put(bmp, b.x, b.y, b.a, sx, sy);
    }
    if (monk && !monk.free) {
      const m = monk, T = tall(), bmp = monkeyNow();
      const q = clamp(m.sq, -0.2, 0.3), feet = floor - m.y;
      // in the air it turns about its middle; on the ground it sits
      if (m.landed) put(bmp, m.x, feet, m.a, 1 + q * 0.5, 1 - q);
      else put({ ...bmp, oy: bmp.oy - T * 0.5 * dpr }, m.x, feet - T * 0.5, m.a, 1, 1);
    }
  }

  /* ---- the ticker: stops whenever nothing is moving, until a tap or the next little hop */
  let raf = 0, nap = 0, n = 0;
  const unready = () => !reduced && phase !== 'letters' && LOOSE.find((id) => !pics.has(id + '|loose|0'));
  /** seconds until something next happens by itself (0: something is happening) */
  function rest() {
    if (reduced) return phase === 'letters' || phase === 'coconut' ? Infinity : 0.1;
    if (phase === 'letters') return bodies.some((b) => clock < b.hopAt + HOP) ? 0 : Math.max(0, nextHop - clock);
    if (phase === 'coconut') return tail || unready() || bodies.length > 1 || coco.y < floor - coco.r - 1 || Math.abs(coco.vs) + Math.abs(coco.vx) / CW + Math.abs(coco.va) > 0.02 ? 0 : Math.max(0, nextHop - clock);
    return 0;
  }
  function tick(ms) {
    raf = 0;
    if (phase === 'feed') { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); return; }
    if (document.hidden) { last = 0; return; }
    const now = ms / 1000, dt = last ? clamp(now - last, 0, 0.05) : 0.016;
    last = now; clock += dt; shake = Math.max(0, shake - dt);
    if (!reduced) for (let i = 0; i < 4; i++) { move(dt / 4); moveMonkey(dt / 4); }
    // whatever is waiting to be tapped hops now and then
    if (!reduced && clock > nextHop) {
      if (phase === 'letters') { bodies[Math.random() * bodies.length | 0].hopAt = clock; nextHop = clock + 2.8; }
      if (phase === 'coconut' && coco.y > floor - coco.r - 2) { coco.vy = -Math.sqrt(2 * g * H * 0.07); nextHop = clock + 2.6; }
    }
    story();
    if (phase !== 'feed') paint();
    // draw what will fall while there's time to: one every few ticks, before it's needed
    const next = ++n % 4 ? null : unready();
    if (next) art(next, 'loose');
    const s = rest();
    if (!s) raf = requestAnimationFrame(tick);
    else if (s < Infinity) nap = setTimeout(() => { nap = 0; clock += s; last = 0; wake(); }, s * 1000);
  }
  function wake() {
    if (nap) { clearTimeout(nap); nap = 0; last = 0; }
    if (!raf && W && phase !== 'feed') raf = requestAnimationFrame(tick);
  }
  wake.off = () => { clearTimeout(nap); nap = 0; };
  document.addEventListener('visibilitychange', wake);

  /* ---- size */
  function layout() {
    const w0 = W, f0 = floor, u0 = unit;
    W = scene.clientWidth; H = scene.clientHeight;
    if (!W || !H) return;
    dpr = Math.min(1.5, devicePixelRatio || 1); line = clamp(W / 1440 * 2.8, 1.7, 3);
    [x0, x1] = on.bounds(); CW = x1 - x0; spot = (x0 + x1) / 2; floor = H * 0.64; g = H * 3; unit = clamp(Math.min(CW * 0.32, H * 0.24), 96, 230);
    scene.style.setProperty('--floor', floor + 'px');
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    pen = new Pencil({ dpr }); pics.clear(); monkey.clear();
    if (!w0) { letters(); scene.classList.add('is-ready'); return; }
    // mid-story: a name still standing is set again; the rest keeps its place, at the new size
    if (!hit) { bodies = bodies.filter((b) => b.kind !== 'letter'); const others = bodies; bodies = []; letters(); bodies.push(...others); }
    for (const b of bodies) {
      if (b.fixed) continue;
      b.x *= W / w0; b.y *= floor / f0;
      if (b.kind === 'coconut') { b.bmp = art('coconut'); b.r = b.bmp.half; } else b.r *= unit / u0;
    }
    if (tail) tail.x = spot + Math.min(unit * 1.15, CW * 0.3);
    if (monk) monk.x = spot;
  }
  let timer = 0, seen = '';
  new ResizeObserver(() => {
    const now = scene.clientWidth + 'x' + scene.clientHeight;
    if (now === seen || phase === 'feed' || !scene.clientWidth) return;
    clearTimeout(timer);
    timer = setTimeout(() => { seen = now; layout(); wake(); }, seen ? 180 : 0);
  }).observe(scene);

  return { finish };
}
