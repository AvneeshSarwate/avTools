// Low-frequency oscillators: the same phase as four shapes, each 0..1.
import { defineScript, p } from "@vn/script";

export default defineScript({
  summary: "Sine, triangle, ramp and square at one rate, each 0..1.",
  channels: { sine: 0, tri: 0, ramp: 0, square: 0 },
  params: {
    rate: p.float(0.25, { min: 0, max: 8 }),
    phase: p.float(0, { min: 0, max: 1 }),
  },
  setup({ ch, params }) {
    let turns = 0;
    return ({ dt }) => {
      // Accumulated, so changing the rate bends the wave instead of jumping it.
      turns += dt * params.rate;
      const x = (((turns + params.phase) % 1) + 1) % 1;
      ch.ramp = x;
      ch.sine = 0.5 - 0.5 * Math.cos(x * Math.PI * 2);
      ch.tri = 1 - Math.abs(x * 2 - 1);
      ch.square = x < 0.5 ? 1 : 0;
    };
  },
});
