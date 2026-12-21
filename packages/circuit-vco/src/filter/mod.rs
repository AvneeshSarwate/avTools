//! Analog-style filters, five of them, chosen to behave differently when
//! resonance and drive are turned up:
//!
//! * `Ladder`: transistor ladder (Moog), 24 dB low-pass.
//! * `DiodeLadder`: the TB-303's filter.
//! * `Korg35`: the MS-20's, 12 dB low-pass and high-pass.
//! * `OtaCascade`: four OTA stages as in the Juno, with the Xpander's pole
//!   mixing for band-pass, high-pass and notch.
//! * `StateVariable`: a two-integrator loop as in the Oberheim SEM.
//! * `JunoVcf`: the Juno's filter as the KR-106 models it, fitted to the
//!   hardware. A port of GPL-3 code, behind the `gpl` feature.
//!
//! Unlike the oscillators in this crate, these are established algorithms
//! ported or written from published descriptions, not circuits solved and
//! compared with ngspice. Where each came from is in CITATIONS.md.
//!
//! Signals are plain numbers, not volts: about +/-1 is the level at which a
//! filter at `drive` 1 begins to colour the sound. Divide an oscillator's
//! output by its peak voltage on the way in.
//!
//! Each filter runs at whatever rate it is built for. They are nonlinear,
//! so build them through `Oversampled`, which runs them at two or four
//! times the sample rate.

pub mod diode;
#[cfg(feature = "gpl")]
pub mod juno;
pub mod korg35;
pub mod ladder;
pub mod ota;
pub mod oversample;
pub mod svf;

pub use diode::DiodeLadder;
#[cfg(feature = "gpl")]
pub use juno::JunoVcf;
pub use korg35::Korg35;
pub use ladder::Ladder;
pub use ota::OtaCascade;
pub use oversample::Oversampled;
pub use svf::StateVariable;

pub trait Filter {
    /// Names of the responses `set_mode` chooses between.
    fn modes(&self) -> &'static [&'static str];

    fn set_mode(&mut self, mode: usize);

    /// `cutoff_hz`: the corner frequency. `resonance`: 0 for none, 1 where
    /// the filter begins to oscillate by itself; a little above 1 is
    /// allowed. `drive`: gain into the filter's nonlinearities, 1 nominal.
    fn set(&mut self, cutoff_hz: f64, resonance: f64, drive: f64);

    fn tick(&mut self, x: f64) -> f64;

    /// Clears the filter's memory.
    fn reset(&mut self);
}

/// A filter that can be built for a rate, and how many times the sample
/// rate it wants to run at.
pub trait Build: Filter + Sized {
    const OVERSAMPLING: usize;
    fn at_rate(rate: f64) -> Self;
}

/// tanh(x) / x.
pub(crate) fn tanh_ratio(x: f64) -> f64 {
    if x.abs() < 1e-4 {
        1.0 - x * x / 3.0
    } else {
        x.tanh() / x
    }
}

/// Every filter, oversampled, with its name.
pub fn all(sample_rate: f64) -> Vec<(&'static str, Box<dyn Filter>)> {
    #[allow(unused_mut)]
    let mut filters: Vec<(&'static str, Box<dyn Filter>)> = vec![
        ("ladder", Box::new(Oversampled::<Ladder>::new(sample_rate))),
        ("diode ladder", Box::new(Oversampled::<DiodeLadder>::new(sample_rate))),
        ("korg 35", Box::new(Oversampled::<Korg35>::new(sample_rate))),
        ("ota cascade", Box::new(Oversampled::<OtaCascade>::new(sample_rate))),
        ("state variable", Box::new(Oversampled::<StateVariable>::new(sample_rate))),
    ];
    #[cfg(feature = "gpl")]
    filters.push(("juno", Box::new(JunoVcf::new(sample_rate, 4))));
    filters
}
