// The add-node palette: a searchable list of operator types at the pointer,
// opened with Tab, a double click on the canvas, or the top bar's Add.
import { useMemo, useState } from "react";
import type { Editor } from "tldraw";
import { useSnapshot } from "valtio";
import { NODE_TYPE, shapeIdOf } from "./canvas/layout.ts";
import { call, graph, ui } from "./store.ts";

const CATEGORIES = ["generator", "filter", "composite", "control", "special"] as const;

export function openPalette(editor: Editor, screen?: { x: number; y: number }): void {
  const bounds = editor.getViewportScreenBounds();
  const at = screen ?? { x: bounds.x + bounds.w / 2 - 200, y: bounds.y + bounds.h / 3 };
  ui.palette = { screen: at, page: { ...editor.screenToPage(at) } };
}

async function addNode(editor: Editor, type: string, page: { x: number; y: number }): Promise<void> {
  // With one node selected, a new op that takes input is wired after it.
  const selected = editor.getOnlySelectedShape();
  const from = selected?.type === NODE_TYPE ? (selected.props as { nodeId: string }).nodeId : undefined;
  const takesInput = (graph.types.find((def) => def.type === type)?.inputs.length ?? 0) > 0;
  const chain = from !== undefined && graph.doc.nodes[from] !== undefined && takesInput && graph.info[from]?.kind !== "script" && graph.info[from]?.kind !== "comment";
  const made = await call<{ id: string }>("node_add", chain ? { type, from } : { type, x: Math.round(page.x), y: Math.round(page.y) });
  if (!made) return;
  // The shape appears when the document change arrives, a moment after the call returns.
  requestAnimationFrame(() => {
    const id = shapeIdOf(made.id);
    if (editor.getShape(id)) editor.select(id);
  });
}

export function Palette({ editor }: { editor: Editor }) {
  const { palette } = useSnapshot(ui);
  const [filter, setFilter] = useState("");
  const [cursor, setCursor] = useState(0);
  const { types } = useSnapshot(graph);
  const matches = useMemo(() => {
    const text = filter.trim().toLowerCase();
    return CATEGORIES.flatMap((category) => types.filter((def) => def.category === category && (text === "" || def.type.includes(text) || def.summary.toLowerCase().includes(text))));
  }, [filter, types]);
  if (!palette) return null;
  const close = () => {
    ui.palette = null;
    setFilter("");
    setCursor(0);
    editor.focus();
  };
  const choose = (type: string) => {
    void addNode(editor, type, palette.page);
    close();
  };
  return (
    <>
      <div className="vn-palette__scrim" onPointerDown={close} />
      <div className="vn-palette" style={{ left: Math.min(palette.screen.x, window.innerWidth - 420), top: Math.min(palette.screen.y, window.innerHeight - 380) }}>
        <input
          className="ui-text vn-palette__filter"
          autoFocus
          placeholder="add a node…"
          value={filter}
          onChange={(event) => {
            setFilter(event.target.value);
            setCursor(0);
          }}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === "Escape" || event.key === "Tab") {
              event.preventDefault();
              close();
            } else if (event.key === "ArrowDown") {
              event.preventDefault();
              setCursor((cursor + 1) % Math.max(1, matches.length));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setCursor((cursor + matches.length - 1) % Math.max(1, matches.length));
            } else if (event.key === "Enter" && matches[cursor]) choose(matches[cursor].type);
          }}
        />
        <div className="vn-palette__list">
          {matches.map((def, index) => (
            <div key={def.type}>
              {index === 0 || matches[index - 1].category !== def.category ? <div className="ui-caption vn-palette__category">{def.category}</div> : null}
              <button type="button" className={index === cursor ? "vn-palette__item is-cursor" : "vn-palette__item"} onPointerEnter={() => setCursor(index)} onClick={() => choose(def.type)}>
                <span className="vn-palette__type">{def.type}</span>
                <span className="vn-palette__summary">{def.summary}</span>
              </button>
            </div>
          ))}
          {matches.length === 0 ? <div className="vn-palette__none">no operator matches</div> : null}
        </div>
      </div>
    </>
  );
}
