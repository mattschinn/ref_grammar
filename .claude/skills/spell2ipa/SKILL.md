---
name: spell2ipa
description: Draft a broad phonemic IPA transcription from a dialect-spelled conlang word using the deterministic spell2ipa.py converter. Use when the user asks to convert or transcribe a spelling to IPA. Also invoked from the dictionary-updater workflow.
---

# Spelling → IPA (first-pass drafter)

**Version:** v0.3 (December 2026)
**Companion implementation:** `spell2ipa.py`
**Pinned to:** `orthography.md` v4.6 and the stress default of `phonology.md` v4.22 §3.3.

A deterministic single-pass converter that turns a dialect-spelled word into a broad IPA transcription. It is a *drafter*, not an oracle: a human reads and corrects the output. It knows only the letters in front of it. It does not consult the lexicon, segment morphemes, or model phonetic detail. The reverse direction (IPA → spelling) is out of scope.

---

## Running it

System `python` is a broken stub on this machine; use Anaconda:

```
& "C:\Users\schin\anaconda3\python.exe" .claude/skills/spell2ipa/spell2ipa.py báiį thráaweii
& "C:\Users\schin\anaconda3\python.exe" .claude/skills/spell2ipa/spell2ipa.py --check
```

`--check` converts every dictionary headword that has IPA and lists those whose segments differ (stress, pitch and syllable dots are ignored). Run it after any change to the tables. Importable as `from spell2ipa import convert`.

## What it does

1. **Normalize**, and let an interpunct block digraphs across it (*béo·ó*).
2. **Set the acutes aside.** Ogonek, the `ö` of `oö` and the dot of `ṙ` stay on their letters.
3. **Tokenize** by longest match. The tables in the code (`MULTI`, `SINGLE`) are the source of truth and mirror `orthography.md` §2–3.
4. **Resolve context:**
   - `s` is [s] next to a voiceless consonant, otherwise [z]; doubled `ss` is /sː/.
   - Any doubled consonant is a geminate.
   - `r` in a cluster is /ɻ/; `r` or `ṙ` between consonants is syllabic /ɻ̩/ **[Provisional]**.
   - `kw` is /kʷ/ before a vowel; word-final `w`, `y` after a consonant is syllabic. A nasal stranded after a consonant is syllabic.
   - `ŕ` is `ṙ` with an acute.
   - `ń` is a syllabic /n̩/, not a stressed one (*hóhońt*).
   - `e` + `ii` wins over `ei` + `i` (*réii*), and `e` + `aa` over `ea` + `a` (*eáa*, *eaá*).
   - A final `eá` is the hiatus /ɛ.ˈɐ/, not /ɛː/.
5. **Read the acutes by position** (`orthography.md` §3.7): two acutes are pitch, then stress; one in the final vowel run is stress; one before it is taken as pitch, although §3.7 now reads it as pitch and stress together (*rímmii*), because the wider dictionary has not been respelt. With no stress written, the last vowel is stressed.

## Known divergences

`--check` on 2026-12-30: 129 of 168 headwords agree on segments. Most of the rest fall under these heads:

- **Final `s`** comes out [z]. The spelling does not record final voicing, and many dictionary words have [s].
- **Cluster `r`** comes out /ɻ/ (`orthography.md` §2.6), where the dictionary transcribes /ɾ/ in *baarziį*, *éaskrií*, *rékriiá*, *ṙikriux*. A dictionary-side inconsistency.
- **Vowel length and `i` / `ii`** differ in a few entries whose spelling does not show what the IPA has (*piquo*, *ossii*, *osquihii*, *hitsn*, *pikwp*).
- **`iu`** is phonemic /ɪː/; the dictionary sometimes writes /ɨː/. The check treats them as equal, and /eː/ as /ɛː/.
- **Medial syllabic `w`** and **expressive words** (*skwkw*, *riprprp*) are not modeled.
- **`uu`** comes out /ɨː/, its usual value; the exclamation *uu* is [uː]. Other bare `u` passes through unchanged (*reus*).
- **Verb frames** with an acute before the final vowel run (*rímmase*) come out with pitch there and stress on the last vowel.

## Changelog

### 2026-12-30

`ą` is /ɐ̃/; `uu` is /ɨː/; `ryuu` is /ɾʲɨː/ (*ryuus*).

### 2026-12-29 — v0.3

`aa` is /ɑ/ and `aą` /ɑ̃ː/, replacing `au` and `aų` (`orthography.md` v4.3). `ŕ` added. `eáa` splits as `e` + `aa`.

### 2026-12-29 — v0.2

Moved to the Dimples spelling (`orthography.md` v4.0), which the converter had not followed: `ṙ rh nh mh sh th dh x ea oö` and one nasal mark. `a` is /ɐ/, and `æ` is gone (v4.1). Acutes are read by position, so the grave and circumflex go. `--check` added. The open decisions of v0.1 are closed by the orthography: final `s` voicing is unwritten, `rh` is /ɾ̥/, `ę` is /ɛ̃/, and `oe` is hiatus against `oö`.

### 2026-06-20 — v0.1

Initial draft. Spelling → IPA only. Grapheme tables and overlay finalized with user sign-off; `ts` adopted as a digraph, `iu` set to phonemic /ɪː/, stress emitted finally, hiatus coverage left as-is. Validation against 59 dictionary headwords (44/57 segmental after documented divergences). Refinements surfaced during validation and folded in: voiceless-adjacency clause for `s`; general doubled-consonant gemination (`mm`, `ww`); contextual `kw`; `tt` → /ʔ/; nasalized `ii` digraph; nasal-glide assimilation. Three open decisions logged.
