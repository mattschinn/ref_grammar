/* lib/visemes.js — timed sounds (IPA) → which talking mouth to draw on each tick.

   Cue files (data/speech/<id>.cues.json) store sounds, not mouths, so this table can change without
   aligning anything again. The mouths themselves are SPEECH_MOUTHS in lib/face.js. No DOM, no audio.

     const track = mouthTrack(cues, { fps: 12 });      // once per clip
     drawFigure(rec, Pj, view, { …, mouth: mouthAt(track, audio.currentTime) });   // null = not speaking

   At 12 drawings a second a drawing lasts 83 ms, longer than many sounds, so a tick is not a sample:
   the sounds compete for it. Shut lips always win one, then rounding, then vowels, then the rest.  */

/* sound → mouth. "carry" (h k ʔ …) is made behind the lips, so it borrows a neighbour's mouth.
   A pair is a glide from one mouth to another. */
const TABLE = {
  shut: "p b m ɱ", tuck: "f v", tongue: "θ ð",
  narrow: "s z ʃ ʒ t d n ɾ l ɫ ts dz tʃ dʒ r ɕ ʂ",
  wide: "i ɪ j ɨ e̝ ʎ", mid: "ɛ e ə ʌ ɜ ɝ ɚ ɐ ɘ", open: "ɑ a æ ɒ",
  round: "o ɔ œ ø", tight: "w u ʊ ɻ ɹ ʍ y ɥ ʉ",
  carry: "h ɦ k ɡ g ŋ x ʔ ɣ",
};
export const MOUTH_OF = {};
for (const [m, l] of Object.entries(TABLE)) for (const p of l.split(" ")) MOUTH_OF[p] = m;
Object.assign(MOUTH_OF, { "eɪ": ["mid", "wide"], "ei": ["mid", "wide"], "aɪ": ["open", "wide"], "aʊ": ["open", "tight"], "oʊ": ["round", "tight"], "ɔɪ": ["round", "wide"], "oe": ["round", "mid"], "ia": ["wide", "open"], "iɛ": ["wide", "mid"] });

/** every sound of the conlang (rickety-yack, phonology.md §2, v4.16) and of General American; scripts/check-speech.mjs fails on a gap */
export const INVENTORY = {
  conlang: "p b t kʷ kʷː ʔ θ z s sː ʃ h k m n m̥ n̥ ŋ ɾ ɾ̥ l w j ɻ ð mː nː wː pː n̩ m̩ s̩ θ̩ w̩ j̩ i ɪ ɛ o ɑ ɨ ɔ iː ɛː oː aː ɨː ɪː æ eː ĩ ɪ̃ ɛ̃ õ ɑ̃ ei oe ia iɛ œ".split(" "),
  ga: "p b t d k ɡ tʃ dʒ f v θ ð s z ʃ ʒ h m n ŋ l ɫ ɹ ɾ ʔ j w ʍ i ɪ ɛ æ ɑ ɔ ʊ u ʌ ə ɝ ɚ eɪ aɪ ɔɪ aʊ oʊ tʰ pʰ kʰ kʷ".split(" "),
};

/** a sound's mouth: a name, a pair, or undefined when the table has no entry for it */
export function mouthOf(phone) {
  // length, stress, voicing, nasality, aspiration and syllabicity don't show on the lips; ʷ does
  const p = phone.normalize("NFD").replace(/[ːˑˈˌʰ.\u0303\u0325\u030A\u0329\u032F\u0361\u0324]/g, "");
  return p.endsWith("ʷ") ? "tight" : MOUTH_OF[p];
}

/* a held mouth eases to this and back, so o-h-o still moves */
const DIP = { open: "mid", round: "tight", mid: "narrow", wide: "narrow", tight: "shut", narrow: "narrow", tongue: "narrow", shut: "shut", tuck: "tuck" };
const RANK = { shut: 6, tuck: 5, tight: 4, tongue: 4, open: 3, round: 3, mid: 2.6, wide: 2.6, narrow: 1.4 };
/** the least a break must last, in seconds, for the face to go back to rest */
export const REST_GAP = 0.16;

/* cue phones → spans { m, t0, t1, dip }, carries and glides resolved */
function spans(phones) {
  const S = phones.map((q) => ({ m: mouthOf(q.p) ?? "narrow", t0: q.t0, t1: q.t1 }));
  const near = (i, d) => { for (let j = i + d; S[j]; j += d) { if (Math.abs(d > 0 ? S[j].t0 - S[j - 1].t1 : S[j + 1].t0 - S[j].t1) > REST_GAP) return null; if (S[j].m !== "carry") return Array.isArray(S[j].m) ? S[j].m[d > 0 ? 0 : 1] : S[j].m; } return null; };
  const out = [];
  S.forEach((s, i) => {
    if (s.m === "carry") {
      const a = near(i, -1), b = near(i, 1);
      out.push({ ...s, m: a && a === b ? DIP[a] : b ?? a ?? "narrow", dip: !!a && a === b });
    } else if (Array.isArray(s.m)) { const x = s.t0 + (s.t1 - s.t0) * 0.6; out.push({ m: s.m[0], t0: s.t0, t1: x }, { m: s.m[1], t0: x, t1: s.t1 }); }
    else out.push(s);
  });
  return out;
}

/**
 * The mouth for each tick of a clip. cues: { duration, phones: [{ p, t0, t1 }] }.
 * o: { fps (12), lead (seconds the mouth runs ahead of the sound, 0.04) }
 * Returns { fps, ticks: [name | null], beats: [0 | 1] }; beats marks the longest vowel of each word, for a small nod.
 */
export function mouthTrack(cues, { fps = 12, lead = 0.04 } = {}) {
  const S = spans(cues.phones), n = Math.ceil((cues.duration + lead) * fps) + 1, ticks = Array(n).fill(null), own = Array(n).fill(0);
  const at = (t) => Math.max(0, Math.min(n - 1, Math.floor((t - lead) * fps + 1e-9)));
  // 1. by how much of the tick each sound fills, weighted by how much it shows
  for (let i = 0; i < n; i++) {
    const a = i / fps + lead, b = a + 1 / fps; let best = 0;
    for (const s of S) { const ov = Math.min(b, s.t1) - Math.max(a, s.t0); if (ov <= 0.012) continue; const v = ov * RANK[s.m]; if (v > best) { best = v; ticks[i] = s.m; own[i] = RANK[s.m]; } }
  }
  // 2. sounds the eye misses when they are skipped get one tick, at their middle, unless something stronger has it
  const must = S.filter((s) => s.dip || RANK[s.m] >= 2.6).sort((a, b) => (b.dip ? 3.5 : RANK[b.m]) - (a.dip ? 3.5 : RANK[a.m])), held = new Set();
  for (const s of must) {
    const i0 = at(s.t0), i1 = at(s.t1 - 1e-6); let seen = false;
    for (let i = i0; i <= i1; i++) if (ticks[i] === s.m && !held.has(i)) { held.add(i); seen = true; break; }
    if (seen) continue;
    const c = at((s.t0 + s.t1) / 2);
    for (const i of [c, i0, i1]) if (!held.has(i)) { ticks[i] = s.m; own[i] = RANK[s.m]; held.add(i); break; }
  }
  // 3. short breaks don't snap back to rest: the last mouth eases, and the next one starts from it
  for (let i = 0; i < n; i++) if (ticks[i] === null) {
    let j = i; while (j < n && ticks[j] === null) j++;
    if (i > 0 && j < n && (j - i) / fps <= REST_GAP) for (let k = i; k < j; k++) ticks[k] = DIP[ticks[i - 1]];
    i = j;
  }
  const beats = Array(n).fill(0), VOWELS = new Set(["open", "round", "mid", "wide"]);
  for (const w of cues.words ?? [{ t0: 0, t1: cues.duration }]) {
    let v = null; for (const s of S) if (!s.dip && VOWELS.has(s.m) && s.t0 >= w.t0 - 1e-3 && s.t1 <= w.t1 + 1e-3 && (!v || s.t1 - s.t0 > v.t1 - v.t0)) v = s;
    if (v) for (let i = at(v.t0), e = Math.max(at(v.t0) + 1, at(v.t1 - 1e-6)); i <= e && i < n; i++) beats[i] = 1;
  }
  return { fps, ticks, beats };
}
/** the mouth at a time in the clip (null = at rest: the expression's own mouth) */
export function mouthAt(track, seconds) { return seconds < 0 ? null : track.ticks[Math.floor(seconds * track.fps + 1e-6)] ?? null; }
