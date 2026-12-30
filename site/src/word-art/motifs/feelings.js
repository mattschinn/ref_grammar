/* word-art/motifs/feelings.js — marks and props for the feelings theme:
   face geometry for the cast heads (so brows, wide eyes and mouths land on the
   head kit.head drew), hearts, drops, stars, sparkles, bubbles, Zz, confetti
   and a trophy. Owned by the feelings theme. */

import { HEADS } from "../../vendor/characters/lib/head.js";
import { PAL, TAU, clamp, rng, shape, ellipse, circle, poly, tube, ink, inkLine, inkDot, blobPath, wobblyRing } from "../kit.js";

/* --------------------------------------------------------- face geometry */
/** Where a cast head's features sit, in canvas units, for a head drawn by
    kit.head(c, x, y, who, { hR, psi, tilt }). Returns
    { eyes: [{ x, y, fore, side }] (viewer's left first), mouth: { x, y },
      cheeks: [{ x, y }], r0 (eye-dot radius), hR, hRx (half-width), tilt (rad),
      at(lx, ly) → [x, y] (head-local → canvas) }. side: −1 left, +1 right. */
export function faceGeom(who, x, y, o = {}) {
  const hd = HEADS[who], hR = o.hR ?? 40, psi = o.psi ?? 0, tilt = ((o.tilt ?? 0) * Math.PI) / 180;
  const hRx = hR * hd.aspect, eyeRad = hRx * 0.98, eyeAz = Math.asin(clamp((hd.eyeSpace * hR) / eyeRad, -0.98, 0.98));
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const at = (lx, ly) => [x + lx * ct - ly * st, y + lx * st + ly * ct];
  const eyeY = -0.175 * hR, mouthY = eyeY + hd.mouthDrop * hR;
  const eyes = [-1, 1].map((sg) => {
    const a = sg * eyeAz + psi, lx = eyeRad * Math.sin(a), [ex, ey] = at(lx, eyeY);
    return { x: ex, y: ey, lx, ly: eyeY, fore: Math.max(0.12, Math.abs(Math.cos(a))), side: sg };
  });
  const mlx = eyeRad * 0.96 * Math.sin(psi), [mx, my] = at(mlx, mouthY);
  const bx = Math.min(hd.eyeSpace * hR + 0.33 * hR, hRx - (hd.blush * hR + 0.1 * hR));
  const bAz = Math.asin(clamp(bx / (hRx * 0.98), -0.98, 0.98));
  const cheeks = [-1, 1].map((sg) => { const lx = hRx * 0.98 * Math.sin(sg * bAz + psi), [cx, cy] = at(lx, eyeY + 0.28 * hR); return { x: cx, y: cy, lx, ly: eyeY + 0.28 * hR, side: sg }; });
  return { eyes, mouth: { x: mx, y: my, lx: mlx, ly: mouthY }, cheeks, r0: hd.pupil * hd.eyeScale * 1.05 * hR, hR, hRx, tilt, at };
}

/** Brows over a head's eyes. kind: "worried" (inner ends up), "cross" (inner ends down, grumpy),
    "up" (both raised, surprised). o: { lift (× hR above the eye), len, angle (rad), width } */
export function brows(c, g, kind = "cross", o = {}) {
  const lift = (o.lift ?? 0.27) * g.hR, len = (o.len ?? 0.2) * g.hR, ang = o.angle ?? 0.42, w = o.width ?? Math.max(3.5, 0.13 * g.hR);
  for (const e of g.eyes) {
    const inward = e.lx < g.mouth.lx ? 1 : -1, bx = e.lx, by = e.ly - g.r0 - lift;
    const dy = Math.sin(ang) * len * (kind === "worried" ? -1 : kind === "cross" ? 1 : 0);
    const arch = kind === "up" ? -len * 0.35 : 0;
    const a = g.at(bx - inward * len * e.fore, by - dy), m = g.at(bx, by + arch - (kind === "up" ? 0 : 0)), b = g.at(bx + inward * len * e.fore, by + dy);
    inkLine(c, [a, m, b], w);
  }
}

/** Big round eye-whites with small pupils painted over a head's dot eyes (they erase them). o: { k (size), gaze [dx, dy] (−1…1), pupil (× r0) } */
export function wideEyes(c, g, o = {}) {
  const k = o.k ?? 1, [gx, gy] = o.gaze ?? [0, 0];
  for (const e of g.eyes) {
    const rx = g.r0 * 2.1 * k * e.fore, ry = g.r0 * 2.4 * k;
    ellipse(c, "eye" + e.side, PAL.white, e.x, e.y, rx, ry, g.tilt);
    inkDot(c, e.x + gx * rx * 0.45, e.y + gy * ry * 0.45, g.r0 * (o.pupil ?? 0.78));
  }
}

/** Peacefully closed eyes (‿) over a head drawn with blink: 0.08 (which squashes its dots to dashes). */
export function closedEyes(c, g, o = {}) {
  const w = g.r0 * (o.k ?? 1.35), sag = o.sag ?? 0.45;
  for (const e of g.eyes) inkLine(c, [g.at(e.lx - w * e.fore, e.ly - w * 0.15), g.at(e.lx, e.ly + w * sag), g.at(e.lx + w * e.fore, e.ly - w * 0.15)], Math.max(2.2, g.r0 * 0.48));
}

/** A painted mouth over the head's own mouth line (which it erases). kind: "o" (gasp), "shout" (wide open),
    "pout" (pushed-out lips), "wavy" (a wobbly worried line, ink only), "frown" (ink). */
export function mouthMark(c, g, kind = "o", o = {}) {
  const k = o.k ?? 1, hR = g.hR, { lx, ly } = g.mouth, P = (a, b) => g.at(lx + a, ly + b);
  if (kind === "o") {
    const [x, y] = P(0, hR * 0.06 * k);
    ellipse(c, "mouth", o.colour ?? PAL.rose, x, y, hR * 0.1 * k, hR * 0.14 * k, g.tilt);
  } else if (kind === "shout") {
    shape(c, "mouth", o.colour ?? PAL.rose, () => {
      const pts = [P(-hR * 0.2 * k, -hR * 0.03), P(hR * 0.2 * k, -hR * 0.03), P(hR * 0.12 * k, hR * 0.2 * k), P(-hR * 0.12 * k, hR * 0.2 * k)];
      blobPath(c, pts, 0.7);
    });
    const [tx, ty] = P(0, hR * 0.13 * k);
    ellipse(c, "tongue", PAL.red, tx, ty, hR * 0.07 * k, hR * 0.045 * k, g.tilt);
  } else if (kind === "grimace") {
    const w = hR * 0.2 * k, h = hR * 0.12 * k, [x, y] = P(0, hR * 0.03);
    c.save(); c.translate(x, y); c.rotate(g.tilt);
    shape(c, "teeth", PAL.white, () => c.roundRect(-w, -h / 2, 2 * w, h, h * 0.45));
    inkLine(c, [[-w * 0.92, 0], [-w * 0.6, -h * 0.22], [-w * 0.3, h * 0.22], [0, -h * 0.22], [w * 0.3, h * 0.22], [w * 0.6, -h * 0.22], [w * 0.92, 0]], 1.5);
    c.restore();
  } else if (kind === "pout") {
    const [x, y] = P(o.dx ?? 0, hR * 0.04);
    ellipse(c, "lip", o.colour ?? PAL.rose, x, y, hR * 0.13 * k * (o.wide ?? 1), hR * 0.075 * k, g.tilt);
    inkLine(c, [g.at(lx + (o.dx ?? 0) - hR * 0.08 * k, ly + hR * 0.04), g.at(lx + (o.dx ?? 0) + hR * 0.08 * k, ly + hR * 0.045)], 1.6);
  } else if (kind === "wavy" || kind === "frown") {
    const w = hR * 0.17 * k, pts = [];
    if (kind === "wavy") for (let i = 0; i <= 6; i++) pts.push(P(-w + (2 * w * i) / 6, hR * 0.05 + (i % 2 ? -1 : 1) * hR * 0.025));
    else pts.push(P(-w, hR * 0.07), P(0, hR * 0.0), P(w, hR * 0.07));
    inkLine(c, pts, Math.max(2, hR * 0.06));
  }
}

/* --------------------------------------------------------------- shapes */
/** A heart centred on (x, y), s ≈ half-width. */
export function heart(c, part, x, y, s, fill = PAL.rose, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  shape(c, part, fill, () => {
    c.moveTo(0, s * 0.95);
    c.bezierCurveTo(-s * 0.55, s * 0.55, -s * 1.05, s * 0.15, -s * 1.0, -s * 0.3);
    c.bezierCurveTo(-s * 0.95, -s * 0.85, -s * 0.25, -s * 0.95, 0, -s * 0.42);
    c.bezierCurveTo(s * 0.25, -s * 0.95, s * 0.95, -s * 0.85, s * 1.0, -s * 0.3);
    c.bezierCurveTo(s * 1.05, s * 0.15, s * 0.55, s * 0.55, 0, s * 0.95); c.closePath();
  });
  c.restore();
}

/** A drop (sweat, tear), tip up, centred on its round part at (x, y), radius r; rot tilts the tip. */
export function drop(c, part, x, y, r, fill = PAL.sky, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  shape(c, part, fill, () => {
    c.moveTo(0, -r * 2.1); c.bezierCurveTo(r * 0.4, -r * 1.2, r, -r * 0.6, r, 0);
    c.arc(0, 0, r, 0, Math.PI); c.bezierCurveTo(-r, -r * 0.6, -r * 0.4, -r * 1.2, 0, -r * 2.1); c.closePath();
  });
  c.restore();
}

/** A five-point star, slightly soft at the points. */
export function star(c, part, x, y, R, fill = PAL.gold, rot = 0, inner = 0.48) {
  const pts = [];
  for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? R * inner : R; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  shape(c, part, fill, () => blobPath(c, pts, 0.18));
}

/** A four-point twinkle. */
export function sparkle(c, part, x, y, R, fill = PAL.butter, rot = 0) {
  const k = R * 0.12, Rx = R * 0.62;
  c.save(); c.translate(x, y); c.rotate(rot);
  shape(c, part, fill, () => {
    c.moveTo(0, -R); c.quadraticCurveTo(k, -k, Rx, 0); c.quadraticCurveTo(k, k, 0, R);
    c.quadraticCurveTo(-k, k, -Rx, 0); c.quadraticCurveTo(-k, -k, 0, -R); c.closePath();
  });
  c.restore();
}

/** A puffy cloud (huff, thought, dust) from overlapping circles: [[dx, dy, r], …] around (x, y). */
export function puff(c, part, x, y, bumps, fill = PAL.cloud) {
  shape(c, part, fill, () => { for (const [dx, dy, r] of bumps) { c.moveTo(x + dx + r, y + dy); c.arc(x + dx, y + dy, r, 0, TAU); } });
}

/** A thought bubble: a wobbly cloud (rx, ry) at (x, y) with two small circles trailing to (tx, ty). */
export function thoughtBubble(c, x, y, rx, ry, tx, ty, fill = PAL.white, seed = 4) {
  const bumps = [], n = 9;
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; bumps.push([Math.cos(a) * rx * 0.78, Math.sin(a) * ry * 0.72, Math.min(rx, ry) * (0.36 + 0.06 * Math.sin(i * 2.3 + seed))]); }
  bumps.push([0, 0, Math.min(rx, ry) * 0.85]);
  shape(c, "thought", fill, () => {
    c.ellipse(x, y, rx * 0.86, ry * 0.8, 0, 0, TAU);
    for (const [dx, dy, r] of bumps) { c.moveTo(x + dx + r, y + dy); c.arc(x + dx, y + dy, r, 0, TAU); }
  });
  const dx = tx - x, dy = ty - y;
  circle(c, "thought-dot1", fill, x + dx * 0.62, y + dy * 0.62, Math.min(rx, ry) * 0.13);
  circle(c, "thought-dot2", fill, tx, ty, Math.min(rx, ry) * 0.08);
}

/** A jagged speech bubble (an argument) around (x, y), tail toward (tx, ty). */
export function shoutBubble(c, part, x, y, rx, ry, tx, ty, fill = PAL.white, seed = 2) {
  const r = rng(seed), n = 14, pts = [];
  const ta = Math.atan2(ty - y, tx - x);
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * TAU, out = i % 2 ? 0.8 : 1.08 + r() * 0.1;
    const dA = Math.abs(((a - ta + Math.PI * 3) % TAU) - Math.PI);
    if (dA < 0.12) { pts.push([tx, ty]); continue; }
    pts.push([x + Math.cos(a) * rx * out, y + Math.sin(a) * ry * out]);
  }
  poly(c, part, fill, pts);
}

/** A "Z" as a thick painted shape (sleep), s = height. */
export function zee(c, part, x, y, s, fill = PAL.sky, rot = 0) {
  const w = s * 0.82, t = s * 0.24;
  c.save(); c.translate(x, y); c.rotate(rot);
  poly(c, part, fill, [[-w / 2, -s / 2], [w / 2, -s / 2], [w / 2, -s / 2 + t], [-w / 2 + t * 1.5, s / 2 - t], [w / 2, s / 2 - t], [w / 2, s / 2], [-w / 2, s / 2], [-w / 2, s / 2 - t], [w / 2 - t * 1.5, -s / 2 + t], [-w / 2, -s / 2 + t]]);
  c.restore();
}

/** Confetti: n little paper bits scattered in a box, seeded; phase (0…1) drifts them down and spins them (loops). */
export function confetti(c, x, y, w, h, n = 14, seed = 5, phase = 0, colours = [PAL.rose, PAL.sky, PAL.lime, PAL.butter, PAL.lilac, PAL.orange]) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const px = x + r() * w, py0 = r() * h, sp = 0.6 + r() * 0.8, rot0 = r() * TAU, col = colours[i % colours.length], kind = r();
    const py = y + ((py0 + phase * h * sp) % h), wig = Math.sin(TAU * (phase * 2 + r())) * 6, rot = rot0 + phase * TAU * (r() > 0.5 ? 1 : -1);
    c.save(); c.translate(px + wig, py); c.rotate(rot);
    if (kind < 0.55) poly(c, "confetti" + i, col, [[-7, -4], [7, -4], [7, 4], [-7, 4]]);
    else if (kind < 0.8) circle(c, "confetti" + i, col, 0, 0, 5);
    else tube(c, "confetti" + i, col, [[-8, -3], [-2, 3], [3, -3], [8, 3]], 4.5);
    c.restore();
  }
}

/** A gold trophy cup standing on y = base, centred on cx; s scales (1 ≈ 170 tall). */
export function trophy(c, cx, base, s = 1, o = {}) {
  const gold = o.gold ?? PAL.gold, rim = o.rim ?? PAL.butter;
  const Y = (v) => base - v * s, X = (v) => cx + v * s;
  shape(c, "trophy-base", o.base ?? PAL.wood, () => c.roundRect(X(-46), Y(26), 92 * s, 26 * s, 5 * s));
  shape(c, "trophy-foot", gold, () => { c.moveTo(X(-30), Y(26)); c.lineTo(X(30), Y(26)); c.lineTo(X(18), Y(40)); c.lineTo(X(-18), Y(40)); c.closePath(); });
  tube(c, "trophy-stem", gold, [[X(0), Y(40)], [X(0), Y(70)]], 16 * s);
  tube(c, "trophy-handleL", gold, [[X(-50), Y(150)], [X(-82), Y(146)], [X(-78), Y(112)], [X(-42), Y(98)]], 11 * s);
  tube(c, "trophy-handleR", gold, [[X(50), Y(150)], [X(82), Y(146)], [X(78), Y(112)], [X(42), Y(98)]], 11 * s);
  shape(c, "trophy-cup", gold, () => {
    c.moveTo(X(-58), Y(160)); c.lineTo(X(58), Y(160));
    c.bezierCurveTo(X(58), Y(100), X(30), Y(72), X(0), Y(70)); c.bezierCurveTo(X(-30), Y(72), X(-58), Y(100), X(-58), Y(160)); c.closePath();
  });
  ellipse(c, "trophy-rim", rim, X(0), Y(160), 58 * s, 9 * s);
  star(c, "trophy-star", X(0), Y(118), 20 * s, PAL.butter, 0);
  inkLine(c, [[X(-40), Y(146)], [X(-38), Y(110)], [X(-24), Y(88)]], 1.6, 0.45);   // a highlight edge
  return { top: Y(160), rimY: Y(160) };
}

/** A small cartoon fly at (x, y), wings up or down (flap 0/1), facing dir (±1). */
export function fly(c, x, y, flap = 0, dir = 1, k = 1) {
  c.save(); c.translate(x, y); c.scale(dir * k, k);
  ellipse(c, "fly-wingB", PAL.white, -2, -9 - flap * 3, 8, 12, -0.5 - flap * 0.4);
  ellipse(c, "fly-body", PAL.slate, 0, 0, 11, 8);
  circle(c, "fly-head", PAL.night, 10, -1, 5.5);
  ellipse(c, "fly-wingF", PAL.white, 3, -10 - flap * 3, 8, 12, 0.35 + flap * 0.4);
  ink(c, 1.4, () => { for (const lx of [-5, 0, 5]) { c.moveTo(lx, 6); c.lineTo(lx - 3, 12); } });
  inkDot(c, 12, -2, 1.6);
  c.restore();
}

/** Short shake ticks either side of a figure: pairs of little arcs at (x ± dx, y). */
export function shakeTicks(c, x, y, dx, h = 30, width = 2.4) {
  for (const sg of [-1, 1]) for (let k = 0; k < 2; k++) {
    const xx = x + sg * (dx + k * 11);
    inkLine(c, [[xx, y - h / 2 + k * 5], [xx + sg * 4, y], [xx, y + h / 2 - k * 5]], width);
  }
}

/** A little dangling spider on a thread from (x, top) down to its body at (x, y). wig: leg wiggle phase. */
export function spider(c, x, top, y, wig = 0, k = 1) {
  ink(c, 1.3, () => { c.moveTo(x, top); c.lineTo(x, y - 10 * k); }, 0.75);
  ink(c, 2.4 * k, () => {
    for (const sg of [-1, 1]) for (let i = 0; i < 4; i++) {
      const a = (i - 1.5) * 0.42 + (i % 2 ? wig : -wig) * 0.18, bx = x + sg * 12 * k, by = y + (i - 1.5) * 5 * k;
      c.moveTo(x + sg * 8 * k, y + (i - 1.5) * 4 * k);
      c.quadraticCurveTo(bx + sg * 10 * k, by - 12 * k + a * 10 * k, x + sg * 30 * k, by + 6 * k + a * 14 * k);
    }
  });
  inkDot(c, x, y + 4 * k, 14 * k);
  inkDot(c, x, y - 10 * k, 8.5 * k);
  circle(c, "spider-eyeL", PAL.white, x - 4 * k, y - 11 * k, 3.6 * k);
  circle(c, "spider-eyeR", PAL.white, x + 4 * k, y - 11 * k, 3.6 * k);
  inkDot(c, x - 3.4 * k, y - 10 * k, 1.5 * k); inkDot(c, x + 4.6 * k, y - 10 * k, 1.5 * k);
}
