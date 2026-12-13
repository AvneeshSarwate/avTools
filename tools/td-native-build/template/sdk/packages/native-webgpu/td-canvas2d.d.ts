/** Headless Canvas 2D types for the Graphite development runtime. */
export interface CanvasMatrix2D {
  a?: number; b?: number; c?: number; d?: number; e?: number; f?: number;
  m11?: number; m12?: number; m21?: number; m22?: number; m41?: number; m42?: number;
}
type Radius = number | { x?: number; y?: number };
type Radii = Radius | Iterable<Radius>;
export type CanvasFillRule = 'nonzero' | 'evenodd';

export interface CanvasPath {
  closePath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  quadraticCurveTo(cpx: number, cpy: number, x: number, y: number): void;
  bezierCurveTo(cp1x: number, cp1y: number, cp2x: number, cp2y: number, x: number, y: number): void;
  rect(x: number, y: number, width: number, height: number): void;
  roundRect(x: number, y: number, width: number, height: number, radii?: Radii): void;
  arc(x: number, y: number, radius: number, start: number, end: number, counterclockwise?: boolean): void;
  arcTo(x1: number, y1: number, x2: number, y2: number, radius: number): void;
  ellipse(x: number, y: number, rx: number, ry: number, rotation: number,
    start: number, end: number, counterclockwise?: boolean): void;
}
export interface CanvasPath2D extends CanvasPath {
  addPath(path: CanvasPath2D, transform?: CanvasMatrix2D): void;
}
export interface CanvasImageData {
  readonly data: Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
  readonly colorSpace: 'srgb';
  readonly pixelFormat: 'rgba-unorm8';
}
export interface CanvasTextMetrics {
  readonly width: number;
  readonly actualBoundingBoxLeft: number;
  readonly actualBoundingBoxRight: number;
  readonly actualBoundingBoxAscent: number;
  readonly actualBoundingBoxDescent: number;
  readonly fontBoundingBoxAscent: number;
  readonly fontBoundingBoxDescent: number;
  readonly emHeightAscent: number;
  readonly emHeightDescent: number;
  readonly hangingBaseline: number;
  readonly alphabeticBaseline: number;
  readonly ideographicBaseline: number;
}
export interface CanvasGradient { addColorStop(offset: number, color: string): void; }
export interface CanvasPattern { setTransform(matrix?: CanvasMatrix2D): void; }
export interface CanvasTextureImage {
  readonly texture: GPUTexture;
  readonly premultiplied?: boolean;
}
export interface Canvas2DSurface {
  readonly width: number;
  readonly height: number;
  getContext(kind: '2d'): Canvas2DContext;
  getContext(kind: string): Canvas2DContext | null;
  /** Submit pending Canvas work and return a borrowed same-device premultiplied texture. */
  flush(): GPUTexture;
}
export type CanvasImageSource = Canvas2DSurface | CanvasTextureImage | GPUTexture;
export interface Canvas2DContext extends CanvasPath {
  readonly canvas: Canvas2DSurface;
  fillStyle: string | CanvasGradient | CanvasPattern;
  strokeStyle: string | CanvasGradient | CanvasPattern;
  globalAlpha: number;
  globalCompositeOperation: string;
  lineWidth: number;
  lineCap: 'butt' | 'round' | 'square';
  lineJoin: 'miter' | 'round' | 'bevel';
  miterLimit: number;
  lineDashOffset: number;
  imageSmoothingEnabled: boolean;
  imageSmoothingQuality: 'low' | 'medium' | 'high';
  font: string;
  textAlign: 'start' | 'end' | 'left' | 'right' | 'center';
  textBaseline: 'alphabetic' | 'top' | 'hanging' | 'middle' | 'ideographic' | 'bottom';
  direction: 'inherit' | 'ltr' | 'rtl';
  filter: string;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  save(): void;
  restore(): void;
  reset(): void;
  getContextAttributes(): { alpha: true; colorSpace: 'srgb'; colorType: 'unorm8'; desynchronized: false; willReadFrequently: false };
  isContextLost(): boolean;
  getTransform(): Required<CanvasMatrix2D> & { readonly is2D: true; readonly isIdentity: boolean };
  setTransform(): void;
  setTransform(matrix: CanvasMatrix2D): void;
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void;
  resetTransform(): void;
  transform(a: number, b: number, c: number, d: number, e: number, f: number): void;
  translate(x: number, y: number): void;
  rotate(radians: number): void;
  scale(x: number, y: number): void;
  setLineDash(segments: Iterable<number>): void;
  getLineDash(): number[];
  beginPath(): void;
  fill(rule?: CanvasFillRule): void;
  fill(path: CanvasPath2D, rule?: CanvasFillRule): void;
  stroke(path?: CanvasPath2D): void;
  clip(rule?: CanvasFillRule): void;
  clip(path: CanvasPath2D, rule?: CanvasFillRule): void;
  isPointInPath(x: number, y: number, rule?: CanvasFillRule): boolean;
  isPointInPath(path: CanvasPath2D, x: number, y: number, rule?: CanvasFillRule): boolean;
  isPointInStroke(x: number, y: number): boolean;
  isPointInStroke(path: CanvasPath2D, x: number, y: number): boolean;
  fillRect(x: number, y: number, width: number, height: number): void;
  clearRect(x: number, y: number, width: number, height: number): void;
  strokeRect(x: number, y: number, width: number, height: number): void;
  createLinearGradient(x0: number, y0: number, x1: number, y1: number): CanvasGradient;
  createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number): CanvasGradient;
  createConicGradient(angle: number, x: number, y: number): CanvasGradient;
  createPattern(image: CanvasImageSource, repetition?: 'repeat' | 'repeat-x' | 'repeat-y' | 'no-repeat' | '' | null): CanvasPattern;
  drawImage(image: CanvasImageSource, dx: number, dy: number): void;
  drawImage(image: CanvasImageSource, dx: number, dy: number, dw: number, dh: number): void;
  drawImage(image: CanvasImageSource, sx: number, sy: number, sw: number, sh: number,
    dx: number, dy: number, dw: number, dh: number): void;
  fillText(text: string, x: number, y: number, maxWidth?: number): void;
  strokeText(text: string, x: number, y: number, maxWidth?: number): void;
  measureText(text: string): CanvasTextMetrics;
  createImageData(width: number, height: number, settings?: { colorSpace?: 'srgb' }): CanvasImageData;
  createImageData(image: CanvasImageData): CanvasImageData;
  getImageData(x: number, y: number, width: number, height: number, settings?: { colorSpace?: 'srgb' }): CanvasImageData;
  putImageData(image: CanvasImageData, x: number, y: number): void;
  putImageData(image: CanvasImageData, x: number, y: number, dirtyX: number, dirtyY: number, dirtyW: number, dirtyH: number): void;
}
export interface Canvas2DHost {
  createCanvas2D(width?: number, height?: number): Canvas2DSurface;
  decodeCanvasImage(encoded: Uint8Array): CanvasTextureImage & { readonly width: number; readonly height: number };
}
export interface Canvas2DGlobals {
  Path2D: new(source?: CanvasPath2D | string) => CanvasPath2D;
  ImageData: {
    new(width: number, height: number, settings?: { colorSpace?: 'srgb' }): CanvasImageData;
    new(data: Uint8ClampedArray, width: number, height?: number, settings?: { colorSpace?: 'srgb' }): CanvasImageData;
  };
}
