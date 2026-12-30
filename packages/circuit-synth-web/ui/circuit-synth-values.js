// Values as text and back, and patches as preset files: what Param::text,
// Param::parse_typed and Preset do in circuit_synth. tests/values.mjs holds
// the two against each other.
import { DEFAULT_CELLS, HEADER, MACROS, MATRIX, PARAMS as BASE, SOURCES, TARGETS } from "./circuit-synth-data.js";

export const cell = (source, target) => MATRIX + source * TARGETS.length + target;

export const isCell = (i) => i >= MATRIX && i < MACROS;

/** Every parameter by id: the controls, the matrix's cells, the macros. */
export const PARAMS = [];
for (const p of BASE) PARAMS[p.id] = p;
SOURCES.forEach((source, s) => TARGETS.forEach((target, t) => {
  const def = DEFAULT_CELLS.find((c) => c[0] === s && c[1] === t)?.[2] ?? 0;
  PARAMS[cell(s, t)] = { id: cell(s, t), name: `${source} > ${target}`, min: -1, max: 1, def, unit: "Amount" };
}));

const STEPPED = new Set(["Semitones", "Octaves", "Count", "Choice", "Switch"]);
export const stepped = (p) => STEPPED.has(p.unit);

/** To the nearest whole number, halves away from zero. */
const round = (x) => Math.sign(x) * Math.round(Math.abs(x)) + 0;
/** toFixed, but an exact half goes to the even neighbour, as in Rust. */
function fixed(x, digits) {
  const scale = 10 ** digits;
  const down = Math.floor(x * scale);
  return x * scale - down === 0.5 ? ((down % 2 === 0 ? down : down + 1) / scale).toFixed(digits) : x.toFixed(digits);
}
/** With a sign always, as Rust's {:+}. */
const signed = (x, digits) => `${x < 0 || Object.is(x, -0) ? "" : "+"}${Object.is(x, -0) ? "-" : ""}${fixed(x, digits)}`;

/** A value as the parameter can hold it. */
export function held(p, value) {
  const v = Math.min(p.max, Math.max(p.min, value));
  return stepped(p) ? round(v) : v;
}

export const cutoffHz = (v) => 20 * 1000 ** v;
export const seconds = (v) => 0.001 * 10000 ** v;
export const rateHz = (v) => 0.05 * 600 ** v;

export function textOf(p, value) {
  switch (p.unit) {
    case "Percent": return `${fixed(100 * value, 0)} %`;
    case "Cutoff": {
      const hz = cutoffHz(value);
      return hz < 1000 ? `${fixed(hz, 0)} Hz` : `${fixed(hz / 1000, 2)} kHz`;
    }
    case "Time": {
      const s = seconds(value);
      return s < 1 ? `${fixed(1000 * s, 1)} ms` : `${fixed(s, 2)} s`;
    }
    case "Rate": return `${fixed(rateHz(value), 2)} Hz`;
    case "Decibels": return `${signed(value, 1)} dB`;
    case "Cents": return `${signed(value, 0)} ct`;
    case "Semitones": return `${signed(round(value), 0)} st`;
    case "Octaves": return `${signed(round(value), 0)} oct`;
    case "Count": return `${round(value)}`;
    case "Amount": return value === 0 ? "-" : `${signed(100 * value, 1)} %`;
    case "Bipolar": {
      const percent = round(100 * value);
      return percent === 0 ? "0 %" : `${signed(percent, 0)} %`;
    }
    case "Balance": {
      const to2 = round(100 * value);
      return to2 === 0 ? "F1" : to2 === 100 ? "F2" : `${100 - to2}/${to2}`;
    }
    case "Pan": {
      const pan = round(100 * value);
      return pan === 0 ? "C" : pan < 0 ? `${-pan}L` : `${pan}R`;
    }
    case "Choice": return p.choices[Math.min(p.choices.length - 1, Math.max(0, round(value)))];
    case "Switch": return value >= 0.5 ? "on" : "off";
    default: return fixed(value, 2);
  }
}

/** A whole string as a plain decimal number, or null. */
const number = (t) => (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : null);

function parse(p, text) {
  const t = text.trim();
  if (p.unit === "Choice") {
    const at = p.choices.findIndex((name) => name.toLowerCase() === t.toLowerCase());
    if (at >= 0) return at;
  }
  if (p.unit === "Switch" && (t === "on" || t === "off")) return t === "on" ? 1 : 0;
  if (p.unit === "Amount" && t === "-") return 0;
  const share = (part, sign, lowest) => {
    const n = number(part.trim());
    return n === null ? null : Math.min(1, Math.max(lowest, (sign * n) / 100));
  };
  const upper = t.toUpperCase();
  if (p.unit === "Balance") {
    if (upper === "F1") return 0;
    if (upper === "F2") return 1;
    if (t.includes("/")) return share(t.slice(t.indexOf("/") + 1), 1, 0);
  }
  if (p.unit === "Pan") {
    if (upper === "C") return 0;
    if (upper.endsWith("L")) return share(upper.slice(0, -1), -1, -1);
    if (upper.endsWith("R")) return share(upper.slice(0, -1), 1, -1);
  }
  const [digits] = /^[\d.+-]*/.exec(t);
  const n = number(digits);
  if (n === null) return null;
  const rest = t.slice(digits.length).trim();
  let value = n;
  if (["Percent", "Amount", "Bipolar", "Balance", "Pan"].includes(p.unit)) value = n / 100;
  else if (p.unit === "Cutoff") value = Math.log((rest.startsWith("k") ? n * 1000 : n) / 20) / Math.log(1000);
  else if (p.unit === "Time") value = Math.log((rest.startsWith("ms") ? n / 1000 : n) / 0.001) / Math.log(10000);
  else if (p.unit === "Rate") value = Math.log(n / 0.05) / Math.log(600);
  return Number.isNaN(value) ? p.min : held(p, value);
}

/**
 * What a person typed over a value of `was`, or null if it makes no sense. A
 * bare number is in the unit that makes sense of it, or else the one on show.
 */
export function parseTyped(p, text, was) {
  const t = text.trim().toLowerCase().replaceAll(",", ".");
  const bare = number(t);
  if (bare !== null && p.unit === "Cutoff" && bare > 0 && bare < 20) return parse(p, `${t}k`);
  if (bare !== null && p.unit === "Time" && (bare > 10 || (bare >= 1 && seconds(was) < 1))) return parse(p, `${t}ms`);
  return parse(p, t);
}

/** A patch as the plugin's own preset file (.cspreset). */
export function presetText(name, values) {
  const lines = [HEADER, `preset = ${name}`];
  for (const p of PARAMS) {
    const v = values[p.id];
    if (isCell(p.id) && v === p.def) continue;
    lines.push(`${p.name} = ${p.unit === "Choice" || p.unit === "Switch" ? textOf(p, v) : stepped(p) ? round(v) : v}`);
  }
  return `${lines.join("\n")}\n`;
}

/** Reads one; throws if it is not one. Lines it does not know are passed over. */
export function readPreset(text) {
  const [first, ...lines] = text.split(/\r?\n/);
  if (first.trim() !== HEADER) throw new Error("not a circuit-synth preset");
  let name = "Untitled";
  const values = PARAMS.map((p) => p.def);
  for (const line of lines) {
    const at = line.indexOf("=");
    if (at < 0) continue;
    const key = line.slice(0, at).trim();
    const value = line.slice(at + 1).trim();
    if (key === "preset") {
      name = value;
      continue;
    }
    const p = PARAMS.find((candidate) => candidate.name === key);
    if (!p) continue;
    const at0 = p.choices?.findIndex((n) => n.toLowerCase() === value.toLowerCase()) ?? -1;
    const n = at0 >= 0 ? at0 : p.unit === "Switch" && value === "on" ? 1 : p.unit === "Switch" && value === "off" ? 0 : value === "" ? NaN : Number(value);
    if (!Number.isFinite(n)) throw new Error(`cannot read "${value}" for ${key}`);
    values[p.id] = held(p, n);
  }
  return { name, values };
}
