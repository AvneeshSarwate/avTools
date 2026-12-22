# circuit-synth-clap

[circuit-synth](../circuit-synth) as a CLAP instrument plugin, for trying
it in a host such as Bitwig, with an editor of its own.

![The editor](editor.png)

## The editor

One fixed window (1240 x 720), drawn with [iced](https://iced.rs) through
`iced_baseview`, which lets it sit inside the host's window.

- **Left, top to bottom**: the signal path. Oscillators and filters each
  with a picture (a sketch of the wave, and of the filter's response: drawn
  from the settings, not measured from the sound), then mix, voice and
  output controls.
- **Bottom left**: the modulation sources, one on show at a time: three
  envelopes and two LFOs, each with its shape drawn large and a line saying
  where the matrix sends it.
- **Right**: the modulation matrix, a row for each of the 20 targets and a
  column for each source, in two pages (envelopes and LFOs; the keyboard's
  sources). Drag a cell sideways to set it, shift for fine steps,
  double-click to clear.
- **One colour per source**, on its tab, its matrix column and its cells;
  a knob the matrix is moving has a dot under it in the colour of each
  source doing so.
- **Knobs**: drag up and down; hold shift for fine steps; double-click for
  the default; or scroll. Each drag reaches the host as one gesture, so it
  can be recorded as automation.
- **Drop-downs** for oscillator models, waves, filter types and responses.
  The wave and response lists follow the model or filter chosen.
- **Preset bar**: the factory presets and your own in one list, with
  previous and next, and "Save as..." which writes a `.cspreset` file to
  the user folder below.
- It reads the plugin's values only when something has changed (host
  automation, a preset, the count of sounding voices), so an idle editor
  costs nothing.

```bash
cargo run --release --example preview
```

shows the editor in a window of its own, without a host or sound, for
working on its looks. `cargo build --release --no-default-features
--features gpl` builds the plugin without the editor; the host then shows
its own list of the 276 parameters (220 of them matrix cells, grouped
by source).

If the knobs and envelope curves do not appear (seen here only with a
software OpenGL driver, not with Vulkan), set `ICED_BACKEND=tiny-skia` in
the host's environment to draw without the graphics card.

## Build and install

Needs a Rust toolchain (https://rustup.rs). On Linux the editor also needs
the X11 development packages (on Debian or Ubuntu: `libx11-dev
libx11-xcb-dev libxcb1-dev libxcursor-dev libxkbcommon-dev
libxkbcommon-x11-dev`). macOS needs nothing more.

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

- **Notes** as CLAP note events or MIDI; pitch bend, mod wheel, channel
  pressure (or CLAP's pressure note expression, taken as one value for all
  notes), sustain pedal.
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
  chord through each factory preset, saves and reloads the state. With
  `SMOKE_GUI` set to an X11 window's id it also opens the editor inside
  that window while audio runs.
- The editor, on a virtual X11 display: looked at in screenshots, both
  standalone and embedded through the plugin's window interface; a knob
  dragged and a button clicked with simulated input, which arrived at the
  test host as one gesture with its values and changed the preset.

  ```bash
  cargo run --release --example smoke -- "target/bundle/Circuit Synth.clap"
  ```

Not checked: any real host, including Bitwig; macOS; Windows. In
particular the editor has only ever run on X11: on macOS it uses a
different window backend and draws through Metal, neither of which could
be run here. Typing a preset name relies on the host passing key presses
to the plugin's window.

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
