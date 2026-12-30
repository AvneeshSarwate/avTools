# Circuit Synth in the browser

`packages/circuit-synth` as an AudioWorklet engine, and the CLAP plugin's
editor (`packages/circuit-synth-clap`) as a web component. Used by
`apps/plaits-preview`.

```js
import { CircuitSynthNode } from "./circuit-synth-web-node.js";
import { registerCircuitSynthEditor } from "./ui/circuit-synth-editor.js";

const synth = await CircuitSynthNode.create(context);
synth.connect(context.destination);
synth.noteOn({ noteId: 1, key: 60, velocity: 0.8 });

registerCircuitSynthEditor();
const editor = document.createElement("circuit-synth-editor");
editor.addEventListener("parameters-change", ({ detail }) => synth.setParameters(detail.changes));
editor.addEventListener("preset-change", ({ detail }) => synth.loadState(detail.state));
```

- `circuit-synth-web-node.js` is the engine's module. The `-worklet.js`,
  `-prepare.js` and `.wasm` files beside it are fetched as it runs and must be
  served with it.
- `ui/circuit-synth-editor.js` is `<circuit-synth-editor>`. It makes no sound
  and keeps no history. Load file and Save file use the plugin's own
  `.cspreset` format.
- Events are numbered as in `PlaitsNode`. Expressions are CLAP's: tuning,
  volume, pan, expression, pressure, brightness. Raw MIDI is read as the plugin
  reads it, which is not as MPE.

Building an engine takes about a second the first time, too long for the audio
thread. A worker does it, and each worklet starts from a copy of the finished
engine's memory. This relies on the module having no state outside its memory
(no imports, no globals that change).

Patches here are values by parameter id, and an id is a parameter's place in
`circuit_synth`'s table. Adding a parameter in the middle of that table
changes what saved ids mean, so new ones go at its end; `.cspreset` files go by name and are not affected.

## Building

The `.wasm` and `ui/circuit-synth-data.js` (parameters, matrix, factory
presets) are made from the Rust source and kept in the repository. After
changing `circuit-synth` or `circuit-vco`:

```sh
./build.sh             # needs: rustup target add wasm32-unknown-unknown
cargo run --release --example tables -- vectors | node tests/values.mjs
```

The second line checks that the editor reads and writes values as the Rust
code does.

The Wasm uses SIMD. In Node on an M1 Max a four-note chord takes 3 to 16 % of a
core, depending on the preset.

## Licence

MIT, except that the default build includes `circuit_vco`'s GPL-3.0 Juno
filter, which makes the built Wasm GPL-3.0. `./build.sh --no-gpl` leaves that
filter out. See circuit-vco's README, "Licence", for the other GPL-derived part
(the MSK 013).
