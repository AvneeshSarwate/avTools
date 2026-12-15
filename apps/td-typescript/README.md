# TD TypeScript · Public alpha

Draw with WebGPU, p5 or Canvas 2D in a TouchDesigner TOP. Generate and process channels in a CHOP. Save a TypeScript file in your editor and watch the operator reload it. The plugins include V8 and the TypeScript compiler, so the built-in examples run without a terminal or a separate watcher.

[Download for Apple Silicon](https://github.com/AvneeshSarwate/avTools/releases/download/td-plugins/avtools-td-plugins-macos-arm64.zip) · [Download for Windows x64](https://github.com/AvneeshSarwate/avTools/releases/download/td-plugins/avtools-td-plugins-windows-x64.zip) · [Report an issue](https://github.com/AvneeshSarwate/avTools/issues)

## Try a sketch

1. Extract the ZIP. Save a new TouchDesigner project and copy the entire `Plugins` folder beside its `.toe`.
2. Create a **CPlusPlus TOP** or **CPlusPlus CHOP**. Select the matching `TDTypeScriptTOP` or `TDTypeScriptCHOP` plugin from that folder. Follow the [Mac](../../packages/native-webgpu/prebuilt/macos-arm64/README.md) or [Windows](../../packages/native-webgpu/prebuilt/windows-x64/README.md) guide for platform details.
3. Under **Build**, set **Template Parent Folder** to your project folder and click **Create Template Project** once. The plugin creates `td-typescript/` and selects an example. Other operators can use the same folder.
4. Open the generated folder in your editor. Change the color in [background.ts](../../tools/td-native-build/template/builtin-examples/TOP/background.ts) and save. Keep **Automatic Builds** and **Automatic Reload** enabled. For a CHOP, try [channels.ts](../../tools/td-native-build/template/builtin-examples/CHOP/channels.ts) with output channels `value ticks` and one sample.

## Explore

- [Example guide](examples/README.md) and [generated project API](../../tools/td-native-build/template/README.md)
- [p5](../../tools/td-native-build/template/P5.md), [TOP](../../packages/native-webgpu/TOUCHDESIGNER.md) and [CHOP](../../packages/native-webgpu/CHOP.md)
- [Custom parameters](../../packages/native-webgpu/PARAMETERS.md), [timing](../../packages/native-webgpu/TIMING.md), [MIDI](../../packages/native-webgpu/MIDI.md) and [OSC and files](../../packages/native-webgpu/IO.md)

## Alpha limitations

The Mac and Windows downloads update independently. Check `Plugins/version.json` when reporting an issue. The Skia Canvas 2D backend is currently Mac-only. Three.js requires a separate `npm install three@0.187.0` in your generated project. Save your work before replacing plugins and restart TouchDesigner to load a new native build.

## Build from source

Follow [CONTRIBUTING.md](CONTRIBUTING.md) for prerequisites, Windows setup and test options. From the avTools checkout run

```sh
cd apps/td-typescript
npm ci
npm run doctor
npm run bootstrap
npm run build
npm test
```

Use `npm run build -- --plugins` to require TouchDesigner headers and package both operators. See [project layout](docs/architecture.md) and [changes](CHANGELOG.md).
