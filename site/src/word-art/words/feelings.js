/* word-art/words/feelings.js — picture-dictionary drawings, theme "feelings".
   Contract: ../README.md. Each key is a drawing id (English, kebab-case). */

import { PAL, INK, TAU, shape, blob, ellipse, circle, rrect, poly, tube, glaze, ink, inkLine, inkDot, hatch, burst, scribble, head, wave, rng, lerp, clamp, wobblyRing, blobPath, curvePath } from "../kit.js";
import { bust, arm, mitt, skinOf } from "../motifs/cast.js";
import { faceGeom, brows, wideEyes, closedEyes, mouthMark, heart, drop, star, sparkle, puff, thoughtBubble, shoutBubble, zee, confetti, trophy, fly, shakeTicks, spider } from "../motifs/feelings.js";

/** The anger mark 💢: four little red brackets, convex toward the centre. */
function veinMark(c, x, y, s = 1) {
  for (let k = 0; k < 4; k++) {
    const a = k * (Math.PI / 2), ca = Math.cos(a), sa = Math.sin(a), R = (px, py) => [x + (px * ca - py * sa) * s, y + (px * sa + py * ca) * s];
    tube(c, "vein" + k, PAL.red, [R(4, 14), R(6, 6), R(14, 4)], 5 * s);
  }
}

/** Angry scribble standing in for shouted words: a tangled coil and a "!". */
function scrawl(c, x, y, k = 1, seed = 1) {
  const r = rng(seed), pts = [];
  for (let i = 0; i <= 28; i++) { const t = i / 28; pts.push([x - 46 * k + 70 * k * t + Math.cos(t * 6 * Math.PI) * 11 * k, y + Math.sin(t * 6 * Math.PI) * 13 * k + (r() - 0.5) * 4]); }
  inkLine(c, pts, 2.4, 0.9);
  ink(c, 4 * k, () => { c.moveTo(x + 44 * k, y - 18 * k); c.lineTo(x + 42 * k, y + 6 * k); });
  inkDot(c, x + 41 * k, y + 17 * k, 3.2 * k);
}

/** A well-loved teddy bear, head centred at (x, y): a patch, stitches and one odd button eye. */
function teddy(c, x, y, k = 1) {
  const K = (v) => v * k;
  ellipse(c, "teddy-body", PAL.caramel, x, y + K(48), K(50), K(40));
  for (const sg of [-1, 1]) { circle(c, "teddy-ear" + sg, PAL.caramel, x + sg * K(32), y - K(30), K(15)); circle(c, "teddy-earin" + sg, PAL.tan, x + sg * K(32), y - K(30), K(7.5)); }
  circle(c, "teddy-head", PAL.caramel, x, y, K(40));
  ellipse(c, "teddy-muzzle", PAL.tan, x, y + K(14), K(17), K(12));
  inkDot(c, x, y + K(9), K(4.5));
  inkLine(c, [[x - K(7), y + K(18)], [x, y + K(20)], [x + K(7), y + K(18)]], 1.8);
  inkDot(c, x - K(15), y - K(8), K(4.5));
  circle(c, "teddy-button", PAL.sky, x + K(15), y - K(8), K(6.5));
  inkDot(c, x + K(13.5), y - K(9), K(1.2)); inkDot(c, x + K(16.5), y - K(7), K(1.2));
  rrect(c, "teddy-patch", PAL.rose, x - K(36), y - K(36), K(18), K(16), K(3));
  ink(c, 1.4, () => { for (let i = 0; i < 4; i++) { const px = x - K(34) + i * K(4.6); c.moveTo(px, y - K(38)); c.lineTo(px + K(1.5), y - K(34)); } }, 0.8);
  ink(c, 1.4, () => { for (let i = 0; i < 5; i++) { const py = y + K(34) + i * K(6); c.moveTo(x - K(4), py); c.lineTo(x + K(4), py + K(2)); } }, 0.7);
}

/** A little wooden keepsake chest standing on y = base, lid opening by `lid` (0…1). */
function chest(c, cx, base, lid = 0) {
  const w = 196, h = 82, top = base - h;
  rrect(c, "chest", PAL.wood, cx - w / 2, top, w, h, 8);
  for (const sx of [-62, 62]) rrect(c, "chest-band" + sx, PAL.gold, cx + sx - 9, top, 18, h, 3);
  rrect(c, "chest-lock", PAL.gold, cx - 14, top + 4, 28, 30, 5);
  inkDot(c, cx, top + 17, 4); inkLine(c, [[cx, top + 17], [cx, top + 27]], 2.4);
  ink(c, 1.3, () => { for (const yy of [top + 46, top + 64]) { c.moveTo(cx - w / 2 + 10, yy); c.lineTo(cx - 76, yy); c.moveTo(cx - 48, yy); c.lineTo(cx - 18, yy); c.moveTo(cx + 18, yy); c.lineTo(cx + 48, yy); c.moveTo(cx + 76, yy); c.lineTo(cx + w / 2 - 10, yy); } }, 0.5);
  if (lid > 0.05) glaze(c, "chest-light", PAL.yolk, 0.55, () => { c.moveTo(cx - w / 2 + 8, top); c.lineTo(cx + w / 2 - 8, top); c.lineTo(cx + w / 2 + 30, top - 90 * lid); c.lineTo(cx - w / 2 - 30, top - 90 * lid); c.closePath(); });
  c.save(); c.translate(cx, top - lid * 30); c.rotate(-lid * 0.12);
  shape(c, "chest-lid", PAL.bark, () => { c.moveTo(-w / 2 - 4, 0); c.lineTo(w / 2 + 4, 0); c.bezierCurveTo(w / 2 + 4, -36, w / 2 - 20, -42, 0, -42); c.bezierCurveTo(-w / 2 + 20, -42, -w / 2 - 4, -36, -w / 2 - 4, 0); c.closePath(); });
  for (const sx of [-62, 62]) shape(c, "lid-band" + sx, PAL.gold, () => { c.moveTo(sx - 9, 0); c.lineTo(sx + 9, 0); c.lineTo(sx + 8, -38); c.lineTo(sx - 8, -38); c.closePath(); });
  c.restore();
}

/** A red cap on a cast head centred at (x, y), radius hR: a dome and a front brim. */
function cap(c, x, y, hR) {
  const w = hR * 1.12, by = y - hR * 0.44;
  shape(c, "cap", PAL.red, () => { c.ellipse(x, by, w, hR * 0.72, 0, Math.PI, TAU); c.closePath(); });
  ink(c, 1.4, () => { c.moveTo(x, by - hR * 0.72); c.quadraticCurveTo(x - 6, by - hR * 0.3, x - 4, by); }, 0.5);
  inkDot(c, x, by - hR * 0.72, 3.5);
  shape(c, "cap-brim", PAL.red, () => { c.moveTo(x - w * 0.86, by); c.bezierCurveTo(x - w * 0.6, by + hR * 0.2, x + w * 0.9, by + hR * 0.24, x + w * 1.08, by + hR * 0.02); c.lineTo(x + w * 0.9, by - 3); c.closePath(); });
}

/** A cobweb tucked in the corner under a sign: radial threads from (x, y) and sagging rings. */
function cobweb(c, x, y) {
  const rays = [-0.1, 0.35, 0.8, 1.25], R = 46;
  ink(c, 1.1, () => {
    for (const a of rays) { c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); }
    for (const r of [14, 26, 38]) {
      for (let i = 0; i < rays.length - 1; i++) {
        const a0 = rays[i], a1 = rays[i + 1], p0 = [x + Math.cos(a0) * r, y + Math.sin(a0) * r], p1 = [x + Math.cos(a1) * r, y + Math.sin(a1) * r];
        c.moveTo(p0[0], p0[1]); c.quadraticCurveTo((p0[0] + p1[0]) / 2 - Math.cos((a0 + a1) / 2) * r * 0.18, (p0[1] + p1[1]) / 2 - Math.sin((a0 + a1) / 2) * r * 0.18, p1[0], p1[1]);
      }
    }
  }, 0.7);
}

/** A little bus seen from the side, front to the left, top-left corner at (x, y). open: the door (0…1). */
function bus(c, x, y, open = 0, f = 0) {
  const w = 146, h = 118;
  if (!open) for (let i = 0; i < 2; i++) { const u = ((f / 4) + i / 2) % 1; puff(c, "exhaust" + i, x + w + 4 + u * 10, y + h - 4 - u * 26, [[0, 0, 5 + u * 7], [5, -4, 4 + u * 5]], PAL.cloud); }
  shape(c, "bus", PAL.butter, () => { c.moveTo(x + 18, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.lineTo(x, y + 34); c.quadraticCurveTo(x + 2, y + 2, x + 18, y); c.closePath(); });
  rrect(c, "bus-stripe", PAL.orange, x + 1, y + 74, w - 1, 12, 2);
  shape(c, "bus-windscreen", PAL.sky, () => { c.moveTo(x + 6, y + 30); c.quadraticCurveTo(x + 8, y + 10, x + 22, y + 9); c.lineTo(x + 26, y + 9); c.lineTo(x + 26, y + 56); c.lineTo(x + 5, y + 56); c.closePath(); });
  for (let i = 0; i < 2; i++) rrect(c, "bus-win" + i, PAL.sky, x + 76 + i * 34, y + 12, 28, 40, 5);
  const dw = 38 * (1 - open * 0.75);
  rrect(c, "bus-doorway", PAL.slate, x + 32, y + 12, 38, 100, 4);
  rrect(c, "bus-door", PAL.cloud, x + 32, y + 12, Math.max(9, dw), 100, 4);
  circle(c, "bus-light", PAL.white, x + 8, y + 94, 6);
  for (const wx of [x + 38, x + 114]) { circle(c, "wheel" + wx, PAL.stone, wx, y + h, 17); inkDot(c, wx, y + h, 5); }
}

export default {
  "hug-tight": {
    slug: "baenkw", en: "to hug tightly; to snuggle into", alt: "Bun squeezing Pip in a tight cheek-to-cheek hug, a heart above them",
    idle: { frames: 4, hold: [1.3, 0.22, 0.5, 0.22] },          // a gentle squeeze
    tap: { frames: 6, fps: 6 },                                  // a big squeeze: the heart pops
    draw(c, s) {
      const sq = s.anim === "idle" ? [0, 0.5, 1, 0.5][s.f] : [1, 1.8, 2.4, 2.4, 1.6, 0.6][s.f];
      const d = sq * 3.5, hR = 64, hy = 192;
      const bx = 148 + d, px = 258 - d, bt = 12 + sq * 2, pt = -12 - sq * 2;
      const P = bust(c, px, hy + 6, "Pip", { hR, shirt: PAL.sea, tilt: pt, blink: 0.08, expression: "beaming" });
      closedEyes(c, faceGeom("Pip", px, hy + 6, { hR, tilt: pt }));
      const B = bust(c, bx, hy, "Bun", { hR, shirt: PAL.lilac, tilt: bt, blink: 0.08, expression: "beaming" });
      closedEyes(c, faceGeom("Bun", bx, hy, { hR, tilt: bt }));
      mitt(c, bx - 84, hy + 92, 2.6, { colour: P.skin, part: "pip-hand", r: 17 });   // Pip's hand round Bun's back
      const [sx, sy] = B.shoulderR;
      arm(c, sx - 18, sy - 4, [[px - 10, sy + 34], [px + 62, sy + 6]], { sleeve: PAL.lilac, hand: B.skin, part: "bun-arm", width: 25 });
      const hs = 26 * (1 + sq * 0.12);
      heart(c, "heart", 214, 64 - sq * 3, hs, PAL.rose, 0);
      if (s.anim === "tap" && s.f >= 1 && s.f <= 4) {
        const u = (s.f - 1) / 3;
        heart(c, "heart-s1", 132 - u * 14, 70 - u * 34, 11, PAL.pink, -0.3);
        heart(c, "heart-s2", 282 + u * 14, 62 - u * 30, 13, PAL.pink, 0.3);
        shakeTicks(c, 206, 280, 176, 34);
      }
    },
  },

  scared: {
    slug: "bęiínk", en: "to be scared; to be frightened", alt: "Ollie trembling, wide-eyed, hands on cheeks, as a spider dangles down in front of him",
    idle: { frames: 4, fps: 9 },                                 // trembling; the spider bobs on its thread
    tap: { frames: 6, fps: 7 },                                  // the spider drops closer; Ollie jumps
    draw(c, s) {
      const tap = s.anim === "tap";
      const jx = tap ? [0, -10, -14, -12, -6, -1][s.f] : [0, -2.5, 1.5, -1.5][s.f];
      const jy = tap ? [0, -22, -28, -20, -9, -2][s.f] : 0;
      const sy = tap ? [146, 186, 204, 198, 176, 152][s.f] : [146, 149, 152, 149][s.f];
      spider(c, 318, 24, sy, s.f % 2 ? 1 : -1, 1.05);
      const x = 174 + jx, y = 192 + jy, hR = 72, tilt = -5;
      const B = bust(c, x, y, "Ollie", { hR, shirt: PAL.butter, tilt });
      const g = faceGeom("Ollie", x, y, { hR, tilt });
      wideEyes(c, g, { k: tap && s.f >= 1 && s.f <= 3 ? 1.22 : 1.06, gaze: [0.75, -0.35], pupil: 0.6 });
      brows(c, g, "worried", { lift: 0.31, angle: 0.5, len: 0.19 });
      mouthMark(c, g, "grimace", { k: 1.35 });
      const [lx, ly] = B.shoulderL, [rx, ry] = B.shoulderR;
      arm(c, lx + 6, ly, [[lx + 2, ly + 30], [x - g.hRx - 2, y + 30]], { sleeve: PAL.yolk, hand: B.skin, part: "armL", width: 26 });
      arm(c, rx - 6, ry, [[rx - 2, ry + 30], [x + g.hRx + 2, y + 22]], { sleeve: PAL.yolk, hand: B.skin, part: "armR", width: 26 });
      drop(c, "sweat1", x + g.hRx + 14, y - hR * 0.5, 8, PAL.sky, 0.5);
      drop(c, "sweat2", x - g.hRx - 14, y - hR * 0.58, 7, PAL.sky, -0.5);
      shakeTicks(c, x, y - hR * 0.95, g.hRx * 0.55, 26);
      if (tap && s.f >= 1 && s.f <= 4) burst(c, x, y - hR * 1.05, 30, 52, 5, -2.5, 1.7, 2.6);
    },
  },

  pout: {
    slug: "pox", en: "to pout", alt: "Bun pouting with puffed cheeks, a pushed-out lip and crossed arms, turned away with a huff",
    idle: { frames: 4, hold: [1.5, 0.22, 0.22, 0.4] },         // sulks, then huffs
    tap: { frames: 6, fps: 6 },                                  // a big HMPH: turns further away, a cloud of huff
    draw(c, s) {
      const tap = s.anim === "tap";
      const turn = tap ? [0, 0.08, 0.14, 0.14, 0.1, 0.04][s.f] : 0;
      const puffK = tap ? [1, 1.12, 0.94, 0.94, 1, 1][s.f] : [1, 1.08, 0.96, 1][s.f];
      const x = 206, y = 176, hR = 66, psi = -0.32 - turn, tilt = -9 - turn * 30;
      const B = bust(c, x, y, "Bun", { hR, shirt: PAL.sky, psi, tilt, expression: "resigned" });
      const g = faceGeom("Bun", x, y, { hR, psi, tilt });
      for (const ch of g.cheeks) ellipse(c, "cheek" + ch.side, PAL.pink, ch.x - 4 + ch.side * 4, ch.y + 4, hR * 0.23 * puffK * (ch.side < 0 ? 0.8 : 1), hR * 0.2 * puffK, g.tilt);
      mouthMark(c, g, "pout", { k: 1.35, wide: 1.25 });
      brows(c, g, "cross", { lift: 0.22, angle: 0.5 });
      const [lx, ly] = B.shoulderL, [rx, ry] = B.shoulderR;
      arm(c, lx + 4, ly, [[lx + 14, ly + 62], [x + 62, ly + 44]], { sleeve: PAL.sky, hand: B.skin, part: "armL", width: 26, r: 17 });
      arm(c, rx - 4, ry, [[rx - 14, ry + 66], [x - 64, ry + 48]], { sleeve: PAL.sky, hand: B.skin, part: "armR", width: 26, r: 17 });
      // the huff: a little cloud puffed out the side of the mouth
      const h = tap ? [0.3, 0.7, 1.15, 1.35, 1.3, 0.6][s.f] : [0.95, 1.05, 1.15, 0.9][s.f];
      const hx = g.mouth.x - 52 - h * 30, hy = g.mouth.y + 2 - h * 8;
      if (h > 0.4) {
        puff(c, "huff", hx, hy, [[0, 0, 14 * h], [-16 * h, -6 * h, 11 * h], [-12 * h, 9 * h, 10 * h], [-28 * h, 2 * h, 8 * h]], PAL.cloud);
        ink(c, 2, () => { for (const [dy, l] of [[-12, 16], [0, 22], [12, 16]]) { c.moveTo(hx + 18 * h + 6, hy + dy * h); c.lineTo(hx + 18 * h + 6 + l * 0.6, hy + dy * h * 1.2); } }, 0.8);
      }
    },
  },

  annoyed: {
    slug: "noö", en: "to annoy; to irritate; to bother", alt: "Mabel, flat-eyed and scowling, as a fly buzzes in loops round her head",
    idle: { frames: 6, fps: 6 },                                 // the fly loops round and round
    tap: { frames: 6, fps: 7 },                                  // she swats; the fly zips off and comes back
    draw(c, s) {
      const tap = s.anim === "tap", tilt = tap ? [0, -3, -6, -6, -3, 0][s.f] : 0;
      const x = 196, y = 192, hR = 72;
      const B = bust(c, x, y, "Mabel", { hR, shirt: PAL.butter, expression: "resigned", tilt });
      const g = faceGeom("Mabel", x, y, { hR, tilt });
      brows(c, g, "cross", { lift: 0.16, angle: 0.42, len: 0.22 });
      veinMark(c, x - g.hRx - 4, y - hR * 0.95, 1.25);
      // the buzzing loop and the fly on it
      const loop = (a) => [200 + Math.cos(a) * 156, 96 + Math.sin(a) * 52 + Math.sin(a * 2) * 12];
      const a0 = (tap ? 0 : s.t * TAU) - 0.6;
      ink(c, 2, () => {
        for (let k = 1; k <= 10; k++) { const [ax, ay] = loop(a0 - k * 0.32), [bx, by] = loop(a0 - k * 0.32 + 0.14); c.moveTo(ax, ay); c.lineTo(bx, by); }
      }, 0.55);
      if (!tap) {
        const [fx, fy] = loop(a0), dir = -Math.sin(a0) >= 0 ? 1 : -1;
        fly(c, fx, fy, s.f % 2, dir, 1.5);
        burst(c, fx, fy - 4, 26, 34, 3, -2.3, 1.1, 1.8);
      } else {
        // the paw swats up past the ear; the fly zips clear
        const [rx, ry] = B.shoulderR, up = [0, 0.5, 1, 0.8, 0.4, 0][s.f];
        arm(c, rx - 6, ry, [[rx + 22, ry - 40 * up], [x + 118, y - 24 - 86 * up]], { sleeve: PAL.butter, hand: B.skin, part: "swat", width: 25, open: true });
        if (up > 0.7) burst(c, x + 130, y - 120, 24, 42, 4, -2.6, 1.6, 2.4);
        const [fx, fy] = [loop(a0), [96, 52], [70, 50], [52, 66], [60, 92], loop(a0 + 0.2)][s.f];
        fly(c, fx, fy, s.f % 2, -1, 1.5);
        if (s.f >= 1 && s.f <= 3) ink(c, 2.2, () => { for (const dy of [-8, 6]) { c.moveTo(fx + 26, fy + dy); c.lineTo(fx + 58, fy + dy + 10); } }, 0.7);
      }
    },
  },

  bicker: {
    slug: "bekw", en: "to argue; to bicker; to squabble", alt: "Pip and Biscuit face off, scowling and shouting, jagged speech bubbles full of scribbles clashing above them",
    idle: { frames: 4, fps: 4 },                                 // back and forth: one shouts, then the other
    tap: { frames: 6, fps: 7 },                                  // both lean in; sparks fly
    draw(c, s) {
      const tap = s.anim === "tap";
      const turnA = tap ? 1 : [1, 1, 0, 0][s.f], turnB = tap ? 1 : [0, 0, 1, 1][s.f];   // who is shouting louder
      const lean = tap ? [0, 6, 10, 10, 6, 2][s.f] : 0, hR = 54, y = 238;
      const ax = 112 + lean + turnA * 4, bx = 288 - lean - turnB * 4;
      // the bubbles first (behind the heads)
      const kA = 1 + turnA * 0.1 + (tap ? 0.08 : 0), kB = 1 + turnB * 0.1 + (tap ? 0.08 : 0);
      const back = turnA ? "B" : "A";
      const bub = (who) => {
        if (who === "A") { shoutBubble(c, "bubbleA", 116, 104, 76 * kA, 50 * kA, 130, 180, PAL.white, 3); scrawl(c, 112, 104, 0.85 * kA, 11); }
        else { shoutBubble(c, "bubbleB", 284, 98, 76 * kB, 50 * kB, 270, 180, PAL.white, 8); scrawl(c, 280, 98, 0.85 * kB, 23); }
      };
      bub(back); bub(back === "A" ? "B" : "A");
      const A = bust(c, ax, y, "Pip", { hR, shirt: PAL.tomato, psi: 0.55, tilt: 4 });
      const gA = faceGeom("Pip", ax, y, { hR, psi: 0.55, tilt: 4 });
      brows(c, gA, "cross", { lift: 0.12, angle: 0.55, len: 0.2 });
      mouthMark(c, gA, "shout", { k: 1.0 + turnA * 0.35 });
      const B = bust(c, bx, y, "Biscuit", { hR, shirt: PAL.sky, psi: -0.55, tilt: -4 });
      const gB = faceGeom("Biscuit", bx, y, { hR, psi: -0.55, tilt: -4 });
      brows(c, gB, "cross", { lift: 0.12, angle: 0.55, len: 0.2 });
      mouthMark(c, gB, "shout", { k: 1.0 + turnB * 0.35 });
      // the clash between them
      const sp = tap ? s.f % 2 : s.f % 2;
      poly(c, "spark", PAL.yolk, [[200, 176 - sp * 4], [214, 198], [204, 200], [216, 224 + sp * 4], [192, 198], [202, 196]]);
      burst(c, 204, 200, 30, 44 + (tap ? 8 : 0), 6, -0.3 + sp * 0.4, TAU, 2.2);
    },
  },

  cherish: {
    slug: "rheash", en: "to cherish; to hold dear", alt: "Biscuit, eyes closed and smiling, hugging a worn, patched teddy bear to their chest",
    idle: { frames: 4, hold: [1.0, 0.6, 1.0, 0.6] },            // a slow sway; a small heart drifts up
    tap: { frames: 6, fps: 6 },                                  // a fond squeeze
    draw(c, s) {
      const tap = s.anim === "tap";
      const sway = tap ? [0, 2, 3, 3, 2, 0][s.f] : [0, 2, 0, -2][s.f], sq = tap ? [0, 1, 1.5, 1.5, 1, 0.3][s.f] : 0;
      const x = 196, y = 146, hR = 58, tilt = 8 + sway;
      const B = bust(c, x, y, "Biscuit", { hR, shirt: PAL.sage, tilt, blink: 0.08, expression: "beaming" });
      closedEyes(c, faceGeom("Biscuit", x, y, { hR, tilt }));
      teddy(c, 196 + sway, 258 - sq, 1.2 + sq * 0.03);
      const [lx, ly] = B.shoulderL, [rx, ry] = B.shoulderR;
      arm(c, lx + 8, ly, [[lx + 4, ly + 76], [184 + sway, 326 - sq * 2]], { sleeve: PAL.sage, hand: B.skin, part: "armL", width: 25 });
      arm(c, rx - 8, ry, [[rx - 2, ry + 62], [228 + sway, 306 - sq * 2]], { sleeve: PAL.sage, hand: B.skin, part: "armR", width: 25 });
      const hu = tap ? [0, 0.2, 0.45, 0.7, 0.9, 1][s.f] : s.f / 4;
      heart(c, "heart", 300 + Math.sin(hu * 5) * 8, 120 - hu * 70, 16 + sq * 4, PAL.rose, 0.2);
      heart(c, "heart-s", 92, 96 - hu * 30, 10, PAL.pink, -0.3);
    },
  },

  treasure: {
    slug: "ṙiiysheash", en: "to cherish intensely; to treasure", alt: "Mabel curled protectively round a glowing keepsake chest, eyes shut tight, hearts and sparkles all round",
    idle: { frames: 4, fps: 4 },                                 // the glow pulses, sparkles twinkle
    tap: { frames: 7, fps: 7 },                                  // the lid lifts: light and hearts spill out, then she hugs it shut
    draw(c, s) {
      const tap = s.anim === "tap";
      const lid = tap ? [0, 0.4, 0.8, 1, 0.8, 0.4, 0][s.f] : 0, pulse = tap ? 1 + lid * 0.3 : [1, 1.08, 1.14, 1.06][s.f];
      glaze(c, "glow", PAL.butter, 0.55, () => c.ellipse(200, 250, 170 * pulse, 130 * pulse, 0, 0, TAU));
      glaze(c, "glow2", PAL.yolk, 0.3, () => c.ellipse(200, 262, 110 * pulse, 80 * pulse, 0, 0, TAU));
      const x = 200, y = 150, hR = 60, tilt = 10;
      const B = bust(c, x, y, "Mabel", { hR, shirt: PAL.plum, tilt, blink: 0.08, expression: "beaming" });
      closedEyes(c, faceGeom("Mabel", x, y, { hR, tilt }), { k: 1.5, sag: 0.3 });
      chest(c, 200, 352, lid);
      const [lx, ly] = B.shoulderL, [rx, ry] = B.shoulderR;
      arm(c, lx + 6, ly, [[lx - 22, ly + 50], [96, 320]], { sleeve: PAL.plum, hand: B.skin, part: "armL", width: 26 });
      arm(c, rx - 6, ry, [[rx + 22, ry + 50], [304, 320]], { sleeve: PAL.plum, hand: B.skin, part: "armR", width: 26 });
      const tw = (i) => (tap ? 1 + lid * 0.5 : [1, 0.7, 1.15, 0.85][(s.f + i) % 4]);
      sparkle(c, "spk1", 60, 120, 20 * tw(0), PAL.butter, 0.1);
      sparkle(c, "spk2", 336, 96, 24 * tw(1), PAL.butter, -0.1);
      sparkle(c, "spk3", 352, 236, 15 * tw(2), PAL.butter);
      sparkle(c, "spk4", 46, 246, 14 * tw(3), PAL.butter);
      heart(c, "heart1", 300, 54, 18, PAL.rose, 0.25);
      heart(c, "heart2", 100, 58, 14, PAL.rose, -0.25);
      if (lid > 0.3) for (let i = 0; i < 3; i++) heart(c, "hpop" + i, 160 + i * 40, 250 - lid * 40 - (i % 2) * 18, 9 + lid * 4, PAL.pink, (i - 1) * 0.3);
    },
  },

  victory: {
    slug: "réquií", en: "victory; win; success", alt: "Pip beaming, holding a gold trophy high overhead, confetti falling",
    idle: { frames: 4, fps: 4 },                                 // confetti drifts down
    tap: { frames: 6, fps: 7 },                                  // a hop and a confetti burst
    draw(c, s) {
      const tap = s.anim === "tap";
      const hop = tap ? [0, -12, -18, -12, -4, 0][s.f] : 0;
      if (!tap) confetti(c, 30, 30, 340, 300, 18, 9, s.t);
      const x = 200, y = 248 + hop, hR = 50;
      const B = bust(c, x, y, "Pip", { hR, shirt: PAL.sky, expression: "beaming" });
      trophy(c, x, 152 + hop, 0.66);
      const [lx, ly] = B.shoulderL, [rx, ry] = B.shoulderR;
      arm(c, lx + 6, ly, [[lx - 22, ly - 60], [x - 42, 146 + hop]], { sleeve: PAL.sky, hand: B.skin, part: "armL", width: 22, r: 17 });
      arm(c, rx - 6, ry, [[rx + 22, ry - 60], [x + 42, 146 + hop]], { sleeve: PAL.sky, hand: B.skin, part: "armR", width: 22, r: 17 });
      if (tap) {
        const u = s.f / 5;
        const r = rng(4), cols = [PAL.rose, PAL.lime, PAL.butter, PAL.lilac, PAL.orange, PAL.sea];
        for (let i = 0; i < 16; i++) {
          const a = -Math.PI / 2 + (r() - 0.5) * 2.6, d = 40 + u * (110 + r() * 60), px = x + Math.cos(a) * d, py = 70 + hop + Math.sin(a) * d * 0.8 + u * u * 120;
          c.save(); c.translate(px, py); c.rotate(r() * TAU + u * 4);
          poly(c, "pop" + i, cols[i % cols.length], [[-7, -4], [7, -4], [7, 4], [-7, 4]]);
          c.restore();
        }
        if (s.f <= 2) burst(c, x, 70 + hop, 70, 96, 7, -Math.PI, Math.PI, 2.4);
      }
    },
  },

  worship: {
    slug: "ṙiushp", en: "to worship; to revere; to idolize", alt: "Bun gazing up starry-eyed, paws clasped, at a big shining star",
    idle: { frames: 4, fps: 4 },                                 // the star shines; sparkles twinkle
    tap: { frames: 6, fps: 6 },                                  // the star-eyes pop and little hearts float up
    draw(c, s) {
      const tap = s.anim === "tap";
      const ph = tap ? s.f / 6 : s.t, pop = tap ? [1, 1.3, 1.45, 1.35, 1.15, 1][s.f] : 1;
      const sx = 282, sy = 104;
      glaze(c, "starglow", PAL.butter, 0.5, () => c.arc(sx, sy, 96 + 6 * Math.sin(ph * TAU), 0, TAU));
      burst(c, sx, sy, 76, 94 + 6 * Math.sin(ph * TAU), 10, ph * 0.6, TAU, 2.4);
      star(c, "idol", sx, sy, 64, PAL.gold, 0.06);
      inkLine(c, [[sx - 26, sy - 12], [sx - 16, sy - 30]], 1.6, 0.5);
      sparkle(c, "spk1", 170, 52, 16 * (0.8 + 0.3 * Math.sin(ph * TAU)), PAL.butter);
      sparkle(c, "spk2", 362, 200, 14 * (0.8 + 0.3 * Math.cos(ph * TAU)), PAL.butter);
      const x = 142, y = 246, hR = 54, psi = 0.4, tilt = -12;
      const B = bust(c, x, y, "Bun", { hR, shirt: PAL.lilac, psi, tilt, expression: "beaming" });
      const g = faceGeom("Bun", x, y, { hR, psi, tilt });
      for (const e of g.eyes) star(c, "stareye" + e.side, e.x, e.y, g.r0 * 1.9 * pop * (0.7 + 0.3 * e.fore), PAL.gold, 0.1);
      const [lx, ly] = B.shoulderL, [rx, ry] = B.shoulderR;
      arm(c, lx + 8, ly, [[lx + 20, ly + 34], [x + 4, y + 66]], { sleeve: PAL.lilac, hand: B.skin, part: "armL", width: 23, r: 16 });
      arm(c, rx - 8, ry, [[rx - 6, ry + 30], [x + 26, y + 62]], { sleeve: PAL.lilac, hand: B.skin, part: "armR", width: 23, r: 16 });
      if (tap && s.f >= 1) for (let i = 0; i < 3; i++) { const u = (s.f - 1) / 5; heart(c, "h" + i, x + 50 + i * 26, y - 70 - u * 70 - i * 16, 9 + i * 2, PAL.rose, (i - 1) * 0.3); }
    },
  },

  reminisce: {
    slug: "ṙemmes", en: "to reminisce; to dwell in a memory with pleasure", alt: "Pip, eyes closed and smiling, chin on hand, a thought bubble holding a remembered sunny beach day with Bun",
    idle: { frames: 4, fps: 3 },                                 // the memory bubble floats; the sun turns
    tap: { frames: 6, fps: 6 },                                  // the remembered friends hop; a warm heart
    draw(c, s) {
      const tap = s.anim === "tap";
      const bob = tap ? 0 : [0, -3, -5, -3][s.f], hop = tap ? [0, -6, -10, -6, -2, 0][s.f] : 0;
      const x = 118, y = 246, hR = 52, tilt = -10;
      const B = bust(c, x, y, "Pip", { hR, shirt: PAL.peach, tilt, blink: 0.08, expression: "content" });
      const [rx, ry] = B.shoulderR;
      arm(c, rx - 8, ry, [[rx + 14, ry + 40], [x + 46, y + 34]], { sleeve: PAL.peach, hand: B.skin, part: "arm", width: 22, r: 16 });
      // the memory
      const bx = 262, by = 122 + bob;
      thoughtBubble(c, bx, by, 110, 84, x + 54, y - 64, PAL.white, 4);
      circle(c, "mem-sun", PAL.butter, bx + 58, by - 40, 14);
      burst(c, bx + 58, by - 40, 19, 26, 8, (tap ? s.f / 6 : s.t) * 0.8, TAU, 1.8);
      poly(c, "mem-sea", PAL.sea, [[bx - 84, by + 12], [bx + 84, by + 12], [bx + 86, by + 30], [bx - 86, by + 30]]);
      blob(c, "mem-sand", PAL.tan, [[bx - 80, by + 30], [bx, by + 24], [bx + 78, by + 28], [bx + 60, by + 56], [bx, by + 66], [bx - 64, by + 54]], 0.8);
      poly(c, "mem-sail", PAL.white, [[bx - 60, by + 6], [bx - 60, by - 28], [bx - 40, by + 6]]);
      poly(c, "mem-hull", PAL.wood, [[bx - 72, by + 8], [bx - 34, by + 8], [bx - 40, by + 16], [bx - 66, by + 16]]);
      head(c, bx - 6, by + 22 + hop, "Pip", { hR: 19, expression: "beaming" });
      head(c, bx + 38, by + 20 + (tap ? [0, -2, -6, -10, -6, 0][s.f] : 0), "Bun", { hR: 18, expression: "beaming" });
      glaze(c, "mem-sepia", PAL.tan, 0.22, () => c.ellipse(bx, by, 96, 70, 0, 0, TAU));
      if (tap && s.f >= 2) heart(c, "heart", x + 40, y - 80 - (s.f - 2) * 12, 10 + s.f, PAL.rose, 0.2);
    },
  },

  "face-front": {
    slug: "hoxnxnts", en: "face (the part of the body)", alt: "a big friendly face seen front on, filling the card: eyes, nose, mouth and rosy cheeks",
    idle: { frames: 2, hold: [2.6, 0.14] },                     // a blink
    tap: { frames: 6, fps: 6 },                                  // the face lights up in a grin, brows lifted
    draw(c, s) {
      const tap = s.anim === "tap", hR = 138, x = 200, y = 204;
      const ex = tap ? ["content", "content", "beaming", "beaming", "beaming", "content"][s.f] : "content";
      head(c, x, y, "Ollie", { hR, expression: ex, blink: !tap && s.f === 1 ? 0.08 : 0 });
      if (tap && s.f >= 2 && s.f <= 4) brows(c, faceGeom("Ollie", x, y, { hR }), "up", { lift: 0.14, angle: 0, len: 0.12 });
    },
  },

  boy: {
    slug: "boö", en: "boy; a male child", alt: "a small boy (Ollie) in a red cap, striped T-shirt, shorts and sneakers, waving",
    idle: { frames: 4, fps: 4 },                                 // waving
    tap: { frames: 6, fps: 7 },                                  // a happy jump
    shadow: [200, 350, 70, 10],
    draw(c, s) {
      const tap = s.anim === "tap";
      const hop = tap ? [0, 6, -22, -32, -16, 0][s.f] : 0, wv = tap ? 0 : [0, 1, 0, -1][s.f];
      const x = 200, hy = 146 + hop, hR = 60, skin = skinOf("Ollie"), Y = (v) => v + hop;
      const tuck = tap && (s.f === 2 || s.f === 3) ? 8 : 0;
      tube(c, "legL", skin, [[x - 20, Y(296)], [x - 22 - tuck, Y(334) - tuck]], 20);
      tube(c, "legR", skin, [[x + 20, Y(296)], [x + 22 + tuck, Y(334) - tuck]], 20);
      rrect(c, "plaster", PAL.tan, x + 12, Y(312), 18, 9, 3);
      for (const sg of [-1, 1]) {
        ellipse(c, "shoe" + sg, PAL.red, x + sg * (30 + tuck), Y(343) - tuck, 23, 11);
        ellipse(c, "sole" + sg, PAL.white, x + sg * (30 + tuck), Y(351) - tuck, 22, 4);
      }
      shape(c, "shorts", PAL.denim, () => { c.moveTo(x - 46, Y(266)); c.lineTo(x + 46, Y(266)); c.lineTo(x + 49, Y(306)); c.lineTo(x + 4, Y(306)); c.lineTo(x, Y(294)); c.lineTo(x - 4, Y(306)); c.lineTo(x - 49, Y(306)); c.closePath(); });
      // the waving arm (behind the shirt at the shoulder), the other arm down
      const hx = x + 96 + wv * 10, hyy = Y(136) + Math.abs(wv) * 4;
      tube(c, "armR", skin, [[x + 40, Y(214)], [x + 78, Y(196)], [hx, hyy]], 19);
      mitt(c, hx, hyy, -1.35 + wv * 0.25, { colour: skin, part: "handR", r: 16, open: true });
      if (!tap) ink(c, 2.2, () => { for (const k of [0, 1]) { c.arc(hx, hyy, 28 + k * 10, -2.3 - wv * 0.2, -1.6 - wv * 0.2); c.moveTo(hx + Math.cos(-0.9) * (28 + (k + 1) * 10), hyy + Math.sin(-0.9) * (28 + (k + 1) * 10)); } }, 0.6);
      const la = tap && s.f >= 2 && s.f <= 4;
      tube(c, "armL", skin, la ? [[x - 40, Y(214)], [x - 78, Y(190)], [x - 96, Y(140)]] : [[x - 40, Y(214)], [x - 58, Y(248)], [x - 60, Y(278)]], 19);
      mitt(c, la ? x - 96 : x - 60, la ? Y(140) : Y(280), la ? -1.9 : 1.5, { colour: skin, part: "handL", r: 15, open: la });
      shape(c, "shirt", PAL.sky, () => c.roundRect(x - 48, Y(198), 96, 76, [18, 18, 8, 8]));
      for (const yy of [222, 246]) rrect(c, "stripe" + yy, PAL.blue, x - 47, Y(yy), 94, 10, 2);
      tube(c, "sleeveR", PAL.sky, [[x + 36, Y(212)], [x + 54, Y(206)]], 26);
      tube(c, "sleeveL", PAL.sky, [[x - 36, Y(212)], [x - 54, Y(214) + (la ? -8 : 6)]], 26);
      head(c, x, hy, "Ollie", { hR, expression: "beaming" });
      cap(c, x, hy, hR);
    },
  },

  "fall-asleep": {
    slug: "beassou", en: "to fall asleep from fatigue; to sleep heavily", alt: "Biscuit slumped fast asleep over an open book on a desk, Zz rising",
    idle: { frames: 6, fps: 3 },                                 // slow breathing; Zz float up
    tap: { frames: 7, fps: 6 },                                  // a snore bubble swells and pops
    draw(c, s) {
      const tap = s.anim === "tap", br = tap ? 0 : Math.sin(s.t * TAU) * 3;
      rrect(c, "desk-front", PAL.bark, 46, 318, 308, 44, 4);
      rrect(c, "desk", PAL.wood, 28, 300, 344, 24, 6);
      blob(c, "back", PAL.lilac, [[96, 302], [104, 236], [170, 196 - br], [262, 190 - br], [330, 228], [346, 302]], 0.9);
      poly(c, "page-L", PAL.white, [[252, 300], [300, 296], [300, 268], [256, 272]]);
      poly(c, "page-R", PAL.white, [[300, 296], [350, 300], [346, 272], [300, 268]]);
      scribble(c, 308, 278, 32, 2, 8, 7, 1.4);
      tube(c, "armB", PAL.lilac, [[290, 270], [168, 288]], 30);
      mitt(c, 158, 290, Math.PI, { colour: skinOf("Biscuit"), part: "handB", r: 16 });
      tube(c, "armF", PAL.lilac, [[96, 276], [236, 294]], 30);
      mitt(c, 248, 295, 0.1, { colour: skinOf("Biscuit"), part: "handF", r: 16 });
      const hx = 168, hy = 216 - br * 0.5, hR = 58, tilt = -40;
      head(c, hx, hy, "Biscuit", { hR, tilt, expression: "resigned" });
      if (tap) {
        const g = faceGeom("Biscuit", hx, hy, { hR, tilt }), r = [6, 12, 19, 26, 31, 0, 0][s.f];
        const [nx, ny] = g.at(0, -0.175 * hR + 0.06 * hR);
        if (r) circle(c, "snore-bubble", PAL.sky, nx + r * 0.95, ny + 6 + r * 0.25, r);
        if (s.f === 5) burst(c, nx + 30, ny + 12, 14, 30, 7, 0, TAU, 2.2);
      }
      for (let i = 0; i < 3; i++) {
        const ph = ((tap ? 0 : s.t) + i / 3) % 1;
        zee(c, "z" + i, 236 + ph * 100 + Math.sin(ph * 7) * 6, 168 - ph * 124, 18 + ph * 30, PAL.sky, -0.15 + ph * 0.25);
      }
    },
  },

  "at-last": {
    slug: "thiíaii", en: "finally!; at last!", alt: "Mabel throws her arms up in relief as the bus finally pulls in at a bus stop grown over with cobwebs",
    idle: { frames: 4, fps: 4 },                                 // the bus idles, puffing; arms wave
    tap: { frames: 6, fps: 6 },                                  // the door folds open; a happy hop
    draw(c, s) {
      const tap = s.anim === "tap";
      // the bus stop, cobwebbed from the long wait
      tube(c, "pole", PAL.stone, [[56, 112], [56, 360]], 10, false);
      circle(c, "sign", PAL.blue, 56, 88, 30);
      rrect(c, "sign-bus", PAL.white, 40, 74, 32, 22, 5);
      inkDot(c, 47, 98, 3); inkDot(c, 65, 98, 3);
      cobweb(c, 61, 118);
      const bob = tap ? 0 : [0, 1.5, 0, 1.5][s.f], open = tap ? [0, 0.4, 0.8, 1, 1, 0.5][s.f] : 0;
      bus(c, 226, 186 + bob, open, tap ? s.f : s.f);
      const hop = tap ? [0, -10, -16, -10, -3, 0][s.f] : 0, wv = tap ? 0 : [0, 1, 0, -1][s.f];
      const x = 146, y = 252 + hop, hR = 48;
      const B = bust(c, x, y, "Mabel", { hR, shirt: PAL.lilac, expression: "beaming" });
      const [lx, ly] = B.shoulderL, [rx, ry] = B.shoulderR;
      arm(c, lx + 6, ly, [[lx - 16, ly - 52], [x - 76 - wv * 5, y - 98]], { sleeve: PAL.lilac, hand: B.skin, part: "armL", width: 21, r: 16, open: true });
      arm(c, rx - 6, ry, [[rx + 16, ry - 52], [x + 74 + wv * 5, y - 100]], { sleeve: PAL.lilac, hand: B.skin, part: "armR", width: 21, r: 16, open: true });
      const g = faceGeom("Mabel", x, y, { hR });
      puff(c, "sigh", g.mouth.x - 56, g.mouth.y + 8, [[0, 0, 9], [-11, -4, 7], [-9, 7, 6]], PAL.cloud);
      ink(c, 1.8, () => { c.moveTo(g.mouth.x - 22, g.mouth.y + 6); c.lineTo(g.mouth.x - 38, g.mouth.y + 8); }, 0.7);
      burst(c, x, y - hR * 1.2, 58, 74, 5, -2.6, 2.1, 2.2);
    },
  },

  flu: {
    slug: "thliu", en: "the flu", alt: "Pip wrapped in a blanket, shivering, with an ice pack on the head and flushed cheeks, beside a fever thermometer running hot",
    idle: { frames: 4, fps: 6 },                       // shivering
    tap: { frames: 7, hold: [0.25, 0.25, 0.3, 0.12, 0.35, 0.3, 0.3] },   // ah… ah… CHOO
    draw(c, s) {
      const tap = s.anim === "tap";
      const jig = tap ? 0 : [0, 3, -2, 2][s.f];
      const lean = tap ? [0, -6, -10, 14, 10, 4, 0][s.f] : 0;      // rear back, then the sneeze
      const x = 168 + jig, y = 176 + lean * 0.4, hR = 78;
      const g = bust(c, x, y, "Pip", { hR, expression: "resigned", tilt: lean * 0.5, shirt: PAL.sky });
      const f = faceGeom("Pip", x, y, { hR, tilt: lean * 0.5 });
      // the blanket round the shoulders
      shape(c, "blanket", PAL.lilac, () => {
        c.moveTo(x - 128, 370); c.bezierCurveTo(x - 132, 318, x - 108, y + hR * 0.62, x - 50, y + hR * 0.66);
        c.quadraticCurveTo(x, y + hR * 1.15, x + 52, y + hR * 0.62);
        c.bezierCurveTo(x + 108, y + hR * 0.62, x + 132, 318, x + 128, 370); c.closePath();
      });
      ink(c, 1.4, () => { for (let i = 0; i < 4; i++) { const xx = x - 84 + i * 56; c.moveTo(xx, 316 + (i % 2) * 8); c.lineTo(xx + 8, 366); } }, 0.45);
      // flushed cheeks
      for (const ch of f.cheeks) glaze(c, "flush" + ch.side, PAL.red, 0.45, () => c.ellipse(ch.x, ch.y, hR * 0.2, hR * 0.13, 0, 0, TAU));
      // ice pack on the head
      c.save(); c.translate(x - 6, y - hR * 0.92); c.rotate(-0.12 + lean * 0.008);
      rrect(c, "icepack", PAL.sea, -46, -16, 92, 32, 14);
      ink(c, 1.6, () => { c.moveTo(-30, -4); c.lineTo(-18, -4); c.moveTo(8, 4); c.lineTo(22, 4); }, 0.6);
      c.restore();
      // a fever thermometer standing beside Pip: the red line climbs on the sneeze
      const tx = 338, tb = 318, top = 92, lvl = tap ? [0.7, 0.72, 0.76, 0.9, 0.96, 0.93, 0.9][s.f] : 0.7;
      rrect(c, "thermo", PAL.cloud, tx - 17, top, 34, tb - top, 17);
      circle(c, "thermo-bulb", PAL.red, tx, tb, 27);
      tube(c, "thermo-red", PAL.red, [[tx, tb - 10], [tx, tb - 10 - (tb - top - 30) * lvl]], 12, false);
      ink(c, 1.6, () => { for (let i = 0; i < 7; i++) { const yy = top + 26 + i * 26; c.moveTo(tx + 17, yy); c.lineTo(tx + (i % 2 ? 25 : 31), yy); } }, 0.7);
      if (tap && s.f >= 3) burst(c, tx, top - 6, 14, 28, 5, -2.4, 1.7, 2.2);
      if (!tap) {
        shakeTicks(c, x, y + 4, hR * 1.62, 34);
        drop(c, "sweat", x - hR * 1.22, y - hR * 0.6, 10, PAL.sky);
      } else if (s.f >= 3) {
        // the sneeze: a spray puff and burst
        const mx = f.mouth.x, my = f.mouth.y + 6;
        const k = s.f === 3 ? 1 : s.f === 4 ? 1.25 : 0.8;
        puff(c, "sneeze", mx + 66 * k, my + 30, [[0, 0, 26 * k], [24 * k, -14 * k, 20 * k], [30 * k, 16 * k, 18 * k], [-6 * k, 22 * k, 16 * k]]);
        burst(c, mx + 8, my + 8, 22, 40, 5, -0.4, 1.3, 2.4);
        closedEyes(c, f, { k: 1.4, sag: -0.2 });
      } else {
        burst(c, x, y - hR * 1.2, 12, 24, 3, -2.2, 1.3, 2);      // ah… ah…
      }
    },
  },

  "nuh-uh": {
    slug: "ṙixmmxm", en: "nuh-uh (refusal)", alt: "Mabel shaking her head with her eyes shut and wagging one finger: nuh-uh",
    idle: { frames: 4, fps: 5 },                       // head shakes, finger wags
    tap: { frames: 6, fps: 8 },                        // a firmer, faster no
    draw(c, s) {
      const tap = s.anim === "tap", ph = [0, 1, 0, -1][s.f % 4] * (tap ? 1.4 : 1);
      const x = 196, y = 172, hR = 68;
      const g = bust(c, x, y, "Mabel", { hR, expression: "neutral", psi: ph * 0.32, tilt: ph * 4, blink: 0.1, shirt: PAL.rose });
      const f = faceGeom("Mabel", x, y, { hR, psi: ph * 0.32, tilt: ph * 4 });
      closedEyes(c, f, { k: 1.4, sag: -0.35 });
      brows(c, f, "cross", { lift: 0.3 });
      mouthMark(c, f, "frown");
      // the wagging finger
      const [sx, sy] = g.shoulderR, wx = sx + 34 + ph * 16, wy = sy - 92;
      tube(c, "armR", PAL.rose, [[sx, sy], [sx + 40, sy - 34], [wx, wy]], 24);
      const fa = -Math.PI / 2 + ph * 0.38;                 // the finger tilts side to side
      mitt(c, wx, wy - 6, fa, { colour: g.skin, part: "handR", r: 18 });
      const bx = wx - 8 + Math.cos(fa + Math.PI / 2) * 10, by = wy - 6 + Math.sin(fa + Math.PI / 2) * 10;
      tube(c, "finger", g.skin, [[bx + Math.cos(fa) * 12, by + Math.sin(fa) * 12], [bx + Math.cos(fa) * 46, by + Math.sin(fa) * 46]], 11);
      // motion arcs either side of the head and the finger
      for (const sg of [-1, 1]) ink(c, 2.4, () => { c.moveTo(x + sg * (hR * 1.45), y - 30); c.quadraticCurveTo(x + sg * (hR * 1.62), y, x + sg * (hR * 1.45), y + 30); }, 0.75);
      ink(c, 2.2, () => { c.moveTo(wx - 26, wy - 66); c.quadraticCurveTo(wx + 4, wy - 80, wx + 34, wy - 66); }, 0.7);
    },
  },
};
