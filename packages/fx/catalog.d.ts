import type { FxEffect } from "./kit/fx-values.js";
export interface FxListing {
  kind: string;
  group: string;
  title: string;
  /** Takes a second input that drives it. */
  sidechain: boolean;
  /** The effect: def, presets, Wasm URL and its register...Editor function. */
  load(): Promise<FxEffect & Record<string, unknown>>;
}
export const EFFECTS: FxListing[];
