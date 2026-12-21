#!/usr/bin/env python3
"""Measures how the board's oscillators disturb one another through the
shared supply, in ngspice, and writes

  ../src/minimoog/coupling_calib.rs   numbers the real-time model uses
  ../tests/data/coupling_ref.json     a two-oscillator run for the tests

The supply network is an assumption: the regulator's output resistance is
mini-moop's ngspice figure for the drawn regulator (0.07 ohm); the harness
inductance (1 uH) and the equivalent series resistance of the board's 5.6 uF
tantalum capacitors (1.5 ohm) are typical values, not from the manual.
"""
import json, os, subprocess, tempfile
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
R_REG, L_HARNESS, C_BOARD, ESR = 0.07, 1e-6, 5.6e-6, 1.5
C1 = 0.01e-6

HEAD = f"""coupling
.include {HERE}/models.lib
.include {HERE}/core-full.lib
.include {HERE}/shapers.lib
.options temp=25 tnom=25 reltol=1e-6 abstol=1e-13 vntol=1e-7
* supply: regulator output resistance and harness inductance, then the board's tantalum
vps vps 0 10
rps vps vpl {R_REG}
lps vpl vp {L_HARNESS}
cpd vp vpc {C_BOARD}
rpd vpc 0 {ESR}
vns vns 0 -10
rns vns vnl {R_REG}
lns vnl vn {L_HARNESS}
cnd vn vnc {C_BOARD}
rnd vnc 0 {ESR}
* the "-4 V" line: R166 / R174 from -10 V, C14
r166 vn m4 6.2k
r174 m4 0 3.9k
c14 m4 0 0.12u
vw width 0 0
"""

def ngspice(deck, outputs=()):
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, "deck.cir"), "w").write(deck)
        r = subprocess.run(["ngspice", "-b", "deck.cir"], capture_output=True, text=True, cwd=d)
        values = {}
        for line in r.stdout.splitlines():
            parts = line.split()
            if len(parts) == 3 and parts[1] == "=":
                try: values[parts[0]] = float(parts[2])
                except ValueError: pass
        files = {name: np.loadtxt(os.path.join(d, name)) for name in outputs}
        return values, files

def rail_current():
    """One oscillator on ideal rails: the current it returns to -10 V, against
    its sawtooth voltage and the rectangle's state."""
    deck = f"""rail current
.include {HERE}/models.lib
.include {HERE}/core-full.lib
.include {HERE}/shapers.lib
.options temp=25 tnom=25 reltol=1e-6
vp vp 0 10
vn vn 0 -10
vm4 m4 0 -3.86
vw width 0 0
iexp ramp 0 88e-6
x1 ramp saw out vp vn m4 corefull
x2 saw width sawo tri rect vp vn shapers
.ic v(ramp)=-1
.control
tran 20n 1.6m 0.6m 20n
set wr_singlescale
wrdata cur.txt i(vn) v(saw) v(rect) v(out)
.endc
.end
"""
    _, files = ngspice(deck, ["cur.txt"])
    a = files["cur.txt"]
    i_n, saw, rect, out = a[:, 1], a[:, 2], a[:, 3], a[:, 4]
    quiet = out > -1.0                      # leave the reset pulse out
    low = (rect < -2.0).astype(float)
    A = np.column_stack([np.ones(quiet.sum()), saw[quiet], low[quiet]])
    coef, *_ = np.linalg.lstsq(A, i_n[quiet], rcond=None)
    return [float(c) for c in coef]         # amperes; per volt of sawtooth; with the rectangle low

def fire_delay(iexpo, lead):
    """One oscillator on the supply network. A second one's reset is imitated
    by the change it makes in the -10 V rail current, `lead` seconds before
    this one would fire. Returns how much later this one fires."""
    period = C1 * 3.99 / iexpo
    def run(t_stim):
        stim = ""
        if t_stim is not None:
            # measured: the current returned to -10 V drops through the reset and stays 6.3 mA lower
            pts = [(-1e-9, 0), (0.02e-6, 4.5), (0.1e-6, 6.3), (0.2e-6, 8.7), (0.3e-6, 10.9), (0.45e-6, 7.3), (0.6e-6, 6.3), (1, 6.3)]
            stim = "istim vn 0 PWL(0 0 " + " ".join(f"{t_stim + a:.12e} {b * 1e-3:.6e}" for a, b in pts) + ")"
        deck = HEAD + f"""ia ramp 0 {iexpo}
xa1 ramp saw out vp vn m4 corefull
xa2 saw width sawo tri rect vp vn shapers
{stim}
.ic v(ramp)=-1
.control
tran 5n {2.9 * period} {1.6 * period} 5n
meas tran t1 when v(out)=-3 fall=1
print t1
.endc
.end
"""
        values, _ = ngspice(deck)
        return values["t1"]
    t0 = run(None)
    return [run(t0 - l) - t0 for l in lead]

def two_oscillators(ia=88e-6, ib=88.9e-6):
    deck = HEAD + f"""ia rampa 0 {ia}
xa1 rampa sawa outa vp vn m4 corefull
xa2 sawa width sawoa tria recta vp vn shapers
ib rampb 0 {ib}
xb1 rampb sawb outb vp vn m4 corefull
xb2 sawb width sawob trib rectb vp vn shapers
.ic v(rampa)=-1 v(rampb)=-3
.control
tran 50n 62m 2m 0.5u
set wr_singlescale
wrdata two.txt v(outa) v(outb)
.endc
.end
"""
    _, files = ngspice(deck, ["two.txt"])
    a = files["two.txt"]; t = a[:, 0]
    def falls(y):
        s = (y > -3).astype(int); i = np.nonzero(np.diff(s) == -1)[0]
        return t[i] + (-3 - y[i]) * (t[i + 1] - t[i]) / (y[i + 1] - y[i])
    fa, fb = falls(a[:, 1]), falls(a[:, 2])
    rows = []
    for k in range(1, len(fa)):
        j = np.searchsorted(fb, fa[k]) - 1
        if j >= 0:
            rows.append([float(fa[k] - fb[j]), float(fa[k] - fa[k - 1])])
    return {"ia": ia, "ib": ib, "period_b": float(np.mean(np.diff(fb))), "a_periods": sorted(rows)}

def arr(name, values, fmt="{:.6e}"):
    return f"pub const {name}: [f64; {len(values)}] = [{', '.join(fmt.format(v) for v in values)}];\n"

def main():
    i0, per_volt, rect_low = rail_current()
    print("rail current: %.3f mA, %.4f mA/V, %.3f mA with the rectangle low" % (i0 * 1e3, per_volt * 1e3, rect_low * 1e3))
    lead = [0.1e-6, 0.25e-6, 0.5e-6, 0.75e-6, 1e-6, 1.5e-6, 2e-6, 3e-6, 5e-6, 8e-6, 15e-6]
    currents = [8.8e-6, 88e-6]
    delays = [fire_delay(i, lead) for i in currents]
    for i, d in zip(currents, delays):
        print("I=%g:" % i, " ".join("%.0f" % (x * 1e9) for x in d), "ns")
    two = two_oscillators()
    json.dump({"supply": {"r_reg": R_REG, "esr": ESR}, "two": two},
              open(os.path.join(HERE, "../tests/data/coupling_ref.json"), "w"))
    out = "//! Generated by spice/coupling.py from ngspice runs. Do not edit by hand.\n\n"
    out += "/// Current one oscillator returns to the -10 V rail: with the sawtooth at 0 V and\n"
    out += "/// the rectangle high (A), per volt of sawtooth (A/V), and extra with the rectangle low (A).\n"
    out += f"pub const RAIL_I0: f64 = {i0:.6e};\npub const RAIL_PER_VOLT: f64 = {per_volt:.6e};\npub const RAIL_RECT_LOW: f64 = {rect_low:.6e};\n"
    out += "/// Supply network the measurements below were made with, ohms.\n"
    out += f"pub const REF_R_REG: f64 = {R_REG};\npub const REF_ESR: f64 = {ESR};\n"
    out += "/// How much later an oscillator fires when another one reset shortly before it would\n"
    out += "/// have fired: seconds of delay against seconds of lead, at two ramp slopes (V/s).\n"
    out += arr("DELAY_LEAD", lead)
    out += arr("DELAY_SLOPE", [i / C1 for i in currents], "{:.1f}")
    out += arr("DELAY_SLOW", delays[0]) + arr("DELAY_FAST", delays[1])
    open(os.path.join(HERE, "../src/minimoog/coupling_calib.rs"), "w").write(out)

if __name__ == "__main__":
    main()
