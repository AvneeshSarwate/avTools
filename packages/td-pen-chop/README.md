# Pen Input CHOP for TouchDesigner (Windows)

A C++ CHOP that reads Surface Pen data (Windows Ink `WM_POINTER` messages) inside
TouchDesigner. It installs a thread-local `WH_GETMESSAGE` hook on TD's UI thread and
calls `GetPointerPenInfo` as each pen message is retrieved. The hook only observes;
TD's mouse behavior is unchanged.

Status: **milestone 1 (thread check) passes.** The current build outputs diagnostics
only; pen channels (pressure, tilt, buttons) come next.

## Build

Needs Visual Studio 2022+ or Build Tools with the C++ workload (MSVC x64).

```powershell
.\build.ps1                # Release -> build\Release\PenInputCHOP.dll
.\build.ps1 -Toolset v143  # e.g. VS 2022 instead of the default v145 (VS 2026)
```

`sdk/` holds the CHOP headers copied from `C:\Program Files\Derivative\TouchDesigner\Samples\CPlusPlus\CHOP`
(TD 2025.33230, CHOP API 10). Re-copy them when TD is upgraded.

`src/PenHook.*` is plain Win32 with no TD types; `src/PenInputCHOP.*` is the TD-facing class.

## Load in TouchDesigner

- Development: a **CPlusPlus CHOP** with Plugin Path set to the DLL. TD locks a loaded
  DLL, so copy it elsewhere first (the fixtures do) or unload it before rebuilding.
- Install: copy `PenInputCHOP.dll` to `Documents\Derivative\Plugins` (global) or a
  `Plugins` folder next to the `.toe`. It appears as **Pen Input** under Custom in the OP Create dialog.

## Current channels (milestone 1 build)

| Channel | Meaning |
| --- | --- |
| `samethread` | 1 when the constructor and `execute()` both run on the thread that owns TD's visible window |
| `ctorsame`, `execsame` | the two halves of that check |
| `hookok` | hook installed |
| `hookcalls` | messages the hook saw removed from the UI thread's queue |
| `pointermsgs`, `penmsgs` | `WM_POINTERDOWN/UPDATE/UP` seen, and how many were `PT_PEN` |

The Info DAT adds thread ids, hook install error, `GetPointerPenInfo` successes and failures,
the latest pressure, and every top-level window of the process with its owner thread.

## Automated fixtures

The fixtures open a separate TD instance, so an already open project is untouched.

```powershell
.\test\make_fixture_toe.ps1 -Script m1_thread_check.py -Out $env:TEMP\pen\m1.toe
.\test\run_fixture.ps1 -Toe $env:TEMP\pen\m1.toe -Result m1_result.json
```

`make_fixture_toe.ps1` expands `apps/td-projects/starter/project.toe`, replaces its
`bootstrap` Execute DAT with an `onStart` that runs the fixture script and then quits, and
collapses it again. The fixture script writes `test/<name>_result.json`.

## Milestone 1 result (2026-12-07, TD 2025.33230, Surface Pro 8)

Constructor, `execute()` and hook all ran on thread 15976, which owns the visible
`TouchDesigner Window`. `samethread` = 1, `hookok` = 1, the hook saw 69 messages in 185
frames, including 17 pen messages (the pen was hovering) with 17 successful
`GetPointerPenInfo` reads and no failures. The threading risk from the plan does not apply.
