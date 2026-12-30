/* word-art/words/food.js — picture-dictionary drawings, theme "food".
   Contract: ../README.md. Each key is a drawing id (English, kebab-case). */

import { PAL, INK, TAU, shape, blob, ellipse, circle, rrect, poly, tube, glaze, ink, inkLine, inkDot, hatch, burst, scribble, head, wave, rng, lerp, clamp, wobblyRing, blobPath, curvePath } from "../kit.js";
import { mug, saucer, steam, plate } from "../motifs/tableware.js";
import { breadSlice, apple, fork, knife, spoon, candle, chair, tablecloth, sandwich } from "../motifs/food.js";

export default {
  egg: {
    slug: "e", en: "egg", alt: "a speckled brown egg in an egg cup",
    idle: { frames: 4, hold: [1.6, 0.18, 0.18, 0.18] },   // sits, then wobbles
    tap: { frames: 6, fps: 5 },                           // cracks open: a yolk inside
    draw(c, s) {
      const wob = s.anim === "idle" ? [0, -0.07, 0.07, -0.03][s.f] : 0;
      const open = s.anim === "tap" && s.f >= 3;
      shape(c, "eggcup", PAL.butter, () => {
        c.moveTo(130, 230); c.bezierCurveTo(134, 290, 160, 300, 176, 304); c.lineTo(162, 340); c.lineTo(238, 340); c.lineTo(224, 304);
        c.bezierCurveTo(240, 300, 266, 290, 270, 230); c.closePath();
      });
      ellipse(c, "eggcup-foot", PAL.yolk, 200, 342, 58, 11);
      c.save(); c.translate(200, 250); c.rotate(wob);
      if (!open) {
        shape(c, "shell", PAL.tan, () => { c.ellipse(0, -60, 74, 96, 0, 0, TAU); });
        const r = rng(7);
        for (let i = 0; i < 9; i++) inkDot(c, (r() - 0.5) * 100, -60 + (r() - 0.6) * 130, 1.6 + r() * 1.6, 0.45);
        if (s.anim === "tap" && s.f > 0) ink(c, 2.2, () => { c.moveTo(-70, -78); for (let k = 1; k <= 8; k++) c.lineTo(-70 + k * 17.5, -78 + (k % 2 ? -12 : 8)); });
      } else {
        shape(c, "shell", PAL.tan, () => { c.moveTo(-72, -78); c.bezierCurveTo(-80, 10, 80, 10, 72, -78); c.closePath(); });
        ellipse(c, "white", PAL.white, 0, -78, 70, 15);
        ellipse(c, "yolk", PAL.yolk, 0, -80, 34, 9);
        const lift = (s.f - 3) * 26;
        c.save(); c.translate(96 + lift, -150 - lift * 0.45); c.rotate(0.7 + (s.f - 3) * 0.35);
        shape(c, "cap", PAL.tan, () => { c.moveTo(-70, 30); c.bezierCurveTo(-74, -50, 74, -50, 70, 30); c.closePath(); });
        c.restore();
        burst(c, 0, -86, 90, 112, 5, -2.6, 2.1, 2.4);
      }
      c.restore();
    },
  },

  toast: {
    slug: "toss", en: "toast", alt: "a toaster with two slices of toast; they pop up",
    idle: { frames: 4, fps: 4 },                          // toasting: the slots glow, heat shimmers
    tap: { frames: 7, fps: 8 },                           // ding! the slices pop up, then go back down
    shadow: [200, 344, 150, 12],
    draw(c, s) {
      const tap = s.anim === "tap";
      const top = tap ? [112, 44, 26, 58, 84, 84, 112][s.f] : 124;
      const rot = tap ? [0, -0.06, -0.12, -0.05, 0, 0, 0][s.f] : 0;
      const lever = tap && s.f < 6 ? 212 : 290;
      rrect(c, "lever", PAL.stone, 316, lever - 10, 38, 20, 8);
      breadSlice(c, 150, top, { w: 104, h: 136, rot, part: "toastA", seed: 3 });
      breadSlice(c, 252, top + 4, { w: 104, h: 136, rot: -rot, part: "toastB", seed: 8 });
      shape(c, "toaster", PAL.sea, () => c.roundRect(66, 178, 270, 160, [52, 52, 26, 26]));
      glaze(c, "toaster-shine", PAL.white, 0.55, () => c.roundRect(90, 196, 20, 110, 10));
      ink(c, 3, () => { c.moveTo(104, 184); c.lineTo(196, 184); c.moveTo(206, 188); c.lineTo(298, 188); });
      circle(c, "dial", PAL.cream, 290, 294, 15);
      inkLine(c, [[290, 294], [298, 284]], 2.2);
      ink(c, 2, () => { for (let i = 0; i < 4; i++) { c.moveTo(130 + i * 26, 312); c.lineTo(146 + i * 26, 312); } }, 0.6);
      ellipse(c, "feet", PAL.stone, 108, 340, 22, 8); ellipse(c, "feet", PAL.stone, 294, 340, 22, 8);
      if (!tap || s.f === 6) {
        ink(c, 1.6, () => { for (let i = 0; i < 3; i++) { const x = 120 + i * 80, y0 = 104 - ((s.f + i) % 4) * 6; c.moveTo(x, y0); c.bezierCurveTo(x + 9, y0 - 10, x - 9, y0 - 20, x, y0 - 30); } }, 0.45);
      } else {
        if (s.f >= 1 && s.f <= 3) ink(c, 2.2, () => { for (const x of [84, 318]) for (const dy of [30, 60, 90]) { c.moveTo(x, top + dy); c.lineTo(x, top + dy + 22); } }, 0.6);
        if (s.f === 0) burst(c, 335, lever, 26, 42, 5, -1.6, 1.8, 2.2);
        if (s.f === 2) burst(c, 200, 70, 120, 150, 7, -2.8, 2.6, 2.4);
      }
    },
  },

  banana: {
    slug: "bąeą́", en: "banana", alt: "a ripe yellow banana that peels itself",
    idle: { frames: 3, hold: [1.8, 0.22, 0.22] },         // sits, then rocks
    tap: { frames: 7, fps: 6 },                           // the peel opens in three flaps
    shadow: [222, 350, 80, 10],
    draw(c, s) {
      const rock = s.anim === "idle" ? [0, -0.05, 0.04][s.f] : 0;
      const P = s.anim === "tap" ? [0.06, 0.28, 0.52, 0.76, 0.95, 1, 1][s.f] : 0;
      c.save(); c.translate(214, 348); c.rotate(0.2 + rock);
      const L = 280, B = 62;
      const ax = (v) => -B * Math.sin(Math.PI * v), ay = (v) => -10 - L * v;
      const hw = (v) => 7 + 40 * Math.pow(Math.sin(Math.PI * Math.min(v, 0.97)), 0.65);
      const outline = (v0, v1, k = 1, n = 12) => {
        const R = [], Lf = [];
        for (let i = 0; i <= n; i++) { const v = lerp(v0, v1, i / n); R.push([ax(v) + hw(v) * k, ay(v)]); Lf.push([ax(v) - hw(v) * k, ay(v)]); }
        return [...R, ...Lf.reverse()];
      };
      const vp = 1 - P * 0.6;                              // the peel line creeps down
      if (P === 0) {
        tube(c, "stem", PAL.bark, [[ax(0.97), ay(0.97)], [ax(1) + 4, ay(1) - 10], [ax(1) + 10, ay(1) - 26]], 14);
        blob(c, "peel", PAL.butter, outline(0.015, 0.985), 0.8);
      } else {
        blob(c, "peel", PAL.butter, outline(0.015, vp + 0.02), 0.8);
        blob(c, "flesh", PAL.cream, [...outline(vp - 0.04, 0.93, 0.78, 8), [ax(0.97), ay(0.975)]], 0.9);
      }
      glaze(c, "peel-shade", PAL.ochre, 0.4, () => { const pts = []; for (let i = 0; i <= 10; i++) { const v = lerp(0.05, Math.min(vp, 0.95), i / 10); pts.push([ax(v) - hw(v) * 0.95, ay(v)]); } for (let i = 10; i >= 0; i--) { const v = lerp(0.05, Math.min(vp, 0.95), i / 10); pts.push([ax(v) - hw(v) * 0.45, ay(v)]); } c.moveTo(...pts[0]); pts.forEach((p) => c.lineTo(...p)); c.closePath(); });
      inkLine(c, Array.from({ length: 7 }, (_, i) => { const v = lerp(0.08, Math.min(vp, 0.92) - 0.02, i / 6); return [ax(v) + hw(v) * 0.35, ay(v)]; }), 1.6, 0.6);
      inkDot(c, ax(0.015), ay(0.015) + 2, 6);
      const r = rng(4); for (let i = 0; i < 5; i++) { const v = 0.15 + r() * (Math.min(vp, 0.9) - 0.2); inkDot(c, ax(v) + (r() - 0.6) * hw(v), ay(v), 1.6 + r(), 0.45); }
      if (P > 0) {
        const yp = ay(vp) + 4, xp = ax(vp), wp = hw(vp), len = 30 + P * 150, A = lerp(0.25, 2.75, P);
        // a flap of peel: a tapering band that bends hard at its base, then hangs
        const flap = (part, side, colour, bx, w, ln, curl, tip = true) => {
          const n = 8, Lf = [], Rt = [];
          let x = bx, y = yp, th = 0;
          for (let i = 0; i <= n; i++) {
            const t = i / n; th = curl * Math.min(1, t / 0.4);
            const dx = side * Math.sin(th), dy = -Math.cos(th), ww = w * (1 - 0.6 * t) / 2;
            Lf.push([x - dy * ww * side, y + dx * ww * side]); Rt.push([x + dy * ww * side, y - dx * ww * side]);
            x += dx * ln / n; y += dy * ln / n;
          }
          blob(c, part, colour, [...Lf, ...Rt.reverse()], 0.8);
          if (tip) inkDot(c, x - side * Math.sin(th) * ln / n * 0.6, y + Math.cos(th) * ln / n * 0.6, 4, 0.8);
        };
        flap("flapL", -1, PAL.butter, xp - wp * 0.5, wp * 1.05, len, A);
        flap("flapR", 1, PAL.butter, xp + wp * 0.5, wp * 1.05, len * 0.95, A * 0.92);
        flap("flapF", 1, PAL.milk, xp + wp * 0.05, wp * 0.95, len * 0.55, A * 0.62, false);
        if (s.f <= 1) burst(c, ax(0.98), ay(0.98), 26, 40, 5, -2.6, 2, 2.2);
      }
      c.restore();
    },
  },

  carrot: {
    slug: "rheax", en: "carrot", alt: "an orange carrot with a feathery green top",
    idle: { frames: 4, fps: 4 },                          // the leafy top sways
    tap: { frames: 6, fps: 7 },                           // crunch! a bite off the tip
    draw(c, s) {
      const S = [232, 168], T = [78, 350];
      const dx = T[0] - S[0], dy = T[1] - S[1], L = Math.hypot(dx, dy), d = [dx / L, dy / L], n = [-d[1], d[0]];
      const at = (u, off) => [S[0] + d[0] * L * u + n[0] * off, S[1] + d[1] * L * u + n[1] * off];
      const hw = (u) => 50 * Math.pow(1 - u, 0.85) + 3;
      const bitten = s.anim === "tap" && s.f >= 1, uc = bitten ? 0.74 : 1;
      // leaves
      const B = at(-0.07, 0), sway = s.anim === "idle" ? s.t : 0;
      const fronds = [[-1.8, 84], [-1.36, 112], [-0.95, 116], [-0.55, 104]];
      fronds.forEach(([th0, len], i) => {
        const th = th0 + 0.07 * Math.sin(TAU * (sway + i * 0.22)) + (s.anim === "tap" && s.f === 1 ? 0.08 : 0);
        const pt = (u) => [B[0] + Math.cos(th + 0.12 * u) * len * u, B[1] + Math.sin(th + 0.12 * u) * len * u];
        tube(c, "frond" + i, PAL.green, [pt(0), pt(0.5), pt(1)], 7);
        for (const u of [0.42, 0.68, 0.92]) {
          const [px, py] = pt(u), k = 0.6 + u * 0.5;
          for (const sd of [-1, 1]) {
            const a = th + sd * 0.9;
            blob(c, "leaf" + i, PAL.leaf, wobblyRing(px + Math.cos(a) * 14 * k, py + Math.sin(a) * 14 * k, 15 * k, 9 * k, 0.25, 8, i * 10 + u * 7 + sd, a));
          }
        }
        circle(c, "leaf" + i, PAL.leaf, ...pt(1.04), 11);
      });
      // root
      const pts = [at(-0.04, 30), at(-0.085, 0), at(-0.04, -30)];
      for (let i = 0; i <= 10; i++) { const u = lerp(0.02, uc, i / 10); pts.push(at(u, -hw(u))); }
      if (bitten) pts.push(at(uc - 0.03, -hw(uc) * 0.3), at(uc - 0.005, 0), at(uc - 0.03, hw(uc) * 0.3));
      else pts.push(at(1.01, 0));
      for (let i = 10; i >= 0; i--) { const u = lerp(0.02, uc, i / 10); pts.push(at(u, hw(u))); }
      blob(c, "root", PAL.carrot, pts, 0.85);
      glaze(c, "root-shade", PAL.tomato, 0.35, () => { const q = []; for (let i = 0; i <= 8; i++) { const u = lerp(0.03, uc - 0.03, i / 8); q.push(at(u, hw(u) * 0.9)); } for (let i = 8; i >= 0; i--) { const u = lerp(0.03, uc - 0.03, i / 8); q.push(at(u, hw(u) * 0.35)); } c.moveTo(...q[0]); q.forEach((p) => c.lineTo(...p)); c.closePath(); });
      ink(c, 2, () => {
        [0.16, 0.3, 0.45, 0.6, 0.74].forEach((u, i) => { if (u > uc - 0.05) return; const sd = i % 2 ? 1 : -1, h = hw(u); const a = at(u, sd * h * 0.95), b = at(u + 0.025, sd * h * 0.25); c.moveTo(...a); c.quadraticCurveTo(...at(u + 0.02, sd * h * 0.7), ...b); });
        [0.25, 0.52, 0.68].forEach((u, i) => { if (u > uc - 0.05) return; const sd = i % 2 ? -1 : 1, a = at(u, sd * hw(u)), b = at(u + 0.02, sd * (hw(u) + 10)); c.moveTo(...a); c.lineTo(...b); });
      }, 0.7);
      if (bitten) {
        const E = at(uc, 0);
        glaze(c, "bite", PAL.orange, 0.5, () => c.ellipse(E[0], E[1], 20, 11, Math.atan2(d[1], d[0]) + Math.PI / 2, 0, TAU));
        const fly = s.f - 1, r = rng(11);
        for (let i = 0; i < 6; i++) {
          const ang = -0.4 - r() * 2.2, sp = 22 + r() * 26;
          const x = E[0] + Math.cos(ang) * sp * (fly + 0.6), y = E[1] + Math.sin(ang) * sp * (fly + 0.6) + 9 * fly * fly;
          if (y < 352 && x > 30) poly(c, "crumb" + i, PAL.carrot, [[x, y], [x + 11, y + 3], [x + 4, y + 11]]);
        }
        if (s.f <= 2) burst(c, E[0], E[1], 34, 54, 5, -2.9, 2.2, 2.4);
      }
    },
  },

  coconut: {
    slug: "hóhońt", en: "coconut", alt: "a hairy brown coconut that splits to show its white flesh",
    idle: { frames: 3, hold: [1.8, 0.22, 0.22] },         // sits, then rocks
    tap: { frames: 7, fps: 6 },                           // cracks and falls open in two halves
    shadow: [200, 344, 140, 14],
    draw(c, s) {
      const R = 106, cy = 232;
      const fibres = (cx, side, seed) => {
        const r = rng(seed);
        ink(c, 1.4, () => {
          for (let i = 0; i < 26; i++) {
            const a = r() * TAU, rr = Math.sqrt(r()) * R * 0.86, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.97;
            if (side && (x - cx) * side < 6) continue;
            const ang = -0.7 + (r() - 0.5) * 0.8, l = 8 + r() * 9;
            c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * l, y + Math.sin(ang) * l);
          }
        }, 0.55);
      };
      const half = (side, cx, y, sf) => {
        const p = side < 0 ? "cocoL" : "cocoR";
        shape(c, p, PAL.bark, () => { c.ellipse(cx, y, R, R * 0.97, 0, side < 0 ? Math.PI / 2 : -Math.PI / 2, side < 0 ? Math.PI * 1.5 : Math.PI / 2); c.closePath(); });
        fibres(cx, side, side < 0 ? 3 : 9);
        if (sf > 0) {
          ellipse(c, p, PAL.bark, cx, y, R * sf, R * 0.97);
          ellipse(c, p + "-flesh", PAL.white, cx, y, (R - 9) * sf, (R - 9) * 0.97);
          ellipse(c, p + "-water", PAL.milk, cx, y, (R - 30) * sf, (R - 30) * 0.97);
          glaze(c, p + "-dew", PAL.sky, 0.3, () => c.ellipse(cx + 8 * sf, y + 16, (R - 44) * sf, (R - 50) * 0.9, 0, 0, TAU));
        }
      };
      if (s.anim === "idle" || s.f === 0) {
        const wob = s.anim === "idle" ? [0, -0.06, 0.05][s.f] : 0;
        c.save(); c.translate(200, cy + R); c.rotate(wob); c.translate(-200, -cy - R);
        ellipse(c, "cocoL", PAL.bark, 200, cy, R, R * 0.97);
        fibres(200, 0, 3);
        for (const [x, y] of [[176, 160], [206, 152], [190, 182]]) inkDot(c, x, y, 7);
        glaze(c, "coco-shade", PAL.coffee, 0.28, () => c.ellipse(222, cy + 30, 70, 60, 0, 0, TAU));
        c.restore();
        if (s.anim === "tap") { inkLine(c, [[200, 126], [190, 160], [206, 196], [192, 236], [208, 276], [198, 336]], 2.6); burst(c, 200, 120, 18, 36, 5, -2.6, 2, 2.2); }
        return;
      }
      const k = [0, 0.1, 0.42, 0.78, 1, 1, 1][s.f];
      const xl = lerp(198, 148, k), xr = lerp(202, 263, k), yr = cy - 12 * k;
      half(1, xr, yr, lerp(0.08, 0.78, k));
      half(-1, xl, cy, lerp(0.1, 0.9, k));
      if (s.f === 4 || s.f === 5) burst(c, 200, cy - 20, 118, 142, 7, -2.8, 2.6, 2.4);
    },
  },

  vanilla: {
    slug: "bąiía", en: "vanilla", alt: "a bundle of dark vanilla pods tied with a ribbon, beside a pale vanilla orchid",
    idle: { frames: 4, fps: 3 },                          // the orchid nods, the ribbon tails sway
    tap: { frames: 6, fps: 6 },                           // a sweet scent curls up from the pods
    draw(c, s) {
      const sway = s.anim === "idle" ? wave(s) : 0;
      // the orchid: fleshy leaves, a vine, a pale star of petals and a ruffled lip
      const F = [122, 116];
      tube(c, "vine", PAL.green, [[F[0] + 20, F[1] + 40], [F[0] + 60, F[1] + 96], [F[0] + 40, F[1] + 150], [F[0] - 10, F[1] + 170]], 9);
      blob(c, "leafA", PAL.green, wobblyRing(F[0] + 80, F[1] + 62, 46, 22, 0.05, 8, 2, 0.6));
      blob(c, "leafB", PAL.green, wobblyRing(F[0] - 22, F[1] + 92, 40, 19, 0.05, 8, 5, -0.5));
      inkLine(c, [[F[0] + 44, F[1] + 38], [F[0] + 80, F[1] + 62], [F[0] + 114, F[1] + 86]], 1.5, 0.5);
      inkLine(c, [[F[0] + 8, F[1] + 112], [F[0] - 22, F[1] + 92], [F[0] - 54, F[1] + 72]], 1.5, 0.5);
      c.save(); c.translate(F[0], F[1]); c.rotate(0.05 * sway); c.scale(1.3, 1.3);
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * TAU / 5 + 0.1, L = i === 0 ? 62 : 58;
        blob(c, "petals", "#E6E09A", [[Math.cos(a - 0.5) * 10, Math.sin(a - 0.5) * 10], [Math.cos(a - 0.16) * L * 0.6, Math.sin(a - 0.16) * L * 0.6], [Math.cos(a) * L, Math.sin(a) * L], [Math.cos(a + 0.16) * L * 0.6, Math.sin(a + 0.16) * L * 0.6], [Math.cos(a + 0.5) * 10, Math.sin(a + 0.5) * 10]], 0.9);
      }
      blob(c, "lip", PAL.butter, [[-10, -6], [12, -8], [30, 14], [34, 30], [22, 38], [10, 34], [0, 40], [-10, 30], [-16, 12]], 0.9);
      ellipse(c, "lip-throat", PAL.yolk, 8, 12, 9, 13, -0.4);
      ink(c, 1.4, () => { c.moveTo(14, 34); c.quadraticCurveTo(18, 26, 14, 18); c.moveTo(24, 30); c.quadraticCurveTo(24, 22, 18, 14); }, 0.6);
      c.restore();
      // the pods, bundled and tied
      const P0 = [80, 330], P1 = [326, 184], dx = P1[0] - P0[0], dy = P1[1] - P0[1], L = Math.hypot(dx, dy), d = [dx / L, dy / L], n = [-d[1], d[0]];
      const B = [(P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2];
      [-22, 8, -7, 22].forEach((o, i) => {
        const fan = (i - 1.5) * 0.05, ca = Math.cos(fan), sa = Math.sin(fan);
        const at = (t, off) => { const u = (t - 0.5) * L * (1 - Math.abs(o) * 0.004), x = d[0] * u + n[0] * (off + o * (1 + Math.abs(t - 0.5))), y = d[1] * u + n[1] * (off + o * (1 + Math.abs(t - 0.5))); return [B[0] + x * ca - y * sa, B[1] + x * sa + y * ca]; };
        const hw = (t) => 2 + 8.5 * Math.pow(Math.sin(Math.PI * t), 0.45), bend = (t) => 8 * Math.sin(Math.PI * t) * (i % 2 ? 1 : -1);
        const pts = [];
        for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(at(t, bend(t) - hw(t))); }
        for (let k = 10; k >= 0; k--) { const t = k / 10; pts.push(at(t, bend(t) + hw(t))); }
        blob(c, "pod" + i, i % 2 ? PAL.coffee : PAL.bark, pts, 0.9);
        inkLine(c, Array.from({ length: 6 }, (_, k) => { const t = 0.1 + k * 0.16; return at(t, bend(t) + (k % 2 ? 2 : -2)); }), 1.3, 0.55);
        const tip = at(0.99, bend(0.99)); inkLine(c, [tip, [tip[0] + d[0] * 10 - n[0] * 6, tip[1] + d[1] * 10 - n[1] * 6]], 2);
      });
      // ribbon band, bow and tails
      const tail = s.anim === "idle" ? 6 * sway : 0;
      c.save(); c.translate(B[0], B[1]); c.rotate(Math.atan2(d[1], d[0]));
      rrect(c, "band", PAL.rose, -10, -44, 20, 88, 6);
      c.restore();
      const K = [B[0] - n[0] * 44, B[1] - n[1] * 44];
      tube(c, "tails", PAL.rose, [K, [K[0] - 24, K[1] + 40], [K[0] - 34 + tail, K[1] + 78]], 12);
      tube(c, "tails", PAL.rose, [K, [K[0] + 18, K[1] + 46], [K[0] + 36 - tail, K[1] + 80]], 12);
      blob(c, "bow", PAL.rose, [[K[0], K[1]], [K[0] - 34, K[1] - 34], [K[0] - 52, K[1] - 14], [K[0] - 40, K[1] + 8]], 0.9);
      blob(c, "bow", PAL.rose, [[K[0], K[1]], [K[0] + 26, K[1] - 40], [K[0] + 48, K[1] - 24], [K[0] + 38, K[1] + 4]], 0.9);
      circle(c, "knot", PAL.red, K[0], K[1], 10);
      if (s.anim === "tap") {
        const T = { t: s.f / s.n };
        steam(c, T, 236, 200, { n: 3, spread: 44, rise: 120, colour: PAL.cream });
        const r = rng(20 + s.f);
        for (let i = 0; i < 3; i++) { const x = 190 + r() * 130, y = 60 + r() * 90; ink(c, 1.8, () => { c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.moveTo(x, y - 7); c.lineTo(x, y + 7); }, 0.7); }
      }
    },
  },

  mint: {
    slug: "benh", en: "mint", alt: "a sprig of fresh mint with toothed green leaves",
    idle: { frames: 4, fps: 4 },                          // the leaves sway
    tap: { frames: 6, fps: 7 },                           // a cool, fresh puff: leaves flutter, swirls and sparkles
    draw(c, s) {
      const tap = s.anim === "tap";
      const leaf = (part, bx, by, ang, len, wid, col, seed) => {
        c.save(); c.translate(bx, by); c.rotate(ang);
        const top = [], bot = [], N = 11, r = rng(seed);
        for (let i = 1; i < N; i++) {
          const t = i / N, w = wid * Math.sin(Math.PI * Math.pow(t, 0.75)), tooth = i % 2 ? 4.5 : 0;
          top.push([len * t + (i % 2 ? 3 : 0), -(w + tooth + r() * 1.2)]); bot.push([len * t + (i % 2 ? 3 : 0), w + tooth + r() * 1.2]);
        }
        blob(c, part, col, [[0, -3], ...top, [len, 0], ...bot.reverse(), [0, 3]], 0.7);
        ink(c, 1.4, () => {
          c.moveTo(4, 0); c.quadraticCurveTo(len * 0.5, -3, len * 0.93, 0);
          for (const t of [0.28, 0.5, 0.7]) for (const sd of [-1, 1]) { c.moveTo(len * t, sd * -1); c.quadraticCurveTo(len * (t + 0.1), sd * wid * 0.45, len * (t + 0.18), sd * wid * 0.7); }
        }, 0.55);
        c.restore();
      };
      const amp = tap ? [0.14, -0.16, 0.12, -0.08, 0.05, 0][s.f] : 0;
      const sw = (i) => (tap ? amp * (i % 2 ? 1 : -1) : 0.06 * Math.sin(TAU * (s.t + i * 0.18)));
      const stemX = (y) => 200 + 10 * Math.sin((352 - y) / 90);
      tube(c, "stem", PAL.green, [[stemX(354), 354], [stemX(260), 260], [stemX(170), 170], [stemX(90), 82]], 10);
      const pairs = [[292, 88, 33, PAL.green, 0.55], [222, 76, 29, PAL.green, 0.62], [158, 62, 24, PAL.leaf, 0.72]];
      pairs.forEach(([y, len, wid, col, up], i) => {
        const x = stemX(y);
        leaf("leafL" + i, x - 3, y, Math.PI + up + sw(i * 2), len, wid, col, i * 2 + 1);
        leaf("leafR" + i, x + 3, y - 6, -up + sw(i * 2 + 1), len, wid, col, i * 2 + 2);
      });
      const tx = stemX(90);
      leaf("budL", tx - 2, 98, -Math.PI / 2 - 0.6 + sw(7), 44, 16, PAL.leaf, 9);
      leaf("budR", tx + 2, 96, -Math.PI / 2 + 0.55 + sw(8), 44, 16, PAL.leaf, 10);
      leaf("budT", tx, 90, -Math.PI / 2 + sw(9) * 0.5, 40, 14, PAL.lime, 11);
      if (tap && s.f >= 1) {
        const k = s.f;
        for (let i = 0; i < 3; i++) {
          const side = i === 1 ? 1 : -1, y0 = 150 + i * 70, rr = 24 + k * 10;
          tube(c, "cool" + i, PAL.mint, Array.from({ length: 5 }, (_, j) => { const a = j * 0.9 + k * 0.4; return [200 + side * (60 + j * 16 + k * 6), y0 - j * 14 + Math.sin(a) * rr * 0.3]; }), 9 * (1 - k * 0.1));
        }
        const r = rng(30 + k);
        for (let i = 0; i < 4; i++) { const x = 60 + r() * 280, y = 50 + r() * 250; if (Math.abs(x - 200) < 50) continue; ink(c, 1.8, () => { c.moveTo(x - 8, y); c.lineTo(x + 8, y); c.moveTo(x, y - 8); c.lineTo(x, y + 8); c.moveTo(x - 5, y - 5); c.lineTo(x + 5, y + 5); c.moveTo(x - 5, y + 5); c.lineTo(x + 5, y - 5); }, 0.6); }
      }
    },
  },

  "ice-cream": {
    slug: "éaskrií", en: "ice cream", alt: "an ice-cream cone with a pink and a mint scoop and a cherry, slowly dripping",
    idle: { frames: 6, fps: 3 },                          // a drip creeps down the cone and falls
    tap: { frames: 7, fps: 8 },                           // the scoops wobble and the cherry hops
    shadow: [200, 354, 60, 8],
    draw(c, s) {
      const tap = s.anim === "tap";
      const sq = tap ? [1, 0.9, 1.08, 0.95, 1.03, 1, 1][s.f] : 1;          // vertical squash of the scoops
      const hop = tap ? [0, 16, 24, 16, 4, 0, 0][s.f] : 0;
      // cone
      shape(c, "cone", PAL.caramel, () => { c.moveTo(134, 222); c.lineTo(266, 222); c.quadraticCurveTo(212, 330, 204, 350); c.quadraticCurveTo(200, 356, 196, 350); c.quadraticCurveTo(188, 330, 134, 222); c.closePath(); });
      ink(c, 1.5, () => {
        const yAt = (x) => 222 + (Math.abs(x - 200) < 66 ? (66 - Math.abs(x - 200)) / 66 * 128 : 0);
        for (let k = -3; k <= 3; k++) {
          const xs = 200 + k * 26;            // lines down-right and down-left from the rim
          for (const sd of [1, -1]) {
            const x0 = xs, y0 = 228; let x1 = x0, y1 = y0;
            for (let t = 0; t < 140; t += 2) { const x = x0 + sd * t * 0.45, y = y0 + t; const half = 66 * (1 - (y - 222) / 128); if (Math.abs(x - 200) > half - 3 || y > 344) break; x1 = x; y1 = y; }
            if (y1 - y0 > 8) { c.moveTo(x0, y0); c.lineTo(x1, y1); }
          }
        }
      }, 0.55);
      // drip running down the cone (idle loop)
      if (!tap) {
        const len = [6, 18, 32, 46, 58, 8][s.f];
        tube(c, "drip", PAL.rose, [[156, 228], [159, 228 + len * 0.5], [161, 228 + len]], 15);
        if (s.f === 5) ellipse(c, "drop", PAL.rose, 158, 334, 7, 9);
      }
      // bottom scoop (strawberry), drippy at the rim
      const scoop = (part, col, cx, cy, r, seed) => {
        const pts = [], rr = rng(seed), N = 16;
        for (let i = 0; i < N; i++) {
          const a = (i / N) * TAU, lower = Math.sin(a) > 0.35;
          const k = lower ? (i % 2 ? 1.0 : 1.14 + rr() * 0.08) : 1 + (rr() - 0.5) * 0.05;
          pts.push([cx + Math.cos(a) * r * k * (lower ? 1.06 : 1), cy + Math.sin(a) * r * k * (lower ? 0.62 : 0.88) * sq]);
        }
        blob(c, part, col, pts, 0.9);
      };
      scoop("scoopA", PAL.pink, 200, 222 - 54 * sq + 54, 80, 3);
      glaze(c, "scoopA-shade", PAL.rose, 0.35, () => c.ellipse(232, 236, 42, 16, -0.2, 0, TAU));
      const topY = 222 - (54 + 62) * sq;
      scoop("scoopB", PAL.mint, 200, topY + 20, 66, 8);
      glaze(c, "scoopB-shade", PAL.teal, 0.3, () => c.ellipse(228, topY + 46, 32, 13, -0.2, 0, TAU));
      glaze(c, "shine", PAL.white, 0.6, () => { c.ellipse(170, topY - 6, 10, 18, 0.5, 0, TAU); });
      for (const [x, y] of [[176, topY + 26], [214, topY + 10], [236, topY + 32], [190, topY + 46]]) inkDot(c, x, y, 2.2, 0.6);
      // cherry
      const cy = topY - 40 - hop, rot = tap ? [0, -0.3, -0.6, -0.2, 0.15, 0, 0][s.f] : 0;
      tube(c, "cherry-stem", PAL.bark, [[204, cy - 10], [207 + 8 * Math.sin(rot), cy - 24], [218 + 14 * Math.sin(rot), cy - 32]], 5);
      circle(c, "cherry", PAL.red, 204, cy + 4, 17);
      glaze(c, "cherry-shine", PAL.white, 0.6, () => c.ellipse(198, cy - 2, 4, 6, 0.4, 0, TAU));
      if (tap && s.f === 4) burst(c, 204, topY - 30, 26, 40, 5, -2.8, 2.4, 2.2);
      if (tap && (s.f === 1 || s.f === 2)) ink(c, 2, () => { for (const x of [120, 280]) { c.moveTo(x, 180); c.quadraticCurveTo(x + (x < 200 ? -8 : 8), 200, x, 220); } }, 0.6);
    },
  },

  lunch: {
    slug: "beątw", en: "lunch (a packed meal)", alt: "an open lunchbox packed with a sandwich, an apple and carrot sticks",
    idle: { frames: 3, hold: [1.8, 0.22, 0.22] },         // sits; the apple rocks
    tap: { frames: 8, fps: 7 },                           // the lid snaps shut, it hops off to go, then pops open
    shadow: [200, 346, 150, 13],
    draw(c, s) {
      const tap = s.anim === "tap";
      const lid = tap ? [0.5, 1, 1, 1, 1, 1, 0.55, 0.15][s.f] : 0;    // 0 open … 1 shut
      const lift = tap ? [0, 0, 26, 40, 0, 0, 0, 0][s.f] : 0;
      const rock = !tap ? [0, -0.08, 0.06][s.f] : 0;
      const box = PAL.blue, inside = PAL.sky;
      c.save(); c.translate(0, -lift);
      const x0 = 66, x1 = 334, rim = 226, bottom = 336;
      if (lid < 0.5) {
        // lid stands open behind: we see its inside
        const lt = lerp(70, 150, lid / 0.5);
        tube(c, "handle", PAL.navy, [[168, lt + 4], [174, lt - 26], [226, lt - 26], [232, lt + 4]], 11);
        shape(c, "lid", box, () => c.roundRect(x0 + 8, lt, x1 - x0 - 16, rim - lt + 10, 22));
        rrect(c, "lid-in", inside, x0 + 22, lt + 14, x1 - x0 - 44, rim - lt - 12, 14);
      }
      if (lid < 1) {
        c.save(); c.translate(136, 0);
        sandwich(c, 0, 262, 136, { filling: PAL.leaf });
        c.restore();
        tube(c, "carrots", PAL.carrot, [[216, 250], [208, 152]], 17, false);
        tube(c, "carrots2", PAL.carrot, [[236, 250], [240, 162]], 17, false);
        c.save(); c.translate(282, 214); c.rotate(rock); c.translate(-282, -214);
        apple(c, 290, 186, 48);
        c.restore();
      }
      if (lid >= 0.5 && lid < 1) {
        // lid swinging down over the contents
        const lt = lerp(150, 176, (lid - 0.5) / 0.5);
        shape(c, "lid", box, () => { c.moveTo(x0 + 4, rim); c.lineTo(x0 - 6, lt); c.quadraticCurveTo(200, lt - 14, x1 + 6, lt); c.lineTo(x1 - 4, rim); c.closePath(); });
        tube(c, "handle", PAL.navy, [[170, lt + 2], [176, lt + 28], [224, lt + 28], [230, lt + 2]], 11);
      }
      shape(c, "box", box, () => c.roundRect(x0, rim, x1 - x0, bottom - rim, [10, 10, 26, 26]));
      ink(c, 2, () => { c.moveTo(x0 + 20, rim + 20); c.lineTo(x1 - 20, rim + 20); }, 0.5);
      if (lid === 1) {
        tube(c, "handle", PAL.navy, [[168, rim - 26], [174, rim - 58], [226, rim - 58], [232, rim - 26]], 11);
        shape(c, "lid", box, () => c.roundRect(x0 - 6, rim - 34, x1 - x0 + 12, 42, 18));
        if (s.f === 1) burst(c, 200, rim + 12, 30, 48, 5, -2.8, 2.4, 2.2);
      }
      rrect(c, "latch", PAL.gold, 186, rim - 6, 28, 26, 6);
      glaze(c, "box-shine", PAL.white, 0.5, () => c.roundRect(x0 + 16, rim + 30, 14, 80, 7));
      c.restore();
      if (lift) ink(c, 2.2, () => { for (const x of [130, 200, 270]) { c.moveTo(x, bottom - lift + 10); c.lineTo(x, bottom - 4); } }, 0.5);
    },
  },

  dinner: {
    slug: "renw", en: "dinner", alt: "a hot dinner on a plate, with fork, knife and a lit candle",
    idle: { frames: 4, fps: 4 },                          // steam rises, the candle flickers
    tap: { frames: 6, fps: 6 },                           // dinner is served: a silver dome comes down, then lifts off
    shadow: [196, 300, 170, 16, 0.6],
    draw(c, s) {
      const tap = s.anim === "tap", f = s.f;
      candle(c, 318, 238, f, { h: 104, w: 28 });
      c.save(); c.translate(196, 290); c.scale(1.12, 1.12); c.translate(-196, -290);
      plate(c, 196, 286, 122, 44);
      // the meal: mash with butter, a roast leg, peas and carrot coins
      blob(c, "mash", PAL.cream, [[106, 290], [112, 262], [132, 246], [158, 244], [178, 258], [186, 290]], 0.9);
      ink(c, 1.4, () => { c.moveTo(124, 270); c.quadraticCurveTo(144, 256, 166, 266); c.moveTo(132, 282); c.quadraticCurveTo(150, 274, 170, 282); }, 0.5);
      rrect(c, "butter", PAL.butter, 138, 240, 22, 14, 4);
      tube(c, "bone", PAL.white, [[240, 278], [272, 270], [292, 266]], 11);
      circle(c, "bone-knob", PAL.white, 296, 259, 8); circle(c, "bone-knob", PAL.white, 299, 271, 8);
      blob(c, "roast", PAL.toast, [[184, 288], [188, 262], [212, 248], [240, 252], [256, 268], [246, 290], [214, 300]], 0.9);
      hatch(c, 206, 262, 40, 22, 7, -0.7, 1.2, 0.4);
      for (const [x, y] of [[196, 308], [210, 312], [226, 310], [240, 306], [182, 304]]) circle(c, "peas", PAL.leaf, x, y, 7);
      for (const [x, y] of [[256, 298], [272, 292]]) { ellipse(c, "carrots", PAL.carrot, x, y, 11, 7); }
      c.restore();
      fork(c, 44, 336, 226);
      knife(c, 354, 336, 226, { handle: PAL.wood });
      const covered = tap && f >= 1 && f <= 2;
      if (!covered) steam(c, tap ? { t: f / s.n } : s, 200, 242, { n: 3, spread: 42, rise: tap && f >= 4 ? 120 : 92 });
      if (tap && f <= 4) {
        const dy = [-60, 0, 0, -50, -116][f], rot = [0, 0, f === 2 ? 0.03 : 0, -0.18, -0.34][f];
        c.save(); c.translate(196 + (f >= 3 ? (f - 2) * 22 : 0), 292 + dy); c.rotate(rot);
        shape(c, "cloche", PAL.steel, () => { c.moveTo(-120, 0); c.bezierCurveTo(-120, -124, 120, -124, 120, 0); c.closePath(); });
        glaze(c, "cloche-shine", PAL.white, 0.65, () => c.ellipse(-56, -52, 13, 32, 0.55, 0, TAU));
        ellipse(c, "cloche-rim", PAL.slate, 0, 0, 124, 11);
        circle(c, "cloche-knob", PAL.slate, 0, -96, 13);
        c.restore();
        if (f === 2) ink(c, 2, () => { for (const x of [60, 332]) { c.moveTo(x, 244); c.lineTo(x + (x < 200 ? -10 : 10), 236); } }, 0.6);
      }
      if (tap && f === 4) burst(c, 200, 200, 70, 96, 6, -2.8, 2.6, 2.4);
    },
  },

  meal: {
    slug: "benkwx", sense: 1, en: "a meal", alt: "a place set for one meal, seen from above: a plate of food, cutlery and a glass",
    idle: { frames: 3, fps: 3 },                          // a little steam
    tap: { frames: 7, fps: 5 },                           // it gets eaten, bite by bite, and the cutlery is laid down: finished
    draw(c, s) {
      const tap = s.anim === "tap", f = s.f;
      const k = tap ? [1, 0.72, 0.46, 0.22, 0, 0, 0][f] : 1;
      const done = tap && f >= 4;
      shape(c, "mat", PAL.sage, () => c.roundRect(34, 62, 332, 280, 26));
      ink(c, 1.4, () => { c.roundRect(48, 76, 304, 252, 18); }, 0.45);
      rrect(c, "napkin", PAL.sky, 52, 116, 52, 182, 8);
      ink(c, 1.4, () => { c.moveTo(60, 132); c.lineTo(96, 132); }, 0.5);
      circle(c, "glass", PAL.sea, 320, 104, 28);
      circle(c, "glass-water", PAL.sky, 320, 104, 19);
      glaze(c, "glass-shine", PAL.white, 0.7, () => c.ellipse(311, 95, 5, 9, 0.6, 0, TAU));
      ellipse(c, "plate", PAL.white, 196, 210, 104, 100);
      ellipse(c, "plate-well", PAL.paper, 196, 212, 74, 70);
      const food = (cx, cy, fn) => { if (k <= 0) return; c.save(); c.translate(cx, cy); c.scale(k, k); fn(); c.restore(); };
      food(168, 186, () => { blob(c, "rice", PAL.milk, wobblyRing(0, 0, 40, 32, 0.08, 9, 4)); const r = rng(6); ink(c, 1.4, () => { for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * 54, y = (r() - 0.5) * 40; c.moveTo(x, y); c.lineTo(x + 5, y + 2); } }, 0.5); });
      food(230, 214, () => { blob(c, "salmon", PAL.peach, [[-40, -14], [-10, -26], [34, -20], [44, 8], [20, 24], [-30, 20]], 0.9); ink(c, 1.6, () => { for (const x of [-18, 2, 22]) { c.moveTo(x, -20); c.quadraticCurveTo(x + 8, 0, x - 2, 18); } }, 0.5); });
      food(178, 244, () => { for (const [x, y] of [[-16, 0], [6, 8], [-4, -12], [18, -6]]) { tube(c, "broc-stalk", PAL.sage, [[x, y + 4], [x, y + 16]], 7); blob(c, "broc", PAL.green, wobblyRing(x, y, 13, 12, 0.2, 7, x + 40)); } });
      if (k === 0) { const r = rng(9); for (let i = 0; i < 7; i++) inkDot(c, 150 + r() * 90, 180 + r() * 60, 1.8, 0.6); }
      if (!done) {
        fork(c, 78, 296, 126);
        knife(c, 300, 300, 138, { handle: PAL.wood });
        spoon(c, 340, 300, 160);
      } else {
        c.save(); c.translate(204, 214); c.rotate(0.7);
        fork(c, -12, 92, -78); knife(c, 14, 92, -70, { handle: PAL.wood });
        c.restore();
        spoon(c, 340, 300, 160);
        if (f === 4) burst(c, 196, 210, 116, 138, 8, 0, TAU, 2.2);
      }
      if (!tap && k > 0) steam(c, s, 230, 200, { n: 2, spread: 34, rise: 70 });
      if (tap && f >= 1 && f <= 3) ink(c, 2, () => { c.moveTo(150 + f * 20, 140); c.lineTo(160 + f * 20, 128); c.moveTo(170 + f * 20, 142); c.lineTo(178 + f * 20, 132); }, 0.6);
    },
  },

  feast: {
    slug: "benkwx", sense: 2, en: "a feast; a spread", alt: "a table crowded with dishes: a roast, a cake, a pie, a fruit bowl and a jelly",
    idle: { frames: 4, fps: 4 },                          // candles flicker, the roast steams
    tap: { frames: 7, fps: 8 },                           // ta-da! the dishes hop one after another
    shadow: [200, 352, 175, 10, 0.5],
    draw(c, s) {
      const tap = s.anim === "tap", f = s.f;
      const hop = (i) => (tap ? ({ 1: 20, 2: 7 }[f - i] ?? 0) : 0);
      const sq = (i) => (tap && f - i === 3 ? 0.06 : 0);
      tube(c, "legs", PAL.wood, [[64, 320], [64, 352]], 14, false); tube(c, "legs2", PAL.wood, [[336, 320], [336, 352]], 14, false);
      shape(c, "cloth", PAL.white, () => { c.moveTo(58, 206); c.lineTo(342, 206); c.lineTo(372, 258); c.lineTo(28, 258); c.closePath(); });
      tablecloth(c, 34, 366, 256, 70, { colour: PAL.white, scallops: 8 });
      // back row: candles
      candle(c, 150, 214 - hop(9), f, { h: 70, w: 18, part: "candleA" });
      candle(c, 254, 214, (f + 2) % 4, { h: 70, w: 18, part: "candleB" });
      // cake on a stand (left)
      { const y = -hop(0); tube(c, "stand", PAL.brass, [[86, 244 + y], [86, 206 + y]], 12, false); ellipse(c, "stand-foot", PAL.brass, 86, 246 + y, 26, 6); ellipse(c, "stand-plate", PAL.brass, 86, 204 + y, 54, 9);
        rrect(c, "cake", PAL.pink, 46, 130 + y, 80, 72, 12);
        blob(c, "icing", PAL.cream, [[44, 140 + y], [62, 126 + y], [110, 126 + y], [128, 140 + y], [124, 158 + y], [114, 150 + y], [104, 164 + y], [92, 150 + y], [76, 162 + y], [64, 150 + y], [52, 158 + y]], 0.8);
        ink(c, 1.4, () => { c.moveTo(50, 176 + y); c.lineTo(122, 176 + y); }, 0.5);
        circle(c, "cake-cherry", PAL.red, 86, 120 + y, 11); }
      // fruit bowl (right)
      { const y = -hop(3);
        for (const [x, yy] of [[296, 186], [312, 180], [304, 196], [288, 200], [320, 194]]) circle(c, "grapes", PAL.plum, x, yy + y, 10);
        blob(c, "fruit-banana", PAL.butter, [[322, 168 + y], [350, 156 + y], [364, 170 + y], [352, 176 + y], [334, 182 + y]], 0.9);
        apple(c, 344, 206 + y, 22, { part: "fruit-apple", leaf: false });
        circle(c, "fruit-orange", PAL.orange, 300, 214 + y, 20);
        shape(c, "bowl", PAL.sky, () => { c.moveTo(272, 214 + y); c.lineTo(370, 214 + y); c.bezierCurveTo(366, 250 + y, 276, 250 + y, 272, 214 + y); c.closePath(); });
        ellipse(c, "bowl-foot", PAL.sky, 321, 248 + y, 20, 5); }
      // the roast on a platter (centre)
      { const y = -hop(1), w = 1 + sq(1);
        ellipse(c, "platter", PAL.brass, 200, 252 + y, 100, 20);
        ellipse(c, "platter-well", PAL.gold, 200, 252 + y, 78, 13);
        for (const sd of [-1, 1]) { tube(c, "frill" + sd, PAL.white, [[200 + sd * 62, 226 + y], [200 + sd * 86, 204 + y]], 10); blob(c, "drum" + sd, PAL.toast, wobblyRing(200 + sd * 54, 236 + y, 28, 16, 0.05, 8, sd + 5, sd * -0.6)); }
        blob(c, "roast", PAL.caramel, [[136, 246 + y], [140, 210 + y], [170, 186 + y], [200, 180 + y * w], [236, 188 + y], [262, 214 + y], [262, 246 + y], [200, 254 + y]], 0.9);
        hatch(c, 214, 200 + y, 38, 36, 7, -0.7, 1.2, 0.4);
        glaze(c, "roast-shine", PAL.white, 0.5, () => c.ellipse(176, 204 + y, 18, 8, -0.5, 0, TAU));
        if (!tap) steam(c, s, 200, 182, { n: 3, spread: 30, rise: 60 }); }
      // pie (front left)
      { const y = -hop(2);
        shape(c, "pie-dish", PAL.crust, () => { c.moveTo(56, 270 + y); c.lineTo(176, 270 + y); c.lineTo(166, 296 + y); c.lineTo(66, 296 + y); c.closePath(); });
        ellipse(c, "pie", PAL.toast, 116, 270 + y, 62, 17);
        ink(c, 1.6, () => { for (let i = -2; i <= 2; i++) { c.moveTo(116 + i * 20 - 8, 256 + y); c.lineTo(116 + i * 20 + 8, 284 + y); c.moveTo(116 + i * 20 + 8, 256 + y); c.lineTo(116 + i * 20 - 8, 284 + y); } }, 0.45); }
      // jelly (front right)
      { const y = -hop(4), wob = tap && f >= 5 ? (f % 2 ? 6 : -6) : 0;
        ellipse(c, "jelly-plate", PAL.white, 282, 298 + y, 52, 11);
        blob(c, "jelly", PAL.rose, [[244, 296 + y], [248 + wob * 0.4, 262 + y], [262 + wob, 246 + y], [302 + wob, 246 + y], [316 + wob * 0.4, 262 + y], [320, 296 + y]], 0.9);
        ink(c, 1.4, () => { for (const x of [264, 282, 300]) { c.moveTo(x + wob * 0.6, 252 + y); c.lineTo(x, 292 + y); } }, 0.45);
        glaze(c, "jelly-shine", PAL.white, 0.6, () => c.ellipse(262 + wob, 264 + y, 5, 12, 0.3, 0, TAU)); }
      if (tap && f >= 1 && f <= 5) { const xs = [86, 200, 116, 320, 282][f - 1], ys = [110, 160, 244, 150, 230][f - 1]; burst(c, xs, ys, 22, 36, 5, -2.8, 2.4, 2.2); }
    },
  },

  "dining-table": {
    slug: "bewiiiit", en: "dining table", alt: "a dining table with a checked cloth, two chairs and a vase of tulips",
    idle: { frames: 4, fps: 3 },                          // the tulips sway
    tap: { frames: 6, fps: 6 },                           // the chairs scoot out, inviting you to sit, and slide back in
    shadow: [200, 348, 176, 10, 0.5],
    draw(c, s) {
      const tap = s.anim === "tap", f = s.f;
      const out = tap ? [10, 24, 30, 30, 16, 4][f] : 0;
      chair(c, 76 - out, 254, 346, 1, { w: 66, back: 126, colour: PAL.bark, cushion: PAL.sage, part: "chairL" });
      chair(c, 324 + out, 254, 346, -1, { w: 66, back: 126, colour: PAL.bark, cushion: PAL.sage, part: "chairR" });
      tube(c, "leg", PAL.wood, [[120, 260], [120, 346]], 14, false); tube(c, "leg2", PAL.wood, [[280, 260], [280, 346]], 14, false);
      shape(c, "cloth", PAL.pink, () => { c.moveTo(112, 196); c.lineTo(288, 196); c.lineTo(304, 218); c.lineTo(96, 218); c.closePath(); });
      tablecloth(c, 98, 302, 216, 66, { colour: PAL.pink, scallops: 6, check: true });
      for (const x of [142, 258]) { ellipse(c, "plates", PAL.white, x, 206, 30, 7); }
      // vase of tulips
      const sw = (i) => (tap ? 0 : 0.06 * Math.sin(TAU * (s.t + i * 0.3)));
      [[-0.38, 104, PAL.red], [0.02, 124, PAL.yolk], [0.4, 100, PAL.rose]].forEach(([a0, L, col], i) => {
        const a = a0 + sw(i), bx = 200, by = 176, tx = bx + Math.sin(a) * L, ty = by - Math.cos(a) * L;
        tube(c, "stems", PAL.green, [[bx, by], [bx + Math.sin(a) * L * 0.5 - a * 6, by - Math.cos(a) * L * 0.5], [tx, ty]], 6);
        c.save(); c.translate(tx, ty); c.rotate(a);
        blob(c, "tulip" + i, col, [[-14, -4], [-12, -24], [-6, -14], [0, -28], [6, -14], [12, -24], [14, -4], [6, 10], [-6, 10]], 0.9);
        c.restore();
      });
      blob(c, "leafT", PAL.leaf, [[198, 170], [170, 140], [168, 120], [186, 140]], 0.9);
      blob(c, "vase", PAL.sky, [[184, 208], [178, 190], [184, 172], [190, 160], [210, 160], [216, 172], [222, 190], [216, 208]], 0.9);
      glaze(c, "vase-shine", PAL.white, 0.6, () => c.ellipse(190, 186, 4, 10, 0, 0, TAU));
      if (tap && f >= 1 && f <= 2) ink(c, 2.2, () => { for (const [x, sd] of [[150, 1], [250, -1]]) for (const y of [290, 312]) { c.moveTo(x - sd * 30 - sd * out, y); c.lineTo(x - sd * 52 - sd * out, y); } }, 0.5);
    },
  },
};
