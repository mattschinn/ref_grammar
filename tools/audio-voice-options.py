#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
audio-voice-options.py — render a child's takes in many childlike voices, to choose by ear.

The lab's library is adult, so blending towards it only makes a child sound older, and all
blends come out alike. These voices start from the child's own timbre profile and move
along directions in which the lab's 46 bank speakers differ once pitch is regressed out
(PCA of the residual). Pitch is moved inside the model too, along the regressed-out pitch
direction: the lab's pitch shifter rasps, this does not when going up. Going down does
rasp beyond a small step. (Trial 2026-12-28: average gap between voices 0.21, against 0.06 for
30% blends with the adult library.)

In:   <takes>/voices/kid.json (the child's profile), kid-voices.json (the directions)
Out:  <takes>/voices/<persona>/<line>_<voice>_<pitch>.mp3 and <persona>/clean.json
      (harmonics-to-noise ratio against the take, dB; well below 0 = raspy)
Everything there is git-ignored: it is made from a child's voice.

    <lab>/voice-conversion/.venv/Scripts/python.exe tools/audio-voice-options.py <lab>/voice-conversion <takes> zippy
"""
import csv
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

lab, takes, persona = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
sys.path.insert(0, str(lab / "scripts"))
from roughness import hnr  # noqa: E402
from vc import SR, Converter, load_wav, low_priority  # noqa: E402

PITCH = {"low": -0.15, "mid": 0.0, "high": 0.5}      # steps along the pitch direction
LINES = {"1": "ohii", "4": "oubello"}

low_priority()
c = Converter()
kid = np.array(json.loads((takes / "voices/kid.json").read_text(encoding="utf8"))["embedding"])
spec = json.loads((takes / "voices/kid-voices.json").read_text(encoding="utf8"))
g = np.array(spec["pitch_direction"])
voices = {"own": kid, **{k: np.array(v) for k, v in spec["voices"].items()}}
out = takes / "voices" / persona
out.mkdir(parents=True, exist_ok=True)
rms = lambda y: float(np.sqrt(np.mean(y ** 2)))
clean = {}
for r in csv.DictReader(open(takes / "takes.csv", encoding="utf8")):
    if r["picked"] != "1" or r["voice"] != persona or r["line"] not in LINES:
        continue
    x = load_wav(takes / "polished" / (r["clip"] + ".wav"))
    ref = hnr(x, SR, 250)
    for v, e in voices.items():
        for p, k in PITCH.items():
            y = x if (v, p) == ("own", "mid") else c.timbre(x, kid, e + k * g)
            y = y * min(rms(x) / rms(y), 0.95 / np.abs(y).max())
            sf.write(out / f"{LINES[r['line']]}_{v}_{p}.mp3", y, SR, format="MP3")
            key = f"{v}_{p}"
            clean[key] = round(min(clean.get(key, 99), hnr(y, SR, 250) - ref), 1)
(out / "clean.json").write_text(json.dumps(clean), encoding="utf8")
print(persona, "raspy:", {k: v for k, v in clean.items() if v < -3})
