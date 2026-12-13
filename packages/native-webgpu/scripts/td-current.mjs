import {existsSync, readFileSync, readdirSync, rmSync} from 'node:fs';
import {resolve} from 'node:path';

const operators = [['current.txt', 'TDTypeScriptTOP'], ['current-chop.txt', 'TDTypeScriptCHOP']];
const markerValue = path => existsSync(path) ? readFileSync(path, 'utf8').trim() : '';

// Do not package a new operator alongside a legacy or missing sibling.
export function currentPair(root) {
  return operators.every(([marker, name]) => {
    const file = markerValue(resolve(root, marker));
    return file.startsWith(name + '-') && existsSync(resolve(root, file));
  });
}

// Only remove generated builds after a successful install. Loaded Windows DLLs
// may be locked. Leave those for the next build.
export function pruneBuilds(root, referencedCompilers = new Set()) {
  if (!currentPair(root)) return;
  const current = operators.map(([marker]) => markerValue(resolve(root, marker)));
  const generated = /^(?:AvToolsSketch|AvToolsChannels|TDTypeScriptTOP|TDTypeScriptCHOP)-(?:[0-9a-f]{12}|r[0-9]+)\.(?:plugin|dll)$/;
  function remove(path) {
    try { rmSync(path, {recursive: true, force: true}); }
    catch (error) { console.warn('Could not remove previous build', path, error.message); }
  }
  for (const file of readdirSync(root)) {
    if (generated.test(file) && !current.includes(file)) remove(resolve(root, file));
  }
  const compiler = resolve(root, 'native-build');
  const tag = markerValue(resolve(compiler, 'current.txt'));
  if (!/^[0-9a-f]{12}$/.test(tag) || !existsSync(resolve(compiler, tag))) return;
  for (const dir of readdirSync(compiler)) {
    if (/^[0-9a-f]{12}$/.test(dir) && dir !== tag && !referencedCompilers.has(dir)) remove(resolve(compiler, dir));
  }
}
