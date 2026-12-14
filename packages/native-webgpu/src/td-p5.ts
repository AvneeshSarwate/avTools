import { utf8Decode } from './osc.ts';
import { ShapeRenderer } from './td-p5-shapes.ts';
import { CanvasImageData } from './td-canvas-pixels.ts';
import { canvas2DBinding, canvasImageDecoder } from './td-canvas2d.ts';
import type { P5GPUImage } from '../../../apps/deno-notebooks/tools/p5gpu_renderer.ts';

type Image = P5GPUImage | TOPRenderer;
type Region = [number, number, number, number];
type Transfer = [...Region, ...Region];

// A local face can be used on more than one graphics layer.
export class LocalFont {
  constructor(
    private owner: TOPRenderer,
    readonly family: string,
    readonly bytes: Uint8Array,
  ) {}
  toString() {
    return this.family;
  }
  textBounds(text: string, x: number, y: number, size?: number) {
    this.owner.push();
    try {
      this.owner.textFont(this, size);
      return this.owner.textBounds(text, x, y);
    } finally {
      this.owner.pop();
    }
  }
}
export class TOPRenderer extends ShapeRenderer {
  private unregister?: () => void;
  private validateSize(w: number, h: number) {
    const max = this.device.limits.maxTextureDimension2D;
    if (
      !Number.isInteger(w) ||
      !Number.isInteger(h) ||
      w < 1 ||
      h < 1 ||
      w > max ||
      h > max ||
      w * h > 67108864
    )
      throw new RangeError('Invalid graphics dimensions');
  }
  private layer(w: number, h: number) {
    this.validateSize(w, h);
    const layer = new TOPRenderer(this.device, w, h, this.services, true);
    layer.unregister = this.services.life.trackCleanup(() => layer.dispose());
    return layer;
  }
  createGraphics(w: number, h: number, mode = this.P2D) {
    if (mode !== this.P2D) throw new Error('Only P2D graphics are supported');
    return this.layer(w, h);
  }
  createImage(w: number, h: number) {
    return this.layer(w, h);
  }
  resize(w: number, h: number) {
    if (!this.unregister) throw new Error('Set the main TOP dimensions in TouchDesigner');
    if (w === 0) w = Math.max(1, Math.floor((this.width * h) / this.height));
    if (h === 0) h = Math.max(1, Math.floor((this.height * w) / this.width));
    this.validateSize(w, h);
    if (w === this.width && h === this.height) return;
    const { Surface, life } = this.services;
    if (!Surface) throw new Error('Image resizing requires Graphite');
    this.flush();
    const next = this.device.createTexture({
      size: [w, h],
      format: this.format,
      usage: this.outputTexture.usage,
    });
    try {
      const canvas = canvas2DBinding(this.device, life, Surface, w, h, next)();
      try {
        const c = canvas.getContext('2d')!;
        c.clearRect(0, 0, w, h);
        c.drawImage(this, 0, 0, w, h);
        canvas.flush();
      } finally {
        canvas.dispose();
      }
    } catch (e) {
      next.destroy();
      throw e;
    }
    this.replaceTarget(next);
  }
  resizeCanvas(w: number, h: number) {
    this.resize(w, h);
    this.clear();
  }
  mask(source: TOPRenderer = this) {
    const c = this.drawingContext;
    c.save();
    try {
      c.resetTransform();
      c.globalCompositeOperation = 'destination-in';
      c.drawImage(source, 0, 0, this.width, this.height);
    } finally {
      c.restore();
    }
  }
  remove() {
    if (this.unregister) {
      this.unregister();
      this.unregister = undefined;
      this.dispose();
    }
  }
  async loadBytes(path: string) {
    return this.services.read(path);
  }
  async loadStrings(path: string) {
    return utf8Decode(await this.services.read(path)).split(/\r\n?|\n/);
  }
  async loadJSON(path: string) {
    return JSON.parse(utf8Decode(await this.services.read(path)));
  }
  async loadImage(path: string) {
    const { Surface, life, read } = this.services;
    if (!Surface) throw new Error('Image decoding requires the Graphite runtime');
    const bytes = await read(path);
    const image = canvasImageDecoder(this.device, life, Surface, true)(bytes);
    let layer: TOPRenderer | undefined;
    try {
      layer = this.createImage(image.width, image.height);
      layer.drawingContext.drawImage(life.unwrap(image), 0, 0);
      layer.flush();
      return layer;
    } catch (e) {
      layer?.remove();
      throw e;
    } finally {
      image.texture.destroy();
    }
  }
  async loadFont(path: string | URL, name?: string) {
    const bytes = await this.services.read(String(path));
    if (this.closed || !this._requireTextSubsystem()?.engine.loadFontBytes(bytes))
      throw new Error('Could not load font ' + path);
    const family =
      name ||
      String(path)
        .split('/')
        .pop()!
        .replace(/\.[^.]+$/, '');
    this.faces.set(family, bytes);
    this.surface?.addFont(family, bytes);
    // Preserve the named-family overload used by older TOP projects.
    return name ? family : new LocalFont(this, family, bytes);
  }
  textFont(font?: unknown, size?: number) {
    if (font instanceof LocalFont) {
      if (this.faces.get(font.family) !== font.bytes) {
        if (!this._requireTextSubsystem()?.engine.loadFontBytes(font.bytes)) throw new Error('Invalid font');
        this.faces.set(font.family, font.bytes);
        this.surface?.addFont(font.family, font.bytes);
      }
      return super.textFont(font.family, size);
    }
    return super.textFont(font, size);
  }
  private textContext() {
    const c = this.ctx!,
      s = this._state;
    const style = s.textStyle.includes('italic') ? 'italic' : 'normal';
    const weight = s.textStyle.includes('bold') ? 700 : s.textWeight;
    c.font = style + ' ' + weight + ' ' + s.textSize + 'px "' + s.textFontFamily + '"';
    c.textAlign = s.textAlignH;
    c.textBaseline = s.textAlignV === 'center' ? 'middle' : s.textAlignV;
    c.direction = s.textDirection;
    return c;
  }
  private canvasText() {
    if (!this.ctx && this.services.Surface && this.faces.has(this._state.textFontFamily))
      void this.drawingContext;
    return this.ctx;
  }
  private layout(value: string, x: number, y: number, w?: number, h?: number) {
    const s = this._state,
      c = this.ctx!;
    const lines: string[] = [];
    for (const paragraph of String(value).split('\n')) {
      if (w === undefined) {
        lines.push(paragraph);
        continue;
      }
      const words = s.textWrap === 'WORD';
      let line = '';
      for (const token of words ? paragraph.split(/(\s+)/) : Array.from(paragraph)) {
        if (line && c.measureText(line + token).width > w) {
          lines.push(words ? line.trimEnd() : line);
          line = words ? token.trimStart() : token;
        } else line += token;
      }
      if (line || !paragraph) lines.push(line);
    }
    if (w !== undefined) {
      if (s.textAlignH === 'center') x += w / 2;
      if (s.textAlignH === 'right') x += w;
    }
    const rows =
      h === undefined
        ? lines.length
        : Math.min(lines.length, Math.max(0, Math.floor((h - s.textSize) / s.textLeading) + 1));
    const span = Math.max(0, rows - 1) * s.textLeading;
    if (s.textAlignV === 'center') y += ((h ?? 0) - span) / 2;
    if (s.textAlignV === 'bottom') y += (h ?? 0) - span;
    if (s.textAlignV === 'alphabetic' && w !== undefined) c.textBaseline = 'top';

    return { lines, x, y, rows };
  }
  private bounds(value: string, x: number, y: number, w?: number, h?: number, full = false) {
    const c = this.ctx!;
    c.save();
    try {
      this.textContext();
      const layout = this.layout(value, x, y, w, h);
      if (!layout.rows) return { x, y, w: 0, h: 0 };
      let left = Infinity,
        right = -Infinity,
        top = Infinity,
        bottom = -Infinity;
      for (let i = 0; i < layout.rows; i++) {
        const metrics = c.measureText(layout.lines[i]);
        const base = layout.y + i * this._state.textLeading;
        left = Math.min(left, layout.x - metrics.actualBoundingBoxLeft);
        right = Math.max(right, layout.x + metrics.actualBoundingBoxRight);
        top = Math.min(top, base - (full ? metrics.fontBoundingBoxAscent : metrics.actualBoundingBoxAscent));
        bottom = Math.max(
          bottom,
          base + (full ? metrics.fontBoundingBoxDescent : metrics.actualBoundingBoxDescent),
        );
      }
      return { x: left, y: top, w: right - left, h: bottom - top };
    } finally {
      c.restore();
    }
  }
  textBounds(value: string, x: number, y: number, w?: number, h?: number) {
    return this.canvasText() ? this.bounds(value, x, y, w, h) : super.textBounds(value, x, y, w, h);
  }
  fontBounds(value: string, x: number, y: number, w?: number, h?: number) {
    return this.canvasText() ? this.bounds(value, x, y, w, h, true) : super.fontBounds(value, x, y, w, h);
  }
  fontWidth(value: unknown) {
    return this.canvasText() ? this.textWidth(value) : super.fontWidth(value);
  }
  textAscent(value?: unknown) {
    if (!this.canvasText()) return super.textAscent(value);
    return -this.bounds(String(value ?? 'Mg'), 0, 0, undefined, undefined, value === undefined).y;
  }
  textDescent(value?: unknown) {
    if (!this.canvasText()) return super.textDescent(value);
    const box = this.bounds(String(value ?? 'Mg'), 0, 0, undefined, undefined, value === undefined);
    return box.h + box.y;
  }
  fontAscent() {
    return this.canvasText() ? this.textAscent() : super.fontAscent();
  }
  fontDescent() {
    return this.canvasText() ? this.textDescent() : super.fontDescent();
  }
  textWidth(text: unknown) {
    if (!this.canvasText() || !this.ctx) return super.textWidth(text);
    this.ctx.save();
    try {
      const c = this.textContext();
      return String(text)
        .split('\n')
        .reduce((w, line) => Math.max(w, c.measureText(line).width), 0);
    } finally {
      this.ctx.restore();
    }
  }
  text(value: unknown, x: number, y: number, w?: number, h?: number) {
    if (!this.ctx && !this.faces.has(this._state.textFontFamily)) return super.text(value, x, y, w, h);
    if (!this.ctx && !this.services.Surface) return super.text(value, x, y, w, h);
    void this.drawingContext;
    const s = this._state,
      c = this.ctx!;
    c.save();
    try {
      this.textContext();
      if (!s.fillSet) c.fillStyle = 'black';
      const layout = this.layout(String(value), x, y, w, h);
      const { lines, rows } = layout;
      x = layout.x;
      y = layout.y;
      for (let i = 0; i < rows; i++) {
        if (s.fillEnabled) c.fillText(lines[i], x, y + i * s.textLeading);
        if (s.strokeEnabled && s.strokeSet) c.strokeText(lines[i], x, y + i * s.textLeading);
      }
    } finally {
      c.restore();
    }
  }
  image(img: Image, x: number, y: number, w?: number, h?: number, sx = 0, sy = 0, sw?: number, sh?: number) {
    if (!this.ctx && !(img instanceof TOPRenderer) && !sx && !sy && sw === undefined && sh === undefined)
      return super.image(img, x, y, w, h);
    if (!this.services.Surface) {
      super.image(img instanceof TOPRenderer ? { texture: img.flush() } : img, x, y, w, h);
      return;
    }
    const src = img instanceof TOPRenderer ? img : img.texture;
    w ??= src.width;
    h ??= src.height;
    sw ??= src.width;
    sh ??= src.height;
    if (this._state.imageMode === this.CENTER) {
      x -= w / 2;
      y -= h / 2;
    }
    if (this._state.imageMode === this.CORNERS) {
      w -= x;
      h -= y;
    }
    void this.drawingContext;
    const c = this.ctx!;
    const [r, g, b, a] = this._state.tint;
    c.save();
    try {
      c.globalAlpha *= a;
      if (!(img instanceof TOPRenderer) && img.flipY) {
        c.translate(0, 2 * y + h);
        c.scale(1, -1);
      }
      if (r === 1 && g === 1 && b === 1) c.drawImage(img, sx, sy, sw, sh, x, y, w, h);
      else {
        const buffer = this.layer(src.width, src.height);
        try {
          const t = buffer.drawingContext;
          t.drawImage(img, 0, 0);
          t.globalCompositeOperation = 'multiply';
          t.fillStyle = 'rgb(' + r * 255 + ',' + g * 255 + ',' + b * 255 + ')';
          t.fillRect(0, 0, src.width, src.height);
          t.globalCompositeOperation = 'destination-in';
          t.drawImage(img, 0, 0);
          c.drawImage(buffer, sx, sy, sw, sh, x, y, w, h);
          this.flush();
        } finally {
          buffer.remove();
        }
      }
    } finally {
      c.restore();
    }
  }
  copy(...args: Transfer | [Image, ...Transfer]) {
    if (args.length === 8) this.drawingContext.drawImage(this, ...args);
    else {
      const [source, ...region] = args;
      this.drawingContext.drawImage(source, ...region);
    }
  }
  blend(...args: [...Transfer, number] | [Image, ...Transfer, number]) {
    this.push();
    try {
      this.blendMode(args.pop() as number);
      this.copy(...(args as unknown as Transfer));
    } finally {
      this.pop();
    }
  }
  loadPixels() {
    if (!this.services.Surface) return super.loadPixels();
    this.pixels = this.drawingContext.getImageData(0, 0, this.width, this.height).data;
    return Promise.resolve();
  }
  updatePixels(...args: [] | Region) {
    if (!this.services.Surface) return super.updatePixels();
    this.drawingContext.putImageData(
      new CanvasImageData(this.pixels, this.width, this.height),
      0,
      0,
      ...args,
    );
  }
  get(...args: [] | [number, number] | Region): any {
    if (!this.services.Surface) {
      if (args.length === 2) return super.get(...args);
      if (args.length === 4) return super.get(...args);
      throw new Error('Image snapshots require Graphite');
    }
    if (args.length === 2) return Array.from(this.drawingContext.getImageData(...args, 1, 1).data);
    const [x, y, w, h] = args.length ? args : [0, 0, this.width, this.height];
    const image = this.createImage(w, h);
    image.copy(this, x, y, w, h, 0, 0, w, h);
    image.flush();
    return image;
  }
  set(x: number, y: number, color: unknown) {
    if (color instanceof TOPRenderer) this.drawingContext.drawImage(color, x, y);
    else super.set(x, y, color);
  }
}
