// The right-hand panel: the selected node's params, or the graph's settings
// and live signals when nothing is selected. Each param is its own component
// reading only its own value, so dragging one re-renders that row alone.
import { useEffect, useRef, useState } from "react";
import { type Editor, useValue } from "tldraw";
import { useSnapshot } from "valtio";
import type { ParamValue } from "../runtime/doc.ts";
import type { ParamSpec } from "../runtime/ops/kit.ts";
import { NODE_TYPE } from "./canvas/layout.ts";
import { CodeField } from "./CodeField.tsx";
import { Button, Chooser, NumberBox, Swatch, TextField, Toggle } from "./controls.tsx";
import { call, client, countRender, graph, newGesture, onMonitor, send } from "./store.ts";

function show(value: ParamValue | undefined): string {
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
    case "color": {
      const rgba = value as number[];
      return (
        <div className="vn-param__vector">
          <Swatch rgb={rgba} newGesture={newGesture} onChange={(rgb, gesture) => set([...rgb, rgba[3]], gesture)} />
          <NumberBox label="alpha" value={rgba[3]} min={0} max={1} onChange={(alpha, gesture) => set([rgba[0], rgba[1], rgba[2], alpha], gesture)} newGesture={newGesture} />
        </div>
      );
    }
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

function ParamRow({ nodeId, spec }: { nodeId: string; spec: ParamSpec }) {
  countRender("ParamRow");
  const snap = useSnapshot(graph);
  const node = snap.doc.nodes[nodeId];
  const [open, setOpen] = useState(false);
  if (!node) return null;
  const stored = node.params[spec.name] as ParamValue | undefined;
  const value = stored ?? spec.default;
  const expr = node.exprs[spec.name];
  const error = snap.info[nodeId]?.exprErrors[spec.name];
  const canMap = spec.kind !== "text";
  const showExpr = canMap && (open || expr !== undefined);
  return (
    <div className={stored !== undefined || expr !== undefined ? "vn-param is-set" : "vn-param"}>
      <div className="vn-param__main">
        <span
          className="vn-param__name"
          title={stored !== undefined ? "double-click to reset to the default" : spec.name}
          onDoubleClick={() => void send([{ op: "setParam", id: nodeId, param: spec.name, value: null }])}
        >
          {spec.name}
        </span>
        <div className="vn-param__control">{expr !== undefined ? <LiveValue nodeId={nodeId} param={spec.name} /> : <ValueControl nodeId={nodeId} spec={spec} value={value as ParamValue} />}</div>
        {canMap ? (
          <button type="button" className={expr !== undefined ? "vn-param__fx is-on" : "vn-param__fx"} title="map this param with an expression" onClick={() => setOpen(!showExpr)}>
            fx
          </button>
        ) : null}
      </div>
      {showExpr ? (
        <div className="vn-param__expr">
          <TextField
            mono
            invalid={Boolean(error)}
            value={expr ?? ""}
            placeholder={spec.kind === "float" || spec.kind === "int" ? 'sin(t), v * sig("midi/cc/1"), lfo1.sine' : "[x, y] of numbers"}
            onCommit={(text) => {
              void send([{ op: "setExpr", id: nodeId, param: spec.name, expr: text.trim() === "" ? null : text }]);
              if (text.trim() === "") setOpen(false);
            }}
          />
          {error ? <div className="vn-param__error">{error}</div> : null}
        </div>
      ) : null}
    </div>
  );
}

/** The source of a wgsl node. Local text until applied (Cmd/Ctrl+Enter, or the button). */
function CodeEditor({ nodeId }: { nodeId: string }) {
  countRender("CodeEditor");
  const snap = useSnapshot(graph);
  const saved = snap.doc.nodes[nodeId]?.code ?? "";
  const info = snap.info[nodeId];
  const [draft, setDraft] = useState(saved);
  const lastSaved = useRef(saved);
  // Follow the document (undo, an agent's edit) unless there are unapplied edits here.
  useEffect(() => {
    setDraft((current) => (current === lastSaved.current ? saved : current));
    lastSaved.current = saved;
  }, [saved]);
  const dirty = draft !== saved;
  const applyCode = () => {
    if (dirty) void send([{ op: "setCode", id: nodeId, code: draft }]);
  };
  return (
    <div className="vn-code">
      <div className="vn-code__bar">
        <span className="ui-caption">wgsl</span>
        <span className="vn-code__hint">{dirty ? "edited" : info?.error ? "error" : "running"}</span>
        <Button onClick={applyCode} disabled={!dirty} tone="select" title="compile and run (Cmd/Ctrl+Enter)">
          Apply
        </Button>
      </div>
      <CodeField value={draft} language="wgsl" onChange={setDraft} onApply={applyCode} />
      {info?.diagnostics.length ? (
        <div className="vn-code__errors">
          {info.diagnostics.map((item, index) => (
            <div key={index}>
              <b>line {item.line}</b> {item.message}
            </div>
          ))}
        </div>
      ) : info?.error ? (
        <div className="vn-code__errors">{info.error}</div>
      ) : null}
      <div className="vn-code__help">
        <code>fn top(uv) -&gt; vec4f</code>. Fields of <code>struct Params</code> become params (<code>// @min @max @default @color @bool @enum a,b</code>). Read <code>globals.time</code>, <code>globals.resolution</code>,{" "}
        <code>textureSample(in0, smp, uv)</code>.
      </div>
    </div>
  );
}

interface TypeFile {
  code: string;
  path: string;
  editable: boolean;
}
interface Written {
  diagnostics: { line: number; column: number; message: string }[];
  loaded: boolean;
  problem: string | null;
}

/**
 * The TypeScript of a script node's type, read from its file through the dev
 * server. Applying writes the file, which swaps the type in every node of it.
 */
function TypeCode({ type }: { type: string }) {
  countRender("TypeCode");
  const snap = useSnapshot(graph);
  // A new object whenever the type's file is loaded again (an edit here, in an editor, or by an agent).
  const def = snap.types.find((entry) => entry.type === type);
  const [file, setFile] = useState<TypeFile | null>(null);
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState<Written | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const savedRef = useRef("");
  useEffect(() => {
    let stale = false;
    client()
      .call<TypeFile>("script_type_read", { type })
      .then(
        (read) => {
          if (stale) return;
          // Follow the file unless there are unapplied edits here.
          setDraft((current) => (current === savedRef.current ? read.code : current));
          savedRef.current = read.code;
          setFile(read);
          setFailure(null);
        },
        (error: Error) => !stale && setFailure(error.message),
      );
    return () => {
      stale = true;
    };
  }, [type, def]);
  if (failure) return <div className="vn-panel__note">{failure}</div>;
  if (!file) return null;
  if (!file.editable) {
    return (
      <div className="vn-code">
        <div className="vn-code__bar">
          <span className="ui-caption">{file.path}</span>
          <span className="vn-code__hint">built in, read only</span>
        </div>
        <CodeField value={file.code} language="typescript" readOnly />
        <div className="vn-code__help">
          A built-in op, written with TypeGPU: the <code>fragment</code> function is compiled to WGSL. Edit the file in your editor (the page reloads), or copy it to make a new op.
        </div>
      </div>
    );
  }
  const dirty = draft !== file.code;
  const applyCode = () => {
    if (!dirty) return;
    client()
      .call<Written>("script_type_write", { type, code: draft })
      .then(setResult, (error: Error) => setResult({ diagnostics: [], loaded: false, problem: error.message }));
  };
  const problem = snap.typeProblems[type] ?? (result && !result.loaded ? result.problem : null);
  return (
    <div className="vn-code">
      <div className="vn-code__bar">
        <span className="ui-caption">{file.path}</span>
        <span className="vn-code__hint">{dirty ? "edited" : problem || result?.diagnostics.length ? "error" : "running"}</span>
        <Button onClick={applyCode} disabled={!dirty} tone="select" title="save the file, type-check it and swap it in (Cmd/Ctrl+Enter)">
          Apply
        </Button>
      </div>
      <CodeField value={draft} language="typescript" onChange={setDraft} onApply={applyCode} />
      {problem || (!dirty && result?.diagnostics.length) ? (
        <div className="vn-code__errors">
          {problem ? <div>{problem}</div> : null}
          {(result?.diagnostics ?? []).map((item, index) => (
            <div key={index}>
              <b>
                line {item.line}:{item.column}
              </b>{" "}
              {item.message}
            </div>
          ))}
        </div>
      ) : null}
      <div className="vn-code__help">
        This file is the <code>{type}</code> type: every {type} node runs it, in any project. Saving it here, in your editor or through <code>script_type_write</code> restarts those nodes and nothing else.
      </div>
    </div>
  );
}

/** How to read a script node from elsewhere, with its channels' live values. */
function ChannelList({ nodeId, names }: { nodeId: string; names: readonly string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(
    () =>
      onMonitor((frame) => {
        const values = frame.channels?.[nodeId];
        if (!ref.current || !values) return;
        for (const cell of ref.current.querySelectorAll<HTMLElement>("[data-channel]")) cell.textContent = show(values[cell.dataset.channel!]);
      }),
    [nodeId],
  );
  return (
    <>
      <div className="vn-panel__head">
        <span className="ui-caption">Channels</span>
      </div>
      <div ref={ref} className="vn-signals">
        {names.map((name) => (
          <div key={name} className="vn-signal">
            <code>
              {nodeId}.{name}
            </code>
            <span data-channel={name} />
          </div>
        ))}
      </div>
      <div className="vn-panel__note">
        Type these into any param's <b>fx</b> expression. The reader is joined to this node by a dotted line, and this node runs first each frame.
      </div>
    </>
  );
}

/** A comment's text, as text. Committed when focus leaves or with Cmd/Ctrl+Enter. */
function CommentPanel({ nodeId }: { nodeId: string }) {
  const snap = useSnapshot(graph);
  const node = snap.doc.nodes[nodeId];
  const specs = snap.info[nodeId]?.params ?? [];
  const textSpec = specs.find((spec) => spec.name === "text");
  const formatSpec = specs.find((spec) => spec.name === "format");
  const saved = String(node?.params.text ?? textSpec?.default ?? "");
  const [draft, setDraft] = useState(saved);
  useEffect(() => setDraft(saved), [saved]);
  const commit = () => {
    if (draft !== saved) void send([{ op: "setParam", id: nodeId, param: "text", value: draft }]);
  };
  return (
    <>
      <div className="vn-params">{formatSpec ? <ParamRow nodeId={nodeId} spec={formatSpec as ParamSpec} /> : null}</div>
      <textarea
        className="vn-comment__source"
        spellCheck={false}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          event.stopPropagation();
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) commit();
        }}
      />
      <div className="vn-panel__note">Double-click the note on the canvas to edit it there. Drag its corners to resize it.</div>
    </>
  );
}

function NodePanel({ nodeId }: { nodeId: string }) {
  countRender("NodePanel");
  const snap = useSnapshot(graph);
  const node = snap.doc.nodes[nodeId];
  const info = snap.info[nodeId];
  if (!node) return null;
  const isOutput = snap.doc.output === nodeId;
  return (
    <>
      <div className="vn-panel__head">
        <TextField value={nodeId} onCommit={(to) => void send([{ op: "renameNode", id: nodeId, to: to.trim() }])} />
        <span className="vn-panel__type">{node.type}</span>
      </div>
      <div className="vn-panel__row">
        {info?.kind === "script" || info?.kind === "comment" ? null : (
          <>
            <Toggle on={isOutput} onChange={(on) => void send([{ op: "setOutput", id: on ? nodeId : null }])} title="show this node in the viewer">
              Output
            </Toggle>
            <Toggle on={node.bypass === true} onChange={(on) => void send([{ op: "setBypass", id: nodeId, bypass: on }])} title="pass the first input through">
              Bypass
            </Toggle>
          </>
        )}
        <span className="vn-spacer" />
        <Button onClick={() => void send([{ op: "removeNode", id: nodeId }])} title="delete this node">
          Delete
        </Button>
      </div>
      {info?.error && info.kind !== "wgsl" ? <div className="vn-panel__error">{info.error}</div> : null}
      {info?.kind === "comment" ? (
        <CommentPanel nodeId={nodeId} />
      ) : info && info.params.length > 0 ? (
        <div className="vn-params">
          {info.params.map((spec) => (
            <ParamRow key={spec.name} nodeId={nodeId} spec={spec as ParamSpec} />
          ))}
        </div>
      ) : info?.kind === "feedback" ? (
        <div className="vn-panel__note">Shows its input one frame late. Wire a later node back into it to make a loop.</div>
      ) : null}
      {info?.kind === "wgsl" ? <CodeEditor key={nodeId} nodeId={nodeId} /> : null}
      {info?.kind === "script" ? (
        <>
          <ChannelList nodeId={nodeId} names={info.channels} />
          <TypeCode key={node.type} type={node.type} />
        </>
      ) : null}
      {info?.kind === "shader" ? <TypeCode key={node.type} type={node.type} /> : null}
    </>
  );
}

/** Signals and their values, rebuilt only when the set of names changes. */
function SignalList() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let names = "";
    const cells = new Map<string, HTMLElement>();
    return onMonitor((frame) => {
      const root = ref.current;
      if (!root) return;
      const keys = Object.keys(frame.signals).sort();
      if (keys.join("|") !== names) {
        names = keys.join("|");
        cells.clear();
        root.replaceChildren(
          ...keys.map((key) => {
            const row = document.createElement("div");
            row.className = "vn-signal";
            const name = document.createElement("code");
            name.textContent = `sig("${key}")`;
            const value = document.createElement("span");
            cells.set(key, value);
            row.append(name, value);
            return row;
          }),
        );
      }
      for (const key of keys) cells.get(key)!.textContent = frame.signals[key].toFixed(3);
    });
  }, []);
  return <div ref={ref} className="vn-signals" />;
}

function GraphPanel() {
  countRender("GraphPanel");
  const snap = useSnapshot(graph);
  const [width, height] = snap.doc.resolution;
  const setSize = (w: number, h: number) => void call("resolution_set", { width: w, height: h });
  return (
    <>
      <div className="vn-panel__head">
        <span className="ui-caption">Graph</span>
      </div>
      <div className="vn-params">
        <div className="vn-param">
          <div className="vn-param__main">
            <span className="vn-param__name">resolution</span>
            <div className="vn-param__control vn-param__vector">
              <TextField value={String(width)} onCommit={(text) => setSize(Number(text), height)} />
              <TextField value={String(height)} onCommit={(text) => setSize(width, Number(text))} />
            </div>
          </div>
        </div>
      </div>
      <div className="vn-panel__note">
        <b>Tab</b> or double-click the canvas to add a node (with a node selected, the new one is wired after it). Drag from a port to connect; right-click a wire or an input to disconnect. Select a node to edit its params; <b>fx</b> maps a
        param to an expression, which can read a script node's channels by name (<code>lfo1.sine</code>).
      </div>
      <div className="vn-panel__head">
        <span className="ui-caption">Signals</span>
      </div>
      <SignalList />
      <div className="vn-panel__note">
        Expressions read these with <code>sig("name")</code>. Agents and other programs add their own with <code>signals_set</code>.
      </div>
    </>
  );
}

export function Inspector({ editor }: { editor: Editor }) {
  countRender("Inspector");
  const selected = useValue(
    "selected node",
    () => {
      const shape = editor.getOnlySelectedShape();
      return shape && shape.type === NODE_TYPE ? (shape.props as { nodeId: string }).nodeId : null;
    },
    [editor],
  );
  return <div className="vn-panel">{selected ? <NodePanel nodeId={selected} /> : <GraphPanel />}</div>;
}
