#!/usr/bin/env python3
"""Saves ngspice waveforms of the transistor-level oscillator for the tests
to compare the real-time model against, sample for sample.

Writes ../tests/data/wave_<name>.json: each output as straight-line knots
(time in seconds from a reset, volts), accurate to 0.2 mV.
"""
import json, os
import numpy as np
import run_osc1 as osc
from calibrate import simplify, C1

HERE = os.path.dirname(os.path.abspath(__file__))
# name: (charging current, temperature, width bias). The first is a
# calibration point; the others are conditions the calibration never saw.
CASES = {
    "a220": (8.8e-6, 25.0, 0.0),
    "mid_warm_wide": (44e-6, 35.0, -1.5),
    "high_narrow": (150e-6, 25.0, -2.5),
    "top": (300e-6, 30.0, 0.0),
}
SPAN = 300 / 48000.0   # at least this long, so the comparison covers many samples

def main():
    for name, (iexpo, temp, width) in CASES.items():
        period = C1 * 3.99 / iexpo + 2e-6
        cycles = max(1.6, SPAN / period + 0.6)
        a = osc.run(iexpo, temp, width, cycles=cycles, tstep=min(period / 4000, 10e-9 if period < 1e-3 else 25e-9))
        t = a[:, 0]; col = {n: a[:, i + 1] for i, n in enumerate(osc.NODES)}
        fire = osc.crossings(t, col["v(out)"], -3.0, False)[0]
        near = (t > fire - 1e-6) & (t < fire + 1e-6)
        t_reset = t[near][np.argmin(col["v(ramp)"][near])]
        fires = osc.crossings(t, col["v(out)"], -3.0, False)
        freq = (len(fires) - 1) / (fires[-1] - fires[0])
        out = {"freq": float(freq), "iexpo": iexpo, "temp": temp, "width": width, "span": float(t[-1] - t_reset), "lead": float(t_reset - t[0])}
        for key, node in (("saw", "v(sawo)"), ("tri", "v(tri)"), ("rect", "v(rect)")):
            kt, kv = simplify(t - t_reset, col[node], 2e-4)
            out[key] = {"t": [float(f"{x:.12e}") for x in kt], "v": [float(f"{x:.6f}") for x in kv]}
        path = os.path.join(HERE, f"../tests/data/wave_{name}.json")
        json.dump(out, open(path, "w"))
        print(name, {k: len(out[k]["t"]) for k in ("saw", "tri", "rect")}, "knots;", os.path.getsize(path) // 1024, "kB")

if __name__ == "__main__":
    main()
