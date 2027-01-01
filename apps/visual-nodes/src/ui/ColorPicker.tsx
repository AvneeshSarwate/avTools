// A colour picker to put in any UI: it shows a colour and reports changes, and
// knows nothing of params, popups or the graph. The thumbnail in controls.tsx
// opens one over the page.
import { useEffect, useRef, useState } from "react";
import { canShow, paint, sliceClip, SPACE_NAMES, type SpaceName, spaceOf, type Triple, wheelClip } from "./color.ts";
import { Button, NumberBox, TextField } from "./controls.tsx";
import { startDrag } from "./drag.ts";

const toHex = (channel: number) =>
  Math.round(Math.min(1, Math.max(0, channel)) * 255)
    .toString(16)
    .padStart(2, "0");

export const hexOf = (rgb: readonly number[]) => `#${toHex(rgb[0])}${toHex(rgb[1])}${toHex(rgb[2])}`;

/** `gesture` is the same for the whole of one drag, so the caller can make it one undo step. */
export type SetColor = (rgb: Triple, gesture?: string) => void;
type EyeDropperGlobal = { EyeDropper?: new () => { open(): Promise<{ sRGBHex: string }> } };

const SPACE_KEY = "vn:color-space";
let lastSpace: SpaceName = SPACE_NAMES.find((name) => name === globalThis.localStorage?.getItem(SPACE_KEY)) ?? "HSV";

/** A canvas filled by a function of how far across and up each pixel is; null is left clear. */
function Field({ width, height, color, depends, clip }: { width: number; height: number; color: (x: number, y: number) => Triple | null; depends: string; clip?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = ref.current!.getContext("2d")!;
    const image = context.createImageData(width, height);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const rgb = color(x / Math.max(1, width - 1), height > 1 ? 1 - y / (height - 1) : 0);
        if (rgb) image.data.set([rgb[0] * 255, rgb[1] * 255, rgb[2] * 255, 255], (y * width + x) * 4);
      }
    }
    context.putImageData(image, 0, 0);
    // `depends` names everything `color` reads.
  }, [depends, width, height]);
  return <canvas ref={ref} width={width} height={height} style={{ clipPath: clip }} />;
}

/**
 * The colour picker: a way round one colour space at a time. Two charts (a
 * slice at this hue, a wheel at this lightness) and a strip per number, each
 * showing what the colour would become by changing that number alone. What RGB
 * cannot show is left blank. During a drag, the colour it started from is
 * shown beside the new one and marked on every chart. It is as wide as what it
 * is put in (about 280px or more).
 */
export function ColorPicker({ rgb, onChange, newGesture }: { rgb: readonly number[]; onChange: SetColor; newGesture: () => string }) {
  const root = useRef<HTMLDivElement>(null);
  const gesture = useRef("");
  /** As it is now: a drag outlasts the render it began in. */
  const latest = useRef(onChange);
  latest.current = onChange;
  const [name, setName] = useState(lastSpace);
  /** The colour as it was when the drag under way began. */
  const [before, setBefore] = useState<readonly number[] | null>(null);
  // RGB has no hue, so its charts are HSV's.
  const chartName: SpaceName = spaceOf(name).axes ? name : "HSV";
  // What was asked for, by the RGB it gave: a grey has lost its hue, and a
  // colour RGB cannot show its chroma, and both should come back.
  const asked = useRef(new Map<string, Triple>());
  const hues = useRef<Partial<Record<SpaceName, number>>>({});
  const keyOf = (space: SpaceName, color: readonly number[]) => `${space} ${color.slice(0, 3).map((c) => c.toFixed(5)).join()}`;
  const read = (space: SpaceName, color: readonly number[]): Triple => {
    const { fromRgb, axes, max } = spaceOf(space);
    const known = asked.current.get(keyOf(space, color));
    const at: Triple = known ? [...known] : fromRgb([color[0], color[1], color[2]]);
    if (axes && !known && at[axes.across] < max[axes.across] / 1000) at[axes.hue] = hues.current[space] ?? 0;
    return at;
  };
  const write = (space: SpaceName, at: Triple, id?: string) => {
    const next = spaceOf(space).toRgb(at);
    if (asked.current.size > 500) asked.current.clear();
    asked.current.set(keyOf(space, next), at);
    latest.current(next, id);
  };
  const put = (at: Triple, index: number, value: number): Triple => at.map((old, i) => (i === index ? value : old)) as Triple;
  const { labels, max, integer } = spaceOf(name);
  const now = read(name, rgb);
  const was = before && read(name, before);
  const chart = spaceOf(chartName);
  const { hue, across, up } = chart.axes!;
  const at = read(chartName, rgb);
  const wasAt = before && read(chartName, before);
  hues.current[chartName] = at[hue];
  const setHex = (text: string) => {
    const hex = /^#?([0-9a-f]{6})$/i.exec(text.trim())?.[1];
    if (hex) onChange([0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as Triple);
  };
  const beginDrag = () => {
    setBefore([...rgb]);
    return (gesture.current = newGesture());
  };
  const unit = (n: number) => Math.min(1, Math.max(0, n));
  /** Drag anywhere on an element; `pick` gets how far across and down it is, 0..1 inside. */
  const dragged = (pick: (x: number, y: number) => void) => {
    return {
      onPointerDown: (event: React.PointerEvent) => {
        const box = event.currentTarget.getBoundingClientRect();
        const report = ({ clientX, clientY }: { clientX: number; clientY: number }) => pick((clientX - box.left) / box.width, (clientY - box.top) / box.height);
        const begun = startDrag(event, { move: report, end: () => setBefore(null) });
        if (!begun) return;
        beginDrag();
        report(event);
      },
    };
  };
  const onSlice = (point: Triple) => ({ left: `${unit(point[across] / chart.max[across]) * 100}%`, top: `${(1 - unit(point[up] / chart.max[up])) * 100}%` });
  const onWheel = (point: Triple) => {
    const reach = unit(point[across] / chart.max[across]) * 50;
    const angle = (point[hue] * Math.PI) / 180;
    return { left: `${50 + Math.cos(angle) * reach}%`, top: `${50 - Math.sin(angle) * reach}%` };
  };
  /** The point of the wheel at x, y from its middle, each -1..1 with y up. */
  const fromWheel = (x: number, y: number): Triple => put(put(at, hue, ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360), across, Math.min(1, Math.hypot(x, y)) * chart.max[across]);
  return (
    <div ref={root} className="ui-picker" onPointerUp={() => setBefore(null)} onLostPointerCapture={() => setBefore(null)}>
      <div className="ui-picker__spaces">
        {SPACE_NAMES.map((space) => (
          <button
            key={space}
            type="button"
            aria-pressed={space === name}
            onClick={() => {
              lastSpace = space;
              globalThis.localStorage?.setItem(SPACE_KEY, space);
              setName(space);
            }}
          >
            {space}
          </button>
        ))}
      </div>
      <div className="ui-picker__compare" title="while dragging: before on the left, now on the right">
        <span style={{ background: hexOf(before ?? rgb) }} />
        <span style={{ background: hexOf(rgb) }} />
      </div>
      <div className="ui-picker__charts">
        <div
          className="ui-picker__slice"
          title={`${chart.labels[across]} across, ${chart.labels[up]} up, at this ${chart.labels[hue]}`}
          {...dragged((x, y) => write(chartName, put(put(at, across, unit(x) * chart.max[across]), up, (1 - unit(y)) * chart.max[up]), gesture.current))}
        >
          <Field
            width={80}
            height={70}
            depends={`${chartName} ${at[hue].toFixed(1)}`}
            clip={sliceClip(chartName, at[hue])}
            color={(x, y) => paint(chartName, put(put(at, across, x * chart.max[across]), up, y * chart.max[up]))}
          />
          {wasAt ? <span className="is-before" style={onSlice(wasAt)} /> : null}
          <span style={onSlice(at)} />
        </div>
        <div className="ui-picker__wheel" title={`${chart.labels[hue]} around, ${chart.labels[across]} outwards, at this ${chart.labels[up]}`} {...dragged((x, y) => write(chartName, fromWheel(x * 2 - 1, 1 - y * 2), gesture.current))}>
          <Field width={80} height={80} depends={`${chartName} ${(at[up] / chart.max[up]).toFixed(3)}`} clip={wheelClip(chartName, at[up])} color={(x, y) => paint(chartName, fromWheel(x * 2 - 1, y * 2 - 1))} />
          {wasAt ? <span className="is-before" style={onWheel(wasAt)} /> : null}
          <span style={onWheel(at)} />
        </div>
      </div>
      <div className="ui-picker__strips">
        {labels.map((label, i) => {
          // A whole turn is no turn: stop just short of it.
          const top = max[i] === 360 ? 359.9 : max[i];
          const along = (point: Triple) => ({ left: `${unit(point[i] / max[i]) * 100}%` });
          return (
            <div key={`${name} ${label}`} className="ui-picker__row">
              <span>{label}</span>
              <div className="ui-picker__strip" title={`this colour with only ${label} changed`} {...dragged((x) => write(name, put(now, i, unit(x) * top), gesture.current))}>
                <Field
                  width={360}
                  height={1}
                  depends={`${name} ${put(now, i, 0).map((n) => n.toFixed(3)).join()}`}
                  color={(x) => {
                    const point = put(now, i, x * top);
                    return canShow(name, point) ? paint(name, point) : null;
                  }}
                />
                {was ? <span className="is-before" style={along(was)} /> : null}
                <span style={along(now)} />
              </div>
              <NumberBox label={`${label}: drag (Shift for fine), double-click to type`} value={now[i]} min={0} max={max[i]} integer={integer} onChange={(value, id) => write(name, put(now, i, value), id)} newGesture={beginDrag} />
            </div>
          );
        })}
      </div>
      <div className="ui-picker__hex">
        <TextField value={hexOf(rgb)} onCommit={setHex} />
        {(globalThis as EyeDropperGlobal).EyeDropper ? (
          <Button
            title="pick a colour from the screen"
            onClick={() => {
              // Of the window this is shown in, which may not be the page's own.
              const { EyeDropper } = root.current!.ownerDocument.defaultView as EyeDropperGlobal;
              // Rejects when it is cancelled, which changes nothing.
              if (EyeDropper) void new EyeDropper().open().then((picked) => setHex(picked.sRGBHex), () => {});
            }}
          >
            Pick
          </Button>
        ) : null}
      </div>
    </div>
  );
}
