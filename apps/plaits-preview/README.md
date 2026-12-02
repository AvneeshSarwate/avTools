# Plaits Preview

Up to four instances of the Plaits browser engine (`packages/plaits`), each
with its patch editor and a looping clip, played from one piano roll. For
trying patches and MPE expression without external MIDI.

```sh
npm install
npm run dev        # http://localhost:5194
```

Click **Start audio** (browsers start audio on a click), then **Play** (or
Space).

## Instances and clips

- **Tabs**: one per instance (up to four). Click to focus, double-click
  to rename, **M**/**S** to mute or solo, the bin to remove, **+** to add.
  The number on a tab is its sounding voices.
- **Editor**: the `<plaits-editor>` webcomponent from `packages/plaits/ui`.
  It edits the focused instance's patch, and switching tabs loads that
  instance's patch into it.
- **Clips**: each instance owns one clip with its own loop length (**Loop**,
  in bars). All clips loop against one transport, so a 3-bar clip phases
  against a 4-bar one. Notes are cut at their loop's end.
- **Tempo** drives the transport and every instance's Tempo parameter, which
  tempo-synced LFOs follow.

## The piano roll

The music-runners roll, copied into `src/pianoRoll` so it can change here
freely. It adds multi-clip editing after Ableton Live:

- The focused clip's notes are drawn in its colour and are the ones you
  edit.
- The other clips' notes show grey in the background. Hovering one shows
  its whole clip in colour.
- The strip above the grid has one bar per clip, showing its loop. The
  focused clip's bar is solid.
- Clicking a background note or a bar focuses that clip and its tab.

MPE editing is the roll's own: switch to **MPE** to draw per-note pitch,
pressure and timbre curves. Playback sends them to the engine as per-note
expressions (pitch → tuning, pressure → pressure, timbre → brightness, which
the engine's matrix calls Slide).


## Undo

There is one history for the whole page (`src/store.ts`, `src/history.ts`).
Every edit of the project is an action in `store.ts` and is one undo step:

- notes;
- loop length;
- patch edits (a whole knob or matrix drag is one step, however slow);
- presets;
- add, remove, rename, mute and solo of instances;
- tempo.

Ways to undo and redo:

- Cmd-Z / Shift-Cmd-Z (Ctrl-Z / Ctrl-Shift-Z / Ctrl-Y) anywhere: in the roll,
  in the patch editor, or on the page. Text fields keep their own text undo.
- The arrows in the top bar, the roll's toolbar and the editor's title bar.

Undo and redo jump to the tab whose clip or patch they change. Switching tabs,
playback, MIDI and audio settings are not undoable. Loading a project clears
the history.

The editor keeps no history of its own. It reports a gesture id with each
edit and passes undo keys to the page (see `packages/plaits/README.md`,
"External undo"). The audio engine follows the document's patches by diffing
them, so undo reaches the synth the same way an edit does.

## Live input

- **MIDI**: pick a port. Raw MIDI goes to the focused instance, and its
  MIDI mode (MPE or Standard, in the editor's title bar) decides how it is
  read.
- **Keys** (on by default): the computer keyboard plays the focused instance.
  `A W S E D F T G Y H U J K O L P ; '` play notes and `Z`/`X` change the
  octave, except while a field or the roll has focus.
- The roll's keyboard column plays notes too.

## Saving

This works as in `apps/sketches`. With the dev server, projects autosave to
`projects/<name>/project.json` (`?project=<name>` chooses one; the top bar
creates and switches projects). A static build opens the committed copy of
the project and saves to and loads from JSON files.

## Playback

`src/engine.ts` runs one `PlaitsNode` per instance and a look-ahead
scheduler:

- Every 25 ms it turns the next 120 ms of notes into timed engine events
  (`PlaitsNode.schedule`, sample-accurate in the AudioWorklet).
- Expression curves are sampled every 10 ms.
- Stop drops anything still queued (`clearScheduled`) and releases every voice.

The engine's runtime files (worklet, Emscripten glue, Wasm) are served under
`<base>plaits/` by the plugin in `vite.config.ts`, and copied into the build.

## Deploying

`tools/deploy-pages.sh` builds it with the other static apps (`plaits-preview`
is in its `APPS` list).
