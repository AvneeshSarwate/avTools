// Keeps the tldraw canvas and the document the same, both ways.
//
// The document is the truth. Node shapes are made from it, and whatever the
// user does to a shape (drag, delete, duplicate, paste) is turned into a
// document command; the canvas then follows the document like any other
// client. So there is one undo stack (the runtime's), and an agent's edits and
// the user's are the same kind of thing.
//
//   document -> canvas   changes are written with mergeRemoteChanges, so they
//                        are not mistaken for the user's
//   canvas -> document   a drag becomes one moveNodes when it ends; a delete
//                        becomes removeNode (the shape goes when the document
//                        says so); a copy made by tldraw (a "stray": a node
//                        shape whose id is not its node's) becomes a real
//                        duplicate and the stray is dropped; resizing a
//                        comment sets its width and height params
import type { Editor, TLShape, TLShapeId } from "tldraw";
import type { Command } from "../../runtime/doc.ts";
import { call, client, graph, send } from "../store.ts";
import { NODE_TYPE, shapeIdOf, sizeOf } from "./layout.ts";

type NodeProps = { w: number; h: number; nodeId: string };

const isNodeShape = (shape: TLShape | undefined): shape is TLShape & { props: NodeProps } => shape?.type === NODE_TYPE;
const isStray = (shape: TLShape & { props: NodeProps }) => shape.id !== shapeIdOf(shape.props.nodeId);

export function installCanvasSync(editor: Editor): () => void {
  /** Nodes the user is moving: their positions are the canvas's until the move is sent. */
  const moving = new Set<string>();
  /** Comments the user is resizing. */
  const resizing = new Set<string>();
  const strays = new Set<TLShapeId>();
  const removing = new Set<string>();
  let flushFrame: number | undefined;
  let disposed = false;

  const remote = (fn: () => void) => editor.store.mergeRemoteChanges(() => editor.run(fn, { history: "ignore" }));

  /** Make the node shapes match the document. */
  const reconcile = () => {
    const doc = graph.doc;
    remote(() => {
      const wanted = new Set<TLShapeId>();
      for (const node of Object.values(doc.nodes)) {
        const id = shapeIdOf(node.id);
        wanted.add(id);
        const shape = editor.getShape(id);
        const { w, h } = sizeOf(node, doc.resolution);
        if (!shape) {
          editor.createShape({ id, type: NODE_TYPE as "geo", x: node.x, y: node.y, props: { w, h, nodeId: node.id } as never });
          // Notes sit under the nodes they are about.
          if (node.type === "comment") editor.sendToBack([id]);
        } else if (isNodeShape(shape)) {
          const moved = !moving.has(node.id) && (shape.x !== node.x || shape.y !== node.y);
          const sized = !resizing.has(node.id) && (shape.props.w !== w || shape.props.h !== h);
          if (moved || sized) editor.updateShape({ id, type: shape.type, ...(moved ? { x: node.x, y: node.y } : {}), ...(sized ? { props: { w, h } as never } : {}) });
        }
      }
      const gone = editor.getCurrentPageShapes().filter((shape) => isNodeShape(shape) && !wanted.has(shape.id) && !strays.has(shape.id));
      if (gone.length > 0) editor.deleteShapes(gone.map((shape) => shape.id));
    });
  };

  const stopClient = client().onChange((commands) => {
    if (commands === null) {
      reconcile();
      editor.zoomToFit({ animation: { duration: 0 } });
      return;
    }
    if (commands.some((command) => command.op === "addNode" || command.op === "removeNode" || command.op === "renameNode" || command.op === "setResolution" || command.op === "moveNodes" || (command.op === "setParam" && (command.param === "width" || command.param === "height")))) reconcile();
  });

  /** Send what the user did to shapes, once the pointer is up. */
  const flush = () => {
    flushFrame = undefined;
    if (disposed) return;
    if (editor.inputs.getIsDragging() || editor.inputs.getIsPointing()) {
      flushFrame = requestAnimationFrame(flush);
      return;
    }
    const moves: { id: string; x: number; y: number }[] = [];
    for (const id of moving) {
      const shape = editor.getShape(shapeIdOf(id));
      const node = graph.doc.nodes[id];
      if (shape && node && (shape.x !== node.x || shape.y !== node.y)) moves.push({ id, x: Math.round(shape.x), y: Math.round(shape.y) });
    }
    moving.clear();
    const commands: Command[] = moves.length > 0 ? [{ op: "moveNodes", moves }] : [];
    for (const id of resizing) {
      const shape = editor.getShape(shapeIdOf(id));
      const node = graph.doc.nodes[id];
      if (!isNodeShape(shape) || !node) continue;
      const now = sizeOf(node, graph.doc.resolution);
      if (Math.round(shape.props.w) !== now.w) commands.push({ op: "setParam", id, param: "width", value: Math.round(shape.props.w) });
      if (Math.round(shape.props.h) !== now.h) commands.push({ op: "setParam", id, param: "height", value: Math.round(shape.props.h) });
    }
    resizing.clear();
    if (commands.length > 0) void send(commands).then(reconcile);

    const copies: { shape: TLShapeId; from: string; x: number; y: number }[] = [];
    for (const id of strays) {
      const shape = editor.getShape(id);
      if (isNodeShape(shape) && graph.doc.nodes[shape.props.nodeId]) copies.push({ shape: id, from: shape.props.nodeId, x: Math.round(shape.x), y: Math.round(shape.y) });
    }
    const dropped = [...strays];
    strays.clear();
    if (dropped.length > 0) {
      void (async () => {
        const made = copies.length > 0 ? await call<{ ids: string[] }>("nodes_duplicate", { nodes: copies.map(({ from, x, y }) => ({ from, x, y })) }) : undefined;
        remote(() => editor.deleteShapes(dropped.filter((id) => editor.getShape(id))));
        if (made) editor.select(...made.ids.map(shapeIdOf).filter((id) => editor.getShape(id)));
      })();
    }
  };
  const scheduleFlush = () => {
    if (flushFrame === undefined) flushFrame = requestAnimationFrame(flush);
  };

  const stopListen = editor.store.listen(
    (entry) => {
      for (const record of Object.values(entry.changes.added)) {
        if (record.typeName === "shape" && isNodeShape(record) && isStray(record)) strays.add(record.id);
      }
      for (const [before, after] of Object.values(entry.changes.updated)) {
        if (after.typeName !== "shape" || before.typeName !== "shape" || !isNodeShape(after) || isStray(after)) continue;
        if (before.x !== after.x || before.y !== after.y) moving.add(after.props.nodeId);
        if (isNodeShape(before) && (before.props.w !== after.props.w || before.props.h !== after.props.h)) resizing.add(after.props.nodeId);
      }
      if (moving.size > 0 || resizing.size > 0 || strays.size > 0) scheduleFlush();
    },
    { source: "user", scope: "document" },
  );

  // A user's delete is a request: the node is removed from the document, and
  // the shape goes when the document change comes back.
  const stopDelete = editor.sideEffects.registerBeforeDeleteHandler("shape", (shape, source) => {
    if (source !== "user" || !isNodeShape(shape) || isStray(shape)) return;
    if (!graph.doc.nodes[shape.props.nodeId]) return;
    if (removing.size === 0) {
      queueMicrotask(() => {
        const commands: Command[] = [...removing].filter((id) => graph.doc.nodes[id]).map((id) => ({ op: "removeNode", id }));
        removing.clear();
        if (commands.length > 0) void send(commands);
      });
    }
    removing.add(shape.props.nodeId);
    return false;
  });

  reconcile();
  // Fit once the layout around the canvas has settled.
  const fitFrame = requestAnimationFrame(() => editor.zoomToFit({ animation: { duration: 0 } }));

  return () => {
    cancelAnimationFrame(fitFrame);
    disposed = true;
    if (flushFrame !== undefined) cancelAnimationFrame(flushFrame);
    stopClient();
    stopListen();
    stopDelete();
  };
}
