import { defineFxEditor, el, svg } from "../kit/fx-editor.js";
import { ALGORITHMS, CATEGORIES } from "./algorithms.js";
import { DEF, METERS, PRESETS, SLOTS, valuesFor } from "./def.js";
import { HELP } from "./help.js";

export const registerAirwindowsEditor = () => defineFxEditor("airwindows-editor", {
  DEF, PRESETS, METERS, width: 760, accent: "#B9C46A",
  layout: (ui) => {
    const notes = el("div.notes");
    const more = el("section.panel", { hidden: true }, notes);
    ui.follow((v) => v.algorithm, (index) => {
      // The first line is the title, which says what the menu and the line say.
      notes.textContent = HELP[ALGORITHMS[index].id].replace(/^.*\n+/, "");
      notes.scrollTop = 0;
    });
    return [
      ui.row(
        ui.panel("Algorithm", chooser(ui, more), { column: true }),
        knobs(ui),
        ui.panel("Out", ui.meter(["inL", "inR"], { label: "In", height: 76 }), ui.knob("mix"), ui.knob("output"), ui.meter(["outL", "outR"], { label: "Out", height: 76 })),
      ),
      more,
    ];
  },
  style: `
    .chooser { width: 226px; }
    .chooser select { flex: 1; min-width: 0; height: 20px; font-weight: 700; }
    .chooser .row { gap: 4px; }
    .line { height: 52px; color: var(--dim); font-size: 11px; line-height: 13px; }
    .notes { height: 150px; overflow-y: auto; white-space: pre-wrap; font-size: 11px; line-height: 15px; padding-right: 8px; user-select: text; -webkit-user-select: text; }
    .slots { flex: 1; display: grid; justify-content: space-evenly; align-content: center; gap: 6px 4px; min-height: 116px; }
    .slots .knob { width: 68px; }
    .steps { display: grid; grid-auto-flow: column; gap: 2px; margin-top: 2px; }
    .steps .lamp { text-align: left; }
  `,
});

/** The menu, by category; a choice brings its algorithm's own values, in one edit. */
function chooser(ui, more) {
  const choose = (index) => {
    ui.name = ALGORITHMS[index].id;  // no longer the preset
    ui.set(valuesFor(index));
  };
  const menu = el("select", {
    title: "Algorithm",
    onchange: () => {
      choose(Number(menu.value));
      menu.blur();
    },
  }, CATEGORIES.map((category) => el("optgroup", { label: category },
    ALGORITHMS.flatMap((a, i) => (a.category === category ? [el("option", { textContent: a.id, value: String(i) })] : [])))));
  const order = CATEGORIES.flatMap((category) => ALGORITHMS.flatMap((a, i) => (a.category === category ? [i] : [])));
  const step = (by) => choose(order[(order.indexOf(ui.get("algorithm")) + by + order.length) % order.length]);
  const line = el("div.line");
  ui.follow((v) => v.algorithm, (index) => {
    menu.value = String(index);
    line.textContent = ALGORITHMS[index].line;
  });
  const question = ui.button("?", () => {
    more.hidden = !more.hidden;
    question.classList.toggle("lit", !more.hidden);
    question.ariaExpanded = String(!more.hidden);
  }, { title: "the author's notes" });
  return el("div.stack.chooser", {}, ui.row(ui.button("<", () => step(-1), { title: "previous algorithm" }), menu, ui.button(">", () => step(1), { title: "next algorithm" }), question), line);
}

/** The chosen algorithm's own controls, on p1 and up. */
function knobs(ui) {
  const grid = el("div.slots");
  const title = el("span");
  let shown = -1;
  let cells = [];
  ui.follow((v) => [v.algorithm, ...SLOTS.map((key) => v[key])], ([index, ...values]) => {
    if (index !== shown) {
      ui.closeField?.(false);
      shown = index;
      const { id, category, params } = ALGORITHMS[index];
      title.textContent = `${category}: ${id}`;
      const across = params.length > 5 ? Math.ceil(params.length / 2) : params.length;
      grid.style.gridTemplateColumns = `repeat(${across}, auto)`;
      cells = params.map((p, i) => (p.choices && p.choices.length <= 8 ? steps(ui, SLOTS[i], p) : knob(ui, SLOTS[i], p, params.length > 5 ? 24 : 40)));
      grid.replaceChildren(...cells.map((cell) => cell.node));
    }
    cells.forEach((cell, i) => cell.show(values[i]));
  });
  const panel = ui.panel(" ", grid, { grow: 1 });
  panel.querySelector(".heading").replaceChildren(title);
  return panel;
}

/** A button for each step. */
function steps(ui, key, p) {
  const last = p.choices.length - 1;
  const at = (v) => stepAt(p, v);
  const buttons = p.choices.map((name, i) => ui.button(name, () => ui.set({ [key]: i / last }), { title: p.help ?? p.name }));
  const node = el("div.knob", { style: "width:auto" }, el("span.label", { textContent: p.name }),
    el("div.steps", { style: `grid-template-rows:repeat(${Math.min(5, last > 4 ? Math.ceil((last + 1) / 2) : 5)},auto)` }, buttons));
  return { node, show: (v) => buttons.forEach((button, i) => {
    button.classList.toggle("lit", i === at(v));
    button.ariaPressed = String(i === at(v));
  }) };
}

// Where the plugins cut a value into steps: just under n times it.
const stepAt = (p, v) => Math.min(p.choices.length - 1, Math.floor(v * (p.choices.length - 0.001)));

/** The kit's knob, for a parameter whose name, text and default are the algorithm's. */
function knob(ui, key, p, size) {
  const [cx, cy, r] = [size / 2 + 8, size / 2 + 3.5, size / 2];
  const point = (f, radius) => {
    const angle = (0.75 + 1.5 * f) * Math.PI;
    return `${(cx + radius * Math.cos(angle)).toFixed(2)} ${(cy + radius * Math.sin(angle)).toFixed(2)}`;
  };
  const arc = (a, b) => (b - a < 0.003 ? "" : `M${point(a, r)}A${r} ${r} 0 ${b - a > 2 / 3 ? 1 : 0} 1 ${point(b, r)}`);
  const value = svg("path", { class: "value" });
  const hand = svg("path", { class: "hand" });
  const dial = el("div.dial", { title: p.help ? `${p.name}: ${p.help}` : p.name },
    svg("svg", { width: size + 16, height: size + 6 }, svg("path", { class: "track", d: arc(0, 1) }), value, hand));
  const text = el("span");
  const reading = el("div.reading", {}, text);
  const zero = p.mid ? 0.5 : p.a < 0 && p.a + p.b > 0 ? -p.a / p.b : 0;
  const held = (v) => (p.choices ? Math.round(v * (p.choices.length - 1)) / (p.choices.length - 1) : v);

  const type = () => {
    ui.closeField?.(true);
    const offered = textOf(p, ui.get(key));
    const field = el("input.field", { value: offered, spellcheck: false, autocomplete: "off", ariaLabel: p.name });
    const close = (take) => {
      if (ui.closeField !== close) return;
      ui.closeField = null;
      const typed = field.value;
      field.remove();
      reading.classList.remove("typing");
      const v = take && typed !== offered ? parse(p, typed) : null;
      if (v !== null) ui.set({ [key]: v });
    };
    ui.closeField = close;
    field.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Enter") close(true);
      else if (event.key === "Escape") close(false);
    });
    field.addEventListener("blur", () => close(true));
    reading.classList.add("typing");
    reading.append(field);
    field.focus({ preventScroll: true });
    field.select();
  };

  let pressed = -Infinity;
  dial.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    ui.closeField?.(true);
    if (event.metaKey || event.ctrlKey) return ui.set({ [key]: p.def });
    if (event.timeStamp - pressed < 350) {
      pressed = -Infinity;
      return type();
    }
    pressed = event.timeStamp;
    ui.begin();
    let [from, start, fine] = [event.clientY, ui.get(key), event.shiftKey];
    let reached = start;
    ui.track(dial, event, (e) => {
      if (e.clientY !== from) pressed = -Infinity;
      if (e.shiftKey !== fine) [from, start, fine] = [e.clientY, reached, e.shiftKey];
      reached = Math.min(1, Math.max(0, start + (from - e.clientY) / (fine ? 1500 : 150)));
      // A drag goes on for a moment if its knob is taken away by a new algorithm.
      if (dial.isConnected) ui.edit({ [key]: held(reached) });
    });
  });
  reading.addEventListener("dblclick", type);

  return {
    node: el("div.knob", {}, el("span.label", { textContent: p.name }), dial, reading),
    show: (v) => {
      value.setAttribute("d", arc(Math.min(zero, v), Math.max(zero, v)));
      hand.setAttribute("d", `M${point(v, r * 0.25)}L${point(v, r - 3.5)}`);
      text.textContent = textOf(p, v);
    },
  };
}

const SHAPES = {
  x: [(x) => x, (y) => y],
  x2: [(x) => x * x, (y) => Math.sqrt(y)],
  x4: [(x) => x ** 4, (y) => y ** 0.25],
  dB: [(x) => 20 * Math.log10(x), (y) => 10 ** (y / 20)],
};

/** What the plugin itself would say, rounded. */
function textOf(p, v) {
  if (p.choices) return p.choices[stepAt(p, v)];
  const n = p.a + p.b * SHAPES[p.shape][0](v);
  if (n === -Infinity) return `-inf ${p.unit}`;
  const digits = p.unit === "%" || p.unit === "taps" || Math.abs(n) >= 100 ? 0 : Math.abs(n) >= 10 || p.unit === "dB" || p.unit === "bit" ? 1 : 2;
  const shown = n.toFixed(digits).replace(/^-(0\.?0*)$/, "$1");
  return `${p.a < 0 && Number(shown) > 0 ? "+" : ""}${shown}${p.unit ? ` ${p.unit}` : ""}`;
}

function parse(p, typed) {
  const t = typed.trim().toLowerCase().replaceAll(",", ".");
  if (p.choices) {
    const at = p.choices.findIndex((name) => name.toLowerCase() === t);
    return at < 0 ? null : at / (p.choices.length - 1);
  }
  if (t.startsWith("-inf")) return p.shape === "dB" ? 0 : null;
  const n = /^[+-]?(\d+\.?\d*|\.\d+)/.exec(t);
  if (!n) return null;
  const v = SHAPES[p.shape][1](Math.max((Number(n[0]) - p.a) / p.b, p.shape === "x" || p.shape === "dB" ? -Infinity : 0));
  return Math.min(1, Math.max(0, v));
}
