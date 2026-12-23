import { defineFxEditor, el } from "../kit/fx-editor.js";
import { DEF, METERS, PRESETS } from "./def.js";

const BIG = { size: 38 };

export const registerTapeEditor = () => defineFxEditor("tape-editor", {
  DEF, METERS, PRESETS, width: 940, maxWidth: 990, accent: "#E8A33D",
  layout: (ui) => (ui.meters.fill(-100, 0, 4), [
    ui.row(
      ui.panel("Input", ui.knob("inGain", { ...BIG, label: "Level" }), ui.meter(["inL", "inR"], { height: 62 })),
      section(ui, "Input filters", "filtersOn", ui.knob("lowCut"), ui.knob("highCut"), ui.toggle("cutMakeup")),
      ui.panel("Tracks", ui.toggle("midSide"), ui.knob("balance"), ui.toggle("balanceMakeup")),
      section(ui, "Tone", "toneOn", ui.knob("bass"), ui.knob("treble"), ui.knob("toneFreq")),
      section(ui, "Compression", "compOn", ui.knob("compAmount"), ui.knob("compAttack"), ui.knob("compRelease"),
        ui.meter("boost", { min: 0, max: 9, height: 62 }), { grow: 1 }),
    ),
    ui.row(
      section(ui, "Tape", "tapeOn", loop(ui), ui.knob("drive", BIG), ui.knob("saturation", BIG), ui.knob("bias", BIG),
        ui.column(over(ui, "Solver", "mode"), over(ui, "Oversampling", "oversampling"), { style: "gap:10px" }), { grow: 1 }),
      section(ui, "Chew", "chewOn", ui.knob("chewDepth"), ui.knob("chewFreq"), ui.knob("chewVar")),
      section(ui, "Degrade", "degradeOn", ui.knob("degradeDepth"), ui.knob("degradeAmount"), ui.knob("degradeVar"), ui.knob("degradeEnv"), ui.toggle("degradeTenth")),
    ),
    ui.row(
      section(ui, "Wow and flutter", "wobbleOn",
        ui.column(
          ui.row(
            ui.knob("wowDepth", { label: "Wow" }), ui.knob("wowRate"), ui.knob("wowVar"), ui.knob("wowDrift"),
            ui.knob("flutterDepth", { label: "Flutter" }), ui.knob("flutterRate"), { style: "justify-content:space-between" }),
          trace(ui), { style: "flex:1;align-items:stretch" }), { grow: 1 }),
      section(ui, "Loss", "lossOn",
        ui.column(ui.row(ui.knob("speed"), ui.knob("spacing"), ui.knob("thickness"), ui.knob("gap"), ui.knob("azimuth")), speeds(ui)),
        ui.response({ gain: loss, min: -36, max: 9, height: 96, width: 126 })),
      ui.panel("Output", ui.knob("mix"), ui.knob("outGain", { ...BIG, label: "Level" }), ui.meter(["outL", "outR"], { height: 62 })),
    ),
  ]),
  style: `
    .power { display: flex; align-items: center; gap: 6px; padding: 0; background: none; font-weight: 700; letter-spacing: 0.04em; }
    .power i { width: 8px; height: 8px; border-radius: 50%; background: #4A4A4A; }
    .power:hover i { background: #6A6A6A; }
    .power.lit i { background: var(--accent); }
    .panel.off > .body { opacity: 0.38; }
    .panel .row { gap: 0; }
    .speeds { display: flex; gap: 2px; align-items: center; }
    .lamp { padding: 2px 6px; }
  `,
});

/** A panel with a switch for its title. */
function section(ui, title, key, ...children) {
  const node = ui.panel(null, ...children);
  const power = ui.toggle(key, { label: "" });
  power.className = "power";
  power.append(el("i"), title);
  ui.follow((v) => v[key] >= 0.5, (on) => node.classList.toggle("off", !on));
  node.prepend(el("div.heading", {}, power));
  return node;
}

/** A menu with its label above. */
const over = (ui, name, key) => el("div", {}, el("div.label", { textContent: name }), ui.menu(key, { label: null, width: 72 }));

/** The usual tape speeds. */
const speeds = (ui) => el("div.speeds", {}, [3.75, 7.5, 15, 30].map((ips) =>
  ui.button(String(ips), () => ui.set({ speed: ips }), { lit: (v) => Math.abs(v.speed - ips) < 0.01, title: `${ips} inches a second` })), el("span.label", { textContent: "inches a second" }));

/** What the head loses at `hz`, in dB: the curve the filter is made from, and its bump. */
function loss(hz, v) {
  if (v.lossOn < 0.5) return 0;
  const wave = (2 * Math.PI * hz) / (v.speed * 0.0254);
  const [thick, half] = [wave * v.thickness * 1e-6, (wave * v.gap * 1e-6) / 2];
  const lost = Math.exp(-wave * v.spacing * 1e-6) * ((1 - Math.exp(-thick)) / thick) * Math.abs(Math.sin(half) / half);
  const at = Math.max(2, (v.speed * 0.0254) / (v.gap * 1e-6 * 500));
  const A = Math.sqrt(Math.max(1.5 * (1 - Math.abs(at - 100) / 1000), 1));
  const x = hz / at - at / hz;  // a peak of Q 2
  return 20 * Math.log10(Math.max(1e-6, lost)) + 10 * Math.log10((x * x + (A / 2) ** 2) / (x * x + (1 / A / 2) ** 2));
}

/** What comes out for what goes in: the model itself, run on two turns of a slow sine. */
const loop = (ui) => ui.canvas({
  width: 104,
  height: 84,
  title: "magnetisation against field, for a slow sine at full level times the input level",
  draw: (c, { width: w, height: h, values: v, accent }) => {
    c.strokeStyle = "#2E2E2E";
    c.beginPath();
    c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2);
    c.stroke();
    const Ms = 0.5 + 1.5 * (1 - v.saturation), a = Ms / (0.01 + 6 * v.drive), keep = Math.sqrt(v.bias) - 0.01, nc = 1 - keep;
    const makeup = (1 + 0.6 * (1 - v.bias)) / (0.5 + 1.5 * (1 - v.saturation)), alpha = 1.6e-3;
    const slope = (M, H, way) => {
      const Q = (H + M * alpha) / a, near = Math.abs(Q) < 1e-3, coth = 1 / Math.tanh(Q);
      const diff = Ms * (near ? Q / 3 : coth - 1 / Q) - M, L = near ? 1 / 3 : 1 / Q ** 2 - coth ** 2 + 1;
      const f1 = way * diff > 0 ? (nc * diff) / (nc * way * 0.47875 - alpha * diff) : 0;
      return (f1 + (L * keep * Ms) / a) / (1 - (L * alpha * keep * Ms) / a);
    };
    const level = 10 ** (v.inGain / 20), turn = 400;
    c.beginPath();
    let [M, H] = [0, 0];
    for (let i = 1; i <= 2.25 * turn; i += 1) {
      const next = level * Math.sin((2 * Math.PI * i) / turn), step = next - H, way = Math.sign(step) || 1;
      M += step * slope(M + (step / 2) * slope(M, H, way), H + step / 2, way);
      H = next;
      if (i >= 1.25 * turn) c.lineTo(w / 2 + (H / level) * (w / 2 - 6), h / 2 - (M * makeup) / 1.6 * (h / 2 - 4));
    }
    c.strokeStyle = accent;
    c.lineWidth = 1.5;
    c.stroke();
  },
});

/** The delay of wow and flutter over the last seconds. */
function trace(ui) {
  const past = [];
  let seen;
  const node = ui.canvas({
    height: 34,
    title: "how the delay moves: uphill the pitch falls, downhill it rises",
    draw: (c, { width: w, height: h, meters, accent }) => {
      if (meters !== seen && meters.length) {
        seen = meters;
        const now = meters[METERS.indexOf("delay")];
        if (now > 0) past.push(now);
        else past.length = 0;
        if (past.length > 150) past.shift();
      }
      c.fillStyle = "#9C9C9C";
      c.font = "10px system-ui";
      if (!past.length) return c.fillText("no delay", 6, h / 2 + 3.5);
      const [low, high] = [Math.min(...past), Math.max(...past)];
      const [middle, half] = [(low + high) / 2, Math.max(0.05, (high - low) / 2)];
      c.beginPath();
      past.forEach((v, i) => c.lineTo(w - 4 - (past.length - 1 - i) * ((w - 116) / 149), h / 2 - ((v - middle) / half) * (h / 2 - 5)));
      c.strokeStyle = accent;
      c.lineWidth = 1.5;
      c.stroke();
      c.fillText(`${middle.toFixed(1)} ms ± ${((high - low) / 2).toFixed(2)}`, 6, h / 2 + 3.5);
    },
  });
  node.style.cssText = "height:34px;width:100%";
  return node;
}
