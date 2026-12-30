# circuit-synth-clap

[circuit-synth](../circuit-synth) as a CLAP instrument plugin, for trying
it in a host such as Bitwig, with an editor of its own.

![The editor](editor.png)

## The editor

One fixed window (1040 x 572), drawn with [iced](https://iced.rs) through
`iced_baseview`, which lets it sit inside the host's window. It takes its
cues from Ableton's Analog and Wavetable: flat and close-set, neutral
greys, and two colours that mean something: orange for what the sound
passes through, blue for what modulates it.

- **Above, the signal path in two rows**, as Analog lays it out: an
  oscillator, a filter and an amplifier in each, with the sub-oscillator
  and noise between them. Oscillators and filters each have a picture (a
  sketch of the wave, and of the response: drawn from the settings, not
  measured from the sound).
- **Routing**: an F1/F2 slider on each oscillator and the noise, To F2 on
  Filter 1, Follow on Filter 2, Level and Pan on each amp. Between the
  rows is a drawing of the whole path, each line as bright as the share of
  signal that takes it, and Analog's four ready-made routings: Parallel
  (an oscillator through each filter), Split (everything through both),
  Single (everything through Filter 1) and Serial (Filter 1 then 2).
- **Below left, the modulation sources**, one on show at a time: three
  envelopes and two LFOs, with the shape drawn, and a page of six macro
  knobs; with a line saying where the matrix sends it.
- **Below right, the modulation matrix**, as Wavetable has it. It shows
  seven core targets, every target that has a cell set, and the target of
  whichever control you touched last. That last row goes again when you
  touch another control, unless you set a cell in it. Three pages of
  sources: Matrix (envelopes and LFOs), MIDI (velocity, note, pitch
  bend, pressure, slide, mod wheel, random) and Macros. Drag a cell up or down to set it,
  shift for fine steps, double-click to type an amount,
  command-click to clear; scroll when there are more
  rows than fit. A source's name above the grid brings up its settings.
- A control the matrix is moving has a blue dot.
- **Number boxes** (octave, voices and so on) are dragged up and down
  like knobs.
- **Knobs**: drag up and down; hold shift for fine steps; or scroll. Each drag reaches the host as one gesture, so it
  can be recorded as automation.
- **Typing a value**: double-click any knob (or the value under it),
  number box, balance slider or matrix cell. Enter or a click elsewhere
  takes it, Escape leaves it as it was. Units are optional: `800`, `2.5k`,
  `250 ms`, `30L`, `70/30`.
- **Command-click** (control-click on Windows and Linux) for the default.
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
its own list of the 599 parameters (522 of them matrix cells, grouped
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
  pressure, sustain pedal.
- **Note expressions**, each for the note it names: tuning, volume, pan
  and expression act directly; pressure and brightness feed the matrix's
  Pressure and Slide sources for that note. This is how a host passes MPE
  on.
- **Modulation**, which unlike automation leaves a parameter's value where
  it is. Every parameter that is not stepped can be modulated for all
  notes together. Thirty-seven can also be modulated one note at a time
  (by note id, key or channel), which is what Bitwig's per-voice
  modulators send: both oscillators' semitones, fine tuning, drift, shape, level
  and F1/F2; sub and noise levels, noise color and F1/F2; both filters'
  cutoff, resonance and drive, and To F2; both amps' level and pan; both
  LFOs' rate and amount; the six macros. The plugin tells the host when each note is over
  (after its release has died away) and declares its 16 voices, so that
  per-voice modulation keeps running through a release.
  Not modulatable: choices and switches, octaves, voice count, sub
  octave. The matrix's cells, envelope times, glide and the rest take
  modulation for all notes only. Modulation is taken up every 16 samples.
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
  chord through each factory preset, saves and reloads the state. It also
  plays two named notes, pans them apart and silences one with per-note
  modulation events, checks that the parameter values did not move, and
  checks that the plugin reports both notes as over. With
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
to the plugin's window. Per-note modulation was checked only against this
repository's own test host and the validator's fuzzing, not with Bitwig's
modulators or an MPE controller.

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
