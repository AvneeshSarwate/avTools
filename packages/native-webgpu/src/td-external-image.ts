// Browser canvas uploads stay on the sketch device. A copy preserves the source
// at call time, including when the caller paints over it later in the same cook.
import type { SketchLifetime } from './td-timing.ts';

export function externalCopies(device: GPUDevice, life: SketchLifetime) {
  const pipelines = new Map<string, GPURenderPipeline>();
  let scratch: GPUTexture | undefined;
  let uniform: GPUBuffer | undefined;
  life.onDispose(() => {
    scratch?.destroy();
    uniform?.destroy();
  });
  return (
    src: GPUCopyExternalImageSourceInfo,
    dst: GPUCopyExternalImageDestInfo,
    size: GPUExtent3D,
  ): undefined => {
    const image = src.source as unknown as {
      flush?(): GPUTexture;
      texture?: GPUTexture;
      premultiplied?: boolean;
    };
    const source = image?.flush?.() ?? image?.texture;
    if (!source) throw new TypeError('Expected a 2D canvas, p5 image or texture image');
    const input = life.unwrap(source),
      output = life.unwrap(dst.texture);
    const [x, y] = coordinates(src.origin);
    const [w, h = 1, layers = 1] =
      Symbol.iterator in size ? Array.from(size) : [size.width, size.height, size.depthOrArrayLayers];
    if (
      ![x, y, w, h].every((n) => Number.isSafeInteger(n) && n >= 0) ||
      x + w > input.width ||
      y + h > input.height ||
      layers !== 1
    )
      throw new RangeError('Invalid external image region');
    if (!w || !h) return;
    const dest = { texture: output, mipLevel: dst.mipLevel, origin: dst.origin, aspect: dst.aspect };
    const premul = image.premultiplied ?? !!image.flush;
    const convert = premul === !!dst.premultipliedAlpha ? 0 : premul ? 1 : 2;
    const encoder = device.createCommandEncoder();
    if (
      !convert &&
      !src.flipY &&
      input.format === output.format &&
      input !== output &&
      input.usage & GPUTextureUsage.COPY_SRC
    ) {
      encoder.copyTextureToTexture({ texture: input, origin: [x, y] }, dest, [w, h]);
    } else {
      const format = output.format;
      if (!['rgba8unorm', 'bgra8unorm', 'rgba8unorm-srgb', 'bgra8unorm-srgb', 'rgba16float'].includes(format))
        throw new TypeError('Unsupported external image format');
      if (!scratch || scratch.width < w || scratch.height < h || scratch.format !== format) {
        scratch?.destroy();
        scratch = device.createTexture({
          size: [w, h],
          format,
          usage: GPUTextureUsage.COPY_SRC | GPUTextureUsage.RENDER_ATTACHMENT,
        });
      }
      uniform ??= device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      device.queue.writeBuffer(uniform, 0, new Uint32Array([x, y, src.flipY ? h : 0, convert]));
      let pipeline = pipelines.get(format);
      if (!pipeline) {
        const module = device.createShaderModule({
          code: `
          @group(0) @binding(0) var image:texture_2d<f32>;
          @group(0) @binding(1) var<uniform> region:vec4u;
          @vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
            return vec4f(array(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3))[i],0,1);
          }
          @fragment fn fs(@builtin(position) pos:vec4f)->@location(0) vec4f{
            var xy=vec2u(pos.xy);
            if(region.z!=0u){xy.y=region.z-1u-xy.y;}
            var c=textureLoad(image,xy+region.xy,0);
            if(region.w==1u && c.a>0){c=vec4f(c.rgb/c.a,c.a);}
            if(region.w==2u){c=vec4f(c.rgb*c.a,c.a);}
            return c;
          }`,
        });
        pipeline = device.createRenderPipeline({
          layout: 'auto',
          vertex: { module, entryPoint: 'vs' },
          fragment: { module, entryPoint: 'fs', targets: [{ format }] },
        });
        pipelines.set(format, pipeline);
      }
      const bind = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: input.createView() },
          { binding: 1, resource: { buffer: uniform } },
        ],
      });
      const pass = encoder.beginRenderPass({
        colorAttachments: [{ view: scratch.createView(), loadOp: 'clear', storeOp: 'store' }],
      });
      pass.setScissorRect(0, 0, w, h);
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, bind);
      pass.draw(3);
      pass.end();
      encoder.copyTextureToTexture({ texture: scratch }, dest, [w, h]);
    }
    device.queue.submit([encoder.finish()]);
  };
}
function coordinates(origin: GPUOrigin2D = {}) {
  const [x = 0, y = 0] = Symbol.iterator in origin ? Array.from(origin) : [origin.x, origin.y];
  return [x, y];
}
