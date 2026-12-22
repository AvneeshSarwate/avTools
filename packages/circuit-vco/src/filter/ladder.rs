//! Transistor ladder (Moog), 24 dB low-pass.
//!
//! A port of the "Improved" model in the MoogLadders collection, the
//! reference implementation of S. D'Angelo and V. Välimäki, "An improved
//! virtual analog model of the Moog ladder filter", ICASSP 2013. Each of
//! the four stages saturates (tanh), so the filter thins and compresses as
//! it is driven and oscillates as a clean sine at full resonance.
//!
//! Copyright 2012 Stefano D'Angelo <zanga.mail@gmail.com>
//!
//! Permission to use, copy, modify, and/or distribute this software for any
//! purpose with or without fee is hereby granted, provided that the above
//! copyright notice and this permission notice appear in all copies.
//!
//! THIS SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
//! WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
//! MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
//! ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
//! WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
//! ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
//! OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
//!
//! Changed from the original: ported to Rust; the input and output are
//! scaled so that +/-1 is a moderate level and the pass band has a gain of
//! +1 (the original inverts); resonance runs 0 to 1 in place of 0 to 4;
//! and the tuning is ours. The original's update uses each stage's output
//! from the sample before, and the delay that adds round the loop makes
//! its resonance fall flat as the cutoff rises (by eight semitones at
//! 7 kHz, run at 96 kHz). `set` instead works out, from the update's own
//! small-signal response, the stage coefficient that puts the resonance
//! on the cutoff and the feedback at which it just oscillates.

use super::{Build, Filter};
use crate::math::tanh;

/// The model's thermal voltage, in its own units.
const VT: f64 = 0.312;

pub struct Ladder {
    rate: f64,
    /// Half the time between samples.
    half: f64,
    v: [f64; 4],
    dv: [f64; 4],
    tv: [f64; 4],
    g: f64,
    resonance: f64,
    drive: f64,
}

impl Build for Ladder {
    // Its four saturating stages make more harmonics than the others.
    const OVERSAMPLING: usize = 4;

    fn at_rate(rate: f64) -> Self {
        let mut f = Ladder { rate, half: 0.5 / rate, v: [0.0; 4], dv: [0.0; 4], tv: [0.0; 4], g: 0.0, resonance: 0.0, drive: 1.0 };
        f.set(1000.0, 0.0, 1.0);
        f
    }
}

impl Filter for Ladder {
    fn modes(&self) -> &'static [&'static str] {
        &["lp24"]
    }

    fn set_mode(&mut self, _mode: usize) {}

    fn set(&mut self, cutoff_hz: f64, resonance: f64, drive: f64) {
        let cutoff = cutoff_hz.clamp(5.0, 0.3 * self.rate);
        // For small signals each stage's update has the response
        //   H = a c / (a c cos w + j (s - a c sin w)),
        // c = cos(w/2), s = sin(w/2), a = g / (4 VT rate), and the loop
        // adds one sample's delay. It resonates where four stages and that
        // delay turn the phase by half a cycle: each stage by (pi - w) / 4.
        let w = 2.0 * std::f64::consts::PI * cutoff / self.rate;
        let (c, sn) = ((0.5 * w).cos(), (0.5 * w).sin());
        let turn = (0.25 * (std::f64::consts::PI - w)).tan();
        let a = sn / (c * (w.cos() * turn + w.sin()));
        self.g = a * 4.0 * VT * self.rate;
        // Feedback at which the loop's gain there is one: 4 at low cutoffs.
        let magnitude = a * c / ((a * c * w.cos()).powi(2) + (sn - a * c * w.sin()).powi(2)).sqrt();
        self.resonance = resonance.clamp(0.0, 1.2) / magnitude.powi(4);
        self.drive = drive.max(0.0);
    }

    fn tick(&mut self, x: f64) -> f64 {
        let input = self.drive * VT * x;
        let half = self.half;
        const TO_JUNCTION: f64 = 1.0 / (2.0 * VT);
        let (v, dv, tv, g) = (&mut self.v, &mut self.dv, &mut self.tv, self.g);

        let dv0 = -g * (tanh((input + self.resonance * v[3]) * TO_JUNCTION) + tv[0]);
        v[0] += (dv0 + dv[0]) * half;
        dv[0] = dv0;
        tv[0] = tanh(v[0] * TO_JUNCTION);

        for i in 1..4 {
            let d = g * (tv[i - 1] - tv[i]);
            v[i] += (d + dv[i]) * half;
            dv[i] = d;
            tv[i] = tanh(v[i] * TO_JUNCTION);
        }
        -v[3] / VT
    }

    fn reset(&mut self) {
        self.v = [0.0; 4];
        self.dv = [0.0; 4];
        self.tv = [0.0; 4];
    }
}
