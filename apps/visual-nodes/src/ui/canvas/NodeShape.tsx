// A node on the canvas: a tldraw shape that is a view of one document node.
// The shape's own props hold only its size and which node it shows; nothing
// that changes while the graph runs goes through tldraw or React. The
// thumbnail is a canvas the host's presenter draws into.
import MarkdownIt from "markdown-it";
import { useEffect, useMemo, useRef, useState } from "react";
import { BaseBoxShapeUtil, HTMLContainer, type RecordProps, T, type TLBaseBoxShape, useEditor, useValue } from "tldraw";
import { useSnapshot } from "valtio";
import { countRender, engine, graph, onMonitor, send } from "../store.ts";
import { FOOTER_H, HEADER_H, inputPort, NODE_TYPE, NODE_W, outputPort, PORT_R } from "./layout.ts";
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

function showChannel(value: unknown): string {
  if (Array.isArray(value)) return value.map((n) => Number(n).toFixed(2)).join(", ");
  return typeof value === "number" ? value.toFixed(3) : String(value ?? "");
}

/**
 * What a node's own controls are touched with is theirs: tldraw would begin a
 * drag of the node with it, and cancel the tap, which then does not click.
 */
function useClaims() {
  const editor = useEditor();
  return useMemo(() => {
    const claim = (event: React.PointerEvent | React.TouchEvent) => {
      if ((event.target as Element).closest("button, input, textarea, [data-vn-port]")) editor.markEventAsHandled(event);
    };
    return { onPointerDown: claim, onPointerUp: claim, onPointerCancel: claim, onTouchStart: claim, onTouchEnd: claim };
  }, [editor]);
}

/** A script node's face: its channels and their values, written straight to the DOM from monitor frames. */
function Channels({ nodeId, names }: { nodeId: string; names: readonly string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(
    () =>
      onMonitor((frame) => {
        const values = frame.channels?.[nodeId];
        if (!ref.current || !values) return;
        for (const cell of ref.current.querySelectorAll<HTMLElement>("[data-channel]")) {
          const text = showChannel(values[cell.dataset.channel!]);
          if (cell.textContent !== text) cell.textContent = text;
        }
      }),
    [nodeId],
  );
  return (
    <div ref={ref} className="vn-node__channels">
      {names.map((name) => (
        <div key={name} className="vn-channel">
          <span className="vn-channel__name">{name}</span>
          <span className="vn-channel__value" data-channel={name} />
        </div>
      ))}
    </div>
  );
}

// Raw HTML in the text is shown as text, so a project file cannot put markup or script in the page.
const markdown = new MarkdownIt({ html: false, linkify: true, breaks: true });

/**
 * A note: Markdown (or plain text). A double click edits it in place: that is
 * tldraw's own "editing a shape" state, so clicking away or Escape ends it.
 */
function CommentView({ shape }: { shape: NodeShape }) {
  countRender("CommentView");
  const editor = useEditor();
  const nodeId = shape.props.nodeId;
  const snap = useSnapshot(graph);
  const node = snap.doc.nodes[nodeId];
  const specs = snap.info[nodeId]?.params ?? [];
  const text = String(node?.params.text ?? specs.find((spec) => spec.name === "text")?.default ?? "");
  const plain = node?.params.format === "plain";
  const html = useMemo(() => (plain ? "" : markdown.render(text)), [plain, text]);
  const editing = useValue("editing this note", () => editor.getEditingShapeId() === shape.id, [editor, shape.id]);
  const [draft, setDraft] = useState(text);
  const latest = useRef({ draft, text, discard: false });
  latest.current.draft = draft;
  latest.current.text = text;
  useEffect(() => {
    if (!editing) return;
    setDraft(latest.current.text);
    latest.current.discard = false;
    // When editing ends, however it ends, the text is kept (unless Escape said not to).
    return () => {
      const { draft: typed, text: saved, discard } = latest.current;
      if (!discard && typed !== saved) void send([{ op: "setParam", id: nodeId, param: "text", value: typed }]);
    };
  }, [editing, nodeId]);
  const claims = useClaims();
  return (
    <HTMLContainer {...claims} className="vn-node vn-comment" data-vn-node={nodeId}>
      {editing ? (
        <textarea
          className="vn-comment__edit"
          autoFocus
          spellCheck={false}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyUp={(event) => event.stopPropagation()}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === "Escape") {
              latest.current.discard = true;
              editor.setEditingShape(null);
            } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) editor.setEditingShape(null);
          }}
        />
      ) : plain ? (
        <div className="vn-comment__body is-plain">{text}</div>
      ) : (
        <div className="vn-comment__body" dangerouslySetInnerHTML={{ __html: html }} />
      )}
    </HTMLContainer>
  );
}

function NodeView({ shape }: { shape: NodeShape }) {
  countRender("NodeView");
  const editor = useEditor();
  const { nodeId, h } = shape.props;
  const [showInfo, setShowInfo] = useState(false);
  const claims = useClaims();
  const snap = useSnapshot(graph);
  const node = snap.doc.nodes[nodeId];
  const info = snap.info[nodeId];
  if (!node) return <HTMLContainer className="vn-node is-missing" />;
  if (node.type === "comment") return <CommentView shape={shape} />;
  const inputs = info?.inputs ?? [];
  const isOutput = snap.doc.output === nodeId;
  const isScript = info?.kind === "script";
  /** A script node that draws looks like any picture node; one that does not shows its channels. */
  const drawn = info?.picture !== false;
  const problem = info?.error ?? Object.values(info?.exprErrors ?? {})[0] ?? null;
  const out = outputPort(h);

  return (
    <HTMLContainer {...claims} className={["vn-node", !drawn ? "is-script" : "", node.bypass ? "is-bypassed" : "", isOutput ? "is-output" : "", problem ? "has-error" : ""].filter(Boolean).join(" ")} data-vn-node={nodeId}>
      <div className="vn-node__header" style={{ height: HEADER_H }}>
        <span className="vn-node__flags">
          {info?.animated ? <span className="vn-node__lamp" title="renders every frame" /> : null}
          {drawn ? (
          <button type="button" className={showInfo ? "vn-flag is-on" : "vn-flag"} title="info: resolution and pixel format" onClick={() => setShowInfo(!showInfo)}>
            i
          </button>
          ) : null}
          {isScript && inputs.length === 0 ? null : (
          <button
            type="button"
            className={node.bypass ? "vn-flag is-on" : "vn-flag"}
            title="bypass: pass the first input through"
           
            onClick={() => void send([{ op: "setBypass", id: nodeId, bypass: !node.bypass }])}
          >
            B
          </button>
          )}
          {drawn ? (
          <button
            type="button"
            className={isOutput ? "vn-flag vn-flag--output is-on" : "vn-flag vn-flag--output"}
            title="output: show this node behind the graph (O)"
           
            onClick={() => void send([{ op: "setOutput", id: isOutput ? null : nodeId }])}
          >
            O
          </button>
          ) : null}
        </span>
      </div>
      {drawn ? <Preview nodeId={nodeId} height={h - HEADER_H - FOOTER_H} /> : <Channels nodeId={nodeId} names={info?.channels ?? []} />}
      {drawn && showInfo && info?.size ? (
        <div className="vn-node__info" style={{ top: HEADER_H }}>
          {info.size[0]}×{info.size[1]} {info.format}
        </div>
      ) : null}
      <div className="vn-node__footer" style={{ height: FOOTER_H }}>
        <span className="vn-node__name">{nodeId}</span>
        {node.type !== nodeId.replace(/\d+$/, "") ? <span className="vn-node__type">{node.type}</span> : null}
      </div>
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
      {!drawn ? null : (
      <div
        className="vn-port vn-port--out"
        style={{ left: out.x - PORT_R, top: out.y - PORT_R, width: PORT_R * 2, height: PORT_R * 2 }}
        data-vn-port="out"
        data-vn-node={nodeId}
        title="output (drag to a node's input)"
        onPointerDown={(event) => {
          startWireDrag(editor, event, { kind: "from-output", from: nodeId });
        }}
      />
      )}
    </HTMLContainer>
  );
}

export class NodeShapeUtil extends BaseBoxShapeUtil<TLBaseBoxShape> {
  static override type = NODE_TYPE as TLBaseBoxShape["type"];
  static override props = { w: T.number, h: T.number, nodeId: T.string } as unknown as RecordProps<TLBaseBoxShape>;

  override getDefaultProps(): TLBaseBoxShape["props"] {
    return { w: NODE_W, h: 140, nodeId: "" } as unknown as TLBaseBoxShape["props"];
  }

  /** Only notes: every other node's size is the picture's. */
  override canResize(shape: TLBaseBoxShape): boolean {
    return graph.doc.nodes[(shape as NodeShape).props.nodeId]?.type === "comment";
  }

  /** Only notes: a double click edits their text in place. */
  override canEdit(shape: TLBaseBoxShape): boolean {
    return graph.doc.nodes[(shape as NodeShape).props.nodeId]?.type === "comment";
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
