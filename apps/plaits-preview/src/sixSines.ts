// Six Sines patches in the document. A patch is a native preset (.sxsnp XML,
// ~90 KB, kept only once loaded as a whole: a factory preset, an import, a
// wavetable or name edit) plus the parameters changed since, by id. So knob
// edits and their undo steps stay small, and the engine and editor load the
// preset itself, which carries what values cannot (wavetables, macro names).
import initPreset from "../../../packages/six-sines/ui/init.sxsnp?raw";

export { initPreset };

const parsed = new Map<string, Record<string, number>>();

/** A preset's parameter values by id (as written in it; cached per preset text). */
export function presetValues(preset: string | undefined): Record<string, number> {
  const xml = preset ?? initPreset;
  let values = parsed.get(xml);
  if (!values) {
    values = {};
    for (const match of xml.matchAll(/<p id="(\d+)" v="([^"]*)"/g)) values[match[1]] = Number(match[2]);
    parsed.set(xml, values);
    if (parsed.size > 32) parsed.delete(parsed.keys().next().value!);
  }
  return values;
}

/** The engine stores 32-bit floats, so compare at that precision. */
const same = (a: number | undefined, b: number | undefined) =>
  a !== undefined && b !== undefined && Math.fround(a) === Math.fround(b);

/** The full values an editor shows, as changes to `preset`. */
export function changesFrom(preset: string | undefined, full: Record<string, number>): Record<string, number> {
  const base = presetValues(preset);
  const changes: Record<string, number> = {};
  for (const [id, value] of Object.entries(full)) if (!same(base[id], value)) changes[id] = value;
  return changes;
}

/** The value a parameter has in a patch: its change, else the preset's. */
export const valueIn = (preset: string | undefined, changes: Readonly<Record<string, number>>, id: string) =>
  changes[id] ?? presetValues(preset)[id];

/** Whether two value maps agree (at float precision) on every id either has. */
export function sameValues(a: Readonly<Record<string, number>>, b: Readonly<Record<string, number>>): boolean {
  for (const id in a) if (!same(a[id], b[id])) return false;
  for (const id in b) if (!(id in a)) return false;
  return true;
}

/** The preset's name attribute. */
export function presetName(preset: string): string | undefined {
  const name = /<patch\b[^>]*\bname="([^"]*)"/.exec(preset)?.[1];
  return name?.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}
