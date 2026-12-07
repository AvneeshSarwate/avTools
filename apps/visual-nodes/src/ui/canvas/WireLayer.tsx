// Wires, drawn in page space in tldraw's OnTheCanvas slot. React renders one
// <path> per wire and re-renders only when the set of wires changes. Where a
// wire is comes from the node shapes' positions, tracked by a tldraw effect
// that writes the path's `d` directly, so dragging a node moves its wires
// without rendering anything.
import { useEffect, useRef } from "react";
import { react, useEditor } from "tldraw";
import { useSnapshot } from "valtio";
import { countRender, graph, send } from "../store.ts";
import { inputPort, outputPort, shapeIdOf, wirePath } from "./layout.ts";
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
  // The effect below reads the list through a ref and restarts when it changes.
  const signature = wires.map((wire) => `${wire.key}/${wire.count}`).join("|");
  const wiresRef = useRef(wires);
  wiresRef.current = wires;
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
    });
  }, [editor, signature]);

  return (
    <svg ref={layerRef} className="vn-wires">
      {wires.map((wire) => (
        <g key={wire.key} className={wire.delayed ? "vn-wire is-delayed" : "vn-wire"}>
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
      <path ref={setBandElement} className="vn-wire__band" />
    </svg>
  );
}
