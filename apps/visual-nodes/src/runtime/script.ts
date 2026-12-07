// Script node types: TypeScript that produces channels, the numbers other
// nodes' param expressions read by name (`lfo1.rise`). A type is one file in
// src/nodes/ whose default export is defineScript({...}); the file's name is
// the type's name.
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
// `setup` runs once for each node of the type (again when the file is edited).
// Channels are declared up front so `ch` is typed and other nodes know what is
// there before the first frame.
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
type ParamValues<S extends Record<string, AnySpec>> = { readonly [K in keyof S]: ValueOfKind[S[K]["kind"]] };

export interface ScriptContext<C, P> {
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
}

/** Runs every frame, before the nodes that read this one. May return channel values to set. */
export type FrameFn<C> = (clock: Clock) => void | Partial<C>;

export type ScriptDefinition = Omit<ScriptTop, "type" | "source">;

export function defineScript<C extends Record<string, ChannelValue>, S extends Record<string, AnySpec> = Record<never, AnySpec>>(def: {
  /** One line for the palette and for agents. */
  summary: string;
  /** Channel names with their starting values (a number, or an array of numbers for a vector param). */
  channels: C;
  /** Params, as on any op: controls in the inspector, mappable with expressions. */
  params?: S;
  setup(context: ScriptContext<C, ParamValues<S>>): FrameFn<C> | void;
}): ScriptDefinition {
  return {
    kind: "script",
    category: "control",
    summary: def.summary,
    inputs: [],
    params: Object.entries(def.params ?? {}).map(([name, spec]) => ({ name, ...spec }) as ParamSpec),
    channels: def.channels,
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
