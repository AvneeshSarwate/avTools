// Types for lxr-editor.js. SPDX-License-Identifier: GPL-3.0-only

export interface ParameterChange {
  id: number;
  value: number;
}

/** A patch: values that differ from the defaults, by id (lxr-params.json). */
export interface LxrState {
  format: "lxr-browser";
  version: 1;
  name?: string;
  values: Record<string, number>;
}

export interface ParametersChangeDetail {
  changes: ParameterChange[];
  /** Shared by every event of one knob drag; a new id for each discrete edit. One gesture = one undo step. */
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

/** A preset or Init chosen in the editor: the whole patch after it. */
export interface PresetChangeDetail {
  state: LxrState;
  values: Record<string, number>;
}

/**
 * <lxr-editor>: dispatches `parameters-change` (ParametersChangeDetail),
 * `preset-change` (PresetChangeDetail) and `history-request`
 * (HistoryRequestDetail). Event names match <plaits-editor>'s, so they are
 * not added to HTMLElementEventMap; cast the event in listeners.
 */
export declare class LxrEditorElement extends HTMLElement {
  getState(): LxrState;
  getParameterValues(): Record<string, number>;
  /** Silent hydration. Accepts an LxrState, a value map, or JSON text. */
  loadState(input: LxrState | Record<string, number> | string): void;
  /** Silent value updates; unknown ids and non-finite values are ignored. */
  setParameters(changes: ParameterChange[]): void;
  /** Set to show undo/redo buttons in the title bar (they dispatch history-request); null hides them. */
  historyState: HistoryState | null;
  /** 1 while the drum sounds, shown in the title bar. */
  voiceActivity: number;
}

export declare function registerLxrEditor(): CustomElementConstructor;

declare global {
  interface HTMLElementTagNameMap {
    "lxr-editor": LxrEditorElement;
  }
}
