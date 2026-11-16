# Draft: the Hanging Garden orthography (orthography.md v4.0)

**Targets:** `orthography.md` (major rewrite of §1–§4, §6), `language_reference.md` §2.3 summary, `terminology-registry.md` (mark names), then a mechanical respell of every canon doc, the dictionary, the diacritic typer and the site. Roadmap: `planning/hanging-garden-reform-plan.md`.
**Source:** the *Seven Orthographies* comparison artifact (2026-11), which set seven candidate systems against the same test words and two passages from `examples.md`. The author picked **Hanging Garden**, subtitled "tiers inverted," on 2026-11-15. The decisions in §4 below are the author's rulings from the same day.

---

## 1. Thesis

The current spelling added each mark when a form first needed it. As a result, the space above a letter carries pitch, stress, devoicing, nasality and vowel quality, depending on which letter it sits on. Hanging Garden assigns each feature to one side of the letter:

- **Above the letter: the body.** Tilde for nasality, ring for voicelessness, dot for the retroflex.
- **Below the letter: the tune.** A dot for pitch, a bar for stress, two dots when they coincide. Tune hangs under the word like a line of score.

The pitch dot is Vietnamese's own heavy-tone mark, in keeping with the orthography's Vietnamese model.

## 2. Mark map

| Zone | Mark | Job | Replaces |
|---|---|---|---|
| above | tilde `ã ẽ ĩ õ ũ ỹ w̃` | nasal, on every vowel and both glides | ogonek `ą ę ǫ ų` and the tilde on `ĩ ỹ w̃` |
| above | ring `n̊ m̊ r̊ s̊` | voiceless sonorant; the marked non-onset /s/ | acute `ń ḿ ŕ ś` |
| above | dot `ṙ` | /ɻ/, in every position | `rh` (onset) and `rr` (elsewhere) |
| above | diaeresis `ä` | /æ/ | unchanged |
| above | diaeresis `oö` | the /oe/ diphthong (§4.2) | `oë` |
| below | dot `ẹ` | pitch | acute `é` |
| below | bar `e̱` | stress (formal register) | grave `è` |
| below | two dots `e̤` | pitch and stress on one vowel (formal register) | circumflex `ê` |
| letters | `Vu`, `iiy` | length | unchanged |
| letters | `tt`, `ss nn`, `sh th`, `þ ð`, `·` | unchanged | — |

Placement on digraphs is unchanged. Pitch sits on the vowel letter of a `Vu` digraph, and stress and nasality sit on the `u`. On `iiy`, pitch goes on the first `i` and stress on the second. The trailing `y` is never marked. A stressed syllabic consonant carries the bar: `w̱`.

**One mark per side.** A letter may carry one mark above and one below (`ẹ̃`, `ũ̱`, `ạ̈`). Two marks on the same side are not part of the system. If two ever compete for one side, the fold hierarchy decides which survives: body mark over tune mark over diaeresis. This is a fallback. Under this mark map, no attested form needs it.

## 3. The positional rules that survive

- The **`s` / `s̊` / `ss`** system (§2.2) is unchanged; only the mark changes. Onset `s` is /s/, non-onset `s` is /z/, `s̊` is non-onset /s/, `s` next to a voiceless stop is /s/, and `ss` is /sː/. The licensed formal variant `śś` becomes `s̊s̊`.
- **Dotless `ı`** is kept for now, as currently stated (§4.1).
- **`tt` = /ʔ/** is unchanged.

## 4. Rulings (2026-11-15)

### 4.1 Dotless `ı`: kept as stated

The current rule stands: when any diacritic lands on one element of `ii`, the other element is written `ı`. With tune marks now below the letter, the marked `i` keeps its own dot. Examples: *baıĩ* (unchanged), *ẹmıi̱y* (formal *Emily*). **[Settled for now; revisit once the respelt lexicon can be read in running text.]**

### 4.2 The /oe/ diphthong is written `oö`

`oe` with no marks is **hiatus** /o.ɛ/. **`oö`** is the **diphthong** /oe/, and the diaeresis on the second letter marks the pair as one nucleus. The new spelling has two effects:

- The §3.4 claim that a tune-marked digraph "cannot be read as hiatus" goes. The lexicon contradicts it: *nóeıìe* /noɛˈiɛ/ is a marked hiatus. The diaeresis now stays put whatever tune marks the vowels carry: *ṙiboöt* (*rhibôet*), *nọeıi̱e* (*nóeıìe*).
- `oö` and `oo` (hiatus /o.o/) now differ only by the diaeresis. That contrast is a new minimal-pair territory for §5.

Respell count: 34 `oë` tokens in `dictionary.md`, 19 in `orthography.md` and 11 in `phonology.md`, all checked against IPA by the converter.

### 4.3 `æ` is not a letter

`ä` is the only spelling of /æ/, as it has been since v3.1. Two strays survive and get respelt: *rhiauæ* → *ṙiauä* and *eiiauæ* → *eiiauä*. They appear in the `verbal-system.md` weak-pronoun table and in `data/paradigms/pronoun-weak.csv`. Every other `æ` in canon is IPA, a GA reconstruction, or changelog history, and stays. The typer's ligature key (`3`, which produces `æ` and `œ`) is retired.

### 4.4 `rr` is free

With /ɻ/ written `ṙ`, `rr` no longer has a job. It stays unassigned. The §6 question about a spelling for /ɾː/ remains **[Open]**, now with `rr` available as a candidate.

### 4.5 The clash case stays open

A short vowel that carries both pitch and nasality can now be written `ẹ̃`, since its two marks sit on opposite sides of the letter. Whether such forms occur, and whether `ẹ̃` should replace the implicit (`ẹ`) and etymological (`ẹn`) fallbacks, stays **[Open]** in §6. The new accent rule (§4.6) makes the case rarer, because a final vowel no longer carries a pitch dot.

### 4.6 New rule: the final accent is unmarked

**Statement.** Stress is always on the final syllable. When pitch falls on the final syllable too, neither is written. Marks appear only where the accent departs from that default:

1. **Pitch on another syllable.** That syllable takes the pitch dot, in both registers. In formal register, the final stress then takes the bar.
2. **A final vowel string.** When a word ends in a run of vowel letters that the spelling rules could divide more than one way, the final accent is written in both registers to show which letter carries it. Use the bar if pitch is elsewhere, and the two dots if pitch and stress coincide.

In every other case the word carries no tune marks: no dot on a final pitch, and no bar on a final stress.

**What it replaces.** §3.7 currently writes pitch everywhere ("Always written, in casual and formal register alike"), including on the final syllable: casual *ohó*, formal *ohô*. It writes the circumflex for every final coincidence. Both go.

**Why.** This rule puts fewer dots under letters, which makes clashes less likely. It also matches what the dictionary already does:

- 111 of 150 headwords carry no pitch mark at all, many of them monosyllables that §3.7 says should carry one.
- 19 headwords carry the circumflex for final coincidence, and under this rule they lose it.
- 17 have pitch on an earlier syllable and keep their dot.

Stripping the final-syllable marks creates **no new homographs** in the dictionary. *ohô* / *óhò* stays distinct, as *oho* / *ọho*.

**What it does not settle.** The rule writes "final pitch" and "no pitch at all" the same way. §3.7 already asks whether final pitch is stable at all, since recorded final-stressed words vary between a low and a high final. The rule takes no side on that question and doesn't close it. It only stops the spelling from deciding it. **[Provisional]**

**Candidates for the vowel-string clause.** These are the attested headwords that end in a vowel run (excluding `qu` + vowel, where `u` belongs to /kʷ/). Each needs the author's ruling on whether its run is ambiguous:

| Current | IPA | Final run | Under §4.6 if the clause applies |
|---|---|---|---|
| *bąêų* | /bɑ̃ˈɛ̃ː/ | `a`+`eu` | *bãe̤ũ* |
| *benıîä* | /bɛˈniæ/ | `ii`+`ä` | *benıi̤ä*. Note the IPA puts stress on /i/, not on the final /æ/. That is an exception to "stress is final" that needs checking either way. |
| *rekriiâ* | /ɾɛkɾiˈɑ́/ | `ii`+`a` | *rekriia̤* |
| *baıĩ* | /bɑˈĩ/ | `a`+`ii` | already marked by the nasal; tune mark not needed? |
| *réıì* | /ɾɛˈi/ | `e`+`ii`, or `ei`+`i` | *rẹıi̱* |
| *piiquóä* | /piˈkʷoæ/ | `o`+`ä` | *piiquọä̱* |
| *nóeıìe* | /noɛˈiɛ/ | `o`+`e`+`iie` | *nọeıi̱e* |
| *þiiaii* | /θi.aˈi/ | `ii`+`a`+`ii` | *þiiaıi̱* (no pitch is marked today; two dots if the final carries pitch) |
| *hoiiǫ* | /ˈhoiõ/ | `o`+`ii`+`ǫ` | the IPA puts pitch on /o/, though the current spelling has no acute: *họiiõ* |
| *bǫëiio* | — | `oö`+`ii`+`o` | no IPA; author to supply |
| *þri·ei·iiǫ* | /θɾi.ei.ˈiõ/ | already split by interpuncts | probably exempt |

### 4.7 Registers after the reform

| | Casual | Formal |
|---|---|---|
| pitch on a non-final syllable | dot | dot |
| final stress, pitch elsewhere | — | bar |
| final pitch and stress | — | — |
| final vowel string (§4.6 clause) | bar or two dots | bar or two dots |

## 5. Worked examples

| Gloss | Current casual / formal | Hanging Garden casual / formal |
|---|---|---|
| hey | *óho* / *óhò* | *ọho* / *ọho̱* |
| aha; I see | *ohó* / *ohô* | *oho* / *oho* |
| news | *riųś* / *rių̀ś* | *riũs̊* / *riũs̊* |
| juice | *riuś* / *riùś* | *rius̊* / *rius̊* |
| carrot | *ŕéutt* / *ŕêutt* | *r̊eutt* / *r̊eutt* |
| a report | *rhibóet* / *rhibôet* | *ṙiboöt* / *ṙiboöt* |
| bridge | *baurrits* / *baurrìts* | *bauṙits* / *bauṙits* |
| to promise | *baŕaumss* / *baŕaùmss* | *bar̊aumss* / *bar̊aumss* |
| Emily | *émiiy* / *émıiìy* | *ẹmiiy* / *ẹmıi̱y* |
| later | *béntsiiy* / *béntsıìy* | *bẹntsiiy* / *bẹntsıi̱y* |
| a smile | *ḿiiy* / *ḿıìy* | *m̊iiy* / *m̊iiy* |
| inside | *eńhii* / *eńhıì* | *en̊hii* / *en̊hii* |
| an opinion | *bényǫ* / *bényǫ̀* | *bẹnyõ* / *bẹnyõ̱* |
| Jennifer | *réųþw* / *réųþẁ* | *rẹũþw* / *rẹũþw̱* |
| to narrate | *réreyt* / *rérèyt* | *rẹreyt* / *rẹre̱yt* |
| voice / noise | *boëś* / *noës* | *boös̊* / *noös* |

Before integration, each row will be checked against `spell2ipa.py` once the script is updated to read the new spelling.

## 6. Accepted costs (from the comparison)

- Pitch gets the faintest mark on the page. §4.6 means fewer words carry it.
- Marks below run into descenders (`y̱`, `þ`). This is rare, since `y` is a consonant and `þ` never takes a tune mark.
- The two dots below are unfamiliar, and some fonts place them badly. After §4.6 they appear only under the vowel-string clause.
- The ring on `n m r s` exists only as a combining sequence. That makes support font-dependent and searching and sorting harder than with a precomposed letter.
- `oö` beside `oo` is a one-mark contrast.

## 7. Integration checklist

- `orthography.md` v4.0 rewrites:
  - §1 principles and the inversion list (`rh` drops out of item 2)
  - §2.1–2.3, §2.4 (the `rr` carve-out goes; §4.4) and §2.6 (rhotics `r r̊ ṙ`)
  - §3.1 (fold hierarchy becomes the fallback), §3.4 (`oö`), §3.6 (one nasal mark; clash case kept open)
  - §3.7 (tune below, plus the §4.6 rule and the dotless-`ı` rule), §4 table, §5 pairs, §6
  - a v4.0 versioning note with the full old → new correspondence table
- `language_reference.md` §2.3 summary and its orientation abstract.
- `terminology-registry.md`: entries for the mark names.
- Close nothing in §6 except the §3.4 claim about marked digraphs being unreadable as hiatus, which the lexicon disproves.
