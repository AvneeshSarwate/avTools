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

## Scope: do the minimum that was asked

Do only what the user asked for. No creative input and no accidental extras.
If the request is ambiguous, technically or in its intent, ask before
building.

## Testing: the least that gives confidence

(From `apps/sketches/AGENTS.md` and `apps/plaits-preview/AGENTS.md`.)

The user often uses the app live while chatting. For simple changes, run only
the checks needed for confidence. Skip testing entirely when inspection is
enough. Avoid routine browser automation for small edits unless the user asks
for it or the change has a specific behavior that needs verification.

- Use `npm run type-check` as the default verification step. Stop there for
  changes whose correctness follows from the types. Skip routine browser
  startup, screenshots and full-app smoke tests. This holds for changes to
  `src/` as well as to nodes and graphs.
- Pick the cheapest check that answers the specific question. For a new
  calculation, document command or bug fix, that is one focused test
  (`npm test` takes under a second), not `demo/e2e.mjs`.
- Use a targeted browser check only when the acceptance condition depends on
  rendering or on pointer or keyboard event delivery. Exercise only that
  interaction.
- Let Vite deliver edits through hot updates, and keep each edit small enough
  to land in a working state. A change to a shared module or the app entry can
  reload the page and reset transient state.

## Easiest to get wrong

- The owner's dev server runs on port 5195. Never kill it or anything by
  port. For your own test runs: `npx vite --port 5196`, then
  `VN_PORT=5196 node demo/e2e.mjs`, and stop only that process.
- For a node or graph edit, verification is the type-check plus what the
  tool returns (`problems`). No browser, no captures, unless asked.
- A node's UI is free-form and WebGPU is the only GPU API. Do not narrow
  either.
