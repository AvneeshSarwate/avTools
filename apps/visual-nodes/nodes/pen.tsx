// A pen: draw on the node's preview with a stylus, finger or mouse. Pressure
// sets the width. The strokes are the node's saved state, drawn each frame by
// a p5 sketch, so they wire into the graph like any picture and their wobble
// can be mapped to anything (try `8 * beat1.pulse`).
//
// It shows every part a script type can have: a picture (p5), channels (where
// the pen is), params, saved state (the strokes), its own panel, and its own
// layer over the preview that takes the pointer.
import { sketch } from "@vn/p5";
import { defineScript, p, type NodeHandle } from "@vn/script";
import { useEffect, useRef } from "react";

/** x, y (0..1 of the picture) and pressure (0..1), three numbers per point. */
interface Stroke {
  color: number[];
  points: number[];
}
interface PenState {
  strokes: Stroke[];
  color: number[];
}
type PenMessage = { type: "point"; x: number; y: number; pressure: number; down: boolean } | { type: "end" };

const INKS = [
  [1, 0.85, 0.4],
  [1, 0.45, 0.3],
  [0.4, 0.85, 1],
  [0.6, 1, 0.6],
  [1, 1, 1],
];
const css = (rgb: readonly number[]) => `rgb(${rgb.map((n) => Math.round(n * 255)).join(",")})`;

type Pen = NodeHandle<{ x: number; y: number; pressure: number; down: number }, { width: number; wobble: number; background: number[] }, PenState>;

/** Over the preview: takes the pointer and sends each sample to the running half. */
function Preview({ node }: { node: Pen }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const surface = ref.current!;
    let drawing = false;
    const sample = (event: PointerEvent, down: boolean) => {
      const box = surface.getBoundingClientRect();
      // A mouse reports 0.5 while pressed; a pen or finger reports its own.
      node.send({ type: "point", x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height, pressure: down ? event.pressure || 0.5 : 0, down });
    };
    const down = (event: PointerEvent) => {
      surface.setPointerCapture(event.pointerId);
      drawing = true;
      sample(event, true);
    };
    const move = (event: PointerEvent) => {
      // Every sample the device took since the last event, not one per frame.
      for (const each of drawing ? (event.getCoalescedEvents?.() ?? [event]) : [event]) sample(each, drawing);
    };
    const up = () => {
      if (drawing) node.send({ type: "end" });
      drawing = false;
    };
    surface.addEventListener("pointerdown", down);
    surface.addEventListener("pointermove", move);
    surface.addEventListener("pointerup", up);
    surface.addEventListener("pointercancel", up);
    return () => {
      surface.removeEventListener("pointerdown", down);
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerup", up);
      surface.removeEventListener("pointercancel", up);
    };
  }, [node]);
  return <div ref={ref} style={{ position: "absolute", inset: 0, touchAction: "none", cursor: "crosshair" }} title="draw here" />;
}

/** In the properties panel: ink colours, a pressure trace, and the strokes. */
function Panel({ node }: { node: Pen }) {
  const state = node.useState();
  const trace = useRef<HTMLCanvasElement>(null);
  // The trace is drawn from frames, outside React.
  useEffect(() => {
    const canvas = trace.current!;
    const g = canvas.getContext("2d")!;
    const history: number[] = [];
    return node.onFrame(({ channels }) => {
      history.push(channels.pressure);
      if (history.length > canvas.width) history.shift();
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.strokeStyle = "#5fd4d0";
      g.beginPath();
      history.forEach((value, index) => g.lineTo(index, canvas.height - 2 - value * (canvas.height - 4)));
      g.stroke();
    });
  }, [node]);
  const button = { font: "inherit", padding: "4px 10px", background: "#2a2d33", color: "inherit", border: "1px solid #444", borderRadius: 3, cursor: "pointer" } as const;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 10 }}>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        {INKS.map((ink) => (
          <button
            key={ink.join()}
            type="button"
            title="ink colour"
            onClick={() => node.setState({ ...state, color: ink })}
            style={{ width: 26, height: 26, borderRadius: 13, background: css(ink), border: ink.join() === state.color.join() ? "2px solid #fff" : "2px solid transparent", cursor: "pointer" }}
          />
        ))}
        <span style={{ flex: 1 }} />
        <span style={{ opacity: 0.6 }}>
          {state.strokes.length} stroke{state.strokes.length === 1 ? "" : "s"}
        </span>
      </div>
      <canvas ref={trace} width={340} height={44} style={{ width: "100%", height: 44, background: "#111", borderRadius: 3 }} title="pen pressure" />
      <div style={{ display: "flex", gap: 6 }}>
        <button type="button" style={button} disabled={state.strokes.length === 0} onClick={() => node.setState({ ...state, strokes: state.strokes.slice(0, -1) })}>
          Remove last
        </button>
        <button type="button" style={button} disabled={state.strokes.length === 0} onClick={() => node.setState({ ...state, strokes: [] })}>
          Clear
        </button>
      </div>
    </div>
  );
}

export default defineScript({
  summary: "Pen drawing with p5: draw on the preview; pressure sets the width.",
  picture: true,
  channels: { x: 0.5, y: 0.5, pressure: 0, down: 0 },
  params: {
    width: p.float(18, { min: 1, max: 80 }),
    /** How far, in pixels, the strokes wander. */
    wobble: p.float(0, { min: 0, max: 40 }),
    background: p.color([0, 0, 0, 1]),
  },
  state: { strokes: [], color: INKS[0] } as PenState,
  setup(ctx) {
    const { ch, params, clock } = ctx;
    /** The stroke being drawn: shown at once, saved when the pen lifts. */
    let live: Stroke | null = null;
    ctx.onMessage<PenMessage>((message) => {
      if (message.type === "point") {
        ch.x = message.x;
        ch.y = message.y;
        ch.pressure = message.pressure;
        ch.down = message.down ? 1 : 0;
        if (!message.down) return;
        live ??= { color: ctx.state.color, points: [] };
        live.points.push(message.x, message.y, message.pressure);
      } else {
        ch.pressure = 0;
        ch.down = 0;
        // One stroke is one undo step.
        if (live && live.points.length > 0) ctx.setState({ ...ctx.state, strokes: [...ctx.state.strokes, live] });
        live = null;
      }
    });
    return sketch(ctx, (g) => {
      const ink = (stroke: Stroke, seed: number) => {
        const { points, color } = stroke;
        g.stroke(color[0] * 255, color[1] * 255, color[2] * 255);
        const at = (i: number, axis: number) => points[i + axis] * (axis === 0 ? g.width : g.height) + params.wobble * (g.noise(seed, i * 0.02 + axis * 9, clock.t * 0.6) - 0.5) * 2;
        if (points.length === 3) {
          g.strokeWeight(points[2] * params.width);
          g.point(at(0, 0), at(0, 1));
        }
        for (let i = 3; i < points.length; i += 3) {
          g.strokeWeight(Math.max(0.5, ((points[i - 1] + points[i + 2]) / 2) * params.width));
          g.line(at(i - 3, 0), at(i - 3, 1), at(i, 0), at(i, 1));
        }
      };
      g.draw = () => {
        const [r, green, b, a] = params.background;
        g.clear();
        g.background(r * 255, green * 255, b * 255, a * 255);
        g.strokeCap(g.ROUND);
        ctx.state.strokes.forEach((stroke, index) => ink(stroke, index));
        if (live) ink(live, ctx.state.strokes.length);
      };
    });
  },
  Panel,
  Preview,
});
