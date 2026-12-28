// A canvas filling its parent that shows a node's picture, drawn by the presenter.
import { useEffect, useRef } from "react";
import { engine } from "./store.ts";

/** `node` is asked every frame which node to show; null is black. */
export function PictureCanvas({ node }: { node: () => string | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const latest = useRef(node);
  latest.current = node;
  useEffect(() => {
    const canvas = canvasRef.current;
    const presenter = engine()?.presenter;
    if (!canvas || !presenter) return;
    // The window it is shown in: the panel may have been popped out.
    const view = canvas.ownerDocument.defaultView ?? window;
    const resize = new view.ResizeObserver(() => {
      const scale = view.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    });
    resize.observe(canvas);
    const stop = presenter.register(canvas, () => latest.current());
    return () => {
      resize.disconnect();
      stop();
    };
  }, []);
  return <canvas ref={canvasRef} className="vn-preview__canvas" />;
}
