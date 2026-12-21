//! Runs a filter at two or four times the sample rate, between half-band
//! filters (ours: Kaiser-windowed sincs).

use super::{Build, Filter};

/// A half-band low-pass: every other tap is zero, bar the middle one.
struct Halfband {
    /// Non-zero taps: position and weight.
    taps: Vec<(usize, f64)>,
    history: Vec<f64>,
    len: usize,
}

impl Halfband {
    /// `len` taps (one less than a multiple of four), Kaiser parameter `beta`.
    fn new(len: usize, beta: f64) -> Self {
        assert!(len % 4 == 3);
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
        let mut h: Vec<f64> = (0..len)
            .map(|j| {
                let d = j as f64 - centre;
                let sinc = if d == 0.0 { 1.0 } else { (0.5 * std::f64::consts::PI * d).sin() / (0.5 * std::f64::consts::PI * d) };
                let w = bessel(beta * (1.0 - (d / (centre + 1.0)).powi(2)).max(0.0).sqrt()) / bessel(beta);
                0.5 * sinc * w
            })
            .collect();
        let sum: f64 = h.iter().sum();
        h.iter_mut().for_each(|x| *x /= sum);
        let taps = h.iter().cloned().enumerate().filter(|(_, w)| w.abs() > 1e-14).collect();
        Halfband { taps, history: vec![0.0; len], len }
    }

    fn push(&mut self, x: f64) {
        self.history.copy_within(0..self.len - 1, 1);
        self.history[0] = x;
    }

    fn output(&self) -> f64 {
        self.taps.iter().map(|&(j, w)| w * self.history[j]).sum()
    }

    /// One sample in, two out at twice the rate.
    fn up(&mut self, x: f64) -> [f64; 2] {
        self.push(2.0 * x);
        let a = self.output();
        self.push(0.0);
        [a, self.output()]
    }

    /// Two samples in, one out at half the rate.
    fn down(&mut self, x: [f64; 2]) -> f64 {
        self.push(x[0]);
        self.push(x[1]);
        self.output()
    }

    /// Delay in samples at the higher rate.
    fn delay(&self) -> f64 {
        (self.len - 1) as f64 / 2.0
    }
}

pub struct Oversampled<F> {
    pub inner: F,
    /// From the sample rate outward: filters up and down for each doubling.
    stages: Vec<(Halfband, Halfband)>,
}

impl<F: Build> Oversampled<F> {
    /// The filter at its own preferred multiple of `sample_rate`.
    pub fn new(sample_rate: f64) -> Self {
        Self::with_factor(sample_rate, F::OVERSAMPLING)
    }

    /// `factor`: 1, 2 or 4.
    pub fn with_factor(sample_rate: f64, factor: usize) -> Self {
        assert!(matches!(factor, 1 | 2 | 4));
        let mut stages = Vec::new();
        if factor >= 2 {
            // Steep: its transition band is all that separates the audio
            // band from its first image.
            stages.push((Halfband::new(47, 9.0), Halfband::new(47, 9.0)));
        }
        if factor >= 4 {
            // The second doubling has an octave of room.
            stages.push((Halfband::new(15, 7.0), Halfband::new(15, 7.0)));
        }
        Oversampled { inner: F::at_rate(sample_rate * factor as f64), stages }
    }
}

impl<F> Oversampled<F> {
    /// Samples by which the output trails the input.
    pub fn latency(&self) -> f64 {
        let mut total = 0.0;
        let mut rate = 1.0;
        for (up, down) in &self.stages {
            rate *= 2.0;
            total += (up.delay() + down.delay()) / rate;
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
        match self.stages.len() {
            0 => self.inner.tick(x),
            1 => {
                let [a, b] = self.stages[0].0.up(x);
                let y = [self.inner.tick(a), self.inner.tick(b)];
                self.stages[0].1.down(y)
            }
            _ => {
                let twice = self.stages[0].0.up(x);
                let mut back = [0.0; 2];
                for (i, &s) in twice.iter().enumerate() {
                    let [a, b] = self.stages[1].0.up(s);
                    let y = [self.inner.tick(a), self.inner.tick(b)];
                    back[i] = self.stages[1].1.down(y);
                }
                self.stages[0].1.down(back)
            }
        }
    }

    fn reset(&mut self) {
        self.inner.reset();
        for (up, down) in &mut self.stages {
            up.history.iter_mut().for_each(|x| *x = 0.0);
            down.history.iter_mut().for_each(|x| *x = 0.0);
        }
    }
}
