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

use super::{Bank, Build};
use crate::lane::Lane;

pub struct Korg35<T: Lane = f64> {
    rate: f64,
    s: [T; 3],
    g: T,
    k: T,
    drive: T,
    highpass: bool,
}

impl<T: Lane> Build for Korg35<T> {
    const OVERSAMPLING: usize = 2;

    fn at_rate(rate: f64) -> Self {
        let mut f = Korg35 { rate, s: [T::default(); 3], g: T::default(), k: T::default(), drive: T::default(), highpass: false };
        for voice in 0..T::N {
            f.tune(voice, 1000.0, 0.0, 1.0);
        }
        f
    }
}

impl<T: Lane> Bank<T> for Korg35<T> {
    fn responses(&self) -> &'static [&'static str] {
        &["lp12", "hp6"]
    }

    fn choose(&mut self, mode: usize) {
        self.highpass = mode == 1;
    }

    fn tune(&mut self, voice: usize, cutoff_hz: f64, resonance: f64, drive: f64) {
        let cutoff = cutoff_hz.clamp(5.0, 0.45 * self.rate);
        self.g.put(voice, (std::f64::consts::PI * cutoff / self.rate).tan());
        // The loop oscillates at a feedback of 2.
        self.k.put(voice, 2.0 * resonance.clamp(0.0, 1.1));
        self.drive.put(voice, drive.max(1e-3));
    }

    fn step(&mut self, x: T) -> T {
        let (g, k) = (self.g, self.k);
        let (one, two) = (T::same(1.0), T::same(2.0));
        let share = one / (one + g);
        let alpha = g * share;
        let alpha0 = one / (one - k * alpha + k * alpha * alpha);
        // What the loop's amplifier does to its input: clips it.
        let a = T::same(0.5) * self.drive;
        let clip = |u: T| (a * u).tanh() / a;
        let s = &mut self.s;
        if !self.highpass {
            let (b3, b2) = ((k - k * alpha) * share, -share);
            let v1 = alpha * (x - s[0]);
            let y1 = v1 + s[0];
            let u = clip(alpha0 * (y1 + s[2] * b3 + s[1] * b2));
            let v3 = alpha * (u - s[2]);
            let y = v3 + s[2];
            let v2 = alpha * (k * y - s[1]);
            s[0] = y1 + v1;
            s[1] += two * v2;
            s[2] = y + v3;
            y
        } else {
            let (b3, b2) = (share, -alpha * share);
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
            s[2] += two * v3;
            u
        }
    }

    fn clear(&mut self, voice: usize) {
        for x in &mut self.s {
            x.put(voice, 0.0);
        }
    }
}
