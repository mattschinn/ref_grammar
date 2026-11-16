# site/ — the interactive grammar site

An Astro + Starlight static site that compiles the canonical Markdown under `../docs/`
into HTML and deploys to GitHub Pages at
[`https://mattschinn.github.io/ref_grammar/`](https://mattschinn.github.io/ref_grammar/)
via `.github/workflows/deploy-pages.yml` (push to `main`). The site is a **read-only
consumer** of the docs — it never edits them.

## Build

```
npm install
npm run build      # prebuild (scripts/build-content.mjs) → astro build
npm run dev        # local dev server
npm run check      # content build + link check (run after touching scripts/plugins)
```

Requires **Node ≥ 22.12** (Astro 6). Clear `node_modules/.astro` if output looks stale.

## Pipeline

`scripts/build-content.mjs` assembles the sibling docs into one `language_reference`
page, syncs example previews, and emits JSON to `src/generated/`. `astro build` then
runs `src/plugins/remark-conlang.mjs`, which turns `§`-references, dictionary headwords,
and gloss tags into hover-carded links. Client scripts are inlined in
`astro.config.mjs` `headJS` in load-bearing order (`diacritics.js` → `hovercard.js` →
`search-diacritics.js`).

## Lessons (proof of concept)

`/lessons/` is a course landing page (unit cards + a localStorage review deck) and
`/lessons/<id>/` a lesson player, generated from the `lessons` content collection
(`src/content/lessons/*.yaml`). Lesson files hold only EXXX references;
`src/lib/lessons.ts` resolves them against `src/generated/examples.json` at build
time (missing audio under `public/audio/examples/EXXX.mp3` warns, never blocks).
Scene art lives in `public/img/lessons/`; styling in `src/styles/lessons.css`
consumes design tokens only. Plan: `../planning/lessons-plan.md` §12.1.

## Design system

**All visual design is generated from a preset file — never hand-edit `src/styles/tokens.css`
or `src/styles/fonts.css`.**

```
design/presets/<name>.json  ──apply-design.mjs──▶  src/styles/tokens.css + fonts.css
```

- Explore looks interactively in `../tools/design-sandbox.html` (no build; double-click).
- Apply one: `node scripts/apply-design.mjs design/presets/bookish.json`, then rebuild.
- Schema + the five curated presets: `design/README.md`.
- Full plan (deploy fix, token SSOT, sandbox, presets, apply pipeline, site features):
  `../planning/site-design-system-plan.md`.
