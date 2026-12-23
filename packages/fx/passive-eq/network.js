// The circuit of passive_eq.cpp, solved at one frequency.
const LOW = [2.2e-6, 1.1e-6, 560e-9, 330e-9];
const PEAK = [3000, 4000, 5000, 8000, 10000, 12000, 16000];
const CUT = [270e-9, 135e-9, 68e-9];

const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const div = (a, b) => {
  const size = b[0] * b[0] + b[1] * b[1];
  return [(a[0] * b[0] + a[1] * b[1]) / size, (a[1] * b[0] - a[0] * b[1]) / size];
};
const parallel = (a, b) => div(mul(a, b), add(a, b));

/** Gain in dB at `hz`, output knob included, as the effect has it at `rate` (it runs at twice that). */
export function gainAt(hz, v, rate = 48000) {
  const pot = (x) => Math.min(1 - 1e-5, Math.max(1e-5, x / 10));
  const w = 4 * rate * Math.tan((Math.PI * hz) / (2 * rate));
  const capacitor = (farads) => [0, -1 / (w * farads)];
  const peak = 1 / (Math.sqrt(12e6) * 2 * Math.PI * PEAK[v.hiFreq]);

  const lowBoost = parallel([8200 * pot(v.loBoost), 0], capacitor(LOW[v.loFreq]));
  const lowCut = parallel([110e3 * pot(v.loCut), 0], capacitor(LOW[v.loFreq] / 30));
  const load = add(lowCut, [11e3, 0]);
  const highCut = add([1000 * (1 - pot(v.hiCut)), 0], parallel([1000 * pot(v.hiCut), 0], capacitor(CUT[v.hiCutFreq])));
  const middle = parallel(highCut, load);
  const resonance = add([3900 * pot(v.hiWidth) + 390, w * 12e6 * peak], capacitor(peak));
  const highBoost = add([12e3 * (1 - pot(v.hiBoost)), 0], parallel(resonance, [12e3 * pot(v.hiBoost), 0]));

  const all = add(add(highBoost, middle), lowBoost);
  const out = div(add(lowBoost, div(mul(middle, [10e3, 0]), load)), all);
  return 20 * Math.log10(15.4882 * Math.hypot(...out)) + v.output;
}
