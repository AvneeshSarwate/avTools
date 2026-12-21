//! The oscillator of the Minimoog Model D's early oscillator board (serial
//! numbers below 10175), modelled from the circuit of Fig. 9-3 of its
//! service manual.

pub mod calib;
pub mod osc;
pub mod triangle;
pub mod unit;

pub use osc::{Oscillator, Settings};
pub use unit::Unit;
