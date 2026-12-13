import type { CanvasDraw, Setup } from '@avtools/native-webgpu/td-sketch';
import type { Canvas2DGlobals, Canvas2DSurface } from '@avtools/native-webgpu/td-canvas2d';
import type { ParameterDefinitions } from '@avtools/native-webgpu/td-parameters';

export const parameters = {
  Postprocess: { type: 'toggle', label: 'Shader Post-process', default: false },
} as const satisfies ParameterDefinitions;

let canvas: Canvas2DSurface;
let device: GPUDevice;
let output: GPUTexture;
let pipeline: GPUComputePipeline;

export const setup: Setup<typeof parameters> = async (_p, host) => {
  if (!host.createCanvas2D) throw new Error('This sketch needs the Graphite Canvas development plugin');
  canvas = host.createCanvas2D();
  device = host.device;
  device.pushErrorScope('validation');
  output = device.createTexture({
    size: [canvas.width, canvas.height],
    format: 'rgba8unorm',
    usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC,
  });
  pipeline = device.createComputePipeline({
    layout: 'auto',
    compute: {
      entryPoint: 'main',
      module: device.createShaderModule({ code: `
        @group(0) @binding(0) var source: texture_2d<f32>;
        @group(0) @binding(1) var destination: texture_storage_2d<rgba8unorm, write>;

        @compute @workgroup_size(8, 8)
        fn main(@builtin(global_invocation_id) id: vec3u) {
          if (any(id.xy >= textureDimensions(source))) { return; }
          let point = vec2i(id.xy);
          textureStore(destination, point, textureLoad(source, point, 0).bgra);
        }
      ` }),
    },
  });
  const error = await device.popErrorScope();
  if (error) throw new Error(error.message);
};

export const draw: CanvasDraw<typeof parameters> = (_p, frame) => {
  const ctx = canvas.getContext('2d');
  const sx = frame.width / 32;
  const sy = frame.height / 24;
  ctx.clearRect(0, 0, frame.width, frame.height);
  ctx.fillStyle = '#ff0000';
  ctx.save();
  ctx.translate(sx, sy);
  ctx.beginPath();
  ctx.rect(0, 0, 8 * sx, 7 * sy);
  ctx.restore();
  ctx.fill();
  ctx.save();
  ctx.fillStyle = '#00ff00';
  ctx.globalAlpha = 0.5;
  ctx.fillRect(18 * sx, 11 * sy, 10 * sx, 10 * sy);
  ctx.restore();
  ctx.fillStyle = '#0000ff';
  ctx.fillRect(2 * sx, 16 * sy, 6 * sx, 5 * sy);
  ctx.save();
  ctx.beginPath();
  ctx.rect(10 * sx, sy, 14 * sx, 8 * sy);
  ctx.rect(14 * sx, 3 * sy, 4 * sx, 4 * sy);
  ctx.clip('evenodd');
  ctx.fillStyle = '#ffff00';
  ctx.fillRect(0, 0, frame.width, frame.height);
  ctx.restore();
  ctx.save();
  ctx.translate(12 * sx, 14 * sy);
  const { Path2D } = globalThis as unknown as Canvas2DGlobals;
  const badge = new Path2D();
  badge.roundRect(0, 0, 4 * sx, 6 * sy, Math.min(sx, sy));
  const gradient = ctx.createLinearGradient(0, 0, 4 * sx, 0);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(1, '#ff00ff');
  ctx.fillStyle = gradient;
  ctx.fill(badge);
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.round(1.8 * sy)}px sans-serif`;
  ctx.fillText('Canvas', 18 * sx, 23 * sy);

  const source = canvas.flush();
  if (!frame.params.Postprocess) return source;

  const encoder = device.createCommandEncoder();
  const pass = encoder.beginComputePass();
  pass.setPipeline(pipeline);
  pass.setBindGroup(0, device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: source.createView() },
      { binding: 1, resource: output.createView() },
    ],
  }));
  pass.dispatchWorkgroups(Math.ceil(frame.width / 8), Math.ceil(frame.height / 8));
  pass.end();
  device.queue.submit([encoder.finish()]);
  return output;
};
