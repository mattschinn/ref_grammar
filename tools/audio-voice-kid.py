#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
audio-voice-kid.py — re-voice a child's takes with the childlike voices. Called by
audio-voice.py with the lab's Python; see audio-voice-options.py for how the voices work.

    <lab>/voice-conversion/.venv/Scripts/python.exe tools/audio-voice-kid.py <lab>/voice-conversion <voices dir> jobs.json

jobs.json: [{"voice": "plum", "pitch": "mid", "in": "a.wav", "out": "b.wav"}]
Voice "own" is the child's own timbre. Output is 22050 Hz, the same length as the input.
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

lab, voices, jobs = Path(sys.argv[1]), Path(sys.argv[2]), json.loads(Path(sys.argv[3]).read_text(encoding="utf8"))
sys.path.insert(0, str(lab / "scripts"))
from vc import SR, Converter, load_wav, low_priority  # noqa: E402

PITCH = {"low": -0.15, "mid": 0.0, "high": 0.5}      # as in audio-voice-options.py
low_priority()
c = Converter()
kid = np.array(json.loads((voices / "kid.json").read_text(encoding="utf8"))["embedding"])
spec = json.loads((voices / "kid-voices.json").read_text(encoding="utf8"))
g = np.array(spec["pitch_direction"])
for j in jobs:
    x = load_wav(j["in"])
    e = kid if j["voice"] == "own" else np.array(spec["voices"][j["voice"]])
    y = c.timbre(x, kid, e + PITCH[j["pitch"]] * g)
    peak = float(np.abs(y).max())
    if not np.isfinite(peak) or peak < 1e-4:
        raise SystemExit("conversion failed (silent or invalid): %s" % j["in"])
    sf.write(j["out"], y * min(1.0, 0.98 / peak), SR, subtype="PCM_16")
