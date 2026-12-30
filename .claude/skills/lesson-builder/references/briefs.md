# Briefs for subagents

Every brief says: read `CLAUDE.md` and the round's brief; which files are yours, and that others are working beside you; no git command that rewrites the tree; don't commit; don't stop the author's dev server; take forms only from `planning/lesson-forms.md`; list what the author must decide; how to verify; report in under 400 words.

If two agents need the same file, it passes from one to the next. Say who goes first.

**Forms** (first, alone). Owns `planning/lesson-forms.md`, then dictionary and grammar.
> Fill the table for these words: [list]. Look in the dictionary, `verbal-system.md` and the author's notes. Mark guesses and conflicts **ask** with one plain question each. Don't add marks to a form the author gave; ask.

**Lesson content.** Owns the lesson yaml.
> Turn this agreed outline into yaml: [outline]. Follow `references/lesson-pattern.md`. Done when `check-lessons.mjs --lesson <id>` shows no FIX and every LOOK AT is explained.

**Art and stage.** Owns `site/src/lib/stage/**`.
> These slides need: [who, pose, prop, background]. Never edit the vendored characters. Look at a picture of each before saying it is done.

**Player.** Owns `site/src/lib/picture-engine.ts` and the schema.
> Add this step: [what the learner sees, does, hears; right and wrong]. Update the schema, the build check, `tools/audio-voice.py` and `.claude/skills/lesson-builder/scripts/step-types.mjs` together.

**Tester** (someone who didn't build it; changes nothing).
> Play lesson [id] start to finish in a headless browser, once right and once with mistakes, at laptop and phone width. Compare every slide with `references/author-rules.md` and the outline. For each problem: slide number, picture, what a first-time learner would think. Don't read the yaml first: say what you think each new word means from the pictures, then check.
