---
name: word-images
description: Fetch, vet, and manage the word photos behind the site's /explore/ wander — add CC-licensed stock placeholders via tools/fetch-word-images.ps1, replace them with the author's own art, and audit the image manifest. Use when the user says "let's add word images," "fetch photos for words," "replace a word image with my own," or "check the image manifest."
---

# Word Images

A procedure for managing the pictures that power `/explore/` (the wander feed and
the domain picture grids). Three workflows: **A** — add stock placeholders,
**B** — replace stock with the author's own art, **C** — audit the manifest.

This skill does **not** edit any canonical doc. The dictionary never mentions
images; the manifest points at headwords from outside, and the canon stays clean.

---

## The data chain (read this first)

```
docs/dictionary/dictionary.md          ### headword   (canon — never edited here)
        │  site/scripts/parse.mjs → site/src/generated/entries.json
        ▼
site/src/data/word-images.json         manifest, keyed by EXACT headword string
        │  { file, title, creator, creatorUrl, license, licenseUrl, source, provider }
        ▼
site/public/img/words/<file>.jpg       the pixels (900px square JPEG for stock)
        │  joined at build time in site/src/lib/explore.ts (IMAGES[e.headword])
        ▼
/explore/ panes + /explore/[domain]/ grid cells (credit renders under the photo)
```

Three load-bearing facts:

1. **The manifest key is the exact headword string, diacritics included** (`bąeą́`,
   not `baeu`). A typo in the key silently orphans the image — no build error.
2. **The join is silent.** Renaming a headword in `dictionary.md` detaches its
   photo without complaint. Run Workflow C after any headword rename.
3. **The payload is build-time.** Manifest or image changes only show after
   `npm --prefix site run build` (or a dev-server restart).

Related but separate keys: word audio joins on the entry's **slug**
(`public/audio/words/<slug>.mp3`), examples on **E-IDs** — not this skill's job.

---

## License rules (non-negotiable)

- Only **CC0 / Public Domain Mark / CC BY / CC BY-SA**. Never NC, never ND —
  center-cropping is a derivative work, so ND is off-limits, and the site must
  not depend on a non-commercial ceiling.
- The fetch script already filters for this (`license=cc0,pdm,by,by-sa` in the
  API call). Do not loosen that filter, and do not hand-add images from sources
  whose license you have not verified.
- Attribution is stored in the manifest and rendered under each photo. Keep the
  manifest committed; it *is* the license compliance record.

---

## Workflow A: add stock photos for words

1. **Pick the words.** Candidates: imaged-less entries in photogenic domains
   (produce, food, kitchen, nature, places, travel…). Abstract domains
   (hedges, little-words, talking, feelings) are photo-poor **by design** — their
   typographic poster cards carry them; don't force a literal photo onto a
   discourse particle.

2. **Write the queries** in `tools/word-image-queries.json`:

   ```json
   "bąeą́": { "file": "banana", "q": "ripe yellow bananas bunch" }
   ```

   - Key = exact headword from `dictionary.md` (copy-paste it; don't retype
     diacritics).
   - `file` = a plain-English slug; becomes `img/words/<file>.jpg`.
   - `q` = the craft step. Translate the word's **definition** into concrete,
     photographable terms. Tactics that worked: name the physical object plus a
     qualifier ("ripe yellow bananas bunch"); for times/weather name the visible
     sky ("dusk evening sky orange horizon"); avoid bare abstract nouns —
     "evening" returned a Target storefront, "trophy" a motorcycle.

3. **Run the fetch** — use the **PowerShell tool**, not Bash (execution policy
   blocks `.ps1` from Bash):

   ```
   powershell -File tools/fetch-word-images.ps1
   ```

   It is idempotent: headwords already in the manifest are skipped, so reruns
   only fetch the missing. It sleeps 4s per request (anonymous rate limit) —
   budget ~5s per new word. Failures are listed at the end.

4. **Eyeball EVERY new image. This step is mandatory and cannot be skipped.**
   Open each new file in `site/public/img/words/` with the Read tool and check:
   - subject actually depicts the **definition** (not just the query words);
   - no identifiable people (faces prominent enough to recognize);
   - no watermarks, overlaid text, brand packaging, or logos;
   - survives the square center-crop (subject not amputated at the edges);
   - not junk quality (blur, heavy compression, meme-style renders).

   Historical hit rate: roughly 1 in 7 first results fails this. Assume some will.

5. **Fix loop** for each failure: delete that headword's entry from the
   manifest (`site/src/data/word-images.json`), sharpen its `q`, rerun step 3
   (only the deleted word refetches), re-vet. After two failed retries, **drop
   the word**: remove its manifest entry *and* its query line, and delete the
   image file — the typographic poster card is the graceful fallback. Precedent:
   *rékwıì* (trophy) was dropped when the only usable hit featured an
   identifiable person.

6. **Rebuild and verify:** `npm --prefix site run build`, then spot-check that
   the new words render on `/explore/` (each new image file should appear under
   `dist/img/words/`).

---

## Workflow B: replace a stock photo with the author's own art

The migration path from stock placeholders to hand-made assets, one word at a
time. No code changes needed.

1. **Swap the pixels.** Either overwrite the existing file at the manifest's
   `file` path, or drop a new file (any name; `.png`/`.svg` fine — it's just a
   path) into `site/public/img/words/` and point `file` at it. Square-ish is
   ideal but not required: the CSS crops with `aspect-ratio: 1` +
   `object-fit: cover`.

2. **Edit that word's manifest entry:**
   - `"creator": ""` → the credit line disappears (it only renders when
     `creator` is non-empty). Or put the author's name there for a
     "photo: …" credit.
   - Set `"provider": "own"` — the grep-able marker distinguishing hand-made
     assets from stock.
   - Clear or repurpose `title`/`source`/`license*` as the author prefers;
     nothing else reads them once `creator` is empty.

3. **Keep the manifest key.** That is what stops the fetch script from ever
   re-downloading a stock photo over the author's art. Also delete the word's
   line from `tools/word-image-queries.json` — belt-and-braces marker that it is
   no longer stock-sourced.

4. **Rebuild** to see it (`npm --prefix site run build`).

Style note: the author's established hand-made look is the lessons' flat-SVG
scene style (paper `#f2e7d5`, wood `#8d5a3b`, teal `#5f9ea0`, ink `#3d3a44` —
see `site/public/img/home/*.svg`). If asked to draft own-art candidates, start
there.

---

## Workflow C: audit the manifest (orphans + strays)

Run after headword renames in the dictionary, or when things look off.
`entries.json` must be fresh — a site build (or `node site/scripts/build-content.mjs`)
regenerates it. From the repo root:

```
node -e "const m=require('./site/src/data/word-images.json'),e=new Set(Object.values(require('./site/src/generated/entries.json')).map(x=>x.headword)),fs=require('fs');const orphans=Object.keys(m).filter(k=>!e.has(k));const missing=Object.entries(m).filter(([k,v])=>!fs.existsSync('./site/public/'+v.file)).map(([k])=>k);console.log('manifest keys with no dictionary entry:',orphans);console.log('manifest entries whose image file is missing:',missing)"
```

- **Orphan** (manifest key with no entry): usually a headword rename or a typo'd
  key. Fix the key to match the current headword; don't delete the image.
- **Missing file**: restore the file or remove the manifest entry.
- Also compare `word-image-queries.json` keys against the manifest after a
  fetch: a query key absent from the manifest is a fetch that never succeeded.

Surface findings to the user; don't silently delete anything.

---

## What this skill does NOT do

- It does **not** edit `dictionary.md` or any reference doc. If a word needs a
  Domains change so it surfaces in a grid, route that to the dictionary-editing
  workflow.
- It does **not** loosen the license filter or add images of unverified license.
- It does **not** skip the visual vetting pass — not even for "obviously safe"
  queries. Every fetched image gets eyeballed before the work is called done.
- It does **not** commit to git; leave commits to the user.

---

## Gotchas

- Run the fetch via the **PowerShell tool** (`powershell -File …`); Bash trips
  the execution policy.
- The manifest is written **UTF-8 without BOM**, sorted by headword. Hand-edits
  must preserve that (the fetch script re-normalizes on its next run).
- Pexels blocks scripted access (403) — that's why Openverse. Don't burn time
  retrying Pexels.
- Image URLs in the site are `base + file` with base `/ref_grammar/` — the
  manifest's `file` field stays base-less (`img/words/…`).
