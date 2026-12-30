// Region pan is a per-note offset of Macro 5 (0 at rest, so centred), which a
// patch has to send to pan. Projects saved before regions had a pan get that
// wiring once, as they load.
import { circuitId } from "../../shared/instrument/circuitSynth";
import type { SketchDoc } from "./model";

/** Six Sines' three Main mod slots, and its numbers for Macro 5 as a source and Pan as a target. */
const SLOTS = [0, 1, 2].map((i) => ({ source: 620 + 2 * i, depth: 621 + 2 * i, target: 650 + i }));
const MACRO_5_SOURCE = 404;
const PAN_TARGET = 15;
const CIRCUIT_CELLS = [circuitId("Macro 5 > Amp 1 Pan"), circuitId("Macro 5 > Amp 2 Pan")];

/** Six Sines parameters with Macro 5 to pan in the first free slot (unchanged if there is none). */
export function withPanRoute(parameters: Record<string, number>): Record<string, number> {
  if (SLOTS.some((s) => parameters[s.source] === MACRO_5_SOURCE && parameters[s.target] === PAN_TARGET)) return parameters;
  const free = SLOTS.find((s) => !parameters[s.source] && !parameters[s.target]);
  return free ? { ...parameters, [free.source]: MACRO_5_SOURCE, [free.depth]: 1, [free.target]: PAN_TARGET } : parameters;
}

/** A project as saved, with pans (and their wiring in both patches) if it is from before there were any. */
export function withPans(doc: SketchDoc): SketchDoc {
  if (doc.regions.every((region) => region.pan !== undefined)) return doc;
  const cells = Object.fromEntries(CIRCUIT_CELLS.map((id) => [id, doc.circuit.parameters[id] ?? 1]));
  return {
    ...doc,
    regions: doc.regions.map((region) => ({ ...region, pan: region.pan ?? 0 })),
    // What an imported preset has in its slots is not known here: that one is left alone.
    synth: doc.synth.preset === undefined ? { ...doc.synth, parameters: withPanRoute(doc.synth.parameters) } : doc.synth,
    circuit: { ...doc.circuit, parameters: { ...doc.circuit.parameters, ...cells } },
  };
}
