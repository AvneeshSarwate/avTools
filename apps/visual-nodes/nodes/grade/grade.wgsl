struct Params {
  exposure: f32,
  contrast: f32,
  saturation: f32,
}
@group(0) @binding(0) var<uniform> params: Params;
// Seven curves of SIZE samples, in the order of CURVES in curves.ts.
@group(0) @binding(1) var<storage, read> curves: array<f32>;
@group(0) @binding(2) var smp: sampler;
@group(0) @binding(3) var src: texture_2d<f32>;

const SIZE = 256u;

struct Vertex {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
}
@vertex fn vertex(@builtin(vertex_index) index: u32) -> Vertex {
  let uv = vec2f(f32((index << 1u) & 2u), f32(index & 2u));
  return Vertex(vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 0.0, 1.0), uv);
}

// Brightness in, brightness out. Above 1 it goes on in proportion.
fn curve(which: u32, x: f32) -> f32 {
  let t = clamp(x, 0.0, 1.0) * f32(SIZE - 1u);
  let i = u32(t);
  let y = mix(curves[which * SIZE + i], curves[which * SIZE + min(i + 1u, SIZE - 1u)], fract(t));
  return y * max(x, 1.0);
}

// A curve over hue (0..1, round), as -1..1: 0 where it changes nothing.
fn around(which: u32, hue: f32) -> f32 {
  let t = fract(hue) * f32(SIZE);
  let i = u32(t) % SIZE;
  return mix(curves[which * SIZE + i], curves[which * SIZE + (i + 1u) % SIZE], fract(t)) * 2.0 - 1.0;
}

fn toLinear(c: vec3f) -> vec3f {
  return select(pow((c + 0.055) / 1.055, vec3f(2.4)), c / 12.92, c <= vec3f(0.04045));
}
fn toGamma(c: vec3f) -> vec3f {
  return select(1.055 * pow(max(c, vec3f(0.0)), vec3f(1.0 / 2.4)) - 0.055, c * 12.92, c <= vec3f(0.0031308));
}

@fragment fn fragment(@location(0) uv: vec2f) -> @location(0) vec4f {
  let source = textureSampleLevel(src, smp, uv, 0.0);
  // Colours are premultiplied. An alpha above 1 is a node's own data, not opacity.
  let alpha = clamp(source.a, 0.0, 1.0);
  if (alpha <= 0.0) { return source; }
  var c = max(source.rgb / alpha, vec3f(0.0));

  c = c * exp2(params.exposure / 2.2);
  c = max((c - 0.5) * params.contrast + 0.5, vec3f(0.0));
  c = vec3f(curve(1u, curve(0u, c.r)), curve(2u, curve(0u, c.g)), curve(3u, curve(0u, c.b)));

  // By hue, in OKLCH, so a new hue keeps its lightness. https://bottosson.github.io/posts/oklab
  let rgb = toLinear(c);
  let lms = pow(vec3f(
    dot(rgb, vec3f(0.4122214708, 0.5363325363, 0.0514459929)),
    dot(rgb, vec3f(0.2119034982, 0.6806995451, 0.1073969566)),
    dot(rgb, vec3f(0.0883024619, 0.2817188376, 0.6299787005))), vec3f(1.0 / 3.0));
  var L = dot(lms, vec3f(0.2104542553, 0.7936177850, -0.0040720468));
  let a = dot(lms, vec3f(1.9779984951, -2.4285922050, 0.4505937099));
  let b = dot(lms, vec3f(0.0259040371, 0.7827717662, -0.8086757660));
  var chroma = length(vec2f(a, b));
  // A grey has no hue to go by.
  let coloured = smoothstep(0.0, 0.04, chroma);
  var hue = select(0.0, atan2(b, a) / 6.2831853, chroma > 1e-5);
  let shift = around(4u, hue) * 0.25;
  L = max(L + around(6u, hue) * 0.3 * coloured, 0.0);
  chroma = chroma * params.saturation * (1.0 + around(5u, hue));
  hue = (hue + shift) * 6.2831853;

  let A = chroma * cos(hue);
  let B = chroma * sin(hue);
  let cones = vec3f(L + 0.3963377774 * A + 0.2158037573 * B, L - 0.1055613458 * A - 0.0638541728 * B, L - 0.0894841775 * A - 1.2914855480 * B);
  let cubed = cones * cones * cones;
  let graded = toGamma(vec3f(
    dot(cubed, vec3f(4.0767416621, -3.3077115913, 0.2309699292)),
    dot(cubed, vec3f(-1.2684380046, 2.6097574011, -0.3413193965)),
    dot(cubed, vec3f(-0.0041960863, -0.7034186147, 1.7076147010))));
  return vec4f(max(graded, vec3f(0.0)) * alpha, source.a);
}
