// Ice creams as small pictures (thought bubbles, buttons, the mini-game), in the
// stage's own pencil and watercolour: the same drawTreat() the actors hold, painted
// to a bitmap and handed out as an <img>.
//
// Synchronous, since callers (scene-art.ts treatIcon, coneIcon) build HTML strings:
// a picture takes a few ms, and there are only a few dozen different ones, so each is
// painted once and kept as a data URL.
//
// Keep TypeScript syntax erasable (no enums/namespaces), like scene-art.ts.

import { Recorder, Pencil, PENCIL_DEFAULTS } from '../../vendor/characters/lib/pencil.js';
import { LOOKS } from '../../vendor/characters/lib/species.js';
import { setTreatPainter } from '../scene-art';
import { drawTreat } from './sets';
import { treatText, type Treat } from './treat';

const URLS = new Map<string, string>();
const MAX = 80;
let density = 1;
let pen: any = null;
const rec = new Recorder();

/** `<img>` HTML for a treat, `size` CSS px wide and 1.25 times as tall */
function treatPicture(t: Treat, size = 64): string {
  const px = 2 * Math.ceil(Math.min(2, window.devicePixelRatio || 1) * size / 2), key = `${treatText(t)}|${px}`;
  let url = URLS.get(key);
  if (!url) {
    // twice the size it is shown at, so the pencil line is fine and the wash has room
    const R = px / size < 2 ? 2 : 1, w = px * R, h = Math.round(px * 1.25) * R, m = Math.max(3, w * 0.05);
    if (!pen || pen.dpr !== density) pen = new Pencil({ dpr: density, opts: { ...PENCIL_DEFAULTS, ...LOOKS.watercolour.pencil, grade: 5, pres: 1, weight: 1.25 } });
    rec.reset(1); drawTreat(rec, 0, 0, 1, t);
    const b = rec.bounds(0), s = Math.min((w - 2 * m) / b.w, (h - 2 * m) / b.h, w / 74);   // (one scoop doesn't grow to fill the box: cones stay about one size)
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    rec.reset(1); rec.translate(w / 2, h / 2); rec.scale(s, s); rec.translate(-cx, -cy); drawTreat(rec, 0, 0, 1, t);
    const f = pen.renderDrawing(rec, { scale: 3.2 * (w / 128), box: { x: 0, y: 0, w, h } });
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d')!, put = () => g.drawImage(f.canvas as unknown as HTMLCanvasElement, 0, 0, w, h, 0, 0, w, h);
    put();
    // white here is the colour of the paper, which looks cream on a button: lift it to a true white, inside the drawing only
    g.globalCompositeOperation = 'color-dodge'; g.fillStyle = '#0D0F19'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in'; put();
    url = cv.toDataURL('image/png');
    if (URLS.size >= MAX) URLS.delete(URLS.keys().next().value!);
    URLS.set(key, url);
  }
  return `<img class="pl-treat" src="${url}" width="${size}" height="${Math.round(size * 1.25)}" alt="" draggable="false">`;
}

/** The stage says which pixel density it draws at, so the icons share its baked paper instead of baking another. */
export function treatDensity(dpr: number) { density = dpr; }
setTreatPainter(treatPicture);
