// The typewriter's pieces, drawn with the icons' pencil and wash (lib/icon-art/) and
// stretched by CSS like the other paper pieces. The PNGs beside this file are made by
//   node src/lib/lesson-parts/test/paint.mjs
// Sizes are CSS px; the PNG is twice that.

import { ellipse, ink, rrect, tube, type Pt } from '../../icon-art/kit';
import type { Frame } from '../../icon-art/frames';

const PAPER = '#FBF7EE', DARK = { weight: 1.9, pres: 1.5 };
const round = (w: number, h: number, m: number) => (g: any) => g.ellipse(w / 2, h / 2, w / 2 - m, h / 2 - m, 0, 0, Math.PI * 2);
const box = (x: number, y: number, w: number, h: number, r: number | number[]) => (g: any) => g.roundRect(x, y, w, h, r);
/** a round key: a rim, and a cap inside it */
const key = (cap: string, rim: string): Frame => ({
  w: 64, h: 64, under: round(64, 64, 4), paper: PAPER, lead: { weight: 1.7, pres: 1.3 },
  draw(c) { ellipse(c, 'rim', rim, 32, 32, 28); ellipse(c, 'cap', cap, 32, 31, 23); },
});
const glyph = (...lines: Pt[][]): Frame => ({ w: 48, h: 48, lead: DARK, draw(c) { ink(c, 4, ...lines); } });

export const ART: Record<string, Frame> = {
  key: key('#FDFBF4', '#C9C3B6'),
  'key-mark': key('#F9DB85', '#C9A45A'),
  'key-next': key('#FFD251', '#E08A3C'),
  bar: { w: 200, h: 44, under: box(4, 4, 192, 36, 17), paper: PAPER, lead: { weight: 1.7, pres: 1.3 }, draw(c) { rrect(c, 'bar', '#FDFBF4', 4, 4, 192, 36, 17); ink(c, 1, [[24, 33], [100, 34], [176, 33]]); } },
  'bar-next': { w: 200, h: 44, under: box(4, 4, 192, 36, 17), paper: PAPER, lead: DARK, draw(c) { rrect(c, 'bar', '#FFD251', 4, 4, 192, 36, 17); } },
  body: { w: 520, h: 200, under: box(4, 4, 512, 192, 28), paper: PAPER, lead: DARK,
    draw(c) { rrect(c, 'body', '#A9CDCB', 4, 4, 512, 192, 28); } },
  // the roller, with a knob at each end
  roller: { w: 520, h: 40, lead: { weight: 1.7, pres: 1.4 },
    under(g) { g.roundRect(30, 7, 460, 26, 4); g.roundRect(6, 3, 18, 34, 6); g.roundRect(496, 3, 18, 34, 6); g.rect(22, 14, 10, 12); g.rect(488, 14, 10, 12); }, paper: PAPER,
    draw(c) {
      rrect(c, 'pin1', '#D8D2C4', 20, 14, 14, 12, 2); rrect(c, 'pin2', '#D8D2C4', 486, 14, 14, 12, 2);
      rrect(c, 'knob1', '#D9A066', 6, 3, 18, 34, 6); rrect(c, 'knob2', '#D9A066', 496, 3, 18, 34, 6);
      rrect(c, 'roll', '#8F9AA3', 30, 7, 460, 26, 4);
      ink(c, 1, [[11, 11], [19, 11]], [[11, 20], [19, 20]], [[11, 29], [19, 29]], [[501, 11], [509, 11]], [[501, 20], [509, 20]], [[501, 29], [509, 29]]);
    } },
  // the sheet in it: open at the bottom, where it goes behind the roller
  sheet: { w: 300, h: 110, under: box(4, 4, 292, 120, 5), paper: '#FFFDF6', lead: { weight: 1.3, pres: 1 },
    draw(c) { rrect(c, 'sheet', '#FFFDF7', 4, 4, 292, 130, 5); } },
  // under a letter whose mark was missed
  wavy: { w: 60, h: 14, lead: { weight: 1.8, pres: 1.5 }, draw(c) { tube(c, 'w', '#C8372D', 5, [[4, 9], [12, 4], [21, 10], [30, 4], [39, 10], [48, 4], [56, 8]]); } },
  back: glyph([[40, 24], [24, 25], [8, 24]], [[19, 12], [13, 18], [8, 24], [13, 30], [19, 36]]),
  return: glyph([[40, 10], [40, 20], [39, 30], [24, 31], [8, 30]], [[18, 20], [8, 30], [18, 40]]),
};
