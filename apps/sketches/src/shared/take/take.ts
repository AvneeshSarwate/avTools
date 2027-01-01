// Takes: a performance in the composite, recorded as the sketches' inputs so
// it can be replayed live or rendered offline (render.ts), here or on another
// computer.
//
// Each sketch routes its input through an input channel: one function per
// sketch that takes a plain, JSON-able input (a pointer in the sketch's own
// coordinates, a button's action) and does what the input does. The DOM
// handlers build the input and call the channel; while recording, the channel
// also writes it down with its clock time. Replay calls the same handler at the
// same times. Anything that decides on time (double taps, holds, strokes)
// reads the clock (shared/clock.ts), not the event's own timestamp, so a
// replay or a render decides the same way.
//
// A take starts from "all off": every sketch's sound and interaction state
// reset, its project (the saved document) as it is. The file carries those
// projects, so a replay doesn't depend on what is saved where it runs.
import { proxy } from "valtio";
import { clockNow } from "../clock";
import { resetTransport } from "../transport";

/** One input to one sketch: JSON-able, `type` saying what it is. */
export type SketchInput = { type: string } & Record<string, unknown>;

/**
 * A pointer on a sketch's canvas, in the sketch's own orientation (a canvas
 * turned 90° on a portrait screen is turned back): x, y 0..1 across and down,
 * w, h the canvas's size in CSS pixels (for distances in pixels).
 */
export interface PointerInput extends SketchInput {
  type: "pointer";
  phase: "down" | "move" | "up" | "cancel";
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  button?: number;
  /** 0..1; mouse reports 0.5 while a button is down. */
  pressure?: number;
  /**
   * Coalesced samples since the last event (pens): x, y, pressure, and the
   * sample's time relative to this event in seconds (<= 0), flattened.
   */
  samples?: number[];
}

export interface CompositeView {
  viewport: { w: number; h: number };
  fullscreen: boolean;
  corner: { left: boolean; bottom: boolean };
  /** The composite's tempo and quantize, and which of its panels are open. Absent in early takes. */
  transport?: { bpm: number; on: boolean; quantize: number; quantizeMode: "length" | "notes" };
  panels?: { controls: boolean; tempo: boolean };
  /** The sketches shown side by side, by slug, in order. Absent: `start.show` alone. */
  views?: string[];
}

export interface TakeEvent {
  /** Seconds from the start of the take. */
  t: number;
  /** The sketch's slug, or "composite" for the composite's own inputs. */
  sketch: string;
  input: SketchInput;
}

export const TAKE_KIND = "sketches-take";
export const TAKE_FORMAT = 1;

export interface Take {
  kind: typeof TAKE_KIND;
  format: typeof TAKE_FORMAT;
  recordedAt: string;
  /** The code it was recorded with: replays follow the code, so a later commit may play it differently. */
  app: { commit: string | null; dirty: boolean };
  /** The root random generator is reseeded with this at the start. */
  seed: string;
  /** Composite and per-sketch state at the start (which sketch is shown, tools). */
  start: {
    show: string;
    sketches: Record<string, unknown>;
    /** The composite's view: the window's size (CSS px), fullscreen, the switcher's corner. Absent in early takes. */
    composite?: CompositeView;
  };
  /** Each sketch's project (its saved document) at the start. */
  projects: Record<string, unknown>;
  events: TakeEvent[];
  /** Seconds. */
  duration: number;
}

export function isTake(data: unknown): data is Take {
  const take = data as Take;
  return !!take && typeof take === "object" && take.kind === TAKE_KIND && typeof take.format === "number" &&
    Array.isArray(take.events) && typeof take.duration === "number" && !!take.projects && !!take.start;
}

// --- channels ------------------------------------------------------------------

const handlers = new Map<string, (input: SketchInput) => void>();

/** What the take machinery is doing (the composite's controls show it). */
export const takeState = proxy<{ mode: "idle" | "recording" | "replaying"; events: number; seconds: number }>({
  mode: "idle",
  events: 0,
  seconds: 0,
});

let recording: { t0: number; events: TakeEvent[] } | null = null;

/**
 * A sketch's input channel: `handle` does what an input does. The returned
 * function is what the sketch's DOM handlers call; it records the input while
 * a take is being recorded, and drops live input while one is replaying (so
 * a stray touch can't change the performance).
 */
export function inputChannel<I extends SketchInput>(sketch: string, handle: (input: I) => void): (input: I) => void {
  handlers.set(sketch, handle as (input: SketchInput) => void);
  return (input) => {
    if (takeState.mode === "replaying") return;
    if (recording) {
      recording.events.push({ t: round(clockNow() - recording.t0, 6), sketch, input });
      takeState.events = recording.events.length;
    }
    handle(input);
  };
}

/** Replay: run one recorded input (its handler; nothing is recorded). */
export function replayInput(event: TakeEvent) {
  const handle = handlers.get(event.sketch);
  if (!handle) {
    console.warn(`[take] no input channel for "${event.sketch}"`);
    return;
  }
  try {
    handle(event.input);
  } catch (error) {
    console.error(`[take] ${event.sketch} input failed`, event.input, error);
  }
}

export function beginRecording() {
  recording = { t0: clockNow(), events: [] };
  resetTransport(recording.t0);
  Object.assign(takeState, { mode: "recording", events: 0, seconds: 0 });
}

/** Seconds since the take started (0 when not recording). */
export const recordingSeconds = () => (recording ? clockNow() - recording.t0 : 0);

export function endRecording(): { events: TakeEvent[]; duration: number } {
  const done = recording ?? { t0: clockNow(), events: [] };
  recording = null;
  takeState.mode = "idle";
  return { events: done.events, duration: round(clockNow() - done.t0, 6) };
}

export const setReplaying = (on: boolean) => void (takeState.mode = on ? "replaying" : "idle");

// --- helpers -------------------------------------------------------------------

export const round = (value: number, places = 5) => {
  const scale = 10 ** places;
  return Math.round(value * scale) / scale;
};

/**
 * A DOM pointer event as a PointerInput on an element showing the sketch,
 * turned back to the sketch's orientation when `rotated` (shown turned 90°
 * clockwise: the sketch's x runs down the screen, its y right to left).
 * `withSamples` adds the coalesced samples (pens).
 */
export function pointerInput(
  phase: PointerInput["phase"],
  event: PointerEvent,
  element: Element,
  { rotated = false, withSamples = false }: { rotated?: boolean; withSamples?: boolean } = {},
): PointerInput {
  const rect = element.getBoundingClientRect();
  const unit = (e: { clientX: number; clientY: number }) => {
    const across = (e.clientX - rect.left) / rect.width;
    const down = (e.clientY - rect.top) / rect.height;
    return rotated ? { x: down, y: 1 - across } : { x: across, y: down };
  };
  const at = unit(event);
  const input: PointerInput = {
    type: "pointer",
    phase,
    id: event.pointerId,
    x: round(at.x),
    y: round(at.y),
    w: Math.round(rotated ? rect.height : rect.width),
    h: Math.round(rotated ? rect.width : rect.height),
  };
  if (event.button !== 0 && event.button !== -1) input.button = event.button;
  if (event.pointerType !== "mouse" || event.pressure !== 0.5) input.pressure = round(event.pressure, 3);
  if (withSamples) {
    const coalesced = event.getCoalescedEvents?.() ?? [];
    if (coalesced.length > 1) {
      input.samples = coalesced.flatMap((sample) => {
        const s = unit(sample);
        return [round(s.x), round(s.y), round(sample.pressure, 3), round((sample.timeStamp - event.timeStamp) / 1000, 4)];
      });
    }
  }
  return input;
}
