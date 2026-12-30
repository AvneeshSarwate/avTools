// Which synth plays, and the editor for its patch.
import { memo } from "react";
import { useSnapshot } from "valtio";
import { Button } from "./ui/controls/controls";
import { CircuitPanel } from "../../shared/instrument/CircuitPanel";
import type { CircuitPatch } from "../../shared/instrument/circuitSynth";
import { INSTRUMENTS } from "../../shared/instrument/instrument";
import { SixSinesPanel } from "./shared/sixSines/SixSinesPanel";
import type { SynthPatch } from "./shared/sixSines/synth";
import { engine } from "./engine";
import { doc, setCircuitPatch, setInstrument, setSynthParameters, setSynthPreset } from "./store";

export const SynthDock = memo(function SynthDock() {
  const snap = useSnapshot(doc);
  return (
    <div className="synth-dock">
      <div className="synth-dock__bar">
        {INSTRUMENTS.map(({ kind, label }) => (
          <Button key={kind} label={label} active={snap.instrument === kind} onClick={() => setInstrument(kind)} title={`Play the slices on ${label} (each keeps its own patch)`} />
        ))}
        <span className="dim">Macro 2 ← drag right · Macro 4 ← a waiting drone's pulse</span>
        <span className="spacer" />
        <Button label="Panic" onClick={() => engine.panic()} title="Empty the queue and release every note" />
      </div>
      <div className="synth-dock__editor" onPointerDown={() => engine.start()}>
        {snap.instrument === "circuit"
          ? <CircuitPanel patch={snap.circuit as CircuitPatch} onPatch={setCircuitPatch} />
          : <SixSinesPanel patch={snap.synth as SynthPatch} onParameters={setSynthParameters} onPreset={setSynthPreset} />}
      </div>
    </div>
  );
});
