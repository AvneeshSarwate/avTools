//! Attack, decay, sustain, release, with the curved segments of a
//! capacitor charging and discharging.

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Stage {
    Idle,
    Attack,
    Decay,
    Release,
}

/// Per-sample rates for one envelope, worked out from its times.
#[derive(Clone, Copy, Debug)]
pub struct Rates {
    pub attack: f64,
    pub decay: f64,
    pub sustain: f64,
    pub release: f64,
}

impl Rates {
    /// Times in seconds; sustain 0 to 1.
    pub fn new(sample_rate: f64, attack: f64, decay: f64, sustain: f64, release: f64) -> Self {
        // The attack heads for 1.2 and is cut off at 1, which it reaches
        // after 1.8 time constants; decay and release are called done at
        // 1 % of the way, 4.6 time constants.
        let rate = |time: f64, constants: f64| 1.0 - (-constants / (time.max(1e-4) * sample_rate)).exp();
        Rates { attack: rate(attack, 1.8), decay: rate(decay, 4.6), sustain, release: rate(release, 4.6) }
    }
}

#[derive(Clone, Copy, Debug)]
pub struct Envelope {
    pub stage: Stage,
    pub level: f64,
}

impl Envelope {
    pub fn new() -> Self {
        Envelope { stage: Stage::Idle, level: 0.0 }
    }

    pub fn gate_on(&mut self) {
        self.stage = Stage::Attack;
    }

    pub fn gate_off(&mut self) {
        if self.stage != Stage::Idle {
            self.stage = Stage::Release;
        }
    }

    pub fn tick(&mut self, r: &Rates) -> f64 {
        match self.stage {
            Stage::Idle => {}
            Stage::Attack => {
                self.level += (1.2 - self.level) * r.attack;
                if self.level >= 1.0 {
                    self.level = 1.0;
                    self.stage = Stage::Decay;
                }
            }
            Stage::Decay => self.level += (r.sustain - self.level) * r.decay,
            Stage::Release => {
                self.level -= self.level * r.release;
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
