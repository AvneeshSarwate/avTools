// The physics of quad_springs, in Rapier. For each quadrant, one mass (the
// rectangle's inner corner) hangs between two springs in a row:
//
//   frame corner --- frame spring --- mass --- point spring --- moving point
//
// Units are pixels and seconds, and every mass is 1. So, for a quadrant with
// tensions f (frame) and p (point):
//   bounces per second   sqrt(f + p) / (2 * PI)
//   bounciness           drag / (2 * sqrt(f + p)): 0 rings for ever, 1 does not bounce
//   how far the frame    f / (f + p) of how much the frame spring is stretched
//   holds it back        or squashed: 0 sits on the point
import RAPIER from "@dimforge/rapier2d-compat";

export interface Spring {
  tension: number;
  /** Rest length, in pixels. */
  length: number;
}
export interface Quadrant {
  frame: Spring;
  point: Spring;
}
export interface Vec {
  x: number;
  y: number;
}

const STEP = 1 / 120;
/** After a stall, drop time rather than run a long catch-up. */
const MAX_STEPS = 12;
const ORIGIN = { x: 0, y: 0 };

/** Rapier is WebAssembly: wait for this before makeSprings. */
export const ready = RAPIER.init();

/** `corners`: the frame's corner for each quadrant. Every mass starts at `start`, on the point. */
export function makeSprings(corners: readonly Vec[], start: Vec) {
  const world = new RAPIER.World(ORIGIN);
  world.timestep = STEP;
  const point = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(start.x, start.y));
  const units = corners.map((corner) => ({
    frame: world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(corner.x, corner.y)),
    mass: world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(start.x, start.y).setAdditionalMass(1).lockRotations().setCanSleep(false)),
    joints: [null, null] as (RAPIER.ImpulseJoint | null)[],
    set: ["", ""],
  }));
  let owed = 0;

  return {
    /** Move on by `dt` seconds, in fixed steps. `movePoint` moves the point on by one step and says where it is. */
    step(dt: number, quadrants: readonly Quadrant[], drag: number, movePoint: (dt: number) => Vec): void {
      units.forEach((unit, index) => {
        unit.mass.setLinearDamping(drag);
        [quadrants[index].frame, quadrants[index].point].forEach(({ tension, length }, which) => {
          // A Rapier spring cannot be changed once made, so a changed one is replaced.
          const key = `${tension}/${length}`;
          if (unit.set[which] === key) return;
          const old = unit.joints[which];
          if (old) world.removeImpulseJoint(old, true);
          unit.joints[which] = world.createImpulseJoint(RAPIER.JointData.spring(length, tension, 0, ORIGIN, ORIGIN), which === 0 ? unit.frame : point, unit.mass, true);
          unit.set[which] = key;
        });
      });
      owed = Math.min(owed + dt, STEP * MAX_STEPS);
      while (owed >= STEP) {
        owed -= STEP;
        point.setNextKinematicTranslation(movePoint(STEP));
        world.step();
      }
    },
    point: (): Vec => point.translation(),
    /** The inner corner of each quadrant's rectangle. */
    corners: (): Vec[] => units.map((unit) => unit.mass.translation()),
    free: () => world.free(),
  };
}

/** Smooth noise over time, about -1..1, averaging 0. */
export function noise(x: number, seed = 0): number {
  const slope = (i: number) => {
    const n = Math.sin((i + seed * 57.31) * 127.1) * 43758.5453;
    return (n - Math.floor(n)) * 2 - 1;
  };
  const i = Math.floor(x);
  const f = x - i;
  const a = slope(i) * f;
  const b = slope(i + 1) * (f - 1);
  return (a + (b - a) * f * f * f * (f * (f * 6 - 15) + 10)) * 2.5;
}
