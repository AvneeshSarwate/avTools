// Types for lxr-node.js. SPDX-License-Identifier: GPL-3.0-only

export const LxrEventType: Readonly<{
  noteOn: 1;
  noteOff: 2;
  noteExpression: 3;
  paramValue: 4;
  paramMod: 5;
  allNotesOff: 6;
  midi1: 7;
  resetParams: 8;
}>;

/** Global parameter ids; voice v's parameter k is 1000 * (v + 1) + k (lxr-params.json). */
export const LxrParam: Readonly<{ voice: 0; keyTrack: 1; gain: 2; tempo: 3 }>;

/** A patch: parameter values by id. Missing ids take their defaults. */
export interface LxrState {
  values: Record<string, number>;
}

/** Same shape as the Plaits port's events; `value` is a note-on's velocity (0..1) or a parameter value. */
export interface LxrEvent {
  type: number;
  noteId?: number;
  port?: number;
  channel?: number;
  key?: number;
  paramId?: number;
  expressionId?: number;
  value?: number;
}

export interface LxrNodeOptions {
  workletUrl?: string | URL;
  wasmUrl?: string | URL;
  wasmBytes?: ArrayBuffer | ArrayBufferView;
  state?: LxrState | Record<string, number>;
  readyTimeoutMs?: number;
  /** The noise generator's seed (uint32): the same seed sounds the same. Random when left out. */
  seed?: number;
}

export class LxrNode {
  static create(context: BaseAudioContext, options?: LxrNodeOptions): Promise<LxrNode>;

  readonly context: BaseAudioContext;
  readonly node: AudioWorkletNode;
  readonly port: MessagePort;
  readonly ready: Promise<{ type: "ready"; buildId: string }>;
  readonly lastError?: Error;

  connect(destination: AudioNode, output?: number, input?: number): AudioNode;
  connect(destination: AudioParam, output?: number): void;
  disconnect(): void;
  disconnect(output: number): void;
  disconnect(destination: AudioNode | AudioParam): void;
  /** Deliver events on the next render quantum. */
  send(events: LxrEvent[]): Promise<unknown>;
  /** Nothing is scheduled ahead: delivers `events`. */
  clearScheduled(events?: LxrEvent[]): Promise<unknown>;
  noteOn(event: { key: number; velocity?: number; noteId?: number }): Promise<unknown>;
  /** One-shot drums: accepted, no effect. */
  noteOff(event: { key: number; noteId?: number }): Promise<unknown>;
  allNotesOff(): Promise<unknown>;
  midi1(data: ArrayLike<number>): Promise<unknown>;
  setParameters(changes: { id: number; value: number }[]): Promise<unknown>;
  /** Replace the whole patch; parameters not listed return to their defaults. */
  loadState(state: LxrState | Record<string, number>): Promise<unknown>;
  getParameters(ids: number[]): Promise<Record<number, number>>;
  stats(): Promise<{ activeVoiceCount: number; buildId: string }>;
  dispose(): Promise<unknown>;
}
