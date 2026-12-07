// The side column's frame: docked beside the canvas (drag its edge to resize
// it), collapsed to a strip, or floating over the canvas as a window. And
// Section, a titled block that folds away. Both remember how they were left.
import { useRef, type ReactNode } from "react";
import { useSnapshot } from "valtio";
import { countRender, side } from "./store.ts";

function drag(event: React.PointerEvent, onMove: (dx: number, dy: number) => void) {
  if (event.button !== 0) return;
  event.preventDefault();
  const start = { x: event.clientX, y: event.clientY };
  const move = (next: PointerEvent) => onMove(next.clientX - start.x, next.clientY - start.y);
  const up = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
}

export function Side({ children }: { children: ReactNode }) {
  countRender("Side");
  const snap = useSnapshot(side);
  const ref = useRef<HTMLDivElement>(null);
  if (snap.mode === "collapsed") {
    return (
      <div className="vn-side is-collapsed">
        <button type="button" className="vn-flag" title="show the side column" onClick={() => (side.mode = "docked")}>
          «
        </button>
      </div>
    );
  }
  const floating = snap.mode === "floating";
  const bar = (
    <div
      className="vn-side__bar"
      onPointerDown={
        floating
          ? (event) => {
              if ((event.target as HTMLElement).closest("button")) return;
              const from = { x: side.float.x, y: side.float.y };
              drag(event, (dx, dy) => {
                side.float.x = Math.max(0, Math.min(window.innerWidth - 80, from.x + dx));
                side.float.y = Math.max(0, Math.min(window.innerHeight - 30, from.y + dy));
              });
            }
          : undefined
      }
    >
      <span className="vn-spacer" />
      <button type="button" className="vn-flag" title={floating ? "dock beside the canvas" : "float over the canvas"} onClick={() => (side.mode = floating ? "docked" : "floating")}>
        {floating ? "⇥" : "⧉"}
      </button>
      <button type="button" className="vn-flag" title="collapse" onClick={() => (side.mode = "collapsed")}>
        »
      </button>
    </div>
  );
  if (floating) {
    return (
      <div ref={ref} className="vn-side is-floating" style={{ left: snap.float.x, top: snap.float.y, width: snap.float.w, height: snap.float.h }}>
        {bar}
        {children}
        <div
          className="vn-side__corner"
          title="resize"
          onPointerDown={(event) => {
            const from = { w: side.float.w, h: side.float.h };
            drag(event, (dx, dy) => {
              side.float.w = Math.max(260, from.w + dx);
              side.float.h = Math.max(200, from.h + dy);
            });
          }}
        />
      </div>
    );
  }
  return (
    <div ref={ref} className="vn-side" style={{ width: snap.width }}>
      <div
        className="vn-side__edge"
        title="drag to resize"
        onPointerDown={(event) => {
          const from = side.width;
          drag(event, (dx) => (side.width = Math.max(260, Math.min(window.innerWidth - 200, from - dx))));
        }}
      />
      {bar}
      {children}
    </div>
  );
}

/** A titled block of the side column that folds away; `id` is what its state is remembered under. */
export function Section({ id, title, note, children }: { id: string; title: ReactNode; note?: ReactNode; children: ReactNode }) {
  const open = useSnapshot(side).closed[id] !== true;
  return (
    <div className={open ? "vn-section" : "vn-section is-closed"} data-vn-section={id}>
      <button type="button" className="vn-section__head" onClick={() => (side.closed[id] = open)} title={open ? "fold" : "unfold"}>
        <span className="vn-section__mark">{open ? "▾" : "▸"}</span>
        <span className="ui-caption">{title}</span>
        <span className="vn-spacer" />
        {note ? <span className="vn-section__note">{note}</span> : null}
      </button>
      {open ? children : null}
    </div>
  );
}
