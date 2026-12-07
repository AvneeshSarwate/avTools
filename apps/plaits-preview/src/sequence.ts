import { clipLabel, type PreviewDoc } from "./model";

export interface SequenceLine {
  row: number;
  instanceId: string;
  clipId: string;
  name: string;
  repeats: number;
  transpose: number;
}

export function compileSequence(doc: PreviewDoc) {
  const names = new Map<string, { instanceId: string; clipId: string }[]>();
  for (const instance of doc.instances) {
    instance.clips.forEach((clip, row) => {
      if (!clip) return;
      const name = clipLabel(clip, row);
      const matches = names.get(name) ?? [];
      matches.push({ instanceId: instance.id, clipId: clip.id });
      names.set(name, matches);
    });
  }
  const errors: { column: number; row: number; message: string }[] = [];
  const columns = doc.sequence.map((text, column) => {
    const lines: SequenceLine[] = [];
    text.split("\n").forEach((source, row) => {
      if (!source.trim()) return;
      const fail = (message: string) => { errors.push({ column, row, message }); };
      const parts = /^(?:"([^"]+)"|([^"\s]+))(?:\s+(.*))?$/.exec(source.trim());
      if (!parts) return fail("Use quotes around a clip name with spaces.");
      const name = parts[1] ?? parts[2];
      const matches = names.get(name);
      if (!matches) return fail(`Unknown clip “${name}”.`);
      if (matches.length !== 1) return fail(`Multiple clips named “${name}”. Rename one in the grid.`);
      let repeats: number | undefined;
      let transpose: number | undefined;
      for (const token of parts[3]?.split(/\s+/) ?? []) {
        const value = Number(token.slice(2));
        if (!Number.isSafeInteger(value)) return fail(`Invalid modifier “${token}”.`);
        if (/^x_\d+$/.test(token) && value > 0 && repeats === undefined) repeats = value;
        else if (/^t_[+-]?\d+$/.test(token) && transpose === undefined) transpose = value;
        else return fail(`Invalid modifier “${token}”. Use x_2 or t_-1.`);
      }
      lines.push({ ...matches[0], name, row, repeats: repeats ?? 1, transpose: transpose ?? 0 });
    });
    return lines;
  });
  return { columns, errors };
}
