//! A polyphonic synthesizer engine made of `circuit_vco`'s oscillators and
//! filters, laid out like Ableton's Analog: two oscillators, a
//! sub-oscillator and noise into two filters (in series or side by side),
//! an amplifier, two envelopes and an LFO.
//!
//! The engine is headless. It knows nothing of audio devices, plugin
//! formats, MIDI bytes, files, threads or a user interface:
//!
//! ```no_run
//! use circuit_synth::{params, Engine};
//! let mut synth = Engine::new(48000.0, 8);
//! synth.set_param(params::F1_CUTOFF, 0.5);
//! synth.note_on(60, 0.8);
//! let (mut left, mut right) = ([0.0f32; 256], [0.0f32; 256]);
//! synth.process(&mut left, &mut right);
//! ```
//!
//! Everything is built in `Engine::new`, including every oscillator model
//! and filter type for every voice, so that changing a patch never builds
//! anything. After that the engine does not allocate, lock or make system
//! calls (`tests/no_alloc.rs` checks the first), which is what a real-time
//! audio callback needs. It does use the standard library (so it is not
//! `no_std`) and 64-bit floating point throughout.
//!
//! A patch can be saved and loaded as text (`presets`), and there is a small
//! factory set.
//!
//! Parameters are a flat table (`params::PARAMS`): each has a number, a
//! name, a range and a default, and that is all a host needs to show them.

pub mod engine;
pub mod envelope;
pub mod params;
pub mod presets;
mod voice;

pub use engine::{Engine, Expression, Note};
