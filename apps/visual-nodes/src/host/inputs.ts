// What the browser feeds the runtime: signals (pointer, MIDI) for param
// expressions, and textures (webcam, images) for `external` nodes. A different
// host would feed the same two runtime calls from its own sources.
import type { VisualRuntime } from "../runtime/runtime.ts";

/** Pointer position over the page as `mouse/x`, `mouse/y` (0..1, y up) and `mouse/down`. */
export function installPointerSignals(runtime: VisualRuntime): () => void {
  const move = (event: PointerEvent) => {
    runtime.setSignal("mouse/x", event.clientX / Math.max(1, window.innerWidth));
    runtime.setSignal("mouse/y", 1 - event.clientY / Math.max(1, window.innerHeight));
  };
  const down = () => runtime.setSignal("mouse/down", 1);
  const up = () => runtime.setSignal("mouse/down", 0);
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", down, { passive: true, capture: true });
  window.addEventListener("pointerup", up, { passive: true, capture: true });
  return () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerdown", down, { capture: true });
    window.removeEventListener("pointerup", up, { capture: true });
  };
}

/**
 * Every MIDI input as signals: `midi/cc/<n>` (0..1), `midi/note/<n>` (velocity
 * 0..1, 0 when released), `midi/note` (last note number), `midi/bend` (-1..1).
 * Resolves to the input names. Needs a user gesture in some browsers.
 */
export async function enableMidiSignals(runtime: VisualRuntime): Promise<string[]> {
  const access = await navigator.requestMIDIAccess();
  const listen = (input: MIDIInput) => {
    input.onmidimessage = (event) => {
      const data = event.data;
      if (!data || data.length < 2) return;
      const kind = data[0] & 0xf0;
      if (kind === 0xb0) runtime.setSignal(`midi/cc/${data[1]}`, data[2] / 127);
      else if (kind === 0x90 && data[2] > 0) {
        runtime.setSignal(`midi/note/${data[1]}`, data[2] / 127);
        runtime.setSignal("midi/note", data[1]);
        runtime.setSignal("midi/velocity", data[2] / 127);
      } else if (kind === 0x80 || kind === 0x90) {
        runtime.setSignal(`midi/note/${data[1]}`, 0);
        runtime.setSignal("midi/velocity", 0);
      } else if (kind === 0xe0) runtime.setSignal("midi/bend", ((data[2] << 7) | data[1]) / 8192 - 1);
    };
  };
  for (const input of access.inputs.values()) listen(input);
  access.onstatechange = (event) => {
    const port = event.port;
    if (port && port.type === "input" && port.state === "connected") listen(port as MIDIInput);
  };
  return [...access.inputs.values()].map((input) => input.name ?? "input");
}

interface Source {
  texture: GPUTexture | null;
  update?: () => void;
  stop: () => void;
}

/**
 * Supplies the textures `external` nodes ask for by name:
 *   webcam            the default camera, copied in every frame
 *   a URL or path     an image, loaded once
 * Sources start when a node first names them and stop when none does.
 */
export class ExternalSources {
  private sources = new Map<string, Source>();

  constructor(private runtime: VisualRuntime) {}

  /** Start and stop sources to match what the graph names now. */
  sync(): void {
    const wanted = this.runtime.wantedExternals();
    for (const [name, source] of this.sources) {
      if (wanted.has(name)) continue;
      source.stop();
      this.sources.delete(name);
      this.runtime.setExternalTexture(name, null);
    }
    for (const name of wanted) {
      if (this.sources.has(name)) continue;
      if (name === "webcam") this.sources.set(name, this.webcam(name));
      else if (/^(https?:|data:|blob:|\/|\.\/)/.test(name)) this.sources.set(name, this.image(name));
    }
  }

  /** Copy this frame's video into the textures. Call before `runtime.frame`. */
  update(): void {
    for (const source of this.sources.values()) source.update?.();
  }

  private makeTexture(width: number, height: number): GPUTexture {
    return this.runtime.device.createTexture({
      size: [width, height],
      format: "rgba8unorm",
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
    });
  }

  private webcam(name: string): Source {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    let stream: MediaStream | null = null;
    let stopped = false;
    const source: Source = {
      texture: null,
      update: () => {
        if (video.readyState < 2 || video.videoWidth === 0) return;
        if (!source.texture || source.texture.width !== video.videoWidth || source.texture.height !== video.videoHeight) {
          source.texture?.destroy();
          source.texture = this.makeTexture(video.videoWidth, video.videoHeight);
          this.runtime.setExternalTexture(name, source.texture);
        }
        this.runtime.device.queue.copyExternalImageToTexture({ source: video }, { texture: source.texture }, [video.videoWidth, video.videoHeight]);
      },
      stop: () => {
        stopped = true;
        stream?.getTracks().forEach((track) => track.stop());
        source.texture?.destroy();
      },
    };
    navigator.mediaDevices
      ?.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } } })
      .then((got) => {
        if (stopped) return got.getTracks().forEach((track) => track.stop());
        stream = got;
        video.srcObject = got;
        void video.play();
      })
      .catch((error) => console.warn("webcam:", error));
    return source;
  }

  private image(name: string): Source {
    let stopped = false;
    const source: Source = {
      texture: null,
      stop: () => {
        stopped = true;
        source.texture?.destroy();
      },
    };
    void (async () => {
      try {
        const bitmap = await createImageBitmap(await (await fetch(name)).blob());
        if (stopped) return;
        source.texture = this.makeTexture(bitmap.width, bitmap.height);
        this.runtime.device.queue.copyExternalImageToTexture({ source: bitmap }, { texture: source.texture }, [bitmap.width, bitmap.height]);
        this.runtime.setExternalTexture(name, source.texture);
      } catch (error) {
        console.warn(`image "${name}":`, error);
      }
    })();
    return source;
  }
}

export async function encodePng(rgba: Uint8Array, width: number, height: number): Promise<Uint8Array> {
  const canvas = new OffscreenCanvas(width, height);
  const pixels = new ImageData(width, height);
  pixels.data.set(rgba);
  canvas.getContext("2d")!.putImageData(pixels, 0, 0);
  return new Uint8Array(await (await canvas.convertToBlob({ type: "image/png" })).arrayBuffer());
}

/** Draw an SVG document to a PNG (for layout_picture). */
export async function svgToPng(svg: string, width: number, height: number): Promise<Uint8Array> {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = new OffscreenCanvas(width, height);
    canvas.getContext("2d")!.drawImage(image, 0, 0, width, height);
    return new Uint8Array(await (await canvas.convertToBlob({ type: "image/png" })).arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}
