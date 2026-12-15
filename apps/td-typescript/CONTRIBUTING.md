# Contributor setup

Clone avTools and run the commands below from `apps/td-typescript`. The compiler and runtime stay in their shared monorepo locations. You can skip the other apps’ setup scripts.

## Prerequisites

Use Node 22.20 or a later 22.x release for the native architecture, npm 10 or newer, Git 2.30 or newer, Python 3.10+, curl, tar and rustup. Git 2.46+ avoids a depot_tools warning. Install the same Rust release that the compiler pins.

```sh
rustup toolchain install 1.99.1 --profile minimal
```

Use a native Rust host, `aarch64-apple-darwin` or `x86_64-pc-windows-msvc`. Keep Cargo's default per-project target directories. A global `CARGO_TARGET_DIR` can move libraries away from the paths used by native linkers.

### macOS arm64

Use macOS 15 or newer, Apple Command Line Tools with Apple Clang 16 and SDK 15 or newer, CMake 3.22+ and Ninja 1.10+. Allow about 35 GiB of free disk for a fresh build. The disk check is advisory. Typical installation commands are

```sh
xcode-select --install
brew install cmake ninja
```

The default TD application is `/Applications/TouchDesigner.app`. Override it with `export TOUCHDESIGNER_INSTALL="/path/to/TouchDesigner.app"`. The headers are under `Contents/Resources/tfs/Samples/CPlusPlus/` in the app.

### Windows x64

Use a short, space-free checkout directory such as `C:\src\tdts`. In Visual Studio Installer select Visual Studio 2026 Build Tools, Desktop development with C++, CMake tools for Windows (4.2+) and Windows SDK 10.0.28000.x. Use the MSVC Rust host. Ensure `python --version` works in PowerShell. The Windows build uses the VS installation detected by vswhere, Chromium's pinned clang, the Windows system curl and tar, and Ninja from Chromium.

The default TD installation is `C:\Program Files\Derivative\TouchDesigner`, with headers below `Samples\CPlusPlus`. The native tools put upstream dependencies in `C:\src\td-typescript-deps` and create a junction from `packages\native-webgpu\upstream`. Choose a unique dependency directory for each checkout. Allow roughly 55 GiB for sources and native builds. Avoid recursive cleanup commands that traverse junctions.

Optional PowerShell overrides, set before the first bootstrap, are

```powershell
$env:vs2026_install = 'D:\VS\18\BuildTools'
$env:AVTOOLS_UPSTREAM_DIR = 'D:\tdts-deps'
$env:TOUCHDESIGNER_INSTALL = 'D:\TouchDesigner'
$env:AVTOOLS_BUILD_JOBS = '3'
```

The Windows path has been reviewed from macOS. Windows Cargo lockfiles and the Windows Dawn patch sequence have been checked. Windows compilation, DLL packaging and D3D12 execution still need a Windows runner. Skia and the macOS Canvas2D integration remain outside the Windows build.

## First build

```sh
npm ci
npm run doctor
npm run bootstrap
npm run build
npm test
```

1. The app has a lockfile for reproducible setup. Bootstrap installs the dependencies of the runtime and sketch compiler.
2. Doctor checks versions, native architecture, SDKs, toolchain availability, disk and optional TD headers. `npm run doctor -- --plugins` requires both sets of TD headers.
3. Bootstrap installs locked nested npm dependencies and fetches the Rust crates for this host. It verifies node-webgpu, Dawn, depot_tools, Chromium build scripts, V8 and the macOS Syphon checkout by Git revision. Chromium tooling handles its own DEPS and tool downloads. Local scripts check SHA-256 before extracting libuv, the Mac clang archive and Skia. See the [manifest](../../packages/native-webgpu/native-manifest.json) and [Skia pin](../../packages/native-webgpu/scripts/skia.mjs).
4. Build stages the native sources, compiles the runtime and probe, generates SDK types and examples, and builds the CLI. When the TOP and CHOP headers are available it also packages both operators. Use `npm run build -- --standalone` for a header-independent build or `npm run build -- --plugins` to fail if the headers are missing.
5. Test uses a temporary generated project and native executable. It opens no TouchDesigner session. The GPU test uses Metal on macOS and D3D12 by default on Windows. Use `npm run test:cpu` on a headless machine with no usable hardware adapter.

First-time installation requires access to npm, crates.io, GitHub, the Google source repositories, Chromium CIPD and Google storage. The download and native build directories are ignored by Git.

## Distribution

`npm run fetch` downloads the current platform release into this app’s ignored `Plugins/` folder. On a new release machine, run it before the first package build to continue the published version number. On an existing checkout, keep the previous `Plugins/version.json` alongside the plugins. Packaging compares the payload hash and increments the version only when it changes.

`npm run pack:plugins` repackages an existing build. The local ZIP lives under `packages/native-webgpu/prebuilt/` in avTools. Neither building nor testing publishes a release. See the [release guide](../../packages/native-webgpu/prebuilt/README.md#updating-and-publishing-the-binary) for the separate publication command.

## Iteration

| Change | Command |
| --- | --- |
| TOP or CHOP wrapper or bundled renderer JavaScript | `npm run build:plugins` after a full build |
| Shared compiler, generated types, examples or combined changes | `npm run build` |
| Embedded runtime only | `npm run build:runtime`, then `npm run build:plugins` to update the packaged copies |
| Dependency revisions or lockfiles | `npm run bootstrap`, then `npm run build` |

The native build uses Cargo and Ninja incrementally. A repeated plugin build refreshes the current pair and ZIP once. Local version numbers can advance. `AVTOOLS_BUILD_JOBS` controls the main compiler and Ninja worker count. Reduce it if the system starts swapping. The embedded artifacts live in `packages/native-webgpu/upstream/node-webgpu/third_party/dawn/out/avtools-v8/` or `out/avtools-win/`.

## Tests

| Command | Scope |
| --- | --- |
| `npm run test:setup` | Local download retries, SHA checks and unchanged generated file timestamps |
| `npm run test:cpu` | CLI builds TOP and CHOP examples. Two V8 instances exercise timers, microtasks, error handling, GC and cancellation. |
| `npm test` | CPU checks plus a native GPU buffer copy and mapped readback. macOS also checks Three.js CanvasTexture, fonts, pixels, async drawing and texture copies. |
| `npm start` | On macOS compile and render two actual template sketches to PNG with the standalone runtime. On Windows run the native smoke tests. |
| `npm run test:packaged` | macOS only. Render the same sketches using the distributed CLI and signed TOP resources. |
| `npm run test:stress` | macOS only. Check six generations and 120 layer and pixel operations. |
| `npm run test:browser` | macOS only. Run the native probe, compare against p5 1.x and 2.x in headless Chromium, then benchmark geometry. |
| `npm run test:cli` | macOS only. Verify the distributed CLI can run after relocation. |

Before running the optional browser suite, run `cd ../../packages/native-webgpu`, `npx playwright install chromium --only-shell`, then `cd ../../apps/td-typescript`. A compatible local Chromium executable may also be selected via `CHROMIUM_PATH`. Run native probes sequentially and after the build completes. They reuse scratch paths and enforce a script budget.

## Recovery

- Rerun bootstrap after an interrupted fetch. Verified completed downloads are reused. Partial archives retry with HTTP range requests and fall back to fresh downloads. Git checkouts are revision checked. New clones use temporary paths. An interrupted top-level clone can leave an unreferenced `.fetch-*` directory.
- Use `npm run bootstrap -- --sync` to force Chromium dependency synchronization. The patcher reconstructs the ordered changes from pinned Git blobs and accepts known intermediate states. If it reports an unrecognized local edit, save your edit before restoring that file. It will not reset your checkout.
- If a pinned Git revision changes, move the old dependency checkout aside before running bootstrap. Do not point two source trees at the same writable Dawn directory.
- When a runtime test reports no adapter, run the CPU test and check the hardware driver or session. The CPU check does not establish GPU rendering parity.

## CI

[Clean native build](../../.github/workflows/td-typescript-clean.yml) runs only on manual dispatch. Supply ephemeral self-hosted runners with the listed prerequisites and the labels `td-clean` plus `td-cpu` or `td-gpu`, together with the standard OS and architecture labels. Use a short workspace path on Windows. The workflow rejects existing native outputs and dependency trees. CPU runs require no TD or display. Enable the GPU and plugin options for hardware and packaged checks respectively. No artifacts are published.
