// Dragging a wire from a port. The rubber band is drawn by writing to one
// SVG path directly (WireLayer owns the element); only the drop becomes a
// document command.
import type { Editor } from "tldraw";
import type { Command } from "../../runtime/doc.ts";
import { graph, send } from "../store.ts";
import { inputPort, NODE_TYPE, outputPort, shapeIdOf, wirePath } from "./layout.ts";

type Start =
  /** From an output: looking for an input to feed. `detach` is the wire being pulled off, if any. */
  | { kind: "from-output"; from: string; detach?: { to: string; index: number } }
  /** From an empty input: looking for a node to read from. */
  | { kind: "from-input"; to: string; index: number };

let bandPath: SVGPathElement | null = null;

export function setBandElement(element: SVGPathElement | null): void {
  bandPath = element;
}

function nodeAt(editor: Editor, clientX: number, clientY: number): { id: string; input?: number } | null {
  const port = (document.elementFromPoint(clientX, clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-vn-port]");
  if (port?.dataset.vnNode) return { id: port.dataset.vnNode, input: port.dataset.vnPort === "out" ? undefined : Number(port.dataset.vnPort) };
  const shape = editor.getShapeAtPoint(editor.screenToPage({ x: clientX, y: clientY }), { hitInside: true });
  if (shape?.type !== NODE_TYPE) return null;
  const id = (shape.props as { nodeId: string }).nodeId;
  return graph.doc.nodes[id] ? { id } : null;
}

function anchor(editor: Editor, start: Start): { x: number; y: number } | null {
  const id = start.kind === "from-output" ? start.from : start.to;
  const shape = editor.getShape(shapeIdOf(id));
  if (!shape) return null;
  const height = (shape.props as { h: number }).h;
  const local = start.kind === "from-output" ? outputPort(height) : inputPort(start.index, graph.info[id]?.inputs.length ?? 1, height);
  return { x: shape.x + local.x, y: shape.y + local.y };
}

export function startWireDrag(editor: Editor, event: PointerEvent | React.PointerEvent, start: Start): void {
  event.stopPropagation();
  event.preventDefault();
  const origin = anchor(editor, start);
  if (!origin) return;

  const draw = (clientX: number, clientY: number) => {
    const point = editor.screenToPage({ x: clientX, y: clientY });
    const d = start.kind === "from-output" ? wirePath(origin.x, origin.y, point.x, point.y) : wirePath(point.x, point.y, origin.x, origin.y);
    bandPath?.setAttribute("d", d);
  };
  const move = (e: PointerEvent) => draw(e.clientX, e.clientY);
  const finish = (e: PointerEvent) => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", finish);
    window.removeEventListener("pointercancel", finish);
    bandPath?.setAttribute("d", "");
    if (e.type === "pointercancel") return;

    const target = nodeAt(editor, e.clientX, e.clientY);
    const commands: Command[] = [];
    if (start.kind === "from-output") {
      let index = target?.input;
      if (target && index === undefined) {
        // Dropped on the node's body: its first free input, else its first.
        const names = graph.info[target.id]?.inputs ?? [];
        const inputs = graph.doc.nodes[target.id]?.inputs ?? [];
        const free = names.findIndex((_, i) => !inputs[i]);
        index = names.length === 0 ? undefined : free < 0 ? 0 : free;
      }
      const same = start.detach && target && start.detach.to === target.id && start.detach.index === index;
      if (start.detach && !same) commands.push({ op: "setInput", id: start.detach.to, index: start.detach.index, from: null });
      if (target && index !== undefined && !same) commands.push({ op: "setInput", id: target.id, index, from: start.from });
    } else if (target) {
      commands.push({ op: "setInput", id: start.to, index: start.index, from: target.id });
    }
    if (commands.length > 0) void send(commands);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", finish);
  window.addEventListener("pointercancel", finish);
  draw(event.clientX, event.clientY);
}
