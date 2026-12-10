// The melody in the shared piano roll, editable. The loop end line is where slices wrap.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSnapshot } from "valtio";
import { PianoRoll } from "./pianoRoll/PianoRoll";
import type { PianoRollHandle, PianoRollNote } from "./pianoRoll/types";
import { engine } from "./engine";
import { loopLength } from "./model";
import { doc, history, setNotes, ui } from "./store";

/** Piano roll chrome around the stage: gutter, gaps, border, scrollbar. */
const CHROME_W = 78;
const ROLL_HEIGHT = 240;

export function MelodyRoll() {
  const snap = useSnapshot(doc);
  const notes = snap.notes as PianoRollNote[];
  const frame = useRef<HTMLDivElement>(null);
  const roll = useRef<PianoRollHandle>(null);
  const [width, setWidth] = useState(600);

  useLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    roll.current?.fitToContent();
  }, [width]);

  const onNotesChange = useCallback((next: PianoRollNote[], label: string) => setNotes(next, label), []);
  const onNotePreview = useCallback((note: { pitch: number }) => engine.audition(note.pitch), []);
  const onKeyboardNote = useCallback((pitch: number, on: boolean) => engine.key(pitch, on), []);
  const { canUndo, canRedo } = useSnapshot(ui);
  // The page's one history: Cmd-Z in the roll and the roll's own arrows go to it.
  const hostHistory = useMemo(() => ({
    canUndo,
    canRedo,
    run: (action: "undo" | "redo") => void (action === "undo" ? history.undo() : history.redo()),
  }), [canUndo, canRedo]);

  return (
    <div className="roll-frame" ref={frame}>
      <PianoRoll
        ref={roll}
        notes={notes}
        onNotesChange={onNotesChange}
        loopLength={Math.max(0.25, loopLength(notes))}
        width={Math.max(120, width - CHROME_W)}
        height={ROLL_HEIGHT}
        interactive
        showControlPanel={false}
        expressionLanes={false}
        rawMetadataEditor={false}
        onNotePreview={onNotePreview}
        onKeyboardNote={onKeyboardNote}
        hostHistory={hostHistory}
      />
    </div>
  );
}
