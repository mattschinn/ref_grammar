/* lib/head.js — the parametric animal heads, as one shared module.

   Taken from drawHead() in renderers/gait-lab.html (2026-12-23), which shares
   its parametrisation with iso-stream.html and face-grid.html. Changes:
     · the eyes, brows and mouth now come from an expression (lib/face.js).
       A head's own eyeType / smile / brow values are kept in HEADS for the
       older lab pages, but drawHead ignores them;
     · colours() takes a saturation multiplier (`sat`), so a caller can push a
       character's colour up or down without touching its hue or lightness.
   (A third: a front-facing head's ears no longer paint over the face; see
   drawEar.) gait-lab.html now draws its heads with this module (through
   lib/figure.js); iso-stream.html and face-grid.html still carry their own
   copies and can move over one at a time. Until they do, change the head
   here first.

   Every feature sits on the head's surface at an azimuth, so the head can turn
   (psi, radians; 0 = facing the camera) and the features slide round and fade
   at the limb. Units: head-local, y down; S scales the head's base radius.  */

import { drawFeatures, DEFAULT_LOOK } from "./face.js";
import { markOn } from "./contrast.js";
import { CORE_PARTS, drawParts, geometry, merged } from "./parts.js";
import { MAMMAL_PARTS, MAMMAL_EARS } from "./parts-mammals.js";
import { BIRD_PARTS } from "./parts-birds.js";
import { HERP_PARTS } from "./parts-herps.js";
import { PRODUCE_PARTS } from "./parts-produce.js";
import { MISC_PARTS } from "./parts-misc.js";
import { AU_PARTS, AU_EARS } from "./parts-australia.js";

/** every part a head's `parts` list can name (lib/parts.js says how one works) */
export const PARTS = merged(CORE_PARTS, MAMMAL_PARTS, BIRD_PARTS, HERP_PARTS, PRODUCE_PARTS, MISC_PARTS, AU_PARTS);
const EARS = merged(MAMMAL_EARS, AU_EARS);

const TAU = Math.PI * 2, D2R = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

export const HEADS = {
  Mabel:   { hue: 172, sat: 52, light: 64, ears: "cat",    eyeType: "open",  aspect: 1.18, eyeSpace: 0.56, eyeShape: 0.15, eyeScale: 1.15, pupil: 0.15, noseShape: 0.2, noseSize: 1.0, mouthDrop: 0.42, mouthW: 0.5,  smile: 0.7, blush: 0.09, brow: 0.0, whiskers: true },
  Bun:     { hue: 345, sat: 58, light: 78, ears: "bunny",  eyeType: "solid", aspect: 1.10, eyeSpace: 0.52, eyeShape: 0,    eyeScale: 1.2,  pupil: 0.13, noseShape: 0,   noseSize: 0.9, mouthDrop: 0.40, mouthW: 0.42, smile: 0.5, blush: 0.11, brow: 0.0 },
  Pip:     { hue: 28,  sat: 46, light: 58, ears: "round",  eyeType: "open",  aspect: 1.25, eyeSpace: 0.58, eyeShape: 0.35, eyeScale: 1.1,  pupil: 0.16, noseShape: 0.1, noseSize: 1.3, mouthDrop: 0.48, mouthW: 0.58, smile: 0.8, blush: 0.08, brow: 0.02 },
  Biscuit: { hue: 40,  sat: 50, light: 66, ears: "floppy", eyeType: "open",  aspect: 1.30, eyeSpace: 0.60, eyeShape: 0.5,  eyeScale: 1.05, pupil: 0.17, noseShape: 0,   noseSize: 1.6, mouthDrop: 0.50, mouthW: 0.62, smile: 0.9, blush: 0.06, brow: 0.025 },
  Ollie:   { hue: 205, sat: 44, light: 62, ears: "none",   eyeType: "arc",   aspect: 1.08, eyeSpace: 0.54, eyeShape: 0.3,  eyeScale: 1.2,  pupil: 0.14, noseShape: 1,   noseSize: 1.1, mouthDrop: 0.45, mouthW: 0.5,  smile: 0.6, blush: 0.10, brow: 0.03 },
};

/** Colours for a head. sat multiplies saturation (1 = as designed). */
export function colours(hd, { hue = hd.hue, sat = 1 } = {}) {
  const h = hue, s = clamp(hd.sat * sat, 0, 100), l = hd.light;
  const floor = l >= 34 ? 34 : 4;                          // a dark coat's shading stays paint: under 33 the pencil draws a fill as graphite
  const sk = (k = 1, sm = 1) => `hsl(${h} ${Math.min(100, s * sm)}% ${clamp(l * k, floor, 96)}%)`;
  return {
    skin: sk(1), shade: sk(0.88), mark: sk(0.66, 1.1), brow: sk(0.40, 1.05),
    ink: `hsl(${h} ${clamp(s * 0.75, 0, 62)}% ${Math.max(9, l * 0.26)}%)`,
    blush: hd.blushC ?? `hsl(${(h + 180) % 360} ${clamp(s, 0, 60) * clamp(sat, 0, 1.5)}% 78%)`,
    inner: `hsl(${h} ${Math.min(100, s * 1.05)}% ${Math.max(floor, l - 15)}%)`,
  };
}

export function azimuth(alpha, psi, radius, foreMin, wrap) {
  const a = alpha + psi, depth = Math.cos(a);
  return { x: radius * Math.sin(a), depth, fore: Math.max(foreMin || 0.12, Math.abs(depth)), vis: clamp((depth + (wrap || 0)) / 0.26, 0, 1) };
}

/** wrap a place() so each feature is drawn dark or pale by the colour under it (lib/contrast.js).
    ground(alpha, radius, y) → that colour; log (optional) collects [alpha, colour] for scripts/check-species.mjs */
export function contrastPlace(c, place, ground, log) {
  return (alpha, radius, y, foreMin, wrap, draw) => { const p = c.pale, under = ground(alpha, radius, y); if (log) log.push([alpha, under]); c.pale = markOn(under).pale; place(alpha, radius, y, foreMin, wrap, draw); c.pale = p ?? null; };
}

function circ(c, x, y, r, f) { c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); }
function ell(c, x, y, rx, ry, rot, f) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); c.fill(); }
function rrect(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }

/**
 * Draw a head centred on (x, y).
 * o: { hR (vertical radius, px), psi (turn, rad), tilt (deg), expression,
 *      look (twinkle/smile, see face.js), twinkle (glint size 0…1: pass
 *      twinkleAt(seconds since the face appeared) for the flash), gazeX (−1…1), blink (0…0.16 s
 *      into a blink, 0 = open), faceDrop (features slide down as the head
 *      nods), hue, sat }
 */
export function drawHead(c, x, y, hd, o = {}) {
  const hR = o.hR ?? 40, psi = o.psi ?? 0, faceDrop = o.faceDrop ?? 0;
  const C = colours(hd, { hue: o.hue ?? hd.hue, sat: o.sat ?? 1 });
  const hRx = hR * hd.aspect, hD = hRx * 0.92, U = hR / 80;
  const sP = Math.sin(psi), cP = Math.cos(psi);
  const rxA = Math.hypot(hRx * cP, hD * sP);
  c.save(); c.translate(x, y); c.rotate((o.tilt ?? 0) * D2R);

  const earRad = { round: 0.72, cat: 0.64, bunny: 0.44, floppy: 0.90, leaf: 0.86 }[hd.ears] ?? EARS[hd.ears]?.rad;
  /* Ears are drawn in three passes: behind the head; in front of the head but
     under the face (an ear at the side, which is the case when facing the
     camera); and over the face (an ear swung round toward the viewer). */
  const EAR_OVER_FACE = 0.6;                              // ear depth beyond which it covers the face
  const drawEar = (front, overFace = false) => {
    if (hd.ears === "none" || !hd.ears) return;
    for (const sg of [1, -1]) {
      const a = azimuth(sg * 80 * D2R, psi, earRad * hRx);
      const over = sstep(-0.55, -0.2, a.depth);           // 0 behind the head … 1 in front
      if (front ? over <= 0.01 : over >= 0.99) continue;
      if (front && (a.depth >= EAR_OVER_FACE) !== overFace) continue;
      c.part = (front ? "earF" : "ear") + sg;
      const m = a.x >= 0 ? 1 : -1;
      c.save(); c.translate(a.x, 0); c.scale(m, 1);
      if (front && over < 0.99) { c.globalAlpha *= over; c.tag = "fade"; }
      if (hd.ears === "round") { circ(c, 0, -hR * 0.66, hR * 0.375, C.skin); circ(c, 0, -hR * 0.64, hR * 0.19, C.blush); }
      else if (hd.ears === "cat") {
        c.fillStyle = C.skin; c.beginPath(); c.moveTo(-0.34 * hRx, -0.55 * hR); c.lineTo(0.34 * hRx, -0.42 * hR); c.lineTo(0.22 * hRx, -1.50 * hR); c.closePath(); c.fill();
        c.fillStyle = C.inner; c.beginPath(); c.moveTo(-0.14 * hRx, -0.66 * hR); c.lineTo(0.20 * hRx, -0.60 * hR); c.lineTo(0.16 * hRx, -1.22 * hR); c.closePath(); c.fill();
      } else if (hd.ears === "bunny") { ell(c, 0, -hR * 1.0, hR * 0.20, hR * 0.62, 7 * D2R, C.skin); ell(c, 0, -hR * 1.0, hR * 0.10, hR * 0.44, 7 * D2R, C.blush); }
      else if (hd.ears === "leaf") {                       // held out sideways, a little below level: goats, sheep, deer
        const L = hd.earLen ?? 1, dr = (hd.earDroop ?? 14) * D2R;
        c.translate(0, -hR * (hd.earY ?? 0.36)); c.rotate(dr);
        ell(c, hR * 0.34 * L, 0, hR * 0.44 * L, hR * 0.17, 0, C.skin); ell(c, hR * 0.38 * L, hR * 0.02, hR * 0.29 * L, hR * 0.085, 0, hd.earInner ?? C.blush);
      }
      else if (hd.ears === "floppy") { ell(c, 0, hR * 0.12, hR * 0.22, hR * 0.50, 32 * D2R, C.mark); }
      else EARS[hd.ears].draw(c, { hR, hRx, C, hd, sg });
      c.restore(); c.tag = null;
    }
  };
  const g = geometry({ hR, hRx, rxA, psi, C });
  drawParts(c, g, hd.parts, "back", PARTS);
  drawEar(false);
  if (hd.horns) for (const sg of [1, -1]) {                // behind the crown; they curve back, so they swing the other way as the head turns
    const H = hd.horns, L = H.len ?? 0.7, a = azimuth(sg * 28 * D2R, psi, hRx * 0.72), tipX = a.x * 1.25 - sP * hR * 0.34 * L, w = hR * (H.w ?? 0.13);
    c.part = "horn" + sg; c.fillStyle = H.colour; c.beginPath(); c.moveTo(a.x - w, -hR * 0.72);
    c.quadraticCurveTo(a.x - w * 0.9, -hR * (0.95 + 0.5 * L), tipX, -hR * (0.9 + L)); c.quadraticCurveTo(a.x + w * 1.5, -hR * (0.9 + 0.45 * L), a.x + w, -hR * 0.72); c.closePath(); c.fill();
  }
  if (hd.beard) { const a = azimuth(0, psi, hRx * 0.72); c.part = "beard"; c.fillStyle = hd.beard; c.beginPath(); c.moveTo(a.x - hR * 0.2, hR * 0.72); c.quadraticCurveTo(a.x - hR * 0.1, hR * 1.2, a.x + sP * hR * 0.08, hR * 1.38); c.quadraticCurveTo(a.x + hR * 0.16, hR * 1.15, a.x + hR * 0.2, hR * 0.72); c.closePath(); c.fill(); }
  if (hd.wool) { c.part = "wool"; c.fillStyle = hd.wool; c.beginPath(); for (let i = 0; i < 13; i++) { const a = Math.PI * (0.86 + 1.28 * i / 12), x = Math.cos(a) * rxA * 0.98, y = Math.sin(a) * hR * 0.98; c.moveTo(x + hR * 0.27, y); c.arc(x, y, hR * 0.27, 0, TAU); } c.fill(); }

  c.part = "head"; ell(c, 0, 0, rxA, hR, 0, C.skin);
  c.save(); c.beginPath(); c.ellipse(0, 0, rxA, hR, 0, 0, TAU); c.clip();
  c.scale(rxA / hRx, 1);
  c.globalAlpha = 0.55; ell(c, hRx * 0.10, hR * 0.10, hRx * 0.88, hR * 0.88, 0, C.shade);
  c.globalAlpha = 0.18; ell(c, -hRx * 0.40, -hR * 0.44, hRx * 0.20, hR * 0.16, 0, "#fff");
  c.restore(); c.globalAlpha = 1;
  const cr = azimuth(Math.PI, psi, hRx * 0.45);
  if (cr.vis > 0) { c.globalAlpha = 0.55 * cr.vis; c.tag = "tone"; ell(c, cr.x, -hR * 0.30, hRx * 0.38 * cr.fore, hR * 0.46, 0, C.mark); c.tag = null; c.globalAlpha = 1; }

  drawParts(c, g, hd.parts, "skin", PARTS);
  drawEar(true, false);

  c.part = "face";
  const eyeY = (hd.eyeY ?? -0.175) * hR;
  const eyeRad = hRx * 0.98, eyeAz = Math.asin(clamp(hd.eyeSpace * hR / eyeRad, -0.98, 0.98));
  const place = (alpha, radius, py, foreMin, wrap, draw) => {
    const a = azimuth(alpha, psi, radius, foreMin, wrap);
    if (a.vis <= 0.01) return;
    c.save(); c.globalAlpha = a.vis; c.translate(a.x, py + faceDrop * hR * Math.max(0, a.depth)); c.scale(a.fore, 1); draw(); c.restore();
  };
  if (hd.bulge) for (const sg of [1, -1]) { c.part = "bump" + sg; const a = azimuth(sg * eyeAz, psi, eyeRad); circ(c, a.x, eyeY + 0.03 * hR, hd.bulge * hR, C.skin); }   // eyes on stalks: frogs
  if (hd.fringe) { c.part = "fringe"; c.fillStyle = hd.fringe; c.beginPath(); for (const d of [-48, -24, 0, 24, 48]) { const a = azimuth(d * D2R, psi, hRx * 0.8); if (a.depth < 0.05) continue; const y = -hR * (0.78 - 0.1 * Math.abs(d) / 48); c.moveTo(a.x + hR * 0.23, y); c.arc(a.x, y, hR * 0.23, 0, TAU); } c.fill(); }
  if (hd.muzzle) place(0, hRx * 0.97, eyeY + (hd.mouthDrop - 0.06) * hR, 0.5, 0.4, () => { c.part = "muzzle"; ell(c, 0, 0, hR * (hd.muzzleW ?? 0.4), hR * 0.3, 0, hd.muzzle); c.part = "face"; });
  if (hd.blush > 0.01) {
    const bx = Math.min(hd.eyeSpace * hR + 0.33 * hR, hRx - (hd.blush * hR + 0.1 * hR));
    const bAz = Math.asin(clamp(bx / (hRx * 0.98), -0.98, 0.98));
    for (const sg of [1, -1]) place(sg * bAz, hRx * 0.98, (hd.blushY !== undefined ? hd.blushY * hR : eyeY + 0.28 * hR), 0, 0, () => { c.globalAlpha *= 0.85; c.tag = "tone"; c.part = "blush" + sg; circ(c, 0, 0, hd.blush * hR, C.blush); c.tag = null; c.part = "face"; });
  }

  drawParts(c, g, hd.parts, "face", PARTS);
  c.part = "face";
  const blink = o.blink ?? 0;
  const kb = blink > 0 ? 1 - Math.sin(clamp(blink / 0.16, 0, 1) * Math.PI) * 0.9 : 1;
  drawFeatures(c, o.expression ?? "neutral", {
    hR, eyeY, eyeAz, eyeRad, kb, gazeX: o.gazeX ?? 0, twinkle: o.twinkle ?? 1,
    dotR: hd.pupil * hd.eyeScale * 1.05 * hR,
    mouthY: eyeY + hd.mouthDrop * hR, mouthW: hd.mouthW * hR, eyes: hd.eyes, skin: C.skin, mouth: o.mouth,
  }, contrastPlace(c, place, (al, r, py) => (al === 0 && hd.muzzle) || g.under(r * Math.sin(al + psi), py), o.log), o.look ?? DEFAULT_LOOK);

  if (hd.whiskers) {
    const mY = eyeY + hd.mouthDrop * hR;
    for (const sg of [1, -1]) place(sg * eyeAz * 1.25, hRx * 0.98, mY - 0.06 * hR, 0.2, 0.1, () => {
      c.strokeStyle = C.ink; c.globalAlpha *= 0.5; c.lineWidth = Math.max(1, 3.5 * U); c.lineCap = "round";
      for (const dy of [-0.06, 0.06]) { c.beginPath(); c.moveTo(sg * 0.10 * hR, dy * hR); c.lineTo(sg * 0.42 * hR, dy * hR * 2.2); c.stroke(); }
    });
  }
  if (hd.beak) {                                           // a short cone: a kite from the front, a wedge in profile
    const a = azimuth(0, psi, hRx * 0.95, 0.55, 0.34), w = hR * 0.2, y = eyeY + 0.2 * hR;
    if (a.vis > 0.01) { c.part = "beak"; c.fillStyle = hd.beak; c.beginPath(); c.moveTo(a.x - w * a.fore, y); c.lineTo(a.x + sP * hR * 0.1, y - hR * 0.13); c.lineTo(a.x + w * a.fore + 0, y); c.lineTo(a.x + sP * hR * 0.42, y + hR * 0.17 * (0.5 + 0.5 * a.fore)); c.closePath(); c.fill(); c.part = "face"; }
  }
  if (hd.noseSize === 0) { drawParts(c, g, hd.parts, "front", PARTS); drawEar(true, true); c.restore(); return; }
  // nose last, so it breaks the profile silhouette
  const nw = lerp(9, 3.2, hd.noseShape) * U * hd.noseSize, nh = lerp(9, 17, hd.noseShape) * U * hd.noseSize;
  place(0, hRx * 1.0, eyeY + (hd.noseY ?? 0.06) * hR, 0.55, 0.34, () => { c.fillStyle = hd.nose ?? "#55504B"; rrect(c, -nw / 2, -nh / 2, nw, nh, nw / 2); c.fill(); });

  drawParts(c, g, hd.parts, "front", PARTS);
  drawEar(true, true);
  c.restore();
}
