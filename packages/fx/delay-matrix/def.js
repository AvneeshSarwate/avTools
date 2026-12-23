export const DEF = {
  name: "delay-matrix",
  title: "Delay Matrix",
  credit: "after ChowMatrix, Jatin Chowdhury",
  license: "GPL-3.0-or-later",
  tempo: true,
  params: [
    { key: "dry", name: "Dry", min: -60, max: 12, def: -12, unit: "dB", labels: { "-60": "off" } },
    { key: "wet", name: "Wet", min: -60, max: 12, def: -12, unit: "dB", labels: { "-60": "off" } },
    { key: "comp", name: "Auto level", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "turns the wet sound down by the summed gain of all nodes, so that adding nodes does not make it louder" },
    { key: "type", name: "Delay type", min: 0, max: 8, def: 2, choices: ["Glitch", "Rough", "Smooth", "Ultra Smooth", "Liquid", "Super Liquid", "Lo-Fi", "Analog", "Alien"], help: "how the delay lines are read: from no interpolation at all to very smooth (each a little darker); the last three are bucket brigades, darker the longer they are" },
    { key: "sync", name: "Sync", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "delay times become note lengths at the tempo" },
    { key: "insanity", name: "Insanity", min: 0, max: 1, def: 0, unit: "%", help: "every node wanders off at random in delay and pan" },
    { key: "after", name: "Afterwards", min: 0, max: 1, def: 0, choices: ["Stay", "Return"], help: "with insanity back at zero, nodes stay where they got to, or return to where they are set" },
    { key: "clear", name: "Clear", min: 0, max: 1, def: 0, choices: ["Off", "On"], help: "silences all echoes" },
    { key: "time", name: "Time", min: 0.25, max: 4, def: 1, unit: "x", curve: "log", help: "all delay times" },
    { key: "feedback", name: "Feedback", min: 0, max: 2, def: 1, unit: "x", help: "the feedback of all nodes; frozen ones stay frozen" },
    { key: "highCut", name: "High cut", min: -6, max: 6, def: 0, unit: "oct", help: "moves every node's low-pass" },
    { key: "lowCut", name: "Low cut", min: 20, max: 2000, def: 20, unit: "Hz", curve: "log", help: "the lowest any node's high-pass may be" },
    { key: "pitch", name: "Pitch", min: -12, max: 12, def: 0, unit: "st", help: "added to the pitch shift of every node, so it adds up along a branch" },
    { key: "diffusion", name: "Diffusion", min: 0, max: 1, def: 0, unit: "%", help: "added to every node's" },
    { key: "drive", name: "Drive", min: 0, max: 1, def: 0, unit: "%", help: "added to every node's distortion" },
    { key: "modDepth", name: "Mod depth", min: 0, max: 2, def: 1, unit: "x", help: "all nodes' delay and pan modulation" },
    { key: "modRate", name: "Mod rate", min: 0.25, max: 4, def: 1, unit: "x", curve: "log" },
    { key: "width", name: "Width", min: 0, max: 2, def: 1, unit: "x", help: "how far from the middle the nodes are panned" },
  ],
};

/** The most nodes there can be, both sides together. */
export const MAX_NODES = 32;

/** What each node has; like DEF.params, but kept in the tree. */
export const NODE_PARAMS = [
  { key: "delay", name: "Delay", min: 0, max: 1500, def: 200, unit: "ms", curve: 2.907, help: "after the node (or input) before this one" },
  { key: "pan", name: "Pan", min: -1, max: 1, def: 0, unit: "%", help: "left to right; only of what is heard from this node, not of what it sends on" },
  { key: "feedback", name: "Feedback", min: 0, max: 0.99, def: 0, unit: "%", labels: { 0.99: "FREEZE" }, help: "all the way up, it holds what it has and lets nothing in" },
  { key: "gain", name: "Gain", min: -12, max: 12, def: 0, unit: "dB" },
  { key: "lpf", name: "High cut", min: 200, max: 20000, def: 20000, unit: "Hz", curve: "log", help: "low-pass in the loop: each repeat is darker" },
  { key: "hpf", name: "Low cut", min: 20, max: 2000, def: 20, unit: "Hz", curve: "log", help: "high-pass in the loop: each repeat is thinner" },
  { key: "pitch", name: "Pitch", min: -12, max: 12, def: 0, unit: "st", help: "in the loop: each repeat shifts again" },
  { key: "diffusion", name: "Diffusion", min: 0, max: 1, def: 0, unit: "%", help: "smears attacks" },
  { key: "distortion", name: "Drive", min: 0, max: 1, def: 0, unit: "%" },
  { key: "reverse", name: "Reverse", min: 0, max: 1000, def: 0, unit: "ms", labels: { 0: "off" }, help: "plays grains of this length backwards" },
  { key: "modRate", name: "Rate", min: 0, max: 5, def: 0, unit: "Hz", curve: 1.322, labels: { 0: "off" }, help: "of the modulation" },
  { key: "delayMod", name: "To delay", min: 0, max: 1, def: 0, unit: "%", help: "how far the modulation moves the delay time" },
  { key: "panMod", name: "To pan", min: -1, max: 1, def: 0, unit: "%", help: "how far the modulation moves the pan" },
];

/** Note lengths of a synced delay: the name, and quarter notes. */
export const RHYTHMS = [
  ["1/32", 0.125], ["1/32 D", 0.1875], ["1/16 T", 0.5 / 3], ["1/16", 0.25], ["1/16 D", 0.375], ["1/8 T", 1 / 3], ["1/8", 0.5], ["1/8 D", 0.75],
  ["1/4 T", 2 / 3], ["1/4", 1], ["1/4 D", 1.5], ["1/2 T", 4 / 3], ["1/2", 2], ["1/2 D", 3], ["1/1 T", 8 / 3], ["1/1", 4], ["1/1 D", 6], ["2/1 T", 16 / 3], ["2/1", 8],
];
/** Which of them a position (0 to 1) on the delay or rate knob means. */
export const rhythmAt = (unit) => Math.min(18, Math.floor(18 * unit ** 1.5 + 1e-6));

/**
 * The tree as a list, parents before children: { node, parent, index }, where
 * parent is 0 or 1 for the inputs and 2 + index for a node.
 *
 * data: { solo: id or null, left: [node], right: [node] }; a node: { id, any
 * of NODE_PARAMS that are not at their default, mute, lfoSync, holdDelay,
 * holdPan, children: [node] }.
 */
export function listNodes(data) {
  const list = [];
  const add = (node, parent) => {
    if (list.length >= MAX_NODES) return;
    const index = list.length;
    list.push({ node, parent, index });
    for (const child of node.children ?? []) add(child, 2 + index);
  };
  for (const node of data?.left ?? []) add(node, 0);
  for (const node of data?.right ?? []) add(node, 1);
  return list;
}

const BYTES = 64;

/** For the DSP: always the same size, so that it never has to allocate. */
export function encodeData(data) {
  const bytes = new Uint8Array(4 + BYTES * MAX_NODES);
  const view = new DataView(bytes.buffer);
  const list = listNodes(data);
  const solo = list.some(({ node }) => node.id === data.solo) ? data.solo : null;
  view.setUint32(0, list.length, true);
  for (const { node, parent, index } of list) {
    const at = 4 + BYTES * index;
    const muted = node.mute || (solo !== null && node.id !== solo);
    view.setUint32(at, node.id, true);
    view.setInt32(at + 4, parent, true);
    view.setUint32(at + 8, (muted ? 1 : 0) | (node.lfoSync ? 2 : 0) | (node.holdDelay ? 4 : 0) | (node.holdPan ? 8 : 0), true);
    NODE_PARAMS.forEach((p, k) => {
      const v = Number(node[p.key] ?? p.def);
      view.setFloat32(at + 12 + 4 * k, Number.isFinite(v) ? Math.min(p.max, Math.max(p.min, v)) : p.def, true);
    });
  }
  return bytes;
}

/** Five for each node: how far delay and pan have wandered, their modulation, the level. */
export const METERS = Array.from({ length: MAX_NODES }, (_, i) => ["driftDelay", "driftPan", "modDelay", "modPan", "level"].map((name) => `${name}${i}`)).flat();

// ChowMatrix's own, converted. The numbers of a preset's nodes are its own, so that
// going to another one starts afresh and does not bend the old echoes.
export const PRESETS = [
  {
    name: "Default", values: {},
    data: {
      solo: null,
      left: [{ id: 1 }],
      right: [{ id: 2 }],
    },
  },
  {
    name: "Rhythmic", values: { sync: 1 },
    data: {
      solo: null,
      left: [{ id: 101, children: [{ id: 102, distortion: 0.808, delay: 193.1, feedback: 0.8672, pan: -0.2399 }, { id: 103, delay: 886.4, hpf: 58.44, pan: 0.5933 }] }],
      right: [{ id: 104, delay: 650.8, pan: -0.4194 }, { id: 105, delay: 1364, feedback: 0.3168, pan: 0.5134 }],
    },
  },
  {
    name: "Chord", values: { dry: -60 },
    data: {
      solo: null,
      left: [{ id: 201, delay: 150, pan: -0.5 }, { id: 202, delay: 250, pan: 0.31, pitch: 9 }],
      right: [{ id: 203, diffusion: 0.404, feedback: 0.2099, pan: -0.416, pitch: 4 }, { id: 204, delay: 300, pan: 0.6, pitch: 12 }],
    },
  },
  {
    name: "Lush", values: {},
    data: {
      solo: null,
      left: [{ id: 301, delay: 300.1, gain: -4.992, pan: 0.0318, children: [{ id: 302, delay: 423.3, feedback: 0.3722, lpf: 8000, pan: -0.7385, children: [{ id: 303, delay: 260.4, feedback: 0.2336, gain: 0.768, hpf: 92.22, pan: 0.0557 }, { id: 304, delay: 532.2, pan: -0.7594 }] }, { id: 305, delay: 615.1, feedback: 0.59, lpf: 3862, pan: -0.1419, children: [{ id: 306, delay: 414.2, feedback: 0.5386, pan: 0.6283 }] }, { id: 307, delay: 1500, hpf: 60.13, pan: 0.5594 }] }],
      right: [{ id: 308, delay: 393.1, gain: -8.689, pan: -0.1067, children: [{ id: 309, delay: 642.5, pan: -0.1223 }, { id: 310, delay: 131.7, pan: 0.3222 }, { id: 311, delay: 443.8, feedback: 0.2455, pan: 0.907, children: [{ id: 312, distortion: 1, delay: 499.5, lpf: 7862, pan: 0.8656 }, { id: 313, delay: 221.6, pan: 0.1303 }] }, { id: 314, distortion: 0.256, delay: 501.8, feedback: 0.491, pan: -0.4434, children: [{ id: 315, delay: 367.3, feedback: 0.4475, pan: 0.4018 }, { id: 316, delay: 292.4, pan: -0.0858 }] }, { id: 317, delay: 809, pan: 0.231 }] }],
    },
  },
  {
    name: "Wobble", values: { dry: -60 },
    data: {
      solo: null,
      left: [{ id: 401, diffusion: 0.2, delayMod: 0.1, modRate: 2, panMod: 0.2, children: [{ id: 402, delay: 300, pan: -0.7151 }, { id: 403, delay: 400, feedback: 0.4079, pan: 0.01248 }, { id: 404, delay: 350, pan: 0.7048 }] }],
      right: [{ id: 405, delayMod: 0.2, modRate: 2, panMod: -0.3, children: [{ id: 406, delay: 380, pan: -0.36 }, { id: 407, delay: 270, pan: 0.36 }] }],
    },
  },
  {
    name: "Wonky", values: { dry: -60 },
    data: {
      solo: null,
      left: [{ id: 501, feedback: 0.3366, diffusion: 0.508, children: [{ id: 502, diffusion: 0.028, delay: 1045, pan: -0.4453 }] }],
      right: [{ id: 503, delay: 300, gain: 4.655, delayMod: 0.404, modRate: 0.503, children: [{ id: 504, delay: 529.4, pan: 0.4533 }] }],
    },
  },
  {
    name: "Crazy", values: { insanity: 0.8 },
    data: {
      solo: null,
      left: [{ id: 601, delay: 741.8, lpf: 2317, pan: -0.5496 }, { id: 602, delay: 1059, feedback: 0.293, hpf: 139.3, pan: 0.6314 }, { id: 603, delay: 497.9, pan: 0.02578, children: [{ id: 604, delay: 566.2, feedback: 0.6217, hpf: 190.2, pan: 0.002952 }, { id: 605, delay: 467.4, feedback: 0.2851, pan: -0.566 }, { id: 606, delay: 804.1, pan: 0.6081 }] }],
      right: [{ id: 607, delay: 250.1, feedback: 0.9702, gain: 4.655, hpf: 49.35, lpf: 5630, pan: -0.4732, children: [{ id: 608, delay: 638.6, pan: -0.1113 }, { id: 609, delay: 138.3, pan: 0.3319 }, { id: 610, distortion: 0.268, delay: 509.8, pan: -0.366 }] }, { id: 611, distortion: 0.588, delay: 894, pan: 0.6706, children: [{ id: 612, delay: 502.6, feedback: 0.3802, pan: 0.02312 }, { id: 613, delay: 594.4, pan: -0.6731 }, { id: 614, delay: 342.9, feedback: 0.3168, hpf: 82.34, pan: 0.6436 }] }],
    },
  },
];
