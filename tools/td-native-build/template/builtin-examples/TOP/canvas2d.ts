// TOP • Change Petals on the Controls page to reshape the flower.
import type { CanvasDraw, Setup } from '@avtools/native-webgpu/td-sketch';
import type { Canvas2DSurface } from '@avtools/native-webgpu/td-canvas2d';
import type { ParameterDefinitions } from '@avtools/native-webgpu/td-parameters';

export const parameters = {
  Petals: { type: 'int', default: 12, min: 3, max: 24, clamp: true },
} as const satisfies ParameterDefinitions;

let canvas: Canvas2DSurface;

export const setup: Setup<typeof parameters> = (_p, host) => {
  // TD creates a GPU canvas at the TOP's resolution. Reuse it across frames.
  if (!host.createCanvas2D) throw new Error('This example needs a Canvas2D-enabled TOP.');
  canvas = host.createCanvas2D();
};

export const draw: CanvasDraw<typeof parameters> = (_p, frame) => {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const radius = Math.min(width, height) * 0.4;
  const count = frame.params.Petals;

  ctx.fillStyle = '#11132b';
  ctx.fillRect(0, 0, width, height);

  // Move the origin to the center. TD gives us time in seconds.
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(frame.time * 0.3);

  // Draw the same petal at equal angles. The gradient runs from center to tip.
  const color = ctx.createLinearGradient(0, 0, radius, 0);
  color.addColorStop(0, '#ff507a');
  color.addColorStop(1, '#ffcd74');
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.72;

  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    ctx.ellipse(radius / 2, 0, radius / 2, radius * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate((Math.PI * 2) / count);
  }

  // Restore the original transform and opacity before the next frame.
  ctx.restore();

  // Return the finished texture directly to the TOP.
  return canvas.flush();
};
