import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Only watcher tests need a multi-file entry. Keep shipped starters independent.
export function addSharedHelper(root) {
  const folder = resolve(root, 'builtin-examples/CHOP');
  writeFileSync(resolve(folder, 'math.ts'), 'export const scale = (value: number) => value * 2;');
  writeFileSync(resolve(folder, 'channels.ts'), `
    import { scale } from './math.ts';
    export function onCook(host: any) {
      host.outputs.set('value', scale(host.inputs.get('value')));
    }
  `);
}
