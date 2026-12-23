# fx

Audio effects for the browser: open-source effects compiled to WebAssembly,
each an AudioWorklet node and an editor element. Built elsewhere
([fx-kit](https://github.com/AvneeshSarwate/fx-kit), whose README describes
the format and lists the original projects) and copied
here by its `tools/vendor.mjs`; do not edit these files. `build.json` in each
folder names its upstream and commit, `LICENSE` its licence (mostly GPL-3.0).

```js
import { FxNode } from "./kit/fx-node.js";
import { EFFECTS } from "./catalog.js";

const effect = await EFFECTS.find((e) => e.kind === "dub-delay").load();
const fx = await FxNode.create(context, effect, { state: { values: { time: 300 } } });
source.connect(fx.input);
fx.connect(context.destination);
```

`kit/fx-worklet.js`, `kit/fx-prepare.js` and `kit/fx-wasm.js` have to be
served as they are (not bundled).
