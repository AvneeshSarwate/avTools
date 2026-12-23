// p5 for script node types, in instance mode: what `@vn/p5` resolves to.
//
//   setup(ctx) {
//     return sketch(ctx, (p) => {
//       p.draw = () => {
//         p.background(0);
//         p.circle(p.width / 2, p.height / 2, 100);
//       };
//     });
//   }
//
// The sketch gets a canvas the size of the graph's pictures, off screen, and
// that canvas is the node's picture. p5 does not run its own loop: `draw` is
// called once for each of the graph's frames, in the graph's order, so params
// and channels read inside it are this frame's. `p.setup` is optional; the
// canvas is already made when it runs. Time: use the `clock` from the script
// context (it pauses with the transport), not p.millis().
//
// A sketch that should run somewhere else (a headless p5) needs only this
// module swapped: type files import nothing else of p5.
import P5 from "p5";
import type { FrameFn, ScriptContext } from "../runtime/script.ts";

export type Sketch = P5;
/** p5 itself, for a type's Panel or Preview that draws its own canvas with it: `new P5((p) => {...}, element)`. */
export { P5 };

export function sketch(ctx: Pick<ScriptContext<unknown, unknown, unknown>, "resolution" | "picture" | "onDispose">, body: (p: P5) => void): FrameFn {
  const [width, height] = ctx.resolution;
  // Never in the document: the picture is shown by the graph, not by this canvas.
  const holder = document.createElement("div");
  let ready = false;
  let failed: Error | null = null;
  const instance = new P5((p: P5) => {
    try {
      body(p);
    } catch (error) {
      failed = error as Error;
      return;
    }
    const userSetup = p.setup as (() => unknown) | undefined;
    p.setup = async () => {
      const renderer = p.createCanvas(width, height);
      // After createCanvas, which starts every canvas at the display's density:
      // on a 2x display the graph would show only its top left quarter.
      p.pixelDensity(1);
      p.noLoop();
      try {
        await userSetup?.call(p);
      } catch (error) {
        failed = error as Error;
        return;
      }
      ctx.picture((renderer as unknown as { elt: HTMLCanvasElement }).elt);
      ready = true;
    };
  }, holder);
  ctx.onDispose(() => instance.remove());
  return () => {
    if (failed) {
      const error = failed;
      failed = null;
      throw error;
    }
    if (ready) void instance.redraw();
  };
}
