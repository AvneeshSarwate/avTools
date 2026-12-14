// TOP • macOS. No inputs or npm packages needed.
import type { Draw, Setup } from '@avtools/native-webgpu/td-sketch';
import type { P5GPU } from '@avtools/native-webgpu/td-p5';

let stamp: P5GPU;

export const setup: Setup = (p) => {
  // TD runs setup once per load or resolution change. Draw this stamp once.
  stamp = p.createGraphics(96, 96);
  stamp.noStroke();
  stamp.fill('coral');
  stamp.circle(48, 48, 84);

  // Canvas2D draws into the same GPU texture as the p5 calls above.
  const ctx = stamp.drawingContext;
  ctx.fillStyle = 'navy';
  ctx.fillRect(24, 40, 48, 16);
};

export const draw: Draw = (p, frame) => {
  p.background(15, 20, 44);
  p.image(stamp, p.width / 2 - 48, p.height / 2 - 48);

  // Use the TD timeline in seconds. The TOP presents the result automatically.
  p.noStroke();
  p.fill('turquoise');
  for (let i = 0; i < 24; i++) {
    const angle = frame.time + i * p.TWO_PI / 24;
    const radius = p.height * 0.32;
    p.circle(p.width / 2 + radius * p.cos(angle), p.height / 2 + radius * p.sin(angle), 12);
  }
};
