# TDTypeScriptTOP TOP (macOS Apple Silicon)

This plugin embeds V8, the pinned upstream Dawn WebGPU bindings, the shared P5GPU
renderer, and the existing Rust text engine. It does not require Node, Deno, or a
compiler on the consuming Mac. It currently targets TouchDesigner 2025.31550,
TOP API 12, macOS 15+, arm64. Windows transport is not implemented. The C API in
`native/embedded/Bridge.h` separates the sketch runtime from the TD-specific
adapter; there is no speculative cross-platform framework.

## Loading

The [prebuilt macOS Apple Silicon plugin](prebuilt/README.md) is published as a
GitHub release download, not committed. In a fresh clone, run
`node scripts/fetch-td-plugins.mjs` (or `npm run td:fetch`); then
`native/td/example/Sketch.toe` opens directly with TD installed, with no native
build. `prebuilt/macos-arm64/current.txt` names the versioned bundle. The `.toe`
examples resolve it automatically.

The reusable repository fixture is [native/td/example/Sketch.tox](native/td/example/Sketch.tox).
See its [quick-start README](native/td/example/README.md) for the checkout loader,
pulse example, and interactive checks. The release ZIP packages this same fixture.

The local release ZIP contains `Plugins/`, a ready-to-load `Sketch.tox`, an example
`sketch.js`, type declarations, licenses, and these instructions. Extract it, then set a **CPlusPlus TOP → Plugin** parameter to
the complete `.plugin` bundle under `Plugins/` (builders can use the path in
`build/td-plugin-path.txt`). The entire bundle must
stay together. Two operators can use the same bundle. To register it in the OP
Create dialog, copy the whole bundle into your project's `Plugins` directory and
restart TD. Registration uses the operator type `Tdtypescripttop`; verification here
used CPlusPlus TOP loading. See [Derivative's custom operator installation guide](https://docs.derivative.ca/Custom_Operators).

For the supplied `Sketch.tox`, put `Plugins/` beside your saved `.toe` and drag in
the component. Its component-level **Plugin Path** defaults to
`Plugins/TDTypeScriptTOP.plugin` relative to the project; both CPlusPlus TOPs use it.
The embedded sketch demonstrates Event Name / Send Pulse; `sketch.js` is a readable
copy of that DAT. The two-instance fixture also demonstrates CHOP and TOP inputs.

A nonempty **TypeScript File** takes priority over Sketch DAT and Source File;
see [native TypeScript builds](../../tools/td-native-build/README.md). With it clear,
a Sketch DAT takes priority over Source File. These inputs are plain JavaScript, not
ES modules: define `setup`, `draw`, and optionally `onPulse` in the DAT. There is
no TypeScript transpiler, package resolution, `require`, Node, or Deno in V8.

```js
let radius = 40;

async function setup(p, host) {
  p.textSize(28);
  // Asset preparation may await promises. host.device is this operator's GPUDevice.
}

function onPulse(name, p, frame) {
  if (name === 'Trigger') radius = frame.chop('radius') || 40;
}

function draw(p, frame) {
  p.background(15, 20, 40);
  if (frame.top(0)) p.image(frame.top(0), 0, 0, p.width, p.height);
  p.noStroke(); p.fill(255);
  p.circle(p.width / 2, p.height / 2, radius * 2);
  p.text('Dawn + Rust', 16, 40);
}
```

## WebGPU canvas output

Browser WebGPU renderers can create a canvas using `document.createElement('canvas')`
and request a Dawn device through `navigator.gpu`. Libraries that create their
own canvas, such as Three.js `WebGPURenderer`, use the same surface automatically.
Start the library's animation loop in `setup`. Animation callbacks run on
accepted TOP cooks. `window.innerWidth` and `window.innerHeight` expose the TOP size.

The TOP presents the canvas appended to `document.body`, or the first canvas
used for WebGPU rendering. Attaching a canvas makes the output explicit when a
sketch uses several canvases. The runtime sends it through the existing TOP and
Syphon output paths. The TOP canvas uses an sRGB WebGPU surface with support for
RGBA8, BGRA8 and RGBA16F render targets.

Use `draw(p, frame)` for p5 sketches. When a sketch uses both paths, a selected
WebGPU canvas supplies the output. Keep p5 and canvas textures on the same
device when sharing GPU resources between them. The TOP lends its device to
`requestDevice()` callers and rejects unsupported limits or features.
`p.flush()` submits pending work and returns the borrowed texture. The host
owns that texture and the device. Canvas2D on macOS can continue drawing onto
the same allocation. Its state stays live so cached contexts continue to work.

### Standalone p5 checks on macOS arm64

After the native runtime, fonts and Syphon framework have been built, run
these from `packages/native-webgpu`. Rebuild the runtime after C++ changes.
Each run bundles the current TypeScript directly.

- `npm run test:td:p5 -- --quick` exercises Three.js, the shared device, mixed
  2D drawing, local files, pixels and asynchronous draw in the V8 bridge.
- `npm run test:td:p5` also compares frames against p5 1.x and 2.x in headless
  Chromium and benchmarks 10,000 shapes. Install Chromium with
  `npx playwright install chromium` or set `CHROMIUM_PATH`.
- `npm run test:td:p5 -- --stress` reloads six sketches and checks font bounds,
  word wrapping, transforms and 120 layer resize, texture copy and removal cycles.
- `npm run test:td:p5 -- --gc` checks that dropped graphics objects become
  collectible during one activation under allocation pressure.
- `npm run test:td:p5 -- --audit` compares the installed p5 browser methods with
  the SDK declarations, checks the matching methods in V8 and saves the inventory
  to `build/td-p5-check/audit.json`. Browser function lengths omit optional and
  rest parameters. Review the flagged signatures before changing an overload.
- `npm run test:td:p5 -- --bench-only` reports median draw and submission time
  after warmup. The optional baseline is the local project plugin's renderer.
  These measurements exclude GPU completion, output readback and TD upload.

The standalone tests need Metal access. TouchDesigner can remain closed.
After packaging a release build, run `python3 test/td-p5/host.py` for the
optional host test. It initializes a fresh project, opens a disposable copy
of the repository fixture in a separate TD process, verifies pixels from
`layers.ts` and `three.ts`, then closes that process. The report is in
`build/td-p5-check/host.json`. See the [p5 compatibility table](../../tools/td-native-build/template/P5.md).

## TimeContext

TypeScript sketches import `launch` and other APIs from `@avtools/core-timing`, with
autonomous realtime timers even while TD playback is paused. Open
[TimeContext.toe](native/td/example/TimeContext.toe) to try managed roots, frame waits,
and pulse cancellation through the retained `host.timing` compatibility API. See [RELOAD.md](RELOAD.md) for current lifecycle and reload controls.

## Controls and events

- **Automatic Reload / Reload / Reset:** see [Build, Reload, and Reset](RELOAD.md).
  TypeScript build failures preserve running code. Raw JS/DAT activation errors
  stop the old environment and report the failure; there is no rollback.
- **Controls CHOP:** `frame.chop(name, sampleIndex = 0)` returns the sample or `0`
  for a missing channel/index. `frame.controls` exposes `sampleRate`, `startIndex`,
  and `channels: [{name, samples: Float32Array}]`. Samples are copied for each accepted frame;
  retaining an old snapshot cannot retain a TD-owned pointer.
- **Event Name / Send Pulse:** each pulse queues one event. On the next accepted frame,
  `onPulse(name, p, frame)` runs before `draw`, using that frame's event-name field
  and CHOP snapshot. There is no event payload. Several pulses before a cook
  each run once; they use the values when the worker accepts its next frame. Pulses remain queued while it is busy. Up to 256 can be queued.
  Handlers are synchronous; unknown names can simply be ignored by the script.
- **Width / Height:** 1–4096 physical pixels; changing either resets the sketch.
- **Reset / Reload:** recreate the isolate and GPU device. Reset uses the active
  source; Reload adopts the latest successful available source.

`frame.frame`, `rate`, `absFrame`, and `deltaSeconds` come from TD's cook time.
`frame.time = (frame.frame - 1) / frame.rate`. These fields follow TD time; `host.timing` supplies an independent realtime
clock. Repeated cooks still call draw with TD's current time; a backward seek
preserves sketch state and can produce a negative delta. Pause does not prohibit
parameter-triggered cooks. Draw and pulse exceptions stop that sketch until a
source edit or reset; the last successfully uploaded TOP remains available.

JavaScript execution is bounded to one second per JavaScript callback and microtask drain. Pending GPU
initialization has a five-second deadline; setup/readback pumping has a
three-second deadline. Native driver calls cannot be preempted by V8 termination.
These are reliability limits for trusted creative scripts, not a security
sandbox or protection against deliberately exhausting process memory.

## Transport and performance

**Buffered CPU TOP output is the default**, normally one frame behind TD.
Each instance owns an independent worker. A cook uploads its latest completed
RGBA8 buffer and submits a fresh snapshot if that worker is available. The worker
renders, copies the texture to padded staging memory, waits for map completion,
and copies rows directly into a TD-owned output buffer. No JS pixel-object array
is created. GPU initialization also happens on the worker.

There is at most one active job and one completed result per instance, with no
pending frame backlog. If the worker is late, TD retains the last output and
skips new submissions until the next opportunity. Pulses and Reset stay queued;
controls, source, dimensions, and time are captured when the next job is accepted.
Consequently overloaded sketches may repeat/skip frames or exceed one frame of
latency. First load and shader compilation can also take multiple frames. The
**Wait for Current Result** toggle opts into the old immediate-result
semantics; independent TOPs then serialize their waits on TD's cook thread.

Output completion uses Dawn's **`WaitAny`**, not a 1 ms polling sleep. A pinned,
opt-in binding patch tracks GPU futures and waits on the isolate's owner thread,
where it safely resolves JS promises. Normal completion wakes immediately; a
100 ms timeout only bounds a stalled native wait so host deadlines can be checked.
Unresolved promises with no queued work sleep until their deadline or teardown.
This changes the embedded host only; normal Node bindings retain their event loop.

The C++ TOP headers shipped with TouchDesigner 2025 expose CPUMem and CUDA.
There is no Metal or IOSurface output slot in this API. The Windows CUDA path
would require a separate NVIDIA backend with explicit interop and synchronization.
The current cross-platform operator uses CPUMem. Syphon is the optional direct
GPU publication path on macOS.

Each input slot tracks upstream operator ID, total cooks, dimensions and format
after a successful submission. An unchanged slot reuses its existing Dawn texture.
A resize, reload, failed frame or missing revision forces a fresh capture. Do
not destroy or modify the borrowed input texture. Run \`npm run test:td:p5 -- --inputs\`
to exercise upload, reuse and replacement without TouchDesigner.

Changed TOP inputs request TD's RGBA8 download during the cook, then wait for
`getData()` on the worker. The worker owns the download references, makes an owned
V8 snapshot, and uploads into reusable Dawn textures. `frame.top(i)` works with
`p.image`; retaining it observes that reusable texture's later contents. Inputs
and controls belong to the same accepted frame snapshot. This keeps download
completion waits off TD's cook thread, but initiating a download, copying bytes,
and uploading still have costs. Resize/reload/disposal can invalidate old handles.

Apple Silicon shared memory does not eliminate GPU synchronization or these
copies. The worker still waits for its own output readback before finishing, but
four instances can perform that work concurrently while TD continues cooking.
TD's `uploadBuffer()` call schedules work; its duration alone is **not** total GPU
upload time. The end-to-end benchmark waits for every exported Metal texture's
ownership fence, including TD's uploads, before recording GPU readiness. See the
[buffered measurements](VALIDATION.md#buffered-transfers-and-end-to-end-timing-2026-10-12).
RGBA8 is the supported format; use explicit TD color-space conversions as needed.

**Enable Syphon** publishes the rendered GPU texture under **Syphon Name**.
It is off by default. **Syphon Only (1px TOP)** additionally bypasses output
readback and returns a transparent 1×1 placeholder TOP. Receive the full image
through a Syphon In TOP using `avTools Embedded:<Syphon Name>`. The publisher
cooks every frame while enabled once it has started. A registered Custom OP uses
`cookOnStart`; the generic CPlusPlus TOP does not honor that flag. When loading via
CPlusPlus TOP, view/request its output once (or request an extra Out TOP in TouchEngine)
to start a disconnected Syphon-only publisher. Receivers also need to be viewed or
used downstream to cook. Give instances distinct names. Wired input TOPs still cross the CPU boundary.

Syphon publication uses the same Dawn Metal queue, with at most three outstanding
publications. Full queues drop new publications instead of waiting. Syphon may
perform GPU copies; this is **no CPU frame readback**, not a zero-copy claim.
Receiver consumption is asynchronous and may see a previous frame; do not assume
same-cook feedback semantics from a disconnected Syphon receiver.

An Info CHOP reports input download, input upload/snapshot, draw/submission,
readback wait, total runtime milliseconds, cook count, readiness, and Syphon
client/publication/drop counters. It also exposes `cook_ms`, `upload_enqueue_ms`,
`worker_ms`, `output_age_frames` (-1 before the first result), and cumulative
`skipped_frames`. Worker timings describe the last completed job. GPU execution
overlaps submission; draw/submission time is not a GPU timestamp measurement.
Info DAT reports transport and error details. See `VALIDATION.md` for measured
results, machine details, and remaining limitations.

### Optional pre-trigger mode

Enable **Pre-trigger Mode** on each participating TOP. Put the contents of
[`pretrigger.py`](native/td/example/pretrigger.py) in **one Execute DAT** with
**Frame Start** enabled. Place it in the component containing the sketches; it
automatically discovers enabled TOPs recursively under its parent. Change its
`scope()` function to `return op('/project1')` for project-wide discovery. Disabled
and bypassed TOPs are left alone. The saved `Sketch.toe` / `Sketch.tox` already
contain this DAT, with both TOP toggles off by default.

The DAT sends **Submit Early (Coordinator)** to each enabled TOP and forces a
submission-only cook. After its optional `between_passes(nodes)` hook, it forces
a collection-only cook on each. Collection uploads a ready current result or
retains the latest previous result, without waiting. `before_submit(nodes)` is a
place to update controls or send event pulses before snapshots. No artificial
delay is supplied: put useful independent project work in `between_passes` if
appropriate, such as explicitly cooking a branch that does not depend on these
sketches. All submission and collection ordering lives in this one DAT.

**Wait for Current Result** is disabled and ignored while pre-trigger mode is enabled.
Normal cooks do not submit in this mode; if the DAT is missing/inactive, output
eventually holds and the TOP reports a warning. Turning the toggle off resumes
ordinary behavior. Repeated submit pulses/coordinators cannot submit a second job
for the same absolute TD frame. Busy workers skip that frame's submission and
keep Reset/events pending. Info CHOP additionally exposes `pretrigger_enabled`
and `submitted_frame`; use `output_age_frames` to measure actual output latency.

The collection deadline matters: work completing after collection cannot update
already-cooked downstream consumers. A generic frame-end collection is therefore
insufficient. Same-frame readiness depends on the interval and workload; without
intervening work, previous-frame output is normal. Variable 0/1-frame latency can
repeat/skip animation frames. See
[measurements and limits](VALIDATION.md#early-submission-and-same-frame-collection-investigation).

## Build and runtime ownership

This section is for rebuilding the plugin from source. Sketch authors can use
the [released binary](prebuilt/README.md) and skip these steps. `td:build` writes
new versioned bundles under `prebuilt/macos-arm64/` (gitignored) and updates
`current.txt`; commit source changes and publish binaries with `npm run td:release`.

Installed TD headers were found at
`/Applications/TouchDesigner.app/Contents/Resources/tfs/Samples/CPlusPlus/CPUMemoryTOP/`.
The headless harness uses the pinned official TouchEngine macOS SDK recorded in
`native-manifest.json` and the installed commercial TD engine.

After the Node/native dependencies and Rust text library have been built:

```sh
node scripts/embedding.mjs fetch
node scripts/syphon.mjs --embedded
node scripts/embedding.mjs
node scripts/build-td-plugin.mjs
node scripts/build-bridge-probe.mjs
# Packages the current TOP, CHOP, builder, and GUI guide into the release ZIP:
node scripts/package-td.mjs
# Optional larger archive containing the checked-in example projects:
node scripts/package-td.mjs --examples
```

### Windows x64

The same commands work on Windows; each script dispatches to a `*-win.mjs`
implementation. Prerequisites (developer machine only): Visual Studio 2026 Build
Tools with the C++ workload, Windows SDK 10.0.28000 (the versions the pinned
Chromium build configuration packages), Rust via rustup, Node 22 and git.
TouchDesigner must be installed for its C++ headers (`TOUCHDESIGNER_INSTALL`
overrides `C:\Program Files\Derivative\TouchDesigner`).

```powershell
npm ci                                  # in packages/native-webgpu
node scripts/embedding.mjs fetch        # node-webgpu/Dawn/V8 at C:\src\avtools-upstream (+ upstream\ junction)
node scripts/syphon.mjs --embedded      # no-op: Syphon is macOS-only
node scripts/embedding.mjs              # patches, libuv, Rust, gn gen, embedded-probe.exe
# CLI: build from its own folder so cargo picks up rust-toolchain.toml (1.99.1) and
# .cargo/config.toml (static CRT); --manifest-path from elsewhere silently skips both.
(cd ../../tools/td-native-build && cargo build --release)
node ../../tools/td-native-build/scripts/package.mjs   # avtools-build.exe
node scripts/build-td-plugin.mjs        # TDTypeScriptTOP-<tag>.dll
node scripts/build-td-plugin.mjs --chop # TDTypeScriptCHOP-<tag>.dll, then the ZIP
```

Each operator is **one self-contained DLL**: TD glue, V8, Dawn (D3D12 default,
Vulkan via `AVTOOLS_GPU_BACKEND=vulkan`), libuv and a single Rust staticlib
(`native/rust-windows`: compiler + MIDI + text), all with the static C runtime.
Resources are embedded as RCDATA and extracted per content hash to
`%LOCALAPPDATA%\avTools\resources`. A `<Dll>-resources` folder beside a DLL
overrides them for development. Output: `prebuilt/windows-x64/` and
`prebuilt/avtools-td-plugins-windows-x64.zip` (expanded copy in
`apps/td-projects/Plugins`); publish with `npm run td:release`. Design and status:
[plans/windows-build-plan.md](plans/windows-build-plan.md).

**Incremental rebuilds.** After a pull, `npm run td:build && npm run td:build:chop`
is all that's needed (set `AVTOOLS_BUILD_JOBS=4` on a 4-core machine). The cached
build state is all gitignored and lives outside the repo or beside it:

| What | Where | Lost if |
| --- | --- | --- |
| Dawn/V8 sources, applied patches, ninja objects (`out/avtools-win`, ~8 GB) | `C:\src\avtools-upstream` (`AVTOOLS_UPSTREAM_DIR`), reached through the `upstream\` junction | the folder is deleted; avoid `git clean -x` here, which can follow the junction |
| libuv static lib | `build/libuv-win` | `build/` deleted |
| Rust staticlib | `native/rust-windows/target` | `cargo clean` |

Staging writes a file only when its bytes change, so ninja recompiles just the
edited embedded sources, newly applied patches and the relink (minutes, against
~40 min for a clean V8 + Dawn build). New patches are applied in place on top of the
existing tree. Changing `args.gn` (in `embedding-win.mjs`) invalidates most of
the cache. Keep a Defender exclusion on `C:\src\avtools-upstream`.

The pinned Chromium Clang archive is checksum verified. Apple CLT supplies the
SDK and the two symbol inspection tools omitted from that archive. The standalone
V8 build has no ICU, Wasm, external startup blob, Node runtime, or non-Metal
backends. Chromium allocator interception is explicitly disabled: enabling it
caused a real TouchDesigner host-allocation crash during the first load test.

Each operator owns a worker thread, isolate, device, renderer and Rust text state.
All V8 operations and destruction occur on that worker. Only a narrow C ABI crosses
between Chromium's bundled libc++ and the TD adapter's system libc++. The runtime
exports five C functions (including deferred creation and worker dispatch); the rest of its symbols are hidden. Embedded Syphon
classes and C identifiers are prefixed to avoid TD's own Syphon library.

The shared V8 platform and its library remain loaded for the process lifetime.
Deleting an operator joins its worker and disposes its isolate/resources without
shutting down other operators. Replacing native runtime binaries requires a TD
restart; script hot reload does not. Build directories are content-versioned to
avoid overwriting a binary mapped by an active TD process. Local bundles are
ad-hoc signed; release distribution/notarization is not configured.

Maintained extra embedding patches: `embedding-clt-sdk.patch`,
`0003-napi-v8-callback-lifetime.patch` (callback metadata reclamation after V8 GC),
and `0004-embedded-event-driven-wait.patch` (opt-in GPU future waits). `TextCompat.cpp` fills the limited generic N-API gaps in the pinned V8 shim;
it does not implement a separate WebGPU binding.

## TypeScript projects and IDE development

The [native project](../../apps/td-projects/native/README.md) builds TypeScript
directly inside the TOP/CHOP, with a copied SDK, shader generation, background
watching, type diagnostics and last-good retention. Open its `project.toe` and edit
the folder in VS Code; no Node install or terminal watcher is needed. The Build
page selects TypeScript File and Automatic Builds; Create Template Project can
scaffold the SDK and sources in a chosen folder. No manifest is needed. Keep each
entire `.plugin` bundle when copying it; its compiler is statically linked. See the
[native build guide](../../tools/td-native-build/README.md).

The [TD starter project](../../apps/td-projects/starter/README.md) provides two
file-backed sketches, TimeContext, raw Power2D/shader-fx, local WGSL generation,
IDE types, and a save → rebuild → restart loop. Open its `project.toe` after setup.
Use `host.onDispose(callback)` for synchronous cleanup on reload; buffers/textures
created through `host.device` are also tracked and destroyed automatically.
The [build-tool guide](../../tools/td-sketch-build/README.md) owns this workflow.

## Execution policy

The existing `Samecook` parameter is now labelled **Wait for Current Result**;
saved projects retain their values and TOP still defaults to buffered execution.
Switching to blocking waits for an in-flight render, then renders current inputs.
It does not restart the script. Pre-trigger Mode always ignores this toggle and
remains nonblocking. Pulse names are captured when pressed, even across edits
before the next accepted render. See [execution modes](EXECUTION_MODES.md).

Console messages are available per operator through the Diagnostics page and Info DAT. See [logging and paused refresh](LOGGING.md) and the [openable Logging.toe example](native/td/logging-example/Logging.toe).

## Script-declared controls

TypeScript entries can export a literal `parameters` object to create native sliders,
colors, menus, text fields, toggles and pulse buttons. See [PARAMETERS.md](PARAMETERS.md)
for typed reads, reload/persistence behavior and generated examples.

Both operators also support [asynchronous files, UDP and OSC](IO.md), with examples in generated projects.

## Native MIDI

Use a script-declared `midiInput` device selector with `host.midi.bindInput()`,
or explicitly open devices through `host.midi`. See [MIDI API and examples](MIDI.md).
