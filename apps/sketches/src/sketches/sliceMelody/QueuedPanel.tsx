// The editor's properties panel: what touches sound while they wait in the
// queue, and how loud. Beside the canvas, one labelled row per property.
import type { ReactNode } from "react";
import { useSnapshot } from "valtio";
import { QUANTIZE_OPTIONS } from "../../shared/transport";
import { Button, Chooser, NumberBox, Toggle } from "./ui/controls/controls";
import { QUEUE_GAPS, QUEUED_MODES, REFERENCE_BPM, speedOf, type QueueGap, type QueuedMode } from "./model";
import { doc, setBpm, setQuantize, setQuantizeMode, setPlaybackRate, setDragRate, setPlayMode, setQueued, setQueueDelay, setQueueFraction, setQueueGap, setSpread, setGlide, setDoubleTap, setDragMacroPx, setDragSpeedPx, toggleDebug, toggleDoubleTapLoops } from "./store";

const MODE_TEXT: Record<QueuedMode, string> = {
  none: "Waiting touches are silent.",
  drone: "The note under the touch is held, its volume pulsing on an LFO. Higher touches pulse faster. Drones on the same pitch are detuned further apart, like a synth's spread.",
  repeat: "The note under the touch is replayed over and over. Higher touches repeat faster.",
};

const WIDTH = 170;

const GAP_LABEL: Record<QueueGap, string> = { end: "after end", time: "time", fraction: "fraction" };
const GAP_TEXT: Record<QueueGap, string> = {
  end: "The next slice starts when the one before ends.",
  time: "The next slice starts this long after the one before started, overlapping it if it is still playing.",
  fraction: "The next slice starts this fraction of the one before's length after it started (0.5 = halfway through it).",
};

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="props__row" title={hint}>
      <span className="props__label">{label}</span>
      <div className="props__control">{children}</div>
    </div>
  );
}

export function QueuedPanel() {
  const snap = useSnapshot(doc);
  const q = snap.queued;
  const speed = speedOf(snap.bpm);
  return (
    <aside className="props">
      <section className="props__section">
        <header className="props__header">Tempo</header>
        <Row label="Tempo" hint="Scales every speed: slice lengths, drone pulses and repeats">
          <NumberBox value={snap.bpm} min={20} max={300} step={1} unit=" bpm" bar width={WIDTH} onChange={setBpm} />
        </Row>
        <Row label="Playback" hint="How fast the playhead moves through a slice, times the tempo. Height still picks how much of the melody a slice covers.">
          <NumberBox value={snap.playbackRate} min={0.01} max={8} step={0.01} unit="×" bar width={WIDTH} onChange={setPlaybackRate} />
        </Row>
        <p className="props__text dim">
          Scales everything: slices, drone pulses and repeats. The rates below are at {REFERENCE_BPM} bpm, so they run ×{speed.toFixed(2)} now.
        </p>
      </section>

      <section className="props__section">
        <header className="props__header">Quantize</header>
        <Row label="Grid" hint="Starts wait for the next grid line, and slice lengths are whole steps (as heard, after the playback rate)">
          <Chooser value={String(snap.quantize)} width={WIDTH} onChange={(v) => setQuantize(Number(v))}
            options={[{ value: "0", label: "off" }, ...QUANTIZE_OPTIONS.map((o) => ({ value: String(o.value), label: o.label }))]} />
        </Row>
        <div className="props__modes props__modes--2">
          <Button label="length" active={snap.quantizeMode === "length"} tone="select" onClick={() => setQuantizeMode("length")} />
          <Button label="length + notes" active={snap.quantizeMode === "notes"} tone="select" onClick={() => setQuantizeMode("notes")} />
        </div>
        <p className="props__text dim">
          {snap.quantizeMode === "length"
            ? "Slices start on the grid and last whole steps; the notes inside stretch evenly to fit."
            : "The notes inside snap to the grid too. Notes that land on the same step split it."}
          {" "}Queued drones and repeats run on the grid as well.
        </p>
      </section>

      <section className="props__section">
        <header className="props__header">View</header>
        <Row label="Debug view" hint="Draw the playing slice's left and right edges and a playhead on the canvas (D)">
          <Toggle label={snap.debug ? "on" : "off"} on={snap.debug} onChange={toggleDebug} />
        </Row>
      </section>

      <section className="props__section">
        <header className="props__header">Playback</header>
        <div className="props__modes props__modes--2">
          <Button label="queue" active={snap.playMode === "queue"} tone="select" onClick={() => setPlayMode("queue")} />
          <Button label="together" active={snap.playMode === "together"} tone="select" onClick={() => setPlayMode("together")} />
        </div>
        <p className="props__text dim">
          {snap.playMode === "queue"
            ? "Each touch's slice waits for the ones before it."
            : `Each touch's slice starts at once and plays over the others. A repeated pitch gets its own voice (up to ${snap.instrument === "circuit" ? 16 : 256} sounding).`}
        </p>
        {snap.playMode === "queue" ? (
          <>
            <span className="props__label">Next starts</span>
            <div className="props__modes">
              {QUEUE_GAPS.map((gap) => (
                <Button key={gap} label={GAP_LABEL[gap]} active={snap.queueGap === gap} tone="select" onClick={() => setQueueGap(gap)} />
              ))}
            </div>
            {snap.queueGap === "time" ? (
              <Row label="Delay" hint="Seconds after the previous slice started (not scaled by the tempo)">
                <NumberBox value={snap.queueDelaySec} min={0} max={10} step={0.01} unit=" s" bar width={WIDTH} onChange={setQueueDelay} />
              </Row>
            ) : null}
            {snap.queueGap === "fraction" ? (
              <Row label="Fraction" hint="Of the previous slice's length, after it started (1 = when it ends)">
                <NumberBox value={snap.queueFraction} min={0} max={4} step={0.01} bar width={WIDTH} onChange={setQueueFraction} />
              </Row>
            ) : null}
            <p className="props__text dim">{GAP_TEXT[snap.queueGap]}</p>
          </>
        ) : null}
        <Row label="Double-tap loops" hint="Double-tap: the slice there loops until you double-tap its ringed dot again">
          <Toggle label={snap.doubleTapLoops ? "on" : "off"} on={snap.doubleTapLoops} onChange={toggleDoubleTapLoops} />
        </Row>
        <Row label="Tap time" hint="Two presses within this long are a double tap">
          <NumberBox value={snap.doubleTapMs} min={50} max={2000} step={10} unit=" ms" bar width={WIDTH} onChange={(doubleTapMs) => setDoubleTap({ doubleTapMs })} />
        </Row>
        <Row label="Tap radius" hint="Two presses within this distance are a double tap; also how close a double tap must be to a loop's dot to remove it">
          <NumberBox value={snap.doubleTapRadiusPx} min={1} max={300} step={1} unit=" px" bar width={WIDTH} onChange={(doubleTapRadiusPx) => setDoubleTap({ doubleTapRadiusPx })} />
        </Row>
      </section>

      <section className="props__section">
        <header className="props__header">Glide</header>
        <Row label="Glide" hint="Each slice plays as one held note that glides to each next note's pitch, instead of separate notes">
          <Toggle label={snap.glide.on ? "on" : "off"} on={snap.glide.on} onChange={(on) => setGlide({ on }, on ? "on" : "off")} />
        </Row>
        <Row label="Time" hint="How long each glide takes (real time, not scaled by the tempo)">
          <NumberBox value={snap.glide.ms} min={1} max={2000} step={1} unit=" ms" bar width={WIDTH} onChange={(ms) => setGlide({ ms }, "time")} />
        </Row>
        <Row label="After start" hint="How much of the glide falls after the next note's start (the rest is before it, at the end of the note before)">
          <NumberBox value={Math.round(snap.glide.after * 100)} min={0} max={100} step={1} unit=" %" bar width={WIDTH} onChange={(pct) => setGlide({ after: pct / 100 }, "after start")} />
        </Row>
      </section>

      <section className="props__section">
        <header className="props__header">Spread</header>
        <Row label="Detune" hint="Detune per spread step, alternating sharp and flat">
          <NumberBox value={snap.spread.cents} min={0} max={50} step={0.5} unit=" ¢" bar width={WIDTH} onChange={(cents) => setSpread({ cents }, "detune")} />
        </Row>
        <Row label="Stereo" hint="Pan per spread step: sharp to the right, flat to the left (1 = hard to the side at the first step)">
          <NumberBox value={snap.spread.stereo} min={0} max={1} step={0.01} bar width={WIDTH} onChange={(stereo) => setSpread({ stereo }, "stereo")} />
        </Row>
        <p className="props__text dim">
          Notes on the same pitch sounding at once (overlapping slice notes, drones, repeats) fan out: 0, +1, −1, +2, −2 … steps of detune and pan.
        </p>
      </section>

      <section className="props__section">
        <header className="props__header">Drag: speed and Macro 2</header>
        <Row label="Per 2×" hint="Dragging up from a press speeds its slice (or the loop a double tap made) up: twice as fast for every this many pixels. Down counts as none. Release locks the speed in.">
          <NumberBox value={snap.dragSpeedPx} min={10} max={1000} step={5} unit=" px" bar width={WIDTH} onChange={setDragSpeedPx} />
        </Row>
        <Row label="Right: 0→1" hint="Dragging right from a press sets its slice's Macro 2 (per note, 0..1): 1 at this many pixels. Left counts as 0. Release locks it in.">
          <NumberBox value={snap.dragMacroPx} min={10} max={2000} step={5} unit=" px" bar width={WIDTH} onChange={setDragMacroPx} />
        </Row>
        <p className="props__text dim">
          While you hold a press, how far you are above where you pressed sets its slice's speed (up: faster), and how far right sets its notes' Macro 2 (0 to 1), live. Release locks both in. Works for one-shot slices and for the loop a double tap leaves.
        </p>
      </section>

      <section className="props__section">
        <header className="props__header">Drag drops</header>
        <Row label="Rate" hint="Held and dragged, a pointer drops a touch where it is this many times a second. 0 = off.">
          <NumberBox value={snap.dragRateHz} min={0} max={60} step={0.5} unit=" /s" bar width={WIDTH} onChange={setDragRate} />
        </Row>
        <p className="props__text dim">
          Press and drag: a touch drops where the pointer is, {snap.dragRateHz > 0 ? `${snap.dragRateHz} times a second` : "off"}. Not scaled by the tempo.
        </p>
      </section>

      <section className={`props__section${snap.playMode === "together" ? " is-off" : ""}`}>
        <header className="props__header">Queued touches{snap.playMode === "together" ? " (queue mode only)" : ""}</header>
        <p className="props__text">
          A touch that waits in the queue sounds the melody note under it until its own slice starts.
        </p>
        <div className="props__modes">
          {QUEUED_MODES.map((mode) => (
            <Button key={mode} label={mode} active={q.mode === mode} tone="select" onClick={() => setQueued({ mode }, mode)} />
          ))}
        </div>
        <p className="props__text dim">{MODE_TEXT[q.mode]}</p>
      </section>

      <section className={`props__section${q.mode === "none" ? " is-off" : ""}`}>
        <header className="props__header">Volume</header>
        <Row label="Level" hint="The queued engine's level. The slices play at 0 dB.">
          <NumberBox value={q.levelDb} min={-40} max={6} step={0.5} unit=" dB" bar width={WIDTH} onChange={(levelDb) => setQueued({ levelDb }, "level")} />
        </Row>
      </section>

      {q.mode === "drone" ? (
        <section className="props__section">
          <header className="props__header">Drone</header>
          <Row label="Depth" hint="How far each pulse dips below the level (about 23 dB at most). 0 = steady.">
            <NumberBox value={q.depthDb} min={0} max={23} step={0.5} unit=" dB" bar width={WIDTH} onChange={(depthDb) => setQueued({ depthDb }, "depth")} />
          </Row>
          <Row label="LFO bottom" hint="Pulse rate for a touch at the bottom of the screen">
            <NumberBox value={q.lfoMinHz} min={0.01} max={20} step={0.01} unit=" Hz" width={WIDTH} onChange={(lfoMinHz) => setQueued({ lfoMinHz }, "LFO bottom")} />
          </Row>
          <Row label="LFO top" hint="Pulse rate for a touch at the top of the screen">
            <NumberBox value={q.lfoMaxHz} min={0.01} max={20} step={0.01} unit=" Hz" width={WIDTH} onChange={(lfoMaxHz) => setQueued({ lfoMaxHz }, "LFO top")} />
          </Row>
        </section>
      ) : null}

      {q.mode === "repeat" ? (
        <section className="props__section">
          <header className="props__header">Repeat</header>
          <Row label="Rate bottom" hint="Notes per second for a touch at the bottom of the screen">
            <NumberBox value={q.repeatMinHz} min={0.05} max={40} step={0.05} unit=" /s" width={WIDTH} onChange={(repeatMinHz) => setQueued({ repeatMinHz }, "rate bottom")} />
          </Row>
          <Row label="Rate top" hint="Notes per second for a touch at the top of the screen">
            <NumberBox value={q.repeatMaxHz} min={0.05} max={40} step={0.05} unit=" /s" width={WIDTH} onChange={(repeatMaxHz) => setQueued({ repeatMaxHz }, "rate top")} />
          </Row>
        </section>
      ) : null}
    </aside>
  );
}
