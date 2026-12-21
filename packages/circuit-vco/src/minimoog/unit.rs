//! One physical oscillator: its component values, and what follows from them
//! at a given temperature. Designators are those of Fig. 9-3 of the Minimoog
//! service manual, oscillator 1.

use super::calib;
use crate::noise::Rng;

pub const V_POS: f64 = 10.0;
pub const V_NEG: f64 = -10.0;
/// Schmitt trigger output while Q6 conducts (R6 / R26 from Q6's collector).
const SCHMITT_OUT_HIGH: f64 = -0.576;

#[derive(Clone, Debug)]
pub struct Unit {
    /// Timing capacitor, farads (0.01 uF polystyrene, 2 %).
    pub c1: f64,
    /// Its temperature coefficient, 1/K. Polystyrene is about -120 ppm/K
    /// (typical figure, not from the manual).
    pub c1_tempco: f64,
    // x2 amplifier feedback network (1 %).
    pub r24: f64,
    pub r4: f64,
    pub r25: f64,
    /// Input offset of the amplifier's JFET pair, volts.
    pub amp_offset: f64,
    // Schmitt trigger divider (R30, R16 1 %; R17 5 %).
    pub r30: f64,
    pub r16: f64,
    pub r17: f64,
    /// Q5's base-emitter voltage relative to the generic card, volts.
    pub q5_vbe_offset: f64,
    // Sawtooth output divider.
    pub r34: f64,
    pub r33: f64,
    // Triangle shaper.
    pub r3: f64,
    pub r14: f64,
    pub r29: f64,
    pub r28: f64,
    pub r23: f64,
    // Rectangle Schmitt trigger.
    pub r40: f64,
    pub r1: f64,
    pub r44: f64,
    pub r2: f64,
    /// Q11's base-emitter voltage relative to the generic card, volts.
    pub q11_vbe_offset: f64,
    // Control-voltage summer and exponential converter.
    /// Summer feedback, 1K with a +3500 ppm/K temperature coefficient.
    pub r20: f64,
    pub r20_tempco: f64,
    /// Keyboard input resistor.
    pub r27: f64,
    /// Reference current of the pair: the "-4 V" line across R50.
    pub i_ref: f64,
    /// High-frequency compensation: R42 from the tail's emitter resistor R79.
    pub r42: f64,
    pub r79: f64,
    /// Emitter and base resistance of the pair, seen at the emitter, ohms.
    /// Not in the manual. 4.7 is the value at which the fixed compensation
    /// leaves a nominal unit in tune at the top (as mini-moop assumes).
    pub r_e: f64,
}

impl Unit {
    pub fn nominal() -> Self {
        Unit {
            c1: 0.01e-6,
            c1_tempco: -120e-6,
            r24: 10.7e3,
            r4: 33.2e3,
            r25: 15e3,
            amp_offset: 0.0,
            r30: 10.7e3,
            r16: 33.2e3,
            r17: 10e3,
            q5_vbe_offset: 0.0,
            r34: 4.3e3,
            r33: 4.7e3,
            r3: 10.7e3,
            r14: 150e3,
            r29: 10e3,
            r28: 750.0,
            r23: 8.2e3,
            r40: 43e3,
            r1: 43e3,
            r44: 390e3,
            r2: 910e3,
            q11_vbe_offset: 0.0,
            r20: 1e3,
            r20_tempco: 3500e-6,
            r27: 51.1e3,
            i_ref: 3.86 / 39e3,
            r42: 160e3,
            r79: 1e3,
            r_e: 4.7,
        }
    }

    /// A unit with every part drawn inside its tolerance, as if picked off
    /// the production line. `spread` scales the tolerances (1 = as marked).
    pub fn drawn(rng: &mut Rng, spread: f64) -> Self {
        let mut u = Self::nominal();
        // A marked tolerance is taken as three standard deviations.
        let mut tol = |value: &mut f64, percent: f64| {
            let n = rng.normal().clamp(-3.0, 3.0);
            *value *= 1.0 + spread * percent / 100.0 * n / 3.0;
        };
        tol(&mut u.c1, 2.0);
        for r in [&mut u.r24, &mut u.r4, &mut u.r25, &mut u.r30, &mut u.r16, &mut u.r3, &mut u.r29, &mut u.r27] {
            tol(r, 1.0);
        }
        for r in [
            &mut u.r17, &mut u.r34, &mut u.r33, &mut u.r14, &mut u.r28, &mut u.r23, &mut u.r40, &mut u.r1,
            &mut u.r44, &mut u.r2, &mut u.r42, &mut u.r79,
        ] {
            tol(r, 5.0);
        }
        tol(&mut u.r_e, 45.0);
        tol(&mut u.r20_tempco, 15.0);
        // Transistor spread: saturation current within a factor of about two
        // is roughly 18 mV of base-emitter voltage; the JFET pair is matched
        // to a few millivolts.
        u.q5_vbe_offset = spread * 0.006 * rng.normal();
        u.q11_vbe_offset = spread * 0.006 * rng.normal();
        u.amp_offset = spread * 0.003 * rng.normal();
        u
    }

    /// Sawtooth amplifier: `saw = gain * ramp + offset`.
    pub fn amp(&self) -> (f64, f64) {
        let gain = 1.0 + self.r24 / self.r4 + self.r24 / self.r25;
        let offset = self.r24 * (-V_POS / self.r4 - V_NEG / self.r25) + gain * self.amp_offset;
        (gain, offset)
    }

    /// Ramp voltage at which the Schmitt trigger fires on a very slow ramp.
    pub fn fire_voltage(&self, celsius: f64) -> f64 {
        // Q5's base voltage at firing, recovered from the calibrated level of
        // a nominal unit, then put back through this unit's own resistors.
        let n = Unit::nominal();
        let (gn, on) = n.amp();
        let gsum_n = 1.0 / n.r30 + 1.0 / n.r16 + 1.0 / n.r17;
        let saw_n = gn * calib::V_FIRE_STATIC + on;
        let x_fire = (saw_n / n.r30 + V_POS / n.r16 + SCHMITT_OUT_HIGH / n.r17) / gsum_n;
        let x_tempco = calib::FIRE_TEMPCO * gn / (gsum_n * n.r30);

        let x = x_fire + x_tempco * (celsius - 25.0) + self.q5_vbe_offset;
        let gsum = 1.0 / self.r30 + 1.0 / self.r16 + 1.0 / self.r17;
        let saw = self.r30 * (x * gsum - V_POS / self.r16 - SCHMITT_OUT_HIGH / self.r17);
        let (gain, offset) = self.amp();
        (saw - offset) / gain
    }

    /// Sawtooth level at which the rectangle falls on a very slow ramp, for a
    /// width bias in volts (0 at "square", negative for narrower).
    pub fn rect_fall_level(&self, celsius: f64, width_bias: f64) -> f64 {
        let n = Unit::nominal();
        let gb_n = 1.0 / n.r40 + 1.0 / n.r1 + 1.0 / n.r44 + 1.0 / n.r2;
        let b_fire = (calib::RECT_FALL_STATIC / n.r40 + V_NEG / n.r44) / gb_n;
        let b_tempco = calib::RECT_FALL_TEMPCO / (n.r40 * gb_n);

        let b = b_fire + b_tempco * (celsius - 25.0) + self.q11_vbe_offset;
        let gb = 1.0 / self.r40 + 1.0 / self.r1 + 1.0 / self.r44 + 1.0 / self.r2;
        self.r40 * (b * gb - width_bias / self.r1 - V_NEG / self.r44)
    }

    /// Fraction of Q3's collector voltage that reaches the sawtooth output.
    pub fn saw_out_ratio(&self) -> f64 {
        self.r33 / (self.r34 + self.r33)
    }

    /// Timing capacitance including strays, at a temperature.
    pub fn capacitance(&self, celsius: f64) -> f64 {
        self.c1 * (1.0 + self.c1_tempco * (celsius - 25.0)) + calib::C_PARASITIC
    }
}
