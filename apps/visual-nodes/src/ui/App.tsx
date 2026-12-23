import { useCallback, useEffect, useState } from "react";
import { type Editor, Tldraw, type TLComponents, type TLUiOverrides } from "tldraw";
import { NodeShapeUtil } from "./canvas/NodeShape.tsx";
import { installCanvasSync } from "./canvas/sync.ts";
import { WireLayer } from "./canvas/WireLayer.tsx";
import { Inspector } from "./Inspector.tsx";
import { openPalette, Palette } from "./Palette.tsx";
import { Side } from "./Side.tsx";
import { call, ui } from "./store.ts";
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
  return !!element && (element.tagName === "INPUT" || element.tagName === "TEXTAREA" || element.tagName === "SELECT" || element.isContentEditable);
}

export function App() {
  const [editor, setEditor] = useState<Editor | null>(null);

  const onMount = useCallback((mounted: Editor) => {
    mounted.user.updateUserPreferences({ colorScheme: "dark" });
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
    const doubleClick = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest(".tl-canvas") || (event.target as HTMLElement).closest("[data-vn-port], .vn-node button, .vn-wire")) return;
      if (editor.getShapeAtPoint(editor.screenToPage({ x: event.clientX, y: event.clientY }), { hitInside: true })) return;
      openPalette(editor, { x: event.clientX, y: event.clientY });
    };
    const container = editor.getContainer();
    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("keydown", key, true);
    container.addEventListener("dblclick", doubleClick);
    return () => {
      window.removeEventListener("pointermove", track);
      window.removeEventListener("keydown", key, true);
      container.removeEventListener("dblclick", doubleClick);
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
