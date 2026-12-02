export interface PlaitsIdentity {
  noteId?: number;
  port?: number;
  channel?: number;
  key?: number;
}

export type PlaitsWhen = { frame: number; time?: never } | { time: number; frame?: never } |
  { frame?: never; time?: never };

export interface PlaitsParameterInfo {
  id: number;
  /** 1: stepped, 2: accepts per-note offsets (paramMod). */
  flags: number;
  minValue: number;
  maxValue: number;
  defaultValue: number;
  name: string;
}

export interface PlaitsParameterChange {
  id: number;
  value: number;
}

/** A patch: plain parameter values by id. Missing ids take their defaults. */
export interface PlaitsState {
  values: Record<string, number>;
}

export interface PlaitsEvent extends PlaitsIdentity {
  type: number;
  frame?: number;
  time?: number;
  paramId?: number;
  expressionId?: number;
  value?: number;
}

export interface PlaitsNodeOptions {
  workletUrl?: string | URL;
  wasmUrl?: string | URL;
  wasmBytes?: ArrayBuffer | ArrayBufferView;
  state?: PlaitsState | Record<string, number>;
  maxFrames?: number;
  maxEventsPerQuantum?: number;
  queueCapacity?: number;
  readyTimeoutMs?: number;
}

export const PlaitsEventType: Readonly<{
  noteOn: 1;
  noteOff: 2;
  noteExpression: 3;
  paramValue: 4;
  paramMod: 5;
  allNotesOff: 6;
  midi1: 7;
  resetParams: 8;
}>;

export const ClapNoteExpression: Readonly<{
  tuning: 2;
  brightness: 5;
  pressure: 6;
}>;

export interface PlaitsReadyInfo {
  type: "ready";
  frame: number;
  buildId: string;
}

export class PlaitsNode {
  static create(context: BaseAudioContext, options?: PlaitsNodeOptions): Promise<PlaitsNode>;

  readonly context: BaseAudioContext;
  readonly node: AudioWorkletNode;
  readonly port: MessagePort;
  readonly ready: Promise<PlaitsReadyInfo>;
  readonly readyInfo: PlaitsReadyInfo;
  readonly lastError?: Error;

  connect(destination: AudioNode, output?: number, input?: number): AudioNode;
  connect(destination: AudioParam, output?: number): void;
  disconnect(): void;
  disconnect(output: number): void;
  disconnect(destination: AudioNode | AudioParam): void;
  /** Deliver an ordered event batch on the next AudioWorklet render quantum. */
  send(events: PlaitsEvent[]): Promise<{ accepted: number; rejected: number }>;
  /** Advanced/test API: every event must have an explicit frame or time. */
  schedule(events: PlaitsEvent[]): Promise<{ accepted: number; rejected: number }>;
  /**
   * Drop every scheduled event not yet rendered, then deliver `events`
   * immediately (e.g. allNotesOff on transport stop). Later schedule() calls
   * may start from any time again.
   */
  clearScheduled(events?: PlaitsEvent[]): Promise<{ dropped: number; accepted: number; rejected: number }>;
  noteOn(event: PlaitsIdentity & PlaitsWhen & { key: number; velocity?: number }): Promise<unknown>;
  noteOff(event: PlaitsIdentity & PlaitsWhen & { key: number; velocity?: number }): Promise<unknown>;
  noteExpression(event: PlaitsIdentity & PlaitsWhen &
    { expressionId: number; value: number }): Promise<unknown>;
  paramValue(event: PlaitsWhen & { paramId: number; value: number }): Promise<unknown>;
  /** Per-note offset in the parameter's own units. */
  paramMod(event: PlaitsIdentity & PlaitsWhen &
    { paramId: number; amount: number }): Promise<unknown>;
  allNotesOff(when?: PlaitsWhen): Promise<unknown>;
  midi1(data: ArrayLike<number>, when?: PlaitsWhen): Promise<unknown>;
  setParameters(changes: PlaitsParameterChange[]): Promise<unknown>;
  /** Replace the whole patch; parameters not listed return to their defaults. */
  loadState(state: PlaitsState | Record<string, number>): Promise<unknown>;
  getParameterInfo(): Promise<PlaitsParameterInfo[]>;
  stats(): Promise<Record<string, number | string>>;
  dispose(): Promise<unknown>;
}
