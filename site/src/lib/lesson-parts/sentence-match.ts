// Which sentences about an ice cream are right, when more than one is.
//
// - "in a cup" and "with sprinkles" may come in either order. acceptedOrders() gives every
//   order, the lesson's own first, for word tiles (fitsSomeOrder) and for typing
//   (texts → createTypewriter's answers).
// - "Ended up with …" names only what went wrong (endedUpWith): the flavour, the number of
//   scoops, or both; or the cup or cone alone ("ended up with a cup"). What they wanted and got isn't mentioned. Where the author has given no
//   sentence, outcomeProblem() says so, for the build to report.
//
// Pure, and no form is written here: they come from the lesson file through `form`.
// Built on lesson-sentences.ts (sentenceTokens, wordIds, clipsFor).
//
// Keep TypeScript syntax erasable (no enums/namespaces), like scene-art.ts.

import { CLIP_PREFIX, sentenceText, sentenceTokens, vesselId, wordIds, type Part, type Pattern, type Token } from '../lesson-sentences';
import type { Frame } from '../frame-faces';
import type { Treat } from '../stage/treat';

/** One right way to say it. */
export interface Order { tokens: Token[]; /** as written, commas and all */ text: string; /** word ids, the frame aside */ ids: string[]; /** its recordings, one after another */ clips: string[]; /** the same with its opening recorded in one go: better, when it exists (clipsToPlay) */ whole?: string[] }
type Form = (id: string) => string;

const words = (form: Form, id: string): Token[] => form(id).split(/\s+/).map((label) => ({ label }));
const order = (tokens: Token[], ids: string[], clips: string[]): Order => ({ tokens, text: sentenceText(tokens), ids, clips });

/** Every accepted order of a sentence, the lesson's own first. frame: null for one without a verb. */
export function acceptedOrders(frame: Frame | null, pattern: Pattern | null, t: Treat, parts: readonly Part[], form: Form): Order[] {
  const ids = wordIds(t, parts), flavor = ids[0];
  const clips = (list: string[]) => [frame ? `${CLIP_PREFIX[frame]}-${flavor}` : flavor, ...list.slice(1)];
  const own = order(sentenceTokens(pattern, t, parts, form), ids, clips(ids));
  // the two phrases at the end, if both are there
  const swap = ids.filter((id) => id === vesselId(t) || id === 'with-sprinkles');
  if (swap.length < 2) return [own];
  const tail = swap.flatMap((id) => words(form, id)).length;
  const turned = [...swap].reverse(), ids2 = [...ids.slice(0, -2), ...turned];
  return [own, order([...own.tokens.slice(0, -tail), ...turned.flatMap((id) => words(form, id))], ids2, clips(ids2))];
}
/** What to play: the recordings in one go if they are all there, else the pieces. */
export const clipsToPlay = (o: Order, has: (key: string) => boolean) => (o.whole?.every(has) ? o.whole : o.clips);
export const texts = (orders: readonly Order[]) => orders.map((o) => o.text);

/** The orders that agree with the tiles down so far (label by blank; undefined: still empty). */
export const ordersSoFar = (orders: readonly Order[], placed: readonly (string | undefined)[]) =>
  orders.filter((o) => o.tokens.every((t, i) => placed[i] === undefined || placed[i] === t.label));
/** May this tile go in blank i, with the others where they are? */
export function fitsSomeOrder(orders: readonly Order[], placed: readonly (string | undefined)[], i: number, label: string): boolean {
  const next = [...placed];
  next[i] = label;
  return ordersSoFar(orders, next).length > 0;
}

/** What is not as they wanted. A cup or cone they didn't mention (parts: what the order said) doesn't matter. */
export function whatWentWrong(got: Treat, wanted: Treat, parts: readonly Part[]): ('flavor' | Part)[] {
  return [
    ...(got.flavors[0] !== wanted.flavors[0] ? ['flavor' as const] : []),
    ...(got.flavors.length !== wanted.flavors.length ? ['count' as const] : []),
    ...(got.vessel !== wanted.vessel && parts.includes('vessel') ? ['vessel' as const] : []),
    ...(got.sprinkles !== wanted.sprinkles ? ['topping' as const] : []),
  ];
}
/** The word id of the article in "ended up with a cup". The cup and the cone go by their own names ("cup", "cone"). */
export const ARTICLE_ID = 'a';
/** The article is one word with one form: does "in a cup" (or cone) have the lesson's own "a cup" in it? For the build to report. */
export function articleProblem(vessel: Treat['vessel'], form: Form): string | null {
  const own = `${form(ARTICLE_ID)} ${form(vessel)}`, phrase = form(`in-${vessel}`);
  return phrase.endsWith(` ${own}`) ? null : `"in-${vessel}" is written "${phrase}", but the article and the word on their own make "${own}"`;
}
/**
 * Why there is no "ended up with …" for this, or null when there is one. Sprinkles alone, missing
 * or not asked for, have none on purpose: the lessons have no "without" yet (author, 2026-12-29).
 * In the scoop game that is a fair outcome (the customer only says "Iip!"); a lesson step that
 * needs the sentence is a mistake, for the build to report.
 */
export function outcomeProblem(got: Treat, wanted: Treat, parts: readonly Part[]): string | null {
  const wrong = whatWentWrong(got, wanted, parts);
  if (!wrong.length) return 'they got what they wanted, so nothing was "ended up with"';
  if (wrong.join() === 'topping') return 'only the sprinkles went wrong, and there is no sentence for that';
  return null;
}
/** how the recordings of "ended up with a scoop, two scoops" are named */
const SCOOPS: Record<string, string> = { one: 'one-scoop', two: 'two-scoops', three: 'three-scoops' };
/**
 * "Ended up with …", in every accepted order: only what went wrong is named. Empty when there is
 * no such sentence (outcomeProblem); it is never made up. Missing sprinkles are passed over.
 * Only the cup or cone wrong (whatever the sprinkles): frame, article, "cup" or "cone", so the
 * lesson needs those words. Without a flavour to go with, the frame has a recording of its own
 * ("ended"), but "ended up with a cup" (ended-cup) and "… a scoop" (ended-one-scoop) sound better
 * said in one go: `whole`.
 */
export function endedUpWith(pattern: Pattern, got: Treat, wanted: Treat, parts: readonly Part[], form: Form): Order[] {
  if (outcomeProblem(got, wanted, parts)) return [];
  const wrong = whatWentWrong(got, wanted, parts), named = wrong.filter((w): w is Part => w !== 'flavor');
  if (!wrong.includes('flavor') && !wrong.includes('count')) {
    const ids = [ARTICLE_ID, got.vessel];
    return [{ ...order([...pattern.form.split(/\s+/).map((label): Token => ({ label, frame: true })), ...ids.flatMap((id) => words(form, id))], ids, [CLIP_PREFIX['end-up'], ...ids]), whole: [`${CLIP_PREFIX['end-up']}-${got.vessel}`] }];
  }
  const all = acceptedOrders('end-up', pattern, got, named, form);
  if (wrong.includes('flavor')) return all;
  // the same without its flavour, which comes right after the frame
  const at = pattern.form.split(/\s+/).length;
  return all.map((o) => {
    const [n, ...rest] = o.ids.slice(1);
    return { ...order(o.tokens.filter((_, i) => i !== at), [n, ...rest], [CLIP_PREFIX['end-up'], n, ...rest]), whole: [`${CLIP_PREFIX['end-up']}-${SCOOPS[n]}`, ...rest] };
  });
}
