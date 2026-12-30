// Content compiler: reads the canonical Markdown under ../../docs, injects
// Starlight-ready frontmatter, strips leading H1s and heading `{#id}` markers,
// writes render-ready copies into src/content/docs/ (a gitignored build
// artifact), and emits the JSON link artifacts the remark plugin consumes.

import { readFile, writeFile, mkdir, rm, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  parseHeadings,
  parseDictionary,
  parseGlosses,
  parseExamples,
  headingKey,
  slugHeadingStream,
} from './parse.mjs';
import { stripExamples } from './examples-render.mjs';
import { syncPreviews } from './sync-previews.mjs';
import { attachAudio } from './entry-audio.mjs';
import { buildEntryCards } from './entry-cards.mjs';
import { checkWordArt } from './word-art-check.mjs';
import { contentIssue, isStrictContent } from '../src/lib/content-issues.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(siteRoot, '..');
const docsRoot = path.join(repoRoot, 'docs');
const outRoot = path.join(siteRoot, 'src', 'content', 'docs');
const genRoot = path.join(siteRoot, 'src', 'generated');

const SECTIONS = ['reference', 'dictionary', 'quickref'];

// Must match `base` in astro.config.mjs.
const BASE = '/ref_grammar';
const pageUrl = (rel) => `${BASE}/${rel.replace(/\\/g, '/').replace(/\.md$/, '')}/`;

const ORDER = {
  'reference/language_reference.md': 1,
  'reference/phonology.md': 2,
  'reference/orthography.md': 3,
  'reference/verbal-system.md': 4,
  'reference/terminology-registry.md': 6,
};
const LABEL = { 'reference/terminology-registry.md': 'Glossary' };

// Docs parsed for their artifacts (examples.json) but NOT written as pages.
// examples.md is build-time transclusion source only — never its own page.
const SKIP_PAGE = new Set(['examples.md']);

const yamlStr = (s) => JSON.stringify(s);

function extractTitle(md, fallback) {
  const m = md.match(/^﻿?#\s+(.+?)\s*$/m);
  return m ? m[1].trim() : fallback;
}

const FENCE_RE = /^\s*```/;
const ASSEMBLE_RE = /^<!--\s*assemble:\s*([A-Za-z0-9_.-]+)\s*-->\s*$/;
const HEADING_RE = /^(#{1,6})\s+(.*?)\s*$/;

// Strip the single leading H1 (Starlight renders the frontmatter title as the
// page heading) and any trailing `{#id}` on remaining heading lines (so anchors
// are the deterministic github-slugger slugs the parsers compute).
function stripDoc(md) {
  let body = md.replace(/^﻿?#\s+.+?(\r?\n)+/, '');
  body = body.replace(/^(#{2,6}\s+.*?)\s*\{#[^}]+\}\s*$/gm, '$1');
  return body;
}

// Shift every heading in `body` down by `delta` levels (capped at h6) so an
// inlined sibling nests under its host section. Records each heading in
// `headingStream` (tagged with `sourceDoc`) in document order for later slugging.
function demoteHeadings(body, delta, sourceDoc, headingStream) {
  const out = [];
  let inCode = false;
  for (const line of body.split(/\r?\n/)) {
    if (FENCE_RE.test(line)) { inCode = !inCode; out.push(line); continue; }
    const m = !inCode && line.match(HEADING_RE);
    if (m) {
      const level = Math.min(6, m[1].length + delta);
      const text = m[2].trim();
      headingStream.push({ sourceDoc, text });
      out.push('#'.repeat(level) + ' ' + text);
    } else {
      out.push(line);
    }
  }
  return out.join('\n');
}

// Turn the parent doc into one continuous document: inline each
// `<!-- assemble: sibling.md -->` directive's target in place (headings demoted
// to nest under the host section), dropping the now-redundant orientation-abstract
// blockquote that follows the directive. Returns the assembled body plus the
// ordered, provenance-tagged heading stream (parent + inlined) for slugging.
function assembleParent(parentBase, parentMd, rawByBase) {
  const lines = stripDoc(parentMd).split(/\r?\n/);
  const out = [];
  const headingStream = [];
  let hostLevel = 2;
  let inCode = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (FENCE_RE.test(line)) { inCode = !inCode; out.push(line); continue; }

    const dir = !inCode && line.match(ASSEMBLE_RE);
    if (dir) {
      const name = dir[1];
      // Skip the following orientation-abstract blockquote (a regenerated copy of
      // the sibling's own Abstract, which we are about to inline in full).
      let j = i + 1;
      while (j < lines.length && lines[j].trim() === '') j++;
      if (j < lines.length && /^>\s/.test(lines[j]) && /Orientation abstract/i.test(lines[j])) {
        while (j < lines.length && (lines[j].trim() === '' || /^>/.test(lines[j]))) j++;
        i = j - 1; // resume after the blockquote
      }
      const sib = rawByBase[name];
      if (!sib) {
        out.push(`> **Full reference:** \`${name}\` _(not found)_`);
        continue;
      }
      const sibBody = stripDoc(sib);
      out.push('', demoteHeadings(sibBody, hostLevel - 1, name, headingStream), '');
      continue;
    }

    const hm = !inCode && line.match(HEADING_RE);
    if (hm) {
      hostLevel = hm[1].length;
      headingStream.push({ sourceDoc: parentBase, text: hm[2].trim() });
    }
    out.push(line);
  }
  return { body: out.join('\n'), headingStream };
}

// Put a play button after the IPA of every dictionary entry that has a recording.
// The h3s under "## 4. Entries" are the entries, in the order parseDictionary found them.
function addHearButtons(body, entries) {
  let i = -1;
  let inEntries = false;
  let button = '';
  return body.split(/\r?\n/).map((line) => {
    if (/^## /.test(line)) inEntries = /^## 4\.?\s+Entries/i.test(line);
    if (inEntries && /^### /.test(line)) {
      const e = entries[++i];
      button = e?.audio
        ? `<button type="button" class="cl-hear" data-hear="${BASE}/${e.audio[0]}" aria-label="hear ${e.headword}" data-pagefind-ignore><svg viewBox="0 0 10 10" width="0.85em" height="0.85em" aria-hidden="true"><path d="M2.5 1v8l6-4z" fill="currentColor"/></svg></button>`
        : '';
    }
    if (!button || !/\*\*Part of speech:\*\*/.test(line)) return line;
    const out = line.replace(/\*\*IPA:\*\*\s*.+?(?=\s*(?:\*\*|$))|$/, (m) => `${m} ${button}`);
    button = '';
    return out;
  }).join('\n');
}

function buildFrontmatter(relPath, title) {
  const lines = ['---', `title: ${yamlStr(title)}`];
  const order = ORDER[relPath];
  const label = LABEL[relPath];
  if (order != null || label != null) {
    lines.push('sidebar:');
    if (order != null) lines.push(`  order: ${order}`);
    if (label != null) lines.push(`  label: ${yamlStr(label)}`);
  }
  lines.push('---', '', '');
  return lines.join('\n');
}

async function listMarkdown(dirAbs, relPrefix) {
  let out = [];
  let entries;
  try {
    entries = await readdir(dirAbs, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const rel = relPrefix ? `${relPrefix}/${e.name}` : e.name;
    if (e.isDirectory()) out = out.concat(await listMarkdown(path.join(dirAbs, e.name), rel));
    else if (e.isFile() && e.name.endsWith('.md')) out.push(rel);
  }
  return out;
}

// A page that hasn't changed is left alone, and one that has is never missing for a moment:
// a running dev server watches these files, and answers 404 for one that was deleted.
async function writeIfChanged(file, text) {
  if ((await readFile(file, 'utf8').catch(() => null)) !== text) await writeFile(file, text, 'utf8');
}

async function run() {
  await mkdir(genRoot, { recursive: true });

  // Refresh on-disk example previews from examples.md BEFORE reading the docs, so
  // the canonical sources, the site pages, and the PDF build all see the same
  // rendered previews (roadmap G0b — auto-regenerate in build). The build then only
  // strips token+preview markers; the sole renderer is the preview step.
  const synced = await syncPreviews();
  if (synced) console.log(`[build-content] refreshed example previews in ${synced} file(s)`);

  const headings = {}; // docFilename -> { sectionNumber|EID: slug }

  // Pass 1: read every doc, capture title + heading map + raw body.
  const files = [];
  const rawByBase = {}; // basename -> raw markdown
  for (const section of SECTIONS) {
    for (const rel of await listMarkdown(path.join(docsRoot, section), section)) {
      const md = await readFile(path.join(docsRoot, rel), 'utf8');
      const base = path.basename(rel);
      const title = extractTitle(md, path.basename(rel, '.md'));
      headings[base] = parseHeadings(md);
      rawByBase[base] = md;
      files.push({ rel, base, md, title });
    }
  }

  // Examples corpus (chunk-aligned records), emitted as the examples.json artifact.
  // Token expansion no longer needs it here: previews were already rendered into the
  // docs by syncPreviews() above, so Pass 2 just strips the token+preview markers.
  const examplesMap = parseExamples(rawByBase['examples.md'] || '');

  // Identify the assembler parent (the doc carrying `<!-- assemble: -->`
  // directives) and the siblings it inlines. Inlined siblings are NOT written as
  // standalone pages — they live inside the parent's single page.
  let parentRel = null;
  const inlined = new Set();
  for (const f of files) {
    const names = [...f.md.matchAll(/<!--\s*assemble:\s*([A-Za-z0-9_.-]+)\s*-->/g)].map((m) => m[1]);
    if (names.length) {
      parentRel = f.rel;
      names.forEach((n) => inlined.add(n));
    }
  }

  const entries = parseDictionary(rawByBase['dictionary.md']);
  attachAudio(entries);

  // Pass 2: transform + write. The parent is assembled (siblings inlined); other
  // docs are stripped as-is; inlined siblings are skipped.
  let pages = 0;
  const written = new Set();
  for (const { rel, base, md, title } of files) {
    if (inlined.has(base) || SKIP_PAGE.has(base)) continue;

    let body;
    if (rel === parentRel) {
      const asm = assembleParent(base, md, rawByBase);
      body = asm.body;
      // Re-slug the combined heading stream with one slugger and rebuild the
      // per-doc number/EID maps for the parent + every inlined sibling, so cross
      // refs to those docs resolve to anchors on the assembled page.
      const combinedMaps = {};
      for (const h of slugHeadingStream(asm.headingStream)) {
        const key = headingKey(h.text);
        if (!key) continue;
        (combinedMaps[h.sourceDoc] ||= {})[key] = h.slug;
      }
      for (const [doc, map] of Object.entries(combinedMaps)) headings[doc] = map;
    } else {
      body = stripDoc(md);
    }

    // Previews were rendered into the docs by syncPreviews(); collapse each
    // token+preview pair to just the rendered content for the page.
    // An example that can't be shown is dropped from the page and reported
    // (fatal under STRICT_CONTENT=1), rather than printing a marker to readers.
    body = stripExamples(body, (eid, why) =>
      contentIssue(`docs/${base}`, `transcluded example ${eid} ${why} — left out of the page`)
    );

    if (base === 'dictionary.md') body = addHearButtons(body, entries);

    const out = buildFrontmatter(rel, title) + body;
    const destAbs = path.join(outRoot, rel);
    await mkdir(path.dirname(destAbs), { recursive: true });
    await writeIfChanged(destAbs, out);
    written.add(rel.replace(/\\/g, '/'));
    pages++;
  }
  // pages whose doc is gone (or is inlined now)
  for (const s of SECTIONS) {
    for (const rel of await listMarkdown(path.join(outRoot, s), s)) {
      if (!written.has(rel)) await rm(path.join(outRoot, rel));
    }
  }

  const read = (rel) => readFile(path.join(docsRoot, rel), 'utf8');
  const glosses = parseGlosses(await read('reference/terminology-registry.md'));
  const examples = examplesMap;

  // entries-by-headword for O(1) lookup in the plugin.
  const entryMap = {};
  for (const { definition, ...e } of entries) entryMap[e.headword] = e; // definition: entry-cards.json only

  // Fill in exampleIds for entries without an explicit <!-- example: --> token by
  // exact chunk match: an example cites an entry if one of its conlang chunks,
  // stripped of punctuation and case, equals the headword (parentheticals dropped).
  // Deliberately conservative — inflected forms won't match; explicit tokens win.
  const normChunk = (s) => s.toLowerCase().replace(/[.,!?"“”‘’;:()]/g, '').trim();
  for (const e of entries) {
    if (e.exampleIds.length) continue;
    const head = normChunk(e.headword.replace(/\s*\(.*\)$/, ''));
    if (!head) continue;
    for (const [eid, ex] of Object.entries(examplesMap)) {
      if (ex.segments.some((seg) => normChunk(seg.cl) === head)) {
        e.exampleIds.push(eid);
        if (e.exampleIds.length >= 3) break;
      }
    }
  }

  const artifacts = {
    headings,
    entries: entryMap,
    glosses,
    examples,
    // Just the headword strings, for the diacritic typer's client-side
    // "is this a known word" highlighting — a much smaller payload than
    // entries.json, and page-scoped (see DiacriticTyper.astro) rather than
    // shipped in the site-wide inlined head script.
    headwords: Object.keys(entryMap),
  };
  for (const [name, data] of Object.entries(artifacts)) {
    await writeIfChanged(path.join(genRoot, `${name}.json`), JSON.stringify(data, null, 2) + '\n');
  }

  const cards = await buildEntryCards(entries, examples, BASE);
  await writeIfChanged(path.join(genRoot, 'entry-cards.json'), JSON.stringify(cards, null, 2) + '\n');

  console.log(
    `[build-content] ${pages} pages | ${entries.length} entries | ` +
      `${Object.keys(glosses).length} gloss tags | ${Object.keys(examples).length} examples`
  );

  // A respelled headword takes its picture away without a trace on the page, so say it here,
  // last and in a box, on every dev start and build (and stop a strict one).
  const lost = checkWordArt(entries).errs;
  if (lost.length) {
    console.error(`\n${'='.repeat(72)}\nPICTURES LOST: these drawings match no dictionary entry and are not shown.\n  ${lost.join('\n  ')}\nFix the slug in src/word-art/words/, then rerun.\n${'='.repeat(72)}\n`);
    if (isStrictContent()) process.exitCode = 1;
  }
}

// Run only when invoked directly (so the module can be imported for unit tests).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().catch((err) => {
    console.error('[build-content] failed:', err);
    process.exit(1);
  });
}
