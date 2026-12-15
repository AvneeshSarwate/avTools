import { existsSync, mkdirSync, readFileSync, renameSync, symlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import { cargoHost, compiler, dawn, node, npm, root, runtime, upstream } from './contributor-env.mjs';
import { native, pins, win, run, sha, assertRevision, prepareLibuv, verifyCheckout, writeChanged } from '../../../packages/native-webgpu/scripts/pinned.mjs';
import { patchEmbedding } from '../../../packages/native-webgpu/scripts/patch-embedding.mjs';
import { prepareSkia } from '../../../packages/native-webgpu/scripts/skia.mjs';

function retry(label, fn) {
  for (let attempt = 1; ; attempt++) {
    try { return fn(); } catch (error) {
      if (attempt >= 3) throw error;
      console.warn(label + ' failed. Retrying (' + attempt + '/2).');
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, attempt * 2000);
    }
  }
}

// Clone into a sibling and publish only after checking HEAD. Preserve an
// interrupted temporary checkout for inspection, never reset an existing tree.
function checkout(path, url, revision, tag) {
  if (!existsSync(path)) {
    retry(url, () => {
      const temp = path + '.fetch-' + Date.now();
      if (tag) {
        run('git', ['clone', '--branch', tag, '--depth', '1', url, temp]);
      } else {
        run('git', ['clone', '--no-checkout', url, temp]);
        run('git', ['checkout', '--detach', revision], temp);
      }
      assertRevision(temp, revision);
      renameSync(temp, path);
    });
  }
  assertRevision(path, revision);
}

export function bootstrap() {
  for (const dir of [native, resolve(root, 'tools/td-sketch-build')]) {
    npm('ci', '--prefix', dir, '--no-fund', '--no-audit');
  }
  for (const dir of [compiler, runtime, ...(!win ? [resolve(root, 'apps/deno-notebooks/native/deno_window')] : [])]) {
    run('cargo', ['fetch', '--locked', '--target', cargoHost], dir);
  }
  const link = resolve(native, 'upstream');
  if (!existsSync(link)) {
    mkdirSync(upstream, { recursive: true });
    if (win) symlinkSync(upstream, link, 'junction');
  }
  const nodeGPU = resolve(link, 'node-webgpu');
  checkout(nodeGPU, 'https://github.com/dawn-gpu/node-webgpu.git', pins.nodeWebgpu, pins.nodeWebgpuTag);
  const depot = resolve(nodeGPU, 'third_party/depot_tools');
  if (![depot, dawn].every(dir => existsSync(resolve(dir, '.git')))) {
    retry('Submodules', () => run('git', ['submodule', 'update', '--init', '--depth', '1'], nodeGPU));
  }
  assertRevision(dawn, pins.dawn);
  assertRevision(depot, pins.depotTools);
  if (!win) checkout(resolve(link, 'syphon'), 'https://github.com/Syphon/Syphon-Framework.git', pins.syphon.revision);
  const receipt = resolve(native, 'build/dependencies-' + process.platform + '.txt');
  const signature = sha(JSON.stringify([pins.nodeWebgpu, pins.dawn, pins.depotTools, pins.embedding.v8,
    pins.embedding.chromiumBuild, pins.embedding.clangSHA256, process.platform, process.arch]));
  const complete = [
    'third_party/v8/src/.git', 'build/.git', win ? 'buildtools/win/gn.exe' : 'buildtools/mac/gn',
    win ? 'third_party/llvm-build/Release+Asserts/bin/clang-cl.exe' : 'third_party/llvm-build/Release+Asserts/bin/clang',
  ].every(file => existsSync(resolve(dawn, file)));
  if (process.argv.includes('--sync') || !complete || !existsSync(receipt) || readFileSync(receipt, 'utf8') !== signature) {
    retry('Chromium dependencies', () => node('scripts/embedding.mjs', 'fetch'));
  }
  verifyCheckout();
  writeChanged(receipt, signature);
  patchEmbedding();
  prepareLibuv();
  if (!win) prepareSkia();
  console.log('Pinned dependencies are ready. Run npm run build.');
}
