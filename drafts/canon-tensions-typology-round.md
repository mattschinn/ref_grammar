# Canon Tensions — Typology-Brief Round (2026-07-02)

Five inconsistencies between canonical documents (or between canon and load-bearing drafts) surfaced while writing the typology briefs (`planning/typology/`, briefs 01–14). Recorded here for author ruling; **nothing has been changed in the canonical docs**. Each item names the conflict, where it lives, and what a ruling touches. When ruled, apply the fix per the usual cross-document propagation procedure and archive this file with a date prefix.

---

## 1. *ponś* vs. *pons* — the existential's form and final-consonant voicing

Three documents disagree about the existential particle:

- `dictionary.md` (headword **ponś**, IPA /ˈpons/): "final /s/ voiceless, written `ś`."
- `language_reference.md` §4 writes ***pons*** throughout (and E019's context).
- `phonology.md` §5.6 (the *upon-us* reduction, pending formalization) describes "**/s/ → /z/ adjacent to /n/**" — i.e. final voicing, matching neither spelling's stated IPA.

**Ruling needed:** one surface form (voiced /z/ → spelled *s*, or voiceless /s/ → spelled *ś*, per the `s`/`ś` convention of `orthography.md` §2.2). **Propagates to:** whichever two documents lose; E019 in `examples.md`; the §5.6 formalization when it happens.

## 2. *ǫ* vs. *ǫıĩ* — stale lexicon flag and wrong citation form for "own"

- `verbal-system.md` §13.4 cites "***ǫıĩ*** 'own' for neutral mere-having `[Lexicon: rib, ǫıĩ not yet entered]`".
- But `dictionary.md` **has both entered**: *ǫ* /ˈõ/ "to own; to have" and *rib* /ˈɾɪb/ "to give (deliberately)" — the flag is stale on both counts.
- And `verbal-system.md` §4.2's own concord table shows ***ǫıĩ* is the PROG-shaped concord form of *ǫ*** (Ṽ nasal-vowel class: *ǫ* → PROG *ǫıĩ*, PRET *ǫnn*) — so §13.4 cites an inflected form as if it were the lemma.

**Ruling needed:** confirm *ǫ* as citation form; fix §13.4's citation and remove the stale flag. Also worth a sentence on how lexical *ǫ* "own/have" coexists with §13's "the language has no everyday verb *have*" claim (register? legal ownership? emphasis?) — the dictionary gloss "to have" currently sits oddly beside it. **Propagates to:** `verbal-system.md` §13 (+ versioning note); possibly the *ǫ* dictionary entry's gloss/notes.

## 3. *-wþ* vs. *oþw* — one *with*-morpheme or two?

- TX#2 (`drafts/translation_exercise_2/0615_transl_activity.converted.md`, item 4b): *ospokwþ* "spoke with" analyzed as *ospii* + suffix ***-wþ*** (< GA *with*), "which preserves the original -*k* coda as *kw*."
- `verbal-system.md` §4.2/§13.4: the **separative satellite *oþw*** (in *spli·oþw* "split off/away"), a distinct event-structure element.

Same GA-source material (*with*-shaped segments) with inverted order (*wþ* vs. *þw*), doing different jobs (comitative suffix vs. separative satellite). Unclear whether these are (a) one morpheme with position-conditioned metathesis, (b) two morphemes from different GA sources (*with* vs. *off with*?), or (c) a draft-side error in TX#2.

**Ruling needed:** the segmentation and etymology of each; feeds typology brief 03's applicative option directly. **Propagates to:** `verbal-system.md` §13.4 / `terminology-registry.md` (satellite entry); TX#2's eventual example import (B2); future dictionary entries for the suffix(es).

## 4. *emii* vs. *ebıĩ* — the conditional bracket's form

- TX#2 item 17 spells the inverted "am I" conditional/interrogative form ***emii***.
- Canon committed ***ebıĩ*** (`verbal-system.md` §5.5; E018; the B2 import notes already record the reconciliation *emii* → *ebıĩ*).

Likely already resolved in favor of *ebıĩ* by the import, but the TX#2 source file still reads *emii* and the reconciliation has no explicit author sign-off recorded outside the E-corpus notes.

**Ruling needed:** confirm *ebıĩ* (one line). **Propagates to:** nothing if confirmed — E056's "awaiting author review" batch covers it; note the confirmation in the examples review.

## 5. The TX#2 MOTION directives — draft-status forms doing load-bearing work

- TX#2's MOTION section commands with the 2SG get-oneself frame: *reshiseto rheiiem rhilqui* "get yourself to where I am real quick," *reshise ouðeu* "get yourself over there."
- These forms were never integrated into `verbal-system.md` (§14 still lists imperative formation as [Open] with no working analysis), and their spelling (*reshise-*) differs from the §3.7 paradigm's (*rešise/rišise*).
- Typology brief 10's strongest option (the volition-graded directive gradient) is built on reading these as the soft-command register — currently an inference from draft data.

**Ruling needed:** ratify the get-oneself directive as real (and reconcile the *sh*/*š* spelling), or mark the TX#2 renderings as ad-hoc. **Propagates to:** `verbal-system.md` §14 when the imperative session happens; brief 10's bundles; the pending TX#2 example imports.

*Author leaning (2026-07-05, typology-round consolidation, not yet a ruling):* alive but [Open] — likely survives as a **polite register**, with the bare stem as the default command (brief 10 ruling). Final ruling deferred to the imperative design session. See `planning/typology_exploration/00-synthesis-and-direction.md` §1 (brief 10).

## 6. *rhitsstw* vs. *ritsstw* — the Rochester toponym's onset

Two spellings — and two rhotics — for the same showcase word:

- `dictionary.md` (headword **rhitsstw**, IPA /ˈɹɪtsstw̩/): `rh`-onset, approximant rhotic.
- `phonology.md` §1 and §3.5 write ***ritsstw*** /ˈritsstw̩/, and `language_reference.md` §6's Sample Forms table also has *ritsstw* — plain `r`-onset.

Per `orthography.md`'s conventions, `rh` = the (retroflex) approximant in onsets and `r` = the tap — so this is not just a spelling slip but a disagreement about which rhotic GA /ɹ/ yields word-initially in this word (and the dictionary's /ɹ/ vs. phonology's /r/ IPA symbols compound it).

**Ruling needed:** one onset (and one IPA symbol) for the toponym; whichever way it goes, check whether the initial-rhotic rule it implies is stated in `phonology.md` §4. **Propagates to:** the two losing documents; any future toponym derivations (typology brief 15 §5.7 proposes a batch).

---

*Provenance: typology-brief round, 2026-07-02 (see the round README's session log in `planning/typology_exploration/`). Items 1–3 found by the nominal-domain briefs, 4–5 by the clause-domain briefs; all verified against the cited documents before recording. Item 6 added 2026-07-03 by the names-&-onomastics brief (15).*
