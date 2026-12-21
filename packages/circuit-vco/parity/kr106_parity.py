#!/usr/bin/env python3
"""Sets `filter::OtaCascade` beside the Ultramaster KR-106's Juno filter.

The KR-106 is GPL-3.0 and is not part of this package: fetch its
KR106VCF.h yourself, build the harness against it, and point this script
at the result.

  curl -LO https://raw.githubusercontent.com/kayrockscreenprinting/ultramaster_kr106/main/Source/DSP/KR106VCF.h
  g++ -O2 -std=c++17 -o kr106_harness kr106_harness.cpp
  cargo build --release --example filter_probe
  python3 kr106_parity.py ./kr106_harness ../target/release/examples/filter_probe

Levels: the KR-106 feeds its filter a sawtooth of +/-0.5; this package's
filters take +/-1 as nominal. So a signal x here is given to the KR-106
as 0.5 x, and its output is doubled.
"""
import subprocess, sys
import numpy as np

FS = 48000.0
KR, OURS = sys.argv[1], sys.argv[2]

def kr(x, cutoff, res):
    out = subprocess.run([KR, str(FS), str(cutoff), str(res)], input=(0.5 * x).astype(np.float64).tobytes(), capture_output=True).stdout
    return 2.0 * np.frombuffer(out, dtype=np.float64)

def ours(x, cutoff, res, drive=1.0, mode="lp24"):
    out = subprocess.run([OURS, "ota cascade", mode, str(cutoff), str(res), str(drive), str(FS)], input=x.astype(np.float64).tobytes(), capture_output=True).stdout
    return np.frombuffer(out, dtype=np.float64)

def level(x, hz):
    """Amplitude of the component at hz, Blackman-Harris window."""
    n = len(x); p = 2 * np.pi * np.arange(n) / (n - 1)
    w = 0.35875 - 0.48829 * np.cos(p) + 0.14128 * np.cos(2 * p) - 0.01168 * np.cos(3 * p)
    ph = 2 * np.pi * hz / FS * np.arange(n)
    return 2 * abs(np.sum(w * x * np.exp(-1j * ph))) / np.sum(w)

def db(a):
    return 20 * np.log10(max(a, 1e-12))

def gain(f, hz, amp, *args, **kw):
    n = 1 << 14
    t = np.arange(n + 8000) / FS
    y = f(amp * np.sin(2 * np.pi * hz * t), *args, **kw)[8000:]
    return level(y, hz) / amp

def response(f, cutoff, res, amp=0.05, **kw):
    freqs = cutoff * 2.0 ** np.arange(-4, 3.01, 0.25)
    freqs = freqs[freqs < 20000]
    return freqs, np.array([db(gain(f, hz, amp, cutoff, res, **kw)) for hz in freqs])

def corner(freqs, g, drop=3.0):
    ref = g[0]
    i = np.nonzero(g < ref - drop)[0][0]
    u = (ref - drop - g[i - 1]) / (g[i] - g[i - 1])
    return freqs[i - 1] * (freqs[i] / freqs[i - 1]) ** u

def ring(f, cutoff, res, seconds=1.5, **kw):
    n = int(seconds * FS)
    x = np.zeros(n); x[0] = 0.5
    y = f(x, cutoff, res, **kw)[int(1.0 * FS):]
    d = np.diff(y)
    zc = np.nonzero((d[:-1] < 0) & (d[1:] >= 0))[0]
    if len(zc) < 3 or abs(y).max() < 1e-3:
        return None
    frac = zc + d[zc] / (d[zc] - d[zc + 1])
    hz = (len(zc) - 1) * FS / (frac[-1] - frac[0])
    return hz, abs(y).max(), db(level(y, 3 * hz) / level(y, hz))

print("1. No resonance, quiet sine: where the response is 3 dB down, and its slope two octaves up")
for cutoff in (250.0, 1000.0, 4000.0):
    for name, f in (("KR-106", kr), ("ours", ours)):
        fr, g = response(f, cutoff, 0.0)
        top = np.nonzero(fr >= min(4 * cutoff, 16000))[0][0]
        print(f"   cutoff {cutoff:6.0f} Hz {name:7}: pass band {g[0]:+5.1f} dB, -3 dB at {corner(fr, g):7.0f} Hz, {g[top] - g[top - 4]:6.1f} dB/octave above")

print("2. Resonance at a cutoff of 1 kHz, quiet sine: height of the peak over the pass band, where it is, and the pass band itself")
for name, f, settings in (("KR-106", kr, (0.25, 0.5, 0.75, 0.9)), ("ours", ours, (0.25, 0.5, 0.75, 0.9, 0.97))):
    for res in settings:
        fr = 1000.0 * 2.0 ** np.arange(-4, 1.51, 1 / 12)
        g = np.array([db(gain(f, hz, 0.02, 1000.0, res)) for hz in fr])
        i = int(np.argmax(g))
        print(f"   {name:7} resonance {res:4.2f}: peak {g[i] - g[0]:+5.1f} dB at {fr[i]:6.0f} Hz, pass band {g[0]:+5.1f} dB")

print("3. Oscillating by itself (KR-106 at resonance 1, ours at 1.05): pitch against cutoff, size, third harmonic")
for cutoff in (110.0, 440.0, 1760.0, 7040.0):
    for name, f, res in (("KR-106", kr, 1.0), ("ours", ours, 1.05)):
        r = ring(f, cutoff, res)
        if r is None:
            print(f"   cutoff {cutoff:6.0f} Hz {name:7}: does not oscillate")
        else:
            print(f"   cutoff {cutoff:6.0f} Hz {name:7}: {1200 * np.log2(r[0] / cutoff):+7.1f} cents, peak {r[1]:.2f}, third harmonic {r[2]:6.1f} dB")

print("4. A sine well inside the pass band (250 Hz, cutoff 4 kHz, no resonance) at rising level: gain and third harmonic")
for amp in (0.1, 0.3, 1.0, 3.0):
    for name, f in (("KR-106", kr), ("ours", ours)):
        n = 1 << 14
        t = np.arange(n + 8000) / FS
        y = f(amp * np.sin(2 * np.pi * 250.0 * t), 4000.0, 0.0)[8000:]
        print(f"   level {amp:4.1f} {name:7}: gain {db(level(y, 250.0) / amp):+5.1f} dB, third harmonic {db(level(y, 750.0) / level(y, 250.0)):6.1f} dB")

print("5. The same at the cutoff with resonance (1 kHz sine, cutoff 1 kHz; KR-106 at 0.75, ours at 0.9, about equal peaks)")
for amp in (0.1, 0.3, 1.0, 3.0):
    for name, f, res in (("KR-106", kr, 0.75), ("ours", ours, 0.9)):
        n = 1 << 14
        t = np.arange(n + 8000) / FS
        y = f(amp * np.sin(2 * np.pi * 1000.0 * t), 1000.0, res)[8000:]
        print(f"   level {amp:4.1f} {name:7}: gain {db(level(y, 1000.0) / amp):+5.1f} dB, third harmonic {db(level(y, 3000.0) / level(y, 1000.0)):6.1f} dB")
