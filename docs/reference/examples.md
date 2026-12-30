# Examples

**Version:** v0.17 (December 2026)
**Status:** Sibling reference document, parallel to `phonology.md`, `orthography.md`, `verbal-system.md`, and `dictionary.md`. Holds a single source of truth for glossed example sentences; other reference documents and dictionary entries cite by ID rather than reproducing glosses inline.

A working corpus of glossed example sentences in the conlang. Each entry is a numbered, dated block with five gloss layers (Conlang, IPA, Etymological, Leipzig, Translation) plus metadata. The corpus is not a translation set or a teaching grammar — it is a record of material that surfaced something interesting about phonology, morphology, syntax, or pragmatics, retained so the observation is recoverable later.

---

## 1. Purpose

Centralizing examples serves three ends:

1. **Single source of truth.** A given sentence is fully glossed in exactly one place. Dictionary entries and grammar discussions reference the entry by ID (`examples.md §E001`); they do not duplicate the gloss.
2. **LLM-feedable context.** A flat, structured corpus is easier to load as context than examples scattered across siblings.
3. **Diachronic record.** Entries are dated at creation, and substantive revisions to an entry are logged inside the entry. The corpus doubles as a record of how analysis has shifted — useful when a gloss is revised because of a downstream phonology or grammar decision.

---

## 2. Entry format

Each entry is a Markdown subsection headed `### EXXX {#EXXX}` (the explicit anchor enables stable linking) with the following fields, in order:

- **Conlang** — orthographic surface form, sentence-cased and punctuated as written. **Chunked with `|`** into alignment units (see *Chunk alignment* below); each chunk carries its own trailing punctuation.
- **Etymological** — word-for-word English etymological transcription, **chunked with `|` in lockstep with the Conlang line**: equal chunk counts, and chunk *i* glosses Conlang chunk *i*. See §3 for within-chunk notation.
- **IPA** — broad phonemic transcription. Use `‖` for sentence break, `|` for clause break, `.` for syllable break only where ambiguous. Stress marked with `ˈ`. Conform to `phonology.md` §4. This is a **free** line — *not* chunked; a `|` here is a clause break, never an alignment delimiter.
- **Leipzig** — *(deferred)* standard Leipzig interlinear gloss. Held dormant: the gloss labels/terms have not settled, so no renderer emits this line yet. Existing Leipzig lines are preserved but not displayed; omit on new entries until the gloss inventory is committed.
- **Translation** — idiomatic English translation in double quotes. A **free** line (not chunked); rendered whole beneath the gloss.
- **Tags** — `#`-prefixed keywords for grouping (phenomena, semantic fields, constructions). See §4.
- **Cited from** — backlinks to siblings or dictionary entries that reference this example. Maintained manually; `—` if none.
- **Added** — ISO date (YYYY-MM-DD) of first inclusion.
- **Revised** — dated bullets describing substantive changes to the entry. Use `—` until first revision. Format: `- YYYY-MM-DD: <what changed and why>`. Trivial fixes (typos, formatting) do not require an entry.
- **Notes** — optional. Open questions, contested glosses, layer-confidence flags, pointers to the discussion that generated the example.

IDs are assigned sequentially and zero-padded to three digits (`E001`, `E002`, …). They are stable and never reused, even if an entry is retired. A retired entry's block is kept in place with the body replaced by `**Retired YYYY-MM-DD:** <reason>` and the original content moved to the Revised log.

**Chunk alignment.** The Conlang and Etymological lines are split on `|` into aligned chunks — chunk *i* of one corresponds to chunk *i* of the other. A chunk is the unit a renderer highlights (HTML hover) or pads into a column (PDF). The build **requires equal chunk counts** on the two lines and fails the build loudly on a mismatch. Keep chunks at a sensible grain — usually one conlang word and its etymological gloss — and let punctuation ride with its chunk (`noé.`). The Translation and IPA lines are free; they are never chunked.

- **Gesture (χ)** — optional. For multimodal entries (ideophones), the conventionalized co-speech gesture, in the **χ** notation of `ideophones.md` §6. A free line; not chunked. Renderers opt in.

**Open schema.** The fields above are the current set, but a record is **extensible**: later milestones may add fields (e.g. `Audio`, per-chunk `Notes`/`Footnotes`) without changing existing entries. Parsers ignore fields they don't recognize.

**Deferred Etymological line.** An entry may omit the Etymological line when its GA derivation is not yet recoverable (e.g. source words still pending in the dictionary). The Conlang line is still chunked — the chunk grain is set now so the aligned Etymological line can be slotted in later at equal count. Until then the entry carries no alignment partner, and renderers that need the pseudo-etym row fall back to Conlang + Translation. (This is why the equal-chunk guard fires only when *both* lines are present.)

**This document is build-time source only.** It is not published as an HTML page or a PDF chapter. Citing documents pull examples in at compile time via the `<!-- example: EXXX -->` transclusion token; an inline `§EXXX` mention resolves to a hover-card on the site. See §6.

---

## 3. Etymological-gloss conventions

The Etymological line is conlang-specific and not part of standard Leipzig conventions. Its purpose is to make the diachronic derivation visible at a glance — what GA material each conlang word descends from. Conventions in current use:

- `today.is` — periods join elements that descend from separate GA morphemes but surface as a single conlang word. The dot is read as "fused with."
- `(a)bit.more` — parentheses mark a GA element that has been phonologically reduced to the point of unrecoverability or fully lost, but is etymologically present. The parenthesized material is what the GA reading would supply; it is not pronounced.
- `nippy.side` — applies to compounds: GA open compounds that surface as a single conlang word are joined with `.`.
- `rįbii·hii` (in the **Conlang** line, not the Etymological line) — the middle dot `·` marks an internal morpheme boundary that the orthography fuses but that the etymology preserves. Use sparingly, only when the boundary is load-bearing for a discussion or a cross-reference.

The Etymological line is not a Leipzig gloss substitute. When grammatical role is what matters (case, TAM, agreement), use the Leipzig line. The Etymological line answers a different question: "what GA material is this?"

---

## 4. Tag registry

Tags are open-class and added as needed. Maintain the flat list here when introducing a new tag, so tag drift stays visible and consolidation is possible later.

- `#weather` — weather and atmospheric description
- `#comparative` — comparative and superlative constructions
- `#hedging` — epistemic / pragmatic hedging
- `#recognitional-habitual` — uses of the recognitional-habitual nominal (see `verbal-system.md` §6)
- `#concord` — concord-affix / stem-extension shapes (`verbal-system.md` §4.2)
- `#frame` — light-verb frame constructions (go-ahead / get-oneself)
- `#frame-aspect` — frame-aspect contrasts (habitual / imperfect / perfect)
- `#ideophone` — ideophones, as predicate or after the quotative (`ideophones.md`)
- `#quotative` — the quotative verb *o* and its markers (`verbal-system.md` §12)
- `#matrix-particle` — clause-scoping matrix / scaffold particles (`verbal-system.md` §11)
- `#evidential` — evidential / hearsay / inference marking
- `#possession` — the possession construction (`verbal-system.md` §13)
- `#transfer` — the transfer extension of the possession construction
- `#interrogative` — questions and the polarity particle *eaá* (`verbal-system.md` §5.5)
- `#conditional` — conditional clauses
- `#existential` — existential / presentational clauses (`language_reference.md` §4)
- `#speech` — talk / speak verbs and the register contrast (`verbal-system.md` §12.7)
- `#duration` — durative / "for a long time" adverbials
- `#speech-act` — performative speech acts (promise, apologize)
- `#reciprocal` — reciprocal / mutual readings
- `#motion` — motion and directional expressions
- `#onomatopoeia` — onomatopoeic ideophones introduced by *-dhs*
- `#information-structure` — topic / backgrounding / given-new packaging
- `#clause-linking` — inter-clause linkers (*ṙishisben*, *kyii*)
- `#counting` — counted nouns and numerals (`language_reference.md` §3.2.4)
- `#lesson` — sentence authored for / used by a site lesson (`planning/lessons-plan.md` §7)
- `#lesson-only` — lesson sentence not (yet) cited by any grammar document or dictionary entry

---

## 5. Entries

### E001 {#E001}

- **Conlang:** Bémmo | oų | rįbii·hii | rhe. | Oų | riis·hii | o | noé.
- **IPA:** /bɛm:o õ: ɾɪbihi ɾ̥ɛ. õ: ɾis:i o no'ɛ/
- **Etymological:** (a)bit-more | on-the | nippy-side | today. | On-the | nice-side | though | (i)n-a-way.
- **Leipzig:** today\COP bit-CMPR on-DEF nippy-NMLZ ‖ on-DEF nice-NMLZ though in-DEF-way
- **Translation:** "It's a little more chillier today, in a pleasant kind of way."
- **Tags:** #weather #comparative #hedging
- **Cited from:** `dictionary.md` (rhe); `language_reference.md` §3.3
- **Added:** 2026-05-10
- **Revised:**
  - 2026-06-26: Re-encoded the Conlang and Etymological lines into `|`-aligned chunks (v0.2 format). Content, IPA, and analysis unchanged.
- **Notes:** Seed entry for the corpus. The IPA and Leipzig layers are first-pass and pending author review. Specific items flagged: (a) the realization of `Ŕ` (acute over r) is transcribed as voiceless /r̥/ on placeholder grounds and needs reconciliation with `phonology.md`; (b) the nasalization marked by `ų` is transcribed as a coda /ŋ/ rather than vowel nasalization — also pending reconciliation with `phonology.md` §4; (c) the morpheme-boundary middle dot in `rįbii·hii` and `riis·hii` is treated as orthographic-only and is not reflected in the IPA; (d) the Leipzig glosses `NMLZ` for `-hii` and the analysis of `o noé` as `in-DEF-way` are tentative and will firm up as the recognitional-habitual and adverbial constructions are committed. (e) **Pre-rule forms:** *rįbii·hii* and *riis·hii* lack the comparative *-er* that the side construction now requires (`language_reference.md` §3.3, v3.25); revision pending the reflex of *-er*.

---

### E002 {#E002}

- **Conlang:** Rímmase | spli·othw.
- **IPA:** /—/ — pending phonology pass
- **Etymological:** (I)-got-myself | split-off.
- **Leipzig:** 1SG.LVC.NVOL.PST split-CONCORD
- **Translation:** "I drifted off / I got split off (from the group)."
- **Tags:** #concord #frame
- **Cited from:** `verbal-system.md` §4.2
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §4.2 (passive-shaped concord); now transcluded via token (roadmap B1b). Etymological line deferred — source words un-entered (dictionary batch D4). The passive shape is conflated here with the separative satellite *othw*; disambiguating shape from satellite needs an overt-participle stem. **[Open]** Author judgment, 2026-12-29: "drifted off" belongs to the end-up frame; a replacement form is pending, and this sentence stands for "got split off."

### E003 {#E003}

- **Conlang:** Ṙii | riaasels | rékriiahii | nopiiem.
- **IPA:** /—/ — pending phonology pass
- **Etymological:** We | got-our-selves | yicketty-yacking | in-the-P.M.
- **Leipzig:** 1PL get.oneself.IPFV chat.IDEO-CONCORD evening
- **Gesture (χ):** wrist rotation, "and so on"
- **Translation:** "We were chatting in the evening."
- **Tags:** #ideophone #concord #frame
- **Cited from:** `verbal-system.md` §4.2.3; `ideophones.md` §4
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from inline blocks that appeared in **two** documents — `verbal-system.md` §4.2.3 (ideophone-as-predicate) and `ideophones.md` §4 (the gesture-bearing copy) — now collapsed to one record (the dedup case that motivates centralization). Both sites now transclude via token. Etymological line deferred — *rékriiá*, *nopiiem* pending (dictionary batch D4). `nopiiem` < *on the P.M.* "(in the) evening."

### E004 {#E004}

- **Conlang:** Rímmase | ię | thrishs, | o | bayen, | een een.
- **Etymological:** Got-myself | doing | the-dishes, | on | my-end, | again and again.
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** 1SG.LVC.NVOL.PST do.CONCORD REC dish-ITER on 1SG.end again again
- **Translation:** "I got (myself) doing the dishes, on my end, again and again."
- **Tags:** #recognitional-habitual #possession #frame
- **Cited from:** `verbal-system.md` §7.2
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §7.2 (frame meets the recognitional nominal); now transcluded via token. Etymological line deferred. The deverbal nominal *th rishs* takes the recognitional exponent *th* (not the merged article *o*) and the helper verb *ię* (< GA *doing*) on the get-oneself side.

### E005 {#E005}

- **Conlang:** Enniip | ounohean | splitn.
- **Etymological:** Ended-up | going-ahead-and | splitting.
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** MP.ENDUP.PST LVC.VOL.IPFV split-CONCORD
- **Translation:** "It ended up that (they) went ahead and left."
- **Tags:** #matrix-particle #frame-aspect
- **Cited from:** `verbal-system.md` §11
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §11; now transcluded in §4.5 (end-up frame). Etymological line deferred (*enniip* pending a dictionary entry). The end-up frame forces the imperfect: the clause surrenders its own aspect to the imperfect frame *ounohean*.

### E006 {#E006}

- **Conlang:** Ṙi·iiniies | ounahen | splitn.
- **Etymological:** What-(I/you/we)-need-is | going-ahead-and | splitting.
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** MP.NEED LVC.VOL.HAB split-CONCORD
- **Translation:** "What I need is to leave."
- **Tags:** #matrix-particle
- **Cited from:** `verbal-system.md` §11.2
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §11.2 (really-need particle); now transcluded via token. Etymological line deferred. Frame-form spelling *ounahen* pending the §2.4 paradigm question. **[Provisional]**

### E007 {#E007}

- **Conlang:** Res | beąhen | splix.
- **Etymological:** (I)-guess | (they)-went-ahead-and | split.
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** MP.GUESS LVC.VOL split
- **Translation:** "Apparently (they) left."
- **Tags:** #matrix-particle #evidential
- **Cited from:** `verbal-system.md` §11.2
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §11.2 (guess particle); now transcluded via token. Etymological line deferred. *Res* (< GA *I guess*) marks the clause as held at one remove — hearsay or inference, with no commitment to which.

### E008 {#E008}

- **Conlang:** Nóus·shé | beąhen | splix.
- **Etymological:** (I)n-a-nutshell | (they)-went-ahead-and | split.
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** MP.SUMM LVC.VOL split
- **Translation:** "Long story short, (they) left."
- **Tags:** #matrix-particle
- **Cited from:** `verbal-system.md` §11.2
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §11.2 (summary particle); now transcluded via token. Etymological line deferred. **Constructed example:** *nóus·shé* is attested as a member (Translation Exercise #2), but this particular clause has not been elicited and awaits confirmation. **[Provisional]**

### E009 {#E009}

- **Conlang:** Ei | o | noé.
- **Etymological:** They | go | "No way."
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** 3SG QUOT "no.way"
- **Translation:** "She was like, 'No way.'"
- **Tags:** #quotative
- **Cited from:** `verbal-system.md` §12
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §12 (quotation); now transcluded via token. Etymological line deferred. The quotative verb *o* (< GA *go*) takes its content after it.

### E010 {#E010}

- **Conlang:** Beanheamm | ṙenx, | ṙemmemmem.
- **Etymological:** Went-ahead-and | went, | boom, boom, boom.
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** 1SG.VOL say.PRF, IDEO
- **Gesture (χ):** back-of-hand rhythmic clap
- **Translation:** "I said it — boom, boom, boom."
- **Tags:** #quotative #ideophone
- **Cited from:** `verbal-system.md` §12.1; `ideophones.md` §1
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from inline blocks in **two** documents — `verbal-system.md` §12.1 and `ideophones.md` §1 (the gesture-bearing copy) — collapsed to one record (a dedup case). Both sites now transclude via token; the verbal-system copy glossed the ideophone slot as "[boom-boom-boom]," the ideophones copy as "boom, boom, boom" (the latter taken as canonical). Etymological line deferred; the *an'+went* → *-mm* gemination in *beanheamm* is a pending phonology item.

### E011 {#E011}

- **Conlang:** Eia | quo | ounohean | meiknet.
- **Etymological:** They-are | quote | going-ahead-and | making-it.
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** 3SG QUO LVC.VOL.IPFV come-CONCORD
- **Translation:** "She said she'd come."
- **Tags:** #quotative
- **Cited from:** `verbal-system.md` §12.2
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §12.2 (indirect report); now transcluded via token. Etymological line deferred. An indirect report needs only the source marker *quo*; the embedded clause keeps its own shape, with no quote boundary.

### E012 {#E012}

- **Conlang:** Benx | odheṙen | quo, | o | maa | ouhen | meikx.
- **Etymological:** (they)-went | on-their-end | quote, | "Oh, | Imma | go-ahead-and | make-it."
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** say.PST 3SG.STR QUO, Q.OPEN 1SG LVC.VOL.HAB come-CONCORD
- **Translation:** "She was like, 'I'll come.'"
- **Tags:** #quotative
- **Cited from:** `verbal-system.md` §12.2
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §12.2 (direct quote); now transcluded via token. Etymological line deferred; *benx* frame morphology pending. A direct quote is set off by clause-initial *quo* plus the opener *o*, and reproduces the quoted material verbatim — including its own first person (*maa*).

### E013 {#E013}

- **Conlang:** Baayen, | e | o | quo | "thiíaii".
- **Etymological:** (on)-my-end, | I | go | quote | "finally"
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** 1SG.STR, 1SG QUOT QUO "finally"
- **Translation:** "Me, I was like, 'Finally!'"
- **Tags:** #quotative
- **Cited from:** `verbal-system.md` §12.2 (to v2.14; no longer cited)
- **Added:** 2026-06-28
- **Revised:** 2026-11-06 — thought reading withdrawn (author ruling; `verbal-system.md` v2.15).
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §12.2 (quote-oneself). Etymological line deferred. **The quote-oneself reading is withdrawn:** *quo* introduces a reported utterance only (like English *that*), so the sentence no longer marks an unspoken reaction — inner thought is marked by *enhhií* (E063). Free translation kept pending author review; the left-dislocated strong pronoun *baayen* still reads as taking a conversational turn.

### E014 {#E014}

- **Conlang:** Ei | o, | ohei | meiknx | eaá.
- **Etymological:** They | go, | "Oh hey, | (you're)-making-it | at all?"
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** 3SG QUOT, Q.DIR come-CONCORD Q
- **Translation:** "She went, 'Coming?'"
- **Tags:** #quotative
- **Cited from:** `verbal-system.md` §12.3
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §12.3 (clipped quoted question); now transcluded via token. Etymological line deferred. The quoted question is clipped (subjectless), licensed by the interrogative and marked by *ohei* (< GA *oh hey*).

### E015 {#E015}

- **Conlang:** Rímmasea | beikw.
- **Etymological:** Got-myself-a | vehicle.
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** 1SG.LVC.NVOL.PST=ART vehicle
- **Translation:** "I have a vehicle."
- **Tags:** #possession #frame
- **Cited from:** `verbal-system.md` §13
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §13 (possession construction); now transcluded via token. Literally "got myself a vehicle." Etymological line deferred; the final lengthened vowel of *rímmasea* is the fused etymological article, and its gloss segmentation is pending.

### E016 {#E016}

- **Conlang:** Ritm | o | ṙémstwé.
- **Etymological:** (I)-got-them | a | gramstervate.
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** get.3PL ART book
- **Translation:** "(I/they) gave them the book."
- **Tags:** #possession #transfer
- **Cited from:** `verbal-system.md` §13.2
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §13.2 (transfer extension); now transcluded via token. Literally "got them the book." Etymological line deferred. The get frame with a recipient means giving, volition-neutral by default. Author judgment, 2026-12-29: the giver is understood from context, and is "I" without one; not a passive.

### E017 {#E017}

- **Conlang:** Beąhen | thil·tm·ę·aą·et, | o | riųs.
- **Etymological:** Went-ahead-and | filled-them-in-on-it, | the | news.
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** LVC.VOL fill.in-PFV-3PL-on-3SG, ART news
- **Translation:** "I told her the news."
- **Tags:** #possession #transfer
- **Cited from:** `verbal-system.md` §13.2
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §13.2 (abstract-possessum transfer / informing); now transcluded via token. Literally "went ahead and filled 'em in on it — the news." Etymological line deferred; fine segmentation of *thil·tm·ę·aą·et* — *thil* fill, *-tm* perfective, *-ę* recipient ('em), *-aą* "on," *-et* theme ('it') — pending confirmation. Definite *riųs* "the news" does not occupy the theme slot (filled by clitic *-et*) and is supplied separately as an appended clarification. **[Open]**

### E018 {#E018}

- **Conlang:** …ebiį | ounohean | meiknet | eaá.
- **Etymological:** am.I | going-ahead-and | making-it | at-all.
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** be.1SG LVC.VOL.IPFV come-CONCORD Q
- **Translation:** "…whether (I) was coming."
- **Tags:** #interrogative #conditional
- **Cited from:** `verbal-system.md` §5.5
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `verbal-system.md` §5.5 (transcluded via token). Etymological line deferred. The conditional brackets the clause with a fronted *ebiį* (the inverted "am I") and a clause-final *eaá*; it is formally identical to a yes/no question, distinguished only by intonation. The leading `…` marks the embedded fragment. **[Provisional]**

### E019 {#E019}

- **Conlang:** pons | ṙeį.
- **Etymological:** (there's u)pon-us | rain.
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** EXIST rain
- **Translation:** "There is rain."
- **Tags:** #existential
- **Cited from:** `language_reference.md` §4
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** Ported from the inline glossed block in `language_reference.md` §4 (transcluded via token). Etymological line deferred; the existential particle *pons* (< GA *(there is) upon us*) is pending a dictionary entry. The unmarked way to predicate of an inanimate or weather subject.

### E020 {#E020}

- **Conlang:** Beąhen | spokwth | o | baeįyi.
- **Etymological:** (I)-went-ahead-and | spoke-with | the | manager.
- **Translation:** "I spoke with the manager."
- **Tags:** #frame #speech
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§A.4.b)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** Imported from Translation Exercise #2 (the SAYING round); not yet transcluded anywhere. Demonstrates *ospii* "speak" with the *-wth* "with" suffix (< GA *with*), which preserves the original *-k* coda as *kw* → *ospokwth*. Dictionary check: *ospii*, *ospokwth*, *baeįyi* "manager", and the article *o* are all attested. Pairs with the talk/speak register contrast (`verbal-system.md` §12.7, **[Open]**).

### E021 {#E021}

- **Conlang:** Ṙii | riaaseto | rékriiá | thoṙeiíǫ.
- **Etymological:** we | got.ourselves.to | yakitty-yak | for-an-eon.
- **Translation:** "We talked for hours."
- **Tags:** #frame #ideophone #duration
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§A.4.a)
- **Added:** 2026-06-28
- **Revised:** 2026-11-15 (*þri·ei·iiǫ* respelt *þorreiiǫ*, author ruling; `dictionary.md` changelog 2026-11-15)
- **Notes:** **[Provisional — author review pending]** Imported from Translation Exercise #2. The ideophone *rékriiá* "chat / yak" heads the clause under the get-oneself frame (cf. E003), with infinitive-shaped concord reading the chatter as completed. Dictionary check: *rékriiá* and *thoṙeiíǫ* "for a long time" are attested. **Reconciled to canon spelling (flag for review):** the draft wrote *Ṙi* (1PL) → canon *ṙii* (`verbal-system.md` §5.2), and *riaseto* → *riauseto*, now *riaaseto* (the get-oneself stem is *riaase-*).

### E022 {#E022}

- **Conlang:** Nóus·shé | eia | ounohean | ṙikriux.
- **Etymological:** (I)n-a-nutshell | they-are | going-ahead-and | recruiting.
- **Translation:** "Long story short, they're hiring."
- **Tags:** #matrix-particle
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§B.8.a)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** Imported from Translation Exercise #2. An **attested** use of the summary particle *nóus·shé* "in short" (< GA *in a nutshell*) — complements E008, whose *nóus·shé* clause was constructed/unconfirmed. Etymological line deferred (the draft gave no word-for-word gloss). **Reconciled to canon (flag for review):** the draft wrote *rhikriitm* → canon *ṙikriux* "hire / recruit" (dictionary), and *ounohen* → canon *ounohean* (go-ahead imperfect frame). Demonstrates the matrix particle's clause-initial scope over a framed clause.

### E023 {#E023}

- **Conlang:** Beanheamm | ṙenx, | rékriiá.
- **Etymological:** Went-ahead-and | went, | yakitty-yak.
- **Translation:** "I said it — yakitty-yak."
- **Tags:** #quotative #ideophone
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§A.1.a)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {I went, yakitty-yak}. Variant of E010 with the dialect-speech ideophone *rékriiá* (rambling / speaking in dialect) in the manner slot instead of *ṙemmemmem*.

### E024 {#E024}

- **Conlang:** Rímmase | oę, | rékriiá.
- **Etymological:** Got-myself | going, | yakittiy-yak.
- **Translation:** "It slipped out / I blurted it out."
- **Tags:** #quotative #ideophone #frame
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§A.1.b)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Got myself going, yakitty-yak}. The get-oneself frame backgrounds the talking and dilutes volition; the blurting is inferred. End-up would be possible, more explicit, and different in meaning (author, 2026-12-29).

### E025 {#E025}

- **Conlang:** Rímmaseto | o, | ṙemmemmem.
- **Etymological:** Got-myself-to | go, | boom, boom, boom.
- **Translation:** "I finally said it."
- **Tags:** #quotative #frame #frame-aspect
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§A.2.a)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Got myself to go, boom-boom-boom}. Infinitive-shaped concord gives the effortful "finally" reading (the word "finally" is omitted). Reconciled *rhémmen·bèm* → canon *ṙemmemmem*.

### E026 {#E026}

- **Conlang:** Rímmase | oę | ṙemmemmem, | ṙishisben | ei | retmseto | baarziį.
- **Etymological:** Got-myself | going | boom, boom, boom, | which-is-when | they | got-themself-to | barge-in.
- **Translation:** "I was saying it when she walked in."
- **Tags:** #quotative #frame #clause-linking
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§A.2.b)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Got myself going boom-boom-boom, which is when they go ahead barge in}. The clause linker *ṙishisben* (< "which is when" / "which has been") marks simultaneity/background; the get-oneself frame on *baarziį* "barge in" gives a mild malefactive reading (her walking in then is inconvenient). Reconciled *rhémmen·bèm* → *ṙemmemmem*; the frame form *retmseto* needs verification.

### E027 {#E027}

- **Conlang:** beąhen | thiltm·ę·ą | o | riųs.
- **Etymological:** Went-ahead-and | filled-them-in-on | the | news.
- **Translation:** "I told them the news."
- **Tags:** #possession #transfer #information-structure
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§A.3.a)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {went ahead and filled them in on a news}. Indefinite-possessum variant of E017 (definite): the "a news" form (ungrammatical in GA) signals new information the speaker will then explain.

### E028 {#E028}

- **Conlang:** Riųs·wiis, | beąhen | thiltm·en.
- **Etymological:** News-wise, | (I)-went-ahead-and | filled-them-in.
- **Translation:** "I told them the news."
- **Tags:** #possession #information-structure
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§A.3.a)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {News-wise, went ahead and filled them in}. The backgrounding marker *wiis* (< GA *-wise*; cf. "regarding," "when it comes to") frames a known object; the order *beąhen thiltm·en, riųs·wiis* is also valid.

### E029 {#E029}

- **Conlang:** Nou | riųs, | beąhen | thiltm·en.
- **Etymological:** (You)know | the news, | (I)-went-ahead-and | filled-them-in(-on-it).
- **Translation:** "You know the news — I told her."
- **Tags:** #possession #information-structure
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§A.3.b)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {(you) know the news, went ahead and filled them in}. The know-topic *Nou riųs* must stay clause-initial (order **not** reversible here); it directs the listener to a topic the speaker is familiar with.

### E030 {#E030}

- **Conlang:** Res | eia | ounohean | quo | beassno.
- **Etymological:** (I)-guess | they-are | going-ahead-and | quote | passing-out.
- **Translation:** "They say they'll be passing out (but who knows)."
- **Tags:** #matrix-particle #evidential #quotative
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§B.5)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Guess they are going ahead and, quote, passing out}. *quo* placed mid-clause colors the report with speaker doubt. Reconciled *ounaheun* → *ounohean*.

### E031 {#E031}

- **Conlang:** Resquo | enniip | ounohean | splitm | odheṙen.
- **Etymological:** (I)-guess-quote | ended-up | going-ahead-and | splitting | on-their-end.
- **Translation:** "I heard she ended up leaving."
- **Tags:** #matrix-particle #evidential #quotative
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§B.6.b)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Guess quote, they ended up going ahead and splitting}. The guess particle merged with *quo* (*resquo*) scaffolds over the end-up frame *enniip*, with the strong pronoun *odheṙen* supplying the person (`verbal-system.md` §11.3). Reconciled *ounohen* → *ounohean*.

### E032 {#E032}

- **Conlang:** Res | ounohean | ṙeinn.
- **Etymological:** (I)-guess | (it's)-going-ahead-and | raining.
- **Translation:** "I guess it's raining."
- **Tags:** #matrix-particle #evidential #weather
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§B.7)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {(I) guess it's going ahead and raining}. Renders both "it sounds like rain" and "it looks like rain" — the evidence source (auditory vs visual) is left ambiguous, mirroring GA "I see/hear rain." Reconciled *ounohen* → *ounohean*; *ṙeinn* (rain, verb) pending a dictionary entry.

### E033 {#E033}

- **Conlang:** rímmase | nousę | o | ṙeį.
- **Etymological:** Got-myself | noticing | the | rain.
- **Translation:** "I notice the rain."
- **Tags:** #frame #weather
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§B.7)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Got myself noticing the rain}. Active-voice perception paraphrase, also evidence-ambiguous; *nousę* "notice" pending a dictionary entry.

### E034 {#E034}

- **Conlang:** rímmase | nousn | emh | riprprp.
- **Etymological:** Got-myself | noticing | some | drip, drip, drip. 
- **Translation:** "...noticing the drip-drip-drip."
- **Tags:** #ideophone #onomatopoeia
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§B.7)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {got myself noticing-this drip-drip-drip}. The onomatopoeia *riprprp* "drip" enters as an object via *-dhs* (< GA *this*); segmentation of *nousndhs* pending (`ideophones.md` §4).

### E035 {#E035}

- **Conlang:** rímmase | nous | emh | bet bat bet bat.
- **Etymological:** Got-myself | noticing | some | pitter patter. 
- **Translation:** "...noticing the pitter-patter."
- **Tags:** #ideophone #onomatopoeia
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§B.7)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {got myself noticing-this pitter-patter pitter-patter}. Reduplicated onomatopoeia *bet bat* (< GA *pitter-patter*) via *-dhs*.

### E036 {#E036}

- **Conlang:** hii | ossii, | pons | ṙeį.
- **Etymological:** (you)-see | outside | (there's-u)pon-us | rain.
- **Translation:** "Look outside — there's rain."
- **Tags:** #existential #weather
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§B.7)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {see outside, rain (is) upon-us}. Visibility (see) topic + existential *pons* (cf. E019) — perceptible-evidence framing, contrasting E037's know-topic.

### E037 {#E037}

- **Conlang:** no | ossii, | pons | ṙeį.
- **Etymological:** (you)-know | outside | (there's-u)pon-us | rain.
- **Translation:** "You know outside — there's rain."
- **Tags:** #existential #weather
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§B.7)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {(you) know outside, rain (is) upon-us}. Know topic (non-perceptible source) + existential *pons*; minimal pair with E036.

### E038 {#E038}

- **Conlang:** meiyi | ei | beąhen | splix.
- **Etymological:** Maybe | they | went-ahead-and | split.
- **Translation:** "Word is, she left."
- **Tags:** #evidential
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§B.8.a)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {word is, they went ahead and split}. *meiyi* "word is" colors the whole clause clause-initially but, unlike a true matrix particle, can also move to modify a part (*ei beąhen meiyi splix*) — a membership-criterion edge case (`verbal-system.md` §11). [Author verdict: ] it is an adverb, not a matrix particle. 

### E039 {#E039}

- **Conlang:** ei | o | quo | o | noé.
- **Etymological:** They | go | quote | "Oh, | no way."
- **Translation:** "She was like, quote, 'oh, no way.'"
- **Tags:** #quotative
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§C.9.a)
- **Added:** 2026-06-28
- **Revised:** 2026-08-12
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {they go, quote, "oh, no way"}. Fuller variant of E009 showing all three optional markers — quotative *o* (< *go*), source *quo* (< *quote*), opener *o* (< *oh*). ~~Spelling *noé* (draft) vs canon *nóè* (E009) — flag for review.~~ **Resolved 2026-08-12:** the draft spelling was right. *noé* and *nóè* have been merged into one headword (`dictionary.md` changelog 2026-08-12) and E009 is respelled to match.

### E040 {#E040}

- **Conlang:** ei | o, | riiy.
- **Etymological:** They | go, | (not)-really.
- **Translation:** "She said no."
- **Tags:** #quotative
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§C.9.b)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {they go, (not) really}. "Said no" via *riiy* "really" (or *noriiy* "not really"); a fuller form *ei o quo o noriiy* is also given. The *noriiy* variant touches the (unsettled) negation system — flag.

### E041 {#E041}

- **Conlang:** ei | o, | ṙixmmxm.
- ** Etymological:** They | go, | nuh-uh-uh. 
- **Translation:** "She said no (dismissively)."
- **Tags:** #quotative #ideophone
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§C.9.b)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {they go, [nuh-uh]}. The refusal/negation ideophone *ṙixmmxm* (< GA *nuh-uh*; both *t* → glottal stop, stress on syllabic *m*) fills the manner slot.

### E042 {#E042}

- **Conlang:** E | o, | thiíaii.
- **Etymological:** I | go, | 'finally.'
- **Translation:** "I said, 'finally.'"
- **Tags:** #quotative
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§C.10.b)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {I go, 'finally'}. Plain first-person quotative: bare *o* reports something said aloud — contrast E063, where fronted *enhhií* marks the same words as unspoken thought. (Earlier contrast with E013's quote-oneself withdrawn 2026-11-06.)

### E043 {#E043}

- **Conlang:** ṙii | riaaseto | rékriiá.
- **Etymological:** We | got-ourselves-to | yakitty-yack.
- **Translation:** "We got to chatting."
- **Tags:** #frame #frame-aspect #ideophone
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§G.13.b)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {We got-ourselves-to yakitty-yack}. Inceptive "got to V" via get-oneself + infinitive shape — contrast E021 (completed) and E003 (imperfect, "were chatting").

### E044 {#E044}

- **Conlang:** riaaseto | bekw | noquoų | ba'ųií.
- **Etymological:** Got-ourselves-to | bicker | (o)n-account-of | money
- **Translation:** "We argued about money."
- **Tags:** #frame #reciprocal
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§G.14.a)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Got ourselves bickering on account of money}. The reciprocal reading is carried by the get-oneself frame on a we-subject (cf. `language_reference.md` §3); *bekw* "bicker," *noqoų* "on account of."

### E045 {#E045}

- **Conlang:** riusto | bekw, | o | ba'ųií.
- **Etymological:** Got-us-to | bicker, |the | money
- **Translation:** "Money got us arguing."
- **Tags:** #frame #reciprocal
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§G.14.b)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Got us to bicker, the money}. Stimulus (money) as causer in the *get*-slot, with the dislocated *o ba'ųií* "the money" appended.

### E046 {#E046}

- **Conlang:** beąhen | berhaamss.
- **Translation:** "I promised."
- **Tags:** #frame #speech-act
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§E.16.a)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Went ahead and promised}. Go-ahead frame + *berhaamss* "promise."

### E047 {#E047}

- **Conlang:** enniip | ounohean | berhaamssm | ą | baayen.
- **Translation:** "I ended up promising, on my end."
- **Tags:** #matrix-particle #speech-act
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§E.16.b); `language_reference.md` §3.5
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Ended up going ahead and promising on my end}. End-up frame *enniip* + the *on-X-end* phrase *ą baayen* for person disambiguation. Reconciled *ounohen* → *ounohean*.

### E048 {#E048}

- **Conlang:** ritmseto | ṙinnw, | ebiį | ounohean | meiknet | eaá.
- **Translation:** "She asked if I was coming."
- **Tags:** #interrogative #conditional #frame
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§E.17.a)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Got themselves to wonder, am-I going ahead and making it at all}. Full "asked if" — *ṙinnw* "ask / wonder" under the get-oneself frame (= ask) plus the embedded conditional; E018 is just the embedded fragment. Reconciled *emii* → canon *ebiį* and *ounohen* → *ounohean*; the frame form *ritmseto* needs verification.

### E049 {#E049}

- **Conlang:** beąhen | paayiist·wm.
- **Translation:** "I apologized to her."
- **Tags:** #frame #speech-act
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§E.18.a)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Went ahead and apologized to them}. Go-ahead frame + *paayiist* "apologize" with indirect-object *-wm*.

### E050 {#E050}

- **Conlang:** ei | o | quo | paayiis.
- **Translation:** "I was like, 'my bad.'"
- **Tags:** #quotative #speech-act
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (§E.18.b)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {I go, quote, apologies}. A quotative work-around for apologizing — *paayiis* "apologies" (interjection) under *quo*.

### E051 {#E051}

- **Conlang:** reshiseto | ṙeiiém | ṙilqui.
- **Translation:** "Come here."
- **Tags:** #frame #motion
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (Motion)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Get yourself to where I am real quick}. Get-oneself frame for movement; *ṙeiiém* "here" (< *where I am*), *ṙilqui* "real quick" as a command softener. (Alt: the interjection *meirei* < *M'aidez*.)

### E052 {#E052}

- **Conlang:** reshise | oudhea.
- **Translation:** "Go there."
- **Tags:** #frame #motion
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (Motion)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Get yourself over-there}. Get-oneself frame + *oudhea* "over there."

### E053 {#E053}

- **Conlang:** riaasse | ṙiimm | thoṙeiíǫ.
- **Translation:** "We're driving for hours."
- **Tags:** #frame #motion #duration
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (Motion)
- **Added:** 2026-06-28
- **Revised:** 2026-11-15 (*þri·ei·iiǫ* respelt *þorreiiǫ*, author ruling; `dictionary.md` changelog 2026-11-15)
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Got ourselves driving for a eon}. Get-oneself frame + *ṙiimm* "drive" + the duration adverb *thoṙeiíǫ* (cf. E021).

### E054 {#E054}

- **Conlang:** rennaasseto | splix | him | éiem.
- **Translation:** "We set off at dawn."
- **Tags:** #frame #motion
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (Motion)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Getting ourselves to split come A.M.}. *splix* "leave / set off"; *him éiem* "come A.M. / at dawn." The frame form *rennaasseto* needs verification.

### E055 {#E055}

- **Conlang:** reato | mii.
- **Translation:** "Bring it to me."
- **Tags:** #possession #transfer #motion
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (Motion)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Get it to me}. The get-it-to-me transfer (*reato* < *get it*); cf. the transfer extension E016/E017.

### E056 {#E056}

- **Conlang:** reax | oudhea.
- **Translation:** "Take it there."
- **Tags:** #possession #transfer #motion
- **Cited from:** `drafts/translation_exercise_2/0615_transl_activity.converted.md` (Motion)
- **Added:** 2026-06-28
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** TX#2 import. Draft gloss: {Get it over-there}. *reax* "get it" + *oudhea* "over there."

### E057 {#E057}

- **Conlang:** Óhó!
- **Etymological:** oh.hey!
- **IPA:** /ˈoho/
- **Translation:** "Hey! / Hi!"
- **Tags:** #lesson #lesson-only
- **Cited from:** `site/src/content/lessons/u1-l1.yaml` (lesson U1-L1)
- **Added:** 2026-07-11
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** Lesson-pilot entry (lessons roadmap L3): dialogue line 1 of U1-L1 "At the door" — the guest's greeting at the open door. Single attested formula; form, IPA, and etymology are the dictionary's (*óhó*). Both GA syllables survive (/ˈoho/), hence the fused etym chunk `oh.hey!`.

### E058 {#E058}

- **Conlang:** Óhó! | Baarziį!
- **Etymological:** oh.hey! | barge.in!
- **IPA:** /ˈoho ‖ bɑɾˈzĩ/
- **Translation:** "Hi! Come on in!"
- **Tags:** #lesson #lesson-only
- **Cited from:** `site/src/content/lessons/u1-l1.yaml` (lesson U1-L1)
- **Added:** 2026-07-11
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** Lesson-pilot entry (L3): U1-L1 line 2 — the daughter returns the greeting and invites the guest in. Two attested formulas juxtaposed (*óhó*, *baarziį* interjection sense 2); no syntax between them.

### E059 {#E059}

- **Conlang:** Paayiis…
- **Etymological:** apologies…
- **IPA:** /pɑˈjis/
- **Translation:** "My apologies… (I'm late.)"
- **Tags:** #lesson #lesson-only
- **Cited from:** `site/src/content/lessons/u1-l1.yaml` (lesson U1-L1)
- **Added:** 2026-07-11
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** Lesson-pilot entry (L3): U1-L1 line 3 — the guest, stepping in flustered, apologizes for arriving late. Attested interjection *paayiis*; the lateness is scene context (image), not encoded linguistically.

### E060 {#E060}

- **Conlang:** Noé!
- **Etymological:** no.way!
- **IPA:** /noˈɛ/
- **Translation:** "No way! (Don't be silly — it's fine.)"
- **Tags:** #lesson #lesson-only
- **Cited from:** `site/src/content/lessons/u1-l1.yaml` (lesson U1-L1)
- **Added:** 2026-07-11
- **Revised:** 2026-08-12
- **Notes:** **[Provisional — author review pending]** Lesson-pilot entry (L3): U1-L1 line 4 — the daughter waves off the apology. **Pragmatic call flagged:** this uses *noé* to reject an apology ("don't worry about it"), an extension of the dictionary's refusal/disbelief senses; confirm or recast (cf. the phatics brief, `planning/typology_exploration/`). Respelled from *Nóè* 2026-08-12 with the headword merge (`dictionary.md` changelog).

### E061 {#E061}

- **Conlang:** Meirei!
- **Etymological:** m'aidez!
- **IPA:** /meiˈɾei/
- **Translation:** "Come here! / Come on through!"
- **Tags:** #lesson #lesson-only
- **Cited from:** `site/src/content/lessons/u1-l1.yaml` (lesson U1-L1)
- **Added:** 2026-07-11
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** Lesson-pilot entry (L3): U1-L1 line 5 — the parent calls the guest through to the kitchen. Attested interjection *meirei*. Etym-line caveat: the source is French *m'aidez* (via *mayday*) per the dictionary, not native GA material; the line records it as-is.

### E062 {#E062}

- **Conlang:** Oho!
- **Etymological:** oh.(i).see!
- **IPA:** /oˈho/
- **Translation:** "Ahh, I see!"
- **Tags:** #lesson #lesson-only
- **Cited from:** `site/src/content/lessons/u1-l1.yaml` (lesson U1-L1)
- **Added:** 2026-07-11
- **Revised:** —
- **Notes:** **[Provisional — author review pending]** Lesson-pilot entry (L3): U1-L1 line 6 — the guest smells dinner cooking and gets it. Attested realization interjection *oho*; the parenthesized `(i)` is the absorbed GA */aɪ/* per the dictionary's derivation. Minimal pair with E057's *óhó* (pitch/diacritic contrast) — the lesson's one deliberate listening challenge.

### E063 {#E063}

- **Conlang:** Enhhií, | e | o, | "thiíaii".
- **Etymological:** inside, | I | go, | "finally"
- **IPA:** /—/ — pending phonology pass
- **Leipzig:** inside, 1SG QUOT "finally"
- **Translation:** "Inside, I was like, 'Finally!'"
- **Tags:** #quotative
- **Cited from:** `verbal-system.md` §12.2
- **Added:** 2026-11-06
- **Revised:** —
- **Notes:** **[Provisional]** Author ruling 2026-11-06. Fronted *enhhií* "inside" marks the quote as unspoken thought and contrasts it with speech; without it, *E o, "thiíaii"* (E042) reports an utterance. Supersedes E013's quote-oneself as the thought strategy.

### E064 {#E064}

- **Conlang:** Ounahéth | benh.
- **Etymological:** going.ahead.with | mint.
- **IPA:** /—/ — pending phonology pass
- **Translation:** "I'm going ahead with mint."
- **Tags:** #lesson #frame #possession
- **Cited from:** `dictionary.md` (ounahé)
- **Added:** 2026-12-29
- **Revised:** —
- **Notes:** **[Provisional — accepted for now, author 2026-12-30]** Lesson sentence, 2026-12-29 (Chapter 1; `planning/lesson-forms.md`). Lesson 2 pattern: ordering a flavor. The go-ahead frame marks a deliberate choice.

### E065 {#E065}

- **Conlang:** Rímmase | benh, | esquúp | tóem.
- **Etymological:** got.myself | mint, | scoop | two.
- **IPA:** /—/ — pending phonology pass
- **Translation:** "I got myself mint, two scoops."
- **Tags:** #lesson #frame #possession #counting
- **Cited from:** `dictionary.md` (rímmase, esquúp, tóem); `language_reference.md` §3.2.4
- **Added:** 2026-12-29
- **Revised:** —
- **Notes:** **[Provisional — accepted for now, author 2026-12-30]** Lesson sentence, 2026-12-29 (Chapter 1; `planning/lesson-forms.md`). Lesson 3 pattern. The count follows the flavor, and *esquúp* takes no plural *-s*. The etymological line gives *tóem* by meaning; its source is not recorded.

### E066 {#E066}

- **Conlang:** Iip! | Énrpth | hohó.
- **Etymological:** [coined] | ended.up.with | cacao.
- **IPA:** /—/ — pending phonology pass
- **Translation:** "Yikes! I ended up with chocolate."
- **Tags:** #lesson #frame #possession
- **Cited from:** `dictionary.md` (énrp, iip, hohó)
- **Added:** 2026-12-29
- **Revised:** —
- **Notes:** **[Provisional — accepted for now, author 2026-12-30]** Lesson sentence, 2026-12-29 (Chapter 1; `planning/lesson-forms.md`). Lesson 5: the customer asked for another flavor. The end-up frame marks what was not sought.

### E067 {#E067}

- **Conlang:** Énrpth | ei | esquúp.
- **Etymological:** ended.up.with | one | scoop.
- **IPA:** /—/ — pending phonology pass
- **Translation:** "I ended up with one scoop."
- **Tags:** #lesson #frame #possession #counting
- **Cited from:** `dictionary.md` (énrp, ei (num.))
- **Added:** 2026-12-29
- **Revised:** —
- **Notes:** **[Provisional — accepted for now, author 2026-12-30]** Lesson sentence, 2026-12-29 (Chapter 1; `planning/lesson-forms.md`). Lesson 5: only the number of scoops is wrong, so the flavor is left out (author ruling 2026-12-29).

### E068 {#E068}

- **Conlang:** Baam | rímmii | benh.
- **Etymological:** mom | got.me | mint.
- **IPA:** /—/ — pending phonology pass
- **Translation:** "Mom got me mint."
- **Tags:** #lesson #frame #transfer
- **Cited from:** `dictionary.md` (baam, rímmii)
- **Added:** 2026-12-29
- **Revised:** —
- **Notes:** **[Provisional — accepted for now, author 2026-12-30]** Lesson sentence, 2026-12-29 (Chapter 1; `planning/lesson-forms.md`). Author ruling 2026-12-29. The get frame over a thing means "give", and the giver stands before it.

### E069 {#E069}

- **Conlang:** Rímmase | hohó | enhhií | a | rhip | ṙith | esprínkws.
- **Etymological:** got.myself | cacao | inside | a | cup | with | sprinkles.
- **IPA:** /—/ — pending phonology pass
- **Translation:** "I got myself chocolate in a cup with sprinkles."
- **Tags:** #lesson #frame #possession
- **Cited from:** `dictionary.md` (rhip, ṙith, esprínkws, enhhií)
- **Added:** 2026-12-29
- **Revised:** —
- **Notes:** **[Provisional — accepted for now, author 2026-12-30]** Lesson sentence, 2026-12-29 (Chapter 1; `planning/lesson-forms.md`). Lesson 4 pattern. "With sprinkles in a cup" is equally right (author ruling 2026-12-29).

### E070 {#E070}

- **Conlang:** Rímmase | thráaweii | enhhií | a | hǫ.
- **Etymological:** got.myself | strawberry | inside | a | cone.
- **IPA:** /—/ — pending phonology pass
- **Translation:** "I got myself strawberry in a cone."
- **Tags:** #lesson #frame #possession
- **Cited from:** `dictionary.md` (thráaweii, hǫ, rímmase, enhhií)
- **Added:** 2026-12-29
- **Revised:** —
- **Notes:** **[Provisional — accepted for now, author 2026-12-30]** Lesson sentence, 2026-12-29 (Chapter 1; `planning/lesson-forms.md`). Lesson 4 pattern.

### E071 {#E071}

- **Conlang:** Rímmase | hóhońt, | esquúp | thriíem.
- **Etymological:** got.myself | coconut, | scoop | three.
- **IPA:** /—/ — pending phonology pass
- **Translation:** "I got myself coconut, three scoops."
- **Tags:** #lesson #frame #possession #counting
- **Cited from:** `dictionary.md` (thriíem, esquúp, hóhońt)
- **Added:** 2026-12-29
- **Revised:** —
- **Notes:** **[Provisional — accepted for now, author 2026-12-30]** Lesson sentence, 2026-12-29 (Chapter 1; `planning/lesson-forms.md`). Lesson 3 pattern. The etymological line gives *thriíem* by meaning; its source is not recorded.

### E072 {#E072}

- **Conlang:** Eáa, | benh.
- **Etymological:** at.all, | mint.
- **IPA:** /—/ — pending phonology pass
- **Translation:** "No, mint."
- **Tags:** #lesson #speech-act
- **Cited from:** `dictionary.md` (eáa)
- **Added:** 2026-12-29
- **Revised:** —
- **Notes:** **[Provisional — accepted for now, author 2026-12-30]** Lesson sentence, 2026-12-29 (Chapter 1; `planning/lesson-forms.md`). Lessons 4 and 5: correcting a mistaken order.

### E073 {#E073}

- **Conlang:** Uu! | Baam | rímmii | thráaweii!
- **Etymological:** ooooh! | mom | got.me | strawberry!
- **IPA:** /—/ — pending phonology pass
- **Translation:** "Ooh! Mom got me strawberry!"
- **Tags:** #lesson #frame #transfer
- **Cited from:** `dictionary.md` (uu, baam, rímmii, thráaweii)
- **Added:** 2026-12-29
- **Revised:** —
- **Notes:** **[Provisional — accepted for now, author 2026-12-30]** Lesson sentence, 2026-12-29 (Chapter 1; `planning/lesson-forms.md`). Lesson 6, after the swapped ice creams are put right.

### E074 {#E074}

- **Conlang:** Retm | benh.
- **Etymological:** get.them | mint.
- **IPA:** /—/ — pending phonology pass
- **Translation:** "Get them mint."
- **Tags:** #lesson #frame #transfer
- **Cited from:** `dictionary.md` (retm)
- **Added:** 2026-12-29
- **Revised:** —
- **Notes:** **[Provisional — accepted for now, author 2026-12-30]** Lesson sentence, 2026-12-29 (Chapter 1; `planning/lesson-forms.md`). A mother orders for her children. The command form of the get frame.

### E075 {#E075}

- **Conlang:** O! | Rímmase | benh.
- **Etymological:** owe! | got.myself | mint.
- **IPA:** /—/ — pending phonology pass
- **Translation:** "Thanks! I got myself mint."
- **Tags:** #lesson #frame #possession
- **Cited from:** `dictionary.md` (o (thanks))
- **Added:** 2026-12-29
- **Revised:** —
- **Notes:** **[Provisional — accepted for now, author 2026-12-30]** Lesson sentence, 2026-12-29 (Chapter 1; `planning/lesson-forms.md`). Lesson 5, first version (`planning/lessons-plan.md` §14.6).

### E076 {#E076}

- **Conlang:** Énrpth | a | rhip.
- **Etymological:** ended.up.with | a | cup.
- **IPA:** /—/ — pending phonology pass
- **Translation:** "I ended up with a cup."
- **Tags:** #lesson #frame #possession
- **Cited from:** `dictionary.md` (énrp, rhip, a)
- **Added:** 2026-12-29
- **Revised:** —
- **Notes:** **[Provisional — accepted for now, author 2026-12-30]** Lesson sentence, 2026-12-29 (Chapter 1; `planning/lesson-forms.md`). Given by the author without marks; the acute follows the ruled *énrpth*. Only the cup is wrong, so only the cup is named. The article is plain *a*; *ei* (E067) is the numeral "one" (author ruling 2026-12-29).

---

## 6. Display conventions

This document holds the canonical record (§2). Citing documents do **not** reproduce it; they pull it in at build time with a transclusion token, and each pipeline renders it in the style that context wants. The token:

```
<!-- example: E001 -->
```

The build expands it in place, resolving the style from the host document (overridable as `<!-- example: E001 | dictionary -->`). The three target styles:

- **Dictionary (inline).** Conlang + Translation only, flowing inline in the entry's prose — conlang italicized, translation in double quotes — so the dictionary body stays dense. No block, no ID, no gloss.

  > *Rheas bémmo oų rįbii·hii. Oų riis·hii o noé.* "It's a little more chillier today, in a pleasant kind of way."

- **Reference grammar, HTML.** The aligned Conlang and Etymological chunks render as an **interactive** two-row gloss: hovering a chunk highlights its counterpart on the other row, each chunk in a distinct color. The Translation runs free below. (Leipzig is held dormant — §2.)
- **Reference grammar, PDF.** The same two rows, set in a fixed-width face with **deterministic column padding** so the chunks align in print. Translation free below.

The `|`-chunk alignment in §2 is what makes both the HTML highlight and the PDF columns possible — chunk *i* of the two rows is one unit. The renderers themselves are built in a later milestone (see `planning/examples-system-roadmap.md`, Milestones A2/G); this section fixes the contract they implement.

An inline `§E001` *mention* (as opposed to the transclusion token) resolves to a hover-card on the site, not a rendered block.

---

## Versioning notes

### v0.17, December 2026 — stress written

Author rulings, 2026-12-30: *ouhé* "go ahead" (was *óuhe*), *thriíem* "three" (*thríiem*), *ohií* "hello" (*ohii*), *esquúp* "scoop" (*esquup*), *esprínkws* "sprinkles" (*esprinkws*), *enhhií* "inside" (*enhhii*). No translation changed.

### v0.16, December 2026 — corrected forms

Author corrections, 2026-12-30: *hohó* "chocolate" (was *hoho*), *thráaweii* (*thráaei*), *ounahéth* (*ounaheth*), *thríiem* (*thriiem*), *eaá* "at all" (*eá*). No translation changed.

### v0.15, December 2026 — *rímmase*; lesson sentences accepted for now

"Got myself" is *rímmase* (was *rimmase*), also in *rímmasea* and *rímmaseto*. E064–E076 are marked as accepted for now (author, 2026-12-30). No translation changed.

### v0.14, December 2026 — settled lesson forms; `aa` for `au`

Author rulings, 2026-12-29. E064–E075 take the settled lesson spellings: *Ounaheth* (was *Ounahe ṙith*, now one chunk), *Énrpth* (*Enrpth*), *rímmii* (*rimmii*), *Eáa* (*Eaa*), *thráaei* (*thráweii*). Their etymological lines now give the sources the author named (*ei* < *a*, *rhip* < *cup*, *eáa* < *at all*, *uu* < *ooooh*; *iip* is coined). Every conlang `au` for /ɑ/ is respelt `aa` **[Provisional]** (`planning/aa-respelling.md`). "In a" is two words, *enhhii a*, in E069 and E070 (was *enhhiía*). E067 reads "one scoop", since *ei* is the numeral. No other translation changed. **E076** *Énrpth a rhip* "I ended up with a cup" added (author).

### v0.13, December 2026 — lesson sentences

**E064–E075** added: twelve sentences from the Chapter 1 lessons, in the settled spellings of `planning/lesson-forms.md`. All are cited by dictionary entries. Tag `#counting` registered. Where a word's source is not recorded, the Etymological line says so or gives the meaning, and the Notes say which.

### v0.12, December 2026 — `ä` respelt `a`

*baeįyi* "manager" (E020) and *bet bat* "pitter-patter" (E035) follow `orthography.md` v4.1. No gloss or translation changed.

### v0.11, December 2026 — notes on E002, E024 and E026

Notes updated for `verbal-system.md` v2.25, with the author's judgments on "drifted off" and "it slipped out." No conlang line, gloss or translation changed.

### v0.10, December 2026 — notes follow the four frames

Notes on E005, E016, E031 and E047 updated for `verbal-system.md` v2.24: end-up is a frame, and E016 records the author's judgment that an omitted giver defaults to "I." No conlang line, gloss or translation changed.

### v0.9, November 2026 — Dimples respell

The document's conlang forms are respelt to the Dimples orthography (`orthography.md` v4.0) by `tools/respell-dimples.mjs`: the acute for the pitch accent and any unpredictable stress, the ogonek for every nasal, `ṙ` /ɻ/, `rh nh mh` for the voiceless sonorants, `s` for `ś`, `th dh` for `þ ð`, `t` for `th` /tʰ/, `x` for /ʔ/, `ea` for `eu`, and `oö` for `oë`. Tune marks were recomputed by the v4.0 rule, with the author's per-word stress rulings taken from the explorer table. IPA, GA etyma, history (former and superseded forms) and these Versioning Notes keep their original spelling. Plan: `planning/dimples-reform-plan.md`. *Revised:* and *Added:* lines are history and keep the old spelling. Per author ruling, *ea* "at all" is *eá* and *beunheun* "went ahead" is *beąhen*; the converter also maps the paradigm spelling *beųheun* to *beąhen* (flagged for review). *beunheumm* came out *beanheamm* mechanically and awaits a ruling (`planning/dimples-reform-plan.md` §2).

### v0.8, November 2026 — *þorreiiǫ* respelling

E021 and E053 cite the duration adverb as *þorreiiǫ* (formerly *þri·ei·iiǫ*), following the author's respelling of the headword (`dictionary.md` changelog 2026-11-15). E021's etymological line now reads *for-an-eon*.

### v0.7, July 2026 — first lesson dialogue entered (lessons L3 proof of concept)

**E057–E062** added: the six dialogue lines of lesson U1-L1 "At the door" (`planning/lessons-plan.md` §5.1), piloting lessons as the corpus's third consumer (plan §7). Each line is a single attested formula interjection (*óhò*, *baurzıĩ*, *pauyiiś*, *nóè*, *meirei*, *ohô*) — conlang forms, IPA, and etymologies come from the existing dictionary entries; **no new lexicon or grammar was created**. All **[Provisional — author review pending]** and corpus-only with respect to the reference docs (transcluded only by the lesson file). Tags `#lesson` and `#lesson-only` registered per plan §7. One pragmatic call flagged for review: E060 uses *nóè* to wave off an apology, an extension of the dictionary's refusal/disbelief senses.

### v0.6, June 2026 — Translation Exercise #2 imported in full (roadmap B2)

The rest of Translation Exercise #2 imported — **E023–E056** (34 entries) — completing the TX#2 sweep (its ~12 already-integrated sentences are E001–E019). All **[Provisional — author review pending]**, **corpus-only** (transcluded nowhere until reviewed), each with a source pointer and reconciliation/conflict flags. Decisions applied (author-confirmed): **batch all of TX#2**, **reconcile spelling to canon and flag** (e.g. *ounohen*→*ounoheun*, *emii*→*ebıĩ*, *rhémmen·bèm*→*rhemmemmêm*; uncertain frame forms *retmseto*/*ritmseto*/*rennausseto* flagged for verification). **Etymological deferred for the batch:** each draft brace-gloss is captured in Notes (`Draft gloss: {…}`) rather than force-aligned, so no entry risks the equal-chunk guard; the author promotes brace→aligned Etymological on review. **Deferred (not imported):** the three negation-bearing hearsay sentences (TX#2 §B.5, *noquii*/*nokw*) — the draft itself flags them as clashing with the unsettled negation system; they wait on `drafts/negative-*`. New tags: `#speech-act`, `#reciprocal`, `#motion`, `#onomatopoeia`, `#information-structure`, `#clause-linking`. Notable: E022 (TX#2 §B.8) is an **attested** *nóuśshè* clause complementing the constructed E008. Other draft sources (`translation_exercise_1/`, `poetics.md`, `verb-concept-grids`) remain unsurveyed.

### v0.5, June 2026 — draft-translation import begun (roadmap B2, pilot)

First entries imported from the `/drafts` translation exercises per the locked draft-import bar — **E020–E022**, a pilot batch from Translation Exercise #2 (`drafts/translation_exercise_2/0615_transl_activity.converted.md`): "I spoke with the manager," "We talked for hours," "Long story short, they're hiring." All marked **[Provisional — author review pending]**; each carries a source-draft pointer, a dictionary stub-check, and explicit **conflict flags** where a draft spelling was reconciled to canon (e.g. *Rhi*→*rhii*, *rhikriitm*→*rhikriutt*, *ounohen*→*ounoheun*) — reconciled, not silently overwritten, for the author to confirm. These entries are **corpus-only**: not transcluded into any document until reviewed. Where the draft supplied a brace gloss it became the Etymological line (E020/E021 align 4/4); otherwise it is deferred (E022). Tags `#speech`, `#duration` registered. The remaining ~25 exercise sentences and the other draft sources are pending (multi-session).

### v0.4, June 2026 — grammar examples tokenized; corpus to E019 (roadmap B1b)

Tokenization of the ported grammar examples (B1b), unblocked by the greedy renderer (which shows the present Leipzig line and skips the absent etym / placeholder IPA) and the auto-regenerated previews (G0a/G0b). Changes:

- **Inline grammar blocks replaced with tokens.** `verbal-system.md` (E002–E018), `ideophones.md` (E003, E010), and `language_reference.md` (E019) now transclude their examples at build time; the corpus is the single source in fact, not only in principle. Each ported entry's Notes updated from "retained pending tokenization" to "transcluded via token."
- **Two further examples swept in (E018, E019).** The first-pass survey missed the conditional *…ebıĩ ounoheun meiknet ea* (`verbal-system.md` §5.5) and the existential *pons rheĩ* (`language_reference.md` §4) — the survey regex required a capitalized first word and did not cover `language_reference.md`. Both added; tags `#interrogative`, `#conditional`, `#existential` registered.
- **Per-call layer suppression in use.** The two cross-doc duplicates (E003, E010) render greedily in `ideophones.md` (χ gesture shown) but with `| -gesture` in `verbal-system.md`, keeping the χ convention scoped to the document that defines it — the first real use of the blockable-layer feature.

### v0.3, June 2026 — grammar examples ported (roadmap B1)

Corpus grew from one entry to seventeen: the standalone glossed example blocks in `verbal-system.md` and `ideophones.md` were swept in as **E002–E017** (roadmap Milestone B1). What changed:

- **Sixteen examples ported.** Each entry preserves the source block's layers — Conlang (now `|`-chunked, grain set by the Leipzig units), IPA (placeholders carried verbatim), Leipzig (preserved, not displayed), Translation — plus the analytical `[Placeholder]` caveats moved into Notes. GA-English paraphrases (e.g. `verbal-system.md` §6.2/§6.3) and all-placeholder paradigm skeletons (§4.3, §15) were **not** ported — they are illustrations, not attested corpus material.
- **Two cross-doc duplicates collapsed.** *Beunheumm rhentt, rhemmemmêm* (E010) and *Rhii riauset rekriiâkm nopiiem* (E003) each appeared in two documents; each is now one record, with both sites listed under *Cited from*. This is the dedup case that motivates centralization.
- **Gesture (χ) field (§2).** Added to the open schema for the multimodal (ideophone) entries that carried a χ gesture line in `ideophones.md`.
- **Deferred Etymological line (§2).** New convention: an entry may omit the Etymological line while its GA derivation is unrecoverable (source words pending dictionary batch D4). The Conlang line is chunked regardless, so the aligned row slots in later at equal count; the equal-chunk guard fires only when both lines are present. All sixteen new entries use this — none has an Etymological line yet.
- **Tag registry (§4).** Added `#concord`, `#frame`, `#frame-aspect`, `#ideophone`, `#quotative`, `#matrix-particle`, `#evidential`, `#possession`, `#transfer`.

**In-prose tokenization deferred.** The inline copies in `verbal-system.md`/`ideophones.md` are **retained**, not yet replaced with `<!-- example: EXXX -->` tokens. Flipping them waits on either the D4 dictionary batch (to author the Etymological lines) or a grammar renderer that emits the preserved interlinear — otherwise tokenizing now would drop the visible Leipzig gloss for a thinner block. Tracked in `planning/examples-system-roadmap.md` (B1). The corpus is the single source from this point; the inline copies are a temporary, flagged overlap.

### v0.2, June 2026 — chunk-aligned, open-schema, build-time source

Data-model overhaul for the centralized-examples system (`planning/examples-system-roadmap.md`, Milestone A1). Changes:

- **`|`-chunk alignment (§2).** The Conlang and Etymological lines are now split on `|` into aligned chunks (chunk *i* ↔ chunk *i*), the unit renderers highlight (HTML) or pad into columns (PDF). The build requires equal chunk counts and fails loudly on a mismatch. E001 re-encoded; content/analysis unchanged.
- **Leipzig deferred (§2).** Held dormant — no renderer emits it until the gloss inventory settles. Existing lines preserved, not displayed.
- **Open schema (§2).** Records are extensible; future fields (audio, per-chunk notes) add without migration. Parsers ignore unknown fields.
- **Build-time source only (§2, §6).** This document is no longer published as an HTML page or PDF chapter. Citing docs transclude via `<!-- example: EXXX -->`; `§EXXX` mentions resolve to a site hover-card. §6's reference-grammar display, formerly `[Open]`, is now specified: interactive aligned gloss (HTML), monospace columns (PDF), inline conlang+translation (dictionary).
- **Parser (`site/scripts/parse.mjs`).** `parseExamples` now emits `{ conlang, segments[], ipa, translation, tags, slug }` (the joined `conlang` kept for the existing hover-card). The transclusion renderers and the site-page removal land in Milestone A2.

### v0.1, May 2026 — initial scaffold

Document created as a sibling reference, parallel to `phonology.md`, `orthography.md`, `verbal-system.md`, and `dictionary.md`. Established:

- **Sibling-doc status.** This document is the single source of truth for glossed example sentences. Other documents cite entries by ID (`examples.md §EXXX`) rather than reproducing glosses inline.
- **Entry format (§2).** Five gloss layers (Conlang, IPA, Etymological, Leipzig, Translation) plus metadata fields (Tags, Cited from, Added, Revised, Notes). Stable zero-padded IDs (`E001`, `E002`, …); IDs never reused.
- **Etymological-gloss conventions (§3).** Periods for fused morphemes, parentheses for phonologically lost GA material, middle dot `·` in the Conlang line for fused-orthography morpheme boundaries.
- **Tag registry (§4).** Seeded with `#weather`, `#comparative`, `#hedging`, `#recognitional-habitual`.
- **Per-entry change tracking.** `Added` field for creation date; `Revised` field for substantive-change log inside the entry. Doc-level versioning notes here track structural changes to the document itself, not per-entry edits.

Corpus seeded with **E001** (weather / comparative / hedging). E001's IPA and Leipzig layers are flagged in its Notes as first-pass and pending author review.

**Not yet propagated.** No sibling document yet cites this file. When the first cross-reference is added, update `language_reference.md` §8 (doc set list) and `CLAUDE.md` (Document hierarchy) to register `examples.md` as a sibling reference.
