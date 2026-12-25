// The composite's own settings: the tempo and quantize every sketch on it plays
// to (over their own, src/shared/transport.ts), and which of the switcher's
// panels are open. Kept per browser, never in the sketches' projects; takes
// record them (takes.ts).
import { proxy } from "valtio";
import { setTransportOverride } from "../../shared/transport";
import type { CompositeView } from "../../shared/take/take";

export type CompositeTransport = NonNullable<CompositeView["transport"]>;
export type CompositePanels = NonNullable<CompositeView["panels"]>;

export const BPM_MIN = 40;
export const BPM_MAX = 240;

const KEY = "composite:settings";
const DEFAULTS: CompositeTransport = { bpm: 100, on: true, quantize: 4, quantizeMode: "notes" };

export const settings = proxy<{ transport: CompositeTransport; panels: CompositePanels }>({
  transport: { ...DEFAULTS },
  panels: { controls: false, tempo: false },
});

/** Quantize off is off for every sketch, whatever its own setting. */
export function applyTransport(next: CompositeTransport) {
  settings.transport = { ...next };
  setTransportOverride({ bpm: next.bpm, quantize: next.on ? next.quantize : 0, quantizeMode: next.quantizeMode });
}

/** Live: what this browser had last. */
export function loadSettings() {
  let saved: Partial<CompositeTransport> = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    // Unreadable: the defaults.
  }
  applyTransport({ ...DEFAULTS, ...saved });
}

export function saveSettings() {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings.transport));
  } catch {
    // No storage: they last as long as the page.
  }
}

/** A run: what the take started with. Early takes had no transport (free, at the default tempo) and always showed the controls. */
export function takeSettings(view: CompositeView | undefined) {
  applyTransport(view?.transport ?? { ...DEFAULTS, on: false });
  settings.panels = { ...(view?.panels ?? { controls: true, tempo: false }) };
}
