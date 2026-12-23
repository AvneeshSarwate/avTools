import type { FxDef, FxPreset, FxState } from "./fx-values.js";

/**
 * Dispatches, for what the user does and never for what the host sets:
 * - `parameters-change`: `{ changes: { key, value }[], gesture }`, the gesture shared by every event of one drag;
 * - `data-change`: `{ data, gesture }`, for effects with structured state;
 * - `preset-change`: `{ state }`, a whole patch loaded;
 * - `history-request`: `{ action: "undo" | "redo" }`.
 */
export interface FxEditorElement extends HTMLElement {
  getState(): FxState;
  getParameterValues(): Record<string, number>;
  loadState(state: Partial<FxState> | string): void;
  setParameters(changes: Record<string, number> | { key: string; value: number }[]): void;
  /** Set to show undo and redo buttons; null hides them. */
  historyState: { canUndo: boolean; canRedo: boolean } | null;
  /** What FxNode.onMeters gives. */
  meters: Float32Array;
}

export interface FxEditorSpec {
  DEF: FxDef;
  PRESETS: FxPreset[];
  METERS?: string[];
  initialData?: unknown;
  width?: number;
  maxWidth?: number;
  accent?: string;
  style?: string;
  layout: (ui: any) => Node | Node[];
}

export function defineFxEditor(tag: string, spec: FxEditorSpec): { new (): FxEditorElement };
