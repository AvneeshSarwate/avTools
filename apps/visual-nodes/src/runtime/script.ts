// Script node types: a node written in TypeScript. A type is one file in
// nodes/ (.ts, or .tsx when it has UI) whose default export is
// defineScript({...}); the file's name is the type's name. Every part is
// optional, so a type is as small or as much of an applet as it needs:
//
//   channels   numbers other nodes' param expressions read by name (lfo1.sine)
//   params     standard controls, mappable with expressions
//   picture    it draws, wired like any node: a canvas (p5, 2D) copied into its
//              texture, or WebGPU straight into the texture (ctx.gpu)
//   state      its own saved data, kept in the project and undoable
//   ui         a store the type's two components share, for what only the UI knows
//   Panel      a React component in the properties panel: any UI at all
//   Preview    a React component laid over the node's preview: draw there, take the pointer
//
//   export default defineScript({
//     summary: "A sine and a beat counter.",
//     channels: { sine: 0, beat: 0 },
//     params: { rate: p.float(1, { min: 0, max: 8 }) },
//     setup({ ch, params, launch }) {
//       launch(async (ctx) => {
//         while (true) {
//           await ctx.wait(1);
//           ch.beat += 1;
//         }
//       });
//       return ({ t }) => {
//         ch.sine = Math.sin(t * params.rate);
//       };
//     },
//   });
//
// Two halves that never touch each other directly:
//   - `setup` is the running half. It runs once for each node of the type
//     (again when the file is edited or the resolution changes), with or
//     without any UI on screen. Everything it can use is in ScriptContext.
//   - `Panel` and `Preview` are the UI half: ordinary React components, free
//     to render anything and listen to anything. They get a NodeHandle and
//     reach the running half only through it: params, state, and `send`.
//
// What the types cannot say:
//   - One file is one type: every node of it, in every project, runs this code,
//     each with its own `ch`, params, state and local variables.
//   - A channel must stay a finite number (or an array of them, of the length
//     it started with). Anything else is reported as the node's error.
//   - State is JSON. Keep in it what must survive a reload; rebuild the rest
//     from it in `setup` and in `onState`.
//   - To read another script node, declare a param and map it in the graph
//     (`lfo2.rate = "1 + lfo1.tri"`): scripts do not see each other directly.
//   - For p5, import { sketch } from "@vn/p5" (see nodes/pen.tsx).
import type { ComponentType } from "react";
import type { TgpuRoot } from "typegpu";
import { launch as launchTimers, launchBrowser, type BrowserTimeContext, type LaunchOptions } from "../../../../packages/core-timing/mod.ts";
import type { AnySpec, ChannelValue, ParamSpec, ScriptTop } from "./ops/kit.ts";

export { p } from "./ops/kit.ts";
export type { BrowserTimeContext as TimeContext } from "../../../../packages/core-timing/mod.ts";

export interface Clock {
  /** Seconds since the runtime started, paused with the transport. */
  readonly t: number;
  /** Seconds since the previous frame. */
  readonly dt: number;
  readonly frame: number;
}

type ValueOfKind = { float: number; int: number; bool: boolean; enum: string; text: string; vec2: number[]; vec3: number[]; vec4: number[]; color: number[] };
/** The values of a type's params, from what it declares them as. */
export type ParamValues<S extends Record<string, AnySpec>> = { readonly [K in keyof S]: ValueOfKind[S[K]["kind"]] };

/** Anything WebGPU can copy from: a canvas (p5's, three's, a 2D one), an ImageBitmap, a video. */
export type PictureSource = HTMLCanvasElement | OffscreenCanvas | ImageBitmap | HTMLVideoElement;

export interface ScriptContext<C, P, St = undefined, I extends string = string> {
  /** This node's channels. Assign to them whenever; the keys are fixed. */
  ch: C;
  /** Live param values (after expressions). Read them when you need them: the object stays current. */
  params: P;
  /** The runtime's clock, current whenever it is read. */
  clock: Clock;
  /** A signal's latest value (pointer, MIDI, signals_set). */
  sig(name: string, fallback?: number): number;
  /**
   * Start a core-timing block: `await ctx.wait(beats)`, `ctx.waitSec(s)`,
   * `ctx.branch(...)`. It is cancelled when the node goes away or its type is
   * edited. Wall-clock time: it does not pause with the transport.
   */
  launch(block: (ctx: BrowserTimeContext) => Promise<unknown>, options?: LaunchOptions): { cancel(): void };
  /** The size of this node's picture, in pixels: make a canvas this size. */
  readonly resolution: readonly [number, number];
  /**
   * For a type with `picture: true`: what the node shows. It is copied into
   * the node's texture after every frame function, so draw into it there (or
   * whenever). Call again to change the source.
   */
  picture(source: PictureSource): void;
  /**
   * For a type with `picture: true` that draws with WebGPU: the graph's own
   * device, so it renders straight into the node's texture with no canvas and
   * no copy. Build pipelines for `gpu.format`; each frame, render into
   * `gpu.target()` (calling it says the picture changed this frame).
   */
  readonly gpu: {
    /** TypeGPU's root for the graph's device: `root.createRenderPipeline`, `root.createBuffer`, `root.device`. */
    readonly root: TgpuRoot;
    /** The format of this node's texture. */
    readonly format: GPUTextureFormat;
    /** This node's texture, `resolution` in size, to render into now. */
    target(): GPUTextureView;
    /**
     * The picture wired into one of the type's `inputs`, as it is this frame,
     * or null when nothing is. Ask each frame: the view is another one after
     * a rewire or a new size. `version` changes when the picture does.
     */
    input(name: I): { view: GPUTextureView; version: number } | null;
  };
  /** The node's saved state now. */
  readonly state: St;
  /** Replace the saved state, as one undo step. */
  setState(next: St): void;
  /** Called when the state is changed from outside this function's own `setState`: by the UI half, by undo or redo, by an agent. */
  onState(listener: (state: St) => void): void;
  /** Called with what the UI half passes to `node.send`: for things too frequent or too brief to save. */
  onMessage<M = unknown>(listener: (message: M) => void): void;
  /** Called when this node goes away or starts over: remove what `setup` made. */
  onDispose(cleanup: () => void): void;
}

/**
 * What a type's React components get: the one way from the UI half to the
 * node. The `use...` methods are hooks: the component re-renders when what it
 * read changes. Per-frame values come through `onFrame`, outside React.
 */
export interface NodeHandle<C = Record<string, ChannelValue>, P = Record<string, unknown>, St = unknown, U = unknown> {
  readonly id: string;
  /**
   * This node's UI-side store, shared by its Panel and Preview: what the UI
   * knows that the running half need not (the pointers on the preview, an
   * open tab). It starts as the type's `ui` and is never saved. Read and
   * write it directly (from listeners, canvas loops); for React, `useUi()`.
   */
  readonly ui: U;
  /** `ui`, as a hook: the component re-renders when a field it read changes. */
  useUi(): U;
  /** Param values as set (not after expressions). */
  useParams(): P;
  useState(): St;
  /** The picture's size in pixels. */
  useResolution(): readonly [number, number];
  /**
   * The app's own row for a param, for a Panel to place: its control, its fx
   * switch and function, reset on double-click. `label` is what to call it here.
   */
  readonly Param: ComponentType<{ name: keyof P & string; label?: string }>;
  /** The picture wired into one of the type's `inputs`, live, on a canvas that fills its parent. */
  readonly Input: ComponentType<{ name: string }>;
  setParam<K extends keyof P>(name: K, value: P[K], gesture?: string): void;
  /** Replace the saved state. Calls that share a `gesture` are one undo step. */
  setState(next: St, gesture?: string): void;
  /** An id for one drag, to pass as `gesture`. */
  newGesture(): string;
  /** Hand the running half a message (its `onMessage`). Not saved, not undoable. */
  send(message: unknown): void;
  /** Every frame: the node's channels and its params after expressions. Returns a function that stops. */
  onFrame(listener: (frame: { channels: C; params: P }) => void): () => void;
}

/** Runs every frame, before the nodes that read this one. Set channels by assigning to `ch`. */
export type FrameFn = (clock: Clock) => void;

export type ScriptDefinition = Omit<ScriptTop, "type" | "source">;

export function defineScript<C extends Record<string, ChannelValue> = Record<never, ChannelValue>, S extends Record<string, AnySpec> = Record<never, AnySpec>, St = undefined, U = undefined, const I extends string = never>(def: {
  /** One line for the palette and for agents. */
  summary: string;
  /** Channel names with their starting values (a number, or an array of numbers for a vector param). */
  channels?: C;
  /** Params, as on any op: controls in the inspector, mappable with expressions. */
  params?: S;
  /** True if it draws: `setup` then hands `picture()` a canvas, and the node can be wired, shown and captured. */
  picture?: boolean;
  /** Names of the pictures it takes, each a port to wire into. `setup` reads them with `gpu.input(name)`. */
  inputs?: readonly I[];
  /** A new node's saved state (JSON). Its type is the type of `state` everywhere. */
  state?: St;
  /** What each node's UI-side store (`node.ui`) starts as: plain objects, arrays and values. Not saved; the running half never sees it. */
  ui?: U;
  /** False hides the standard param controls, for a type whose Panel is its whole UI. */
  controls?: boolean;
  setup(context: ScriptContext<C, ParamValues<S>, St, I>): FrameFn | void;
  /** Shown in the properties panel when a node of this type is selected. */
  Panel?: ComponentType<{ node: NodeHandle<C, ParamValues<S>, St, U> }>;
  /** Laid over the node's preview in the properties panel, the same size: draw on it, take its pointer events. */
  Preview?: ComponentType<{ node: NodeHandle<C, ParamValues<S>, St, U> }>;
}): ScriptDefinition {
  return {
    kind: "script",
    category: def.inputs?.length ? "filter" : def.picture ? "generator" : "control",
    summary: def.summary,
    inputs: [...(def.inputs ?? [])],
    params: Object.entries(def.params ?? {}).map(([name, spec]) => ({ name, ...spec }) as ParamSpec),
    channels: def.channels ?? {},
    picture: def.picture === true,
    ...(def.state !== undefined ? { state: def.state } : {}),
    controls: def.controls !== false,
    ...(def.ui !== undefined ? { ui: def.ui } : {}),
    views: { Panel: def.Panel, Preview: def.Preview },
    setup: def.setup as ScriptTop["setup"],
  };
}

/** Start a timing block for a script node; `onError` gets what it throws (not its cancellation). */
export function startTimed(block: (ctx: BrowserTimeContext) => Promise<unknown>, options: LaunchOptions | undefined, onError: (error: Error) => void): { cancel(): void } {
  let cancelled = false;
  const guarded = async (ctx: BrowserTimeContext) => {
    try {
      await block(ctx);
    } catch (error) {
      if (!cancelled && !ctx.isCanceled) onError(error as Error);
    }
  };
  // Frame waits need requestAnimationFrame; elsewhere the block gets timers only.
  const start = typeof requestAnimationFrame === "function" ? launchBrowser : (launchTimers as unknown as typeof launchBrowser);
  const handle = start(guarded, options);
  return {
    cancel: () => {
      cancelled = true;
      handle.cancel();
    },
  };
}
