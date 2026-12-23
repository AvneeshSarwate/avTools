# Principles

Why visual-nodes is built the way it is, written down from the corrections
its owner made while it was being built. Each one is a rule, the reason for
it, and what it means in practice. Where a line is an agent's reading rather
than something the owner said, it is marked "(reading)".

The README says how the app works. This file says what to hold on to when
changing it.

## What this is

1. **A sketching environment, not a product.** It is meant to be forked and
   iterated on. The goal is to accumulate many small experiments quickly
   while staying in "creative mode".
   - Prefer the direct thing that works now over the general thing.
   - Do not extract shared tools or abstractions between node types until
     there is a reason. A sweep now and then pulls out what has proved common.

2. **The tool and the creative code are kept apart in the tree.** `src/` is
   the tool. `nodes/` is idiosyncratic project code: one file per node type,
   with a folder of the same name for its helpers.
   - A node type owns its helpers. Small duplicated code between types is fine.
   - Someone cloning the repo should be able to tell the two apart at a glance.

3. **The app is self-contained.** Nothing in visual-nodes imports from another
   app in the repo.
   - To reuse code from a sketch elsewhere, copy it into the node's own folder.
   - Before porting from another app, pull and read what is on `main` now.
     Do not assume the version you read earlier is current.

## Nodes are applets

4. **A node's UI can be anything. This is a hard requirement.** A node type
   may bring fully free-form UI: any markup, its own canvases, its own
   listeners, drawing and interaction directly on the preview. Shared helpers
   are a convenience, never a boundary. music-runners works the same way.
   - Never design a node UI API as "a set of supported controls" or
     "events the framework forwards". Give the node the surface and get out
     of the way.
   - The custom UI may sit beside the standard param controls or replace them.

5. **Runtime and UI stay separate anyway.** The running half of a node works
   with no UI mounted. The UI half reaches the node only through its handle.
   - Free-form UI is not a reason to let UI code touch the runtime, or the
     runtime touch React or the app's DOM.

6. **Code nodes are TypeScript files, hot-swapped, and their code is visible
   in the app.** Types are files in `nodes/`, not code stored in the project.
   The project file holds data flow, params and state.
   - Hot reload of a type, or even of the page, is acceptable: little state is
     at stake.
   - Headless running is the one path that must be "traditionally solid". It
     has no code reload, so it has no dynamism to get wrong.
   - Code shown in the UI is syntax-highlighted. It is there to be read.

7. **Everything GPU is WebGPU.** No WebGL anywhere, including inside ported
   sketches. A node that draws with the GPU uses the graph's own device and
   renders into its own texture.
   - If a port would bring WebGL in, port the renderer; do not wrap it.

8. **Saved state does not have to be JSON.** When a node's state is large
   (long drawings, big arrays), write a small custom serialization rather
   than accept slow or bloated saves.

## Fix it in the framework

9. **If a node needs a workaround, the framework is missing something.** A
   flag in a node to dodge framework behaviour, or module-level state to share
   data between a node's own components, is a hack. Find the proper version
   and put it in the framework.
   - Example: a node's own `setState` used to echo back through `onState`.
     The fix was the framework not echoing, not a guard in the node.
   - Porting a real sketch is a good way to find these. Report the frictions
     it turns up.

10. **Correct by construction.** The API should make wrong code fail to
    type-check, and should need as few hidden concepts as possible. An agent
    should not have to have read a README to use it correctly.
    - One obvious way to do each thing.
    - Errors name the node, the place and the fix, and arrive unprompted.
    - The aim: if it type-checks, it works, creative intent aside.

11. **Dependencies are visible.** Anything one node reads from another shows
    on the canvas (wires, dotted lines for channel reads), is ordered
    correctly each frame, and survives renames. Do this robustly or not at all.

## Working with agents

12. **Agents write most of the code, through the tools.** So the tools must
    return what an agent needs to know it worked: type errors, load failures,
    runtime errors, all from the call that caused them.
    - If a tool cannot tell an agent whether an edit worked, that is a gap in
      the tool. Fix the tool; do not go and look.

13. **Bare-minimum verification when editing nodes or the graph.** The owner
    iterates live and judges results by eye. Type-check, read what the tool
    returned, report in a line or two.
    - No browser launch, no sampling values, no captures, no test suite, for
      a node or graph edit.
    - Visual checks only when asked.
    - The same goes for changes to the framework: the cheapest check that
      answers the question, and a browser only for the one interaction that
      needs it. See "Testing" in CLAUDE.md.

14. **Agents should be able to see without computer use.** Where visual
    judgement helps (layout), give the agent a deterministic tool plus a
    simplified rendered picture from the document, rather than requiring
    screenshots of the browser.

15. **A person watching should be able to follow what an agent does.** Big
    edits appear step by step by default, at a low delay. It is a setting the
    person can turn off or change.

16. **Never kill the owner's dev server.** They keep `npm run dev` running on
    5195 and work in it. Do not kill processes by port.
    - Use the running server, or start your own on another port and stop only
      that process.
    - Remember your edits hot-reload into their page: a syntax error in a
      source file breaks their session at once.

## UI

17. **React performance is designed in, then audited.** UI state goes through
    a state library that makes correct re-rendering the default (valtio here).
    Per-frame data stays out of React. Performance audits are occasional
    passes, not something to police in every node.

18. **The properties panel is a popover, not a column.** The graph and the
   output behind it get the full page width. The panel is pinned over them and
   only as tall as what is open in it; Preview and Code are usually folded. It
   resizes, collapses, floats, and pops out into its own window.

## Demos

19. **The default project is a minimal demo of every interaction**, with a
    note beside each. When a new kind of interaction is added, add it there.

20. **Demo content should be something you would actually want.** Do not wire
    up an effect just to show that a feature exists.
    - Example: mapping pen pressure to chromatic aberration made the whole
      picture shift every time the pen touched down. It demonstrated a mapping
      and fought the drawing.
    - Ask what it will feel like in use before adding a mapping. (reading)
