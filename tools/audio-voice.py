#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
audio-voice.py — stage 5b: lesson recordings, in the author's voice and the characters'.

Takes the author's raw lesson recordings, polishes them through stage 5
(audio-polish.py), re-voices each line for the characters who say it, and encodes the
MP3s the picture lessons play.

  ***  PUBLICATION BRANCH ONLY. NEVER MEASURE CONVERTED AUDIO.  ***

A converted file is a neural network's rendering of a take, not a take. Its pitch and
formants are moved on purpose, and its amplitude, spectrum and fine timing are whatever
the model made of them. No phonetic claim may rest on anything this tool writes: analysis
reads the stage-2 per-item WAVs (planning/audio-pipeline-plan.md section 6).

In:   audio/lessons/<lesson-id>/<key>.wav            the plain take
      audio/lessons/<lesson-id>/<key>.<castId>.wav   optional: a take performed for that
                                                     character; it wins over the plain one
Out:  site/public/audio/lessons/<lesson-id>/<key>.mp3            polished
      site/public/audio/lessons/<lesson-id>/<key>.<castId>.mp3   polished, then converted
      audio/lessons/voice-manifest.json                          for each output: the take
                                                                 it came from, and sha256 of
                                                                 take, voice recipe, output

<key> is a word id, or pattern-<flavor-id> for an order sentence. <castId> is an id from
site/src/lib/stage/cast.ts. audio/lessons/casting.json gives each castId a voice from the
lab's library ({"bun": "wren"}); a character not listed there gets no file of their own,
and the site plays the plain recording. The voice "own" ({"bun": "own"}) is for a character
played by a real voice actor: only takes performed for them (<key>.<castId>.wav) are used,
polished and not converted. "own:plum:high" also re-voices them with one of the childlike
voices (audio-voice-kid.py) and a pitch: low, mid or high; "own:slow-2:deep" makes them deeper
(audio-voice-deep.py). audio/lessons/keeper/<kind>-<n>.wav are the shopkeeper's noises and
asides, for any lesson, in the moose's voice. A take is kept once, in the first lesson that speaks it; the
site finds it from the chapter's other lessons.

Design notes
------------
*Polish first, then convert, then gain only.* One lip-sync cue file, timed on the
polished plain take, has to fit every character's voice, so <key>.mp3 and
<key>.<castId>.mp3 must share their length and start. All trimming, padding and filtering
therefore happens before conversion, the converter keeps the length, and only a gain is
applied after it. Durations are checked before encoding. Every MP3 is encoded at the same
sample rate, because the delay an MP3 encoder adds is counted in samples.

*A take performed for a character has its own timing.* It is a different recording, so
the plain take's cues don't fit it. The manifest's `source` names the take behind each
output: cues made from <key>.wav fit only outputs whose source is <key>.wav.

*Rebuilds.* An output is rebuilt when its take, its recipe or the output itself no longer
matches the manifest. Changes to the converter or to the polish settings are not tracked:
use --force after those.

*The converter lives in the scratch lab* (<lab>/voice-conversion), with its own Python
environment. The plain files are published first and don't need the lab.

Usage:
    python tools/audio-voice.py --dry-run              # what is recorded, missing, stale
    python tools/audio-voice.py --lesson c1-l1
    python tools/audio-voice.py --force

Requires: numpy, scipy, PyYAML; ffmpeg on PATH.
"""
import argparse
import hashlib
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import yaml
from scipy.io import wavfile

TOOLS = Path(__file__).resolve().parent
sys.path.insert(0, str(TOOLS))
from audiolib import load  # noqa: E402

_spec = importlib.util.spec_from_file_location("audio_polish", TOOLS / "audio-polish.py")
audio_polish = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(audio_polish)

POLISH = argparse.Namespace(
    target_lufs=audio_polish.TARGET_LUFS, peak_ceiling=audio_polish.PEAK_CEILING_DBFS,
    pad=audio_polish.PAD_S, gate_min_blocks=audio_polish.GATE_MIN_BLOCKS,
    denoise=False, denoise_db=6.0)
BITRATE = "128k"
MP3_SR = 44100
CONVERTER_SR = 22050
# The lab's saved profile of the person recorded. Fixed on purpose: describing the author
# from whatever is recorded so far would make every voice drift as lessons are added.
SPEAKER = "author"
# in casting.json: this character has a voice actor, so only takes performed for them are used
OWN = "own"
# the child's timbre profile and the voices made from it (git-ignored)
KEEPER, KEEPER_DIR = "moose", "keeper"    # the shopkeeper's noises: a folder of their own
WHOLE = ("hum-1", "laugh-3")              # of those, the ones with pauses in them: never trimmed
KID_VOICES = Path("audio") / "lessons" / "takes-icecream-kids" / "voices"


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def flavors(d):
    return [w["id"] for w in d["words"] if w.get("kind") == "flavor"]


# the recording of a verb frame with a flavour is <prefix>-<flavour>
CLIP_PREFIX = {"go-ahead": "pattern", "get-oneself": "got", "end-up": "ended"}
CUSTOMERS = ["bun", "dutch", "lop", "angora", "puffin", "hare", "hotot", "spot", "giant", "himalayan"]
COUNTS = ["one", "two", "three"]


def word_ids(treat, parts):
    """The ids of the words that describe an ice cream (wordIds() in site/src/lib/lesson-sentences.ts)."""
    vessel, rest = treat.split(":")
    fl = rest.rstrip("*").split("+")
    return [fl[0]] + ([COUNTS[len(fl) - 1]] if "count" in parts else []) + \
        (["in-" + vessel] if "vessel" in parts else []) + \
        (["with-sprinkles"] if "topping" in parts and rest.endswith("*") else [])


def lesson_keys(d):
    """Every plain recording a lesson wants (as in site/src/lib/picture-lessons.ts)."""
    return [w["id"] for w in d["words"]] + \
        (["pattern-" + f for f in flavors(d)] if d.get("pattern") else []) + \
        [CLIP_PREFIX[p] + "-" + f for p in d.get("patterns", {}) for f in flavors(d)]


def spoken_pairs(d):
    """Every (key, castId) the steps can speak, in lesson order.

    Same rules as spokenPairs() in site/src/lib/picture-lessons.ts: change them together.
    """
    out = {}
    for s in d["steps"]:
        t = s["type"]
        if t in ("present", "bubble"):
            lines = d["moments"][s["moment"]]["lines"]
            if t == "bubble":       # the answer, and the line before it (replayable)
                blank = int(s["blank"])
                lines = lines[max(0, blank - 1):blank + 1]
            for l in lines:
                out[l["say"], l["who"]] = True
                if "clip" in l:     # a recording made for this line
                    out[l["clip"], l["who"]] = True
        elif t in ("flavor-meet", "flavor-name"):   # of the children on the slide, the middle one says it
            out[s["flavor"], s["cast"][len(s["cast"]) // 2]] = True
        elif t in ("word-meet", "word-name"):
            out[s["word"], s["who"]] = True
        elif t == "build":
            for w in word_ids(s["pic"], s.get("parts", [])):
                out[w, s["who"]] = True
        elif t == "order-listen":
            out["pattern-" + s["flavor"], s["customer"]] = True
        elif t == "order-say":      # a wrong order is said too: any flavour on offer
            fl = flavors(d)
            said = fl if s["mode"] == "type" else \
                [s["flavor"]] + [w for w in s.get("distractors", []) if w in fl]
            for f in said:
                out["pattern-" + f, s["customer"]] = True
    # sentences built from parts: whoever speaks in one may need any of the lesson's clips
    speakers = {}
    for s in d["steps"]:
        if s["type"] == "serve":
            speakers.update(dict.fromkeys(CUSTOMERS))
        elif s["type"] in ("judge", "tell", "chain"):
            speakers[s["customer"]] = None
        elif s["type"] == "match":
            for it in s["items"]:
                out[it["say"], it["who"]] = True
    plain = set(flavors(d))     # yes and no are said too: a claim is put right with one of them first
    for who in speakers:
        for k in lesson_keys(d):
            if k not in plain:
                out[k, who] = True
    return list(out)


class Job:
    """One MP3 to publish. who is None for the plain file."""

    def __init__(self, root, lab, lesson, key, who, voice=None):
        own_voice = bool(voice) and voice.split(":")[0] == OWN
        self.kid = voice.split(":")[1:] if own_voice and ":" in voice else None  # [voice, pitch]
        self.deep = bool(self.kid) and self.kid[-1] == "deep"
        self.who, self.voice = who, None if own_voice and not self.kid else voice
        self.name = key + ("." + who if who else "")
        self.id = "%s/%s" % (lesson, self.name)
        rec = root / "audio" / "lessons" / lesson
        own = rec / (self.name + ".wav")
        self.src = own if own_voice or own.exists() else rec / (key + ".wav")
        self.recorded = self.src.exists()
        self.recipe = TOOLS / "audio-voice-deep.py" if self.deep else \
            root / KID_VOICES / "kid-voices.json" if self.kid else \
            lab / "voice-conversion" / "voices" / (voice + ".json") if self.voice else None
        self.out = root / "site" / "public" / "audio" / "lessons" / lesson / (self.name + ".mp3")

    def stamp(self):
        """What the output is made from, for the manifest."""
        return {"source": self.src.name, "source_sha256": sha256(self.src),
                "voice": self.voice,
                "recipe_sha256": sha256(self.recipe) if self.recipe else None}

    def stale(self, entry, force):
        """Why this needs rendering, or '' when it is up to date."""
        if force:
            return "forced"
        if not self.out.exists():
            return "new"
        if not entry:
            return "not in manifest"
        now = self.stamp()
        if any(entry[k] != now[k] for k in ("source", "source_sha256")):
            return "recording changed"
        if entry["recipe_sha256"] != now["recipe_sha256"]:
            return "voice recipe changed"
        return "" if entry["output_sha256"] == sha256(self.out) else "output changed"


def level(x, sr):
    """Bring a converted line to the published loudness: a gain and nothing else."""
    lufs, _ = audio_polish.loudness_lufs(x, sr, POLISH.gate_min_blocks)
    if not np.isfinite(lufs):
        raise ValueError("the converted audio is silent")
    gain = 10.0 ** ((POLISH.target_lufs - lufs) / 20.0)
    return x * min(gain, 10.0 ** (POLISH.peak_ceiling / 20.0) / np.max(np.abs(x)))


def publish(job, x, sr, stamp, manifest, tmp):
    """Encode one line and record it in the manifest."""
    wav, mp3 = tmp / "line.wav", tmp / "line.mp3"
    wavfile.write(str(wav), sr, x.astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-ac", "1",
                    "-ar", str(MP3_SR), "-c:a", "libmp3lame", "-b:a", BITRATE, str(mp3)],
                   check=True)
    job.out.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(mp3, job.out)
    manifest[job.id] = dict(stamp, output_sha256=sha256(job.out))
    print("  %-34s %6.3fs  peak %5.1f dBFS" % (
        job.id, len(x) / sr, 20.0 * np.log10(np.max(np.abs(x)))))


def convert(jobs, polished, lab, tmp):
    """Run the lab's converter once over all jobs. Returns the converted WAV per job."""
    vc = lab / "voice-conversion"
    py = vc / ".venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    script, models = vc / "scripts" / "convert.py", vc / "models"
    kids = [k for k, j in enumerate(jobs) if j.kid and not j.deep]
    if not vc.is_dir():
        raise RuntimeError("no voice-conversion/ in %s (set --lab or CHARACTERS_DIR)" % lab)
    if not py.exists():
        raise RuntimeError("the converter's Python environment is missing: %s\n"
                           "  set it up as %s describes" % (py, vc / "README.md"))
    if not script.exists():
        raise RuntimeError("the converter is missing: %s" % script)
    if not models.is_dir() or not any(models.iterdir()):
        raise RuntimeError("the converter's model is missing: nothing in %s\n"
                           "  fetch it as %s describes" % (models, vc / "README.md"))
    ins = {}
    for src, (x, sr) in polished.items():
        ins[src] = tmp / ("in-%03d.wav" % len(ins))
        wavfile.write(str(ins[src]), sr, x.astype(np.float32))
    outs = [tmp / ("out-%03d.wav" % i) for i in range(len(jobs))]
    deep = [k for k, j in enumerate(jobs) if j.deep]
    if deep:
        f = tmp / "deep-jobs.json"
        f.write_text(json.dumps([{"voice": jobs[k].kid[0], "in": str(ins[jobs[k].src]),
                                  "out": str(outs[k])} for k in deep]), encoding="utf-8")
        if subprocess.run([str(py), str(TOOLS / "audio-voice-deep.py"), str(f)]).returncode:
            raise RuntimeError("audio-voice-deep.py failed; its own message is above")
    # a child's lines: three processes, each with its own copy of the model
    parts = [p for p in (kids[k::3] for k in range(3)) if p]
    procs = []
    for n, part in enumerate(parts):
        f = tmp / ("kid-jobs-%d.json" % n)
        f.write_text(json.dumps([{"voice": jobs[k].kid[0], "pitch": jobs[k].kid[1],
                                  "in": str(ins[jobs[k].src]), "out": str(outs[k])}
                                 for k in part]), encoding="utf-8")
        procs.append(subprocess.Popen([str(py), str(TOOLS / "audio-voice-kid.py"), str(vc),
                                       str(TOOLS.parent / KID_VOICES), str(f)]))
    if any([p.wait() for p in procs]):
        raise RuntimeError("the child-voice converter failed; its own message is above")
    adult = [(j, o) for j, o in zip(jobs, outs) if not j.kid]
    if not adult:
        return outs
    spec = tmp / "jobs.json"
    spec.write_text(json.dumps({
        "speaker": SPEAKER,
        "jobs": [{"voice": j.voice, "name": j.id, "in": str(ins[j.src]), "out": str(o)}
                 for j, o in adult]}, ensure_ascii=False, indent=1), encoding="utf-8")
    print("converting %d line(s)" % len(jobs), flush=True)
    code = subprocess.run([str(py), str(script), "--jobs", str(spec)]).returncode
    if code:
        raise RuntimeError("the converter failed (exit %d); its own message is above" % code)
    lost = [j.id for j, o in zip(jobs, outs) if not o.exists()]
    if lost:
        raise RuntimeError("the converter wrote nothing for: %s" % ", ".join(lost))
    return outs


def render(todo, root, lab, manifest):
    """Publish every job that can be. Returns (number published, problems)."""
    done, problems = 0, []
    with tempfile.TemporaryDirectory(prefix="audio-voice-") as t:
        tmp = Path(t)
        # fingerprints are taken before the work, so an edit made meanwhile shows as stale
        stamps = {j.id: j.stamp() for j in todo}
        polished = {}               # one polished take per recording, shared by its voices
        for src in dict.fromkeys(j.src for j in todo):
            try:
                whole = src.parent.name == KEEPER_DIR and src.stem in WHOLE
                x, sr, rep = audio_polish.polish(
                    str(src), argparse.Namespace(**vars(POLISH), no_trim=whole))
                if not np.isfinite(rep["lufs_in"]):
                    raise ValueError("the recording is silent")
                polished[src] = x, sr
            except ValueError as e:     # unreadable, too short to filter, or silent
                problems.append("%s: %s" % (src, e))
        todo = [j for j in todo if j.src in polished]
        for j in todo:
            if not j.voice:
                publish(j, *polished[j.src], stamps[j.id], manifest, tmp)
                done += 1
        voiced = [j for j in todo if j.voice]
        if voiced:
            try:
                wavs = convert(voiced, {j.src: polished[j.src] for j in voiced},
                               lab, tmp)
            except (RuntimeError, ValueError) as e:
                return done, problems + ["no character lines were made: %s" % e]
            for j, wav in zip(voiced, wavs):
                try:
                    y, sr = load(str(wav))
                    want = len(polished[j.src][0]) / polished[j.src][1]
                    # one sample of rounding each way, for the resampling
                    # (a deepened take may run slower; it has its own timing anyway)
                    if not j.deep and abs(len(y) / sr - want) > 2.0 / CONVERTER_SR:
                        raise ValueError("converted to %.4f s from %.4f s; lip-sync cues "
                                         "would not fit" % (len(y) / sr, want))
                    publish(j, level(y, sr), sr, stamps[j.id], manifest, tmp)
                    done += 1
                except ValueError as e:
                    problems.append("%s: %s" % (j.id, e))
    return done, problems


def main():
    ap = argparse.ArgumentParser(
        description="Polish, voice and encode the picture lessons' recordings.")
    ap.add_argument("--lesson", action="append", metavar="ID",
                    help="only this lesson, e.g. c1-l1 (repeatable; default: all)")
    ap.add_argument("--dry-run", action="store_true",
                    help="list every line, its state and what is unrecorded; write nothing")
    ap.add_argument("--force", action="store_true", help="rebuild outputs that are up to date")
    ap.add_argument("--lab", help="the scratch lab (default: CHARACTERS_DIR relative to the "
                                  "repo root, else ../scratch-explore-characters)")
    ap.add_argument("--root", default=str(TOOLS.parent),
                    help="repo root to read and write (for trying the tool on a copy)")
    args = ap.parse_args()
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")

    root = Path(args.root).resolve()
    lab = Path(args.lab).resolve() if args.lab else \
        (root / (os.environ.get("CHARACTERS_DIR") or "../scratch-explore-characters")).resolve()
    if not args.dry_run and not shutil.which("ffmpeg"):
        sys.exit("ffmpeg is not on PATH")

    content = root / "site" / "src" / "content" / "picture-lessons"
    files = {p.relative_to(content).with_suffix("").as_posix(): p
             for p in sorted(content.rglob("*.yaml"))}
    unknown = [l for l in args.lesson or [] if l not in files]
    if unknown:
        sys.exit("no such lesson: %s (have: %s)" % (", ".join(unknown), ", ".join(files)))
    manifest_path = root / "audio" / "lessons" / "voice-manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8")) \
        if manifest_path.exists() else {}

    # who speaks with which voice from the lab's library: {"<castId>": "<voice id>"}
    casting_path = root / "audio" / "lessons" / "casting.json"
    casting = json.loads(casting_path.read_text(encoding="utf-8")) if casting_path.exists() else {}

    todo, problems = [], []
    for lesson in dict.fromkeys(args.lesson or files):
        # BaseLoader: every scalar stays a string, so an id like `no` isn't a boolean
        d = yaml.load(files[lesson].read_text(encoding="utf-8"), Loader=yaml.BaseLoader)
        keys, pairs = lesson_keys(d), spoken_pairs(d)
        jobs = [Job(root, lab, lesson, k, None) for k in keys] + \
               [Job(root, lab, lesson, k, who, casting[who]) for k, who in pairs if who in casting]
        uncast = sorted({who for _, who in pairs if who not in casting})
        missing = [j.name for j in jobs if not j.who and not j.recorded]
        print("%s: %d/%d recordings, %d character lines"
              % (lesson, len(keys) - len(missing), len(keys), len(pairs)))
        if uncast:
            print("  no voice cast, so the plain recording plays: %s" % ", ".join(uncast))
        if missing:
            print("  not recorded yet: %s" % ", ".join(missing))
        for j in jobs:
            if not j.recorded:
                state = "no recording"
            elif j.recipe and not j.recipe.exists():
                state = "NO VOICE RECIPE"
                p = "no voice recipe %s; %s has no lines made (check casting.json, or set --lab or CHARACTERS_DIR " \
                    "if the lab is elsewhere)" % (j.recipe, j.who)
                if p not in problems:
                    problems.append(p)
            else:
                state = j.stale(manifest.get(j.id), args.force)
                if state:
                    todo.append(j)
                state = "to do (%s)" % state if state else "up to date"
            if args.dry_run and (j.who or j.recorded):
                own = j.who and j.recorded and j.src.stem == j.name
                print("  %-34s %s%s" % (j.name, state, "  [own take]" if own else ""))
        # leftovers are reported, never deleted
        names = {j.name for j in jobs}
        stray = sorted(p.name for p in (root / "audio" / "lessons" / lesson).glob("*.wav")
                       if p.stem not in names)
        if stray:
            print("  recordings this lesson doesn't use (check the name): %s" % ", ".join(stray))
        gone = [i for i in manifest if i.rpartition("/")[0] == lesson
                and i.rpartition("/")[2] not in names]
        if gone:
            print("  published but no longer used (delete by hand): %s" % ", ".join(gone))

    if not args.lesson and KEEPER in casting:
        noises = [Job(root, lab, KEEPER_DIR, p.stem, None, casting[KEEPER])
                  for p in sorted((root / "audio" / "lessons" / KEEPER_DIR).glob("*.wav"))]
        old = [j for j in noises if j.stale(manifest.get(j.id), args.force)]
        todo += old
        print("%s: %d noises and asides, %d to do" % (KEEPER_DIR, len(noises), len(old)))

    if args.dry_run:
        print("%d to do; nothing written" % len(todo))
    else:
        done = 0
        before = dict(manifest)
        try:
            done, more = render(todo, root, lab, manifest)
            problems += more
        finally:
            if manifest != before:
                manifest_path.write_text(
                    json.dumps(manifest, ensure_ascii=False, indent=1, sort_keys=True) + "\n",
                    encoding="utf-8", newline="\n")
        print("%d published, %d problem(s)" % (done, len(problems)))
    if problems:
        sys.exit("\n".join("ERROR " + p for p in problems))


if __name__ == "__main__":
    main()
