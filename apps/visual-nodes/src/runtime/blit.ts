// Draw one texture into another of any size and format: node previews, the
// viewer and captures all go through this.
import { common, d, std, tgpu, type TgpuRoot } from "typegpu";

const layout = tgpu.bindGroupLayout({
  src: { texture: d.texture2d(d.f32) },
  smp: { sampler: "filtering" },
});

const blitFragment = ({ uv }: { uv: d.v2f }) => {
  "use gpu";
  const c = std.textureSampleLevel(layout.$.src, layout.$.smp, uv, 0);
  // Node textures are premultiplied; show them over black, opaque.
  return d.vec4f(c.rgb, 1);
};

/** As stored, alpha included. */
const copyFragment = ({ uv }: { uv: d.v2f }) => {
  "use gpu";
  return std.textureSampleLevel(layout.$.src, layout.$.smp, uv, 0);
};

export function createBlitter(root: TgpuRoot) {
  const sampler = root.createSampler({ magFilter: "linear", minFilter: "linear" });
  const pipelines = new Map<GPUTextureFormat, ReturnType<typeof make>>();
  const copies = new Map<GPUTextureFormat, ReturnType<typeof make>>();
  const makeCopy = (format: GPUTextureFormat) => root.createRenderPipeline({ vertex: common.fullScreenTriangle, fragment: copyFragment, targets: { format } });
  const make = (format: GPUTextureFormat) => root.createRenderPipeline({ vertex: common.fullScreenTriangle, fragment: blitFragment, targets: { format } });

  return {
    /** A bind group for a source view. Make it once per source and keep it. */
    bind(view: GPUTextureView) {
      return root.createBindGroup(layout, { src: view, smp: sampler });
    },
    /** Record a pass drawing `source` over all of `target`, or only over `area` (x, y, width, height) with black around it. */
    draw(encoder: GPUCommandEncoder, source: ReturnType<typeof this.bind>, target: GPUTextureView, format: GPUTextureFormat, area?: readonly [number, number, number, number]): void {
      let pipeline = pipelines.get(format);
      if (!pipeline) pipelines.set(format, (pipeline = make(format)));
      const pass = encoder.beginRenderPass({ colorAttachments: [{ view: target, loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 1] }] });
      if (area) pass.setViewport(...area, 0, 1);
      pipeline.with(source).with(pass).draw(3);
      pass.end();
    },
    /** Record a pass copying `source` into a texture of another size or format, alpha and all. */
    copy(encoder: GPUCommandEncoder, source: ReturnType<typeof this.bind>, target: GPUTextureView, format: GPUTextureFormat): void {
      let pipeline = copies.get(format);
      if (!pipeline) copies.set(format, (pipeline = makeCopy(format)));
      const pass = encoder.beginRenderPass({ colorAttachments: [{ view: target, loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 0] }] });
      pipeline.with(source).with(pass).draw(3);
      pass.end();
    },
  };
}

export type Blitter = ReturnType<typeof createBlitter>;
export type BlitSource = ReturnType<Blitter["bind"]>;
