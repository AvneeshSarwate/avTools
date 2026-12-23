// An effect's editor as a custom element, from its def.js and a layout:
//
//   export const registerDubDelayEditor = () => defineFxEditor("dub-delay-editor", {
//     DEF, PRESETS, METERS, width: 620, accent: "#FFA53A",
//     layout: (ui) => [ui.panel("DELAY", ui.knob("time"), ui.knob("feedback"))],
//   });
//
// The element makes no sound and keeps no history. It holds a patch, says when
// the user changes it, and shows what it is given (fx-editor.d.ts).
import { fromUnit, fullValues, held, isStepped, parseTyped, textOf, toUnit } from "./fx-values.js";

const DOUBLE_CLICK_MS = 350;
const TRAVEL = 150;

/** An element: `el("div.name", { title }, ...children)`. */
export function el(spec, props = {}, ...children) {
  const [tag, ...classes] = spec.split(".");
  const node = document.createElement(tag);
  node.className = classes.join(" ");
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined) continue;
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (key === "style") node.style.cssText = value;
    else node[key] = value;
  }
  node.append(...children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false));
  return node;
}

export function svg(tag, attributes = {}, ...children) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  node.append(...children);
  return node;
}

/** What a layout builds with. One per element. */
class Ui {
  constructor(host, spec) {
    this.host = host;
    this.spec = spec;
    this.params = new Map(spec.DEF.params.map((p) => [p.key, p]));
    this.values = fullValues(spec.DEF);
    this.data = structuredClone(spec.initialData);
    this.name = spec.PRESETS[0]?.name ?? "Default";
    this.meters = new Float32Array((spec.METERS ?? []).length);
    this.views = [];
    this.pictures = [];
    this.gesture = 0;
    this.frame = 0;
    this.closeField = null;
    this.history = null;
  }

  param(key) {
    const p = this.params.get(key);
    if (!p) throw new Error(`${this.spec.DEF.name} has no parameter "${key}"`);
    return p;
  }

  // ---------------------------------------------------------------- values

  get(key) {
    return this.values[key];
  }

  /** The user sets values: `{ key: value }`, as part of the gesture under way. */
  edit(values) {
    const changes = [];
    for (const [key, value] of Object.entries(values)) {
      const v = held(this.param(key), value);
      if (v === this.values[key]) continue;
      this.values[key] = v;
      changes.push({ key, value: v });
    }
    if (!changes.length) return;
    this.refresh();
    this.emit("parameters-change", { changes, gesture: this.gesture });
  }

  /** The start of an edit that is one step to undo. */
  begin() {
    this.gesture += 1;
  }

  /** A whole edit in one. */
  set(values) {
    this.begin();
    this.edit(values);
  }

  /** The user changes the structured state (effects that have some). */
  editData(data) {
    this.data = data;
    this.refresh();
    this.emit("data-change", { data, gesture: this.gesture });
  }

  state() {
    const values = {};
    for (const p of this.spec.DEF.params) if (this.values[p.key] !== p.def) values[p.key] = this.values[p.key];
    const state = { format: "fx", effect: this.spec.DEF.name, version: 1, name: this.name, values };
    if (this.data !== undefined) state.data = structuredClone(this.data);
    return state;
  }

  load({ values, data, name }) {
    this.closeField?.(false);
    this.values = fullValues(this.spec.DEF, values);
    if (this.spec.initialData !== undefined) this.data = structuredClone(data ?? this.spec.initialData);
    this.name = name ?? "Untitled";
    this.refresh();
  }

  loadPreset(preset) {
    this.load(preset);
    this.emit("preset-change", { state: this.state() });
  }

  emit(type, detail) {
    this.host.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }

  // ---------------------------------------------------------------- redraw

  refresh() {
    this.dirty = true;
    this.frame ||= requestAnimationFrame(() => this.redraw());
  }

  redraw() {
    this.frame = 0;
    if (this.dirty) for (const view of this.views) view();
    const now = performance.now() / 1000;
    let moving = false;
    for (const picture of this.pictures) {
      if (picture.animate) moving = true;
      if (picture.animate || this.dirty || this.metersMoved) picture.paint(now);
    }
    this.dirty = this.metersMoved = false;
    if (moving && this.host.isConnected && this.host.offsetParent) this.frame = requestAnimationFrame(() => this.redraw());
  }

  /** Calls `show(now)` whenever what `read(values)` gives is not what it gave before. */
  follow(read, show) {
    let shown;
    this.views.push(() => {
      const now = read(this.values);
      const key = JSON.stringify(now);
      if (key === shown) return;
      shown = key;
      show(now);
    });
  }

  // -------------------------------------------------------------- gestures

  /** Follows a drag from a pointerdown: `move(event)` until it ends, then `end()`. */
  track(node, event, move, end) {
    node.setPointerCapture(event.pointerId);
    node.classList.add("held");
    const done = () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("lostpointercapture", done);
      node.classList.remove("held");
      end?.();
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("lostpointercapture", done);
  }

  /**
   * Makes `node` set a parameter: drag (shift for fine steps), double-click to
   * type, command- or control-click for the default.
   */
  draggable(node, key, { along = (e) => -e.clientY, travel = TRAVEL, fieldIn = node } = {}) {
    const p = this.param(key);
    let pressed = 0;
    node.title = p.help ? `${p.name}: ${p.help}` : p.name;
    node.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      this.closeField?.(true);
      if (event.metaKey || event.ctrlKey) return this.set({ [key]: p.def });
      if (event.timeStamp - pressed < DOUBLE_CLICK_MS) {
        pressed = 0;
        return this.type(key, fieldIn);
      }
      pressed = event.timeStamp;
      this.begin();
      let [from, start, fine] = [along(event), toUnit(p, this.values[key]), event.shiftKey];
      let reached = start;
      this.track(node, event, (e) => {
        if (along(e) !== from) pressed = 0;
        if (e.shiftKey !== fine) [from, start, fine] = [along(e), reached, e.shiftKey];
        reached = Math.min(1, Math.max(0, start + (along(e) - from) / (travel * (fine ? 10 : 1))));
        this.edit({ [key]: fromUnit(p, reached) });
      });
    });
  }

  /** Opens a field over `place` to type a value into. */
  type(key, place) {
    this.closeField?.(true);
    const p = this.param(key);
    const offered = textOf(p, this.values[key]);
    const field = el("input.field", { value: offered, spellcheck: false, autocomplete: "off", ariaLabel: p.name });
    const close = (take) => {
      if (this.closeField !== close) return;
      this.closeField = null;
      const typed = field.value;
      field.remove();
      place.classList.remove("typing");
      if (!take || typed === offered) return;
      const value = parseTyped(p, typed);
      if (value !== null) this.set({ [key]: value });
    };
    this.closeField = close;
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

  label(key, name) {
    return el("span.label", { textContent: name ?? this.param(key).name });
  }

  /** `size` is the dial's diameter, 24 by default. */
  knob(key, { label, size = 24 } = {}) {
    const p = this.param(key);
    const [cx, cy, r] = [size / 2 + 8, size / 2 + 3.5, size / 2];
    const at = (f, radius) => {
      const angle = (0.75 + 1.5 * f) * Math.PI;
      return `${(cx + radius * Math.cos(angle)).toFixed(2)} ${(cy + radius * Math.sin(angle)).toFixed(2)}`;
    };
    const arc = (a, b) => (b - a < 0.003 ? "" : `M${at(a, r)}A${r} ${r} 0 ${b - a > 2 / 3 ? 1 : 0} 1 ${at(b, r)}`);
    const value = svg("path", { class: "value" });
    const hand = svg("path", { class: "hand" });
    const dial = el("div.dial", {}, svg("svg", { width: size + 16, height: size + 6 }, svg("path", { class: "track", d: arc(0, 1) }), value, hand));
    const text = el("span");
    const reading = el("div.reading", {}, text);
    const zero = p.min < 0 && p.max > 0 ? toUnit(p, 0) : 0;
    this.follow((v) => v[key], (v) => {
      const f = toUnit(p, v);
      value.setAttribute("d", arc(Math.min(zero, f), Math.max(zero, f)));
      hand.setAttribute("d", `M${at(f, r * 0.25)}L${at(f, r - 3.5)}`);
      text.textContent = textOf(p, v);
    });
    this.draggable(dial, key, { fieldIn: reading });
    reading.addEventListener("dblclick", () => this.type(key, reading));
    return el("div.knob", { style: size > 30 ? `width:${size + 34}px` : undefined }, this.label(key, label), dial, reading);
  }

  /** A value in a box that fills as it rises, for whole numbers and where room is short. */
  box(key, { label, width } = {}) {
    const p = this.param(key);
    const bar = el("i");
    const text = el("span");
    const node = el("div.box", {}, bar, text);
    const zero = p.min < 0 && p.max > 0 ? toUnit(p, 0) : 0;
    this.follow((v) => v[key], (v) => {
      const f = toUnit(p, v);
      bar.style.left = `${100 * Math.min(zero, f)}%`;
      bar.style.width = `${100 * Math.abs(f - zero)}%`;
      text.textContent = textOf(p, v);
    });
    this.draggable(node, key);
    return el("div.number", { style: width ? `width:${width}px` : undefined }, this.label(key, label), node);
  }

  /** An upright fader. */
  fader(key, { label, height = 90 } = {}) {
    const p = this.param(key);
    const fill = el("i");
    const thumb = el("b");
    const rail = el("div.fader", { style: `height:${height}px` }, fill, thumb);
    const text = el("span");
    const reading = el("div.reading", {}, text);
    const zero = p.min < 0 && p.max > 0 ? toUnit(p, 0) : 0;
    this.follow((v) => v[key], (v) => {
      const f = toUnit(p, v);
      fill.style.bottom = `${100 * Math.min(f, zero)}%`;
      fill.style.height = `${100 * Math.abs(f - zero)}%`;
      thumb.style.bottom = `${100 * f}%`;
      text.textContent = textOf(p, v);
    });
    this.draggable(rail, key, { travel: height, fieldIn: reading });
    return el("div.knob", {}, this.label(key, label), rail, reading);
  }

  /** A drop-down of a parameter's choices. */
  menu(key, { label, width = 110 } = {}) {
    const p = this.param(key);
    const node = el("select", {
      title: p.help ?? p.name,
      style: `width:${width}px`,
      onchange: () => {
        this.set({ [key]: node.selectedIndex });
        // Gives the keys back to the page.
        node.blur();
      },
    }, p.choices.map((name) => el("option", { textContent: name })));
    this.follow((v) => v[key], (v) => (node.selectedIndex = v));
    return label === null ? node : el("div.number", {}, this.label(key, label), node);
  }

  button(name, press, { lit, title } = {}) {
    const node = el("button.lamp", { textContent: name, title, type: "button", onclick: press });
    // A click does not take the keys away from the page.
    node.addEventListener("pointerdown", (event) => event.preventDefault());
    if (lit) {
      this.follow(lit, (on) => {
        node.classList.toggle("lit", on);
        node.ariaPressed = String(on);
      });
    }
    return node;
  }

  /** A switch: a button lit while the parameter is on. */
  toggle(key, { label } = {}) {
    const p = this.param(key);
    return this.button(label ?? p.name, () => this.set({ [key]: this.values[key] >= 0.5 ? 0 : 1 }), { lit: (v) => v[key] >= 0.5, title: p.help ?? p.name });
  }

  /** A button for each choice. */
  segments(key, { label, vertical = false, names } = {}) {
    const p = this.param(key);
    const row = el(`div.segments${vertical ? ".upright" : ""}`, {}, (names ?? p.choices).map((name, i) =>
      this.button(name, () => this.set({ [key]: p.min + i }), { lit: (v) => v[key] === p.min + i, title: p.help ?? p.name })));
    return label === undefined ? row : el("div.stack", {}, this.label(key, label), row);
  }

  /** A button that sets a parameter to its maximum while it is pressed. */
  momentary(key, { label } = {}) {
    const p = this.param(key);
    const node = this.button(label ?? p.name, () => {}, { lit: (v) => v[key] === p.max, title: p.help ?? p.name });
    node.addEventListener("pointerdown", (event) => {
      this.set({ [key]: p.max });
      this.track(node, event, () => {}, () => this.edit({ [key]: p.min }));
    });
    return node;
  }

  // -------------------------------------------------------------- pictures

  /**
   * A canvas: `draw(c, { width, height, values, meters, data, time, accent })`
   * in CSS pixels, when something it shows may have changed, or every frame
   * with `animate`. `down(x, y, event)` may return { move(x, y, event), end() }
   * to take a drag (x and y from 0 to 1).
   */
  canvas({ width, height = 80, draw, animate = false, down, title }) {
    const node = el("canvas.picture", { title, style: `height:${height}px;${width ? `width:${width}px;flex:none` : "flex:1 1 0;min-width:0;width:0"}` });
    const c = node.getContext("2d");
    const paint = (time) => {
      const box = node.getBoundingClientRect();
      if (!box.width) return;
      const scale = devicePixelRatio || 1;
      const [w, h] = [Math.round(box.width * scale), Math.round(box.height * scale)];
      if (node.width !== w || node.height !== h) [node.width, node.height] = [w, h];
      c.setTransform(scale, 0, 0, scale, 0, 0);
      c.clearRect(0, 0, box.width, box.height);
      draw(c, { width: box.width, height: box.height, values: this.values, meters: this.meters, data: this.data, time, accent: this.spec.accent ?? "#FFA53A" });
    };
    this.pictures.push({ paint, animate });
    if (down) {
      const at = (e) => {
        const box = node.getBoundingClientRect();
        return [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height];
      };
      node.style.touchAction = "none";
      node.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        this.closeField?.(true);
        this.begin();
        const drag = down(...at(event), event);
        if (drag) this.track(node, event, (e) => drag.move?.(...at(e), e), drag.end);
      });
    }
    return node;
  }

  /** A curve over frequency: `gain(hz, values)` in dB, from 20 Hz to 20 kHz. */
  response({ gain, min = -24, max = 24, height = 80, width }) {
    return this.canvas({
      width,
      height,
      draw: (c, { width: w, height: h, values, accent }) => {
        const y = (db) => h * (1 - (Math.min(max, Math.max(min, db)) - min) / (max - min));
        c.strokeStyle = "#2E2E2E";
        c.beginPath();
        for (const hz of [100, 1000, 10000]) {
          const x = (w * Math.log10(hz / 20)) / 3;
          c.moveTo(x, 0);
          c.lineTo(x, h);
        }
        c.moveTo(0, y(0));
        c.lineTo(w, y(0));
        c.stroke();
        c.beginPath();
        for (let x = 0; x <= w; x += 2) c.lineTo(x, y(gain(20 * 1000 ** (x / w), values)));
        c.strokeStyle = accent;
        c.lineWidth = 1.5;
        c.stroke();
        c.lineTo(w, y(Math.max(min, 0)));
        c.lineTo(0, y(Math.max(min, 0)));
        c.fillStyle = `${accent}22`;
        c.fill();
      },
    });
  }

  /** Level bars for METERS, in dB; `down` for gain reduction (falls from the top). */
  meter(names, { label = "", min = -48, max = 6, height = 90, down = false } = {}) {
    const at = [names].flat().map((name) => {
      const i = this.spec.METERS.indexOf(name);
      if (i < 0) throw new Error(`no meter "${name}"`);
      return i;
    });
    const node = this.canvas({
      width: 8 * at.length + 2,
      height,
      draw: (c, { width, height: h, meters, accent }) => {
        // Nothing has been measured until the effect runs.
        if (!this.measured) return;
        at.forEach((i, k) => {
          const f = Math.min(1, Math.max(0, down ? Math.abs(meters[i]) / (max - min) : (meters[i] - min) / (max - min)));
          c.fillStyle = !down && meters[i] > 0 ? "#FF5B4A" : accent;
          const w = (width - 2) / at.length;
          c.fillRect(1 + k * w, down ? 1 : h - 1 - f * (h - 2), w - 1, f * (h - 2));
        });
      },
    });
    return label ? el("div.knob", { style: "width:auto" }, el("span.label", { textContent: label }), node) : node;
  }

  /** Text that follows the values: `read(values, meters)`. */
  text(read, { width } = {}) {
    const node = el("span.readout", { style: width ? `width:${width}px` : undefined });
    this.follow((v) => read(v, this.meters), (text) => (node.textContent = text));
    return node;
  }

  // ---------------------------------------------------------------- layout

  /** A titled panel; its children in a row. `{ grow, column }` may come last. */
  panel(title, ...children) {
    const options = this.options(children);
    return el(`section.panel${options.column ? ".column" : ""}`, { style: `flex:${options.grow ?? 0} 1 auto${options.style ? `;${options.style}` : ""}` },
      title ? el("div.heading", {}, el("span", { textContent: title }), options.head) : null, el("div.body", {}, children));
  }

  row(...children) {
    const options = this.options(children);
    return el("div.row", { style: options.style }, children);
  }

  column(...children) {
    const options = this.options(children);
    return el("div.stack", { style: options.style }, children);
  }

  space() {
    return el("span.space");
  }

  /** Takes the options off the end of a layout call's children (el flattens the rest). */
  options(children) {
    const last = children.at(-1);
    return last && typeof last === "object" && !(last instanceof Node) && !Array.isArray(last) ? children.pop() : {};
  }

  /** The title bar: presets, files, undo. */
  bar() {
    const { DEF, PRESETS } = this.spec;
    const plain = (name, title, press) => {
      const node = el("button.plain", { textContent: name, title, type: "button", onclick: press });
      node.addEventListener("pointerdown", (event) => event.preventDefault());
      return node;
    };
    const list = el("select.presets", {
      title: "presets",
      onchange: () => {
        const preset = PRESETS[Number(list.value)];
        if (preset) this.loadPreset(preset);
        list.blur();
      },
    });
    this.follow(() => this.name, (name) => {
      const now = PRESETS.findIndex((p) => p.name === name);
      const option = (p) => el("option", { textContent: p.name, value: String(PRESETS.indexOf(p)) });
      const groups = [...new Set(PRESETS.map((p) => p.group))];
      list.replaceChildren(...(now < 0 ? [el("option", { textContent: name, value: "" })] : []),
        ...groups.flatMap((group) => {
          const own = PRESETS.filter((p) => p.group === group).map(option);
          return group ? [el("optgroup", { label: group }, own)] : own;
        }));
      list.value = now < 0 ? "" : String(now);
    });
    const step = (by) => {
      const now = PRESETS.findIndex((p) => p.name === this.name);
      this.loadPreset(PRESETS[now < 0 ? 0 : (now + by + PRESETS.length) % PRESETS.length]);
    };
    const undo = plain("↶", "undo", () => this.emit("history-request", { action: "undo" }));
    const redo = plain("↷", "redo", () => this.emit("history-request", { action: "redo" }));
    this.follow(() => this.history, (history) => {
      undo.hidden = redo.hidden = !history;
      undo.disabled = !history?.canUndo;
      redo.disabled = !history?.canRedo;
    });
    return el("header", {}, el("span.title", { textContent: DEF.title }),
      PRESETS.length ? [plain("<", "previous preset", () => step(-1)), list, plain(">", "next preset", () => step(1))] : [],
      undo, redo, this.space(), el("span.credit", { textContent: DEF.credit ?? "" }));
  }
}

/** Defines the element once; gives its class. */
export function defineFxEditor(tag, spec) {
  const known = customElements.get(tag);
  if (known) return known;
  class FxEditor extends HTMLElement {
    #ui = new Ui(this, spec);

    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      const ui = this.#ui;
      const body = el("div.editor", { style: `--accent:${spec.accent ?? "#FFA53A"};min-width:${spec.width ?? 480}px;max-width:${spec.maxWidth ?? Math.round((spec.width ?? 480) * 1.35)}px` }, ui.bar());
      for (const part of [spec.layout(ui)].flat()) body.append(part);
      this.shadowRoot.append(el("style", { textContent: STYLE + (spec.style ?? "") }), body);
      new ResizeObserver(() => ui.refresh()).observe(this);
      ui.refresh();
    }

    connectedCallback() {
      // Drawn before it is first seen: no blank frame.
      const ui = this.#ui;
      cancelAnimationFrame(ui.frame);
      ui.dirty = true;
      ui.redraw();
    }

    disconnectedCallback() {
      this.#ui.closeField?.(false);
    }

    getState() {
      return this.#ui.state();
    }

    getParameterValues() {
      return { ...this.#ui.values };
    }

    loadState(state) {
      this.#ui.load(typeof state === "string" ? JSON.parse(state) : state);
    }

    setParameters(changes) {
      const ui = this.#ui;
      const pairs = Array.isArray(changes) ? changes.map(({ key, value }) => [key, value]) : Object.entries(changes);
      for (const [key, value] of pairs) if (ui.params.has(key) && Number.isFinite(value)) ui.values[key] = held(ui.param(key), value);
      ui.refresh();
    }

    get historyState() {
      return this.#ui.history;
    }

    set historyState(state) {
      this.#ui.history = state;
      this.#ui.refresh();
    }

    get meters() {
      return this.#ui.meters;
    }

    set meters(values) {
      const ui = this.#ui;
      ui.meters = values;
      ui.measured = true;
      ui.metersMoved = true;
      ui.frame ||= requestAnimationFrame(() => ui.redraw());
    }
  }
  customElements.define(tag, FxEditor);
  return FxEditor;
}

export { fromUnit, held, isStepped, textOf, toUnit };

const STYLE = `
:host { display: block; overflow-x: auto; font: 10px/13px "Fira Sans", "Inter", system-ui, sans-serif; color: #DCDCDC; color-scheme: dark; user-select: none; -webkit-user-select: none; }
:host([hidden]), [hidden] { display: none !important; }
* { box-sizing: border-box; }
.editor { --control: #1C1C1C; --hover: #343434; --inset: #141414; --dim: #9C9C9C; --faint: #6A6A6A;
  display: flex; flex-direction: column; gap: 4px; padding: 6px; margin: 0 auto; background: #181818; border-radius: 4px; }
header { display: flex; align-items: center; gap: 4px; height: 24px; padding: 0 4px; }
.title { font-size: 12px; font-weight: 700; letter-spacing: 0.04em; margin-right: 12px; white-space: nowrap; text-transform: uppercase; }
.credit { color: var(--faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.space { flex: 1; }
button { font: inherit; border: 0; color: inherit; cursor: pointer; }
button:focus-visible, select:focus-visible { outline: 1px solid var(--accent); }
.plain { font-size: 11px; padding: 3px 8px; border-radius: 2px; background: #2A2A2A; }
.plain:hover:enabled { background: var(--hover); }
.plain:disabled { color: var(--faint); cursor: default; }
select { font: inherit; font-size: 11px; height: 18px; padding: 0 4px; border: 0; border-radius: 2px; background: var(--control); color: inherit; }
select:hover { background: var(--hover); }
.presets { width: 190px; height: 20px; }
.panel { background: #2A2A2A; border-radius: 3px; padding: 8px; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.heading { display: flex; align-items: center; gap: 8px; font-weight: 700; letter-spacing: 0.04em; white-space: nowrap; }
.body { flex: 1; display: flex; align-items: center; gap: 8px; min-width: 0; }
.column > .body { flex-direction: column; align-items: stretch; }
.row { display: flex; align-items: stretch; gap: 4px; min-width: 0; }
.panel .row { align-items: center; gap: 8px; }
.stack { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.label { color: var(--dim); white-space: nowrap; }
.readout { white-space: pre; color: var(--dim); }
.picture { display: block; background: var(--inset); border-radius: 2px; }
.knob { width: 52px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 1px; }
.dial { cursor: ns-resize; touch-action: none; }
.dial svg { display: block; }
.dial path { fill: none; stroke-width: 3; }
.dial .track { stroke: #4A4A4A; }
.dial:hover .track, .dial.held .track { stroke: #5A5A5A; }
.dial .value { stroke: var(--accent); }
.dial .hand { stroke: #DCDCDC; stroke-width: 1.8; stroke-linecap: round; }
.reading { position: relative; width: 100%; height: 13px; text-align: center; white-space: nowrap; }
.typing > :not(.field) { visibility: hidden; }
.field { position: absolute; inset: -1px 0; width: 100%; padding: 0 2px; font: inherit; text-align: center; color: #DCDCDC; background: var(--inset); border: 1px solid var(--accent); border-radius: 2px; outline: 0; user-select: text; -webkit-user-select: text; }
.number { display: flex; align-items: center; gap: 6px; }
.number .label { flex: none; }
.box { position: relative; flex: 1; min-width: 52px; height: 16px; border-radius: 2px; overflow: hidden; background: var(--control); text-align: center; line-height: 16px; cursor: ns-resize; touch-action: none; }
.box:hover, .box.held { background: #242424; }
.box i { position: absolute; inset: 1px auto 1px 0; background: var(--accent); opacity: 0.34; }
.box span { position: relative; }
.box .field { inset: 0; height: 100%; }
.fader { position: relative; width: 6px; margin: 4px 0; border-radius: 3px; background: var(--inset); cursor: ns-resize; touch-action: none; }
.fader::before { content: ""; position: absolute; inset: -5px -14px; }
.fader i { position: absolute; left: 0; width: 100%; border-radius: 3px; background: var(--accent); opacity: 0.6; }
.fader b { position: absolute; left: -7px; width: 20px; height: 8px; margin-bottom: -4px; border-radius: 2px; background: #DCDCDC; }
.lamp { font-weight: 700; padding: 2px 7px; min-height: 17px; border-radius: 2px; background: var(--control); color: var(--dim); white-space: nowrap; }
.lamp:hover { background: var(--hover); }
.lamp.lit { background: var(--accent); color: var(--inset); }
.segments { display: flex; gap: 2px; }
.segments.upright { flex-direction: column; }
`;
