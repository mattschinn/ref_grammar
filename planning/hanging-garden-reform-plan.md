# Hanging Garden spelling reform: roadmap

**Status:** planning. Nothing in canon has changed yet.
**Opened:** 2026-11-15
**Source:** the *Seven Orthographies* comparison artifact (claude.ai, owner-only). The author picked **Hanging Garden** ("tiers inverted"). The artifact isn't in the repo, so Phase 1 starts by copying its spec into `drafts/`.

---

## 1. What Hanging Garden changes

The rule a learner can say aloud: **marks above the letter are the body (nose, voice, tongue). Marks below the letter are the tune (pitch, stress).**

| Feature | Current (`orthography.md` v3.12) | Hanging Garden |
|---|---|---|
| Pitch | acute `é` | dot below `ẹ` |
| Stress (formal only) | grave `è` | macron below `e̱` |
| Pitch and stress together (formal only) | circumflex `ê` | diaeresis below `e̤` |
| Nasal | ogonek `ą ę ǫ ų`, tilde `ĩ ỹ w̃` | tilde everywhere: `ã ẽ õ ũ ĩ ỹ w̃` |
| Voiceless sonorant / marked /s/ | acute `ń ḿ ŕ ś` | ring above `n̊ m̊ r̊ s̊` |
| /ɻ/ | `rh` in onset, `rr` elsewhere | `ṙ` in every position |
| Dotless `ı` in marked `ii` | required | not needed for tune marks, which sit below the dot |
| `ä`, `oë`, `Vu`/`iiy` length, `tt`, `ss`, `þ ð`, `sh`, `th`, interpunct | — | unchanged |

What the artifact's renderer adds:

- The `oë` diaeresis **stays** when the diphthong carries a tune mark. The two marks are now on opposite sides of the letter, so the mark doesn't have to give way.
- The positional `s` rule (§2.2) is unchanged. Only the mark changes, from `ś` to `s̊`.
- The clash case (§3.6) goes away: a short vowel can carry both pitch and nasality (`ẹ̃`), since the two marks sit on opposite sides.
- A tune mark on a length digraph follows the current placement: pitch on the vowel letter, stress on the `u` (or on the second `i` of `iiy`).

Sample correspondences, worked from the artifact's rules:

| Gloss | Current | Hanging Garden |
|---|---|---|
| news / juice | *riųś* / *riuś* | *riũs̊* / *rius̊* |
| hey / aha (formal) | *óhò* / *ohô* | *ọho̱* / *oho̤* |
| carrot | *ŕéutt* | *r̊ẹutt* |
| banana (formal headword) | *bąêų* | *bãe̤ũ* |
| a report (formal) | *rhibôet* | *ṙibo̤ët* |
| bridge | *baurrits* | *bauṙits* |
| Emily (formal) | *émıiìy* | *ẹmii̱y* |
| inside | *eńhii* | *en̊hii* |
| an opinion | *bényǫ* | *bẹnyõ* |
| Jennifer (formal) | *réųþẁ* | *rẹũþw̱* |

---

## 2. Decisions

**Ruled 2026-11-15** (full text in `drafts/hanging-garden-orthography.md` §4):
- **Dotless `ı`:** kept as currently stated. This overrides the default in item 1 below.
- **The /oe/ diphthong:** now written `oö`; plain `oe` is hiatus.
- **`æ`:** not a letter. The two strays (*rhiauæ*, *eiiauæ*) become `ä`, and the typer's ligature key is retired.
- **`rr`:** left free, with the /ɾː/ question kept [Open].
- **Fold hierarchy:** kept only as a fallback.
- **Clash case:** stays [Open].
- **New rule:** the final accent is unmarked. Pitch takes a dot only when it falls on a non-final syllable, and formal register adds the stress bar only in that case. A final vowel string gets its accent written, to disambiguate. [Provisional]

**Still open:**
- Typer keys (item 5) and the standalone typer (item 6) still run on their defaults.
- The list of words the vowel-string clause applies to needs the author's ruling (draft §4.6 table).

The original decision list, kept for reference:

1. **Dotless `ı` before nasal `ĩ`.** The artifact claims the dotless-`ı` rule disappears, but its own renderer still writes `ıĩ`, because the tilde takes the place of the dot. This affects 5 headwords (*baıĩ*, *baurzıĩ*, *rhiwıĩ*, *rhıĩ*, *nocquiissprıĩ*). **Default:** retire the rule completely and write `iĩ` (*baiĩ*). The `ı` existed to show which `i` carried a tune mark, and no tune mark is involved here.
2. **Fold hierarchy (§3.1, [Settled]).** Under it, a pitch mark displaced `ä`'s diaeresis and the ogonek displaced a stress grave. Once body marks sit above and tune marks below, nothing has to fold. **Default:** replace the hierarchy with a one-mark-per-side rule (at most one mark above and one below). It's a settled item, so the change needs an explicit decision and a versioning note.
3. **The freed `rr`.** `rr` was set aside for /ɻ/. With /ɻ/ written `ṙ`, `rr` could spell the /ɾː/ geminate that §6 asks about. **Default:** note that `rr` is now available and leave the §6 question **[Open]**.
4. **The clash-case question (§6).** The reform answers it, since `ẹ̃` is legal. **Default:** close it in the v4.0 versioning note.
5. **Typer keys.** **Default:** keep each key's job, so existing muscle memory still works:
   - `` ` `` gives pitch on a vowel (`ẹ`) and devoicing on `n m r s` (`n̊`), as it did before.
   - `4` gives stress (`e̱`).
   - `^` gives pitch and stress together (`e̤`).
   - `~` gives nasal on any vowel, `y` or `w`, and `J` becomes an alias for it.
   - `V` on `r` gives `ṙ`. `V` already means "turn this into another letter" (`þ ð`), and its háček job was retired with `š`.
   - `:` still gives the diaeresis: `ä`, and `ö` for the `oö` diphthong. The ligature key `3` (`æ œ`) is retired.
   - Stacking is allowed by default when the two marks land on opposite sides of the letter.
6. **Standalone typer.** `tools/diacritic-typer/diacritic_typer.html` has its own copy of the engine. **Default:** update the site engine (`site/src/scripts/diacritics.js`) first, then port it to the standalone, rather than maintaining two separate versions.

---

## 3. Lexicon facts that shape the migration

Counted on 2026-11-15 across 166 dictionary headings. (The count includes a few dated changelog headings.)

- **Mark-for-mark conversion covers most of it.** Every acute becomes a dot below, grave becomes macron below, circumflex becomes diaeresis below, ogonek becomes tilde, a consonant acute becomes a ring, and `rh`/`rr` become `ṙ`. Because the conversion is mark-for-mark, each form keeps whatever register it had. No headword gains or loses a stress mark.
- **A marked `o` + `e` is ambiguous without IPA.** §3.4 says a marked digraph can't be read as hiatus, but the lexicon has one of each: *rhibôet* /ɻiˈboeʔ/ is the diphthong (and gets `ë` back), while *nóeıìe* /noɛˈiɛ/ is hiatus (and stays `oe`). The converter has to check the IPA, and the §3.4 sentence needs fixing either way.
- **25 entries have no IPA line.** Those get converted from the spelling alone and go on a list for manual review.
- **The `ä` fold doesn't occur in the dictionary.** No headword with /æ/ lost its diaeresis. `examples.md` still needs checking.
- **16 headwords have dotless `ı`.** 11 of them involve tune marks and get their dot back automatically. The other 5 depend on decision 1.
- **Scope outside the dictionary.** `rh`, ogonek and consonant-acute forms appear in the dictionary, `examples.md`, `language_reference.md`, `phonology.md`, `verbal-system.md`, `ideophones.md`, `terminology-registry.md`, `data/paradigms/*.csv`, the lessons (`site/src/content/lessons/u1-l1.yaml`, `site/src/pages/lessons/*.astro`), `site/src/data/word-images.json` (54 images, keyed by exact headword) and `audio/work/contours.json`.

---

## 4. Phases

### Phase 0: Clean starting point
- [ ] Commit or stash the current dirty tree (26 modified files, including most of the canon docs). The respelling should be its own diff, easy to review and revert.
- [ ] Settle the §2 decisions.

### Phase 1: Spec (`orthography.md` v4.0)
- [ ] Write `drafts/hanging-garden-orthography.md`: the artifact's thesis, mark map, gains and costs, plus the §2 decisions. This is the archive copy for the drafts workflow.
- [ ] Integrate it into `orthography.md` with the `ref-grammar-section-draft-and-integrate` and `writing-style` skills:
  - §1 principles
  - §2.1–2.3: `ś` becomes `s̊`, and the devoicing mark becomes the ring
  - §2.4: the `rr` carve-out goes, and `rr` is noted as available
  - §2.6: the rhotics are now `r r̊ ṙ`
  - §3.1: fold hierarchy, per decision 2
  - §3.4: `oë` keeps its diaeresis; fix the "marked digraph can't be hiatus" claim
  - §3.6: one nasal mark; recast the placement principle; remove the clash case
  - §3.7: tune below, with new worked examples; the `ii` rule
  - §4 quick-reference table and §5 minimal pairs
  - §6 open questions
- [ ] Add a v4.0 versioning note with a full **old → new correspondence table**, so archived drafts and old notes stay readable.
- [ ] `language_reference.md` §2.3: update the summary and regenerate the orientation abstract.
- [ ] Update the `terminology-registry.md` entries for mark names ("ogonek on `u`", "acute devoicing", and so on) and record the terminology shift.

### Phase 2: Tools that make the respelling mechanical
- [ ] **Converter** (`tools/respell-hanging-garden.mjs`): converts current spellings to Hanging Garden, mark for mark, and checks entry IPA to resolve the `oe` and `ı` cases. It writes a report listing every change, every form with no IPA, and every token still carrying an old-system mark.
  - It works from a known-forms table (dictionary headwords, form and morphology lines, `examples.md` conlang lines) plus `§form` cross-references, never from free regex over prose.
  - Guards: it must not touch IPA between slashes, GA reconstructions (`*…*` with an asterisk), English italics (*really*, *current*), or any §"Versioning Notes" section, since history stays in the old spelling.
- [ ] **`spell2ipa.py`**: switch its input side to Hanging Garden (dot below for pitch, macron below for stress, diaeresis below for both, tilde for nasal, ring for voiceless, `ṙ` for /ɻ/). Then run it over every converted form and compare against the entry's IPA. Any mismatch blocks Phase 3. Update `spell2ipa/SKILL.md` to match.

### Phase 3: Respell the canon
- [ ] `dictionary.md`:
  - convert headwords and every field
  - rewrite the §2 collation order (suggested `r < ṙ < r̊`, which keeps today's `r < rh < ŕ` regions in place) and re-sort the entries
  - rewrite the §3 notes on dotless `ı` and the headword circumflex
  - add a changelog entry
- [ ] Convert `examples.md` (and check for the `ä` fold), `phonology.md`, `verbal-system.md`, `ideophones.md` (check the expressive spellings such as *rhitmmtm*), `language_reference.md` and `data/paradigms/*.csv`. Bump the version and add a versioning note in each.
- [ ] Clear the converter's manual-review list together with the author.
- [ ] Rebuild the quickrefs with the `quickref-updater` skill.

### Phase 4: Diacritic typer and site
- [ ] Remap the engine in `site/src/scripts/diacritics.js` per decision 5: add the new marks (dot below, macron below, diaeresis below, ring above, `ṙ`) and the opposite-sides stacking rule. NFC precomposes `ạ ẹ ị ọ ụ ỵ ṙ`; the rest stay as combining sequences.
- [ ] Update the cheat sheet in `DiacriticTyper.astro` and `tools/diacritic-typer.mdx`, then port the engine to the standalone typer (decision 6).
- [ ] Search (`search-diacritics.js`): make sure the new marks fold for searching. Optionally, map old spellings to new ones so a search for *ŕéutt* still finds *r̊ẹutt*.
- [ ] Rekey `site/src/data/word-images.json` to the new headwords, and update the example key in `word-images/SKILL.md`.
- [ ] Update the lessons (`u1-l1.yaml` and the lesson pages) and `index.mdx`.
- [ ] Headword anchors will change, so rebuild and run `site/scripts/link-check.mjs`.
- [ ] Font check: render the artifact's "hardest combinations" (`ẹ̃`, `ũ̱`, `ạ̈`, `n̊ m̊ r̊ s̊`, `w̱`, `y̱`) in the site's Brill webfont, light and dark.

### Phase 5: PDF
- [ ] Build `ref-grammar.pdf` and the dictionary PDF, and check the same stacks in Brill, Charis and EB Garamond. Add a font fallback in the preambles if any face places marks below badly.

### Phase 6: Procedures and leftovers
- [ ] Update the skills that cite current marks: `dictionary-updater`, `example-adder`, `quickref-updater`, `ref-grammar-section-draft-and-integrate` and `writing-style`.
- [ ] `audio/work/contours.json`: keep the keys as recorded and add the new spelling next to each headword. Leave the recordings alone.
- [ ] Inbox drafts (the translation exercises 3–5, the poetics drafts and others) stay in the old spelling and go through the converter when they're integrated. Don't touch `drafts/integrated/`.
- [ ] Close this roadmap.

---

## 5. Known costs, accepted with the pick

These are from the artifact, kept here so they don't get rediscovered as bugs:

- Pitch is always written, and Hanging Garden writes it with the faintest mark on the page.
- Marks below run into descenders. This is rare, because `y` is a consonant and only a stressed syllabic `y` or `w` takes the macron below.
- The diaeresis below for "both" is unfamiliar, and some fonts place it badly.
- The ring above on `n m r s` exists only as a combining sequence, so it depends on the font and is harder to search and sort than a precomposed letter.
