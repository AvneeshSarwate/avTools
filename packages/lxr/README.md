# LXR-02 drum voices browser engine

Importable browser runtime for the Erica Synths LXR-02 drum voices (Kick, Tom,
Snare, Cymbal, HiHat), from the firmware's sound engine as ported by Maquina,
compiled to WebAssembly and run in an AudioWorklet. One instance plays one
voice type at a time and keeps every voice's settings. This directory is
distribution output only; sources, build scripts and tests live in the fork.

Unofficial; not affiliated with Erica Synths ("Erica Synths", "LXR" and
"LXR-02" are their trademarks). GPL-3.0.

Source:

- Firmware: [erica-synths/lxr-desktop-app](https://github.com/erica-synths/lxr-desktop-app) (GPL-3.0)
- Plugin port it builds on: [biontz/maquina](https://github.com/biontz/maquina) (GPL-3.0)
- Browser-port fork: [AvneeshSarwate/maquina](https://github.com/AvneeshSarwate/maquina),
  branch [`browser-audio-worklet`](https://github.com/AvneeshSarwate/maquina/tree/browser-audio-worklet), `drum02/browser/`
- Packaged commit: see `lxr-build.json` (`sourceId`, firmware commit)

`lxr-node.js` is the public module; `lxr-node.d.ts` types it. `lxr-worklet.js`,
`lxr.js` and `lxr.wasm` are runtime assets resolved relative to it and must
stay beside it. `lxr-params.json` is the parameter table, `lxr-presets.json`
the factory presets. `ui/lxr-editor.js` is the `<lxr-editor>` web component.

```js
import { LxrNode } from "./lxr-node.js";

const drums = await LxrNode.create(context, { state: { values: { 0: 0 } } }); // Kick
drums.connect(context.destination);
drums.noteOn({ key: 60, velocity: 0.9 });
drums.setParameters([{ id: 1005, value: 60 }]); // Kick decay
```

Parameter ids: 0 voice type (0 Kick … 4 HiHat), 1 Key Track, 2 Gain (dB),
3 Tempo; voice v's parameter k is `1000·(v+1) + k` (see `lxr-params.json`).
The event numbering matches `@avtools/plaits`' PlaitsNode.
