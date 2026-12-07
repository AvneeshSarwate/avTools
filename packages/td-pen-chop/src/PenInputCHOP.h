#pragma once

#include "CHOP_CPlusPlusBase.h"
#include "PenHook.h"

#include <cstdint>
#include <vector>

// Milestone 1 build: answers whether CHOP code runs on the thread that owns
// TouchDesigner's windows, and whether a thread-local hook installed from the
// CHOP sees that thread's messages. Pen channels come after this passes.
class PenInputCHOP : public TD::CHOP_CPlusPlusBase
{
public:
	explicit PenInputCHOP(const TD::OP_NodeInfo* info);
	~PenInputCHOP() override;

	void	getGeneralInfo(TD::CHOP_GeneralInfo*, const TD::OP_Inputs*, void*) override;
	bool	getOutputInfo(TD::CHOP_OutputInfo*, const TD::OP_Inputs*, void*) override;
	void	getChannelName(int32_t index, TD::OP_String* name, const TD::OP_Inputs*, void*) override;
	void	execute(TD::CHOP_Output*, const TD::OP_Inputs*, void*) override;

	int32_t	getNumInfoCHOPChans(void*) override;
	void	getInfoCHOPChan(int32_t index, TD::OP_InfoCHOPChan* chan, void*) override;
	bool	getInfoDATSize(TD::OP_InfoDATSize* infoSize, void*) override;
	void	getInfoDATEntries(int32_t index, int32_t nEntries, TD::OP_InfoDATEntries* entries, void*) override;
	void	getWarningString(TD::OP_String* warning, void*) override;

private:
	bool		myHookHeld = false;

	uint32_t	myCtorThread = 0;
	bool		myCtorSame = false;		// constructor thread owns a visible TD window

	uint32_t	myExecThread = 0;
	bool		myExecSame = false;		// execute() thread owns a visible TD window
	bool		myExecThreadChanged = false;

	std::vector<penhook::WindowEntry>	myWindows;	// snapshot for the Info DAT
};
