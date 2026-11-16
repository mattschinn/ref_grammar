# Typology Brief 07 — Relative Clauses & Noun Modification

**Status:** exploration document, non-canonical (see `planning/typology/README.md`) · **Written:** 2026-07-02

---

## 1. What it is

Clausal modification of nominals — "the soup **I cooked yesterday**," "the boy **standing outside**" — plus its neighbors: headless relatives ("**whoever did this**"), participial modification, and where the restrictive/nonrestrictive line falls. This is among the emptiest territories in the description: `language_reference.md` §7 lists "relative-clause-like constructions" as an open commitment and §4 defers relative clauses outright. But the language's existing habits point hard in specific directions — the design question is less "what to build" than "which of the things the language already does gets extended."

### What the conlang already commits

- **Nothing, directly.** No relativization strategy is described anywhere. **[Open]** (`language_reference.md` §4, §7).
- **The clause-combining habit is loud: dislocation + resumption is [Settled].** Full NPs cannot carry the pronominal fusions; they sit outside the clause as topics with a resumptive weak pronoun inside (`verbal-system.md` §5.4) — "argument NPs are expressed through dislocation, not through NP-agreement." A resumptive *object* clitic also exists: displaced definite objects are resumed by *-et* (`language_reference.md` §3.2.2, §4; `verbal-system.md` §13.2).
- **A fossilized GA relative is already in the lexicon:** *rhishisben* < *which is when / which has been*, the simultaneity clause-linker (`language_reference.md` §3.8) — proof the *which*-material survived the cascade (as *rhish-*) and that GA sentential relatives are viable source syntax.
- **REC is relative-adjacent semantics.** The recognitional *þ ~ y* means "you know the kind" (§3.2.1) — presupposed shared familiarity, which is what restrictive relatives *do* pragmatically. Its current domain is deverbal nominals only (*þ rishś* "the dishes, you know the chore").
- **The visibility particles already head proto-relative structures.** *hiie* X, [comment] — "(see) the americano today, it would be immaculate" (§3.7.2) is a head + predication package. But the particles are **left-periphery-only, root-clause-only**: they "do not embed under matrix predicates" (§3.7.3) — a hard constraint any particle-based relative must respect or loosen.
- **Participial morphology exists.** The progressive-shaped concord /-ıĩ/ (< GA *-ing* via the fossil-resurrection morphophonology, `verbal-system.md` §4.2.2) gives every verb an *-ing*-descended form; nothing yet uses it adnominally.
- **Adjectival modification is thin** (§3.3: ordering and stacking open; predication via *aų* X *hii*), so relatives will carry more than their GA share of the descriptive load once texts get longer.

---

## 2. Typological snapshot

**The strategy inventory.** (i) **Gap** — the relativized position is simply empty ("the soup I cooked __"); (ii) **relative pronoun** — an inflected linker signals the position (Latin, German; a European areal specialty, globally rare); (iii) **resumptive pronoun** — an ordinary pronoun fills the position (Hebrew, Arabic, colloquial English "that guy **that I met him** at the bar"); (iv) **non-reduction / correlative** — the head stays inside a fronted clause, echoed by a demonstrative in the main clause ("**which girl you saw**, that girl is my sister"; Hindi-Urdu); (v) **internally-headed** — the head sits in situ inside the RC (Lakhota, Quechua); (vi) **participial/nominalized** — a reduced verb form modifies the noun directly (Turkish, Japanese prenominal RCs).

**The accessibility hierarchy (Keenan–Comrie).** SU > DO > IO > OBL > GEN > OCOMP: every language relativizes subjects; each strategy covers a contiguous top segment of the hierarchy, and **resumption takes over as one moves down** — even English tolerates resumptives at the bottom ("the guy **that** I never know **whether he's** serious"). Participial strategies typically cover only the top (subjects, sometimes objects).

**Order correlations.** VO languages overwhelmingly place RCs after the noun; prenominal RCs cluster in OV languages (Japanese, Turkish). Correlatives are order-independent — the RC is clause-adjoined, not NP-internal.

**Headless relatives** ("the one that…," "what you said") are universal and frequently the diachronic feeder for headed strategies. **Nonrestrictive** relatives often use a laxer or paratactic strategy than restrictive ones.

---

## 3. Interactions with the current design

The prior observation that shapes everything: **the gap strategy is the un-conlang choice.** This language resumes — dislocated subjects get weak pronouns, displaced objects get *-et*, matrix-particle stacks get strong-pronoun buffers. A relative clause with a silent gap would be the only construction in the grammar that tracks a displaced argument with *nothing*. Colloquial GA supplies the resumptive source pattern directly ("my cousin **that her husband** works at the plant").

### Option A — Correlative: the dislocation grammar, completed

The RC is a topic-framed clause with internal resumption; the main clause follows and picks the head up again: roughly *[boy e nouś-et], ei beųheun split* — "(the) boy I noticed-him, he went ahead and left." Formally this **is** left dislocation (§5.4) with a clause-sized topic — the construction already exists; what's missing is only the ruling that it can restrict. **GA sources:** colloquial left-dislocation relatives (*that guy I met at the bar, he…*), which are high-frequency spoken GA.
**Interactions:** Maximal reuse — resumption machinery, topic syntax, and the topic > matrix-particle order (§11.3) all apply unchanged. The visibility particles slot in as head-markers *without violating §3.7.3*, because correlatives are root-adjoined, i.e. left-periphery structures — exactly where the particles live: *hiie* [head + RC] for a perceptible referent, *nou* [head + RC] for a discourse-given one. That yields something rare: **relative clauses whose "determiner" encodes visibility**, so restrictivity interacts with the [±VIS] dimension instead of definiteness — the definiteness-ecology pattern (§3.2.2) extended to clausal modification. Limitation: correlatives resist *embedding* (you can't easily correlate inside an object NP mid-clause) — which matches the particles' root-only restriction but caps the strategy's reach.
**Interest: very high** — the language practically already does this.

### Option B — Postnominal resumptive relatives with a *þ*-linker

A true NP-internal strategy: head + linker + clause-with-resumption, the linker from GA *that*. The cascade forecast is the fun part: *that* /ðæt/ points toward a *þ*-form — **landing in the same region as REC *þ*** (< *the*). Two sub-designs: (i) keep them distinct forms; (ii) **let them merge** — the relativizer *is* the recognitional, and every restrictive relative is recognitional-flavored: "the you-know-one that I met." Given that GA *the* and *that* are themselves etymological kin, the merger is diachronically clean, and it would complete the doublet architecture the same way the pilot brief's plural does — a third career for the *þ*-material. **GA sources:** *that*-relatives, zero-relatives, *the one(s) that…*, *you know the one*.
**Interactions:** Extends REC beyond deverbal nominals — a big grammatical promotion (§3.2.1's morphology becomes NP syntax), and it answers §3.2.1's open question "does REC occur without ITER?" with a resounding yes. Resumption inside the clause covers the low end of the accessibility hierarchy for free (*-et* for objects, weak pronouns for subjects, strong *on-X-end* forms for obliques?). Semantically it commits the language to **presuppositional relatives**: a restrictive relative asserts shared recognizability — a genuine reshaping of GA's semantic space (Appendix A.1's stated ambition). Nonrestrictive relatives then need a different route (parataxis, or Option A).
**Interest: high** — more invention than A, more reach.

### Option C — Participial modification via progressive concord

The /-ıĩ/ form (< *-ing*) used adnominally: "the dripping faucet," "the boy standing outside." **GA source:** *-ing* participials — and the morphology already exists (§4.2.2); this option is nearly free.
**Interactions:** Typologically, participial strategies cover the top of the accessibility hierarchy — subject relatives — which is exactly what *-ing* modification does in GA too. So C is not a rival to A/B but their complement: tight, determiner-less subject modification for the easy cases, clausal strategy for the rest. Interacts with brief 08's perception-complement gap ("I saw her **leaving**") — one form serves both. Placement (prenominal vs. postnominal) is open; postnominal matches the VO correlation and GA's own "the boy standing outside."
**Interest: medium-high, as a component.**

### Option D — Gap strategy

Zero-relatives inherited from GA ("the soup I cooked"). Etymologically free (zero needs no etymon) — but it fights the resumption habit, and with pro-drop still [Open] (§5.6) a subject-gap RC would be string-identical to a run-on clause. Include for honesty; expect it to lose.
**Interest: low.**

### Option E — Headless relatives via REC(-ITER)

"The one who…, what you said, whoever did this." Under Option B's merger this falls out automatically (*þ* + clause, no head noun); REC-ITER's deverbal construction (*þ rishś*) is arguably already a headless relative over events. **GA sources:** *the one that…*, *what you said* (free relative).
**Interactions:** Feeds brief 06's pseudocleft option and brief 08's nominalized complements; the three briefs converge on REC as the language's nominalization engine.
**Interest: medium — mostly a consequence of B.**

---

## 4. Flagged favorites (non-canonical)

**Bundle 1 — "Correlative visibility + participial top" (A + C).** Root-adjoined correlative relatives headed by visibility particles ([±VIS] doing the determiner work; resumption inside covering the full accessibility hierarchy), plus bare progressive-concord participials for tight subject modification. Zero new morphemes; two settled constructions extended; the [±VIS] restrictive contrast is a genuine typological novelty with a fully natural diachronic story. Cost: no NP-internal strategy — center-embedded relatives must be rephrased, which will show (and could be *made* a feature: a language that structurally resists center-embedding).

**Bundle 2 — "The recognitional relative" (B + E, C as garnish).** GA *that* and REC *þ* merge; all restrictive relatives are recognitional-presuppositional; headless relatives come free; resumption covers the hierarchy. More invention, more reach (true embedding works), and it makes §3.2.1's REC one of the grammar's central pillars. Pairs naturally with Bundle 1 rather than excluding it — correlatives for the left periphery, *þ*-relatives NP-internally — though committing to both at once should wait for translation pressure.

---

## 5. What a design session must decide (and how to force it)

1. **The strategy ruling** — A, B, C in what combination; D up or out. Force with a TX round graded down the accessibility hierarchy: "the boy **who left**" (SU), "the soup **I cooked**" (DO), "the friend **I told the news to**" (IO), "the knife **I cut it with**" (OBL), "the woman **whose violin** I borrowed" (GEN).
2. **Embedding depth** — can a relative sit inside an object NP mid-clause, or only at the periphery? This is simultaneously the ruling on whether visibility particles loosen their root-only restriction (§3.7.3) — flag any loosening as a canon change, not a footnote.
3. **The *þ* derivation** — run GA *that* through the cascade; rule merger-with-REC in or out. If merged, §3.2.1's open questions (REC without ITER; REC scope) get partly answered and must be updated.
4. **Restrictive vs. nonrestrictive** — which strategy carries each; whether [±VIS] choice on the head substitutes for the distinction.
5. **Participial placement** — pre- vs. postnominal /-ıĩ/ modification; interacts with adjective ordering (§3.3, open) and should be decided with it.
6. **Headless relatives** — confirm *þ*-clause (or REC-ITER extension) covers "what you said / the one that…"; feeds briefs 06 and 08.
7. **Prosody check** — a correlative's fronted clause presumably carries the topic phrase's intonation; whether an NP-internal relative disrupts the pitch-residue pattern on the head noun is a `phonology.md` §5.5-adjacent question (compound-prominence family).
