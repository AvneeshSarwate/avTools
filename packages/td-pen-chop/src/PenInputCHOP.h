#pragma once

#include "CHOP_CPlusPlusBase.h"
#include "PenHook.h"

#include <cstdint>
#include <vector>

// Generator CHOP (no inputs, one sample per channel, cooks every frame) that
// outputs the latest Windows Ink pen state read by PenHook. Thread and hook
// diagnostics go to the Info CHOP / Info DAT.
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
	void	setupParameters(TD::OP_ParameterManager* manager, void*) override;

private:
	void	setHookHeld(bool held);
	bool	sameThread() const;

	bool		myHookHeld = false;		// this instance counts toward the shared hook

	uint32_t	myCtorThread = 0;
	bool		myCtorSame = false;		// constructor thread owns a visible TD window

	uint32_t	myExecThread = 0;
	bool		myExecSame = false;		// execute() thread owns a visible TD window
	bool		myExecThreadChanged = false;

	std::vector<penhook::WindowEntry>	myWindows;	// snapshot for the Info DAT
};
