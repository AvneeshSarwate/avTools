//! Several oscillators on one board, sharing its supply.
//!
//! Each oscillator returns a current to the -10 V rail that follows its own
//! sawtooth and rectangle. The rail is not perfectly stiff, so that current
//! moves the rail a little, and the rail moves every oscillator's firing
//! threshold (0.32 V per volt) and, through the "-4 V" line, its charging
//! current. The +10 V rail has no such effect: the Schmitt trigger and the
//! sawtooth amplifier take the same fraction of it, by design.
//!
//! Two effects result, both small with a plausible supply:
//! - each oscillator is frequency-modulated by the others' waveforms, by a
//!   few hundredths of a cent;
//! - an oscillator about to fire within a few microseconds after another one
//!   resets is held off by up to a few tenths of a microsecond. That is what
//!   lets two oscillators tuned almost to unison lock together.
//!
//! The sensitivities are the circuit's own; the size of the effect depends
//! on the supply, which is an assumption (see `Supply`).

use super::coupling_calib as c;
use super::osc::Oscillator;

#[derive(Clone, Debug)]
pub struct Supply {
    /// Resistance of the -10 V rail as the board sees it at audio
    /// frequencies, ohms. 0.07 is the drawn regulator in ngspice (mini-moop).
    pub r_reg: f64,
    /// Series resistance of the board's decoupling capacitors, ohms: it sets
    /// the size of the glitch a reset leaves on the rail. Typical tantalum,
    /// not from the manual.
    pub esr: f64,
    /// Multiplies the whole effect. 1 is as modelled; larger values
    /// exaggerate it, 0 isolates the oscillators.
    pub amount: f64,
}

impl Default for Supply {
    fn default() -> Self {
        Supply { r_reg: c::REF_R_REG, esr: c::REF_ESR, amount: 1.0 }
    }
}

pub struct Board {
    pub oscillators: Vec<Oscillator>,
    pub supply: Supply,
    /// For each oscillator, the one it is hard-synced to, if any: when that
    /// one resets, this one is reset with it. (The instrument has no sync.)
    pub sync_to: Vec<Option<usize>>,
    /// The "-4 V" line: the rail's deviation through R166 / R174 and C14.
    line: f64,
    line_coeff: f64,
}

impl Board {
    pub fn new(sample_rate: f64, oscillators: Vec<Oscillator>, supply: Supply) -> Self {
        // R166 6.2K parallel R174 3.9K with C14 0.12 uF.
        let tau = (6.2e3 * 3.9e3 / 10.1e3) * 0.12e-6;
        let sync_to = vec![None; oscillators.len()];
        Board { oscillators, supply, sync_to, line: 0.0, line_coeff: 1.0 - (-1.0 / (tau * sample_rate)).exp() }
    }

    /// Deviation of the -10 V rail from -10 V at time `t`, volts.
    fn rail(&self, t: f64) -> f64 {
        let total: f64 = self.oscillators.iter().map(|o| o.rail_current(t)).sum();
        self.supply.amount * self.supply.r_reg * total
    }

    /// Sets every oscillator's view of the supply as it will be at time `t`.
    fn apply_supply(&mut self, t: f64) {
        let rail = self.rail(t);
        // The reference current follows the "-4 V" line, which is 3.9 / 10.1
        // of the rail: one part in ten volts of rail.
        let current_scale = 1.0 - self.line / 10.0;
        let kick = self.supply.amount * self.supply.esr / c::REF_ESR;
        for o in self.oscillators.iter_mut() {
            let offset = o.rail_sensitivity() * rail;
            o.set_supply(offset, current_scale, kick);
        }
    }

    fn first_fire(&self) -> f64 {
        self.oscillators.iter().fold(f64::INFINITY, |m, o| m.min(o.next_fire_time()))
    }

    /// Advances every oscillator one sample. `cv[i]` is oscillator `i`'s
    /// control voltage; `out[i]` receives its three outputs.
    pub fn tick(&mut self, cv: &[f64], out: &mut [[f64; 3]]) {
        let t_start = self.oscillators[0].sample_end_time();
        let rail = self.rail(t_start);
        self.line += (rail - self.line) * self.line_coeff;
        self.apply_supply(t_start);
        for (o, v) in self.oscillators.iter_mut().zip(cv) {
            o.begin_sample(*v);
        }
        let t_end = t_start + 1.0;
        // Resets are taken in the order they happen, because each one moves
        // the rail the others are watching.
        loop {
            // The rail is read where the next firing is expected, then the
            // firing time is worked out again with that reading.
            let guess = self.first_fire().min(t_end);
            self.apply_supply(guess);
            let first = self.first_fire();
            if first > t_end {
                break;
            }
            for o in self.oscillators.iter_mut() {
                o.advance(first);
            }
            // Oscillators synced to one that has just reset are reset with it.
            let fired: Vec<bool> = self.oscillators.iter().map(|o| o.fired_at(first)).collect();
            for (i, o) in self.oscillators.iter_mut().enumerate() {
                if let Some(master) = self.sync_to[i] {
                    if fired[master] && !fired[i] {
                        o.force_reset();
                    }
                }
            }
            for o in self.oscillators.iter_mut() {
                if !o.fired_at(first) {
                    o.kick(first);
                }
            }
        }
        for (o, y) in self.oscillators.iter_mut().zip(out.iter_mut()) {
            o.advance(t_end);
            *y = o.end_sample();
        }
    }
}
