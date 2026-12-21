//! The oscillator of the Roland TB-303, modelled from its circuit (values
//! from the x0xb0x clone's published netlist).
//!
//! A capacitor is discharged by the exponential converter and recharged
//! through a two-transistor latch; a JFET follower buffers it as the
//! sawtooth. The square comes from one transistor driven hard from the
//! sawtooth, with its emitter on a slowly charged capacitor: its width
//! depends on pitch and settles over about a tenth of a second after the
//! pitch changes, which is much of the instrument's character.

pub mod calib;
pub mod osc;
pub mod shaper;
pub mod sync_calib;

pub use osc::{Oscillator, Settings};
