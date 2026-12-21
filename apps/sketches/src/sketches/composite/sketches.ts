// The sketches the composite shows, in switcher order. To add one, add its
// EmbeddableSketch here.
import type { EmbeddableSketch } from "../../shared/embed";
import { sliceMelodySketch } from "../sliceMelody/Present";
import { splitSweepSketch } from "../splitSweep/Present";
import { squiggleDrumsSketch } from "../squiggleDrums/Present";

export const SKETCHES: EmbeddableSketch[] = [splitSweepSketch, squiggleDrumsSketch, sliceMelodySketch];
