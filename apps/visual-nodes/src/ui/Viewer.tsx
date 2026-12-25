// The output node's picture, behind the graph. It sits in tldraw's Background
// slot, which the camera does not move, so panning and zooming leave it alone.
// The host's presenter draws into its canvas at that node's size; CSS
// fits that into the canvas area (object-fit), so nothing here tracks a size.
import { useEffect, useRef } from "react";
import { useSnapshot } from "valtio";
import { countRender, engine, graph, ui } from "./store.ts";

let shownCanvas: HTMLCanvasElement | null = null;

/** The output alone, on the whole screen (Escape leaves). */
export function viewerFullScreen(): void {
  void shownCanvas?.requestFullscreen();
}

function OutputPicture() {
  const { doc, info } = useSnapshot(graph);
  const [width, height] = info[doc.output ?? ""]?.size ?? doc.resolution;
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const presenter = engine()?.presenter;
    if (!canvas || !presenter) return;
    shownCanvas = canvas;
    const stop = presenter.register(canvas, () => graph.doc.output);
    return () => {
      stop();
      if (shownCanvas === canvas) shownCanvas = null;
    };
  }, []);
  return <canvas ref={ref} className="vn-viewer__canvas" width={width} height={height} />;
}

export function Viewer() {
  countRender("Viewer");
  const { viewer } = useSnapshot(ui);
  const hasOutput = useSnapshot(graph).doc.output !== null;
  return <div className="tl-background vn-viewer">{viewer === "shown" && hasOutput ? <OutputPicture /> : null}</div>;
}
