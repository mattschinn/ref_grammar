# Typology Brief 14 — Politeness, Register, and Social Deixis

**Status:** exploration document, non-canonical (see `planning/typology/README.md`) · **Written:** 2026-07-02

---

## 1. What it is

How the language encodes social relationships and manages face: deference and self-presentation, softened requests and offers, greetings and partings, formality levels, and the register differences between intimate, careful, and outsider-directed speech. Flagged open at `language_reference.md` §7 ("politeness register and greeting forms"; "written register, formal vs. casual contrasts"), with the design intent parked at Appendix A.4.2: greetings "tied to time of day, social distance, or occasion," and — the sentence this brief takes as its charter — **"volition-marked idioms that reveal cultural attitudes toward intentionality, accident, and obligation."** The speakers' culture (anthropomorphic-animal, still being designed) is an input here more than anywhere else; several decisions below are really culture decisions wearing grammar.

### What the conlang already commits

- **A politeness lexicon is accumulating unplanned**: *belkm* "you're welcome" beside reduplicated *belkmlkm* as a welcoming greeting (TX#2); *baurzıĩ!* "come on in!" as a hospitality interjection; *meirei* "come!" (< *M'aidez*, TX#2); *pauyiis* "to apologize" / *pauyiiś* "apologies!"; *óhò* "hey!/hi!"; *ohô* "oh I see"; *þiiaii* "finally!". The cluster is conspicuously **hospitality-forward** — a culture fact emerging bottom-up.
- **A hedging inventory exists and is explicitly unfinished**: *rhiksse* "you could say", *beiskiiy* "basically", *noê* "in a way" — "all mean 'in a way, sort of, kind of' but with different colors of speaker attitude; probably need a separate session … to tease out nuance" (TX#2 §8). Plus the summary particle *nóuśshè* and the guess particle *reś* at the matrix layer.
- **A soft-command register is attested**: *reshiseto rheiiem rhilqui* "come here (real quick)" — get-oneself frame recruited for a request, softened by *rhilqui* (< *real quick*), and the clipped offer *bǫëiio ea?* "(want) coffee?" (§5.5's clipping license) — two politeness strategies already in the data without ever being named as such.
- **One register-conditioned form exists**: the reduced negator *nokw*, licensed "in fast and reportative speech" (`verbal-system.md` §10) — the first form whose distribution is stated in register terms.
- **The language talks about its own registers.** The ideophone inventory includes *rekriiâ* "speaking in dialect" (the GA exonym *Rickety Yak* is this word) and *bauwouwou* "speaking in General American" (`ideophones.md` §2) — built-in metapragmatic vocabulary. TX#2 adds, in passing, the load-bearing sociolinguistic fact: "*rickety yak* is a language between intimates."
- **Structural constraint**: pronouns are aspect carriers with a defective, syncretism-riddled fusion paradigm (`verbal-system.md` §5.2) — any pronoun-based honorific must either replicate a full fusion series or break the architecture.

---

## 2. Typological snapshot

**Politeness strategies (Brown & Levinson).** The universal core: face-threatening acts get mitigated by **negative politeness** (minimize imposition: hedging, indirection, questions-as-requests, apologizing for intrusion) and **positive politeness** (solidarity: in-group markers, claiming common ground). Grammatical reflexes include interrogative requests, past-tense distancing ("I wanted to ask"), and hedge particles. Every language does this; languages differ in how much of it is *conventionalized into form*.

**T/V systems.** A second-person distinction (French *tu/vous*) recruiting the plural, the third person (Spanish *usted* < *vuestra merced*), or an abstract noun. Historically unstable — systems arise, invert, and collapse (English lost *thou*) — and they presuppose a pronoun slot that can host the distinction cheaply.

**Honorific systems.** Beyond T/V: **addressee honorifics** (Japanese *-masu*: respect to the hearer regardless of content), **referent honorifics** (Japanese *sonkeigo/kenjōgo*: exalt the subject's actions / humble one's own — often via **suppletive verb pairs**: plain *iu* vs. humble *mōsu* "say"), **bystander/avoidance registers** (Dyirbal "mother-in-law" speech: a parallel lexicon used near taboo kin), and full **speech levels** (Javanese *ngoko/krama*; Korean speech styles) where nearly every utterance indexes the relationship.

**Greeting typology.** Time-of-day systems (European), activity-based ("Where are you going?" — widespread in SE Asia and the Pacific), well-being/consumption-based ("Have you eaten?" — Chinese), and occasion/blessing-based. Partings pattern separately (well-wishes, "go well/stay well" pairs — Bantu). Greeting inventories are a high-visibility, low-grammar cultural signature.

**Register and diglossia.** Formality can live inside one language (levels, styles) or be **outsourced across codes**: in diglossic and minority-language communities, the intimate code and the formal/outside code are different languages, and code-choice itself is the politeness system.

---

## 3. Interactions with the current design

### Option A — The volition system as politeness engine (agency etiquette)

The thesis option. The volition frames already grammaticalize exactly the parameter deference manipulates: **agency attribution**. Conventionalize the mappings — no new morphology at all:

- **Self-humbling**: frame one's own face-threatening or creditable acts as get-oneself — *I got myself intruding* (deflects imposition), *I got myself cooking* (deflects credit for a favor done). The happenstance and self-benefit readings both serve: effort admitted, agency unclaimed.
- **Other-elevating**: frame the addressee's beneficial acts as go-ahead — their favor was *deliberate generosity* (*you went ahead and fed us*).
- **The blame inversion** (the subtle half): for *costly* acts the polarity flips — the addressee's error is framed get-oneself (*you got yourself dropping it* — it befell you, face saved), while one's own error is *confessed* in go-ahead as the strong-apology register (*I went ahead and broke it* — full ownership).

**GA source:** none needed — this is deployment convention over settled grammar, and GA itself faintly prefigures it (*I went ahead and ate your leftovers* as confession; *you've gotten yourself into a state* as sympathy).
**Interactions:** This is referent-honorification (the Japanese *sonkeigo/kenjōgo* architecture) achieved with **zero new forms** — the typological rarity being that the humble/exalting resource is the core verbal paradigm itself, not a parallel lexicon. It composes with the frame-colored obligation of brief 13 (a shouldered vs. landed-on-you duty is also a politeness choice) and with brief 10's imperative split. **The risk worth stating plainly:** politeness conventionalization is the classic bleaching engine — if polite self-reports *obligatorily* use get-oneself, the frame stops meaning "non-volitional" in first person and starts meaning "polite," eroding the language's central semantic contrast (the fate of many honorific verb pairs). The design needs a stated limit: agency etiquette as *strategy* (Brown & Levinson-style, cancellable, meaning-bearing), never *grammaticalized rule*.
**Interest: very high** — the single best example in the project of new territory falling out of existing grammar.

### Option B — Hedge architecture and the request ladder

Systematize what exists into a graded mitigation scale: clipped offers (*bǫëiio ea?*) → *rhilqui*-softened requests → get-oneself-framed requests (A) → hedged assertions (*noê* / *rhiksse* / *beiskiiy*, each with a distinct attitude color to be pinned by the TX#2-§8 session this brief inherits) → matrix-layer distancing (*reś* as "I gather…", deniability). **GA sources:** all attested already; additions available from *if you don't mind*, *real quick* kin (*right quick*), and *(just) a little* (attenuator).
**Interactions:** The interrogative system (§5.5) is the load-bearer: questions-as-requests need *ea* and the clipping license, both settled. Hedge placement interacts with the left-periphery template (topic > matrix > clause) — are hedges matrix-class (fixed initial) or the mobile adverbial class TX#2 §8 contrasts them with? That classification is half of what the pending hedge session must do.
**Interest: high, mostly consolidation** — turns scattered attestations into a described system.

### Option C — The greeting and parting inventory

Design the daily-ritual surface: time-of-day greetings anchored to the attested *eiem/piiem* system (bare time-of-day as greeting — GA *morning!* — is the cheapest pattern and matches the lexicon), the hospitality cluster ratified (*óhò*, *belkmlkm*, *baurzıĩ!*), and partings built separately. **GA sources:** *how's it going* (fusable to a single greeting particle on the *matrix-clause → particle* path), *what's up*, *you good?*, *take care* and *see you* for partings — with a flag: *see you* runs through the *see*-etymon again and risks colliding with the visibility particle *hii* (a third *see*-descendant; the doublet architecture tolerates this, but the derivation should check surface distinctness).
**Interactions:** Mostly lexicon + culture (A.4.2's time-of-day/social-distance/occasion parameters are open culture questions). One grammatical hook: activity-based greetings ("where are you headed?") would lean on the interrogative and motion systems and — pleasingly — invite volition-flavored answers, making even greetings exercise the frames.
**Interest: medium** — high visibility, low structural weight; blocked mostly on culture design.

### Option D — Register as code: the intimate-language hypothesis

Ratify TX#2's aside into the sociolinguistic frame: the conlang is **itself the intimate register** — a language between intimates — with GA (or the local formal code) as the outside/formal layer, and *rekriiâ*/*bauwouwou* as the metapragmatic vocabulary for the switch. Formality is then partly **outsourced** (diglossia-style): the conlang needs rich *intimacy* machinery (hedges, gesture, ideophones, clipping) more than it needs a formal register, and the "written register" question (§7) tilts toward the written form being marked/careful rather than formal-ceremonial.
**GA source:** not applicable — a sociolinguistic frame, not a form.
**Interactions:** Explains existing asymmetries economically: why the expressive/multimodal layer is so developed (ideophones with obligatory gesture are intimate-register technology), why *nokw* varies by speech tempo rather than by addressee rank, and why the politeness lexicon clusters around hospitality rather than deference. Consequence for Option E: a T/V or honorific system becomes not just costly but *unmotivated* — rank-marking lives outside the code. **Provisionality flag:** this rests on one TX#2 aside; it is a culture-level commitment the author should make deliberately, not inherit from a parenthesis.
**Interest: high** — one sentence of canon-adjacent text, potentially organizing the whole feature.

### Option E — Form-based honorifics (T/V or speech levels)

For completeness: a V-pronoun (2PL *rhia* recruited, the European path) or addressee-honorific marking. **Flagged as available-but-poor-fit:** every weak pronoun is a fusion host, so a V-form must carry the full aspect/modal/negation series — and the paradigm is *already* defective exactly at the modal cells where 2PL syncretizes with 2SG (§5.2.2), meaning the T/V distinction would neutralize in would/could/negative clauses: a politeness system that vanishes under hedged (i.e. polite!) modality is self-undermining. Suppletive humble/exalting verb pairs would compete with Option A doing the same work compositionally. **GA source:** GA supplies no T/V to inherit (*y'all* is number, not deference) — the etymological engine is empty here, which under house rules makes the option effectively **unavailable** except by unmotivated innovation.
**Interest: low** — documented so the round records *why* the language declines the T/V path.

---

## 4. Flagged favorites (non-canonical)

**Bundle 1 — "Agency etiquette" (A + B).** Politeness entirely strategy-based: conventional (but cancellable) volition-framing for deference, credit, and blame; the graded request ladder from clipped offers through *rhilqui* and get-oneself imperatives to matrix-layer distancing; the hedge trio pinned down in its own session. Zero new morphology, maximal use of the signature system, and an explicit anti-bleaching limit written into the description. This bundle is also the natural *politeness* companion to brief 10's imperative work — the two sessions should share a translation exercise.

**Bundle 2 — "The intimate code" (D + C).** Ratify the language-between-intimates frame as culture canon, then build the greeting/parting/hospitality surface it predicts (time-of-day + hospitality cluster + colloquial-GA partings). Settles the register question at the sociolinguistic level (formality outsourced; inside the code, warmth not rank), and hands A.4.2 its first concrete culture commitments.

---

## 5. What a design session must decide (and how to force it)

1. **The conventionalization limit on agency etiquette** — strategy or rule? Decide explicitly and record the anti-bleaching rationale (first-person get-oneself must stay *meaningful*, not automatic). Force with judgment pairs: is a first-person go-ahead favor-report (*I went ahead and cooked for you*) rude, boastful, or neutral?
2. **The blame inversion** — test the costly-act flip: other's error in get-oneself vs. go-ahead (*you got yourself dropping it* / *you went ahead and dropped it*) — is the second an accusation? Own error in go-ahead as strong apology?
3. **The hedge session** (inherited from TX#2 §8) — *rhiksse* vs. *beiskiiy* vs. *noê* attitude colors, plus their syntactic class (matrix-fixed vs. mobile).
4. **The intimate-code ratification** — author decision on Option D's frame; it gates the register half of the feature and feeds A.4.2.
5. **Greeting inventory** — pick the pattern (time-of-day lean is cheapest given *eiem/piiem*), derive 3–4 greeting/parting forms through the cascade (checking the *see you* / *hii* collision), and let the culture design push back.
6. **TX hooks** — a politeness-ladder exercise: the same request ("pass the salt" / "come help me") at three social distances; a favor-thanking exchange; an apology scene; a greeting-to-goodbye micro-dialogue (which would double as the language's first *conversation* text, complementing brief 12's first narrative).
