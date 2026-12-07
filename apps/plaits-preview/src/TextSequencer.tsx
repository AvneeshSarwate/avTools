import { useEffect, useRef } from "react";
import { useSnapshot } from "valtio";
import { playSequence, sequenceLines, stop, transportBeat } from "./engine";
import { doc, type PreviewDoc, ui } from "./model";
import { compileSequence } from "./sequence";
import { addSequenceColumn, editSequence, removeSequenceColumn } from "./store";

function Column({ index, text, error, running, removable }: {
  index: number; text: string; error?: string; running: boolean; removable: boolean;
}) {
  const input = useRef<HTMLTextAreaElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    function draw() {
      const line = sequenceLines.get(index);
      const field = input.current;
      const bar = marker.current;
      if (line && field && bar) {
        const height = parseFloat(getComputedStyle(field).lineHeight);
        const top = line.row * height;
        if (top < field.scrollTop || top + height > field.scrollTop + field.clientHeight - 12) field.scrollTop = top;
        bar.hidden = false;
        bar.style.top = (6 + top - field.scrollTop) + "px";
        const progress = Math.max(0, Math.min(1, ((transportBeat() ?? 0) - line.start) / line.duration));
        bar.style.setProperty("--progress", String(progress));
      }
      frame = requestAnimationFrame(draw);
    }
    draw();
    return () => { cancelAnimationFrame(frame); if (marker.current) marker.current.hidden = true; };
  }, [index, running]);
  return <div className="sequence-column">
    <div className="sequence-column__head">
      <label htmlFor={`sequence-${index}`}>Column {index + 1}</label>
      {removable && <button disabled={running} title={`Remove column ${index + 1}`} onClick={() => removeSequenceColumn(index)}>×</button>}
    </div>
    <div className="sequence-field">
      <div className="sequence-line" ref={marker} hidden />
      <textarea id={`sequence-${index}`} ref={input} value={text} readOnly={running} wrap="off" spellCheck={false}
        aria-invalid={!!error} placeholder={'clip1 x_2 t_3\nclip3 x_3 t_-1'}
        onChange={event => editSequence(index, event.target.value)} />
    </div>
    {error && <small role="status">{error}</small>}
  </div>;
}

export function TextSequencer() {
  // React must receive the edited value in the same input event to preserve the caret.
  const snap = useSnapshot(doc, { sync: true }) as PreviewDoc;
  const state = useSnapshot(ui);
  const { errors, columns } = compileSequence(snap);
  return <section className="text-sequence" aria-label="Text sequencer">
    <div className="sequence-toolbar">
      <strong>Text sequencer</strong>
      <button className="stop-all" disabled={!state.sequencing && (!!errors.length || !columns.some(c => c.length))}
        onClick={() => { if (state.sequencing) stop(); else void playSequence().catch(e => { ui.sequenceError = String(e); }); }}>
        {state.sequencing ? "■ Stop sequence" : "▶ Run sequence"}
      </button>
      <button className="stop-all" disabled={state.sequencing} onClick={addSequenceColumn}>+ Column</button>
    </div>
    {state.sequenceError && <small role="alert">{state.sequenceError}</small>}
    <div className="sequence-columns">{snap.sequence.map((text, index) => {
      const issue = errors.find(e => e.column === index);
      return <Column key={index} index={index} text={text} running={state.sequencing} removable={columns.length > 1}
        error={issue && `Line ${issue.row + 1} · ${issue.message}`} />;
    })}</div>
  </section>;
}
