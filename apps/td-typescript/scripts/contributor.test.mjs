import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { copyExamples, examples } from '../../../packages/native-webgpu/scripts/td-examples.mjs';
import { root } from './contributor-env.mjs';
import { download, sha, writeChanged } from '../../../packages/native-webgpu/scripts/pinned.mjs';

function files(t) {
  const dir = mkdtempSync(resolve(tmpdir(), 'td-bootstrap-test-'));
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  return [resolve(dir, 'source'), resolve(dir, 'target')];
}

test('unchanged generated assets retain their timestamp', t => {
  const [, path] = files(t);
  writeChanged(path, 'one');
  const time = statSync(path, { bigint: true }).mtimeNs;
  writeChanged(path, Buffer.from('one'));
  assert.equal(statSync(path, { bigint: true }).mtimeNs, time);
  writeChanged(path, 'two');
  assert.equal(readFileSync(path, 'utf8'), 'two');
});

test('resume a partial archive and skip a verified local file', t => {
  const [source, target] = files(t);
  const body = 'native dependency';
  writeFileSync(source, body);
  writeFileSync(target + '.part', body.slice(0, 4));
  download(pathToFileURL(source).href, target, sha(body));
  assert.equal(readFileSync(target, 'utf8'), body);
  assert.equal(existsSync(target + '.part'), false);
  rmSync(source);
  download(pathToFileURL(source).href, target, sha(body));
});

test('reject corrupt archives before promoting them', t => {
  const [source, target] = files(t);
  writeFileSync(source, 'bad bytes');
  assert.throws(() => download(pathToFileURL(source).href, target, sha('good bytes')), /SHA-256/);
  assert.equal(existsSync(target), false);
  assert.equal(existsSync(target + '.part'), false);
});

test('release examples come only from the maintained operator fixtures', t => {
  const dir = mkdtempSync(resolve(tmpdir(), 'td-release-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const example of examples) {
    assert.ok(example.source.startsWith('packages/native-webgpu/native/td/'), example.source);
    assert.ok(example.include.some(file => file.endsWith('.toe')), example.name);
  }
  copyExamples(root, dir);
  for (const example of examples) {
    for (const file of example.include) {
      assert.ok(statSync(resolve(dir, 'Examples', example.name, file)).isFile());
    }
  }
});
