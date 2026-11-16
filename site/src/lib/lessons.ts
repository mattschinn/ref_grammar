// Build-time lesson resolver (lessons roadmap L3). Joins a lesson's EXXX
// references against the generated corpus artifacts, so lesson files never
// carry sentence content (planning/lessons-plan.md §7/§8). Also implements the
// "missing audio warns, never blocks" contract from plan §10.

import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import examples from '../generated/examples.json';
import entries from '../generated/entries.json';

const EXAMPLES = examples as Record<string, any>;
const ENTRIES = entries as Record<string, any>;

const publicDir = fileURLToPath(new URL('../../public/', import.meta.url));

/** One dialogue-ready sentence: corpus record + per-lesson staging. */
export interface ResolvedLine {
  eid: string;
  conlang: string;
  ipa: string;
  translation: string;
  /** chunk-aligned [conlang, etymology] pairs for the lineage reveal */
  segments: { cl: string; etym: string }[];
  /** site-absolute audio URL (per plan §10: keyed by EXXX, reusable everywhere) */
  audioUrl: string;
  /** false = author recording pending; the UI degrades, never blocks */
  audioExists: boolean;
}

export function resolveExample(eid: string, base: string): ResolvedLine {
  const ex = EXAMPLES[eid];
  if (!ex) throw new Error(`[lessons] unknown example ${eid} — not in examples.md`);
  const audioRel = `audio/examples/${eid}.mp3`;
  const audioExists = existsSync(publicDir + audioRel);
  if (!audioExists) console.warn(`[lessons] ${eid}: no author recording yet (${audioRel})`);
  return {
    eid,
    conlang: ex.conlang,
    ipa: /pending/i.test(ex.ipa) || /^[\s/—–-]*$/.test(ex.ipa || '') ? '' : ex.ipa,
    translation: ex.translation,
    segments: ex.segments || [],
    audioUrl: base + audioRel,
    audioExists,
  };
}

/** Dictionary lookup for the vocab strip — same data the grammar hover-cards use. */
export function resolveVocab(word: string, base: string) {
  const e = ENTRIES[word];
  if (!e) throw new Error(`[lessons] vocab word "${word}" is not a dictionary headword`);
  return {
    headword: e.headword,
    ipa: e.ipa,
    url: `${base}dictionary/dictionary/#${e.slug}`,
    // mirrors the card format remark-conlang.mjs builds for dictionary refs
    cardBody:
      [e.pos, e.ipa].filter(Boolean).join(' · ') + (e.shortDef ? ` — ${e.shortDef}` : ''),
  };
}

/** Every #lesson-tagged corpus sentence — the review deck's item pool. */
export function lessonExamplePool(base: string) {
  const pool: Record<string, { conlang: string; translation: string; etym: string; audioUrl: string; audioExists: boolean }> = {};
  for (const [eid, ex] of Object.entries(EXAMPLES)) {
    if (!(ex as any).tags?.includes('lesson')) continue;
    const r = resolveExample(eid, base);
    pool[eid] = {
      conlang: r.conlang,
      translation: r.translation,
      etym: r.segments.map((s) => s.etym).join(' ').trim(),
      audioUrl: r.audioUrl,
      audioExists: r.audioExists,
    };
  }
  return pool;
}
