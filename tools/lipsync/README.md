# Lip-sync for the lesson recordings

```
python tools/lipsync/build.py              # after recording or re-voicing: times whatever is new or changed
python tools/lipsync/build.py --dry-run    # what it would do, and why
python tools/lipsync/build.py --check      # fails if any clip's cues are missing or out of date
node tools/lipsync/check.mjs               # every sound has a mouth, no lip closure is lost
```

Python is `C:\Users\schin\anaconda3\python.exe`, as for the other audio tools; ffmpeg must be on PATH. Nothing new is installed. The recogniser (wav2vec2, 1.2 GB) is already in the Hugging Face cache.

## How it works

**Generate.** `build.py` takes every `site/public/audio/lessons/<folder>/*.mp3`, works out what it says, and has `align.py` find when each sound happens. What a clip says comes from the first of these that knows it:

1. `said.yaml`, by clip or word id: what the recording *really* says. Edit this one.
2. The IPA column of `planning/lesson-forms.md`.
3. The word's spelling in the lesson file, through `spell2ipa`.

Clips from 2 and 3 are listed in the output, since nobody has compared that IPA with the recording. When `said.yaml` gives several readings, each clip takes the one that fits it best.

**Store.** One `cues.json` per folder, beside the recordings, one line per clip. It holds timed IPA, never mouth shapes, so mouths can change without timing anything again. One file per folder rather than per clip, because a lesson plays dozens of clips from three or four folders: that is three or four small cached requests instead of dozens, and one line per clip still gives a clean git diff.

```
"mint": {"audio":"<hash of the mp3>","key":"<hash of mp3 + sounds + aligner version>","dur":0.94,"ipa":"bɛn̥","conf":0.55,"phones":[["b",0.04,0.225,0.6], …]}
```

`words`: the index each word starts at. `source`: the clip whose timing this one shares. `low`: worth a look. A clip with no `phones` is a hum or a grunt, made with the lips shut.

**Read.** `site/src/lib/lipsync.ts` fetches a folder's cues when a clip from it first plays, and turns sounds into mouths with the lab's `visemes.js`.

## What makes it run again

- A clip is timed again when its mp3, its sounds or `VERSION` in `align.py` changes. Respelling a word, or moving a stress mark, does not.
- **Voices.** Files made from one take (`voice-manifest.json` says which) share its timing: one is timed and the rest copy it, stretched if the voice is slower. Each copy is checked against its own loudness curve first; one that doesn't fit is timed by itself.
- `--force` redoes everything except lines marked `"checked":true`.

## Correcting a clip by hand

`--only c1-l4/cup --plot some/folder` draws the cues over the waveform. Edit the times in that clip's line and add `"checked":true`. It is never overwritten after that; if the recording changes, `build.py` says so and leaves the line for you. Voices copied from it follow on the next run.

## Limits

- `conf` ranks clips; it isn't a probability. It is low for shrieks (*Iip!*) and the moose's creaky voice, where the times can still be right.
- A lip closure at the very start makes no sound, so its length (about 70 ms) is assumed.
- Never use these times for phonetics: they are made from polished and converted audio (`planning/audio-pipeline-plan.md` §6b).
