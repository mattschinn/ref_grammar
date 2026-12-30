import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { ICON_NAMES, type IconName } from './lib/lesson-icons';

// Lessons hold NO sentence content — dialogue lines and activity prompts are
// EXXX references resolved at build time against src/generated/examples.json
// (see src/lib/lessons.ts). planning/lessons-plan.md §7/§8.
const lessons = defineCollection({
	loader: glob({ pattern: '**/*.yaml', base: './src/content/lessons' }),
	schema: z.object({
		unit: z.number(),
		lesson: z.number(),
		title: z.string(),
		unitTitle: z.string(),
		scenario: z.string(),
		cover: z.string(),
		speakers: z.record(
			z.string(),
			z.object({ name: z.string(), hue: z.enum(['a', 'b', 'c']) })
		),
		dialogue: z.array(
			z.object({ ex: z.string(), speaker: z.string(), image: z.string() })
		),
		activities: z.array(
			z.discriminatedUnion('type', [
				z.object({
					type: z.literal('picture-choice'),
					prompt: z.string(), // EXXX — learner hears/reads it, picks the scene
					choices: z.array(z.string()).length(3), // image ids; first = correct (player shuffles)
				}),
				z.object({
					type: z.literal('reply-match'),
					prompt: z.string(), // EXXX — someone says this…
					choices: z.array(z.string()).length(3), // EXXX ids; first = correct (player shuffles)
				}),
			])
		),
		speak: z.array(z.string()), // EXXX ids for the shadowing step
		whisper: z.object({
			text: z.string(),
			refLabel: z.string(),
			refPath: z.string(), // site-relative, e.g. reference/language_reference/
		}),
		vocab: z.array(
			z.object({
				word: z.string(), // dictionary headword (must exist in entries.json)
				gloss: z.string(), // learner-facing gloss, no terminology
			})
		),
	}),
});

// Picture lessons (Chapter 1 onward): Rosetta-style scenes + speech bubbles.
// Unlike `lessons`, forms are carried inline for now: the author's sketch
// forms aren't corpus entries yet (planning/lessons-plan.md §14). Ids are
// cross-checked at build time by src/lib/picture-lessons.ts.
// (Everything here is checked again, ids and all, by src/lib/picture-lessons.ts.)
const pose = z.enum(['rest', 'wave', 'up', 'offer', 'hold', 'after-you', 'point', 'hop', 'nod', 'shake']);
const mood = z.enum(['happy', 'joy', 'sad', 'puzzled', 'think', 'calm', 'glee']);
const face = z.enum(['smile', 'big-smile', 'accepting', 'surprised', 'glum', 'pondering', 'shy']);
const look = z.enum(['left', 'right', 'up', 'down', 'center', 'up-left', 'up-right']);
// an ice cream (src/lib/stage/treat.ts): "cone:mint", "cup:mint+mint" (two scoops), "cone:chocolate*" (sprinkles), "cup:" (empty)
const treat = z.string().regex(/^(cone|cup):([a-z]+(\+[a-z]+){0,2})?\*?$/);
// what a sentence says beyond the flavour (src/lib/lesson-sentences.ts)
const parts = z.array(z.enum(['count', 'vessel', 'topping'])).optional();
const set = z.enum(['street', 'counter', 'aisle', 'card', 'plain', 'boardwalk']);
const actor = z.object({
	who: z.string(),
	at: z.number(),
	pose: pose.optional(),
	mood: mood.optional(),
	look: look.optional(),
	face: face.optional(), // default: from the mood, else a smile
	holds: treat.optional(),
	size: z.number().optional(), // times the usual height
	smear: z.string().optional(), // flavour id: ice cream round the mouth
	centre: z.literal('cone').optional(), // `at` is where the cone goes
});
// a moment's people. At the counter `at` can be left out: they stand in line in the order given
const momentActor = actor.extend({
	at: z.number().optional(),
	// walk on from / off to this side when the moment is shown
	enter: z.enum(['left', 'right']).optional(),
	exit: z.enum(['left', 'right']).optional(),
	thinks: z.boolean().optional(), // still making up their mind, for as long as the moment lasts (or until a `decide`)
});
// what happens before a line: an ice cream served (wrong: not the one they asked for), someone lost in thought, a mind
// made up; someone walks to another place and stays there; hands over what they hold; two change ice creams
const beat = z.discriminatedUnion('do', [
	z.object({ do: z.literal('serve'), who: z.string(), holds: treat, wrong: z.boolean().optional() }),
	z.object({ do: z.literal('ponder'), who: z.string() }),
	z.object({ do: z.literal('decide'), who: z.string() }),
	z.object({ do: z.literal('go'), who: z.string(), to: z.number(), look: look.default('right') }),
	z.object({ do: z.literal('hand'), who: z.string(), to: z.string(), wrong: z.boolean().optional() }), // 90 to 140 apart
	z.object({ do: z.literal('swap'), who: z.string(), with: z.string(), by: z.string().optional() }), // by: who sees to it
]);
// drag: word tiles into the bubble; type: on the typewriter, marks and all (a missed mark is noted, and passes)
const mode = z.enum(['drag', 'type']);
const icon = z.enum(ICON_NAMES as [IconName, ...IconName[]]); // a section's picture in the menu: src/lib/lesson-icons.ts
// a verb frame: its bubble icon and (when the speaker is its subject) the speaker's face.
// The frame → face mapping is src/lib/frame-faces.ts (planning/lessons-plan.md §15).
// the dictionary entry a word opens: its slug, or one for each word of a phrase. Default: the "Dictionary slug"
// column of planning/lesson-forms.md, by the word's id (picture-lessons.ts), else the entry of its spelling
const lemma = z.union([z.string(), z.array(z.string()).min(1)]).optional();
const frame = z.enum(['go-ahead', 'get-oneself', 'end-up', 'get', 'got-me']);
// what a sentence or a phrase opens with: a verb frame ("frame:end-up") or words ([in, a])
const start = z.union([z.string().startsWith('frame:'), z.array(z.string()).min(1)]);
const pictureLessons = defineCollection({
	loader: glob({ pattern: '**/*.yaml', base: './src/content/picture-lessons' }),
	schema: z.object({
		chapter: z.number(),
		lesson: z.number(),
		chapterTitle: z.string(),
		title: z.string(),
		blurb: z.string(),
		menu: z.array(z.string()).max(5).optional(), // the chalkboard in the shop; default: the lesson's flavours
		cover: z.object({ set, actors: z.array(actor) }),
		words: z.array(
			z.object({
				id: z.string(),
				kind: z.enum(['word', 'flavor', 'count', 'phrase']).default('word'),
				form: z.string(),
				draft: z.string().optional(), // a form the author hasn't given or confirmed: why (listed at build)
				gloss: z.string(), // never on screen: for screen readers and the author
				frame: frame.optional(), // every line that says this word uses the frame
				lemma,
			})
		),
		// one pattern per verb frame: the fixed words before the flavour, e.g. "Ounahéth". Sentences are built from these and
		// the words (src/lib/lesson-sentences.ts). subject: the word said before it, by its id ("Baam rímmii …")
		patterns: z
			.partialRecord(frame, z.object({ form: z.string(), subject: z.string().optional(), gloss: z.string(), draft: z.string().optional(), lemma }))
			.default({}),
		moments: z
			.record(
				z.string(),
				z.object({
					set,
					actors: z.array(momentActor),
					lines: z.array(
						z.object({
							who: z.string(),
							// a word, or a sentence put together: word ids in order, "frame:<frame>" for a frame's words
							say: z.union([z.string(), z.array(z.string()).min(1)]),
							// asked back: a "?" after it. Its recording is ask-<word>, never the word said flat
							ask: z.boolean().optional(),
							// a recording made for this line; without one, the word's usual recording plays
							clip: z.string().optional(),
							pose: pose.optional(),
							mood: mood.optional(),
							look: look.optional(),
							face: face.optional(),
							holds: treat.optional(),
							wants: treat.optional(), // in a thought bubble while they say the line
							before: z.array(beat).optional(),
							// overrides the frame of the word said; 'none' drops it
							frame: z.union([frame, z.literal('none')]).optional(),
							// who the frame's subject is; only a speaker who is the subject changes face
							subject: z.enum(['speaker', 'other']).default('speaker'),
						})
					),
				})
			)
			.default({}),
		steps: z.array(
			z.discriminatedUnion('type', [
				// a section starts here: a marker for the menu (label: its name for screen readers), never a slide.
				// A section's people come in together, so each customer has one turn in it
				z.object({ type: z.literal('phase'), icon, label: z.string() }),
				z.object({ type: z.literal('present'), moment: z.string() }),
				z.object({
					type: z.literal('bubble'),
					moment: z.string(),
					blank: z.number(),
					mode,
					options: z.array(z.string()).optional(), // word ids; first = correct (shuffled in play)
				}),
				// a moment played through, the learner saying some of its lines. A word: options (drag; the first is the
				// answer). A sentence: a tile for each of its words, and distractors (as in tell)
				z.object({
					type: z.literal('scene'),
					moment: z.string(),
					asks: z.array(z.object({ line: z.number(), mode, options: z.array(z.string()).optional(), distractors: z.array(z.string()).optional() })).min(1),
				}),
				// a start with two different ends, then alone. by: who got it for them (got-me)
				z.object({ type: z.literal('start-meet'), start, who: z.string(), by: z.string().optional(), pics: z.array(treat).length(2), wants: treat.optional() }),
				// the start asked for, its end already written. options: wrong tiles only
				z.object({ type: z.literal('start-name'), start, who: z.string(), by: z.string().optional(), pic: treat, wants: treat.optional(), mode, options: z.array(z.string()).optional() }),
				// cast: the children eating it (the middle one says the word)
				z.object({ type: z.literal('flavor-meet'), flavor: z.string(), cast: z.array(z.string()).min(1).max(4) }),
				z.object({
					type: z.literal('flavor-name'),
					flavor: z.string(),
					cast: z.array(z.string()).min(1).max(4),
					mode,
					options: z.array(z.string()).optional(),
				}),
				z.object({
					type: z.literal('order-listen'),
					customer: z.string(),
					flavor: z.string(),
					options: z.array(z.string()).optional(), // flavour name tiles; first = correct (shuffled in play); default: all
				}),
				z.object({
					type: z.literal('order-say'),
					customer: z.string(),
					flavor: z.string(),
					mode,
					distractors: z.array(z.string()).optional(), // extra word ids for drag tiles
				}),
				// a word and its picture: `pic` is a treat, held by `who` (a count drops its last scoop on), or "sprinkles": a heap of them
				z.object({ type: z.literal('word-meet'), word: z.string(), pic: z.string(), who: z.string() }),
				z.object({ type: z.literal('word-name'), word: z.string(), pic: z.string(), who: z.string(), mode, options: z.array(z.string()).optional() }),
				// two or three people, a tile for each. say: a word, or a start ("frame:end-up") that turns into its whole sentence;
				// wants: in a thought bubble; by: the grown-up beside them, for "mom got me"
				z.object({
					type: z.literal('match'),
					set: z.enum(['boardwalk', 'plain']).default('boardwalk'),
					items: z.array(z.object({ who: z.string(), say: z.string(), pose: pose.optional(), mood: mood.optional(), holds: treat.optional(), wants: treat.optional(), by: z.string().optional() })).min(2).max(3),
				}),
				// a customer holding `has` says they got `says`: yes or no? (wanted: what they had asked for)
				z.object({ type: z.literal('judge'), customer: z.string(), has: treat, says: treat, wanted: treat.optional(), parts }),
				// how it went: "got myself …", or "ended up with …" when `wanted` is something else, or "mom got me …" (by: mom)
				z.object({
					type: z.literal('tell'),
					customer: z.string(),
					has: treat,
					wanted: treat.optional(),
					by: z.string().optional(),
					parts,
					mode: z.enum(['listen', 'drag', 'type']),
					distractors: z.array(z.string()).optional(), // word ids, or "frame:<frame>" for another frame's words
				}),
				// the whole visit: order at the counter, get `gets` (default: the order), say how it went
				z.object({ type: z.literal('chain'), customer: z.string(), order: treat, gets: treat.optional(), parts, mode, distractors: z.array(z.string()).optional() }),
				// an ice cream alone, described without a frame: "chocolate with sprinkles"
				z.object({ type: z.literal('build'), who: z.string(), pic: treat, parts, mode, distractors: z.array(z.string()).optional() }),
				// the mini-game: a shift of eight customers, then close up or go on
				z.object({ type: z.literal('serve') }),
			])
		),
	}),
});

export const collections = {
	docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
	lessons,
	pictureLessons,
};
