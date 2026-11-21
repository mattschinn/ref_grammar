// Client runtime for picture lessons: a step machine over one stage (an SVG
// scene from scene-art.ts plus an HTML overlay for bubbles). Drag-and-drop
// uses pointer events (mouse + touch); tapping a tile or pressing Enter on it
// does the same. Typing is lenient about diacritics: the right base letters
// pass, and the bubble then shows the proper spelling.

import { renderScene, coneIcon, W, H, type ActorState, type SceneSpec } from './scene-art';

type Word = { id: string; kind: 'word' | 'flavor'; form: string; gloss: string; root?: string; note?: string };
type Line = { who: string; say: string } & Partial<ActorState>;
type Moment = { set: 'street' | 'counter'; actors: ActorState[]; lines: Line[] };
interface Data {
  id: string;
  words: Record<string, Word>;
  pattern: { frame: string; gloss: string; root: string; note?: string } | null;
  moments: Record<string, Moment>;
  steps: any[];
  audio: Record<string, string>;
  base: string;
  next: { href: string; title: string } | null;
}

const KEEPER: ActorState = { who: 'bear', at: 590, look: 'left' };
const CUSTOMER_AT = 220;

/* ---------------------------------------------------------- text matching */

const PUNCT = /[!?.,;:"“”‘’'¡¿…]/g;
/** Exact comparison: case/punctuation/spacing-insensitive, diacritics count. */
export const exactNorm = (s: string) => s.normalize('NFC').toLowerCase().replace(PUNCT, '').replace(/\s+/g, ' ').trim();
/** Lenient comparison: also drops diacritics, the dotless ı and the interpunct. */
export const fold = (s: string) =>
  exactNorm(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/·/g, '').replace(/\s+/g, ' ').trim();

const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function mount(root: HTMLElement) {
  const data: Data = JSON.parse(root.querySelector<HTMLScriptElement>('script.pl-data')!.textContent!);
  const stage = root.querySelector<HTMLElement>('.pl-stage')!;
  const host = stage.querySelector<HTMLElement>('.pl-svg')!;
  const overlay = stage.querySelector<HTMLElement>('.pl-overlay')!;
  const below = root.querySelector<HTMLElement>('.pl-below')!;
  const barFill = root.querySelector<HTMLElement>('.pl-bar-fill')!;
  const rootsHost = root.querySelector<HTMLElement>('.pl-roots')!;
  const muteBtn = root.querySelector<HTMLButtonElement>('.pl-mute')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const W_ = (id: string) => data.words[id];
  const flavorWords = Object.values(data.words).filter((w) => w.kind === 'flavor');
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, reduce ? Math.min(ms, 350) : ms));

  /* ----------------------------------------------------------- sound */
  let muted = localStorage.getItem('pl-mute') === '1';
  const syncMute = () => {
    muteBtn.textContent = muted ? '🔇' : '🔊';
    muteBtn.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on');
  };
  syncMute();
  muteBtn.addEventListener('click', () => {
    muted = !muted;
    localStorage.setItem('pl-mute', muted ? '1' : '0');
    syncMute();
  });
  let actx: AudioContext | null = null;
  function tone(freqs: number[], dur = 0.11, type: OscillatorType = 'sine', gain = 0.07) {
    if (muted) return;
    try {
      actx ??= new AudioContext();
      freqs.forEach((f, i) => {
        const o = actx!.createOscillator(), gn = actx!.createGain();
        const t = actx!.currentTime + i * dur * 0.9;
        o.type = type;
        o.frequency.value = f;
        gn.gain.setValueAtTime(gain, t);
        gn.gain.exponentialRampToValueAtTime(0.001, t + dur * 1.6);
        o.connect(gn).connect(actx!.destination);
        o.start(t);
        o.stop(t + dur * 1.7);
      });
    } catch {}
  }
  const ding = () => tone([660, 990]);
  const bonk = () => tone([196, 165], 0.13, 'triangle', 0.08);
  function play(key: string) {
    const url = data.audio[key];
    if (url && !muted) new Audio(url).play().catch(() => {});
  }
  const speakerBtn = (key: string) =>
    data.audio[key] ? `<button class="pl-say" data-audio="${esc(key)}" aria-label="Play">🔊</button>` : '';
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.pl-say');
    if (b) play(b.dataset.audio!);
  });

  /* ----------------------------------------------------------- stage */
  let anchors: Record<string, { x: number; y: number; headHalf: number }> = {};
  let tagAt: { x: number; y: number } | undefined;
  function paint(spec: SceneSpec, title = '') {
    const r = renderScene(spec, { title, animate: !reduce });
    host.innerHTML = r.svg;
    anchors = r.anchors;
    tagAt = r.tag;
  }
  const clearOverlay = () => (overlay.innerHTML = '');

  /** Absolutely place an overlay element so its tail tip sits on (ax, ay). */
  function place(b: HTMLElement) {
    const ax = Number(b.dataset.ax), ay = Number(b.dataset.ay);
    const sw = stage.clientWidth, sh = stage.clientHeight;
    const px = (ax / W) * sw, py = (ay / H) * sh;
    const bw = b.offsetWidth;
    const m = 6;
    const left = Math.max(m, Math.min(sw - bw - m, px - bw / 2));
    b.style.left = `${left}px`;
    b.style.bottom = `${sh - py}px`;
    b.style.setProperty('--tail', `${Math.max(14, Math.min(bw - 14, px - left))}px`);
  }
  /** Re-place everything, then lift earlier bubbles that collide with later ones. */
  function layout() {
    const bs = [...overlay.querySelectorAll<HTMLElement>('[data-ax]')];
    bs.forEach((b) => { b.style.marginBottom = ''; place(b); });
    for (let i = bs.length - 1; i > 0; i--) {
      const later = bs[i].getBoundingClientRect();
      for (let j = 0; j < i; j++) {
        const r = bs[j].getBoundingClientRect();
        const overlapX = r.left < later.right && later.left < r.right;
        const overlapY = r.top < later.bottom && later.top < r.bottom;
        if (overlapX && overlapY) bs[j].style.marginBottom = `calc(0.9em + ${later.bottom - r.top + 6}px)`;
      }
    }
  }
  new ResizeObserver(() => layout()).observe(stage);

  function speech(who: string, html: string, cls = '') {
    const a = anchors[who];
    const b = document.createElement('div');
    b.className = `pl-bubble ${cls}`;
    b.dataset.ax = String(a.x);
    b.dataset.ay = String(a.y);
    b.innerHTML = html;
    overlay.append(b);
    layout();
    return b;
  }
  function thought(who: string) {
    const a = anchors[who];
    const b = document.createElement('div');
    b.className = 'pl-thought';
    b.dataset.ax = String(a.x - 40);
    b.dataset.ay = String(a.y - 18);
    b.innerHTML = '<span class="pl-thought-in"></span>';
    overlay.append(b);
    layout();
    return b;
  }
  const shake = (el: Element) => {
    el.classList.remove('is-shake');
    void (el as HTMLElement).offsetWidth;
    el.classList.add('is-shake');
  };
  const pop = (el: Element) => {
    el.classList.remove('is-pop');
    void (el as HTMLElement).offsetWidth;
    el.classList.add('is-pop');
  };

  /* ------------------------------------------------------- controls */
  function nextButton(label = '→'): Promise<void> {
    return new Promise((res) => {
      const b = document.createElement('button');
      b.className = 'pl-next';
      b.textContent = label;
      b.setAttribute('aria-label', 'Continue');
      b.addEventListener('click', () => { b.remove(); res(); }, { once: true });
      below.append(b);
      b.focus({ preventScroll: true });
    });
  }

  type DropResult = 'ok' | 'no' | 'keep';
  /**
   * Word tiles. Drag one onto the active `.pl-drop`, or tap it / press Enter.
   * onPick decides: 'ok' (tile is used up), 'no' (bounce back), 'keep' (accepted, stays available).
   */
  function tileBank(items: { key: string; label: string; icon?: string }[], onPick: (key: string) => Promise<DropResult> | DropResult) {
    const bank = document.createElement('div');
    bank.className = 'pl-bank';
    let busy = false;
    const handle = async (tile: HTMLButtonElement, ghost: HTMLElement | null) => {
      if (busy) return;
      busy = true;
      const res = await onPick(tile.dataset.key!);
      if (res === 'ok') {
        tile.classList.add('is-used');
        tile.disabled = true;
        ghost?.remove();
      } else {
        if (res === 'no') { shake(tile); bonk(); }
        if (ghost) await flyBack(ghost, tile);
      }
      tile.classList.remove('is-lifted');
      busy = false;
    };
    for (const it of items) {
      const t = document.createElement('button');
      t.className = 'pl-tile';
      t.dataset.key = it.key;
      t.innerHTML = (it.icon ?? '') + `<span class="pl-cl">${esc(it.label)}</span>`;
      t.addEventListener('click', (e) => { if (e.detail === 0) handle(t, null); }); // keyboard
      t.addEventListener('pointerdown', (e) => {
        if (t.disabled || busy || e.button > 0) return;
        e.preventDefault();
        const r = t.getBoundingClientRect();
        const off = { x: e.clientX - r.left, y: e.clientY - r.top };
        const start = { x: e.clientX, y: e.clientY };
        let ghost: HTMLElement | null = null;
        let over: Element | null = null;
        const move = (ev: PointerEvent) => {
          if (!ghost && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 6) {
            ghost = t.cloneNode(true) as HTMLElement;
            ghost.classList.add('pl-ghost');
            ghost.style.width = `${r.width}px`;
            document.body.append(ghost);
            t.classList.add('is-lifted');
          }
          if (!ghost) return;
          ghost.style.left = `${ev.clientX - off.x}px`;
          ghost.style.top = `${ev.clientY - off.y}px`;
          ghost.hidden = true;
          const under = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.pl-drop.is-active') ?? null;
          ghost.hidden = false;
          if (under !== over) { over?.classList.remove('is-over'); under?.classList.add('is-over'); over = under; }
        };
        const up = (ev: PointerEvent) => {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
          window.removeEventListener('pointercancel', up);
          over?.classList.remove('is-over');
          if (!ghost) { if (ev.type === 'pointerup') handle(t, null); return; } // a tap
          if (over) handle(t, ghost);
          else flyBack(ghost, t).then(() => t.classList.remove('is-lifted'));
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
      });
      bank.append(t);
    }
    below.append(bank);
    return bank;
  }
  async function flyBack(ghost: HTMLElement, tile: HTMLElement) {
    const r = tile.getBoundingClientRect();
    ghost.style.transition = 'left .22s ease, top .22s ease';
    ghost.style.left = `${r.left}px`;
    ghost.style.top = `${r.top}px`;
    await wait(230);
    ghost.remove();
  }

  /** Special letters this lesson's answers use, as tap-to-insert keys. */
  const SPECIALS = [...new Set([...Object.values(data.words).map((w) => w.form).join('')].filter((c) => /[^\x00-\x7F]/.test(c) && c !== '·'))];

  /** A type-in box inside `container`. Resolves when check() returns true. */
  function typeBox(container: HTMLElement, check: (text: string) => Promise<boolean> | boolean, placeholder = '…') {
    return new Promise<void>((res) => {
      const form = document.createElement('form');
      form.className = 'pl-typebox';
      form.innerHTML = `<input class="pl-cl" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type the words" placeholder="${esc(placeholder)}"/><button type="submit" aria-label="Check">✓</button>`;
      container.append(form);
      const input = form.querySelector('input')!;
      if (SPECIALS.length) {
        const keys = document.createElement('div');
        keys.className = 'pl-keys';
        keys.setAttribute('aria-label', 'Special letters');
        for (const c of SPECIALS) {
          const k = document.createElement('button');
          k.type = 'button';
          k.className = 'pl-key pl-cl';
          k.textContent = c;
          k.addEventListener('click', () => {
            const s = input.selectionStart ?? input.value.length, e = input.selectionEnd ?? s;
            input.value = input.value.slice(0, s) + c + input.value.slice(e);
            input.focus();
            input.setSelectionRange(s + c.length, s + c.length);
          });
          keys.append(k);
        }
        below.append(keys);
      }
      layout();
      input.focus({ preventScroll: true });
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!input.value.trim()) return;
        if (await check(input.value)) {
          form.remove();
          below.querySelector('.pl-keys')?.remove();
          res();
        } else {
          shake(form);
          input.select();
        }
      });
    });
  }

  /** Tell the learner how it's really spelled when they skipped the marks. */
  function spellingNote(typed: string, answer: string) {
    if (exactNorm(typed) === exactNorm(answer)) return;
    const n = document.createElement('p');
    n.className = 'pl-note';
    n.innerHTML = `✓ <span class="pl-cl">${esc(answer)}</span>`;
    below.append(n);
  }

  /** Hints escalate on repeated misses: first letters, then the whole answer. */
  function hinter(answer: string) {
    let misses = 0;
    const el = document.createElement('p');
    el.className = 'pl-hint';
    return {
      miss() {
        misses++;
        bonk();
        if (misses === 2) el.innerHTML = `💡 <span class="pl-cl">${esc(answer.slice(0, Math.max(2, Math.ceil(answer.length / 3))))}…</span>`;
        if (misses >= 3) el.innerHTML = `💡 <span class="pl-cl">${esc(answer)}</span>`;
        if (misses >= 2 && !el.isConnected) below.append(el);
      },
    };
  }

  /* ------------------------------------------------------------ steps */

  function actorsAt(m: Moment, i: number): ActorState[] {
    const st = m.actors.map((a) => ({ ...a }));
    for (let k = 0; k <= i; k++) {
      const { who, say, ...over } = m.lines[k];
      const a = st.find((x) => x.who === who)!;
      Object.assign(a, over);
    }
    return st;
  }
  const altFor = (m: Moment) => (m.set === 'street' ? 'Outside the ice cream shop' : 'At the ice cream counter');
  const bubbleText = (w: Word) => `<span class="pl-cl">${esc(w.form)}</span>${speakerBtn(w.id)}`;

  async function present(s: any) {
    const m = data.moments[s.moment];
    for (let i = 0; i < m.lines.length; i++) {
      paint({ set: m.set, actors: actorsAt(m, i) }, altFor(m));
      clearOverlay();
      if (i > 0) speech(m.lines[i - 1].who, bubbleText(W_(m.lines[i - 1].say)), 'is-dim');
      const b = speech(m.lines[i].who, bubbleText(W_(m.lines[i].say)));
      pop(b);
      play(m.lines[i].say);
      if (i < m.lines.length - 1) await wait(1900);
    }
    await nextButton();
  }

  async function bubbleDrill(s: any) {
    const m = data.moments[s.moment];
    const line = m.lines[s.blank];
    const answer = W_(line.say);
    paint({ set: m.set, actors: actorsAt(m, s.blank) }, altFor(m));
    clearOverlay();
    if (s.blank > 0) speech(m.lines[s.blank - 1].who, bubbleText(W_(m.lines[s.blank - 1].say)), 'is-dim');
    const b = speech(line.who, '', 'is-blank');
    const fill = () => {
      b.classList.remove('is-blank');
      b.innerHTML = bubbleText(answer);
      layout();
      pop(b);
      ding();
      play(answer.id);
    };
    if (s.mode === 'drag') {
      b.innerHTML = '<span class="pl-drop is-active" aria-label="Empty speech bubble"></span>';
      layout();
      const opts: string[] = s.options ?? [answer.id, ...shuffle(Object.keys(data.words).filter((k) => k !== answer.id && W_(k).kind === answer.kind)).slice(0, 2)];
      await new Promise<void>((res) => {
        tileBank(shuffle(opts).map((k) => ({ key: k, label: W_(k).form })), (k) => {
          if (k !== answer.id) { shake(b); return 'no'; }
          fill();
          res();
          return 'ok';
        });
      });
    } else {
      const h = hinter(answer.form);
      await typeBox(b, (t) => {
        if (fold(t) === fold(answer.form)) { spellingNote(t, answer.form); return true; }
        h.miss();
        return false;
      });
      fill();
    }
    await wait(1300);
  }

  function nameTag(html: string, cls = '') {
    const t = document.createElement('div');
    t.className = `pl-tag ${cls}`;
    t.dataset.ax = String(tagAt!.x);
    t.dataset.ay = String(tagAt!.y);
    t.innerHTML = html;
    overlay.append(t);
    layout();
    return t;
  }

  async function flavorMeet(s: any) {
    const w = W_(s.flavor);
    paint({ set: 'card', flavor: s.flavor }, `An ice cream cone: ${w.gloss}`);
    clearOverlay();
    const t = nameTag(bubbleText(w));
    pop(t);
    play(w.id);
    if (w.note) {
      const n = document.createElement('p');
      n.className = 'pl-note';
      n.textContent = `👂 ${w.note}`;
      below.append(n);
    }
    await nextButton();
  }

  async function flavorName(s: any) {
    const w = W_(s.flavor);
    paint({ set: 'card', flavor: s.flavor }, 'An ice cream cone. Which flavor?');
    clearOverlay();
    const t = nameTag('', 'is-blank');
    const fill = () => {
      t.classList.remove('is-blank');
      t.innerHTML = bubbleText(w);
      layout();
      pop(t);
      ding();
      play(w.id);
    };
    if (s.mode === 'drag') {
      t.innerHTML = '<span class="pl-drop is-active" aria-label="Empty name tag"></span>';
      layout();
      const opts: string[] = s.options ?? [w.id, ...shuffle(flavorWords.filter((f) => f.id !== w.id)).slice(0, 2).map((f) => f.id)];
      await new Promise<void>((res) => {
        tileBank(shuffle(opts).map((k) => ({ key: k, label: W_(k).form })), (k) => {
          if (k !== w.id) { shake(t); return 'no'; }
          fill();
          res();
          return 'ok';
        });
      });
    } else {
      const h = hinter(w.form);
      await typeBox(t, (x) => {
        if (fold(x) === fold(w.form)) { spellingNote(x, w.form); return true; }
        h.miss();
        return false;
      });
      fill();
    }
    await wait(1300);
  }

  /** The customer makes up their mind: flavours flick through a thought bubble, then lock. */
  async function deliberate(customer: string, ponder: string[], target: string) {
    const th = thought(customer);
    const inner = th.querySelector<HTMLElement>('.pl-thought-in')!;
    const seq = [...ponder, target];
    for (let i = 0; i < seq.length; i++) {
      inner.innerHTML = coneIcon([seq[i]], 54);
      layout();
      if (i < seq.length - 1) await wait(760);
    }
    th.classList.add('is-locked');
    tone([523, 659, 784], 0.08);
    await wait(1100);
    th.classList.add('is-gone');
    await wait(reduce ? 0 : 320);
    th.remove();
  }
  const sentence = (flavorId: string) => `${data.pattern!.frame} ${W_(flavorId).form}`;

  /** Keeper hands over a cone; the customer reacts. Returns once the scene settles. */
  async function serve(customer: ActorState, flavor: string, happy: boolean, extra: ActorState[] = []) {
    paint({ set: 'counter', actors: [{ ...KEEPER, pose: 'offer', holds: `cone:${flavor}` }, { ...customer, mood: 'happy' }, ...extra] });
    await wait(800);
    paint({
      set: 'counter',
      actors: [{ ...KEEPER, mood: happy ? 'joy' : 'puzzled' }, { ...customer, pose: 'hold', holds: `cone:${flavor}`, mood: happy ? 'joy' : 'sad', look: happy ? 'right' : 'down' }, ...extra],
    });
    happy ? ding() : bonk();
  }

  async function orderListen(s: any) {
    const cust: ActorState = { who: s.customer, at: CUSTOMER_AT, look: 'up-right', mood: 'think' };
    paint({ set: 'counter', actors: [KEEPER, cust] }, 'A customer at the counter, thinking');
    clearOverlay();
    await deliberate(s.customer, s.ponder, s.flavor);
    const calm: ActorState = { ...cust, look: 'right', mood: 'happy' };
    const draw = (pickable: boolean) => {
      paint({ set: 'counter', actors: [KEEPER, calm], pickable }, 'A customer orders. Pick their tub.');
      if (pickable) host.querySelectorAll<SVGGElement>('.ry-tub').forEach((t) => t.setAttribute('tabindex', '0'));
    };
    draw(true);
    const b = speech(s.customer, `<span class="pl-cl">${esc(sentence(s.flavor))}</span>${speakerBtn('pattern-' + s.flavor)}`);
    pop(b);
    play('pattern-' + s.flavor);
    stage.classList.add('is-picking');
    const cue = document.createElement('p');
    cue.className = 'pl-note';
    cue.textContent = '👆 🍨';
    cue.setAttribute('aria-label', 'Tap the tub they asked for');
    below.append(cue);
    await new Promise<void>((res) => {
      let busy = false;
      const pick = async (f: string) => {
        if (busy) return;
        busy = true;
        stage.classList.remove('is-picking');
        const right = f === s.flavor;
        await serve(calm, f, right);
        if (right) {
          stage.removeEventListener('click', onClick);
          stage.removeEventListener('keydown', onKey);
          res();
          return;
        }
        await wait(1500);
        draw(true);
        stage.classList.add('is-picking');
        busy = false;
      };
      const onClick = (e: Event) => {
        const t = (e.target as Element).closest<SVGGElement>('.ry-tub');
        if (t) pick(t.dataset.flavor!);
      };
      const onKey = (e: KeyboardEvent) => {
        const t = (e.target as Element).closest<SVGGElement>('.ry-tub');
        if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(t.dataset.flavor!); }
      };
      stage.addEventListener('click', onClick);
      stage.addEventListener('keydown', onKey);
    });
    await wait(1500);
  }

  async function orderSay(s: any) {
    const cust: ActorState = { who: s.customer, at: CUSTOMER_AT, look: 'up-right', mood: 'think', you: true };
    const calm: ActorState = { ...cust, look: 'right', mood: 'happy' };
    paint({ set: 'counter', actors: [KEEPER, cust] }, 'You are the customer, deciding');
    clearOverlay();
    await deliberate(s.customer, s.ponder, s.flavor);
    const frameTokens = data.pattern!.frame.split(/\s+/);
    const answer = sentence(s.flavor);

    for (;;) {
      paint({ set: 'counter', actors: [KEEPER, calm] }, 'Your turn to order');
      clearOverlay();
      const b = speech(s.customer, '', 'is-blank is-you');
      const peek = document.createElement('button');
      peek.className = 'pl-peek';
      peek.textContent = '💭';
      peek.setAttribute('aria-label', 'What did I decide?');
      peek.addEventListener('click', async () => {
        const th = thought(s.customer);
        th.querySelector('.pl-thought-in')!.innerHTML = coneIcon([s.flavor], 54);
        th.classList.add('is-locked');
        layout();
        await wait(1400);
        th.remove();
        layout();
      });
      below.append(peek);

      let said: string | null = null; // flavour id actually ordered
      if (s.mode === 'drag') {
        b.innerHTML = '<span class="pl-said"></span><span class="pl-drop is-active" aria-label="Next word"></span>';
        layout();
        const saidEl = b.querySelector<HTMLElement>('.pl-said')!;
        const items = [
          ...frameTokens.map((t, i) => ({ key: `frame:${i}`, label: t })),
          { key: s.flavor, label: W_(s.flavor).form },
          ...(s.distractors ?? []).map((k: string) => ({ key: k, label: W_(k).form })),
        ];
        said = await new Promise<string>((res) => {
          let idx = 0;
          tileBank(shuffle(items), (k) => {
            if (idx < frameTokens.length) {
              if (k !== `frame:${idx}`) { shake(b); return 'no'; }
              saidEl.innerHTML += `<span class="pl-cl">${esc(frameTokens[idx])}</span> `;
              idx++;
              layout();
              return 'ok';
            }
            if (W_(k)?.kind !== 'flavor') { shake(b); return 'no'; }
            saidEl.innerHTML += `<span class="pl-cl">${esc(W_(k).form)}</span>`;
            b.querySelector('.pl-drop')?.remove();
            layout();
            res(k);
            return 'ok';
          });
        });
      } else {
        const h = hinter(answer);
        await typeBox(b, (t) => {
          const typed = fold(t), frame = fold(data.pattern!.frame);
          const rest = typed.startsWith(frame + ' ') ? typed.slice(frame.length + 1) : null;
          const f = rest !== null ? flavorWords.find((w) => fold(w.form) === rest) : undefined;
          if (!f) {
            // the keeper didn't understand
            paint({ set: 'counter', actors: [{ ...KEEPER, mood: 'puzzled' }, calm] });
            setTimeout(() => paint({ set: 'counter', actors: [KEEPER, calm] }), 1300);
            h.miss();
            return false;
          }
          said = f.id;
          if (f.id === s.flavor) spellingNote(t, answer);
          return true;
        }, '…');
        b.innerHTML = `<span class="pl-cl">${esc(sentence(said!))}</span>`;
      }
      b.classList.remove('is-blank');
      layout();
      pop(b);
      peek.remove();
      below.querySelector('.pl-bank')?.remove();
      await wait(700);
      const right = said === s.flavor;
      await serve(calm, said!, right);
      if (right) break;
      await wait(1200);
      await nextButton('↻');
      below.querySelectorAll('.pl-note, .pl-hint').forEach((n) => n.remove());
    }
    await wait(1500);
  }

  async function roots(s: any) {
    stage.hidden = true;
    rootsHost.hidden = false;
    const card = (front: string, back: string, cls = '') =>
      `<button class="pl-flip ${cls}" aria-pressed="false"><span class="pl-flip-front">${front}</span><span class="pl-flip-back" hidden>${back}</span></button>`;
    let html = '<div class="pl-flips">';
    for (const id of s.words) {
      const w = W_(id);
      const icon = w.kind === 'flavor' ? coneIcon([w.id], 40) : '';
      const spot = s.spotlight === id;
      html += card(
        `${icon}<span class="pl-cl">${esc(w.form)}</span>`,
        `<span class="pl-root">← ${esc(w.root ?? w.gloss)}</span><span class="pl-gloss">${esc(w.gloss)}</span>${spot && w.note ? `<span class="pl-spot-note">${esc(w.note)}</span>` : ''}`,
        spot ? 'is-spot' : '',
      );
    }
    if (s.pattern && data.pattern) {
      const p = data.pattern;
      html += card(
        `<span class="pl-cl">${esc(p.frame)} …</span>`,
        `<span class="pl-root">← ${esc(p.root)}</span><span class="pl-gloss">${esc(p.gloss)}</span>${p.note ? `<span class="pl-spot-note">${esc(p.note)}</span>` : ''}`,
        'is-spot',
      );
    }
    rootsHost.innerHTML = html + '</div>';
    rootsHost.querySelectorAll<HTMLButtonElement>('.pl-flip').forEach((b) =>
      b.addEventListener('click', () => {
        const back = b.querySelector<HTMLElement>('.pl-flip-back')!;
        const front = b.querySelector<HTMLElement>('.pl-flip-front')!;
        const flip = back.hidden;
        back.hidden = !flip;
        front.hidden = flip;
        b.setAttribute('aria-pressed', String(flip));
      })
    );
    await nextButton();
    rootsHost.hidden = true;
    stage.hidden = false;
  }

  async function phase(s: any) {
    paint({ set: 'card' });
    clearOverlay();
    const p = document.createElement('div');
    p.className = 'pl-phase';
    p.innerHTML = `<span class="pl-phase-icon" aria-hidden="true">${s.icon}</span><span class="pl-phase-label">${esc(s.label)}</span>`;
    overlay.append(p);
    pop(p);
    await nextButton();
  }

  async function finish() {
    paint({ set: 'street', actors: [{ who: 'bun', at: 270, pose: 'up', mood: 'joy', look: 'right', holds: 'cone:strawberry+mint+mango' }, { who: 'kit', at: 530, pose: 'wave', mood: 'joy', look: 'left' }] }, 'Lesson complete');
    clearOverlay();
    const p = document.createElement('div');
    p.className = 'pl-phase is-done';
    p.innerHTML = `<span class="pl-phase-icon" aria-hidden="true">🎉</span>`;
    overlay.append(p);
    pop(p);
    tone([523, 659, 784, 1046], 0.1);
    try {
      const done = new Set(JSON.parse(localStorage.getItem('pl-done') || '[]'));
      done.add(data.id);
      localStorage.setItem('pl-done', JSON.stringify([...done]));
    } catch {}
    const nav = document.createElement('div');
    nav.className = 'pl-finish';
    nav.innerHTML =
      (data.next ? `<a class="pl-next-lesson" href="${esc(data.next.href)}">${esc(data.next.title)} →</a>` : '') +
      `<a href="${esc(data.base)}lessons/">All lessons</a><button class="pl-again">↻ Again</button>`;
    below.append(nav);
    nav.querySelector('.pl-again')!.addEventListener('click', () => location.reload());
  }

  const RUN: Record<string, (s: any) => Promise<void>> = {
    phase, present, bubble: bubbleDrill, 'flavor-meet': flavorMeet, 'flavor-name': flavorName,
    'order-listen': orderListen, 'order-say': orderSay, roots,
  };

  (async () => {
    const total = data.steps.length;
    for (let i = 0; i < total; i++) {
      below.innerHTML = '';
      barFill.style.width = `${(i / total) * 100}%`;
      root.dataset.step = String(i);
      await RUN[data.steps[i].type](data.steps[i]);
    }
    below.innerHTML = '';
    barFill.style.width = '100%';
    await finish();
  })();
}
