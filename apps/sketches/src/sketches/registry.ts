// The sketches in this app. Each one is a page at <slug>/index.html (the Vite
// build picks up every such folder) and gets a link on the landing page.
export interface SketchEntry {
  slug: string;
  title: string;
  description: string;
  /**
   * A sketch that is its own Vite project (apps/sketches/<slug>/ with its own
   * package.json): in a deployed build it sits at <slug>/ like the others; in
   * dev it runs on its own server, at this address.
   */
  devHref?: string;
}

export const SKETCHES: SketchEntry[] = [
  {
    slug: "slice-melody",
    title: "slice · melody",
    description: "Touches slice a two-octave C major line and play the slices in a queue or together, on Six Sines; waiting touches drone or repeat, double taps leave loops. Its own Vite project (npm run dev in slice-melody/, port 5193).",
    devHref: "http://localhost:5193/",
  },
  {
    slug: "split-sweep",
    title: "split · sweep",
    description: "A 16:9 canvas cut into regions; each drones a Six Sines voice and sweeps between two colours and two notes.",
  },
  {
    slug: "squiggle-drums",
    title: "squiggle · drums",
    description: "Draw a squiggle over a split-regions guide: each tight kink is a hit on its region's drum (LXR or Plaits), the line between kinks is the time between hits. Play lines that loop around squiggles sequence them.",
  },
  {
    slug: "pointer-pressure",
    title: "pointer · pressure",
    description: "Shows the pressure, tilt, twist and contact size a pen, finger or mouse reports, and inks smooth pressure-width spline strokes (three.js ink, p5.js readout).",
  },
];
