#include "../../native/embedded/Bridge.h"
#include <algorithm>
#include <dlfcn.h>
#include <fstream>
#include <iostream>
#include <cstdlib>
#include <memory>
#include <stdexcept>
#include <vector>

// Exercise the plugin's submitted source and output ABI without a TD installation.
int main(int argc, char** argv) try {
  if (argc < 5) throw std::runtime_error("probe runtime resources frames script...");
  auto lib = dlopen(argv[1], RTLD_NOW | RTLD_LOCAL);
  if (!lib) throw std::runtime_error(dlerror());
  auto create = reinterpret_cast<decltype(&avCreate)>(dlsym(lib, "avCreate"));
  auto cook = reinterpret_cast<decltype(&avCook)>(dlsym(lib, "avCook"));
  auto destroy = reinterpret_cast<decltype(&avDestroy)>(dlsym(lib, "avDestroy"));
  if (!create || !cook || !destroy) throw std::runtime_error("Missing runtime exports");
  char error[8192]{};
  std::unique_ptr<AVSketch,decltype(destroy)> sketch(create(argv[2],error,sizeof(error)),destroy);
  if (!sketch) throw std::runtime_error(error);
  const int frames=std::stoi(argv[3]);
  std::vector<uint8_t> output(320*180*4);
  if (std::getenv("AV_TEST_INPUT_REUSE")) {
    AVFrame frame{};
    frame.width=320;frame.height=180;frame.rate=60;
    frame.output=output.data();frame.outputSize=output.size();
    frame.source="function draw(p,f){p.image(f.top(0),0,0,320,180)}";
    std::vector<uint8_t> red(4,0);red[0]=red[3]=255;
    AVImage image{red.data(),1,1,4};
    frame.images=&image;frame.imageCount=1;
    for(int pass=0;pass<3;pass++){
      AVStats stats{};frame.frame=frame.absFrame=pass+1;
      if(pass==1){image={};frame.source=nullptr;}
      if(pass==2){red[0]=0;red[1]=255;image={red.data(),1,1,4};}
      if(!cook(sketch.get(),&frame,&stats,error,sizeof(error))||output[(90*320+160)*4+(pass==2)]!=255)
        throw std::runtime_error(std::string("Input reuse failed: ")+error);
    }
  }
  for (int i=4;i<argc;++i) {
    std::ifstream input(argv[i]);
    if (!input) throw std::runtime_error(argv[i]);
    std::string source(std::istreambuf_iterator<char>{input},{});
    AVFrame f{};
    f.width=320; f.height=180; f.rate=60; f.deltaSeconds=1./60;
    f.output=output.data(); f.outputSize=output.size();
    f.source=source.c_str(); f.baseDirectory=argv[2];
    std::vector<double> timings;
    for (int j=1;j<=frames;++j) {
      if(j>1)f.source=nullptr; // TD only sends a bundle on activation.
      AVStats stats{};
      f.frame=f.absFrame=j;
      if (!cook(sketch.get(),&f,&stats,error,sizeof(error)) || *error)
        throw std::runtime_error(std::string(argv[i])+" frame "+std::to_string(j)+": "+error);
      if (j>frames/3) timings.push_back(stats.drawMs);
    }
    std::sort(timings.begin(),timings.end());
    std::cout<<timings.at(timings.size()/2)<<std::endl;
    std::ofstream out(std::string(argv[i])+".rgba",std::ios::binary);
    for(int y=0;y<180;++y) out.write(reinterpret_cast<char*>(output.data()+y*320*4),320*4);
  }
  return 0;
} catch (const std::exception& e) {
  std::cerr<<e.what()<<std::endl;return 1;
}
