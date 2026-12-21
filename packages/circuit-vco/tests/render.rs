//! Checks the renderer against the exact Fourier series of a periodic
//! piecewise-linear wave.

use circuit_vco::kernel::{Kernel, HALF_WIDTH};
use circuit_vco::render::{Channel, LATENCY};
use std::f64::consts::PI;

/// Frequency response of the kernel at `f` cycles per sample.
fn kernel_response(kernel: &Kernel, f: f64) -> f64 {
    let steps = 2 * HALF_WIDTH * 24;
    let dt = 2.0 * HALF_WIDTH as f64 / steps as f64;
    let mut sum = 0.0;
    for i in 0..=steps {
        let t = -(HALF_WIDTH as f64) + i as f64 * dt;
        let w = if i == 0 || i == steps { 0.5 } else { 1.0 };
        sum += w * kernel.value(t) * (2.0 * PI * f * t).cos();
    }
    sum * dt
}

/// Renders `count` samples of a periodic piecewise-linear wave given by its
/// knots `(phase in 0..1, value)` and returns them with the latency removed.
fn render_wave(kernel: &Kernel, knots: &[(f64, f64)], period: f64, count: usize) -> Vec<f64> {
    let mut ch = Channel::new(knots[0].1);
    let mut out = Vec::with_capacity(count);
    let mut cycle = 0u64;
    let mut index = 1usize;
    let total = count;
    let mut produced = 0usize;
    while produced < total {
        if index == knots.len() {
            index = 0;
            cycle += 1;
        }
        let t = (cycle as f64 + knots[index].0) * period;
        let v = knots[index].1;
        index += 1;
        // Draw at most one sample at a time, as the oscillator does, so the
        // renderer's ring buffer never runs ahead of what has been read.
        let (t0, v0) = (ch.time(), ch.value());
        loop {
            let next = (ch.time().floor() + 1.0).min(t);
            let value = if next >= t { v } else { v0 + (v - v0) * (next - t0) / (t - t0) };
            ch.line_to(kernel, next, value);
            while produced < total && ch.time() >= (produced + LATENCY) as f64 {
                out.push(ch.pop());
                produced += 1;
            }
            if next >= t || produced >= total {
                break;
            }
        }
    }
    out.truncate(count);
    out
}

/// What the renderer should produce: the wave's Fourier series, each
/// component weighted by the kernel's response at its true frequency.
fn expected_wave(kernel: &Kernel, knots: &[(f64, f64)], period: f64, count: usize) -> Vec<f64> {
    // Slope changes at each knot of the periodic wave.
    let n = knots.len();
    let slope = |a: (f64, f64), b: (f64, f64), wrap: f64| (b.1 - a.1) / ((b.0 + wrap - a.0) * period);
    let mut ds = vec![0.0; n];
    for i in 0..n {
        let prev = knots[(i + n - 1) % n];
        let cur = knots[i];
        let next = knots[(i + 1) % n];
        let s_in = slope(prev, cur, if i == 0 { 1.0 } else { 0.0 });
        let s_out = slope(cur, next, if i == n - 1 { 1.0 } else { 0.0 });
        ds[i] = s_out - s_in;
    }
    // Mean value by trapezoid over one period.
    let mut mean = 0.0;
    for i in 0..n {
        let a = knots[i];
        let b = knots[(i + 1) % n];
        let width = if i == n - 1 { b.0 + 1.0 - a.0 } else { b.0 - a.0 };
        mean += 0.5 * (a.1 + b.1) * width;
    }
    let mut out = vec![mean; count];
    let f0 = 1.0 / period;
    let mut k = 1usize;
    loop {
        let f = k as f64 * f0;
        if f > 1.2 {
            break;
        }
        let gain = kernel_response(kernel, f);
        let w = 2.0 * PI * f;
        // c_k = -(1 / (period * w^2)) * sum ds_j exp(-i w t_j)
        let (mut re, mut im) = (0.0, 0.0);
        for j in 0..n {
            let tj = knots[j].0 * period;
            re += ds[j] * (w * tj).cos();
            im -= ds[j] * (w * tj).sin();
        }
        let scale = -gain / (period * w * w);
        let (re, im) = (re * scale, im * scale);
        for (i, y) in out.iter_mut().enumerate() {
            let ph = w * i as f64;
            *y += 2.0 * (re * ph.cos() - im * ph.sin());
        }
        k += 1;
    }
    out
}

fn rms(x: &[f64]) -> f64 {
    (x.iter().map(|v| v * v).sum::<f64>() / x.len() as f64).sqrt()
}

fn check(knots: &[(f64, f64)], period: f64, limit_db: f64) {
    let kernel = Kernel::new();
    let count = 4096;
    let got = render_wave(&kernel, knots, period, count);
    let want = expected_wave(&kernel, knots, period, count);
    // The stream starts from rest, so skip the start-up transient.
    let skip = 4 * LATENCY;
    let err: Vec<f64> = got[skip..].iter().zip(&want[skip..]).map(|(a, b)| a - b).collect();
    let db = 20.0 * (rms(&err) / rms(&want[skip..])).log10();
    println!("period {period:.3} samples: error {db:.1} dB");
    assert!(db < limit_db, "error {db:.1} dB above limit {limit_db} dB");
}

#[test]
fn kernel_stop_band() {
    let kernel = Kernel::new();
    assert!((kernel_response(&kernel, 0.0) - 1.0).abs() < 1e-6);
    let mut pass: f64 = 0.0;
    let mut f = 0.0;
    while f <= 0.42 {
        pass = pass.max((kernel_response(&kernel, f) - 1.0).abs());
        f += 0.005;
    }
    let mut stop: f64 = 0.0;
    let mut f = 0.58;
    while f <= 4.0 {
        stop = stop.max(kernel_response(&kernel, f).abs());
        f += 0.003;
    }
    println!("pass-band ripple {:.2e}, stop-band {:.1} dB", pass, 20.0 * stop.log10());
    assert!(pass < 1e-3);
    assert!(20.0 * stop.log10() < -90.0);
}

#[test]
fn triangle() {
    check(&[(0.0, -1.0), (0.5, 1.0)], 48000.0 / 1234.5, -110.0);
}

#[test]
fn saw_with_fast_flyback() {
    // A 5 V ramp whose flyback takes 1/20000 of the period: at 48 kHz and
    // 3 kHz that is 0.8 thousandths of a sample.
    for f0 in [55.0, 440.0, 3000.37, 9000.1] {
        check(&[(0.0, 0.0), (0.99995, 5.0)], 48000.0 / f0, -110.0);
    }
}

#[test]
fn many_knots_in_one_sample() {
    // An exponential-looking flyback drawn with 16 short segments.
    let mut knots = vec![(0.0, 0.0), (0.98, 5.0)];
    for i in 1..16 {
        let x = i as f64 / 16.0;
        knots.push((0.98 + 0.02 * x, 5.0 * (-5.0 * x).exp() * (1.0 - x)));
    }
    check(&knots, 48000.0 / 2000.3, -110.0);
}
