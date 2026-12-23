// What the editors of the hall and the room share. The build copies this file
// from ../common into each package.

const RATE = 48000;
const db = (magnitude) => 20 * Math.log10(Math.max(magnitude, 1e-9));

/** A filter's response at a frequency as [real, imaginary]; coefficients as in b0 + b1/z ... over 1 + a1/z ... */
function at(hz, [b0, b1, b2 = 0], [a1, a2 = 0]) {
  const w = (2 * Math.PI * hz) / RATE;
  const [c, s, c2, s2] = [Math.cos(w), Math.sin(w), Math.cos(2 * w), Math.sin(2 * w)];
  const [nr, ni, dr, di] = [b0 + b1 * c + b2 * c2, -b1 * s - b2 * s2, 1 + a1 * c + a2 * c2, -a1 * s - a2 * s2];
  const d = dr * dr + di * di;
  return [(nr * dr + ni * di) / d, (ni * dr - nr * di) / d];
}
const size = ([re, im]) => Math.hypot(re, im);

// First order, in dB.
export const lowPassDb = (hz, cut) => -10 * Math.log10(1 + (Math.tan((Math.PI * Math.min(hz, 23900)) / RATE) / Math.tan((Math.PI * cut) / RATE)) ** 2);
export const highPassDb = (hz, cut) => (cut > 0 ? -10 * Math.log10(1 + (Math.tan((Math.PI * cut) / RATE) / Math.tan((Math.PI * hz) / RATE)) ** 2) : 0);

// freeverb3's second-order filters; `octaves` is their bandwidth.
function alpha(hz, octaves) {
  const w = (2 * Math.PI * hz) / RATE;
  return [Math.cos(w), Math.sin(w) * Math.sinh(((Math.LN2 / 2) * octaves * w) / Math.sin(w))];
}
export function lowPass2(hz, cut, octaves) {
  const [c, a] = alpha(cut, octaves);
  return at(hz, [(1 - c) / 2 / (1 + a), (1 - c) / (1 + a), (1 - c) / 2 / (1 + a)], [(-2 * c) / (1 + a), (1 - a) / (1 + a)]);
}
export function allPass2(hz, centre, octaves) {
  const [c, a] = alpha(centre, octaves);
  return at(hz, [(1 - a) / (1 + a), (-2 * c) / (1 + a), 1], [(-2 * c) / (1 + a), (1 - a) / (1 + a)]);
}
export const magnitudeDb = (response) => db(size(response));

/** A shelf's gain in dB: `gain` below `cut`, or above it with `high`. */
export function shelfDb(hz, cut, gain, high = false) {
  const A = 10 ** (gain / 40);
  const x = Math.tan((Math.PI * Math.min(hz, 23900)) / RATE) / Math.tan((Math.PI * cut) / RATE);
  const r = high ? 1 / x : x;
  // The analogue shelf of slope 1: A (s² + √A·√2 s + A) / (A s² + √A·√2 s + 1).
  const k = 2 * A;
  return db(A * Math.sqrt(((A - r * r) ** 2 + k * r * r) / ((1 - A * r * r) ** 2 + k * r * r)));
}

const LEVELS = [[20, "88"], [40, "44"], [60, "22"]];
const SCALES = [0.25, 0.5, 1, 2, 4, 8, 16, 32];

/**
 * How long the tail takes, at each frequency, to fall by 20, 40 and 60 dB:
 * `time(hz, values)` is its decay (60 dB) in seconds, `cut(hz, values)` what the
 * filters take from it at the start, in dB (0 or less).
 */
export const decayPicture = (ui, { time, cut, height = 128 }) => ui.canvas({
  height,
  title: "how long the tail takes to fall by 20, 40 and 60 dB at each frequency",
  draw: (c, { width: w, height: h, values, accent }) => {
    const [left, foot, top] = [30, 14, 6];
    const [wide, tall] = [w - left - 4, h - foot - top];
    const points = [];
    for (let x = 0; x <= wide; x += 2) {
      const hz = 30 * (16000 / 30) ** (x / wide);
      points.push([left + x, time(hz, values), cut(hz, values)]);
    }
    const longest = Math.max(...points.map(([, t, g]) => t * (1 + g / 60)));
    const scale = SCALES.find((s) => s >= longest) ?? SCALES.at(-1);
    const y = (seconds) => top + tall * (1 - Math.min(1, Math.max(0, seconds / scale)));

    c.font = '9px "Fira Sans", "Inter", system-ui, sans-serif';
    c.fillStyle = "#8A8A8A";
    c.strokeStyle = "#2E2E2E";
    c.beginPath();
    c.textAlign = "right";
    c.textBaseline = "middle";
    for (const part of [0, 0.5, 1]) {
      c.moveTo(left, y(part * scale));
      c.lineTo(left + wide, y(part * scale));
      c.fillText(`${part * scale}${part ? " s" : ""}`, left - 4, y(part * scale));
    }
    c.textAlign = "center";
    for (const [hz, name] of [[100, "100"], [1000, "1k"], [10000, "10k"]]) {
      const x = left + (wide * Math.log(hz / 30)) / Math.log(16000 / 30);
      c.moveTo(x, top);
      c.lineTo(x, top + tall);
      c.fillText(name, x, h - 6);
    }
    c.stroke();

    for (const [level, strength] of LEVELS.toReversed()) {
      c.beginPath();
      for (const [x, t, g] of points) c.lineTo(x, y((t * (level + g)) / 60));
      c.strokeStyle = level === 60 ? accent : `${accent}88`;
      c.lineWidth = level === 60 ? 1.5 : 1;
      c.stroke();
      c.lineTo(left + wide, y(0));
      c.lineTo(left, y(0));
      c.fillStyle = `${accent}${strength}`;
      c.fill();
    }
    // Which line is which, where there is room under it.
    c.textAlign = "left";
    c.fillStyle = "#DCDCDC";
    const [, t, g] = points[4];
    for (const [level] of LEVELS) {
      const [line, below] = [y((t * (level + g)) / 60), y((t * (level - 20 + g)) / 60)];
      if (below - line > 12) c.fillText(`−${level} dB`, left + 5, line + 7);
    }
  },
});

/** Spreads the controls over their panels. */
export const reverbStyle = ".panel > .body { justify-content: space-around; }";

/** The levels on the left; beside them `first`, a row of panels, over the decay. */
export const reverbLayout = (ui, { first, lows, highs, picture }) => ui.row(
  ui.panel("Levels", ...["dry", "early", "earlySend", "late"].map((key) => ui.fader(key, { height: 176 }))),
  ui.column(
    ui.row(...first),
    ui.panel("Decay",
      ui.knob("decay", { size: 44 }),
      ui.column(...lows.map((key) => ui.knob(key))),
      picture,
      ui.column(...highs.map((key) => ui.knob(key))), { grow: 1 }),
    { style: "flex:1;gap:4px" }),
);

export const spacePanel = (ui) => ui.panel("Space", ui.knob("size"), ui.knob("predelay"), ui.knob("width"), ui.knob("diffuse"), { grow: 1 });
