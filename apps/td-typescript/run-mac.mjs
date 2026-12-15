// Render current code or verify the actual distribution with --packaged.
import { cli as compiler, output } from './scripts/contributor-env.mjs';
import { native } from '../../packages/native-webgpu/scripts/pinned.mjs';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const root = import.meta.dirname;
const plugins = resolve(root, 'Plugins');
const packaged = process.argv.includes('--packaged');
const cli = packaged ? resolve(plugins, 'avtools-build') : compiler;
const contents = packaged ? resolve(plugins, 'TDTypeScriptTOP.plugin/Contents') : resolve(root, 'build/standalone');
const run = (file, ...args) => execFileSync(file, args, {
  encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'],
}).trim();
const work = resolve(root, 'build');
mkdirSync(work, { recursive: true });
if (!packaged) {
  const { build } = await import('../../packages/native-webgpu/node_modules/esbuild/lib/main.js');
  const mac = resolve(contents, 'MacOS');
  const resources = resolve(contents, 'Resources');
  mkdirSync(mac, { recursive: true });
  mkdirSync(resources, { recursive: true });
  const runtime = resolve(mac, 'libavtools_runtime.dylib');
  cpSync(resolve(output, 'libavtools_runtime.dylib'), runtime);
  run('codesign', '-fs', '-', runtime);
  run('ditto', resolve(native, 'build/syphon-embedded/AVToolsSyphon.framework'), resolve(mac, 'AVToolsSyphon.framework'));
  cpSync(resolve(native, 'dist/fonts'), resolve(resources, 'fonts'), { recursive: true });
  await build({ absWorkingDir: native, entryPoints: ['src/td-runtime.ts'], bundle: true, platform: 'neutral',
    format: 'iife', target: 'es2022', nodePaths: [resolve(native, 'node_modules')], outfile: resolve(resources, 'renderer.js') });
}
const project = mkdtempSync(resolve(work, 'example-'));
const probe = resolve(work, 'probe');
const sdk = run('xcrun', '--show-sdk-path');
run('clang++', '-isysroot', sdk, '-isystem', sdk + '/usr/include/c++/v1',
  '-std=c++17', '-O2', resolve(native, 'test/td-p5/probe.cpp'), '-o', probe);
run(cli, 'init', project);
for (const name of ['layers', 'triangle']) {
  const entry = resolve(project, 'builtin-examples/TOP', name + '.ts');
  const result = JSON.parse(run(cli, 'build-file', entry, 'top'));
  const script = result.changed.find(path => path.endsWith('/sketch.js'));
  assert(script, 'Compiler emitted no sketch for ' + entry);
  run(probe, resolve(contents, 'MacOS/libavtools_runtime.dylib'), resolve(contents, 'Resources'), '3', script);
  const rgba = readFileSync(script + '.rgba');
  assert.equal(rgba.length, 320 * 180 * 4);
  const pixel = (x, y) => rgba.subarray((y * 320 + x) * 4, (y * 320 + x) * 4 + 3);
  assert.notDeepEqual(pixel(160, 90), pixel(0, 0), name + ' has a blank center');
  const ppm = resolve(work, name + '.ppm');
  writeFileSync(ppm, Buffer.concat([Buffer.from('P6\n320 180\n255\n'), rgba.filter((_, i) => i % 4 !== 3)]));
  const png = resolve(work, name + '.png');
  run('sips', '-s', 'format', 'png', ppm, '--out', png);
  console.log('Rendered ' + name + '.ts' + ' to ' + png);
}
rmSync(project, { recursive: true, force: true });
