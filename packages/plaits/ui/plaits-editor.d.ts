export interface ParameterChange {
  id: number;
  value: number;
}

/** A patch: plain parameter values by id. Missing ids take their defaults. */
export interface PlaitsState {
  format: "plaits-browser";
  version: 1;
  name?: string;
  values: Record<string, number>;
}

export interface ParametersChangeDetail {
  changes: ParameterChange[];
  /** Shared by every event of one knob or matrix drag; a new id for each discrete edit. One gesture = one undo step. */
  gesture: number;
}

/** Undo/redo asked for inside the editor (keys or its title-bar buttons); the host's history acts on it. */
export interface HistoryRequestDetail {
  action: "undo" | "redo";
}

/** A host history's availability, for the editor's undo/redo buttons. */
export interface HistoryState {
  canUndo: boolean;
  canRedo: boolean;
  undoLabel?: string;
  redoLabel?: string;
}

export interface PresetChangeDetail {
  state: PlaitsState;
  values: Record<string, number>;
}

export declare class PlaitsEditorElement extends HTMLElement {
  getState(): PlaitsState;
  getParameterValues(): Record<string, number>;
  /** Silent hydration. Accepts a PlaitsState, a value map, or JSON text. */
  loadState(input: PlaitsState | Record<string, number> | string): void;
  /** Silent value updates; unknown ids and non-finite values are ignored. */
  setParameters(changes: ParameterChange[]): void;
  /** Set to show undo/redo buttons in the title bar (they dispatch history-request); null hides them. */
  historyState: HistoryState | null;
  /** Number of sounding voices, shown in the title bar. */
  voiceActivity: number;
}

export declare function registerPlaitsEditor(): CustomElementConstructor;

declare global {
  interface HTMLElementTagNameMap {
    "plaits-editor": PlaitsEditorElement;
  }
  interface HTMLElementEventMap {
    "parameters-change": CustomEvent<ParametersChangeDetail>;
    "preset-change": CustomEvent<PresetChangeDetail>;
    "history-request": CustomEvent<HistoryRequestDetail>;
  }
}
