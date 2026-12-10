# avTools

## Verification: optimize for interactive development

The user iterates live with a running dev server. Keep the loop fast:

- Default check after a change: type-check (`npx tsc --noEmit` in the app),
  plus a short focused script only when there is logic worth checking.
- Don't open a browser (Playwright, screenshots, audio measurements) by
  default. Use heavier testing only when it's warranted: the user asks, a bug
  can't be reasoned out from the code, audio or visual output can't be judged
  any other way, or a change is risky enough that the user would want it
  checked before they try it.
- When a browser check is skipped, say what wasn't run so the user knows to
  try it.
