// The effect chains under the instrument's editor: the focused instance's and
// the master's as rows of chips (click to open, drag to move, a lamp for
// on/off), and the open effect's editor below them.
//
// Like EditorHost, the editor element is followed imperatively: a knob drag
// re-renders nothing.
import { useEffect, useRef, useState } from "react";
import { subscribe, useSnapshot } from "valtio";
import { EFFECTS } from "../../../packages/fx/catalog.js";
import type { FxEditorElement } from "../../../packages/fx/kit/fx-editor.js";
import { watchMeters } from "./fxChain";
import { type ChainId, chainOf, doc, type Effect, findEffect, MASTER, type PreviewDoc, ui } from "./model";
import { countRender } from "./renderCount";
import { addEffect, editEffect, historyState, loadEffectPreset, moveEffect, redo, removeEffect, setEffectKey, setEffectOn, undo } from "./store";
import { Button, Chooser } from "./ui/controls/controls";
import { Icon } from "./ui/controls/icons";

const ADD_OPTIONS = EFFECTS.map(({ kind, group, title }) => ({ value: kind, label: `${group}: ${title}` }));
const listingOf = (kind: string) => EFFECTS.find((e) => e.kind === kind);
const DRAG_TYPE = "application/x-plaits-preview-effect";

export function Effects() {
  countRender("Effects");
  const snap = useSnapshot(doc) as PreviewDoc;
  const { effect: open } = useSnapshot(ui);
  const instance = snap.instances.find((i) => i.id === snap.focused) ?? snap.instances[0];
  const found = open ? findEffect(snap, open) : null;
  // Another instance's effect stays open but out of sight until its tab is back.
  const shown = found && (found.chain === MASTER || found.chain === instance.id) ? found.effect : null;
  return (
    <section className="effects">
      <div className="effects__row">
        <Chain chain={instance.id} name={instance.name} color={instance.color} effects={instance.fx ?? []} open={shown?.id} />
        <span className="divider" />
        <Chain chain={MASTER} name="Master" effects={snap.fx ?? []} open={shown?.id} />
      </div>
      {shown ? <EffectEditor id={shown.id} kind={shown.kind} /> : null}
    </section>
  );
}

function Chain({ chain, name, color, effects, open }: {
  chain: ChainId;
  name: string;
  color?: string;
  effects: readonly Effect[];
  open?: string;
}) {
  const [target, setTarget] = useState<number | null>(null);
  const drop = (event: React.DragEvent, index: number) => {
    event.preventDefault();
    event.stopPropagation();
    setTarget(null);
    const id = event.dataTransfer.getData(DRAG_TYPE);
    if (id) moveEffect(id, chain, index);
  };
  const over = (event: React.DragEvent, index: number) => {
    if (!event.dataTransfer.types.includes(DRAG_TYPE)) return;
    event.preventDefault();
    event.stopPropagation();
    setTarget(index);
  };
  return (
    <div className="effects__chain" style={{ ["--tab-color" as string]: color }} onDragLeave={() => setTarget(null)}
      onDragOver={(event) => over(event, effects.length)} onDrop={(event) => drop(event, effects.length)}>
      <span className="effects__name">{color ? <span className="tab__swatch" /> : null}{name}</span>
      {effects.map((effect, index) => {
        const title = listingOf(effect.kind)?.title ?? effect.kind;
        return (
          <div key={effect.id} draggable
            className={`effect${effect.id === open ? " is-open" : ""}${effect.off ? " is-off" : ""}${target === index ? " is-before" : ""}`}
            onDragStart={(event) => event.dataTransfer.setData(DRAG_TYPE, effect.id)}
            onDragOver={(event) => over(event, index)} onDrop={(event) => drop(event, index)}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("button")) return;
              ui.effect = effect.id === open ? null : effect.id;
            }}
            title="click to open or close, drag to move">
            <button type="button" className="effect__lamp" aria-pressed={!effect.off} aria-label={`${title} on`}
              title={effect.off ? "turn on" : "turn off"} onClick={() => setEffectOn(effect.id, Boolean(effect.off))} />
            <span className="effect__title">{title}</span>
            <Button icon="trash" quiet title={`remove ${title}`} onClick={() => removeEffect(effect.id)} />
          </div>
        );
      })}
      <Chooser value="" options={ADD_OPTIONS} className="tab--add" trigger={<Icon name="plus" size={12} />}
        onChange={(kind) => addEffect(chain, kind)} title={`add an effect to ${name}`} />
    </div>
  );
}

const sameJson = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

function EffectEditor({ id, kind }: { id: string; kind: string }) {
  countRender("EffectEditor");
  const place = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  /** The effect whose editor is in place. */
  const [placed, setPlaced] = useState<string | null>(null);
  const disconnect = useRef<() => void>(undefined);
  useEffect(() => () => disconnect.current?.(), []);
  // The editor before stays, working, until the next one can take its place:
  // an empty frame between them would make the page below jump.
  useEffect(() => {
    let gone = false;
    void (async () => {
      const module = await listingOf(kind)?.load();
      if (gone) return;
      if (!module) throw new Error(`There is no effect "${kind}" here.`);
      const register = Object.entries(module).find(([name]) => /^register.+Editor$/.test(name))![1] as () => new () => FxEditorElement;
      const editor = new (register())();
      disconnect.current?.();
      disconnect.current = connect(editor, id);
      place.current!.replaceChildren(editor);
      setPlaced(id);
      setError("");
    })().catch((reason: unknown) => {
      if (gone) return;
      disconnect.current?.();
      disconnect.current = undefined;
      place.current!.replaceChildren();
      setPlaced(null);
      setError(String(reason));
    });
    return () => {
      gone = true;
    };
  }, [id, kind]);
  return (
    <>
      <div className="effects__body">
        {placed ? <Sidechain id={placed} /> : null}
        <div className="effects__editor" ref={place} />
      </div>
      {error}
    </>
  );
}

/** Beside the editor of an effect that takes one: the instrument that drives it. */
function Sidechain({ id }: { id: string }) {
  const snap = useSnapshot(doc) as PreviewDoc;
  const found = findEffect(snap, id);
  if (!found || !listingOf(found.effect.kind)?.sidechain) return null;
  return (
    <div className="effects__sidechain">
      <span className="dim">Sidechain</span>
      <Chooser value={found.effect.key ?? ""} width={110} title="the instrument that drives this effect (its sound before its own effects)"
        options={[{ value: "", label: "Own input" }, ...snap.instances.filter((i) => i.id !== found.chain).map((i) => ({ value: i.id, label: i.name }))]}
        onChange={(key) => setEffectKey(id, key || undefined)} />
    </div>
  );
}

/** The element follows its effect in the document; its edits are store actions. */
function connect(editor: FxEditorElement, id: string): () => void {
  let shown: Effect | null = null;
  const hydrate = () => {
    const effect = findEffect(doc, id)?.effect;
    if (!effect || (shown && shown.values === effect.values && shown.data === effect.data && shown.patchName === effect.patchName)) return;
    shown = { ...effect };
    const state = editor.getState();
    // Its own edits come back as what it already shows.
    if (state.name === effect.patchName && sameKeys(state.values, effect.values) && (effect.data === undefined || sameJson(state.data, effect.data))) return;
    editor.loadState(JSON.parse(JSON.stringify({ name: effect.patchName, values: effect.values, data: effect.data })));
  };
  const showHistory = () => {
    editor.historyState = { canUndo: historyState.canUndo, canRedo: historyState.canRedo };
  };
  const onEdit = (event: Event) => {
    const { values, data } = editor.getState();
    editEffect(id, { values, data }, (event as CustomEvent<{ gesture: number }>).detail.gesture);
  };
  const onPreset = (event: Event) => loadEffectPreset(id, (event as CustomEvent<{ state: { name: string; values: Record<string, number>; data?: unknown } }>).detail.state);
  const onHistory = (event: Event) => ((event as CustomEvent<{ action: "undo" | "redo" }>).detail.action === "undo" ? undo() : redo());
  hydrate();
  showHistory();
  const stops = [subscribe(doc, hydrate), subscribe(historyState, showHistory), watchMeters(id, (values) => (editor.meters = values))];
  editor.addEventListener("parameters-change", onEdit);
  editor.addEventListener("data-change", onEdit);
  editor.addEventListener("preset-change", onPreset);
  editor.addEventListener("history-request", onHistory);
  return () => {
    for (const stop of stops) stop();
  };
}

function sameKeys(a: Record<string, number>, b: Record<string, number>): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
}
