# Typology Brief 13 — Mood and Modality beyond the Matrix Particles

**Status:** exploration document, non-canonical (see `planning/typology/README.md`) · **Written:** 2026-07-02

---

## 1. What it is

How the language talks about the non-actual: possibility, necessity, obligation, permission, ability, wishes, hypotheticals, and counterfactuals — everything `verbal-system.md` §14 currently holds as placeholders. The imperative is excluded here (it is brief 10's territory; §14 lists it as its first placeholder), and evidentiality is treated as substantially settled (the guess/know-that particles plus the visibility-particle division of labor, `language_reference.md` §3.7.4) — this brief covers its *edges* only.

The feature's defining peculiarity: the conlang does not lack modality — it has modal machinery in **four different places already**, none of them coordinated:

- **Pronoun fusions** (`verbal-system.md` §5.2): prospective/conditional *would* (*ew, rhiw, eyt…*) and ability *could* (*ekw, rhikw…*), fused into the weak pronoun, **restricted to pronouns** — no nominal-subject modal without a resumptive pronoun, and 2PL/3PL syncretize with singulars at every modal cell (§5.2.2).
- **Matrix particles** (§11): the really-need particle *rhi·iiniies* (< *what I need is*) codes "want and, more weakly, must" — §11.4 says outright that it "carries the desiderative territory §14 anticipates"; the guess and know-that particles carry the epistemic-evidential territory.
- **Negation algebra** (§10.1): NVOL.NEG stacked over VOL.NEG composes obligation — "cannot fail to do" → "must do" — the language's only *derived* modal.
- **The frames themselves**: §14's opening concedes the go-ahead/get-oneself contrast "arguably is mood" — volition is subject-oriented modality by another name.

Add two committed-adjacent items: the **WERE irrealis** (§5.7 [Open]) — hypothesized from GA *if I were / wish I were*, "an analytical irrealis particle operating above the pronominal layer," form and distribution uncommitted — and the **conditional construction** *ebıĩ … ea* (§5.5), formally identical to a yes/no question minus the rising contour. §14's open questions: whether a separate *want-to*-derived optative exists beside the really-need particle, and whether further evidential machinery exists.

---

## 2. Typological snapshot

**The modal map.** The standard organization crosses **strength** (possibility vs. necessity) with **flavor**: **epistemic** (speaker's assessment: "must have left"), **deontic** (obligation/permission: "must leave", "may leave"), and **dynamic** (subject-internal ability/volition: "can swim", "will = wants to"). Most languages' modal exponents are polyfunctional across flavors (English *must*: deontic and epistemic), and the drift direction is one-way: **deontic → epistemic** is a robust grammaticalization path, as are *obligation → future*, *want → future* (*gonna*, *will*), *ability → root possibility → permission* (*can*), and *possession → obligation* (Latin *habere* → Romance futures; English *have to*, *gotta*).

**Mood marking.** Realis/irrealis as a binary supercategory is typologically real but leaky (its content varies language to language; futures and habituals fall on different sides in different systems). Marking loci: verbal inflection (Romance subjunctive), particles (very common — clause-initial or second-position irrealis particles), auxiliaries (Germanic modals), and clitic/fused subject material (rare but attested — which is what the conlang's pronoun fusions are). Conditionals commonly split **realis vs. counterfactual** with different marking (English *if I go* vs. *if I went/were to go*).

**Scope hierarchy.** Cross-linguistically, when modal flavors co-occur, epistemic scopes over deontic scopes over dynamic (the Cinque-style hierarchy): "she **must** [epist] **have to** [deont] **be able to** [dyn] …". Languages differ in whether the hierarchy is visible (stacked forms) or covert. Nonstandard GA **double modals** (*might could*, *might should* — Southern US) are a rare overt stacking in the source language itself.

**Futures.** WALS-scale: about half the world's languages have no inflectional future; prospective aspect, temporal adverbs, and modal/intentional forms cover the territory. A dedicated future is the *least* necessary TAM category.

---

## 3. Interactions with the current design

The centerpiece question: is the four-locus scatter a *mess to consolidate* or a *system to ratify*? Read as a system, the scatter tracks the typological scope hierarchy with unusual transparency:

| Locus | Height | Flavor it owns |
|---|---|---|
| Matrix particles (clause-initial) | highest | epistemic/evidential stance, desire-necessity |
| Negation stacking (frame-level) | middle | derived deontic necessity |
| Frames | middle | volition (subject-oriented) |
| Pronoun fusions (on the clitic) | lowest | dynamic ability; hypothetical *would* |

Speaker-stance modality sits outside the clause; subject-oriented modality sits fused to the subject. The language *wears the Cinque hierarchy on its surface*. The options:

### Option A — Ratify distributed modality (the scatter is the design)

Document the locus-to-flavor map above as the system; add nothing except where a flavor has no home. Gap audit: **epistemic necessity** ("must have V-ed") — arguably derivable as *reś* + past clause; **epistemic possibility** ("might V") — genuinely homeless: *reś* is evidential (one remove), not possibility, and the *would/could* fusions are hypothetical/ability. Candidate fill: an adverb from GA *maybe* or *(I) might could* (see Option D). **Permission** — homeless; see Option C.
**GA source:** none needed beyond the fills.
**Interactions:** Maximal harmony — every existing dependency (modal fusions requiring resumptive pronouns §5.4, matrix stacking with buffering §11.3) stays untouched, and §9.5's "system's overall name" question gains a candidate framing: the verbal system as a **height-transparent modality architecture**. The §14 placeholder section becomes a short chapter *mapping* rather than introducing forms.
**Interest: high** — the low-morphology option that makes the language's architecture legible.

### Option B — Obligation from the possession construction

Derive *have-to* deontics inside the settled possession construction (`verbal-system.md` §13): possession of an infinitival/clausal possessum = obligation, the *habere*-path and colloquial GA *gotta* (< *got to*) in one move. The possession construction already derives having, getting, choosing, and giving from frame-plus-nominal combination; "having-to-V" is the same combination with a verbal possessum.
**GA source:** *gotta / got to* — maximally colloquial, pre-eroded, and built on the exact *get/got* material the construction already grammaticalizes.
**Interactions:** The richest option. It gives obligation **two exponents with different colorings** — nested negation's "cannot fail to" (§10.1: obligation as inescapability, no way out) vs. possession-*gotta* (obligation as a *burden carried*: something one *has*) — a distinction natural languages gesture at but rarely grammaticalize this cleanly. It also feeds §13.5's open questions (what possessum types the construction licenses) and creates a testable prediction: obligation should inflect like possession (frame choice coloring it — a *deliberately shouldered* obligation in go-ahead vs. an obligation one *ended up with* in get-oneself). Risk: collision with the really-need particle's weak-obligation reading — three necessity exponents need a division of labor (proposal: particle = want/need stance, *gotta*-possession = external burden, nested negation = inescapability).
**Interest: very high** — grammar-internal, showcase-grade.

### Option C — Commit the WERE irrealis as the counterfactual pivot

Promote §5.7's hypothesized particle: an analytical irrealis particle (< GA *were*: *if I were, wish I were, as if*) above the pronominal layer, splitting conditionals into **realis** (*ebıĩ … ea*, the attested question-shaped conditional) vs. **counterfactual** (WERE-marked), and supplying the optative ("wish") frame §14 asks about — *wish I were* is already in the particle's source set, so the optative may be the same particle with no antecedent clause.
**GA source:** committed in outline (§5.7); *as if* suggests a possible clausal/comparative extension.
**Interactions:** Cleanly stratifies with the pronoun fusions: *would* (fusion) marks the consequent, WERE (particle) marks the antecedent/wish — mirroring GA's own *if I were… I would…* concord, fused at two different heights. Interacts with the question system (§5.5): realis conditionals are already segmentally identical to questions, so the WERE particle becomes the *only* segmental signal of counterfactuality — prosody-free written register implications worth flagging. Permission gap fill (from Option A) could ride the same session: GA *go ahead* is itself a permission formula, suggesting permission may belong to brief 10's imperative territory rather than here (cross-reference, don't duplicate).
**Interest: high** — closes an existing [Open] rather than opening new ground.

### Option D — New matrix-layer modals from colloquial GA

Recruit further eroded matrix clauses on the §11.5 path: ***supposed to*** (colloquial /səˈpoʊstə/ "posta") — deontic expectation, weaker than obligation, "the norm says"; ***better*** (< *you better*) — advisive with a threat edge; ***bound to*** — predictive necessity. Double modals (*might could*) suggest not a new form but a **stacking license**: matrix particle over modal fusion (*reś* + *ekw*-series ≈ "might could") — worth one judgment probe, since §11.3's stacking machinery already exists.
**GA sources:** as listed; all high-frequency colloquial.
**Interactions:** Each candidate must pass §11's syntactic membership diagnostics (clause scope, fixed initial position) or fall into the connective/adverb classes instead — *better* especially could pattern as an imperative-adjacent particle (brief 10 overlap). Inventory pressure: the matrix class is small and legible at five; tripling it dilutes the "home of the only tense" story. Recruit at most one or two, and only for genuinely homeless flavors (deontic expectation is the best-motivated gap).
**Interest: medium** — good etyma, but the class's smallness is a feature.

### Option E — A dedicated future

A *gonna*-source future (GA's most eroded intentional). **Flagged as available-but-contra-design:** the language's identity stakes a claim on tenselessness below the matrix layer (§11: aspect on pronouns, tense *only* in the particles). Prospective *would*-fusions + temporal adverbs + non-past *enp* ("will end up") already cover the territory the way half the world's languages do. If *gonna* enters at all, the coherent landing spot is as a **volitional-intentional adverb or frame coloring**, not a tense.
**Interest: low as a future; the *restraint* is the design choice worth recording.**

---

## 4. Flagged favorites (non-canonical)

**Bundle 1 — "The overt hierarchy" (A + C).** Ratify the four-locus map as the modality architecture — each height owns a flavor, documented as such in a rewritten §14 — and commit the WERE irrealis as the counterfactual/optative pivot, completing the hypothetical layer the *would*-fusion already half-builds. Near-zero new morphology; one existing [Open] closed; and a characterful trait (modality legible by *position*) named and kept. *(Claim recalibrated 2026-07-05 after author pushback: modal ordering itself follows the universal Cinque hierarchy, so ordering-by-height is not distinctive per se — what is distinctive is the clean **segmentability** of each modal flavor at its hierarchy height, with no fusion or movement scrambling the surface, plus the fact that modality out-invests tense. See `00-synthesis-and-direction.md` §2.)*

**Bundle 2 — "The burden and the trap" (B, over Bundle 1's base).** Add possession-derived *gotta*-obligation, giving necessity a three-way expressive split: *rhi·iiniies* (felt need), possession-obligation (carried burden — and frame-colorable: shouldered deliberately vs. landed on you), nested negation (inescapability). The most conlang-flavored deontic system on the table, and a second showcase for the possession construction. Costs a careful division-of-labor session and one new high-frequency derivation (*gotta* through the cascade).

---

## 5. What a design session must decide (and how to force it)

1. **The locus map's gaps** — audit each modal flavor × strength cell against the four loci; commit fills only for genuine holes (epistemic possibility, deontic expectation, permission — the last possibly deferred to brief 10, given *go ahead*'s permission etymology).
2. **WERE's form and syntax** — run *were* through the cascade; decide position relative to the topic > matrix > clause template (§11.3) and whether it stacks under matrix particles (*reś* + WERE = "I guess I'd have…").
3. **Obligation's division of labor** — the three-exponent split (need-particle / possession / nested negation); force with a translation triplet: "I want to leave" / "I have to leave (boss's orders)" / "I can't not go."
4. **The double-modal probe** — *reś* + *could*-fusion for "might could"; one judgment item.
5. **Whether frame choice colors obligation** — "I took on the duty" vs. "I got stuck with the duty" under Option B; a TX prompt pair.
6. **Aspect government of any new particle** — settle it at admission time (the §11.7 lesson: unsurveyed government blocks downstream design).
7. **TX hooks** — a modality-ladder exercise in TX#2 style: ability, permission, weak/strong obligation, wish, counterfactual regret ("if I'd left earlier…"), each in both frames where sensible.
