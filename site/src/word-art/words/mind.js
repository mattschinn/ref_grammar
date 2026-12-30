/* word-art/words/mind.js — picture-dictionary drawings, theme "mind".
   Contract: ../README.md. Each key is a drawing id (English, kebab-case). */

import { PAL, INK, TAU, shape, blob, ellipse, circle, rrect, poly, tube, glaze, ink, inkLine, inkDot, hatch, burst, scribble, head, wave, rng, lerp, clamp, wobblyRing, blobPath, curvePath } from "../kit.js";
import { bust, arm, mitt, skinOf } from "../motifs/cast.js";
import { thoughtCloud, speechBubble, lightbulb, qmark, exclaim, gear, sparkle, thumb, puzzlePiece } from "../motifs/mind.js";

/* An "o" of surprise painted over a head's mouth (covers the plain mouth line). */
function ohMouth(c, x, y, hR, who) {
  const my = y + hR * (MOUTH_DROP[who] - 0.175);
  ellipse(c, "oh-mouth", PAL.rose, x, my + hR * 0.02, hR * 0.15, hR * 0.18);
}
/* Raised (surprised) or knitted (concentrating) brows over a front-facing head. */
function brows(c, x, y, hR, who, kind = "up") {
  const ex = EYE_SPACE[who] * hR, ey = y - hR * 0.175;
  for (const sg of [-1, 1]) {
    const bx = x + sg * ex;
    if (kind === "up") inkLine(c, [[bx - hR * 0.13, ey - hR * 0.34], [bx, ey - hR * 0.43], [bx + hR * 0.13, ey - hR * 0.34]], Math.max(2, hR * 0.07));
    else inkLine(c, [[bx - sg * hR * 0.16, ey - hR * 0.22], [bx + sg * hR * 0.16, ey - hR * 0.36]], Math.max(2, hR * 0.08));
  }
}
const MOUTH_DROP = { Mabel: 0.42, Bun: 0.40, Pip: 0.48, Biscuit: 0.50, Ollie: 0.45 };
const EYE_SPACE = { Mabel: 0.56, Bun: 0.52, Pip: 0.58, Biscuit: 0.60, Ollie: 0.54 };

export default {
  /* baunnw — to ponder, mull over: hand on chin, a slow thought cloud of dots. */
  ponder: {
    slug: "baannw", en: "to ponder; to mull over", alt: "Biscuit with a hand on the chin, a thought cloud of slow dots drifting above",
    idle: { frames: 3, hold: [1.8, 0.7, 0.7] },           // "…" — then the dots start again, one by one
    tap: { frames: 6, fps: 4 },                           // the head tilts side to side, the cloud swells
    shadow: [150, 370, 110, 10],
    draw(c, s) {
      const X = 146, Y = 214, hR = 58;
      const tilt = s.anim === "tap" ? [-7, 7, -7, 7, -4, 0][s.f] : 0;
      const sw = s.anim === "tap" ? [1.04, 1.08, 1.1, 1.08, 1.04, 1][s.f] : 1;
      const lift = s.anim === "idle" ? [-4, 0, -2][s.f] : 0;
      const g = bust(c, X, Y, "Biscuit", { hR, expression: "pondering", shirt: PAL.sage, tilt, gazeX: 0.5 });
      arm(c, g.shoulderR[0] - 6, g.shoulderR[1], [[X + 96, Y + 128], [X + 24, Y + hR + 4]], { sleeve: PAL.sage, hand: g.skin, r: 18 });
      thoughtCloud(c, "cloud", 286, 106 + lift, 78 * sw, 56 * sw, [[226, 168 + lift * 0.5, 12], [210, 190, 7.5]], { seed: 4 });
      const dots = s.anim === "idle" ? [3, 1, 2][s.f] : 3;
      for (let i = 0; i < Math.min(3, dots); i++) inkDot(c, 254 + i * 32, 108 + lift, 7.5);
    },
  },

  /* thox — a thought, an idea: a cloud with a little sailboat doodle in it. */
  thought: {
    slug: "thox", en: "a thought; an idea", alt: "Bun daydreaming, a thought cloud above with a little sailboat in it",
    idle: { frames: 4, fps: 3 },                          // the cloud floats, the boat rocks
    tap: { frames: 5, fps: 5 },                           // the bubbles rise one by one and the cloud pops in
    shadow: [132, 370, 100, 10],
    draw(c, s) {
      const X = 128, Y = 236, hR = 50;
      const g = bust(c, X, Y, "Bun", { hR, expression: "content", shirt: PAL.lilac, gazeX: 0.6, tilt: 5 });
      const bob = s.anim === "idle" ? wave(s) * 3 : 0, rock = s.anim === "idle" ? wave(s, 1, 0.25) * 0.08 : 0;
      const show = s.anim === "tap" ? (s.f + 1) / s.n : 1;
      const cx = 266, cy = 116 + bob;
      const full = thoughtCloud(c, "cloud", cx, cy, 96, 68, [[196, 192, 13], [176, 214, 8]], { seed: 7, show: s.anim === "tap" ? Math.min(1, s.f / 2) : 1, scale: s.anim === "tap" ? [0.5, 0.5, 0.8, 1.06, 1][s.f] : 1 });
      if (!full || (s.anim === "tap" && s.f < 3)) return;
      c.save(); c.translate(cx, cy + 22); c.rotate(rock);
      ink(c, 1.6, () => { c.moveTo(-66, 10); c.quadraticCurveTo(-55, 3, -44, 10); c.quadraticCurveTo(-33, 17, -22, 10); c.moveTo(22, 10); c.quadraticCurveTo(33, 3, 44, 10); c.quadraticCurveTo(55, 17, 66, 10); }, 0.6);
      shape(c, "boat-sail", PAL.sky, () => { c.moveTo(2, -60); c.quadraticCurveTo(30, -30, 36, -4); c.lineTo(2, -4); c.closePath(); });
      shape(c, "boat-jib", PAL.rose, () => { c.moveTo(-4, -48); c.lineTo(-4, -4); c.lineTo(-30, -4); c.closePath(); });
      inkLine(c, [[-1, -64], [-1, 2]], 2);
      shape(c, "boat-hull", PAL.wood, () => { c.moveTo(-44, 0); c.lineTo(44, 0); c.quadraticCurveTo(36, 18, 24, 18); c.lineTo(-26, 18); c.quadraticCurveTo(-38, 16, -44, 0); c.closePath(); });
      c.restore();
    },
  },

  /* oho — oh I see, aha: the bulb lights, an "o" of recognition. */
  aha: {
    slug: "oho", en: "oh, I see! aha", alt: "Ollie with raised brows and an open 'o' mouth, a lightbulb lit above",
    idle: { frames: 2, fps: 2.5 },                        // the bulb's glow pulses
    tap: { frames: 6, fps: 6 },                           // off… flicker… ON
    shadow: [200, 372, 110, 10],
    draw(c, s) {
      const X = 196, Y = 244, hR = 50;
      const on = s.anim === "idle" ? [1, 1.12][s.f] : [0, 0, 0.8, 0, 1.45, 1.2][s.f];
      const got = on > 0.5, jolt = s.anim === "tap" && s.f >= 4 ? -6 : 0;
      const g = bust(c, X, Y + jolt, "Ollie", { hR, expression: "neutral", shirt: PAL.teal });
      if (got) { brows(c, X, Y + jolt, hR, "Ollie", "up"); ohMouth(c, X, Y + jolt, hR, "Ollie"); }
      arm(c, g.shoulderR[0] - 4, g.shoulderR[1], [[X + 120, Y + 70], [X + 118, Y - 6 + (got ? -14 : 10)]], { sleeve: PAL.teal, hand: g.skin, r: 17 });
      lightbulb(c, "bulb", 196, 94, 37, on);
    },
  },

  /* kli — it clicked: two jigsaw pieces snap together over a head. */
  "it-clicked": {
    slug: "kli", en: "it clicked; it suddenly made sense", alt: "Pip beaming under two jigsaw pieces that have just snapped together",
    idle: { frames: 4, hold: [1.4, 0.25, 0.25, 0.25] },   // joined; a sparkle twinkles at the seam
    tap: { frames: 7, fps: 6 },                           // the pieces part, wobble, then snap together: click!
    shadow: [200, 372, 92, 10],
    draw(c, s) {
      const X = 200, Y = 260, hR = 44, S = 112;
      const gap = s.anim === "tap" ? [44, 40, 34, 24, 10, 0, 0][s.f] : 0;
      const tw = s.anim === "tap" ? [0.1, -0.1, 0.06, -0.05, 0.02, 0, 0][s.f] : 0;
      const joined = gap === 0;
      bust(c, X, Y, "Pip", { hR, expression: joined ? "beaming" : "pondering", shirt: PAL.butter, gazeX: 0 });
      const py = 80;
      c.save(); c.translate(X - S / 2 - gap, py + S / 2); c.rotate(-tw);
      puzzlePiece(c, "piece-a", PAL.sky, -S / 2, -S / 2, S, "tab", "flat"); c.restore();
      c.save(); c.translate(X + S / 2 + gap, py + S / 2); c.rotate(tw);
      puzzlePiece(c, "piece-b", PAL.tomato, -S / 2, -S / 2, S, "flat", "hole"); c.restore();
      if (s.anim === "tap" && s.f === 5) burst(c, X, py + S / 2, S * 0.75, S * 1.05, 10, 0, TAU, 2.6);
      if (s.anim === "tap" && s.f >= 3 && s.f < 5) burst(c, X, py + S / 2, 16, 30, 3, -Math.PI / 2 - 0.5, 1, 2) ;
      const twk = s.anim === "idle" ? [0, 1, 0.7, 0.3][s.f] : s.f === 6 ? 1 : 0;
      if (twk > 0) sparkle(c, "spark", X + 2, py - 14, 22 * twk, PAL.gold, 0.2);
      if (joined && twk === 0 && s.anim === "idle") burst(c, X, py - 4, 14, 32, 3, -Math.PI / 2 - 0.7, 1.4, 2.2);
    },
  },

  /* nóeiíe — no idea, beats me: a shrug, palms up, a question mark. */
  "no-idea": {
    slug: "nóeiíe", en: "no idea; beats me", alt: "Mabel shrugging with both palms up under a big question mark",
    idle: { frames: 4, fps: 3 },                          // the question mark rocks
    tap: { frames: 6, fps: 6 },                           // a big shrug: hands up, head sinks, the "?" pops
    shadow: [200, 370, 120, 10],
    draw(c, s) {
      const X = 200, hR = 52;
      const up = s.anim === "tap" ? [0.4, 1, 1, 1, 0.5, 0][s.f] : 0;
      const Y = 226 + up * 8;
      const g = bust(c, X, Y, "Mabel", { hR, expression: "resigned", shirt: PAL.peach });
      brows(c, X, Y, hR, "Mabel", "up");
      const [lx, ly] = g.shoulderL, [rx, ry] = g.shoulderR, hy = -up * 26;
      arm(c, lx + 6, ly - 4 - up * 8, [[X - 104, Y + 128], [X - 140, Y + 80 + hy]], { sleeve: PAL.peach, hand: g.skin, r: 18, open: true });
      arm(c, rx - 6, ry - 4 - up * 8, [[X + 104, Y + 128], [X + 140, Y + 80 + hy]], { sleeve: PAL.peach, hand: g.skin, r: 18, open: true, part: "arm-r" });
      if (up > 0.9) { burst(c, X - 150, Y + 60 + hy, 26, 40, 3, -2.4, 1.0, 2.2); burst(c, X + 150, Y + 60 + hy, 26, 40, 3, -1.74, 1.0, 2.2); }
      const rock = s.anim === "idle" ? wave(s) * 0.14 : 0, big = s.anim === "tap" ? 1 + up * 0.22 : 1;
      qmark(c, "q", 304, 104 - up * 8, 96 * big, PAL.plum, 0.12 + rock);
      qmark(c, "q-small", 96, 122, 54 * (s.anim === "tap" ? 1 + up * 0.15 : 1), PAL.lilac, -0.25 - rock * 0.7);
    },
  },

  /* nous — to notice: a glint on the ground catches Pip's eye. */
  notice: {
    slug: "nous", en: "to notice; to perceive", alt: "Pip turning to look at a shiny coin glinting on the ground, an exclamation mark overhead",
    idle: { frames: 4, hold: [1.2, 0.2, 0.2, 0.25] },     // the coin glints
    tap: { frames: 6, fps: 6 },                           // a flash: the head snaps round, the "!" jumps
    shadow: [128, 372, 100, 10],
    draw(c, s) {
      const X = 124, hR = 54;
      const jolt = s.anim === "tap" ? [0, -8, -10, -6, -2, 0][s.f] : 0;
      const Y = 222 + jolt;
      bust(c, X, Y, "Pip", { hR, expression: "neutral", shirt: PAL.navy, psi: 0.4, gazeX: 1 });
      // sight line, eye → coin
      ink(c, 2, () => { for (let k = 0; k < 4; k++) { const t0 = 0.2 + k * 0.17, t1 = t0 + 0.09; c.moveTo(lerp(180, 290, t0), lerp(Y - 6, 318, t0)); c.lineTo(lerp(180, 290, t1), lerp(Y - 6, 318, t1)); } }, 0.5);
      glaze(c, "ground", PAL.stone, 0.25, () => c.ellipse(296, 346, 84, 13, 0, 0, TAU));
      ellipse(c, "coin-edge", PAL.ochre, 296, 340, 46, 16);
      ellipse(c, "coin", PAL.gold, 296, 334, 46, 15);
      ink(c, 1.8, () => c.ellipse(296, 334, 31, 9, 0, 0, TAU), 0.6);
      inkLine(c, [[288, 330], [296, 327], [304, 330]], 1.6, 0.5);
      const gl = s.anim === "idle" ? [0.7, 1, 1.25, 0.85][s.f] : [1.5, 1.3, 1.1, 0.9, 0.75, 0.7][s.f];
      sparkle(c, "glint", 322, 312, 34 * gl, PAL.white, 0.15);
      if (gl > 1.1) burst(c, 322, 312, 34 * gl * 0.85, 34 * gl * 1.25, 4, Math.PI / 4, TAU, 2.2);
      const pop = s.anim === "tap" ? [1.3, 1.5, 1.25, 1.1, 1, 1][s.f] : 1;
      exclaim(c, "bang", 196, 96 + jolt, 92 * pop, PAL.red, 0.18);
      if (s.anim === "tap" && s.f < 3) burst(c, 196, 92 + jolt, 52, 68, 5, -2.6, 2.4, 2.4);
    },
  },

  /* piiquóa — to peek over at: Bun's eyes over a garden wall, sliding side to side. */
  peek: {
    slug: "piiquóa", en: "to peek over at; to sneak a look", alt: "Bun peeking over a stone wall, only ears, eyes and paws showing",
    idle: { frames: 4, hold: [1.0, 0.35, 1.0, 0.35] },    // the eyes slide left… and right
    tap: { frames: 6, fps: 5 },                           // ducks down, then pops up for a better look
    draw(c, s) {
      const X = 200, hR = 74;
      const dy = s.anim === "tap" ? [24, 40, 16, -12, -12, 4][s.f] : 0;
      const gaze = s.anim === "idle" ? [-1, 0, 1, 0][s.f] : [0, 0, -1, 1, 1, 0][s.f];
      head(c, X, 238 + dy, "Bun", { hR, expression: "neutral", gazeX: gaze });
      const top = 244;
      rrect(c, "wall", PAL.grey, 30, top, 340, 112, 6);
      // stones
      const r = rng(5);
      ink(c, 1.6, () => {
        for (let row = 0; row < 4; row++) {
          const y = top + 18 + row * 26; c.moveTo(34, y + 6); c.lineTo(366, y + 6 + (r() - 0.5) * 3);
          for (let x = 30 + (row % 2) * 34 + 30; x < 360; x += 68) { c.moveTo(x, y + 6); c.lineTo(x + (r() - 0.5) * 4, y + 32); }
        }
      }, 0.45);
      rrect(c, "wall-cap", PAL.stone, 22, top - 10, 356, 24, 8);
      glaze(c, "wall-shade", PAL.slate, 0.3, () => c.rect(32, top + 84, 336, 26));
      const hy = top - 6 + Math.max(0, dy - 20) * 0.4;
      if (dy < 30) for (const sg of [-1, 1]) mitt(c, X + sg * 92, hy, -Math.PI / 2 + sg * 0.15, { colour: "hsl(345 58% 78%)", part: "paw" + sg, r: 20 });
      if (s.anim === "tap" && s.f === 3) burst(c, X, 150, 104, 124, 5, -Math.PI / 2 - 0.9, 1.8, 2.2);
    },
  },

  /* barhauss — to process, to work through: slow gears turning in a calm thought cloud. */
  "process-gears": {
    slug: "barhaass", en: "to process; to work through over time", alt: "Mabel calmly thinking, a thought cloud of slowly turning gears above",
    idle: { frames: 4, fps: 3 },                          // the gears turn slowly
    tap: { frames: 8, fps: 8 },                           // they whirr round faster, a puff of effort
    shadow: [130, 372, 100, 10],
    draw(c, s) {
      const X = 128, Y = 238, hR = 50;
      bust(c, X, Y, "Mabel", { hR, expression: s.anim === "tap" ? "pondering" : "content", shirt: PAL.sky, gazeX: 0.5, blink: s.anim === "idle" && s.f === 3 ? 0.08 : 0 });
      const cx = 266, cy = 120;
      thoughtCloud(c, "cloud", cx, cy, 104, 74, [[190, 196, 13], [166, 216, 8]], { seed: 11 });
      const pitch1 = TAU / 10, rot1 = s.anim === "idle" ? pitch1 * s.t : pitch1 * 4 * s.t;
      const g1 = [240, 126, 44, 10], b2 = -0.55, g2 = [g1[0] + Math.cos(b2) * 66, g1[1] + Math.sin(b2) * 66, 30, 7];
      const b3 = 0.35, g3 = [g1[0] + Math.cos(b3) * 63, g1[1] + Math.sin(b3) * 63, 26, 6];
      const mesh = (b, n2) => b + Math.PI - Math.PI / n2 - (rot1 - b) * 10 / n2;
      gear(c, "gear-a", g1[0], g1[1], g1[2], g1[3], rot1, PAL.brass);
      gear(c, "gear-b", g2[0], g2[1], g2[2], g2[3], mesh(b2, 7), PAL.steel);
      gear(c, "gear-c", g3[0], g3[1], g3[2], g3[3], mesh(b3, 6), PAL.toast);
      if (s.anim === "tap") {
        ink(c, 2, () => { c.arc(g1[0], g1[1], 52, -2.6, -1.6); c.moveTo(g2[0] + 38 * Math.cos(-0.4), g2[1] + 38 * Math.sin(-0.4)); c.arc(g2[0], g2[1], 38, -0.4, 0.5); }, 0.7);
      }
    },
  },

  /* thokss — to focus, concentrate: threading a needle, brows knitted, tongue out. */
  focus: {
    slug: "thokss", en: "to focus; to concentrate", alt: "Biscuit, brows knitted and tongue poking out, carefully threading a needle",
    idle: { frames: 4, fps: 4 },                          // the thread tip trembles at the eye
    tap: { frames: 6, fps: 5 },                           // …and through! a beam of relief
    shadow: [160, 372, 110, 10],
    draw(c, s) {
      const X = 126, Y = 222, hR = 58, NX = 304;
      const done = s.anim === "tap" && s.f >= 3 && s.f <= 4;
      bust(c, X, Y, "Biscuit", { hR, expression: done ? "beaming" : "neutral", shirt: PAL.rose, gazeX: 1 });
      if (!done) {
        brows(c, X, Y, hR, "Biscuit", "knit");
        const my = Y + hR * (0.5 - 0.175);
        ellipse(c, "tongue", PAL.blush, X + hR * 0.2, my + hR * 0.08, hR * 0.075, hR * 0.1, -0.3);
      }
      // the needle hand
      const hand = skinOf("Biscuit"), EY = Y - 84;
      // the thread hand comes across the chest; the needle hand is raised
      const tip = s.anim === "idle" ? [[NX - 13, EY + 2], [NX - 16, EY - 2], [NX - 12, EY + 3], [NX - 17, EY]][s.f]
        : [[NX - 10, EY], [NX - 3, EY], [NX + 20, EY - 4], [NX + 30, EY - 6], [NX + 30, EY - 6], [NX - 13, EY + 2]][s.f];
      arm(c, X + 76, Y + 90, [[X + 204, Y + 112], [NX, Y + 14]], { sleeve: PAL.rose, hand, r: 19, part: "arm-r" });
      tube(c, "needle", PAL.steel, [[NX + 2, Y - 2], [NX + 2, EY - 16]], 7, false);
      arm(c, X - 74, Y + 90, [[X - 34, Y + 128], [X + 72, Y + 116], [X + 114, Y + 12]], { sleeve: PAL.rose, hand, r: 18, part: "arm-l" });
      tube(c, "thread", PAL.red, [[X + 118, Y - 4], [lerp(X + 118, tip[0], 0.45), lerp(Y - 4, tip[1], 0.55) + 4], tip], 4);
      ink(c, 1.8, () => c.ellipse(NX, EY, 1.8, 7, 0, 0, TAU));
      if (!done) burst(c, NX, EY, 22, 34, 4, Math.PI * 0.72, Math.PI * 0.9, 2);
      else burst(c, NX + 14, EY - 4, 28, 46, 8, 0, TAU, 2.2);
    },
  },

  /* bényǫ — an opinion, a view: two speakers, a thumbs-up and a thumbs-down. */
  opinion: {
    slug: "bényǫ", en: "an opinion; a view", alt: "Ollie and Bun side by side, one saying thumbs-up and the other thumbs-down",
    idle: { frames: 2, fps: 1.6 },                        // the bubbles bob in turn
    tap: { frames: 6, fps: 6 },                           // both thumbs pump: up! down!
    shadow: [200, 372, 170, 9],
    draw(c, s) {
      const bobL = s.anim === "idle" ? [-4, 0][s.f] : 0, bobR = s.anim === "idle" ? [0, -4][s.f] : 0;
      const pump = s.anim === "tap" ? [0, 1, 0, 1, 0, 0][s.f] : 0;
      bust(c, 106, 266, "Ollie", { hR: 42, expression: "content", shirt: PAL.leaf, gazeX: -0.3 });
      bust(c, 294, 266, "Bun", { hR: 42, expression: "pondering", shirt: PAL.plum, gazeX: 0.3 });
      speechBubble(c, "bubble-l", 34, 58 + bobL, 144, 116, 112, 216, PAL.white);
      thumb(c, "thumb-l", 106, 140 + bobL - pump * 10, 58, true, skinOf("Ollie"));
      speechBubble(c, "bubble-r", 222, 58 + bobR, 144, 116, 268, 190, PAL.white);
      thumb(c, "thumb-r", 294, 96 + bobR + pump * 10, 58, false, skinOf("Bun"));
      if (pump) { burst(c, 106, 92, 40, 52, 3, -2.2, 1.3, 2); burst(c, 294, 144, 40, 52, 3, 0.9, 1.3, 2); }
    },
  },

  /* bemmw — to remember: a red string tied round a raised finger. */
  remember: {
    slug: "bemmw", en: "to remember; to recall", alt: "Pip looking at a red string bow tied round a raised finger",
    idle: { frames: 4, fps: 3 },                          // the string's ends sway
    tap: { frames: 6, fps: 4 },                           // the memory comes back: a cloud with a birthday cake
    shadow: [150, 372, 104, 10],
    draw(c, s) {
      const X = 136, Y = 238, hR = 52, FX = 300, FY = 206;
      const back = s.anim === "tap" && s.f >= 2 && s.f <= 4;
      const skin = skinOf("Pip");
      bust(c, X, Y, "Pip", { hR, expression: back ? "resolute" : "pondering", shirt: PAL.mint, psi: 0.2, gazeX: 1 });
      tube(c, "arm", PAL.mint, [[X + 70, Y + 64], [X + 160, Y + 74], [FX, FY + 20]], 24);
      tube(c, "finger", skin, [[FX + 4, FY - 6], [FX + 5, FY - 78]], 18);
      shape(c, "fist", skin, () => c.roundRect(FX - 20, FY - 22, 42, 40, 14));
      ellipse(c, "fist-thumb", skin, FX - 8, FY - 4, 14, 8, -0.3);
      ink(c, 1.4, () => { c.moveTo(FX + 8, FY + 2); c.lineTo(FX + 20, FY + 2); c.moveTo(FX + 8, FY + 10); c.lineTo(FX + 20, FY + 10); }, 0.5);
      const sw = s.anim === "idle" ? wave(s) * 5 : 0, ky = FY - 46;
      tube(c, "string-ends", PAL.red, [[FX + 5, ky], [FX - 4 + sw, ky + 16], [FX - 10 + sw * 1.4, ky + 32]], 4.5);
      tube(c, "string-ends2", PAL.red, [[FX + 5, ky], [FX + 14 + sw, ky + 18], [FX + 16 + sw * 1.4, ky + 34]], 4.5);
      tube(c, "string", PAL.red, [[FX - 5, ky + 2], [FX + 15, ky - 2]], 6, false);
      tube(c, "bow-l", PAL.red, [[FX + 4, ky], [FX - 10, ky - 14], [FX - 18, ky - 4], [FX - 8, ky + 4], [FX + 4, ky]], 4.5);
      tube(c, "bow-r", PAL.red, [[FX + 6, ky], [FX + 18, ky - 16], [FX + 28, ky - 6], [FX + 18, ky + 4], [FX + 6, ky]], 4.5);
      circle(c, "knot", PAL.red, FX + 5, ky, 5);
      if (s.anim === "tap" && s.f <= 4) {
        const full = thoughtCloud(c, "cloud", 118, 92, 74, 52, [[150, 154, 10], [164, 172, 6]], { seed: 9, show: Math.min(1, (s.f + 1) / 3) });
        if (full) {
          rrect(c, "cake", PAL.pink, 88, 96, 60, 30, 6);
          shape(c, "icing", PAL.white, () => { c.moveTo(88, 104); c.quadraticCurveTo(88, 92, 100, 92); c.lineTo(136, 92); c.quadraticCurveTo(148, 92, 148, 104); c.quadraticCurveTo(142, 110, 136, 104); c.quadraticCurveTo(130, 110, 124, 104); c.quadraticCurveTo(118, 110, 112, 104); c.quadraticCurveTo(106, 110, 100, 104); c.quadraticCurveTo(94, 110, 88, 104); c.closePath(); });
          tube(c, "candle", PAL.sky, [[118, 90], [118, 72]], 7, false);
          blob(c, "flame", PAL.yolk, [[118, 56], [124, 66], [118, 71], [112, 66]]);
        }
      }
      if (back && s.f === 2) burst(c, FX + 5, ky - 6, 34, 48, 5, -Math.PI / 2 - 1, 2, 2.2);
    },
  },

  /* nox — to note, to attend to deliberately: a hand jotting in a notebook. */
  "take-note": {
    slug: "nox", en: "to note; to jot down; to commit to memory", alt: "a hand writing with a yellow pencil in a spiral notepad",
    idle: { frames: 3, fps: 4 },                          // the pencil scritches at the line's end
    tap: { frames: 7, fps: 6 },                           // a new line is written, then ticked
    shadow: [200, 360, 140, 12, 0.7],
    draw(c, s) {
      c.save(); c.translate(190, 226); c.rotate(-0.1);
      rrect(c, "pad", PAL.cream, -120, -116, 230, 252, 10);
      ink(c, 1.1, () => { for (let k = 0; k < 6; k++) { c.moveTo(-104, -50 + k * 32); c.lineTo(96, -50 + k * 32); } }, 0.22);
      rrect(c, "pad-top", PAL.sky, -120, -116, 230, 30, 8);
      ink(c, 2.2, () => { for (let k = 0; k < 8; k++) { const x = -100 + k * 27; c.moveTo(x, -98); c.bezierCurveTo(x - 7, -116, x + 9, -128, x + 6, -106); } });
      const line = (y, len, seed, a = 0.85) => {
        const r = rng(seed); let end = -96;
        ink(c, 2, () => { c.moveTo(-96, y); for (let xx = -96; xx < -96 + len - 8; xx += 10) { c.quadraticCurveTo(xx + 3, y - 4 - r() * 3, xx + 5, y + (r() - 0.5) * 2); c.quadraticCurveTo(xx + 8, y + 3, xx + 10, y); end = xx + 10; } }, a);
        return end;
      };
      line(-56, 176, 3); line(-24, 150, 4); const e3 = line(8, 168, 5);
      const len = s.anim === "tap" ? [30, 70, 110, 140, 140, 140, 0][s.f] : 0;
      let tx = e3 + (s.anim === "idle" ? [0, 5, -3][s.f] : 0), ty = 8;
      if (len > 0) { tx = line(40, len, 6); ty = 40; }
      if (s.anim === "tap" && s.f >= 4) { inkLine(c, [[-116, 36], [-109, 46], [-98, 26]], 2.6); ty = 40 - (s.f - 3) * 8; }
      // the pencil (tip at tx, ty) and the hand
      const dx = 0.56, dy = -0.83, P = (k, o = 0) => [tx + dx * k - dy * o, ty + dy * k + dx * o];
      poly(c, "pencil-wood", PAL.tan, [P(0), P(26, -8), P(26, 8)]);
      inkDot(c, ...P(3), 2.6);
      tube(c, "pencil", PAL.butter, [P(28), P(150)], 17, false);
      tube(c, "pencil-band", PAL.steel, [P(150), P(160)], 18, false);
      tube(c, "pencil-eraser", PAL.pink, [P(164), P(172)], 16, false);
      inkLine(c, [P(30, 2.5), P(148, 2.5)], 1.2, 0.4);
      arm(c, 158, 146, [[150, 120], P(46, 10)], { sleeve: PAL.denim, r: 21, width: 30 });
      c.restore();
    },
  },

  /* béaksoé — reason, explanation: Mabel points at "rain → umbrella" on an easel. */
  reason: {
    slug: "béaksoé", en: "a reason; an explanation", alt: "Mabel pointing at an easel diagram: a rain cloud, an arrow, an umbrella",
    idle: { frames: 4, hold: [1.4, 0.4, 1.4, 0.4] },      // the pointer rests on the arrow, then lifts a little
    tap: { frames: 6, fps: 6 },                           // tap, tap on the arrow: because!
    shadow: [230, 362, 160, 10],
    draw(c, s) {
      const X = 96, Y = 252, hR = 44;
      // easel
      tube(c, "easel-back", PAL.bark, [[272, 200], [272, 344]], 10, false);
      tube(c, "easel-leg-l", PAL.wood, [[200, 190], [178, 356]], 11, false);
      tube(c, "easel-leg-r", PAL.wood, [[344, 190], [366, 356]], 11, false);
      rrect(c, "board-frame", PAL.wood, 174, 60, 196, 160, 8);
      rrect(c, "board", PAL.white, 184, 70, 176, 140, 4);
      rrect(c, "ledge", PAL.bark, 180, 216, 184, 12, 4);
      // cause: a rain cloud
      blob(c, "rain-cloud", PAL.slate, [[200, 126], [208, 108], [224, 104], [236, 94], [256, 100], [262, 116], [254, 128], [212, 130]]);
      ink(c, 2, () => { for (const [x, y] of [[212, 142], [228, 150], [244, 142], [220, 166], [240, 170]]) { c.moveTo(x, y); c.lineTo(x - 3, y + 10); } }, 0.8);
      // therefore: an arrow
      const tapping = s.anim === "tap" && (s.f === 1 || s.f === 3);
      if (tapping) glaze(c, "arrow-glow", PAL.butter, 0.5, () => c.ellipse(286, 136, 22, 14, 0, 0, TAU));
      ink(c, 3, () => { c.moveTo(268, 136); c.lineTo(302, 136); c.moveTo(292, 126); c.lineTo(304, 136); c.lineTo(292, 146); });
      // effect: an umbrella
      shape(c, "umbrella", PAL.red, () => { c.moveTo(310, 132); c.bezierCurveTo(310, 98, 356, 98, 356, 132); c.quadraticCurveTo(349, 125, 341, 132); c.quadraticCurveTo(333, 125, 325, 132); c.quadraticCurveTo(317, 125, 310, 132); c.closePath(); });
      ink(c, 2.4, () => { c.moveTo(333, 104); c.lineTo(333, 160); c.quadraticCurveTo(333, 170, 325, 168); c.quadraticCurveTo(320, 166, 321, 160); });
      // the explainer
      const g = bust(c, X, Y, "Mabel", { hR, expression: "resolute", shirt: PAL.lilac, psi: 0.25, gazeX: 1 });
      const tip = s.anim === "idle" ? [[276, 146], [272, 158], [276, 146], [272, 158]][s.f] : [[268, 164], [280, 142], [266, 162], [280, 142], [270, 160], [276, 146]][s.f];
      const wx = 196, wy = 252;
      tube(c, "pointer", PAL.bark, [[wx - 6, wy + 8], tip], 5, false);
      arm(c, g.shoulderR[0] - 6, g.shoulderR[1], [[g.shoulderR[0] + 28, wy + 44], [wx, wy]], { sleeve: PAL.lilac, hand: skinOf("Mabel"), r: 16 });
      if (tapping) burst(c, tip[0], tip[1], 10, 20, 3, -2.4, 1.4, 2);
    },
  },
};
