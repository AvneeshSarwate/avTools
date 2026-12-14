import { MathRenderer } from './td-p5-math.ts';
import { parseCanvasColor } from './td-canvas-color.ts';
export type RGBA = [number, number, number, number];
const unit = (v: number) => Math.min(1, Math.max(0, v));
export function css([r, g, b, a]: RGBA) {
  return 'rgba(' + r * 255 + ',' + g * 255 + ',' + b * 255 + ',' + a + ')';
}

// Keep the previous iterable RGBA result of lerpColor for existing TOPs.
function asColor(values: RGBA, rgb: RGBA, alpha: number) {
  return Object.defineProperties(values, {
    levels: { get: () => Array.from(values, (n) => Math.round(n * 255)) },
    setRed: {
      configurable: true,
      value: (n: number) => {
        values[0] = unit(n / rgb[0]);
      },
    },
    setGreen: {
      configurable: true,
      value: (n: number) => {
        values[1] = unit(n / rgb[1]);
      },
    },
    setBlue: {
      configurable: true,
      value: (n: number) => {
        values[2] = unit(n / rgb[2]);
      },
    },
    setAlpha: {
      configurable: true,
      value: (n: number) => {
        values[3] = unit(n / alpha);
      },
    },
    toString: { configurable: true, value: () => css(values) },
  });
}
function polar([r, g, b, a]: RGBA, hsl: boolean): RGBA {
  const hi = Math.max(r, g, b),
    lo = Math.min(r, g, b),
    delta = hi - lo,
    l = (hi + lo) / 2;
  const h =
    delta === 0 ? 0 : hi === r ? (g - b) / delta : hi === g ? 2 + (b - r) / delta : 4 + (r - g) / delta;
  return [((h + 6) % 6) / 6, delta === 0 ? 0 : delta / (hsl ? 1 - Math.abs(2 * l - 1) : hi), hsl ? l : hi, a];
}

export class ColorRenderer extends MathRenderer {
  namedColor?: (s: string) => number | undefined;
  private ranges: Record<number, RGBA> = {
    [this.RGB]: [255, 255, 255, 255],
    [this.HSB]: [360, 100, 100, 1],
    [this.HSL]: [360, 100, 100, 1],
  };
  private modes: { ranges: Record<number, RGBA>; angle: string }[] = [];
  push() {
    super.push();
    this.modes.push({ ranges: { ...this.ranges }, angle: this._angleMode });
  }
  pop() {
    super.pop();
    const previous = this.modes.pop();
    if (previous) {
      this.ranges = previous.ranges;
      this._angleMode = previous.angle;
    }
  }
  colorMode(mode: number, x?: number, y?: number, z?: number, a?: number) {
    const old = this.ranges[mode];
    if (!old) throw new RangeError('Expected RGB, HSB or HSL');
    const next: RGBA = x === undefined ? old : [x, y ?? x, z ?? x, a ?? (y === undefined ? x : old[3])];
    if (!next.every((v) => Number.isFinite(v) && v > 0))
      throw new RangeError('Color maxima must be positive');
    this.ranges[mode] = next;
    super.colorMode(mode, ...next);
  }
  protected _parseColor(v?: unknown, y?: unknown, z?: unknown, a?: unknown): RGBA {
    if (typeof v === 'string') {
      const c = parseCanvasColor(v, (s) => this.namedColor?.(s));
      if (c !== undefined)
        return [((c >>> 16) & 255) / 255, ((c >>> 8) & 255) / 255, (c & 255) / 255, (c >>> 24) / 255];
    }
    if (Array.isArray(v) && Object.hasOwn(v, 'levels')) return [v[0], v[1], v[2], v[3]];
    if (Array.isArray(v) || ArrayBuffer.isView(v)) {
      const arr = v as ArrayLike<number>;
      return this._parseColor(arr[0], arr[1], arr[2], arr[3]);
    }
    if (typeof v === 'number' && z === undefined) {
      const max = this._state.colorMaxes;
      const gray = unit(v / max[2]);
      return [gray, gray, gray, y === undefined ? 1 : unit(Number(y) / max[3])];
    }
    return super._parseColor(v, y, z, a);
  }
  color(...args: unknown[]) {
    return asColor(this._parseColor(...args), this.ranges[this.RGB], this._state.colorMaxes[3]);
  }
  red(c: unknown) {
    return this._parseColor(c)[0] * this.ranges[this.RGB][0];
  }
  green(c: unknown) {
    return this._parseColor(c)[1] * this.ranges[this.RGB][1];
  }
  blue(c: unknown) {
    return this._parseColor(c)[2] * this.ranges[this.RGB][2];
  }
  alpha(c: unknown) {
    return this._parseColor(c)[3] * this._state.colorMaxes[3];
  }
  private component(c: unknown, i: number, mode: number) {
    return polar(this._parseColor(c), mode === this.HSL)[i] * this.ranges[mode][i];
  }
  hue(c: unknown) {
    return this.component(c, 0, this._state.colorMode === this.HSL ? this.HSL : this.HSB);
  }
  saturation(c: unknown) {
    return this.component(c, 1, this._state.colorMode === this.HSL ? this.HSL : this.HSB);
  }
  lightness(c: unknown) {
    return this.component(c, 2, this.HSL);
  }
  brightness(c: unknown) {
    return this.component(c, 2, this.HSB);
  }
  lerpColor(a: unknown, b: unknown, t: number) {
    if (this._state.colorMode === this.RGB)
      return asColor(super.lerpColor(a, b, t), this.ranges[this.RGB], this._state.colorMaxes[3]);
    const hsl = this._state.colorMode === this.HSL;
    const x = polar(this._parseColor(a), hsl),
      y = polar(this._parseColor(b), hsl);
    if (!x[1]) x[0] = y[0];
    if (!y[1]) y[0] = x[0];
    if (Math.abs(y[0] - x[0]) > 0.5) y[0] += x[0] > y[0] ? 1 : -1;
    const v = x.map((n, i) => n + (y[i] - n) * unit(t));
    v[0] = (v[0] + 1) % 1;
    return this.color(...v.map((n, i) => n * this._state.colorMaxes[i]));
  }
  paletteLerp(stops: [unknown, number][], amount: number) {
    if (!stops.length) throw new RangeError('Empty palette');
    for (let i = 0; i < stops.length; i++) {
      const [color, t] = stops[i];
      if (amount <= t) {
        if (i === 0) return this.color(color);
        const [prev, start] = stops[i - 1];
        return this.lerpColor(prev, color, (amount - start) / (t - start));
      }
    }
    return this.color(stops[stops.length - 1][0]);
  }
}
