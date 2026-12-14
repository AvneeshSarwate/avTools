import type { Draw, CanvasDraw, Setup } from '@avtools/native-webgpu/td-sketch';
import type { P5GPU } from '@avtools/native-webgpu/td-p5';

let layer: P5GPU;
export const setup: Setup = async (p, host) => {
  layer = p.createGraphics(120, 80);
  layer.textFont(await layer.loadFont('local.ttf'));
  layer.image(await p.loadImage('icon.png'), 0, 0);
  host.device.queue.copyExternalImageToTexture(
    { source: layer.canvas },
    { texture: p.outputTexture },
    [120, 80],
  );
};
export const draw: Draw = async (p) => {
  p.angleMode(p.DEGREES);
  const pos = p.createVector(p.random(120), p.noise(p.frameCount) * 80);
  const ink = p.color('red');
  ink.setAlpha(128);
  p.fill(ink);
  p.translate(pos.rotate(45));
  p.clip(() => p.circle(0, 0, 40));
  p.drawingContext.drawImage(layer.canvas, 0, 0);
  p.image(layer.get(0, 0, 20, 20), 5, 5);
  await p.loadPixels();
  p.set(0, 0, p.get(5, 5));
  p.updatePixels();
};
export const output: CanvasDraw = (p) => p.flush();
