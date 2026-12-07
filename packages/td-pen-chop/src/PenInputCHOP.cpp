#include "PenInputCHOP.h"

#include <windows.h>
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
	ChanSameThread,
	ChanCtorSame,
	ChanExecSame,
	ChanHookOk,
	ChanHookCalls,
	ChanPointerMsgs,
	ChanPenMsgs,
	ChanCount
};

const char* const kChanNames[ChanCount] = {
	"samethread",
	"ctorsame",
	"execsame",
	"hookok",
	"hookcalls",
	"pointermsgs",
	"penmsgs",
};

// Info DAT rows before the per-window rows.
enum InfoRow
{
	RowCtorThread,
	RowExecThread,
	RowHookThread,
	RowInstallError,
	RowPenInfoOk,
	RowPenInfoFail,
	RowLastPenError,
	RowLastPressure,
	RowFixedCount
};

std::string
fmtU(uint64_t v)
{
	char buf[32];
	snprintf(buf, sizeof(buf), "%llu", static_cast<unsigned long long>(v));
	return buf;
}

}

PenInputCHOP::PenInputCHOP(const OP_NodeInfo*)
{
	myCtorThread = GetCurrentThreadId();
	myCtorSame = penhook::callingThreadOwnsVisibleWindow();
	penhook::acquire();
	myHookHeld = true;
}

PenInputCHOP::~PenInputCHOP()
{
	if (myHookHeld)
		penhook::release();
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
PenInputCHOP::execute(CHOP_Output* output, const OP_Inputs*, void*)
{
	const uint32_t thread = GetCurrentThreadId();
	if (myExecThread != 0 && myExecThread != thread)
		myExecThreadChanged = true;
	if (myExecThread != thread)
	{
		myExecThread = thread;
		myExecSame = penhook::callingThreadOwnsVisibleWindow();
	}

	const penhook::Stats s = penhook::stats();

	float v[ChanCount];
	v[ChanCtorSame] = myCtorSame ? 1.0f : 0.0f;
	v[ChanExecSame] = myExecSame ? 1.0f : 0.0f;
	v[ChanSameThread] = (myCtorSame && myExecSame && !myExecThreadChanged) ? 1.0f : 0.0f;
	v[ChanHookOk] = s.hookOk ? 1.0f : 0.0f;
	v[ChanHookCalls] = float(s.hookCalls);
	v[ChanPointerMsgs] = float(s.pointerMsgs);
	v[ChanPenMsgs] = float(s.penMsgs);

	for (int i = 0; i < output->numChannels && i < ChanCount; i++)
		output->channels[i][0] = v[i];
}

int32_t
PenInputCHOP::getNumInfoCHOPChans(void*)
{
	return 0;
}

void
PenInputCHOP::getInfoCHOPChan(int32_t, OP_InfoCHOPChan*, void*)
{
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
	case RowCtorThread:		key = "ctor_thread";		value = fmtU(myCtorThread); break;
	case RowExecThread:		key = "exec_thread";		value = fmtU(myExecThread); break;
	case RowHookThread:		key = "hook_thread";		value = fmtU(s.hookThread); break;
	case RowInstallError:	key = "install_error";		value = fmtU(s.installError); break;
	case RowPenInfoOk:		key = "pen_info_ok";		value = fmtU(s.penInfoOk); break;
	case RowPenInfoFail:	key = "pen_info_fail";		value = fmtU(s.penInfoFail); break;
	case RowLastPenError:	key = "last_pen_error";		value = fmtU(s.lastPenInfoError); break;
	case RowLastPressure:
	{
		char buf[32];
		snprintf(buf, sizeof(buf), "%.4f", s.lastPressure);
		key = "last_pressure";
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
	if (!s.hookOk)
	{
		const std::string msg = "Hook install failed, GetLastError " + fmtU(s.installError);
		warning->setString(msg.c_str());
	}
	else if (!myCtorSame || !myExecSame)
	{
		warning->setString("CHOP code is not running on the thread that owns TouchDesigner's windows");
	}
}
