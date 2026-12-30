// Build-time explore resolver: joins dictionary entries against word photos
// (src/data/word-images.json, written by tools/fetch-word-images.ps1), author
// recordings (entry.audio, resolved by scripts/entry-audio.mjs), and each word's first linked example. Powers /explore/ (the word
// wander) and the /explore/[domain]/ picture grids.
//
// Stale keys degrade, never block: a photo keyed to a headword the dictionary no
// longer has (e.g. after a respelling), a photo file that's missing, or a drawing
// whose slug matches no entry simply isn't shown, and is reported once through
// contentIssue() (src/lib/content-issues.mjs; STRICT_CONTENT=1 fails on it).

import { existsSync } from 'node:fs';
import { publicDir } from './site-paths';
import entries from '../generated/entries.json';
import examples from '../generated/examples.json';
import images from '../data/word-images.json';
// @ts-ignore — plain JS registry (DOM-free), shared with the browser runtime
import { artForSlug, ART } from '../word-art/index.js';
import { contentIssue } from './content-issues.mjs';

const ENTRIES = entries as Record<string, any>;
const EXAMPLES = examples as Record<string, any>;
const IMAGES = images as Record<string, any>;

/** Display names for the dictionary's Domains labels (dictionary.md §1).
 *  Reads naturally after "more …": "more food", "more little words". */
export const DOMAIN_LABELS: Record<string, string> = {
  food: 'food',
  produce: 'fruit & veg',
  drink: 'drinks',
  kitchen: 'the kitchen',
  home: 'around the house',
  time: 'time words',
  weather: 'weather',
  talking: 'talking',
  sounds: 'sounds & ideophones',
  feelings: 'feelings',
  mind: 'the mind',
  people: 'people',
  body: 'the body',
  nature: 'the natural world',
  travel: 'coming & going',
  places: 'places',
  music: 'music',
  work: 'work & money',
  health: 'aches & ailments',
  hedges: 'hedges & softeners',
  'little-words': 'little words',
  qualities: 'sizes & qualities',
  having: 'having & giving',
  play: 'games & play',
};

export interface ExploreWord {
  head: string;
  slug: string;
  pos: string;
  ipa: string;
  def: string;
  domains: string[];
  /** hand-drawn pictures (src/word-art), in sense order: drawing id + the sense it shows */
  art?: { id: string; en: string; tap: boolean }[];
  /** site-absolute photo URL (only words in the image manifest) */
  img?: string;
  credit?: { creator: string; license: string; source: string; licenseUrl: string };
  /** site-absolute author-recording URL (entry.audio: scripts/entry-audio.mjs) */
  audio?: string;
  ex?: { segments: { cl: string; etym: string }[]; translation: string };
}

/** First-sense gloss, cleaned for the big card. */
function cleanDef(shortDef: string): string {
  return shortDef.split(/\s+2\.\s+/)[0].replace(/\s*—\s*$/, '').trim();
}

let staleKeysReported = false;
/** Report manifest/drawing keys that no dictionary entry picks up (once per build). */
function reportStaleKeys() {
  if (staleKeysReported) return;
  staleKeysReported = true;
  for (const head of Object.keys(IMAGES)) {
    if (!ENTRIES[head]) contentIssue('data/word-images.json', `"${head}" is not a dictionary headword — photo not shown`);
  }
  const slugs = new Set(Object.values(ENTRIES).map((e: any) => e.slug));
  for (const def of Object.values<any>(ART)) {
    for (const s of ([] as string[]).concat(def.slug)) {
      if (!slugs.has(s)) contentIssue(`word-art/${def.theme}`, `drawing "${def.id}": slug "${s}" is not in the dictionary — drawing not shown`);
    }
  }
}

export function buildExploreWords(base: string): ExploreWord[] {
  reportStaleKeys();
  const out: ExploreWord[] = [];
  for (const e of Object.values(ENTRIES)) {
    if (!e.shortDef) continue; // stubs without a definition can't be a card
    const w: ExploreWord = {
      head: e.headword,
      slug: e.slug,
      pos: e.pos,
      ipa: /open/i.test(e.ipa || '') ? '' : e.ipa,
      def: cleanDef(e.shortDef),
      domains: e.domains || [],
    };
    const ids: string[] = artForSlug(e.slug);
    if (ids.length) w.art = ids.map((id) => ({ id, en: (ART as any)[id].en || '', tap: !!(ART as any)[id].tap }));
    const im = IMAGES[e.headword];
    if (im && !existsSync(publicDir + im.file)) {
      contentIssue('data/word-images.json', `"${e.headword}": photo file public/${im.file} is missing — photo not shown`);
    } else if (im) {
      w.img = base + im.file;
      w.credit = { creator: im.creator, license: im.license, source: im.source, licenseUrl: im.licenseUrl };
    }
    if (e.audio) w.audio = base + e.audio[0];
    const eid = (e.exampleIds || [])[0];
    if (eid && EXAMPLES[eid]) {
      w.ex = { segments: EXAMPLES[eid].segments, translation: EXAMPLES[eid].translation };
    }
    out.push(w);
  }
  return out;
}

/** domain slug -> words carrying it (only domains that actually occur). */
export function domainIndex(words: ExploreWord[]): Map<string, ExploreWord[]> {
  const idx = new Map<string, ExploreWord[]>();
  for (const w of words) {
    for (const d of w.domains) {
      if (!idx.has(d)) idx.set(d, []);
      idx.get(d)!.push(w);
    }
  }
  return idx;
}
