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
const pose = z.enum(['rest', 'wave', 'up', 'offer', 'hold', 'after-you', 'point']);
const mood = z.enum(['happy', 'joy', 'sad', 'puzzled', 'think', 'calm']);
const look = z.enum(['left', 'right', 'up', 'down', 'center', 'up-left', 'up-right']);
const actor = z.object({
	who: z.string(),
	at: z.number(),
	pose: pose.optional(),
	mood: mood.optional(),
	look: look.optional(),
	holds: z.string().optional(), // "cone:mint" or "cone:mint+mango"
	// moments only: walk on from / off to this side the first time the moment is shown
	enter: z.enum(['left', 'right']).optional(),
	exit: z.enum(['left', 'right']).optional(),
});
// drag: word tiles into the bubble; type: spell it with letter tiles (accent marks don't count)
const mode = z.enum(['drag', 'type']);
const icon = z.enum(ICON_NAMES as [IconName, ...IconName[]]); // the section card's picture: src/lib/lesson-icons.ts
// a verb frame: its bubble icon and (when the speaker is its subject) the speaker's face.
// The frame → face mapping is src/lib/frame-faces.ts (planning/lessons-plan.md §15).
const frame = z.enum(['go-ahead', 'get-oneself', 'end-up']);
const pictureLessons = defineCollection({
	loader: glob({ pattern: '**/*.yaml', base: './src/content/picture-lessons' }),
	schema: z.object({
		chapter: z.number(),
		lesson: z.number(),
		chapterTitle: z.string(),
		title: z.string(),
		blurb: z.string(),
		cover: z.object({ set: z.enum(['street', 'counter', 'card']), actors: z.array(actor) }),
		words: z.array(
			z.object({
				id: z.string(),
				kind: z.enum(['word', 'flavor']).default('word'),
				form: z.string(),
				gloss: z.string(),
				root: z.string().optional(),
				note: z.string().optional(),
				frame: frame.optional(), // every line that says this word uses the frame
			})
		),
		pattern: z
			.object({
				form: z.string(), // the fixed words before the flavour, e.g. "Ounahe eth"
				gloss: z.string(),
				root: z.string(),
				note: z.string().optional(),
				frame: frame.optional(), // every sentence built on the pattern uses the frame
			})
			.optional(),
		moments: z
			.record(
				z.string(),
				z.object({
					set: z.enum(['street', 'counter']),
					actors: z.array(actor),
					lines: z.array(
						z.object({
							who: z.string(),
							say: z.string(),
							pose: pose.optional(),
							mood: mood.optional(),
							look: look.optional(),
							holds: z.string().optional(),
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
				z.object({ type: z.literal('phase'), icon, label: z.string() }),
				z.object({ type: z.literal('present'), moment: z.string() }),
				z.object({
					type: z.literal('bubble'),
					moment: z.string(),
					blank: z.number(),
					mode,
					options: z.array(z.string()).optional(), // word ids; first = correct (shuffled in play)
				}),
				z.object({ type: z.literal('flavor-meet'), flavor: z.string() }),
				z.object({
					type: z.literal('flavor-name'),
					flavor: z.string(),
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
				z.object({
					type: z.literal('roots'),
					words: z.array(z.string()),
					spotlight: z.string().optional(),
					pattern: z.boolean().optional(),
				}),
			])
		),
	}),
});

export const collections = {
	docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
	lessons,
	pictureLessons,
};
