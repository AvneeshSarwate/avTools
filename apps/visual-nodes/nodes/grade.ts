// Grades the picture wired into it: brightness curves for all channels and for
// each, and curves that change a hue, its saturation or its lightness. The
// curves are the node's state, drawn in its panel; each change goes straight
// into a buffer that one shader (grade/grade.wgsl) looks its colours up in.
import { defineScript, p } from "@vn/script";
import { CURVES, type CurveName, type Curves, neutralCurves, sample, SIZE, wraps } from "./grade/curves.ts";
import shader from "./grade/grade.wgsl?raw";
import { Panel } from "./grade/Panel.tsx";
import { Preview } from "./grade/Preview.tsx";

export interface GradeState {
  curves: Curves;
}

export interface GradeUi {
  /** The curve being edited, always shown. */
  curve: CurveName;
  /** The others not to show behind it. */
  hidden?: Partial<Record<CurveName, boolean>>;
  /** How far across the preview the before/after line is, 0..1. */
  wipe?: number;
}

export const specs = {
  /** In stops: 1 is twice the light. */
  exposure: p.float(0, { min: -3, max: 3 }),
  contrast: p.float(1, { min: 0, max: 2 }),
  saturation: p.float(1, { min: 0, max: 2 }),
};

export default defineScript({
  summary: "Colour grading (a live LUT): RGB curves, curves by hue, exposure, contrast and saturation.",
  picture: true,
  inputs: ["src"],
  params: specs,
  controls: false,
  state: { curves: neutralCurves() } as GradeState,
  ui: { curve: "all" } as GradeUi,
  Panel,
  Preview,
  setup(ctx) {
    const { params, gpu } = ctx;
    const { device } = gpu.root;
    const module = device.createShaderModule({ label: "grade", code: shader });
    const pipeline = device.createRenderPipeline({ layout: "auto", vertex: { module }, fragment: { module, targets: [{ format: gpu.format }] } });
    const sampler = device.createSampler({ magFilter: "linear", minFilter: "linear" });
    const uniform = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    const table = device.createBuffer({ size: CURVES.length * SIZE * 4, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    ctx.onDispose(() => {
      uniform.destroy();
      table.destroy();
    });

    /** What the picture was last drawn from. */
    let drawn = "";
    const load = ({ curves }: GradeState) => {
      CURVES.forEach((name, i) => device.queue.writeBuffer(table, i * SIZE * 4, sample(curves[name], wraps(name)) as Float32Array<ArrayBuffer>));
      drawn = "";
    };
    load(ctx.state);
    ctx.onState(load);

    let view: GPUTextureView | null = null;
    let group: GPUBindGroup | null = null;
    return () => {
      const input = gpu.input("src");
      if ((input?.view ?? null) !== view) {
        view = input?.view ?? null;
        drawn = "";
        group = view && device.createBindGroup({
          layout: pipeline.getBindGroupLayout(0),
          entries: [
            { binding: 0, resource: { buffer: uniform } },
            { binding: 1, resource: { buffer: table } },
            { binding: 2, resource: sampler },
            { binding: 3, resource: view },
          ],
        });
      }
      const values = [params.exposure, params.contrast, params.saturation];
      const from = [input?.version ?? "none", ...values].join();
      if (from === drawn) return;
      drawn = from;
      device.queue.writeBuffer(uniform, 0, new Float32Array(values));
      const encoder = device.createCommandEncoder();
      const pass = encoder.beginRenderPass({ colorAttachments: [{ view: gpu.target(), loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 0] }] });
      if (group) {
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, group);
        pass.draw(3);
      }
      pass.end();
      device.queue.submit([encoder.finish()]);
    };
  },
});
