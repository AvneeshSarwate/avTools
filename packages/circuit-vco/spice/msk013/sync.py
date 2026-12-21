#!/usr/bin/env python3
"""The MSK 013's soft sync in ngspice: oscillator B's core with the sync
parts (C16, R51, D3), driven by a square standing for oscillator A.

  sync.py            writes the references tests/msk013.rs compares with
  sync.py look 1700  prints the nodes around one sync pulse
"""
import json, os, sys
import numpy as np
from run_msk import _run, HERE

sys.path.insert(0, os.path.join(HERE, ".."))
from calibrate import simplify

IEXPO = 54.795e-6
NODES = ["v(tri)", "v(sqr)", "v(schm)", "v(sqra)", "v(integ)", "v(n16)"]

def run(master, seconds, skip, tmax=50e-9):
    (a,) = _run("sync.cir", [(".param fm=1100", f".param fm={master}")],
                f"tran {tmax} {seconds} {skip} {tmax}\nset wr_singlescale\nwrdata w.txt {' '.join(NODES)}", ["w.txt"])
    return a[:, 0], {n: a[:, i + 1] for i, n in enumerate(NODES)}

def edges(t, sq):
    """When the master's square rises through zero."""
    i = np.nonzero((sq[:-1] < 0) & (sq[1:] >= 0))[0]
    return t[i] - sq[i] * (t[i + 1] - t[i]) / (sq[i + 1] - sq[i])

def reference(master, cycles):
    settle = 0.03
    span = cycles / master
    t, n = run(master, settle + span + 2.0 / master, settle)
    e = edges(t, n["v(sqra)"])
    anchor = e[1]
    lead = anchor - t[0]
    keep = t <= anchor + span
    out = {"master": master, "iexpo": IEXPO, "lead": float(lead), "span": float(span)}
    for key, node, tol in (("tri", "v(tri)", 2e-3), ("square", "v(sqr)", 5e-3)):
        kt, kv = simplify(t[keep] - anchor, n[node][keep], tol)
        out[key] = {"t": [float(x) for x in kt], "v": [float(x) for x in kv]}
    return out

def look(master):
    t, n = run(master, 0.03 + 3.0 / master, 0.03, 20e-9)
    e = edges(t, n["v(sqra)"])[1]
    print("microseconds after the master's edge crosses zero:")
    print("    us     tri    schm     sqr   integ     n16")
    for us in list(np.arange(-4, 4, 0.5)) + list(np.arange(4, 30, 2)) + list(np.arange(30, 130, 5)):
        row = [np.interp(e + us * 1e-6, t, n[k]) for k in ("v(tri)", "v(schm)", "v(sqr)", "v(integ)", "v(n16)")]
        print("%6.1f" % us + "".join("%8.3f" % x for x in row))
    w = (t > e - 10e-6) & (t < e + 1.0 / master - 20e-6)
    i = np.argmax(n["v(tri)"][w])
    print("triangle peaks %.3f V at %.2f us" % (n["v(tri)"][w][i], (t[w][i] - e) * 1e6))
    j = np.nonzero((n["v(schm)"][w][:-1] > 0) & (n["v(schm)"][w][1:] <= 0))[0]
    print("schm falls through zero at", [(round(float(t[w][k] - e) * 1e6, 2)) for k in j])

if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "look":
        look(float(sys.argv[2]))
    else:
        data = os.path.join(HERE, "..", "..", "tests", "data")
        for master, cycles in ((1700.0, 12), (700.0, 6), (1300.0, 8), (1900.0, 12)):
            json.dump(reference(master, cycles), open(os.path.join(data, "msk013_sync_%d.json" % master), "w"))
            print("wrote", master)
