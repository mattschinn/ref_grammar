#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
audio-voice-deep.py — deeper versions of the author's own takes, for the moose.
Run with the lab's Python (it has Praat). Called by audio-voice.py for "own:slow-2:deep".

    <lab>/voice-conversion/.venv/Scripts/python.exe tools/audio-voice-deep.py jobs.json
    jobs.json: [{"voice": "slow-2", "in": "a.wav", "out": "b.wav"}]

What a recipe can hold:
  speed            the tape run slower: pitch and body size go down together and the line
                   gets longer. Nothing is resynthesised, so it adds no roughness.
  formant, pitch   Praat's "Change gender": a bigger body, a lower pitch, the same length.
The author plays the moose at about 78 Hz already, so there is little room below; a bigger
body does more than a lower pitch. The lab's low library voices (alder, clover) all came
out higher than the takes, 99 to 127 Hz, and are not used (2026-12-28).
"""
import json
import sys
from fractions import Fraction
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

RECIPES = {
    "slow-1": {"speed": .91}, "slow-2": {"speed": .84}, "slow-3": {"speed": .77},
    "body-1": {"formant": .90, "pitch": 1}, "body-2": {"formant": .82, "pitch": 1},
    "big-1": {"formant": .92, "pitch": .87}, "big-2": {"formant": .86, "pitch": .78},
    "slow-body": {"formant": .90, "pitch": 1, "speed": .91},
}


def render(x, sr, recipe):
    if "formant" in recipe:
        import parselmouth
        from parselmouth.praat import call
        s, n = parselmouth.Sound(x.astype(float), sr), len(x)
        f0 = s.to_pitch_ac(pitch_floor=60, pitch_ceiling=350).selected_array["frequency"]
        med = float(np.median(f0[f0 > 0])) if (f0 > 0).any() else 0     # 0: leave the pitch alone
        x = call(s, "Change gender", 60, 350, recipe["formant"], med * recipe["pitch"], 1, 1).values[0]
        x = x[:n] if len(x) >= n else np.pad(x, (0, n - len(x)))
    if "speed" in recipe:
        f = Fraction(recipe["speed"]).limit_denominator(100)
        x = resample_poly(x, f.denominator, f.numerator)
    return x


if __name__ == "__main__":
    for j in json.loads(Path(sys.argv[1]).read_text(encoding="utf8")):
        x, sr = sf.read(j["in"], dtype="float32")
        y = render(x, sr, RECIPES[j["voice"]])
        peak = float(np.abs(y).max())
        if not np.isfinite(peak) or peak < 1e-4:
            raise SystemExit("conversion failed (silent or invalid): %s" % j["in"])
        sf.write(j["out"], y * min(1.0, .98 / peak), sr, subtype="PCM_16")
