// Where nodes sit, as plain geometry: the size of a node's box, where its
// ports are, a tidy-up that lays a graph out left to right, a check for
// placements that read badly, and a simplified drawing of the layout as SVG.
// No DOM and no UI toolkit: the canvas uses the same numbers, so the drawing
// and the screen agree, and an agent can look at a layout without a browser.
import type { GraphDoc, NodeDoc } from "./doc.ts";

export const NODE_W = 200;
export const HEADER_H = 26;
/** The name, under the picture. */
export const FOOTER_H = 22;
export const COMMENT_SIZE = { w: 280, h: 130 };

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** What the layout needs to know about each node beyond the document. */
export interface LayoutNodeInfo {
  kind: string;
  inputs: readonly string[];
  /** Script nodes whose channels this node reads. */
  refs: readonly string[];
}
export type LayoutInfo = Readonly<Record<string, LayoutNodeInfo | undefined>>;

export function previewHeight(resolution: readonly [number, number]): number {
  return Math.round((NODE_W * resolution[1]) / resolution[0]);
}

export function nodeHeight(resolution: readonly [number, number]): number {
  return HEADER_H + previewHeight(resolution) + FOOTER_H;
}

/** A node's size on the canvas. A comment is as big as its width and height params say. */
export function sizeOf(node: { type: string; params: Readonly<Record<string, unknown>> }, resolution: readonly [number, number]): { w: number; h: number } {
  if (node.type !== "comment") return { w: NODE_W, h: nodeHeight(resolution) };
  return { w: Number(node.params.width) || COMMENT_SIZE.w, h: Number(node.params.height) || COMMENT_SIZE.h };
}

export function boxOf(node: NodeDoc, resolution: readonly [number, number]): Box {
  return { x: node.x, y: node.y, ...sizeOf(node, resolution) };
}

/** Where input `index` of `count` sits, relative to the node's top left. */
export function inputPort(index: number, count: number, height: number): { x: number; y: number } {
  return { x: 0, y: HEADER_H + ((height - HEADER_H - FOOTER_H) * (index + 1)) / (Math.max(count, index + 1) + 1) };
}

export function outputPort(height: number): { x: number; y: number } {
  return { x: NODE_W, y: HEADER_H + (height - HEADER_H - FOOTER_H) / 2 };
}

/** Where a line showing "this node's expressions read that script node" arrives: on the header's top edge. */
export function refPort(): { x: number; y: number } {
  return { x: 14, y: 0 };
}

export function wirePath(x1: number, y1: number, x2: number, y2: number): string {
  // Wires leave to the right and arrive from the left; a wire going backwards bows out further.
  const reach = Math.max(40, Math.abs(x2 - x1) / 2, x2 < x1 ? 120 : 0);
  return `M${x1},${y1} C${x1 + reach},${y1} ${x2 - reach},${y2} ${x2},${y2}`;
}

/** A channel read: leaves the script node to the right, arrives on the reader from above. */
export function refPath(x1: number, y1: number, x2: number, y2: number): string {
  const reach = Math.max(30, Math.min(140, Math.hypot(x2 - x1, y2 - y1) / 2));
  return `M${x1},${y1} C${x1 + reach},${y1} ${x2},${y2 - reach} ${x2},${y2}`;
}

interface Edge {
  from: string;
  to: string;
  /** Input slot, or -1 for a channel read. */
  index: number;
  /** Into a feedback node: it closes a loop, so it does not order anything. */
  back: boolean;
}

function edgesOf(doc: GraphDoc, info: LayoutInfo): Edge[] {
  const edges: Edge[] = [];
  for (const node of Object.values(doc.nodes)) {
    node.inputs.forEach((from, index) => {
      if (from && doc.nodes[from]) edges.push({ from, to: node.id, index, back: info[node.id]?.kind === "feedback" });
    });
    for (const from of info[node.id]?.refs ?? []) if (doc.nodes[from] && from !== node.id) edges.push({ from, to: node.id, index: -1, back: false });
  }
  return edges;
}

const overlaps = (a: Box, b: Box, gap = 0) => a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

// ---------- tidy ----------

export interface TidyOptions {
  /** Only these nodes (default: every node). Comments are never laid out: each follows the node it is nearest. */
  nodes?: readonly string[];
  gapX?: number;
  gapY?: number;
}

/**
 * Lay nodes out left to right by what feeds what: a node goes one column
 * right of the latest thing it depends on, and a source sits one column left
 * of its first consumer. Within a column, nodes keep the order they are in
 * now (then follow what feeds them), so it tidies an arrangement rather than
 * replacing it. The result is the same for the same graph and positions.
 * Returns the moves to make; nothing is changed here.
 */
export function tidyLayout(doc: GraphDoc, info: LayoutInfo, options: TidyOptions = {}): { id: string; x: number; y: number }[] {
  const gapX = options.gapX ?? 80;
  const gapY = options.gapY ?? 50;
  const wanted = options.nodes ? new Set(options.nodes) : null;
  const ids = Object.keys(doc.nodes).filter((id) => doc.nodes[id].type !== "comment" && (!wanted || wanted.has(id)));
  if (ids.length === 0) return [];
  const inSet = new Set(ids);
  const edges = edgesOf(doc, info).filter((edge) => !edge.back && inSet.has(edge.from) && inSet.has(edge.to));
  const before = new Map<string, string[]>(ids.map((id) => [id, []]));
  const after = new Map<string, string[]>(ids.map((id) => [id, []]));
  for (const edge of edges) {
    before.get(edge.to)!.push(edge.from);
    after.get(edge.from)!.push(edge.to);
  }

  // Columns: longest path from the sources (the document has no loops but through feedback).
  const column = new Map<string, number>();
  const visiting = new Set<string>();
  const place = (id: string): number => {
    const known = column.get(id);
    if (known !== undefined) return known;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    let at = 0;
    for (const from of before.get(id)!) at = Math.max(at, place(from) + 1);
    visiting.delete(id);
    column.set(id, at);
    return at;
  };
  for (const id of ids) place(id);
  // A source sits beside what it feeds, not at the far left.
  for (const id of ids) {
    if (before.get(id)!.length > 0 || after.get(id)!.length === 0) continue;
    column.set(id, Math.min(...after.get(id)!.map((to) => column.get(to)!)) - 1);
  }
  const first = Math.min(...column.values());
  const columns: string[][] = [];
  for (const id of ids) (columns[column.get(id)! - first] ??= []).push(id);

  // Rows: as they are now, then pulled towards the rows of what feeds them.
  const row = new Map<string, number>();
  const centre = (id: string) => doc.nodes[id].y + sizeOf(doc.nodes[id], doc.resolution).h / 2;
  for (const list of columns) {
    if (!list) continue;
    list.sort((a, b) => centre(a) - centre(b) || a.localeCompare(b));
  }
  for (let sweep = 0; sweep < 2; sweep += 1) {
    for (const list of columns) {
      if (!list) continue;
      list.forEach((id, index) => row.set(id, index));
    }
    for (const list of columns) {
      if (!list) continue;
      const pull = (id: string) => {
        const from = before.get(id)!.filter((other) => row.has(other));
        return from.length === 0 ? row.get(id)! : from.reduce((sum, other) => sum + row.get(other)!, 0) / from.length;
      };
      const now = new Map(list.map((id) => [id, pull(id)]));
      list.sort((a, b) => now.get(a)! - now.get(b)! || centre(a) - centre(b) || a.localeCompare(b));
    }
  }

  // Positions: columns side by side, each centred on the same line, with the
  // whole block's top left where the nodes' top left was (so a second pass
  // changes nothing).
  const old = ids.map((id) => boxOf(doc.nodes[id], doc.resolution));
  const left = Math.min(...old.map((box) => box.x));
  const top = Math.min(...old.map((box) => box.y));
  const placed: { id: string; x: number; y: number }[] = [];
  let x = 0;
  for (const list of columns) {
    if (!list || list.length === 0) continue;
    const sizes = list.map((id) => sizeOf(doc.nodes[id], doc.resolution));
    const total = sizes.reduce((sum, size) => sum + size.h, 0) + gapY * (list.length - 1);
    let y = -Math.floor(total / 2);
    list.forEach((id, index) => {
      placed.push({ id, x, y });
      y += sizes[index].h + gapY;
    });
    x += Math.max(...sizes.map((size) => size.w)) + gapX;
  }
  const lift = top - Math.min(...placed.map((entry) => entry.y));
  const moves: { id: string; x: number; y: number }[] = [];
  const delta = new Map<string, { dx: number; dy: number }>();
  for (const entry of placed) {
    const node = doc.nodes[entry.id];
    const to = { x: Math.round(left + entry.x), y: Math.round(entry.y + lift) };
    delta.set(entry.id, { dx: to.x - node.x, dy: to.y - node.y });
    if (to.x !== node.x || to.y !== node.y) moves.push({ id: entry.id, ...to });
  }

  // A comment goes with the node it was nearest.
  for (const note of Object.values(doc.nodes)) {
    if (note.type !== "comment" || (wanted && !wanted.has(note.id))) continue;
    const box = boxOf(note, doc.resolution);
    let nearest: string | null = null;
    let best = Infinity;
    for (const id of ids) {
      const other = boxOf(doc.nodes[id], doc.resolution);
      const dx = Math.max(other.x - (box.x + box.w), box.x - (other.x + other.w), 0);
      const dy = Math.max(other.y - (box.y + box.h), box.y - (other.y + other.h), 0);
      const distance = Math.hypot(dx, dy);
      if (distance < best) {
        best = distance;
        nearest = id;
      }
    }
    const by = nearest ? delta.get(nearest) : undefined;
    if (by && (by.dx !== 0 || by.dy !== 0)) moves.push({ id: note.id, x: note.x + by.dx, y: note.y + by.dy });
  }
  return moves;
}

// ---------- check ----------

export interface LayoutIssue {
  kind: "overlap" | "backward-wire" | "covered-by-comment";
  nodes: string[];
  message: string;
}

/** Placements that read badly: boxes on top of each other, and wires that run right to left. */
export function checkLayout(doc: GraphDoc, info: LayoutInfo): LayoutIssue[] {
  const issues: LayoutIssue[] = [];
  const nodes = Object.values(doc.nodes);
  const boxes = new Map(nodes.map((node) => [node.id, boxOf(node, doc.resolution)]));
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const [a, b] = [nodes[i], nodes[j]];
      if (!overlaps(boxes.get(a.id)!, boxes.get(b.id)!)) continue;
      const notes = Number(a.type === "comment") + Number(b.type === "comment");
      if (notes === 0) issues.push({ kind: "overlap", nodes: [a.id, b.id], message: `${a.id} and ${b.id} overlap` });
      else if (notes === 2) issues.push({ kind: "overlap", nodes: [a.id, b.id], message: `comments ${a.id} and ${b.id} overlap` });
      else {
        const [note, node] = a.type === "comment" ? [a, b] : [b, a];
        const [outer, inner] = [boxes.get(note.id)!, boxes.get(node.id)!];
        // A comment drawn around nodes, as a frame, is fine; one that only clips a node is not.
        const inside = inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h;
        if (!inside) issues.push({ kind: "covered-by-comment", nodes: [note.id, node.id], message: `comment ${note.id} partly covers ${node.id}` });
      }
    }
  }
  for (const edge of edgesOf(doc, info)) {
    if (edge.back || edge.index < 0) continue;
    const [from, to] = [boxes.get(edge.from)!, boxes.get(edge.to)!];
    if (to.x < from.x + from.w) issues.push({ kind: "backward-wire", nodes: [edge.from, edge.to], message: `the wire ${edge.from} -> ${edge.to} runs right to left` });
  }
  return issues;
}

// ---------- drawing ----------

const escapeXml = (text: string) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const FILLS: Record<string, string> = { shader: "#2f3d52", wgsl: "#3d2f52", feedback: "#52432f", script: "#22484a", unknown: "#522f2f" };

/**
 * The layout as a simple picture: a labelled box per node where it sits on
 * the canvas, wires, dotted channel reads, comments, and a grid in canvas
 * coordinates (the numbers node_move takes). `width` is the picture's width
 * in pixels; the height follows.
 */
export function drawLayout(doc: GraphDoc, info: LayoutInfo, width = 1400): { svg: string; width: number; height: number; bounds: Box } {
  const nodes = Object.values(doc.nodes);
  const boxes = new Map(nodes.map((node) => [node.id, boxOf(node, doc.resolution)]));
  const all = [...boxes.values()];
  const pad = 80;
  const minX = (all.length ? Math.min(...all.map((box) => box.x)) : 0) - pad;
  const minY = (all.length ? Math.min(...all.map((box) => box.y)) : 0) - pad;
  const maxX = (all.length ? Math.max(...all.map((box) => box.x + box.w)) : 400) + pad;
  const maxY = (all.length ? Math.max(...all.map((box) => box.y + box.h)) : 300) + pad;
  const bounds = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  const height = Math.max(1, Math.round((width * bounds.h) / bounds.w));
  const unit = bounds.w / width; // canvas units per pixel: sizes below are in pixels times this
  const font = (pixels: number) => (pixels * unit).toFixed(1);
  const out: string[] = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${bounds.x} ${bounds.y} ${bounds.w} ${bounds.h}" font-family="Helvetica, Arial, sans-serif">`);
  out.push(`<rect x="${bounds.x}" y="${bounds.y}" width="${bounds.w}" height="${bounds.h}" fill="#141414"/>`);

  // Grid, labelled in canvas coordinates.
  const step = [100, 200, 500, 1000, 2000, 5000].find((size) => bounds.w / size <= 14) ?? 10000;
  for (let x = Math.ceil(bounds.x / step) * step; x < maxX; x += step) {
    out.push(`<line x1="${x}" y1="${minY}" x2="${x}" y2="${maxY}" stroke="#2a2a2a" stroke-width="${unit}"/>`);
    out.push(`<text x="${x + 4 * unit}" y="${minY + 14 * unit}" font-size="${font(11)}" fill="#777">x ${x}</text>`);
  }
  for (let y = Math.ceil(bounds.y / step) * step; y < maxY; y += step) {
    out.push(`<line x1="${minX}" y1="${y}" x2="${maxX}" y2="${y}" stroke="#2a2a2a" stroke-width="${unit}"/>`);
    out.push(`<text x="${minX + 4 * unit}" y="${y - 4 * unit}" font-size="${font(11)}" fill="#777">y ${y}</text>`);
  }

  for (const node of nodes) {
    if (node.type !== "comment") continue;
    const box = boxes.get(node.id)!;
    const text = String(node.params.text ?? "").replace(/[#*`_>]/g, "").trim().split("\n")[0] ?? "";
    const room = Math.max(4, Math.floor(box.w / (7 * unit)));
    out.push(`<rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" fill="#3a3524" stroke="#8a7c45" stroke-width="${unit}" stroke-dasharray="${6 * unit} ${4 * unit}"/>`);
    out.push(`<text x="${box.x + 6 * unit}" y="${box.y + 15 * unit}" font-size="${font(11)}" fill="#d8cf9f">${escapeXml(`${node.id}: ${text}`.slice(0, room))}</text>`);
  }

  for (const edge of edgesOf(doc, info)) {
    const [a, b] = [boxes.get(edge.from)!, boxes.get(edge.to)!];
    const from = outputPort(a.h);
    if (edge.index < 0) {
      const to = refPort();
      out.push(`<path d="${refPath(a.x + from.x, a.y + from.y, b.x + to.x, b.y + to.y)}" fill="none" stroke="#5fd4d0" stroke-width="${2 * unit}" stroke-dasharray="${unit} ${6 * unit}" stroke-linecap="round"/>`);
    } else {
      const to = inputPort(edge.index, info[edge.to]?.inputs.length ?? 1, b.h);
      out.push(`<path d="${wirePath(a.x + from.x, a.y + from.y, b.x + to.x, b.y + to.y)}" fill="none" stroke="${edge.back ? "#ffab3d" : "#b5b5b5"}" stroke-width="${2 * unit}"${edge.back ? ` stroke-dasharray="${7 * unit} ${5 * unit}"` : ""}/>`);
    }
  }

  for (const node of nodes) {
    if (node.type === "comment") continue;
    const box = boxes.get(node.id)!;
    const kind = info[node.id]?.kind ?? "unknown";
    const output = doc.output === node.id;
    out.push(`<rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="${3 * unit}" fill="${FILLS[kind] ?? FILLS.shader}" stroke="${output ? "#62d26f" : "#000"}" stroke-width="${(output ? 3 : 1) * unit}"${node.bypass ? ' opacity="0.5"' : ""}/>`);
    out.push(`<text x="${box.x + box.w / 2}" y="${box.y + box.h / 2}" text-anchor="middle" font-size="${font(15)}" font-weight="bold" fill="#fff">${escapeXml(node.id)}</text>`);
    const label = [node.type !== node.id.replace(/\d+$/, "") ? node.type : "", output ? "output" : "", node.bypass ? "bypassed" : ""].filter(Boolean).join(" · ");
    if (label) out.push(`<text x="${box.x + box.w / 2}" y="${box.y + box.h / 2 + 17 * unit}" text-anchor="middle" font-size="${font(11)}" fill="#cfcfcf">${escapeXml(label)}</text>`);
  }
  out.push("</svg>");
  return { svg: out.join("\n"), width, height, bounds };
}
