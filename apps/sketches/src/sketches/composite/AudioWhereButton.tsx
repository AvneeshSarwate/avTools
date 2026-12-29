// Where the sketches' synths and drums play: in this page, or in the native
// CLAP host the dev server runs (shared/audioHost.ts).
import { useSnapshot } from "valtio";
import { audioHost, setNativeAudio } from "../../shared/audioHost";

const STATE = { on: "native", connecting: "native…", error: "native: failed", off: "native…" };

export function AudioWhereButton() {
  const { available, native, state, message } = useSnapshot(audioHost);
  if (!available) return null;
  return (
    <button className="composite__link" aria-pressed={native} onClick={() => setNativeAudio(!native)}
      title={native ? `Playing in the native CLAP host${message ? ` (${message})` : ""}. Click to play in this page` : "Playing in this page. Click to play in the native CLAP host"}>
      audio: {native ? STATE[state] : "page"}
    </button>
  );
}
