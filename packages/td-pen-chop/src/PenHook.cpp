#include "PenHook.h"

#include <windows.h>
#include <bitset>
#include <mutex>

namespace penhook
{
namespace
{

std::mutex			gMutex;
HHOOK				gHook = nullptr;
Stats				gStats;
std::bitset<1025>	gSeenPressures;		// raw values 0-1024 seen while in contact

void
setDown(bool down)
{
	if (down && !gStats.down)
		gStats.downCount++;
	else if (!down && gStats.down)
		gStats.upCount++;
	gStats.down = down;
}

void
clearLiveState()
{
	setDown(false);
	gStats.pressure = 0.0f;
	gStats.inRange = false;
	gStats.barrel = false;
	gStats.eraser = false;
}

bool
isPointerContactMessage(UINT msg)
{
	return msg == WM_POINTERDOWN || msg == WM_POINTERUPDATE || msg == WM_POINTERUP;
}

bool
isPen(UINT32 id)
{
	POINTER_INPUT_TYPE type = PT_POINTER;
	return GetPointerType(id, &type) && type == PT_PEN;
}

void
readPen(const MSG* m, UINT32 id)
{
	POINTER_PEN_INFO info = {};
	if (!GetPointerPenInfo(id, &info))
	{
		gStats.penInfoFail++;
		gStats.lastPenInfoError = GetLastError();
		if (m->message == WM_POINTERUP)
		{
			setDown(false);
			gStats.pressure = 0.0f;
		}
		return;
	}
	gStats.penInfoOk++;

	const POINTER_FLAGS flags = info.pointerInfo.pointerFlags;

	// WM_POINTERUP can still carry INCONTACT on some drivers; the message
	// itself is the authority that contact ended.
	const bool down = m->message != WM_POINTERUP && (flags & POINTER_FLAG_INCONTACT) != 0;
	setDown(down);
	gStats.inRange = down || (flags & POINTER_FLAG_INRANGE) != 0;

	const UINT32 raw = info.pressure > 1024 ? 1024 : info.pressure;
	gStats.rawPressure = raw;
	gStats.lastPressure = float(raw) / 1024.0f;
	gStats.pressure = down ? gStats.lastPressure : 0.0f;
	if (down)
	{
		gStats.lastDownPressure = gStats.pressure;
		if (!gSeenPressures[raw])
		{
			gSeenPressures[raw] = true;
			gStats.pressureLevels++;
		}
	}

	gStats.hasTilt = (info.penMask & (PEN_MASK_TILT_X | PEN_MASK_TILT_Y)) != 0;
	gStats.tiltX = (info.penMask & PEN_MASK_TILT_X) ? info.tiltX : 0;
	gStats.tiltY = (info.penMask & PEN_MASK_TILT_Y) ? info.tiltY : 0;
	gStats.hasRotation = (info.penMask & PEN_MASK_ROTATION) != 0;
	gStats.rotation = gStats.hasRotation ? info.rotation : 0;

	gStats.penFlagsSeen |= info.penFlags;
	gStats.barrel = (info.penFlags & PEN_FLAG_BARREL) != 0;
	gStats.eraser = (info.penFlags & (PEN_FLAG_ERASER | PEN_FLAG_INVERTED)) != 0;

	gStats.screenX = info.pointerInfo.ptPixelLocation.x;
	gStats.screenY = info.pointerInfo.ptPixelLocation.y;
}

LRESULT CALLBACK
msgHook(int code, WPARAM wp, LPARAM lp)
{
	// wp == PM_NOREMOVE means PeekMessage only looked; the same message comes
	// through again when it is removed, so only count removals.
	if (code == HC_ACTION && wp == PM_REMOVE)
	{
		const MSG* m = reinterpret_cast<const MSG*>(lp);

		std::lock_guard<std::mutex> lock(gMutex);
		gStats.hookCalls++;

		if (isPointerContactMessage(m->message))
		{
			gStats.pointerMsgs++;
			const UINT32 id = GET_POINTERID_WPARAM(m->wParam);
			if (isPen(id))
			{
				gStats.penMsgs++;
				readPen(m, id);
			}
		}
		else if (m->message == WM_POINTERLEAVE)
		{
			// The pen left detection range or the window: nothing it reports is current.
			if (isPen(GET_POINTERID_WPARAM(m->wParam)))
			{
				gStats.leaveCount++;
				clearLiveState();
			}
		}
	}

	// Observe only: never modify or swallow the message.
	return CallNextHookEx(nullptr, code, wp, lp);
}

}

bool
acquire()
{
	std::lock_guard<std::mutex> lock(gMutex);
	gStats.refCount++;
	if (gHook == nullptr)
	{
		const DWORD thread = GetCurrentThreadId();
		gHook = SetWindowsHookExW(WH_GETMESSAGE, msgHook, nullptr, thread);
		if (gHook)
		{
			gStats.hookThread = thread;
			gStats.installError = 0;
		}
		else
		{
			gStats.installError = GetLastError();
		}
	}
	gStats.hookOk = gHook != nullptr;
	return gStats.hookOk;
}

void
release()
{
	std::lock_guard<std::mutex> lock(gMutex);
	if (gStats.refCount > 0)
		gStats.refCount--;
	if (gStats.refCount == 0 && gHook)
	{
		UnhookWindowsHookEx(gHook);
		gHook = nullptr;
		gStats.hookOk = false;
		gStats.hookThread = 0;
		// No hook, no updates: don't leave a stale stroke in the shared state.
		clearLiveState();
	}
}

Stats
stats()
{
	std::lock_guard<std::mutex> lock(gMutex);
	return gStats;
}

namespace
{

std::string
narrow(const wchar_t* s)
{
	const int n = WideCharToMultiByte(CP_UTF8, 0, s, -1, nullptr, 0, nullptr, nullptr);
	if (n <= 1)
		return {};
	std::string out(size_t(n - 1), '\0');
	WideCharToMultiByte(CP_UTF8, 0, s, -1, out.data(), n, nullptr, nullptr);
	return out;
}

BOOL CALLBACK
collectWindow(HWND hwnd, LPARAM lp)
{
	DWORD pid = 0;
	const DWORD thread = GetWindowThreadProcessId(hwnd, &pid);
	if (pid != GetCurrentProcessId())
		return TRUE;

	WindowEntry e;
	e.hwnd = reinterpret_cast<uintptr_t>(hwnd);
	e.thread = thread;
	e.visible = IsWindowVisible(hwnd) != FALSE;

	wchar_t buf[256];
	if (GetClassNameW(hwnd, buf, 256))
		e.className = narrow(buf);
	if (GetWindowTextW(hwnd, buf, 256))
		e.title = narrow(buf);

	reinterpret_cast<std::vector<WindowEntry>*>(lp)->push_back(std::move(e));
	return TRUE;
}

}

std::vector<WindowEntry>
processWindows()
{
	std::vector<WindowEntry> out;
	EnumWindows(collectWindow, reinterpret_cast<LPARAM>(&out));
	return out;
}

bool
callingThreadOwnsVisibleWindow()
{
	const DWORD self = GetCurrentThreadId();
	for (const WindowEntry& w : processWindows())
	{
		if (w.visible && w.thread == self)
			return true;
	}
	return false;
}

}
