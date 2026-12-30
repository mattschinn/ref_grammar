// A dev server for this folder's own test pages, and a headless browser to drive them.
//   node src/lib/lesson-parts/test/browser.mjs     # only the server: open the address it prints
// Nothing here is part of the site.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const site = fileURLToPath(new URL('../../../../', import.meta.url));
const HERE = '/ref_grammar/src/lib/lesson-parts/test/';
const PORT = 4416;
/** the real dictionary entries, as the site's endpoint gives them (src/pages/dictionary/entries/) */
const realEntries = { name: 'entries', configureServer(s) { s.middlewares.use(async (q, r, next) => {
  const slug = decodeURIComponent(q.url).match(/\/dictionary\/entries\/(.+)\.json$/)?.[1];
  if (!slug) return next();
  const data = JSON.parse(await readFile(path.join(site, 'src/generated/entry-cards.json'), 'utf8')), got = slug === 'index' ? data.forms : data.cards.find((c) => c.slug === slug);
  r.statusCode = got ? 200 : 404;
  r.setHeader('content-type', 'application/json');
  r.end(JSON.stringify(got ?? null));
}); } };
export async function serve() {
  const s = await createServer({ configFile: false, root: site, base: '/ref_grammar/', publicDir: 'public', cacheDir: path.join(tmpdir(), 'lesson-parts-vite'), logLevel: 'error', server: { port: PORT, strictPort: true, hmr: false }, plugins: [realEntries] , optimizeDeps: { noDiscovery: true, include: [] } });
  await s.listen();
  return s;
}
const EXE = [process.env.BROWSER_EXE, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((b) => b && existsSync(b));

/** The test page `file`, with a server of its own. */
export async function open(file, opts = {}) {
  const server = await serve(), page = await browse(`http://localhost:${PORT}${HERE}${file}`, opts);
  return { ...page, close: async () => { await page.close(); await server.close(); } };
}
/** A headless browser on `url`. init: JavaScript to run before the page's own. angle: 'swiftshader' (no graphics card) or 'default'. (scripts/play-lessons.mjs uses it too.) */
export async function browse(url, { w = 1280, h = 800, phone = false, init = '', angle = 'swiftshader' } = {}) {
  const prof = await mkdtemp(path.join(tmpdir(), 'lesson-parts-'));
  const p = spawn(EXE, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--autoplay-policy=no-user-gesture-required', '--mute-audio', `--use-angle=${angle}`, '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--remote-debugging-port=0', `--user-data-dir=${prof}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const at = await new Promise((ok, no) => { let t = ''; p.stderr.on('data', (d) => { t += d; const m = t.match(/ws:\/\/[^\s]+/); if (m) ok(m[0]); }); p.on('exit', () => no(new Error('the browser did not start'))); });
  const list = await (await fetch(`http://127.0.0.1:${new URL(at).port}/json`)).json();
  const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((ok) => ws.addEventListener('open', ok, { once: true }));
  let id = 0;
  const wait = new Map(), errors = [];
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (d.id) { const f = wait.get(d.id); wait.delete(d.id); d.error ? f.no(new Error(d.error.message)) : f.ok(d.result); }
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(`${d.params.entry.text} ${d.params.entry.url ?? ''}`);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.description ?? a.value).join(' '));
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
  });
  const send = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable');
  await send('Page.enable');
  if (init) { await send('Log.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: init }); }
  const size = (w, h, phone) => Promise.all([send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: phone ? 2 : 1, mobile: phone }), send('Emulation.setTouchEmulationEnabled', { enabled: phone })]);
  await size(w, h, phone);
  await send('Page.navigate', { url });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const run = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  const until = async (js, ms = 15000) => { for (const end = Date.now() + ms; ;) { const v = await run(js).catch(() => null); if (v) return v; if (Date.now() > end) throw new Error(`waited in vain for ${js}\n${errors.join('\n')}`); await sleep(60); } };
  const middle = (sel) => run(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  return {
    send, run, until, sleep, size, errors,
    /** the mouse (or a finger) at a point of the page: 'down', 'move', 'up' */
    async point(what, p) {
      if (phone) await send('Input.dispatchTouchEvent', { type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[what], touchPoints: what === 'up' ? [] : [p] });
      else await send('Input.dispatchMouseEvent', { type: { down: 'mousePressed', move: 'mouseMoved', up: 'mouseReleased' }[what], ...p, button: 'left', buttons: what === 'up' ? 0 : 1, clickCount: 1 });
    },
    /** a real key press: 'a', ' ', 'Backspace', 'Enter', 'Escape', 'Tab' */
    async key(k) {
      const code = { ' ': 'Space' }[k] ?? (/^[a-z]$/i.test(k) ? 'Key' + k.toUpperCase() : k), vk = { Backspace: 8, Tab: 9, Enter: 13, Escape: 27, ' ': 32 }[k] ?? k.toUpperCase().charCodeAt(0);
      const text = k === 'Enter' ? '\r' : [...k].length === 1 ? k : undefined;
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, text });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
    },
    async click(sel) { const p = await middle(sel); for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, ...p, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: 1 }); },
    async tap(sel) { const p = await middle(sel); await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); },
    async shot(file) { const r = await send('Page.captureScreenshot', { format: 'png' }); (await import('node:fs')).writeFileSync(file, Buffer.from(r.data, 'base64')); },
    async close() { ws.close(); p.kill(); await new Promise((ok) => (p.exitCode === null ? p.once('exit', ok) : ok())); await rm(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {}); },
  };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) { await serve(); console.log(`http://localhost:${PORT}${HERE}index.html`); }
