//! `circuit_synth` as a CLAP instrument.
//!
//! It has an editor of its own (`ui`, drawn with iced, behind the `gui`
//! feature); without it the host shows the parameters. Presets reach the
//! host's browser through CLAP's preset discovery (the factory set, and
//! `.cspreset` files in the user's preset folder), and the host's own
//! presets and projects go through the state extension, in the same text
//! format.
//!
//! Threads. The engine belongs to the audio thread. Parameter values also
//! live in a table of atomics that any thread may read or write (`shared`);
//! when anything but the audio thread changes them it raises a flag, and
//! the audio thread copies the table into the engine at the start of its
//! next block.

mod presets;
pub mod shared;
#[cfg(feature = "gui")]
pub mod gui;
#[cfg(feature = "gui")]
pub mod ui;

use circuit_synth::params::{self, Unit, PARAMS};
use circuit_synth::presets::Preset;
use circuit_synth::{Engine, Expression, Note};
use clap_sys::entry::clap_plugin_entry;
use clap_sys::events::*;
use clap_sys::ext::audio_ports::*;
use clap_sys::ext::latency::*;
use clap_sys::ext::note_ports::*;
use clap_sys::ext::params::*;
use clap_sys::ext::preset_load::*;
use clap_sys::ext::state::*;
use clap_sys::factory::plugin_factory::*;
use clap_sys::factory::preset_discovery::*;
use clap_sys::host::clap_host;
use clap_sys::plugin::*;
use clap_sys::plugin_features::*;
use clap_sys::process::*;
use clap_sys::stream::*;
use clap_sys::version::CLAP_VERSION;
use std::ffi::{c_char, c_void, CStr};
use shared::{Edit, Shared};
use std::sync::atomic::Ordering;
use std::sync::Arc;

pub(crate) const PLUGIN_ID: &CStr = c"org.avtools.circuit-synth";
/// Voices built when the host activates the plugin; the Voices parameter
/// chooses how many of them play.
const MAX_VOICES: usize = 16;

/// A value that is only ever read, holding pointers to static data.
struct Static<T>(T);
unsafe impl<T> Sync for Static<T> {}

static FEATURES: Static<[*const c_char; 4]> = Static([
    CLAP_PLUGIN_FEATURE_INSTRUMENT.as_ptr(),
    CLAP_PLUGIN_FEATURE_SYNTHESIZER.as_ptr(),
    CLAP_PLUGIN_FEATURE_STEREO.as_ptr(),
    std::ptr::null(),
]);

static DESCRIPTOR: clap_plugin_descriptor = clap_plugin_descriptor {
    clap_version: CLAP_VERSION,
    id: PLUGIN_ID.as_ptr(),
    name: c"Circuit Synth".as_ptr(),
    vendor: c"avTools".as_ptr(),
    url: c"".as_ptr(),
    manual_url: c"".as_ptr(),
    support_url: c"".as_ptr(),
    version: c"0.1.0".as_ptr(),
    description: c"Circuit-modelled oscillators into analog-style filters".as_ptr(),
    features: FEATURES.0.as_ptr(),
};

pub struct Plugin {
    clap: clap_plugin,
    host: *const clap_host,
    pub(crate) shared: Arc<Shared>,
    /// Built on activation, when the sample rate is known.
    engine: Option<Engine>,
    /// Set if the engine ever panicked: the plugin then stays silent.
    broken: bool,
    #[cfg(feature = "gui")]
    pub(crate) gui: gui::Gui,
}

impl Plugin {
    unsafe fn from<'a>(plugin: *const clap_plugin) -> &'a mut Plugin {
        &mut *((*plugin).plugin_data as *mut Plugin)
    }

    fn value(&self, id: usize) -> f64 {
        self.shared.value(id)
    }

    fn store(&self, id: usize, value: f64) -> f64 {
        self.shared.store(id, value)
    }

    /// Tells the host that every parameter may have changed. Main thread only.
    unsafe fn rescan(&self) {
        let host = self.host;
        if let Some(get) = (*host).get_extension {
            let ext = get(host, CLAP_EXT_PARAMS.as_ptr()) as *const clap_host_params;
            if !ext.is_null() {
                if let Some(rescan) = (*ext).rescan {
                    rescan(host, CLAP_PARAM_RESCAN_VALUES);
                }
            }
        }
    }

    /// Takes on a preset's values, from the main thread, and tells the host.
    pub(crate) unsafe fn apply(&self, preset: &Preset) {
        self.shared.load(preset);
        self.rescan();
    }

    /// Passes the editor's edits on to the host as events.
    unsafe fn report_edits(&self, out: *const clap_output_events) {
        while let Some(edit) = self.shared.pop() {
            if out.is_null() {
                continue;
            }
            let Some(push) = (*out).try_push else { continue };
            let header = |kind: u16, size: usize| clap_event_header { size: size as u32, time: 0, space_id: CLAP_CORE_EVENT_SPACE_ID, type_: kind, flags: 0 };
            match edit {
                Edit::Begin(id) | Edit::End(id) => {
                    let kind = if matches!(edit, Edit::Begin(_)) { CLAP_EVENT_PARAM_GESTURE_BEGIN } else { CLAP_EVENT_PARAM_GESTURE_END };
                    let ev = clap_event_param_gesture { header: header(kind, std::mem::size_of::<clap_event_param_gesture>()), param_id: id };
                    push(out, &ev.header);
                }
                Edit::Value(id, value) => {
                    let ev = clap_event_param_value {
                        header: header(CLAP_EVENT_PARAM_VALUE, std::mem::size_of::<clap_event_param_value>()),
                        param_id: id,
                        cookie: std::ptr::null_mut(),
                        note_id: -1,
                        port_index: -1,
                        channel: -1,
                        key: -1,
                        value,
                    };
                    push(out, &ev.header);
                }
            }
        }
    }

    /// One event from the host, on the audio thread.
    unsafe fn handle(&mut self, header: *const clap_event_header) {
        let h = &*header;
        if h.space_id != CLAP_CORE_EVENT_SPACE_ID {
            return;
        }
        match h.type_ {
            CLAP_EVENT_PARAM_VALUE => {
                let ev = &*(header as *const clap_event_param_value);
                let id = ev.param_id as usize;
                if id < params::COUNT {
                    let v = self.store(id, ev.value);
                    self.shared.touched();
                    if let Some(engine) = self.engine.as_mut() {
                        engine.set_param(id as u32, v);
                    }
                }
            }
            CLAP_EVENT_PARAM_MOD => {
                // Modulation is added to a parameter without changing its
                // value: for all notes, or for the notes the event names.
                let ev = &*(header as *const clap_event_param_mod);
                if let Some(engine) = self.engine.as_mut() {
                    engine.modulate(ev.param_id, ev.amount, Note { id: ev.note_id, channel: ev.channel, key: ev.key });
                }
            }
            CLAP_EVENT_NOTE_ON | CLAP_EVENT_NOTE_OFF | CLAP_EVENT_NOTE_CHOKE => {
                let ev = &*(header as *const clap_event_note);
                let Some(engine) = self.engine.as_mut() else { return };
                let note = Note { id: ev.note_id, channel: ev.channel, key: ev.key };
                match h.type_ {
                    CLAP_EVENT_NOTE_ON if (0..=127).contains(&ev.key) => engine.note_on_as(ev.key as u8, ev.velocity, ev.note_id, ev.channel.max(0)),
                    CLAP_EVENT_NOTE_ON => {}
                    CLAP_EVENT_NOTE_OFF => engine.note_off_for(note),
                    _ => engine.choke(note),
                }
            }
            CLAP_EVENT_NOTE_EXPRESSION => {
                let ev = &*(header as *const clap_event_note_expression);
                let what = match ev.expression_id {
                    CLAP_NOTE_EXPRESSION_TUNING => Expression::Tuning,
                    CLAP_NOTE_EXPRESSION_VOLUME => Expression::Volume,
                    CLAP_NOTE_EXPRESSION_EXPRESSION => Expression::Expression,
                    CLAP_NOTE_EXPRESSION_PAN => Expression::Pan,
                    CLAP_NOTE_EXPRESSION_PRESSURE => Expression::Pressure,
                    CLAP_NOTE_EXPRESSION_BRIGHTNESS => Expression::Brightness,
                    _ => return,
                };
                if let Some(engine) = self.engine.as_mut() {
                    engine.express(what, ev.value, Note { id: ev.note_id, channel: ev.channel, key: ev.key });
                }
            }
            CLAP_EVENT_MIDI => {
                let ev = &*(header as *const clap_event_midi);
                let Some(engine) = self.engine.as_mut() else { return };
                let [status, a, b] = ev.data;
                let channel = (status & 0x0F) as i16;
                match status & 0xF0 {
                    0x90 if b > 0 => engine.note_on_as(a & 0x7F, b as f64 / 127.0, -1, channel),
                    0x90 | 0x80 => engine.note_off_for(Note { id: -1, channel, key: (a & 0x7F) as i16 }),
                    0xE0 => engine.pitch_bend((((b as i32) << 7 | a as i32) - 8192) as f64 / 8192.0),
                    0xD0 => engine.pressure(a as f64 / 127.0),
                    0xB0 => match a {
                        1 => engine.mod_wheel(b as f64 / 127.0),
                        64 => engine.sustain_pedal(b >= 64),
                        120 => engine.reset(),
                        123 => engine.all_notes_off(),
                        _ => {}
                    },
                    _ => {}
                }
            }
            _ => {}
        }
    }

    unsafe fn handle_all(&mut self, events: *const clap_input_events) {
        if events.is_null() {
            return;
        }
        let (Some(size), Some(get)) = ((*events).size, (*events).get) else { return };
        for i in 0..size(events) {
            let header = get(events, i);
            if !header.is_null() {
                self.handle(header);
            }
        }
    }

    /// Copies the shared table into the engine if the main thread changed it.
    fn catch_up(&mut self) {
        if self.shared.changed.swap(false, Ordering::AcqRel) {
            if let Some(engine) = self.engine.as_mut() {
                for id in 0..params::COUNT {
                    engine.set_param(id as u32, self.shared.value(id));
                }
            }
        }
    }

    unsafe fn process(&mut self, process: *const clap_process) -> clap_process_status {
        let p = &*process;
        let frames = p.frames_count as usize;
        self.report_edits(p.out_events);
        if p.audio_outputs_count < 1 || p.audio_outputs.is_null() {
            self.handle_all(p.in_events);
            return CLAP_PROCESS_CONTINUE;
        }
        let out = &*p.audio_outputs;
        if out.data32.is_null() || out.channel_count < 1 {
            return CLAP_PROCESS_ERROR;
        }
        let left = std::slice::from_raw_parts_mut(*out.data32, frames);
        // A mono output gets the left side; the right goes to scratch.
        let mut spare = [0.0f32; 64];
        let stereo = out.channel_count >= 2;
        let right_ptr = if stereo { *out.data32.add(1) } else { std::ptr::null_mut() };
        if self.broken || self.engine.is_none() {
            left.fill(0.0);
            if stereo {
                std::slice::from_raw_parts_mut(right_ptr, frames).fill(0.0);
            }
            return CLAP_PROCESS_SLEEP;
        }
        self.catch_up();

        // Render up to each event's time, then apply it.
        let events = p.in_events;
        let count = if events.is_null() { 0 } else { (*events).size.map_or(0, |size| size(events)) };
        let mut next = 0u32;
        let mut at = 0usize;
        while at < frames {
            let mut until = frames;
            while next < count {
                let header = (*events).get.unwrap()(events, next);
                if header.is_null() {
                    next += 1;
                    continue;
                }
                let time = ((*header).time as usize).min(frames);
                if time > at {
                    until = time;
                    break;
                }
                self.handle(header);
                next += 1;
            }
            let engine = self.engine.as_mut().unwrap();
            if stereo {
                let right = std::slice::from_raw_parts_mut(right_ptr, frames);
                engine.process(&mut left[at..until], &mut right[at..until]);
            } else {
                let mut done = at;
                while done < until {
                    let n = (until - done).min(spare.len());
                    engine.process(&mut left[done..done + n], &mut spare[..n]);
                    done += n;
                }
            }
            at = until;
        }
        // Events timed at the very end of the block.
        while next < count {
            let header = (*events).get.unwrap()(events, next);
            if !header.is_null() {
                self.handle(header);
            }
            next += 1;
        }
        // Tell the host which notes are over, so that it can stop sending
        // modulation for them.
        let out_events = p.out_events;
        let time = (frames as u32).saturating_sub(1);
        self.engine.as_mut().unwrap().take_ended(|note| {
            if out_events.is_null() {
                return;
            }
            let Some(push) = (*out_events).try_push else { return };
            let ev = clap_event_note {
                header: clap_event_header { size: std::mem::size_of::<clap_event_note>() as u32, time, space_id: CLAP_CORE_EVENT_SPACE_ID, type_: CLAP_EVENT_NOTE_END, flags: 0 },
                note_id: note.id,
                port_index: 0,
                channel: note.channel,
                key: note.key,
                velocity: 0.0,
            };
            push(out_events, &ev.header);
        });
        let sounding = self.engine.as_ref().unwrap().active_voices();
        self.shared.set_sounding(sounding as u32);
        if sounding == 0 {
            CLAP_PROCESS_SLEEP
        } else {
            CLAP_PROCESS_CONTINUE
        }
    }
}

// ---------------------------------------------------------------- plugin

unsafe extern "C" fn plugin_init(_plugin: *const clap_plugin) -> bool {
    true
}

unsafe extern "C" fn plugin_destroy(plugin: *const clap_plugin) {
    drop(Box::from_raw((*plugin).plugin_data as *mut Plugin));
}

unsafe extern "C" fn plugin_activate(plugin: *const clap_plugin, sample_rate: f64, _min: u32, _max: u32) -> bool {
    let this = Plugin::from(plugin);
    let built = std::panic::catch_unwind(|| Engine::new(sample_rate, MAX_VOICES));
    match built {
        Ok(engine) => {
            this.engine = Some(engine);
            this.broken = false;
            this.shared.changed.store(true, Ordering::Release);
            true
        }
        Err(_) => false,
    }
}

unsafe extern "C" fn plugin_deactivate(plugin: *const clap_plugin) {
    Plugin::from(plugin).engine = None;
}

unsafe extern "C" fn plugin_start_processing(_plugin: *const clap_plugin) -> bool {
    true
}

unsafe extern "C" fn plugin_stop_processing(_plugin: *const clap_plugin) {}

unsafe extern "C" fn plugin_reset(plugin: *const clap_plugin) {
    if let Some(engine) = Plugin::from(plugin).engine.as_mut() {
        engine.reset();
    }
}

unsafe extern "C" fn plugin_process(plugin: *const clap_plugin, process: *const clap_process) -> clap_process_status {
    let this = Plugin::from(plugin);
    let result = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| this.process(process)));
    match result {
        Ok(status) => status,
        Err(_) => {
            // Never take the host down: go quiet and stay quiet.
            Plugin::from(plugin).broken = true;
            CLAP_PROCESS_ERROR
        }
    }
}

unsafe extern "C" fn plugin_get_extension(_plugin: *const clap_plugin, id: *const c_char) -> *const c_void {
    if id.is_null() {
        return std::ptr::null();
    }
    let id = CStr::from_ptr(id);
    if id == CLAP_EXT_AUDIO_PORTS {
        &AUDIO_PORTS as *const _ as *const c_void
    } else if id == CLAP_EXT_NOTE_PORTS {
        &NOTE_PORTS as *const _ as *const c_void
    } else if id == CLAP_EXT_PARAMS {
        &PARAMS_EXT as *const _ as *const c_void
    } else if id == CLAP_EXT_STATE {
        &STATE as *const _ as *const c_void
    } else if id == clap_sys::ext::voice_info::CLAP_EXT_VOICE_INFO {
        &VOICE_INFO as *const _ as *const c_void
    } else if id == CLAP_EXT_LATENCY {
        &LATENCY as *const _ as *const c_void
    } else if id == CLAP_EXT_PRESET_LOAD || id == CLAP_EXT_PRESET_LOAD_COMPAT {
        &presets::PRESET_LOAD as *const _ as *const c_void
    } else if cfg!(feature = "gui") && id == clap_sys::ext::gui::CLAP_EXT_GUI {
        #[cfg(feature = "gui")]
        return &gui::GUI as *const _ as *const c_void;
        #[cfg(not(feature = "gui"))]
        std::ptr::null()
    } else {
        std::ptr::null()
    }
}

unsafe extern "C" fn plugin_on_main_thread(plugin: *const clap_plugin) {
    // The editor asked for something only the main thread may do.
    let this = Plugin::from(plugin);
    #[cfg(feature = "gui")]
    this.gui.on_main_thread();
    if this.shared.want_rescan.swap(false, Ordering::AcqRel) {
        this.rescan();
    }
    if this.shared.want_flush.swap(false, Ordering::AcqRel) {
        let host = this.host;
        if let Some(get) = (*host).get_extension {
            let ext = get(host, CLAP_EXT_PARAMS.as_ptr()) as *const clap_host_params;
            if !ext.is_null() {
                if let Some(request) = (*ext).request_flush {
                    request(host);
                }
            }
        }
    }
}

// ----------------------------------------------------------------- ports

fn copy_name(dest: &mut [c_char], text: &str) {
    let n = text.len().min(dest.len() - 1);
    for (d, s) in dest[..n].iter_mut().zip(text.bytes()) {
        *d = s as c_char;
    }
    dest[n] = 0;
}

unsafe extern "C" fn audio_ports_count(_plugin: *const clap_plugin, is_input: bool) -> u32 {
    if is_input {
        0
    } else {
        1
    }
}

unsafe extern "C" fn audio_ports_get(_plugin: *const clap_plugin, index: u32, is_input: bool, info: *mut clap_audio_port_info) -> bool {
    if is_input || index != 0 || info.is_null() {
        return false;
    }
    let info = &mut *info;
    info.id = 0;
    copy_name(&mut info.name, "Output");
    info.flags = CLAP_AUDIO_PORT_IS_MAIN;
    info.channel_count = 2;
    info.port_type = CLAP_PORT_STEREO.as_ptr();
    info.in_place_pair = clap_sys::id::CLAP_INVALID_ID;
    true
}

static AUDIO_PORTS: clap_plugin_audio_ports = clap_plugin_audio_ports { count: Some(audio_ports_count), get: Some(audio_ports_get) };

unsafe extern "C" fn note_ports_count(_plugin: *const clap_plugin, is_input: bool) -> u32 {
    if is_input {
        1
    } else {
        0
    }
}

unsafe extern "C" fn note_ports_get(_plugin: *const clap_plugin, index: u32, is_input: bool, info: *mut clap_note_port_info) -> bool {
    if !is_input || index != 0 || info.is_null() {
        return false;
    }
    let info = &mut *info;
    info.id = 0;
    info.supported_dialects = CLAP_NOTE_DIALECT_CLAP | CLAP_NOTE_DIALECT_MIDI;
    info.preferred_dialect = CLAP_NOTE_DIALECT_CLAP;
    copy_name(&mut info.name, "Notes");
    true
}

static NOTE_PORTS: clap_plugin_note_ports = clap_plugin_note_ports { count: Some(note_ports_count), get: Some(note_ports_get) };

// ---------------------------------------------------------------- params

unsafe extern "C" fn params_count(_plugin: *const clap_plugin) -> u32 {
    params::COUNT as u32
}

unsafe extern "C" fn params_get_info(_plugin: *const clap_plugin, index: u32, info: *mut clap_param_info) -> bool {
    let Some(p) = PARAMS.get(index as usize) else { return false };
    if info.is_null() {
        return false;
    }
    let info = &mut *info;
    info.id = p.id;
    info.flags = CLAP_PARAM_IS_AUTOMATABLE;
    // Anything that is not stepped can be modulated for all notes; what
    // each voice works out for itself, for one note at a time as well.
    if params::modulatable(p.id) {
        info.flags |= CLAP_PARAM_IS_MODULATABLE;
    }
    if params::per_note_slot(p.id).is_some() {
        info.flags |= CLAP_PARAM_IS_MODULATABLE_PER_NOTE_ID | CLAP_PARAM_IS_MODULATABLE_PER_KEY | CLAP_PARAM_IS_MODULATABLE_PER_CHANNEL;
    }
    if p.stepped() {
        info.flags |= CLAP_PARAM_IS_STEPPED;
    }
    if matches!(p.unit, Unit::Choice(_)) {
        info.flags |= CLAP_PARAM_IS_ENUM;
    }
    info.cookie = std::ptr::null_mut();
    copy_name(&mut info.name, p.name);
    copy_name(&mut info.module, p.group);
    info.min_value = p.min;
    info.max_value = p.max;
    info.default_value = p.default;
    true
}

unsafe extern "C" fn params_get_value(plugin: *const clap_plugin, id: u32, out: *mut f64) -> bool {
    if id as usize >= params::COUNT || out.is_null() {
        return false;
    }
    *out = Plugin::from(plugin).value(id as usize);
    true
}

/// The names a wave or mode parameter goes by, given the model or filter
/// type its neighbour is set to.
fn dependent_names(this: &Plugin, id: u32) -> Option<&'static [&'static str]> {
    let model = |m: u32| this.value(m as usize) as usize;
    match id {
        params::A_WAVE => Some(params::OSC_WAVES[model(params::A_MODEL).min(4)]),
        params::B_WAVE => Some(params::OSC_WAVES[model(params::B_MODEL).min(4)]),
        _ => None,
    }
}

unsafe extern "C" fn params_value_to_text(plugin: *const clap_plugin, id: u32, value: f64, out: *mut c_char, capacity: u32) -> bool {
    let Some(p) = PARAMS.get(id as usize) else { return false };
    if out.is_null() || capacity == 0 {
        return false;
    }
    let this = Plugin::from(plugin);
    let index = value.round().max(0.0) as usize;
    let text = if let Some(names) = dependent_names(this, id) {
        names[index.min(names.len() - 1)].to_string()
    } else if id == params::F1_MODE {
        params::filter_mode_name(this.value(params::F1_TYPE as usize) as usize, index).to_string()
    } else if id == params::F2_MODE {
        params::filter_mode_name(this.value(params::F2_TYPE as usize) as usize, index).to_string()
    } else {
        p.text(value)
    };
    copy_name(std::slice::from_raw_parts_mut(out, capacity as usize), &text);
    true
}

unsafe extern "C" fn params_text_to_value(plugin: *const clap_plugin, id: u32, text: *const c_char, out: *mut f64) -> bool {
    let Some(p) = PARAMS.get(id as usize) else { return false };
    if text.is_null() || out.is_null() {
        return false;
    }
    let Ok(text) = CStr::from_ptr(text).to_str() else { return false };
    let this = Plugin::from(plugin);
    let kind = match id {
        params::F1_MODE => Some(this.value(params::F1_TYPE as usize) as usize),
        params::F2_MODE => Some(this.value(params::F2_TYPE as usize) as usize),
        _ => None,
    };
    let named = if let Some(names) = dependent_names(this, id) {
        names.iter().position(|n| n.eq_ignore_ascii_case(text.trim()))
    } else if let Some(kind) = kind {
        (0..8).find(|&m| params::filter_mode_name(kind, m).eq_ignore_ascii_case(text.trim()))
    } else {
        None
    };
    match named.map(|i| i as f64).or_else(|| p.parse(text)) {
        Some(value) => {
            *out = value;
            true
        }
        None => false,
    }
}

unsafe extern "C" fn params_flush(plugin: *const clap_plugin, events: *const clap_input_events, out: *const clap_output_events) {
    // May come from either thread, so it touches only the shared table;
    // the audio thread picks the values up at its next block.
    let this = Plugin::from(plugin);
    this.report_edits(out);
    if events.is_null() {
        return;
    }
    let (Some(size), Some(get)) = ((*events).size, (*events).get) else { return };
    for i in 0..size(events) {
        let header = get(events, i);
        if header.is_null() || (*header).space_id != CLAP_CORE_EVENT_SPACE_ID || (*header).type_ != CLAP_EVENT_PARAM_VALUE {
            continue;
        }
        let ev = &*(header as *const clap_event_param_value);
        if (ev.param_id as usize) < params::COUNT {
            this.store(ev.param_id as usize, ev.value);
            this.shared.changed.store(true, Ordering::Release);
            this.shared.touched();
        }
    }
}

static PARAMS_EXT: clap_plugin_params = clap_plugin_params {
    count: Some(params_count),
    get_info: Some(params_get_info),
    get_value: Some(params_get_value),
    value_to_text: Some(params_value_to_text),
    text_to_value: Some(params_text_to_value),
    flush: Some(params_flush),
};

// ----------------------------------------------------------------- state

unsafe extern "C" fn state_save(plugin: *const clap_plugin, stream: *const clap_ostream) -> bool {
    let this = Plugin::from(plugin);
    let name = this.shared.preset_name.lock().unwrap().clone();
    let text = this.shared.preset(&name).to_text();
    let Some(write) = (*stream).write else { return false };
    let bytes = text.as_bytes();
    let mut done = 0;
    while done < bytes.len() {
        let n = write(stream, bytes[done..].as_ptr() as *const c_void, (bytes.len() - done) as u64);
        if n <= 0 {
            return false;
        }
        done += n as usize;
    }
    true
}

unsafe extern "C" fn state_load(plugin: *const clap_plugin, stream: *const clap_istream) -> bool {
    let Some(read) = (*stream).read else { return false };
    let mut bytes = Vec::new();
    let mut chunk = [0u8; 4096];
    loop {
        let n = read(stream, chunk.as_mut_ptr() as *mut c_void, chunk.len() as u64);
        if n < 0 {
            return false;
        }
        if n == 0 {
            break;
        }
        bytes.extend_from_slice(&chunk[..n as usize]);
        if bytes.len() > 1 << 20 {
            return false;
        }
    }
    let Ok(text) = std::str::from_utf8(&bytes) else { return false };
    match Preset::from_text(text) {
        Ok(preset) => {
            Plugin::from(plugin).apply(&preset);
            true
        }
        Err(_) => false,
    }
}

static STATE: clap_plugin_state = clap_plugin_state { save: Some(state_save), load: Some(state_load) };

unsafe extern "C" fn latency_get(plugin: *const clap_plugin) -> u32 {
    // The same at any sample rate: it is a count of samples.
    Plugin::from(plugin).engine.as_ref().map_or(55, |e| e.latency() as u32)
}

static LATENCY: clap_plugin_latency = clap_plugin_latency { get: Some(latency_get) };

/// How many notes can sound at once, for a host that modulates each
/// voice: it keeps a note's modulation going until told the note is over.
/// A note played again on its key takes over the voice already there, so
/// overlapping notes on one key are not claimed.
unsafe extern "C" fn voice_info_get(_plugin: *const clap_plugin, info: *mut clap_sys::ext::voice_info::clap_voice_info) -> bool {
    if info.is_null() {
        return false;
    }
    *info = clap_sys::ext::voice_info::clap_voice_info { voice_count: MAX_VOICES as u32, voice_capacity: MAX_VOICES as u32, flags: 0 };
    true
}

static VOICE_INFO: clap_sys::ext::voice_info::clap_plugin_voice_info = clap_sys::ext::voice_info::clap_plugin_voice_info { get: Some(voice_info_get) };

// --------------------------------------------------------------- factory

unsafe extern "C" fn factory_count(_factory: *const clap_plugin_factory) -> u32 {
    1
}

unsafe extern "C" fn factory_descriptor(_factory: *const clap_plugin_factory, index: u32) -> *const clap_plugin_descriptor {
    if index == 0 {
        &DESCRIPTOR
    } else {
        std::ptr::null()
    }
}

unsafe extern "C" fn factory_create(_factory: *const clap_plugin_factory, host: *const clap_host, id: *const c_char) -> *const clap_plugin {
    if host.is_null() || id.is_null() || CStr::from_ptr(id) != PLUGIN_ID {
        return std::ptr::null();
    }
    #[cfg(feature = "gui")]
    let (gui, wake) = gui::Gui::new();
    #[cfg(not(feature = "gui"))]
    let wake: Box<dyn Fn() + Send + Sync> = Box::new(|| {});
    let plugin = Box::new(Plugin {
        clap: clap_plugin {
            desc: &DESCRIPTOR,
            plugin_data: std::ptr::null_mut(),
            init: Some(plugin_init),
            destroy: Some(plugin_destroy),
            activate: Some(plugin_activate),
            deactivate: Some(plugin_deactivate),
            start_processing: Some(plugin_start_processing),
            stop_processing: Some(plugin_stop_processing),
            reset: Some(plugin_reset),
            process: Some(plugin_process),
            get_extension: Some(plugin_get_extension),
            on_main_thread: Some(plugin_on_main_thread),
        },
        host,
        shared: Arc::new(Shared::new(host, wake)),
        engine: None,
        broken: false,
        #[cfg(feature = "gui")]
        gui,
    });
    let raw = Box::into_raw(plugin);
    (*raw).clap.plugin_data = raw as *mut c_void;
    &(*raw).clap
}

static FACTORY: clap_plugin_factory = clap_plugin_factory {
    get_plugin_count: Some(factory_count),
    get_plugin_descriptor: Some(factory_descriptor),
    create_plugin: Some(factory_create),
};

unsafe extern "C" fn entry_init(_path: *const c_char) -> bool {
    true
}

unsafe extern "C" fn entry_deinit() {}

unsafe extern "C" fn entry_get_factory(id: *const c_char) -> *const c_void {
    if id.is_null() {
        return std::ptr::null();
    }
    let id = CStr::from_ptr(id);
    if id == CLAP_PLUGIN_FACTORY_ID {
        &FACTORY as *const _ as *const c_void
    } else if id == CLAP_PRESET_DISCOVERY_FACTORY_ID || id == CLAP_PRESET_DISCOVERY_FACTORY_ID_COMPAT {
        &presets::DISCOVERY as *const _ as *const c_void
    } else {
        std::ptr::null()
    }
}

#[no_mangle]
#[allow(non_upper_case_globals)]
pub static clap_entry: clap_plugin_entry = clap_plugin_entry {
    clap_version: CLAP_VERSION,
    init: Some(entry_init),
    deinit: Some(entry_deinit),
    get_factory: Some(entry_get_factory),
};
