// What a new project opens with: a small patch that uses each idea once, with
// a note beside each saying what to try. Generators, a filter chain, a loop
// through `feedback`, params driven by expressions (the clock, a signal, a
// script node's channels), a custom WGSL node, an applet (a p5 sketch with
// its own UI that you draw on), and comments.
import type { GraphDoc, NodeDoc } from "../runtime/doc.ts";
import { DEFAULT_WGSL } from "../runtime/wgslTop.ts";

export function starterDoc(): GraphDoc {
  const node = (id: string, type: string, x: number, y: number, inputs: (string | null)[] = [], params: NodeDoc["params"] = {}, exprs: NodeDoc["exprs"] = {}): NodeDoc => ({ id, type, x, y, inputs, params, exprs });
  const note = (id: string, x: number, y: number, width: number, height: number, text: string): NodeDoc => node(id, "comment", x, y, [], { text, width, height });
  const nodes: NodeDoc[] = [
    // Sources
    node("beat1", "beat", -300, 0, [], { bpm: 100 }),
    node("shape1", "shape", 0, 0, [], { shape: "polygon", size: 0.18, fill: [1, 0.45, 0.15, 1] }, { center: "[0.35 * cos(t * 0.7), 0.25 * sin(t * 1.1)]", rotate: "t * 0.5", size: "v * (1 + 0.6 * beat1.pulse)" }),
    node("noise1", "noise", 0, 220, [], { scale: 3, speed: 0.2 }),
    // The loop: last frame's picture, nudged and warped, under this frame's shape
    node("feedback1", "feedback", 0, 440, ["composite1"]),
    node("transform1", "transform", 280, 440, ["feedback1"], { scale: 1.02, rotate: 0.01 }),
    node("displace1", "displace", 560, 440, ["transform1", "noise1"], { amount: 0.01 }),
    node("level2", "level", 840, 440, ["displace1"], { brightness: 0.97 }),
    node("composite1", "composite", 1120, 220, ["level2", "shape1"], { mode: "over" }),
    // Finishing: rings from custom WGSL mixed in by the pointer, hue turned by an LFO
    { ...node("wgsl1", "wgsl", 1120, -40), code: DEFAULT_WGSL },
    node("composite2", "composite", 1400, 220, ["composite1", "wgsl1"], { mode: "multiply", mix: 0.5 }, { mix: 'sig("mouse/x")' }),
    node("lfo1", "lfo", 1400, -40, [], { rate: 0.05 }),
    node("hsv1", "hsv", 1680, 220, ["composite2"], {}, { hue: "lfo1.ramp" }),
    // An applet: a p5 sketch you draw on, with its own panel, added on top
    node("pen1", "pen", 1680, 480, [], {}, { wobble: "6 * beat1.pulse" }),
    node("composite3", "composite", 1960, 220, ["hsv1", "pen1"], { mode: "add" }),
    node("level1", "level", 2240, 220, ["composite3"], { contrast: 1.1 }),

    note(
      "comment1",
      -300,
      -330,
      560,
      250,
      "# visual-nodes\n\n- **Tab** or double-click the canvas: add a node\n- Drag from a port to another node: wire them. Right-click a wire: remove it\n- Select a node: its params, and its code, are on the right\n- **O** on a node: show it behind the graph. **B**: bypass it\n- Cmd/Ctrl+Z undoes anything, including what an agent did",
    ),
    note(
      "comment2",
      -300,
      160,
      250,
      220,
      "**Script node.** `beat1` keeps *channels*. `shape1`'s size is\n\n`v * (1 + 0.6 * beat1.pulse)`\n\nSelect `shape1` and press **fx** on a param to see it. The dotted line is that read.",
    ),
    note(
      "comment3",
      280,
      610,
      760,
      100,
      "**Feedback loop.** `feedback1` shows `composite1` as it was one frame ago (the dashed wire), so each frame is drawn over a nudged, warped copy of the last. Try `transform1`'s scale and rotate.",
    ),
    note(
      "comment4",
      1120,
      -230,
      480,
      160,
      "**Mapping.** `wgsl1` is WGSL you edit in the app; its `struct Params` fields become params. `composite2`'s mix is `sig(\"mouse/x\")`: move the pointer left and right. `hsv1`'s hue follows `lfo1.ramp`.",
    ),
    note(
      "comment5",
      1680,
      650,
      520,
      170,
      "**Applet.** `pen1` is a p5 sketch with its own UI (`nodes/pen.tsx`). Select it and open its **Preview** in the panel to draw: pressure sets the width, each stroke is one undo step, and the strokes are saved with the project. Its panel, its code and its params each fold away.",
    ),
  ];
  return { version: 1, resolution: [1280, 720], output: "level1", nodes: Object.fromEntries(nodes.map((entry) => [entry.id, entry])) };
}
