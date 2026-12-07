// Clip launching for the session grid. The engine plays any set of clips
// (engine.ts startClip / stopPlayer); the rule that a column (one Plaits
// instance) plays one clip at a time lives only here, in what a launch stops.
//
// Launches land on the next launch-quantization boundary of the transport
// (doc.quantize). Launching with the transport stopped starts it, with the
// clip at its beginning.
import { requestPlayback, isCurrentRequest, stop, currentPlayers, launchBeat, startAudio, startClip, stopPlayer, transportBeat } from "./engine";
import { doc, locateClip, quantizeBeats, ui } from "./model";

const boundary = () => launchBeat(quantizeBeats(doc.quantize));

/** Stop what an instance plays (or has queued) from a beat. */
function stopInstanceAt(instanceId: string, at: number) {
  for (const player of [...currentPlayers()]) {
    if (player.instanceId === instanceId) stopPlayer(player.id, at);
  }
}

/** Launch clips together (one per column is the UI's rule: each replaces its column's). */
async function launchAll(entries: { instanceId: string; clipId: string | null }[]) {
  const request = requestPlayback();
  if (ui.sequencing) stop();
  else if (!ui.playing) {
    // Launching with the transport stopped starts it (and audio, on the first click).
    if (!entries.some((entry) => entry.clipId)) return;
    await startAudio();
    if (!isCurrentRequest(request)) return;
  }
  const at = boundary();
  for (const { instanceId, clipId } of entries) {
    stopInstanceAt(instanceId, at);
    if (clipId) startClip(instanceId, clipId, at);
  }
}

export function launchClip(clipId: string) {
  const found = locateClip(doc, clipId);
  if (found) void launchAll([{ instanceId: found.instance.id, clipId }]);
}

/** A scene: every column plays its clip in that row; columns with an empty slot there stop. */
export function launchScene(row: number) {
  void launchAll(doc.instances.map((instance) => ({ instanceId: instance.id, clipId: instance.clips[row]?.id ?? null })));
}

export function stopInstance(instanceId: string) {
  if (ui.sequencing) return stop();
  if (ui.playing) stopInstanceAt(instanceId, boundary());
}

export function stopAllClips() {
  if (ui.sequencing) return stop();
  if (!ui.playing) return;
  const at = boundary();
  for (const player of [...currentPlayers()]) stopPlayer(player.id, at);
}

export type SlotState = "playing" | "queued" | "stopping";

/** What each clip is doing now, by clip id; and which columns are stopping. */
export function launchStates(): { clips: Map<string, SlotState>; stopping: Set<string> } {
  const clips = new Map<string, SlotState>();
  const stopping = new Set<string>();
  const beat = transportBeat();
  if (beat === null) return { clips, stopping };
  for (const player of currentPlayers()) {
    if (player.start > beat) clips.set(player.clipId, "queued");
    else if (player.end < Infinity) {
      if (clips.get(player.clipId) !== "queued") clips.set(player.clipId, "stopping");
      stopping.add(player.instanceId);
    } else clips.set(player.clipId, "playing");
  }
  return { clips, stopping };
}

/** Where the focused clip's playhead is (beats into its loop), or null when it is not playing. */
export function clipPlayhead(clipId: string, loopLength: number): number | null {
  const beat = transportBeat();
  if (beat === null || !(loopLength > 0)) return null;
  const player = currentPlayers().find((candidate) => candidate.clipId === clipId && candidate.start <= beat && beat < candidate.end);
  return player ? (beat - player.start) % loopLength : null;
}
