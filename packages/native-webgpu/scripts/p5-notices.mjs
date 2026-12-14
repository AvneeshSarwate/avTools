import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

// Include the exact unbundled p5 math modules alongside the renderer.
export function p5Notices(root) {
  const dir = resolve(root, 'node_modules/p5');
  const read = (name) => readFileSync(resolve(dir, name), 'utf8');
  const { version } = JSON.parse(read('package.json'));
  const files = [
    'license.txt',
    'dist/math/Matrices/Matrix.js',
    'dist/math/Matrices/MatrixInterface.js',
    ...readdirSync(resolve(dir, 'dist/utilities'))
      .filter((n) => n.endsWith('.js'))
      .map((n) => 'dist/utilities/' + n),
    ...readdirSync(resolve(dir, 'dist'))
      .filter((name) => /^constants-.*\.js$/.test(name))
      .map((name) => 'dist/' + name),
    ...readdirSync(resolve(dir, 'dist/math'))
      .filter((name) => name.endsWith('.js'))
      .map((name) => 'dist/math/' + name),
  ];
  return (
    'p5.js ' +
    version +
    ' https://github.com/processing/p5.js\n' +
    files.map((name) => '\n--- ' + name + ' ---\n' + read(name)).join('\n')
  );
}
