#!/usr/bin/env python3
"""Runs the MSK 013 decks in ngspice."""
import os, subprocess, tempfile
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
C19 = 1200e-12

def _run(deck_name, edits, control, outputs, temp=25.0):
    deck = open(os.path.join(HERE, deck_name)).read().replace("temp=25 ", f"temp={temp} ")
    for a, b in edits:
        assert a in deck, a
        deck = deck.replace(a, b)
    with tempfile.TemporaryDirectory() as d:
        deck = deck.replace(".end\n", f"\n.control\n{control}\n.endc\n.end\n")
        open(os.path.join(d, "deck.cir"), "w").write(deck)
        for inc in ("models.lib", "core.lib", "shaper.lib"):
            os.symlink(os.path.join(HERE, inc), os.path.join(d, inc))
        r = subprocess.run(["ngspice", "-b", "deck.cir"], capture_output=True, text=True, cwd=d)
        if "Transient op" in r.stdout or "transient op" in r.stdout.lower() and "dc" in control[:3]:
            raise RuntimeError("ngspice fell back to a transient operating point")
        out = []
        for name in outputs:
            path = os.path.join(d, name)
            if not os.path.exists(path):
                raise RuntimeError(r.stdout[-2000:] + r.stderr[-2000:])
            out.append(np.loadtxt(path))
        return out

def chain(iexpo, xb, seconds, skip, tmax, temp=25.0):
    """Core and shaper together. Returns time and a dict of node voltages."""
    nodes = ["v(tri)", "v(both)", "v(mix)", "v(sqr)", "v(schm)"]
    (a,) = _run("chain.cir", [(".param iexpo=57u", f".param iexpo={iexpo}"), (".param xb=0.0543", f".param xb={xb}")],
                f"tran {tmax} {seconds} {skip} {tmax}\nset wr_singlescale\nwrdata w.txt {' '.join(nodes)}", ["w.txt"], temp)
    return a[:, 0], {n: a[:, i + 1] for i, n in enumerate(nodes)}

def static(temp=25.0, hr4=None):
    """Shaper outputs against the mixer's output voltage."""
    edits = [] if hr4 is None else [("xa=0 xc=0 xb=1", f"xa=0 xc=0 xb=1 hr4={hr4}")]
    (a,) = _run("static.cir", edits, "dc vin -6.2 6.2 0.005\nset wr_singlescale\nwrdata s.txt v(mix) v(both) v(sin) v(cos)", ["s.txt"], temp)
    order = np.argsort(a[:, 1])
    return a[order, 1], a[order, 2], a[order, 3], a[order, 4]

def peaks(t, tri):
    """Times and values of the triangle's turning points."""
    d = np.diff(tri)
    idx = np.nonzero(np.sign(d[1:]) != np.sign(d[:-1]))[0] + 1
    keep = [i for i in idx if abs(tri[i]) > 3.0]
    # one per reversal: the extreme sample of each cluster
    out = []
    for i in keep:
        if out and t[i] - t[out[-1]] < 2e-6:
            if abs(tri[i]) > abs(tri[out[-1]]):
                out[-1] = i
        else:
            out.append(i)
    return np.array(out)

if __name__ == "__main__":
    mix, both, s, c = static()
    for m in (-0.3, -0.2, -0.1, 0.0, 0.1, 0.2, 0.3, 1.0, 2.0):
        print("mix %+.2f: both %+.4f" % (m, np.interp(m, mix, both)))
    t, n = chain(54.795e-6, 0.05452, 3e-3, 1e-3, 20e-9)
    p = peaks(t, n["v(tri)"])
    print("peaks:", [(round(float(t[i]) * 1e6, 2), round(float(n["v(tri)"][i]), 4)) for i in p[:5]])
    print("both swings %.3f to %.3f" % (n["v(both)"].min(), n["v(both)"].max()))
