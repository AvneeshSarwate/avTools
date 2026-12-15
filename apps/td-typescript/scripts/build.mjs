import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { root, compiler, hasTD, node, jobs, output } from './contributor-env.mjs';
import { native, win, run, sha, verifyCheckout, writeChanged } from '../../../packages/native-webgpu/scripts/pinned.mjs';

function prepareCompiler() {
  node('node_modules/typescript/bin/tsc', '-p', 'tsconfig.build.json');
  node(resolve(compiler, 'scripts/prepare-assets.mjs'));
  run('cargo', ['build', '--locked', '--release', '-j', jobs], compiler);
  node(resolve(compiler, 'scripts/package.mjs'));
}

function buildSyphon() {
  const source = resolve(native, 'upstream/syphon');
  const dir = resolve(native, 'build/syphon-embedded');
  const receipt = resolve(dir, 'input.sha256');
  const paths = readdirSync(source).filter(name => /\.(h|m|metal|pch)$/.test(name)).sort().map(name => resolve(source, name));
  paths.push(resolve(native, 'scripts/syphon.mjs'));
  const signature = sha(paths.map(path => sha(readFileSync(path))).join(''));
  if (!existsSync(receipt) || readFileSync(receipt, 'utf8') !== signature ||
      !['AVToolsSyphon.framework/AVToolsSyphon', 'AvToolsSyphonPrefix.h', 'include/Syphon/Syphon.h'].every(file => existsSync(resolve(dir, file)))) {
    node('scripts/syphon.mjs', '--embedded');
    writeChanged(receipt, signature);
  }
}

export function build({ standalone, plugins, only }) {
  verifyCheckout();
  if (!existsSync(resolve(native, 'node_modules/typescript/bin/tsc'))) throw Error('Run npm run bootstrap first.');
  const packageOperators = !standalone && hasTD;
  if (plugins && !packageOperators) throw Error('Missing TOP/CHOP headers. Run npm run doctor -- --plugins for details.');
  mkdirSync(resolve(native, 'build'), { recursive: true });
  cpSync(resolve(root, 'apps/deno-notebooks/assets/fonts'), resolve(native, 'dist/fonts'), { recursive: true });
  if (!only) prepareCompiler();
  if (only !== 'plugins') {
    if (!win) buildSyphon();
    if (!packageOperators) process.env.TD_STANDALONE = '1';
    node('scripts/embedding.mjs');
    if (!win) node('scripts/notices.mjs');
  }
  if (packageOperators && only !== 'runtime') {
    // Package once, only after both the TOP and CHOP builds succeed.
    process.env.TD_DEFER_PACKAGE = '1';
    node('scripts/build-td-plugin.mjs');
    node('scripts/build-td-plugin.mjs', '--chop');
    node('scripts/package-td.mjs');
  } else {
    console.log('Standalone binaries built in ' + output + '. Skipped TD plugin packaging.');
  }
}
