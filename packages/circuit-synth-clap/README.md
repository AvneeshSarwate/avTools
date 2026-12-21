# circuit-synth-clap

[circuit-synth](../circuit-synth) as a CLAP instrument plugin, for trying
it in a host such as Bitwig. No interface of its own: the host shows the 53
parameters, grouped (Osc A, Filter 1, Amp Env and so on).

## Build and install

Needs a Rust toolchain (https://rustup.rs).

```bash
./build.sh --install
```

That builds the plugin, wraps it as `Circuit Synth.clap` in
`target/bundle/`, and copies it to where hosts look:

| | Installed to |
|---|---|
| macOS | `~/Library/Audio/Plug-Ins/CLAP/` (a bundle, signed for this machine only) |
| Linux | `~/.clap/` |
| Windows (from a Git Bash or MSYS shell) | `%COMMONPROGRAMFILES%\CLAP\` |

Then rescan plugins in the host. **Only the Linux build has been run.**

On macOS the plugin is built for the machine's own processor (Apple Silicon
on an M-series Mac), so the host must be running natively too, not under
Rosetta. The code is checked to compile for Apple Silicon macOS, and the
macOS branch of `build.sh` has been dry-run with stand-in tools (the bundle
layout and Info.plist come out right), but nothing has been run on a Mac.
The Windows branch has not been tried at all.

## What the host gets

- **Notes** as CLAP note events or MIDI; pitch bend, mod wheel (vibrato),
  sustain pedal.
- **Parameters**: all automatable. The wave and filter-mode parameters show
  the names that belong to the model or filter currently chosen.
- **Presets** through CLAP's preset discovery, so they appear in the host's
  own browser: the nine factory presets, and any `.cspreset` files in the
  user folder, which the plugin creates:

  | | User presets |
  |---|---|
  | macOS | `~/Library/Application Support/Circuit Synth/Presets/` |
  | Linux | `~/.local/share/circuit-synth/presets/` |
  | Windows | `%APPDATA%\Circuit Synth\Presets\` |

  `cargo run --example presets -- FOLDER` in `../circuit-synth` writes the
  factory set there as files to edit. The host's own presets and projects
  work too (the plugin's state is the same text format).
- **Latency** of 55 samples is reported.

## How it was checked

- The CLAP validator (https://github.com/free-audio/clap-validator): 38
  tests passed, none failed, 6 skipped as not applicable (64-bit audio,
  audio inputs, optional port extensions). That includes crawling and
  loading every preset, state round trips, and fuzzing every parameter. It
  found one real fault on the way, an oscillator asked for an impossible
  pitch, since fixed in circuit-vco.
- `examples/smoke.rs`, a minimal host: loads the built plugin, plays a
  chord through each factory preset, saves and reloads the state.

  ```bash
  cargo run --release --example smoke -- "target/bundle/Circuit Synth.clap"
  ```

Not checked: any real host, including Bitwig; macOS; Windows.

## If the audio breaks up

Turn the Voices parameter down first, then avoid the dearest parts (TB-303
oscillators, the ladder filter). `cargo run --release --example bench` in
`../circuit-synth` prints what each part costs on your machine. A panic
inside the engine does not take the host down: the plugin goes silent
until it is reloaded.

## Licence

As circuit-synth: MIT, but the default build includes circuit-vco's Juno
filter, a port of GPL-3 code, which makes the built plugin GPL-3.
`cargo build --release --no-default-features` builds without it.
