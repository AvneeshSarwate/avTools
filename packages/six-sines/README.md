# Six Sines browser engine

This directory contains the importable browser runtime produced by a WebAssembly/AudioWorklet
port of the original [Six Sines synthesizer](https://github.com/baconpaul/six-sines). It is
distribution output only: the synth source, native CLAP, build scripts, and verification
harnesses remain in the source repositories.

Source:

- Original synthesizer: [baconpaul/six-sines](https://github.com/baconpaul/six-sines)
- Browser-port fork: [AvneeshSarwate/six-sines](https://github.com/AvneeshSarwate/six-sines)
- Port branch: [`browser-audio-worklet`](https://github.com/AvneeshSarwate/six-sines/tree/browser-audio-worklet)
- Packaged commit: [`2d4d2320a5d2`](https://github.com/AvneeshSarwate/six-sines/commit/2d4d2320a5d2)
  (rebased onto upstream 1.3.0, `e603119`: per-patch engine block size and O/S strategy,
  and the 1.3 envelope and mono-retrigger fixes; see below)

`six-sines-node.js` is the public module. Its adjacent `.d.ts` provides TypeScript declarations;
`six-sines-worklet.js`, `six-sines.js`, and `six-sines.wasm` are runtime assets and must remain
served beside it. `six-sines-build.json` records the source identity compiled into the Wasm.

```js
import { SixSinesNode } from "./six-sines-node.js";

const context = new AudioContext({ latencyHint: "interactive" });
const synth = await SixSinesNode.create(context, {
  presetUrl: "./my-preset.sxsnp",
});
synth.connect(context.destination);
await context.resume();

await synth.noteOn({ noteId: 101, key: 60, velocity: 0.8 });
setTimeout(() => synth.paramMod({
  noteId: 101,
  key: 60,
  paramId: 40000,
  amount: 0.7,
}), 50);
setTimeout(() => synth.noteOff({ noteId: 101, key: 60 }), 500);
```

Untimed calls are delivered on the next AudioWorklet render quantum. The advanced `schedule()`
API accepts explicit audio frames/times for deterministic tests. Presets are native `.sxsnp`
files saved by the paired Six Sines CLAP build.

## Vue preset editor webcomponent

`ui/six-sines-editor.js` is the compiled Vue editor; it includes Vue, styles, and
fonts. Its adjacent declaration file describes the typed element API. Serve
`ui/presets/` at the element's `presetBaseUrl` for the factory browser.
The Vue source stays in the Six Sines repository's `browser-ui/` directory;
`npm run build:webcomponent && npm run sync:webcomponent` there refreshes this distribution.

```ts
import { registerSixSinesEditor } from "./ui/six-sines-editor.js";
registerSixSinesEditor();
const editor = document.createElement("six-sines-editor");
editor.presetBaseUrl = new URL("./ui/", import.meta.url).href;
document.body.append(editor);
editor.loadPreset(nativePresetBytes);
editor.setParameters([{ id: 20015, value: 0.5 }]);
editor.addEventListener("parameters-change", (event) => {
  // event.detail.changes: { id: number, value: number }[]
});
editor.addEventListener("preset-change", (event) => {
  // event.detail: { preset: native XML text, values: Record<string, number> }
});
const nativePresetBytesToSave = editor.getPreset();
```

Programmatic hydration is silent. User edits emit DOM events; the host owns
engine communication, persistence, and undo policy outside the editor.

Each `parameters-change` carries a `gesture` id shared by every change of one
knob drag or edit, so a host can make one undo step per gesture. A host that
keeps its own history sets `editor.historyState = { canUndo, canRedo,
undoLabel?, redoLabel? }`: the editor's undo/redo buttons and ⌘/Ctrl Z then
dispatch `history-request` (`detail.action`: `"undo"` or `"redo"`) instead of
using the editor's own history. `null` (the default) keeps the editor's own.

`SixSinesNode.create(context, { voices })` sets how many voices the engine is built
with, 1..1024 (default 64; only those are allocated, Wasm `sx_create_with_voices`).
PolyLimit (id 526, range 1..1024, default 64) still applies inside that, so raise
it too to use them all.

`stats()` includes `activeVoiceCount`, the voices sounding (held or releasing),
for activity displays.
`getPreset()` incorporates current parameter values into native `.sxsnp` XML.

The livecode integration uses `six-sines-store` for a tracked `sixSines` entity
and `SixSinesShape.tsx` for a tldraw view. See
[`six-sines-sound-design`](../../apps/livecode-tldraw/example-projects/six-sines-sound-design/README.md)
for piano-roll playback, preset sharing, and optional 60 Hz pan automation.

Macro Level per-note offsets feed both Macro Amplitude and Macro Modulated sources. Amplitude is the clamped knob plus host offset; Modulated additionally applies the macro envelope/LFO. A per-note offset never changes the stored/global knob value.

## Wavetables and 1.3 patches

The editor's Wavetable waveform plays a built-in sine-to-saw table, or a `.wt`/`.wav` loaded
with **Load Wavetable…**. A loaded table is embedded in the preset XML in the native format,
so it arrives as a `preset-change` and the host reloads the engine; livecode persists it
with the base preset. Patches are now version 14. Older patches load with `<= 1.2 dsp` on,
so they keep their sound, and the Audio In waveform value moved from 21 to 22.

A patch can pick its engine block (**Main Engine Block Size**, id 560: 8, 16 or 32 samples)
and force the engine to 1x or 2x the host rate (**Main Force Sample Rate**, id 561; "Hi"
keeps the oversampled path). Both are in the editor's Play Settings > Output Stage. Changing
either fades out sounding voices before the engine switches, so it is not meant for live
modulation. MTS-ESP and the SCL/KBM tuning screen are host/native-only in this build; the
browser engine always plays 12-TET.

## Per-note MPE expression

`noteExpression({ noteId, key, expressionId, value })` addresses one voice.
`ClapNoteExpression.tuning` is semitones; `pressure` and `brightness` are 0..1
and drive the synth's **MPE Pressure** and **MPE Timbre** / **Timbre (Bipolar)**
mod sources, so the factory `MPE` presets respond per note. (The synth's MIDI
MPE mode lives in host state that this headless build cannot set, so raw MPE
MIDI through `midi1()` only reaches the whole synth; use note expressions.)
`node packages/six-sines/tests/note-expression.mjs` checks this against actual
PCM with the packaged `Exp Bowed Glass` preset.
