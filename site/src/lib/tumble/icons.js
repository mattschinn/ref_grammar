// The front page's own icons, in the same graphite and watercolour as everything else on
// it: drawn once into any <canvas data-icon="…" data-size="CSS px">, on the word-art kit's
// 400 × 400 box.

import { Recorder, Pencil } from '../../vendor/characters/lib/pencil.js';
import { PAL, TAU, shape, blob, poly, rrect, circle, tube, ink, inkLine, glaze } from '../../word-art/kit.js';

export const ICONS = {
  /** exploring words: a butterfly net, and something worth catching */
  net(c) {
    tube(c, 'handle', PAL.wood, [[52, 362], [190, 214]], 24, false);
    // the bag hangs from the hoop and trails off to the right
    blob(c, 'bag', PAL.sea, [[186, 218], [160, 130], [236, 62], [316, 92], [352, 190], [372, 312], [330, 330], [262, 262]]);
    ink(c, 3, () => {
      for (const [a, b, d] of [[[186, 190], [262, 226], [352, 318]], [[214, 160], [292, 206], [360, 306]], [[250, 126], [316, 176], [366, 288]], [[210, 238], [262, 212], [300, 128]], [[258, 262], [306, 230], [340, 160]], [[304, 306], [334, 276], [362, 232]]]) { c.moveTo(...a); c.quadraticCurveTo(...b, ...d); }
    }, 0.55);
    shape(c, 'mouth', PAL.white, () => c.ellipse(238, 140, 98, 56, -0.84, 0, TAU));
    ink(c, 9, () => c.ellipse(238, 140, 98, 56, -0.84, 0, TAU));
    // the butterfly
    for (const [s, k] of [[-1, 'l'], [1, 'r']]) {
      blob(c, 'wing' + k, PAL.tomato, [[92, 92], [92 + s * 34, 40], [92 + s * 74, 44], [92 + s * 66, 92], [92 + s * 26, 108]]);
      blob(c, 'low' + k, PAL.yolk, [[92, 100], [92 + s * 40, 106], [92 + s * 52, 142], [92 + s * 20, 146]]);
    }
    inkLine(c, [[92, 74], [93, 142]], 11); inkLine(c, [[91, 76], [74, 42]], 4); inkLine(c, [[93, 76], [110, 42]], 4);
  },
  /** lessons: a spiral notepad and its pencil */
  notepad(c) {
    c.save(); c.translate(180, 206); c.rotate(-0.09);
    rrect(c, 'back', PAL.yolk, -118, -140, 244, 314, 16);
    rrect(c, 'page', PAL.white, -126, -148, 236, 306, 12);
    ink(c, 6, () => { for (const [y, w] of [[-64, 158], [-20, 146], [24, 160], [68, 88]]) { c.moveTo(-88, y); c.quadraticCurveTo(-88 + w / 2, y - 7, -88 + w, y + 2); } }, 0.75);
    ink(c, 8, () => { for (let x = -96; x <= 84; x += 36) { c.moveTo(x, -122); c.bezierCurveTo(x - 17, -132, x - 12, -176, x + 3, -172); c.bezierCurveTo(x + 14, -168, x + 9, -140, x + 7, -124); } });
    c.restore();
    c.save(); c.translate(292, 262); c.rotate(0.6);
    poly(c, 'pencil', PAL.tomato, [[-19, -140], [19, -140], [19, 66], [-19, 66]]);
    poly(c, 'tip', PAL.tan, [[-19, 66], [19, 66], [0, 116]]);
    rrect(c, 'rubber', PAL.rose, -19, -168, 38, 30, 8);
    inkLine(c, [[0, 100], [0, 114]], 11);
    c.restore();
  },
  /** the grammar: an open book */
  book(c) {
    poly(c, 'cover', PAL.denim, [[22, 104], [190, 128], [210, 128], [378, 104], [378, 322], [212, 350], [188, 350], [22, 322]]);
    for (const [s, k] of [[-1, 'l'], [1, 'r']]) {
      const x = (d) => 200 + s * d;
      shape(c, 'page' + k, PAL.white, () => { c.moveTo(x(0), 110); c.bezierCurveTo(x(50), 66, x(110), 66, x(158), 82); c.lineTo(x(158), 296); c.bezierCurveTo(x(110), 282, x(50), 284, x(0), 326); c.closePath(); });
      glaze(c, 'fold' + k, PAL.tan, 0.4, () => { c.moveTo(x(0), 112); c.quadraticCurveTo(x(22), 92, x(34), 90); c.lineTo(x(26), 300); c.lineTo(x(0), 324); c.closePath(); });
      ink(c, 6, () => { for (const [y, d] of [[128, 134], [166, 126], [204, 134], [242, 92]]) { c.moveTo(x(40), y + 2); c.quadraticCurveTo(x(84), y - 18, x(d), y - 8); } }, 0.75);
    }
    poly(c, 'ribbon', PAL.red, [[252, 78], [278, 76], [278, 158], [265, 142], [252, 160]]);
  },
  /** play it again */
  again(c) {
    const pts = [];
    for (let i = 0; i <= 20; i++) { const a = -0.2 + (i / 20) * 4.65; pts.push([200 + Math.cos(a) * 122, 214 + Math.sin(a) * 122]); }
    tube(c, 'ring', PAL.denim, pts, 44);
    poly(c, 'tip', PAL.denim, [[156, 6], [292, 90], [160, 184]]);
  },
};

export function paintIcons(root) {
  const dpr = Math.min(2, Math.max(1.5, devicePixelRatio || 1)), rec = new Recorder(), pen = new Pencil({ dpr });
  for (const cv of root.querySelectorAll('canvas[data-icon]')) {
    const css = +cv.dataset.size, px = Math.round(css * dpr);
    cv.width = cv.height = px;
    rec.reset(px / 400); ICONS[cv.dataset.icon](rec);
    rec.part = 'body'; rec.tag = null; rec.globalAlpha = 1;
    const fr = pen.renderDrawing(rec, { box: { x: 0, y: 0, w: px, h: px }, scale: 1.1 + css / 90, boil: 0, flick: 0 });
    cv.getContext('2d').drawImage(fr.canvas, 0, 0, fr.w, fr.h, fr.x, fr.y, fr.w, fr.h);
  }
}
