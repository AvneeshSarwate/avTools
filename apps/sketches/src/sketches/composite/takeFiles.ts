// Take files, and handing a take to the player page (composite/?take). No
// sketch imports: the player page uses these before it loads the sketches.
import { isTake, TAKE_FORMAT, type Take } from "../../shared/take/take";

const stamp = (iso: string) => iso.slice(0, 19).replace(/[-:]/g, "").replace("T", "-");

export function takeFileName(take: Take) {
  return `take-${stamp(take.recordedAt)}.take.json`;
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function saveTakeFile(take: Take) {
  downloadBlob(new Blob([JSON.stringify(take)], { type: "application/json" }), takeFileName(take));
}

export async function readTakeFile(file: File): Promise<Take> {
  const data = JSON.parse(await file.text()) as unknown;
  if (!isTake(data)) throw new Error(`${file.name} is not a take file`);
  if (data.format > TAKE_FORMAT) throw new Error(`${file.name} is a newer take format (${data.format}) than this app reads (${TAKE_FORMAT})`);
  return data;
}

// --- the player page -------------------------------------------------------------
// window.open(player) then the player asks its opener for the take by message
// (same origin): a take can be larger than sessionStorage allows.

type TakeMessage = { type: "take-request" } | { type: "take"; take: Take };

/** Open the player page in a new tab, with `take` loaded (or its file picker when none). */
export function openPlayer(take: Take | null) {
  const url = new URL(location.href);
  url.search = "?take";
  const player = window.open(url, "_blank");
  if (!take || !player) return;
  const answer = (event: MessageEvent<TakeMessage>) => {
    if (event.source !== player || event.origin !== location.origin || event.data?.type !== "take-request") return;
    player.postMessage({ type: "take", take } satisfies TakeMessage, location.origin);
    window.removeEventListener("message", answer);
  };
  window.addEventListener("message", answer);
}

/** Player: the take its opener has for it, if any (resolves null after a moment otherwise). */
export function takeFromOpener(timeoutMs = 1500): Promise<Take | null> {
  const opener = window.opener as Window | null;
  if (!opener) return Promise.resolve(null);
  return new Promise((resolve) => {
    const done = (take: Take | null) => {
      window.removeEventListener("message", onMessage);
      clearTimeout(timer);
      resolve(take);
    };
    const onMessage = (event: MessageEvent<TakeMessage>) => {
      if (event.origin !== location.origin || event.data?.type !== "take" || !isTake(event.data.take)) return;
      done(event.data.take);
    };
    const timer = setTimeout(() => done(null), timeoutMs);
    window.addEventListener("message", onMessage);
    opener.postMessage({ type: "take-request" } satisfies TakeMessage, location.origin);
  });
}
