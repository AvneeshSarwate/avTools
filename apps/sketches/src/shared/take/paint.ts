// The full view of a page, painted into a canvas at any resolution: what the
// composite looked like on screen, for takes rendered or captured as a whole
// (src/shared/take/render.ts).
//
// The page is laid out by the browser as usual (in a stage the size of the
// recorded window); this walks the elements and paints what they show: boxes
// (background, border, rounded corners), text (computed font, colour, letter
// spacing, underline), and pictures. An element marked
// data-take-picture="<slug>" or data-take-thumb="<slug>" is a sketch's
// picture, drawn with its drawThumbnail at the output's own resolution (vectors,
// not pixels scaled up). Boxes turned 90° (`.is-rotated`) are painted turned.
//
// It covers what the composite's UI is made of (flat boxes, text, pictures),
// not CSS in general: no gradients, shadows, images or partial transforms.
import type { EmbeddableSketch } from "../embed";

export interface PaintOptions {
  /** The element whose box is the picture (the stage). */
  stage: HTMLElement;
  /** Roots to paint, in order (later on top). */
  roots: HTMLElement[];
  sketches: EmbeddableSketch[];
  time: number;
  /**
   * An extra offset for an element (CSS pixels, in its root's unturned frame),
   * e.g. a slide the page animates with a CSS transition, which is
   * replaced here by one on the render's clock.
   */
  offset?: (element: HTMLElement, box: { x: number; y: number; w: number; h: number }) => { x: number; y: number } | null;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Map screen rects into a root's own (unturned) frame. */
type Frame = (rect: DOMRect) => Box;

const transparent = (color: string) => color === "transparent" || /rgba\([^)]*,\s*0\)$/.test(color);

function roundRect(g: CanvasRenderingContext2D, box: Box, radius: number) {
  g.beginPath();
  if (radius > 0) g.roundRect(box.x, box.y, box.w, box.h, Math.min(radius, box.w / 2, box.h / 2));
  else g.rect(box.x, box.y, box.w, box.h);
}

/**
 * Paint the stage into `g`, scaled to fit `width` × `height` (device pixels)
 * and centred on black.
 */
export function paintStage(g: CanvasRenderingContext2D, width: number, height: number, options: PaintOptions) {
  const stageRect = options.stage.getBoundingClientRect();
  const scale = Math.min(width / stageRect.width, height / stageRect.height);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.fillStyle = "#000";
  g.fillRect(0, 0, width, height);
  const ox = (width - stageRect.width * scale) / 2;
  const oy = (height - stageRect.height * scale) / 2;
  g.save();
  g.setTransform(scale, 0, 0, scale, ox, oy);
  g.beginPath();
  g.rect(0, 0, stageRect.width, stageRect.height);
  g.clip();
  const bySlug = new Map(options.sketches.map((sketch) => [sketch.slug, sketch]));
  const painter = new Painter(g, scale, stageRect, bySlug, options);
  for (const root of options.roots) painter.root(root);
  g.restore();
}

class Painter {
  constructor(
    private g: CanvasRenderingContext2D,
    private scale: number,
    private stage: DOMRect,
    private sketches: Map<string, EmbeddableSketch>,
    private options: PaintOptions,
  ) {}

  root(element: HTMLElement) {
    const style = getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") return;
    const g = this.g;
    const rect = element.getBoundingClientRect();
    const cx = rect.left + rect.width / 2 - this.stage.left;
    const cy = rect.top + rect.height / 2 - this.stage.top;
    const turned = element.classList.contains("is-rotated");
    // A turned box (rotate(90deg) about its centre): screen point s maps back to
    // its own frame at c + (s.y - c.y, -(s.x - c.x)).
    const frame: Frame = (r) => {
      const x0 = r.left - this.stage.left;
      const y0 = r.top - this.stage.top;
      if (!turned) return { x: x0, y: y0, w: r.width, h: r.height };
      const a = { x: cx + (y0 - cy), y: cy - (x0 - cx) };
      const b = { x: cx + (y0 + r.height - cy), y: cy - (x0 + r.width - cx) };
      return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
    };
    g.save();
    if (turned) {
      g.translate(cx, cy);
      g.rotate(Math.PI / 2);
      g.translate(-cx, -cy);
    }
    this.element(element, frame, { x: 0, y: 0 });
    g.restore();
  }

  private element(element: HTMLElement, frame: Frame, shift: { x: number; y: number }) {
    const style = getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return;
    const raw = frame(element.getBoundingClientRect());
    const extra = this.options.offset?.(element, raw);
    if (extra) shift = { x: shift.x + extra.x, y: shift.y + extra.y };
    const box = { x: raw.x + shift.x, y: raw.y + shift.y, w: raw.w, h: raw.h };
    const g = this.g;
    const opacity = Number(style.opacity);
    const alpha = g.globalAlpha;
    if (opacity < 1) g.globalAlpha = alpha * opacity;

    const picture = element.dataset.takePicture ?? element.dataset.takeThumb;
    if (picture !== undefined) {
      this.picture(picture, box, parseFloat(style.borderTopLeftRadius) || 0);
      g.globalAlpha = alpha;
      return;
    }

    const radius = parseFloat(style.borderTopLeftRadius) || 0;
    if (!transparent(style.backgroundColor)) {
      g.fillStyle = style.backgroundColor;
      roundRect(g, box, radius);
      g.fill();
    }
    const border = parseFloat(style.borderTopWidth) || 0;
    if (border > 0 && style.borderTopStyle !== "none" && !transparent(style.borderTopColor)) {
      g.strokeStyle = style.borderTopColor;
      g.lineWidth = border;
      roundRect(g, { x: box.x + border / 2, y: box.y + border / 2, w: box.w - border, h: box.h - border }, Math.max(0, radius - border / 2));
      g.stroke();
    }
    const clips = style.overflow === "hidden" || style.overflow === "clip";
    if (clips) {
      g.save();
      roundRect(g, box, radius);
      g.clip();
    }
    for (const child of element.childNodes) {
      if (child instanceof HTMLElement) {
        // A still picture (data-take-copy) is copied; it has the pixels to spare.
        if (child instanceof HTMLCanvasElement && child.dataset.takeCopy !== undefined) {
          const raw = frame(child.getBoundingClientRect());
          if (child.width && child.height) g.drawImage(child, raw.x + shift.x, raw.y + shift.y, raw.w, raw.h);
          continue;
        }
        // Other unmarked canvases are skipped: pictures are drawn from their sketch, not copied.
        if (child.tagName === "CANVAS" && child.dataset.takeThumb === undefined && child.dataset.takePicture === undefined) continue;
        this.element(child, frame, shift);
      } else if (child.nodeType === Node.TEXT_NODE && child.textContent?.trim()) {
        this.text(child as Text, style, frame, shift);
      }
    }
    if (clips) g.restore();
    g.globalAlpha = alpha;
  }

  /** A sketch's picture at the output's resolution. */
  private picture(slug: string, box: Box, radius: number) {
    const sketch = this.sketches.get(slug);
    if (!sketch || box.w <= 0 || box.h <= 0) return;
    const g = this.g;
    g.save();
    roundRect(g, box, radius);
    g.clip();
    g.translate(box.x, box.y);
    // drawThumbnail draws in device pixels.
    g.scale(1 / this.scale, 1 / this.scale);
    sketch.drawThumbnail(g, Math.max(1, Math.round(box.w * this.scale)), Math.max(1, Math.round(box.h * this.scale)), this.options.time);
    g.restore();
  }

  private text(node: Text, style: CSSStyleDeclaration, frame: Frame, shift: { x: number; y: number }) {
    const range = document.createRange();
    range.selectNodeContents(node);
    const rects = range.getClientRects();
    if (!rects.length) return;
    const raw = frame(rects[0]);
    const g = this.g;
    let text = node.textContent!.replace(/\s+/g, " ");
    if (rects[0].width === 0) return;
    // Collapsed white space at the ends isn't laid out.
    text = text.trim();
    if (style.textTransform === "uppercase") text = text.toUpperCase();
    else if (style.textTransform === "lowercase") text = text.toLowerCase();
    g.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    g.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    g.fillStyle = style.color;
    g.textBaseline = "alphabetic";
    g.textAlign = "left";
    const metrics = g.measureText(text);
    // The range's box is the font's content area: ascent above the baseline.
    const content = metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;
    const baseline = raw.y + shift.y + (raw.h - content) / 2 + metrics.fontBoundingBoxAscent;
    const x = raw.x + shift.x;
    g.fillText(text, x, baseline);
    if (style.textDecorationLine.includes("underline")) {
      const size = parseFloat(style.fontSize);
      const thickness = parseFloat(style.textDecorationThickness) || Math.max(1, size / 14);
      const offset = parseFloat(style.textUnderlineOffset) || size * 0.12;
      g.fillStyle = style.textDecorationColor || style.color;
      g.fillRect(x, baseline + offset, metrics.width, thickness);
    }
  }
}
