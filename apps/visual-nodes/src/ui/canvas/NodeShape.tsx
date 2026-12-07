// A node on the canvas: a tldraw shape that is a view of one document node.
// The shape's own props hold only its size and which node it shows; nothing
// that changes while the graph runs goes through tldraw or React. The
// thumbnail is a canvas the host's presenter draws into.
import { useEffect, useRef } from "react";
import { BaseBoxShapeUtil, HTMLContainer, type RecordProps, T, type TLBaseBoxShape, useEditor } from "tldraw";
import { useSnapshot } from "valtio";
import { countRender, engine, graph, send } from "../store.ts";
import { HEADER_H, inputPort, NODE_TYPE, NODE_W, outputPort, PORT_R } from "./layout.ts";
import { startWireDrag } from "./wireDrag.ts";

export type NodeShape = TLBaseBoxShape & { props: { w: number; h: number; nodeId: string } };

const PREVIEW_PIXELS = 400;

function Preview({ nodeId, height }: { nodeId: string; height: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const idRef = useRef(nodeId);
  idRef.current = nodeId;
  useEffect(() => {
    const canvas = ref.current;
    const presenter = engine()?.presenter;
    if (!canvas || !presenter) return;
    return presenter.register(canvas, () => idRef.current);
  }, []);
  return <canvas ref={ref} className="vn-node__preview" width={PREVIEW_PIXELS} height={Math.round((PREVIEW_PIXELS * height) / NODE_W)} />;
}

function NodeView({ shape }: { shape: NodeShape }) {
  countRender("NodeView");
  const editor = useEditor();
  const { nodeId, h } = shape.props;
  const snap = useSnapshot(graph);
  const node = snap.doc.nodes[nodeId];
  const info = snap.info[nodeId];
  if (!node) return <HTMLContainer className="vn-node is-missing" />;
  const inputs = info?.inputs ?? [];
  const isOutput = snap.doc.output === nodeId;
  const problem = info?.error ?? Object.values(info?.exprErrors ?? {})[0] ?? null;
  const out = outputPort(h);
  const stop = (event: React.PointerEvent) => event.stopPropagation();

  return (
    <HTMLContainer className={["vn-node", node.bypass ? "is-bypassed" : "", isOutput ? "is-output" : "", problem ? "has-error" : ""].filter(Boolean).join(" ")} data-vn-node={nodeId}>
      <div className="vn-node__header" style={{ height: HEADER_H }}>
        <span className="vn-node__name">{nodeId}</span>
        {node.type !== nodeId.replace(/\d+$/, "") ? <span className="vn-node__type">{node.type}</span> : null}
        <span className="vn-node__flags">
          {info?.animated ? <span className="vn-node__lamp" title="renders every frame" /> : null}
          <button
            type="button"
            className={node.bypass ? "vn-flag is-on" : "vn-flag"}
            title="bypass: pass the first input through"
            onPointerDown={stop}
            onClick={() => void send([{ op: "setBypass", id: nodeId, bypass: !node.bypass }])}
          >
            B
          </button>
          <button
            type="button"
            className={isOutput ? "vn-flag vn-flag--output is-on" : "vn-flag vn-flag--output"}
            title="output: show this node in the viewer"
            onPointerDown={stop}
            onClick={() => void send([{ op: "setOutput", id: isOutput ? null : nodeId }])}
          >
            O
          </button>
        </span>
      </div>
      <Preview nodeId={nodeId} height={h - HEADER_H} />
      {problem ? (
        <div className="vn-node__error" title={problem}>
          {problem}
        </div>
      ) : null}
      {inputs.map((name, index) => {
        const at = inputPort(index, inputs.length, h);
        const from = node.inputs[index] ?? null;
        return (
          <div
            key={name}
            className={from ? "vn-port vn-port--in is-wired" : "vn-port vn-port--in"}
            style={{ left: at.x - PORT_R, top: at.y - PORT_R, width: PORT_R * 2, height: PORT_R * 2 }}
            data-vn-port={index}
            data-vn-node={nodeId}
            title={from ? `${name} ← ${from} (drag to move the wire, right-click to remove)` : `${name} (drag to a node to read from it)`}
            onPointerDown={(event) => {
              if (event.button !== 0) return stop(event);
              if (from) startWireDrag(editor, event, { kind: "from-output", from, detach: { to: nodeId, index } });
              else startWireDrag(editor, event, { kind: "from-input", to: nodeId, index });
            }}
            onContextMenu={(event) => {
              event.preventDefault();
              event.stopPropagation();
              if (from) void send([{ op: "setInput", id: nodeId, index, from: null }]);
            }}
          >
            {inputs.length > 1 ? <span className="vn-port__label">{name}</span> : null}
          </div>
        );
      })}
      <div
        className="vn-port vn-port--out"
        style={{ left: out.x - PORT_R, top: out.y - PORT_R, width: PORT_R * 2, height: PORT_R * 2 }}
        data-vn-port="out"
        data-vn-node={nodeId}
        title="output (drag to a node's input)"
        onPointerDown={(event) => {
          if (event.button !== 0) return stop(event);
          startWireDrag(editor, event, { kind: "from-output", from: nodeId });
        }}
      />
    </HTMLContainer>
  );
}

export class NodeShapeUtil extends BaseBoxShapeUtil<TLBaseBoxShape> {
  static override type = NODE_TYPE as TLBaseBoxShape["type"];
  static override props = { w: T.number, h: T.number, nodeId: T.string } as unknown as RecordProps<TLBaseBoxShape>;

  override getDefaultProps(): TLBaseBoxShape["props"] {
    return { w: NODE_W, h: 140, nodeId: "" } as unknown as TLBaseBoxShape["props"];
  }

  override canResize(): boolean {
    return false;
  }

  override canEdit(): boolean {
    return false;
  }

  override hideRotateHandle(): boolean {
    return true;
  }

  override component(shape: TLBaseBoxShape) {
    return <NodeView shape={shape as NodeShape} />;
  }

  override getIndicatorPath(shape: TLBaseBoxShape) {
    const path = new Path2D();
    path.rect(0, 0, shape.props.w, shape.props.h);
    return path;
  }
}
