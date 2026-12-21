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
struct EventList(Vec<clap_event_note>);

unsafe extern "C" fn events_size(list: *const clap_input_events) -> u32 {
    let list = &*((*list).ctx as *const EventList);
    list.0.len() as u32
}
unsafe extern "C" fn events_get(list: *const clap_input_events, index: u32) -> *const clap_event_header {
    let list = &*((*list).ctx as *const EventList);
    &list.0[index as usize].header
}
unsafe extern "C" fn events_push(_list: *const clap_output_events, _event: *const clap_event_header) -> bool {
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

fn note(kind: u16, key: i16, time: u32) -> clap_event_note {
    clap_event_note {
        header: clap_event_header { size: std::mem::size_of::<clap_event_note>() as u32, time, space_id: CLAP_CORE_EVENT_SPACE_ID, type_: kind, flags: 0 },
        note_id: -1,
        port_index: 0,
        channel: 0,
        key,
        velocity: 0.8,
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
        let mut run = |events: Vec<clap_event_note>, blocks: usize| -> (f32, f64, f64, i32) {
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

        p.stop_processing.unwrap()(plugin);
        p.deactivate.unwrap()(plugin);
        p.destroy.unwrap()(plugin);
        entry.deinit.unwrap()();
        println!("ok");
    }
}
