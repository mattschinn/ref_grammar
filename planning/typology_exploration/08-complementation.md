# Typology Brief 08 — Complementation

**Status:** exploration document, non-canonical (see `planning/typology/README.md`) · **Written:** 2026-07-02

---

## 1. What it is

Clause-embedding under predicates — "I know **that she left**," "I saw **her leave**," "she wants **to leave**," "I made **him apologize**," "she asked **if I was coming**" — the complementizer inventory (if any), the shapes complements take (finite, nominalized, reduced), and which complement-taking predicate classes route to which construction. The conlang is unusually far along here *without having designed the feature*: several committed systems already take clausal arguments, and the real question is whether the remaining territory needs any new machinery at all.

### What the conlang already commits

- **No lexical "say," and quotation without complementizers.** The quotative verb *o* (< *go*) hosts both direct and indirect reports, distinguished by **particle choice, not a complementizer** (`verbal-system.md` §12): indirect = *quo* alone, with the embedded clause keeping *its own shape* — *Eia quo ounoheun meiknet* "She said she'd come" (E011); direct = clause-initial *quo* + opener *o*, verbatim including its own first person (E012).
- **Quote-oneself covers reported thought, first person only** (§12.2, [Provisional]): *quo* on one's own unspoken reaction (E013); third-person inner states fall back on the adverbs *eńhii* "internally" and *rhiþoupii* "without a peep."
- **The matrix particles take a noun phrase or a full clause** (§11): *no/nii* "know (that)," *reś* "guess," *enniip* "ended up," *rhi·iiniies* "what I need is" — GA matrix clauses fused into particles, with clause scope and fixed initial position. They are **person-unmarked** (§11), disambiguated by strong-pronoun buffers.
- **Aspect government is per-particle:** *enniip* forces the imperfect on its clause; *no* imposes nothing; the guess/summary particles are unsurveyed (§11.3, §11.7 [Open]).
- **The volition-inheritance question is explicitly open, with one data point:** "does an embedded verb inherit volition from the matrix, or carry its own?" (`language_reference.md` §4 [Open]); the *enniip* datum — the scaffolded clause **keeps its own frame but surrenders its aspect** (§11.3).
- **Embedded polar questions exist:** *rhinnw* "ask" (frame-split verb) takes the bracketed *ebıĩ … ea* "whether…" complement (TX#2 §17; E018, `verbal-system.md` §5.5).
- **Manipulation is causative, not complementation:** "get X to V" with a third-party causer (§6.3); the transfer extension agglutinates recipient and theme onto the verb (*þil·tm·ę·aų·et* "filled her in on it," §13.2, E017).
- **A nominalization engine exists:** the REC-ITER deverbal nominal (§7) feeds the possession construction (§13.3), with helper-verb support — the language already treats event-reference as noun-reference.
- **Modal fusions are pronoun-bound** (§5.2): *would/could* live in the weak-pronoun paradigm, so modal "complements" (*I could V*) are monoclausal by construction.

---

## 2. Typological snapshot

**Complement shapes.** A scale from most to least clause-like: direct quote > finite complement ("that she left") > subjunctive/irrealis complement > infinitive ("to leave") > nominalization ("her leaving") > incorporated/serial verb. Languages distribute predicate classes across a subset of these.

**Givón's binding hierarchy.** The stronger the matrix predicate's semantic hold on the embedded event, the more *reduced* the complement: **manipulation** (make, force, let) takes the most reduced forms; **desire** (want, try) intermediate; **perception** (see, hear) reduced but eventive; **cognition** (know, believe) and **utterance** (say) take the fullest, most independent clauses. This correlation is one of typology's most robust.

**Complementizer sources.** The textbook paths: a quotative or *say*-verb bleaching into a general complementizer (West African *sé*, creoles, Japanese *to*, Sanskrit *iti*); a demonstrative (*that*); a preposition (*for*/*to*); *like* (English's newest). Crucially, **many languages have no general complementizer** — parataxis, quotative particles, and nominalization divide the labor. A dedicated "subordinator absent" type is well represented in the world sample.

**Embedded questions** ("ask whether/who") typically borrow either the root question form (parataxis: "she asked: is he coming?") or a conditional marker (*if/whether* — GA itself does this) — the conlang's *ebıĩ … ea* is squarely the second type.

**Direct–indirect continuum.** Deixis shift (person, tense) distinguishes them; many languages allow semi-direct forms. The conlang's particle-based split with verbatim first person in direct quotes is typologically ordinary; what is less ordinary is having *no third strategy*.

---

## 3. Interactions with the current design

### Option A — The complementizer-free partition (ratify the implicit design)

No general complementizer, ever. The territory is divided among machinery that exists:

| Predicate class | Construction | Status |
|---|---|---|
| utterance (say, tell-that) | *o* + *quo* (§12) | attested |
| reported thought (1st p.) | quote-oneself (§12.2) | attested [Provisional] |
| knowledge / evidence (know, seem, gather) | matrix particles *no*, *reś* (§11) | attested |
| outcome (end up, turn out) | *enniip* (§11) | attested |
| desire (want, need — 1st p.) | *rhi·iiniies* (§11) | attested |
| manipulation (make, get, let) | causative "get X to V" (§6.3); transfer agglutination (§13.2) | attested |
| embedded polar question (ask whether) | *rhinnw* + *ebıĩ … ea* (§5.5) | attested |
| aspectual / evaluative (finish, quit, enjoy) | REC-ITER nominal + possession construction (§7, §13) | **gap — designable** |
| perception (see her leave) | — | **gap** |

**GA sources for the two gaps:** aspectual/evaluative — colloquial GA *be done with the V-ing*, *quit it with the V-ing*, *love me some V-ing*: possession-construction syntax with a REC deverbal, i.e. zero new machinery, just rulings. Perception — GA *I saw her leaving*: the progressive-shaped concord /-ıĩ/ (< *-ing*, §4.2.2) as a small-clause complement of *nouś* "notice" (attested taking the *-ðs* onomatopoeia-object, `ideophones.md` §4 — perception verbs already take non-canonical objects). **Interactions:** every complement type is a construction the grammar already owns; the "no complementizer" claim becomes a describable typological signature. **Interest: very high** — this is arguably just *seeing* the current design, then filling two cells.

### Option B — The frame-autonomy scale (the theoretical prize)

Rank the Option-A constructions by **how much of the frame system the embedded event keeps**, and the language turns out to instantiate Givón's binding hierarchy with a *native metric*:

1. **Full autonomy** — *quo*-indirect: embedded clause keeps frame *and* aspect ("keeps its own shape," §12.2).
2. **Frame kept, aspect surrendered** — *enniip*: own frame, governed aspect (§11.3).
3. **Frame kept, aspect free** — *no*: imposes nothing (§11.3). (So even within the matrix particles, government is a per-particle dial — the §11.7 government surveys of *reś*/*nóuśshè*/*rhi·iiniies* are really measurements on this scale.)
4. **No frame at all** — causative and transfer agglutination: the embedded verb surfaces as bare concord-marked material inside the matrix's own frame (§6.3, §13.2); perception small-clauses (Option A's fill) would sit here too.

The design consequence: **the volition-inheritance question (`language_reference.md` §4) dissolves into a scale rather than a binary.** Embedded verbs don't uniformly inherit or carry volition — each embedding construction sits at a committed point on the autonomy scale, and *new* complement-taking predicates get slotted by choosing their binding degree. Semantic predictions come free: you can *report* someone's volition (quo, full autonomy) but not *manipulate* it (causative strips the frame — "making someone deliberately-V" is inexpressible below the quote level, which is a rather profound thing for the language to claim). **Interactions:** volition system (centrally), matrix particles, causative, quotative — everything. **Interest: very high** — it converts an [Open] flag into an organizing principle.

### Option C — *quo* creeps down the complementizer path

Let *quo* generalize from utterance to cognition predicates ("think/believe/hope that…") — the textbook quotative-to-complementizer drift, half-taken already (indirect *quo* is a complementizer in all but name; quote-oneself extends it to thought). **GA source:** the *be like* thought-quote, plus the attested path. **Interactions:** thought-as-inner-speech is natural here — but the first-person restriction (§12.2) must either relax (a canon change) or transmit to the new uses, leaving third-person belief reports to the matrix particles and the *eńhii/rhiþoupii* adverbs, which §12.2 already positions as the fallback. Unchecked, though, *quo*-creep flattens Option A's expressive partition into a boring general subordinator — the drift should be *bounded* by design if admitted at all. **Interest: medium** — admit at most the thought-predicate step.

### Option D — Third-person desire (the partition's soft spot)

*rhi·iiniies* covers wanting, but it is person-unmarked and speaker-anchored by its source (*what I need is…*); "**she** wants to leave" has no committed route. Candidates: (i) strong-pronoun buffering — *Rhi·iiniies … þeren* "what's needed, on her end, is…" (mechanism already used for MP person disambiguation, §11.3); (ii) the lexical stative *rhiiynii* "need/want" + REC deverbal object — "she needs the leaving" (possession construction with an abstract possessum, §13.2's pattern); (iii) causative-of-desire periphrasis. **GA sources:** all three are GA-colloquial (*what she needs is…*, *she needs the whole leaving-early thing*). **Interactions:** feeds brief 13 (mood/optative); (ii) would be the REC engine's furthest reach yet. **Interest: medium-high** — a real gap, cheaply fillable.

---

## 4. Flagged favorites (non-canonical)

**Bundle 1 — "The partition, ratified and scaled" (A + B + D-ii).** Commit that the language has **no general complementizer** and never will: utterance/thought → *quo*; epistemic-evidential-desiderative → matrix particles; manipulation → causative and agglutination; aspectual/evaluative and third-person desire → REC-ITER nominalization in the possession construction; embedded questions → *ebıĩ … ea*; perception → progressive-concord small clauses. Then adopt the **frame-autonomy scale** as the official analysis, turning `language_reference.md` §4's volition-inheritance [Open] into a per-construction commitment table and giving the §11.7 government probes a home. Nearly everything is ratification rather than invention; the two genuinely new rulings (perception small-clauses, nominalized aspectuals) each reuse existing morphology.

**Bundle 2 — "Bounded *quo*-creep" (Bundle 1 + C's first step only).** As Bundle 1, plus *quo* extends to cognition predicates *as inner speech*, inheriting the first-person restriction: *I* think/hope via quote-oneself, *she* thinks via matrix particle or adverb-supported report. The restriction becomes a person-based evidential asymmetry — you can only inner-quote a mind you have access to — which is typologically resonant (egophoric-flavored) and keeps the drift from flattening the partition.

---

## 5. What a design session must decide (and how to force it)

1. **The perception ruling** — "I saw her leave / leaving": progressive-concord small clause, *quo*-report, or nominalization? Force with TX prompts: "I heard him come in," "I watched the rain start," "I noticed her leaving early."
2. **The aspectual/evaluative ruling** — "I finished cooking / quit smoking / enjoy walking": confirm the REC-deverbal + possession-construction route and its helper-verb implications (§13.3's four-part disposition gains a fifth test case).
3. **The government survey** — run §11.7's designed probes for *reś*, *nóuśshè*, *rhi·iiniies*; each answer is a coordinate on the frame-autonomy scale.
4. **The volition-inheritance table** — elicit frame choice inside each embedding construction (TX prompts: "she said she **deliberately** left" vs. "she said she **ended up** leaving"; "I made him apologize — did *he* apologize volitionally?"). If Option B holds, write the scale into `verbal-system.md` and strike the langref §4 open question.
5. **Third-person desire** — pick among D's three candidates; feeds brief 13.
6. ***quo*'s boundary** — does it extend to cognition, and does the first-person restriction transmit? (§12.7's open question is the same item from the quotation side.)
7. **Embedded content questions** — "she asked **who came**": does *ebıĩ … ea* extend, does the wh-item stay in situ inside it, or is a new bracket needed? (Joint item with brief 06 §5.5.)
