/* lib/face.js — expressions for the parametric heads.

   An expression owns the eyes, the brows and the mouth. The head (lib/head.js)
   owns everything else: shape, ears, blush, nose, whiskers, colour.

   Expressions are named by how they look, never by what they mean. Whoever
   uses this library decides when each face appears.

   Every mark is drawn in ink with ordinary Canvas 2D calls (arc, ellipse,
   moveTo/lineTo, quadratic and cubic curves, fill, stroke), so the pencil
   pass (lib/pencil.js) picks them up as graphite marks (dark, opaque,
   untagged) with no special handling. lib/svg-ctx.js records the same calls
   as SVG, which is how the icons in lib/icons.js stay identical to the faces.

   Units: head-local, y down, origin at the head's centre; hR is the head's
   vertical radius.                                                         */

export const INK = "#2E2A26";

/* Sizes are fractions of hR. `w` scales the head's own mouth width. */
export const EXPRESSIONS = {
  neutral:  { label: "Neutral",  eyes: "dot",  brows: null,     mouth: { kind: "curve", w: 0.56, curve: 0.012 } },
  content:  { label: "Content",  eyes: "dot",  brows: null,     mouth: { kind: "curve", w: 0.76, curve: 0.14 } },
  resolute: { label: "Resolute", eyes: "dot",  brows: "raised", twinkle: true, mouth: { kind: "smile", w: 0.95, curve: 0.17 } },
  resigned: { label: "Resigned", eyes: "flat", brows: null,     mouth: { kind: "curve", w: 1.12, curve: 0, drop: 0.025 } },
  pondering: { label: "Pondering", eyes: "lidded", brows: null,   mouth: { kind: "skew", w: 0.6, curve: -0.05, tilt: 0.07, shift: 0.13 } },
  // ring eyes (small, hollow) and a deep round U of a smile; d: how deep the cup is, × hR
  beaming:  { label: "Beaming",  eyes: "ring", brows: null,     mouth: { kind: "cup", w: 0.58, d: 0.25 } },
};
export const EXPRESSION_NAMES = Object.keys(EXPRESSIONS);

/* Choices; pick in the expression lab.
   twinkle (resolute): a glint by one eye (the one on the right) or by both.
   eyes: how big the dot eyes are (and the lidded ones with them): "pip", small,
   almost points (the default since 2026-12-24, on trial), or "dot", the
   original big filled circles. A look without `eyes` gets the default. */
export const TWINKLE_OPTIONS = ["one", "both"];
export const SMILE_SHAPES = ["closed", "grin"];
export const EYE_SIZES = ["pip", "dot"];
export const DEFAULT_LOOK = { twinkle: "one", smile: "closed", eyes: "pip" };
export const TWINKLE_FILL = "#FFFDF6";

/* what to draw a feature with: ink, or c.pale (see lib/contrast.js) on a context that can't lift paint */
const inkOf = (c) => (c.pale && !c.lifts ? c.pale : INK);

/* SPECIES EYES. The species owns the pupil and the eye's colour; the expression
   still owns the lids, so every expression works with every eye. A head without
   `eyes` keeps the plain dots.
     { style: "bar" (goat, sheep, frog) | "w" (cuttlefish) | "slit" | "round",
       iris (colour), size (× the head's dot, default 1.5) }                    */
export const EYE_STYLES = ["dot", "round", "bar", "w", "slit"];
function speciesEye(c, kind, E, R, kb, gx, skin) {
  if (kind === "flat") { c.strokeStyle = inkOf(c); c.lineCap = "round"; c.lineWidth = R * 0.36; c.beginPath(); c.moveTo(-R, R * 0.15); c.lineTo(R, R * 0.15); c.stroke(); return; }
  const pale = c.pale; c.pale = null;                       // the iris is light, so the pupil is always ink
  c.save(); c.scale(1, kb);
  c.fillStyle = E.iris; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
  c.translate(gx, kind === "lidded" ? R * 0.22 : 0); c.fillStyle = c.strokeStyle = INK; c.lineCap = c.lineJoin = "round";
  c.beginPath();
  if (kind === "ring") { c.lineWidth = R * 0.24; c.arc(0, 0, R * 0.46, 0, TAU); c.stroke(); }
  else if (E.style === "bar") { c.beginPath(); c.ellipse(0, 0, R * 0.62, R * 0.34, 0, 0, TAU); c.fill(); }
  else if (E.style === "slit") { c.ellipse(0, 0, R * 0.24, R * 0.72, 0, 0, TAU); c.fill(); }
  else if (E.style === "w") { c.lineWidth = R * 0.32; c.moveTo(-R * 0.62, -R * 0.2); c.lineTo(-R * 0.34, R * 0.3); c.lineTo(0, -R * 0.12); c.lineTo(R * 0.34, R * 0.3); c.lineTo(R * 0.62, -R * 0.2); c.stroke(); }
  else { c.arc(0, 0, R * 0.5, 0, TAU); c.fill(); }
  c.restore();
  if (kind === "lidded") {                                  // the upper lid, in the coat's colour, with its edge drawn
    c.save(); c.scale(1, kb); c.fillStyle = skin; c.beginPath(); c.arc(0, 0, R * 1.08, Math.PI, TAU); c.closePath(); c.fill();
    c.strokeStyle = INK; c.lineCap = "round"; c.lineWidth = R * 0.26; c.beginPath(); c.moveTo(-R * 1.15, 0); c.lineTo(R * 1.15, 0); c.stroke(); c.restore();
  }
  c.pale = pale;
}

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

/** The glint's size over time: a flash that pops in past full size, settles
    and fades out. t: seconds since the resolute face appeared. Returns
    0…1.2 (0 = no glint; above 1 is the pop, which also fires the burst).
    At a low frame rate it spans only a few drawn frames, like a cel flash. */
export const TWINKLE_SECONDS = 0.5;
export function twinkleAt(t, dur = TWINKLE_SECONDS) {
  if (!(t >= 0) || t > dur) return 0;
  const u = t / dur;
  return u < 0.22 ? 1.2 * sstep(u / 0.22) : u < 0.4 ? 1.2 - 0.2 * sstep((u - 0.22) / 0.18) : 1 - sstep((u - 0.4) / 0.6);
}

/* One eye, drawn at the origin of the current transform.
   r0: the head's dot-eye radius; re: the radius actually drawn (r0, or rp for
   pip-size eyes); rp: the pip radius, which sizes the ring eye whatever the
   look. kb: blink squash, 1 = open. */
function eye(c, kind, r0, re, rp, kb, gx) {
  c.fillStyle = c.strokeStyle = inkOf(c); c.lineCap = "round"; c.lineJoin = "round";
  if (kind === "flat") {
    c.lineWidth = r0 * 0.55;
    c.beginPath(); c.moveTo(-r0 * 1.25, r0 * 0.25); c.lineTo(r0 * 1.25, r0 * 0.25); c.stroke();
    return;
  }
  c.save(); c.translate(gx, 0); c.scale(1, kb);
  if (kind === "lidded") {
    // narrowed: the lower part of the dot under a straight lid that overhangs it a little
    const rl = re < r0 ? re * LIDDED_PIP : r0, ly = -LID * rl, a = Math.asin(LID);
    c.beginPath(); c.arc(0, 0, rl, -a, Math.PI + a); c.closePath(); c.fill();
    c.lineWidth = Math.max(rl * 0.42, r0 * 0.2);
    c.beginPath(); c.moveTo(-rl * 1.3, ly); c.lineTo(rl * 1.3, ly); c.stroke();
  } else if (kind === "ring") {
    // a small hollow circle: an outline with the centre left open (pip size and a touch more, so the hole shows)
    c.lineWidth = rp * RING_W;
    c.beginPath(); c.arc(0, 0, rp * RING, 0, TAU); c.stroke();
  } else { c.beginPath(); c.arc(0, 0, re, 0, TAU); c.fill(); }
  c.restore();
}
/* pip-size eyes: radius × the head's dot. Icons pass a bigger one (lib/icons.js). */
export const PIP = 0.45;
/* the lidded eye next to pips: a little bigger than a pip, so the lid still reads */
const LIDDED_PIP = 1.35;
/* the ring eye: radius and line width, × the pip's radius */
const RING = 1.22, RING_W = 0.58;
/* how far the "lidded" eye's lid sits above the dot's centre, × its radius
   (0 = the top half hidden) */
const LID = 0.12;

/* A four-point glint with pinched sides, white with an ink outline, at eye
   level on the eye's outer edge (sg: +1 = the eye on the right), so it lands
   half on the eye. size (0…1) comes from twinkleAt(); it turns into place as
   it grows. The white fill is opaque and light, so the pencil pass outlines
   it; the outline is dark, so it becomes a graphite line too. */
function sparkle(c, R, lw) {
  const Rx = R * 0.6, k = R * 0.09;
  c.beginPath(); c.moveTo(0, -R);
  c.quadraticCurveTo(k, -k, Rx, 0); c.quadraticCurveTo(k, k, 0, R);
  c.quadraticCurveTo(-k, k, -Rx, 0); c.quadraticCurveTo(-k, -k, 0, -R); c.closePath();
  c.fillStyle = TWINKLE_FILL; c.fill();
  c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = "round"; c.stroke();
}
function twinkle(c, r0, re, hR, sg, size) {
  const R = r0 * 2.4 * size, lw = Math.max(0.8, 0.03 * hR * Math.min(1, Math.max(0.5, size)));
  // at eye level, past the eye's outer edge: half over the big dot (as approved); beside a pip,
  // far enough out that only the glint's thin inner point crosses it, so the pip still shows
  c.save(); c.translate(sg * (re + (re < r0 ? 1.1 : 0.2) * r0), 0); c.rotate(sg * (1 - Math.min(1, size)) * 0.8);
  // the burst, while the glint is popping past full size: short rays on the diagonals and a small second sparkle
  if (size > 0.95) {
    const b = clamp((size - 0.95) / 0.25, 0, 1);
    c.strokeStyle = INK; c.lineWidth = lw; c.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2, r1 = R * 0.5, r2 = R * (0.5 + 0.32 * b);
      c.beginPath(); c.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); c.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); c.stroke();
    }
    c.save(); c.translate(sg * R * 0.85, -R * 0.8); sparkle(c, R * 0.34 * b, lw * 0.8); c.restore();
  }
  sparkle(c, R, lw);
  c.restore();
}

/* A big, thick, straight brow, sharply angled: low at the nose, high at the
   outside (sg: +1 = the brow on the right). Nudged toward the nose. */
export const BROW_ANGLE = 30;                          // degrees from level
function brow(c, r0, hR, sg) {
  const bl = 0.17 * hR, d = bl * Math.tan((BROW_ANGLE * Math.PI) / 180);
  c.translate(-sg * 0.07 * hR, 0);
  c.strokeStyle = inkOf(c); c.lineWidth = Math.max(1.6, 0.105 * hR); c.lineCap = "round";
  c.beginPath(); c.moveTo(-sg * bl, d); c.lineTo(sg * bl, -d); c.stroke();
}

function mouth(c, m, mW, hR, look) {
  const w = mW * m.w, lw = Math.max(1.2, 0.085 * hR);
  c.strokeStyle = c.fillStyle = inkOf(c); c.lineWidth = lw; c.lineCap = "round"; c.lineJoin = "round";
  if (m.kind === "smile" && look.smile === "grin") {
    // an open D-shaped grin: straight top, round bottom, filled
    const d = m.curve * hR * 1.1;
    c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.bezierCurveTo(w / 2, d * 1.2, -w / 2, d * 1.2, -w / 2, 0); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.stroke();
    return;
  }
  if (m.kind === "skew") {
    // a small frown pulled to one side (the viewer's right), that corner lower
    const sx = m.shift * hR, mc = m.curve * hR, tl = m.tilt * hR;
    c.beginPath(); c.moveTo(sx - w / 2, -tl * 0.3);
    c.quadraticCurveTo(sx - w * 0.05, mc * 2, sx + w / 2, tl);
    c.stroke();
    return;
  }
  if (m.kind === "cup") {
    // an upright U: the corners start steep, the bottom is round and deep
    const d = m.d * hR;
    c.beginPath(); c.moveTo(-w / 2, -d * 0.15);
    c.bezierCurveTo(-w / 2, d * 1.15, w / 2, d * 1.15, w / 2, -d * 0.15);
    c.stroke();
    return;
  }
  const mc = m.curve * hR;
  c.beginPath(); c.moveTo(-w / 2, 0); c.quadraticCurveTo(0, mc * 2, w / 2, 0); c.stroke();
  if (m.kind === "smile") {
    // small upturned corners: the confident, closed smile
    const t = 0.05 * hR;
    for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * w / 2, 0); c.lineTo(sg * (w / 2 + t * 0.55), -t); c.stroke(); }
  }
}

/* TALKING MOUTHS. While a character speaks, one of these replaces the expression's mouth; the eyes
   and brows stay. Each is a single drawing, held for a tick or more and never blended into the next.
   No lips, no teeth: one ink shape, in the same hand as the resting mouth (the July rig drew lips,
   teeth and in-betweens, and looked uncanny). Which sound takes which mouth: lib/visemes.js.
   Sizes × hR: w wide, h tall, y how far the top edge sits above the mouth line, sq how square the
   ends are (0 = pointed, 1 = full), line = a stroke, not a shape, tongue = a patch of tongue. */
export const SPEECH_MOUTHS = {
  shut:   { line: true, w: 0.27, bow: 0 },                         // p b m
  tuck:   { line: true, w: 0.2, bow: -0.05 },                      // f v: the lower lip drawn in
  narrow: { w: 0.28, h: 0.085, y: 0.03, sq: 0.75 },                // s z ʃ t n ɾ l
  wide:   { w: 0.42, h: 0.14, y: 0.035, sq: 0.8, flat: 0.75 },     // i ɪ j
  mid:    { w: 0.34, h: 0.2, y: 0.05, sq: 0.95, flat: 0.55 },      // ɛ e ə
  open:   { w: 0.4, h: 0.33, y: 0.07, sq: 1, flat: 0.5, tongue: 0.36 },   // ɑ a æ
  round:  { oval: true, w: 0.23, h: 0.27, y: 0.09 },               // o ɔ
  tight:  { oval: true, w: 0.15, h: 0.16, y: 0.06 },             // w u ʷ ɻ
  tongue: { w: 0.28, h: 0.13, y: 0.04, sq: 0.85, tongue: 0.62 },   // θ ð
};
export const TONGUE = "#D9808A";
function speechMouth(c, s, hR, lift) {
  const w = s.w * hR, lw = Math.max(1.2, 0.085 * hR), u = lift * hR;
  c.strokeStyle = c.fillStyle = inkOf(c); c.lineWidth = lw; c.lineCap = c.lineJoin = "round";
  if (s.line) { const b = (s.bow + lift * 0.18) * hR; c.beginPath(); c.moveTo(-w / 2, 0); c.quadraticCurveTo(0, b * 2, w / 2, 0); c.stroke(); return; }
  const top = -s.y * hR, bot = top + s.h * hR, mid = (top + bot) / 2;
  if (s.oval) { c.beginPath(); c.ellipse(0, mid, w / 2, s.h * hR / 2, 0, 0, TAU); c.fill(); return; }
  // corners near the top edge, a flattish upper lip and a round lower one; a smiling face lifts the corners
  const cy = lerp(mid, top, s.flat ?? 0) - u * 0.35, k = w / 2 * s.sq, over = (y) => cy + (y - cy) * 4 / 3;
  c.beginPath(); c.moveTo(-w / 2, cy); c.bezierCurveTo(-k, over(top), k, over(top), w / 2, cy); c.bezierCurveTo(k, over(bot), -k, over(bot), -w / 2, cy); c.closePath(); c.fill();
  c.lineWidth = lw * 0.45; c.stroke();                             // rounds the corners off
  if (s.tongue && !c.pale) {
    const th = s.h * hR * s.tongue, was = c.part; c.part = "tongue"; c.fillStyle = TONGUE;
    c.beginPath(); c.ellipse(0, bot - th * 0.56, w * 0.25, th * 0.42, 0, 0, TAU); c.fill(); c.part = was;
  }
}
const lerp = (a, b, t) => a + (b - a) * t;

/* Draw the eyes, brows and mouth.
   f: { mouth (a SPEECH_MOUTHS name while speaking; anything else = the expression's own), hR, eyeY, mouthY, mouthW (absolute), dotR (absolute), eyeAz, eyeRad,
        gazeX (−1…1), kb (blink, 1 = open), pip (pip-eye radius × dotR, default PIP), twinkle (glint size 0…1, from
        twinkleAt(); default 1 = fully shown, as in a still icon),
        eyes (a species eye, see above), skin (the coat round it, for its lid) }
   place(alpha, radius, y, foreMin, wrap, draw): positions a feature on the
   head's surface (see lib/head.js); a flat face can pass a plain translate. */
export function drawFeatures(c, name, f, place, look = DEFAULT_LOOK) {
  const ex = EXPRESSIONS[name] || EXPRESSIONS.neutral;
  const r0 = f.dotR, hR = f.hR;
  // f.pip: the pip radius × dotR (icons pass a bigger one than the heads)
  const rp = r0 * (f.pip ?? PIP), re = (look.eyes ?? DEFAULT_LOOK.eyes) === "pip" ? rp : r0;
  const gx = clamp(f.gazeX || 0, -1, 1) * r0 * 0.35;
  const SE = f.eyes && f.eyes.style !== "dot" ? f.eyes : null, R = SE ? r0 * (SE.size ?? 1.5) : 0;
  for (const sg of [1, -1]) place(sg * f.eyeAz, f.eyeRad, f.eyeY, 0, 0, () => (SE ? speciesEye(c, ex.eyes, SE, R, f.kb ?? 1, clamp(f.gazeX || 0, -1, 1) * R * 0.25, f.skin) : eye(c, ex.eyes, r0, re, rp, f.kb ?? 1, gx)));
  if (ex.brows === "raised") {
    const by = f.eyeY - (Math.max(r0, R) + 0.2 * hR);            // well clear of the eye: raised
    for (const sg of [1, -1]) place(sg * f.eyeAz, f.eyeRad, by, 0, 0, () => brow(c, r0, hR, sg));
  }
  const tw = f.twinkle ?? 1;
  if (ex.twinkle && tw > 0.02) {  // tw may exceed 1 during the pop
    for (const sg of look.twinkle === "both" ? [1, -1] : [1])
      place(sg * f.eyeAz, f.eyeRad, f.eyeY, 0, 0, () => { c.translate(gx, 0); twinkle(c, r0, Math.max(re, R), hR, sg, tw); });
  }
  const my = f.mouthY + (ex.mouth.drop || 0) * hR;
  const say = f.mouth ? SPEECH_MOUTHS[f.mouth] : null;
  place(0, f.eyeRad * 0.96, say ? f.mouthY : my, 0.34, 0.30, () => (say ? speechMouth(c, say, hR, clamp(ex.mouth.curve ?? 0.1, -0.06, 0.14)) : mouth(c, ex.mouth, f.mouthW, hR, look)));
}
