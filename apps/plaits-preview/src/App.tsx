// Plaits Preview: up to four Plaits instances in tabs, the editor for the
// focused one, a session grid of clips (a column per instance, a row per
// scene) and one multi-clip piano roll below it: the selected clips show in
// it, the focused one editable and the others in the background, Ableton style.
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSnapshot } from "valtio";
import { About } from "./About";
import { EditorHost } from "./EditorHost";
import { Effects } from "./Effects";
import {
  liveNoteOff,
  liveNoteOn,
  play,
  previewNote,
  setWhere,
  soundingNotes,
  startAudio,
  stop,
  transportBeat,
  voiceCounts,
} from "./engine";
import { clipPlayhead } from "./launch";
import { host } from "./nativeEngine";
import { installComputerKeyboard, refreshMidiInputs, selectMidiInput } from "./midi";
import { audible, clipColor, clipLabel, doc, locateClip, MAX_INSTANCES, type PreviewDoc, QUANTIZE_OPTIONS, type SynthKind, SYNTHS, ui } from "./model";
import { SessionGrid } from "./SessionGrid";
import { TextSequencer } from "./TextSequencer";
import { focusClip, selectedClips, session } from "./session";
import {
  addInstance,
  focus,
  historyState,
  installHistoryKeys,
  redo,
  removeInstance,
  renameInstance,
  setLoopLength,
  setMute,
  setNotes,
  setQuantize,
  setSolo,
  setSynth,
  setTempo,
  undo,
} from "./store";
import { PianoRoll } from "./pianoRoll/PianoRoll";
import { GUTTER_WIDTH } from "./pianoRoll/gutter";
import { clipBarHeight } from "./pianoRoll/multiClip";
import { SCROLLBAR_THICKNESS } from "./pianoRoll/constants";
import type { ClipSummary, PianoRollHandle, PianoRollNote, PianoRollView } from "./pianoRoll/types";
import { ProjectControls } from "./ProjectControls";
import { countRender } from "./renderCount";
import { Button, Chooser, NumberBox, TextField, Toggle } from "./ui/controls/controls";
import { Icon } from "./ui/controls/icons";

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
  useEffect(() => installHistoryKeys(), []);

  // Voice activity for the tabs and the editor's title bar.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (ui.audio !== "on") return;
      void voiceCounts().then((counts) => {
        // Per key and only on change, so a count re-renders just what shows it.
        for (const [id, count] of Object.entries(counts)) if (ui.voices[id] !== count) ui.voices[id] = count;
        for (const id of Object.keys(ui.voices)) if (!(id in counts)) delete ui.voices[id];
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
      <Tabs />
      <div className="editor-slot">
        <EditorHost />
      </div>
      <Effects />
      <SessionGrid />
      <TextSequencer />
      <RollSection />
    </div>
  );
}

function TopBar({ project }: { project: ProjectApi }) {
  countRender("TopBar");
  const state = useSnapshot(ui);
  const history = useSnapshot(historyState);
  const midiOptions = [{ value: "", label: "MIDI: none" }, ...state.midiInputs.map((name) => ({ value: name, label: name }))];
  return (
    <header className="topbar">
      <span className="brand">Plaits Preview</span>
      <ProjectControls project={project} />
      <span className="divider" />
      <Button icon="undo" disabled={!history.canUndo} onClick={undo}
        title={history.undoLabel ? `undo ${history.undoLabel} (⌘Z)` : "undo (⌘Z)"} />
      <Button icon="redo" disabled={!history.canRedo} onClick={redo}
        title={history.redoLabel ? `redo ${history.redoLabel} (⇧⌘Z)` : "redo (⇧⌘Z)"} />
      <span className="history-label dim">{history.label ?? ""}</span>
      <span className="spacer" />
      {state.audio !== "on" ? (
        <Button label={state.audio === "starting" ? "Starting…" : "Start audio"} onClick={() => void startAudio().catch(() => {})} tone="play"
          title={state.audioError || "browsers start audio on a click"} />
      ) : null}
      {host ? (
        <Toggle label="Native" on={state.where === "native"} onChange={(on) => void setWhere(on ? "native" : "browser").catch(() => {})}
          title={state.where === "native"
            ? `instruments and effects run in the native CLAP host${state.audioError ? `: ${state.audioError}` : ""}. Click to run them in this page`
            : "instruments and effects run in this page. Click to run them in the native CLAP host"} />
      ) : null}
      <Chooser value={state.midiInput} options={midiOptions} onOpen={() => void refreshMidiInputs()}
        onChange={(name) => void selectMidiInput(name)} width={170}
        title={state.midiError || "MIDI / MPE input: plays the focused instance (set its MIDI mode in the editor)"} />
      <Toggle label="Keys" on={state.computerKeys} onChange={(on) => (ui.computerKeys = on)}
        title={`computer keyboard plays the focused instance: A W S E D F T G Y H U J K O L P ; '  ·  Z/X octave (${state.octave >= 0 ? "+" : ""}${state.octave})`} />
      <span className="divider" />
      <Transport />
      <About />
    </header>
  );
}

/** Play/stop, launch quantization and tempo: the only top-bar part a tempo drag re-renders. */
const Transport = memo(function Transport() {
  countRender("Transport");
  const { playing } = useSnapshot(ui);
  const { tempo, quantize } = useSnapshot(doc);
  return (
    <>
      <Button icon={playing ? "stop" : "play"} active={playing} tone="play"
        onClick={() => (ui.playing ? stop() : void play())} title="start / stop the transport; stopping stops every clip (Space)" />
      <Chooser value={quantize} options={QUANTIZE_OPTIONS.map(({ value, label }) => ({ value, label }))} width={84}
        onChange={setQuantize} title="launch quantization: launched and stopped clips wait for the next boundary" />
      <NumberBox value={tempo} min={20} max={300} step={1} unit="BPM" width={78}
        onChange={setTempo} title="tempo (also each instance's LFO sync tempo)" />
    </>
  );
});

const SYNTH_OPTIONS = SYNTHS.map(({ kind, label }) => ({ value: kind, label }));

function Tabs() {
  countRender("Tabs");
  const { instances, focused } = useSnapshot(doc);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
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
              focus(instance.id);
            }}
            onDoubleClick={() => {
              setRenaming(instance.id);
              setDraft(instance.name);
            }}>
            <span className="tab__swatch" />
            {renaming === instance.id ? (
              <TextField value={draft} onChange={setDraft} width={110} autoFocus
                onCommit={() => {
                  const name = draft.trim();
                  if (name) renameInstance(instance.id, name);
                  setRenaming(null);
                }} />
            ) : (
              <span className="tab__name" title="double-click to rename">{instance.name}</span>
            )}
            <Chooser value={instance.synth} className="tab__swap" options={SYNTH_OPTIONS}
              trigger={<Icon name="swap" size={12} />} onChange={(kind) => setSynth(instance.id, kind as SynthKind)}
              title={`${SYNTHS.find((s) => s.kind === instance.synth)!.label}: swap instrument (clips stay; switching back restores this patch)`} />
            <VoiceCount id={instance.id} />
            <Toggle label="M" on={instance.mute} tone="rec" title="mute"
              onChange={(on) => setMute(instance.id, on)} />
            <Toggle label="S" on={instance.solo} tone="select" title="solo"
              onChange={(on) => setSolo(instance.id, on)} />
            {instances.length > 1 ? (
              <Button icon="trash" quiet title={`remove ${instance.name}`} onClick={() => removeInstance(instance.id)} />
            ) : null}
          </div>
        );
      })}
      {instances.length < MAX_INSTANCES ? (
        <Chooser value="" className="tab tab--add" options={SYNTH_OPTIONS}
          trigger={<><Icon name="plus" size={12} /><Icon name="chevronDown" size={11} /></>}
          onChange={(kind) => addInstance(kind as SynthKind)} title="add an instrument (up to four)" />
      ) : null}
    </nav>
  );
}

/** An instance's sounding-voice count: the only thing the 150 ms voice poll re-renders. */
function VoiceCount({ id }: { id: string }) {
  countRender("VoiceCount");
  const count = useSnapshot(ui.voices)[id];
  return <span className="tab__voices" title="sounding voices">{count ? `${count}` : ""}</span>;
}

function RollSection() {
  countRender("RollSection");
  // Read-only snapshot, typed as the document for the shared helpers.
  const snap = useSnapshot(doc) as PreviewDoc;
  const sel = useSnapshot(session);
  const focused = sel.focusedClip ? locateClip(snap, sel.focusedClip) : null;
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

  // The selected clips, column by column (the order of the roll's colour bars).
  // Kept as the same array while nothing in it changed (valtio snapshots keep
  // unchanged clips identical), so the roll redraws its background only then.
  const clipsRef = useRef<{ key: unknown[]; value: ClipSummary[] }>({ key: [], value: [] });
  const selected = selectedClips(snap, sel.area);
  const key = selected.flatMap(({ instance, clip, row }) => [clip, instance.name, instance.color, row]);
  if (key.length !== clipsRef.current.key.length || key.some((part, i) => part !== clipsRef.current.key[i])) {
    clipsRef.current = {
      key,
      value: selected.map(({ instance, clip, row }) => ({
        id: clip.id,
        name: `${instance.name} · ${clipLabel(clip, row)}`,
        color: clipColor(instance.color, clip.shade),
        loopLength: clip.loopLength,
        notes: clip.notes,
      })),
    };
  }
  const clips = clipsRef.current.value;

  const history = useSnapshot(historyState);
  const hostHistory = useMemo(() => ({
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    run: (action: "undo" | "redo") => (action === "undo" ? undo() : redo()),
  }), [history.canUndo, history.canRedo]);
  const focusedId = focused?.clip.id ?? null;
  const instanceId = focused?.instance.id ?? null;
  const onNotesChange = useCallback((notes: PianoRollNote[], label?: string) => {
    if (focusedId) setNotes(focusedId, notes, label ?? "edit notes");
  }, [focusedId]);
  const onFocusClip = useCallback((id: string) => focusClip(id), []);
  const onNotePreview = useCallback((note: { pitch: number; velocity: number }) => {
    if (instanceId) previewNote(instanceId, note.pitch, note.velocity / 127);
  }, [instanceId]);
  const onKeyboardNote = useCallback((pitch: number, on: boolean) => {
    if (on && instanceId) liveNoteOn(instanceId, `roll:${pitch}`, pitch, 0.8);
    else liveNoteOff(`roll:${pitch}`);
  }, [instanceId]);
  const color = focused ? clipColor(focused.instance.color, focused.clip.shade) : "#888";
  const noteColor = useCallback(() => color, [color]);

  // Playhead and sounding notes of the focused clip, per frame.
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const roll = rollRef.current;
      if (!roll) return;
      const found = session.focusedClip ? locateClip(doc, session.focusedClip) : null;
      const position = found ? clipPlayhead(found.clip.id, found.clip.loopLength) : null;
      if (!found || position === null) {
        roll.setPlayheadMarkers([]);
        roll.setNoteHighlights([], "#fff");
        return;
      }
      roll.setPlayheadMarkers([{ id: "play", position, color: clipColor(found.instance.color, found.clip.shade) }]);
      roll.setNoteHighlights(soundingNotes(found.clip.id), "#ffffff");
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

  return (
    <section className="roll-section">
      <div className="roll-resizer" onPointerDown={startResize} title="drag to resize the piano roll" />
      <div className="roll-bar">
        {focused ? (
          <>
            <span className="roll-bar__clip" style={{ ["--tab-color" as string]: color }}>
              <span className="tab__swatch" />
              {focused.instance.name} · {clipLabel(focused.clip, focused.row)}
            </span>
            {clips.length > 1 ? <span className="dim">{clips.length} clips selected</span> : null}
            <span className="dim">Loop</span>
            <NumberBox value={focused.clip.loopLength / 4} min={0.25} max={64} step={0.125} exactEntry unit="bars" width={84}
              onChange={(bars) => setLoopLength(focused.clip.id, bars * 4)}
              title="this clip's loop length; a playing clip loops on its own from its launch" />
            <Button icon="fit" quiet title="fit the view to the notes" onClick={() => rollRef.current?.fitToContent()} />
          </>
        ) : (
          <span className="dim">No clip selected. Select a clip in the grid, or double-click an empty slot to create one.</span>
        )}
      </div>
      <div className="roll-slot" ref={slotRef}>
        {focused ? (
          <PianoRoll
            key={focused.clip.id}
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
            focusedClipId={focused.clip.id}
            onFocusClip={onFocusClip}
            hostHistory={hostHistory}
          />
        ) : (
          <div className="roll-empty" style={{ height: rollHeight }} />
        )}
      </div>
    </section>
  );
}
