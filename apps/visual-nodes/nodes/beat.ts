// A clock in musical time, kept by the timing library: a counter that steps
// on each beat and an envelope that jumps to 1 on the beat and falls away.
import { defineScript, p } from "@vn/script";

export default defineScript({
  summary: "Beat counter, step within the bar, and a decaying pulse on each beat.",
  channels: { count: 0, step: 0, pulse: 0 },
  params: {
    bpm: p.float(120, { min: 20, max: 300 }),
    steps: p.int(4, { min: 1, max: 16 }),
    decay: p.float(4, { min: 0.1, max: 20 }),
  },
  setup({ ch, params, launch }) {
    launch(async (ctx) => {
      while (true) {
        ctx.setBpm(params.bpm);
        await ctx.wait(1);
        ch.count += 1;
        ch.step = ch.count % params.steps;
        ch.pulse = 1;
      }
    });
    return ({ dt }) => {
      ch.pulse *= Math.exp(-params.decay * dt);
    };
  },
});
