#!/usr/bin/env python3
"""Runs osc1.cir in ngspice for one charging current and temperature and
prints one cycle's measurements as JSON. Optionally saves the waveforms.

usage: run_osc1.py IEXPO [TEMP] [WIDTH] [--save FILE]
"""
import json, subprocess, sys, tempfile, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
NODES = ["v(ramp)", "v(saw)", "v(out)", "v(tri)", "v(rect)", "v(sawo)", "v(x1.b10)", "v(x1.x)"]

def run(iexpo, temp=25.0, width=0.0, cycles=2.0, tstep=None):
    period = 0.01e-6 * 3.99 / iexpo + 1e-6
    tstop = (1.3 + cycles) * period
    tstart = 0.3 * period
    tstep = tstep or min(period / 2000, 5e-9 * max(1.0, period / 2e-4))
    deck = open(os.path.join(HERE, "osc1.cir")).read()
    deck = deck.replace(".param iexpo=8.8u width=0", f".param iexpo={iexpo} width={width}")
    deck = deck.replace("temp=25 ", f"temp={temp} ")
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, "w.txt")
        ctl = f"""
.control
tran {tstep} {tstop} {tstart} {tstep}
set wr_singlescale
wrdata {out} {' '.join(NODES)}
.endc
.end
"""
        deck = deck.replace(".end\n", ctl)
        path = os.path.join(d, "deck.cir")
        open(path, "w").write(deck)
        for inc in ("models.lib", "core-full.lib", "shapers.lib"):
            os.symlink(os.path.join(HERE, inc), os.path.join(d, inc))
        r = subprocess.run(["ngspice", "-b", path], capture_output=True, text=True, cwd=d)
        if not os.path.exists(out):
            raise RuntimeError(r.stdout[-2000:] + r.stderr[-2000:])
        return np.loadtxt(out)

def crossings(t, y, level, rising):
    s = (y > level).astype(int)
    idx = np.nonzero(np.diff(s) == (1 if rising else -1))[0]
    return t[idx] + (level - y[idx]) * (t[idx + 1] - t[idx]) / (y[idx + 1] - y[idx])

def measure(a):
    t = a[:, 0]
    col = {n: a[:, i + 1] for i, n in enumerate(NODES)}
    fire = crossings(t, col["v(out)"], -3.0, False)
    release = crossings(t, col["v(out)"], -3.0, True)
    off = crossings(t, col["v(x1.b10)"], -0.3, True)   # Q10's base lets go
    period = fire[1] - fire[0]
    one = (t >= fire[0]) & (t < fire[1])
    m = {
        "period": period,
        "freq": 1.0 / period,
        "ramp_lo": col["v(ramp)"][one].min(), "ramp_hi": col["v(ramp)"][one].max(),
        "saw_lo": col["v(saw)"][one].min(), "saw_hi": col["v(saw)"][one].max(),
        "tri_lo": col["v(tri)"][one].min(), "tri_hi": col["v(tri)"][one].max(),
        "rect_lo": col["v(rect)"][one].min(), "rect_hi": col["v(rect)"][one].max(),
        "schmitt_pulse": release[release > fire[0]][0] - fire[0],
        "q10_off": off[off > fire[0]][0] - fire[0],
    }
    rect = col["v(rect)"][one]
    mid = 0.5 * (m["rect_lo"] + m["rect_hi"])
    m["rect_high_fraction"] = float(np.trapezoid((rect > mid).astype(float), t[one]) / period)
    return {k: float(v) for k, v in m.items()}

if __name__ == "__main__":
    args = [x for x in sys.argv[1:] if not x.startswith("--")]
    iexpo = float(args[0]); temp = float(args[1]) if len(args) > 1 else 25.0
    width = float(args[2]) if len(args) > 2 else 0.0
    a = run(iexpo, temp, width)
    if "--save" in sys.argv:
        np.save(sys.argv[sys.argv.index("--save") + 1], a)
    print(json.dumps(measure(a)))
