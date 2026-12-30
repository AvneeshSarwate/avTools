/** One of the synth's parameters; its id is its place in `PARAMS`. */
export interface CircuitSynthParameter {
  id: number;
  name: string;
  min: number;
  max: number;
  def: number;
  unit: string;
}

export declare const PARAMS: readonly CircuitSynthParameter[];
/** Seconds an envelope time (0 to 1) stands for. */
export declare const seconds: (value: number) => number;
