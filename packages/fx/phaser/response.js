const RATE = 48000;

/** Gain in dB at a frequency for quiet sounds, with the light at `light` (-1 to 1); from FBSection.h and PhaseSection.h. */
export function response(v, channel, light) {
  const r = 100000 * ((20.1 - 20 * light) / 0.1) ** -0.75;
  const amount = Math.abs(v.modulation) * (v.stereo || channel === (v.modulation >= 0 ? 1 : 0) ? 1 : 0);
  const whole = Math.floor(v.stages);
  const part = v.stages - whole;
  const level = v.level ? 1 - v.feedback : 1;
  return (hz) => {
    const w = 2 * RATE * Math.tan((Math.PI * Math.min(hz, 0.499 * RATE)) / RATE);
    // ((RCs)² - 2RCs + 1) / ((1-f)(RCs)² + 2(1+f)RCs + (1-f)) at s = jw
    const [u, f] = [w * r * 15e-9, v.feedback];
    const [nr, ni, dr, di] = [1 - u * u, -2 * u, (1 - f) * (1 - u * u), 2 * (1 + f) * u];
    const size = dr * dr + di * di;
    let [re, im] = [(nr * dr + ni * di) / size, (ni * dr - nr * di) / size];
    // Each stage is (RCs - 1) / (RCs + 1): only a turn.
    const turn = Math.PI - 2 * Math.atan(w * r * 25e-9);
    const [a, b] = [turn * whole, turn * (whole + 1)];
    const pr = 1 - amount + amount * ((1 - part) * Math.cos(a) + part * Math.cos(b));
    const pi = amount * ((1 - part) * Math.sin(a) + part * Math.sin(b));
    [re, im] = [re * pr - im * pi, re * pi + im * pr];
    return 20 * Math.log10(Math.hypot(1 - v.mix + v.mix * level * re, v.mix * level * im) + 1e-6);
  };
}
