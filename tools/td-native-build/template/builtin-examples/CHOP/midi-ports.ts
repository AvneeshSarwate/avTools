// CHOP • Set Output Channels to "value" and Output Samples to 1.
// Copy a port ID from the Info DAT log below and save. Both ports start disabled.

import type { ChopHost } from '@avtools/native-webgpu/td-chop';

const inputId = '';
const outputId = '';

export async function setup(host: ChopHost) {
  console.log('MIDI inputs', host.midi.listInputs());
  console.log('MIDI outputs', host.midi.listOutputs());

  if (inputId) {
    const input = await host.midi.openInput(inputId, { rawCC: true });

    input.on('cc', ({ value }) => {
      host.outputs.set('value', value);
    });
  }

  if (outputId) {
    const output = await host.midi.openOutput(outputId);
    // With an output selected, every reload sends CC 74 once at half strength.
    output.cc(0, 74, 64); // Channel 1 in controller UI numbering.
  }
}
