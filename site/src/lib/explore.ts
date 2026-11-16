// Build-time explore resolver: joins dictionary entries against word photos
// (src/data/word-images.json, written by tools/fetch-word-images.ps1), author
// recordings (public/audio/words/<slug>.mp3 — same degrade-never-block contract
// as lessons), and each word's first linked example. Powers /explore/ (the word
// wander) and the /explore/[domain]/ picture grids.

import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import entries from '../generated/entries.json';
import examples from '../generated/examples.json';
import images from '../data/word-images.json';

const ENTRIES = entries as Record<string, any>;
const EXAMPLES = examples as Record<string, any>;
const IMAGES = images as Record<string, any>;

const publicDir = fileURLToPath(new URL('../../public/', import.meta.url));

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
  /** site-absolute photo URL (only words in the image manifest) */
  img?: string;
  credit?: { creator: string; license: string; source: string; licenseUrl: string };
  /** site-absolute author-recording URL (public/audio/words/<slug>.mp3) */
  audio?: string;
  ex?: { segments: { cl: string; etym: string }[]; translation: string };
}

/** First-sense gloss, cleaned for the big card. */
function cleanDef(shortDef: string): string {
  return shortDef.split(/\s+2\.\s+/)[0].replace(/\s*—\s*$/, '').trim();
}

export function buildExploreWords(base: string): ExploreWord[] {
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
    const im = IMAGES[e.headword];
    if (im) {
      w.img = base + im.file;
      w.credit = { creator: im.creator, license: im.license, source: im.source, licenseUrl: im.licenseUrl };
    }
    const audioRel = `audio/words/${e.slug}.mp3`;
    if (existsSync(publicDir + audioRel)) w.audio = base + audioRel + '';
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
