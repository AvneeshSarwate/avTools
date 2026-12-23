import type { FxEffect, FxState } from "./fx-values.js";

export interface FxNodeOptions {
  state?: Partial<FxState>;
  tempo?: number;
  bypass?: boolean;
  /** For effects with randomness; a new one by default. */
  seed?: number;
  wasmUrl?: string | URL;
  workletUrl?: string | URL;
  prepareUrl?: string | URL;
}

export class FxNode {
  static create(context: BaseAudioContext, effect: FxEffect, options?: FxNodeOptions): Promise<FxNode>;
  readonly context: BaseAudioContext;
  readonly node: AudioWorkletNode;
  /** Connect sources here; a sidechain goes to its input 1. */
  readonly input: AudioNode;
  /** Samples of delay the effect adds; follows the parameters. */
  readonly latency: number;
  readonly lastError?: Error;
  connect(destination: AudioNode, output?: number, input?: number): AudioNode;
  connect(destination: AudioParam, output?: number): void;
  disconnect(): void;
  disconnect(destination: AudioNode | AudioParam): void;
  setParameters(changes: Record<string, number> | { key: string; value: number }[]): void;
  setData(data: unknown): void;
  loadState(state: Partial<FxState>): void;
  setTempo(bpm: number): void;
  reset(): void;
  setBypass(on: boolean): void;
  onMeters(listen: (values: Float32Array) => void): () => void;
  dispose(): void;
}
