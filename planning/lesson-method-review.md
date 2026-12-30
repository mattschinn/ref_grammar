# How the lessons get made, and what to make routine

*2026-12-29. From twelve lesson sessions (Nov 22 to Dec 29) and the helpers they started, plus the plan, drafts, lesson files and their history. The first session, November 16, is no longer on disk; its sketch is.*

## What happens now

1. **You sketch** the words, the scene and the order of exercises.
2. **Claude builds it in one go**: yaml, new player features, art, a cover. Missing forms are guessed and marked.
3. **Claude checks it** in a hidden browser, mostly by looking at screenshots.
4. **You play it** and send a long list of notes. Back to 2.
5. **You record**; Claude cuts the takes; you pick by ear.

Building is fast. Lessons 3 to 5 took about half an hour on December 27, and "get them" took about nine minutes on December 29. **The rounds of notes are where the effort goes.** Lesson 2 has been committed in five versions, and this is the seventh round on the chapter.

**Where Claude's time went**, helpers included. These are sums, and some of it ran side by side:

| | Times | Minutes |
|---|---|---|
| Thinking and writing | | 368 |
| Running the lesson in a browser | 384 | 192 |
| Other commands (searching, scripts, edits) | 775 | 135 |
| Looking at pictures | 488 | 116 |
| Audio tools | 113 | 46 |
| Builds | 58 | 20 |

## What you had to say more than once

| Your note | When | Could a script catch it? |
|---|---|---|
| Introduce, then test | Dec 27: "introduce all the flavors, then test them all." Dec 29, four separate notes: "all words need to be introduced first" | **Yes.** It finds all four verb frames |
| Exact spellings and marks | Nov 22, Dec 27 (twice), Dec 29 (twice). "Ended up with" went *Enniip ṙith* (Claude's guess), *Ennirpth*, *Enrpth* | **Yes**, once a form is settled in one place |
| No English, few words | Nov 16, Dec 26: "at a very minimum"; Dec 27: "Remove any english instructions" | Partly, by reading the page's visible text |
| Don't give the answer away | Dec 26: the cone "actually gives it away"; Dec 27: "don't show the actual text" | Partly |
| Things must happen for a reason | Dec 27: a bunny "somehow just gets a bunch of ice cream"; Dec 29: they walk right "rather than going into" the shop | No. Needs someone who hasn't seen the plan |
| Faces | Dec 24: "empty souls"; Dec 27: "don't use empty eyes"; Dec 29: "looks kinda angry" | No |
| Walk faster | Dec 27 (twice in one message), Dec 29: "maybe 30% faster" | No. It is a feel |
| Fill the screen; forgiving drops | Nov 22, Dec 27 | Partly |

Some repeats were you changing your mind after trying something, which is healthy: spelling has been a letter board, letter tiles, bare letters and now a typewriter.

## What was done by hand

- **Copying spellings.** Each lesson file carries its own copy of every form. Vanilla is written in six files. Today's eight changed spellings mean 24 edits in the lessons alone.
- **Playing the lessons.** At least four sessions wrote their own throwaway program to do it. None was kept.
- **Working out what to record.** The list was rebuilt from reading the lessons.
- **One rule in two places.** Which character needs which recording is written once for the site and again for the audio tool, with a note to change both.

**Choosing takes should stay by hand.** Your pick matched the suggested take in 48 of 73 lines for the children, and in only 7 of 23 for the longer second batch.

## Recommendations, most valuable first

1. **Agree on a one-page outline before anything is built** *(skill, done)*. Slide by slide: who, what is said, what the learner does, and the form questions. "Get them" was built from your sketch and redesigned the same day over its form and situation. An outline would have shown both.
2. **Settle each form in one place** *(checker, done)*. That place is `planning/lesson-forms.md`. A correction like *rimii* to *rimmii* changes one row; the checker then lists every place the old spelling survives, and every recording read from it. The table needs one lasting column, "Earlier spellings".
3. **Run the checker before you see a lesson** *(script, done)*. It takes a second and covers teaching order, forms, dictionary, turns and recordings.
4. **Have lesson files point to forms instead of copying them** *(script, to build)*. One word list per chapter, read when the site builds. Then a correction needs no lesson edits.
5. **Keep one play-through program** *(script, to build)*. It plays a lesson right and wrong, at two sizes, and saves one sheet of pictures. This attacks the biggest cost after thinking, and could also flag English on screen.
6. **Have a fresh helper test each lesson** *(skill, brief written)*. It guesses each word's meaning from the pictures before reading the plan. This is the best stand-in for a new learner, and the only one here that could catch the "why did that happen?" notes.
7. **Work out recordings in one place** *(script, to build)*, shared by the site and the audio tool.

**Leave to you:** the forms, which frame fits a scene, the takes and voices, and whether a scene has heart.
