//! CLAP's gui extension: the editor's window, embedded in one the host owns.
//!
//! The window is iced's, opened through baseview, which knows how to sit
//! inside an NSView, an X11 window or an HWND. On macOS and Windows it runs
//! on the host's main thread; on X11 baseview gives it a thread of its own,
//! which is why the editor talks to the rest of the plugin only through
//! `Shared`.

use crate::shared::Shared;
use crate::ui::{self, Editor};
use crate::Plugin;
use clap_sys::ext::gui::*;
use clap_sys::host::clap_host;
use clap_sys::plugin::clap_plugin;
use iced_baseview::baseview::dpi::LogicalSize;
use iced_baseview::baseview::host::{Host, HostMainThreadCaller};
use iced_baseview::baseview::{self, Window};
use iced_baseview::{application, Font, IcedWindowSettings, PollSubNotifier};
use raw_window_handle::{HandleError, HasWindowHandle, RawWindowHandle, WindowHandle};
use std::ffi::{c_char, CStr};
use std::sync::Arc;

#[cfg(target_os = "macos")]
const API: &CStr = CLAP_WINDOW_API_COCOA;
#[cfg(target_os = "windows")]
const API: &CStr = CLAP_WINDOW_API_WIN32;
#[cfg(not(any(target_os = "macos", target_os = "windows")))]
const API: &CStr = CLAP_WINDOW_API_X11;

pub(crate) struct Gui {
    window: Option<Window>,
    /// Wakes the editor to look at the shared values again. One for the
    /// plugin's whole life, whichever window is open.
    notifier: PollSubNotifier,
}

impl Gui {
    /// The editor's side of the plugin, and the call that wakes it.
    pub fn new() -> (Gui, Box<dyn Fn() + Send + Sync>) {
        let notifier = PollSubNotifier::new();
        let wake = notifier.clone();
        (Gui { window: None, notifier }, Box::new(move || wake.notify()))
    }

    /// On X11 the window's thread asks for things to be done on the main
    /// thread; this does them. Call from the plugin's `on_main_thread`.
    pub fn on_main_thread(&self) {
        if let Some(window) = &self.window {
            window.host_main_thread_callback();
        }
    }
}

/// Opens the editor's window. With no parent in `settings` and
/// `wait_for_parent` unset, it is a window of its own (the preview).
pub fn open(shared: Arc<Shared>, notifier: PollSubNotifier, settings: IcedWindowSettings, host: Option<Host>) -> Result<Window, baseview::Error> {
    // The window looks at the notifier 64 times a second and wakes the
    // editor only if it was set; one look to begin with.
    notifier.notify();
    let (window, _sender) = iced_baseview::create_window(
        settings,
        notifier,
        move |_size| {
            Ok(application(move || Editor::new(shared.clone()), Editor::update, Editor::view)
                .theme(Editor::theme)
                .subscription(Editor::subscription)
                .default_font(Font::with_name("Fira Sans"))
                .antialiasing(true)
                .run())
        },
        host,
    )?;
    Ok(window)
}

pub fn settings() -> IcedWindowSettings {
    IcedWindowSettings::new().with_title("Circuit Synth").with_size(LogicalSize::new(ui::WIDTH, ui::HEIGHT)).with_resizable(false)
}

/// The host's window, as baseview wants to be handed it.
struct Parent(RawWindowHandle);

impl HasWindowHandle for Parent {
    fn window_handle(&self) -> Result<WindowHandle<'_>, HandleError> {
        // The host keeps its window alive for as long as ours is in it.
        Ok(unsafe { WindowHandle::borrow_raw(self.0) })
    }
}

unsafe fn parent_of(window: *const clap_window) -> Option<Parent> {
    let w = &*window;
    if w.api.is_null() || CStr::from_ptr(w.api) != API {
        return None;
    }
    #[cfg(target_os = "macos")]
    let raw = RawWindowHandle::AppKit(raw_window_handle::AppKitWindowHandle::new(std::ptr::NonNull::new(w.specific.cocoa)?));
    #[cfg(target_os = "windows")]
    let raw = RawWindowHandle::Win32(raw_window_handle::Win32WindowHandle::new(std::num::NonZeroIsize::new(w.specific.win32 as isize)?));
    #[cfg(not(any(target_os = "macos", target_os = "windows")))]
    let raw = RawWindowHandle::Xlib(raw_window_handle::XlibWindowHandle::new(w.specific.x11));
    Some(Parent(raw))
}

/// Lets baseview's window thread (X11) ask the host for a main-thread call.
struct CallHost(*const clap_host);
unsafe impl Send for CallHost {}

impl HostMainThreadCaller for CallHost {
    fn call_main_thread(&mut self) {
        unsafe {
            if let Some(request) = (*self.0).request_callback {
                request(self.0);
            }
        }
    }
}

unsafe extern "C" fn is_api_supported(_plugin: *const clap_plugin, api: *const c_char, is_floating: bool) -> bool {
    !is_floating && !api.is_null() && CStr::from_ptr(api) == API
}

unsafe extern "C" fn get_preferred_api(_plugin: *const clap_plugin, api: *mut *const c_char, is_floating: *mut bool) -> bool {
    *api = API.as_ptr();
    *is_floating = false;
    true
}

unsafe extern "C" fn create(plugin: *const clap_plugin, api: *const c_char, is_floating: bool) -> bool {
    if !is_api_supported(plugin, api, is_floating) {
        return false;
    }
    let this = Plugin::from(plugin);
    this.gui.window = None;
    let host = Host::new().with_main_thread(CallHost(this.shared.host()));
    // Made now, shown once the host has said which window it goes in.
    let notifier = this.gui.notifier.clone();
    let opened = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| open(this.shared.clone(), notifier, settings().wait_for_parent(), Some(host))));
    match opened {
        Ok(Ok(window)) => {
            this.gui.window = Some(window);
            true
        }
        _ => false,
    }
}

unsafe extern "C" fn destroy(plugin: *const clap_plugin) {
    if let Some(window) = Plugin::from(plugin).gui.window.take() {
        window.close();
    }
}

unsafe extern "C" fn set_scale(plugin: *const clap_plugin, scale: f64) -> bool {
    // macOS scales windows itself and does not want to be told.
    if cfg!(target_os = "macos") {
        return false;
    }
    match &Plugin::from(plugin).gui.window {
        Some(window) => window.suggest_fallback_scale_factor(scale).is_ok(),
        None => false,
    }
}

unsafe extern "C" fn get_size(plugin: *const clap_plugin, width: *mut u32, height: *mut u32) -> bool {
    // In the platform's own units: points on macOS, pixels elsewhere.
    match &Plugin::from(plugin).gui.window {
        Some(window) => {
            let size = window.size().to_native_size::<u32>();
            *width = size.width;
            *height = size.height;
            true
        }
        None => false,
    }
}

unsafe extern "C" fn can_resize(_plugin: *const clap_plugin) -> bool {
    false
}

unsafe extern "C" fn get_resize_hints(_plugin: *const clap_plugin, _hints: *mut clap_gui_resize_hints) -> bool {
    false
}

unsafe extern "C" fn adjust_size(plugin: *const clap_plugin, width: *mut u32, height: *mut u32) -> bool {
    get_size(plugin, width, height)
}

unsafe extern "C" fn set_size(_plugin: *const clap_plugin, _width: u32, _height: u32) -> bool {
    false
}

unsafe extern "C" fn set_parent(plugin: *const clap_plugin, window: *const clap_window) -> bool {
    if window.is_null() {
        return false;
    }
    let (Some(ours), Some(parent)) = (&Plugin::from(plugin).gui.window, parent_of(window)) else { return false };
    std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| ours.set_parent(&parent).is_ok())).unwrap_or(false)
}

unsafe extern "C" fn set_transient(_plugin: *const clap_plugin, _window: *const clap_window) -> bool {
    false
}

unsafe extern "C" fn suggest_title(_plugin: *const clap_plugin, _title: *const c_char) {}

unsafe extern "C" fn show(plugin: *const clap_plugin) -> bool {
    Plugin::from(plugin).gui.window.as_ref().is_some_and(|w| w.show().is_ok())
}

unsafe extern "C" fn hide(plugin: *const clap_plugin) -> bool {
    Plugin::from(plugin).gui.window.as_ref().is_some_and(|w| w.hide().is_ok())
}

pub(crate) static GUI: clap_plugin_gui = clap_plugin_gui {
    is_api_supported: Some(is_api_supported),
    get_preferred_api: Some(get_preferred_api),
    create: Some(create),
    destroy: Some(destroy),
    set_scale: Some(set_scale),
    get_size: Some(get_size),
    can_resize: Some(can_resize),
    get_resize_hints: Some(get_resize_hints),
    adjust_size: Some(adjust_size),
    set_size: Some(set_size),
    set_parent: Some(set_parent),
    set_transient: Some(set_transient),
    suggest_title: Some(suggest_title),
    show: Some(show),
    hide: Some(hide),
};
