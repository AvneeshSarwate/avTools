// Dev only: how often each component renders, in window.__plaitsRenders, for
// checking that continuous updates (playheads, voice counts, launch states,
// knob drags) re-render only what shows them. A no-op in production builds.
const renders: Record<string, number> = {};
if (import.meta.env.DEV) Object.assign(window, { __plaitsRenders: renders });

export function countRender(name: string) {
  if (import.meta.env.DEV) renders[name] = (renders[name] ?? 0) + 1;
}
