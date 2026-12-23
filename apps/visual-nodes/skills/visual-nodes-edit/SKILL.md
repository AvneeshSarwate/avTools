---
name: visual-nodes-edit
description: Change a visual-nodes graph or one of its node types (apps/visual-nodes) - add or modify a script type in nodes/, add a param or channel, add, wire or map nodes, edit a wgsl node. Use for any "make node X do Y" request on that app.
---

# Editing visual-nodes

The person is iterating live and watching the app. Be fast: make the change,
read what the tool returns, say what changed in a line or two.

**Verification is what the tools return, nothing more.** Every tool that
changes something answers with `problems` (and type errors, for code). Empty
means it type-checks, loaded and is running without errors. Do not open a
browser, capture a node, sample channels, run the test suite or write a script
to confirm it. Look (`node_capture`, `layout_picture`) only when asked to.

Tools are the `visual-nodes` MCP server (`.mcp.json`); without it,
`node apps/visual-nodes/tools/vn.mjs <tool> '<json>'` calls the same ones.

## A node type's code (nodes/<type>.ts)

1. Edit the file (or `script_type_write`). `script_type_read` of `lfo` or
   `beat` shows the shape; `src/runtime/script.ts` is the whole API.
2. Call `check`. `ok: true` is done. Otherwise fix what it lists:
   `typeErrors` (file, line, message), `notLoaded`, `problems`.

A type is as much of an applet as it needs; every part is optional:
`channels`, `params`, `picture: true` (it draws: `ctx.picture(canvas)`, or
`sketch(ctx, ...)` from `@vn/p5`), `state` (saved, undoable JSON), and its own
UI as React components, `Panel` (properties panel) and `Preview` (over the node's
preview, takes the pointer). `nodes/pen.tsx` is the small example of all of
them; `nodes/pressure.tsx` is a large one. Keep the two halves apart: `setup`
never touches the DOM of the app or React, and the components reach the node
only through the `node` handle they are given (`useParams`, `useState`,
`setState`, `setParam`, `send`, `onFrame`). The components are free-form:
any markup, any canvas, any listeners. For per-frame drawing use
`node.onFrame` or your own canvas loop, not React state.

One file is one type: every node of it, in every project, runs that code. A
new param starts at its default on existing nodes, so pick a default that
keeps their behaviour.

## The graph

`graph_get` to see it, then one `graph_edit` call with all the changes: it is
one undo step, and if any line throws nothing is changed. Its description
lists everything on `g`. Fix whatever `problems` names and call it again.

The steps of a `graph_edit` appear on the canvas a moment apart so the person
can follow a big edit. If they ask for that off, slower or faster, call
`settings` with `editStepMs` (0 is off); it is remembered. Do not pass
`stepMs` on each call unless they ask for it once.

## If the tools say the app is not reachable

Say so and stop; do not start it yourself.

## Reporting

What changed, and anything the person would not expect (a default that alters
existing nodes, something refused). No account of how it was checked.
