// The test page: each part on its own, with real lesson forms read from the lesson file.
// (Forms are parsed roughly from the YAML; the site itself reads them properly.)
import { createTypewriter, typewriterSounds, type TypingResult } from '../typewriter';
import { createDictionaryPane, bubbleContent, readIndex } from '../dictionary-pane';
import { acceptedOrders, fitsSomeOrder, ordersSoFar, endedUpWith, outcomeProblem, articleProblem, clipsToPlay, texts } from '../sentence-match';
import { parseTreat } from '../../stage/treat';
import YAML4 from '../../../content/picture-lessons/c1-l4.yaml?raw';
import YAML7 from '../../../content/picture-lessons/c1-l7.yaml?raw';

const forms: Record<string, { form: string; gloss: string }> = {};
for (const m of (YAML4 + YAML7).matchAll(/\{ id: ([\w-]+),.*?form: "([^"]+)",\s*gloss: "([^"]*)"/g)) forms[m[1]] = { form: m[2], gloss: m[3] };
forms.a ??= { form: 'a', gloss: 'a' }; // the article, until a lesson has it
const patterns: any = {};
for (const m of YAML7.matchAll(/^  (go-ahead|get-oneself|end-up|get):[^\n]*\n\s+form: "([^"]+)"\s*\n\s+gloss: "([^"]*)"/gm)) patterns[m[1]] = { form: m[2], gloss: m[3], frame: m[1] };
const form = (id: string) => forms[id].form;

const below = document.querySelector<HTMLElement>('.pl-below')!, bubble = document.querySelector<HTMLElement>('.pl-bubble')!, out = document.getElementById('out')!;
const heard: string[] = [], results: TypingResult[] = [];
let ctx: AudioContext | null = null;
const tone = (freqs: number[], dur = 0.11, type: OscillatorType = 'sine', gain = 0.07) => {
  try { ctx ??= new AudioContext(); freqs.forEach((f, i) => { const o = ctx!.createOscillator(), g = ctx!.createGain(), t = ctx!.currentTime + i * dur * 0.9; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur * 1.6); o.connect(g).connect(ctx!.destination); o.start(t); o.stop(t + dur * 1.7); }); } catch {}
};
const raw = typewriterSounds(tone), sounds = Object.fromEntries(Object.entries(raw).map(([k, f]) => [k, () => { heard.push(k); f!(); }]));
let ctl = new AbortController(), words: string[] = [], lessonClicks = 0;
document.querySelector('.pl-lesson')!.addEventListener('click', () => lessonClicks++);

const pane = createDictionaryPane({ base: '/ref_grammar/', speaker: () => { const a = bubble.getBoundingClientRect(), b = document.querySelector('.who')!.getBoundingClientRect(); const l = Math.min(a.left, b.left); return new DOMRect(l, a.top, Math.max(a.right, b.right) - l, 10); } });
function say(text: string) {
  bubble.replaceChildren(bubbleContent({ base: '/ref_grammar/', text, word: (f) => ({ gloss: Object.values(forms).find((w) => w.form === f)?.gloss }), open: pane.openEntry, play: () => { heard.push('play'); } }));
}
function type(answers: string[]) {
  ctl.abort();
  ctl = new AbortController();
  heard.length = results.length = 0;
  words = [];
  return createTypewriter(below, { answers, sounds, signal: ctl.signal, onDone: (r) => { results.push(r); out.textContent = JSON.stringify(r, null, 1); say(r.answer); }, onWords: (w) => { words = w; } });
}
const treat = parseTreat('cup:mint+mint*')!, orders = acceptedOrders('get-oneself', patterns['get-oneself'], treat, ['count', 'vessel', 'topping'], form);
const demos: Record<string, () => void> = {
  'two orders': () => type(texts(orders)), coconut: () => type([form('coconut')]), 'in a cone': () => type([form('in-cone')]), 'doubled letter': () => type([patterns['get-oneself'].form]),
  abort: () => ctl.abort(), entry: () => void pane.openEntry(form('mint'), { word: { form: form('mint'), gloss: forms.mint.gloss } }),
};
for (const [n, f] of Object.entries(demos)) { const b = document.createElement('button'); b.textContent = n; b.onclick = f; document.getElementById('nav')!.append(b); }
say(orders[0].text);
if (!location.search.includes('bare')) demos['two orders']();
Object.assign(window, { T: { type, say, pane, heard, results, forms, patterns, form, orders, acceptedOrders, endedUpWith, outcomeProblem, articleProblem, clipsToPlay, fitsSomeOrder, ordersSoFar, texts, parseTreat, readIndex, abort: () => ctl.abort(), get words() { return words; }, get lessonClicks() { return lessonClicks; } } });
