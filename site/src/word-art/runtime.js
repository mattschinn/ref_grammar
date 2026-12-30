/* word-art/runtime.js — puts a word drawing on the page (browser only).

   mountArt(host, id, o) fills `host` with a square canvas: paper, then the
   drawing in graphite and watercolour. The drawing breathes: its idle loop
   (def.idle) plays as held drawings at low fps, with the line boil cycling
   three states. A click, tap, Enter or Space plays def.tap once, then the idle
   loop resumes. Thumbnails (o.still) hold frame 0 until hovered or focused.

   Cost control (lab docs/performance-notes.md): every frame is rendered once
   per (drawing, animation, frame, boil, size) and cached; off-screen and
   hidden-tab instances stop ticking; density is capped; reduced motion holds
   frame 0 with no boil (a tap still plays, since the reader asked for it). */

import { Recorder, Pencil, FrameCache, PAPER, paperFor } from "../vendor/characters/lib/pencil.js";
import { BOX } from "./kit.js";

/* the drawings to look ids up in: pages pass index.js ART, the bench its own */
let ART = {};
export function useRegistry(art) { ART = art; }

const BOIL_RATE = 3;            // line-boil states per second
const BOIL_STATES = 3;
const reduced = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const rec = new Recorder();
const cache = new FrameCache(60);           // ~1.4 MB a frame at pane size: keep the budget modest
const pens = new Map();          // one Pencil per box size (its buffers fit the box)
const papers = new Map();        // paper backgrounds per device size

export function density(quality = 1.25) { return Math.min(quality, globalThis.devicePixelRatio || 1); }

function penFor(px, dpr) {
  const k = px + "@" + dpr; let p = pens.get(k);
  if (!p) { p = new Pencil({ dpr }); pens.set(k, p); }
  return p;
}
function paperBg(px, dpr) {
  const k = px + "@" + dpr; let c = papers.get(k);
  if (c) return c;
  c = document.createElement("canvas"); c.width = c.height = px;
  const g = c.getContext("2d"); g.fillStyle = PAPER; g.fillRect(0, 0, px, px);
  g.globalAlpha = 0.22; g.globalCompositeOperation = "multiply";
  g.fillStyle = g.createPattern(paperFor(dpr).tile, "repeat"); g.fillRect(0, 0, px, px);
  papers.set(k, c); return c;
}

/** The animation spec of a drawing: { frames, fps, hold } with defaults. */
export function animOf(def, anim) {
  const a = anim === "tap" ? def.tap : def.idle;
  return { frames: Math.max(1, a?.frames | 0 || 1), fps: a?.fps || 6, hold: a?.hold || null };
}

/** Render (or fetch) one frame of a drawing at `css` CSS px square. Returns a FrameCache entry. */
export function renderFrame(id, anim, f, boil, css, dpr) {
  const def = ART[id]; if (!def) throw new Error(`word-art: no drawing "${id}"`);
  const px = Math.round(css * dpr), key = `${id}|${anim}|${f}|${boil}|${px}|${dpr}`;
  const hit = cache.get(key); if (hit) return hit;
  const k = px / BOX, n = animOf(def, anim).frames;
  rec.reset(k);
  def.draw(rec, { f, n, t: f / n, anim });
  rec.part = "body"; rec.tag = null; rec.globalAlpha = 1;
  const o = { box: { x: 0, y: 0, w: px, h: px }, scale: 2.4 * clamp(css / 400, 0.55, 1.5), boil, flick: 0 };
  if (def.shadow) { const s = def.shadow; o.shadow = [s[0] * k, s[1] * k, s[2] * k, s[3] * k, s[4] ?? 0.5]; }
  return cache.render(key, penFor(px, dpr), rec, o);
}

/** Paint one frame, on paper, into a 2D context at (x, y) device px. */
export function paintFrame(ctx, id, anim, f, boil, css, dpr, x = 0, y = 0, paper = true) {
  const px = Math.round(css * dpr);
  if (paper) ctx.drawImage(paperBg(px, dpr), x, y);
  const fr = renderFrame(id, anim, f, boil, css, dpr);
  ctx.drawImage(fr.canvas, 0, 0, fr.w, fr.h, x + fr.x, y + fr.y, fr.w, fr.h);
}

/* ------------------------------------------------------------- the ticker */
const live = new Set();
let raf = 0;
function tick(now) {
  raf = 0;
  if (document.hidden) return;
  const sec = now / 1000;
  for (const m of live) m.step(sec);
  if (live.size) raf = requestAnimationFrame(tick);
}
function wake() { if (!raf && live.size) raf = requestAnimationFrame(tick); }
if (typeof document !== "undefined") document.addEventListener("visibilitychange", wake);

const io = typeof IntersectionObserver !== "undefined"
  ? new IntersectionObserver((es) => { for (const e of es) e.target.__wordArt?.visible(e.isIntersecting); }, { rootMargin: "120px" })
  : null;

/**
 * Mount a drawing in `host` (an empty element; it gets a square canvas).
 * o: { still (hold frame 0 until hover/focus: grid thumbnails), interactive
 *      (default true: click/tap/Enter plays def.tap), quality (density cap),
 *      paper (default true; false leaves the ground clear, for a page that has its own) }
 * Returns { destroy() }.
 */
export function mountArt(host, id, o = {}) {
  const def = ART[id]; if (!def) return null;
  const dpr = density(o.quality ?? 1.25);
  const cv = document.createElement("canvas");
  cv.className = "wa-canvas";
  cv.setAttribute("role", "img");
  cv.setAttribute("aria-label", def.alt || def.en || id);
  host.appendChild(cv);
  const ctx = cv.getContext("2d");
  const interactive = (o.interactive ?? true) && !!def.tap;
  if (interactive) {
    host.classList.add("wa-tappable");
    host.tabIndex = 0; host.setAttribute("role", "button");
    host.setAttribute("aria-label", `${def.alt || def.en}: play`);
  }

  let css = 0, hovered = false, anim = "idle", start = 0, shown = "", t0 = -1;
  const idle = animOf(def, "idle"), tap = animOf(def, "tap");
  const size = () => {
    const w = Math.max(48, Math.round(host.clientWidth || 300));
    if (w !== css) { css = w; cv.width = cv.height = Math.round(w * dpr); cv.style.width = cv.style.height = w + "px"; shown = ""; }
  };
  const draw = (a, f, b) => {
    const k = a + f + "|" + b + "|" + css; if (k === shown) return; shown = k;
    try { if (o.paper === false) ctx.clearRect(0, 0, cv.width, cv.height); paintFrame(ctx, id, a, f, b, css, dpr, 0, 0, o.paper !== false); } catch (err) { console.error(`word-art ${id}:`, err); live.delete(m); }
  };
  const frameAt = (spec, elapsed, once) => {
    const n = spec.frames;
    if (spec.hold) {                                   // per-frame hold times (seconds), e.g. [0.4, 0.15, 0.15, 0.8]
      const total = spec.hold.reduce((s, h) => s + h, 0); let u = once ? elapsed : elapsed % total;
      for (let i = 0; i < n; i++) { u -= spec.hold[i] ?? 1 / spec.fps; if (u < 0) return i; }
      return once ? -1 : n - 1;
    }
    const i = Math.floor(elapsed * spec.fps);
    return once ? (i < n ? i : -1) : i % n;
  };
  const m = {
    step(sec) {
      if (t0 < 0) t0 = sec;
      size();
      const moving = !reduced && (!o.still || hovered);
      if (anim === "tap") {
        const f = frameAt(tap, sec - start, true);
        if (f >= 0) return draw("tap", f, moving ? Math.floor(sec * BOIL_RATE) % BOIL_STATES : 0);
        anim = "idle"; t0 = sec;
      }
      if (!moving) return draw("idle", 0, 0);
      draw("idle", idle.frames > 1 ? frameAt(idle, sec - t0, false) : 0, Math.floor(sec * BOIL_RATE) % BOIL_STATES);
    },
    visible(v) { if (v) { live.add(m); wake(); } else live.delete(m); },
  };
  host.__wordArt = m;
  const play = () => { anim = "tap"; start = performance.now() / 1000; live.add(m); wake(); };
  const onKey = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(); } };
  const onEnter = () => { hovered = true; wake(); }, onLeave = () => { hovered = false; wake(); };
  if (interactive) { host.addEventListener("click", play); host.addEventListener("keydown", onKey); }
  if (o.still) { host.addEventListener("pointerenter", onEnter); host.addEventListener("pointerleave", onLeave); host.addEventListener("focusin", onEnter); host.addEventListener("focusout", onLeave); }
  size();
  if (io) io.observe(host); else m.visible(true);
  return {
    play,
    destroy() { live.delete(m); io?.unobserve(host); cv.remove(); delete host.__wordArt; },
  };
}

