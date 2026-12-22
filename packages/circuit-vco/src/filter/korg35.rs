//! The MS-20's filter (Korg 35): a Sallen-Key loop, low-pass (12 dB) or
//! high-pass (6 dB, as on the instrument), with a resonance that screams
//! and then distorts.
//!
//! The structure is Will Pirkle's virtual-analog Korg 35 (application notes
//! AN-5 and AN-7, and "Designing Software Synthesizer Plug-Ins in C++"),
//! followed here from Eric Tarr's Faust implementation, `korg35LPF` and
//! `korg35HPF` in the Faust libraries' `vaeffects.lib` (STK-4.3 licence,
//! MIT-style; text in THIRD-PARTY-LICENSES.md). That implementation is
//! linear. The saturation inside the loop is where Pirkle's notes put it;
//! its tanh and its scaling are ours.

use super::{Build, Filter};

pub struct Korg35 {
    rate: f64,
    s: [f64; 3],
    g: f64,
    k: f64,
    drive: f64,
    highpass: bool,
}

impl Build for Korg35 {
    const OVERSAMPLING: usize = 2;

    fn at_rate(rate: f64) -> Self {
        let mut f = Korg35 { rate, s: [0.0; 3], g: 0.0, k: 0.0, drive: 1.0, highpass: false };
        f.set(1000.0, 0.0, 1.0);
        f
    }
}

impl Filter for Korg35 {
    fn modes(&self) -> &'static [&'static str] {
        &["lp12", "hp6"]
    }

    fn set_mode(&mut self, mode: usize) {
        self.highpass = mode == 1;
    }

    fn set(&mut self, cutoff_hz: f64, resonance: f64, drive: f64) {
        let cutoff = cutoff_hz.clamp(5.0, 0.45 * self.rate);
        self.g = (std::f64::consts::PI * cutoff / self.rate).tan();
        // The loop oscillates at a feedback of 2.
        self.k = 2.0 * resonance.clamp(0.0, 1.1);
        self.drive = drive.max(1e-3);
    }

    fn tick(&mut self, x: f64) -> f64 {
        let (g, k) = (self.g, self.k);
        let alpha = g / (1.0 + g);
        let alpha0 = 1.0 / (1.0 - k * alpha + k * alpha * alpha);
        // What the loop's amplifier does to its input: clips it.
        let a = 0.5 * self.drive;
        let clip = |u: f64| crate::math::tanh(a * u) / a;
        let s = &mut self.s;
        if !self.highpass {
            let (b3, b2) = ((k - k * alpha) / (1.0 + g), -1.0 / (1.0 + g));
            let v1 = alpha * (x - s[0]);
            let y1 = v1 + s[0];
            let u = clip(alpha0 * (y1 + s[2] * b3 + s[1] * b2));
            let v3 = alpha * (u - s[2]);
            let y = v3 + s[2];
            let v2 = alpha * (k * y - s[1]);
            s[0] = y1 + v1;
            s[1] += 2.0 * v2;
            s[2] = y + v3;
            y
        } else {
            let (b3, b2) = (1.0 / (1.0 + g), -alpha / (1.0 + g));
            let v1 = alpha * (x - s[0]);
            let low = v1 + s[0];
            let y1 = x - low;
            let u = clip(alpha0 * (y1 + s[2] * b3 + s[1] * b2));
            let ku = k * u;
            let v2 = alpha * (ku - s[1]);
            let low2 = v2 + s[1];
            let v3 = alpha * (ku - low2 - s[2]);
            s[0] = low + v1;
            s[1] = low2 + v2;
            s[2] += 2.0 * v3;
            u
        }
    }

    fn reset(&mut self) {
        self.s = [0.0; 3];
    }
}
