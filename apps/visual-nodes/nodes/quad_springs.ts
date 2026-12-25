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
import { makeSprings, noise, ready, type Quadrant, type Vec } from "./quad_springs/physics.ts";

const times = () => p.float(1, { min: 0, max: 4 });
/** Lengths are in units of the distance from the frame's corner to its centre. */
const plus = () => p.float(0, { min: -0.5, max: 0.5 });

export default defineScript({
  summary: "Four rectangles cut at a circling point, each following it on its own pair of springs.",
  picture: true,
  /** x, y and the four inner corners are 0..1 of the picture. `speed` is 1 on average. */
  channels: { x: 0.5, y: 0.5, speed: 1, TL: [0.5, 0.5], TR: [0.5, 0.5], BL: [0.5, 0.5], BR: [0.5, 0.5], lineWidth: 6, cornerRadius: 0 },
  params: {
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

    TL_frame: times(),
    TL_point: times(),
    TL_frameLen: plus(),
    TL_pointLen: plus(),
    TR_frame: times(),
    TR_point: times(),
    TR_frameLen: plus(),
    TR_pointLen: plus(),
    BL_frame: times(),
    BL_point: times(),
    BL_frameLen: plus(),
    BL_pointLen: plus(),
    BR_frame: times(),
    BR_point: times(),
    BR_frameLen: plus(),
    BR_pointLen: plus(),

    /** Draw only each rectangle's two inner sides, in its colour, not its fill. */
    linesOnly: p.bool(false),
    /** Of those lines, in pixels. */
    lineWidth: p.float(6, { min: 0.5, max: 80 }),
    /** Radius of each rectangle's inner corner, in pixels, filled or lines. */
    cornerRadius: p.float(0, { min: 0, max: 360 }),
    /** Soft edges on the rectangles and their lines. Off: every pixel is fully in or out. */
    antialias: p.bool(true),

    TL_color: p.color([0.95, 0.36, 0.24, 0.9]),
    TR_color: p.color([0.98, 0.76, 0.3, 0.9]),
    BL_color: p.color([0.16, 0.45, 0.62, 0.9]),
    BR_color: p.color([0.5, 0.76, 0.68, 0.9]),
    background: p.color([0.05, 0.05, 0.08, 1]),
    /** Draw the springs and the point over the picture. */
    showSprings: p.bool(true),
    /** Draw the circle the point runs on. */
    showPath: p.bool(true),
  },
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

    const quadrant = (frameTimes: number, pointTimes: number, framePlus: number, pointPlus: number): Quadrant => ({
      frame: { tension: params.frameTension * frameTimes, length: Math.max(0, params.frameLength + framePlus) * reach },
      point: { tension: params.pointTension * pointTimes, length: Math.max(0, params.pointLength + pointPlus) * reach },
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
        [params.TL_color, params.TR_color, params.BL_color, params.BR_color].forEach((fill, i) => {
          const [a, b] = [frame[i], corners[i]];
          const [r, green, blue, alpha] = fill;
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
        if (!params.showSprings) return;
        const point = springs.point();
        corners.forEach((corner, i) => {
          g.stroke(255, 110);
          g.strokeWeight(1.5);
          g.line(frame[i].x, frame[i].y, corner.x, corner.y);
          g.stroke(255);
          g.strokeWeight(3);
          g.line(corner.x, corner.y, point.x, point.y);
          g.noStroke();
          g.fill(255);
          g.circle(corner.x, corner.y, 9);
        });
        g.stroke(255);
        g.strokeWeight(3);
        g.fill(0);
        g.circle(point.x, point.y, 18);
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
          [
            quadrant(params.TL_frame, params.TL_point, params.TL_frameLen, params.TL_pointLen),
            quadrant(params.TR_frame, params.TR_point, params.TR_frameLen, params.TR_pointLen),
            quadrant(params.BL_frame, params.BL_point, params.BL_frameLen, params.BL_pointLen),
            quadrant(params.BR_frame, params.BR_point, params.BR_frameLen, params.BR_pointLen),
          ],
          params.drag,
          move,
        );
      }
      draw(clock);
    };
  },
});
