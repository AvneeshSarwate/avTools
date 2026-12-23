import { defineFxEditor, el, fromUnit, held, svg, textOf, toUnit } from "../kit/fx-editor.js";
import { parseTyped } from "../kit/fx-values.js";
import { DEF, listNodes, MAX_NODES, METERS, NODE_PARAMS, PRESETS, RHYTHMS, rhythmAt } from "./def.js";

const ACCENT = "#4CC9B4";
const PARAMS = new Map(NODE_PARAMS.map((p) => [p.key, p]));
const SIDES = ["left", "right"];
const valueOf = (node, key) => node[key] ?? PARAMS.get(key).def;
/** The middle of a note length's stretch of a knob. */
const rhythmValue = (p, i) => fromUnit(p, Math.min(1, ((i + 0.5) / 18) ** (2 / 3)));

export const registerDelayMatrixEditor = () => defineFxEditor("delay-matrix-editor", {
  DEF, PRESETS, METERS, width: 1020, maxWidth: 1060, accent: ACCENT, initialData: PRESETS[0].data,
  layout: (ui) => {
    const tree = new Tree(ui);
    const k = (key) => nodeKnob(tree, PARAMS.get(key));
    const nodePanel = (name, ...children) => {
      const panel = ui.panel(name, ...children);
      ui.follow(() => tree.node() === null, (none) => panel.classList.toggle("idle", none));
      return panel;
    };
    const first = (panel) => {
      const title = panel.querySelector(".heading span");
      ui.follow(() => tree.selectedName(), (name) => (title.textContent = name));
      return panel;
    };
    const flag = (key, name, help) => tree.button(name, () => tree.change((node) => (node[key] = !node[key])), (node) => !!node?.[key], help);
    return [
      ui.panel("Tree", map(tree), {
        column: true,
        head: el("div.tools", {},
          tree.button("+ Node", () => tree.add(), null, "a new node after the selected one"),
          tree.button("Delete", () => tree.remove(), null, "the selected node, and all that come after it"),
          tree.button("Solo", () => tree.solo(), (node) => !!node && ui.data.solo === node.id, "hear only this node; the others still feed it"),
          flag("mute", "Mute", "not heard itself, but still feeds the nodes after it"),
          tree.button("Randomise", () => tree.randomise(), null, "all settings of all nodes, but for pitch and modulation rate"),
          count(ui),
          el("span.hint", { textContent: "drag: time and pan · double-click: new node · alt-click: solo · ⌘-click: delete" })),
      }),
      ui.row(
        first(nodePanel("Node", k("delay"), k("pan"), k("feedback"), k("gain"), { grow: 1 })),
        nodePanel("Tone", k("lpf"), k("hpf")),
        nodePanel("Colour", k("pitch"), k("diffusion"), k("distortion"), k("reverse")),
        nodePanel("Modulation", k("modRate"), k("delayMod"), k("panMod"), flag("lfoSync", "Sync", "the modulation rate becomes a note length")),
        nodePanel("Hold", ui.column(flag("holdDelay", "Delay", "insanity leaves this node's delay alone"), flag("holdPan", "Pan", "insanity leaves this node's pan alone"))),
      ),
      ui.row(
        ui.panel("All nodes", ...["time", "feedback", "highCut", "lowCut", "pitch", "diffusion", "drive", "modDepth", "modRate", "width"].map((key) => ui.knob(key)), { grow: 1 }),
        ui.panel("Insanity", ui.knob("insanity", { label: "Amount" }), ui.column(ui.segments("after"),
          ui.button("Keep", () => tree.keep(), { title: "makes the places the nodes have wandered to the ones they are set to" }))),
        ui.panel("Out", ui.column(ui.menu("type", { label: null, width: 96 }), ui.row(ui.toggle("sync"), ui.momentary("clear"))),
          ui.knob("dry"), ui.knob("wet"), ui.toggle("comp", { label: "Auto" })),
      ),
    ];
  },
  style: `
.tools { display: flex; align-items: center; gap: 4px; flex: 1; font-weight: 400; letter-spacing: 0; min-width: 0; }
.hint, .count { color: var(--faint); overflow: hidden; text-overflow: ellipsis; }
.count { color: var(--dim); margin: 0 auto 0 8px; }
.idle > .body { opacity: 0.35; }
.ndial { cursor: ns-resize; touch-action: none; }
.ndial svg { display: block; }
.ndial path { fill: none; stroke-width: 3; }
.ndial .track { stroke: #4A4A4A; }
.ndial:hover .track, .ndial.held .track { stroke: #5A5A5A; }
.ndial .value { stroke: var(--accent); }
.ndial .hand { stroke: #DCDCDC; stroke-width: 1.8; stroke-linecap: round; }
.picture:focus { outline: 0; }
.panel .stack { gap: 4px; }
.panel .stack .row { gap: 4px; }
`,
});

const count = (ui) => {
  const node = el("span.count");
  ui.follow(() => listNodes(ui.data).length, (n) => (node.textContent = `${n} of ${MAX_NODES}`));
  return node;
};

/** The tree being edited (ui.data) and which node is selected: an id, "left" or "right". */
class Tree {
  constructor(ui) {
    this.ui = ui;
    this.at = null;
  }

  /** The selected node, or null while it is an input. */
  node() {
    const list = listNodes(this.ui.data);
    const node = list.find(({ node }) => node.id === this.at)?.node;
    if (node || SIDES.includes(this.at)) return node ?? null;
    return list[0]?.node ?? null;
  }

  selectedName() {
    const node = this.node();
    if (node) return `Node ${listNodes(this.ui.data).findIndex((x) => x.node === node) + 1}`;
    return `${this.side() === "left" ? "Left" : "Right"} input`;
  }

  /** The input selected. */
  side() {
    return SIDES.includes(this.at) ? this.at : "left";
  }

  select(at) {
    this.at = at;
    this.ui.refresh();
  }

  button(name, press, lit, title) {
    return this.ui.button(name, () => {
      this.ui.begin();
      press();
    }, { title, lit: lit ? () => lit(this.node()) : undefined });
  }

  /** Changes the selected node, or that with an id. */
  change(edit, id = this.node()?.id) {
    const data = structuredClone(this.ui.data);
    const node = listNodes(data).find((x) => x.node.id === id)?.node;
    if (!node) return;
    edit(node, data);
    this.ui.editData(data);
  }

  add(values, parent = this.node()?.id ?? this.side()) {
    const data = structuredClone(this.ui.data);
    const list = listNodes(data);
    if (list.length >= MAX_NODES) return null;
    const siblings = SIDES.includes(parent) ? (data[parent] ??= []) : (list.find((x) => x.node.id === parent).node.children ??= []);
    const id = 1000 + Math.floor(Math.random() * 2 ** 31);
    // Not on top of another.
    const free = [0, 0.5, -0.5, 0.8, -0.8, 0.25, -0.25].find((pan) => !siblings.some((s) => Math.abs(valueOf(s, "pan") - pan) < 0.1)) ?? 0;
    siblings.push({ id, delay: 200, pan: free, ...values });
    this.at = id;
    this.ui.editData(data);
    return id;
  }

  remove(id = this.node()?.id) {
    const data = structuredClone(this.ui.data);
    const list = listNodes(data);
    const found = list.find((x) => x.node.id === id);
    if (!found) return;
    const parent = found.parent < 2 ? null : list[found.parent - 2].node;
    const siblings = parent ? parent.children : data[SIDES[found.parent]];
    siblings.splice(siblings.indexOf(found.node), 1);
    if (!listNodes(data).some(({ node }) => node.id === data.solo)) data.solo = null;
    this.at = parent?.id ?? SIDES[found.parent];
    this.ui.editData(data);
  }

  solo(id = this.node()?.id) {
    this.change((node, data) => (data.solo = data.solo === id ? null : id), id);
  }

  randomise() {
    const data = structuredClone(this.ui.data);
    for (const { node } of listNodes(data)) for (const p of NODE_PARAMS) if (p.key !== "pitch" && p.key !== "modRate") node[p.key] = fromUnit(p, Math.random());
    this.ui.editData(data);
  }

  /** How far insanity has taken a node, and its modulation. */
  drift(index) {
    const m = this.ui.meters.subarray(5 * index, 5 * index + 5);
    return m.length === 5 ? { delay: m[0], pan: m[1], modDelay: m[2], modPan: m[3], level: m[4] } : { delay: 0, pan: 0, modDelay: 0, modPan: 0, level: 0 };
  }

  /** Sets nodes to where insanity has taken them: all, or one. */
  settle(data, id) {
    for (const { node, index } of listNodes(data)) {
      if (id !== undefined && node.id !== id) continue;
      const d = this.drift(index);
      if (d.delay) node.delay = held(PARAMS.get("delay"), valueOf(node, "delay") + d.delay);
      if (d.pan) node.pan = held(PARAMS.get("pan"), valueOf(node, "pan") + d.pan);
      // Until the next reading.
      this.ui.meters[5 * index] = this.ui.meters[5 * index + 1] = 0;
    }
  }

  keep() {
    this.ui.begin();
    const data = structuredClone(this.ui.data);
    this.settle(data);
    this.ui.editData(data);
  }
}

/** A knob for a parameter of the selected node: ui.knob's looks and gestures; with alt, all nodes move along. */
function nodeKnob(tree, p) {
  const { ui } = tree;
  const [cx, cy, r] = [20, 15.5, 12];
  const spot = (f, radius) => {
    const angle = (0.75 + 1.5 * f) * Math.PI;
    return `${(cx + radius * Math.cos(angle)).toFixed(2)} ${(cy + radius * Math.sin(angle)).toFixed(2)}`;
  };
  const arc = (a, b) => (b - a < 0.003 ? "" : `M${spot(a, r)}A${r} ${r} 0 ${b - a > 2 / 3 ? 1 : 0} 1 ${spot(b, r)}`);
  const value = svg("path", { class: "value" });
  const hand = svg("path", { class: "hand" });
  const dial = el("div.ndial", { title: `${p.name}${p.help ? `: ${p.help}` : ""} (alt-drag: all nodes)` },
    svg("svg", { width: 40, height: 30 }, svg("path", { class: "track", d: arc(0, 1) }), value, hand));
  const text = el("span");
  const reading = el("div.reading", {}, text);
  const zero = p.min < 0 ? toUnit(p, 0) : 0;
  const synced = (node) => (p.key === "delay" ? ui.get("sync") >= 0.5 : p.key === "modRate" && !!node?.lfoSync);
  const shown = (node) => {
    const v = valueOf(node, p.key);
    if (synced(node)) return RHYTHMS[rhythmAt(toUnit(p, v))][0];
    if (p.key === "pan") return Math.abs(v) < 0.005 ? "mid" : `${v < 0 ? "L" : "R"} ${Math.round(100 * Math.abs(v))}`;
    return textOf(p, v);
  };
  ui.follow(() => {
    const node = tree.node() ?? {};
    return [valueOf(node, p.key), shown(node), tree.node() !== null];
  }, ([v, name, there]) => {
    const f = toUnit(p, v);
    value.setAttribute("d", there ? arc(Math.min(zero, f), Math.max(zero, f)) : "");
    hand.setAttribute("d", `M${spot(f, r * 0.25)}L${spot(f, r - 3.5)}`);
    text.textContent = there ? name : "–";
  });

  const type = () => {
    const node = tree.node();
    if (!node) return;
    ui.closeField?.(true);
    const offered = shown(node);
    const field = el("input.field", { value: offered, spellcheck: false, autocomplete: "off", ariaLabel: p.name });
    const close = (take) => {
      if (ui.closeField !== close) return;
      ui.closeField = null;
      const typed = field.value.trim();
      field.remove();
      reading.classList.remove("typing");
      if (!take || typed === offered) return;
      const side = p.key === "pan" ? /^(l|r|mid)\s*([\d.]*)$/i.exec(typed) : null;
      const note = synced(node) ? RHYTHMS.findIndex(([name]) => name.toLowerCase() === typed.toLowerCase().replace(/^(\d+\/\d+)\s*([dt])$/, "$1 $2")) : -1;
      const v = note >= 0 ? rhythmValue(p, note)
        : side ? held(p, (side[1].toLowerCase() === "l" ? -1 : 1) * (Number(side[2]) || 0) / 100)
        : synced(node) ? null : parseTyped(p, typed);
      if (v === null) return;
      ui.begin();
      tree.change((n) => (n[p.key] = v), node.id);
    };
    ui.closeField = close;
    field.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Enter") close(true);
      else if (event.key === "Escape") close(false);
    });
    field.addEventListener("blur", () => close(true));
    field.addEventListener("pointerdown", (event) => event.stopPropagation());
    reading.classList.add("typing");
    reading.append(field);
    field.focus({ preventScroll: true });
    field.select();
  };

  let pressed = 0;
  dial.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    ui.closeField?.(true);
    const node = tree.node();
    if (!node) return;
    ui.begin();
    if (event.metaKey || event.ctrlKey) return tree.change((n) => (n[p.key] = p.def));
    if (event.timeStamp - pressed < 350) {
      pressed = 0;
      return type();
    }
    pressed = event.timeStamp;
    const starts = new Map(listNodes(ui.data).map(({ node }) => [node.id, toUnit(p, valueOf(node, p.key))]));
    let [from, start, fine, moved] = [event.clientY, 0, event.shiftKey, 0];
    ui.track(dial, event, (e) => {
      if (e.clientY !== from) pressed = 0;
      if (e.shiftKey !== fine) [from, start, fine] = [e.clientY, moved, e.shiftKey];
      const own = starts.get(node.id);
      moved = Math.min(1 - own, Math.max(-own, start + (from - e.clientY) / (150 * (fine ? 10 : 1))));
      tree.change((_, data) => {
        for (const { node: n } of listNodes(data)) {
          if (n.id === node.id || (event.altKey && starts.has(n.id))) n[p.key] = fromUnit(p, starts.get(n.id) + moved);
        }
      }, node.id);
    });
  });
  reading.addEventListener("dblclick", type);
  return el("div.knob", {}, el("span.label", { textContent: p.name }), dial, reading);
}

// -------------------------------------------------------------------- the map

const [HEIGHT, LEFT, RIGHT, AXIS] = [330, 58, 18, 16];
const SCALES = [500, 750, 1000, 1500, 2000, 3000, 4000, 6000, 8000, 12000, 16000, 24000, 32000, 48000, 64000, 128000];
const BEATS = [1, 2, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 256];

/**
 * When each node is first heard, from left to right, and where, from top (left)
 * to bottom (right); a lane for each input. The rings are its repeats.
 */
function map(tree) {
  const { ui } = tree;
  let [spots, inputs, plus, span, holding, size, pressed] = [[], [], null, 1000, false, [1, 1], 0];
  const sync = () => ui.get("sync") >= 0.5;
  /** A node's own delay: ms, or quarter notes. */
  const lengthOf = (ms) => (sync() ? RHYTHMS[rhythmAt(toUnit(PARAMS.get("delay"), ms))][1] : ms) * ui.get("time");
  const laneHeight = () => (size[1] - AXIS) / 2;
  const half = () => laneHeight() / 2 - 20;

  const draw = (c, { width, height, data }) => {
    size = [width, height];
    const list = listNodes(data);
    const chosen = tree.node();
    const arrivals = [];
    for (const { node, parent, index } of list) {
      const d = tree.drift(index);
      const own = lengthOf(Math.max(0, valueOf(node, "delay") + d.delay + (sync() ? 0 : d.modDelay)));
      arrivals.push({ own, at: (parent < 2 ? 0 : arrivals[parent - 2].at) + own, lane: parent < 2 ? parent : arrivals[parent - 2].lane, set: 0 });
      arrivals[index].set = (parent < 2 ? 0 : arrivals[parent - 2].set) + lengthOf(valueOf(node, "delay"));
    }
    if (!holding) {
      const last = 1.1 * Math.max(0, ...arrivals.map((a) => Math.max(a.set, a.at)));
      const scales = sync() ? BEATS : SCALES;
      const fits = scales.find((s) => s >= last) ?? last;
      // Not to and fro while nodes wander about the edge.
      if (fits > span || !scales.includes(span) || last < 0.85 * fits || fits < span / 2) span = fits;
    }
    const lane = laneHeight();
    const x = (t) => LEFT + (t / span) * (width - LEFT - RIGHT);
    const y = (side, pan) => lane * (side + 0.5) + Math.max(-1, Math.min(1, pan)) * half();

    // The ground: lanes and time.
    c.font = '10px "Fira Sans", "Inter", system-ui, sans-serif';
    c.textBaseline = "middle";
    c.fillStyle = "#1A1A1A";
    c.fillRect(0, lane, width, lane);
    const steps = sync() ? (span <= 8 ? span : span <= 32 ? span / 2 : 8) : span % 1500 === 0 && span !== 1500 ? 6 : span === 1500 || span === 750 ? 6 : span === 1000 || span === 500 ? 5 : 8;
    c.textAlign = "center";
    for (let i = 0; i <= steps; i += 1) {
      const t = (span * i) / steps;
      c.fillStyle = "#262626";
      c.fillRect(Math.round(x(t)), 0, 1, 2 * lane);
      c.fillStyle = "#7A7A7A";
      const label = sync() ? `${+t.toFixed(2)}${i === steps ? " beats" : ""}` : t >= 1000 || i === steps ? `${+(t / 1000).toFixed(2)} s` : `${Math.round(t)} ms`;
      c.textAlign = i === steps ? "right" : "center";
      c.fillText(label, i === steps ? width - 4 : x(t), height - AXIS / 2);
    }
    inputs = SIDES.map((side, i) => ({ side, x: 30, y: y(i, 0) }));
    for (const [i, { side, x: ix, y: iy }] of inputs.entries()) {
      c.strokeStyle = "#2E2E2E";
      c.setLineDash([2, 4]);
      c.beginPath();
      c.moveTo(ix + 14, iy);
      c.lineTo(width - RIGHT, iy);
      c.stroke();
      c.setLineDash([]);
      c.textAlign = "left";
      c.fillStyle = "#7A7A7A";
      c.fillText("pan L", 6, y(i, -1));
      c.fillText("pan R", 6, y(i, 1));
      const lit = chosen === null && tree.side() === side;
      c.fillStyle = lit ? ACCENT : "#3A3A3A";
      c.beginPath();
      c.roundRect(ix - 24, iy - 9, 48, 18, 3);
      c.fill();
      c.textAlign = "center";
      c.fillStyle = lit ? "#141414" : "#DCDCDC";
      c.fillText(i ? "Right in" : "Left in", ix, iy + 0.5);
    }

    // The nodes.
    spots = list.map(({ node, parent, index }) => {
      const a = arrivals[index];
      const d = tree.drift(index);
      return { node, parent, index, lane: a.lane, own: a.own, at: a.at, level: d.level, x: x(a.at), y: y(a.lane, valueOf(node, "pan") + d.pan + d.modPan),
        quiet: node.mute || (data.solo !== null && data.solo !== undefined && data.solo !== node.id) };
    });
    c.lineWidth = 1.5;
    for (const s of spots) {
      const from = s.parent < 2 ? { x: inputs[s.parent].x + 24, y: inputs[s.parent].y } : spots[s.parent - 2];
      c.strokeStyle = `${ACCENT}${s.quiet ? "40" : "80"}`;
      c.beginPath();
      c.moveTo(from.x, from.y);
      c.lineTo(s.x, s.y);
      c.stroke();
    }
    for (const s of spots) {
      const fb = Math.min(valueOf(s.node, "feedback") * (valueOf(s.node, "feedback") >= 0.99 ? 1 : ui.get("feedback")), 0.99);
      const step = Math.max(s.own, span / 200);
      let level = fb;
      for (let t = s.at + step; t <= span && level > 0.04; t += step, level *= fb) {
        c.globalAlpha = (s.quiet ? 0.3 : 1) * Math.min(1, 0.15 + level * 0.8);
        c.strokeStyle = ACCENT;
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(x(t), s.y, 1.5 + 3 * level, 0, 7);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
    plus = null;
    for (const s of [...spots].sort((a, b) => (a.node === chosen) - (b.node === chosen))) {
      const mine = s.node === chosen;
      const glow = Math.min(1, Math.sqrt(Math.max(0, s.level)));
      if (glow > 0.03 && !s.quiet) {
        c.fillStyle = ACCENT;
        c.globalAlpha = 0.35 * glow;
        c.beginPath();
        c.arc(s.x, s.y, 9 + 9 * glow, 0, 7);
        c.fill();
        c.globalAlpha = 1;
      }
      c.beginPath();
      c.arc(s.x, s.y, 9, 0, 7);
      c.fillStyle = s.quiet ? "#24433E" : mine ? ACCENT : "#2F8074";
      c.fill();
      c.lineWidth = mine ? 2 : 1;
      c.strokeStyle = mine ? "#FFFFFF" : "#141414";
      c.stroke();
      if (data.solo === s.node.id) {
        c.beginPath();
        c.arc(s.x, s.y, 12.5, 0, 7);
        c.lineWidth = 1.5;
        c.strokeStyle = ACCENT;
        c.stroke();
      }
      c.textAlign = "center";
      c.fillStyle = s.quiet ? "#8A8A8A" : mine ? "#141414" : "#FFFFFF";
      c.fillText(String(s.index + 1), s.x, s.y + 0.5);
    }
    // Where a new node is pulled out of the selected one.
    const root = chosen ? spots.find((s) => s.node === chosen) : inputs.find((i) => i.side === tree.side());
    if (root && list.length < MAX_NODES) {
      const px = root.x + (chosen ? 21 : 36);
      plus = { x: px > width - 10 ? root.x - 21 : px, y: root.y };
      c.beginPath();
      c.arc(plus.x, plus.y, 7, 0, 7);
      c.fillStyle = "#DCDCDC";
      c.fill();
      c.fillStyle = "#141414";
      c.fillRect(plus.x - 3.5, plus.y - 0.75, 7, 1.5);
      c.fillRect(plus.x - 0.75, plus.y - 3.5, 1.5, 7);
    }
  };

  const near = (list, x, y, reach) => {
    let best = null;
    for (const s of list) {
      const away = Math.hypot(s.x - x, s.y - y) - (s.node && s.node === tree.node() ? 4 : 0);
      if (away < reach && (!best || away < best.away)) best = { ...s, away };
    }
    return best;
  };
  const perPixel = () => span / (size[0] - LEFT - RIGHT);

  /** Drags a node: time by x, pan by y; finely with shift. */
  const drag = (id, x, y) => {
    const p = PARAMS.get("delay");
    const node = listNodes(ui.data).find((n) => n.node.id === id).node;
    const start = valueOf(node, "delay");
    let [lastX, lastY] = [x, y];
    let length = sync() ? RHYTHMS[rhythmAt(toUnit(p, start))][1] : start;
    let pan = valueOf(node, "pan");
    holding = true;
    return {
      move: (fx, fy, event) => {
        const [nx, ny] = [fx * size[0], fy * size[1]];
        const by = event.shiftKey ? 0.1 : 1;
        length += (by * (nx - lastX) * perPixel()) / ui.get("time");
        pan += (by * (ny - lastY)) / half();
        [lastX, lastY] = [nx, ny];
        let delay = held(p, length);
        if (sync()) {
          let best = 0;
          RHYTHMS.forEach(([, q], i) => { if (Math.abs(q - length) < Math.abs(RHYTHMS[best][1] - length)) best = i; });
          delay = rhythmValue(p, best);
        }
        tree.change((n) => {
          n.delay = delay;
          n.pan = Math.abs(pan) < 0.03 && by === 1 ? 0 : held(PARAMS.get("pan"), pan);
        }, id);
      },
      end: () => {
        holding = false;
        ui.refresh();
      },
    };
  };

  /** A node where the pointer is: after the selected one if that is earlier in the same lane, else after the input. */
  const place = (x, y) => {
    const side = y < laneHeight() ? 0 : 1;
    const chosen = spots.find((s) => s.node === tree.node());
    const parent = chosen && chosen.lane === side && chosen.x < x ? chosen : null;
    const length = Math.max(0, ((x - LEFT) * perPixel() - (parent?.at ?? 0)) / ui.get("time"));
    let delay = held(PARAMS.get("delay"), length);
    if (sync()) delay = rhythmValue(PARAMS.get("delay"), RHYTHMS.reduce((best, [, q], i) => (Math.abs(q - length) < Math.abs(RHYTHMS[best][1] - length) ? i : best), 0));
    return tree.add({ delay, pan: held(PARAMS.get("pan"), (y - laneHeight() * (side + 0.5)) / half()) }, parent?.node.id ?? SIDES[side]);
  };

  const canvas = ui.canvas({
    height: HEIGHT,
    title: "each dot is when a node is first heard and where; the rings are its repeats. Drag a dot to move it (shift: finely), pull a new one out of the + ; delete key: remove",
    draw,
    down: (fx, fy, event) => {
      canvas.focus({ preventScroll: true });
      const [x, y] = [fx * size[0], fy * size[1]];
      const again = event.timeStamp - pressed < 350;
      pressed = event.timeStamp;
      if (plus && Math.hypot(plus.x - x, plus.y - y) < 8) {
        const id = tree.add();
        return id === null ? null : drag(id, x, y);
      }
      const hit = near(spots, x, y, 14);
      if (hit) {
        if (event.metaKey || event.ctrlKey) return void tree.remove(hit.node.id);
        tree.select(hit.node.id);
        if (event.altKey) return void tree.solo(hit.node.id);
        const drift = tree.drift(hit.index);
        if (drift.delay || drift.pan) {
          const data = structuredClone(ui.data);
          tree.settle(data, hit.node.id);
          ui.editData(data);
        }
        return drag(hit.node.id, x, y);
      }
      const input = inputs.find((i) => Math.abs(i.x - x) < 26 && Math.abs(i.y - y) < 12);
      if (input) return void tree.select(input.side);
      if ((again || event.shiftKey) && x > LEFT && y < 2 * laneHeight()) {
        pressed = 0;
        const id = place(x, y);
        return id === null ? null : drag(id, x, y);
      }
      return null;
    },
  });
  canvas.style.flex = "none";
  canvas.style.width = "100%";
  canvas.tabIndex = 0;
  canvas.addEventListener("keydown", (event) => {
    if (event.key !== "Delete" && event.key !== "Backspace") return;
    event.preventDefault();
    event.stopPropagation();
    ui.begin();
    tree.remove();
  });
  return canvas;
}
