import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { capture, cli, node, probe } from './contributor-env.mjs';
import { native, win, run } from '../../../packages/native-webgpu/scripts/pinned.mjs';

export function test({ cpu }) {
  for (const binary of [probe, cli]) {
    if (!existsSync(binary)) throw Error('Missing ' + binary + '. Run npm run build first.');
  }
  const project = mkdtempSync(resolve(tmpdir(), 'td-typescript-test-'));
  try {
    run(cli, ['init', project]);
    for (const [family, name] of [['TOP', 'background'], ['CHOP', 'channels']]) {
      const path = resolve(project, 'builtin-examples', family, name + '.ts');
      const result = JSON.parse(capture(cli, ['build-file', path, family.toLowerCase()]));
      assert.equal(result.state, 'ready', JSON.stringify(result));
      assert(result.changed.some(file => file.endsWith('sketch.js') && existsSync(file)), 'Missing bundled sketch');
    }
    console.log('Standalone compiler generated TOP and CHOP sketches.');
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
  run(probe, [resolve(native, 'test/embedded-cpu.js')]);
  if (cpu) return;
  run(probe, [resolve(native, 'test/embedded.js')]);
  if (!win) node('test/td-p5/run.mjs', '--quick');
  console.log('Standalone GPU checks passed.');
}
