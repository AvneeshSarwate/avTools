import type { Canvas2DContext, Canvas2DSurface } from '../td-canvas2d.d.ts';
export type P5Color = ColorTuple & {
  readonly levels: number[];
  setRed(n: number): void;
  setGreen(n: number): void;
  setBlue(n: number): void;
  setAlpha(n: number): void;
};
type VectorArgs = [P5Vector | number[]] | [number, number?, number?];
export interface P5Vector {
  x: number;
  y: number;
  z: number;
  set(...v: VectorArgs): this;
  copy(): P5Vector;
  add(...v: VectorArgs): this;
  sub(...v: VectorArgs): this;
  mult(...v: VectorArgs): this;
  div(...v: VectorArgs): this;
  rem(...v: VectorArgs): this;
  mag(): number;
  magSq(): number;
  normalize(): this;
  limit(max: number): this;
  setMag(m: number): this;
  dot(...v: VectorArgs): number;
  cross(v: P5Vector): P5Vector;
  dist(v: P5Vector): number;
  heading(): number;
  setHeading(n: number): this;
  rotate(n: number): this;
  angleBetween(v: P5Vector): number;
  lerp(v: P5Vector, t: number): this;
  lerp(x: number, y: number, z: number, t: number): this;
  slerp(v: P5Vector, t: number): this;
  reflect(normal: P5Vector): this;
  array(): number[];
  equals(...v: VectorArgs): boolean;
}
type Region = [number, number, number, number];
type Source = P5GPU | P5GPUImage;
type Transfer = [...Region, ...Region] | [Source, ...Region, ...Region];
type CurveEval = (a: number, b: number, c: number, d: number, t: number) => number;
type SplineOptions = { ends: string; tightness: number };
export interface P5Matrix {
  readonly matrix: Float32Array;
  copy(): P5Matrix;
  clone(): P5Matrix;
  reset(): void;
  diagonal(): number[];
  add(m: P5Matrix): void;
  mult(m: P5Matrix): void;
  multiplyPoint(point: P5Vector): P5Vector;
  multiplyDirection(point: P5Vector): P5Vector;
  setElement(index: number, value: number): void;
}
export interface P5Font {
  readonly family: string;
  textBounds(
    text: string,
    x: number,
    y: number,
    size?: number,
  ): { x: number; y: number; w: number; h: number };
}
type Converter<T> = { (value: unknown[], option?: number): T[]; (value: unknown, option?: number): T };
type Formatter = {
  (value: number[], left?: number, right?: number): string[];
  (value: number, left?: number, right?: number): string;
};
/** The TOP supplies this instance. Offscreen images and graphics use the same device. */
export interface P5GPU
  extends
    Omit<
      TDRenderer,
      | 'loadFont'
      | 'get'
      | 'set'
      | 'image'
      | 'lerpColor'
      | 'bezierVertex'
      | 'translate'
      | 'scale'
      | 'applyMatrix'
    >,
    Canvas2DSurface {
  readonly canvas: Canvas2DSurface;
  readonly drawingContext: Canvas2DContext;
  readonly frameCount: number;
  readonly deltaTime: number;
  readonly windowWidth: number;
  readonly windowHeight: number;
  readonly P2D: 'p2d';
  readonly INCLUDE: 'include';
  readonly EXCLUDE: 'exclude';
  readonly JOIN: 'join';
  readonly DEGREES: 'degrees';
  readonly RADIANS: 'radians';
  millis(): number;
  pixelDensity(value?: 1): 1;
  createGraphics(w: number, h: number, mode?: 'p2d'): P5GPU;
  createImage(w: number, h: number): P5GPU;
  createMatrix(data: number | number[]): P5Matrix;
  loadBytes(path: string): Promise<Uint8Array>;
  loadStrings(path: string): Promise<string[]>;
  loadJSON(path: string): Promise<unknown>;
  loadImage(path: string): Promise<P5GPU>;
  loadFont(path: string): Promise<P5Font>;
  loadFont(path: string, name: string): Promise<string>;
  resize(w: number, h: number): void;
  resizeCanvas(w: number, h: number): void;
  mask(source?: P5GPU): void;
  remove(): void;
  screenToWorld(position: P5Vector): P5Vector;
  screenToWorld(x: number, y: number): P5Vector;
  worldToScreen(position: P5Vector): P5Vector;
  worldToScreen(x: number, y: number): P5Vector;
  frameRate(): number;
  getFrameRate(): number;
  getTargetFrameRate(): number;
  displayDensity(): number;
  print(...args: unknown[]): void;
  day(): number;
  month(): number;
  year(): number;
  hour(): number;
  minute(): number;
  second(): number;
  float: Converter<number>;
  int: Converter<number>;
  str: Converter<string>;
  boolean: Converter<boolean>;
  byte: Converter<number>;
  char: Converter<string>;
  unchar: Converter<number>;
  hex: Converter<string>;
  unhex: Converter<number>;
  nf: Formatter;
  nfc: Formatter;
  nfp: Formatter;
  nfs: Formatter;
  splitTokens(value: string, delims?: string): string[];
  join(values: unknown[], separator: string): string;
  split(text: string, separator: string): string[];
  trim(text: string): string;
  trim(text: string[]): string[];
  match(text: string, pattern: string | RegExp): RegExpMatchArray | null;
  matchAll(text: string, pattern: string | RegExp): RegExpMatchArray[];
  append<T>(list: T[], value: T): T[];
  concat<T>(a: T[], b: T[]): T[];
  reverse<T>(list: T[]): T[];
  shorten<T>(list: T[]): T[];
  shuffle<T>(list: T[], modify?: boolean): T[];
  subset<T>(list: T[], start: number, count?: number): T[];
  splice<T>(list: T[], value: T | T[], index: number): T[];
  sort<T extends number | string>(list: T[], count?: number): T[];
  arrayCopy<T>(source: T[], dest: T[], count?: number): void;
  arrayCopy<T>(source: T[], start: number, dest: T[], offset: number, count: number): void;
  image(
    source: Source,
    x: number,
    y: number,
    w?: number,
    h?: number,
    sx?: number,
    sy?: number,
    sw?: number,
    sh?: number,
  ): void;
  copy(...args: Transfer): void;
  blend(...args: [...Transfer, number]): void;
  get(x: number, y: number): ColorTuple;
  get(...region: [] | Region): P5GPU;
  set(x: number, y: number, color: unknown): void;
  updatePixels(...region: [] | Region): void;
  smooth(): void;
  noSmooth(): void;
  beginClip(options?: { invert?: boolean }): void;
  endClip(): void;
  clip(draw: () => void, options?: { invert?: boolean }): void;
  color(...args: unknown[]): P5Color;
  lerpColor(a: unknown, b: unknown, t: number): P5Color;
  paletteLerp(stops: [unknown, number][], amount: number): P5Color;
  red(c: unknown): number;
  green(c: unknown): number;
  blue(c: unknown): number;
  alpha(c: unknown): number;
  hue(c: unknown): number;
  saturation(c: unknown): number;
  brightness(c: unknown): number;
  lightness(c: unknown): number;
  translate(x: number, y: number): void;
  translate(v: P5Vector): void;
  scale(x: number | P5Vector | number[], y?: number): void;
  applyMatrix(...m: [number, number, number, number, number, number] | [number[]]): void;
  bezierPoint: CurveEval;
  bezierTangent: CurveEval;
  curvePoint: CurveEval;
  curveTangent: CurveEval;
  splinePoint: CurveEval;
  splineTangent: CurveEval;
  bezierOrder(): number;
  bezierOrder(n: 2 | 3): void;
  bezierVertex(...points: [number, number] | [number, number, number, number, number, number]): void;
  spline: TDRenderer['curve'];
  splineVertex(x: number, y: number): void;
  splineProperties(): SplineOptions;
  splineProperties(options: Partial<SplineOptions>): void;
  splineProperty<K extends keyof SplineOptions>(key: K): SplineOptions[K];
  splineProperty<K extends keyof SplineOptions>(key: K, value: SplineOptions[K]): void;
  createVector(x?: number, y?: number, z?: number): P5Vector;
  angleMode(): string;
  angleMode(mode: 'degrees' | 'radians'): void;
  randomSeed(seed: number): void;
  random(min?: number, max?: number): number;
  random<T>(choices: readonly T[]): T;
  randomGaussian(mean?: number, sd?: number): number;
  noiseSeed(seed: number): void;
  noiseDetail(octaves: number, falloff?: number): void;
  noise(x: number, y?: number, z?: number): number;
  abs: typeof Math.abs;
  ceil: typeof Math.ceil;
  floor: typeof Math.floor;
  exp: typeof Math.exp;
  log: typeof Math.log;
  sin: typeof Math.sin;
  cos: typeof Math.cos;
  tan: typeof Math.tan;
  asin: typeof Math.asin;
  acos: typeof Math.acos;
  atan: typeof Math.atan;
  atan2: typeof Math.atan2;
  pow: typeof Math.pow;
  sqrt: typeof Math.sqrt;
  sq(n: number): number;
  fract(n: number): number;
  min(...args: number[] | [number[]]): number;
  max(...args: number[] | [number[]]): number;
  round(n: number, decimals?: number): number;
  radians(angle: number): number;
  degrees(angle: number): number;
  lerp(start: number, stop: number, t: number): number;
  mag(x: number, y: number): number;
  norm(n: number, start: number, stop: number): number;
  constrain(n: number, lo: number, hi: number): number;
  dist(...args: number[]): number;
  map(n: number, a: number, b: number, c: number, d: number, clamp?: boolean): number;
}
