import { ColorRenderer, css } from './td-p5-color.ts';
import { beforeTextureWrite, canvas2DBinding } from './td-canvas2d.ts';
import type { SketchLifetime } from './td-timing.ts';

type Surface = ReturnType<ReturnType<typeof canvas2DBinding>>;
type Context = NonNullable<ReturnType<Surface['getContext']>>;
type XY = [number, number];
type State = ShapeRenderer['_state'];
type Services = {
  life: SketchLifetime;
  Surface: Parameters<typeof canvas2DBinding>[2] | undefined;
  read: (path: string) => Promise<Uint8Array>;
  fonts: readonly string[];
};
const composites = [
  'source-over',
  'lighter',
  'darken',
  'lighten',
  'difference',
  'exclusion',
  'multiply',
  'screen',
  'copy',
  'destination-out',
  'overlay',
  'hard-light',
  'soft-light',
  'color-dodge',
  'color-burn',
];

// Three.js inspects .image on texture sources. Keep p.image() off this object.
class P5Canvas {
  constructor(private owner: ShapeRenderer) {}
  get width() {
    return this.owner.width;
  }
  get height() {
    return this.owner.height;
  }
  flush() {
    return this.owner.flush();
  }
  getContext(kind: string): Context | null {
    return this.owner.getContext(kind);
  }
}
export class ShapeRenderer extends ColorRenderer {
  protected surface?: Surface;
  protected ctx?: Context;
  protected faces = new Map<string, Uint8Array>();
  protected closed = false;
  private clipping = false;
  private inverted = false;
  private order = 3;
  private controls: XY[] = [];
  private knots: XY[] = [];
  private ends = 'include';
  readonly INCLUDE = 'include';
  readonly EXCLUDE = 'exclude';
  readonly JOIN = 'join';
  readonly P2D = 'p2d';
  private savedEnds: string[] = [];
  constructor(
    device: GPUDevice,
    width: number,
    height: number,
    protected services: Services,
    lazyLayer = false,
  ) {
    super(device, { width, height, sampleCount: 1, lazyLayer }, services.fonts);
    this.namedColor = services.Surface?.namedColor;
  }
  beginFrame() {
    if (this.closed) throw new Error('Removed graphics surface');
    super.beginFrame();
    this.resetMatrix();
  }
  // The two renderers share a single texture. Submit only when the next
  // operation actually needs to observe work from the other renderer.
  private canvasPending = false;
  private overrides = new Set<PropertyKey>();
  private overrideStack: Set<PropertyKey>[] = [];
  private publicContext?: Context;
  private submitBatch() {
    if (this._batches.length || this._clearRequested || !this._hasRenderedFrame) {
      const shape = this._shape;
      beforeTextureWrite(this.outputTexture);
      super.endFrame();
      super.beginFrame();
      this._shape = shape;
    }
  }
  protected batch() {
    if (!this.ctx) return true;
    if (
      this.clipping ||
      this.overrides.size ||
      this._state.eraseMode ||
      (this._state.blendMode !== this.BLEND && this._state.blendMode !== this.ADD)
    )
      return false;
    if (this.canvasPending) {
      this.surface!.flush();
      this.canvasPending = false;
    }
    return true;
  }
  endFrame() {
    return this.flush();
  }
  flush() {
    if (this.closed) throw new Error('Removed graphics surface');
    this.submitBatch();
    if (this.canvasPending) {
      this.surface!.flush();
      this.canvasPending = false;
    }
    return this.outputTexture;
  }
  // Track Canvas-only state across both p.push/pop and context.save/restore.
  // The public view also notices direct assignments that bypass p5 styles.
  private observe(context: Context, external: boolean): Context {
    const owner = this.surface;
    const methods = new Map<PropertyKey, Function>();
    const paint = new Set([
      'fill',
      'stroke',
      'drawImage',
      'fillRect',
      'strokeRect',
      'clearRect',
      'fillText',
      'strokeText',
      'putImageData',
      'reset',
    ]);
    const transform = new Set([
      'scale',
      'rotate',
      'translate',
      'transform',
      'setTransform',
      'resetTransform',
    ]);
    return new Proxy(context, {
      get: (target, key) => {
        if (methods.has(key)) return methods.get(key);
        const value = Reflect.get(target, key, target);
        if (typeof value !== 'function') return value;
        const method = (...args: unknown[]) => {
          if (this.closed || owner !== this.surface) throw new Error('Removed graphics surface');
          const name = String(key);
          if (external) {
            if (transform.has(name)) this.overrides.add('transform');
            if (name === 'setLineDash') this.overrides.add('dash');
          } else {
            if (name === 'save') this.overrideStack.push(new Set(this.overrides));
            if (name === 'restore' && this.overrideStack.length) this.overrides = this.overrideStack.pop()!;
            if (name === 'clip') this.overrides.add('clip');
            if (name === 'reset') {
              this.overrideStack = [];
              this.overrides = new Set(['reset']);
            }
            if (paint.has(name) || name === 'getImageData' || name === 'createPattern') {
              this.submitBatch();
              if (paint.has(name)) this.canvasPending = true;
            }
          }
          return Reflect.apply(value, target, args);
        };
        methods.set(key, method);
        return method;
      },
      set: (target, key, value) => {
        if (this.closed||owner!==this.surface) throw new Error('Removed graphics surface');
        const ok = Reflect.set(target, key, value, target);
        if (external) this.overrides.add(key);
        else this.overrides.delete(key);
        return ok;
      },
    });
  }
  readonly canvas = new P5Canvas(this);
  getContext(kind: string): Context | null {
    return kind === '2d' ? this.drawingContext : null;
  }
  get drawingContext(): Context {
    if (this.closed) throw new Error('Removed graphics surface');
    if (this.publicContext) return this.publicContext;
    const { Surface, life } = this.services;
    if (!Surface) throw new Error('drawingContext requires the Graphite runtime');
    // Keep the context live for cached references, clips and save/restore.
    // The texture remains the original p5gpu allocation.
    this.flush();
    const surface = canvas2DBinding(
      this.device,
      life,
      Surface,
      this.width,
      this.height,
      this.outputTexture,
      this.canvas,
    )();
    this.surface = surface;
    const c = surface.getContext('2d')!;
    this.ctx = this.observe(c, false);
    this.publicContext = this.observe(this.ctx, true);
    for (const [name, bytes] of this.faces) surface.addFont(name, bytes);
    for (const state of this._stack) {
      this.sync(c, state);
      this.ctx.save();
    }
    this.sync(c, this._state);
    return this.publicContext;
  }
  protected replaceTarget(texture: GPUTexture) {
    beforeTextureWrite(this.outputTexture);
    this.surface?.dispose();
    this.surface = undefined;
    this.ctx = undefined;
    this.publicContext = undefined;
    this.overrides.clear();
    this.overrideStack = [];
    this.canvasPending = false;
    this._replaceTarget(texture);
  }
  worldToScreen(x: number | { x: number; y: number }, y = 0) {
    if (typeof x === 'object') {
      y = x.y;
      x = x.x;
    }
    const [a, b, c, d, e, f] = this.currentMatrix();
    return this.createVector(a * x + c * y + e, b * x + d * y + f);
  }
  screenToWorld(x: number | { x: number; y: number }, y = 0) {
    if (typeof x === 'object') {
      y = x.y;
      x = x.x;
    }
    const [a, b, c, d, e, f] = this.currentMatrix();
    const det = a * d - b * c;
    if (!det) throw new RangeError('Cannot invert singular transform');
    return this.createVector((d * (x - e) - c * (y - f)) / det, (a * (y - f) - b * (x - e)) / det);
  }
  private currentMatrix() {
    if (!this.ctx) return this._state.matrix;
    const { a, b, c, d, e, f } = this.ctx.getTransform();
    return [a, b, c, d, e, f];
  }
  private sync(c: Context, s: State) {
    const [a, b, d, e, x, y] = s.matrix;
    c.setTransform(a, b, d, e, x, y);
    c.fillStyle = css(s.fillColor);
    c.strokeStyle = css(s.strokeColor);
    c.lineWidth = s.strokeWeight;
    c.miterLimit = s.strokeMiterLimit;
    c.lineCap = s.strokeCap === this.ROUND ? 'round' : s.strokeCap === this.SQUARE ? 'butt' : 'square';
    c.lineJoin = s.strokeJoin === this.ROUND ? 'round' : s.strokeJoin === this.BEVEL ? 'bevel' : 'miter';
    c.globalCompositeOperation = s.eraseMode ? 'destination-out' : composites[s.blendMode - this.BLEND];
  }
  dispose() {
    if (this.closed) return;
    this.closed = true;
    beforeTextureWrite(this.outputTexture);
    this.surface?.dispose();
    this.faces.clear();
    super.dispose();
  }
  push() {
    super.push();
    this.ctx?.save();
    this.savedEnds.push(this.ends);
  }
  pop() {
    if (!this._stack.length) return;
    super.pop();
    this.ctx?.restore();
    this.ends = this.savedEnds.pop()!;
  }
  resetMatrix() {
    super.resetMatrix();
    this.ctx?.resetTransform();
    this.overrides.delete('transform');
  }
  translate(x: number | { x: number; y: number }, y = 0) {
    if (typeof x === 'object') {
      y = x.y;
      x = x.x;
    }
    super.translate(x, y);
    this.ctx?.translate(x, y);
  }
  scale(x: number | number[] | { x: number; y: number }, y?: number) {
    if (Array.isArray(x)) {
      y = x[1];
      x = x[0];
    }
    if (typeof x === 'object') {
      y = x.y;
      x = x.x;
    }
    super.scale(x, y);
    this.ctx?.scale(x, y ?? x);
  }
  rotate(angle: number) {
    const a = this._toRadians(angle);
    super.rotate(a);
    this.ctx?.rotate(a);
  }
  shearX(angle: number) {
    this.applyMatrix(1, 0, Math.tan(this._toRadians(angle)), 1, 0, 0);
  }
  shearY(angle: number) {
    this.applyMatrix(1, Math.tan(this._toRadians(angle)), 0, 1, 0, 0);
  }
  applyMatrix(...args: [number, number, number, number, number, number] | [number[]]) {
    const [a, b, c, d, e, f] = args.length === 1 ? args[0] : args;
    super.applyMatrix(a, b, c, d, e, f);
    this.ctx?.transform(a, b, c, d, e, f);
  }
  fill(v: unknown, b?: unknown, c?: unknown, a?: unknown) {
    super.fill(v, b, c, a);
    if (this.ctx) this.ctx.fillStyle = css(this._state.fillColor);
  }
  stroke(v: unknown, b?: unknown, c?: unknown, a?: unknown) {
    super.stroke(v, b, c, a);
    if (this.ctx) this.ctx.strokeStyle = css(this._state.strokeColor);
  }
  strokeWeight(n: number) {
    super.strokeWeight(n);
    if (this.ctx) this.ctx.lineWidth = n;
  }
  strokeCap(n: number) {
    super.strokeCap(n);
    if (this.ctx) this.ctx.lineCap = n === this.ROUND ? 'round' : n === this.SQUARE ? 'butt' : 'square';
  }
  strokeJoin(n: number) {
    super.strokeJoin(n);
    if (this.ctx) this.ctx.lineJoin = n === this.ROUND ? 'round' : n === this.BEVEL ? 'bevel' : 'miter';
  }
  strokeMiterLimit(n: number) {
    super.strokeMiterLimit(n);
    if (this.ctx) this.ctx.miterLimit = n;
  }
  blendMode(mode: number) {
    super.blendMode(mode);
    if (this.services.Surface && mode !== this.BLEND && mode !== this.ADD) void this.drawingContext;
    if (this.ctx) this.ctx.globalCompositeOperation = composites[mode - this.BLEND];
  }
  erase(fill = 255, stroke = 255) {
    super.erase(fill, stroke);
    if (this.ctx) this.ctx.globalCompositeOperation = 'destination-out';
  }
  noErase() {
    super.noErase();
    this.blendMode(this._state.blendMode);
  }
  smooth() {
    void this.drawingContext;
    this.ctx!.imageSmoothingEnabled = true;
  }
  noSmooth() {
    void this.drawingContext;
    this.ctx!.imageSmoothingEnabled = false;
  }

  clear() {
    if (!this.batch()) {
      const c = this.ctx!;
      c.save();
      c.resetTransform();
      c.clearRect(0, 0, this.width, this.height);
      c.restore();
    } else {
      this._batches.length = 0;
      super.clear();
    }
  }
  background(...values: unknown[]) {
    const color = this._parseColor(...values);
    if (!this.batch()) {
      const c = this.ctx!;
      c.save();
      c.resetTransform();
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = css(color);
      c.fillRect(0, 0, this.width, this.height);
      c.restore();
    } else if (color[3] === 1) {
      // A render pass clear precedes every queued draw. Discard covered draws.
      this._batches.length = 0;
      this._clearRequested = true;
      this._clearColor = color;
    } else if (color[3] > 0) {
      super.push();
      super.resetMatrix();
      super.noStroke();
      super.noErase();
      super.blendMode(this.BLEND);
      this._state.fillColor = color;
      this._state.fillEnabled = true;
      super.rectMode(this.CORNER);
      super.rect(0, 0, this.width, this.height);
      super.pop();
    }
  }
  beginClip(options: { invert?: boolean } = {}) {
    if (this.clipping) throw new Error('Nested beginClip');
    const c = this.drawingContext;
    c.beginPath();
    this.clipping = true;
    this.inverted = !!options.invert;
    if (this.inverted) {
      c.save();
      c.resetTransform();
      c.rect(0, 0, this.width, this.height);
      c.restore();
    }
  }
  endClip() {
    if (!this.clipping) throw new Error('Expected beginClip');
    this.clipping = false;
    this.drawingContext.clip(this.inverted ? 'evenodd' : 'nonzero');
  }
  clip(fn: () => void, options?: { invert?: boolean }) {
    this.beginClip(options);
    try {
      fn();
    } finally {
      this.endClip();
    }
  }
  private path() {
    const c = this.ctx!;
    if (!this.clipping) c.beginPath();
    return c;
  }
  private paint(fill = true, holes = false) {
    if (this.clipping) return;
    const c = this.ctx!,
      s = this._state;
    if (s.eraseMode) {
      c.save();
      c.fillStyle = css([1, 1, 1, s.eraseFillStrength / 255]);
      c.strokeStyle = css([1, 1, 1, s.eraseStrokeStrength / 255]);
    }
    if (fill && s.fillEnabled) c.fill(holes ? 'evenodd' : 'nonzero');
    if (s.strokeEnabled && s.strokeWeight > 0) c.stroke();
    if (s.eraseMode) c.restore();
  }
  rect(...args: Parameters<ColorRenderer['rect']>) {
    if (this.batch()) return super.rect(...args);
    const [x, y, w, h, tl, tr = tl, br = tr, bl = br] = args;
    const r = this._resolveRect(x, y, w, h),
      c = this.path();
    if (tl === undefined) c.rect(r.x, r.y, r.w, r.h);
    else c.roundRect(r.x, r.y, r.w, r.h, [tl, tr!, br!, bl!]);
    this.paint();
  }
  ellipse(x: number, y: number, w: number, h?: number) {
    if (this.batch()) return super.ellipse(x, y, w, h);
    const { cx, cy, rx, ry } = this._resolveEllipse(x, y, w, h),
      c = this.path();
    c.moveTo(cx + rx, cy);
    c.ellipse(cx, cy, rx, ry, 0, 0, 2 * Math.PI);
    c.closePath();
    this.paint();
  }
  arc(x: number, y: number, w: number, h: number, start: number, end: number, mode?: number) {
    const a = this._toRadians(start),
      b = this._toRadians(end);
    if (!this.ctx && !this.services.Surface) return super.arc(x, y, w, h, a, b, mode);
    void this.drawingContext;
    const { cx, cy, rx, ry } = this._resolveEllipse(x, y, w, h),
      c = this.path();
    const arc = () => {
      c.moveTo(cx + rx * Math.cos(a), cy + ry * Math.sin(a));
      c.ellipse(cx, cy, rx, ry, 0, a, b);
    };
    arc();
    if (mode === this.PIE || mode === undefined) {
      c.lineTo(cx, cy);
      c.closePath();
    }
    if (mode === this.CHORD) c.closePath();
    if (mode === undefined && !this.clipping) {
      if (this._state.fillEnabled) c.fill();
      c.beginPath();
      arc();
      this.paint(false);
    } else this.paint();
  }
  point(x: number, y: number) {
    if (this.batch()) return super.point(x, y);
    if (!this._state.strokeEnabled) return;
    const c = this.path();
    c.moveTo(x + c.lineWidth / 2, y);
    c.arc(x, y, c.lineWidth / 2, 0, 2 * Math.PI);
    if (!this.clipping) {
      c.save();
      c.fillStyle = c.strokeStyle;
      c.fill();
      c.restore();
    }
  }
  line(x: number, y: number, x2: number, y2: number) {
    if (this.batch()) return super.line(x, y, x2, y2);
    const c = this.path();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    this.paint(false);
  }
  private polygon(v: number[]) {
    const c = this.path();
    c.moveTo(v[0], v[1]);
    for (let i = 2; i < v.length; i += 2) c.lineTo(v[i], v[i + 1]);
    c.closePath();
    this.paint();
  }
  triangle(...v: Parameters<ColorRenderer['triangle']>) {
    if (!this.batch()) this.polygon(v);
    else super.triangle(...v);
  }
  quad(...v: Parameters<ColorRenderer['quad']>) {
    if (!this.batch()) this.polygon(v);
    else super.quad(...v);
  }
  bezier(...v: Parameters<ColorRenderer['bezier']>) {
    if (this.batch()) return super.bezier(...v);
    const [x, y, ...args] = v,
      c = this.path();
    c.moveTo(x, y);
    c.bezierCurveTo(...args);
    this.paint(false);
  }
  curve(...v: Parameters<ColorRenderer['curve']>) {
    if (this.batch()) return super.curve(...v);
    const [a, b, c, d] = this._catmullRomToBezier(
      [v[0], v[1]],
      [v[2], v[3]],
      [v[4], v[5]],
      [v[6], v[7]],
      this._state.curveTightness,
    );
    this.bezier(...a, ...b, ...c, ...d);
  }
  spline(...v: Parameters<ColorRenderer['curve']>) {
    this.beginShape();
    for (let i=0;i<v.length;i+=2)this.splineVertex(v[i],v[i+1]);
    this.endShape();
  }
  bezierOrder(n?: number) {
    if (n === undefined) return this.order;
    if (n !== 2 && n !== 3) throw new RangeError('Expected order 2 or 3');
    this.order = n;
  }
  bezierVertex(...v: [number, number] | Parameters<ColorRenderer['bezierVertex']>) {
    if (v.length === 6) return super.bezierVertex(...v);
    this.controls.push(v);
    if (this.controls.length === this.order) {
      const [a, b, c] = this.controls;
      this.controls = [];
      if (c) super.bezierVertex(...a, ...b, ...c);
      else super.quadraticVertex(...a, ...b);
    }
  }
  splineProperties(props?: { ends?: string; tightness?: number }) {
    if (!props) return { ends: this.ends, tightness: this._state.curveTightness };
    if (props.ends !== undefined) this.ends = props.ends;
    if (props.tightness !== undefined) this.curveTightness(props.tightness);
  }
  splineProperty(key: 'ends' | 'tightness', value?: number | string) {
    if (value === undefined) return this.splineProperties()![key];
    this.splineProperties({ [key]: value });
  }
  splineVertex(x: number, y: number) {
    this.knots.push([x, y]);
  }
  beginShape(kind?: number) {
    this.controls = [];
    this.knots = [];
    this.order = 3;
    super.beginShape(kind);
  }
  private finishKnots(close = false) {
    const v = this.knots;
    if (!v.length) return;
    this.knots = [];
    close ||= this.ends===this.JOIN;
    if (close && v.length > 2) v.push(v[0]);
    if ((close||this.ends !== this.EXCLUDE) && v.length > 1) {
      v.unshift(close ? v[v.length - 2] : v[0]);
      v.push(close ? v[2] : v[v.length - 1]);
    }
    for (const point of v) super.curveVertex(...point);
  }
  vertex(x: number, y: number) {
    this.finishKnots();
    super.vertex(x, y);
  }
  beginContour() {
    this.finishKnots();
    super.beginContour();
    if (this._shape) this._shape.curvePoints = [];
  }
  endContour() {
    this.finishKnots();
    super.endContour();
    if (this._shape) this._shape.curvePoints = [];
  }
  endShape(mode?: number) {
    this.finishKnots(mode === this.CLOSE);
    if (this.batch() || !this._shape) return super.endShape(mode);
    if (this._shape.kind !== null) {
      this.flush();
      return super.endShape(mode);
    }
    const c = this.path(),
      { rings } = this._shape;
    this._shape = null;
    for (const ring of rings) {
      if (!ring.length) continue;
      c.moveTo(...ring[0]);
      for (let i = 1; i < ring.length; i++) c.lineTo(...ring[i]);
      if (mode === this.CLOSE || ring !== rings[0]) c.closePath();
    }
    this.paint(true, rings.length > 1);
  }
}
