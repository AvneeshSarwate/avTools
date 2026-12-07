# Working in plaits-preview

Run commands from this directory. Use `npm run type-check` as the default verification step. Stop there for changes whose correctness follows from the types, such as a prop rename carried through all callers. Skip routine browser startup, screenshots and full-app smoke tests.

## Working during a lesson

Reuse the running Vite server and lesson tab. Let Vite deliver CSS and React component edits through hot updates. Keep edits small enough to land in a working state. A change to a shared module or app entry can trigger a full reload, interrupt playback and reset transient state. If a change needs a restart or intentional reload, stage and verify it separately and coordinate the interruption with the user.

Pick the cheapest check that answers the specific question. For live state or UI wiring, use the dev server's MCP endpoint at `http://127.0.0.1:5194/mcp`. From the shell, `npm run --silent live` lists connected tabs. Match the project URL and use its ID in a read-only call such as `npm run --silent live -- get_state '{"tab":"ID"}'` or `npm run --silent live -- inspect_element '{"tab":"ID","selector":"button[title]"}'`. Inspect the selector specific to the change. State includes recent uncaught runtime errors. After a reload, list tabs again. If multiple tabs match, resolve the target before changing selection. Report whether the update was observed live when that matters.

Use the isolated probe for mutating checks. The live store edits the musician's actual project and its undo history, and project changes autosave. Keep transport, audio, selection and project data under the musician's control during verification. For changes spanning persistence, audio scheduling or several modules, exercise the affected paths in a disposable session as needed.

## Design actions for direct verification

Keep React and Konva handlers thin. Put document edits in typed actions in `src/store.ts` so they participate in history. Use the existing queries in `src/model.ts` and `src/session.ts` to inspect their effects. Keep launch policy in `src/launch.ts`. Use existing domain types such as `SynthKind`, `Cell` and `Area` across these boundaries. Validate external input before passing it to typed actions.

For new behavior, make the same operation the UI calls available as an importable function. Give meaningful failure modes an observable return value or error. When callers need to distinguish several expected outcomes, use a discriminated union. When a feature needs live verification, extend the typed operations in `src/liveTools.ts` and register a narrowly scoped tool in `server/liveMcp.ts`. Prefer a query that can observe the postcondition. Keep browser-dependent effects at the edge so a probe can exercise the decision with in-memory state.

## Probe only the behavior that changed

For a new action, calculation or bug fix, run one focused command in addition to type-checking. With Node 22.15+ and app dependencies installed, `npm run --silent probe` reads a module from stdin. Each invocation gets fresh in-memory state. Import the production action, call it, then query the result. For example:

```sh
npm run --silent probe <<'JS'
import assert from 'node:assert/strict';
import { doc } from './src/model.ts';
import { setTempo, undo } from './src/store.ts';

const before = doc.tempo;
const target = before === 137 ? 138 : 137;
setTempo(target);
assert.equal(doc.tempo, target);
undo();
assert.equal(doc.tempo, before);
console.log(JSON.stringify({ target, restored: doc.tempo }));
JS
```

Assert the specific postcondition, including rejection or undo when relevant. Await async operations. An uncaught error or failed assertion returns a nonzero exit status and its stack to the agent. Use a temporary project for persistence checks.

Use a targeted browser check when the acceptance condition depends on rendering, pointer or keyboard event delivery, custom-element wiring, or a real AudioWorklet. Exercise only that interaction. Run the build for changes to bundling or runtime asset delivery.
