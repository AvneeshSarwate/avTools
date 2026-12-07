// The view of the output node, at the top of the side column. The host's
// presenter draws into its canvas; React only sizes it.
import { useEffect, useRef } from "react";
import { useSnapshot } from "valtio";
import { countRender, engine, graph, ui } from "./store.ts";

export function Viewer() {
  countRender("Viewer");
  const { viewer } = useSnapshot(ui);
  const snap = useSnapshot(graph);
  const output = snap.doc.output;
  const [resX, resY] = snap.doc.resolution;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const presenter = engine()?.presenter;
    if (!canvas || !presenter) return;
    // The canvas's pixels follow its size on screen (the presenter redraws on a size change).
    const resize = new ResizeObserver(() => {
      const scale = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    });
    resize.observe(canvas);
    const stop = presenter.register(canvas, () => graph.doc.output);
    return () => {
      resize.disconnect();
      stop();
    };
  }, [viewer === "hidden"]);

  if (viewer === "hidden") {
    return (
      <div className="vn-viewer__bar vn-viewer__bar--closed">
        <span className="ui-caption">output</span>
        <span className="vn-viewer__name">{output ?? "none"}</span>
        <span className="vn-spacer" />
        <button type="button" className="vn-flag" title="show the viewer" onClick={() => (ui.viewer = "shown")}>
          +
        </button>
      </div>
    );
  }
  return (
    <div className="vn-viewer">
      <div className="vn-viewer__bar">
        <span className="ui-caption">output</span>
        <span className="vn-viewer__name">{output ?? "none (press O on a node)"}</span>
        <span className="vn-spacer" />
        <button type="button" className="vn-flag" title="full screen" onClick={() => void canvasRef.current?.requestFullscreen()}>
          ⛶
        </button>
        <button type="button" className="vn-flag" title="hide the viewer" onClick={() => (ui.viewer = "hidden")}>
          –
        </button>
      </div>
      <canvas ref={canvasRef} className="vn-viewer__canvas" style={{ aspectRatio: `${resX} / ${resY}` }} />
    </div>
  );
}
