# touch-bridge

Multitouch and the pen from the Alogic touchscreen, in web pages on a Mac. The
panel is read through macOS's input system and kept from the rest of it, so
touches neither move the mouse nor make trackpad gestures, and a page gets the events a touch browser gives: nothing in its own
code is for this.

In an app with Vite, add the plugin:

```ts
import { touchBridge } from "../../packages/touch-bridge/vite.ts";

export default defineConfig({ plugins: [touchBridge()] });
```

`npm run dev` then runs the bridge and adds `touch.js` to every page. Open the
page at `localhost`, not at a network address. Builds have nothing of it.

Without Vite: `startTouchBridge()` from `bridge.ts` in a Node server, or
`npm start` here, and in the page, before its scripts:

```html
<script type="module" src="http://localhost:5310/touch.js"></script>
```

- **A touch goes to the window under it**, windows the page opened and draws
  into included.
- **Test page**: http://localhost:5310 while it runs.
- **Several apps at once** share one bridge; when the one running it ends,
  another takes over.
- **Permission**: the first time, macOS asks to let **TouchBridge** monitor
  input. It is a small app made here (`.build`), so that the terminal needs no
  such permission. After a change to `reader.m` it is another app to macOS, and
  asks again.
- **UPDD**, the driver Alogic gives, is not needed, and keeps the panel to
  itself: uninstall it, or switch off both its programs and its driver
  extension, and plug the panel in again.
- **When the bridge is not running** macOS has the panel. Newly plugged in, it
  acts as a mouse; once the bridge has run, it stays in its multitouch mode,
  which macOS does nothing with.
- **Another panel** has other numbers and maybe another format: both are in
  `reader.m`.
- What is missing is in [TODO.md](TODO.md).

| File | |
| --- | --- |
| `reader.m` | reads the panel, prints a line for each finger and the pen |
| `bridge.ts` | runs the reader (compiling it when it changed), sends its lines to the page in front |
| `touch.js` | in the page: makes the events |
| `vite.ts` | the plugin |
