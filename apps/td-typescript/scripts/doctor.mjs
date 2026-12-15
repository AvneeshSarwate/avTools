import { existsSync, readdirSync, statfsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { root, cargoHost, rust, supported, cmake, vs, upstream, hasTD, samples, capture, output, jobs } from './contributor-env.mjs';
import { win, system } from '../../../packages/native-webgpu/scripts/pinned.mjs';

export function doctor({ plugins = false } = {}) {
  let errors = 0;
  function check(label, probe, fix, optional = false) {
    try {
      const value = probe();
      if (!value) throw Error('missing');
      console.log('OK   ' + label + '  ' + value);
    } catch (error) {
      console.log((optional ? 'NOTE ' : 'FAIL ') + label + '  ' + (error.stderr || error.message).split('\n')[0] + '\n     ' + fix);
      if (!optional) errors++;
    }
  }
  function atLeast(value, major, minor = 0) {
    const [, a, b] = value.match(/(\d+)\.(\d+)/) ?? [];
    if (+a > major || (+a === major && +b >= minor)) return value.split('\n')[0];
    throw Error('found ' + value.split('\n')[0] + ', need ' + major + '.' + minor + '+');
  }
  check('Platform', () => supported && process.platform + '-' + process.arch, 'Use macOS arm64 or Windows x64 with matching Node architecture.');
  check('Node', () => process.versions.node.startsWith('22.') && atLeast(process.versions.node, 22, 20), 'Install Node 22.20 or a later 22.x release.');
  check('npm', () => atLeast(capture(process.execPath, [process.env.npm_execpath, '--version']), 10), 'Use the npm shipped with Node 22.');
  check('Git', () => atLeast(capture('git', ['--version']), 2, 30), 'Install a recent Git and add it to PATH.');
  check('Python', () => atLeast(capture(win ? 'python' : 'python3', ['--version']), 3, 10), 'Install Python 3.10+ and add it to PATH.');
  check('CMake', () => atLeast(capture(cmake, ['--version']), win ? 4 : 3, win ? 2 : 22),
    win ? 'Add C++ CMake tools for Windows to the VS 2026 installation.' : 'Run brew install cmake.');
  check('curl', () => atLeast(capture(system('curl'), ['--version']), 7), 'Install curl or restore the system curl.');
  check('tar', () => capture(system('tar'), ['--version']).split('\n')[0], 'Restore the system tar executable.');
  check('rustup', () => capture('rustup', ['--version']), 'Install rustup from rustup.rs.');
  check('Rust', () => {
    const version = capture('rustup', ['run', rust, 'rustc', '-vV']);
    if (!version.includes('host: ' + cargoHost)) throw Error('wrong target host');
    return capture('rustup', ['run', rust, 'cargo', '--version']) + ' ' + cargoHost;
  }, 'Run rustup toolchain install ' + rust + '-' + cargoHost + ' --profile minimal.');
  check('Cargo outputs', () => !process.env.CARGO_TARGET_DIR && 'local targets',
    'Unset CARGO_TARGET_DIR so native linkers can find the generated libraries.');
  if (win) {
    check('Visual Studio', () => {
      const tools = resolve(vs, 'VC/Tools/MSVC');
      return readdirSync(tools).some(name => existsSync(resolve(tools, name, 'bin/Hostx64/x64/cl.exe'))) && vs;
    }, 'Install VS 2026 Desktop development with C++. Set vs2026_install to its installation directory.');
    check('Windows SDK', () => {
      const kits = process.env.WindowsSdkDir || resolve(process.env['ProgramFiles(x86)'], 'Windows Kits/10');
      return readdirSync(resolve(kits, 'Include')).find(v => /^10\.0\.28000\./.test(v) &&
        existsSync(resolve(kits, 'Include', v, 'um/Windows.h')) && existsSync(resolve(kits, 'Lib', v, 'um/x64/kernel32.lib')));
    }, 'Install Windows SDK 10.0.28000.x from Visual Studio Installer.');
    check('Checkout paths', () => !/\s/.test(upstream + root) && upstream.length <= 48 && upstream,
      'Use a short checkout path and set AVTOOLS_UPSTREAM_DIR to a short, space-free path on NTFS.');
  } else {
    check('Apple Clang', () => atLeast(capture('xcrun', ['clang++', '--version']), 16), 'Run xcode-select --install or update Command Line Tools.');
    check('macOS SDK', () => atLeast(capture('xcrun', ['--show-sdk-version']), 15), 'Select Command Line Tools with the macOS 15 SDK or newer.');
    check('Ninja', () => atLeast(capture('ninja', ['--version']), 1, 10), 'Run brew install ninja.');
    for (const name of ['codesign', 'ditto', 'sips']) check(name, () => capture('xcrun', ['--find', name]), 'Install Apple Command Line Tools.');
  }
  check('Build jobs', () => /^[1-9]\d*$/.test(jobs) && jobs, 'Set AVTOOLS_BUILD_JOBS to a positive integer.');
  for (const dir of new Set([root, ...(win ? [upstream] : [])])) {
    check('Disk space', () => {
      let path = dir;
      while (!existsSync(path)) {
        if (dirname(path) === path) throw Error('drive missing');
        path = dirname(path);
      }
      const info = statfsSync(path);
      const gib = Math.floor(info.bavail * info.bsize / 2 ** 30);
      const recommended = existsSync(resolve(output, '.ninja_log')) ? 8 : win ? 55 : 35;
      if (gib < recommended) throw Error(gib + ' GiB free, recommended ' + recommended + ' GiB at ' + path);
      return gib + ' GiB free at ' + path;
    }, 'Allow additional space before starting a full clean compile.', true);
  }
  check('TouchDesigner headers', () => hasTD && samples,
    'Standalone build works without TD. For plugins install TouchDesigner and set TOUCHDESIGNER_INSTALL to the application root.', !plugins);
  if (errors) throw Error('Resolve ' + errors + ' missing prerequisites above and rerun npm run doctor.');
}
