// A Six Sines engine in the native host, kept in step with a patch as
// SixSinesSynth keeps one in the page.
import type { HostNode } from "../../../../../packages/native-audio/graph";
import type { EngineEvent } from "../../../../../packages/native-audio/host";
import { HostTrack } from "../audioHost";
import type { SynthPatch } from "./synth";

let count = 0;

export class HostSixSines {
  private readonly track: HostTrack;
  private patch: SynthPatch;
  private playable = false;
  readonly ready: Promise<void>;

  constructor(patch: SynthPatch, private readonly initPreset: string, gain: number, private readonly onPresetLoaded: () => void, private readonly voices?: number) {
    this.patch = patch;
    this.track = new HostTrack(`six-sines-${++count}`, this.nodeOf(patch), gain);
    this.ready = this.track.ready.then(() => {
      this.playable = true;
    });
  }

  private nodeOf({ preset, parameters }: SynthPatch): HostNode {
    return { plugin: "six-sines", state: preset ?? this.initPreset, params: parameters, options: this.voices ? { voices: this.voices } : undefined, transport: false };
  }

  get isReady() {
    return this.playable;
  }

  setPatch(patch: SynthPatch) {
    if (patch === this.patch) return;
    const previous = this.patch;
    this.patch = patch;
    // As in the page: these load the preset again, which ends every voice.
    const reloads = previous.preset !== patch.preset || Object.keys(previous.parameters).some((id) => !(id in patch.parameters));
    void this.track.update({ node: this.nodeOf(patch) }).then(() => {
      if (reloads && this.playable) this.onPresetLoaded();
    });
  }

  setGain(gain: number) {
    if (gain !== this.track.gain) void this.track.update({ gain });
  }

  send(events: readonly EngineEvent[]) {
    if (this.playable) this.track.send(events);
  }

  dispose() {
    this.playable = false;
    this.track.dispose();
  }
}
