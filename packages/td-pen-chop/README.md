# Pen Input CHOP for TouchDesigner (Windows)

A C++ CHOP that reads Surface Pen data (Windows Ink `WM_POINTER` messages) inside
TouchDesigner. It installs a thread-local `WH_GETMESSAGE` hook on TD's UI thread and
calls `GetPointerPenInfo` as each pen message is retrieved. The hook only observes;
TD's mouse behavior is unchanged.

Status: **milestones 1–4 pass**; the eraser channel is untested so far (run
`test/m4_eraser.py` with the eraser end; the Info DAT's `pen_flags_seen` shows which pen
flags Windows sent). Robustness (milestone 5) and perform mode / Window COMP
(milestone 6) come next.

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

## Channels

One sample per channel, cooking every frame. All pen channels are 0 while Active is off.

| Channel | Range | Source |
| --- | --- | --- |
| `pressure` | 0–1 | `pressure / 1024` while in contact, else 0 (see Hold Last Value) |
| `tiltx`, `tilty` | −90 to 90 degrees | `tiltX`, `tiltY`; the Slim Pen 2 reports tilt only in contact and 0 while hovering |
| `rotation` | 0–359 degrees | `rotation`; always 0 on the Slim Pen 2 (not reported) |
| `down` | 0/1 | `POINTER_FLAG_INCONTACT`; cleared by `WM_POINTERUP` |
| `inrange` | 0/1 | hovering or in contact; 0 after `WM_POINTERLEAVE` |
| `barrel` | 0/1 | `PEN_FLAG_BARREL` (side button), hovering or in contact |
| `eraser` | 0/1 | `PEN_FLAG_ERASER` or `PEN_FLAG_INVERTED` |
| `screenx`, `screeny` | pixels | `ptPixelLocation` (debug) |
| `msgcount` | counter | pen messages received since the DLL loaded |
| `hookok` | 0/1 | this instance holds the hook and it is installed |

## Parameters

| Parameter | Default | Purpose |
| --- | --- | --- |
| Active | on | holds the shared hook; the last active instance to turn off (or be deleted) removes it |
| Normalize Tilt | off | tilt as −1 to 1 instead of degrees |
| Hold Last Value | off | after a lift, `pressure` keeps the last in-contact value instead of dropping to 0 |

## Diagnostics

Info CHOP: `hookok`, `msgcount`, `lasterror` (install error, else the latest
`GetPointerPenInfo` error), `samethread` (constructor and `execute()` run on the thread that
owns TD's visible window), `hookcalls`, `pointermsgs`, `pressurelevels`, `refcount`.

Info DAT: thread ids, reference count, install error, read successes and failures, raw and
last pressure, distinct pressure levels, down/up/leave counts, whether tilt and rotation
are reported, and every top-level window of the process with its owner thread.

The CHOP warns when the hook fails to install or when its code runs off TD's window thread.

## Automated fixtures

The fixtures open a separate TD instance, so an already open project is untouched.

```powershell
.\test\make_fixture_toe.ps1 -Script m1_thread_check.py -Out $env:TEMP\pen\m1.toe
.\test\run_fixture.ps1 -Toe $env:TEMP\pen\m1.toe -Result m1_result.json
```

`make_fixture_toe.ps1` expands `packages/native-webgpu/native/td/example/Sketch.toe`, replaces its
`bootstrap` Execute DAT with an `onStart` that runs the fixture script, and collapses it
again. With `-QuitAfterFrames 0` the script quits TD itself. Fixtures write
`test/<name>_result.json`; `test/_common.py` holds their shared setup.

| Fixture | Needs the pen | Checks |
| --- | --- | --- |
| `m1_thread_check.py` | no | thread ownership, hook install (written for the milestone 1 channel set) |
| `m23_pressure.py` | yes | pressure range, levels, lift behavior |
| `m4_params.py` | no | parameters, reference count across two instances, Info CHOP |
| `m4_pen.py` | yes | tilt, rotation, barrel, eraser, range, Normalize Tilt, Hold Last Value |
| `m4_eraser.py` | yes (eraser end) | `m4_pen.py` stopping after 12 s in range |

## Milestone 1 result (2026-12-07, TD 2025.33230, Surface Pro 8)

Constructor, `execute()` and hook all ran on thread 15976, which owns the visible
`TouchDesigner Window`. `samethread` = 1, `hookok` = 1, the hook saw 69 messages in 185
frames, including 17 pen messages (the pen was hovering) with 17 successful
`GetPointerPenInfo` reads and no failures. The threading risk from the plan does not apply.

## Milestones 2–3 result (2026-12-07)

Fixture `test/m23_pressure.py` (records until 10 s of pen contact), four strokes including
slow light-to-hard presses:

| Check | Result |
| --- | --- |
| Pen messages read | 2760, 0 `GetPointerPenInfo` failures |
| Pressure range while down | 0.104–1.000 (153 frames held at 1.0) |
| Distinct raw levels (hook) | 595; spec needs ≥ 256 |
| Distinct per-frame values while down | 300 of 598 frames |
| Pressure 0 on the first frame after lift | 3 of 3 lifts |
| Frames with pressure > 0 while up | 0 |
| Largest frame-to-frame change while down | 0.163, during a fast release; slow presses rise monotonically |

First-contact pressure ranged 0.15–0.48 depending on how fast the pen landed.

## Milestone 4 result (2026-12-07)

`m4_params.py`: 15 of 15 checks pass. The reference count went 2 → 1 → 0 → 2 → 1 as
instances were deactivated, reactivated and deleted; the hook was removed only at 0; an
inactive instance outputs zeros.

`m4_pen.py`, two instances (A default, B with Normalize Tilt and Hold Last Value), 24 s in range:

| Check | Result |
| --- | --- |
| Pen messages read | 4216, 0 failures, 645 distinct pressure levels |
| Tilt while in contact | nonzero in 781 of 781 frames; x −40 to 36, y −41 to 35 degrees |
| Tilt while hovering | 0 in all 644 hover frames (the driver sets the tilt mask but reports 0) |
| Rotation | not reported (`rotation_reported` = 0); stays 0 |
| Barrel button | 11 presses, 142 frames, both hovering and in contact |
| Eraser | not exercised in this run |
| Range | 9 entries, 10 `WM_POINTERLEAVE`; 0 out-of-range frames with nonzero pen channels |
| Normalize Tilt | B = A / 90 to within 1.5e-8 |
| Hold Last Value | B = A while down; B nonzero on all 9988 frames after the first lift |
