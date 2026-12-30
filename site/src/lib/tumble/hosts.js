// The two hosts, walking on beside the feed. Wide screens: they stay, one each side, halfway
// down their columns.
// Narrow: they stand on a band along the bottom while the first pane is up, and duck out of the
// way once the reader scrolls (CSS, .is-reading).

import { HOSTS } from './plan.js';
import { makeWalker } from './walker.js';

export const WIDE = 1100;

export function mountHosts(root) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hosts = HOSTS.map((h, i) => {
    const el = root.querySelector(`[data-host="${h.id}"]`), cv = el.querySelector('canvas');
    return { h, el, cv, say: el.querySelector('.tb-say'), walker: makeWalker(cv, h), delay: 0.3 + i * 0.35, dist: 0, here: 0 };
  });
  const page = root.closest('.tb'), panel = page.querySelector('.tb-side');
  let start = 0, raf = 0;
  function layout() {
    const W = root.clientWidth, H = root.clientHeight, wide = W >= WIDE;
    root.classList.toggle('is-wide', wide);
    const dpr = Math.min(1.5, devicePixelRatio || 1), line = Math.min(3, Math.max(1.7, W / 1440 * 2.8));
    for (const k of hosts) {
      const tall = wide ? Math.min(H * k.h.tall, W * k.h.tall * 0.45) : Math.min(H * 0.17, W * 0.34) * (k.h.book ? 0.9 : 1);
      const cx = wide ? panel.offsetWidth / 2 : W * 0.25;
      k.walker.size(tall, dpr, line);
      k.el.style.left = (k.h.side < 0 ? cx : W - cx) + 'px';
      k.dist = cx + tall * 0.6; k.say.style.bottom = tall * k.h.top + 'px';
      // on a wide screen the animal and its bubble, together, sit in the middle of the column's height
      k.el.hidden = false; k.el.style.bottom = wide ? Math.max(12, (H - tall * k.h.top - k.say.offsetHeight) / 2) + 'px' : '';
      if (k.here) k.walker.stand(99);
    }
  }
  function tick(ms) {
    raf = 0;
    const now = ms / 1000; start ||= now;
    let busy = false;
    for (const k of hosts) {
      const t = now - start - k.delay;
      if (t < 0) { busy = true; continue; }
      const left = k.here || reduced ? 0 : k.walker.walkTo(t, k.dist);
      k.cv.style.translate = `calc(-50% + ${(k.h.side * left).toFixed(1)}px) -95%`;
      if (left > 0) { busy = true; continue; }
      if (!k.here) { k.here = now; k.el.classList.add('is-here'); }
      k.walker.stand(reduced ? 99 : now - k.here);
      if (now - k.here < 5 && !reduced) busy = true;   // the greeting plays, then they hold still
    }
    if (busy) raf = requestAnimationFrame(tick);
  }
  return {
    enter() {
      root.hidden = false; layout(); raf ||= requestAnimationFrame(tick);
      let seen = root.clientWidth, timer = 0;
      new ResizeObserver(() => { if (root.clientWidth === seen) return; seen = root.clientWidth; clearTimeout(timer); timer = setTimeout(layout, 180); }).observe(root);
      const read = () => page.classList.toggle('is-reading', scrollY > innerHeight * 0.12);
      addEventListener('scroll', read, { passive: true }); read();
    },
  };
}
