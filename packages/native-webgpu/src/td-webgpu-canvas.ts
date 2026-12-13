import type {SketchLifetime} from './td-timing.ts';

interface CanvasOutput {
  device: GPUDevice;
  texture: GPUTexture;
  opaque: boolean;
}

// The source can be BGRA, or a different size from the TOP. Sample it on its
// own device so the TOP and Syphon can both consume a single RGBA8 texture.
const blitShader = `
@group(0) @binding(0) var source: texture_2d<f32>;
@group(0) @binding(1) var bilinear: sampler;

struct Vertex {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
};

@vertex fn vertex(@builtin(vertex_index) index: u32) -> Vertex {
  let uv = array(vec2f(0, 0), vec2f(2, 0), vec2f(0, 2))[index];
  return Vertex(vec4f(uv * vec2f(2, -2) + vec2f(-1, 1), 0, 1), uv);
}

@fragment fn rgba(input: Vertex) -> @location(0) vec4f {
  return textureSample(source, bilinear, input.uv);
}

@fragment fn opaque(input: Vertex) -> @location(0) vec4f {
  return vec4f(textureSample(source, bilinear, input.uv).rgb, 1);
}
`;

export function installWebGPUCanvas(gpu: GPU, life: SketchLifetime, width: number, height: number) {
  const guardedGPU = life.guard(gpu, 'webgpu');
  const navigator = Object.freeze({
    gpu: new Proxy(guardedGPU, {
      get(target, key) {
        // RGBA8 can be presented directly by the TOP.
        if (key === 'getPreferredCanvasFormat') return () => 'rgba8unorm';
        return Reflect.get(target, key);
      },
    }),
  });
  const contexts = new Map<Canvas, CanvasContext>();
  let firstUsed: Canvas | undefined;
  let attached: Canvas | undefined;

  class CanvasContext {
    #configuration: GPUCanvasConfigurationOut | undefined;
    #texture: GPUTexture | undefined;
    readonly canvas: Canvas;

    constructor(canvas: Canvas) {
      this.canvas = canvas;
    }

    configure(configuration: GPUCanvasConfiguration): undefined {
      const {device, format, usage = GPUTextureUsage.RENDER_ATTACHMENT,
        alphaMode = 'opaque', colorSpace = 'srgb', viewFormats = [], toneMapping} = configuration;
      if (format !== 'rgba8unorm' && format !== 'bgra8unorm' && format !== 'rgba16float') {
        throw new TypeError(`Unsupported WebGPU canvas format: ${format}`);
      }
      if (colorSpace !== 'srgb' || toneMapping?.mode === 'extended') {
        throw new TypeError('The TOP WebGPU canvas supports standard sRGB output');
      }
      const views = Array.from(viewFormats);
      this.unconfigure();
      this.#configuration = {device, format, usage, alphaMode, colorSpace, viewFormats: views};
      contexts.set(this.canvas, this);
    }

    unconfigure(): undefined {
      this.#texture?.destroy();
      this.#texture = undefined;
      this.#configuration = undefined;
      contexts.delete(this.canvas);
      if (firstUsed === this.canvas) firstUsed = undefined;
    }

    getConfiguration(): GPUCanvasConfigurationOut | null {
      const config = this.#configuration;
      return config ? {...config, viewFormats: [...config.viewFormats]} : null;
    }

    getCurrentTexture(): GPUTexture {
      const config = this.#configuration;
      if (!config) throw new DOMException('Configure the WebGPU canvas before requesting a texture', 'InvalidStateError');
      const {width, height} = this.canvas;
      if (this.#texture?.width !== width || this.#texture?.height !== height) {
        const texture = config.device.createTexture({
          label: 'TOP WebGPU canvas',
          size: [width, height],
          format: config.format,
          viewFormats: config.viewFormats,
          usage: config.usage | GPUTextureUsage.COPY_SRC | GPUTextureUsage.TEXTURE_BINDING,
        });
        this.#texture?.destroy();
        this.#texture = texture;
      }
      firstUsed ??= this.canvas;
      return this.#texture!;
    }

    output(): CanvasOutput | undefined {
      const config = this.#configuration;
      if (!config || !this.#texture || this.#texture.width !== this.canvas.width ||
          this.#texture.height !== this.canvas.height) return;
      return {
        device: life.unwrap(config.device),
        texture: life.unwrap(this.#texture),
        opaque: config.alphaMode === 'opaque',
      };
    }
  }

  class Canvas extends EventTarget {
    width = width;
    height = height;
    readonly style: Record<string, string> = {};
    #context = new CanvasContext(this);
    #attributes = new Map<string, string>();

    get clientWidth() { return this.width; }
    get clientHeight() { return this.height; }
    getContext(type: string) { return type === 'webgpu' ? this.#context : null; }
    getAttribute(name: string) { return this.#attributes.get(name) ?? null; }
    setAttribute(name: string, value: string) { this.#attributes.set(name, String(value)); }
  }

  const createElement = (tag: string) => {
    if (tag.toLowerCase() === 'canvas') return new Canvas();
    throw new TypeError(`The TOP document can create canvas elements, received "${tag}"`);
  };
  const document = Object.freeze({
    createElement,
    createElementNS: (_namespace: string | null, tag: string) => createElement(tag),
    body: Object.freeze({
      appendChild(canvas: Canvas) {
        if (!(canvas instanceof Canvas)) throw new TypeError('The TOP document body accepts canvas elements');
        attached = canvas;
        return canvas;
      },
      removeChild(canvas: Canvas) {
        if (attached !== canvas) throw new DOMException('Canvas is not attached to the TOP document body', 'NotFoundError');
        attached = undefined;
        if (firstUsed === canvas) firstUsed = undefined;
        return canvas;
      },
    }),
  });
  Object.assign(globalThis, {
    document, navigator, self: globalThis, window: globalThis,
    innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    HTMLCanvasElement: Canvas, GPUCanvasContext: CanvasContext,
  });

  let blit: {
    device: GPUDevice;
    texture: GPUTexture;
    sampler: GPUSampler;
    pipeline: GPURenderPipeline;
    opaque: boolean;
  } | undefined;

  life.onDispose(() => {
    for (const context of contexts.values()) context.unconfigure();
    blit?.texture.destroy();
  });

  return () => {
    const canvas = attached ?? firstUsed;
    const output = canvas && contexts.get(canvas)?.output();
    if (!output) return;
    const {device, texture, opaque} = output;
    if (!opaque && texture.format === 'rgba8unorm' &&
        texture.width === width && texture.height === height) return output;

    if (blit?.device !== device || blit.opaque !== opaque) {
      const shader = device.createShaderModule({code: blitShader});
      const pipeline = device.createRenderPipeline({
        layout: 'auto',
        vertex: {module: shader, entryPoint: 'vertex'},
        fragment: {module: shader, entryPoint: opaque ? 'opaque' : 'rgba', targets: [{format: 'rgba8unorm'}]},
      });
      const sampler = device.createSampler({magFilter: 'linear', minFilter: 'linear'});
      blit?.texture.destroy();
      blit = {
        device, opaque, sampler, pipeline,
        texture: device.createTexture({
          label: 'TOP canvas output', size: [width, height], format: 'rgba8unorm',
          usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC | GPUTextureUsage.TEXTURE_BINDING,
        }),
      };
    }
    const bindGroup = device.createBindGroup({
      layout: blit.pipeline.getBindGroupLayout(0),
      entries: [{binding: 0, resource: texture.createView()}, {binding: 1, resource: blit.sampler}],
    });
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [{view: blit.texture.createView(), loadOp: 'clear', storeOp: 'store'}],
    });
    pass.setPipeline(blit.pipeline);
    pass.setBindGroup(0, bindGroup);
    pass.draw(3);
    pass.end();
    device.queue.submit([encoder.finish()]);
    return {device, texture: blit.texture};
  };
}
