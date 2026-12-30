// The one table of picture-lesson step types: what each step teaches, asks and says.
// The checker knows nothing about steps except what is written here. When a step type is
// added to site/src/content.config.ts, add it here too: check-lessons.mjs stops on a
// type (or a mode) it doesn't find, because a step it can't read would hide mistakes.
//
// Each entry is (step, tools) => { events, clips, turn, stage }
//   events  what the learner meets, in order: [act, item, alone]
//             act    'meet'   shown by itself with its picture
//                    'hear'   said, but inside a sentence or as an aside
//                    'test'   the learner picks it, from tiles or by understanding
//                    'spell'  the learner types it
//                    'offer'  only a wrong answer
//             item   a word id, or "frame:<frame>" for a verb frame
//             alone  true when the word is asked for by itself, not as part of a sentence
//   clips   the recordings the step plays: [key, who]
//   turn    whoever has their turn at the counter or past it (one turn each per section)
//   stage   'meet' | 'practice' | 'sentence' | 'scene' | 'game'
//
// tools: { moment(id), clipsFor, wordIds, endedUpWith, whatWentWrong, treat(text), form(id), patterns, lead(cast), kids, flavors, CLIP_PREFIX }

/** The recording of a sentence start by itself. (Most are their CLIP_PREFIX: "ended".) */
export const ALONE = { 'go-ahead': 'pattern', 'get-oneself': 'got', 'end-up': 'ended', 'got-me': 'got-me' };

/** What a mode asks of the learner. */
const MODE = { listen: 'hear', drag: 'test', type: 'spell' };
const ask = (mode) => MODE[mode] ?? (() => { throw new Error(`unknown mode "${mode}"`); })();
const offers = (ids = []) => ids.map((id) => ['offer', id, true]);
/** The items of a sentence about an ice cream. */
const sentence = (act, frame, text, parts, t) => [...(frame ? [[act, `frame:${frame}`, false]] : []), ...t.wordIds(t.treat(text), parts ?? []).map((w) => [act, w, false])];
const said = (frame, text, parts, who, t) => t.clipsFor(frame, t.treat(text), parts ?? []).map((k) => [k, who]);
/** How it went: "got myself", "ended up with" (only what went wrong is named), or, with `by`, "mom got me". */
function told(act, has, wanted, parts, who, t, by) {
  const frame = by ? 'got-me' : outcome(wanted, has, parts, t);
  if (frame === 'end-up') {
    const o = t.endedUpWith(t.patterns['end-up'], t.treat(has), t.treat(wanted), parts ?? [], t.form)[0];
    if (!o) throw new Error(`no "ended up with" sentence for ${has} when ${wanted} was wanted`);
    return { events: [[act, 'frame:end-up', false], ...o.ids.map((w) => [act, w, false])], clips: (o.whole ?? o.clips).map((k) => [k, who]) };
  }
  const subject = by ? [[act, t.patterns['got-me'].subject, false]] : [];
  return { events: [...subject, ...sentence(act, frame, has, parts, t)], clips: said(frame, has, parts, who, t) };
}
/** "Got myself" when it is just what they wanted (or nobody asked), else "ended up with". A cup or cone they never mentioned (parts) is no mistake. */
const outcome = (wanted, has, parts, t) => (wanted && t.whatWentWrong(t.treat(has), t.treat(wanted), parts ?? []).length ? 'end-up' : 'get-oneself');

function line(l, t) {
  if (l.ask) return { events: [['hear', l.say, false]], clips: [[`ask-${l.say}`, l.who]] };
  if (!Array.isArray(l.say)) return { events: [['meet', l.say, true]], clips: [[l.clip ?? l.say, l.who, l.say]] };
  const clips = [];
  l.say.forEach((k, i) => {
    if (k.startsWith('frame:')) return;
    // "Baam rímmii benh" is one recording, its subject included
    const after = l.say[i + 1];
    if (after?.startsWith('frame:') && t.patterns[after.slice(6)]?.subject === k) return;
    const before = l.say[i - 1];
    clips.push([before?.startsWith('frame:') && t.flavors.includes(k) ? `${t.CLIP_PREFIX[before.slice(6)]}-${k}` : k, l.who]);
  });
  return { events: l.say.map((k) => ['hear', k, false]), clips };
}
const meetOne = (item, who) => ({ events: [['meet', item, true]], clips: [[item, who]], stage: 'meet' });
/** "in a cup" spelled by itself spells "in" and "a" too. */
const inside = (item) => (/^in-(cup|cone)$/.test(item) ? ['in', 'a'] : []);
const nameOne = (item, who, s) => ({ events: [...offers(s.options?.slice(1)), ...[item, ...inside(item)].map((x) => [ask(s.mode), x, true])], clips: [[item, who]], stage: 'practice' });

/** A sentence start: a frame, or the words of a phrase ([in, a]). What it says with a picture, and who says it. */
const starts = (start) => [start].flat();
function withEnd(start, pic, who, wants, t) {
  if (Array.isArray(start)) return { ends: [`in-${t.treat(pic).vessel}`], clips: [[`in-${t.treat(pic).vessel}`, who]] };
  const frame = start.slice(6);
  return { ends: [t.treat(pic).flavors[0]], clips: frame === 'end-up' ? told('hear', pic, wants, [], who, t).clips : said(frame, pic, [], who, t) };
}
const alone = (start, who) => (Array.isArray(start) ? [] : [[ALONE[start.slice(6)], who]]);

export const STEP_TYPES = {
  // a section marker, never a slide
  phase: () => ({}),

  present(s, t) {
    const ls = t.moment(s.moment).lines.map((l) => line(l, t));
    return { events: ls.flatMap((l) => l.events), clips: ls.flatMap((l) => l.clips), stage: 'meet' };
  },
  bubble(s, t) {
    const lines = t.moment(s.moment).lines, before = lines.slice(Math.max(0, s.blank - 1), s.blank).map((l) => line(l, t));
    const heard = before.flatMap((l) => l.events.map(([, item]) => ['hear', item, false]));
    return { events: [...heard, ...offers(s.options?.slice(1)), [ask(s.mode), lines[s.blank].say, true]], clips: [...before.flatMap((l) => l.clips), ...line(lines[s.blank], t).clips], stage: 'practice' };
  },
  'flavor-meet': (s, t) => meetOne(s.flavor, t.lead(s.cast)),
  'flavor-name': (s, t) => nameOne(s.flavor, t.lead(s.cast), s),
  'word-meet': (s) => meetOne(s.word, s.who),
  'word-name': (s) => nameOne(s.word, s.who, s),
  // a frame's tile is the frame alone; once it is right, the whole sentence is written and said
  match: (s, t) => ({
    events: s.items.map((i) => ['test', i.say, true]),
    clips: s.items.flatMap((i) => (i.say.startsWith('frame:') ? withEnd(i.say, i.holds ?? i.wants, i.who, i.wants, t).clips : [[i.say, i.who]])),
    stage: 'practice',
  }),
  // a sentence start said with two different ends, then alone
  'start-meet'(s, t) {
    const both = s.pics.map((p) => withEnd(s.start, p, s.who, s.wants, t)), phrase = Array.isArray(s.start);
    return { events: [...both.flatMap((x) => x.ends.map((w) => [phrase ? 'meet' : 'hear', w, phrase])), ...starts(s.start).map((x) => ['meet', x, true])], clips: [...both.flatMap((x) => x.clips), ...alone(s.start, s.who)], stage: 'meet' };
  },
  // the start is asked for, its end already written. options: wrong tiles only
  'start-name'(s, t) {
    const w = withEnd(s.start, s.pic, s.who, s.wants, t);
    return { events: [...offers(s.options), ...starts(s.start).map((x) => [ask(s.mode), x, true]), ...(Array.isArray(s.start) ? [] : w.ends.map((x) => ['hear', x, false]))], clips: w.clips, stage: 'practice' };
  },
  // a moment played through, the learner saying some of its lines
  scene(s, t) {
    const asks = new Map(s.asks.map((a) => [a.line, a])), ls = t.moment(s.moment).lines;
    for (const n of asks.keys()) if (!ls[n]) throw new Error(`moment ${s.moment} has no line ${n}`);
    return {
      events: ls.flatMap((l, i) => {
        const a = asks.get(i), one = !Array.isArray(l.say);
        return [...offers(a?.options?.slice(1)), ...offers(a?.distractors), ...[l.say].flat().map((k) => [a ? ask(a.mode) : 'hear', k, !!a && one])];
      }),
      clips: ls.flatMap((l) => line(l, t).clips), stage: 'scene',
    };
  },

  // the learner keeps the shop: hears an order, picks the flavour
  'order-listen': (s) => ({ events: [['hear', 'frame:go-ahead', false], ...offers(s.options?.slice(1)), ['test', s.flavor, false]], clips: [[`pattern-${s.flavor}`, s.customer]], turn: s.customer, stage: 'sentence' }),
  'order-say': (s) => ({ events: [...offers(s.distractors), [ask(s.mode), 'frame:go-ahead', false], [ask(s.mode), s.flavor, false]], clips: [[`pattern-${s.flavor}`, s.customer]], turn: s.customer, stage: 'sentence' }),
  // a claim about an ice cream: yes or no?
  judge(s, t) {
    const answer = s.has === s.says ? 'yes' : 'no', claim = told('test', s.says, s.wanted, s.parts, s.customer, t);
    return { events: [...claim.events, ['test', answer, true]], clips: [...claim.clips, [answer, s.customer], ...told('hear', s.has, s.wanted, s.parts, s.customer, t).clips], turn: s.customer, stage: 'sentence' };
  },
  tell(s, t) {
    const x = told(ask(s.mode), s.has, s.wanted, s.parts, s.customer, t, s.by);
    return { events: [...offers(s.distractors), ...x.events], clips: x.clips, turn: s.customer, stage: 'sentence' };
  },
  build: (s, t) => ({ events: [...offers(s.distractors), ...sentence(ask(s.mode), null, s.pic, s.parts, t)], clips: said(null, s.pic, s.parts, s.who, t), stage: 'sentence' }),
  // the whole visit: the order, then how it went
  chain(s, t) {
    const act = ask(s.mode), x = told(act, s.gets ?? s.order, s.order, s.parts, s.customer, t);
    return { events: [...offers(s.distractors), ...sentence(act, 'go-ahead', s.order, s.parts, t), ...x.events], clips: [...said('go-ahead', s.order, s.parts, s.customer, t), ...x.clips], turn: s.customer, stage: 'scene' };
  },
  // the mini-game: any order, any outcome, any child
  serve(s, t) {
    const words = [...t.flavors, 'one', 'two', 'three', 'in-cone', 'in-cup', 'with-sprinkles'];
    const keys = [...t.flavors.flatMap((f) => ['pattern', 'got', 'ended'].map((p) => `${p}-${f}`)), ...words.slice(t.flavors.length), 'uu', 'iip', 'ended-cup', 'ended-cone', 'ended-one-scoop', 'ended-two-scoops', 'ended-three-scoops'];
    return { events: [['test', 'frame:go-ahead', false], ...words.map((w) => ['test', w, false]), ...['frame:get-oneself', 'frame:end-up', 'uu', 'iip', 'a', 'cup', 'cone'].map((w) => ['hear', w, false])], clips: t.kids.flatMap((who) => keys.map((k) => [k, who])), stage: 'game' };
  },
};
