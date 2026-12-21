//! Exponential converter: a matched transistor pair that turns the control
//! voltage into the current that charges the timing capacitor.
//!
//! One transistor carries a fixed reference current; the control voltage
//! appears as a difference `dv` between the two base-emitter voltages. With
//! ideal transistors the output current is `i_ref * exp(dv / vt)`. Real
//! ones have a small resistance `r_e` in series with the emitter, which
//! steals part of `dv` at high current and makes the top octaves go flat:
//!
//! ```text
//! vt * ln(i_out / i_ref) + r_e * (i_out - i_ref) = dv
//! ```
//!
//! That equation has a closed-form solution through the Wright omega
//! function (D'Angelo, Gabrielli, Turchet, DAFx 2019).

/// Boltzmann constant over electron charge, volts per kelvin.
pub const K_OVER_Q: f64 = 8.617333262e-5;

/// Thermal voltage at `kelvin`.
#[inline]
pub fn thermal_voltage(kelvin: f64) -> f64 {
    K_OVER_Q * kelvin
}

/// Wright omega function: the `w` that solves `w + ln(w) = x`.
pub fn wright_omega(x: f64) -> f64 {
    // Starting guess, then Newton steps on f(w) = w + ln(w) - x, which is
    // well behaved for w > 0. Two steps reach double precision from these
    // guesses over the whole range.
    let mut w = if x < -2.0 {
        x.exp()
    } else if x < 2.0 {
        // Cubic fit around the middle of the range.
        0.5671432904097838 + (x * (0.3618962566348892 + x * (0.0736778594202863 - x * 0.0013437346889135)))
    } else {
        x - x.ln()
    };
    for _ in 0..3 {
        let r = x - w - w.ln();
        // Fritsch-style update: third-order convergence.
        let wp1 = w + 1.0;
        let t = wp1 * (wp1 + 2.0 * r / 3.0);
        w *= 1.0 + (r / wp1) * (t - 0.5 * r) / (t - r);
    }
    w
}

/// Output current of the pair for a base-emitter difference `dv` (volts),
/// reference current `i_ref` (amperes), thermal voltage `vt` (volts) and
/// emitter bulk resistance `r_e` (ohms).
pub fn pair_current(dv: f64, i_ref: f64, vt: f64, r_e: f64) -> f64 {
    if r_e <= 0.0 {
        return i_ref * (dv / vt).exp();
    }
    let a = i_ref * r_e / vt;
    let x = dv / vt + a + a.ln();
    if x < -30.0 {
        // The resistance term is far below double precision here.
        return i_ref * (dv / vt + a).exp();
    }
    (vt / r_e) * wright_omega(x)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn omega_solves_its_equation() {
        let mut x = -40.0;
        while x < 60.0 {
            let w = wright_omega(x);
            let residual = (w + w.ln() - x).abs();
            assert!(residual < 1e-11 * (1.0 + x.abs()), "x={x} w={w} residual={residual}");
            x += 0.137;
        }
    }

    #[test]
    fn pair_matches_its_equation() {
        let vt = thermal_voltage(300.0);
        let i_ref = 5e-6;
        for r_e in [0.0, 0.3, 1.0, 10.0] {
            for step in -200..=120 {
                let dv = step as f64 * 1e-3;
                let i = pair_current(dv, i_ref, vt, r_e);
                let back = vt * (i / i_ref).ln() + r_e * (i - i_ref);
                assert!((back - dv).abs() < 1e-10, "r_e={r_e} dv={dv} i={i} back={back}");
            }
        }
    }

    #[test]
    fn bulk_resistance_flattens_the_top() {
        // 1 ohm at 100 uA is 95 uV of lost drive; one cent is vt*ln2/1200,
        // about 15 uV at 300 K, so the pitch is roughly 6.4 cents flat.
        let vt = thermal_voltage(300.0);
        let i_ref = 5e-6;
        let dv = vt * (100e-6f64 / i_ref).ln();
        let i = pair_current(dv, i_ref, vt, 1.0);
        let cents = 1200.0 * (i / 100e-6).log2();
        assert!((cents + 6.4).abs() < 0.3, "cents={cents}");
    }
}
