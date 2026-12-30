// Pictures of the test page, to look at:  node src/lib/lesson-parts/test/look.mjs <folder>
import { open } from './browser.mjs';
const dir = process.argv[2], page = await open('index.html', { w: 1280, h: 800 });
try {
  await page.until('window.T && document.fonts.status === "loaded" && [...document.images].every((i) => i.complete)');
  await page.sleep(900);
  await page.shot(`${dir}/desk-start.png`);
  for (const k of 'rim') await page.key(k);
  await page.sleep(250); await page.shot(`${dir}/desk-again.png`);
  await page.run(`T.type([T.form('coconut') + ', ' + T.form('in-cone')])`);
  for (const k of 'hohon') await page.key(k);
  await page.sleep(250); await page.shot(`${dir}/desk-missed.png`);
  for (const k of 't enhiia ho') await page.key(k);
  await page.key('Enter'); await page.sleep(1100); await page.shot(`${dir}/desk-finished.png`);
  await page.size(375, 720, true); await page.run(`T.type(T.texts(T.orders))`); await page.run('document.getElementById("out").textContent = ""');
  for (const k of (await page.run('T.orders[0].text')).slice(0, 24).normalize('NFD').replace(/\p{M}/gu, '')) await page.key(k);
  await page.sleep(300); await page.shot(`${dir}/phone.png`);
  const entry = { slug: 't', headword: 'benh', ipa: '/bɛn̥/', pos: 'n.', gloss: 'mint', html: '<h4>Etymology</h4><p>From <a class="cl-ref cl-dict" href="#x"><em>mint</em></a>, by regular changes.</p><h4>Definition</h4><ol><li>mint, the herb or the flavor.</li></ol>', audio: ['/a.mp3'] };
  await page.run(`window.fetch = async (u) => new Response(JSON.stringify(u.endsWith('index.json') ? { forms: { [T.form('mint')]: 't' } } : ${JSON.stringify(entry)}))`);
  const openIt = "T.pane.openEntry(T.form('mint'), { word: { form: T.form('mint'), gloss: 'mint' } })";
  await page.run(openIt); await page.sleep(500); await page.shot(`${dir}/phone-dictionary.png`);
  await page.run('T.pane.close()'); await page.size(1280, 800, false);
  await page.run("T.type([T.form('coconut')]), T.say(T.patterns['get-oneself'].form + ' ' + T.form('mint') + ', ' + T.form('one'))"); await page.sleep(400);
  await page.run(openIt); await page.sleep(500); await page.shot(`${dir}/desk-dictionary.png`);
  await page.click('.lp-fold'); await page.sleep(300); await page.shot(`${dir}/desk-folded.png`);
} finally { console.log(page.errors.join('\n')); await page.close(); }
