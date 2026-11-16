# Typology Brief 03 — Case & Spatial Language

**Status:** exploration document, non-canonical (see `planning/typology/README.md`) · **Written:** 2026-07-02

---

## 1. What it is

How the language marks the roles of nominals in the clause (case, adpositions, or neither) and how it talks about space and motion: location, goal, source, path, and the deictic anchors *here/there/come/go*. Sub-questions bundled here: the fate of GA's prepositions, whether a case system emerges and where it attaches, differential object marking, spatial deixis, and motion-event typology (verb-framed vs. satellite-framed).

### What the conlang already commits

- **Preposition fusion is the flagged path.** "Many GA prepositions have phonologically fused with their hosts and are on a path toward case-like behavior. The full system remains open" (`language_reference.md` §3.6, [Open]). One specific case is already committed: *with* has grammaticalized into a verbal-complementizer-like role in the frame's complement structure (`verbal-system.md` §13; whether this generalizes is [Open]).
- **The attested fusions are mostly verb-side, not noun-side.** The transfer construction agglutinates recipient and relational material onto the *verb*: *þil·tm·ę·aų·et* "fill-PFV-them-on-it" — GA *on* surviving as the suffix *-aų* inside a verbal complex (`verbal-system.md` §13.2). A "separative satellite" *oþw* shapes verb event structure (§13.4, §4.2). GA verb-particles fuse into stems throughout the lexicon: *beussou* < *pass out*, *pikkp* < *pick up*, *piquô* < *pick out*, *rhiitsô* < *reach out* (`dictionary.md`). The relational material is sinking into the verb, not onto the noun.
- **Noun-side clitics exist but are sparse and information-structural:** the aboutness enclitic *-wiis* (< *-wise*) backgrounds its host as the clause's frame [Provisional], and the definite-object clitic *-et* (< *it*) resumes a displaced definite object (`language_reference.md` §4, §3.2.2) — a **differential-object-marking pattern in embryo**: definite objects resist the core object slot and are tracked by a clitic.
- **Clause architecture already leans head-marking.** Full NPs cannot carry the pronominal fusions; they enter by dislocation with a resumptive pronoun, "argument NPs are expressed through dislocation, not through NP-agreement on the verb" (`verbal-system.md` §5.4, [Settled]).
- **Spatial deixis has first forms:** *rheiiem* "here" (< *where I am*), *ouðeu* "there," *meirei* "come!" (< *m'aidez*), *meiktt* "arrive" (< *make it*), *reut* "bring; take; fetch" — deictically *neutral* between bring and take (`dictionary.md`). The **frame itself carries motion**: TX#2's "Go there" is *reshise ouðeu* — get-oneself + locative, no motion verb at all (`drafts/translation_exercise_2/`, MOTION).
- **A relational-noun family is quietly forming:** *hii* (< *side*, [Open]) in the *aų* X *hii* predication (`language_reference.md` §3.3), *eńhii* "inside" (< *in-side*), *ossıî* "the outside" (`dictionary.md`) — GA *side*-compounds becoming the spatial vocabulary.
- **Prosodic constraint:** stress is word-final; a preposition fusing onto the *front* of its noun lands in the maximally unstressed position, where the cascade's erosion is most aggressive (schwa crush, initial-/ə/ strengthening).

---

## 2. Typological snapshot

**Case systems (WALS).** About half the world's languages have no morphological case on nouns; the rest range from 2-case systems to 10+. The standard grammaticalization source is exactly the conlang's situation: **adpositions fusing onto nominals**. Crucially, case affixes are **overwhelmingly suffixal** — even more skewed than affixation in general — because case mostly evolves from *post*positions, and postpositions from possessed relational nouns. **Prefixal case is rare** (attested — some Berber, some Oceanic — but marginal). A prepositional language that fuses its prepositions typically yields *proclitics* that resist becoming true prefixes.

**Adpositions and relational nouns.** The other great source of spatial marking is the **relational noun**: a possessed body-part or region noun ("at the house's back") that bleaches into "behind." Mesoamerican languages run almost entirely on this. Languages freely mix a small true-adposition set with a productive relational-noun set.

**Differential object marking (DOM).** Marking objects only when they are definite/animate/topical is extremely widespread (Spanish *a*, Turkish accusative, Persian *râ*). DOM canonically grammaticalizes from topic markers and datives — and languages that displace definite objects and resume them pronominally (the conlang's current pattern) are the classic *pre-stage*.

**Head-marking vs. dependent-marking clauses (Nichols).** Languages mark grammatical relations on the verb (pronominal affixes; NPs as adjuncts — the "pronominal argument" profile), on the nouns (case), on both, or on neither (order alone, English-style). A language whose NPs enter by dislocation with obligatory resumptive pronouns is already most of the way to the head-marking pole.

**Motion typology (Talmy).** **Satellite-framed** languages put the path in a particle and manner in the verb (English *run out*); **verb-framed** languages put path in the verb and manner in an adjunct (Spanish *salir corriendo*). The historical drift *satellite > verb-framed* happens precisely when verb+satellite combinations fuse and lexicalize (Latin *ex-ire* > French *sortir*). Deictic motion ("come/go") is near-universal but the systems differ in whether "come" means motion-to-speaker only or to-addressee too.

**Spatial deixis.** Two-term (here/there), three-term (person-oriented: near-me / near-you / yonder — Japanese, Spanish), and distance-plus-visibility systems (visible/invisible "there" — common in the Americas and the Caucasus).

---

## 3. Interactions with the current design

### Option A — Prefixal case from fused prepositions

The §3.6 path run to completion: *at/on/in/to/from* become case prefixes on nouns. **GA source:** the prepositions themselves.
**Interactions:** Typologically the rare outcome (case is suffixal because its sources are postposed), and the conlang's own prosody argues against it: a fused preposition sits pre-stress in the erosion zone, so the "case prefixes" would grind toward single reduced vowels and merge with each other — an *o-/e-* mush distinguishable mainly by the following onset's mutations. That could itself be the design (initial-consonant mutation as case residue, Celtic-flavored!) but it is a phonology-heavy commitment and collides with the epenthetic-vowel pattern already attested (*ospii* "speak"). If chosen, honesty requires calling them **proclitics**, written separate or interpunct-joined, not case.
**Interest: low as case, medium as a designed mutation system** — flag the mutation reading only if the author wants a second phonology project.

### Option B — Head-marking completion: the applicative path

Lean into the attested direction: relational material lives on the **verb complex**. GA verb-particle and preposition material grammaticalizes into a small applicative-like suffix set on the frame/verb — *-aų* (< *on*: recipient/goal, attested in *þil·tm·ę·aų·et*), *-wþ/oþw*-type comitative-separative material (< *with*, attested in TX#2 *ospokwþ* "spoke-with"), locative-goal marking — while nouns stay bare and enter by dislocation as they already do. **GA source:** verb-particle syntax (*fill her in on it*, *speak with*, *run it by*, *hand it over*) — the most colloquial register GA has.
**Interactions:** This is the option the language is already choosing by itself. It completes the head-marking profile that §5.4 [Settled] began: roles read off the verb complex + pronominal clitics; NPs as dislocated topics under visibility particles. It composes with the volition system rather than beside it — the applicative suffixes sit inside the same agglutinating complex as the frames and concord, so a phonology of the seam (the §4.2.2 infixation-at-root–particle-seam machinery) already exists to host them. Consequence to accept: the language will have **no case and thin adpositions**, and learners parse verbs like *þil·tm·ę·aų·et* — long verb words, bare nouns. The glottal-*t*-under-agglutination flag (`phonology.md` §5.6) becomes urgent.
**Interest: very high** — descriptively it is barely an option; it is the attested trajectory, asking to be ratified and systematized.

### Option C — Sparse oblique enclitics (the *-wiis* family)

Noun-side marking exists but stays small and **postposed**: an enclitic set from GA material that already follows its host — *-wiis* (< *-wise*: aboutness, attested), a directional from *-ways/-ward(s)* ("go that-a-way," *homeward*), perhaps a comitative from phrase-final *along/with*. Two to four obliques, suffixal as typology prefers. **GA sources:** the *-wise/-ways/-ward* suffix family; phrase-final particles.
**Interactions:** Complements B rather than competing: B covers participants (recipients, comitatives) verb-side, C covers *adjuncts* (aboutness, direction) noun-side. Suffixal position means these enclitics land on the stressed final syllable's coda territory — phonologically protected, unlike prefixes. The *-wiis* precedent also ties them to information structure rather than pure role-marking, which suits the definiteness ecology (obliques as backgrounding devices). Watch one collision: a directional *-ways* reflex risks homophony with *-wiis* itself.
**Interest: high** — small, cheap, typologically well-behaved, already one-third attested.

### Option D — DOM ratified: *-et* and displacement as object marking

Promote the attested pattern to system: definite/topical objects are obligatorily displaced (fronted under a visibility particle or right-dislocated) and indexed by *-et*; indefinite objects sit bare in situ. **GA source:** already grammaticalized (*-et* < *it*).
**Interactions:** This is textbook DOM-genesis frozen at the interesting stage — the conlang can *be* the pre-stage language permanently, which suits the "snapshot mid-restabilization" framing (`language_reference.md` A.3). Interacts with the transfer construction's definite-possessum restriction (`verbal-system.md` §13.2 [Open]) — the same constraint, so one ruling covers both. Interacts with visibility: a fronted definite object must choose *hii* vs. *no*, meaning **object marking acquires a perceptibility dimension** GA's never had. The main work is negative: state when *-et* is obligatory, optional, and blocked.
**Interest: high, low-cost** — mostly a ratification-and-edges job, and it feeds directly into brief 07 (relatives) where resumptive *-et* will reappear.

### Option E — The *side* system: relational nouns for space

Spatial relations built on the *hii* (< *side*) family: *eńhii* "inside," *ossıî* "outside," extended by derivation to "the top side," "the back side," "the near side" — possessed relational nouns in an *aų* X *hii*-shaped locative construction. **GA sources:** colloquial GA's own relational-noun habit — *in back of*, *on top of*, *this side of*, *the far side* — plus the attested *side*-compounds.
**Interactions:** Unifies three attested facts (*hii*, *eńhii*, *ossıî*) into one productive system and gives the adjectival predication pattern (§3.3) a sibling: the same *aų … hii* shape doing space that it does for properties — one construction, two domains, exactly the reuse the language likes. Ties to brief 02: relational nouns are *possessed* ("the house's back side"), so the attributive-possession decision feeds this directly. Ties to §3.3's [Open] on *hii* < *side* — this option raises that etymology's stakes considerably. Deixis extension: *rheiiem/ouðeu* plus visibility particles could yield a **visibility-sensitive demonstrative space** ("there-visible" *hii ouðeu* vs. "there-known" *no ouðeu*) — a distance+visibility system, typologically at home in the Americas.
**Interest: very high** — productive, culturally flavorful, and it converts an etymological loose end into a subsystem.

### Option F — Motion: ratify the verb-framing drift

The cascade has already fused GA's satellites into stems (*beussou*, *piquô*, *rhiitsô*): path is now *inside* the verb, i.e. the language has drifted from GA's satellite-framing toward **verb-framing**, with the get-oneself frame serving as an all-purpose motion light verb (*reshise ouðeu* "get yourself over there"). Ratify: motion = frame + goal (unmarked), path-conflating verbs for specific paths, manner demoted to adjuncts or ideophones. **GA source:** the fusion is the cascade's own work; manner-adjunct material from GA *-style/-like* or ideophones (`ideophones.md` — onomatopoeic manner is already their job).
**Interactions:** The volition system does motion semantics for free: *go-ahead* + goal = deliberate setting-out; *get-oneself* + goal = ending up somewhere, drifting there (TX#2 already uses get-oneself for "come here / go there" — motion as something that happens to you is a strong characterful choice). Deixis: *meirei* "come!" and neutral *reut* "bring/take" suggest the language may *not* grammaticalize a come/go directional contrast, leaving deixis to *rheiiem/ouðeu* — worth an explicit decision. Manner-in-ideophones deepens the expressive layer's role (χ gestures accompanying motion-manner!).
**Interest: high** — mostly recognition of a fait accompli, plus one real choice (deictic motion verbs or not).

---

## 4. Flagged favorites (non-canonical)

**Bundle 1 — "The head-marking settlement" (B + C + D + F).** No case. Participant roles verb-side as applicative-like suffixes in the agglutinating complex (*-aų*, comitative, goal); a 2–4-member oblique enclitic family noun-side for adjuncts (*-wiis* + a directional); DOM ratified (*-et* + displacement, with the visibility choice on fronted objects); motion as frame+goal with path-conflating verbs and ideophone manner. This is the language's own attested trajectory in all four parts, it completes the §5.4 head-marking architecture, and it concentrates new phonology exactly where machinery exists (the agglutination seam). Cost: long verb words need the pending glottal-*t*/agglutination phonology session, and learnability of the verb complex should be stress-tested in a translation round.

**Bundle 2 — "The side world" (E + F, B-lite).** Space runs on the possessed relational-noun system (*hii* family) inside the *aų … hii* construction; motion as in F; verb-side marking kept to the already-attested items without expansion. Smaller commitment, high flavor, and it makes the §3.3 *hii* etymology and brief 02's possession choice load-bearing. Choose this if the author wants space *lexical and constructional* rather than morphological.

---

## 5. What a design session must decide (and how to force it)

1. **Ratify the applicative reading of *-aų*** — confirm the segmentation of *þil·tm·ę·aų·et* (`verbal-system.md` §13.2's pending confirmation) and rule whether *-aų* (< *on*) can attach to other verbs; one new derivation ("hand it to her," "run it by them") decides productivity.
2. **The preposition inventory triage** — list GA's core prepositions (*at, in, on, to, from, for, by, with, of*) and assign each a fate: verb-side suffix, noun-side enclitic, frozen inside lexicalized forms, or lost. This single table *is* most of the case decision; §3.6 stays honest only if every preposition has a stated path.
3. **DOM conditions** — when is *-et* + displacement obligatory vs. blocked (definiteness only, or animacy/topicality too)? Force with a translation set crossing definite/indefinite × animate/inanimate objects ("I washed the cup / a cup / Báuyà / a wolf").
4. **The *hii* etymology** (`language_reference.md` §3.3 [Open]) — settle *side* vs. *sii*, because Option E's whole system hangs on it; then derive two new relational nouns ("behind," "on top") as pilots.
5. **Deictic motion** — decide whether a come/go contrast is grammaticalized or left to *rheiiem/ouðeu* + frames; force with prompts where GA *come* and *go* contrast minimally ("I'm coming home" vs. "I'm going home" said from inside/outside).
6. **A MOTION+SPACE translation exercise** (TX#4 candidate) — goals, sources, paths, vehicles, and caused motion ("she drove the carrots to town"), mixing both frames, to stress-test F's frame-as-motion-verb claim and surface the missing source/"from" marking, which no attested material yet covers.
