// One root TimeContext for the page. Every animation is a branch of it. The
// root waits on frames forever so its logical time stays at "now": branches
// start at root.mostRecentDescendentTime, which only advances on waits.
//
// An offline render (src/shared/take/render.ts) installs an offline root
// instead, before any sketch module loads: the same code then runs on
// logical time that the renderer steps frame by frame, faster or slower than
// real time.
import { type BrowserTimeContext, launchBrowser, type OfflineRunner, type TimeContext } from "@avtools/core-timing";
import seedrandom from "seedrandom";

let root: BrowserTimeContext | null = null;
let offline: OfflineRunner<unknown> | null = null;

export function rootContext(): BrowserTimeContext {
  if (root) return root;
  launchBrowser(async (ctx) => {
    root = ctx;
    while (true) await ctx.waitFrame();
  }, { debugName: "sketches-root" });
  if (!root) throw new Error("launchBrowser did not start synchronously");
  return root;
}

/**
 * Run the page on an offline clock (an OfflineRunner whose root waits on
 * frames forever, like the realtime one). Call before anything asks for
 * rootContext(); the caller steps `runner`.
 */
export function useOfflineClock(runner: OfflineRunner<unknown>) {
  if (root) throw new Error("useOfflineClock: the realtime clock already started");
  offline = runner;
  root = runner.ctx as unknown as BrowserTimeContext;
}

export const isOfflineClock = () => offline !== null;

/** The clock's current time in seconds (exact event time offline; wall-clock-mapped in realtime). */
export const clockNow = () => rootContext().scheduler.now();

/**
 * Run `fn` `sec` seconds from now, on the clock (a timer that an offline
 * render steps like everything else). A branch starts at the root's last
 * logical time, which in realtime can be up to a frame behind now; the wait
 * makes that up, so it fires `sec` after the call. Returns a cancel handle.
 */
export function later(sec: number, fn: () => void, name = "later"): { cancel(): void } {
  const due = clockNow() + Math.max(0, sec);
  return rootContext().branch(async (ctx) => {
    try {
      await ctx.waitSec(Math.max(0, due - ctx.time));
    } catch {
      return; // cancelled
    }
    fn();
  }, name);
}

/** Reseed the root's random numbers (ctx.random()), so a take replays the same draws. */
export function reseed(seed: string) {
  const ctx = rootContext() as unknown as { rng: () => number; rngSeed: string };
  ctx.rng = seedrandom(seed);
  ctx.rngSeed = seed;
}

/** Branches of a BrowserTimeContext are BrowserTimeContexts (branch keeps the prototype). */
export function asBrowser(ctx: TimeContext): BrowserTimeContext {
  return ctx as BrowserTimeContext;
}
