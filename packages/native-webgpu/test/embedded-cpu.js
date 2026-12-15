// Embedded V8 timer and microtask smoke test. Requires no GPU or TD host.
globalThis.done = false;
const events = [];
queueMicrotask(() => events.push('microtask'));
setTimeout(() => {
  events.push('timer');
  if (events.join(',') !== 'microtask,timer') globalThis.failure = 'Incorrect host task order';
  globalThis.done = true;
}, 1);
