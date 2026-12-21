#!/usr/bin/env python3
"""Checks `filter::JunoVcf`, the Rust port, against the KR-106's own
KR106VCF.h, sample for sample. Build both as in README.md, then:

  python3 kr106_port_check.py ./kr106_harness ../target/release/examples/filter_probe
"""
import subprocess, sys
import numpy as np

FS = 48000.0
KR, OURS = sys.argv[1], sys.argv[2]

def kr(x, cutoff, res, sweep=()):
    args = [KR, str(FS), str(cutoff), str(res), "4"] + [str(a) for a in sweep]
    out = subprocess.run(args, input=(0.5 * x).astype(np.float64).tobytes(), capture_output=True).stdout
    return 2.0 * np.frombuffer(out, dtype=np.float64)

def port(x, cutoff, res, sweep=()):
    args = [OURS, "juno", "lp24", str(cutoff), str(res), "1.0", str(FS)] + [str(a) for a in sweep]
    out = subprocess.run(args, input=x.astype(np.float64).tobytes(), capture_output=True).stdout
    return np.frombuffer(out, dtype=np.float64)

n = int(2 * FS)
t = np.arange(n) / FS
rng = np.random.default_rng(1)
saw = 2.0 * ((110.0 * t) % 1.0) - 1.0
signals = {"sawtooth": saw, "noise": rng.uniform(-1, 1, n), "loud sawtooth": 3.0 * saw, "silence": np.zeros(n)}
worst = 0.0
for name, x in signals.items():
    for cutoff, res, sweep in ((300.0, 0.0, ()), (1000.0, 0.6, ()), (2500.0, 0.85, ()), (700.0, 1.0, ()), (80.0, 0.7, (8000.0, 2.0)), (110.0, 1.0, (3520.0, 2.0))):
        a, b = kr(x, cutoff, res, sweep), port(x, cutoff, res, sweep)
        size = max(np.sqrt(np.mean(a ** 2)), 1e-9)
        err = np.max(np.abs(a - b))
        worst = max(worst, err / size)
        print(f"{name:14} cutoff {cutoff:6.0f} Hz{' swept' if sweep else '      '} resonance {res:4.2f}: output rms {size:8.5f}, largest difference {err:.2e}")
print("largest difference relative to the output's rms: %.2e" % worst)
sys.exit(0 if worst < 1e-3 else 1)
