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
import { subscribe } from "valtio";
import { asBrowser, rootContext } from "../../shared/clock";
import type { TimeContext } from "@avtools/core-timing";
import { drums } from "./drums";
import { live } from "./flow";
import { kinksOf, phraseOf, type Phrase } from "./kinks";
import { scheduleOf, squigglePhrase, type Span } from "./loops";
import { regionAt, regionVoices, type GuideMode, type GuideShape } from "./model";
import { FINE_STEP } from "./stroke";
import { onUpdate } from "../../shared/frameLoop";
import { doc, findLine, findSquiggle, ui } from "./store";

export const now = () => rootContext().scheduler.now();

/** When each kink last sounded: key `${squiggleId}:${kinkIndex}` (`live:` for the stroke under review). */
export const flashes = new Map<string, number>();

export interface LineInstance {
  id: number;
  lineId: string;
  /** The line's points as they were when the play started. */
  points: readonly number[];
  spans: Span[];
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

async function playPhrase(ctx: TimeContext, phrase: Phrase, shape: GuideShape, mode: GuideMode | undefined, flashKey: string) {
  const browser = asBrowser(ctx);
  const secPerBeat = 60 / doc.timing.bpm;
  let at = 0;
  for (const hit of phrase.hits) {
    const wait = (hit.beat - at) * secPerBeat;
    if (wait > 0) await browser.waitSec(wait);
    at = Math.max(at, hit.beat);
    // Read at the hit, so voice and pitch edits are heard at once.
    const map = regionVoices(doc, shape, mode)[hit.region];
    if (map) drums.hit(map, hit.velocity);
    flashes.set(`${flashKey}:${hit.kink}`, now());
  }
  const rest = (phrase.length - at) * secPerBeat;
  if (rest > 0) await browser.waitSec(rest);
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
  const handle = track(rootContext().branch(async (ctx) => {
    try {
      await playPhrase(ctx, phrase, shape, mode, id);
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
 * so edits are heard on the next pass; a deleted line stops.
 */
export function playLine(lineId: string) {
  const current = looping.get(lineId);
  if (current) {
    current.cancel();
    return;
  }
  startAudio();
  if (!findLine(lineId)) return;
  const handle = track(rootContext().branch(async (ctx) => {
    const browser = asBrowser(ctx);
    let instance: LineInstance | null = null;
    try {
      while (true) {
        const line = findLine(lineId);
        if (!line) return;
        const points = line.points;
        const { spans, duration } = scheduleOf(points, doc);
        instance = { id: instanceIds++, lineId, points, spans, start: browser.time, duration };
        instances.push(instance);
        let at = 0;
        for (const span of spans) {
          if (span.t0 > at) await browser.waitSec(span.t0 - at);
          at = span.t0;
          if (span.squiggles) {
            for (const id of span.squiggles) {
              const squiggle = findSquiggle(id);
              if (!squiggle) continue;
              const phrase = squigglePhrase(squiggle, doc);
              const { shape, mode } = squiggle;
              ctx.branch(async (child) => {
                try {
                  await playPhrase(child, phrase, shape, mode, id);
                } catch {
                  // cancelled with the line
                }
              }, "loop phrase");
            }
          }
        }
        // At least a moment per pass, so a degenerate line can't spin.
        await browser.waitSec(Math.max(0.05, duration - at));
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
    try {
      while (true) {
        const current = labPhrase();
        if (!current || !current.phrase.hits.length) {
          await browser.waitSec(0.25);
          continue;
        }
        await playPhrase(ctx, current.phrase, current.shape, current.mode, current.key);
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
