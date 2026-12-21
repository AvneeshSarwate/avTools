//! Writes the factory presets out as `.cspreset` files, to read, edit and
//! keep as your own: `cargo run --example presets -- some/folder`.

use circuit_synth::presets::{EXTENSION, FACTORY};

fn main() {
    let folder = std::env::args().nth(1).unwrap_or_else(|| ".".into());
    std::fs::create_dir_all(&folder).expect("make the folder");
    for f in FACTORY {
        let path = format!("{folder}/{}.{EXTENSION}", f.name);
        std::fs::write(&path, f.preset().to_text()).expect("write the file");
        println!("wrote {path}");
    }
}
