# touch-bridge

Multitouch and the pen from the Alogic touchscreen, in web pages on a Mac. The
panel is read over USB, so macOS and its trackpad gestures never see the
touches, and a page gets the events a touch browser gives: nothing in its own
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

- **Test page**: http://localhost:5310 while it runs.
- **Several apps at once** share one bridge; when the one running it ends,
  another takes over.
- **UPDD**, the driver Alogic gives, must not be running, but its system
  extension must stay installed: it keeps macOS's own driver off the panel.
- **Another panel** has other numbers and maybe another format: both are in
  `reader.m`.
- What is missing is in [TODO.md](TODO.md).

| File | |
| --- | --- |
| `reader.m` | reads the panel, prints a line for each finger and the pen |
| `bridge.ts` | runs the reader (compiling it when it changed), sends its lines to the page in front |
| `touch.js` | in the page: makes the events |
| `vite.ts` | the plugin |
