// Exercise early removal and cached Canvas references while the GPU is busy.
let dst;
async function setup(p, host) {
  dst = host.device.createTexture({
    size: [128, 128],
    format: 'rgba8unorm',
    usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT,
  });
  const font = await p.loadFont('fonts/Inter-Regular.ttf');
  const layer = p.createGraphics(100, 90);
  layer.textFont(font, 14);
  layer.drawingContext.clearRect(0, 0, 100, 90);
  layer.noStroke();
  layer.fill('white');
  layer.textAlign(p.CENTER, p.TOP);
  layer.textLeading(20);
  layer.text('alpha beta gamma', 0, 0, 60, 80);
  if (!(layer.textWidth('alpha') > 10 && font.textBounds('alpha', 0, 0, 14).w > 0))
    throw Error(JSON.stringify([layer.textWidth('alpha'), font.textBounds('alpha', 0, 0, 14)]));
  layer.loadPixels();
  function visible(y) {
    return layer.pixels.subarray(y * 400, (y + 19) * 400).some((v, i) => i % 4 === 3 && v > 0);
  }
  if (!visible(0) || !visible(20)) throw Error('Expected multiple lines of text');
  layer.remove();
  if (p.createMatrix(3).matrix[4] !== 1) throw Error('Matrix');
  const list = [1, 2];
  p.append(list, 3);
  if (list.length !== 3 || p.hex(255, 2) !== 'FF' || p.nf(7, 2) !== '07' || !(p.millis() >= 0))
    throw Error('utilities');
}
function draw(p) {
  p.background(0);
  p.push();
  p.translate(9, 11);
  p.scale(3);
  const v = p.screenToWorld(p.worldToScreen(7, 4));
  if (Math.abs(v.x - 7) + Math.abs(v.y - 4) > 0.001) throw Error('transform');
  p.pop();
  const a = p.createGraphics(48, 48);
  a.background('red');
  const c = a.drawingContext;
  c.save();
  c.fillStyle = 'blue';
  c.fillRect(0, 0, 24, 48);
  c.restore();
  a.noStroke();
  a.fill('lime');
  a.rect(0, 0, 12, 48);
  a.resize(64 + 2 * (p.frameCount % 5), 0);
  p.device.queue.copyExternalImageToTexture({ source: a.canvas }, { texture: dst }, [64, 64]);
  p.image(a, 0, 0);
  a.remove();
  p.drawingContext.drawImage(dst, 120, 0);
  if (p.get(4, 4)[1] !== 255 || p.get(142, 4)[2] !== 255 || p.get(170, 4)[0] !== 255)
    throw Error('layer ordering');
}
