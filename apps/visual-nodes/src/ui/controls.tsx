// The control kit: flat, dark, no native widgets showing. Controls are dumb:
// they show a value and report edits; who owns the value is the caller's
// business.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { startDrag } from "./drag.ts";
import { ColorPicker, hexOf, type SetColor } from "./ColorPicker.tsx";

export { ColorPicker };
export { startDrag } from "./drag.ts";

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
  /** As it is now: a drag outlasts the render it began in. */
  const latest = useRef(onChange);
  latest.current = onChange;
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
        const width = event.currentTarget.clientWidth || 100;
        const gesture = newGesture();
        let last = value;
        let moved = false;
        startDrag(event, {
          move: (next, dx) => {
            if (!moved && Math.abs(dx) < 3) return;
            moved = true;
            // Values past the range stay reachable by typing; a drag stays inside it.
            const to = fix(Math.min(max, Math.max(min, value + (dx / width) * span * (next.shiftKey ? 0.1 : 1))));
            if (to !== last) latest.current(to, gesture);
            last = to;
          },
        });
      }}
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

/** One of a list. Not a native select: a browser opens that only for its own events, and the touchscreen's are made in the page (packages/touch-bridge). */
export function Chooser({ value, options, onChange, title }: { value: string; options: readonly string[]; onChange: (value: string) => void; title?: string }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <button
        type="button"
        className="ui-chooser"
        title={title}
        aria-haspopup="listbox"
        aria-expanded={anchor !== null}
        onClick={(event) => setAnchor(event.currentTarget)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          setAnchor(event.currentTarget);
        }}
      >
        <span>{value}</span>
      </button>
      {anchor ? (
        <Options
          anchor={anchor}
          value={value}
          options={options}
          onClose={(chosen) => {
            setAnchor(null);
            anchor.focus();
            if (chosen !== undefined && chosen !== value) onChange(chosen);
          }}
        />
      ) : null}
    </>
  );
}

/** A chooser's open list, in its window. Arrows or the first letters move, Enter takes, Escape or a press outside leaves. */
function Options({ anchor, value, options, onClose }: { anchor: HTMLElement; value: string; options: readonly string[]; onClose: (chosen?: string) => void }) {
  const [cursor, setCursor] = useState(Math.max(0, options.indexOf(value)));
  const scrim = useRef<HTMLDivElement>(null);
  const current = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  useEffect(() => scrim.current?.focus(), []);
  useEffect(() => {
    // In a block: newer browsers return a promise, which React would take for the cleanup.
    current.current?.scrollIntoView({ block: "nearest" });
  }, [cursor]);
  const box = anchor.getBoundingClientRect();
  const height = anchor.ownerDocument.documentElement.clientHeight;
  // Above only when it does not fit below and there is more room there.
  const above = height - box.bottom < Math.min(options.length * 28 + 20, box.top);
  const side = above ? { bottom: height - box.top + 2, maxHeight: box.top - 8 } : { top: box.bottom + 2, maxHeight: height - box.bottom - 8 };
  return createPortal(
    <div
      ref={scrim}
      className="ui-popover__scrim"
      tabIndex={-1}
      onPointerDown={(event) => event.target === event.currentTarget && onClose()}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Escape" || event.key === "Tab") onClose();
        else if (event.key === "Enter" || (event.key === " " && typed.current.text === "")) onClose(options[cursor]);
        else if (event.key === "ArrowDown") setCursor(Math.min(options.length - 1, cursor + 1));
        else if (event.key === "ArrowUp") setCursor(Math.max(0, cursor - 1));
        else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
          const text = (event.timeStamp - typed.current.at < 700 ? typed.current.text : "") + event.key.toLowerCase();
          typed.current = { text, at: event.timeStamp };
          const found = options.findIndex((option) => option.toLowerCase().startsWith(text));
          if (found >= 0) setCursor(found);
        } else return;
        event.preventDefault();
      }}
    >
      <div className="ui-options" role="listbox" style={{ left: `max(4px, min(${box.left}px, 100vw - ${box.width + 4}px))`, minWidth: box.width, ...side }}>
        {options.map((option, index) => (
          <div key={option} ref={index === cursor ? current : undefined} role="option" aria-selected={option === value} className={index === cursor ? "ui-options__item is-cursor" : "ui-options__item"} onPointerEnter={() => setCursor(index)} onClick={() => onClose(option)}>
            {option}
          </div>
        ))}
      </div>
    </div>,
    anchor.ownerDocument.body,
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

/** Something over the page beside `anchor`, in its window, until a click outside it or Escape. */
function Popover({ anchor, onClose, children }: { anchor: HTMLElement; onClose: () => void; children: React.ReactNode }) {
  const scrim = useRef<HTMLDivElement>(null);
  // Once, so Escape works from the start.
  useEffect(() => scrim.current?.focus(), []);
  const box = anchor.getBoundingClientRect();
  return createPortal(
    <div
      ref={scrim}
      className="ui-popover__scrim"
      tabIndex={-1}
      onPointerDown={(event) => event.target === event.currentTarget && onClose()}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Escape") onClose();
      }}
    >
      <div className="ui-popover" style={{ left: `max(4px, min(${box.left}px, 100vw - 304px))`, top: `max(4px, min(${box.bottom + 4}px, 100vh - 356px))` }}>
        {children}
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
      {anchor ? (
        <Popover anchor={anchor} onClose={() => setAnchor(null)}>
          <ColorPicker rgb={rgb} onChange={onChange} newGesture={newGesture} />
        </Popover>
      ) : null}
    </>
  );
}
