import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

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

export const collections = {
	docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
	lessons,
};
