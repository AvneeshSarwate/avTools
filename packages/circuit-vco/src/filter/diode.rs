//! The TB-303's filter: four coupled stages (a diode ladder), whose
//! resonance squelches more than it rings.
//!
//! A port of the `TB_303` mode of `TeeBeeFilter` in Open303 by Robin
//! Schmidt, with its coefficient fits by "mystran" and "kunn" from the KVR
//! forum, and its high-pass in the feedback path, which eases the resonance
//! off at low cutoffs.
//!
//! The MIT License. Copyright (c) 2009 Robin Schmidt (www.rs-met.com)
//!
//! Permission is hereby granted, free of charge, to any person obtaining a copy
//! of this software and associated documentation files (the "Software"), to deal
//! in the Software without restriction, including without limitation the rights
//! to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
//! copies of the Software, and to permit persons to whom the Software is
//! furnished to do so, subject to the following conditions:
//!
//! The above copyright notice and this permission notice shall be included in
//! all copies or substantial portions of the Software.
//!
//! THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
//! IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
//! FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
//! AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
//! LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
//! OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
//! THE SOFTWARE.
//!
//! Changed from the original: ported to Rust; only the TB-303 mode is kept;
//! the feedback passes through the original's `shape` clipper, which
//! Open303 has in its source but leaves switched off, so that the filter
//! stays bounded at and above full resonance and `drive` has something to
//! push against; the cutoff floor is 30 Hz in place of 200; the output is
//! half the original's, for unity gain in the pass band. Open303 runs it at
//! four times the sample rate, as here.
//!
//! As ported, the resonance weakens as the cutoff falls (the feedback
//! high-pass, at 150 Hz) and the filter does not oscillate by itself at any
//! setting, both of which are true of a TB-303.

use super::{Bank, Build};
use crate::lane::Lane;

/// Corner of the high-pass in the feedback path, hertz.
const FEEDBACK_HIGHPASS_HZ: f64 = 150.0;

pub struct DiodeLadder<T: Lane = f64> {
    rate: f64,
    y: [T; 5],
    b0: T,
    k: T,
    g: T,
    drive: T,
    /// The feedback high-pass: coefficient and memory.
    hp_a: f64,
    hp_x: T,
    hp_y: T,
}

/// The original's clipper between stages: a cubic, flat beyond +/-sqrt(2).
fn shape<T: Lane>(x: T) -> T {
    let x = x.min(T::same(std::f64::consts::SQRT_2)).max(T::same(-std::f64::consts::SQRT_2));
    x - x * x * x * T::same(1.0 / 6.0)
}

impl<T: Lane> Build for DiodeLadder<T> {
    const OVERSAMPLING: usize = 4;

    fn at_rate(rate: f64) -> Self {
        let hp_a = (-2.0 * std::f64::consts::PI * FEEDBACK_HIGHPASS_HZ / rate).exp();
        let mut f = DiodeLadder { rate, y: [T::default(); 5], b0: T::default(), k: T::default(), g: T::default(), drive: T::default(), hp_a, hp_x: T::default(), hp_y: T::default() };
        for voice in 0..T::N {
            f.tune(voice, 1000.0, 0.0, 1.0);
        }
        f
    }
}

impl<T: Lane> Bank<T> for DiodeLadder<T> {
    fn responses(&self) -> &'static [&'static str] {
        &["lp"]
    }

    fn choose(&mut self, _mode: usize) {}

    fn tune(&mut self, voice: usize, cutoff_hz: f64, resonance: f64, drive: f64) {
        let cutoff = cutoff_hz.clamp(30.0, 20000.0f64.min(0.2 * self.rate));
        let raw = resonance.clamp(0.0, 1.1);
        // The original's mapping, "to make it behave more musical".
        let r = (1.0 - (-3.0 * raw).exp()) / (1.0 - (-3.0f64).exp());
        let wc = 2.0 * std::f64::consts::PI * cutoff / self.rate;
        let fx = wc * std::f64::consts::FRAC_1_SQRT_2 / (2.0 * std::f64::consts::PI);
        self.b0.put(voice, (0.00045522346 + 6.1922189 * fx) / (1.0 + 12.358354 * fx + 4.4156345 * (fx * fx)));
        let k = fx * (fx * (fx * (fx * (fx * (fx + 7198.6997) - 5837.7917) - 476.47308) + 614.95611) + 213.87126) + 16.998792;
        let mut g = k / 17.0;
        g = (g - 1.0) * r + 1.0;
        self.g.put(voice, g * (1.0 + r));
        self.k.put(voice, k * r);
        self.drive.put(voice, drive.max(0.0));
    }

    fn step(&mut self, x: T) -> T {
        // One-pole high-pass on the feedback.
        let fed = self.k * shape(self.y[4]);
        let b = T::same(0.5 * (1.0 + self.hp_a));
        self.hp_y = b * (fed - self.hp_x) + T::same(self.hp_a) * self.hp_y;
        self.hp_x = fed;

        let (y, b0, two) = (&mut self.y, self.b0, T::same(2.0));
        y[0] = self.drive * x - self.hp_y;
        y[1] += two * b0 * (y[0] - y[1] + y[2]);
        y[2] += b0 * (y[1] - two * y[2] + y[3]);
        y[3] += b0 * (y[2] - two * y[3] + y[4]);
        y[4] += b0 * (y[3] - two * y[4]);
        self.g * y[4]
    }

    fn clear(&mut self, voice: usize) {
        for x in self.y.iter_mut().chain([&mut self.hp_x, &mut self.hp_y]) {
            x.put(voice, 0.0);
        }
    }
}
