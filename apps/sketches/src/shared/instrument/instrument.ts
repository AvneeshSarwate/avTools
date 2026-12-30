// The synth a sketch plays, Six Sines or Circuit Synth, chosen in its document
// and swapped while it plays. Both take the same events (notes, expressions,
// per-note parameter offsets); what differs is asked for here: the macros'
// parameter ids, how the patch fades a note in and out, and what Macro 4 is
// worth in dB.
import { SixSinesEventType, type SixSinesEvent } from "../../../../../packages/six-sines/six-sines-node.js";
import type { SynthPatch } from "../sixSines/synth";
import { CircuitSynth, circuitId, circuitValue, type CircuitPatch } from "./circuitSynth";

export type InstrumentKind = "sixsines" | "circuit";

export const INSTRUMENTS: readonly { kind: InstrumentKind; label: string }[] = [
  { kind: "sixsines", label: "Six Sines" },
  { kind: "circuit", label: "Circuit Synth" },
];

/** What a sketch's document has of its synth: a patch for each, and which one plays. */
export interface InstrumentDoc {
  instrument: InstrumentKind;
  /** Six Sines' patch. */
  synth: SynthPatch;
  circuit: CircuitPatch;
}

interface SixSinesEngine {
  readonly ready: Promise<void>;
  send(events: SixSinesEvent[]): void;
  setPatch(patch: SynthPatch): void;
  setHostGain(gain: number): void;
  dispose(): void;
}

/** Six Sines' Macro 1..6 Level. */
const SIX_SINES_MACROS = [40000, 40250, 40500, 40750, 41000, 41250];
const CIRCUIT_MACROS = [1, 2, 3, 4, 5, 6].map((n) => circuitId(`Macro ${n}`));

/** Released notes of the synth swapped out get this long to ring. */
const RING_OUT_MS = 3000;

interface Loaded {
  kind: InstrumentKind;
  engine: SixSinesEngine | CircuitSynth;
}

export class Instrument {
  /** What plays; and what is to, once it has loaded (the same when it has). */
  private current: Loaded | null = null;
  private wanted: Loaded;
  private gain = 1;

  /**
   * `onRestart` runs when what was sounding no longer is (the synth was
   * swapped, a Six Sines preset loaded, the audio moved) and notes can be sent
   * again. Not when it first loads: see `ready`.
   */
  constructor(
    private patches: InstrumentDoc,
    private readonly context: BaseAudioContext,
    private readonly output: AudioNode,
    private readonly makeSixSines: (onPresetLoaded: () => void) => SixSinesEngine,
    private readonly onRestart: () => void = () => {},
  ) {
    this.wanted = this.load();
  }

  private load(): Loaded {
    const kind = this.patches.instrument;
    const restarted = () => {
      if (this.current === loaded) this.onRestart();
    };
    let engine: Loaded["engine"];
    if (kind === "circuit") engine = new CircuitSynth(this.context, this.patches.circuit, restarted, this.output);
    else {
      engine = this.makeSixSines(restarted);
      engine.setPatch(this.patches.synth);
    }
    engine.setHostGain(this.gain);
    const loaded: Loaded = { kind, engine };
    engine.ready.then(() => {
      if (this.wanted !== loaded || this.current === loaded) return;
      const old = this.current;
      this.current = loaded;
      if (!old) return;
      old.engine.send([{ type: SixSinesEventType.allNotesOff }]);
      setTimeout(() => old.engine.dispose(), RING_OUT_MS);
      this.onRestart();
    }, () => {});
    return loaded;
  }

  /** Resolves when the synth last asked for is the one playing. */
  get ready(): Promise<void> {
    const wanted = this.wanted;
    return wanted.engine.ready.then(() => (this.wanted === wanted ? undefined : this.ready));
  }

  /** The synth and patches as they are now. The old synth plays until a new one has loaded. */
  setPatches({ instrument, synth, circuit }: InstrumentDoc) {
    this.patches = { instrument, synth, circuit };
    if (instrument !== this.wanted.kind) {
      if (this.wanted !== this.current) this.wanted.engine.dispose();
      this.wanted = this.current?.kind === instrument ? this.current : this.load();
    }
    for (const loaded of new Set([this.current, this.wanted])) {
      if (loaded?.engine instanceof CircuitSynth) loaded.engine.setPatch(circuit);
      else loaded?.engine.setPatch(synth);
    }
  }

  setHostGain(gain: number) {
    this.gain = gain;
    this.current?.engine.setHostGain(gain);
    if (this.wanted !== this.current) this.wanted.engine.setHostGain(gain);
  }

  /** The synth playing now. */
  get kind(): InstrumentKind {
    return (this.current ?? this.wanted).kind;
  }

  /** The parameter that offsets Macro `n` (1..6) for a note. */
  macro(n: number): number {
    return (this.kind === "circuit" ? CIRCUIT_MACROS : SIX_SINES_MACROS)[n - 1];
  }

  /** Untimed events; dropped until a synth has loaded. */
  send(events: SixSinesEvent[]) {
    this.current?.engine.send(events);
  }
}

// --- how loud a Circuit Synth note is ---------------------------------------------

const AMP_LEVEL = circuitId("Amp 1 Level");
const ENVELOPE_TO_AMP = circuitId("Amp Env > Amp 1 Level");
const ENVELOPE_TO_LEVEL = circuitId("Amp Env > Voice Level");
const VELOCITY_TO_LEVEL = circuitId("Velocity > Voice Level");
const MACRO_4_TO_LEVEL = circuitId("Macro 4 > Voice Level");

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * A note's amplitude when its amp envelope is at `level`, 1 at the top. The
 * envelope is the amplifier; the matrix can have it turn the amp's level (and
 * the voice's) as well, which bends a straight fade towards one that is even in dB.
 */
export function circuitAmplitude(patch: CircuitPatch, level: number): number {
  const gain = (e: number) =>
    e * clamp(circuitValue(patch, AMP_LEVEL) + circuitValue(patch, ENVELOPE_TO_AMP) * e, 0, 1) *
    clamp(1 + circuitValue(patch, ENVELOPE_TO_LEVEL) * (e - 1), 0, 2);
  const top = gain(1);
  return top > 0 ? gain(level) / top : level;
}

/**
 * The Macro 4 value that makes a note `db` louder (or quieter) by its cell to
 * Voice Level. The voice's gain is 1 + the cell x Macro 4 less what velocity
 * takes, held to 0..2: at 100 %, from silence at -1 to about 6 dB up at +1.
 * 0 if the patch has no such cell.
 */
export function circuitMacro4For(patch: CircuitPatch, db: number, velocity: number): number {
  const depth = circuitValue(patch, MACRO_4_TO_LEVEL);
  if (depth === 0) return 0;
  const rest = 1 + circuitValue(patch, VELOCITY_TO_LEVEL) * (velocity - 1);
  return clamp((rest * (10 ** (db / 20) - 1)) / depth, -1, 1);
}
