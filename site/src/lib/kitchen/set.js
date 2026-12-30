// The kitchen (prototype front page): the room behind the tappable words, and where
// everything stands. Set units are 1600 × 900, like the lesson stage's sets.
// Drawn with the word-art kit, so the pencil and wash read it the same way
// (word-art/README.md, "How the pencil reads your calls").

import { PAL, shape, rrect, poly, tube, ellipse, inkLine, curvePath } from '../../word-art/kit.js';

export const SET_W = 1600, SET_H = 900;
const WIN = { x: 600, y: 110, w: 520, h: 360 };       // the window's opening

/**
 * The tappable words. art: a drawing id in src/word-art (its dictionary entry supplies
 * the word, so a respelling needs no change here). x, y, k: where the drawing's 400-unit
 * box sits and its scale. hit: the clickable part, in the drawing's own units
 * [x0, y0, x1, y1]. label: the card's top centre, in set units. outside: seen through
 * the window (clipped to it, behind its frame).
 */
export const THINGS = [
  { art: 'bird',   x: 592,  y: 130, k: 0.52, hit: [40, 90, 330, 330],  label: [700, 312], outside: true },
  { art: 'rain',   x: 868,  y: 96,  k: 0.6,  hit: [50, 40, 350, 360],  label: [1010, 262], outside: true },
  { art: 'car',    x: 868,  y: 312, k: 0.42, hit: [40, 170, 380, 360], label: [985, 484], outside: true },
  { art: 'toast',  x: 110,  y: 488, k: 0.62, hit: [55, 100, 360, 350], label: [234, 752] },
  { art: 'egg',    x: 362,  y: 566, k: 0.4,  hit: [110, 70, 290, 355], label: [442, 752] },
  { art: 'coffee', x: 540,  y: 500, k: 0.56, hit: [70, 90, 310, 345],  label: [646, 752] },
  { art: 'banana', x: 744,  y: 500, k: 0.52, hit: [100, 40, 300, 360], label: [848, 752] },
  { art: 'salt',   x: 960,  y: 564, k: 0.4,  hit: [100, 120, 350, 355], label: [1044, 752] },
  { art: 'juice',  x: 1130, y: 500, k: 0.56, hit: [70, 40, 370, 350],  label: [1240, 752] },
];
export const WINDOW = WIN;

/** Books on the shelf that are links: [x, y, w, h] in set units. */
export const BOOKS = {
  grammar: [84, 398, 340, 72],
  dictionary: [118, 344, 270, 54],
};

/** The moose stands behind the table. */
export const HOST = { x: 1430, floor: 880, tall: 490 };

/** The wall, what's outside, the shelf. */
export function drawBack(c) {
  rrect(c, 'wall', '#EFE3C6', -20, -20, 1640, 660, 0);
  for (let x = 40; x < 1600; x += 80) inkLine(c, [[x, 540], [x, 640]], 1.2, 0.35);   // beadboard
  rrect(c, 'rail', PAL.sage, -20, 520, 1640, 20, 0);
  // outside
  rrect(c, 'sky', '#C3DDE6', WIN.x, WIN.y, WIN.w, WIN.h, 0);
  const hill = (part, col, pts) => shape(c, part, col, () => { curvePath(c, pts); c.lineTo(1120, 488); c.lineTo(600, 488); c.closePath(); });
  hill('hill-far', PAL.sage, [[600, 356], [700, 318], [830, 342], [960, 312], [1120, 350]]);
  hill('hill-near', '#A9C985', [[600, 400], [760, 378], [950, 392], [1120, 372]]);
  poly(c, 'road', PAL.grey, [[600, 432], [1120, 432], [1120, 488], [600, 488]]);
  // shelf with books
  rrect(c, 'shelf', PAL.wood, 56, 470, 480, 18, 4);
  poly(c, 'bracket', PAL.bark, [[100, 488], [126, 488], [100, 516]]);
  poly(c, 'bracket2', PAL.bark, [[492, 488], [466, 488], [492, 516]]);
  book(c, 'grammar', BOOKS.grammar, PAL.denim);
  book(c, 'dictionary', BOOKS.dictionary, PAL.rose);
  // a plant beside them
  for (const [dx, dy, s] of [[-34, -96, 1], [-6, -124, 2], [30, -98, 3], [44, -64, 4], [-44, -58, 5]]) {
    tube(c, 'stem' + s, PAL.green, [[484, 420], [484 + dx * 0.5, 420 + dy * 0.6], [484 + dx, 420 + dy]], 5);
    ellipse(c, 'leaf' + s, PAL.leaf, 484 + dx, 420 + dy, 13, 23, dx / 60);
  }
  poly(c, 'pot', PAL.tomato, [[450, 412], [518, 412], [508, 470], [460, 470]]);
}

function book(c, part, [x, y, w, h], col) {
  rrect(c, part, col, x, y, w, h, 7);
  rrect(c, part + '-pages', PAL.white, x + w - 26, y + 7, 28, h - 14, 2);
  for (const bx of [x + 16, x + w - 48]) inkLine(c, [[bx, y + 3], [bx, y + h - 3]], 2, 0.6);
}

/** In front of the outdoors and the moose: the window's frame, curtains, the table. */
export function drawFront(c) {
  const { x, y, w, h } = WIN, r = x + w, b = y + h;
  const bar = (X, Y, W, H) => rrect(c, 'frame', PAL.white, X, Y, W, H, 3);
  bar(x - 22, y - 22, w + 44, 24); bar(x - 22, b - 2, w + 44, 24);
  bar(x - 22, y - 22, 24, h + 44); bar(r - 2, y - 22, 24, h + 44);
  bar(x + w / 2 - 6, y, 12, h);
  rrect(c, 'sill', PAL.wood, x - 46, b + 20, w + 92, 18, 4);
  // curtains
  const drape = (part, x0, s) => {
    shape(c, part, '#E9A79C', () => {
      c.moveTo(x0 - s * 16, y - 34); c.lineTo(x0 + s * 74, y - 34);
      c.bezierCurveTo(x0 + s * 66, y + 80, x0 + s * 20, y + 150, x0 - s * 8, y + 236);
      c.lineTo(x0 - s * 40, y + 236); c.closePath();
    });
    for (const d of [10, 34]) inkLine(c, [[x0 + s * d, y - 26], [x0 + s * (d - 8), y + 70], [x0 - s * (24 - d / 2), y + 200]], 1.5, 0.45);
  };
  drape('curtainL', x - 20, 1); drape('curtainR', r + 20, -1);
  tube(c, 'rod', PAL.brass, [[x - 64, y - 38], [r + 64, y - 38]], 10, false);
  // the table
  poly(c, 'table-top', '#DDB58A', [[36, 634], [1564, 634], [1640, 736], [-40, 736]]);
  rrect(c, 'table-front', '#C99C70', -40, 736, 1680, 200, 0);
  for (const [y0, x0, x1] of [[790, -10, 520], [812, 420, 1180], [848, 120, 900], [838, 1040, 1610], [874, 700, 1400]]) inkLine(c, [[x0, y0], [(x0 + x1) / 2, y0 + 5], [x1, y0 - 2]], 1.4, 0.35);
}
