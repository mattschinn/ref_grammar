# Plan: Site complexity dial-down (the "third way" assessment)

**Status:** assessment complete, plan drafted — awaiting author go/no-go · **Opened:** 2026-07-02 · **Owner:** author (Matt) + Claude

Prompted by the question: *the hover feature seems to require Astro and Node, which means the site can't be simply hosted by GitHub — is there a third way between that complexity and hyperlinking everything?* The assessment below corrects the premise first (both halves are false), then locates where the complexity actually lives, and drafts the genuine third way in case the author still wants it.

---

## 1. Premise check — what is actually true today

Two load-bearing corrections, verified against the current tree:

1. **The hover feature does not require Astro or Node at runtime.** Hovers are a build-time bake: `remark-conlang.mjs` writes the card content into plain `data-card-title` / `data-card-body` HTML attributes, and a 98-line vanilla-JS script (`hovercard.js`, inlined into every page's `<head>`) plus 50 lines of CSS displays them. The built site in `site/dist/` is pure static HTML/CSS/JS — no server, no framework runtime, no hydration. With JS disabled, every hover trigger degrades to a working link.
2. **The site is already hosted by GitHub.** `.github/workflows/deploy-pages.yml` runs the Node build on GitHub's servers on every push to `main` and deploys `site/dist/` to GitHub Pages (`mattschinn.github.io/ref_grammar`). Node/npm are needed only at build time, and even then only in the cloud — deploying requires nothing locally beyond `git push`.

So the feared trade ("keep hovers" vs "simple GitHub hosting") does not exist. The real question is narrower: **is the build-time dependency on Astro + Starlight worth what it provides?**

## 2. Where the complexity actually lives

The site splits cleanly into two layers:

**Owned code (~2,000 lines, framework-independent).** The content compiler (`build-content.mjs`, `parse.mjs`, `examples-render.mjs`, `sync-previews.mjs`, `link-check.mjs`), the reference-resolver (`remark-conlang.mjs` — standard unified/remark plugin, not Astro-specific), the client scripts (`hovercard.js`, `diacritics.js`, `search-diacritics.js`), and the stylesheets. This is where all the conlang-specific value is: assembly, transclusion, §-reference resolution, hovercards, the typer. None of it depends on Astro APIs. Even `DiacriticTyper.astro` is plain HTML in an `.astro` wrapper.

**Framework (Astro + Starlight, ~460 npm packages).** Provides: the Markdown→HTML rendering host, the page shell and theme, sidebar navigation, **Pagefind full-text search**, light/dark mode, responsive layout, and asset handling. Costs: a large `node_modules` tree, periodic breaking upgrades (Astro majors roughly yearly), and the known build gotcha (clear `node_modules/.astro`). Coupling points are thin: one config file, one remark-plugin registration, one head-injection block, and 42 uses of Starlight's `--sl-*` CSS theme variables across the three stylesheets.

## 3. Options considered

### Option 0 — Status quo, premise corrected (zero work)
Keep everything. Recognize that hosting is already "simply GitHub" and Node is cloud-side. The only ongoing cost is dependency maintenance and needing `npm install` for *local* preview. **This is a legitimate answer** — the complexity that motivated the question is mostly imagined-at-runtime, real-only-at-build.

### Option A — Minimal owned generator (the genuine third way) ★ recommended if acting
Replace Astro/Starlight with a small hand-written generator, keeping every owned component:

- Keep `build-content.mjs` + `parse.mjs` + `sync-previews.mjs` + `link-check.mjs` unchanged.
- Render Markdown→HTML with the bare **unified** chain (`remark-parse` → `remark-rehype` → `rehype-stringify`) — the same engine Astro uses internally, and the one `remark-conlang.mjs` already targets. The plugin ports with zero changes.
- Hand-write one HTML shell template (~150 lines): header, sidebar (8 pages, hardcoded or trivially generated), footer, theme toggle.
- Keep full-text search by running **Pagefind as a standalone CLI** over the output (it is framework-agnostic; Starlight merely bundles it).
- Port `DiacriticTyper.astro` → an HTML partial; replace the 42 `--sl-*` CSS variables with ~10 owned custom properties (light/dark).
- The deploy workflow shrinks (no Astro cache quirks); output stays static; hovers unchanged.

Result: dependencies drop from ~460 packages to roughly 8–12 small, stable, single-purpose ones; every line of the site is then code the author owns and understands. Still Node at build time — but Node-the-runtime, not a framework to track.

### Option B — No-build, client-side rendering (rejected)
Docsify-style: serve raw Markdown + JSON, render in the browser. Rejected: it *moves* complexity from build time to runtime — every page view depends on JS, printing/no-JS/LLM-scraping degrade, the artifacts (`entries.json` etc.) still need generating somewhere, and the progressive-enhancement property of the current hovers is lost. Strictly worse than A.

### Option C — Commit built HTML, skip Actions (orthogonal tweak, rejected)
Build locally and commit `dist/` (or a `gh-pages` branch) so GitHub serves without a workflow. Rejected: adds a manual step and repo noise to remove a cloud step that costs nothing. Only worth revisiting if GitHub Actions minutes ever become a constraint.

## 4. Recommendation

**Default to Option 0.** The question's driving concern (runtime complexity, GitHub hostability) is already solved; the Astro dependency is real but paid rarely (upgrades) and mostly in the cloud. **Adopt Option A when the framework first bites** — a breaking Astro/Starlight upgrade, a fight with its theming, or any session where the framework obstructs rather than helps. The migration is well-bounded (the coupling audit in §2 is the scope) and loses no feature the site actually uses.

Decision needed from the author: ☐ stay on Option 0 · ☐ schedule Option A now · ☐ adopt the trigger-based default above.

## 5. Option A migration plan (dormant until triggered)

Ordered so the site stays shippable after every step.

- [ ] **S1. Freeze a feature inventory.** Snapshot the current `dist/` (pages, anchors, hover behavior, search, typer, fonts, dark mode) as the acceptance checklist. Run `link-check.mjs` and save its clean output as the baseline.
- [ ] **S2. Write the renderer.** New `scripts/render-site.mjs`: for each compiled page from `build-content.mjs`, run unified (`remark-parse` + `remark-gfm` if needed + `remark-conlang` + `remark-rehype` + `rehype-slug` + `rehype-stringify`) and pour into the shell template. Verify §-anchors match the slugs `parse.mjs` computes (both already use `github-slugger`).
- [ ] **S3. Write the shell.** One template: sidebar (Reference / Dictionary / Quick reference / Tools), head-inlined client scripts (same three files, same order — diacritics before search), fonts, favicon. Define the ~10 owned CSS custom properties and swap them for `--sl-*` in the three stylesheets. Add a small theme toggle (localStorage + `prefers-color-scheme`).
- [ ] **S4. Port the typer page.** `DiacriticTyper.astro` → HTML partial included by the template; `diacritic-typer.mdx` → a plain page stub.
- [ ] **S5. Restore search.** `npx pagefind --site dist` post-render; wire Pagefind's default UI into the shell; confirm `search-diacritics.js` still intercepts the input (it binds by selector — verify and adjust).
- [ ] **S6. Parity check against S1.** Every page, every anchor, hovers on all three ref classes (dict/gloss/example), typer, search-with-diacritics, dark mode, mobile width. Diff `link-check.mjs` output against baseline.
- [ ] **S7. Cut over.** Point `deploy-pages.yml` at the new build command; remove `astro`/`@astrojs/starlight` from `package.json`; delete `astro.config.mjs`, `content.config.ts`, `src/components/`; update `site/README.md` (currently still the Starlight starter README — worth replacing even under Option 0) and `CLAUDE.md`'s one-line description of `site/`.
- [ ] **S8. Register the change.** Note in `planning/` and memory; no reference-doc versioning needed (docs are untouched — the pipelines are read-only consumers).

Estimated scope: S2–S5 are the real work; the owned ~2,000 lines carry over untouched. No content, anchor scheme, or URL changes, so nothing downstream (PDF pipeline, cross-references, examples system) is affected.

## 6. Independent quick wins (worth doing under any option)

- [ ] Replace `site/README.md` (still the untouched Starlight starter file) with a short real description: what the build does, the two npm commands, and a pointer to this plan.
- [ ] The EB Garamond `<link>` to Google Fonts is the site's only external runtime dependency — self-host it next to Brill for full offline/CSP cleanliness.
