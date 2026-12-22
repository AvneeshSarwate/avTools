//! Attack, decay, sustain, release, with the curved segments of a
//! capacitor charging and discharging, or with straight ones.

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Stage {
    Idle,
    Attack,
    Decay,
    Release,
}

/// Per-sample rates for one envelope, worked out from its times: the share
/// of the way still to go, or if `linear`, of the whole segment.
#[derive(Clone, Copy, Debug)]
pub struct Rates {
    pub attack: f64,
    pub decay: f64,
    pub sustain: f64,
    pub release: f64,
    pub linear: bool,
}

impl Rates {
    /// Times in seconds; sustain 0 to 1.
    pub fn new(sample_rate: f64, attack: f64, decay: f64, sustain: f64, release: f64) -> Self {
        // The attack heads for 1.2 and is cut off at 1, which it reaches
        // after 1.8 time constants; decay and release are called done at
        // 1 % of the way, 4.6 time constants.
        let rate = |time: f64, constants: f64| 1.0 - (-constants / (time.max(1e-4) * sample_rate)).exp();
        Rates { attack: rate(attack, 1.8), decay: rate(decay, 4.6), sustain, release: rate(release, 4.6), linear: false }
    }

    /// The same, for straight segments that take just the times given:
    /// the attack from nothing to full, the decay from full to the sustain
    /// level, the release from wherever the note was let go to nothing.
    pub fn linear(sample_rate: f64, attack: f64, decay: f64, sustain: f64, release: f64) -> Self {
        let rate = |time: f64| 1.0 / (time.max(1e-4) * sample_rate);
        Rates { attack: rate(attack), decay: rate(decay), sustain, release: rate(release), linear: true }
    }
}

#[derive(Clone, Copy, Debug)]
pub struct Envelope {
    pub stage: Stage,
    pub level: f64,
    /// The level the release began at.
    from: f64,
}

impl Envelope {
    pub fn new() -> Self {
        Envelope { stage: Stage::Idle, level: 0.0, from: 0.0 }
    }

    pub fn gate_on(&mut self) {
        self.stage = Stage::Attack;
    }

    pub fn gate_off(&mut self) {
        if !matches!(self.stage, Stage::Idle | Stage::Release) {
            self.from = self.level;
            self.stage = Stage::Release;
        }
    }

    pub fn tick(&mut self, r: &Rates) -> f64 {
        match self.stage {
            Stage::Idle => {}
            Stage::Attack => {
                self.level += if r.linear { r.attack } else { (1.2 - self.level) * r.attack };
                if self.level >= 1.0 {
                    self.level = 1.0;
                    self.stage = Stage::Decay;
                }
            }
            // Down to the sustain level; or up, if that is raised meanwhile.
            Stage::Decay if r.linear => {
                self.level = if self.level > r.sustain {
                    (self.level - (1.0 - r.sustain) * r.decay).max(r.sustain)
                } else {
                    (self.level + r.decay).min(r.sustain)
                }
            }
            Stage::Decay => self.level += (r.sustain - self.level) * r.decay,
            Stage::Release => {
                self.level -= if r.linear { self.from * r.release } else { self.level * r.release };
                if self.level < 1e-4 {
                    self.level = 0.0;
                    self.stage = Stage::Idle;
                }
            }
        }
        self.level
    }
}

impl Default for Envelope {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn straight_segments_take_their_times() {
        // 100 ms up, 200 ms down to 0.4, 300 ms to nothing.
        let r = Rates::linear(1000.0, 0.1, 0.2, 0.4, 0.3);
        let mut e = Envelope::new();
        let run = |e: &mut Envelope, n: usize| (0..n).map(|_| e.tick(&r)).last().unwrap();
        let near = |a: f64, b: f64| assert!((a - b).abs() < 0.011, "{a}, not {b}");
        e.gate_on();
        near(run(&mut e, 50), 0.5);
        near(run(&mut e, 50), 1.0);
        near(run(&mut e, 100), 0.7);
        near(run(&mut e, 102), 0.4);
        near(run(&mut e, 500), 0.4);
        e.gate_off();
        near(run(&mut e, 150), 0.2);
        // Being let go twice does not start the release again.
        e.gate_off();
        run(&mut e, 152);
        assert_eq!((e.stage, e.level), (Stage::Idle, 0.0));
        // Let go half way up: still the whole release time.
        e.gate_on();
        run(&mut e, 50);
        e.gate_off();
        near(run(&mut e, 150), 0.25);
        assert_eq!(e.stage, Stage::Release);
        run(&mut e, 152);
        assert_eq!(e.stage, Stage::Idle);
    }

    #[test]
    fn a_straight_decay_follows_the_sustain_level() {
        let at = |sustain: f64| Rates::linear(1000.0, 0.01, 0.1, sustain, 0.1);
        let mut e = Envelope::new();
        e.gate_on();
        for sustain in [1.0, 0.5, 0.9, 0.0, 1.0] {
            for _ in 0..200 {
                e.tick(&at(sustain));
            }
            assert_eq!(e.level, sustain);
        }
    }
}
