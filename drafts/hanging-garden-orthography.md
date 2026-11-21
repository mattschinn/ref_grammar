# Draft: the Hanging Garden orthography (orthography.md v4.0)

> **Superseded 2026-11-21** by `drafts/dimples-orthography.md`, which keeps this draft's §4 rulings (except dotless `ı`, §4.1) and changes the marks. Kept as the record of those rulings; archive it with the Dimples draft at integration.

**Targets:** `orthography.md` (major rewrite of §1–§4 and §6), `language_reference.md` §2.3 summary, `terminology-registry.md` (mark names), then a mechanical respell of every canon doc, the dictionary, the diacritic typer and the site. Roadmap: `planning/hanging-garden-reform-plan.md`.
**Source:** the *Seven Orthographies* comparison artifact (2026-11), which set seven candidate systems against the same test words and two passages from `examples.md`. The author picked **Hanging Garden**, subtitled "tiers inverted," on 2026-11-15. The decisions in §4 are the author's rulings from 2026-11-15 and 16. One of them departs from the artifact's version: stress takes the ogonek, not a bar (§4.7).
**Depends on:** `phonology.md` v4.13 (§3.3 final vowel run; §3.4 two kinds of prominent syllable).

---

## 1. Thesis

The current spelling added each mark when a form first needed it. As a result, the space above a letter carries pitch, stress, devoicing, nasality and vowel quality, depending on which letter it sits on. Hanging Garden assigns each feature to one side of the letter:

- **Above the letter: the body.** Tilde for nasality, ring for voicelessness, dot for the retroflex.
- **Below the letter: the tune.** A dot for a pitch accent and an ogonek for stress. Tune hangs under the word like a line of score.

The pitch dot is Vietnamese's own heavy-tone mark, in keeping with the orthography's Vietnamese model.

## 2. Mark map

| Zone | Mark | Job | Replaces |
|---|---|---|---|
| above | tilde `ã ẽ ĩ õ ũ ỹ w̃` | nasal, on every vowel and both glides | ogonek `ą ę ǫ ų`, and the tilde on `ĩ ỹ w̃` |
| above | ring `n̊ m̊ r̊ s̊` | voiceless sonorant; the marked non-onset /s/ | acute `ń ḿ ŕ ś` |
| above | dot `ṙ` | /ɻ/, in every position | `rh` (onset) and `rr` (elsewhere) |
| above | diaeresis `ä` | /æ/ | unchanged |
| above | diaeresis `oö` | the /oe/ diphthong (§4.2) | `oë` |
| below | dot `ẹ` | pitch accent (§4.6) | acute `é` |
| below | ogonek `ą ę į ǫ ų` | stress, where it can't be predicted (§4.6, §4.7) | grave `è` |
| letters | `Vu`, `iiy` | length | unchanged |
| letters | `tt`, `ss nn`, `sh th`, `þ ð`, `·` | unchanged | — |

The **circumflex has no successor.** It marked pitch and stress on one vowel. Under §4.6 that vowel is simply the stressed vowel, and a stressed vowel whose stress stayed is high-pitched by definition (`phonology.md` §3.4).

**The two marks below never meet.** A pitch accent occurs only where stress moved away, so the dot and the ogonek always sit on different vowels.

Placement on digraphs is unchanged:
- On a `Vu` digraph, the pitch accent sits on the vowel letter, and stress and nasality sit on the `u` (`ų̃`).
- On `ii` and `iiy`, the pitch accent goes on the first `i` and stress on the second. The trailing `y` is never marked.
- A stressed syllabic consonant carries the ogonek: `w̨`.

**One mark per side.** A letter may carry one mark above and one below (`ẹ̃`, `ǫ̃`, `ạ̈`). Two marks on the same side are not part of the system. If two ever compete for one side, the fold hierarchy decides which survives: body mark over tune mark over diaeresis. This is a fallback. Under this mark map, no attested form needs it.

## 3. The positional rules that survive

- The **`s` / `s̊` / `ss`** system (§2.2) is unchanged; only the mark changes. Onset `s` is /s/, non-onset `s` is /z/, `s̊` is non-onset /s/, `s` next to a voiceless stop is /s/, and `ss` is /sː/. The licensed formal variant `śś` becomes `s̊s̊`.
- **Dotless `ı`** is kept for now, as currently stated (§4.1).
- **`tt` = /ʔ/** is unchanged.

## 4. Rulings (2026-11-15 and 16)

### 4.1 Dotless `ı`: kept as stated

The current rule stands: when any diacritic lands on one element of `ii`, the other element is written `ı`. With tune marks now below the letter, the marked `i` keeps its own dot. Examples: *baıĩ* (nasal), *ẹmıįy* (formal *Emily*), *þıįaii* (*finally*). **[Settled for now; revisit once the respelt lexicon can be read in running text.]**

### 4.2 The /oe/ diphthong is written `oö`

**Spelling.** The diphthong /oe/ is written **`oö`**. Plain `oe` with no marks is **hiatus** /o.ɛ/. `oë` is retired.

**Pronunciation.** The second element has allophonic rounding, **[oœ ~ oɛ]**, coloured by the first element. So the `ö` spells what the ear hears. Phonemically the diphthong stays /oe/ (`phonology.md` v4.13 §2.2).

**Marks go on the `o`.** Stress always falls on the first element of the diphthong, so every mark lands on the `o`, never on the `ö`: tune marks below it (`ǫö`, `ọö`), and nasality above it (`õö`, as in *bõöiiǫ*). Because the `ö` never takes a mark, its diaeresis never competes with anything. For §4.6, `oö` counts as **one vowel** in a final vowel run.

**`oö` beside `oo` and `ou`.** `oo` (hiatus /o.o/) is rare. The dictionary has one instance, *béo·ò*, which is already split by an interpunct. Long /oː/ is `ou`. The one-mark difference between `oö` and `oo` therefore carries almost no load.

**What changes in §3.4.** Its claim that a tune-marked digraph "cannot be read as hiatus" goes, and the lexicon contradicts it anyway: *nóeıìe* /noɛˈiɛ/ is a marked hiatus. Under Hanging Garden the diphthong keeps its `ö` whatever marks the `o` takes: *ṙiboöt* (*rhibôet*) vs. *nọeıįe* (*nóeıìe*).

**Alternatives considered, not adopted:**
- **`œ`**, one letter for one sound. It was retired in v3.1 in favour of a diaeresis spelling, and it would need marks stacked on a ligature.
- **`oø`**. The struck `ø` would suggest the second element can't carry stress or nasality. `oö` says the same thing by rule (marks go on the `o`) and stays in the diaeresis family alongside `ä`.

**Scope.** Seven diphthong headwords: *boëś*, *boë*, *bǫëiio*, *hoë hoś*, *noë*, *noës* and *rhibôet*. *nóeıìe* is hiatus and stays `oe`. Respell count: 34 `oë` tokens in `dictionary.md`, 19 in `orthography.md` and 11 in `phonology.md`. The converter checks each against IPA, because a tune-marked `o` + `e` is ambiguous in the current spelling.

### 4.3 `æ` is not a letter

`ä` is the only spelling of /æ/, as it has been since v3.1. Two strays survive and get respelt: *rhiauæ* → *ṙiauä* and *eiiauæ* → *eiiauä*. They appear in the `verbal-system.md` weak-pronoun table and in `data/paradigms/pronoun-weak.csv`. Every other `æ` in canon is IPA, a GA reconstruction, or changelog history, and stays. The typer's ligature key (`3`, which produces `æ` and `œ`) is retired.

### 4.4 `rr` is free

With /ɻ/ written `ṙ`, `rr` no longer has a job. It stays unassigned. The §6 question about a spelling for /ɾː/ remains **[Open]**, now with `rr` available as a candidate.

### 4.5 The clash case stays open

A short vowel that carries both a pitch accent and nasality can now be written `ẹ̃`, because its two marks sit on opposite sides of the letter. Two questions stay **[Open]** in §6: whether such forms occur, and whether `ẹ̃` should replace the implicit (`ẹ`) and etymological (`ẹn`) fallbacks. §4.6 makes the case rarer, because the dot now appears only where stress moved.

### 4.6 The accent rule: write the tune only where it can't be predicted

**Terms** (`phonology.md` v4.13 §3.3–3.4):
- A **stressed** syllable is the loud one. It falls on one vowel of the word's **final vowel run**: the vowels after the last consonant, where each length digraph or diphthong (`Vu`, `ii`, `iiy`, `ei`, `iie`, `oö`) counts as one vowel.
- Stress **stayed** if it is still on the vowel that carried GA primary stress. That vowel is then also high-pitched, and the word has one prominent syllable.
- Stress **moved** if the GA primary vowel lies outside the final run. That vowel keeps a **pitch accent**: high pitch, no stress. The word then has two prominent syllables.

**The rule:**

1. **A pitch accent is always written**, with the dot, in both registers. It occurs only where stress moved, so it is lexical: the reader can't predict it.
2. **Stress is written**, with the ogonek, only where its position can't be predicted:
   - **The final run has two or more vowels**, in both registers, because any of them could carry stress.
   - **There is a pitch accent elsewhere in the word**, in formal register only, to show where the loud syllable is.
3. **Otherwise nothing is written.** A one-vowel final run whose stress stayed carries no tune mark at all.

**What it replaces.** §3.7 currently writes pitch on every word that has it, including where it falls on the stressed vowel (casual *ohó*, formal circumflex *ohô*). It also writes stress in every formal-register word. All three go.

**Why.** Fewer dots under letters means fewer chances of a clash, and the dictionary already mostly works this way:
- 111 of 150 headwords carry no pitch mark.
- 19 carry the circumflex for a stress that stayed, and they lose it.
- 17 have a pitch accent on an earlier syllable and keep their dot.

Removing the predictable marks creates **no new homographs**: *ohô* / *óhò* become *oho* / *ọho*.

**Nothing is lost.** Every word either keeps its stress on the GA primary vowel or leaves a pitch accent there. So a word with no dot is a word whose stress stayed. The pitch a moved stress carries varies with phrasal prosody (`phonology.md` §5.4, still **[Open — data gathering]**), and the spelling doesn't record prosodic pitch, so that question is untouched.

**Multi-vowel final runs, respelt.** These are the headwords whose final run has more than one vowel. Runs ending in `qu` + vowel are excluded, because that `u` belongs to /kʷ/. Every row reflects the author's rulings of 2026-11-15/16.

| Current | IPA | Final run | Stress | Hanging Garden |
|---|---|---|---|---|
| *baıĩ* "money" | /ˈbɑĩ/ | `a`·`ii` | stayed, on `a` (< *MOney*) | *bąıĩ* |
| *bąêų* "banana" | /bɑ̃ˈɛ̃ː/ | `a`·`eu` | stayed, on `eu` | *bãeų̃* |
| *benıîä* "vanilla" | /bɛˈniæ/ | `ii`·`ä` | stayed, on `ii` | *benıįä* |
| *hoiiǫ* "sodium" | /ˈhoiõ/ | `o`·`ii`·`ǫ` | stayed, on `o` | *hǫiiõ* |
| *þiiaii* "finally" | /ˈθi.a.i/ | `ii`·`a`·`ii` | stayed, on the first `ii` (< *FInally*) | *þıįaii* |
| *piiquóä* "peek over at" | /piˈkʷoæ/ | `o`·`ä` | stayed, on `o` | *piiquǫä* |
| *réıì* "dairy" | /ˈɾɛ.i/ | `e`·`ii` | stayed, on `e` (< *DAIry*) | *ręii* |
| *þorreiiǫ* "for ages" | /θoɻɛˈiõ/ | `e`·`ii`·`ǫ` | stayed, on `ii` | *þoṙeıįõ* |
| *bǫëiio* "morning joe" (coffee) | /bõɛiˈo/ | `oö`·`ii`·`o` | stayed, on the final `o`; a compound noun, with no pitch accent | *bõöiiǫ* |
| *nóeıìe* "no idea" | /noɛˈiɛ/ | `o`·`e`·`iie` | stayed, on `iie`; pitch accent on `o`, from the phrase's second GA stress (*NO*) | *nọeıįe* |
| *rekriiâ* "yak, chat" | /ɾɛkɾiˈɑ́/ | `ii`·`a` | moved, to the GA secondary stress (*YAkitty-YAK*); pitch accent on the first syllable | *rẹkriią* |

Monosyllables, and words whose final run is a single vowel or digraph (*ṙiboöt*, *r̊eutt*, *riũs̊*), carry no stress mark.

### 4.7 Stress takes the ogonek (ruled 2026-11-16)

The comparison artifact marked stress with a bar below (`e̱`). The author replaced it with the **ogonek**, which the current spelling uses for nasality and Hanging Garden frees by moving nasality to the tilde.

- **What it gains.** `ą ę į ǫ ų` are precomposed Unicode letters (Latin Extended-A and B). So they type, sort and search as single characters, and fonts support them far more widely than the combining bar. (The roadmap's font check confirms this for Brill, Charis and EB Garamond.) The ogonek is also heavier than the bar at reading size.
- **What it costs.** Readers of Polish and Lithuanian, and of this language's current spelling, read the ogonek as nasal. Under Hanging Garden it means stress, and the nasal is the tilde. *bąıĩ* (money, stressed `a`) is written exactly like the current nasal `ą`. Old and new texts therefore read differently, and the v4.0 correspondence table has to make the swap prominent.
- **Stacks.** A stressed nasal vowel carries tilde above and ogonek below: `ǫ̃`, `ų̃`. These are combining sequences, still one mark per side.

### 4.8 Registers after the reform

| | Casual | Formal |
|---|---|---|
| one-vowel run, stress stayed | — | — |
| one-vowel run, stress moved | dot on the pitch accent | dot, plus an ogonek on the stressed vowel |
| multi-vowel run | ogonek on the stressed vowel, plus a dot on any pitch accent | same |

## 5. Worked examples

| Gloss | Stress | Current casual / formal | Hanging Garden casual / formal |
|---|---|---|---|
| hey | moved (*OH hey*) | *óho* / *óhò* | *ọho* / *ọhǫ* |
| aha; I see | stayed | *ohó* / *ohô* | *oho* / *oho* |
| news | stayed | *riųś* / *rių̀ś* | *riũs̊* / *riũs̊* |
| juice | stayed | *riuś* / *riùś* | *rius̊* / *rius̊* |
| carrot | stayed | *ŕéutt* / *ŕêutt* | *r̊eutt* / *r̊eutt* |
| a report | stayed | *rhibóet* / *rhibôet* | *ṙiboöt* / *ṙiboöt* |
| bridge | stayed | *baurrits* / *baurrìts* | *bauṙits* / *bauṙits* |
| to promise | stayed | *baŕaumss* / *baŕaùmss* | *bar̊aumss* / *bar̊aumss* |
| Emily | moved | *émiiy* / *émıiìy* | *ẹmiiy* / *ẹmıįy* |
| later | moved | *béntsiiy* / *béntsıìy* | *bẹntsiiy* / *bẹntsıįy* |
| a smile | stayed | *ḿiiy* / *ḿıìy* | *m̊iiy* / *m̊iiy* |
| inside | stayed | *eńhii* / *eńhıì* | *en̊hii* / *en̊hii* |
| an opinion | moved | *bényǫ* / *bényǫ̀* | *bẹnyõ* / *bẹnyǫ̃* |
| Jennifer | moved | *réųþw* / *réųþẁ* | *rẹũþw* / *rẹũþw̨* |
| to narrate | moved | *réreyt* / *rérèyt* | *rẹreyt* / *rẹręyt* |
| voice / noise | stayed | *boëś* / *noës* | *boös̊* / *noös* |

Before integration, each row will be checked with `spell2ipa.py`, once the script is updated to read the new spelling.

## 6. Accepted costs

- The pitch accent gets the faintest mark on the page. §4.6 means fewer words carry it.
- The ogonek changes meaning, from nasal to stress (§4.7). Anyone reading old and new texts side by side has to make the swap.
- Marks below run into descenders (`y̨`, `þ`). This is rare, since `y` is a consonant and `þ` never takes a tune mark.
- The ring on `n m r s` exists only as a combining sequence. That makes support font-dependent and searching and sorting harder than with a precomposed letter.
- `oö` beside `oo` is a one-mark contrast. `oo` is rare.
- A reader has to apply the final-vowel-run rule to know where an unmarked stress falls.

## 7. Integration checklist

- `orthography.md` v4.0 rewrites:
  - §1 principles and the inversion list (`rh` drops out of item 2)
  - §2.1–2.3; §2.4 (the `rr` carve-out goes, §4.4); §2.6 (the rhotics are now `r r̊ ṙ`)
  - §3.1 (fold hierarchy becomes the fallback); §3.4 (`oö`); §3.6 (one nasal mark, the tilde; clash case kept open)
  - §3.7 (tune below the letter; the §4.6 accent rule; the ogonek for stress; the dotless-`ı` rule)
  - §4 table, §5 minimal pairs, §6 open questions
  - a v4.0 versioning note with the full old → new correspondence table, with the ogonek swap (nasal → stress) at the top
- `language_reference.md` §2.3 summary and its orientation abstract.
- `terminology-registry.md`: entries for the mark names, plus *pitch accent* and *stress stayed / moved*. The registry's *Pitch residue* definition still says loudness "migrated to the final vowel under the conlang's final-stress rule" and needs the final-vowel-run wording.
- Close nothing in §6 except the §3.4 claim that marked digraphs can't be read as hiatus, which the lexicon disproves.
