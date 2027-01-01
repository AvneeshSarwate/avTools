# sketches

Small audiovisual sketches, one Vite app. The root page is a landing page
listing them; each sketch is its own page at `<slug>/` (e.g. `split-sweep/`).
To add one: an entry in `src/sketches/registry.ts` (the landing page reads
it) and a `<slug>/index.html` pointing at its entry module (the build picks up
every such folder, see `vite.config.ts`). Pick the project file with
`?project=<name>`.

```sh
cd apps/sketches
npm install
npm run dev          # http://localhost:5192 (landing), /split-sweep/
npm run type-check
```

Projects autosave to `projects/<name>/project.json` through the dev server
(`server/projectFiles.ts`, the same middleware as music-runners). The top bar
has a project chooser, a "new project" field, save now, **Export** and
**Import** (JSON files).

### As a static site

A static build has no dev server, so there is no autosave and no project
chooser. The app notices at startup (the request for the project list fails)
and switches to manual persistence, as music-runners does. It opens the
project as committed to the repo: every `projects/<name>/project.json` is
bundled into the build, so the deployed sketch shows what was last saved here
(an empty project if there is none). **Save** downloads the project as a JSON file, **Load** opens one, and the
status reads `unsaved` after any change, with the browser's leave-page warning
while it does. `src/shared/project.ts` holds both backends; a sketch plugs in
with `createProject({ kind, read, apply, isValid })`.

`tools/deploy-pages.sh` at the repo root builds and publishes it with the
other apps (`sketches` is in its `APPS` list).

`src/shared/` holds what sketches share: a copy of the music-runners piano roll
and control kit (copied, not imported, so it can be edited freely here; the
roll gained `onHistoryKey` so Cmd-Z goes to the host's history), the Six Sines
engine wrapper and editor panel, MIDI input, the root core-timing clock, a
snapshot undo history, and `logisticSigmoid` (from browser-projections).

A sketch can also be its own Vite project, with its own `package.json` and
dev server, in `<slug>/` here: list it in `OWN_PROJECTS` in `vite.config.ts`
(the sketches build then skips it), give its registry entry a `devHref`, and add
`sketches/<slug>` to `APPS` in `tools/deploy-pages.sh` after `sketches`. None
is at the moment: every sketch, slice-melody included, runs on the one dev
server above.

## split-sweep

A square cut into rectangles. Each rectangle drones one Six Sines voice.

**Edit mode** (Tab toggles): click a region to select it. **Split…**, then
click inside it to drop an anchor, then **Vertical** / **Horizontal** (V / H;
Esc cancels). Both halves keep the parent's settings. Per region: colours A
and B, a piano roll whose first two notes (in time) are A and B, slide
duration (seconds) and sharpness (`logisticSigmoid`, 0 linear .. 1 step).
**Solo**: only the selected region drones; click it to trigger, right-click
to stop. Cmd-Z / Shift-Cmd-Z undo everything (layout, region settings, synth).

The notes roll shows every region at once: the selected region's notes in
orange (A and B bright, any others dim) and editable, the others as faded
ghosts. Each region's A→B is joined by a line drawn with that region's
sigmoid, so you can see the glide's arc (orange for the selection, dashed grey
for the rest). **Full height** hides the other properties and gives the roll
the whole panel. The panel's left edge and the bar above the synth dock drag
to resize (double-click the bar to fit the panel again); sizes save with the
project but are not part of undo.

**Play mode**: everything starts off. Click an off region: it comes on at A, its colour fading in with the
patch's main attack (time and shape, at least 0.2 s, `FADE_SEC` in engine.ts;
a sweep line already there grows to full width over the same time, opaque after
the first quarter, and shrinks away over the release),
and stays there, also when it was still fading out from before. Click a sounding region: it sweeps
to the other side; clicking mid-sweep reverses it. Right-click: fade out and
release. A swipe toggles every region it crosses, each once, as a tap would
(the pressed one included); several fingers swipe independently. The sweep line moves right-to-left for A to B (A left of the line, B
right of it), and pitch and colour follow the same curve.

**Scenes**: the row of 8 slots under the presentation (two thirds of
the grid's width, each in the grid's shape). A double tap on a slot
saves what is being played there: which regions sound and where each one's
sweep line is (not whether it was moving). A press moves to the slot's scene
from however things are now: regions sounding in both sweep to their saved
position and all arrive together (**Scene lerp** in the editor's sidebar,
default 1 s), regions that were off fade on at theirs, and the rest are
released. A press acts at once; if it turns out to be the first half of a
double tap, the slot saves the state from before it and the grid goes back.
Scenes are saved with the project and refer to regions by id, so a region that
has been split or deleted since is left out.

**Sound**: per voice, the tuning note expression glides between the notes;
Macro 1/2/3 Level get the interpolated colour's R/G/B (0..1) and Macro 4
Level the sweep boost, all as per-note offsets. Coming on is a note-on, heard
through the patch's main attack, and a right-click sends the note-off at once. The colour
shows the note's loudness (evenly in dB, blank from 40 dB down): it follows
the patch's main release (time and shape, at least 0.2 s), from the
level it had got to, and the sweep stops where it was, as the pitch does. The dock at the bottom is the full editor for the
patch, and the switch between the two synths (`src/shared/instrument`, also in
slice-melody): **Six Sines** or **Circuit Synth**. Each keeps its own patch; a
swap, undoable, happens once the new synth has loaded, and what is sounding
sounds again on it. Circuit Synth has the same mapping on its Macros 1 to 4.
Its patch (`splitSweep/circuitPatch.ts`) fades over 1.5 s each way like the Six
Sines one: a straight amp envelope that also turns up the amp's level (Amp Env
> Amp 1 Level), so the level goes as its square and swells evenly in dB; the
colour follows whatever the patch does with those. Macro 4 > Voice Level at
100 % is the sweep boost, which runs out at about 6 dB. Each region has a
**Pan** (Sound, in its panel), a per-note offset of Macro 5 that both patches
send to pan; a project from before pans gets that wiring as it loads
(`panRoute.ts`). Neither patch uses
Macros 1 to 3: map them for the colour to be heard. The sketches hold Circuit
Synth at 16 voices with Overlap on, so that regions on one note do not take
each other's voice; loading one of its factory presets loses the boost, pan and
fade until they are wired again. Live MIDI input plays a second engine with the same patch, so it never
steals drone voices.

Timing: everything runs on one core-timing root context
(`src/shared/clock.ts`). A track's phase is computed from scheduler time and
its arrival (a sweep's or a fade's end) is a `waitSec` branch.
Per-frame work goes through the page's single frame loop
(`src/shared/frameLoop.ts`): each frame, at the frame's own time, the engine
updates (display values, per-voice synth events) and then the grid draws
synchronously. Nothing else schedules frames, and React is not involved in
animation.
## pointer-pressure

Shows what the Pointer Events API reports for each pointer: pressure (and
peak per stroke), tangential pressure, tiltX/Y, altitude/azimuth (from the
browser, or derived from tilt where it doesn't report them), twist and contact
size. Strokes leave ink whose width follows pressure and whose colour follows
tilt; C clears it. Two canvases: WebGPU draws the ink underneath (TypeGPU:
`'use gpu'` shader functions compiled to WGSL by `unplugin-typegpu`, no WebGL
fallback), p5.js draws
the readout and per-pointer cursors (pressure ring, lean line, twist tick) on
a transparent canvas on top that also takes the pointer events. One frame
loop: p5's `draw()` renders the ink layer, then the HUD. The top-right corner has
an FPS meter: average fps and frame time, the worst frame in the last 120,
the CPU time of `draw()` itself, and a bar per frame coloured against the
display's refresh period. p5 caps `draw()` at 60 fps by default; the sketch
lifts that (`frameRate(1000)`) so 120 Hz displays get every frame.

The drawing area stops above a bar of five buttons. **scatter** bends every
finished stroke: 10 points spread along each (one at a random spot in each
tenth of its length) move ~80 px in random directions, the offsets spread
smoothly along the stroke (Catmull-Rom over arc length, `deform.ts`). It stays
in the drawing area (24 px in): a point's direction is redrawn until its
target lands inside (else it heads for the centre), and if blended offsets
still push other control points out, the picks around them take the
overshoot back, so the stroke bends inward rather than being clamped. Moves are eased over 1 s with an exponential ease-out (most of the
move at once, then settling). **restore** eases every stroke back, the same
way, to a snapshot of its control points taken when the pen lifted. Either
starts from wherever the strokes are, mid-animation included; animations are
tweens over ranges of control points, so several can run at once. **params** (button
5) toggles a pane of sliders: points per stroke (5-50, default 10), scatter
distance (20-300 px, default 80), lerp time (0.2-2 s, default 1), wander rate
(0.2-5 steps/s, default 1), restore probability (0-100%, default 30%) and
span (5-120 frames, default 20); each applies
from the next scatter, restore or wander step. **wander** (button 3) toggles a background process
that takes params' wander rate steps a second (default 1): with params' restore probability (default 30%; or, at any setting, when 12 random picks find
no free range) it eases one bent range back to how it was before its bend;
otherwise it picks a random stroke and a random start, takes the control
points drawn within the next span frames (params, default 20, at 60 Hz, from
each point's timestamp) as a range that must not overlap any range already bent, and bends
it like scatter (params' points, distance and lerp time) with the range's two
end points pinned so the bend tapers into the rest of the stroke. scatter and
restore cancel wander's ranges. Button 4 is a placeholder. While a reshape runs, each stroke is re-tessellated from its
moved control points every frame, so the ink stays a smooth spline.

In dev, the drawing survives hot reloads: an edit to the sketch's modules
reloads the page, so on `vite:beforeFullReload` the finished strokes (control
points as they are now, the drawn originals and timestamps) go to
`sessionStorage`, and the next start loads them once. Strokes still being
drawn, running animations and wander's ranges are not kept.

Ink (`src/sketches/pointerPressure/strokes.ts`): every frame redraws every
stroke from its capsule data (nothing is baked into pixels, so the data can be
varied procedurally later). A variable-width stroke is the union of discs
swept along its path, drawn as a chain of tapered capsules (two discs plus
their tangent lines) shaded from an exact signed distance (Inigo Quilez's
uneven capsule). That is right by construction at turns tighter than the
half-width, where width changes faster than the stroke moves, and at the ends
(round caps come free).

Overlap: capsules are drawn in time order with normal blending, and a GPU
blends one draw call's primitives in order, so later passes and later strokes
lie on top, antialiased. Each capsule also carries its neighbours (previous
start, next end) and discards pixels a neighbour is nearer to, so along a
stroke every pixel is shaded once and joints don't double up their soft
edges. The pixel position comes from the fragment's `builtin.position` and
the capsule data reaches the fragment stage as flat varyings, so neighbours
compare at
exactly the same point, and a 0.001 px tolerance turns any rounding tie into a
double-drawn pixel rather than a hole. One draw call covers all finished
strokes (their capsules are appended to a shared buffer when the pen lifts),
plus one per stroke in progress, all in one render pass; no depth or stencil
buffer. Capsules are a packed instance layout (`d.unstruct` of six
`float32x3`, 72 bytes). `?bench` exposes per-frame timings and a stroke loader
on `window.pointerPressureBench`.

CPU side: coalesced pointer samples → One Euro filter (2D on position, so both
axes share one cutoff; separately on pressure) → control points at least 2 px
apart → centripetal Catmull-Rom spline, half-width on a monotone cubic over
the same parameter → fine samples (every ~2 px and 0.1 rad of turn) →
capsules fitted greedily over the samples: each spans as many as stay within
0.25 px (position plus radius) and 2% colour of it. Straight and gently
curving stretches become a few long capsules, which matters because fragment
cost scales with how many capsule quads cover a pixel.

It is incremental: a spline segment depends on four control points, so only
the newest segment is provisional. Each frame re-samples from the first
non-final segment, keeps every capsule whose fit only saw unchanged samples,
refits the open tail, and `capsuleBuffer.ts` uploads just that range
(one `buffer.write` of that byte range; buffers double when full).

## squiggle-drums

Draw a squiggle over a split-regions guide: each tight kink in the line is a
hit on the drum of the region it lies in, and the arc length between kinks is
the time between hits. Play lines sequence squiggles: a line passing near a
squiggle's centre plays it, and a loop drawn in the line is a rest.

Everything lives in a fixed 1600 × 900 world (`model.ts`) that the canvas
scales to fit, so arc length (and so timing) is the same on any screen.

**Add stroke** (A) runs a small state machine (`flow.ts`): *placing* (drag the
guide; **done placing**, Enter) → *drawing* (one stroke) → *review* (**redo**,
R: drop the stroke and keep the guide where it is; **done**, Enter: commit it as
a squiggle; **cancel**, Esc, from any step). The guide is stored with the
squiggle and moves with it; the next add-stroke starts where the last guide
was placed. While the stroke is drawn, each kink plays its drum as soon as
it has settled (once the stroke is half a window plus half the smoothing past
it, a frame or two after the turn). Outside the flow there are three tools (1 / 2 / 3): **select**
drags squiggles and play lines, **draw** draws play lines, **play** loops a tapped
line (a dot goes round it again and again, re-reading the line and parameters
each pass; tap it again to stop it; several lines loop at once) or plays a
tapped squiggle once. **stop** (Esc) stops everything.

A squiggle's ink takes the colour of the guide region each part of it is in,
as it is drawn and after.
Each play line gets a dark grey or tint of its own, at random from
`LINE_INKS` (repeating only once all are used), saved with the line and so in
presets.

**Presets**: the row of 8 slots under the presentation (as slice-melody's, with
the same code: `src/shared/presets.ts`, `PresetRow.tsx`). A double tap saves
the squiggles, the play lines and which lines are on; a press replaces the
canvas with a preset's (undoable). Each line playing then leaves at the end of
a squiggle phrase: the one sounding, or if it is between phrases the next one.
Until then it keeps playing the canvas it had, drawn faded. As each leaves, a
random line of the preset comes in, and when none are left to leave, the rest
come in together. A line that is on in both and plays the same squiggles keeps
playing (`swapLines` in `player.ts`). A preset's picture fades the lines that
are off. Voices, tempo and the other parameters are not part of a preset.

**Present** is the canvas and presets with corner text buttons and split-sweep's
fullscreen / portrait rotation. **Edit** adds a voices dock under the canvas
and a properties panel on the right whose sections collapse (click a
header; open/closed saves with the project's layout, as do the dock's height
and the panel's width).

The **voices dock**: the guide new strokes use, its shape (quadrants, 6
sectors, 4 bands), mode and size. Mode **Drum per region** gives each region of
the shape its own drum; **One drum, pitch per region** plays the whole squiggle
on one drum (a drum selector with its velocity and parameters, per shape) and
gives each region a note on it. A squiggle keeps the shape and mode it was drawn
with (the panel can change both later); the canvas labels regions and kinks with
the drum or the note name. In drum-per-region mode each region row has its drum (LXR Kick / Tom /
Snare / Cymbal / HiHat, or Plaits bass drum / snare / hi-hat at OUT 808 or AUX
909), note, velocity and an audition button. The arrow at the left of a row
opens that drum's per-hit parameters in the pane to the right: every LXR
parameter of the voice, grouped by section, or Plaits' Harmonics / Timbre /
Morph (named for the drum engine), Accent, Coarse, Fine and Level. A region
stores only what it changes (`VoiceMap.params`; changed names are
highlighted, double-click a name to reset it, **Reset** resets the drum). Each
hit sends the voice's full parameter set and then its note in one batch
(`drums.ts`), so regions sharing an engine node keep their own sound; a hit
still ringing when another region's hit retunes the node follows the new
values.

The panel:

- **Selection**: hits and length of the selected squiggle or the stroke under
  review, **Loop** (Space; the kink lab: plays that phrase over and over,
  re-reading it each pass, so parameter changes are heard on the next pass),
  its guide shape and size (try a drawn squiggle against another shape).
- **Turning**: the detector's windowed turn along the stroke, the threshold
  dashed, the detected kinks as dots. The canvas labels the selection's kinks
  with their voice and the gap to the next hit in beats.
- **Kink detection** (`kinks.ts`): heading over the fine samples as a central
  difference across **Smoothing**; turn per step; turn summed over **Window**
  of arc length (**Signed**: left and right cancel, so hairpins and pigtails
  count and fast wiggles don't; off: every bend adds); peaks at or above
  **Threshold** are kinks, strongest first, **Min spacing** apart, ignoring
  **End trim** at each end.
- **Timing**: tempo, **Hit timing** (**Curve length**: the arc length between
  kinks, at **Length / beat**; **Drawn timing**: when each kink was drawn, in
  real seconds, so the phrase plays back at the speed it was drawn), quantize,
  **From first kink** (drop the silent lead-in), pressure → velocity.
- **Play lines** (`loops.ts`): a line passing within **Trigger radius** of a
  squiggle's centre (its guide origin; shown dashed while drawing lines)
  triggers it at the closest approach, once per pass; triggers within **Group
  within** of each other along the line play together. With **Hold at hits**
  the dot waits there for the longest phrase; without, the phrases start and
  the dot carries on. A loop in the line is a silent rest of its arc length /
  **Rest length / beat** beats (quantized): a line coming back within **Close
  within** of an earlier point (at least **Min loop** back) closes one; loops
  are found in order and never nest, and triggers inside a loop are ignored.
  Between events the dot travels silently at **Travel speed**. The canvas draws
  each trigger as a ring on the line joined to its squiggles, and rests dashed.

Strokes go through pointer-pressure's CPU pipeline (`stroke.ts`: coalesced
samples, its One Euro filters, control points ≥ 2 units apart with time and
pressure, centripetal Catmull-Rom, then fine samples every 2 units of arc
length); squiggles store the control points. Drums (`drums.ts`) are one node
per distinct voice, made on first use; the LXR and Plaits runtimes are served
under `<base>lxr/` and `<base>plaits/` (`server/instrumentRuntime.ts`).
Playback (`player.ts`) is core-timing branches of the root context; drawing is
Canvas 2D from the shared frame loop.

## composite

split · sweep, squiggle · drums and slice · melody on one page. Every one is
mounted and keeps running (sounding, timing, state); one is shown at a time.
The others are hidden (CSS visibility, so they keep their size) and told so
(`setShown`), and skip redrawing their own canvases. The top-right corner has a
live thumbnail per sketch to switch between them (or 1 / 2 / 3): every frame
each sketch redraws itself into its thumbnail at the thumbnail's own
resolution (`drawThumbnail`: vectors at that size, lines at least a pixel, no
text), so nothing is copied or scaled down from the big canvases. It also has a
fullscreen button, and **edit**, which opens the shown sketch's editor in a new
tab. `?show=<slug>` picks the sketch shown (the URL follows the switcher).

**Several at once**: double-click a thumbnail (or shift 1 / 2 / 3) to show its
sketch beside the ones on show, all of them playable; again to take it away. A
single click goes back to one. `layout.ts` says where the panes go (the grid
that makes them largest, its spare cell under the switcher); a sketch lays itself
out in its pane as it does in a window (`ViewportContext`). With all three, their
rows of presets leave the panes and share the fourth quadrant with the switcher
(`Presets.tsx`), so the pictures fill their panes: every `EmbeddableSketch` has
its row as a component of its own, `Presets`, which takes only a size
(`presetRowLayout`), and `Present` leaves it out with `presets={false}`. `?show=` takes
several slugs with commas. Takes record the panes; a render of "the sketch
alone" draws the one picked last.

Each sketch loads and autosaves its own default project, as on its own page.

How it stays in step with the sketches: each one's presentation lives in its
own module, `src/sketches/<sketch>/Present.tsx`, which exports an
`EmbeddableSketch` (`src/shared/embed.ts`: slug, title, whether it turns itself
on a portrait window, `load()`, the `Present` component, `drawThumbnail` and
`setShown`). The thumbnails use the sketches' own drawing code: split-sweep's
grid `draw` at the thumbnail size, squiggle-drums' scene `draw` scaled from its
world units, slice-melody's drawing functions (`draw.ts`) at the
thumbnail's size. The sketch's own
page renders that same component, so whatever changes in a sketch's
presentation shows up in the composite with nothing to update. `embedded`
hides the sketch's own fullscreen and edit buttons and keeps its top-right
corner clear. To add a sketch: give it a `Present.tsx` like these and add its
`EmbeddableSketch` to `SKETCHES` in `src/sketches/composite/sketches.ts`, and
route its input through an input channel (below).

For several sketches to share a page, each project (`createProject` in
`src/shared/project.ts`) keeps its own state (name, backend, save status), so
one can't save into another's file; and slice-melody's presentation classes are
its own (`slice-present`). Shared fullscreen and window-size helpers are in
`src/shared/fullscreen.ts`.

Two buttons sit beside the thumbnails, on the side away from the screen's edge
(they cross over with the switcher's 100 ms slide): **menu** shows the row of
fullscreen, edit and take buttons (red while recording), **tempo** the shared
tempo and quantize.

### the transport: one tempo and grid for every sketch

`src/shared/transport.ts`. Its beats are the root context's tempo map. On its own
page a sketch's own tempo and quantize drive it. The composite sets an
override, which replaces the settings of squiggle-drums and slice-melody
without touching their projects (split-sweep has no tempo). It is kept in
`localStorage` and recorded in takes; a take starts on a grid line. A tempo
change reaches everything playing at the same instant.

With quantize on, slices, queued slices, lines and tapped squiggles start on
the next grid line. **length** makes slices, phrases, the gaps between phrases
and whole line passes whole steps, stretching what is inside evenly to fit.
**length + notes** also snaps the notes and hits inside: ones that land on the
same step split it evenly, and neighbours in it that are the same pitch or
region merge. When the grid changes, a slice loop takes it up on its next pass; a
line finishes the phrase it is playing, then shortens or lengthens the gap so
the next phrase starts on the new grid. Quantize off is off for every sketch. Hits heard while drawing a
stroke are never quantized.

### takes: recording a performance, replaying it, rendering it offline

**record** (under the thumbnails) records a take. Every sketch goes all off
first: sound stopped and interaction state reset (gestures, tools, the
add-stroke flow), the projects as they are. Then every input is recorded with
its time until **stop**. **save take** downloads it as `take-<time>.take.json`,
**replay** opens it in the player, and **open take…** opens the player with a
file picker.

The take file (`src/shared/take/take.ts`) holds:
- every sketch's project at the start, so it replays on another computer
  whatever is saved there;
- the start state (which sketch is shown, squiggle-drums' tool, the window's
  size, fullscreen, the switcher's corner);
- the random seed;
- the inputs: pointers in each sketch's own unit square with the canvas size in
  pixels, button actions, and the composite's own (sketch switches, switcher
  swipes to a corner, window resizes and fullscreen);
- the git commit it was recorded with. The replay follows the code, so a take
  plays exactly as recorded on its own commit.

**Native audio.** `npm run dev` also builds and runs the native CLAP host
(`packages/native-audio`; the first time builds its plugins, about a minute).
"audio: page / native" in the composite's menu moves its synths and drums there
and back (`src/shared/audioHost.ts`), each engine a track with a thread of its
own. It is remembered per browser. The sketches' own pages, and the player's
capture and render, always play in the page: they need the sound there.

The player (`composite/?take`, `src/sketches/composite/Player.tsx`) opens the
take's projects as copies that are never saved. It can:
- **play**: replay live.
- **capture live**: replay live and record the picture and sound with
  `MediaRecorder`.
- **render offline**: frame by frame, at any size and frame rate, faster or
  slower than real time, to MP4 (H.264, with AAC or Opus) plus a 32-bit WAV.
  The URL can preset a run: `?take&mode=render&size=1920x1080&fps=60&tail=2`.
  The run then starts as soon as a take is opened.

How replay stays faithful:
- **Input channels.** Each sketch's DOM handlers build a plain input and call
  the sketch's input channel (`inputChannel` in `take.ts`; split-sweep's
  `input.ts`, squiggle-drums' `squiggleInput` in `Scene.tsx`, slice-melody's
  `input.ts`). The channel records the input and does it, and a replay calls the
  same handler at the same clock time.
- **Timing on the clock.** Anything timed (holds, double taps, stroke timing,
  note gates) uses the core-timing clock (`clockNow`, `later` in
  `src/shared/clock.ts`), not `setTimeout` or event timestamps.
- **Fixed randomness.** The root random generator is reseeded per take. LXR
  drum nodes get a fixed seed per voice (the `seed` option added to
  `packages/lxr`).
- **The picture.**
  - **full view** (the default) is the composite as it was on screen: the
    shown sketch, the switcher with its live thumbnails and corner swipes,
    the buttons (record shows "■ stop" and the take's clock), all laid out at
    the recorded window's size. The player lays the composite out in a stage
    of that size (`stageOverride` in `src/shared/fullscreen.ts`). A painter
    (`src/shared/take/paint.ts`) then draws what the elements show: boxes, text
    and the sketches' pictures (`data-take-picture`, `data-take-thumb`, drawn
    with `drawThumbnail` at the output's resolution). The switcher's 100 ms
    corner slide runs on the take's clock with the CSS curve. Output sizes
    include the window's (×1, ×2 within 4K). The FPS counter is left out.
  - **the sketch alone** is the shown sketch's `drawThumbnail` at the output
    size, letterboxed to its `aspect`.
  - The URL can choose: `picture=full|sketch`, `size=window2|window1|1920x1080…`.

Offline (`src/shared/take/render.ts`):
- **Clock.** The page's root context is a core-timing `OfflineRunner`,
  installed before any sketch module loads.
- **Audio.** An `OfflineAudioContext` renders in step with the clock, one frame
  plus two render quanta ahead. Six Sines and Plaits events are stamped with
  their exact time (`eventTime()` in `src/shared/audio.ts`). LXR takes no
  timestamps, so its events are delivered while the audio is paused at their
  time (`atEventTime`).
- **Repeatability.** Two renders of a take give the same picture and the same
  sound (within one float rounding step). A different frame rate shifts
  per-frame updates by a fraction of a frame.

Engines play into `audioOutput()` (one gain into the destination), so live
capture can tap the whole page's sound.
