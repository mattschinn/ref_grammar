# Dictionary

A working lexicon for the conlang. Entries are sorted in conlang collation order (see §2). Each entry uses a template-style schema: fields may be omitted when not yet committed. Fields marked `[Open]` depend on phonological or grammatical questions still under analysis in `phonology.md` or `language_reference.md`.

This file is a living specification. As sound rules settle and grammar commits, entries should be revisited and updated.

---

## 1. Schema

Each entry is a level-3 heading (`### headword`). Below the heading:

- **`#### Etymology`** — A section opener. The proto-form in italics with asterisk, a dash, then a gloss. Semantic drift, register notes, and source-construction context are folded in as prose. Example: `*pass out* — colloquial "fall asleep" primary; "lose consciousness" secondary (salience inverted from GA).`
- **Form line:** Labeled fields on one line: `**Part of speech:** abbreviation  **IPA:** /…/  **Foot:** (…).` Example: `**Part of speech:** v.  **IPA:** /ˌbɛːˈsːoː/  **Foot:** (ˌH)(ˈH).`
- **Domains line:** `**Domains:** food, kitchen.` — one to three lowercase labels from the working domain set (see §5, 2026-07-16), directly after the form line. These are browsing labels, not a semantic-field analysis: they group entries for the site's picture-dictionary wander and for finding related words. New entries take whichever existing labels fit; extend the set deliberately and note additions in the changelog.

Then, if committed, a **Phonological development** line: a compact semicolon-separated list of applied rules with brief labels. This is a derivation record, not a discussion.

Then **Cross-refs** if any: a single parenthetical or line linking related entries.

Then prose sections as needed:

- `#### Definition` — numbered glosses. Senses are grouped by part of speech where they differ (**Verb senses** / **Noun senses**), and verb senses may carry frame or cell tags — `(go-ahead)`, `(get-oneself)`, `(volitive perfect)` — where the meaning is frame-conditioned.
- Examples are **transcluded from `examples.md`**, not written inline. Place a `<!-- example: EXXX -->` token within the definition it illustrates, separated from the definition text by an em dash; the build expands it to the example's conlang form (italics) + English translation (double quotes). `examples.md` is the single source — edit the example there, and every citation updates on the next build. No separate `#### Examples` heading. (Legacy hand-written inline examples are migrated to tokens incrementally.)
- `#### Morphology` — inflected/derived forms when committed.
- `#### Notes` — observations genuinely specific to this form: irregular surface properties, optional realizations, notable phonotactic patterns. Not for propagation tickets, pending rule discussions, or paradigm-candidate flags — those go in the session changelog or target document.

Any section may be omitted. When a committed field depends on an unresolved question elsewhere, mark `[Open: see phonology §X]`.

---

## 2. Collation Order

The conlang alphabet, in sort order:

> a, ą, b, c, dh, e, ę, h, i, į, ii, k, l, m, n, o, ǫ, p, q, r, ṙ, rh, s, t, th, w, w̨, x, y, y̨

**Rules:**

1. Within a base letter's region, undiacriticked sequences sort first by Latin order on subsequent characters, then diacriticked forms follow. The nasal ogonek makes a letter of its own, sorting right after its base letter.
   - Example a-region: `a` < `aa` < `aą` < `ą`
   - Example e-region: `e` < `ea` < `eą` < `ee` < `ei` < `ę`
   - Example i-region: `i` < `ia` < `iu` < `ių` < `iyi` < `į`
   - Example o-region: `o` < `oo` < `ou` < `oų` < `ǫ`

2. `ii`, `ṙ`, `rh`, `th` and `dh` are distinct phonemes, not sequences of their letters, and have their own slots in the alphabet:
   - `i`-region (all `i`-initial sequences and `į`) < `ii`-region (`ii`, `iia`, etc.)
   - `r` < `ṙ` < `rh` — the rhotic series: the tap, the retroflex, the voiceless tap.
   - `dh` takes the slot where `d` would be (after `c`); `th` takes its own slot (after `t`).
   - `sh`, `nh` and `mh` sort as their letters. **[Provisional — whether they get their own slots is open]**

3. The diphthong `oö` sorts within the o-region by rule 1, the diaeresis counting as a following diacritic.

4. `w̨` and `y̨` follow their bare letter immediately. `x` takes its Latin slot, after `w` and before `y`.

5. The tune acute does not affect order, except to break a tie: an unmarked form sorts before a marked one.

6. A word beginning with a voiceless nasal is spelled with its prothetic `e` (`emhiiy`), so it sorts in the e-region.

---

## 3. Orthographic Notes

A few conventions clarified during early entry-writing, supplementing `orthography.md`:

- The diphthong `/ei/` (phonemically `/ey/`, with `y` /j/ as the glide) is written `ei`. This is distinct from the length digraph `ea` /ɛː/ — `e` followed by `i` is the diphthong, `e` followed by `a` is length.

- **Geminate `ss`** represents /sː/ (voiceless long). A single `s` spells the sibilant in every position, and its voicing is not written (`orthography.md` §2.2).

- **/ʃ/ is written `sh`** — one of the `h`-digraph series `sh`, `th`, `dh`, `nh`, `mh`, `rh` (`orthography.md` §2.1).

- **Both dots of `ii` are kept.** An acute replaces the dot of the `i` it sits on, and the other `i` is written normally: *béntsiíy* (`orthography.md` §3.7).

- **Tune marks.** A headword of two or more syllables should show its stress with an acute, and its pitch accent with another where the two part: *esquúp*, *béntsiíy*. A one-syllable headword has none: *rheax*, *rhip*. **[Provisional — author ruling 2026-12-30]** Many headwords are not yet respelt, such as *ohei*; `planning/stress-marking-candidates.md` lists them (`orthography.md` §3.7).

---

## 4. Entries

### a

#### Etymology
*a* — the GA indefinite article.

**Part of speech:** art.  **IPA:** /ɐ/ [Provisional: read off the spelling; the author has not given the sound]  **Foot:** [Open].

**Domains:** little-words.

Cross-refs: *ei (num.)* "one", from the strong form of the same word; *o (art.)* [pending entry].

#### Definition

1. **[Provisional]** a, an. A separate word before its noun, also after a preposition: *enhhií a rhip* "in a cup". — <!-- example: E076 --><!-- preview E076 · auto-generated from examples.md · do not edit -->*Énrpth a rhip.* "I ended up with a cup."<!-- /preview --> <!-- example: E069 --><!-- preview E069 · auto-generated from examples.md · do not edit -->*Rímmase hohó enhhií a rhip ṙith esprínkws.* "I got myself chocolate in a cup with sprinkles."<!-- /preview -->

#### Notes

Its vowel is given as /ɐ/ only because `a` spells /ɐ/ (`orthography.md` §3.1). [Open: how it relates to the merged article *o*, which `language_reference.md` §3.2.2 derives from both *the* and *a*; and whether the final *-a* of forms like *rímmasea* "got myself a" (`verbal-system.md` §13) should be written apart too.]

---

### baam

#### Etymology
*mom* — no semantic shift.

**Part of speech:** n.  **IPA:** /ˈbɑm/  **Foot:** [Open].

**Domains:** people.

Phonological development: /m/ → /b/ in onset (§4.4.1); /ɑ/ retained, written `aa`; final /m/ retained.

#### Definition

1. mom; mother. — <!-- example: E068 --><!-- preview E068 · auto-generated from examples.md · do not edit -->*Baam rímmii benh.* "Mom got me mint."<!-- /preview --> <!-- example: E073 --><!-- preview E073 · auto-generated from examples.md · do not edit -->*Uu! Baam rímmii thráaweii!* "Ooh! Mom got me strawberry!"<!-- /preview -->

---

### baannw

#### Etymology
*ponder* — slow, comfortable turning-over of a thought.

**Part of speech:** v.  **IPA:** /ˈbɑnːw̩/  **Foot:** (ˈH) with syllabic /w̩/ appendix.

**Domains:** mind.

Phonological development: /p/→/b/ [Open: word-initial before /ɑ/ — outside both pass-out environments; see changelog]; /nd/→/nː/ (stand-out leveling); /ər/→/w̩/ (appendix).

#### Definition
1. to ponder; to mull over. 2. to sit with (a feeling, a decision) without urgency — *(get-oneself, imperfect)* unbidden rumination.

---

### baarziį

#### Etymology
*barge in* — "enter" (the abruptness bleached in the neutral sense); the interjection keeps the inviting force.

**Part of speech:** (1) v., (2) interj.  **IPA:** /bɑɾˈzĩ/  **Foot:** (H)(ˈL) [Open].

**Domains:** travel, home.

Phonological development: /b/ retained; /ɑːr/ → /ɑɾ/ (rhotic kept as tap, `aar`); /dʒ/ → /z/ [Open: affricate /dʒ/→/z/ — not in §4.4]; *in* /ɪn/ → nasalized /ĩ/ `iį` (§3.6). Stress falls on the *in* particle, as is typical for prepositional-verb sources.

#### Definition

1. to enter; to come/go in.
2. (interj.) come on in!; come in!

---

### baaṙits

#### Etymology
*bridge* — GA /brɪdʒ/.

**Part of speech:** n.  **IPA:** /bɑˈɻɪts/  **Foot:** [Open].

**Domains:** places, travel.

Phonological development: /b/ retained; epenthetic /ɑ/ `aa` breaks the cluster (not lengthened) — the **voiced sibling of prep-breaking** (§4.4.5): the same /ɑ/-epenthesis as /pr/, but the rhotic stays voiced /ɻ/ (no devoicing, since the stop is voiced); GA /ɻ/ retained (the *r* of *bridge* — broad GA "r" = /ɻ/), spelled `ṙ`, as /ɻ/ is in every position (`orthography.md` §2.6); /ɪ/ retained; /dʒ/ → /ts/ [Open: affricate /dʒ/→/ts/]. Attested in the *res* example *Nou baaṙits…* "(you) know the bridge…".

#### Definition

1. bridge.

---

### baawouwou

#### Etymology
Onomatopoeic — imitates the sound of General American speech; reduplicative.

**Part of speech:** ideophone (IDEO).  **IPA:** /bɑwoːˈwoː/  **Foot:** [Open] (ultimate-syllable stress; reduplication).  **[IPA Provisional — pending phonology pass, `ideophones.md` §2.]**

**Domains:** sounds, talking.

Phonological development: reduplicative onomatopoeia, not a regular derivation [Provisional]. Phonotactically exempt (`ideophones.md` §5).

#### Multimodality
χ wrist rotation, "and so on" (shared with *rékriiá*).

#### Definition

1. (ideophone) speaking in General American; the manner of GA speech. Canonical class home: `ideophones.md`.

---

### baeįyi

#### Etymology
*manager* — GA /ˈmænɪdʒər/.

**Part of speech:** n.  **IPA:** /bɐˈɛ̃ĩj̃ː/  **Foot:** [Open].

**Domains:** people, work.

Phonological development [Open, heavy reduction]: /m/ → /b/ [Open]; /æ/ → /ɐ/ `a` (unraised: the patter vowel, §4.4.8) [Open: GA /æ/ before a nasal is otherwise raised]; the medial /nɪdʒ/ reduces, leaving a nasalized nucleus /ɛ̃ĩ/ `eį` [Open]; the final `yi` realizes phonemic /j̃ː/ (phonetically ≈ [jɪ]).

#### Definition

1. manager.

---

### baenkw

#### Etymology
*barnacle* — extended semantically from the marine crustacean's adhesive behavior to any form of persistent clinging or attachment, physical or emotional.

**Part of speech:** v.; also n.  **IPA:** /bɐˈɛnkw̩/ [Provisional: read off the spelling; whether *ae* is one syllable or two, and where the stress falls, are Open]  **Foot:** [Open], with syllabic /w̩/ appendix.

**Domains:** feelings, body.

Phonological development: /b/ onset unchanged; /ɑːɹ/ → /ɐɛ/ `ae`, with the /ɹ/ lost (author, 2026-12-30) [Open: no rule in §4.4 covers this; the other `bar-` words keep their rhotic]; /n/ unchanged (onset of unstressed syllable, not subject to E1); /ɪ/ → ∅ (E3: unstressed vowel elision); cluster-internal /k/ stays [Open: cluster-internal /k/ shielded from onset debuccalization? §4.4.1 lists onset /k/→/h/ without cluster conditioning]; /əl/: /ə/ → ∅ (E3), /l/ → /w̩/ (syllabic glide in post-stress appendix position).

#### Definition

**Verb senses:**

1. to hug tightly; to snuggle into.
2. to be stuck on; to be physically attached or adhered.
3. to cling; to be emotionally clingy or possessive.
4. to insist; to be unable to let go or move on.

**Noun senses:**

1. someone who barnacles; a clingy person.
2. a pimple; a zit.
3. nipple.

---

### báiį

#### Etymology
*money* — GA /ˈmʌni/.

**Part of speech:** n.  **IPA:** /ˈbɐĩ/  **Foot:** [Open].

**Domains:** work, having.

Phonological development: /m/ → /b/ [Open: word-initial /m/→/b/]; /ʌ/ → /ɐ/ `a` (the money vowel, §4.4.8); intervocalic /n/ → ∅, leaving anticipatory nasalization on the following vowel; /i/ → nasalized /ĩ/ `iį`.

#### Definition

1. money.

---

### bárkennó

#### Etymology
*parking lot* — the full compound, lexicalized as a single noun.

**Part of speech:** n.  **IPA:** [Open]  **Foot:** [Open].

**Domains:** places, travel.

Phonological development: /p/ → /b/ onset [Open: before /ɑ/, the §4.4.1 refinement nominally blocks /p/→/b/; onset /p/→/b/ before /ɑ/ would extend the rule — new environment]; /ɑːɹk/ with pre-consonantal /ɹ/: /ɹ/→/ɾ/, /ɑ/ stays short (pre-consonantal, not coda) → /ɐɾ/ → `ar`; cluster-internal /k/ stays [Open: see *baenkw*]; /ɪ/ → ∅ or /ɛ/ [Open: unstressed /ɪ/ treatment]; /ŋl/ → /nː/ [Open: the §4.4.1 /nd/→/nː/ rule is regressive assimilation; /ŋl/→/nː/ would require a separate rule or a generalization — /ŋ/→/n/ by place assimilation to following lateral, then /nl/→/nː/ geminate]; *lot* /lɑt/: /l/ onset → [Open: onset /l/ treatment]; /ɑ/ → /o/ [Open: /ɑ/→/o/ not in §4.4.2]; /t/ → /ʔ/ (E2a) → appears to drop in the headword.

#### Definition

1. parking lot; car park.

---

### barhaamss

#### Etymology
*promise* — to promise, to give one's word.

**Part of speech:** v.  **IPA:** /bɐˈɾ̥ɑmsː/  **Foot:** (L)(ˈH) [Open].

**Domains:** talking.

Phonological development: word-initial /pr/ → /bɐˈɾ̥/ (prep-breaking, §4.4.5): the cluster breaks with an epenthetic /ɐ/ `a`, /p/→/b/, and /r/ → devoiced tap /ɾ̥/ `rh`; root /ɑ/ written `aa`; /m/ retained; unstressed final /əs/ → geminate /sː/ `ss` (the reduced vowel coalesces into the sibilant, not a syllable-boundary gemination) [Open]. *(Revised from *berhaumss* — epenthetic /ɛ/ — by B12, 2026-06-23, to follow prep-breaking.)*

#### Definition

1. to promise; to give one's word.

---

### barhaass

#### Etymology
*process* — the cognitive sense; the bureaucratic GA sense did not survive.

**Part of speech:** v.  **IPA:** /bɐˈɾ̥ɑsː/  **Foot:** (L)(ˈH) [Open].

**Domains:** mind.

Phonological development: word-initial /pr/ → /bɐˈɾ̥/ (prep-breaking, §4.4.5): epenthetic /ɐ/ `a`, /p/→/b/, /r/ → /ɾ̥/ `rh` (superseding the earlier *bauṙauss* derivation, which used /ɻ/ `ṙ` + epenthetic /ɑ/); root /ɑ/ written `aa`; final /ɛs/+/s/ → geminate /sː/ `ss` (E3 elision feeding the geminate). [Open: the B12 study writes this headword *barhausxs* (coda ⟨sxs⟩); that coda revision is not derivable from the current rules — only the onset has been standardized to prep-breaking here. Confirm the intended coda.]

#### Definition
1. to process; to work through over time. 2. *(get-oneself, imperfect)* to be coming to terms with — threshold-flavored.

---

### barhep

#### Etymology
*prep* — everyday "to cook"; the frame-free Latinate route the helper-verb policy prefers (`verbal-system.md` §13.3).

**Part of speech:** v.  **IPA:** /bɐˈɾ̥ɛp/  **Foot:** (L)(ˈH) [Open].

**Domains:** kitchen, food.

Phonological development: word-initial /pr/ → /bɐˈɾ̥/ (prep-breaking, §4.4.5): epenthetic /ɐ/ `a`, /p/→/b/, /r/ → /ɾ̥/ `rh`; root /ɛ/ retained; final /p/ retained — no word-final voicing needed (the earlier *preb* /ˈprɛb/ analysis posited an unexplained final /p/→/b/; that flag is now moot, since the word simply ends in /p/).

#### Definition
1. to cook; to prepare (food). 2. to prep; to ready.

---

### bawiiquohǫ

#### Etymology
*what-we-call-home* — a descriptive circumlocution as etymon, suggesting this is a grammaticalized compound rather than a phonological borrowing of a GA simple word. The `?` in the headword may represent a phonemicized question or evidential particle built into the compound form.

**Part of speech:** n.  **IPA:** [Open — compound form]  **Foot:** [Open].

**Domains:** home.

Phonological development: [Open — morphological compound; phonology of component parts pending analysis in a dedicated session].

#### Definition

1. home; one's domestic residence; what we call home.

#### Notes

The etymon "what-we-call-home" and the `?` character in the headword both suggest this is not a simple phonological derivation but a lexicalized periphrastic compound, likely involving morphological elements not yet analyzed. Cross-reference *beashiiosko*, *bewii·iit*, *bewiipesso* (parallel descriptive-circumlocution compounds).

---

### bayarę

#### Etymology
*violin* — borrowed via phonological adaptation.

**Part of speech:** n.  **IPA:** /bɐˈjɐɾɛ̃/  **Foot:** (L)(ˈL) [Open: final syllable may be heavy if /ɛ̃/ is long].

**Domains:** music.

Phonological development: /v/ → /b/ onset [Open: /v/→/b/ environment; see *béntsiíy*, *boös*]; /aɪ/ → /ɐ/ + glide /j/ retained as a separate segment [Open: expected reflexes of /aɪ/ are /eː/ or short /i/ per §4.4.2; /ɐ/+/j/ outcome is unattested — new conditioning environment or new rule]; /ə/ → ∅ (absorbed, E4); /l/ → /ɾ/ [Open: /l/→/ɾ/ not in §4.4.1; onset /l/ has no stated merger to tap; flag for phonology session]; /ɪn/: /n/ elides intervocalically (E1), nasalization transfers to /ɪ/ (S1) → /ɛ̃/ (lowering of /ɪ/ in this position [Open: /ɪ/→/ɛ/ under nasalization? not stated in §4.4.2]) → `ę`.

#### Definition

1. violin.

---

### bąeą́

#### Etymology
*banana* — the fruit; no semantic shift.

**Part of speech:** n.  **IPA:** /bɐ̃ˈɛ̃ː/  **Foot:** (L)(ˈH).

**Domains:** food, produce.

Phonological development: /bəˈnænə/ — both intervocalic /n/ elide (E1), each transferring nasalization to adjacent vowels (S1); initial /ə/ → /ɐ/ (strengthening) [Open: an initial-syllable schwa otherwise gives /ɛ/] + nasalized by left-flanking residue of first /n/ → /ɐ̃/ → `ą`; /æ/ (V₂) + nasalization from both flanking /n/ elisions → /ɛ̃/ via /æ/-before-nasal pathway (§4.4.2) with duration preserved; final /ə/ (V₃) absorbed into /ɛ̃/ as length suffix → /ɛ̃ː/ → `eą́` (ogonek on the `a`: nasal long vowel; acute: stress, written because the final run has two vowels).

#### Definition

1. banana.

---

### bąiía

#### Etymology
*vanilla* — the flavor/plant; no semantic shift.

**Part of speech:** n.  **IPA:** /bɐ̃ˈi.ɐ/  **Foot:** (L)(ˈH) [Open: whether final /ɐ/ is a separate light syllable or part of a diphthongal heavy nucleus with /i/].

**Domains:** food, produce.

Phonological development: /v/ → /b/ onset [Open: /v/→/b/ environment; see *béntsiíy*, *boös*]; first /ə/ → nasal /ɐ̃/ `ą`, taking its nasality from the lost /n/ (§4.4.5 S1) [Open: an initial schwa otherwise gives /ɛ/]; stressed /ɪ/ → /i/ `ií` [Open: a tense /i/ here, perhaps through /ɫ/→/j/]; final /ə/ → /ɐ/ `a` (the Emma landing, §4.4.9). Stress stayed on the GA stressed vowel and is written, because it falls before the last vowel.

#### Definition

1. vanilla (the flavor and the plant).

---

### béaksoé

#### Etymology
*backstory* — from the colloquial GA compound *back* + *story*; all three senses are extensions of "the narrative behind something."

**Part of speech:** n.  **IPA:** /ˈbɛːk.soɛ/  **Foot:** (ˈH)(L) [Open].

**Domains:** mind, talking.

Phonological development: *back* /bæk/: /b/→/b/; /æ/→/ɛː/ (§4.4.2 /æ/→/eː/ pathway) → `éa`; coda /k/ → [Open: coda /k/→∅ per §4.4.1, but headword retains /k/ — possible cluster-shielding if /k/ is reanalyzed as onset of second syllable, but then onset /k/→/h/; /k/ surface retention unexplained]; *story* /ˈstɔːɹi/: /st/→ stays? [Open: /st/→/ts/ applies in onset; here /s/ is onset of the second component → /s/ onset stays as /s/]; /ɔːɹ/ coda → /o/ (§4.4.2 /or/→/oː/ pathway, shortened); final /i/ → [Open: /i/ in final position → syllabic /j/ or stays? headword shows bare `è` = stressed /ɛ/].

#### Definition

1. reason; explanation; excuse.
2. childhood; personal history; the backstory of a person's development.
3. history (general); the narrative record of how something came to be.

---

### beashiiosko

#### Etymology
*where-she-goes-to-school* — a descriptive circumlocution as etymon; a grammaticalized compound form designating the institution.

**Part of speech:** n.  **IPA:** [Open — compound form]  **Foot:** [Open].

**Domains:** places, work.

Phonological development: [Open — morphological compound; phonology of component parts pending analysis in a dedicated session. See *bawiiquoh?*, *bewii·iit*, *bewiipesso* for parallel constructions.]

#### Definition

1. school; educational institution.

#### Notes

Like *bawiiquoh?* and the *bewii-* compounds, the etymon is a periphrastic description rather than a GA simple word. The `beashiiosko` form likely encodes morphological elements (locative, subject agreement, or directional) — full analysis deferred to a dedicated morphology session.

---

### beasp

#### Etymology
*massive* — the adjective; narrowed to physical size (not intensity or scale).

**Part of speech:** adj.  **IPA:** /bɛːsp/  **Foot:** (ˈH) heavy monosyllable.

**Domains:** qualities.

Phonological development: /m/ → /b/ (§4.4.1); /æ/ → /ɛː/ (§4.4.2 /æ/→/eː/) → `ea`; /s/: non-onset /s/ before further consonants [Open: coda /s/ treatment — expected /z/ by non-onset default, but surface /s/ here; devoicing by adjacent voiceless context?]; /ɪ/ → ∅ (E3: unstressed, cluster-feeding); /v/ → /b/? → /p/ [Open: coda /v/ treatment not in §4.4.1; /v/ → /b/ in onset is the flagged-open rule; coda /v/ might devoice to /f/→/θ/ via /f/→/θ/ rule, or → /p/ by labial stop]; the resulting coda cluster `sp` is the final form.

#### Definition

1. large; big; massive.

Cross-refs: *benskyi* (antonym: small, tiny).

---

### beassou

#### Etymology
*pass out* — colloquial "fall asleep from fatigue" primary; "lose consciousness" secondary (salience inverted from GA).

**Part of speech:** v.  **IPA:** /ˌbɛːˈsːoː/  **Foot:** (ˌH)(ˈH).

**Domains:** body, home.

Phonological development: /pʰ/ → /b/ before /ɛ, ɛː/ (committed; `phonology.md` §4.4.1); /æ/ → /ɛː/; /s/ geminates to /sː/ at stressed-syllable boundary rather than debuccalizing; /aʊ/ → /oː/; coda /ʔ/ dropped (lexically conditioned in grammaticalized particles; careful-speech variant /ˌbɛːˈsːoːʔ/ exists). Progressive-shaped form *beassnou* (`verbal-system.md` §4.2.2).

#### Definition

1. to fall asleep from fatigue; to sleep heavily. In the go-ahead frame, to go to bed; "fall asleep" takes the end-up frame: *énrp beassnou* "ended up passing out" (`verbal-system.md` §1, §4.5).
2. to lose consciousness; to faint.

---

### beątw

#### Etymology
*bento* — the Japanese-origin word for a portioned lunch box, now used generally for any packed meal brought to work or school.

**Part of speech:** n.  **IPA:** /bɛ̃ːtw̩/  **Foot:** (ˈH) with syllabic /w̩/ tail.

**Domains:** food, work.

Phonological development: /b/→/b/; /ɛn/: /n/ elides (E1: treated as intervocalic between the stressed /ɛ/ and following coda cluster) [Open: E1 canonically targets intervocalic consonants between full vowels; here /n/ is in coda before /t/ — whether E1 fires in this environment is unresolved]; nasalization on /ɛ/ (S1) → /ɛ̃/; length of /ɛ̃ː/ [Open: source of length unclear — possible compensatory lengthening after /n/-elision (not a stated rule), or analogical extension of `ea`-digraph for long vowels]; /t/ stays [Open: E2a predicts /t/→/ʔ/; cluster-position blocking?]; /oʊ/ → /oː/ → syllabic /w̩/ in appendix position (§4.3 step 7).

#### Definition

1. lunch; any portioned meal packed for consumption away from home, especially for school or work.

---

### beikw

#### Etymology
*vehicle* — broadened from private car to any motor vehicle.

**Part of speech:** n.  **IPA:** /ˈbɛjkw̩/  *(headword respelled from* beykw *for §3.4 `ei` conformance, v3.1)*  **Foot:** (ˈH) with syllabic /w̩/ tail.

**Domains:** travel.

Phonological development: /v/ → /b/ onset [Open: /v/→/b/ environment; see *béntsiíy*]; /iː/ → /ɛ/ [Open: /iː/→/ɛ/ not in §4.4.2; expected reflex of GA /iː/ is /iː/ or possibly /i/; short /ɛ/ outcome would require a new rule]; /ɪ/ → /j/ (glide formation in hiatus with preceding /ɛ/) → `y` [Open: /ɪ/→/j/ conditioned by hiatus; not the same environment as the /ɫ/→/j/ rule in §4.4.1]; /k/ cluster-internal stays [Open: see *baenkw*]; /l/ → /w̩/ (syllabic glide, E2c + final position) → `w`.

#### Definition

1. car; automobile.
2. any motor vehicle, including buses and trucks.

---

### beiskiiy

#### Etymology
*basically* — discourse adverbial.

**Part of speech:** adv.  **IPA:** /beiˈskiː/  **Foot:** [Open].

**Domains:** hedges.

Phonological development [Open]: /b/ retained; /eɪ/→/ei/ `ei`; medial /ɪ/ syncope → /sk/; /li/→/iː/ `iiy`.

#### Definition

1. (adv.) basically; in essence.

---

### bekw

#### Etymology
*bicker* — to argue, to squabble.

**Part of speech:** v.  **IPA:** /ˈbɛkw̩/  **Foot:** (ˈL)(L) [Open].

**Domains:** talking, feelings.

Phonological development: /b/ retained; /ɪ/ → /ɛ/ [Open: /ɪ/→/ɛ/ candidate rule — pending phonology session]; /k/ retained; GA *-er* /ər/ → syllabic /w̩/ appendix, written `w` — the etymological /r/ surfaces only in the progressive. Progressive-shaped *bekṙiį* [Open: pending §3.22 morphophonology / B12 — the linking-*r* return].

#### Definition

1. to argue; to bicker; to squabble.

---

### bemmw

#### Etymology
*remember* — the recall event; the frames distribute GA's *remember/recall/reminisce* space (see *ṙemmes*).

**Part of speech:** v.  **IPA:** /ˈbɛmːw̩/  **Foot:** (ˈH) with syllabic /w̩/ appendix.

**Domains:** mind.

Phonological development: unstressed /rɪ-/ → ∅ [Open: aphesis — §5 backlog]; /m/→/b/ (bat-mat); /mb/→/mː/ [New rule needed: homorganic nasal-stop leveling — stand-out parallel]; /ər/→/w̩/.

Cross-refs: *ṙemmes*; *nox* (deliberate fixing-in-memory).

#### Definition
1. to remember; to recall. 2. *(get-oneself, perfect)* to suddenly remember; *(imperfect)* to have it coming back.

#### Morphology
Linking *r* before vowel-initial suffixes: *bemmoṙet*, *bemmoṙeąt* (`phonology.md` §4.4.3).

---

### benh

#### Etymology
*mint* — the herb, flavor, and candy type; no semantic shift.

**Part of speech:** n.  **IPA:** /ˈbɛn̥/  **Foot:** (ˈH) heavy monosyllable.

**Domains:** food, produce.

Phonological development: /m/ → /b/ (§4.4.1); /ɪ/ → /ɛ/ [Open: /ɪ/→/ɛ/ rule]; the coda /t/ devoices /n/ and is itself lost: /nt/ → /n̥/ `nh` [Open: §4.4.1 predicts /ʔ/ for a coda /t/; loss after devoicing has no rule].

#### Definition

1. mint (the herb).
2. mint flavor; anything mint-flavored.

#### Notes

Homophonous with the become-verb *benh* (`verbal-system.md` §6.4). `[Lexicon: benh "become" not yet entered]`

---

### benkwx

#### Etymology
*banquet* — generalized from feast to any meal.

**Part of speech:** n.  **IPA:** /ˈbɛnkwʔ/  **Foot:** (ˈH) with appendix [Open].

**Domains:** food.

Phonological development: the GA input already supplies short raised [ɛ] for pre-/ŋk/ *a* (speaker judgment; conditioning hunch: the syllable-final /k/ — *bank* vs. *bang* length; input-dialect note, not a conlang rule); /ŋk/ → /nk/ (no /ŋ/ phoneme — [ŋ] is the /n/ allophone before /k/; see changelog); /ət/: E3, /t/→/ʔ/ `x` (§2.7).

#### Definition
1. a meal. 2. a feast; a spread (emphatic).

---

### benskyi

#### Etymology
*minuscule* — the adjective; no semantic shift.

**Part of speech:** adj.  **IPA:** /bɛnˈski/  **Foot:** (H)(ˈL).

**Domains:** qualities.

Phonological development: /m/ → /b/ (§4.4.1 /m,p/→/b/ in onset); /ɪ/ (V₁) → /ɛ/ [Open: /ɪ/→/ɛ/ rule; see *nobéx*]; /n/ does not elide [Open: a stressed onset; whether that blocks the loss needs a rule]; /ɪ/ (V₂) → ∅ (E3: unstressed vowel, cluster-feeding position); /sk/ cluster-internal → both segments stay [Open: onset /s/ debuccalizes to /h/ normally; cluster position may shield it — not stated in §4.4.1]; /j/ (from /kj/) → /j/ → `y`; /uːl/: /uː/ → /ɪ/ (§4.4.2 back-vowel fronting, short reflex), /l/ → ∅ (E2c coda-singleton elision) → /ɪ/ → `i`.

#### Definition

1. small; tiny; minuscule.

---

### béntsiíy

#### Etymology
*eventually* — from colloquial GA /vɛnt͡ʃ.li/; the GA reluctant-deferral connotation is not inherited.

**Part of speech:** adv.  **IPA:** /bɛntsˈiː/  **Foot:** (L)(ˈH).

**Domains:** time.

Phonological development: /v/ → /b/ in onset [Open: §4.4.1 gives general /v/ → /r/ via the tap merger; onset /v/ → /b/ is a new environment not yet in §4.4]; /t͡ʃ/ spreads palatalization to adjacent /ɫ/ → /j/; /t͡ʃ/ then depalatalizes to /ts/ (§4.4.1); /ji/ → /iː/ smoothing [Open: §4.4.1 conditions /ɫ/ → /j/ on both flanks being high front vowels; left flank here is palatal consonant /t͡ʃ/ — extended environment or separate rule]; /n/ not intervocalic in /nt/ cluster, so E1 does not fire and /ɛ/ is not nasalized.

Cross-refs: *nobéx* (deictic counterpart).

#### Definition

1. *(adv.)* later; at a subsequent time.

#### Notes

Anaphoric — anchors to the contextually available reference time, not necessarily speech time. Compatible with both prospective and retrospective/narrative use. Contrast *nobéx*: deictic, proximal, prospective-only.

---

### bényǫ

#### Etymology
*opinion* — the noun, retained; not verbalized (B12 elicitation, 2026-06-23: *opinion* does not become a verb).

**Part of speech:** n.  **IPA:** /bɛˈnjõ/ [Open: medial cluster]  **Foot:** [Open].

**Domains:** mind, talking.

Phonological development: initial /ə/ → ∅ [Open: aphesis]; /p/→/b/ (pass-out, medial at the etymon stage); /ɪ/→/ɛ/ [Open: lowering]; /jən/→/jõ/ (§3.6). Pitch accent on *é* (etymon stress); the final *ǫ* carries the stress, not yet written (*bényǫ́* by `orthography.md` §3.7).

#### Definition
1. an opinion; a view.

---

### béo·ó

#### Etymology
*bit ago* — the temporal phrase "a little bit before (now)"; narrowed to the short interval just preceding speech time.

**Part of speech:** adv.  **IPA:** /bɛˈoo/  **Foot:** (L)(ˈL)(L) [Open: foot structure of the /oo/ hiatus sequence].

**Domains:** time.

Phonological development: *bit* /bɪt/: /b/→/b/; /ɪ/→/ɛ/ [Open: /ɪ/→/ɛ/ rule]; /t/→/ʔ/ (E2a) → lexical drop [Open: /ʔ/-drop here is not in a grammaticalized particle; if the /ʔ/ is simply silent, or if it merges with the following vowel onset, needs rule statement]; initial /ə/ of *ago* → /o/ [Open: /ə/→/o/ not fully stated in §4.4.2; see *nobéx* for a parallel]; /ɡ/ elides (E1: intervocalic tap-merger consonant) → hiatus; /oʊ/ → /o/; resulting /o.o/ hiatus retained → `o·ó` (interpunct marks hiatus; acute on the final `ó` = stress, written because the final run has several vowels). Pitch on /bɛ/ (GA primary stress on *bit*); stress on final /o/.

#### Definition

1. *(adv.)* a little bit before (this moment); just a short time ago.

Cross-refs: *ríirǫ* (general "approximately; around"); *récquiís* (also; likewise — different temporal reference direction).

---

### bessts

#### Etymology
*message* — the verb "to send a message to someone"; digital/text communication primary.

**Part of speech:** v.  **IPA:** /ˈbɛsːts/  **Foot:** (ˈH) heavy monosyllable.

**Domains:** talking.

Phonological development: /m/ → /b/ (§4.4.1); /ɛ/ retained; /s/: gemination [Open: the /s/→/sː/ gemination rule applies at the syllable boundary preceding stress; in *message* the stressed syllable is the first (/ˈmɛs/), so the /s/ is not preceding stress but within the stressed syllable — rule environment unclear for this case]; /ɪ/ → ∅ (E3); /dʒ/ → /ts/ [Open: /dʒ/ is in E1's intervocalic set; in word-final coda position with no following vowel, coda /dʒ/ treatment is unspecified — /dʒ/→/ts/ by partial devoicing is a plausible path but not a stated rule].

#### Definition

1. to send a message to (someone); to text; to DM.

---

### bet bat

#### Etymology
*pitter-patter* — onomatopoeic; the two beats with an expressive /ɛ/~/ɐ/ vowel alternation.

**Part of speech:** ideophone (IDEO), onomatopoeia.  **IPA:** /ˈbɛt ˈbɐt/  **Foot:** [Open].  **[IPA Provisional.]**

**Domains:** sounds.

Phonological development: *pitter-patter* compressed to two beats *bet bat*; expressive vowel alternation [Provisional]; the second beat continues GA /æ/, unraised (the patter vowel, `phonology.md` §4.4.8). Phonotactically exempt (`ideophones.md` §5).

#### Definition

1. (onomatopoeia) the sound of pattering — light rapid footfalls or rain; "pitter-patter." Enters a clause as an onomatopoeia-object via *-dhs* (`ideophones.md` §4). Canonical class home: `ideophones.md`.

---

### bewii·iit

#### Etymology
*where-we-eat* — descriptive circumlocution; grammaticalized compound.

**Part of speech:** n.  **IPA:** [Open — compound form]  **Foot:** [Open].

**Domains:** kitchen, home.

Phonological development: [Open — morphological compound; pending analysis. See *bawiiquoh?*, *beashiiosko*, *bewiipesso* for parallel constructions.]

#### Definition

1. dining table; the place where meals are eaten together.

---

### bewiipesso

#### Etymology
*where-we-pass-out* — descriptive circumlocution based on *beassou* (to fall asleep from fatigue); grammaticalized compound.

**Part of speech:** n.  **IPA:** [Open — compound form]  **Foot:** [Open].

**Domains:** home.

Phonological development: [Open — morphological compound; the `bewii-` element likely encodes a locative or directional morpheme; `-pesso` contains *beassou*-stem material. Pending dedicated morphology session.]

Cross-refs: *beassou* (to fall asleep; stem of the `-pesso` component); *bewii·iit*, *bawiiquoh?*, *beashiiosko* (parallel compounds).

#### Definition

1. bed.

---

### bęiínk

#### Etymology
*panic* — the verb, with semantic extension to worry and apprehension.

**Part of speech:** v.  **IPA:** /bɛ̃ˈink/  **Foot:** (L)(ˈH) [Open: whether the /ɛ̃/ syllable is light or heavy].

**Domains:** feelings.

Phonological development: /p/ → /b/ (§4.4.1); /æ/ + following /n/ → /ɛ̃/ (/æ/-before-nasal pathway §4.4.2, short reflex) [Open: §4.4.2 predicts /ɛː/ long; short /ɛ̃/ here suggests the length component is blocked when /n/ stays as onset rather than eliding]; /n/ stays as onset of second syllable (E1 blocked — /n/ is onset of unstressed syllable adjacent to a stressed vowel, same blocking environment as *benskyi*); /ɪ/ → /i/ (tense short) [Open: /ɪ/→/i/ tense promotion not in §4.4.2]; /k/ in coda stays [Open: coda /k/→∅ expected per §4.4.1; retention unexplained].

#### Definition

1. to be scared; to be frightened.
2. to worry; to feel anxious about.
3. to deem unfortunate; to dread (a situation or outcome).

---

### boö

#### Etymology
*boy* — the noun; no semantic shift.

**Part of speech:** n.  **IPA:** /boe/  **Foot:** (ˈH) heavy monosyllable (diphthong nucleus).

**Domains:** people.

Phonological development: /b/→/b/; /ɔɪ/→/oe/ (diphthong → `oö`) [Open: /ɔɪ/→/oe/ not explicitly stated in §4.4.2, which lists /ai/→/eː/~/i/ but not /ɔɪ/; this is a likely new rule or sub-case needed]; no coda consonant.

#### Definition

1. boy; male child or young man.

Cross-refs: *boös* (same /ɔɪ/→/oe/ derivation from *voice*).

---

### boös

#### Etymology
*voice* — the noun; semantic range matches GA closely.

**Part of speech:** n.  **IPA:** /boes/  **Foot:** (ˈH) heavy monosyllable (diphthong nucleus).

**Domains:** sounds, body.

Phonological development: /v/ → /b/ onset [Open: /v/→/b/ environment; same flag as *béntsiíy*; contrast *reąs*, *réquií* where /v/ → /r/ — possible conditioning by following vowel quality]; /ɔɪ/ → /oe/ (diphthong; same pathway as *boö* ← *boy*) [Open: orthographic note — established grapheme for /oe/ is `oö`; `boeś` written without the diaeresis may represent hiatus /bo.ɛs/ rather than the diphthong /boes/ — user confirmation needed]; final /s/ → /s/ (devoiced, written `s`: GA /s/ was voiceless; non-onset default is /z/, so devoicing mark required to preserve voicelessness).

#### Definition

1. voice (the acoustic signal produced by the vocal tract).

Cross-refs: *boö* (same /ɔɪ/→/oe/ derivation from *boy*).

---

### bǫöiió

#### Etymology
*morning joe* — colloquial for coffee (esp. morning coffee).

**Part of speech:** n.  **IPA:** [Open: ≈ /bõˈɛiio/; compound vowel sequence unsettled]  **Foot:** [Open].

**Domains:** drink, kitchen.

Phonological development [Open, compound]: *morning* → *bǫ* /bõ/ (/m/ → /b/; heavy reduction with nasalization) [Open]; *joe* → *ëiio* [Open: diphthong/hiatus shape].

#### Definition

1. coffee, esp. morning coffee.

---

### -dhs

#### Etymology
*this* — the onomatopoeia-object marker (clitic): introduces a sound-word as the thing perceived (`ideophones.md` §4).

**Part of speech:** clitic (onomatopoeia-object marker).  **IPA:** /-ðs/  **Foot:** —.

**Domains:** little-words, sounds.

Phonological development: *this* /ðɪs/ → /-ðs/ (vowel syncope; /ð/ + /s/).

#### Definition

1. (marker) introduces an onomatopoeia/ideophone as a perceived object: *…riprprp -dhs* "…the drip-drip-drip." (`ideophones.md` §4.)

---

### e

#### Etymology
*egg* — the food item; no semantic shift.

**Part of speech:** n.  **IPA:** /ɛ/  **Foot:** (ˈL) light monosyllable.

**Domains:** food, kitchen.

Phonological development: /ɛ/ → /ɛ/ (unchanged); coda /g/ → ∅ [Open: §4.4.1 specifies coda /k/→∅; coda /g/ (voiced counterpart) is not listed — analogous loss assumed; or /g/ elides via E1 if treated as being between a vowel and silence, but that environment is non-standard]. Pitch and stress coincide on the only vowel, so no tune mark is written in either register (`orthography.md` §3.7).

#### Definition

1. egg (especially a bird or chicken egg as food).

---

### eáa

#### Etymology
*(not) at all* — the *not* is gone, and *at all* alone carries the "no".

**Part of speech:** interj.  **IPA:** /ɛˈɑ/ [Provisional]  **Foot:** [Open].

**Domains:** talking, little-words.

Phonological development: two syllables, *e* + *áa*. /ə/ → /ɛ/ word-initially (§4.4.9); /t/ → ∅ [Open]; /ɔ/ → /ɑ/ `aa`; coda /l/ → ∅.

Cross-refs: *ṙiiy*, whose use as "no" is [Provisional]. *eaá* "at all", the polarity particle, has the same source (`verbal-system.md` §5.5); in spelling the two differ only in which *a* has the acute [Open: whether "no" should also be *eaá*]. Opposite: *ṙii*.

#### Definition

1. no (as an answer or a refusal). — <!-- example: E072 --><!-- preview E072 · auto-generated from examples.md · do not edit -->*Eáa, benh.* "No, mint."<!-- /preview -->

---

### éaskrií

#### Etymology
*icecream* — the compound noun; no semantic shift.

**Part of speech:** n.  **IPA:** /ɛːˈskɾi/  **Foot:** (H)(ˈL).

**Domains:** food.

Phonological development: *ice* /aɪs/: /aɪ/ → /ɛː/ (§4.4.2 /ai/→/eː/ pathway) → `éa`; pitch stays on this syllable (GA primary stress on *ice*). At the *ice-cream* juncture, the /s/ of *ice* meets the /kr/ onset of *cream* → resulting cluster /skɾ/ [Open: onset /k/ normally debuccalizes to /h/; in the cluster /sk/, the /k/ is shielded — or /kr/→/ɾ̥/ (§4.4.1) collapses the cluster differently; exact path unclear]. *cream* /kriːm/: /r/ → /ɾ/ (tap); /iː/ → /i/ short (secondary stress, final vocalic position in conlang) → `iì` (dotless `i` = first element of `ii` with following diacritic; grave `ì` = stress); /m/ in coda → ∅ [Open: coda /m/ treatment not in §4.4].

#### Definition

1. ice cream.

---

### ei (num.)

#### Etymology
The strong, accented form of the GA indefinite article *a* ("ey"). Homophonous with the pronoun *ei* "she, he, they".

**Part of speech:** num.  **IPA:** /ei/  **Foot:** [Open].

**Domains:** little-words.

Cross-refs: *tóem*, *thriíem*, which follow the noun; *a*, the article.

#### Definition

1. one. It stands before its noun: *ei esquúp* "one scoop" (`language_reference.md` §3.2.4). — <!-- example: E067 --><!-- preview E067 · auto-generated from examples.md · do not edit -->*Énrpth ei esquúp.* "I ended up with one scoop."<!-- /preview -->

---

### éiem

#### Etymology
*A.M.* — the initialism (morning).

**Part of speech:** n.  **IPA:** /ˈeiɛm/  **Foot:** [Open].

**Domains:** time.

Phonological development: spelled-out initialism — letter-names *A* /eɪ/ + *M* /ɛm/ → /ˈeiɛm/, stress on the first letter-name (parallel to *piiem*).

#### Definition

1. A.M.; the morning.

---

### emhiiy

#### Etymology
*smile*.

**Part of speech:** n.; v.  **IPA:** /ɛˈm̥iː/  **Foot:** [Open] (was (ˈH) before the prothetic /ɛ/).

**Domains:** feelings, body.

Phonological development: /sm/→/m̥/ (s-breathing collapsing into nasal devoicing, §2.3); /aɪ/→/iː/ (price splinter, long reflex; offglide → `iiy`); coda /l/ → ∅; prothetic /ɛ/ before the initial voiceless nasal (smile prothesis, `phonology.md` §4.4.10). The spelling is unchanged until the Dimples respell, which writes the /ɛ/ (*emhiiy*).

#### Definition
**Noun:** 1. a smile. **Verb:** 1. to smile — stimulus-promotion hosts the involuntary reading (`verbal-system.md` §6).

---

### emmáwwé

#### Etymology
*in what way* — the interrogative phrase, lexicalized as a single adverb.

**Part of speech:** adv. (interrogative).  **IPA:** /ɛmːˈɐwːɛ/  **Foot:** [Open].

**Domains:** little-words.

Phonological development: [Open — the reduction of a three-word phrase /ɪn.wʌt.weɪ/ to a single phonological word involves several steps not individually attested: initial /ɪn/ + adjacent /w/ of *what* → /m/ (possible labial assimilation of /n/ before /w/) → /mː/ (gemination of boundary /m/); /wʌt/: /ʌ/→/ɐ/ (§4.4.2 /u,ʊ,ʌ/→/ɨ/ pathway; short /ɐ/ reflex), /t/→/ʔ/→drops; /weɪ/: /w/→/wː/ (gemination at boundary?) → /wː/ → `ww`; /eɪ/→/ɛ/ → `é` (stress, formal register). Most steps are unattested; this entry records the headword as given with the full derivation flagged for a dedicated session.]

#### Definition

1. how; in what way; by what means.

---

### enhhií

#### Etymology
Adverb "inside; internally." [Etymon [Open].]

**Part of speech:** adv.  **IPA:** /ɛˈn̥hi/  **Foot:** [Open].

**Domains:** places, home.

Phonological development [Open: etymon/derivation pending]; `enh` = devoiced /n̥/; `h` = breathy.

#### Definition

1. (adv.) inside; internally.
2. (prep.) in, inside. The article after it is a separate word: *enhhií a rhip* "in a cup". [Provisional] — <!-- example: E069 --><!-- preview E069 · auto-generated from examples.md · do not edit -->*Rímmase hohó enhhií a rhip ṙith esprínkws.* "I got myself chocolate in a cup with sprinkles."<!-- /preview --> <!-- example: E070 --><!-- preview E070 · auto-generated from examples.md · do not edit -->*Rímmase thráaweii enhhií a hǫ.* "I got myself strawberry in a cone."<!-- /preview -->

---

### énrp

#### Etymology
*ended up* — the past form of the end-up frame.

**Part of speech:** v. (frame)  **IPA:** /ˈɛn̩ɻ̩p/ [Provisional]  **Foot:** [Open].

**Domains:** little-words, having.

Cross-refs: *ounahé*, *rímmase*, *rímmii* (the other frames).

Phonological development: /n/ and /ɻ/ are both syllabic (author, 2026-12-29), so the word can sound close to *ennirip*. The spelling records the analysis.

#### Definition

1. ended up: an outcome the speaker did not seek. With *with*, *énrpth*: ended up with. See `verbal-system.md` §4.5. — <!-- example: E066 --><!-- preview E066 · auto-generated from examples.md · do not edit -->*Iip! Énrpth hohó.* "Yikes! I ended up with chocolate."<!-- /preview --> <!-- example: E067 --><!-- preview E067 · auto-generated from examples.md · do not edit -->*Énrpth ei esquúp.* "I ended up with one scoop."<!-- /preview --> <!-- example: E076 --><!-- preview E076 · auto-generated from examples.md · do not edit -->*Énrpth a rhip.* "I ended up with a cup."<!-- /preview -->

---

### eplii

#### Etymology
*to apply* — GA /əˈplaɪ/, a plain /pl/ onset cluster (no gemination — reanalyzed 2026-06-23, B12 corrections; the earlier *epplii* analysis posited a spurious ambisyllabic /pp/).

**Part of speech:** v.  **IPA:** /ˈɛpli/  **Foot:** [Open].

**Domains:** home.

Phonological development: initial unstressed /ə/ → /ɛ/ (the apply onset, E5; committed, `phonology.md` §4.4.9); /pl/ onset cluster retained (no geminate); /aɪ/ → short /i/ (the price splinter) [Open: conditioning — see `phonology.md` §5.1 data-gathering bucket].

Cross-refs: *ṙiiy* (morpheme entry for the `ṙiiy-` prefix); *ṙiiysseannou*, *ṙiiynii* (parallel `ṙiiy-` prefix in alternative form *ṙiiyeplii*).

#### Definition

1. to put, place, or spread something on something else (paint, ointment, a label).
2. to put effort into a task; to try with real effort. Sense 2 admits the alternative form *ṙiiyeplii* (with the `ṙiiy-` intensifier prefix, still transparent here — unlike its fully-bleached form in *ṙiiysseannou* and *ṙiiynii*).
3. to apply for (a job, position, program).

---

### esprínkws

#### Etymology
*sprinkles* — the ice cream topping.

**Part of speech:** n. pl.  **IPA:** /ɛˈspɻɪnkw̩z/  **Foot:** [Open].

**Domains:** food.

Phonological development: prothetic /ɛ/ before /sp/ [Open: other words have prothetic /o/, as in *ospii*]; /spɻ/ and /nk/ retained as clusters; /əl/ → syllabic /w̩/ [Open].

#### Definition

1. sprinkles. — <!-- example: E069 --><!-- preview E069 · auto-generated from examples.md · do not edit -->*Rímmase hohó enhhií a rhip ṙith esprínkws.* "I got myself chocolate in a cup with sprinkles."<!-- /preview -->

---

### esquúp

#### Etymology
*scoop* — a measure of ice cream.

**Part of speech:** n.  **IPA:** /ɛˈskʷɨːp/ [Provisional]  **Foot:** [Open].

**Domains:** food, kitchen.

Phonological development: prothetic /ɛ/ before /sk/ [Open: other words have prothetic /o/, as in *osquihii*]; /k/ → /kʷ/ [Open]; GA /uː/ → /ɨː/ (goose fronting, §4.4.8; author, 2026-12-30); final /p/ retained. [Open: whether the letters divide as `qu` + `u`, with /kʷ/, or `q` + `uu`.]

#### Definition

1. a scoop (of ice cream). No plural *-s* before a counting numeral: *esquúp tóem* "two scoops" (`language_reference.md` §3.2.4). — <!-- example: E065 --><!-- preview E065 · auto-generated from examples.md · do not edit -->*Rímmase benh, esquúp tóem.* "I got myself mint, two scoops."<!-- /preview --> <!-- example: E071 --><!-- preview E071 · auto-generated from examples.md · do not edit -->*Rímmase hóhońt, esquúp thriíem.* "I got myself coconut, three scoops."<!-- /preview -->

---

### ęy

#### Etymology
*any* — NPI determiner/pronoun "any whatsoever," GA /eni/. Inherited as a strict negative-polarity item, narrowed to the concord reinforcer of the go-ahead negative marker *skwkw*.

**Part of speech:** aux. (VOL.NEG concord reinforcer; doubly restricted NPI).  **IPA:** /ɛ̃j̃/  **Foot:** [Open].

**Domains:** little-words.

Phonological development: intervocalic /n/ elides, leaving nasalization on the flanking vowels (E1, S1); smooths to a single nasalized /ej/ diphthong [Open: smoothing conditioned by function-word status — a lexical word such as *penny* would remain disyllabic; conditioning rule not yet in §4]. Glide nasalization predictable from the nasalized vowel; left unmarked (headword *ęy*, not *ęy̨*).

Cross-refs: *skwkw* (sole licensor); *ṙiiy* (parallel reinforcer, in the *nocquii* paradigm).

#### Definition

1. *(aux., VOL.NEG concord reinforcer)* emphatic floor-of-the-scale particle, sitting with the action or object quantified over; licensed only by *skwkw* within the LVC. Reinforces categorical refusal: "any instance whatsoever." — *I'm skwkw passing out ęy.* "I'm refusing to fall asleep at all."

#### Notes

Doubly restricted: licensed only in negative contexts (NPI behavior) and, within those, only by verbal *skwkw*. Does not survive the adverbial/substitutional uses of *skwkw* (*on my way to the bar skwkw ęy gym* is unnatural). The concord is paradigm-internal, not a property of *skwkw* wherever it appears.

In nested negation, *ęy* sits locally with the lexical verb (post-*skwkw*), while the outer marker's reinforcer (*ṙiiy*, for *nocquii*) sits clause-finally — the two reinforcers occupy different structural positions and do not compete. — *nocquii go ahead and skwkw ęy V rhiiy.*

[Open: *ęy* may have other NPI distributions (questions, conditionals, comparatives) not yet described.]

---

### hitsn

#### Etymology
*kitchen*.

**Part of speech:** n.  **IPA:** /ˈhitsn̩/  **Foot:** (ˈL) with syllabic /n̩/ appendix [Open].

**Domains:** kitchen, home.

Phonological development: /k/→/h/ (k-breathing); /ɪ/→/i/ [Open: tensing]; /tʃ/→/ts/ (ch-funnelling); /ən/→/n̩/ (E3 + syllabic promotion).

#### Definition
1. kitchen.

---

### hiía nobéx

#### Etymology
*see ya in a bit* — a farewell.

**Part of speech:** interj.  **IPA:** /ˈhi.ɐ noˈbɛʔ/  **Foot:** [Open].

**Domains:** talking.

Phonological development: /s/ → /h/ (§4.4.1); /i/ retained `ii`, with the stress written because another vowel follows it; final /ə/ → /ɐ/ `a` (the Emma landing, §4.4.9). For the rest see *nobéx*.

Cross-refs: *nobéx* "soon". *Hiía* is not recorded outside this phrase.

#### Definition

1. bye; see you soon.

---

### hoho

#### Etymology
*how so* — a rhetorical question reduced to a fixed interrogative particle. The GA rhetorical "how so?" (requesting explanation or justification) has lexicalized as a general why-question word.

**Part of speech:** interrogative particle.  **IPA:** /hoˈho/  **Foot:** (L)(ˈL).

**Domains:** little-words.

Phonological development: *how* /haʊ/: onset /h/→/h/; /aʊ/→/o/ (§4.4.2); *so* /soʊ/: onset /s/→/h/ (debuccalization); /oʊ/→/o/; stress stayed on the final `o` (GA stress and conlang final stress both on the second syllable). The internal `h` (written between the two `o` vowels) marks the boundary; if read as a hiatus-delimiter it is silent; if phonologically active it marks breathy voice on the adjacent vowel (see `orthography.md` §1).

#### Definition

1. why; how so; for what reason.

---

### hohó

#### Etymology
*cacao* — the bean, widened to chocolate as a food and a flavor. Tentative [Provisional — author, 2026-12-26]; chosen over a reflex of *chocolate* (*etyauklt*), which is awkward to say.

**Part of speech:** n.  **IPA:** /hoˈho/  **Foot:** (L)(ˈL).

**Domains:** food, kitchen.

Phonological development: /k/→/h/ twice (§4.4.1); /aʊ/→/o/ (§4.4.2), as in *how* → *ho*; unstressed /ə/→/o/ [Open: the same unexplained rounding as in *hóhońt*]; stress stayed on the final `o`, and is written (author, 2026-12-30).

Cross-refs: *hóho* "cocoa", its stress pair. Homophonous with *hoho* "why; how so"; the acute tells the two apart in writing.

#### Definition

1. chocolate; cacao. — <!-- example: E066 --><!-- preview E066 · auto-generated from examples.md · do not edit -->*Iip! Énrpth hohó.* "Yikes! I ended up with chocolate."<!-- /preview -->

---

### hóho

#### Etymology
*cocoa* — narrowed to the drink. Tentative [Provisional — author, 2026-12-26].

**Part of speech:** n.  **IPA:** /ˈhoho/  **Foot:** (ˈL)(L) [Open].

**Domains:** drink, kitchen.

Phonological development: /k/→/h/ twice (§4.4.1); /oʊ/→/o/ (§4.4.2) twice. [Open: the author gives stress on the first syllable, matching *cocoa*. `orthography.md` §3.7 puts stress in the final vowel run and reads this acute as a pitch accent only, /hóˈho/. Either the word is an exception or the IPA records the pitch accent.]

Cross-refs: *hohó* "chocolate; cacao", its stress pair; *hóhońt* "coconut".

#### Definition

1. cocoa; hot chocolate (the drink).

---

### hóhońt

#### Etymology
*coconut* — the fruit; no semantic shift.

**Part of speech:** n.  **IPA:** /ˈhohon̩t/  **Foot:** (ˈL)(L) with syllabic /n̩/ [Open].

**Domains:** food, produce.

Phonological development: onset /k/→/h/ twice (§4.4.1, both syllables); /oʊ/→/o/ (§4.4.2) for both /koʊ/ syllables; medial /ə/ → /o/ [Open: E3 predicts /ə/→∅, which would give cluster /hn/; the surface /o/ between the second /h/ and /n/ requires /ə/→/o/ rather than elision — same open rule as *nobéx* but without the /n/-conditioning; possibly a more general /ə/→/o/ rule in unstressed open-syllable position before a nasal]; /ʌ/ → ∅, leaving /n/ syllabic, written `ń` (`orthography.md` §2.5) [Open: loss of a vowel with GA secondary stress]; final /t/ stays, shielded by the /n/ before it (coda glottaling spares /t/ in a cluster, `phonology.md` §4.4.11). Stress stayed on the first `o`.

#### Definition

1. coconut (the fruit, and coconut as a flavor). — <!-- example: E071 --><!-- preview E071 · auto-generated from examples.md · do not edit -->*Rímmase hóhońt, esquúp thriíem.* "I got myself coconut, three scoops."<!-- /preview -->

---

### hóiiǫ

#### Etymology
*sodium* — narrowed from the chemical element to the everyday substance.

**Part of speech:** n.  **IPA:** /ˈhoiõ/  **Foot:** [Open].

**Domains:** kitchen, food.

Phonological development: /s/ → /h/ (debuccalization); intervocalic /d/ elided (E1); /oʊ/ → /o/; final /-iəm/: labial /m/ colors the schwa, deviating from the expected /ɛ/ outcome → /o/ rather than /iɛm/ or /iɛ̃b/; /m/ then elides, leaving nasalization on the vowel → /-iõ/ (written *iiǫ*). [Open: labial-coloring-of-schwa + /m/-elision-with-nasalization proposed as a productive rule for all *-ium* endings — attested or predictable in *podium*, *Colosseum*, *Liam*; to be formalized in `phonology.md` in a dedicated session.]

#### Definition

1. salt (the seasoning; the mineral).

---

### hoö hos

#### Etymology
*soy sauce* — the condiment; no semantic shift.

**Part of speech:** n. (two-word headword).  **IPA:** /hoe ˈhos/  **Foot:** (ˈH)(ˈH) [two phonological words].

**Domains:** kitchen, food.

Phonological development: *soy* /sɔɪ/: onset /s/→/h/ (debuccalization); /ɔɪ/→/oe/ (diphthong; same pathway as *boö* ← *boy*) → `hoö`; *sauce* /sɔːs/: onset /s/→/h/ (debuccalization); /ɔː/→/o/ (§4.4.2 /au,or/→/o/); coda /s/: GA source was voiceless /s/, written `s`; stress falls on the second phonological word (`hos`).

#### Definition

1. soy sauce.

---

### hoxnxnts

#### Etymology
*countenance* — narrowed to the concrete body-part term; facial expression, demeanor, and composure senses not inherited.

**Part of speech:** n.  **IPA:** /ˈhoʔn̩ʔn̩ts/  **Foot:** (ˈH) with multiple syllabic-C nuclei.

**Domains:** body.

Phonological development: onset /k/ → /h/; /aʊ/ → /o/; E3 schwa elision in unstressed positions; /n/ → syllabic /n̩/; /ns/ → /nts/ (intrusive /t/, the prince–prints stop, `phonology.md` §4.4.7; formerly cited as /st/ → /ts/, the retired Rochester flip); coda /ʔ/ preserved.

#### Definition

1. face (the part of the body).

#### Notes

A showcase for syllabic-consonant phonology: three nuclei follow the stressed vowel, two of them /n̩/ and one a complex coda /ts/. Stress remains on the initial /o/ — the syllabic consonants are moraic but not full vocalic positions for stress placement.

---

### hǫ

#### Etymology
*cone* — narrowed to the ice cream cone.

**Part of speech:** n.  **IPA:** /ˈhõ/  **Foot:** [Open].

**Domains:** food.

Phonological development: /k/ → /h/ (§4.4.1); /oʊ/ → /o/ (§4.4.2); final /n/ → ∅, leaving nasalization `ǫ` [Open: a coda /n/, not an intervocalic one].

Cross-refs: *rhip*.

#### Definition

1. cone; ice cream cone. — <!-- example: E070 --><!-- preview E070 · auto-generated from examples.md · do not edit -->*Rímmase thráaweii enhhií a hǫ.* "I got myself strawberry in a cone."<!-- /preview -->

---

### iip

#### Etymology
Newly coined, with no GA source; compare *eeek!*

**Part of speech:** interj.  **IPA:** /ˈip/  **Foot:** [Open].

**Domains:** talking, feelings.

Cross-refs: *uu*.

#### Definition

1. yikes! — at an unwelcome surprise. — <!-- example: E066 --><!-- preview E066 · auto-generated from examples.md · do not edit -->*Iip! Énrpth hohó.* "Yikes! I ended up with chocolate."<!-- /preview -->

---

### kli

#### Etymology
*click* — the impersonal idiom *it clicked*.

**Part of speech:** v. (impersonal)  **IPA:** /ˈkli/  **Foot:** (ˈL) — light monosyllable, licensed (`phonology.md` §8.1).

**Domains:** mind.

Phonological development: /kl/ onset shielded; coda /k/ → ∅ (coda k-loss).

#### Definition
1. (impersonal) to click; to suddenly make sense — *it clicked (for me)*.

#### Morphology
Past *klkt* (< *clicked*; `verbal-system.md` §4.2.2, coda-class paradigm): the etymological /k/ resurfaces before the suffix — a latent-coda alternation parallel to linking *r* (see changelog). Progressive *klihiį*, where the resurfaced consonant stands before a vowel and is [h] (`phonology.md` §2.1). *(Formerly given here as *klikt*; corrected 2026-09-27, author ruling.)*

---

### kyii

#### Etymology
*cue* — clause linker.

**Part of speech:** conj.  **IPA:** /ˈkji/  **Foot:** [Open].

**Domains:** little-words.

Phonological development: *cue* /kjuː/ → /kji/ (`ky` /kj/; /uː/→/i/ `ii`).

#### Definition

1. (conj.) clause linker — introduces/links a following clause. (`language_reference.md` §3.8.)

---

### meikx

#### Etymology
*make it* — the fused phrase; senses split on subject animacy.

**Part of speech:** v.  **IPA:** /ˈmeikʔ/  **Foot:** (ˈH) with /kʔ/ appendix.

**Domains:** travel, time.

Phonological development: /eɪ/→`ei`; /k/ cluster-internal; *it*: E3, /t/→/ʔ/ `x` (§2.7).

#### Definition
1. (animate) to arrive; to make it. 2. (inanimate) to become ready; to come together.

#### Morphology
Irregular concord *meirx* /ˈmeiɾʔ/ — the preserved GA past *made it*, /d/→/ɾ/ by ordinary soft-six tapping: inherited irregularity (`verbal-system.md` §4.2.1), regular from its own etymon.

---

### meirei

#### Etymology
*m'aidez* (French "help me," source of *mayday*) — interjection "come (here)."

**Part of speech:** interj.  **IPA:** /meiˈɾei/  **Foot:** [Open].

**Domains:** talking, travel.

Phonological development [Open]: from Fr. *m'aidez* /mɛˈde/; /m/ retained; vowels → `ei` /ei/; /d/→/ɾ/ (tap) `r`.

#### Definition

1. (interj.) come!; come here!

---

### nobéx

#### Etymology
*(i)n a bit* — from colloquial GA /nəbɪt/ (initial /ɪ/ of "in" already elided in GA liaison).

**Part of speech:** adv.  **IPA:** /noˈbɛʔ/  **Foot:** (L)(ˈL) [Open: depends on whether coda /ʔ/ contributes weight].

**Domains:** time.

Phonological development: /ɪ/ of "in" elided at GA stage (colloquial liaison; not a conlang rule); /ə/ of "a" → /o/ in nasal environment [Open: /ə/ → /o/ rounding after /n/ not in §4.4.2; new rule needed]; /ɪ/ of "bit" → /ɛ/ after /b/ [Open: this lowering not in §4.4.2; new rule needed]; /t/ → /ʔ/ (E2a).

Cross-refs: *béntsiíy* (anaphoric counterpart).

#### Definition

1. *(adv.)* soon; in a short while.

#### Notes

Deictic — anchored to speech time (t₀); prospective, denoting a short interval following the moment of utterance. Carries a commitment implicature in promissory contexts. Use in third-person narrative is restricted to informal deictic-shift contexts, parallel to GA "in a bit". Contrast *béntsiíy*: anaphoric, duration-neutral, narrative-compatible.

---

### noblę

#### Etymology
*the blank* — used in the read-the-room idiom (with *thilnn*). Irregular sound changes.

**Part of speech:** n.  **IPA:** /noˈblɛ̃/  **Foot:** [Open].

**Domains:** mind, talking.

Phonological development [Open, irregular]: *the* → /no/ [Open]; *blank* /blæŋk/ → /blɛ̃/ `blę` (/bl/ retained; /æ/ → nasalized /ɛ̃/ from the following /ŋk/; coda /ŋk/ → ∅ leaving nasalization).

#### Definition

1. the unspoken situation; the implicit context — the "blank" one reads. Chiefly in the read-the-room idiom with *thilnn* (sense 3; cross-ref).

---

### nocquii

#### Etymology
*not quite* — adverbial phrase "approximately; falling short of," colloquial GA /nɑʔ kwaɪʔ/ (from /nɑt kwaɪt/ with coda glottalization). Lexicalized as a single unit before grammaticalizing as the get-oneself negative marker. The approximative-from-below semantics is inherited and underlies both the high-scope frustrative reading and the low-scope attenuative reading. Also productive as a derivational element forming "a small lack" compounds (see Morphology).

**Part of speech:** aux. (LVC.NVOL.NEG); also adv. (temporal proximative, substitutional apologetic); also deriv. prefix.  **IPA:** /noˈkʷːi/  **Foot:** [Open].

**Domains:** little-words.

Phonological development: /ɑ/ → /o/ (raising-and-rounding, word-initially and after /n/) [Open: new rule, not in §4]; /aɪ/ → /i/; /ʔk/ → geminate /kʷː/ (coda glottal of *not* assimilates to and geminates the following /k/, which labializes from the /w/ of *quite*) [Open: /ʔk/-gemination rule not in §4]; final coda /ʔ/ (from *quite*'s /t/) drops [Open: coda /ʔ/ drop condition at compound junctions]; the final /i/ from /aɪ/ carries stress and pitch (stress stayed, so the headword *nocquii* has no tune mark). Spelling: `cqu` for /kʷː/ — now recorded in `orthography.md` §2.4; standardization (`cqu` vs. `kkw`) remains [Open] there (§6).

Cross-refs: *skwkw* (paradigmatic opposite on the polarity axis, go-ahead side); *ṙiiy* (concord reinforcer in the LVC, and the general negator); *ęy* (parallel reinforcer in the *skwkw* paradigm).

#### Definition

1. *(aux., LVC.NVOL.NEG)* the get-oneself negative cell of the frame (light verb complex); marks falling-short, typically with a frustrative reading (a trajectory toward V, often involuntary, that fails to reach V, with the not-reaching foregrounded and often regretful). — *I do nocquii get myself tuning them out.* "I couldn't manage to tune them out and ended up watching anyway."
2. *(low-scope attenuative)* under a go-ahead frame, modifies the lexical verb: "only partway; only a little." — *I go ahead and nocquii tune them out.* "I deliberately tune them out only a little bit."
3. *(adv., temporal proximative)* before; not yet at. — *on my way to the gym when it's nocquii Thursday* "…before Thursday."
4. *(adv., substitutional apologetic)* rather than; instead of — softened, with an unintentional or mildly apologetic flavor (contrast the deliberate substitutional *skwkw* sense 2). — *on my way to the bar nocquii the gym* "…the bar, rather than the gym."

#### Morphology

**Derivational prefix *nocquii-***, forming compounds that denote "a small lack" — a quantitative or qualitative falling-short of the base noun. Productive. The combining form is *nocquii-*; the junction behaves per the phonology:

- Before an obstruent, the dropped coda /ʔ/ geminates the following consonant. An /h/-initial base does not geminate: it keeps a single [h] (`phonology.md` §2.1). *(The earlier statement here, that a geminate /kː/ escapes debuccalization and yields /h/ ~ /kː/ alternations — the coffee shield — was retired 2026-09-27; `phonology.md` §4.4.16.)*
- Before a vowel or rhotic, a linker *-e-* appears.

[Open: combining-form rules inferred from attested compounds; ratify. Open: stress/pitch placement in compounds undetermined.]

#### Notes

Pairs with the reinforcer *ṙiiy* (sense 1): an optional emphatic concord particle sitting clause-finally, licensed only by *nocquii* within the LVC and not surviving the adverbial uses (senses 3–4). — *I'm not quite getting myself to pass out rhiiy.*

The frustrative reading (sense 1) is compositional — falling-short semantics + the get-oneself frame + the action's natural endpoint — not separately encoded.

Has both high scope (sense 1) and low scope (sense 2), in contrast to *skwkw* (high-scope only). The split follows from the degree-of-approximation core, which can target a whole event or the realization-level within an event.

[Open: glossing convention for nested negation. Open: distribution across the three get-oneself readings (backdrop, effortful self-benefit, threshold) and the end-up frame — whether even, or favoring some; and whether the effortful self-benefit reading admits *nocquii* at all. For `verbal-system.md` §9.]

---

### nocquiiayo

#### Etymology
*nocquii-* "a small lack" + *ayo* "joe; coffee" (base not yet an entry; GA slang *joe* → derivation [Open]). Decaffeinated coffee — coffee falling short of full coffee.

**Part of speech:** n.  **IPA:** [Open].  **Foot:** [Open].

**Domains:** drink.

Phonological development: *nocquii-* + vowel-initial base. [Open: the *nocquii* Morphology section specifies a linker *-e-* before vowel- or rhotic-initial bases, predicting *nocquiieayo*; headword *nocquiiayo* has no linker — reconcile combining-form rule.]

Cross-refs: *nocquii* (deriving prefix); *ayo* "joe; coffee" (base, not yet an entry); *nocquiie-rhóųzǫ*, *nocquiisspriį* (parallel *nocquii-* compounds).

#### Definition

1. *(n.)* decaffeinated coffee; decaf.

---

### nocquiie-rhóųzǫ

#### Etymology
*nocquii-* "a small lack" + *rhóųzǫ* "chromosome" (base not yet an entry; GA source and derivation [Open]). Named for the chromosomal difference characteristic of the condition.

**Part of speech:** n.  **IPA:** [Open].  **Foot:** [Open].

**Domains:** people, health.

Phonological development: *nocquii-* + rhotic-initial base takes the linker *-e-* (see *nocquii* Morphology). Base derivation [Open].

Cross-refs: *nocquii* (deriving prefix); *nocquiiayo*, *nocquiisspriį* (parallel *nocquii-* compounds).

#### Definition

1. *(n.)* Down syndrome.

---

### nocquiisspriį

#### Etymology
*nocquii-* "a small lack" + *spriį* "spring" (base not yet an entry; GA *spring* → derivation [Open]; nasalized vowel from /ŋ/). The period after February that is nominally spring but still feels like winter.

**Part of speech:** n.  **IPA:** [Open].  **Foot:** [Open].

**Domains:** weather, time.

Phonological development: at the *nocquii-* + *spr-* junction, the dropped coda /ʔ/ geminates the following /s/ → /sː/ (spelled *ss*); final nasalization from *spring*'s /ŋ/ transferred to vowel. Base derivation [Open].

Cross-refs: *nocquii* (deriving prefix); *nocquiiayo*, *nocquiie-rhóųzǫ* (parallel *nocquii-* compounds).

#### Definition

1. *(n.)* the cold, gray period after February when it is nominally spring but the weather is still wintry; roughly March.

---

### noé

#### Etymology

Two GA phrases that fell together. Both are accented on their **second** element — *in a
WAY* and *no, WAY!* — so both place stress on the final vowel, and neither retains
prominence on *no-*. The outcome is one form with two unrelated sources:

1. *in a way* — GA /ɪn ə ˈweɪ/, a pragmatic hedge grammaticalized as a clause-final modal adverb.
2. *no way* — GA /noʊ ˈweɪ/, emphatic refusal or disbelief.

**Part of speech:** adv./interj.  **IPA:** /noˈɛ/  **Foot:** (L)(ˈL).

**Domains:** hedges, talking.

Phonological development (sense 1, < *in a way*): /ɪ/→/o/ [Open: /ɪ/→/o/ after initial /n/ — rule not in §4; flagged in pending phonology session]; coda /n/→∅ (E1) + S1 nasalizes — nasalization lost or absorbed [Open]; /ə/→∅ (E4); /w/→/ɻ/ (§4.4.1); intervocalic /ɻ/ + no prior /h/ → M1 plain onset → R-Assim → /ɾ/ → E1 elides; /eɪ/→/ɛ/ [Open: /eɪ/→/ɛ/ shortening path].

Phonological development (senses 2–3, < *no way*): /noʊ/→/no/; /w/→/ɻ/→M1→/ɾ/→E1 elides; /eɪ/→/ɛ/ [Open] (parallel to sense 1).

#### Definition

1. *(adv.)* in a way; sort of; somewhat. Clause-final position.
2. *(interj.)* no way!; absolutely not.
3. *(adv.)* by no means.

Position and turn shape disambiguate: sense 1 is clause-final and phrase-internal; senses 2–3 stand alone or open a turn.

#### Notes

**Merged from a former pair (August 2026).** This entry previously stood as two headwords,
*noé* "in a way" and *nóè* "no way," described as a pitch-accent minimal pair in which
*nóè* kept "a residual high pitch on *no* (GA primary stress)." That derivation rested on a
**NO** way! reading of the GA source. The ordinary realization is *no WAY!*, which leaves
*no* unstressed — so there was never a first-syllable prominence for the conlang to inherit,
and the two words are homophonous. Author ruling, 2026-08-12.

**The ruling stands; its original acoustic citation does not (2026-08-17).** The measurement
first offered in support — "no V₁ pitch peak, mean contour flat, +1.8 Hz early-to-late" — was
taken from a corrupted extraction that measured the spoken English slate numbers rather than
the words, and is withdrawn. The merger never depended on it: it rests on the GA claim about
*no WAY!*, which is decidable without any recording. Re-measured on corrected, content-verified
audio, the two former headwords have near-identical mean F0 contours and a centroid difference
of −0.7 pp — consistent with homophony, though at three usable repetitions it establishes
nothing on its own. See `planning/audio-pipeline-plan.md` §7.

A durational difference between the two senses was previously reported here (sense 2 running
280 ms longer in 5 of 5 blocks) and is **withdrawn** — it was the difference between the
spoken numerals *five* and *six*, which recurred in every block because the slate is the item
number and does not rotate with reading order. On corrected audio the difference is −37 ms
with a standard deviation of 150 ms. Nothing was encoded on it, so nothing here changes.

[Open: whether the final syllable's pitch is variable in this and other final-stressed
words — see `phonology.md` §5.4 and `orthography.md` §3.7. The spelling does not record
prosodic pitch, so the answer does not change how the word is written.]

---

### nóeiíe

#### Etymology
*no idea* — GA /noʊ aɪˈdiə/, colloquial response particle reduced to a single phonological word.

**Part of speech:** interj.  **IPA:** /noɛˈiɛ/  **Foot:** [Open].

**Domains:** talking, mind.

Phonological development: /n/→/n/; /oʊ/→/o/; /aɪ/→/ɛ/ [Open: /aɪ/→/ɛ/ short reflex — distinct from established /eː/ and /i/ pathways; conditioning unresolved]; /d/→/ɾ/ (tap merger, §4.4.1) → intervocalic → E1 elides; /ɪ/→/i/ [Open: tense promotion]; /ə/→/ɛ/ [Open: E5 normally gives /a/; /ɛ/ here possibly front-vowel assimilation].

#### Definition

1. *(interj.)* no idea; I don't know; beats me.

---

### nokw

#### Etymology
*not quite* — the reduced negator; a clipped form of *nocquii* (< *not quite*). See *nocquii*.

**Part of speech:** aux./adv.  **IPA:** /noˈkw̩/  **Foot:** [Open].

**Domains:** little-words.

Phonological development [Open]: reduction of *nocquii* /nokʷːi/ → /nokw̩/ (final vowel → syllabic /w̩/; degemination).

#### Definition

1. (aux./adv.) not quite; not really — reduced negator. Cf. *nocquii*.

---

### noö

#### Etymology
*annoy* — GA /əˈnɔɪ/.

**Part of speech:** v.  **IPA:** /noe/  **Foot:** (ˈH) [Open: diphthong weight].

**Domains:** feelings.

Phonological development: initial /ə/→∅ (E3); /n/→/n/; /ɔɪ/→/oe/ (choice smoothing, `phonology.md` §4.4.8).

Cross-refs: *boö* (parallel /ɔɪ/→/oe/).

#### Definition

1. to annoy; to irritate; to bother.

---

### noös

#### Etymology
*noise*.

**Part of speech:** n.  **IPA:** /ˈnoez/  **Foot:** (ˈH) [Open: tied to the `oö` mora question].

**Domains:** sounds.

Phonological development: /ɔɪ/→/oe/ (choice smoothing); final /z/ — non-onset `s` = /z/.

Cross-refs: *noö* "to annoy" — near-homophone pair (/noe/ ~ /noez/).

#### Definition
1. noise; an (unidentified or unwanted) sound.

---

### nous

#### Etymology
*notice* — the other half of the convergent pair (see *nox*).

**Part of speech:** v.  **IPA:** /ˈnoːs/  **Foot:** (ˈH).

**Domains:** mind.

Phonological development: /oʊ/→/oː/ (regular long reflex — the pair diverges precisely here: *nox* took the short reduction); medial /t/ → ∅ [Open: flap elision]; /ɪs/→`s`.

Cross-refs: *nox*; *ouss* (August) is unrelated. Connective offspring *nousso* ×2 (`language_reference.md` §3.8).

#### Definition
1. to notice; to perceive (any modality; visual by default). 2. *(get-oneself)* to happen to perceive; *(imperfect)* first-noticing.

---

### nóus·shé

#### Etymology
*in a nutshell* — grammaticalized as a summary matrix particle (MP.SUMM).

**Part of speech:** aux. (matrix particle, MP.SUMM).  **IPA:** /noːsˈʃɛ/  **Foot:** [Open].  **[IPA Open.]**

**Domains:** little-words, talking.

Phonological development [Open]: *in a nutshell* heavily reduced; `óu` /oː/ (pitch accent, unmarked in IPA); `s` /s/; `·` between `s` and `sh` (`orthography.md` §2.2); `sh` /ʃ/; `é` /ɛ/ (stress, formal register).

#### Definition

1. (matrix particle) in a nutshell; to summarize. Tenseless. Cf. *res* (`verbal-system.md` §11).

---

### nox

#### Etymology
*note* — convergent pair with *nous* (< *notice*): two etyma converged in form and territory while remaining distinct lexemes (`terminology-registry.md`).

**Part of speech:** v.  **IPA:** /ˈnoʔ/  **Foot:** (ˈL) [Open].

**Domains:** mind.

Phonological development: /oʊ/→/o/ (short reduction — content-verb attestation for §5.2); /t/→/ʔ/ (coda glottaling) `x` (§2.7).

Cross-refs: *nous*; distinct from topic *no/nou* and matrix *no*; connective offspring *noxo*, *not·ho* (`language_reference.md` §3.8).

#### Definition
1. to note; to attend to deliberately. 2. *(volitive perfect)* to commit to memory; to memorize — *beąhen nouret*. 3. to mind; to keep in mind.

#### Morphology
Concord *nounet* (progressive-shaped); *nouret* (past-derived, < *noted*, the *meirx* pattern); *nou·et* (stem + definite-object *-et*).

---

### o (interj.)

#### Etymology
*oh* — the quote-opener: introduces a following direct quotation. One of three homophonous *o* lemmas (article *o (art.)*, quotative verb *o (quot.)*, this quote-opener), disambiguated by the parenthetical tag.

**Part of speech:** interj./part.  **IPA:** /ˈo/  **Foot:** (ˈL) [Open].

**Domains:** talking, little-words.

Phonological development: *oh* /oʊ/ → /o/.

#### Definition

1. (quote-opener) oh — marks the onset of a direct quotation. Cf. *o (quot.)*, quotation particle *quo*, *ohei*.

---

### o (quot.)

#### Etymology
*go* — the quotative "say" use of GA *go* ("and I go, 'no way'"), narrowed to a dedicated speech-report verb. Intransitive; obligatorily takes an ideophone complement.

**Part of speech:** v. (quotative).  **IPA:** /ˈo/  **Foot:** (ˈL) light monosyllable [Open].

**Domains:** talking.

Phonological development: onset /ɡ/ → ∅ [Open: word-initial /ɡ/-drop — not in §4.4; cf. soft-six tapping, which targets *intervocalic* /ɡ/]; /oʊ/ → /o/ (monophthongization). Suppletive perfect *ṙenx* < *went* /wɛnt/: /w/ → /ɻ/ (§4.4.1); /ɛ/ retained; coda /nt/ → /n/ + glottal /ʔ/, spelled *tt* (`orthography.md` §2.7) → /ˈɻɛnʔ/.

Cross-refs: the three homophonous *o* lemmas are disambiguated by a parenthetical tag — article *o (art.)* [pending entry], this quotative verb *o (quot.)*, and quote-opener *o (interj.)* (< *oh*); quotation particle *quo* (`verbal-system.md` Quotation §).

#### Definition

1. (quotative) to say; to go (introducing reported speech or an ideophone). Perfect *ṙenx*.

---

### o (thanks)

#### Etymology
*owe* — from *(I) owe (you)*.

**Part of speech:** interj.  **IPA:** /ˈo/  **Foot:** [Open].

**Domains:** talking.

Phonological development: /oʊ/ → /o/.

Cross-refs: *ou bélló*, the stronger form. Homophonous with *o (interj.)* and *o (quot.)*.

#### Definition

1. thanks; thank you. — <!-- example: E075 --><!-- preview E075 · auto-generated from examples.md · do not edit -->*O! Rímmase benh.* "Thanks! I got myself mint."<!-- /preview -->

---

### ohei

#### Etymology
*oh hey* — direct-question marker.

**Part of speech:** part.  **IPA:** /oˈhei/  **Foot:** [Open].

**Domains:** little-words, talking.

Phonological development: *oh* /o/ + *hey* /hei/ `ei`.

#### Definition

1. (part.) direct-question marker; opens a direct question.

---

### ohií

#### Etymology
Source not recorded [Open]. GA *oh hi* would fit.

**Part of speech:** interj.  **IPA:** /oˈhi/  **Foot:** [Open].

**Domains:** talking.

Cross-refs: *óhó* "hey".

#### Definition

1. hello.

---

### oho

#### Etymology
*oh I see* — GA /oʊ aɪ siː/, colloquial acknowledgment phrase. Grammaticalized as a realization interjection.

**Part of speech:** interj.  **IPA:** /oˈho/  **Foot:** (L)(ˈL).

**Domains:** talking.

Phonological development: /oʊ/→/o/; /aɪ/→∅ [Open: absorbed]; /s/→/h/ (§4.4.1 debuccalization); /iː/→/o/ [Open: /iː/→/o/ pathway not in §4.4.2]. Stress stayed on the final vowel.

#### Definition

1. *(interj.)* oh I see; aha; I understand now. — recognition, realization.

---

### óhó

#### Etymology
*oh hey* / *hey* — GA /heɪ/ or /oʊ ˈheɪ/, attention-getting interjection.

**Part of speech:** interj.  **IPA:** /ˈoho/  **Foot:** (ˈL)(L).

**Domains:** talking.

Phonological development: [Open: full derivation unclear — /h/ retention in onset; /oʊ/→/o/; /eɪ/→/o/ [Open: /eɪ/→/o/ not in §4.4.2]].

#### Definition

1. *(interj.)* hey!; hi!; (attention-getter, greeting).

---

### ospii

#### Etymology
*speak* — with prothetic /o/. In the combining form with *-wth* (< *with*), the etymological /k/ is rescued: *ospokwth* "speak with."

**Part of speech:** v.  **IPA:** /oˈspi/  **Foot:** (ˈL)(L) [Open].

**Domains:** talking.

Phonological development: prothetic /o/ before the /sp/ cluster [Open: epenthetic-/o/ prothesis]; /sp/ retained (s cluster-protection, §4.4.1); /i/ retained; coda /k/ → ∅ (coda purge, Stratum 5) — it returns under inflection (the fossil resurrection, §4.4.14). Combining form *ospokwth*: coda /k/ + /w/ of *with* → /kʷ/ (labial rescue, §4.4.11 morphophonological extension [Settled] — the velar special case of the fossil resurrection); /θ/ `th` from *with*; nucleus /i/ → /o/ [Open: vowel alternation in the combining form]. (Progressive *ospiihiį*: with no /w/-suffix the same /k/ instead breathes to /h/, §4.4.14.)

#### Definition

1. to speak; to talk.
2. (combining form *ospokwth*) to speak with; to converse with.

---

### osquihii

#### Etymology
*squeaky(-clean)* — the cleanliness sense, clipped of *clean*.

**Part of speech:** adj.  **IPA:** /oskʷiˈhiː/  **Foot:** [Open].

**Domains:** qualities, home.

Phonological development: prothetic /o/ (squeaky prothesis); GA /skw/ intact as /s/ + /kʷ/ (transcription /kw/ → /kʷ/ 2026-09-27, /kʷ/ promoted to a phoneme); medial /k/→/h/ (k-breathing — the `-hii` is etymological, not the predicative element); final /i/→/iː/ under stress.

#### Definition
1. clean; spotless. — *aą osquihii hii* "on the spotless side" (the second *hii* is the predicative element, `language_reference.md` §3.3).

---

### ossii

#### Etymology
*outside* — the outdoors; the exterior.

**Part of speech:** n.  **IPA:** /oˈsːiː/  **Foot:** (L)(ˈH) [Open].

**Domains:** places, nature.

Phonological development: /aʊ/→/o/ (mouth merger); /ts/ → /sː/ at the seam [New rule needed: /ts/-cluster coalescence to /sː/]; /aɪ/→/iː/ (price splinter); coda /d/ → ∅.

#### Definition
1. the outside; the outdoors. 2. the exterior (of a thing).

---

### ou bélló

#### Etymology
*owe a buttload* — "I owe you a lot".

**Part of speech:** interj.  **IPA:** /oː bɛˈlːo/  **Foot:** [Open].

**Domains:** talking.

Phonological development: *owe a* → /oː/ `ou` (smoothing, §4.4.10); /ʌ/ → /ɛ/ (an exception: STRUT after /b/ regularly gives /ɐ/, the money vowel, §4.4.8, which would be *ballo*); /tl/ → /lː/ [Open]; /oʊ/ → /o/; coda /d/ → ∅ (need-clipping, §4.4.11). The first acute is the pitch accent, on the vowel that was loud in *BUTTload*; the second is the stress.

Cross-refs: *o (thanks)*.

#### Definition

1. thank you very much.

---

### oudhea

#### Etymology
*over there* — distal locative deictic "there."

**Part of speech:** adv.  **IPA:** /oːˈðɛː/  **Foot:** [Open].

**Domains:** places, little-words.

Phonological development: *over* → `ou` /oː/ (/v/→∅; /ər/ smoothed); *there* → `dhea` /ðɛː/ (/ð/ retained; /ɛr/→/ɛː/ `ea`).

#### Definition

1. (adv.) there; over there (distal). Cf. *ṙeiiém* "here."

---

### ouhé

#### Etymology
*go ahead* — fixed as a courtesy formula. It is not a use of the go-ahead frame (author, 2026-12-23).

**Part of speech:** interj.  **IPA:** /oːˈhɛ/  **Foot:** [Open].

**Domains:** talking.

Phonological development: /ɡ/ → ∅ [Open: initial /ɡ/-drop, as in *o (quot.)*]; /oʊ.ə/ → /oː/ `ou` (smoothing, §4.4.10); /h/ retained; coda /d/ → ∅ (need-clipping, §4.4.11).

Cross-refs: *ounahé*, the verb frame.

#### Definition

1. go ahead; after you.

---

### ounahé

#### Etymology
*going ahead* — the ongoing form of the go-ahead frame.

**Part of speech:** v. (frame)  **IPA:** /oːnɐˈhɛ/  **Foot:** [Open].

**Domains:** little-words, having.

Cross-refs: *ouhé*, the courtesy formula; *énrp*, *rímmase*, *rímmii* (the other frames).

#### Definition

1. going ahead: a deliberate choice. Over a thing it fuses with *with*: *ounahéth* /oːnɐˈhɛθ/ "going ahead with", one word. See `verbal-system.md` §2. — <!-- example: E064 --><!-- preview E064 · auto-generated from examples.md · do not edit -->*Ounahéth benh.* "I'm going ahead with mint."<!-- /preview -->

---

### ouss

#### Etymology
*August* — GA /ˈɔːɡəst/, proper noun. Formerly headworded *ouś* /ˈoːs/ (respelled 2026-09-27, author ruling).

**Part of speech:** proper n.  **IPA:** /ˈoːsː/  **Foot:** (ˈH).

**Domains:** time.

Phonological development: /ɔː/→/oː/ (back long vowel; written `ou`); /ɡ/→/ɾ/ (tap merger, §4.4.1) → intervocalic → E1 elides; /ə/→∅ (E3); word-final /st/ → the long sibilant /sː/ `ss` (the fates of /st/, `phonology.md` §4.4.7).

#### Definition

1. August (the month).

---

### ǫ

#### Etymology
*own* — survives for neutral mere-having beside the possession construction.

**Part of speech:** v.  **IPA:** /ˈõ/  **Foot:** (ˈL) [Open].

**Domains:** having.

Phonological development: /oʊn/ → coda /n/ collapses into nasalization (§3.6) → /õ/.

#### Definition
1. to own; to have (neutral, non-constructional) — division of labor with `verbal-system.md` §13.1.

#### Morphology
Imperfect *ǫiį* /õĩː/ "owning": the GA *-ing* surfaces as nasalized /ĩː/ (`iį` = `ii` with the ogonek on the second `i`) — the first attested *-ing* reflex; see changelog.

---

### paayiis

#### Etymology
*apologize* — to apologize, to say sorry. Cf. the interjection *paayiis* "apologies" (< *apologies*).

**Part of speech:** v.  **IPA:** /pɑˈjiz/  **Foot:** (H)(ˈL) [Open].

**Domains:** talking, feelings.

Phonological development: heavy reduction of /əˈpɑːlədʒaɪz/. Initial /ə/ → /ɑ/ `aa` (or lost) [Open]; /p/ retained; intervocalic /l/ → /j/ (dark-l vocalization adjacent to a vowel, §4.4.4); medial /ədʒ/ syncopated [Open: medial-syllable loss]; /aɪ/ → /i/ (short /aɪ/ reflex, §4.4.2 candidate); final /z/ (non-onset `s` = /z/, `orthography.md` §2.2). Preterite/perfect *paayiist* [Open: pending §3.22 morphophonology / B12].

#### Definition

1. to apologize; to say sorry.

---

### paayiis

#### Etymology
*apologies* — the interjection "(my) apologies." Cf. the verb *paayiis* "to apologize."

**Part of speech:** interj.  **IPA:** /pɑˈjis/  **Foot:** [Open].

**Domains:** talking.

Phonological development: as *paayiis* (< *apologize*), with final `s` /s/ for the interjection *apologies*.

#### Definition

1. (interj.) apologies!; my apologies. Cf. *paayiis* (v.).

---

### pikwp

#### Etymology
*pick up* — fused phrase; inherits GA *pick up*'s polysemy. Formerly headworded *pikkp* /ˈpikːp/ (respelled 2026-09-27, author ruling).

**Part of speech:** v.  **IPA:** /ˈpikw̩p/  **Foot:** [Open: to be redone after the respelling].

**Domains:** having, home.

Phonological development: word-initial /p/ resists voicing; /ɪ/→/i/ [Open: tensing]; *up*: /ʌ/ → syllabic /w̩/ before the labial /p/, written ⟨w⟩ after ⟨k⟩ as in *baenkw*, *nokw* (⟨kw⟩ in a coda = /k/ + syllabic /w̩/) [Open: the vowel's rounding by the following /p/ — cf. the labial transfer in *skwkw*]. The former analysis — appendix /ɨ/-deletion plus a fusion-boundary geminate /kːp/ — is withdrawn with the respelling; the lexicon no longer has a plain geminate [kː].

#### Definition
1. to pick up; to grab and lift. 2. to pick up (information); to learn in passing. 3. to pick up; to tidy.

#### Morphology
Compound-incorporating forms *pikboṙo*, *piknib·oṙo* (with *-oṙo*; `verbal-system.md` §4.2.2). Concord [Open: surface form].

---

### piquo

#### Etymology
*pick out* — GA /pɪk ˈaʊt/, phrasal verb. *Out* particle grammaticalized with /ʔ/-drop (cf. *ṙiiysseannou*).

**Part of speech:** v.  **IPA:** /pɪˈkʷoː/  **Foot:** (L)(ˈH).

**Domains:** having.

Phonological development: /p/→/p/ (blocked before /ɪ/); /ɪ/→/ɪ/; coda /k/ labializes absorbing *out*'s /aʊ/ → /kʷ/ [Open: same mechanism as *piiquóa*]; /aʊ/→/oː/; coda /t/→/ʔ/ (E2a) → drops (grammaticalized *out* /ʔ/-drop, §4.4.3 E2d). Stress stayed on the final vowel.

Cross-refs: *ṙiiysseannou* (parallel grammaticalized *out* /ʔ/-drop).

#### Definition

1. to pick out; to select; to choose.

---

### piiem

#### Etymology
*P.M.* — the initialism (afternoon/evening).

**Part of speech:** n.  **IPA:** /ˈpiɛm/  **Foot:** [Open].

**Domains:** time.

Phonological development: spelled-out initialism — letter-names *P* /piː/ + *M* /ɛm/ → /ˈpiɛm/, stress on the first letter-name. Cf. *nopiiem* "(in the) evening" (< *on the P.M.*) (propagated 2026-06-22, `verbal-system.md` §12 / `ideophones.md`).

#### Definition

1. P.M.; the afternoon/evening.

---

### piiquóa

#### Etymology
*peek over at* — GA /piːk ˈoʊvər æt/, periphrastic phrase lexicalized as a single verb.

**Part of speech:** v.  **IPA:** /piˈkʷo.ɐ/  **Foot:** (L)(ˈH) [Open].

**Domains:** mind, body.

Phonological development: /p/→/p/ (blocked before /i/, §4.4.1 /p/→/b/ rule); /iː/→/i/ [Open: /iː/ shortening]; coda /k/ of *peek* labializes absorbing onset /w/ of *over* → /kʷ/ [Open: /k/ labialization mechanism]; /oʊ/→/o/; /v/→∅ or /ɾ/ → elides [Open]; /ər/→∅ (E3+E1); /æ/→/ɐ/ `a` (unraised: the patter vowel, §4.4.8).

#### Definition

1. to peek over at; to glance toward; to sneak a look at.

---

### pons

#### Etymology
*upon us* — grammaticalized as an existential/presentational particle.

**Part of speech:** part.  **IPA:** /ˈpons/  **Foot:** [Open].

**Domains:** little-words.

Phonological development: *upon us* /əˌpɑn ˈʌs/ → /pons/ (initial /ə/ lost; /ʌs/ → coda /s/; final /s/ voiceless, written `s`).

#### Definition

1. (existential/presentational particle) there is/are; presents a new referent. (`language_reference.md` §4.)

---

### pox

#### Etymology
*pout* — GA /paʊt/.

**Part of speech:** v.  **IPA:** /poʔ/  **Foot:** (ˈH).

**Domains:** feelings, body.

Phonological development: /p/→/p/; /aʊ/→/o/ (§4.4.2 /au, or/→/o/); coda /t/ → /ʔ/ (coda glottaling, §4.4.11 — exceptionless for singleton coda /t/, author ruling 2026-09-25; formerly transcribed as a retained /t/; spelling keeps ⟨t⟩ pending the ⟨x⟩ respell).

#### Definition

1. to pout.
2. to sulk; to brood petulantly.

---

### quo

#### Etymology
*quote* — the quotation particle. Merges with *res* → *resquo* (layering a personal/quoted source onto indirect evidence; `verbal-system.md` §12).

**Part of speech:** part.  **IPA:** /ˈkʷo/  **Foot:** [Open].

**Domains:** little-words, talking.

Phonological development: *quote* /kwoʊt/ → /kʷo/ (`qu` /kʷ/; /oʊ/→/o/; coda /t/→∅).

#### Definition

1. (quotation particle) marks a quotation/quoted source. Merger form *resquo* (*res* + *quo*). Cf. *o (interj.)*, *o (quot.)*.

---

### reax

#### Etymology
*get it* — caused motion "bring, take, fetch." The extended form *reato* incorporates the *it* object; a further extension *reaxo* "get it to" (geminate /tː/ from *it* + *to*) also lives under this lemma, **not** as a separate headword (B12 elicitation, 2026-06-23).

**Part of speech:** v.  **IPA:** /ˈɾɛːʔ/ (extended *reato* /ɾɛːˈto/)  **Foot:** (ˈH) / (H)(ˈL) [Open].

**Domains:** having, travel.

Phonological development: /ɡ/ → /ɾ/ (soft-six tapping → onset; written `r`); /ɛ/ → /ɛː/ `ea` [Open: lengthening]; coda /t/ → /ʔ/ in the bare form (coda glottaling, §4.4.11 — exceptionless for singleton coda /t/, author ruling 2026-09-25; formerly transcribed as a retained /t/; spelling keeps ⟨t⟩ pending the ⟨x⟩ respell); the /t/ surfaces as an onset in *reato* and as geminate /tː/ in *reaxo*; in *reato*, the *it* object surfaces as a final /o/ [Open: object incorporation].

#### Definition

1. to bring; to take; to fetch (caused motion). Extended form *reato* "get it / bring it."

---

### reąs

#### Etymology
*Venus* — GA /ˈviːnəs/, proper noun.

**Part of speech:** proper n.  **IPA:** /ˈɾɛ̃ːs/  **Foot:** (ˈH).

**Domains:** nature.

Phonological development: /v/→/ɾ/ [Open: /v/ before front vowel /iː/ → tap merger; see /v/ conditioning]; /iː/→/ɛː/ [Open: /iː/→/ɛː/ pathway not in §4.4.2]; /n/→∅ (E1) + S1 nasalizes adjacent vowel → /ɛ̃ː/ (written `eą`); /ə/→∅ (E4); coda /s/→/z/ (non-onset) → devoiced → `s`.

#### Definition

1. Venus (the planet).

---

### récquiís

#### Etymology
*likewise* — GA /ˈlaɪkˌwaɪz/.

**Part of speech:** adv.  **IPA:** /ˈɾɛkʷːis/  **Foot:** (ˈH)(L).

**Domains:** hedges.

Phonological development: /l/→/ɻ/ [Open: /ɫ/→/ɻ/ candidate rule — dark-l vocalization; see pending phonology session]; /aɪ/→/ɛ/ [Open: /aɪ/→/ɛ/ short reflex]; coda /k/ + *wise* onset /w/ → geminate /kʷː/ [Open: labialization and gemination mechanism]; /aɪ/ of *wise* → /ɪ/ [Open]; coda /z/→/s/ — **lexical** devoicing idiosyncratic to this item, *not* the general word-final rule (which retains /z/; `orthography.md` §2.2), hence spelled `s`.

#### Definition

1. likewise; similarly; in the same way.

---

### réii

#### Etymology
*dairy* — GA /ˈdeɪri/.

**Part of speech:** n.  **IPA:** /ˈɾɛ.i/  **Foot:** [Open: was (L)(ˈL) before the 2026-11-16 stress correction].

**Domains:** food.

Phonological development: /d/→/ɾ/ (tap merger, §4.4.1); /eɪ/→/ɛ/ [Open: /eɪ/→/ɛ/ shortening — distinct from established /eɪ/→/eː/]; medial /ɹ/→/ɻ/ → M1 (no /h/ onset) → plain /ɻ/ onset → R-Assim → /ɾ/ → E1 (intervocalic) elides; /i/→/i/ retained.

#### Definition

1. dairy; dairy products collectively.
2. milk.

---

### rékriiá

#### Etymology
*yakitty-yak* — GA /ˈjækɪtiˌjæk/, expressive reduplication for idle/dialect chatter; the GA exonym *Rickety Yak* is this word. Supersedes the earlier headword *rékriiyä* in form (§2.6 of `phase4-triage-saying-2026-06.md`).

**Part of speech:** ideophone (IDEO); verbalizes with concord — *rékriiákm* "chatting" (v.).  **IPA:** /ɾɛkɾiˈɐ́/ (verbalized *rékriiákm* /ɾɛkɾiˈɐ́km/)  **Foot:** [Open] (ultimate-syllable stress — an ideophone-class licence, `ideophones.md`).

**Domains:** sounds, talking.

Phonological development: first /j/ → /ɻ/ (§4.4.1) → R-Assim → /ɾ/, written `r`; /æ/ → /ɛ/ [Open: /æ/→/ɛ/ without preceding nasal — distinct from the established nasal pathway] `e`; /k/ retained in cluster; /ɪ/ → ∅ (E3); /t/ → /ɾ/ (tap merger), written `r`; /i/ → `ii`; the second-foot /jæk/ reduces to a final /ɐ/ `á` — second /j/ → ∅, /æ/ → /ɐ/, coda /k/ → ∅ (coda purge) — the word carrying ideophone ultimate stress (acute `á`), with a pitch accent on the first syllable (author ruling 2026-11-15/16).

#### Multimodality
Conventionally co-produced with a **wrist-rotation gesture** glossable as "and so on" (shared with *baawouwou*). See `ideophones.md` §6.

#### Definition

1. (ideophone) speaking in dialect; idle/rambling speech; "and so on." Obligatory ideophone after the quotative verb *o* (*… o, rékriiá*).
2. (verbalized *rékriiákm*) to chatter; to talk incessantly and idly; to ramble; to go on and on.

---

### renw

#### Etymology
*dinner* — the day's main meal.

**Part of speech:** n.  **IPA:** /ˈɾɛnw̩/  **Foot:** (ˈL) with syllabic /w̩/ appendix [Open].

**Domains:** food.

Phonological development: /d/→/ɾ/ (soft six); /ɪ/→/ɛ/ [Open: lowering, with *bényǫ*]; /ər/→/w̩/.

#### Definition
1. dinner; the main meal.

---

### réquií

#### Etymology
*victory* — GA /ˈvɪktəri/. Formerly headworded *rékwıì* (respelled 2026-09-27, author ruling: ⟨qu⟩ spells /kʷ/ at the start of a syllable).

**Part of speech:** n.  **IPA:** /ɾɛˈkʷi/  **Foot:** (L)(ˈL) [Open: /kʷ/ onset weight].

**Domains:** play, feelings.

Phonological development: /v/→/ɾ/ [Open: /v/ before front vowel /ɪ/ → tap merger rather than /b/; see /v/ conditioning open question]; /ɪ/→/ɛ/ [Open: /ɪ/→/ɛ/ after onset — rule not in §4]; /kt/ cluster → /kʷ/ [Open: /k/+/t/ → labialized /kʷ/ mechanism]; /ə/→∅ (E3); final /i/ retained.

#### Definition

1. victory; win; success.

---

### réréyx

#### Etymology
*narrate* — GA /nəˈɹeɪt/.

**Part of speech:** v.  **IPA:** /ɾɛˈɾɛjʔ/  **Foot:** (L)(ˈH).

**Domains:** talking.

Phonological development: /n/→/ɾ/ (tap merger, §4.4.1); /ə/→/ɛ/ (initial unstressed /ə/→/ɛ/, §4.4.2); /ɹ/→/ɻ/→R-Assim→/ɾ/ (since /ɾ/ from /n/ present); /eɪ/→/ɛj/ [Open: /eɪ/→/ɛj/ near-preservation, not full /ɛː/ shift]; coda /t/ → /ʔ/ (coda glottaling, §4.4.11 — exceptionless for singleton coda /t/, author ruling 2026-09-25; formerly transcribed as a retained /t/; spelling keeps ⟨t⟩ pending the ⟨x⟩ respell).

#### Definition

1. to narrate; to tell (a story); to recount.

---

### res

#### Etymology
*I guess* — grammaticalized as the general indirect-evidential matrix particle (MP.GUESS); **supersedes *piies***. Tense-invariant (GA *I guess* / *I guessed* converge).

**Part of speech:** aux. (matrix particle, MP.GUESS).  **IPA:** /ˈɾɛs/  **Foot:** (ˈL) [Open].

**Domains:** little-words, hedges.

Phonological development: *I guess* /aɪ ɡɛs/ → /ɾɛs/ (/aɪ/ reduced/lost; /ɡ/→/ɾ/ tap onset; /ɛ/ retained; final /s/ `s`).

#### Definition

1. (matrix particle) indirect-evidential: covers hearsay and inference; "I guess; apparently; supposedly." Tenseless. Personal/quoted source layered via *quo* → *resquo*. Supersedes *piies* (`verbal-system.md` §11).

---

### retm

#### Etymology
*get them* — the command form of the get frame.

**Part of speech:** v. (frame)  **IPA:** /ˈɾɛtm̩/  **Foot:** [Open].

**Domains:** little-words, having.

Cross-refs: *rímmii* "got me". Ongoing *retnm* "getting them"; past *ritm* "got them".

#### Definition

1. get them (something): give it to them. See `verbal-system.md` §4.6. — <!-- example: E074 --><!-- preview E074 · auto-generated from examples.md · do not edit -->*Retm benh.* "Get them mint."<!-- /preview -->

---

### ręim

#### Etymology
*name* + *game* — a homophonous merger (`verb-recipe-v2.md` §5.3): both onsets are soft-six members (/n/, /g/), so one rule applied twice collapses the pair.

**Part of speech:** n.  **IPA:** /ˈɾẽim/  **Foot:** (ˈH) [Open].

**Domains:** people, play.

Phonological development: /n/, /g/ → /ɾ/ (soft-six tapping — the merger mechanism); /eɪ/ → /ẽi/ `ęi` by anticipatory nasalization from the **retained** coda /m/ [Open: §3.6 covers nasalization with coda loss; retained-coda case needs a statement].

#### Definition
1. a name — disambiguated in use by *obii* "go by." 2. a game.

---

### rib

#### Etymology
*give* — survives for explicitly volitional transfer beside the possession construction's give-extension.

**Part of speech:** v.  **IPA:** /ˈɾɪb/  **Foot:** (ˈL) [Open].

**Domains:** having.

Phonological development: /g/→/ɾ/ (soft six); /v/→/b/ (labial funnel) — fully regular.

#### Definition
1. to give (deliberately; volition foregrounded) — preferred over the transfer extension with topic-marked definite objects (`verbal-system.md` §13.2).

#### Morphology
Past stem *reib* /ˈɾeib/ < *gave* — the strong verb survives, regular from its own past etymon (the *meirx* pattern).

---

### rímmase

#### Etymology
*got myself* — the past form of the get-oneself frame, first person.

**Part of speech:** v. (frame)  **IPA:** /ˈɾɪmːɐzɛ/ [Provisional]  **Foot:** [Open].

**Domains:** little-words, having.

Cross-refs: *ounahé*, *énrp*, *rímmii* (the other frames).

#### Definition

1. got myself: the result benefits the speaker. Over a thing, it says what one has got. See `verbal-system.md` §3. — <!-- example: E065 --><!-- preview E065 · auto-generated from examples.md · do not edit -->*Rímmase benh, esquúp tóem.* "I got myself mint, two scoops."<!-- /preview --> <!-- example: E070 --><!-- preview E070 · auto-generated from examples.md · do not edit -->*Rímmase thráaweii enhhií a hǫ.* "I got myself strawberry in a cone."<!-- /preview -->

#### Notes

A frame is normally unstressed next to its stem. The acute shows where the stress falls when the frame carries one (author, 2026-12-30; `verbal-system.md` §4.1).

---

### rímmii

#### Etymology
*got me* — a past form of the get frame, with the giver before it.

**Part of speech:** v. (frame)  **IPA:** /ˈɾɪmːi/ [Provisional]  **Foot:** [Open].

**Domains:** little-words, having.

Cross-refs: *retm* "get them"; *rímmase* "got myself".

#### Definition

1. got me (something): gave it to me. See `verbal-system.md` §4.6. — <!-- example: E068 --><!-- preview E068 · auto-generated from examples.md · do not edit -->*Baam rímmii benh.* "Mom got me mint."<!-- /preview --> <!-- example: E073 --><!-- preview E073 · auto-generated from examples.md · do not edit -->*Uu! Baam rímmii thráaweii!* "Ooh! Mom got me strawberry!"<!-- /preview -->

#### Notes

The acute shows where the stress falls when the frame carries one, as in *rímmase* (`verbal-system.md` §4.1).

---

### riprprp

#### Etymology
*drip drip drip* — onomatopoeic reduplication.

**Part of speech:** ideophone (IDEO), onomatopoeia.  **IPA:** /ˈɾɪpɾpɾp/  **Foot:** [Open].  **[IPA Provisional.]**

**Domains:** sounds.

Phonological development: *drip* → /ɾɪp/ reduplicated to /pɾpɾp/ — clusters the core lexicon does not permit (phonotactic licence, `ideophones.md` §5) [Provisional].

#### Definition

1. (onomatopoeia) the sound of dripping; "drip-drip-drip." Enters a clause as an onomatopoeia-object via *-dhs* (`ideophones.md` §4). Canonical class home: `ideophones.md`.

---

### riųs

#### Etymology
*news* — GA /nuːz/. The spelling *riįs* is a **misspelling**, not a variant.

**Part of speech:** n.  **IPA:** /ˈɾɪ̃ːs/  **Foot:** (ˈH) [Open].

**Domains:** talking.

Phonological development: onset /n/ → /ɾ/ (soft-six tapping → onset — the tap being the dialect's phonemicized rhotic), leaving anticipatory nasalization on the vowel; /uː/ → /ɪː/ `iu`, nasalized → /ɪ̃ː/ `ių`; final /z/ → /s/ (devoiced), written `s`.

#### Definition

1. news.

---

### ríirǫ

#### Etymology
*right around* — GA /ɹaɪt əˈɹaʊnd/, directional approximative phrase.

**Part of speech:** adv./prep.  **IPA:** /ɾiˈɾõ/  **Foot:** (L)(ˈH) [Open: nasal vowel weight].

**Domains:** hedges, places.

Phonological development: /ɹ/→/ɻ/→R-Assim→/ɾ/ (two rhotics present); /aɪ/→/i/ [Open: /aɪ/→/i/ short reflex — third candidate alongside /eː/ and /ɛ/; conditioning unresolved]; coda /t/→/ʔ/ (E2a) → drops in this grammaticalized phrase [Open: /ʔ/-drop condition]; /ə/→∅ (E4); second /ɹ/→/ɻ/→/ɾ/ (R-Assim); /aʊ/→/o/ (§4.4.2); /n/→∅ (E1) + S1 nasalizes → /õ/ (written `ǫ`); /d/→∅ (E2b).

#### Definition

1. *(adv.)* right around; approximately; somewhere around.
2. *(prep.)* around; in the vicinity of.

---

### ryuus

#### Etymology
*juice* — literal, plus the energy idiom.

**Part of speech:** n.  **IPA:** /ˈɾʲɨːs/ [Provisional: how strongly the tap is palatalized is not settled]  **Foot:** (ˈH) [Open].

**Domains:** drink.

Phonological development: /dʒ/→/ɾ/ (soft six), with a palatal /j/ coloring the tap, `ry` (author, 2026-12-30) [Open: no other word shows `ry`]; /uː/→/ɨː/ `uu` (goose fronting, §4.4.8); final `s`.

#### Definition
1. juice. 2. energy; vitality — chiefly *oo ryuus* "out of juice" (`verbal-system.md` §6.4).

---

### ṙéalyés

#### Etymology
*wild guess* — GA /waɪld ɡɛs/, idiomatic: a total shot in the dark.

**Part of speech:** interj.  **IPA:** /ɻɛːlˈjɛs/  **Foot:** [Open].

**Domains:** talking, hedges.

Phonological development: /w/→/ɻ/ (§4.4.1); /aɪ/→/ɛː/ (§4.4.2 /ai/→/eː/; written `ea`); /l/ in coda of *wild* retained in cluster /ld/ [Open: E2c targets singleton /l/ only; cluster /l/ exempt — cf. *ṙlth*]; /d/→∅ (E2b); /ɡ/→/ɾ/ (tap merger) → intervocalic → E1 elides; /ɛ/→/ɛ/ (stressed); /s/ falls to coda after /ɡ/-elision → non-onset /s/→/z/→devoiced → `s`.

#### Definition

1. *(interj.)* wild guess; shot in the dark; I'm just guessing.
2. *(interj., stronger)* absolutely no idea; I'm making this up entirely.

---

### ṙeį

#### Etymology
*rain* — GA /reɪn/.

**Part of speech:** n.  **IPA:** /ˈɻɛĩ/  **Foot:** [Open].

**Domains:** weather, nature.

Phonological development: GA rhotic /ɻ/ retained (broad GA "r" = /ɻ/ — no change; written `ṙ`); /eɪ/ → /ɛĩ/ `eį` (nasalized in anticipation of the coda /n/); coda /n/ → ∅ leaving nasalization. Progressive-shaped *ṙeinn* /ˈɻeinː/ "(it's) raining" **[Open: pending §3.22 / B12]**.

#### Definition

1. rain.

---

### ṙeiiém

#### Etymology
*where I am* — proximal locative deictic "here."

**Part of speech:** adv.  **IPA:** /ɻeiɪˈɛm/  **Foot:** [Open].

**Domains:** places, little-words.

Phonological development [Open]: *where* → `ṙei` (/w/→/ɻ/ `ṙ`; /ɛr/→/ei/); *I am* → `iem` /ɪɛm/.

#### Definition

1. (adv.) here; where I am (proximal). Cf. *oudhea* "there."

---

### ṙelkmlkm

#### Etymology
*welcome* — GA /ˈwɛlkəm/, with its ending repeated.

**Part of speech:** n./interj.  **IPA:** /ˈɻɛlkm̩lkm̩/  **Foot:** [Open].

**Domains:** talking.

Phonological development: /w/ → /ɻ/ (§4.4.1); /ɛl/ retained; /kəm/ → /km̩/ (schwa syncope, syllabic /m̩/); then partial reduplication of the ending.

This is the only form. The unreduplicated *belkm* is retired (author, 2026-12-30).

#### Definition

1. welcome! — a greeting to someone who arrives.
2. you're welcome. — the answer to thanks.

---

### ṙemmemmem

#### Etymology
*boom boom boom* — onomatopoeic; a fully reduplicated three-beat form.

**Part of speech:** ideophone (IDEO).  **IPA:** /ɻɛmːɛmːˈɛm/  **Foot:** [Open] (ultimate-syllable stress — ideophone-class licence).  **[IPA Provisional — pending phonology pass, `ideophones.md` §2.]**

**Domains:** sounds, talking.

Phonological development: expressive/onomatopoeic, not a regular derivation; three reduplicated /ɛm/ beats with geminate /mː/ at the beat junctions [Provisional]. Phonotactically exempt (`ideophones.md` §5). Supersedes the earlier spellings *rhémmen·bèm* ~ *rhémm·bèm* (and the brief intermediate *rhémmemmèm*); the beats are marked by gemination, not an interpunct — the interpunct has no beat-defining function, only syllable-division disambiguation (`orthography.md` §3.5). Hub synced 2026-06-22 (`ideophones.md` v1.1).

#### Multimodality
χ back-of-hand rhythmic clap — beats out the bullet-pointed delivery.

#### Definition

1. (ideophone) a bullet-pointed, confident, confrontational manner of argument; "boom, boom, boom." Canonical class home: `ideophones.md`.

---

### ṙemmes

#### Etymology
*reminisce* — nostalgic dwelling, distinct from *bemmw*'s recall event.

**Part of speech:** v.  **IPA:** /ɻɛˈmːɛs/ [Open: geminate straddle]  **Foot:** [Open].

**Domains:** mind, feelings.

Phonological development: GA rhotic /ɻ/ retained `ṙ`; medial /m/ geminated (ambisyllabic phonologization); /nɪs/→/ɛs/ [Open: medial /n/ loss]; final `s`.

Cross-refs: *bemmw*.

#### Definition
1. to reminisce; to dwell in (a memory) with pleasure.

---

### ṙiboöx

#### Etymology
*report* — the written or delivered account.

**Part of speech:** n.  **IPA:** /ɻiˈboeʔ/  **Foot:** (L)(ˈH) [Open].

**Domains:** work, talking.

Phonological development: GA rhotic /ɻ/ retained `ṙ`; /p/→/b/ (pass-out voicing, word-medial — the v4.1 restatement's anchor); /ɔr/→/oe/ (report gliding — the rule's namesake) `oö`; coda /t/ → /ʔ/ (coda glottaling, §4.4.11 — exceptionless for singleton coda /t/, author ruling 2026-09-25; formerly transcribed as a retained /t/; spelling keeps ⟨t⟩ pending the ⟨x⟩ respell).

#### Definition
1. a report; a written account.

---

### ṙiį

#### Etymology
*ring* — the call sense (telephone idiom) and the finger ring.

**Part of speech:** v.; n.  **IPA:** /ˈɻĩː/  **Foot:** (ˈH) [Open].

**Domains:** talking.

Phonological development: GA rhotic /ɻ/ retained `ṙ`; word-final /ɪŋ/ → /ĩː/ — coda /ŋ/ nasalizes the vowel and elides (`iį` = `ii` with the ogonek on the second `i`; the word-final half of the /ŋ/ resolution — see changelog).

Cross-refs: *ṙiitso*.

#### Definition
**Verb:** 1. to call; to ring (someone) up. **Noun:** 1. a ring (jewelry; for the finger).

---

### ṙikriux

#### Etymology
*recruit* — "to be hiring; to recruit." Predominantly used in the progressive ("they're recruiting").

**Part of speech:** v.  **IPA:** /ɻɪˈkɾɪːʔ/  **Foot:** (L)(ˈH) [Open].

**Domains:** work.

Phonological development: GA rhotic /ɻ/ retained `ṙ`; /ɪ/ retained; /kr/ retained as /kɾ/; /uː/ → /ɪː/ `iu`; coda /t/ → /ʔ/ (coda glottaling, §4.4.11), written `x` — anchored, not elided (B12 elicitation, 2026-06-23). Under inflection the etymological /t/ re-exposes (the fossil resurrection, §4.4.14): progressive *ṙikriuiį* (the /t/ taps and elides before /‑ıĩ/), preterite *ṙikriuri* (the /t/ surfaces as the intervocalic tap of /‑ɾi/).

#### Definition

1. to recruit; to be hiring.

---

### ṙiksse

#### Etymology
*you could say* — discourse adverbial/hedge.

**Part of speech:** adv.  **IPA:** /ɻɪkˈsːɛ/  **Foot:** [Open].

**Domains:** hedges.

Phonological development [Open]: heavy reduction of *you could say*; `ss` /sː/ geminate; final /ɛ/.

#### Definition

1. (adv.) you could say; so to speak; in a manner of speaking.

---

### ṙilqui

#### Etymology
*real quick* — softener/mitigator.

**Part of speech:** part. (softener).  **IPA:** /ɻɪlˈkʷɪ/  **Foot:** [Open].

**Domains:** hedges, talking.

Phonological development: *real* → `ṙil` (/ɻ/ `ṙ`; /iəl/→/ɪl/); *quick* → `qui` /kʷɪ/ (`qu` /kʷ/; coda /k/→∅).

#### Definition

1. (softener) real quick; just briefly — mitigates an imposition.

---

### ṙink

#### Etymology
*drink* — the noun; the verb territory belongs to the possession construction (*rímmasea ṙink*).

**Part of speech:** n.  **IPA:** /ˈɻɪnk/  **Foot:** (ˈH) [Open].

**Domains:** drink.

Phonological development: /dɻ/→/ɻ/ [Open: /d/-loss in the cluster — rhotic-instability datum]; /ŋk/ → /nk/ (no /ŋ/ phoneme; [ŋ] allophonic before /k/).

#### Definition
1. a drink; a beverage — the self-benefit showcase in `verbal-system.md` §13.1.

---

### ṙinnw

#### Etymology
*wonder* — a **frame-split** verb: in the get-oneself frame it reads "ask, inquire"; in the go-ahead frame, "doubt, question" (`verbal-system.md` §4.2 frames).

**Part of speech:** v.  **IPA:** /ˈɻɪnːw̩/  **Foot:** (ˈL)(L) [Open] (stress on the initial syllable).

**Domains:** talking, mind.

Phonological development: /w/ → /ɻ/ `ṙ` (§4.4.1); /ʌ/ → /ɪ/ [Open: /ʌ/→/ɪ/ — not in §4.4]; /nd/ → geminate /nː/ [Open: /nd/→/nː/]; GA *-er* /ər/ → syllabic /w̩/ (the GA *-er* → syllabic-*w* appendix, written `w`).

#### Definition

1. (get-oneself frame) to ask, to inquire; to wonder (aloud).
2. (go-ahead frame) to doubt; to question; to have one's doubts.

---

### ṙishisben

#### Etymology
*which is when / which has been* — a clause linker from the convergence of two GA relative phrases.

**Part of speech:** conj.  **IPA:** /ɻɪʃɪzˈbɛn/  **Foot:** [Open].  **[IPA Prov.]**

**Domains:** little-words.

Phonological development [Open]: convergence/merger of *which is when* and *which has been*; `sh` /ʃ/; non-onset `s` /z/; `b` /b/; `en` /ɛn/.

#### Definition

1. (conj.) clause linker — "which is when; whereupon; which has been." (`language_reference.md` §3.8.)

---

### ṙitsstw

#### Etymology
*Rochester* — toponym.

**Part of speech:** proper n.  **IPA:** /ˈɹɪtsstw̩/  **Foot:** (ˈH) with appendix /w̩/ tail.

**Domains:** places.

Phonological development: /tʃ/ → /ts/; E3 schwa elision; /ɻ/ → syllabic /w̩/ in final position.


#### Definition

1. Rochester (the city).

---

### ṙith

#### Etymology
*with* — inherited directly.

**Part of speech:** prep.  **IPA:** /ɻɪθ/  **Foot:** [Open].

**Domains:** little-words.

Phonological development: /w/ → /ɻ/ (§4.4.1); /ɪ/ and /θ/ retained.

Cross-refs: Reduced to *-th* in *ounahéth* "going ahead with" and *énrpth* "ended up with" and *-wth* in *ospokwth* "speak with"; also inside *ṙithoupii*.

#### Definition

1. with (accompaniment, or something added). — <!-- example: E069 --><!-- preview E069 · auto-generated from examples.md · do not edit -->*Rímmase hohó enhhií a rhip ṙith esprínkws.* "I got myself chocolate in a cup with sprinkles."<!-- /preview -->

---

### ṙithoupii

#### Etymology
*without a peep* — adverb "without a peep; silently."

**Part of speech:** adv.  **IPA:** /ɻɪθoːˈpi/  **Foot:** [Open].

**Domains:** sounds, hedges.

Phonological development [Open]: *without* → `ṙithou` (/w/→/ɻ/ `ṙ`; /ð/→/θ/ `th`; /aʊt/→`ou` /oː/); *a peep* → `pii` /pi/.

#### Definition

1. (adv.) without a peep; silently; without a word.

---

### ṙiushp

#### Etymology
*worship* — GA /ˈwɜːrʃɪp/.

**Part of speech:** v.  **IPA:** /ɻɨːʃp/  **Foot:** (ˈH) [Open].

**Domains:** feelings.

Phonological development: /w/→/ɻ/ (§4.4.1); /ɜːr/ (rhotacized mid vowel) → /ɨː/ [Open: /ɜːr/→/ɨː/ unrounding pathway not in §4.4.2]; R-Assim not triggered [Open: rhotacized vowel vocalized rather than producing a separate /ɾ/]; /ʃ/→/ʃ/ retained [Open: confirm /ʃ/ exempt from debuccalization]; /ɪ/→∅ (E3); coda /p/ retained [Open: /p/ not in E2 elision set].

#### Definition

1. to worship; to revere; to idolize.

---

### ṙiwiį

#### Etymology
*rewind* — GA /ˌriːˈwaɪnd/. Two POS consolidated: interjection and adverb/temporal.

**Part of speech:** interj.; also adv./temporal.  **IPA:** /ɻɪˈwĩ/  **Foot:** (L)(ˈH) [Open: nasal vowel weight].

**Domains:** talking, time.

Phonological development: /ɹ/→/ɻ/ (§4.4.1); /iː/→/ɪ/ [Open: /iː/→/ɪ/ shortening/laxing]; /w/→/w/ retained as plain onset; /aɪ/→/i/ [Open: /aɪ/→/i/ short reflex]; /n/→∅ (E1) + S1 nasalizes → /į/ (written `iį`, the ogonek on the second `i`); /d/→∅ (E2b).

#### Definition

1. *(interj.)* rewind; go back; let's start that over; wait, let me back up.
2. *(adv./temporal)* going back to; rewinding to; returning to (an earlier point in narrative or time).

---

### ṙixmmxm

#### Etymology
*nuh-uh* — the GA dismissive interjection. Irregular/expressive path.

**Part of speech:** ideophone (IDEO).  **IPA:** /ɻɪʔˈm̩ːʔm̩/  **Foot:** [Open] (stress on the geminate syllabic *m̩ː*).  **[IPA Provisional.]**

**Domains:** sounds, talking.

Phonological development: the *t*'s surface as glottal stops /ʔ/, and stress falls on a geminate syllabic /m̩ː/ — both phonotactic-class licences (`ideophones.md` §5; `phonology.md` exemption flag). Expressive, not a regular derivation [Provisional].

#### Definition

1. (ideophone) refusal; negation; disagreement; "nuh-uh." (No conventional gesture.) Canonical class home: `ideophones.md`.

---

### ṙii

#### Etymology
*right*. An irregular variant: the regular outcome would keep a final /ʔ/, *ṙiix* (author, 2026-12-29).

**Part of speech:** interj.  **IPA:** /ˈɻi/  **Foot:** [Open].

**Domains:** talking, little-words.

Cross-refs: *eáa*, its opposite.

#### Definition

1. yes.

---

### ṙiib

#### Etymology
*drive* — to drive (a vehicle).

**Part of speech:** v.  **IPA:** /ˈɻib/  **Foot:** (ˈH) heavy monosyllable [Open].

**Domains:** travel.

Phonological development: /dr/ → /ɻ/ `ṙ` [Open: /dr/→/ɻ/ cluster reduction]; /aɪ/ → /i/ `ii` (short /aɪ/ reflex, §4.4.2 candidate); word-final /v/ → /b/ [Open: /v/→/b/ at coda — the /v/-conditioning candidate, pending phonology session]. Progressive-shaped *ṙiimm* (the /v/ returning as /mː/) [Open: pending §3.22 morphophonology / B12].

#### Definition

1. to drive (a vehicle).

---

### ṙiitso

#### Etymology
*reach out* — initiating contact, medium-neutral.

**Part of speech:** v.  **IPA:** /ɻiːˈtso/  **Foot:** (H)(ˈL) [Open].

**Domains:** talking.

Phonological development: /riː/→`ṙii`; /tʃ/→/ts/ (ch-funnelling — evaluated against the derived stress) [Open: fork ordering vs. stress shift — see changelog]; /aʊ/→/o/; final /t/ → ∅ (out-drop).

Cross-refs: *ṙiį* (channel pair; division of labor [Open]).

#### Definition
1. to reach out; to initiate contact.

#### Morphology
Concord *ṙiitsto* (the concord form's stress shifts [Open]).

---

### ṙiiy

A polyfunctional morpheme from GA *really*, spanning intensifier prefix → bleached lexical prefix → get-oneself negative reinforcer → general negator. The bound-prefix uses appear inside *ṙiiynii*, *ṙiiysseannou*, and *ṙiiyeplii* (under *eplii* sense 2); the free-word uses (reinforcer, general negator) are described here. Consolidated as a single lemma (same form /ɻiː/, same primary source).

**Part of speech:** aux. (general negation); also aux. (NVOL.NEG concord reinforcer); also deriv./intensifier prefix `ṙiiy-`.  **IPA:** /ɻiː/  **Foot:** [Open].

**Domains:** little-words.

Phonological development: GA /ˈɹɪl.i/ → /ɻiː/: dark velarized /ɫ/, sandwiched between front vowels, becomes /j/ (§4.4.1) and then elides, leaving a lengthened /iː/; onset /ɹ/ → /ɻ/ (§4.4.1). (Same derivation as the `ṙiiy-` prefix attested in *ṙiiynii*, *ṙiiysseannou*, *ṙiiyeplii* — this entry consolidates that morpheme.)

Cross-refs: *nocquii* (host for the reinforcer reading, sense 2); *skwkw* (go-ahead-domain negator — complementary distribution by domain); *ęy* (parallel reinforcer, in the *skwkw* paradigm); *ṙiiynii*, *ṙiiysseannou*, *eplii* (contain the bound-prefix uses, senses 3–4).

#### Definition

1. *(aux., general negation)* **[Provisional — author, 2026-12-29]** "no"; "not so." Volition-neutral propositional negation, used outside the LVC: phrasal denial, short answers, negation of non-verbal predicates. — *Ṙiiy.* "No." / "Not so."
   - Etymology: *not really* (colloquial GA general negator), grammaticalized via a Jespersen-cycle pathway — the *not* erodes, leaving bare *really* to carry negative force on its own.
2. *(aux., NVOL.NEG concord reinforcer)* clause-final emphatic concord with *nocquii* in the LVC; emphasizes the predicate's full realization, the standard the action falls short of. — *I'm not quite getting myself to pass out rhiiy.*
   - Etymology: GA intensifier *really* "to a real degree."
3. *(intensifier prefix `ṙiiy-`)* still-transparent intensifier on a verb stem. — attested in *ṙiiyeplii* "to apply oneself with real effort" (under *eplii* sense 2).
   - Etymology: GA intensifier *really*.
4. *(bleached lexical prefix `ṙiiy-`)* fully bleached, no longer felt as an intensifier; part of a lexicalized stem. — attested in *ṙiiynii* "to need/want" and *ṙiiysseannou* "to be different/excellent."
   - Etymology: GA *really*, bleached.

#### Notes

Senses 1 and 2 are **the same morpheme, contextually disambiguated**, not homophones: inside the LVC with *nocquii* upstream → reinforcer reading (sense 2); outside the LVC, or without *nocquii* → negator reading (sense 1). The two play off a shared "realness" core — the reinforcer asserts the predicate's realness as the standard fallen short of; the negator denies the predicate's realness outright.

Senses 3–4 are the bound-prefix uses, which show grammaticalization stratification across the lexicon: transparent in *ṙiiyeplii* (sense 3), fully bleached in *ṙiiynii* and *ṙiiysseannou* (sense 4).

Does not enter the LVC as a polarity marker (only as the sense-2 reinforcer); verbal negation is handled by the dedicated volition-aware markers *skwkw* and *nocquii*. Fills the standalone declarative-negation gap: *skwkw* standalone is prohibitive, *nocquii* has no standalone use, so *ṙiiy* was entered as the language's assertional "no." That use is now **[Provisional]** (author, 2026-12-29), beside *eáa*, the everyday "no".

[Open: whether negator-*ṙiiy* itself attracts a new reinforcer over time (a Jespersen spiral). Deferred — long-horizon.]

---

### ṙiiynii

#### Etymology
*really need* — *really* bleached and lexicalized as the `ṙiiy-` prefix; stem from *need*. The need/want polysemy collapses two GA concepts onto a single axis.

**Part of speech:** v.  **IPA:** /ɻiːni/  **Foot:** [Open].

**Domains:** having, feelings.

Phonological development: /ɫ/ → /j/ between high front vowels; /ɪji/ → /iː/; coda /d/ → ∅ (E2, no compensatory lengthening).

Cross-refs: *ṙiiy* (morpheme entry for the `ṙiiy-` prefix); *ṙiiysseannou* (parallel `ṙiiy-` prefix, fully bleached); *eplii* (intensifier variant *ṙiiyeplii*, where `ṙiiy-` is still transparent).

#### Definition

1. to need.
2. to want.

#### Notes

The prefix /ɻiː-/ (`ṙiiy`) surfaces as long /iː/ from /ɪji/-smoothing; the stem /ni/ (`nii`) is short /i/ from coda /d/-deletion with no compensatory lengthening. The /iː/ vs. /i/ contrast within the same word is the orthographic working rule: `iiy` = long /iː/ (etymologically-justified glide source), `ii` = short tense /i/ [Open: to be confirmed when `orthography.md` §3.2 is revised to admit /iː/].

---

### ṙiiysheash

#### Etymology
*really cherish* — really-glide intensive of *rheash*.

**Part of speech:** v.  **IPA:** /ɻiːˈʃɛːʃ/ [Open]  **Foot:** [Open].

**Domains:** feelings.

Phonological development: *really* → /ɻiː/ (really glide); intensive-internal onset surfaces as /ʃ/, not the tap [Open: neither fork branch fits the unstressed internal position]; spelling `sh` (/ʃ/ = `sh`, orthography §2.1, v3.3).

#### Definition
1. to cherish intensely; to treasure.

---

### ṙiiysseannou

#### Etymology
*really stand out* — *really* bleached and lexicalized as the `ṙiiy-` prefix; *stand out* also lexicalized as a phrasal verb in GA. Treated as a single verb in the conlang.

**Part of speech:** v.  **IPA:** /ɻiːsːɛːnːoː/  **Foot:** [Open].

**Domains:** qualities.

Phonological development: /æ/-tense (pre-nasal in GA, with preserved duration) → /ɛː/ via length reanalysis; /ɫ/ → /j/ between high front vowels; /ɪji/ → /iː/; /st/ → /sː/ at stressed-syllable boundary; /nd/ → /nː/ in coda (regressive assimilation; committed, `phonology.md` §4.4.1); /aʊ/ → /oː/; /t/ → /ʔ/ in coda; coda /ʔ/ dropped (lexically conditioned in grammaticalized *out*).

Cross-refs: *beassou* (parallel /st/ → /sː/, parallel coda /ʔ/-drop in *out*-particle); *ṙiiy* (morpheme entry for the `ṙiiy-` prefix); *ṙiiynii*, *eplii* (parallel `ṙiiy-` prefix).

#### Definition

1. to be different; to stand apart; to be distinctive.
2. to be excellent; to excel.

#### Notes

The `ṙiiy-` prefix is fully bleached here and in *ṙiiynii* — not felt as an intensifier, only as part of the lexicalized stem. Contrast *ṙiiyeplii* (under *eplii* sense 2), where the same prefix is still transparent. This stratification (bleached vs. transparent) across the lexicon reflects grammaticalization at different stages.

The `ea` digraph unifies two diachronic sources: (1) the smoothed-schwa pathway for /ɛː/ in `orthography.md` §3.2, and (2) the /æ/-with-preserved-duration pathway attested here. Both surface as `ea`.

---

### ṙlth

#### Etymology
*wolf* — inherited directly; no semantic shift.

**Part of speech:** n.  **IPA:** /ˈɻ̩lθ/ [Open: syllabic /ɻ̩/ is read off the spelling]  **Foot:** [Open: depends on whether coda consonants contribute weight].

**Domains:** nature.

Phonological development: /w/ → /ɻ/ (§4.4.1 /w, j/ → /ɻ/); /ʊ/ → ∅, leaving /ɻ/ syllabic [Open: vowel loss under stress]; /f/ → /θ/ (§4.4.1); coda /l/ preserved in cluster /lθ/ (E2c targets singleton /l/; cluster environment exempt).

#### Definition

1. wolf (the animal).

#### Notes

With a high pitch the dotted letter takes an acute in place of its dot: *Ŕlthsné Éaskrií* "Wolf's Neck Ice Cream", the shop in the Chapter 1 lessons (`orthography.md` §3.7). *Wolf's Neck* is a campground near Freeport, Maine; *-né* is from *neck*.

---

### rhe

#### Etymology
*today* — from colloquial GA [tʰɾeɪ] (reduced from [tʰəˈdeɪ] via schwa elision and tap-realization). Sense 2 grammaticalizes the GA emphatic use ("done today" = "right now") as a distinct interjectional sense.

**Part of speech:** (1) adv., (2) interj.  **IPA:** /ˈɾ̥ɛ/  **Foot:** (ˈL) light monosyllable.

**Domains:** time.

Phonological development: /h/ + tap coalescence → /ɾ̥/ (M1 devoicing mechanism generalized to onset, without metathesis); two irregular shifts specific to this high-frequency colloquial form: /t/ → /h/ in onset cluster (not a regular rule); /eɪ/ → short /ɛ/ (clipping, not a regular rule).

Cross-refs: *rheax* (parallel /ɾ̥/ onset, from M1 metathesis rather than coalescence).

#### Definition

1. *(adv.)* today. — <!-- example: E001 --><!-- preview E001 · auto-generated from examples.md · do not edit -->*Bémmo oų rįbii·hii rhe. Oų riis·hii o noé.* "It's a little more chillier today, in a pleasant kind of way."<!-- /preview -->
2. *(interj.)* hurry!; right now!; immediately!

#### Notes

The two irregular shifts — /t/ → /h/ and /eɪ/ → short /ɛ/ — are one-offs licensed by this form's high frequency and rapid-speech origin, not regular rules. The convergence of irregularities in one form is the design point: high-frequency colloquial words bleed off the regular cascade, and *rhe* is the canonical example.

---

### rheash

#### Etymology
*cherish*.

**Part of speech:** v.  **IPA:** /ˈɾ̥ɛːʃ/  **Foot:** (ˈH) [Open].

**Domains:** feelings.

Phonological development: /tʃ/→/ɾ̥/ (cherish tapping — the namesake); medial /r/ → ∅ (tap–rhotic dissimilation); /ɛ…ɪ/ → /ɛː/ `ea`; final /ʃ/ `sh` (orthography §2.1, v3.3).

#### Definition
1. to cherish; to hold dear. 2. activity-coercion host for emotion predicates — *rímmase rheashiię·aa* "got myself cherishing it all" (`verbal-system.md` §6).

#### Morphology
Intensive *ṙiiysheash*.

---

### rheax

#### Etymology
*carrot*.

**Part of speech:** n.  **IPA:** /ˈɾ̥eːʔ/  **Foot:** (ˈH) heavy monosyllable.

**Domains:** food, produce.

Phonological development: onset /k/ → /h/; coda /t/ → /ʔ/; M1 (rhotic metathesis: intervocalic /ɻ/ → onset, /h/ reanalyzed as devoicing feature → /ɾ̥/); smoothing of /æ + ə/ → /eː/.

Cross-refs: *rhe* (parallel /ɾ̥/ onset, from /h/ + tap coalescence rather than M1 metathesis).

#### Definition

1. carrot (the root vegetable).

#### Notes

The canonical illustration of M1: GA onset /k/ debuccalizes to /h/, which becomes the devoicing feature on the metathesizing rhotic. Used as a worked example in `phonology.md` §4.5.

---

### rhequothw

#### Etymology
*check off* — completing, finishing.

**Part of speech:** v.  **IPA:** /ɾ̥ɛˈkʷoθw̩/ [Open]  **Foot:** [Open].

**Domains:** work.

Phonological development: /tʃ/→/ɾ̥/ (cherish tapping, at the GA stress stage) [Open: fork ordering — see changelog]; /k/ → /kʷ/ `qu` before the rounded vowel (transcription /kw/ → /kʷ/ 2026-09-27, /kʷ/ promoted to a phoneme) [Open: `qu` distribution]; *off* → /oθw̩/ — fin-thin + labial rescue (the satellite *othw*'s derivation, free-standing).

#### Definition
1. to finish; to complete; to check off.

---

### rhip

#### Etymology
*cup*. [Open: the derivation.]

**Part of speech:** n.  **IPA:** /ˈɾ̥ɪp/  **Foot:** [Open].

**Domains:** food, kitchen.

Cross-refs: *hǫ*.

#### Definition

1. cup (for ice cream). — <!-- example: E069 --><!-- preview E069 · auto-generated from examples.md · do not edit -->*Rímmase hohó enhhií a rhip ṙith esprínkws.* "I got myself chocolate in a cup with sprinkles."<!-- /preview --> <!-- example: E076 --><!-- preview E076 · auto-generated from examples.md · do not edit -->*Énrpth a rhip.* "I ended up with a cup."<!-- /preview -->

---

### skwkw

#### Etymology
*skip* — GA /skɪp/, "decline; pass over." Lexicalized as the go-ahead negative marker. The deliberate-declination semantics is inherited and sharpened to active counter-volition (going out of one's way to not-do, not merely the absence of volition).

**Part of speech:** aux. (LVC.VOL.NEG); also adv./substitutional; also interj. (prohibitive).  **IPA:** /skʷkʷ/ (first /kʷ/ syllabic).  **Foot:** [omitted].

**Domains:** little-words.

Phonological development: irregular, peculiar to this high-frequency form. Coda /p/ delabializes — but only after labializing the /k/ (the labial feature transfers from /p/ to /k/ before /p/ is lost). The vowel /ɪ/, squeezed between two /kʷ/ sequences, elides entirely, leaving a vowelless /skʷkʷ/ with the first /kʷ/ as syllable nucleus. [Open: irregular; not a proposed regular rule.]

Cross-refs: *nocquii* (paradigmatic opposite on the polarity axis, get-oneself side); *ṙiiy* (general negator, complementary domain — outside the LVC); *ęy* (concord reinforcer, licensed only by this marker).

#### Definition

1. *(aux., LVC.VOL.NEG)* the go-ahead negative cell of the frame (light verb complex); marks deliberate refusal or active counter-volition. High-scope only. — *I'm skwkw passing out ęy.* "I'm deliberately refusing to fall asleep (not even a little)."
2. *(adv./substitutional)* in place of, instead of, declining the alternative; deliberate, with a mutual-exclusivity flavor. — *on my way to the bar skwkw the gym* "…the bar, deliberately not the gym."
3. *(interj., prohibitive)* "Don't!"; "Pass on it!" — standalone negative imperative. — *Skwkw!* "Don't!"

#### Notes

A showcase for vowelless syllabification: /skʷkʷ/ has no vocalic nucleus, the first /kʷ/ serving as the syllable's nucleus. Novel for the lexicon — other consonant-heavy forms (*hoxnxnts*, *ṙitsstw*, *toutw*) retain at least one full vowel. [Open: foot structure and the metrical status of a syllabic obstruent.]

Pairs with the reinforcer *ęy* (sense 1 only): optional emphatic floor-of-the-scale particle, licensed only by *skwkw* within the LVC, not surviving the adverbial/substitutional uses (sense 2). See *ęy*.

Does not stack with GO-AHEAD: *going ahead and skwkw V* collapses to the *skwkw* reading since both fill the single volition slot.

Layers with the positive get-oneself frame (GET-ONESELF) productively but narrowly: *getting myself to skwkw V* = "finding myself in the position of having to deliberately refuse V." Felicitous only in forced-choice contexts.

[Open: glossing convention for nested negation — when *skwkw* appears under *nocquii* or vice versa.]

---

### splix

#### Etymology
*split* — colloquial "to leave"; transitive "to share."

**Part of speech:** v.  **IPA:** /ˈsplɪʔ/  **Foot:** (ˈL) [Open].

**Domains:** travel.

Phonological development: /spl/ shielded; coda /t/ → /ʔ/ (coda glottaling, §4.4.11 — exceptionless for singleton coda /t/, author ruling 2026-09-25; formerly transcribed as a retained /t/; spelling keeps ⟨t⟩ pending the ⟨x⟩ respell). The inflected forms keep /t/ where it is no longer a singleton coda (*splitn*, *splitnothw*: before /n/); intervocalic *splitothw* [Open: the fossil resurrection (`phonology.md` §4.4.14) predicts a tap there, cf. *ṙikriuri*].

#### Definition
1. (intransitive) to leave; to depart (volitional in the bare stem). 2. (transitive) to split; to share (something, with someone).

#### Morphology
*spli·othw* (passive-shaped + satellite: "drifted off"), *splitnothw* (progressive-shaped + satellite), *splitothw* (infinitive-shaped + satellite), *splitn* (concord). Bare *splix* does not read as something that befell the subject; the end-up frame *enniip* supplies that (`verbal-system.md` §4.5), and is the natural frame for "drifted off."

---

### spyi

#### Etymology
*spew* — GA /spjuː/. Highly specific semantic narrowing to the surprise-spit context.

**Part of speech:** v.  **IPA:** /spjɪ/  **Foot:** (ˈH) [Open: cluster onset weight].

**Domains:** body, feelings.

Phonological development: /s/ in cluster /sp/ retained (not debuccalized) [Open: §4.4.1 debuccalization of /s/ blocked in /sp/ cluster? Rule not in §4]; /p/→/p/; /j/ retained in cluster; /uː/→/ɨː/→/ɪ/ [Open: /uː/→/ɪ/ via /ɨ/ unrounding then shortening].

#### Definition

1. to spew liquid; specifically: to involuntarily spit out a drink due to surprise or laughter. Most naturally collocates with coffee.

---

### tių

#### Etymology
*tune* — melody; a song. Source taken as yod-ful /tjuːn/ [assumption noted].

**Part of speech:** n.  **IPA:** /tʰɪ̃ː/  **Foot:** (ˈH) [Open].

**Domains:** music, sounds.

Phonological development: onset /tʰ/ written `t` (aspiration is unwritten, `orthography.md` §2.1); /(j)uː/→/ɪː/ `iu`; coda /n/ → nasalization `ų`.

#### Definition
1. a tune; a melody; a song.

---

### tóem

#### Etymology
Source not recorded [Open]. GA *two of them* would fit, and would explain the ending it shares with *thriíem*.

**Part of speech:** num.  **IPA:** /ˈto.ɛm/  **Foot:** [Open].

**Domains:** little-words.

Cross-refs: *ei (num.)*, *thriíem*.

#### Definition

1. two. It follows its noun, which takes no plural *-s* (`language_reference.md` §3.2.4). The author's ruling writes *toem*; the acute follows from the stress rule and is [Provisional]. — <!-- example: E065 --><!-- preview E065 · auto-generated from examples.md · do not edit -->*Rímmase benh, esquúp tóem.* "I got myself mint, two scoops."<!-- /preview -->

---

### toss

#### Etymology
*toast* — GA /toʊst/. Formerly headworded *toś* /ˈtos/ (respelled 2026-09-27, author ruling).

**Part of speech:** n.  **IPA:** /ˈtosː/  **Foot:** (ˈH).

**Domains:** food, kitchen.

Phonological development: /t/→/t/; /oʊ/→/o/ [Open: /oʊ/→/o/ short reduction rather than /oː/ — possibly high-frequency]; word-final /st/ → the long sibilant /sː/ `ss` (the fates of /st/, `phonology.md` §4.4.7).

#### Definition

1. toast (food; sliced bread browned by heat).

---

### toutw

#### Etymology
*to total to* — the GA tallying phrase ("the bill totals to forty dollars") lexicalized as a single verb.

**Part of speech:** v.  **IPA:** /ˈtoːtw̩/  **Foot:** (ˈH) with appendix /w̩/ tail.

**Domains:** work, having.

Phonological development: /oʊ/ → /oː/; intervocalic tap /ɾ/ elided (E1); coda /ɫ/ → ∅ (E2c; rule stated in `phonology.md` §4.4.3, full path conditions [Open] there); smoothing of /oː + ə/ → /oː/; final unstressed /u/ → syllabic /w̩/ (phonology §4.3 step 7).

Cross-refs: *ṙitsstw* (parallel appendix /w̩/).

#### Definition

1. to cost a certain amount (of money).
2. to be present in a certain number; to amount to; to add up to.

#### Notes

Initial /t/ is aspirated [tʰ] in stressed onset — allophonic, not marked orthographically. [Open: aspiration's phonemic status not committed in `phonology.md`.]

---

### twíitó

#### Etymology
**Non-GA source** — from *Tweeto*, a deity invented by the author's niece; adopted for "bird" on the onomatopoetic connection. Second deliberate non-GA lexeme (with *ṙémstwé*).

**Part of speech:** n.  **IPA:** /ˈtwiːto/ [Open: pitch realization, í…o as spelled]  **Foot:** [Open].

**Domains:** nature.

Phonological development: not derived (nonce source); /tw/ onset and the `ii` spelling with an acute on the second element are inventory-regular.

#### Definition
1. a bird (generic).

---

### thilnn

#### Etymology
*fill in* — "tell, inform" (fill someone in). Also "replace / substitute" (fill in for) and an intransitive "read the room" sense (with *niblę*).

**Part of speech:** v.  **IPA:** /θɪlˈnː/  **Foot:** [Open] (stress on the syllabic geminate *nn*).

**Domains:** talking.

Phonological development: /f/ → /θ/ `th` [Open: /f/→/θ/ not in §4.4]; /ɪl/ retained (coda dark *l* in cluster context — cf. the cluster exemption, §4.4.4); *in* /ɪn/ → stressed syllabic geminate /nː/ [Open: syllabic-nasal gemination + stress assignment].

#### Morphology
Direct object infixed; indirect object suffixed. [Open: infix/suffix templates — needs author spec.]

#### Definition

1. to tell, to inform (someone of something).
2. to replace, to substitute (for someone).
3. (intrans., with *niblę*) to read the room; to grasp an unspoken situation.

---

### thiíaii

#### Etymology
*finally* — interjection "finally!; at last."

**Part of speech:** interj.  **IPA:** /ˈθi.ɐ.i/  **Foot:** [Open].  **[IPA Prov.]**

**Domains:** talking, feelings.

Phonological development [Open]: heavy reduction of *finally* /ˈfaɪnəli/; /f/→/θ/ `th`; vowel sequence `iiaii`.

#### Definition

1. (interj.) finally!; at last!

---

### thliu

#### Etymology
*flu*.

**Part of speech:** n.  **IPA:** /ˈθlɪː/  **Foot:** (ˈH).

**Domains:** health, body.

Phonological development: /f/→/θ/ (fin-thin; companion *ṙlth*); /l/ in cluster (where /l/ lives); /uː/→/ɪː/ `iu` (long-GOOSE reflex — the regular path the *do* → *o* irregularity excepts; `phonology.md` §5.2).

#### Definition
1. the flu; a flu-like illness — affliction reading in *rímmasea thliu* (`verbal-system.md` §13.1).

---

### thokss

#### Etymology
*focus* — concentrated attention; supplies the think-cluster's most agentive member.

**Part of speech:** v.  **IPA:** /ˈθoksː/ [Open: final cluster]  **Foot:** (ˈH) [Open].

**Domains:** mind, work.

Phonological development: /f/→/θ/ (fin-thin); /oʊ/→/o/ (short reduction — with *nox*, content-verb data for §5.2); /kəs/: E3 → /ksː/ [Open: final `ss` value].

Cross-refs: *thox* (its suppletive deverbal).

#### Definition
1. to focus; to concentrate on.

---

### thoṙeiíǫ

#### Etymology
*for an eon* — adverb "for a long time" (idiomatic *for an eon*). Formerly headworded *þri·ei·iiǫ* /θɾi.ei.ˈiõ/; respelt by author ruling, 2026-11-15/16. Its Dimples spelling *thoṙeiíǫ* dates from the 2026-11-21 respell (`planning/dimples-reform-plan.md`).

**Part of speech:** adv.  **IPA:** /θoɻɛˈiõ/  **Foot:** [Open].  **[IPA Prov.]**

**Domains:** time.

Phonological development [Open]: *for* → `thoṙ` (/f/→/θ/ `th`; /ɔ/→/o/; /r/→/ɻ/, written `ṙ` in non-onset position per `orthography.md` §2.6. Report gliding /ɔr/→/oe/ does not apply [Open: presumably because the /ɻ/ syllabifies with the following vowel]); *an* → `e` /ɛ/; *eon* → `iiǫ` (/iː/→/i/ `ii`; final /n/ lost with nasalization `ǫ`). Stress stays on `ii`, the GA primary-stress vowel of *eon* (`phonology.md` §3.3).

#### Definition

1. (adv.) for a long time; for ages.

---

### thox

#### Etymology
*thought* — with the vowel **analogically leveled** toward *thokss*: the think-verb gap left *thought*'s reflex without a base, and it was adopted as the **suppletive deverbal of *thokss*** (orphaned-derivative adoption). The leveling is the unification evidence — speakers do not level vowels across words they treat as unrelated. First attested suppletion in the language (`terminology-registry.md`). Archaic/lectal variant *thaax* (pre-leveling) retained as speaker variation.

**Part of speech:** n.  **IPA:** /ˈθoʔ/  **Foot:** (ˈL) with /ʔ/ appendix [Open].

**Domains:** mind.

Phonological development: native /θ/ `th`; vowel by analogy to *thokss* (not sound change); /t/→/ʔ/ `x` (§2.7). The sound-change path alone gives *thaax* (/ɔː/→/ɑ/, glottaling).

Cross-refs: *thokss*.

#### Definition
1. a thought; an idea. — REC-eligible as *thokss*'s recognitional nominal: *th thoxs* "the thinkings (you know the kind)" [predicted, unattested].

---

### thráaweii

#### Etymology
*strawberry* — the fruit and the flavor.

**Part of speech:** n.  **IPA:** /ˈθɻɑwɛi/  **Foot:** [Open].

**Domains:** food, produce.

Phonological development: stress stayed on *STRAW-*. The vowels /ɑ/, /ɛ/ and /i/ form one run across `w`, and the stressed one comes first, so it is written. The rest of the derivation is [Open].

#### Definition

1. strawberry (the fruit and the flavor). — <!-- example: E070 --><!-- preview E070 · auto-generated from examples.md · do not edit -->*Rímmase thráaweii enhhií a hǫ.* "I got myself strawberry in a cone."<!-- /preview --> <!-- example: E073 --><!-- preview E073 · auto-generated from examples.md · do not edit -->*Uu! Baam rímmii thráaweii!* "Ooh! Mom got me strawberry!"<!-- /preview -->

---

### thriíem

#### Etymology
Source not recorded [Open]. GA *three of them* would fit; see *tóem*.

**Part of speech:** num.  **IPA:** /ˈθɻiɛm/  **Foot:** [Open].

**Domains:** little-words.

Cross-refs: *ei (num.)*, *tóem*.

#### Definition

1. three. It follows its noun, which takes no plural *-s* (`language_reference.md` §3.2.4). — <!-- example: E071 --><!-- preview E071 · auto-generated from examples.md · do not edit -->*Rímmase hóhońt, esquúp thriíem.* "I got myself coconut, three scoops."<!-- /preview -->

---

### uu

#### Etymology
*ooooh*, in this language's spelling.

**Part of speech:** interj.  **IPA:** /uː/ [Provisional]  **Foot:** [Open].

**Domains:** talking, feelings.

Cross-refs: *iip*.

The [uː] belongs to the exclamation; elsewhere `uu` is usually [ɨː] (`phonology.md` §2.2).

#### Definition

1. ooh! — wonder or delight; also dismay. — <!-- example: E073 --><!-- preview E073 · auto-generated from examples.md · do not edit -->*Uu! Baam rímmii thráaweii!* "Ooh! Mom got me strawberry!"<!-- /preview -->

---

### -wiis

#### Etymology
*-wise* — the aboutness suffix "concerning; with respect to."

**Part of speech:** suffix.  **IPA:** /-wiz/  **Foot:** —.

**Domains:** little-words.

Phonological development: *-wise* /waɪz/ → /-wiz/ (/aɪ/→/i/ `ii`; final /z/, non-onset `s`).

#### Definition

1. (suffix) -wise; concerning; with respect to; about. (`language_reference.md` §3.8 aboutness.)

---

## 5. Changelog

### 2026-12-30

Author answers.

- **Stress is always written** (author; `orthography.md` v4.7). Applied to the lesson words: *ohii* → *ohií*, *esquup* → *esquúp*, *esprinkws* → *esprínkws*, *enhhii* → *enhhií*. The other headwords wait in `planning/stress-marking-candidates.md`. §3 "Tune marks" replaces "Headword register".
- **Two corrections:** *óuhe* → *ouhé*, IPA /oːˈhɛ/ again; *thríiem* → *thriíem*.
- **Marks and spelling, last round:** *ouhe* → *óuhe*, *nobex* → *nobéx*, *hiía nobex* → *hiía nobéx*, *hoho (n.)* → *hohó* "chocolate", *thráaei* → *thráaweii*, *ounahe* → *ounahé*, *thriiem* → *thríiem*. The acute now separates "chocolate" from *hoho* "why", so its headword drops the "(n.)". The particle "at all" is *eaá* (was *eá*).
- *rius* → *ryuus* "juice", with a palatal coloring of the tap **[Provisional]**. It is no longer the oral partner of *riųs* "news", nor a homophone of *rius* "got us". *ṙelkmlkm* and *nous* "notice" are confirmed as spelled.
- **Respelt:** *rimmase* → *rímmase* "got myself"; *barnkw* → *baenkw* "to snuggle into", which loses its *r*.
- ***belkm* retired** and merged into *ṙelkmlkm*, which has both senses.
- **`a` is /ɐ/** in every word spelled with plain `a` or `ą`. IPA corrected from /ɑ/ in *barhaamss* and *barhaass* (first vowel), *barhep*, *bayarę*, *bąeą́*, *emmáwwé*, *rékriiá*, *ounahe*, *rímmase*, and from /a/ in *thiíaii*.
- ***thráaei*** confirmed. ***uu*** is [uː] as an exclamation; the vowel of *esquup* is /ɨː/.

### 2026-12-29

- **Second set of author rulings.** Respelt: *beniía* → *bąiía* "vanilla", *benx* → *benh* "mint", *thráweii* → *thráaei* "strawberry" (tentative), *rii* → *ṙii* "yes", *eaa* → *eáa* "no", *ou béllo* → *ou bélló*, *enrp* → *énrp*, *rimmii* → *rímmii*. The three conflicts with the lessons listed below are thereby settled.
- ***belkm* split.** The reduplicated *belkmlkm* becomes its own entry, *ṙelkmlkm*, with both senses the lessons use ("welcome!" and "you're welcome"). *belkm* keeps "you're welcome". Open: whether it becomes *ṙelkm*.
- **Sources recorded** for *ṙii*, *eáa*, *rhip*, *uu*, *iip* and *ei (num.)*. Still unrecorded: *ohii*, *tóem*, *thriiem*.
- ***ounahe*:** "going ahead with" is one word, *ounaheth*; the matching sense of *ṙith* is removed.
- ***ṙiiy* "no"** (sense 1) is demoted to [Provisional].
- **`au` → `aa`** for /ɑ/ **[Provisional]** (`orthography.md` v4.3; all pairs in `planning/aa-respelling.md`). Headwords: *barhaamss*, *barhaass*, *baam*, *baannw*, *baarziį*, *baaṙits*, *baawouwou*, *paayiis* (two). Collation §2 follows.
- **New entry *a*,** the article, from the author's *énrpth a rhip* (E076). *ei (num.)* is the numeral "one" and no longer a possible article. "In a" is two words, *enhhii a*, where the entry had the fused *enhhiía* **[Provisional]**.
- **/æ/ → /ɐ/** (author ruling; `phonology.md` v4.17, `orthography.md` v4.1). *bäeįyi* → *baeįyi*, *beniíä* → *beniía*, *bet bät* → *bet bat*, *piiquóä* → *piiquóa*; `ä` leaves the alphabet (§2). *báiį* keeps its spelling and moves from /ɑ/ to /ɐ/.
- **Respelled headwords** (author rulings): *ṙilth* → *ṙlth* "wolf"; *hóhoníx* → *hóhońt* "coconut", now the same form as in the lessons. IPA for both is read off the new spellings and awaits the author's ear.
- *beassou*: the end-up form in its usage note is now *enrp beassnou* (was *ennirp*).
- *bessts*: its derivation took *message* to have GA /æ/; corrected to /ɛ/. The form is unchanged.
- **For the author, by ear:** /ɐ/ or /ɑ/ in *barnkw*, *barhaumss*, *barhauss*, *barhep*, *bayarę*, *bąeą́*, *emmáwwé*, *rékriiá*, *thiíaii*. The transcriptions are unchanged.
- **Lesson words entered** (Chapter 1; author's sketch and rulings, `planning/lesson-forms.md`), 24 headwords, all [Provisional]: *baum*, *eaa*, *ei (num.)*, *enrp*, *esprinkws*, *esquup*, *hiía nobex*, *hǫ*, *iip*, *o (thanks)*, *ohii*, *ou béllo*, *ouhe*, *ounahe*, *retm*, *rhip*, *rii*, *rimmase*, *rimmii*, *thriiem*, *thráweii*, *tóem*, *uu*, *ṙith*. Nine have no recorded source: *eaa*, *ei (num.)*, *iip*, *rhip*, *rii*, *uu*; and *ohii*, *tóem*, *thriiem*, for which a likely one is named.
- **Verb frames.** *ounahe*, *rimmase*, *enrp*, *retm* and *rimmii* are pointer entries, so that a reader of the lessons has something to open. Their home is `verbal-system.md`.
- *enhhii*: preposition sense added, with *enhhiía* "in a". *hoho (n.)*, *hóhońt*: examples linked. Examples E064–E075 are new.
- **Homophones:** *o (thanks)* beside *o (interj.)* and *o (quot.)*; *ei (num.)* beside the pronoun *ei*.
- **Conflicts with the lessons, not resolved:** "vanilla" (*beniía* here, *bąuiía* there), "mint" (*benx*, *benh*), "welcome" (*belkmlkm*, *Relkmlkm*).

- *split*: the note on *enniip* now calls it the end-up frame and gives it "drifted off," following `verbal-system.md` v2.25.
- *beassou*: usage note on frames added, with *ennirp beassnou* (author). The progressive-shaped form is updated from *beassno* to *beassnou*; example E030 still has *beassno*. *nocquii*: open question restated for three get-oneself readings plus end-up.

### 2026-12-26

- Added *hoho (n.)* ("chocolate; cacao") and *hóho* ("cocoa; hot chocolate"), a stress pair, both tentative (author). The Chapter 1 lessons now use *hoho* for the chocolate flavor in place of the sketch form *etyauklt*.
- Open: *hoho (n.)* is homophonous with the existing *hoho* "why; how so". Open: /ˈhoho/ has initial stress, which `orthography.md` §3.7 does not allow for; its rule predicts /hóˈho/.

### 2026-11-21

- **Dimples respell** (`orthography.md` v4.0; `planning/dimples-reform-plan.md`). Every headword and every conlang form in §1 and §4 is respelt by `tools/respell-dimples.mjs`. Body letters convert one for one: `rh`/`rr` → `ṙ`, `ŕ ń ḿ` → `rh nh mh` (word-initially `enh emh`), `ś` → `s`, `þ ð` → `th dh`, `th` /tʰ/ → `t`, `tt` and the transcription-driven final `t` → `x`, `eu` → `ea`, `oë` → `oö`, the nasal tilde → the ogonek, `ı` → `i`, and the stray `š` → `sh`. Tune marks are recomputed by the v4.0 rule. Where a word's stress isn't recorded in its spelling, or the spelling disagreed with the author's 2026-11-15/16 rulings (*réıì*, *rekriiâ*), the stress comes from the explorer table (`tools/orthography-explorer/`). Per-word rulings: *ea* → *eá*, *nóuśshè* → *nóus·shé*, *hoʔnʔnts* → *hoxnxnts*, *pauyiiś* and *pauyiis* both *pauyiis*.
- **§2 collation** rewritten for the new letters: `r` < `ṙ` < `rh` keeps the old `r` < `rh` < `ŕ` regions; `dh` and `th` take the slots of `ð` and `þ`; `x` sorts after `w`. Words with the prothetic `e` (*emhiiy*) move to the e-region. Whether `sh nh mh` get slots of their own is open. Entries re-sorted by `tools/sort-dictionary.mjs`.
- **§3 notes** rewritten: `ea` against `ei`; `s` for every sibilant; the `h`-digraph series; both dots of `ii`; headword register (replacing the circumflex note).
- **Entry text** that explained the old marks (circumflex coincidence, the grave, dotless `ı`, the fold under the ogonek) is rewritten for the acute and ogonek. Former headwords cited as history (*ouś*, *toś*, *rékwıì*, *þri·ei·iiǫ*, *rhémmen·bèm* …) keep their old spelling.
- **For review:** the weak-pronoun forms *ṙiia*, *eiia*, *ṙiauä*, *eiiauä* and the inflected forms *noiį*, *poiį*, *ṙikriuiį*, *ǫiį*, *rheashiię·au* end in several vowels but have no recorded stress, so they carry no stress mark yet.
- ***ḿiiy* IPA corrected** to /ɛˈm̥iː/ (was /ˈm̥iː/), by author statement: a prothetic /ɛ/ appears before a word-initial voiceless nasal (smile prothesis, `phonology.md` v4.14 §4.4.10). The Foot field is reopened. The spelling waits for the Dimples respell (`planning/dimples-reform-plan.md`), which writes it *emhiiy*.

A running record of additions and changes to the dictionary, with dates and any open questions surfaced.

### 2026-11-15 / 16

- ***þri·ei·iiǫ* respelt *þorreiiǫ*** /θoɻɛˈiõ/ (author rulings). *for* keeps its vowel and its rhotic is the retroflex /ɻ/ (`rr`, not a tap). Stress falls on the `ii` of *eon*, the GA primary-stress vowel. The entry moves from after *þott* to after *þokss* in collation. The examples that cite it (`examples.md` E-entries for "we talked for hours" and "driving for a eon") are updated. `phonology.md` §4.4.3's /θr-/ non-collapse note lost its only witness and now reads unattested.
- **Stress IPA corrected** to the author's pronunciation (`phonology.md` v4.13 §3.3: stress stays on the GA primary-stress vowel when it survives in the word's final vowels). *baıĩ* /bɑˈĩ/ → /ˈbɑĩ/ (< *MOney*), *þiiaii* /θi.aˈi/ → /ˈθi.a.i/ (< *FInally*), *réıì* /ɾɛˈi/ → /ˈɾɛ.i/ (< *DAIry*). *réıì*'s Foot field is reopened. The spellings are unchanged until the Hanging Garden respell (`planning/hanging-garden-reform-plan.md`), which recomputes tune marks from the corrected stress.

### 2026-09-27

- **/kʷ/ promoted to a phoneme** (author ruling, the consonant-inventory round — `planning/inventory-reanalysis-handoff.md` ruling 28). The doubled consonant in *nocquıî* /noˈkʷːi/ and *récquıìś* /ˈɾɛkʷːis/ is one long labialized stop, not /k/ + /w/. Two onset transcriptions brought into line: *ŕequôþw* /ɾ̥ɛˈkʷoθw̩/, *osquihii* /oskʷiˈhiː/. Coda ⟨kw⟩ keeps its separate reading, /k/ + syllabic /w̩/ (*barnkw*, *nokw*, *bekw*).
- ***rékwıì* respelled *réquıì*** /ɾɛˈkʷi/ (author ruling), bringing it into line with the positional spelling rule: ⟨qu⟩ at the start of a syllable, ⟨kw⟩ at the end. Collation slot unchanged.
- ***kli*'s past is *klkt*** (author ruling), matching `verbal-system.md` §4.2.2. The entry's "perfect *klikt*" is corrected.
- **Word-final sibilant voicing follows the GA etymon** (author ruling; `phonology.md` v4.11 §2.1): a voiceless GA final gives ⟨ś⟩ [s], a voiced one ⟨s⟩ [z]. The GA form is taken **as pronounced**: a final /z/ that devoices in speech counts as voiceless (author ruling). *pauyiiś* (< *apologies*), *récquıìś* (< *likewise*), *riųś* (< *news*) and the non-headword *bouś* (< *boat* + *is*) all conform, since the author devoices their GA finals. All 16 word-final sibilant headwords follow the rule; none is changed.
- ***toś* → *toss*** /ˈtosː/ **and *ouś* → *ouss*** /ˈoːsː/ (author ruling): word-final GA /st/ gives the long sibilant /sː/ (`phonology.md` v4.12, the fates of /st/). Their old derivations ran through the retired Rochester flip (/st/ → /ts/ → /ʔ/ → drop). Collation slots are unchanged.
- ***hoʔnʔnts***: the derivation's "/st/ → /ts/" is corrected to the intrusive /t/ of /ns/ → /nts/ (the prince–prints stop).
- ***nocquıî*** Morphology: the coffee-shield statement (geminate /kː/ escapes debuccalization; /h/ ~ /kː/ alternations) is struck. The rule is retired (`phonology.md` §4.4.16), and an /h/-initial base keeps a single [h].
- ***pikkp* respelled *pikwp*** /ˈpikw̩p/ (author ruling). This withdraws the entry's appendix-deletion and fusion-geminate flags, and leaves the lexicon with **no plain geminate [kː]**. Foot to be redone.
- **Deferred propagation:** `verbal-system.md` §4.2.2's infixation table still lists *pikkp* with *piknip* / *pikttp* (the infixed forms need an author check against the new seam, *pik|wp*); `phonology.md` §4.4.5's pass-out-voicing resisters still cite *pikkp*. Both were done in the registry pass the same day (`phonology.md` v4.12, `verbal-system.md` v2.14): the infixed forms stand as they are (author ruling). Historical changelog mentions of *pikkp* are left as written. `docs/quickref/dictionary-index.md` updates at the next quickref rebuild.

### 2026-09-25

- **Coda /t/ closed: singleton coda /t/ always glottalizes** (author ruling, the consonant-inventory round — `planning/inventory-reanalysis-handoff.md` ruling 19). This closes the coda-/t/ conditioning question logged 2026-06-12 ("glottaling … vs. retention"): there was no conditioning, only mis-transcription. Six transcriptions corrected to /ʔ/: *pot* /poʔ/, *rérèyt* /ɾɛˈɾɛjʔ/, *reut* /ˈɾɛːʔ/, *hóhonìt* /ˈhohoˌnɪʔ/, *rhibôet* /ɻiˈboeʔ/, *split* /ˈsplɪʔ/. /t/ survives wherever it is not a singleton coda — in clusters (*splitn*; *bots* "boat's"), as an onset (*reuto*), as a geminate (*reutto*). The author's worked alternation, not yet a headword: *boat* → *box* /boʔ/; *boat* + *is* (clitic) → *bouś*, where the GA-stage coda /t/ tapped before the vowel, the tap dropped, and /o/ + schwa smoothed to /oː/; possessive *boat's* → *bots*.
- **Spellings unchanged for now.** The six keep single ⟨t⟩ for /ʔ/, the precedent *nobêt* and *ŕeut* already set; the planned ⟨x⟩ respell (ruling 10) will move all /ʔ/ spellings together, so nothing is respelled twice. **Exempt:** the ideophone *bet bät* (phonotactically exempt, `ideophones.md` §5).
- **Surfaced:** intervocalic *splitoþw* keeps a written /t/ where the fossil resurrection predicts a tap (cf. *rhikriuri*) — flagged [Open] in the entry.
- **Deferred propagation:** `phonology.md` §4.4.11's coda-glottaling note ("unexpected /t/ retention in *pot* and *rérèyt* … [Open]") and §5.2's matching item close in the inventory round's registry pass, under one versioning note; `docs/quickref/dictionary-index.md` shows the old transcriptions until the next quickref rebuild.

### 2026-08-17

- **Acoustic citations withdrawn from the *noê* entry; the merger itself stands.** The recorded-production evidence entered on 2026-08-12 was measured on the wrong audio. Stage 2 of the audio pipeline assigned every utterance one position early, so the exported "words" were the spoken English digit slates; all 120 tokens in that analysis are numerals. The error was invisible to every check in place — utterance counts, anchor spacing, parameter-grid stability and manifest coverage are all preserved by a uniform shift — and surfaced only when the author played the audio and heard "one, two, three." Fixed in `tools/audio-split.py`; a content gate (`tools/audio-verify.py`) now rejects any token that transcribes as its own item number.
- **What this changes here.** The merger is unaffected: it was ruled on the GA premise (*no WAY!*, not **NO** way!), which the 2026-08-12 note already recorded as "decidable without" the recording. Two figures are withdrawn — the "flat contour, +1.8 Hz" trigger and the 280 ms durational difference between senses. The latter was *five* against *six*; because the slate is the item number it did not rotate with block order, which is exactly why it appeared in 5 of 5 blocks. **A perfectly consistent effect on the one pair documented as a pitch contrast should have been read as a warning rather than as the strongest result in the set.**
- **Re-measured, on corrected and content-verified audio.** The two former headwords have near-identical mean F0 contours and a centroid difference of −0.7 pp; the duration difference is −37 ms (sd 150). Both are consistent with homophony and neither establishes it — only three repetitions of *nóè* survive verification, below the bar the analysis plan sets for a sign test. No entry text is derived from these numbers.
- **Practice note, reinforced.** The 2026-08-12 entry below closes with "do not back-infer the GA accent from the conlang spelling." The parallel rule for acoustics: **do not accept a measurement into an entry without a content check on what was measured.** Structural validation cannot tell you that you measured the right sound.

### 2026-08-12

*(Superseded in part by 2026-08-17: every acoustic figure in this entry is withdrawn — the measurements were taken on the recording's English digit slates, not the words. The merger itself stands; it was ruled on the GA premise, not on the audio.)*

- **\*noê\* and \*nóè\* merged into one entry (net −1 headword).** They were listed as a pitch-accent minimal pair, *nóè* "no way" keeping "a residual high pitch on *no*" against *noê* "in a way." The premise was a **NO** way! reading of the GA source; the ordinary realization is *no WAY!*, which leaves *no* unstressed, so the two words are homophones and the acute had nothing to mark. Author ruling 2026-08-12. The merged entry carries **both etymologies** and three senses; position and turn shape disambiguate. Cross-refs to the former pair are removed.
- **First entry corrected from recorded production.** The trigger was acoustic: across five repetitions *nóè* showed no first-syllable pitch peak (mean contour flat, +1.8 Hz early-to-late, versus 9–16 Hz declines on words that do carry an early accent). The recording pointed at the entry; the correction rests on the GA claim, which is decidable without it. See `planning/audio-pipeline-plan.md` §7.
- **A measured difference deliberately *not* encoded.** Sense 2 (< *no way*) ran 280 ms longer than sense 1 in 5 of 5 blocks. Emphatic interjection versus hedging adverb is an unresolved confound, so this is recorded in the entry's Notes as a flagged observation only, pending a frame-controlled recording.
- **Propagated:** `orthography.md` v3.11 (§3.7 worked example moved to *óhò* / *ohô*, which the same recording supports), `phonology.md` v4.9 (§5.4 candidate pair withdrawn; variable final pitch opened as a data-gathering item). `docs/quickref/dictionary-index.md` merged by hand (two rows → one); a full quickref rebuild will confirm. `examples.md` E009 and E060 respelled, and E039's "draft *noê* vs canon *nóè*" review flag resolved in favour of the draft. Previews regenerated via `site/scripts/sync-previews.mjs`; an orphaned duplicate E009 preview block in `verbal-system.md` §12 — unreachable by the sync script because it had no token of its own, and therefore silently stale — was removed.
- **Practice note for future entries.** Which element of the GA etymon carried the accent is load-bearing for pitch placement and is the field most easily got wrong. State it in the Etymology line when it is not obvious, and do not back-infer it from the conlang spelling.

### 2026-07-16

- **Domains field added to every entry.** New schema line (§1): `**Domains:** …` directly after the form line — one to three lowercase browsing labels per entry, powering the site's picture-dictionary wander ("explore other food") and related-word navigation. All 151 entries tagged. These are navigation labels, not a semantic-field analysis; retag freely.
- **Working domain set (24):** body, drink, feelings, food, having, health, hedges, home, kitchen, little-words, mind, music, nature, people, places, play, produce, qualities, sounds, talking, time, travel, weather, work. Extend deliberately; note additions here.

### 2026-06-26

- **Examples now transcluded, not duplicated.** Migrated the *ŕe* entry's inline example to a `<!-- example: E001 -->` token; `examples.md` is the single source and the build expands the token in place (dictionary style: italic conlang + quoted translation). The entry-format note (§ preamble) updated accordingly. Part of the centralized-examples system — see `planning/examples-system-roadmap.md` (A3).

### 2026-06-23

- **Sessions D — Batch D4-D (particles, markers, adverbs, affixes) — COMPLETE.** Added 23 entries:
  matrix particles *reś* (< *I guess*; MP.GUESS; supersedes *piies*), *nóuśshè* (< *in a nutshell*;
  MP.SUMM); quotation *quo* (< *quote*; + merger *resquo*), *o (interj.)* (quote-opener < *oh*), *ohei*
  (< *oh hey*; direct-Q marker); existential *ponś* (< *upon us*); clause linkers *rhishisben* (< *which
  is when/has been*), *kyii* (< *cue*); aboutness suffix *-wiis* (< *-wise*); onomatopoeia-object marker
  *-ðs* (< *this*); discourse adverbials *rhiksse* (< *you could say*), *beiskiiy* (< *basically*), *nóè*
  (< *no way*); deictics *rheiiem* (< *where I am*; "here"), *ouðeu* (< *over there*; "there"), *meirei*
  (< *m'aidez*; "come"); softener *rhilqui* (< *real quick*); adverbs *eńhii* ("inside"), *rhiþoupii*
  (< *without a peep*), *þri·ei·iiǫ* (< *for a eon*; "for a long time"); interjections *þiiaii*
  (< *finally*), *pauyiiś* (< *apologies*; cf. v. *pauyiis*); negation *nokw* (reduced *nocquii*). *noê*
  "in a way" already existed — only a back-cross-ref to its pitch-pair *nóè* was added.
- **Three-*o* homophone convention established (user decision):** homophonous headwords are disambiguated
  by a **parenthetical tag**. The quotative verb was re-tagged *o* → ***o (quot.)***; the quote-opener
  enters as ***o (interj.)***; the article ***o (art.)*** is pending its own entry.
- **Conventions for this batch:** tone is **not** marked in the broad IPA (user) — so the pitch-accent
  minimal pair *noê* / *nóè* both transcribe /noˈɛ/, the contrast carried by spelling + prose; *pons*
  spelled ***ponś*** (final /s/); *rheiiem* /ɻeiɪˈɛm/. Several particle IPAs/etyma are [Open]/[Prov]
  (phonotactically marginal or heavily reduced): *nóuśshè, rhishisben, þiiaii, þri·ei·iiǫ, eńhii, -wiis*.
- **Sessions D is now COMPLETE** (D4-A verbs, D4-B ideophones, D4-C nouns, D4-D particles + the two
  corrections). Next: a **quickref rebuild** to refresh `dictionary-index.md` / `phonology-quickref.md` /
  `orthography-quickref.md` against all the new/renamed entries.
- **B12 morphophonology corrections (set 1 of 2).** The concord-morphophonology elicitation
  (`drafts/translation_exercise_2/verb-coda-morpho-phon-study.xlsx`; now `verbal-system.md` §4.2.2,
  `phonology.md` §4.4.14) surfaced six entry-level fixes. Applied this session:
    - ***bényǫ*** changed to **noun-only** ("an opinion; a view") — *opinion* does not verbalize; the
      former "to think / to opine" verb sense removed.
    - ***reut*** note added: the form *reutto* "get it to" (< *get it to*, geminate /tː/) lives under this
      lemma, not as a separate headword.
    - ***ospii*** phon-development cross-refs repointed to the new fossil-resurrection family — labial
      rescue now §4.4.11 **[Settled]** (was "§4.4.1 … [Provisional]"); progressive *ospiihıĩ* noted (the
      /k/ breathing to /h/ where no /w/-suffix rescues it).
- **B12 morphophonology corrections (set 2 of 2) — coordinated phonology/orthography pass (user
  decision).** Two of the three deferred items were taken on with their cross-document consequences:
    - ***epplii* → *eplii* (no labial gemination):** GA *apply* /əˈplaɪ/ has a plain /pl/ onset, not an
      ambisyllabic /pp/ — the geminate was spurious. Headword, IPA (/ˈɛpli/), etymology, and phon-development
      updated; all live `rhiiyepplii`/`epplii` cross-refs respelled (*rhiiyeplii*; in the *rhiiy*, *rhiiynii*,
      *rhiiysseunnou* entries). Cross-doc: `phonology.md` v4.5 renamed §4.4.6 "apply gemination" →
      "labial gemination" and demoted it to [Provisional — unattested] (its only witness was *epplii*);
      `orthography.md` v3.9 flags `pp` = /pː/ as predicted-but-unattested. (Dated changelog entries below that
      cite *epplii* are left verbatim as historical record.)
    - ***rhikriu* → *rhikriutt* (glottal coda, user decision):** coda /t/ → /ʔ/ (coda glottaling, §4.4.11),
      written ⟨tt⟩; IPA /ɻɪˈkɾɪːʔ/. Under inflection the /t/ re-exposes (the fossil resurrection): progressive
      *rhikriuıĩ*, preterite *rhikriuri*. Synced in `verbal-system.md` §4.2.2 and `phonology.md` §4.4.14.
    - ***preb* → *baŕep*:** **resolved** (user confirmed the analysis) — see the prep-breaking item below.
- **prep-breaking rule + the three /pr/ verbs (user decision).** The B12 study revised all GA /pr/-initial
  verbs to a single onset reflex; the underlying rule is now formalized as **prep-breaking** (`phonology.md`
  §4.4.5, v4.6): word-initial /pr/ → /bɑˈɾ̥/ ⟨baŕ⟩ (cluster-breaking epenthetic /ɑ/, /p/→/b/, rhotic → devoiced
  tap /ɾ̥/). Entries reconciled onto it:
    - ***preb* → *baŕep*** /bɑˈɾ̥ɛp/ (resolves the old word-final /p/→/b/ flag — the word now simply ends in /p/).
    - ***beŕaumss* → *baŕaumss*** /bɑˈɾ̥ɑmsː/ (*promise*) — epenthetic /ɛ/ → /ɑ/, onset standardized.
    - ***baurrâuss* → *baŕâuss*** /bɑˈɾ̥ɑsː/ (*process*) — /ɻ/ ⟨rr⟩ → devoiced /ɾ̥/ ⟨ŕ⟩, epenthesis standardized.
      **[Open:** the study writes the headword *baŕâustts* (coda ⟨stts⟩); that coda revision is not derivable
      from current rules, so **only the onset was standardized** — confirm the intended coda.**]**
  - The /ɑ/-epenthesis is shown **general** to labial-stop + rhotic onsets: existing *baurrits* (< *bridge*,
    /br/) is the **voiced sibling** (rhotic stays /ɻ/) and now cites the rule. The two former ad-hoc flags
    (`[New rule needed: stop–rhotic epenthesis]`, `[Open: cluster epenthesis + /r/-devoicing]`) are retired.
    Companion: `phonology.md` v4.6; the §5.1 word-final-/p/-voicing sub-question withdrawn (its only evidence
    was *preb*).

### 2026-06-22

- IPA reconciliation pass (per `ipa-reconciliation-note.md`, surfaced by `spell2ipa.py`
  validation): corrected the devoiced rhotic from /r̥/ to /ɾ̥/ in *ŕe* and *ŕeut* (IPA
  fields, etymology prose, and cross-refs), and the nasal vowel from /ẽ/ to /ɛ̃/ in *ęy*
  (IPA field; nasalized glide /j̃/ kept). Both align the dictionary with `orthography.md`
  (`ŕ` → /ɾ̥/, §2.3; `ę` → /ɛ̃/, §3.6). The *éuskrıì* hypothetical /kr/→/ɾ̥/ note was also
  updated for symbol consistency, though the pathway it describes remains [Open].
- Left verbatim (house-style: dated changelog entries preserved): the /r̥/ mentions in the
  2026-04-30 *ŕe* entry, and the /ẽj̃/ mention in the 2026-05-20 *ęy* entry.
- Resolved (owner ruling): word-final `s` does **not** devoice — a final `s` is /z/ like any
  other non-onset `s`. Committed to `orthography.md` §2.2 (v3.5). Consequently **renamed
  *récquıìs* → *récquıìś***: its final /s/ (< GA *likewise* /z/) is retained but reanalyzed as a
  **lexical, idiosyncratic** devoicing rather than a regular rule, so the form now carries the
  devoicing diacritic `ś`. IPA /ˈɾɛkʷːis/ unchanged; Phonological-development line reworded; the
  live cross-ref in the *also/approximately* adverb entry and the labial-rescue attestation list
  in `phonology.md` §4.4.1 updated to *récquıìś*. Historical changelog/versioning mentions of
  *récquıìs* (here and in `phonology.md` v2.4) left verbatim. NB the `dictionary-index.md`
  quickref still shows *récquıìs* — it regenerates on the next quickref rebuild.
- Deferred / not yet applied: *ręim* /ˈɾẽim/ (`ęi` → /ẽi/) postdates the reconciliation note and
  carries the same /ẽ/-vs-/ɛ̃/ inconsistency, but via the `ęi` digraph; flagged for the owner to
  confirm whether Decision 3 extends to the `ęi` diphthong nucleus before editing.
- **Sessions D — Batch D4-A (verbs, SAYING core).** Added 11 new verb entries: *o* (quotative
  < *go*; suppletive perfect *rhentt*), *þilnn* (< *fill in*), *ospii* (< *speak*; combining form
  *ospokwþ*), *baurzıĩ* (< *barge in*), *bekw* (< *bicker*), *beŕaumss* (< *promise*), *pauyiis*
  (< *apologize*), *reut*/*reuto* (< *get it*), *rhiib* (< *drive*), *rhikriu* (< *recruit*),
  *rhinnw* (< *wonder*; frame-split). Appended a progressive-shaped note (*beussno*) to the
  existing *beussou*, kept as the lemma. IPA seeded with `spell2ipa`, then hand-corrected (stress:
  *baurzıĩ* on the *in* particle; *bekw*/*rhinnw* initial; the converter's final-stress default
  corrected throughout).
- **Open phonology flags (surfaced, not acted on — for a future phonology session):** word-initial
  /ɡ/-drop (*o*); /f/→/θ/ (*þilnn*); epenthetic-/o/ prothesis (*ospii*); /dʒ/→/z/ (*baurzıĩ*);
  /ɪ/→/ɛ/ (*bekw*); word-initial /p/→/b/, /pr/-cluster epenthesis, and unstressed /əs/→/sː/
  (*beŕaumss*); /ʌ/→/ɪ/ and /nd/→/nː/ (*rhinnw*); /dr/→/ɻ/ and coda /v/→/b/ (*rhiib*); coda
  /t/-retention (*reut*).
- **§3.22 progressive/-ed forms deferred [Open: pending B12]:** *bekrrıĩ*, *rhiimm*, *rhikriutm*,
  *beussno*, *pauyiist*.
- **Homophone flag:** quotative *o* is one of three homophonous *o* lemmas (article; quotative;
  quote-opener < *oh*); a disambiguation convention is still pending, to be settled when Batch
  D4-D adds the other two.
- **Correction — *rékriiyä* → *rekriiâ* (§2.6 override).** Renamed the headword in place and updated
  the form: final /æ/ → /ɑ/ `â`, the second-foot /jæk/ reduced (second /j/ → ∅, coda /k/ → ∅), and
  ultimate-syllable stress + pitch adopted (an ideophone-class licence). The entry **gains the
  ideophone sense** (dialect/"Rickety Yak" speech, wrist-rotation gesture) and is now the dictionary's
  first **ideophone (IDEO)**-class entry; the former chatter-verb sense is retained as the verbalized
  form *rekriiâkm*. IPA /ɾɛkˈɾiːæ/ → /ɾɛkɾiˈɑ́/. The reference docs (`ideophones.md`,
  `verbal-system.md` §4.2.3, terminology registry) already use *rekriiâ*; this brings the dictionary
  into line, and pre-handles the *rekriiâ* member of Batch D4-B.
- **No-op — *piies* retirement.** *piies* was never a `dictionary.md` headword (it is a matrix-particle
  member); its retirement/supersession by *reś* was completed in Sessions T/V/L (registry,
  `verbal-system.md` §11, `language_reference.md` §3.7) with trails. No dictionary action required;
  *reś* itself enters in Batch D4-D.
- **Sessions D — Batch D4-B (ideophones).** Added 5 ideophone (IDEO)-class entries: *rhemmemmêm*
  (< *boom boom boom*; bullet-pointed/confrontational; χ back-of-hand clap), *rhitmmtm* (< *nuh-uh*;
  refusal; *t* → /ʔ/, stress on geminate syllabic *m̩ː* — phonotactic licence), *bauwouwou*
  (onomatopoeic; speaking GA; χ wrist rotation), *riprprp* (< *drip drip drip*; onomatopoeia, via
  *-ðs*), *bet bät* (< *pitter-patter*; onomatopoeia, via *-ðs*). With *rekriiâ* (above), Batch D4-B
  is complete. All point to `ideophones.md` as the canonical class home; **IPA is [Provisional]**
  throughout, consistent with the hub deferring it to a phonology pass.
- **Hub sync + form finalized — *rhémmen·bèm* ~ *rhémm·bèm* → *rhemmemmêm* (done 2026-06-22).** The
  boom-boom-boom ideophone's form was finalized as ***rhemmemmêm*** (ultimate stress, /ɻɛmːɛmːˈɛm/;
  beats marked by gemination) and propagated to `ideophones.md` (v1.1 — §1, §2, §3, §5, §6, §8),
  `verbal-system.md` §12.1, and `terminology-registry.md`. **Interpunct loop closed:** per author
  ruling the interpunct has *no* beat/rhythm function — only syllable-division disambiguation — so the
  spurious "ideophone-beat" use was **retired** from `orthography.md` §3.5 (→ v3.6) and `ideophones.md`
  §7. The earlier stress/IPA discrepancy is resolved (stress now on the final beat, matching the
  circumflex *ê*). The ideophone **phonotactic-exemption rule** (`phonology.md`) remains its own
  already-flagged session item.
- **Sessions D — Batch D4-C (nouns).** Added 10 noun entries: *baıĩ* (< *money*), *baurrits* (< *bridge*),
  *bäeĩyi* (< *manager*), *belkm* (+ reduplicated *belkmlkm*; < *welcome*), *bǫëiio* (< *morning joe*;
  coffee; IPA [Open]), *eiem* (< *A.M.*), *noblę* (< *the blank*), *piiem* (< *P.M.*), *riųś* (< *news*;
  nasalized minimal pair with *riuś* "juice" — back-cross-ref added to *riuś*), *rheĩ* (< *rain*;
  progressive-shaped *rheinn* [Open: pending B12]). *riuś* "juice" already existed and was not re-added.
- **P/O reverberations flagged (applied to these new entries, but NOT yet swept across the lexicon — for a
  dedicated phonology/orthography session):**
  - **`au` = /ɑ/** (short), not /ɑː/ — orthography. Sweeps every `au` IPA, incl. D4-A *baurzıĩ*, *beŕaumss*
    and existing *baunnw*, *baurrâuss*, etc.; the `spell2ipa` table (`au`→/ɑː/) needs updating. (`aa` = /ɑː/
    deliberately **deferred** — may not occur; add only when a form needs it.)
  - **non-initial `rr` = /ɻ/** (the non-initial spelling of `rh`), not a geminate tap — orthography. Sweeps
    *baurrâuss*, *baurrits*; the converter (which geminates `rr`) needs the rule.
  - **Rhotic renotation** — phonology §4.4.1: GA "r" is broad notation for /ɻ/ (no change in the approximant);
    the innovation is the **tap /ɾ/** phonemicizing (a GA allophone of /d/). Renotate the "/r/→/ɻ/" SC steps.
  - **`nopiem` → `nopiiem`** downstream of *piiem* (`verbal-system.md` §12 / `ideophones.md`).
- **P/O session executed (2026-06-22).** Items 1–4 of the reverberations above, done. **`au` = /ɑ/:**
  committed to `orthography.md` v3.7 (the one non-lengthening `Vu` digraph; the `a`/`au` overlap framed as
  a naturalistic low-back asymmetry — schwa de-phonemicized) and `phonology.md` v4.3; swept 6 dictionary
  IPAs (*baunnw*, *baurrâuss*, *baurzıĩ*, *bauwouwou*, *beŕaumss*, *pauyiis*) + their `au` SC-mentions (and
  the hypothetical *þautt*); `spell2ipa.py` table updated (`au`→/ɑ/). **`rr` = /ɻ/:** the dictionary was
  already correct (*baurrâuss* /bɑˈɻɑsː/, *baurrits* /bɑˈɻɪts/); added the rule to `spell2ipa.py`
  (`rr`→/ɻ/). **Rhotic renotation:** the 4 SC lines reading "/r/→/ɻ/" (*rhemmêś*, *rhibôet*, *rhikriu*, and
  the *-ing* entry) renotated to "GA rhotic /ɻ/ retained"; `phonology.md` v4.3 overview clarified.
  **`nopiem` → `nopiiem`:** done in `verbal-system.md` §12 + `ideophones.md`; *piiem*'s cross-ref updated.
  Still open: the pre-existing May P/O backlog (dotless-`ı`, `iiy` stress-grave, circumflex headwords; the
  §5 phonology bucket) and the ideophone phonotactic-exemption rule.
- **Orthography respell-sweep verified (2026-06-22).** The `œ`→`oë` / `æ`→`ä` convention sweep is
  complete in the dictionary body (headwords swept incrementally / at orthography v3.1: *boë, noë,
  boëś, hoë hoś*); the lone remaining orthographic stray — *rékriiyæ* → *rékriiyä*, in the *rekriiâ*
  supersession trail — is fixed. All other `æ` are IPA /æ/ or GA reconstructions (untouched); `œ` no
  longer occurs. `cascade.py` is not in the repo. The `dictionary-index.md` / `phonology-quickref.md` /
  `orthography-quickref.md` quickrefs still show pre-sweep forms (*bœ, nœ, boeś*) and refresh on the
  next quickref rebuild. The separate *boëś* diphthong-vs-hiatus question stays [Open]. (`orthography.md`
  §6 "respell sweep (pending)" closed → v3.8.)

### 2026-06-12

- **Batches A + B (translation-exercise lexicon), 36 entries**, written after a two-draft review cycle with user corrections applied: *bényǫ* (pitch-explicit; ogonek-fold), *kli* (< *klik*; coda k-loss regular, perfect *klikt*), *baurrâuss* (< *berrauss*; epenthetic /ɑ/), *nott* (< *not*; glottal coda), *ǫ* (citation form; *ǫıĩ* reanalyzed as imperfect), *rhıĩ* (+ ring-noun sense), *split* (+ transitive share sense), *þautt* (< *þau*; glottal coda; suppletive-deverbal proposal), *þliu* (< *þlii*), *riuś* /ˈɾɪːs/, *thių* /tʰɪ̃ː/, *benkwtt* (GA-input pre-/ŋk/ conditioning recorded). Collisions: *béuksoè*, *beykw* pre-existing; *beykw* respelled **beikw** (approved). Grapheme sweep executed (*ä*, *oë*; *boëś*; collation §2 updated); stale /ɔɪ/ flags repaired to choice-smoothing citations. Schema §1: frame-tagged senses convention adopted.
- **[New rule needed]** for the next phonology session: **/ŋ/ resolution** — no /ŋ/ phoneme: word-final /Vŋ/ → nasalized vowel + elision (*rhıĩ*; and the *-ing* reflex /ĩː/ in *ǫıĩ* — the first attested *-ing* outcome, the §5 scaling answer); pre-/k/ /ŋ/ → /n/ with [ŋ] allophony (*benkwtt*, *rhink*). **Long-GOOSE split** — /uː/ → /ɪː/ `iu` (*riuś*, *þliu*, *thių*) beside short goose-foot-strut /ɨ/; the *do*-counterfactual in §5.2 should read *riu*, not ⟨ii⟩. **/ts/ → /sː/ coalescence** (*ossıî*). **Stop–rhotic epenthesis = /ɑ/** (*baurrâuss*; propagate to future derivations). **Latent-coda resurfacing** as a class: *kli* ~ *klikt* joins linking *r* (*bemmw* ~ *bemmorret*). **Homorganic nasal-stop leveling** /mb/→/mː/ (*bemmw*).
- **Open phonological questions (data logged):** coda-/t/ conditioning — glottaling (*nott*, *þautt*, *meiktt*, *benkwtt*) vs. retention (*split*, *rhibôet*, *rérèyt*); pass-out word-initial voicers now three (*beussou*, *baunnw*, *baurrâuss*) against resisters (*pot*, *pikkp*, *piquô*); aphesis (*bemmw*, *bényǫ*); /ɪ/-lowering (*bényǫ*, *renw*); medial /t/ loss (*nouś*); medial /n/ loss (*rhemmêś*); appendix /ɨ/-deletion (*pikkp*); affricate-fork ordering relative to the stress shift (*ŕequôþw* pre-shift vs. *rhiitsô* post-shift); word-final /p/ voicing (*preb*); retained-coda nasal spreading (*ręim*).
- **Open orthographic questions:** `sh` vs. `š` (*ŕeush*, *rhiiyshêush*); headword pitch-marking/circumflex pass for this batch (convention application unconfirmed — entries carry user-attested marking only); collation re-sort pass pending tooling; canonical final-/ʔ/ spelling (`tt` vs. `ʔ` glyph).
- **Registry:** first **suppletion** candidate annotated — *þokss/þautt* deverbal pairing (user proposal; activation and the *þott* leveling variant pending decision).
- **Policy:** two non-GA lexemes admitted (*rhémstwè*, *twıítò*) — nonce-source policy line flagged for the recipe's next revision.
- **Same-day verdicts applied:** *þott* adopted over *þautt* (suppletion **activated** — first attested case, *þokss/þott*; registry updated; *þautt* retained as archaic variant). `sh` over `š` (collation §2 and entry flags updated; `š` retired). Circumflex pass run on the batch — monosyllables and single-full-vowel words exempted [scope decision, confirm]: *rhibôet*, *ossıî* (user-specified); *baurrâuss*, *rhiitsô*, *ŕequôþw*, *rhiiyshêush*, *rhemmêś* (extension, for review). `ʔ` ruled IPA-only: orthography sample forms corrected to `tt`; **[Open: pre-consonantal /ʔ/ spelling — *hoʔnʔnts* headword pending]**; **[Open: pre-convention headword retrofit — *ŕeut* (final glottal → *ŕéutt*?), with the existing unretrofitted-pitch set]**. Remaining non-coincident polysyllables' acute pitch-marking (*osquihii* → *osquíhii*?) **[Open — follow-up pass]**.

### 2026-06-10

Terminology and pointer cleanup; no entries added or removed. Historical changelog entries below are left verbatim as records.

- **Registry sweep (June 2026 batch):** entry bodies for *ęy*, *nocquıî*, *rhiiy*, and *skwkw* normalized from *volitive / non-volitive* to *go-ahead / get-oneself*; *nocquıî*'s reading-distribution open question restated with the four reading names (happenstance, effortful self-benefit, threshold, backdrop — formerly PH/AB/INC/PS); *ritsstw* and *toutw* Foot lines and cross-refs updated from *sesquisyllabic* to *appendix*.
- **Gloss tags:** NONVOL → NVOL in POS lines and sense labels (LVC.NVOL.NEG, NVOL.NEG), matching `terminology-registry.md` and verbal-system v2 (user decision, 2026-06-10).
- **Stale [Open] flags closed against committed rules** (user decision, 2026-06-10): *beussou* /p/→/b/ environment (phonology §4.4.1), *epplii* initial-schwa strengthening (E5, §4.4.3), *rhiiysseunnou* /nd/→/nː/ (§4.4.1). *toutw*'s coda-/l/ flag repointed at E2c (§4.4.3, paths still [Open]); *epplii*'s /aɪ/ flag repointed at the §5.1 data-gathering bucket.
- **Pointer repairs to current sibling numbering:** phonology §6.1 → §4.5 (*ritsstw*, *ŕeut*); phonology §5.2 → §4.3 (*toutw*); orthography §4 → §1 (*hohô*). §3's `ss` note and *nocquıî*'s `cqu` note updated from "pending propagation" to propagated (`orthography.md` §2.2/§2.4, with `cqu`-vs-`kkw` standardization [Open] in its §6).

### 2026-05-24

Batch addition: 36 new entries from `drafts/batch-dict-entry-0523.xlsx` (51 source rows; some consolidated or deferred). Entries span the b-, e-, h-, n-, o-, p-, r-, rh-, s-, and t-regions. All entries with unresolved phonological steps carry inline `[Open]` flags; none resolve any existing `[Open]` items without an explicit decision.

**Open questions surfaced (propagate to phonology session):**
- /v/ conditioning: /v/ → /b/ before back vowels vs. /v/ → /ɾ/ (tap merger) before front vowels — candidate rule, not yet committed.
- /ɫ/→/ɻ/ candidate rule: all /l/-initial GA words → /r/-initial headwords, suggesting dark-l vocalization path to /ɻ/ → R-Assim → /ɾ/.
- /ɪ/→/ɛ/ after onset: appears in *benskyi*, *béntsıìy*, *rékwıì* — rule not in §4.
- /ə/→/o/ after /n/: flagged in *noê* — rule not in §4.
- /aɪ/→/ɛ/ short reflex: third candidate pathway alongside established /eː/ and /i/ reflexes.
- /aɪ/→/i/ short reflex: fourth candidate; appears in *récquıìs*, *rıírǫ*, *rhiwıĩ*.
- /ɔɪ/→/oe/: parallel to established boë/boeś pathway; now attested in *noë* as well.
- /ɜːr/→/ɨː/ vocalization: needed for *rhiušp*; not in §4.4.2.
- Coda /t/ retention vs. E2a: *pot*, *rérèyt* show unexpected /t/ retention.
- /k/ labialization: coda /k/ absorbing adjacent /w/ → /kʷ/; needed for *piiquóä*, *piquô*, *récquıìs*.
- /s/ in /sp/ cluster: debuccalization blocked? Needed for *spyi*.

**New entries (collation order):** *barnkw*, *bárkennò*, *bawiiquoh?*, *bayarę*, *bąêų*, *benıîä*, *benskyi*, *beńt*, *béo·ò*, *bessts*, *béuksoè*, *beušiioskô*, *beusp*, *beųtw*, *bewii·iit*, *bewiipessô*, *beykw*, *bęiink*, *boëś*, *boë*, *e*, *emmáwwè*, *éuskrıì*, *hohô*, *hóhonìt*, *hoë hoś*, *noê*, *nóeıìe*, *noë*, *ohô*, *óhò*, *ouś*, *piiquóä*, *piquô*, *pot*, *récquıìs*, *réıì*, *rékriiyä*, *rékwıì*, *rérèyt*, *reųś*, *rıírǫ*, *rhéulyèś*, *rhiušp*, *rhiwıĩ*, *spyi*, *toś*.

**Deferred/compound entries (IPA [Open]):** *bawiiquoh?*, *bárkennò*, *beušiioskô*, *bewii·iit*, *bewiipessô*, *nocquiie-ŕóųzǫ* (already present).

### 2026-05-20

Added four negative-system morpheme entries: *ęy*, *nocquıî*, *rhiiy*, *skwkw*. Back-cross-refs to *rhiiy* added to *epplii*, *rhiiynii*, *rhiiysseunnou*.

- **ęy** (ę-region, first ę-entry): VOL.NEG concord reinforcer from GA *any* /eni/. POS: `aux.` Orthographic decision: glide nasalization in /ẽj̃/ left unmarked — headword *ęy*, not *ęỹ* — on the grounds that nasalization is predictable from the flanking nasalized vowel. [Open: function-word smoothing condition — a lexical word such as *penny* would remain disyllabic; rule not yet in §4.]
- **nocquıî** (n-region, after *nobêt*): LVC.NONVOL.NEG from GA *not quite* /nɑʔ kwaɪʔ/. POS: `aux.`; also adv. and deriv. prefix. Includes Morphology section for the *nocquii-* prefix. Spelling: `cqu` for /kʷː/ dictionary-internal pending `orthography.md` propagation. [Open phonological questions: (1) /ɑ/→/o/ raising-and-rounding — new rule needed. (2) /ʔk/→/kʷː/ junction gemination — new rule needed. (3) coda /ʔ/ drop condition at compound junctions — new rule needed.]
- **rhiiy** (rh-region, first rh-entry — before *rhilþ*): polyfunctional morpheme from GA *really* and *not really*, consolidated as a single lemma. Per-sense etymology adopted as a schema extension for polyfunctional grammaticalized morphemes with divergent source phrases. POS: `aux.` (general negation and NONVOL.NEG reinforcer); also deriv. prefix. 4 senses.
- **skwkw** (s-region, first s-entry — between *ŕeut* and *toutw*): LVC.VOL.NEG from GA *skip* /skɪp/. POS: `aux.`; also adv./substitutional and interj. Derivation flagged as irregular. [Open: foot structure of vowelless syllabic obstruent.]
- **POS tag decision:** `aux.` adopted uniformly for all four negative-system markers. Draft source used `gram.`; not adopted.
- **Headword revision:** *hoiom* → *hoiiǫ* (/ˈhoiom/ → /ˈhoiõ/). Phonological development clarified: labial /m/ colors the preceding schwa to /o/ (rather than the expected /ɛ/ from regular strengthening), then /m/ elides leaving nasalization on the vowel. The prior [Open] on the final syllable (§6.2) is resolved for this entry. [Open: labial-coloring-of-schwa + /m/-elision-with-nasalization proposed as a productive rule for all *-ium* endings (*podium*, *Colosseum*, *Liam*); to be formalized in `phonology.md` in a dedicated session.]
- **Three *nocquii-* compounds** added as stubs (all base words pending): *nocquiiayo* (decaf; base *ayo* "joe/coffee"), *nocquiie-ŕóųzǫ* (Down syndrome; base *ŕóųzǫ* "chromosome"), *nocquiissprıĩ* (the cold false-spring weeks; base *sprıĩ* "spring"). Collation order: nocquiiayo (a) < nocquiie-ŕóųzǫ (e) < nocquiissprıĩ (s). [Open: the *nocquiiayo* headword lacks the linker *-e-* that the *nocquıî* Morphology section predicts before vowel-initial bases — combining-form rule needs reconciling.]

### 2026-05-19

- Added entry *rhilþ* ("wolf"). Straightforward derivation from GA *wolf* /wʊɫf/; all three sound changes settled (onset /w/ → /ɻ/, /ʊ/ → /ɪ/ by convention, /f/ → /θ/). Coda /l/ preserved in cluster /lθ/ (E2c exempts cluster environments). Foot left [Open] pending resolution of whether coda consonants contribute weight.
- Added entries *béntsıìy* ("later") and *nobêt* ("soon; in a short while"), cross-referenced as anaphoric/deictic counterparts.
  - **Open phonological questions (*béntsıìy*):** (1) /v/ → /b/ in onset — §4.4.1 gives general /v/ → /r/; new environment-specific rule proposed. (2) /ɫ/ → /j/ with palatal consonant as left flank — §4.4.1 conditions the rule on both flanks being high front vowels; this extends or replaces that environment.
  - **Open phonological questions (*nobêt*):** (1) /ə/ → /o/ rounding after /n/ — no current rule in §4.4.2. (2) /ɪ/ → /ɛ/ after /b/ — no current rule in §4.4.2.
  - **New orthographic conventions (see §3):** (1) Dotless `ı` when one element of the `ii` digraph takes a diacritic — dictionary-internal, pending `orthography.md` propagation. (2) Stress grave on the vowel element of `iiy` (the second `i`) rather than on trailing `y`, conflicting with `orthography.md` §3.7 — pending reconciliation. (3) Circumflex used in headwords when pitch and stress coincide (formal-register form), as in *nobêt*.

### 2026-05-17

- **Schema reformatting.** All existing entries (beussou, epplii, hoiom, hoʔnʔnts, ritsstw, rhiiynii, rhiiysseunnou, ŕe, ŕeut, toutw) converted to the new prosaic format per §1: etymology line with drift folded in, single form line (POS/IPA/foot), compact Sound changes line. Explicit field headers (`**GA etymology:**`, `**Part of speech:**`, etc.) and standalone `[Drift note: ...]` brackets removed. Notes sections stripped of propagation tickets and paradigm-candidate flags; only form-specific observations retained.
- **Schema revision (second pass).** All 10 entries reformatted with: (1) `#### Etymology` as a labeled section opener; (2) explicit `**Part of speech:**`, `**IPA:**`, `**Foot:**` labels on the form line; (3) `Sound changes` renamed to `Phonological development` throughout. Preamble files updated to route all monospace font to Brill (`\let\ttfamily\rmfamily`), eliminating DejaVu Sans Mono from compiled output.

### 2026-04-30

- Added entry *ŕe* ("today"; interj. "hurry!"). High-frequency colloquial form with two irregular shifts (onset /t/ → /h/, /eɪ/ → short /ɛ/), neither proposed as a rule.
  - **Open phonology nuance:** the /h/ + tap → /r̥/ coalescence in onset (without M1 metathesis) is plausibly a generalization of the M1 mechanism in `phonology.md` §4.3 — worth clarifying when phonology is next revised.
  - **Open phonology revision:** `phonology.md` §8.1 stipulates that degenerate (single-syllable) feet are licensed only if the syllable is heavy; *ŕe*'s light-monosyllabic foot /ˈr̥ɛ/ is a counterexample. The minimality clause appears to be an overgeneralization on limited data and should be relaxed when phonology is next revised.
- Added entry *beussou* ("to sleep; to pass out").
- **Schema revision:** renamed "GA etymon" to "GA etymology" in §1, expanding the field to accommodate drift notes and source-construction context. Existing entries (*hoiom*, *hoʔnʔnts*, *ŕeut*, *ritsstw*) updated to use the new bullet label.
- **Orthographic addition:** added §3 note on `ss` /sː/ as standard geminate spelling, with `śś` as formal variant. Convention is dictionary-internal pending propagation to `orthography.md`.
- **Open phonological question:** new rule needed in `phonology.md` §4.1 for /s/ → /sː/ at syllable boundary preceding stress (vs. default /s/ → /h/).
- **Open phonological question:** environment for /p/ → /b/ in onset to be finalized — current proposal is "before /ɛ/ (and long counterpart), blocked before /i, ɪ, ɑ, o/ and clusters."
- **Open phonological question:** §4.1's "coda /ʔ/ never elides" needs softening to permit lexical exceptions in grammaticalized particles (e.g., GA *out* in phrasal-verb lexicalizations).
- **Open orthographic question:** with `s` predictably voiceless in onset (since onset `s` derives only from GA /st/, GA /s/ having debuccalized to /h/), the `ś` grapheme may be redundant in onset position. Worth verifying against `orthography.md` whether `ś` is doing real work outside non-onset environments.
- **Cross-system note:** *beussou* flagged as candidate verb for volition-paradigm illustration (`language_reference.md` §3.4.2).

### 2026-05-03

Batch addition of four verbs: *epplii*, *rhiiynii*, *rhiiysseunnou*, *toutw*. Plus collation fix for *ritsstw*.

**Entries added:**

- Added entry *epplii* ("to spread on; to apply oneself; to apply for"). Three senses inherited from GA *apply*'s polysemy. Sense 2 admits an alternative form *rhiiyepplii* with an `rhiiy-` intensifier prefix.
- Added entry *rhiiynii* ("to need; to want"). Lexicalizes GA *really need* with a fully-bleached `rhiiy-` prefix from *really*. The need/want polysemy is a productive cultural/grammatical marker.
- Added entry *rhiiysseunnou* ("to be different; to be excellent"). Lexicalizes GA *really stand out* with the same fully-bleached `rhiiy-` prefix.
- Added entry *toutw* ("to cost; to amount to"). Lexicalizes GA *to total to* as a single verb.

**Collation fix:**

- Moved *ritsstw* to its correct position per the alphabet (`r < rh < ŕ`). It had been incorrectly placed at the end of the entries section (after the ŕ-region); it now sits between the h-region (after *hoʔnʔnts*) and the rh-region (before *rhiiynii*). No content changes to the entry itself.

**Open phonological questions surfaced:**

- **/iː/ as a phoneme.** `orthography.md` §3.2 states /iː/ does not occur in the conlang, but *rhiiysseunnou*, *rhiiynii*, and the existing *Emily* derivation in `phonology.md` §6.1 all attest /iː/ from /ɪji/-smoothing. §3.2 needs revision to admit /iː/ as a phoneme. The orthographic spelling `iiy` is the working convention for long /iː/, with bare `ii` reserved for short tense /i/ — this contrast is on display within *rhiiynii* itself (prefix `rhiiy` /ɻiː-/ vs. stem `nii` /ni/).
- **/nd/ → /nː/ in coda.** Attested in *rhiiysseunnou*. New rule needed in `phonology.md` §4: nasal+stop coda cluster simplifies to geminate nasal, by regressive assimilation or compensatory lengthening.
- **Coda /l/ → ∅ outside clusters.** Attested in *toutw*. `phonology.md` §3.2 implies this diachronic loss (since /l/ "occurs only in clusters") but §4 does not state it explicitly. Should be added or subsumed under E2.
- **Initial unstressed /ə/ → /ɛ/.** Attested in *epplii*. New rule needed in `phonology.md` §4.2: initial schwa (when not absorbed or elided) strengthens to /ɛ/, paralleling the final-schwa-strengthening pathway already in §4.2.
- **/aɪ/ → short /i/.** Attested in *epplii*. `phonology.md` §4.2 lists /ai/ → /iː/ ~ /eː/ as conditioning-open; *epplii* adds short /i/ as a third reflex. Conditioning still open — possibly stressed-position-before-geminate, possibly lexically conditioned for high-frequency verbs.
- **Aspiration's phonemic status.** Surfaced by *toutw*'s /ˈtoːtw̩/. Treated as allophonic and orthographically silent (English-style: voiceless stops aspirate in stressed onsets), but not yet committed in `phonology.md`.

**Reused phonological flags from prior changelog entries** (no new commitment needed, but worth noting which entries newly attest each rule):

- `/st/ → /sː/ at stressed-syllable boundary` — first flagged with *beussou*; now also attested in *rhiiysseunnou*.
- `Coda /ʔ/ drop in lexicalized *out*` — first flagged with *beussou*; now also attested in *rhiiysseunnou*.
- `/ɫ/ → /j/ between high front vowels` — implicit in the *Emily* derivation in `phonology.md` §6.1; now explicitly attested in *rhiiynii* and *rhiiysseunnou* as a regular rule.

**Open orthographic questions surfaced:**

- **Geminate-doubling generalization.** Dictionary §3 currently licenses `ss` for /sː/ only. This batch generalizes the principle: `nn` for /nː/ (in *rhiiysseunnou*), `pp` for /pː/ (in *epplii*). The unified rule — "doubled consonants represent geminates" — should be propagated to `orthography.md` §2.
- **`eu` digraph unification across two diachronic sources.** `orthography.md` §3.2 lists `eu` as the smoothed-schwa pathway for long /ɛː/ only. *rhiiysseunnou* attests a second pathway: /æ/-with-preserved-duration before nasals, where GA's tense-lax distinction is reanalyzed as length. The orthography unifies both sources under `eu`. Worth recording in `orthography.md` as a single graphemic rule with two etymological feeds.
- **Spelling convention for /iː/ vs. short tense /i/.** Working rule (from this batch): long /iː/ is `iiy` where there's an etymologically-justified glide source, and bare `ii` is short tense /i/. The contrast is on display in *rhiiynii*. To be confirmed when `orthography.md` §3.2 is revised.

**Cross-system notes:**

- *rhiiysseunnou*, *rhiiynii*, and *epplii* (sense 2) all flagged as volition-paradigm candidates (`language_reference.md` §3.4.2), joining *beussou*. The growing set of volition-relevant verbs is starting to anchor the eventual paradigm illustration.
- The `rhiiy-` prefix from bleached *really* shows productive stratification across the lexicon: fully bleached/lexicalized in *rhiiysseunnou* and *rhiiynii*, still functionally an intensifier in *rhiiyepplii*. This is a good candidate for a future grammatical note in `language_reference.md` on incomplete grammaticalization as a productive design feature.