// Bench for the stage sets (src/lib/stage/sets.ts): paints one set full-width at
// 16:9 with Pencil + wash exactly as the stage will (the back layer, then the front
// layer rendered as its own bitmap and composited over it), so a set can be
// checked by eye. Not a lesson; not linked from anywhere.
//
// URL params:
//   ?set=street|counter|aisle|card|plain|boardwalk   (default counter)
//   &room=1                    counter, aisle: the whole room at once (the painting the stage slides), both sets' geometry shrunk to fit
//   &flavor=<FLAVORS id>       card: the flavour plate; flavor=all: the nine lesson flavours in a 3×3 grid
//   &geom=1                    outline GEOM: floor lines, spots, keeper floor, tub hit rects, menu rows, labels, tag
//   &cone=1                    a row of drawCone props at s = 1 and 1.5, with 1–3 scoops
//   &fig=1                     stand the lab's animals on the set's spots (customer scale; the keeper behind the cabinet)
//   &text=0                    hide the HTML lettering (sign, sample menu names)
//   &q=sharp|normal|fast       pixel density cap (1.5 / 1 / 0.7), as on the stage
//   &w=380                     the stage's width in CSS px (default: the window's), e.g. a phone's
//   &repeat=3                  paint 3 times and report the last (warm) paint time

import { Recorder, Pencil, drawFrame } from '../../vendor/characters/lib/pencil.js';
import { makeGait, BODIES } from '../../vendor/characters/lib/gait.js';
import { makeView, projectPose, newProjection, headTurn, drawFigure } from '../../vendor/characters/lib/figure.js';
import { HEADS } from '../../vendor/characters/lib/head.js';
import { LESSON_LOOK } from '../frame-faces';
import { SET_W, SET_H, GEOM, WORLD, drawBack, drawFront, drawCone, type SetName } from './sets';

const QUALITY: Record<string, number> = { sharp: 1.5, normal: 1, fast: 0.7 };
const BASE_S = 3.1;            // set units per world unit for a figure at customer scale (as stage-test.ts)
const EPS = 0.18;
const LESSON_FLAVORS = ['vanilla', 'chocolate', 'coconut', 'mint', 'strawberry', 'pistachio', 'oreo', 'mango', 'hazelnut'];
const SAMPLE_MENU = ['BĄUIIÄ', 'HOHO', 'THRÁWEII', 'BENH', 'HÓHOŃT'];
const STAND_GAIT = { hipAmp: 0, kneeAmp: 0, ankleAmp: 0, armSwing: 0, elbowSw: 0, pelvRot: 0, list: 0, sway: 0, bounce: 0, lean: 0, stepW: 3, armOut: 9, elbow: 14 };

export function mountSetsBench(root: HTMLElement) {
  document.body.append(root);   // out of Starlight's layout, so the fixed full-window stage covers the site chrome
  const q = new URLSearchParams(location.search);
  const set =((q.get('set') ?? '') in GEOM ? q.get('set') : 'counter') as SetName;
  // aisle is a view of counter's painting from further right; room=1 shows all of it
  const room = q.get('room') === '1' && WORLD[set].w > SET_W, zoom = room ? SET_W / WORLD[set].w : 1, shiftX = room ? 0 : -WORLD[set].x;
  const flavor = q.get('flavor') || undefined;
  const grid = set === 'card' && flavor === 'all';
  const quality = QUALITY[q.get('q') || ''] ? q.get('q')! : 'normal';
  const stage = root.querySelector<HTMLElement>('.sb-stage')!;
  const cv = root.querySelector<HTMLCanvasElement>('.sb-canvas')!;
  const ov = root.querySelector<HTMLCanvasElement>('.sb-geom')!;
  const html = root.querySelector<HTMLElement>('.sb-html')!;
  const report = root.querySelector<HTMLElement>('[data-report]')!;
  if (Number(q.get('w')) > 0) stage.style.width = `${Number(q.get('w'))}px`;   // e.g. w=380: a phone-sized stage
  let lastW = 0, timer = 0;
  new ResizeObserver(() => {
    const w = Math.round(stage.getBoundingClientRect().width);
    if (w === lastW) return;
    clearTimeout(timer); timer = window.setTimeout(() => { lastW = w; paintBench(); }, 200);
  }).observe(stage);

  function paintBench() {
    html.textContent = ''; ov.width = ov.height = 0;
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(QUALITY[quality], devicePixelRatio || 1);
    const U = r.width / SET_W, cw = Math.round(r.width * dpr), ch = Math.round(r.height * dpr);
    cv.width = cw; cv.height = ch;
    const ctx = cv.getContext('2d')!;
    const rec = new Recorder(), pen = new Pencil({ dpr });
    if (q.get('wash')) pen.opts.wash = q.get('wash');          // profiling: water | colour | paper
    if (q.get('lines') === '0') pen.opts.lines = false;          // profiling: no traced outlines
    const S = BASE_S * U;
    const ms: string[] = [];
    const t0 = performance.now();

    /* the back layer: straight onto the stage canvas, over the paper */
    rec.reset(dpr); rec.scale(U, U);
    if (grid) {
      // nine flavour plates at a third of the size
      LESSON_FLAVORS.forEach((f, i) => { rec.save(); rec.translate((i % 3) * SET_W / 3, Math.floor(i / 3) * SET_H / 3); rec.scale(1 / 3, 1 / 3); drawBack(rec, 'card', { flavor: f }); rec.restore(); });
    } else { rec.scale(zoom, zoom); rec.translate(shiftX, 0); drawBack(rec, set, { flavor }); }
    const t1 = performance.now();
    pen.begin(cw, ch); pen.background(ctx);
    pen.replay(rec, { scale: grid ? S / 3 : S * zoom });
    const t2 = performance.now();
    pen.finish(ctx, 0, 0, { grainOver: true });
    const t3 = performance.now();
    ms.push(`back: record ${(t1 - t0).toFixed(0)} + replay ${(t2 - t1).toFixed(0)} + finish ${(t3 - t2).toFixed(0)} ms`);

    /* figures (optional): the keeper goes between the layers, everyone else over the front */
    const figs: { head: any; hue: number; x: number; floor: number; k: number; phi: number; keeper: boolean }[] = [];
    if (q.get('fig') === '1' && !room) {
      const G = GEOM[set];
      if (set === 'counter' || set === 'aisle') {
        figs.push({ head: HEADS.Biscuit, hue: 36, x: G.spots.keeper, floor: G.keeperFloor!, k: 0.92, phi: Math.PI / 2, keeper: true });
        figs.push({ head: HEADS.Bun, hue: 345, x: G.spots.front, floor: G.floor, k: 1, phi: 64 * Math.PI / 180, keeper: false });
        figs.push({ head: HEADS.Pip ?? HEADS.Bun, hue: 200, x: G.spots.front - G.spots.gap, floor: G.floor, k: 1, phi: 64 * Math.PI / 180, keeper: false });
      } else if (set === 'street') {
        figs.push({ head: HEADS.Bun, hue: 345, x: G.spots.left, floor: G.floor, k: 1, phi: 64 * Math.PI / 180, keeper: false });
        figs.push({ head: HEADS.Biscuit, hue: 36, x: G.spots.right, floor: G.floor, k: 1, phi: Math.PI - 64 * Math.PI / 180, keeper: false });
      } else if (!grid) figs.push({ head: HEADS.Bun, hue: 345, x: 1300, floor: G.floor, k: 1, phi: Math.PI / 2, keeper: false });
    }
    const figPen = figs.length ? new Pencil({ dpr }) : null;
    const Pj = newProjection(), HT = { psi: 0, gaze: 0, faceDrop: 0 };
    function figure(f: (typeof figs)[number]) {
      const g: any = makeGait({ ...BODIES.Chubby, ...STAND_GAIT, look: 0.6 });   // (lib/gait.js is untyped JS)
      g.params.hipOff = -g.legAngles(0).hip; g.invalidate();
      const v = makeView({ phi: f.phi, eps: EPS }); v.S = BASE_S * f.k * U; v.cx = f.x * U; v.gy = f.floor * U;
      const J = g.worldPose(0, 0); v.x = J.pelvis.x; projectPose(J, v, Pj); headTurn(v, J.gc, g.params.look, g.params.headNod, HT);
      rec.reset(dpr);
      drawFigure(rec, Pj, v, { params: g.params, head: f.head, hue: f.hue, sat: 1, expression: 'neutral', faceLook: LESSON_LOOK, twinkle: 0, blink: 0, psi: HT.psi, gaze: HT.gaze, faceDrop: HT.faceDrop, hands: null });
      const rx = (g.params.girth + g.params.hipW) * v.S * 0.9 * dpr;
      const fr = figPen!.renderDrawing(rec, { scale: v.S, boil: 0, shadow: f.keeper ? null : [v.cx * dpr, v.gy * dpr, rx, Math.max(3, rx * Math.sin(EPS) * 1.1), 0.5] });
      drawFrame(ctx, fr, 0, 0);
    }
    for (const f of figs) if (f.keeper) figure(f);

    /* the front layer: its own bitmap (as the stage caches it), composited over */
    const t4 = performance.now();
    rec.reset(dpr); rec.scale(U * zoom, U * zoom); rec.translate(shiftX, 0); drawFront(rec, set);
    if (rec.nops) {
      const b = rec.bounds(Math.ceil(16 * dpr));
      const front = pen.renderDrawing(rec, { scale: S, box: { x: b.x, y: b.y, w: b.w, h: b.h }, paperX: b.x, paperY: b.y });
      drawFrame(ctx, front, 0, 0);
      ms.push(`front: ${(performance.now() - t4).toFixed(0)} ms (${front.w}×${front.h})`);
    }
    for (const f of figs) if (!f.keeper) figure(f);

    /* cone props */
    if (q.get('cone') === '1') {
      const t5 = performance.now();
      rec.reset(dpr); rec.scale(U, U);
      const sets: [number, string[]][] = [[1, ['mint']], [1, ['strawberry', 'vanilla']], [1, ['chocolate', 'mango', 'pistachio']], [1.5, ['oreo']], [1.5, ['coconut', 'hazelnut']], [1.5, ['vanilla', 'strawberry', 'mint']]];
      sets.forEach(([s, fl], i) => drawCone(rec, 200 + i * 240, 380, s, fl));
      const b = rec.bounds(Math.ceil(16 * dpr));
      const f = pen.renderDrawing(rec, { scale: S, box: { x: b.x, y: b.y, w: b.w, h: b.h }, paperX: b.x, paperY: b.y });
      drawFrame(ctx, f, 0, 0);
      ms.push(`cones: ${(performance.now() - t5).toFixed(0)} ms`);
    }
    const total = performance.now() - t0;

    /* HTML lettering, positioned in set units (percentages of the stage) */
    const place = (el: HTMLElement, x: number, y: number, w: number, h: number, fs: number) => {
      el.style.left = `${(x / SET_W) * 100}%`; el.style.top = `${(y / SET_H) * 100}%`;
      el.style.width = `${(w / SET_W) * 100}%`; el.style.height = `${(h / SET_H) * 100}%`;
      el.style.fontSize = `${((h * fs) / SET_W) * 100}cqw`;
      html.append(el);
    };
    if (q.get('text') !== '0' && !grid && !room) {
      const G = GEOM[set];
      for (const l of G.labels ?? []) { const e = document.createElement('div'); e.className = 'sb-sign'; e.textContent = l.text; place(e, l.rect.x, l.rect.y, l.rect.w, l.rect.h, 0.44); }
      G.menu?.rows.forEach((rw, i) => { const e = document.createElement('div'); e.className = 'sb-row'; e.textContent = SAMPLE_MENU[i] ?? ''; place(e, rw.x, rw.y, rw.w, rw.h, G.menu!.font / rw.h); });
    }

    /* GEOM outline overlay */
    if (q.get('geom') === '1' && !grid && !room) {
      ov.width = cw; ov.height = ch;
      const g = ov.getContext('2d')!, G = GEOM[set], k = U * dpr;
      g.lineWidth = Math.max(1, 1.5 * dpr); g.font = `${Math.max(10, 13 * dpr)}px system-ui, sans-serif`;
      const hline = (y: number, col: string, label: string) => { g.strokeStyle = g.fillStyle = col; g.beginPath(); g.moveTo(0, y * k); g.lineTo(cw, y * k); g.stroke(); g.fillText(label, 6 * dpr, y * k - 4 * dpr); };
      const rect = (R: { x: number; y: number; w: number; h: number }, col: string, label = '') => { g.strokeStyle = g.fillStyle = col; g.strokeRect(R.x * k, R.y * k, R.w * k, R.h * k); if (label) g.fillText(label, R.x * k + 3 * dpr, R.y * k + 14 * dpr); };
      hline(G.floor, '#d0021b', `floor ${G.floor}`);
      if (G.keeperFloor) hline(G.keeperFloor, '#7b1fa2', `keeperFloor ${G.keeperFloor}`);
      for (const [name, x] of Object.entries(G.spots)) { g.strokeStyle = g.fillStyle = '#d0021b'; g.beginPath(); g.moveTo(x * k, (G.floor - 520) * k); g.lineTo(x * k, (G.floor + 20) * k); g.stroke(); g.fillText(`${name} ${x}`, x * k + 4 * dpr, (G.floor - 500) * k); }
      G.tubs?.forEach((t, i) => rect(t.rect, '#0057b8', `${i + 1} ${t.flavor}`));
      if (G.menu) { rect(G.menu.board, '#00897b', 'menu'); G.menu.rows.forEach((rw, i) => rect(rw, '#00bfa5', String(i + 1))); }
      G.labels?.forEach((l) => rect(l.rect, '#ef6c00', l.role));
      if (G.tag) { g.fillStyle = '#d0021b'; g.beginPath(); g.arc(G.tag.x * k, G.tag.y * k, 6 * dpr, 0, Math.PI * 2); g.fill(); g.fillText(`tag ${G.tag.x},${G.tag.y}`, G.tag.x * k + 10 * dpr, G.tag.y * k + 4 * dpr); }
      // a 100-unit grid tick along the edges
      g.strokeStyle = 'rgba(0,0,0,.45)';
      for (let x = 0; x <= SET_W; x += 100) { g.beginPath(); g.moveTo(x * k, 0); g.lineTo(x * k, (x % 500 ? 8 : 18) * dpr); g.stroke(); }
      for (let y = 0; y <= SET_H; y += 100) { g.beginPath(); g.moveTo(0, y * k); g.lineTo((y % 500 ? 8 : 18) * dpr, y * k); g.stroke(); }
      if (G.tubs) {
        const t = G.tubs[0].rect;
        ms.push(`tub hit ≈ ${(t.w * U).toFixed(0)}×${(t.h * U).toFixed(0)} CSS px here; at a 380 px stage ${(t.w * 380 / SET_W).toFixed(0)}×${(t.h * 380 / SET_W).toFixed(0)}`);
      }
    }

    report.textContent = `set=${set}${flavor ? ' flavor=' + flavor : ''} · ${ms.join(' · ')} · total ${total.toFixed(0)} ms · wash ${pen.water ? 'WebGL' : 'off'} · canvas ${cw}×${ch} @${dpr}`;
    console.log('[sets-bench] ' + report.textContent);
    document.title = 'READY';
  }

  lastW = Math.round(stage.getBoundingClientRect().width);
  // repeat=N paints N times and reports the last: the first paint also bakes the paper and compiles the wash shaders
  const reps = Math.max(1, Math.min(10, Number(q.get('repeat')) || 1));
  for (let i = 0; i < reps; i++) paintBench();
}
