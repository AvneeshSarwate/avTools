import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { native, win } from '../../../packages/native-webgpu/scripts/pinned.mjs';

export const root = resolve(import.meta.dirname, '../../..');
export const compiler = resolve(root, 'tools/td-native-build');
export const cargoHost = win ? 'x86_64-pc-windows-msvc' : 'aarch64-apple-darwin';
export const rust = readFileSync(resolve(compiler, 'rust-toolchain.toml'), 'utf8').match(/channel\s*=\s*"([^"]+)"/)[1];
export const runtime = resolve(native, win ? 'native/rust-windows' : 'native/rust');
export const dawn = resolve(native, 'upstream/node-webgpu/third_party/dawn');
export const output = resolve(dawn, win ? 'out/avtools-win' : 'out/avtools-v8');
export const probe = resolve(output, win ? 'embedded-probe.exe' : 'embedded-probe');
export const cli = resolve(compiler, win ? 'target/release/avtools-build.exe' : 'target/release/avtools-build');
export const install = process.env.TOUCHDESIGNER_INSTALL || (win ? 'C:\\Program Files\\Derivative\\TouchDesigner' : '/Applications/TouchDesigner.app');
export const samples = resolve(install, win ? 'Samples/CPlusPlus' : 'Contents/Resources/tfs/Samples/CPlusPlus');
export const hasTD = ['CPUMemoryTOP/TOP_CPlusPlusBase.h', 'CHOP/CHOP_CPlusPlusBase.h',
  'CHOP/CPlusPlus_Common.h', 'CPUMemoryTOP/CPlusPlus_Common.h'].every(name => existsSync(resolve(samples, name)));
export const jobs = process.env.AVTOOLS_BUILD_JOBS || (win ? '3' : '6');
export const supported = (win && process.arch === 'x64') || (process.platform === 'darwin' && process.arch === 'arm64');
export const npm = (...args) => execFileSync(process.execPath, [process.env.npm_execpath, ...args], {cwd: root, stdio: 'inherit'});
export const node = (file, ...args) => execFileSync(process.execPath, [file, ...args], {cwd: native, stdio: 'inherit'});

export function capture(file, args, cwd = root) {
  return execFileSync(file, args, {cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
}

export function findVS() {
  if (!win) return;
  if (process.env.vs2026_install) return process.env.vs2026_install;
  const base = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
  try {
    const found = capture(resolve(base, 'Microsoft Visual Studio/Installer/vswhere.exe'),
      ['-latest', '-version', '[18.0,19.0)', '-products', '*', '-requires', 'Microsoft.VisualStudio.Component.VC.Tools.x86.x64', '-property', 'installationPath']);
    if (found) return found;
  } catch { /* Fall back to the standard Build Tools path. */ }
  return resolve(base, 'Microsoft Visual Studio/18/BuildTools');
}
export const vs = findVS();
export const cmake = win ? resolve(vs, 'Common7/IDE/CommonExtensions/Microsoft/CMake/CMake/bin/cmake.exe') : 'cmake';
export const upstream = win ? (process.env.AVTOOLS_UPSTREAM_DIR || 'C:\\src\\td-typescript-deps') : resolve(native, 'upstream');

export function environment() {
  if (!supported) throw Error('Use native Node on an Apple Silicon Mac or x64 Windows.');
  if (!/^[1-9][0-9]*$/.test(jobs)) throw Error('AVTOOLS_BUILD_JOBS must be a positive integer.');
  process.env.RUSTUP_TOOLCHAIN = rust;
  process.env.CARGO_BUILD_JOBS = jobs;
  process.env.AVTOOLS_BUILD_JOBS = jobs;
  process.env.TOUCHDESIGNER_INSTALL = install;
  if (win) {
    process.env.vs2026_install = vs;
    process.env.AVTOOLS_UPSTREAM_DIR = upstream;
    process.env.DEPOT_TOOLS_WIN_TOOLCHAIN = '0';
    process.env.DEPOT_TOOLS_UPDATE = '0';
    process.env.GIT_CONFIG_COUNT = '2';
    process.env.GIT_CONFIG_KEY_0 = 'core.autocrlf';
    process.env.GIT_CONFIG_VALUE_0 = 'false';
    process.env.GIT_CONFIG_KEY_1 = 'core.longpaths';
    process.env.GIT_CONFIG_VALUE_1 = 'true';
  } else {
    process.env.MACOSX_DEPLOYMENT_TARGET = '15.0';
  }
}
