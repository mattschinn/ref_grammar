/* lib/portrait.js — one still picture of a character (browser only): for a grid, a menu or a contact sheet. */

import { makeView, projectPose, newProjection, headTurn, drawFigure } from "./figure.js";
import { Recorder, Pencil, PENCIL_DEFAULTS } from "./pencil.js";
import { POSES, POSE_JOINTS, makePoser, screenTilt } from "./pose.js";
import { LOOKS, makeIndividual } from "./species.js";

const rec = new Recorder(), PENS = new Map(), view = makeView(), Pj = newProjection(POSE_JOINTS);
/**
 * o: { size (css px wide; the picture is 1.25 × as tall), dpr, canvas, seed, set (exact traits), expression, look (a LOOKS name),
 *      cam (degrees: 90 front, 64 three-quarter, 29 side), pose (a POSES name), frame }
 */
export function paintIndividual(sp, o = {}) {
  const size = o.size ?? 180, dpr = o.dpr ?? 1, W = Math.round(size * dpr), H = Math.round(size * 1.25 * dpr), look = LOOKS[o.look ?? "watercolour"];
  let pen = PENS.get(dpr); if (!pen) PENS.set(dpr, pen = new Pencil({ dpr, opts: { ...PENCIL_DEFAULTS } }));
  Object.assign(pen.opts, look.pencil);
  const A = makeIndividual(sp, { seed: o.seed, set: o.set }), V = Object.values(POSES[o.pose ?? "stand"].variants)[0], J = makePoser(A.params).pose(V.frames[o.frame ?? V.play[V.play.length >> 1][0]]);
  Object.assign(view, { phi: (o.cam ?? 64) * Math.PI / 180, eps: 0.14, S: size / 190 * A.scale, x: 0, cx: size / 2, gy: size * 1.17 });
  projectPose(J, view, Pj, POSE_JOINTS); const T = headTurn(view, J.gc, A.params.look, J.nod);
  rec.reset(dpr);
  drawFigure(rec, Pj, view, { params: { ...A.params, headTilt: screenTilt(J, view.phi) }, head: A.head, hue: A.head.hue, expression: o.expression ?? "content", psi: T.psi, gaze: T.gaze, faceDrop: T.faceDrop, hands: J.hands });
  // fit: a tall plant or antlers shrink the whole picture a little rather than being cut off
  const over = Math.max((rec.x1 - rec.x0 + 8 * dpr) / W, (view.gy * dpr - rec.y0 + 6 * dpr) / (view.gy * dpr));
  if (over > 1 && !o.noFit) return paintIndividual(sp, { ...o, noFit: true, set: { ...A.traits, height: A.traits.height / over } });
  const r = (A.params.girth + A.params.hipW) * view.S * 0.9;
  pen.begin(W, H); pen.shadow(size / 2 * dpr, view.gy * dpr, r * dpr, (r * 0.25 + 2) * dpr, 0.55); pen.replay(rec, { scale: view.S });
  const cv = o.canvas || document.createElement("canvas"); cv.width = W; cv.height = H; pen.finish(cv.getContext("2d"), 0, 0);
  return cv;
}
