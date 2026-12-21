#!/usr/bin/env python3
"""Runs the folder circuit in ngspice for a few input levels and pitches and
writes ../../tests/data/folder_<name>.json (output as straight-line knots)."""
import json, os, subprocess, sys, tempfile
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from calibrate import simplify

HERE = os.path.dirname(os.path.abspath(__file__))
CASES = {"gentle": (1.5, 110.0), "mid": (5.0, 220.0), "full": (9.5, 440.0), "high": (7.0, 1760.0)}

def run(amp, freq, seconds):
    deck = open(os.path.join(HERE, "folder.cir")).read().replace(".param amp=5 freq=110", f".param amp={amp} freq={freq}")
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, "w.txt")
        deck = deck.replace(".end\n", f"""
.control
tran {min(1 / freq / 4000, 100e-9)} {seconds} 0 {min(1 / freq / 4000, 100e-9)}
set wr_singlescale
wrdata {out} v(out) v(in)
.endc
.end
""")
        open(os.path.join(d, "deck.cir"), "w").write(deck)
        r = subprocess.run(["ngspice", "-b", "deck.cir"], capture_output=True, text=True, cwd=d)
        if not os.path.exists(out):
            raise RuntimeError(r.stdout[-2000:] + r.stderr[-2000:])
        a = np.loadtxt(out)
    return a[:, 0], a[:, 1], a[:, 2]

if __name__ == "__main__":
    for name, (amp, freq) in CASES.items():
        seconds = max(6 / freq, 500 / 48000.0)
        t, v, vin = run(amp, freq, seconds)
        kt, kv = simplify(t, v, 1e-3)
        json.dump({"amp": amp, "freq": freq, "span": float(t[-1]),
                   "out": {"t": [float(f"{x:.12e}") for x in kt], "v": [float(f"{x:.6f}") for x in kv]}},
                  open(os.path.join(HERE, f"../../tests/data/folder_{name}.json"), "w"))
        print(name, "out swings %.3f to %.3f V," % (v[len(v)//2:].min(), v[len(v)//2:].max()), len(kt), "knots")
