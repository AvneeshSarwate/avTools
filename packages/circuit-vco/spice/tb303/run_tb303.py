#!/usr/bin/env python3
"""Runs osc303.cir in ngspice and returns its waveforms."""
import os, subprocess, tempfile
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
NODES = ["v(ramp)", "v(saw)", "v(sq)", "v(gate)", "v(x2.e8)", "v(x2.b8)", "v(x2.x10)"]
C33 = 0.01e-6

def run(iexpo, seconds, skip=0.0, tmax=None, temp=25.0, ic=None):
    """`seconds` of simulated time; output starts at `skip`. `tmax` caps the
    time step (None: ngspice chooses, with a cap of 1/200 of a cycle)."""
    period = C33 * 6.1 / iexpo
    tmax = tmax or period / 200
    deck = open(os.path.join(HERE, "osc303.cir")).read()
    deck = deck.replace(".param iexpo=24u", f".param iexpo={iexpo}").replace("temp=25 ", f"temp={temp} ")
    if ic is not None:
        # start from a state saved from an earlier run: {node: volts}
        deck = deck.replace(".ic v(ramp)=9 v(x2.e8)=7", ".ic " + " ".join(f"{k}={v}" for k, v in ic.items()))
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, "w.txt")
        deck = deck.replace(".end\n", f"""
.control
tran {tmax} {seconds} {skip} {tmax}
set wr_singlescale
wrdata {out} {' '.join(NODES)}
.endc
.end
""")
        open(os.path.join(d, "deck.cir"), "w").write(deck)
        for inc in ("models.lib", "core.lib"):
            os.symlink(os.path.join(HERE, inc), os.path.join(d, inc))
        r = subprocess.run(["ngspice", "-b", "deck.cir"], capture_output=True, text=True, cwd=d)
        if not os.path.exists(out):
            raise RuntimeError(r.stdout[-2000:] + r.stderr[-2000:])
        a = np.loadtxt(out)
    return a[:, 0], {n: a[:, i + 1] for i, n in enumerate(NODES)}

def resets(t, ramp):
    """Times at which the ramp is recharged (its rising crossings of 8 V)."""
    s = (ramp > 8.0).astype(int)
    i = np.nonzero(np.diff(s) == 1)[0]
    return t[i] + (8.0 - ramp[i]) * (t[i + 1] - t[i]) / (ramp[i + 1] - ramp[i])

LEAD = 0.3e-6   # the model's reset starts this long before the ramp is back up through 8 V

def fire_time(t, ramp, crossing):
    """The moment the model takes as the latch firing, and the voltage the
    straight ramp, extended, has then. Tying it to the recharge itself (the
    ramp coming back up through 8 V at `crossing`) keeps the timing right on
    slow ramps, where the latch turns on gradually and the bottom is flat."""
    t_fire = crossing - LEAD
    ta, tb = crossing - 20e-6, crossing - 10e-6
    ra, rb = np.interp(ta, t, ramp), np.interp(tb, t, ramp)
    return t_fire, rb - (ra - rb) / (tb - ta) * (t_fire - tb)

if __name__ == "__main__":
    for iexpo in (3.35e-6, 13.4e-6, 53.6e-6, 150e-6):
        period = C33 * 6.1 / iexpo
        t, c = run(iexpo, max(0.25, 8 * period), skip=max(0.25, 8 * period) - 3.2 * period)
        r = resets(t, c["v(ramp)"])
        T = r[-1] - r[-2]
        one = (t >= r[-2]) & (t < r[-1])
        sq = c["v(sq)"][one]; mid = 0.5 * (sq.max() + sq.min())
        high = np.trapezoid((sq > mid).astype(float), t[one]) / T
        print(f"I={iexpo*1e6:6.2f} uA: {1/T:8.2f} Hz  ramp {c['v(ramp)'][one].min():.3f}..{c['v(ramp)'][one].max():.3f}  saw {c['v(saw)'][one].min():.3f}..{c['v(saw)'][one].max():.3f}"
              f"  sq {sq.min():.3f}..{sq.max():.3f} high {high*100:.1f} %  e8 {c['v(x2.e8)'][one].mean():.3f}")
        if abs(iexpo - 13.4e-6) < 1e-9:
            print("   phase: ramp saw sq b8 e8")
            for ph in [0.0005, 0.002, 0.01, 0.03, 0.06, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.97, 0.995]:
                tt = r[-2] + ph * T
                print("   %.4f " % ph + " ".join("%7.3f" % np.interp(tt, t, c[n]) for n in ["v(ramp)", "v(saw)", "v(sq)", "v(x2.b8)", "v(x2.e8)"]))
