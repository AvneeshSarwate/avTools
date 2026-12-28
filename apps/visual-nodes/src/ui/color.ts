// The colour spaces the picker works in. RGB is 0..1 as in params; each
// space's own numbers are in the units it is usually written in.
import { Hsluv } from "hsluv";

export type Triple = [number, number, number];

interface Space {
  labels: [string, string, string];
  max: Triple;
  /** Whole numbers are fine enough. */
  integer: boolean;
  toRgb(at: Triple): Triple;
  fromRgb(rgb: Triple): Triple;
  /** Which number is the hue, which runs across the picker's area and which up it. RGB has none of these. */
  axes?: { hue: 0 | 1 | 2; across: 0 | 1 | 2; up: 0 | 1 | 2 };
}

/** Hue in degrees, plus the largest channel and how far the smallest is below it. */
function hueOf([r, g, b]: Triple): { hue: number; max: number; span: number } {
  const max = Math.max(r, g, b);
  const span = max - Math.min(r, g, b);
  const sixth = span <= 0 ? 0 : max === r ? (g - b) / span : max === g ? 2 + (b - r) / span : 4 + (r - g) / span;
  return { hue: ((sixth + 6) % 6) * 60, max, span };
}

const hsluv = new Hsluv();

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

/** OKLCH as it is, which may be outside what RGB can show. https://bottosson.github.io/posts/oklab */
function oklchRaw([L, C, H]: Triple): Triple {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
}

const shows = (rgb: Triple) => rgb.every((c) => c >= -0.000005 && c <= 1.000005);
const clip = (rgb: Triple) => rgb.map((c) => Math.min(1, Math.max(0, c))) as Triple;

/** A little past the most chroma RGB has at any lightness and hue. */
const MOST_CHROMA = 0.33;

/** The most chroma, up to C, that RGB can show at a lightness and hue. */
function mostChroma(L: number, C: number, H: number): number {
  if (shows(oklchRaw([L, C, H]))) return C;
  let [low, high] = [0, C];
  for (let i = 0; i < 16; i += 1) {
    const mid = (low + high) / 2;
    if (shows(oklchRaw([L, mid, H]))) low = mid;
    else high = mid;
  }
  return low;
}

export const SPACES = {
  RGB: {
    labels: ["R", "G", "B"],
    max: [255, 255, 255],
    integer: true,
    toRgb: (at) => at.map((c) => c / 255) as Triple,
    fromRgb: (rgb) => rgb.map((c) => c * 255) as Triple,
  },
  HSV: {
    labels: ["H", "S", "V"],
    max: [360, 100, 100],
    integer: true,
    toRgb: ([h, s, v]) => {
      const channel = (n: number) => {
        const k = (n + h / 60) % 6;
        return (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1)));
      };
      return [channel(5), channel(3), channel(1)];
    },
    fromRgb: (rgb) => {
      const { hue, max, span } = hueOf(rgb);
      return [hue, max <= 0 ? 0 : (span / max) * 100, max * 100];
    },
    axes: { hue: 0, across: 1, up: 2 },
  },
  HSL: {
    labels: ["H", "S", "L"],
    max: [360, 100, 100],
    integer: true,
    toRgb: ([h, s, l]) => {
      const reach = (s / 100) * Math.min(l / 100, 1 - l / 100);
      const channel = (n: number) => {
        const k = (n + h / 30) % 12;
        return l / 100 - reach * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      };
      return [channel(0), channel(8), channel(4)];
    },
    fromRgb: (rgb) => {
      const { hue, max, span } = hueOf(rgb);
      const l = max - span / 2;
      const room = Math.min(l, 1 - l);
      return [hue, room <= 0 ? 0 : (span / 2 / room) * 100, l * 100];
    },
    axes: { hue: 0, across: 1, up: 2 },
  },
  HSLuv: {
    labels: ["H", "S", "L"],
    max: [360, 100, 100],
    integer: true,
    toRgb: ([h, s, l]) => {
      [hsluv.hsluv_h, hsluv.hsluv_s, hsluv.hsluv_l] = [h, s, l];
      hsluv.hsluvToRgb();
      return clip([hsluv.rgb_r, hsluv.rgb_g, hsluv.rgb_b]);
    },
    fromRgb: (rgb) => {
      [hsluv.rgb_r, hsluv.rgb_g, hsluv.rgb_b] = clip(rgb);
      hsluv.rgbToHsluv();
      return [hsluv.hsluv_h, hsluv.hsluv_s, hsluv.hsluv_l];
    },
    axes: { hue: 0, across: 1, up: 2 },
  },
  OKLCH: {
    labels: ["L", "C", "H"],
    max: [1, MOST_CHROMA, 360],
    integer: false,
    /** More chroma than RGB can show is brought down to what it can, keeping lightness and hue. */
    toRgb: ([L, C, H]) => {
      return clip(oklchRaw([L, mostChroma(L, C, H), H]));
    },
    fromRgb: (rgb) => {
      const [r, g, b] = clip(rgb).map(toLinear);
      const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
      const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
      const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
      const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
      const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
      return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
    },
    axes: { hue: 2, across: 1, up: 0 },
  },
} satisfies Record<string, Space>;

export type SpaceName = keyof typeof SPACES;
export const SPACE_NAMES = Object.keys(SPACES) as SpaceName[];
export const spaceOf = (name: SpaceName): Space => SPACES[name];

/** Whether RGB can show a point of the space. Only OKLCH has points it cannot. */
export const canShow = (name: SpaceName, at: Triple): boolean => name !== "OKLCH" || shows(oklchRaw(at));

/** A colour for a chart: `toRgb`, but quick rather than right for what RGB cannot show, which the clips below hide. */
export const paint = (name: SpaceName, at: Triple): Triple => (name === "OKLCH" ? clip(oklchRaw(at)) : spaceOf(name).toRgb(at));

// The part of each chart RGB can show, as a CSS clip-path: a shape, so its
// edge is smooth however coarse the picture is.

/** Of the slice at one hue: chroma or saturation across, lightness or value up. */
export function sliceClip(name: SpaceName, hue: number): string | undefined {
  if (name !== "OKLCH") return undefined;
  const points = ["0 100%"];
  for (let i = 0; i <= 200; i += 1) points.push(`${((mostChroma(i / 200, MOST_CHROMA, hue) / MOST_CHROMA) * 100).toFixed(2)}% ${100 - i / 2}%`);
  return `polygon(${points.join()}, 0 0)`;
}

/** Of the wheel at one lightness or value: hue around, chroma or saturation outwards. */
export function wheelClip(name: SpaceName, up: number): string {
  if (name !== "OKLCH") return "circle(50%)";
  const points: string[] = [];
  for (let hue = 0; hue < 360; hue += 2) {
    const reach = (mostChroma(up, MOST_CHROMA, hue) / MOST_CHROMA) * 50;
    const angle = (hue * Math.PI) / 180;
    points.push(`${(50 + Math.cos(angle) * reach).toFixed(2)}% ${(50 - Math.sin(angle) * reach).toFixed(2)}%`);
  }
  return `polygon(${points.join()})`;
}
