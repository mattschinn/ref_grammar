// Screenshot a page of a RUNNING astro dev server headlessly, so a stage set
// (or any canvas page) can be checked by eye.
//
//   node scripts/stage-shot.mjs --url "/lessons/stage-sets/?set=counter&geom=1" --out shot.png
//   options: --port 4410 (the dev server's port), --w 1600 --h 1000 (window, CSS px),
//            --dpr 2 (device scale factor, to see a phone's density), --budget 6000 (virtual ms),
//            --report (also dump the DOM and print the text of the page's [data-report] element)
//
// --url is a path (the site base /ref_grammar is added when missing) or a full URL.
// Uses headless Microsoft Edge (falling back to Chrome; BROWSER_EXE overrides) with
// SwiftShader WebGL, so the watercolour wash renders. Each run gets a throwaway
// profile, so parallel runs don't collide. Prints the PNG path.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
const flag = (k) => args.includes("--" + k);

const BASE = "/ref_grammar";
let url = opt("url"), out = opt("out");
if (!url || !out) { console.error('usage: node scripts/stage-shot.mjs --url <path-and-query> --out <png> [--port 4410] [--w 1600 --h 1000] [--dpr 1] [--report]'); process.exit(2); }
const port = +opt("port", 4410), W = +opt("w", 1600), H = +opt("h", 1000), dpr = +opt("dpr", 1), budget = +opt("budget", 6000);
if (!/^https?:/.test(url)) {
  if (!url.startsWith("/")) url = "/" + url;
  if (!url.startsWith(BASE + "/")) url = BASE + url;
  url = `http://localhost:${port}${url}`;
}

const browsers = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"];
const exe = process.env.BROWSER_EXE || browsers.find((b) => existsSync(b));
if (!exe) { console.error("no Edge/Chrome found (set BROWSER_EXE)"); process.exit(1); }

const common = (prof) => ["--headless=new", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check", `--user-data-dir=${prof}`,
  "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", `--force-device-scale-factor=${dpr}`,
  `--window-size=${W},${H}`];

function run(extra, capture) {
  return new Promise(async (ok) => {
    const prof = await mkdtemp(path.join(tmpdir(), "stage-shot-"));
    const p = spawn(exe, [...common(prof), ...extra, url], { stdio: ["ignore", capture ? "pipe" : "ignore", "pipe"] });
    let so = "", se = "";
    if (capture) p.stdout.on("data", (d) => (so += d));
    p.stderr.on("data", (d) => (se += d));
    const kill = setTimeout(() => p.kill(), 120000);
    p.on("exit", async (c) => { clearTimeout(kill); await rm(prof, { recursive: true, force: true }).catch(() => {}); ok({ code: c, out: so, err: se }); });
  });
}

const outAbs = path.resolve(out);
const shot = await run([`--virtual-time-budget=${budget}`, `--screenshot=${outAbs}`], false);
if (shot.code) console.error(shot.err.slice(-800));
if (flag("report")) {
  const dump = await run(["--dump-dom"], true);
  const m = dump.out.match(/data-report[^>]*>([\s\S]*?)<\/(pre|div|p)>/);
  console.log(m ? "REPORT: " + m[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim() : "REPORT: (no [data-report] element found)");
}
console.log(shot.code === 0 && existsSync(outAbs) ? `wrote ${outAbs} (${W}×${H} @${dpr}x)` : "screenshot failed");
