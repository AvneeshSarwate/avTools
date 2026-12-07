#include "PenInputCHOP.h"

#include <windows.h>
#include <cassert>
#include <cstdio>
#include <string>

using namespace TD;

extern "C"
{

DLLEXPORT void
FillCHOPPluginInfo(CHOP_PluginInfo* info)
{
	if (!info->setAPIVersion(CHOPCPlusPlusAPIVersion))
		return;

	info->customOPInfo.opType->setString("Peninput");
	info->customOPInfo.opLabel->setString("Pen Input");
	info->customOPInfo.opIcon->setString("PEN");
	info->customOPInfo.authorName->setString("avTools");
	info->customOPInfo.minInputs = 0;
	info->customOPInfo.maxInputs = 0;
	info->customOPInfo.cookOnStart = true;
}

DLLEXPORT CHOP_CPlusPlusBase*
CreateCHOPInstance(const OP_NodeInfo* info)
{
	return new PenInputCHOP(info);
}

DLLEXPORT void
DestroyCHOPInstance(CHOP_CPlusPlusBase* instance)
{
	delete static_cast<PenInputCHOP*>(instance);
}

}

namespace
{

enum Chan
{
	ChanPressure,
	ChanTiltX,
	ChanTiltY,
	ChanRotation,
	ChanDown,
	ChanInRange,
	ChanBarrel,
	ChanEraser,
	ChanScreenX,
	ChanScreenY,
	ChanMsgCount,
	ChanHookOk,
	ChanCount
};

const char* const kChanNames[ChanCount] = {
	"pressure",
	"tiltx",
	"tilty",
	"rotation",
	"down",
	"inrange",
	"barrel",
	"eraser",
	"screenx",
	"screeny",
	"msgcount",
	"hookok",
};

enum InfoChan
{
	InfoHookOk,
	InfoMsgCount,
	InfoLastError,
	InfoSameThread,
	InfoHookCalls,
	InfoPointerMsgs,
	InfoPressureLevels,
	InfoRefCount,
	InfoChanCount
};

const char* const kInfoChanNames[InfoChanCount] = {
	"hookok",
	"msgcount",
	"lasterror",
	"samethread",
	"hookcalls",
	"pointermsgs",
	"pressurelevels",
	"refcount",
};

// Info DAT rows before the per-window rows.
enum InfoRow
{
	RowCtorThread,
	RowExecThread,
	RowHookThread,
	RowRefCount,
	RowInstallError,
	RowPenInfoOk,
	RowPenInfoFail,
	RowLastPenError,
	RowLastPressure,
	RowRawPressure,
	RowPressureLevels,
	RowDownCount,
	RowUpCount,
	RowLeaveCount,
	RowTiltReported,
	RowRotationReported,
	RowPenFlagsSeen,
	RowFixedCount
};

std::string
fmtU(uint64_t v)
{
	char buf[32];
	snprintf(buf, sizeof(buf), "%llu", static_cast<unsigned long long>(v));
	return buf;
}

// The error worth showing: a failed install, otherwise the latest pen read failure.
uint32_t
lastError(const penhook::Stats& s)
{
	return s.hookOk ? s.lastPenInfoError : s.installError;
}

void
appendToggle(OP_ParameterManager* manager, const char* name, const char* label, bool on, const char* help)
{
	OP_NumericParameter np;
	np.name = name;
	np.label = label;
	np.defaultValues[0] = on ? 1.0 : 0.0;
	np.help = help;
	OP_ParAppendResult res = manager->appendToggle(np);
	assert(res == OP_ParAppendResult::Success);
	(void)res;
}

}

PenInputCHOP::PenInputCHOP(const OP_NodeInfo*)
{
	myCtorThread = GetCurrentThreadId();
	myCtorSame = penhook::callingThreadOwnsVisibleWindow();
	// Active defaults to on; execute() releases the hook if the parameter says off.
	setHookHeld(true);
}

PenInputCHOP::~PenInputCHOP()
{
	setHookHeld(false);
}

void
PenInputCHOP::setHookHeld(bool held)
{
	if (held == myHookHeld)
		return;
	if (held)
		penhook::acquire();
	else
		penhook::release();
	myHookHeld = held;
}

bool
PenInputCHOP::sameThread() const
{
	return myCtorSame && myExecSame && !myExecThreadChanged;
}

void
PenInputCHOP::setupParameters(OP_ParameterManager* manager, void*)
{
	appendToggle(manager, "Active", "Active", true,
				 "Install the pen hook. Off removes it once no other Pen Input CHOP is active.");
	appendToggle(manager, "Normalizetilt", "Normalize Tilt", false,
				 "Output tilt as -1 to 1 instead of degrees.");
	appendToggle(manager, "Holdlastvalue", "Hold Last Value", false,
				 "Keep the last in-contact pressure after the pen lifts instead of dropping to 0.");
}

void
PenInputCHOP::getGeneralInfo(CHOP_GeneralInfo* ginfo, const OP_Inputs*, void*)
{
	ginfo->cookEveryFrame = true;
	ginfo->timeslice = false;
}

bool
PenInputCHOP::getOutputInfo(CHOP_OutputInfo* info, const OP_Inputs*, void*)
{
	info->numChannels = ChanCount;
	info->numSamples = 1;
	info->startIndex = 0;
	return true;
}

void
PenInputCHOP::getChannelName(int32_t index, OP_String* name, const OP_Inputs*, void*)
{
	name->setString(index >= 0 && index < ChanCount ? kChanNames[index] : "unknown");
}

void
PenInputCHOP::execute(CHOP_Output* output, const OP_Inputs* inputs, void*)
{
	const uint32_t thread = GetCurrentThreadId();
	if (myExecThread != 0 && myExecThread != thread)
		myExecThreadChanged = true;
	if (myExecThread != thread)
	{
		myExecThread = thread;
		myExecSame = penhook::callingThreadOwnsVisibleWindow();
	}

	const bool active = inputs->getParInt("Active") != 0;
	const bool normalizeTilt = inputs->getParInt("Normalizetilt") != 0;
	const bool hold = inputs->getParInt("Holdlastvalue") != 0;

	setHookHeld(active);

	const penhook::Stats s = penhook::stats();

	float v[ChanCount] = {};
	v[ChanMsgCount] = float(s.penMsgs);
	v[ChanHookOk] = (myHookHeld && s.hookOk) ? 1.0f : 0.0f;

	if (active)
	{
		const float tiltScale = normalizeTilt ? 1.0f / 90.0f : 1.0f;
		v[ChanPressure] = (hold && !s.down) ? s.lastDownPressure : s.pressure;
		v[ChanTiltX] = float(s.tiltX) * tiltScale;
		v[ChanTiltY] = float(s.tiltY) * tiltScale;
		v[ChanRotation] = float(s.rotation);
		v[ChanDown] = s.down ? 1.0f : 0.0f;
		v[ChanInRange] = s.inRange ? 1.0f : 0.0f;
		v[ChanBarrel] = s.barrel ? 1.0f : 0.0f;
		v[ChanEraser] = s.eraser ? 1.0f : 0.0f;
		v[ChanScreenX] = float(s.screenX);
		v[ChanScreenY] = float(s.screenY);
	}

	for (int i = 0; i < output->numChannels && i < ChanCount; i++)
		output->channels[i][0] = v[i];
}

int32_t
PenInputCHOP::getNumInfoCHOPChans(void*)
{
	return InfoChanCount;
}

void
PenInputCHOP::getInfoCHOPChan(int32_t index, OP_InfoCHOPChan* chan, void*)
{
	if (index < 0 || index >= InfoChanCount)
		return;

	const penhook::Stats s = penhook::stats();
	float value = 0.0f;
	switch (index)
	{
	case InfoHookOk:			value = (myHookHeld && s.hookOk) ? 1.0f : 0.0f; break;
	case InfoMsgCount:			value = float(s.penMsgs); break;
	case InfoLastError:			value = float(lastError(s)); break;
	case InfoSameThread:		value = sameThread() ? 1.0f : 0.0f; break;
	case InfoHookCalls:			value = float(s.hookCalls); break;
	case InfoPointerMsgs:		value = float(s.pointerMsgs); break;
	case InfoPressureLevels:	value = float(s.pressureLevels); break;
	case InfoRefCount:			value = float(s.refCount); break;
	}
	chan->name->setString(kInfoChanNames[index]);
	chan->value = value;
}

bool
PenInputCHOP::getInfoDATSize(OP_InfoDATSize* infoSize, void*)
{
	myWindows = penhook::processWindows();
	infoSize->rows = RowFixedCount + int32_t(myWindows.size());
	infoSize->cols = 2;
	infoSize->byColumn = false;
	return true;
}

void
PenInputCHOP::getInfoDATEntries(int32_t index, int32_t, OP_InfoDATEntries* entries, void*)
{
	const penhook::Stats s = penhook::stats();
	std::string key, value;

	switch (index)
	{
	case RowCtorThread:			key = "ctor_thread";		value = fmtU(myCtorThread); break;
	case RowExecThread:			key = "exec_thread";		value = fmtU(myExecThread); break;
	case RowHookThread:			key = "hook_thread";		value = fmtU(s.hookThread); break;
	case RowRefCount:			key = "ref_count";			value = fmtU(uint64_t(s.refCount)); break;
	case RowInstallError:		key = "install_error";		value = fmtU(s.installError); break;
	case RowPenInfoOk:			key = "pen_info_ok";		value = fmtU(s.penInfoOk); break;
	case RowPenInfoFail:		key = "pen_info_fail";		value = fmtU(s.penInfoFail); break;
	case RowLastPenError:		key = "last_pen_error";		value = fmtU(s.lastPenInfoError); break;
	case RowLastPressure:
	{
		char buf[32];
		snprintf(buf, sizeof(buf), "%.4f", s.lastPressure);
		key = "last_pressure";
		value = buf;
		break;
	}
	case RowRawPressure:		key = "raw_pressure";		value = fmtU(s.rawPressure); break;
	case RowPressureLevels:		key = "pressure_levels";	value = fmtU(s.pressureLevels); break;
	case RowDownCount:			key = "down_count";			value = fmtU(s.downCount); break;
	case RowUpCount:			key = "up_count";			value = fmtU(s.upCount); break;
	case RowLeaveCount:			key = "leave_count";		value = fmtU(s.leaveCount); break;
	case RowTiltReported:		key = "tilt_reported";		value = s.hasTilt ? "1" : "0"; break;
	case RowRotationReported:	key = "rotation_reported";	value = s.hasRotation ? "1" : "0"; break;
	case RowPenFlagsSeen:
	{
		// 1 = barrel, 2 = inverted, 4 = eraser
		char buf[16];
		snprintf(buf, sizeof(buf), "0x%X", s.penFlagsSeen);
		key = "pen_flags_seen";
		value = buf;
		break;
	}
	default:
	{
		const size_t w = size_t(index - RowFixedCount);
		if (w < myWindows.size())
		{
			const penhook::WindowEntry& e = myWindows[w];
			key = "window_" + fmtU(w);
			value = "thread=" + fmtU(e.thread) + (e.visible ? " visible" : " hidden") +
					" class=" + e.className + " title=" + e.title;
		}
		break;
	}
	}

	entries->values[0]->setString(key.c_str());
	entries->values[1]->setString(value.c_str());
}

void
PenInputCHOP::getWarningString(OP_String* warning, void*)
{
	const penhook::Stats s = penhook::stats();
	if (myHookHeld && !s.hookOk)
	{
		const std::string msg = "Hook install failed, GetLastError " + fmtU(s.installError);
		warning->setString(msg.c_str());
	}
	else if (!sameThread())
	{
		warning->setString("CHOP code is not running on the thread that owns TouchDesigner's windows");
	}
}
