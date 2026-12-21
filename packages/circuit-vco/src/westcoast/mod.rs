//! A west-coast oscillator: a sine (or triangle) pushed through the
//! wavefolder of the Buchla 259 Complex Waveform Generator.
//!
//! The folder is the circuit published by Esqueda, Pöntynen, Välimäki and
//! Parker (DAFx-17): five op-amp cells in parallel with a direct path. Each
//! cell passes nothing until the input exceeds a threshold set by two
//! resistors and the op-amp's +/-6 V supply, and beyond it follows the input
//! at a fixed slope. Summed with alternating signs they fold the wave over
//! and over as its level rises; that level is the "timbre" control. A
//! capacitor across the last summing resistor rolls the result off above
//! 1.3 kHz.
//!
//! The folder is modelled from its circuit. The oscillator feeding it is
//! not: in the module it is the 259's own sine, for which no circuit is
//! given in that paper, so an ideal sine stands in.

pub mod folder;
pub mod osc;
pub mod stage;

pub use folder::Folder;
pub use osc::{Oscillator, Settings, Shape};
pub use stage::FolderStage;
