// The composite's tempo and quantize controls, for every sketch on it. Plain
// boxes and text (no native inputs): they turn with the switcher on a portrait
// window, and a take's full view can paint them (shared/take/paint.ts).
import type { KeyboardEvent, PointerEvent } from "react";
import { useSnapshot } from "valtio";
import { QUANTIZE_OPTIONS } from "../../shared/transport";
import { BPM_MAX, BPM_MIN, saveSettings, settings, type CompositeTransport } from "./settings";
import { compositeInput } from "./takes";

function change(patch: Partial<CompositeTransport>) {
  const now = settings.transport;
  const next = { ...now, ...patch };
  next.bpm = Math.min(BPM_MAX, Math.max(BPM_MIN, Math.round(next.bpm)));
  if ((Object.keys(next) as (keyof CompositeTransport)[]).every((key) => next[key] === now[key])) return;
  compositeInput({ type: "transport", ...next });
  saveSettings();
}

export function TransportPanel({ rotated }: { rotated: boolean }) {
  const { bpm, on, quantize, quantizeMode } = useSnapshot(settings).transport;
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const at = rotated ? (event.clientY - rect.top) / rect.height : (event.clientX - rect.left) / rect.width;
    change({ bpm: BPM_MIN + (BPM_MAX - BPM_MIN) * at });
  };
  const onKey = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    change({ bpm: settings.transport.bpm + step });
  };
  const chip = (label: string, active: boolean, onClick: () => void, title?: string) => (
    <button key={label} className={`composite__link composite__chip${active ? " is-active" : ""}`} aria-pressed={active} title={title} onClick={onClick}>{label}</button>
  );
  return (
    <div className="composite__tempo">
      <div className="composite__links">
        {chip("−", false, () => change({ bpm: settings.transport.bpm - 1 }), "1 bpm slower")}
        <div className="composite__slider" role="slider" tabIndex={0} aria-label="Tempo" aria-valuemin={BPM_MIN} aria-valuemax={BPM_MAX} aria-valuenow={bpm}
          onKeyDown={onKey}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag(event);
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) drag(event);
          }}>
          <div className="composite__slider-fill" style={{ width: `${((bpm - BPM_MIN) / (BPM_MAX - BPM_MIN)) * 100}%` }} />
          <span className="composite__slider-text">{`${bpm} bpm`}</span>
        </div>
        {chip("+", false, () => change({ bpm: settings.transport.bpm + 1 }), "1 bpm faster")}
      </div>
      <div className="composite__links">
        {chip(on ? "quantize on" : "quantize off", on, () => change({ on: !settings.transport.on }), "Every sketch starts and lasts on one shared grid")}
        {chip("length", on && quantizeMode === "length", () => change({ quantizeMode: "length" }), "Starts and lengths are on the grid; what is inside stretches evenly to fit")}
        {chip("length + notes", on && quantizeMode === "notes", () => change({ quantizeMode: "notes" }), "Notes and hits snap to the grid too")}
      </div>
      <div className="composite__links">
        {QUANTIZE_OPTIONS.map((o) => chip(o.label, on && quantize === o.value, () => change({ quantize: o.value })))}
      </div>
    </div>
  );
}
