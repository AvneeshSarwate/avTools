import { canvas2DBinding, canvasImageDecoder } from '../../src/td-canvas2d.ts';
import { SketchLifetime } from '../../src/td-timing.ts';
import { CanvasPath2D } from '../../src/td-canvas-path.ts';

Object.assign(globalThis, nativeGPU.globals);

const width = 32;
const height = 24;
const stride = 256;
const failures = [];
let finalReadbacks = 0;

function drawFirstFrame(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ff0000';
  ctx.save();
  ctx.translate(1, 1);
  ctx.beginPath();
  ctx.rect(0, 0, 8, 7);
  ctx.restore();
  // The current path keeps its construction-time transform, even across restore.
  ctx.fill();
  ctx.fillStyle = '#00ff00';
  ctx.globalAlpha = 0.5;
  ctx.fillRect(18, 11, 10, 10);
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.beginPath();
  ctx.rect(10, 1, 14, 8);
  ctx.rect(14, 3, 4, 4);
  ctx.clip('evenodd');
  ctx.fillStyle = '#ffff00';
  ctx.fillRect(0, 0, 32, 24);
  ctx.restore();
  return canvas.flush();
}

function postProcess(device, source, output) {
  const shader = device.createShaderModule({ code: `
    @group(0) @binding(0) var source: texture_2d<f32>;
    @group(0) @binding(1) var output: texture_storage_2d<rgba8unorm, write>;

    @compute @workgroup_size(8, 8)
    fn main(@builtin(global_invocation_id) position: vec3u) {
      let point = vec2i(position.xy);
      let color = textureLoad(source, point, 0);
      textureStore(output, point, color.bgra);
    }
  ` });
  const pipeline = device.createComputePipeline({
    layout: 'auto',
    compute: { module: shader, entryPoint: 'main' },
  });
  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: source.createView() },
      { binding: 1, resource: output.createView() },
    ],
  });
  const encoder = device.createCommandEncoder();
  const pass = encoder.beginComputePass();
  pass.setPipeline(pipeline);
  pass.setBindGroup(0, bindGroup);
  pass.dispatchWorkgroups(width / 8, height / 8);
  pass.end();
  device.queue.submit([encoder.finish()]);
}

async function readFinalFrame(device, texture) {
  finalReadbacks += 1;
  const buffer = device.createBuffer({
    size: stride * height,
    usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
  });
  try {
    const encoder = device.createCommandEncoder();
    encoder.copyTextureToBuffer({ texture }, { buffer, bytesPerRow: stride }, [width, height]);
    device.queue.submit([encoder.finish()]);
    await buffer.mapAsync(GPUMapMode.READ);
    const bytes = new Uint8Array(buffer.getMappedRange()).slice();
    buffer.unmap();
    return bytes;
  } finally {
    buffer.destroy();
  }
}

function pixel(bytes, x, y, expected, label) {
  const offset = y * stride + 4 * x;
  const actual = bytes.slice(offset, offset + 4);
  if (!actual.every((value, i) => Math.abs(value - expected[i]) <= 1)) {
    throw new Error(`${label} at (${x}, ${y}): expected ${expected}, got ${actual}`);
  }
}

function exact(actual, expected, label) {
  if (actual.length !== expected.length || !Array.from(actual).every((value, i) => Math.abs(value - expected[i]) <= 1)) {
    throw new Error(`${label}: expected ${expected}, got ${actual}`);
  }
}

function checkCanvasOperations(createCanvas,decodeImage) {
  const canvas = createCanvas(32, 24);
  const c = canvas.getContext('2d');
  const at = (x,y,expected,label) => exact(c.getImageData(x,y,1,1).data,expected,label);
  if (c.canvas !== canvas || c.isContextLost() || c.getContextAttributes().colorSpace !== 'srgb') {
    throw new Error('Canvas context metadata is inconsistent');
  }
  const path = new CanvasPath2D('M 2 2 L 10 2 L 10 10 L 2 10 Z');
  if (!c.isPointInPath(path,5,5) || c.isPointInPath(path,12,5)) throw new Error('Path2D hit testing failed');
  c.fillStyle = 'red';
  c.fill(path);
  at(5,5,[255,0,0,255],'SVG Path2D and named color');

  const line = new CanvasPath2D();
  line.moveTo(2,14);
  line.lineTo(18,14);
  c.lineWidth = 2;
  c.strokeStyle = 'hsl(120 100% 50%)';
  if (c.strokeStyle !== '#00ff00') throw new Error('CSS HSL serialization failed');
  c.setLineDash([4,4]);
  if (!c.isPointInStroke(line,3,14) || c.isPointInStroke(line,8,14)) throw new Error('Stroke hit testing failed');
  c.stroke(line);
  at(3,14,[0,255,0,255],'dash on');
  at(8,14,[0,0,0,0],'dash gap');
  c.beginPath();
  c.arc(26,14,4,0,Math.PI*2);
  c.fillStyle='rgb(0 0 255 / 100%)';
  c.fill();
  at(26,14,[0,0,255,255],'full-circle arc');

  const gradient=c.createLinearGradient(0,0,32,0);
  gradient.addColorStop(0,'black');
  gradient.addColorStop(1,'white');
  c.fillStyle=gradient;
  c.fillRect(0,20,32,4);
  at(7,22,[60,60,60,255],'linear gradient');

  const pixels=c.createImageData(2,1);
  pixels.data.set([128,0,255,128,255,255,0,255]);
  c.save();
  c.translate(20,0);
  c.beginPath();
  c.rect(0,0,1,1);
  c.clip();
  c.putImageData(pixels,0,0,0,0,1,1);
  c.restore();
  at(0,0,[128,0,255,128],'putImageData ignores transform and clip');
  at(1,0,[0,0,0,0],'putImageData dirty rect');
  exact(c.getImageData(-1,0,2,1).data,[0,0,0,0,128,0,255,128],'out-of-bounds pixel padding');

  const source=createCanvas(4,4);
  const sourceContext=source.getContext('2d');
  sourceContext.fillStyle='#ff00ff';
  sourceContext.fillRect(0,0,4,4);
  c.imageSmoothingEnabled=false;
  c.drawImage(source,0,0,2,2,20,2,4,4);
  at(22,4,[255,0,255,255],'drawImage from another Canvas texture');
  c.drawImage(canvas,20,2,4,4,25,2,4,4);
  at(27,4,[255,0,255,255],'self-draw snapshot');

  const pattern=c.createPattern(source,'repeat-x');
  pattern.setTransform({e:2,f:2});
  sourceContext.fillStyle='#00ff00';
  sourceContext.fillRect(0,0,4,4);
  c.fillStyle=pattern;
  c.fillRect(13,0,6,8);
  at(15,3,[255,0,255,255],'pattern snapshots its source and tiles in x');
  at(15,0,[0,0,0,0],'pattern leaves y un-tiled');

  c.globalCompositeOperation='copy';
  c.fillStyle='#fff';
  c.fillRect(0,0,2,2);
  at(1,1,[255,255,255,255],'copy paints source');
  at(5,5,[0,0,0,0],'copy clears outside source');

  c.reset();
  c.fillStyle='rgb(255,0,0)';
  c.filter='invert(100%)';
  c.fillRect(0,0,3,3);
  at(1,1,[0,255,255,255],'color filter');
  c.filter='none';
  c.shadowColor='blue';
  c.shadowOffsetX=6;
  c.fillRect(2,8,4,4);
  at(9,9,[0,0,255,255],'offset shadow');

  c.reset();
  c.beginPath();
  c.roundRect(0,0,12,12,[4,2]);
  c.fillStyle='white';
  c.fill();
  at(0,0,[0,0,0,0],'rounded corner');
  at(5,5,[255,255,255,255],'rounded rectangle interior');
  c.font='bold 15px sans-serif';
  const metrics=c.measureText('fi');
  if (!(metrics.width>5&&metrics.actualBoundingBoxAscent>3)) throw new Error('Text metrics failed');
  c.fillText('fi',17,20);
  const glyphs=c.getImageData(16,6,16,16).data;
  if (!glyphs.some((channel,i)=>i%4===3&&channel>128)) throw new Error('Shaped glyphs did not render');

  // 1×2 PNG with an opaque red top row and blue bottom row.
  const png=decodeImage(new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,0,1,0,0,0,2,8,6,0,0,0,153,129,182,39,0,0,0,17,73,68,65,84,120,156,99,248,207,192,0,68,12,255,255,3,0,17,248,3,253,117,2,46,72,0,0,0,0,73,69,78,68,174,66,96,130]));
  if (png.width!==1||png.height!==2) throw new Error('Image decoding dimensions failed');
  c.drawImage(png,28,0,4,8);
  at(29,1,[255,0,0,255],'decoded PNG top');
  at(29,6,[0,0,255,255],'decoded PNG bottom');
}

async function verify() {
  const gpu = nativeGPU.create(['backend=metal', 'avtools-event-driven=1']);
  const adapter = await gpu.requestAdapter();
  if (!adapter) throw new Error('No Metal adapter available');
  const device = await adapter.requestDevice();
  device.addEventListener('uncapturederror', event => failures.push(event.error.message));

  const lifetime = new SketchLifetime();
  const createCanvas = canvas2DBinding(device, lifetime, GraphiteCanvas);
  const canvas = createCanvas(width, height);
  const output = device.createTexture({
    label: 'Post-processed final frame',
    size: [width, height],
    format: 'rgba8unorm',
    usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.COPY_SRC,
  });
  try {
    device.pushErrorScope('validation');
    const directTexture = lifetime.unwrap(drawFirstFrame(canvas));
    // Canvas-only route: read the same texture Graphite drew directly into.
    const direct = await readFinalFrame(device, directTexture);
    pixel(direct, 3, 4, [255, 0, 0, 255], 'direct red');
    pixel(direct, 20, 14, [0, 128, 0, 128], 'direct premultiplied green');
    pixel(direct, 3, 19, [0, 0, 0, 0], 'direct orientation/transparent background');

    pixel(direct, 11, 4, [255, 255, 0, 255], 'clipped fill');
    pixel(direct, 16, 5, [0, 0, 0, 0], 'even-odd clip hole');

    // Preserve previous content, cut a hole, and add a new color in frame two.
    const ctx = canvas.getContext('2d');
    ctx.clearRect(1, 1, 3, 3);
    ctx.fillStyle = '#0000ff';
    ctx.fillRect(2, 16, 6, 5);
    const source = lifetime.unwrap(canvas.flush());
    // Deliberately no await, copy, or CPU map between Graphite and this shader.
    postProcess(device, source, output);
    const filtered = await readFinalFrame(device, output);
    pixel(filtered, 2, 2, [0, 0, 0, 0], 'ordered clear');
    pixel(filtered, 5, 5, [0, 0, 255, 255], 'persistent Canvas draw sampled by shader');
    pixel(filtered, 20, 14, [0, 128, 0, 128], 'premultiplied alpha across the shader boundary');
    pixel(filtered, 4, 18, [255, 0, 0, 255], 'new Canvas draw sampled by shader');
    checkCanvasOperations(createCanvas,canvasImageDecoder(device,lifetime,GraphiteCanvas));
    const validation = await device.popErrorScope();
    if (validation || failures.length) {
      throw new Error(failures.concat(validation?.message ?? []).join('\n'));
    }
    if (finalReadbacks !== 2) throw new Error('Unexpected CPU readback count');
  } finally {
    lifetime.dispose();
    output.destroy();
    device.destroy();
  }
}

verify().then(() => {
  globalThis.result = JSON.stringify({
    canvasOnly: 'pass',
    canvasToWebGPU: 'pass',
    persistentSurface: 'pass',
    premultipliedAlpha: 'pass',
    transformedPathAndClip: 'pass',
    pathsStrokesPaintImagesPixelsAndText: 'pass',
    finalReadbacks,
  });
}, error => {
  globalThis.failure = String(error.stack ?? error);
}).finally(() => {
  globalThis.done = true;
});
