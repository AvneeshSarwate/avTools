// CHOP • Set Output Channels to "port bytes messages" and Output Samples to 1.
// Send a datagram to the port shown in the first channel to get the same bytes back.

import type { ChopHost } from '@avtools/native-webgpu/td-chop';

// The OS chooses a free port. Publish it so a sender can find this CHOP.
export async function setup(host: ChopHost) {
  const socket = await host.udp.open();
  let messages = 0;
  host.outputs.set('port', socket.localAddress.port);

  socket.onMessage((bytes, remote) => {
    host.outputs.set('bytes', bytes.length);
    host.outputs.set('messages', ++messages);
    socket.send(bytes, remote).catch(console.warn);
  });

  socket.onError((error) => console.warn(error.message));
}
