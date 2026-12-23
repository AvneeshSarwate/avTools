import type { FxDef, FxPreset } from "../kit/fx-values.js";
import type { FxEditorElement } from "../kit/fx-editor.js";
export declare const DEF: FxDef;
export declare const PRESETS: FxPreset[];
export declare const METERS: string[];
export declare const wasmUrl: string;
export declare const encodeData: ((data: any) => Uint8Array) | undefined;
/** Defines <multiband-compressor-editor>. */
export declare const registerMultibandCompressorEditor: () => { new (): FxEditorElement };
