# Site design system

The whole visual design of the site is data. One preset JSON → one command → the
generated stylesheets the site actually ships.

```
site/design/presets/<name>.json      # curated + author-saved looks (source of truth)
        │  node site/scripts/apply-design.mjs site/design/presets/<name>.json
        ▼
site/src/styles/tokens.css            # GENERATED — every --cl-* design token
site/src/styles/fonts.css             # GENERATED — @import + @font-face for the fonts used
```

`tokens.css` and `fonts.css` are **generated — never hand-edit them.** Change a preset
and re-run the script. To explore looks interactively, open `tools/design-sandbox.html`
(no build; double-click), tune, then **Export JSON** → drop the file in `presets/` → run
the script → commit → push.

## Applying a look

```
node site/scripts/apply-design.mjs site/design/presets/bookish.json
npm --prefix site run build     # or just: cd site && npm run build
```

## Preset schema

```jsonc
{
  "name": "bookish",                  // matches the filename stem
  "description": "one line, shown in the sandbox picker",

  "fonts": {
    // one entry per role. An empty object {} inherits `body`.
    // source ∈ "google" | "self" | "system".
    //  - google : loaded via @import in fonts.css (dev/CDN)
    //  - self   : @font-face pointing at site/public/fonts/<slug>/ (needs the files)
    //  - system : no loading emitted (Georgia, ui-monospace, serif, …)
    "body":        { "family": "EB Garamond", "source": "google", "fallbacks": ["Brill","Georgia","serif"] },
    "heading":     { "family": "EB Garamond", "source": "google", "fallbacks": ["serif"] },
    "ui":          {},                // nav / sidebar / buttons
    "code":        { "family": "ui-monospace", "source": "system", "fallbacks": ["Consolas","monospace"] },
    "conlang":     { "family": "Brill", "source": "self", "fallbacks": ["EB Garamond","serif"] },
    "etym":        {},
    "ipa":         { "family": "Brill", "source": "self", "fallbacks": ["serif"] },
    "leipzig":     {},                // dormant on the live site (no renderer emits it yet)
    "translation": {}
  },

  "type": {
    "sizeBody": "1.125rem", "leadingBody": 1.6, "measure": "72ch",
    "scaleConlang": 1.35, "scaleEtym": 0.9, "scaleIpa": 0.95, "scaleLeipzig": 0.8, "scaleTranslation": 1.0,
    "headingWeight": 600, "headingTracking": "0", "headingVariant": "normal",   // e.g. "small-caps"
    "headingScale": 1,                // multiplies Starlight's responsive h1–h5 sizes
    "headingTransform": "none",       // "uppercase" = blocker/display headings
    "headingSpaceAbove": "2.2em", "headingSpaceBelow": "0.7em",
    "headingRule": "none"            // e.g. "1px solid var(--cl-accent-low)"
  },

  "example": { "pad": "0.9em 1.1em", "radius": "0.4rem", "rule": "3px solid var(--cl-accent)", "chunkGap": "1.25em" },
  "cols":    { "count": 2, "gap": "2.5em", "rule": "none" },

  "themes": {
    "dark":  { "bg": "#1a1a1a", "bgNav": "#242422", "bgSidebar": "#1f1f1d",
               "accent": "#b85a92", "accentHigh": "#ecb6d6", "accentLow": "#3a2630",
               "conlangColor": "var(--cl-accent-high)",
               "badgeSettled": "#4a8f5c", "badgeProvisional": "#b0802b", "badgeOpen": "#a8555f" },
    "light": { "…": "…" }            // same keys as dark
  },

  "features": {
    "exampleIsland": true,     // example blocks get bg + left rule
    "interlinearGrid": true,   // chunk-column interlinear (vs plain blockquote)
    "hoverHighlight": true,    // coordinated chunk hover-highlight
    "colsIslands": false,      // per-block columned prose islands
    "badges": true,            // [Settled]/[Provisional]/[Open] rendered as pills
    "headingRules": false      // heading underline rules
  }
}
```

The apply script **fails loudly on unknown or missing keys** — a typo won't silently
produce a half-styled site. `example-bg` / `highlight-bg` are derived from `accent`
(a `color-mix`), not stored.

## The five curated presets

| Preset | Voice |
|---|---|
| `bookish` | The current site, refined. EB Garamond throughout; small-caps headings; Brill conlang line in rose. |
| `field-notes` | SIL monograph. Gentium Book Plus (serves conlang + IPA), Inter headings, Inconsolata gloss; olive/ochre. |
| `studio` | Figure-ground inversion: Inter sans body makes serif examples pop; slate-blue. |
| `plex` | One superfamily — IBM Plex Serif / Sans / Mono; neutral, Plex-blue. |
| `concordance` | Corpus-tool voice: Source Serif 4 + Source Sans 3, whole gloss block in JetBrains Mono; amber. |

All fonts are OFL/free. Presets differ in **voice, not loudness** — the house style is
understated. `bookish` reproduces the pre-design-system look.

## Self-hosting (before the final deploy)

While exploring, `google`-sourced fonts load from the CDN. When a preset is chosen as
the default, download its families into `site/public/fonts/<slug>/`, flip those roles to
`"source": "self"`, and re-run the script — `fonts.css` then has no `@import` and the
site makes zero external requests. `Brill` is already self-hosted; `Iosevka` is vendored
only if `concordance` becomes the finalist.

See `planning/site-design-system-plan.md` for the full plan (milestones D0–D6).
