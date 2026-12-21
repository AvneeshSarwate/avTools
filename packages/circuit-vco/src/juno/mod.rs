//! The oscillator of the Roland Juno-6 / Juno-60: a digitally clocked ramp
//! generator (DCO), modelled from the circuit in the JU-6 service notes.
//!
//! Pitch comes from a counter dividing a master clock, so it does not drift
//! between voices. The analog part is an integrator that ramps at a rate set
//! by a key voltage and is reset on every clock edge by a transistor across
//! its capacitor. What gives it character:
//!
//! - The reset is slow and incomplete: about 6.5 us long, and it leaves
//!   roughly 8 % of the ramp on the capacitor.
//! - Amplitude is not regulated. It is the charging rate times the period,
//!   so it follows any error in the key voltage, and it changes when the
//!   master clock is bent without the key voltage following.
//! - Pitch is a whole-number division of the master clock, so the top notes
//!   sit a few cents off.
//! - The clock's other edge leaves a small step in the middle of the ramp.

pub mod calib;
pub mod dco;

pub use dco::{MasterClock, Voice};
