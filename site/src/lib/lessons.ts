// Build-time lesson resolver (lessons roadmap L3). Joins a lesson's EXXX
// references against the generated corpus artifacts, so lesson files never
// carry sentence content (planning/lessons-plan.md §7/§8). Also implements the
// "missing audio warns, never blocks" contract from plan §10.
//
// Stale references degrade, never block: an example id or vocab headword that
// no longer resolves (e.g. after a respelling of the canon docs) drops that one
// line / chip / quiz item and is reported once through contentIssue()
// (src/lib/content-issues.mjs). A lesson left with no dialogue at all is not
// built. STRICT_CONTENT=1 turns every such report into a build failure.

import { existsSync } from 'node:fs';
import { publicDir } from './site-paths';
import examples from '../generated/examples.json';
import entries from '../generated/entries.json';
import { contentIssue } from './content-issues.mjs';

const EXAMPLES = examples as Record<string, any>;
const ENTRIES = entries as Record<string, any>;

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

const audioWarned = new Set<string>();

/** A corpus sentence by id, or null (reported) when `eid` isn't in examples.md. */
export function resolveExample(eid: string, base: string, scope = 'lessons', where = ''): ResolvedLine | null {
  const ex = EXAMPLES[eid];
  if (!ex) {
    contentIssue(scope, `${where ? `${where}: ` : ''}example ${eid} is not in examples.md — dropped`);
    return null;
  }
  const audioRel = `audio/examples/${eid}.mp3`;
  const audioExists = existsSync(publicDir + audioRel);
  if (!audioExists && !audioWarned.has(eid)) {
    audioWarned.add(eid);
    console.warn(`[lessons] ${eid}: no author recording yet (${audioRel})`);
  }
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

/** Dictionary lookup for the vocab strip — same data the grammar hover-cards use.
 *  Null (reported) when `word` is no longer a dictionary headword. */
export function resolveVocab(word: string, base: string, scope = 'lessons') {
  const e = ENTRIES[word];
  if (!e) {
    contentIssue(scope, `vocab word "${word}" is not a dictionary headword — chip dropped`);
    return null;
  }
  return {
    headword: e.headword,
    ipa: e.ipa,
    url: `${base}dictionary/dictionary/#${e.slug}`,
    // mirrors the card format remark-conlang.mjs builds for dictionary refs
    cardBody:
      [e.pos, e.ipa].filter(Boolean).join(' · ') + (e.shortDef ? ` — ${e.shortDef}` : ''),
  };
}

/** Lesson illustration id -> does public/img/lessons/<id>.svg exist? */
const imageExists = (id: string) => existsSync(`${publicDir}img/lessons/${id}.svg`);

/**
 * Resolve a whole `lessons` entry for its page. Every stale reference drops just
 * its own item; an activity goes only when its prompt or its right answer is gone,
 * or fewer than two choices survive. Returns null (reported) when no dialogue line
 * resolves, i.e. the lesson can't stand; the page and the lessons index skip it.
 */
export function resolveLesson(id: string, d: any, base: string) {
  const scope = `lessons/${id}`;
  const lines = d.dialogue.flatMap((ln: any, i: number) => {
    const r = resolveExample(ln.ex, base, scope, `dialogue line ${i + 1}`);
    // a line without its sentence goes whole (its picture with it)
    if (!r) return [];
    const image = imageExists(ln.image) ? ln.image : null;
    if (!image) contentIssue(scope, `dialogue line ${i + 1}: image "${ln.image}" not in public/img/lessons/ — picture dropped`);
    return [{
      ...r,
      speaker: ln.speaker,
      speakerName: d.speakers[ln.speaker]?.name ?? ln.speaker,
      hue: d.speakers[ln.speaker]?.hue ?? 'a',
      image,
    }];
  });
  if (!lines.length) {
    contentIssue(scope, 'no dialogue line resolves — lesson left out of the site');
    return null;
  }
  const byEid: Record<string, ResolvedLine> = Object.fromEntries(lines.map((l: ResolvedLine) => [l.eid, l]));
  const sentence = (eid: string, where: string) => byEid[eid] ?? resolveExample(eid, base, scope, where);
  const known = (eid: string) => Boolean(byEid[eid] || EXAMPLES[eid]);

  // One report per activity: it keeps its slot only if its prompt and its right
  // answer (choices[0]; the player shuffles) resolve and two or more choices survive.
  const activities = d.activities.flatMap((a: any, i: number) => {
    const where = `activity ${i + 1} (${a.type})`;
    const ok = a.type === 'picture-choice' ? imageExists : known;
    const bad: string[] = a.choices.filter((c: string) => !ok(c));
    const promptOk = known(a.prompt);
    if (!promptOk || !ok(a.choices[0]) || a.choices.length - bad.length < 2) {
      const what = [...(promptOk ? [] : [`prompt ${a.prompt}`]), ...bad].join(', ');
      contentIssue(scope, `${where}: ${what} unresolved — activity dropped`);
      return [];
    }
    if (bad.length) contentIssue(scope, `${where}: choice ${bad.join(', ')} unresolved — left out of the choices`);
    const kept: string[] = a.choices.filter(ok);
    return [{
      type: a.type,
      prompt: sentence(a.prompt, where)!,
      choices: a.type === 'picture-choice' ? kept : kept.map((c) => sentence(c, where)!),
    }];
  });

  const speakLines = d.speak.flatMap((eid: string) => {
    const r = sentence(eid, 'speak');
    return r ? [r] : [];
  });
  const vocab = d.vocab.flatMap((v: any) => {
    const r = resolveVocab(v.word, base, scope);
    return r ? [{ ...v, ...r }] : [];
  });
  return { lines, activities, speakLines, vocab };
}

/** Every #lesson-tagged corpus sentence — the review deck's item pool. */
export function lessonExamplePool(base: string) {
  const pool: Record<string, { conlang: string; translation: string; etym: string; audioUrl: string; audioExists: boolean }> = {};
  for (const [eid, ex] of Object.entries(EXAMPLES)) {
    if (!(ex as any).tags?.includes('lesson')) continue;
    const r = resolveExample(eid, base)!; // iterating the corpus itself: always resolves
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
