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
