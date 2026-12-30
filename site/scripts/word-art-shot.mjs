// Screenshot the word-art sheet headlessly, so a drawing can be checked by eye.
//
//   node scripts/word-art-shot.mjs --ids coffee,egg --out <file.png>       # filmstrips (every frame)
//   node scripts/word-art-shot.mjs --theme food --out <file.png>
//   node scripts/word-art-shot.mjs --all --size 120 --out <file.png>
//   options: --size N (cell px, default 180), --boil 0..2, --grid (one cell each, frame 0, no strips)
//
// Serves site/src/ on a free localhost port and runs headless Edge (or Chrome)
// with SwiftShader WebGL, so the watercolour wash renders. Each run uses its
// own throwaway browser profile, so parallel runs don't collide. Prints the
// PNG path, or the page's error text if a drawing threw.
//   node scripts/word-art-shot.mjs --serve      # just serve; open /word-art/sheet.html yourself

import { createServer } from "node:http";
import { readFile, stat, mkdtemp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, "..", "src");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
const flag = (k) => args.includes("--" + k);

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".css": "text/css" };
const server = createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = path.normalize(path.join(ROOT, p));
    if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    if ((await stat(file)).isDirectory()) file = path.join(file, "sheet.html");
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" }).end(await readFile(file));
  } catch { res.writeHead(404).end("not found"); }
});
const port = await new Promise((ok) => server.listen(+(opt("port", 0)), "127.0.0.1", () => ok(server.address().port)));

if (flag("serve")) {
  console.log(`serving ${ROOT} — http://localhost:${port}/word-art/sheet.html`);
} else {
  const out = opt("out");
  if (!out) { console.error("--out <file.png> is required"); process.exit(2); }
  const size = +opt("size", 180), grid = flag("grid");
  const { loadArt } = await import(pathToFileURL(path.join(ROOT, "word-art", "dev-registry.js")).href);
  const { ART, errors: loadErrs } = await loadArt(null, "?t=" + Date.now());
  if (loadErrs.length) console.error("REGISTRY: " + loadErrs.join(" | "));
  let defs = Object.values(ART);
  const ids = opt("ids")?.split(",").map((s) => s.trim()).filter(Boolean);
  if (ids) { const miss = ids.filter((i) => !ART[i]); if (miss.length) { console.error("no drawing: " + miss.join(", ")); process.exit(1); } defs = ids.map((i) => ART[i]); }
  if (opt("theme")) defs = defs.filter((d) => d.theme === opt("theme"));
  if (!defs.length) { console.error("nothing to draw"); process.exit(1); }
  const themes = new Set(defs.map((d) => d.theme)).size;
  const frames = (d) => (d.idle?.frames || 1) + (d.tap?.frames || 0);
  let W, H;
  if (grid) { const cols = Math.max(1, Math.floor(1560 / (size + 14))); W = Math.min(defs.length, cols) * (size + 14) + 60; H = Math.ceil(defs.length / cols) * (size + 40) + themes * 60 + 120; }
  else { W = Math.max(...defs.map(frames)) * (size + 8) + 230; H = defs.length * (size + 30) + themes * 50 + 110; }
  W = Math.max(480, Math.min(W, 4000)); H = Math.min(H, 12000);
  const q = new URLSearchParams({ size: String(size), boil: opt("boil", "0") });
  if (!grid) q.set("strip", "1");
  if (ids) q.set("ids", ids.join(",")); else if (opt("theme")) q.set("theme", opt("theme"));
  if (grid) q.set("still", "1");
  const url = `http://127.0.0.1:${port}/word-art/sheet.html?${q}`;
  const browsers = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"];
  const exe = process.env.BROWSER_EXE || browsers.find((b) => existsSync(b));
  if (!exe) { console.error("no Edge/Chrome found (set BROWSER_EXE)"); process.exit(1); }
  const prof = await mkdtemp(path.join(tmpdir(), "wa-shot-"));
  const outAbs = path.resolve(out);
  const code = await new Promise((ok) => {
    const p = spawn(exe, ["--headless=new", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check", `--user-data-dir=${prof}`,
      "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", `--window-size=${W},${H}`,
      "--virtual-time-budget=20000", `--screenshot=${outAbs}`, url], { stdio: ["ignore", "ignore", "pipe"] });
    let err = ""; p.stderr.on("data", (d) => (err += d));
    const kill = setTimeout(() => p.kill(), 90000);
    p.on("exit", (c) => { clearTimeout(kill); if (c) console.error(err.slice(-800)); ok(c); });
  });
  await rm(prof, { recursive: true, force: true }).catch(() => {});
  // the page reports errors in its title and a <pre>; fetch it again cheaply via a dump to surface them
  const dump = await new Promise((ok) => {
    const p = spawn(exe, ["--headless=new", "--no-first-run", `--user-data-dir=${prof}-d`, "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--virtual-time-budget=20000", "--dump-dom", url], { stdio: ["ignore", "pipe", "ignore"] });
    let s = ""; p.stdout.on("data", (d) => (s += d)); p.on("exit", () => ok(s));
  });
  await rm(prof + "-d", { recursive: true, force: true }).catch(() => {});
  const errs = [...dump.matchAll(/<pre class="err">([\s\S]*?)<\/pre>/g)].map((m) => m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
  if (errs.length) console.error("PAGE ERRORS:\n" + errs.join("\n---\n"));
  if (!/<title>READY<\/title>/.test(dump)) console.error("page did not reach READY");
  console.log(code === 0 && existsSync(outAbs) ? `wrote ${outAbs} (${W}×${H})` : "screenshot failed");
  server.close();
  process.exit(errs.length ? 1 : 0);
}
