// p5's public addon entrypoint contains no sketch loop or DOM bootstrap.
// @ts-expect-error p5 publishes declarations for the full instance only.
import math from 'p5/math';
// @ts-expect-error The utilities entry point also lacks a separate declaration.
import utilities from 'p5/utilities';
// p5/math defines createMatrix but its constructor is a separate addon in 2.4.
// @ts-expect-error The pinned implementation module ships without declarations.
import matrix from '../node_modules/p5/dist/math/p5.Matrix.js';
import { EmbeddedP5GPU } from './embedded.ts';

export class MathRenderer extends EmbeddedP5GPU<{ readonly family: string }> {
  static disableFriendlyErrors = true;
  static _friendlyError(message: string) {
    console.warn(message);
  }
  static Vector: { prototype: Record<string, Function> };
  static registerAddon(addon: Function) {
    addon(this, this.prototype, {});
  }
  static registerDecorator(path: string, decorate: Function) {
    const [, name] = path.split('.prototype.');
    const prototype = path.startsWith('p5.Vector.')
      ? this.Vector.prototype
      : (this.prototype as unknown as Record<string, Function>);
    if (!prototype[name]) throw new Error('Unknown p5 decorator ' + path);
    prototype[name] = decorate(prototype[name]);
  }
  declare _toRadians: (value: number) => number;
  declare _angleMode: string;
  declare createVector: (x: number, y: number) => { x: number; y: number };
  frameCount = 0;
  targetRate = 60;
  frameRate(rate?: number) {
    if (rate !== undefined) throw new Error('Set the frame rate in TouchDesigner');
    return this.deltaTime > 0 ? 1000 / this.deltaTime : this.targetRate;
  }
  getFrameRate() {
    return this.frameRate();
  }
  getTargetFrameRate() {
    return this.targetRate;
  }
  displayDensity() {
    return 1;
  }
  print(...args: unknown[]) {
    console.log(...args);
  }
  join(values: unknown[], separator: string) {
    return values.join(separator);
  }
  split(text: string, separator: string) {
    return text.split(separator);
  }
  trim(text: string | string[]) {
    return Array.isArray(text) ? text.map((s) => s.trim()) : text.trim();
  }
  match(text: string, pattern: string | RegExp) {
    return text.match(pattern);
  }
  matchAll(text: string, pattern: string | RegExp) {
    const re =
      typeof pattern === 'string'
        ? new RegExp(pattern, 'g')
        : new RegExp(pattern.source, pattern.flags.replace('g', '') + 'g');
    return Array.from(text.matchAll(re));
  }
  append<T>(list: T[], value: T) {
    list.push(value);
    return list;
  }
  concat<T>(a: T[], b: T[]) {
    return a.concat(b);
  }
  reverse<T>(list: T[]) {
    return list.reverse();
  }
  shorten<T>(list: T[]) {
    list.pop();
    return list;
  }
  subset<T>(list: T[], start: number, count?: number) {
    return list.slice(start, count === undefined ? undefined : start + count);
  }
  splice<T>(list: T[], value: T | T[], index: number) {
    list.splice(index, 0, ...(Array.isArray(value) ? value : [value]));
    return list;
  }
  sort<T extends string | number>(list: T[], count = list.length) {
    const part = list.slice(0, count);
    if (typeof part[0] === 'string') part.sort();
    else part.sort((a, b) => Number(a) - Number(b));
    return part.concat(list.slice(count));
  }
  arrayCopy<T>(src: T[], ...args: [T[], number?] | [number, T[], number, number]) {
    const [i, dest, j, count] = args.length === 4 ? args : ([0, args[0], 0, args[1] ?? src.length] as const);
    dest.splice(j, count, ...src.slice(i, i + count));
  }

  deltaTime = 0;
  private start = performance.now();
  millis() {
    return performance.now() - this.start;
  }
  get windowWidth() {
    return this.width;
  }
  get windowHeight() {
    return this.height;
  }
  pixelDensity(value = 1) {
    if (value !== 1) throw new RangeError('TOPs use one pixel per output texel');
    return 1;
  }
  bezierPoint(a: number, b: number, c: number, d: number, t: number) {
    const u = 1 - t;
    return a * u ** 3 + 3 * b * u * u * t + 3 * c * u * t * t + d * t ** 3;
  }
  bezierTangent(a: number, b: number, c: number, d: number, t: number) {
    const u = 1 - t;
    return 3 * ((b - a) * u * u + 2 * (c - b) * u * t + (d - c) * t * t);
  }
  splinePoint(a: number, b: number, c: number, d: number, t: number) {
    const s = (1 - this._state.curveTightness) / 6;
    return this.bezierPoint(b, b + (c - a) * s, c - (d - b) * s, c, t);
  }
  splineTangent(a: number, b: number, c: number, d: number, t: number) {
    const s = (1 - this._state.curveTightness) / 6;
    return this.bezierTangent(b, b + (c - a) * s, c - (d - b) * s, c, t);
  }
  curvePoint = this.splinePoint;
  curveTangent = this.splineTangent;
}
const millis = MathRenderer.prototype.millis;
math(MathRenderer);
matrix(MathRenderer);
utilities(MathRenderer);
// The browser implementation uses window.performance and a browser start time.
MathRenderer.prototype.millis = millis;
