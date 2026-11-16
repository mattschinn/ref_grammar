# Inventory audit — what the lexicon transcribes vs. what the inventory admits

**Status:** Pass 0 of the phonology reconciliation round (September 2026). Ledger only — **no canon edits have been made from this file.** Everything here is either a factual reconciliation or a recommendation awaiting an author ruling.

**Purpose.** `phonology.md` §2.1/§2.2 state the inventory; `dictionary.md` transcribes 152 entries in slashes. Those two have drifted, and the drift is invisible because the transcriptions look phonemic. This audit establishes, segment by segment, what the lexicon actually attests and how that compares to the inventory — so that the inventory discussion (Pass 3) argues from data rather than from either document's memory of itself.

**Method.** Extractor at `scratchpad/inventory-audit.mjs` (+ `context.mjs` for distribution checks). It reads `dictionary.md`, scopes each match to the `**IPA:**` field's own span (cutting at the next `**Label:**`), mines slash-delimited spans only, and tokenizes segments with their modifiers attached (`ː ʷ ʰ ◌̩ ◌̥ ◌̃ ͡`). 152 entries carry an IPA field; 9 of those are `[Open]` with no transcription, leaving 143 transcribed entries and 59 distinct segment tokens.

**Coverage limits.** Dictionary `**IPA:**` fields only. Not covered: transcriptions embedded in `Phonological development` prose, in `phonology.md` §4.5's derivation tables, or in the sibling docs. Counts are token counts, not entry counts (a reduplicated form contributes more than one).

---

## 1. How each segment sorts

Four outcomes, in plain terms:

- **Consistent** — attested, and the inventory admits it.
- **Transcribed against canon** — the lexicon writes it in slashes while §2.1 denies it or analyses it away.
- **Attested but never admitted** — in the lexicon, absent from the inventory, not declared a gap either.
- **Listed but unattested** — in the inventory, zero witnesses.

### 1.1 Consonants

| Segment | n | Witnesses | §2.1 says | Outcome |
|---|---|---|---|---|
| /b/ | 42 | *barnkw*, *belkm*, *bekw* | stop, [Settled] | Consistent |
| /t/ | 24 | *bessts*, *beńt*, *pot* | stop, [Settled] | Consistent |
| /ʔ/ | 11 | *hoʔnʔnts*, *meiktt*, *nobêt* | stop, [Settled] | Consistent |
| /s/ | 34 | *bessts*, *benskyi* | fricative, [Settled] | Consistent |
| /h/ | 14 | *hitsn*, *hohô*, *eńhii* | fricative, [Settled] | Consistent |
| /θ/ | 9 | *rhilþ*, *þiiaii* | fricative, [Settled] | Consistent |
| /m/ | 9 | *eiem*, *meiktt* | nasal, [Settled] | Consistent |
| /n/ | 24 | *barnkw*, *benıîä* | nasal, [Settled] | Consistent |
| /l/ | 12 | *kli*, *eplii*, *noblę* | clusters only, [Settled] | Consistent |
| /ɻ/ | 25 | *baurrits*, *rheĩ* | [Settled] | Consistent |
| /w/, /j/ | 8, 9 | *bauwouwou*, *bényǫ* | unstressed allophones of /o, i/ | Consistent |
| /ɾ/ | 30 | *barnkw*, *bayarę* | listed as **/r/** "(tapped)" | Consistent — **notation mismatch** (§3.1) |
| **/k/** | **25** | *kli*, *belkm*, *þokss*, *bekw* | **not a phoneme**; [k] only in /kj, kw/ | **Transcribed against canon** (§2.1) |
| **/p/** | **20** | *pot*, *piquô*, *pauyiis* | in the **gaps** list | **Transcribed against canon** (§2.2) |
| /tʰ/ | 1 | *thių* | aspiration "fully allophonic," unwritten | Transcribed against canon — resolved by the ⟨th⟩ retirement |
| /ɾ̥/, /n̥/, /m̥/ | 7, 2, 1 | *baŕep*, *beńt*, *ḿiiy* | "distinct surface forms," phoneme status not stated | Status genuinely undeclared (§2.5) |
| **/z/** | **5** | *pauyiis*, *noës*, *baurzıĩ* | **not listed** | **Attested but never admitted — with a minimal pair** (§2.3) |
| **/ʃ/** | **6** | *ŕeush*, *rhiušp*, *rhishisben* | **absent from `phonology.md` entirely** | **Attested but never admitted** (§2.4) |
| **/ð/** | **2** | *ouðeu*, *-ðs* | **not listed** | **Attested but never admitted** (§2.4) |
| **/kʷ/** | **8** | *piquô*, *quo*, *rékwıì* | only the geminate /kʷː/ is listed | **Attested but never admitted** |
| /j̃/, /j̃ː/ | 1, 1 | *ęy*, *bäeĩyi* | not listed (letters ⟨ỹ⟩, ⟨w̃⟩ exist) | Attested but never admitted — *bäeĩyi* calls /j̃ː/ **phonemic** outright |
| /d/, /f/, /v/, /g/, /ŋ/, /ʒ/, /dʒ/, /tʃ/ | 0 | — | declared gaps | Consistent (all appeared in a first draft of this audit; every one was an extraction artifact) |

**Geminates.** §2.1 lists /sː, nː, pː/ plus /kʷː/ at junctions.

| Attested | n | Witnesses | Outcome |
|---|---|---|---|
| /sː/ | 8 | *beussou*, *bessts* | Consistent |
| /nː/ | 4 | *baunnw*, *þilnn* | Consistent |
| /kʷː/ | 2 | *nocquıî*, *récquıìś* | Consistent |
| **/mː/** | **5** | *bemmw*, *rhemmêś*, *emmáwwè* | **Attested but never admitted** |
| **/kː/** | 1 | *pikkp* | **Attested but never admitted** |
| **/wː/** | 1 | *emmáwwè* | **Attested but never admitted** |
| **/m̩ː/** | 1 | *rhitmmtm* | **Attested but never admitted** |
| **/pː/** | **0** | — | **Listed but unattested** (consistent with §4.4.6: labial gemination lost its only witness when *epplii* → *eplii*) |

**Syllabic consonants.** §2.1 lists /n, m, s, θ, ʔ, w, j/ and possibly /r/. Attested as *marked* syllabic: /w̩/ 12, /m̩/ 4, /n̩/ 3, /m̩ː/ 1. Syllabic /s, θ, ʔ, j/ have no transcription marking them as nuclei — including the /ʔ/ of *hoʔn̩ʔn̩ts*, where §3.5's prose treats the glottals as nuclei but the transcription marks only the nasals. Listed-but-unattested, though this is partly a question of how the transcription marks syllabicity rather than a claim about the language; §3.5's parse question is already [Open].

### 1.2 Vowels

| Segment | n | Witnesses | §2.2 says | Outcome |
|---|---|---|---|---|
| /ɛ/, /i/, /o/, /ɪ/, /ɑ/ | 50, 45, 45, 22, 18 | passim | short vowels | Consistent |
| /iː/, /ɛː/, /oː/ | 11, 11, 11 | *beussou*, *osquihii* | long vowels | Consistent |
| /ɨː/ | 1 | *rhiušp* | long vowel | Consistent |
| /e/ | 14 | *beiskiiy*, *boë*, *noë* | not a short-vowel phoneme | Consistent — **every token is inside /ei/ or /oe/**, none standalone |
| /iɛ/ | — | *piiem* /ˈpiɛm/ | bimoraic diphthong | Consistent |
| /õ/, /ĩ/, /ɛ̃/, /ɛ̃ː/, /ɑ̃/, /ẽ/, /ĩː/ | 6, 5, 5, 3, 1, 1, 1 | *hoiiǫ*, *ęy*, *bąêų* | nasalization phonemic [Settled] (§2.3), but the nasal vowels are **not enumerated** | Needs enumerating — seven attested |
| /ɔ/, /ɨ/ (short) | 0, 0 | — | allophones of /ɑ/, /ɪ/ | Consistent |
| /u/, /ʊ/, /ʌ/ | 0 | — | declared gaps | Consistent |
| **/ɪː/**, **/ɪ̃ː/** | **3, 2** | *riuś*, *þliu*, *thių*, *riųś* | **not listed** | **Attested but never admitted** (§2.6) |
| **/eː/** | 1 | *ŕeut* | **not listed** | **Attested but never admitted** (§2.7) |
| **/æ/** | **4** | *benıîä*, *bäeĩyi*, *piiquóä*, *bet bät* | **not listed** | **Attested but never admitted** (§2.8) |
| /a/ | 1 | *þiiaii* | not listed (long /aː/ is) | Attested but never admitted — single witness, marked `[IPA Prov.]` |
| **/aː/** | **0** | — | long vowel | **Listed but unattested** |

---

## 2. Findings, in order of how much they cost

### 2.1 /k/'s environment statement is contradicted by 17 of its 25 tokens

§2.1: "surface [k] occurs only in /kj, kw/ clusters. The current working analysis is that **/k/ is not a phoneme**: surface [kj, kw] are allophonic realizations of underlying /hj, hw/, with [k] arising as fortition of /h/ before a glide. **[Provisional, under analysis]**"

Before a glide, as described — 8 tokens: *barnkw*, *bekw*, *benkwtt*, *beikw*, *nokw*, *osquihii*, *ŕequôþw*, *kyii*.

**Not before a glide — 17 tokens:** *kli* /ˈkli/, *belkm* /ˈbɛlkm̩/ (×3 across the reduplicated form), *benskyi* /bɛnˈski/, *béuksoè*, *beiskiiy*, *bęiink* /bɛ̃ˈink/, *éuskrıì*, *meiktt* /ˈmeikʔ/, *rekriiâ* (×3), *rhikriutt*, *rhiksse* /ɻɪkˈsːɛ/, *rhink*, *þokss* /ˈθoksː/.

The generalization is recoverable — **every one of the 17 is cluster-internal or in a coda cluster** — so the honest environment is "before a glide *or* in a cluster," and the cluster half is already explained by the **cluster shield** (k-breathing blocked in clusters, §4.4.1). But the /hj, hw/ reanalysis reaches only the first 8: there is no glide in *þokss* or *kli* to trigger fortition. So the analysis as written cannot cover two-thirds of its own data, and §2.1's environment clause is factually wrong as stated.

**Recommendation.** Correct the environment clause in Pass 1 (a factual fix, not an analytical one). Leave the phoneme question to Pass 3, where the real choice is: /k/ is a defective phoneme restricted to clusters and pre-glide position, or the reanalysis needs a second mechanism for the cluster cases. Note that §5.2 already carries "whether cute-and-quick fortition holds" as an open item — this is the evidence that item was waiting for.

### 2.2 /p/ is in the gaps list and contrasts with /b/

20 tokens. Word-initial before a vowel: *pot* /pot/, *piquô* /pɪˈkʷoː/, *piiem*, *piiquóä*, *pikkp*, *ponś*, *pauyiis* /pɑˈjiz/. In clusters and codas: *beusp*, *split*, *spyi*, *rhiušp*, *eplii*, *ospii*, *baŕep*.

/b/ occurs word-initially before /ɑ/ (*barnkw* /ˈbɑɾnkw̩/) and so does /p/ (*pauyiis* /pɑˈjiz/) — **contrast in an identical environment**, which settles the question you raised with the *pot*/*bot* example without needing a true minimal pair. /p/ is a phoneme with a defective distribution (no word-medial singleton), not an absence. §2.1's gaps list is simply wrong, and §4.4.5's "the inventory's singleton-/p/ gap now holds only word-medially" is the note that should have caught it.

**One refinement to pass-out voicing, not a counterexample.** *rhiþoupii* /ɻɪθoːˈpi/ has a word-medial singleton /p/ before a vowel, which clause (b) says should voice. But it's a compound (*without* + *a peep*) and the /p/ is the second member's initial. Clause (b) likely wants narrowing from "word-medial" to "morpheme-internal medial" — protecting a compound base from a rule that targets word-internal position, which is the same shape as the **coffee shield**. Recommend registering that as a stated condition rather than leaving *rhiþoupii* as an unflagged exception.

### 2.3 /z/ is contrastive, has a minimal pair in the lexicon, and is not in the inventory

§2.1's fricatives are /θ, h, ts, s/. /z/ appears in 5 transcriptions — and:

> *pauyiis* /pɑˈjiz/ "to apologize" (v.) — *pauyiiś* /pɑˈjis/ "apologies" (interj.)

Two separate entries, distinct part of speech and meaning, differing in nothing but final /z/ ~ /s/. **That is a minimal pair for a segment the inventory omits.** `orthography.md` already knows the contrast exists — §2.3's whole rationale for ⟨ś⟩ is that it "is reserved for the genuinely contrastive non-onset position," and v3.5 explicitly ruled out word-final devoicing so that final ⟨s⟩ = /z/ and a true final /s/ = ⟨ś⟩. So the orthography carries a contrast the phonology never received, which is propagation running the wrong way: orthography is downstream of phonology per the document hierarchy.

This one matters beyond bookkeeping: an /s/ ~ /z/ contrast means **obstruent voicing is alive in this language**, which constrains any reanalysis of the laryngeal system.

### 2.4 /ʃ/ and /ð/ are attested with graphemes and absent from the inventory

**/ʃ/** does not appear anywhere in `phonology.md` except inside /tʃ/ and /dʒ/ in the affricate-fork rules. It is not in §2.1's fricatives and not in the gaps list — it simply isn't in the document. Meanwhile it has 6 witnesses (*ŕeush* /ˈɾ̥ɛːʃ/, *rhiušp* /ɻɨːʃp/, *rhishisben*, *rhiiyshêush*, *nóuśshè*), a grapheme (⟨sh⟩, orthography §2.1, v3.3), and *rhiušp* carries its own `[Open: confirm /ʃ/ exempt from debuccalization]`.

**/ð/** has 2 witnesses (*ouðeu* /oːˈðɛː/, the *-ðs* clitic), a letter with its own collation slot after ⟨b⟩, and no inventory entry. Its retention in *ouðeu* — the entry says "/ð/ retained" — also sits badly against though-elision's "/ð/ → ∅ **everywhere** [Settled]"; that rule's scope looks narrower than "everywhere" and needs restating.

With /ð/ and /θ/ both present, that's a **second** obstruent voicing contrast.

### 2.5 The voiceless sonorants have no declared status

§2.1 says /n̥, m̥, ɾ̥/ "exist as distinct surface forms" and describes their sources, but never says whether they are phonemes. They are transcribed in slashes in 10 tokens. This is the exact question that opened this whole round (the /hN/ question), so it should be *stated as open* rather than left implicit — right now a reader can't tell whether the slashes are a commitment.

### 2.6 /ɪː/ rests on an unregistered rule, and may be a notation split with /ɨː/

/ɪː/ and /ɪ̃ː/ appear in *riuś* /ˈɾɪːs/, *þliu* /ˈθlɪː/, *thių* /tʰɪ̃ː/, *riųś* — from GA /uː/, and both entries flag it: "**[New rule needed:** long /uː/→/ɪː/ beside the short goose-foot-strut /ɨ/ merger — length-conditioned split]". So there's a committed vowel resting on an admittedly unwritten rule.

Separately: *rhiušp* transcribes /ɨː/ (from /ɜːr/) while *riuś* and *þliu* transcribe /ɪː/ (from /uː/). Canon lists /ɨː/ only. Whether these are one long high vowel written two ways or two phonemes needs deciding — as transcribed, ⟨iu⟩ spells /ɪː/ and ⟨iu⟩ in *rhiušp* spells /ɨː/, i.e. **one digraph, two values**.

### 2.7 /eː/ is a realized instance of an open probe

*ŕeut* /ˈɾ̥eːʔ/ gets /eː/ from "smoothing of /æ + ə/ → /eː/" — a committed derivation producing a long vowel outside §2.2's inventory. §5.2 already asks about "**smoothing failures** when the resulting long vowel would be outside the inventory (§4.6 probe)." The probe has an attestation sitting in the lexicon; it should be linked rather than left hypothetical.

### 2.8 /æ/ is not confined to the expressive class

4 witnesses. *bet bät* is an ideophone and phonotactically exempt, but *benıîä* /bɛˈniæ/ ("vanilla," n.), *bäeĩyi*, and *piiquóä* are core lexicon; *benıîä* carries `[Open: /ə/→/æ/ in word-final position ... new conditioning]`. ⟨ä⟩ is a full letter with its own alphabet slot. So /æ/ needs either an inventory entry or an explicit statement that it is expressive-class-only — which the data does not support.

---

## 3. Transcription-convention inconsistencies (input to Pass 2b)

These are notation defects rather than analytical findings, and they are the concrete case for the "broad transcription" convention statement.

1. **The tap.** §2.1 lists **/r/** "(tapped)"; the lexicon writes **/ɾ/** in all 30 tokens and bare /r/ in none. The v4.3 rhotic renotation never reached §2.1's inventory line.
2. **One GA-style rhotic.** *rhitsstw* /ˈɹɪtsstw̩/ uses /ɹ/, the only token in the lexicon — part of the *ritsstw*/*rhitsstw* tension already logged in `drafts/canon-tensions-typology-round.md`.
3. **Pitch is omitted except once.** *nóuśshè* says so outright ("pitch unmarked in IPA"), and the convention holds everywhere — except *rekriiâ* /ɾɛkɾiˈɑ́/, which carries a combining acute inside the slashes to mark ideophone pitch.
4. **The ⟨oë⟩ diphthong has two transcriptions.** /oe/ in *boë*, *noë*, *rhibôet*; /oɛ/ in *béuksoè* /ˈbɛːk.soɛ/.
5. **Aspiration is unwritten except once.** *thių* /tʰɪ̃ː/ is the sole aspirated transcription, and it exists to justify the ⟨th⟩ digraph now being retired.
6. **Syllabicity marking is partial** — see §1.1's syllabic-consonant note.

---

## 4. Reconciliation against the alternative analysis (input to Pass 3)

The inventory proposed in conversation (mobile laryngeal /H/; geminates as mora + consonant; diphthongs as vowel + glide; aspiration inherent rather than floating) fares as follows against the data:

**Against it:**

- **Obstruent voicing is alive.** /s/ ~ /z/ has a minimal pair (§2.3) and /θ/ ~ /ð/ adds a second pair (§2.4). Any claim that laryngeal contrast has migrated off the obstruents is false as stated, and the thesis that "contrast has moved from the segment to the syllable" needs narrowing to the stops.
- **/k/ outside pre-glide position.** The /H/-fortition account inherits canon's environment error and covers 8 of 25 tokens (§2.1). It needs a second mechanism for the 17 cluster cases, or /k/ stands as a defective phoneme.
- **/ʃ/ was missing from the proposal** — an omission inherited from §2.1, where /ʃ/ does not appear at all. It has no role in the laryngeal story; it is simply a fricative that has to be in the inventory.

**For it:**

- **The geminate set is open-ended.** Canon lists three geminates plus one; the lexicon has eight, five unlisted, and the one canon lists with confidence (/pː/) has zero witnesses. A "mora + consonant" treatment predicts exactly this — an open class following from the prosody rather than a closed sub-inventory needing per-segment ratification.
- **/e/ never stands alone.** All 14 tokens are inside /ei/ or /oe/ (§1.2), which is what the "diphthongs are vowel + glide, not nuclei" analysis predicts and what a five-short-vowel inventory with three unanalysed diphthongs does not explain.

---

## 5. Recommended status downgrades — **author ruling required**

Per CLAUDE.md, `[Settled]` does not move without an explicit decision and a versioning note. The audit does not apply any of these:

| Claim | Current tag | Why it can't stand as tagged |
|---|---|---|
| §2.1 fricatives /θ, h, ts, s/ | **[Settled]** | Omits /ʃ/, /ð/, /z/; /z/ has a minimal pair |
| §2.1 stops /b, t, ʔ/ + /p/ in gaps | **[Settled]** | /p/ contrasts with /b/ word-initially |
| §2.1 /k/ environment clause | [Provisional] | Environment clause is factually wrong (17 of 25 tokens) |
| §2.1 aspiration "fully allophonic" | **[Settled]** | Superseded by /st-/ → /tʰ-/; no unaspirated [t] remains |
| §2.2 long vowels /iː, ɛː, oː, aː, ɨː/ | (untagged) | Omits /ɪː/, /eː/; /aː/ has no witness |
| §2.3 nasalization phonemic | **[Settled]** | Nasal vowels never enumerated; seven attested |
| though-elision "/ð/ → ∅ everywhere" | **[Settled]** | *ouðeu* retains /ð/ |

## 6. What Pass 1 can absorb without a ruling

Purely factual corrections, no tag movement: the /k/ environment clause (§2.1 above), /p/ out of the gaps list, the /r/ → /ɾ/ notation fix in §2.1, *ritsstw* → *rhitsstw*, the *rhiþoupii* condition on pass-out voicing, linking §5.2's smoothing probe to *ŕeut*, and adding /ʃ/, /ð/, /z/, /kʷ/ to the inventory as **[Open — status undetermined]** rather than silently as [Settled] members.
