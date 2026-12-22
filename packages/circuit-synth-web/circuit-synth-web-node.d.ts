/** Which notes an event is for; what is left out is open. */
export interface CircuitSynthIdentity {
  noteId?: number;
  channel?: number;
  key?: number;
}

export interface CircuitSynthEvent extends CircuitSynthIdentity {
  type: number;
  paramId?: number;
  expressionId?: number;
  value?: number;
}

/** A patch: parameter values by id. Missing ids take their defaults. */
export interface CircuitSynthState {
  values: Record<string, number>;
}

export interface CircuitSynthNodeOptions {
  workletUrl?: string | URL;
  prepareUrl?: string | URL;
  wasmUrl?: string | URL;
  state?: CircuitSynthState;
  /** Voices built, 1 to 64 (default 16, the most the Voices parameter asks for). */
  voices?: number;
  queueCapacity?: number;
}

export interface CircuitSynthStats {
  activeVoiceCount: number;
  queuedEventCount: number;
}

export const CircuitSynthEventType: Readonly<{
  noteOn: 1;
  noteOff: 2;
  noteExpression: 3;
  paramValue: 4;
  paramMod: 5;
  allNotesOff: 6;
  midi1: 7;
  resetParams: 8;
}>;

/** Tuning in semitones; volume 0 to 4; pan 0 to 1; expression, pressure 0 to 1; brightness 0 to 1, at rest 0.5. */
export const ClapNoteExpression: Readonly<{ volume: 0; pan: 1; tuning: 2; expression: 4; brightness: 5; pressure: 6 }>;

export class CircuitSynthNode {
  static create(context: BaseAudioContext, options?: CircuitSynthNodeOptions): Promise<CircuitSynthNode>;

  readonly context: BaseAudioContext;
  readonly node: AudioWorkletNode;
  readonly port: MessagePort;
  readonly ready: Promise<void>;
  readonly lastError?: Error;

  connect(destination: AudioNode, output?: number, input?: number): AudioNode;
  connect(destination: AudioParam, output?: number): void;
  disconnect(): void;
  disconnect(output: number): void;
  disconnect(destination: AudioNode | AudioParam): void;
  /** Delivers events, in order, at the next render quantum. */
  send(events: CircuitSynthEvent[]): Promise<{ accepted: number; rejected: number }>;
  /** The same: nothing is ever scheduled ahead. */
  clearScheduled(events?: CircuitSynthEvent[]): Promise<{ accepted: number; rejected: number }>;
  noteOn(event: CircuitSynthIdentity & { key: number; velocity?: number }): Promise<unknown>;
  noteOff(event: CircuitSynthIdentity & { key: number }): Promise<unknown>;
  noteExpression(event: CircuitSynthIdentity & { expressionId: number; value: number }): Promise<unknown>;
  paramMod(event: CircuitSynthIdentity & { paramId: number; amount: number }): Promise<unknown>;
  allNotesOff(): Promise<unknown>;
  midi1(data: ArrayLike<number>): Promise<unknown>;
  setParameters(changes: { id: number; value: number }[]): Promise<unknown>;
  /** Replaces the whole patch; parameters not listed go to their defaults. */
  loadState(state: CircuitSynthState): Promise<unknown>;
  stats(): Promise<CircuitSynthStats>;
  dispose(): Promise<unknown>;
}
