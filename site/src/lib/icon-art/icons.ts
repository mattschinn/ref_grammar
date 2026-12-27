// The lesson icons' drawings, one function per icon name (../lesson-icons.ts).
// They are read at 24-32 px: few shapes, big shapes, strong colour. 400 × 400
// box; keep inside about 24…376 (the paper rim is added outside the drawing).
// After a change: node scripts/lesson-icons.mjs [--name bell]

import LAB_CAST from '../../vendor/characters/cast.json';
import { drawAnyHead } from '../../vendor/characters/lib/head-kinds.js';
import { HEADS } from '../../vendor/characters/lib/head.js';
import type { IconName } from '../lesson-icons';
import { arc, at, blob, dot, ellipse, glaze, ink, poly, rrect, shape, tube, type Pt } from './kit';

type Ctx = any;
const WHITE = '#FDFBF4';
const C = {
  tile: '#EBCB92', wood: '#C49468', pink: '#F0A3AC', red: '#D85A4E', orange: '#EE9A4D', yolk: '#F2B840', gold: '#E9C25A',
  leaf: '#8DBF6A', green: '#6FA35A', teal: '#62AAA2', mint: '#A8DCC0', sky: '#A8CDEA', blue: '#6B98D0', denim: '#5B7FB3',
  lilac: '#BEADDA', plum: '#9478B5', grey: '#C3BFB7', stone: '#9C978F', steel: '#B5C4CF', slate: '#8A99A8',
  waffle: '#DDA45E', root: '#D9B48A', soil: '#9C7454', skin: '#F0C39C', bunny: '#F2BCC8',
};

const MOOSE = (LAB_CAST as Record<string, any>)['deer-moose'].head;
const BUN = (HEADS as Record<string, any>).Bun;
function head(c: Ctx, hd: object, x: number, y: number, o: object) {
  c.save(); c.part = 'head'; c.tag = null; c.globalAlpha = 1;
  drawAnyHead(c, x, y, hd, o);
  c.restore();
}

const outline = (c: Ctx, x: number, y: number, rx: number, ry: number) => ink(c, 11, arc(x, y, rx - 4, 0, 360, 32, ry - 4));

function speaker(c: Ctx, body: string, bell: string) {
  rrect(c, 'box', body, 34, 142, 92, 116, 20);
  poly(c, 'bell', bell, [[112, 140], [206, 62], [222, 70], [222, 330], [206, 338], [112, 260]]);
}

/** a wooden letter tile, its letter in colour; size is the side */
function tile(c: Ctx, part: string, x: number, y: number, size: number, deg: number, colour: string, letter: Pt[][]) {
  at(c, x, y, deg, () => {
    const h = size / 2;
    rrect(c, part + 'edge', C.wood, -h + 4, -h + 14, size, size, size * 0.16);
    rrect(c, part, C.tile, -h, -h, size, size, size * 0.16);
    letter.forEach((l) => tube(c, part + 'letter', colour, size * 0.15, l.map(([a, b]) => [a * size, b * size] as Pt)));
  });
}
const LETTER = {
  a: [arc(-0.03, 0.04, 0.19, 0, 360), [[0.18, -0.2], [0.18, 0.26]]] as Pt[][],
  b: [arc(0.03, 0.09, 0.17, 0, 360), [[-0.16, -0.3], [-0.16, 0.26]]] as Pt[][],
  o: [arc(0, 0.02, 0.21, 0, 360)] as Pt[][],
};

export const ICON_ART: Record<IconName, (c: Ctx) => void> = {
  look(c) {
    for (const [x, part] of [[118, 'l'], [282, 'r']] as [number, string][]) {
      ellipse(c, part + 'eye', WHITE, x, 210, 84, 122);
      outline(c, x, 210, 84, 122);
      ellipse(c, part + 'iris', C.teal, x + 26, 222, 52, 66);
      dot(c, x + 32, 224, 34, 44);
      ellipse(c, part + 'glint', WHITE, x + 46, 202, 13, 16);
    }
    ink(c, 14, [[62, 66], [110, 42], [160, 52]], [[242, 52], [290, 42], [340, 66]]);
  },

  drag(c) {
    tube(c, 'sleeve', C.denim, 104, [[318, 318], [296, 290]]);
    blob(c, 'fingers', C.skin, [[318, 262], [300, 178], [246, 142], [206, 150], [196, 196], [220, 262], [262, 318]]);
    tile(c, 't', 148, 148, 208, -9, C.plum, LETTER.a);
    blob(c, 'thumb', C.skin, [[318, 268], [288, 216], [232, 204], [178, 214], [174, 246], [220, 262], [256, 318]]);
  },

  letters(c) {
    tile(c, 'a', 116, 262, 172, -5, C.red, LETTER.a);
    tile(c, 'o', 290, 264, 168, 6, C.blue, LETTER.o);
    tile(c, 'b', 202, 108, 166, 3, C.green, LETTER.b);
  },

  cone(c) {
    poly(c, 'cone', C.waffle, [[104, 200], [296, 200], [208, 372], [192, 372]]);
    ink(c, 7, [[148, 214], [222, 336]], [[208, 214], [252, 280]], [[252, 214], [178, 336]], [[192, 214], [148, 280]]);
    blob(c, 'scoop', C.pink, [[200, 30], [276, 58], [312, 130], [318, 196], [286, 222], [256, 204], [226, 238], [194, 208], [156, 228], [124, 206], [90, 218], [80, 184], [90, 120], [130, 54]]);
    glaze(c, 'shine', WHITE, 0.7, 146, 104, 18, 36, 0.5);
  },

  keeper(c) {
    head(c, MOOSE, 200, 238, { hR: 90, expression: 'content', psi: 0 });
    dot(c, 159, 204, 11, 13); dot(c, 241, 204, 11, 13);
    poly(c, 'cap', WHITE, [[146, 174], [154, 88], [200, 66], [246, 88], [254, 174]]);
    poly(c, 'band', C.red, [[142, 144], [258, 144], [260, 180], [140, 180]]);
  },

  customer(c) {
    shape(c, 'torso', C.yolk, () => {
      c.moveTo(134, 290); c.bezierCurveTo(90, 304, 78, 340, 78, 374); c.lineTo(276, 374); c.bezierCurveTo(276, 340, 262, 304, 220, 290); c.closePath();
    });
    tube(c, 'arm', C.yolk, 50, [[250, 336], [308, 306], [322, 254]]);
    ellipse(c, 'paw', C.bunny, 326, 214, 36, 40);
    head(c, BUN, 176, 222, { hR: 96, expression: 'beaming', psi: 0 });
    dot(c, 128, 204, 12, 14); dot(c, 224, 204, 12, 14);
  },

  roots(c) {
    for (const [i, pts] of ([
      [[200, 214], [150, 252], [96, 268], [72, 312]],
      [[200, 214], [250, 250], [304, 264], [330, 310]],
      [[200, 214], [178, 284], [140, 328], [132, 368]],
      [[200, 214], [226, 284], [258, 326], [268, 366]],
      [[200, 200], [202, 290], [200, 372]],
    ] as Pt[][]).entries()) tube(c, 'root' + i, C.root, 24, pts);
    tube(c, 'stem', C.green, 30, [[200, 214], [196, 150], [202, 116]]);
    blob(c, 'leafL', C.leaf, [[198, 128], [150, 128], [86, 98], [52, 40], [120, 32], [176, 66]]);
    blob(c, 'leafR', C.leaf, [[202, 122], [224, 62], [284, 26], [350, 38], [316, 100], [254, 126]]);
    ink(c, 7, [[186, 116], [128, 76], [90, 56]], [[214, 110], [270, 68], [314, 52]]);
    blob(c, 'soil', C.soil, [[60, 214], [110, 188], [200, 180], [290, 188], [340, 214], [290, 232], [200, 236], [110, 232]]);
  },

  party(c) {
    tube(c, 'ribbonA', C.teal, 22, [[196, 196], [190, 140], [226, 104], [202, 44]]);
    tube(c, 'ribbonB', C.plum, 22, [[214, 214], [270, 226], [304, 190], [364, 208]]);
    poly(c, 'cone', C.yolk, [[34, 366], [136, 142], [258, 264]]);
    poly(c, 'stripe', C.red, [[70, 288], [98, 226], [174, 302], [112, 330]]);
    ellipse(c, 'mouth', C.orange, 197, 203, 86, 30, Math.PI / 4);
    ellipse(c, 'c1', C.red, 284, 116, 25);
    at(c, 118, 74, 20, () => rrect(c, 'c2', C.blue, -22, -22, 44, 44, 6));
    at(c, 338, 62, 35, () => rrect(c, 'c3', C.leaf, -24, -24, 48, 48, 6));
    ellipse(c, 'c4', C.pink, 318, 286, 24);
  },

  'sound-on'(c) {
    speaker(c, C.orange, C.yolk);
    tube(c, 'wave1', C.blue, 32, arc(214, 200, 66, -48, 48));
    tube(c, 'wave2', C.blue, 32, arc(214, 200, 134, -50, 50));
  },

  'sound-off'(c) {
    speaker(c, C.stone, C.grey);
    tube(c, 'x1', C.red, 38, [[262, 146], [358, 254]], false);
    tube(c, 'x2', C.red, 38, [[358, 146], [262, 254]], false);
  },

  ear(c) {
    blob(c, 'ear', C.skin, [[262, 32], [338, 66], [366, 146], [336, 222], [292, 270], [276, 332], [228, 370], [178, 346], [172, 282], [168, 200], [160, 120], [196, 56]]);
    tube(c, 'fold', '#D98F70', 26, [[206, 136], [230, 90], [278, 86], [308, 126], [298, 180], [258, 210], [246, 254], [222, 284]]);
    tube(c, 'wave1', C.blue, 28, arc(200, 190, 88, 142, 218));
    tube(c, 'wave2', C.blue, 28, arc(200, 190, 158, 146, 214));
  },

  bell(c) {
    rrect(c, 'base', C.slate, 48, 296, 304, 56, 22);
    shape(c, 'dome', C.gold, () => { c.moveTo(74, 300); c.bezierCurveTo(74, 60, 326, 60, 326, 300); c.closePath(); });
    rrect(c, 'button', C.red, 170, 84, 60, 48, 18);
    glaze(c, 'shine', WHITE, 0.75, 134, 214, 16, 44, 0.4);
    ink(c, 14, [[108, 92], [78, 54]], [[292, 92], [322, 54]], [[62, 152], [26, 130]], [[338, 152], [374, 130]]);
  },

  thought(c) {
    const puffs: [number, number, number, number][] = [[112, 160, 80, 74], [186, 104, 86, 74], [284, 130, 82, 78], [274, 194, 88, 72], [168, 204, 92, 70]];
    for (const [x, y, rx, ry] of puffs) ellipse(c, 'cloud', C.sky, x, y, rx, ry);
    ellipse(c, 'puff1', C.sky, 112, 308, 34, 28);
    ellipse(c, 'puff2', C.sky, 56, 354, 20, 17);
    dot(c, 116, 158, 22); dot(c, 196, 158, 22); dot(c, 276, 158, 22);
  },

  replay(c) {
    tube(c, 'ring', C.blue, 48, arc(200, 218, 120, -20, 268, 24));
    poly(c, 'tip', C.blue, [[188, 26], [188, 170], [288, 98]]);
  },

  skip(c) {
    tube(c, 'a', C.orange, 52, [[82, 84], [186, 200], [82, 316]], false);
    tube(c, 'b', C.orange, 52, [[210, 84], [314, 200], [210, 316]], false);
  },

  mic(c) {
    tube(c, 'cradle', C.slate, 26, arc(200, 172, 112, 0, 180));
    tube(c, 'stand', C.slate, 26, [[200, 290], [200, 350]]);
    tube(c, 'foot', C.slate, 28, [[136, 356], [264, 356]]);
    rrect(c, 'capsule', C.red, 132, 30, 136, 218, 68);
    ink(c, 8, [[150, 104], [250, 104]], [[136, 140], [264, 140]], [[136, 176], [264, 176]]);
  },
};
