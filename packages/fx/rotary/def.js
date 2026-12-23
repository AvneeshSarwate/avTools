const TYPES = ["Low-pass", "High-pass", "Band-pass, skirt", "Band-pass, peak", "Notch", "All-pass", "Peak", "Low shelf", "High shelf"];
const MOTOR = ["Follow", "Stop", "Slow", "Fast"];
const STOPS = { 0: "free", 90: "left", 180: "back", 270: "right", 360: "front" };
const MICS = { "-100": "left", 0: "stereo", 100: "right" };

const filter = (key, name, type, freq, q, gain) => [
  { key: `${key}Type`, name: `${name} Type`, min: 0, max: 8, def: type, choices: TYPES },
  { key: `${key}Freq`, name: `${name} Frequency`, min: 50, max: 8000, def: freq, unit: "Hz", curve: "log" },
  { key: `${key}Q`, name: `${name} Q`, min: 0.1, max: 6, def: q, curve: "log" },
  { key: `${key}Gain`, name: `${name} Gain`, min: -48, max: 18, def: gain, unit: "dB", help: "only the shelves and the peak use it" },
];

export const DEF = {
  name: "rotary",
  title: "Rotary Speaker",
  credit: "after setBfree: F. Kilander, R. Gareus, K. Restivo, W. Panther",
  license: "GPL-2.0-or-later",
  params: [
    { key: "speed", name: "Speed", min: 0, max: 2, def: 0, choices: ["Slow", "Stop", "Fast"], help: "both motors, except where one is set apart below; horn and drum take their own time to get there" },
    { key: "hornMotor", name: "Horn Motor", min: 0, max: 3, def: 0, choices: MOTOR, help: "follows the speed switch, or does its own thing" },
    { key: "drumMotor", name: "Drum Motor", min: 0, max: 3, def: 0, choices: MOTOR, help: "follows the speed switch, or does its own thing" },

    { key: "driveOn", name: "Drive", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "a tube preamp in front of the speaker" },
    { key: "drive", name: "Drive", min: -20, max: 20, def: 11.05, unit: "dB", help: "gain into the tube curve" },
    { key: "driveBass", name: "Bass", min: 0, max: 1, def: 0, unit: "%", help: "bass around the curve: 0 % keeps it out of the distortion and gives it back after, to 25 % it is left out, 50 % distorts it, 100 % does that and keeps it all" },
    { key: "driveBias", name: "Bias", min: 0, max: 1, def: 0.874, unit: "%", help: "how open the curve is: low gates soft notes and is quieter" },
    { key: "driveSag", name: "Sag", min: 0, max: 1, def: 0.188, unit: "%", help: "loud notes pull the bias down, as a supply that sags" },
    { key: "driveFeedback", name: "Feedback", min: 0, max: 0.75, def: 0.6214, digits: 2, help: "around the curve: more is louder and darker" },
    { key: "driveLevel", name: "Level", min: -24, max: 12, def: -1.1, unit: "dB", help: "of the preamp, into the speaker" },

    { key: "hornLevel", name: "Level", min: -48, max: 12, def: 0, unit: "dB", labels: { "-48": "off" }, curve: 0.6 },
    { key: "leak", name: "Leak", min: -60, max: -3, def: -16.47, unit: "dB", labels: { "-60": "off" }, help: "horn sound that comes out without turning" },
    { key: "hornMics", name: "Mics", min: -100, max: 100, def: 0, unit: "pct", labels: MICS, help: "both microphones in stereo, or towards one of them alone on both sides" },
    { key: "drumLevel", name: "Level", min: -48, max: 12, def: 0, unit: "dB", labels: { "-48": "off" }, curve: 0.6 },
    { key: "drumMics", name: "Mics", min: -100, max: 100, def: 0, unit: "pct", labels: MICS, help: "both microphones in stereo, or towards one of them alone on both sides" },

    { key: "hornSlow", name: "Slow", min: 5, max: 200, def: 40.32, unit: "rpm", curve: "log" },
    { key: "hornFast", name: "Fast", min: 100, max: 1000, def: 423.36, unit: "rpm", curve: "log" },
    { key: "hornAccel", name: "Speed Up", min: 10, max: 10000, def: 161, unit: "ms", curve: "log", help: "about two thirds of the way in this time" },
    { key: "hornDecel", name: "Slow Down", min: 10, max: 10000, def: 321, unit: "ms", curve: "log", help: "about two thirds of the way in this time" },
    { key: "hornBrake", name: "Stop At", min: 0, max: 360, def: 0, unit: "deg", step: 5, labels: STOPS, help: "where it comes to rest, clockwise from above; free: anywhere" },
    { key: "drumSlow", name: "Slow", min: 5, max: 100, def: 36, unit: "rpm", curve: "log" },
    { key: "drumFast", name: "Fast", min: 60, max: 600, def: 357.3, unit: "rpm", curve: "log" },
    { key: "drumAccel", name: "Speed Up", min: 10, max: 20000, def: 4127, unit: "ms", curve: "log", help: "about two thirds of the way in this time" },
    { key: "drumDecel", name: "Slow Down", min: 10, max: 20000, def: 1371, unit: "ms", curve: "log", help: "about two thirds of the way in this time" },
    { key: "drumBrake", name: "Stop At", min: 0, max: 360, def: 0, unit: "deg", step: 5, labels: STOPS, help: "where it comes to rest, clockwise from above; free: anywhere" },

    { key: "micDist", name: "Mic Dist", min: 9, max: 150, def: 42, unit: "cm", curve: "log", help: "from the microphones to the axis; moving it bends the pitch" },
    { key: "micAngle", name: "Mic Angle", min: 0, max: 180, def: 180, unit: "deg", help: "between the horn's two microphones; at 0 both are in front" },
    { key: "hornRadius", name: "Horn Size", min: 9, max: 50, def: 19.2, unit: "cm", curve: "log", help: "radius: larger has more vibrato" },
    { key: "drumRadius", name: "Drum Size", min: 9, max: 50, def: 22, unit: "cm", curve: "log", help: "radius: larger has more vibrato" },
    { key: "hornX", name: "Horn X", min: -20, max: 20, def: 0, unit: "cm", help: "moves the horn between the left and right microphone" },
    { key: "hornZ", name: "Horn Z", min: -20, max: 20, def: 0, unit: "cm", help: "moves the horn off the line between the microphones" },

    ...filter("a", "Horn 1", 0, 4500, 2.7456, -30),
    ...filter("b", "Horn 2", 7, 300, 1, -30),
    ...filter("d", "Drum", 8, 811.9695, 1.6016, -38.9291),

    { key: "mix", name: "Mix", min: 0, max: 1, def: 1, unit: "%", help: "the dry sound arrives a few ms before the speaker, so in between it phases" },
    { key: "output", name: "Output", min: -24, max: 12, def: 0, unit: "dB" },
  ],
};

// Angles in turns, clockwise from the front, seen from above.
export const METERS = ["hornAngle", "drumAngle", "hornRpm", "drumRpm"];

// "Sharp Horn" is upstream's whirl-sharp.cfg; the others are this port's.
export const PRESETS = [
  { name: "Slow", values: {} },
  { name: "Fast", values: { speed: 2 } },
  { name: "Sharp Horn", values: { aFreq: 3900, aQ: 1.4, aGain: 0, bQ: 2, bGain: -48 } },
  { name: "Driven Slow", values: { driveOn: 1, driveLevel: 4 } },
  { name: "Driven Fast", values: { driveOn: 1, speed: 2, drive: 15, driveSag: 0.12 } },
  { name: "Growl", values: { driveOn: 1, drive: 12, driveBass: 0.62, driveSag: 0.25, driveLevel: 12, micDist: 30 } },
  { name: "Still Drum", values: { speed: 2, drumMotor: 1, drumBrake: 360, leak: -12 } },
  { name: "Close Mics", values: { speed: 2, micDist: 24, hornRadius: 21, hornFast: 390, leak: -30 } },
  { name: "In the Room", values: { micDist: 120, micAngle: 100, leak: -8, hornFast: 400 } },
  { name: "Drum Only", values: { speed: 2, hornLevel: -48, drumFast: 330, drumAccel: 1500, dFreq: 1600 } },
  { name: "Slow Shimmer", values: { hornSlow: 62, drumSlow: 28, hornRadius: 30, mix: 0.6, bFreq: 180, output: 4 } },
  { name: "Parked", values: { speed: 1, hornBrake: 360, drumBrake: 360, micAngle: 60 } },
];
