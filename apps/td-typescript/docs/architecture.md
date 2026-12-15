# Project layout

The product lives in this app. Its scripts orchestrate shared components in avTools.

- [Native runtime](../../../packages/native-webgpu) contains the C++ operators, embedded V8/Dawn host and TypeScript adapters. The TOP renders textures and the CHOP exchanges sample buffers.
- [Native compiler](../../../tools/td-native-build) watches entries and generates projects from the [template](../../../tools/td-native-build/template). Edit shared sources before regenerating the SDK.
- [Core timing](../../../packages/core-timing) and the [p5gpu renderer](../../deno-notebooks/tools/p5gpu_renderer.ts) are shared with other hosts.
- [Release packaging](../../../packages/native-webgpu/scripts/td-examples.mjs) copies an explicit list of example files. The generated app-local `Plugins/` directory holds the current distribution and its version. The ZIP lives in `packages/native-webgpu/prebuilt/` at the repository root.

The source app and the generated user project share a name. Create user projects beside their own saved TouchDesigner files, outside this source folder.
