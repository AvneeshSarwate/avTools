// Undo/redo over document commands. An entry holds the commands that undo a
// step and the commands that redo it. Steps that share a gesture id (one drag
// of a slider, sent as many setParam commands) merge into one entry.
import { applyCommands, type Command, type GraphDoc } from "./doc.ts";

interface Entry {
  undo: Command[];
  redo: Command[];
  gesture?: string;
}

const LIMIT = 500;

export class History {
  private past: Entry[] = [];
  private future: Entry[] = [];

  /** Record a step that was just applied. `undo` is what applyCommands returned. */
  record(redo: readonly Command[], undo: readonly Command[], gesture?: string): void {
    if (undo.length === 0) return;
    this.future.length = 0;
    const last = this.past[this.past.length - 1];
    if (gesture && last?.gesture === gesture) {
      // Undo the later part first, then what the gesture started from.
      last.undo = [...undo, ...last.undo];
      last.redo = [...last.redo, ...redo];
      return;
    }
    this.past.push({ undo: [...undo], redo: [...redo], gesture });
    if (this.past.length > LIMIT) this.past.shift();
  }

  /** Undo one step. Returns the commands that were applied, or null with nothing to undo. */
  undo(doc: GraphDoc): Command[] | null {
    const entry = this.past.pop();
    if (!entry) return null;
    applyCommands(doc, entry.undo);
    this.future.push(entry);
    return entry.undo;
  }

  redo(doc: GraphDoc): Command[] | null {
    const entry = this.future.pop();
    if (!entry) return null;
    applyCommands(doc, entry.redo);
    this.past.push(entry);
    return entry.redo;
  }

  /**
   * Take back the step a gesture made, as if it had not happened (it cannot
   * be redone). Returns the commands applied, or null if the last step is not
   * that gesture's.
   */
  abandon(doc: GraphDoc, gesture: string): Command[] | null {
    if (this.past[this.past.length - 1]?.gesture !== gesture) return null;
    const entry = this.past.pop()!;
    applyCommands(doc, entry.undo);
    return entry.undo;
  }

  clear(): void {
    this.past.length = 0;
    this.future.length = 0;
  }

  get counts(): { undo: number; redo: number } {
    return { undo: this.past.length, redo: this.future.length };
  }
}
