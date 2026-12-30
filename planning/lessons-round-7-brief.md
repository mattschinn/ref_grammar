# Lessons, round 7: author's notes, rulings, and who does what (2026-12-29)

One shared brief for everyone working on this round. The author's notes are condensed; the numbers are the author's.

## Working rules

- The tree has a lot of **uncommitted work by the author**. Never run git commands that rewrite the working tree (checkout, restore, stash, reset, clean). Don't commit. A backup from before this round exists.
- Edit **only the files you own** (table below). If you need a change elsewhere, say so in your report.
- `site/src/content/docs/` and `site/src/generated/` are generated from `docs/`; never hand-edit them.
- `site/src/vendor/characters/` is copied from the lab (`C:\Users\schin\Documents\scratch-explore-characters`); never edit either. Site-side changes go in `site/src/lib/stage/` (`lab-extras.ts`, `cast.ts`).
- The author's dev server is at `http://localhost:4321/ref_grammar/`. Use it to look; never stop or restart it. If you must have your own, use another port and stop it afterwards. **Don't run the full site build**; the coordinator does that at the end.
- Look at your work in a headless browser before you call it done (`site/scripts/stage-shot.mjs` shows how). One browser at a time. Keep check scripts to about a minute, and split slow checks so independent parts run together.
- Follow `CLAUDE.md`. Use the project skills where they apply.
- No English on screen inside a lesson. Labels for screen readers stay in English.
- When something is the author's to decide, don't decide it silently: take the least committal route and list it in your report.
- Report in under 400 words: what changed, what you verified and how, what is unfinished, what the author must decide. Use plain names, not codes.

## Rulings on the language (author, 2026-12-29)

1. **/æ/ is removed as a phoneme.** GA /æ/ that raised is /ɛː/, as already. What did not raise becomes **/ɐ/**.
2. **/ɐ/ is a new phoneme**, the short counterpart of /ɑ/, spelled **a**. Sources: unraised /æ/; the COMMA vowel (final schwa, as in *vanilla*), which stays /ɐ/; STRUT after /b/ (and notable others), which stays /ɐ/. Elsewhere STRUT still raises to /ɪ~ɨ/.
3. **Under exploration only, apply nowhere yet:** /oː/ as *oo*; /ɑ/ as *aa* (now *au*); /u(ː)/ as *uu* (now *iu*).
4. Spellings: "wolf" is *ṙlth* (was *ṙilth*). "two" is *toem* (was *touem*). End up is *enrp* (was *ennirp*), so *enrpth* "ended up with". Coconut follows the lesson, *hóhońt* (the dictionary and front page have *hóhoníx*).
5. **No plural -s when a counting numeral follows:** *esquup thriiem*, *esquup toem*. Numbers and counting can now enter the grammar.
6. "Getting them" is *retnm* (this bears on the open question about ongoing *get* forms, `verbal-system.md` §4.6).
7. "Got me" is **rimmii**, geminated (author's correction, 2026-12-29; `verbal-system.md` §4.6 had the derived *rimii*). The mom lesson uses *Baum rimmii benh* "mom got me mint".
8. The shop is named **Ṙlthne Éaskrií** (was "Tenpenny Creamery").
9. When only the number of scoops is wrong, the sentence is just "ended up with a scoop" (*Enrpth ei esquup*), without the flavor. No "of" for now.
10. "Got myself vanilla in a cup with sprinkles" and "… with sprinkles in a cup" are both right. Lessons don't teach this; they accept both.

The settled spelling of every lesson word, marks included, is in **`planning/lesson-forms.md`**, written by the canon agent. Everyone else takes forms from there.

## What the lessons should do

- **(2) Start.** Now: a pause, a placeholder, two bunnies, then suddenly the shop with no bunnies and a big yellow arrow. Wanted: the bunnies stand there; a click on anything (a bunny, the screen, next) makes them say *Ohii!* and the lesson begins. No big yellow arrow. Find out what makes loading slow and fix it; make starts and transitions smooth.
- **(3)** Walking about 30% faster; still natural.
- **(4)** The sign's letters are behind the bunnies: now they float on top when one walks by.
- **(5)** After hello, the bunnies go *into the shop*, not off to the right.
- **(6)** Between scenes, fade to blank white, starting before the first scene's motion ends, so no stop is visible.
- **(7)** In bubbles, a small audio icon (pencil and watercolor, as it used to be) plays the recording. Each word links to its dictionary entry, which slides in as a small collapsible side pane.
- **(9)** The one who lets another go first stands behind with a thinking frown and looks angry. Neutral smile, no thought bubble while in the background.
- **(10)** The letter tiles don't scale and have no marks. Replace them with a **typewriter** using the keyboard layout of the author's Editor (`tools/notepad/index.html`). The next key to press blinks, so the learner is guided and really types. A missing or wrong mark still passes but is noted: the letter goes red and bold, with a sound.
- **(11)** Flavor lesson: the change from one flavor to the next is jarring; bubbles show up before the next bunnies do.
- **(12)** The flavor's bubble label gets a small picture (vanilla flower and pods, mint leaves, …), and the scene's background matches or complements the flavor.
- **(13), (19), (21) Everything is introduced before it is tested.** Each verb frame gets what each flavor got: its own introduction, practice and spelling. "In a" (*eńhiia*) with cup and cone gets its own panels. *Enrpth* is introduced with context: the keeper offers X, the customer says no, Y; and gets X anyway.
- **(14)** Moose: black bowtie, green vest, white button-up sleeves covering his arms.
- **(15)** Saying no (*Eaa!*): drooped eyebrows, still smiling; shy, a little apologetic.
- **(18)** Sprinkles: small sprinkles rain across the whole scene while the bunny holds a vanilla cone.
- **(24)** Mouths move with the recordings, from stored timestamps.
- **(25)** Mom taller, children smaller; mom and her children the same breed or color; a sundress and a purse for mom.
- **(27)** When someone says *O!* in an exercise, play it.
- **(28) The mom lesson.** Introduce "mom" and "got me" alone first. Then the pattern: the child, away from the counter, says "going ahead with X"; mom says *Rii*, goes to the moose, orders with "going ahead with X", walks back, hands over the ice cream; the child says "mom got me X!" Last, a mix-up: another mom gets two ice creams for two children, swapped; each says "*Iip*, ended up with X"; mom swaps them; each says "*Uu*, mom got me Z!"
- **The pattern of every lesson:** introduce a word; link picture and form; do it against other words; spell it; build simple sentences; build many-scene ones.

## Who owns what

| Who | Files |
|---|---|
| Canon | `docs/**`, `data/paradigms/**`, `.claude/skills/spell2ipa/**`, `planning/lesson-forms.md` |
| Spelling tester | `tools/long-vowel-tester/**` (new) |
| Stage and flow | `site/src/lib/stage/**`, `site/src/lib/picture-engine.ts`, `site/src/lib/picture-lessons.ts`, `site/src/styles/picture-lessons.css`, `site/src/pages/lessons/**` |
| Exercise parts | `site/src/lib/lesson-parts/**` (new): typewriter, dictionary pane, sentence matching; its own CSS files |
| Lip-sync | `tools/lipsync/**` (new), `site/src/lib/lipsync.ts` (new), cue files under `site/public/audio/lessons/` |
| Site data | `site/scripts/**`, `site/src/plugins/**`, `site/src/scripts/**`, `site/astro.config.mjs`, `site/src/pages/index.astro`, `site/src/word-art/**`, `site/src/data/**`, a dictionary-entry endpoint |
| Lesson method | `.claude/skills/lesson-builder/**` (new), `planning/lesson-method-review.md` (new) |
| Coordinator | `site/src/content/picture-lessons/**`, `site/src/lib/lesson-sentences.ts`, this file, `planning/lessons-plan.md` |

Ownership of `picture-engine.ts` passes on, one at a time: stage and flow, then exercise parts and lip-sync, then lesson content.

## Second set of rulings (author, 2026-12-29, evening). These override anything above.

| Meaning | Form now | Notes |
|---|---|---|
| welcome | **Ṙelkmlkm** | |
| mint | **benh** | |
| vanilla | **bąiía** | a wholly new form, with short *a* |
| thank you very much | **Ou bélló** | first acute = pitch, second = stress. *Buttload* should regularly give *a* (*ballo*); an exception, keeps *e* |
| no | **Eáa** | two syllables, from "(not) at all" |
| yes | **Ṙii** | irregular variant of *ṙiix*, from "right" (was *Rii*) |
| ended up with | **Énrpth** | n and r are syllabic, hence the *ennirippeth* sound. The recordings are fine |
| got me | **rímmii** | *Baum rímmii benh* |
| going ahead with | **Ounaheth** | one word: the recordings are right and the spelling changes. "With sprinkles" stays *ṙith esprinkws* |
| strawberry | **thraaei** | the author's tentative form; carries a stress mark by the same rule as *tóem* (*thráaei*), to be confirmed |
| the shop | **Ŕlthsné Éaskrií** | "Wolf's Neck", a campground near Freeport, Maine. *ŕ* is dotted *ṙ* carrying a high pitch: acute replaces the dot |

- **Origins, settled:** *ṙii* < right; *eáa* < (not) at all; *rhip* < cup; *uu* is "ooooh" in this spelling; *iip* is newly coined, comparable to "eeek!"; *ei* is a strong, accented form of the indefinite article *a* ("ey").
- ***ṙiiy*** "no" is demoted to [Provisional].
- **aa for /ɑ/:** the author is fairly certain and confident, as with short *a*, but doesn't want it locked. Treat as [Provisional]. *uu* for *iu* is less certain: not applied. *oo*: not applied.
- **Marks:** the old practice (pitch and stress on different vowels: write only the pitch, since stress is predictable) is loosening. Stress can fall on any vowel of the last string, and some consonants don't break the string, so it is less predictable and may need writing. Where the two part, both are written (*bélló, ŕlthsné, éaskrií*).
- **Ended up with** names only what went wrong. A cup or sprinkles that the customer wanted and got are not mentioned.
- **The Editor may change too:** *ń* and *ŕ* typeable, *ä* gone.
- **English in the dictionary pane is fine.**
- **Only the cup or cone wrong** (author, later the same evening): *Énrpth a rhip*, "ended up with a cup"; likewise *Énrpth a hǫ*.
- **Sprinkles forgotten:** no negation in the lessons for now, so there is no sentence for it. The customer only says *Iip!*
- ***ei* is a numeral**, "one", not an article or noun marker. The article is plain *a*.
- **"In a" is written as two words:** *enhhii a rhip*, *enhhii a hǫ* (was *enhhiía*). No stress mark is needed on *enhhii* now.
