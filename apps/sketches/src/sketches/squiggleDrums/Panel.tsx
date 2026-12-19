// The edit view's properties panel: the selection (and the kink lab's loop),
// a plot of the turning the detector sees, every tunable parameter, and the
// guide shape with its region → drum voice mapping.
import { memo, useEffect, useRef } from "react";
import { useSnapshot } from "valtio";
import { Button, Chooser, Field, NumberBox, Toggle } from "../../shared/controls/controls";
import { onRender } from "../../shared/frameLoop";
import { drums } from "./drums";
import { live } from "./flow";
import { kinksOf, phraseOf } from "./kinks";
import { loopsOf, squigglePhrase } from "./loops";
import {
  defaultKinkParams, defaultLineParams, defaultTimingParams, GUIDE_SHAPES, LXR_VOICES, PLAITS_VOICES, REGION_COLORS, shapeInfo,
  type GuideShape, type KinkParams, type LineParams, type SketchDoc, type TimingParams, type VoiceMap,
} from "./model";
import { playLine, playSquiggle, setLabLoop, startAudio } from "./player";
import { deleteSelected, doc, findSquiggle, history, setParam, ui } from "./store";
import type { Fine } from "./stroke";
import { fineOf } from "./stroke";

const W = 150;

export const Panel = memo(function Panel() {
  return (
    <div className="panel">
      <SelectionSection />
      <TurnPlot />
      <KinkSection />
      <TimingSection />
      <GuideSection />
      <LineSection />
      <DisplaySection />
    </div>
  );
});

// ------------------------------------------------------------ selection

function SelectionSection() {
  const state = useSnapshot(ui);
  const snap = useSnapshot(doc);
  const selected = state.selected;
  const reviewing = state.flow.step === "review" || state.flow.step === "drawing";
  const squiggle = selected?.kind === "squiggle" ? snap.squiggles.find((s) => s.id === selected.id) : undefined;
  const line = selected?.kind === "line" ? snap.lines.find((l) => l.id === selected.id) : undefined;

  const loopToggle = (
    <Toggle label="Loop" on={state.loopSelected} tone="play" onChange={(on) => {
      ui.loopSelected = on;
      setLabLoop(on);
    }} title="Loop this phrase; each pass re-reads it, so parameter changes are heard on the next pass" />
  );

  if (reviewing) {
    return (
      <section className="panel__section">
        <header>New stroke <span className="dim">{state.flow.step === "review" ? "review: Redo or Done" : "draw one stroke"}</span></header>
        <div className="row">{loopToggle}<LivePhraseInfo /></div>
      </section>
    );
  }
  if (squiggle) {
    const phrase = squigglePhrase(squiggle as SketchDoc["squiggles"][number], doc);
    return (
      <section className="panel__section">
        <header>Squiggle <span className="dim">{phrase.hits.length} hits · {phrase.length.toFixed(2)} beats</span></header>
        <div className="row">
          {loopToggle}
          <Button label="Play once" tone="play" onClick={() => playSquiggle(squiggle.id)} />
          <Button label="Delete" tone="rec" onClick={deleteSelected} title="Delete (⌫)" />
        </div>
        <div className="row" style={{ marginTop: 8 }}>
          <Field label="Its guide" title="The guide shape this squiggle's kinks are read against (try others on a drawn squiggle)">
            <Chooser value={squiggle.shape} width={140} options={GUIDE_SHAPES.map((s) => ({ value: s.id, label: s.label }))}
              onChange={(shape) => history.commit("squiggle guide", (d) => {
                const s = d.squiggles.find((q) => q.id === squiggle.id);
                if (s) s.shape = shape as GuideShape;
              })} />
          </Field>
          <Field label="Size">
            <NumberBox value={squiggle.size} min={40} max={450} step={1} unit="u" bar horizontal width={110}
              onChange={(size) => history.commit("squiggle guide size", (d) => {
                const s = d.squiggles.find((q) => q.id === squiggle.id);
                if (s) s.size = size;
              }, { coalesce: `size:${squiggle.id}` })} />
          </Field>
        </div>
      </section>
    );
  }
  if (line) {
    const loops = loopsOf(line.points as number[], doc);
    const rests = loops.filter((l) => !l.squiggles.length).length;
    return (
      <section className="panel__section">
        <header>Play line <span className="dim">{loops.length} loops · {rests} rests</span></header>
        <div className="row">
          <Button label="Play / stop" tone="play" onClick={() => playLine(line.id)} title="Loop this line, or stop it" />
          <Button label="Delete" tone="rec" onClick={deleteSelected} title="Delete (⌫)" />
        </div>
      </section>
    );
  }
  return (
    <section className="panel__section">
      <header>Selection</header>
      <div className="row">
        <span className="hint">Select a squiggle (select tool) to see its kinks and loop it, or add a stroke.</span>
        {loopToggle}
      </div>
    </section>
  );
}

/** Hits and length of the stroke under review (re-rendered on parameter changes; the stroke itself is fixed in review). */
function LivePhraseInfo() {
  useSnapshot(doc);
  useSnapshot(ui).flow;
  if (!live.stroke) return <span className="dim">—</span>;
  const fine = live.stroke.fine();
  const { kinks } = kinksOf(fine, doc.kink);
  const phrase = phraseOf(fine, kinks, doc.guideShape, doc.guideSize, doc.timing);
  return <span className="dim">{phrase.hits.length} hits · {phrase.length.toFixed(2)} beats</span>;
}

// ------------------------------------------------------------ turning plot

/** The fine samples the plot shows: the stroke under review, else the selected squiggle. */
function plotted(): Fine | null {
  if (live.stroke && ui.flow.step !== "idle") return live.stroke.fine();
  const selected = ui.selected;
  const squiggle = selected?.kind === "squiggle" ? findSquiggle(selected.id) : undefined;
  return squiggle ? fineOf(squiggle.points) : null;
}

/**
 * Windowed turn (the detector's W) along the stroke's arc length, with the
 * threshold as a dashed line and the detected kinks as dots.
 */
function TurnPlot() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext("2d")!;
    return onRender(() => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
      if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#151517";
      g.fillRect(0, 0, w, h);
      const fine = plotted();
      const threshold = doc.kink.thresholdDeg;
      const top = Math.max(360, threshold * 1.3);
      const yOf = (deg: number) => h - 4 - (Math.min(deg, top) / top) * (h - 8);
      g.strokeStyle = "rgba(255, 204, 0, 0.7)";
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(0, yOf(threshold));
      g.lineTo(w, yOf(threshold));
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = "#777";
      g.font = "10px ui-sans-serif, system-ui";
      g.fillText(`${Math.round(top)}°`, 4, 12);
      if (!fine || fine.n < 2) {
        g.fillText("select a squiggle or draw a stroke", 4, h - 8);
        return;
      }
      const { profile, kinks } = kinksOf(fine, doc.kink);
      const xOf = (s: number) => (s / Math.max(1, fine.length)) * w;
      g.strokeStyle = "#cfcfcf";
      g.lineWidth = 1;
      g.beginPath();
      for (let i = 0; i < fine.n; i++) g.lineTo(xOf(fine.s[i]), yOf(profile[i]));
      g.stroke();
      g.fillStyle = "#ff6b3d";
      for (const kink of kinks) {
        g.beginPath();
        g.arc(xOf(kink.s), yOf(kink.turnDeg), 3.5, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "#777";
      g.fillText(`${Math.round(fine.length)} u · ${kinks.length} kinks`, w - 110, 12);
    });
  }, []);
  return (
    <section className="panel__section">
      <header>Turning <span className="dim">windowed turn along the stroke; dashed: threshold</span></header>
      <canvas ref={ref} className="turn-plot" />
    </section>
  );
}

// ------------------------------------------------------------ parameters

function ResetButton({ onClick }: { onClick: () => void }) {
  return <Button label="Reset" quiet onClick={onClick} title="Back to the defaults" />;
}

function KinkSection() {
  const k = useSnapshot(doc).kink;
  const set = <K extends keyof KinkParams>(key: K) => (value: KinkParams[K]) => setParam("kink", key, value);
  return (
    <section className="panel__section">
      <header>Kink detection<span className="spacer" /><ResetButton onClick={() => history.commit("reset kink params", (d) => (d.kink = defaultKinkParams()))} /></header>
      <div className="stack params">
        <Field label="Smoothing" title="Heading is measured across this much arc length: more ignores jitter, less catches small tight turns">
          <NumberBox value={k.smoothPx} min={2} max={60} step={1} unit="u" bar horizontal width={W} onChange={set("smoothPx")} />
        </Field>
        <Field label="Window" title="Turning is summed over this much arc length: a kink is this much turning within this distance">
          <NumberBox value={k.windowPx} min={4} max={200} step={1} unit="u" bar horizontal width={W} onChange={set("windowPx")} />
        </Field>
        <Field label="Threshold" title="How much turning (degrees) within the window makes a kink">
          <NumberBox value={k.thresholdDeg} min={10} max={360} step={1} unit="°" bar horizontal width={W} onChange={set("thresholdDeg")} />
        </Field>
        <Field label="Min spacing" title="Kinks closer than this keep only the stronger">
          <NumberBox value={k.minSpacingPx} min={0} max={200} step={1} unit="u" bar horizontal width={W} onChange={set("minSpacingPx")} />
        </Field>
        <Field label="End trim" title="Ignore this much at each end (pen-down and lift hooks)">
          <NumberBox value={k.endTrimPx} min={0} max={80} step={1} unit="u" bar horizontal width={W} onChange={set("endTrimPx")} />
        </Field>
        <Toggle label="Signed turn" on={k.signed} onChange={set("signed")}
          title="On: left and right bends cancel in the window (a hairpin or loop counts, a fast wiggle doesn't). Off: every bend adds up." />
      </div>
    </section>
  );
}

function TimingSection() {
  const t = useSnapshot(doc).timing;
  const set = <K extends keyof TimingParams>(key: K) => (value: TimingParams[K]) => setParam("timing", key, value);
  return (
    <section className="panel__section">
      <header>Timing<span className="spacer" /><ResetButton onClick={() => history.commit("reset timing", (d) => (d.timing = defaultTimingParams()))} /></header>
      <div className="stack params">
        <Field label="Tempo">
          <NumberBox value={t.bpm} min={40} max={240} step={1} unit="bpm" bar horizontal width={W} onChange={set("bpm")} />
        </Field>
        <Field label="Length / beat" title="Arc length between kinks that makes one beat">
          <NumberBox value={t.pxPerBeat} min={20} max={800} step={1} unit="u" bar horizontal width={W} onChange={set("pxPerBeat")} />
        </Field>
        <Field label="Quantize" title="Round hit times to this grid">
          <Chooser value={String(t.quantize)} width={W} onChange={(v) => set("quantize")(Number(v))} options={[
            { value: "0", label: "off" }, { value: "1", label: "1/4 (beat)" }, { value: "2", label: "1/8" },
            { value: "3", label: "1/8 triplet" }, { value: "4", label: "1/16" }, { value: "8", label: "1/32" },
          ]} />
        </Field>
        <div className="row">
          <Toggle label="From first kink" on={t.fromFirstKink} onChange={set("fromFirstKink")}
            title="On: the phrase starts at the first kink (the lead-in is dropped). Off: it starts at the stroke's start." />
          <Toggle label="Pressure → velocity" on={t.pressureVelocity} onChange={set("pressureVelocity")}
            title="Hit velocity follows pen pressure at the kink (a mouse is always 0.5)" />
        </div>
      </div>
    </section>
  );
}

function LineSection() {
  const l = useSnapshot(doc).line;
  const set = <K extends keyof LineParams>(key: K) => (value: LineParams[K]) => setParam("line", key, value);
  return (
    <section className="panel__section">
      <header>Play lines<span className="spacer" /><ResetButton onClick={() => history.commit("reset line params", (d) => (d.line = defaultLineParams()))} /></header>
      <div className="stack params">
        <Field label="Close within" title="A line coming back this near an earlier point closes a loop">
          <NumberBox value={l.closeTolPx} min={2} max={80} step={1} unit="u" bar horizontal width={W} onChange={set("closeTolPx")} />
        </Field>
        <Field label="Min loop" title="Loops with less arc length than this are ignored">
          <NumberBox value={l.minLoopPx} min={20} max={1000} step={5} unit="u" bar horizontal width={W} onChange={set("minLoopPx")} />
        </Field>
        <Field label="Enclosed at" title="A squiggle is in a loop when this fraction of it is inside">
          <NumberBox value={l.enclose} min={0.05} max={1} step={0.05} bar horizontal width={W} onChange={set("enclose")} />
        </Field>
        <Field label="Rest length / beat" title="An empty loop rests for its arc length divided by this">
          <NumberBox value={l.restPxPerBeat} min={50} max={2000} step={10} unit="u" bar horizontal width={W} onChange={set("restPxPerBeat")} />
        </Field>
        <Field label="Travel speed" title="How fast the dot moves between loops (silent)">
          <NumberBox value={l.travelPxPerSec} min={50} max={5000} step={10} unit="u/s" bar horizontal width={W} onChange={set("travelPxPerSec")} />
        </Field>
      </div>
    </section>
  );
}

function DisplaySection() {
  const state = useSnapshot(ui);
  return (
    <section className="panel__section">
      <header>Display</header>
      <div className="row">
        <Toggle label="All kinks" on={state.showKinks} onChange={(on) => (ui.showKinks = on)} title="Kink dots on every squiggle (also in the presentation)" />
        <Toggle label="All guides" on={state.showGuides} onChange={(on) => (ui.showGuides = on)} title="Every squiggle's guide (also in the presentation)" />
      </div>
    </section>
  );
}

// ------------------------------------------------------------ guide and voices

const VOICE_OPTIONS = [
  ...LXR_VOICES.map((name, voice) => ({ value: `lxr:${voice}:0`, label: `LXR ${name}` })),
  ...PLAITS_VOICES.flatMap((v, i) => [
    { value: `plaits:${v.engine}:0`, label: `Plaits ${v.label} 808`, divider: i === 0 },
    { value: `plaits:${v.engine}:1`, label: `Plaits ${v.label} 909` },
  ]),
];
const voiceValue = (map: VoiceMap) => `${map.engine}:${map.voice}:${map.engine === "plaits" && map.aux ? 1 : 0}`;

function setMapping(shape: GuideShape, region: number, patch: Partial<VoiceMap>, label: string, coalesce?: string) {
  history.commit(label, (d) => {
    const map = d.mappings[shape][region];
    if (map) d.mappings[shape][region] = { ...map, ...patch };
  }, { coalesce });
}

function GuideSection() {
  const snap = useSnapshot(doc);
  const shape = snap.guideShape;
  const info = shapeInfo(shape);
  const maps = snap.mappings[shape];
  return (
    <section className="panel__section">
      <header>Guide <span className="dim">for new strokes, and its voices</span></header>
      <div className="row">
        <Field label="Shape">
          <Chooser value={shape} width={140} options={GUIDE_SHAPES.map((s) => ({ value: s.id, label: s.label }))}
            onChange={(value) => history.commit("guide shape", (d) => (d.guideShape = value as GuideShape))} />
        </Field>
        <Field label="Size" title="Half-size of the guide new strokes are drawn over">
          <NumberBox value={snap.guideSize} min={40} max={450} step={1} unit="u" bar horizontal width={110}
            onChange={(size) => history.commit("guide size", (d) => (d.guideSize = size), { coalesce: "guide-size" })} />
        </Field>
      </div>
      <div className="mapping">
        {info.regions.map((name, region) => {
          const map = maps[region] as VoiceMap;
          return (
            <div className="mapping__row" key={region}>
              <span className="mapping__swatch" style={{ background: REGION_COLORS[region % REGION_COLORS.length] }} />
              <span className="mapping__name">{name}</span>
              <Chooser value={voiceValue(map)} width={170} options={VOICE_OPTIONS} onChange={(value) => {
                const [engine, voice, aux] = value.split(":");
                setMapping(shape, region, { engine: engine as VoiceMap["engine"], voice: Number(voice), aux: aux === "1" }, "region voice");
              }} />
              <NumberBox value={map.key} min={24} max={96} step={1} width={44} title="Note (LXR: 60 is the voice's own pitch)"
                onChange={(key) => setMapping(shape, region, { key }, "region note", `key:${shape}:${region}`)} />
              <NumberBox value={map.velocity} min={0.05} max={1} step={0.05} width={44} title="Velocity"
                onChange={(velocity) => setMapping(shape, region, { velocity }, "region velocity", `vel:${shape}:${region}`)} />
              <Button icon="play" quiet title="Audition" onClick={() => {
                startAudio();
                drums.hit(map);
              }} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
