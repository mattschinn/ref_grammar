"""Place known sounds in a recording (forced alignment). Used by build.py.

Grown from the character lab's pipeline/align_words.py, which times single pilot words.
The method is the same: a recogniser (wav2vec2, espeak IPA) gives the order and rough
centres, then a second pass picks the boundaries by what each kind of sound looks like.
What this copy adds, because lessons are sentences in many voices:

- /ɐ θ l ŋ u/ and syllabic consonants, which the pilot words didn't have;
- a pause allowed between words;
- expected lengths scaled to the speaker's tempo, so a drawn-out "Uuu!" isn't a mistake;
- several readings of one clip, scored against each other;
- pitch up to 440 Hz, for children.

A stop's segment includes its silent closure (the lips are shut then). A word-initial
closure can't be heard, so it gets about 70 ms before the burst: an assumption.
"""
import glob, json, math, unicodedata
from pathlib import Path

import numpy as np
from scipy.fft import dct

VERSION = 1            # raise it when a change here should re-time every clip
MODEL = "facebook/wav2vec2-lv-60-espeak-cv-ft"
SR, HOP = 16000, 0.005
SYLLABIC, VOICELESS = "\u0329", "\u0325"


def tokenise(ipa):
    """'hiɐ noˈbɛʔ' -> (['h','i','ɐ','n','o','b','ɛ','ʔ'], [0, 3]): sounds, and where each word starts."""
    out, words = [], []
    for w in unicodedata.normalize("NFD", ipa).split():
        words.append(len(out))
        for ch in w:
            if ch in "ˈˌ.·/\u0301\u0361\u035c":      # stress, syllable breaks, pitch, tie bars
                continue
            if unicodedata.combining(ch) or ch in "ʷʰʲː":
                if len(out) == words[-1]:
                    raise ValueError(f"mark {ch!r} with no letter before it in {ipa!r}")
                out[-1] += ch
            else:
                out.append("ɡ" if ch == "g" else ch)
    return out, words


def base(p):
    return unicodedata.normalize("NFD", p)[0]


# Nearest symbols in the recogniser's vocabulary: the first few are exact, the rest are
# what an English-heavy model tends to hear instead.
CANDIDATES = {
    "o": ["o", "oː", "oʊ", "ɔ", "o̞", "əʊ", "ɔː", "ʊ", "ou5", "uː"], "ɛ": ["ɛ", "e", "e̞", "eː", "ɛː", "eɪ", "æ", "ə", "ʌ"],
    "i": ["i", "iː", "ɪ", "i.", "i5"], "ɪ": ["ɪ", "ᵻ", "i", "ɨ", "e", "ʉ", "ə", "ʌ"], "ɨ": ["ɨ", "ᵻ", "ɪ", "ə", "ʉ"],
    "æ": ["æ", "a", "æː", "ɛ", "ɐ"], "e": ["e", "eː", "e̞", "eɪ", "ɛ", "ɛː"],
    "ɑ": ["ɑː", "ɑ", "a", "aː", "ɔ", "ɐ", "ʌ", "ɒ", "aʊ", "ɑ5"], "ɐ": ["ɐ", "a", "ʌ", "ə", "ɑ", "aː", "ɑː", "ɑ5", "æ"],
    "u": ["u", "uː", "ʊ", "ʉ", "u5"], "ə": ["ə", "ʌ", "ɐ"], "ɔ": ["ɔ", "ɔː", "o"], "œ": ["œ", "oe", "ø"],
    "p": ["p", "pː", "ph", "pʰ", "b"], "b": ["b", "bː", "β", "v", "d", "p"], "t": ["t", "tː", "th", "t̪", "tʰ", "d"], "d": ["d", "ɾ", "t"],
    "k": ["k", "kː", "kh", "kʰ", "ɡ"], "ɡ": ["ɡ", "k"], "m": ["m", "mʲ", "m̩"], "n": ["n", "nʲ", "ɲ", "n̩"], "ŋ": ["ŋ", "n", "ŋɡ"],
    "s": ["s", "s̪", "ʃ", "sʲ", "ʂ", "s.", "z"], "z": ["z", "s"], "ʃ": ["ʃ", "s", "ʂ"], "h": ["h", "x", "ħ", "xh"],
    "θ": ["θ", "ð", "s", "f", "t̪", "z", "t"], "ð": ["ð", "θ", "d", "z"], "l": ["l", "ɫ", "əl", "ʊ", "w"],
    "w": ["w", "ʊ", "u", "uː", "ʋ", "ʊə"], "j": ["j", "ɪ", "i", "eɪ"], "ɾ": ["ɾ", "r", "d", "ɹ", "ɻ"],
    "ɻ": ["ɹ", "ɻ", "r", "w", "ɚ"], "ʔ": ["ʔ", "t"],
}
VOWELS = set("oɛeiɪæɑɐɨuəɔœ")

_model = _vocab = None


def recognise(x):
    """(frames, vocab) log-probabilities every 20 ms. Loads the model on first use."""
    global _model, _vocab
    import torch
    if _model is None:
        from huggingface_hub import constants, snapshot_download
        have = glob.glob(str(Path(constants.HF_HUB_CACHE) / ("models--" + MODEL.replace("/", "--")) / "snapshots" / "*" / "pytorch_model.bin"))
        snap = Path(snapshot_download(MODEL, allow_patterns=["*.json", "*.bin"], local_files_only=bool(have)))
        _vocab = json.loads((snap / "vocab.json").read_text(encoding="utf-8"))
        from transformers import Wav2Vec2ForCTC
        _model = Wav2Vec2ForCTC.from_pretrained(str(snap)).eval()
    v = (x - x.mean()) / (x.std() + 1e-7)
    with torch.no_grad():
        return torch.log_softmax(_model(torch.tensor(v[None], dtype=torch.float32)).logits[0], -1).numpy()


def ctc(lp, phones):
    """Viterbi through blank/sound/blank/…: centre times, peak posteriors, and the score per frame."""
    T = len(lp)
    unknown = [p for p in phones if base(p) not in CANDIDATES]
    if unknown:
        raise ValueError("no recogniser symbols listed for " + " ".join(unknown) + " (CANDIDATES in align.py)")
    # Floored, so a sound the model never hears can't distort the rest.
    em = np.maximum(np.stack([lp[:, [_vocab[c] for c in CANDIDATES[base(p)] if c in _vocab]].max(1) for p in phones], 1), -9.0)
    S = 2 * len(phones) + 1
    e = np.empty((T, S)); e[:, 0::2] = np.maximum(lp[:, _vocab["<pad>"]], -9.0)[:, None]; e[:, 1::2] = em
    d = np.full((T, S), -np.inf); bp = np.zeros((T, S), int)
    d[0, 0], d[0, 1] = e[0, 0], e[0, 1]
    # from the same state, the one before, or (between different sounds) over the blank
    over = np.array([s > 1 and s % 2 == 1 and phones[s//2] != phones[s//2 - 1] for s in range(S)])
    at, ninf = np.arange(S), -np.inf
    for t in range(1, T):
        q = d[t-1]
        opts = np.stack([q, np.r_[ninf, q[:-1]], np.where(over, np.r_[ninf, ninf, q[:-2]], ninf)])
        k = opts.argmax(0)
        d[t], bp[t] = opts[k, at] + e[t], at - k
    s = S - 1 if d[-1, -1] >= d[-1, -2] else S - 2
    score = float(d[-1, s]) / T
    if not np.isfinite(score):
        raise ValueError(f"{len(phones)} sounds don't fit in {T * .02:.2f} s")
    path = [s]
    for t in range(T - 1, 0, -1):
        s = bp[t, s]; path.append(s)
    path = np.array(path[::-1])
    centres, peaks = [], []
    for i in range(len(phones)):
        fr = np.flatnonzero(path == 2*i + 1); w = np.exp(em[fr, i])
        centres.append(float((fr * w).sum() / w.sum()) * 0.02 + 0.0125); peaks.append(float(w.max()))
    return centres, peaks, score


def features(x):
    """Per 5 ms: loudness in bands (dB below the clip's peak), voicing, cepstrum."""
    n, win = int(len(x) / SR / HOP), 320
    pad = np.pad(x, 400); h = np.hanning(192); spec, voic = [], []
    for i in range(n):
        c = 400 + int((i + .5) * HOP * SR)
        spec.append(np.abs(np.fft.rfft(pad[c-96:c+96] * h, 512)) ** 2 + 1e-12)
        w = pad[c-win:c+win]; w = w - w.mean()
        ac = np.correlate(w, w, "full")[len(w)-1:]
        voic.append(ac[36:230].max() / (ac[0] + 1e-9) if ac[0] > 1e-9 else 0)   # 70-440 Hz
    P = np.array(spec); f = np.fft.rfftfreq(512, 1/SR)
    band = lambda a, b: 10*np.log10(P[:, (f >= a) & (f < b)].sum(1) + 1e-12)
    L, M, H = band(60, 8000), band(900, 8000), band(4000, 8000)
    ref = np.percentile(L, 97); floor = max(np.percentile(L, 5) - ref, -60)
    mel = np.linspace(0, 2595*np.log10(1 + 8000/700), 26); hz = 700*(10**(mel/2595) - 1)
    fb = np.stack([np.interp(f, [hz[k], hz[k+1], hz[k+2]], [0, 1, 0]) for k in range(24)])
    C = dct(np.maximum(10*np.log10(P @ fb.T + 1e-12) - ref, floor - 8), norm="ortho", axis=1)[:, :12] / 30.0
    return {"n": n, "L": L - ref, "M": M - np.percentile(M, 97), "tilt": H - band(60, 1500), "v": np.clip(np.array(voic), 0, 1), "floor": floor, "C": C}


def ramp(x, lo, hi):
    return np.clip((x - lo) / (hi - lo), 0, 1.5)


def state_costs(F):
    """Cost per frame of each kind of sound (0 = looks right)."""
    L, M, v, tilt, fl = F["L"], F["M"], F["v"], F["tilt"], F["floor"]
    hiss = ramp(tilt, -4, 8) * (L > fl + 10)
    unv = ramp(-v, -.75, -.35)
    q = max(fl + 9, -38)       # decaying tails stay well above the noise floor, so "quiet" is relative to both
    return {
        "sil": 3.0*ramp(L, q, q + 16),
        "vow": 1.6*ramp(-L, 13, 27) + 1.5*hiss + .5*unv,
        "nas": 1.2*ramp(-L, 20, 32) + 1.5*hiss + .7*unv + 1.3*ramp(M, -13, -3),
        "app": 1.2*ramp(-L, 20, 34) + 1.2*hiss + .2*unv + .5*ramp(M, -8, 0),
        "tap": .8*ramp(-L, 22, 36) + 1.0*hiss + .8*ramp(M, -12, -2),
        "clo": 1.8*ramp(L, q + 2, q + 16) + .8*ramp(M, -30, -16),
        "vcl": 1.0*ramp(L, -12, -2) + 1.8*ramp(M, -24, -10),
        "rel": 1.0*ramp(-L, 28, 42) + 1.3*ramp(v, .5, .9)*(L > -20) + 2.0*ramp(L, -11, -4),
        "fri": 1.6*ramp(-tilt, -6, 6) + 1.0*ramp(-L, 28, 42),
        "asp": .9*ramp(-L, 34, 46) + 1.0*ramp(L, -14, -4) + .4*ramp(v, .75, 1) + .8*ramp(tilt, 6, 14),
    }


PAUSE = 2.0            # what a pause between words costs; without one, the words run on

def plan(phones, words):
    """The pieces to look for: (sound index or None, kind, expected s, spread, cost of leaving it out or None)."""
    S, last = [(None, "sil", .15, .9, None)], len(phones) - 1
    for i, p in enumerate(phones):
        if i and i in words: S.append((None, "sil", .15, .9, 0.0))
        b, lng = base(p), "ː" in p
        if b in VOWELS:                       S.append((i, "vow", (.19 if lng else .115) * (1.25 if i == last else 1), .45, None))
        elif VOICELESS in p or b == "h":      S.append((i, "asp", .08, .45, None))
        elif b in "mnŋ":                      S.append((i, "nas", .15 if lng or SYLLABIC in p else .07, .45, None))
        elif b in "wjɻl":                     S.append((i, "app", .14 if lng or SYLLABIC in p else .07, .45, None))
        elif b == "ɾ":                        S.append((i, "app" if SYLLABIC in p else "tap", .1 if SYLLABIC in p else .035, .4, None))
        elif b in "szʃ":                      S.append((i, "fri", .27 if lng else .13, .45, None))
        elif b in "θð":                       S.append((i, "asp", .1, .45, None))
        elif b == "ʔ":                        S.append((i, "clo", .08, .25, None))
        elif b in "bdɡ":
            S += [(i, "clo" if i == 0 else "vcl", .07, .25 if i == 0 else .4, None), (i, "rel", .012, .5, 1.0)]
        else:                                 # p t k. At the edges the closure is silent on both sides, so only the expectation sizes it.
            S += [(i, "clo", .15 if lng else .07, .2 if i in (0, last) else .5, None),
                  (i, "rel", .045, .6, 1.0 if i == last or base(phones[i+1]) in "sθ" else None)]
    return S + [(None, "sil", .15, .9, None)]


def segment(F, phones, words, centres, tempo):
    """Semi-Markov Viterbi over plan(). Returns [(t0, t1, mean cost)] per sound."""
    n, S, cost, C = F["n"], plan(phones, words), state_costs(F), F["C"]
    c1, c2 = np.vstack([np.zeros(12), np.cumsum(C, 0)]), np.r_[0, np.cumsum((C**2).sum(1))]
    a, b = np.arange(n+1)[:, None], np.arange(n+1)[None, :]
    N = np.maximum(b - a, 1); valid = b > a
    spread = np.maximum(c2[b] - c2[a] - ((c1[None] - c1[:, None])**2).sum(2) / N, 0)
    best = np.full((len(S)+1, n+1), np.inf); best[0, 0] = 0
    back = np.zeros((len(S)+1, n+1), int)
    for k, (i, kind, dur, sd, skip) in enumerate(S):
        cum = np.r_[0, np.cumsum(cost[kind])]
        g = cum[b] - cum[a] + spread
        if kind != "sil":
            g = g + 1.25 * (np.log(N*HOP / (dur * (tempo if kind in ("vow", "nas", "app", "fri") else 1))) / sd)**2
        elif i is None and skip is not None:
            g = g + PAUSE
        if i is not None and base(phones[i]) != "ʔ":     # the recogniser's centre should fall inside its sound (for a stop, near the release)
            c = centres[i] / HOP
            if sum(s[0] == i for s in S) == 1: miss = np.maximum(np.maximum(a - c, c - b), 0) * HOP
            elif kind == "rel":                miss = np.maximum(a - c - .03/HOP, 0)*HOP + np.maximum(c - b - .02/HOP, 0)*HOP
            else:                              miss = np.maximum(a - c, 0) * HOP
            g = g + np.minimum(miss / .01, 15)
        tot = best[k][:, None] + np.where(valid, g, np.inf)
        back[k+1] = tot.argmin(0); best[k+1] = tot.min(0)
        if skip is not None:
            out = best[k] + skip < best[k+1]
            best[k+1][out] = best[k][out] + skip; back[k+1][out] = np.flatnonzero(out)
    e, segs = n, []
    for k in range(len(S), 0, -1):
        s = back[k][e]; segs.append((S[k-1][0], S[k-1][1], s, e)); e = s
    res = []
    for i in range(len(phones)):
        mine = [s for s in segs if s[0] == i and s[3] > s[2]]
        lo, hi = min(s[2] for s in mine), max(s[3] for s in mine)
        res.append((lo*HOP, hi*HOP, float(sum(cost[s[1]][s[2]:s[3]].sum() for s in mine) / (hi - lo))))
    return res


def implausible(phones, segs, tempo):
    """Lengths no speaker would produce: the alignment is probably wrong there."""
    bad = []
    for i, (p, (t0, t1, _)) in enumerate(zip(phones, segs)):
        b, d = base(p), t1 - t0
        lo = .015 if b == "ɾ" else .025 if b in "nŋmwjɻlbʔhθ" else .035
        hi = (.45 if "ː" in p or SYLLABIC in p else .36 if b in VOWELS else .27) * max(1, tempo) + .1 * (i == len(phones) - 1)
        if not lo - 1e-6 <= d <= hi: bad.append(f"{p} {d*1000:.0f} ms")
    return bad


def align(x, readings):
    """x: 16 kHz mono. readings: IPA strings. Returns the best reading's
    {ipa, words, phones: [[sound, t0, t1, conf]], conf, bad, scores}."""
    lp, tried = recognise(x), []
    problem = None
    for ipa in readings:
        phones, words = tokenise(ipa)
        try: tried.append((ctc(lp, phones), ipa, phones, words))
        except ValueError as e: problem = e
    if not tried: raise problem
    (centres, peaks, _), ipa, phones, words = max(tried, key=lambda t: t[0][2])
    F = features(x)
    # tempo: how long the voice lasts against how long these sounds usually take
    loud = np.flatnonzero(F["L"] > max(F["floor"] + 12, -30))
    usual = sum(s[2] for s in plan(phones, words) if s[0] is not None)
    tempo = float(np.clip((loud[-1] - loud[0] + 1) * HOP / usual, .75, 3.5)) if len(loud) else 1
    segs = segment(F, phones, words, centres, tempo)
    # How sure: half from the recogniser's peak score, half from the acoustic fit. A ranking
    # aid, not a probability. A ʔ is silence, so only the fit counts.
    out = []
    for p, (t0, t1, c), pk in zip(phones, segs, peaks):
        fit = math.exp(-1.5 * c)
        out.append([p, t0, t1, fit if base(p) == "ʔ" else .5 * pk + .5 * fit])
    return {"ipa": ipa, "words": words, "phones": out, "conf": float(np.mean([p[3] for p in out])),
            "bad": implausible(phones, segs, tempo), "scores": {t[1]: round(t[0][2], 3) for t in tried}}


def pulses(x):
    """A laugh: the mouth opens on each burst of sound."""
    L = features(x)["L"]
    L = np.convolve(np.pad(L, 3, "edge"), np.ones(7) / 7, "valid")
    env = np.convolve(np.pad(L, 40, "edge"), np.ones(81) / 81, "valid")
    on = np.r_[False, (L > -20) & (L > env), False]
    a, b = np.flatnonzero(on[1:] & ~on[:-1]), np.flatnonzero(on[:-1] & ~on[1:])
    return [["ɑ", s * HOP, e * HOP, 1.0] for s, e in zip(a, b) if (e - s) * HOP >= .04]
