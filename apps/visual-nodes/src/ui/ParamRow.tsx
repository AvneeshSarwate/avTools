// One param of a node: its name, its control or its function's live value, and
// the fx switch. The properties panel lists these, and a script type's own
// Panel places them as it likes (`node.Param`).
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSnapshot } from "valtio";
import type { ParamValue } from "../runtime/doc.ts";
import type { ParamSpec } from "../runtime/ops/kit.ts";
import { Chooser, NumberBox, Swatch, TextField, Toggle } from "./controls.tsx";
import { ExprField } from "./ExprField.tsx";
import { countRender, graph, newGesture, onMonitor, send } from "./store.ts";

export function show(value: ParamValue | undefined): string {
  if (Array.isArray(value)) return value.map((n) => n.toFixed(3)).join(", ");
  if (typeof value === "number") return value.toFixed(3);
  return String(value ?? "");
}

/** The live value of an expression-driven param, written straight to the DOM from monitor frames. */
function LiveValue({ nodeId, param }: { nodeId: string; param: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(
    () =>
      onMonitor((frame) => {
        if (ref.current) ref.current.textContent = show(frame.exprs[nodeId]?.[param]);
      }),
    [nodeId, param],
  );
  return <span ref={ref} className="vn-param__live" />;
}

/** The colour last copied, alpha included, for any colour param to paste. */
let copiedColor: number[] | null = null;

function ColorControl({ rgba, set }: { rgba: number[]; set: (next: number[], gesture?: string) => void }) {
  /** Where the copy and paste menu is open, and in which window: the panel may be popped out. */
  const [menu, setMenu] = useState<{ x: number; y: number; body: HTMLElement } | null>(null);
  const item = (label: string, run: () => void, disabled = false) => (
    <button
      type="button"
      className="vn-menu__item"
      disabled={disabled}
      onClick={() => {
        run();
        setMenu(null);
      }}
    >
      {label}
    </button>
  );
  return (
    <div className="vn-param__vector">
      <Swatch rgb={rgba} newGesture={newGesture} onChange={(rgb, gesture) => set([...rgb, rgba[3]], gesture)} onMenu={(event) => setMenu({ x: event.clientX, y: event.clientY, body: event.currentTarget.ownerDocument.body })} />
      <NumberBox label="alpha" value={rgba[3]} min={0} max={1} onChange={(alpha, gesture) => set([rgba[0], rgba[1], rgba[2], alpha], gesture)} newGesture={newGesture} />
      {menu
        ? createPortal(
            <div
              className="vn-menu__scrim"
              tabIndex={-1}
              ref={(scrim) => scrim?.focus()}
              onPointerDown={(event) => event.target === event.currentTarget && setMenu(null)}
              onContextMenu={(event) => event.preventDefault()}
              onKeyDown={(event) => {
                event.stopPropagation();
                if (event.key === "Escape") setMenu(null);
              }}
            >
              <div className="vn-menu" style={{ left: `min(${menu.x}px, 100vw - 130px)`, top: `min(${menu.y}px, 100vh - 70px)` }}>
                {item("Copy colour", () => (copiedColor = [...rgba]))}
                {item("Paste colour", () => copiedColor && set([...copiedColor]), copiedColor === null)}
              </div>
            </div>,
            menu.body,
          )
        : null}
    </div>
  );
}

function ValueControl({ nodeId, spec, value }: { nodeId: string; spec: ParamSpec; value: ParamValue }) {
  const set = (next: ParamValue, gesture?: string) => void send([{ op: "setParam", id: nodeId, param: spec.name, value: next }], gesture);
  switch (spec.kind) {
    case "float":
    case "int":
      return <NumberBox value={Number(value)} min={spec.min} max={spec.max} step={spec.kind === "float" ? spec.step : 1} integer={spec.kind === "int"} onChange={set} newGesture={newGesture} />;
    case "bool":
      return (
        <Toggle on={value === true} onChange={(on) => set(on)}>
          {value === true ? "on" : "off"}
        </Toggle>
      );
    case "enum":
      return <Chooser value={String(value)} options={spec.options} onChange={(option) => set(option)} />;
    case "text":
      return <TextField value={String(value)} onCommit={(text) => set(text)} />;
    case "color":
      return <ColorControl rgba={value as number[]} set={set} />;
    default: {
      const vector = value as number[];
      return (
        <div className="vn-param__vector">
          {vector.map((component, index) => (
            <NumberBox key={index} value={component} min={spec.min} max={spec.max} onChange={(next, gesture) => set(vector.map((old, i) => (i === index ? next : old)), gesture)} newGesture={newGesture} />
          ))}
        </div>
      );
    }
  }
}

/** `label` replaces the name shown; `compact` is the quieter row custom panels use (its fx button shows on hover). */
export function ParamRow({ nodeId, spec, label, compact }: { nodeId: string; spec: ParamSpec; label?: string; compact?: boolean }) {
  countRender("ParamRow");
  const snap = useSnapshot(graph);
  const node = snap.doc.nodes[nodeId];
  if (!node) return null;
  const stored = node.params[spec.name] as ParamValue | undefined;
  const value = stored ?? spec.default;
  const expr = node.exprs[spec.name];
  const error = snap.info[nodeId]?.exprErrors[spec.name];
  const canMap = spec.kind !== "text";
  // The value and the function are both kept; fx picks the one in use. A param
  // that never had a function starts with one that gives the value it has.
  const kept = node.exprsOff?.[spec.name];
  const setExpr = (next: string | null, off = false) => void send([{ op: "setExpr", id: nodeId, param: spec.name, expr: next, ...(off ? { off } : {}) }]);
  const switchFx = () => (expr !== undefined ? setExpr(expr, true) : setExpr(kept ?? JSON.stringify(value)));
  return (
    <div className={["vn-param", stored !== undefined || expr !== undefined ? "is-set" : "", compact ? "is-compact" : ""].filter(Boolean).join(" ")}>
      <div className="vn-param__main">
        <span
          className="vn-param__name"
          title={stored !== undefined ? `${spec.name} (double-click to reset to the default)` : spec.name}
          onDoubleClick={() => void send([{ op: "setParam", id: nodeId, param: spec.name, value: null }])}
        >
          {label ?? spec.name}
        </span>
        <div className="vn-param__control">{expr !== undefined ? <LiveValue nodeId={nodeId} param={spec.name} /> : <ValueControl nodeId={nodeId} spec={spec} value={value as ParamValue} />}</div>
        {canMap ? (
          <button type="button" className={expr !== undefined ? "vn-param__fx is-on" : kept !== undefined ? "vn-param__fx is-kept" : "vn-param__fx"} title={expr !== undefined ? "use the plain value (the function is kept)" : kept !== undefined ? `use the function: ${kept}` : "use a function"} onClick={switchFx}>
            fx
          </button>
        ) : null}
      </div>
      {canMap && expr !== undefined ? (
        <div className="vn-param__expr">
          <ExprField
            key={nodeId}
            nodeId={nodeId}
            spec={spec}
            invalid={Boolean(error)}
            value={expr}
            placeholder={spec.kind === "float" || spec.kind === "int" ? 'sin(t), v * sig("midi/cc/1"), lfo1.sine' : "[x, y] of numbers"}
            onCommit={(text) => setExpr(text.trim() === "" ? null : text)}
          />
          {error ? <div className="vn-param__error">{error}</div> : null}
        </div>
      ) : null}
    </div>
  );
}
