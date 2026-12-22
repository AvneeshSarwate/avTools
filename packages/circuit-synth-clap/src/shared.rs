//! What the plugin's three parties share: the host's main thread, the audio
//! thread, and the editor (which on Linux has a thread of its own).
//!
//! Parameter values sit in a table of atomics that anyone may read or
//! write. Whoever changes them off the audio thread raises `changed`, and
//! the audio thread copies the table into the engine at its next block.
//! The editor also has to tell the host what the user did, so that it can
//! be recorded as automation: those messages go through a small queue that
//! the audio thread (or a parameter flush) empties into the host's events.

use circuit_synth::params::{self, PARAMS};
use circuit_synth::presets::Preset;
use clap_sys::host::clap_host;
use std::sync::atomic::{AtomicBool, AtomicPtr, AtomicU32, AtomicU64, AtomicUsize, Ordering};
use std::sync::Mutex;

/// What the editor did to a parameter.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Edit {
    /// The user took hold of a control.
    Begin(u32),
    Value(u32, f64),
    /// And let go of it.
    End(u32),
}

const QUEUE: usize = 1024;

pub struct Shared {
    values: [AtomicU64; params::COUNT],
    /// Raised when `values` was changed off the audio thread.
    pub changed: AtomicBool,
    /// The editor's edits on their way to the host. One writer (the
    /// editor), one reader at a time (the audio thread, or a flush).
    queue: [[AtomicU64; 2]; QUEUE],
    queue_read: AtomicUsize,
    queue_write: AtomicUsize,
    /// Things the editor wants done on the host's main thread.
    pub want_rescan: AtomicBool,
    pub want_flush: AtomicBool,
    /// Voices sounding, for the editor to show.
    pub sounding: AtomicU32,
    /// Counts every change to `values` that did not come from the editor,
    /// so the editor knows when to read them again.
    pub generation: AtomicU64,
    /// Name of the preset last loaded.
    pub preset_name: Mutex<String>,
    /// The host, for asking it to call back on its main thread. Null in a
    /// preview without a host.
    host: AtomicPtr<clap_host>,
    /// Tells the editor, if there is one, that there is something new to
    /// show. Safe from the audio thread: it only sets a flag.
    wake: Box<dyn Fn() + Send + Sync>,
}

impl Shared {
    pub fn new(host: *const clap_host, wake: Box<dyn Fn() + Send + Sync>) -> Self {
        Shared {
            values: std::array::from_fn(|id| AtomicU64::new(PARAMS[id].default.to_bits())),
            changed: AtomicBool::new(false),
            queue: std::array::from_fn(|_| [AtomicU64::new(0), AtomicU64::new(0)]),
            queue_read: AtomicUsize::new(0),
            queue_write: AtomicUsize::new(0),
            want_rescan: AtomicBool::new(false),
            want_flush: AtomicBool::new(false),
            sounding: AtomicU32::new(0),
            generation: AtomicU64::new(0),
            preset_name: Mutex::new("Init".to_string()),
            host: AtomicPtr::new(host as *mut clap_host),
            wake,
        }
    }

    /// Notes that the values changed other than through the editor, and
    /// has the editor read them again.
    pub fn touched(&self) {
        self.generation.fetch_add(1, Ordering::Release);
        (self.wake)();
    }

    /// The number of voices sounding, for the editor to show.
    pub fn set_sounding(&self, voices: u32) {
        if self.sounding.swap(voices, Ordering::Relaxed) != voices {
            (self.wake)();
        }
    }

    pub fn host(&self) -> *const clap_host {
        self.host.load(Ordering::Relaxed)
    }

    pub fn value(&self, id: usize) -> f64 {
        f64::from_bits(self.values[id].load(Ordering::Relaxed))
    }

    /// Stores a value, held to its parameter's range. Returns what was stored.
    pub fn store(&self, id: usize, value: f64) -> f64 {
        let p = &PARAMS[id];
        let mut v = if value.is_finite() { value.clamp(p.min, p.max) } else { p.default };
        if p.stepped() {
            v = v.round();
        }
        self.values[id].store(v.to_bits(), Ordering::Relaxed);
        v
    }

    /// The values as a preset.
    pub fn preset(&self, name: &str) -> Preset {
        let mut preset = Preset::init(name);
        for id in 0..params::COUNT {
            preset.values[id] = self.value(id);
        }
        preset
    }

    /// Takes on a preset's values, from any thread but the audio thread.
    pub fn load(&self, preset: &Preset) {
        for id in 0..params::COUNT {
            self.store(id, preset.values[id]);
        }
        *self.preset_name.lock().unwrap() = preset.name.clone();
        self.changed.store(true, Ordering::Release);
        self.touched();
    }

    fn push(&self, kind: u64, id: u32, value: f64) {
        let write = self.queue_write.load(Ordering::Relaxed);
        if write.wrapping_sub(self.queue_read.load(Ordering::Acquire)) >= QUEUE {
            return; // Full: the host has stopped listening. The value itself is already stored.
        }
        let slot = &self.queue[write % QUEUE];
        slot[0].store(kind << 32 | id as u64, Ordering::Relaxed);
        slot[1].store(value.to_bits(), Ordering::Relaxed);
        self.queue_write.store(write.wrapping_add(1), Ordering::Release);
    }

    /// The next of the editor's edits, if there is one.
    pub fn pop(&self) -> Option<Edit> {
        let read = self.queue_read.load(Ordering::Relaxed);
        if read == self.queue_write.load(Ordering::Acquire) {
            return None;
        }
        let slot = &self.queue[read % QUEUE];
        let (head, value) = (slot[0].load(Ordering::Relaxed), f64::from_bits(slot[1].load(Ordering::Relaxed)));
        self.queue_read.store(read.wrapping_add(1), Ordering::Release);
        let id = head as u32;
        Some(match head >> 32 {
            0 => Edit::Begin(id),
            1 => Edit::Value(id, value),
            _ => Edit::End(id),
        })
    }

    /// Asks the host to call the plugin back on its main thread. Safe from
    /// any thread.
    pub fn call_host(&self) {
        let host = self.host();
        if host.is_null() {
            return;
        }
        unsafe {
            if let Some(request) = (*host).request_callback {
                request(host);
            }
        }
    }

    /// From the editor: the user took hold of a control, moved it, let go.
    pub fn edit(&self, edit: Edit) {
        match edit {
            Edit::Begin(id) => self.push(0, id, 0.0),
            Edit::Value(id, value) => {
                let v = self.store(id as usize, value);
                self.changed.store(true, Ordering::Release);
                self.push(1, id, v);
            }
            Edit::End(id) => self.push(2, id, 0.0),
        }
        // If the plugin is not processing, the host has to be asked to
        // come and collect.
        self.want_flush.store(true, Ordering::Release);
        self.call_host();
    }

    /// From the editor: load a preset, and have the host read every value again.
    pub fn load_from_editor(&self, preset: &Preset) {
        self.load(preset);
        self.want_rescan.store(true, Ordering::Release);
        self.call_host();
    }
}
