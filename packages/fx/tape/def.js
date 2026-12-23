export { PRESETS } from "./presets.js";

export const METERS = ["inL", "inR", "outL", "outR", "boost", "delay", "chewed"];


export const DEF = {
  name: "tape",
  title: "Tape",
  credit: "after CHOW Tape Model, Jatin Chowdhury",
  license: "GPL-3.0",
  params: [
    { key: "inGain", name: "Input", min: -30, max: 6, def: 0, unit: "dB", help: "the level into the tape: more of it saturates more" },

    { key: "filtersOn", name: "Input filters", choices: ["Off", "On"], min: 0, max: 1, def: 0, help: "cuts lows and highs before the tape" },
    { key: "lowCut", name: "Low cut", min: 20, max: 2000, def: 20, unit: "Hz", curve: "log" },
    { key: "highCut", name: "High cut", min: 2000, max: 22000, def: 22000, unit: "Hz", curve: "log" },
    { key: "cutMakeup", name: "Put back", choices: ["Off", "On"], min: 0, max: 1, def: 0, help: "adds what was cut back at the output, untouched by the tape" },

    { key: "midSide", name: "Mid/side", choices: ["Off", "On"], min: 0, max: 1, def: 0, help: "the two tracks of the tape hold mid and side, not left and right" },
    { key: "balance", name: "Balance", min: -1, max: 1, def: 0, unit: "%", help: "drives one track harder than the other, up to 6 dB each way: right is more left (or mid)" },
    { key: "balanceMakeup", name: "Undo", choices: ["Off", "On"], min: 0, max: 1, def: 1, help: "takes the balance back after the tape, so only the saturation differs" },

    { key: "toneOn", name: "Tone", choices: ["Off", "On"], min: 0, max: 1, def: 1, help: "boosts or cuts before the tape and the opposite after it: what is boosted saturates more" },
    { key: "bass", name: "Bass", min: -18, max: 18, def: 0, unit: "dB", help: "emphasis on the lows into the tape, undone after it" },
    { key: "treble", name: "Treble", min: -18, max: 18, def: 0, unit: "dB", help: "emphasis on the highs into the tape, undone after it" },
    { key: "toneFreq", name: "Split", min: 100, max: 4000, def: 500, unit: "Hz", curve: "log", help: "the frequency between bass and treble" },

    { key: "compOn", name: "Compression", choices: ["Off", "On"], min: 0, max: 1, def: 0, help: "raises quiet sound and leaves loud sound where it is" },
    { key: "compAmount", name: "Amount", min: 0, max: 9, def: 0, unit: "dB", curve: 1.585, help: "how far quiet sound is raised" },
    { key: "compAttack", name: "Attack", min: 0.1, max: 50, def: 5, unit: "ms", curve: "log" },
    { key: "compRelease", name: "Release", min: 10, max: 1000, def: 200, unit: "ms", curve: "log" },

    { key: "tapeOn", name: "Tape", choices: ["Off", "On"], min: 0, max: 1, def: 1, help: "the magnetic hysteresis of the tape" },
    { key: "drive", name: "Drive", min: 0, max: 1, def: 0.5, unit: "%", help: "how hard the tape is magnetised" },
    { key: "saturation", name: "Saturation", min: 0, max: 1, def: 0.5, unit: "%", help: "how soon the tape is full" },
    { key: "bias", name: "Bias", min: 0, max: 1, def: 0.5, unit: "%", help: "too little leaves a gritty dead zone around silence" },
    { key: "mode", name: "Solver", min: 0, max: 5, def: 2, choices: ["RK2", "RK4", "NR4", "NR8", "STN", "V1"], help: "how the equation is solved: Runge-Kutta, Newton-Raphson with 4 or 8 rounds, small neural nets, or the harsher first version" },
    { key: "oversampling", name: "Oversampling", min: 0, max: 3, def: 1, choices: ["1x", "2x", "4x", "8x"], help: "less aliasing for more work" },

    { key: "chewOn", name: "Chew", choices: ["Off", "On"], min: 0, max: 1, def: 0, help: "stretches of tape that the machine has chewed: dropouts and lost highs" },
    { key: "chewDepth", name: "Depth", min: 0, max: 1, def: 0, unit: "%", help: "how badly it is damaged" },
    { key: "chewFreq", name: "How often", min: 0, max: 1, def: 0, unit: "%", help: "0 is never, 100 % is always" },
    { key: "chewVar", name: "Variance", min: 0, max: 1, def: 0, unit: "%", help: "irregular lengths" },

    { key: "degradeOn", name: "Degrade", choices: ["Off", "On"], min: 0, max: 1, def: 0, help: "an old tape: noise, dull highs, an unsteady level" },
    { key: "degradeDepth", name: "Depth", min: 0, max: 1, def: 0, unit: "%", help: "more noise and less level" },
    { key: "degradeAmount", name: "Amount", min: 0, max: 1, def: 0, unit: "%", help: "more noise and fewer highs" },
    { key: "degradeVar", name: "Variance", min: 0, max: 1, def: 0, unit: "%", help: "how far level and highs wander" },
    { key: "degradeEnv", name: "Envelope", min: 0, max: 1, def: 0, unit: "%", help: "above 0 the noise follows the level of the sound" },
    { key: "degradeTenth", name: "0.1x", choices: ["Off", "On"], min: 0, max: 1, def: 0, help: "a tenth of the depth, for subtle settings" },

    { key: "wobbleOn", name: "Wow and flutter", choices: ["Off", "On"], min: 0, max: 1, def: 1, help: "the uneven speed of the machine; on, it delays the sound by 8 ms or more" },
    { key: "wowDepth", name: "Depth", min: 0, max: 1, def: 0, unit: "%", help: "slow bends of the pitch; below 10 % there are none" },
    { key: "wowRate", name: "Rate", min: 0, max: 3.5, def: 0.4565, unit: "Hz", curve: 2 },
    { key: "wowVar", name: "Variance", min: 0, max: 1, def: 0, unit: "%", help: "a random walk on top of the wave" },
    { key: "wowDrift", name: "Drift", min: 0, max: 1, def: 0, unit: "%", help: "a rate that keeps changing" },
    { key: "flutterDepth", name: "Depth", min: 0, max: 1, def: 0, unit: "%", help: "quick shivers of the pitch" },
    { key: "flutterRate", name: "Rate", min: 0.1, max: 100, def: 0.7943, unit: "Hz", curve: "log" },

    { key: "lossOn", name: "Loss", choices: ["Off", "On"], min: 0, max: 1, def: 1, help: "what the playback head misses" },
    { key: "speed", name: "Speed", min: 1, max: 50, def: 15, unit: "ips", curve: 1.8, help: "inches of tape a second: slower is duller, and moves the bump in the bass" },
    { key: "spacing", name: "Spacing", min: 0.1, max: 20, def: 0.1, unit: "µm", curve: 2, digits: 1, help: "between tape and head: farther loses highs" },
    { key: "thickness", name: "Thickness", min: 0.1, max: 50, def: 0.1, unit: "µm", curve: 2, digits: 1, help: "of the magnetic layer: thicker loses highs" },
    { key: "gap", name: "Gap", min: 1, max: 50, def: 1, unit: "µm", curve: 2, digits: 1, help: "of the playback head: wider loses highs and lowers the bump" },
    { key: "azimuth", name: "Azimuth", min: -75, max: 75, def: 0, unit: "deg", help: "a tilted head: one side lags behind the other" },

    { key: "mix", name: "Mix", min: 0, max: 1, def: 1, unit: "%" },
    { key: "outGain", name: "Output", min: -30, max: 30, def: 0, unit: "dB" },
  ],
};
