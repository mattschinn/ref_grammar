# Comparative Round — The Volition System in Typological Perspective

**Status:** active · **Opened:** 2026-08-17 · **Owner:** author (Matt) + Claude

A deep comparative study of the systems the volition paradigm keeps colliding with: **Sinhala volitionality**, **Salish control**, and the **middle voice** (PIE, Ancient Greek, Icelandic/Swedish). Purpose is orientation and analysis, not feature design — the system under study is already built.

## How this differs from `planning/typology_exploration/`

| | Typology briefs | This round |
|---|---|---|
| Subject | *undesigned* features | an *already-designed* system |
| Format | neutral option-map | comparative dossier |
| GA-etymon rule | required per option | n/a (nothing is being constructed) |
| Output | design-session inputs | a position paper + one canon section |

Both rounds are **non-canonical**. Nothing here supersedes `verbal-system.md`; canon changes out of this round happen only through the position paper's explicit recommendations (Pass 3 §4).

## The reframe that shapes the round

Sinhala, Salish, and the middle voice are not three instances of one phenomenon. They differ in **where the opposition lives**:

- **Sinhala** — lexicon plus case. Paired verb stems; the involitive often shifts the subject out of nominative.
- **Salish** — derivation. Transitivizer suffixes chosen per verb, marking control over the outcome.
- **Middle voice** — inflection. A paradigm cell every finite verb fills.

The conlang sits in the third group structurally (an obligatory paradigmatic choice with no valency effect) and in the first two semantically (agency-modulation readings). **That mismatch is the round's central object.**

## Passes

- [ ] **Pass 1 — `pass-1-comparison-axes.md`.** Six axes fixed before any reading, with the conlang's own row filled in first. Do this first; it is cheap and it makes everything after it comparable.
- [ ] **Pass 2 — `pass-2-dossiers.md`.** Five dossiers, each assigned to a specific open question in canon. Sinhala/Tibetan · Salish/Tagalog · Greek/PIE · Scandinavian *-st* and Romance *se* · get-passives and adversatives.
- [ ] **Pass 3 — `pass-3-position-paper-and-forcing-test.md`.** The position paper's spec, plus the forcing test that converts reading into data: Kemmer's middle-domain situation types run through the frame grid as a translation exercise.

## Standing rulings for the round

1. **No renaming.** The 2026-07-05 ruling stands: control/limited-control is an analytical frame, house terms (volitive/non-volitive, go-ahead/get-oneself) unchanged. Reading the middle-voice literature will generate pressure to revisit this, because *middle* fits roughly 70% of the system. If terminology is open, the round becomes a naming argument instead of an analysis. Revisit only after Pass 3 lands.
2. **Reading anchors are starting points, not verified citations.** Author and year in Pass 2 identify where to look. Verify at the page level before anything is quoted into canon.
3. **Predictions are recorded before translation.** The forcing test only discriminates if the expected result is written down first (Pass 3 §2.3).

## Canon deliverable

One section for `verbal-system.md` — "The system in typological perspective" — which discharges the promise left open in `planning/typology_exploration/00-synthesis-and-direction.md` ruling 08 ("a typology note citing Salish/Tagalog parallels can be added when its next revision happens"), expanded to cover the middle voice. Drafted from Pass 3, integrated through `ref-grammar-section-draft-and-integrate`.

## Rebuilding the PDFs

Run from `pdf/` (the article preamble resolves `assets/fonts/` relatively). Pass 3 uses a wider text block for the worksheet grid.

```powershell
pandoc --pdf-engine=tectonic -H assets/preamble-article.tex `
  -V geometry:margin=1in -V fontsize=11pt -V colorlinks=true `
  -V linkcolor=black -V "urlcolor=black!55" `
  --metadata title="Comparative Round — Pass 1: The Comparison Axes" `
  -o out/comparative-pass-1-axes.pdf ../planning/comparative/pass-1-comparison-axes.md
```

Outputs: `pdf/out/comparative-pass-{1-axes,2-dossiers,3-forcing-test}.pdf`.

## Session log

- 2026-08-17 — Round opened. Scope, three-pass structure, and the five dossier assignments set. Passes 1–3 scaffolded; dossiers and grids empty pending reading.
