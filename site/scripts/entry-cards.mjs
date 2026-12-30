// The short form of each dictionary entry, for places that show an entry without the
// dictionary page (the lessons' side pane). Written by build-content.mjs to
// src/generated/entry-cards.json and served by src/pages/dictionary/entries/.
//
//   { cards: [{ slug, headword, ipa, pos, gloss, html, audio? }], forms: { form: slug } }
//
// html holds the senses, with their examples, and a link to the full entry. The etymology,
// sound changes and notes stay on the dictionary page.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { stripInline } from './parse.mjs';
import { renderExample, stripExamples } from './examples-render.mjs';

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FORMS = 'src/data/entry-forms.json';

/** The entry's "Definition" section, cut down to senses and examples. */
function sensesMarkdown(entry, examples) {
  let md = stripExamples(entry.definition, () => {})
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^\s+[-*] Etymology:.*$/gm, '')          // the origin of one sense
    .replace(/\s*(?:\*\*)?\[(?:Open|Provisional)\b[^\]]*\](?:\*\*)?/g, '')
    // "1. to cook. 2. to prep." on one line, or after a "**Verb:**" label: one sense a line
    .replace(/(\*\*[^*\n]+:\*\*)[ \t]+(?=1\. )/g, '\n\n$1\n\n')
    .replace(/(\S)[ \t]+(?=[2-9]\. \S)/g, '$1\n')
    .trim();
  if (!md) md = entry.shortDef;
  // entries matched to an example by build-content.mjs, with none written in
  if (!/<!--\s*example:/.test(entry.definition)) {
    for (const eid of entry.exampleIds.slice(0, 2)) {
      if (examples[eid]) md += `\n\n${renderExample(examples[eid], null, 'dictionary')}`;
    }
  }
  return md;
}

/** Call after entries.json is written: the link plugin reads it when it is imported. */
export async function buildEntryCards(entries, examples, base) {
  const { default: remarkConlang } = await import('../src/plugins/remark-conlang.mjs');
  const md = await createMarkdownProcessor({ remarkPlugins: [remarkConlang], syntaxHighlight: false });
  const fileURL = new URL('../src/content/docs/dictionary/dictionary.md', import.meta.url);

  const cards = [];
  for (const e of entries) {
    const senses = sensesMarkdown(e, examples);
    const first = senses.match(/^1\.\s+(.*)$/m)?.[1] ?? e.shortDef; // the first sense, without what follows its dash
    const { code } = await md.render(senses, { fileURL });
    const full = `${base}/dictionary/dictionary/#${e.slug}`;
    cards.push({
      slug: e.slug,
      headword: e.headword,
      ipa: e.ipa.match(/^\/[^/]+\//)?.[0] ?? '', // without a trailing [Open: …] note
      pos: e.pos,
      gloss: stripInline(first.replace(/\s+—\s.*$/, '')),
      html: `${code.trim()}\n<p class="cl-entry-more"><a href="${full}">the full entry</a></p>`,
      ...(e.audio && { audio: e.audio.map((p) => `${base}/${p}`) }),
    });
  }

  // Everything an entry can be asked for by. Earlier rules win: slug, headword, headword
  // without its "(n.)", then the forms listed by hand (a phrase, an inflected form).
  const forms = {};
  const put = (form, slug) => { forms[form] ??= slug; };
  for (const e of entries) put(e.slug, e.slug);
  for (const e of entries) put(e.headword, e.slug);
  for (const e of entries) put(e.headword.replace(/\s*\(.*\)$/, ''), e.slug);
  const listed = JSON.parse(readFileSync(path.join(siteRoot, FORMS), 'utf8'));
  const unknown = [];
  for (const [form, head] of Object.entries(listed)) {
    if (forms[head]) put(form, forms[head]);
    else unknown.push(`${form} → ${head}`);
  }
  if (unknown.length) console.warn(`[entry-cards] in ${FORMS} but not in the dictionary: ${unknown.join(', ')}`);
  return { cards, forms };
}
