#!/usr/bin/env python3
"""Hard sync of the TB-303 oscillator in ngspice. The instrument has no
sync; here a switch connects the base of the latch's PNP (Q27) to ground
through 4.7k for a microsecond, which fires the latch from anywhere on the
ramp.

The switch is ideal on purpose (open, it passes femtoamps). The latch turns
on from nanoamps, and anything real hung on that node moves its own firing
level: with a diode in the switch's place, the diode's 3 nA of leakage
alone lowered the level the oscillator fires at by itself from 5.33 V to
about 3.7 V.

  sync_resets.py look IEXPO MASTER_HZ [WIDTH_US]   prints each forced reset
  sync_resets.py                                   writes the references the tests use
"""
import json, os, subprocess, sys, tempfile
import numpy as np
import run_tb303 as r

HERE = os.path.dirname(os.path.abspath(__file__))
NODES = r.NODES + ["v(syn)", "v(x1.pb)"]
PULSE_US = 1.0
R_SYNC = "4.7k"
# The model's sync time, against the moment the ramp is half-way back up.
HALF_US = 0.318

def run(iexpo, master_hz, seconds, skip, tmax=20e-9, width_us=PULSE_US, r_sync=R_SYNC, ic=None, phase=0.37):
    deck = open(os.path.join(HERE, "osc303.cir")).read()
    deck = deck.replace(".param iexpo=24u", f".param iexpo={iexpo}")
    per = 1.0 / master_hz
    # `syn` marks the pulse for the scripts; `ctl` closes the switch.
    extra = f"""vs syn 0 pulse(12 0 {phase * per} 50n 50n {width_us}u {per})
rmark syn 0 1meg
vc ctl 0 pulse(0 12 {phase * per} 50n 50n {width_us}u {per})
ssync x1.pb n1 ctl 0 SWSYNC
rs n1 0 {r_sync}
.model SWSYNC sw(vt=6 vh=1 ron=1 roff=1e15)
"""
    start = ".ic v(ramp)=9 v(x2.e8)=7"
    if ic is not None:
        deck = deck.replace(start, ".ic " + " ".join(f"{k}={v}" for k, v in ic.items()))
        start = ".ic "
    i = deck.index(start)
    deck = deck[:i] + extra + deck[i:]
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, "w.txt")
        deck = deck.replace(".end\n", f"\n.control\ntran {tmax} {seconds} {skip} {tmax}\nset wr_singlescale\nwrdata {out} {' '.join(NODES)}\n.endc\n.end\n")
        open(os.path.join(d, "deck.cir"), "w").write(deck)
        for inc in ("models.lib", "core.lib"):
            os.symlink(os.path.join(HERE, inc), os.path.join(d, inc))
        res = subprocess.run(["ngspice", "-b", "deck.cir"], capture_output=True, text=True, cwd=d)
        if not os.path.exists(out):
            raise RuntimeError(res.stdout[-2000:] + res.stderr[-2000:])
        a = np.loadtxt(out)
    return a[:, 0], {n: a[:, i + 1] for i, n in enumerate(NODES)}

def pulses_of(t, col):
    s = (col["v(syn)"] < 6.0).astype(int)
    i = np.nonzero(np.diff(s) == 1)[0]
    return t[i]

def forced(t, col):
    """Each sync pulse: ramp before, its top after, when it is half-way up
    (after the pulse), how long the recharge takes (10 % to 90 %), and
    where the straight ramp that follows would have started from."""
    ramp = col["v(ramp)"]
    out = []
    for p in pulses_of(t, col):
        if p < t[0] + 30e-6 or p > t[-1] - 120e-6:
            continue
        before = np.interp(p - 0.05e-6, t, ramp)
        w = (t > p) & (t < p + 40e-6)
        top = ramp[w].max(); t_top = t[w][np.argmax(ramp[w])]
        def when(frac):
            level = before + frac * (top - before)
            k = np.nonzero((ramp[w][:-1] < level) & (ramp[w][1:] >= level))[0][0]
            return t[w][k] + (level - ramp[w][k]) * (t[w][k + 1] - t[w][k]) / (ramp[w][k + 1] - ramp[w][k])
        seg = (t > p + 40e-6) & (t < p + 100e-6)
        fit = np.polyfit(t[seg], ramp[seg], 1)
        out.append(dict(pulse=p, before=before, top=top, half=when(0.5) - p, rise=when(0.9) - when(0.1),
                        start=np.polyval(fit, when(0.5)), top_at=t_top - p))
    return out

def natural(iexpo):
    t, c = r.run(iexpo, 0.02 + 3 * r.C33 * 6.1 / iexpo, skip=0.02, tmax=20e-9)
    ramp = c["v(ramp)"]
    rs = r.resets(t, ramp)[0]
    w = (t > rs - 5e-6) & (t < rs + 40e-6)
    seg = (t > rs + 40e-6) & (t < rs + 100e-6)
    fit = np.polyfit(t[seg], ramp[seg], 1)
    return ramp[w].min(), ramp[w].max(), np.polyval(fit, rs)

def look(iexpo, master_hz, width_us=PULSE_US):
    lo, hi, start = natural(iexpo)
    print("natural reset: from %.3f V to a top of %.3f V; the ramp that follows starts from %.4f V" % (lo, hi, start))
    t, col = run(iexpo, master_hz, 0.02 + 4.2 / master_hz, 0.02, width_us=width_us)
    for f in forced(t, col)[:3]:
        print("forced from %.3f V: top %.3f V %.2f us after the pulse; half-way %.3f us after it; 10-90 %% in %.3f us; ramp then starts from %.4f V"
              % (f["before"], f["top"], f["top_at"] * 1e6, f["half"] * 1e6, f["rise"] * 1e6, f["start"]))

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "look":
        look(float(sys.argv[2]), float(sys.argv[3]), *(float(x) for x in sys.argv[4:5]))

# name: (charging current, master's frequency)
CASES = {
    "low": (13.4e-6, 300.0),     # 225 Hz slave, every reset forced a quarter of the way down
    "mixed": (13.4e-6, 140.0),   # one reset of its own, then a forced one
    "early": (53.6e-6, 2700.0),  # 900 Hz slave reset a third of the way down
    "high": (150e-6, 1900.0),    # 2.5 kHz slave, its own reset and a forced one
}

def calibrate():
    """How far short of its usual top a forced recharge stops, against the
    ramp voltage it starts from."""
    iexpo = 13.4e-6
    start = natural(iexpo)[2]
    f_nat = iexpo / (r.C33 * 5.94)
    rows = []
    for ratio in (1.02, 1.1, 1.25, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0, 6.5, 8.0, 10.0, 13.0, 17.0, 25.0):
        hz = f_nat * ratio
        t, col = run(iexpo, hz, 0.01 + 6.2 / hz, 0.01 + 2 / hz)
        f = forced(t, col)[-1]
        rows.append((f["before"], start - f["start"]))
        print("from %.3f V: short by %.1f mV" % (rows[-1][0], rows[-1][1] * 1e3))
    path = os.path.join(HERE, "../../src/tb303/sync_calib.rs")
    with open(path, "w") as out:
        out.write("//! Generated by spice/tb303/sync_resets.py from ngspice runs of the\n//! oscillator with a sync pulse wired in. Do not edit by hand.\n\n")
        out.write("/// Ramp voltage a forced recharge starts from, and how far short of the\n/// usual top it stops (volts).\n")
        out.write("pub const FORCED_FROM: [f64; %d] = [%s];\n" % (len(rows), ", ".join("%.4f" % a for a, _ in rows)))
        out.write("pub const FORCED_SHORT: [f64; %d] = [%s];\n" % (len(rows), ", ".join("%.5f" % b for _, b in rows)))

def reference(name):
    sys.path.insert(0, os.path.join(HERE, ".."))
    from calibrate import simplify
    iexpo, master_hz = CASES[name]
    per = 1.0 / master_hz
    span = max(3.2 * per, (340 if name != "high" else 120) / 48000.0)
    # A coarse run to let the square shaper settle, then a fine one started
    # from the coarse run's state at the start of one of the master's cycles.
    settle = np.ceil(0.3 / per) * per
    t, c = run(iexpo, master_hz, settle + 0.1 * per, settle - 0.5 * per, tmax=min(per / 800, 0.25e-6), phase=0.5)
    k = np.searchsorted(t, settle)
    state = {n: float(c[n][k]) for n in ("v(ramp)", "v(saw)", "v(gate)", "v(x2.e8)", "v(x2.b8)", "v(x2.x10)", "v(x1.pb)")}
    t, c = run(iexpo, master_hz, span + 2.6 * per, 0.25 * per, tmax=20e-9, ic=state, phase=0.5)
    f = forced(t, c)[0]
    anchor = f["pulse"] + f["half"] - HALF_US * 1e-6
    data = {"master": master_hz, "iexpo": iexpo, "lead": float(anchor - t[0]), "span": float(t[-1] - anchor)}
    new = np.diff(t, prepend=-1.0) > 0   # ngspice repeats a time point at each pulse edge
    for key, node in (("saw", "v(saw)"), ("sq", "v(sq)")):
        kt, kv = simplify(t[new] - anchor, c[node][new], 3e-4)
        data[key] = {"t": [float(f"{x:.12e}") for x in kt], "v": [float(f"{x:.6f}") for x in kv]}
    path = os.path.join(HERE, f"../../tests/data/tb303_sync_{name}.json")
    json.dump(data, open(path, "w"))
    print(name, {k: len(data[k]["t"]) for k in ("saw", "sq")}, "knots;", os.path.getsize(path) // 1024, "kB")

if __name__ == "__main__" and not (len(sys.argv) > 1 and sys.argv[1] == "look"):
    if "--references-only" not in sys.argv:
        calibrate()
    for name in CASES:
        reference(name)
