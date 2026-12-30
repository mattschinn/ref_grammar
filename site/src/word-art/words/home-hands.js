/* word-art/words/home-hands.js — picture-dictionary drawings, theme "home-hands".
   Contract: ../README.md. Each key is a drawing id (English, kebab-case). */

import { PAL, INK, TAU, shape, blob, ellipse, circle, rrect, poly, tube, glaze, ink, inkLine, inkDot, hatch, burst, scribble, head, wave, rng, lerp, clamp, wobblyRing, blobPath, curvePath } from "../kit.js";
import { bust, arm, mitt, skinOf } from "../motifs/cast.js";
import { steam } from "../motifs/tableware.js";
import { heart, heartPath, sparkle, zMark, pawPrint, gift, wateringCan } from "../motifs/home-hands.js";

export default {
  /* ------------------------------------------------------------- bed */
  bed: {
    slug: "bewiipesso", en: "bed", alt: "Bun asleep in a wooden bed under a patchwork quilt",
    idle: { frames: 4, fps: 3 },                 // breathing under the quilt, z's drifting up
    tap: { frames: 6, fps: 6 },                  // the pillow is plumped: Bun bounces and snuggles back
    draw(c, s) {
      const tap = s.anim === "tap", br = tap ? 0 : wave(s) * 4;
      const bounce = tap ? [0, -16, -26, -12, -4, 0][s.f] : 0;
      glaze(c, "floor", PAL.wood, 0.3, () => c.ellipse(205, 346, 178, 14, 0, 0, TAU));
      // headboard and footboard
      rrect(c, "bedpost", PAL.bark, 30, 228, 18, 118, 5); rrect(c, "bedpost", PAL.bark, 84, 228, 18, 118, 5);
      shape(c, "headboard", PAL.wood, () => { c.moveTo(36, 250); c.lineTo(36, 152); c.bezierCurveTo(36, 110, 96, 110, 96, 152); c.lineTo(96, 250); c.closePath(); });
      inkLine(c, [[50, 150], [50, 240]], 1.4, 0.4); inkLine(c, [[82, 150], [82, 240]], 1.4, 0.4);
      // mattress
      rrect(c, "mattress", PAL.cream, 92, 238, 250, 52, 10);
      // pillow
      blob(c, "pillow", PAL.white, [[102, 238 + bounce * 0.3], [110, 200 + bounce], [150, 194 + bounce], [196, 202 + bounce], [200, 238 + bounce * 0.3], [150, 244]]);
      // the sleeper
      head(c, 148, 200 + bounce, "Bun", { hR: 36, expression: "content", blink: 0.08, tilt: -12 });
      // quilt over the body, hanging down the side
      const top = 214 - br + bounce * 0.4;
      shape(c, "quilt", PAL.rose, () => {
        c.moveTo(176, 232); c.bezierCurveTo(196, top - 6, 236, top - 10, 268, top);
        c.bezierCurveTo(300, top + 6, 332, 226, 346, 236);
        c.lineTo(348, 304); c.bezierCurveTo(320, 312, 296, 300, 268, 308); c.bezierCurveTo(240, 314, 210, 300, 186, 308);
        c.lineTo(176, 300); c.closePath();
      });
      // patchwork: a few butter squares and stitch lines
      for (const [x, y] of [[198, 250], [254, 274], [306, 248]]) glaze(c, "patch", PAL.butter, 0.55, () => c.rect(x, y, 30, 24));
      ink(c, 1.3, () => { for (const x of [226, 282, 318]) { c.moveTo(x, 240); c.lineTo(x + 2, 304); } c.moveTo(180, 272); c.lineTo(346, 270); }, 0.4);
      // cuff of the quilt at the chin
      tube(c, "quilt-cuff", PAL.paper, [[178, 236], [192, 226]], 12);
      // footboard (in front)
      shape(c, "footboard", PAL.wood, () => { c.moveTo(336, 345); c.lineTo(336, 218); c.bezierCurveTo(336, 196, 372, 196, 372, 218); c.lineTo(372, 345); c.closePath(); });
      inkLine(c, [[354, 226], [354, 330]], 1.4, 0.4);
      // z's floating up
      if (!tap) for (let i = 0; i < 3; i++) {
        const ph = (s.t + i / 3) % 1;
        zMark(c, 196 + ph * 50 + i * 4, 168 - ph * 104, 10 + ph * 10, 0.9 - ph * 0.5);
      } else if (s.f >= 1 && s.f <= 3) burst(c, 150, 180 + bounce, 60, 76, 5, -2.8, 2.4, 2.2);
    },
  },

  /* ------------------------------------------------------------- home */
  home: {
    slug: "bawiiquohǫ", en: "home", alt: "a little cottage with glowing windows, a heart on the door and smoke curling from the chimney",
    idle: { frames: 6, fps: 4 },                 // chimney smoke curling
    tap: { frames: 8, fps: 7 },                  // a heart puffs up out of the chimney; the windows glow warmer
    draw(c, s) {
      const tap = s.anim === "tap";
      glaze(c, "ground", PAL.leaf, 0.35, () => c.ellipse(200, 346, 172, 18, 0, 0, TAU));
      c.save(); c.translate(200, 372); c.scale(0.92, 0.92); c.translate(-200, -372);
      // chimney (behind the roof)
      rrect(c, "chimney", PAL.red, 244, 92, 34, 80, 3);
      rrect(c, "chimney-cap", PAL.crust, 238, 84, 46, 14, 3);
      // smoke puffs, growing as they rise (loops: each puff takes the next one's place)
      const t = tap ? s.f / s.n : s.t;
      for (let i = 0; i < 3; i++) {
        const ph = (t + i / 3) % 1;
        circle(c, "puff" + i, PAL.cloud, 258 + ph * 22 + Math.sin(ph * 5 + i) * 6, 74 - ph * 56, 7 + ph * 11);
      }
      // walls
      shape(c, "walls", PAL.cream, () => { c.moveTo(92, 190); c.lineTo(308, 190); c.lineTo(310, 338); c.lineTo(90, 338); c.closePath(); });
      // roof
      shape(c, "roof", PAL.tomato, () => { c.moveTo(62, 204); c.quadraticCurveTo(130, 140, 200, 76); c.quadraticCurveTo(270, 140, 338, 204); c.closePath(); });
      ink(c, 1.4, () => { for (let k = 1; k <= 3; k++) { const y = 76 + k * 32; c.moveTo(200 - (y - 76) * 1.0, y); c.lineTo(200 + (y - 76) * 1.0, y); } }, 0.35);
      // glow behind the windows
      const glow = tap ? 0.35 + 0.25 * Math.sin(Math.PI * s.f / (s.n - 1)) : 0.3;
      for (const x of [134, 266]) glaze(c, "glow", PAL.yolk, glow, () => c.ellipse(x, 250, 46, 42, 0, 0, TAU));
      // windows, lit
      for (const [x, nm] of [[134, "win-l"], [266, "win-r"]]) {
        rrect(c, nm, PAL.butter, x - 26, 226, 52, 48, 4);
        ink(c, 2, () => { c.moveTo(x, 226); c.lineTo(x, 274); c.moveTo(x - 26, 250); c.lineTo(x + 26, 250); }, 0.8);
        rrect(c, nm + "-sill", PAL.wood, x - 32, 272, 64, 9, 3);
      }
      // round attic window
      circle(c, "attic", PAL.butter, 200, 154, 17);
      ink(c, 1.8, () => { c.moveTo(200, 137); c.lineTo(200, 171); c.moveTo(183, 154); c.lineTo(217, 154); }, 0.7);
      // door with a heart
      shape(c, "door", PAL.teal, () => { c.moveTo(176, 338); c.lineTo(176, 268); c.bezierCurveTo(176, 238, 224, 238, 224, 268); c.lineTo(224, 338); c.closePath(); });
      heart(c, "door-heart", PAL.rose, 200, 270, 10);
      inkDot(c, 215, 304, 3);
      // path and flowers
      shape(c, "path", PAL.tan, () => { c.moveTo(178, 338); c.lineTo(222, 338); c.bezierCurveTo(236, 352, 250, 362, 262, 374); c.lineTo(150, 374); c.bezierCurveTo(160, 362, 168, 352, 178, 338); c.closePath(); });
      for (const [x, col, k] of [[108, PAL.rose, 0], [128, PAL.butter, 1], [292, PAL.lilac, 2], [272, PAL.rose, 3]]) {
        tube(c, "stem" + k, PAL.green, [[x, 338], [x + 1, 318]], 5);
        circle(c, "flower" + k, col, x + 1, 314, 8);
      }
      // the heart puff on tap
      if (tap && s.f >= 1) {
        const u = (s.f - 1) / (s.n - 2), y = 70 - u * 40, sz = 8 + u * 12;
        heart(c, "puff-heart", PAL.rose, 262 + Math.sin(u * 5) * 8, y, sz);
      }
      c.restore();
    },
  },

  /* ------------------------------------------------------------- come in */
  "come-in": {
    slug: "baarziį", en: "to enter; come in!", alt: "an open front door with warm light inside, a welcome mat and paw prints stepping in, a hand beckoning",
    idle: { frames: 4, fps: 4 },                 // the hand inside beckons
    tap: { frames: 8, fps: 7 },                  // the door swings open and the paw prints walk in
    draw(c, s) {
      const tap = s.anim === "tap";
      const k = tap ? clamp(s.f / 3, 0, 1) * 0.85 + 0.15 * (s.f >= 3 ? 1 : 0) : 1;   // door open amount
      const X0 = 132, X1 = 276, Y0 = 72, Y1 = 330;
      // the warm room seen through the doorway
      shape(c, "room", PAL.butter, () => c.rect(X0, Y0, X1 - X0, Y1 - Y0));
      glaze(c, "room-floor", PAL.caramel, 0.55, () => { c.moveTo(X0, Y1); c.lineTo(X0, 262); c.lineTo(X1, 262); c.lineTo(X1, Y1); c.closePath(); });
      inkLine(c, [[X0, 262], [X1, 262]], 1.3, 0.35);
      glaze(c, "room-glow", PAL.yolk, 0.45, () => c.ellipse(220, 170, 70, 80, 0, 0, TAU));
      // beckoning hand from inside, behind the door edge
      const th = k * 1.25, fx = X0 + (X1 - X0) * Math.cos(th), dy = 22 * Math.sin(th);
      if (!tap || s.f >= 3) {
        const bk = tap ? 0 : [0, 1, 0, -1][s.f];
        arm(c, fx + 4, 214, [[fx + 30, 206], [fx + 56, 196 - bk * 8]], { sleeve: PAL.lilac, width: 22, hand: skinOf("Bun"), r: 16 });
        if (!tap) ink(c, 1.8, () => { c.moveTo(fx + 76, 176 - bk * 8); c.lineTo(fx + 86, 168 - bk * 8); c.moveTo(fx + 80, 190 - bk * 8); c.lineTo(fx + 92, 188 - bk * 8); }, 0.6);
      }
      // the door, hinged on the left, swung inward
      shape(c, "door", PAL.teal, () => { c.moveTo(X0, Y0); c.lineTo(fx, Y0 + dy); c.lineTo(fx, Y1 - dy * 0.4); c.lineTo(X0, Y1); c.closePath(); });
      const pw = (fx - X0);
      ink(c, 1.5, () => { for (const [a, b] of [[0.18, 0.44], [0.54, 0.86]]) { c.rect(X0 + pw * 0.18, Y0 + dy * 0.3 + (Y1 - Y0) * a, pw * 0.64, (Y1 - Y0) * (b - a) - dy * 0.3); } }, 0.45);
      inkDot(c, X0 + pw * 0.86, 206, 4);
      // frame
      rrect(c, "jamb-l", PAL.wood, X0 - 22, Y0 - 4, 22, Y1 - Y0 + 8, 3);
      rrect(c, "jamb-r", PAL.wood, X1, Y0 - 4, 22, Y1 - Y0 + 8, 3);
      rrect(c, "lintel", PAL.wood, X0 - 32, Y0 - 24, X1 - X0 + 64, 24, 4);
      // step and mat
      rrect(c, "step", PAL.stone, X0 - 34, Y1, X1 - X0 + 68, 12, 3);
      shape(c, "mat", PAL.ochre, () => { c.moveTo(X0 + 4, 346); c.lineTo(X1 - 4, 346); c.lineTo(X1 + 16, 372); c.lineTo(X0 - 16, 372); c.closePath(); });
      ink(c, 1.4, () => { for (let x = X0 + 10; x < X1; x += 9) { c.moveTo(x, 348); c.lineTo(x + (x - 204) * 0.18, 370); } }, 0.3);
      // potted plant beside the door
      shape(c, "pot", PAL.carrot, () => { c.moveTo(310, 300); c.lineTo(354, 300); c.lineTo(348, 340); c.lineTo(316, 340); c.closePath(); });
      for (const [a, n] of [[-0.5, 0], [0, 1], [0.5, 2]]) blob(c, "leaf" + n, PAL.leaf, wobblyRing(332 + Math.sin(a) * 26, 270 - Math.cos(a) * 20, 14, 26, 0.08, 7, n + 3, a));
      // paw prints walking in
      const prints = [[84, 364, 11, 0.6], [124, 352, 10, 0.5], [158, 336, 11, 0.4], [196, 318, 9, 0.35], [206, 296, 8, 0.3], [232, 282, 7, 0.3]];
      const shown = tap ? clamp(s.f - 2, 0, prints.length) : prints.length;
      for (let i = 0; i < shown; i++) { const [x, y, sz, a] = prints[i]; pawPrint(c, x, y, sz, a + (i % 2 ? -0.25 : 0.25), i < 3 ? 0.6 : 0.5); }
    },
  },

  /* ------------------------------------------------------------- inside */
  inside: {
    slug: "enhhii", en: "inside", alt: "Mabel the cat sitting inside an open cardboard box",
    idle: { frames: 4, hold: [1.6, 0.16, 0.5, 0.5] },   // blinks, glances about
    tap: { frames: 8, fps: 6 },                         // ducks right down inside; the box wiggles; pops back up
    draw(c, s) {
      const tap = s.anim === "tap";
      const dip = tap ? [20, 60, 100, 100, 100, 100, 50, 10][s.f] : 0;
      const wig = tap && s.f >= 3 && s.f <= 5 ? [0.04, -0.04, 0.03][s.f - 3] : 0;
      glaze(c, "floor", PAL.stone, 0.3, () => c.ellipse(212, 344, 150, 14, 0, 0, TAU));
      c.save(); c.translate(212, 344); c.rotate(wig); c.translate(-212, -344);
      // back flap (standing up)
      poly(c, "flap-back", PAL.tan, [[150, 172], [330, 172], [318, 118], [160, 118]]);
      // inside of the box (shadowed)
      poly(c, "hollow", PAL.crust, [[86, 212], [290, 212], [338, 174], [148, 174]]);
      // the cat, sitting in the box
      if (dip < 100) {
        head(c, 206, 170 + dip, "Mabel", { hR: 50, expression: "content", blink: s.anim === "idle" && s.f === 1 ? 0.12 : 0, gazeX: s.anim === "idle" ? [0, 0, -0.6, 0.5][s.f] : 0 });
      }
      // front and side faces
      poly(c, "box-front", PAL.caramel, [[86, 212], [290, 212], [290, 344], [86, 344]]);
      poly(c, "box-side", PAL.crust, [[290, 212], [338, 174], [338, 302], [290, 344]]);
      hatch(c, 296, 200, 38, 130, 8, -0.9, 1.1, 0.35);
      // tape and a scribbled "this way up" label
      rrect(c, "label", PAL.cream, 120, 262, 66, 42, 3);
      ink(c, 2, () => { c.moveTo(140, 296); c.lineTo(140, 274); c.moveTo(132, 282); c.lineTo(140, 272); c.lineTo(148, 282); c.moveTo(166, 296); c.lineTo(166, 274); c.moveTo(158, 282); c.lineTo(166, 272); c.lineTo(174, 282); }, 0.8);
      // side flaps, splayed
      poly(c, "flap-left", PAL.tan, [[86, 212], [148, 174], [102, 140], [40, 180]]);
      poly(c, "flap-front", PAL.tan, [[86, 212], [290, 212], [280, 250], [96, 250]].map(([x, y]) => [x, y]));
      poly(c, "flap-right", PAL.tan, [[290, 212], [338, 174], [372, 194], [326, 236]]);
      // paws on the rim
      if (dip < 30) for (const x of [176, 236]) ellipse(c, "paw" + x, skinOf("Mabel"), x, 212 + dip * 0.6, 17, 10);
      c.restore();
      if (tap && s.f >= 3 && s.f <= 5) burst(c, 212, 250, 160, 180, 4, -2.7, 2.2, 2.2);
    },
  },

  /* ------------------------------------------------------------- outdoors */
  outdoors: {
    slug: "ossii", sense: 1, en: "the outdoors", alt: "a sunny meadow with a tree, a winding path, a fence and a cloud",
    idle: { frames: 6, fps: 3 },                 // cloud drifts, sun turns, the tree sways, birds flap
    tap: { frames: 6, fps: 6 },                  // a breeze: leaves blow off the tree across the meadow
    draw(c, s) {
      const tap = s.anim === "tap", sway = tap ? [0, 6, 10, 8, 4, 0][s.f] : wave(s) * 3;
      // sun
      circle(c, "sun", PAL.yolk, 310, 86, 34);
      burst(c, 310, 86, 46, 60, 8, s.t * TAU / 8, TAU, 2.4);
      // cloud
      const cx = 168 + (tap ? 0 : wave(s) * 10);
      blob(c, "cloud", PAL.cloud, [[cx - 54, 92], [cx - 40, 70], [cx - 14, 66], [cx + 6, 50], [cx + 34, 58], [cx + 50, 76], [cx + 56, 94]]);
      // birds
      const fl = s.f % 2 ? 4 : -4;
      ink(c, 2, () => { for (const [bx, by] of [[226, 124], [252, 140]]) { c.moveTo(bx - 10, by + fl); c.quadraticCurveTo(bx - 4, by - 2, bx, by + 2); c.quadraticCurveTo(bx + 4, by - 2, bx + 10, by + fl); } }, 0.8);
      // far hill and meadow (a soft vignette, not a box)
      blob(c, "hill", PAL.sage, [[34, 286], [80, 236], [170, 222], [262, 238], [360, 250], [368, 292], [200, 300]]);
      blob(c, "meadow", PAL.leaf, [[28, 316], [60, 278], [200, 266], [340, 276], [372, 318], [330, 350], [200, 356], [70, 350]]);
      // path winding off toward the hill
      shape(c, "path", PAL.tan, () => { c.moveTo(196, 352); c.bezierCurveTo(206, 330, 170, 312, 196, 294); c.bezierCurveTo(206, 284, 224, 278, 228, 270); c.lineTo(236, 271); c.bezierCurveTo(236, 282, 222, 292, 216, 300); c.bezierCurveTo(198, 318, 248, 334, 252, 352); c.closePath(); });
      // fence
      for (const [x, k] of [[262, 0], [304, 1], [346, 2]]) rrect(c, "post" + k, PAL.wood, x - 6, 262 + k * 4, 12, 58, 3);
      tube(c, "rail-a", PAL.wood, [[256, 278], [352, 286]], 8, false);
      tube(c, "rail-b", PAL.wood, [[256, 300], [352, 308]], 8, false);
      // tree
      tube(c, "trunk", PAL.bark, [[108, 330], [112, 260], [110 + sway * 0.4, 196]], 26);
      blob(c, "canopy", PAL.green, wobblyRing(112 + sway, 152, 76, 66, 0.07, 10, 5));
      blob(c, "canopy-lit", PAL.leaf, wobblyRing(94 + sway, 132, 34, 28, 0.08, 7, 9));
      for (const [ax, ay] of [[132, 150], [76, 178], [118, 112]]) circle(c, "apple" + ax, PAL.red, ax + 8 + sway, ay, 7);
      // flowers
      for (const [x, y, col, k] of [[60, 314, PAL.butter, 0], [150, 330, PAL.pink, 1], [300, 336, PAL.butter, 2], [168, 290, PAL.lilac, 3]]) circle(c, "flower" + k, col, x, y, 6);
      ink(c, 1.4, () => { for (const [x, y] of [[44, 330], [120, 300], [282, 324], [336, 330], [240, 316]]) { c.moveTo(x, y); c.lineTo(x - 3, y - 9); c.moveTo(x + 4, y); c.lineTo(x + 6, y - 10); } }, 0.5);
      // the breeze
      if (tap && s.f >= 1) {
        const u = s.f / (s.n - 1);
        for (let i = 0; i < 4; i++) {
          const lx = 150 + u * 160 + i * 26, ly = 140 + i * 22 + Math.sin(u * 6 + i) * 12;
          if (lx < 360) blob(c, "flyleaf" + i, PAL.leaf, wobblyRing(lx, ly, 9, 5, 0.1, 6, i + 1, u * 4 + i));
        }
        ink(c, 2, () => { for (const [y, x0] of [[118, 30], [196, 36], [226, 190]]) { c.moveTo(x0 + u * 40, y); c.bezierCurveTo(x0 + 30 + u * 40, y - 10, x0 + 60 + u * 40, y + 8, x0 + 90 + u * 40, y - 2); } }, 0.6);
      }
    },
  },

  /* ------------------------------------------------------------- clean */
  clean: {
    slug: "osquihii", en: "clean; spotless", alt: "a gleaming white plate on a stand, sparkling clean",
    idle: { frames: 4, fps: 4 },                 // sparkles twinkle
    tap: { frames: 8, fps: 8 },                  // a soapy sponge wipes the smudges away, then it gleams
    draw(c, s) {
      const tap = s.anim === "tap";
      glaze(c, "shadow", PAL.stone, 0.3, () => c.ellipse(200, 346, 120, 10, 0, 0, TAU));
      // plate standing up
      circle(c, "plate-rim", PAL.sky, 200, 186, 138);
      circle(c, "plate", PAL.milk, 200, 186, 100);
      glaze(c, "plate-hollow", PAL.sky, 0.28, () => { c.arc(200, 186, 98, 0.15, Math.PI - 0.15); c.arc(200, 166, 92, Math.PI - 0.3, 0.3, true); c.closePath(); });
      ink(c, 1.6, () => c.arc(200, 186, 84, 0, TAU), 0.3);
      tube(c, "plate-gleam", PAL.white, [[146, 160], [158, 132], [182, 116]], 10);
      ink(c, 1.4, () => { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; c.moveTo(200 + Math.cos(a) * 112, 186 + Math.sin(a) * 112); c.lineTo(200 + Math.cos(a) * 124, 186 + Math.sin(a) * 124); } }, 0.35);
      ink(c, 2.4, () => { c.arc(200, 186, 70, 3.55, 4.15); }, 0.45);
      // the wipe: smudges vanish where the sponge has passed
      const sx = tap ? lerp(76, 336, s.f / 5) : 999;
      if (tap) {
        for (const [x, y, r] of [[150, 220, 26], [230, 150, 22], [262, 236, 18], [178, 140, 14]]) if (x > sx) glaze(c, "smudge" + x, PAL.coffee, 0.4, () => blobPath(c, wobblyRing(x, y, r, r * 0.8, 0.2, 7, x)));
      }
      // stand
      rrect(c, "stand", PAL.wood, 104, 322, 192, 22, 6);
      for (const x of [138, 262]) tube(c, "prong" + x, PAL.wood, [[x, 326], [x + (x < 200 ? -4 : 4), 282]], 12);
      if (tap && s.f <= 5) {
        // bubbles trailing the sponge, then the sponge itself
        for (let i = 0; i < 4; i++) if (sx - 30 - i * 22 > 36) circle(c, "bubble" + i, PAL.white, sx - 30 - i * 22, 190 + Math.sin(i * 2.1) * 40, 9 - i);
        c.save(); c.translate(sx, 186 + Math.sin(s.f * 1.3) * 30); c.rotate(-0.3);
        rrect(c, "sponge", PAL.butter, -40, -26, 80, 52, 12);
        rrect(c, "sponge-scrub", PAL.green, -40, -26, 80, 16, 6);
        c.restore();
      }
      // sparkles: they twinkle in turn (and flash big after the wipe)
      const big = tap ? (s.f >= 6 ? 1.35 : 0) : 1;
      const pts = [[136, 112, 30], [272, 252, 24], [318, 74, 18], [70, 268, 16], [350, 190, 13], [248, 108, 12]];
      pts.forEach(([x, y, R], i) => {
        const tw = tap ? 1 : 0.3 + 0.7 * Math.abs(Math.sin(Math.PI * (s.t + i * 0.37)));
        sparkle(c, "spark" + i, x, y, R * tw * big, PAL.butter);
      });
    },
  },

  /* ------------------------------------------------------------- put on / apply */
  "put-on": {
    slug: "eplii", en: "to put on; apply (a label, paint)", alt: "a hand pressing a label onto a jar of jam",
    idle: { frames: 4, fps: 3 },                 // the label hovers, about to go on
    tap: { frames: 8, fps: 7 },                  // it's pressed on and smoothed down
    draw(c, s) {
      const tap = s.anim === "tap";
      glaze(c, "shadow", PAL.stone, 0.3, () => c.ellipse(178, 344, 104, 10, 0, 0, TAU));
      // the jar
      rrect(c, "jar", PAL.red, 96, 152, 164, 190, 30);
      rrect(c, "jar-neck", PAL.sea, 106, 140, 144, 28, 8);
      rrect(c, "lid", PAL.gold, 98, 104, 160, 42, 8);
      ink(c, 1.5, () => { for (let x = 110; x < 250; x += 10) { c.moveTo(x, 110); c.lineTo(x, 140); } }, 0.35);
      tube(c, "gleam", PAL.white, [[116, 190], [114, 250], [118, 300]], 9);
      const r = rng(4); for (let i = 0; i < 8; i++) inkDot(c, 120 + r() * 120, 180 + r() * 150, 1.8, 0.4);
      // where the label is: off to the side (idle) → on the jar
      const on = tap ? [0.66, 0.33, 0, 0, 0, 0, 0, 0][s.f] : 1;
      const lx = 178 + on * 96, ly = 250 - on * 40 + (tap ? 0 : wave(s) * 4), rot = on * 0.22;
      c.save(); c.translate(lx, ly); c.rotate(rot);
      rrect(c, "label", PAL.cream, -56, -42, 112, 84, 6);
      heart(c, "label-heart", PAL.rose, -26, -6, 13);
      scribble(c, -4, -14, 46, 3, 13, 5, 1.6);
      c.restore();
      if (tap && (s.f === 3 || s.f === 4)) burst(c, 178, 250, 72, 92, 6, 0, TAU, 2.2);
      // the hand: holds the label's edge, presses it, smooths it, lets go
      const hx = tap ? [lx + 58, lx + 58, lx + 52, 220, 160, 210, 262, 276][s.f] : lx + 58;
      const hy = tap ? [ly, ly, ly, 250, 252, 250, 256, 262][s.f] : ly;
      const open = tap && s.f >= 3 && s.f <= 5;
      arm(c, 396, 396, [[Math.max(hx + 34, 340), hy + 66], [hx + 16, hy + 6]], { sleeve: PAL.lilac, width: 26, hand: PAL.skin, r: 21, open });
      if (tap && (s.f === 4 || s.f === 5)) ink(c, 2, () => { c.moveTo(hx + 40, hy - 30); c.lineTo(hx + 60, hy - 30); c.moveTo(hx + 44, hy - 18); c.lineTo(hx + 66, hy - 18); }, 0.6);
    },
  },

  /* ------------------------------------------------------------- pick up (grab and lift) */
  "pick-up": {
    slug: "pikwp", sense: 1, en: "to pick up; grab and lift", alt: "a hand lifting a teddy bear up off the floor",
    idle: { frames: 4, fps: 3 },                 // the bear dangles and sways in the air
    tap: { frames: 8, fps: 7 },                  // the hand reaches down, grabs the bear and lifts it up
    draw(c, s) {
      const tap = s.anim === "tap";
      const gy = tap ? [104, 130, 130, 112, 88, 72, 64, 66][s.f] : 66;
      const gx = 196;
      const sw = tap ? (s.f >= 4 ? [0.08, -0.06, 0.03, 0][s.f - 4] : 0) : wave(s) * 0.07;
      const sitting = tap && s.f <= 2;
      // floor shadow: tight when the bear sits, small and pale when lifted
      const by = sitting ? 130 : gy, lift = clamp((130 - by) / 64, 0, 1);
      glaze(c, "shadow", PAL.stone, 0.42 - lift * 0.2, () => c.ellipse(gx, 342, 70 - lift * 26, 10 - lift * 3, 0, 0, TAU));
      // the teddy, hanging from the grip point (sways round it)
      c.save(); c.translate(gx, by); c.rotate(sw); c.scale(1.2, 1.2);
      const T = PAL.caramel;
      tube(c, "bear-arms", T, [[-50, 118], [-34, 86], [34, 86], [50, 118]], 24);
      ellipse(c, "bear-leg-l", T, -24, 160, 20, 16);
      ellipse(c, "bear-leg-r", T, 24, 160, 20, 16);
      ellipse(c, "bear-body", T, 0, 112, 42, 48);
      ellipse(c, "bear-belly", PAL.tan, 0, 120, 24, 28);
      circle(c, "bear-ear-l", T, -30, 16, 14);
      circle(c, "bear-ear-r", T, 30, 16, 14);
      circle(c, "bear-head", T, 0, 44, 38);
      ellipse(c, "bear-muzzle", PAL.tan, 0, 58, 16, 12);
      inkDot(c, -13, 38, 4); inkDot(c, 13, 38, 4); inkDot(c, 0, 52, 4.5);
      ink(c, 1.6, () => { c.moveTo(-6, 62); c.quadraticCurveTo(0, 67, 6, 62); }, 0.8);
      ink(c, 1.4, () => { c.moveTo(-14, 98); c.lineTo(-8, 104); c.moveTo(10, 132); c.lineTo(16, 128); }, 0.4);   // stitches
      c.restore();
      // the arm comes down from above; the mitten closes on the bear's head
      const open = tap && s.f <= 1;
      arm(c, 330, -14, [[300, gy - 70], [gx + 10, gy - 6]], { sleeve: PAL.navy, width: 30, hand: PAL.skin, r: 24, open });
      if (lift > 0.5) ink(c, 2.2, () => { for (const x of [-70, 70]) { c.moveTo(gx + x * 1.2, by + 176); c.lineTo(gx + x * 1.2, by + 222); } c.moveTo(gx - 104, by + 140); c.lineTo(gx - 104, by + 176); }, tap ? 0.7 : 0.35);
    },
  },

  /* ------------------------------------------------------------- tidy up */
  "tidy-up": {
    slug: "pikwp", sense: 3, en: "to pick up; tidy", alt: "toys being tossed into a wicker basket to tidy up",
    idle: { frames: 4, fps: 3 },                 // a block hangs mid-toss, tumbling
    tap: { frames: 8, fps: 7 },                  // the block drops in, the ball hops in after it: all tidy
    draw(c, s) {
      const tap = s.anim === "tap";
      const qb = (u, a, k, b) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * k + u * u * b;
      // the block's toss (from the left) and the ball's hop (from the right)
      const ub = tap ? [0.62, 0.78, 0.94, 1, 1, 1, 1, 1][s.f] : 0.5;
      const ua = tap ? [0, 0, 0, 0.3, 0.62, 0.9, 1, 1][s.f] : 0;
      const block = [qb(ub, 58, 110, 214), qb(ub, 330, -40, 236)], ball = [qb(ua, 340, 330, 250), qb(ua, 326, 110, 234)];
      glaze(c, "floor", PAL.wood, 0.28, () => c.ellipse(204, 346, 176, 13, 0, 0, TAU));
      // dashed trail of the toss
      if (!tap) ink(c, 2, () => { for (let u = 0.04; u < 0.42; u += 0.07) { c.moveTo(qb(u, 58, 110, 214), qb(u, 330, -40, 236)); c.lineTo(qb(u + 0.035, 58, 110, 214), qb(u + 0.035, 330, -40, 236)); } }, 0.5);
      // inside the basket, and the toys already in it
      ellipse(c, "basket-in", PAL.crust, 214, 240, 100, 20);
      circle(c, "toy-ball-in", PAL.blue, 178, 230, 24);
      shape(c, "toy-duck", PAL.butter, () => { c.ellipse(252, 228, 26, 18, 0, 0, TAU); c.moveTo(262, 214); c.ellipse(262, 206, 13, 13, 0, 0, TAU); });
      poly(c, "duck-beak", PAL.orange, [[274, 204], [286, 208], [274, 212]]);
      inkDot(c, 265, 203, 2.2);
      const drawBlock = (inBasket) => {
        if ((ub >= 0.9) !== inBasket) return;
        c.save(); c.translate(block[0], block[1]); c.rotate(ub * 5 + (tap ? 0 : wave(s) * 0.15));
        rrect(c, "toy-block", PAL.lime, -22, -22, 44, 44, 6); rrect(c, "toy-block-dot", PAL.green, -8, -8, 16, 16, 4);
        c.restore();
      };
      const drawBall = (inBasket) => {
        if ((ua >= 0.85) !== inBasket || (tap && ua === 1 && s.f > 6)) return;
        circle(c, "toy-ball", PAL.tomato, ball[0], ball[1], 20);
        ink(c, 1.8, () => { c.moveTo(ball[0] - 19, ball[1]); c.quadraticCurveTo(ball[0], ball[1] - 10, ball[0] + 19, ball[1]); }, 0.6);
      };
      drawBlock(true); drawBall(true);
      // the basket
      shape(c, "basket", PAL.ochre, () => { c.moveTo(114, 240); c.bezierCurveTo(124, 300, 136, 342, 160, 344); c.lineTo(268, 344); c.bezierCurveTo(292, 342, 304, 300, 314, 240); c.bezierCurveTo(280, 256, 148, 256, 114, 240); c.closePath(); });
      ink(c, 1.3, () => { for (const y of [270, 296, 320]) { c.moveTo(122 + (y - 240) * 0.3, y); c.quadraticCurveTo(214, y + 14, 306 - (y - 240) * 0.3, y); } for (let x = 140; x <= 290; x += 18) { c.moveTo(x, 256); c.lineTo(x + (x - 214) * -0.12, 342); } }, 0.35);
      tube(c, "basket-rim", PAL.toast, [[114, 240], [150, 258], [214, 262], [278, 258], [314, 240]], 12);
      tube(c, "handle-l", PAL.toast, [[118, 258], [96, 262], [100, 282], [122, 282]], 9);
      tube(c, "handle-r", PAL.toast, [[310, 258], [332, 262], [328, 282], [306, 282]], 9);
      drawBlock(false); drawBall(false);
      if (tap && s.f >= 6) { sparkle(c, "spark-a", 150, 196, 18); sparkle(c, "spark-b", 292, 178, 14); sparkle(c, "spark-c", 330, 320, 12); }
      if (tap && s.f === 2) burst(c, 214, 222, 18, 34, 4, -2.6, 2, 2.2);
    },
  },

  /* ------------------------------------------------------------- choose */
  choose: {
    slug: "piquo", en: "to pick out; choose", alt: "a hand choosing one apple from a row of three and lifting it out",
    idle: { frames: 4, fps: 3 },                 // the chosen apple is held up, sparkling
    tap: { frames: 8, hold: [0.45, 0.45, 0.45, 0.2, 0.18, 0.18, 0.18, 0.3] },   // hovers over one, then the other, then picks the middle
    draw(c, s) {
      const tap = s.anim === "tap";
      const apples = [[94, PAL.lime, "apple-g"], [206, PAL.red, "apple-r"], [318, PAL.yolk, "apple-y"]];
      // hand position over the row, and the lift of the middle apple
      const hx = tap ? [94, 318, 206, 206, 206, 206, 206, 206][s.f] : 206;
      const lift = tap ? [0, 0, 0, 0, 30, 70, 100, 100][s.f] : 100 + wave(s) * 4;
      const hy = tap ? [150, 150, 150, 214, 184, 144, 114, 114][s.f] : 114 + wave(s) * 4;
      glaze(c, "table", PAL.wood, 0.3, () => c.ellipse(206, 344, 178, 13, 0, 0, TAU));
      if (lift > 20) glaze(c, "gap", PAL.stone, 0.3, () => c.ellipse(206, 342, 40 - lift * 0.1, 7, 0, 0, TAU));
      apples.forEach(([x, col, p], i) => {
        const y = 296 - (i === 1 ? lift : 0);
        blob(c, p, col, [[x, y - 34], [x + 28, y - 46], [x + 50, y - 16], [x + 40, y + 30], [x + 14, y + 44], [x, y + 38], [x - 14, y + 44], [x - 40, y + 30], [x - 50, y - 16], [x - 28, y - 46]]);
        tube(c, p + "-stem", PAL.bark, [[x, y - 32], [x + 3, y - 58]], 7);
        blob(c, p + "-leaf", PAL.leaf, [[x + 4, y - 50], [x + 26, y - 66], [x + 40, y - 58], [x + 22, y - 44]]);
        ink(c, 3, () => { c.arc(x - 22, y - 6, 18, 3.3, 4.2); }, 0.35);
      });
      // the hand: mitten from above
      const open = tap && s.f <= 3;
      arm(c, 344, -16, [[clamp(hx + 70, 296, 354), hy - 80], [hx + 6, hy - 22]], { sleeve: PAL.plum, width: 28, hand: PAL.skin, r: 22, open });
      if (tap && s.f <= 1) ink(c, 2, () => { c.arc(hx + 46, hy - 72, 10, 3.6, 7.2); c.moveTo(hx + 52, hy - 56); c.lineTo(hx + 50, hy - 50); }, 0.6);   // a wavering "which one?" curl
      // twinkles round the chosen one
      if (lift >= 90) {
        sparkle(c, "spark-a", 140, 150, tap ? 18 : 10 + 8 * Math.abs(wave(s, 1, 0)));
        sparkle(c, "spark-b", 272, 196, tap ? 15 : 8 + 7 * Math.abs(wave(s, 1, 0.25)));
        sparkle(c, "spark-c", 262, 110, tap ? 12 : 6 + 6 * Math.abs(wave(s, 1, 0.5)));
      }
    },
  },

  /* ------------------------------------------------------------- give */
  give: {
    slug: "rib", en: "to give", alt: "Bun holding out a wrapped present to Pip, who reaches for it",
    idle: { frames: 4, fps: 3 },                 // Bun offers; the present bobs
    tap: { frames: 8, fps: 6 },                  // the present passes to Pip, who beams; hearts pop
    draw(c, s) {
      const tap = s.anim === "tap";
      const u = tap ? [0, 0.25, 0.55, 0.85, 1, 1, 1, 1][s.f] : 0;
      const gx = lerp(184, 228, u), base = 272 + (tap ? -Math.sin(Math.PI * u) * 14 : wave(s) * 3);
      const pipHappy = tap && s.f >= 3;
      const B = bust(c, 104, 196, "Bun", { hR: 50, shirt: PAL.lilac, psi: 0.32, expression: "content" });
      const P = bust(c, 298, 196, "Pip", { hR: 50, shirt: PAL.sea, psi: -0.32, expression: pipHappy ? "beaming" : "content", gazeX: -0.5, blink: !tap && s.f === 2 ? 0.08 : 0 });
      // Pip's arm reaches for it (behind the present)
      const [px, py] = P.shoulderL;
      arm(c, px + 8, py, [[gx + 66, py + 34], [gx + 50, base - 26]], { sleeve: PAL.sea, hand: P.skin, part: "pip-arm", width: 22, r: 17, open: !pipHappy });
      gift(c, gx, base, { w: 86, h: 72, paper: PAL.rose, ribbon: PAL.butter });
      // Bun's arm holds it out, then lets go
      const [bx, by] = B.shoulderR, reach = u < 0.6 ? gx - 48 : lerp(gx - 48, 168, (u - 0.6) / 0.4 * (tap && s.f >= 5 ? 1 : 0.6));
      arm(c, bx - 6, by, [[bx + 14, by + 34], [reach, base - 22]], { sleeve: PAL.lilac, hand: B.skin, part: "bun-arm", width: 22, r: 17 });
      if (!tap) heart(c, "heart-a", PAL.rose, 202, 128 + wave(s) * 5, 13);
      if (pipHappy) {
        const k = s.f - 3;
        heart(c, "heart-a", PAL.rose, 202 - k * 4, 128 - k * 14, 13 + k * 2);
        if (k >= 1) heart(c, "heart-b", PAL.pink, 246 + k * 4, 132 - k * 12, 9 + k);
      }
    },
  },

  /* ------------------------------------------------------------- bring */
  bring: {
    slug: "reax", en: "to bring; fetch", alt: "Biscuit walking toward you carrying a parcel to bring it to you",
    idle: { frames: 4, fps: 4 },                 // trotting on the spot toward you
    tap: { frames: 7, fps: 6 },                  // walks up from far away and holds the parcel out to you
    draw(c, s) {
      const tap = s.anim === "tap";
      const k = tap ? [0.5, 0.6, 0.7, 0.8, 0.9, 1.04, 1.02][s.f] : 1;
      const step = tap ? s.f % 2 : s.f % 2, bob = step ? -4 : 0;
      glaze(c, "shadow", PAL.stone, 0.35, () => c.ellipse(200, 346, 110 * k, 12 * k, 0, 0, TAU));
      c.save(); c.translate(200, 346); c.scale(k, k); c.translate(-200, -346);
      // feet, stepping
      ellipse(c, "foot-l", PAL.coffee, 168, 334 - (step ? 0 : 8), 24, 13);
      ellipse(c, "foot-r", PAL.coffee, 232, 334 - (step ? 8 : 0), 24, 13);
      const B = bust(c, 200, 140 + bob, "Biscuit", { hR: 56, shirt: PAL.sky, expression: "content", gazeX: 0 });
      // the parcel, held in front
      const by = 224 + bob + (tap && s.f >= 5 ? -10 : 0);
      rrect(c, "parcel", PAL.tan, 134, by, 132, 96, 6);
      shape(c, "parcel-tape", PAL.cream, () => c.rect(190, by, 20, 96));
      ink(c, 1.6, () => { c.moveTo(144, by + 74); c.lineTo(178, by + 74); c.moveTo(144, by + 84); c.lineTo(170, by + 84); }, 0.5);
      const [lx, ly] = B.shoulderL, [rx, ry] = B.shoulderR;
      arm(c, lx + 6, ly, [[lx - 8, by + 40], [140, by + 56]], { sleeve: PAL.sky, hand: B.skin, part: "arm-l", width: 24, r: 18 });
      arm(c, rx - 6, ry, [[rx + 8, by + 40], [260, by + 56]], { sleeve: PAL.sky, hand: B.skin, part: "arm-r", width: 24, r: 18 });
      c.restore();
      // "coming at you" lines
      if (!tap || s.f < 5) ink(c, 2.2, () => { for (const sg of [-1, 1]) { c.moveTo(200 + sg * 150 * k, 170); c.lineTo(200 + sg * 176 * k, 158); c.moveTo(200 + sg * 156 * k, 220); c.lineTo(200 + sg * 184 * k, 220); c.moveTo(200 + sg * 150 * k, 270); c.lineTo(200 + sg * 176 * k, 282); } }, 0.5);
      else burst(c, 200, 262, 100, 122, 5, -2.5, 1.9, 2.2);
    },
  },

  /* ------------------------------------------------------------- own / have */
  own: {
    slug: "ǫ", en: "to own; to have", alt: "Pip proudly holding up their own key ring, hand on heart",
    idle: { frames: 4, fps: 3 },                 // the keys sway on the ring
    tap: { frames: 6, fps: 7 },                  // a proud jingle: the keys swing and twinkle
    draw(c, s) {
      const tap = s.anim === "tap";
      const sw = tap ? [0.5, -0.45, 0.35, -0.25, 0.12, 0][s.f] : wave(s) * 0.12;
      const B = bust(c, 170, 196, "Pip", { hR: 60, shirt: PAL.butter, expression: tap ? "beaming" : "content", psi: 0.12, tilt: 4 });
      const [lx, ly] = B.shoulderL, [rx, ry] = B.shoulderR;
      arm(c, lx + 8, ly, [[lx + 10, ly + 56], [150, ly + 42]], { sleeve: PAL.butter, hand: B.skin, part: "arm-l", width: 26, r: 19 });
      heart(c, "chest-heart", PAL.rose, 122, ly + 24, 11);
      // the raised hand and the key ring hanging from it
      const hx = 288, hy = 112;
      arm(c, rx - 8, ry, [[rx + 20, ry - 40], [hx, hy]], { sleeve: PAL.butter, hand: B.skin, part: "arm-r", width: 26, r: 21 });
      const ringX = hx + 20, ringY = hy - 6;
      c.save(); c.translate(ringX, ringY); c.rotate(sw); c.scale(1.35, 1.35);
      const key = (p, a, col, len) => {
        c.save(); c.rotate(a);
        tube(c, p + "-shaft", col, [[0, 40], [0, 40 + len]], 9, false);
        poly(c, p + "-bit", col, [[3, 30 + len], [16, 30 + len], [16, 38 + len], [10, 38 + len], [10, 44 + len], [3, 44 + len]]);
        circle(c, p, col, 0, 30, 15);
        inkDot(c, 0, 26, 3.5);
        c.restore();
      };
      key("key-a", 0.42, PAL.brass, 52);
      key("key-b", -0.22, PAL.steel, 60);
      c.save(); c.rotate(0.1); heart(c, "tag", PAL.rose, 0, 46, 14); c.restore();
      ink(c, 3.2, () => c.ellipse(0, 12, 14, 16, 0, 0, TAU), 0.9);
      c.restore();
      if (tap && s.f <= 3) { burst(c, ringX + 10, ringY + 80, 84, 102, 4, -0.7, 1.4, 2.2); sparkle(c, "spark-a", ringX + 50, ringY - 10, 13); sparkle(c, "spark-b", ringX + 58, ringY + 120, 10); }
    },
  },

  /* ------------------------------------------------------------- need */
  need: {
    slug: "ṙiiynii", en: "to need", alt: "a wilting flower in a dry pot leaning toward a watering can, needing water",
    idle: { frames: 4, hold: [1.2, 0.4, 0.4, 0.4] },   // droops; a leaf reaches for the can
    tap: { frames: 8, fps: 6 },                       // the can tips and waters it: the flower perks up
    draw(c, s) {
      const tap = s.anim === "tap";
      const d = tap ? [1, 1, 0.85, 0.6, 0.35, 0.1, 0, 0][s.f] : 1;          // droop
      const reach = tap ? 0 : [0, 6, 10, 6][s.f];
      const tip = tap ? [0, 0.3, 0.55, 0.55, 0.55, 0.4, 0.15, 0][s.f] : 0;
      glaze(c, "floor", PAL.wood, 0.28, () => c.ellipse(210, 346, 172, 12, 0, 0, TAU));
      // the watering can, just out of reach
      const spout = wateringCan(c, 300 - tip * 20, 344 - tip * 170, { tip, colour: PAL.teal });
      if (tip > 0) { const [hx, hy] = spout.handle; arm(c, 396, 40, [[hx + 50, hy - 30], [hx + 4, hy - 4]], { sleeve: PAL.peach, width: 24, hand: PAL.skin, r: 17 }); }
      // water from the spout on tap
      if (tip > 0.4) for (let i = 0; i < 5; i++) {
        const wy = spout[1] + 16 + ((i * 19 + s.f * 11) % Math.max(20, 250 - spout[1]));
        { const dx = spout[0] - 4 - (i % 3) * 9; blob(c, "drop" + i, PAL.sky, [[dx, wy - 12], [dx + 7, wy + 3], [dx, wy + 9], [dx - 7, wy + 3]], 1); }
      }
      // the plant: stem bends from upright (d 0) to drooping toward the can (d 1)
      const bx = 126, by = 268;
      const top = [lerp(bx, 196, d), lerp(122, 196, d)], mid = [lerp(bx + 2, bx + 30, d), lerp(196, 170, d)];
      tube(c, "stem", PAL.green, [[bx, by], mid, top], 10);
      const leaf = (p, x, y, a, len) => { c.save(); c.translate(x, y); c.rotate(a); blob(c, p, PAL.leaf, [[0, 0], [len * 0.45, -12], [len, 0], [len * 0.45, 12]]); c.restore(); };
      leaf("leaf-l", bx + 2, 234 - (1 - d) * 4, lerp(-2.6, -2.1 - 0.9, d) + (d > 0.5 ? 0.9 : 0), 46);
      leaf("leaf-r", mid[0], mid[1] + 10, lerp(-0.5, 0.15, d) - reach * 0.02, 50 + reach);
      // flower head: hangs its face down when drooping
      const fa = lerp(0, 1.9, d);
      c.save(); c.translate(top[0], top[1]); c.rotate(fa);
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; ellipse(c, "petals", PAL.butter, Math.cos(a) * 22, -18 + Math.sin(a) * 22, 14, 14); }
      circle(c, "flower-eye", PAL.carrot, 0, -18, 14);
      c.restore();
      // pot with dry, cracked soil
      shape(c, "pot", PAL.tomato, () => { c.moveTo(80, 276); c.lineTo(172, 276); c.lineTo(160, 344); c.lineTo(92, 344); c.closePath(); });
      rrect(c, "pot-rim", PAL.carrot, 72, 262, 108, 22, 5);
      ellipse(c, "soil", PAL.caramel, 126, 264, 46, 6);
      if (!tap || s.f < 3) {
        ink(c, 1.6, () => { c.moveTo(100, 264); c.lineTo(110, 262); c.lineTo(114, 266); c.moveTo(138, 262); c.lineTo(146, 266); c.lineTo(156, 264); }, 0.7);
        // a worried droplet over the drooping flower
        blob(c, "sweat", PAL.sky, [[226, 150], [232, 166], [226, 172], [220, 166]], 1);
      } else if (s.f >= 6) { sparkle(c, "spark-a", 76, 140, 14); sparkle(c, "spark-b", 178, 96, 11); }
    },
  },
};
