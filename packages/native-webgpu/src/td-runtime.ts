import {createMIDI} from './td-midi.ts';
import {createIO} from './td-io.ts';
import {TOPRenderer} from './td-p5.ts';
import {externalCopies} from './td-external-image.ts';
import {parameterSnapshot} from './td-parameters.ts';
import {SketchLifetime} from './td-timing.ts';
import {canvas2DBinding,canvasImageDecoder} from './td-canvas2d.ts';
import {CanvasPath2D} from './td-canvas-path.ts';
import {CanvasImageData} from './td-canvas-pixels.ts';
import {installWebGPUCanvas} from './td-webgpu-canvas.ts';
declare const nativeGPU:{create(flags:string[]):GPU,globals:Record<string,unknown>};
declare const __avFontsJSON:string;
declare const __avSource:string;
declare const __avFrameJSON:string;
// Runtime::setBytes creates owned ArrayBuffer-backed snapshots.
declare const __avData:Uint8Array<ArrayBuffer>;
declare const __avSyphonName:string;
declare const __avPulsesJSON:string;
const g=globalThis as any;
Object.assign(g,nativeGPU.globals);
const graphiteCanvas=typeof g.GraphiteCanvas==='function'?g.GraphiteCanvas:undefined;
if(graphiteCanvas){
  delete g.GraphiteCanvas;
  Object.assign(g,{Path2D:CanvasPath2D,ImageData:CanvasImageData});
}
const fonts:string[]=JSON.parse(__avFontsJSON);
let device:GPUDevice, browserGPU:GPU, p:TOPRenderer|undefined, sketch:any, staging:GPUBuffer|undefined;
let canvasOutput:ReturnType<typeof installWebGPUCanvas>;
let stagingDevice:GPUDevice|undefined;
let width=0,height=0,stride=0, blocked=false;
let images:{texture:GPUTexture}[]=[];
let channels:{name:string,samples:Float32Array}[]=[],incomingChannels:typeof channels=[];
let params=parameterSnapshot({});
let controlsMeta={sampleRate:0,startIndex:0};
const message=(error:any)=>String(error?.stack??error);
g.__avDone=false;g.__avError='';g.__avBytes=null;g.__avPulseNames='[]';g.__avSyphonClients=0;g.__avSyphonPublished=0;g.__avSyphonDropped=0;
let syphon:any,syphonName='',syphonDevice:GPUDevice|undefined;
let lifetime:SketchLifetime|undefined,sketchP:TOPRenderer|undefined;
// Channels are owned copies; callers receive fresh read-only records and sample copies.
const latestControls=()=>Object.freeze({...controlsMeta,channels:Object.freeze(channels.map(c=>Object.freeze({name:c.name,samples:c.samples.slice()})))});
const chop=(name:string,index=0)=>channels.find(channel=>channel.name===name)?.samples[index]??0;
(async()=>{
  // Ordered backend preference from the host: macOS "metal"; Windows "d3d12,vulkan"
  // (automatic Vulkan fallback), or a single backend forced via AVTOOLS_GPU_BACKEND.
  // Prefer the discrete GPU on hybrid laptops, which TouchDesigner normally uses too.
  const backends=(typeof g.__avGPUBackend==='string'&&g.__avGPUBackend?g.__avGPUBackend:'metal').split(',').map((b:string)=>b.trim()).filter(Boolean);
  let adapter:any=null;
  for(const backend of backends){
    const gpu=nativeGPU.create([`backend=${backend}`,'avtools-event-driven=1']);
    adapter=await gpu.requestAdapter({powerPreference:'high-performance'});
    if(adapter){browserGPU=gpu;g.__avGPUBackendUsed=backend;break;}
  }
  if(!adapter)throw new Error(`No GPU adapter (tried ${backends.join(', ')})`);
  // Negotiate the browser-visible feature set once for all renderers.
  const requiredFeatures=Array.from(adapter.features) as GPUFeatureName[];
  device=await adapter.requestDevice({requiredFeatures});
  device.addEventListener('uncapturederror',event=>{g.__avError=event.error.message;blocked=true;});
  device.lost.then(info=>{blocked=true;g.__avError=`Device lost: ${info.message}; reset the operator`;});
})().catch(error=>{g.__avError=message(error);}).finally(()=>{g.__avDone=true;});
g.__avInputs=()=>{incomingChannels=[];};
g.__avChannel=(name:string)=>{incomingChannels.push({name,samples:new Float32Array(__avData.buffer,__avData.byteOffset,__avData.byteLength/4)});};
g.__avImage=(index:number,w:number,h:number)=>{
  let image=images[index];
  if(!image||image.texture.width!==w||image.texture.height!==h){image?.texture.destroy();image={texture:device.createTexture({size:[w,h],format:'rgba8unorm',usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING})};images[index]=image;}
  device.queue.writeTexture({texture:image.texture},__avData,{bytesPerRow:w*4},[w,h]);
};
g.__avTrimImages=(count:number)=>{channels=incomingChannels;const f=JSON.parse(__avFrameJSON);params=parameterSnapshot(f.params);controlsMeta={sampleRate:f.sampleRate,startIndex:f.startIndex};for(const image of images.splice(count))image.texture.destroy();};
g.__avRender=async()=>{
  g.__avDone=false;g.__avError='';g.__avHasFrame=false;g.__avRendered=false;g.__avDrawMs=0;g.__avReadbackMs=0;
  const frame=JSON.parse(__avFrameJSON);frame.params=params;
  try {
    if(!device)throw new Error('GPU initialization failed');
    if(!lifetime){
      lifetime=new SketchLifetime();
      lifetime.shareDevice(device,externalCopies(device,lifetime));
      canvasOutput=installWebGPUCanvas(browserGPU,lifetime,frame.width,frame.height);
      sketch=lifetime.run(()=>new Function(`${__avSource}\n;return {setup:typeof setup==='function'?setup:undefined,draw:typeof draw==='function'?draw:undefined,onPulse:typeof onPulse!=='undefined'?onPulse:undefined};`)());
      const io=createIO(lifetime);
      p=new TOPRenderer(device,frame.width,frame.height,{fonts,life:lifetime,Surface:graphiteCanvas,read:io.files.readBytes});
      p.targetRate=frame.rate;
      sketchP=lifetime.guard(p);
      const life=lifetime;
      const canvas2D=graphiteCanvas?{
        createCanvas2D:canvas2DBinding(device,life,graphiteCanvas,frame.width,frame.height),
        decodeCanvasImage:canvasImageDecoder(device,life,graphiteCanvas),
      }:{};
      const host=Object.freeze({...io,...canvas2D,midi: createMIDI(life),get params(){return params;},device:life.guard(device, 'webgpu'),readFile:(path:string)=>life.run(()=>g.readFile(path)),timing:life.timing,onDispose:(callback:()=>void)=>life.onDispose(callback),chop,latestControls});
      await life.run(()=>sketch.setup?.(sketchP,host));
      if(sketch.setup&&sketch.draw)p.flush();
      if(life.error)throw new Error(life.error);
      width=frame.width;height=frame.height;stride=Math.ceil(width*4/256)*256;
      g.__avPulseNames=JSON.stringify(sketch.onPulse&&typeof sketch.onPulse==='object'?Object.keys(sketch.onPulse).filter(name=>typeof sketch.onPulse[name]==='function'):[]);
    }
    if(!p||!sketch)throw new Error('No valid sketch');
    if(lifetime?.error)throw new Error(lifetime.error);
    if(g.__avBackgroundError)throw new Error(g.__avBackgroundError);
    if(blocked)throw new Error('Draw stopped after an error; edit the source or reset');
    // Accepted cook is the only frame source; real-time timers never depend on it.
    p.beginFrame();
    await g.__hostFrame();
    if(lifetime?.error)throw new Error(lifetime.error);
    frame.time=(frame.frame-1)/frame.rate;
    frame.controls=Object.freeze({sampleRate:frame.sampleRate,startIndex:frame.startIndex,channels});
    frame.chop=chop;
    frame.top=(index:number)=>images[index];
    if(frame.syphonOnly&&!__avSyphonName)throw new Error('Syphon-only output requires an enabled, named Syphon channel');
    const drawStart=g.hostNow();
    p.targetRate=frame.rate;p.frameCount++;p.deltaTime=frame.deltaSeconds*1000;
    let result:unknown;
    try {
      for(const name of JSON.parse(__avPulsesJSON)){
        const handler=typeof sketch.onPulse==='function'?()=>sketch.onPulse(name,sketchP,frame):()=>sketch.onPulse?.[name]?.(sketchP,frame);
        if(handler)await lifetime.run(handler);
      }
      result=await lifetime.run(()=>sketch.draw?.(sketchP,frame));
      if(lifetime.error)throw new Error(lifetime.error);
    }
    catch(error){blocked=true;throw error;}
    let texture:GPUTexture;
    let outputDevice=device;
    if(result!==undefined){
      if(!result||typeof result!=='object')throw new TypeError('draw() must return an RGBA8 GPUTexture or undefined');
      texture=lifetime.unwrap(result as GPUTexture);
      if(typeof texture.createView!=='function'||texture.width!==width||texture.height!==height||
          texture.format!=='rgba8unorm'||texture.sampleCount!==1||texture.dimension!=='2d'||
          texture.depthOrArrayLayers!==1||!(texture.usage&GPUTextureUsage.COPY_SRC)){
        throw new Error('Final texture must be a same-size, single-sample RGBA8 texture with COPY_SRC usage');
      }
    }else {
      const canvas=canvasOutput();
      if(canvas){texture=canvas.texture;outputDevice=canvas.device;}
      else if(sketch.draw)texture=p.flush();
      else throw new Error('Sketch must draw to a WebGPU canvas or define draw(p, frame)');
    }
    if(syphonName!==__avSyphonName||syphonDevice!==outputDevice){
      syphon?.dispose();
      syphon=undefined;
      syphonName=__avSyphonName;
      syphonDevice=outputDevice;
      if(syphonName){
        const Syphon=(nativeGPU as any).NativeSyphon;
        if(!Syphon)throw new Error('Syphon output is only available on macOS');
        syphon=new Syphon(outputDevice,syphonName,false);
      }
    }
    // TD/Syphon receivers use a bottom-left image origin; match CPU TOP orientation.
    syphon?.publish(texture,true,{x:0,y:0,width,height});
    const syphonStats=syphon?.stats();g.__avSyphonClients=Number(syphonStats?.hasClients??false);g.__avSyphonPublished=syphonStats?.published??0;g.__avSyphonDropped=syphonStats?.dropped??0;
    g.__avRendered=true;
    if(frame.syphonOnly){g.__avDrawMs=g.hostNow()-drawStart;g.__avError='';return;}
    if(stagingDevice!==outputDevice){
      staging?.destroy();
      staging=outputDevice.createBuffer({size:stride*height,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
      stagingDevice=outputDevice;
    }
    const encoder=outputDevice.createCommandEncoder();encoder.copyTextureToBuffer({texture},{buffer:staging!,bytesPerRow:stride},[width,height]);outputDevice.queue.submit([encoder.finish()]);
    g.__avSubmitted=true;g.__avDrawMs=g.hostNow()-drawStart;
    const readbackStart=g.hostNow();
    await staging!.mapAsync(GPUMapMode.READ);
    g.__avReadbackMs=g.hostNow()-readbackStart;
    g.__avBytes=new Uint8Array(staging!.getMappedRange());g.__avHasFrame=true;g.__avError='';
  }catch(error){lifetime?.fail(error);g.__avError=message(error);}finally{g.__avDone=true;}
};
g.__avUnmap=()=>{g.__avBytes=null;if(staging?.mapState==='mapped')staging.unmap();};
g.__avDispose=()=>{g.__avDone=false;g.__avUnmap();syphon?.dispose();staging?.destroy();lifetime?.dispose();for(const image of images)image.texture.destroy();images=[];p?.dispose();device?.destroy();g.__avDone=true;};
