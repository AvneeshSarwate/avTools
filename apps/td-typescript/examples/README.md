# Examples

Set **TypeScript File** to a file under the generated project's `builtin-examples` directory. Each entry is a single sketch. The first lines describe its connections and settings. Use a TOP for files under [TOP](../../../tools/td-native-build/template/builtin-examples/TOP) and a CHOP for files under [CHOP](../../../tools/td-native-build/template/builtin-examples/CHOP).

| Goal | Entry |
| --- | --- |
| Draw a circle | `TOP/background.ts` |
| Render a WebGPU triangle | `TOP/triangle.ts` |
| Spin a Three.js cube | `TOP/three.ts` after running `npm install three@0.187.0` |
| Animate a layer on Mac | `TOP/layers.ts` |
| Process a channel | `CHOP/channels.ts` |
| Declare controls | `CHOP/parameters.ts` or `TOP/parameters.ts` |

The release ZIP also includes ready-to-open projects in `Examples/`. Keep it alongside `Plugins/`. Try `sketch/Sketch.toe` for graphics or `channels/Channels.toe` for channel processing. The [packaging list](../../../packages/native-webgpu/scripts/td-examples.mjs) identifies their source files.
