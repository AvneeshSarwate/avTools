#include "Bridge.h"
#include "Runtime.h"
#include "MIDI.h"
#include "ChopExchange.h"
#include <algorithm>
#include <chrono>
#include <condition_variable>
#include <cstdlib>
#include <cstring>
#include "Platform.h"
#include <filesystem>
#include <fstream>
#include <functional>
#include <future>
#include <mutex>
#include <sstream>
#include <stdexcept>
#include <vector>
#include <deque>
#include <cmath>
#ifdef AVTOOLS_GRAPHITE_CANVAS2D
void InstallGraphiteCanvas(napi_env);
#endif
using Clock=std::chrono::steady_clock;
static double ms(Clock::time_point start){return std::chrono::duration<double,std::milli>(Clock::now()-start).count();}
static std::string quoted(const std::string& value){std::string s="\"";for(unsigned char c:value){if(c=='"'||c=='\\'){s+='\\';s+=c;}else if(c<32){char b[7];snprintf(b,sizeof(b),"\\u%04x",c);s+=b;}else s+=c;}return s+'"';}
static void report(char* dest,size_t size,const std::string& value){if(dest&&size){std::memcpy(dest,value.data(),std::min(size-1,value.size()));dest[std::min(size-1,value.size())]=0;}}
struct AVLog {std::shared_ptr<avtools::LogSink> sink=std::make_shared<avtools::LogSink>();};
struct AVSketch {
  std::string midiSelections="{}";bool midiPending=false;
  std::shared_ptr<avtools::LogSink> logs;uint64_t logGeneration=0;
  std::mutex mutex;std::shared_ptr<avtools::Wake> wake=std::make_shared<avtools::Wake>();std::deque<std::function<void()>> jobs;bool stopping=false;
  std::condition_variable dispatchCV;std::function<void()> dispatchJob;bool dispatchBusy=false;std::thread dispatcher;
  std::unique_ptr<avtools::Runtime> runtime;std::string resources,error;bool poisoned=false,chop=false;uint64_t cooks=0;bool attempted=false;std::string attemptedSource,attemptedShape;ChopExchange exchange;std::unique_ptr<ChopRequest> activeChop;double acceptedElapsed=0;std::thread worker;
  explicit AVSketch(const char* root,bool cpuChannels=false):resources(root),chop(cpuChannels),worker([this]{loop();}){}
  ~AVSketch(){ {std::lock_guard lock(mutex);stopping=true;}wake->notify();dispatchCV.notify_one();if(dispatcher.joinable())dispatcher.join();worker.join(); }
  void loop(){
    for(;;){
      std::function<void()> next;
      {std::lock_guard lock(mutex);if(stopping&&jobs.empty())break;if(!jobs.empty()){next=std::move(jobs.front());jobs.pop_front();}}
      if(next)next();
      bool updateMidi=false;{std::lock_guard lock(mutex);updateMidi=midiPending;midiPending=false;}
      if(updateMidi&&runtime&&!poisoned){try{applyMidi();}catch(const std::exception& e){error=e.what();poisoned=true;}}
      if(chop){if(auto request=exchange.take())runChop(std::move(request));}
      bool ranCallbacks=false;
      if(runtime&&!poisoned){
        const bool timerTurn=chop&&runtime->deadline()<=Clock::now();auto timerStart=Clock::now();if(timerTurn)exchange.timerBegin();
        if(!runtime->pump(1000,&ranCallbacks)){poisoned=true;error=runtime->error();if(chop)exchange.timerError(error);}
        if(timerTurn)exchange.timerEnd(ms(timerStart));
      }
      if(chop&&(ranCallbacks||updateMidi))publishTimers();
      if(chop&&exchange.hasWork())continue;
      {std::lock_guard lock(mutex);if(stopping&&jobs.empty())break;if(!jobs.empty())continue;}
      wake->wait(runtime&&!poisoned?runtime->deadline():Clock::time_point::max());
    }
    dispose();
  }
  template<class F> void sync(F&& work){if(std::this_thread::get_id()==worker.get_id()){work();return;}std::packaged_task<void()> task(std::forward<F>(work));auto done=task.get_future();{std::lock_guard lock(mutex);if(stopping)throw std::runtime_error("Sketch stopped");jobs.emplace_back([&task]{task();});}wake->notify();done.get();}
  void eval(const std::string& text,int budget=100){if(!runtime->evaluate(text,budget)){poisoned=true;throw std::runtime_error(runtime->error());}}
  void wait(int timeout){
    const auto deadline=Clock::now()+std::chrono::milliseconds(timeout);
    while(runtime->value("__avDone")!="true"){
      if(Clock::now()>=deadline){poisoned=true;throw std::runtime_error("Async initialization/readback exceeded time budget; reset the operator");}
      if(!runtime->pump(1000)){poisoned=true;throw std::runtime_error(runtime->error());}
      if(runtime->value("__avDone")!="true")wake->wait(std::min(deadline,runtime->deadline()));
      {std::lock_guard lock(mutex);if(stopping)throw std::runtime_error("Sketch stopped");}
    }
  }
  void dispose(){
    if(!runtime)return;
    if(!runtime->poisoned()&&runtime->call("__avDispose",100)){
      auto deadline=Clock::now()+std::chrono::milliseconds(250);
      while(runtime->value("__avDone")!="true"&&Clock::now()<deadline){if(!runtime->pump(100))break;wake->wait(std::min(deadline,runtime->deadline()));}
    }
    runtime.reset();
  }
  void applyMidi(){
    std::string snapshot;{std::lock_guard lock(mutex);snapshot=midiSelections;}
    runtime->setString("__avMIDISelectionsJSON",snapshot);
    if(!runtime->call("__avMIDISelections",1000))throw std::runtime_error(runtime->error());
  }
  void initialize(){
    dispose();
    // Deferred creation leaves the instance alive if initialization fails.
    // Keep it resettable even for failures before the renderer is installed.
    ++logGeneration;
    if(logs)logs->capture(1,logGeneration,"[runtime activation]");
    poisoned=true;
#ifdef AVTOOLS_GRAPHITE_CANVAS2D
    runtime=std::make_unique<avtools::Runtime>(wake,logs,logGeneration,chop?nullptr:InstallGraphiteCanvas);
#else
    runtime=std::make_unique<avtools::Runtime>(wake,logs,logGeneration);
#endif
    if(chop){
      std::ifstream file(resources+"/chop.js");if(!file)throw std::runtime_error("Missing bundled chop.js");
      eval(std::string((std::istreambuf_iterator<char>(file)),{}),1000);applyMidi();poisoned=false;return;
    }
    std::vector<std::string> fonts;for(const auto& entry:std::filesystem::directory_iterator(resources+"/fonts")){auto ext=entry.path().extension().string();if(ext==".ttf"||ext==".otf"||ext==".woff"||ext==".woff2")fonts.push_back(entry.path().string());}std::sort(fonts.begin(),fonts.end());
    std::string json="[";for(const auto& font:fonts){if(json.size()>1)json+=',';json+=quoted(font);}json+=']';runtime->setString("__avFontsJSON",json);
#ifdef _WIN32
    // Ordered preference: D3D12, then Vulkan if no D3D12 adapter exists.
    // AVTOOLS_GPU_BACKEND=vulkan (or d3d12) forces a single backend.
    {const char* backend=std::getenv("AVTOOLS_GPU_BACKEND");runtime->setString("__avGPUBackend",backend&&*backend?backend:"d3d12,vulkan");}
#else
    runtime->setString("__avGPUBackend","metal");
#endif
    std::ifstream file(resources+"/renderer.js");if(!file)throw std::runtime_error("Missing bundled renderer.js");std::string source((std::istreambuf_iterator<char>(file)),{});
    eval(source,1000);applyMidi();wait(5000);auto failure=runtime->value("__avError");if(!failure.empty())throw std::runtime_error(failure);poisoned=false;
  }
  // Ordered owner-thread lifetime boundary. Record attempts before initialization
  // so a bad bundle is not retried every frame; Reset or changed source retries.
  void prepare(const char* source,const std::string& shape,bool reset){
    if(!attempted&&!source)throw std::runtime_error("First frame needs source");
    if(!attempted||reset||(source&&source!=attemptedSource)||shape!=attemptedShape){
      const bool preinitialized=!attempted&&runtime&&!poisoned;
      attempted=true;if(source)attemptedSource=source;attemptedShape=shape;
      try{if(!preinitialized)initialize();if(!runtime->setString("__avSource",attemptedSource))throw std::runtime_error(runtime->error());error.clear();}catch(const std::exception& e){error=e.what();poisoned=true;throw;}
    }else if(poisoned)throw std::runtime_error(error.empty()?"Execution stopped; Reload or Reset to retry":error);
  }
  int cook(const AVFrame& f,AVStats& stats){
    auto start=Clock::now();stats={};stats.cooks=++cooks;
    prepare(f.source,std::to_string(f.width)+"x"+std::to_string(f.height),f.reset);
    if(!runtime->pump(1000)){poisoned=true;throw std::runtime_error(runtime->error());}
    if(!runtime->setFrame(&f,nullptr)||!runtime->call("__avAccept"))throw std::runtime_error(runtime->error());
    stats.inputMs=ms(start);
    if(!runtime->call("__avRender",1000)){poisoned=true;throw std::runtime_error(runtime->error());}wait(3000);stats.drawMs=std::stod(runtime->value("__avDrawMs"));stats.readbackMs=std::stod(runtime->value("__avReadbackMs"));
    stats.syphonClients=std::stoul(runtime->value("__avSyphonClients"));stats.syphonPublished=std::stoul(runtime->value("__avSyphonPublished"));stats.syphonDropped=std::stoul(runtime->value("__avSyphonDropped"));
    error=runtime->value("__avError");if(!error.empty()){poisoned=true;return 0;}
    if(runtime->value("__avHasFrame")=="true"){
      // A rejected resize keeps the old frame in TD; do not interpret its rows as the requested size.
      if(!runtime->copyRows("__avBytes",f.output,f.outputSize,size_t(f.width)*4,((size_t(f.width)*4+255)/256)*256,f.height)){if(!runtime->call("__avUnmap"))throw std::runtime_error(runtime->error());throw std::runtime_error(runtime->error());}
      if(!runtime->call("__avUnmap"))throw std::runtime_error(runtime->error());stats.ready=1;
    }
    stats.totalMs=ms(start);if(stats.ready)return 1;
    if(runtime->value("__avRendered")=="true"){stats.ready=1;return 2;}return 0;
  }
  void runChop(std::unique_ptr<ChopRequest> request){
    auto start=Clock::now();AVStats stats{};bool ok=false;
    const double absoluteElapsed=request->elapsed;
    request->elapsed=std::max(0.,absoluteElapsed-acceptedElapsed);acceptedElapsed=absoluteElapsed;
    exchange.spare->values.resize(size_t(request->frame.outputCount)*request->frame.outputSamples);
    request->bind(exchange.spare->values.data());
    try{ok=cookChop(request->frame,stats);if(ok)exchange.publish(*request,stats);}
    catch(const std::exception& e){error=e.what();}
    stats.totalMs=ms(start);
    exchange.finish(*request,ok,error,ms(start));activeChop=std::move(request);
  }
  void publishTimers(){
    if(!activeChop||!runtime||poisoned)return;
    try{
      if(!runtime->call("__avChopFlush",1000)){poisoned=true;throw std::runtime_error(runtime->error());}
      auto failure=runtime->value("__avError");if(!failure.empty()){error=failure;poisoned=true;exchange.timerError(failure);return;}
      if(runtime->value("__avHasFrame")!="true")return;
      auto start=Clock::now();auto& r=*activeChop;
      size_t bytes=size_t(r.frame.outputCount)*r.frame.outputSamples*sizeof(float);
      exchange.spare->values.resize(bytes/sizeof(float));
      if(!runtime->copyRows("__avBytes",exchange.spare->values.data(),bytes,bytes,bytes,1))throw std::runtime_error(runtime->error());
      AVStats stats{};stats.cooks=cooks;stats.ready=1;stats.totalMs=ms(start);
      exchange.publish(r,stats);
    }catch(const std::exception& e){exchange.timerError(e.what());}
  }
  int cookChop(const AVChopFrame& f,AVStats& stats){
    if(!chop)throw std::runtime_error("Expected a CHOP runtime");
    auto start=Clock::now();stats={};stats.cooks=++cooks;
    // Output layout changes resize JS channel views without retiring the isolate.
    prepare(f.source,"chop",f.reset);
    if(!runtime->setFrame(nullptr,&f))throw std::runtime_error(runtime->error());
    // No pump between receiving the job and publishing its complete snapshot.
    if(!runtime->call("__avChopAccept",1000))throw std::runtime_error(runtime->error());
    stats.inputMs=ms(start);
    auto runStart=Clock::now();
    if(!runtime->call("__avChopCook",1000)){poisoned=true;throw std::runtime_error(runtime->error());}
    wait(3000);stats.drawMs=ms(runStart);error=runtime->value("__avError");if(!error.empty()){poisoned=true;return 0;}
    if(runtime->value("__avHasFrame")=="true"){
      const size_t bytes=size_t(f.outputCount)*std::max(1u,f.outputSamples)*sizeof(float);
      if(!runtime->copyRows("__avBytes",f.output,bytes,bytes,bytes,1))throw std::runtime_error(runtime->error());
      stats.ready=1;
    }
    stats.totalMs=ms(start);return stats.ready;
  }
};
static AVSketch* createSketch(const char* resources,char* error,size_t size,bool chop){
  try{
    if(!resources)throw std::runtime_error("Missing runtime resources path");
    // V8's shared platform is process-lived. Keep its code loaded even after every TOP is deleted.
    static const bool pinned=avtools::platform::pinModule(reinterpret_cast<const void*>(&avCreateDeferred));
    if(!pinned)throw std::runtime_error("Unable to pin embedded runtime library");
    return new AVSketch(resources,chop);
  }catch(const std::exception& e){report(error,size,e.what());return nullptr;}
}
extern "C" AVSketch* avCreateDeferred(const char* resources,char* error,size_t size){return createSketch(resources,error,size,false);}
extern "C" AVSketch* avCreate(const char* resources,char* error,size_t size){
  auto* sketch=avCreateDeferred(resources,error,size);if(!sketch)return nullptr;
  try{sketch->sync([&]{sketch->initialize();});return sketch;}
  catch(const std::exception& e){report(error,size,e.what());delete sketch;return nullptr;}
}
extern "C" int avDispatch(AVSketch* sketch,AVWork work,void* user){
  try{
    if(!sketch||!work)return 0;
    std::lock_guard lock(sketch->mutex);
    if(sketch->stopping||sketch->dispatchBusy)return 0;
    // The TD input download API may block. Keep its preparation callback off
    // the V8 owner so independent timers continue even during an input fence.
    if(!sketch->dispatcher.joinable())sketch->dispatcher=std::thread([sketch]{
      for(;;){std::function<void()> next;
        {std::unique_lock lock(sketch->mutex);sketch->dispatchCV.wait(lock,[&]{return sketch->stopping||bool(sketch->dispatchJob);});if(!sketch->dispatchJob)break;next=std::move(sketch->dispatchJob);sketch->dispatchJob=nullptr;}
        next();
        {std::lock_guard lock(sketch->mutex);sketch->dispatchBusy=false;}
      }
    });
    sketch->dispatchBusy=true;sketch->dispatchJob=[=]{work(sketch,user);};sketch->dispatchCV.notify_one();return 1;
  }catch(...){return 0;} // Never unwind across the host's different C++ ABI.
}
extern "C" int avCook(AVSketch* sketch,const AVFrame* frame,AVStats* stats,char* error,size_t size){
  try{
    if(!sketch||!frame||!stats||!frame->output||frame->width<1||frame->height<1||frame->width>4096||frame->height>4096||frame->outputSize<(frame->syphonOnly?4:size_t(frame->width)*frame->height*4)||(frame->imageCount&&!frame->images)||frame->imageCount>4||frame->pulseCount>256)throw std::runtime_error("Invalid sketch frame");
    for(uint32_t i=0;i<frame->imageCount;i++){auto& image=frame->images[i];if(!image.pixels&&!image.width&&!image.height&&!image.size)continue;if(!image.pixels||!image.width||!image.height||image.width>8192||image.height>8192||image.size<size_t(image.width)*image.height*4)throw std::runtime_error("Invalid input image");}
    int result=0;
    sketch->sync([&]{
      result=sketch->cook(*frame,*stats);
      report(error,size,sketch->error);
    });
    return result;
  }catch(const std::exception& e){report(error,size,e.what());return 0;}
}
extern "C" void avDestroy(AVSketch* sketch){delete sketch;}
extern "C" AVSketch* avChopCreate(const char* resources,char* error,size_t size){
  // Reuse the existing library pinning and owner-thread lifecycle.
  return createSketch(resources,error,size,true);
}
extern "C" int avChopExecute(AVSketch* sketch,const AVChopFrame* f,uint32_t blocking,AVStats* stats,AVChopDiagnostics* diagnostics,char* error,size_t size){
  try{
    if(!sketch||!f||!stats||!f->output||!f->names||!f->outputCount||f->outputCount>1024||size_t(f->outputCount)*std::max(1u,f->outputSamples)>1048576||f->channelCount>4096||f->pulseCount>256||(f->channelCount&&!f->channels)||(f->pulseCount&&!f->pulses)||!std::isfinite(f->frame)||!std::isfinite(f->absFrame)||!std::isfinite(f->rate)||f->rate<=0||!std::isfinite(f->deltaSeconds))throw std::runtime_error("Invalid CHOP frame");
    size_t count=0;
    for(uint32_t i=0;i<f->channelCount;i++){const auto& c=f->channels[i];count+=c.channel.count;if(c.input>=4||!c.channel.name||(c.channel.count&&!c.channel.samples)||count>1048576)throw std::runtime_error("Invalid/oversized CHOP inputs (maximum 1M samples)");}
    for(uint32_t i=0;i<f->outputCount;i++)if(!f->names[i])throw std::runtime_error("Missing output channel name");
    for(uint32_t i=0;i<f->pulseCount;i++)if(!f->pulses[i])throw std::runtime_error("Missing pulse name");
    const auto start=Clock::now();auto request=std::make_unique<ChopRequest>(*f);
    request->blocking=blocking!=0;
    const auto id=sketch->exchange.offer(request);const double copyMs=ms(start);sketch->wake->notify();
    auto waitStart=Clock::now();bool ok=true;if(blocking)ok=sketch->exchange.waitFor(id);const double waitMs=blocking?ms(waitStart):0;
    AVChopDiagnostics d{};std::string message;
    int ready=sketch->exchange.collect(f->output,size_t(f->outputCount)*std::max(1u,f->outputSamples),id,blocking,*stats,d,message);
    d.inputCopyMs=copyMs;d.waitMs=waitMs;
    if(diagnostics)*diagnostics=d;report(error,size,message);
    return blocking&&!ok?0:ready;
  }catch(const std::exception& e){report(error,size,e.what());return 0;}
}

extern "C" int avChopCook(AVSketch* sketch,const AVChopFrame* f,AVStats* stats,char* error,size_t size){return avChopExecute(sketch,f,1,stats,nullptr,error,size);}
extern "C" int avChopCollect(AVSketch* sketch,float* output,size_t count,AVStats* stats,AVChopDiagnostics* diagnostics,char* error,size_t size){
  try{
    if(!sketch||!output||!stats||!diagnostics||count>1048576)throw std::runtime_error("Invalid CHOP collection");
    std::string message;int ready=sketch->exchange.collect(output,count,0,false,*stats,*diagnostics,message);report(error,size,message);return ready;
  }catch(const std::exception& e){report(error,size,e.what());return 0;}
}

extern "C" AVLog* avLogCreate(){try{return new AVLog;}catch(...){return nullptr;}}
extern "C" void avLogDestroy(AVLog* log){delete log;}
extern "C" void avLogLevel(AVLog* log,int32_t level){if(log)log->sink->level.store(std::clamp(level,0,4),std::memory_order_relaxed);}
extern "C" void avLogClear(AVLog* log){if(log)log->sink->clear();}
extern "C" void avLogRead(AVLog* log,AVLogSnapshot* out){if(log&&out)log->sink->snapshot(*out);}
extern "C" void avLogAttach(AVSketch* sketch,AVLog* log){if(sketch)sketch->sync([&]{sketch->logs=log?log->sink:nullptr;});}

extern "C" void avLogStats(AVLog* log,AVLogSnapshot* out){if(log&&out)log->sink->snapshot(*out,false);}

extern "C" void avMidiSelections(AVSketch* sketch,const char* json){
  if(!sketch||!json||std::strlen(json)>32768)return;
  {std::lock_guard lock(sketch->mutex);if(sketch->stopping||sketch->midiSelections==json)return;sketch->midiSelections=json;sketch->midiPending=true;}
  sketch->wake->notify();
}
extern "C" uint32_t avMidiInputs(char* output,uint32_t capacity){
  try{auto json=avtools::MIDI::ports(false);if(output&&capacity>=json.size())std::memcpy(output,json.data(),json.size());return json.size();}
  catch(...){if(output&&capacity>=2)std::memcpy(output,"[]",2);return 2;}
}
