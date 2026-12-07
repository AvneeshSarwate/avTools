// A clock in musical time, kept by the timing library: a counter that steps
// on each beat and an envelope that rises to 1 on the beat and falls away.
import { defineScript, p } from "@vn/script";

export default defineScript({
  summary: "Beat counter, step within the bar, and a pulse on each beat with attack and decay.",
  channels: { count: 0, step: 0, pulse: 0 },
  params: {
    bpm: p.float(120, { min: 20, max: 300 }),
    steps: p.int(4, { min: 1, max: 16 }),
    /** Seconds the pulse takes to reach 1 after a beat; 0 jumps there. */
    attack: p.float(0, { min: 0, max: 1 }),
    decay: p.float(4, { min: 0.1, max: 20 }),
  },
  setup({ ch, params, launch }) {
    // Seconds since the last beat, and the pulse's level when it landed.
    let age = Infinity;
    let from = 0;
    launch(async (ctx) => {
      while (true) {
        ctx.setBpm(params.bpm);
        await ctx.wait(1);
        ch.count += 1;
        ch.step = ch.count % params.steps;
        from = ch.pulse;
        age = 0;
      }
    });
    return ({ dt }) => {
      age += dt;
      // Rise from wherever the last pulse had fallen to, so a fast beat never dips first.
      if (age < params.attack) ch.pulse = from + (1 - from) * (age / params.attack);
      else ch.pulse = Math.exp(-params.decay * (age - params.attack));
    };
  },
});
