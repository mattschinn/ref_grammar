/* lib/talker.js — one standing character that can speak: a held drawing per mouth, made once and reused.

     const A = talker("rabbits-bun", { size: 260 });
     A.warm(track);                                     // draw what a clip needs, so playing never waits
     A.show(ctx, { mouth: mouthAt(track, t), nod: 1 }); // per tick; cheap

   Needs a browser (lib/pencil.js makes canvases). */
import { makeView, projectPose, newProjection, headTurn, drawFigure } from "./figure.js";
import { Recorder, Pencil, FrameCache, drawFrame, PENCIL_DEFAULTS } from "./pencil.js";
import { POSES, POSE_JOINTS, makePoser, screenTilt } from "./pose.js";
import { LOOKS, makeIndividual } from "./species.js";
import { SPECIES } from "./species-all.js";

/** Mabel, Bun, Pip and Biscuit, as the lessons cast them */
export const LESSON_CAST = ["cats-mabel", "rabbits-bun", "bears-pip", "dogs-biscuit"];
const D2R = Math.PI / 180;
/** head tilts, in degrees: 0 plain, 1 a small nod to one side on a stressed beat */
const NODS = [0, 3.2];

/* o: { size (css px wide), dpr, cam (90 = facing us), look, expression, crop (true: head and shoulders) } */
export function talker(id, { size = 240, dpr = 1, cam = 64, look = "watercolour", expression = "content", crop = false } = {}) {
  const sp = SPECIES[id]; if (!sp) throw new Error("no character called " + id);
  const A = makeIndividual(sp), poser = makePoser(A.params), J = poser.pose(Object.values(POSES.stand.variants)[0].frames[0]);
  const opts = { ...PENCIL_DEFAULTS, ...LOOKS[look].pencil }, pen = new Pencil({ dpr, opts }), rec = new Recorder(), cache = new FrameCache(80), view = makeView(), Pj = newProjection(POSE_JOINTS), HT = {};
  const height = Math.round(size * (crop ? 0.95 : 1.25)), S = (size / 190) * A.scale * (crop ? 1.75 : 1);
  function frame(mouth, nod, blink) {
    const key = `${mouth}|${nod}|${blink}`; let f = cache.get(key); if (f) return f;
    Object.assign(view, { phi: cam * D2R, eps: 8 * D2R, S, x: J.pelvis.x, cx: size / 2, gy: 0 });
    projectPose(J, view, Pj, POSE_JOINTS);
    view.gy = crop ? height * 0.6 - Pj.head.y : size * 1.17;
    projectPose(J, view, Pj, POSE_JOINTS); headTurn(view, J.gc, A.params.look, J.nod ?? 0, HT);
    rec.reset(dpr);
    drawFigure(rec, Pj, view, { params: { ...A.params, headTilt: screenTilt(J, view.phi) + NODS[nod] }, head: A.head, hue: A.head.hue, expression, psi: HT.psi, gaze: HT.gaze, faceDrop: HT.faceDrop, hands: J.hands, mouth, blink: blink ? 0.08 : 0 });
    const r = (A.params.girth + A.params.hipW) * S * 0.9;
    return cache.render(key, pen, rec, { scale: S, shadow: crop ? undefined : [size / 2 * dpr, view.gy * dpr, r * dpr, (r * 0.25 + 2) * dpr, 0.55] });
  }
  const canvas = () => { const c = document.createElement("canvas"); c.width = size * dpr; c.height = height * dpr; c.style.width = size + "px"; c.style.height = height + "px"; return c; };
  const show = (ctx, { mouth = null, nod = 0, blink = 0 } = {}) => { ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); drawFrame(ctx, frame(mouth, nod, blink)); };
  return { id, name: sp.name, size, height, canvas, show,
    still: (mouth) => { const c = canvas(); show(c.getContext("2d"), { mouth }); return c; },
    warm: (track) => { frame(null, 0, 0); frame(null, 0, 1); for (const m of new Set(track.ticks)) for (const n of [0, 1]) frame(m, n, 0); } };
}
