// Just enough OSC for the CLAP host: its packets, and its answers.
export type OscArg = { i: number } | { d: number } | { s: string } | { b: Uint8Array };
export interface OscMessage {
  address: string;
  args: OscArg[];
}
export const i = (value: number): OscArg => ({ i: value });
export const d = (value: number): OscArg => ({ d: value });
export const s = (value: string): OscArg => ({ s: value });
export const b = (value: Uint8Array): OscArg => ({ b: value });

const text = new TextEncoder();
const pad = (n: number) => (n + 3) & ~3;

function encodeMessage({ address, args }: OscMessage): Uint8Array {
  const name = text.encode(address);
  const tags = "," + args.map((arg) => Object.keys(arg)[0]).join("");
  const parts = args.map((arg) => ("s" in arg ? text.encode(arg.s) : "b" in arg ? arg.b : null));
  let size = pad(name.length + 1) + pad(tags.length + 1);
  args.forEach((arg, n) => (size += "i" in arg ? 4 : "d" in arg ? 8 : "s" in arg ? pad(parts[n]!.length + 1) : 4 + pad(parts[n]!.length)));
  const out = new Uint8Array(size);
  const view = new DataView(out.buffer);
  out.set(name);
  let at = pad(name.length + 1);
  out.set(text.encode(tags), at);
  at += pad(tags.length + 1);
  args.forEach((arg, n) => {
    if ("i" in arg) {
      view.setInt32(at, arg.i);
      at += 4;
    } else if ("d" in arg) {
      view.setFloat64(at, arg.d);
      at += 8;
    } else if ("s" in arg) {
      out.set(parts[n]!, at);
      at += pad(parts[n]!.length + 1);
    } else {
      view.setInt32(at, arg.b.length);
      out.set(arg.b, at + 4);
      at += 4 + pad(arg.b.length);
    }
  });
  return out;
}

/** One message as it is; several as a bundle, which the host takes in order without anything between. */
export function encode(messages: readonly OscMessage[]): Uint8Array<ArrayBuffer> {
  const encoded = messages.map(encodeMessage);
  if (encoded.length === 1) return encoded[0] as Uint8Array<ArrayBuffer>;
  const out = new Uint8Array(16 + encoded.reduce((sum, m) => sum + 4 + m.length, 0));
  const view = new DataView(out.buffer);
  out.set(text.encode("#bundle"));
  view.setUint32(12, 1); // immediately
  let at = 16;
  for (const message of encoded) {
    view.setInt32(at, message.length);
    out.set(message, at + 4);
    at += 4 + message.length;
  }
  return out;
}

/** One message (the host answers with no bundles). */
export function decode(buffer: ArrayBuffer): { address: string; args: (number | string)[] } {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  let at = 0;
  const string = () => {
    const end = bytes.indexOf(0, at);
    const value = new TextDecoder().decode(bytes.subarray(at, end));
    at = pad(end + 1);
    return value;
  };
  const address = string();
  const args: (number | string)[] = [];
  for (const tag of string().slice(1)) {
    if (tag === "i") args.push(view.getInt32(at)), (at += 4);
    else if (tag === "f") args.push(view.getFloat32(at)), (at += 4);
    else if (tag === "d") args.push(view.getFloat64(at)), (at += 8);
    else if (tag === "s") args.push(string());
    else throw new Error(`OSC type "${tag}" is not expected here`);
  }
  return { address, args };
}
