# visual-nodes

A TouchDesigner-like node graph of GPU texture operators (TOPs) in the
browser: generators, filters and compositing as fragment shaders on WebGPU,
wired on a tldraw canvas, every node showing its own texture. It is a
prototyping ground for the visual side of `docs/livecode`, the way
`apps/music-runners` is for the music side: the full framework's architecture
is left out so the design and feel of the tool can be iterated on freely, and
what settles here gets ported back. Nothing here is imported by livecode.

This is a first take. The list of what is not done is at the end.

## Run

```sh
cd apps/visual-nodes
npm install
npm run dev            # http://localhost:5195  (needs a browser with WebGPU)
npm run type-check
npm test               # document, history and WGSL-parser tests (Node, no GPU)
npm run check-shaders  # every op resolved to WGSL and validated with naga
node demo/e2e.mjs      # headed Chrome run of the whole app (dev server up)
```

Projects are saved by the dev server to `projects/<name>/project.json` about
a second after any change (`?project=<name>` in the URL; the top bar has a
chooser, **New**, **Save**, **Export** and **Import**). A static build has no
project server: it opens the starter graph, and **Save** / **Import** move
JSON files by hand.

## Using it

- **Add a node**: Tab, or double-click the canvas, or **+ Node**. Type to
  filter, Enter to add. With one node selected, a new op that takes input is
  wired after it and placed to its right.
- **Wire**: drag from a node's output (right edge) to an input (left edge), or
  onto a node's body for its first free input. Drag a wired input's dot to
  move that wire; drop it on nothing to remove it. Right-click a wire or an
  input removes it too.
- **Node header**: **B** bypasses (the first input passes through), **O**
  makes the node the output, shown in the viewer at the top of the side
  column and outlined green. The amber dot marks a node that renders every
  frame.
- **Params**: select a node; its params are in the side column. Drag a number
  sideways (Shift for fine), double-click it to type, double-click a param's
  name to put it back to its default.
- **Mapping a param**: **fx** on a param opens an expression, one line of
  JavaScript evaluated every frame in place of the value: `0.5 + 0.5 * sin(t)`,
  `v * sig("midi/cc/1")`, `[cos(t), sin(t)]` for a vector. In scope: `t`,
  `dt`, `frame`, `v` (the param's own value), `sig(name, fallback)`,
  everything in `Math`, and `lerp`, `clamp`, `fract`, `smoothstep`, `tri`,
  `pulse` (`src/runtime/expr.ts`).
- **Signals** are named live numbers that expressions read with `sig`. The
  browser provides `mouse/x`, `mouse/y`, `mouse/down`, and with **MIDI** on,
  `midi/cc/<n>`, `midi/note/<n>`, `midi/note`, `midi/velocity`, `midi/bend`.
  Anything else can set its own over the WebSocket (`signals_set`). With
  nothing selected, the side column lists them with their values.
- **Undo / redo** (Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z) cover everything in the
  document: nodes, wires, params, expressions, code, positions. A drag is one
  step. Delete, duplicate (Cmd/Ctrl+D), copy and paste work on nodes.
- **Feedback**: a `feedback` node outputs its input as it was one frame ago,
  and is the only node a wire may loop back into (drawn dashed, amber). Any
  other loop is refused with the reason in the top bar.

## Custom TOPs

Two ways, for two speeds of work.

**In the app: the `wgsl` node.** Its source is edited in the side column
(Cmd/Ctrl+Enter applies). It is ordinary WGSL defining `fn top(uv: vec2f) ->
vec4f` and optionally `struct Params`. Each field of `Params` becomes a param
with a control, mappable like any other; a trailing comment sets the control:

```wgsl
struct Params {
  speed: f32,      // @min 0 @max 4 @default 1
  tint: vec4f,     // @color @default 1,0.55,0.2,1
  mode: i32,       // @enum soft,hard,off
  on: u32,         // @bool @default 1
}

fn top(uv: vec2f) -> vec4f {
  let source = textureSample(in0, smp, uv);
  return source * params.tint * (0.5 + 0.5 * sin(globals.time * params.speed));
}
```

Available: `globals.resolution`, `globals.time`, `globals.dt`,
`globals.frame`, `params`, the sampler `smp`, and textures `in0` to `in3`;
naming an input gives the node that port. Errors are listed under the editor
with line numbers of the node's own source, and the node keeps rendering its
last good shader until the new one compiles. The module handed to the GPU is
plain WGSL (`buildWgslModule` in `src/runtime/wgslTop.ts`), so `naga` can
check one outside the app.

**In the repo: an op file.** Each built-in op is one file in
`src/runtime/ops/`, written with TypeGPU: params declared once (the uniform
struct, the controls and what agents see all come from that list), a typed
bind group layout, and the fragment as a TypeScript function that
`unplugin-typegpu` compiles to WGSL. Copy one, change it, add it to
`registry.ts`:

```ts
const params = defineParams({ amount: p.float(0.05, { min: -0.5, max: 0.5 }) });
const layout = topLayout(params.struct, ["src", "map"]);

export const displace = defineTop({
  type: "displace", category: "filter", summary: "...",
  inputs: ["src", "map"], params, layout,
  fragment: (uv) => {
    "use gpu";
    const m = std.textureSample(layout.$.map, layout.$.smp, uv);
    return std.textureSampleLevel(layout.$.src, layout.$.smp, uv + (m.rg - 0.5) * layout.$.params.amount, 0);
  },
});
```

`animated: true` marks an op that reads `globals.time`, so it renders every
frame. Vector operators (`uv * 2`) type-check because the project's
`typescript` is `tsover`; rules for `'use gpu'` code are in
`node_modules/typegpu/skills/typegpu/SKILL.md`. `npm run check-shaders`
resolves every op and runs naga on the result.

Textures are `rgba16float` at the document's resolution, premultiplied alpha.

## How it is put together

```
src/runtime/    the graph runtime. Needs a GPUDevice; no DOM, no React, no tldraw.
  doc.ts          the document and its commands (each returns its inverse)
  history.ts      undo/redo over commands; a gesture id merges a drag into one step
  runtime.ts      VisualRuntime: document + history + GPU; frame(), texture(), capture()
  ops/            operator definitions (TypeGPU)
  wgslTop.ts      the wgsl node's parser and module builder
  expr.ts         param expressions
  rpc.ts          the tool surface (JSON-RPC, MCP-shaped)
  transport.ts    Transport interface; local pair; WebSocket
src/client/     RuntimeClient: a mirror of the document kept equal by applying
                the same commands, and tool calls. No UI toolkit.
src/host/       the browser as engine host: device, frame loop, canvases
                (presenter), project files, MIDI/pointer signals, webcam/images
src/ui/         React + tldraw. Talks to the runtime only through the client.
server/         dev-server plugins: project files, the WebSocket hub
tools/vn.mjs    command-line client for the hub
```

**The runtime is the engine; the UI is one client of it.** The document
(nodes, wires, params, expressions, code, positions, the output) and its undo
history live in `VisualRuntime`. Everything that changes it is a serializable
command applied through the tool surface in `rpc.ts`, and the UI, an agent and
a script all use that same surface. The UI in the page is connected by an
in-memory transport and keeps a mirror by applying the commands the runtime
broadcasts; it holds no state of its own that the graph needs. So the graph
runs the same with a different UI, a remote one, or none: a host makes a
device, constructs `VisualRuntime`, calls `frame(now)` at its own rate, takes
`texture(id)`, and attaches whatever transports it has to a `RuntimeRpc`.

What a host supplies, and what the browser host (`src/host/`) uses for each:

| Host supplies | Runtime call | Browser host |
| --- | --- | --- |
| a device and a clock | `new VisualRuntime(device)`, `frame(seconds)` | `requestAnimationFrame` |
| somewhere to show textures | `texture(id)`, `blitSource(id)` | `Presenter`: canvases on nodes and the viewer |
| message transports | `rpc.attach(transport, name)` | local pair for the UI; WebSocket to the dev server's hub |
| signals | `setSignal(name, value)` | pointer, Web MIDI |
| named textures for `external` nodes | `setExternalTexture(name, texture)`, `wantedExternals()` | webcam, image URLs |
| PNG encoding (for `node_capture`) | `RpcHost.encodePng` | `OffscreenCanvas` |
| persistence | `snapshot()`, `load(doc)`, `onApplied` | `projects/<name>/project.json` through the dev server |

**Rendering.** Each node owns one texture. Nodes render in dependency order,
and only when something they depend on changed: a param's value (after its
expression), an input's content, or the clock for animated ops. A still graph
draws nothing; the top bar shows how many nodes were drawn in the last frame.

**The canvas follows the document** (`src/ui/canvas/sync.ts`). Node shapes are
made from the document. What the user does to a shape becomes a command (a
drag is one `moveNodes` when it ends; a delete is a `removeNode`; a tldraw
duplicate or paste becomes a real copy), and the canvas then follows the
document like any other client. tldraw's own history is not used, so there is
one undo stack and an agent's edit is undone the same way as the user's.
tldraw's drawing tools are switched off: the canvas holds nodes and wires.

### React rules followed here

- The document mirror is one valtio proxy (`graph` in `src/ui/store.ts`);
  components read it with `useSnapshot` and re-render only for the fields they
  read. A node's shape reads its type, wiring and flags, never its params, so
  dragging a param re-renders that param's row and nothing on the canvas.
- Nothing per-frame goes through React. Thumbnails and the viewer are canvases
  the presenter draws into (only when on screen and changed). Wire positions
  are written to the SVG by a tldraw effect that tracks shape positions. Frame
  rate, undo/redo availability, signal values and the live value of a mapped
  param are written to the DOM from monitor messages (about ten a second).
- tldraw shape props hold only the shape's size and node id.
- In dev, `__vnRenders` in the console counts renders per component;
  `demo/e2e.mjs` asserts that a running graph renders nothing and that a param
  drag does not touch node shapes or wires.

## Driving it from outside

The dev server relays WebSocket clients to the tab that runs the graph
(`server/agentHub.ts`):

```
ws://localhost:5195/vn-ws
```

Messages are JSON-RPC 2.0 in the shape of MCP: `initialize`, `tools/list`,
`tools/call { name, arguments }`. From a shell:

```sh
node tools/vn.mjs tools                                  # every tool with its arguments
node tools/vn.mjs ops_list
node tools/vn.mjs node_add '{"type":"kaleido","from":"level1","output":true}'
node tools/vn.mjs param_set '{"node":"kaleido1","params":{"segments":8}}'
node tools/vn.mjs param_expr '{"node":"kaleido1","param":"rotate","expr":"t * 0.2"}'
node tools/vn.mjs signals_set '{"values":{"energy":0.7}}'
node tools/vn.mjs node_capture '{"node":"kaleido1"}' --out shot.png
node tools/vn.mjs history_undo
```

Tools: `graph_get`, `ops_list`, `graph_apply` (raw commands), `node_add`,
`node_remove`, `nodes_duplicate`, `node_connect`, `node_disconnect`,
`node_move`, `node_rename`, `node_bypass`, `param_set`, `param_expr`,
`node_code` (waits for the compile and returns its errors), `output_set`,
`resolution_set`, `history_undo`, `history_redo`, `signals_set`,
`signals_get`, `status_get`, `transport_set`, `node_capture` (a PNG of any
node), `project_load`, `project_save`. A client that subscribes in
`initialize` (`{ "subscribe": ["doc", "info", "monitor"] }`) gets
`notifications/doc/applied`, `notifications/doc/reset`,
`notifications/nodes/info` and `notifications/monitor`.

The hub has no authentication and the dev server listens on the network: on
an untrusted network, anyone who can reach port 5195 can edit the graph and
compile shaders. The newest tab is the engine; an older one is disconnected
from the hub.

## Not done

- Multi-pass ops (a separable blur, bloom), compute ops, and per-node
  resolution or format. Every node is one pass at the document's size.
- A real code editor for the `wgsl` node (it is a textarea), and code on disk.
- Annotations on the canvas; tldraw's drawing tools are off because shapes
  that are not nodes would sit outside the document and its undo.
- Camera position is not saved; a project opens fitted to the window.
- Subgraphs, node search, wire re-routing, a timeline.
- Video files and audio as sources. `external` covers a webcam and image URLs.
- Only the browser host exists. The runtime has been run only there.
- Web MIDI and the webcam source are written but were not exercised by the
  e2e run (both need a permission prompt).
