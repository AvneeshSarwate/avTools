# Delay Matrix

ChowMatrix (Jatin Chowdhury, version 1.3.0) in the browser: a tree of delay
lines that grows from the left and the right input. Each node delays what the
node before it gives, with its own pan, feedback, filters, pitch shift,
diffusion, distortion, reversed grains and modulation; "insanity" makes them
all wander. GPL-3.0-or-later: ChowMatrix itself is BSD-3-Clause (NOTICE), but
it uses chowdsp_utils' delay lines and JUCE (both GPL-3) and Alexander Voigt's
Polylogarithm (LGPL-3).

The picture shows when each node is first heard (left to right) and its pan (up
is left), in a lane for each input; the rings are its repeats. Drag a node, or
pull a new one out of the +. The tree is the patch's `data` (see `listNodes` in
def.js), at most 32 nodes; the "All nodes" knobs and the rest are ordinary
parameters, which a host can automate.

## Different from the original

- At most 32 nodes. A node holds 4.25 s (264000 samples at most, 2.75 s at
  96 kHz); a synced delay that is longer goes to half its time.
- Insanity does not change the patch: it moves nodes away from where they are
  set, and "Keep" writes that into the patch. "Return" is for all nodes, where
  the original can say it for each.
- New: the "All nodes" knobs, mute, clear. Left out: host parameter mapping,
  A/B states, colours, locks of single settings against randomising.
- Transport start does not restart the modulation.
- The distortion computes tanh's antiderivatives instead of reading three
  tables of 22 MB, and does not break above the tables' ends.

Fixed:

- Liquid and Super Liquid read the fraction of a delay backwards, so that a
  moving delay jumped by up to two samples at each whole one; they also came 7
  and 15 samples late.
- The second reverse grain ran into the write pointer at half its height: a
  click in every grain.
- Pitch shift coming on jumped to full after one block; now it fades in.
- Clicks when nodes come or go, when filters, reverse length or delay type
  change, and when distortion switches in.
- Alien read memory it had not set.

Kept: the bucket brigades' output filter has no memory, as in chowdsp_utils.

The presets are the original's.

Build: `node tools/build.mjs delay-matrix`.
