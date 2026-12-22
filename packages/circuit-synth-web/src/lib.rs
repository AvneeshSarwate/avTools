//! circuit_synth behind plain functions, for an AudioWorklet to call.
//!
//! There are no imports and no glue: numbers go in, and the sound is read
//! from two buffers in the module's memory. Nothing allocates after
//! `cs_create`. The event numbers are those of the other browser engines in
//! this repository (`PlaitsEventType` and so on).

use circuit_synth::engine::{Expression, Note};
use circuit_synth::params::PARAMS;
use circuit_synth::Engine;

/// The most samples `cs_process` makes at once.
const MAX_FRAMES: usize = 2048;

pub struct Synth {
    engine: Engine,
    left: [f32; MAX_FRAMES],
    right: [f32; MAX_FRAMES],
}

#[no_mangle]
pub extern "C" fn cs_create(sample_rate: f64, voices: u32) -> *mut Synth {
    Box::into_raw(Box::new(Synth { engine: Engine::new(sample_rate, voices as usize), left: [0.0; MAX_FRAMES], right: [0.0; MAX_FRAMES] }))
}

/// # Safety
/// `synth` came from `cs_create` and is not used again. (Everywhere below,
/// it came from there and has not been destroyed.)
#[no_mangle]
pub unsafe extern "C" fn cs_destroy(synth: *mut Synth) {
    drop(Box::from_raw(synth));
}

#[no_mangle]
pub unsafe extern "C" fn cs_left(synth: *const Synth) -> *const f32 {
    (*synth).left.as_ptr()
}

#[no_mangle]
pub unsafe extern "C" fn cs_right(synth: *const Synth) -> *const f32 {
    (*synth).right.as_ptr()
}

#[no_mangle]
pub extern "C" fn cs_max_frames() -> u32 {
    MAX_FRAMES as u32
}

/// Makes the next `frames` samples.
#[no_mangle]
pub unsafe extern "C" fn cs_process(synth: *mut Synth, frames: u32) {
    let s = &mut *synth;
    let n = (frames as usize).min(MAX_FRAMES);
    s.engine.process(&mut s.left[..n], &mut s.right[..n]);
    // Nobody here asks which notes have ended.
    s.engine.take_ended(|_| ());
}

#[no_mangle]
pub unsafe extern "C" fn cs_active_voices(synth: *const Synth) -> u32 {
    (*synth).engine.active_voices() as u32
}

/// One event. `note_id`, `channel` and `key` are -1 where left open; what
/// `id` means depends on the kind: a parameter, an expression (numbered as
/// CLAP does), or for MIDI the message's three bytes, lowest first.
#[no_mangle]
pub unsafe extern "C" fn cs_event(synth: *mut Synth, kind: u32, note_id: i32, channel: i32, key: i32, id: u32, value: f64) {
    let engine = &mut (*synth).engine;
    let note = Note { id: note_id, channel: channel as i16, key: key as i16 };
    match kind {
        1 if (0..=127).contains(&key) => engine.note_on_as(key as u8, value, note_id, channel.max(0) as i16),
        2 => engine.note_off_for(note),
        3 => {
            let what = match id {
                0 => Expression::Volume,
                1 => Expression::Pan,
                2 => Expression::Tuning,
                4 => Expression::Expression,
                5 => Expression::Brightness,
                6 => Expression::Pressure,
                _ => return,
            };
            engine.express(what, value, note);
        }
        4 if value.is_finite() => engine.set_param(id, value),
        5 => engine.modulate(id, value, note),
        6 => engine.all_notes_off(),
        7 => midi(engine, id as u8, (id >> 8) as u8 & 0x7F, (id >> 16) as u8 & 0x7F),
        8 => {
            for p in PARAMS.iter() {
                engine.set_param(p.id, p.default);
            }
        }
        _ => {}
    }
}

/// A MIDI 1 channel message, read as the CLAP plugin reads it.
fn midi(engine: &mut Engine, status: u8, a: u8, b: u8) {
    let channel = (status & 0x0F) as i16;
    let part = |x: u8| x as f64 / 127.0;
    match status & 0xF0 {
        0x90 if b > 0 => engine.note_on_as(a, part(b), -1, channel),
        0x90 | 0x80 => engine.note_off_for(Note { id: -1, channel, key: a as i16 }),
        0xE0 => engine.pitch_bend((((b as i32) << 7 | a as i32) - 8192) as f64 / 8192.0),
        0xD0 => engine.pressure(part(a)),
        0xB0 => match a {
            1 => engine.mod_wheel(part(b)),
            64 => engine.sustain_pedal(b >= 64),
            120 => engine.reset(),
            123 => engine.all_notes_off(),
            _ => {}
        },
        _ => {}
    }
}
