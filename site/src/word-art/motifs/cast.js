/* word-art/motifs/cast.js — bodies for the cast's animal heads (kit.head):
   a chubby bust, tube arms and mitten hands. Shared by every theme that draws
   people; owned by the foundation. */

import { HEADS, colours } from "../../vendor/characters/lib/head.js";
import { PAL, TAU, shape, tube, head, ellipse } from "../kit.js";

/** The skin colour of a cast member (for hands that match the head). */
export function skinOf(who) { return colours(HEADS[who]).skin; }

/** A mitten hand at (x, y) pointing along angle a (radians; 0 = right). o: { r, colour, part, open } */
export function mitt(c, x, y, a = 0, o = {}) {
  const r = o.r ?? 19, col = o.colour ?? PAL.skin, part = o.part ?? "hand";
  c.save(); c.translate(x, y); c.rotate(a);
  shape(c, part, col, () => {
    if (o.open) { c.ellipse(r * 0.3, 0, r * 1.15, r * 0.9, 0, 0, TAU); }
    else c.ellipse(r * 0.2, 0, r, r * 0.88, 0, 0, TAU);
  });
  shape(c, part + "-thumb", col, () => c.ellipse(r * 0.15, -r * 0.85, r * 0.42, r * 0.3, -0.5, 0, TAU));
  c.restore();
}

/** An arm from the shoulder (sx, sy) through points to the hand: a sleeve tube and a mitt.
    pts: [[x, y], …] after the shoulder; the last point is the wrist. o: { sleeve, width, hand (colour), part, open } */
export function arm(c, sx, sy, pts, o = {}) {
  const part = o.part ?? "arm", all = [[sx, sy], ...pts], n = all.length;
  tube(c, part, o.sleeve ?? PAL.denim, all, o.width ?? 24);
  const [ax, ay] = all[n - 2], [bx, by] = all[n - 1];
  mitt(c, bx, by, Math.atan2(by - ay, bx - ax), { colour: o.hand ?? PAL.skin, part: part + "-hand", r: o.r, open: o.open });
}

/** A cast member from the chest up, head centred at (x, y).
    o: { hR (head radius, default 62), expression, shirt, psi, tilt, gazeX, blink, hue, sat, body (false: head only) }
    Returns geometry for arms: { shoulderL, shoulderR, chestY, hR }. Draw arms after (in front) or before (behind) as needed. */
export function bust(c, x, y, who = "Bun", o = {}) {
  const hR = o.hR ?? 62, shirt = o.shirt ?? PAL.denim;
  const top = y + hR * 0.72, w = hR * 1.5, bottom = Math.min(392, y + hR * 2.6);
  if (o.body !== false) shape(c, "torso", shirt, () => {
    c.moveTo(x - w * 0.55, top); c.bezierCurveTo(x - w * 1.05, top + hR * 0.1, x - w * 1.12, bottom - hR * 0.5, x - w * 1.12, bottom);
    c.lineTo(x + w * 1.12, bottom); c.bezierCurveTo(x + w * 1.12, bottom - hR * 0.5, x + w * 1.05, top + hR * 0.1, x + w * 0.55, top); c.closePath();
  });
  head(c, x, y, who, { hR, expression: o.expression ?? "neutral", psi: o.psi, tilt: o.tilt, gazeX: o.gazeX, blink: o.blink, hue: o.hue, sat: o.sat });
  return { shoulderL: [x - w * 0.95, top + hR * 0.45], shoulderR: [x + w * 0.95, top + hR * 0.45], chestY: top + hR * 0.6, hR, skin: skinOf(who) };
}
