// What a new project opens with: a small feedback patch that shows the main
// ideas (generators, a filter chain, a loop through `feedback`, a param driven
// by an expression, and a custom WGSL node).
import type { GraphDoc } from "../runtime/doc.ts";
import { DEFAULT_WGSL } from "../runtime/wgslTop.ts";

export function starterDoc(): GraphDoc {
  const node = (id: string, type: string, x: number, y: number, inputs: (string | null)[] = [], params = {}, exprs = {}) => ({ id, type, x, y, inputs, params, exprs });
  return {
    version: 1,
    resolution: [1280, 720],
    output: "level1",
    nodes: {
      shape1: node("shape1", "shape", 0, 0, [], { shape: "polygon", size: 0.18, fill: [1, 0.45, 0.15, 1] }, { center: "[0.35 * cos(t * 0.7), 0.25 * sin(t * 1.1)]", rotate: "t * 0.5" }),
      noise1: node("noise1", "noise", 0, 220, [], { scale: 3, speed: 0.2 }),
      feedback1: node("feedback1", "feedback", 0, 440, ["composite1"]),
      transform1: node("transform1", "transform", 280, 440, ["feedback1"], { scale: 1.02, rotate: 0.01 }),
      displace1: node("displace1", "displace", 560, 440, ["transform1", "noise1"], { amount: 0.01 }),
      level2: node("level2", "level", 840, 440, ["displace1"], { brightness: 0.97 }),
      composite1: node("composite1", "composite", 1120, 220, ["level2", "shape1"], { mode: "over" }),
      level1: node("level1", "level", 1400, 220, ["composite1"], { contrast: 1.1 }),
      wgsl1: { ...node("wgsl1", "wgsl", 560, -200), code: DEFAULT_WGSL },
    },
  };
}
