let shared, layer, cached;
async function setup(p, h) {
  shared = h.device;
  const adapter = await navigator.gpu.requestAdapter();
  if ((await adapter.requestDevice()) !== shared || p.device !== shared)
    throw Error('Expected shared GPUDevice');
  let rejected = false;
  try {
    await adapter.requestDevice({ requiredLimits: { maxTextureDimension2D: 2 ** 30 } });
  } catch {
    rejected = true;
  }
  if (!rejected) throw Error('Unsupported limit accepted');
  layer = p.createGraphics(64, 64);
  layer.background(30, 50, 80);
  cached = layer.drawingContext;
  if (cached.canvas !== layer.canvas || layer.canvas.getContext('2d') !== cached)
    throw Error('canvas identity');
  const name = await layer.loadFont('fonts/Inter-Regular.ttf', 'Local');
  layer.textFont(name, 18);
  layer.text('Local', 4, 20);
  const image = await p.loadImage('sample.png');
  if (image.get(0, 0)[0] !== 255) throw Error('decoded image');
  image.remove();
}
async function draw(p) {
  await Promise.resolve();
  if (p.deltaTime < 16 || p.frameCount < 1) throw Error('clock');
  p.background('blue');
  cached.fillStyle = 'red';
  cached.fillRect(0, 0, 32, 32);
  p.image(layer, 0, 0);
  if (p.get(16, 16)[0] !== 255) throw Error('lost layer');
  p.loadPixels();
  p.set(30, 30, [5, 200, 6, 255]);
  p.updatePixels();
  if (p.get(30, 30)[1] !== 200) throw Error('set');
  const cropped = p.get(0, 0, 32, 32);
  p.image(cropped, 80, 0);
  cropped.remove();
  if (p.get(110, 30)[1] !== 200) throw Error('region');
  const dst = shared.createTexture({
    size: [320, 180],
    format: 'rgba8unorm',
    usage:
      GPUTextureUsage.COPY_DST |
      GPUTextureUsage.COPY_SRC |
      GPUTextureUsage.TEXTURE_BINDING |
      GPUTextureUsage.RENDER_ATTACHMENT,
  });
  const encoder = shared.createCommandEncoder();
  encoder.copyTextureToTexture({ texture: p.flush() }, { texture: dst }, [320, 180]);
  shared.queue.submit([encoder.finish()]);
  shared.queue.copyExternalImageToTexture({ source: p.canvas, flipY: true }, { texture: dst }, [320, 180]);
  p.drawingContext.drawImage(dst, 0, 0);
  if (p.get(16, 163)[0] !== 255) throw Error('vertical flip');
  dst.destroy();

  const source = p.createGraphics(8, 8);
  const src = source.drawingContext;
  src.fillStyle = 'red';
  src.fillRect(0, 0, 8, 8);
  p.image(source, 0, 0);
  src.fillStyle = 'blue';
  src.fillRect(0, 0, 8, 8);
  p.image(source, 8, 0);
  source.remove();
  if (p.get(4, 4)[0] !== 255 || p.get(12, 4)[2] !== 255) throw Error('canvas sprite ordering');

  // A later repaint must not change sprites already drawn from a mutable source.
  const tile = p.createGraphics(8, 8);
  tile.background(255);
  p.tint(255, 0, 0);
  for (let i = 0; i < 16; ++i) p.image(tile, i * 8, 0);
  p.noTint();
  tile.background(0, 255, 0);
  p.image(tile, 0, 8);
  tile.remove();
  if (p.get(4, 4).join() !== '255,0,0,255' || p.get(4, 12).join() !== '0,255,0,255')
    throw Error('tint or mutable layer ordering');
  await shared.queue.onSubmittedWorkDone();
}
