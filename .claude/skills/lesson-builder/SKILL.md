---
name: lesson-builder
description: Plan, build, revise and check the site's picture lessons (the ice cream shop and later chapters), from the author's sketch through settled forms, lesson yaml, art and recordings to a played-through lesson. Use whenever the user sketches or asks for a lesson or chapter, says "let's build a lesson," "harden this lesson," "add a word to the lesson," "what do we still need to record," or "check the lessons," sends notes from playing one, or corrects the spelling of a lesson word.
---

# Lesson Builder

A procedure for the picture lessons in `site/src/content/picture-lessons/`. Three workflows: **A**, build a lesson from a sketch; **B**, revise from the author's notes; **C**, carry a corrected form through. All three end with the checker.

The author is the language's only speaker. Forms, translations, how a take sounds and whether a scene reads are the author's to judge. The rest should reach them already checked.

## What makes a good lesson

- **One goal**, sayable as "now you can ___ here."
- **The feature leads.** The setting only makes it easy to see. No plot, no running story.
- **No English on screen.** If the picture needs a caption, change the picture. English lives only in screen-reader labels.
- **At most 8 new words and frames**, about 6 is better. Over 8, propose a split to the author. Keep it one short sitting (`references/lesson-pattern.md`, "How long"). A lesson with a new frame uses mostly known words. A fixed phrase counts as one.
- **Meaning comes from context.** "Ended up with" makes sense only after we see someone want one thing and get another.

### The author's pattern

Every new word **and every verb frame** goes through these in order:

1. **Introduce** it alone, with its picture and sound.
2. **Link** picture and form: the learner picks it.
3. **Test it against other words**, all already introduced.
4. **Spell** it, by itself.
5. **Simple sentences**: tiles first, then typed.
6. **Many-scene sentences**: order, receive, say how it went.

**Nothing is tested, or used as a wrong answer, before it is introduced.** This is the rule most often broken, and frames are where it breaks. A small word inside a phrase ("in a" in "in a cup") needs its own panel too. `references/lesson-pattern.md` has the slide-by-slide shape and the step types.

## Checker

```
node .claude/skills/lesson-builder/scripts/check-lessons.mjs [--lesson c1-l4]
```

About a second, reads only. **FIX** breaks a rule. **LOOK AT** may be intended: keep it only with a reason in the yaml. **NOTE** is information. It exits 2 on a step type it doesn't know: describe the type in `scripts/step-types.mjs`, the one table of what each step teaches, asks and plays.

It can't tell whether a scene reads, a pause drags or a form is right, and it checks "one turn each" only at the counter and in the aisle. `--dir <folder>` checks drafts kept outside the site.

## Workflow A: from sketch to lesson

1. **Read** the sketch, `planning/lessons-plan.md` (the chapter's latest sections), the previous lesson's yaml, and `references/author-rules.md`. Save the sketch in `drafts/`.
2. **Forms.** List every word and sentence. Look each up in `planning/lesson-forms.md`, then the dictionary and grammar. Never invent a form quietly: a missing one gets your best guess marked **ask**, and `draft:` in the yaml.
3. **Outline, and stop.** Show the author one table: slide, who is there, what is said, what the learner does. Put the form questions under it. This costs minutes; the "get them" lesson skipped it, was built in one go, and was redesigned the same day.
4. **Yaml**, once the outline is agreed. Copy forms from `lesson-forms.md`. Run the checker until no FIX is left.
5. **Art**, only what the outline needs. The character lab is copied from, never edited. Rebuild the cover.
6. **Audio.** `--recordings` prints the reading list; settle open spellings first. Then `planning/audio-pipeline-plan.md`: cut, let the author pick takes by ear, publish, and run `--note-recorded <file,file>` so a later respelling is noticed.
7. **Play it** in a headless browser, start to finish, with wrong answers and at phone width. Look at a picture of every slide against `references/author-rules.md`.
8. **Report** where to see it, what is silent, and what the author must decide. Commit only when asked.

If the author says to build straight through, skip the stop in step 3 but still put the outline in the report.

## Workflow B: revising from notes

1. Number the notes and keep the author's words. Sort them: forms, order of teaching, scene, look, sound, site.
2. Do forms first; the others depend on them.
3. If a note repeats an entry in `references/author-rules.md`, fix it in **every** lesson, and ask whether the checker could catch it. If it is a new general rule, add it there.
4. Apply, check, play the changed slides, and answer note by note.

## Workflow C: a corrected form

Forms take time to harden, so corrections are normal and must be cheap. **`planning/lesson-forms.md` is the one place a lesson form is settled**; everything else copies it.

1. Change its row: the new spelling under **Settled form**, the old one added to the older-spellings column (separate several with commas). Never just overwrite: the old spelling is how the checker finds leftovers.
2. `check-lessons.mjs --where <old form>` lists every use in the docs, paradigms, lessons and site code.
3. Change each. Dictionary entries go through `dictionary-updater`, grammar through `ref-grammar-section-draft-and-integrate`. Dated change notes keep the old spelling. Look for relatives: a changed *got me* may bear on the whole row of the paradigm.
4. Run the checker. "Old spellings still in use" should be empty, and "Recorded under an older spelling" names the takes to hear again. Ask the author whether the sound changed or only the spelling.

Copy a ruling letter for letter. If a rule predicts a mark the author didn't write, ask; don't add it as settled.

## Subagents

One lesson, or a short list of notes, is quicker without them. Hand out parts when several can run side by side: art, player code, forms, an independent play-through. Settle the forms and outline first. Give each agent its own files. Briefs are in `references/briefs.md`.

## Always ask the author

- Any form, translation or stress not already settled, and any clash between lesson and dictionary.
- Which takes and voices to use.
- Which frame fits a scene, when more than one could.
- Anything that changes the pattern or the order of lessons.

Gather these into one list, each with your recommendation, instead of asking one at a time.
