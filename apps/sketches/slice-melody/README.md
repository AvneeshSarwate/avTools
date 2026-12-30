# slice · melody

A graphical control to slice and play a melody. A sketch in `apps/sketches`,
served by its dev server like the others (page `slice-melody/index.html`,
code in `src/sketches/sliceMelody/`, project in `projects/slice-melody/`). It
was its own Vite project; it keeps its own copies of the shared modules, the
piano roll and the controls (`src/sketches/sliceMelody/shared`, `pianoRoll`,
`ui`), so it is unchanged by edits to the sketches' shared code. The exceptions
are `audio`, `clock` and `frameLoop`, which re-export the shared ones: a page
has one clock and one audio context, which the composite's takes rely on.

```sh
cd apps/sketches
npm run dev          # http://localhost:5192/slice-melody/
npm run type-check
```

## What it does

The melody is two octaves of C major going up, C4 to C6. A degree followed by
a whole step (1 2 4 5 6) is an 8th note; one followed by a half step (3 7) is
a 16th; the top C is an 8th. That is 6.5 beats, which is the loop: slices wrap
around its end (the loop is always the end of the last note, so it follows
edits).

The screen is the melody as a stepped black line on paper (the other
sketches' background), drawn with p5: a level at each note's pitch from its
start to the next note's, held through rests. A touch
(any pointer) defines a slice:

- **centre**: the touch's x, as a position across the loop;
- **length**: the touch's height, exponential from a 16th at the top to a
  half note at the bottom (`sliceWidthBeats` in `src/model.ts`: equal height
  per halving). Neither axis is on a grid unless **Quantize** is on (below).

Thin lines across the canvas mark every C (red) and Ab (orange) in view.

A press on a note's horizontal line (within 12 px, `LINE_GRAB_PX`) drags that
note's pitch up or down in semitones instead, and does nothing else. A loop's
dot on the line comes first. The picture's scale holds still during the drag.
What is playing follows at once: a note still to start takes the new pitch, one
sounding is bent to it (with glide on, it glides there, stepped like any glide),
and so do queued drones and repeats. The same goes for pitch edits in the piano
roll and undo; edits to notes' timing are heard from the next pass.

**Presets**: the row of 8 slots under the presentation. A double tap saves
the melody and the loops (where each was tapped, its speed and Macro 2; not
its length, so it plays to the current quantize). A press loads one: the
melody changes at once, each playing loop finishes its pass on the melody it
had, and as each stops a random loop of the preset comes in. When none are
left to stop, the rest come in together. A loop that is in both keeps playing.
A press waits out the double-tap time (0.3 s) before it loads. Saving mid-swap
saves what is being swapped to. Dragged notes only go into a preset when it is
saved. Shared with squiggle-drums: `src/shared/presets.ts`, `PresetRow.tsx`.

**Playback** (properties panel): **queue** (default) plays each touch's slice
after the ones before it. **together** starts every touch's slice at once, in
its own core-timing branch, over whatever is already playing. Notes never
steal each other: every note has its own id, so a pitch hit again while it
sounds gets another voice, and a note-off releases only its own (checked
against the engine offline). Each engine is built with 256 voices (`VOICES` in `src/engine.ts`, through
`SixSinesNode.create({ voices })`), and PolyLimit is held at 256 on top of the
patch, so the editor's PolyLimit knob has no effect here. Queued-touch sounds only apply to the
queue. Switching mode keeps what is playing: the rest of a queue still plays
in order.

**Quantize** (properties panel, default off; the composite sets it for every
sketch) puts everything on the page's grid (`src/shared/transport.ts`), in heard
beats: a melody 16th at playback ×0.25 lasts a beat. Slices start on the next
grid line and last whole steps, at least one. A loop's drag speed goes to the
next whole number of steps, and the pass playing is retimed to still end on a
line. **length** stretches the notes evenly to fit; **length + notes** snaps
their onsets to the steps (notes sharing a step split it evenly, same-pitch
neighbours in it merge), and glides are timed from the snapped notes. Queued
repeats play on grid lines, whole steps apart; queued drones start on a line
and pulse in whole steps, their peaks on lines.

**Next starts** (queue mode): when the next queued slice starts. **after end**
(default) is when the one before ends. **time** is **Delay** seconds after the
one before started (default 0.25; not scaled by the tempo). **fraction** is
**Fraction** of the one before's length after it started (default 0.5,
halfway through it; 1 is the same as after end). With the last two, slices
overlap but still start in queue order. Each slice plays in its own branch;
the player only waits the gap. A touch counts as waiting (and gets its queued
sound) while the player is in a gap.

**Double-tap loops** (Playback section, default on): a double tap (two
presses within **Tap time**, default 600 ms, a little longer than the usual
500 ms system double-click, and **Tap radius**, default 50 CSS pixels, of
each other) turns the first tap's slice into a loop. No second slice is made:
if it is playing it keeps repeating, if it is waiting in the queue it loops
once its turn comes, and if it already played out (a short slice) it starts
again as a loop. It repeats in its own context, in parallel with everything
else, and a queue moves on after its first pass. A double tap on a loop's
dot (the dot itself, not the tap radius around it) removes that loop and
starts nothing: a press on a loop's dot holds its slice back for the double-tap time, and starts it only
if no second tap came (so a single tap there starts late by that much). Each pass rereads the melody and tempo. Loops are
saved only in presets. Panic and Esc clear them.

A press ends on release anywhere: on the canvas, elsewhere in the window, on a
mouse move with no button down (a release outside the window that was
missed), or when the window loses focus.
Loops are saved only in presets. Panic and Esc clear them.

**Glide** (properties panel, default off): each slice plays as one held
note, from its first note's start to its last note's end, whose pitch glides
to each next note (Six Sines' per-note tuning expression, stepped every 5 ms
in a branch of the slice's context). **Time** is how long a glide takes
(default 80 ms, real time); **After start** is how much of it falls after the
next note's start (default 20%), the rest before it, at the end of the note
before (never earlier than that note's start). Repeated pitches don't
retrigger. The note keeps its spread slot and the slice's Macro 2.

**Spread** (properties panel): notes on the same pitch sounding at once fan
out like a synth's spread. That covers overlapping slice notes (together mode,
or a note carried across a slice boundary), stacked drones and repeats. Each
engine keeps the slots in use per key, and a note takes the lowest free one:
0, +1, −1, +2, −2 … Each step is detuned by **Detune** (default 8 cents) and
panned **Stereo** further out (default 0.35 of the way to the side per step,
reaching the side at the third step), sharp to the right, flat to the left. A
lone voice is slot 0: in tune and centred. A slot frees up at its note-off.
Detune and pan are per-note CLAP expressions (tuning and pan; Six Sines honours
both). They are read when a note starts.

**Debug view** (properties panel or D, default on) draws the playing slice
on the canvas: its span, shaded (in two parts when it wraps past the loop
end), and a playhead at its progress.

**Drag up: speed**: while a press is held, how far the pointer is above where
it pressed sets that press's slice's speed, live. Only the upward distance
counts: below the press point is ×1. It doubles every **Per 2×** pixels
(default 120). Move back down to slow it again; release locks it in. It works
on loops only: drag from the second tap of the double tap that makes one. A
one-shot slice plays at ×1 however the press moves. A loop keeps its speed
across cycles.

**Drag right: Macro 2** (loops only, like speed): in the same gesture, how far right of the press the
pointer is sets the slice's Macro 2 (Level, id 40250) as a per-note offset,
0..1, reaching 1 at **Right: 0→1** pixels (default 300; left counts as 0).
Notes already sounding get the change at once; notes still to start get it
with their note-on. Release locks it in; a loop keeps it every cycle. It does
whatever the patch routes Macro 2 to.

How: every slice plays in its own core-timing branch with its own tempo
(`branch(..., { tempo: "cloned" })`; branches share their parent's tempo by
default, so a `setBpm` would otherwise move everything). A slice's playback is
flattened into that one context: its note ons and offs are one sorted list of
events, played with `wait(beats)` in melody beats. The context's tempo is
bpm × playback rate × the slice's speed. Dragging calls `setBpm` on just that
context, and core-timing retimes the waits still pending. The dot's fade
branch shares the slice's tempo, so it follows. Queue gaps ("after end",
"fraction") are marks on the slice's own clock, so a sped-up slice brings the
next one forward. The fixed time delay stays in seconds.

**Drag drops** (properties panel, default 8 per second) simulate fast
multi-touch with a mouse: press and drag, and besides the touch on press, a
touch is dropped wherever the pointer is every 1/rate seconds until you let
go. Each held pointer runs its own core-timing timer, unquantized; the rate is
read per drop, so a change applies mid-drag. 0 turns it off (a press is one
touch). The rate is not scaled by the tempo.

A slice plays every note sounding inside it: a note already sounding at the
slice's start plays the rest of its length, one still sounding at its end is
cut off there. Fragments cut down to under 15 ms are skipped (they would only
click). Each touch leaves a dot. Slices queue: the next one starts when the
last one ends, with no limit. A queued dot stays at full opacity; a playing
dot fades out over its slice. Esc (or **Panic** in the editor) empties the
queue and releases every note.

### Queued touches

A touch that has to wait (a slice is already playing) sounds while it waits,
on a second Six Sines engine with the same patch behind its own gain
(**Level**, default −8 dB, up to +6 dB). Its pitch is the melody note under its x (the
latest onset at or before it, wrapping), and it stops when its own slice
starts. Its settings are in the properties panel to the right of the canvas
in the editor. Three modes, toggled there, with **queued: …** in the
presentation corner, or with Q:

- **none**: silent while waiting.
- **drone**: the note held, its volume on a sine LFO that dips **Depth** dB
  below the level and back (default 10 dB, about 23 dB at most; 0 is a steady
  drone). The rate is linear in the touch's height, from **LFO bottom** to
  **LFO top** (default 0.05–6 Hz). Each LFO starts at its peak at its own
  touch, so a drone is heard at once and the phases are wherever the touches
  fell. Drones on the same pitch spread (below).
- **repeat**: the note retriggered at a rate linear in height, **Rate
  bottom** to **Rate top** (default 0.25–12 per second). Each note
  lasts 120 ms, or half the period if that is shorter.

**Playback** (under the tempo, default ×0.25) sets how fast the playhead
moves through a slice, times the tempo. A touch's height still picks how much
of the melody a slice covers (16th to half note); at ×0.25 that takes 4× as
long to play, notes and dot fade included. The queue's gaps follow it (they
are measured in slice lengths), except a fixed time delay. It is read when
each slice starts.

The tempo (top of the properties panel) scales every speed: the slices
(their lengths are in beats), the drone LFOs and the repeats. Their rates are
set as they run at 100 bpm, so 200 bpm doubles them. A tempo change reaches
drones and repeats already sounding, without a jump in an LFO's phase.

Without quantize, rates are continuous and nothing aligns to the beat. The drone's volume LFO is a per-note offset of Macro 4 Level (−1..0,
about −23 dB to 0 dB), which this patch routes to Main Amplitude. Depth in dB
is converted with a curve measured on this patch: offset m scales the output
by (1 + 0.585 m)³. Six Sines
ignores the CLAP volume note expression. If the patch loses that route,
drones still sound but stop pulsing.

**Present** (the default view) is the canvas and presets on black (16:9 like the
other sketches; it fills an upright window), with
**fullscreen** and **edit** in the corner, plus the queued-sound toggle. **Edit** adds a top bar (undo/redo,
project chooser, save, export/import), the melody in a piano roll (editable;
**Reset melody** brings back the scale), the full editor of the synth. Playing works in both views.

## Sound

Six Sines or Circuit Synth, chosen above the synth editor; each keeps its own
patch (`src/shared/instrument`). Circuit Synth's is `circuitPatch.ts`: Macro 2
(dragging right) opens the filter, and Macro 4 to Voice Level at 100 % is the
drones' pulse, exact in dB down to silence. It has 16 voices, where Six Sines
has 256 here.

The browser build of Six Sines (`packages/six-sines`, through
`src/shared/sixSines/synth.ts`). The patch starts as the one committed in
`apps/sketches/projects/split-sweep/project.json` (copied to
`src/splitSweepPatch.json`: parameter values over the init preset) and is
saved with the project. Notes go to the engine untimed, at the moment the
timing code reaches them. Velocity is constant, with no macros or expression.

## Timing and drawing

Every time-dependent thing is core-timing (`@avtools/core-timing`), on one
root context (`src/shared/clock.ts`). The slice player (`src/engine.ts`) is a
branch that plays the queue in order. For each slice:

- every note is a branch that `waitSec`s to its offset, sends note-on, and
  `waitSec`s its (cut) length before note-off;
- a frame branch (`waitFrame`) writes the slice's `progress` (0..1) at each
  frame's time;
- the player `waitSec`s the slice's length, then moves to the next slice.

Timing only changes state. Drawing is a naive redraw that reads that state:
p5's own loop is off (`noLoop`), and the page's single frame loop
(`src/shared/frameLoop.ts`) calls `redraw()` after the frame's timing updates.

## Layout

- `src/model.ts`: the melody, loop length, slice width, and which notes a
  slice covers.
- `src/engine.ts`: the slice queue and player, the queued-touch sounds, and
  both synths.
- `src/SliceCanvas.tsx`: the p5 screen and its input; `src/draw.ts`: what it
  draws, in plain canvas 2D (also the thumbnails).
- `src/store.ts`: the document (valtio; notes, tempo, synth patch), undo
  history, and project persistence.
- `src/App.tsx`, `src/QueuedPanel.tsx`, `src/MelodyRoll.tsx`,
  `src/SynthDock.tsx`: the React shell.
- `src/pianoRoll/`, `src/ui/controls/`: plaits-preview's copy of the piano
  roll and its control kit. Undo in the roll goes to the page's history
  through `hostHistory`.
- `src/shared/`: copied from `apps/sketches/src/shared` (the Six Sines
  wrapper and editor panel, the clock, the frame loop, history, and project
  persistence). These are copies, not imports, so this app stands alone.
- `server/projectFiles.ts`: the dev server's `/api/projects` (autosave to
  `projects/<name>/project.json`). A static build has no server: it opens the
  committed project, and Save/Load use JSON files, as in sketches.
