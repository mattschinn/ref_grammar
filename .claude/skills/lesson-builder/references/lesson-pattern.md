# The pattern, slide by slide

The schema is `site/src/content.config.ts`; what each step teaches is `scripts/step-types.mjs`. Read those for fields. This file says which step does which job.

| Stage | For a word | For a verb frame |
|---|---|---|
| Introduce alone | `word-meet`, `flavor-meet`, or a one-word line in a `present` scene | a `present` scene that shows its meaning, then `start-meet`: the same start with two ends, then the start alone |
| Pick it | `match`; `word-name`, `flavor-name` or `bubble` with `mode: drag` | `match` with `say: "frame:…"`, against another frame with the same ice cream |
| Spell it | the same steps with `mode: type` | `start-name` with `mode: type` |
| Simple sentences | `build`, `order-listen`, `order-say`, `judge` | `tell`: `drag`, then `type` (with `by`, "mom got me") |
| Many scenes | `scene`: a moment played through, the learner saying some lines | `chain`, or `scene` |

`start-meet`, `start-name` and `scene` are described in `planning/chapter-1-draft/new-steps.md`; lessons 1, 2, 3, 5 and 6 of Chapter 1 use them.

## How long

Count the slides in the checker's heading: about 16 to 27. A new version should not grow without a reason. **Over 8 new items, propose a split to the author**, with the cut placed where both halves can end on whole visits. To shorten, let one `match` of three replace three single questions, and drop slides that ask again what was just asked.

**What counts as an item:** each word, set phrase and verb frame the checker lists under "New". A small word that is written apart (*a* in *enhhií a rhip*) is a word of its own: give it an id and count it, and teach it with the words around it (`start-meet` with `start: [in, a]`), since it has no picture. The parts of a phrase learned whole (*ei esquúp* "one scoop") are not counted; the checker's "no panel of its own" is then fine, with a reason in the yaml.

## Introducing a frame

Show the situation, then the sentence, then the frame alone.

- **Going ahead with:** someone thinks, decides, orders.
- **Got myself:** they wanted it and now they have it.
- **Ended up with:** the shopkeeper offers X, the customer says no, Y, and gets X anyway.
- **Got me:** the child says what they want away from the counter; mom orders it and brings it back; "mom got me X."

## Sections

- One section, one kind of task. New words may each run introduce, pick, spell before sentences begin.
- Introduce a small set together, then test the whole set (all five flavors, then the tests).
- Each child has one turn per section. X questions means X customers in line from the start. **The checker sees this only at the counter and in the aisle** (orders, `tell`, `judge`, `chain`). In `present`, `bubble`, `scene`, `match` and the word steps, check it by reading: a child may come back only as part of one continuous scene, or one growing cone.
- Many-scene exercises come last. A mini-game has no new words.
- Vary the cast between lessons, and the options between questions, so position never gives the answer.
- When two orders of the same sentence are right ("in a cup with sprinkles", "with sprinkles in a cup"), accept both.

## Outline to show the author

| # | Who, where | What we see | Said | Learner does | New |
|---|---|---|---|---|---|
| 1 | hare, plain paper | holds an empty cup | *rhip* | listens | cup |

Under it: the goal in one sentence, new words and frames (count them), known words reused, and form questions.

## Playing it through

From `site/`, `node scripts/play-lessons.mjs [c1-l4 …]` plays lessons in a headless browser by answering every step, two lessons at a time, on a server of its own; all of them take about three minutes. It fails on a console error, a step that doesn't finish, a bubble off the picture, or a typewriter over the speaker.

- `--wrong` answers wrongly first, `--phone` is a phone, `--step 12-15` plays only those steps.
- `--shots <folder>` saves a picture of every step. Look at them: the script can't tell whether a scene reads.
- A new step type that asks something must say what it waits for with `ask()` (`picture-engine.ts`), or the script waits in vain. `fillByTiles` and the typewriter already do.
- It reads the lesson files fresh each time. The author's own dev server is left alone.
