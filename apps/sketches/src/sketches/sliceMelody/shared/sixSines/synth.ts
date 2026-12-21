// One Six Sines engine (AudioWorklet) kept in step with a patch: a preset
// (native .sxsnp XML, or undefined for the init patch) plus parameter values
// set on top of it. Adapted from apps/music-runners/src/store/sixSines.ts.
import { SixSinesNode, type SixSinesEvent } from "../../../../../../../packages/six-sines/six-sines-node.js";
import { audioOutput, eventTime, track } from "../audio";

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

export class SixSinesSynth {
  private node: SixSinesNode | null = null;
  private applied: SynthPatch | undefined;
  private wanted: SynthPatch = { parameters: {} };
  private configuration = Promise.resolve();
  private disposed = false;
  /** Set once the first patch (preset + parameter values) is in: notes before that are dropped. */
  private configured = false;
  /** Resolves when the engine is running and has the patch it was given. */
  readonly ready: Promise<SixSinesNode>;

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
    context: BaseAudioContext,
    private readonly onPresetLoaded: () => void = () => {},
    output: AudioNode = audioOutput(),
    private readonly voices?: number,
  ) {
    const assets = sixSinesAssets();
    this.wanted = this.withOverrides(this.wanted);
    this.ready = SixSinesNode.create(context, {
      voices,
      workletUrl: new URL("six-sines-worklet.js", assets),
      wasmUrl: new URL("six-sines.wasm", assets),
      presetUrl: new URL("init.sxsnp", assets),
    }).then((node) => {
      if (this.disposed) {
        void node.dispose();
        throw new Error("disposed");
      }
      node.connect(output);
      this.node = node;
      this.configure(true);
      // Not ready until the patch is loaded: a note played before then would
      // sound the init patch and be cut off by the preset load.
      return this.configuration.catch(() => {}).then(() => {
        this.configured = true;
        return node;
      });
    });
    this.ready.catch(reportError);
  }

  get isReady(): boolean {
    return this.node !== null && this.configured;
  }

  private withOverrides(patch: SynthPatch): SynthPatch {
    return this.voices ? { ...patch, parameters: { ...patch.parameters, [POLY_LIMIT]: this.voices } } : patch;
  }

  setPatch(patch: SynthPatch) {
    this.wanted = this.withOverrides(patch);
    if (this.node) this.configure(false);
  }

  /**
   * Untimed events: delivered on the next render quantum (offline: stamped
   * with the render's event time). Dropped until the engine is ready (patch loaded).
   */
  send(events: SixSinesEvent[]) {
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
      if (this.disposed) return;
      if (reload) {
        const preset = next.preset !== undefined ? new TextEncoder().encode(next.preset)
          : await fetch(new URL("init.sxsnp", sixSinesAssets())).then((response) => {
            if (!response.ok) throw new Error("Could not load the Six Sines init preset");
            return response.arrayBuffer();
          });
        if (this.disposed) return;
        await node.loadPreset(preset);
      }
      for (const [id, value] of changes) {
        if (this.disposed) return;
        await node.paramValue({ paramId: Number(id), value });
      }
      if (reload) this.onPresetLoaded();
    });
    void this.configuration.catch(reportError);
  }

  dispose() {
    this.disposed = true;
    if (this.node) {
      this.node.disconnect();
      void this.node.dispose().catch(reportError);
      this.node = null;
    }
  }
}
