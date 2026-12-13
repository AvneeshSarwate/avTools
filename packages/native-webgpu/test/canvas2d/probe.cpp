#include "avtools/embedded/Runtime.h"

#include <chrono>
#include <cmath>
#include <fstream>
#include <iostream>
#include <iterator>
#include <memory>
#include <string>

void InstallGraphiteCanvas(napi_env);

int main(int argc, char** argv) {
  if (argc != 2) {
    std::cerr << "Usage: canvas2d-probe script.js\n";
    return 2;
  }
  std::ifstream script(argv[1]);
  if (!script) {
    std::cerr << "Cannot open Canvas 2D probe script\n";
    return 2;
  }
  const std::string source((std::istreambuf_iterator<char>(script)), {});
  auto wake = std::make_shared<avtools::Wake>();
  avtools::Runtime runtime(wake, {}, 0, InstallGraphiteCanvas);
  if (!runtime.evaluate(source, 5000)) {
    std::cerr << runtime.error() << '\n';
    return 1;
  }

  const auto deadline = avtools::Clock::now() + std::chrono::seconds(20);
  while (runtime.value("done") != "true" && avtools::Clock::now() < deadline) {
    if (!runtime.pump(5000)) {
      std::cerr << runtime.error() << '\n';
      return 1;
    }
    if (runtime.value("done") != "true") runtime.sleepUntil(deadline);
  }
  const auto failure = runtime.value("failure");
  if (runtime.value("done") != "true" || failure != "undefined") {
    std::cerr << (failure == "undefined" ? "Canvas 2D probe timed out" : failure) << '\n';
    return 1;
  }
  runtime.collect();
  std::cout << runtime.value("result") << '\n';
}
