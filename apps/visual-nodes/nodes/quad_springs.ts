// A point circles the centre at a wandering speed and cuts the frame into four
// rectangles. The cut follows it on springs: each rectangle runs from its
// corner of the frame to a mass that hangs between that corner and the point
// on two springs (quad_springs/physics.ts has the physics and the formulas).
//
// `frame...` and `point...` set all four quadrants at once. The per-quadrant
// params (TL top left, TR, BL, BR) unbalance one spring: a tension multiplies
// (1 is even), a length adds (0 is even).
import { sketch } from "@vn/p5";
import { defineScript, p } from "@vn/script";
import { hardShape } from "./quad_springs/hardEdge.ts";
import { Panel } from "./quad_springs/Panel.tsx";
import { makeSprings, noise, ready, type Quadrant, type Vec } from "./quad_springs/physics.ts";

const times = () => p.float(1, { min: 0, max: 4 });
/** Lengths are in units of the distance from the frame's corner to its centre. */
const plus = () => p.float(0, { min: -0.5, max: 0.5 });

const CORNERS = ["TL", "TR", "BL", "BR"] as const;
export type Corner = (typeof CORNERS)[number];

/**
 * One corner's params, in a folder, their names starting with the corner's.
 * What is drawn over the picture: the spring from the frame's corner, the
 * spring to the point, and the joint between them. Widths and sizes in pixels.
 */
function corner<C extends Corner>(name: C, color: [number, number, number, number]) {
  const specs = {
    color: p.color(color),
    frame: times(),
    point: times(),
    frameLen: plus(),
    pointLen: plus(),
    frameShow: p.bool(true),
    frameColor: p.color([1, 1, 1, 0.43]),
    frameWidth: p.float(1.5, { min: 0, max: 40 }),
    pointShow: p.bool(true),
    pointColor: p.color([1, 1, 1, 1]),
    pointWidth: p.float(3, { min: 0, max: 40 }),
    jointShow: p.bool(true),
    jointColor: p.color([1, 1, 1, 1]),
    jointSize: p.float(9, { min: 0, max: 80 }),
  };
  type Named = { [K in keyof typeof specs as `${C}_${K}`]: (typeof specs)[K] };
  return p.folder(name, Object.fromEntries(Object.entries(specs).map(([key, spec]) => [`${name}_${key}`, spec])) as Named);
}

export const specs = {
  /** Of the circle, in pixels. */
  radius: p.float(200, { min: 0, max: 360 }),
  /** Seconds for a turn, on average. */
  period: p.float(8, { min: 1, max: 30 }),
  /** How far the speed strays: 0 is steady, 1 goes from about a stop to double. */
  wander: p.float(1, { min: 0, max: 3 }),
  /** How often the speed changes, per second. */
  wanderRate: p.float(0.5, { min: 0, max: 3 }),

  frameTension: p.float(3, { min: 0, max: 60 }),
  pointTension: p.float(12, { min: 0, max: 120 }),
  /** 1 reaches from the frame's corner to the centre. */
  frameLength: p.float(1, { min: 0, max: 2 }),
  /** 0 pulls the corner right onto the point. */
  pointLength: p.float(0, { min: 0, max: 1 }),
  drag: p.float(1.5, { min: 0, max: 12 }),

  /** Draw only each rectangle's two inner sides, in its colour, not its fill. */
  linesOnly: p.bool(false),
  /** Of those lines, in pixels. */
  lineWidth: p.float(6, { min: 0.5, max: 80 }),
  /** Radius of each rectangle's inner corner, in pixels, filled or lines. */
  cornerRadius: p.float(0, { min: 0, max: 360 }),
  /** Soft edges on the rectangles and their lines. Off: every pixel is fully in or out. */
  antialias: p.bool(true),

  background: p.color([0.05, 0.05, 0.08, 1]),
  /** Draw the circle the point runs on. */
  showPath: p.bool(true),
  /** The circling point: the colour of its ring, and its size in pixels. */
  showPoint: p.bool(true),
  pointColor: p.color([1, 1, 1, 1]),
  pointSize: p.float(18, { min: 0, max: 80 }),

  ...corner("TL", [0.95, 0.36, 0.24, 0.9]),
  ...corner("TR", [0.98, 0.76, 0.3, 0.9]),
  ...corner("BL", [0.16, 0.45, 0.62, 0.9]),
  ...corner("BR", [0.5, 0.76, 0.68, 0.9]),
};

export default defineScript({
  summary: "Four rectangles cut at a circling point, each following it on its own pair of springs.",
  picture: true,
  /** x, y and the four inner corners are 0..1 of the picture. `speed` is 1 on average. */
  channels: { x: 0.5, y: 0.5, speed: 1, TL: [0.5, 0.5], TR: [0.5, 0.5], BL: [0.5, 0.5], BR: [0.5, 0.5], lineWidth: 6, cornerRadius: 0 },
  params: specs,
  controls: false,
  ui: { corner: "TL" as Corner },
  Panel,
  setup(ctx) {
    const { ch, params } = ctx;
    const [width, height] = ctx.resolution;
    const reach = Math.hypot(width, height) / 2;
    const frame: Vec[] = [
      { x: 0, y: 0 },
      { x: width, y: 0 },
      { x: 0, y: height },
      { x: width, y: height },
    ];
    let angle = 0;
    let time = 0;
    const place = (): Vec => ({ x: width / 2 + Math.cos(angle) * params.radius, y: height / 2 + Math.sin(angle) * params.radius });

    let springs: ReturnType<typeof makeSprings> | null = null;
    let gone = false;
    void ready.then(() => {
      if (!gone) springs = makeSprings(frame, place());
    });
    ctx.onDispose(() => {
      gone = true;
      springs?.free();
      springs = null;
    });

    const quadrant = (name: Corner): Quadrant => ({
      frame: { tension: params.frameTension * params[`${name}_frame`], length: Math.max(0, params.frameLength + params[`${name}_frameLen`]) * reach },
      point: { tension: params.pointTension * params[`${name}_point`], length: Math.max(0, params.pointLength + params[`${name}_pointLen`]) * reach },
    });
    const move = (dt: number): Vec => {
      time += dt;
      ch.speed = 1 + params.wander * noise(time * params.wanderRate, 1);
      angle += (dt * ch.speed * Math.PI * 2) / params.period;
      return place();
    };

    const draw = sketch(ctx, (g) => {
      const colour = ([r, green, b, a]: number[]) => g.color(r * 255, green * 255, b * 255, a * 255);
      g.draw = () => {
        g.clear();
        g.background(colour(params.background));
        if (!springs) return;
        const corners = springs.corners();
        const pen = g.drawingContext as CanvasRenderingContext2D;
        pen.save();
        pen.lineWidth = params.lineWidth;
        CORNERS.forEach((name, i) => {
          const [a, b] = [frame[i], corners[i]];
          const [r, green, blue, alpha] = params[`${name}_color`];
          pen.fillStyle = pen.strokeStyle = `rgba(${r * 255}, ${green * 255}, ${blue * 255}, ${alpha})`;
          const radius = Math.min(params.cornerRadius, Math.abs(b.x - a.x), Math.abs(b.y - a.y));
          if (!params.antialias) {
            pen.beginPath();
            for (const pixels of hardShape(a, b, radius, params.linesOnly ? params.lineWidth : null)) pen.rect(...pixels);
            pen.fill();
            return;
          }
          // Along the two inner sides, from frame edge to frame edge, round the inner corner.
          pen.beginPath();
          pen.moveTo(b.x, a.y);
          pen.arcTo(b.x, b.y, a.x, b.y, radius);
          pen.lineTo(a.x, b.y);
          if (params.linesOnly) pen.stroke();
          else {
            pen.lineTo(a.x, a.y);
            pen.fill();
          }
        });
        pen.restore();
        if (params.showPath) {
          g.noFill();
          g.stroke(255);
          g.strokeWeight(2);
          g.circle(width / 2, height / 2, params.radius * 2);
        }
        const point = springs.point();
        const line = (from: Vec, to: Vec, color: number[], weight: number) => {
          // A canvas ignores a width of 0 and keeps the last one.
          if (weight <= 0) return;
          g.stroke(colour(color));
          g.strokeWeight(weight);
          g.line(from.x, from.y, to.x, to.y);
        };
        CORNERS.forEach((name, i) => {
          const joint = corners[i];
          if (params[`${name}_frameShow`]) line(frame[i], joint, params[`${name}_frameColor`], params[`${name}_frameWidth`]);
          if (params[`${name}_pointShow`]) line(joint, point, params[`${name}_pointColor`], params[`${name}_pointWidth`]);
          if (!params[`${name}_jointShow`]) return;
          g.noStroke();
          g.fill(colour(params[`${name}_jointColor`]));
          g.circle(joint.x, joint.y, params[`${name}_jointSize`]);
        });
        if (params.showPoint) {
          g.stroke(colour(params.pointColor));
          g.strokeWeight(3);
          g.fill(0);
          g.circle(point.x, point.y, params.pointSize);
        }
      };
    });

    return (clock) => {
      if (springs) {
        // Before the step: p5 draws after this frame's picture is taken, so the
        // picture shows where things are now, and these must match it.
        const point = springs.point();
        ch.x = point.x / width;
        ch.y = point.y / height;
        const [TL, TR, BL, BR] = springs.corners().map((corner) => [corner.x / width, corner.y / height]);
        Object.assign(ch, { TL, TR, BL, BR });
        ch.lineWidth = params.lineWidth;
        ch.cornerRadius = params.cornerRadius;
        springs.step(
          clock.dt,
          CORNERS.map(quadrant),
          params.drag,
          move,
        );
      }
      draw(clock);
    };
  },
});
