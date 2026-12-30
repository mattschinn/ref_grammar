// The dictionary at the side of a lesson, and the words in a speech bubble that open it.
//
//   const dict = createDictionaryPane({ base, signal, speaker: () => bubbleRect, play });
//   dict.openEntry('benh', { word });
//   bubble.replaceChildren(bubbleContent({ base, text: 'Rímmase benh', word: (form) => …, open: dict.openEntry, play }));
//
// - Data (scripts/entry-cards.mjs): `${base}dictionary/entries/<slug>.json` ({ slug, headword, ipa, pos, gloss, html, audio? })
//   and `…/index.json`, from slugs and forms to slugs (readIndex() says which shapes it reads).
//   A word without an entry, or without a connection, shows its form and gloss from the lesson.
// - It is a pane, not a dialog: nothing is dimmed or trapped and the lesson goes on beside it.
//   Escape closes it, and the focus goes back to where it was. Clicks inside it never reach
//   the lesson, so it can't start or advance one; nor do clicks on a bubble's words.
// - On a wide screen it takes the side with more room beside the speaker, and no more than
//   that room. On a phone it is a sheet at the bottom edge.
// Styles: lesson-parts.css.

import { iconHTML } from '../lesson-icons';

export interface DictEntry { slug: string; headword: string; ipa?: string; pos?: string; gloss?: string; html?: string; audio?: string[] }
/** A word as the lesson has it. lemma: the slug or headword of its entry, when it is inflected or run together with another. */
export interface LessonWord { form: string; gloss?: string; lemma?: string }
export interface PaneOptions {
  base: string;
  /** closes the pane and takes it away */ signal?: AbortSignal;
  /** where the pane goes: outside the lesson, by default the page's body */ host?: HTMLElement;
  /** what the pane must not cover: the speaker and their bubble, on the page */ speaker?: () => DOMRect | null | undefined;
  /** play a recording through the lesson's own player (which knows about mute) */ play?: (url: string) => void;
}

const PUNCT = /^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu;
const tidy = (s: string) => s.normalize('NFC').replace(PUNCT, '');
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const NARROW = '(max-width: 48rem) and (max-aspect-ratio: 11/10)'; // the same in dictionary-pane.css

/**
 * Slugs and forms to slugs. Reads { slugs: …, forms: { form: slug } } as well as a flat
 * { form: slug }; a list of slugs, or of { slug, headword, forms }, does too.
 */
export function readIndex(data: any): (ref: string) => string | null {
  const map = new Map<string, string>();
  const add = (k: unknown, v: unknown) => {
    const slug = typeof v === 'string' ? v : Array.isArray(v) ? v[0] : (v as any)?.slug;
    if (typeof k === 'string' && typeof slug === 'string') for (const f of [k, k.toLowerCase()]) if (!map.has(f.normalize('NFC'))) map.set(f.normalize('NFC'), slug);
  };
  const take = (d: any) => {
    if (Array.isArray(d)) for (const e of d) { if (typeof e === 'string') add(e, e); else if (e?.slug) for (const k of [e.slug, e.headword, ...(e.forms ?? [])]) add(k, e.slug); }
    else if (d) for (const [k, v] of Object.entries<any>(d)) { add(k, typeof v === 'string' || Array.isArray(v) ? v : v?.slug ?? k); }
  };
  const nested = data && !Array.isArray(data) && ['slugs', 'forms', 'entries'].some((k) => data[k] && typeof data[k] === 'object');
  if (nested) {
    const s = data.slugs; // { slug: headword } or [slug]
    if (Array.isArray(s)) take(s); else for (const [slug, head] of Object.entries(s ?? {})) { add(slug, slug); if (typeof head === 'string') add(head, slug); }
    take(data.entries); take(data.forms);
  } else take(data);
  return (ref) => { const t = tidy(ref); return map.get(ref.normalize('NFC')) ?? map.get(t) ?? map.get(t.toLowerCase()) ?? null; };
}

export function createDictionaryPane(o: PaneOptions) {
  const base = o.base.endsWith('/') ? o.base : o.base + '/', root = `${base}dictionary/entries/`;
  const el = document.createElement('aside');
  el.className = 'lp-pane';
  el.setAttribute('role', 'region');
  el.setAttribute('aria-label', 'Dictionary');
  el.hidden = true;
  el.tabIndex = -1;
  el.innerHTML = `<header class="lp-head"><button type="button" class="lp-fold" aria-expanded="true" aria-label="Fold the dictionary away">${iconHTML('book', base)}<span class="lp-title" lang="art"></span></button><button type="button" class="lp-close" aria-label="Close the dictionary"></button></header><div class="lp-body" tabindex="0" role="group" aria-label="Entry"></div>`;
  const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const fold = $('.lp-fold'), title = $('.lp-title'), body = $('.lp-body');
  const own = new AbortController(), { signal } = own;

  let index: Promise<(ref: string) => string | null> | null = null, showing = 0, slugShown: string | null = null, back: HTMLElement | null = null, closing = 0;
  const player = { el: null as HTMLAudioElement | null };
  const play = (url: string) => { if (o.play) return o.play(url); (player.el ??= new Audio()).src = url; player.el!.play().catch(() => {}); };
  const entries = new Map<string, Promise<DictEntry>>();
  /** Fetched once; a failure is forgotten, so the next click tries again. */
  const get = async (url: string) => { const r = await fetch(url, { signal }); if (!r.ok) throw new Error(`${r.status} ${url}`); return r.json(); };
  const theIndex = () => (index ??= get(`${root}index.json`).then(readIndex).catch((e) => { index = null; throw e; }));
  const theEntry = (slug: string) => {
    let e = entries.get(slug);
    if (!e) { e = get(`${root}${encodeURIComponent(slug)}.json`) as Promise<DictEntry>; entries.set(slug, e); e.catch(() => entries.delete(slug)); }
    return e;
  };

  function write(e: Partial<DictEntry> | null, w: LessonWord) {
    const head = e?.headword ?? w.form;
    title.textContent = head;
    // the lesson's own form comes first when the entry goes by another
    const here = tidy(w.form).toLowerCase() !== tidy(head).toLowerCase() || !e?.headword;
    body.innerHTML =
      (here ? `<p class="lp-here"><span class="lp-cl">${esc(w.form)}</span>${w.gloss ? ` <span>${esc(w.gloss)}</span>` : ''}</p>` : '') +
      (e?.headword ? `<p class="lp-word-line"><span class="lp-cl lp-headword">${esc(e.headword)}</span>${(e.audio ?? []).map((u) => `<button type="button" class="lp-say" data-url="${esc(u)}" aria-label="Hear it">${iconHTML('sound-on', base)}</button>`).join('')}</p>` +
        `<p class="lp-meta">${[e.ipa && `<span class="lp-ipa">${esc(e.ipa)}</span>`, e.pos && `<span>${esc(e.pos)}</span>`].filter(Boolean).join(' · ')}</p>` +
        (e.gloss ? `<p class="lp-gloss">${esc(e.gloss)}</p>` : '') + `<div class="lp-entry">${e.html ?? ''}</div>` : '');
    body.scrollTop = 0;
  }
  /** On a wide screen: the side with more room beside the speaker, and as wide as fits there. */
  function settle() {
    if (matchMedia(NARROW).matches) { el.dataset.side = 'bottom'; el.style.removeProperty('--lp-w'); return; }
    const r = o.speaker?.(), left = r && r.width ? r.left : innerWidth, right = r && r.width ? innerWidth - r.right : innerWidth;
    el.dataset.side = right >= left ? 'right' : 'left';
    el.style.setProperty('--lp-w', `${Math.max(200, Math.min(368, Math.max(left, right) - 14))}px`);
  }
  const folded = (on: boolean) => {
    el.classList.toggle('is-folded', on);
    body.inert = on;
    fold.setAttribute('aria-expanded', String(!on));
    fold.setAttribute('aria-label', on ? `Unfold the dictionary: ${title.textContent}` : 'Fold the dictionary away');
  };

  /** ref: a slug or a form. word: how the lesson writes and glosses it, and the entry it belongs to. */
  async function openEntry(ref: string, opt: { word?: LessonWord; lemma?: string; from?: HTMLElement | null } = {}): Promise<boolean> {
    if (signal.aborted) return false;
    const turn = ++showing, w: LessonWord = opt.word ?? { form: ref }, lemma = opt.lemma ?? w.lemma;
    const was = opt.from ?? (document.activeElement as HTMLElement | null);
    if (was && !el.contains(was)) back = was;
    clearTimeout(closing);
    slugShown = null;
    write(null, w); // at once, whatever the network does
    if (el.hidden || el.classList.contains('is-away')) { el.hidden = false; settle(); el.classList.add('is-away'); void el.offsetWidth; el.classList.remove('is-away'); }
    folded(false);
    el.focus({ preventScroll: true });
    try {
      const look = await theIndex(), slug = (lemma && look(lemma)) || look(ref) || look(w.form);
      if (!slug) return false;
      const e = await theEntry(slug);
      if (turn === showing && !signal.aborted) { slugShown = slug; write(e, w); }
      return true;
    } catch (e) {
      if (!signal.aborted) console.warn('[dictionary pane]', e);
      return false;
    }
  }
  function close() {
    if (el.hidden || el.classList.contains('is-away')) return;
    showing++;
    // back to where they were, unless they have gone on to something else
    const at = document.activeElement;
    if ((!at || at === document.body || el.contains(at)) && back?.isConnected) back.focus({ preventScroll: true });
    back = null;
    el.classList.add('is-away');
    closing = window.setTimeout(() => (el.hidden = true), 260);
  }

  fold.addEventListener('click', () => folded(!el.classList.contains('is-folded')), { signal });
  $('.lp-close').addEventListener('click', close, { signal });
  body.addEventListener('click', (e) => {
    const t = e.target as Element, say = t.closest<HTMLElement>('.lp-say');
    if (say) return play(say.dataset.url!);
    const a = t.closest('a');
    if (!a || e.ctrlKey || e.metaKey) return;
    // a link never leaves the lesson: another entry opens here, anything else in a new tab
    e.preventDefault();
    const url = new URL(a.href, location.href), hash = decodeURIComponent(url.hash.slice(1));
    const away = () => void window.open(url.href, '_blank', 'noopener');
    if (a.closest('.cl-entry-more') || (hash && hash === slugShown)) return away(); // the same entry on its own page
    const refs = [a.dataset.slug, hash, hash.replace(/^(dict|entry)-/, ''), a.classList.contains('cl-dict') ? a.textContent : null].filter((x): x is string => !!x);
    theIndex().then((look) => refs.map(look).find(Boolean) ?? null, () => null).then((slug) => { if (slug) void openEntry(slug, { word: { form: a.textContent!.trim() || slug } }); else away(); });
  }, { signal });
  // the lesson never hears of what happens in here (Escape aside, and typing, which is the typewriter's)
  for (const type of ['click', 'pointerdown', 'pointerup', 'mousedown']) el.addEventListener(type, (e) => e.stopPropagation(), { signal });
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); }, { signal });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented && !el.hidden && !el.classList.contains('is-away')) { e.preventDefault(); close(); } }, { signal });
  addEventListener('resize', () => { if (!el.hidden) settle(); }, { signal });

  function destroy() { own.abort(); clearTimeout(closing); player.el?.pause(); el.remove(); }
  if (o.signal?.aborted) own.abort();
  else { (o.host ?? document.body).append(el); o.signal?.addEventListener('abort', destroy, { once: true, signal }); }
  return { el, openEntry, close, destroy, get isOpen() { return !el.hidden && !el.classList.contains('is-away'); } };
}

export interface BubbleOptions {
  base: string;
  /** the line as written: "Rímmase bąuiia, ei esquup" */ text: string;
  /** a word's gloss and entry, by its form without punctuation */ word?: (form: string) => Omit<LessonWord, 'form'> | undefined;
  open: (ref: string, opt: { word: LessonWord; from: HTMLElement }) => unknown;
  /** play the line; left out when it isn't recorded, and the speaker icon with it */ play?: (() => void) | null;
  /** what comes before the words: the frame's face */ lead?: string;
}
/** What goes in a speech bubble: the frame's face, the words, each a button to its entry, and a small speaker. */
export function bubbleContent(o: BubbleOptions): DocumentFragment {
  const f = document.createDocumentFragment();
  if (o.lead) f.append(document.createRange().createContextualFragment(o.lead));
  const line = document.createElement('span');
  line.className = 'pl-cl lp-line';
  o.text.trim().split(/\s+/).forEach((raw, i) => {
    if (i) line.append(' ');
    const form = tidy(raw);
    if (!form) return line.append(raw);
    const at = raw.normalize('NFC').indexOf(form), w: LessonWord = { form, ...o.word?.(form) };
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lp-word';
    b.textContent = form;
    b.setAttribute('aria-label', `${form}${w.gloss ? `, ${w.gloss}` : ''}: dictionary`);
    b.addEventListener('click', (e) => { e.stopPropagation(); o.open(form, { word: w, from: b }); });
    const whole = document.createElement('span'); // the word keeps its comma when the line breaks
    whole.style.whiteSpace = 'nowrap';
    whole.append(raw.normalize('NFC').slice(0, at), b, raw.normalize('NFC').slice(at + form.length));
    line.append(whole);
  });
  f.append(line);
  if (o.play) {
    const p = document.createElement('button');
    p.type = 'button';
    p.className = 'lp-play';
    p.innerHTML = iconHTML('sound-on', o.base);
    p.setAttribute('aria-label', 'Hear it');
    p.addEventListener('click', (e) => { e.stopPropagation(); if (e.detail > 0) p.blur(); o.play!(); });
    f.append(p);
  }
  return f;
}
