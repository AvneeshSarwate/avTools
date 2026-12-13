/// <reference path="./td-runtime.d.ts" />
/// <reference path="./td-types/webgpu.d.ts" />
/** TOP-only WebGPU globals. Mixed projects opt into this union profile. */
declare var GPU: {
  prototype: GPU;
};
declare var GPUAdapter: {
  prototype: GPUAdapter;
};
declare var GPUAdapterInfo: {
  prototype: GPUAdapterInfo;
};
declare var GPUBindGroup: {
  prototype: GPUBindGroup;
};
declare var GPUBindGroupLayout: {
  prototype: GPUBindGroupLayout;
};
declare var GPUBuffer: {
  prototype: GPUBuffer;
};
declare var GPUCanvasContext: {
  prototype: GPUCanvasContext;
};
declare var GPUCommandBuffer: {
  prototype: GPUCommandBuffer;
};
declare var GPUCommandEncoder: {
  prototype: GPUCommandEncoder;
};
declare var GPUCompilationInfo: {
  prototype: GPUCompilationInfo;
};
declare var GPUCompilationMessage: {
  prototype: GPUCompilationMessage;
};
declare var GPUComputePassEncoder: {
  prototype: GPUComputePassEncoder;
};
declare var GPUComputePipeline: {
  prototype: GPUComputePipeline;
};
declare var GPUDevice: {
  prototype: GPUDevice;
};
declare var GPUDeviceLostInfo: {
  prototype: GPUDeviceLostInfo;
};
declare var GPUError: {
  prototype: GPUError;
};
declare var GPUExternalTexture: {
  prototype: GPUExternalTexture;
};
declare var GPUInternalError: { prototype: GPUInternalError; };
declare var GPUOutOfMemoryError: { prototype: GPUOutOfMemoryError; };
declare var GPUPipelineError: {
  prototype: GPUPipelineError;
  new (
    message:
      | string
      | undefined,
    options: GPUPipelineErrorInit
  ): GPUPipelineError;
};
declare var GPUPipelineLayout: {
  prototype: GPUPipelineLayout;
};
declare var GPUQuerySet: {
  prototype: GPUQuerySet;
};
declare var GPUQueue: {
  prototype: GPUQueue;
};
declare var GPURenderBundle: {
  prototype: GPURenderBundle;
};
declare var GPURenderBundleEncoder: {
  prototype: GPURenderBundleEncoder;
};
declare var GPURenderPassEncoder: {
  prototype: GPURenderPassEncoder;
};
declare var GPURenderPipeline: {
  prototype: GPURenderPipeline;
};
declare var GPUSampler: {
  prototype: GPUSampler;
};
declare var GPUShaderModule: {
  prototype: GPUShaderModule;
};
declare var GPUSupportedLimits: {
  prototype: GPUSupportedLimits;
};
declare var GPUTexture: {
  prototype: GPUTexture;
};
declare var GPUTextureView: {
  prototype: GPUTextureView;
};
declare var GPUUncapturedErrorEvent: {
  prototype: GPUUncapturedErrorEvent;
  new (
    type: string,
    gpuUncapturedErrorEventInitDict: GPUUncapturedErrorEventInit
  ): GPUUncapturedErrorEvent;
};
declare var GPUValidationError: { prototype: GPUValidationError; };
declare var GPUBufferUsage: GPUBufferUsage;
declare var GPUColorWrite: GPUColorWrite;
declare var GPUMapMode: GPUMapMode;
declare var GPUShaderStage: GPUShaderStage;
declare var GPUTextureUsage: GPUTextureUsage;

/** Browser-shaped WebGPU canvas surface provided by a TOP. */
interface HTMLCanvasElement extends EventTarget {
  width: number;
  height: number;
  readonly clientWidth: number;
  readonly clientHeight: number;
  readonly style: Record<string, string>;
  getContext(contextId: 'webgpu'): GPUCanvasContext;
  getContext(contextId: string): GPUCanvasContext | null;
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
}
declare var HTMLCanvasElement: {prototype: HTMLCanvasElement};

interface Navigator { readonly gpu: GPU; }
declare var navigator: Navigator;
interface Document {
  createElement(tag: 'canvas'): HTMLCanvasElement;
  createElementNS(namespace: string | null, tag: 'canvas'): HTMLCanvasElement;
  readonly body: {
    appendChild<T extends HTMLCanvasElement>(canvas: T): T;
    removeChild<T extends HTMLCanvasElement>(canvas: T): T;
  };
}
declare var document: Document;
declare var self: typeof globalThis;
declare var window: typeof globalThis;
declare var innerWidth: number;
declare var innerHeight: number;
declare var devicePixelRatio: number;
