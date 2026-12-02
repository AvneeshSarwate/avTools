// Plaits Preview: up to four Plaits instances in tabs, the editor for the
// focused one, and one multi-clip piano roll below it (each instance owns a
// looping clip; the focused clip is editable, the others show in the
// background, Ableton style).
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSnapshot } from "valtio";
import { EditorHost } from "./EditorHost";
import {
  liveNoteOff,
  liveNoteOn,
  play,
  previewNote,
  setParameters,
  soundingNotes,
  startAudio,
  stop,
  transportBeat,
  voiceCounts,
} from "./engine";
import { installComputerKeyboard, refreshMidiInputs, selectMidiInput } from "./midi";
import { audible, doc, MAX_INSTANCES, newInstance, ui } from "./model";
import { PianoRoll } from "./pianoRoll/PianoRoll";
import { GUTTER_WIDTH } from "./pianoRoll/gutter";
import { clipBarHeight } from "./pianoRoll/multiClip";
import { SCROLLBAR_THICKNESS } from "./pianoRoll/constants";
import type { ClipSummary, PianoRollHandle, PianoRollNote, PianoRollView } from "./pianoRoll/types";
import { ProjectControls } from "./ProjectControls";
import { Button, Chooser, NumberBox, TextField, Toggle } from "./ui/controls/controls";

interface ProjectApi {
  changed(): void;
  saveNow(): Promise<void>;
  saveToFile(): void;
  loadFromFile(file: File): Promise<void>;
}

const ROLL_HEIGHT_KEY = "plaits-preview:roll-height";
const readRollHeight = () => {
  try {
    return Number(localStorage.getItem(ROLL_HEIGHT_KEY)) || 380;
  } catch {
    return 380;
  }
};

export function App({ project }: { project: ProjectApi }) {
  useEffect(() => installComputerKeyboard(), []);

  // Voice activity for the tabs and the editor's title bar.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (ui.audio !== "on") return;
      void voiceCounts().then((counts) => {
        ui.voices = counts;
      });
    }, 150);
    return () => window.clearInterval(id);
  }, []);

  // Space toggles the transport (not while typing or inside the editor).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== " " || event.repeat) return;
      const el = event.composedPath()[0] as HTMLElement | undefined;
      if (el && (["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(el.tagName) || el.isContentEditable)) return;
      event.preventDefault();
      if (ui.playing) stop();
      else void play();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="app">
      <TopBar project={project} />
      <Tabs onChange={project.changed} />
      <div className="editor-slot">
        <EditorHost onChange={project.changed} />
      </div>
      <RollSection onChange={project.changed} />
    </div>
  );
}

function TopBar({ project }: { project: ProjectApi }) {
  const state = useSnapshot(ui);
  const { tempo } = useSnapshot(doc);
  const midiOptions = [{ value: "", label: "MIDI: none" }, ...state.midiInputs.map((name) => ({ value: name, label: name }))];
  return (
    <header className="topbar">
      <span className="brand">Plaits Preview</span>
      <ProjectControls project={project} />
      <span className="spacer" />
      {state.audio !== "on" ? (
        <Button label={state.audio === "starting" ? "Starting…" : "Start audio"} onClick={() => void startAudio()} tone="play"
          title={state.audioError || "browsers start audio on a click"} />
      ) : null}
      <Chooser value={state.midiInput} options={midiOptions} onOpen={() => void refreshMidiInputs()}
        onChange={(name) => void selectMidiInput(name)} width={170}
        title={state.midiError || "MIDI / MPE input: plays the focused instance (set its MIDI mode in the editor)"} />
      <Toggle label="Keys" on={state.computerKeys} onChange={(on) => (ui.computerKeys = on)}
        title={`computer keyboard plays the focused instance: A W S E D F T G Y H U J K O L P ; '  ·  Z/X octave (${state.octave >= 0 ? "+" : ""}${state.octave})`} />
      <span className="divider" />
      <Button icon={state.playing ? "stop" : "play"} active={state.playing} tone="play"
        onClick={() => (ui.playing ? stop() : void play())} title="play / stop every clip (Space)" />
      <NumberBox value={tempo} min={20} max={300} step={1} unit="BPM" width={78}
        onChange={setTempo} onCommit={() => project.changed()} title="tempo (also each instance's LFO sync tempo)" />
    </header>
  );
}

/** The transport tempo is also every instance's Tempo parameter (synced LFOs). */
const TEMPO_PARAM = 19;
function setTempo(value: number) {
  doc.tempo = value;
  for (const instance of doc.instances) {
    instance.values = { ...instance.values, [TEMPO_PARAM]: value };
    setParameters(instance.id, [{ id: TEMPO_PARAM, value }]);
  }
}

function Tabs({ onChange }: { onChange: () => void }) {
  const { instances, focused } = useSnapshot(doc);
  const { voices } = useSnapshot(ui);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const live = (id: string) => doc.instances.find((instance) => instance.id === id)!;
  const add = () => {
    if (doc.instances.length >= MAX_INSTANCES) return;
    const instance = newInstance(doc.instances, doc.tempo);
    doc.instances.push(instance);
    doc.focused = instance.id;
    onChange();
  };
  const remove = (id: string) => {
    if (doc.instances.length <= 1) return;
    const index = doc.instances.findIndex((instance) => instance.id === id);
    doc.instances.splice(index, 1);
    if (doc.focused === id) doc.focused = doc.instances[Math.max(0, index - 1)].id;
    onChange();
  };
  return (
    <nav className="tabs" role="tablist">
      {instances.map((instance) => {
        const isFocused = instance.id === focused;
        const silent = !audible(instance, instances);
        return (
          <div key={instance.id} role="tab" aria-selected={isFocused}
            className={`tab${isFocused ? " is-focused" : ""}${silent ? " is-silent" : ""}`}
            style={{ ["--tab-color" as string]: instance.color }}
            onPointerDown={(event) => {
              if ((event.target as HTMLElement).closest("button, input")) return;
              doc.focused = instance.id;
            }}
            onDoubleClick={() => {
              setRenaming(instance.id);
              setDraft(instance.name);
            }}>
            <span className="tab__swatch" />
            {renaming === instance.id ? (
              <TextField value={draft} onChange={setDraft} width={110}
                onCommit={() => {
                  const name = draft.trim();
                  if (name) live(instance.id).name = name;
                  setRenaming(null);
                  onChange();
                }} />
            ) : (
              <span className="tab__name" title="double-click to rename">{instance.name}</span>
            )}
            <span className="tab__voices" title="sounding voices">{voices[instance.id] ? `${voices[instance.id]}` : ""}</span>
            <Toggle label="M" on={instance.mute} tone="rec" title="mute"
              onChange={(on) => { live(instance.id).mute = on; onChange(); }} />
            <Toggle label="S" on={instance.solo} tone="select" title="solo"
              onChange={(on) => { live(instance.id).solo = on; onChange(); }} />
            {instances.length > 1 ? (
              <Button icon="trash" quiet title={`remove ${instance.name}`} onClick={() => remove(instance.id)} />
            ) : null}
          </div>
        );
      })}
      {instances.length < MAX_INSTANCES ? (
        <button className="tab tab--add" onClick={add} title="add a Plaits instance (up to four)">+</button>
      ) : null}
    </nav>
  );
}

function RollSection({ onChange }: { onChange: () => void }) {
  const snap = useSnapshot(doc);
  const focused = snap.instances.find((instance) => instance.id === snap.focused) ?? snap.instances[0];
  const rollRef = useRef<PianoRollHandle>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  const [rollHeight, setRollHeight] = useState(readRollHeight);
  // One view shared by every clip, so switching focus keeps the scroll and zoom.
  const viewRef = useRef<PianoRollView | undefined>(undefined);

  useLayoutEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const measure = () => {
      const style = getComputedStyle(slot);
      const inner = slot.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      setWidth(Math.max(320, Math.floor(inner - GUTTER_WIDTH - SCROLLBAR_THICKNESS - 2)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  const clips: ClipSummary[] = useMemo(() => snap.instances.map((instance) => ({
    id: instance.id,
    name: instance.name,
    color: instance.color,
    loopLength: instance.clip.loopLength,
    notes: instance.clip.notes,
  })), [snap.instances]);

  const onNotesChange = useCallback((notes: PianoRollNote[]) => {
    const target = doc.instances.find((instance) => instance.id === doc.focused);
    if (!target) return;
    target.clip.notes = notes;
    onChange();
  }, [onChange]);
  const onFocusClip = useCallback((id: string) => {
    doc.focused = id;
  }, []);
  const onNotePreview = useCallback((note: { pitch: number; velocity: number }) => {
    previewNote(doc.focused, note.pitch, note.velocity / 127);
  }, []);
  const onKeyboardNote = useCallback((pitch: number, on: boolean) => {
    if (on) liveNoteOn(doc.focused, `roll:${pitch}`, pitch, 0.8);
    else liveNoteOff(`roll:${pitch}`);
  }, []);
  const noteColor = useCallback(() => focused.color, [focused.color]);

  // Playhead and sounding notes of the focused clip, per frame.
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const roll = rollRef.current;
      if (!roll) return;
      const beat = transportBeat();
      const instance = doc.instances.find((candidate) => candidate.id === doc.focused);
      if (beat === null || !instance || !(instance.clip.loopLength > 0)) {
        roll.setPlayheadMarkers([]);
        roll.setNoteHighlights([], "#fff");
        return;
      }
      roll.setPlayheadMarkers([{ id: "play", position: beat % instance.clip.loopLength, color: instance.color }]);
      roll.setNoteHighlights(soundingNotes(instance.id), "#ffffff");
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

  const startResize = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const startY = event.clientY;
    const start = rollHeight;
    let latest = start;
    const move = (e: PointerEvent) => {
      latest = Math.round(Math.max(200, Math.min(1400, start - (e.clientY - startY))));
      setRollHeight(latest);
    };
    const up = () => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      try {
        localStorage.setItem(ROLL_HEIGHT_KEY, String(latest));
      } catch { /* a per-browser convenience */ }
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
  };

  const loopBars = focused.clip.loopLength / 4;
  return (
    <section className="roll-section">
      <div className="roll-resizer" onPointerDown={startResize} title="drag to resize the piano roll" />
      <div className="roll-bar">
        <span className="roll-bar__clip" style={{ ["--tab-color" as string]: focused.color }}>
          <span className="tab__swatch" />
          {focused.name}
        </span>
        <span className="dim">Loop</span>
        <NumberBox value={loopBars} min={0.25} max={64} step={0.25} unit="bars" width={84}
          onChange={(bars) => {
            const target = doc.instances.find((instance) => instance.id === doc.focused);
            if (target) target.clip.loopLength = bars * 4;
          }}
          onCommit={() => onChange()} title="this clip's loop length; every clip loops on its own" />
        <Button icon="fit" quiet title="fit the view to the notes" onClick={() => rollRef.current?.fitToContent()} />
      </div>
      <div className="roll-slot" ref={slotRef}>
        <PianoRoll
          key={focused.id}
          ref={rollRef}
          notes={focused.clip.notes as PianoRollNote[]}
          onNotesChange={onNotesChange}
          loopLength={focused.clip.loopLength}
          width={width}
          height={Math.max(160, rollHeight - clipBarHeight(clips.length))}
          noteColor={noteColor}
          onNotePreview={onNotePreview}
          onKeyboardNote={onKeyboardNote}
          initialView={viewRef.current}
          onViewChange={(view) => (viewRef.current = view)}
          clips={clips}
          focusedClipId={focused.id}
          onFocusClip={onFocusClip}
        />
      </div>
    </section>
  );
}
