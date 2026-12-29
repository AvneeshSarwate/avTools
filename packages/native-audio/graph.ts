// The host's graph (oscClapHost/src/spec.rs), and what to tell it when one becomes another.
import { d, i, type OscMessage, s } from "./osc.ts";

export interface HostNode {
  /** A name in the host's library: "plaits", "lxr", "six-sines", "circuit", "fx/<kind>". */
  plugin: string;
  /** Values by id or, for effects, key. What is left out is as the plugin (or `state`) has it. */
  params: Record<string, number>;
  /** The plugin's own state (a .sxsnp). A change of it reloads the plugin. */
  state?: string;
  /** Structured state of an effect: base64 of its encodeData. */
  data?: string;
  options?: Record<string, number>;
  /** False: it is not told the tempo. */
  transport?: boolean;
}
export interface HostEffect extends HostNode {
  id: string;
  bypass?: boolean;
  /** The track that drives its sidechain. */
  sidechain?: string;
}
export interface HostTrackSpec {
  id: string;
  instrument: HostNode;
  fx: HostEffect[];
  /** After the effects; 0 is silent. */
  gain: number;
}
export interface HostGraph {
  tempo: number;
  tracks: HostTrackSpec[];
  /** Its gain is before its effects. */
  master: { gain: number; fx: HostEffect[] };
}
export const emptyGraph = (): HostGraph => ({ tempo: 120, tracks: [], master: { gain: 1, fx: [] } });

const sameOptions = (a: Record<string, number> = {}, b: Record<string, number> = {}) =>
  Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((key) => a[key] === b[key]);

/** The messages that make `a` into `b`, or null if only the whole graph does. */
export function changes(a: HostGraph, b: HostGraph): OscMessage[] | null {
  const out: OscMessage[] = [];
  const node = (path: string, from: HostNode, to: HostNode): boolean => {
    if (from.plugin !== to.plugin || from.state !== to.state || from.data !== to.data ||
      from.transport !== to.transport || !sameOptions(from.options, to.options)) return false;
    if (from.params === to.params) return true;
    for (const key in from.params) if (!(key in to.params)) return false;
    const args = Object.entries(to.params).filter(([key, value]) => from.params[key] !== value)
      .flatMap(([key, value]) => [/^\d+$/.test(key) ? i(Number(key)) : s(key), d(value)]);
    if (args.length) out.push({ address: `${path}/param/set`, args });
    return true;
  };
  const chain = (path: string, from: HostEffect[], to: HostEffect[]): boolean =>
    from.length === to.length && to.every((effect, n) => {
      const before = from[n];
      if (before.id !== effect.id || before.sidechain !== effect.sidechain || !node(`${path}/fx/${effect.id}`, before, effect)) return false;
      if (Boolean(before.bypass) !== Boolean(effect.bypass)) out.push({ address: `${path}/fx/${effect.id}/bypass`, args: [i(effect.bypass ? 1 : 0)] });
      return true;
    });
  if (a.tracks.length !== b.tracks.length) return null;
  for (let n = 0; n < b.tracks.length; n += 1) {
    const [from, to] = [a.tracks[n], b.tracks[n]];
    const path = `/track/${to.id}`;
    if (from.id !== to.id || !node(path, from.instrument, to.instrument) || !chain(path, from.fx, to.fx)) return null;
    if (from.gain !== to.gain) out.push({ address: `${path}/gain`, args: [d(to.gain)] });
  }
  if (!chain("/master", a.master.fx, b.master.fx)) return null;
  if (a.master.gain !== b.master.gain) out.push({ address: "/master/gain", args: [d(b.master.gain)] });
  if (a.tempo !== b.tempo) out.push({ address: "/tempo", args: [d(b.tempo)] });
  return out;
}

export function base64(bytes: Uint8Array): string {
  let binary = "";
  for (let at = 0; at < bytes.length; at += 0x8000) binary += String.fromCharCode(...bytes.subarray(at, at + 0x8000));
  return btoa(binary);
}
