# Typology Brief 06 — Content Questions

**Status:** exploration document, non-canonical (see `planning/typology/README.md`) · **Written:** 2026-07-02

---

## 1. What it is

Constituent interrogatives — the *who/what/where/when/why/how* system: the inventory of question words, where they sit in the clause, how they relate to the polar-question machinery, how questions embed, and whether question words double as indefinites ("someone/anyone"). Polar questions are already designed; this brief is about the half the docs explicitly leave open: "Content questions (who, what, where, when, why) are formed differently and are not yet systematized. **[Open]**" (`verbal-system.md` §5.5).

### What the conlang already commits

- **Polar questions: no inversion, same form as indicative, rising intonation, optional clause-final *ea*** (< GA *at all*), marking genuine binary verification (`verbal-system.md` §5.5, [Provisional]). *ea* applies to matrix-scaffolded clauses like any other (§11.3).
- **Clipped questions are licensed:** recoverable material drops — *bǫëiio ea* "(want) coffee?" (§5.5) — and the same clipping is licensed inside quoted questions (§12.3). Note what clipping quietly provides: a **frame-free** question, with no volition commitment at all.
- **The conditional is a disguised question.** *ebıĩ … ea* "whether (I) was coming" (E018) is *formally identical* to the yes/no question "am I coming at all?", distinguished only by intonation (§5.5). Subject–auxiliary inversion therefore exists in the language — but only inside this bracket. (TX#2 §17 spelled the inverted form *emii*; the canonical form is *ebıĩ* per E018 — a draft/canon discrepancy worth reconciling at import.)
- **Two content-question words already exist:** *emmáwwè* "how; in what way" (adv. interr.) and *hohô* "why; how so" (interr. part.) — both in `dictionary.md`, neither with described syntax. Their glosses overlap ("how"); the division of labor is unstated.
- **A quoted-question marker exists:** *ohei* (< GA *oh hey*) marks a quoted direct question (`verbal-system.md` §12.1, E014).
- **Embedded questions are attested:** *rhinnw* "ask" (frame-split: get-oneself = inquire, go-ahead = doubt) takes the *ebıĩ … ea* bracket as its complement (TX#2 §17).
- **The left edge is crowded and its order committed:** **topic particle > matrix particle > clause** (`language_reference.md` §3.7.3; `verbal-system.md` §11.3). And the **visibility particles do not occur in questions** (§3.7.3) — the left periphery's topic slot is simply *unavailable* in interrogatives.
- ***ęy*** (< *any*) is a strict NPI so far licensed only by *skwkw*; whether it extends to questions and conditionals is flagged open (`drafts/negative-system-sketch.md` §6.3; TX#3 §E.16).

---

## 2. Typological snapshot

**Polar-question strategies.** Final question particles are the world's most common device; intonation-only is next; inversion is a European rarity. The conlang's *ea* + intonation is squarely in the majority pattern.

**Content-question placement.** Two big types with a broad split: **fronting** (wh-word obligatorily initial — English, most of Europe) and **in-situ** (the question word sits where the answer would — Mandarin, Japanese, most of East/Southeast Asia and much of Africa); mixed systems (French, colloquial Brazilian Portuguese) allow both, with in-situ often the colloquial register. In-situ languages typically retain their polar particle in content questions or drop it; fronting languages usually forbid the combination. **Echo questions** ("You saw WHO?") are in-situ in essentially every language, including fronting ones — in-situ is the universal substrate.

**Wh-inventories.** Rarely six independent roots: *where/when* are very commonly built as "what place / what time," *why* as "for what" or "how come," *how* often from a manner noun. Question words are a normal source (and target) of grammaticalization.

**Interrogative–indefinite polysemy.** In a large minority of languages the question words double as indefinites (Mandarin *shénme* "what/anything," Japanese *dare-ka* "who-INDEF = someone"), usually disambiguated by particles or prosody.

**Cleft strategies.** Some languages form content questions predominantly as (pseudo)clefts — "the one you saw is who?" (widespread in Austronesian) — recruiting focus machinery rather than movement.

---

## 3. Interactions with the current design

### The volition problem — the seam no natural language has

Asking "did you break it?" in this language forces the asker to *choose a frame* — and thereby to presuppose the subject's volitional relationship to an event the asker, by definition, doesn't know about. GA never faces this; the conlang faces it in every verbal question. Three postures are available, and they are not exclusive:

1. **Clipping as the neutral strategy** (already licensed, §5.5): drop the frame entirely — *broke-it ea?* The grammar already owns a frame-free question form; content questions could simply prefer it.
2. **Charitable default:** the get-oneself frame as the unmarked question frame — asking presupposes *non*-volition, the socially safer guess. This makes frame choice in questions a politeness resource (feeds brief 14) — the interrogative counterpart of the malefactive-flip pragmatics already attested (§3.3 of `verbal-system.md`).
3. **Frame choice as accusation vs. sympathy:** keep both frames available in questions and let the choice be loaded — *did you go ahead and break it?* (accusation) vs. *did you get yourself breaking it?* (sympathetic inquiry). Zero new machinery; maximal expressive payoff; very much this language's style.

Whatever the content-question design, it inherits this choice — "why did you leave?" presupposes a frame just as hard.

### Option A — Wh-in-situ (the echo grammar)

Question words sit in the answer's position; the clause otherwise looks indicative; intonation (and optionally *ea*) carries interrogativity. **GA source:** the echo question — *you saw WHO?, she went WHERE?* — colloquial GA's own in-situ pattern, generalized into the default. The diachronic story writes itself: a language that eroded do-inversion (already committed — "no do-inversion," §5.5) has nothing left to front *with*; the echo strategy is what remains.
**Interactions:** Harmonizes completely with the polar design (no inversion, final particle, intonation) and keeps the crowded left edge untouched — topic > MP order never meets a wh-word. Prosody does real work, which suits a language whose suprasegmentals already carry heavy load (`phonology.md` §1.1). The visibility-particle ban in questions stays clean: nothing interrogative ever occupies the left periphery.
**Interest: high** — cheap, internally motivated, typologically solid.

### Option B — Question words as matrix particles

The two attested wh-items point somewhere specific: *hohô* is glossed an **interr. particle**, and a fronted why/how takes *clause scope* from a *fixed clause-initial position* — which is verbatim the matrix-particle membership criterion (§11: syntax, not etymology, defines the class). Under this option, fronted question words simply *join the matrix-particle class*: **topic slot (empty in questions) > WH > clause**. **GA sources:** *how come* (→ a *ho-* form; GA *how* survives as *ho* in *noho/hiho/hohô*), *what for*, and the wh-words themselves.
**Interactions:** Explains why visibility particles are banned from questions — the interrogative *occupies* the scaffold layer, and topic-raising clashes with asking. Predicts wh-questions are tenseless or aspect-governing per particle (the §11.3 government typology extends to them — does *hohô* force an aspect?). Predicts *ea*-compatibility facts: MPs take *ea* (§11.3), so "why … *ea*?" should be grammatical if wh-items are MPs — a sharp probe. Argument-questions (who/what) fit worse than adjunct-questions (why/how/when): an MP doesn't bind a gap. A natural split emerges: **adjunct wh = matrix particle; argument wh = in-situ** — which is exactly what the attested inventory (two adjunct particles, no argument words) suggests is already happening.
**Interest: very high** — it upgrades two stray dictionary entries into a system and gives the ban in §3.7.3 an explanation.

### Option C — Pseudocleft questions via the REC nominal

"The one you saw — who?" / "*what I need is*" already fused into MP.NEED (§11.1), showing the GA pseudocleft template is live diachronic material; REC-marked nominals ("the you-know-one") could head the presupposed part. **GA sources:** colloquial pseudoclefts (*the one you saw is who?*, *where it's at is…*).
**Interactions:** Recruits REC beyond deverbal nominals (a big extension — currently REC is §3.2.1 morphology on deverbal nominals only) and interacts with brief 07 (headless relatives). Heavy machinery for everyday questions; better as a *focus* construction that questions can borrow than as the default.
**Interest: medium.**

### Option D — Interrogative-indefinite polysemy

Wh-words doubling as indefinites. **GA source: thin.** GA keeps its indefinite series (*some-/any-*) morphologically separate from wh-words, and *any* has already been spent — *ęy* is the *skwkw*-paradigm NPI. The only natural route is *wh-ever* free-choice forms (*whatever, whoever*), which could yield free-choice indefinites without full polysemy. Mostly **unavailable** under the house method; the *ęy*-in-questions test (TX#3 §E.16) is the live fragment of this territory.
**Interest: low** as a system; the *wh-ever* fragment is worth one derivation.

### The derivational homework — cascade fates of the GA wh-words

Whatever the syntax, the inventory must survive the cascade, and the forecast is eventful: *which* /wɪtʃ/ → *rhish-* (already attested fossilized inside *rhishisben* < *which is when*, `language_reference.md` §3.8); *how* /haʊ/ → *ho* (attested in *noho*, *hiho*, and plausibly *hohô*); *what/where/when* all begin /w/ and shrink toward short *w-* monosyllables the cascade may merge; *why* /waɪ/ lands in the **price splinter** (four attested /ai/ outcomes, `phonology.md` §5.1); and *who* /huː/, under the /uː/-fronting that the *do* note documents ("the regular path would give a ⟨ii⟩ reflex," §13.3), threatens to surface as ⟨hii⟩ — **colliding with the see-particle *hii*** (and the predicative *hii*). That collision alone may force *who* into periphrasis (*which one* → *rhish*-compound? *what person*?) — and periphrastic *where/when* as "what place / what time" is the typological default anyway. The wh-inventory is a designed-merger opportunity of exactly the kind §8.4 of `verbal-system.md` celebrates.

---

## 4. Flagged favorites (non-canonical)

**Bundle 1 — "The echo grammar with particle adjuncts" (A + B-split + volition posture 1/3).** Argument questions (who/what) in-situ with intonation and optional *ea*; adjunct questions (why/how/when) via clause-initial interrogative particles that formally join the matrix-particle class — ratifying what *hohô* and *emmáwwè* already look like. Frame choice in questions stays free and loaded (accusation vs. sympathy), with clipping as the attested neutral escape. Nothing new is invented: every piece extends committed machinery, and the §3.7.3 question-ban falls out as slot competition.

**Bundle 2 — "Periphrasis-first inventory."** Independent of Bundle 1: commit early that the cascade's mergers are *embraced* — *who* is not rescued from the *hii* collision but replaced (*rhish*-based "which-one"), *where/when* are built on "what place/time," *why* rides *hohô*. A small survivor set (*w-* word + *ho-* particles + *rhish-*) doing compositional work, on the model of the language's other function-word families.

---

## 5. What a design session must decide (and how to force it)

1. **The cascade run** — derive all six GA wh-words (plus *how come*, *what for*, *where at*) and rule on the *who* → *hii* collision. Phonology-session item; the price-splinter bucket (`phonology.md` §5.1) gains a datum from *why* either way.
2. **Placement** — in-situ vs. particle vs. split. Best forced by a question-round translation exercise (TX#4 candidate) mixing argument and adjunct questions: "who cooked this?", "what did she say?", "why'd you leave?", "how'd it end up?", "where's the bridge?"
3. ***ea* co-occurrence** — does a content question take *ea*? (Under Bundle 1: predicted yes for particle-adjuncts, no/optional in-situ.)
4. **The frame-neutrality ruling** — is there a committed neutral question strategy (clipping? get-oneself default?), or is frame choice always live? Include minimal pairs in TX#4: "did you break it?" asked by an accuser vs. a sympathizer.
5. **Embedded content questions** — *rhinnw* + wh: does the *ebıĩ … ea* bracket extend, or do wh-complements differ? (Feeds brief 08.)
6. ***hohô* vs. *emmáwwè*** — settle the overlapping "how" glosses (manner vs. reason?) and *hohô*'s relation to the crowded *o/ho* interjection family (*ohô*, *óhò*).
7. ***ęy* in questions** — already queued as TX#3 §E.16; the answer slots straight into this feature.
