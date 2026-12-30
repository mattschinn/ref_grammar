# New steps for Chapter 1, round 7

What the player needs before the drafts in this folder can run. Three new step types, some new fields on old ones, three new beats. Everything else in the drafts works as it is.

| New | What it is for |
|---|---|
| `start-meet` | meet a sentence start: the same start with two ends, then the start alone |
| `start-name` | spell (or build from tiles) the start alone, its end already written |
| `scene` | a moment played through, the learner saying some of its lines |

A **start** is a verb frame (`"frame:end-up"`) or the words that open a phrase (`[in, a]`).

## The picture of a start (shared)

`start-meet`, `start-name` and a frame in `match` draw a start the same way, so its picture becomes familiar. One helper, given who, `holds`, `wants`, `by`:

| Start | Picture |
|---|---|
| going ahead with | empty hands; the ice cream they decided on in a thought bubble |
| got myself | the ice cream in hand, pleased |
| ended up with | one ice cream in hand, `accepting` face, a different one in the thought bubble |
| got me | the ice cream in hand, pleased; mom (`by`) right beside, smiling at them |
| in a | big, on plain paper, the cup or cone in the middle |

Uses `chosen()`, `wish()` and `thought()`; for "in a", `show()`. The four frames stand on `boardwalk`, "in a" on `plain`.

## `start-meet`

```yaml
- { type: start-meet, start: "frame:end-up", who: hotot, pics: ["cone:vanilla", "cone:mint"], wants: "cone:chocolate" }
- { type: start-meet, start: "frame:got-me", who: hare3, by: mama, pics: ["cone:vanilla", "cone:coconut"] }
- { type: start-meet, start: [in, a], who: giant, pics: ["cup:mint", "cone:mint"] }
```

1. The picture with the first ice cream. The bubble has the whole sentence; it is said.
2. When the voice is done, about a second later, the picture changes to the second ice cream. In the bubble **the start stays exactly where it is** and only the end changes. Said again.
3. The end fades to an empty line. The start stands alone, larger. Its own recording plays, if there is one.
4. Next. Clicking the bubble says the start again.

For `[in, a]`, a scoop falls into the empty cup (`plop`), then the same scoop onto an empty cone. Step 3 is silent: there is no recording of "in a", and none is asked for.

The learner only listens. Uses `paint`, `seen`, `speech`, `speak`, `voiceDone`, `act`, `plop`, `nextButton`. `sceneOf` treats the whole step as one scene.

**Build checks:** `who` is a child; two pics, each one flavor; frames: the pattern exists, the pics differ in flavor, all words exist; `end-up` needs `wants` with a flavor other than both pics; `got-me` needs `by`, a grown-up, and the pattern's `subject` word; `[in, a]`: one cup and one cone, `in-cup` and `in-cone` both open with exactly those words (`articleProblem()` helps).

## `start-name`

```yaml
- { type: start-name, start: "frame:got-me", who: dutch, by: mama2, pic: "cone:mint", mode: type }
- { type: start-name, start: [in, a], who: lop, pic: "cone:strawberry", mode: drag, options: [one, sprinkles] }
```

1. The picture. The bubble has a blank for each word of the start and the rest already written: `_____ benh`, *Baam* `_____` *benh*, `_____ _____` *hǫ*.
2. `type`: the typewriter asks for the start only. `drag`: one tile for each word of the start, plus the tiles in `options`, which are **wrong answers only** (unlike other steps, where the first option is the answer).
3. Right: the whole sentence, said in full, praise, a smile (no hop for `end-up`).

Uses `blanks`, `spell`, `fillByTiles`, `answered`. `blanks` needs a way to show some words already filled: `fill(i, …)` right after it is made.

**Build checks:** as `start-meet`, for one `pic`; `options` exist, and none is a word of the start.

## `scene`

```yaml
- { type: scene, moment: mix-wrong, asks: [ { line: 0, mode: drag, distractors: [mint, uu] }, { line: 1, mode: type } ] }
```

Plays like `present`: people walk on, beats happen, each line has its bubble and voice. When it reaches a line in `asks`:

1. The line's beats play as usual. If the line has `wants`, that ice cream shows in the speaker's thought bubble.
2. The speaker's bubble is empty and marked as the learner's (`is-you`). The line before stays dimmed.
3. The learner fills it. A single word: tiles from `options`, the answer first. A sentence: a tile for each of its words plus `distractors`, or typed.
4. Right: praise, the words, the voice, the speaker's gesture. The scene goes on by itself.

At the end, Next, then whoever has `exit` leaves. The first line may be asked; then nothing is said together (two people saying the same word normally do).

Simplest build: `present` with a list of asks, so `present` is `scene` with none. `modeOf` can't be fixed for the step: set the page layout (`data-mode`) when an ask opens and back to `look` after it. `counterPeople` and `sceneOf` treat it as `present`.

**Build checks:** the moment and each `line` exist, no line twice; a single-word line has `options` with the answer first, if `mode: drag`; a sentence has no `options`; all ids exist.

## New fields on old steps

**`match` items: `say: "frame:…"`, `wants`, `by`.** The tile is the start alone (*Rimmase*), never the sentence. The picture is the shared one. When right, the bubble completes itself to the whole sentence (*Rimmase benh*) and says it. Someone with `by` takes the room of two: mom beside them, at size 1 instead of 1.25. Check: a `frame:` item has `holds`, or `wants` for going ahead with; no two items with the same `say`.

**`tell`: `by`.** *Baam rímmii …* instead of *Rimmase …*. Mom stands in the aisle at the head of the section's line, looking at whoever speaks; she counts as one more place in `spotsFor`. Everyone in the section has the same `by`. Check: a grown-up, `got-me` pattern, no `wanted`.

**`tell` and `chain` with something wrong:** the sentence, its tiles and its recordings come from `endedUpWith()` (`lesson-parts/sentence-match.ts`), which names only what went wrong. Check with `outcomeProblem()`. Both orders of "in a cup" and "with sprinkles" are right everywhere, `build` included: `acceptedOrders()`.

**Moment lines:**
- `wants: <ice cream>`: shown in the speaker's thought bubble while they say the line; in a moment with a `decide` beat, only after the "!".
- A sentence may mix words and one frame: `[iip, "frame:end-up", chocolate]`, `[uu, mom, "frame:got-me", mint]`. This nearly works now; the new part is that *Baam* and the frame are one recording.

**A bunny's `at` in a moment at the counter.** If everyone but the keeper has an `at`, no line is added behind them (`crowd()`). Otherwise the next child of the section would stand half in the picture beside the family.

## New beats

| Beat | What happens | Stage |
|---|---|---|
| `{ do: go, who, to, look }` | walks to `to` and stands there; stays there for later lines | `stroll` |
| `{ do: hand, who, to }` | gives what they hold to `to`, who then holds it | `handOver` |
| `{ do: swap, who, with, by }` | the two change ice creams, `by` helping | `swap` |
| `{ do: serve, …, wrong: true }` | served, but taken aback: `surprised`, a low sound, no "glee" | `paint`, as in `serve()` |

`hand` takes `wrong: true` as well. After any `serve` the keeper's hands are empty, also when he was holding the ice cream out in an earlier line: today `actorsAt` would leave him holding it.

`actorsAt` has to add these up too, so that Skip and Back land on the right picture: `go` changes `at`; `hand` and `swap` change who `holds` what. After each, pass `states()` on to the next `paint`.

**Build checks:** everyone named is in the moment; whoever hands over or swaps holds something by then; hand-overs are 90 to 140 apart.

## A new frame: `got-me`

```yaml
got-me:
  form: "rímmii"
  subject: mom      # the word said before it: "Baam rímmii benh"
  gloss: "got me …"
```

- `Frame`, `FRAMES`, `FRAME_FACES`, the schema's `frame` list, `CLIP_PREFIX`: `mom-got` (so `mom-got-mint`).
- `sentenceTokens` puts the subject's form first, as a tile of its own.
- Bubble icon: the pair drawn for `get` now (a big face and a small one). The speaker's face: `content`, as for got myself. **Both are stand-ins for the author to judge.**
- `prepare()` lets a sentence end in a frame only before a flavor; that stays true here.

## Lesson 2 has `patterns:` now

It used `pattern:`. Order steps should read `data.pattern ?? { ...data.patterns['go-ahead'], frame: 'go-ahead' }`. The old key can then go.

## Recordings by name

| File | Says |
|---|---|
| `pattern`, `got`, `ended`, `got-me` | the starts alone |
| `mom-got-<flavor>` | *Baam rímmii …* |
| `ask-chocolate`, `ask-strawberry` (moose) | the keeper's offer |
| `ended-one-scoop`, `ended-cup`, `ended-cone` | in one go |

A start with no recording of its own is silent in step 3 of `start-meet`. `lessonKeys` and `spokenPairs` in `picture-lessons.ts`, and `spoken_pairs` in `tools/audio-voice.py`, need all of these.

## No longer used

The `give` step, the `get` frame and the `runs` field lose their last user when mom's lesson (now lesson 6) changes. Delete `give` and `runs`; keep the frame (decided 2026-12-29).
