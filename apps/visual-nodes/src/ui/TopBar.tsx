import { useEffect, useRef, useState } from "react";
import type { Editor } from "tldraw";
import { useSnapshot } from "valtio";
import { enableMidiSignals } from "../host/inputs.ts";
import { loadProjectFromFile, projectStore, saveProject, saveProjectToFile, switchProject } from "../host/project.ts";
import { Button, Chooser, TextField, Toggle } from "./controls.tsx";
import { openPalette } from "./Palette.tsx";
import { call, countRender, engine, graph, onMonitor, ui } from "./store.ts";
import { viewerFullScreen } from "./Viewer.tsx";

/** Frame rate and how many nodes rendered, written to the DOM from monitor frames. */
function Stats() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(
    () =>
      onMonitor((frame) => {
        if (ref.current) ref.current.textContent = `${frame.stats.fps.toFixed(0)} fps · ${frame.stats.cooked} drawn · ${frame.stats.frameMs.toFixed(1)} ms`;
      }),
    [],
  );
  return <span ref={ref} className="top-bar__stats" />;
}

/** Undo and redo, enabled by the history depth in monitor frames. */
function History() {
  const undo = useRef<HTMLButtonElement>(null);
  const redo = useRef<HTMLButtonElement>(null);
  useEffect(
    () =>
      onMonitor((frame) => {
        if (undo.current) undo.current.disabled = frame.history.undo === 0;
        if (redo.current) redo.current.disabled = frame.history.redo === 0;
      }),
    [],
  );
  return (
    <>
      <button ref={undo} type="button" className="ui-button" title="undo (Cmd/Ctrl+Z)" onClick={() => void call("history_undo")}>
        Undo
      </button>
      <button ref={redo} type="button" className="ui-button" title="redo (Shift+Cmd/Ctrl+Z)" onClick={() => void call("history_redo")}>
        Redo
      </button>
      <button type="button" className="ui-button" title="tidy the layout: columns left to right by what feeds what (one undo step)" onClick={() => void call("layout_tidy")}>
        Tidy
      </button>
    </>
  );
}

export function TopBar({ editor }: { editor: Editor | null }) {
  countRender("TopBar");
  const project = useSnapshot(projectStore);
  const { playing, midi, error, viewer } = useSnapshot(ui);
  const output = useSnapshot(graph).doc.output;
  const [naming, setNaming] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const saved = project.status === "saved" && project.lastSavedAt ? `saved ${new Date(project.lastSavedAt).toLocaleTimeString()}` : project.status === "dirty" ? "unsaved" : project.status;

  return (
    <header className="top-bar">
      <span className="top-bar__title">Visual Nodes</span>
      <div className="ui-group">
        {project.backend === "disk" ? (
          naming ? (
            <TextField
              value=""
              placeholder="new project name"
              onCommit={(name) => {
                setNaming(false);
                if (/^[a-zA-Z0-9_-]+$/.test(name)) switchProject(name);
              }}
            />
          ) : (
            <>
              <Chooser value={project.name} options={project.available.includes(project.name) ? project.available : [project.name, ...project.available]} onChange={switchProject} title="project" />
              <Button onClick={() => setNaming(true)} title="new project">
                New
              </Button>
            </>
          )
        ) : (
          <span className="top-bar__status">{project.name}</span>
        )}
        <Button onClick={() => void saveProject()} title={project.backend === "disk" ? "save now (autosaves after every change)" : "download the project as a file"}>
          Save
        </Button>
        <span className={project.status === "dirty" ? "top-bar__status top-bar__status--save is-dirty" : "top-bar__status top-bar__status--save"}>{saved}</span>
        <Button onClick={saveProjectToFile} title="download the project as a JSON file">
          Export
        </Button>
        <Button onClick={() => fileRef.current?.click()} title="replace the project with a JSON file">
          Import
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void loadProjectFromFile(file);
            event.target.value = "";
          }}
        />
      </div>
      <div className="ui-group">
        <Button tone="select" onClick={() => editor && openPalette(editor)} title="add a node (Tab)">
          + Node
        </Button>
        <History />
      </div>
      <div className="ui-group">
        <Toggle
          on={playing}
          title="play or pause the clock"
          onChange={(on) => {
            ui.playing = on;
            void call("transport_set", { playing: on });
          }}
        >
          {playing ? "Playing" : "Paused"}
        </Toggle>
        <Toggle
          on={midi === "on"}
          title={midi === "unavailable" ? "this browser has no Web MIDI" : 'MIDI inputs as signals: sig("midi/cc/1")'}
          onChange={() => {
            const runtime = engine()?.runtime;
            if (!runtime || midi === "on") return;
            enableMidiSignals(runtime).then(
              () => (ui.midi = "on"),
              () => (ui.midi = "unavailable"),
            );
          }}
        >
          MIDI
        </Toggle>
      </div>
      <div className="ui-group">
        <Toggle on={viewer === "shown"} title={`show the output behind the graph (${output ?? "none: press O on a node"})`} onChange={(on) => (ui.viewer = on ? "shown" : "hidden")}>
          Output
        </Toggle>
        <Button onClick={viewerFullScreen} disabled={viewer === "hidden" || output === null} title="the output on the full screen (Escape leaves)">
          ⛶
        </Button>
      </div>
      <span className="vn-spacer" />
      {error || project.error ? <span className="top-bar__error">{error ?? project.error}</span> : null}
      <Stats />
    </header>
  );
}
