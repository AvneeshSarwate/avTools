// Wires, drawn in page space in tldraw's OnTheCanvas slot. React renders one
// <path> per wire and re-renders only when the set of wires changes. Where a
// wire is comes from the node shapes' positions, tracked by a tldraw effect
// that writes the path's `d` directly, so dragging a node moves its wires
// without rendering anything.
//
// A second kind of line, dotted, runs from a script node to each node whose
// param expressions read its channels: the dependency that is not a wire.
import { useEffect, useRef } from "react";
import { react, useEditor } from "tldraw";
import { useSnapshot } from "valtio";
import { countRender, graph, send } from "../store.ts";
import { inputPort, outputPort, refPath, refPort, shapeIdOf, wirePath } from "./layout.ts";
import { setBandElement } from "./wireDrag.ts";

interface Wire {
  key: string;
  from: string;
  to: string;
  index: number;
  count: number;
  delayed: boolean;
}

export function WireLayer() {
  countRender("WireLayer");
  const editor = useEditor();
  const snap = useSnapshot(graph);
  const wires: Wire[] = [];
  for (const node of Object.values(snap.doc.nodes)) {
    const info = snap.info[node.id];
    node.inputs.forEach((from, index) => {
      if (!from || !snap.doc.nodes[from]) return;
      wires.push({ key: `${from}>${node.id}:${index}`, from, to: node.id, index, count: info?.inputs.length ?? 1, delayed: info?.kind === "feedback" });
    });
  }
  const reads: { key: string; from: string; to: string }[] = [];
  for (const [id, info] of Object.entries(snap.info)) {
    if (!snap.doc.nodes[id]) continue;
    for (const from of info.refs ?? []) if (snap.doc.nodes[from] && from !== id) reads.push({ key: `${from}~${id}`, from, to: id });
  }
  // The effect below reads the lists through refs and restarts when they change.
  const signature = `${wires.map((wire) => `${wire.key}/${wire.count}`).join("|")}#${reads.map((read) => read.key).join("|")}`;
  const wiresRef = useRef(wires);
  wiresRef.current = wires;
  const readsRef = useRef(reads);
  readsRef.current = reads;
  const layerRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    return react("visual-nodes wires", () => {
      const layer = layerRef.current;
      if (!layer) return;
      for (const wire of wiresRef.current) {
        const a = editor.getShape(shapeIdOf(wire.from));
        const b = editor.getShape(shapeIdOf(wire.to));
        if (!a || !b) continue;
        const out = outputPort((a.props as { h: number }).h);
        const into = inputPort(wire.index, wire.count, (b.props as { h: number }).h);
        const d = wirePath(a.x + out.x, a.y + out.y, b.x + into.x, b.y + into.y);
        for (const path of layer.querySelectorAll(`[data-wire="${CSS.escape(wire.key)}"]`)) path.setAttribute("d", d);
      }
      for (const read of readsRef.current) {
        const a = editor.getShape(shapeIdOf(read.from));
        const b = editor.getShape(shapeIdOf(read.to));
        if (!a || !b) continue;
        const out = outputPort((a.props as { h: number }).h);
        const into = refPort();
        const group = layer.querySelector(`[data-read="${CSS.escape(read.key)}"]`);
        const d = refPath(a.x + out.x, a.y + out.y, b.x + into.x, b.y + into.y);
        for (const path of group?.querySelectorAll("path") ?? []) path.setAttribute("d", d);
        group?.querySelector("circle")?.setAttribute("transform", `translate(${b.x + into.x},${b.y + into.y})`);
      }
    });
  }, [editor, signature]);

  return (
    <svg ref={layerRef} className="vn-wires">
      {wires.map((wire) => (
        <g key={wire.key} className={wire.delayed ? "vn-wire is-delayed" : "vn-wire"}>
          <path className="vn-wire__edge" data-wire={wire.key} />
          <path className="vn-wire__line" data-wire={wire.key} />
          <path
            className="vn-wire__hit"
            data-wire={wire.key}
            onContextMenu={(event) => {
              event.preventDefault();
              event.stopPropagation();
              void send([{ op: "setInput", id: wire.to, index: wire.index, from: null }]);
            }}
          >
            <title>{`${wire.from} → ${wire.to}${wire.delayed ? " (one frame late)" : ""}. Right-click to remove.`}</title>
          </path>
        </g>
      ))}
      {reads.map((read) => (
        <g key={read.key} className="vn-read" data-read={read.key}>
          <path className="vn-read__edge" />
          <path className="vn-read__line" />
          <circle r={3} />
        </g>
      ))}
      <path ref={setBandElement} className="vn-wire__band" />
    </svg>
  );
}
