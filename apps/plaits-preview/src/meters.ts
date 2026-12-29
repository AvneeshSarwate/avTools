// Who shows which effect's meters, whether the effect runs in the page
// (fxChain.ts) or in the native host (nativeEngine.ts).
export type MeterListener = (values: Float32Array) => void;
export const meterListeners = new Map<string, MeterListener>();
const followers: ((id: string) => void)[] = [];

/** Called with an effect's id when its listener comes or goes. */
export function onMeterListener(follow: (id: string) => void) {
  followers.push(follow);
}

/** What an effect's meters show, for its editor, whenever it runs. */
export function watchMeters(id: string, listen: MeterListener): () => void {
  meterListeners.set(id, listen);
  for (const follow of followers) follow(id);
  return () => {
    if (meterListeners.get(id) !== listen) return;
    meterListeners.delete(id);
    for (const follow of followers) follow(id);
  };
}
