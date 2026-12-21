#!/usr/bin/env python3
"""Runs dco.cir in ngspice and returns the waveforms of its last cycles."""
import os, subprocess, tempfile
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
NODES = ["v(saw)", "v(clk)", "v(sj)", "v(b5)"]

def run(freq, iexpo=None, cycles=2.0, settle=3.0, params="", temp=25.0, tmax=None):
    iexpo = 12e-9 * freq if iexpo is None else iexpo
    period = 1.0 / freq
    tmax = tmax or min(period / 2000, 20e-9)
    deck = open(os.path.join(HERE, "dco.cir")).read()
    deck = deck.replace(".param iexpo=5.28u freq=440", f".param iexpo={iexpo} freq={freq}")
    deck = deck.replace("temp=25 ", f"temp={temp} ")
    if params:
        deck = deck.replace(".param vhi=4.0", f".param {params}\n.param vhi=4.0") if "vhi" not in params else deck.replace(
            ".param vhi=4.0 vlo=0.2 tedge=50n rclk=100", f".param {params}")
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, "w.txt")
        deck = deck.replace(".end\n", f"""
.control
tran {tmax} {(settle + cycles) * period} {(settle - 0.25) * period} {tmax}
set wr_singlescale
wrdata {out} {' '.join(NODES)}
.endc
.end
""")
        open(os.path.join(d, "deck.cir"), "w").write(deck)
        for inc in ("models.lib", "wavegen.lib"):
            os.symlink(os.path.join(HERE, inc), os.path.join(d, inc))
        r = subprocess.run(["ngspice", "-b", "deck.cir"], capture_output=True, text=True, cwd=d)
        if not os.path.exists(out):
            raise RuntimeError(r.stdout[-2000:] + r.stderr[-2000:])
        a = np.loadtxt(out)
    return a[:, 0], {n: a[:, i + 1] for i, n in enumerate(NODES)}

def clock_edges(t, clk, rising=False):
    level = 0.5 * (clk.max() + clk.min())
    s = (clk > level).astype(int)
    i = np.nonzero(np.diff(s) == (1 if rising else -1))[0]
    return t[i] + (level - clk[i]) * (t[i + 1] - t[i]) / (clk[i + 1] - clk[i])

if __name__ == "__main__":
    for freq in (55.0, 440.0, 4186.0):
        t, c = run(freq)
        e = clock_edges(t, c["v(clk)"])[-2]
        saw = c["v(saw)"]
        one = (t >= e) & (t < e + 1 / freq)
        top = saw[one].max(); bottom = saw[one].min()
        ttop = t[one][np.argmax(saw[one])] - e
        print(f"{freq:7.1f} Hz: top {top:.3f} V, bottom {bottom:.3f} V, p-p {top-bottom:.3f}, residue {top/bottom*100:.1f} %, edge to top {ttop*1e6:.2f} us")
        if freq == 440.0:
            print("   us after edge: saw V")
            for du in [-0.5, 0.05, 0.1, 0.2, 0.3, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5, 6, 6.5, 7, 8, 10, 15]:
                print(f"   {du:6.2f} {np.interp(e + du * 1e-6, t, saw):9.4f}   b5 {np.interp(e + du * 1e-6, t, c['v(b5)']):7.3f}  sj {np.interp(e + du * 1e-6, t, c['v(sj)'])*1e3:8.2f} mV")
