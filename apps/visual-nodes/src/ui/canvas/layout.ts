// Geometry of a node on the canvas, shared by the shape, its ports and the
// wires, so wires never measure the DOM. The numbers live with the runtime
// (src/runtime/layout.ts), where the tidy-up and the layout drawing use them
// too; this adds what is tldraw's.
import { createShapeId, type TLShapeId } from "tldraw";

export { COMMENT_SIZE, FOOTER_H, HEADER_H, inputPort, NODE_W, nodeHeight, outputPort, previewHeight, refPath, refPort, sizeOf, wirePath } from "../../runtime/layout.ts";

export const NODE_TYPE: string = "vn-node";
export const PORT_R = 6;

export function shapeIdOf(nodeId: string): TLShapeId {
  return createShapeId(`vn-${nodeId}`);
}
