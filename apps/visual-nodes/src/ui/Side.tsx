// The properties panel's frame. It lies over the canvas and is as tall as what
// is open in it: pinned to the top right corner, floating (drag its bar),
// collapsed to a button, or in a browser window of its own. And Section, a
// titled block that folds away. All but the window is remembered.
import { useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useSnapshot } from "valtio";
import { call, countRender, side } from "./store.ts";

function drag(event: React.PointerEvent, onMove: (dx: number, dy: number) => void) {
  if (event.button !== 0) return;
  event.preventDefault();
  const start = { x: event.clientX, y: event.clientY };
  const move = (next: PointerEvent) => {
    // The button came up where this page could not hear it.
    if ((next.buttons & 1) === 0) return up();
    onMove(next.clientX - start.x, next.clientY - start.y);
  };
  const up = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
}

/** The panel's own window, while side.mode is "window". */
let popup: Window | null = null;

/** Opens the window at the panel's size now. Must run inside a click, or the browser blocks it. */
function popOut(panel: HTMLElement): void {
  const opened = window.open("", "vn-panel", `popup,width=${panel.offsetWidth},height=${panel.offsetHeight}`);
  if (!opened) return;
  const doc = opened.document;
  // Written, not left blank: a blank window's document is in quirks mode.
  doc.open();
  doc.write("<!doctype html><html lang='en'><head><title>Visual Nodes: properties</title></head><body></body></html>");
  doc.close();
  for (const sheet of document.querySelectorAll<HTMLElement>("style, link[rel=stylesheet]")) {
    const copy = doc.importNode(sheet, true);
    if (sheet instanceof HTMLLinkElement) copy.setAttribute("href", sheet.href);
    doc.head.append(copy);
  }
  // Undo and redo are the canvas's shortcuts, and it does not hear this window's keys.
  opened.addEventListener("keydown", (event) => {
    const target = event.target as HTMLElement;
    if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z" || target.isContentEditable || /^(INPUT|TEXTAREA)$/.test(target.tagName)) return;
    event.preventDefault();
    void call(event.shiftKey ? "history_redo" : "history_undo");
  });
  opened.addEventListener("pagehide", () => {
    if (popup !== opened) return;
    popup = null;
    side.mode = "pinned";
  });
  popup = opened;
  side.mode = "window";
}

function popIn(): void {
  const closing = popup;
  popup = null;
  side.mode = "pinned";
  closing?.close();
}

// The window cannot outlive the page that draws into it.
window.addEventListener("pagehide", () => popup?.close());

let openAs: "pinned" | "floating" = "pinned";

/** Collapse the panel, or open it again the way it was. In its own window it is left alone. */
export function togglePanel(): void {
  if (side.mode === "window") return;
  if (side.mode === "collapsed") side.mode = openAs;
  else {
    openAs = side.mode;
    side.mode = "collapsed";
  }
}

export function Side({ children }: { children: ReactNode }) {
  countRender("Side");
  const snap = useSnapshot(side);
  if (snap.mode === "window" && popup) {
    return createPortal(
      <div className="vn-side is-window">
        <div className="vn-side__bar">
          <span className="vn-spacer" />
          <button type="button" className="vn-flag" title="pin over the canvas again" onClick={popIn}>
            ⇤
          </button>
        </div>
        {children}
      </div>,
      popup.document.body,
    );
  }
  if (snap.mode === "collapsed") {
    return (
      <div className="vn-side is-collapsed">
        <button type="button" className="vn-flag" title="show the panel (P)" onClick={togglePanel}>
          «
        </button>
      </div>
    );
  }
  const floating = snap.mode === "floating";
  return (
    <div
      className={floating ? "vn-side is-floating" : "vn-side"}
      style={floating ? { left: snap.float.x, top: snap.float.y, width: snap.width, maxHeight: `calc(100vh - ${snap.float.y + 8}px)` } : { width: snap.width }}
    >
      <div
        className="vn-side__edge"
        title="drag to resize"
        onPointerDown={(event) => {
          const from = side.width;
          // Pinned, the right side stays put; floating, the left one does.
          drag(event, (dx) => (side.width = Math.max(260, Math.min(window.innerWidth - 40, from + (floating ? dx : -dx)))));
        }}
      />
      <div
        className="vn-side__bar"
        onPointerDown={
          floating
            ? (event) => {
                if ((event.target as HTMLElement).closest("button")) return;
                const from = { x: side.float.x, y: side.float.y };
                drag(event, (dx, dy) => {
                  side.float.x = Math.max(0, Math.min(window.innerWidth - 80, from.x + dx));
                  side.float.y = Math.max(0, Math.min(window.innerHeight - 160, from.y + dy));
                });
              }
            : undefined
        }
      >
        <span className="vn-spacer" />
        <button type="button" className="vn-flag" title="open in a separate window" onClick={(event) => popOut(event.currentTarget.closest<HTMLElement>(".vn-side")!)}>
          ↗
        </button>
        <button type="button" className="vn-flag" title={floating ? "pin to the corner" : "float: drag it anywhere"} onClick={() => (side.mode = floating ? "pinned" : "floating")}>
          {floating ? "⇥" : "⧉"}
        </button>
        <button type="button" className="vn-flag" title="collapse (P)" onClick={togglePanel}>
          »
        </button>
      </div>
      {children}
    </div>
  );
}

/** A titled block of the panel that folds away; `id` is what its state is remembered under. */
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
