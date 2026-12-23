import { defineFxEditor } from "../kit/fx-editor.js";
import { DEF, PRESETS } from "./def.js";

export const registerCloudReverbEditor = () => defineFxEditor("cloud-reverb-editor", {
  DEF, PRESETS, width: 900, maxWidth: 1000, accent: "#B7A5F0",
  style: `
.idle { opacity: 0.35; }
.panel > .body { justify-content: space-evenly; }
.panel > .heading { height: 17px; }
.main .label { color: #DCDCDC; }
.pair { background: #242424; border-radius: 3px; padding: 5px 2px; }
.pair .lamp { align-self: center; }
.pair .stack { gap: 4px; }`,
  layout: (ui) => {
    const big = (key, label) => ui.knob(key, { size: 38, label });
    /** Dims what a switched-off part would do. */
    const when = (key, node) => {
      ui.follow((v) => v[key], (on) => node.classList.toggle("idle", !on));
      return node;
    };
    const lamp = (key, label = "On") => ui.toggle(key, { label });
    const group = (key, ...knobs) => when(key, ui.row(...knobs, { style: "gap:0;flex:1;justify-content:space-evenly" }));
    /** A lamp over the knobs it switches. */
    const pair = (key, label, ...knobs) => {
      const node = ui.column(lamp(key, label), group(key, ...knobs));
      node.classList.add("pair");
      return node;
    };
    const main = ui.row(
      ui.panel("Space", ...["preDelay", "size", "decay", "lateFeedback", "lineModDepth", "lineModRate"].map((key) => big(key)), { grow: 6 }),
      ui.panel("Mix", ...["width", "dry", "early", "late"].map((key) => big(key)), { grow: 4 }),
    );
    main.classList.add("main");
    return [
      main,
      ui.row(picture(ui)),
      ui.row(
        ui.panel("Input", ui.knob("inputMix"), pair("lowCutOn", "Low cut", ui.knob("lowCut", { label: "Below" })), pair("highCutOn", "High cut", ui.knob("highCut", { label: "Above" })), { grow: 2 }),
        ui.panel("Taps", group("tapOn", ui.knob("tapCount"), ui.knob("tapLength"), ui.knob("tapDecay"), ui.knob("seedTap")), { grow: 4, head: lamp("tapOn") }),
        ui.panel("Early diffusion", group("earlyOn", ...["earlyStages", "earlyDelay", "earlyFeedback", "earlyModDepth", "earlyModRate", "seedEarly"].map((key) => ui.knob(key))), { grow: 6, head: lamp("earlyOn") }),
      ),
      ui.row(
        ui.panel("Late lines", ui.knob("lines"), ui.knob("seedLines"), ui.segments("lateMode", { label: "Heard", vertical: true }), { grow: 2 }),
        ui.panel("Late diffusion", group("lateDiffOn", ...["lateStages", "lateDelay", "lateModDepth", "lateModRate", "seedLate"].map((key) => ui.knob(key))), { grow: 5, head: ui.row(lamp("lateDiffOn"), lamp("interpolate", "Smooth"), { style: "gap:4px" }) }),
        ui.panel("Each trip round", pair("lowShelfOn", "Low shelf", ui.knob("lowFreq", { label: "Below" }), ui.knob("lowGain", { label: "Gain" })),
          pair("highShelfOn", "High shelf", ui.knob("highFreq", { label: "Above" }), ui.knob("highGain", { label: "Gain" })), pair("dampOn", "Damping", ui.knob("damp", { label: "Above" })), { grow: 4 }),
      ),
    ];
  },
});

/** The reverb's random series, as in the C++. */
function series(seed, cross, count) {
  let [a, b] = [seed >>> 0, ~seed >>> 0];
  return Array.from({ length: count }, () => {
    a = (Math.imul(22695477, a) + 1) >>> 0;
    b = (Math.imul(22695477, b) + 1) >>> 0;
    return (a * (1 - cross) + b * cross) / 2 ** 32;
  });
}

const gainOf = (db) => (db <= -30 ? 0 : 10 ** (db / 20));

/** What one click would give: taps and first late echoes, then the tail; left above the line and right below. */
const picture = (ui) => ui.canvas({
  height: 84,
  title: "one click through the reverb, left above and right below: the dry sound, the taps, each late line's first echo, and the tail falling 60 dB (early times are stretched)",
  draw: (c, { width, height, values: v, accent }) => {
    const middle = (height - 11) / 2;
    const pre = v.preDelay / 1000;
    const latest = pre + (v.tapOn ? v.tapLength / 1000 : 0);
    const span = Math.max(0.5, latest * 1.2, pre + v.decay * 1.05);
    const x = (t) => 6 + (width - 12) * Math.sqrt(Math.min(1, t / span));
    // 60 dB from the middle to the edge.
    const reach = (gain) => (middle - 2) * Math.max(0, 1 + (20 * Math.log10(gain + 1e-9)) / 60);

    c.font = "9px system-ui, sans-serif";
    c.textAlign = "center";
    let labelled = 0;
    for (const t of [0.01, 0.05, 0.2, 0.5, 1, 2, 5, 10, 20, 40]) {
      if (t > span * 0.95) break;
      if (x(t) < (labelled ? labelled + 44 : 24)) continue;
      labelled = x(t);
      c.fillStyle = "#262626";
      c.fillRect(x(t), 0, 1, height - 11);
      c.fillStyle = "#6A6A6A";
      c.fillText(t < 1 ? `${t * 1000} ms` : `${t} s`, x(t), height - 2);
    }

    const late = gainOf(v.late);
    const early = gainOf(v.early);
    const start = pre + v.size / 2000;
    [1, 0].forEach((right) => {
      const cross = right ? 0.5 * (1 - v.width) : 1 - 0.5 * (1 - v.width);
      const side = right ? 1 : -1;
      const bar = (t, gain, w) => {
        const h = reach(gain);
        if (h > 0) c.fillRect(x(t) - w / 2, right ? middle : middle - h, w, h);
      };
      // The tail.
      if (late > 0) {
        c.beginPath();
        c.moveTo(x(start), middle);
        for (let i = 0; i <= 60; i += 1) {
          const t = start + (Math.max(0.01, v.decay) * i) / 60;
          c.lineTo(x(t), middle + side * reach(late * 10 ** ((-3 * i) / 60)));
        }
        c.lineTo(x(start + v.decay), middle);
        c.fillStyle = `${accent}2E`;
        c.fill();
        const seeds = series(v.seedLines, cross, 36);
        c.fillStyle = accent;
        for (let i = 0; i < v.lines; i += 1) bar(pre + ((0.5 + seeds[24 + i]) * v.size) / 1000, late, 1.5);
      }
      // The taps, louder than they are when Early is off, as they still feed the lines.
      const r = series(v.seedTap, cross, 3 * v.tapCount);
      const total = (3 / Math.sqrt(1 + v.tapCount)) * (1 + 2 * v.tapDecay);
      c.fillStyle = early > 0 ? "#E8E2D0" : "#5C5C5C";
      if (!v.tapOn) bar(pre, early || 0.03, 1.5);
      else for (let i = 0; i < v.tapCount; i += 1) {
        const at = (i + r[3 * i + 2]) / v.tapCount;
        const level = 10 ** (r[3 * i + 1] - 1) * (Math.exp(-3.3 * at) * v.tapDecay + 1 - v.tapDecay) * total;
        bar(pre + (at * v.tapLength) / 1000, level * (early || 0.03), 1);
      }
      c.fillStyle = "#8A8A8A";
      bar(0, gainOf(v.dry), 3);
    });
    c.fillStyle = "#3A3A3A";
    c.fillRect(0, middle, width, 1);
  },
});
