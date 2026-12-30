/* word-art/words/kitchen-drink.js — picture-dictionary drawings, theme "kitchen-drink".
   Contract: ../README.md. Each key is a drawing id (English, kebab-case). */

import { PAL, INK, TAU, shape, blob, ellipse, circle, rrect, poly, tube, glaze, ink, inkLine, inkDot, hatch, burst, scribble, head, wave, rng, lerp, clamp, wobblyRing, blobPath, curvePath } from "../kit.js";
import { mug, saucer, steam } from "../motifs/tableware.js";
import { bust, arm } from "../motifs/cast.js";
import { tumbler, glassRim, iceCube, drop, orangeHalf, crescent, zee, flames } from "../motifs/kitchen-drink.js";

export default {
  coffee: {
    slug: "bǫöiió", en: "coffee", alt: "a steaming mug of coffee on a saucer",
    idle: { frames: 4, fps: 5 },
    tap: { frames: 8, fps: 8 },                       // a spoon dips in and stirs
    draw(c, s) {
      saucer(c, 190, 318, 230);
      const { top } = mug(c, 190, 316, { w: 150, h: 140, body: PAL.sky, band: PAL.blue, handle: 1, liquid: PAL.coffee });
      if (s.anim === "tap") {
        const a = (s.f / s.n) * TAU * 2, sx = 190 + Math.cos(a) * 34, sy = top + 2 + Math.sin(a) * 5;
        tube(c, "spoon", PAL.steel, [[sx, sy], [sx + 40, sy - 70], [sx + 62, sy - 118]], 9, false);
        ink(c, 1.6, () => { c.ellipse(190, top + 2, 40, 5, 0, 0.2, 2.6); }, 0.6);
      }
      steam(c, s, 190, top - 6, { n: 3, spread: 36, rise: 105 });
    },
  },

  decaf: {
    slug: "nocquiiayo", en: "decaf", alt: "a lilac mug of decaf, a crossed-out coffee bean on its side, sleepy z's in the steam",
    idle: { frames: 4, fps: 4 },
    tap: { frames: 8, fps: 7 },                       // a crescent moon rises out of the steam
    draw(c, s) {
      saucer(c, 190, 322, 230);
      const { top } = mug(c, 190, 320, { w: 150, h: 140, body: PAL.lilac, handle: 1, liquid: PAL.caramel });
      // the crossed-out bean
      const bx = 190, by = 256;
      c.save(); c.translate(bx, by); c.rotate(0.5);
      ellipse(c, "bean", PAL.coffee, 0, 0, 16, 23);
      inkLine(c, [[0, -19], [-5, -6], [5, 6], [0, 19]], 2);
      c.restore();
      ink(c, 3.4, () => { c.moveTo(bx + 34, by); c.arc(bx, by, 34, 0, TAU); c.moveTo(bx - 24, by + 24); c.lineTo(bx + 24, by - 24); });
      steam(c, s, 190, top - 6, { n: 3, spread: 36, rise: 100 });
      // z's drifting up and away
      for (let i = 0; i < 3; i++) {
        const ph = (s.t + i / 3) % 1;
        zee(c, 252 + ph * 58, 142 - ph * 92, 11 + ph * 12, 0.9 * Math.min(1, Math.sin(Math.PI * ph) * 2.2));
      }
      if (s.anim === "tap") {
        const u = Math.min(1, s.f / 4), my = lerp(top - 4, 92, u), R = lerp(10, 36, u);
        crescent(c, "moon", PAL.gold, 104, my, R, -0.35);
        if (s.f >= 4) burst(c, 104, my, R + 9, R + 19, 5, -2.6, 2.2, 2);
      }
    },
  },

  juice: {
    slug: "ryuus", sense: 1, en: "juice", alt: "a glass of orange juice with a red straw, half an orange beside it",
    idle: { frames: 4, fps: 4 },
    tap: { frames: 6, fps: 6 },                       // a long sip: the level drops, bubbles at the straw
    shadow: [205, 342, 150, 12],
    draw(c, s) {
      const tap = s.anim === "tap", fill = tap ? [0.8, 0.72, 0.62, 0.52, 0.46, 0.44][s.f] : 0.8;
      circle(c, "orange-whole", PAL.orange, 300, 282, 44);
      tube(c, "orange-leaf", PAL.leaf, [[296, 236], [316, 226]], 12);
      inkDot(c, 298, 240, 2.4, 0.7);
      const g = tumbler(c, 160, 342, {
        w: 136, h: 228, taper: 14, liquid: PAL.orange, fill,
        behind: (c) => tube(c, "straw", PAL.red, [[178, 300], [196, 92], [204, 66], [246, 50]], 11, false),
      });
      const r = rng(tap ? 40 + s.f : 9 + s.f);
      for (let i = 0; i < (tap ? 5 : 4); i++) {
        const ph = ((tap ? s.f / 6 : s.t) + i / 4 + r() * 0.1) % 1, x = 128 + ((i * 37) % 70);
        const y = lerp(325, g.surf.y + 12, ph);
        ink(c, 1.4, () => c.ellipse(x, y, 3 + i % 2, 3 + i % 2, 0, 0, TAU), 0.55);
      }
      if (tap) for (let k = 0; k < 2 + (s.f % 2); k++) ink(c, 1.4, () => c.ellipse(183 - k * 4, g.surf.y + 6 + k * 14, 4, 4, 0, 0, TAU), 0.6);
      glassRim(c, g, { surface: PAL.yolk });
      if (tap && s.f > 0 && s.f < 5) burst(c, 248, 50, 14, 26, 3, -1.2, 1.2, 2);
      orangeHalf(c, 300, 318, { r: 54, tilt: 0.62 });
    },
  },

  "out-of-juice": {
    slug: "ryuus", sense: 2, en: "out of juice (no energy)", alt: "a crumpled, nearly empty juice box slumping with droopy eyes, a low-battery sign above",
    idle: { frames: 4, fps: 3 },                      // a last drop drips; the battery blinks
    tap: { frames: 6, fps: 6 },                       // squeezed: a feeble sputter, then a deeper slump
    shadow: [205, 342, 110, 12],
    draw(c, s) {
      const tap = s.anim === "tap";
      const squeeze = tap ? [0, 0.14, 0.18, 0.1, 0, 0][s.f] : 0;
      const slump = tap ? [0, 0, 0, 0.06, 0.1, 0.04][s.f] : 0;
      glaze(c, "puddle", PAL.orange, 0.4, () => c.ellipse(286, 340, 30, 6, 0, 0, TAU));
      c.save(); c.translate(185, 340); c.rotate(-0.13 - slump); c.scale(1 - squeeze * 0.6, 1 - slump * 0.6);
      const p = (x, y) => [x * (1 - squeeze * (y < -40 && y > -150 ? 1.6 : 0)), y];
      const front = [p(-60, 0), p(-56, -50), p(-44, -96), p(-55, -146), p(-58, -192), p(58, -188), p(54, -146), p(42, -98), p(52, -52), p(58, 0)];
      poly(c, "box-side", PAL.orange, [front[9], front[8], front[7], front[6], front[5], [front[5][0] + 34, front[5][1] - 18], [front[6][0] + 32, front[6][1] - 16], [front[7][0] + 30, front[7][1] - 15], [front[8][0] + 32, front[8][1] - 16], [front[9][0] + 34, front[9][1] - 16]]);
      poly(c, "box-top", PAL.cream, [front[4], front[5], [front[5][0] + 34, front[5][1] - 18], [front[4][0] + 34, front[4][1] - 20]]);
      blob(c, "box", PAL.peach, front, 0.35);
      // crumple creases
      inkLine(c, [p(-44, -96), p(-14, -104), p(14, -94), p(42, -98)], 1.6, 0.6);
      inkLine(c, [p(-50, -130), p(-30, -122)], 1.4, 0.5);
      inkLine(c, [p(30, -60), p(48, -70)], 1.4, 0.5);
      // the orange on the label
      circle(c, "label-orange", PAL.orange, 0, -150, 20);
      tube(c, "label-leaf", PAL.leaf, [[2, -170], [16, -177]], 8);
      // droopy face
      const ex = 24 * (1 - squeeze * 0.5), ey = -66;
      for (const sg of [-1, 1]) {
        ink(c, 2.8, () => { c.moveTo(sg * ex - 13, ey - 1 - sg * 2); c.lineTo(sg * ex + 13, ey - 1 + sg * 2); });
        ink(c, 2.4, () => { c.moveTo(sg * ex - 11, ey); c.quadraticCurveTo(sg * ex, ey + 13, sg * ex + 11, ey); });
      }
      inkLine(c, [[-16, ey + 34], [-6, ey + 28], [6, ey + 33], [16, ey + 29]], 2.4);
      // bendy straw, wilting over
      tube(c, "straw", PAL.sky, [[18, -196], [22, -240], [34, -262], [58, -262], [72, -244]], 10);
      ink(c, 1.4, () => { for (let k = 0; k < 3; k++) { c.moveTo(16 + k, -236 - k * 6); c.lineTo(28 + k, -238 - k * 6); } }, 0.6);
      c.restore();
      // the last drop (idle) / a sputter (tap)
      const tip = [262, 120];
      if (!tap) {
        if (s.f === 0) drop(c, "drop", PAL.orange, tip[0], tip[1] + 8, 4);
        if (s.f === 1) drop(c, "drop", PAL.orange, tip[0], tip[1] + 12, 6);
        if (s.f === 2) drop(c, "drop", PAL.orange, tip[0] + 6, 240, 6);
        if (s.f === 3) burst(c, 286, 336, 8, 18, 4, -2.8, 2.4, 1.8);
      } else if (s.f >= 1 && s.f <= 3) {
        for (let k = 0; k < 3; k++) drop(c, "sputter" + k, PAL.orange, tip[0] + 6 + k * 12, tip[1] + 18 + k * 10 + s.f * 6, 3.5);
      }
      // low battery
      const blink = tap ? s.f % 2 === 0 : s.f % 2 === 0;
      rrect(c, "battery", PAL.white, 268, 64, 82, 42, 9);
      rrect(c, "battery-nub", PAL.white, 350, 76, 9, 18, 3);
      if (blink) rrect(c, "battery-bar", PAL.red, 275, 71, 15, 28, 4);
    },
  },

  drink: {
    slug: "ṙink", en: "a drink; a beverage", alt: "a tall fizzy drink with ice cubes, a striped straw and a lime wheel",
    idle: { frames: 4, fps: 4 },                      // bubbles rise
    tap: { frames: 6, fps: 7 },                       // an ice cube drops in: splash
    shadow: [200, 344, 92, 11],
    draw(c, s) {
      const tap = s.anim === "tap";
      const g = tumbler(c, 200, 346, {
        w: 132, h: 262, taper: 8, liquid: PAL.sea, fill: 0.86,
        behind: (c) => tube(c, "straw", PAL.pink, [[214, 320], [232, 128]], 12, false),
      });
      // bubbles
      for (let i = 0; i < 6; i++) {
        const ph = ((tap ? s.f / 6 : s.t) + i / 6) % 1, x = 160 + ((i * 29) % 78), y = lerp(330, g.surf.y + 16, ph);
        ink(c, 1.4, () => c.ellipse(x, y, 2.5 + (i % 3), 2.5 + (i % 3), 0, 0, TAU), 0.55);
      }
      // ice
      iceCube(c, "ice1", 172, g.surf.y + 22, 40, 0.3);
      iceCube(c, "ice2", 222, g.surf.y + 30, 38, -0.25);
      const fallY = tap ? [g.surf.y - 150, g.surf.y - 95, g.surf.y - 30, g.surf.y + 4, g.surf.y + 12, g.surf.y + 10][s.f] : g.surf.y + 10;
      iceCube(c, "ice3", 196, fallY, 38, tap ? 0.5 - s.f * 0.1 : 0);
      // the straw above the surface (in front of the ice)
      tube(c, "straw-top", PAL.pink, [[232, g.surf.y], [236, 60], [240, 44], [272, 30]], 12, false);
      ink(c, 2.6, () => { for (const y of [96, 76]) { c.moveTo(229, y + 2); c.lineTo(241, y - 1); } c.moveTo(244, 40); c.lineTo(250, 29); c.moveTo(258, 37); c.lineTo(262, 26); }, 0.5);
      glassRim(c, g, { surface: PAL.mint });
      if (tap && s.f >= 3 && s.f <= 4) {
        for (let k = 0; k < 4; k++) drop(c, "splash" + k, PAL.sea, 160 + k * 26, g.surf.y - 26 - (k % 2) * 16 - (s.f - 3) * 10, 4.5);
        burst(c, 196, g.surf.y - 6, 30, 46, 5, -2.8, 2.6, 2);
      }
      // lime wheel on the rim
      orangeHalf(c, 146, g.top + 6, { r: 34, tilt: 0.9, peel: PAL.green, flesh: PAL.lime, part: "lime" });
    },
  },

  dairy: {
    slug: "réii", en: "dairy", alt: "a bottle of milk, a wedge of holey cheese and a block of butter on a dish",
    tap: { frames: 6, fps: 7 },                       // each one hops in turn
    shadow: [215, 344, 160, 12],
    draw(c, s) {
      const hop = (k) => (s.anim === "tap" ? [[0, -24, -6, 0, 0, 0], [0, 0, 0, -20, -5, 0], [0, 0, -18, -4, 0, 0]][k][s.f] : 0);
      // milk bottle
      c.save(); c.translate(0, hop(0));
      shape(c, "bottle", PAL.milk, () => {
        c.moveTo(68, 330); c.lineTo(68, 196); c.bezierCurveTo(68, 160, 98, 150, 100, 118); c.lineTo(100, 100);
        c.lineTo(152, 100); c.lineTo(152, 118); c.bezierCurveTo(154, 150, 184, 160, 184, 196); c.lineTo(184, 330);
        c.quadraticCurveTo(184, 340, 172, 340); c.lineTo(80, 340); c.quadraticCurveTo(68, 340, 68, 330); c.closePath();
      });
      shape(c, "bottle-label", PAL.sky, () => { c.moveTo(68, 226); c.lineTo(184, 226); c.lineTo(184, 284); c.lineTo(68, 284); c.closePath(); });
      shape(c, "label-drop", PAL.white, () => { c.moveTo(126, 236); c.bezierCurveTo(134, 248, 140, 256, 140, 263); c.arc(126, 263, 14, 0, Math.PI); c.bezierCurveTo(112, 256, 118, 248, 126, 236); c.closePath(); });
      rrect(c, "bottle-cap", PAL.blue, 94, 82, 64, 24, 7);
      ink(c, 1.4, () => { for (let x = 104; x < 156; x += 9) { c.moveTo(x, 86); c.lineTo(x, 102); } }, 0.5);
      inkLine(c, [[80, 200], [80, 214]], 2.4, 0.4); inkLine(c, [[80, 296], [80, 322]], 2.4, 0.4);
      c.restore();
      // cheese wedge
      c.save(); c.translate(0, hop(1));
      poly(c, "cheese-top", PAL.butter, [[206, 250], [348, 304], [372, 290], [236, 234]]);
      poly(c, "cheese-rind", PAL.ochre, [[348, 304], [372, 290], [372, 326], [348, 340]]);
      poly(c, "cheese", PAL.yolk, [[206, 250], [348, 304], [348, 340], [206, 340]]);
      for (const [x, y, r] of [[240, 300, 12], [282, 322, 9], [312, 312, 7], [228, 330, 6], [262, 290, 5]]) ellipse(c, "cheese-hole", PAL.ochre, x, y, r, r * 0.85);
      ellipse(c, "cheese-hole-top", PAL.ochre, 290, 280, 10, 4);
      c.restore();
      // butter on a dish
      c.save(); c.translate(0, hop(2));
      ellipse(c, "dish", PAL.white, 186, 348, 74, 14);
      poly(c, "butter-top", PAL.cream, [[142, 320], [214, 320], [232, 306], [160, 306]]);
      poly(c, "butter-side", PAL.butter, [[214, 320], [232, 306], [232, 334], [214, 346]]);
      poly(c, "butter", PAL.butter, [[142, 320], [214, 320], [214, 346], [142, 346]]);
      inkLine(c, [[172, 312], [186, 309], [198, 313]], 1.6, 0.6);
      c.restore();
      if (s.anim === "tap") {
        const k = s.f - 1;
        if (k >= 0 && k <= 2) { const x = [126, 186, 290][[0, 2, 1][k]], y = [72, 290, 220][[0, 2, 1][k]]; burst(c, x, y, 14, 26, 3, -2.2, 1.2, 2); }
      }
    },
  },

  salt: {
    slug: "hóiiǫ", en: "salt", alt: "a glass salt shaker with a steel cap, a little heap of salt beside it",
    idle: { frames: 3, hold: [2.2, 0.16, 0.16] },     // sits, then a little wiggle
    tap: { frames: 8, fps: 7 },                       // shaken upside down: grains fall
    shadow: [205, 342, 92, 11],
    draw(c, s) {
      const tap = s.anim === "tap";
      const rot = tap ? [0, 1.3, 2.62, 2.38, 2.7, 2.42, 1.3, 0][s.f] : [0, -0.05, 0.05][s.f];
      const lift = tap ? [0, 0.6, 1, 1, 1, 1, 0.6, 0][s.f] : 0;
      const heap = tap ? [0, 0, 0, 0.3, 0.55, 0.8, 1, 1][s.f] : 1;
      // the heap (grows a little on tap)
      const hw = 40 * (0.75 + 0.25 * heap), hh = 26 * (0.6 + 0.4 * heap);
      blob(c, "heap", PAL.cloud, [[300 - hw, 342], [300 - hw * 0.5, 342 - hh * 0.55], [300 - 4, 342 - hh], [300 + hw * 0.55, 342 - hh * 0.5], [300 + hw, 342], [300, 345]], 0.8);
      const rh = rng(4);
      for (let i = 0; i < 8; i++) inkDot(c, 300 + (rh() - 0.5) * hw * 1.3, 342 - rh() * hh * 0.7, 1.3, 0.5);
      const px = 176 + 34 * lift, py = 222 - 52 * lift;
      c.save(); c.translate(px, py); c.rotate(rot);
      // glass body
      shape(c, "shaker", PAL.white, () => {
        c.moveTo(-46, -60); c.lineTo(46, -60); c.bezierCurveTo(60, -20, 64, 60, 58, 108);
        c.quadraticCurveTo(56, 120, 44, 120); c.lineTo(-44, 120); c.quadraticCurveTo(-56, 120, -58, 108); c.bezierCurveTo(-64, 60, -60, -20, -46, -60); c.closePath();
      });
      // the salt inside, settling to the low side
      const tilted = Math.abs(rot) > 1;
      shape(c, "salt-in", PAL.cloud, () => {
        if (!tilted) { c.moveTo(-58, 10); c.quadraticCurveTo(0, 2, 58, 10); c.bezierCurveTo(60, 60, 58, 100, 52, 112); c.lineTo(-52, 112); c.bezierCurveTo(-58, 100, -60, 60, -58, 10); }
        else { c.moveTo(-46, -50); c.lineTo(46, -50); c.bezierCurveTo(54, -20, 58, 20, 58, 40); c.quadraticCurveTo(0, 30, -58, 40); c.bezierCurveTo(-58, 20, -54, -20, -46, -50); }
        c.closePath();
      });
      const rs = rng(12);
      for (let i = 0; i < 16; i++) { const x = (rs() - 0.5) * 92, y = tilted ? -44 + rs() * 74 : 18 + rs() * 90; inkDot(c, x, y, 1.3, 0.45); }
      // steel cap
      rrect(c, "cap-band", PAL.steel, -50, -80, 100, 24, 6);
      shape(c, "cap", PAL.steel, () => { c.moveTo(-46, -80); c.bezierCurveTo(-46, -122, 46, -122, 46, -80); c.closePath(); });
      for (const [x, y] of [[0, -104], [-17, -97], [17, -97], [-8, -88], [8, -88], [-26, -86], [26, -86]]) inkDot(c, x, y, 2.6, 0.85);
      ink(c, 1.3, () => { c.moveTo(-44, -72); c.lineTo(44, -72); }, 0.45);
      inkLine(c, [[-44, -40], [-49, 10]], 2.4, 0.35); inkLine(c, [[-50, 30], [-51, 50]], 2.4, 0.35);
      c.restore();
      // falling grains
      if (tap && s.f >= 2 && s.f <= 6) {
        const capX = px + 100 * Math.sin(rot), capY = py - 100 * Math.cos(rot), r = rng(50 + s.f);
        for (let i = 0; i < 16; i++) { const y = capY + 16 + r() * (336 - capY - 16), x = capX + (r() - 0.5) * (14 + (y - capY) * 0.25); inkDot(c, x, y, 1.6 + r(), 0.75); }
        burst(c, capX, capY, 46, 60, 3, rot - Math.PI / 2 + 0.6 - 1.2, 1.2, 2);
      }
    },
  },

  "soy-sauce": {
    slug: "hoö-hos", en: "soy sauce", alt: "a teardrop glass bottle of soy sauce with a red spout cap, a little dish of soy beside it",
    idle: { frames: 3, hold: [1.8, 0.3, 0.3] },       // a ring spreads in the dish
    tap: { frames: 8, fps: 6 },                       // tips toward the dish: one drip
    shadow: [180, 344, 90, 11],
    draw(c, s) {
      const tap = s.anim === "tap";
      const a = tap ? [0, 0.24, 0.42, 0.48, 0.48, 0.42, 0.2, 0][s.f] : 0;
      // dish
      ellipse(c, "dish", PAL.white, 298, 330, 70, 20);
      ellipse(c, "soy-pool", PAL.coffee, 298, 328, 46, 10);
      const ring = tap ? [0, 0, 0, 0, 0, 1, 2, 0][s.f] : s.f;
      if (ring) ink(c, 1.4, () => c.ellipse(298, 328, 12 + ring * 12, 3 + ring * 2.5, 0, 0, TAU), 0.55);
      // bottle, tipping about its right foot
      const pvx = 216, pvy = 340;
      c.save(); c.translate(pvx, pvy); c.rotate(a); c.translate(-56, 0);
      shape(c, "bottle", PAL.white, () => {
        c.moveTo(-50, 0); c.bezierCurveTo(-74, -4, -76, -80, -58, -116); c.bezierCurveTo(-42, -150, -22, -168, -20, -200);
        c.lineTo(20, -200); c.bezierCurveTo(22, -168, 42, -150, 58, -116); c.bezierCurveTo(76, -80, 74, -4, 50, 0); c.closePath();
      });
      shape(c, "soy", PAL.coffee, () => {
        c.moveTo(-46, -8); c.bezierCurveTo(-66, -12, -68, -78, -52, -112); c.quadraticCurveTo(0, -120 + a * 30, 52, -112 - a * 40);
        c.bezierCurveTo(68, -78, 66, -12, 46, -8); c.closePath();
      });
      ellipse(c, "label", PAL.cream, 0, -62, 30, 22);
      scribble(c, -18, -66, 36, 2, 10, 5, 1.6);
      inkLine(c, [[-52, -100], [-58, -62]], 2.6, 0.3);
      rrect(c, "cap", PAL.red, -26, -230, 52, 34, 8);
      poly(c, "spout", PAL.red, [[-4, -228], [14, -256], [24, -250], [12, -228]]);
      ink(c, 1.4, () => { c.moveTo(-26, -212); c.lineTo(26, -212); }, 0.5);
      c.restore();
      // the drip
      const tip = (() => { const x = 19 - 56, y = -253, ca = Math.cos(a), sa = Math.sin(a); return [pvx + x * ca - y * sa, pvy + x * sa + y * ca]; })();
      if (tap && s.f === 3) drop(c, "drip", PAL.coffee, tip[0] + 2, tip[1] + 12, 5);
      if (tap && s.f === 4) drop(c, "drip", PAL.coffee, tip[0] + 2, lerp(tip[1], 320, 0.5), 6.5);
      if (tap && s.f === 5) { drop(c, "drip", PAL.coffee, 300, 304, 5); burst(c, 300, 318, 10, 22, 5, -2.9, 2.6, 1.8); }
    },
  },

  kitchen: {
    slug: "hitsn", en: "kitchen", alt: "a little kitchen: a mint stove with a steaming red pot, a wooden counter, a ladle and spatula hanging on a rail",
    idle: { frames: 4, fps: 4 },                      // steam; the lid rattles
    tap: { frames: 6, fps: 7 },                       // the lid pops; the utensils swing
    shadow: [205, 346, 170, 10],
    draw(c, s) {
      const tap = s.anim === "tap";
      // rail and hanging utensils
      const sw = tap ? [0, 0.32, -0.24, 0.16, -0.08, 0][s.f] : 0.03 * wave(s);
      ink(c, 3, () => { c.moveTo(214, 64); c.lineTo(356, 64); });
      inkDot(c, 214, 64, 4); inkDot(c, 356, 64, 4);
      const hang = (x, ph, fn) => { c.save(); c.translate(x, 64); c.rotate(sw * ph); fn(); c.restore(); ink(c, 2, () => { c.moveTo(x, 58); c.quadraticCurveTo(x + 6, 64, x, 72); }); };
      hang(246, 1, () => { tube(c, "ladle", PAL.steel, [[0, 8], [0, 104]], 8, false); shape(c, "ladle-bowl", PAL.steel, () => { c.moveTo(-22, 104); c.lineTo(22, 104); c.bezierCurveTo(22, 136, -22, 136, -22, 104); c.closePath(); }); });
      hang(292, -0.8, () => { tube(c, "spatula-handle", PAL.wood, [[0, 8], [0, 74]], 10, false); rrect(c, "spatula", PAL.steel, -16, 72, 32, 46, 6); ink(c, 1.4, () => { for (const x of [-7, 0, 7]) { c.moveTo(x, 82); c.lineTo(x, 108); } }, 0.6); });
      hang(334, 1.2, () => { tube(c, "whisk-handle", PAL.red, [[0, 8], [0, 50]], 9, false); ink(c, 1.8, () => { for (const k of [6, 12, 18]) { c.moveTo(-1, 50); c.bezierCurveTo(-k - 2, 80, -k, 112, 0, 116); c.bezierCurveTo(k, 112, k + 2, 80, 1, 50); } }); });
      // counter
      rrect(c, "cabinet", PAL.wood, 218, 214, 136, 132, 6);
      ink(c, 1.8, () => { c.moveTo(286, 222); c.lineTo(286, 338); });
      inkDot(c, 276, 268, 3.4); inkDot(c, 296, 268, 3.4);
      rrect(c, "counter", PAL.stone, 208, 198, 156, 18, 5);
      // stove
      rrect(c, "stove", PAL.mint, 50, 210, 166, 136, 8);
      rrect(c, "cooktop", PAL.white, 44, 196, 178, 18, 6);
      for (const x of [76, 110, 156, 190]) { circle(c, "knob" + x, PAL.white, x, 228, 8); ink(c, 1.8, () => { c.moveTo(x, 228); c.lineTo(x + 3, 221); }); }
      tube(c, "oven-handle", PAL.steel, [[82, 252], [184, 252]], 8, false);
      rrect(c, "oven-window", PAL.slate, 80, 266, 106, 56, 8);
      inkLine(c, [[92, 276], [108, 276]], 2, 0.5);
      // pot
      const rattle = tap ? 0 : [0, -3, 0, -2][s.f], pop = tap ? [0, -46, -64, -34, -8, 0][s.f] : rattle;
      const lidRot = tap ? [0, -0.18, -0.3, -0.14, 0.04, 0][s.f] : [0, 0.04, 0, -0.03][s.f];
      tube(c, "pot-handles", PAL.red, [[58, 150], [74, 150]], 10, false);
      tube(c, "pot-handle-r", PAL.red, [[200, 150], [216, 150]], 10, false);
      shape(c, "pot", PAL.red, () => { c.moveTo(74, 136); c.lineTo(200, 136); c.lineTo(198, 186); c.quadraticCurveTo(197, 196, 186, 196); c.lineTo(88, 196); c.quadraticCurveTo(77, 196, 76, 186); c.closePath(); });
      ink(c, 1.4, () => { c.moveTo(80, 152); c.lineTo(194, 152); }, 0.45);
      steam(c, s, 137, 120 + pop, { n: 3, spread: 30, rise: tap ? 70 : 80 });
      c.save(); c.translate(137, 132 + pop); c.rotate(lidRot);
      ellipse(c, "lid", PAL.tomato, 0, 0, 68, 13);
      ellipse(c, "lid-knob", PAL.tomato, 0, -14, 12, 7);
      c.restore();
      if (tap && s.f >= 1 && s.f <= 3) burst(c, 137, 120 + pop, 72, 88, 5, -2.8, 2.6, 2.2);
      else if (!tap && s.f % 2 === 1) { burst(c, 62, 130, 4, 14, 2, -2.8, 0.6, 1.8); burst(c, 212, 130, 4, 14, 2, -0.9, 0.6, 1.8); }
    },
  },

  cook: {
    slug: "barhep", sense: 1, en: "to cook", alt: "a frying pan of sizzling carrots and peas over gas flames",
    idle: { frames: 4, fps: 5 },                      // flames flicker, steam, sizzle
    tap: { frames: 8, fps: 8 },                       // a toss: the vegetables flip up and land
    draw(c, s) {
      const tap = s.anim === "tap";
      const lift = tap ? [0, -12, -20, -14, -6, 0, 3, 0][s.f] : 0, tilt = tap ? [0, -0.06, -0.09, -0.04, 0, 0.02, 0, 0][s.f] : 0;
      const air = tap ? [0, 30, 86, 112, 92, 44, 0, 0][s.f] : 0;
      flames(c, s, 178, 322, 92, 7, { h: 34 });
      ink(c, 2.4, () => { c.ellipse(178, 324, 104, 14, 0, 0, TAU); }, 0.8);
      c.save(); c.translate(178, 256 + lift); c.rotate(tilt);
      tube(c, "pan-handle", PAL.bark, [[112, -8], [150, -22], [184, -34]], 20);
      inkDot(c, 176, -31, 4, 0.7);
      shape(c, "pan", PAL.slate, () => { c.moveTo(-122, 0); c.ellipse(0, 28, 110, 36, 0, Math.PI, 0, true); c.lineTo(122, 0); c.ellipse(0, 0, 122, 42, 0, 0, Math.PI, true); c.closePath(); });
      ellipse(c, "pan-rim", PAL.slate, 0, 0, 122, 42);
      ellipse(c, "pan-floor", PAL.steel, 0, 3, 106, 33);
      // vegetables
      const r = rng(21), spots = [[-72, -6], [-44, 12], [-14, -14], [18, 8], [50, -10], [80, 6], [-62, 20], [-24, 2], [8, 22], [40, 18], [70, -18], [-88, 4], [-2, -22], [30, -20], [-40, -16]];
      const pieces = spots.map(([x, y], i) => ({ x, y: y + 3, k: i % 3, ph: r(), sp: 0.7 + r() * 0.5 }));
      pieces.sort((p, q) => p.y - q.y);
      pieces.forEach((p, i) => {
        const up = air * p.sp, spin = tap ? air * 0.03 * (p.ph - 0.5) * 4 : 0;
        const x = p.x * (1 + air / 400), y = p.y - up;
        if (p.k === 0) { ellipse(c, "carrot" + i, PAL.carrot, x, y, 17, 9, spin); inkDot(c, x, y, 2.2, 0.5); }
        else if (p.k === 1) ellipse(c, "pea" + i, PAL.green, x, y, 8, 7);
        else ellipse(c, "bean" + i, PAL.leaf, x, y, 18, 6.5, 0.5 + spin + p.ph);
      });
      c.restore();
      if (!tap) {
        steam(c, s, 178, 226, { n: 3, spread: 50, rise: 80 });
        const side = s.f % 2 ? 1 : -1;
        burst(c, 178 + side * 128, 240, 6, 18, 3, side > 0 ? -0.9 : Math.PI - 0.9 + 0.6, 1.0, 2);
        burst(c, 178 - side * 70, 214, 4, 13, 2, -2.2, 1.2, 1.8);
      } else if (s.f >= 6) burst(c, 178, 240, 120, 138, 6, -3.0, 3.0, 2.2);
    },
  },

  prep: {
    slug: "barhep", sense: 2, en: "to prep; to ready", alt: "a wooden cutting board with a chef's knife, a carrot being sliced and chopped spring onion",
    tap: { frames: 6, fps: 6 },                       // chop, chop, chop
    shadow: [200, 336, 170, 10],
    draw(c, s) {
      const tap = s.anim === "tap";
      const by = 214 + (tap ? [-26, 30, -26, 30, -16, 0][s.f] : 0);
      // board
      rrect(c, "board-edge", PAL.bark, 38, 208, 324, 124, 26);
      rrect(c, "board", PAL.wood, 38, 196, 324, 124, 26);
      circle(c, "board-hole", PAL.paper, 334, 226, 9);
      ink(c, 1.2, () => { c.moveTo(70, 210); c.bezierCurveTo(140, 206, 200, 214, 300, 208); c.moveTo(60, 312); c.bezierCurveTo(150, 306, 240, 314, 330, 306); }, 0.35);
      // spring onion bits
      for (const [x, y] of [[84, 292], [106, 300], [74, 306], [128, 290], [98, 280], [140, 304]]) { circle(c, "onion" + x, PAL.leaf, x, y, 8); circle(c, "onion-in" + x, PAL.lime, x, y, 3.5); }
      // carrot, leafy end left, cut face right
      tube(c, "carrot-top", PAL.green, [[74, 246], [44, 214]], 9); tube(c, "carrot-top2", PAL.green, [[74, 246], [58, 204]], 9); tube(c, "carrot-top3", PAL.green, [[74, 246], [36, 240]], 9);
      shape(c, "carrot", PAL.carrot, () => { c.moveTo(80, 230); c.bezierCurveTo(70, 232, 64, 262, 80, 268); c.lineTo(194, 264); c.lineTo(194, 236); c.closePath(); });
      ellipse(c, "carrot-face", PAL.orange, 194, 250, 7, 14);
      ink(c, 1.4, () => { c.moveTo(110, 240); c.lineTo(118, 241); c.moveTo(140, 258); c.lineTo(150, 257); c.moveTo(165, 242); c.lineTo(172, 243); }, 0.6);
      // slices
      for (const [x, y, rot] of [[222, 272, 0.2], [252, 284, -0.1], [284, 274, 0.3], [314, 288, 0], [240, 304, -0.3], [276, 304, 0.15]]) {
        ellipse(c, "slice" + x + y, PAL.carrot, x, y, 17, 14, rot); ellipse(c, "slice-core" + x + y, PAL.orange, x, y, 7, 6, rot);
      }
      if (tap && (s.f === 2 || s.f === 4)) { ellipse(c, "new-slice", PAL.carrot, 204, 262 - (s.f === 2 ? 14 : 8), 15, 13, 0.6); burst(c, 196, 250, 26, 38, 3, -0.5, 1, 2); }
      // knife
      shape(c, "blade", PAL.steel, () => { c.moveTo(262, by); c.lineTo(150, by); c.quadraticCurveTo(162, by - 32, 186, by - 42); c.lineTo(262, by - 46); c.closePath(); });
      inkLine(c, [[160, by - 8], [256, by - 8]], 1.3, 0.4);
      rrect(c, "bolster", PAL.grey, 258, by - 46, 10, 40, 3);
      rrect(c, "knife-handle", PAL.coffee, 266, by - 42, 92, 30, 12);
      inkDot(c, 290, by - 27, 3, 0.8); inkDot(c, 334, by - 27, 3, 0.8);
      if (tap && (s.f === 1 || s.f === 3)) burst(c, 196, by + 6, 16, 30, 4, 0.2, 2.6, 2.2);
    },
  },

  "spit-take": {
    slug: "spyi", en: "to spit out a drink (from surprise or laughter)", alt: "Mabel the cat, mid-sip, startled into spraying coffee everywhere, mug in hand",
    idle: { frames: 4, fps: 6 },                      // the spray keeps flying
    tap: { frames: 7, fps: 8 },                       // sip, startle, a big fresh spray
    draw(c, s) {
      const tap = s.anim === "tap";
      const phase = tap ? ["sip", "sip", "puff", "spray", "spray", "spray", "spray"][s.f] : "spray";
      const hx = 132, hy = 168, psi = 0.2;
      const b = bust(c, hx, hy, "Mabel", { hR: 62, shirt: PAL.rose, psi, expression: "neutral", tilt: phase === "spray" ? -4 : 0 });
      const mx = hx + 14, my = hy + 20;
      // startled brows and pop marks
      if (phase !== "sip") {
        inkLine(c, [[hx - 22, hy - 44], [hx - 8, hy - 50], [hx + 4, hy - 46]], 2.6);
        inkLine(c, [[hx + 30, hy - 48], [hx + 44, hy - 54], [hx + 56, hy - 48]], 2.6);
        burst(c, hx + 10, hy - 30, 84, 104, 4, -2.3, 1.4, 2.6);
      }
      // the mug, held out (or at the mouth for the sip)
      const atMouth = phase === "sip";
      const mcx = atMouth ? mx + 48 : 292, mbase = atMouth ? my + 50 : 334;
      mug(c, mcx, mbase, { w: 66, h: 60, body: PAL.sky, band: PAL.blue, handle: -1, liquid: PAL.coffee });
      arm(c, b.shoulderR[0], b.shoulderR[1], atMouth ? [[mx + 10, my + 86], [mcx - 44, mbase - 32]] : [[242, 300], [mcx - 46, mbase - 34]], { sleeve: PAL.rose, hand: b.skin, width: 26 });
      if (phase === "puff") { circle(c, "cheek", b.skin, mx + 2, my + 4, 15); ink(c, 2, () => { c.moveTo(mx + 14, my + 2); c.lineTo(mx + 20, my + 8); }); }
      if (phase === "spray") {
        const k = tap ? [0, 0, 0, 0.5, 0.85, 1, 1.05][s.f] : 1, r = rng(tap ? 70 + s.f : 61 + s.f), w = tap ? 0 : s.f;
        glaze(c, "mist", PAL.caramel, 0.3, () => { c.moveTo(mx + 6, my); c.lineTo(mx + 6 + 205 * k, my - 110 * k); c.quadraticCurveTo(mx + 236 * k, my - 10, mx + 196 * k, my + 80 * k); c.closePath(); });
        // streams of coffee bursting from the mouth, breaking into flying drops
        const L = 160 * k;
        if (k > 0) [-0.52, -0.26, 0, 0.26].forEach((a0, j) => {
          const a = a0 + 0.05 * Math.sin(w * 1.6 + j), d1 = L * (0.5 + 0.12 * ((j + w) % 3)), sag = 0.0009;
          const P = (d) => [mx + 10 + Math.cos(a) * d, my + 2 + Math.sin(a) * d + d * d * sag];
          tube(c, "stream" + j, PAL.caramel, [P(12), P(d1 * 0.5), P(d1)], 8 - j % 2 * 1.5);
          tube(c, "stream-b" + j, PAL.caramel, [P(d1 + 14), P(d1 + 30 + 6 * j)], 5);
        });
        ellipse(c, "mouth", PAL.coffee, mx, my + 4, 8, 10);
        for (let i = 0; i < 16; i++) {
          const ph = tap ? 0.3 + r() * 0.7 * k : (r() + s.t) % 1, a = -0.66 + r() * 1.05, d = L * 0.75 + 20 + ph * 80;
          const x = mx + 10 + Math.cos(a) * d, y = my + Math.sin(a) * d + d * d * 0.0009;
          if (x > 368 || y < 34 || y > 300 || k === 0) continue;
          const rr = 3 + r() * 3;
          c.save(); c.translate(x, y); c.rotate(a + Math.PI * 1.5);
          drop(c, "spray" + i, i % 3 ? PAL.caramel : PAL.coffee, 0, 0, rr);
          c.restore();
        }
      }
    },
  },
};
