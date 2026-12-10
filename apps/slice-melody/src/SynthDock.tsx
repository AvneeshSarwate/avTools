// The Six Sines editor for the sketch's patch.
import { memo } from "react";
import { useSnapshot } from "valtio";
import { Button } from "./shared/controls/controls";
import { SixSinesPanel } from "./shared/sixSines/SixSinesPanel";
import type { SynthPatch } from "./shared/sixSines/synth";
import { engine } from "./engine";
import { doc, setSynthParameters, setSynthPreset } from "./store";

export const SynthDock = memo(function SynthDock() {
  const snap = useSnapshot(doc);
  return (
    <div className="synth-dock">
      <div className="synth-dock__bar">
        <span className="synth-dock__title">Six Sines</span>
        <span className="dim">starts as split-sweep's patch</span>
        <span className="spacer" />
        <Button label="Panic" onClick={() => engine.panic()} title="Empty the queue and release every note" />
      </div>
      <div className="synth-dock__editor" onPointerDown={() => engine.start()}>
        <SixSinesPanel patch={snap.synth as SynthPatch} onParameters={setSynthParameters} onPreset={setSynthPreset} />
      </div>
    </div>
  );
});
