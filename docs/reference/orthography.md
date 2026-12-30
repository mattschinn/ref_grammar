# Orthography

**Version:** v4.7 (December 2026)
**Predecessor:** v4.0 and earlier — see §7 (Versioning Notes), whose v4.0 entry holds the old → new correspondence table.

**Abstract.** The writing system is Latin script with load-bearing diacritics in the manner of Vietnamese: the marks are not decorative, and ignoring them collapses minimal pairs. The marks follow one plan. The tune of a word — its pitch accent and its stress — is written above the letter, with the acute. In a word of two or more syllables the stress is always written. Nasality is written below it, with the ogonek. Voicelessness, the dental fricatives, the glottal stop, length and gemination are spelled with letters. Several conventions deliberately invert what a GA-literate reader expects, including `s` read as [z], `x` as a glottal stop, and doubled vowels that never mark length. This document is the canonical reference for the grapheme inventory, the diacritic placement rules, and the open spelling questions.

Status tags ( **[Settled]** / **[Provisional]** / **[Open]** ) and the reading conventions for forms and IPA are explained in `language_reference.md`, "How to read this document set." Terminology follows `terminology-registry.md`.

---

## 1. Design Principles

**Each side of the letter has one job.** **[Settled — author ruling 2026-11-21]**

- **Above the letter: the tune.** The acute marks stress, and a pitch accent where the word has one (§3.7). The other marks above are fixed parts of two letters: the diaeresis of `oö` and the dot of `ṙ`, which gives way to an acute in `ŕ`.
- **Below the letter: the nose.** The ogonek marks a nasal vowel or glide (§3.6).

A letter carries at most one mark on each side, so a stressed nasal vowel has an acute above and an ogonek below (*bąeą́* "banana").

**Everything else is spelled with letters:**

- Vowel **length**, with length digraphs (`ea iu ou`) and `iiy` (§3.2).
- Consonant **voicelessness**, with `h` digraphs: `nh mh rh` (§2.3).
- The **dental fricatives**, `th` /θ/ and `dh` /ð/.
- The **glottal stop**, `x` (§2.7).
- **Gemination**, with doubled consonants (`ss`, `nn`, `pp`; §2.4).
- **Breathy voice**, via `VhV`. The feature is allophonic, not phonemic. **[Settled]** The `VhV` notation is stable; the proposed `VhU` variant for disambiguating medial /h/ from breathy voice is not adopted.

`h` is the system's digraph-former: `sh th dh nh mh rh`.

Three structural choices invert what a GA-literate reader would expect, and are worth flagging up front:

1. **`s` is usually [z].** The language has one sibilant (`phonology.md` §2.1), written `s`. It is [s] next to a voiceless consonant and [z] next to voiced sounds, and the spelling does not mark the difference. See §2.2.
2. **Digraphs do real phonemic work.** `rh` is the voiceless tap /ɾ̥/, not a retroflex; `th` and `dh` are the dental fricatives; `ea` is the long /ɛː/. Length digraphs (and `iiy`) are the only way to write long vowels — single-letter doubling does *not* mark vowel length. (Single-letter doubling on consonants *does* mark gemination — see §2.4.)
3. **Doubled vowels never mark length.** `oo` is /o.o/ and `ee` is /e.e/, two syllables each. `ii` and `aa` are single short vowels: `ii` is the gliding short /i/ inherited from the GA "long-e" /ɪi/ quality, and `aa` is /ɑ/ **[Provisional]**. See §3.2–3.3.

---

## 2. Consonants

### 2.1 Single-letter and digraph consonants

| Grapheme | IPA | Notes |
|---|---|---|
| `s` | /z/: [s] or [z] | The one sibilant. See §2.2. |
| `sh` | /ʃ/ | Digraph. |
| `r` | /ɾ/ | Alveolar tap, between and beside vowels. Inside a consonant cluster, `r` is /ɻ/ (§2.6). |
| `rh` | /ɾ̥/ | Voiceless tap. See §2.3. |
| `ṙ` | /ɻ/ | Retroflex approximant. See §2.6. |
| `th` | /θ/ | |
| `dh` | /ð/ | Marginal; its phonemic status is [Open] (`phonology.md` §2.1). |
| `nh`, `mh` | /n̥/, /m̥/ | Voiceless nasals. See §2.3. |
| `t` | /t/ | Aspirated or not; aspiration is unwritten. |
| `x` | /ʔ/ | Glottal stop. See §2.7. |
| `qu` | /kʷ/ | Rounded velar stop (*quo*, *réquii* "victory"). Word-final `kw` is a different sequence: [k] plus a syllabic /w̩/ (*baenkw*; §2.5). |
| `k` | [k] | The [k] allophone of /h/, written where it surfaces: in codas and clusters (*meikx*, *kli*). |
| `l` | [l] | The [l] allophone of /ɾ/ next to a consonant (*kli*, *splix*). |
| `y` | /j/ | Palatal approximant. Not a vowel. |
| `w` | /w/ | Labio-velar approximant. Occurs almost exclusively in consonant clusters. |

Other consonants (`b`, `p`, `h`, `n`, `m`) take their expected IPA values. The allophony behind `k`, `l` and `h` is described in `phonology.md` §2.1. Aspiration on voiceless stops is allophonic (English-style: aspirate in stressed onsets) and is not represented orthographically.

### 2.2 The sibilant: `s` and `ss`

**`s` spells the sibilant in every position.** **[Provisional — author ruling 2026-11-21]** Its voicing is not written:

- **Next to a voiceless consonant** — `p`, `t`, `k`, including the `ts` cluster — `s` is [s]: *beasp* /bɛːsp/, *benskyi* /bɛnˈski/, *bessts* /ˈbɛsːts/, *splix*. A word-initial `s` always stands in such a cluster.
- **Next to voiced sounds**, `s` is [z]: *baarziį* "to enter", *ṙishisben* "which is when".
- **At the end of a word**, `s` may be [s] or [z]. The spelling does not record which. *riųs* "news" ends in [s] before a pause but [z] before a vowel (*news is*). *boös* "voice" ends in [s] and *noös* "noise" in [z], but both write `s`. Whether final voicing is a fixed property of the word is [Open] (§6).

**Doubled `ss` is /sː/ (geminate).** This applies regardless of position. The geminate is voiceless throughout. *beassou* /ˌbɛːˈsːoː/ "to fall asleep" and *ṙiiysseannou* /ɻiːsːɛːnːoː/ "to be different" both show the geminate at the syllable boundary preceding stress. Word-final GA /st/ also gives the geminate: *toss* (< *toast*), *ouss* (< *August*).

**`s` before `sh`** takes an interpunct where `ssh` would misread as `ss` + `h`: *nóus·she* "in a nutshell" (§3.5).

### 2.3 Voiceless sonorants: `nh`, `mh`, `rh`

The voiceless sonorants are spelled as `h` digraphs:

| Grapheme | IPA | Example |
|---|---|---|
| `nh` | /n̥/ | *enhhií* /ɛˈn̥hi/ "inside" |
| `mh` | /m̥/ | *emhiiy* /ɛˈm̥iː/ "a smile" |
| `rh` | /ɾ̥/ | *rhe* /ˈɾ̥ɛ/ "today", *rheax* "carrot", *barhaamss* "to promise" |

**A word-initial voiceless nasal has a prothetic /ɛ/ before it**, written `e`: *emhiiy* (`phonology.md` §4.4.10, smile prothesis). So the digraphs `enh` and `emh` begin words, and no word begins with `nh` or `mh`. **[Provisional]**

**A following /h/** is written after the digraph: *enhhií* is `e` + `nh` + `hii`.

The voiceless sonorants are phonemes (`phonology.md` §2.1). They arose as reflexes of elided coda obstruents and of GA /kr-/ and /sm-/ onsets.

**Before `x`** the voiced and voiceless nasals don't contrast, so a nasal there is written plain: *hoxnxnts* "face". **[Provisional — author ruling 2026-11-21]**

### 2.4 Gemination: doubled consonants

**Doubled consonants represent geminates** — single phonemes with double duration, sharing onset and coda position across a syllable boundary. Three are attested in the lexicon:

| Grapheme | IPA |
|---|---|
| `ss` | /sː/ |
| `nn` | /nː/ |
| `pp` | /pː/ |

Geminates arise from two diachronic feeds (see `phonology.md` §2.1): phonologization of GA ambisyllabic consonants in stressed-second-syllable environments (*beassou*), and cluster collapse such as /nd/ → /nː/ by regressive assimilation (*ṙiiysseannou*). `pp` /pː/ is currently **unattested** and stands as the predicted labial completion of the doubling convention (`phonology.md` §4.4.6, labial gemination).

The convention generalizes: any future-attested geminate /Cː/ is spelled `CC`. This is independent of the length digraphs for vowels, which use an explicit second letter rather than doubling. With /ɻ/ written `ṙ` and /ʔ/ written `x`, neither `rr` nor `tt` has another job, so either would spell its geminate if one were attested. Both are currently unattested (§6).

**Labialized geminate /kʷː/.** A special case: the labialized geminate /kʷː/ (attested in *nocquii* < *not quite*) has two candidate spellings. **`cqu`** treats the combination as `c` (first /k/) + `qu` (/kʷ/); **`kkw`** treats it as doubled `kk` (geminate) + `w` (labial). Both are valid; neither is yet canonical. **[Open: standardize one spelling — see §6.]**

### 2.5 Approximants and syllabicity

Per `phonology.md` §3.5, complex consonant clusters — including syllabic ones — can occur in prosodic-appendix position after the stressed final vowel of a word. This means `y` /j/ and `w` /w/ can appear in syllabic position post-vocalically.

Phonetically, a syllabic /j/ in such a position can be near-indistinguishable from an unstressed /i/, and a syllabic /w/ from an unstressed /o/. *Phonemically* they remain consonants: their distribution is governed by consonantal phonotactics (occurring in cluster positions, after the stressed nucleus), not by the vowel-distribution rules. The parallel is to Proto-Indo-European, whose approximants likewise had vowel-like syllabic realizations that complemented a minimal vowel inventory while remaining phonemically consonantal.

A stressed syllabic consonant carries the acute: `ẃ` (formal *réąthẃ* "Jennifer").

**One word uses the acute for syllabicity alone.** In *hóhońt* /ˈhohon̩t/ "coconut" the `ń` is a syllable of its own, and the stress is on the first `ó`. **[Provisional — author spelling 2026-11-22, confirmed 2026-12-29]** Read by §3.7, the second acute would mark stress. How the two uses are to be told apart is **[Open]** (§6).

### 2.6 The rhotics

The three rhotics are spelled by phoneme. **[Settled — author ruling 2026-11-21]**

| Grapheme | IPA | Position |
|---|---|---|
| `r` | /ɾ/ | the alveolar tap, beside vowels |
| `rh` | /ɾ̥/ | the voiceless tap (§2.3) |
| `ṙ` | /ɻ/ | the retroflex, in every position: *baaṙits* "bridge", *ṙiboöx* "a report" |
| `ŕ` | /ɻ̩́/ | a syllabic retroflex carrying a high pitch: *Ŕlthsné* "Wolf's Neck", the lesson ice cream shop **[Provisional — author ruling 2026-12-29]** |

**`ŕ` is `ṙ` with an acute, not a fourth rhotic.** The acute replaces the dot, as it does on `i`. No word has an acute on a plain tap `r`, so nothing competes for the letter. (Before the Dimples reform `ŕ` spelled the voiceless tap, now `rh`.)

**`ry` is a tap with a palatal coloring**, [ɾʲ], in *ryuus* "juice". **[Provisional — author ruling 2026-12-30]** This is the only word that has it.

**Inside a consonant cluster, bare `r` is /ɻ/.** The tap never occurs in a cluster (`phonology.md` §2.1), so a cluster `r` can't be read as the tap, and the dot adds nothing: *baarziį*, *éaskrií*.

The linking *r* of suffixed forms (`phonology.md` §4.4.3) is non-onset by definition and writes `ṙ`: *bemmoṙet*. Where a tap abuts a syllabic tap and the letter sequence would mislead, the interpunct disambiguates per §3.5: `r·r` (*ṙi·iiniir·ros*).

### 2.7 The glottal stop: `x`

**`x` spells /ʔ/ in every position** — between vowels (*noxo* /noʔo/ < *note though*), at the end of a word (*meikx* /ˈmeikʔ/ "to arrive", *rheax* "carrot"), and before a consonant (*hoxnxnts* "countenance"). **[Settled — author ruling, inventory round, confirmed 2026-11-21]** `ʔ` itself is transcription notation only, never a letter.

**The /t/ ~ /ʔ/ alternation is written.** A stem-final /t/ is /ʔ/ at the end of a word and /t/ before a suffix vowel (`phonology.md` §2.1), and the spelling follows the sound: *reax* "to bring" ~ *reato*. The perfective suffix keeps `t` under agglutination. **[Provisional — the perfect forms are to be revisited]**

**Expressive-class spellings.** The ideophone class (`ideophones.md` §7) writes /ʔ/ with `x` too (*ṙixmmxm*). *bet bat* /ˈbɛt ˈbɐt/ keep `t` for a real [t], exempt from coda glottaling (pending confirmation). The onomatopoeia-object marker is written *-dhs* (< GA *this*). **[Provisional]**

---

## 3. Vowels

### 3.1 Short vowels

| Grapheme | IPA | Notes |
|---|---|---|
| `i` | /ɪ/ | Short lax. |
| `ii` | /i/ | Short tense, with the gliding /ɪi/ quality inherited from GA "long e." Single syllable, written as a sequence. See §3.3. |
| `e` | /ɛ/ | |
| `a` | /ɐ/ | See below. |
| `o` | /o/ | |

Note that bare `u` does **not** occur as a grapheme: it appears only as the second element of a length digraph (§3.2) and in `qu`. The one exception is `uu`, below. And `y`, despite the visual resemblance to an `i`-ish letter, is the consonant /j/ (§2.1), not a vowel.

**`a` is always /ɐ/**, the short low vowel (`phonology.md` §2.2): *báiį* "money", *hiía* "see ya", *ounahé* "going ahead", *rékriiá* "chat". **[Provisional — author rulings 2026-12-29 and 2026-12-30]** The other low vowel, /ɑ/, is `aa` (§3.2).

**`uu` is usually [ɨː]**, and can be [uː~ɯː]. The exclamation *Uu!* "ooh!" has [uː]. The vowel of *esquúp* "scoop" and *ryuus* "juice" is /ɨː/. **[Provisional — author statement 2026-12-30]** `iu` also spells /ɨː/ (§3.2); whether one of the two spellings should give way is **[Open]** (§6).

**`ä` is retired.** It spelled /æ/, which the language no longer has. Every `ä` is now `a`.

**One mark per side.** A letter carries at most one mark above and one below (`ą́`, `ǫ́`).

### 3.2 Long vowels: length digraphs and `iiy`

Long vowels are written with explicit-second-letter digraphs, never by doubling. There are two graphemic patterns: the **length digraphs** `ea iu ou`, for long vowels whose source is a smoothed schwa (or related vocalic reanalysis), and `iiy` for /iː/.

**`aa` spells short /ɑ/.** **[Provisional — author ruling 2026-12-29]** It replaces `au` in every word that had it: *baam* "mom" (was *baum*), *baaṙits* "bridge" (*bauṙits*), *paayiis* "to apologize" (*pauyiis*). It is one syllable and one short vowel, so it stands outside the length digraphs, although it is listed with them below. Its usual source is a smoothed `a` + ə. The old and new spellings are paired in `planning/aa-respelling.md`.

#### The length digraphs

| Grapheme | IPA | Source |
|---|---|---|
| `aa` | /ɑ/ | smoothed `a` + ə (surfaces **short**); GA /ɑ/ |
| `ea` | /ɛː/ | smoothed `e` + ə; GA /æ/ before a nasal; trap-square /æ, er/ (see below) |
| `iu` | /ɨː/ (phonemically /ɪː/) | GA /u/ unrounded and fronted; historical laxness reanalyzed *as length itself*, leaving the long vowel where the back vowel had been |
| `ou` | /oː/ | smoothed `o` + ə (and: /au, or/ → /oː/) |

The second letter traces the historical smoothed schwa from intervocalic consonant elision (see `phonology.md` §4.1): `u` in `iu ou`, `a` in `ea`.

The `iu` case is the most theoretically interesting: there is no phonemic /ɨ/ in the conlang. The lax-back-vowel quality of GA /u/ was reinterpreted as length on the lax-front /ɪ/ axis, so what surfaces phonetically as /ɨː/ patterns phonemically as /ɪː/ — i.e., the long counterpart of /ɪ/ rather than its own phoneme.

The `ea` digraph has **three diachronic feeds**, all surfacing as /ɛː/:

1. Smoothed schwa: GA /ɛ/ + adjacent /ə/ smooths into long /ɛː/ (*beassou*).
2. GA /æ/ before a nasal: GA pre-nasal /æ/ raises in quality toward /ɛ/ but preserves the tense-lax distinction via greater duration. The conlang reanalyzes that durational difference as length. *ṙiiysseannou* /ɻiːsːɛːnːoː/ (< *really stand out*) shows this pathway.
3. Trap-square: GA /æ, er/ (`phonology.md` §4.4.8), as in *rheax* "carrot". Its transcription /eː/ is a narrower notation of the same vowel.

The spelling `ea` doesn't distinguish the feeds, and the surface /ɛː/ is the same. The `ou` digraph also has two feeds: smoothed schwa and the /au, or/ → /oː/ merger. Same unification principle.

*On the IPA convention for long vowels:* where the length digraph supplies a *distinct vowel quality* in its second graph (as in `iie` /iɛ/, see §3.3), the IPA does not carry an additional length mark — the second-quality vowel is what makes the digraph bimoraic. Where the second graph reflects historical schwa or glide that has been absorbed into pure length (`ea iu ou`, `iiy`), the IPA carries `ː`. The orthographic length pattern, not a uniform IPA convention, is what identifies a digraph as bimoraic.

#### The `iiy` digraph for /iː/

**/iː/ is a phoneme** of the conlang, spelled `iiy`. It arises principally from /ɪji/-smoothing — the pathway in which /ɫ/ between high front vowels glides to /j/, and the resulting /ɪji/ sequence smooths into /iː/. *Emily* /ɛˈmiː/ (< /ˈɛməli/) and *ṙiiynii* /ɻiːni/ "to need" (< *really need*, with the bleached *really*-prefix carrying the long /iː/) both show this pathway.

The `iiy` shape captures the etymology orthographically: `ii` is the gliding short tense /i/ (from GA "long-e" quality, see §3.3), and the trailing `y` reflects the historical glide that produced the length. Phonemically, `iiy` is a unitary /iː/, not a sequence — but the spelling preserves the visible trace of how the long vowel was formed.

A working rule of thumb: **`iiy` for /iː/ where there is an etymologically-justified glide source.** Where /iː/ might arise by other pathways without a glide source, the spelling convention is **[Open]** — possibilities include `iiy` extended by analogy, or bare `ii` for glide-source-less /iː/. To date, all attested /iː/ in the lexicon come from the /ɪji/-smoothing pathway and are spelled `iiy`.

### 3.3 Doubled vowels: hiatus, and the single vowels `ii` and `aa`

`ee` and `oo` mark **hiatus** (two syllables) rather than length:

| Grapheme | IPA |
|---|---|
| `ee` | /e.e/ |
| `oo` | /o.o/ |

**`aa` is one vowel, /ɑ/ (§3.2).** Two /a/-type vowels in two syllables are written with an interpunct, `a·a`, in every register, unless a mark already shows the break: *ṙiaa·a* "y'all are". **[Provisional]** *eáa* "no" fits without one. It is *e* + *áa*, two syllables, and its `aa` is a single vowel.

`ii` is *not* a hiatus form either. It represents the short tense /i/ with its gliding /ɪi/ quality — historically a vowel-glide sequence, synchronically a single syllable. The shape `ii` captures the gliding quality visually while the form behaves as a single nucleus.

**Genuine /i.i/ hiatus** is therefore written `iyi`, with `y` /j/ inserted to give the syllable boundary a real consonantal segment to live on. The `y` is not a vowel here — it is the regular palatal approximant doing what it normally does between vowels.

**/i.a/ hiatus** is written `iia`: the first syllable is the gliding /i/ (`ii`), and `a` follows directly. A further pattern, **`iie` /iɛ/**, is a *bimoraic long diphthong* — a length pattern parallel to the length digraphs and `iiy`, in which the second graph (`e`) supplies a distinct vowel quality rather than smoothing into pure length. The full contrast:

| Grapheme | IPA | Type | Morae |
|---|---|---|---|
| `ia` | /ia/ | diphthong, monosyllabic | 1 |
| `iia` | /i.a/ | hiatus, disyllabic | 2 (separate syllables) |
| `iie` | /iɛ/ | long diphthong, monosyllabic | 2 (single nucleus) |
| `ea` | /ɛː/ | long vowel, monosyllabic (§3.2) | 2 (single nucleus) |

A **mora** is the unit of syllable weight — roughly one beat of vowel. The `iie` pattern is a **diphthongal long vowel** — a single bimoraic nucleus whose two morae carry different vowel qualities. Diachronically it parallels the length digraphs: a base vowel (here /i/) absorbs a following schwa as length, except that fronting under the influence of the preceding /i/ raises the schwa to /ɛ/ rather than smoothing it into pure length. The orthography records the etymology in the second graph.

This generalizes the long-vowel system: long vowels in the conlang are **bimoraic nuclei**, of which there are two surface types — *monophthongal long vowels* (the length digraphs and `iiy`, with a length mark in IPA) and *diphthongal long vowels* (`iie` and `oö`, where the second graph's vowel quality marks the second mora and no IPA length mark is used).

By analogy, additional diphthongal long-vowel digraphs are predictable but currently unattested — `iio` /io/ would be the parallel form for an /i/-initial bimoraic nucleus with /o/-quality second mora. Whether such forms occur is **[Open]**, but the convention generalizes if they do.

**The /e.a/ hiatus.** Historical /ɪ.a/ lowered to /e.a/ rather than surviving (`phonology.md`), so the spelling `ia` is unambiguously the diphthong. The letters `ea` spell the long vowel, so a word that has /ɛ/ and a low vowel in two syllables needs its acute to show the break: *eaá* /ɛ.ˈɑ/ "at all", the polarity particle, and *eáa* /ɛ.ˈɑ/ "no", from the same source. Both are *e* + `aa`. They differ in spelling only in which *a* has the acute. **[Provisional — author ruling 2026-12-30]** No word with /ɛ.ɐ/ is attested now that "at all" has `aa`. An unstressed /e.a/ hiatus is unattested; it would take the interpunct, `e·a` (§3.5). **[Provisional]**

### 3.4 The diphthongs: `ei` and `oö`

The diphthong /ei/ is written `ei`. Phonemically /ey/ (with `y` /j/ as the glide), it is a single syllable.

This grapheme is distinct from the length digraph `ea` /ɛː/ (§3.2): `e` followed by `i` is the diphthong, `e` followed by `a` is length. The contrast is real and the spelling distinguishes them cleanly.

The diphthong /oe/ is written **`oö`**. Its second element has allophonic rounding, coloured by the first, **[oœ ~ oɛ]** (`phonology.md` §2.2), so the `ö` spells what the ear hears. Plain `oe` is **hiatus** /o.ɛ/. **[Settled — author ruling 2026-11-15]**

**Every mark goes on the `o`.** Stress always falls on the first element, so tune marks and the nasal mark land on the `o`, never on the `ö`: *bǫöiió* "morning joe", *ṙiboöx* "a report". The `ö` never takes a mark, so its diaeresis never competes with one, and a marked `o` + `e` is still hiatus: *ṙiboöx* (diphthong) against *nóeiíe* /noɛˈiɛ/ "no idea" (hiatus). For stress placement, `oö` counts as one vowel (§3.7).

`oö` beside `oo` is a one-mark contrast. `oo` (hiatus /o.o/) is rare, and its one dictionary instance, *béo·ó*, is split by an interpunct anyway.

Two regular feeds supply /oe/: **choice smoothing** (GA /ɔɪ/) and **report gliding** (GA /ɔr/; `phonology.md` §4.4.8). Classification: /oe/ patterns as the second **diphthongal long vowel** alongside `iie` /iɛ/ (§3.3) — a bimoraic nucleus with two vowel qualities, which both of its sources (a GA diphthong; a vowel-plus-coda-rhotic sequence) supply naturally. **[Provisional — mora class to be confirmed against stress and meter]**

### 3.5 The interpunct as optional disambiguator

In pedagogical or formal-register text, an interpunct may be inserted to disambiguate. Its three uses: **[Provisional — unified policy, v3.1]**

- **Vowel hiatus:** `a·a` for two syllables (obligatory, since `aa` is one vowel; §3.3), `o·o` for /o.o/, `ii·a` for /i.a/, `e·a` for /e.a/.
- **Morpheme and compound junctions:** *riųs·wiis* "news-wise" and the junction compounds of the *nocquii* family.
- **Consonant-letter sequences** that would otherwise misread: `r·r` for a tap adjoining a syllabic tap (*ṙi·iiniir·ros*; §2.6), and `s·sh` where `ssh` would read as `ss` + `h`.

The interpunct is a register marker rather than a phonological one. Casual writing omits it; learning materials, dictionaries, and formal documents include it where ambiguity might otherwise arise. *nóus·she* "in a nutshell" writes it in every register.

### 3.6 Nasalization

**The ogonek marks nasality, on every vowel and both glides.** **[Settled — author ruling 2026-11-21]**

| Grapheme | IPA | Notes |
|---|---|---|
| `ą` | /ɐ̃/ | |
| `ę` | /ɛ̃/ | |
| `į` | /ĩ/ | Nasalized short tense /i/. The lax /ɪ/ does not nasalize, so `į` is always /ĩ/. The ogonek leaves the dot of the `i` in place. |
| `ǫ` | /õ/ | |
| `y̨` | /j̃/ | Nasalized palatal approximant. Rare. |
| `w̨` | /w̃/ | Nasalized labio-velar approximant. Rarer still. |

**On a length digraph, the ogonek lands on the second letter.** For `iu ou` that is the `u`, which is etymologically apt: the `u` is the smoothed schwa, and historical nasalization rode on schwa-adjacent elided consonants. For `ea` it is the `a`, for the same reason. `aa` follows the pattern: `aą`.

| Grapheme | IPA |
|---|---|
| `aą` | /ɑ̃ː/ |
| `eą` | /ɛ̃ː/ |
| `ių` | /ɨ̃ː/ (phonemically /ɪ̃ː/) |
| `oų` | /õː/ |

On `ii`, the ogonek lands on the second `i`: *báiį* "money".

**A minimal pair** shows nasalization carrying lexical contrast on its own: *ǫ* /ˈõ/ "to own" versus *o* /ˈo/ "to say", distinguished by the ogonek alone.

#### Placement: tune and nose on different vowels

Nasalization in the conlang nearly always arises from a historical **V₁nV₂** sequence: /n/ elides and the nasal feature transfers to the surrounding vowels (see `phonology.md` §4.4.5 S1). In the typical case, V₁ is the historical-GA-stress vowel, which carries the pitch accent if there is one (§3.7), and V₂ is the post-elision residue. So the acute usually lands on V₁ and the ogonek on V₂. For long vowels, V₂ *is* the second letter of the digraph, so the ogonek-on-the-second-letter convention falls out as a natural consequence.

Because the tune sits above the letter and the nose below, one vowel can carry both where needed: a stressed long nasal takes both on the second letter (*bąeą́* "banana", formal *bényǫ́* "an opinion").

#### The clash case

A **short vowel** carrying both a pitch accent and nasality, with no V₂ to host the nasal mark, can be written `ę́`, one mark on each side. Whether such forms occur, and whether `ę́` should replace the older fallbacks — nasality left **implicit** (`é`), or marked etymologically with `Vn` (`én`), writing the historical /n/ — is **[Open]** (§6).

#### Predictable nasalization left unmarked

When glide nasalization is fully predictable from an adjacent nasalized vowel (e.g., a nasalized vowel immediately preceding or following /j/ or /w/), the glide's nasalization is left orthographically unmarked. The diacritically simpler form (bare `y` or `w`) is canonical; the nasalized form (`y̨`, `w̨`) is licensed in hyperprecise transcription but is not standard. Example: *ęy* /ẽj̃/ is written `ęy`, not `ęy̨`.

### 3.7 Pitch accent and stress

A word can have two prominent syllables (`phonology.md` §3.3–3.4):

- The **stressed** syllable is the loud one. It falls in the word's **final vowel run**, the last string of vowels, and may be any vowel in it. Each digraph or diphthong (`ea iu ou`, `aa`, `ii`, `iiy`, `ei`, `iie`, `oö`) counts as one vowel, and some consonants don't break the run (`phonology.md` §3.3).
- The **pitch-accented** syllable is high. It is the vowel that carried GA primary stress. Where the stress has moved off that vowel, pitch and stress are on different syllables; otherwise they fall together.

**The acute writes both, and stress is always written.** **[Provisional — author ruling 2026-12-30]**

1. **One acute where pitch and stress fall together, or where the word has no pitch accent:** *tóem* "two", *hiía* "see ya", *ohií* "hello", *esquúp* "scoop", *esprínkws* "sprinkles". It is written on the last vowel as on any other.
2. **Two acutes where pitch and stress part.** The first is the pitch, the second the stress: *bélló* in *ou bélló* "thank you very much", *Ŕlthsné* "Wolf's Neck", *éaskrií* "ice cream".

**One-syllable words stay unmarked:** *rhip* "cup", *benh* "mint", *ṙii* "yes". **[Provisional — not stated by the author; read off the lesson words]** Whether a syllabic consonant counts as a syllable here is **[Open]**: *retm* "get them" and *ṙelkmlkm* "welcome" have one full vowel and are written without a mark, but *énrp* "ended up" has one. *thriíem* "three" is also marked, although `iie` counts as one vowel.

**The verb frames** are unstressed next to their stem. Their acute shows where the stress falls when they carry one: *rímmase*, *rímmii*, *énrpth*, *ounahéth* (`verbal-system.md` §4.1). **[Provisional — author statement 2026-12-30]**

**Why it is always written.** Older practice left the stress out where a reader could place it, because it sat on the last vowel. It can now fall on any vowel of the last string, and since some consonants don't break the string, its position is less predictable.

**The dictionary has not been respelt yet.** The lesson words follow the rule. The other headwords keep their older spelling until the author approves the list in `planning/stress-marking-candidates.md`. Until then an unmarked word there may have two or more syllables, as *ohei* (the question marker) does, and a lone acute may mark pitch only, as in *bényǫ* "opinion" /bɛˈnjõ/, which the rule would write *bényǫ́*.

[Open: *hoho* "why" is stressed on its last vowel, so the rule would write it *hohó*, the spelling of "chocolate". Whether the two may be spelled alike is undecided.]

#### Reading the acute

1. **Two acutes:** the first is pitch, the second is stress. (*hóhońt* is the exception: its second acute marks a syllabic `ń`, §2.5.)
2. **One acute:** stress, with the pitch accent on the same vowel if there is one.
3. **No acute:** a one-syllable word.

In a word not yet respelt, a lone acute before the final vowel run marks pitch only, and an unwritten stress is on the last vowel.

#### Placement on digraphs and syllabic consonants

- **Length digraph, and `uu`:** a pitch accent lands on the first letter, stress on the second, parallel to the ogonek: *réąthẃ* "Jennifer" (pitch accent), *bąeą́* "banana" and *esquúp* "scoop" (stress).
- **`aa`:** the acute goes on the first letter, also where it marks the stress: *eáa* "no", *thráaweii* "strawberry". But *eaá* "at all" has it on the second. No difference of meaning or sound is claimed for the placement. **[Provisional — author spellings]** Which letter other words should use, such as *barhaass*, is **[Open]**.
- **`ii` and `iiy`:** a pitch accent lands on the first `i`, stress on the second, as in *ohií* "hello". `iie` works the same way: *thriíem* "three". The trailing `y` of `iiy` is never marked — it is a semivowel recording the lengthened realization, not a vowel. Both letters keep their dots: the acute replaces the dot of the `i` it sits on, and the other `i` is written normally (*béntsiíy* "later"; *thiíaii* "finally").
- **`oö`:** every mark on the `o` (§3.4).
- **Syllabic consonants:** the acute is borne by the consonant: `ẃ`, and `ŕ` for `ṙ` (§2.6).

#### Worked examples

| Gloss (GA source) | Stress | Written | Older casual form | What is written |
|---|---|---|---|---|
| Emma (*Emma*) | moved | `émá` | `éma` | pitch on `e`, stress on `a` |
| Emily (*Emily*) | moved | `émiíy` | `émiiy` | pitch on `e`, stress on `iiy` |
| Jennifer (*Jennifer*) | moved | `réąthẃ` | `réąthw` | pitch on `eą`, stress on syllabic `w` |
| hey (*OH hey*) | moved | `óhó` | `óho` | pitch on the first `o`, stress on the second |
| aha; I see (*oh I SEE*) | stayed | `ohó` (dictionary: *oho*) | `oho` | stress |
| carrot (*carrot*) | stayed | `rheax` | same | nothing: one syllable |
| money (*MOney*) | stayed | `báiį` | same | pitch and stress together, before the last vowel |
| banana (*baNAna*) | stayed | `bąeą́` | same | stress, in a two-vowel run |
| no idea (*NO iDEa*) | stayed | `nóeiíe` | same | pitch accent and stress, both in the run |
| yak, chat (*YAkitty-YAK*) | moved | `rékriiá` | same | pitch accent, then stress |

The pair *óho* "hey" (< *OH hey*) and *oho* "aha" (< *oh I see*) is **acoustically attested**. Across the repetitions that survive content verification, the F0 centroid moves later by 6.0 percentage points from *óho* to *oho* — the predicted direction, in 4 of 4 usable blocks. The mean normalised contours carry it more plainly than the summary statistic does: *oho* rises from 84 Hz to a late peak of 115 Hz and falls back to 80, while *óho* stays within 84–98 Hz with no comparable excursion. The supporting pair *hóhoníx* (the earlier form of *hóhońt* "coconut") / *hoho* moves the same way (+10.0 pp, Cohen's *d* +1.15). (See `planning/audio-pipeline-plan.md` §7 for the measurement history.)

**Which GA element carried the accent is the load-bearing fact,** and it is the one an etymology line most easily gets wrong. *noé* "no way" carries no pitch accent: the ordinary realization of its source is *no WAY!*, which leaves nothing on the first syllable to inherit, and the recorded production shows no first-syllable pitch peak. Where an etymon's GA accent placement is uncertain, say so in the entry rather than inferring it from the conlang spelling — the spelling is the thing being derived.

[Open: whether a stressed final vowel is reliably high. Recorded final-stressed words vary between a low final, retaining the pitch of the originally unstressed GA syllable, and a high final; the words with an earlier pitch accent do not vary this way. The spelling does not record prosodic pitch, so the marking rule is unaffected either way. See `phonology.md` §5.4.]

---

## 4. Quick Reference Table

| Device | On consonants | On vowels |
|---|---|---|
| Acute (`´`) above | A prominent syllabic consonant: `ẃ`; `ŕ`, a high-pitched `ṙ` | Stress, always, in a word of two or more syllables; a pitch accent (§3.7) |
| Ogonek (`˛`) below | Nasal glides `y̨ w̨` (rare) | Nasal: `ą ę į ǫ`; on the second letter of a length digraph: `aą eą ių oų` |
| Diaeresis (`¨`) above | — | The diphthong `oö` |
| Dot (`˙`) above | `ṙ` /ɻ/ | — |
| `h` digraphs | `sh` /ʃ/, `th` /θ/, `dh` /ð/; voiceless `nh mh rh` | — |
| `x` | /ʔ/ | — |
| Doubling | Gemination: `ss` `nn` `pp` | Hiatus: `ee oo`; single vowels: `ii` /i/, `aa` /ɑ/ |
| Length digraphs | — | `ea iu ou` |
| `iiy` digraph | — | Length: /iː/ from /ɪji/-smoothing |
| `ei` digraph | — | Diphthong /ei/ |
| `h` between vowels | — | Breathy voice: `VhV` |
| Interpunct (`·`) | `r·r`, `s·sh` | Optional disambiguator: hiatus, junctions (formal register) |

---

## 5. Pedagogical Implication

Because diacritics and digraphs are load-bearing, learning materials must drill minimal pairs distinguished only by these marks. A learner who treats diacritics as ornamental will collapse pairs the language treats as fully distinct.

The richest minimal-pair territories are:

- `s` (single) vs. `ss` (geminate) — singleton vs. geminate
- `r` vs. `rh` vs. `ṙ` (/ɾ/ vs. /ɾ̥/ vs. /ɻ/)
- `i` vs. `į`, `a` vs. `ą`, etc. (oral vs. nasal): *o* "to say" vs. *ǫ* "to own"
- `a` vs. `aa`: /ɐ/ against /ɑ/
- `ia` vs. `iia` vs. `eaá` (diphthong vs. /i/-initial hiatus vs. `e` + `aa`)
- `ei` vs. `ea` (diphthong /ei/ vs. length /ɛː/)
- `ii` vs. `iiy` (short tense /i/ vs. long /iː/)
- Pitch-accent contrasts on otherwise homographic forms: *óhó* "hey" vs. *oho* "aha"

---

## 6. Open Questions

- **Spelling convention for /iː/ outside the etymological-glide environment.** Working rule is `iiy` where there's a glide source; the convention for /iː/ from other pathways (if any are attested) is undecided. Bare `ii` for non-glide-source /iː/, or extension of `iiy` by analogy?
- **Standardization of /kʷː/ spelling.** Both `cqu` and `kkw` are valid (see §2.4). Which becomes canonical is open.
- **Whether the interpunct will eventually become obligatory** in any context, or remain a register feature. *nóus·she* already writes it in every register.
- **`uu` beside `iu`** (§3.1). Both can spell /ɨː/. Whether `iu` words should be written with `uu` has not been ruled on; "juice" has moved, from *rius* to *ryuus*. Whether *riųs* "news" and the others follow, and with `ry` or plain `r`, is open. In *esquúp* it is also unclear whether the letters divide as `qu` + `u` or `q` + `uu`.
- **`aa` for /ɑ/** (§3.2) is new and may be adjusted. "At all" is *eaá* and "no" is *eáa*; whether "no" should also be *eaá* is undecided.
- **Always writing the stress** (§3.7) leaves three things open: whether a syllabic consonant makes a word long enough to need a mark; whether *hoho* "why" becomes *hohó*, like "chocolate"; and which letter of `aa` takes the acute. The rule makes no exception for casual text, but the author was not asked about it separately.
- **The acute on `ń`** (§2.5) marks a syllabic consonant in *hóhońt* and a stressed one in `ẃ`. Either the reading rule of §3.7 gains a syllabicity case, or the spelling changes.
- **Spellings for /ɾː/ and /tː/** if ever attested. `rr` and `tt` are now free for them (§2.4).
- **Word-final sibilant voicing** (§2.2). The spelling no longer records it. `phonology.md` §2.1 treats it as lexical; the *news* / *news is* alternation suggests it depends on what follows.
- **The unstressed /e.a/ hiatus** (§3.3), if one is attested: `e·a` in every register, or only in formal text?
- **Mora class of `oö`** — confirm the diphthongal-long-vowel classification (§3.4) against stress placement and meter.
- **Whether genuine clash cases** (short vowel carrying both a pitch accent and nasalization, with no V₂ to host the nasal mark) actually occur in the lexicon. If so, whether `ę́` or one of the fallbacks (`é`, `én`) should be the default (§3.6).

---

## 7. Versioning Notes

### v4.7, December 2026 — stress is always written

Author ruling, 2026-12-30 **[Provisional]**: "I think the rule should be always to write it." §3.7 is rewritten around it. Its third case, no acute where stress is on the last vowel, is gone, and with it the open items on *hohó*, *bąeą́* and similar words, which now simply follow the rule. Two readings are added that the author has not stated: one-syllable words stay unmarked, and stress on `ii` or `uu` goes on the second letter. Respelt: *ouhé* "go ahead" (was *óuhe*), *thriíem* "three" (*thríiem*), *ohií* "hello" (*ohii*), *esquúp* "scoop" (*esquup*), *esprínkws* "sprinkles" (*esprinkws*), *enhhií* "inside" (*enhhii*). The first two correct v4.6-era spellings. The dictionary at large is not respelt.

### v4.6, December 2026 — a written stress on the last vowel; *eaá*

Author corrections, 2026-12-30. §3.7 records that the author now writes a final stress in *hohó*, *nobéx* and *ounahé* **[Provisional]**, against its case 3. "At all" is *eaá* (was *eá*), so §3.3 no longer has an /e.a/ word with plain `a`; the acute of `aa` can sit on either letter (§3.7). Also respelt: *óuhe* (was *ouhe*), *thráaweii* (*thráaei*).

### v4.5, December 2026 — *ryuus*; a new minimal pair

"Juice" is *ryuus* (was *rius*; author, 2026-12-30), which brings in `ry` (§2.6) **[Provisional]**. It no longer pairs with *riųs* "news", so §3.6 and §5 use *o* and *ǫ* instead.

### v4.4, December 2026 — `a` is always /ɐ/; `uu`; the frames' acute

Author answers, 2026-12-30, all **[Provisional]**. `a` has one value, /ɐ/, and `ą` is /ɐ̃/; the open question about words with /ɑ/ closes (§3.1, §6). `uu` gets its values (§3.1), with a new question about `iu`. §3.7 explains the acute on verb frames, which removes *rímmii* and *énrpth* from its list of misfits, and settles that `aa` takes the acute on its first letter.

### v4.3, December 2026 — `aa` for /ɑ/; marks; `ŕ`

Author rulings, 2026-12-29, all **[Provisional]**.

- **§3.2–3.3: `aa` replaces `au`** for short /ɑ/, and `aą` replaces `aų`. `aa` no longer means two syllables; those are written `a·a`. The change is mechanical and can be undone from `planning/aa-respelling.md`. Words written with plain `a` are not touched. `oo` for `ou` and `uu` for `iu` were discussed and not adopted.
- **§3.7 rewritten.** Two acutes where pitch and stress part, one where they fall together, none where nothing needs saying. This replaces the November rule and the casual/formal split, and brings the section into line with `phonology.md` §3.4. It is a working statement read off the author's forms. No dictionary word was respelt for it beyond those the author ruled on.
- **§2.6: `ŕ`** is a high-pitched syllabic `ṙ`.
- *benh* "mint" (was *benx*) leaves the §2.3 example; *hiía* replaces *beniía* in §3.1, since "vanilla" is now *bąiía*.

### v4.2, December 2026 — three more unsettled `a` words

§6 adds *thráweii*, *ounahe* and *rimmase*, entered in the dictionary from the lessons. No rule changed.

### v4.1, December 2026 — `a` spells /ɐ/; `ä` retired

Author rulings, 2026-12-29; companion to `phonology.md` v4.17.

- **§3.1** `a` takes /ɐ/ and `ä` goes, with its case of the fold rule (`ä` + acute), which no form ever needed. The clash this creates is recorded, not resolved: eight words still write /ɑ/ with `a`, while `au` also spells /ɑ/. New open question in §6; the old one about `ä` beside /ɛː/ closes.
- **§2.5** registers the acute of *hóhońt* "coconut" as a syllabicity mark **[Provisional]**. The word replaces *hóhoníx*.
- **§3.7 is not updated here.** It still states the November rule that writes stress in every final run of two or more vowels; `phonology.md` §3.4 has the later ruling, which writes it only before the last vowel.
- `oo`, `aa` and `uu` for other vowels are under exploration only; the hiatus readings in §3.3 stand.

### v4.0, November 2026 — the Dimples spelling reform

§1–§6 rewritten to the **Dimples** orthography, which the author picked on 2026-11-21 from the *Four Orthographies* explorer (`tools/orthography-explorer/`). Spec and rulings: `drafts/dimples-orthography.md`; roadmap: `planning/dimples-reform-plan.md`. Dimples replaced the earlier target, Hanging Garden (`drafts/hanging-garden-orthography.md`), and keeps that draft's accent rule and most of its rulings of 2026-11-15/16. The other canon documents, the dictionary and `data/paradigms/` were respelt the same day by `tools/respell-dimples.mjs` (roadmap Phases 2–3).

**The plan.** The tune (pitch accent and stress) goes above the letter, as the acute. Nasality goes below it, as the ogonek. Everything else is spelled with letters.

**Old → new correspondence.** What keeps its meaning comes first.

| v3.13 | v4.0 | Note |
|---|---|---|
| acute on a vowel `é` (pitch) | `é` | **unchanged meaning**, but now written only for a pitch accent, which occurs only where stress moved (§3.7) |
| ogonek `ą ę ǫ ų` (nasal) | `ą ę ǫ ų`; on `ea`, `eą` | **unchanged meaning**; now also `į y̨ w̨` |
| tilde `ĩ ỹ w̃` (nasal) | `į y̨ w̨` | tilde retired |
| grave `è` (stress) | `é`, only where unpredictable | an acute in the final vowel run is stress (§3.7) |
| circumflex `ê` (pitch + stress) | nothing | a stress that stayed is high-pitched by definition |
| dotless `ı` in marked `ii` | `i` | both dots kept; the acute replaces the dot of its own `i` |
| `rh` /ɻ/ (onset), `rr` /ɻ/ (elsewhere) | `ṙ` | **`rh` changes meaning** |
| `ŕ` /ɾ̥/ | `rh` | |
| `ń` /n̥/, `ḿ` /m̥/ | `nh`, `mh`; word-initially `enh`, `emh` | the `e` is the prothetic /ɛ/ (`phonology.md` v4.14) |
| `ś` | `s` | voicing unwritten (§2.2) |
| `þ` /θ/, `ð` /ð/ | `th`, `dh` | **`th` changes meaning** |
| `th` /tʰ/ | `t` | aspiration unwritten |
| `tt`, final `t` for /ʔ/, `ʔ` | `x` | driven by transcription (`planning/inventory-reanalysis-handoff.md` §8) |
| `eu` /ɛː/ | `ea` | **`ea` changes meaning**, from hiatus to length |
| `ea` /e.a/ (hiatus) | `eá` when stressed; `e·a` otherwise | |
| `oë` | `oö` | |
| `æ` (two strays) | `ä` | |

Samples: *riųś* → *riųs* "news", *ohô* → *oho* "aha", *óhò* → *óho* "hey", *baıĩ* → *báiį* "money", *bąêų* → *bąeą́* "banana", *ŕeut* → *rheax* "carrot", *rhibôet* → *ṙiboöx* "a report", *þorreiiǫ* → *thoṙeiíǫ* "for ages", *ḿiiy* → *emhiiy* "a smile", *ouðeu* → *oudhea* "there", *thių* → *tių* "a tune", *hoʔnʔnts* → *hoxnxnts* "countenance".

**Section by section.**
- **Abstract and §1** rewritten around the two-zone plan. The inversion list now names `s` as [z], `rh`/`th`/`dh`/`ea` as digraphs, and doubled vowels as hiatus.
- **§2.1** rewritten; `qu` /kʷ/, `k` (the [k] allophone of /h/) and `l` (the [l] allophone of /ɾ/) registered with pointers to `phonology.md` §2.1. This completes the inventory round's Pass 3 (`inventory-reanalysis-handoff.md` §7).
- **§2.2** `ś` retired [Provisional]: one letter for the sibilant, whose final voicing the spelling doesn't record. Author's grounds: *news* ends in [s] before a pause but [z] in *news is*. *pauyiis* "to apologize" and "apologies" become homographs (author ruling). `s·sh` gets an interpunct (*nóus·she*).
- **§2.3** retitled; the voiceless sonorants as `nh mh rh`, the prothetic `e`, and the neutralization before `x` (*benx*).
- **§2.4** the `rr` and `tt` carve-outs go: both are free for geminates.
- **§2.6** rewritten: `r` /ɾ/, `rh` /ɾ̥/, `ṙ` /ɻ/. The cluster-`r` convention (`phonology.md` §2.1) is now stated here.
- **§2.7** rewritten for `x`; the perfective keeps `t` [Provisional]; the ideophone *-ðs* is now *-dhs*.
- **§3.1** the fold hierarchy is reduced to its one possible case (`ä` + acute). No attested form needs it.
- **§3.2** the `eu` row becomes `ea`, with trap-square as its third feed; /eː/ is a narrower notation of /ɛː/ (author).
- **§3.3** the `ea` hiatus row becomes the long vowel; the stressed /e.a/ hiatus is written with its acute (*eá* "at all", author ruling).
- **§3.4** `oö`, with every mark on the `o`. The v3 claim that a marked digraph can't be read as hiatus is withdrawn: the lexicon has a marked hiatus (*nóeiíe*).
- **§3.6** one nasal mark. The "historical accident" two-mark system and the "no stacking" policy go; the clash case stays [Open] with `ę́` as a new candidate.
- **§3.7** rewritten: the accent rule [Provisional], the acute-reading rule, the dotless-`ı` rule retired. The *óho* / *oho* attestation figures are unchanged. The *noé* practice note keeps its principle and drops its revision history, which stays in v3.11 below.
- **§4–§5** rewritten for the new marks. `s` vs `ś` drops out of the minimal-pair list.
- **§6** closed: pre-consonantal /ʔ/ (now `x`), generalizing `th` (aspiration is unwritten and `th` is /θ/). Changed: /ɾː/ (now with `tt` for /tː/ too), the clash case, `ä` near /ɛː/. Added: word-final sibilant voicing; the unstressed /e.a/ hiatus.

### v3.13, November 2026 — §3.7 stress statement aligned with phonology v4.13

§3.7's "always final" for stress now defers to `phonology.md` §3.3. Stress falls on one vowel of the word's final vowel run, not necessarily the last one. A holding edit only: the marking consequences (where a final vowel run makes stress unpredictable) belong to the Hanging Garden reform, v4.0 (`drafts/hanging-garden-orthography.md` §4.6).

### v3.12, August 2026 — §3.7's acoustic figures corrected

The numbers cited in §3.7 for the *óhò* / *ohô* attestation were measured on the wrong audio. The pipeline's segmentation stage assigned every utterance one position early, exporting the spoken English digit slates in place of the words, so the "16.3 Hz against 9.1 Hz" declines describe the numerals *one* and *two*. Fixed at source (`tools/audio-split.py`), with a content gate added (`tools/audio-verify.py`) that rejects any token transcribing as its own item number; see `planning/audio-pipeline-plan.md` §7.

**The attestation survives; only the figures change.** Re-measured on corrected, content-verified audio, the F0 centroid moves later by 6.0 pp from *óhò* to *ohô* in 4 of 4 usable blocks, and the mean contours separate more clearly than before — *ohô* rises to a late peak of 115 Hz where *óhò* has no comparable excursion. The supporting pair *hóhonìt* / *hohô* agrees (+10.0 pp, *d* +1.15). §3.7 now cites these.

The **[Open]** on the circumflex opened in v3.11 is **downgraded to an untested hypothesis**. It rested on a contrast between first-syllable-pitch and final-stressed words that does not survive correction: the reported categorical split (0 of 10 against 8 of 20 rising) becomes 2 of 9 against 4 of 17, with Mann–Whitney *p* = 0.196 and Fisher *p* = 1.000. Final-stressed words do scatter more widely (sd 3.5 st against 1.8 st), but Levene's test gives *p* = 0.484, so even that is unestablished. The circumflex's "coincidence" reading is not currently in question on acoustic grounds — nothing acoustic bears on it yet.

### v3.11, August 2026 — §3.7 worked example replaced; *noê*/*nóè* merged

*(Superseded in part by v3.12: the 16.3 / 9.1 Hz figures below are withdrawn. The merger and the worked-example replacement stand.)*

The §3.7 illustration of pitch/stress dissociation moved from *nóè* / *noê* to *óhò* / *ohô*. The old example was not one: *nóè* had been assigned first-syllable pitch from a **NO** way! reading of its GA source, where the ordinary realization is *no WAY!*, leaving *no* unstressed and the acute without a source. The two headwords are merged into a single polysemous entry (`dictionary.md` §*noê*, changelog 2026-08-12). The replacement pair is the acoustically attested one — pilot 01 measured *óhò* falling 16.3 Hz from an early peak against *ohô*'s 9.1 Hz from a later one, the predicted direction at d ≈ 1.1.

Two additions in the same section. A **practice note**: which GA element carried the accent is the load-bearing fact in these derivations and the one most easily got wrong; where it is uncertain the entry should say so rather than back-infer it from the conlang spelling. And an **[Open]** on the circumflex: recorded final-stressed words vary between a low and a high final pitch while first-syllable-pitch words do not, so "coincidence" may describe only one of two realizations (`phonology.md` §5.4).

The three-diacritic system itself is unchanged, and the dissociation analysis is unaffected — one lexical item was misassigned, not the rule.

### v3.10, June 2026 — writing-style pass (front matter)

Line-editing pass applying the writing-style prose canon. Removed the redundant standalone line "A dedicated reference for the conlang's writing system" after the Abstract (V4 restatement — the Abstract's closing sentence already states the document's scope). No grapheme, rule, or status-tag content changed; §1–§6 reviewed and found conformant.

### v3.9, June 2026 — `pp` geminate now unattested (*epplii* → *eplii*)

The B12 dictionary corrections (companion `dictionary.md` changelog 2026-06-23; `phonology.md` v4.5) reanalyzed *epplii* "to apply" as **eplii** /ˈɛpli/ — a plain /pl/ onset, no geminate. §2.4 prose updated: `pp` /pː/ loses its only attestation and is now flagged as the **predicted** labial completion of the doubling convention (still spelled `pp` per the "any future `Cː` doubles" generalization). The grapheme row is retained; the historical motivation note in this section (the v3.4-era "Geminate-doubling generalization" entry, which cites *epplii*) is left verbatim as a record of why the convention was first formulated.

### v3.8, June 2026 — dictionary respell sweep closed

The §6 "Dictionary respell sweep (pending)" open question is **removed** — verified complete (2026-06-22). The `œ`→`oë` and `æ`→`ä` conventions are fully applied in the `dictionary.md` body (headwords swept incrementally / at v3.1: *boë, noë, boëś, hoë hoś*; zero `œ` remains) and in `phonology.md` attestations (its v4.1); the lone stray *rékriiyæ*→*rékriiyä* (a supersession-trail reference) was fixed. `cascade.py` is not in the repo, so that clause is moot. The generated quickref files still show pre-sweep forms (*bœ, nœ, boeś*) and will refresh on the next quickref rebuild. (The separate *boëś* diphthong-vs-hiatus question stays [Open] — see the *boëś* entry / §3.4.)

### v3.7, June 2026 — `au` = /ɑ/ (short)

`au` is reassigned from long /ɑː/ to **short /ɑ/** (author ruling, surfaced in dictionary batch D4-C: *baurrits* /bɑˈɻɪts/, etc.). It is the one `Vu` digraph that does not lengthen — kept as a digraph for its smoothed-`a`+ə source. Applied here: the vowel table (§3.1), the diacritic summary (§4), and the §5 minimal-pair drill no longer treat `au` as length. The `a`/`au` overlap is **not** a defect to fix: both surface /ɑ/ (a historical-source distinction only). It reflects an intentional, naturalistic **asymmetry** in the low-back vowel system — GA's lower back vowel /ɑ/ is already relatively long, while its short counterpart, schwa /ə/, is **losing phonemic status** in the dialect (author analysis, [Provisional]; `phonology.md`). A robust /ɑ/ with a fading short counterpart and a not-yet-needed long /ɑː/ is the kind of gap natural vowel systems show. The long /ɑː/ slot (future `aa`) stays **deferred** — add only when a form needs it (author decision). Companion: lexicon-wide IPA sweep of `au` entries in `dictionary.md` (changelog 2026-06-22) and the `spell2ipa.py` table update.

### v3.6, June 2026 — interpunct "ideophone-beat" use retired

§3.5's fourth bullet — the interpunct separating the "beats" of a reduplicated ideophone (added v3.4 with *rhémmen·bèm*) — is removed. Per author ruling the interpunct has no beat- or rhythm-defining function; it only disambiguates syllable division, and a reduplicated ideophone such as *rhemmemmêm* (the renamed *rhémmen·bèm*, now spelling its beats with gemination) carries no such ambiguity, so it takes no interpunct. The interpunct's other three uses (hiatus, morpheme/compound junctions, consonant-letter sequences) are unaffected. Companion edit: `ideophones.md` v1.1 §7.

### v3.5, June 2026 — `s`/`ś` voiceless-adjacency clause; word-final devoicing ruled out

§2.2 gains a fourth governing rule: a non-onset `s` immediately adjacent to a voiceless obstruent (`p t k`, including `ts`) is /s/ and stays bare `s`, generalizing the onset rule's predictability logic. This supersedes the earlier word-initial-only formulation and was confirmed by `spell2ipa.py` validation against the dictionary's cluster forms (*beusp*, *benskyi*, *bessts*, *ritsstw*). The same edit closes the open word-final-`s` question in the **opposite** direction from a devoicing rule: there is **no** general word-final devoicing — a word-final `s` is /z/, and a true final /s/ is spelled `ś`. Source: `ipa-reconciliation-note.md` Decision 1; consequent dictionary correction tracked in `dictionary.md`'s 2026-06-22 changelog.

### v3.4, June 2026 — translation-exercise round 2: ideophone and expressive-class spellings (P/O session)

§3.5 interpunct gains the **ideophone-beat** use (*rhémmen·bèm*). §2.7 records the **expressive-class spellings**: a single *t* may spell a glottal stop in ideophones (the core `tt` = /ʔ/ convention is one the class is exempt from, `phonology.md` §3.1), and the onomatopoeia-object marker *-ðs* (existing `ð` + `s`; < *this*). §3.6 logs the *riųś* "news" / *riuś* "juice" near-minimal pair (nasalization by ogonek alone); §3.7 logs the *noê* / *nóè* pitch-accent pair as a worked example of pitch/stress dissociation. Companion phonology edits in `phonology.md` v4.2. Source: `phase4-triage-saying-2026-06.md` §5.

### v3.3, June 2026 — `sh`; `ʔ` ruled out of the alphabet; marked-digraph convention

`sh` /ʃ/ adopted; `š` retired (user ruling) — `h` confirmed as the digraph-former (`rh`, `th`, `sh`). `ʔ` ruled transcription-only, never orthographic (user ruling): §2.7 rewritten, the v3 sample table's *ŕéuʔ* corrected to *ŕéutt*, the final-/ʔ/ canonical question closed in `tt`'s favor, and the pre-consonantal case (*hoʔnʔnts*) opened in its place. Marked-digraph convention stated for `oë`: a diacritic on the digraph supplants the diaeresis (*rhibôet*), paralleling dotless `ı`. Circumflex-pass scope from the dictionary session: monosyllables exempt (user); single-full-vowel words exempted by extension [Provisional].

### v3.2, June 2026 — fold hierarchy; `th`; `iu` registered

The diaeresis fold generalized to a **fold hierarchy** (ogonek > pitch > diaeresis; *bényǫ* exemplar — user decision). `th` /tʰ/ registered as the one written-aspiration exception (three-way `t/tt/th` contrast; generalization question opened in §6). `iu` /ɪː/ noted explicitly in the Vu length series (long-GOOSE reflex). Source: dictionary batches A/B review, 2026-06-12.

### v3.1, June 2026 — grapheme revision and the translation-exercise conventions

**`æ` → `ä` and `œ` → `oë`** by user decision (2026-06-12): the ligatures are retired in favor of diaeresis spellings, with the **diaeresis fold** committed alongside (a pitch or quantity mark displaces the diaeresis; the base letter carries the mark; the diaeresis is recoverable). The `oë` convention **closes the *boeś* open question**: `oë` = diphthong, plain `oe` = hiatus /o.ɛ/ on the `ea` pattern, ligature retired; *boeś* respells *boëś* at the dictionary sweep. `oë` provisionally classified as the second diphthongal long vowel (with `iie`), supported by its two feeds (choice smoothing; report gliding, new in phonology v4.1). **Rhotic spelling settled** (user proposal 2026-06-10): `rh` /ɻ/ onset, `rr` /ɻ/ elsewhere (linking-*r* forms write `rr`), `r·r` by interpunct where disambiguation is needed; `rr` carved out of the §2.4 geminate convention. **Glottal-stop spelling** split by position: final `ʔ` glyph (unchanged), intervocalic-from-/t/ `tt` (*notto* /noʔo/; user decision), `tt` carved out of §2.4; the concord-final `tt` value and the generalization question opened in §6. **Interpunct policy unified** across its three attested uses (hiatus, junctions, consonant sequences). New §2.6, §2.7; §3.1, §3.4 (retitled), §3.5, §4 updated. Open questions: one closed (*boeś*), four added, one reworded (`ä`). *(Same-day addendum: word-final `tt` settled as /ʔ/ by user decision — concord forms are glottal-final; rare geminates/clusters disambiguated by interpunct; the concord-`tt` and `tt`-generalization items close, replaced by the narrower final-/ʔ/-canonical-spelling question.)*

### v3, June 2026 — conformance pass: voice, cross-document alignment, dictionary backlog

**Abstract added (second pass on this draft).** Per the stub-abstract model adopted June 2026 (skill v1.1, §1.5): an architecture-level Abstract opens the document; its copy lives in `language_reference.md` §2.

**Voice.** The document opener no longer narrates the latest revision (revision narration lives here in §7 only). Status-tag definitions and reading conventions now point at `language_reference.md` front matter. §3.3's "new pattern" phrasing for `iie` normalized to plain description (the pattern is established, not news).

**Cross-document alignment (§3.7).** The lead sentence "Pitch and stress are independent prosodic features" replaced: under the residue analysis (`phonology.md` §3.4, settled in its v2.2), pitch and stress are a redistribution of GA prominence, not independent features — the orthographic fact is that they are *marked separately*. The acute bullet's "lexically determined and not predictable from the surface form" wording updated to the sharpened "etymologically determined but not synchronically derivable" formulation, with a pointer to `phonology.md` §3.4. Marking conventions unchanged. §2.5 adopts the *prosodic appendix* disambiguation per `terminology-registry.md`.

**§6 dictionary backlog.** New open question added from dictionary work: ligature `œ` vs. letter-sequence `oe` in headwords (*boeś* — diphthong, hiatus, or error). The §2.4 /kʷː/ note gains an explicit [Open] tag pointing at §6. No question is resolved by this pass.

### v2.4, May 2026 — inventory closures propagated; dotless ı and iiy stress placement settled; predictable nasalization rule added; /kʷː/ spelling noted

**Breathy voice closed as allophonic (§1).** The design-principles entry for breathy voice now records the settled status: allophonic, not phonemic. The `VhU` disambiguation variant is not adopted.

**Short vowel `a` (§3.1).** Simplified from `/ɑ/ ~ /ɔ/` (range, under analysis) to `/ɑ/`. The /ɑ~ɔ/ variation is allophonic. Parallel to the /ɪ~ɨ/ closure in `phonology.md` v2.3.

**Labialized geminate /kʷː/ (§2.4).** Two candidate spellings noted: `cqu` and `kkw`. Both valid; neither canonical yet. Open question added to §6.

**Predictable nasalization left unmarked (§3.6).** When glide nasalization is fully predictable from an adjacent nasalized vowel, the glide is written bare. Canonical example: *ęy* `ęy` (not `ęỹ`).

**`ii`-digraph diacritic rule and `iiy` stress placement settled (§3.7).** When a diacritic lands on one element of the `ii` digraph, the other element is written as dotless `ı`. For `iiy` /iː/: the stress grave lands on the second `i` of `ii` (not on `y`), because `y` is a semivowel recording the lengthened realization, not a vowel. The formal orthography for *Emily* is `émıiìy` (not `émiiỳ`). This resolves the conflict with the earlier dictionary-internal convention.

**§6 open questions.** Medial /h/ vs. breathy-voice question removed (closed in `phonology.md` v2.3). /kʷː/ spelling question added.

### v2.3, May 2026 — retirement-paragraph trim

**§3.7 closing paragraph removed.** The paragraph beginning "The earlier framing of pitch in terms of 'ba-DUM vs. DUM-DUM feet' is retired..." is dropped. It was the only retirement-marker in body text rather than a glossary entry, and its content is canonically held in `phonology.md` §6 glossary entries for *Spondee* and *Stress clash*. The phenomenon is described correctly in current text (§3.7 main body, `phonology.md` §3.4) as pitch-stress dissociation.

### v2.2, May 2026 — pedagogical-game references stripped

**§5 lead paragraph reworded.** The lead paragraph's references to "the earliest mini-games — the phonology game and the ice cream shop" are removed; the paragraph now motivates the diacritic-as-load-bearing claim on its own terms (drilling minimal pairs in learning materials generally). Parallel to the broader cleanup in `language_reference.md` v2.3.

### v2.1, May 2026 — diphthongal long vowels admitted

**Diphthongal long vowels (§3.3).** The `iie` digraph is admitted as a bimoraic long diphthong /iɛ/, parallel to `Vu` and `iiy` as a length-encoding digraph but with a vocalic second mora rather than a smoothed-schwa or glide-source second graph. This generalizes the long-vowel system: long vowels are bimoraic nuclei of two surface types (monophthongal and diphthongal). Forced by the topic-particle paradigm in `language_reference.md` §3.7 (the article-bearing form of the visibility particle *hii* /hi/ "see" is *hiie* /hiɛ/). The IPA convention is clarified in §1: the colon is dropped for diphthongal long vowels because the second graph's vowel quality supplies the length-marking work.

**New open question on phonemic medial /h/ (§6).** The fossilized topic particles `noho` /noho/ and `hiho` /hiho/ (see `language_reference.md` §3.7) attest genuine medial /h/ between vowels. Whether this is phonemically distinct from breathy voice (currently the sole reading of `VhV`) is undecided; a candidate disambiguation (`VhV` for consonantal /h/, `VhU` for breathy voice) is sketched without commitment. Contextual disambiguation suffices for now.

### v2, May 2026 — pitch-revision integration and dictionary-batch closures

**Pitch-stress system (May 3 integration).** The acute/grave/circumflex three-diacritic system on vowels (§3.7) is integrated into the orthography document. v1 had used "ba-DUM vs. DUM-DUM" foot framing and proposed stacked diacritics for pitch+nasalization clash; both are retired. The current system reflects the May 3 pitch-stress dissociation analysis: pitch lands on the historical-GA-stress vowel, stress on the final vocalic position; the orthography marks them with separate diacritics (acute, grave) plus circumflex for coincidence.

**V₁/V₂ placement principle.** §3.6 (Nasalization) now includes the V₁-pitch / V₂-nasalization placement rule. Stacked-diacritic policy retired; clash-case fallback specified (`é` implicit or `én` explicit-etymological).

**`s` / `ś` / `ss` system (§2.2).** The `s` grapheme is now position-dependent: /s/ in onset (where there is no underlying /z/), /z/ elsewhere. `ś` is reserved for non-onset position where the contrast with /z/ is real. `ss` is the geminate /sː/ (with formal variant `śś`). v1's framing of `s` as uniformly /z/ has been refined.

**Geminate-doubling generalization (§2.4).** New section establishing that doubled consonants represent geminates: `ss` /sː/, `nn` /nː/, `pp` /pː/, with the convention generalizing to any future-attested /Cː/. v1 had no such rule; the dictionary entries *beussou*, *rhiiysseunnou*, and *epplii* forced its formulation.

**/iː/ as a phoneme; `iiy` as its spelling (§3.2).** v1 stated explicitly that "/iː/ does not occur in the conlang." This claim is retired. /iː/ is a phoneme, arising from /ɪji/-smoothing (the /ɫ/-glide-becoming pathway), and is spelled `iiy`. The spelling captures the etymological glide source. *Emily*, *rhiiynii*, and *rhiiysseunnou* all attest. The convention for /iː/ from non-glide-source pathways (if any) remains open.

**`eu` and `ou` digraphs unified across two feeds (§3.2).** The `eu` digraph now covers both the smoothed-schwa pathway (v1's only feed) and the /æ/-before-nasal pathway (via tense-/æ/-with-preserved-duration, attested in *rhiiysseunnou*). Similarly `ou` covers smoothed-schwa and the /au, or/ → /oː/ merger. The orthography unifies these without distinguishing the diachronic source.

**`ei` diphthong clarified (§3.4).** New section explicit about the contrast between `ei` (diphthong /ei/, single syllable) and `eu` (length /ɛː/). The clarification originated as a dictionary-internal note and is now propagated to the main orthography.

### v1 (pre-May 3 2026)

Original document. Established the load-bearing-diacritics philosophy, the consonant inventory and devoicing convention, the `Vu` length system, the doubled-vowel-as-hiatus rule with `ii` as exception, the tilde/ogonek nasalization split, breathy voice as `VhV`. Closed by v2 in places where the pitch revision and dictionary work forced commitment.
