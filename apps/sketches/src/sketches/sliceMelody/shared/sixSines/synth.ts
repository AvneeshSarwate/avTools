// One Six Sines engine (an AudioWorklet, or in the native host when the page's
// audio is there: shared/audioHost.ts) kept in step with a patch: a preset
// (native .sxsnp XML, or undefined for the init patch) plus parameter values
// set on top of it. Adapted from apps/music-runners/src/store/sixSines.ts.
import { SixSinesNode, type SixSinesEvent } from "../../../../../../../packages/six-sines/six-sines-node.js";
import { audioOutput, eventTime, track } from "../audio";
import { isNativeAudio, onAudioWhere } from "../../../../shared/audioHost";
import { HostSixSines } from "../../../../shared/sixSines/hostSynth";

export interface SynthPatch {
  preset?: string;
  parameters: Record<string, number>;
}

// Served at the app root (dev middleware, or copied there by the build), not
// beside each sketch page: resolve from the base URL, not the page.
export const sixSinesAssets = () => new URL(`${import.meta.env.BASE_URL}six-sines-ui/`, location.origin);

/** Main PolyLimit. */
const POLY_LIMIT = 526;

function reportError(error: unknown) {
  console.error("[Six Sines]", error);
}

const initPresetText = () => fetch(new URL("init.sxsnp", sixSinesAssets())).then((response) => {
  if (!response.ok) throw new Error("Could not load the Six Sines init preset");
  return response.text();
});

export class SixSinesSynth {
  private node: SixSinesNode | null = null;
  private applied: SynthPatch | undefined;
  private wanted: SynthPatch = { parameters: {} };
  private configuration = Promise.resolve();
  private disposed = false;
  /** Set once the first patch (preset + parameter values) is in: notes before that are dropped. */
  private configured = false;
  /** In the native host, instead of `node`. */
  private host: HostSixSines | null = null;
  private gain = 1;
  private starting: Promise<void>;
  /** Counts starts: a start that finds it changed was for where the audio no longer is. */
  private starts = 0;
  private readonly unfollow: () => void;

  /**
   * `onPresetLoaded` runs after a preset load, which silences every voice in
   * the engine. `output` is where it plays (the page's audio output by default).
   */
  /**
   * `voices`: how many voices the engine is built with (default 64, up to 1024).
   * PolyLimit (id 526) is then held at that on top of every patch, so a patch's
   * own limit (64 in the init preset) can't cap it.
   */
  constructor(
    private readonly context: BaseAudioContext,
    private readonly onPresetLoaded: () => void = () => {},
    private readonly output: AudioNode = audioOutput(),
    private readonly voices?: number,
  ) {
    this.wanted = this.withOverrides(this.wanted);
    this.starting = this.start();
    // Moved: made anew on the other side, and what was sounding is sounded again.
    this.unfollow = onAudioWhere(() => {
      this.stop();
      this.starting = this.start();
      this.starting.then(() => this.onPresetLoaded(), () => {});
    });
  }

  /** Resolves when the engine is running and has the patch it was given. */
  get ready(): Promise<void> {
    return this.starting;
  }

  private start(): Promise<void> {
    const mine = ++this.starts;
    // Moved meanwhile: ready when the start after this one is.
    const latest = () => (mine === this.starts || this.disposed ? undefined : this.starting);
    const started = (isNativeAudio() ? this.startInHost(mine) : this.startHere(mine)).then(latest, (error) => {
      if (mine === this.starts) throw error;
      return latest();
    });
    started.catch(reportError);
    return started;
  }

  private async startInHost(mine: number) {
    const init = await initPresetText();
    if (this.disposed || mine !== this.starts) return;
    const host = new HostSixSines(this.wanted, init, this.gain, this.onPresetLoaded, this.voices);
    this.host = host;
    // Edited while the preset was loading, or since.
    host.setPatch(this.wanted);
    await host.ready;
  }

  private async startHere(mine: number) {
    const assets = sixSinesAssets();
    const node = await SixSinesNode.create(this.context, {
      voices: this.voices,
      workletUrl: new URL("six-sines-worklet.js", assets),
      wasmUrl: new URL("six-sines.wasm", assets),
      presetUrl: new URL("init.sxsnp", assets),
    });
    if (this.disposed || mine !== this.starts) {
      void node.dispose().catch(reportError);
      return;
    }
    node.connect(this.output);
    this.node = node;
    this.configure(true);
    // Not ready until the patch is loaded: a note played before then would
    // sound the init patch and be cut off by the preset load.
    await this.configuration.catch(() => {});
    if (this.node === node) this.configured = true;
  }

  /** Lets go of the engine, wherever it is. */
  private stop() {
    this.host?.dispose();
    this.host = null;
    this.configured = false;
    this.applied = undefined;
    this.configuration = Promise.resolve();
    if (!this.node) return;
    this.node.disconnect();
    void this.node.dispose().catch(reportError);
    this.node = null;
  }

  /** How loud it is in the native host, where nothing comes after it; in the page its `output` sees to that. */
  setHostGain(gain: number) {
    this.gain = gain;
    this.host?.setGain(gain);
  }

  get isReady(): boolean {
    return this.host ? this.host.isReady : this.node !== null && this.configured;
  }

  private withOverrides(patch: SynthPatch): SynthPatch {
    return this.voices ? { ...patch, parameters: { ...patch.parameters, [POLY_LIMIT]: this.voices } } : patch;
  }

  setPatch(patch: SynthPatch) {
    this.wanted = this.withOverrides(patch);
    this.host?.setPatch(this.wanted);
    if (this.node) this.configure(false);
  }

  /**
   * Untimed events: delivered on the next render quantum (offline: stamped
   * with the render's event time). Dropped until the engine is ready (patch loaded).
   */
  send(events: SixSinesEvent[]) {
    if (this.host) return this.host.send(events);
    if (!this.node || !this.configured || this.disposed || events.length === 0) return;
    const time = eventTime();
    const delivered = time === undefined ? this.node.send(events) : this.node.schedule(events.map((event) => ({ ...event, time })));
    void track(delivered).catch(reportError);
  }

  private configure(initial: boolean) {
    const node = this.node!;
    const previous = this.applied;
    const next = this.wanted;
    if (previous === next) return;
    const reload = (!initial || next.preset !== undefined) && (previous?.preset !== next.preset ||
      Object.keys(previous?.parameters ?? {}).some((id) => !(id in next.parameters)));
    const changes = Object.entries(next.parameters).filter(([id, value]) => reload || previous?.parameters[id] !== value);
    this.applied = next;
    if (!reload && changes.length === 0) return;
    this.configuration = this.configuration.catch(() => {}).then(async () => {
      if (this.node !== node) return;
      if (reload) {
        const preset = next.preset !== undefined ? new TextEncoder().encode(next.preset)
          : new TextEncoder().encode(await initPresetText());
        if (this.node !== node) return;
        await node.loadPreset(preset);
      }
      for (const [id, value] of changes) {
        if (this.node !== node) return;
        await node.paramValue({ paramId: Number(id), value });
      }
      if (reload) this.onPresetLoaded();
    });
    void this.configuration.catch(reportError);
  }

  dispose() {
    this.disposed = true;
    this.unfollow();
    this.stop();
  }
}
