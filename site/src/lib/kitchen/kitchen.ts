// The kitchen, in the browser: paints the room, puts each word drawing in it on its own
// transparent canvas, and stands the moose behind the table. A tap plays the drawing,
// sets out its word card, and reports back (onWord). Prototype; not wired to the site.
//
// Cost rules follow the lesson stage: the room is painted once per size, every drawing
// frame is rendered once and cached, and nothing ticks while the scene is off screen.
// The word-art runtime isn't used directly because it paints paper behind each drawing
// and its shared cache (60 frames) is too small for nine drawings at once.

// @ts-nocheck — the drawing libraries are untyped JS
import { ART } from '../../word-art/index.js';
import { animOf } from '../../word-art/runtime.js';
import { Recorder, Pencil, FrameCache, drawFrame } from '../../vendor/characters/lib/pencil.js';
import { makeGait } from '../../vendor/characters/lib/gait.js';
import { makeView, projectPose, newProjection, headTurn, drawFigure } from '../../vendor/characters/lib/figure.js';
import { makeIndividual } from '../../vendor/characters/lib/species.js';
import { CAST } from '../stage/cast';
import { labCharacter } from '../stage/customise';
import { LESSON_LOOK } from '../frame-faces';
import { SET_W, SET_H, THINGS, WINDOW, HOST, drawBack, drawFront } from './set.js';

const LINE = 2.8;              // pencil scale at one CSS px per set unit: one line weight for the whole room
const BLEED = 24;              // room around a drawing's 400-unit box, for wash and big gestures
const STILL = { hipAmp: 0, kneeAmp: 0, ankleAmp: 0, armSwing: 0, elbowSw: 0, pelvRot: 0, list: 0, sway: 0, bounce: 0, lean: 0, stepW: 3, armOut: 9, elbow: 14 };

export function mountKitchen(root: HTMLElement, onTap: (art: string) => void) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const back = root.querySelector('.kt-back') as HTMLCanvasElement;
  const front = root.querySelector('.kt-front') as HTMLCanvasElement;
  const hostCv = root.querySelector('.kt-host') as HTMLCanvasElement;
  const rec = new Recorder(), cache = new FrameCache(150);
  let U = 0, dpr = 1, pen: any, smile = false, blinking = false;

  /* ---- the word drawings */
  const things = THINGS.flatMap((t) => {
    const btn = root.querySelector(`[data-art="${t.art}"]`) as HTMLElement | null;
    if (!btn) return [];
    const cv = root.querySelector(`[data-canvas="${t.art}"]`) as HTMLCanvasElement;
    const def = (ART as any)[t.art];
    // the drawing's box in its own units; outdoors it is the whole window, so the car can drive out of view
    const b = t.outside
      ? { x0: (WINDOW.x - t.x) / t.k, y0: (WINDOW.y - t.y) / t.k, x1: (WINDOW.x + WINDOW.w - t.x) / t.k, y1: (WINDOW.y + WINDOW.h - t.y) / t.k }
      : { x0: -BLEED, y0: -BLEED, x1: 400 + BLEED, y1: 400 + BLEED };
    const o = { t, def, cv, b, idle: animOf(def, 'idle'), tap: animOf(def, 'tap'), tapAt: -1, shown: '', phase: Math.random() * 3 };
    btn.addEventListener('click', () => { play(o); onTap(t.art); });
    return [o];
  });
  function play(o) { o.tapAt = performance.now() / 1000; wake(); }

  function frameAt(spec, t, once) {
    if (spec.hold) {
      const total = spec.hold.reduce((s, h) => s + h, 0);
      let u = once ? t : t % total;
      for (let i = 0; i < spec.frames; i++) { u -= spec.hold[i] ?? 1 / spec.fps; if (u < 0) return i; }
      return once ? -1 : 0;
    }
    const i = Math.floor(t * spec.fps);
    return once ? (i < spec.frames ? i : -1) : i % spec.frames;
  }
  function paint(o, anim, f) {
    const key = `${o.t.art}|${anim}|${f}`;
    if (o.shown === key) return;
    o.shown = key;
    const k = U * dpr * o.t.k, w = o.cv.width, h = o.cv.height;
    let fr = cache.get(key);
    if (!fr) {
      rec.reset(k);
      rec.translate(-o.b.x0, -o.b.y0);
      const n = (anim === 'tap' ? o.tap : o.idle).frames;
      o.def.draw(rec, { f, n, t: f / n, anim });
      rec.part = 'body'; rec.tag = null; rec.globalAlpha = 1;
      const s = o.def.shadow;
      fr = cache.render(key, pen, rec, {
        box: { x: 0, y: 0, w, h }, scale: LINE * U, boil: 0, flick: 0,
        shadow: s && !o.t.outside ? [(s[0] - o.b.x0) * k, (s[1] - o.b.y0) * k, s[2] * k, s[3] * k, s[4] ?? 0.5] : null,
      });
    }
    const ctx = o.cv.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    drawFrame(ctx, fr, 0, 0);
  }

  /* ---- the moose */
  const A = makeIndividual(labCharacter(CAST.moose), { gait: 'Normal' });
  const gait = makeGait({ ...A.params, ...STILL, look: 0.6 });
  gait.params.hipOff = -gait.legAngles(0).hip; gait.invalidate();
  const J = gait.worldPose(0, 0), Pj = newProjection(), HT = { psi: 0, gaze: 0, faceDrop: 0 };
  const perUnit = HOST.tall / (J.head.y + gait.params.headR);
  function paintHost() {
    const key = `host|${smile}|${blinking}`;
    let fr = cache.get(key);
    if (!fr) {
      const v = makeView({ phi: Math.PI - 1.2, eps: 0.18 });
      v.S = perUnit * U; v.cx = HOST.x * U; v.gy = HOST.floor * U; v.x = J.pelvis.x;
      projectPose(J, v, Pj); headTurn(v, J.gc, gait.params.look, gait.params.headNod, HT);
      rec.reset(dpr);
      drawFigure(rec, Pj, v, {
        params: gait.params, head: A.head, hue: A.head.hue, sat: 1, expression: smile ? 'beaming' : 'neutral',
        faceLook: LESSON_LOOK, twinkle: 0, blink: blinking && !smile ? 0.08 : 0, psi: HT.psi, gaze: HT.gaze, faceDrop: HT.faceDrop, hands: null,
      });
      fr = cache.render(key, pen, rec, { scale: LINE * U, boil: 0, shadow: null });
    }
    const ctx = hostCv.getContext('2d');
    ctx.clearRect(0, 0, hostCv.width, hostCv.height);
    drawFrame(ctx, fr, 0, 0);
  }

  /* ---- layout: everything is repainted when the room's size changes */
  function layout() {
    const w = root.clientWidth;
    if (!w) return;
    dpr = Math.min(1.25, devicePixelRatio || 1); U = w / SET_W;
    pen = new Pencil({ dpr });
    cache.clear();
    const W = Math.round(w * dpr), H = Math.round(w * SET_H / SET_W * dpr);
    for (const c of [back, front, hostCv]) { c.width = W; c.height = H; }
    rec.reset(dpr); rec.scale(U, U); drawBack(rec);
    pen.begin(W, H); const b = back.getContext('2d'); pen.background(b);
    pen.replay(rec, { scale: LINE * U }); pen.finish(b, 0, 0, { grainOver: true });
    rec.reset(dpr); rec.scale(U, U); drawFront(rec);
    drawFrame(front.getContext('2d'), pen.renderDrawing(rec, { scale: LINE * U, box: { x: 0, y: 0, w: W, h: H } }), 0, 0);
    pen = new Pencil({ dpr });                       // a small one for the drawings; the room's buffers can go
    for (const o of things) {
      o.cv.width = Math.round((o.b.x1 - o.b.x0) * o.t.k * U * dpr);
      o.cv.height = Math.round((o.b.y1 - o.b.y0) * o.t.k * U * dpr);
      o.shown = ''; paint(o, 'idle', 0);
    }
    paintHost();
    root.classList.add('is-ready');
  }

  /* ---- the ticker */
  let raf = 0, onScreen = true;
  function tick(now) {
    raf = 0;
    if (document.hidden || !onScreen) return;
    const sec = now / 1000;
    let busy = false;
    for (const o of things) {
      const f = o.tapAt < 0 ? -1 : frameAt(o.tap, Math.max(0, sec - o.tapAt), true);
      if (f >= 0) { paint(o, 'tap', f); busy = true; continue; }
      o.tapAt = -1;
      paint(o, 'idle', reduced ? 0 : frameAt(o.idle, sec + o.phase, false));
    }
    const bl = !reduced && sec % 4.3 < 0.14;
    if (bl !== blinking) { blinking = bl; paintHost(); }
    if (!reduced || busy) raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf && U) raf = requestAnimationFrame(tick); }
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; wake(); }).observe(root);

  let timer = 0, lastW = 0;
  new ResizeObserver(() => {
    if (root.clientWidth === lastW) return;
    clearTimeout(timer);
    timer = window.setTimeout(() => { lastW = root.clientWidth; layout(); wake(); }, lastW ? 180 : 0);
  }).observe(root);

  return {
    /** play a drawing without counting it as the visitor's tap */
    play(art: string) { const o = things.find((x) => x.t.art === art); if (o) play(o); },
    smile() { smile = true; if (U) paintHost(); },
  };
}
