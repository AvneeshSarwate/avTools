export interface ParameterChange {
  id: number;
  value: number;
}

/** A patch: parameter values by id. Missing ids take their defaults. */
export interface CircuitSynthEditorState {
  format: "circuit-synth-browser";
  version: 1;
  name?: string;
  values: Record<string, number>;
}

/** The host's history, for the editor's undo and redo buttons. */
export interface HistoryState {
  canUndo: boolean;
  canRedo: boolean;
  undoLabel?: string;
  redoLabel?: string;
}

/**
 * Dispatches, for what the user does and never for what the host sets:
 * - `parameters-change`: `{ changes: ParameterChange[], gesture: number }`,
 *   the gesture shared by every event of one drag;
 * - `preset-change`: `{ state, values }`, a whole patch loaded;
 * - `history-request`: `{ action: "undo" | "redo" }`.
 */
export declare class CircuitSynthEditorElement extends HTMLElement {
  /** The patch, with only the values that differ from their defaults. */
  getState(): CircuitSynthEditorState;
  getParameterValues(): Record<string, number>;
  /** Shows a patch: a state, a map of values, or either as JSON. */
  loadState(input: CircuitSynthEditorState | Record<string, number> | string): void;
  /** Shows new values; unknown ids and non-finite values are ignored. */
  setParameters(changes: ParameterChange[]): void;
  /** Set to show undo and redo buttons; null hides them. */
  historyState: HistoryState | null;
  /** The number of voices sounding. */
  voiceActivity: number;
}

export declare function registerCircuitSynthEditor(): CustomElementConstructor;
