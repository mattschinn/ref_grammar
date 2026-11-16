# Typology Brief 02 — Attributive Possession

**Status:** exploration document, non-canonical (see `planning/typology/README.md`) · **Written:** 2026-07-02

---

## 1. What it is

Possession *inside the noun phrase*: "my coffee," "Báuyà's violin," "the roof of the house" — the marking that relates a possessor nominal to a possessed head so the pair can occupy a single argument slot. Sub-questions bundled here: the locus of marking (possessor, possessum, both, neither), pronominal vs. full-NP possessors, alienability and kin/body-part splits, and the interface with the settled predicative system. **Predicative possession is out of scope** — it is [Settled] as the possession construction (`verbal-system.md` §13): the language has no everyday verb *have*, and having/getting/choosing/giving are derived from frame-plus-nominal combination. This brief is about the NP-internal side that §13 does not touch: not "I have a car" but "*my* car (is fast)."

### What the conlang already commits

- **A possessive marker from a fused GA *of*-construction is the flagged candidate** (`language_reference.md` §3.2), explicitly [Open], with two possession-adjacent items awaiting dictionary entry: *bauyǫ* "my own" and *obii* "go by (a name)" `[Lexicon: pending]`.
- **Free-standing pronominal possessives already exist.** The strong pronouns (< GA *on [POSS] end*) carry a **possessive reading** as one of their three functions: *bayen* = "mine" (`verbal-system.md` §5.3). The GA possessive determiners (*my, your, their*) are buried inside these forms — the possessor morpheme survives, but fossilized mid-phrase.
- **Predicative flavor is already volition-colored.** In the §13 construction, *Rimmaseu rhink* "got myself a drink" reads self-benefit while *Rimmaseu þlii* "got the flu" reads affliction — the frame system already distinguishes *kinds of coming-to-possess*. Lexical modulation exists too: *rib* "give" for explicit volition, *ǫ* "to own; to have" for neutral mere-having (`dictionary.md`; §13.1 cites the form as *ǫıĩ*, still `[Lexicon: pending]` there — a form discrepancy to reconcile, not resolved here).
- **The *-s* family has a fourth member waiting.** GA possessive *'s* is segmentally the same material as plural *-s*, ITER *-ś*, and the frame plural *-eus* (brief 01). Whatever the genitive's fate, it must be positioned against three siblings already in the grammar.
- **Topic syntax is possession-ready.** Left dislocation with a resumptive pronoun is the core mechanism for full NPs (`verbal-system.md` §5.4 [Settled]), and visibility particles mark fronted topics (`language_reference.md` §3.7) — the architecture for external-possessor constructions ("you know Báuyà — the violin got itself broken") is already built and waiting.
- **Definiteness ecology constraint:** possessives are listed among the means that convey definite reference in the absence of a definite article (`verbal-system.md` §7.3) — so the attributive possessive will carry referent-tracking load the moment it exists.

---

## 2. Typological snapshot

**Locus of marking (WALS).** Four types: **dependent-marking** (genitive case/clitic on the possessor — English *'s*, Turkish), **head-marking** (possessed noun carries a pertensive/possessor-agreement affix — Hungarian *ház-am* "house-my," Mesoamerica), **double marking**, and **juxtaposition** (no marking — very common; word order alone). Head-marking of possession is more common worldwide than English-style dependent-marking suggests; juxtaposition dominates in creoles and much of West Africa and Oceania.

**Order.** Possessor-before-possessum (*Genitive-Noun*) and the reverse are both common; languages frequently keep *two* constructions with different orders and weights — a tight one for pronouns/kin and a looser adpositional one for full NPs (English *my father* vs. *the father of the bride*). GA itself is a two-construction language (*'s* vs. *of*), so the conlang inherits a doublet to begin with.

**Alienability.** A major typological split (WALS): many languages distinguish **inalienable** possession (kin terms, body parts, part-whole — often obligatorily possessed, marked tightly or not at all) from **alienable** (ownable objects — marked more heavily). The generalization: inalienable possession gets the *shorter, older, tighter* construction. Oceanic languages refine alienable possession further with **possessive classifiers** (edible vs. drinkable vs. general possession in Fijian).

**Linkers and ezafe.** A well-worn grammaticalization path runs *adposition or demonstrative → invariant linker* between head and possessor: Persian ezafe, Mandarin *de*, the Semitic construct state's functional cousins. The linker typically generalizes beyond possession to all adnominal modification (adjectives, relatives) — a fact with large downstream consequences for briefs 04 and 07.

**External possession.** Many languages prefer raising the possessor out of the NP into the clause — dative-of-interest ("she broke *me* the arm," European), topic-possessor ("Báuyà, the violin broke," East Asian). Languages with strong topic architecture lean hard on this and correspondingly under-develop NP-internal marking.

---

## 3. Interactions with the current design

### Option A — Dependent-marking genitive from GA *'s*

The faithful path: a possessor enclitic *-ś/-s* on names and animates (*Báuyà-ś bayarę* "Báuyà's violin"). **GA source:** possessive *'s* directly.
**Interactions:** Joins the *-s* family as its fourth member, and this is where it hurts: on a plain noun, possessive *-ś* and any plural *-ś* (brief 01, Option A) would be string-identical, and on a deverbal nominal both collide with ITER. GA survives the same ambiguity (*the boys' / the boy's*), but GA has orthography and the conlang's diacritics would have to carry it. Phonologically the enclitic sits in the coda-erosion zone, and GA restricts *'s* to a possessor NP's *edge* (*the king of Spain's hat*) — an edge-clitic, which suits the conlang's clitic-heavy architecture (cf. *-et*, *-wiis*). Interest rises if the genitive is deliberately **restricted to the top of the animacy scale** (names, kin), mirroring GA usage statistics and brief 01's animacy line.
**Interest: medium** — workable, but it spends the *-s* material a fourth time where the doublet architecture is already crowded.

### Option B — The *of*-linker (ezafe path)

GA *of* (colloquially /ə/) fuses into an invariant linker between possessum and possessor, head-first: "roof of house" → *roof-linker-house*. Cascade sketch (unverified): /əv/ → the schwa strengthens or is absorbed; /v/ hits the open /v/-conditioning split (/ɾ/ before front vowels, /b/ before back — `phonology.md` §5.1), so the linker may surface with **conditioned allomorphy** — an *-oɾ- ~ -ob-* alternation the phonology backlog would have to ratify. **GA source:** *of*; the head-first order is inherited from the GA *of*-construction.
**Interactions:** The high-leverage question is whether the linker **generalizes to all adnominal modification** (the Persian/Mandarin trajectory) — if it does, this option quietly pre-decides relative clauses (brief 07) and adjective attribution (brief 04), which is either elegant unification or scope creep depending on the author's appetite. The linker order (possessum first) is the *mirror* of Option A's (possessor first); keeping both, GA-style, gives a weight-based split: tight preposed genitive for pronouns/names, linker construction for full NPs. Also note the article interacts: GA *of the* → linker + *o*, which the cascade may fuse further (cf. the article absorption in *hiie/nou*, `language_reference.md` §3.7.1).
**Interest: high** — a natural GA path, and the generalization question makes it the option with the biggest downstream footprint.

### Option C — Strong-pronoun possessors and juxtaposition

No new morphology: pronominal possession uses the strong pronoun's existing possessive reading in prenominal position (*bayen beikw* "my car" — lit. "on-my-end car"), and full-NP possession uses bare juxtaposition or the topic route (Option E). **GA source:** already grammaticalized (§5.3); juxtaposition needs no etymon (it is loss — of GA's determiners' independence).
**Interactions:** Maximally economical and startlingly close to available *today* — §5.3's reading 2 just needs a ruling that the strong pronoun can sit inside an NP rather than only free-standing. The cost: strong pronouns are syncretic at 2PL/3PL and carry emphatic/topic readings, so *bayen beikw* is ambiguous between "my car" and "as for me — the car…" — but the language already tolerates exactly this kind of context-resolved polyfunctionality (§5.3: "the three readings are not homonymy: context selects"). Interacts with the definiteness ecology: a possessed NP would be definite-marked *only* by its possessor, consistent with the no-article system.
**Interest: high** — the cheapest coherent system, and it makes an existing paradigm work harder rather than minting new forms.

### Option D — Alienability by construction (not by morpheme)

The split encoded not with dedicated affixes but by *which construction a noun takes*: **inalienable** nouns (kin, body parts, names — and, given the culture, perhaps a designed set: one's gestures? one's routines?) take the tight construction (juxtaposition or bare strong pronoun); **alienable** nouns require the heavier one (linker or a §13-derived participial "the car I got myself"). **GA source:** none needed for the split itself (it is a distributional fact); the heavy construction reuses B or the §13 machinery.
**Interactions:** This is where the volition system reaches into the NP: the possession construction already distinguishes self-benefit acquisition from affliction (§13.1), and an alienability split extends the same intuition — *what you inherently are* vs. *what you got yourself*. A framed possessive relative ("the flu I got (myself)") naturally colors the possession as happenstance; a go-ahead one ("the drink I went ahead and picked") as chosen. No other option lets attributive possession *mean* something volitional. Requires brief 07's relative-clause machinery for its full form, so it may need to land second.
**Interest: very high creatively, medium practically** — the most "this language" option, but it has a dependency.

### Option E — External possession as the default (topic-possessor)

NP-internal possession stays minimal; the workhorse is clause-level: possessor raised to topic with a visibility particle, possessum in the comment — *No Báuyà, o bayarę retmseto V* "you know Báuyà — the violin got itself V-ed." **GA source:** none needed; it is the existing topic architecture (§3.7, §5.4) doing possession work, on the East Asian model.
**Interactions:** Perfectly aligned with the language's topic-prominence and the dislocation-based clause architecture ("argument NPs are expressed through dislocation" — §5.4 [Settled]). The visibility contrast becomes possession-relevant: *hii*-marked possessor (present, perceptible owner) vs. *no*-marked (absent owner) — a distinction GA possessives cannot draw at all. Also composes with the §13 transfer extension (recipient-in-the-*get*-slot is already a possessor-affectee). Weakness: it cannot handle possessors inside non-topic positions ("I washed *Báuyà's* cup" mid-clause), so some NP-internal device (A–C) is still needed as a minimum.
**Interest: high** — not a competitor but the discourse layer any option should sit under.

---

## 4. Flagged favorites (non-canonical)

**Bundle 1 — "Possession without new morphemes" (C + E, D as a later layer).** Pronominal possession via the strong pronoun's existing possessive reading in prenominal position; full-NP possession via topic-possessor syntax under the visibility particles, with juxtaposition for tight (inalienable-leaning) pairs; alienability arrives later as a constructional split once relatives (brief 07) exist, letting framed possessive relatives carry volitional color ("the flu I got myself" vs. "the drink I picked"). Zero new etyma, maximal reuse of §5.3/§5.4/§3.7 machinery, and it deepens rather than duplicates the definiteness ecology. Cost: ambiguity load on the strong pronoun, and the mid-clause possessor gap must be checked in translation.

**Bundle 2 — "The two-construction inheritance" (A-restricted + B).** A tight preposed genitive *-ś* restricted to names and kin (the top of the animacy scale, where GA *'s* actually lives), and an *of*-linker for everything else — GA's own doublet, run through the cascade, with the linker's generalization to other modification left as a deliberate [Open] gate to briefs 04/07. Conservative, familiar to the GA-speaking learner in exactly the *aha* way the design goals want (`language_reference.md` A.1), but it adds a fourth *-s* morpheme and inherits GA's genitive/plural ambiguity.

---

## 5. What a design session must decide (and how to force it)

1. **The *bauyǫ*/*obii* derivations** — enter the two flagged possession-adjacent items (`language_reference.md` §3.2) and see what their morphology implies; *bauyǫ* "my own" in particular looks like it contains a strong-pronoun base and would be evidence for Option C's prenominal use.
2. **Can the strong pronoun sit inside an NP?** — a single grammaticality ruling (*bayen beikw* "my car"?) that decides most of Option C. Force with translation prompts mixing possessive and emphatic readings ("MY car is the red one" vs. "my car broke down").
3. **The genitive question** — whether GA *'s* survives at all, and if so with what animacy restriction; requires the coda-/s/ phonology ruling shared with brief 01 (one phonology-session item serves both).
4. **The *of* reflex** — run *of* + article through the cascade (the /v/-conditioning bucket, `phonology.md` §5.1, gets a forcing attestation either way); decide linker order and whether it generalizes beyond possession.
5. **Mid-clause possessors** — a translation exercise on the TX pattern with possessors in object and oblique positions ("I washed Báuyà's cup," "she sat in my chair," "the wolf's tracks were fresh") to find where topic-possessor syntax runs out.
6. **The *ǫ ~ ǫıĩ* discrepancy** — reconcile the dictionary headword *ǫ* "to own; to have" with `verbal-system.md` §13.1's *ǫıĩ* `[Lexicon: pending]`, and state how lexical owning relates to the §13 construction (register? emphasis? legal ownership?) — the answer shapes what attributive possession has to cover.
