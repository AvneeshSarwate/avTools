const maxPixelBytes = 256 * 1024 * 1024;

export function pixelLength(width: number, height: number): number {
  const length = width * height * 4;
  if (width <= 0 || height <= 0 || !Number.isSafeInteger(length) || length > maxPixelBytes) {
    throw new RangeError('Invalid ImageData dimensions or pixel storage size');
  }
  return length;
}

export function pixelRect(x: number, y: number, width: number, height: number) {
  if (![x, y, width, height].every(Number.isFinite)) throw new TypeError('Expected finite pixel coordinates');
  x = Math.trunc(x); y = Math.trunc(y);
  width = Math.trunc(width); height = Math.trunc(height);
  if (width < 0) { x += width; width = -width; }
  if (height < 0) { y += height; height = -height; }
  return { x, y, width, height };
}

export class CanvasImageData {
  readonly data: Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
  readonly colorSpace = 'srgb';
  readonly pixelFormat = 'rgba-unorm8';

  constructor(width: number, height: number, settings?: ImageDataSettings);
  constructor(data: Uint8ClampedArray, width: number, height?: number, settings?: ImageDataSettings);
  constructor(data: Uint8ClampedArray | number, w: number, h?: number | ImageDataSettings,
              settings?: ImageDataSettings) {
    const options = typeof h === 'object' ? h : settings;
    if (options?.colorSpace && options.colorSpace !== 'srgb') {
      throw new RangeError('Only sRGB ImageData is available');
    }
    if (options && 'pixelFormat' in options && options.pixelFormat !== undefined &&
        options.pixelFormat !== 'rgba-unorm8') {
      throw new RangeError('Only rgba-unorm8 ImageData is available');
    }
    if (typeof data === 'number') {
      this.width = Math.trunc(data);
      this.height = Math.trunc(w);
      this.data = new Uint8ClampedArray(pixelLength(this.width, this.height));
    } else {
      if (!(data instanceof Uint8ClampedArray)) throw new TypeError('Expected Uint8ClampedArray');
      this.width = Math.trunc(w);
      this.height = typeof h === 'number' ? Math.trunc(h) : data.length / (4 * this.width);
      if (!Number.isInteger(this.height) || pixelLength(this.width, this.height) !== data.length) {
        throw new RangeError('ImageData dimensions do not match the supplied pixels');
      }
      this.data = data;
    }
  }
}
