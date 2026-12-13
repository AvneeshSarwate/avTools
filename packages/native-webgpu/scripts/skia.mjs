import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';


const root = resolve(import.meta.dirname, '..');
const dawn = join(root, 'upstream/node-webgpu/third_party/dawn');
const dawnOut = join(dawn, 'out/avtools-v8');
const output = join(root, 'build/canvas2d');
const skia = join(output, 'skia');
const skiaOut = join(skia, 'out/avtools');
const gn = join(dawn, 'buildtools/mac/gn');
const revision = '492996c2267c9e3b4f8739fd32d3fb34fed70b4b';
const archiveSha256 = 'f970d2035b509eea9cd601606fbf9250e67a9f1ac904000a776e313dba48bd2d';
const jobs = process.env.AVTOOLS_BUILD_JOBS ?? '6';

function run(command, args, cwd = root) {
  execFileSync(command, args, { cwd, stdio: 'inherit' });
}

function capture(command, args, cwd = root) {
  return execFileSync(command, args, { cwd, encoding: 'utf8' }).trim();
}

function writeIfChanged(path, contents) {
  if (!existsSync(path) || readFileSync(path, 'utf8') !== contents) writeFileSync(path, contents);
}

export function buildSkia() {
  mkdirSync(output, { recursive: true });
  const stamp = join(skia, '.avtools-revision');
  if (!existsSync(stamp)) {
    const archive = join(output, revision + '.tar.gz');
    const staging = join(output, 'skia-download');
    if (existsSync(skia)) throw new Error('Incomplete Skia checkout at ' + skia);
    rmSync(staging, { recursive: true, force: true });
    mkdirSync(staging, { recursive: true });
    run('curl', ['--fail', '--location', '--retry', '2', '--output', archive,
      'https://codeload.github.com/google/skia/tar.gz/' + revision]);
    const sha = createHash('sha256').update(readFileSync(archive)).digest('hex');
    if (sha !== archiveSha256) throw new Error('Skia archive checksum mismatch: ' + sha);
    run('tar', ['-xzf', archive, '--strip-components=1', '-C', staging]);
    writeFileSync(join(staging, '.avtools-revision'), revision);
    renameSync(staging, skia);
    rmSync(archive);
  }
  if (readFileSync(stamp, 'utf8') !== revision) throw new Error('Unexpected Skia revision in ' + skia);

  // Graphite compiles against avTools' generated Dawn headers. Its WebGPU
  // symbols resolve to the same Dawn implementation the embedded JS uses.
  writeIfChanged(join(skia, 'third_party/dawn/BUILD.gn'), `
config("avtools_dawn") {
  include_dirs = [ ${JSON.stringify(join(dawn, 'include'))}, ${JSON.stringify(join(dawnOut, 'gen/include'))} ]
}
group("dawn") {
  public_configs = [ ":avtools_dawn" ]
}
group("tint") {}
`);

  const compiler = join(dawn, 'third_party/llvm-build/Release+Asserts/bin');
  const cxx = [
    '-nostdinc++',
    '-isystem' + join(dawn, 'buildtools/third_party/libc++'),
    '-isystem' + join(dawn, 'third_party/libc++/src/include'),
    '-isystem' + join(dawn, 'third_party/libc++abi/src/include'),
    '-D_LIBCPP_DISABLE_VISIBILITY_ANNOTATIONS',
    '-D_LIBCXXABI_DISABLE_VISIBILITY_ANNOTATIONS',
    '-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_EXTENSIVE',
    '-D_LIBCPP_INSTRUMENTED_WITH_ASAN=0',
  ];
  const disabled = [
    'enable_ganesh', 'enable_pdf', 'enable_skottie', 'enable_svg', 'enable_tools',
    'use_expat', 'use_harfbuzz', 'use_icu', 'use_gl', 'use_libjpeg_turbo_decode',
    'use_libjpeg_turbo_encode', 'use_libpng_decode', 'use_libpng_encode', 'use_libwebp_decode',
    'use_libwebp_encode', 'use_partition_alloc', 'use_perfetto', 'use_piex', 'use_wuffs', 'use_zlib',
  ];
  mkdirSync(skiaOut, { recursive: true });
  writeIfChanged(join(skiaOut, 'args.gn'), [
    'is_official_build = true',
    'target_cpu = "arm64"',
    'cc = ' + JSON.stringify(join(compiler, 'clang')),
    'cxx = ' + JSON.stringify(join(compiler, 'clang++')),
    'ar = ' + JSON.stringify(join(compiler, 'llvm-ar')),
    'xcode_sysroot = ' + JSON.stringify(capture('xcrun', ['--show-sdk-path'])),
    'extra_cflags_cc = ' + JSON.stringify(cxx),
    'skia_enable_graphite = true',
    'skia_use_dawn = true',
    ...disabled.map(flag => 'skia_' + flag + ' = false'),
    '',
  ].join('\n'));
  run(gn, ['gen', skiaOut, '--fail-on-unused-args'], skia);
  run('ninja', ['-C', skiaOut, '-j', jobs, 'skia']);
}
