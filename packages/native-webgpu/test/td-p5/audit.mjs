import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import ts from 'typescript';
process.chdir(resolve(import.meta.dirname, '../..'));
const program = ts.createProgram(['td-types/p5.d.ts', 'td-top-runtime.d.ts'], {
  target: ts.ScriptTarget.ES2022,
  types: [],
  skipLibCheck: true,
});
const checker = program.getTypeChecker();
const src = program.getSourceFile('td-types/p5.d.ts');
const methods = checker
  .getTypeAtLocation(src.statements.find((s) => s.name?.text === 'P5GPU'))
  .getProperties();
const api = new Map(
  methods.map((m) => [
    m.name,
    checker
      .getTypeOfSymbolAtLocation(m, src)
      .getCallSignatures()
      .map((s) => checker.signatureToString(s)),
  ]),
);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const versions = [];
try {
  for (const lib of ['p5-v1', 'p5']) {
    const page = await browser.newPage();
    await page.goto('about:blank');
    await page.addScriptTag({ path: resolve('node_modules', lib, 'lib/p5.min.js') });
    versions.push(
      await page.evaluate(
        () =>
          new Promise((resolve) => {
            new window.p5((p) => {
              p.setup = () => {
                p.createCanvas(10, 10);
                p.noLoop();
                const list = (target) => {
                  const methods = {};
                  for (
                    let proto = target;
                    proto && proto !== Object.prototype;
                    proto = Object.getPrototypeOf(proto)
                  )
                    for (const [name, { value }] of Object.entries(Object.getOwnPropertyDescriptors(proto)))
                      if (!name.startsWith('_') && name !== 'constructor' && typeof value === 'function')
                        methods[name] = value.length;
                  return methods;
                };
                resolve({ p: list(p), image: list(p.createImage(4, 4)) });
              };
            });
          }),
      ),
    );
  }
} finally {
  await browser.close();
}
mkdirSync('build/td-p5-check', { recursive: true });
export const coverage = {};
for (const target of ['p', 'image']) {
  const names = [...new Set(versions.flatMap((v) => Object.keys(v[target])))].sort();
  const covered = names.filter((n) => api.get(n)?.length);
  const absent = names.filter((n) => !covered.includes(n));
  // JS length counts arguments before the first default and ignores rest
  // parameters. Keep discrepancies for review, not as proof of incompatibility.
  const arityReview = covered.filter((n) => {
    const signatures = checker
      .getTypeOfSymbolAtLocation(
        methods.find((m) => m.name === n),
        src,
      )
      .getCallSignatures();
    return versions.some(
      (v) =>
        v[target][n] > 0 &&
        !signatures.some(
          (s) => s.parameters.length >= v[target][n] || s.parameters.at(-1)?.valueDeclaration?.dotDotDotToken,
        ),
    );
  });
  coverage[target] = { covered, absent, arityReview };
  console.log(
    target,
    covered.length,
    'of',
    names.length,
    'names in SDK, review arities:',
    arityReview.join(' '),
  );
}
writeFileSync(
  'build/td-p5-check/audit.json',
  JSON.stringify({ coverage, versions, api: Object.fromEntries(api) }, null, 2),
);
