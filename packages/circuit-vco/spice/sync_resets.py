#!/usr/bin/env python3
"""Hard sync of the Minimoog oscillator in ngspice. The instrument has no
sync; this is the obvious way to add it: the master's Schmitt trigger pulse
(here a source shaped like one) pulls the slave's Schmitt trigger input low
through a resistor and a diode, so the slave fires with the master.

  sync_resets.py look IEXPO MASTER_HZ   prints each forced reset
  sync_resets.py                        writes the references the tests use
"""
import json, os, subprocess, sys, tempfile
import numpy as np
import run_osc1 as osc

HERE = os.path.dirname(os.path.abspath(__file__))
NODES = osc.NODES + ["v(syn)"]
# The board's own Schmitt pulse: from -0.5 V to about -5 V, 0.45 us long.
PULSE_LOW = -5.0
PULSE_US = 0.45
# Series resistor. 2.2k fires the slave from anywhere on its ramp; with 10k
# it only fires once the ramp is more than half-way down.
R_SYNC = "2.2k"
# name: (charging current, master's frequency, width bias)
CASES = {
    "early": (17.6e-6, 1500.0, 0.0),      # 440 Hz slave reset a third of the way down, every time
    "late": (17.6e-6, 560.0, -1.5),       # ... three quarters of the way down
    "mixed": (17.6e-6, 337.0, 0.0),       # one reset of its own, then a forced one
    "high": (150e-6, 2300.0, 0.0),        # 3.7 kHz slave
}
SPAN = {"high": 240 / 48000.0}

def run(iexpo, master_hz, seconds, skip, width_us=PULSE_US, r_sync=R_SYNC, tstep=5e-9, bias=0.0):
    deck = open(os.path.join(HERE, "osc1.cir")).read()
    deck = deck.replace(".param iexpo=8.8u width=0", f".param iexpo={iexpo} width={bias}")
    per = 1.0 / master_hz
    extra = f"""vs syn 0 pulse(-0.5 {PULSE_LOW} {0.37 * per} 50n 50n {width_us}u {per})
rs syn n1 {r_sync}
ds x1.x n1 DSWITCH
.model DSWITCH D (IS=3n N=1.8 RS=0.7 CJO=2p M=0.4 TT=6n)
"""
    deck = deck.replace(".ic v(ramp)=-1\n", extra + ".ic v(ramp)=-1\n")
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, "w.txt")
        ctl = f"\n.control\ntran {tstep} {seconds} {skip} {tstep}\nset wr_singlescale\nwrdata {out} {' '.join(NODES)}\n.endc\n.end\n"
        deck = deck.replace(".end\n", ctl)
        open(os.path.join(d, "deck.cir"), "w").write(deck)
        for inc in ("models.lib", "core-full.lib", "shapers.lib"):
            os.symlink(os.path.join(HERE, inc), os.path.join(d, inc))
        r = subprocess.run(["ngspice", "-b", "deck.cir"], capture_output=True, text=True, cwd=d)
        if not os.path.exists(out):
            raise RuntimeError(r.stdout[-2000:] + r.stderr[-2000:])
        a = np.loadtxt(out)
    return a[:, 0], {n: a[:, i + 1] for i, n in enumerate(NODES)}

def resets(t, col):
    """Each reset: when the ramp is lowest, its voltage there, when the
    straight ramp that follows would have been at 0 V, and whether a sync
    pulse caused it."""
    ramp = col["v(ramp)"]
    fires = osc.crossings(t, col["v(out)"], -3.0, False)
    pulses = osc.crossings(t, col["v(syn)"], -2.5, False)
    out = []
    for k, f in enumerate(fires):
        near = (t > f - 3e-6) & (t < f + 1e-6)
        i = np.argmin(ramp[near]); t_low = t[near][i]; v_low = ramp[near][i]
        nxt = fires[k + 1] if k + 1 < len(fires) else t[-1]
        later = pulses[(pulses > t_low + 1e-6)]
        end = min(nxt, later[0] if len(later) else nxt) - 2e-6
        seg = (t > t_low + 8e-6) & (t < end)
        if seg.sum() < 10:
            continue
        p = np.polyfit(t[seg], ramp[seg], 1)
        t_zero = -p[1] / p[0]
        forced = np.any(np.abs(pulses - f) < 3e-6)
        release = osc.crossings(t, col["v(out)"], -3.0, True)
        release = release[release > f]
        out.append(dict(t_low=t_low, v_low=v_low, dead=t_zero - t_low, forced=bool(forced), fire=f,
                        held=(release[0] - f) if len(release) else float("nan"),
                        lag=(f - pulses[np.argmin(np.abs(pulses - f))]) if forced else float("nan")))
    return out

def look(iexpo, master_hz, **kw):
    t, col = run(iexpo, master_hz, 4.2 / master_hz + 1e-3, 1e-3, **kw)
    for r in resets(t, col):
        print("%s reset: ramp lowest %.3f V; runs free %.3f us later; trigger held %.2f us; fired %.2f us after the pulse"
              % ("forced " if r["forced"] else "natural", r["v_low"], r["dead"] * 1e6, r["held"] * 1e6, r["lag"] * 1e6))

def reference(name):
    from calibrate import simplify
    iexpo, master_hz, bias = CASES[name]
    per = 1.0 / master_hz
    cycles = int(np.ceil(SPAN.get(name, 300 / 48000.0) / per)) + 1
    skip = 1e-3 + 2 * per
    t, col = run(iexpo, master_hz, skip + (cycles + 1.2) * per, skip, bias=bias)
    pulses = osc.crossings(t, col["v(syn)"], -2.5, False)
    # The moment the model's sync time stands for: the ramp's lowest point,
    # where the reset transistor starts to discharge the capacitor.
    near = (t > pulses[0] - 0.5e-6) & (t < pulses[0] + 3e-6)
    anchor = t[near][np.argmin(col["v(ramp)"][near])]
    keep = t <= anchor + cycles * per
    out = {"master": master_hz, "iexpo": iexpo, "width": bias, "lead": float(anchor - t[0]), "span": float(cycles * per),
           "after_pulse": float(anchor - pulses[0])}
    for key, node in (("saw", "v(sawo)"), ("tri", "v(tri)"), ("rect", "v(rect)")):
        kt, kv = simplify(t[keep] - anchor, col[node][keep], 4e-4 if name == "high" else 2e-4)
        out[key] = {"t": [float(f"{x:.12e}") for x in kt], "v": [float(f"{x:.6f}") for x in kv]}
    path = os.path.join(HERE, f"../tests/data/wave_sync_{name}.json")
    json.dump(out, open(path, "w"))
    print(name, {k: len(out[k]["t"]) for k in ("saw", "tri", "rect")}, "knots;", os.path.getsize(path) // 1024, "kB")

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "look":
        look(float(sys.argv[2]), float(sys.argv[3]))
    else:
        for name in sys.argv[1:] or CASES:
            reference(name)
