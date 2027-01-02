import { useCallback, useEffect, useState } from "react";
import { type Editor, Tldraw, type TLComponents, type TLEventInfo, type TLUiOverrides } from "tldraw";
import { NodeShapeUtil } from "./canvas/NodeShape.tsx";
import { NODE_TYPE } from "./canvas/layout.ts";
import { installCanvasSync } from "./canvas/sync.ts";
import { WireLayer } from "./canvas/WireLayer.tsx";
import { Inspector } from "./Inspector.tsx";
import { openPalette, Palette } from "./Palette.tsx";
import { Side, togglePanel } from "./Side.tsx";
import { call, graph, send, ui } from "./store.ts";
import { TopBar } from "./TopBar.tsx";
import { Viewer } from "./Viewer.tsx";

const SHAPE_UTILS = [NodeShapeUtil];

// The canvas holds nodes and wires only, so tldraw's drawing chrome is off.
const COMPONENTS: TLComponents = {
  Background: Viewer,
  OnTheCanvas: WireLayer,
  Toolbar: null,
  StylePanel: null,
  PageMenu: null,
  MainMenu: null,
  ActionsMenu: null,
  HelpMenu: null,
  QuickActions: null,
  HelperButtons: null,
  DebugPanel: null,
  DebugMenu: null,
  MenuPanel: null,
  TopPanel: null,
  SharePanel: null,
  ContextMenu: null,
  RichTextToolbar: null,
  ImageToolbar: null,
  VideoToolbar: null,
  CommandPalette: null,
};

const KEPT_ACTIONS = new Set([
  "undo",
  "redo",
  "delete",
  "duplicate",
  "copy",
  "cut",
  "paste",
  "select-all",
  "select-none",
  "zoom-in",
  "zoom-out",
  "zoom-to-100",
  "zoom-to-fit",
  "zoom-to-selection",
  "back-to-content",
  "align-left",
  "align-right",
  "align-top",
  "align-bottom",
  "align-center-horizontal",
  "align-center-vertical",
  "distribute-horizontal",
  "distribute-vertical",
]);

const OVERRIDES: TLUiOverrides = {
  actions(_editor, actions) {
    const kept: typeof actions = {};
    for (const [id, action] of Object.entries(actions)) if (KEPT_ACTIONS.has(id)) kept[id] = action;
    // One history: the runtime's. tldraw's own is never used, so its "can
    // undo" must not gate these (an agent's edit is undoable here too).
    if (kept.undo) kept.undo = { ...kept.undo, isEnabled: undefined, onSelect: () => void call("history_undo") };
    if (kept.redo) kept.redo = { ...kept.redo, isEnabled: undefined, onSelect: () => void call("history_redo") };
    return kept;
  },
  tools(_editor, tools) {
    const kept: typeof tools = {};
    for (const id of ["select", "hand"]) if (tools[id]) kept[id] = tools[id];
    return kept;
  },
};

// tldraw needs a licence key on a deployed site (not on localhost).
const LICENSE_KEY = import.meta.env.VITE_TLDRAW_LICENSE_KEY as string | undefined;

function isTyping(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  return !!element && (element.tagName === "INPUT" || element.tagName === "TEXTAREA" || element.isContentEditable);
}

export function App() {
  const [editor, setEditor] = useState<Editor | null>(null);

  const onMount = useCallback((mounted: Editor) => {
    mounted.user.updateUserPreferences({ colorScheme: "dark" });
    // tldraw leaves the canvas to the pen alone once one touches it, for drawing with a resting palm. Nothing is drawn here, and fingers stay of use.
    mounted.sideEffects.registerBeforeChangeHandler("instance", (_, next) => (next.isPenMode ? { ...next, isPenMode: false } : next));
    const stopSync = installCanvasSync(mounted);
    setEditor(mounted);
    return () => {
      stopSync();
      setEditor(null);
    };
  }, []);

  // Tab, or a double click on empty canvas, opens the palette at the pointer.
  useEffect(() => {
    if (!editor) return;
    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const track = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || isTyping(event.target) || ui.palette) return;
      event.preventDefault();
      const container = editor.getContainer().getBoundingClientRect();
      const inside = pointer.x >= container.left && pointer.x <= container.right && pointer.y >= container.top && pointer.y <= container.bottom;
      openPalette(editor, inside ? { ...pointer } : undefined);
    };
    // O: the selected node's picture behind the graph, or off again if it is there.
    const toggleOutput = () => {
      const shape = editor.getOnlySelectedShape();
      if (shape?.type !== NODE_TYPE) return;
      const id = (shape.props as { nodeId: string }).nodeId;
      if (!graph.info[id]?.picture) return;
      const showing = graph.doc.output === id && ui.viewer === "shown";
      ui.viewer = "shown";
      if (showing || graph.doc.output !== id) void send([{ op: "setOutput", id: showing ? null : id }]);
    };
    // Single keys: P shows and hides the properties panel, O is above. Heard
    // last (not in the capture phase), so a node's own UI can take a key with
    // preventDefault.
    const singleKey = (event: KeyboardEvent) => {
      const run = { p: togglePanel, o: toggleOutput }[event.key.toLowerCase()];
      if (!run || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.repeat || event.isComposing) return;
      if (event.defaultPrevented || ui.palette || isTyping(event.target)) return;
      run();
    };
    // tldraw's own double click: it cancels the touches on its canvas, so a double tap there is no `dblclick`.
    const doubleClick = (info: TLEventInfo) => {
      if (info.type !== "click" || info.name !== "double_click" || info.phase !== "up") return;
      const { x, y } = info.point;
      if (document.elementFromPoint(x, y)?.closest("[data-vn-port], .vn-node button, .vn-wire")) return;
      if (editor.getShapeAtPoint(editor.screenToPage({ x, y }), { hitInside: true })) return;
      openPalette(editor, { x, y });
    };
    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("keydown", key, true);
    window.addEventListener("keydown", singleKey);
    editor.on("event", doubleClick);
    return () => {
      window.removeEventListener("pointermove", track);
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("keydown", singleKey);
      editor.off("event", doubleClick);
    };
  }, [editor]);

  return (
    <div className="app-root">
      <TopBar editor={editor} />
      <div className="app-body">
        <div className="app-canvas">
          <Tldraw shapeUtils={SHAPE_UTILS} components={COMPONENTS} overrides={OVERRIDES} onMount={onMount} licenseKey={LICENSE_KEY} options={{ createTextOnCanvasDoubleClick: false }} />
        </div>
        <Side>
          {editor ? <Inspector editor={editor} /> : null}
        </Side>
      </div>
      {editor ? <Palette editor={editor} /> : null}
    </div>
  );
}
