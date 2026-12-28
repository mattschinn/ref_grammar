// The lessons' paper pieces: bubbles, tiles, the board, the rack, buttons. Each is
// drawn once with the icons' pencil and wash and stretched to size by CSS
// (border-image in styles/picture-lessons.css), so on the page they cost a picture.
// Sizes are CSS px; the PNG is twice that. In a 9-slice piece the corners keep their
// size (`slice` in the CSS is twice the CSS px), so keep the middle of each edge plain.
// After a change: node scripts/lesson-icons.mjs --frames [--name tile,bubble]

import { arc, blob, ink, rrect, tube, type Pt } from './kit';

type Ctx = any;
export interface Frame {
  w: number; h: number;
  /** the paper cut-out under the drawing (an opaque path); left out where the piece is only pencil */
  under?: (g: CanvasRenderingContext2D) => void;
  paper?: string;
  draw: (c: Ctx) => void;
  /** pencil weight and strength, over the usual */
  lead?: { weight?: number; pres?: number };
}

const PAPER = '#FBF7EE', TAN = '#F3DDAE', WHITE = '#FDFBF4';
const box = (w: number, h: number, m: number, r: number) => (g: any) => g.roundRect(m, m, w - 2 * m, h - 2 * m, r);
/** a rounded sheet: paper, a wash of colour (none: bare), a pencil outline gone over twice */
function sheet(w: number, h: number, r: number, colour = WHITE, extra?: (c: Ctx) => void, lead?: Frame['lead']): Frame {
  return {
    w, h, under: box(w, h, 4, r), paper: PAPER, lead,
    draw(c) { rrect(c, 'sheet', colour, 4, 4, w - 8, h - 8, r); extra?.(c); },
  };
}
/** short pencil strokes along a rounded box: "put it here" */
function dashes(c: Ctx, w: number, h: number, m: number, r: number, width: number) {
  const pts: Pt[] = [];
  const side = (x0: number, y0: number, x1: number, y1: number) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2); for (let i = 0; i < n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]); };
  side(m + r, m, w - m - r, m); pts.push(...arc(w - m - r, m + r, r, -90, 0, 14));
  side(w - m, m + r, w - m, h - m - r); pts.push(...arc(w - m - r, h - m - r, r, 0, 90, 14));
  side(w - m - r, h - m, m + r, h - m); pts.push(...arc(m + r, h - m - r, r, 90, 180, 14));
  side(m, h - m - r, m, m + r); pts.push(...arc(m + r, m + r, r, 180, 270, 14));
  const lines: Pt[][] = [];
  for (let i = 0; i < pts.length; i += 9) { const l = pts.slice(i, i + 6).filter((_, k) => k % 2 === 0 || k === 5); if (l.length > 1) lines.push(l); }
  ink(c, width, ...lines);
}
const DARK = { weight: 1.9, pres: 1.5 };
const drop = (colour: string, width: number): Frame => ({
  w: 200, h: 76, lead: DARK, under: box(200, 76, 5, 15), paper: colour,
  draw(c) { dashes(c, 200, 76, 5, 15, width); },
});
/** a cloud: bumps round an oval, as one path */
const CLOUD: [number, number, number][] = [[78, 74, 50], [142, 50, 46], [212, 58, 50], [262, 104, 46], [254, 168, 50], [186, 198, 48], [112, 200, 46], [54, 158, 48], [44, 110, 40]];
const cloud = (g: any) => {
  // the outer arc of every bump, between its crossings with its neighbours
  const n = CLOUD.length;
  const cross = (a: number[], b: number[]) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = (a[2] ** 2 - b[2] ** 2 + d * d) / (2 * d), q = Math.sqrt(Math.max(0, a[2] ** 2 - k * k));
    const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
    return [a[0] + ux * k + uy * q, a[1] + uy * k - ux * q]; // the crossing on the outside, going clockwise
  };
  for (let i = 0; i < n; i++) {
    const b = CLOUD[i], p = cross(CLOUD[(i - 1 + n) % n], b), q = cross(b, CLOUD[(i + 1) % n]);
    g.arc(b[0], b[1], b[2], Math.atan2(p[1] - b[1], p[0] - b[0]), Math.atan2(q[1] - b[1], q[0] - b[0]));
  }
  g.closePath();
};
const oval = (w: number, h: number) => (g: any) => g.ellipse(w / 2, h / 2, w / 2 - 4, h / 2 - 4, 0, 0, Math.PI * 2);
const filled = (c: Ctx, colour: string, path: (g: any) => void) => { c.part = 'sheet'; c.fillStyle = colour; c.globalAlpha = 1; c.tag = null; c.beginPath(); path(c); c.fill(); };

export const FRAME_ART: Record<string, Frame> = {
  // — speech —
  bubble: sheet(300, 110, 26, WHITE, undefined, DARK),
  'bubble-you': sheet(300, 110, 26, '#FBE7AE', undefined, DARK), // the learner's own line
  // its tail: laid over the bubble's lower edge, whose line it hides
  tail: {
    w: 44, h: 40, paper: PAPER, lead: DARK,
    under(g) { g.moveTo(5, 0); g.lineTo(39, 0); g.lineTo(39, 6); g.quadraticCurveTo(30, 20, 20, 34); g.quadraticCurveTo(14, 20, 5, 6); g.closePath(); },
    draw(c) { ink(c, 2.6, [[5, 5], [12, 18], [20, 34]], [[39, 5], [31, 18], [20, 34]]); },
  },
  'tail-you': {
    w: 44, h: 40, paper: '#FAE6B0', lead: DARK,
    under(g) { g.moveTo(5, 0); g.lineTo(39, 0); g.lineTo(39, 6); g.quadraticCurveTo(30, 20, 20, 34); g.quadraticCurveTo(14, 20, 5, 6); g.closePath(); },
    draw(c) { ink(c, 2.6, [[5, 5], [12, 18], [20, 34]], [[39, 5], [31, 18], [20, 34]]); },
  },
  thought: { w: 312, h: 252, under: cloud, paper: PAPER, lead: DARK, draw(c) { filled(c, WHITE, cloud); } },
  puff: { w: 60, h: 54, under: oval(60, 54), paper: PAPER, lead: DARK, draw(c) { filled(c, WHITE, oval(60, 54)); } },
  // making up one's mind: a grey dot (three make the "…"), then a "!" in soft dark pencil
  dot: { w: 40, h: 40, lead: { weight: 1.5, pres: 1.4 }, draw(c) { blob(c, 'dot', '#8C8C90', [[20, 5], [31, 8], [35, 19], [31, 31], [20, 35], [9, 31], [5, 20], [9, 9]]); } },
  bang: { w: 56, h: 104, lead: { weight: 1.7, pres: 1.5 }, draw(c) {
    blob(c, 'stroke', '#6E6E73', [[27, 6], [39, 9], [42, 20], [38, 44], [32, 68], [27, 71], [22, 67], [17, 44], [13, 20], [16, 9]]);
    blob(c, 'point', '#6E6E73', [[27, 80], [36, 83], [38, 91], [34, 98], [26, 100], [18, 97], [16, 89], [19, 82]]);
  } },
  // a name: a slip of paper, barely outlined
  tag: sheet(280, 90, 8, WHITE, undefined, { weight: 1.1, pres: 0.8 }),

  // — tiles: words and letters are the same painted wood —
  tile: sheet(220, 76, 14, TAN, (c) => ink(c, 1, [[18, 64], [80, 65], [200, 64]])),
  letter: sheet(88, 88, 12, TAN),
  'letter-right': sheet(88, 88, 12, '#F6CF62'),
  'letter-wrong': sheet(88, 88, 12, '#F0A48C'),
  // — where they go —
  slot: { w: 88, h: 88, under: box(88, 88, 5, 10), paper: 'rgba(255,253,246,.92)', lead: { weight: 1.3, pres: 1.5 }, draw(c) { dashes(c, 88, 88, 6, 10, 5); } },
  'slot-over': { w: 88, h: 88, under: box(88, 88, 5, 10), paper: '#FBE08A', draw(c) { dashes(c, 88, 88, 5, 10, 3); } },
  drop: drop('#FFECAE', 3.6),
  'drop-over': drop('#FFD251', 5),
  // a word still to come in a longer sentence, and a line there is no recording of yet
  line: { w: 160, h: 12, lead: DARK, draw(c) { ink(c, 4, [[6, 7], [50, 5], [104, 7], [154, 5]]); } },
  wave: { w: 150, h: 40, lead: { weight: 1.2, pres: 0.9 }, draw(c) { [5, 9, 15, 8, 12, 17, 10, 6, 13, 16, 9, 12, 6, 4].forEach((n, i) => ink(c, 3, [[10 + i * 10, 20 - n], [10.6 + i * 10, 20 + n]])); } },
  sprinkles: { w: 88, h: 88, draw(c) {
    ([[24, 26, 35, '#D8545A'], [58, 24, -30, '#4E86C4'], [42, 44, 80, '#F0B73C'], [22, 62, -15, '#58A26A'], [62, 62, 50, '#D8545A'], [66, 43, 5, '#9478B5']] as [number, number, number, string][]).forEach(([x, y, a, col], i) => {
      const dx = Math.cos((a * Math.PI) / 180) * 8, dy = Math.sin((a * Math.PI) / 180) * 8;
      tube(c, 's' + i, col, 9, [[x - dx, y - dy], [x + dx, y + dy]], false);
    });
  } },
  // — the board and the rack —
  board: sheet(520, 110, 16, '#CFE3D3'),
  rack: sheet(520, 90, 12, '#D2A574', (c) => ink(c, 1.2, [[24, 30], [160, 27], [300, 31], [496, 28]], [[60, 58], [220, 61], [400, 57], [500, 59]])),

  // — buttons and the desk —
  button: sheet(96, 96, 18, WHITE),
  'button-on': sheet(96, 96, 18, '#FBD766', undefined, DARK),
  trough: { w: 520, h: 26, under: box(520, 26, 4, 9), paper: PAPER, draw(c) { rrect(c, 'sheet', WHITE, 4, 4, 512, 18, 9); } },
  paint: { w: 520, h: 26, draw(c) { tube(c, 'p', '#EE9A4D', 13, [[12, 13], [508, 13]], false); } },
};
