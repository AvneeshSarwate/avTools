// Prints every finger on the touchscreen, and the pen, read from the panel's
// USB interface: nothing else on the Mac sees the touches. UPDD must not be
// running, as it keeps the interface to itself, but its system extension must
// stay: it is what keeps macOS's own input driver off the panel. A line each:
//   <finger> <1 down, 0 up> <screen x> <screen y> <wall clock, ms>
//   32 <1 touching, 2 hovering, 0 gone> <screen x> <screen y> <wall clock, ms>
//      <pressure 0..1> <tilt x> <tilt y, degrees> <side button> <eraser end>
#import <ApplicationServices/ApplicationServices.h>
#import <Foundation/Foundation.h>
#import <IOUSBHost/IOUSBHost.h>
#include <pthread.h>
#include <signal.h>

enum { VENDOR = 0x2575, PRODUCT = 0x7400, ENDPOINT = 0x81 };

// A packet of fingers: report id 1; ten fingers of 5 bytes; the scan time (2); how many
// fingers (1). A finger: its number from 1 in the top 5 bits with bit 0 set
// while it touches, then x and y, 0..32767 across the panel, low byte first.
// All zeros: no finger.
//
// A packet of the pen: report id 2; then bits: tip, side button, turned over,
// eraser touching, in range; x and y as above; pressure 0..4096; the tilt
// across and down, in hundredths of a degree from -90; the scan time (2).
enum { PACKET = 54, FINGERS = 10, FINGER = 5, PEN_PACKET = 14, PEN = 32 };

static struct { bool down; int x, y; } fingers[32];

/** The screen the panel is on: the one that is not built in, or the main one when they are mirrored. */
static CGRect screen(void) {
  CGDirectDisplayID displays[16];
  uint32_t count = 0;
  CGGetActiveDisplayList(16, displays, &count);
  for (uint32_t i = 0; i < count; i++) if (!CGDisplayIsBuiltin(displays[i])) return CGDisplayBounds(displays[i]);
  return CGDisplayBounds(CGMainDisplayID());
}

static int word(const uint8_t* at) { return at[0] | at[1] << 8; }

static bool penInRange;

static void decode(const uint8_t* bytes, long length) {
  bool pen = length == PEN_PACKET && bytes[0] == 2;
  if (!pen && (length != PACKET || bytes[0] != 1)) return;
  struct timespec now;
  clock_gettime(CLOCK_REALTIME, &now);
  CGRect area = screen();
  if (pen) {
    int bits = bytes[1];
    bool touching = bits & (1 | 8), inRange = touching || bits & 16;
    if (!inRange && !penInRange) return;
    penInRange = inRange;
    printf("%d %d %.2f %.2f %.2f %.4f %.2f %.2f %d %d\n", PEN, touching ? 1 : inRange ? 2 : 0, area.origin.x + area.size.width * word(bytes + 2) / 32767, area.origin.y + area.size.height * word(bytes + 4) / 32767, now.tv_sec * 1000.0 + now.tv_nsec / 1e6, word(bytes + 6) / 4096.0, word(bytes + 8) / 100.0 - 90, word(bytes + 10) / 100.0 - 90, (bits >> 1) & 1, (bits & (4 | 8)) != 0);
    fflush(stdout);
    return;
  }
  for (int i = 0; i < FINGERS; i++) {
    const uint8_t* at = bytes + 1 + i * FINGER;
    int finger = (at[0] >> 3) - 1;
    if (finger < 0) continue;
    bool down = at[0] & 1;
    int x = word(at + 1), y = word(at + 3);
    // Only what changed.
    if (down == fingers[finger].down && (!down || (x == fingers[finger].x && y == fingers[finger].y))) continue;
    fingers[finger].down = down;
    fingers[finger].x = x;
    fingers[finger].y = y;
    printf("%d %d %.2f %.2f %.2f\n", finger, down, area.origin.x + area.size.width * x / 32767, area.origin.y + area.size.height * y / 32767, now.tv_sec * 1000.0 + now.tv_nsec / 1e6);
  }
  fflush(stdout);
}

static void say(NSString* text) {
  static NSString* said;
  if ([text isEqual:said]) return;
  said = text;
  fprintf(stderr, "%s\n", text.UTF8String);
}

/** Read packets until the panel goes away. */
static void readPanel(void) {
  CFMutableDictionaryRef match = [IOUSBHostInterface createMatchingDictionaryWithVendorID:@(VENDOR) productID:@(PRODUCT) bcdDevice:nil interfaceNumber:@0 configurationValue:@1 interfaceClass:nil interfaceSubclass:nil interfaceProtocol:nil speed:nil productIDArray:nil];
  io_service_t service = IOServiceGetMatchingService(kIOMainPortDefault, match);
  if (!service) return say(@"waiting for the touch panel's USB cable");
  NSError* error = nil;
  IOUSBHostInterface* interface = [[IOUSBHostInterface alloc] initWithIOService:service options:IOUSBHostObjectInitOptionsNone queue:nil error:&error interestHandler:nil];
  IOObjectRelease(service);
  if (!interface) return say([NSString stringWithFormat:@"something else has the touch panel (is UPDD running?): %@", error.localizedDescription]);
  IOUSBHostPipe* pipe = [interface copyPipeWithAddress:ENDPOINT error:&error];
  NSMutableData* data = [interface ioDataWithCapacity:64 error:&error];
  if (pipe && data) {
    say(@"touch panel connected");
    NSUInteger length = 0;
    while ([pipe sendIORequestWithData:data bytesTransferred:&length completionTimeout:0 error:&error]) decode(data.bytes, length);
  }
  say([NSString stringWithFormat:@"touch panel lost: %@", error.localizedDescription]);
  [interface destroy];
  // It can send no more lifts.
  for (int i = 0; i < 32; i++) {
    if (!fingers[i].down) continue;
    fingers[i].down = false;
    printf("%d 0 0 0 0\n", i);
  }
  if (penInRange) printf("%d 0 0 0 0 0 0 0 0 0\n", PEN);
  penInRange = false;
  fflush(stdout);
}

static void* untilClosed(void* context) {
  char line[16];
  while (fgets(line, sizeof line, stdin)) {}
  exit(0);
}

int main(void) {
  // Ctrl-C reaches this too: let the bridge end first, and close stdin.
  signal(SIGINT, SIG_IGN);
  pthread_t thread;
  pthread_create(&thread, NULL, untilClosed, NULL);
  for (;; sleep(1)) @autoreleasepool { readPanel(); }
}
