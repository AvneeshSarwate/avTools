// Native downloads and checkout validation shared by macOS and Windows.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export const native = resolve(import.meta.dirname, '..');
export const pins = JSON.parse(readFileSync(resolve(native, 'native-manifest.json'), 'utf8'));
export const win = process.platform === 'win32';
export const system = name => win ? resolve(process.env.SystemRoot ?? 'C:\\Windows', 'System32', name + '.exe') : name;
export const run = (file, args, cwd = native) => execFileSync(file, args, { cwd, stdio: 'inherit' });
export const sha = bytes => createHash('sha256').update(bytes).digest('hex');

export function writeChanged(path, data) {
  const bytes = Buffer.from(data);
  if (existsSync(path) && readFileSync(path).equals(bytes)) return;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, bytes);
}

export function download(url, path, expected) {
  mkdirSync(dirname(path), { recursive: true });
  const valid = file => existsSync(file) && sha(readFileSync(file)) === expected;
  if (valid(path)) return;
  const part = path + '.part';
  if (!valid(part)) {
    const args = ['--fail', '--location', '--show-error', '--silent', '--retry', '3', '--connect-timeout', '30', '--output', part, url];
    console.log('Downloading ' + url);
    if (existsSync(part)) {
      try { run(system('curl'), ['--continue-at', '-', ...args]); }
      catch { console.log('Retrying with a fresh download'); }
    }
    if (!valid(part)) run(system('curl'), args);
    if (!valid(part)) {
      rmSync(part, { force: true });
      throw Error('SHA-256 mismatch for ' + url + '. Rerun bootstrap to retry.');
    }
  }
  renameSync(part, path);
}

export function prepareLibuv() {
  const base = resolve(native, win ? 'build/libuv-win' : 'build/libuv');
  const name = 'libuv-v' + pins.libuv.version;
  const source = resolve(base, name);
  if (existsSync(resolve(source, 'CMakeLists.txt')) && existsSync(resolve(source, 'include/uv.h'))) return;
  const archive = resolve(base, 'source.tar.gz');
  download('https://dist.libuv.org/dist/v' + pins.libuv.version + '/' + name + '.tar.gz', archive, pins.libuv.sha256);
  const temp = resolve(base, 'extract-partial');
  rmSync(temp, { recursive: true, force: true });
  mkdirSync(temp);
  run(system('tar'), ['-xzf', archive, '-C', temp]);
  if (existsSync(source)) renameSync(source, source + '.incomplete-' + Date.now());
  renameSync(resolve(temp, name), source);
}

export function assertRevision(dir, expected) {
  if (!existsSync(resolve(dir, '.git'))) throw Error('Missing checkout at ' + dir + '. Run npm run bootstrap.');
  const actual = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: dir, encoding: 'utf8' }).trim();
  if (actual !== expected) throw Error('Expected ' + expected + ' at ' + dir + ', found ' + actual + '. Move the stale checkout aside before bootstrapping.');
}

export function verifyCheckout() {
  const node = resolve(native, 'upstream/node-webgpu');
  const dawn = resolve(node, 'third_party/dawn');
  assertRevision(node, pins.nodeWebgpu);
  assertRevision(resolve(node, 'third_party/depot_tools'), pins.depotTools);
  assertRevision(dawn, pins.dawn);
  assertRevision(resolve(dawn, 'third_party/v8/src'), pins.embedding.v8);
  assertRevision(resolve(dawn, 'build'), pins.embedding.chromiumBuild);
  if (!win) assertRevision(resolve(native, 'upstream/syphon'), pins.syphon.revision);
}
