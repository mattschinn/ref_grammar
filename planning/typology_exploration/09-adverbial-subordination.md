# Typology Brief 09 — Adverbial Subordination & Clause Linking

**Status:** exploration document, non-canonical (see `planning/typology/README.md`) · **Written:** 2026-07-02

---

## 1. What it is

How a clause modifies or sequences with another clause: temporal ("while she cooked"), conditional ("if it rains"), causal ("because it broke"), purposive ("to buy bread"), and concessive ("although it's late") clauses; and, beneath the clause types, the architectural choice between joining full finite clauses with linkers and *chaining* reduced clauses that lean on a final full verb. Relative clauses are brief 07; complement clauses (argument positions) are brief 08; the stance connectives that color a single clause are already described and only border this feature.

### What the conlang already commits

- **Two clause linkers exist**, explicitly a class apart from the stance connectives: *rhishisben* "while, as; which is when" (< the converged GA *which is when* / *which has been* — the convergence itself is a pending phonology formalization, `phonology.md` §5.6) and *kyii* "and then, whereupon" (< GA *cue*), succession with a mild causal tint that **can carry irony or sarcasm** (`language_reference.md` §3.8, [Provisional — inventory expected to grow]). The linkers relate two clauses; the *nousso*-type connectives mark stance toward one.
- **A conditional construction exists**: the clause is bracketed by fronted inverted *ebıĩ* ("am I") and clause-final *ea* (< *at all*) — formally identical to a yes/no question, distinguished only by intonation (`verbal-system.md` §5.5, E018, [Provisional]). Conditionals are already interrogative-shaped.
- **Aspect government is attested as a subordination-adjacent mechanism**: the end-up matrix particle forces the imperfect on its clause — the clause *surrenders its aspect* but *keeps its own frame* (`verbal-system.md` §11.3). `language_reference.md` §4 flags this as the "first adjacent data" on the open question of whether an embedded verb inherits volition from its matrix. **[Open]**
- **Strong pronouns already do junction work**: the *on-X-end* phrases buffer the layers of stacked matrix particles and tag right-dislocated topics (`verbal-system.md` §5.3–5.4, §11.3) — a boundary-marking function sitting one step from clause-linking morphology.
- **A WERE-based irrealis particle is hypothesized** but uncommitted (`verbal-system.md` §5.7 [Open]) — the missing piece for counterfactual conditionals.
- Word order is broadly SVO with topic-prominent fronting; the left periphery is already densely ordered (**topic particle > matrix particle > clause**, §11.3), so any new clause-initial subordinator must negotiate a crowded slot.

---

## 2. Typological snapshot

The option space, at WALS-chapter altitude:

**Balancing vs. deranking.** The fundamental split: adverbial clauses either appear as full finite clauses introduced by a subordinator (the European "balanced" pattern) or as **deranked** forms — participles, converbs, medial verbs — stripped of some finite categories (tense, agreement, illocution) and dependent on a main verb. Most languages mix: deranked same-event adjuncts, balanced conditionals.

**Converbs and clause chaining.** In chaining languages (Turkic, Japanese, much of the Papuan and Andean world), a sentence is a string of reduced *medial* clauses closed by one fully inflected final verb, which supplies tense/aspect/mood for the whole chain. English's own free adjuncts (*"I was sitting there, minding my own business, when…"*) are a small-scale converb system — a fact that matters below, because GA supplies the source construction.

**Switch-reference.** The canonical companion of chaining: medial verbs mark whether the *next* clause keeps the same subject (SS) or switches (DS). Widespread in Papuan and North American languages; the markers are small, obligatory, and hugely disambiguating in long narratives.

**Clause types and their markers.** Temporal subordinators commonly grammaticalize from nouns ("time," "place") and interrogatives; causals from "say" verbs and from *since/for*-type sources; purposives are cross-linguistically the most likely to be infinitival/irrealis-marked (they describe unrealized events); concessives are the rarest and latest-grammaticalized. Conditionals show a **reality scale** (reality > hypothetical > counterfactual) marked by escalating irrealis machinery, and two well-known non-subordinator strategies: **interrogative syntax** (Germanic *had I known*) — which the conlang has already chosen — and **topic marking** (Haiman's "conditionals are topics"; Japanese *-ba/-tara* territory, Mandarin bare topic-protases).

**Iconicity of order.** Chained/linked clauses overwhelmingly follow event order ("veni, vidi, vici"); violations need heavy marking.

---

## 3. Interactions with the current design

### Option A — Grow the linker inventory (balanced clauses, colloquial subordinators)

Full finite clauses joined by linkers, extending the attested *rhishisben/kyii* class. **GA sources:** the colloquial subordinator stock — *'cause*, *so*, *once*, *till*, *in case*, *meanwhile*, *and then*, *turns out*. Each erodes well and, on the *kyii* precedent, each should keep an **attitudinal color** from its colloquial register (*'cause* casual-justifying, *turns out* mirative) — a linker inventory where every item carries stance is more this language than a neutral *because/although* set.
**Interactions:** Low structural activation — it reuses the §3.8 class as designed to grow. The real questions are positional: linkers presumably sit *between* clauses (attested *…rhishisben ei retmseto baurzıĩ*), leaving the clause-initial slot to topic and matrix particles; confirm a linked clause can still carry its own matrix particle (*kyii reś…* "whereupon, I gather,…").
**Interest: low-medium** — necessary baseline; the stance-colored-inventory idea is its one spark.

### Option B — The conditional built out (bracket + irrealis + topic-protasis)

Commit the reality scale on existing machinery: reality conditionals = the *ebıĩ…ea* bracket; hypothetical/counterfactual = bracket + the §5.7 WERE-irrealis particle. **GA sources:** all attested or hypothesized already (*at all*, inversion, *were*).
**Interactions:** The bracket is interrogative-shaped, so conditionals inherit the question system's properties — including clipping (*bǫëiio ea* "coffee?" suggests clipped protases: "*[ebıĩ] rain ea* — we stay"). The creative extension: **the topic system as a second protasis strategy.** The clausal know-particle *noho* raises a clausal topic "the listener expects elaborated" (`language_reference.md` §3.7.1) — typologically, that is one step from a conditional protasis (Haiman). A *noho*-clause read as "given/supposing X" would make the visibility system carry the given-vs-hypothetical line: *noho*-protasis for premises the addressee accepts, *ebıĩ…ea* for genuinely open ones. Two conditionals, split by epistemic footing — a distinction GA marks only lexically (*since* vs. *if*).
**Interest: high** — closes §5.7 and gives the visibility particles a third life.

### Option C — Converbs from the progressive concord (deranked adjuncts)

A reduced adverbial clause: main verb in progressive-shaped concord (/-ıĩ/), **no frame, no pronoun fusion** — the missing categories supplied by the main clause. *"[walking along], I went ahead and found it."* **GA source:** the participial free adjunct (*"I was sitting there, minding my own business"*) — colloquial, frequent, and already shaped like the answer; the -ıĩ concord *is* eroded *-ing*.
**Interactions:** This creates the language's first frameless verb form in running prose, which is exactly what makes it interesting: a converb clause would be **volition-neutral by construction**, inheriting its subject's stance from the framed final verb. The §4 [Open] question ("does an embedded verb inherit volition?") gets a structural answer for this clause type: yes, vacuously — the medial clause has no slot to disagree in. Aspect government (§11.3) generalizes: the final verb governs the chain the way *enniip* governs its clause. Watch the collision: progressive concord already does backdrop duty *inside* the frame system; a bare -ıĩ clause is backdrop *as syntax* — pleasingly parallel, but the parser needs the frame's absence to be audible.
**Interest: very high.**

### Option D — Switch-reference from the strong-pronoun buffer

If C gives chains, the strong pronouns give switch-reference for free: an **unbuffered** chain join reads same-subject; a **different subject** requires the *on-X-end* phrase of the incoming subject at the join. **GA source:** attested — this is the §11.3 buffering and §5.4 antitopic tagging, promoted from parseability aid to grammar.
**Interactions:** The buffer already appears "between layers" in stacked-particle constructions; extending it to chain joins is the same discourse job (re-anchor the subject) hardened into an obligatory contrast. Typologically clean (SS unmarked, DS marked is the majority pattern) and it recruits *zero* new morphemes. The volition twist from C compounds here: a chain under one go-ahead final verb narrates a deliberate multi-step act ("got up, made coffee, left — all of it on purpose"), while a DS join mid-chain hands the narrative to a new actor with the *þeren*-phrase as the pivot. Long-narrative texture — which the language, aimed at storytelling registers, will want.
**Interest: very high, and cheap.**

### Option E — Purposives from *tryna*

A purposive marker < GA *trying to* → colloquial *tryna* — irrealis-flavored, verb-adjacent, and phonologically pre-eroded. *"went out tryna buy bread."* **GA source:** colloquial gold; *so (that)* and bare *to* are backup sources but less distinctive.
**Interactions:** Purposives want irrealis and an unrealized event — the infinitive-shaped concord (prospective, per §4.2's threshold regularity) is the natural shape for the purpose verb, tying the purposive into the concord system rather than beside it. A *tryna*-marked clause with infinitive-shaped concord would read "on a trajectory toward V" — the threshold reading's syntax-level echo.
**Interest: medium-high** — small feature, strong etymon, neat concord tie-in.

---

## 4. Flagged favorites (non-canonical)

**Bundle 1 — "The chain" (C + D + E, A-lite).** Deranked -ıĩ converbs for same-event and backdrop adjuncts; chains governed by the final framed verb (volition and aspect chain-level, generalizing the *enniip* precedent); strong-pronoun DS marking at subject switches; *tryna*-purposives with infinitive-shaped concord; the linker inventory kept small and stance-colored (*rhishisben*, *kyii*, plus 2–3 recruits) for joins that need attitude. Nearly every piece is promoted from attested material rather than invented; it gives the language a narrative engine GA lacks entirely; and it answers the §4 volition-inheritance [Open] structurally. Cost: the frameless converb needs a phonotactically audible shape, and chaining wants translation-round stress on long narrative before belief.

**Bundle 2 — "The bracket and the linker" (A + B).** Balanced finite clauses throughout, a grown colloquial-linker inventory, the conditional reality scale on *ebıĩ…ea* + WERE-irrealis, and the *noho*-protasis as the given-premise conditional. Conservative, quick to commit, GA-shaped — appropriate if the author wants clause combining to stay simple so the frame system remains the sentence's star.

---

## 5. What a design session must decide (and how to force it)

1. **The volition-inheritance probe** (`language_reference.md` §4 [Open]) — elicit a two-clause sequence with matched and mismatched volition ("she barged in *while I was dozing off*"; "I got up *and left on purpose*") and see whether the dependent clause can carry its own frame. This decides balancing-vs-chaining more than any typological preference.
2. **Aspect-government survey completion** (`verbal-system.md` §11.7) — the guess/summary particles' government class; whatever chains do should generalize the same mechanism, so survey the particles first.
3. **The conditional scale** — commit the WERE-irrealis form (§5.7) and test *noho* as protasis: *noho* Christmas is coming, [then]-clause — does the reading shade from topic to condition?
4. **Linker recruitments** — derive 2–3 (*'cause*, *once*, *turns out*) with their stance colorings; each is a dictionary entry plus a §3.8 row.
5. **The DS-buffer test** — a three-clause narrative with one subject switch, once with and once without the *on-X-end* phrase at the join; if the bare version degrades, switch-reference is already latent.
6. **TX#4 candidate prompts:** "I got up, made coffee, and left." / "While she cooked, I set the table." / "If it rains, we're staying in." / "If I'd known, I would have come." / "He went out to buy bread." / "Once the show ended, everyone split." / "She kept talking, and then — no surprise — he walked out" (the *kyii* irony cell).
