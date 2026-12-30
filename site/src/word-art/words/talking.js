/* word-art/words/talking.js — picture-dictionary drawings, theme "talking".
   Contract: ../README.md. Each key is a drawing id (English, kebab-case). */

import { PAL, INK, TAU, shape, blob, ellipse, circle, rrect, poly, tube, glaze, ink, inkLine, inkDot, hatch, burst, scribble, head, wave, rng, lerp, clamp, wobblyRing, blobPath, curvePath } from "../kit.js";
import { bust, arm, mitt } from "../motifs/cast.js";
import { mouthAt, talkMouth, bubble, qmark, bang, heart, sweat, twinkle, phone, plane, soundArcs, swish, openHand, armOpen, arrow, crookHand, pinchHand, pinchGap, stopwatch, dashes } from "../motifs/talking.js";

export default {
  speak: {
    slug: "ospii", en: "to speak, to talk", alt: "Pip talking, mouth open, with a speech bubble full of scribbled words",
    idle: { frames: 4, fps: 4 },                      // the mouth opens and closes
    tap: { frames: 6, fps: 7 },                       // a new bubble puffs out and swells
    draw(c, s) {
      const who = "Pip", x = 132, y = 222, hR = 64, psi = 0.42;
      bust(c, x, y, who, { hR, psi, shirt: PAL.teal });
      const open = s.anim === "idle" ? [0.95, 0.35, 0.75, 0.05][s.f] : [0.2, 0.9, 1, 0.8, 0.6, 0.9][s.f];
      talkMouth(c, who, x, y, hR, open, psi);
      const [mx, my] = mouthAt(who, x, y, hR, psi);
      const g = s.anim === "tap" ? [0.35, 0.6, 0.85, 1.08, 1.02, 1][s.f] : 1;
      const bx = 280, by = 112, rx = 88 * g, ry = 66 * g;
      bubble(c, "bubble", bx, by, rx, ry, mx + 22, my - 10, { seed: 5, tailW: 0.22 });
      if (g > 0.7) scribble(c, bx - rx * 0.62, by - ry * 0.38, rx * 1.24, 3, 21 * g, 11, 2.2);
      if (s.anim === "tap" && s.f === 3) burst(c, bx, by, rx + 8, rx + 24, 7, -2.9, 2.6, 2.4);
      if (open > 0.3) soundArcs(c, mx + 6, my, -0.25, 2, 22, 11, 0.5, 2.2);
    },
  },

  tell: {
    slug: "thilnn", en: "to tell, to inform", alt: "Mabel telling Ollie something; Ollie listens and an exclamation mark pops up",
    idle: { frames: 4, fps: 4 },                      // Mabel talks, Ollie nods along
    tap: { frames: 7, fps: 7 },                       // the news lands: "!" pops, Ollie lights up
    draw(c, s) {
      const tap = s.anim === "tap";
      // the listener first, so the teller's shoulder overlaps
      const lx = 292, ly = 222, lR = 56;
      const nod = tap ? 0 : [0, 7, 0, 7][s.f];
      const lit = tap && s.f >= 2;
      bust(c, lx, ly, "Ollie", { hR: lR, psi: -0.45, tilt: nod, shirt: PAL.butter, expression: lit ? "beaming" : "content" });
      const tx = 112, ty = 212, tR = 56, tp = 0.5;
      bust(c, tx, ty, "Mabel", { hR: tR, psi: tp, shirt: PAL.rose });
      const open = tap ? [0.9, 0.6, 0.1, 0.1, 0, 0, 0][s.f] : [0.9, 0.3, 0.7, 0.1][s.f];
      talkMouth(c, "Mabel", tx, ty, tR, open, tp);
      const [mx, my] = mouthAt("Mabel", tx, ty, tR, tp);
      // the told thing: a little bubble from Mabel's mouth toward Ollie
      bubble(c, "bubble", 200, 108, 56, 40, mx + 10, my - 12, { seed: 8, tailW: 0.28 });
      scribble(c, 166, 96, 68, 2, 20, 21, 2.2);
      soundArcs(c, mx + 8, my + 2, 0, 3, 16, 10, 0.45, 2.2);
      // the "!" over the listener
      const k = tap ? [0, 0.5, 1.25, 1.1, 1, 1, 1][s.f] : 1;
      if (k > 0) bang(c, "bang", 330, 100 - (k - 1) * 10, 80 * k, PAL.red, 0.18);
      if (tap && (s.f === 2 || s.f === 3)) burst(c, 330, 100, 52, 70, 7, -2.6, 2.4, 2.4);
    },
  },

  ask: {
    slug: "ṙinnw", en: "to ask, to inquire", alt: "Bun raising a hand to ask, a big question mark beside her",
    idle: { frames: 4, hold: [1.2, 0.22, 0.22, 0.22] },  // waits, then the hand waggles
    tap: { frames: 6, fps: 7 },                          // stretches up, the "?" bounces
    draw(c, s) {
      const tap = s.anim === "tap";
      const x = 178, y = 232, hR = 58;
      const reach = tap ? [0, 10, 18, 18, 10, 0][s.f] : 0;
      const g = bust(c, x, y, "Bun", { hR, shirt: PAL.lilac, expression: tap && s.f >= 1 && s.f <= 4 ? "resolute" : "content", tilt: -4 });
      const [sx, sy] = g.shoulderR, wag = tap ? 0 : [0, -0.18, 0.12, -0.08][s.f];
      const ex = sx + 34, ey = sy - 96 - reach * 0.4;
      const wx = ex + 22 + Math.sin(wag) * 50, wy = ey - 72 - reach;
      armOpen(c, sx - 8, sy, [[ex, ey], [wx, wy]], { sleeve: PAL.lilac, hand: g.skin, r: 20, angle: -1.45 + wag, thumb: 1 });
      if (!tap && s.f > 0) swish(c, wx, wy + 18, 46, -2.4, -1.9, 2, 10);
      const b = tap ? [0, -16, -30, -10, 4, 0][s.f] : [0, 0, -3, 0][s.f];
      qmark(c, "qmark", 74, 112 + b, 118, PAL.orange, -0.12);
      if (tap && s.f >= 2 && s.f <= 3) burst(c, 74, 108 + b, 72, 90, 6, -2.8, 2.3, 2.4);
    },
  },

  hi: {
    slug: "óhó", en: "hey!, hi!", alt: "Ollie beaming and waving hello",
    idle: { frames: 4, fps: 4 },                      // the hand waves back and forth
    tap: { frames: 6, fps: 8 },                       // a big excited wave with a hop
    draw(c, s) {
      const tap = s.anim === "tap";
      const hop = tap ? [0, -14, -22, -14, -4, 0][s.f] : 0;
      const x = 168, y = 232 + hop, hR = 62;
      const g = bust(c, x, y, "Ollie", { hR, shirt: PAL.orange, expression: "beaming", tilt: tap ? 0 : [-3, 0, 3, 0][s.f] });
      const [sx, sy] = g.shoulderR;
      const sw = tap ? [-0.5, 0.5, -0.5, 0.5, -0.4, -0.2][s.f] : [-0.3, 0, 0.3, 0][s.f];
      const ex = sx + 30, ey = sy - 70;
      const wx = ex + Math.sin(sw) * 92, wy = ey - Math.cos(sw) * 92;
      armOpen(c, sx - 8, sy, [[ex, ey], [wx, wy]], { sleeve: PAL.orange, hand: g.skin, r: 23, angle: -Math.PI / 2 + sw * 1.2, thumb: 1 });
      // motion arcs either side of the hand
      swish(c, ex, ey, 128, -1.95 + Math.min(sw, 0) - 0.05, -1.75 + Math.min(sw, 0), 2, 12);
      swish(c, ex, ey, 128, -1.15 + Math.max(sw, 0), -0.95 + Math.max(sw, 0) + 0.05, 2, 12);
      if (tap) burst(c, wx, wy, 38, 54, 5, -2.6, 2.2, 2.2);
    },
  },

  come: {
    slug: "meirei", en: "come!, come here!", alt: "Mabel holding out a hand, palm up, crooking a finger to beckon you closer",
    idle: { frames: 4, fps: 4 },                      // the finger crooks and straightens
    tap: { frames: 6, fps: 6 },                       // a bigger, keener beckon, leaning in
    draw(c, s) {
      const tap = s.anim === "tap";
      const lean = tap ? [0, -8, -14, -14, -8, 0][s.f] : 0;
      const x = 270 + lean, y = 206, hR = 64;
      const g = bust(c, x, y, "Mabel", { hR, psi: -0.35, shirt: PAL.leaf, expression: tap ? "beaming" : "content", tilt: tap ? -6 : -3 });
      const [sx, sy] = g.shoulderL;
      const curl = tap ? [0.4, 0.8, 1.2, 0.8, 1.2, 0.5][s.f] : [0.4, 0.75, 1.1, 0.75][s.f];
      const wx = 118 + lean * 1.4, wy = 262;
      tube(c, "arm", PAL.leaf, [[sx + 12, sy], [sx - 46, sy + 14], [wx, wy]], 28);
      crookHand(c, wx, wy, curl, -1, { r: 33, colour: g.skin });
      // the pull: a curved arrow sweeping in toward Mabel
      arrow(c, [[40, 196], [70, 132], [130, 104], [192, 122]], { width: 3, head: 15 });
      if (curl > 0.6) swish(c, wx - 44, wy - 18, 34, Math.PI * 0.95, Math.PI * 1.45, 2, 10, 2.2);
    },
  },

  promise: {
    slug: "barhaamss", en: "to promise, to give one\u2019s word", alt: "two hands hooked together in a pinky promise under a small heart",
    idle: { frames: 4, fps: 3 },                      // the heart beats
    tap: { frames: 6, fps: 7 },                       // the hooked hands shake on it
    draw(c, s) {
      const tap = s.anim === "tap";
      const dy = tap ? [0, -16, 12, -12, 6, 0][s.f] : 0;
      const L = { x: 142, y: 252 + dy, col: "hsl(345 58% 78%)", sleeve: PAL.sky };     // Bun
      const R = { x: 258, y: 252 + dy, col: "hsl(28 46% 58%)", sleeve: PAL.butter };   // Pip
      tube(c, "sleeveL", L.sleeve, [[34, 392], [82, 330], [L.x - 22, L.y + 30]], 56);
      tube(c, "sleeveR", R.sleeve, [[366, 392], [318, 330], [R.x + 22, R.y + 30]], 56);
      // the left pinky reaches across and hooks down; the right pinky hooks up into it
      tube(c, "pinkyL", L.col, [[L.x + 20, L.y + 22], [L.x + 52, L.y + 18], [L.x + 66, L.y + 34], [L.x + 54, L.y + 46]], 17);
      const fist = (part, f, flip) => {
        shape(c, part, f.col, () => c.ellipse(f.x, f.y, 44, 40, flip * 0.15, 0, TAU));
        shape(c, part + "-thumb", f.col, () => c.ellipse(f.x + flip * 12, f.y - 30, 26, 13, flip * 0.25, 0, TAU));
        ink(c, 2, () => { for (let k = 0; k < 3; k++) { const yy = f.y - 12 + k * 14; c.moveTo(f.x + flip * 4, yy); c.quadraticCurveTo(f.x + flip * 22, yy - 4, f.x + flip * 36, yy + 2); } }, 0.7);
      };
      fist("fistL", L, 1);
      fist("fistR", R, -1);
      tube(c, "pinkyR", R.col, [[R.x - 20, R.y + 30], [R.x - 50, R.y + 34], [R.x - 66, R.y + 22], [R.x - 58, R.y + 10]], 17);
      tube(c, "pinkyL-tip", L.col, [[L.x + 62, L.y + 38], [L.x + 54, L.y + 46]], 17);
      // the heart above
      const hr = tap ? [42, 44, 50, 54, 50, 44][s.f] : [42, 46, 42, 39][s.f];
      heart(c, "heart", 200, 128 + dy * 0.3, hr, PAL.rose);
      if (tap && s.f >= 2 && s.f <= 4) burst(c, 200, 124, hr + 14, hr + 30, 7, -3.0, 2.9, 2.4);
      if (!tap) { twinkle(c, 128, 110, 10); twinkle(c, 278, 150, 8); }
    },
  },

  apologies: {
    slug: "paayiis-1", en: "apologies!", alt: "Bun bowing sheepishly, a hand behind the head and a sweat drop",
    idle: { frames: 4, hold: [0.9, 0.3, 0.9, 0.3] },  // bobs in a small bow
    tap: { frames: 6, fps: 6 },                       // a deep bow and back up
    draw(c, s) {
      const tap = s.anim === "tap";
      const bow = tap ? [0.12, 0.2, 0.27, 0.27, 0.2, 0.12][s.f] : [0.12, 0.17, 0.12, 0.17][s.f];
      const x = 180, y = 206, hR = 64, psi = 0.38;
      c.save(); c.translate(190, 372); c.rotate(bow); c.translate(-190, -372);
      const g = bust(c, x, y, "Bun", { hR, psi, shirt: PAL.sky, expression: "resigned", tilt: 6 });
      // sheepish brows, up in the middle, on the turned face
      const fx = x + Math.sin(psi) * hR * 1.08;
      ink(c, 4, () => { c.moveTo(fx - 40, y - 36); c.lineTo(fx - 18, y - 44); c.moveTo(fx + 10, y - 46); c.lineTo(fx + 30, y - 40); }, 0.9);
      // a hand rubbing the back of the head
      const [sx, sy] = g.shoulderL;
      armOpen(c, sx + 10, sy, [[sx - 34, sy - 60], [x - 78, y - 26]], { sleeve: PAL.sky, hand: g.skin, r: 22, angle: -0.75, thumb: -1, spread: 0.35 });
      sweat(c, "sweat", x + 98, y - 70 + (tap ? 0 : [0, 5, 10, 5][s.f]), 11);
      c.restore();
    },
  },

  welcome: {
    slug: "ṙelkmlkm", en: "you\u2019re welcome", alt: "Pip smiling warmly, one hand on the heart and the other held out, palm up",
    idle: { frames: 4, hold: [1.4, 0.12, 0.5, 0.5] },  // a blink, a twinkle
    tap: { frames: 6, fps: 6 },                       // a gracious nod; a little heart floats up from the palm
    draw(c, s) {
      const tap = s.anim === "tap";
      const nod = tap ? [0, 6, 10, 6, 2, 0][s.f] : 0;
      const x = 162, y = 206 + nod * 0.8, hR = 62;
      const g = bust(c, x, y, "Pip", { hR, shirt: PAL.sage, expression: "beaming", tilt: 4 + nod, blink: !tap && s.f === 1 ? 0.08 : 0 });
      const [lx, ly] = g.shoulderL, [rx, ry] = g.shoulderR;
      // the hand over the heart, flat on the chest
      armOpen(c, lx + 8, ly, [[lx + 4, ly + 70], [x - 26, g.chestY + 44]], { sleeve: PAL.sage, hand: g.skin, r: 23, angle: -0.35, thumb: 1, spread: 0.12, splay: 0.55, thumbA: 0.9 });
      // the other held out, palm up, offering
      const px = rx + 72, py = ry - 2;
      armOpen(c, rx - 10, ry, [[rx + 28, ry + 40], [px, py]], { sleeve: PAL.sage, hand: g.skin, r: 25, angle: -0.55, thumb: 1, splay: 0.45, spread: 0.35, thumbA: 1.0 });
      const u = tap ? s.f : 0;
      heart(c, "heart", px + 14 + u * 2, py - 44 - u * 15, 15 + u * 1.5, PAL.rose);
      if (!tap) { twinkle(c, px - 18, py - 66, s.f === 2 ? 12 : 8); twinkle(c, px + 42, py - 80, s.f === 3 ? 12 : 7); }
    },
  },

  narrate: {
    slug: "réréyx", en: "to narrate, to tell a story", alt: "an open storybook with a little castle, moon and stars rising out of its pages",
    idle: { frames: 4, fps: 3 },                      // the story floats and the stars twinkle
    tap: { frames: 7, fps: 8 },                       // a page turns
    draw(c, s) {
      const tap = s.anim === "tap";
      const bob = tap ? 0 : [0, -4, -7, -4][s.f];
      // the magic rising from the spine: a soft glow and a few sparks
      glaze(c, "glow", PAL.lilac, 0.5, () => { c.moveTo(186, 286); c.bezierCurveTo(150, 250, 110, 230, 96, 206); c.lineTo(304, 206); c.bezierCurveTo(290, 230, 250, 250, 214, 286); c.closePath(); });
      const sp = s.anim === "idle" ? s.f : 0;
      for (const [gx, gy, k] of [[160, 244, 0], [236, 236, 1], [198, 222, 2]]) inkDot(c, gx + (k - 1) * 2 * sp, gy - ((sp + k) % 4) * 5, 2.6, 0.7);
      // the story: a hill, a castle, the moon
      const sy = 172 + bob;
      shape(c, "hill", PAL.leaf, () => { c.moveTo(100, sy + 34); c.bezierCurveTo(130, sy - 20, 270, sy - 20, 300, sy + 34); c.closePath(); });
      shape(c, "castle", PAL.grey, () => { c.rect(170, sy - 56, 60, 62); c.rect(158, sy - 82, 24, 88); c.rect(218, sy - 82, 24, 88); });
      poly(c, "roofL", PAL.red, [[152, sy - 80], [170, sy - 120], [188, sy - 80]]);
      poly(c, "roofR", PAL.red, [[212, sy - 80], [230, sy - 120], [248, sy - 80]]);
      shape(c, "door", PAL.bark, () => { c.moveTo(188, sy + 6); c.lineTo(188, sy - 18); c.arc(200, sy - 18, 12, Math.PI, 0); c.lineTo(212, sy + 6); c.closePath(); });
      tube(c, "pole", PAL.stone, [[230, sy - 120], [230, sy - 142]], 3);
      poly(c, "flag", PAL.yolk, [[231, sy - 142], [254, sy - 136 + (s.anim === "idle" ? [0, 3, 0, -3][s.f] : 0)], [231, sy - 129]]);
      ink(c, 2, () => { for (const wx of [170, 230]) { c.moveTo(wx, sy - 58); c.lineTo(wx, sy - 46); } }, 0.8);
      const my = 88 + bob * 0.5;
      shape(c, "moon", PAL.butter, () => { c.arc(314, my, 28, -0.9, 0.9, true); c.arc(338, my, 22.9, 1.86, TAU - 1.86, false); c.closePath(); });
      const tw = s.anim === "idle" ? s.f % 2 : 0;
      twinkle(c, 92, 100, tw ? 8 : 12); twinkle(c, 130, 60 + bob, tw ? 11 : 7); twinkle(c, 276, 136, tw ? 7 : 10);
      // the open book
      shape(c, "cover", PAL.red, () => { c.moveTo(52, 286); c.quadraticCurveTo(126, 268, 200, 290); c.quadraticCurveTo(274, 268, 348, 286); c.lineTo(352, 346); c.quadraticCurveTo(276, 330, 200, 352); c.quadraticCurveTo(124, 330, 48, 346); c.closePath(); });
      shape(c, "pageL", PAL.cream, () => { c.moveTo(64, 276); c.quadraticCurveTo(132, 254, 200, 280); c.lineTo(200, 340); c.quadraticCurveTo(132, 316, 62, 334); c.closePath(); });
      shape(c, "pageR", PAL.cream, () => { c.moveTo(200, 280); c.quadraticCurveTo(268, 254, 336, 276); c.lineTo(338, 334); c.quadraticCurveTo(268, 316, 200, 340); c.closePath(); });
      ink(c, 1.6, () => { for (let k = 0; k < 4; k++) { const yy = 290 + k * 11; c.moveTo(82, yy - 6 + k * 0.5); c.quadraticCurveTo(132, yy - 16, 186, yy + 2); c.moveTo(214, yy + 2); c.quadraticCurveTo(268, yy - 16, 318, yy - 6 + k * 0.5); } }, 0.45);
      inkLine(c, [[200, 282], [200, 340]], 2, 0.7);
      if (tap && s.f > 0 && s.f < 6) {
        // a page lifting off the right and laying over to the left
        const th = (s.f / 6) * Math.PI, w = Math.cos(th) * 136, lift = Math.sin(th) * 46;
        shape(c, "flip", PAL.milk, () => { c.moveTo(200, 280); c.quadraticCurveTo(200 + w * 0.5, 262 - lift, 200 + w, 276 - lift * 0.6); c.lineTo(200 + w * 1.01, 334 - lift * 0.6); c.quadraticCurveTo(200 + w * 0.5, 318 - lift, 200, 340); c.closePath(); });
        if (s.f === 3) swish(c, 200, 300, 70, -2.2, -0.9, 2, 12);
      }
    },
  },

  send: {
    slug: "bessts", en: "to send a message, to text", alt: "a phone with a chat on its screen, a paper plane message flying off it",
    idle: { frames: 4, fps: 4 },                      // the paper plane bobs along its trail
    tap: { frames: 7, fps: 8 },                       // whoosh: it shoots off, a new one sets out
    draw(c, s) {
      const tap = s.anim === "tap";
      phone(c, 128, 246, 128, 222, -0.14, { body: PAL.navy, screen: PAL.sky, onScreen: (c, w, h) => {
        rrect(c, "chat1", PAL.white, -w * 0.32, -h * 0.3, w * 0.5, 30, 10);
        scribble(c, -w * 0.25, -h * 0.3 + 15, w * 0.34, 1, 10, 31, 1.6);
        rrect(c, "chat2", PAL.butter, -w * 0.12, -h * 0.08, w * 0.46, 30, 10);
        scribble(c, -w * 0.05, -h * 0.08 + 15, w * 0.3, 1, 10, 32, 1.6);
        const sent = tap && s.f >= 3;
        rrect(c, "chat3", sent ? PAL.mint : PAL.white, -w * 0.32, h * 0.14, w * 0.62, 30, 10);
        if (sent) ink(c, 3, () => { c.moveTo(-w * 0.1, h * 0.14 + 15); c.lineTo(-w * 0.02, h * 0.14 + 23); c.lineTo(w * 0.14, h * 0.14 + 7); });
        else scribble(c, -w * 0.25, h * 0.14 + 15, w * 0.42, 1, 10, 33, 1.6);
      } });
      // the trail and the plane
      const P = [[166, 132], [204, 82], [262, 70], [298, 104], [258, 132], [270, 96], [330, 64]];
      const idleK = [0, 1, 2, 1][s.f];
      let px, py, rot, size = 92, show = true;
      if (!tap) { px = 318 + idleK * 4; py = 74 - idleK * 5; rot = -0.45 + idleK * 0.05; }
      else {
        const T = [[318, 74, -0.45], [342, 52, -0.55], [362, 36, -0.6], null, [186, 130, -0.9], [262, 92, -0.6], [306, 80, -0.45]][s.f];
        if (!T) show = false; else [px, py, rot] = T;
        if (s.f === 4) size = 56; if (s.f === 5) size = 76;
      }
      const upto = !tap ? P.length : [7, 7, 7, 0, 2, 5, 7][s.f];
      if (upto >= 2) dashes(c, P.slice(0, upto), 10, 9, 2.2, 0.7);
      if (show) plane(c, "plane", px, py, size, rot, PAL.cream);
      if (tap && (s.f === 1 || s.f === 2)) ink(c, 2.6, () => { for (let k = 0; k < 3; k++) { const ox = px - 70 - k * 6, oy = py + 30 + k * 16; c.moveTo(ox, oy); c.lineTo(ox - 36, oy + 24); } }, 0.8);
      if (tap && s.f === 3) burst(c, 352, 44, 8, 22, 6, 0, TAU, 2.4);
    },
  },

  "reach-out": {
    slug: "ṙiitso", en: "to reach out, to make contact", alt: "Biscuit stretching an open hand out toward Mabel, who has her back half turned",
    idle: { frames: 4, hold: [0.8, 0.5, 0.8, 0.5] },  // the hand stretches a little further, and back
    tap: { frames: 7, fps: 6 },                       // Mabel turns round, smiling, and the hands meet
    draw(c, s) {
      const tap = s.anim === "tap";
      const turn = tap ? [0, 0.25, 0.6, 1, 1, 1, 1][s.f] : 0;
      // Mabel, further off and turned away, then turning back
      const mx = 314, my = 246, mR = 38, mpsi = lerp(0.85, -0.45, turn);
      const gm = bust(c, mx, my, "Mabel", { hR: mR, psi: mpsi, shirt: PAL.butter, expression: turn > 0.5 ? "beaming" : "neutral", gazeX: turn > 0.5 ? -1 : 0.6 });
      if (turn >= 1) {
        const [ax, ay] = gm.shoulderL, k = s.f >= 4 ? 1 : 0.6;
        armOpen(c, ax + 10, ay, [[ax - 18, ay - 4], [ax - 30 * k - 6, ay - 24]], { sleeve: PAL.butter, hand: gm.skin, r: 18, angle: Math.PI + 0.35, thumb: -1, splay: 0.4, spread: 0.3 });
      }
      // Biscuit reaching
      const bx = 96, by = 222, bR = 50;
      const g = bust(c, bx, by, "Biscuit", { hR: bR, psi: 0.25, shirt: PAL.blue, expression: turn > 0.5 ? "beaming" : "content" });
      const st = tap ? (turn >= 1 ? 1 : 0.5) : [0, 0.5, 1, 0.5][s.f] * 0.6;
      const [sx, sy] = g.shoulderR;
      const hx = 218 + st * 12, hy = 240 - st * 4;
      armOpen(c, sx - 12, sy, [[sx + 22, sy - 12], [hx, hy]], { sleeve: PAL.blue, hand: g.skin, r: 23, angle: -0.12, thumb: -1, splay: 0.5, spread: 0.45, thumbA: 0.55 });
      if (!tap || turn < 1) swish(c, hx + 6, hy - 4, 44, -0.6, 0.2, 2, 10, 2);
      if (tap && s.f >= 4) { twinkle(c, 256, 190, s.f === 4 ? 16 : 11); twinkle(c, 280, 160, 7); }
    },
  },

  news: {
    slug: "riųs", en: "news", alt: "a folded newspaper with a bold scribbled headline, a little picture and columns of print",
    idle: { frames: 4, hold: [1.4, 0.25, 0.25, 0.25] },   // the corner flutters
    tap: { frames: 6, fps: 8 },                           // hot off the press: it jolts, with a stop-press burst
    draw(c, s) {
      const tap = s.anim === "tap";
      const jolt = tap ? [0, -0.06, 0.05, -0.03, 0.015, 0][s.f] : 0, hop = tap ? [0, -14, -6, -10, -3, 0][s.f] : 0;
      c.save(); c.translate(200, 210 + hop); c.rotate(-0.06 + jolt); c.translate(-200, -210);
      // the inside sheets peeking out, then the front page
      poly(c, "sheet", PAL.grey, [[86, 74], [330, 82], [324, 348], [80, 340]]);
      const curl = tap ? 0 : [0, 12, 22, 12][s.f];
      shape(c, "page", PAL.milk, () => { c.moveTo(72, 64); c.lineTo(318, 64); c.lineTo(318, 332 - curl); c.lineTo(318 - curl * 1.2, 336); c.lineTo(72, 336); c.closePath(); });
      if (curl) poly(c, "corner", PAL.cream, [[318, 332 - curl], [318 - curl * 1.2, 336], [318 - curl * 1.4, 332 - curl * 1.2]]);
      // masthead and headline
      ink(c, 2.4, () => { c.moveTo(88, 96); c.lineTo(302, 96); c.moveTo(88, 102); c.lineTo(302, 102); });
      scribble(c, 118, 82, 156, 1, 10, 41, 3.4);
      scribble(c, 92, 124, 206, 2, 18, 42, 4.8);
      // the picture
      rrect(c, "photo", PAL.sky, 92, 172, 104, 82, 3);
      shape(c, "photo-hill", PAL.leaf, () => { c.moveTo(92, 254); c.quadraticCurveTo(130, 212, 196, 238); c.lineTo(196, 254); c.closePath(); });
      circle(c, "photo-sun", PAL.yolk, 168, 196, 12);
      // the columns
      scribble(c, 210, 176, 90, 6, 14, 43, 1.6);
      scribble(c, 92, 274, 96, 3, 14, 44, 1.6);
      scribble(c, 210, 274, 90, 3, 14, 45, 1.6);
      inkLine(c, [[202, 172], [202, 318]], 1.2, 0.5);
      c.restore();
      if (tap && s.f >= 1 && s.f <= 3) burst(c, 200, 200 + hop, 172, 194, 10, -2.9, 2.6, 2.6);
    },
  },

  rewind: {
    slug: "ṙiwiį", en: "rewind; wait, let me back up", alt: "a cassette tape winding backwards under a big curved back-arrow",
    idle: { frames: 4, fps: 4 },                      // the reels turn slowly backwards
    tap: { frames: 7, fps: 10 },                      // they spin back fast
    draw(c, s) {
      const tap = s.anim === "tap";
      const spin = tap ? -(s.f / s.n) * TAU * (1 / 3) * 4 : -(s.f / s.n) * (TAU / 6);
      // the big back-arrow over the top
      const bw = tap && s.f % 2 ? 4.6 : 3.6;
      arrow(c, [[300, 132], [278, 82], [200, 60], [122, 82], [100, 126]], { width: bw, head: 22 });
      // the cassette
      rrect(c, "cassette", PAL.teal, 52, 144, 296, 192, 16);
      poly(c, "cassette-foot", PAL.sea, [[108, 336], [126, 292], [274, 292], [292, 336]]);
      rrect(c, "label", PAL.cream, 74, 160, 252, 118, 10);
      // the rewind sign and scribbled title on the label
      poly(c, "rw1", PAL.red, [[86, 182], [110, 170], [110, 194]]);
      poly(c, "rw2", PAL.red, [[106, 182], [130, 170], [130, 194]]);
      scribble(c, 144, 184, 160, 1, 10, 51, 2);
      // the window and reels
      rrect(c, "window", PAL.slate, 118, 210, 164, 56, 22);
      for (const [rx, tr] of [[154, 30], [246, 20]]) {
        circle(c, "tape" + rx, PAL.coffee, rx, 238, tr);
        circle(c, "hub" + rx, PAL.white, rx, 238, 15);
        ink(c, 2.4, () => { for (let k = 0; k < 6; k++) { const a = spin + k * TAU / 6; c.moveTo(rx + Math.cos(a) * 7, 238 + Math.sin(a) * 7); c.lineTo(rx + Math.cos(a) * 13, 238 + Math.sin(a) * 13); } });
      }
      for (const hx of [150, 250]) inkDot(c, hx, 314, 5, 0.8);
      if (tap) for (const rx of [154, 246]) swish(c, rx, 238, 34, -0.4 + s.f, -1.6 + s.f, 1, 8, 2.2);
    },
  },

  "real-quick": {
    slug: "ṙilqui", en: "real quick, just briefly", alt: "Ollie holding up a tiny pinch beside a stopwatch with only a sliver of time marked",
    idle: { frames: 4, hold: [1.0, 0.3, 1.0, 0.3] },   // the stopwatch hand ticks inside its sliver
    tap: { frames: 5, fps: 8 },                        // zip: the hand flicks through the sliver
    draw(c, s) {
      const tap = s.anim === "tap";
      const x = 140, y = 232, hR = 60;
      const g = bust(c, x, y, "Ollie", { hR, shirt: PAL.peach, expression: "content", gazeX: 0.6, tilt: -4 });
      const [sx, sy] = g.shoulderR;
      const gap = tap ? [10, 5, 2, 5, 10][s.f] : 10;
      tube(c, "arm", PAL.peach, [[sx - 10, sy], [sx + 34, sy - 40], [sx + 52, sy - 90]], 24);
      pinchHand(c, sx + 56, sy - 108, gap, { r: 32, colour: g.skin });
      // little "tiny" ticks either side of the gap
      const [gx, gy] = pinchGap(sx + 56, sy - 108, 32);
      ink(c, 2, () => { c.moveTo(gx - 20, gy - 14); c.lineTo(gx - 10, gy - 7); c.moveTo(gx - 20, gy + 14); c.lineTo(gx - 10, gy + 7); }, 0.8);
      const hand = tap ? [0, 0.25, 0.5, 0.25, 0.1][s.f] : [0.12, 0.2, 0.12, 0.2][s.f] * 1.4;
      stopwatch(c, 304, 112, 52, hand, [0, 0.55]);
      if (tap && s.f >= 1 && s.f <= 3) swish(c, 304, 112, 62, -1.9, -1.0, 2, 10, 2.4);
    },
  },
};
