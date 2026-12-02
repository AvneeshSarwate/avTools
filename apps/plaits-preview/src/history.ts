// Snapshot undo/redo over one JSON-serializable document (after
// apps/sketches/src/shared/history.ts). Every commit pushes the state before
// the change; a commit with the same `coalesce` key within COALESCE_MS of the
// previous one extends that step (knob drags, tempo drags), so one gesture is
// one undo.
const COALESCE_MS = 700;
const LIMIT = 300;

export interface HistoryStatus {
  canUndo: boolean;
  canRedo: boolean;
  /** What the next undo / redo would revert / reapply. */
  undoLabel?: string;
  redoLabel?: string;
  /** The step just committed, undone or redone. */
  label?: string;
}

export interface History<T> {
  /**
   * `coalesce`: commits with the same key extend one step, within COALESCE_MS
   * of each other, or for as long as the key repeats when `gesture` is set
   * (the key names one gesture, e.g. a drag, however slow). `focus` names
   * what the step changed; undo and redo hand it to `restore` to show it.
   */
  commit(label: string, mutate: (doc: T) => void, options?: { coalesce?: string; gesture?: boolean; focus?: string }): void;
  undo(): boolean;
  redo(): boolean;
  /** Drop the stacks (after loading a project). */
  reset(): void;
}

export function createHistory<T>(
  doc: T,
  restore: (next: T, focus: string | undefined) => void,
  onChange: (status: HistoryStatus) => void,
): History<T> {
  type Step = { label: string; snapshot: string; focus?: string };
  const past: Step[] = [];
  const future: Step[] = [];
  let lastKey: string | undefined;
  let lastAt = 0;

  const snapshot = () => JSON.stringify(doc);
  const notify = (label?: string) =>
    onChange({
      canUndo: past.length > 0,
      canRedo: future.length > 0,
      undoLabel: past.at(-1)?.label,
      redoLabel: future.at(-1)?.label,
      label,
    });

  return {
    commit(label, mutate, options) {
      const now = performance.now();
      const extend = options?.coalesce !== undefined && options.coalesce === lastKey && (options.gesture || now - lastAt < COALESCE_MS) && past.length > 0;
      const before = extend ? null : snapshot();
      mutate(doc);
      if (before !== null) {
        // A no-op commit neither makes a step nor opens a coalescing window.
        if (before === snapshot()) return;
        past.push({ label, snapshot: before, focus: options?.focus });
        if (past.length > LIMIT) past.shift();
      }
      lastKey = options?.coalesce;
      lastAt = now;
      future.length = 0;
      notify(label);
    },
    undo() {
      const step = past.pop();
      if (!step) return false;
      future.push({ label: step.label, snapshot: snapshot(), focus: step.focus });
      lastKey = undefined;
      restore(JSON.parse(step.snapshot) as T, step.focus);
      notify(`undo ${step.label}`);
      return true;
    },
    redo() {
      const step = future.pop();
      if (!step) return false;
      past.push({ label: step.label, snapshot: snapshot(), focus: step.focus });
      lastKey = undefined;
      restore(JSON.parse(step.snapshot) as T, step.focus);
      notify(`redo ${step.label}`);
      return true;
    },
    reset() {
      past.length = 0;
      future.length = 0;
      lastKey = undefined;
      notify();
    },
  };
}
