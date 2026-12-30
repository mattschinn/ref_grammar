"""Time the sounds in every lesson recording, for the characters' mouths. See README.md.

  python tools/lipsync/build.py                     whatever is new or changed
  python tools/lipsync/build.py --dry-run           what would be done, and why
  python tools/lipsync/build.py --only c1-l1/hello.bun --plot shots/
  python tools/lipsync/build.py --check             are all cues there, current and well formed?

Reads  site/public/audio/lessons/<folder>/*.mp3
Writes site/public/audio/lessons/<folder>/cues.json, one line per clip
"""
import argparse, hashlib, importlib.util, json, os, re, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
AUDIO = ROOT / "site/public/audio/lessons"
FORMAT = 1                    # of cues.json; site/src/lib/lipsync.ts reads this one
LOW = .45                     # below this mean confidence a clip is reported

sys.path.insert(0, str(HERE))
import yaml                   # noqa: E402
import align                  # noqa: E402  (loads the recogniser only when it is needed)
import numpy as np            # noqa: E402

short = lambda *parts: hashlib.sha256("\n".join(map(str, parts)).encode()).hexdigest()[:12]
flat = lambda v: [v] if isinstance(v, str) else list(v)


def decode(path):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ar", str(align.SR), "-ac", "1", "-"],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, "<f4").astype(np.float64)

# ---------------------------------------------------------------- what a clip says

class Said:
    """Clip id -> IPA readings, and where they came from: said.yaml, lesson-forms.md or the spelling."""

    def __init__(self):
        d = yaml.safe_load((HERE / "said.yaml").read_text(encoding="utf-8"))
        self.words, self.frames, self.keeper, self.clips = (d.get(k) or {} for k in ("words", "frames", "keeper", "clips"))
        self.table = self._forms()
        self.lessons = {}
        for f in (ROOT / "site/src/content/picture-lessons").glob("*.yaml"):
            # BaseLoader: every scalar stays a string, so an id like `no` isn't a boolean
            y = yaml.load(f.read_text(encoding="utf-8"), Loader=yaml.BaseLoader)
            self.lessons[f.stem] = {w["id"]: w["form"] for w in y["words"]}

    @staticmethod
    def _forms():
        """The IPA column of the word table in planning/lesson-forms.md, by lesson id."""
        f, out, col = ROOT / "planning/lesson-forms.md", {}, None
        for line in f.read_text(encoding="utf-8").splitlines() if f.exists() else []:
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if cells[0] == "Lesson id": col = cells.index("IPA") if "IPA" in cells else None
            elif col and len(cells) > col and (m := re.match(r"/([^/]+)/", cells[col])): out.setdefault(cells[0], m[1])
        return out

    def _word(self, key, folder):
        if key in self.words: return flat(self.words[key]), "said"
        if key in self.table: return [self.table[key]], "forms"
        for words in [self.lessons.get(folder, {}), *self.lessons.values()]:
            if key in words: return [spell(words[key])], "spelling"

    def of(self, clip):
        """(readings, source), or None when nothing says what this clip is."""
        folder, name = clip.split("/")
        key = name.split(".")[0]
        for k in (clip, f"{folder}/{key}"):
            if k in self.clips: return flat(self.clips[k]), "said"
        if folder == "keeper":
            v = self.keeper.get(re.sub(r"-\d+$", "", key))
            return v and (flat(v), "said")
        if (w := self._word(key, folder)): return w
        if key.startswith("ask-"): return self._word(key[4:], folder)
        frame = next((f for f in sorted(self.frames, key=len, reverse=True) if key.startswith(f + "-")), "")  # mom-got-mint
        rest = key[len(frame) + 1:]
        if frame in self.frames and (w := self._word(rest, folder)):
            # the flavor's readings and the frame's are independent: try every pair
            return [f"{f} {r}" for f in flat(self.frames[frame]) for r in w[0]], w[1]


def spell(form):
    """A first guess at the IPA of a spelling, by the project's own converter."""
    global _conv
    if "_conv" not in globals():
        s = importlib.util.spec_from_file_location("spell2ipa", ROOT / ".claude/skills/spell2ipa/spell2ipa.py")
        _conv = importlib.util.module_from_spec(s); s.loader.exec_module(_conv)
    words = re.sub(r"[!?.,…]", "", form).lower().replace("ṙ", "rh").split()
    return " ".join(_conv.convert(w).strip("/") for w in words)

# ---------------------------------------------------------------- files

def load(folder):
    f = AUDIO / folder / "cues.json"
    d = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
    return d.get("clips", {}) if d.get("format") == FORMAT else {}


def save(folder, clips):
    """One line per clip, sorted: a hand correction or a git diff shows only the clip it touches."""
    rows = ",\n".join(f"{json.dumps(k)}: {json.dumps(v, ensure_ascii=False, separators=(',', ':'))}" for k, v in sorted(clips.items()))
    f = AUDIO / folder / "cues.json"
    tmp = f.with_suffix(".tmp")
    tmp.write_text(f'{{"format": {FORMAT}, "clips": {{\n{rows}\n}}}}\n', encoding="utf-8", newline="\n")
    os.replace(tmp, f)


def entry(audio, key, x, r, src=None, **more):
    dur = round(len(x) / align.SR, 3)
    t = lambda s: round(min(max(s, 0), dur), 3)
    d = {"audio": audio, "key": key, "dur": dur, "ipa": r["ipa"], "conf": round(r["conf"], 2), **more}
    if len(r["words"]) > 1: d["words"] = r["words"]
    d["phones"] = [[p, t(a), t(b), round(c, 2)] for p, a, b, c in r["phones"]]
    return d


def envelope(x):
    n = len(x) // 80
    e = 20 * np.log10(np.sqrt((x[:n*80].reshape(n, 80) ** 2).mean(1)) + 1e-5)
    return np.maximum(np.convolve(e, np.ones(5) / 5, "same"), e.max() - 35)


def same_timing(x, y):
    """Is y the same performance as x, only revoiced (and maybe slowed evenly)? Returns the
    stretch, or None. Loudness is compared, since it is what a change of voice leaves alone.
    No shift is tried: every real conversion started where its take does, and a long "Eaaa"
    is so even that a wrong shift fits it as well as the right one."""
    q = len(y) / len(x)
    A, B = envelope(x), envelope(np.interp(np.linspace(0, len(y) - 1, len(x)), np.arange(len(y)), y))
    n = min(len(A), len(B)) - 20
    return q if np.corrcoef(A[20:n], B[20:n])[0, 1] >= .85 else None


def plot(clip, x, e, out):
    import matplotlib; matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    plt.rcParams["font.family"] = "DejaVu Sans"
    fig, (a, b) = plt.subplots(2, 1, figsize=(max(8, 7 * e["dur"]), 4), sharex=True, layout="constrained")
    t = np.arange(len(x)) / align.SR
    a.plot(t, x, lw=.3, color="#555"); a.set_yticks([]); a.set_title(f"{clip}  {e['ipa']}  conf {e['conf']}", fontsize=10)
    b.specgram(x + 1e-6, 256, align.SR, noverlap=192, cmap="Greys"); b.set_ylim(0, 8000)
    env = envelope(x); b.plot(np.arange(len(env)) * .005, (env - env.max() + 35) / 35 * 7500, color="#d9480f", lw=1)
    for p, t0, t1, c in e["phones"]:
        for ax in (a, b): ax.axvspan(t0, t1, fc="none", ec="#1864ab", lw=.8)
        a.text((t0 + t1) / 2, .97, p, ha="center", va="top", fontsize=12, color="#1864ab", transform=a.get_xaxis_transform())
    out.mkdir(parents=True, exist_ok=True)
    fig.savefig(out / (clip.replace("/", "_") + ".png"), dpi=80); plt.close(fig)

# ---------------------------------------------------------------- main

def main():
    for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--lesson", action="append", help="only this folder, e.g. c1-l2 (repeatable)")
    ap.add_argument("--only", action="append", help="only this clip, e.g. c1-l1/hello.bun (repeatable)")
    ap.add_argument("--force", action="store_true", help="redo clips that are up to date (never those marked checked)")
    ap.add_argument("--dry-run", action="store_true", help="say what would be done; write nothing")
    ap.add_argument("--check", action="store_true", help="fail when cues are missing, out of date or malformed; write nothing")
    ap.add_argument("--plot", type=Path, metavar="DIR", help="draw the chosen clips' cues over their sound")
    a = ap.parse_args()
    began, said = time.time(), Said()
    mf = ROOT / "audio/lessons/voice-manifest.json"
    manifest = json.loads(mf.read_text(encoding="utf-8")) if mf.exists() else {}

    # Files made from one take share its timing: the plain one (or the first) is timed, the rest follow.
    files, leader, of_take = {}, {}, {}
    for f in sorted(AUDIO.rglob("*.mp3"), key=lambda f: ("." in f.stem, str(f))):
        clip = f.relative_to(AUDIO).with_suffix("").as_posix()
        files[clip] = f
        m = manifest.get(clip)
        audio = hashlib.sha256(f.read_bytes()).hexdigest()
        files[clip] = (f, audio[:12])
        if m and m["output_sha256"] == audio:                 # else the manifest is about another file
            leader[clip] = of_take.setdefault(m["source_sha256"], clip)
    books = {d.name: load(d.name) for d in AUDIO.iterdir() if d.is_dir()}
    wanted = lambda c: (not a.lesson or c.split("/")[0] in a.lesson) and (not a.only or c in a.only)
    count = dict.fromkeys(("timed", "reused", "up to date", "closed", "checked", "problem"), 0)
    touched, notes, problems, changed_at = set(), [], [], {}
    put = lambda clip, e: (books[clip.split("/")[0]].__setitem__(clip.split("/")[1], e), touched.add(clip.split("/")[0]))

    # leaders first, so what follows them finds their cues
    for clip in sorted(files, key=lambda c: (leader.get(c, c) != c, c)):
        if not wanted(clip): continue
        f, audio = files[clip]
        old = books[clip.split("/")[0]].get(clip.split("/")[1])
        lead = leader.get(clip, clip)
        if old and old.get("checked"):
            count["checked"] += 1
            if old["audio"] != audio: problems.append(f"{clip}: checked by hand, but the recording has changed since; correct it, or delete its line and run again")
            continue
        s = said.of(clip)
        if not s:
            count["problem"] += 1; problems.append(f"{clip}: nothing says what this clip is; add it to tools/lipsync/said.yaml"); continue
        readings, src = s
        if src != "said": notes.append(f"{clip}: IPA not compared with the recording yet (from the {'forms table' if src == 'forms' else 'spelling'}: {readings[0]})")
        try:
            sounds = readings if readings[0] in ("closed", "pulses") else [" ".join(align.tokenise(r)[0]) + "|" + str(align.tokenise(r)[1]) for r in readings]
            first = lead != clip and books[lead.split("/")[0]].get(lead.split("/")[1])
            key = short(audio, align.VERSION, *sounds)
            shared = short(audio, align.VERSION, json.dumps(first["phones"])) if first and "phones" in first else None
            if old and not a.force and old["key"] in (key, shared) and not (shared and old["key"] == key and "alone" not in old):
                # same sounds, new stress marks: only the label moves
                same = [r for r, k in zip(readings, sounds) if old["ipa"] != r and k == " ".join(p[0] for p in old.get("phones", [])) + "|" + str(old.get("words", [0]))]
                if same and not a.dry_run and not a.check: put(clip, {**old, "ipa": same[0]})
                count["closed" if "phones" not in old else "up to date"] += 1
                if old.get("low"): notes.append(f"{clip}: low confidence, {old['conf']} {' '.join(old['low'])}")
                continue
            why = "new" if not old else "recording changed" if old["audio"] != audio else "forced" if a.force else "IPA, source or aligner changed"
            if a.check: problems.append(f"{clip}: {why}; run tools/lipsync/build.py"); continue
            if readings[0] == "closed":
                count["closed"] += 1
                if not a.dry_run: put(clip, {"audio": audio, "key": key, "ipa": "closed"})
                continue
            if a.dry_run:
                print(f"{clip:32} {'follow ' + lead if shared else 'time'} ({why})"); count["reused" if shared else "timed"] += 1; continue
            x = decode(f)
            if shared:
                if q := same_timing(decode(files[lead][0]), x):
                    r = {"ipa": first["ipa"], "words": first.get("words", [0]), "conf": first["conf"], "phones": [[p, s0*q, s1*q, c] for p, s0, s1, c in first["phones"]]}
                    e = entry(audio, shared, x, r, source=lead)
                    if first.get("low"): e["low"] = first["low"]
                    put(clip, e); count["reused"] += 1; continue
                notes.append(f"{clip}: made from the take of {lead}, but its timing differs, so it was timed on its own")
            if readings[0] == "pulses":
                r = {"ipa": "pulses", "words": [0], "phones": align.pulses(x), "conf": 1, "bad": [], "scores": {}}
            else: r = align.align(x, readings)
        except ValueError as err:
            count["problem"] += 1; problems.append(f"{clip}: {err}"); continue
        e = entry(audio, key, x, r)
        if shared: e["alone"] = 1
        if r["bad"] or r["conf"] < LOW:
            e["low"] = r["bad"]; notes.append(f"{clip}: low confidence, {e['conf']} {' '.join(r['bad'])}")
        put(clip, e); count["timed"] += 1
        print(f"{clip:32} {e['conf']:.2f} " + " ".join(f"{p}{int(t0*1000)}" for p, t0, _, _ in e["phones"]) + (f"   {r['scores']}" if len(r["scores"]) > 1 else ""), flush=True)

    for folder, clips in books.items():       # cues of recordings that are gone
        for name in [n for n in clips if f"{folder}/{n}" not in files]:
            if clips[name].get("checked"): problems.append(f"{folder}/{name}: checked cues, but the recording is gone; delete the line by hand"); continue
            notes.append(f"{folder}/{name}: the recording is gone" + ("" if a.dry_run or a.check else ", cues removed"))
            if not (a.dry_run or a.check): del clips[name]; touched.add(folder)
        if a.check:
            for name, c in clips.items():
                P = c.get("phones", []); last = 0
                for i, (p, t0, t1, _) in enumerate(P):
                    if not (last - 1e-6 <= t0 < t1 <= c["dur"] + 1e-6): problems.append(f"{folder}/{name}: bad time for sound {i + 1} /{p}/")
                    last = t1
    for folder in touched: save(folder, books[folder])
    if a.plot:
        for clip in filter(wanted, files):
            e = books[clip.split("/")[0]].get(clip.split("/")[1])
            if e and "phones" in e: plot(clip, decode(files[clip][0]), e, a.plot)
    for n in notes: print("note  " + n)
    for p in problems: print("ERROR " + p)
    size = sum((AUDIO / d / "cues.json").stat().st_size for d in books if (AUDIO / d / "cues.json").exists())
    print(f"{len(files)} clips: " + ", ".join(f"{v} {k}" for k, v in count.items() if v) + f"; cues {size/1024:.1f} KB; {time.time()-began:.1f} s")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
