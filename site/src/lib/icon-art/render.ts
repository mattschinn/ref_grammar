// Browser only: paint one icon as a sticker. The drawing (graphite and
// watercolour) sits on a paper cut-out that follows its outline, so the dark
// pencil reads on a dark page and the pale wash on a light one.

import { Recorder, Pencil } from '../../vendor/characters/lib/pencil.js';
import { ICON_ART } from './icons';
import type { IconName } from '../lesson-icons';

const SIZE = 400;
const PAPER = '#F9F5EC';
const EDGE = '#8E867A';
const RIM = 15; // the paper border, px of 400
let pen: any;

const canvas = () => Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE });

/** what is covered by the drawing, holes filled, grown by r px, in one colour */
function cutout(solid: HTMLCanvasElement, r: number, colour: string) {
  const cv = canvas(), g = cv.getContext('2d')!;
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; g.drawImage(solid, Math.cos(a) * r, Math.sin(a) * r); }
  g.drawImage(solid, 0, 0);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = colour; g.fillRect(0, 0, SIZE, SIZE);
  return cv;
}

/** alpha → solid silhouette; small enclosed gaps (between wash and line) are filled, big ones stay open */
function silhouette(art: HTMLCanvasElement) {
  const cv = canvas(), g = cv.getContext('2d')!;
  g.drawImage(art, 0, 0);
  const im = g.getImageData(0, 0, SIZE, SIZE), d = im.data, on = new Uint8Array(SIZE * SIZE), seen = new Uint8Array(SIZE * SIZE);
  for (let i = 0; i < on.length; i++) on[i] = d[i * 4 + 3] > 60 ? 1 : 0;
  for (let s = 0; s < on.length; s++) {
    if (on[s] || seen[s]) continue;
    const q = [s]; let open = false; seen[s] = 1;
    for (let h = 0; h < q.length; h++) {
      const p = q[h], x = p % SIZE, y = (p / SIZE) | 0;
      if (!x || !y || x === SIZE - 1 || y === SIZE - 1) open = true;
      for (const n of [x ? p - 1 : -1, x < SIZE - 1 ? p + 1 : -1, y ? p - SIZE : -1, y < SIZE - 1 ? p + SIZE : -1]) if (n >= 0 && !on[n] && !seen[n]) { seen[n] = 1; q.push(n); }
    }
    if (!open) for (const p of q) on[p] = 1;
  }
  for (let i = 0; i < on.length; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 0; d[i * 4 + 3] = on[i] * 255; }
  g.putImageData(im, 0, 0);
  return cv;
}

export function paintIcon(name: IconName): HTMLCanvasElement {
  pen ??= new Pencil({ dpr: 1 });
  const rec: any = new Recorder();
  rec.reset(1);
  ICON_ART[name](rec);
  rec.part = 'body'; rec.tag = null; rec.globalAlpha = 1;
  const f = pen.renderDrawing(rec, { box: { x: 0, y: 0, w: SIZE, h: SIZE }, scale: 5, boil: 0, flick: 0 });
  const art = canvas();
  art.getContext('2d')!.drawImage(f.canvas, 0, 0, f.w, f.h, f.x, f.y, f.w, f.h);

  const solid = silhouette(art), out = canvas(), g = out.getContext('2d')!;
  g.drawImage(cutout(solid, RIM + 3, EDGE), 0, 0);
  g.drawImage(cutout(solid, RIM, PAPER), 0, 0);
  g.drawImage(art, 0, 0);
  return out;
}
