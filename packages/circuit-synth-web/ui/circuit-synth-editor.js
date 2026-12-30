// @ts-self-types="./circuit-synth-editor.d.ts"
// <circuit-synth-editor>: the CLAP plugin's editor (circuit-synth-clap,
// src/ui.rs) as a web component, laid out and working the same way. Orange is
// what the sound passes through, blue what modulates it.
//
// It makes no sound. It holds a patch, says when the user changes it, and
// shows what it is given: see circuit-synth-editor.d.ts.
import { FACTORY, FILTER_MODES, OSC_WAVES, SOURCES, TARGETS } from "./circuit-synth-data.js";
import { cell, cutoffHz, held, isCell, PARAMS, parseTyped, presetText, readPreset, stepped, textOf } from "./circuit-synth-values.js";

const FORMAT = "circuit-synth-browser";
const id = (name) => {
  const p = PARAMS.find((candidate) => candidate.name === name);
  if (!p) throw new Error(`no parameter "${name}"`);
  return p.id;
};
const row = (name) => TARGETS.indexOf(name);

const SOURCE_SHORT = { "Amp Env": "Amp", "Velocity": "Vel", "Key": "Note", "Bend": "PB", "Pressure": "Press", "Mod Wheel": "Wheel", "Random": "Rand" };
const MACROS = [1, 2, 3, 4, 5, 6].map((n) => `Macro ${n}`);
/** The matrix's pages of sources. */
const COLUMNS = [
  ["Amp Env", "Env 2", "Env 3", "LFO 1", "LFO 2"],
  ["Velocity", "Key", "Bend", "Pressure", "Slide", "Mod Wheel", "Random"],
  MACROS,
].map((page) => page.map((name) => SOURCES.indexOf(name)));
/** The page of modulation sources that has the macros, after a page each for the envelopes and LFOs. */
const MACRO_TAB = 5;
/** The page a source's settings are on, if it has any. */
const tabOf = (s) => (s < MACRO_TAB ? s : MACROS.includes(SOURCES[s]) ? MACRO_TAB : null);
/** The targets the matrix always shows. */
const CORE = new Set(["Pitch", "Osc A Shape", "Osc B Shape", "Filter 1 Cutoff", "Filter 1 Resonance", "Filter 2 Cutoff", "Voice Level"].map(row));
/** Parameters that belong to a target's row but are too coarse to be marked as modulated. */
const UNMARKED = new Set(["Osc A Octave", "Osc A Semitone", "Osc B Octave", "Osc B Semitone", "Bend Range", "Glide"].map(id));
/** The parameters that modulate, drawn in blue. */
const isModulator = (i) => i >= id("Amp Env Attack") && i !== id("Overlap");
/** The ready-made routings: the three source balances, and Filter 1's To F2. */
const ROUTE_IDS = ["Osc A F1/F2", "Osc B F1/F2", "Noise F1/F2", "Filter 1 To F2"].map(id);
const ROUTES = [["Parallel", [0, 1, 0.5, 0]], ["Split", [0.5, 0.5, 0.5, 0]], ["Single", [0, 0, 0, 0]], ["Serial", [0, 0, 0, 1]]];
const DOUBLE_CLICK_MS = 350;
const DEFAULTS = PARAMS.map((p) => p.def);

// ------------------------------------------------------------------ pieces

/** An element: `el("div.name", { title }, ...children)`. */
function el(spec, props = {}, ...children) {
  const [tag, ...classes] = spec.split(".");
  const node = document.createElement(tag);
  node.className = classes.join(" ");
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (key === "style") node.style.cssText = value;
    else node[key] = value;
  }
  node.append(...children);
  return node;
}

function svg(tag, attributes = {}, ...children) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  node.append(...children);
  return node;
}

const at = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`;
const line = (points) => `M${points.map(([x, y]) => at(x, y)).join("L")}`;

/** A dark well with a filled curve in it, stretched to whatever room it has. */
function picture(modulator) {
  const fill = svg("path", { class: "fill" });
  const stroke = svg("path", { class: "stroke" });
  const mark = svg("path", { class: "mark" });
  const note = el("span.off");
  const node = el(`div.picture${modulator ? ".mod" : ""}`, {}, svg("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none" }, mark, fill, stroke), note);
  return {
    node,
    /** Points in per cents of the well; `floor` is where the filling ends. */
    draw(points, floor, marked = "", said = "") {
      const outline = points.length ? line(points) : "";
      stroke.setAttribute("d", outline);
      fill.setAttribute("d", points.length ? `${outline}L${at(points.at(-1)[0], floor)}L${at(points[0][0], floor)}Z` : "");
      mark.setAttribute("d", marked);
      note.textContent = said;
    },
  };
}

/** `count` points of f (0..1 to -1..1) across the well, inside a margin. */
const curve = (count, margin, f) => Array.from({ length: count }, (_, i) => {
  const x = i / (count - 1);
  return [margin + (100 - 2 * margin) * x, 50 - 38 * Math.max(-1, Math.min(1, f(x)))];
});

/** A sketch of an oscillator's wave: the shape of the thing, not a measurement. */
function oscillatorWave(model, wave, shape, phase) {
  const p = phase - Math.floor(phase);
  const saw = 1 - 2 * p;
  const triangle = 1 - 4 * Math.abs(p - 0.5);
  const sine = Math.sin(2 * Math.PI * p);
  const pulse = (width) => (p < width ? 1 : -1);
  // Reflects whatever goes past +/-1 back inside.
  const fold = (x) => {
    const t = (((x + 1) % 4) + 4) % 4;
    return t < 2 ? t - 1 : 3 - t;
  };
  switch (`${model} ${wave}`) {
    case "0 0": return saw;
    case "0 1": return triangle;
    case "0 2": return pulse(0.49 - 0.34 * shape);
    case "1 0": return -saw;
    case "1 1": return pulse(0.5);
    case "2 0": return saw * (1 - 0.25 * p);
    case "2 1": return pulse(0.42) * (1 - 0.3 * p);
    case "3 0": return fold(sine * (0.6 + 4.4 * shape));
    case "3 1": return sine;
    case "4 0": return triangle;
    case "4 1": return pulse(0.5);
    case "4 2": return Math.sin(0.5 * Math.PI * triangle * (1 + 5 * shape));
    default: return fold(sine * (0.7 + 3.3 * shape));
  }
}

/** A filter's gain in dB at `hz`: a sketch from its kind, slope, cutoff and resonance. */
function filterGain(mode, cutoff, resonance, hz) {
  const x = hz / cutoffHz(cutoff);
  const q = 0.6 + 9 * resonance * resonance;
  const resonant = (numerator) => numerator / Math.hypot(1 - x * x, x / q);
  const order = Number(mode.replace(/\D/g, "") || 24) / 6;
  const pole = 1 / Math.hypot(1, x);
  let gain;
  if (mode.startsWith("hp")) gain = order < 2 ? x * pole : resonant(x * x) * (x * pole) ** (order - 2);
  else if (mode.startsWith("bp")) gain = resonant(x / q) ** (order / 2);
  else if (mode.startsWith("notch")) gain = resonant(Math.abs(1 - x * x));
  else gain = order < 2 ? pole : resonant(1) * pole ** (order - 2);
  return 20 * Math.log10(Math.max(1e-6, gain));
}

function lfoWave(shape, x) {
  const p = (2 * x + 0.001) % 1;
  switch (shape) {
    case 0: return Math.sin(2 * Math.PI * p);
    case 1: return 1 - 4 * Math.abs(p - 0.5);
    case 2: return 2 * p - 1;
    case 3: return 1 - 2 * p;
    case 4: return p < 0.5 ? 1 : -1;
    default: return [0.35, -0.7, 0.9, -0.2, 0.6, -0.95, 0.1, 0.75][Math.min(7, Math.floor(8 * x))];
  }
}

/** An envelope's outline from its settings, and where the key is let go. */
function envelopeShape(a, d, s, r, linear) {
  const part = 23.5;
  const width = (v) => part * (0.06 + 0.94 * v);
  const y = (level) => 93 - 86 * level;
  const fall = (t) => (linear ? 1 - t : (Math.exp(-4 * t) - Math.exp(-4)) / (1 - Math.exp(-4)));
  const rise = (t) => (linear ? t : (1 - Math.exp(-3 * t)) / (1 - Math.exp(-3)));
  const points = [[3, y(0)]];
  let x = 3;
  const segment = (wide, level) => {
    for (let i = 1; i <= 18; i += 1) points.push([x + (wide * i) / 18, y(level(i / 18))]);
    x += wide;
  };
  segment(width(a), rise);
  segment(width(d), (t) => s + (1 - s) * fall(t));
  segment(part, () => s);
  const release = x;
  segment(width(r), (t) => s * fall(t));
  return { points, release };
}

// ----------------------------------------------------------------- element

class CircuitSynthEditor extends HTMLElement {
  #values = DEFAULTS.slice();
  #name = "Init";
  /** What each part of the picture does to follow the values. */
  #views = [];
  #frame = 0;
  #gesture = 0;
  /** The parameter being dragged, and what closes the open field. */
  #dragging = null;
  #closeField = null;
  #sourceTab = 1;
  #columnsTab = 0;
  /** The target touched last: its row is in the matrix for now. */
  #selected = null;
  #history = null;
  #voices = 0;
  #note = "";

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.append(el("style", { textContent: STYLE }), this.#build());
    this.#refresh();
  }

  // ------------------------------------------------------------- interface

  getParameterValues() {
    return Object.fromEntries(this.#values.map((v, i) => [i, v]));
  }

  getState() {
    const values = {};
    this.#values.forEach((v, i) => {
      if (v !== DEFAULTS[i]) values[i] = v;
    });
    return { format: FORMAT, version: 1, name: this.#name, values };
  }

  loadState(input) {
    const state = typeof input === "string" ? JSON.parse(input) : input;
    const given = state.values ?? state;
    this.#closeField?.(false);
    this.#values = PARAMS.map((p) => {
      const v = Number(given[p.id] ?? p.def);
      return Number.isFinite(v) ? held(p, v) : p.def;
    });
    this.#name = state.name ?? "Untitled";
    this.#note = "";
    this.#refresh();
  }

  setParameters(changes) {
    for (const { id: i, value } of changes) if (PARAMS[i] && Number.isFinite(value)) this.#values[i] = held(PARAMS[i], value);
    this.#refresh();
  }

  get historyState() {
    return this.#history;
  }
  set historyState(state) {
    this.#history = state;
    this.#refresh();
  }

  get voiceActivity() {
    return this.#voices;
  }
  set voiceActivity(count) {
    if (count === this.#voices) return;
    this.#voices = count;
    this.#refresh();
  }

  disconnectedCallback() {
    this.#closeField?.(false);
  }

  // ----------------------------------------------------------------- edits

  #emit(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }

  /** The user sets values, as part of the gesture under way. */
  #edit(pairs) {
    const changes = [];
    for (const [i, value] of pairs) {
      const v = held(PARAMS[i], value);
      if (v === this.#values[i]) continue;
      this.#values[i] = v;
      changes.push({ id: i, value: v });
    }
    if (!changes.length) return;
    this.#refresh();
    this.#emit("parameters-change", { changes, gesture: this.#gesture });
  }

  /** A whole edit in one. */
  #put(...pairs) {
    this.#gesture += 1;
    this.#edit(pairs);
  }

  #load(name, values) {
    this.#values = values;
    this.#name = name;
    this.#note = "";
    this.#refresh();
    this.#emit("preset-change", { state: this.getState(), values: this.getParameterValues() });
  }

  #loadFactory(preset) {
    this.#load(preset.name, PARAMS.map((p) => preset.values[p.id] ?? p.def));
  }

  /** Puts the row of a parameter's target in the matrix. */
  #touch(i) {
    const target = PARAMS[i].target;
    if (target === undefined) return;
    this.#selected = target;
    this.#reveal = target;
    this.#refresh();
  }
  #reveal = null;

  #modulated(target) {
    return SOURCES.some((_, s) => this.#values[cell(s, target)] !== 0);
  }

  // ---------------------------------------------------------------- redraw

  /** Redraws, once, before the next frame. */
  #refresh() {
    if (this.#frame) return;
    this.#frame = requestAnimationFrame(() => {
      this.#frame = 0;
      for (const view of this.#views) view();
    });
  }

  /**
   * Keeps something in step with the values: `show` is called with what
   * `read` gives, whenever that is not what it gave before.
   */
  #follow(read, show) {
    let shown;
    this.#views.push(() => {
      const now = read(this.#values);
      const key = JSON.stringify(now);
      if (key === shown) return;
      shown = key;
      show(now);
    });
  }

  // -------------------------------------------------------------- gestures

  /**
   * Makes `node` set parameter `i`: drag (shift for fine steps), double-click
   * to type, command- or control-click for the default. `along` is where a
   * pointer is in the direction that raises the value, `travel` the distance
   * that covers `range`.
   */
  #draggable(node, i, { along = (e) => -e.clientY, travel = 150, whole = false, fieldIn = node } = {}) {
    const p = PARAMS[i];
    let pressed = 0;
    node.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      // Whatever is being typed elsewhere is done with.
      this.#closeField?.(true);
      if (event.metaKey || event.ctrlKey) return this.#put([i, p.def]);
      if (event.timeStamp - pressed < DOUBLE_CLICK_MS) {
        pressed = 0;
        return this.#type(i, fieldIn);
      }
      pressed = event.timeStamp;
      node.setPointerCapture(event.pointerId);
      this.#gesture += 1;
      this.#dragging = i;
      this.#touch(i);
      node.classList.add("held");
      let [from, start, fine] = [along(event), this.#values[i], event.shiftKey];
      let reached = start;
      const move = (e) => {
        if (along(e) !== from) pressed = 0;
        if (e.shiftKey !== fine) [from, start, fine] = [along(e), reached, e.shiftKey];
        reached = start + ((along(e) - from) / (travel * (fine ? 10 : 1))) * (p.max - p.min);
        reached = Math.min(p.max, Math.max(p.min, reached));
        const steps = fine ? 1000 : 100;
        this.#edit([[i, whole ? Math.round(reached * steps) / steps : reached]]);
      };
      const end = () => {
        node.removeEventListener("pointermove", move);
        node.removeEventListener("lostpointercapture", end);
        node.classList.remove("held");
        this.#dragging = null;
        this.#refresh();
      };
      node.addEventListener("pointermove", move);
      node.addEventListener("lostpointercapture", end);
    });
  }

  /** Opens a field over `place` to type the value into. */
  #type(i, place) {
    this.#closeField?.(true);
    this.#touch(i);
    const was = this.#values[i];
    const offered = textOf(PARAMS[i], was);
    const field = el("input.field", { value: offered, spellcheck: false, autocomplete: "off", ariaLabel: PARAMS[i].name });
    if (i >= id("Amp Env Attack")) field.classList.add("mod");
    const close = (take) => {
      if (this.#closeField !== close) return;
      this.#closeField = null;
      const typed = field.value;
      field.remove();
      place.classList.remove("typing");
      // Left as it was offered, it changes nothing: the text is rounded.
      if (!take || typed === offered) return;
      const value = parseTyped(PARAMS[i], typed, was);
      if (value !== null) this.#put([i, value]);
    };
    this.#closeField = close;
    field.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Enter") close(true);
      else if (event.key === "Escape") close(false);
    });
    field.addEventListener("blur", () => close(true));
    field.addEventListener("pointerdown", (event) => event.stopPropagation());
    place.classList.add("typing");
    place.append(field);
    field.focus({ preventScroll: true });
    field.select();
  }

  // -------------------------------------------------------------- controls

  /** A control's name, lit while its matrix row is the one touched last. */
  #label(i, name) {
    const node = el("span.label", { textContent: name });
    const target = PARAMS[i].target;
    if (target !== undefined) this.#follow(() => this.#selected === target, (lit) => node.classList.toggle("lit", lit));
    return node;
  }

  /** Whether to mark a control as moved by the matrix. */
  #marked(i) {
    const target = PARAMS[i].target;
    return target !== undefined && !UNMARKED.has(i) && this.#modulated(target);
  }

  #knob(name, label) {
    const i = id(name);
    const p = PARAMS[i];
    const [cx, cy, radius] = [20, 15.5, 12];
    const point = (fraction, r) => {
      const angle = (0.75 + 1.5 * fraction) * Math.PI;
      return at(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
    };
    const arc = (from, to) => (to - from < 0.003 ? "" : `M${point(from, radius)}A${radius} ${radius} 0 ${to - from > 2 / 3 ? 1 : 0} 1 ${point(to, radius)}`);
    const value = svg("path", { class: "value" });
    const hand = svg("path", { class: "hand" });
    const dot = svg("circle", { class: "dot", cx, cy: cy + radius + 1, r: 2.3 });
    const dial = el("div.dial", { title: p.name }, svg("svg", { width: 40, height: 32 }, svg("path", { class: "track", d: arc(0, 1) }), value, hand, dot));
    const text = el("span");
    const reading = el("div.reading", {}, text);
    // From zero outward, where zero is inside the range.
    const zero = p.min < 0 && p.max > 0 ? -p.min / (p.max - p.min) : 0;
    this.#follow((v) => [v[i], this.#marked(i)], ([v, marked]) => {
      const f = (v - p.min) / (p.max - p.min);
      value.setAttribute("d", arc(Math.min(zero, f), Math.max(zero, f)));
      hand.setAttribute("d", `M${point(f, 3)}L${point(f, radius - 3.5)}`);
      dot.style.display = marked ? "" : "none";
      text.textContent = textOf(p, v);
    });
    this.#draggable(dial, i, { fieldIn: reading });
    reading.addEventListener("dblclick", () => this.#type(i, reading));
    return el(`div.knob${isModulator(i) ? ".mod" : ""}`, {}, this.#label(i, label), dial, reading);
  }

  /** A box with the value written in it, filling as the value rises. */
  #box(name) {
    const i = id(name);
    const p = PARAMS[i];
    const bar = el("i");
    const text = el("span");
    const node = el("div.box", { title: p.name }, bar, text, el("b.dot"));
    const zero = p.min < 0 && p.max > 0 ? -p.min / (p.max - p.min) : 0;
    this.#follow((v) => [v[i], this.#marked(i)], ([v, marked]) => {
      const f = (v - p.min) / (p.max - p.min);
      bar.style.left = `${100 * Math.min(zero, f)}%`;
      bar.style.width = `${100 * Math.abs(f - zero)}%`;
      text.textContent = textOf(p, v);
      node.classList.toggle("marked", marked);
    });
    this.#draggable(node, i);
    return node;
  }

  #number(name, label) {
    return el("div.number", {}, this.#label(id(name), label), this.#box(name));
  }

  /** The slider that shares a source between the two filters. */
  #balance(name) {
    const i = id(name);
    const thumb = el("i");
    const [f1, f2] = [el("span", { textContent: "F1" }), el("span", { textContent: "F2" })];
    const node = el("div.balance", { title: PARAMS[i].name }, f1, el("div.rail", {}, thumb), f2);
    this.#follow((v) => [v[i], this.#marked(i)], ([v, marked]) => {
      thumb.style.left = `${100 * v}%`;
      f1.classList.toggle("none", v > 0.995);
      f2.classList.toggle("none", v < 0.005);
      node.classList.toggle("marked", marked);
    });
    this.#draggable(node, i, { along: (e) => e.clientX, travel: 90 });
    return node;
  }

  /** A drop-down; `names` gives the choices, which may hang on another parameter. */
  #choice(name, names, width) {
    const i = id(name);
    const node = el("select", {
      title: PARAMS[i].name,
      style: `width:${width}px`,
      onchange: () => {
        this.#put([i, node.selectedIndex]);
        // Gives the keys back to the page.
        node.blur();
      },
    });
    this.#follow((v) => names(v), (list) => node.replaceChildren(...list.map((n) => el("option", { textContent: n }))));
    this.#follow((v) => [names(v), Math.min(names(v).length - 1, Math.max(0, v[i]))], ([, chosen]) => (node.selectedIndex = chosen));
    return node;
  }

  /** A button lit while `lit` says so. */
  #lamp(name, lit, press, modulator = false) {
    const node = el(`button.lamp${modulator ? ".mod" : ""}`, { textContent: name, onclick: press, type: "button" });
    // A click does not take the keys away from the page.
    node.addEventListener("pointerdown", (event) => event.preventDefault());
    this.#follow(lit, (on) => {
      node.classList.toggle("lit", on);
      node.ariaPressed = String(on);
    });
    return node;
  }

  #switch(name, label) {
    const i = id(name);
    return this.#lamp(label, (v) => v[i] >= 0.5, () => this.#put([i, this.#values[i] >= 0.5 ? 0 : 1]), isModulator(i));
  }

  // ---------------------------------------------------------------- panels

  #build() {
    const heading = (title) => el("span.heading", { textContent: title });
    const space = () => el("span.space");
    const line = (...children) => el("div.line", {}, ...children);

    const oscillator = (letter, sync) => {
      const osc = `Osc ${letter}`;
      const [model, wave, shape] = [id(`${osc} Model`), id(`${osc} Wave`), id(`${osc} Shape`)];
      const waves = (v) => OSC_WAVES[v[model]];
      const scope = picture();
      this.#follow((v) => [v[model], Math.min(waves(v).length - 1, v[wave]), v[shape]], ([m, w, s]) =>
        scope.draw(curve(240, 6, (x) => 0.92 * oscillatorWave(m, w, s, 2 * x + 0.001)), 50));
      return el("section.panel.osc", {},
        line(heading(osc.toUpperCase()), this.#choice(`${osc} Model`, () => PARAMS[model].choices, 104), this.#choice(`${osc} Wave`, waves, 92), space(), ...(sync ? [this.#switch(sync, "Sync to A")] : [])),
        line(scope.node,
          el("div.numbers", {}, this.#number(`${osc} Octave`, "Octave"), this.#number(`${osc} Semitone`, "Semi"), this.#number(`${osc} Fine`, "Fine")),
          this.#knob(`${osc} Shape`, "Shape"), this.#knob(`${osc} Level`, "Level"), space(),
          el("div.beside", {}, this.#number(`${osc} Drift`, "Drift"), this.#balance(`${osc} F1/F2`))));
    };

    const filter = (n, side) => {
      const name = `Filter ${n}`;
      const [type, mode, cutoff, resonance] = ["Type", "Mode", "Cutoff", "Resonance"].map((part) => id(`${name} ${part}`));
      const modes = (v) => FILTER_MODES[v[type]];
      const response = picture();
      this.#follow((v) => [v[type], modes(v)[Math.min(modes(v).length - 1, v[mode])], v[cutoff], v[resonance]], ([kind, m, c, r]) => {
        if (kind === 0) return response.draw([], 0, "", "off: bypassed");
        // 20 Hz to 20 kHz; from +24 dB at the top to -48 dB at the bottom.
        response.draw(Array.from({ length: 140 }, (_, i) => {
          const x = i / 139;
          const db = Math.max(-48, Math.min(24, filterGain(m, c, r, 20 * 1000 ** x)));
          return [3 + 94 * x, 6 + (88 * (24 - db)) / 72];
        }), 94);
      });
      return el("section.panel.filter", {},
        line(heading(name.toUpperCase()), this.#choice(`${name} Type`, () => PARAMS[type].choices, 112), this.#choice(`${name} Mode`, modes, 76)),
        line(response.node, this.#knob(`${name} Cutoff`, "Cutoff"), this.#knob(`${name} Resonance`, "Reso"), this.#knob(`${name} Drive`, "Drive"), el("div.side", {}, ...side())));
    };

    const amp = (n) => el("section.panel.amp", {}, line(heading(`AMP ${n}`)), line(this.#knob(`Amp ${n} Level`, "Level"), this.#knob(`Amp ${n} Pan`, "Pan")));

    const mix = el("section.panel.mix", {}, line(
      heading("SUB"), this.#knob("Sub Level", "Level"), el("div.octaves", {}, this.#number("Sub Octaves Down", "Oct")), space(),
      heading("NOISE"), this.#knob("Noise Level", "Level"), this.#knob("Noise Color", "Color"), this.#balance("Noise F1/F2")));

    const routing = el("section.panel.routing", {},
      el("div.ready", {}, heading("ROUTING"), el("div.routes", {}, ...ROUTES.map(([name, wanted]) =>
        this.#lamp(name, (v) => ROUTE_IDS.every((i, k) => Math.abs(v[i] - wanted[k]) < 1e-6), () => this.#put(...ROUTE_IDS.map((i, k) => [i, wanted[k]])))))),
      this.#flow());

    const voices = el("span.voices");
    this.#follow(() => this.#voices, (n) => {
      voices.textContent = n === 1 ? "1 voice" : `${n} voices`;
      voices.classList.toggle("lit", n > 0);
    });
    const global = el("section.panel.global", {}, heading("GLOBAL"), this.#knob("Volume", "Volume"),
      this.#number("Voices", "Voices"), this.#number("Glide", "Glide"), this.#number("Bend Range", "Bend"), this.#number("Stereo Spread", "Spread"), el("div", {}, this.#switch("Overlap", "Overlap")), space(), voices);

    return el("div.editor", {},
      this.#bar(),
      el("div.path", {},
        oscillator("A"), filter(1, () => [this.#label(id("Filter 1 To F2"), "To F2"), this.#box("Filter 1 To F2")]), amp(1),
        mix, routing,
        oscillator("B", "Osc B Sync to A"), filter(2, () => [this.#switch("Filter 2 Follow", "Follow")]), amp(2),
        global),
      el("div.modulation", {}, this.#sources(), this.#matrix()));
  }

  /** The title bar: presets, preset files, undo. */
  #bar() {
    const button = (name, title, press) => {
      const node = el("button.plain", { textContent: name, title, onclick: press, type: "button" });
      node.addEventListener("pointerdown", (event) => event.preventDefault());
      return node;
    };
    const list = el("select.presets", {
      title: "factory presets",
      onchange: () => {
        const preset = FACTORY.find((f) => f.name === list.value);
        if (preset) this.#loadFactory(preset);
        list.blur();
      },
    });
    this.#follow(() => this.#name, (name) => {
      // A patch from elsewhere is named at the top of the list.
      const other = FACTORY.some((f) => f.name === name) ? [] : [el("option", { textContent: name })];
      list.replaceChildren(...other, ...FACTORY.map((f) => el("option", { textContent: f.name })));
      list.value = name;
    });
    const step = (by) => {
      const now = FACTORY.findIndex((f) => f.name === this.#name);
      this.#loadFactory(FACTORY[now < 0 ? 0 : (now + by + FACTORY.length) % FACTORY.length]);
    };

    const file = el("input", {
      type: "file",
      accept: ".cspreset",
      hidden: true,
      onchange: async () => {
        const [chosen] = file.files;
        file.value = "";
        if (!chosen) return;
        try {
          const { name, values } = readPreset(await chosen.text());
          this.#load(name, values);
        } catch (error) {
          this.#note = `could not load: ${error.message}`;
          this.#refresh();
        }
      },
    });
    const save = () => {
      const name = this.#name.replace(/[/\\:\0]/g, "").trim() || "Untitled";
      const link = el("a", { href: URL.createObjectURL(new Blob([presetText(name, this.#values)], { type: "text/plain" })), download: `${name}.cspreset` });
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };
    const note = el("span.note");
    this.#follow(() => this.#note, (text) => (note.textContent = text));

    const undo = button("↶", "undo", () => this.#emit("history-request", { action: "undo" }));
    const redo = button("↷", "redo", () => this.#emit("history-request", { action: "redo" }));
    this.#follow(() => this.#history, (history) => {
      undo.hidden = redo.hidden = !history;
      if (!history) return;
      undo.disabled = !history.canUndo;
      redo.disabled = !history.canRedo;
      undo.title = `undo ${history.undoLabel ?? ""}`.trim();
      redo.title = `redo ${history.redoLabel ?? ""}`.trim();
    });
    return el("header", {}, el("span.title", { textContent: "CIRCUIT SYNTH" }),
      button("<", "previous preset", () => step(-1)), list, button(">", "next preset", () => step(1)),
      button("Load file", "load a .cspreset file, as the plugin saves", () => file.click()),
      button("Save file", "save a .cspreset file, which the plugin can load", save),
      file, undo, redo, note);
  }

  /** How the sources reach the filters and the amplifiers: a line for every path, as bright as its share. */
  #flow() {
    const names = ["Osc A F1/F2", "Osc B F1/F2", "Noise F1/F2", "Osc A Level", "Osc B Level", "Noise Level", "Sub Level", "Filter 1 To F2", "Filter 1 Type", "Filter 2 Type", "Filter 2 Follow", "Amp 1 Level", "Amp 2 Level"].map(id);
    const [w, h, wide, tall] = [290, 60, 40, 15];
    const [top, middle, bottom] = [9, h / 2, h - 9];
    const xs = [0, w * 0.36, w * 0.64, w - 30];
    const node = svg("svg", { class: "flow", viewBox: `0 0 ${w} ${h}` });
    this.#follow((v) => names.map((i) => v[i]), ([aRoute, bRoute, nRoute, aLevel, bLevel, nLevel, sub, toF2, type1, type2, follow, amp1, amp2]) => {
      const routes = [aRoute, bRoute, nRoute];
      const levels = [Math.max(aLevel, sub), bLevel, nLevel];
      const parts = [];
      const path = (x1, y1, x2, y2, share) => {
        parts.push(svg("line", { x1, y1, x2, y2, class: "wire" }));
        if (share > 0.004) parts.push(svg("line", { x1, y1, x2, y2, class: "live", "stroke-opacity": 0.25 + 0.75 * Math.min(1, share) }));
      };
      [top, bottom, middle].forEach((y, i) => {
        const on = levels[i] > 0 ? 1 : 0;
        path(wide, y, xs[1], top, on * (1 - routes[i]));
        path(wide, y, xs[1], bottom, on * routes[i]);
      });
      const fed1 = routes.some((r, i) => levels[i] > 0 && r < 1);
      const fed2 = routes.some((r, i) => levels[i] > 0 && r > 0) || (fed1 && toF2 > 0);
      const between = xs[1] + wide / 2;
      path(between, top + tall / 2, between, bottom - tall / 2, fed1 ? toF2 : 0);
      path(xs[1] + wide, top, xs[2], top, fed1 ? 1 - toF2 : 0);
      path(xs[1] + wide, bottom, xs[2], bottom, fed2 ? 1 : 0);
      path(xs[2] + wide, top, xs[3], middle, fed1 && toF2 < 1 ? amp1 : 0);
      path(xs[2] + wide, bottom, xs[3], middle, fed2 ? amp2 : 0);
      const words = (text, x, y, kind) => {
        const node = svg("text", { x, y: y + 3, class: kind });
        node.textContent = text;
        parts.push(node);
      };
      const box = (text, x, y, live, hollow) => {
        parts.push(svg("rect", { x: x + 0.5, y: y - tall / 2, width: wide - 1, height: tall, rx: 2, class: hollow ? "hollow" : "" }));
        words(text, x + wide / 2, y, live ? "on" : "");
      };
      box("OSC A", xs[0], top, levels[0] > 0);
      box("NOISE", xs[0], middle, levels[2] > 0);
      box("OSC B", xs[0], bottom, levels[1] > 0);
      box("FIL 1", xs[1], top, fed1, type1 === 0);
      box("FIL 2", xs[1], bottom, fed2, type2 === 0);
      box("AMP 1", xs[2], top, fed1 && toF2 < 1 && amp1 > 0);
      box("AMP 2", xs[2], bottom, fed2 && amp2 > 0);
      words("OUT", xs[3] + 16, middle, "out");
      if (follow) words("follows", between + 22, middle, "follows");
      node.replaceChildren(...parts);
    });
    return node;
  }

  /** The modulation sources, one on show at a time. */
  #sources() {
    const pages = ["Amp Env", "Env 2", "Env 3", "LFO 1", "LFO 2"].map((name, tab) => {
      if (tab < 3) {
        const parts = ["Attack", "Decay", "Sustain", "Release", "Slope"].map((part) => id(`${name} ${part}`));
        const slope = parts[4];
        const shape = picture(true);
        this.#follow((v) => parts.map((i) => v[i]), ([a, d, s, r, linear]) => {
          const { points, release } = envelopeShape(a, d, s, r, linear >= 0.5);
          shape.draw(points, 93, `M${at(release, 4)}L${at(release, 96)}`);
        });
        return el("div.page", {}, shape.node,
          el("div.slope", {}, this.#lamp("Exp", (v) => v[slope] < 0.5, () => this.#put([slope, 0]), true), this.#lamp("Lin", (v) => v[slope] >= 0.5, () => this.#put([slope, 1]), true)),
          line4(["Attack", "Decay", "Sustain", "Release"].map((part) => this.#knob(`${name} ${part}`, part))));
      }
      const [shapeId, amount] = [id(`${name} Shape`), id(`${name} Amount`)];
      const shape = picture(true);
      // Shown at least a little tall, so the shape can be read at zero.
      this.#follow((v) => [v[shapeId], v[amount]], ([kind, a]) => shape.draw(curve(300, 3, (x) => (0.25 + 0.7 * a) * lfoWave(kind, x)), 50, `M${at(3, 50)}L${at(97, 50)}`));
      return el("div.page", {}, shape.node,
        el("div.slope.wide", {}, this.#choice(`${name} Shape`, () => PARAMS[shapeId].choices, 92), this.#switch(`${name} Retrigger`, "Retrigger")),
        line4([this.#knob(`${name} Rate`, "Rate"), this.#knob(`${name} Amount`, "Amount"), this.#knob(`${name} Attack`, "Attack")]));
    });
    pages.push(el("div.page.macros", {}, ...MACROS.map((name) => this.#knob(name, name))));
    pages.forEach((page, tab) => this.#follow(() => this.#sourceTab === tab, (on) => (page.hidden = !on)));

    const about = el("span.about");
    this.#follow((v) => {
      const tab = this.#sourceTab;
      const sent = SOURCES.flatMap((_, s) => (tabOf(s) !== tab ? [] : TARGETS.flatMap((name, t) => {
        const a = v[cell(s, t)];
        return a === 0 ? [] : [`${tab === MACRO_TAB ? `${MACROS.indexOf(SOURCES[s]) + 1}: ` : ""}${name} ${a < 0 ? "" : "+"}${(100 * a).toFixed(0)}`];
      })));
      if (!sent.length) return tab === 0 ? "shapes each note's level" : "not sent anywhere yet";
      const shown = 2;
      return (tab === 0 ? "each note's level, and  " : "") + sent.slice(0, shown).join("  ·  ") + (sent.length > shown ? `  ·  ${sent.length - shown} more` : "");
    }, (text) => (about.textContent = text));

    const tabs = ["AMP", "ENV 2", "ENV 3", "LFO 1", "LFO 2", "MACROS"].map((name, tab) => this.#lamp(name, () => this.#sourceTab === tab, () => this.#showSource(tab), true));
    return el("section.panel.sources", {}, el("div.line.tabs", {}, ...tabs, el("span.space"), about), ...pages);
  }

  #showSource(tab) {
    this.#sourceTab = tab;
    this.#refresh();
  }

  /** The modulation matrix: a row for each target on show, a column for each source of the page. */
  #matrix() {
    const rows = el("div.rows");
    const pages = COLUMNS.map((columns, page) => {
      const made = new Map();
      const heads = el("div.heads", {}, el("span"), ...columns.map((s) => {
        const name = SOURCE_SHORT[SOURCES[s]] ?? SOURCES[s];
        // An envelope, LFO or macro brings its settings up.
        const tab = tabOf(s);
        const head = tab !== null ? el("button.head", { textContent: name, type: "button", onclick: () => this.#showSource(tab) }) : el("span.head", { textContent: name });
        if (tab !== null) this.#follow(() => this.#sourceTab === tab, (on) => head.classList.toggle("lit", on));
        return head;
      }));
      this.#follow(() => this.#columnsTab === page, (on) => (heads.hidden = !on));
      return { heads, row: (t) => made.get(t) ?? made.set(t, this.#row(t, columns)).get(t) };
    });

    let lastRows = [];
    this.#follow((v) => {
      // While a cell is dragged through zero its row stays.
      const now = TARGETS.map((_, t) => t).filter((t) => CORE.has(t) || this.#selected === t || this.#modulated(t) || (this.#dragging !== null && isCell(this.#dragging) && lastRows.includes(t)));
      return [this.#columnsTab, now];
    }, ([page, now]) => {
      lastRows = now;
      // Rows that stay are left where they are, so a drag or a field in one lives on.
      const wanted = now.map((t) => pages[page].row(t));
      for (const old of [...rows.children]) if (!wanted.includes(old)) old.remove();
      wanted.forEach((node, i) => {
        if (rows.children[i] !== node) rows.insertBefore(node, rows.children[i] ?? null);
      });
    });
    this.#views.push(() => {
      if (this.#reveal === null) return;
      const node = pages[this.#columnsTab].row(this.#reveal);
      this.#reveal = null;
      // Only the rows scroll, never the page.
      const [head, foot] = [node.offsetTop - rows.offsetTop, node.offsetTop - rows.offsetTop + node.offsetHeight];
      if (head < rows.scrollTop) rows.scrollTop = head;
      else if (foot > rows.scrollTop + rows.clientHeight) rows.scrollTop = foot - rows.clientHeight;
    });

    const show = (page) => () => {
      this.#columnsTab = page;
      this.#refresh();
    };
    return el("section.panel.matrix", {},
      el("div.line.tabs", {}, this.#lamp("MATRIX", () => this.#columnsTab === 0, show(0), true), this.#lamp("MIDI", () => this.#columnsTab === 1, show(1), true), this.#lamp("MACROS", () => this.#columnsTab === 2, show(2), true), el("span.space"),
        el("span.hint", { textContent: "touch a control to add its row  ·  drag a cell, or double-click to type" })),
      ...pages.map((page) => page.heads), rows);
  }

  #row(t, columns) {
    const name = el("button.target", { textContent: TARGETS[t], type: "button", onclick: () => {
      this.#selected = t;
      this.#refresh();
    } });
    const node = el("div.row", {}, name, ...columns.map((s) => {
      const i = cell(s, t);
      const bar = el("i");
      const text = el("span");
      const box = el("div.cell", { title: PARAMS[i].name }, bar, text);
      this.#follow((v) => v[i], (amount) => {
        // From the middle: right for more, left for less.
        bar.style.left = `${50 + Math.min(0, 50 * amount)}%`;
        bar.style.width = `${50 * Math.abs(amount)}%`;
        const hundred = Math.round(amount * 1000) / 10;
        text.textContent = amount === 0 ? "" : `${hundred < 0 ? "" : "+"}${hundred}`;
      });
      // From nothing to everything in 120 points of travel.
      this.#draggable(box, i, { travel: 240, whole: true });
      return box;
    }));
    this.#follow(() => [this.#selected === t, CORE.has(t) || this.#modulated(t)], ([chosen, settled]) => {
      node.classList.toggle("chosen", chosen);
      node.classList.toggle("passing", !settled);
    });
    return node;
  }
}

const line4 = (children) => el("div.knobs", {}, ...children);

const STYLE = `
:host { display: block; overflow-x: auto; font: 10px/13px "Fira Sans", "Inter", system-ui, sans-serif; color: #DCDCDC; color-scheme: dark; user-select: none; -webkit-user-select: none; }
:host([hidden]), [hidden] { display: none !important; }
* { box-sizing: border-box; }
.editor { --accent: #FFA53A; --mod: #45BEF2; --control: #1C1C1C; --hover: #343434; --inset: #141414; --dim: #9C9C9C; --faint: #6A6A6A; --line: #3A3A3A;
  display: flex; flex-direction: column; gap: 4px; padding: 6px; min-width: 1040px; max-width: 1320px; margin: 0 auto; background: #181818; border-radius: 4px; }
header { display: flex; align-items: center; gap: 4px; height: 24px; padding: 0 4px; }
.title { font-size: 12px; font-weight: 700; letter-spacing: 0.04em; margin-right: 12px; }
.note { color: var(--accent); font-size: 11px; }
button { font: inherit; border: 0; color: inherit; cursor: pointer; }
button:focus-visible, select:focus-visible { outline: 1px solid var(--mod); }
.plain { font-size: 11px; padding: 3px 8px; border-radius: 2px; background: #2A2A2A; }
.plain:hover:enabled { background: var(--hover); }
.plain:disabled { color: var(--faint); cursor: default; }
select { font: inherit; font-size: 11px; height: 18px; padding: 0 4px; border: 0; border-radius: 2px; background: var(--control); color: inherit; }
select:hover { background: var(--hover); }
.presets { width: 220px; height: 20px; }
.path { display: grid; gap: 4px; grid-template-columns: minmax(388px, 388fr) minmax(344px, 344fr) 124px 160px; grid-template-rows: 100px 70px 100px; }
.panel { background: #2A2A2A; border-radius: 3px; padding: 8px; min-width: 0; }
.osc, .filter, .amp { display: flex; flex-direction: column; justify-content: space-between; }
.osc, .mix { grid-column: 1; }
.filter { grid-column: 2; }
.amp { grid-column: 3; }
.mix { padding: 4px 8px; }
.routing { grid-column: 2 / 4; display: flex; gap: 12px; align-items: center; padding: 5px 8px; }
.global { grid-column: 4; grid-row: 1 / 4; display: flex; flex-direction: column; gap: 8px; }
.global .knob { align-self: center; }
.line { display: flex; align-items: center; gap: 8px; min-width: 0; }
.space { flex: 1; }
.heading { font-weight: 700; letter-spacing: 0.04em; white-space: nowrap; }
.label { color: var(--dim); white-space: nowrap; }
.label.lit { color: var(--mod); }
.picture { position: relative; height: 60px; width: 84px; flex: 1 1 84px; background: var(--inset); border-radius: 2px; }
.osc .picture { max-width: 140px; }
.picture svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.picture path { fill: none; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
.picture .stroke { stroke: var(--accent); stroke-width: 1.5; }
.picture .fill { fill: var(--accent); fill-opacity: 0.13; }
.picture.mod .stroke { stroke: var(--mod); }
.picture.mod .fill { fill: var(--mod); }
.picture .mark { stroke: var(--line); }
.off { position: absolute; inset: 0; display: grid; place-items: center; color: var(--faint); font-size: 9px; }
.knob { --tint: var(--accent); width: 48px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 1px; }
.knob.mod { --tint: var(--mod); }
.dial { height: 32px; cursor: ns-resize; touch-action: none; }
.dial svg { display: block; }
.dial path { fill: none; stroke-width: 3; }
.dial .track { stroke: #4A4A4A; }
.dial:hover .track, .dial.held .track { stroke: #5A5A5A; }
.dial .value { stroke: var(--tint); }
.dial .hand { stroke: #DCDCDC; stroke-width: 1.8; stroke-linecap: round; }
.dial .dot { fill: var(--mod); }
.mod .dial .dot { fill: #DCDCDC; }
.reading { position: relative; width: 100%; height: 13px; text-align: center; white-space: nowrap; }
.typing > :not(.field) { visibility: hidden; }
.field { position: absolute; inset: -1px 0; width: 100%; padding: 0 2px; font: inherit; text-align: center; color: #DCDCDC; background: var(--inset); border: 1px solid var(--accent); border-radius: 2px; outline: 0; user-select: text; -webkit-user-select: text; }
.field.mod { border-color: var(--mod); }
.numbers { display: flex; flex-direction: column; gap: 6px; width: 96px; flex: none; }
.number { display: flex; align-items: center; gap: 4px; }
.number .label { width: 38px; flex: none; }
.global .label { width: 44px; }
.global .knob .label { width: auto; }
.beside { display: flex; flex-direction: column; gap: 12px; width: 72px; flex: none; }
.beside .number .label { width: 24px; }
.octaves { width: 56px; }
.octaves .label { width: 20px; }
.box { position: relative; flex: 1; width: 100%; height: 16px; border-radius: 2px; overflow: hidden; background: var(--control); text-align: center; line-height: 16px; cursor: ns-resize; touch-action: none; }
.box:hover, .box.held { background: #242424; }
.box i { position: absolute; inset: 1px auto 1px 0; background: var(--accent); opacity: 0.34; }
.box span, .cell span { position: relative; }
.box .dot { display: none; position: absolute; right: 3px; top: 6px; width: 4px; height: 4px; border-radius: 2px; background: var(--mod); }
.box.marked .dot { display: block; }
.box .field, .cell .field { inset: 0; height: 100%; }
.side { width: 60px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 3px; }
.side .box { flex: none; }
.balance { position: relative; width: 72px; height: 16px; flex: none; display: flex; align-items: center; gap: 7px; cursor: ew-resize; touch-action: none; }
.balance .none { color: var(--faint); }
.rail { position: relative; flex: 1; height: 4px; border-radius: 2px; background: #4A4A4A; }
.marked .rail { background: color-mix(in srgb, var(--mod) 55%, transparent); }
.rail i { position: absolute; top: -4px; width: 6px; height: 12px; margin-left: -3px; border-radius: 1.5px; background: var(--accent); }
.balance:hover .rail i, .balance.held .rail i { background: #FFBE6E; }
.lamp { font-weight: 700; padding: 2px 7px; min-height: 17px; border-radius: 2px; background: var(--control); color: var(--dim); white-space: nowrap; }
.lamp:hover { background: var(--hover); }
.lamp.lit { background: var(--accent); color: var(--inset); }
.lamp.mod.lit { background: var(--mod); }
.ready { display: flex; flex-direction: column; gap: 4px; flex: none; }
.routes { display: grid; grid-template-columns: 62px 62px; gap: 4px; }
.flow { flex: 1; min-width: 0; height: 60px; font-size: 9px; text-anchor: middle; }
.flow .wire { stroke: var(--line); }
.flow .live { stroke: var(--accent); stroke-width: 1.6; }
.flow rect { fill: var(--control); }
.flow rect.hollow { fill: #2A2A2A; stroke: var(--line); }
.flow text { fill: var(--faint); }
.flow .on { fill: #DCDCDC; }
.flow .out { fill: var(--dim); }
.flow .follows { fill: var(--accent); }
.voices { color: var(--faint); }
.voices.lit { color: var(--accent); }
.modulation { display: grid; gap: 4px; grid-template-columns: 520fr 504fr; height: 246px; }
.sources, .matrix { display: flex; flex-direction: column; gap: 6px; min-height: 0; }
.tabs { gap: 3px; height: 18px; flex: none; }
.about { color: var(--dim); white-space: pre; overflow: hidden; text-overflow: ellipsis; }
.hint { color: var(--faint); font-size: 9px; white-space: pre; }
.page { flex: 1; min-height: 0; display: flex; align-items: center; gap: 10px; }
.macros { justify-content: center; gap: 28px; }
.page .picture { align-self: stretch; height: auto; }
.slope { display: flex; flex-direction: column; gap: 4px; width: 38px; flex: none; }
.slope.wide { width: 92px; gap: 8px; }
.knobs { display: flex; flex: none; }
.heads, .row { display: grid; grid-template-columns: 122px; grid-auto-columns: 1fr; grid-auto-flow: column; gap: 3px; }
.heads { flex: none; padding-right: 8px; }
.head { padding: 0; background: none; color: var(--dim); text-align: center; }
button.head:hover { color: #DCDCDC; }
.head.lit { color: var(--mod); }
.rows { flex: 1; min-height: 0; overflow-y: auto; scrollbar-gutter: stable; scrollbar-width: thin; scrollbar-color: #4A4A4A transparent; }
.row { height: 21px; padding: 1.5px 0; border-radius: 2px; }
.row.chosen { background: color-mix(in srgb, var(--mod) 10%, transparent); }
.target { padding: 0 7px 0 0; background: none; text-align: right; white-space: nowrap; }
.passing .target { color: var(--dim); }
.chosen .target { color: var(--mod); }
.cell { position: relative; min-width: 0; border-radius: 2px; overflow: hidden; background: var(--control); text-align: center; line-height: 18px; cursor: ns-resize; touch-action: none; }
.cell:hover, .cell.held { background: #262626; }
.cell i { position: absolute; inset: 1px auto 1px 0; background: var(--mod); opacity: 0.5; }
`;

export function registerCircuitSynthEditor() {
  const known = customElements.get("circuit-synth-editor");
  if (!known) customElements.define("circuit-synth-editor", CircuitSynthEditor);
  return known ?? CircuitSynthEditor;
}
