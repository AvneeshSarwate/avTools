// Geometry of a node on the canvas, shared by the shape, its ports and the
// wires, so wires never measure the DOM.
import { createShapeId, type TLShapeId } from "tldraw";

export const NODE_TYPE: string = "vn-node";
export const NODE_W = 200;
export const HEADER_H = 26;
export const PORT_R = 6;

export function previewHeight(resolution: readonly [number, number]): number {
  return Math.round((NODE_W * resolution[1]) / resolution[0]);
}

export function nodeHeight(resolution: readonly [number, number]): number {
  return HEADER_H + previewHeight(resolution);
}

export function shapeIdOf(nodeId: string): TLShapeId {
  return createShapeId(`vn-${nodeId}`);
}

/** Where input `index` of `count` sits, relative to the node's top left. */
export function inputPort(index: number, count: number, height: number): { x: number; y: number } {
  return { x: 0, y: HEADER_H + ((height - HEADER_H) * (index + 1)) / (Math.max(count, index + 1) + 1) };
}

export function outputPort(height: number): { x: number; y: number } {
  return { x: NODE_W, y: HEADER_H + (height - HEADER_H) / 2 };
}

export function wirePath(x1: number, y1: number, x2: number, y2: number): string {
  // Wires leave to the right and arrive from the left; a wire going backwards bows out further.
  const reach = Math.max(40, Math.abs(x2 - x1) / 2, x2 < x1 ? 120 : 0);
  return `M${x1},${y1} C${x1 + reach},${y1} ${x2 - reach},${y2} ${x2},${y2}`;
}
