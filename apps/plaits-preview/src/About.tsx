// The info button: which projects the instruments and effects are made from.
// The effects' part comes from the build.json fx-kit writes for each; the
// instruments' is kept here (Circuit Synth's from packages/circuit-vco/CITATIONS.md).
import { useRef, useState } from "react";
import { EFFECTS } from "../../../packages/fx/catalog.js";
import lxrBuild from "../../../packages/lxr/lxr-build.json";
import plaitsBuild from "../../../packages/plaits/plaits-build.json";
import sixSinesBuild from "../../../packages/six-sines/six-sines-build.json";
import { Button } from "./ui/controls/controls";

interface Source {
  /** A GitHub repo ("owner/name"), or a page's full address with `label`. */
  repo: string;
  label?: string;
  commit?: string;
  /** The folders or files used in it. */
  paths?: string[];
  license?: string;
  /** What it is here. */
  role?: string;
}
interface Entry {
  name: string;
  note?: string;
  sources: Source[];
}
interface FxBuild {
  name: string;
  upstream: string;
  upstreamCommit: string;
  basedOn: string[];
  libs: { upstream: string; upstreamCommit: string }[];
  license: string;
}

const AVTOOLS = "AvneeshSarwate/avTools";
const FX_KIT = "AvneeshSarwate/fx-kit";
const [lxrFirmware, lxrFirmwareCommit] = lxrBuild.firmware.replace("https://github.com/", "").split("@");

const SYNTH_SOURCES: Entry[] = [
  {
    name: "Plaits",
    sources: [
      { repo: "pichenettes/eurorack", paths: ["plaits"], license: "MIT", role: "Mutable Instruments' firmware" },
      { repo: "pichenettes/stmlib", license: "MIT", role: "its library" },
      { repo: "AvneeshSarwate/eurorack", commit: plaitsBuild.sourceId, paths: ["plaits/browser"], role: "browser port" },
    ],
  },
  {
    name: "LXR Drums",
    sources: [
      { repo: lxrFirmware, commit: lxrFirmwareCommit, paths: ["Core/Src/Soundengine"], license: "GPL-3.0", role: "Erica Synths' LXR-02 firmware" },
      { repo: "biontz/maquina", paths: ["drum02"], license: "GPL-3.0", role: "plugin port it builds on" },
      { repo: "AvneeshSarwate/maquina", commit: lxrBuild.sourceId, paths: ["drum02/browser"], role: "browser port" },
    ],
  },
  {
    name: "Six Sines",
    sources: [
      { repo: "baconpaul/six-sines", paths: ["src"], license: "MIT", role: "the synth" },
      { repo: "AvneeshSarwate/six-sines", commit: sixSinesBuild.sourceId, paths: ["src/headless", "web", "browser-ui"], role: "browser port" },
      ...["sst-basic-blocks", "sst-filters", "sst-voicemanager", "sst-cpputils", "sst-plugininfra", "tuning-library", "pffft"]
        .map((name) => ({ repo: `surge-synthesizer/${name}`, role: "library" })),
      { repo: "simd-everywhere/simde", role: "library" },
      { repo: "libsndfile/libsamplerate", role: "library" },
      { repo: "ODDSound/MTS-ESP", role: "library" },
      { repo: "fmtlib/fmt", role: "library" },
    ],
  },
  {
    name: "Circuit Synth",
    note: "Written for this project, laid out after Ableton's Analog. Its oscillators and filters are modelled on or ported from the sources below.",
    sources: [
      { repo: AVTOOLS, paths: ["packages/circuit-synth", "packages/circuit-synth-web"], role: "engine and editor" },
      { repo: AVTOOLS, paths: ["packages/circuit-vco"], role: "oscillators and filters" },
      { repo: AVTOOLS, paths: ["packages/circuit-vco/CITATIONS.md"], role: "every source in full, papers included" },
    ],
  },
];

const OSCILLATORS: Entry[] = [
  {
    name: "Minimoog",
    sources: [
      { repo: "tfraudet/mini-moop", paths: ["tools/spice"], license: "MIT", role: "circuit files" },
      { repo: "https://archive.org/details/moog_Moog_Minimoog_Service_Manual", label: "Minimoog Service Manual", role: "schematic" },
    ],
  },
  {
    name: "Juno",
    sources: [
      { repo: "https://el34world.com/charts/Schematics/files/Roland/Roland_juno_6_schematic.pdf", label: "Roland JU-6 Service Notes", role: "schematic" },
      { repo: "https://blog.thea.codes/the-design-of-the-juno-dco/", label: "Thea Flowers, The Design of the Roland Juno oscillators", license: "CC BY-SA 4.0" },
    ],
  },
  {
    name: "TB-303",
    sources: [
      { repo: "cozycactus/x0xb0x-hardware", paths: ["kicad-working/validation/vcf-simulation"], role: "circuit of Adafruit's x0xb0x, a TB-303 clone" },
      { repo: "https://el34world.com/charts/Schematics/files/Roland/Roland_tb303.pdf", label: "Roland TB-303 schematic", role: "cross-check" },
    ],
  },
  {
    name: "Wavefolder",
    sources: [
      { repo: "https://www.dafx17.eca.ed.ac.uk/papers/DAFx17_paper_82.pdf", label: "Esqueda et al., Virtual Analog Buchla 259 Wavefolder", role: "paper" },
    ],
  },
  {
    name: "MSK 013",
    sources: [
      { repo: "https://files.northcoastsynthesis.com/msk-013.zip", label: "North Coast Synthesis MSK 013 design files", license: "GPL-3.0", role: "circuit files (zip)" },
    ],
  },
];

const FILTERS: Entry[] = [
  { name: "Ladder", sources: [{ repo: "ddiakopoulos/MoogLadders", paths: ["src/ImprovedModel.h"], license: "ISC", role: "ported" }] },
  {
    name: "Diode ladder",
    sources: [{ repo: "RobinSchmidt/Open303", paths: ["Source/DSPCode/rosic_TeeBeeFilter.h", "Source/DSPCode/rosic_OnePoleFilter.h"], license: "MIT", role: "ported" }],
  },
  { name: "Korg 35", sources: [{ repo: "grame-cncm/faustlibraries", paths: ["vaeffects.lib"], license: "STK-4.3", role: "linear structure" }] },
  { name: "OTA cascade", note: "Our own design.", sources: [{ repo: AVTOOLS, paths: ["packages/circuit-vco/src/filter/ota.rs"] }] },
  {
    name: "State variable",
    sources: [{ repo: "https://cytomic.com/technical-papers/", label: "Andrew Simper (Cytomic), technical papers", role: "linear filter" }],
  },
  {
    name: "Juno",
    sources: [{ repo: "kayrockscreenprinting/ultramaster_kr106", paths: ["Source/DSP/KR106VCF.h"], license: "GPL-3.0", role: "ported" }],
  },
];

const repoOf = (url: string) => url.replace("https://github.com/", "");
const fxBuilds = Object.values(
  import.meta.glob<FxBuild>("../../../packages/fx/*/build.json", { eager: true, import: "default" }),
);
/** In the order of the + menu. */
const EFFECT_SOURCES: Entry[] = EFFECTS.flatMap(({ kind, title }) => {
  const build = fxBuilds.find(({ name }) => name === kind);
  if (!build) return [];
  return [{
    name: title,
    sources: [
      { repo: repoOf(build.upstream), commit: build.upstreamCommit, paths: build.basedOn, license: build.license },
      ...build.libs.map((lib) => ({ repo: repoOf(lib.upstream), commit: lib.upstreamCommit, role: "library" })),
    ],
  }];
});

function Link({ href, children }: { href: string; children: string }) {
  return <a href={href} target="_blank" rel="noreferrer">{children}</a>;
}

function SourceLine({ source: { repo, label, commit, paths, license, role } }: { source: Source }) {
  const url = label ? repo : `https://github.com/${repo}`;
  return (
    <li>
      <Link href={url}>{label ?? repo}</Link>
      {commit ? <> @ <Link href={`${url}/tree/${commit}`}>{commit.slice(0, 7)}</Link></> : null}
      {paths?.map((path) => (
        <span key={path} className="about__path"><Link href={`${url}/tree/${commit ?? "HEAD"}/${path}`}>{path}</Link></span>
      ))}
      <span className="about__note">{[role, license].filter(Boolean).join(" · ")}</span>
    </li>
  );
}

function Entries({ entries }: { entries: Entry[] }) {
  return (
    <dl>
      {entries.map(({ name, note, sources }) => (
        <div key={name} className="about__entry">
          <dt>{name}</dt>
          <dd>
            {note ? <p>{note}</p> : null}
            <ul>{sources.map((source, i) => <SourceLine key={i} source={source} />)}</ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function About() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon="info" quiet title="about: the projects these instruments and effects are made from"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }} />
      <dialog ref={dialog} className="about" aria-labelledby="about-title" onClose={() => setOpen(false)}
        // The dialog's box is all content, so a press on the dialog itself is outside it.
        onPointerDown={(event) => event.target === dialog.current && dialog.current.close()}>
        {open ? (
          <div className="about__body">
            <header>
              <h2 id="about-title">What this is made from</h2>
              <Button icon="close" quiet title="close (Esc)" onClick={() => dialog.current?.close()} />
            </header>
            <p>
              This app is <Link href={`https://github.com/${AVTOOLS}/tree/HEAD/apps/plaits-preview`}>{`${AVTOOLS}/apps/plaits-preview`}</Link>. Below are the
              sources for the DSP for all of the synths and effects in this app.
            </p>
            <h3>Instruments</h3>
            <Entries entries={SYNTH_SOURCES} />
            <h3>Circuit Synth's oscillators</h3>
            <Entries entries={OSCILLATORS} />
            <h3>Circuit Synth's filters</h3>
            <Entries entries={FILTERS} />
            <h3>Effects</h3>
            <p>Ported to the browser in <Link href={`https://github.com/${FX_KIT}`}>{FX_KIT}</Link>, from these projects at these commits.</p>
            <Entries entries={EFFECT_SOURCES} />
          </div>
        ) : null}
      </dialog>
    </>
  );
}
