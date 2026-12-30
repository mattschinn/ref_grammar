// Mouths that follow a recording (planning/lessons-round-7-brief.md, item 24).
//
//   const lips = createLipsync({ onMouth: (who, mouth) => art.mouth(who, mouth) });
//   player.src = url; lips.start(player, url, who); player.play();   // for each clip, also in a row
//   lips.stop();                                                    // the step is left
//
// Each folder of recordings has one cues.json, made by tools/lipsync/build.py: when each
// sound (IPA) happens in each clip. visemes.js turns sounds into mouths here, in the
// browser, so mouths can change without timing anything again.
//
// It only ever reads audio.currentTime, so pausing, seeking and a slow start need nothing
// special. A clip without cues, or whose cues can't be loaded, moves no mouth. One of these
// follows one audio element at a time: make a second for a second player.

import { mouthTrack } from '../vendor/characters/lib/visemes.js';
import type { Mouth } from './stage/stage';

/** Called with a mouth drawn by the lab (SPEECH_MOUTHS in face.js), or null: at rest, the face's own mouth. */
export type { Mouth };

/** One line of a cues.json. phones: [sound, start, end, how sure]; words: the index each word starts at. */
interface Clip { dur?: number; words?: number[]; phones?: [string, number, number, number][] }
interface Book { format: number; clips: Record<string, Clip> }
/** The mouth changes to mouths[i] at times[i], and keeps it until times[i + 1]. */
interface Track { dur: number; times: number[]; mouths: (Mouth | null)[] }

const FORMAT = 1;
/** Cues timed on a file of another length are about another recording (one of the two is an old copy). */
const OTHER_TAKE = 0.25;

const books = new Map<string, Promise<Book | null>>();
function bookOf(folder: string) {
  let b = books.get(folder);
  if (!b) {
    b = fetch(`${folder}/cues.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: Book | null) => (d?.format === FORMAT ? d : null));
    b.catch(() => books.delete(folder)); // offline for a moment: the next clip asks again
    b = b.catch(() => null);
    books.set(folder, b);
  }
  return b;
}
/** '/x/c1-l2/mint.mp3?v=1' → ['/x/c1-l2', 'mint'] */
const parts = (url: string): [string, string] => {
  const m = url.replace(/[?#].*$/, '').match(/^(.*)\/([^/]+)\.\w+$/);
  return m ? [m[1], decodeURIComponent(m[2])] : ['', ''];
};

/** Fetch the cues these recordings need, ahead of time. */
export function preloadCues(urls: Iterable<string>) {
  for (const f of new Set([...urls].map((u) => parts(u)[0]))) if (f) void bookOf(f);
}

const tracks = new Map<string, Track | null>();
function trackOf(url: string, clip: Clip | undefined, fps: number): Track | null {
  const id = `${fps} ${url}`;
  if (!tracks.has(id)) {
    let t: Track | null = null;
    if (clip?.phones?.length && clip.dur) {
      const phones = clip.phones.map(([p, t0, t1]) => ({ p, t0, t1 }));
      const at = clip.words ?? [0];
      const words = at.map((w, i) => ({ t0: phones[w].t0, t1: phones[(at[i + 1] ?? phones.length) - 1].t1 }));
      const { ticks } = mouthTrack({ duration: clip.dur, phones, words } as any, { fps }) as { ticks: (Mouth | null)[] };
      t = { dur: clip.dur, times: [], mouths: [] };
      ticks.forEach((m, i) => { if (!i || m !== ticks[i - 1]) { t!.times.push(i / fps); t!.mouths.push(m); } });
    }
    tracks.set(id, t);
  }
  return tracks.get(id)!;
}
function mouthAt(t: Track, seconds: number): Mouth | null {
  let lo = 0, hi = t.times.length; // the last change at or before now
  while (lo < hi) { const mid = (lo + hi) >> 1; if (t.times[mid] <= seconds + 1e-6) lo = mid + 1; else hi = mid; }
  return lo ? t.mouths[lo - 1] : null;
}

export interface Lipsync {
  /** Follow `audio` while it plays clipUrl, moving who's mouth. Ends whatever it was following. */
  start(audio: HTMLAudioElement, clipUrl: string | undefined, who: string | undefined): void;
  /** Stop following; the mouth goes back to rest. */
  stop(): void;
}

/**
 * onMouth is called only when the mouth changes. fps: how many mouths a
 * second at most: sounds compete for that many. The stage redraws a speaker as soon as the
 * mouth changes, whatever its own rate, so this needn't match it.
 */
export function createLipsync({ onMouth, fps = 12 }: { onMouth: (who: string, mouth: Mouth | null) => void; fps?: number }): Lipsync {
  let audio: HTMLAudioElement | null = null, src = '', who = '', track: Track | null = null;
  let shown: Mouth | null = null, raf = 0, turn = 0;

  const show = (m: Mouth | null) => { if (m !== shown) { shown = m; onMouth(who, m); } };
  function look() {
    raf = 0;
    if (!audio || !track) return;
    // paused, over, or given another recording: at rest
    if (audio.paused || audio.ended || audio.src !== src) return show(null);
    const other = Number.isFinite(audio.duration) && Math.abs(audio.duration - track.dur) > OTHER_TAKE;
    show(other ? null : mouthAt(track, audio.currentTime));
    raf = requestAnimationFrame(look);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(look); };
  const EVENTS = ['play', 'playing', 'seeked'] as const;   // (a pause or the end is seen by the loop)

  function stop() {
    turn++;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    for (const e of EVENTS) audio?.removeEventListener(e, wake);
    show(null);
    audio = track = null;
  }
  return {
    stop,
    start(el, clipUrl, speaker) {
      stop();
      if (!clipUrl || !speaker) return;
      const mine = turn, [folder, name] = parts(clipUrl);
      audio = el; who = speaker; src = new URL(clipUrl, document.baseURI).href;
      for (const e of EVENTS) el.addEventListener(e, wake);
      void bookOf(folder).then((b) => {
        if (mine !== turn) return;                     // another clip has started since
        track = trackOf(clipUrl, b?.clips[name], fps);
        wake();
      });
    },
  };
}
