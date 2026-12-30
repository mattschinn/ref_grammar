# Language Reference: Working Sketch

**Version:** v3.34 (December 2026)
**Predecessor:** v2.7 and earlier — see §9 (Versioning Notes).

A starting-point descriptive grammar for the conlang, an a priori language derived from General American English (GA) through a designed cascade of regular sound changes and grammaticalizations. Many features are still under analysis; this document captures current commitments and flags open questions. It is the top-level document of a set — see §8 for the full document hierarchy.

---

## How to read this document set

Conventions used throughout this document and its siblings:

- **GA reconstructions** are written in italics with an asterisk (*sodium*), marking them as the proto-form. **Conlang surface forms** appear in plain italics (working orthography, diacritics included) or in slashes /…/ for phonological discussion.
- **Status tags:** **[Settled]** — committed; downstream design depends on it. **[Provisional]** — current best analysis, expected to hold but open to revision. **[Open]** — explicitly undecided, flagged for future commitment. A section may open with a **Status** line giving its default: an untagged claim inherits it, and an inline tag marks an exception. In this document, read untagged description in a section without a Status line as **[Provisional]**; the sibling documents tag their claims individually.
- **Examples** aim for a four-line format: conlang orthography, IPA, morpheme-by-morpheme gloss (Leipzig conventions), free translation. Where the conlang surface form is not yet derivable, a GA-calque stand-in is used and flagged `[Placeholder: …]` — unflagged calques are errors, not data.
- **Co-speech gesture** is notated with the channel marker **χ** (Greek *kheir*, "hand"): in an interlinear example, a line prefixed χ after the gloss describes a conventionalized gesture accompanying the form. The convention is defined and used in `ideophones.md` §6.
- **Glossing** uses the compact tags registered in `terminology-registry.md` (VOL, NVOL, REC, ITER, VIS, NVIS, HAP, SELF.BEN, THRESH, BACK, …). Running prose spells terms out; each spelled-out term and its gloss tag are paired in the registry.
- **Terminology** follows `terminology-registry.md`, the canonical registry of the conlang's descriptive terms, their shorthands, and their naming history. A term marked there as retired may appear in older versioning notes but not in current prose.
- A **mora** — the unit of syllable weight, roughly one beat of vowel — appears throughout prosodic discussion: a short vowel is one mora, a long vowel two, a syllabic consonant one.
- **Abstracts and stubs.** Each sibling deep-dive document opens with an architecture-level **Abstract**. Sections of this document whose topic has a sibling contain only an assembly directive and a copy of that Abstract (an *orientation abstract* — non-normative, regenerated from the sibling, never hand-edited). The full grammar PDF is assembled as Part-per-document concatenation; cross-references are filename-based and survive assembly.
- **Analytical notes** (blockquotes beginning *Analytical note* or *Origin*) carry justification, history, and diachronic background. They are skippable: the body prose alone is a complete synchronic description.

---

## 1. Introduction

The conlang is an a priori language derived from GA through a designed cascade of regular sound changes and grammaticalizations: sound shifts handle the vocabulary, which is therefore *latent* rather than novel, while the intellectual ambition lives in the grammar, which reshapes the semantic space. The phonology is largely settled in its rule set; the grammar is more open and is being refined as design proceeds.

The project's design goals — the relationship it cultivates to GA, and what counts as success — are collected in **Appendix A.1**.

### 1.1 The language at a glance: a comparison with GA

**Status:** **[Provisional]**

GA makes a speaker say when an event happened and leaves the subject's part in it optional. The conlang makes a speaker say how the subject was involved, and says less about time. A GA speaker can add that someone *went ahead and* left, or *ended up* leaving; in the conlang, every clause built on a verb frame says whether the subject decided on the event, never sought it, took part with a weaker will or brought it about in someone else. One verb can therefore cover what GA splits in two: *beassou* (< *pass out*) is "go to bed" in the volitional go-ahead frame and "fall asleep" in the end-up frame.

<!-- example: E005 -->
<!-- preview E005 · auto-generated from examples.md · do not edit -->
> *Enniip ounohean splitn.*  
> Ended-up going-ahead-and splitting.  
> MP.ENDUP.PST LVC.VOL.IPFV split-CONCORD  
> "It ended up that (they) went ahead and left."  
<!-- /preview -->

The opening end-up frame says that things turned out this way, the go-ahead frame inside it says that leaving was deliberate, and no word names who left.

| Area | GA | The conlang | Details |
|---|---|---|---|
| **The subject's involvement** | Optional, added by phrases such as *went ahead and* or *ended up* | Obligatory in every framed clause | `verbal-system.md` §1 |
| **Time** | Tense in every full clause; one modal, the perfect and the progressive combine (*wouldn't have been reading*) | Mostly aspect, the shape of an event in time; the clearest tense contrast is on some clause-initial particles, and whether the frames' past forms mark tense or completion is **[Open]** | `verbal-system.md` §2–3, §9.7, §11 |
| **Source of knowledge** | Optional phrases (*I guess*, *apparently*) | A small set of particles, including one for hearsay and inference | `verbal-system.md` §11 |
| **Marking on the verb** | Little: third-person *-s*; objects and prepositions are separate words | More: get-oneself frames mark person and number, and "it" and prepositions can fuse into the verb | Appendix A.3 |
| **Noun subjects** | Inside the clause (*my brother is late*) | Outside it, picked up by a pronoun, like colloquial *my brother, he's late* | `verbal-system.md` §5.4 |
| **Description** | A large, open class of adjectives, some usable as nouns (*the weak*) | A small, closed class; a quality is often phrased as a location ("on the nippier side"), and internal states are verbs | §3.3 |
| **Emphasis and focus** | Largely intonation (*I'M walking*) | Word order, particles and strong pronouns; the role of intonation is **[Open]** | §3.5, §3.7, Appendix A.7 |
| **Stress and pitch** | Bundled on one syllable, often early in the word | Usually apart: stress near the end, pitch where GA had its stress | `phonology.md` §3.3–3.4 |
| **Sound sequences** | Consonant clusters at both ends of a syllable; few vowels in a row | Long clusters at the start, few consonants at the end, frequent runs of vowels (*hóiiǫ* "salt"), and strings of vowelless syllables after the stress (*hoxnxnts* "face") | `phonology.md` §3.1, §3.5 |

**The verbal system is differently complex, not simpler.** It lacks GA's long auxiliary chains, but its get-oneself frame alone distinguishes three ways of being less than fully willing: the subject worked against resistance, is on the verge of acting, or was in the midst of something when something else happened (`verbal-system.md` §3.3).

**What stays close to GA.** The vocabulary is inherited, though sound change disguises it, nouns still form plurals from GA *-s* and the irregular plurals (§3.2), and word order inside the clause is broadly subject–verb–object (§4).

---

## 2. Phonology and Orthography

<!-- assemble: phonology.md -->

> **Orientation abstract** — canonical content in `phonology.md`. This text is copied from that document's Abstract; edit it there, never here.
>
> The phonology derives from General American English through a designed cascade of regular sound changes, frozen at a synchronic stage. Its character: a small, reorganized consonant inventory; widespread vowel clusters and long vowels from intervocalic elision; permissive onsets against restricted codas; post-stress syllabic-consonant material housed in a prosodic appendix; and pitch dissociated from stress, analyzed as the residue of GA prominence where stress migrated into the word's final vowels. Suprasegmentals — pitch, length, nasalization, breathy voice — do as much expressive work as segments. This document is the canonical reference for the inventories, the syllable and metrical structure, the rule cascade with worked derivations, and the phonological open-questions backlog.

<!-- assemble: orthography.md -->

> **Orientation abstract** — canonical content in `orthography.md`. This text is copied from that document's Abstract; edit it there, never here.
>
> The writing system is Latin script with load-bearing diacritics in the manner of Vietnamese: the marks are not decorative, and ignoring them collapses minimal pairs. The marks follow one plan. The tune of a word — its pitch accent and its stress — is written above the letter, with the acute. In a word of two or more syllables the stress is always written. Nasality is written below it, with the ogonek. Voicelessness, the dental fricatives, the glottal stop, length and gemination are spelled with letters. Several conventions deliberately invert what a GA-literate reader expects, including `s` read as [z], `x` as a glottal stop, and doubled vowels that never mark length. This document is the canonical reference for the grapheme inventory, the diacritic placement rules, and the open spelling questions.

## 3. Morphology

This section is more provisional than the phonology, though several pieces are now settled enough to commit. The verb system is treated as a sibling document (`verbal-system.md`); §3.4 below is its orientation stub.

The noun-side subsections (§3.2 Nouns, §3.3 Adjectives, §3.5 Pronouns, §3.6 Adpositions, §3.7 Demonstratives and topic particles, §3.10 The side and end constructions) currently live in this document. Possession (§3.2.3), description (§3.3) and §3.10 share one pair of constructions and would move together. If they reach maturity together — most are still light or open — they may spin out into a sibling `nominal-system.md` parallel to `verbal-system.md`. §3.7 is the most developed of the set and the natural anchor for that future grouping; pending the spin-out, §3.7 is the *canonical home* for the visibility-particle system and is therefore deeper than this document's usual summary altitude.

### 3.1 Word-Class Inventory

The major content classes — nouns, verbs, adjectives — are inherited from GA and largely intact, though boundaries blur where grammaticalization has fused phrases.

A closed class of grammaticalized markers carries volition, aspect, polarity, and defective person/number agreement (agreement that is real but does not distinguish every person/number combination). These appear bound to verbs in the **frame** (technically, the light verb complex) and behave as inflection rather than as independent words. A second grammaticalized pair — the **recognitional marker** (from GA *the*) and the **iterative marker** (from GA plural *-s*) — operates on deverbal nominals: morphology in §3.2.1, the construction they build with the frames in `verbal-system.md` §7 and §13.

Alongside these sits an **expressive class** — the **ideophones** — words that depict the manner of an event (paradigmatically a speech act) rather than naming it: phonotactically marginal, verbalizable, and paired with co-speech gesture. They are treated as a sibling document (§3.9).

### 3.2 Nouns

Noun morphology in the working draft is light. Number marking is consistent and largely transparent (deriving from GA *-s* and irregular plurals); irregular plurals tend to be preserved or have undergone independent sound changes that obscure the alternation. A noun takes no plural *-s* when a counting numeral follows it (§3.2.4). No derived plural forms have yet been entered in the dictionary to exemplify this. **[Open: example plural pairs pending dictionary work]**

GA's mass/count line is not inherited wholesale: some GA mass nouns are reanalyzed as **count**. *riųs* "news" takes the article and pluralizes on the "a news / the newses" pattern, behaving as an ordinary count noun. **[Provisional]** `[Lexicon: riųs pending]`

Possession inside the noun phrase is described in §3.2.3. No case-like marking is expected: inherited GA prepositions fuse into the verb complex, not onto nominal heads, and the noun side has only a small innovated layer of spatial prepositions (§3.6, **[Open]**). The naming verb *obii* "go by (a name)" is possession-adjacent and awaits a dictionary entry. `[Lexicon: obii pending]`

A distributive element *-aa* (from GA *all*) is attested fused onto object marking (*rheashiię·aa* "cherishing it all"); its place in number marking is **[Open]**. `[Lexicon: -aa pending]`

#### 3.2.1 The recognitional and iterative markers

Two grammaticalized morphemes operate on **deverbal nominals** — a verb's action treated as a noun:

- **Recognitional marker (REC)** — descended from GA *the*. Marks shared-knowledge type reference: "you know the kind." Not a definite article (`verbal-system.md` §7.3). Surface forms: *th* before consonants, *y* /i/ before etymological vowels, inheriting the GA allomorphy.
- **Iterative marker (ITER)** — descended from plural *-s*. Adds a repeated-instances reading on top of the type-marking. Surface form: *-s*.

They stack productively — REC alone gives shared-knowledge type reference; REC + ITER adds iterated instantiation — and are attested together in *th rishs* "the dishes (you know the chore)." Glossing pattern: REC-stem-ITER. The verbal frames engage this nominal through the **possession construction** (`verbal-system.md` §13), where the helper-verb syntax is described; `verbal-system.md` §7 now points back here, the construction being analyzed as nominal/determiner morphology. The etymological-doublet origin is given below (§3.2.2).

Open questions, scoped to the morphology:

- **Does REC occur without ITER productively?** Bare REC (shared-knowledge type, non-iterative) is predicted licit; examples needed. **[Open]**
- **Does ITER occur without REC?** Bears on whether the two morphemes are independent or whether ITER requires REC as a host. **[Open]**
- **Scope of REC and ITER relative to other nominal morphology** (case-like marking, possession). **[Open]**

#### 3.2.2 Definiteness

The GA definite article *the* has not survived as such, and no general definite article has re-emerged. Instead, definiteness is recapitulated across several smaller systems — syntax and pragmatics doing the work GA morphology did:

- **The merged article *o*.** GA *the* (in its referential use) and *a* collapsed into a single article *o*, neutral for definiteness: *Ritm o ṙémstwé* "(I) got them the book." Its recognitional sibling *th ~ y* is the other half of the doublet (§3.2.1). GA *a* also survives on its own as an article *a*: *Énrpth a rhip* "I ended up with a cup" (E076), *enhhií a rhip* "in a cup." **[Provisional — author ruling 2026-12-29]** How *a* and *o* divide the work is **[Open]**.
- **The definite-object suffix *-et*** (from GA *it*), fused onto the verb, presupposing an already-established referent: *beąhen nou·et* "went ahead and committed it to memory." **[Provisional — distribution to be confirmed]** `[Lexicon: -et pending]`
- **The visibility particles** (§3.7) carry referent-tracking and shared-reference signaling through a [±VIS] dimension rather than a [±DEFINITE] one.
- **Dislocated topics are definite.** A topic postposed by right dislocation retains definite coloring even with its visibility particle stripped (§3.7.3).

The result is a definiteness *ecology* rather than a definiteness *category*: no single morpheme answers GA *the*, and learners coming from GA must redistribute its functions across the article, the object suffix, the particles, and topic syntax. **[Provisional as a system statement]**

> *Origin.* GA *the* is an **etymological doublet** in the conlang: its referential use weakened and merged with *a* into the article *o*, while its recognitional use fused onto the nominal and kept its segmental integrity as *th ~ y* — divergent reduction paths from one etymon, on the pattern of Latin *ille* yielding both the Romance articles and the third-person pronouns. The recognitional marker is named from the determiner-typology literature (Himmelmann and others) for its "you-know-the-one" function; the path *definite article → recognitional marker* is well-attested cross-linguistically.

#### 3.2.3 Possession

**Status:** **[Provisional]**

A possessor is linked to what it possesses in one of two ways, chosen by the relation between them; there is no single possessive marker. Kin terms and body parts keep frozen GA possessives, and everything else takes the ownership construction *of my own*. A thing can also be tied to a person with no claim of possession, through the end construction (§3.10), and that tie often reads as possession:

> *beikla baayon* · *beikw baayen* — `[Placeholder: working forms; segmentation pending]` `[Lexicon: beikla, baayon, baayen pending]`
> vehicle-of my.own · vehicle my.end
> "a vehicle of my own" · "the vehicle on my end" (the one that concerns me here)

**Forms.** The two **possession relations** **[Proposed term]**:

| Relation | Covers | Construction | Attested form | Status |
|---|---|---|---|---|
| Kin and body | kin terms, body parts | the GA possessive, inherited as one frozen word with its noun (*my mom*, *my arm*) | none yet | **[Provisional]** |
| Ownership (the default) | everything else | *of my own*: a linker fused from GA *of* on the possessed noun, then *baayǫ* | *baayǫ* "my own" | **[Provisional]**; spelling **[Open]** |

**Function.**

- **Kin and body.** The closest relations keep the oldest form: the GA possessive phrase survives fused with its noun, as irregular plurals survive (§3.2). Membership beyond core kin terms and body parts is **[Open]**.
- **Ownership** asserts that the possessor owns the thing: *beikla baayon* "a vehicle of my own," where the linker (*-la* in the working form) joins the possessed noun to *baayǫ*. The linker's form and its spread to other modification are **[Open]**.
- **Relevance through the end construction.** *beikw baayen* does not assert possession. It ties the vehicle to the speaker's concerns in the conversation, "the vehicle that matters to me here," and the hearer infers possession where it fits: one the speaker owns, borrowed or is dealing with. Things no one can own are tied to a person only this way: "my flu" is *the flu on my end*. `[Placeholder: conlang surface form pending]`

**Distribution.**

- **First-person singular possessors** use the stem *baay-* "my" (*baayen*, *baayǫ*). Other persons are attested only in the strong-pronoun paradigm (§3.5); their ownership forms are unattested.
- **Order:** outside the kin-and-body class, the possessor phrase follows the possessed noun (*beikla baayon*, *beikw baayen*). Kin-and-body forms keep GA order (*my mom*).
- **Full-noun possessors** ("Báayà's violin") have no attested construction. Candidates are the ownership linker with a noun possessor, the end construction with a noun ("on Báayà's end"), and the topic route below. **[Open]**

**Interactions.**

- **Predicative possession** (`verbal-system.md` §13). Having is verbal: *Rímmasea beikw* "I have a vehicle." What no one sets out to get, such as the flu, takes the end-up frame instead (`verbal-system.md` §4.5); inside a noun phrase, the flu is tied to its sufferer by the end construction.
- **Strong pronouns** (§3.5). The strong pronoun's possessive reading, "mine," comes from the same relevance: built on *end*, it ties a thing to the speaker. "Mine" in GA also covers ownership ("the car is mine"); how the strong pronoun divides that with *baayǫ* is **[Open]**.
- **Topic syntax** (§3.7; `verbal-system.md` §5.4). A possessor can stand outside the clause as a topic, the possessed noun inside it: "you know Báayà — the violin got itself broken." `[Placeholder: conlang surface form pending]` Whether this is the default route for full-noun possessors is **[Open]**.
- **The side construction** (§3.10) does not mark possession. "The car on my side" contrasts the speaker's side with another, and "my cousin on my mom's side" is a separate lineage use.

> *Origin.* *baay-* continues GA *my*: its onset /b/ is regular (onset /m/ → /b/, `phonology.md` §4.4.5), while its vowel is an outcome of the price splinter, the open /aɪ/ item in `phonology.md` §5.1, and the *baayen ~ bayen* variation (§3.5) bears on it. *baayǫ* < *my own*, *baayen* < *(on) my end*. The kin-and-body forms are GA possessive phrases that the sound changes treated as single words.

> *Analytical note.* Possession inferred from a topic is familiar from topic-prominent languages: Japanese *zō wa hana ga nagai* "as for elephants, the nose is long" relates the nose to the elephant through the topic alone. The kin-and-body split matches the usual treatment of inalienable possession, where the tightest relation takes the shortest, oldest form (Haiman 1983; Nichols 1988).

**Open questions.**

- Which nouns besides core kin terms and body parts join the kin-and-body class. **[Open]**
- The spelling of "my own": *baayǫ* or *baayon*. **[Open]**
- The construction for full-noun possessors. **[Open]**
- Whether *baayǫ* can stand as a predicate ("the car is mine") beside the strong pronoun, and how the two divide "mine." **[Open]**
- Whether the end construction's tie can stand against ownership ("the car on my end isn't mine"). **[Open]**
- The load on the strong pronouns, which already carry emphatic, possessive and topic-frame readings and the antitopic tag (§3.5): whether context still separates the readings. **[Open]**
- The ownership linker: its form, and whether it spreads to other modification. **[Open]**

#### 3.2.4 Numerals and counting

**Status:** **[Provisional]**

The numeral "one", *ei*, stands before the noun. "Two" and "three" follow it, and the noun takes no plural *-s*. *ei* is a numeral, not an article (author ruling 2026-12-29); the article is *a* (§3.2.2).

| Form | IPA of the numeral (read off the spelling) | Gloss |
|---|---|---|
| *ei esquúp* | /ei/ | "one scoop" |
| *esquúp tóem* | /ˈto.ɛm/ | "two scoops" |
| *esquúp thriíem* | /ˈθɻiɛm/ | "three scoops" |

<!-- example: E065 -->
<!-- preview E065 · auto-generated from examples.md · do not edit -->
> *Rímmase benh, esquúp tóem.*  
> got.myself mint, scoop two.  
> "I got myself mint, two scoops."  
<!-- /preview -->

A number word that counts a noun, on either side of it, is a **counting numeral** **[Proposed term]**. These three phrases, all counting scoops, are the whole of the evidence.

**Open questions.**

- Numerals above three, and ordinals ("second"). **[Open]**
- Whether other nouns behave like *esquúp*, and what irregular plurals do before a numeral. **[Open]**
- Whether *tóem* and *thriíem* can stand alone, in counting aloud or as answers. Their shared *-em* may continue GA *of them* (*two of 'em*), which would explain why they follow the noun. **[Open]**

### 3.3 Adjectives and Descriptive Modification

**Status:** **[Provisional]**

The adjective class is small and closed: dimension, age, value and a few physical properties. Internal states are expressed through verbs (`verbal-system.md` §6). Where the boundary falls is **[Open]**; a working diagnostic is that a property which blocks the go-ahead frame patterns with the verbs (`verbal-system.md` §6.4). Adjective forms inherit largely from GA; ordering and stacking are **[Open]**.

**Two constructions predicate a property.** The side construction compares against an expectation; the end construction ranks among the members of a set. Their forms, and their uses outside description, are at §3.10.

**The adjective takes the comparative.** In both constructions the adjective carries GA *-er*: "on the nippier side," "on the bigger end," never a bare "on the nippy side." The *-er* belongs to the describing use only; the constructions' other uses have no adjective to carry it (§3.10). The working shape is *aą* X*-w* *hii*. `[Placeholder: the reflex of *-er* is unconfirmed]` The attested tokens predate this rule and lack the *-er*: *aą nibii hii* (§3.7.4), *aą osquihii hii* (`dictionary.md`), and *rįbii·hii* and *riis·hii* in E001, below. They are to be revised. **[Provisional; forms [Open]]**

<!-- example: E001 -->
<!-- preview E001 · auto-generated from examples.md · do not edit -->
> *Bémmo oų rįbii·hii rhe. Oų riis·hii o noé.*  
> (a)bit-more on-the nippy-side today. On-the nice-side though (i)n-a-way.  
> /bɛm:o õ: ɾɪbihi ɾ̥ɛ. õ: ɾis:i o no'ɛ/  
> today\COP bit-CMPR on-DEF nippy-NMLZ ‖ on-DEF nice-NMLZ though in-DEF-way  
> "It's a little more chillier today, in a pleasant kind of way."  
<!-- /preview -->

> *aą* cheap*-w* *en* — `[Placeholder: conlang surface form pending — the end construction with an adjective is unattested]`
> on cheap-CMPR END
> "on the cheaper end" — among the cheaper items of the set in view

**Expectation against set.** The side construction compares against an expectation, whatever sets it: what prices usually are, or what this menu leads one to expect. The end construction ranks among the members of a set, which may be left to the listener:

| Context | Side construction | End construction |
|---|---|---|
| The only restaurant in town, and its prices seem high | "on the pricier side" ✓ | "on the pricier end" — only if the listener supplies a set, such as restaurants elsewhere |
| Every dish costs more than it should; this one costs least | "on the cheaper side" ✓ — cheap for this menu | "on the cheaper end" ✓ |
| Prices high for this neighborhood | "on the pricier side for here" ✓ | "on the pricier end for here" ✓ — ranked among local places |

`[Placeholder: conlang surface forms pending]` The judgements are for the GA phrases. The end construction is the narrower of the two: it needs a set, stated or understood, while the side construction needs only an expectation.

**Nesting.** Because the two measure against different things, one can take the other as its base, and the two orders differ in meaning:

| Phrase | Built as | Meaning |
|---|---|---|
| on the cheaper end of the pricier side | ranked among the overpriced items | "overpriced, but the least overpriced of them" |
| on the pricier side of the cheaper end | judged against what a budget item should cost | "a bit pricey for a budget option" |

`[Placeholder: conlang surface forms pending — depend on how the inner phrase attaches]` The inner phrase could attach through a linker fused from GA *of*, which keeps the two orders apart, or the set could be named as a fronted topic (§3.7): "the menu (see) — this one, on the cheaper end; on the pricier side." **[Open]**

**Comparison.** Comparative and superlative formation is **[Open]**, with four candidate sources:

- **The end construction** with a two-member set: "of these two, this one's on the bigger end" means "this one is bigger." The reading is natural **[Provisional]**; whether the construction becomes the comparative is **[Open]**.
- ***Even more so*:** "A is X, B even more so."
- **An *exceed* verb:** "A is X, goes ahead and exceeds B," the choice of frame adding color.
- **An *out-* prefix:** "A goes ahead and out-Xes B."

`[Placeholder: conlang surface forms pending for all four]`

**Volition.** The side construction combines with both frames: "going ahead toward the sicker side" is a deliberate decline, "got ourselves on the sicker side" an affliction. Whether the affliction now prefers the end-up frame, as "the flu" does (`verbal-system.md` §4.5), is untested. `[Placeholder: volition-axis examples pending conlang surface forms]` The end construction is expected to favor the go-ahead frame when its set is a set of choices, since picking among options is the go-ahead frame's possession reading (`verbal-system.md` §13.1). **[Open]**

**The side element *hii*.** *hii* is plausibly the regular reflex of GA *side* (/s/ → /h/ debuccalization, /aɪ/ → *ii*, final /d/ elided), which would make it homophonous with the see-particle. **[Open: analysis of predicative *hii/sii* and its homophony with the see-particle]** *hii* carries the phrase-final stress, so the adjective escapes the usual final-stress pattern (`phonology.md` §3.3, **[Provisional]**). Whether the end element *en* behaves the same way is **[Open]**.

> *Analytical note.* Working notes also record a reflex *sii* for the side element. The *hii* analysis stays in this section, not in §3.10, because `phonology.md` §3.3 and §5.1 and the dictionary entry *osquihii* cite it here.

**Open questions.**

- The class boundary between adjectives and verb-expressed properties. **[Open]**
- Ordering and stacking of attributive adjectives. **[Open]**
- The reflex of *-er* in the describing constructions, and the revised forms of the attested tokens. **[Open]**
- Conlang forms for the diagnostic and nesting phrases. **[Open]**
- Comparative and superlative formation among the four candidate sources. **[Open]**
- The analysis of *hii*, and the stress behavior of *en*. **[Open]**

### 3.4 Verbs

<!-- assemble: verbal-system.md -->

> **Orientation abstract** — canonical content in `verbal-system.md`. This text is copied from that document's Abstract; edit it there, never here.
>
> The verbal system grammaticalizes the subject's relationship to the event. Four frames carry it. The volitional go-ahead frame says the subject deliberately undertook the event; the end-up frame says the event turned out so, unsought; the get-oneself frame turns the event back on the subject and dilutes the volition expressed without denying it; and the get frame has the subject bring something about for someone else. They rest on two choices: the subject's stance (go-ahead or end-up) and whom *get* acts on (oneself or another). The get-oneself frame is the richest, hosting three readings — backdrop, effortful self-benefit, and threshold — selected jointly by frame aspect, concord shape, and the verb's own event structure. The frames combine with a pronominal system in which pronouns are aspect carriers, and with a small class of matrix particles that scaffold whole clauses with modal meaning and carry some of the language's clearest tense contrasts. A possession construction derives having, getting, choosing, and giving from frame-plus-nominal combination, with the recognitional-iterative nominal as its deverbal special case; three stative-domain strategies carry the meanings the morphology cannot host. This document is the canonical reference for all of these systems; the verb-lexicon-building methodology lives in `language_reference.md` Appendix B.

### 3.5 Pronouns

**Status:** **[Provisional]**

The language has two pronoun series. The **weak pronouns** are clitics that carry aspect, modality and negation; they belong to the verbal system and are described there, with left dislocation and the resumptive pronoun (`verbal-system.md` §5). The **strong pronouns**, described here, carry none of those fusions. They are the end construction (§3.10) with a pronoun, and they mark emphasis, possession and topic frames:

<!-- example: E047 --><!-- preview E047 · auto-generated from examples.md · do not edit -->*enniip ounohean berhaamssm ą baayen.* "I ended up promising, on my end."<!-- /preview -->

**Forms.** The strong pronouns derive from GA *on [POSS] end*. The full paradigm is at `paradigms/pronoun-strong.csv`.

| Person | GA source | Conlang form |
|---|---|---|
| 1SG | *on my end* | *bayen* |
| 2SG | *on your end* | *yoen* |
| 3SG.ANIM | *on their end* (sg) | *theren* |
| 3SG.INANIM | *on its end* | *nitsen* |
| 1PL | *on our end* | *naaen* |
| 2PL | *on y'all's end* | *yoen* — syncretic 2SG |
| 3PL | *on their end* (pl) | *theren* — syncretic 3SG.ANIM |

2PL and 3PL are syncretic with their singular counterparts, the plural reading supplied by context or an overt plural NP. **[Provisional — GA source for 2PL is variable (*y'all's end* vs. *your all's end*); confirm]**

The attested forms do not all match the table, and the variation is unresolved. **[Open]**

- **1SG** is *baayen* in E013, E047 and `verbal-system.md` §6.4, and *bayen* in the table and E004.
- **3SG.ANIM** appears as *odheṙen* in `verbal-system.md` §12.4, beside the table's *theren*.
- **The *on* element** surfaces as a separate word (*o* E004, *ą* E047, *a* `verbal-system.md` §6.4) in the three tokens where the pronoun follows the verb, and is absent in the one token where the pronoun opens the clause (*Baayen,* E013). *naaen* and *nitsen* may instead contain the *n* of *on*. Four tokens do not establish a rule.

**Function.** The GA source phrase had three pragmatic uses that survive as the strong pronoun's three readings:

1. **Emphatic** — contrastive or focus emphasis on the subject. *bayen* = it's *me*.
2. **Possessive** — free-standing possessive. *bayen* = mine.
3. **Topic/frame** — discourse topic-frame. *bayen* = as far as I'm concerned; on my part.

The three readings are not homonymy: context selects the reading. A strong pronoun sets a discourse frame that the clause's weak pronoun and frame fill in.

A fourth use is **antitopic tagging**: a strong pronoun tags a topic postposed after the clause (right dislocation — `verbal-system.md` §5.4), and the same strong-pronoun phrases serve as boundary markers between layers in stacked matrix-particle constructions (`verbal-system.md` §11). **[Provisional]**

**Distribution.** A strong pronoun can open the clause as a left-dislocated topic (E013) or follow the verb (E004, E047). Where the go-ahead frame leaves person unmarked, a following strong pronoun supplies it (`verbal-system.md` §11.3).

**Interactions.**

- **Weak pronouns** (`verbal-system.md` §5.2). The strong pronoun frames the clause; the weak pronoun inside it carries the fusions.
- **Possession** (§3.2.3). The possessive reading comes from relevance: built on *end*, the strong pronoun ties a thing to the speaker. How it divides ownership "mine" with *baayǫ* "my own" is **[Open]**.
- **Quotation** (`verbal-system.md` §12.4). A left-dislocated strong pronoun frames a quote as a conversational turn.
- **Focus** (Appendix A.7). Voice alone is expected not to focus a weak-pronoun subject, so focus needs a strong pronoun, as French needs *moi*. **[Open]**

**Open questions.**

- The form variation listed under Forms. **[Open]**
- The forms of the side construction with a pronoun ("on my side," §3.10). **[Open]**

### 3.6 Adpositions and Spatial Language

GA prepositions fuse into the **verb complex** (see `verbal-system.md` §13), not onto nouns; no nominal case system is emerging. Noun-side relations are carried by information-structure marking (topic syntax, the visibility particles, the definite-object suffix) and by a small **innovated preposition layer** — new noun-side prepositions grammaticalized from GA material whose semantic space does not match the GA originals. The first two members are the goal words below. The rest of the layer is **[Open]**: candidates are under exploration, none yet committed.

**Goal: *outo* and *outou*. [Provisional]** Two words mark the place a movement heads for, and they differ only in the length of the last vowel:

| Form | GA source | Meaning |
|---|---|---|
| *outo* | *over to* | to a place, and the mover arrives |
| *outou* | *over toward* | toward a place, with arrival left unsaid |

> went-ahead-and walked *outo* the store — "walked to the store," and got there
> went-ahead-and walked *outou* the store — "walked toward the store," perhaps not getting there

`[Placeholder: only the goal words are conlang surface; full clauses await elicitation]`

- **Scope.** Both take places. A recipient goes in the *get*-slot instead (*Ritm o ṙémstwé* "got them a book"; `verbal-system.md` §13.2), and the *-to* before a verb belongs to concord (`verbal-system.md` §4.2).
- **With the deictics.** *Oudhea* "over there" already contains *over* and follows the frame directly (*reshise oudhea* "go there"). *Ṙeiiém* "here," literally "where I am," contains none and is expected to take a goal word: *outo ṙeiiém* "over to where I am."
- **The pattern extends. [Provisional]** The contrast sits in the endings *-to* (arrival) and *-tou* (direction), so other place words are expected to form pairs the same way: "up to / up toward," "back to / back toward." `[Placeholder: no further pairs derived yet]`
- **A partial parallel.** Longer for unfinished also describes some get-oneself frame forms, where the ongoing form has the longer consonant: *remase* habitual, *remmase* ongoing (`verbal-system.md` §3.7). The two have separate sources, GA *toward* and GA *-ing*, so this is a resemblance, not a shared rule.
- **Open.** Whether the length difference stays audible in running speech; the IPA and stress of both forms. **[Open]** `[Lexicon: outo, outou not yet entered]`

A specific case worth flagging: *with* in the frame's complement structure (see `verbal-system.md` §13) appears to have grammaticalized from a preposition into a verbal-complementizer-like role. Whether this generalizes to other prepositions, and whether a productive case-like system emerges, is **[Open]**.

### 3.7 Demonstratives and topic particles

The conlang has a closed set of two **visibility particles**, grammaticalized from the imperatives of GA *see* and *know*: the **see-particle** and the **know-particle**. They mark a fronted topic constituent for a [±VIS] feature, where VIS encodes presence and perceptibility while NVIS covers absent, abstract, generic, and discourse-given referents.

This is the second of the language's flagged grammatical innovations on the nominal/discourse side, alongside the recognitional-iterative nominal (`verbal-system.md` §7). The two systems are orthogonal: REC/ITER is verbal-system morphology operating on deverbal nominals, while the visibility particles are pure information-structure marking on any topic constituent. They can co-occur on the same noun phrase without interaction.

#### 3.7.1 Inventory and forms

The particles are **fossilized**: not verbs, not imperatives, not inflecting. They show a single morphological alternation — a fossilized portmanteau pattern reflecting historical incorporation of the GA article — but speakers do not synchronically decompose the long forms.

| Particle | Gloss | Bare form | Article-incorporating form | Clausal form |
|---|---|---|---|---|
| **See-particle** (present, perceptible) | VIS | *hii* /hi/ | *hiie* /hiɛ/ | *hiho* /hiho/ |
| **Know-particle** (absent, abstract, generic) | NVIS | *no* /no/ | *nou* /noː/ | *noho* /noho/ |

The bare form occurs before article-less nominals (proper nouns, pronouns, bare nouns where no article would have been present). The article-incorporating form occurs before what was historically an article-bearing nominal. The clausal form introduces a clausal topic.

The know-particle is homophonous with the **know-that matrix particle** (`verbal-system.md` §11) but syntactically distinct: matrix *no* takes a noun phrase or a full clause and yields a complete sentence, while topic *no/noho* raises a topic the listener expects elaborated. The two can co-occur — *No Báayá, no Báayá* "You know Báayá? (Well,) I know Báayá" — topic first, assertion second.

> *Origin.* The GA article *the/a* reduced to schwa in pre-conlang colloquial speech and cliticized onto the preceding particle, where it was absorbed as length (and, for *hii*, as a quality-shifted second mora); the article did not survive as an independent morpheme, and this alternation is its only grammatical residue. The clausal forms arose from fusion with GA *how* (*know how Christmas is coming up*, *see how the americano is steaming*); the fused form is a single unit, unrelated to the article-incorporation pattern. Etymological notes on the individual forms: *no* /no/ < GA *know* /noʊ/ shows shortening below the regular /oʊ/ → /oː/ reflex, attributable to high-frequency function-word reduction (parallel to the reduction of GA *the* itself). *hii* /hi/ < GA *see* /siː/ shows regular /s/ → /h/ debuccalization (`phonology.md` §4.1) and the GA-/iː/-as-gliding-/i/ pattern (`orthography.md` §3.3). *hiie* /hiɛ/ shows /i/-fronting of the absorbed schwa to /ɛ/; the orthographic shape is the first attestation of a diphthongal long vowel (`orthography.md` §3.3). *noho* and *hiho* preserve the /h/ of GA *how*, which was a strong onset-/h/ of a stressed syllable at the time of fusion.

#### 3.7.2 Function

The particles mark a fronted topic for visibility-deictic information.

**See-particle (*hii*, *hiie*)** — the topic referent is present and perceptible to the discourse participants, typically visually but extending to other modalities. Functions as a proximal demonstrative pointing-to-the-immediate, with topic-marking as its discourse role.

**Know-particle (*no*, *nou*)** — the topic referent is absent, abstract, generic, or discourse-given. Functions as a distal/abstract demonstrative or "as-for" topicalizer.

The contrast can do real disambiguating work on the same noun phrase, distinguishing physical referent from abstract type:

> *hiie nou·rítuiitsã* — `[Placeholder: the form of "violin" awaits dictionary work; the example illustrates the particle contrast]`
> VIS-REC violin
> "see the violin" — the physical instrument in the room, perceptible

> *nou nou·rítuiitsã* — `[Placeholder: as above]`
> NVIS-REC violin
> "know the violin" — the violin-as-skill or violin-as-instrument-type, abstract

Worked examples from each form:

> *hiie* americano today, it would be immaculate — `[Placeholder: only the particle is conlang surface]`
> VIS-REC americano today, ...
> "(see) the americano today, it would be immaculate" — the americano is on the counter, visible.

> *no* Alice, she is also learning the violin — `[Placeholder: only the particle is conlang surface]`
> NVIS Alice, ...
> "(know) Alice, she is also learning the violin" — Alice as topic, not present.

> *noho* Christmas is coming up, ... — `[Placeholder: only the particle is conlang surface]`
> NVIS-CLAUSAL Christmas is coming up, ...
> "(know how) Christmas is coming up, ..." — clausal topic, abstract / discourse-introduced proposition.

Pragmatic extensions of the know-particle toward "discourse-given" / "as-we've-been-discussing" readings are expected to develop, parallel to the trajectory of Japanese *wa* and similar topic particles, but are not yet committed.

#### 3.7.3 Syntax and scope

- **Position:** strictly clause-initial. The particle precedes the topic constituent, which precedes the comment — and the whole topic phrase precedes any matrix particle: **topic particle > matrix particle > clause** (`verbal-system.md` §11.3).
- **Scope:** marks a single topic constituent — a noun phrase or a clause (the latter via the clausal forms *noho*/*hiho*).
- **Stacking:** multiple topic-particle phrases in sequence are licensed, allowing chained topics with mixed visibility (*hiie* X, *no* Y, ...). Worked examples await further data.
- **Negation, questioning, embedding:** the particles do not combine with negation, do not occur in questions, and do not embed under matrix predicates. They are root-clause information-structure marking.
- **Right periphery:** the particles are **left-periphery-only**. A topic postposed after the clause (right dislocation) cannot carry a visibility particle; it is tagged instead with the strong-pronoun *on-X-end* phrase and retains definite coloring (`verbal-system.md` §5.4). **[Provisional — wants worked conlang examples]**
- **Topic discontinuity:** whether the topic constituent can be discontinuous (split between particle and comment by intervening material) is **[Open]**.

#### 3.7.4 Interaction with other systems

- **Recognitional-iterative nominal (`verbal-system.md` §7):** orthogonal. A topic constituent can independently bear REC and/or ITER on a deverbal nominal head. The particles do not select for or block them.
- **Volition (`verbal-system.md` §2–3):** orthogonal. Topic-particle marking is on the topic noun phrase or clause, not on the predicate; volition is on the predicate's frame. They co-occur freely.
- **Side and end constructions (§3.10):** not visibility particles, and free to co-occur with them. A fronted visibility-particle phrase can name the set an end phrase ranks against. **[Open]**
- **Definiteness:** the visibility particles handle a substantial portion of what GA conveys with the definite article — referent-tracking and shared-reference signaling — but through a [±VIS] dimension rather than a [±DEFINITE] one. The conlang has no definite article and is not expected to develop one; the wider ecology is §3.2.2.
- **Matrix particles (`verbal-system.md` §11):** the topic phrase precedes the matrix particle, and under the **guess particle** *res* (the general indirect evidential) the choice of visibility particle carries an **evidential division of labor** — *hiie ossii, res aą nibii hii* "look at the outside — it *looks* nippy" (perceptible evidence) versus *nou ossii, res aą nibii hii* "you know the outside — it *seems* nippy" (non-perceptible evidence). The GA *look*/*seem* contrast survives as this particle choice rather than as two verbs; *res* itself stays neutral between perception and inference, the topic particle supplying the perceptibility.

#### 3.7.5 Origin

The grammaticalization path *imperative-of-perception-verb → demonstrative / topic particle* is well-attested cross-linguistically (Latin *ecce*, French *voici/voilà*, similar uses in Mandarin and elsewhere). The visibility distinction is also typologically standard for demonstrative systems with deictic-perceptual marking.

The recruitment of GA *know* into the particle system, rather than into the verbal lexicon, had a side effect on the verb side: the canonical GA stative *know* did not survive as a lexical verb. The gap is filled not by a stative strategy but by a **second, independent grammaticalization of the same etymon** — the know-that matrix particle (`verbal-system.md` §11), which covers both know-that (full clause) and know-person/thing (noun phrase) with one device. GA *know* thus grammaticalized twice, into the topic layer and the matrix layer, and survives as a verb in neither.

#### 3.7.6 Glossing

- **VIS** — see-particle (perceptible / present topic).
- **NVIS** — know-particle (non-perceptible / abstract / generic topic).

The bare and article-incorporating forms are not separately glossed at the morpheme level — the alternation is fossilized. Where the article-incorporating form occurs, it may optionally be noted as `VIS+art` or `NVIS+art` in pedagogical contexts to flag the historical structure. The clausal forms are glossed `VIS-CLAUSAL` and `NVIS-CLAUSAL`.

A separate `TOP` gloss is not used: these particles are inherently topic-marking, and stacking `TOP.VIS` would be redundant. If the conlang later develops a topic-marking construction without visibility, `TOP` may be added then.

#### 3.7.7 Open questions

- **Pragmatic know-particle extensions.** Discourse-given vs. discourse-new readings, expected to develop but not yet committed.
- **Stacking patterns.** Worked examples needed to determine whether mixed-visibility chained topics are pragmatically natural and what the ordering constraints are.
- **Topic discontinuity.** Whether material can intervene between the particle-marked topic and the comment.
- **Phonemic status of medial /h/.** See `orthography.md` §6 history and `phonology.md` §2.3. Bears on whether *noho* / *hiho* need disambiguating notation.
- **Clausal-form productivity.** Whether *noho* and *hiho* are the only fused-with-*how* clausal particles, or whether further fusions (with *what*, *that*, etc.) might exist or develop.

### 3.8 Connective particles

A small inventory of discourse connectives has grammaticalized from the perception/attention verbs of the *nous/not* convergent pair fused with GA *though* and *how* — the same fusion pattern that produced the clausal topic forms *noho/hiho* (§3.7.1):

| Particle | GA source | Function |
|---|---|---|
| *noxo* | *note though* | adversative — "but, mind you" |
| *nousso* | *notice though* | additive — "furthermore, and notice" |
| *not·ho* | *note how* | presentative — "voilà, there you have it" |
| *nousso* | *notice how* | presentative for new, small, or hard-to-perceive referents |

The two *nousso* are homophones from distinct fusions; context and what follows (clause vs. referent) disambiguate. **[Provisional — inventory expected to grow]** `[Lexicon: noxo, nousso (×2), not·ho pending]` `[New rule needed: intervocalic glottal stop in noxo]`

> *Origin.* The path parallels §3.7.5: high-frequency perception verbs grammaticalize into discourse particles. Where the visibility particles fossilized imperatives, the connectives fossilize whole hedging collocations (*note though …*), preserving the convergent pair's two stems in their frozen forms.

A second, functionally distinct set links **clauses** rather than flagging stance toward one:

| Linker | GA source | Function |
|---|---|---|
| *ṙishisben* | *which is when / which has been* | simultaneity / background — "while, as" |
| *kyii* | *cue* | succession with a mild causal tint — "and then, whereupon"; can carry irony or sarcasm |

These join a clause to its neighbor (*…ṙishisben ei retmseto baarziį* "…while she barged in"); unlike the *nousso*-type connectives above, which mark the speaker's stance toward a single clause, the clause linkers express a relation *between* two clauses. **[Provisional — inventory expected to grow]** `[Lexicon: ṙishisben, kyii pending]` `[New rule needed: the *which is when / which has been* convergence in *ṙishisben* — phonology session]`

### 3.9 Ideophones

<!-- assemble: ideophones.md -->

> **Orientation abstract** — canonical content in `ideophones.md`. This text is copied from that document's Abstract; edit it there, never here.
>
> Ideophones are a productive expressive word class that depicts the manner of an event — paradigmatically a speech act — in vivid, often sound-symbolic form. The class is phonotactically marginal, able to break constraints binding on the core lexicon; verbalizable, its members taking a frame and concord to serve as predicates; and multimodal, its members pairing with conventionalized co-speech gesture. An ideophone is obligatory after the quotative verb when no words are quoted, and supplies onomatopoeia elsewhere. This document is the canonical reference for the class — its inventory, phonotactics, gesture notation, and grammatical interfaces; the quotative construction that hosts it is in `verbal-system.md` §12.

### 3.10 The side and end constructions

**Status:** **[Provisional]**

Two constructions, from GA *on the X side* and *on the X end*, describe things (§3.3), relate things and clauses to a person, and frame topics. One difference in meaning runs through all three uses. The **side construction** **[Proposed term]** compares against a single point, an expectation or a dividing line, so that one side stands against the other. The **end construction** **[Proposed term]** places something among the members of a set, which may be left to the listener.

> *on the cheaper end of the pricier side* — `[Placeholder: conlang surface form pending]`
> "everything here costs more than it should, and this costs least"

**Forms.**

| | Side construction | End construction |
|---|---|---|
| With an adjective (takes *-er*, §3.3) | *aą* X*-w* *hii* `[Placeholder: working shape]`; pre-rule token *aą osquihii hii* "on the spotless side" | *aą* X*-w* *en* `[Placeholder: unattested]` |
| With a pronoun | none attested | the strong pronouns: *baayen* "on my end" (§3.5) |
| With a noun | kin nouns only (lineage): "on my mom's side" `[Placeholder: unattested]` | none attested |

The attested shapes vary, and the variation is unresolved. **[Open]**

- **The *on* element** is *aą* in *aą nibii hii* (§3.7.4) and *aą osquihii hii* (`dictionary.md`), and *oų* in both phrases of E001.
- **The adjective** "nippy" itself varies: *nibii* in §3.7.4, *rįbii* in E001. All attested adjective tokens predate the comparative rule (§3.3).
- ***hii*** is written as a separate word in *aą nibii hii* and *aą osquihii hii*, and fused to the adjective in E001 (*rįbii·hii*, *riis·hii*).
- **The pronoun forms** vary too; the variation is listed at §3.5.

**Function.**

| | Side: against a point | End: among a set |
|---|---|---|
| Describing (§3.3) | more X than expected | more X than most of the set; with two members, the X-er one |
| With a person | contrast: my side as against the other | relevance: what concerns me here, often read as possession (§3.2.3) |
| With a matter | a facet: "on the money side of things" | a party: "on the shipping end" |

The end construction's readings presuppose other members: other dishes on the menu, other parties to the transaction, other people in the household. When none is named, the listener supplies one. The side construction's contrast is two-way: "my side" implies another side.

**With a person.** `[Placeholder: conlang surface forms pending for all three uses]`

- **The end construction** relates a thing or a clause to a person's concerns. As a topic frame it gives one party's share or view: "on my end, it went through"; "on my end it looks fine," which limits the claim to what the speaker can see. Attached to a noun it gives a relevance that reads as possession (*beikw baayen* "the vehicle on my end," §3.2.3). With a pronoun this is the strong pronoun's topic-frame reading (§3.5). After the clause, the same phrase tags a right-dislocated topic (§3.7.3).
- **The side construction** sets a person's side against another: "the car on my side," as against the one on yours; "she's on my side." It does not mark possession: "the car on my dad's side" is out.
- **Lineage** is a separate use of the side construction with a kin noun: "my cousin on my mom's side" names a branch of a family.

**With a matter.** "On the money side of things" frames a clause by one facet of the matter; "on the shipping end" by one party to it. `[Placeholder: conlang surface forms pending]` The facet frame overlaps the aboutness marker *-wiis* "moneywise" (§4); how the two divide the work is **[Open]**.

**Distribution.**

- A describing phrase serves as the predicate: *res aą nibii hii* "it looks nippy" (§3.7.4; a pre-rule form).
- Only the describing use carries the comparative *-er*. With a person or a matter, the constructions have no adjective to carry it.
- An end phrase related to a noun follows it (§3.2.3).
- A topic-frame phrase opens or closes the clause.
- **Fixed expressions fall outside both constructions.** GA idioms built on *side* or *end* (*the short end of the stick*, *on the bright side*, *err on the side of caution*) do not follow the difference above; any that survive enter the dictionary as single items.

**Interactions.**

- **See-particle** (§3.7). If *hii* descends from *side* (§3.3), it is homophonous with the see-particle *hii*. The see-particle opens a topic; the side element closes a predicate.
- **Topic syntax** (§3.7). The set an end phrase ranks against can be named as a fronted topic, with the visibility particle saying whether the set is present or known but absent. **[Open]**
- **Strong pronouns and dislocation** (§3.5; `verbal-system.md` §5.4). The strong pronouns are the end construction with a pronoun; their emphatic reading and their use as boundary markers between stacked matrix particles are described there.

> *Origin.* *en* continues GA *end*. The 1SG pronoun is derived at §3.2.3; the full pronoun paradigm with its GA sources is at §3.5. The *on* element continues GA *on the*, or *on* alone before a pronoun. For *hii* < *side*, see §3.3.

> *Analytical note.* Degree semantics reads a plain adjective against a contextual standard (Kennedy 2007). The side construction places the thing past that standard; the end construction replaces the standard with a set. Comparatives built on a location, "big on the others," are a recognized type (Stassen 1985).

**Glossing.** The side and end elements are glossed SIDE and END **[Proposed]** (`terminology-registry.md`). E001 glosses fused *-hii* as NMLZ and E004 glosses *bayen* as `1SG.end`; both await reconciliation once the analysis of *hii* settles.

**Open questions.**

- Conlang forms for every use; the judgements so far are for the GA phrases. **[Open]**
- The attested shapes listed under Forms, and the reflex of *-er*. **[Open]**
- The forms of the side construction with a pronoun ("on my side"). **[Open]**
- The division of labor between the facet frame and *-wiis*. **[Open]**

---

## 4. Syntax

Largely deferred. Working assumptions:

- Word order is broadly SVO, inherited from GA, but topic-prominent fronting may be more common than in GA.
- Question formation beyond yes/no (see `verbal-system.md` §5.5), relative clauses, and complement clauses are open.
- The interaction of volition marking with subordinate clauses is a question of particular interest — does an embedded verb inherit volition from the matrix, or carry its own? **[Open]** First adjacent data: a frame inside the end-up frame keeps its own volition but surrenders its **aspect**, standing in the imperfect (`verbal-system.md` §4.5).
- **Periphery asymmetry:** left dislocation is marked with a visibility particle; right dislocation strips it and is tagged with the strong-pronoun *on-X-end* phrase, the end construction (§3.10) with a pronoun (§3.7.3; `verbal-system.md` §5.4). **[Provisional]**
- The argument structure of the frame: bare-nominal complements vs. preposition-mediated complements. **[Open]** See `verbal-system.md` §4.1.
- **Reciprocity** has no dedicated marker in the first data: on a we-subject, the get-oneself frame carries the mutual reading by itself (*riaaseto bekw* "we bickered with each other"; `verbal-system.md` §3). Whether reciprocity is ever overtly marked, and the fate of an *each other* exponent, is **[Open]**.

Two constructions are settled enough to commit:

**Existential and presentational clauses.** The language has a dedicated **existential particle** *pons* (< GA *(there is) upon us*) for "there is / there are," presenting a referent or asserting existence without an agent — comparable to French *il y a*, Spanish *hay*:

<!-- example: E019 -->
<!-- preview E019 · auto-generated from examples.md · do not edit -->
> *pons ṙeį.*  
> (there's u)pon-us rain.  
> EXIST rain  
> "There is rain."  
<!-- /preview -->

This is the **unmarked** way to predicate of an inanimate or weather subject; casting such a subject as an active framed verb instead is never neutral, coloring the event with inconvenience, fate, or unexpectedness (`verbal-system.md` §4.1). `[Lexicon: pons pending]` `[New rule needed: irregular development of *pons* < *upon us* — grammatical-word quirk, phonology session]`

**Information structure.** A **definite object resists the core object slot**: rather than sitting in situ, it is displaced to an information-structure position — fronted as a topic or appended as a clarification — with a resumptive element (the definite-object clitic *-et* "it," §3.2.2) holding the position in the clause. The pattern recurs across the transfer/possession construction: "I told her the news" keeps the definite *riųs* outside the object slot (`verbal-system.md` §13.2). **[Provisional]** Relatedly, the enclitic ***-wiis*** (< GA *-wise*) marks what a clause is *about* — "moneywise," "weatherwise" — backgrounding its host as the frame against which the comment is asserted. It overlaps the side construction's facet frame (§3.10). `[Lexicon: -wiis pending]` **[Provisional]**

---

## 5. Semantics and the Lexicon

### 5.1 The Etymological Engine

The lexicon is generated, not listed: each entry is fundamentally a GA etymon plus a gloss, with semantic-drift notes and irregular-form overrides, and its surface form is produced by running the etymon through the sound-change cascade. The dictionary (`dictionary.md`) is the canonical lexicon record; the descriptive-grammar side of the verb lexicon is `verbal-system.md` §8. The construction method itself — how the engine is operated — is **Appendix A.2**, and the verb-side building recipe is **Appendix B**.

### 5.2 The lexicon inherits GA verb uses, not GA verbs

The conlang's verb territory is carved differently from GA: what survives are specific GA *constructions* — shaped by selection (frequency, colloquial grammaticalization, fit with conlang grammar), reanalysis into the conlang's systems, and loss-with-replacement where sound change collapses forms. Homophonous merger from sound change is itself a productive lexical source: the frames and the reading grid do the disambiguating work GA did segmentally. The canonical treatment is `verbal-system.md` §8.4.

### 5.3 Productive Semantic Drift

The lexicon is *not* a one-to-one mapping of GA words to conlang forms. Drift surfaces in several patterns: **narrowing** (*countenance* → *hoxnxnts*, "face" specifically), **broadening** (*ṙiiynii* extends GA *need* to also cover "want"), **specialization driven by grammar**, and **accretion of grammatical material** into stems (the *ṙiiy-* prefix from bleached *really* — fully grammaticalized in *ṙiiynii* "to need" and *ṙiiysseannou* "to be different," still transparent in *ṙiiyeplii* "to apply oneself" — is the worked example of this stratification). The shift patterns are treated canonically in `verbal-system.md` §8.4. Two lexicon-design notes that turn drift to the conlang's advantage — productive false friends and the "untranslatable"-word inventory — are in **Appendix A.4.1**.

### 5.4 Cultural Embedding

The conlang is spoken by anthropomorphic-animal residents of a planet, whose still-being-designed culture should be reflected in the lexicon's organization — greeting and politeness vocabulary, domain-specific richness, and volition- and recognitional-iterative idioms that reveal cultural attitudes. The design intent for cultural embedding is in **Appendix A.4.2**.

---

## 6. Sample Forms

A small handful of attested derivations to anchor the system — **illustrative only**: the canonical records are `dictionary.md` and the `phonology.md` §4.5 worked-derivation tables, and this table is regenerated from them rather than maintained independently.

| GA etymon | Conlang | Gloss | Notes |
|---|---|---|---|
| *sodium* | *hóiiǫ* | "salt" | /s/ → /h/; intervocalic /d/ elision; labial /m/ colors schwa to /o/, then elides leaving nasalization |
| *countenance* | *hoxnxnts* | "face" | Heavy schwa elision; prosodic appendix with multiple syllabic-consonant nuclei |
| *Rochester* | *ṙitsstw* | (toponym) | /tʃ/ → /ts/; /st/ kept before the syllabic /w̩/; vowel elision; appendix /w̩/ |
| *carrot* | *rheax* | "carrot" | M1 rhotic metathesis; /h/ as devoicing feature on tap |
| *today* | *rhe* | "today" / "now!" | Light-monosyllabic foot; high-frequency irregular shifts |
| *pass out* | *beassou* | "to fall asleep" | Geminate /sː/ at stressed-syllable boundary; lexical /ʔ/-drop |
| *really need* | *ṙiiynii* | "to need / want" | /ɪji/-smoothing → /iː/; bleached *really* prefix |

---

## 7. Open Questions and Next Commitments

Areas where the grammar is not yet committed:

- **Pitch contrastiveness** (placement is settled); **sentence intonation**, including whether pitch marks focus (Appendix A.7); the `phonology.md` §5 backlog, including the /ai/ conditioning bucket and the compound-junction rules.
- **Number marking** and basic noun morphology. **Politeness register** and greeting forms. **Numerals** above three, and with nouns other than *esquúp* (§3.2.4).
- **Adjectives:** the class boundary, ordering and stacking, and **comparative and superlative formation** among four candidate sources, and the *-er* form inside the describing constructions (§3.3).
- **The side and end constructions:** their attested shapes, the side construction's pronoun forms, and the division of labor with *-wiis* (§3.10).
- **The innovated noun-side preposition layer** beyond the goal words *outo* and *outou* (§3.6); **motion verb morphology.**
- **Imperatives**; sequential connectives (a first connective inventory is at §3.8; sequencing/then-words remain open).
- **Nominal possession:** the kin-and-body class, the ownership linker, possession read from the end construction, and full-noun possessors (§3.2.3; predicative possession is settled — `verbal-system.md` §13). **Relative-clause-like constructions**, **descriptive extension.**
- **Aspect system** in extended discourse.
- **Verb frames** (which involuntary verbs take end-up rather than get-oneself; bare *get* with a noun; stance over get — `verbal-system.md` §4.5–4.7); **volition paradigm refinement** (reading-inventory unification, self-benefit billing, stative-strategy frequency, **frame markedness** — which frame, if either, is the neutral choice, `verbal-system.md` §9.6; **the past cell** — tense, perfective or perfect, `verbal-system.md` §9.7); **polarity reconciliation** with the cell × reading structure; the **concord affix feature inventory** (the *surface* forms are now settled — see below); **frame argument structure**; **nested negation glossing convention**. See `verbal-system.md` §9 and §10.
- **Written register**, formal vs. casual contrasts.

Each commitment, once made, is recorded in the affected document's §"Versioning Notes" entry with date and reasoning, and its consequences are propagated through the lexicon engine.

---

## 8. The document set

The project's current document set (the rationale for treating it as a working specification is **Appendix A.5**):

- **`language_reference.md`** (this document) — top-level descriptive grammar. Carries the front matter, the introduction and comparison with GA (§1), orientation stubs for the sibling documents, and canonical content for topics without a sibling (nominal morphology, syntax, the lexicon framework, the visibility particles).
- **`phonology.md`** — full phonological reference. Inventory, sound-change rules, derivational cascade, metrical analysis.
- **`orthography.md`** — full orthographic reference. Diacritic conventions, length and gemination conventions, pitch and nasalization placement.
- **`verbal-system.md`** — full reference for the verbal system. The four frames: go-ahead (§2), get-oneself (§3), end-up and get (§4.5–4.6), with concord and frame choice (§4); the weak pronouns and dislocation (§5; the strong pronouns are in this document's §3.5); stative-domain strategies (§6); recognitional-iterative nominal (§7); verbs and the verbal system (§8); open questions (§9); polarity and negation (§10); matrix particles (§11); quotation (§12); possession construction (§13); mood (§14); assembled clauses (§15). Its verb-lexicon-building methodology has been folded into this document's Appendix B.
- **`ideophones.md`** — full reference for the expressive layer: the ideophone word class, its phonotactic marginality, the multimodal gesture convention (χ), and its grammatical interfaces. The youngest sibling.
- **`terminology-registry.md`** — canonical registry of descriptive terminology: each term's shorthand, gloss tag, plain-language definition, status, and full naming history.
- **`dictionary.md`** — the lexicon, with per-entry sound-change derivations and a running changelog.
- **`verb-paradigm-verdict.md`** — sibling working note: cell-by-cell predictions and analytical history for the verbal-system paradigm.
- **`translation-frequency-task.md`** — instrument for gathering usage-weighted data on stative-strategy frequency, reading-inventory unification, and other open questions in `verbal-system.md` §9.

### Superseded documents

- **`verb-terminology.md`** (May 2026, retired) — superseded by `verbal-system.md`. The terminology committed there is preserved through `terminology-registry.md`, which also records the subsequent renames. The file is no longer maintained.

---

## Appendix A: The Design and Construction of the Conlang

The body of this document and its siblings describes the conlang synchronically, with diachronic development from General American English (GA) supplied in marked *Origin* and *Analytical note* blocks. This appendix collects material of a different kind — the project's design goals, its construction method, its typological models, its lexicon-design intentions, its working theory of why form alone does not make a language, and how the volition frames press on information structure in translation. None of it is needed to use or learn the language; it is design context, gathered here so the descriptive body stays free of it.

### A.1 Design philosophy and goals

The conlang's relationship to GA is not one of disguise but of *evolution under controlled conditions*. The intent is that:

- A native GA speaker who hears the conlang cold should not perceive it as English. The phonological distance should sit at roughly the French–Sicilian or Dutch–Swiss-German range, well beyond Spanish–Portuguese.
- The same speaker, given the GA cognate after the fact, should reach an *aha* — a sense that the form follows from regular processes.
- Sound shifts handle vocabulary; vocabulary is therefore *latent* rather than novel. The intellectual ambition lives in the grammar.
- Grammar reshapes the semantic space. New categories — the four verb frames, polarity, and the recognitional-iterative nominal — emerge from grammaticalized GA function-words and phrases, slicing meaning differently than GA does.

The phonology is largely settled in its rule set, though some reanalyses are still being worked through. The grammar is more open and is being refined as design proceeds.

### A.2 The construction method: the etymological engine

The lexicon is generated, not listed. Each entry is fundamentally:

- A **GA etymon** (the proto-form).
- A **gloss** (intended conlang meaning, which may or may not match the GA word's meaning).
- **Semantic drift notes** where the conlang meaning has diverged.
- **Irregular form overrides** for the small number of forms that resist regular derivation.

Surface forms are produced by running the etymon through the sound-change applier. Adjusting a sound rule regenerates surface forms across the lexicon. The dictionary (`dictionary.md`) is the canonical lexicon record; the descriptive-grammar side of the verb lexicon is `verbal-system.md` §8, and the verb-side building methodology is Appendix B.

### A.3 Typological position and natural-language precedents

The system is naturalistic but unusual. Each component sits in attested typological territory; the assembly is not exactly matched by any single natural language.

The closest precedents:

- **Tashlhiyt Berber** for the segment inventory in syllabic-consonant position. Tashlhiyt licenses almost any segment, including voiceless obstruents, as a syllabic nucleus (*tkkst stt*, *tftktstt*). The conlang's appendix nuclei /s, θ, ʔ/ sit in the same low-sonority range that has driven Tashlhiyt's analytical literature.
- **Nuxalk (Bella Coola)** for the upper bound on appendix length. Nuxalk's all-consonant words (*xłpʼχʷłtʰłpʰłːskʷʰt͡sʼ*) demonstrate that low-sonority syllabicity is attested at substantial length. The conlang's *countenance* /ˈhoʔn̩ʔn̩ts/ — four post-stress nuclei depending on parse — sits within this range.
- **English and Slavic languages** for the structural mechanism. English *rhythm* /ˈɹɪð.m̩/, *button* /ˈbʌʔ.n̩/, *little* /ˈlɪɾ.l̩/, plus Czech and Polish post-stress syllabic liquids, are the direct structural parallel: weight-bearing post-stress syllabic-sonorant material that does not compete for stress. The standard analysis is *appendix adjunction* (Selkirk, Itô-Mester), the same mechanism `phonology.md` §3.5 adopts.
- **Ancient Greek** for the segmental-prosodic combination. Greek's /s/-debuccalization (*hex* < *seks*), pitch accent on a vowel-quantity-contrasting system, and cluster-permissive-onsets-with-strict-codas asymmetry are the closest segmental-and-prosodic parallel to the conlang's overall shape.

Other resonances that surface in the design but aren't structural matches: Hawaiian and Japanese for vowel-cluster tolerance; Latin → Modern Parisian French as a diachronic-feel model (dramatic reduction producing a barely-recognizable daughter); Vietnamese for the orthographic philosophy of load-bearing diacritics; Swedish for the prosodic-overlay sensibility (geminates and pitch coexisting on a stress system); Arapaho and Minnesota Ojibwe for the small-inventory + length + pitch combination.

The combination most distinctive to the conlang — Polynesian-style vowel hiatus and small consonant inventory **with** Salishan-style syllabic obstruents and clusters **with** Swedish-style pitch overlay **with** Vietnamese-style diacritic load — is hard to find a direct natural-language match for. Each piece has clear precedent; the assembly is unusual.

**On stability.** Languages with rich post-stress syllabic-consonant tails tend to evolve in one of two directions: further reduction (the appendix nuclei elide or merge into the preceding coda) or secondary-stress development (some appendix nucleus acquires its own foot). Old English's *-ende* participles reduced to modern *-ing*; Latin post-stress material became Spanish secondary stress. The conlang's current state is best read as a **synchronic snapshot of a language mid-restabilization** — captured at a moment after aggressive schwa elision has produced the appendix material, but before the typologically-expected next step has occurred. This framing aligns with the conlang's stated diachronic origin story (regular sound changes from GA producing the surface forms) and gives the description a coherent answer to "is this naturalistic?"

For a conlang fixed at a synchronic stage, this is no defect: the diachronic story supplies exactly the right origin — regular sound changes from a recognizable source, stopped before they ran to completion.

**Locus of marking.** The precedents above concern the sound system. In the grammar, the conlang's clearest typological position is where it marks the relations between words. Nichols (1986) sorts languages by whether a relation is marked on the **head** of a phrase, the word the phrase is built around, or on its **dependent**. GA *the king's hat* marks the possessor *king*; Hungarian *a király kalap-ja* "the king hat-his" marks the possessed *hat*. In a clause the verb is the head: case on nouns is dependent-marking, and person agreement on the verb is head-marking. A language can mark both, or neither and rely on word order.

**GA marks dependents, thinly.** Old English marked both. Nouns carried four cases (a fifth, the instrumental, survived in some pronoun and adjective forms), and the verb agreed with its subject in the singular (*ic hīere, þū hīerst, hē hīerþ* "I hear, you hear, he hears"; the plural had a single ending for all persons). Both systems eroded. GA keeps dependent-marking in pronoun case (*he/him, who/whom*) and in possessive *'s*, now a clitic on a whole phrase (*the king of England's hat*). It keeps head-marking only in third-person *-s* and the forms of *be*. The *World Atlas of Language Structures* still codes English as dependent-marking in the clause, in the possessive phrase and overall (Nichols & Bickel 2013), but word order and prepositions carry most of the load.

**The conlang leans head-marking in the clause.** The get-oneself frame agrees with its subject for full person and number (`verbal-system.md` §3.7): in *Rímmasea beikw* "I have a vehicle," the frame alone says "I". The volitional go-ahead frame agrees only for animacy, and only in the habitual (`verbal-system.md` §5.1), so in go-ahead clauses person rests on the weak pronoun. A full noun phrase never fills the subject position directly. It stands outside the clause as a dislocated topic, and a weak pronoun inside the clause refers back to it (`verbal-system.md` §5.4, **[Settled]**). How much the weak pronouns add depends on whether they are bound to the verb, and the frame's morphological status (clitic, affix or separate word) is **[Open]** (`verbal-system.md` §4.1). The get-oneself frame's agreement does not depend on that answer.

Objects split by definiteness. An indefinite object stays in the clause with no marking of its own (*beikw* above). A definite object is displaced and resumed inside the verb by *-et* "it" (§4, **[Provisional]**). GA prepositions fuse into the verb complex, and nouns take no case (§3.6); a small innovated layer of noun-side prepositions (working candidate *tou* "toward") is the open exception (§3.6, **[Open]**). In *thil·tm·ę·aą·et* "I told her the news" (literally "filled them in on it"), the recipient, the "on" relation and the resumptive "it" sit inside the verb, with *riųs* "the news" outside it (`verbal-system.md` §13.2; the segmentation is pending confirmation).

**Where the weak pronouns go next.** Givón (1976) traces subject agreement along a three-step path. A dislocated topic is picked up by a pronoun, the pronoun weakens into a clitic, and the clitic becomes agreement. Colloquial GA shows the first step (*my brother, he's…*), and spoken French has been argued to have taken the last (Culbertson 2010; disputed by De Cat 2005). The conlang's weak pronouns resume dislocated topics and are clitics (`verbal-system.md` §5.2, §5.4), which matches the middle step. Whether they go on to become agreement or settle into a different role is not committed. The get-oneself frame's agreement is a separate case: it comes from a pronoun of a different kind, the reflexive in *get oneself-* (`verbal-system.md` §5.1), not from a resumed topic. (On grammaticalization as the project's engine, see A.6.)

**Against Nichols's head-marking profile.** Nichols (1986, 1992) found that head-marking travels with other traits. The associations are statistical and partly regional, with head-marking concentrated in the Americas and dependent-marking in Eurasia, so they are tendencies to test against.

- **Fits.** Full subject noun phrases stand outside the clause, and the verb complex carries the subject and any definite object. The verb complex also absorbs particles and the object pronoun *it* (`verbal-system.md` §4.2.2).
- **Open: dropping the pronoun.** Where a head-marking verb already marks the subject, an independent pronoun is added mainly for emphasis. In the conlang the weak pronoun doubles the get-oneself frame's agreement, and whether it can drop is **[Open]** (`verbal-system.md` §5.6). A first, preliminary corpus survey found it mostly absent where the frame marks person (A.7).
- **Open: possession.** Head-marking languages tend to mark possession on the possessed noun, and where they do, kin terms and body parts are usually treated apart (Nichols 1988). The conlang treats kin and body parts apart (§3.2.3, **[Provisional]**). Everything else takes the ownership construction, a phrase built on *own* after the possessed noun with a linker on the possessed noun itself (*beikla baayon* "a vehicle of my own"). Whether that is dependent-marking, head-marking or a linker of the Persian ezafe type is **[Open]** (§3.2.3). Beyond possession proper, the end construction relates a thing to a person through relevance, the topic-prominent route (§3.10).
- **A mild mismatch.** Nichols found verb-initial order favoring head-marking, and verb-medial and verb-final orders favoring dependent-marking. The conlang's broadly subject–verb–object order (§4) is verb-medial.

### A.4 Lexicon design

#### A.4.1 Productive drift as identity

Drift is encouraged where it serves the conlang's identity. Two lexicon-design notes carry the principle (the drift typology itself — narrowing, broadening, grammar-driven specialization, accretion — is §5.3):

- **Productive false friends.** Words that look like their GA cognates but have meaningfully shifted, occasionally in misleading directions. Pedagogically useful: they punish lazy back-translation and reward genuine engagement with the conlang's meanings.
- **Untranslatable words.** A small inventory of concepts the conlang lexicalizes that GA does not — a design priority. These anchor the cultural texture of the conlang's setting and require learners to acquire concepts rather than mappings.

#### A.4.2 Cultural embedding

The conlang is spoken by anthropomorphic-animal residents of a planet. Their culture, customs, and social structures are still being designed, but should be reflected in the lexicon's organization:

- Greeting and politeness vocabulary tied to time of day, social distance, or occasion.
- Specialized vocabulary for whatever this culture cares about (a space-station town might have rich vocabulary for travel, weather, supplies, longing).
- Volition-marked idioms that reveal cultural attitudes toward intentionality, accident, and obligation.
- Recognitional-iterative idioms that reveal what shared-knowledge events the speakers treat as cultural touchstones.

### A.5 The document set as a working specification

This document set is a living specification, refined as design proceeds and explicitly versioned. It serves three purposes simultaneously: a working reference for the designer, the canonical context to feed into LLM-assisted conlang reasoning, and the seed of an eventual full descriptive grammar. The document manifest itself — the file-by-file map of the set — is §8.

### A.6 Beyond form: the function loop

Most constructed languages are never spoken — not by a community, and not by their creators. Part of that is the baseline difficulty of learning any language; part of it is structural, and the structural part is inherited from the genre this project itself uses.

**The direction-of-fit problem.** A reference grammar of a natural language is a summary of usage that already exists: the fieldworker starts from a corpus of people greeting, arguing, and ordering coffee, and the morphology chapters are a lossy compression of that record. Conlanging borrows the genre but runs it backwards — the description is written first, in the hope that usage will precipitate out of it. It does not, because description is the residue of use, not its seed. The toolkit conlanging imports from linguistics (IPA, Leipzig glossing, the descriptive-grammar chapter outline) is precisely the slice of the field that presupposes a living practice to describe. The genre is not wrong; pointed this way, it produces a specification rather than a language.

**The one-strategy signature.** Natural languages solve every communicative problem with layered, partially redundant strategies — a directive can be carried by imperative morphology, by lexical choice, by intonation, by indirection — and each layer, having evolved under use, carries a different social meaning. A form-first conlang has exactly one strategy per function: the one in the table. A one-to-one mapping between function and form is the signature of a cipher, and it is what makes a conlang read as conjugation tables rather than as something organic. Believability lives less in the inventory of forms than in the traffic among competing ways of saying the same thing.

**The fluency gap.** Native speakers mostly do not compose utterances from grammar; they retrieve prefabricated chunks, and idiomaticity is knowing which of the thousand grammatical renderings a speaker would actually use (Pawley & Syder 1983 on nativelike selection and fluency). A conlang with a complete grammar and no formulaic layer is unspeakable fluently *by construction* — there is nothing to retrieve, only things to compute.

**Why this project is half-exempt, and half not.** The construction method already encodes function diachronically: grammar here is grammaticalized GA discourse material, and the etyma are pragmatic routines before they are morphemes (*go ahead and-* is a piece of interactional negotiation, not an affix). In the Givón sense — today's morphology is yesterday's syntax, and the day before's discourse — the cascade runs on function. The gap is synchronic: the *documentation* and the *practice* are form-first even where the diachrony is not. Appendix B already takes the corrective stance for the verb lexicon (build verbs to showcase divergence, not to mirror GA one-to-one); this section generalizes it.

**The commitment: a second loop.** The fix is not less form but an added, function-driven loop: tasks posed function-first generate usage; the usage accumulates as texts, formulas, and competing strategies; and the grammar then describes what accumulated — restoring the genre's natural direction of fit. Concretely:

- **Translation exercises are prompted by function and social parameters, not by English sentences.** A prompt names a goal and a situation (who to whom, stakes, register) and lets the language's own architecture pick the constructions. Each prompt invites a *second rendering* with a genuinely different strategy, plus a note on when a speaker would choose each — redundancy and its social differentiation are manufactured deliberately. Dialogue and connected text outrank isolated sentences, because the highest-frequency material in speech (openings, closings, backchannels, repair) only surfaces there.
- **The grammar gains a function-to-form route.** The reference chapters organize by form; a complementary layer organizes by task — how requests, questions, thanks, reference-tracking are done, each entry pointing back into the form chapters — and connected texts with running pragmatic commentary (why this construction here, what the alternative would have implied) become a first-class genre alongside paradigm tables.
- **The dictionary treats formulas as first-class.** Routine formulae — greetings, closings, thanks, attention-getters, discourse connectives — get headword status, since they are the raw material of fluency (and, conveniently, future grammaticalization inputs for the cascade). Entries record register and near-synonym division of labor: a meaning served by exactly one word is the lexical version of the one-strategy signature.

### A.7 When the volition frame disrupts focus, and how to repair it

Once the verbal system settled, translation effort moved to choices the grammar does not yet record: whether to voice the subject pronoun, how to order the clause, whether to add a strong pronoun such as *bayen* "on my end" (§3.5). These are choices of **information structure**: how a clause packages what it is about (the topic), what it adds (new information), and what it singles out (the focus). The forms are documented. The rules for choosing among them are not, apart from the visibility particles (§3.7).

**A working model.** A change in the system disrupts something speakers relied on, either by losing a distinction or by adding a meaning they did not intend. The repair draws on what GA speakers already do colloquially and on what fits the conlang's grammar and sound system. The model is a working hypothesis. It is tested by order in time, since a repair must postdate its driver, and by where repairs cluster.

**GA hides it in the voice.** Phonology and morphology come with vocabulary a GA speaker half-owns from school grammar. Information structure mostly does not, because GA marks focus largely by intonation: *I'm walking to the STORE* and *I'M walking to the store* differ only in where the pitch falls. GA speakers rarely notice doing information structure, so the layer feels new when built on purpose, even where the intuitions behind it are old.

**The conlang's intonation is undesigned.** Apart from the rising contour of questions (`verbal-system.md` §5.5), the conlang has no designed sentence intonation, and whether pitch can mark focus is an open design choice. The word prosody does not settle it. Stress falls in the word's final vowel run and the pitch accent is lexical (`phonology.md` §3.3–3.4), but Swedish, one of the conlang's resonances (A.3), pairs lexical word accents with a sentence accent on the focus. The one lead is an untested hypothesis that the pitch on a moved stress varies with emphasis or focus (`phonology.md` §5.4). **[Open]**

**The pronouns fix one arrow.** Weak pronouns are always unstressed (`verbal-system.md` §5.2), so sentence intonation, whatever it becomes, should find nothing on them to land on. Subject focus is one of the strong pronoun's readings (§3.5): *I'M walking to the store* is expected to need *bayen*, as French needs *moi* for unstressable *je*. The strong pronoun is modeled on *moi* and built from colloquial GA *on my end*. That voice alone cannot focus a weak-pronoun subject is a working expectation, not yet a ruling. **[Open]**

**Obligatory volition disrupts focus.** Every framed clause commits to a frame, and with it to a view of the subject's part in the event (`verbal-system.md` §1). *I'm walking to the store* never says whether the walk was deliberate; the conlang must. When volition is beside the point, the frame risks becoming the point.

**Less marked is not unmarked.** The go-ahead frame carries one strong coloring, the event as a decision, and asserts it every time; the end-up frame (`verbal-system.md` §4.5) is marked wherever it appears. Their disruptions are sharp and occasional. The get-oneself frame carries several mild colorings: light self-benefit, some effort put in, an informal, folksy register (the GA reflexive of *got myself a truck*). None dominates, so a listener reads it loosely, and it jars least where volition is beside the point. It still jars, mildly and often, in ways easy to miss. Which frame, if either, is neutral stays open (`verbal-system.md` §9.6). **[Open]**

**Three repairs recur.** Two work inside the clause:

1. **Restore the context.** A GA sentence out of context has no information structure. In conversation it answers some question (*where are you going?*, *why aren't you driving?*), and each question may call for its own frame, word order and pronoun. This repair corrects the translation method, not the language; A.6's first commitment, translating situations rather than sentences, already makes it.
2. **Move the focus.** With the focus elsewhere (on the destination, say), the frame should recede into what the clause takes for granted, its meaning unchanged. The expectation is borrowed from obligatory categories in other languages, such as evidentials and Slavic aspect; the corpus has not yet tested it.

**The third changes what is said.** *I'm late* describes something that befalls the speaker, which pushes it toward the end-up frame. A translation can say *we gotta go!* instead, an intention the grammar states plainly. This is an ordinary translation shift: the grammar steering what gets said, which Slobin calls *thinking for speaking*. Because the reframing happens before the sentence exists, it leaves no trace in the grammar, which helps explain why the corpus shows little repair. Recurring reframings are also where set phrases, and later grammar, can form: (a) a speaker reframes or avoids the utterance, at once and invisibly; (b) reframings that recur settle into set phrases, the formulaic layer A.6 calls for; (c) set phrases grammaticalize. Many disruptions never get past (a).

**A test for relexification.** A relexified English, GA grammar in new words, would almost never force a reframing. Each reframing the grammar forces is evidence that the conlang steers content as a language of its own, and their count is one rough measure of its distance from GA. Only grammar-driven reframings count: those forced by the frame, the pronoun system or another grammatical commitment. A lexical-gap reframing works around a missing word and belongs to the dictionary. A fluency reframing comes from a translator composing in GA who missed a direct rendering; it measures the translator.

**Bookkeeping before pragmatics.** Not every choice that feels pragmatic is. A first survey of the example corpus (`examples.md`) found that weak-pronoun presence mostly follows the morphology. The pronoun appears where it carries a fusion (the *is/are* of the imperfect, the quotative) or is the clause's only mark of person. It drops where the get-oneself frame already marks person. The choices left over are where information structure actually works: an overt pronoun where the frame already names the subject, or *bayen* after a clause that is already first-person. Separating the bookkeeping from the remainder shrinks the problem to its real size.

**What follows for the method.**

- **Record the choice.** When a translation departs from the direct rendering, keep both renderings and the reason, and log every reframing with its cause: grammar, lexical gap or fluency. This is the running pragmatic commentary A.6 calls for, attached to the corpus entry, and the tally the relexification test reads.
- **Elicit by context.** Put one proposition under several questions, vary frame, pronoun and order, and judge each variant three ways: ungrammatical, different meaning (say which), or free variation. Part B of translation exercise #4 (`drafts/translation_exercise_4_voice_and_clitics/`) is built on this method. One item to add: focus the subject of *I'M walking to the store* by voice alone, then with *bayen*.
- **Formalize late.** The rules belong in the descriptive chapters (subject focus in §3.5, pro-drop in `verbal-system.md` §5.6, topic marking in §3.7), written once the minimal pairs exist to support them.

---

## Appendix B: Building the Verb Lexicon — A Methodology

A working procedure for fleshing out the conlang's verb lexicon in a way that showcases the grammar's divergence from GA, rather than producing one-to-one translations of GA verbs. Methodology, not descriptive grammar. Descriptive facts the recipe relies on live in `verbal-system.md` §3, §6, §7, and §8; this appendix points there rather than restating them. (Folded in from `verbal-system.md`'s former Appendix A, June 2026.)

### B.1 Goal

Build a verb stock that:

- Foregrounds the **verbal system as a whole** — the frames, the get-oneself readings, the stative-domain strategies, and the recognitional-iterative nominal — as the language's distinctive expressive tools.
- Does **not** map cleanly onto GA verbs. The conlang's verb territory should be carved differently — sometimes finer, sometimes coarser, sometimes shifted laterally.
- Lets the conlang's grammar do real expressive work that GA does clunkily or not at all.
- Provides a small set of **showcase verbs** for pedagogical illustration, alongside a much larger set of **workhorse verbs** for everyday use.
- Loads the lexicon with verbs that light up the get-oneself paradigm across multiple readings, not just verbs that produce one shining cell and four muted ones.

### B.2 The two selection axes

Each candidate verb sits on two independent dimensions; both inform whether to recruit it and how to flesh it out.

#### B.2.1 Axis A — verb-volition category

Where the verb sits with respect to the go-ahead/get-oneself contrast at the *outer* level. The three categories — **polysemy-resolving**, **aspectual-shift**, **attitudinal** — are described in `verbal-system.md` §8.1. Recipe-relevant additions:

- Polysemy-resolving is **closed and found, not constructed** — don't manufacture polysemy GA didn't supply. Expected size: 15–40 verbs. Role: showcase verbs for pedagogical materials.
- Aspectual-shift: secondary showcase — demonstrates the system doing meaningful work even where GA supplies no ready-made polysemy.
- Attitudinal: the everyday expressive tool — claiming credit, deflecting responsibility, signaling agency or its absence. Most of the verb stock.

#### B.2.2 Axis B — coverage of the less volitional frames

How richly the verb populates four values: the three readings of the get-oneself frame, and happenstance, which is the meaning of the end-up frame (`verbal-system.md` §4.5). This is the *inner* level of selection and is independent of Axis A. Coverage is described as **rich**, **medium**, or **thin** based on how many of the four values yield productive, non-coerced uses. What each value wants from a verb:

##### B.2.2.1 Happenstance

Hosted by the end-up frame. Wants verbs where the event can plausibly happen to the subject without their agency. Broadest of the four — almost any verb hosts happenstance if the event can be construed as befalling the subject. Achievements (*fall, find, notice, realize, catch*) host it richly because the moment of the event is naturally non-agentive. Activities (*think, wander, hum, doodle*) host it richly when they can drift into existence without intention. Verbs that *only* make sense as deliberate (*sign a contract, vote, file taxes*) host it poorly.

##### B.2.2.2 Effortful self-benefit

Hosted by HABITUAL (marked) and PAST with infinitive-shaped concord. The most selective reading. Wants (a) action-host semantics so the subject can do the thing, (b) plausible benefit to the subject, and (c) effort or self-direction in the doing. *get up, get going, get clean, get organized, get fed, get to bed, get out of the rain* host it extremely well. Verbs that benefit others (*give, help, comfort*) host it poorly. Verbs that are bad for the subject (*catch a cold, get lost, fall*) host it only under coerced negative-evaluation readings — a live question (`verbal-system.md` §9.3, `verb-paradigm-verdict.md` §1.5).

##### B.2.2.3 Threshold

Hosted by PROGRESSIVE + infinitive-shaped concord. Wants verbs with a natural onset — events with a "becoming-such-that" build-up phase. Threshold-event verbs (*fall asleep, doze off, walk out, leave, give up, break down, melt down, cave*) host it paradigmatically. Graded approaches to a state (*warm up, calm down, tire out, perk up, sober up*) also work. Punctual achievements without build-up (*find, notice, realize*) host it poorly.

##### B.2.2.4 Backdrop

Hosted by HABITUAL, PAST and PERFECT with progressive-shaped concord. Wants verbs producing a durative event whose ongoing-ness is discourse-relevant. Activity verbs work well (*read, walk, cook, watch, listen, talk, write, drive*). Cognitive activities (*think, wonder, worry, dream, daydream*) are paradigmatic. Achievements host it poorly; telic accomplishments work only mid-event.

#### B.2.3 The two axes in combination

Each verb gets a two-coordinate label: an Axis A category and an Axis B coverage profile (rich / medium / thin, optionally with reading detail like *rich on happenstance and backdrop, thin on self-benefit and threshold*). The combined profile drives recruitment priority (§B.8). The two axes are orthogonal: Axis A is a typology of what the outer frame contrast does for a verb; Axis B is a typology of inner-paradigm richness. Any Axis A category can carry any Axis B profile.

### B.3 The stative domain

Statives (*be happy, like, want, need, hurt*) sit outside the frames proper (`verbal-system.md` §3.6, §8.2). The three strategies of `verbal-system.md` §6 are, from the recipe's standpoint, three different ways of recruiting a GA stative meaning into the lexicon.

#### B.3.1 Activity-coercion

Recruit an activity verb whose typical correlate of the GA stative meaning carries the load: GA *be happy* → conlang *smile, laugh, grin*; GA *be sad* → *frown, sigh*. When a GA stative meaning is on the recruitment list, look for the GA activity verbs that correlate with it and prioritize *those*. The stative itself may need no conlang entry at all.

#### B.3.2 Stimulus-promotion

Recruit a verb that frames the stimulus as the grammatical subject acting on the experiencer (`verbal-system.md` §6.2). GA experiencer-object verbs (*charm, captivate, soothe, bore, annoy, fascinate*) are the natural targets: their conlang counterparts host the go-ahead frame productively because the stimulus can be construed as an actor.

#### B.3.3 Causative

Recruit the get frame, with the trigger as subject and the one who feels it as object (`verbal-system.md` §4.6, §6.3). The causative needs an action-host main verb, so it composes with activity-coercion: the speaker still picks an externalizable activity correlate of the internal state. The two strategies are deployed together for many GA stative meanings.

#### B.3.4 What this means for stative-domain recruitment

For each GA stative meaning the conlang needs to express:

1. Identify the activity verbs that correlate with it (for activity-coercion).
2. Identify the stimulus-frame verbs that can host it (for stimulus-promotion).
3. Decide whether the bare stative — the *ṙiiynii*-class lexical stative, accessed through the end-up frame or the threshold and backdrop readings — also needs an entry, or whether the strategies cover the territory.

For most GA statives the answer to (3) will be that the strategies cover it. A small number warrant bare entries for the irreducibly internal cases (*ṙiiynii* "need/want" being the paradigm example).

### B.4 Semantic territories to prioritize

High Axis B coverage clusters in specific semantic regions of GA. These are the highest-yield recruitment targets for a richly colored verbal system.

#### B.4.1 Tier 1 — verbs that should light up across all four values

The gold of the lexicon; recruit aggressively.

- **Self-care and bodily-state activities.** *fall asleep, wake up, doze, rest, settle in, settle down, calm down, perk up, sober up, get up, get going, ease into, lean back, sink down, sit up, get dressed, shower, eat, drink, settle.* Hits self-benefit (self-directed effortful action), happenstance (can happen without intention), threshold (natural onsets), backdrop (durative and experientially salient).
- **Cognitive activities.** *think, wonder, worry, dream, daydream, brood, ruminate, reflect, ponder, mull.* Hits backdrop paradigmatically (the I-was-thinking-about-it-when-X reading), happenstance richly (thoughts arrive uninvited), threshold for the ones with onset, self-benefit by coercion ("I got myself to think about it").
- **Threshold-transition verbs.** *walk out, drift off, slip away, give up, break down, cave, melt down, slip into, ease into, sink down, lean back.* Hits threshold paradigmatically, happenstance richly, backdrop for the durative ones, self-benefit for deliberate-self-positioning uses.

#### B.4.2 Tier 2 — verbs that light up three of the four richly

Strong targets; expect one reading to be thin.

- **Daily-life social-texture activities.** *chit-chat, wander, hang out, putter, tinker, fuss, dawdle, browse, mosey, lounge.* Strong on happenstance and backdrop. Self-benefit coerced but available. Threshold weak — no natural onsets.
- **State-onset cognitive/perceptual verbs.** *realize, notice, recognize, remember, learn, understand, see, hear, feel.* Strong on happenstance (the moment of noticing is non-agentive), threshold (becoming-aware), and backdrop (the durative state of remembering). Self-benefit weak unless the verb has a deliberate effortful use. These double as Axis A aspectual-shift verbs, layering inner and outer richness.

#### B.4.3 Tier 3 — strong happenstance/backdrop pairings, less elsewhere

Useful for filling out the lexicon, but not anchors of the paradigm.

- **Durative perceptual/experiential activities.** *watch, listen, read, watch over, look out, keep an eye on, follow along, observe.* Strong on happenstance and backdrop; threshold and self-benefit weak.
- **Mid-process accomplishments.** *cook, write, work on, sort through, get through, build, repair, clean up.* Backdrop strong mid-event; happenstance possible; self-benefit and threshold mostly weak or coerced.

#### B.4.4 What to deprioritize

Thin-paradigm verbs are still worth recruiting eventually, but not first if richness is the goal.

- **Pure-deliberate action verbs** (*sign, vote, build, pay, file, ratify, declare*). Belong in the go-ahead frame; mostly coerced or marked on the get-oneself side.
- **Other-directed verbs** (*give, help, teach, comfort, serve, deliver*). Self-benefit and threshold weak; happenstance and backdrop coerced.
- **Pure achievements without onset** (*win, lose, hit, arrive, die* — though *die* has cultural weight that may justify exception). Host only happenstance cleanly.
- **Punctual transitive achievements** (*catch, find, notice* — the polysemy-resolving class). Dramatic Axis A contrasts, but the get-oneself cells themselves are thin.

#### B.4.5 A design-strategy note

The Tier 1 convergence zone clusters heavily in the **self-state / cognitive / threshold-transition** territory. This is not accidental: it is exactly where a system grammaticalizing non-straightforward agency *should* be richest, because that is where straightforward agency is most often qualified.

A consequence: a lexicon loaded preferentially with these verbs gives the conlang a distinctive *texture* — speech will lean toward introspective, processual, transition-aware framings. Whether that fits the conlang's cultural and aesthetic profile is a deliberate design question; the current default assumption is yes, but the assumption is flagged rather than naturalized.

### B.5 How GA history drives the lexicon

The selection / reanalysis / loss-with-replacement processes and the three semantic shift patterns are described in `verbal-system.md` §8.4. The recipe consequence: when working a candidate verb, list its GA construction inventory, predict which uses survive selection, and watch for the merger phenomena `verbal-system.md` §8.4 describes — they are recruitment opportunities, not noise.

### B.6 The deverbal nominal layer

The recognitional-iterative construction and its per-verb diagnostic are described in `verbal-system.md` §7 and §8.3. Recipe consequence: test *the V-ing* and *the V-ings* for every candidate. Verbs with both rich deverbal nominalization and rich frame contrasts and reading coverage are the highest-value targets — flesh these out first. This layer is orthogonal to both axes and adds a third dimension to the verb's expressive profile.

### B.7 The diagnostic questions

For any candidate verb, work through these five questions in order. Verbs that yield satisfying answers across all five are the ones to build out first; thin answers signal candidates to defer.

1. **Which GA constructions did it participate in, and which survived?** List the GA uses; mark which are high-frequency, colloquial, formal. Predict which survive selection (`verbal-system.md` §8.4).
2. **Where does it sit on Axis A?** Polysemy-resolving, aspectual-shift, or attitudinal (`verbal-system.md` §8.1)?
3. **Where does it sit on Axis B?** Test the four values. Which are productive, coerced, blocked? Record a coverage profile (rich / medium / thin), optionally with reading detail.
4. **Does it have a salient deverbal nominal, and what is the recognitional-iterative reading?** Test *the V-ing* and *the V-ings*. Is the shared-knowledge reading natural? The iterative reading? Is the verb register-flexible or register-bound?
5. **Are there cognates or competitors in GA that the conlang's phonology has merged or distinguished?** Check for near-homophones the sound changes will collapse, semantic neighbors the conlang may force into specialization, and GA polysemy the conlang may split across multiple verbs.

Questions 2 and 3 give the two-axis profile; 1, 4, and 5 give the diachronic and morphological context.

### B.8 Two-axis building order

Recruitment priority combines the Axis A and Axis B profiles. A verb that is rich on Axis B and poly-resolving or aspectual-shift on Axis A is the highest-priority target — it lights up both the outer contrast and the inner reading grid.

#### B.8.1 Priority 1 — flagship verbs

High on both axes (poly-resolving or aspectual-shift; rich coverage). The showcase: the frame contrast does dramatic work *and* the paradigm fills out across all four values. Examples: *fall asleep* (poly-resolving via GA *pass out*, Tier 1 self-care/threshold), *remember* (aspectual-shift, Tier 1 cognitive), *walk out* (poly-resolving or attitudinal, Tier 1 threshold-transition). First batch.

#### B.8.2 Priority 2 — workhorse verbs

High on Axis B, plain on Axis A (attitudinal; rich or medium-rich coverage). The everyday vocabulary that gives the get-oneself paradigm its expressive weight in normal speech: most cognitive activities, self-care verbs, daily-life social-texture activities. *think, wonder, chit-chat, wander, putter, doze*.

#### B.8.3 Priority 3 — secondary showcase

High on Axis A, plain on Axis B (poly-resolving or aspectual-shift; medium or thin coverage). Dramatic outer contrasts, thin inner paradigms. Useful pedagogically because the contrast is sharp and easy to teach. *catch, find, notice*.

#### B.8.4 Priority 4 — long-tail vocabulary

Plain on both axes. The bulk of the lexicon; recruit as needed for breadth.

#### B.8.5 Priority 5 — stative-domain recruitment

Run alongside Priorities 1–4: for each GA stative meaning the conlang needs, identify activity-coercion, stimulus-promotion, and causative recruitments per §B.3.4. Bare stative entries (*ṙiiynii*-class) only for the irreducibly internal cases.

### B.9 Avoiding GA-mapped lexicon

Specific tactics for keeping the conlang's verb territory genuinely divergent:

- **Don't ask "what's the conlang word for X."** Ask "what's the conlang's whole vocabulary for the territory X covers in GA," and expect the answer to involve multiple verbs splitting GA's range differently, plus possibly a stative-domain strategy.
- **Look for GA polysemy to split.** *Run* covers physical running, machines operating, organizations being directed, water flowing, candidates campaigning. The conlang's *run*-cognate may take only one, with the others recruited to different verbs entirely.
- **Look for GA distinctions to merge.** Where GA distinguishes two verbs the phonology collapses, the merged form may be enriched by frame disambiguation, or one sense may take over.
- **Identify GA volitional twins.** Pairs like *fall/drop*, *forget/put-out-of-mind*, *sleep/go-to-bed*, *learn/find-out* — does the conlang preserve both, merge them, or recruit them to different paradigm sides of a single verb?
- **Watch for sound-change-driven mergers.** When working derivations, flag cases where two semantically related GA stems will produce identical conlang forms. These are dictionary entries with multiple GA etyma — record both, with notes on which senses came from which source.
- **Check the deverbal nominal slot.** A verb without a recognitional-iterative paradigm is missing one dimension of its expressive range. Either find a GA construction that supplies one, or note that the verb lives in the frame dimensions only.
- **Look for GA stative meanings the strategies can recruit.** Before adding a stative entry, ask which activity-coercion, stimulus-promotion, or causative recruitments cover the territory. Often the entry isn't needed.
- **Default to the Tier 1 convergence zone** (self-care, cognitive activity, threshold-transition) when uncertain where to recruit next — these pay back recruitment effort with the highest expressive dividend.

### B.10 Polarity — held aside

The get-oneself paradigm and reading inventory have been worked out for positive polarity. Negative polarity is held in `verbal-system.md` §10 pending reconciliation. For diagnostic question 3 (Axis B coverage), apply only to the positive-polarity grid for now, recording negative-polarity behavior as observations rather than systematizing it. When the `verbal-system.md` §10 reconciliation is done, §B.2.2 will be updated. This is a known incompleteness, not a hidden assumption.

### B.11 What to record per verb

Beyond the dictionary's standard schema, verb entries should include:

- **Two-axis profile.** Axis A category and Axis B coverage (rich/medium/thin, with reading detail if useful).
- **GA construction inventory** — which GA uses survived, died, were reanalyzed.
- **Get-oneself paradigm coverage** — for each of the six productive cells, is it productive, coerced, or blocked? Which reading does the productive cell host? Example sentences for productive cells.
- **Go-ahead paradigm coverage** — for the three cells, productive, marked, or blocked?
- **Recognitional-iterative paradigm** — whether *the V-ing* and *the V-ings* are licensed, and the readings.
- **Stative-domain recruitment** (if applicable) — which activity-coercion / stimulus-promotion / causative recruitments share territory with this verb.
- **Mergers and competitors** — other GA verbs whose territory this verb has absorbed or shares.
- **Register notes** — intimate/formal, frequent/rare, marked uses.

This is more apparatus than current dictionary entries carry, and most of it can be deferred to a Notes section. But the two-axis profile and the two paradigm-coverage records should be in the entry from the start: they justify the verb's place in the lexicon and define how it interacts with the rest of the grammar.

---

## 9. Versioning Notes

### v3.34, December 2026 — stress always written

The orthography abstract (§2) states the new rule: stress is always written in a word of two or more syllables (`orthography.md` v4.7, **[Provisional]**). Respelt: *ouhé* "go ahead" (was *óuhe*), *thriíem* "three" (*thríiem*), *ohií* "hello" (*ohii*), *esquúp* "scoop" (*esquup*), *esprínkws* "sprinkles" (*esprinkws*), *enhhií* "inside" (*enhhii*).

### v3.33, December 2026 — *thríiem*

"Three" is *thríiem* (was *thriiem*; author, 2026-12-30), in §3.2.4.

### v3.32, December 2026 — *rímmase*

"Got myself" is respelt *rímmase* in examples (`verbal-system.md` v2.30). No analysis changed.

### v3.31, December 2026 — `aa` for `au`

Conlang `au` for /ɑ/ is respelt `aa` **[Provisional]** (`orthography.md` v4.3; pairs in `planning/aa-respelling.md`): the strong pronouns *baayen* and *naaen*, *baayǫ* "my own", the *aą* X *hii* pattern, the distributive *-aa*. The orthography abstract in §2 is copied again. §3.2.2 adds the article *a* beside the merged *o*. §3.2.4: *ei* is the numeral "one", which closes the question whether it is an article (author rulings).

### v3.30, December 2026 — §3.2.4 cites the corpus

The example is now transcluded (`examples.md` E065), and the lexicon flag goes: *ei*, *esquup*, *tóem* and *thriiem* are in the dictionary.

### v3.29, December 2026 — numerals and counting (§3.2.4)

New **§3.2.4**, **[Provisional]**, on the author's rulings of 2026-12-29: *ei esquup*, *esquup tóem*, *esquup thriiem*, with no plural *-s* before a counting numeral. The lessons had *esquups touem* and *esquups thriiem*. The author's ruling spells "two" *toem*; the acute is added by the stress-marking rule (`phonology.md` §3.4) and awaits confirmation. The **Numerals** question in §7 narrows to numerals above three and other nouns. §3.2 points to the new section. The section stays here because the noun side has no sibling document.

The vowel change of `phonology.md` v4.17 (/æ/ removed, /ɐ/ added) needs no edit here: both §2 abstracts are unchanged.

### v3.28, December 2026 — get-oneself dilutes volition (§1.1, §3.4, Appendix B)

Echoes `verbal-system.md` v2.25. The §3.4 orientation abstract is recopied. §1.1 pairs *beassou* "go to bed" with end-up "fall asleep" and describes get-oneself by its three readings. In Appendix B, happenstance is now the end-up frame's value and is scored beside the three get-oneself readings, so the tier lists keep their use. Their judgments of individual verbs have not been rechecked. §3.3 flags "got ourselves on the sicker side" for the author.

### v3.27, December 2026 — four verb frames (§1.1, §3.2.3, §3.4, §7)

Echoes `verbal-system.md` v2.24, which restates the verbal system as four frames (go-ahead, end-up, get-oneself, get). The §3.4 orientation abstract is recopied. §1.1, §4, §8 and Appendices A.1, A.3, A.7 and B.3.3 follow the new names; *non-volitional* is dropped from get-oneself, and end-up is called a frame. §3.2.3 replaces *Rimmasea thlii* "got the flu," which the author now rejects, with *Rimmasea beikw*. §7 gains the open questions on the frames. Appendix B still describes verb recruitment by go-ahead and get-oneself readings and has not been re-planned for four frames.

### v3.26, December 2026 — the no-tense claim softened (§1.1, §3.4)

**§1.1**'s time row and the regenerated **§3.4** abstract no longer say that tense survives only on the matrix particles. **§7** lists the meaning of the frames' past cell as an open question. This replaces the tension flagged in v3.24. Reasoning and tests: `verbal-system.md` §9.7 (v2.22). The description row now follows the *-er* rule of v3.25 ("on the nippier side").

### v3.25, December 2026 — author judgements on the side and end tests (§3.2.3, §3.3, §3.10)

The author judged the four tests left open in v3.21 (2026-12-23).

**Set test (§3.3).** *End* needs a set: "on the pricier end" fails for the only restaurant in town unless the listener supplies one, and the author notes that listeners always will. *Side* is broader than v3.21 said: "on the cheaper side" is fine for the least overpriced dish, the menu setting the expectation. So *side* compares against an expectation from any source, *end* ranks among a set's members, and *end* is the narrower construction. The diagnostic table is corrected to match.

**Nesting (§3.3).** The second order, "on the pricier side of the cheaper end" ("a bit pricey for a budget option"), is natural. It is promoted from **[Open]** to the section's **[Provisional]**, so both orders are now in force.

**Possession (§3.2.3).** The author reads *on my end* as a topic frame that can yield possession, like Japanese *wa*: "the car that is relevant to me in this conversation." The involvement relation is therefore withdrawn as a possession relation, and the end construction's possessive reading is described as relevance, inferred where it fits. "The car on my dad's side" is off, so the **[Open]** affiliation relation is withdrawn. "On my side" is contrastive (my side as against another), consistent with the side construction's two-way meaning; lineage ("my cousin on my mom's side") is kept as a separate, legitimate use (§3.10). Possession proper is now two relations: kin and body, and ownership. This revises the 2026-07-05 three-way ruling, whose involvement cell becomes the topic route.

**Comparison (§3.3).** "Of these two, this one's on the bigger end" reads naturally as a comparative; that reading is **[Provisional]**, while the construction's status as *the* comparative stays **[Open]**. **New rule (author ruling):** the adjective in both describing constructions takes the comparative *-er* ("on the nippier side," "on the bigger end"); the topic and person uses have no adjective and take none. This closes the earlier open question on *-er* as redundant or emphatic. The attested tokens (*aų nibii hii*, *aų osquihii hii*, E001's *rįbii·hii* and *riis·hii*) predate the rule and are flagged for revision; the reflex of *-er* (working shape *-w*) is **[Open]**.

**Echoes.** §3.5's possession bullet and open question, §7's adjective, side-and-end and possession items, and Appendix A.3's possession bullet updated. `terminology-registry.md` v1.12 withdraws *involvement* and *affiliation*; E001's notes in `examples.md` flag the pre-rule forms.

### v3.24, December 2026 — comparison with GA added to the introduction (§1.1)

**New §1.1**, a one-page comparison of the conlang with GA, written at the author's request from a comparison they sketched on 2026-12-23. **§1** is retitled from *Design Philosophy* to *Introduction*, since the design goals already live in Appendix A.1; no section is renumbered. The section summarizes and points: it commits no new grammar. Three points of the sketch were adjusted to match the canonical sections. GA auxiliaries chain, but only one modal is allowed per clause. The conlang's verbal system is described as differently complex, not leveled. The contrast in pragmatic coloring is stated for emphasis and focus only, with intonation left **[Open]** (Appendix A.7).

**Tension flagged, not resolved.** `verbal-system.md` §11 calls the matrix particles the home of the only surviving tense, while both frames have a *past* cell classed as frame aspect (`verbal-system.md` §2.4, `verbal-system.md` §3.7). §1.1 therefore says "a *separate* tense contrast."

### v3.23, December 2026 — goal words *outo* and *outou* (§3.6)

**§3.6** gains the first two members of the innovated preposition layer, both **[Provisional]** on author rulings of 2026-12-23: *outo* (< *over to*), with arrival, and *outou* (< *over toward*), without. *Outou* replaces the uncommitted working form *tou* (< *toward*); adding *over* leaves the pair distinguished by final vowel length alone. The author likened the contrast to perfect and imperfect; the text says *arrival* instead, because *perfect* already names a frame aspect. *Outo* came from commands: *get where I am* fails where *get over to where I am* works. A wider *over*-family (*over by* "at") was suggested and set aside by the author. The parallel with *remase ~ remmase* comes from a search of the dictionary, paradigm tables and corpus, which found no other pair marking completion by vowel length. The author endorsed extending *-to ~ -tou* to other place words; no further forms are coined. **§7** updated. Companion edit: `verbal-system.md` v2.21.

### v3.22, December 2026 — strong pronouns moved here (§3.5)

**§3.5 Pronouns**, formerly a two-line pointer, is now the canonical home of the strong pronouns, moved from `verbal-system.md` §5.3 (v2.20) at the author's request. The strong pronouns carry none of the weak pronouns' fusions, and their jobs (emphasis, possession, topic frames, antitopic tagging) are noun-side and discourse functions, now described with the end construction (§3.10). The weak pronouns stay in `verbal-system.md` §5. The paradigm table, the three readings, the antitopic use and the 2PL **[Provisional]** tag move verbatim; the section adds a Status line (**[Provisional]**), example E047, a Distribution note (position; supplying person under the go-ahead frame, from `verbal-system.md` §11.3) and an Interactions list.

**Form variation rehomed.** The 1SG *bayen ~ bauyen* and *on*-with-a-pronoun bullets move from §3.10 to §3.5, which adds one more: *odheṙen* (`verbal-system.md` §12.4) beside the table's *theren*, and the possibility that *nauen* and *nitsen* contain the *n* of *on*. All **[Open]**; §3.10 points to §3.5.

**References repointed** to §3.5: §3.2.3 (three), §3.10 (four), Appendix A.7 (three; the A.7 pointer to pro-drop now names `verbal-system.md` §5.6), and the §8 document-set entry. Versioning-note history keeps its original section numbers.

### v3.21, December 2026 — possession, description and the side and end constructions

Written from a 2026-12-23 design discussion. The author delegated the structural decisions; each is recorded here with its reasoning.

**New §3.10, the side and end constructions**, the shared home for GA *on the X side* and *on the X end*. Its claim is one meaning difference across description, possession and topic frames: the side construction measures against a general expectation, the end construction against a specific set. The author proposed the expectation-versus-set reading and the nesting case (*on the cheap end of the pricey side*). The GA judgements behind the set diagnostic are Claude's and await the author's; hence **[Provisional]**, with the second nesting order, the comparative reading and all conlang shapes **[Open]**. §3.10 also lists, without resolving, the attested form variation: *aų ~ oų*, free versus fused *hii*, *bauyen ~ bayen*, and when *on* surfaces with a pronoun (four tokens). GA idioms on *side* and *end* are excluded from the constructions at the author's request. Gloss tags SIDE and END are proposed in `terminology-registry.md` v1.10.

**New §3.2.3, possession.** It integrates the author's 2026-07-05 typology ruling (`planning/typology_exploration/00-synthesis-and-direction.md`, brief 02), which until now sat outside the grammar while §3.2 still called possession "under design." The ruling enters as **[Provisional]**, three-way as ruled: kin and body take frozen GA forms; ownership is the default, an *of*-linker on the possessed noun plus *bauyǫ* (working form *beikla bauyon*); involvement (the synthesis's "sphere of experience", working form *beikw bauyen*) takes the end construction. **One reinterpretation:** the ruling names the involvement form "on my end/side"; here *end* alone carries involvement, and *side* is assigned a possible fourth relation, affiliation (lineage, allegiance), tagged **[Open]**. The synthesis had suggested reserving *side* for description (its tension "*side* triple duty"); the expectation-versus-set split answers that tension by giving each use its own meaning, and the affiliation cell stays open until the author judges "the car on my dad's side." The strong pronoun's "mine" is left **[Open]** between involvement and ownership, and the strong-pronoun ambiguity load (synthesis tension T3) is carried into §3.2.3's open questions. §3.2's old possession bullets are reduced to a pointer; the `[Lexicon: …]` flag for *bauyǫ* is carried to §3.2.3 with *bauyen* and *beikla*.

**§3.3 rewritten** with a Status line, the 2026-07-05 small-closed-class ruling (**[Provisional]**), the two descriptive constructions, the set diagnostic, nesting, the volition prediction for *end*, and a comparison paragraph listing four **[Open]** sources: the end construction plus ruling 04's three (*even more so*, an *exceed* verb, an *out-* prefix). The old "comparative and superlative formation is open" is kept there. The *sii* reflex moves to an analytical note, and the *hii* analysis stays in §3.3 rather than §3.10 because `phonology.md` and the dictionary cite it there. The stale `[New rule needed: adjective stress…]` flag becomes a pointer to the statement already in `phonology.md` §3.3. The example *piies aų nibii hii* is replaced by E001, because *piies* is retired (`terminology-registry.md`, superseded by *res*).

**Status-line convention.** "How to read this document set" now defines a section-level **Status** line that untagged claims inherit, and, in this document only, reads untagged prose in sections without one as Provisional. §3.2.3, §3.3 and §3.10 carry the line; other sections gain it when next touched. The author asked whether to split the grammar into settled and working parts. One document with labels was kept instead: the boundary moves too often for a split, and each section's Open-questions stage already holds its working part.

**Organization.** Function-first sections (possession, description) point to one shared home for the constructions; §3.10 is appended rather than inserted so that no section is renumbered. The strong-pronoun paradigm stays in `verbal-system.md` §5.3 (v2.19 adds pointers). The §3 opener notes that §3.2.3, §3.3 and §3.10 would move together in a noun-side spin-out.

**Echoes.** §3.7.4 gains a side-and-end bullet; §4's periphery bullet and *-wiis* sentence point to §3.10; §7's adjective and possession items are rewritten and a side-and-end item is added; Appendix A.3's possession bullet now describes the relation system and leaves its marking type **[Open]**. New terms carry **[Proposed term]** at first use. `[Lexicon: obii pending]` stays in §3.2.

### v3.20, December 2026 — Appendix A.3: locus of marking

**Appendix A.3 extended** with the conlang's morphosyntactic position, after a December 2026 discussion of head- and dependent-marking (Nichols 1986). Design-meta only; no descriptive-body, status-tag or terminology change. Five bold-lead-in paragraphs follow "On stability" (the third runs to two paragraphs; the fifth introduces a short list): (1) **Locus of marking** defined, with a possessive illustration. (2) **GA marks dependents, thinly**: Old English marked case and singular subject agreement (its plural had one ending for all persons), and both eroded; GA keeps pronoun case, phrasal *'s*, third-person *-s* and *be*; WALS (Nichols & Bickel) still codes English as dependent-marking. (3) **The conlang leans head-marking in the clause**: get-oneself person agreement; go-ahead agreement for animacy only, leaving person to the weak pronoun; full subject noun phrases dislocated with resumptive weak pronouns (`verbal-system.md` §5.4); objects split by definiteness (indefinite unmarked in the clause, definite resumed by *-et*, **[Provisional]**); prepositions fused into the verb complex, with the innovated noun-side layer as the open exception. The weak pronouns' contribution is tied to the frame's open morphological status (`verbal-system.md` §4.1). (4) **Where the weak pronouns go next**: Givón's topic → pronoun → agreement path, with the weak pronouns at its clitic stage and their further course not committed; the get-oneself agreement is marked as a separate, reflexive-derived case, and French is cited as argued, not settled (Culbertson 2010; De Cat 2005). (5) **Against Nichols's head-marking profile**: one fit, two open questions (pro-drop, `verbal-system.md` §5.6, with A.7's survey cited as preliminary; nominal possession, §3.2/§7, with the *of*-candidate's attachment site left open), and a mild word-order mismatch. Nichols's correlations are hedged as statistical and areally skewed. Alignment is deliberately not taken up. No open question opened or closed. Open flags: `verbal-system.md` §3.7 gives get-oneself 1SG past as *rimase* while E002/E015 gloss *rimmase(a)* as 1SG past (the table assigns *remmase* to the progressive); *-et* is the "definite-object suffix" in §3.2.2 and §3.6 but the "definite-object clitic" in §4. Neither is resolved here.

### v3.19, December 2026 — Appendix A.7 revised: intonation, markedness, reframing

**Appendix A.7 revised** after a follow-up method discussion. Design-meta only; no descriptive-body or terminology change. (1) **The writing argument is dropped as unsound.** v3.18 held that written conlang text has no pitch, so focus work migrates into grammar; but written English loses intonation too and copes (readers supply the prosody silently; italics and clefts help). Kept: GA marks focus mostly by intonation, which is why the layer feels new when built on purpose. Added in its place: the conlang has no designed sentence intonation beyond the question rise (`verbal-system.md` §5.5); its word prosody does not rule out pitch-marked focus, since Swedish pairs lexical word accents with a focal sentence accent; `phonology.md` §5.4's variable-pitch hypothesis is the one lead. **[Open]** A claimed link between rigid word prosody and grammatical focus marking was considered and rejected as unsupported. (2) **One structural arrow kept:** weak pronouns are always unstressed (`verbal-system.md` §5.2), so subject focus is expected to need the strong pronoun, as French *je* needs *moi*, the strong pronoun's model. Held as a working expectation, **[Open]**, with a matching elicitation item. (3) **Markedness softened.** v3.18 called the get-oneself frame "the neutral choice" and let *I'm walking to the store* default to it. It is now less marked, not unmarked: several mild colorings, none dominant, still awkward at times, against the go-ahead frame's single strong coloring and the always-marked end-up particle. The result is two shapes of disruption, mild and frequent versus sharp and occasional. Still **[Open]** at `verbal-system.md` §9.6. (4) **Reframing added as the third repair**, which the author ranks most important: the translator changes what is said (*I'm late* → *we gotta go!*). It is a grammar-driven translation shift that leaves no trace in the grammar, which helps explain the corpus's thin repair record, and it is the first stage toward set phrases and grammaticalization. (5) **Relexification test added:** grammar-driven reframings, sorted apart from lexical-gap and fluency ones, give one rough measure of distance from a relexified English; "Record the choice" now logs every reframing with its cause. A short change → disruption → repair model, tested by order in time and clustering, opens the section. "Restore the context" is now marked as a translation-method correction, and "Move the focus" is hedged as borrowed and untested. **§7**: the frame-markedness gloss now reads "which frame, if either, is the neutral choice", and the pitch bullet gains *sentence intonation*. Companion edit: `verbal-system.md` v2.18. Open flag: the 1SG strong pronoun is *bayen* in `verbal-system.md` §5.3 and `data/paradigms/pronoun-strong.csv` but *bauyen* in E013, E047 and `verbal-system.md` §12.4; A.7 follows §5.3 pending a ruling.

### v3.18, November 2026 — Appendix A.7: the volition frame and focus

**New Appendix A.7 "When the volition frame disrupts focus, and how to repair it"**, from the 2026-11-25 method discussion. Design-meta, like A.6: once the verbal system settled, translation effort moved to information structure (pronoun presence, word order, the strong pronoun), whose choice rules the grammar does not record. The section gives two reasons the layer surfaces late (GA marks focus by intonation, which writing strips) and the tension behind it (obligatory volition makes the frame compete with focus), with two repairs: restore the context, move the focus. It records the author's working view that the get-oneself frame, not the go-ahead, is the neutral choice, routed as an open question to `verbal-system.md` §9.6 rather than resolved. A "bookkeeping before pragmatics" paragraph reports the first corpus survey (weak-pronoun presence mostly follows the morphology; the residue is information structure) and three method rules close it. Appendix A intro scope list extended; **§7** volition bullet gains *frame markedness*. No descriptive-body or terminology change. Companion edit: `verbal-system.md` v2.17.

### v3.17, November 2026 — Dimples respell

The document's conlang forms are respelt to the Dimples orthography (`orthography.md` v4.0) by `tools/respell-dimples.mjs`: the acute for the pitch accent and any unpredictable stress, the ogonek for every nasal, `ṙ` /ɻ/, `rh nh mh` for the voiceless sonorants, `s` for `ś`, `th dh` for `þ ð`, `t` for `th` /tʰ/, `x` for /ʔ/, `ea` for `eu`, and `oö` for `oë`. Tune marks were recomputed by the v4.0 rule, with the author's per-word stress rulings taken from the explorer table. IPA, GA etyma, history (former and superseded forms) and these Versioning Notes keep their original spelling. Plan: `planning/dimples-reform-plan.md`.

### v3.16, November 2026 — §2 orthography abstract regenerated

**§2 orientation abstract** for `orthography.md` regenerated to match its v4.0, the Dimples spelling reform: the tune (pitch accent and stress) is written above the letter with the acute, nasality below it with the ogonek, and voicelessness, the dentals, the glottal stop and length with letters. This document's own examples stay in the v3 spelling until the respell (`planning/dimples-reform-plan.md`, Phase 3).

### v3.15, November 2026 — §2 orientation abstract regenerated

**§2 orientation abstract** regenerated to match `phonology.md` v4.13: "after stress migrated to the word-final position" → "where stress migrated into the word's final vowels". The change follows the final-vowel-run refinement of stress placement (`phonology.md` §3.3).

### v3.14, September 2026 — §6 *Rochester* row corrected

The illustrative derivation table's *Rochester* row now uses the current headword, *rhitsstw* (formerly *ritsstw*). Its note is corrected: the /ts/ comes from GA /tʃ/, and GA /st/ never becomes /ts/. The Rochester flip was retired in `phonology.md` v4.12, and the /st/ survives before the syllabic /w̩/. The §2 orientation abstract is unchanged; `phonology.md`'s Abstract did not change in v4.11–v4.12.

### v3.13, July 2026 — Appendix A.6: the function loop

**New Appendix A.6 "Beyond form: the function loop"** — the project's working theory of why form-first construction alone produces specifications rather than speakable languages, distilled from the 2026-07-10 method discussion: the direction-of-fit problem (descriptive grammar presupposes usage; conlanging runs the genre backwards), the one-strategy signature (one form per function reads as a cipher; believability lives in redundant competing strategies), the fluency gap (Pawley & Syder's formulaic-chunk argument), and the committed corrective — a function-driven second loop feeding usage (function-first translation prompts with second renderings, a function-to-form route into the grammar, formulaic entries and near-synonym division of labor in the dictionary) back into the description. Appendix A intro's scope list extended to match. Design-meta only; no descriptive-body, status-tag, or terminology change. Companion planning artifacts from the same session: typology briefs 16 (phatics) and 17 (nicknaming, a brief-15 pivot) in `planning/typology_exploration/`, and translation exercise #5 in `drafts/`.

### v3.12, July 2026 — preposition-fusion direction corrected (§3.6, §3.2, §7)

**§3.6** previously claimed "many GA prepositions have phonologically fused with their hosts and are on a path toward case-like behavior" — inaccurate, per author ruling in the typology-brief consolidation (2026-07-05): preposition fusion targets the **verb complex** (`verbal-system.md` §13), not nouns, and no nominal case system is emerging. §3.6 now states the verb-side fusion path plus the planned **innovated noun-side preposition layer** (new coinages with re-cut semantic spaces, e.g. *tou* < *toward*; **[Open]**, no candidate committed). The same misstatement was corrected in its two echoes: the **§3.2** "likely candidates" bullet (fused locative/directional elements on nominal heads → innovated preposition layer) and the **§7** open-questions line ("locative/directional case-like marking" → "the innovated noun-side preposition layer"). Direction and candidate inventory are explored in `planning/typology_exploration/` (brief 03 and the round synthesis).

### v3.11, June 2026 — existential example migrated to the centralized corpus (roadmap B1b)

The §4 existential example *pons rheĩ* "there is rain" was replaced with a `<!-- example: E019 -->` transclusion token, now sourced from `examples.md` and rendered at build time. No content change; the placeholder IPA line drops from display (greedy render). E019 was added to the corpus in the same B1b pass (a first-pass survey had missed it). See `examples.md` v0.4.

### v3.10, June 2026 — §3.4 orientation abstract regenerated; §8 skill bullets removed

**§3.4 orientation abstract** regenerated to match the corrected `verbal-system.md` Abstract (its v2.12): "the verb-lexicon-building methodology lives in its Appendix A" → "...in `language_reference.md` Appendix B." The copy had inherited the sibling Abstract's stale cross-reference.

**§8 "The document set"** — removed the two skill-file bullets (`skills/dictionary-updater.md`, `skills/reference-grammar-section-drafting-and-integration.md`). Those are authoring tooling, not part of the descriptive document set; they are documented in `CLAUDE.md`'s "Skills" section (and now live under `.claude/skills/`). Their paths were also stale post-migration. The manifest now lists only the canonical docs and out-of-tree working notes.

### v3.9, June 2026 — writing-style pass (front matter, §3.2.2, Appendix A)

Line-editing pass applying the writing-style prose canon; no content, claims, or status tags changed, and the orientation abstracts (§2, §3.4, §3.9) were left untouched per their never-hand-edit rule. **Front matter:** "for the conlang: an a priori conlang derived" → "for the conlang, an a priori language derived" (V4 — close *conlang/conlang* echo). **§3.2.2:** "has not survived as a definite article, and no general definite article" → "has not survived as such, and no general definite article" (V4 — *definite article* ×3 in one sentence). **Appendix A:** condensed the redundant second paragraph of the A.3 "On stability" discussion into one sentence (V4 restatement — it re-said the prior paragraph's "right origin / regular sound changes" point); parallelized the A intro's four-item scope list ("the method by which the language is constructed" → "its construction method", V5/V8); and gave the A.4.1 "untranslatable words" bullet a label-first shape matching its sibling bullet (V8). §1, §4–§8, and Appendix B reviewed and found conformant.

### v3.8, June 2026 — design/process content consolidated into Appendices A and B

**New Appendix A: The Design and Construction of the Conlang.** Conlanging-process content — design goals, construction method, typological models, lexicon-design intent — is pulled out of the descriptive body into a single design-context appendix, so the body is a synchronic description that references only diachronic development from GA. Relocations: **§1 Design Philosophy** → A.1 (§1 reduced to a one-paragraph premise + pointer); the **§5.1** etymological-engine methodology → A.2 (§5.1 trimmed to the descriptive lexicon-record statement); **§5.3**'s two lexicon-design notes (false friends, untranslatables) and the "drift serves identity" framing → A.4.1 (§5.3 keeps the drift typology, reworded from design-intent to description); **§5.4 Cultural Embedding** → A.4.2 (§5.4 reduced to a pointer); the **§8** "living specification / three purposes / LLM context" framing → A.5. §8 retitled "The document set" and keeps the manifest. Also relocated **in**: `phonology.md` §1.3 (typological precedents and stability) → A.3.

**New Appendix B: Building the Verb Lexicon — A Methodology.** `verbal-system.md`'s former Appendix A (the verb-lexicon-building recipe) is folded in here as Appendix B, rebased A.→B.; its bare `§N` references (to `verbal-system.md` §3/§6/§7/§8/§9/§10) are now filename-qualified. Inbound pointers updated: §5.1 and the §8 manifest now point at Appendix B; `verbal-system.md` §8/§16 and `terminology-registry.md` repointed in their own versioning notes. Companion bumps: `phonology.md` v4.7, `verbal-system.md` v2.10, `terminology-registry.md`. No body section was renumbered; quickrefs unaffected.

### v3.7, June 2026 — concord surface forms settled (B12); §7 closure

§7's highest-priority example gap, **"surface forms of the concord endings,"** is removed: the B12 elicitation settled the two principal shapes — PROG /‑ıĩ/, PRET coronal /‑ɾi ~ ‑t/ — now the fossil-resurrection morphophonology of `phonology.md` §4.4.14 and `verbal-system.md` §4.2.2 (v2.9). The surviving open item is narrowed to the **concord affix feature inventory** (what concord marks beyond shape). The §3.4 Verbs assembler (orientation abstract) still reads accurately — it names "concord shape" only at the summary level — so it is unchanged; the detail stays in the sibling. Minor propagation from the same B12 batch: §5.3's *rhiiyepplii* respelled *rhiiyeplii* (the *epplii* → *eplii* reanalysis; `dictionary.md` 2026-06-23, `phonology.md` v4.5).

### v3.6, June 2026 — ideophones spun out as a sibling (Session I, SAYING round)

New sibling `ideophones.md` created for the expressive layer (the SAYING round's largest finding; home ratified 2026-06-20). A §3.4-style stub was added as **§3.9 Ideophones** (assembly directive + orientation abstract); §3.1's word-class inventory now names the expressive class; the §8 document list and the "How to read" set were updated, the latter with the new **χ** gesture-channel convention (Greek *kheir*, "hand"). The forward-references planted in `verbal-system.md` §12.4, §4.2.3, and §10 now resolve. Source: `phase4-triage-saying-2026-06.md` §2.5.

### v3.5, June 2026 — syntax: existential pons, information structure, reciprocity (Session L, SAYING round)

**§4** gains: the **existential particle** *pons* (< *upon us*; "there is," the unmarked inanimate/weather predication, against which active framing is the marked, non-neutral option); an **information-structure** note (definite objects displaced from the core object slot, resumed by the *-et* clitic, cross-referencing the *þilnn* transfer case at `verbal-system.md` §13.2; the aboutness enclitic *-wiis* < *-wise*); and a **reciprocity** stub [Open] (we-subject get-oneself carries the mutual reading unmarked). Closes the Session-L round-2 work. Source: `phase4-triage-saying-2026-06.md` §3.10/§3.8/§3.13/§3.14.

### v3.4, June 2026 — discourse: reś evidential, clause linkers (Session L, SAYING round)

**§3.7.4** evidential-division-of-labor bullet updated from the retired appears particle *piies* to the **guess particle** *reś* (the general indirect evidential; the perceptible/non-perceptible split rides on visibility-particle choice, *reś* itself neutral between perception and inference). **§3.8** gains the **clause linkers** *rhishisben* (simultaneity/background, < *which is when / which has been*) and *kyii* (succession + mild causal, < *cue*), a clause-linking class distinct from the *nousso*-type stance connectives. Source: `phase4-triage-saying-2026-06.md` §1.2/§2.2/§3.12.

### v3.3, June 2026 — nominal/determiner: REC-ITER demotion landing (Session L, SAYING round)

**§3.2** made the canonical home for the demoted recognitional-iterative construction's determiner morphology: §3.2.1's frame-engagement reworded to route through the possession construction (`verbal-system.md` §13), with §7 now a back-pointer; the **etymological-doublet origin** (GA *the* → article *o* / recognitional *þ ~ y*; the Latin *ille* parallel) **moved here** from `verbal-system.md` §7.3 as a §3.2.2 Origin note. §3.2 Nouns gains the mass→count reanalysis (*riųś* "news" as a count noun) [Provisional]. A stale §3.1 cross-reference (§12 → §13) left over from the Quotation renumber was fixed. Header reconciled (was lagging at v3 while §9 carried v3.1/v3.2). Source: `phase4-triage-saying-2026-06.md` §2.3/§3.21. (Companion edit: `verbal-system.md` v2.8 reduces §7.3's Origin to a pointer here.)

### v3.2, June 2026 — nominal and discourse integration (Session L)

**§3.2** gains §3.2.1 (REC/ITER morphology — canonical home migrated from `verbal-system.md` §7.1/§7.4 per the demotion decision; surface forms *þ ~ y*, *-ś*; the three morphology-scoped open questions travel with it) and §3.2.2 (the definiteness ecology: merged article *o*, definite-object suffix *-et* [Provisional], visibility-particle givenness, definite coloring of dislocated topics). Possession bullet gains attested-items flags; distributive *-au* flagged. **§3.3** gains the *aų* X *hii* adjectival-predication pattern with the *hii* < *side* analysis flagged [Open] and the adjective-stress rule flagged for phonology. **§3.7**: homophony note for the know-that matrix particle (3.7.1); topic > matrix particle ordering and the right-periphery restriction (3.7.3); matrix-particle interaction bullet with the evidential division of labor (3.7.4); the verb-side *know* gap **closed** in 3.7.5 (filled by the know-that matrix particle — GA *know* grammaticalized twice and survives as a verb in neither layer) and removed from 3.7.7. **New §3.8** connective particles (*notto*, *nousso* ×2, *not·ho*). **§4** gains the periphery asymmetry and the matrix-government data point. §3.1, §3.6 pointers updated; §7 list adjusted (connectives, possession). Spin-out to `nominal-system.md` deliberately **not** executed: §3's own trigger ("the noun-side subsections reach maturity together") is unmet — possession, case, and plurals remain open. Sources: 2026-06-10 translation exercise; `phase4-triage-2026-06.md` §3; verbal-system v2.1.

### v3.1, June 2026 — cross-reference sweep for verbal-system v2.1

Cross-references to `verbal-system.md` updated for its v2.1 renumbering (former §11–§14 → §13–§16, accommodating new §11 The matrix particles and §12 The possession construction): §7 open-questions list (REC/ITER surface-form gap removed — closed by verbal-system v2.1; concord-endings gap retained), §8 document list, §9 prior-note pointer (§14 → §16). The §3.4 stub regenerated by re-copying the revised verbal-system Abstract (which the source document had lost while the stub retained the v2 copy — drift incident recorded in verbal-system v2.1). The REC/ITER morphology migration remains with the nominal-side session.


### v3, June 2026 — conformance pass: house-style canon and terminology registry adopted

**Stub-abstract model adopted (second pass on this draft, user decision June 2026).** §2 (retitled "Phonology and Orthography") and §3.4 converted from hand-maintained summaries to generated stubs — an assembly directive plus a copy of the sibling document's new Abstract; §3.5 converted to a plain pointer stub (the §3.4 directive covers `verbal-system.md` §5). Internal references into the removed §2.x/§3.4.x subsections retargeted at the siblings. §6 marked illustrative-only. The model is specified in skill v1.1 §1.5; the assembly script is pending.

**Front matter added.** A new unnumbered "How to read this document set" section consolidates the reading apparatus (etymon convention, status tags, four-line example format, gloss-tag channel, registry pointer, mora paraphrase, analytical-note convention). Section numbering is unchanged.

**Terminology.** All prose normalized to `terminology-registry.md` (June 2026 batch): *volitional go-ahead* / *non-volitional get-oneself* (shorthands *go-ahead* / *get-oneself*) replace *volitive* / *non-volitive*; *frame* and *frame aspect* replace prose *LVC* and *LVC.TAM*; the four readings are named *happenstance*, *effortful self-benefit*, *threshold*, *backdrop* (replacing PH/AB/INC/PS); *iterative marker* (ITER) replaces nominal *HAB*; §3.4.5 retitled *recognitional-iterative*; the visibility particles gain the prose names *see-particle* and *know-particle* (gloss tags VIS/NVIS unchanged); *prosodic appendix* used where document appendices are in scope.

**Voice.** Project-history narration removed from body prose: the document opener no longer narrates the latest revision; the *sesquisyllabic* retirement parenthetical is dropped from §2.2 (record remains in `phonology.md`); §3.7's etymological and grammaticalization material is consolidated under marked *Origin* blocks (§3.7.1, §3.7.5). A surviving mini-game reference in §4 ("storyteller, mystery, and letter-writing games") is removed, completing the v2.3 cleanup.

**Deduplication.** §5.2 and §5.3 trimmed to summaries pointing at the new canonical home `verbal-system.md` §8.4 (selection/reanalysis/loss and the semantic shift patterns); §5.3 retains only the lexicon-design notes specific to this document (false friends, untranslatables) and the *rhiiy-* worked example.

**Examples and flags.** GA-calque examples flagged `[Placeholder: …]` throughout (§3.4.3, §3.4.5, §3.7.2). New [Open] flags: example plural pairs (§3.2); REC/ITER and concord surface forms promoted into §7 as the highest-priority example gaps. §3.4.3's worked example upgraded to use the attested pronoun and frame forms.

**§8 document set updated.** Added `terminology-registry.md` and `skills/reference-grammar-section-drafting-and-integration.md`; `verbal-system.md` entry updated to its v2 section layout; superseded-documents entry simplified to point at the registry.

**Staleness repairs.** §2.1, §2.4, and §7 updated to reflect the `phonology.md` v2.3 closures (single phonemes /ɪ/ and /ɑ/ with [ɨ]/[ɔ] allophones; nasalization phonemic; breathy voice allophonic) that the v2.x summaries had not absorbed; the *sodium* headword updated from stale *hoiom* to the committed *hoiiǫ* /ˈhoiõ/ in §2.2 and §6.

**Cross-references.** `verbal-system.md` §A.3 references updated to §6/§A.3 per that document's v2; §3.7.5's strategy pointer now cites §6. No section renumbering in either document.

### v2.7, May 2026 — pronominal system summary added; verbal-system cross-references updated

**§3.5 Pronouns expanded.** The two-sentence placeholder is replaced by a proper high-level summary pointing at `verbal-system.md` §5 (The Pronominal System, added in verbal-system v1.3). Commitments documented: weak vs. strong pronoun paradigms; pronouns as aspect carriers; GO-AHEAD animacy agreement vs. GET-ONESELF person/number agreement; bare, imperfect, modal (would/could), and n't.quite negative fusions; restriction of modal fusions to pronouns; 2PL/3PL syncretism at modal/negative cells; strong pronoun three-reading system from GA *on [POSS] end*; intonation-only interrogative with *ea* particle [Provisional]; left dislocation with resumptive pronouns [Settled]; pro-drop and WERE irrealis [Open].

**Cross-references to `verbal-system.md` updated throughout** to reflect v1.3 renumbering (former §5–§13 shifted to §6–§14 to accommodate new §5): §6→§7 (recognitional-habitual), §7→§8 (verbs and verbal system), §8→§9 (open questions), §9→§10 (polarity), §13→§14 (versioning notes). Updated in §3.2, §3.4.4, §3.4.5, §5.1, §7, §8 document list, §8 superseded docs, and prior versioning notes.

### v2.6, May 2026 — pitch-residue summary propagation; skill pointer

**§2.2 pitch summary updated.** Propagates the v2.2 pitch-residue reframing from `phonology.md` §3.4. The placement claim (pitch on the syllable that carried GA primary stress) is unchanged. The summary now: drops the "separate prosodic dimension" framing; mentions the residue analysis (pitch as F0 residue of GA-style prominence after loudness and length transfer to the final vowel under final-stress); makes the etymologically-determined / not-synchronically-derivable distinction explicit, with the English lexical-stress comparison; and notes that low minimal-pair density is structurally expected under the residue analysis and is not on its own evidence about contrastiveness. Detail is held in `phonology.md` §3.4 per the no-duplication-upward rule; the §2.2 entry stays high-level.

**§8 document set list updated.** `dictionary-updater.md` was previously listed as out-of-tree. It is now in-tree as `skills/dictionary-updater.md` and the entry is repointed accordingly with a brief note pointing at `CLAUDE.md`'s "Skills" section for invocation.

### v2.5, May 2026 — verb-recipe folded into verbal-system Appendix A

**Cross-references repointed.** `verb-recipe.md` (formerly out-of-tree sibling working note) is now folded into `verbal-system.md` as Appendix A (see `verbal-system.md` v1.2 changelog). Repointed in lang_ref:
- §5.1 methodology pointer: "in `verb-recipe.md`" → "in `verbal-system.md` Appendix A".
- §3.7.5 stative-strategy reference: `verb-recipe-v2.md` §3 → `verbal-system.md` §A.3.
- §3.7.7 verb-side gap question: same.
- §8 document set list: `verb-recipe.md` line removed (no longer a sibling).

### v2.4, May 2026 — cross-document propagation and nominal-spinout placeholder

**§2.1 long-vowel summary updated.** Reflects the diphthongal long-vowel admission from `orthography.md` v2.1 and propagates the parallel inventory addition in `phonology.md` v2.1: long vowels are now framed as bimoraic nuclei in two surface types (monophthongal /iː, ɛː, oː, aː, ɨː/ and diphthongal /iɛ/).

**§3 lead paragraph anticipates a nominal-system spinout.** Notes that §3.4 is the verb-side summary pointing to `verbal-system.md` and that the noun-side subsections (§3.2, §3.3, §3.5, §3.6, §3.7) may eventually spin out into a sibling `nominal-system.md` once they mature together. §3.7 is identified as the natural anchor for that grouping; it stays in lang_ref pending the rest catching up.

### v2.3, May 2026 — pedagogical-game references stripped

**Rationale.** The grammar is now treated as a self-standing descriptive reference rather than as the language layer of an in-development game. References to the game, its mini-games, the player, and the in-world setting are removed throughout. The substantive content — open questions, design priorities, cultural-embedding gestures — is preserved on its own terms.

**§7 restructured.** The numbered list "in roughly the order they will be forced by the mini-game build sequence" is converted to a bulleted list of "areas where the grammar is not yet committed." Question groupings are preserved verbatim; the parenthetical mini-game labels (*phonology mini-game*, *ice cream shop*, *market*, *delivery*, *kitchen*, *lost-and-found*, *storyteller*, *mystery / witness*, *letter-writing*) are removed. The closing sentence on changelog protocol is rewritten to reference §"Versioning Notes" entries directly rather than the mini-game cadence.

**Smaller deletions.** Sentences referencing mini-game forcing are removed or reworded in §2.3, §3.2, §3.3, §3.5, §3.6, §5.3, and §5.4. The §8 closing reference to "in-world artifacts the player can read in the game's school and library" is dropped.

**v2.2 changelog entry trimmed.** The §3.7 changelog bullet on open questions is reworded to drop the "mini-game build sequence" framing while preserving the substance (questions are scoped to §3.7, not promoted to §7).

**Cross-document consequences.** Parallel cleanup is applied to `CLAUDE.md`, `orthography.md` §5, `verbal-system.md` (three open-question entries), and a `dictionary.md` entry note. See each affected file's own §"Versioning Notes" where applicable.

### v2.2, May 2026 — visibility-marked topic particles

**New §3.7 Demonstratives and topic particles.** Documents a closed set of two visibility-marked topic particles, grammaticalized from the imperatives of GA *see* and *know* and marking a fronted topic for [±VIS] (perceptibility-deictic). The set has fossilized bare, article-incorporating, and clausal forms (*hii*/*hiie*/*hiho*; *no*/*nou*/*noho*), reflecting historical incorporation of the GA article and of *how*. Sits alongside the recognitional-habitual nominal (§3.4.5) as the second flagged grammatical innovation on the nominal/discourse side; the two systems are orthogonal.

**§3.2 definiteness paragraph revised.** The closing sentence on definite reference is rewritten to point at the visibility-particle system as handling a substantial portion of the work, with the [Open] tag removed since a real mechanism is now in place.

**Open questions added.** Six new questions are flagged in §3.7.7: pragmatic NVIS extensions, stacking patterns, topic discontinuity, the *know*-as-stative verb-side gap, phonemic status of medial /h/ (cf. `orthography.md` §6), and clausal-form productivity. They are scoped to §3.7 and not promoted to §7.

**Cross-document propagation.** The orthographic shape *hiie* /iɛ/ forced the diphthongal long-vowel admission in `orthography.md` v2.1 (§3.3) — a generalization of the long-vowel system to two surface types (monophthongal and diphthongal). The *noho*/*hiho* medial-/h/ pattern raised a new open question on phonemic /h/ vs. breathy voice in `orthography.md` §6.

### v2.1, May 2026 — verbal-system spinout

**Verbal system spun out to sibling document.** A new document `verbal-system.md` has been created as a sibling to `phonology.md` and `orthography.md`. The verbal-system-description session of May 2026 produced a substantially refined paradigm structure (volitive vs. non-volitive, with four sub-modalities, two structurally blocked cells, and three stative-domain strategies) that warrants treatment as an independent reference.

**§3.4 Verbs trimmed to high-level summary.** Five subsections (§3.4.1–§3.4.5): tense-as-aspect; the volition system; the LVC and concord; polarity (new flag); the recognitional-habitual nominal. The verb-volition typology, deverbal nominal layer, and mood subsection from v2 §3.4 moved to `verbal-system.md`.

**Terminology shift: involitive → non-volitive.** The v2 document used *involitive* (sourced from Sinhala) as the marked term opposite *volitive*. The May 2026 verbal-system-description session worked with *modulated* as a positively-named alternative. v2.1 adopts *non-volitive* — privatively named for readability, with the principled-asymmetry argument preserved in prose framing rather than encoded in the term. See `verbal-system.md` §16 for the full terminology history.

**Polarity preserved with reconciliation flag.** v2 §3.4.2 had a four-cell VOL/INVOL × POS/NEG grid as the central organizing structure. In v2.1, polarity is preserved as a separate grammatical dimension (§3.4.4) but flagged as needing reconciliation with the cell × sub-modality structure described in `verbal-system.md`. The polarity discussion proper lives in `verbal-system.md` §10.

**Recognitional-habitual moved.** The full discussion of REC and HAB, including the DEF → REC grammaticalization and its open questions, has moved to `verbal-system.md` §7. A summary remains in language reference §3.4.5.

**Document set list updated (§8).** Added `verbal-system.md`, `verb-paradigm-verdict.md`, and `translation-frequency-task.md` to the sibling-document list. Marked `verb-terminology.md` as superseded; `verb-recipe.md` confirmed as sibling working note.

**Open questions list updated (§7).** Item 8 (mystery/witness commitments) expanded to reflect the new structure: sub-modality unification, AB billing, stative-strategy frequency, polarity reconciliation, concord affix inventory, LVC argument structure, nested negation glossing.

### v2, May 2026

Verb-terminology integration (volitive/involitive committed; LVC, concord affixes, REC/HAB committed); pitch-revision integration; phonology summary harmonized with `phonology.md` v2 and `orthography.md` v2. See full v2 changelog in earlier versions.

### v1 (original)

Original document. Established the design philosophy (§1), the phonology summary (§2), the morphology sketch (§3) with volition system and nested negation, the lexicon framing (§5), and the sample-forms anchor (§6).
