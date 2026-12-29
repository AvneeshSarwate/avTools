# native-audio

Runs a web app's instruments and effects in the native CLAP host (`oscClapHost`, beside this repository, or
`$OSC_CLAP_HOST`) instead of in the page. Used by `apps/plaits-preview` and the composite in `apps/sketches`.

- `vite.ts`: `clapHost({ wsPort, oscPort })`, a Vite plugin. `npm run dev` then builds and runs the host, which ends with
  the dev server; its messages are marked `[clap-host]`. The page reaches it through the dev server (`<base>__clap-host`),
  so a tablet on the network can play it too. Give every app ports of its own. In a static build there is no host.
  `CLAP_HOST_ARGS` adds host options, e.g. `CLAP_HOST_ARGS="--device 1" npm run dev`.
- `host.ts`: `ClapHost`, the page's connection. `sync(graph)` says what the graph should be; only what changed is sent. It
  reconnects by itself and sends the graph again.
- `graph.ts`: the graph's types, and the difference between two. `osc.ts`: the packets.

One page at a time has a host's graph: a second tab in native mode takes it over.
