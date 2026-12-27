// Content issues: the one channel for "this authored reference doesn't resolve".
//
// The site joins authored content (lessons, picture lessons, the word-photo
// manifest, example transclusions) against the canon artifacts in
// src/generated/. When a reference goes stale (a respelt headword, a renumbered
// example), the page DROPS that one item and the build reports it here, so one
// stale word never takes down the grammar, dictionary and explore pages.
//
//   contentIssue('lessons/u1-l1', 'vocab "óhò" is not a dictionary headword — chip dropped')
//
// Each distinct issue prints once, as `[content] <scope>: <message>`, and a
// one-line tally prints when the process exits.
//
// Strict mode: STRICT_CONTENT=1 makes contentIssue throw instead, so the author
// or CI can demand a clean build (`STRICT_CONTENT=1 npm run build`).
//
// Not for programmer/schema errors (a duplicate drawing id, a bad YAML shape):
// those still throw where they occur. Plain JS so both the Node build scripts
// (scripts/build-content.mjs) and Vite-bundled TS (src/lib/*.ts) import it.
//
// State lives on globalThis: astro.config loads the remark plugin straight from
// Node while the pages import a Vite-bundled copy of this module, and both must
// share one de-duplication set and one tally.

const KEY = Symbol.for('rickety-yack.content-issues');
const state = (globalThis[KEY] ||= { seen: new Set(), count: 0, hooked: false });

export const isStrictContent = () => /^(1|true|yes)$/i.test(process.env.STRICT_CONTENT || '');

export class ContentIssueError extends Error {}

/**
 * Report one unresolvable content reference. Warns once per distinct issue;
 * throws under STRICT_CONTENT=1.
 * @param {string} scope   where it is, e.g. 'lessons/u1-l1' or 'docs/dictionary.md'
 * @param {string} message what is wrong and what the page did about it
 */
export function contentIssue(scope, message) {
  const line = `[content] ${scope}: ${message}`;
  if (isStrictContent()) throw new ContentIssueError(`${line}  (STRICT_CONTENT=1)`);
  if (state.seen.has(line)) return;
  state.seen.add(line);
  state.count++;
  console.warn(line);
  if (!state.hooked) {
    state.hooked = true;
    process.on('exit', () => {
      console.warn(
        `[content] ${state.count} content issue(s): the items above were left out of the site. ` +
          'Run `npm run check:content` for the full audit, or build with STRICT_CONTENT=1 to fail on them.'
      );
    });
  }
}

/** Number of distinct issues reported so far in this process. */
export const contentIssueCount = () => state.count;
