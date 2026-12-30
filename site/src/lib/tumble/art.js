// What the opening needs drawn that the word pictures don't have: the name in fat
// letters, and a tail hanging in from above. Made with the word-art kit, on its 400 × 400 box.

import { PAL, tube, ink, curvePath, TAU } from '../../word-art/kit.js';

/** The name, letter by letter, each with its paint. */
export const NAME = [
  ['R', PAL.tomato], ['I', PAL.yolk], ['A', PAL.leaf], ['R', PAL.sea], ['E', PAL.blue], ['K', PAL.lilac], ['T', PAL.rose],
];

/* each letter: its strokes, as smooth or straight runs of points; w: half its width (units), for spacing */
const L = 62, R = 338, TOP = 74, MID = 200, BOT = 326;
const GLYPHS = {
  R: { w: 118, s: [[[118, BOT], [118, TOP]], [[118, TOP], [205, TOP], [262, 96], [276, 140], [258, 186], [205, 208], [118, 208]], [[196, 208], [284, BOT]]] },
  I: { w: 42, s: [[[200, TOP], [200, BOT]]] },
  A: { w: 138, s: [[[92, BOT], [200, TOP]], [[200, TOP], [308, BOT]], [[134, 244], [266, 244]]] },
  E: { w: 112, s: [[[122, TOP], [122, BOT]], [[122, TOP], [274, TOP]], [[122, MID], [248, MID]], [[122, BOT], [274, BOT]]] },
  K: { w: 116, s: [[[118, TOP], [118, BOT]], [[274, TOP], [128, 214]], [[176, 176], [284, BOT]]] },
  T: { w: 122, s: [[[88, TOP], [312, TOP]], [[200, TOP], [200, BOT]]] },
};
export const letterWidth = (ch) => GLYPHS[ch].w * 2;

export function drawLetter(c, ch, colour) {
  c.part = 'letter' + ch; c.tag = null; c.globalAlpha = 1;
  c.strokeStyle = colour; c.lineWidth = 70; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath();
  for (const run of GLYPHS[ch].s) {
    if (run.length > 2) curvePath(c, run, 0.9);
    else { c.moveTo(...run[0]); c.lineTo(...run[1]); }
  }
  c.stroke();
}

/** The tail, hanging from the top edge: frame f of n, one lazy swing, the tip curling up tight and letting go again. */
export function drawTail(c, f, n, colour) {
  const a = (f / n) * TAU, pts = [];
  let x = 200, y = -30, dir = Math.PI / 2 - 0.42 * Math.sin(a);
  for (let i = 0; i <= 13; i++) {
    pts.push([x, y]);
    // the lower the point, the later it swings; the last stretch curls into a hook
    dir += -0.055 * Math.cos(a - i * 0.22) - (i > 6 ? 0.3 + 0.2 * Math.sin(a - 1.4) : 0);
    x += Math.cos(dir) * 31; y += Math.sin(dir) * 31;
  }
  tube(c, 'tail', colour, pts, 34);
  ink(c, 1.6, () => { for (let i = 2; i < 10; i += 2) { const [px, py] = pts[i]; c.moveTo(px - 7, py - 3); c.lineTo(px - 2, py + 6); } }, 0.4);
}
