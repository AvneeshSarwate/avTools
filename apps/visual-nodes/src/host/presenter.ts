// Shows node textures in canvases: the thumbnail on each node and the viewer.
// All drawing happens here, once per frame, outside React: a component only
// registers its canvas and says which node it shows. A canvas is redrawn only
// when it is on screen and its node's picture changed.
import type { BlitSource } from "../runtime/blit.ts";
import type { VisualRuntime } from "../runtime/runtime.ts";

/** Where a picture goes in a canvas of another shape: as large as fits, in the middle. */
function fitted(picture: GPUTexture, canvas: HTMLCanvasElement): [number, number, number, number] | undefined {
  const scale = Math.min(canvas.width / picture.width, canvas.height / picture.height);
  const width = picture.width * scale;
  const height = picture.height * scale;
  // Out by less than a pixel is rounding: fill the canvas.
  if (canvas.width - width < 1 && canvas.height - height < 1) return undefined;
  return [(canvas.width - width) / 2, (canvas.height - height) / 2, width, height];
}

interface Entry {
  canvas: HTMLCanvasElement;
  context: GPUCanvasContext;
  node: () => string | null;
  visible: boolean;
  /** What is on the canvas now. */
  shownKey: unknown;
  shownVersion: number;
  shownWidth: number;
  shownHeight: number;
}

export class Presenter {
  private entries = new Map<HTMLCanvasElement, Entry>();
  private format: GPUTextureFormat = navigator.gpu.getPreferredCanvasFormat();

  constructor(private runtime: VisualRuntime) {}

  /** Show `node()`'s picture in `canvas` from now on. Returns a function that stops. */
  register(canvas: HTMLCanvasElement, node: () => string | null): () => void {
    const context = canvas.getContext("webgpu");
    if (!context) return () => {};
    context.configure({ device: this.runtime.device, format: this.format, alphaMode: "opaque" });
    const entry: Entry = { canvas, context, node, visible: true, shownKey: undefined, shownVersion: -1, shownWidth: 0, shownHeight: 0 };
    this.entries.set(canvas, entry);
    // Made in the canvas's own window, which may not be this one (the panel popped out).
    const observer = new (canvas.ownerDocument.defaultView ?? window).IntersectionObserver((changes) => (entry.visible = changes[changes.length - 1].isIntersecting));
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      this.entries.delete(canvas);
      context.unconfigure();
    };
  }

  /** Draw every canvas that is out of date. Call after `runtime.frame`. */
  present(): void {
    let encoder: GPUCommandEncoder | null = null;
    for (const entry of this.entries.values()) {
      if (!entry.visible || entry.canvas.width === 0 || entry.canvas.height === 0) continue;
      const picture = this.runtime.blitSource(entry.node());
      const key = picture?.key ?? null;
      const version = picture?.version ?? -1;
      if (key === entry.shownKey && version === entry.shownVersion && entry.canvas.width === entry.shownWidth && entry.canvas.height === entry.shownHeight) continue;
      let target: GPUTextureView;
      try {
        target = entry.context.getCurrentTexture().createView();
      } catch {
        continue; // the canvas is not presentable right now; try next frame
      }
      encoder ??= this.runtime.device.createCommandEncoder();
      if (picture) {
        this.runtime.blitter.draw(encoder, picture.source as BlitSource, target, this.format, fitted(picture.key, entry.canvas));
      } else {
        encoder.beginRenderPass({ colorAttachments: [{ view: target, loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 1] }] }).end();
      }
      entry.shownKey = key;
      entry.shownVersion = version;
      entry.shownWidth = entry.canvas.width;
      entry.shownHeight = entry.canvas.height;
    }
    if (encoder) this.runtime.device.queue.submit([encoder.finish()]);
  }
}
