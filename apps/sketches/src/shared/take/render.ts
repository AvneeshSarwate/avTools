// Offline rendering of a take: the page's clock and audio run on logical time
// that this steps frame by frame, as fast as the machine allows, and the
// picture and sound are encoded into a video file.
//
//   clock   an OfflineRunner (core-timing) is the page's root context
//           (shared/clock.ts useOfflineClock): every branch, wait and frame
//           of every sketch runs as it would live, at exact logical times.
//   audio   an OfflineAudioContext (shared/audio.ts useOfflineAudio) renders
//           in step, `latency` seconds ahead of the clock: an event made at
//           clock time t is stamped t + latency, which the audio hasn't
//           reached yet. Per video frame at time t: the clock steps to t, the
//           frame is drawn and encoded, and the audio renders up to
//           t + latency, stopping at each untimed delivery's time on the way.
//           The output audio starts `latency` in, so sound and picture line up.
//   picture whatever the job draws: the composite's full view (paint.ts) or
//           the shown sketch alone (drawTakeFrame), at the output's resolution.
//
// installOffline must run before any sketch module is imported (they make
// their engines and frame loops on import).
import { OfflineRunner } from "@avtools/core-timing";
import {
  AudioBufferSource, BufferTarget, CanvasSource, getFirstEncodableAudioCodec, getFirstEncodableVideoCodec, Mp4OutputFormat,
  Output, QUALITY_HIGH,
} from "mediabunny";
import { nextDue, settleDeliveries, takeDue, useOfflineAudio } from "../audio";
import { useOfflineClock } from "../clock";
import type { EmbeddableSketch } from "../embed";
import type { Take } from "./take";

export interface RenderOptions {
  fps: number;
  width: number;
  height: number;
  sampleRate: number;
  /** Seconds rendered after the take's end, for release tails. */
  tailSec: number;
}

export const DEFAULT_RENDER: RenderOptions = { fps: 60, width: 1920, height: 1080, sampleRate: 48000, tailSec: 2 };

const QUANTUM = 128;
/** How far ahead of the clock the audio is stamped: one frame, plus two render quanta (the audio pauses on quantum boundaries). */
const latencyOf = (options: RenderOptions) => 1 / options.fps + (2 * QUANTUM) / options.sampleRate;

export interface OfflineSetup {
  runner: OfflineRunner<unknown>;
  audio: OfflineAudioContext;
  options: RenderOptions;
  latency: number;
}

/** Put the page on an offline clock and audio context for rendering `take`. Before importing any sketch. */
export function installOffline(take: Take, options: RenderOptions = DEFAULT_RENDER): OfflineSetup {
  // (core-timing yields between timeslices through a MessageChannel: no
  // timer clamping or hidden-tab throttling slows the render.)
  const runner = new OfflineRunner(async (ctx) => {
    while (true) await ctx.waitFrame();
  }, { fps: options.fps, debugName: "offline-root", seed: take.seed });
  useOfflineClock(runner);
  const latency = latencyOf(options);
  const seconds = take.duration + options.tailSec + latency + 0.1;
  const audio = new OfflineAudioContext(2, Math.ceil(seconds * options.sampleRate), options.sampleRate);
  useOfflineAudio(audio, latency);
  return { runner, audio, options, latency };
}

export interface RenderJob {
  setup: OfflineSetup;
  take: Take;
  /** Draw the frame at `time` into the whole of `g`'s canvas (width × height device pixels). */
  draw(g: CanvasRenderingContext2D, width: number, height: number, time: number): void;
  /** Called with 0..1 as frames are done. Return false to stop. */
  onProgress?(fraction: number, frame: number, frames: number): boolean | void;
}

export interface RenderResult {
  video: Blob;
  /** The video's container and codecs. */
  format: { container: "mp4"; video: string; audio: string };
  /** The mixed sound alone, as a WAV (32-bit float). */
  wav: Blob;
  seconds: number;
  frames: number;
  /** Wall-clock seconds the render took. */
  elapsed: number;
}

/** Draw `sketch` as it is at `time`, letterboxed to its aspect on black, into the whole of `g`'s canvas. */
export function drawTakeFrame(g: CanvasRenderingContext2D, width: number, height: number, sketch: EmbeddableSketch, time: number) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.fillStyle = "#000";
  g.fillRect(0, 0, width, height);
  let w = width;
  let h = height;
  if (sketch.aspect) {
    if (width / height > sketch.aspect) w = Math.round(height * sketch.aspect);
    else h = Math.round(width / sketch.aspect);
  }
  g.save();
  g.translate(Math.floor((width - w) / 2), Math.floor((height - h) / 2));
  g.beginPath();
  g.rect(0, 0, w, h);
  g.clip();
  sketch.drawThumbnail(g, w, h, time);
  g.restore();
}

/**
 * The audio context stepped in short renders: renderTo(t) renders up to t
 * (a render-quantum boundary at or before it) and pauses there.
 */
function audioStepper(audio: OfflineAudioContext) {
  let started = false;
  let done: Promise<AudioBuffer> | null = null;
  const sr = audio.sampleRate;
  const boundary = (time: number) => (Math.floor((time * sr) / QUANTUM) * QUANTUM) / sr;
  const end = (audio.length / sr) - QUANTUM / sr;
  return {
    /** The last time it can pause at. */
    end: boundary(end),
    async renderTo(time: number) {
      const at = Math.min(boundary(time), boundary(end));
      if (at <= audio.currentTime) return;
      const paused = audio.suspend(at);
      if (!started) {
        started = true;
        done = audio.startRendering();
      } else {
        await audio.resume();
      }
      await paused;
    },
    /** Render the rest and return the whole buffer. */
    async finish(): Promise<AudioBuffer> {
      if (!started) return audio.startRendering();
      await audio.resume();
      return done!;
    },
  };
}

/**
 * Render a take whose sketches are loaded, all off, and replaying on the
 * offline clock (the replay branch already started at time 0).
 */
export async function renderTake(job: RenderJob): Promise<RenderResult> {
  const { runner, audio, options, latency } = job.setup;
  const started = performance.now();
  const seconds = job.take.duration + options.tailSec;
  const frames = Math.max(1, Math.ceil(seconds * options.fps));

  const canvas = document.createElement("canvas");
  canvas.width = options.width;
  canvas.height = options.height;
  const g = canvas.getContext("2d", { alpha: false })!;

  const videoCodec = await getFirstEncodableVideoCodec(["avc", "vp9", "av1", "vp8"], { width: options.width, height: options.height, frameRate: options.fps });
  const audioCodec = await getFirstEncodableAudioCodec(["aac", "opus"], { numberOfChannels: 2, sampleRate: options.sampleRate });
  if (!videoCodec) throw new Error("this browser can't encode video (WebCodecs)");
  // MP4 carries any of these (H.264 with AAC plays everywhere; Chromium
  // without proprietary codecs has no AAC encoder, and gets Opus).
  const container = "mp4" as const;
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: new BufferTarget() });
  const video = new CanvasSource(canvas, { codec: videoCodec, bitrate: QUALITY_HIGH, keyFrameInterval: 2 });
  output.addVideoTrack(video, { frameRate: options.fps });
  const sound = audioCodec ? new AudioBufferSource({ codec: audioCodec, bitrate: QUALITY_HIGH }) : null;
  if (sound) output.addAudioTrack(sound);
  await output.start();

  const stepper = audioStepper(audio);
  /** Render the audio up to `time`, delivering untimed events when it reaches theirs. */
  const audioTo = async (until: number) => {
    const time = Math.min(until, stepper.end);
    await settleDeliveries();
    for (let due = nextDue(); due !== undefined && due <= time; due = nextDue()) {
      await stepper.renderTo(due);
      // Everything due before the next quantum goes in now (it sounds from this one).
      for (const delivery of takeDue(Math.max(due, audio.currentTime + QUANTUM / audio.sampleRate))) delivery.run();
      await settleDeliveries();
    }
    await stepper.renderTo(time);
  };

  for (let frame = 0; frame < frames; frame++) {
    const time = frame / options.fps;
    // Frame 0 is the clock's start; after that each step advances one frame.
    if (frame === 0) await runner.scheduler.resolveFrameTick();
    else await runner.stepFrame();
    // Let the page's own updates from this step land (React commits on a macrotask) before drawing.
    await macrotask();
    await macrotask();
    job.draw(g, options.width, options.height, time);
    await video.add(time, 1 / options.fps);
    await audioTo(time + latency);
    if (job.onProgress?.((frame + 1) / frames, frame + 1, frames) === false) {
      await output.cancel();
      throw new Error("render stopped");
    }
  }

  await audioTo(Infinity);
  const buffer = await stepper.finish();
  const trimmed = trim(buffer, latency, seconds);
  if (sound) await sound.add(trimmed);
  await output.finalize();
  const bytes = (output.target as BufferTarget).buffer!;
  return {
    video: new Blob([bytes], { type: "video/mp4" }),
    format: { container, video: videoCodec, audio: audioCodec ?? "none" },
    wav: wavOf(trimmed),
    seconds,
    frames,
    elapsed: (performance.now() - started) / 1000,
  };
}

/** One macrotask (a MessageChannel message: not clamped or throttled like setTimeout). */
function macrotask() {
  return new Promise<void>((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => resolve();
    channel.port2.postMessage(0);
  });
}

/** `seconds` of `buffer` from `from` on (silence past its end). */
function trim(buffer: AudioBuffer, from: number, seconds: number): AudioBuffer {
  const sr = buffer.sampleRate;
  const length = Math.round(seconds * sr);
  const out = new AudioBuffer({ numberOfChannels: buffer.numberOfChannels, length, sampleRate: sr });
  const start = Math.round(from * sr);
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    out.copyToChannel(buffer.getChannelData(c).subarray(start, start + length), c);
  }
  return out;
}

/** A 32-bit float WAV of `buffer`. */
export function wavOf(buffer: AudioBuffer): Blob {
  const channels = buffer.numberOfChannels;
  const frames = buffer.length;
  const bytes = frames * channels * 4;
  const view = new DataView(new ArrayBuffer(44 + bytes));
  const text = (at: number, s: string) => [...s].forEach((ch, i) => view.setUint8(at + i, ch.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + bytes, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 3, true); // IEEE float
  view.setUint16(22, channels, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * channels * 4, true);
  view.setUint16(32, channels * 4, true);
  view.setUint16(34, 32, true);
  text(36, "data");
  view.setUint32(40, bytes, true);
  const data = [...Array(channels)].map((_, c) => buffer.getChannelData(c));
  let at = 44;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channels; c++, at += 4) view.setFloat32(at, data[c][i], true);
  }
  return new Blob([view.buffer], { type: "audio/wav" });
}
