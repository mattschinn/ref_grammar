// The monkey: the character lab's spider monkey (monkey.json is its entry in
// vendor/characters/lib/roster.js, copied out so the page doesn't load the whole roster).
// Drawn one held pose at a time into a bitmap whose origin is between its feet.

import { Recorder, FrameCache } from '../../vendor/characters/lib/pencil.js';
import { makeGait } from '../../vendor/characters/lib/gait.js';
import { makeView, projectPose, newProjection, headTurn, drawFigure } from '../../vendor/characters/lib/figure.js';
import { makeIndividual, withOverrides } from '../../vendor/characters/lib/species.js';
import { makePoser, POSES, POSE_JOINTS, DEFAULT_VARIANTS, screenTilt } from '../../vendor/characters/lib/pose.js';
import { LESSON_LOOK } from '../frame-faces';
import DATA from './monkey.json';

export const FUR = '#8A6350';
const STILL = { hipAmp: 0, kneeAmp: 0, ankleAmp: 0, armSwing: 0, elbowSw: 0, pelvRot: 0, list: 0, sway: 0, bounce: 0, lean: 0, stepW: 3, armOut: 9, elbow: 14 };
const variant = (p) => POSES[p].variants[DEFAULT_VARIANTS[p]];

/** sit a standing pose down on its bottom, legs out in front and apart (the poser only stands). Changes J in place. */
function sitDown(J, P) {
  const seat = P.girth * 0.5, down = J.pelvis.y - seat, Lt = P.legLen * P.thighR, Ls = P.legLen - Lt, Lf = P.footLen;
  for (const k of POSE_JOINTS) J[k].y -= down;
  for (const k of ['elbowR', 'handR', 'tipR', 'elbowL', 'handL', 'tipL']) J[k].y = Math.max(J[k].y, P.limbW * 0.5);   // hands rest on the ground
  const set = (p, x, y, z) => { p.x = x; p.y = y; p.z = z; return p; }, c = Math.cos(0.95), d = Math.sin(0.95);
  for (const [s, sg] of [['R', 1], ['L', -1]]) {
    const rise = Lt * 0.3, t = Math.sqrt(Lt * Lt - rise * rise), k = set(J['knee' + s], c * t, seat + rise, sg * (P.hipW + d * t));
    const fall = k.y - P.limbW * 0.55, l = Math.sqrt(Ls * Ls - fall * fall), a = set(J['ankle' + s], k.x + c * l, P.limbW * 0.55, k.z + sg * d * l);
    set(J['heel' + s], a.x + c * Lf * 0.1, a.y - Lf * 0.1, a.z + sg * d * Lf * 0.1);
    set(J['toe' + s], a.x + c * Lf * 0.3, a.y + Lf * 0.75, a.z + sg * d * Lf * 0.35);
  }
}

export function makeMonkey() {
  const I = makeIndividual(withOverrides(DATA, {}), { gait: 'Normal' });
  const g = makeGait({ ...I.params, ...STILL, look: 0.6 });
  g.params.hipOff = -g.legAngles(0).hip; g.invalidate();
  const poser = makePoser(g.params), crown = poser.pose(variant('stand').frames[0]).head.y + g.params.headR;
  const Pj = newProjection(POSE_JOINTS), HT = { psi: 0, gaze: 0, faceDrop: 0 }, rec = new Recorder(), cache = new FrameCache(12);
  return {
    clear() { cache.clear(); },
    /** the drawing of a pose's nth frame at a standing height: { canvas, w, h, ox, oy } in device px (ox, oy: the feet; sitting, the seat) */
    frame(pose, n, tall, dpr, line, pen, expression = 'neutral', sit = false) {
      const key = `${pose}|${n}|${expression}|${sit}`, w = Math.ceil(tall * 1.5 * dpr), h = Math.ceil(tall * 1.5 * dpr);
      let fr = cache.get(key);
      if (!fr) {
        const J = poser.pose(variant(pose).frames[n]), phi = 1.25;
        if (sit) sitDown(J, g.params);
        const v = makeView({ phi, eps: 0.18 });
        v.S = tall / crown; v.cx = tall * 0.75; v.gy = tall * 1.35; v.x = 0;
        projectPose(J, v, Pj, POSE_JOINTS); headTurn(v, J.gc, 0.7, J.nod, HT);
        rec.reset(dpr);
        drawFigure(rec, Pj, v, { params: { ...g.params, headTilt: screenTilt(J, phi) }, head: I.head, hue: I.head.hue, sat: 1, expression,
          faceLook: LESSON_LOOK, twinkle: 0, blink: 0, psi: HT.psi, gaze: HT.gaze, faceDrop: HT.faceDrop, hands: J.hands });
        fr = cache.render(key, pen, rec, { scale: line, boil: 0, box: { x: 0, y: 0, w, h } });
      }
      return { canvas: fr.canvas, w, h, ox: tall * 0.75 * dpr, oy: tall * 1.35 * dpr };
    },
    /** which frame of a pose shows t seconds in: played through, then held */
    at(pose, t) {
      const play = variant(pose).play;
      for (const [n, d] of play) { const s = typeof d === 'string' ? parseFloat(d) : d / 8; if (t < s) return n; t -= s; }
      return play[play.length - 1][0];
    },
  };
}
