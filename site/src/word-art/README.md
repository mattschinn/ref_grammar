# word-art — hand-drawn pictures for the picture dictionary

The `/explore/` picture dictionary shows each word with a drawing in **graphite outline and watercolour wash**, replacing the stock photos. A drawing here is **code, not a bitmap**. It is a function that makes ordinary Canvas 2D calls. The vendored character lab's pencil (`../vendor/characters/lib/pencil.js`) and wash (`wash.js`) replay it in the browser as pencil lines on paper with live watercolour. Because a drawing is code, it can move: it can loop gently while idle and play a short action when tapped.

## Layout

| Path | What it holds | Who edits |
|---|---|---|
| `kit.js` | Palette `PAL`, `INK`, painted-shape helpers, pencil marks, the cast's animal heads | foundation only |
| `motifs/*.js` | Reusable props (`tableware.js`: mug, saucer, steam, plate; one file per theme for its own props) | the theme that owns the file |
| `words/<theme>.js` | The drawings, `{ id: def }`, one file per theme | the theme's author |
| `index.js` | Registry: merges the themes and maps slug → drawing ids | foundation only |
| `runtime.js` | Browser: `mountArt(host, id)`, frame cache, idle loop, tap-to-play | foundation only |
| `sheet.html` | Dev bench: every drawing, live or as filmstrips | — |

Tools (run from `site/`):

- `node scripts/word-art-shot.mjs --ids a,b --out x.png` writes a PNG filmstrip of every idle and tap frame (headless Edge with SwiftShader WebGL). Other forms: `--theme food`, `--size 300`, `--grid`. It prints page errors and exits 1 if a drawing threw.
- `node scripts/word-art-shot.mjs --serve` serves the bench. Open `http://localhost:<port>/word-art/sheet.html` (also `?theme=food`, `?ids=…`, `?strip=1`).
- `node scripts/word-art-check.mjs` checks every def against the dictionary (slugs exist, fields are sane) and reports coverage.

## A drawing (`def`)

```js
coffee: {
  slug: "bǫöiió",            // dictionary slug (src/generated/entries.json); an array if one picture serves several entries
  sense: 1,                  // optional: order among several drawings of one slug (senses, readings)
  en: "coffee",              // the English sense this picture shows (shown on the bench)
  alt: "a steaming mug of coffee on a saucer",   // accessible description
  idle: { frames: 4, fps: 5 },                    // optional loop; or hold: [secs per frame]; default 1 frame (still, boil only)
  tap:  { frames: 8, fps: 8 },                    // optional one-shot action on click/tap/Enter
  shadow: [200, 350, 120, 14],                    // optional soft floor shadow [cx, cy, rx, ry, strength]
  draw(c, s) { … },          // s = { anim: "idle"|"tap", f (frame index), n (frame count), t = f/n }
}
```

`draw` must be **pure**. The same `(anim, f)` must always give the same drawing, because frames are cached. Use `rng(seed)` from the kit, never `Math.random`.

## The canvas: 400 × 400 units, y down

- The picture is square. Keep everything inside about 24…376 on both axes, since the wash bleeds a few units. A grounded object stands around y 330–350.
- Fill the frame. The subject should span roughly 220–330 units. These are picture cards: no tiny objects floating in empty paper.
- Paint back to front. Every painted shape erases the pencil lines beneath it, which is how overlaps read.

## How the pencil reads your calls (load-bearing)

1. **Light/mid fill → watercolour + pencil outline.** Use `shape`, `blob`, `ellipse`, `circle`, `rrect`, `poly`.
2. **Set a `part` name per object** (the helpers take one). Paint texture is pinned to the part, so **keep part names stable across frames** or the wash will jump. Consecutive fills of the same colour and part merge into one outline, with no seam. Give separate objects separate names.
3. **Fat light stroke → washed capsule with outline** (`tube`): straws, handles, stems, steam, limbs, ropes.
4. **Dark colour (lightness < 33, e.g. `INK`) → graphite.** Strokes become pencil lines (`ink`, `inkLine`, `hatch`, `burst`, `scribble`). Fills become solid graphite (`inkDot`). Use these for details, creases, eyes, motion lines and texture. Hatching is the pencil's shading.
5. **Pale glaze, no outline** (`glaze`, alpha 0.2–0.6): shadows, glows, puddles, blush, a tint across something.
6. **Lightness > 90 is RESERVED WHITE** (`PAL.white`, `PAL.paper`). The wash lifts paint there and the outline is kept: use it for porcelain, snow and highlights. A colour that should read pale-but-tinted must stay ≤ 90. All other `PAL` colours are safe. If you mix your own hex, keep `(max + min channel) / 5.1` between 34 and 90.
7. **No text.** `fillText` doesn't exist in the recorder. Writing is `scribble`, numbers are drawn shapes, and signs carry pictograms. Avoid the exact colour `#6A655F` (the pupil highlight).
8. **The cast**: `head(c, x, y, "Bun", { hR, expression, psi, tilt, gazeX, blink })` draws one of the site's animal heads: Mabel (cat), Bun (bunny), Pip (round ears), Biscuit (floppy ears), Ollie (no ears). Expressions: `neutral`, `content`, `resolute` (raised brows, glint), `resigned` (flat eyes), `pondering` (lidded, skew mouth), `beaming` (pip eyes, deep round smile). For other feelings, draw a head and add your own marks over it: brows, sweat drops, tear, cheeks puffed, motion ticks. Bodies: `motifs/cast.js` has `bust(c, x, y, who, o)` (head + chubby torso; returns shoulder points and skin colour), `arm(c, sx, sy, pts, o)` (sleeve tube + mitten hand) and `mitt()`. People-words use the cast, not realistic humans.

## Style

- **Picture-book, warm, simple.** One clear subject, chunky friendly shapes, a little hand-drawn wobble (`wobblyRing`, slightly irregular curves rather than perfect geometry). Add a few graphite details: speckles, creases, a highlight edge. Don't over-render.
- A restrained palette per picture: 2–4 washes and paper. No backgrounds or boxes behind the subject. At most a ground glaze or a small context prop.
- **Make the meaning unmistakable.** A picture-dictionary card must read at thumbnail size. For abstract words, pick a concrete scene that only that word fits (e.g. *later* is a clock with a forward-arrow and a waiting bench), or skip it.

## Animation

Idle loops are subtle and slow: steam rising, a leaf swaying, a blink, rain falling, a wing flap. Use 2–6 held frames at 3–6 fps, or `hold` times for "sit still, then fidget". There is no tweening, because held drawings are the house look. The line boil is added by the runtime, so a single-frame drawing still breathes. Tap actions are short (4–10 frames) and show the word *happening*: the egg cracks, the car drives off, the toast pops. The last tap frame should flow back into idle frame 0. Moving parts keep their `part` names. Loops must loop cleanly (frame n−1 → frame 0).
