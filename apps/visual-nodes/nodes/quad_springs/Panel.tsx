// The properties panel of quad_springs: what the four corners share, in two
// columns, then a square cut in four that picks the corner whose own settings
// are shown.
import type { NodeHandle, ParamValues } from "@vn/script";
import { useEffect, useState } from "react";
import type { Corner, specs } from "../quad_springs.ts";

type Node = NodeHandle<unknown, ParamValues<typeof specs>, undefined, { corner: Corner }>;

const NAMES: [Corner, string][] = [
  ["TL", "top left"],
  ["TR", "top right"],
  ["BL", "bottom left"],
  ["BR", "bottom right"],
];

const CSS = `
.qs { container-type: inline-size; padding: 2px 10px 12px; }
.qs-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 14px; }
.qs-head { margin: 10px 0 2px; color: var(--c-text-faint); font-size: 12px; }
.qs-corner { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--c-line-soft); }
.qs-pick { display: flex; align-items: center; gap: 14px; }
.qs-pick > :last-child { flex: 1; min-width: 0; }
.qs-square { flex: none; display: grid; grid-template-columns: 1fr 1fr; gap: 3px; width: 84px; height: 84px; }
.qs-square button { padding: 0; border: 0; cursor: pointer; opacity: 0.3; }
.qs-square button:hover { opacity: 0.6; }
.qs-square button[aria-pressed="true"] { opacity: 1; box-shadow: 0 0 0 1.5px var(--c-text); }
.qs-square button:focus-visible { outline: 2px solid var(--c-select); outline-offset: 2px; }
.qs-off { opacity: 0.4; }
.qs-off:hover, .qs-off:focus-within { opacity: 1; }
@container (max-width: 290px) { .qs-grid { grid-template-columns: minmax(0, 1fr); } }
`;

const css = ([r, g, b]: readonly number[]) => `rgb(${r * 255} ${g * 255} ${b * 255})`;

/** A switch's value now, after its function if it has one. */
function useOn(node: Node, name: `${Corner}_${"frame" | "point" | "joint"}Show` | "showPoint"): boolean {
  const [on, setOn] = useState(true);
  useEffect(() => node.onFrame(({ params }) => setOn(params[name])), [node, name]);
  return on;
}

function Square({ node }: { node: Node }) {
  const params = node.useParams();
  const { corner } = node.useUi();
  return (
    <div className="qs-square" role="group" aria-label="corner">
      {NAMES.map(([name, title]) => (
        <button key={name} type="button" title={title} aria-label={title} aria-pressed={corner === name} style={{ background: css(params[`${name}_color`]) }} onClick={() => (node.ui.corner = name)} />
      ))}
    </div>
  );
}

/** One spring of a corner: how it pulls, then how it is drawn. */
function Spring({ node, corner, part }: { node: Node; corner: Corner; part: "frame" | "point" }) {
  const { Param } = node;
  const on = useOn(node, `${corner}_${part}Show`);
  return (
    <div>
      <div className="qs-head">{part === "frame" ? "Spring to frame" : "Spring to point"}</div>
      <Param name={`${corner}_${part}`} label="tension ×" />
      <Param name={`${corner}_${part}Len`} label="length +" />
      <Param name={`${corner}_${part}Show`} label="show" />
      <div className={on ? undefined : "qs-off"}>
        <Param name={`${corner}_${part}Color`} label="colour" />
        <Param name={`${corner}_${part}Width`} label="width" />
      </div>
    </div>
  );
}

function CornerSettings({ node }: { node: Node }) {
  const { Param } = node;
  const { corner } = node.useUi();
  const joint = useOn(node, `${corner}_jointShow`);
  return (
    // Keyed, so nothing being typed for one corner carries over to the next.
    <div key={corner} className="qs-corner">
      <div className="qs-pick">
        <Square node={node} />
        <div>
          <div>{NAMES.find(([name]) => name === corner)![1]}</div>
          <Param name={`${corner}_color`} label="colour" />
        </div>
      </div>
      <div className="qs-grid">
        <Spring node={node} corner={corner} part="frame" />
        <Spring node={node} corner={corner} part="point" />
      </div>
      <div className="qs-head">Joint</div>
      <div className="qs-grid">
        <Param name={`${corner}_jointShow`} label="show" />
        <div className={joint ? undefined : "qs-off"}>
          <Param name={`${corner}_jointSize`} label="size" />
        </div>
        <div className={joint ? undefined : "qs-off"}>
          <Param name={`${corner}_jointColor`} label="colour" />
        </div>
      </div>
    </div>
  );
}

export function Panel({ node }: { node: Node }) {
  const { Param } = node;
  const point = useOn(node, "showPoint");
  return (
    <div className="qs">
      <style>{CSS}</style>
      <div className="qs-head">Motion</div>
      <div className="qs-grid">
        <Param name="radius" />
        <Param name="period" />
        <Param name="wander" />
        <Param name="wanderRate" label="rate" />
      </div>
      <div className="qs-grid">
        <div>
          <div className="qs-head">Springs to frame</div>
          <Param name="frameTension" label="tension" />
          <Param name="frameLength" label="length" />
        </div>
        <div>
          <div className="qs-head">Springs to point</div>
          <Param name="pointTension" label="tension" />
          <Param name="pointLength" label="length" />
        </div>
        <Param name="drag" />
      </div>
      <div className="qs-head">Rectangles</div>
      <div className="qs-grid">
        <Param name="linesOnly" label="lines only" />
        <Param name="lineWidth" label="line width" />
        <Param name="cornerRadius" label="rounding" />
        <Param name="antialias" />
        <Param name="background" label="backdrop" />
      </div>
      <div className="qs-head">Circling point</div>
      <div className="qs-grid">
        <Param name="showPoint" label="show" />
        <Param name="showPath" label="path" />
        <div className={point ? undefined : "qs-off"}>
          <Param name="pointColor" label="colour" />
        </div>
        <div className={point ? undefined : "qs-off"}>
          <Param name="pointSize" label="size" />
        </div>
      </div>
      <CornerSettings node={node} />
    </div>
  );
}
