// Pressure strokes as smooth variable-width ink, rendered on WebGPU with
// TypeGPU.
//
// Every frame draws every stroke from its capsule data; nothing is baked into
// pixels, so the data can later be varied procedurally per frame.
//
// Shape: a variable-width stroke is the union of discs swept along its path
// (radius = half-width). It is drawn as a chain of tapered capsules (two
// discs of different radii plus their tangent lines), one per short piece of
// the curve, each shaded from its exact signed distance field. A union of
// discs is right by construction where an offset triangle strip goes wrong:
// turns tighter than the half-width, width changing faster than the stroke
// moves, ends (round caps come free) and self-overlaps.
//
// Overlap: all capsules are drawn in time order with normal alpha blending,
// and a GPU blends one draw call's primitives in submission order, so a later
// pass of a stroke (or a later stroke) lies on top of an earlier one, with
// antialiased edges, for free. The one thing to avoid is neighbouring
// capsules both blending their soft edges where they meet (darker beads at
// every joint), so each capsule also carries its neighbours (the previous
// capsule's start P and the next one's end N) and discards pixels where
// either neighbour is nearer. Along a stroke each pixel is then shaded by
// exactly one capsule: the nearest, whose coverage is the union's.
//
// Draws: one for all finished strokes (their capsules appended in order to
// one shared buffer when the pen lifts) plus one per stroke in progress, all
// in one render pass. No depth or stencil buffer.
//
// Finished strokes keep their control points (with the time each was drawn,
// and a snapshot of them as drawn). Reshaping animations (scatter, restore,
// wander) are tweens over ranges of control points; each frame they move the
// points, re-tessellate the strokes they touched and rebuild the shared
// buffer, so the ink stays a smooth spline while it moves.
//
// CPU pipeline per stroke:
//   pointer samples → One Euro filter (2D on position, separately on
//   pressure) → control points (≥ MIN_SPACING px apart) → centripetal
//   Catmull-Rom through them, half-width on a monotone cubic over the same
//   parameter → adaptive samples (by offset-curve length and turning angle)
//   → one capsule between consecutive samples.
//
//   → capsules fitted greedily over those samples: each spans as many as stay
//   within FIT_TOL px of it (position plus radius), so straight and gently
//   curving stretches become a few long capsules and tight turns keep short
//   ones. Fragment cost scales with how many capsule quads cover a pixel,
//   about (length + width) / length, so long capsules are what keep a full
//   redraw cheap.
//
// Incrementality: spline segment i (P[i] → P[i+1]) depends on P[i-1..i+2], so
// only the newest segment is provisional (it extrapolates its far
// neighbour). Each frame re-samples from the first non-final segment (one or
// two segments); a capsule is kept if the sample that ended it is unchanged,
// so only the open tail is refitted, and CapsuleBuffer uploads only that
// range.
/// <reference types="@webgpu/types" />
import { d, std, tgpu, type TgpuBindGroup, type TgpuRoot } from "typegpu";
import { CapsuleBuffer, ISTRIDE, capsuleLayout } from "./capsuleBuffer";
import { easeOutExpo, scatterTargets } from "./deform";
import { OneEuroFilter, OneEuroFilter2D } from "./oneEuro";

export interface StrokeSample {
  x: number; // CSS px
  y: number;
  pressure: number; // 0..1
  t: number; // seconds
  r: number; // ink colour, 0..1
  g: number;
  b: number;
}

const MIN_SPACING = 2; // px between control points
const STEP = 2; // px of (outer offset) curve per spline sample
const MAX_TURN = 0.1; // radians of tangent turn per spline sample
const MAX_SAMPLES = 96; // per spline segment
const FIT_TOL = 0.25; // px a capsule may deviate from the samples it spans
const FIT_COLOR_TOL = 0.02; // per channel, 0..1: colour is interpolated linearly along a capsule
const MAX_CAPSULE = 96; // px, longest capsule
const MIN_HALF_WIDTH = 0.6;
const MAX_HALF_WIDTH = 16;

// Control point layout: x, y, halfWidth, r, g, b
const CP = 6;

/** A finished stroke as plain data: control points (CP floats each, current shape), their times, and the shape as drawn. */
export interface StrokeData {
  cps: number[];
  times: number[];
  original: number[] | null;
}

// The capsule shaders: TypeGPU 'use gpu' functions (compiled to WGSL by
// unplugin-typegpu). Vector arithmetic goes through std.* (the project's
// TypeScript doesn't type vector operators); scalar operators are plain JS.

const Uniforms = d.struct({
  viewport: d.vec2f, // CSS px
  feather: d.f32, // one device pixel, in CSS px
});
const uniformLayout = tgpu.bindGroupLayout({ u: { uniform: Uniforms } });

// The capsule reaches the fragment stage unchanged (flat: no interpolation,
// so every pixel of a quad sees exactly the values its neighbours compare
// against).
const Varyings = {
  prev: d.interpolate("flat", d.vec3f), // previous capsule's start (x, y, r); r < 0: none
  a: d.interpolate("flat", d.vec3f), // this capsule: start
  b: d.interpolate("flat", d.vec3f), //               end
  next: d.interpolate("flat", d.vec3f), // next capsule's end; r < 0: none
  colA: d.interpolate("flat", d.vec3f),
  colB: d.interpolate("flat", d.vec3f),
};

const capsuleVertex = tgpu.vertexFn({
  in: {
    vi: d.builtin.vertexIndex,
    capP: d.vec3f,
    capA: d.vec3f,
    capB: d.vec3f,
    capN: d.vec3f,
    colA: d.vec3f,
    colB: d.vec3f,
  },
  out: { pos: d.builtin.position, ...Varyings },
})((input) => {
  "use gpu";
  // Quad corner from the vertex number (0..3): x picks the end (-1 = behind
  // a, +1 = past b), y the side.
  const cx = std.select(d.f32(-1), d.f32(1), input.vi % 2 === 1);
  const cy = std.select(d.f32(-1), d.f32(1), input.vi >= 2);
  const a = input.capA.xy;
  const ab = std.sub(input.capB.xy, a);
  const len = std.length(ab);
  const dir = std.select(d.vec2f(1, 0), std.div(ab, len), len > 1e-4);
  const nrm = d.vec2f(-dir.y, dir.x);
  const r = std.max(input.capA.z, input.capB.z) + 2 * uniformLayout.$.u.feather;
  const along = std.select(len + r, -r, cx < 0);
  const p = std.add(std.add(a, std.mul(along, dir)), std.mul(cy * r, nrm));
  const viewport = uniformLayout.$.u.viewport;
  return {
    pos: d.vec4f((p.x / viewport.x) * 2 - 1, 1 - (p.y / viewport.y) * 2, 0, 1),
    prev: input.capP,
    a: input.capA,
    b: input.capB,
    next: input.capN,
    colA: input.colA,
    colB: input.colB,
  };
});

// Inigo Quilez's exact 2D distance to a tapered capsule
// (iquilezles.org/articles/distfunctions2d), with guards for a zero-length
// capsule and for one disc swallowing the other.
const sdUnevenCapsule = (p0: d.v2f, pa: d.v2f, pb0: d.v2f, ra: number, rb: number): number => {
  "use gpu";
  const p = std.sub(p0, pa);
  const pb = std.sub(pb0, pa);
  const h = std.dot(pb, pb);
  const rd = ra - rb;
  if (h <= rd * rd + 1e-6) {
    return std.min(std.length(p) - ra, std.length(std.sub(p, pb)) - rb);
  }
  const qx = std.abs(std.dot(p, d.vec2f(pb.y, -pb.x))) / h;
  const qy = std.dot(p, pb) / h;
  const cx = std.sqrt(h - rd * rd);
  const k = cx * qy - rd * qx;
  if (k < 0) {
    return std.sqrt(h * (qx * qx + qy * qy)) - ra;
  }
  if (k > cx) {
    return std.sqrt(h * (qx * qx + qy * qy + 1 - 2 * qy)) - rb;
  }
  return cx * qx + rd * qy - ra;
};

const capsuleFragment = tgpu.fragmentFn({
  in: { pos: d.builtin.position, ...Varyings },
  out: d.vec4f,
})((input) => {
  "use gpu";
  const feather = uniformLayout.$.u.feather;
  // The pixel centre in CSS px, from the framebuffer position (top-left
  // origin, like the CSS px it is compared with) rather than an
  // interpolated value: neighbouring capsules compare distances at this
  // pixel, so they must see exactly the same point (each quad would
  // interpolate it slightly differently, and pixels both of them reject
  // show as holes).
  const p = std.mul(input.pos.xy, feather);
  const dist = sdUnevenCapsule(p, input.a.xy, input.b.xy, input.a.z, input.b.z);
  const alpha = std.clamp(0.5 - dist / feather, 0, 1);
  if (alpha <= 0) {
    std.discard();
  }
  // A neighbour that is clearly nearer shades this pixel instead. Within the
  // tolerance both draw: a doubled pixel exactly on a joint is invisible,
  // a hole from rounding differences would not be.
  const near = dist - 1e-3;
  if (input.prev.z >= 0) {
    if (sdUnevenCapsule(p, input.prev.xy, input.a.xy, input.prev.z, input.a.z) < near) {
      std.discard();
    }
  }
  if (input.next.z >= 0) {
    if (sdUnevenCapsule(p, input.b.xy, input.next.xy, input.b.z, input.next.z) < near) {
      std.discard();
    }
  }
  const ab = std.sub(input.b.xy, input.a.xy);
  const t = std.clamp(std.dot(std.sub(p, input.a.xy), ab) / std.max(std.dot(ab, ab), 1e-6), 0, 1);
  return d.vec4f(std.mix(input.colA, input.colB, t), alpha);
});

function pressureToHalfWidth(p: number) {
  return MIN_HALF_WIDTH + (MAX_HALF_WIDTH - MIN_HALF_WIDTH) * p;
}

// Sample layout (spline samples and control points alike): x, y, halfWidth, r, g, b
const SP = 6;

class Stroke {
  private cps: number[] = [];
  private n = 0;
  // Fine spline samples. Sample 0 is the first control point; segment k's
  // samples are [segSample[k], segSample[k+1]).
  private samples: number[] = [];
  private segSample: number[] = [1];
  private finalSegs = 0; // segments 0..finalSegs-1 are final
  // Per capsule: the sample index it ends at, and the sample that ended its
  // fit (the first that did not fit; Infinity for the open last capsule).
  private capEnd: number[] = [];
  private capBreak: number[] = [];
  private pending = false;
  private readonly fxy = new OneEuroFilter2D(3, 0.03);
  private readonly fp = new OneEuroFilter(5, 2);

  constructor(readonly buffer: CapsuleBuffer) {}

  /** Control point positions as drawn (set when the stroke ends). */
  original: Float32Array | null = null;

  get needsTessellation() {
    return this.pending;
  }

  /** When each control point was drawn (seconds, pointer event time). */
  readonly times: number[] = [];

  get pointCount() {
    return this.n;
  }

  /** Control point positions [i0, i1) as x, y pairs (default: all). */
  positions(i0 = 0, i1 = this.n): Float32Array {
    const out = new Float32Array((i1 - i0) * 2);
    for (let i = i0; i < i1; i++) {
      out[2 * (i - i0)] = this.cps[i * CP];
      out[2 * (i - i0) + 1] = this.cps[i * CP + 1];
    }
    return out;
  }

  /** Overwrite control point positions from index i0 (x, y pairs); call rebuild() after. */
  setPositions(i0: number, xy: Float32Array) {
    const c = this.cps;
    for (let k = 0; k < xy.length / 2; k++) {
      c[(i0 + k) * CP] = xy[2 * k];
      c[(i0 + k) * CP + 1] = xy[2 * k + 1];
    }
  }

  snapshot() {
    this.original = this.positions();
  }

  /** The finished stroke as plain data (see StrokeLayer.exportStrokes). */
  toData(): StrokeData {
    return { cps: this.cps.slice(), times: this.times.slice(), original: this.original ? [...this.original] : null };
  }

  /** Take over a finished stroke's data and tessellate it. */
  load(data: StrokeData) {
    this.cps = data.cps.slice();
    this.n = this.cps.length / CP;
    this.times.length = 0;
    this.times.push(...data.times);
    this.original = data.original ? Float32Array.from(data.original) : null;
    this.rebuild();
  }

  /** Re-tessellate the whole stroke from its current control points. */
  rebuild() {
    const c = this.cps;
    this.samples = c.slice(0, SP); // sample 0 is the first control point
    this.segSample = [1];
    this.finalSegs = 0;
    this.capEnd = [];
    this.capBreak = [];
    this.buffer.count = 0;
    this.fit(0);
    this.tessellate(true);
  }

  add(s: StrokeSample) {
    this.fxy.filter(s.x, s.y, s.t);
    const x = this.fxy.x, y = this.fxy.y;
    const p = Math.min(1, Math.max(0, this.fp.filter(s.pressure, s.t)));
    if (this.n > 0) {
      const o = (this.n - 1) * CP;
      const dx = x - this.cps[o];
      const dy = y - this.cps[o + 1];
      if (dx * dx + dy * dy < MIN_SPACING * MIN_SPACING) return;
    }
    const hw = pressureToHalfWidth(p);
    this.cps.push(x, y, hw, s.r, s.g, s.b);
    this.times.push(s.t);
    this.n++;
    if (this.n === 1) {
      this.samples.push(x, y, hw, s.r, s.g, s.b);
      this.fit(0); // the start dot (also all a tap leaves)
    }
    this.pending = true;
  }

  /** Re-sample from the first non-final segment and refit the tail. `final`: the stroke is over. */
  tessellate(final: boolean) {
    this.pending = false;
    const n = this.n;
    if (n < 2) return;
    const from = this.finalSegs;
    const firstChanged = this.segSample[from];
    this.samples.length = firstChanged * SP;
    this.segSample.length = from + 1;
    for (let s = from; s < n - 1; s++) {
      this.emitSegment(s);
      this.segSample.push(this.samples.length / SP);
    }
    // With n points, segment n-2 still extrapolates its far neighbour.
    this.finalSegs = final ? n - 1 : n - 2;
    this.fit(firstChanged);
  }

  // Keep the capsules whose fit only saw unchanged samples, then refit from
  // the end of the last one kept.
  private fit(firstChanged: number) {
    let keep = this.capBreak.length;
    while (keep > 0 && this.capBreak[keep - 1] >= firstChanged) keep--;
    this.truncate(keep);
    this.capEnd.length = this.capBreak.length = keep;
    const sm = this.samples;
    const count = sm.length / SP;
    let a = keep > 0 ? this.capEnd[keep - 1] : 0;
    if (count === 1) {
      this.emit(0, 0, Infinity); // a lone dot
      return;
    }
    while (a < count - 1) {
      // Extend the capsule a → e while the next sample still fits.
      let e = a + 1;
      while (e + 1 < count && this.fits(a, e + 1)) e++;
      this.emit(a, e, e + 1 < count ? e + 1 : Infinity);
      a = e;
    }
  }

  // Does a capsule from sample a to sample e stay within FIT_TOL of every
  // sample between them (distance to the chord plus radius difference), and
  // within FIT_COLOR_TOL of their colours?
  private fits(a: number, e: number) {
    const sm = this.samples;
    const ax = sm[a * SP], ay = sm[a * SP + 1], ar = sm[a * SP + 2];
    const ex = sm[e * SP], ey = sm[e * SP + 1], er = sm[e * SP + 2];
    const dx = ex - ax, dy = ey - ay;
    const len2 = dx * dx + dy * dy;
    if (len2 > MAX_CAPSULE * MAX_CAPSULE) return false;
    for (let j = a + 1; j < e; j++) {
      const o = j * SP;
      const px = sm[o] - ax, py = sm[o + 1] - ay;
      const t = len2 > 1e-9 ? Math.min(1, Math.max(0, (px * dx + py * dy) / len2)) : 0;
      const off = Math.hypot(px - t * dx, py - t * dy);
      if (off + Math.abs(sm[o + 2] - (ar + (er - ar) * t)) > FIT_TOL) return false;
      for (let k = 3; k < 6; k++) {
        const ca = sm[a * SP + k];
        if (Math.abs(sm[o + k] - (ca + (sm[e * SP + k] - ca) * t)) > FIT_COLOR_TOL) return false;
      }
    }
    return true;
  }

  private emit(a: number, e: number, brk: number) {
    const sm = this.samples, oa = a * SP, oe = e * SP;
    this.push(
      sm[oa], sm[oa + 1], sm[oa + 2], sm[oe], sm[oe + 1], sm[oe + 2],
      sm[oa + 3], sm[oa + 4], sm[oa + 5], sm[oe + 3], sm[oe + 4], sm[oe + 5],
    );
    this.capEnd.push(e);
    this.capBreak.push(brk);
  }

  private truncate(count: number) {
    const b = this.buffer;
    b.count = count;
    b.mark(count);
    if (count > 0) {
      b.data[(count - 1) * ISTRIDE + 11] = -1; // the new last capsule has no next (yet)
      b.mark(count - 1);
    }
  }

  // Append a capsule A→B, linking it with the previous one.
  private push(
    ax: number, ay: number, ra: number, bx: number, by: number, rb: number,
    r1: number, g1: number, b1: number, r2: number, g2: number, b2: number,
  ) {
    const buf = this.buffer;
    buf.reserve(1);
    const f = buf.data;
    const i = buf.count;
    let w = i * ISTRIDE;
    if (i > 0) {
      const o = w - ISTRIDE;
      f[w++] = f[o + 3]; f[w++] = f[o + 4]; f[w++] = f[o + 5]; // P = previous capsule's A
      f[o + 9] = bx; f[o + 10] = by; f[o + 11] = rb; // previous capsule's N = this B
      buf.mark(i - 1);
    } else {
      f[w++] = 0; f[w++] = 0; f[w++] = -1;
    }
    f[w++] = ax; f[w++] = ay; f[w++] = ra;
    f[w++] = bx; f[w++] = by; f[w++] = rb;
    f[w++] = 0; f[w++] = 0; f[w++] = -1; // N: none yet
    f[w++] = r1; f[w++] = g1; f[w++] = b1;
    f[w++] = r2; f[w++] = g2; f[w] = b2;
    buf.mark(i);
    buf.count = i + 1;
  }

  private emitSegment(s: number) {
    const c = this.cps;
    const n = this.n;
    const o1 = s * CP, o2 = (s + 1) * CP;
    const x1 = c[o1], y1 = c[o1 + 1], w1 = c[o1 + 2];
    const x2 = c[o2], y2 = c[o2 + 1], w2 = c[o2 + 2];
    // Neighbours, reflected at the ends.
    let x0, y0, w0;
    if (s > 0) {
      const o0 = o1 - CP;
      x0 = c[o0]; y0 = c[o0 + 1]; w0 = c[o0 + 2];
    } else {
      x0 = 2 * x1 - x2; y0 = 2 * y1 - y2; w0 = w1;
    }
    let x3, y3, w3;
    if (s + 2 < n) {
      const o3 = o2 + CP;
      x3 = c[o3]; y3 = c[o3 + 1]; w3 = c[o3 + 2];
    } else {
      x3 = 2 * x2 - x1; y3 = 2 * y2 - y1; w3 = w2;
    }

    // Centripetal Catmull-Rom as a cubic Hermite on u ∈ [0, 1].
    let d1 = Math.sqrt(Math.hypot(x2 - x1, y2 - y1));
    let d0 = Math.sqrt(Math.hypot(x1 - x0, y1 - y0));
    let d2 = Math.sqrt(Math.hypot(x3 - x2, y3 - y2));
    if (d1 < 1e-4) d1 = 1;
    if (d0 < 1e-4) d0 = d1;
    if (d2 < 1e-4) d2 = d1;
    const t1x = ((x1 - x0) / d0 - (x2 - x0) / (d0 + d1) + (x2 - x1) / d1) * d1;
    const t1y = ((y1 - y0) / d0 - (y2 - y0) / (d0 + d1) + (y2 - y1) / d1) * d1;
    const t2x = ((x2 - x1) / d1 - (x3 - x1) / (d1 + d2) + (x3 - x2) / d2) * d1;
    const t2y = ((y2 - y1) / d1 - (y3 - y1) / (d1 + d2) + (y3 - y2) / d2) * d1;
    const ax = 2 * x1 - 2 * x2 + t1x + t2x, bx = -3 * x1 + 3 * x2 - 2 * t1x - t2x;
    const ay = 2 * y1 - 2 * y2 + t1y + t2y, by = -3 * y1 + 3 * y2 - 2 * t1y - t2y;

    // Half-width: cubic Hermite with Catmull-Rom slopes, zeroed at local
    // extrema (no overshoot), then clamped to the segment's range.
    let m1 = (w2 - w0) * 0.5;
    let m2 = (w3 - w1) * 0.5;
    if ((w1 - w0) * (w2 - w1) <= 0) m1 = 0;
    if ((w2 - w1) * (w3 - w2) <= 0) m2 = 0;
    const aw = 2 * w1 - 2 * w2 + m1 + m2, bw = -3 * w1 + 3 * w2 - 2 * m1 - m2;
    const wLo = Math.min(w1, w2), wHi = Math.max(w1, w2);

    // Sample count: enough for the outer offset curve's length and the turn.
    const chord = Math.hypot(x2 - x1, y2 - y1);
    const turn = Math.abs(Math.atan2(t1x * t2y - t1y * t2x, t1x * t2x + t1y * t2y));
    const steps = Math.min(MAX_SAMPLES, Math.max(1, Math.ceil((chord + turn * wHi) / STEP), Math.ceil(turn / MAX_TURN)));

    const r1 = c[o1 + 3], g1 = c[o1 + 4], b1 = c[o1 + 5];
    const dr = c[o2 + 3] - r1, dg = c[o2 + 4] - g1, db = c[o2 + 5] - b1;

    // Samples for u in (0, 1]; u = 0 is the previous segment's last sample.
    const out = this.samples;
    for (let j = 1; j <= steps; j++) {
      const u = j / steps, u2 = u * u, u3 = u2 * u;
      let hw = aw * u3 + bw * u2 + m1 * u + w1;
      hw = hw < wLo ? wLo : hw > wHi ? wHi : hw;
      out.push(
        ax * u3 + bx * u2 + t1x * u + x1, ay * u3 + by * u2 + t1y * u + y1, hw,
        r1 + dr * u, g1 + dg * u, b1 + db * u,
      );
    }
  }
}

// Control points [i0, i1) of a stroke easing from `from` to `to` (x, y pairs).
interface Tween {
  stroke: Stroke;
  i0: number;
  i1: number;
  from: Float32Array;
  to: Float32Array;
  start: number;
  ms: number;
  done?: boolean;
}

// A range wander has bent: control points i0..i1 (inclusive, ends pinned) and
// their positions before the bend, which a restore returns to.
interface WanderRange {
  stroke: Stroke;
  i0: number;
  i1: number;
  base: Float32Array;
}

const WANDER_TRIES = 12; // random picks before a step gives up and restores instead

function createPipeline(root: TgpuRoot) {
  return root.createRenderPipeline({
    attribs: { ...capsuleLayout.attrib },
    vertex: capsuleVertex,
    fragment: capsuleFragment,
    targets: {
      format: navigator.gpu.getPreferredCanvasFormat(),
      // Normal (non-premultiplied) alpha blending, in submission order.
      blend: {
        color: { srcFactor: "src-alpha", dstFactor: "one-minus-src-alpha", operation: "add" },
        alpha: { srcFactor: "one", dstFactor: "one-minus-src-alpha", operation: "add" },
      },
    },
    primitive: { topology: "triangle-strip" },
  });
}

interface Gpu {
  root: TgpuRoot;
  context: GPUCanvasContext;
  pipeline: ReturnType<typeof createPipeline>;
  uniforms: ReturnType<typeof createUniforms>;
  bindGroup: TgpuBindGroup;
}

const createUniforms = (root: TgpuRoot) => root.createBuffer(Uniforms).$usage("uniform");

export class StrokeLayer {
  readonly canvas: HTMLCanvasElement;
  /** Resolves once WebGPU is set up; render() draws nothing before that. */
  readonly ready: Promise<void>;
  private gpu: Gpu | null = null;
  private clearColor: [number, number, number, number];
  private finished = new CapsuleBuffer(1 << 15); // every finished stroke, in the order they ended
  private active = new Map<number, Stroke>(); // insertion order = start order = draw order
  private strokes: Stroke[] = []; // finished, in the order they ended
  private frame = { width: 1, height: 1 }; // CSS px
  private tweens: Tween[] = [];
  private ranges: WanderRange[] = []; // ranges wander has bent and not yet restored

  constructor(parent: HTMLElement, background = 0x0d0d0f) {
    // No colour management: the shader writes straight sRGB values to a
    // non-sRGB canvas format, and the clear colour is the same raw values.
    this.clearColor = [((background >> 16) & 255) / 255, ((background >> 8) & 255) / 255, (background & 255) / 255, 1];
    this.canvas = document.createElement("canvas");
    parent.prepend(this.canvas);
    this.ready = this.init().catch((error) => {
      console.error("pointer-pressure: WebGPU unavailable", error);
      const note = document.createElement("div");
      note.textContent = `WebGPU unavailable: ${error instanceof Error ? error.message : error}`;
      note.style.cssText = "position:fixed;bottom:84px;left:16px;z-index:20;color:#f88;font:13px ui-monospace,monospace";
      document.body.append(note);
    });
  }

  private async init() {
    const root = await tgpu.init();
    root.device.lost.then((info) => console.error("pointer-pressure: GPU device lost", info.reason, info.message));
    const context = root.configureContext({ canvas: this.canvas, alphaMode: "opaque" });
    const pipeline = createPipeline(root);
    await pipeline.initAsync();
    const uniforms = createUniforms(root);
    const bindGroup = root.createBindGroup(uniformLayout, { u: uniforms });
    this.gpu = { root, context, pipeline, uniforms, bindGroup };
    this.writeUniforms();
  }

  resize(width: number, height: number, pixelRatio: number) {
    this.frame = { width, height };
    const canvas = this.canvas;
    canvas.width = Math.max(1, Math.floor(width * pixelRatio));
    canvas.height = Math.max(1, Math.floor(height * pixelRatio));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    this.writeUniforms();
  }

  private writeUniforms() {
    // Feather = one device pixel in CSS px; the canvas may be a fraction off
    // width × pixelRatio after rounding, so use its real size.
    const { width, height } = this.frame;
    this.gpu?.uniforms.write({ viewport: d.vec2f(width, height), feather: width / this.canvas.width });
  }

  begin(id: number, sample: StrokeSample) {
    this.end(id);
    const stroke = new Stroke(new CapsuleBuffer());
    this.active.set(id, stroke);
    stroke.add(sample);
  }

  add(id: number, sample: StrokeSample) {
    this.active.get(id)?.add(sample);
  }

  end(id: number) {
    const stroke = this.active.get(id);
    if (!stroke) return;
    this.active.delete(id);
    stroke.tessellate(true);
    stroke.snapshot();
    // It joins the shared buffer; its own buffer stays as its CPU-side copy.
    stroke.buffer.release();
    this.strokes.push(stroke);
    this.finished.append(stroke.buffer);
  }

  /** Finished strokes as plain data, in order (strokes in progress are left out). */
  exportStrokes(): StrokeData[] {
    return this.strokes.map((s) => s.toData());
  }

  /** Add finished strokes from exportStrokes() data, after any already here. */
  importStrokes(data: StrokeData[]) {
    for (const sd of data) {
      if (sd.cps.length < CP) continue;
      const stroke = new Stroke(new CapsuleBuffer());
      stroke.load(sd);
      this.strokes.push(stroke);
      this.finished.append(stroke.buffer);
    }
  }

  clear() {
    for (const stroke of this.active.values()) stroke.buffer.release();
    this.active.clear();
    this.strokes = [];
    this.tweens = [];
    this.ranges = [];
    this.finished.clear();
  }

  /**
   * Bend every finished stroke: `points` points along each move about
   * `distance` px (staying in frame), eased over `ms`. Cancels wander's ranges.
   */
  scatter(points: number, distance: number, ms: number) {
    this.tweens = [];
    this.ranges = [];
    for (const s of this.strokes) {
      this.tween(s, 0, scatterTargets(s.positions(), this.frame, distance, points), ms);
    }
  }

  /** Ease every finished stroke back to its shape as drawn, over `ms`. Cancels wander's ranges. */
  restore(ms: number) {
    this.tweens = [];
    this.ranges = [];
    for (const s of this.strokes) this.tween(s, 0, s.original ?? s.positions(), ms);
  }

  /**
   * One step of the wander process (main.ts calls it once a second while it
   * is on). With probability `restoreP`, or when no free range turns up
   * in WANDER_TRIES random picks, ease one bent range back; otherwise bend a
   * new range: the control points drawn within `spanFrames` 60 Hz frames from a
   * random start on a random stroke, not overlapping any bent range. `points`
   * picks inside it move about `distance` px with its two ends pinned, so the
   * bend tapers into the rest of the stroke.
   */
  wanderStep(points: number, distance: number, ms: number, spanFrames: number, restoreP: number) {
    if (this.ranges.length > 0 && Math.random() < restoreP) {
      this.restoreRange(ms);
      return;
    }
    const range = this.pickRange(spanFrames / 60);
    if (!range) {
      if (this.ranges.length > 0) this.restoreRange(ms);
      return;
    }
    const { stroke, i0, i1 } = range;
    const base = stroke.positions(i0, i1 + 1);
    this.ranges.push({ stroke, i0, i1, base });
    this.tween(stroke, i0, scatterTargets(base, this.frame, distance, points, true), ms);
  }

  // A random free range, or null after WANDER_TRIES misses.
  private pickRange(spanSec: number): { stroke: Stroke; i0: number; i1: number } | null {
    const candidates = this.strokes.filter((s) => s.pointCount >= 3);
    if (candidates.length === 0) return null;
    for (let tryNo = 0; tryNo < WANDER_TRIES; tryNo++) {
      const stroke = candidates[Math.floor(Math.random() * candidates.length)];
      const n = stroke.pointCount, times = stroke.times;
      const i0 = Math.floor(Math.random() * (n - 2));
      let i1 = i0 + 1;
      while (i1 < n - 1 && times[i1 + 1] - times[i0] <= spanSec) i1++;
      if (i1 - i0 < 2) i1 = Math.min(n - 1, i0 + 2); // at least one point between the pinned ends
      // Ranges may share an end point (it stays pinned in both).
      const clash = this.ranges.some((r) => r.stroke === stroke && i0 < r.i1 && r.i0 < i1);
      if (!clash) return { stroke, i0, i1 };
    }
    return null;
  }

  private restoreRange(ms: number) {
    const k = Math.floor(Math.random() * this.ranges.length);
    const [r] = this.ranges.splice(k, 1);
    this.tween(r.stroke, r.i0, r.base, ms);
  }

  // Ease control points from index i0 to `to` (x, y pairs), starting from
  // where they are now; replaces any tween already moving those points.
  private tween(stroke: Stroke, i0: number, to: Float32Array, ms: number) {
    const i1 = i0 + to.length / 2;
    this.tweens = this.tweens.filter((t) => t.stroke !== stroke || t.i1 <= i0 || i1 <= t.i0);
    this.tweens.push({ stroke, i0, i1, from: stroke.positions(i0, i1), to, start: performance.now(), ms });
  }

  private stepTweens() {
    if (this.tweens.length === 0) return;
    const now = performance.now();
    const moved = new Set<Stroke>();
    for (const t of this.tweens) {
      const p = Math.min(1, (now - t.start) / t.ms);
      const e = easeOutExpo(p);
      const xy = new Float32Array(t.from.length);
      for (let k = 0; k < xy.length; k++) xy[k] = t.from[k] + (t.to[k] - t.from[k]) * e;
      t.stroke.setPositions(t.i0, xy);
      moved.add(t.stroke);
      t.done = p >= 1;
    }
    this.tweens = this.tweens.filter((t) => !t.done);
    for (const s of moved) s.rebuild();
    this.finished.clear();
    for (const stroke of this.strokes) this.finished.append(stroke.buffer);
  }

  /** Bring the data up to date and draw every stroke. Call once per frame. */
  render() {
    this.stepTweens();
    for (const stroke of this.active.values()) {
      if (stroke.needsTessellation) stroke.tessellate(false);
    }
    const gpu = this.gpu;
    if (!gpu) return;
    const { root, pipeline } = gpu;
    // Uploads first (queue writes land before the submit), then one pass:
    // finished strokes, then strokes in progress in start order.
    const finished = this.finished.flush(root);
    const encoder = root.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: { view: gpu.context, clearValue: this.clearColor, loadOp: "clear", storeOp: "store" },
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(gpu.bindGroup);
    if (this.finished.count > 0) {
      pass.setVertexBuffer(capsuleLayout, finished);
      pass.draw(4, this.finished.count);
    }
    for (const stroke of this.active.values()) {
      const buffer = stroke.buffer.flush(root);
      if (stroke.buffer.count === 0) continue;
      pass.setVertexBuffer(capsuleLayout, buffer);
      pass.draw(4, stroke.buffer.count);
    }
    pass.end();
    encoder.submit();
  }
}
