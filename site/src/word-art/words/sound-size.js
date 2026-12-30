/* word-art/words/sound-size.js — picture-dictionary drawings, theme "sound-size".
   Contract: ../README.md. Each key is a drawing id (English, kebab-case). */

import { PAL, INK, TAU, shape, blob, ellipse, circle, rrect, poly, tube, glaze, ink, inkLine, inkDot, hatch, burst, scribble, head, wave, rng, lerp, clamp, wobblyRing, blobPath, curvePath } from "../kit.js";
import { bust, arm, mitt } from "../motifs/cast.js";
import { mouthAt, note, notePair, soundArcs, zig, spikes, pointer, pointArm, stander, pumpkin } from "../motifs/sound-size.js";

const ROSE_DEEP = "#B4545E";   // an open mouth (washed, not graphite)

/** An open singing/calling mouth at (x, y): a dark-rose oval with a tongue. */
function openMouth(c, x, y, rx, ry) {
  ellipse(c, "mouth", ROSE_DEEP, x, y, rx, ry);
  ellipse(c, "tongue", PAL.rose, x, y + ry * 0.45, rx * 0.62, ry * 0.4);
}

export default {
  voice: {
    slug: "boös", en: "voice", alt: "a cat with her head back, singing out, rings of sound pouring from her open mouth",
    idle: { frames: 4, fps: 4 },                     // the rings of sound drift outward
    tap: { frames: 7, fps: 7 },                      // she belts it out: the rings swell
    draw(c, s) {
      const tap = s.anim === "tap", u = tap ? [0, 0.5, 1, 0.9, 0.7, 0.4, 0.1][s.f] : 0;
      const hR = 66, hx = 136, hy = 196, psi = 0.5, tilt = -14 - 6 * u;
      bust(c, hx, hy, "Mabel", { hR, psi, tilt, expression: "content", blink: 0.08, shirt: PAL.plum });
      const [mx, my] = mouthAt(hx, hy, "Mabel", { hR, psi, tilt });
      openMouth(c, mx + 1, my + 3, 12 + 4 * u, 15 + 5 * u);
      const ph = tap ? (s.f / s.n) * 2 : s.t;
      soundArcs(c, mx + 8, my, -0.2, { n: 4, r0: 38, gap: 37 + 5 * u, span: 0.55 + 0.12 * u, width: 13 + 5 * u, colour: PAL.sky, phase: ph % 1 });
      if (tap && s.f >= 2 && s.f <= 4) burst(c, mx + 6, my, 26, 38, 4, -1.3, 2.4, 2.4);
    },
  },

  tune: {
    slug: "tių", en: "tune, melody, song", alt: "coloured music notes riding along a wavy ribbon of staff lines",
    idle: { frames: 4, fps: 4 },                     // the notes bob along the wave
    tap: { frames: 8, fps: 8 },                      // the melody plays: each note hops in turn
    draw(c, s) {
      const tap = s.anim === "tap";
      const yAt = (x, ph) => 236 + Math.sin(x / 56 + ph) * 40;
      const ph = tap ? 0 : s.t * TAU;
      // the staff: five wavy pencil lines on a pale ribbon
      const ribbon = [];
      for (let x = 58; x <= 342; x += 14.2) ribbon.push([x, yAt(x, ph)]);
      tube(c, "staff", PAL.cream, ribbon, 66);
      for (let k = -2; k <= 2; k++) inkLine(c, ribbon.map(([x, y]) => [x, y + k * 12]), 1.3, 0.55);
      const notes = [
        { x: 70, dy: 12, col: PAL.rose, pair: false },
        { x: 134, dy: -12, col: PAL.blue, pair: 62 },
        { x: 250, dy: 0, col: PAL.yolk, pair: false },
        { x: 306, dy: -24, col: PAL.plum, pair: false },
      ];
      notes.forEach((n, i) => {
        let hop = 0;
        if (tap) { const d = s.f - i * 2; hop = d >= 0 && d < 3 ? [26, 40, 16][d] : 0; }
        else hop = 6 * Math.sin(s.t * TAU + i * 1.6);
        const y = yAt(n.x, ph) + n.dy - hop;
        if (n.pair) { const y2 = yAt(n.x + n.pair, ph) - 12 - hop; notePair(c, "n" + i, n.x, y, n.pair, y2 - y, { colour: n.col, r: 18 }); }
        else note(c, "n" + i, n.x, y, { colour: n.col, r: 20 });
        if (tap && hop > 30) burst(c, n.x + 8, y - 10, 30, 42, 3, -2.4, 1.6, 2);
      });
    },
  },

  violin: {
    slug: "bayarę", en: "violin", alt: "a wooden violin lying on a slant with its bow across the strings",
    tap: { frames: 8, fps: 8 },                      // the bow strokes and notes fly out
    shadow: [200, 352, 130, 12],
    draw(c, s) {
      const tap = s.anim === "tap";
      const th = 0.62, cx = 212, cy = 196;
      c.save(); c.translate(cx, cy); c.rotate(th);
      // body (local: scroll up at −y, tail down at +y)
      const R = [[0, -46], [32, -44], [56, -28], [60, 2], [46, 34], [41, 54], [48, 76], [70, 102], [74, 132], [60, 160], [30, 174], [0, 177]];
      const L = R.slice(1, -1).reverse().map(([x, y]) => [-x, y]);
      blob(c, "vl-body", PAL.ochre, [...R, ...L]);
      ink(c, 1.5, () => { c.moveTo(-50, 120); c.quadraticCurveTo(-46, 150, -24, 162); }, 0.4);
      // f-holes
      for (const sg of [-1, 1]) ink(c, 2.2, () => { c.moveTo(sg * 26, 46); c.bezierCurveTo(sg * 18, 60, sg * 34, 78, sg * 26, 96); }, 0.85);
      for (const sg of [-1, 1]) { inkDot(c, sg * 26, 46, 2.6); inkDot(c, sg * 26, 96, 2.6); }
      // tailpiece, chinrest, fingerboard, neck, scroll
      ellipse(c, "vl-chin", PAL.coffee, -28, 160, 22, 11, -0.2);
      poly(c, "vl-tail", PAL.coffee, [[-13, 112], [13, 112], [9, 162], [-9, 162]]);
      tube(c, "vl-board", PAL.coffee, [[0, 66], [0, -128]], 22);
      tube(c, "vl-neck", PAL.bark, [[0, -126], [0, -166]], 16);
      tube(c, "vl-pegs", PAL.coffee, [[-17, -146], [17, -146]], 7);
      circle(c, "vl-scroll", PAL.bark, 0, -174, 13);
      ink(c, 1.8, () => { c.arc(0, -174, 7, 0.5, 5.6); c.arc(1, -175, 3, 5.6, 0.5 + TAU, false); }, 0.8);
      // bridge and strings
      poly(c, "vl-bridge", PAL.cream, [[-20, 88], [20, 88], [16, 80], [-16, 80]]);
      ink(c, 1, () => { for (const x of [-6, -2, 2, 6]) { c.moveTo(x * 1.2, 112); c.lineTo(x, -150); } }, 0.8);
      c.restore();
      // the bow, crossing the strings just above the bridge
      const ca = Math.cos(th), sa = Math.sin(th), contact = [cx - 60 * sa, cy + 60 * ca];
      const off = tap ? [0, -30, -60, -30, 0, 30, 55, 25][s.f] : 0;
      const d = [Math.cos(th - 0.05), Math.sin(th - 0.05)];
      const at = (k) => [contact[0] + d[0] * (k + off), contact[1] + d[1] * (k + off)];
      const nrm = [-d[1], d[0]];
      const a0 = at(-150), a1 = at(140);
      tube(c, "bow-hair", PAL.milk, [[a0[0] + nrm[0] * 6, a0[1] + nrm[1] * 6], [a1[0] + nrm[0] * 6, a1[1] + nrm[1] * 6]], 5);
      tube(c, "bow-stick", PAL.bark, [a0, a1], 6);
      const fr = at(118);
      c.save(); c.translate(fr[0], fr[1]); c.rotate(th - 0.05);
      rrect(c, "bow-frog", PAL.coffee, -14, -4, 28, 16, 4);
      c.restore();
      // notes fly out while it plays
      if (tap && s.f >= 1) {
        const fl = [[0, PAL.plum], [2, PAL.rose], [4, PAL.blue]];
        fl.forEach(([f0, col], i) => {
          const k = s.f - 1 - f0; if (k < 0) return;
          const x = 118 - k * 22 + i * 14, y = 132 - k * 30;
          if (y > 34) note(c, "fly" + i, x, y + 20, { colour: col, r: 12 });
        });
        burst(c, contact[0] - 10, contact[1] - 22, 30, 44, 3, -2.6, 1.2, 2);
      }
    },
  },

  noise: {
    slug: "noös", en: "noise", alt: "a character squeezing their eyes shut and covering their ears while jagged clanging sounds come at them",
    idle: { frames: 3, fps: 7 },                     // the jagged noise jitters
    tap: { frames: 6, fps: 8 },                      // a big CLANG: they flinch
    draw(c, s) {
      const tap = s.anim === "tap", big = tap && s.f >= 1 && s.f <= 3;
      const seed = (tap ? 50 : 10) + s.f, jx = tap ? [0, -6, 6, -4, 3, 0][s.f] : 0;
      // noise from offscreen: bolts and clangs from both sides
      const src = [
        { p0: [30, 108], p1: [116, 140], col: PAL.red }, { p0: [28, 220], p1: [110, 210], col: PAL.orange },
        { p0: [370, 104], p1: [290, 138], col: PAL.orange }, { p0: [372, 226], p1: [296, 212], col: PAL.red },
      ];
      src.forEach((b, i) => zig(c, "bolt" + i, b.p0, b.p1, { colour: b.col, n: 5, amp: big ? 16 : 11, seed: seed * 7 + i, width: big ? 11 : 8 }));
      spikes(c, "clang-l", 52, 64, 14, big ? 40 : 28, { seed: seed, colour: PAL.yolk, n: 8 });
      spikes(c, "clang-r", 350, 300, 13, big ? 36 : 24, { seed: seed + 3, colour: PAL.yolk, n: 7 });
      const hx = 200 + jx, hy = 170, hR = 58;
      const g = bust(c, hx, hy, "Ollie", { hR, expression: "resigned", blink: 0.08, shirt: PAL.leaf, tilt: tap ? [0, -6, 6, -4, 2, 0][s.f] : 0 });
      // scrunched brows and a grimace
      ink(c, 2.6, () => { c.moveTo(hx - 42, hy - 40); c.lineTo(hx - 16, hy - 30); c.moveTo(hx + 42, hy - 40); c.lineTo(hx + 16, hy - 30); });
      ink(c, 2.2, () => { c.moveTo(hx - 20, hy + 26); for (let k = 1; k <= 6; k++) c.lineTo(hx - 20 + k * 6.7, hy + 26 + (k % 2 ? -4 : 4)); });
      // hands clamped over the ears
      for (const sg of [-1, 1]) {
        const sh = sg < 0 ? g.shoulderL : g.shoulderR;
        arm(c, sh[0], sh[1], [[hx + sg * 112, hy + 66], [hx + sg * 74, hy + 4]], { sleeve: PAL.leaf, hand: g.skin, part: "arm" + sg, width: 24, r: 21 });
      }
      if (big) for (const sg of [-1, 1]) burst(c, hx + sg * 100, hy - 30, 12, 26, 3, sg < 0 ? -2.6 : -0.9, 0.9, 2.2);
    },
  },

  name: {
    slug: "ręim", sense: 1, en: "a name", alt: "a bunny wearing a hello-my-name-is name tag with a scribbled name",
    idle: { frames: 2, hold: [2.4, 0.16] },          // a blink
    tap: { frames: 7, fps: 6 },                      // up comes a hand to point at the tag
    draw(c, s) {
      const hx = 200, hy = 118, hR = 58, top = hy + hR * 0.72;
      shape(c, "torso", PAL.sky, () => {
        c.moveTo(hx - 52, top); c.bezierCurveTo(hx - 112, top + 8, hx - 126, 300, hx - 128, 356);
        c.lineTo(hx + 128, 356); c.bezierCurveTo(hx + 126, 300, hx + 112, top + 8, hx + 52, top); c.closePath();
      });
      head(c, hx, hy, "Bun", { hR, expression: "beaming", blink: s.anim === "idle" && s.f === 1 ? 0.08 : 0 });
      // the name tag
      c.save(); c.translate(200, 270); c.rotate(-0.07);
      rrect(c, "tag", PAL.red, -70, -48, 140, 96, 12);
      rrect(c, "tag-card", PAL.white, -61, -14, 122, 54, 6);
      scribble(c, -36, -32, 72, 1, 10, 4, 1.8);
      ink(c, 2.6, () => {                            // a looping handwritten name
        c.moveTo(-46, 22);
        for (let k = 0; k < 5; k++) { const x = -40 + k * 17; c.bezierCurveTo(x + 2, 2, x + 14, -2, x + 8, 20); c.bezierCurveTo(x + 6, 28, x + 12, 26, x + 17, 18); }
        c.moveTo(-44, 32); c.quadraticCurveTo(0, 36, 46, 30);
      });
      c.restore();
      const BUN = "#F2D3D8";
      arm(c, 104, 204, [[86, 270], [92, 330]], { sleeve: PAL.sky, hand: BUN, part: "arm-l", width: 24 });
      const u = s.anim === "tap" ? [0.35, 0.75, 1, 1, 1, 0.6, 0.2][s.f] : 0;
      if (u === 0) arm(c, 296, 204, [[316, 270], [308, 330]], { sleeve: PAL.sky, hand: BUN, part: "arm", width: 24 });
      else pointArm(c, 296, 204, [[lerp(316, 346, u), lerp(270, 262, u)], [lerp(308, 298, u), lerp(330, 264, u)]], { sleeve: PAL.sky, hand: BUN, a: lerp(Math.PI / 2, Math.PI, u), part: "arm", width: 24 });
      if (s.anim === "tap" && s.f >= 2 && s.f <= 4) burst(c, 200, 270, 82, 100, 5, -2.6, 2.1, 2.4);
    },
  },

  game: {
    slug: "ręim", sense: 2, en: "a game", alt: "a board game with a track of coloured squares, two pawns and a pair of dice",
    tap: { frames: 8, fps: 8 },                      // the dice are thrown, tumble and land
    shadow: [200, 312, 168, 12, 0.6],
    draw(c, s) {
      const TL = [88, 146], TR = [312, 146], BR = [362, 278], BL = [38, 278];
      const P = (u, v) => [lerp(lerp(TL[0], TR[0], u), lerp(BL[0], BR[0], u), v), lerp(TL[1], BL[1], v)];
      poly(c, "board-side", PAL.bark, [BL, BR, [362, 296], [38, 296]]);
      poly(c, "board", PAL.cream, [TL, TR, BR, BL]);
      const N = 6, cols = [PAL.red, PAL.sky, PAL.yolk, PAL.leaf], cells = [];
      for (let i = 0; i < N; i++) cells.push([i, 0]);
      for (let j = 1; j < N; j++) cells.push([N - 1, j]);
      for (let i = N - 2; i >= 0; i--) cells.push([i, N - 1]);
      for (let j = N - 2; j >= 1; j--) cells.push([0, j]);
      const inset = 0.1;
      cells.forEach(([i, j], k) => {
        const u0 = (i + inset) / N, u1 = (i + 1 - inset) / N, v0 = (j + inset) / N, v1 = (j + 1 - inset) / N;
        poly(c, "cell" + k, cols[k % 4], [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)]);
      });
      // a star in the middle field
      const m = P(0.5, 0.5), star = [];
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * TAU / 10, r = k % 2 ? 13 : 30; star.push([m[0] + Math.cos(a) * r * 1.2, m[1] + Math.sin(a) * r * 0.75]); }
      poly(c, "star", PAL.gold, star);
      // pawns
      const pawn = (part, col, x, base, hgt) => {
        ellipse(c, part + "-foot", col, x, base, 17, 7);
        shape(c, part, col, () => { c.moveTo(x - 15, base - 2); c.bezierCurveTo(x - 10, base - hgt * 0.4, x - 5, base - hgt * 0.6, x - 6, base - hgt * 0.72); c.lineTo(x + 6, base - hgt * 0.72); c.bezierCurveTo(x + 5, base - hgt * 0.6, x + 10, base - hgt * 0.4, x + 15, base - 2); c.closePath(); });
        circle(c, part + "-head", col, x, base - hgt * 0.8, hgt * 0.2);
      };
      const pr = P(2.5 / N, 0.6 / N), pb = P(5.5 / N, 3.6 / N);
      pawn("pawn-r", PAL.rose, pr[0], pr[1], 56);
      pawn("pawn-b", PAL.blue, pb[0], pb[1], 60);
      // dice
      const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
      const die = (part, x, base, sz, val, top, rot, air) => {
        if (air) {
          c.save(); c.translate(x, base - sz / 2); c.rotate(rot);
          rrect(c, part, PAL.white, -sz / 2, -sz / 2, sz, sz, 9);
          for (const [a, b] of PIPS[val]) inkDot(c, a * sz * 0.26, b * sz * 0.26, sz * 0.075);
          c.restore(); return;
        }
        const dx = sz * 0.34, dy = sz * 0.3, x0 = x - sz / 2, y0 = base - sz;
        poly(c, part + "-top", PAL.paper, [[x0, y0], [x0 + dx, y0 - dy], [x0 + sz + dx, y0 - dy], [x0 + sz, y0]]);
        poly(c, part + "-side", PAL.cloud, [[x0 + sz, y0], [x0 + sz + dx, y0 - dy], [x0 + sz + dx, base - dy], [x0 + sz, base]]);
        rrect(c, part, PAL.white, x0, y0, sz, sz, 7);
        for (const [a, b] of PIPS[val]) inkDot(c, x + a * sz * 0.26, base - sz / 2 + b * sz * 0.26, sz * 0.075);
        for (const [a, b] of PIPS[top]) inkDot(c, x0 + sz / 2 + dx / 2 + a * sz * 0.24 + b * dx * 0.24, y0 - dy / 2 + b * dy * 0.3, sz * 0.05);
      };
      const tap = s.anim === "tap";
      if (!tap || s.f >= 6) {
        const sq = tap && s.f === 6 ? 4 : 0;
        die("die-a", 140, 352 + sq * 0.2, 62, 5, 1, 0, false);
        die("die-b", 236, 346, 62, 3, 2, 0, false);
        if (sq) { burst(c, 140, 316, 44, 58, 3, -2.8, 1.0, 2); burst(c, 236, 310, 44, 58, 3, -1.2, 1.0, 2); }
      } else {
        const u = s.f / 6, hA = Math.sin(u * Math.PI) * 120, hB = Math.sin(Math.min(1, u * 1.1) * Math.PI) * 96;
        die("die-a", lerp(70, 140, u), 352 - hA, 58, [2, 6, 4, 1, 3, 5][s.f], 0, u * 5.5, true);
        die("die-b", lerp(300, 236, u), 346 - hB, 58, [4, 1, 5, 6, 2, 3][s.f], 0, -u * 4.6, true);
        if (s.f >= 1) { burst(c, lerp(70, 140, u) - 30, 352 - hA - 10, 8, 22, 3, 2.6, 0.9, 2); burst(c, lerp(300, 236, u) + 30, 346 - hB - 10, 8, 22, 3, -0.4, 0.9, 2); }
      }
    },
  },

  big: {
    slug: "beasp", en: "large, big", alt: "a giant pumpkin towering over a tiny bunny who looks up at it in awe",
    idle: { frames: 3, hold: [2.2, 0.16, 0.8] },     // the bunny blinks, then glances up
    tap: { frames: 6, fps: 6 },                      // the pumpkin swells even bigger
    shadow: [222, 342, 160, 12],
    draw(c, s) {
      const tap = s.anim === "tap", sc = tap ? [1, 1.04, 1.08, 1.08, 1.04, 1][s.f] : 1;
      pumpkin(c, 230, 340, 132 * sc);
      if (tap && s.f >= 2 && s.f <= 3) burst(c, 230, 220, 168, 186, 7, -2.9, 2.6, 2.4);
      const back = tap && s.f >= 1 && s.f <= 4 ? -3 : 0;
      const g = stander(c, 54 + back, 340, "Bun", { hR: 21, shirt: PAL.sage, pants: PAL.denim, expression: "content", psi: 0.5, tilt: -14, gazeX: 1,
        blink: s.anim === "idle" && s.f === 1 ? 0.08 : 0, lift: s.anim === "idle" && s.f === 2 ? -2 : 0, feet: [[-6, 0], [6, 0]] });
      arm(c, g.shoulderR[0], g.shoulderR[1], [[g.shoulderR[0] + 10, g.shoulderR[1] - 12], [g.shoulderR[0] + 16, g.shoulderR[1] - 26]], { sleeve: PAL.sage, hand: "#F2D3D8", part: "arm", width: 9, r: 7, open: true });
    },
  },

  small: {
    slug: "benskyi", en: "small, tiny", alt: "a bunny peering at a tiny pumpkin sitting on the palm of her paw",
    idle: { frames: 2, hold: [2.4, 0.16] },          // a blink
    tap: { frames: 6, fps: 6 },                      // the pumpkin shrinks smaller still
    draw(c, s) {
      const tap = s.anim === "tap", r = tap ? [18, 14, 11, 11, 14, 18][s.f] : 18;
      const hx = 252, hy = 150, hR = 64;
      const g = bust(c, hx, hy, "Bun", { hR, expression: "content", shirt: PAL.sage, psi: -0.5, tilt: -10, gazeX: -1, blink: s.anim === "idle" && s.f === 1 ? 0.08 : 0 });
      const skin = "#F2D3D8";
      tube(c, "arm", PAL.sage, [g.shoulderL, [g.shoulderL[0] - 14, g.shoulderL[1] + 60], [190, 300]], 32);
      shape(c, "palm", skin, () => {                // an open paw, palm up, seen from the side
        c.moveTo(196, 286); c.bezierCurveTo(186, 336, 70, 338, 50, 304);
        c.bezierCurveTo(40, 286, 52, 268, 66, 276); c.quadraticCurveTo(120, 304, 196, 286); c.closePath();
      });
      ellipse(c, "thumb", skin, 176, 276, 12, 21, 0.35);
      ink(c, 1.4, () => { c.moveTo(70, 290); c.quadraticCurveTo(76, 300, 74, 312); c.moveTo(84, 296); c.quadraticCurveTo(89, 306, 87, 318); }, 0.5);
      const pb = 296;
      pumpkin(c, 118, pb, r, { leaf: false });
      burst(c, 118, pb - r * 0.8, r + 14, r + 28, 5, -2.9, 2.7, 2);
    },
  },

  different: {
    slug: "ṙiiysseannou", en: "to be different, stand apart", alt: "rows of identical blue fish all swimming one way, and one orange fish facing the other way",
    idle: { frames: 4, fps: 4 },                     // tails swish; the odd one out of step
    tap: { frames: 6, fps: 6 },                      // the orange fish wiggles and blows bubbles
    draw(c, s) {
      const tap = s.anim === "tap";
      const fish = (part, x, y, dir, body, fin, sw, k = 1) => {
        c.save(); c.translate(x, y); c.scale(dir * k, k);
        poly(c, part + "-tail", fin, [[-30, 0], [-56, -22 + sw], [-50, 0], [-56, 22 + sw]]);
        shape(c, part, body, () => { c.moveTo(42, 0); c.bezierCurveTo(30, -30, -20, -32, -36, 0); c.bezierCurveTo(-20, 32, 30, 30, 42, 0); c.closePath(); });
        poly(c, part + "-fin", fin, [[-4, -24], [10, -36], [16, -22]]);
        ink(c, 1.8, () => { c.moveTo(18, -14); c.quadraticCurveTo(10, 0, 18, 14); }, 0.7);
        inkDot(c, 27, -6, 4.2);
        ink(c, 1.4, () => { for (const [a, b] of [[-14, -6], [-4, 6], [-16, 10]]) { c.moveTo(a, b); c.arc(a, b, 4, 0.2, 2.6); } }, 0.35);
        c.restore();
      };
      const ys = [104, 204, 304];
      ys.forEach((y, j) => (j === 1 ? [80, 196, 322] : [86, 200, 314]).forEach((x, i) => {
        const odd = i === 1 && j === 1;
        const ph = odd ? s.t * TAU + Math.PI : s.t * TAU;
        if (odd) {
          const wig = tap ? [0, 0.25, -0.25, 0.25, -0.15, 0][s.f] : 0;
          c.save(); c.translate(x, y); c.rotate(wig); c.translate(-x, -y);
          fish("odd", x, y + (tap ? 0 : 3 * Math.sin(ph)), -1, PAL.orange, PAL.carrot, 7 * Math.sin(ph * 2), 1.06);
          c.restore();
        } else fish("f" + j + i, x, y + 3 * Math.sin(ph + i * 0.3), 1, PAL.sky, PAL.blue, 6 * Math.sin(ph * 2), 0.92);
      }));
      if (tap) for (let b = 0; b < 3; b++) { const k = s.f - b; if (k >= 0) circle(c, "bub" + b, PAL.sea, 150 - b * 6 + (b % 2) * 8, 196 - k * 26, 5 + b * 1.5); }
    },
  },

  here: {
    slug: "ṙeiiém", en: "here", alt: "a character pointing straight down at an X marked on the ground right at their feet",
    idle: { frames: 4, hold: [1.4, 0.25, 0.25, 0.25] }, // points, then jabs down twice
    tap: { frames: 6, fps: 6 },                       // a little hop onto the spot
    draw(c, s) {
      const tap = s.anim === "tap", hop = tap ? [0, 18, 26, 14, 0, 0][s.f] : 0;
      const jab = s.anim === "idle" ? [0, 8, 0, 8][s.f] : 0;
      glaze(c, "ground", PAL.tan, 0.5, () => c.ellipse(210, 340, 170, 22, 0, 0, TAU));
      // the X, right in front of the feet
      tube(c, "x1", PAL.red, [[220, 318], [300, 356]], 13);
      tube(c, "x2", PAL.red, [[298, 316], [222, 358]], 13);
      if (tap && s.f === 4) burst(c, 260, 336, 52, 68, 5, -3.0, 2.0, 2.2);
      const y0 = 338 - hop;
      const g = stander(c, 150, y0, "Pip", { hR: 54, shirt: PAL.yolk, pants: PAL.denim, expression: "resolute", tilt: 10, psi: 0.25, gazeX: 0.8, feet: hop ? [[-12, -4], [16, -8]] : undefined });
      arm(c, g.shoulderL[0], g.shoulderL[1], [[g.shoulderL[0] - 16, g.shoulderL[1] + 50], [g.shoulderL[0] - 6, g.shoulderL[1] + 84]], { sleeve: PAL.yolk, hand: g.skin, part: "arm-l", width: 22 });
      const sh = g.shoulderR;
      pointArm(c, sh[0], sh[1], [[sh[0] + 46, sh[1] + 28], [sh[0] + 66, sh[1] + 60 + jab]], { sleeve: PAL.yolk, hand: g.skin, part: "arm", width: 22, a: 1.25 });
    },
  },

  there: {
    slug: "oudhea", en: "there, over there", alt: "a character pointing far off at a little house on a distant hill",
    idle: { frames: 2, hold: [2.4, 0.16] },          // a blink
    tap: { frames: 6, fps: 5 },                      // a long point, and the far house lights up
    draw(c, s) {
      const tap = s.anim === "tap", u = tap ? [0.3, 1, 1, 1, 1, 0.4][s.f] : 0;
      // the distant hill and a little house on top
      blob(c, "hill", PAL.sage, [[196, 300], [226, 250], [276, 214], [330, 206], [366, 226], [376, 300]], 0.9);
      const hx = 318, hy = 206;
      poly(c, "house", PAL.cream, [[hx - 18, hy], [hx - 18, hy - 22], [hx + 18, hy - 22], [hx + 18, hy]]);
      poly(c, "roof", PAL.red, [[hx - 24, hy - 20], [hx, hy - 40], [hx + 24, hy - 20]]);
      rrect(c, "door", PAL.coffee, hx - 5, hy - 13, 10, 13, 2);
      if (tap && s.f >= 1 && s.f <= 4) burst(c, hx, hy - 18, 32, 46, 7, -3.0, 2.9, 2.2);
      ink(c, 1.4, () => { c.moveTo(250, 262); c.quadraticCurveTo(266, 256, 280, 260); c.moveTo(300, 240); c.quadraticCurveTo(314, 236, 324, 240); }, 0.4);
      glaze(c, "ground", PAL.tan, 0.5, () => c.ellipse(110, 342, 100, 18, 0, 0, TAU));
      const g = stander(c, 100, 340, "Pip", { hR: 50, shirt: PAL.yolk, pants: PAL.denim, expression: "content", psi: 0.55, tilt: -6, gazeX: 1,
        blink: s.anim === "idle" && s.f === 1 ? 0.08 : 0 });
      arm(c, g.shoulderL[0], g.shoulderL[1], [[g.shoulderL[0] - 12, g.shoulderL[1] + 50], [g.shoulderL[0] - 2, g.shoulderL[1] + 82]], { sleeve: PAL.yolk, hand: g.skin, part: "arm-l", width: 21 });
      const sh = g.shoulderR, reach = 70 + 22 * u;
      pointArm(c, sh[0], sh[1], [[sh[0] + reach * 0.55, sh[1] - reach * 0.3], [sh[0] + reach, sh[1] - reach * 0.52]], { sleeve: PAL.yolk, hand: g.skin, part: "arm", width: 21 });
      // a dotted sightline out to the house
      ink(c, 2, () => { const x0 = sh[0] + reach + 44, y0 = sh[1] - reach * 0.52 - 16; for (let k = 0; k < 5; k++) { const t = k / 5, x = lerp(x0, hx - 30, t), y = lerp(y0, hy - 30, t); c.moveTo(x, y); c.lineTo(x + 6, y - 1.5); } }, 0.55);
    },
  },

  "about-target": {
    slug: "ríirǫ", en: "right around, approximately", alt: "a dartboard with darts clustered all around the bullseye but none in it, ringed by a loose pencil circle",
    idle: { frames: 3, hold: [1.8, 0.14, 0.14] },    // the newest dart quivers
    tap: { frames: 6, fps: 7 },                      // another dart flies in and lands near, not on, the middle
    draw(c, s) {
      const tap = s.anim === "tap", cx = 196, cy = 200;
      // the board
      circle(c, "board-rim", PAL.wood, cx, cy, 140);
      const rings = [[128, PAL.cream], [104, PAL.red], [80, PAL.cream], [56, PAL.red], [32, PAL.cream], [15, PAL.yolk]];
      rings.forEach(([r, col], i) => circle(c, "ring" + i, col, cx, cy, r));
      // darts sticking in, all around the middle
      const dart = (part, x, y, col, q = 0) => {
        const L = Math.hypot(x - cx, y - cy) || 1, ux = (x - cx) / L * 0.75 + 0.42, uy = (y - cy) / L * 0.75 - 0.52, ul = Math.hypot(ux, uy);
        const ax = ux / ul * 52 + q, ay = uy / ul * 52;
        tube(c, part + "-shaft", PAL.steel, [[x, y], [x + ax, y + ay]], 8);
        const fx = x + ax, fy = y + ay, px = -ay / 52, py = ax / 52;
        poly(c, part + "-fl", col, [[fx - ax * 0.25 + px * 3, fy - ay * 0.25 + py * 3], [fx + px * 15 + ax * 0.12, fy + py * 15 + ay * 0.12], [fx - px * 15 + ax * 0.12, fy - py * 15 + ay * 0.12]]);
        inkDot(c, x, y, 3);
      };
      const spots = [[-36, -32, PAL.blue], [30, -40, PAL.leaf], [46, 14, PAL.plum], [6, 48, PAL.blue], [-46, 22, PAL.leaf]];
      spots.forEach(([dx, dy, col], i) => dart("d" + i, cx + dx, cy + dy, col, i === 4 && s.anim === "idle" ? [0, 5, -5][s.f] : 0));
      if (tap) {
        if (s.f < 3) {
          const t = s.f / 3, x = lerp(300, cx + 46, t), y = lerp(80, cy - 28, t);
          dart("new", x, y, PAL.orange, 0);
          if (s.f < 2) ink(c, 2, () => { c.moveTo(x + 30, y + 4); c.lineTo(x + 56, y - 8); c.moveTo(x + 22, y + 16); c.lineTo(x + 46, y + 6); }, 0.6);
        } else {
          dart("new", cx + 46, cy - 28, PAL.orange, [0, 6, -4][s.f - 3]);
          if (s.f === 3) burst(c, cx + 46, cy - 28, 10, 20, 5, 1.6, 2.6, 2);
        }
      }
      // a loose pencil ring round the cluster: "somewhere around here"
      ink(c, 2.2, () => { const r = rng(5); c.moveTo(cx + 68, cy); for (let k = 1; k <= 26; k++) { const a = (k / 24) * TAU, rr = 68 + (r() - 0.5) * 8; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.96); } }, 0.6);
    },
  },

  silently: {
    slug: "ṙithoupii", en: "without a peep, silently", alt: "a character tiptoeing along with a finger pressed to their lips",
    idle: { frames: 4, fps: 3 },                     // tiptoe, tiptoe
    tap: { frames: 6, fps: 5 },                      // freezes and glances round
    draw(c, s) {
      const tap = s.anim === "tap", st = tap ? 0 : s.f % 2;
      const glance = tap ? [0, -1, -1, 1, 1, 0][s.f] : 0.6;
      glaze(c, "ground", PAL.tan, 0.45, () => c.ellipse(200, 344, 150, 16, 0, 0, TAU));
      // tiny pencil footprints behind
      for (let k = 0; k < 3; k++) { const x = 56 + k * 30, y = 344 + (k % 2 ? -5 : 5); ink(c, 1.4, () => c.ellipse(x, y, 7, 3.5, 0, 0, TAU), 0.45); }
      const lift = st ? [[-22, -30], [20, 0]] : [[-20, 0], [26, -28]];
      const g = stander(c, 210, 344 - (tap ? 0 : 4 + 3 * st), "Biscuit", { hR: 60, shirt: PAL.lilac, pants: PAL.navy, expression: "neutral", lean: 10, tilt: 6,
        psi: 0.12, gazeX: glance, feet: lift, tiptoe: [true, true] });
      // a finger to the lips
      const [mx, my] = g.mouth, sh = g.shoulderR;
      pointArm(c, sh[0], sh[1], [[sh[0] + 30, sh[1] + 48], [mx + 4, my + 30]], { sleeve: PAL.lilac, hand: g.skin, part: "arm", width: 25, a: -Math.PI / 2 - 0.12, r: 17 });
      arm(c, g.shoulderL[0], g.shoulderL[1], [[g.shoulderL[0] - 34, g.shoulderL[1] + 40], [g.shoulderL[0] - 54, g.shoulderL[1] + 12]], { sleeve: PAL.lilac, hand: g.skin, part: "arm-l", width: 25 });
      ink(c, 1.8, () => { for (const [dx, dy] of [[30, -12], [36, 0], [30, 12]]) { c.moveTo(mx + dx, my + dy); c.lineTo(mx + dx + 12, my + dy * 1.5); } }, 0.75);
    },
  },
};
