import { chromium } from 'playwright';
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { existsSync, readFileSync, writeFileSync, mkdirSync, cpSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';

const root = resolve(import.meta.dirname, '../..');
process.chdir(root);
const dir = resolve('build/td-p5-check');
const resources = join(dir, 'Resources');
const runtime = join(dir, 'libavtools_runtime.dylib');
const probe = join(dir, 'probe');
const run = (cmd, args) =>
  execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8', timeout: 60000 }).trim();
mkdirSync(resources, { recursive: true });
// Avoid rebuilding the host and signing a large unchanged dylib on each JS edit.
const newer = (target, ...inputs) =>
  !existsSync(target) || inputs.some((input) => statSync(input).mtimeMs > statSync(target).mtimeMs);
if (newer(probe, 'test/td-p5/probe.cpp', 'native/embedded/Bridge.h')) {
  const sdk = run('xcrun', ['--show-sdk-path']);
  run('clang++', [
    '-isysroot',
    sdk,
    '-isystem',
    sdk + '/usr/include/c++/v1',
    '-std=c++17',
    '-O2',
    'test/td-p5/probe.cpp',
    '-o',
    probe,
  ]);
}
run('ditto', ['build/syphon-embedded/AVToolsSyphon.framework', join(dir, 'AVToolsSyphon.framework')]);
const compiled = 'upstream/node-webgpu/third_party/dawn/out/avtools-v8/libavtools_runtime.dylib';
if (newer(runtime, compiled)) {
  cpSync(compiled, runtime);
  run('codesign', ['-fs', '-', runtime]);
}
cpSync('dist/fonts', join(resources, 'fonts'), { recursive: true });
await build({
  entryPoints: ['src/td-runtime.ts'],
  nodePaths: [resolve('node_modules')],
  bundle: true,
  platform: 'neutral',
  target: 'es2022',
  outfile: join(resources, 'renderer.js'),
});
function native(name, body, frames = 3, base = resources) {
  const file = join(dir, name + '.js');
  writeFileSync(file, body);
  const ms = Number(run(probe, [runtime, base, String(frames), file]));
  return { ms, pixels: readFileSync(file + '.rgba') };
}
if (process.argv.includes('--inputs')) {
  process.env.AV_TEST_INPUT_REUSE = '1';
  native('inputs', 'function draw(p){p.background(42)}', 2);
  console.log('TOP image upload, reuse, replacement and removal passed');
  process.exit(0);
}
if (process.argv.includes('--gc')) {
  native('gc',readFileSync('test/td-p5/gc.js','utf8'),120);
  console.log('Dropped layers, canvas contexts, patterns and GPU handles collected');
  process.exit(0);
}
if (process.argv.includes('--audit')) {
  const { coverage } = await import('./audit.mjs');
  native(
    'api',
    `function draw(p){
    const missing=${JSON.stringify(coverage.p.covered)}.filter(name=>typeof p[name]!=='function');
    const img=p.createImage(1,1);
    missing.push(...${JSON.stringify(coverage.image.covered)}.filter(name=>typeof img[name]!=='function'));
    img.remove();
    if(missing.length)throw Error('Missing runtime methods '+missing.join(', '));
    p.background(0);
  }`,
    1,
  );
  console.log('All matching SDK method names exist in V8');
  process.exit(0);
}
if (process.argv.includes('--stress')) {
  const scripts = Array.from({ length: 6 }, (_, i) => {
    const file = join(dir, 'reload' + i + '.js');
    writeFileSync(file, readFileSync('test/td-p5/stress.js', 'utf8') + '\n// generation ' + i);
    return file;
  });
  run(probe, [runtime, resources, '20', ...scripts]);
  console.log('6 generations, 120 layer resize, copy, remove and pixel checks passed');
  process.exit(0);
}
if (!process.argv.includes('--bench-only')) {
  const three = await build({
    entryPoints: ['test/td-p5/three.js'],
    bundle: true,
    write: false,
    format: 'iife',
    globalName: 'threeSketch',
    platform: 'neutral',
    target: 'es2022',
  });
  const bundled = three.outputFiles[0].text + '\nconst {setup,draw}=threeSketch;';
  for (const frames of [3, 1]) {
    const result = native('three', bundled, frames);
    const pixel = (x, y) => Array.from(result.pixels.subarray((320 * y + x) * 4, (320 * y + x) * 4 + 4));
    assert.deepEqual(pixel(120, 30), frames === 1 ? [255, 0, 0, 255] : [0, 255, 0, 255]);
    assert.deepEqual(pixel(120, 160), [0, 0, 255, 255]);
  }
  console.log('Three.js CanvasTexture: batch and mixed frames passed');
}
if (process.argv.includes('--three-only')) process.exit(0);
if (!process.argv.includes('--bench-only')) {
  // A single opaque red pixel, used by the local file decoding check.
  writeFileSync(
    join(resources, 'sample.png'),
    Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4AWL6z8DwHwAAAP//A3ONEwAAAAZJREFUAwAFCgIByRpMngAAAABJRU5ErkJggg==',
      'base64',
    ),
  );
  native('native', readFileSync('test/td-p5/native.js', 'utf8'));
  console.log('Fonts, images, asynchronous draw, pixels, device limits and texture copies passed');
}
if (process.argv.includes('--quick')) process.exit(0);
if (!process.argv.includes('--bench-only')) {
  run('node_modules/.bin/tsc', ['-p', 'test/td-p5/tsconfig.json']);
}
const cases = {
  interleave: `p.background(0);p.noStroke();const c=p.drawingContext;c.save();c.fillStyle='red';c.fillRect(20,20,120,100);c.restore();p.fill(0,255,0);p.rect(60,20,120,100);c.save();c.fillStyle='blue';c.fillRect(120,20,120,100);c.restore();p.fill(255);p.rect(200,20,60,100);`,
  blend: `p.background(100);p.noStroke();p.push();p.blendMode(p.MULTIPLY);p.fill(255,0,0);p.rect(20,20,120,80);p.pop();p.fill('lime');p.rect(100,50,80,80);`,
  holes: `p.background(12);p.noStroke();p.fill('red');p.beginShape();p.vertex(10,10);p.vertex(180,10);p.vertex(180,150);p.vertex(10,150);p.beginContour();p.vertex(30,30);p.vertex(30,90);p.vertex(100,90);p.vertex(100,30);p.endContour();p.endShape(p.CLOSE);`,
  nested: `p.background(0);p.noStroke();p.push();p.translate(20,30);p.scale(2,1);p.clip(()=>p.rect(0,0,40,80));p.fill('red');p.rect(0,0,90,90);p.pop();p.fill('blue');p.rect(80,70,100,40);`,
  hsl: `p.background(0);p.noStroke();p.colorMode(p.HSL,360,100,100,1);p.fill(210,70,60,.8);p.rect(10,10,200,150);p.colorMode(p.RGB);p.fill(255,255,0);p.rect(100,80,140,50);`,
  mask: `p.background(0);const img=p.createImage(32,32);img.loadPixels();img.pixels.fill(255);img.updatePixels();const m=p.createGraphics(32,32);m.noStroke();m.fill(255);m.rect(0,0,16,32);img.mask(m);img.resize(64,0);p.image(img,10,10);m.remove();`,
  crop: `p.background(20);p.noStroke();p.fill('red');p.rect(10,10,80,40);const part=p.get(10,10,80,40);p.image(part,100,50,80,40,0,0,80,40);`,
  rotation: `p.background(0);p.angleMode(p.DEGREES);p.translate(p.createVector(160,90));p.rotate(30);p.noStroke();p.fill(180);p.rect(-60,-30,120,60);`,
  transform: `p.background(0);p.noStroke();p.translate(50,40);p.fill(255);p.rect(0,0,50,50);`,
  trails: `if(p.frameCount===1)p.background(255);p.background(0,64);p.noStroke();p.fill('orange');p.rect(p.frameCount*28,10,24,110);`,
  order: `p.fill(255);p.rect(0,0,300,150);p.background('navy');p.noStroke();p.fill('gold');p.rect(30,30,100,100);`,
  math: `p.background(15);p.randomSeed(42);p.noiseSeed(27);p.noStroke();p.angleMode(p.DEGREES);
 for(let i=0;i<10;i++){const v=p.createVector(3,4);v.mult(3);p.fill(p.random(255),255*p.noise(i/6),p.sin(30)*255);p.rect(i*32,v.y,32,120)}`,
  colors: `p.background(0);p.noStroke();p.colorMode(p.HSB);p.fill(200,80,95);p.rect(0,0,105,180);
 p.colorMode(p.RGB);const c=p.color('hotpink');c.setAlpha(128);p.fill(c);p.rect(105,0,100,180);
 p.fill(p.lerpColor(p.color(255,0,0),p.color(0,0,255),0.5));p.rect(205,0,110,180);`,
  shapes: `p.background(15);p.noStroke();p.fill(175);p.circle(80,80,110);p.fill(220,50,50);p.triangle(170,10,250,165,140,150);p.fill(120,220,90);p.rect(230,25,80,60,10);`,
  context: `p.background(20);p.noStroke();p.fill(255);p.rect(15,15,100,100);
 p.push();p.translate(80,30);const c=p.drawingContext;c.shadowColor='red';c.shadowOffsetX=10;p.fill('blue');p.rect(0,0,100,100);p.pop();p.fill('lime');p.rect(200,0,90,90);`,
  layers: `p.background(12);let layer=p.createGraphics(64,64);layer.noStroke();layer.fill(30,160,250);layer.rect(0,0,64,64);
 p.image(layer,0,0);layer.background('green');p.image(layer,64,0);layer.remove();`,
  pixels: `p.background(0);const img=p.createImage(32,32);img.loadPixels();for(let i=0;i<img.pixels.length;i+=4){img.pixels[i]=255;img.pixels[i+3]=255}img.updatePixels();p.image(img,20,30);p.copy(20,30,32,32,90,30,32,32);`,
  clip: `p.background(0);p.noStroke();p.push();p.clip(()=>p.rect(25,10,150,120));p.fill(255);p.rect(0,0,320,180);p.pop();p.fill(100);p.rect(220,0,20,120);`,
};
const curves = {
  'p5-v1': `p.bezierVertex(50,10,100,10,140,100);`,
  p5: `p.bezierVertex(50,10);p.bezierVertex(100,10);p.bezierVertex(140,100);`,
};
if (!process.argv.includes('--bench-only')) {
  // A single native render can be checked against both browser versions.
  const renders = new Map();
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const lib of ['p5-v1', 'p5']) {
      const page = await browser.newPage();
      await page.goto('about:blank');
      await page.addScriptTag({ path: resolve('node_modules', lib, 'lib/p5.min.js') });
      for (const [name, body] of Object.entries({
        ...cases,
        spline: `p.background(0);p.stroke(240);p.strokeWeight(3);p.noFill();${lib === 'p5' ? 'p.spline' : 'p.curve'}(10,125,90,30,170,140,300,40);`,
        arc: `p.background(0);p.noStroke();p.fill('red');p.arc(110,80,140,140,0,p.PI*1.5,p.PIE);`,
        curves: `p.background(0);p.stroke(240);p.strokeWeight(4);p.noFill();p.beginShape();p.vertex(10,100);${curves[lib]}p.endShape();`,
      })) {
        if (!renders.has(body)) renders.set(body, native(name, 'function draw(p){' + body + '}'));
        const result = renders.get(body);
        const actual = await page.evaluate(
          async (code) =>
            new Promise((resolve, reject) => {
              const draw = new Function('p', code);
              const timeout = setTimeout(() => reject(Error('p5 frame timeout')), 5000);
              new window.p5((p) => {
                p.setup = () => {
                  p.createCanvas(320, 180);
                  p.pixelDensity(1);
                };
                p.draw = () => {
                  try {
                    draw(p);
                    if (p.frameCount === 3) {
                      p.noLoop();
                      clearTimeout(timeout);
                      const pixels = p.drawingContext.getImageData(0, 0, 320, 180).data;
                      resolve(Array.from(pixels));
                      setTimeout(() => p.remove(), 0);
                    }
                  } catch (e) {
                    reject(e);
                  }
                };
              });
            }),
          body,
        );
        let diff = 0,
          total = 0;
        for (let i = 0; i < actual.length; i += 4) {
          let max = 0;
          for (let j = 0; j < 4; j++) {
            const error = Math.abs(actual[i + j] - result.pixels[i + j]);
            max = Math.max(max, error);
            total += error;
          }
          if (max > 8) diff++;
        }
        const ratio = diff / 57600;
        console.log(
          lib,
          name,
          (100 * ratio).toFixed(3) + '% over 8 levels, MAE',
          (total / actual.length).toFixed(3),
        );
        if (ratio > (['shapes', 'curves', 'rotation', 'spline', 'arc'].includes(name) ? 0.025 : 0.003))
          process.exitCode = 1;
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
const baseline = resolve('../../apps/td-typescript/Plugins/TDTypeScriptTOP.plugin/Contents/Resources');
for (const [name, command, count] of [
  ['rect', 'p.rect(x,y,3,3)', 10000],
  ['circle', 'p.circle(x,y,3)', 10000],
  ['triangles', 'p.triangle(x,y,x+2,y,x,y+2)', 10000],
]) {
  const script = (skia) =>
    `function draw(p){p.background(15);p.noStroke();p.fill(220);${skia ? 'p.drawingContext.fillStyle="rgb(220,220,220)";' : ''}for(let i=0;i<${count};i++){let x=i%320,y=i*13%180;${command};}}`;
  const old = existsSync(join(baseline, 'renderer.js'))
    ? native('prior', script(false), 21, baseline).ms
    : null;
  const fast = native('batch', script(false), 21);
  const skia = native('skia', script(true), 21);
  const resumed = native(
    'resumed',
    script(false).replace('for(let', 'p.push();p.drawingContext.fillRect(1,1,1,1);p.pop();for(let'),
    21,
  );
  assert(resumed.pixels.some((x) => x === 220));
  console.log(name, count, 'median draw ms', { old, batch: fast.ms, resumed: resumed.ms, skia: skia.ms });
  assert(fast.pixels.some((x) => x === 220) && skia.pixels.some((x) => x === 220));
}
