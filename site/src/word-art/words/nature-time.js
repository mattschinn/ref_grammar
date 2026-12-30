/* word-art/words/nature-time.js — picture-dictionary drawings, theme "nature-time".
   Contract: ../README.md. Each key is a drawing id (English, kebab-case). */

import { PAL, INK, TAU, shape, blob, ellipse, circle, rrect, poly, tube, glaze, ink, inkLine, inkDot, hatch, burst, scribble, head, wave, rng, lerp, clamp, wobblyRing, blobPath, curvePath } from "../kit.js";
import { bust, arm } from "../motifs/cast.js";
import { sun, crescent, fullMoon, cloud, drop, rain, puddle, splash, hill, sparkle, clockFace, calendarPage, tally, flake } from "../motifs/nature-time.js";

/* ---- helpers local to this file ---- */
/** Little pencil "sound" ticks fanning out from (x, y), aimed at angle a. */
function soundTicks(c, x, y, a = -Math.PI / 2, r0 = 12, r1 = 22, n = 3, spread = 1.4) { burst(c, x, y, r0, r1, n, a - spread / 2, spread, 2); }

export default {
  /* ---------------------------------------------------------------- rain */
  rain: {
    slug: "ṙeį", en: "rain", alt: "a grey cloud raining into a puddle",
    idle: { frames: 4, fps: 4 },
    tap: { frames: 8, fps: 8 },                       // a downpour: the cloud squeezes, rain thickens
    draw(c, s) {
      const tap = s.anim === "tap", squeeze = tap ? Math.sin(Math.PI * s.t) : 0;
      const pr = [];
      const hits = rain(c, s.t * (tap ? 2 : 1), 92, 318, 196, 330, { n: tap ? 14 : 8, r: 7.5, slant: 0.1, seed: tap ? 21 : 11 });
      for (const [x, ph] of hits) if (x > 80 && x < 320) pr.push([x, (ph + 0.5) % 1]);
      puddle(c, 200, 342, 150, 22, pr.slice(0, tap ? 6 : 3));
      cloud(c, 200, 120 + squeeze * 6, 270 + squeeze * 14, { colour: PAL.cloud, seed: 4 });
    },
  },

  /* ----------------------------------------------------- drip-drip-drip */
  "drip-drip": {
    slug: "riprprp", en: "drip-drip-drip (the sound of dripping)", alt: "a tap dripping into a tin bucket, with little ripples",
    idle: { frames: 6, hold: [0.9, 0.35, 0.12, 0.12, 0.2, 0.35] },
    tap: { frames: 9, fps: 9 },                       // drip-drip-drip: three drops in a row
    draw(c, s) {
      const sx = 248, sy = 150, water = 262;
      // pipe from the left wall, valve, curved spout
      rrect(c, "wall-plate", PAL.stone, 30, 74, 26, 72, 6);
      tube(c, "pipe", PAL.steel, [[50, 110], [170, 110], [222, 112], [sx, 136]], 30);
      ellipse(c, "spout-lip", PAL.slate, sx, sy - 4, 17, 7);
      tube(c, "valve-stem", PAL.steel, [[150, 104], [150, 70]], 12);
      tube(c, "valve", PAL.red, [[112, 62], [188, 62]], 15);
      inkLine(c, [[70, 100], [160, 100]], 1.4, 0.45);
      // tin bucket
      shape(c, "bucket", PAL.steel, () => { c.moveTo(160, water); c.lineTo(336, water); c.lineTo(320, 350); c.lineTo(176, 350); c.closePath(); });
      inkLine(c, [[166, 292], [330, 292]], 1.4, 0.5); inkLine(c, [[172, 325], [324, 325]], 1.4, 0.5);
      ellipse(c, "bucket-rim", PAL.slate, sx, water, 88, 15);
      ellipse(c, "bucket-water", PAL.sea, sx, water + 2, 80, 10);
      ink(c, 2, () => { c.moveTo(160, water); c.bezierCurveTo(150, 196, 346, 196, 336, water); }, 0.9);
      // drops: each is [phase] 0 = forming at spout … 1 = hitting the water
      const at = (ph) => sy + 6 + ph * (water - sy - 6);
      const one = (part, ph) => {
        if (ph < 0) return;
        if (ph < 0.2) drop(c, part, sx, sy + 8 + ph * 40, 5 + ph * 25);
        else if (ph <= 1) drop(c, part, sx, at(ph), 9);
      };
      const ring = (ph, k) => { const rr = 8 + ph * 46; ink(c, 1.7, () => c.ellipse(sx, water + 2, rr, rr * 0.2, 0, 0, TAU), 0.8 * (1 - ph * 0.6) * k); };
      if (s.anim === "idle") {
        const ph = [0.05, 0.18, 0.45, 0.85, 2, 3][s.f];
        one("drop", ph);
        if (s.f === 4) { splash(c, "splash", sx, water, 0.9, PAL.sea); soundTicks(c, sx, water - 14, -Math.PI / 2, 22, 38, 5, 2.2); ring(0.1, 1); }
        if (s.f === 5) { ring(0.45, 1); ring(0.05, 0.6); soundTicks(c, sx, water - 14, -Math.PI / 2, 30, 44, 3, 2.2); }
      } else {
        const phs = [0, 1, 2].map((i) => s.f / 3 - i);   // three drops, one per 3 frames
        phs.forEach((p, i) => { if (p >= 0 && p < 1) one("drop" + i, 0.2 + p * 0.8); });
        phs.forEach((p) => { if (p >= 1 && p < 2) { ring((p - 1) * 0.9, 1); if (p < 1.4) { splash(c, "splash", sx, water, 0.9, PAL.sea); soundTicks(c, sx, water - 14, -Math.PI / 2, 22, 40, 5, 2.2); } } });
      }
    },
  },

  /* ------------------------------------------------- pitter-patter */
  "pitter-patter": {
    slug: "bet-bat", en: "pitter-patter", alt: "a bunny under an umbrella, light rain pattering on it",
    idle: { frames: 4, fps: 5 },
    tap: { frames: 6, fps: 8 },                       // the patter quickens; the bunny beams
    draw(c, s) {
      const tap = s.anim === "tap";
      const domeY = (x) => 112 + Math.pow((x - 200) / 140, 2) * 92;   // canopy top edge, rim at y 204
      // falling drops beside and above
      rain(c, s.t * (tap ? 2 : 1), 40, 360, 24, 120, { n: 6, r: 5, slant: 0.05, seed: 7 });
      // canopy
      shape(c, "umbrella", PAL.red, () => {
        c.moveTo(58, 206); c.bezierCurveTo(70, 96, 330, 96, 342, 206);
        for (let i = 0; i < 4; i++) { const x0 = 342 - i * 71, x1 = x0 - 71; c.quadraticCurveTo((x0 + x1) / 2, 186, x1, 206); }
        c.closePath();
      });
      ink(c, 1.6, () => { for (const x of [129, 200, 271]) { c.moveTo(200, 106); c.quadraticCurveTo(x + (x - 200) * 0.1, 140, x, 206); } }, 0.6);
      tube(c, "ferrule", PAL.bark, [[200, 108], [200, 88]], 8);
      tube(c, "shaft", PAL.bark, [[200, 206], [200, 300]], 7);
      // bunny
      const b = bust(c, 200, 262, "Bun", { hR: 42, expression: tap ? "beaming" : "content", shirt: PAL.sky, tilt: tap ? 6 : 0 });
      tube(c, "shaft-low", PAL.bark, [[200, 300], [200, 336], [210, 350], [222, 344]], 7);
      arm(c, b.shoulderR[0] - 8, b.shoulderR[1], [[222, 340], [206, 330]], { sleeve: PAL.sky, hand: b.skin, width: 20, r: 13, part: "arm" });
      // splashes on the canopy: different spots each frame (the patter)
      const r = rng(30 + s.f * 7 + (tap ? 100 : 0)), n = tap ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const x = 80 + r() * 240, y = domeY(x) - 4;
        splash(c, "splash" + i, x, y, 1.15 + r() * 0.3, PAL.sky);
        soundTicks(c, x, y - 14, -Math.PI / 2 + (x - 200) / 260, 14, 28, 3, 1.4);
      }
    },
  },

  /* ---------------------------------------------------------------- bird */
  bird: {
    slug: "twíitó", en: "a bird", alt: "a round little songbird on a leafy branch",
    idle: { frames: 4, hold: [1.6, 0.7, 0.18, 0.22] },   // sits, tilts its head, hops
    tap: { frames: 8, fps: 10 },                          // flaps up off the branch and lands
    draw(c, s) {
      const tap = s.anim === "tap";
      const lift = tap ? Math.sin(Math.PI * s.t) * 70 : s.f === 2 ? 16 : 0;
      const tilt = !tap && s.f === 1 ? 0.22 : 0;
      const wingUp = tap && s.f % 2 === 1;
      // branch
      tube(c, "branch", PAL.bark, [[26, 316], [140, 304], [260, 300], [372, 286]], 22);
      tube(c, "twig", PAL.bark, [[300, 296], [336, 262], [352, 238]], 10);
      for (const [x, y, a] of [[60, 300, -0.9], [346, 232, -0.4], [330, 262, 0.5], [110, 322, 2.2]]) blob(c, "leaf" + x, PAL.leaf, [[x, y], [x + Math.cos(a) * 26 - Math.sin(a) * 9, y + Math.sin(a) * 26 + Math.cos(a) * 9], [x + Math.cos(a) * 46, y + Math.sin(a) * 46], [x + Math.cos(a) * 26 + Math.sin(a) * 9, y + Math.sin(a) * 26 - Math.cos(a) * 9]]);
      // legs
      if (lift < 4) ink(c, 2.6, () => { c.moveTo(178, 262); c.lineTo(172, 300); c.moveTo(208, 262); c.lineTo(212, 300); c.moveTo(162, 302); c.lineTo(184, 302); c.moveTo(202, 302); c.lineTo(224, 302); });
      else ink(c, 2.6, () => { c.moveTo(180, 266 - lift); c.lineTo(174, 290 - lift); c.moveTo(206, 266 - lift); c.lineTo(210, 290 - lift); });
      c.save(); c.translate(0, -lift);
      // tail
      blob(c, "tail", PAL.blue, [[120, 214], [64, 196], [58, 212], [74, 226], [118, 240]]);
      // back wing (raised when flapping)
      if (wingUp) blob(c, "wing", PAL.blue, [[176, 176], [130, 92], [112, 104], [128, 160], [160, 196]]);
      // body + head (one outline)
      shape(c, "body", PAL.sky, () => { c.ellipse(190, 214, 84, 64, 0, 0, TAU); });
      ellipse(c, "belly", PAL.peach, 218, 238, 50, 36, -0.3);
      c.save(); c.translate(236, 158); c.rotate(tilt);
      shape(c, "body", PAL.sky, () => { c.ellipse(0, 0, 50, 46, 0, 0, TAU); });
      poly(c, "beak", PAL.yolk, [[44, -10], [76, 2], [44, 12]]);
      ink(c, 1.4, () => { c.moveTo(46, 1); c.lineTo(68, 2); }, 0.6);
      inkDot(c, 22, -8, 7);
      glaze(c, "eye-shine", PAL.white, 0.8, () => c.ellipse(24.5, -10.5, 2.2, 2.2, 0, 0, TAU));
      glaze(c, "cheek", PAL.blush, 0.55, () => c.ellipse(18, 14, 11, 7, 0, 0, TAU));
      inkLine(c, [[-18, -44], [-8, -58], [2, -46]], 2, 0.8);   // a little crest tuft
      c.restore();
      // front wing
      if (!wingUp) blob(c, "wing", PAL.blue, [[130, 196], [172, 178], [210, 196], [196, 232], [150, 238]]);
      else blob(c, "wing", PAL.blue, [[160, 190], [204, 104], [228, 112], [214, 170], [190, 204]]);
      ink(c, 1.4, () => { c.moveTo(150, 214); c.quadraticCurveTo(170, 206, 190, 214); c.moveTo(156, 226); c.quadraticCurveTo(174, 220, 192, 226); }, 0.5);
      c.restore();
      if (tap && lift > 20) { burst(c, 190, 300 - lift * 0.4, 10, 24, 3, Math.PI * 0.35, Math.PI * 0.3, 2); }
      if (!tap && s.f === 2) burst(c, 195, 304, 8, 18, 3, Math.PI * 0.3, Math.PI * 0.4, 2);
    },
  },

  /* ---------------------------------------------------------------- wolf */
  wolf: {
    slug: "ṙlth", en: "wolf", alt: "a grey wolf sitting under a full moon, howling",
    idle: { frames: 4, hold: [1.4, 0.3, 0.3, 0.3] },   // sits; tail swishes
    tap: { frames: 8, fps: 6 },                         // lifts its nose and howls
    draw(c, s) {
      const tap = s.anim === "tap";
      const lift = tap ? [0.3, 0.7, 1, 1, 1, 1, 0.7, 0.3][s.f] : 0;
      const howl = tap && s.f >= 2 && s.f <= 6;
      fullMoon(c, 74, 72, 42);
      glaze(c, "ground", PAL.sage, 0.45, () => c.ellipse(236, 352, 140, 16, 0, 0, TAU));
      c.save(); c.translate(250, 350); c.scale(1.14, 1.14); c.translate(-250, -350);
      // tail sweeping out behind (right), swishing
      const sw = tap ? 0 : [0, 1, -1, 0][s.f] * 8;
      blob(c, "tail", PAL.stone, [[300, 334], [338, 318 + sw], [362, 286 + sw], [354, 278 + sw], [328, 300 + sw * 0.6], [292, 312]]);
      // haunch + body
      shape(c, "wolf", PAL.grey, () => {
        c.moveTo(196, 346); c.bezierCurveTo(186, 300, 190, 240, 214, 210);
        c.bezierCurveTo(240, 196, 268, 206, 286, 236);
        c.bezierCurveTo(330, 256, 336, 330, 316, 346); c.closePath();
      });
      // chest ruff
      blob(c, "ruff", PAL.milk, [[208, 228], [236, 226], [242, 270], [226, 306], [206, 296], [200, 260]]);
      ink(c, 1.4, () => { c.moveTo(286, 260); c.quadraticCurveTo(300, 300, 290, 340); }, 0.5);
      // front legs
      tube(c, "leg-back", PAL.grey, [[244, 270], [246, 340]], 24);
      tube(c, "leg-front", PAL.grey, [[214, 270], [212, 342]], 24);
      ellipse(c, "paw-b", PAL.grey, 252, 344, 18, 9); ellipse(c, "paw-f", PAL.grey, 210, 346, 18, 9);
      // head, pivoting at the neck
      c.save(); c.translate(232, 214); c.rotate(0.02 + lift * 0.6);
      blob(c, "ear-back", PAL.stone, [[24, -66], [40, -104], [52, -58]]);
      shape(c, "wolf-head", PAL.grey, () => {
        c.moveTo(-4, 12); c.bezierCurveTo(-30, 8, -36, -40, -6, -62);
        c.bezierCurveTo(-30, -66, -66, -70, -94, -64);            // top of snout
        c.bezierCurveTo(-104, -60, -102, -46, -92, -44);          // nose tip
        c.bezierCurveTo(-66, -38, -40, -28, -24, -14);            // jaw
        c.bezierCurveTo(-10, 0, 20, 4, 36, -10);
        c.bezierCurveTo(54, -30, 46, -60, 20, -70);
        c.bezierCurveTo(10, -72, 0, -68, -6, -62);
        c.closePath();
      });
      blob(c, "ear", PAL.grey, [[2, -64], [10, -108], [30, -66]]);
      glaze(c, "ear-in", PAL.pink, 0.6, () => { c.moveTo(9, -68); c.lineTo(12, -96); c.lineTo(23, -68); c.closePath(); });
      blob(c, "muzzle", PAL.milk, [[-86, -45], [-60, -39], [-36, -26], [-46, -22], [-66, -30]]);
      inkDot(c, -96, -55, 6);
      if (lift > 0.5) { ink(c, 2.2, () => { c.ellipse(-70, -38, 8, 5, -0.3, 0, TAU); }); }        // open mouth
      else inkLine(c, [[-84, -44], [-62, -36], [-50, -32]], 1.8, 0.8);
      inkLine(c, [[-14, -52], [-4, -46], [6, -52]], 2.2);                                  // closed happy eye
      c.restore();
      if (howl) {
        const k = (s.f - 2) / 4;
        ink(c, 2.4, () => {
          for (let i = 0; i < 3; i++) { const rr = 18 + i * 22 + k * 22, cx = 186, cy = 124; c.moveTo(cx + Math.cos(-2.9) * rr, cy + Math.sin(-2.9) * rr); c.arc(cx, cy, rr, -2.9, -1.9); }
        }, 0.85);
      }
      c.restore();
    },
  },
  /* --------------------------------------------------------------- Venus */
  venus: {
    slug: "reąs", en: "Venus (the evening star)", alt: "the bright evening star low over dusky hills, beside a thin crescent moon",
    idle: { frames: 4, fps: 3 },                      // twinkles
    tap: { frames: 6, fps: 7 },                       // flares bright, then settles
    draw(c, s) {
      const tap = s.anim === "tap";
      glaze(c, "dusk-high", PAL.lilac, 0.3, () => c.ellipse(200, 230, 176, 150, 0, 0, TAU));
      glaze(c, "dusk-low", PAL.peach, 0.45, () => c.ellipse(200, 300, 172, 62, 0, 0, TAU));
      for (const [x, y, k] of [[300, 90, 0], [70, 250, 1], [340, 180, 2], [220, 70, 3]]) sparkle(c, "star" + k, x, y, 7, (s.f + k) % 2 ? 0.7 : 1, PAL.butter);
      crescent(c, 128, 138, 50, { thin: 0.38, rot: -0.5, colour: PAL.butter });
      const k = tap ? [1.2, 1.6, 1.9, 1.6, 1.3, 1][s.f] : [1, 0.78, 1.12, 0.86][s.f];
      glaze(c, "venus-glow", PAL.butter, 0.5, () => c.ellipse(262, 212, 34 * k, 34 * k, 0, 0, TAU));
      sparkle(c, "venus", 262, 212, 38, k, PAL.gold);
      if (tap && s.f >= 1 && s.f <= 4) burst(c, 262, 212, 50 * k * 0.8, 50 * k * 0.8 + 16, 8, Math.PI / 8, TAU, 2);
      hill(c, "hill-back", PAL.plum, [[24, 300], [120, 282], [240, 306], [376, 284]]);
      hill(c, "hill-front", PAL.night, [[24, 336], [170, 318], [376, 338]]);
    },
  },

  /* ------------------------------------------------------------ morning */
  morning: {
    slug: "éiem", en: "A.M.; the morning", alt: "a sleepy sun rising over green hills",
    idle: { frames: 4, fps: 3 },                      // rays shimmer, a bird flaps past
    tap: { frames: 7, fps: 6 },                       // the sun climbs and wakes up
    draw(c, s) {
      const tap = s.anim === "tap";
      const rise = tap ? [0, 14, 30, 40, 40, 26, 10][s.f] : 0;
      glaze(c, "glow", PAL.butter, 0.45, () => c.ellipse(200, 250 - rise, 150, 110, 0, 0, TAU));
      sun(c, 200, 258 - rise, 66, { rays: 12, len: 34, spin: s.f % 2 ? 0.13 : 0, face: tap && s.f >= 2 && s.f <= 5 ? "awake" : true });
      hill(c, "hill-back", PAL.sage, [[24, 282], [110, 262], [230, 294], [376, 266]]);
      hill(c, "hill-front", PAL.leaf, [[24, 326], [150, 306], [290, 328], [376, 316]]);
      // a little bird crossing
      const bx = 80 + s.t * 30, by = 92 - (s.f % 2) * 6;
      ink(c, 2.4, () => { const w = s.f % 2 ? 6 : -4; c.moveTo(bx - 14, by + w); c.quadraticCurveTo(bx - 6, by - 6, bx, by + 2); c.quadraticCurveTo(bx + 6, by - 6, bx + 14, by + w); });
      for (const [x, y] of [[80, 352], [314, 346]]) { tube(c, "stem" + x, PAL.green, [[x, 360], [x, y - 22]], 4); circle(c, "bud" + x, PAL.yolk, x, y - 26, 7); }
      if (tap && s.f >= 2 && s.f <= 5) burst(c, 200, 258 - rise, 120, 138, 7, -Math.PI * 0.95, Math.PI * 0.9, 2.2);
    },
  },

  /* ------------------------------------------------------------ evening */
  evening: {
    slug: "piiem", en: "P.M.; afternoon into evening", alt: "an orange sun setting behind purple hills, a cottage window glowing with lamplight",
    idle: { frames: 4, hold: [1.2, 0.4, 1.2, 0.4] },   // stars twinkle, the lamp glows
    tap: { frames: 6, fps: 6 },                       // the lamp clicks on and the first stars come out
    draw(c, s) {
      const tap = s.anim === "tap", lit = !tap || s.f >= 2;
      glaze(c, "dusk", PAL.rose, 0.35, () => c.ellipse(240, 300, 160, 70, 0, 0, TAU));
      glaze(c, "dusk-high", PAL.lilac, 0.28, () => c.ellipse(220, 190, 170, 140, 0, 0, TAU));
      const stars = [[230, 84], [330, 120], [176, 150], [96, 72]];
      stars.forEach(([x, y], i) => { if (!tap || s.f >= 3 + (i % 3)) sparkle(c, "star" + i, x, y, 9, (s.f + i) % 2 ? 0.7 : 1, PAL.butter); });
      sun(c, 288, 296, 56, { rays: 0, disc: PAL.carrot });
      hill(c, "hill", PAL.plum, [[24, 306], [150, 290], [300, 312], [376, 300]]);
      // cottage
      shape(c, "house", PAL.tan, () => c.rect(64, 222, 124, 108));
      poly(c, "roof", PAL.rose, [[48, 228], [126, 160], [204, 228]]);
      rrect(c, "chimney", PAL.rose, 152, 166, 20, 34, 3);
      rrect(c, "door", PAL.bark, 82, 268, 32, 62, 4);
      if (lit) glaze(c, "lamp-glow", PAL.yolk, s.anim === "idle" && s.f % 2 ? 0.55 : 0.4, () => c.ellipse(150, 270, 46, 40, 0, 0, TAU));
      rrect(c, "window", lit ? PAL.yolk : PAL.night, 130, 250, 40, 40, 4);
      ink(c, 2, () => { c.moveTo(150, 250); c.lineTo(150, 290); c.moveTo(130, 270); c.lineTo(170, 270); });
      if (tap && s.f === 2) burst(c, 150, 270, 32, 46, 8, 0, TAU, 2);
      glaze(c, "ground", PAL.night, 0.35, () => c.ellipse(200, 334, 170, 12, 0, 0, TAU));
    },
  },

  /* -------------------------------------------------------------- today */
  today: {
    slug: "rhe", en: "today", alt: "a calendar page with the past days crossed off and today circled, a little sun in it",
    idle: { frames: 2, fps: 2 },                      // the little sun shines
    tap: { frames: 7, fps: 8 },                       // a red ring is drawn around today
    draw(c, s) {
      const tap = s.anim === "tap";
      const { cells, cw, ch } = calendarPage(c, 58, 72, 284, 282, { cols: 5, rows: 4, header: PAL.sky });
      scribble(c, 110, 108, 180, 1, 14, 4, 2.4);
      const T = 8;
      for (let i = 0; i < T; i++) { const [x, y] = cells[i]; ink(c, 2.2, () => { c.moveTo(x - 14, y - 12); c.lineTo(x + 14, y + 12); c.moveTo(x + 14, y - 12); c.lineTo(x - 14, y + 12); }, 0.7); }
      for (let i = T + 1; i < cells.length; i++) { const [x, y] = cells[i]; inkDot(c, x, y, 2, 0.35); }
      const [tx, ty] = cells[T];
      sun(c, tx, ty, 13, { rays: 8, len: 7, spin: s.f % 2 ? 0.2 : 0 });
      const k = tap ? Math.min(1, s.f / 4) : 1;
      if (k > 0) {
        const pts = [], n = Math.max(2, Math.round(20 * k));
        for (let i = 0; i <= n; i++) { const a = -2.2 + (i / 20) * TAU * 1.08; pts.push([tx + Math.cos(a) * cw * 0.6, ty + Math.sin(a) * ch * 0.56]); }
        tube(c, "ring", PAL.red, pts, 7);
      }
      if (tap && s.f >= 4 && s.f <= 5) burst(c, tx, ty, cw * 0.72, cw * 0.95, 6, -Math.PI * 0.9, Math.PI * 0.8, 2);
    },
  },

  /* --------------------------------------------------------------- soon */
  soon: {
    slug: "nobéx", en: "soon; in a short while", alt: "an hourglass with only a few grains of sand left at the top",
    idle: { frames: 3, fps: 4 },                      // the last grains trickle
    tap: { frames: 6, fps: 6 },                       // it gives a little eager shake
    draw(c, s) {
      const tap = s.anim === "tap", jig = tap ? [0, -0.06, 0.06, -0.05, 0.04, 0][s.f] : 0;
      c.save(); c.translate(200, 200); c.rotate(jig); c.translate(-200, -200);
      const top = 92, mid = 206, bot = 320, cx = 200;
      rrect(c, "cap-top", PAL.wood, 104, top - 22, 192, 24, 8);
      rrect(c, "cap-bot", PAL.wood, 104, bot - 2, 192, 24, 8);
      // glass
      shape(c, "glass", PAL.white, () => {
        c.moveTo(cx - 70, top + 2); c.bezierCurveTo(cx - 74, top + 70, cx - 10, mid - 26, cx - 8, mid);
        c.bezierCurveTo(cx - 10, mid + 26, cx - 74, bot - 70, cx - 70, bot - 2); c.lineTo(cx + 70, bot - 2);
        c.bezierCurveTo(cx + 74, bot - 70, cx + 10, mid + 26, cx + 8, mid); c.bezierCurveTo(cx + 10, mid - 26, cx + 74, top + 70, cx + 70, top + 2); c.closePath();
      });
      // sand: a little left on top, a big heap below
      shape(c, "sand-top", PAL.ochre, () => { c.moveTo(cx - 26, mid - 34); c.quadraticCurveTo(cx, mid - 40, cx + 26, mid - 34); c.lineTo(cx + 5, mid - 4); c.lineTo(cx - 5, mid - 4); c.closePath(); });
      shape(c, "sand-bot", PAL.ochre, () => { c.moveTo(cx - 66, bot - 4); c.bezierCurveTo(cx - 60, bot - 50, cx - 10, bot - 74, cx, bot - 76); c.bezierCurveTo(cx + 10, bot - 74, cx + 60, bot - 50, cx + 66, bot - 4); c.closePath(); });
      const r = rng(3 + s.f);
      for (let i = 0; i < 4; i++) inkDot(c, cx + (r() - 0.5) * 3, mid + 8 + ((i * 18 + s.f * 6) % 56), 2.2);
      glaze(c, "glass-shine", PAL.white, 0.6, () => c.ellipse(cx - 48, top + 48, 6, 24, 0.25, 0, TAU));
      // posts
      tube(c, "post-l", PAL.bark, [[118, top + 2], [118, bot - 2]], 10);
      tube(c, "post-r", PAL.bark, [[282, top + 2], [282, bot - 2]], 10);
      c.restore();
      if (tap && s.f >= 1 && s.f <= 4) { burst(c, 200, 200, 120, 138, 3, -0.35, 0.7, 2.2); burst(c, 200, 200, 120, 138, 3, Math.PI - 0.35, 0.7, 2.2); }
    },
  },
  /* -------------------------------------------------------------- later */
  later: {
    slug: "béntsiíy", en: "later; at a subsequent time", alt: "a clock with a curved arrow sweeping forward, and a note-to-self stuck beside it",
    idle: { frames: 4, hold: [1.2, 0.5, 1.2, 0.5] },  // the arrow nudges forward; the note flutters
    tap: { frames: 7, fps: 7 },                       // the hands whizz forward an hour
    draw(c, s) {
      const tap = s.anim === "tap", cx = 168, cy = 196, R = 112;
      const m = tap ? [0, 10, 22, 34, 46, 56, 60][s.f] : 0, h = 3 + m / 60;
      // the forward arrow, outside the rim from 12 round to 4
      const nudge = !tap && s.f % 2 ? 0.08 : 0, a0 = -Math.PI / 2 - 0.35, a1 = 0.08 + nudge + (tap ? 0.1 : 0), AR = R + 26;
      const pts = []; for (let i = 0; i <= 10; i++) { const a = lerp(a0, a1, i / 10); pts.push([cx + Math.cos(a) * AR, cy + Math.sin(a) * AR]); }
      tube(c, "arrow", PAL.orange, pts, 13);
      const ex = cx + Math.cos(a1) * AR, ey = cy + Math.sin(a1) * AR, ta = a1 + Math.PI / 2;
      poly(c, "arrow-head", PAL.orange, [[ex + Math.cos(ta) * 24, ey + Math.sin(ta) * 24], [ex + Math.cos(a1) * 20, ey + Math.sin(a1) * 20], [ex - Math.cos(a1) * 20, ey - Math.sin(a1) * 20]]);
      clockFace(c, cx, cy, R, h, m, { rim: PAL.teal });
      if (tap && s.f >= 1 && s.f <= 5) ink(c, 2, () => { const a = (m / 60) * TAU; for (let k = 1; k <= 3; k++) { const b = a - k * 0.16; c.moveTo(cx + Math.sin(b) * R * 0.3, cy - Math.cos(b) * R * 0.3); c.lineTo(cx + Math.sin(b) * R * 0.58, cy - Math.cos(b) * R * 0.58); } }, 0.5);
      // the note-to-self
      c.save(); c.translate(308, 318); c.rotate(0.12 + (!tap && s.f % 2 ? -0.05 : 0));
      rrect(c, "note", PAL.butter, -50, -46, 100, 92, 4);
      glaze(c, "note-fold", PAL.ochre, 0.5, () => { c.moveTo(50, 26); c.lineTo(50, 46); c.lineTo(30, 46); c.closePath(); });
      circle(c, "pin", PAL.red, 0, -36, 7);
      scribble(c, -36, -14, 70, 3, 15, 9, 2);
      c.restore();
    },
  },

  /* ----------------------------------------------------------- just now */
  "just-now": {
    slug: "béoó", en: "a moment ago; just now", alt: "a door still swinging and a puff of dust: someone has only just left",
    idle: { frames: 4, fps: 4 },                      // the door still sways; the dust settles
    tap: { frames: 8, fps: 8 },                       // a whoosh: the door swings and the dust puffs again
    draw(c, s) {
      const tap = s.anim === "tap";
      const sw = tap ? [30, 18, 6, 22, 30, 14, 4, 0][s.f] : [0, 6, 0, -5][s.f];
      glaze(c, "floor", PAL.tan, 0.4, () => c.ellipse(200, 350, 176, 18, 0, 0, TAU));
      // doorway: frame and dark opening
      rrect(c, "frame", PAL.wood, 140, 54, 196, 300, 6);
      shape(c, "opening", PAL.sky, () => c.rect(158, 70, 160, 284));
      shape(c, "outside-grass", PAL.leaf, () => { c.moveTo(158, 290); c.quadraticCurveTo(240, 276, 318, 288); c.lineTo(318, 354); c.lineTo(158, 354); c.closePath(); });
      shape(c, "path", PAL.tan, () => { c.moveTo(204, 354); c.quadraticCurveTo(250, 320, 276, 288); c.lineTo(290, 288); c.quadraticCurveTo(280, 320, 280, 354); c.closePath(); });
      // the door, hinged on the left jamb, swung open towards us
      const out = 70 + sw;       // how far the free edge swings out to the left
      shape(c, "door", PAL.teal, () => { c.moveTo(158, 70); c.lineTo(158 - out, 54 - out * 0.22); c.lineTo(158 - out, 362 + out * 0.08); c.lineTo(158, 354); c.closePath(); });
      ink(c, 1.4, () => { const x0 = 158 - out * 0.2, x1 = 158 - out * 0.8; c.moveTo(x0, 110); c.lineTo(x1, 104 - out * 0.1); c.lineTo(x1, 190); c.lineTo(x0, 192); c.closePath(); c.moveTo(x0, 230); c.lineTo(x1, 228); c.lineTo(x1, 320); c.lineTo(x0, 318); c.closePath(); }, 0.5);
      circle(c, "knob", PAL.brass, 158 - out * 0.86, 214, 7);
      // motion arcs by the free edge
      const mk = tap ? 1 : s.f % 2 ? 0.6 : 0.85;
      ink(c, 2.2, () => { for (let i = 0; i < 3; i++) { const y = 150 + i * 60; c.moveTo(158 - out - 12, y); c.quadraticCurveTo(158 - out - 30 * mk, y + 20, 158 - out - 14, y + 40); } }, 0.75);
      // dust puff on the threshold, drifting and thinning
      const ph = tap ? (s.f < 3 ? 0 : (s.f - 3) / 5) : 0.4 + s.t * 0.4;
      const r = rng(5);
      // a trail of puffs from the floor out along the path, shrinking into the distance
      const trail = [[200, 348, 19], [230, 340, 15], [252, 328, 11]];
      trail.forEach(([px, py, pr], i) => { const k = 1 + ph * 0.45; circle(c, "dust", PAL.cloud, px + r() * 6 - 3 + ph * 8, py - ph * 10, pr * k); circle(c, "dust", PAL.cloud, px + pr * 0.9 + ph * 8, py + 4 - ph * 10, pr * 0.7 * k); void i; });
      // the one who just left: a tiny bunny, from behind, hurrying off at the end of the path
      const fx = 282 + ph * 6, fy = 280;
      ellipse(c, "runner-body", PAL.rose, fx, fy + 4, 8, 10);
      tube(c, "runner-ear-l", PAL.pink, [[fx - 4, fy - 12], [fx - 6, fy - 26]], 5); tube(c, "runner-ear-r", PAL.pink, [[fx + 4, fy - 12], [fx + 7, fy - 25]], 5);
      circle(c, "runner-head", PAL.pink, fx, fy - 9, 8);
      circle(c, "runner-tail", PAL.white, fx, fy + 10, 3.5);
      ink(c, 1.6, () => { c.moveTo(fx - 14, fy - 4); c.lineTo(fx - 24, fy + 2); c.moveTo(fx - 14, fy + 6); c.lineTo(fx - 26, fy + 12); }, 0.7);
      // footprints heading out
      for (const [x, y, a] of [[150, 376, -0.4], [182, 364, -0.6], [206, 372, -0.5]]) ellipse(c, "print" + x, PAL.stone, x, y, 8, 4, a);
      if (!tap || s.f <= 3) ink(c, tap ? 2.4 : 1.8, () => { for (let i = 0; i < 3; i++) { c.moveTo(196 + i * 10, 322 - i * 14); c.lineTo(250 + i * 14, 304 - i * 16); } }, 0.7);
    },
  },

  /* --------------------------------------------------------- for ages */
  "for-ages": {
    slug: "thoṙeiíǫ", en: "for a long time; for ages", alt: "a dog fast asleep in an armchair, cobwebs strung across it and a spider dangling",
    idle: { frames: 4, hold: [1.2, 0.6, 1.2, 0.6] },  // the spider bobs; zzz drifts
    tap: { frames: 7, fps: 6 },                       // the spider drops to the sleeper's nose and climbs back
    draw(c, s) {
      const tap = s.anim === "tap";
      // armchair: back, seat, arms, legs
      rrect(c, "chair-back", PAL.sage, 92, 96, 216, 220, 40);
      tube(c, "leg-l", PAL.bark, [[110, 340], [108, 362]], 12); tube(c, "leg-r", PAL.bark, [[290, 340], [292, 362]], 12);
      rrect(c, "seat", PAL.sage, 92, 286, 216, 60, 18);
      const b = bust(c, 200, 196, "Biscuit", { hR: 50, expression: "resigned", blink: 0.16, shirt: PAL.rose, tilt: -12 });
      rrect(c, "arm-l", PAL.sage, 66, 228, 54, 116, 22);
      rrect(c, "arm-r", PAL.sage, 280, 228, 54, 116, 22);
      // cobwebs: corner webs and threads to the sleeper
      const web = (x, y, a0, a1, R) => ink(c, 1.1, () => {
        for (let i = 0; i <= 4; i++) { const a = lerp(a0, a1, i / 4); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); }
        for (const f of [0.35, 0.65, 0.95]) { for (let i = 0; i < 4; i++) { const p = lerp(a0, a1, i / 4), q = lerp(a0, a1, (i + 1) / 4), mx = Math.cos((p + q) / 2) * R * f * 0.8, my = Math.sin((p + q) / 2) * R * f * 0.8; c.moveTo(x + Math.cos(p) * R * f, y + Math.sin(p) * R * f); c.quadraticCurveTo(x + mx, y + my, x + Math.cos(q) * R * f, y + Math.sin(q) * R * f); } }
      }, 0.7);
      web(104, 108, 0, Math.PI / 2, 62);
      web(296, 108, Math.PI / 2, Math.PI, 62);
      web(120, 290, -Math.PI / 2, 0, 40);
      inkLine(c, [[66, 240], [110, 214], [150, 178]], 1.1, 0.6);
      inkLine(c, [[334, 240], [300, 230], [254, 206]], 1.1, 0.6);
      // dust specks
      const r = rng(17); for (let i = 0; i < 14; i++) inkDot(c, 80 + r() * 240, 110 + r() * 230, 1.2, 0.4);
      // the spider on its thread
      const drop = tap ? [0, 40, 80, 100, 80, 40, 0][s.f] : [0, 5, 0, 3][s.f], sy = 84 + drop, sx = 252;
      inkLine(c, [[sx, 26], [sx, sy]], 1.1, 0.8);
      inkDot(c, sx, sy + 6, 7);
      ink(c, 1.6, () => { for (const d of [-1, 1]) for (let k = 0; k < 3; k++) { c.moveTo(sx, sy + 4 + k * 3); c.lineTo(sx + d * 12, sy - 2 + k * 6); c.lineTo(sx + d * 15, sy + 4 + k * 6); } });
      // zzz
      const zk = s.f % 2;
      ink(c, 2.2, () => { for (const [x, y, z] of [[268, 150, 9], [290, 128 - zk * 4, 12]]) { c.moveTo(x - z, y - z); c.lineTo(x + z, y - z); c.lineTo(x - z, y + z); c.lineTo(x + z, y + z); } }, 0.8);
      void b;
    },
  },

  /* ------------------------------------------------------------- August */
  august: {
    slug: "ouss", en: "August", alt: "a calendar page marked with eight tally strokes, a blazing sun and a melting ice lolly",
    idle: { frames: 4, fps: 3 },                      // the lolly drips; the sun shimmers
    tap: { frames: 8, fps: 7 },                       // the eight tallies are counted out
    draw(c, s) {
      const tap = s.anim === "tap";
      glaze(c, "sand", PAL.butter, 0.6, () => c.ellipse(200, 350, 172, 22, 0, 0, TAU));
      sun(c, 318, 84, 38, { rays: 12, len: 20, spin: s.f % 2 ? 0.13 : 0 });
      calendarPage(c, 42, 66, 196, 196, { header: PAL.orange, blank: true });
      const n = tap ? s.f + 1 : 8;
      tally(c, 70, 140, n, 84, 22, 4.2);
      // ice lolly, stuck in the sand, melting
      c.save(); c.translate(298, 248); c.rotate(0.12);
      tube(c, "stick", PAL.wood, [[0, 40], [0, 112]], 16);
      shape(c, "lolly", PAL.pink, () => { c.moveTo(-36, 50); c.lineTo(-36, -40); c.bezierCurveTo(-36, -84, 36, -84, 36, -40); c.lineTo(36, 50); c.quadraticCurveTo(26, 58, 16, 50); c.quadraticCurveTo(0, 62, -14, 50); c.quadraticCurveTo(-26, 58, -36, 50); c.closePath(); });
      shape(c, "lolly-dip", PAL.rose, () => { c.moveTo(-36, -30); c.bezierCurveTo(-36, -84, 36, -84, 36, -30); c.quadraticCurveTo(20, -22, 8, -30); c.quadraticCurveTo(-10, -18, -36, -30); c.closePath(); });
      glaze(c, "lolly-shine", PAL.white, 0.6, () => c.ellipse(-20, 0, 5, 26, 0, 0, TAU));
      const dy = (s.t * (tap ? 2 : 1) % 1) * 56;
      drop(c, "melt", 22, 70 + dy, 6, PAL.rose);
      c.restore();
      ellipse(c, "melt-puddle", PAL.pink, 316, 360, 28, 6);
    },
  },

  /* -------------------------------------------------- false spring */
  "false-spring": {
    slug: "nocquiisspriį", en: "the cold grey not-yet-spring after February (roughly March)", alt: "a crocus in a scarf poking through grey snow under a grey cloud, shivering",
    idle: { frames: 4, fps: 6 },                      // shivers; snow drifts down
    tap: { frames: 8, fps: 5 },                       // the sun peeks out, the crocus opens, the cloud rolls back
    draw(c, s) {
      const tap = s.anim === "tap";
      const peek = tap ? [0, 0.4, 0.8, 1, 1, 0.8, 0.4, 0][s.f] : 0;
      const shiv = tap && peek > 0.5 ? 0 : (s.f % 2 ? 3 : -3);
      if (peek > 0) sun(c, 270 + peek * 34, 100 - peek * 8, 38, { rays: 10, len: 20 });
      cloud(c, 186, 86, 244, { colour: PAL.grey, shadeColour: PAL.stone, seed: 9 });
      // snowflakes
      if (peek < 0.5) for (let i = 0; i < 7; i++) { const ph = (s.t + i * 0.37) % 1; flake(c, 70 + i * 42 + Math.sin(ph * TAU + i) * 8, 170 + ph * 130, 6, ph * 2); }
      // crocus
      const x = 200 + shiv, open = peek;
      tube(c, "stem", PAL.green, [[200, 300], [x, 244]], 9);
      blob(c, "leaf-l", PAL.green, [[198, 300], [160, 230], [150, 214], [176, 236], [200, 290]]);
      blob(c, "leaf-r", PAL.green, [[202, 300], [246, 236], [258, 216], [228, 240], [204, 290]]);
      const pet = (part, col, ang) => { c.save(); c.translate(x, 246); c.rotate(ang); blob(c, part, col, [[0, 4], [-20, -24], [-14, -62], [0, -74], [14, -62], [20, -24]]); c.restore(); };
      pet("petal-l", PAL.lilac, -0.25 - open * 0.55);
      pet("petal-r", PAL.lilac, 0.25 + open * 0.55);
      if (open > 0.5) circle(c, "stamen", PAL.yolk, x, 210, 8);
      pet("petal-m", PAL.plum, 0);
      // a tiny scarf
      tube(c, "scarf", PAL.red, [[x - 12, 256], [x + 12, 256]], 10);
      tube(c, "scarf-end", PAL.red, [[x + 8, 258], [x + 22 + shiv, 280]], 9);
      // snow mound
      blob(c, "snow", PAL.snow, [[30, 360], [40, 300], [110, 282], [200, 292], [290, 278], [366, 300], [370, 360]], 0.9);
      ink(c, 1.4, () => { c.moveTo(90, 320); c.quadraticCurveTo(110, 314, 130, 320); c.moveTo(270, 326); c.quadraticCurveTo(292, 320, 314, 326); }, 0.45);
      if (peek < 0.5) { burst(c, x, 214, 50, 64, 3, Math.PI * 0.85, Math.PI * 0.3, 2.2); burst(c, x, 214, 50, 64, 3, -Math.PI * 0.15, Math.PI * 0.3, 2.2); }
    },
  },
};
