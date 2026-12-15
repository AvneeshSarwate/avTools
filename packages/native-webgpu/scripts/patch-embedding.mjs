// Replay the overlapping series against pristine blobs in a scratch directory.
// Accept previous stages on disk, including interrupted per-file updates.
// Never replace an unexpected local edit in a developer's native checkout.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { assertRevision, native, pins, sha, win, writeChanged } from './pinned.mjs';

function applySeries(directory, revision, names) {
  assertRevision(directory, revision);
  const patches = names.map(name => readFileSync(resolve(native, 'patches', name), 'utf8').replaceAll('\r\n', '\n'));
  const files = new Set(patches.flatMap(patch => [...patch.matchAll(/^\+\+\+ b\/([^\t\n]+)/gm)].map(match => match[1])));
  const temp = mkdtempSync(resolve(tmpdir(), 'td-patches-'));
  const known = new Map([...files].map(file => [file, new Set()]));
  const fingerprint = path => existsSync(path) ? sha(readFileSync(path)) : null;
  try {
    const existing = new Set(execFileSync('git', ['ls-tree', '-r', '--name-only', 'HEAD', '--', ...files],
      { cwd: directory, encoding: 'utf8' }).trim().split('\n'));
    for (const file of files) {
      if (!existing.has(file)) continue;
      const path = resolve(temp, file);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, execFileSync('git', ['show', 'HEAD:' + file], { cwd: directory }));
    }
    for (const patch of patches) {
      for (const file of files) known.get(file).add(fingerprint(resolve(temp, file)));
      execFileSync('git', ['apply', '--whitespace=nowarn', '--no-index', '-'], { cwd: temp, input: patch });
    }
    for (const file of files) {
      const path = resolve(directory, file);
      const current = fingerprint(path);
      if (!known.get(file).has(current) && current !== fingerprint(resolve(temp, file))) {
        throw Error('Unrecognized local change at ' + path + '. Preserve that edit and restore the pinned file before retrying.');
      }
    }
    for (const file of files) writeChanged(resolve(directory, file), readFileSync(resolve(temp, file)));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

export function patchEmbedding() {
  const dawn = resolve(native, 'upstream/node-webgpu/third_party/dawn');
  applySeries(dawn, pins.dawn, [...pins.patches, ...pins.embedding.patches.filter(name =>
    name !== 'embedding-clt-sdk.patch' && (win || !name.startsWith('0007-')))]);
  if (!win) {
    applySeries(resolve(dawn, 'build'), pins.embedding.chromiumBuild, ['embedding-clt-sdk.patch']);
    applySeries(resolve(native, 'upstream/syphon'), pins.syphon.revision, pins.syphon.patches);
  }
}
