/* word-art/words/travel-work.js — picture-dictionary drawings, theme "travel-work".
   Contract: ../README.md. Each key is a drawing id (English, kebab-case). */

import { PAL, INK, TAU, shape, blob, ellipse, circle, rrect, poly, tube, glaze, ink, inkLine, inkDot, hatch, burst, scribble, head, wave, rng, lerp, clamp, wobblyRing, blobPath, curvePath } from "../kit.js";
import { bust, arm, mitt, skinOf } from "../motifs/cast.js";
import { car, coin, coinStack, banknote, suitcase, walker, pencil } from "../motifs/travel-work.js";

/** Exhaust puffs drifting left from (x, y), phase u 0…1. */
function puffs(c, x, y, u, n = 3) {
  for (let i = 0; i < n; i++) {
    const ph = (u + i / n) % 1;
    circle(c, "puff" + i, PAL.cloud, x - 6 - ph * 34, y - 4 - ph * 46, 6 + ph * 11);
  }
}

function plateShadow(c) { glaze(c, "under-shadow", PAL.stone, 0.22, () => { c.ellipse(200, 338, 150, 12, 0, 0, TAU); }); }

export default {
  car: {
    slug: "beikw", en: "car", alt: "a little red car in side view",
    idle: { frames: 4, fps: 4 },                          // engine idling: a shiver and exhaust puffs
    tap: { frames: 8, fps: 8 },                           // drives off to the right and comes back from the left
    shadow: [200, 342, 150, 11],
    draw(c, s) {
      if (s.anim === "idle") {
        const g = car(c, 214, 342, { bob: [0, 1.5, 0, 1][s.f], w: 304 });
        puffs(c, g.exhaust[0], g.exhaust[1], s.t);
        return;
      }
      const dx = [0, 26, 130, 330, 600, -330, -110, -16][s.f];
      if (s.f === 0) { const g = car(c, 214, 342, { bob: -3, w: 304 }); circle(c, "puff0", PAL.cloud, g.exhaust[0] - 10, g.exhaust[1] - 12, 16); circle(c, "puff1", PAL.cloud, g.exhaust[0] - 18, g.exhaust[1] - 44, 12); return; }
      if (s.f === 4) { // the car is gone: dust and speed lines across the empty road
        for (let i = 0; i < 3; i++) circle(c, "puff" + i, PAL.cloud, 90 + i * 70, 318 - i * 8, 18 - i * 3);
        inkLine(c, [[120, 270], [330, 270]], 2, 0.5); inkLine(c, [[160, 296], [360, 296]], 2, 0.5);
        return;
      }
      const g = car(c, 214 + dx, 342, { w: 304, spin: s.f * 1.3, bob: s.f === 7 ? 3 : 0 });
      if (s.f !== 7) ink(c, 2.4, () => { for (let i = 0; i < 3; i++) { const yy = 230 + i * 34, x0 = g.L - 20 - i * 10; c.moveTo(x0, yy); c.lineTo(x0 - 70, yy); } }, 0.7);
      if (s.f <= 3) circle(c, "puff0", PAL.cloud, g.exhaust[0] - 18, g.exhaust[1], 14);
    },
  },

  drive: {
    slug: "ṙiib", en: "to drive", alt: "a driver at the wheel, seen through the windscreen",
    idle: { frames: 4, fps: 4 },                          // the road hums under the car
    tap: { frames: 8, fps: 7 },                           // turns the wheel left and right
    shadow: [200, 350, 156, 12],
    draw(c, s) {
      const turn = s.anim === "tap" ? [0.35, 0.7, 0.7, 0.3, -0.3, -0.7, -0.6, -0.2][s.f] : 0;
      const bob = s.anim === "idle" ? [0, 1.5, 0, 1][s.f] : 0;
      c.save(); c.translate(200, 350); c.rotate(-turn * 0.06); c.translate(-200, -350 - bob);
      // tyres
      rrect(c, "tyre-l", PAL.night, 76, 290, 52, 58, 14); rrect(c, "tyre-r", PAL.night, 272, 290, 52, 58, 14);
      // cabin and windscreen
      shape(c, "cabin", PAL.tomato, () => { c.moveTo(78, 250); c.bezierCurveTo(88, 170, 104, 98, 140, 92); c.lineTo(260, 92); c.bezierCurveTo(296, 98, 312, 170, 322, 250); c.closePath(); });
      ellipse(c, "mirror-l", PAL.tomato, 66, 196, 18, 13); ellipse(c, "mirror-r", PAL.tomato, 334, 196, 18, 13);
      shape(c, "glass", PAL.sky, () => { c.moveTo(102, 246); c.bezierCurveTo(110, 180, 122, 116, 148, 110); c.lineTo(252, 110); c.bezierCurveTo(278, 116, 290, 180, 298, 246); c.closePath(); });
      // the driver
      const b = bust(c, 200, 172, "Pip", { hR: 40, shirt: PAL.yolk, expression: "resolute", tilt: turn * 14, blink: s.anim === "idle" && s.f === 2 ? 0.08 : 0 });
      // steering wheel and hands on it
      c.part = "wheel"; c.strokeStyle = PAL.stone; c.lineWidth = 9; c.tag = null; c.globalAlpha = 1;
      c.beginPath(); c.ellipse(200, 236, 52, 22, 0, 0, TAU); c.stroke();
      const hand = (side) => { const a = Math.PI + (side > 0 ? Math.PI : 0) - side * 0.5 + turn; return [200 + Math.cos(a) * 52, 236 + Math.sin(a) * 22]; };
      const hl = hand(-1), hr = hand(1);
      arm(c, b.shoulderL[0] + 6, b.shoulderL[1], [[hl[0] - 6, hl[1] + 6], hl], { sleeve: PAL.yolk, width: 20, hand: b.skin, part: "arm-l", r: 15 });
      arm(c, b.shoulderR[0] - 6, b.shoulderR[1], [[hr[0] + 6, hr[1] + 6], hr], { sleeve: PAL.yolk, width: 20, hand: b.skin, part: "arm-r", r: 15 });
      // bonnet, lamps, grille, bumper
      shape(c, "bonnet", PAL.tomato, () => { c.moveTo(70, 252); c.bezierCurveTo(120, 240, 280, 240, 330, 252); c.bezierCurveTo(346, 270, 346, 312, 334, 322); c.lineTo(66, 322); c.bezierCurveTo(54, 312, 54, 270, 70, 252); c.closePath(); });
      circle(c, "lamp-l", PAL.butter, 102, 280, 19); circle(c, "lamp-r", PAL.butter, 298, 280, 19);
      rrect(c, "grille", PAL.grey, 150, 270, 100, 30, 10);
      ink(c, 1.6, () => { for (let i = 0; i < 4; i++) { c.moveTo(162 + i * 25, 276); c.lineTo(162 + i * 25, 294); } }, 0.6);
      rrect(c, "bumper", PAL.grey, 62, 312, 276, 22, 10);
      rrect(c, "plate", PAL.white, 172, 314, 56, 18, 4);
      inkLine(c, [[112, 124], [124, 112]], 2, 0.45); inkLine(c, [[262, 112], [278, 128]], 2, 0.45);
      c.restore();
      // motion: speed lines streaming past the sides
      const ph = s.anim === "idle" ? s.t : s.f / s.n;
      ink(c, 2.2, () => {
        for (let i = 0; i < 3; i++) { const u = (ph + i / 3) % 1, yy = 150 + i * 60; c.moveTo(44 - u * 14, yy + u * 10); c.lineTo(30 - u * 4, yy + 4 + u * 12); c.moveTo(356 + u * 14, yy + u * 10); c.lineTo(370 + u * 4, yy + 4 + u * 12); }
      }, 0.6);
      if (s.anim === "tap") burst(c, 200, 236, 64, 80, 3, turn > 0 ? -2.6 : -0.9, 0.8, 2);
    },
  },

  "parking-lot": {
    slug: "bárkennó", en: "parking lot", alt: "a parking lot from above: painted bays, parked cars and a P sign",
    idle: { frames: 2, fps: 2 },                          // a parked car's indicator blinks
    tap: { frames: 8, fps: 6 },                           // a car drives in and parks in the empty bay
    draw(c, s) {
      rrect(c, "asphalt", PAL.grey, 30, 46, 340, 310, 26);
      const r = rng(4);
      for (let i = 0; i < 26; i++) inkDot(c, 44 + r() * 312, 60 + r() * 282, 1.2 + r(), 0.35);
      // bay lines
      for (let i = 0; i < 5; i++) tube(c, "bay" + i, PAL.white, [[58 + i * 71, 62], [58 + i * 71, 188]], 7, false);
      tube(c, "bay-back", PAL.white, [[58, 62], [342, 62]], 7, false);
      const topCar = (part, col, cx, cy, a, blink) => {
        c.save(); c.translate(cx, cy); c.rotate(a);
        rrect(c, part, col, -26, -46, 52, 92, 16);
        rrect(c, part + "-ws", PAL.sky, -20, -24, 40, 18, 6);
        rrect(c, part + "-rw", PAL.sky, -18, 20, 36, 12, 5);
        ink(c, 1.4, () => { c.moveTo(-14, 0); c.lineTo(14, 0); }, 0.4);
        if (blink) { circle(c, part + "-ind", PAL.orange, -21, 40, 6); circle(c, part + "-ind2", PAL.orange, -21, -40, 6); }
        c.restore();
      };
      topCar("car-a", PAL.red, 93, 128, 0, s.anim === "idle" && s.f === 1);
      topCar("car-b", PAL.butter, 164, 130, 0.03, false);
      topCar("car-d", PAL.teal, 306, 126, -0.02, false);
      // the lane arrow
      ink(c, 3, () => { c.moveTo(330, 262); c.lineTo(236, 262); c.moveTo(250, 250); c.lineTo(236, 262); c.lineTo(250, 274); }, 0.5);
      // P sign painted at the corner
      rrect(c, "sign", PAL.blue, 54, 236, 92, 92, 16);
      tube(c, "sign-p", PAL.white, [[84, 308], [84, 258], [106, 258], [118, 270], [106, 284], [84, 284]], 13, false);
      // a car arriving (tap): along the lane, then up into bay 3
      if (s.anim === "tap") {
        const path = [[356, 290, -1.57], [318, 290, -1.57], [280, 290, -1.4], [244, 270, -0.6], [236, 236, -0.1], [235, 190, 0], [235, 150, 0], [235, 130, 0]][s.f];
        topCar("car-c", PAL.lilac, path[0], path[1], path[2], false);
        if (s.f < 7) { const [x, y, a] = path; ink(c, 2, () => { for (const o of [-14, 14]) { const px = x + Math.cos(a) * o - Math.sin(a) * 56, py = y + Math.sin(a) * o + Math.cos(a) * 56; c.moveTo(px, py); c.lineTo(px - Math.sin(a) * 26, py + Math.cos(a) * 26); } }, 0.55); }
      }
    },
  },

  bridge: {
    slug: "baaṙits", en: "bridge", alt: "an arched stone bridge over a river",
    idle: { frames: 3, fps: 3 },                          // the water ripples
    tap: { frames: 8, fps: 6 },                           // a little sailing boat passes under the arch
    draw(c, s) {
      // water
      shape(c, "water", PAL.sea, () => { c.moveTo(24, 250); c.bezierCurveTo(120, 244, 280, 244, 376, 250); c.lineTo(376, 346); c.bezierCurveTo(280, 354, 120, 354, 24, 346); c.closePath(); });
      glaze(c, "water-deep", PAL.teal, 0.35, () => { c.ellipse(200, 300, 110, 22, 0, 0, TAU); });
      const ph = s.anim === "idle" ? s.f : s.f % 3;
      ink(c, 1.8, () => {
        for (let i = 0; i < 7; i++) { const x = 50 + ((i * 53 + ph * 14) % 300), y = 300 + ((i * 29) % 46); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 5, x + 16, y); c.quadraticCurveTo(x + 24, y + 5, x + 32, y); }
      }, 0.55);
      // the boat goes between the water and the bridge, so the piers hide it
      if (s.anim === "tap") {
        const bx = lerp(-40, 440, s.f / (s.n - 1)), by = 300 + [0, 2, 0, -2][s.f % 4];
        shape(c, "hull", PAL.red, () => { c.moveTo(bx - 52, by - 18); c.lineTo(bx + 54, by - 18); c.quadraticCurveTo(bx + 44, by + 8, bx + 28, by + 10); c.lineTo(bx - 34, by + 10); c.quadraticCurveTo(bx - 46, by + 3, bx - 52, by - 18); c.closePath(); });
        tube(c, "mast", PAL.bark, [[bx, by - 18], [bx, by - 102]], 5, false);
        poly(c, "sail", PAL.white, [[bx + 4, by - 100], [bx + 4, by - 26], [bx + 50, by - 26]]);
        poly(c, "sail2", PAL.butter, [[bx - 4, by - 86], [bx - 4, by - 26], [bx - 34, by - 26]]);
        glaze(c, "wake", PAL.white, 0.5, () => { c.ellipse(bx - 60, by + 8, 26, 4, 0, 0, TAU); });
      }
      // banks
      blob(c, "bank-l", PAL.leaf, [[24, 236], [62, 242], [74, 276], [56, 304], [24, 308]], 0.8);
      blob(c, "bank-r", PAL.leaf, [[376, 236], [338, 242], [326, 276], [344, 304], [376, 308]], 0.8);
      // the bridge: a humped deck with one arch
      shape(c, "bridge", PAL.tan, () => {
        c.moveTo(26, 186); c.quadraticCurveTo(200, 104, 374, 186); c.lineTo(374, 248); c.lineTo(296, 248);
        c.bezierCurveTo(292, 196, 256, 178, 200, 178); c.bezierCurveTo(144, 178, 108, 196, 104, 248);
        c.lineTo(26, 248); c.closePath();
      });
      // piers into the water
      rrect(c, "pier-l", PAL.tan, 70, 240, 40, 60, 4); rrect(c, "pier-r", PAL.tan, 290, 240, 40, 60, 4);
      glaze(c, "pier-shadow", PAL.coffee, 0.25, () => { c.moveTo(108, 246); c.bezierCurveTo(112, 198, 148, 186, 200, 186); c.bezierCurveTo(252, 186, 288, 198, 292, 246); c.lineTo(286, 246); c.bezierCurveTo(282, 202, 250, 192, 200, 192); c.bezierCurveTo(150, 192, 118, 202, 114, 246); c.closePath(); });
      // the parapet
      tube(c, "parapet", PAL.stone, [[26, 176], [110, 146], [200, 130], [290, 146], [374, 176]], 11);
      // stones
      ink(c, 1.6, () => {
        const row = (y0, x0, x1) => { c.moveTo(x0, y0); c.lineTo(x1, y0); };
        row(214, 34, 104); row(214, 296, 368); row(232, 34, 102); row(232, 298, 368);
        for (const [x, y] of [[60, 196], [88, 220], [52, 238], [320, 220], [348, 196], [330, 238], [136, 156], [200, 146], [264, 156], [170, 170], [232, 170]]) { c.moveTo(x, y); c.lineTo(x, y + 14); }
        // voussoirs round the arch
        for (let i = 1; i < 8; i++) { const a = Math.PI + (i / 8) * Math.PI, px = 200 + Math.cos(a) * 96, py = 248 + Math.sin(a) * 70; c.moveTo(px, py); c.lineTo(200 + Math.cos(a) * 116, 248 + Math.sin(a) * 88); }
      }, 0.55);
      // reflection of the arch in the water
      glaze(c, "reflect", PAL.teal, 0.3, () => { c.moveTo(112, 300); c.bezierCurveTo(130, 336, 270, 336, 288, 300); c.closePath(); });
    },
  },

  arrive: {
    slug: "meikx", sense: 1, en: "to arrive, to make it", alt: "a traveller with a suitcase reaching an open, glowing door",
    idle: { frames: 4, hold: [1.4, 0.3, 0.3, 0.3] },      // cheers on the doorstep
    tap: { frames: 7, fps: 6 },                           // walks up the path to the door, which swings open
    draw(c, s) {
      const tap = s.anim === "tap";
      const x = tap ? [66, 96, 124, 148, 166, 172, 172][s.f] : 172;
      const step = tap && s.f < 5 ? [-1, 0, 1, 0, -1][s.f] : 0;
      const open = !tap || s.f >= 4;
      // door: frame, opening (warm light) or closed leaf
      rrect(c, "doorframe", PAL.bark, 254, 104, 110, 240, 8);
      if (open) {
        rrect(c, "doorway", PAL.butter, 266, 116, 86, 228, 4);
        glaze(c, "glow", PAL.yolk, 0.35, () => { c.moveTo(266, 344); c.lineTo(352, 344); c.lineTo(330, 362); c.lineTo(200, 362); c.closePath(); });
        poly(c, "leaf", PAL.wood, [[352, 116], [374, 104], [374, 356], [352, 344]]);
      } else {
        rrect(c, "leaf", PAL.wood, 266, 116, 86, 228, 4);
        inkDot(c, 276, 236, 4);
      }
      rrect(c, "mat", PAL.rose, 236, 340, 132, 14, 6);
      // a dotted path behind the traveller
      ink(c, 2.4, () => { for (let px = 30; px < x - 50; px += 26) { c.moveTo(px, 346); c.lineTo(px + 12, 346); } }, 0.55);
      const cheer = !tap && s.f > 0, wave1 = s.f % 2;
      walker(c, x, 344, "Bun", {
        step, shirt: PAL.leaf, trousers: PAL.denim, psi: 0.55, expression: open ? "beaming" : "content",
        armBack: (g) => {
          const [sx, sy] = g.shoulder;
          if (open) arm(c, sx - 10, sy, [[sx - 44, sy - 50], [sx - (cheer && wave1 ? 70 : 60), sy - 118]], { sleeve: PAL.leaf, width: 20, hand: g.skin, r: 15, part: "arm-b", open: true });
          else arm(c, sx - 10, sy, [[sx - 24, sy + 34], [sx - 34, sy + 66]], { sleeve: PAL.leaf, width: 20, hand: g.skin, r: 14, part: "arm-b" });
        },
        armFront: (g) => {
          const [sx, sy] = g.shoulder;
          suitcase(c, x + 50, 344, { w: 66, h: 54, colour: PAL.ochre });
          arm(c, sx + 8, sy, [[sx + 30, sy + 36], [x + 46, 280]], { sleeve: PAL.leaf, width: 20, hand: g.skin, r: 14, part: "arm-f" });
        },
      });
      if (open && (!tap || s.f >= 5)) burst(c, x + 54, 92, 16, 30, 5, -2.4, 1.8, 2.4);
    },
  },

  ready: {
    slug: "meikx", sense: 2, en: "to become ready, to come together", alt: "a loaf of bread risen high out of its tin, golden and steaming",
    idle: { frames: 4, fps: 4 },                          // the finished loaf steams
    tap: { frames: 7, fps: 5 },                           // pale dough rises and browns, and the timer dings
    draw(c, s) {
      const tap = s.anim === "tap", k = tap ? s.f / (s.n - 1) : 1;
      const doneish = k > 0.6;
      ellipse(c, "board", PAL.wood, 180, 334, 150, 18);
      // the loaf: its dome grows with k
      const h = lerp(14, 104, k), w = lerp(96, 126, k);
      shape(c, "loaf", doneish ? PAL.toast : (k > 0.3 ? PAL.caramel : PAL.cream), () => {
        c.moveTo(180 - w + 6, 236); c.bezierCurveTo(180 - w - 6, 236 - h * 0.9, 180 - w * 0.5, 236 - h * 1.25, 180, 236 - h * 1.2);
        c.bezierCurveTo(180 + w * 0.5, 236 - h * 1.25, 180 + w + 6, 236 - h * 0.9, 180 + w - 6, 236); c.closePath();
      });
      if (k > 0.3) ink(c, 2.2, () => { for (const dx of [-50, 0, 50]) { c.moveTo(180 + dx - 18, 236 - h * 0.85); c.quadraticCurveTo(180 + dx, 236 - h * 1.05, 180 + dx + 18, 236 - h * 0.85); } }, 0.6 * Math.min(1, k * 1.5));
      if (doneish) glaze(c, "crust-glow", PAL.crust, 0.35, () => { c.ellipse(180, 236 - h * 0.5, w * 0.8, h * 0.45, 0, 0, TAU); });
      // the tin
      shape(c, "tin", PAL.steel, () => { c.moveTo(60, 228); c.lineTo(300, 228); c.lineTo(282, 330); c.lineTo(78, 330); c.closePath(); });
      ink(c, 1.6, () => { c.moveTo(66, 244); c.lineTo(294, 244); }, 0.5);
      inkLine(c, [[96, 260], [104, 312]], 1.8, 0.4);
      // the kitchen timer
      const ring = (tap && s.f >= 5) || false;
      const jig = ring ? (s.f % 2 ? 0.15 : -0.15) : 0;
      c.save(); c.translate(326, 300); c.rotate(jig);
      circle(c, "timer", PAL.mint, 0, 0, 34);
      circle(c, "timer-face", PAL.white, 0, 0, 23);
      rrect(c, "timer-knob", PAL.teal, -8, -46, 16, 12, 4);
      ink(c, 2.2, () => { const a = -Math.PI / 2 + (1 - k) * 4.5; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); }, 0.85);
      c.restore();
      if (ring) burst(c, 326, 300, 46, 62, 5, -2.6, 2.2, 2.4);
      // steam once done
      if (!tap || s.f >= 5) {
        const u = tap ? s.f / 4 : s.t;
        for (let i = 0; i < 3; i++) {
          const ph = (u + i / 3) % 1, x = 130 + i * 50, y0 = 236 - h * 1.2 - 8 - ph * 16;
          const pts = []; for (let j = 0; j <= 3; j++) { const v = j / 3; pts.push([x + Math.sin(v * 5 + ph * TAU + i) * 9, y0 - v * 52]); }
          tube(c, "steam" + i, PAL.cloud, pts, 9 * (1 - ph * 0.5));
        }
      }
      if (tap && s.f === 6) burst(c, 180, 120, 70, 92, 4, -2.7, 2.2, 2.2);
    },
  },

  leave: {
    slug: "splix", sense: 1, en: "to leave, to depart", alt: "a traveller with a bag walking away from a door, waving goodbye",
    idle: { frames: 4, fps: 4 },                          // walks on the spot, waving back
    tap: { frames: 8, fps: 6 },                           // walks off the edge; the door lets the next one out
    draw(c, s) {
      const tap = s.anim === "tap";
      const x = tap ? [258, 300, 350, 410, 470, 470, 126, 192][s.f] : 250;
      const step = [-1, 0, 1, 0][s.f % 4];
      // the door behind
      rrect(c, "doorframe", PAL.bark, 34, 96, 104, 248, 8);
      const doorOpen = tap && s.f >= 5;
      if (doorOpen) {
        rrect(c, "doorway", PAL.night, 46, 108, 80, 236, 4);
        poly(c, "leaf", PAL.sky, [[46, 108], [28, 96], [28, 356], [46, 344]]);
      } else {
        rrect(c, "leaf", PAL.sky, 46, 108, 80, 236, 4);
        inkDot(c, 114, 230, 4);
        rrect(c, "doorwin", PAL.cream, 64, 128, 44, 40, 6);
      }
      // dusty footprints leading away
      ink(c, 2.4, () => { for (let px = 150; px < Math.min(x - 40, 360); px += 28) { c.moveTo(px, 346); c.lineTo(px + 12, 346); } }, 0.5);
      if (x > 400) { for (let i = 0; i < 3; i++) circle(c, "puff" + i, PAL.cloud, 330 + i * 18, 330 - i * 14, 14 - i * 3); return; }
      walker(c, x, 344, "Ollie", {
        step, shirt: PAL.orange, trousers: PAL.navy, psi: 1.15, expression: "content",
        armBack: (g) => {
          const [sx, sy] = g.shoulder, w = s.f % 2;
          arm(c, sx - 12, sy, [[sx - 50, sy - 8], [sx - (w ? 92 : 84), sy - (w ? 40 : 54)]], { sleeve: PAL.orange, width: 20, hand: g.skin, r: 15, part: "arm-b", open: true });
        },
        armFront: (g) => {
          const [sx, sy] = g.shoulder;
          arm(c, sx + 6, sy, [[sx + 16, sy + 34], [sx + 22, sy + 66]], { sleeve: PAL.orange, width: 20, hand: g.skin, r: 14, part: "arm-f" });
          // a duffel bag hanging from the hand
          tube(c, "bag-strap", PAL.bark, [[sx + 18, sy + 64], [sx + 6, sy + 84], [sx + 44, sy + 84], [sx + 30, sy + 64]], 6);
          blob(c, "bag", PAL.plum, [[sx - 10, sy + 84], [sx + 62, sy + 84], [sx + 66, sy + 120], [sx + 28, sy + 128], [sx - 14, sy + 120]], 0.9);
          ink(c, 1.6, () => { c.moveTo(sx - 4, sy + 92); c.lineTo(sx + 58, sy + 92); }, 0.5);
        },
      });
      if (!tap || s.f < 3) ink(c, 2.4, () => { for (let i = 0; i < 3; i++) { c.moveTo(x - 60 - i * 6, 200 + i * 36); c.lineTo(x - 92 - i * 6, 200 + i * 36); } }, 0.55);
    },
  },

  split: {
    slug: "splix", sense: 2, en: "to split, to share", alt: "two hands pulling a pizza apart into halves, cheese stretching between",
    idle: { frames: 4, fps: 4 },                          // the cheese strings sag and stretch
    tap: { frames: 6, fps: 6 },                           // the whole pizza is pulled into two halves
    draw(c, s) {
      const tap = s.anim === "tap";
      const d = tap ? [0, 4, 14, 26, 34, 38][s.f] : 38 + [0, 3, 5, 2][s.f];
      plateShadow(c);
      const half = (side, part, col, skin) => {
        c.save(); c.translate(200 + side * d, 214); c.rotate(side * d * 0.0025);
        shape(c, part + "-crust", PAL.toast, () => {
          c.moveTo(0, -112); c.ellipse(0, 0, 138, 112, 0, -Math.PI / 2, Math.PI / 2, side < 0);
          for (let i = 1; i <= 8; i++) c.lineTo((i % 2 ? side * 8 : 0), 112 - i * 28);
          c.closePath();
        });
        shape(c, part + "-sauce", PAL.tomato, () => {
          c.moveTo(0, -94); c.ellipse(0, 0, 118, 94, 0, -Math.PI / 2, Math.PI / 2, side < 0);
          for (let i = 1; i <= 8; i++) c.lineTo((i % 2 ? side * 8 : 0), 94 - i * 23.5);
          c.closePath();
        });
        const r = rng(side > 0 ? 11 : 5);
        for (let i = 0; i < 4; i++) blob(c, part + "-cheese" + i, PAL.butter, wobblyRing(side * (30 + r() * 60), -60 + i * 38 + r() * 10, 22, 15, 0.2, 7, i + 3), 1);
        for (const [px, py] of [[52, -40], [88, 20], [40, 54], [70, -70]]) circle(c, part + "-pep" + px, PAL.red, side * px, py, 13);
        for (const [px, py] of [[60, -14], [92, -44], [30, 20]]) inkDot(c, side * px, py, 3, 0.7);
        c.restore();
        // the hand holding this half from its outer edge
        const hx = 200 + side * (d + 136), hy = 236;
        arm(c, side > 0 ? 376 : 24, 330, [[hx + side * 20, 290], [hx, hy]], { sleeve: col, width: 26, hand: skin, r: 20, part: part + "-arm" });
      };
      half(-1, "left", PAL.blue, skinOf("Bun"));
      half(1, "right", PAL.leaf, skinOf("Pip"));
      // cheese strings across the gap
      if (d > 6) for (let i = 0; i < 3; i++) {
        const y = 160 + i * 46, sag = 6 + d * 0.25 + (tap ? 0 : [0, 3, 5, 2][s.f]);
        tube(c, "string" + i, PAL.butter, [[200 - d + 4, y], [200, y + sag], [200 + d - 4, y]], 5);
      }
    },
  },

  money: {
    slug: "báiį", en: "money", alt: "a banknote, a stack of coins and a gold coin",
    idle: { frames: 4, hold: [1.6, 0.2, 0.2, 0.2] },      // a glint runs over the coin
    tap: { frames: 8, fps: 8 },                           // the coin flips up, spinning, and lands
    shadow: [214, 336, 150, 10],
    draw(c, s) {
      banknote(c, 186, 176, 270, 140, -0.14, "note");
      banknote(c, 206, 206, 270, 140, 0.06, "note2");
      const top = coinStack(c, 286, 336, 5, 50, "stack");
      inkLine(c, [[250, top - 2], [262, top - 8]], 2, 0.4);
      let cy = 280, flip = 1, lift = 0;
      if (s.anim === "tap") { lift = [0, 60, 120, 150, 140, 90, 30, 0][s.f]; flip = Math.cos(s.f * Math.PI / 2.3); cy -= lift; }
      if (lift > 0) glaze(c, "coin-shadow", PAL.stone, 0.3, () => { c.ellipse(122, 334, 40 - lift * 0.12, 6, 0, 0, TAU); });
      coin(c, 122, cy, 52, flip, { part: "coin" });
      if (s.anim === "idle" && s.f > 0) { const a = -2.4 + s.f * 0.5; inkLine(c, [[122 + Math.cos(a) * 30, cy + Math.sin(a) * 30], [122 + Math.cos(a) * 44, cy + Math.sin(a) * 44]], 2.2, 0.7); burst(c, 86, 238, 6, 14, 4, 0, TAU, 2); }
      if (s.anim === "tap" && s.f > 0 && s.f < 7) ink(c, 2, () => { c.moveTo(80, cy - 30); c.quadraticCurveTo(70, cy, 80, cy + 30); c.moveTo(164, cy - 30); c.quadraticCurveTo(174, cy, 164, cy + 30); }, 0.6);
    },
  },

  cost: {
    slug: "toutw", en: "to cost", alt: "a T-shirt with a price tag showing three coins",
    idle: { frames: 4, fps: 3 },                          // the tag sways on its string
    tap: { frames: 6, fps: 5 },                           // the coins pop onto the tag one by one
    draw(c, s) {
      // the T-shirt on a hanger
      tube(c, "hook", PAL.stone, [[150, 70], [150, 54], [164, 46], [176, 56]], 6);
      shape(c, "shirt", PAL.teal, () => {
        c.moveTo(118, 92); c.quadraticCurveTo(150, 110, 182, 92); c.lineTo(234, 108); c.lineTo(270, 160); c.lineTo(234, 182); c.lineTo(222, 166);
        c.lineTo(224, 322); c.quadraticCurveTo(150, 332, 76, 322); c.lineTo(78, 166); c.lineTo(66, 182); c.lineTo(30, 160); c.lineTo(66, 108); c.closePath();
      });
      ink(c, 2, () => { c.moveTo(118, 92); c.quadraticCurveTo(150, 124, 182, 92); }, 0.7);
      inkLine(c, [[92, 200], [96, 300]], 1.6, 0.4); inkLine(c, [[206, 214], [204, 290]], 1.6, 0.4);
      // the price tag hanging from the sleeve
      const sway = s.anim === "idle" ? [0, 0.06, 0, -0.06][s.f] : [0.1, -0.06, 0.05, -0.04, 0.02, 0][s.f];
      const n = s.anim === "idle" ? 3 : [0, 1, 1, 2, 2, 3][s.f];
      inkLine(c, [[256, 170], [262, 196], [276, 214]], 1.8, 0.8);
      c.save(); c.translate(278, 214); c.rotate(-0.2 + sway);
      shape(c, "tag", PAL.butter, () => { c.moveTo(0, 0); c.lineTo(40, 28); c.lineTo(40, 150); c.lineTo(-40, 150); c.lineTo(-40, 28); c.closePath(); });
      circle(c, "tag-hole", PAL.paper, 0, 18, 6);
      for (let i = 0; i < 3; i++) {
        const y = 58 + i * 34;
        if (i < n) coin(c, 0, y, 16, 1, { part: "tag-coin" + i });
        else ink(c, 1.4, () => { c.arc(0, y, 14, 0, TAU); }, 0.25);
      }
      c.restore();
      if (s.anim === "tap" && n > 0 && [0, 1, 0, 1, 0, 1][s.f]) burst(c, 278 + (n - 1) * 7, 274 + (n - 1) * 32, 24, 36, 4, -0.7, 1.6, 2);
    },
  },

  manager: {
    slug: "baeįyi", en: "manager", alt: "a cat in a suit and tie holding a clipboard",
    idle: { frames: 3, hold: [2.2, 0.14, 0.4] },          // blinks, glances at the clipboard
    tap: { frames: 7, fps: 6 },                           // taps the clipboard with a pen, decisively
    draw(c, s) {
      const tap = s.anim === "tap";
      const b = bust(c, 168, 128, "Mabel", { hR: 64, shirt: PAL.navy, expression: "resolute", gazeX: (tap || s.f === 2) ? 0.6 : 0, blink: !tap && s.f === 1 ? 0.08 : 0 });
      const x = 168, y = 128;
      // collar, tie, lapels
      poly(c, "collar", PAL.white, [[x - 30, y + 60], [x + 30, y + 60], [x, y + 118]]);
      poly(c, "tie-knot", PAL.red, [[x - 10, y + 62], [x + 10, y + 62], [x + 7, y + 78], [x - 7, y + 78]]);
      poly(c, "tie", PAL.red, [[x - 7, y + 78], [x + 7, y + 78], [x + 16, y + 152], [x, y + 170], [x - 16, y + 152]]);
      ink(c, 1.6, () => { c.moveTo(x - 30, y + 60); c.lineTo(x - 6, y + 128); c.moveTo(x + 30, y + 60); c.lineTo(x + 6, y + 128); c.moveTo(x - 10, y + 104); c.lineTo(x + 12, y + 96); c.moveTo(x - 12, y + 126); c.lineTo(x + 14, y + 118); }, 0.5);
      // clipboard held up at the right
      c.save(); c.translate(292, 262); c.rotate(0.1);
      rrect(c, "board", PAL.wood, -60, -80, 120, 156, 8);
      rrect(c, "sheet", PAL.milk, -50, -62, 100, 130, 3);
      rrect(c, "clip", PAL.steel, -22, -88, 44, 18, 5);
      for (let i = 0; i < 4; i++) { const yy = -40 + i * 26; ink(c, 1.8, () => { c.rect(-40, yy - 7, 12, 12); }, 0.7); scribble(c, -20, yy, 58, 1, 0, 9 + i, 1.6); }
      ink(c, 2.4, () => { c.moveTo(-40, -42); c.lineTo(-34, -34); c.lineTo(-24, -52); c.moveTo(-40, -16); c.lineTo(-34, -8); c.lineTo(-24, -26); }, 0.9);
      c.restore();
      arm(c, b.shoulderR[0] - 8, b.shoulderR[1], [[262, 302], [240, 296]], { sleeve: PAL.navy, width: 24, hand: b.skin, r: 17, part: "arm-r" });
      // the other hand with a pen: resting, or tapping the board
      const tp = tap ? [0, 1, 2, 1, 2, 1, 0][s.f] : 0;
      const hand = [[192, 300], [236, 236], [250, 222]][tp], pa = [-0.6, -0.4, -0.2][tp];
      arm(c, b.shoulderL[0] + 8, b.shoulderL[1], [[tp ? hand[0] - 70 : 104, tp ? hand[1] + 50 : 304], hand], { sleeve: PAL.navy, width: 24, hand: b.skin, r: 17, part: "arm-l" });
      tube(c, "pen", PAL.night, [[hand[0] + Math.cos(pa) * 10, hand[1] + Math.sin(pa) * 10], [hand[0] + Math.cos(pa) * 54, hand[1] + Math.sin(pa) * 54]], 7, false);
      if (tp === 2) burst(c, hand[0] + Math.cos(pa) * 58, hand[1] + Math.sin(pa) * 58, 10, 22, 4, -1.6, 1.8, 2.2);
    },
  },

  hiring: {
    slug: "ṙikriux", en: "to recruit, to be hiring", alt: "a shop window with a 'help wanted' sign: a person and a plus",
    idle: { frames: 4, fps: 3 },                          // the sign sways on its string
    tap: { frames: 8, fps: 6 },                           // the shopkeeper leans out of the door and waves you in
    draw(c, s) {
      const tap = s.anim === "tap";
      // the shop
      rrect(c, "wall", PAL.cream, 40, 112, 320, 234, 6);
      rrect(c, "window", PAL.sky, 60, 160, 180, 160, 6);
      inkLine(c, [[76, 200], [100, 176]], 2, 0.4); inkLine(c, [[200, 304], [224, 280]], 2, 0.4);
      rrect(c, "sill", PAL.wood, 54, 316, 192, 12, 4);
      // the door: closed, or open with the shopkeeper leaning out
      const open = tap && s.f >= 1 && s.f <= 6;
      rrect(c, "doorframe", PAL.bark, 256, 160, 90, 186, 6);
      if (open) {
        rrect(c, "doorway", PAL.night, 264, 168, 74, 178, 4);
        const lean = [0, 0, 14, 22, 22, 22, 10, 0][s.f];
        bust(c, 300 + lean * 0.3, 232, "Biscuit", { hR: 32, shirt: PAL.rose, expression: "beaming", psi: -0.3, tilt: -lean * 0.5 });
        if (lean > 10) {
          const w = s.f % 2;
          arm(c, 286, 270, [[262, 250], [w ? 236 : 246, w ? 196 : 206]], { sleeve: PAL.rose, width: 16, hand: skinOf("Biscuit"), r: 13, part: "wave-arm", open: true });
          ink(c, 2, () => { c.moveTo(224, 186); c.quadraticCurveTo(216, 200, 222, 214); c.moveTo(212, 180); c.quadraticCurveTo(202, 200, 210, 220); }, 0.6);
        }
        poly(c, "door", PAL.leaf, [[338, 168], [354, 158], [354, 352], [338, 346]]);
      } else {
        rrect(c, "door", PAL.leaf, 264, 168, 74, 178, 4);
        circle(c, "door-win", PAL.sky, 301, 210, 18);
        inkDot(c, 326, 264, 4);
      }
      // the awning
      for (let i = 0; i < 8; i++) {
        const x0 = 32 + i * 42;
        shape(c, "awning" + (i % 2), i % 2 ? PAL.white : PAL.red, () => { c.moveTo(x0, 78); c.lineTo(x0 + 42, 78); c.lineTo(x0 + 42, 132); c.quadraticCurveTo(x0 + 21, 150, x0, 132); c.closePath(); });
      }
      // the sign in the window: a person and a plus
      const sway = tap ? 0 : [0, 0.05, 0, -0.05][s.f];
      inkLine(c, [[150, 160], [116, 188]], 1.6, 0.8); inkLine(c, [[150, 160], [184, 188]], 1.6, 0.8);
      c.save(); c.translate(150, 160); c.rotate(sway);
      rrect(c, "sign", PAL.milk, -58, 26, 116, 98, 8);
      circle(c, "pic-head", PAL.blue, -22, 58, 15);
      shape(c, "pic-body", PAL.blue, () => { c.moveTo(-50, 110); c.bezierCurveTo(-50, 74, 6, 74, 6, 110); c.closePath(); });
      tube(c, "pic-plus", PAL.green, [[34, 58], [34, 98]], 11, false);
      tube(c, "pic-plus2", PAL.green, [[14, 78], [54, 78]], 11, false);
      c.restore();
    },
  },

  report: {
    slug: "ṙiboöx", en: "a report", alt: "a stapled report with a bar chart and lines of writing",
    idle: { frames: 3, hold: [2, 0.3, 0.3] },             // the top corner lifts a little
    tap: { frames: 6, fps: 6 },                           // the bars of the chart grow
    draw(c, s) {
      const tap = s.anim === "tap";
      c.save(); c.translate(210, 214); c.rotate(0.07);
      rrect(c, "sheet-back", PAL.milk, -124, -150, 248, 300, 4);
      c.restore();
      c.save(); c.translate(196, 204); c.rotate(-0.05);
      const lift = !tap && s.f > 0 ? [0, 10, 5][s.f] : 0;
      shape(c, "sheet", PAL.milk, () => { c.moveTo(-124, -150); c.lineTo(124, -150); c.lineTo(124, 112); c.lineTo(86, 150); c.lineTo(-124, 150); c.closePath(); });
      poly(c, "dogear", PAL.cream, [[124, 112], [86 - lift * 0.4, 150 - lift], [86, 112]]);
      // title and staple
      tube(c, "title", PAL.navy, [[-88, -118], [40, -118]], 9, false);
      ink(c, 3, () => { c.moveTo(-112, -124); c.lineTo(-94, -142); }, 0.95);
      // the chart
      ink(c, 2, () => { c.moveTo(-90, -96); c.lineTo(-90, 12); c.lineTo(96, 12); }, 0.8);
      const k = tap ? s.f / (s.n - 1) : 1;
      const H = [50, 78, 62, 98], C = [PAL.sky, PAL.teal, PAL.orange, PAL.red];
      H.forEach((h, i) => { const hh = Math.max(4, h * clamp(k * 1.6 - i * 0.2, 0, 1)); rrect(c, "bar" + i, C[i], -74 + i * 42, 12 - hh, 28, hh, 3); });
      if (k === 1) inkLine(c, [[-62, -48], [-20, -74], [22, -60], [64, -94]], 1.8, 0.6);
      // lines of writing
      scribble(c, -96, 44, 200, 4, 20, 21, 1.8);
      c.restore();
    },
  },

  finish: {
    slug: "rhequothw", en: "to finish, to check off", alt: "a checklist with every box ticked and a pencil",
    idle: { frames: 3, hold: [2, 0.25, 0.25] },           // all done: a sparkle
    tap: { frames: 7, fps: 6 },                           // the pencil swoops in and ticks the last box
    draw(c, s) {
      const tap = s.anim === "tap";
      // the notepad
      rrect(c, "pad", PAL.milk, 74, 58, 236, 292, 8);
      rrect(c, "pad-top", PAL.red, 66, 48, 252, 34, 8);
      for (let i = 0; i < 6; i++) ink(c, 2.2, () => { c.arc(100 + i * 37, 50, 7, Math.PI, TAU); }, 0.8);
      const rows = [120, 178, 236, 294];
      const tick = (x, y) => ink(c, 4, () => { c.moveTo(x - 10, y + 1); c.lineTo(x - 2, y + 11); c.lineTo(x + 16, y - 14); }, 0.95);
      rows.forEach((y, i) => {
        rrect(c, "box" + i, PAL.white, 98, y - 17, 34, 34, 5);
        scribble(c, 148, y, 132, 1, 0, 31 + i, 2);
        const last = i === 3;
        if (!last || !tap || s.f >= 4) tick(115, y);
      });
      // the pencil: resting at the side, or ticking
      let [tipx, tipy, a] = [236, 334, -0.75];
      if (tap) [tipx, tipy, a] = [[236, 334, -0.75], [180, 300, -0.8], [112, 292, -0.85], [104, 300, -0.85], [134, 284, -0.85], [190, 306, -0.8], [230, 330, -0.75]][s.f];
      pencil(c, tipx, tipy, a, 160, "pencil");
      if ((tap && s.f >= 4) || (!tap && s.f > 0)) burst(c, 116, 292, 30, 44, 5, -2.8, 2.2, 2.4);
    },
  },

  school: {
    slug: "beashiiosko", en: "school", alt: "a red schoolhouse with a bell in its tower",
    tap: { frames: 7, fps: 7 },                           // the bell swings and rings
    shadow: [200, 344, 150, 10],
    draw(c, s) {
      const swing = s.anim === "tap" ? [0.5, -0.5, 0.45, -0.4, 0.28, -0.15, 0][s.f] : 0;
      // roof, then the belfry over the ridge
      poly(c, "roof", PAL.slate, [[52, 194], [200, 104], [348, 194]]);
      rrect(c, "belfry", PAL.cream, 168, 64, 64, 66, 4);
      shape(c, "belfry-open", PAL.paper, () => { c.moveTo(178, 120); c.lineTo(178, 86); c.quadraticCurveTo(200, 66, 222, 86); c.lineTo(222, 120); c.closePath(); });
      c.save(); c.translate(200, 78); c.rotate(swing);
      shape(c, "bell", PAL.gold, () => { c.moveTo(-6, 4); c.bezierCurveTo(-14, 6, -14, 26, -18, 34); c.lineTo(18, 34); c.bezierCurveTo(14, 26, 14, 6, 6, 4); c.closePath(); });
      inkDot(c, 0, 37, 4);
      c.restore();
      poly(c, "belfry-cap", PAL.red, [[156, 70], [200, 32], [244, 70]]);
      // the house
      rrect(c, "house", PAL.red, 72, 186, 256, 156, 6);
      poly(c, "gable", PAL.red, [[74, 192], [200, 118], [326, 192]]);
      circle(c, "clock", PAL.white, 200, 166, 22);
      ink(c, 2.2, () => { c.moveTo(200, 166); c.lineTo(200, 152); c.moveTo(200, 166); c.lineTo(210, 172); }, 0.85);
      // windows
      for (const x of [92, 266]) {
        rrect(c, "win" + x, PAL.sky, x, 214, 44, 52, 4);
        ink(c, 1.8, () => { c.moveTo(x + 22, 214); c.lineTo(x + 22, 266); c.moveTo(x, 240); c.lineTo(x + 44, 240); }, 0.7);
        rrect(c, "sill" + x, PAL.cream, x - 4, 264, 52, 8, 3);
      }
      // the door with a chalkboard over it
      rrect(c, "board", PAL.green, 160, 202, 80, 40, 4);
      scribble(c, 170, 216, 58, 2, 13, 5, 1.6);
      rrect(c, "door", PAL.wood, 172, 254, 56, 88, 6);
      ink(c, 1.8, () => { c.moveTo(200, 254); c.lineTo(200, 342); }, 0.5);
      inkDot(c, 192, 300, 3); inkDot(c, 208, 300, 3);
      rrect(c, "step", PAL.grey, 160, 336, 80, 12, 4);
      // a few bricks
      ink(c, 1.4, () => { for (const [x, y] of [[84, 300], [120, 318], [282, 296], [306, 322], [140, 196], [262, 200]]) { c.moveTo(x, y); c.lineTo(x + 20, y); } }, 0.5);
      if (s.anim === "tap" && s.f < 6) {
        const k = s.f % 2;
        ink(c, 2.4, () => {
          for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) { const r = 44 + i * 16 + k * 6; c.moveTo(200 + sx * r * Math.cos(0.5), 96 - r * Math.sin(0.5)); c.quadraticCurveTo(200 + sx * (r + 6), 96, 200 + sx * r * Math.cos(0.5), 96 + r * Math.sin(0.5)); }
        }, 0.75);
      }
    },
  },
};
