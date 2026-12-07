/// <reference types="@webgpu/types" />
// A growable, CPU-mirrored instance buffer of capsules (TypeGPU). Writers
// append, or truncate and rewrite the end; flush() uploads only the range
// touched since the last flush (one buffer.write of that byte range, which is
// a queue.writeBuffer). Capacity doubles when exceeded, which re-creates the
// GPU buffer and re-uploads everything once (amortised).
//
// The GPU buffer is made lazily on the first flush, so a buffer that is only
// ever a CPU-side copy (a finished stroke's own capsules) never allocates one.
import { d, tgpu, type TgpuRoot } from "typegpu";

// Per capsule (CSS px; a radius < 0 marks "none"):
//   P (x, y, r): the previous capsule's start | A | B: this capsule | N: the
//   next capsule's end | colour at A (rgb) | colour at B (rgb)
// Packed (unstruct, float32x3: 12 bytes each, 72 per capsule), not WGSL
// struct layout, which would pad every vec3 to 16.
export const Capsule = d.unstruct({
  capP: d.float32x3,
  capA: d.float32x3,
  capB: d.float32x3,
  capN: d.float32x3,
  colA: d.float32x3,
  colB: d.float32x3,
});
export const ISTRIDE = 18; // floats per capsule

/** One capsule per instance; the vertex shader takes the quad corner from the vertex index (0..3). */
export const capsuleLayout = tgpu.vertexLayout(d.disarrayOf(Capsule), "instance");

const createGpuBuffer = (root: TgpuRoot, capacity: number) =>
  root.createBuffer(d.disarrayOf(Capsule, capacity)).$usage("vertex");
export type CapsuleGpuBuffer = ReturnType<typeof createGpuBuffer>;

export class CapsuleBuffer {
  data: Float32Array;
  count = 0;
  private gpu: CapsuleGpuBuffer | null = null; // sized to data
  private dirtyFrom = Infinity; // lowest capsule written since the last flush

  constructor(capacity = 1024) {
    this.data = new Float32Array(capacity * ISTRIDE);
  }

  /** Make room for `n` more capsules past the current count. */
  reserve(n: number) {
    const need = (this.count + n) * ISTRIDE;
    if (need <= this.data.length) return;
    const next = new Float32Array(Math.max(need, this.data.length * 2));
    next.set(this.data.subarray(0, this.count * ISTRIDE));
    this.data = next;
    this.release(); // the next flush makes a bigger one and uploads it whole
  }

  mark(from: number) {
    if (from < this.dirtyFrom) this.dirtyFrom = from;
  }

  clear() {
    this.count = 0;
    this.mark(0);
  }

  /** Append another buffer's capsules (a finished stroke joining the shared buffer). */
  append(src: CapsuleBuffer) {
    this.reserve(src.count);
    this.mark(this.count);
    this.data.set(src.data.subarray(0, src.count * ISTRIDE), this.count * ISTRIDE);
    this.count += src.count;
  }

  /** Upload what changed; returns the GPU buffer to draw `count` instances from. */
  flush(root: TgpuRoot): CapsuleGpuBuffer {
    if (!this.gpu) {
      this.gpu = createGpuBuffer(root, this.data.length / ISTRIDE);
      this.dirtyFrom = 0;
    }
    if (this.dirtyFrom < this.count) {
      const from = this.dirtyFrom * ISTRIDE, to = this.count * ISTRIDE;
      // A typed array is copied verbatim (TypeGPU's raw-bytes path; its types
      // only name ArrayBuffer): the slice lands at startOffset.
      const bytes = this.data.subarray(from, to) as unknown as ArrayBuffer;
      this.gpu.write(bytes, { startOffset: from * 4, endOffset: to * 4 });
    }
    this.dirtyFrom = Infinity;
    return this.gpu;
  }

  /** Free the GPU buffer (the CPU copy stays; a later flush makes a new one). Call between frames. */
  release() {
    this.gpu?.destroy();
    this.gpu = null;
  }
}
