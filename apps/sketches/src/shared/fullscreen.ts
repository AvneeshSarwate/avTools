// Page fullscreen from a tap (browsers allow it only from a gesture), then a
// landscape lock where the browser allows one (Android, in fullscreen only).
// iPhone Safari has no page fullscreen: `canFullscreen` is false there, and a
// view that wants landscape turns itself (or Add to Home Screen stands in).
import { useEffect, useState } from "react";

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
  return on;
}

/** The window's size, followed (resize and orientation changes). */
export function useViewport() {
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
  return viewport;
}
