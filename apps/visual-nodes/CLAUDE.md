# visual-nodes

A TouchDesigner-like node graph of GPU texture operators in the browser.
Node types can be full applets: TypeScript files in `nodes/` that draw, keep
state and bring their own UI.

Read these before changing anything:

- **[principles.md](principles.md)**: why things are the way they are, and
  the rules to keep when changing them. It comes from the owner's corrections,
  so it takes precedence over what seems neater.
- **[README.md](README.md)**: how the app works, the script type API, the
  agent tools.
- **`skills/visual-nodes-edit/SKILL.md`**: the routine for editing a node type
  or the graph (edit, `check`, report; no browser).
- **`skills/visual-nodes-layout/SKILL.md`**: the routine for tidying a layout.

The three that are easiest to get wrong:

- The owner's dev server runs on port 5195. Never kill it or anything by
  port. For your own test runs: `npx vite --port 5196`, then
  `VN_PORT=5196 node demo/e2e.mjs`, and stop only that process.
- For a node or graph edit, verification is the type-check plus what the
  tool returns (`problems`). No browser, no captures, unless asked.
- A node's UI is free-form and WebGPU is the only GPU API. Do not narrow
  either.
