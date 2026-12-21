//! Presets for the host's browser: CLAP's preset discovery (what presets
//! there are) and preset load (taking one on).
//!
//! Two places are declared: the factory set, which lives inside the plugin,
//! and a folder of `.cspreset` text files for the user's own.

use crate::{Plugin, PLUGIN_ID};
use circuit_synth::presets::{Preset, EXTENSION, FACTORY};
use clap_sys::ext::preset_load::*;
use clap_sys::factory::preset_discovery::*;
use clap_sys::plugin::clap_plugin;
use clap_sys::universal_plugin_id::clap_universal_plugin_id;
use clap_sys::version::CLAP_VERSION;
use std::ffi::{c_char, c_void, CStr, CString};
use std::path::PathBuf;

const PROVIDER_ID: &CStr = c"org.avtools.circuit-synth.presets";

/// Where the user's own presets are kept.
pub(crate) fn user_folder() -> Option<PathBuf> {
    let var = |name: &str| std::env::var_os(name).filter(|v| !v.is_empty()).map(PathBuf::from);
    if cfg!(target_os = "macos") {
        Some(var("HOME")?.join("Library/Application Support/Circuit Synth/Presets"))
    } else if cfg!(target_os = "windows") {
        Some(var("APPDATA")?.join("Circuit Synth").join("Presets"))
    } else {
        let data = var("XDG_DATA_HOME").or_else(|| Some(var("HOME")?.join(".local/share")))?;
        Some(data.join("circuit-synth/presets"))
    }
}

struct Provider {
    clap: clap_preset_discovery_provider,
    indexer: *const clap_preset_discovery_indexer,
}

static PROVIDER_DESCRIPTOR: clap_preset_discovery_provider_descriptor = clap_preset_discovery_provider_descriptor {
    clap_version: CLAP_VERSION,
    id: PROVIDER_ID.as_ptr(),
    name: c"Circuit Synth presets".as_ptr(),
    vendor: c"avTools".as_ptr(),
};

unsafe extern "C" fn provider_init(provider: *const clap_preset_discovery_provider) -> bool {
    let this = &*((*provider).provider_data as *const Provider);
    let indexer = this.indexer;
    let extension = CString::new(EXTENSION).unwrap();
    if let Some(declare) = (*indexer).declare_filetype {
        let filetype = clap_preset_discovery_filetype {
            name: c"Circuit Synth preset".as_ptr(),
            description: c"A patch as text".as_ptr(),
            file_extension: extension.as_ptr(),
        };
        if !declare(indexer, &filetype) {
            return false;
        }
    }
    let Some(declare) = (*indexer).declare_location else { return false };
    let factory = clap_preset_discovery_location {
        flags: CLAP_PRESET_DISCOVERY_IS_FACTORY_CONTENT,
        name: c"Factory".as_ptr(),
        kind: CLAP_PRESET_DISCOVERY_LOCATION_PLUGIN,
        location: std::ptr::null(),
    };
    if !declare(indexer, &factory) {
        return false;
    }
    // The user's folder, made if it is not there so that there is somewhere
    // to put presets. Failing to make it is not an error: there are just no
    // user presets.
    if let Some(folder) = user_folder() {
        let _ = std::fs::create_dir_all(&folder);
        if let (true, Some(path)) = (folder.is_dir(), folder.to_str().and_then(|p| CString::new(p).ok())) {
            let user = clap_preset_discovery_location {
                flags: CLAP_PRESET_DISCOVERY_IS_USER_CONTENT,
                name: c"User".as_ptr(),
                kind: CLAP_PRESET_DISCOVERY_LOCATION_FILE,
                location: path.as_ptr(),
            };
            declare(indexer, &user);
        }
    }
    true
}

unsafe extern "C" fn provider_destroy(provider: *const clap_preset_discovery_provider) {
    drop(Box::from_raw((*provider).provider_data as *mut Provider));
}

/// Describes one preset to the host. `load_key` tells presets in one place
/// apart; a file holds one preset and needs none.
unsafe fn describe(receiver: *const clap_preset_discovery_metadata_receiver, name: &str, load_key: Option<&str>, flags: u32, kind: Option<&str>) -> bool {
    let r = &*receiver;
    let Ok(name) = CString::new(name) else { return true };
    let key = load_key.and_then(|k| CString::new(k).ok());
    let Some(begin) = r.begin_preset else { return false };
    if !begin(receiver, name.as_ptr(), key.as_ref().map_or(std::ptr::null(), |k| k.as_ptr())) {
        return false;
    }
    if let Some(add) = r.add_plugin_id {
        let id = clap_universal_plugin_id { abi: c"clap".as_ptr(), id: PLUGIN_ID.as_ptr() };
        add(receiver, &id);
    }
    if let Some(set) = r.set_flags {
        set(receiver, flags);
    }
    if let (Some(add), Some(kind)) = (r.add_feature, kind.and_then(|k| CString::new(k).ok())) {
        add(receiver, kind.as_ptr());
    }
    true
}

unsafe extern "C" fn provider_get_metadata(
    _provider: *const clap_preset_discovery_provider,
    kind: clap_preset_discovery_location_kind,
    location: *const c_char,
    receiver: *const clap_preset_discovery_metadata_receiver,
) -> bool {
    if receiver.is_null() {
        return false;
    }
    if kind == CLAP_PRESET_DISCOVERY_LOCATION_PLUGIN {
        for f in FACTORY {
            if !describe(receiver, f.name, Some(f.name), CLAP_PRESET_DISCOVERY_IS_FACTORY_CONTENT, Some(f.kind)) {
                break;
            }
        }
        return true;
    }
    if location.is_null() {
        return false;
    }
    let Ok(path) = CStr::from_ptr(location).to_str() else { return false };
    match std::fs::read_to_string(path).map_err(|e| e.to_string()).and_then(|text| Preset::from_text(&text)) {
        Ok(preset) => {
            describe(receiver, &preset.name, None, CLAP_PRESET_DISCOVERY_IS_USER_CONTENT, None);
            true
        }
        Err(message) => {
            if let (Some(on_error), Ok(message)) = ((*receiver).on_error, CString::new(message)) {
                on_error(receiver, 0, message.as_ptr());
            }
            false
        }
    }
}

unsafe extern "C" fn provider_get_extension(_provider: *const clap_preset_discovery_provider, _id: *const c_char) -> *const c_void {
    std::ptr::null()
}

unsafe extern "C" fn discovery_count(_factory: *const clap_preset_discovery_factory) -> u32 {
    1
}

unsafe extern "C" fn discovery_descriptor(_factory: *const clap_preset_discovery_factory, index: u32) -> *const clap_preset_discovery_provider_descriptor {
    if index == 0 {
        &PROVIDER_DESCRIPTOR
    } else {
        std::ptr::null()
    }
}

unsafe extern "C" fn discovery_create(
    _factory: *const clap_preset_discovery_factory,
    indexer: *const clap_preset_discovery_indexer,
    id: *const c_char,
) -> *const clap_preset_discovery_provider {
    if indexer.is_null() || id.is_null() || CStr::from_ptr(id) != PROVIDER_ID {
        return std::ptr::null();
    }
    let provider = Box::new(Provider {
        clap: clap_preset_discovery_provider {
            desc: &PROVIDER_DESCRIPTOR,
            provider_data: std::ptr::null_mut(),
            init: Some(provider_init),
            destroy: Some(provider_destroy),
            get_metadata: Some(provider_get_metadata),
            get_extension: Some(provider_get_extension),
        },
        indexer,
    });
    let raw = Box::into_raw(provider);
    (*raw).clap.provider_data = raw as *mut c_void;
    &(*raw).clap
}

pub(crate) static DISCOVERY: clap_preset_discovery_factory = clap_preset_discovery_factory {
    count: Some(discovery_count),
    get_descriptor: Some(discovery_descriptor),
    create: Some(discovery_create),
};

unsafe extern "C" fn load_from_location(
    plugin: *const clap_plugin,
    kind: clap_preset_discovery_location_kind,
    location: *const c_char,
    load_key: *const c_char,
) -> bool {
    let this = Plugin::from(plugin);
    let found: Result<Preset, String> = if kind == CLAP_PRESET_DISCOVERY_LOCATION_PLUGIN {
        let key = if load_key.is_null() { "" } else { CStr::from_ptr(load_key).to_str().unwrap_or("") };
        FACTORY.iter().find(|f| f.name == key).map(|f| f.preset()).ok_or_else(|| format!("no factory preset called \"{key}\""))
    } else if location.is_null() {
        Err("no file named".to_string())
    } else {
        match CStr::from_ptr(location).to_str() {
            Ok(path) => std::fs::read_to_string(path).map_err(|e| e.to_string()).and_then(|text| Preset::from_text(&text)),
            Err(_) => Err("the file's name is not text".to_string()),
        }
    };
    let host = this.host;
    let ext = match (*host).get_extension {
        Some(get) => {
            let e = get(host, CLAP_EXT_PRESET_LOAD.as_ptr()) as *const clap_host_preset_load;
            if e.is_null() {
                get(host, CLAP_EXT_PRESET_LOAD_COMPAT.as_ptr()) as *const clap_host_preset_load
            } else {
                e
            }
        }
        None => std::ptr::null(),
    };
    match found {
        Ok(preset) => {
            this.apply(&preset);
            if !ext.is_null() {
                if let Some(loaded) = (*ext).loaded {
                    loaded(host, kind, location, load_key);
                }
            }
            true
        }
        Err(message) => {
            if !ext.is_null() {
                if let (Some(on_error), Ok(message)) = ((*ext).on_error, CString::new(message)) {
                    on_error(host, kind, location, load_key, 0, message.as_ptr());
                }
            }
            false
        }
    }
}

pub(crate) static PRESET_LOAD: clap_plugin_preset_load = clap_plugin_preset_load { from_location: Some(load_from_location) };
