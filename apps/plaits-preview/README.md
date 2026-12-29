# Plaits Preview

Up to four instrument instances, each playing the Plaits browser engine
(`packages/plaits`), the LXR-02 drum voices (`packages/lxr`), the Six Sines
FM synth (`packages/six-sines`) or the circuit-modelled Circuit Synth
(`packages/circuit-synth-web`), with a patch editor, a session grid of clips and a piano roll. For trying patches and MPE
expression without external MIDI.

```sh
npm install
npm run dev        # http://localhost:5194
```

Click **Start audio** (browsers start audio on a click), then **Play** (or
Space).

## Native audio

`npm run dev` also builds and runs the native CLAP host (`packages/native-audio`; the first time builds its plugins, about
a minute). **Native** in the top bar moves the audio there and back: every instrument, effect chain, sidechain and the
master follow the document in the host as they do in the page, each instance rendered in its own thread. The transport,
clips and MIDI input stay in the page. Without the host (a static build) the button is not shown.

## Live development tools

`npm run dev` also serves a loopback-only Streamable HTTP MCP endpoint at `http://127.0.0.1:5194/mcp`. Open the app in a browser to register its tab. MCP clients can discover the available operations with `tools/list`. From this directory the same tools are available without client configuration:

```sh
npm run --silent live
npm run --silent live -- get_state '{"tab":"ID"}'
npm run --silent live -- inspect_element '{"tab":"ID","selector":"button"}'
npm run --silent live -- select_cell '{"tab":"ID","col":0,"row":1}'
```

Use the ID from the first command. The last command changes that tab's selection. Tool failures return a nonzero CLI exit code. The endpoint and tab bridge are dev-only.

## Instances, clips and the session grid

- **Tabs**: one per instance (up to four). Click to focus, double-click
  to rename, **M**/**S** to mute or solo, the bin to remove, and **+** (after
  the last tab) to add an instance of the instrument you pick. The number on a
  tab is its sounding voices.
- **⇄** on a tab swaps what that instance plays. Its clips stay; the patch it
  had is kept and comes back when you swap back (undoable).
- **Editor**: the focused instance's instrument editor, `<plaits-editor>`
  (`packages/plaits/ui`), `<lxr-editor>` (`packages/lxr/ui`),
  `<six-sines-editor>` (`packages/six-sines/ui`) or `<circuit-synth-editor>`
  (`packages/circuit-synth-web/ui`). It edits that instance's
  patch, and switching tabs loads that instance's patch into it.
- **Six Sines** patches are a native preset (`.sxsnp`, from its preset browser,
  Import, Init, or a wavetable or name edit) plus the parameters changed since,
  so knob edits stay small in the project and its history (`src/sixSines.ts`).
  Its factory presets are served from `<base>six-sines/ui/presets/`.
- **LXR Drums** plays one LXR-02 drum voice (Kick, Tom, Snare, Cymbal or
  HiHat, picked in its editor, each keeping its settings). Notes transpose it
  around C4 (Key Track), so the roll repitches it; drums are one-shot, so note
  lengths do not matter.
- **Circuit Synth** is the CLAP plugin's engine and editor in the browser. Its
  Load file and Save file read and write the plugin's own `.cspreset` presets.
  Raw MIDI input is read as standard MIDI, not MPE; the roll's per-note
  curves work.
- **Tempo** drives the transport and every Plaits and LXR instance's Tempo
  parameter, which tempo-synced LFOs follow (Six Sines and Circuit Synth have none).

The **session grid** (after Ableton Live's Session View) has a column per
instance and a row per scene. Each slot holds one clip with its own loop
length. Clips in a column are shades of the instance's colour.

- **Launching**: the ▶ on a clip launches it, and the ▶ of a scene launches
  that row (a column with an empty slot there stops). Launches land on the
  next boundary of the launch quantization chosen in the top bar (None to 8
  bars). A launched clip plays from its start and loops at its own length.
  Launching with the transport stopped starts it.
- **One clip per column**: launching a clip stops the one its column was
  playing, at the same boundary. This rule is only in the launch actions
  (`src/launch.ts`); the engine plays any number of clips per instance.
- **Stopping**: the ■ in an empty slot or under a column stops that column,
  and **Stop All Clips** stops every clip (both quantized). The transport's
  stop (Space) stops everything at once.
- **Selecting** is by area only: click a clip; Shift-click (or Shift-arrows)
  extends a rectangle from the anchor; drag out from an empty slot. Clicking
  a scene's name selects its row.
- **Editing**: double-click an empty slot to create a clip, and double-click
  a clip (or Cmd-R) to rename it. Drag clips to move them (Alt-drag copies).
  Delete removes the selection. Cmd-C, Cmd-X and Cmd-V copy, cut and paste
  at the selected slot. Cmd-D duplicates the selection into new scenes right
  below it. Hover a scene for **+** (insert below) and **×** (delete); Cmd-I
  inserts below the selection. Double-click a scene name to rename it. All
  of these are undoable.

## Effects

Under the instrument's editor are two chains of audio effects: the focused
instance's and the master's. Add with +, click one to open its editor, drag to
reorder or to move it to the other chain, and use its lamp to switch it off.
The Sidechain menu beside the Character Compressor's editor picks another instance to drive it (its
sound before effects and mute).

The effects are in [`packages/fx`](../../packages/fx/README.md), built in
[fx-kit](https://github.com/AvneeshSarwate/fx-kit). `src/fxChain.ts` runs a
chain, `src/Effects.tsx` shows it, and each effect's patch is in the project
(`Instance.fx`, `PreviewDoc.fx`), so undo and saving cover it.

The ⓘ in the top bar lists the projects behind every instrument and effect
(`src/About.tsx`; the effects' part comes from their `build.json`).

## Text sequencer

Write one clip per line, using its name from any instrument. Double-click a clip name in the grid to rename it. Names must be unique among clips you refer to. Quote names containing spaces.

```text
clip1 x_2 t_3
"bass fill" t_-1
```

The first line plays two loops of clip1, three semitones up. The second plays one loop of “bass fill,” one semitone down. Both play through their original instruments. Blank lines are skipped. Each column loops independently, beginning on the same beat when you press **Run sequence**. **+ Column** adds another part. Scripts save with the project.

The green underline shows progress through the entire line, including repeats. Playing clips light up in the grid. Launching a grid clip or scene takes over from the sequence. Stop the sequence to edit its text.

## The piano roll

The music-runners roll, copied into `src/pianoRoll` so it can change here
freely. It shows the clips selected in the grid, after Live's multi-clip
editing:

- The focused clip's notes are drawn in its colour and are the ones you
  edit.
- The other selected clips' notes show grey in the background. Hovering one
  shows its whole clip in colour.
- The strip above the grid has one bar per selected clip, in column-major
  order (column by column, top to bottom), showing each loop. The focused
  clip's bar is solid.
- Clicking a background note or a bar focuses that clip; the grid keeps the
  selection and outlines the focused clip.

MPE editing is the roll's own: switch to **MPE** to draw per-note pitch,
pressure and timbre curves. Playback sends them to the engine as per-note
expressions (pitch → tuning, pressure → pressure, timbre → brightness, which
the engine's matrix calls Slide).

## Undo

There is one history for the whole page (`src/store.ts`, `src/history.ts`).
Every edit of the project is an action in `store.ts` and is one undo step:

- notes, loop length and clip names;
- creating, deleting, moving, copying, pasting and duplicating clips;
- inserting, deleting and renaming scenes, and the launch quantization;
- patch edits (a whole knob or matrix drag is one step, however slow);
- presets;
- add, remove, rename, mute and solo of instances;
- tempo.

Ways to undo and redo:

- Cmd-Z / Shift-Cmd-Z (Ctrl-Z / Ctrl-Shift-Z / Ctrl-Y) anywhere: in the roll,
  in the patch editor, or on the page. Text fields keep their own text undo.
- The arrows in the top bar, the roll's toolbar and the editor's title bar.

Undo and redo jump to the tab, clip or patch they change. Selection, focus,
launching and stopping, MIDI and audio settings are not undoable. Loading a project clears
the history.

The editors keep no history of their own. They report a gesture id with each
edit and pass undo keys to the page (see `packages/plaits/README.md`,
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

`src/engine.ts` runs one `PlaitsNode` per instance and plays clips on
`@avtools/core-timing`:

- One root TimeContext holds the tempo. While the transport runs, a
  transport branch parents everything playing.
- Each playing clip is a branch that waits for its launch beat, then loops
  through the clip note by note. A clip reads its notes at the start of each
  pass, so edits apply from the next pass.
- Each note is a branch of its clip. It sends its note-off when its length
  has passed, or at once when the branch is cancelled.
- A quantized stop is a branch that waits for the boundary and cancels the
  clip, so held notes end exactly there. Stopping the transport cancels the
  whole tree.
- Events go to the engine as the scheduler reaches them, with no lookahead,
  so cancelling never has to take back sent events. Expression curves are
  sampled every 10 ms while a note is held.

The engines' runtime files (worklet, Emscripten glue, Wasm) are served under
`<base>plaits/`, `<base>lxr/`, `<base>six-sines/` and
`<base>circuit-synth-web/` by the plugin in
`vite.config.ts`, and copied into the build.

## Rendering

State lives in valtio stores, and components read them with `useSnapshot`.
That way each component re-renders only when a value it reads changes. The
continuous updates stay out of React or confined to a leaf:

- The roll's playhead and sounding-note highlights are drawn per frame
  through the roll's handle, not through React.
- The 150 ms voice poll writes only the counts that changed. Each tab's
  count is its own small component.
- The patch editor's host subscribes to the stores and updates the web
  component directly. Knob drags, voice counts and undo state never
  re-render it.
- The grid re-renders when a launch state changes (queued, playing,
  stopping), not per frame. Selection gestures write to the store only when
  the area or focus actually changes.

In dev, `window.__plaitsRenders` counts each component's renders
(`src/renderCount.ts`), for checking that a change keeps this true.

## Deploying

`tools/deploy-pages.sh` builds it with the other static apps (`plaits-preview`
is in its `APPS` list).
