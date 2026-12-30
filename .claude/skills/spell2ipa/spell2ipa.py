#!/usr/bin/env python3
"""
spell2ipa.py: first-pass spelling -> IPA converter for the dialect.

Pinned to orthography.md v4.6 (Dimples spelling; `a` = /ɐ/, `aa` = /ɑ/) and the
stress default of phonology.md v4.22 §3.3. Deterministic, not phonetically exact: it
is a drafter whose output a human reviews. Known, deliberate divergences are
documented in SKILL.md.

Pipeline:
  1. NFC-normalize; note interpuncts, then drop them.
  2. Peel the acute off vowels and glides into a side channel; keep the ogonek,
     the diaeresis of oö and the dot of ṙ attached to the letter.
  3. Maximal-munch tokenize against an ordered grapheme list.
  4. Resolve s-voicing, gemination, cluster r, kw, final kh, syllabic appendix.
  5. Read the acutes by position (orthography.md §3.7) and place pitch and stress.

  python spell2ipa.py WORD ...     convert words
  python spell2ipa.py --check      compare with every dictionary headword's IPA
"""

import re
import sys
import unicodedata
from pathlib import Path

ACUTE, OGONEK, TILDE = "\u0301", "\u0328", "\u0303"
SYLL = "\u0329"
VOWEL_BASES = set("aeiou")            # y and w are consonants in this orthography
VOICELESS = set("ptkʔθʃ")             # for s-adjacency voicing
IPA_VOWELS = set("ɐɑɛɪioeɨ")
BREAK = "·"                           # interpunct: blocks digraphs across it

# --- Ordered multigraph table: longest first. (grapheme, ipa) -------------
MULTI = [
    ("iiy", "iː"), ("iyi", "i.i"), ("iie", "iɛ"),
    ("ryuu", "ɾʲɨː"), ("quu", "kʷɨː"), ("cqu", "kʷː"), ("kkw", "kʷː"),
    ("rh", "ɾ̥"), ("nh", "n̥"), ("mh", "m̥"),
    ("sh", "ʃ"), ("th", "θ"), ("dh", "ð"), ("ts", "ts"), ("qu", "kʷ"),
    ("aą", "ɑ̃ː"), ("eą", "ɛ̃ː"), ("ių", "ɪ̃ː"), ("oų", "õː"),
    ("aa", "ɑ"), ("uu", "ɨː"), ("ea", "ɛː"), ("iu", "ɪː"), ("ou", "oː"),
    ("ei", "ei"), ("oö", "oe"), ("iį", "ĩ"), ("ii", "i"),
]
# --- Single graphemes ------------------------------------------------------
SINGLE = {
    "r": "ɾ", "ṙ": "ɻ", "x": "ʔ", "y": "j", "w": "w", "s": "z",
    "b": "b", "h": "h", "k": "k", "l": "l", "m": "m", "n": "n",
    "p": "p", "t": "t",
    "i": "ɪ", "e": "ɛ", "a": "ɐ", "o": "o",
    "ą": "ɐ̃", "ę": "ɛ̃", "į": "ĩ", "ǫ": "õ",
    "y" + OGONEK: "j̃", "w" + OGONEK: "w̃",
}
CONSONANT_LETTERS = set("bhklmnpqrstwxyṙ")


def _peel(s):
    """-> (letters, set of indices that carry an acute)."""
    groups = []
    for ch in unicodedata.normalize("NFD", s):
        if unicodedata.combining(ch) and groups:
            groups[-1].append(ch)
        else:
            groups.append([ch])
    letters, acute = [], set()
    for base, *marks in groups:
        if ACUTE in marks:
            acute.add(len(letters))
            marks.remove(ACUTE)
            if base == "r" and not marks:     # ŕ is ṙ; the acute replaces the dot (§2.6)
                marks.append("\u0307")
        letters.append(unicodedata.normalize("NFC", base + "".join(marks)))
    return letters, acute


def _tokenize(letters, acute):
    """Greedy longest-match into [grapheme, ipa, start, end]."""
    toks, i, n = [], 0, len(letters)
    while i < n:
        if letters[i] == BREAK:
            i += 1
            continue
        # kw is /kʷ/ only before a vowel; word-final w is an appendix nucleus
        if (letters[i] == "k" and letters[i + 1:i + 2] == ["w"]
                and i + 2 < n and letters[i + 2][0] in VOWEL_BASES):
            toks.append(["kw", "kʷ", i, i + 2]); i += 2
            continue
        for graph, ipa in MULTI:
            j = i + len(graph)
            if "".join(letters[i:j]) != graph:
                continue
            # a stressed /e.a/ hiatus is written eá: an acute on the second
            # letter of a word-final oral `ea` that no other acute precedes
            if graph == "ea" and j == n and i + 1 in acute and len(acute) == 1:
                continue
            # e + aa, not ea + a (eáa)
            if graph == "ea" and letters[j:j + 1] == ["a"]:
                continue
            # e + ii, not ei + i (réii)
            if graph == "ei" and letters[j:j + 1] in (["i"], ["į"]):
                continue
            toks.append([graph, ipa, i, j]); i = j
            break
        else:
            u = letters[i]
            if letters[i + 1:i + 2] == [u] and u in CONSONANT_LETTERS:
                base = "s" if u == "s" else SINGLE.get(u, u)
                toks.append([u + u, base + "ː", i, i + 2]); i += 2
            else:
                toks.append([u, SINGLE.get(u, u), i, i + 1]); i += 1
    return toks


def _is_vowel(ipa):
    return any(c in IPA_VOWELS for c in unicodedata.normalize("NFD", ipa))


def _add_pitch(ipa):
    d = unicodedata.normalize("NFD", ipa)
    for k, c in enumerate(d):
        if c in IPA_VOWELS or c in "wjn":
            return d[:k + 1] + ACUTE + d[k + 1:]
    return ipa


def convert(word, mark_stress=True):
    letters, acute = _peel(unicodedata.normalize("NFC", word).lower().strip("-"))
    toks = _tokenize(letters, acute)
    n = len(toks)
    for t in range(n):
        graph, ipa, a, b = toks[t]
        prev = toks[t - 1][1] if t else ""
        nxt = toks[t + 1][1] if t + 1 < n else ""
        if graph == "s":            # [s] next to a voiceless consonant (§2.2)
            ipa = "s" if (prev[-1:] in VOICELESS and prev) or (nxt[:1] in VOICELESS and nxt) else "z"
        elif graph == "r":          # a cluster r is /ɻ/ (§2.6)
            if (prev and not _is_vowel(prev)) or (nxt and not _is_vowel(nxt)):
                ipa = "ɻ"
        if graph in ("r", "ṙ") and not _is_vowel(prev) and not _is_vowel(nxt):
            ipa = "ɻ" + SYLL        # between consonants [Provisional]
        elif graph in ("m", "n", "mm") and prev and not _is_vowel(prev) \
                and "ɻ" not in prev and not _is_vowel(nxt) and a not in acute:
            ipa = ipa[0] + SYLL + ipa[1:]   # stranded nasal
        elif graph in ("y", "w"):
            if prev and TILDE in unicodedata.normalize("NFD", prev):
                ipa += TILDE        # predictable nasal glide (§3.6)
            elif t == n - 1 and prev and not _is_vowel(prev):
                ipa += SYLL         # appendix (§2.5)
        elif graph == "n" and a in acute:
            ipa += SYLL             # ń: syllabic, not stressed (§2.5)
            acute.discard(a)
        toks[t][1] = ipa

    vowels = [t for t in range(n) if _is_vowel(toks[t][1])]
    marked = [t for t in range(n) if any(k in acute for k in range(toks[t][2], toks[t][3]))]
    # The final vowel run: back from the last vowel, through w j ɻ h ʔ (§3.3).
    run = []
    if vowels:
        t = vowels[-1]
        while t >= 0 and (t in vowels or toks[t][0] in ("w", "y", "ṙ", "h", "x")):
            if t in vowels:
                run.insert(0, t)
            t -= 1
    if len(marked) >= 2:
        pitch, stress = marked[:-1], marked[-1]
    elif marked and (marked[0] in run or marked[0] not in vowels):
        pitch, stress = [], marked[0]
    else:
        pitch, stress = marked, (vowels[-1] if vowels else None)
    if stress is None:              # no full vowel: which consonant is Open (§5.3)
        syl = [t for t in range(n) if SYLL in toks[t][1]]
        stress = syl[0] if syl else None

    out = [_add_pitch(tok[1]) if t in pitch else tok[1] for t, tok in enumerate(toks)]
    if mark_stress and stress is not None:
        ins = stress
        while ins > 0 and not _is_vowel(toks[ins - 1][1]) and SYLL not in toks[ins - 1][1]:
            ins -= 1
        # keep only the last consonant of a medial cluster with the stressed vowel
        if ins > 0 and stress - ins > 1:
            ins = stress - 1
        out.insert(ins, "ˈ")
    return "/" + unicodedata.normalize("NFC", "".join(out)) + "/"


def _segments(ipa):
    """IPA without stress, pitch, syllable dots and other notation the check ignores."""
    d = unicodedata.normalize("NFD", ipa).replace(ACUTE, "")
    return re.sub(r"[ˈˌ./ʰ\s]", "", d).replace("ɨː", "ɪː").replace("eː", "ɛː")


def check(path):
    text = path.read_text(encoding="utf-8").split("## 5. Changelog")[0]
    ok = total = 0
    for entry in re.split(r"(?m)^### ", text.split("## 4. Entries")[1])[1:]:
        head = entry.split("\n")[0].strip()
        m = re.search(r"\*\*IPA:\*\*\s*/([^/]+)/", entry)
        if not m:
            continue
        total += 1
        got = convert(re.sub(r"\s*\(.*\)$", "", head).replace(" ", ""))
        if _segments(got) == _segments(m.group(1)):
            ok += 1
        else:
            print(f"{head}\tdictionary /{m.group(1)}/\tconverter {got}")
    print(f"{ok}/{total} headwords agree on segments")


if __name__ == "__main__":
    # The Windows console defaults to cp1252 and can't print IPA.
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except (AttributeError, ValueError):
        pass
    if sys.argv[1:] == ["--check"]:
        check(Path(__file__).resolve().parents[3] / "docs/dictionary/dictionary.md")
    else:
        for w in sys.argv[1:]:
            print(f"{w}\t{convert(w)}")
