//! The editor in a window of its own, with no host and no sound: for
//! working on how it looks.
//!
//! cargo run --release --example preview

use circuit_synth_clap::gui;
use circuit_synth_clap::shared::Shared;
use std::sync::Arc;

fn main() {
    // Only right for a program that owns its process, which a plugin does not.
    unsafe { iced_baseview::baseview::assume_standalone_in_process() };
    let notifier = iced_baseview::PollSubNotifier::new();
    let wake = notifier.clone();
    let shared = Arc::new(Shared::new(std::ptr::null(), Box::new(move || wake.notify())));
    // PRESET=name shows a factory preset, for pictures.
    if let Ok(name) = std::env::var("PRESET") {
        if let Some(f) = circuit_synth::presets::FACTORY.iter().find(|f| f.name == name) {
            shared.load(&f.preset());
        }
    }
    let window = gui::open(shared, notifier, gui::settings(), None).expect("open the window");
    window.run_until_closed().expect("run the window");
}
