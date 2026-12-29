// The page's audio context, and how engines time their events on it.
//
// Realtime: one AudioContext; engines send events untimed (they sound on the
// next render quantum).
//
// Offline (a take being rendered, src/shared/take/render.ts): an
// OfflineAudioContext that the renderer renders in step with the offline
// clock, `latency` seconds ahead: an event made at clock time t is stamped
// for audio time t + latency, by when the audio has not yet been rendered.
// Engines that take timestamps use `eventTime()`; engines that don't hand
// their delivery to `atEventTime`, which the renderer runs while the audio is
// paused at that time. The renderer waits for `track`ed deliveries before it
// lets the audio go on.
import { isNativeAudio, onAudioWhere } from "./audioHost";
import { clockNow } from "./clock";

let context: AudioContext | null = null;

interface OfflineAudio {
  context: OfflineAudioContext;
  latency: number;
  pending: Set<Promise<unknown>>;
  /** Deliveries waiting for the audio to reach their time, in order. */
  due: { time: number; run: () => unknown }[];
}

let offline: OfflineAudio | null = null;

/**
 * The page's AudioContext. It may be made before any user gesture (it starts
 * suspended, which lets audio engines load early); `resume` (the default)
 * starts it, which browsers allow only from a gesture, at least the first time.
 * Offline, the render's context.
 */
export function audioContext({ resume = true } = {}): BaseAudioContext {
  if (offline) return offline.context;
  context ??= new AudioContext({ latencyHint: "interactive" });
  // With the engines in the native host it has nothing to play.
  if (resume && !isNativeAudio() && context.state !== "running") void context.resume().catch((error) => console.error("[audio]", error));
  return context;
}

onAudioWhere(() => {
  // Back in the page: from a click, so it may start.
  if (isNativeAudio()) void context?.suspend().catch((error) => console.error("[audio]", error));
  else audioContext();
});

let output: { context: BaseAudioContext; node: GainNode } | null = null;

/**
 * Where engines play: one gain into the context's destination, so the whole
 * page's sound can be tapped (a take captured live records from here).
 */
export function audioOutput(): AudioNode {
  const ctx = audioContext({ resume: false });
  if (output?.context !== ctx) {
    const node = ctx.createGain();
    node.connect(ctx.destination);
    output = { context: ctx, node };
  }
  return output.node;
}

/**
 * Seconds from a sound being made to it leaving the speakers (0 when the
 * browser does not say). Drawing this far behind the audio clock lines the
 * picture up with what is heard. Offline the render lines them up itself: 0.
 */
export function outputDelay(): number {
  if (offline || isNativeAudio() || !context || context.state !== "running") return 0;
  const output = (context as AudioContext & { outputLatency?: number }).outputLatency;
  return (Number.isFinite(output) ? output! : 0) + (Number.isFinite(context.baseLatency) ? context.baseLatency : 0);
}

// --- offline rendering ---------------------------------------------------------

/** Render on `ctx` (call before any engine asks for audioContext()). */
export function useOfflineAudio(ctx: OfflineAudioContext, latency: number) {
  if (context) throw new Error("useOfflineAudio: the realtime context already exists");
  offline = { context: ctx, latency, pending: new Set(), due: [] };
}

export const isOfflineAudio = () => offline !== null;

/** Offline: the audio time an event made now is stamped with. Realtime: undefined (send untimed). */
export function eventTime(): number | undefined {
  return offline ? clockNow() + offline.latency : undefined;
}

/** Offline: the renderer waits for this before letting the audio go on. Returns `promise`. */
export function track<T>(promise: Promise<T>): Promise<T> {
  if (!offline) return promise;
  const pending = offline.pending;
  const settled = promise.then(() => {}, () => {}).finally(() => pending.delete(settled));
  pending.add(settled);
  return promise;
}

/**
 * Deliver untimed events at the time an event made now sounds: realtime now;
 * offline when the render's audio is paused at that time (for engines that
 * take no timestamps).
 */
export function atEventTime(run: () => unknown) {
  if (!offline) {
    run();
    return;
  }
  offline.due.push({ time: clockNow() + offline.latency, run });
}

/** For the renderer: everything delivered so far has reached the engines. */
export async function settleDeliveries() {
  while (offline?.pending.size) await Promise.all([...offline.pending]);
}

/** For the renderer: take the deliveries due at or before `time`, in order. */
export function takeDue(time: number): { time: number; run: () => unknown }[] {
  if (!offline) return [];
  const due = offline.due;
  let n = 0;
  while (n < due.length && due[n].time <= time) n++;
  return due.splice(0, n);
}

/** For the renderer: the time of the next waiting delivery. */
export const nextDue = () => offline?.due[0]?.time;
