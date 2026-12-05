export interface ParameterChange {
  id: number
  value: number
}
export interface ParametersChangeDetail {
  changes: ParameterChange[]
  /** Shared by every change of one knob drag or edit; a new id per edit. One gesture = one undo step. */
  gesture: number
}
export interface HistoryState {
  canUndo: boolean
  canRedo: boolean
  undoLabel?: string
  redoLabel?: string
}
export interface HistoryRequestDetail {
  action: 'undo' | 'redo'
}
export interface PresetChangeDetail {
  preset: string
  values: Record<string, number>
}
export interface SixSinesEditorEventMap extends HTMLElementEventMap {
  'parameters-change': CustomEvent<ParametersChangeDetail>
  'preset-change': CustomEvent<PresetChangeDetail>
  'history-request': CustomEvent<HistoryRequestDetail>
}
export declare class SixSinesEditorElement extends HTMLElement {
  /** Factory asset base, including trailing slash. Defaults beside the module. */
  presetBaseUrl: string
  /**
   * Set when the host owns undo: the editor's undo/redo buttons and shortcuts
   * then dispatch `history-request` and show this availability. null (the
   * default) keeps the editor's own history.
   */
  historyState: HistoryState | null
  getPreset(): Uint8Array
  getParameterValues(): Record<string, number>
  /** Silent hydration; clears undo history. Invalid XML throws without mutation. */
  loadPreset(input: string | Uint8Array): void
  /** Silent native-value updates; no undo snapshots. Unknown/nonfinite values ignored. */
  setParameters(changes: ParameterChange[]): void
  addEventListener<K extends keyof SixSinesEditorEventMap>(
    type: K,
    listener: (this: SixSinesEditorElement, event: SixSinesEditorEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions,
  ): void
}
export declare function registerSixSinesEditor(): CustomElementConstructor
declare global {
  interface HTMLElementTagNameMap {
    'six-sines-editor': SixSinesEditorElement
  }
}
