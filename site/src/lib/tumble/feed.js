// The word feed: an endless scroll of panes, a picture and its definition in each.
// The same panes and rules as the wander page (src/pages/explore/index.astro), as a
// module so another page can place it. If this front page is adopted, that page should
// use this module too, instead of its own copy.

import { ART } from '../../word-art/index.js';
import { mountArt, useRegistry } from '../../word-art/runtime.js';

const el = (tag, cls, text) => { const n = document.createElement(tag); n.className = cls; if (text != null) n.textContent = text; return n; };

/** root: a .xp section with .xp-feed and .xp-sentinel; labels: domain → display name; permalinks: keep #word in the address */
export function mountFeed(root, { words, labels, base }) {
  useRegistry(ART);
  const feed = root.querySelector('.xp-feed'), sentinel = root.querySelector('.xp-sentinel');
  const byHead = new Map(words.map((w) => [w.head, w])), withImg = words.filter((w) => w.art || w.img);
  const recent = [], queue = [];
  let flip = false;

  function nextRandom() {
    const pool = withImg.length && Math.random() < 0.65 ? withImg : words;      // lean toward pictures
    for (let i = 0; i < 24; i++) { const w = pool[Math.floor(Math.random() * pool.length)]; if (!recent.includes(w.head)) return w; }
    return pool[0];
  }
  /** after a word someone asked for, a few of its domain-mates, pictures first */
  function seed(w) {
    queue.length = 0;
    const mates = words.filter((x) => x.head !== w.head && !recent.includes(x.head) && x.domains.some((d) => w.domains.includes(d)))
      .map((x) => [Math.random() + (x.art || x.img ? 1 : 0), x]).sort((a, b) => b[0] - a[0]);
    queue.push(...mates.slice(0, 4).map((m) => m[1]));
  }

  function artFigure(w) {
    const media = el('figure', 'xp-media xp-art'), stage = el('div', 'xp-art-stage'), hint = el('figcaption', 'xp-art-hint');
    let mounted = null, tabs = null;
    const show = (i) => {
      mounted?.destroy(); stage.replaceChildren();
      mounted = mountArt(stage, w.art[i].id, { paper: false });
      hint.textContent = w.art[i].tap ? 'tap the picture' : '';
      tabs?.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    };
    media.append(stage);
    if (w.art.length > 1) {
      tabs = el('div', 'xp-art-senses');
      w.art.forEach((a, i) => { const b = el('button', 'xp-art-sense', a.en || 'sense ' + (i + 1)); b.type = 'button'; b.addEventListener('click', () => show(i)); tabs.append(b); });
      media.append(tabs);
    }
    media.append(hint);
    requestAnimationFrame(() => show(0));             // once it's in the document and has a size
    return media;
  }
  function photoFigure(w) {
    const media = el('figure', 'xp-media'), img = el('img', 'xp-img');
    img.loading = 'lazy'; img.src = w.img; img.alt = w.def; media.append(img);
    if (w.credit?.creator) {
      const cap = el('figcaption', 'xp-credit'), a = el('a', '', `photo: ${w.credit.creator} (${w.credit.license})`);
      a.href = w.credit.source; a.rel = 'noopener'; a.target = '_blank'; cap.append(a); media.append(cap);
    }
    return media;
  }
  function pane(w) {
    const p = el('article', 'xp-pane'); p.dataset.head = w.head;
    if (w.art || w.img) { if (flip) p.classList.add('xp-flip'); flip = !flip; p.append(w.art ? artFigure(w) : photoFigure(w)); } else p.classList.add('xp-noimg');
    const body = el('div', 'xp-body'), head = el('div', 'xp-head');
    head.append(el('span', 'xp-word', w.head));
    if (w.audio) {
      const b = el('button', 'xp-audio', '▶ hear it'); let player = null;
      b.type = 'button'; b.addEventListener('click', () => { player ??= new Audio(w.audio); player.play(); }); head.append(b);
    } else head.append(el('span', 'xp-audio-pending', 'recording coming'));
    body.append(head);
    if (w.ipa) body.append(el('p', 'xp-ipa', w.ipa));
    body.append(el('p', 'xp-def', w.def));
    const chips = el('div', 'xp-domains');
    for (const d of w.domains) { const a = el('a', 'xp-chip', `more ${labels[d] || d} →`); a.href = `${base}explore/${d}/`; chips.append(a); }
    body.append(chips);
    if (w.ex) {
      const fig = el('figure', 'xp-example'), grid = el('div', 'xp-ex-grid');
      for (const s of w.ex.segments) { const c = el('div', 'xp-ex-chunk'); c.append(el('span', 'xp-ex-cl', s.cl), el('span', 'xp-ex-etym', s.etym)); grid.append(c); }
      fig.append(grid, el('div', 'xp-ex-translation', `“${w.ex.translation}”`)); body.append(fig);
    }
    const links = el('p', 'xp-links'), dict = el('a', 'xp-dictlink', 'this word in the dictionary →');
    dict.href = `${base}dictionary/dictionary/#${w.slug}`; links.append(dict); body.append(links);
    p.append(body);
    return p;
  }

  const hashIO = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) history.replaceState(null, '', '#' + encodeURIComponent(e.target.dataset.head)); }, { threshold: 0.55 });
  let running = false;
  function append(w) {
    recent.push(w.head); if (recent.length > Math.min(12, words.length - 1)) recent.shift();
    const p = pane(w); feed.append(p); if (running) hashIO.observe(p);
    return p;
  }
  const next = () => append(queue.shift() || nextRandom());
  addEventListener('hashchange', () => {
    const w = byHead.get(decodeURIComponent(location.hash.slice(1)));
    if (!w || !running) return;
    let p = feed.querySelector(`[data-head="${CSS.escape(w.head)}"]`);
    if (!p) { seed(w); p = append(w); }
    p.scrollIntoView({ behavior: 'smooth' });
  });

  /* One turn of the wheel is one panel. The panels are CSS snap points (tumble.css), which settles
     touch, keys and the scrollbar; but a browser takes a single wheel notch for too short a scroll
     and slides back, so the wheel gets its own step: quick, and stopping dead. */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, page = document.documentElement;
  let stepping = false, wheelAt = 0, pushed = 0, spent = false;
  function step(p, top) {
    const from = scrollY, to = from + p.getBoundingClientRect().top - top, t0 = performance.now();
    stepping = true; page.style.scrollSnapType = 'none';
    (function move(now) {
      const u = calm ? 1 : Math.min(1, Math.max(0, (now - t0) / 260));
      scrollTo({ top: from + (to - from) * (1 - (1 - u) ** 3), behavior: 'instant' });
      if (u < 1) return requestAnimationFrame(move);
      stepping = false; page.style.scrollSnapType = '';
    })(t0);
  }
  function onWheel(e) {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
    const top = root.closest('.tb').getBoundingClientRect().top + scrollY, dir = Math.sign(e.deltaY);
    const panes = [...feed.children], i = panes.findLastIndex((p) => p.getBoundingClientRect().top <= top + 2), r = (panes[i] ?? panes[0]).getBoundingClientRect();
    // a panel taller than the view is read to its edge first
    if (!stepping && (dir > 0 ? r.bottom > innerHeight + 2 : r.top < top - 2)) return;
    e.preventDefault();
    // a trackpad goes on sending after the fingers lift: one swipe, one panel
    const now = performance.now(); if (now - wheelAt > 140) { pushed = 0; spent = false; }
    wheelAt = now; pushed += e.deltaMode ? e.deltaY * 40 : e.deltaY;
    const to = panes[i + dir];
    if (stepping || spent || Math.abs(pushed) < 30 || !to) return;
    spent = true; step(to, top);
  }

  return {
    has: (head) => byHead.has(head),
    /** the first two panes: the word asked for (then its domain-mates), or any with a drawing */
    open(head) {
      const w = byHead.get(head);
      if (w) { seed(w); append(w); } else { const drawn = words.filter((x) => x.art); append(drawn[Math.floor(Math.random() * drawn.length)] || nextRandom()); }
      next();
    },
    /** it's in place: keep panes coming, and keep the address on the pane in view */
    run() {
      if (running) return;
      running = true;
      for (const p of feed.children) hashIO.observe(p);
      addEventListener('wheel', onWheel, { passive: false });
      let near = false;
      new IntersectionObserver((es) => { near = es[es.length - 1].isIntersecting; if (near) fill(); }, { rootMargin: '160% 0px' }).observe(sentinel);
      function fill() { next(); requestAnimationFrame(() => { if (sentinel.getBoundingClientRect().top < innerHeight * 2.4) fill(); }); }
    },
  };
}
