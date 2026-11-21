# Dimples spelling reform: roadmap

**Status:** **Phases 1–3 done** (2026-11-21), except the quickref rebuild and the review list below. `orthography.md` v4.0 describes Dimples, and the canon, the dictionary and `data/paradigms/` are respelt. `spell2ipa.py` was not run (no Python on this machine). Next: the review list, the quickrefs, then Phase 4 (typer and site).
**Opened:** 2026-11-21
**Source:** the *Four Orthographies* explorer artifact (claude.ai, owner-only; local copy `tools/orthography-explorer/index.html`, untracked). The author picked **Dimples** after reading it in running text.
**Supersedes:** `planning/hanging-garden-reform-plan.md`. Its Phase 0 and the prerequisite phonology edits (`phonology.md` v4.13) carry over; nothing of Hanging Garden reached canon.

---

## 1. What Dimples changes

**Canonical spec:** `drafts/dimples-orthography.md`. The headline:

- **Above the letter, the tune:** the acute for both the pitch accent and stress. Position tells them apart (draft §3). The grave and circumflex retire.
- **Below the letter, the nose:** the ogonek for every nasal, including `į`, `w̨`, `y̨`. The nasal tilde retires.
- **Kept from Hanging Garden:** the accent rule (write a tune mark only where it can't be predicted), `ṙ` for /ɻ/, `oö`, `ä` only, `rr` free, one mark per side.
- **Letters for the rest:** `nh mh` (word-initially `enh emh`, with a real prothetic /ɛ/) and `rh` for the voiceless sonorants; `th` /θ/ and `dh` /ð/; `ea` for /ɛː/ (was `eu`).
- **`ś` retires:** the sibilant is `s` everywhere, and `ss` is the geminate only.
- **⟨x⟩ for /ʔ/, `t` for every /t/:** the inventory round's rulings 10 and 11 land in this respell. It doubles as that round's Pass 3.
- **Dropped:** the dotless-`ı` rule. Both letters of `ii` keep their dots.

**Compared with Hanging Garden, a current reader loses less.** The acute still means pitch accent and the ogonek still means nasal. Hanging Garden reversed the ogonek's meaning. What does change meaning is `rh` (/ɻ/ → /ɾ̥/), `ea` (hiatus → /ɛː/) and `th` (/tʰ/ → /θ/).

Samples (casual): *riųs* "news", *óho* "hey" / *oho* "aha", *báiį* "money", *bąeą́* "banana", *rheax* "carrot", *ṙiboöx* "a report", *tių* "a tune", *beąhen* "went ahead", *eá* "at all", *thoṙeiíǫ* "for ages", *emhiiy* "a smile", *oudhea* "there".

---

## 2. Decisions

**Ruled 2026-11-21** (full text in draft §5):
- Dimples is the reform target, replacing Hanging Garden.
- **Voiceless sonorants:** letters, as in the artifact. *beunheun* is revised to *beąhen*, which removes the `nh` collision.
- **The marked /s/:** `ś` → `s`, not the artifact's `ss`; `ss` stays the geminate /sː/. [Provisional]
- **Initial `e` of `emh enh`:** pronounced /ɛ/, a new sound change (smile prothesis, `phonology.md` v4.14).
- **Dentals:** `th` /θ/, `dh` /ð/.
- **`ea` for /ɛː/**, replacing every `eu`. /eː/ is a narrower notation of the same vowel.
- **⟨x⟩ and `t`** (draft §5.6): ⟨x⟩ spells /ʔ/, including *hoʔnʔnts* → *hoxnxnts*; `th` /tʰ/ → `t`.
- **⟨x⟩ details** (draft §5.6): perfective *t* stays `t`; *benx* needs no `nh` (the nasals are allophonic before /ʔ/); ⟨x⟩ sorts in its Latin slot, after `w`, before `y`.
- **Per-word** (draft §5.7): *ea* "at all" → *eá*, a hiatus marked by its acute; *nóuśshè* → *nóus·she*; *beunheun* → *beąhen*; *pauyiis* "apologize" and "apologies" are homographs.

**Still open** (draft §6):
1. IPA for *beąhen*, and rulings for *beunheumm* and the variant *beųheun*.
2. The perfect forms (author to revisit).
3. The rest of the collation order: own slots for `nh mh rh th dh ea`? (Phase 3.)

**Typer keys.** **Default:** keep each key's job where the meaning survives:
- `` ` `` gives the acute on a vowel, `y` or `w`: pitch accent or stress. Its consonant-acute job (`ń ḿ ŕ ś`) retires.
- `4` becomes an alias for `` ` ``, since stress now takes the acute.
- `J` gives the ogonek, now on every vowel and both glides. `~` becomes an alias for it.
- `V` on `r` gives `ṙ`. Its `þ ð` job retires.
- `^` and the ligature key `3` retire. `:` gives the diaeresis, unchanged.
- Stacking is allowed when the two marks land on opposite sides of the letter.

**Standalone typer.** Update the site engine first, then port it to the standalone, as the Hanging Garden plan proposed.

---

## 3. Lexicon facts that shape the migration

From the explorer's 226-word table (dictionary headwords plus `examples.md` words), checked 2026-11-21:

- **130 of the 226 words change** under the rulings (casual register). 17 of them contain `eu`.
- **The acute-reading rule** (draft §3) recovers every Hanging Garden tune mark from the Dimples spelling, in all 452 forms. 26 forms carry two acutes.
- **18 words lose a dotless `ı`.** Nine have a nasal `i`, now `į`.
- **20 words had `ś`.** It becomes `s`, creating one homograph (*pauyiis*, accepted) and merging *pons* / *ponś*, which was already an inconsistency.
- **The ⟨x⟩ sweep** follows `inventory-reanalysis-handoff.md` §8, which is driven by transcription. The converter takes that list as given.
- **Lexical overrides**, not mechanical respells: *beąhen* (23 occurrences of *beunheun* across `examples.md`, `verbal-system.md`, `language_reference.md`, `dictionary.md` and `data/paradigms/lvc-paradigm.csv`) and *eáu*. The converter applies them from a table.
- **Tune marks are recomputed, not mapped.** As in Hanging Garden, the converter needs a per-word accent table: where stress falls (from IPA) and whether a pitch accent survives. The explorer's table already holds the result for all 226 words, so it serves as the converter's test set.
- **The Hanging Garden findings still hold:** a marked `o` + `e` is ambiguous without IPA (*rhibôet* diphthong, *nóeıìe* hiatus); 25 entries have no IPA line; the scope list outside the dictionary is the same (Hanging Garden plan §3).
- **A pointer to update:** the *þorreiiǫ* entry in `dictionary.md` names its Hanging Garden spelling (*þoṙeıįõ*). Its Dimples spelling is *thoṙeiíǫ*.

---

## 4. Phases

### Phase 0: Clean starting point
- [ ] Commit or stash the current dirty tree, so the respelling is its own diff.
- [x] Rule on the draft's §5 amendments (2026-11-21).
- [x] Prerequisite phonology: smile prothesis (`phonology.md` v4.14), with *ḿiiy*'s IPA corrected (`dictionary.md` changelog 2026-11-21).
- [x] Rule on ⟨x⟩, `t`, and the per-word cases (2026-11-21).
- [ ] Settle the three open questions in §2. Update the draft and this plan to match.

### Phase 1: Spec (`orthography.md` v4.0)
- [x] Integrate `drafts/dimples-orthography.md` into `orthography.md` v4.0 (2026-11-21).
- [x] A v4.0 versioning note with the full **old → new correspondence table**, leading with what keeps its meaning.
- [x] This is also inventory round Pass 3, noted in `inventory-reanalysis-handoff.md` §7.
- [x] `language_reference.md` orientation abstract regenerated (v3.16).
- [ ] `terminology-registry.md`: the *Pitch residue* definition still says loudness "migrated to the final vowel"; give it the final-vowel-run wording. (The registry has no mark-name entries, so none need changing.)
- [ ] `phonology.md` pointers to the old spelling: §2.1 says the voiceless sonorants are marked "with an acute on the consonant" and states word-final sibilant voicing as lexical (now [Open] in `orthography.md` §6); §4.4.8's trap-square output should read /ɛː/. Do these in the Phase 3 phonology respell.
- [ ] Archive both drafts to `drafts/integrated/` with a date prefix, **at the end of Phase 3**. The Dimples draft is still the converter's spec (its §5.7 per-word table and §6 open items), and canon notes point at its current path. Hanging Garden goes too.

### Phase 2: Tools that make the respelling mechanical
- [x] **Converter** (`tools/respell-dimples.mjs`, 2026-11-21). Known forms come from headwords, `examples.md` conlang lines, the paradigm CSVs and a short hand list. A word with a conlang-only letter converts anywhere outside GA italics; a known plain-ASCII form converts only inside an all-conlang italic span. IPA, backtick paths, GA contexts, history (a list of former forms, `Revised:` lines) and Versioning Notes are left alone. On the explorer's 226 words the rule alone agrees on 215; the other 11 are the per-word stress rulings, which it takes from the table. **Not idempotent:** run it only on v3 text (inbox drafts).
- [ ] **`spell2ipa.py`**: switch its input side to Dimples, including the acute-reading rule, then run it over every converted form against the entry IPA. **Not done: no Python here.** The explorer comparison stood in for it, so the respell went ahead. Update `spell2ipa/SKILL.md` with it.

### Phase 3: Respell the canon
- [x] `dictionary.md`: headwords and every field; §2 collation rewritten and entries re-sorted (`tools/sort-dictionary.mjs`); §3 notes rewritten; entry text on the old marks rewritten; changelog 2026-11-21.
- [x] `examples.md` v0.9, `phonology.md` v4.15, `verbal-system.md` v2.16, `ideophones.md` v1.3, `language_reference.md` v3.17, `terminology-registry.md` v1.8 (with the *Pitch residue* wording), `data/paradigms/*.csv`.
- [ ] Clear the review list with the author:
  - *beunheumm* came out *beanheamm* (still `nh`), and the paradigm spelling *beųheun* was mapped to *beąhen* on the assumption it is the same particle.
  - No recorded stress, so no stress mark yet: the weak pronouns *ṙiia*, *eiia*, *ṙiauä*, *eiiauä*; the inflected *noiį*, *poiį*, *ṙikriuiį*, *ǫiį*, *rheashiię·au*.
  - *hoʔn̩ʔn̩ts* in `phonology.md` §5.3 is a phonetic spelling with syllabic marks, left as written.
  - Forms derived from words with per-word stress rulings (other than *rekriiâkm*, *rekriiâhii*) were converted by rule and may need the ruling applied.
- [ ] Rebuild the quickrefs (`quickref-updater`).

### Phase 4: Diacritic typer and site
- [ ] Remap `site/src/scripts/diacritics.js` per the §2 key defaults. Port to `tools/diacritic-typer/diacritic_typer.html`. Update the cheat sheets (`DiacriticTyper.astro`, `tools/diacritic-typer.mdx`).
- [ ] Search (`search-diacritics.js`): fold the new marks, and optionally map old spellings to new.
- [ ] Rekey `site/src/data/word-images.json`; update `word-images/SKILL.md`'s example key.
- [ ] Lessons (`u1-l1.yaml`, the lesson pages, the picture lessons), `index.mdx`.
- [ ] Rebuild and run `site/scripts/link-check.mjs` (headword anchors change).
- [ ] **Font check** in Brill, light and dark: `ų́ ǫ́ ę́ ą́` (acute over ogonek), `į` with and without an acute, `w̨ y̨`, `ẃ`, `ṙ`, `oö`.

### Phase 5: PDF
- [ ] Build `ref-grammar.pdf` and the dictionary PDF; check the same stacks in Brill, Charis and EB Garamond.

### Phase 6: Procedures and leftovers
- [ ] Update the skills that cite current marks: `dictionary-updater`, `example-adder`, `quickref-updater`, `ref-grammar-section-draft-and-integrate`, `writing-style`.
- [ ] `audio/work/contours.json`: keep the recorded keys, add the new spelling beside each.
- [ ] Inbox drafts stay in the old spelling and go through the converter when integrated. Don't touch `drafts/integrated/`.
- [ ] Commit the explorer (`tools/orthography-explorer/`) or record that it stays out of tree.
- [ ] Close this roadmap and the Hanging Garden one.
