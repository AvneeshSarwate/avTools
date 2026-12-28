// The control kit: flat, dark, no native widgets showing. Controls are dumb:
// they show a value and report edits; who owns the value is the caller's
// business.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { areaClip, paint, SPACE_NAMES, type SpaceName, spaceOf, type Triple } from "./color.ts";

export function Button({ children, onClick, title, tone, disabled, active }: { children: React.ReactNode; onClick?: () => void; title?: string; tone?: "select" | "warn"; disabled?: boolean; active?: boolean }) {
  return (
    <button type="button" className={["ui-button", tone ? `tone-${tone}` : "", active ? "is-on" : ""].filter(Boolean).join(" ")} title={title} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}

function format(value: number, step: number): string {
  if (!Number.isFinite(value)) return "0";
  const digits = step >= 1 ? 0 : step >= 0.1 ? 2 : 3;
  return value.toFixed(digits);
}

/**
 * A number shown as a bar. Drag sideways to change (Shift for fine), double
 * click or Enter to type, arrows to step. `onChange` gets a gesture id that is
 * the same for the whole of one drag, so the caller can make it one undo step.
 */
export function NumberBox({
  value,
  min,
  max,
  step,
  integer,
  label,
  onChange,
  newGesture,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  integer?: boolean;
  label?: string;
  onChange: (value: number, gesture?: string) => void;
  newGesture: () => string;
}) {
  const [typing, setTyping] = useState<string | null>(null);
  const drag = useRef<{ x: number; start: number; gesture: string; moved: boolean } | null>(null);
  const span = max - min || 1;
  const unit = step ?? (integer ? 1 : span / 200);
  const fix = (next: number) => (integer ? Math.round(next) : Math.round(next / (unit / 10)) * (unit / 10));
  const fill = Math.min(1, Math.max(0, (value - min) / span));
  // A bar for a range that crosses zero grows from zero.
  const zero = min < 0 && max > 0 ? -min / span : 0;

  if (typing !== null) {
    const commit = () => {
      const parsed = Number(typing);
      if (typing.trim() !== "" && Number.isFinite(parsed)) onChange(fix(parsed));
      setTyping(null);
    };
    return (
      <input
        className="ui-number ui-number--typing"
        autoFocus
        value={typing}
        onChange={(event) => setTyping(event.target.value)}
        onFocus={(event) => event.target.select()}
        onBlur={commit}
        onKeyDown={(event) => {
          event.stopPropagation();
          if (event.key === "Enter") commit();
          if (event.key === "Escape") setTyping(null);
        }}
      />
    );
  }

  return (
    <div
      className="ui-number"
      tabIndex={0}
      title={label}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, start: value, gesture: newGesture(), moved: false };
      }}
      onPointerMove={(event) => {
        const state = drag.current;
        if (!state) return;
        // Let go somewhere that never told us: the button is up, so the drag is over.
        if ((event.buttons & 1) === 0) {
          drag.current = null;
          return;
        }
        const dx = event.clientX - state.x;
        if (!state.moved && Math.abs(dx) < 3) return;
        state.moved = true;
        const width = event.currentTarget.clientWidth || 100;
        // Values past the range stay reachable by typing; a drag stays inside it.
        const next = fix(Math.min(max, Math.max(min, state.start + (dx / width) * span * (event.shiftKey ? 0.1 : 1))));
        if (next !== value) onChange(next, state.gesture);
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onLostPointerCapture={() => (drag.current = null)}
      onDoubleClick={() => setTyping(format(value, unit))}
      onKeyDown={(event) => {
        if (event.key === "Enter") setTyping(format(value, unit));
        else if (event.key === "ArrowUp" || event.key === "ArrowRight") onChange(fix(value + unit * (event.shiftKey ? 10 : 1)));
        else if (event.key === "ArrowDown" || event.key === "ArrowLeft") onChange(fix(value - unit * (event.shiftKey ? 10 : 1)));
        else return;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <span className="ui-number__fill" style={{ left: `${Math.min(zero, fill) * 100}%`, width: `${Math.abs(fill - zero) * 100}%` }} />
      <span className="ui-number__text">{format(value, unit)}</span>
    </div>
  );
}

export function Chooser({ value, options, onChange, title }: { value: string; options: readonly string[]; onChange: (value: string) => void; title?: string }) {
  return (
    <select className="ui-chooser" value={value} title={title} onChange={(event) => onChange(event.target.value)}>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

export function Toggle({ on, onChange, children, title }: { on: boolean; onChange: (on: boolean) => void; children: React.ReactNode; title?: string }) {
  return (
    <button type="button" className={on ? "ui-toggle is-on" : "ui-toggle"} title={title} onClick={() => onChange(!on)}>
      {children}
    </button>
  );
}

/** Text committed on Enter or blur; Escape puts the old text back. Follows `value` when not being edited. */
export function TextField({ value, onCommit, placeholder }: { value: string; onCommit: (value: string) => void; placeholder?: string }) {
  const [draft, setDraft] = useState(value);
  const editing = useRef(false);
  useEffect(() => {
    if (!editing.current) setDraft(value);
  }, [value]);
  return (
    <input
      className="ui-text"
      value={draft}
      placeholder={placeholder}
      spellCheck={false}
      onFocus={() => (editing.current = true)}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => {
        editing.current = false;
        if (draft !== value) onCommit(draft);
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") {
          setDraft(value);
          editing.current = false;
          event.currentTarget.blur();
        }
      }}
    />
  );
}

const toHex = (channel: number) =>
  Math.round(Math.min(1, Math.max(0, channel)) * 255)
    .toString(16)
    .padStart(2, "0");

const hexOf = (rgb: readonly number[]) => `#${toHex(rgb[0])}${toHex(rgb[1])}${toHex(rgb[2])}`;

type SetColor = (rgb: Triple, gesture?: string) => void;
type EyeDropperWindow = Window & { EyeDropper?: new () => { open(): Promise<{ sRGBHex: string }> } };

const SPACE_KEY = "vn:color-space";
let lastSpace: SpaceName = SPACE_NAMES.find((name) => name === globalThis.localStorage?.getItem(SPACE_KEY)) ?? "HSV";

/** A canvas filled by a function of how far across and up each pixel is. */
function Field({ width, height, color, depends, clip }: { width: number; height: number; color: (x: number, y: number) => Triple; depends: string; clip?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = ref.current!.getContext("2d")!;
    const image = context.createImageData(width, height);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const rgb = color(x / Math.max(1, width - 1), height > 1 ? 1 - y / (height - 1) : 0);
        image.data.set([rgb[0] * 255, rgb[1] * 255, rgb[2] * 255, 255], (y * width + x) * 4);
      }
    }
    context.putImageData(image, 0, 0);
    // `depends` names everything `color` reads.
  }, [depends, width, height]);
  return <canvas ref={ref} width={width} height={height} style={{ clipPath: clip }} />;
}

/** The colour picker, in one colour space at a time: an area and a hue bar to drag, and the space's three numbers to drag or type. Over the page until a click outside it. */
function ColorPicker({ rgb, onChange, newGesture, anchor, onClose }: { rgb: readonly number[]; onChange: SetColor; newGesture: () => string; anchor: HTMLElement; onClose: () => void }) {
  const scrim = useRef<HTMLDivElement>(null);
  const gesture = useRef("");
  const [name, setName] = useState(lastSpace);
  // RGB has no hue, so its area is HSV's.
  const areaName: SpaceName = spaceOf(name).axes ? name : "HSV";
  // What was asked for, by the RGB it gave: a grey has lost its hue, and a
  // colour RGB cannot show its chroma, and both should come back.
  const asked = useRef(new Map<string, Triple>());
  const hues = useRef<Partial<Record<SpaceName, number>>>({});
  const keyOf = (space: SpaceName, color: readonly number[]) => `${space} ${color.slice(0, 3).map((c) => c.toFixed(5)).join()}`;
  const read = (space: SpaceName): Triple => {
    const { fromRgb, axes, max } = spaceOf(space);
    const before = asked.current.get(keyOf(space, rgb));
    const at: Triple = before ? [...before] : fromRgb([rgb[0], rgb[1], rgb[2]]);
    if (axes) {
      if (!before && at[axes.across] < max[axes.across] / 1000) at[axes.hue] = hues.current[space] ?? 0;
      hues.current[space] = at[axes.hue];
    }
    return at;
  };
  const write = (space: SpaceName, at: Triple, id?: string) => {
    const next = spaceOf(space).toRgb(at);
    if (asked.current.size > 500) asked.current.clear();
    asked.current.set(keyOf(space, next), at);
    onChange(next, id);
  };
  const put = (at: Triple, index: number, value: number): Triple => at.map((old, i) => (i === index ? value : old)) as Triple;
  const { labels, max, integer } = spaceOf(name);
  const now = read(name);
  const area = spaceOf(areaName);
  const { hue, across, up } = area.axes!;
  const at = areaName === name ? now : read(areaName);
  // Once: the panel may be in its own window, and focus here makes Escape work.
  useEffect(() => scrim.current?.focus(), []);
  const setHex = (text: string) => {
    const hex = /^#?([0-9a-f]{6})$/i.exec(text.trim())?.[1];
    if (hex) onChange([0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as Triple);
  };
  /** Drag anywhere on an element; `pick` gets how far across and down, 0..1. */
  const dragged = (pick: (x: number, y: number) => void) => {
    const report = (event: React.PointerEvent) => {
      const box = event.currentTarget.getBoundingClientRect();
      const part = (n: number) => Math.min(1, Math.max(0, n));
      pick(part((event.clientX - box.left) / box.width), part((event.clientY - box.top) / box.height));
    };
    return {
      onPointerDown: (event: React.PointerEvent) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        gesture.current = newGesture();
        report(event);
      },
      onPointerMove: (event: React.PointerEvent) => {
        if (event.buttons & 1 && event.currentTarget.hasPointerCapture(event.pointerId)) report(event);
      },
    };
  };
  const box = anchor.getBoundingClientRect();
  const view = anchor.ownerDocument.defaultView as EyeDropperWindow | null;
  const Dropper = view?.EyeDropper;
  return createPortal(
    <div
      ref={scrim}
      className="ui-picker__scrim"
      tabIndex={-1}
      onPointerDown={(event) => event.target === event.currentTarget && onClose()}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Escape") onClose();
      }}
    >
      <div className="ui-picker" style={{ left: `max(4px, min(${box.left}px, 100vw - 236px))`, top: `max(4px, min(${box.bottom + 4}px, 100vh - 280px))` }}>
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
        <div className="ui-picker__area" {...dragged((x, y) => write(areaName, put(put(at, across, x * area.max[across]), up, (1 - y) * area.max[up]), gesture.current))}>
          <Field
            width={106}
            height={65}
            depends={`${areaName} ${at[hue].toFixed(1)}`}
            clip={areaClip(areaName, at[hue])}
            color={(x, y) => paint(areaName, put(put(at, across, x * area.max[across]), up, y * area.max[up]))}
          />
          <span style={{ left: `${Math.min(1, at[across] / area.max[across]) * 100}%`, top: `${(1 - Math.min(1, at[up] / area.max[up])) * 100}%` }} />
        </div>
        <div className="ui-picker__hue" {...dragged((x) => write(areaName, put(at, hue, x * 359.9), gesture.current))}>
          <Field width={180} height={1} depends={areaName} color={(x) => area.toRgb(put(area.bar!, hue, x * 359.9))} />
          <span style={{ left: `${(at[hue] / 360) * 100}%` }} />
        </div>
        <div className="ui-picker__numbers">
          {labels.map((label, i) => (
            <div key={`${name} ${label}`} className="ui-picker__number">
              <span>{label}</span>
              <NumberBox label={`${label}: drag (Shift for fine), double-click to type`} value={now[i]} min={0} max={max[i]} integer={integer} onChange={(value, id) => write(name, put(now, i, value), id)} newGesture={newGesture} />
            </div>
          ))}
        </div>
        <div className="ui-picker__hex">
          <TextField value={hexOf(rgb)} onCommit={setHex} />
          {Dropper ? (
            <Button
              title="pick a colour from the screen"
              // Rejects when it is cancelled, which changes nothing.
              onClick={() => void new Dropper().open().then((picked) => setHex(picked.sRGBHex), () => {})}
            >
              Pick
            </Button>
          ) : null}
        </div>
      </div>
    </div>,
    anchor.ownerDocument.body,
  );
}

/** A colour swatch that opens the picker. Alpha is edited beside it by the caller. `onMenu`: it was right-clicked or Alt-clicked. */
export function Swatch({ rgb, onChange, newGesture, onMenu }: { rgb: readonly number[]; onMenu?: (event: React.MouseEvent<HTMLElement>) => void; onChange: SetColor; newGesture: () => string }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <button
        type="button"
        className="ui-swatch"
        title="colour"
        style={{ background: hexOf(rgb) }}
        onContextMenu={(event) => {
          if (!onMenu) return;
          event.preventDefault();
          onMenu(event);
        }}
        onClick={(event) => (onMenu && event.altKey ? onMenu(event) : setAnchor(event.currentTarget))}
      />
      {anchor ? <ColorPicker rgb={rgb} onChange={onChange} newGesture={newGesture} anchor={anchor} onClose={() => setAnchor(null)} /> : null}
    </>
  );
}
