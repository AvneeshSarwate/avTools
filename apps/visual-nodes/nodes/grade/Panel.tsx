// The panel of grade: one curve at a time to shape, with the others behind it,
// over the plain params.
import type { NodeHandle, ParamValues } from "@vn/script";
import { useMemo, useRef } from "react";
import type { GradeState, GradeUi, specs } from "../grade.ts";
import { type CurveName, neutral, type Point, sample, SIZE, wraps } from "./curves.ts";

export type GradeNode = NodeHandle<unknown, ParamValues<typeof specs>, GradeState, GradeUi>;

const TABS: { name: CurveName; label: string; title: string; color: string }[] = [
  { name: "all", label: "RGB", title: "brightness in, brightness out", color: "#d9d9d9" },
  { name: "red", label: "R", title: "red in, red out", color: "#ff6b6b" },
  { name: "green", label: "G", title: "green in, green out", color: "#62d26f" },
  { name: "blue", label: "B", title: "blue in, blue out", color: "#64a5ff" },
  { name: "hueHue", label: "Hue", title: "turn each hue into another: up and down go round the wheel", color: "#d58cff" },
  { name: "hueSat", label: "Sat", title: "each hue's saturation", color: "#ffc24d" },
  { name: "hueLight", label: "Light", title: "each hue's lightness", color: "#4fd8d0" },
];

const W = 320;
const H = 200;
const HUES = `linear-gradient(to right, ${Array.from({ length: 13 }, (_, i) => `oklch(0.72 0.13 ${i * 30})`).join()})`;

const CSS = `
.gr { padding: 8px 10px 10px; }
.gr-tabs { display: flex; gap: 2px; margin-bottom: 6px; }
.gr-tab { flex: 1 1 auto; display: flex; align-items: center; height: 24px; border-radius: var(--radius); }
.gr-tab.is-focus { background: var(--c-surface-4); }
.gr-tab button { height: 100%; padding: 0; border: 0; background: none; color: var(--c-text-dim); font: inherit; font-size: 12px; cursor: pointer; }
.gr-tab button:hover, .gr-tab.is-focus button { color: var(--c-text); }
.gr-tab__name { flex: 1; text-align: left; }
.gr-tab__name.is-used::after { content: "•"; margin-left: 2px; color: var(--c-select); }
.gr-tab .gr-tab__show { width: 18px; display: grid; place-items: center; }
.gr-tab__show::before { content: ""; box-sizing: border-box; width: 9px; height: 9px; border: 1px solid var(--line); border-radius: 50%; }
.gr-tab__show[aria-pressed="true"]::before { background: var(--line); }
.gr-graph { display: block; width: 100%; aspect-ratio: ${W} / ${H}; background: var(--c-base); touch-action: none; cursor: crosshair; overflow: visible; }
.gr-graph circle { cursor: grab; }
.gr-hues { height: 8px; }
.gr-foot { display: flex; justify-content: space-between; align-items: center; margin: 4px 0 6px; color: var(--c-text-faint); font-size: 12px; }
.gr-foot button { border: 0; background: none; color: var(--c-text-dim); font: inherit; cursor: pointer; }
.gr-foot button:disabled { opacity: 0.4; cursor: default; }
`;

/** A curve as the points of an SVG polyline. */
function trace(name: CurveName, points: readonly (readonly [number, number])[]) {
  const wrap = wraps(name);
  const samples = sample(points, wrap);
  const at = Array.from(samples, (y, i) => `${((i / (wrap ? SIZE : SIZE - 1)) * W).toFixed(1)},${((1 - y) * H).toFixed(1)}`);
  if (wrap) at.push(`${W},${((1 - samples[0]) * H).toFixed(1)}`);
  return at.join(" ");
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function Panel({ node }: { node: GradeNode }) {
  const { Param } = node;
  const { curves } = node.useState();
  const { curve: name, hidden } = node.useUi();
  const tab = TABS.find((entry) => entry.name === name)!;
  const points = curves[name];
  const drag = useRef<{ index: number; gesture: string } | null>(null);
  const lines = useMemo(() => Object.fromEntries(TABS.map((entry) => [entry.name, trace(entry.name, curves[entry.name])])) as Record<CurveName, string>, [curves]);

  const save = (next: Point[], gesture?: string) => node.setState({ curves: { ...(curves as GradeState["curves"]), [name]: next } }, gesture);
  const copy = () => points.map(([x, y]): Point => [x, y]);
  const where = (event: React.MouseEvent<SVGSVGElement>): Point => {
    const box = event.currentTarget.getBoundingClientRect();
    const unit = (n: number) => Math.min(1, Math.max(0, n));
    return [unit((event.clientX - box.left) / box.width), unit(1 - (event.clientY - box.top) / box.height)];
  };
  const near = ([x, y]: Point) => points.findIndex(([px, py]) => Math.hypot((px - x) * W, (py - y) * H) < 10);
  const remove = (index: number) => {
    // A brightness curve needs its two ends; a hue one, something to go through.
    if (index >= 0 && points.length > (wraps(name) ? 1 : 2)) save(copy().filter((_, i) => i !== index));
  };

  return (
    <div className="gr">
      <style>{CSS}</style>
      <div className="gr-tabs">
        {TABS.map((entry) => (
          <div key={entry.name} className={`gr-tab${entry.name === name ? " is-focus" : ""}`} style={{ "--line": entry.color } as React.CSSProperties}>
            <button
              type="button"
              className="gr-tab__show"
              title={`show ${entry.label} behind the curve being edited`}
              aria-label={`show ${entry.label}`}
              aria-pressed={!hidden?.[entry.name]}
              onClick={() => (node.ui.hidden = { ...hidden, [entry.name]: !hidden?.[entry.name] })}
            />
            <button type="button" title={entry.title} aria-pressed={entry.name === name} className={`gr-tab__name${same(curves[entry.name], neutral(entry.name)) ? "" : " is-used"}`} onClick={() => (node.ui.curve = entry.name)}>
              {entry.label}
            </button>
          </div>
        ))}
      </div>
      <svg
        className="gr-graph"
        viewBox={`0 0 ${W} ${H}`}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          const at = where(event);
          const gesture = node.newGesture();
          let index = near(at);
          if (index < 0) {
            const next = [...copy(), at].sort((a, b) => a[0] - b[0]);
            index = next.indexOf(at);
            save(next, gesture);
          }
          drag.current = { index, gesture };
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          if ((event.buttons & 1) === 0) {
            drag.current = null;
            return;
          }
          const { index, gesture } = drag.current;
          const next = copy();
          // The document may not have the point just added yet.
          if (!next[index]) return;
          const [x, y] = where(event);
          const low = index > 0 ? next[index - 1][0] + 0.01 : 0;
          const high = index < next.length - 1 ? next[index + 1][0] - 0.01 : 1;
          next[index] = [Math.max(low, Math.min(high, x)), y];
          save(next, gesture);
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onLostPointerCapture={() => (drag.current = null)}
        onContextMenu={(event) => {
          event.preventDefault();
          remove(near(where(event)));
        }}
      >
        <g stroke="#2c2c2c">
          {[0.25, 0.5, 0.75].map((at) => (
            <path key={at} d={`M${at * W} 0V${H}M0 ${at * H}H${W}`} />
          ))}
        </g>
        <path d={wraps(name) ? `M0 ${H / 2}H${W}` : `M0 ${H}L${W} 0`} stroke="#5f5f5f" strokeDasharray="4 4" />
        {/* Dashed when across means something else: hue, not brightness, or the other way. */}
        {TABS.filter((entry) => entry.name !== name && !hidden?.[entry.name]).map((entry) => (
          <polyline key={entry.name} points={lines[entry.name]} fill="none" stroke={entry.color} strokeOpacity={0.4} strokeDasharray={wraps(entry.name) === wraps(name) ? undefined : "2 4"} />
        ))}
        <polyline points={lines[name]} fill="none" stroke={tab.color} strokeWidth={2} />
        {points.map(([x, y], index) => (
          <circle key={index} cx={x * W} cy={(1 - y) * H} r={5} fill="#121212" stroke={tab.color} strokeWidth={2} />
        ))}
      </svg>
      {wraps(name) ? <div className="gr-hues" style={{ background: HUES }} /> : null}
      <div className="gr-foot">
        <span>click to add a point, right-click to remove</span>
        <button type="button" disabled={same(points, neutral(name))} onClick={() => save(neutral(name))}>
          Reset
        </button>
      </div>
      <Param name="exposure" />
      <Param name="contrast" />
      <Param name="saturation" />
    </div>
  );
}
