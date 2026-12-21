//! An analog sine: one triangle-core oscillator of the North Coast Synthesis
//! MSK 013 "Middle Path VCO" (Matthew Skala) and its sine shaper, modelled
//! from the module's published design files.
//!
//! The core is an integrator whose current is switched in direction by a
//! Schmitt trigger, both built on transconductance amplifiers; it makes a
//! triangle of about +/-5.6 V and a square. The shaper is Barrie Gilbert's
//! (US patent 4,475,169, expired): twelve transistors share one current, and
//! a chain of resistors lays their base voltages out along a parabola whose
//! peak the input moves. As the peak passes from one transistor to the next
//! the current is handed along, and summing alternate collectors gives one
//! half-cycle of a sine per transistor. A small triangle sweeps one
//! half-cycle each way and comes out a sine; a larger one runs across
//! several transistors and the sine folds over itself.
//!
//! What gives this sine its imperfections is in the circuit: the op-amp
//! followers behind the collectors cannot reach the rail the collectors rest
//! at, which leaves about 1.8 % of distortion however the level is set; the
//! cleanest level is a narrow optimum; and the shaper's output follows
//! temperature.
//!
//! `Oscillator::sync` connects the module's "soft" sync, solved from its
//! parts (see `sync.rs`).
//!
//! The MSK 013 design is released under the GNU GPL version 3; see the
//! package README about what that may mean for this module.

pub mod calib;
pub mod osc;
pub mod shaper;
mod sync;

pub use osc::{Oscillator, Settings};
pub use shaper::Shaper;
