//! A minimal CLAP host for checking the built plugin without a DAW: loads
//! it, lists its parameters, plays a chord through each factory preset,
//! and saves and reloads its state.
//!
//! ./build.sh && cargo run --release --example smoke -- "target/bundle/Circuit Synth.clap"
//!
//! (On macOS pass the binary inside the bundle: .../Contents/MacOS/Circuit Synth.)

use clap_sys::entry::clap_plugin_entry;
use clap_sys::events::*;
use clap_sys::ext::params::*;
use clap_sys::ext::preset_load::*;
use clap_sys::ext::state::*;
use clap_sys::audio_buffer::clap_audio_buffer;
use clap_sys::factory::plugin_factory::*;
use clap_sys::factory::preset_discovery::CLAP_PRESET_DISCOVERY_LOCATION_PLUGIN;
use clap_sys::host::clap_host;
use clap_sys::plugin::clap_plugin;
use clap_sys::process::*;
use clap_sys::stream::*;
use clap_sys::version::CLAP_VERSION;
use std::ffi::{c_char, c_void, CStr, CString};
use std::time::Instant;

unsafe extern "C" fn host_get_extension(_host: *const clap_host, _id: *const c_char) -> *const c_void {
    std::ptr::null()
}
unsafe extern "C" fn host_request(_host: *const clap_host) {}

/// Events for one block.
struct EventList(Vec<AnyEvent>);

unsafe extern "C" fn events_size(list: *const clap_input_events) -> u32 {
    let list = &*((*list).ctx as *const EventList);
    list.0.len() as u32
}
unsafe extern "C" fn events_get(list: *const clap_input_events, index: u32) -> *const clap_event_header {
    let list = &*((*list).ctx as *const EventList);
    &list.0[index as usize].note.header
}
/// An event of either of the kinds this host sends.
#[repr(C)]
#[derive(Clone, Copy)]
union AnyEvent {
    note: clap_event_note,
    modulation: clap_event_param_mod,
}

/// The names of the notes the plugin has said are over.
static ENDED: std::sync::Mutex<Vec<i32>> = std::sync::Mutex::new(Vec::new());

/// Counts what the plugin sends back: gesture begins, values, gesture ends.
static SENT: [std::sync::atomic::AtomicU32; 3] = [const { std::sync::atomic::AtomicU32::new(0) }; 3];

unsafe extern "C" fn events_push(_list: *const clap_output_events, event: *const clap_event_header) -> bool {
    let slot = match (*event).type_ {
        CLAP_EVENT_PARAM_GESTURE_BEGIN => 0,
        CLAP_EVENT_PARAM_VALUE => 1,
        CLAP_EVENT_PARAM_GESTURE_END => 2,
        CLAP_EVENT_NOTE_END => {
            ENDED.lock().unwrap().push((*(event as *const clap_event_note)).note_id);
            return true;
        }
        _ => return true,
    };
    SENT[slot].fetch_add(1, std::sync::atomic::Ordering::Relaxed);
    true
}

unsafe extern "C" fn stream_write(stream: *const clap_ostream, buffer: *const c_void, size: u64) -> i64 {
    let bytes = &mut *((*stream).ctx as *mut Vec<u8>);
    // In pieces, as a host is allowed to.
    let n = size.min(100) as usize;
    bytes.extend_from_slice(std::slice::from_raw_parts(buffer as *const u8, n));
    n as i64
}
unsafe extern "C" fn stream_read(stream: *const clap_istream, buffer: *mut c_void, size: u64) -> i64 {
    let (bytes, at) = &mut *((*stream).ctx as *mut (Vec<u8>, usize));
    let n = (size as usize).min(bytes.len() - *at).min(100);
    std::ptr::copy_nonoverlapping(bytes[*at..].as_ptr(), buffer as *mut u8, n);
    *at += n;
    n as i64
}

fn note(kind: u16, key: i16, time: u32) -> AnyEvent {
    named_note(kind, key, time, -1)
}

/// A note event with the host's name for the note.
fn named_note(kind: u16, key: i16, time: u32, note_id: i32) -> AnyEvent {
    AnyEvent {
        note: clap_event_note {
            header: clap_event_header { size: std::mem::size_of::<clap_event_note>() as u32, time, space_id: CLAP_CORE_EVENT_SPACE_ID, type_: kind, flags: 0 },
            note_id,
            port_index: 0,
            channel: 0,
            key,
            velocity: 0.8,
        },
    }
}

/// A modulation of one parameter, for one note or (with -1) for all.
fn modulation(param_id: u32, amount: f64, note_id: i32) -> AnyEvent {
    AnyEvent {
        modulation: clap_event_param_mod {
            header: clap_event_header { size: std::mem::size_of::<clap_event_param_mod>() as u32, time: 0, space_id: CLAP_CORE_EVENT_SPACE_ID, type_: CLAP_EVENT_PARAM_MOD, flags: 0 },
            param_id,
            cookie: std::ptr::null_mut(),
            note_id,
            port_index: -1,
            channel: -1,
            key: -1,
            amount,
        },
    }
}

fn main() {
    let path = std::env::args().nth(1).expect("path to the plugin's binary");
    unsafe {
        let library = libloading::Library::new(&path).expect("load the plugin");
        let entry: &clap_plugin_entry = &**library.get::<*const clap_plugin_entry>(b"clap_entry\0").expect("clap_entry");
        let c_path = CString::new(path.clone()).unwrap();
        assert!(entry.init.unwrap()(c_path.as_ptr()));
        let factory = &*(entry.get_factory.unwrap()(CLAP_PLUGIN_FACTORY_ID.as_ptr()) as *const clap_plugin_factory);
        assert_eq!(factory.get_plugin_count.unwrap()(factory), 1);
        let descriptor = &*factory.get_plugin_descriptor.unwrap()(factory, 0);
        println!("plugin: {} ({})", CStr::from_ptr(descriptor.name).to_str().unwrap(), CStr::from_ptr(descriptor.id).to_str().unwrap());

        let host = clap_host {
            clap_version: CLAP_VERSION,
            host_data: std::ptr::null_mut(),
            name: c"smoke".as_ptr(),
            vendor: c"".as_ptr(),
            url: c"".as_ptr(),
            version: c"0".as_ptr(),
            get_extension: Some(host_get_extension),
            request_restart: Some(host_request),
            request_process: Some(host_request),
            request_callback: Some(host_request),
        };
        let plugin = factory.create_plugin.unwrap()(factory, &host, descriptor.id);
        assert!(!plugin.is_null());
        let p: &clap_plugin = &*plugin;
        assert!(p.init.unwrap()(plugin));

        let params = &*(p.get_extension.unwrap()(plugin, CLAP_EXT_PARAMS.as_ptr()) as *const clap_plugin_params);
        let count = params.count.unwrap()(plugin);
        println!("{count} parameters, for example:");
        for index in (0..count).step_by(7) {
            let mut info: clap_param_info = std::mem::zeroed();
            assert!(params.get_info.unwrap()(plugin, index, &mut info));
            let mut value = 0.0;
            assert!(params.get_value.unwrap()(plugin, info.id, &mut value));
            let mut text = [0 as c_char; 64];
            assert!(params.value_to_text.unwrap()(plugin, info.id, value, text.as_mut_ptr(), 64));
            println!("  {:28} = {}", CStr::from_ptr(info.name.as_ptr()).to_str().unwrap(), CStr::from_ptr(text.as_ptr()).to_str().unwrap());
        }

        let fs = 48000.0;
        let block = 256u32;
        let start = Instant::now();
        assert!(p.activate.unwrap()(plugin, fs, 1, block));
        println!("activated in {:.2} s", start.elapsed().as_secs_f64());
        assert!(p.start_processing.unwrap()(plugin));

        let preset_load = p.get_extension.unwrap()(plugin, CLAP_EXT_PRESET_LOAD.as_ptr()) as *const clap_plugin_preset_load;
        assert!(!preset_load.is_null());

        let (mut left, mut right) = (vec![0.0f32; block as usize], vec![0.0f32; block as usize]);
        let mut channels = [left.as_mut_ptr(), right.as_mut_ptr()];
        let mut output = clap_audio_buffer { data32: channels.as_mut_ptr(), data64: std::ptr::null_mut(), channel_count: 2, latency: 0, constant_mask: 0 };
        let out_events = clap_output_events { ctx: std::ptr::null_mut(), try_push: Some(events_push) };
        let mut steady = 0i64;
        let mut run = |events: Vec<AnyEvent>, blocks: usize| -> (f32, f64, f64, i32) {
            let mut list = EventList(events);
            let (mut peak, mut total, mut worst, mut status) = (0.0f32, 0.0f64, 0.0f64, 0);
            for b in 0..blocks {
                if b == 1 {
                    list.0.clear();
                }
                let in_events = clap_input_events { ctx: &mut list as *mut _ as *mut c_void, size: Some(events_size), get: Some(events_get) };
                let process = clap_process {
                    steady_time: steady,
                    frames_count: block,
                    transport: std::ptr::null(),
                    audio_inputs: std::ptr::null(),
                    audio_outputs: &mut output,
                    audio_inputs_count: 0,
                    audio_outputs_count: 1,
                    in_events: &in_events,
                    out_events: &out_events,
                };
                let t = Instant::now();
                status = p.process.unwrap()(plugin, &process);
                let took = t.elapsed().as_secs_f64();
                total += took;
                worst = worst.max(took);
                steady += block as i64;
                for i in 0..block as usize {
                    let (l, r) = (*channels[0].add(i), *channels[1].add(i));
                    assert!(l.is_finite() && r.is_finite());
                    peak = peak.max(l.abs()).max(r.abs());
                }
            }
            let lasts = blocks as f64 * block as f64 / fs;
            (peak, 100.0 * total / lasts, 100.0 * worst / (block as f64 / fs), status)
        };

        let chord = [48i16, 55, 60, 64];
        for preset in ["Init", "Mini Bass", "Juno Strings", "Acid Line", "Sync Lead", "West Coast Pluck", "Folded Pad", "MS Scream", "Sub Organ"] {
            let key = CString::new(preset).unwrap();
            assert!((*preset_load).from_location.unwrap()(plugin, CLAP_PRESET_DISCOVERY_LOCATION_PLUGIN, std::ptr::null(), key.as_ptr()), "{preset}");
            // Notes spread through the first block, to exercise the splitting.
            let on: Vec<_> = chord.iter().enumerate().map(|(i, &k)| note(CLAP_EVENT_NOTE_ON, k, 37 * i as u32)).collect();
            let (peak, mean, worst, _) = run(on, 150);
            let off: Vec<_> = chord.iter().map(|&k| note(CLAP_EVENT_NOTE_OFF, k, 0)).collect();
            run(off, 1);
            // Until the plugin says it has gone quiet.
            let mut tail = 0;
            while run(Vec::new(), 1).3 != CLAP_PROCESS_SLEEP && tail < 4000 {
                tail += 1;
            }
            println!("{preset:17}: peak {peak:.2}, {mean:5.1} % of a core for a four-note chord (slowest block {worst:5.1} %), quiet {:.2} s after release", tail as f64 * block as f64 / fs);
            assert!(peak > 0.01 && peak < 4.0, "{preset}: peak {peak}");
            assert!(tail < 4000, "{preset} never went quiet");
        }

        // Modulation, the way a host with per-voice modulators sends it.
        {
            use circuit_synth::params as cs;
            use clap_sys::ext::voice_info::*;
            let flags = |id: u32| {
                let mut info: clap_param_info = std::mem::zeroed();
                assert!(params.get_info.unwrap()(plugin, id, &mut info));
                info.flags
            };
            assert!(flags(cs::F1_CUTOFF) & CLAP_PARAM_IS_MODULATABLE_PER_NOTE_ID != 0);
            assert!(flags(cs::AENV_ATTACK) & CLAP_PARAM_IS_MODULATABLE != 0 && flags(cs::AENV_ATTACK) & CLAP_PARAM_IS_MODULATABLE_PER_NOTE_ID == 0);
            assert!(flags(cs::A_MODEL) & CLAP_PARAM_IS_MODULATABLE == 0);
            let voices = &*(p.get_extension.unwrap()(plugin, CLAP_EXT_VOICE_INFO.as_ptr()) as *const clap_plugin_voice_info);
            let mut info = clap_voice_info { voice_count: 0, voice_capacity: 0, flags: 0 };
            assert!(voices.get.unwrap()(plugin, &mut info) && info.voice_capacity >= info.voice_count && info.voice_count > 0);

            let key = CString::new("Init").unwrap();
            assert!((*preset_load).from_location.unwrap()(plugin, CLAP_PRESET_DISCOVERY_LOCATION_PLUGIN, std::ptr::null(), key.as_ptr()));
            ENDED.lock().unwrap().clear();
            // Two named notes; one is panned hard left by its own modulation
            // and the other hard right. Then the right one is silenced.
            let sides = |channels: &[*mut f32; 2]| {
                let peak = |c: usize| (0..block as usize).map(|i| (*channels[c].add(i)).abs()).fold(0.0f32, f32::max);
                (peak(0), peak(1))
            };
            run(vec![named_note(CLAP_EVENT_NOTE_ON, 48, 0, 100), named_note(CLAP_EVENT_NOTE_ON, 55, 0, 101), modulation(cs::AMP1_PAN, -1.0, 100), modulation(cs::AMP1_PAN, 1.0, 101)], 40);
            let (l, r) = sides(&channels);
            println!("two notes panned apart by per-note modulation: left {l:.3}, right {r:.3}");
            assert!(l > 0.02 && r > 0.02);
            run(vec![modulation(cs::AMP1_LEVEL, -1.0, 101)], 40);
            let (l, r) = sides(&channels);
            println!("the right-hand note silenced by its own modulation: left {l:.3}, right {r:.3}");
            assert!(l > 0.02 && r < 1e-4);
            let value = |id: u32| {
                let mut v = 0.0;
                assert!(params.get_value.unwrap()(plugin, id, &mut v));
                v
            };
            assert!(value(cs::AMP1_LEVEL) == 1.0 && value(cs::AMP1_PAN) == 0.0, "modulation must not change the values");
            run(vec![named_note(CLAP_EVENT_NOTE_OFF, 48, 0, 100), named_note(CLAP_EVENT_NOTE_OFF, 55, 0, 101)], 1);
            let mut tail = 0;
            while run(Vec::new(), 1).3 != CLAP_PROCESS_SLEEP && tail < 4000 {
                tail += 1;
            }
            let mut ended = ENDED.lock().unwrap().clone();
            ended.sort();
            println!("notes the plugin said were over: {ended:?}");
            assert_eq!(ended, vec![100, 101]);
        }

        // State out and back in.
        let state = &*(p.get_extension.unwrap()(plugin, CLAP_EXT_STATE.as_ptr()) as *const clap_plugin_state);
        let mut saved: Vec<u8> = Vec::new();
        let ostream = clap_ostream { ctx: &mut saved as *mut _ as *mut c_void, write: Some(stream_write) };
        assert!(state.save.unwrap()(plugin, &ostream));
        let key = CString::new("Init").unwrap();
        assert!((*preset_load).from_location.unwrap()(plugin, CLAP_PRESET_DISCOVERY_LOCATION_PLUGIN, std::ptr::null(), key.as_ptr()));
        let mut source = (saved.clone(), 0usize);
        let istream = clap_istream { ctx: &mut source as *mut _ as *mut c_void, read: Some(stream_read) };
        assert!(state.load.unwrap()(plugin, &istream));
        let mut again: Vec<u8> = Vec::new();
        let ostream = clap_ostream { ctx: &mut again as *mut _ as *mut c_void, write: Some(stream_write) };
        assert!(state.save.unwrap()(plugin, &ostream));
        assert_eq!(saved, again);
        println!("state: {} bytes of text, the same after a round trip", saved.len());

        // With SMOKE_GUI set to an X11 window's id (the root window will do),
        // the editor is opened inside it and left up for a few seconds
        // while audio runs, to be looked at and prodded from outside.
        #[cfg(target_os = "linux")]
        if let Ok(parent) = std::env::var("SMOKE_GUI") {
            use clap_sys::ext::gui::*;
            let parent = u64::from_str_radix(parent.trim_start_matches("0x"), 16).expect("a window id in hex");
            let gui = &*(p.get_extension.unwrap()(plugin, CLAP_EXT_GUI.as_ptr()) as *const clap_plugin_gui);
            assert!(gui.is_api_supported.unwrap()(plugin, CLAP_WINDOW_API_X11.as_ptr(), false));
            assert!(gui.create.unwrap()(plugin, CLAP_WINDOW_API_X11.as_ptr(), false));
            let (mut w, mut h) = (0u32, 0u32);
            assert!(gui.get_size.unwrap()(plugin, &mut w, &mut h));
            println!("editor: {w} x {h}");
            let window = clap_window { api: CLAP_WINDOW_API_X11.as_ptr(), specific: clap_window_handle { x11: parent as _ } };
            assert!(gui.set_parent.unwrap()(plugin, &window));
            assert!(gui.show.unwrap()(plugin));
            let seconds: f64 = std::env::var("SMOKE_SECONDS").ok().and_then(|s| s.parse().ok()).unwrap_or(8.0);
            let started = Instant::now();
            let on: Vec<_> = chord.iter().map(|&k| note(CLAP_EVENT_NOTE_ON, k, 0)).collect();
            run(on, 1);
            while started.elapsed().as_secs_f64() < seconds {
                run(Vec::new(), 1);
                p.on_main_thread.unwrap()(plugin);
                std::thread::sleep(std::time::Duration::from_millis(5));
            }
            let sent: Vec<u32> = SENT.iter().map(|n| n.load(std::sync::atomic::Ordering::Relaxed)).collect();
            println!("from the editor: {} gestures begun, {} values, {} gestures ended", sent[0], sent[1], sent[2]);
            let mut value = 0.0;
            params.get_value.unwrap()(plugin, circuit_synth::params::F1_CUTOFF, &mut value);
            println!("Filter 1 Cutoff is now {value:.3}");
            assert!(gui.hide.unwrap()(plugin));
            gui.destroy.unwrap()(plugin);
            println!("editor closed");
        }

        p.stop_processing.unwrap()(plugin);
        p.deactivate.unwrap()(plugin);
        p.destroy.unwrap()(plugin);
        entry.deinit.unwrap()();
        println!("ok");
    }
}
