// One of the lesson stage's animals, walking on from the side and stopping: held
// drawings at walking pace, on a small canvas that moves across the page.

import { Recorder, Pencil, FrameCache, drawFrame } from '../../vendor/characters/lib/pencil.js';
import { makeGait } from '../../vendor/characters/lib/gait.js';
import { makeView, projectPose, newProjection, headTurn, drawFigure } from '../../vendor/characters/lib/figure.js';
import { makeIndividual } from '../../vendor/characters/lib/species.js';
import { makePoser, POSES, POSE_JOINTS, DEFAULT_VARIANTS, screenTilt } from '../../vendor/characters/lib/pose.js';
import { CAST } from '../stage/cast';
import { labCharacter } from '../stage/customise';
import { LESSON_LOOK } from '../frame-faces';
import '../stage/lab-extras'; // adds the lessons' smiles to the lab's faces
import { PAL, poly, inkLine, INK } from '../../word-art/kit.js';

const EPS = 0.18, CELS = 12;                         // drawings in one walk cycle
const STILL = { hipAmp: 0, kneeAmp: 0, ankleAmp: 0, armSwing: 0, elbowSw: 0, pelvRot: 0, list: 0, sway: 0, bounce: 0, lean: 0, stepW: 3, armOut: 9, elbow: 14 };
const rec = new Recorder();
const variant = (p) => POSES[p].variants[DEFAULT_VARIANTS[p]];

export function makeWalker(cv, { who, side, book }) {
  const c = CAST[who], A = makeIndividual(labCharacter(c), { gait: c.gait }), head = A.head;
  const walk = makeGait({ ...A.params, look: 0.5 });
  const stand = makeGait({ ...A.params, ...STILL, look: 0.6 });
  stand.params.hipOff = -stand.legAngles(0).hip; stand.invalidate();
  const poser = makePoser(stand.params), crown = poser.pose(variant('stand').frames[0]).head.y + stand.params.headR;
  const Pj = newProjection(), PjP = newProjection(POSE_JOINTS), HT = { psi: 0, gaze: 0, faceDrop: 0 };
  const inward = side < 0 ? 0.62 : Math.PI - 0.62;    // walking on
  const rest = side < 0 ? 1.12 : Math.PI - 1.12;      // stopped: turned to the reader
  const restPose = variant(book ? 'hold-close' : 'wave');
  const cache = new FrameCache(40);
  let pen, S = 1, w = 1, h = 1, dpr = 1, line = 2, shown = '';

  function paint(key, J, joints, phi, params, o = {}) {
    if (key === shown) return;
    shown = key;
    let fr = cache.get(key);
    if (!fr) {
      const v = makeView({ phi, eps: EPS });
      v.S = S; v.cx = w / 2; v.gy = h * 0.95; v.x = o.posed ? 0 : J.pelvis.x;
      const P = joints ? PjP : Pj;
      joints ? projectPose(J, v, P, POSE_JOINTS) : projectPose(J, v, P);
      headTurn(v, J.gc, params.look, o.posed ? J.nod : params.headNod, HT);
      rec.reset(dpr);
      drawFigure(rec, P, v, {
        params: o.posed ? { ...params, headTilt: screenTilt(J, phi) } : params, head, hue: head.hue, sat: 1,
        expression: o.posed && !book ? 'site-big' : 'site-smile', faceLook: LESSON_LOOK, twinkle: 0, blink: 0,
        psi: HT.psi, gaze: HT.gaze, faceDrop: HT.faceDrop, hands: J.hands ?? null,
      });
      if (book && P.handR) openBook(rec, P.handR.x, P.handR.y, h / 330);
      const rx = (stand.params.girth + stand.params.hipW) * S * 0.9 * dpr;
      fr = cache.render(key, pen, rec, { scale: line, boil: 0, box: { x: 0, y: 0, w: cv.width, h: cv.height },
        shadow: [v.cx * dpr, v.gy * dpr, rx, Math.max(3, rx * 0.2), 0.5] });
    }
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    drawFrame(ctx, fr, 0, 0);
  }

  const cps = walk.cyclesPerSecond();
  return {
    size(tall, ratio, lineScale) {
      dpr = ratio; line = lineScale; h = tall * 1.45; w = tall * 1.15; S = tall / crown;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      pen = new Pencil({ dpr }); cache.clear(); shown = '';
    },
    /** seconds it takes to walk `dist` px */
    seconds: (dist) => dist / Math.abs(walk.stride * Math.cos(inward) * S) / cps,
    /** t seconds into a walk of `dist` px: draws it and returns the distance still to go (0: arrived) */
    walkTo(t, dist) {
      const cel = Math.floor(t * cps * CELS), k = Math.abs(Math.cos(inward)) * S;
      const left = dist - walk.travel(cel / CELS) * k;
      if (left <= 0) return 0;
      const f = ((cel % CELS) + CELS) % CELS;
      paint('w' + f, walk.worldPose(f / CELS, 0), false, inward, walk.params);
      return left;
    },
    /** t seconds after arriving: the greeting, then the held last drawing */
    stand(t) {
      let i = 0, u = t;
      const play = restPose.play;
      for (; i < play.length - 1; i++) { const d = typeof play[i][1] === 'string' ? parseFloat(play[i][1]) : play[i][1] / 8; if (u < d) break; u -= d; }
      let d = restPose.frames[play[i][0]];
      if (side > 0) d = { ...d, R: d.L, L: d.R, tilt: -d.tilt, side: -d.side, twist: -d.twist };
      if (book) d = { ...d, R: side > 0 ? d.L : d.R };
      paint('p' + play[i][0], poser.pose(d), true, rest, stand.params, { posed: true });
    },
  };
}

/** a little open book, its spine at the hand */
function openBook(c, x, y, k) {
  c.save(); c.translate(x, y - 4 * k); c.scale(k, k);
  poly(c, 'book', PAL.red, [[-40, -30], [0, -20], [40, -30], [40, 20], [0, 30], [-40, 20]]);
  poly(c, 'page', PAL.white, [[-35, -35], [0, -24], [0, 22], [-35, 12]]);
  poly(c, 'page2', PAL.white, [[35, -35], [0, -24], [0, 22], [35, 12]]);
  for (const dy of [-20, -10, 0]) { inkLine(c, [[-28, dy - 4], [-7, dy + 3]], 1.5, 0.6); inkLine(c, [[7, dy + 3], [28, dy - 4]], 1.5, 0.6); }
  c.restore();
}
