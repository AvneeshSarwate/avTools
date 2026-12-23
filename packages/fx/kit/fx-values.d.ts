export interface FxParam {
  key: string;
  name: string;
  min: number;
  max: number;
  def: number;
  unit?: string;
  curve?: "linear" | "log" | number;
  step?: number;
  digits?: number;
  choices?: string[];
  labels?: Record<string, string>;
  help?: string;
}

export interface FxDef {
  name: string;
  title: string;
  credit?: string;
  license?: string;
  sidechain?: boolean;
  tempo?: boolean;
  params: FxParam[];
}

/** A patch. Values are by parameter key; those left out are at their defaults. */
export interface FxState {
  format: "fx";
  effect: string;
  version: 1;
  name: string;
  values: Record<string, number>;
  data?: unknown;
}

export interface FxPreset {
  name: string;
  group?: string;
  values: Record<string, number>;
  data?: unknown;
}

/** What an effect package's index.js exports. */
export interface FxEffect {
  DEF: FxDef;
  PRESETS: FxPreset[];
  METERS?: string[];
  wasmUrl: string;
  encodeData?: (data: any) => Uint8Array;
}

export function fullValues(def: FxDef, values?: Record<string, number>): Record<string, number>;
export function textOf(param: FxParam, value: number): string;
export function parseTyped(param: FxParam, text: string): number | null;
export function held(param: FxParam, value: number): number;
