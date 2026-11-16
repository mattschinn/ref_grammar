# Site direction: three doors in

**Opened:** 2026-07-16 · **Status:** first build live on branch `interactive-grammar-site`

The site reorganizes around three levels of visitor commitment, image-heavy and
hand-made at the low end, dense at the high end:

| Door | Route | Commitment | What it is |
|---|---|---|---|
| **Wander** (a) | `/explore/` | lowest | An **infinite scroll** of random words, one pane per word, the next pane peeking under the fold (no "another word" button). Wide screens: photo \| text two-column, sides alternating pane-to-pane; narrow screens stack. Big photo, big word (DM Sans display), serif definition, audio button, example tucked at the pane's bottom. Domain chips ("more fruit & veg →") lead to picture-dictionary grids; clicking a grid word lands back in the feed with the next ~4 panes seeded from its domain-mates before drifting back to random. |
| **Learn** (b) | `/lessons/` | middle | The Rickety Yak visual lessons (see `planning/lessons-plan.md`). |
| **Deep dive** (c) | `/reference/…` + dictionary | highest | The reference grammar and full dictionary, unchanged. |

The landing page is now a three-door splash: hand-made SVG illustrations
(`site/public/img/home/*.svg`, in the lesson-scene flat style), almost no text.

**Naming is provisional.** The doors currently read *Wander / Learn / Deep dive*
(the author's original terms were *explore / learn / deep-dive*, with an explicit
note that better synonyms may exist). Candidates if these don't stick:
*Browse / Stroll / Peek* for (a); *Study / The grammar* for (c). One decision,
three touchpoints: `index.mdx`, the sidebar group label in `astro.config.mjs`,
and the `/explore/` page title.

## How the wander works (data flow)

```
dictionary.md  **Domains:** food, kitchen.     ← canon (schema §1, changelog 2026-07-16)
      │ site/scripts/parse.mjs (domains, exampleIds incl. chunk-match fallback)
      ▼
src/generated/entries.json ──┐
src/generated/examples.json ─┤→ src/lib/explore.ts → /explore/ + /explore/[domain]/
src/data/word-images.json  ──┤   (buildExploreWords joins photos, audio, example)
public/audio/words/<slug>.mp3┘
```

- **Domains** live in the dictionary itself (24 working labels, all 151 entries
  tagged). Display names for labels sit in `src/lib/explore.ts` `DOMAIN_LABELS`.
  The `dictionary-updater` skill now proposes Domains for new entries.
- **Photos**: `tools/fetch-word-images.ps1` + `tools/word-image-queries.json` pull
  CC0/PDM/BY/BY-SA images from the Openverse API (Pexels blocks scripted access),
  center-crop to 900px squares in `site/public/img/words/`, and write attribution
  to `site/src/data/word-images.json` (credit shown under the photo). Idempotent:
  add a query line, rerun, only new words fetch. 49 words photographed and
  **visually vetted** so far; a first-result image can be badly off-target
  (a Target storefront for "dusk"…), so always eyeball new fetches.
- **Audio**: same contract as lessons — `public/audio/words/<slug>.mp3`, checked
  at build with `existsSync`, degrades to a "recording coming" pill. No
  recordings exist yet.

## Done (2026-07-16)

- [x] D-series follow-on: preset schema grew `headingScale` + `headingTransform`
      ("blocker"/uppercase); heading tokens now actually applied to Starlight
      headings via `site-theme.css` (they were previously emitted but unconsumed).
- [x] Sandbox: DM Sans, Work Sans, Public Sans, Manrope, Space Grotesk, Outfit,
      Sora, Archivo, Archivo Black in the catalog (per-family Google-Fonts axis
      strings — css2 rejects whole requests over missing variants); heading
      size-scale slider + uppercase toggle; both neutral presets baked in.
- [x] Applied look: `site/design/presets/neutral-260716.json` = the author's
      `neutral-260715` + DM Sans headings + scale 1.15. Tokens regenerated.
- [x] Domains field in dictionary.md (canon), all entries tagged, parser + skill updated.
- [x] Photo pipeline + 49 vetted images with attribution manifest.
- [x] `/explore/` wander page, `/explore/[domain]/` grids (24), three-door landing,
      sidebar "Wander" group. Full build green (36 pages).

## Done (2026-07-16, second pass — author tweaks)

- [x] Photo credits in IBM Plex Mono — via the SSOT: preset `code` role →
      IBM Plex Mono (google), tokens regenerated, `.xp-credit` uses
      `var(--cl-font-code)`. Side effect (deliberate): site code blocks are now
      Plex Mono too. Sandbox 260716 embed updated to match.
- [x] Wander is an infinite scroll: `IntersectionObserver` sentinel appends
      panes; each pane `min-height: 92svh` so the next peeks under the fold;
      permalink hash tracks whichever pane owns the screen. "Another word"
      button removed; domain chips stay.
- [x] Wide screens (≥62rem): imaged panes are a photo|text grid, sides
      alternating (imaged panes only — typographic posters stay centered,
      full-width). Narrow screens keep the stacked layout.
- [x] **Domain-arrival behavior (author's open question 4)** — decided:
      chips keep leading to the grid page; arriving at `/explore/#word` (from a
      grid cell or a shared link) seeds the next 4 panes with that word's
      domain-mates (photos first), then the feed drifts back to fully random.
      Rationale: the grid stays a real destination, and "thematic momentum that
      decays" fits the wander. Flagged below in case the author prefers a
      different mix.

## Open

- [ ] **Domain-seeding ruling** — the implemented answer to "what happens to the
      queue when you follow a theme": grid → `#word` → 4 domain-mate panes →
      random drift. Alternatives if this feels wrong: keep the whole feed on the
      domain until the user breaks out, or make chips re-seed the live feed
      without visiting the grid at all.
- [ ] **Naming ruling** — do Wander / Learn / Deep dive stick?
- [ ] **Blocker headings ruling** — `headingTransform: "uppercase"` is in the
      sandbox to try; the applied preset stays `none` until the author decides.
- [ ] **Word audio** — record `public/audio/words/<slug>.mp3`; the buttons appear
      automatically. (Same story as lesson audio.)
- [ ] **More photos** — the whole procedure (fetch, vetting, own-art
      replacement, manifest audit) is now the `word-images` skill
      (`.claude/skills/word-images/SKILL.md`, added 2026-07-16). Extend
      `tools/word-image-queries.json` via that skill (talking/feelings/
      little-words are photo-poor by nature; that's fine, their typographic cards
      carry them). Consider a warm duotone treatment if the mixed photo styles
      start to clash.
- [ ] **Deep-dive door polish** — the grammar page itself is untouched; a future
      pass could give its landing section the same visual warmth.
- [ ] **Self-host DM Sans** before declaring the design final (design README's
      self-hosting step) so the site makes zero external requests.
- [ ] **PDF pipeline**: the new `**Domains:**` lines flow into the dictionary PDF
      chapter as-is. Decide whether to keep, restyle, or strip them there
      (`pdf/build-dictionary.ps1`).
