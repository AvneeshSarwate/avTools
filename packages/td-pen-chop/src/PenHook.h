// PenHook: process-wide WH_GETMESSAGE hook that observes Windows Ink pointer
// messages on the thread that installs it. No TouchDesigner types here, so the
// hook can be exercised from a plain Win32 test program.
#pragma once

#include <cstdint>
#include <string>
#include <vector>

namespace penhook
{

struct Stats
{
	// Hook state
	bool		hookOk = false;			// hook currently installed
	uint32_t	hookThread = 0;			// thread the hook was installed on
	uint32_t	installError = 0;		// GetLastError from a failed SetWindowsHookEx
	int32_t		refCount = 0;

	// Message counters (since the DLL loaded)
	uint64_t	hookCalls = 0;			// messages removed from the queue on the hook thread
	uint64_t	pointerMsgs = 0;		// WM_POINTERDOWN / UPDATE / UP
	uint64_t	penMsgs = 0;			// of those, pointer type PT_PEN
	uint64_t	penInfoOk = 0;			// GetPointerPenInfo succeeded
	uint64_t	penInfoFail = 0;		// GetPointerPenInfo failed on a pen message
	uint32_t	lastPenInfoError = 0;	// GetLastError from the latest failure

	// Latest pen state
	float		lastPressure = 0.0f;	// 0-1, latest successful read, contact or not
	float		pressure = 0.0f;		// 0-1 while in contact, 0 otherwise
	float		lastDownPressure = 0.0f;	// pressure of the latest in-contact sample
	uint32_t	rawPressure = 0;		// POINTER_PEN_INFO.pressure, 0-1024
	bool		down = false;			// pen tip in contact with the screen
	bool		inRange = false;		// hovering or in contact; cleared by WM_POINTERLEAVE
	int32_t		tiltX = 0;				// degrees, -90 to 90; 0 when the device doesn't report it
	int32_t		tiltY = 0;
	uint32_t	rotation = 0;			// degrees, 0-359; 0 when not reported
	bool		hasTilt = false;		// PEN_MASK_TILT_X/Y set on the latest read
	bool		hasRotation = false;	// PEN_MASK_ROTATION set on the latest read
	bool		barrel = false;			// PEN_FLAG_BARREL
	bool		eraser = false;			// PEN_FLAG_ERASER or PEN_FLAG_INVERTED
	uint32_t	penFlagsSeen = 0;		// OR of every penFlags value read (diagnostic)
	int32_t		screenX = 0;			// ptPixelLocation
	int32_t		screenY = 0;

	// Stroke counters
	uint32_t	pressureLevels = 0;		// distinct raw pressures seen while in contact
	uint64_t	downCount = 0;			// contact starts
	uint64_t	upCount = 0;			// contact ends
	uint64_t	leaveCount = 0;			// WM_POINTERLEAVE for the pen
};

// Installs the hook on the calling thread when the count goes 0 -> 1.
// Returns true when the hook is installed after the call.
bool acquire();

// Removes the hook when the count goes 1 -> 0 and clears the live pen state
// (down, inRange, pressure); counters are kept.
void release();

Stats stats();

struct WindowEntry
{
	uintptr_t	hwnd = 0;
	uint32_t	thread = 0;
	bool		visible = false;
	std::string	className;
	std::string	title;
};

// Top-level windows that belong to this process.
std::vector<WindowEntry> processWindows();

// True when the calling thread owns at least one visible top-level window of
// this process, i.e. it is a UI thread whose pointer messages the hook can read.
bool callingThreadOwnsVisibleWindow();

}
