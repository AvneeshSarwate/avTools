//! Runs a filter at two or four times the sample rate, between half-band
//! filters (ours: Kaiser-windowed sincs).

use super::{Build, Filter};

/// The last `M` samples, newest first, always in one straight piece of
/// memory: each is written twice, `M` apart, and the window slides over them.
struct History<const M: usize> {
    twice: [[f64; M]; 2],
    at: usize,
}

impl<const M: usize> History<M> {
    fn new() -> Self {
        History { twice: [[0.0; M]; 2], at: 0 }
    }

    #[inline(always)]
    fn push(&mut self, x: f64) {
        self.at = if self.at == 0 { M - 1 } else { self.at - 1 };
        self.twice[0][self.at] = x;
        self.twice[1][self.at] = x;
    }

    #[inline(always)]
    fn window(&self) -> &[f64; M] {
        self.twice.as_flattened()[self.at..self.at + M].try_into().unwrap()
    }
}

/// Sum of products, in four running sums so that it can be done with
/// vector instructions.
#[inline(always)]
fn dot<const M: usize>(a: &[f64; M], b: &[f64; M]) -> f64 {
    let mut s = [0.0; 4];
    let mut i = 0;
    while i + 4 <= M {
        for l in 0..4 {
            s[l] += a[i + l] * b[i + l];
        }
        i += 4;
    }
    (s[0] + s[1]) + (s[2] + s[3])
}

/// A pair of half-band low-passes, up and down, each of `2 M - 1` taps.
/// Every other tap is zero bar the middle one, and going up every other
/// input is zero too, so each side needs only the `M` outer taps, and the
/// middle one as a plain delay.
struct Halfband<const M: usize> {
    taps: [f64; M],
    middle: f64,
    up: History<M>,
    down: History<M>,
    down_middle: History<M>,
}

impl<const M: usize> Halfband<M> {
    /// Kaiser parameter `beta`. `M` is a multiple of four.
    fn new(beta: f64) -> Self {
        assert!(M % 4 == 0);
        let len = 2 * M - 1;
        let centre = (len - 1) as f64 / 2.0;
        let bessel = |x: f64| {
            // Modified Bessel function of the first kind, order zero.
            let (mut sum, mut term) = (1.0, 1.0);
            for k in 1..40 {
                term *= (x / (2.0 * k as f64)).powi(2);
                sum += term;
            }
            sum
        };
        let h: Vec<f64> = (0..len)
            .map(|j| {
                let d = j as f64 - centre;
                let sinc = if d == 0.0 { 1.0 } else { (0.5 * std::f64::consts::PI * d).sin() / (0.5 * std::f64::consts::PI * d) };
                let w = bessel(beta * (1.0 - (d / (centre + 1.0)).powi(2)).max(0.0).sqrt()) / bessel(beta);
                0.5 * sinc * w
            })
            .collect();
        let sum: f64 = h.iter().sum();
        Halfband {
            taps: std::array::from_fn(|m| h[2 * m] / sum),
            middle: h[M - 1] / sum,
            up: History::new(),
            down: History::new(),
            down_middle: History::new(),
        }
    }

    /// One sample in, two out at twice the rate.
    #[inline(always)]
    fn up(&mut self, x: f64) -> [f64; 2] {
        self.up.push(2.0 * x);
        let w = self.up.window();
        [dot(&self.taps, w), self.middle * w[M / 2 - 1]]
    }

    /// Two samples in, one out at half the rate.
    #[inline(always)]
    fn down(&mut self, x: [f64; 2]) -> f64 {
        self.down_middle.push(x[0]);
        self.down.push(x[1]);
        dot(&self.taps, self.down.window()) + self.middle * self.down_middle.window()[M / 2 - 1]
    }

    /// Delay of either side, in samples at the higher rate.
    fn delay(&self) -> f64 {
        (M - 1) as f64
    }

    fn reset(&mut self) {
        self.up = History::new();
        self.down = History::new();
        self.down_middle = History::new();
    }
}

pub struct Oversampled<F> {
    pub inner: F,
    factor: usize,
    /// The first doubling. Steep: its transition band is all that separates
    /// the audio band from its first image.
    first: Halfband<24>,
    /// The second has an octave of room.
    second: Halfband<8>,
}

impl<F: Build> Oversampled<F> {
    /// The filter at its own preferred multiple of `sample_rate`.
    pub fn new(sample_rate: f64) -> Self {
        Self::with_factor(sample_rate, F::OVERSAMPLING)
    }

    /// `factor`: 1, 2 or 4.
    pub fn with_factor(sample_rate: f64, factor: usize) -> Self {
        assert!(matches!(factor, 1 | 2 | 4));
        Oversampled { inner: F::at_rate(sample_rate * factor as f64), factor, first: Halfband::new(9.0), second: Halfband::new(7.0) }
    }
}

impl<F> Oversampled<F> {
    /// Samples by which the output trails the input.
    pub fn latency(&self) -> f64 {
        let mut total = 0.0;
        if self.factor >= 2 {
            total += self.first.delay();
        }
        if self.factor >= 4 {
            total += self.second.delay() / 2.0;
        }
        total
    }
}

impl<F: Filter> Filter for Oversampled<F> {
    fn modes(&self) -> &'static [&'static str] {
        self.inner.modes()
    }

    fn set_mode(&mut self, mode: usize) {
        self.inner.set_mode(mode);
    }

    fn set(&mut self, cutoff_hz: f64, resonance: f64, drive: f64) {
        self.inner.set(cutoff_hz, resonance, drive);
    }

    fn tick(&mut self, x: f64) -> f64 {
        match self.factor {
            1 => self.inner.tick(x),
            2 => {
                let [a, b] = self.first.up(x);
                let y = [self.inner.tick(a), self.inner.tick(b)];
                self.first.down(y)
            }
            _ => {
                let twice = self.first.up(x);
                let mut back = [0.0; 2];
                for (i, &s) in twice.iter().enumerate() {
                    let [a, b] = self.second.up(s);
                    let y = [self.inner.tick(a), self.inner.tick(b)];
                    back[i] = self.second.down(y);
                }
                self.first.down(back)
            }
        }
    }

    fn reset(&mut self) {
        self.inner.reset();
        self.first.reset();
        self.second.reset();
    }
}
