#include "PenHook.h"

#include <windows.h>
#include <mutex>

namespace penhook
{
namespace
{

std::mutex	gMutex;
HHOOK		gHook = nullptr;
Stats		gStats;

bool
isPointerContactMessage(UINT msg)
{
	return msg == WM_POINTERDOWN || msg == WM_POINTERUPDATE || msg == WM_POINTERUP;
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
			POINTER_INPUT_TYPE type = PT_POINTER;
			if (GetPointerType(id, &type) && type == PT_PEN)
			{
				gStats.penMsgs++;

				POINTER_PEN_INFO info = {};
				if (GetPointerPenInfo(id, &info))
				{
					gStats.penInfoOk++;
					gStats.lastPressure = float(info.pressure) / 1024.0f;
				}
				else
				{
					gStats.penInfoFail++;
					gStats.lastPenInfoError = GetLastError();
				}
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
