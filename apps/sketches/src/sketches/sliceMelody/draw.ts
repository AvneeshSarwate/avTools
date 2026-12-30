// The picture's parts, in plain canvas 2D at whatever size: the canvas itself,
// the composite's thumbnail and the presets' all draw with these.
import type { PresetLayout } from "../../shared/PresetRow";
import { sliceDotRadius, type Slice } from "./engine";
import { loopLength, pitchRange, pitchY, sliceWidthBeats, type PitchRange, type Preset, type TimedNote } from "./model";

/** The paper the other sketches are drawn on (split-sweep's tiles, squiggle-drums' page). */
const BACKGROUND = "#ece8df";
const INK = "#141414";
const BLUE = "120, 210, 255";
/** Lines across the canvas at every octave of these notes, by pitch class: C red, Ab orange. */
const PITCH_LINES = new Map([[0, "#d92b20"], [8, "#f08c00"]]);

type G = CanvasRenderingContext2D;

/**
 * The melody as one stepped black line across the loop, on paper: each note a
 * level at its pitch from its start to the next note's start, joined by risers;
 * rests hold the last pitch, and the start of the loop carries on from its last
 * note (the melody loops). `grabbed` notes are drawn thicker. Behind it, the
 * PITCH_LINES in view.
 */
export function drawRoll(g: G, w: number, h: number, notes: readonly TimedNote[], range: PitchRange, grabbed: readonly string[] = []) {
  g.fillStyle = BACKGROUND;
  g.fillRect(0, 0, w, h);
  const loop = loopLength(notes);
  if (!notes.length || loop <= 0) return;
  const sorted = [...notes].sort((a, b) => a.position - b.position);
  const thick = Math.max(1, Math.min(w, h) * 0.006);
  const thin = Math.max(1, thick * 0.4);
  for (let pitch = range.low; pitch <= range.high; pitch++) {
    const color = PITCH_LINES.get(((pitch % 12) + 12) % 12);
    if (!color) continue;
    g.fillStyle = color;
    g.fillRect(0, pitchY(range, pitch) * h - thin / 2, w, thin);
  }
  g.strokeStyle = INK;
  g.lineWidth = thick;
  g.lineJoin = "miter";
  g.lineCap = "butt";
  g.beginPath();
  let level = pitchY(range, sorted[sorted.length - 1].pitch) * h;
  g.moveTo(0, level);
  for (const note of sorted) {
    const x = (note.position / loop) * w;
    g.lineTo(x, level);
    level = pitchY(range, note.pitch) * h;
    g.lineTo(x, level);
  }
  g.lineTo(w, level);
  g.stroke();

  if (!grabbed.length) return;
  g.lineWidth = thick * 2.5;
  g.beginPath();
  sorted.forEach((note, i) => {
    if (!grabbed.includes(note.id)) return;
    const y = pitchY(range, note.pitch) * h;
    g.moveTo((note.position / loop) * w, y);
    g.lineTo(((sorted[i + 1]?.position ?? loop) / loop) * w, y);
  });
  g.stroke();
}

const wrap = (beat: number, loop: number) => (((beat % loop) + loop) % loop) / loop;

/** A slice's span of the loop, shaded (in two parts when it wraps). */
function drawSpan(g: G, w: number, h: number, { start, width, loop }: NonNullable<Slice["range"]>) {
  const left = wrap(start, loop) * w;
  const right = wrap(start + width, loop) * w;
  const spans = width >= loop ? [[0, w]] : left <= right ? [[left, right]] : [[left, w], [0, right]];
  g.fillStyle = `rgba(${BLUE}, 0.11)`;
  for (const [a, b] of spans) g.fillRect(a, 0, b - a, h);
}

/** Debug view: a playing slice's span and its playhead. */
export function drawPass(g: G, w: number, h: number, slice: Slice) {
  const range = slice.range;
  if (!range || range.loop <= 0) return;
  drawSpan(g, w, h, range);
  const head = wrap(range.start + slice.progress * range.width, range.loop) * w;
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(head, 0);
  g.lineTo(head, h);
  g.stroke();
}

export function drawDot(g: G, w: number, h: number, at: { x: number; y: number }, radius: number, alpha: number) {
  g.fillStyle = `rgba(${BLUE}, ${alpha})`;
  g.beginPath();
  g.arc(at.x * w, at.y * h, radius, 0, Math.PI * 2);
  g.fill();
}

/** A preset's picture: its melody with every loop on, spans shaded and dots at full strength. */
export function drawPreset(g: G, w: number, h: number, preset: Preset, layout: PresetLayout) {
  drawRoll(g, w, h, preset.notes, pitchRange(preset.notes));
  const loop = loopLength(preset.notes);
  if (loop > 0) {
    for (const { x, y } of preset.loops) {
      const width = sliceWidthBeats(y);
      drawSpan(g, w, h, { start: x * loop - width / 2, width, loop });
    }
  }
  // As on the canvas, but never too small to see.
  const radius = Math.max(sliceDotRadius(layout.width, layout.height) * (w / layout.width), Math.min(w, h) * 0.05);
  for (const at of preset.loops) drawDot(g, w, h, at, radius, 1);
}
