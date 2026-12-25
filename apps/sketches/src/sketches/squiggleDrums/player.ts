// Playback, all on core-timing (src/shared/clock.ts): every play is a branch
// of the root context and waits in logical time, so parallel phrases started
// together stay together.
//
//   playSquiggle   a squiggle's phrase once (play tool: tap a squiggle)
//   playLine       one instance of a play line: a dot travels the line; each
//                  trigger plays the squiggles it passes near together, each
//                  loop rests
//   lab loop       (edit) the selected squiggle's phrase, or the stroke under
//                  review, over and over; each pass re-reads the phrase, so
//                  parameter changes are heard on the next pass
//
// Runtime state for the canvas (plain objects, read every frame): the dots
// of the playing line instances and the time each kink last sounded.
import { snapshot, subscribe } from "valtio";
import { asBrowser, rootContext } from "../../shared/clock";
import type { TimeContext } from "@avtools/core-timing";
import { drums } from "./drums";
import { live } from "./flow";
import { kinksOf, phraseOf, type Phrase } from "./kinks";
import { regridSchedule, scheduleOf, squigglePhrase, type Span } from "./loops";
import { regionAt, regionVoices, type GuideMode, type GuideShape } from "./model";
import type { SketchDoc } from "./model";
import { FINE_STEP } from "./stroke";
import { onUpdate } from "../../shared/frameLoop";
import { effectiveTiming, followTempo, gridOf, logicalTime, nearestLine, nextLine, transport, transportBeats, waitForBeat } from "../../shared/transport";
import { doc, findLine, findSquiggle, ui } from "./store";

// On its own page the sketch's tempo is the transport's (a host page sets its own).
followTempo(doc.timing.bpm);
subscribe(doc, () => followTempo(doc.timing.bpm));

/** The grid now (beats, 0: off). Every play starts on a line of it. */
const grid = () => gridOf(effectiveTiming(doc.timing));

// Lines under way move to a new grid (or length / notes) as soon as it changes.
const regridListeners = new Set<() => void>();
const quantizeKey = () => `${grid()}:${effectiveTiming(doc.timing).quantizeMode}`;
let quantizeNow = quantizeKey();
const checkGrid = () => {
  if (quantizeKey() === quantizeNow) return;
  quantizeNow = quantizeKey();
  for (const listener of [...regridListeners]) listener();
};
subscribe(doc, checkGrid);
subscribe(transport, checkGrid);

/** Wait until a transport beat (true), or until the grid changes (false). */
function waitForBeatOrRegrid(ctx: TimeContext, beat: number): Promise<boolean> {
  if (ctx.isCanceled) return Promise.reject(new Error("context canceled"));
  return new Promise((resolve, reject) => {
    const regrid = () => {
      regridListeners.delete(regrid);
      resolve(false);
      sleeper.cancel();
    };
    regridListeners.add(regrid);
    const sleeper = ctx.branch(async (child) => {
      try {
        await waitForBeat(child, beat);
        resolve(true);
      } catch (error) {
        reject(error); // cancelled with the line (after a regrid this does nothing)
      } finally {
        regridListeners.delete(regrid);
      }
    }, "line wait");
  });
}

export const now = () => rootContext().scheduler.now();

/** When each kink last sounded: key `${squiggleId}:${kinkIndex}` (`live:` for the stroke under review). */
export const flashes = new Map<string, number>();

export interface LineInstance {
  id: number;
  lineId: string;
  /** The line's points as they were when the play started. */
  points: readonly number[];
  spans: Span[];
  /** Transport beats. */
  start: number;
  duration: number;
}
export const instances: LineInstance[] = [];
let instanceIds = 1;
const running = new Set<{ cancel(): void }>();

let started = false;
/** From a gesture: resume audio and load every voice the mappings use. */
export function startAudio() {
  drums.start();
  if (started) return;
  started = true;
  const prepareAll = () => {
    for (const maps of Object.values(doc.mappings)) for (const map of maps) drums.prepare(map);
    for (const pitched of Object.values(doc.pitched)) drums.prepare(pitched.voice);
  };
  prepareAll();
  subscribe(doc, prepareAll);
}

/** Resolves once every voice the mappings use has loaded (a render waits for this). */
export async function audioReady() {
  startAudio();
  await drums.ready();
}

/** Play a phrase from `start` (transport beats, so a tempo change reaches it at once). */
async function playPhrase(ctx: TimeContext, phrase: Phrase, shape: GuideShape, mode: GuideMode | undefined, flashKey: string, start: number) {
  for (const hit of phrase.hits) {
    await waitForBeat(ctx, start + hit.beat);
    // Read at the hit, so voice and pitch edits are heard at once.
    const map = regionVoices(doc, shape, mode)[hit.region];
    if (map && !hit.merged) drums.hit(map, hit.velocity);
    flashes.set(`${flashKey}:${hit.kink}`, now());
  }
  await waitForBeat(ctx, start + phrase.length);
}

function track(handle: { cancel(): void }) {
  running.add(handle);
  return handle;
}

export function playSquiggle(id: string) {
  startAudio();
  const squiggle = findSquiggle(id);
  if (!squiggle) return;
  const phrase = squigglePhrase(squiggle, doc);
  if (!phrase.hits.length) return;
  const { shape, mode } = squiggle;
  const start = nextLine(transportBeats(), grid());
  const handle = track(rootContext().branch(async (ctx) => {
    try {
      await playPhrase(ctx, phrase, shape, mode, id, start);
    } catch {
      // cancelled
    } finally {
      running.delete(handle);
    }
  }, "squiggle"));
}

/** Lines looping now, by line id. */
const looping = new Map<string, { cancel(): void }>();

export const isLooping = (lineId: string) => looping.has(lineId);

/**
 * Toggle a line: start it looping (a dot goes round it again and again), or
 * stop it if it already is. Each pass re-reads the line and the parameters,
 * so edits are heard on the next pass; a deleted line stops. Quantized, it
 * starts on the next grid line, and every pass is whole steps. Quantize is the
 * exception to "next pass": when it changes, the next phrase already starts on
 * the new grid (regridSchedule).
 */
export function playLine(lineId: string) {
  const current = looping.get(lineId);
  if (current) {
    current.cancel();
    return;
  }
  startAudio();
  if (!findLine(lineId)) return;
  let start = transportBeats();
  const handle = track(rootContext().branch(async (ctx) => {
    let instance: LineInstance | null = null;
    try {
      while (true) {
        start = nextLine(start, grid());
        await waitForBeat(ctx, start);
        const line = findLine(lineId);
        if (!line) return;
        const points = line.points;
        // The pass's own copy: a new grid retimes this journey, not an edited one.
        const pass = snapshot(doc) as SketchDoc;
        const playing: LineInstance = { id: instanceIds++, lineId, points, start, ...scheduleOf(points, pass) };
        instance = playing;
        instances.push(instance);
        const regrid = (started: number) => {
          const next = scheduleOf(points, { ...pass, timing: doc.timing });
          Object.assign(playing, regridSchedule(playing.spans, next, started, transportBeats() - start, (earliest, ideal) => {
            const step = grid();
            return step > 0 ? Math.max(nextLine(start + earliest, step), nearestLine(start + ideal, step)) - start : ideal;
          }));
        };
        for (let i = 0; i < playing.spans.length; i++) {
          while (!(await waitForBeatOrRegrid(ctx, start + playing.spans[i].t0))) regrid(i);
          const span = playing.spans[i];
          const at = start + span.t0;
          if (span.squiggles) {
            for (const id of span.squiggles) {
              const squiggle = findSquiggle(id);
              if (!squiggle) continue;
              const phrase = squigglePhrase(squiggle, doc);
              const { shape, mode } = squiggle;
              ctx.branch(async (child) => {
                try {
                  await playPhrase(child, phrase, shape, mode, id, at);
                } catch {
                  // cancelled with the line
                }
              }, "loop phrase");
            }
          }
        }
        // At least a moment per pass, so a degenerate line can't spin.
        while (!(await waitForBeatOrRegrid(ctx, start + Math.max(0.05, playing.duration)))) regrid(playing.spans.length);
        start += Math.max(0.05, playing.duration);
        const index = instances.indexOf(instance);
        if (index >= 0) instances.splice(index, 1);
        instance = null;
      }
    } catch {
      // stopped
    } finally {
      running.delete(handle);
      if (looping.get(lineId) === handle) looping.delete(lineId);
      if (instance) {
        const index = instances.indexOf(instance);
        if (index >= 0) instances.splice(index, 1);
      }
    }
  }, "play line"));
  looping.set(lineId, handle);
}

// ------------------------------------------------------------ lab loop

let lab: { cancel(): void } | null = null;

/** The phrase the lab loop plays now: the stroke under review, else the selected squiggle. */
function labPhrase(): { phrase: Phrase; shape: GuideShape; mode: GuideMode | undefined; key: string } | null {
  if (live.stroke && (ui.flow.step === "review" || ui.flow.step === "drawing")) {
    const fine = live.stroke.fine();
    const { kinks } = kinksOf(fine, doc.kink);
    return { phrase: phraseOf(fine, kinks, doc.guideShape, doc.guideSize, doc.timing), shape: doc.guideShape, mode: doc.guideMode, key: "live" };
  }
  const selected = ui.selected;
  const squiggle = selected?.kind === "squiggle" ? findSquiggle(selected.id) : undefined;
  if (!squiggle) return null;
  return { phrase: squigglePhrase(squiggle, doc), shape: squiggle.shape, mode: squiggle.mode, key: squiggle.id };
}

export function setLabLoop(on: boolean) {
  lab?.cancel();
  lab = null;
  if (!on) return;
  startAudio();
  lab = rootContext().branch(async (ctx) => {
    const browser = asBrowser(ctx);
    let start = transportBeats();
    try {
      while (true) {
        start = nextLine(start, grid());
        await waitForBeat(ctx, start);
        const current = labPhrase();
        if (!current || !current.phrase.hits.length) {
          await browser.waitSec(0.25);
          start = transportBeats(logicalTime());
          continue;
        }
        await playPhrase(ctx, current.phrase, current.shape, current.mode, current.key, start);
        start += current.phrase.length;
      }
    } catch {
      // stopped
    }
  }, "lab loop");
}

export function stopAll() {
  for (const handle of [...running]) handle.cancel();
  running.clear();
  looping.clear();
  instances.length = 0;
  drums.panic();
}

// ------------------------------------------------------------ live hits

/**
 * While a stroke is being drawn, each kink plays its drum once it is settled:
 * when the stroke has gone far enough past it (half the window plus half the
 * smoothing) that more drawing can no longer change its turning, so a frame
 * or two after the turn is drawn. A kink is played once; one that later
 * drifts by less than the minimum spacing counts as already played.
 */
const played = new WeakMap<object, number[]>();

onUpdate((time) => {
  const stroke = live.stroke;
  if (!stroke || ui.flow.step !== "drawing") return;
  const fine = stroke.fine();
  if (fine.n < 3) return;
  let done = played.get(stroke);
  if (!done) played.set(stroke, (done = []));
  const settle = doc.kink.windowPx / 2 + doc.kink.smoothPx / 2 + FINE_STEP;
  const { kinks } = kinksOf(fine, doc.kink);
  const voices = regionVoices(doc, doc.guideShape, doc.guideMode);
  kinks.forEach((kink, i) => {
    if (fine.length - kink.s < settle) return;
    if (done.some((s) => Math.abs(s - kink.s) < Math.max(1, doc.kink.minSpacingPx))) return;
    done.push(kink.s);
    const map = voices[regionAt(doc.guideShape, kink.x / doc.guideSize, kink.y / doc.guideSize)];
    if (map) drums.hit(map, doc.timing.pressureVelocity ? 0.35 + 0.65 * kink.pressure : 1);
    flashes.set(`live:${i}`, time);
  });
});
