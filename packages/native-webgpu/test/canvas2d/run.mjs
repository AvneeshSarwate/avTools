import {execFileSync} from 'node:child_process';
import {join, resolve} from 'node:path';
import {build} from 'esbuild';

const root = resolve(import.meta.dirname, '../..');
const dawnOut = join(root, 'upstream/node-webgpu/third_party/dawn/out/avtools-v8');
const output = join(root, 'build/canvas2d');
if (process.platform !== 'darwin' || process.arch !== 'arm64') throw new Error('This probe requires macOS arm64.');
execFileSync('ninja', ['-C', dawnOut, '-j', process.env.AVTOOLS_BUILD_JOBS ?? '6', 'avtools/embedded:canvas2d-probe'], {stdio:'inherit'});
const fixture = join(output, 'texture-paths.js');
await build({ entryPoints: [join(import.meta.dirname, 'texture-paths.js')], outfile: fixture,
  bundle: true, platform: 'neutral', format: 'iife', target: 'es2022',
  nodePaths: [join(root, 'node_modules')] });
execFileSync(join(dawnOut, 'canvas2d-probe'), [fixture],
  { cwd: root, stdio: 'inherit', timeout: 35_000, killSignal: 'SIGKILL' });
if (process.argv.includes('--plugin')) {
  for (const args of [['--chop'], []]) {
    execFileSync(process.execPath, [join(root,'scripts/build-td-plugin.mjs'), ...args], {stdio:'inherit'});
  }
}
