// Parameters: their ranges, their text, and where they are on a knob.
//
// A parameter is { key, name, min, max, def } and, as needed:
//   unit    "Hz", "ms", "dB", "%" (a value of 1 is 100 %), "pct" (100 is 100 %), "st", "x", ":1", "deg" ... ("Hz" and "ms" change to kHz and s by themselves)
//   curve   "linear" (default), "log" (min above 0), or a power: 2 gives the low end more room
//   step    1 for whole numbers
//   choices names of the values 0, 1, 2 ... (["Off", "On"] for a switch)
//   digits  decimals shown
//   labels  text for particular values: { 0: "off" }
//   help    a sentence shown on hover

export const isStepped = (p) => p.choices !== undefined || p.step !== undefined;

export function held(p, value) {
  const v = Math.min(p.max, Math.max(p.min, value));
  if (p.choices) return Math.round(v);
  return p.step ? Math.min(p.max, p.min + Math.round((v - p.min) / p.step) * p.step) : v;
}

export function toUnit(p, value) {
  const v = Math.min(p.max, Math.max(p.min, value));
  if (p.curve === "log") return Math.log(v / p.min) / Math.log(p.max / p.min);
  const f = p.max === p.min ? 0 : (v - p.min) / (p.max - p.min);
  return typeof p.curve === "number" ? f ** (1 / p.curve) : f;
}

export function fromUnit(p, f) {
  const u = Math.min(1, Math.max(0, f));
  if (p.curve === "log") return p.min * (p.max / p.min) ** u;
  return p.min + (p.max - p.min) * (typeof p.curve === "number" ? u ** p.curve : u);
}

function decimals(p, shown) {
  if (p.digits !== undefined) return p.digits;
  if (p.step && Number.isInteger(p.step)) return 0;
  const a = Math.abs(shown);
  return a >= 100 ? 0 : a >= 10 ? 1 : 2;
}

export function textOf(p, value) {
  const named = p.labels?.[value];
  if (named !== undefined) return named;
  if (p.choices) return p.choices[Math.round(value)] ?? String(value);
  const plus = p.min < 0 && value > 0 ? "+" : "";
  const show = (v, unit) => `${plus}${v.toFixed(decimals(p, v))}${unit ? ` ${unit}` : ""}`;
  switch (p.unit) {
    case "%": return `${plus}${(100 * value).toFixed(p.digits ?? 0)} %`;
    case "pct": return `${plus}${value.toFixed(p.digits ?? 0)} %`;
    case "Hz": return value >= 1000 ? `${(value / 1000).toFixed(2)} kHz` : show(value, "Hz");
    case "ms": return Math.abs(value) >= 1000 ? `${(value / 1000).toFixed(2)} s` : show(value, "ms");
    case "dB": return `${plus}${value.toFixed(p.digits ?? 1)} dB`;
    case "deg": return `${plus}${value.toFixed(p.digits ?? 0)}°`;
    case ":1": return `${value.toFixed(p.digits ?? (value < 10 ? 1 : 0))}:1`;
    default: return show(value, p.unit);
  }
}

/** What a person typed, as a value, or null if it makes no sense. */
export function parseTyped(p, text) {
  const named = text.trim().toLowerCase();
  const t = named.replaceAll(",", ".");
  for (const [value, name] of Object.entries(p.labels ?? {})) if (name.toLowerCase() === named) return Number(value);
  if (p.choices) {
    const at = p.choices.findIndex((name) => name.toLowerCase() === named);
    if (at >= 0) return at;
  }
  // "4:1" is 4, whatever the unit.
  const match = /^([+-]?(?:\d+\.?\d*|\.\d+))\s*([^\d]*)$/.exec(t.replace(/\s*:\s*1$/, ""));
  if (!match) return null;
  let n = Number(match[1]);
  const unit = match[2].trim();
  if (p.unit === "%") n /= 100;
  else if (p.unit === "Hz" && unit.startsWith("k")) n *= 1000;
  else if (p.unit === "ms" && unit === "s") n *= 1000;
  else if (p.unit === "s" && unit === "ms") n /= 1000;
  return held(p, n);
}

/** Every parameter's value: those given, and the defaults of the rest. */
export function fullValues(def, values = {}) {
  return Object.fromEntries(def.params.map((p) => {
    const v = Number(values[p.key] ?? p.def);
    return [p.key, Number.isFinite(v) ? held(p, v) : p.def];
  }));
}
