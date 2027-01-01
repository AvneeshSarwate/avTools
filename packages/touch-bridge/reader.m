// Prints every finger on the touchscreen, and the pen, to the socket it is given
// the path of. The panel is read through macOS's input system and kept from the
// rest of it: nothing else on the Mac sees the touches while this runs. A line each:
//   <finger> <1 down, 0 up> <screen x> <screen y> <wall clock, ms>
//   32 <1 touching, 2 hovering, 0 gone> <screen x> <screen y> <wall clock, ms>
//      <pressure 0..1> <tilt x> <tilt y, degrees> <side button> <eraser end>
//   @ <finger or pen> <x> <y> <width> <height> ...
//      before it comes down, and as the pen hovers: the window on top there, then
//      those under it of the same program (a browser's own bubbles are windows too)
//   # <how it is going>
// It ends when the socket closes. It is an app of its own (bridge.ts makes it)
// because reading input takes the user's permission, and a program started by a
// terminal has the terminal's.
#import <AppKit/AppKit.h>
#import <IOKit/hid/IOHIDManager.h>
#import <IOKit/hidsystem/IOHIDLib.h>
#include <pthread.h>
#include <sys/socket.h>
#include <sys/un.h>

enum { VENDOR = 0x2575, PRODUCT = 0x7400, MODE_REPORT = 0x43, MULTITOUCH = 2 };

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

static void printWindows(int finger, CGPoint at) {
  NSArray* windows = CFBridgingRelease(CGWindowListCopyWindowInfo(kCGWindowListOptionOnScreenOnly | kCGWindowListExcludeDesktopElements, kCGNullWindowID));
  NSNumber* owner = nil;
  printf("@ %d", finger);
  for (NSDictionary* window in windows) {
    // Above 0 are the menu bar, the Dock and the like, some of them invisible and as large as the screen.
    if ([window[(id)kCGWindowLayer] intValue] != 0) continue;
    CGRect box;
    if (!CGRectMakeWithDictionaryRepresentation((__bridge CFDictionaryRef)window[(id)kCGWindowBounds], &box) || !CGRectContainsPoint(box, at)) continue;
    if (owner && ![owner isEqual:window[(id)kCGWindowOwnerPID]]) break;
    owner = window[(id)kCGWindowOwnerPID];
    printf(" %.0f %.0f %.0f %.0f", box.origin.x, box.origin.y, box.size.width, box.size.height);
  }
  printf("\n");
}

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
    static double looked;
    static bool wasTouching;
    CGPoint at = CGPointMake(area.origin.x + area.size.width * word(bytes + 2) / 32767, area.origin.y + area.size.height * word(bytes + 4) / 32767);
    double seconds = now.tv_sec + now.tv_nsec / 1e9;
    // A stroke stays with the window it began in.
    if (inRange && !wasTouching && (touching || !penInRange || seconds - looked > 0.1)) {
      printWindows(PEN, at);
      looked = seconds;
    }
    wasTouching = touching;
    penInRange = inRange;
    printf("%d %d %.2f %.2f %.2f %.4f %.2f %.2f %d %d\n", PEN, touching ? 1 : inRange ? 2 : 0, at.x, at.y, now.tv_sec * 1000.0 + now.tv_nsec / 1e6, word(bytes + 6) / 4096.0, word(bytes + 8) / 100.0 - 90, word(bytes + 10) / 100.0 - 90, (bits >> 1) & 1, (bits & (4 | 8)) != 0);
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
    CGPoint place = CGPointMake(area.origin.x + area.size.width * x / 32767, area.origin.y + area.size.height * y / 32767);
    if (down && !fingers[finger].down) printWindows(finger, place);
    fingers[finger].down = down;
    fingers[finger].x = x;
    fingers[finger].y = y;
    printf("%d %d %.2f %.2f %.2f\n", finger, down, place.x, place.y, now.tv_sec * 1000.0 + now.tv_nsec / 1e6);
  }
  fflush(stdout);
}

static void say(const char* text) {
  printf("# %s\n", text);
  fflush(stdout);
}

static void received(void* context, IOReturn result, void* sender, IOHIDReportType type, uint32_t id, uint8_t* bytes, CFIndex length) {
  if (result == kIOReturnSuccess) decode(bytes, length);
}

static void attached(void* context, IOReturn result, void* sender, IOHIDDeviceRef device) {
  // Plugged in, the panel acts as a mouse until it is told that it is understood.
  const uint8_t mode[] = { MODE_REPORT, MULTITOUCH, 0 };
  if (IOHIDDeviceSetReport(device, kIOHIDReportTypeFeature, MODE_REPORT, mode, sizeof mode) != kIOReturnSuccess) return say("could not switch the touch panel to multitouch: try plugging it in again");
  say("touch panel connected");
}

static void removed(void* context, IOReturn result, void* sender, IOHIDDeviceRef device) {
  // It can send no more lifts.
  for (int i = 0; i < 32; i++) {
    if (!fingers[i].down) continue;
    fingers[i].down = false;
    printf("%d 0 0 0 0\n", i);
  }
  if (penInRange) printf("%d 0 0 0 0 0 0 0 0 0\n", PEN);
  penInRange = false;
  say("touch panel unplugged");
}

static void* untilClosed(void* context) {
  char some[16];
  while (read(*(int*)context, some, sizeof some) > 0) {}
  exit(0);
}

int main(int argc, char** argv) {
  @autoreleasepool {
    // Opened by hand, or by macOS after the permission is given: bridge.ts opens it again.
    if (argc < 2) return 0;
    static int bridge;
    struct sockaddr_un address = { .sun_family = AF_UNIX };
    strlcpy(address.sun_path, argv[1], sizeof address.sun_path);
    bridge = socket(AF_UNIX, SOCK_STREAM, 0);
    if (connect(bridge, (struct sockaddr*)&address, sizeof address) != 0) return 1;
    dup2(bridge, STDOUT_FILENO);
    pthread_t thread;
    pthread_create(&thread, NULL, untilClosed, &bridge);
    [NSApplication sharedApplication];
    [NSApp finishLaunching];

    if (IOHIDCheckAccess(kIOHIDRequestTypeListenEvent) != kIOHIDAccessTypeGranted) {
      say("needs permission: switch on TouchBridge in System Settings, Privacy & Security, Input Monitoring");
      IOHIDRequestAccess(kIOHIDRequestTypeListenEvent);
      // Running, it is in that list; but only a new start learns of the answer.
      CFRunLoopRunInMode(kCFRunLoopDefaultMode, 20, false);
      return 0;
    }
    IOHIDManagerRef manager = IOHIDManagerCreate(NULL, kIOHIDOptionsTypeNone);
    IOHIDManagerSetDeviceMatching(manager, (__bridge CFDictionaryRef)@{ @kIOHIDVendorIDKey : @(VENDOR), @kIOHIDProductIDKey : @(PRODUCT) });
    IOHIDManagerRegisterDeviceMatchingCallback(manager, attached, NULL);
    IOHIDManagerRegisterDeviceRemovalCallback(manager, removed, NULL);
    IOHIDManagerRegisterInputReportCallback(manager, received, NULL);
    IOHIDManagerScheduleWithRunLoop(manager, CFRunLoopGetCurrent(), kCFRunLoopDefaultMode);
    if (IOHIDManagerOpen(manager, kIOHIDOptionsTypeSeizeDevice) != kIOReturnSuccess) {
      say("something else has taken the touch panel");
      return 1;
    }
    if (![(NSSet*)CFBridgingRelease(IOHIDManagerCopyDevices(manager)) count]) say("no touch panel plugged in");
    CFRunLoopRun();
  }
}
