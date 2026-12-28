// A script type's own UI: its Panel and Preview components, mounted here and
// given a NodeHandle, their one way to the node. The components are ordinary
// React, free to render and listen to anything. What they throw is caught
// here, shown in place and reported to the runtime so it reaches `problems`.
import { Component, useMemo, type ComponentType, type ReactNode } from "react";
import { proxy, useSnapshot } from "valtio";
import type { ParamValue } from "../runtime/doc.ts";
import type { ParamSpec } from "../runtime/ops/kit.ts";
import type { NodeHandle } from "../runtime/script.ts";
import { ParamRow } from "./ParamRow.tsx";
import { PictureCanvas } from "./PictureCanvas.tsx";
import { call, engine, graph, newGesture, send } from "./store.ts";

type Part = "Panel" | "Preview";
type View = ComponentType<{ node: NodeHandle }>;

function scriptDef(type: string) {
  const def = engine()?.runtime.types.get(type);
  return def?.kind === "script" ? def : null;
}

function makeHandle(id: string): NodeHandle {
  // A reactive copy of what the type says its UI-side store starts as.
  const start = scriptDef(graph.doc.nodes[id]?.type ?? "")?.ui;
  const store = proxy(start !== null && typeof start === "object" ? (JSON.parse(JSON.stringify(start)) as object) : {});
  return {
    id,
    ui: store,
    useUi: () => useSnapshot(store),
    useParams() {
      const snap = useSnapshot(graph);
      const set = snap.doc.nodes[id]?.params ?? {};
      const out: Record<string, unknown> = {};
      for (const spec of snap.info[id]?.params ?? []) out[spec.name] = set[spec.name] ?? spec.default;
      return out;
    },
    useState() {
      const node = useSnapshot(graph).doc.nodes[id];
      return node?.state !== undefined ? node.state : scriptDef(node?.type ?? "")?.state;
    },
    useResolution() {
      const { doc, info } = useSnapshot(graph);
      return info[id]?.size ?? doc.resolution;
    },
    Param({ name, label }) {
      const spec = useSnapshot(graph).info[id]?.params.find((entry) => entry.name === name);
      return spec ? <ParamRow nodeId={id} spec={spec as ParamSpec} label={label} compact /> : null;
    },
    Input: ({ name }) => <PictureCanvas node={() => graph.doc.nodes[id]?.inputs[graph.info[id]?.inputs.indexOf(name) ?? -1] ?? null} />,
    setParam: (name, value, gesture) => void send([{ op: "setParam", id, param: name, value: value as ParamValue }], gesture),
    setState: (next, gesture) => void send([{ op: "setState", id, state: next }], gesture),
    newGesture,
    send: (message) => void call("node_send", { node: id, message }),
    onFrame(listener) {
      const runtime = engine()?.runtime;
      if (!runtime) return () => {};
      return runtime.onFrame(() => {
        const channels = runtime.channelValues()[id];
        if (channels) listener({ channels, params: runtime.liveParams(id) ?? {} });
      });
    },
  };
}

/** One handle per node, shared by its Panel and Preview, so they can key shared UI-side data on it (a WeakMap). */
const handles = new Map<string, NodeHandle>();
function handleOf(id: string): NodeHandle {
  let handle = handles.get(id);
  if (!handle) handles.set(id, (handle = makeHandle(id)));
  return handle;
}

class Boundary extends Component<{ nodeId: string; part: Part; children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(error: Error) {
    return { error: error?.message ?? String(error) };
  }
  componentDidMount() {
    engine()?.runtime.setUiProblem(this.props.nodeId, this.props.part, null);
  }
  componentDidCatch(error: Error) {
    engine()?.runtime.setUiProblem(this.props.nodeId, this.props.part, error?.message ?? String(error));
  }
  render() {
    if (this.state.error === null) return this.props.children;
    return (
      <div className="vn-panel__error">
        {this.props.part} of this type threw: {this.state.error}
      </div>
    );
  }
}

const viewIds = new WeakMap<object, number>();
let viewCounter = 0;

/** Whether a type brings this part. Re-read when the type's file is loaded again. */
export function useHasView(type: string, part: Part): boolean {
  const info = useSnapshot(graph).types.find((entry) => entry.type === type);
  return part === "Panel" ? info?.applet?.panel === true : info?.applet?.preview === true;
}

export function AppletView({ nodeId, type, part }: { nodeId: string; type: string; part: Part }) {
  // A new entry whenever the type's file is loaded again: pick the new component up.
  useSnapshot(graph).types.find((entry) => entry.type === type);
  const handle = useMemo(() => handleOf(nodeId), [nodeId]);
  const View = scriptDef(type)?.views[part] as View | undefined;
  if (!View) return null;
  // A different component (the file changed) starts fresh, error state included.
  if (!viewIds.has(View)) viewIds.set(View, (viewCounter += 1));
  return (
    <Boundary key={`${nodeId}:${viewIds.get(View)}`} nodeId={nodeId} part={part}>
      <View node={handle} />
    </Boundary>
  );
}
