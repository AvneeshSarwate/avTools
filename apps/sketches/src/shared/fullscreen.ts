// Page fullscreen from a tap (browsers allow it only from a gesture), then a
// landscape lock where the browser allows one (Android, in fullscreen only).
// iPhone Safari has no page fullscreen: `canFullscreen` is false there, and a
// view that wants landscape turns itself (or Add to Home Screen stands in).
import { createContext, useContext, useEffect, useState } from "react";
import { proxy, useSnapshot } from "valtio";

/**
 * A stage size and fullscreen state that stand in for the window's (a take
 * rendered at the size of the window it was recorded in): null follows the window.
 */
export const stageOverride = proxy<{ viewport: { w: number; h: number } | null; fullscreen: boolean | null }>({
  viewport: null,
  fullscreen: null,
});

type WebkitDocument = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> };
type WebkitElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };
type LockableOrientation = ScreenOrientation & { lock?: (orientation: string) => Promise<void> };

const webkitDocument = document as WebkitDocument;
export const canFullscreen = !!(document.fullscreenEnabled || webkitDocument.webkitFullscreenEnabled);
const fullscreenElement = () => document.fullscreenElement ?? webkitDocument.webkitFullscreenElement ?? null;

export async function toggleFullscreen({ landscape = true } = {}) {
  try {
    if (fullscreenElement()) {
      await (document.exitFullscreen?.() ?? webkitDocument.webkitExitFullscreen?.());
      return;
    }
    const root = document.documentElement as WebkitElement;
    await (root.requestFullscreen?.() ?? root.webkitRequestFullscreen?.());
    if (landscape) await (screen.orientation as LockableOrientation | undefined)?.lock?.("landscape");
  } catch {
    // No lock here (iPad, desktop) or fullscreen refused: the view still turns itself
  }
}

export function useFullscreen() {
  const override = useSnapshot(stageOverride).fullscreen;
  const [on, setOn] = useState(() => !!fullscreenElement());
  useEffect(() => {
    const update = () => setOn(!!fullscreenElement());
    document.addEventListener("fullscreenchange", update);
    document.addEventListener("webkitfullscreenchange", update);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      document.removeEventListener("webkitfullscreenchange", update);
    };
  }, []);
  return override ?? on;
}

/** The box a page gives a sketch it embeds, in place of the window (null: the window). */
export const ViewportContext = createContext<{ w: number; h: number } | null>(null);

/** The size there is to fill: the window's, followed (resize and orientation changes), or the box an embedding page gives. */
export function useViewport() {
  const box = useContext(ViewportContext);
  const [viewport, setViewport] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, []);
  const override = useSnapshot(stageOverride).viewport;
  return box ?? (override ? { w: override.w, h: override.h } : viewport);
}
