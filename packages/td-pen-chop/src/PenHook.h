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
	bool		hookOk = false;			// hook currently installed
	uint32_t	hookThread = 0;			// thread the hook was installed on
	uint32_t	installError = 0;		// GetLastError from a failed SetWindowsHookEx
	int32_t		refCount = 0;

	uint64_t	hookCalls = 0;			// messages removed from the queue on the hook thread
	uint64_t	pointerMsgs = 0;		// WM_POINTERDOWN / UPDATE / UP
	uint64_t	penMsgs = 0;			// of those, pointer type PT_PEN
	uint64_t	penInfoOk = 0;			// GetPointerPenInfo succeeded
	uint64_t	penInfoFail = 0;		// GetPointerPenInfo failed on a pen message
	uint32_t	lastPenInfoError = 0;	// GetLastError from the latest failure

	float		lastPressure = 0.0f;	// 0-1, latest successful read
};

// Installs the hook on the calling thread when the count goes 0 -> 1.
// Returns true when the hook is installed after the call.
bool acquire();

// Removes the hook when the count goes 1 -> 0.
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
