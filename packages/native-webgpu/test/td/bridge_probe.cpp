#include "../../native/embedded/Bridge.h"
#include <dlfcn.h>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <stdexcept>
#include <string>
#include <vector>
#include <chrono>
#include <condition_variable>
#include <mutex>
#include <filesystem>
#include <unistd.h>
#include <thread>
static void require(bool value,const char* detail){if(!value)throw std::runtime_error(detail);}
int main(int argc,char**argv){try{
  require(argc==3,"bridge-probe runtime.dylib Resources");void* lib=dlopen(argv[1],RTLD_NOW|RTLD_LOCAL);if(!lib)throw std::runtime_error(dlerror());
  auto create=reinterpret_cast<decltype(&avCreate)>(dlsym(lib,"avCreate"));auto cook=reinterpret_cast<decltype(&avCook)>(dlsym(lib,"avCook"));auto destroy=reinterpret_cast<decltype(&avDestroy)>(dlsym(lib,"avDestroy"));require(create&&cook&&destroy,"Missing C API");
  const char* source=R"JS(let count=0;async function setup(p,host){await host.device.queue.onSubmittedWorkDone();p.textSize(16);}function draw(p,f){count++;if(f.controls.channels[0].samples.length!==3||f.controls.sampleRate!==120)throw Error('CHOP snapshot');p.background(f.chop('amount',1),f.chop('amount',2),count);p.image(f.top(0),0,0,8,8);p.fill(255);p.noStroke();p.text('Dawn',10,30);})JS";
  for(int cycle=0;cycle<3;cycle++){
    char error[8192]{};AVSketch* a=create(argv[2],error,sizeof(error));require(a,error);AVSketch* b=create(argv[2],error,sizeof(error));require(b,error);
    std::vector<uint8_t> input(4*4*4);for(int y=0;y<4;y++)for(int x=0;x<4;x++){auto i=(y*4+x)*4;input[i]=y<2?255:0;input[i+1]=y>=2?255:0;input[i+3]=255;}
    float samples[]={0,40,80};AVChannel channel{"amount",samples,3};AVImage image{input.data(),4,4,input.size()};std::vector<uint8_t> pixels(65*37*4,7);
    AVFrame f{};f.source=source;f.width=65;f.height=37;f.rate=60;f.sampleRate=120;f.channels=&channel;f.channelCount=1;f.images=&image;f.imageCount=1;f.output=pixels.data();f.outputSize=pixels.size();AVStats stats{};
    auto render=[&](AVSketch* s){int result=cook(s,&f,&stats,error,sizeof(error));if(!result)fprintf(stderr,"Cook: %s\n",error);return result;};
    for(int frame=1;frame<=100;frame++){f.frame=frame;f.deltaSeconds=1.0/60;require(render(a),error);require(!*error,error);auto last=pixels.size()-4;require(pixels[last]==40&&pixels[last+1]==80&&pixels[last+2]==frame,"CHOP / persistent state / padded readback mismatch");require(pixels[0]>240&&pixels[1]<10,"TOP top orientation mismatch");require(pixels[6*65*4]<10&&pixels[6*65*4+1]>240,"TOP bottom orientation mismatch");}
    require(render(b),error);require(pixels[pixels.size()-2]==1,"Instances shared sketch state");
    int white=0;for(size_t i=0;i<pixels.size();i+=4)if(pixels[i]>240&&pixels[i+1]>240&&pixels[i+2]>240)white++;require(white>20,"Rust text missing");
    f.source="function draw( broken";require(!render(b),"Bad source must stop old sketch");require(strstr(error,"SyntaxError"),"Compile error not reported");require(pixels[pixels.size()-2]==1,"Failed activation changed retained native pixels");
    f.source="function draw(){throw new Error('expected draw error')}";require(!render(b),"Draw exception accepted");require(strstr(error,"expected draw error"),"Draw exception lost");
    f.source="function draw(){while(true){}}";auto start=std::chrono::steady_clock::now();require(!render(b),"Infinite loop accepted");require(strstr(error,"budget"),"Timeout not reported");require(std::chrono::duration<double>(std::chrono::steady_clock::now()-start).count()<2,"Timeout exceeded bound");
    f.source=source;f.reset=1;require(render(b),error);require(pixels[pixels.size()-2]==1,"Reset failed to restart setup state");
    pixels.resize(71*41*4);f.width=71;f.height=41;f.reset=0;f.output=pixels.data();f.outputSize=pixels.size();require(render(b),error);require(pixels[pixels.size()-2]==1,"Resize did not reset state");
    f.source="let level=0;function onPulse(name,p,f){if(name==='Trigger')level+=f.chop('amount',1)+f.chop('missing');}function draw(p){p.background(level,0,0)}";f.reset=1;
    const char* pulses[]={"Trigger","Trigger"};f.pulses=pulses;f.pulseCount=2;require(render(b),error);require(pixels[0]==80,"Pulse handlers did not read CHOP snapshot exactly twice");f.reset=0;f.pulseCount=0;require(render(b),error);require(pixels[0]==80,"Pulse was replayed");
    f.source="async function setup(p,h){const d=h.device;const buffers=Array.from({length:100},()=>d.createBuffer({size:256,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}));const shader=d.createShaderModule({code:'@compute @workgroup_size(1) fn main() {}'});await Promise.all([...buffers.map(b=>b.mapAsync(GPUMapMode.READ)),d.queue.onSubmittedWorkDone(),shader.getCompilationInfo(),d.createComputePipelineAsync({layout:'auto',compute:{module:shader,entryPoint:'main'}})]);for(const b of buffers){b.unmap();b.destroy();}}function draw(p){p.background(23,45,67);}";f.reset=1;require(render(b),error);require(!*error,error);require(pixels[0]==23&&pixels[1]==45&&pixels[2]==67,"Batched/mixed async futures failed");f.reset=0;
    f.source=R"JS(
      async function setup() {
        const adapter = await navigator.gpu.requestAdapter();
        const device = await adapter.requestDevice();
        const auxiliary = document.createElement('canvas').getContext('webgpu');
        auxiliary.configure({device, format: navigator.gpu.getPreferredCanvasFormat()});
        auxiliary.getCurrentTexture();

        const canvas = document.createElementNS('http://www.w3.org/1999/xhtml', 'canvas');
        const context = canvas.getContext('webgpu');
        document.body.appendChild(canvas);
        let frame = 0;
        function render() {
          frame++;
          const direct = frame === 1;
          canvas.width = direct ? innerWidth : 32;
          canvas.height = direct ? innerHeight : 16;
          context.configure({
            device, format: direct ? navigator.gpu.getPreferredCanvasFormat() : 'bgra8unorm',
            alphaMode: direct ? 'premultiplied' : 'opaque',
          });
          const texture = context.getCurrentTexture();
          if (context.canvas !== canvas || context.getCurrentTexture() !== texture ||
              !(canvas instanceof HTMLCanvasElement) || !(context instanceof GPUCanvasContext)) {
            throw Error('WebGPU canvas identity');
          }
          const encoder = device.createCommandEncoder();
          // Three r187 uses reusable WebIDL dictionaries. Include a private
          // getter and unrelated fields that an eager JS clone would read.
          class Attachment {
            #view = texture.createView();
            get view() { return this.#view; }
            loadOp = 'clear';
            storeOp = 'store';
            clearValue = direct ? [0.2, 0.4, 0.6, 0.8] : [0.6, 0.4, 0.2, 0];
          }
          class Pass {
            colorAttachments = [Object.freeze(new Attachment())];
          }
          const descriptor = new Pass();
          Object.defineProperty(descriptor, 'ignored', {
            enumerable: true, get() { throw Error('unknown dictionary field read'); },
          });
          descriptor.unrelated = descriptor;
          const pass = encoder.beginRenderPass(Object.freeze(descriptor));
          pass.end();
          device.queue.submit([encoder.finish()]);
          requestAnimationFrame(render);
        }
        self.requestAnimationFrame(render);
      }
    )JS";
    require(render(b)&&!*error,error);
    require(pixels[0]==51&&pixels[1]==102&&pixels[2]==153&&pixels[3]==204,"WebGPU canvas RGBA output mismatch");
    require(render(b)&&!*error,error);
    const auto canvasLast=pixels.size()-4;
    require(pixels[canvasLast]==153&&pixels[canvasLast+1]==102&&pixels[canvasLast+2]==51&&pixels[canvasLast+3]==255,
            "WebGPU canvas scaled BGRA output mismatch");
    // Invalid handle conversion must be catchable and must not poison later
    // GPU calls or native device cleanup. Also cover the host.device path.
    f.source=R"JS(
      function setup(p, {device}) {
        const texture = device.createTexture({
          size: [2, 2], format: 'rgba8unorm', usage: GPUTextureUsage.RENDER_ATTACHMENT,
        });
        const view = texture.createView();
        const encoder = device.createCommandEncoder();
        for (const invalid of [new Proxy(view, {}), Object.create(null)]) {
          let rejected = false;
          try {
            encoder.beginRenderPass({colorAttachments: [
              {view: invalid, loadOp: 'clear', storeOp: 'store'},
            ]});
          } catch (e) { rejected = e instanceof TypeError; }
          if (!rejected) throw Error('Expected a catchable attachment type error');
        }

        const layout = device.createBindGroupLayout({entries: [{
          binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: {type: 'uniform'},
        }]});
        const buffer = device.createBuffer({size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST});
        const data = new Uint32Array([1, 2, 3, 4]);
        device.queue.writeBuffer(buffer, 0, data);
        class Binding { get buffer() { return buffer; } }
        const group = Object.assign(Object.create(null), {
          layout, entries: [{binding: 0, resource: new Binding()}],
        });
        device.createBindGroup(group);
        const module = device.createShaderModule({code: '@compute @workgroup_size(1) fn main() {}'});
        class Stage { get module() { return module; } }
        device.createComputePipeline({layout: 'auto', compute: new Stage()});
        encoder.beginRenderPass({colorAttachments: [
          {view, loadOp: 'clear', storeOp: 'store', clearValue: [0,0,0,1]},
        ]}).end();
        device.queue.submit([encoder.finish()]);
      }
      function draw(p) { p.background(25,50,75); }
    )JS";
    require(render(b)&&!*error,error);
    require(pixels[0]==25&&pixels[1]==50&&pixels[2]==75,"GPU conversion recovery failed");
    f.source="async function setup(){await new Promise(()=>{})} function draw(){}";require(!render(b),"Unresolved setup accepted");require(strstr(error,"budget"),"Async timeout missing");
    destroy(b);destroy(a);printf("Bridge cycle %d passed: text, CHOP samples, TOP orientation, 100 cooks, two isolates, reload, reset, resize, errors, sync/async budgets, disposal\n",cycle);
  }
  auto deferred=reinterpret_cast<decltype(&avCreateDeferred)>(dlsym(lib,"avCreateDeferred"));
  auto dispatch=reinterpret_cast<decltype(&avDispatch)>(dlsym(lib,"avDispatch"));require(deferred&&dispatch,"Missing deferred C API");
  struct Pending {decltype(&avCook) cook;AVFrame frame{};std::mutex mutex;std::condition_variable cv;bool started=false,finished=false;};
  Pending pending;pending.cook=cook;std::vector<uint8_t> output(16*16*4);pending.frame.width=pending.frame.height=16;pending.frame.output=output.data();pending.frame.outputSize=output.size();pending.frame.source="async function setup(){await new Promise(()=>{});}function draw(){}";
  char detail[8192]{};auto* stopped=deferred(argv[2],detail,sizeof(detail));require(stopped,detail);
  require(dispatch(stopped,[](AVSketch* s,void* data){auto& p=*static_cast<Pending*>(data);{std::lock_guard lock(p.mutex);p.started=true;}p.cv.notify_one();AVStats stats{};char error[8192]{};p.cook(s,&p.frame,&stats,error,sizeof(error));p.finished=true;},&pending),"Dispatch failed");
  {std::unique_lock lock(pending.mutex);require(pending.cv.wait_for(lock,std::chrono::seconds(5),[&]{return pending.started;}),"Worker did not start");}
  std::this_thread::sleep_for(std::chrono::milliseconds(100));auto stopStart=std::chrono::steady_clock::now();destroy(stopped);
  require(pending.finished,"Destroy did not join active callback");require(std::chrono::duration<double>(std::chrono::steady_clock::now()-stopStart).count()<1.5,"Destroy failed to wake unresolved async setup");
  puts("Deferred dispatch and active-job teardown passed");
  char temporary[]="/tmp/avtools-init-XXXXXX";require(mkdtemp(temporary),"Could not create initialization fixture");
  auto* retry=deferred(temporary,detail,sizeof(detail));require(retry,detail);AVStats retryStats{};AVFrame retryFrame=pending.frame;retryFrame.source="function draw(p){p.background(12,34,56);}";retryFrame.rate=60;
  require(!cook(retry,&retryFrame,&retryStats,detail,sizeof(detail)),"Missing resources unexpectedly loaded");
  std::filesystem::create_directory_symlink(std::filesystem::path(argv[2])/"fonts",std::filesystem::path(temporary)/"fonts");
  std::filesystem::copy_file(std::filesystem::path(argv[2])/"renderer.js",std::filesystem::path(temporary)/"renderer.js");
  retryFrame.reset=1;require(cook(retry,&retryFrame,&retryStats,detail,sizeof(detail)),detail);require(output[0]==12&&output[1]==34&&output[2]==56,"Deferred initialization did not recover");destroy(retry);std::filesystem::remove_all(temporary);
  puts("Reset after failed deferred initialization passed");
  dlclose(lib);return 0;
}catch(const std::exception& e){fprintf(stderr,"FAIL: %s\n",e.what());return 1;}}
