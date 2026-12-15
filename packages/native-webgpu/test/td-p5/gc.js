// Keep the generation alive. A reload would hide accidental strong references.
// Use allocation pressure to exercise ordinary V8 collection without a production GC hook.
let refs, device, pressure;
function setup(p, host) {
  device = host.device;
  const layer = p.createGraphics(32, 32);
  layer.background(255);
  const ctx = layer.drawingContext;
  const pattern = ctx.createPattern(layer.canvas, 'repeat');
  const canvas = document.createElement('canvas');
  canvas.getContext('webgpu').configure({device,format:'rgba8unorm'});
  const texture = device.createTexture({
    size:[64,64],format:'rgba8unorm',usage:GPUTextureUsage.TEXTURE_BINDING,
  });
  const buffer = device.createBuffer({size:256,usage:GPUBufferUsage.COPY_DST});
  refs = {layer,ctx,pattern,canvas,texture,buffer};
  for (const name of Object.keys(refs)) refs[name] = new WeakRef(refs[name]);
}
function draw(p, frame) {
  p.background(32);
  pressure = new Uint8Array(2 * 1024 * 1024);
  if (frame.frame === 120) {
    const retained = Object.keys(refs).filter(name => refs[name].deref());
    if (retained.length) throw Error('Retained after allocation pressure: ' + retained);
  }
}
