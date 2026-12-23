// The one-line editor of a param's function. CodeMirror parses it (its parser
// copes with half-typed code) and the names in it are coloured by what they
// mean here: the param's own value, time, a built-in, a script node, one of
// its channels, or nothing at all. Hovering a name says what it is and shows
// its value now.
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { syntaxTree } from "@codemirror/language";
import { EditorState, Prec, StateEffect } from "@codemirror/state";
import { Decoration, type DecorationSet, EditorView, hoverTooltip, keymap, placeholder as placeholderText, ViewPlugin, type ViewUpdate } from "@codemirror/view";
import { useEffect, useRef } from "react";
import { useSnapshot } from "valtio";
import type { ParamSpec } from "../runtime/ops/kit.ts";
import { HELPER_HELP, nameKind } from "../runtime/expr.ts";
import { graph, monitor, onMonitor } from "./store.ts";

type Look = "value" | "time" | "signal" | "builtin" | "node" | "channel" | "unknown" | "number" | "string";
interface Token {
  from: number;
  to: number;
  look: Look;
  /** What a hover says; read again as values change. */
  hint?: () => string;
}

const MATH_HELP: Record<string, string> = {
  sin: "sin(x): -1 to 1; x in radians, one turn is 2 * PI",
  cos: "cos(x): -1 to 1; x in radians, one turn is 2 * PI",
  tan: "tan(x): x in radians",
  atan2: "atan2(y, x): the angle of a point, in radians",
  abs: "abs(x): x without its sign",
  min: "min(a, b, ...): the smallest",
  max: "max(a, b, ...): the largest",
  pow: "pow(x, n): x to the power n",
  sqrt: "sqrt(x): square root",
  exp: "exp(x): e to the power x",
  log: "log(x): natural logarithm",
  floor: "floor(x): rounded down",
  ceil: "ceil(x): rounded up",
  round: "round(x): to the nearest whole number",
  sign: "sign(x): -1, 0 or 1",
  hypot: "hypot(x, y, ...): length",
  random: "random(): 0 to 1, a new one every frame",
};

const show = (value: unknown): string => (Array.isArray(value) ? `[${value.map(show).join(", ")}]` : typeof value === "number" ? String(Number(value.toFixed(3))) : String(value));

function builtinHelp(name: string): string {
  if (name in HELPER_HELP) return HELPER_HELP[name as keyof typeof HELPER_HELP];
  const value = (Math as unknown as Record<string, unknown>)[name];
  return typeof value === "number" ? `${name} = ${show(value)}` : (MATH_HELP[name] ?? `${name}(...): JavaScript's Math.${name}`);
}

/** Every name, number and string worth a colour, in order. */
function tokens(state: EditorState, nodeId: string, spec: ParamSpec): Token[] {
  const text = (at: { from: number; to: number }) => state.sliceDoc(at.from, at.to);
  // A name the expression declares itself (an arrow function's param) is its own, anywhere in it, as in refs.ts.
  const own = new Set<string>();
  const tree = syntaxTree(state);
  tree.iterate({ enter: (at) => void (at.name === "VariableDefinition" && own.add(text(at))) });
  const found: Token[] = [];
  tree.iterate({
    enter: (at) => {
      const { from, to } = at;
      const add = (look: Look, hint?: () => string) => void found.push({ from, to, look, hint });
      if (at.name === "Number") add("number");
      else if (at.name === "String" || at.name === "TemplateString") add("string");
      else if (at.name === "VariableName") {
        const name = text(at);
        if (own.has(name)) return;
        const kind = nameKind(name);
        if (kind === "value") add(kind, () => `v: this param's own value, ${show(graph.doc.nodes[nodeId]?.params[spec.name] ?? spec.default)} (fx off to change it)`);
        else if (kind === "time") add(kind, () => ({ t: "t: seconds since the start", dt: "dt: seconds since the last frame", frame: "frame: how many frames have been drawn" })[name] ?? name);
        else if (kind === "builtin") add(kind, () => builtinHelp(name));
        else if (kind === "signal") {
          const argument = at.node.parent?.getChild("ArgList")?.getChild("String");
          const signal = argument ? text(argument).slice(1, -1) : null;
          add(kind, () => (signal === null ? 'sig("name", fallback): a live signal' : `signal ${signal}: ${monitor.frame && signal in monitor.frame.signals ? show(monitor.frame.signals[signal]) : "not received yet, so the fallback (0 if none)"}`));
        } else if (graph.doc.nodes[name]) {
          const type = graph.doc.nodes[name].type;
          if (graph.info[name]?.kind === "script") add("node", () => `${name} (${type}): ${Object.entries(monitor.frame?.channels[name] ?? {}).map(([channel, value]) => `${channel} ${show(value)}`).join(", ")}`);
          else add("unknown", () => `${name} is a ${type} node; only script nodes have channels to read`);
        } else if (!(name in globalThis)) add("unknown", () => `nothing is called ${name}`);
      } else if (at.name === "PropertyName" && at.node.parent?.name === "MemberExpression") {
        const object = at.node.parent.firstChild;
        const id = object?.name === "VariableName" ? text(object) : "";
        if (own.has(id) || nameKind(id) !== null || !graph.doc.nodes[id]) return;
        const info = graph.info[id];
        if (info?.kind !== "script") return;
        const channel = text(at);
        if (info.channels.includes(channel)) add("channel", () => `${id}.${channel}: ${show(monitor.frame?.channels[id]?.[channel] ?? "no value yet")}`);
        else add("unknown", () => `${id} has no channel ${channel} (it has: ${info.channels.join(", ")})`);
      }
    },
  });
  return found;
}

/** The nodes changed: names may mean something else now. */
const recolour = StateEffect.define<null>();

function colours(read: (state: EditorState) => Token[]) {
  const make = (view: EditorView) => Decoration.set(read(view.state).map(({ from, to, look }) => Decoration.mark({ class: `vn-expr--${look}` }).range(from, to)));
  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;
      constructor(view: EditorView) {
        this.decorations = make(view);
      }
      update(update: ViewUpdate) {
        const asked = update.transactions.some((step) => step.effects.some((effect) => effect.is(recolour)));
        if (asked || update.docChanged || syntaxTree(update.startState) !== syntaxTree(update.state)) this.decorations = make(update.view);
      }
    },
    { decorations: (plugin) => plugin.decorations },
  );
}

function hints(read: (state: EditorState) => Token[]) {
  return hoverTooltip((view, pos, side) => {
    const token = read(view.state).find(({ from, to, hint }) => hint && (pos > from || (pos === from && side >= 0)) && (pos < to || (pos === to && side < 0)));
    if (!token?.hint) return null;
    const { from, to, hint } = token;
    return {
      pos: from,
      end: to,
      above: true,
      create: () => {
        const dom = view.dom.ownerDocument.createElement("div");
        dom.className = "vn-expr__hint";
        const write = () => {
          const next = hint();
          if (dom.textContent !== next) dom.textContent = next;
        };
        write();
        const stop = onMonitor(write);
        return { dom, destroy: () => void stop() };
      },
    };
  }, { hoverTime: 200 });
}

/** Committed with Enter or when focus leaves; Escape puts the old text back. Follows `value` when not being edited. */
export function ExprField({ nodeId, spec, value, placeholder, invalid, onCommit }: { nodeId: string; spec: ParamSpec; value: string; placeholder: string; invalid: boolean; onCommit: (text: string) => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const latest = useRef({ nodeId, spec, value, onCommit });
  latest.current = { nodeId, spec, value, onCommit };
  // What names mean depends on which nodes there are and on their channels.
  const { info } = useSnapshot(graph);
  const names = Object.entries(info).map(([id, node]) => `${id}:${node.kind}:${node.channels.join()}`).join("|");

  useEffect(() => {
    const read = (state: EditorState) => tokens(state, latest.current.nodeId, latest.current.spec);
    const leave = (view: EditorView) => {
      view.contentDOM.blur();
      return true;
    };
    const view = new EditorView({
      parent: hostRef.current!,
      doc: latest.current.value,
      extensions: [
        Prec.highest(
          keymap.of([
            { key: "Enter", run: leave },
            {
              key: "Escape",
              run: (view) => {
                view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: latest.current.value } });
                return leave(view);
              },
            },
          ]),
        ),
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        javascript(),
        colours(read),
        hints(read),
        placeholderText(placeholder),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ "aria-label": `function of ${spec.name}` }),
        EditorView.domEventHandlers({
          blur: (_event, view) => {
            const text = view.state.doc.toString();
            if (text !== latest.current.value) latest.current.onCommit(text);
          },
        }),
      ],
    });
    viewRef.current = view;
    return () => view.destroy();
    // The editor is made once; `value` and the names are followed below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (view && !view.hasFocus && view.state.doc.toString() !== value) view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } });
  }, [value]);
  useEffect(() => viewRef.current?.dispatch({ effects: recolour.of(null) }), [names]);

  // Keys typed here are the editor's: the canvas must not see them as shortcuts.
  return <div ref={hostRef} className={invalid ? "vn-expr is-invalid" : "vn-expr"} onKeyDown={(event) => event.stopPropagation()} onKeyUp={(event) => event.stopPropagation()} />;
}
