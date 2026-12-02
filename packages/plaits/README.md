# Plaits browser engine

Importable browser runtime for a polyphonic MIDI/MPE synth built around Mutable
Instruments Plaits, compiled to WebAssembly and run in an AudioWorklet. This
directory is distribution output only; sources, build scripts and tests live in
the fork.

Source:

- Original firmware: [pichenettes/eurorack](https://github.com/pichenettes/eurorack) (Plaits © Emilie Gillet, MIT license)
- Browser-port fork: [AvneeshSarwate/eurorack](https://github.com/AvneeshSarwate/eurorack),
  branch [`browser-audio-worklet`](https://github.com/AvneeshSarwate/eurorack/tree/browser-audio-worklet), `plaits/browser/`
- Packaged commit: see `plaits-build.json` (`sourceId`)

`plaits-node.js` is the public module (`@avtools/plaits`); `plaits-node.d.ts` types it.
`plaits-worklet.js`, `plaits.js` and `plaits.wasm` are runtime assets resolved
relative to it and must stay beside it. `plaits-params.json` is the parameter table
(id, flags, range, default, name).

```js
import { PlaitsNode } from "@avtools/plaits";

const context = new AudioContext({ latencyHint: "interactive" });
const synth = await PlaitsNode.create(context, { state: { values: { 0: 21 } } });
synth.connect(context.destination);
await context.resume();

synth.midi1([0x90, 36, 110]);            // MIDI 1 / MPE straight in
await synth.noteOn({ key: 60, velocity: 0.8 });
synth.setParameters([{ id: 2, value: 0.7 }]);
synth.loadState({ values: { 0: 20, 3: 0.4 } }); // whole patch; missing ids reset
```

Parameter ids: globals 0–20 (0 engine, 1–3 harmonics/timbre/morph, …), envelopes
`100 + 16·env + field`, LFOs `200 + 16·lfo + field`, mod matrix
`1000 + 16·target + source`, engine internals `2000 + 16·engine + k` (k < 12,
the engine's firmware constants in their own units; k = 12–15 choose which
internals the matrix targets Internal A–D move). Flag 1 marks stepped parameters, flag 2 those that
accept per-note offsets via `paramMod`, flag 4 log-scaled ones.

## Editor webcomponent

`ui/plaits-editor.js` is the compiled Vue editor (Vue and styles included);
`ui/plaits-editor.d.ts` types it.

```ts
import { registerPlaitsEditor } from "./ui/plaits-editor.js";
registerPlaitsEditor();
const editor = document.createElement("plaits-editor");
document.body.append(editor);
editor.loadState(savedState);
editor.addEventListener("parameters-change", (e) => synth.setParameters(e.detail.changes));
editor.addEventListener("preset-change", (e) => synth.loadState(e.detail.state));
```

The element edits values only: the host owns audio, persistence and undo, and
hydrates the element silently with `loadState()` / `setParameters()`.

**External undo.** The element keeps no history; a host's can drive it:

- `parameters-change` carries a `gesture` id, the same for every event of one
  knob or matrix drag and new for each discrete edit. Make one undo step per
  gesture. Each `preset-change` is a step of its own.
- Cmd/Ctrl-Z, Shift-Cmd/Ctrl-Z and Ctrl-Y inside the element (outside its text
  fields) dispatch `history-request` ({action: "undo" | "redo"}) and prevent
  the key's default, so a page-level shortcut can skip `defaultPrevented` keys.
- Setting `editor.historyState = {canUndo, canRedo, undoLabel?, redoLabel?}`
  shows undo/redo buttons in its title bar, which dispatch the same event.
  `null` (the default) hides them.
- After an undo, hydrate the element with `loadState()` as for any host change.

## Refreshing

In the fork: `plaits/browser/build.sh`, then `npm run build:webcomponent` in
`plaits/browser/ui`. Copy `build/plaits-browser/package/{plaits.js,plaits.wasm,
plaits-worklet.js,plaits-node.js,plaits-node.d.ts,plaits-build.json,plaits-params.json}`
here and `plaits/browser/ui/dist-webcomponent/*` into `ui/`.
