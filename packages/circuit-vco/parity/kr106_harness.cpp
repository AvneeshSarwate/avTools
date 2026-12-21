// Drives the Ultramaster KR-106's VCF (GPL-3.0, unmodified KR106VCF.h) for
// comparison: raw float64 samples in on stdin, out on stdout.
// usage: harness SAMPLE_RATE CUTOFF_HZ RESONANCE [OVERSAMPLE] [SWEEP_TO_HZ SWEEP_SECONDS]
// With a sweep, the cutoff goes from CUTOFF_HZ up to SWEEP_TO_HZ and back
// over SWEEP_SECONDS, as filter_probe's does.
#include "KR106VCF.h"
#include <cstdio>
#include <cmath>
#include <cstdlib>
#include <vector>
int main(int argc, char** argv) {
  double fs = atof(argv[1]), cutoff = atof(argv[2]), res = atof(argv[3]);
  int os = argc > 4 ? atoi(argv[4]) : 4;
  kr106::VCF f;
  f.SetOversample(os);
  f.SetSampleRate((float)fs);
  double to = argc > 6 ? atof(argv[5]) : cutoff, seconds = argc > 6 ? atof(argv[6]) : 1.0;
  size_t at = 0;
  float frq = (float)(cutoff / (0.5 * fs));
  std::vector<double> buf(1 << 16);
  size_t n;
  while ((n = fread(buf.data(), sizeof(double), buf.size(), stdin)) > 0) {
    for (size_t i = 0; i < n; i++, at++) {
      if (to != cutoff) {
        double u = sin(M_PI * at / (seconds * fs));
        frq = (float)(cutoff * pow(to / cutoff, u * u) / (0.5 * fs));
      }
      buf[i] = f.Process((float)buf[i], frq, (float)res);
    }
    fwrite(buf.data(), sizeof(double), n, stdout);
  }
  return 0;
}
