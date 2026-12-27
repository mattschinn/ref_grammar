/* lib/icons.js — generic face icons, one per expression.

   A plain round face with no species: no ears, nose, blush or whiskers. The
   eyes, brows and mouth are drawn by the same drawFeatures() the heads use,
   so an icon can't drift from its face. Meant to sit in a speech bubble.

   faceIconSVG(name, { size, look, face, rim }) → an SVG string.
   drawFaceIcon(ctx, name, x, y, r, { look, face, rim }) → onto a canvas.  */

import { drawFeatures, INK, DEFAULT_LOOK } from "./face.js";
import { SvgCtx } from "./svg-ctx.js";

/* A face of fixed proportions, sized to the icon's radius. */
// pip: the icons' pip eyes are bigger than the heads' (× dotR), so they still show at 24 px
const ICON_FACE = { eyeSpace: 0.42, eyeY: -0.12, dotR: 0.13, pip: 0.62, mouthDrop: 0.42, mouthW: 0.52 };

export function drawFaceIcon(c, name, x, y, r, { look = DEFAULT_LOOK, face = "#FBF3E4", rim = INK } = {}) {
  const hR = r * 0.92;
  c.save(); c.translate(x, y);
  c.fillStyle = face; c.beginPath(); c.arc(0, 0, hR, 0, Math.PI * 2); c.fill();
  c.strokeStyle = rim; c.lineWidth = Math.max(1, r * 0.07); c.beginPath(); c.arc(0, 0, hR, 0, Math.PI * 2); c.stroke();
  const eyeY = ICON_FACE.eyeY * hR;
  const place = (alpha, radius, py, _fm, _w, draw) => { c.save(); c.translate(radius * Math.sin(alpha), py); draw(); c.restore(); };
  drawFeatures(c, name, {
    hR, eyeY, eyeRad: hR, eyeAz: Math.asin(ICON_FACE.eyeSpace),
    dotR: ICON_FACE.dotR * hR, pip: ICON_FACE.pip, kb: 1, gazeX: 0,
    mouthY: eyeY + ICON_FACE.mouthDrop * hR, mouthW: ICON_FACE.mouthW * hR,
  }, place, look);
  c.restore();
}

export function faceIconSVG(name, { size = 64, look = DEFAULT_LOOK, face, rim } = {}) {
  const c = new SvgCtx();
  drawFaceIcon(c, name, size / 2, size / 2, size / 2, { look, face, rim });
  return c.svg(size, size, name);
}
