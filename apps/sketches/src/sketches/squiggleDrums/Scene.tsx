// The canvas: drawn immediate-mode every frame from the page's frame loop
// (src/shared/frameLoop.ts) in world units (model.ts), and the pointer input
// for every flow step and tool.
import { memo, useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { getVersion } from "valtio";
import { clockNow } from "../../shared/clock";
import { onRender } from "../../shared/frameLoop";
import { presetPresses } from "../../shared/presets";
import { inputChannel, pointerInput, type PointerInput } from "../../shared/take/take";
import { addStroke, beginLine, beginStroke, cancel, commitLine, done, donePlacing, endStroke, live, moveGuide, redo, setTool } from "./flow";
import { kinksOf, phraseOf, type Kink, type Phrase } from "./kinks";
import { transportBeats } from "../../shared/transport";
import { arcAt, lineEvents } from "./loops";
import { PT, REGION_COLORS, regionAt, regionLabel, regionVoices, WORLD_H, WORLD_W, type GuideMode, type GuideShape, type PlayLine, type Preset, type SketchDoc, type Squiggle } from "./model";
import { flashes, instances, leavingKey, leavingPicture, linesOn, playLine, playSquiggle, startAudio, stopAll, swapLines } from "./player";
import { deleteSelected, doc, history, loadPresetCanvas, savePreset, ui, type Tool } from "./store";
import { fineOf, nearestSample, pointAt, StrokeBuilder, type Fine } from "./stroke";

const PAPER = "#ece8df";
const INK = "#141414";
const INK_WIDTH = 4;
const SELECT = "#2f6fdb";
/** World units: how near the pointer must be to ink to grab or play it. */
const HIT_TOL = 22;
const FLASH_SEC = 0.35;
/** Lines leaving in a preset swap, and lines that are off in a preset's picture. */
const LEAVING_ALPHA = 0.3;
const OFF_ALPHA = 0.3;

type Drag =
  | { kind: "guide"; dx: number; dy: number }
  | { kind: "stroke" }
  | { kind: "line" }
  | { kind: "move"; target: "squiggle" | "line"; id: string; x0: number; y0: number; dx: number; dy: number };

/** The drag in progress (shared with the renderer, which shows moves before they commit). */
let drag: Drag | null = null;

export const Scene = memo(function Scene({ width, rotated = false }: { width: number; rotated?: boolean }) {
  const height = Math.round(width / (WORLD_W / WORLD_H));
  const settledRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sizeRef = useRef({ width, height });
  sizeRef.current = { width, height };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const g = canvas.getContext("2d")!;
    const settled = settledRef.current!;
    const base = settled.getContext("2d")!;
    let cachedDoc: number | undefined;
    let cachedUi: number | undefined;
    let cachedLeaving = 0;
    let wasMoving = true;
    let hadMotion = false;
    let previousScale = 0;
    return onRender((time) => {
      // Hidden (the composite showing another sketch): playback runs on, the picture waits.
      if (!sceneRender.shown) return;
      const { width: w, height: h } = sizeRef.current;
      const dpr = window.devicePixelRatio || 1;
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      const resized = canvas.width !== pw || canvas.height !== ph;
      if (resized) {
        canvas.width = settled.width = pw;
        canvas.height = settled.height = ph;
      }
      const scale = (w / WORLD_W) * dpr;
      const docVersion = getVersion(doc);
      const uiVersion = getVersion(ui);
      const moving = drag?.kind === "move";
      if (resized || scale !== previousScale || moving || wasMoving || docVersion !== cachedDoc || uiVersion !== cachedUi || leavingPicture.version !== cachedLeaving) {
        base.setTransform(1, 0, 0, 1, 0, 0);
        base.fillStyle = PAPER;
        base.fillRect(0, 0, pw, ph);
        base.setTransform(scale, 0, 0, scale, 0, 0);
        drawSettled(base);
        cachedDoc = docVersion;
        cachedUi = uiVersion;
        cachedLeaving = leavingPicture.version;
        previousScale = scale;
      }
      wasMoving = moving;
      const activeFlashes = hasActiveFlashes(time);
      const hasMotion = activeFlashes || instances.length > 0 || live.stroke !== null || live.line !== null;
      if (!hasMotion && !hadMotion) return;
      hadMotion = hasMotion;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, pw, ph);
      g.setTransform(scale, 0, 0, scale, 0, 0);
      if (hasMotion) drawMotion(g, time, activeFlashes);
    });
  }, []);

  // Pointer input goes through the sketch's input channel (squiggleInput), in
  // the canvas's own unit square (turned back when the view is rotated), with
  // the pen's coalesced samples.
  const send = (phase: PointerInput["phase"], event: ReactPointerEvent) =>
    squiggleInput(pointerInput(phase, event.nativeEvent, canvasRef.current!, { rotated, withSamples: phase === "move" }));

  const onPointerDown = (event: ReactPointerEvent) => {
    if (event.button !== 0) return;
    canvasRef.current!.setPointerCapture(event.pointerId);
    send("down", event);
  };

  const onPointerMove = (event: ReactPointerEvent) => {
    if (drag) send("move", event);
  };

  const onPointerUp = (event: ReactPointerEvent) => {
    if (drag) send(event.type === "pointerup" ? "up" : "cancel", event);
  };

  return (
    <div data-take-picture="squiggle-drums" style={{ position: "relative", width, height }}>
      <canvas ref={settledRef} aria-hidden="true" style={{ display: "block", width, height }} />
      <canvas
        ref={canvasRef}
        className="squiggle-canvas"
        style={{ position: "absolute", inset: 0, width, height }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onContextMenu={(event) => event.preventDefault()}
      />
    </div>
  );
});

// ------------------------------------------------------------ input

/** What the sketch's input channel takes: a pointer on the canvas, or a button's action, or a press on a preset slot. */
export type SquiggleAction = "addStroke" | "donePlacing" | "cancel" | "redo" | "done" | "stopAll" | "deleteSelected" | "setTool";
export type SquiggleInput = PointerInput | { type: "action"; name: SquiggleAction; tool?: Tool } | { type: "preset"; slot: number };

const toWorld = (x: number, y: number) => ({ x: x * WORLD_W, y: y * WORLD_H });

/** The pointer's samples into a stroke, relative to `origin`; times from the clock. */
function feed(builder: StrokeBuilder, input: PointerInput, origin: { x: number; y: number }) {
  const t = clockNow();
  const s = input.samples;
  if (s?.length) {
    for (let i = 0; i + 3 < s.length; i += 4) {
      const w = toWorld(s[i], s[i + 1]);
      // Mouse reports 0.5 while a button is down; a pen reports its pressure.
      builder.add(w.x - origin.x, w.y - origin.y, s[i + 2] || 0.5, t + s[i + 3]);
    }
    return;
  }
  const w = toWorld(input.x, input.y);
  builder.add(w.x - origin.x, w.y - origin.y, input.pressure || 0.5, t);
}

function pointerDown(input: PointerInput) {
  if ((input.button ?? 0) !== 0) return;
  startAudio();
  const w = toWorld(input.x, input.y);
  const flow = ui.flow;
  if (flow.step === "placing") {
    drag = { kind: "guide", dx: flow.x - w.x, dy: flow.y - w.y };
    return;
  }
  if (flow.step === "drawing") {
    const builder = beginStroke();
    if (builder) {
      drag = { kind: "stroke" };
      feed(builder, input, flow);
    }
    return;
  }
  if (flow.step === "review") return;
  if (ui.tool === "draw") {
    drag = { kind: "line" };
    feed(beginLine(), input, { x: 0, y: 0 });
    return;
  }
  const hit = hitTest(w.x, w.y);
  if (ui.tool === "play") {
    // Lines take precedence: they are what play mode is for.
    const line = hitTest(w.x, w.y, "line");
    if (line) playLine(line.id);
    else if (hit?.kind === "squiggle") playSquiggle(hit.id);
    return;
  }
  // Select
  ui.selected = hit;
  if (hit) drag = { kind: "move", target: hit.kind, id: hit.id, x0: w.x, y0: w.y, dx: 0, dy: 0 };
}

function pointerMove(input: PointerInput) {
  if (!drag) return;
  const w = toWorld(input.x, input.y);
  if (drag.kind === "guide") moveGuide(w.x + drag.dx, w.y + drag.dy);
  else if (drag.kind === "stroke" && live.stroke && ui.flow.step === "drawing") feed(live.stroke, input, ui.flow);
  else if (drag.kind === "line" && live.line) feed(live.line, input, { x: 0, y: 0 });
  else if (drag.kind === "move") {
    drag.dx = w.x - drag.x0;
    drag.dy = w.y - drag.y0;
  }
}

function pointerUp() {
  const ended = drag;
  drag = null;
  if (!ended) return;
  if (ended.kind === "stroke") endStroke();
  else if (ended.kind === "line") commitLine();
  else if (ended.kind === "move" && (ended.dx !== 0 || ended.dy !== 0)) commitMove(ended);
}

const ACTIONS: Record<Exclude<SquiggleAction, "setTool">, () => void> = {
  addStroke, donePlacing, cancel, redo, done, stopAll, deleteSelected,
};

const presets = presetPresses({
  has: (slot) => !!doc.presets[slot],
  save: (slot) => savePreset(slot, { squiggles: doc.squiggles, lines: doc.lines, on: linesOn() }),
  load: (slot) => {
    // A squiggle or line being moved stays where it was: the canvas under it is going.
    if (drag?.kind === "move") drag = null;
    swapLines(() => loadPresetCanvas(slot), [...(doc.presets[slot]?.on ?? [])]);
  },
});

export const squiggleInput = inputChannel<SquiggleInput>("squiggle-drums", (input) => {
  if (input.type === "action") {
    if (input.name === "setTool") {
      if (input.tool) setTool(input.tool);
    } else {
      ACTIONS[input.name]?.();
    }
    return;
  }
  if (input.type === "preset") {
    // In the gesture itself, so the browser lets audio start.
    startAudio();
    presets.press((input as { slot: number }).slot);
    return;
  }
  if (input.type !== "pointer") return;
  if (input.phase === "down") pointerDown(input);
  else if (input.phase === "move") pointerMove(input);
  else pointerUp();
});

/** Drop the drag in progress without committing it, and a preset about to load (all off). */
export function resetSceneInput() {
  presets.reset();
  drag = null;
}

function commitMove(move: Extract<Drag, { kind: "move" }>) {
  const { dx, dy, id } = move;
  if (move.target === "squiggle") {
    history.commit("move squiggle", (d) => {
      const s = d.squiggles.find((q) => q.id === id);
      if (s) {
        s.x = Math.round((s.x + dx) * 10) / 10;
        s.y = Math.round((s.y + dy) * 10) / 10;
      }
    });
  } else {
    history.commit("move play line", (d) => {
      const line = d.lines.find((l) => l.id === id);
      if (line) line.points = line.points.map((v, i) => (i % 4 === 0 ? Math.round((v + dx) * 10) / 10 : i % 4 === 1 ? Math.round((v + dy) * 10) / 10 : v));
    });
  }
}

/** The topmost squiggle or play line within HIT_TOL of a world point. */
function hitTest(x: number, y: number, only?: "squiggle" | "line"): { kind: "squiggle" | "line"; id: string } | null {
  let best: { kind: "squiggle" | "line"; id: string; d: number } | null = null;
  if (only !== "squiggle") {
    for (const line of doc.lines) {
      const { distance } = nearestSample(fineOf(line.points), x, y);
      if (distance < HIT_TOL && (!best || distance <= best.d)) best = { kind: "line", id: line.id, d: distance };
    }
  }
  if (only !== "line") {
    for (const s of doc.squiggles) {
      const { distance } = nearestSample(fineOf(s.points), x - s.x, y - s.y);
      if (distance < HIT_TOL && (!best || distance <= best.d)) best = { kind: "squiggle", id: s.id, d: distance };
    }
  }
  return best ? { kind: best.kind, id: best.id } : null;
}

// ------------------------------------------------------------ thumbnails

/** Whether the scene's canvas is on screen; false skips its redraw (playback goes on). */
export const sceneRender = { shown: true };

/**
 * Thumbnail drawing: line widths never go under `floor` (world units: one
 * device pixel at the thumbnail's scale), and no text (too small to read).
 */
const thumb = { on: false, floor: 0 };
const lw = (width: number) => Math.max(width, thumb.floor);

/**
 * The scene drawn straight into a small canvas (the composite's thumbnail):
 * the same picture redrawn as vectors at the target size, not scaled down
 * from the big one, so it stays sharp and costs one small redraw. `width`
 * and `height` are device pixels.
 */
export function drawSceneThumbnail(g: CanvasRenderingContext2D, width: number, height: number, time: number) {
  drawSmall(g, width, height, () => {
    drawSettled(g);
    drawMotion(g, time);
  });
}

/** A preset's picture: its canvas, with the lines that are off faded. */
export function drawPreset(g: CanvasRenderingContext2D, width: number, height: number, preset: Preset) {
  const world: SketchDoc = { ...doc, squiggles: preset.squiggles, lines: preset.lines };
  drawSmall(g, width, height, () => {
    for (const line of preset.lines) {
      g.globalAlpha = preset.on.includes(line.id) ? 1 : OFF_ALPHA;
      drawLine(g, line, world);
    }
    g.globalAlpha = 1;
    for (const s of preset.squiggles) drawSquiggle(g, s);
  });
}

function drawSmall(g: CanvasRenderingContext2D, width: number, height: number, draw: () => void) {
  g.save();
  g.fillStyle = PAPER;
  g.fillRect(0, 0, width, height);
  const scale = Math.min(width / WORLD_W, height / WORLD_H);
  g.translate((width - WORLD_W * scale) / 2, (height - WORLD_H * scale) / 2);
  g.scale(scale, scale);
  thumb.on = true;
  thumb.floor = 1 / scale;
  try {
    draw();
  } finally {
    thumb.on = false;
    thumb.floor = 0;
    g.restore();
  }
}

// ------------------------------------------------------------ drawing

function offsetOf(kind: "squiggle" | "line", id: string) {
  return drag?.kind === "move" && drag.target === kind && drag.id === id ? { dx: drag.dx, dy: drag.dy } : { dx: 0, dy: 0 };
}

function drawSettled(g: CanvasRenderingContext2D) {
  const editing = ui.view === "edit";
  const selected = ui.selected;
  const flow = ui.flow;

  // Guides under everything
  for (const s of doc.squiggles) {
    const isSelected = selected?.kind === "squiggle" && selected.id === s.id;
    if (!ui.showGuides && !isSelected) continue;
    const { dx, dy } = offsetOf("squiggle", s.id);
    drawGuide(g, s.shape, s.mode, s.x + dx, s.y + dy, s.size, isSelected ? 0.6 : 0.3, editing && isSelected);
  }
  if (flow.step !== "idle") drawGuide(g, doc.guideShape, doc.guideMode, flow.x, flow.y, doc.guideSize, flow.step === "placing" ? 1 : 0.8, true);

  // Trigger zones: while drawing play lines, or with a line selected in the edit view
  if (ui.tool === "draw" || (editing && selected?.kind === "line")) {
    g.save();
    g.setLineDash([4, 6]);
    g.strokeStyle = "rgba(20, 20, 20, 0.35)";
    g.lineWidth = lw(1.5);
    for (const s of doc.squiggles) {
      const { dx, dy } = offsetOf("squiggle", s.id);
      g.beginPath();
      g.arc(s.x + dx, s.y + dy, doc.line.triggerRadiusPx, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }

  // Lines leaving in a preset swap, with the squiggles they play, faded
  const { parts } = leavingPicture;
  if (parts.length) {
    g.save();
    g.globalAlpha = LEAVING_ALPHA;
    for (const { line, world } of parts) drawLine(g, line, world);
    for (const s of leavingSquiggles()) drawSquiggle(g, s);
    g.restore();
  }

  for (const line of doc.lines) drawLine(g, line, doc, selected?.kind === "line" && selected.id === line.id, offsetOf);

  // Squiggles
  const showAllKinks = ui.showKinks;
  for (const s of doc.squiggles) {
    const { dx, dy } = offsetOf("squiggle", s.id);
    const isSelected = selected?.kind === "squiggle" && selected.id === s.id;
    g.save();
    g.translate(s.x + dx, s.y + dy);
    if (isSelected) strokePath(g, s.points, 14, "rgba(47, 111, 219, 0.25)");
    strokeRegions(g, fineOf(s.points), s.shape, s.size);
    const detail = (editing && isSelected) || showAllKinks;
    if (detail) {
      const fine = fineOf(s.points);
      const { kinks } = kinksOf(fine, doc.kink);
      const phrase = editing && isSelected ? phraseOf(fine, kinks, s.shape, s.size, doc.timing) : null;
      drawKinks(g, kinks, s.shape, s.mode, s.size, s.id, undefined, true, phrase);
    }
    g.restore();
  }
}

/** The squiggles leaving lines still play, each once. */
const leavingSquiggles = () => new Set(leavingPicture.parts.flatMap((part) => part.squiggles));

const noOffset: typeof offsetOf = () => ({ dx: 0, dy: 0 });

/** A play line of `world`: loops (rests) dashed, triggers joined to the squiggles they play. `offset`: moves in progress. */
function drawLine(g: CanvasRenderingContext2D, line: PlayLine, world: SketchDoc, isSelected = false, offset = noOffset) {
  const { dx, dy } = offset("line", line.id);
  const { loops, triggers } = lineEvents(line.points, world);
  g.save();
  g.translate(dx, dy);
  g.lineWidth = lw(1.5);
  for (const loop of loops) {
    g.beginPath();
    for (let i = 0; i < loop.polygon.length; i += 2) g.lineTo(loop.polygon[i], loop.polygon[i + 1]);
    g.closePath();
    g.fillStyle = "rgba(0, 0, 0, 0.04)";
    g.fill();
    g.setLineDash([6, 6]);
    g.strokeStyle = `${line.ink}80`;
    g.stroke();
    g.setLineDash([]);
  }
  if (isSelected) strokePath(g, line.points, 12, "rgba(47, 111, 219, 0.35)");
  strokePath(g, line.points, 3.5, line.ink);
  for (const trigger of triggers) {
    g.setLineDash([2, 4]);
    g.strokeStyle = `${line.ink}99`;
    for (const id of trigger.squiggles) {
      const q = world.squiggles.find((sq) => sq.id === id);
      if (!q) continue;
      const o = offset("squiggle", id);
      g.beginPath();
      g.moveTo(trigger.x, trigger.y);
      g.lineTo(q.x + o.dx - dx, q.y + o.dy - dy);
      g.stroke();
    }
    g.setLineDash([]);
    drawTriggerDot(g, trigger.x, trigger.y, line.ink);
    g.lineWidth = lw(1.5);
  }
  g.restore();
}

function drawSquiggle(g: CanvasRenderingContext2D, s: Squiggle) {
  g.save();
  g.translate(s.x, s.y);
  strokeRegions(g, fineOf(s.points), s.shape, s.size);
  g.restore();
}

/** Part of a stroke that is all in one region of its guide. */
type Stretch = { region: number; path: Path2D };
const regionPaths = new WeakMap<Fine, { key: string; stretches: Stretch[] }>();

/** A squiggle's ink (guide-local), each part in the colour of the guide's region it is in. */
function strokeRegions(g: CanvasRenderingContext2D, fine: Fine, shape: GuideShape, size: number) {
  const key = `${shape}:${size}`;
  let cached = regionPaths.get(fine);
  if (cached?.key !== key) {
    cached = { key, stretches: [] };
    let current: Stretch | undefined;
    for (let i = 1; i < fine.n; i++) {
      const region = regionAt(shape, (fine.x[i - 1] + fine.x[i]) / 2 / size, (fine.y[i - 1] + fine.y[i]) / 2 / size);
      if (!current || current.region !== region) {
        current = { region, path: new Path2D() };
        current.path.moveTo(fine.x[i - 1], fine.y[i - 1]);
        cached.stretches.push(current);
      }
      current.path.lineTo(fine.x[i], fine.y[i]);
    }
    regionPaths.set(fine, cached);
  }
  g.lineCap = "round";
  g.lineJoin = "round";
  g.lineWidth = lw(INK_WIDTH);
  for (const { region, path } of cached.stretches) {
    g.strokeStyle = REGION_COLORS[region % REGION_COLORS.length];
    g.stroke(path);
  }
}

function hasActiveFlashes(time: number) {
  for (const lit of flashes.values()) {
    if (time >= lit && time - lit < FLASH_SEC) return true;
  }
  return false;
}

function drawTriggerDot(g: CanvasRenderingContext2D, x: number, y: number, ink: string) {
  g.beginPath();
  g.arc(x, y, 6, 0, Math.PI * 2);
  g.fillStyle = PAPER;
  g.fill();
  g.strokeStyle = ink;
  g.lineWidth = lw(2.5);
  g.stroke();
}

function drawMotion(g: CanvasRenderingContext2D, time: number, hasFlashes = hasActiveFlashes(time)) {
  if (live.line) {
    const { points } = live.line;
    strokePath(g, points, 3.5, live.lineInk);
    const { triggers } = lineEvents(points, doc, live.line.fine());
    for (const trigger of triggers) drawTriggerDot(g, trigger.x, trigger.y, live.lineInk);
  }


  if (hasFlashes) {
    for (const s of doc.squiggles) {
      const { dx, dy } = offsetOf("squiggle", s.id);
      const { kinks } = kinksOf(fineOf(s.points), doc.kink);
      g.save();
      g.translate(s.x + dx, s.y + dy);
      drawKinks(g, kinks, s.shape, s.mode, s.size, s.id, time, false, null);
      g.restore();
    }
    for (const s of leavingSquiggles()) {
      g.save();
      g.translate(s.x, s.y);
      drawKinks(g, kinksOf(fineOf(s.points), doc.kink).kinks, s.shape, s.mode, s.size, leavingKey(s.id), time, false, null);
      g.restore();
    }
  }

  const editing = ui.view === "edit";
  const flow = ui.flow;

  // The stroke in the add-stroke flow
  if (live.stroke && flow.step !== "idle") {
    const fine = live.stroke.fine();
    g.save();
    g.translate(flow.x, flow.y);
    strokeRegions(g, fine, doc.guideShape, doc.guideSize);
    const { kinks } = kinksOf(fine, doc.kink);
    const phrase = flow.step === "review" ? phraseOf(fine, kinks, doc.guideShape, doc.guideSize, doc.timing) : null;
    drawKinks(g, kinks, doc.guideShape, doc.guideMode, doc.guideSize, "live", time, true, editing ? phrase : null);
    g.restore();
  }

  // Playing dots
  for (const instance of instances) {
    const elapsed = transportBeats(time) - instance.start;
    if (elapsed < 0) continue;
    const fine = fineOf(instance.points);
    const p = pointAt(fine, arcAt(instance.spans, elapsed));
    g.beginPath();
    g.arc(p.x, p.y, 9, 0, Math.PI * 2);
    g.fillStyle = instance.ink;
    g.fill();
    g.lineWidth = lw(2.5);
    g.strokeStyle = PAPER;
    g.stroke();
  }
}

function strokePath(g: CanvasRenderingContext2D, points: readonly number[], width: number, color: string) {
  if (points.length === 0) return;
  g.beginPath();
  g.moveTo(points[0], points[1]);
  for (let i = PT; i < points.length; i += PT) g.lineTo(points[i], points[i + 1]);
  if (points.length === PT) g.lineTo(points[0] + 0.01, points[1]);
  g.lineCap = "round";
  g.lineJoin = "round";
  g.lineWidth = lw(width);
  g.strokeStyle = color;
  g.stroke();
}

/**
 * Kinks in guide-local coordinates. Always: a ring that flashes when a kink
 * sounds. `detail`: a dot per kink in its region's colour. `phrase` (edit
 * view, the selection or the stroke under review): labels with the voice and
 * the gap to the next hit in beats.
 */
function drawKinks(g: CanvasRenderingContext2D, kinks: Kink[], shape: GuideShape, mode: GuideMode | undefined, size: number, key: string, time: number | undefined, detail: boolean, phrase: Phrase | null) {
  const maps = phrase ? regionVoices(doc, shape, mode) : [];
  kinks.forEach((kink, i) => {
    const region = regionAt(shape, kink.x / size, kink.y / size);
    const color = REGION_COLORS[region % REGION_COLORS.length];
    const lit = time === undefined ? undefined : flashes.get(`${key}:${i}`);
    const age = time === undefined || lit === undefined ? Infinity : time - lit;
    if (age >= 0 && age < FLASH_SEC) {
      const f = 1 - age / FLASH_SEC;
      g.beginPath();
      g.arc(kink.x, kink.y, 10 + 22 * (1 - f), 0, Math.PI * 2);
      g.strokeStyle = color;
      g.globalAlpha = f;
      g.lineWidth = lw(4);
      g.stroke();
      g.globalAlpha = 1;
    }
    if (!detail) return;
    g.beginPath();
    g.arc(kink.x, kink.y, 6.5, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
    g.lineWidth = lw(1.5);
    g.strokeStyle = "#fff";
    g.stroke();
    if (!phrase || thumb.on) return;
    const hit = phrase.hits[i];
    const next = phrase.hits[i + 1];
    const gap = next ? next.beat - hit.beat : phrase.length - hit.beat;
    const label = `${maps[region] ? regionLabel(maps[region], mode) : "?"} ${next ? "→" : "⇥"}${formatBeats(gap)}`;
    g.font = "600 13px Inter, ui-sans-serif, system-ui, sans-serif";
    g.textBaseline = "bottom";
    g.lineWidth = lw(3.5);
    g.strokeStyle = PAPER;
    g.strokeText(label, kink.x + 9, kink.y - 6);
    g.fillStyle = INK;
    g.fillText(label, kink.x + 9, kink.y - 6);
  });
}

function formatBeats(beats: number) {
  return Math.abs(beats - Math.round(beats)) < 1e-6 ? String(Math.round(beats)) : beats.toFixed(2).replace(/0+$/, "");
}

/**
 * A split-regions guide centred on (x, y): solid black lines over
 * translucent region fills. `strength` 0..1 scales both; `labels` writes
 * each region's voice in it.
 */
function drawGuide(g: CanvasRenderingContext2D, shape: GuideShape, mode: GuideMode | undefined, x: number, y: number, size: number, strength: number, labels: boolean) {
  g.save();
  g.translate(x, y);
  const fill = (region: number, path: () => void) => {
    g.beginPath();
    path();
    g.fillStyle = REGION_COLORS[region % REGION_COLORS.length];
    g.globalAlpha = 0.16 * strength;
    g.fill();
    g.globalAlpha = 1;
  };
  g.strokeStyle = `rgba(0,0,0,${0.85 * strength})`;
  g.lineWidth = lw(2.5);
  const maps = regionVoices(doc, shape, mode);
  const label = (region: number, lx: number, ly: number) => {
    if (!labels || !maps[region] || thumb.on) return;
    g.font = "600 14px Inter, ui-sans-serif, system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = `rgba(0,0,0,${0.7 * strength})`;
    g.fillText(regionLabel(maps[region], mode), lx, ly);
  };
  if (shape === "quadrants") {
    const s = size;
    fill(0, () => g.rect(0, -s, s, s));
    fill(1, () => g.rect(-s, -s, s, s));
    fill(2, () => g.rect(-s, 0, s, s));
    fill(3, () => g.rect(0, 0, s, s));
    g.beginPath();
    g.rect(-s, -s, 2 * s, 2 * s);
    g.moveTo(-s, 0);
    g.lineTo(s, 0);
    g.moveTo(0, -s);
    g.lineTo(0, s);
    g.stroke();
    const o = s * 0.82;
    label(0, o, -o);
    label(1, -o, -o);
    label(2, -o, o);
    label(3, o, o);
  } else if (shape === "sectors") {
    const n = 6;
    const step = (Math.PI * 2) / n;
    for (let i = 0; i < n; i++) {
      // Region i spans angles i·step..(i+1)·step counter-clockwise from +x (screen y down: negate).
      fill(i, () => {
        g.moveTo(0, 0);
        g.arc(0, 0, size, -(i + 1) * step, -i * step);
        g.closePath();
      });
    }
    g.beginPath();
    g.arc(0, 0, size, 0, Math.PI * 2);
    for (let i = 0; i < n; i++) {
      g.moveTo(0, 0);
      g.lineTo(Math.cos(i * step) * size, -Math.sin(i * step) * size);
    }
    g.stroke();
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) * step;
      label(i, Math.cos(a) * size * 0.8, -Math.sin(a) * size * 0.8);
    }
  } else {
    const n = 4;
    const band = (2 * size) / n;
    for (let i = 0; i < n; i++) fill(i, () => g.rect(-size, -size + i * band, 2 * size, band));
    g.beginPath();
    g.rect(-size, -size, 2 * size, 2 * size);
    for (let i = 1; i < n; i++) {
      g.moveTo(-size, -size + i * band);
      g.lineTo(size, -size + i * band);
    }
    g.stroke();
    for (let i = 0; i < n; i++) label(i, size * 0.85, -size + (i + 0.5) * band);
  }
  // The origin
  g.beginPath();
  g.arc(0, 0, 3.5, 0, Math.PI * 2);
  g.fillStyle = `rgba(0,0,0,${strength})`;
  g.fill();
  g.restore();
}
