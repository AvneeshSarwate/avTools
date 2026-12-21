//! Random sources for drift and jitter. Everything here runs at control
//! rate or per oscillator cycle, never per audio sample.

/// Small fast generator (xoshiro256++).
#[derive(Clone)]
pub struct Rng {
    s: [u64; 4],
    spare: Option<f64>,
}

impl Rng {
    pub fn new(seed: u64) -> Self {
        // SplitMix64 to spread the seed over the state.
        let mut z = seed.wrapping_add(0x9E3779B97F4A7C15);
        let mut next = || {
            z = z.wrapping_add(0x9E3779B97F4A7C15);
            let mut x = z;
            x = (x ^ (x >> 30)).wrapping_mul(0xBF58476D1CE4E5B9);
            x = (x ^ (x >> 27)).wrapping_mul(0x94D049BB133111EB);
            x ^ (x >> 31)
        };
        Rng { s: [next(), next(), next(), next()], spare: None }
    }

    #[inline]
    pub fn next_u64(&mut self) -> u64 {
        let s = &mut self.s;
        let result = s[0].wrapping_add(s[3]).rotate_left(23).wrapping_add(s[0]);
        let t = s[1] << 17;
        s[2] ^= s[0];
        s[3] ^= s[1];
        s[1] ^= s[2];
        s[0] ^= s[3];
        s[2] ^= t;
        s[3] = s[3].rotate_left(45);
        result
    }

    /// Uniform in [0, 1).
    #[inline]
    pub fn uniform(&mut self) -> f64 {
        (self.next_u64() >> 11) as f64 * (1.0 / (1u64 << 53) as f64)
    }

    /// Standard normal (Box-Muller, both outputs used).
    pub fn normal(&mut self) -> f64 {
        if let Some(v) = self.spare.take() {
            return v;
        }
        let u = (1.0 - self.uniform()).max(1e-300);
        let v = self.uniform();
        let r = (-2.0 * u.ln()).sqrt();
        let a = 2.0 * core::f64::consts::PI * v;
        self.spare = Some(r * a.sin());
        r * a.cos()
    }
}

/// Flicker (1/f) noise made from first-order random processes whose corner
/// frequencies are spaced one decade apart. Call `step` at a fixed rate.
pub struct Flicker {
    state: [f64; Flicker::STAGES],
    coeff: [f64; Flicker::STAGES],
    gain: [f64; Flicker::STAGES],
}

impl Flicker {
    const STAGES: usize = 6;

    /// `rate` is how often `step` is called, in Hz. The stages cover
    /// 0.001 Hz to 100 Hz, which is where pitch wander is audible; faster
    /// noise is handled per cycle as white jitter.
    pub fn new(rate: f64) -> Self {
        let mut coeff = [0.0; Self::STAGES];
        let mut gain = [0.0; Self::STAGES];
        for i in 0..Self::STAGES {
            let corner = 0.001 * 10f64.powi(i as i32);
            let a = (-2.0 * core::f64::consts::PI * corner / rate).exp();
            coeff[i] = a;
            // Each stage has unit variance, so equal power per decade.
            gain[i] = (1.0 - a * a).sqrt();
        }
        Flicker { state: [0.0; Self::STAGES], coeff, gain }
    }

    /// Starts every stage from its stationary distribution, so the slow
    /// stages do not take hours to wander away from zero.
    pub fn randomize(&mut self, rng: &mut Rng) {
        for s in self.state.iter_mut() {
            *s = rng.normal();
        }
    }

    /// Next value; variance is `STAGES` (one unit per decade).
    pub fn step(&mut self, rng: &mut Rng) -> f64 {
        let mut sum = 0.0;
        for i in 0..Self::STAGES {
            self.state[i] = self.coeff[i] * self.state[i] + self.gain[i] * rng.normal();
            sum += self.state[i];
        }
        sum
    }
}
