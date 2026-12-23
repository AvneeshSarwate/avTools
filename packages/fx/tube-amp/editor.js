import { defineFxEditor, el } from "../kit/fx-editor.js";
import { CABINET_CURVES, PRESENCE, STACK_PARTS } from "./curves.js";
import { DEF, METERS, PRESETS } from "./def.js";

export const registerTubeAmpEditor = () => defineFxEditor("tube-amp-editor", {
  DEF, PRESETS, METERS, width: 760, maxWidth: 900, accent: "#E8963C",
  style: `
    .spread > .body { justify-content: space-between; }
    .levels { display: flex; flex-direction: column; align-items: center; gap: 2px; }
  `,
  layout: (ui) => [
    // Nothing heard yet: 0 would be a full bar.
    void ui.meters.fill(-100),
    ui.row(
      spread(ui.panel("Amp",
        ui.column(ui.menu("amp", { label: null, width: 170 }), ui.row(ui.toggle("deep"), ui.toggle("mono"))),
        ui.knob("input"), ui.knob("pre", { size: 36 }), ui.knob("drive", { size: 36 }), ui.knob("bands"), ui.knob("gain", { size: 36 }),
        { grow: 1 })),
      ui.panel("Level", levels(ui, "in", "In"), levels(ui, "out", "Out"), ui.knob("output", { size: 36 })),
    ),
    ui.row(
      ui.panel("Tone",
        ui.column(
          ui.menu("stack", { width: 170 }),
          ui.row(ui.knob("bass", { size: 28 }), ui.knob("middle", { size: 28 }), ui.knob("treble", { size: 28 }), ui.knob("presence", { size: 28 })))),
      ui.panel("Cabinet", response(ui), { grow: 1, head: ui.menu("cabinet", { label: null, width: 140 }) }),
    ),
  ].slice(1),
});

const spread = (panel) => {
  panel.classList.add("spread");
  return panel;
};

const levels = (ui, name, label) => el("div.levels", {}, el("span.label", { textContent: label }), ui.meter([name], { height: 52, min: -42 }));

const taper = (bass) => Math.exp((bass - 1) * 3.4);

/** Power through a passive stack at `hz`, from its parts (tonestack.dsp). */
function passive([R1, R2, R3, R4, C1, C2, C3], t, m, l, hz) {
  const w = 2 * Math.PI * hz;
  const C = C1 * C2 * C3;
  const b1 = t * C1 * R1 + m * C3 * R3 + l * (C1 + C2) * R2 + (C1 + C2) * R3;
  const b2 = t * (C2 + C3) * C1 * R1 * R4 - m * m * (C1 + C2) * C3 * R3 * R3 + m * C3 * R3 * (C1 * R1 + (C1 + C2) * R3)
    + l * C1 * R2 * (C2 * R1 + (C2 + C3) * R4) + l * m * (C1 + C2) * C3 * R2 * R3 + C1 * R3 * (C2 * R1 + (C2 + C3) * R4);
  const b3 = C * (l * m * R2 * R3 * (R1 + R4) + (m - m * m) * R3 * R3 * (R1 + R4) + t * (1 - m) * R1 * R3 * R4 + t * l * R1 * R2 * R4);
  const a1 = C1 * R1 + (C1 + C2) * R3 + (C2 + C3) * R4 + m * C3 * R3 + l * (C1 + C2) * R2;
  const a2 = m * C3 * R3 * (C1 * R1 - C2 * R4 + (C1 + C2) * R3) + l * m * (C1 + C2) * C3 * R2 * R3 - m * m * (C1 + C2) * C3 * R3 * R3
    + l * R2 * (C1 * C2 * (R1 + R4) + (C1 + C2) * C3 * R4) + (C1 * C2 + C1 * C3) * R1 * R4 + (C1 * C2 + C1 * C3 + C2 * C3) * R3 * R4 + C1 * C2 * R1 * R3;
  const a3 = C * (l * m * R2 * R3 * (R1 + R4) + (m - m * m) * R3 * R3 * (R1 + R4) - m * R1 * R3 * R4 + l * R1 * R2 * R4 + R1 * R3 * R4);
  return ((b2 * w * w) ** 2 + (b1 * w - b3 * w ** 3) ** 2) / ((1 - a2 * w * w) ** 2 + (a1 * w - a3 * w ** 3) ** 2);
}

/** dB of a shelf of tone.dsp, without the warp near half the sample rate. */
function shelf(high, corner, dB, hz) {
  const A = 10 ** (dB / 40);
  const x = high ? corner / hz : hz / corner;
  const k = (p, q, u) => (p - q * u * u) ** 2 + 2 * A * u * u;
  return 10 * Math.log10((A * A * k(A, 1, x)) / k(1, A, x));
}

const makeup = STACK_PARTS.map((parts) => {
  let power = 0;
  for (let i = 0; i < 48; i += 1) power += passive(parts, 0.5, 0.5, taper(0.5), 100 * 50 ** ((i + 0.5) / 48));
  return power / 48;
});

function stackAt(v, hz) {
  if (v.stack === 0) return 0;
  const l = taper(v.bass);
  if (v.stack > 1) return 10 * Math.log10(passive(STACK_PARTS[v.stack - 2], v.treble, v.middle, l, hz) / makeup[v.stack - 2] + 1e-6);
  const [low, middle, high] = [20 * (l - 0.5), 10 * (v.middle - 0.5), 20 * (v.treble - 0.5)];
  return shelf(false, 600, low - middle, hz) + shelf(false, 2400, middle, hz) + shelf(true, 600, middle, hz) + shelf(true, 2400, high - middle, hz);
}

/** What comes after the tubes does to the spectrum: all of it, and the cabinet alone. */
const response = (ui) => ui.canvas({
  height: 100,
  title: "gain over frequency after the tubes: tone stack, presence and cabinet together; behind it the cabinet alone",
  draw: (c, { width, height, values: v, accent }) => {
    const [top, bottom] = [18, -36];
    const y = (db) => (height * (top - Math.max(bottom, Math.min(top, db)))) / (top - bottom);
    c.strokeStyle = "#2E2E2E";
    c.fillStyle = "#6A6A6A";
    c.font = "9px sans-serif";
    c.beginPath();
    for (const [hz, name] of [[100, "100"], [1000, "1k"], [10000, "10k"]]) {
      const x = (width * Math.log10(hz / 20)) / 3;
      c.moveTo(x, 0);
      c.lineTo(x, height);
      c.fillText(name, x + 3, height - 4);
    }
    c.moveTo(0, y(0));
    c.lineTo(width, y(0));
    c.stroke();
    const cabinet = v.cabinet ? CABINET_CURVES[v.cabinet - 1] : null;
    const p = v.presence / 10;
    const t = Math.min(2 * p, 1);
    const mix = t * t * (3 - 2 * t);
    const [dry, wet] = [Math.cos((Math.PI / 2) * mix), Math.sin((Math.PI / 2) * mix) * 5 * p * 10 ** (-0.5 * p)];
    const line = (gain, colour) => {
      c.beginPath();
      PRESENCE.forEach((_, i) => c.lineTo((width * i) / (PRESENCE.length - 1), y(gain(i))));
      c.strokeStyle = colour;
      c.lineWidth = 1.5;
      c.stroke();
      c.lineWidth = 1;
    };
    if (cabinet) line((i) => cabinet[i], "#5A5A5A");
    line((i) => {
      const [re, im] = PRESENCE[i];
      return (cabinet?.[i] ?? 0) + stackAt(v, 20 * 1000 ** (i / (PRESENCE.length - 1))) + 20 * Math.log10(Math.hypot(dry + wet * re, wet * im) + 1e-6);
    }, accent);
  },
});
