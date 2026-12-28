// Over the preview of grade: a line to drag sideways, with the picture before
// the grade on its left. Only the preview: the node's output is all graded.
import type { GradeNode } from "./Panel.tsx";

const CSS = `
.gr-wipe { position: absolute; inset: 0; overflow: hidden; touch-action: none; cursor: ew-resize; user-select: none; }
.gr-wipe__before { position: absolute; inset: 0; }
.gr-wipe__line { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: #fff; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.5); pointer-events: none; }
`;

export function Preview({ node }: { node: GradeNode }) {
  const { Input } = node;
  const { wipe = 0.5 } = node.useUi();
  const move = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    node.ui.wipe = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
  };
  return (
    <div
      className="gr-wipe"
      title="before | after: drag"
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        move(event);
      }}
      onPointerMove={(event) => {
        if (event.buttons & 1 && event.currentTarget.hasPointerCapture(event.pointerId)) move(event);
      }}
    >
      <style>{CSS}</style>
      <div className="gr-wipe__before" style={{ clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)` }}>
        <Input name="src" />
      </div>
      <div className="gr-wipe__line" style={{ left: `${wipe * 100}%` }} />
    </div>
  );
}
