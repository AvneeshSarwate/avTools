// pointer · pressure as a node: apps/sketches' pen study, whole. Draw on the
// preview with a pen, finger or mouse; the ink is smooth capsule chains drawn
// with TypeGPU on the graph's own device, straight into the node's texture
// (the code is this node's own, in nodes/pressure/), widths from pressure and
// colour from the pen's tilt. Scatter, restore and wander
// bend the finished strokes. The panel shows everything the Pointer Events
// API reports for the pointer in use, and a frame meter.
//
// How the sketch's parts map onto a script type:
//   ink (TypeGPU)                the picture, rendered by the running half with ctx.gpu
//   reshape parameters, wander   params (so they map and save like any others)
//   scatter / restore / clear    messages from the panel's buttons
//   finished strokes             saved state: one undo step per stroke
//   the pointers' readings       the UI-side store, shared by Preview and Panel
//   cursors                      a p5 canvas in Preview, over the picture
//   readout, compass, fps        a p5 canvas in Panel
import { P5 } from "@vn/p5";
import { defineScript, p, type NodeHandle } from "@vn/script";
import { useEffect, useRef } from "react";
import { StrokeLayer, type StrokeData, type StrokeSample } from "./pressure/strokes";

interface PressureState {
  strokes: StrokeData[];
}
type Message =
  | { type: "begin" | "add"; id: number; sample: StrokeSample; tiltX: number; tiltY: number }
  | { type: "end"; id: number }
  | { type: "hover"; x: number; y: number }
  | { type: "scatter" | "restore" | "clear" };

type Channels = { x: number; y: number; pressure: number; tiltX: number; tiltY: number; down: number };
type Params = { points: number; distance: number; seconds: number; wander: boolean; wanderHz: number; restoreP: number; spanFrames: number };
type Node = NodeHandle<Channels, Params, PressureState, Ui>;

// ---------- the UI half ----------

interface PointerReading {
  id: number;
  type: string;
  x: number; // px of the preview layer
  y: number;
  down: boolean;
  buttons: number;
  pressure: number;
  tangentialPressure: number;
  tiltX: number; // degrees, -90..90
  tiltY: number;
  twist: number; // degrees, 0..359
  altitude: number; // radians, 0 (flat on the surface) .. PI/2 (upright)
  azimuth: number; // radians, 0..2PI, clockwise from +x on screen
  altitudeReported: boolean;
  width: number;
  height: number;
  peakPressure: number;
}

/** What the Preview and the Panel share: the pointers on the preview now. */
interface Ui {
  readings: Record<number, PointerReading>;
  /** The last pointer that moved, so the readout follows the device in use. */
  focusId: number | null;
}

// Pointer Events spec conversion from tiltX/tiltY to altitude/azimuth, for
// browsers that don't report the angles.
function tiltToSpherical(tiltXDeg: number, tiltYDeg: number): { altitude: number; azimuth: number } {
  if (tiltXDeg === 0 && tiltYDeg === 0) return { altitude: Math.PI / 2, azimuth: 0 };
  const rad = Math.PI / 180;
  if (Math.abs(tiltXDeg) === 90 || Math.abs(tiltYDeg) === 90) {
    const azimuth = Math.abs(tiltXDeg) === 90 ? (tiltXDeg > 0 ? 0 : Math.PI) : tiltYDeg > 0 ? Math.PI / 2 : (3 * Math.PI) / 2;
    return { altitude: 0, azimuth };
  }
  const tx = Math.tan(tiltXDeg * rad);
  const ty = Math.tan(tiltYDeg * rad);
  let azimuth = Math.atan2(ty, tx);
  if (azimuth < 0) azimuth += 2 * Math.PI;
  return { altitude: Math.atan(1 / Math.hypot(tx, ty)), azimuth };
}

type AngledPointerEvent = PointerEvent & { altitudeAngle?: number; azimuthAngle?: number };

function read(event: PointerEvent, rect: DOMRect, previous?: PointerReading): PointerReading {
  const angled = event as AngledPointerEvent;
  const reported = typeof angled.altitudeAngle === "number" && typeof angled.azimuthAngle === "number";
  const spherical = reported ? { altitude: angled.altitudeAngle!, azimuth: angled.azimuthAngle! } : tiltToSpherical(event.tiltX, event.tiltY);
  const down = event.buttons !== 0;
  return {
    id: event.pointerId,
    type: event.pointerType || "unknown",
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
    down,
    buttons: event.buttons,
    pressure: event.pressure,
    tangentialPressure: event.tangentialPressure,
    tiltX: event.tiltX,
    tiltY: event.tiltY,
    twist: event.twist,
    altitude: spherical.altitude,
    azimuth: spherical.azimuth,
    altitudeReported: reported,
    width: event.width,
    height: event.height,
    peakPressure: down ? Math.max(previous?.down ? previous.peakPressure : 0, event.pressure) : 0,
  };
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h * 12) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)];
}

/** Over the picture: takes every pointer, sends the ink samples on, and draws the cursors with p5. */
function Preview({ node }: { node: Node }) {
  const ref = useRef<HTMLDivElement>(null);
  const [resX] = node.useResolution();
  useEffect(() => {
    const holder = ref.current!;
    const share = node.ui;
    const readings = share.readings;
    // Ink is in picture pixels; the layer is however big the column makes it.
    const scale = () => resX / holder.getBoundingClientRect().width;
    // Ink colour: hue from tilt direction, saturation from how far the pen leans.
    const toSample = (r: PointerReading, timeStampMs: number): StrokeSample => {
      const lean = 1 - r.altitude / (Math.PI / 2);
      const [cr, cg, cb] = hslToRgb(r.azimuth / (2 * Math.PI), 0.2 + 0.7 * lean, 0.7 - 0.2 * lean);
      const k = scale();
      return { x: r.x * k, y: r.y * k, pressure: r.pressure, t: timeStampMs / 1000, r: cr, g: cg, b: cb };
    };
    const ink = (type: "begin" | "add", r: PointerReading, at: number) => node.send({ type, id: r.id, sample: toSample(r, at), tiltX: r.tiltX, tiltY: r.tiltY });

    const onMove = (event: PointerEvent) => {
      const rect = holder.getBoundingClientRect();
      const samples = event.getCoalescedEvents?.() ?? [];
      for (const sample of samples.length ? samples : [event]) {
        const next = read(sample, rect, readings[event.pointerId]);
        next.id = event.pointerId;
        readings[event.pointerId] = next;
        if (next.down) ink("add", next, sample.timeStamp);
        else node.send({ type: "hover", x: next.x / rect.width, y: next.y / rect.height });
      }
      share.focusId = event.pointerId;
    };
    const onDown = (event: PointerEvent) => {
      event.preventDefault();
      holder.focus();
      try {
        holder.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic or already-released pointers can't be captured; inking still works.
      }
      const next = read(event, holder.getBoundingClientRect());
      readings[event.pointerId] = next;
      share.focusId = event.pointerId;
      ink("begin", next, event.timeStamp);
    };
    const forget = (id: number) => {
      delete readings[id];
      if (share.focusId === id) share.focusId = Object.values(readings)[0]?.id ?? null;
    };
    const onUp = (event: PointerEvent) => {
      node.send({ type: "end", id: event.pointerId });
      // Touch contacts vanish on lift; a pen or mouse stays as a hover reading.
      if (event.pointerType === "touch") forget(event.pointerId);
      else readings[event.pointerId] = read(event, holder.getBoundingClientRect(), readings[event.pointerId]);
    };
    const onLeave = (event: PointerEvent) => {
      node.send({ type: "end", id: event.pointerId });
      forget(event.pointerId);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "c" || event.key === "C" || event.key === "Escape") node.send({ type: "clear" });
    };
    const menu = (event: Event) => event.preventDefault();
    holder.addEventListener("pointerdown", onDown);
    holder.addEventListener("pointermove", onMove);
    holder.addEventListener("pointerup", onUp);
    holder.addEventListener("pointercancel", onLeave);
    holder.addEventListener("pointerleave", onLeave);
    holder.addEventListener("contextmenu", menu);
    holder.addEventListener("keydown", onKey);

    const hud = new P5((g: P5) => {
      g.setup = () => {
        const box = holder.getBoundingClientRect();
        g.createCanvas(Math.max(1, box.width), Math.max(1, box.height));
        g.textFont("ui-monospace, SFMono-Regular, Menlo, monospace");
        g.frameRate(1000);
      };
      const cursor = (r: PointerReading) => {
        const lean = Math.cos(r.altitude);
        // Sizes were chosen for a full window; the layer is a fraction of one.
        const k = Math.min(1, g.width / 900);
        g.push();
        g.translate(r.x, r.y);
        if (r.width > 1 || r.height > 1) {
          g.noFill();
          g.stroke(255, 60);
          g.strokeWeight(1);
          g.ellipse(0, 0, r.width, r.height);
        }
        g.noFill();
        g.stroke(255, 140, 60, r.down ? 220 : 90);
        g.strokeWeight(2);
        g.circle(0, 0, (8 + r.pressure * 90) * k);
        const len = (20 + lean * 120) * k;
        g.stroke(120, 200, 255);
        g.strokeWeight(3 * k);
        g.line(0, 0, Math.cos(r.azimuth) * len, Math.sin(r.azimuth) * len);
        if (r.twist !== 0) {
          const t = (r.twist * Math.PI) / 180;
          g.stroke(200, 255, 140);
          g.strokeWeight(2);
          g.noFill();
          g.circle(0, 0, 60 * k);
          g.line(Math.cos(t) * 24 * k, Math.sin(t) * 24 * k, Math.cos(t) * 36 * k, Math.sin(t) * 36 * k);
        }
        g.noStroke();
        g.fill(255, 200);
        g.textSize(11);
        g.text(`${r.type} #${r.id}`, 14, -14);
        g.pop();
      };
      g.draw = () => {
        g.clear();
        for (const r of Object.values(readings)) cursor(r);
      };
    }, holder);
    const resize = new ResizeObserver(() => {
      const box = holder.getBoundingClientRect();
      if (box.width > 0 && box.height > 0) hud.resizeCanvas(box.width, box.height);
    });
    resize.observe(holder);
    return () => {
      resize.disconnect();
      hud.remove();
      holder.removeEventListener("pointerdown", onDown);
      holder.removeEventListener("pointermove", onMove);
      holder.removeEventListener("pointerup", onUp);
      holder.removeEventListener("pointercancel", onLeave);
      holder.removeEventListener("pointerleave", onLeave);
      holder.removeEventListener("contextmenu", menu);
      holder.removeEventListener("keydown", onKey);
      for (const id of Object.keys(readings)) delete readings[Number(id)];
      share.focusId = null;
    };
  }, [node, resX]);
  return <div ref={ref} tabIndex={0} title="draw here; C clears the ink" style={{ position: "absolute", inset: 0, touchAction: "none", cursor: "crosshair", outline: "none", overflow: "hidden" }} />;
}

/** The readout, the tilt compass and a frame meter, drawn with p5; and the reshape buttons. */
function Panel({ node }: { node: Node }) {
  const ref = useRef<HTMLDivElement>(null);
  const params = node.useParams();
  const count = node.useState().strokes.length;
  useEffect(() => {
    const holder = ref.current!;
    const share = node.ui;
    // Frame intervals of the graph (the node's real rate), newest last.
    const FRAMES = 120;
    const intervals = new Float32Array(FRAMES);
    let frameIndex = 0;
    let lastFrameAt = 0;
    const stopFrames = node.onFrame(() => {
      const now = performance.now();
      if (lastFrameAt > 0) intervals[frameIndex++ % FRAMES] = now - lastFrameAt;
      lastFrameAt = now;
    });
    const W = 420;
    const H = 300;
    const hud = new P5((g: P5) => {
      g.setup = () => {
        const made = g.createCanvas(W, H);
        // Drawn at one size, shown as wide as the column allows.
        Object.assign((made as unknown as { elt: HTMLCanvasElement }).elt.style, { width: "100%", height: "auto", display: "block" });
        g.textFont("ui-monospace, SFMono-Regular, Menlo, monospace");
      };
      const bar = (x: number, y: number, w: number, value: number, min: number, max: number, color: [number, number, number]) => {
        const t = Math.min(1, Math.max(0, (value - min) / (max - min)));
        g.noStroke();
        g.fill(255, 30);
        g.rect(x, y, w, 8, 2);
        g.fill(...color);
        if (min < 0) {
          const mid = x + w / 2;
          const end = x + t * w;
          g.rect(Math.min(mid, end), y, Math.abs(end - mid), 8, 2);
        } else {
          g.rect(x, y, t * w, 8, 2);
        }
      };
      const readout = (r: PointerReading | undefined) => {
        const x = 10;
        let y = 10;
        const w = 290;
        g.fill(255);
        g.noStroke();
        g.textSize(13);
        g.textAlign(g.LEFT, g.TOP);
        if (!r) {
          g.text("touch, click or use a pen on the preview", x, y);
          g.fill(255, 120);
          g.text("C clears the ink", x, y + 22);
          return;
        }
        g.text(`${r.type}  id ${r.id}  ${r.down ? "DOWN" : "hover"}  buttons ${r.buttons}`, x, y);
        y += 26;
        const rows: Array<[string, string, number, number, number, [number, number, number]]> = [
          ["pressure", r.pressure.toFixed(3), r.pressure, 0, 1, [255, 140, 60]],
          ["peak", r.peakPressure.toFixed(3), r.peakPressure, 0, 1, [255, 90, 40]],
          ["tangential", r.tangentialPressure.toFixed(3), r.tangentialPressure, -1, 1, [255, 200, 90]],
          ["tiltX", `${r.tiltX.toFixed(1)}°`, r.tiltX, -90, 90, [120, 200, 255]],
          ["tiltY", `${r.tiltY.toFixed(1)}°`, r.tiltY, -90, 90, [120, 200, 255]],
          ["altitude", `${((r.altitude * 180) / Math.PI).toFixed(1)}°`, r.altitude, 0, Math.PI / 2, [150, 170, 255]],
          ["azimuth", `${((r.azimuth * 180) / Math.PI).toFixed(1)}°`, r.azimuth, 0, 2 * Math.PI, [150, 170, 255]],
          ["twist", `${r.twist.toFixed(0)}°`, r.twist, 0, 359, [200, 255, 140]],
          ["width", `${r.width.toFixed(1)}px`, r.width, 0, 100, [200, 200, 200]],
          ["height", `${r.height.toFixed(1)}px`, r.height, 0, 100, [200, 200, 200]],
        ];
        for (const [label, value, raw, min, max, color] of rows) {
          g.fill(255, 170);
          g.text(label, x, y);
          g.fill(255);
          g.text(value, x + 100, y);
          bar(x + 180, y + 3, w - 180, raw, min, max, color);
          y += 20;
        }
        g.fill(255, 110);
        g.textSize(11);
        y += 4;
        g.text(r.altitudeReported ? "altitude/azimuth reported by the browser" : "altitude/azimuth derived from tiltX/tiltY", x, y);
        if (r.type === "mouse") g.text("mice report a fixed pressure (0.5 while pressed)", x, y + 14);
        const pointers = Object.keys(share.readings).length;
        g.text(`${pointers} pointer${pointers === 1 ? "" : "s"}`, x, y + 28);
        // Tilt compass: where the pen's tip-to-top vector points, seen from above.
        const cx = x + w + 60;
        const cy = 200;
        g.noFill();
        g.stroke(255, 60);
        g.strokeWeight(1);
        g.circle(cx, cy, 72);
        g.circle(cx, cy, 36);
        g.line(cx - 36, cy, cx + 36, cy);
        g.line(cx, cy - 36, cx, cy + 36);
        const lean = Math.cos(r.altitude);
        g.noStroke();
        g.fill(120, 200, 255);
        g.circle(cx + Math.cos(r.azimuth) * lean * 36, cy + Math.sin(r.azimuth) * lean * 36, 9);
      };
      const fps = () => {
        const n = Math.min(frameIndex, FRAMES);
        if (n < 2) return;
        let sum = 0;
        let counted = 0;
        let worst = 0;
        let best = Infinity;
        for (let k = 1; k <= n; k += 1) {
          const ms = intervals[(frameIndex - k + FRAMES * 2) % FRAMES];
          if (counted < 30) {
            sum += ms;
            counted += 1;
          }
          worst = Math.max(worst, ms);
          best = Math.min(best, ms);
        }
        const refresh = Math.max(4, best);
        const avg = sum / counted;
        const x = W - 112;
        const y = 34;
        g.noStroke();
        g.textAlign(g.LEFT, g.TOP);
        g.textSize(18);
        g.fill(255);
        g.text(`${(1000 / avg).toFixed(0)} fps`, x, y);
        g.textSize(11);
        g.fill(255, 150);
        g.text(`${avg.toFixed(1)} ms`, x, y + 24);
        g.text(`worst ${worst.toFixed(1)}`, x, y + 38);
        const gw = 100;
        const gh = 22;
        const gy = y + 58;
        const scale = gh / 33.3;
        g.fill(255, 25);
        g.rect(x, gy, gw, gh);
        for (let k = 0; k < Math.min(n, gw); k += 1) {
          const ms = intervals[(frameIndex - 1 - k + FRAMES * 2) % FRAMES];
          g.fill(ms > refresh * 2.5 ? g.color(255, 90, 70) : ms > refresh * 1.5 ? g.color(255, 200, 90) : g.color(120, 220, 140));
          const bh = Math.min(gh, ms * scale);
          g.rect(x + gw - 1 - k, gy + gh - bh, 1, bh);
        }
      };
      g.draw = () => {
        g.clear();
        readout(share.focusId !== null ? share.readings[share.focusId] : undefined);
        fps();
      };
    }, holder);
    return () => {
      stopFrames();
      hud.remove();
    };
  }, [node]);
  const button = (on = false) => ({ flex: 1, font: "inherit", padding: "8px 0", background: on ? "#1f6feb" : "#2a2d33", color: "#fff", border: "1px solid #444", borderRadius: 3, cursor: "pointer" }) as const;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 10 }}>
      <div ref={ref} style={{ background: "#0d0d0f", borderRadius: 4, overflow: "hidden", maxWidth: "100%" }} />
      <div style={{ display: "flex", gap: 6 }}>
        <button type="button" style={button()} onClick={() => node.send({ type: "scatter" })}>
          scatter
        </button>
        <button type="button" style={button()} onClick={() => node.send({ type: "restore" })}>
          restore
        </button>
        <button type="button" style={button(params.wander)} onClick={() => node.setParam("wander", !params.wander)}>
          wander
        </button>
        <button type="button" style={button()} onClick={() => node.send({ type: "clear" })} disabled={count === 0}>
          clear ({count})
        </button>
      </div>
    </div>
  );
}

// ---------- the running half ----------

export default defineScript({
  summary: "pointer · pressure: pen ink as capsule chains (TypeGPU), with scatter, restore and wander; everything the pointer reports, in its panel.",
  picture: true,
  channels: { x: 0.5, y: 0.5, pressure: 0, tiltX: 0, tiltY: 0, down: 0 } as Channels,
  params: {
    /** Points along each stroke that scatter and wander move. */
    points: p.int(10, { min: 5, max: 50 }),
    /** How far they move, in picture pixels. */
    distance: p.float(80, { min: 20, max: 300 }),
    /** Seconds a reshape takes. */
    seconds: p.float(1, { min: 0.2, max: 2 }),
    wander: p.bool(false),
    wanderHz: p.float(1, { min: 0.2, max: 5 }),
    restoreP: p.float(0.3, { min: 0, max: 1 }),
    spanFrames: p.int(20, { min: 5, max: 120 }),
  },
  state: { strokes: [] } as PressureState,
  ui: { readings: {}, focusId: null } as Ui,
  setup(ctx) {
    const { ch, params } = ctx;
    const [width, height] = ctx.resolution;
    const strokes = new StrokeLayer(ctx.gpu.root, ctx.gpu.format, width, height);
    strokes.importStrokes(ctx.state.strokes);
    ctx.onDispose(() => strokes.dispose());

    // Undo, redo, an agent: show the strokes the state now holds.
    ctx.onState((state) => {
      strokes.clear();
      strokes.importStrokes(state.strokes);
    });

    ctx.onMessage<Message>((message) => {
      switch (message.type) {
        case "begin":
        case "add": {
          const { sample } = message;
          ch.x = sample.x / width;
          ch.y = sample.y / height;
          ch.pressure = sample.pressure;
          ch.tiltX = message.tiltX;
          ch.tiltY = message.tiltY;
          ch.down = 1;
          if (message.type === "begin") strokes.begin(message.id, sample);
          else strokes.add(message.id, sample);
          break;
        }
        case "end": {
          const before = strokes.exportStrokes().length;
          strokes.end(message.id);
          ch.down = 0;
          ch.pressure = 0;
          const all = strokes.exportStrokes();
          // One finished stroke is one undo step.
          if (all.length > before) ctx.setState({ strokes: [...ctx.state.strokes, all[all.length - 1]] });
          break;
        }
        case "hover":
          ch.x = message.x;
          ch.y = message.y;
          break;
        case "scatter":
          strokes.scatter(params.points, params.distance, params.seconds * 1000);
          break;
        case "restore":
          strokes.restore(params.seconds * 1000);
          break;
        case "clear":
          strokes.clear();
          if (ctx.state.strokes.length > 0) ctx.setState({ strokes: [] });
          break;
      }
    });

    let nextWander = 0;
    return () => {
      const now = performance.now();
      if (params.wander && now >= nextWander) {
        strokes.wanderStep(params.points, params.distance, params.seconds * 1000, params.spanFrames, params.restoreP);
        const interval = 1000 / params.wanderHz;
        nextWander = Math.max(nextWander + interval, now - interval);
      }
      strokes.render(ctx.gpu.target());
    };
  },
  Panel,
  Preview,
});
