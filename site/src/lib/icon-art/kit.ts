// Helpers for the lesson icons' drawings: ordinary Canvas 2D calls on a
// 400 × 400 box (y down) that the vendored pencil and wash replay.
//   light/mid fill   → watercolour with a pencil outline (one `part` per object)
//   dark fill/stroke → graphite
//   fat light stroke → a washed capsule
//   lightness > 90   → bare paper, outline kept
// Keep TypeScript syntax erasable (no enums/namespaces), like scene-art.ts.

export type Pt = [number, number];
type Ctx = any;
const TAU = Math.PI * 2;
export const INK = '#2E2A26';

export function shape(c: Ctx, part: string, fill: string, path: () => void) {
  c.part = part; c.fillStyle = fill; c.globalAlpha = 1; c.tag = null;
  c.beginPath(); path(); c.fill();
}
/** a smooth closed curve through the points */
export function blob(c: Ctx, part: string, fill: string, pts: Pt[]) {
  shape(c, part, fill, () => {
    const n = pts.length;
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    c.closePath();
  });
}
export function poly(c: Ctx, part: string, fill: string, pts: Pt[]) {
  shape(c, part, fill, () => { pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); });
}
export function ellipse(c: Ctx, part: string, fill: string, x: number, y: number, rx: number, ry = rx, rot = 0) {
  shape(c, part, fill, () => c.ellipse(x, y, rx, ry, rot, 0, TAU));
}
export function rrect(c: Ctx, part: string, fill: string, x: number, y: number, w: number, h: number, r: number) {
  shape(c, part, fill, () => c.roundRect(x, y, w, h, r));
}
function curve(c: Ctx, pts: Pt[]) {
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
}
/** a fat washed line: limbs, stems, sound waves, arrows */
export function tube(c: Ctx, part: string, colour: string, width: number, pts: Pt[], smooth = true) {
  c.part = part; c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = 1; c.tag = null;
  c.beginPath(); smooth ? curve(c, pts) : pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
}
/** pencil lines */
export function ink(c: Ctx, width: number, ...lines: Pt[][]) {
  c.part = 'ink'; c.strokeStyle = INK; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = 1; c.tag = null;
  c.beginPath(); for (const l of lines) curve(c, l); c.stroke();
}
export function dot(c: Ctx, x: number, y: number, rx: number, ry = rx, rot = 0) {
  c.part = 'ink'; c.fillStyle = INK; c.globalAlpha = 1; c.tag = null;
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill();
}
/** colour with no outline: shading, blush */
export function glaze(c: Ctx, part: string, fill: string, alpha: number, x: number, y: number, rx: number, ry: number, rot = 0) {
  c.save(); c.part = part; c.fillStyle = fill; c.globalAlpha = alpha; c.tag = 'tone';
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); c.restore(); c.tag = null; c.globalAlpha = 1;
}
/** points on an arc, for tubes and arrows (angles in degrees, 0 = right, 90 = down) */
export function arc(x: number, y: number, r: number, from: number, to: number, n = 14, ry = r): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [x + Math.cos(a) * r, y + Math.sin(a) * ry] as Pt;
  });
}
/** draw in a turned and moved frame */
export function at(c: Ctx, x: number, y: number, deg: number, draw: () => void) {
  c.save(); c.translate(x, y); c.rotate((deg * Math.PI) / 180); draw(); c.restore();
}
