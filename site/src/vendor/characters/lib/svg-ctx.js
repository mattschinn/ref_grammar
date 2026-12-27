/* lib/svg-ctx.js — a stand-in for CanvasRenderingContext2D that writes SVG.

   It covers the calls the face and head code use: save/restore, translate,
   scale, rotate, beginPath, moveTo, lineTo, quadraticCurveTo, bezierCurveTo,
   arc, ellipse, roundRect, rect, closePath, fill, stroke, clip (ignored), and
   the fillStyle / strokeStyle / lineWidth / lineCap / lineJoin / globalAlpha
   properties. Points go through the current transform, so curves stay curves;
   arcs and ellipses are flattened. Runs in the browser and in Node.          */

const f2 = (n) => +n.toFixed(2);

export class SvgCtx {
  constructor() {
    this.m = [1, 0, 0, 1, 0, 0]; this.st = []; this.out = []; this.d = ""; this.cx = 0; this.cy = 0;
    this.fillStyle = "#000"; this.strokeStyle = "#000"; this.lineWidth = 1; this.lineCap = "butt"; this.lineJoin = "miter"; this.globalAlpha = 1;
    this.tag = null; this.part = null;    // used by the pencil recorder (lib/pencil.js); ignored here
  }
  save() { this.st.push([this.m.slice(), this.fillStyle, this.strokeStyle, this.lineWidth, this.lineCap, this.lineJoin, this.globalAlpha]); }
  restore() { const s = this.st.pop(); if (s) [this.m, this.fillStyle, this.strokeStyle, this.lineWidth, this.lineCap, this.lineJoin, this.globalAlpha] = s; }
  translate(x, y) { const m = this.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; }
  scale(x, y) { const m = this.m; m[0] *= x; m[1] *= x; m[2] *= y; m[3] *= y; }
  rotate(a) { const c = Math.cos(a), s = Math.sin(a), m = this.m, [a0, b0, c0, d0] = m; m[0] = a0 * c + c0 * s; m[1] = b0 * c + d0 * s; m[2] = -a0 * s + c0 * c; m[3] = -b0 * s + d0 * c; }
  T(x, y) { const m = this.m; return `${f2(m[0] * x + m[2] * y + m[4])} ${f2(m[1] * x + m[3] * y + m[5])}`; }
  beginPath() { this.d = ""; }
  moveTo(x, y) { this.d += `M${this.T(x, y)}`; this.cx = x; this.cy = y; }
  lineTo(x, y) { this.d += `L${this.T(x, y)}`; this.cx = x; this.cy = y; }
  quadraticCurveTo(ax, ay, x, y) { this.d += `Q${this.T(ax, ay)} ${this.T(x, y)}`; this.cx = x; this.cy = y; }
  bezierCurveTo(ax, ay, bx, by, x, y) { this.d += `C${this.T(ax, ay)} ${this.T(bx, by)} ${this.T(x, y)}`; this.cx = x; this.cy = y; }
  arc(x, y, r, a0, a1, ccw) { this.ellipse(x, y, r, r, 0, a0, a1, ccw); }
  ellipse(x, y, rx, ry, rot, a0, a1, ccw) {
    let d = a1 - a0; const TAU = Math.PI * 2;
    if (ccw) { if (d > 0) d -= TAU; } else if (d < 0) d += TAU;
    if (Math.abs(d) > TAU) d = Math.sign(d) * TAU;
    const n = Math.max(8, Math.ceil((Math.abs(d) / TAU) * 48)), cr = Math.cos(rot), sr = Math.sin(rot);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (d * i) / n, px = rx * Math.cos(a), py = ry * Math.sin(a);
      const X = x + px * cr - py * sr, Y = y + px * sr + py * cr;
      i === 0 && !this.d ? this.moveTo(X, Y) : this.lineTo(X, Y);
    }
    if (Math.abs(Math.abs(d) - TAU) < 1e-9) this.d += "Z";
  }
  roundRect(x, y, w, h, r) {
    r = Math.min(+r || 0, w / 2, h / 2);
    this.moveTo(x + r, y); this.lineTo(x + w - r, y); this.quadraticCurveTo(x + w, y, x + w, y + r); this.lineTo(x + w, y + h - r);
    this.quadraticCurveTo(x + w, y + h, x + w - r, y + h); this.lineTo(x + r, y + h); this.quadraticCurveTo(x, y + h, x, y + h - r);
    this.lineTo(x, y + r); this.quadraticCurveTo(x, y, x + r, y); this.closePath();
  }
  rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  closePath() { this.d += "Z"; }
  clip() {}
  fill() { if (this.d) this.out.push(`<path d="${this.d}" fill="${this.fillStyle}"${this.globalAlpha < 1 ? ` fill-opacity="${f2(this.globalAlpha)}"` : ""}/>`); }
  stroke() {
    if (!this.d) return;
    const m = this.m, k = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
    this.out.push(`<path d="${this.d}" fill="none" stroke="${this.strokeStyle}" stroke-width="${f2(this.lineWidth * k)}" stroke-linecap="${this.lineCap}" stroke-linejoin="${this.lineJoin}"${this.globalAlpha < 1 ? ` stroke-opacity="${f2(this.globalAlpha)}"` : ""}/>`);
  }
  /** The recorded drawing as an SVG document of the given size. */
  svg(w, h, title) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${title ? `<title>${title}</title>` : ""}${this.out.join("")}</svg>`;
  }
}
