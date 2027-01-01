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
npm test               # document, history, expression and WGSL-parser tests (Node, no GPU)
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
- **Node header**: **i** shows the size and pixel format of its picture,
  **B** bypasses (the first input passes through), **O**
  makes the node the output, outlined green and shown behind the graph, as
  large as fits the canvas area; panning and zooming do not move it. The **O** key
  does the same for the selected node. **Output**
  in the top bar hides it, and the button beside it shows it full screen. The
  amber dot marks a node that renders every frame.
- **Params**: select a node; its params are in the properties panel. Drag a number
  sideways (Shift for fine), double-click it to type, double-click a param's
  name to put it back to its default. Right-click or Alt-click a colour to copy
  it or paste one.
- **Mapping a param**: every param keeps a plain value and, if you give it
  one, a function. **fx** switches between them, and neither is lost (an amber
  *fx* means a function is kept but off). The first time, the function is just
  the value; clearing its text deletes it. A function is one line of
  JavaScript evaluated every frame in place of the value: `0.5 + 0.5 * sin(t)`,
  `v * sig("midi/cc/1")`, `[cos(t), sin(t)]` for a vector. In scope: `t`,
  `dt`, `frame`, `v` (the param's own value), `sig(name, fallback)`,
  everything in `Math`, and `sinN`, `cosN` (sin and cos,
  but 0 to 1), `lerp`, `clamp`, `fract`, `smoothstep`, `tri`,
  `pulse` (`src/runtime/expr.ts`). Names are coloured by what they are (`v`
  blue, time amber, built-ins purple, `sig` green, script nodes and channels
  teal, unknown ones underlined red); hover one for what it does or its value
  now.
- **Script nodes** (`lfo`, `beat`, and whatever is in `nodes/`) have no
  picture. They keep **channels**, numbers that any param's expression reads
  by the node's name: `lfo1.sine`, `0.2 + 0.1 * beat1.pulse`. A dotted line
  joins a script node to each node that reads it; the script node runs first
  each frame, and a read that would make a loop is refused. Renaming a script
  node rewrites the expressions that read it.
- **Comments** (`comment` in the palette) are notes on the canvas, in Markdown
  by default (the `format` param switches to plain text). Double-click one to
  edit it in place (Cmd/Ctrl+Enter or clicking away keeps the text, Escape
  drops it); drag its corners to resize it. They are nodes in the document, so
  they save, undo and can be written by an agent like anything else.
- **Tidy** in the top bar lays the graph out left to right by what feeds what,
  as one undo step (see "Layout" below).
- **Code** of the selected node is at the bottom of the properties panel: editable
  for `wgsl` nodes and script types, read-only for built-in ops.
- **Signals** are named live numbers that expressions read with `sig`. The
  browser provides `mouse/x`, `mouse/y`, `mouse/down`, and with **MIDI** on,
  `midi/cc/<n>`, `midi/note/<n>`, `midi/note`, `midi/velocity`, `midi/bend`.
  Anything else can set its own over the WebSocket (`signals_set`). With
  nothing selected, the properties panel lists them with their values.
- **Undo / redo** (Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z) cover everything in the
  document: nodes, wires, params, expressions, code, positions. A drag is one
  step. Delete, duplicate (Cmd/Ctrl+D), copy and paste work on nodes.
- **Feedback**: a `feedback` node outputs its input as it was one frame ago,
  and is the only node a wire may loop back into (drawn dashed, amber). Any
  other loop is refused with the reason in the top bar.

## Script nodes

A script node type is one TypeScript file in `nodes/`, the folder beside
`src/`: the tool is in `src/`, what you make with it is in `nodes/` and
`projects/`. The file's name is the type's name.

```ts
// nodes/beat.ts
import { defineScript, p } from "@vn/script";

export default defineScript({
  summary: "Beat counter and a decaying pulse on each beat.",
  channels: { count: 0, pulse: 0 },                  // names and starting values
  params: { bpm: p.float(120, { min: 20, max: 300 }), decay: p.float(4, { min: 0.1, max: 20 }) },
  setup({ ch, params, launch }) {                    // once per node
    launch(async (ctx) => {                          // packages/core-timing
      while (true) {
        ctx.setBpm(params.bpm);
        await ctx.wait(1);
        ch.count += 1;
        ch.pulse = 1;
      }
    });
    return ({ dt }) => {                             // every frame (optional)
      ch.pulse *= Math.exp(-params.decay * dt);
    };
  },
});
```

- `channels` are declared, so `ch` is typed (a misspelt channel is a type
  error, and an error at run time), and readers know what is there before the
  first frame. A channel is a number, or an array of numbers for a vector
  param (`shape1.center = "mover1.pos"`).
- `params` are ordinary params: controls in the inspector, saved in the
  project, mappable with expressions. That is also how one script reads
  another: give it a param and map it (`lfo2.rate = "1 + lfo1.tri"`).
- `setup` also gets `clock` (`t`, `dt`, `frame`, current whenever read) and
  `sig(name)`. Blocks started with `launch` are cancelled when the node goes
  away or the file is edited; they run on wall-clock time and do not pause
  with the transport.
- The project file holds only the node (its type, params and expressions).
  The code is the file, shared by every node of the type in every project.

**Applets.** Channels are one part a type can have. The others, all
optional, make a node a small program of its own (`nodes/pen.tsx` has every
one in 170 lines; `nodes/pressure.tsx` is apps/sketches' pointer-pressure
study as a node, in the `pressure` project):

| part | |
|---|---|
| `picture: true` | It draws. `setup` hands `ctx.picture(canvas)` any canvas (2D, WebGL, p5's, three's); it is copied into the node's texture every frame, so the node wires, shows and captures like any other. `ctx.resolution` is the size to make it. |
| `ctx.gpu` | For a type that draws with WebGPU: the graph's own device (`gpu.root`, TypeGPU's root), the texture format, and `gpu.target()`, the node's texture to render into each frame. No canvas, no copy. `nodes/pressure.tsx` draws its ink this way. |
| `inputs: ["src"]` | Pictures it takes, each a port. For a type that draws with `ctx.gpu`: `gpu.input("src")` is that picture's texture view this frame, or null. `nodes/grade.ts` works this way. |
| `@vn/p5` | `return sketch(ctx, (p) => { p.draw = () => {...}; })`: p5 in instance mode on an off-screen canvas, one `draw` per graph frame. Type files import p5 only from here, so another p5 (a headless one) is one alias away. |
| `state` | Saved JSON, in the project file, undoable. `ctx.state`, `ctx.setState(next)` (one undo step), `ctx.onState(fn)` for changes from outside (the UI, undo, an agent); it is not called for the node's own `setState`. |
| `ui` | A store per node for what only the UI knows (which pointers are down, an open tab), shared by the two components below: `node.ui` to read and write directly, `node.useUi()` in React. Never saved; the running half never sees it. |
| `Panel` | A React component shown in the properties panel. Anything at all. `<node.Param name="rate" label="speed" />` puts the app's own row for a param (control, fx, reset) wherever the Panel wants it. For a drag of your own, `startDrag` from `@vn/ui` follows one finger, pen or mouse. |
| `Preview` | A React component laid over the node's preview, the same size: draw on it, take the pointer. `<node.Input name="src" />` shows the picture wired into an input. |
| `controls: false` | Hide the standard param controls when the Panel is the whole UI. |

The two halves stay apart. `setup` is the running half: it works with no UI
on screen. `Panel` and `Preview` get a `node` handle and nothing else:
`node.useParams()` and `node.useState()` (valtio-backed hooks: a component
re-renders only for what it read), `node.setParam`, `node.setState`,
`node.send(message)` (arrives at `ctx.onMessage`; for what is too frequent to
save, like pen samples), and `node.onFrame(fn)` for per-frame values outside
React. What a component throws is shown in its place and listed in
`problems`. `ctx.onDispose(fn)` cleans up what `setup` made when the node
goes away or its file is edited.

The properties panel lies over the canvas, pinned to the top right corner and
as tall as what is open in it. Drag its left edge to resize it, `»` or the **P**
key collapses it to a button (P again brings it back), `⧉` floats it (drag its bar), `↗` opens it in a browser window
of its own, at the size the panel has then (close that window, or press `⇤`, to pin it again). Preview, the
type's panel, Properties, Channels and Code each fold; Preview and Code start
folded. All of that but the separate window is remembered in the browser.

**Helpers.** A type owns its helper modules: put them in a folder named
after it (`nodes/pressure/` beside `nodes/pressure.tsx`). Only top-level files
are types. `check` type-checks the folders too, and an edit to a helper swaps
the type like an edit to its file. Nothing in `nodes/` imports from another
app.

**Editing.** Save the file, from your editor, from the code view in the
inspector (select a script node; Cmd/Ctrl+Enter applies), or from an agent
with `script_type_write`. Vite hot-updates the page: nodes of that type start
over with the new code, and nothing else reloads (pictures, feedback, undo
history and other scripts carry on). Deleting the file leaves its nodes
saying "unknown op type" until it is back.

**Type checking.** `npm run type-check` covers `nodes/`. Writing through the
inspector or `script_type_write` also returns the checker's errors for that
file (line, column, message) from a language service the dev server keeps
warm. The code runs whether or not it type-checks, as with any Vite module.

**Why files and not code in the project.** These are TypeScript with imports,
written mostly by agents: as files they get the real compiler, real imports
and source maps for nothing, an agent edits them with the tools it already
has, and a host without a dev server (a static build, a headless embed) just
bundles them, with nothing dynamic left. The cost is that a code edit is not
on the app's undo stack and is not saved inside `project.json`. The `wgsl`
node stays the other way round (source in the project, compiled in the page)
because the GPU is the compiler there.

## Custom TOPs

Two ways, for two speeds of work.

**In the app: the `wgsl` node.** Its source is edited in the properties panel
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

Textures have premultiplied alpha. Their size and format are per node:

### Size and format of a node

**Common**, in the properties panel, has the size and pixel format of the
node's texture, with TouchDesigner's names and choices:

- `outputResolution`: `useinput` (the default), `eighth`, `quarter`, `half`,
  `2x`, `4x`, `8x` of the input's size; `fit` (scale to fit inside
  `resolution`), `limit` (only shrink to fit) or `custom` (exactly
  `resolution`).
- `format`: `useinput` (the default) or a pixel format. Only those the GPU
  can do are offered.

The input is the first wired one; in a feedback loop, the first from outside
the loop. A node with no input takes the graph's resolution and `rgba16float`.
`globals.resolution` and `ctx.resolution` are the node's own size, so a shader
that reads with `textureLoad` must allow for an input of another size
(`textureDimensions(in0)`); `textureSample` needs no care. A new size or
format starts a script node over and empties a feedback node. Agents use
`g.common(node, { ... })`. The rules are in `src/runtime/common.ts`.

## How it is put together

```
nodes/          script node types, one TypeScript file each (yours, not the tool's)
projects/       project files
src/runtime/    the graph runtime. Needs a GPUDevice; no DOM, no React, no tldraw.
  doc.ts          the document and its commands (each returns its inverse)
  common.ts       size and pixel format of each node's texture
  history.ts      undo/redo over commands; a gesture id merges a drag into one step
  runtime.ts      VisualRuntime: document + history + GPU; frame(), texture(), capture()
  ops/            operator definitions (TypeGPU)
  wgslTop.ts      the wgsl node's parser and module builder
  expr.ts         param expressions
  refs.ts         which node names an expression reads (acorn), and renaming them
  script.ts       defineScript: what a file in nodes/ is written against
  layout.ts       node geometry, the tidy-up, layout problems, the layout drawing
  rpc.ts          the tool surface (JSON-RPC, MCP-shaped)
  transport.ts    Transport interface; local pair; WebSocket
src/client/     RuntimeClient: a mirror of the document kept equal by applying
                the same commands, and tool calls. No UI toolkit.
src/host/       the browser as engine host: device, frame loop, canvases
                (presenter), project files, MIDI/pointer signals, webcam/images,
                loading nodes/ and hot-swapping it (nodeTypes.ts)
src/ui/         React + tldraw. Talks to the runtime only through the client.
server/         dev-server plugins: project files, nodes/ files with type
                checking, the WebSocket hub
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
| script types | `setScriptTypes(defs)` | every file in `nodes/`, again on each hot update |
| PNG encoding (for `node_capture`) | `RpcHost.encodePng` | `OffscreenCanvas` |
| persistence | `snapshot()`, `load(doc)`, `onApplied` | `projects/<name>/project.json` through the dev server |

**Channel reads are dependencies.** An expression is parsed (acorn) for the
names it reads and does not define; the ones that are script nodes become
references to those nodes' channels. That is static, so it is known when the
expression is set, not discovered while it runs: the frame order is a
topological sort over wires and reads together, a read that closes a loop is
refused by the same check that refuses a wire loop, and the references are
bound again whenever nodes are added, removed or renamed. A read of a channel
that does not exist, or of a node that has gone, is an error on that param,
which then uses its own value.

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

## Driving it from an agent

The tools live in the tab that runs the graph (`src/runtime/rpc.ts`). Two
ways in, both through the dev server's WebSocket hub (`server/agentHub.ts`,
`ws://localhost:5195/vn-ws`, JSON-RPC 2.0 in the shape of MCP):

- **MCP over stdio**: `tools/vn-mcp.mjs`. The repo's `.mcp.json` registers it
  as `visual-nodes` for Claude Code; elsewhere,
  `claude mcp add visual-nodes -- node apps/visual-nodes/tools/vn-mcp.mjs`.
  It starts whether or not the app is running and tells the client to list
  the tools again when the app comes up.
- **A shell**: `node tools/vn.mjs <tool> '<json>' [--out file.png]`;
  `node tools/vn.mjs tools` lists them.

The surface is built for one loop: change something, read the answer, done.

| tool | |
|---|---|
| `graph_get` | the document, each node's info, script channels, `problems` |
| `ops_list` | every operator type with its inputs, params and channels |
| `graph_edit { code }` | JavaScript against `g` (`g.add`, `g.set`, `g.map`, `g.connect`, `g.remove`, `g.rename`, `g.move`, `g.code`, `g.tidy`, ...; the tool's description is the reference). One call is one undo step; if the code throws, nothing is changed |
| `script_type_read` / `script_type_write` | a type's TypeScript; writing type-checks it and swaps it in |
| `settings { editStepMs? }` | the gap between a `graph_edit`'s steps as they appear on the canvas (default 80 ms, 0 for all at once; at most about 4 s per edit); kept in the browser. `graph_edit`'s own `stepMs` overrides it for one call |
| `check` | after editing files in `nodes/` directly: type errors for every type file, whether the page has them, `problems` |
| `signals_set` | named numbers that expressions read with `sig()` |
| `history_undo` / `history_redo` | |
| `node_capture`, `layout_picture` | pictures, for when looking is asked for |

Every tool that changes something waits for what it set going (shader
compiles, the hot swap of a type file, two frames) and returns `problems`:
each node that is not running, each param whose expression fails, each type
file that did not load, with the message. Empty means it works. That, plus
the type checker, is the whole verification an agent needs: a script that
throws, a channel that goes NaN, a read of a channel that does not exist and a
WGSL error all come back from the call that caused them. A hidden tab keeps
running (on a timer, since it gets no animation frames), so this holds with
the window in the background.

`skills/visual-nodes-edit/SKILL.md` tells an agent exactly that and no more.
(Skills here are tracked copies: put the folders in `.claude/skills/` at the
repo root, which git ignores, for Claude Code to use them.)

The finer-grained tools the UI itself calls (`node_add`, `param_set`,
`graph_apply`, `project_load`, ...) are still callable but not listed. A
client that subscribes in `initialize`
(`{ "subscribe": ["doc", "info", "monitor"] }`) gets
`notifications/doc/applied`, `notifications/doc/reset`,
`notifications/nodes/info` and `notifications/monitor`.

The hub has no authentication and the dev server listens on the network: on
an untrusted network, anyone who can reach port 5195 can edit the graph, run
JavaScript in the tab (`graph_edit`) and write files in `nodes/`. The newest
tab is the engine; an older one is disconnected from the hub.

## Layout

Three tools, built so an agent can clean a layout up without seeing the
browser (`src/runtime/layout.ts`, no DOM):

- `g.tidy()` in `graph_edit` (the Tidy button) is deterministic: columns by longest dependency path (wires
  and channel reads; a wire into a feedback node does not count), a source one
  column before what it feeds, rows in their current order pulled towards what
  feeds them, the block's top left where it was. Running it twice changes
  nothing. Comments are not laid out; each moves with its nearest node.
- `layout_picture` returns a PNG drawn from the document: a labelled box per
  node at its canvas position, wires, dotted reads, comments, and a grid in
  canvas coordinates. With it come each node's box and a list of problems
  (overlaps, wires running right to left, a comment partly covering a node).
- `g.move` places what needs judgement.

`skills/visual-nodes-layout/SKILL.md` is the routine for an agent: look, tidy, look again, fix comments and hidden wires by hand, stop
when the problem list is empty.

## Not done

- Multi-pass ops (a separable blur, bloom) and compute ops. Every node is one
  pass.
- A real code editor for the `wgsl` node (it is a textarea), and code on disk.
- Free drawing on the canvas; tldraw's drawing tools are off because shapes
  that are not nodes would sit outside the document and its undo. Notes are
  `comment` nodes.
- Camera position is not saved; a project opens fitted to the window.
- Subgraphs, node search, wire re-routing, a timeline.
- Video files and audio as sources. `external` covers a webcam and image URLs.
- Layout: the tidy-up does not place comments well (they can end up over
  nodes; the problem list says so) and does not route wires around nodes.
- Comments: no images, no per-note colour; raw HTML in the text is shown as
  text on purpose.
- Applets: only a type that draws with `ctx.gpu` can take wired inputs. One
  that draws on a canvas cannot read them (reading a GPU texture back every
  frame is slow); composite after it instead. Large state
  (a long drawing) is stored whole in `project.json` and rewritten on every
  change. 
  The panel cannot be pinned to one node while another is
  selected. - Script nodes: a script cannot read another's channels inside its code, only
  through a mapped param; there is no per-project type folder (every type is
  shared); the code view is one narrow column; timing blocks ignore pause.
- Code as a param kind and a p5-style sketch node type (the general "node
  type = a file with create/cook/dispose and optional UI" contract).
- Only the browser host exists. The runtime has been run only there.
- Web MIDI and the webcam source are written but were not exercised by the
  e2e run (both need a permission prompt).
