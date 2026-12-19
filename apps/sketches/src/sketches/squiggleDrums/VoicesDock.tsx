// The dock under the canvas (edit view): the guide new strokes use (shape,
// mode, size) and what its regions play.
//
//   drums mode    a row per region: its drum, note, velocity, audition
//   pitched mode  one drum for the whole squiggle (drum, velocity), then a
//                 row per region with its note
//
// The arrow at the left of a drum row opens that drum's per-hit parameters in
// the pane to the right (one at a time).
import { memo } from "react";
import { useSnapshot } from "valtio";
import { Button, Chooser, Field, NumberBox, Toggle } from "../../shared/controls/controls";
import { changedCount, paramsFor, paramValue, type DrumParam } from "./drumParams";
import { drums } from "./drums";
import {
  GUIDE_MODES, GUIDE_SHAPES, LXR_VOICES, noteName, PLAITS_VOICES, REGION_COLORS, shapeInfo, voiceLabel,
  type GuideMode, type GuideShape, type SketchDoc, type VoiceMap,
} from "./model";
import { startAudio } from "./player";
import { doc, history, ui } from "./store";

const VOICE_OPTIONS = [
  ...LXR_VOICES.map((name, voice) => ({ value: `lxr:${voice}:0`, label: `LXR ${name}` })),
  ...PLAITS_VOICES.flatMap((v, i) => [
    { value: `plaits:${v.engine}:0`, label: `Plaits ${v.label} 808`, divider: i === 0 },
    { value: `plaits:${v.engine}:1`, label: `Plaits ${v.label} 909` },
  ]),
];
const voiceValue = (map: VoiceMap) => `${map.engine}:${map.voice}:${map.engine === "plaits" && map.aux ? 1 : 0}`;
const parseVoice = (value: string): Partial<VoiceMap> => {
  const [engine, voice, aux] = value.split(":");
  return { engine: engine as VoiceMap["engine"], voice: Number(voice), aux: aux === "1" };
};

/** Where a drum lives in the document: a region's (drums mode) or a shape's pitched drum. */
type DrumRef = { shape: GuideShape; region: number } | { shape: GuideShape; pitched: true };

function drumIn(d: SketchDoc, ref: DrumRef): VoiceMap | undefined {
  return "pitched" in ref ? d.pitched[ref.shape]?.voice : d.mappings[ref.shape]?.[ref.region];
}

function editDrum(ref: DrumRef, label: string, change: (map: VoiceMap) => void, coalesce?: string) {
  history.commit(label, (d) => {
    const map = drumIn(d, ref);
    if (map) change(map);
  }, { coalesce });
}

const refKey = (ref: DrumRef) => ("pitched" in ref ? `${ref.shape}:pitched` : `${ref.shape}:${ref.region}`);

function audition(map: VoiceMap) {
  startAudio();
  drums.hit(map);
}

function Disclosure({ id }: { id: string }) {
  const open = useSnapshot(ui).expanded === id;
  return (
    <button type="button" className="disclosure-button" title={open ? "Hide this drum's parameters" : "Show this drum's parameters"}
      onClick={() => (ui.expanded = open ? null : id)}>{open ? "▾" : "▸"}</button>
  );
}

export const VoicesDock = memo(function VoicesDock() {
  const snap = useSnapshot(doc);
  const state = useSnapshot(ui);
  const shape = snap.guideShape;
  const mode = snap.guideMode;
  const info = shapeInfo(shape);

  // The open drum, if it belongs to the guide shown.
  let open: { ref: DrumRef; name: string; map: VoiceMap } | null = null;
  if (mode === "pitched" && state.expanded === "pitched") {
    open = { ref: { shape, pitched: true }, name: "Whole squiggle", map: snap.pitched[shape].voice as VoiceMap };
  } else if (mode === "drums" && state.expanded?.startsWith("region:")) {
    const region = Number(state.expanded.slice(7));
    if (region < info.regions.length) open = { ref: { shape, region }, name: info.regions[region], map: snap.mappings[shape][region] as VoiceMap };
  }

  return (
    <div className="voices-dock">
      <div className="voices-dock__list">
        <div className="row voices-dock__head">
          <span className="voices-dock__title">Guide</span>
          <Chooser value={shape} width={120} options={GUIDE_SHAPES.map((s) => ({ value: s.id, label: s.label }))}
            onChange={(value) => history.commit("guide shape", (d) => (d.guideShape = value as GuideShape))}
            title="The guide new strokes are drawn over" />
          <Chooser value={mode} width={190} options={GUIDE_MODES.map((m) => ({ value: m.id, label: m.label }))}
            onChange={(value) => history.commit("guide mode", (d) => (d.guideMode = value as GuideMode))}
            title="Each region its own drum, or one drum with each region a pitch" />
          <Field label="Size" title="Half-size of the guide new strokes are drawn over">
            <NumberBox value={snap.guideSize} min={40} max={450} step={1} unit="u" bar horizontal width={90}
              onChange={(size) => history.commit("guide size", (d) => (d.guideSize = size), { coalesce: "guide-size" })} />
          </Field>
        </div>
        {mode === "pitched" ? <PitchedRows shape={shape} /> : <DrumRows shape={shape} />}
      </div>
      <div className="voices-dock__params">
        {open
          ? <DrumParams key={refKey(open.ref)} drumRef={open.ref} name={open.name} map={open.map} />
          : <span className="hint">Open a drum with the arrow on its row to set the parameters it plays each hit with.</span>}
      </div>
    </div>
  );
});

function DrumRows({ shape }: { shape: GuideShape }) {
  const snap = useSnapshot(doc);
  const info = shapeInfo(shape);
  return (
    <>
      {info.regions.map((name, region) => {
        const map = snap.mappings[shape][region] as VoiceMap;
        const ref: DrumRef = { shape, region };
        const changed = changedCount(map);
        return (
          <div className="mapping__row" key={region}>
            <Disclosure id={`region:${region}`} />
            <span className="mapping__swatch" style={{ background: REGION_COLORS[region % REGION_COLORS.length] }} />
            <span className="mapping__name">{name}</span>
            <Chooser value={voiceValue(map)} width={170} options={VOICE_OPTIONS}
              onChange={(value) => editDrum(ref, "region voice", (m) => Object.assign(m, parseVoice(value)))} />
            <NumberBox value={map.key} min={24} max={96} step={1} width={44} title="Note (LXR: 60 is the voice's own pitch)"
              onChange={(key) => editDrum(ref, "region note", (m) => (m.key = key), `key:${shape}:${region}`)} />
            <NumberBox value={map.velocity} min={0.05} max={1} step={0.05} width={44} title="Velocity"
              onChange={(velocity) => editDrum(ref, "region velocity", (m) => (m.velocity = velocity), `vel:${shape}:${region}`)} />
            <Button icon="play" quiet title="Audition" onClick={() => audition(map)} />
            {changed ? <span className="dim" title="Parameters changed from the defaults">{changed} set</span> : null}
          </div>
        );
      })}
    </>
  );
}

function PitchedRows({ shape }: { shape: GuideShape }) {
  const snap = useSnapshot(doc);
  const info = shapeInfo(shape);
  const pitched = snap.pitched[shape];
  const voice = pitched.voice as VoiceMap;
  const ref: DrumRef = { shape, pitched: true };
  const changed = changedCount(voice);
  return (
    <>
      <div className="mapping__row">
        <Disclosure id="pitched" />
        <span className="mapping__name">Drum</span>
        <Chooser value={voiceValue(voice)} width={170} options={VOICE_OPTIONS}
          onChange={(value) => editDrum(ref, "pitched drum", (m) => Object.assign(m, parseVoice(value)))} />
        <NumberBox value={voice.velocity} min={0.05} max={1} step={0.05} width={44} title="Velocity"
          onChange={(velocity) => editDrum(ref, "pitched velocity", (m) => (m.velocity = velocity), `pvel:${shape}`)} />
        {changed ? <span className="dim" title="Parameters changed from the defaults">{changed} set</span> : null}
      </div>
      {info.regions.map((name, region) => {
        const key = pitched.keys[region];
        return (
          <div className="mapping__row is-pitch" key={region}>
            <span className="mapping__swatch" style={{ background: REGION_COLORS[region % REGION_COLORS.length] }} />
            <span className="mapping__name">{name}</span>
            <NumberBox value={key} min={24} max={108} step={1} width={52} title="Note (LXR: 60 is the voice's own pitch)"
              onChange={(next) => history.commit("region pitch", (d) => (d.pitched[shape].keys[region] = next), { coalesce: `pkey:${shape}:${region}` })} />
            <span className="mapping__note">{noteName(key)}</span>
            <Button icon="play" quiet title="Audition" onClick={() => audition({ ...voice, key })} />
          </div>
        );
      })}
    </>
  );
}

function DrumParams({ drumRef, name, map }: { drumRef: DrumRef; name: string; map: VoiceMap }) {
  const params = paramsFor(map);
  const sections: { name: string; params: DrumParam[] }[] = [];
  for (const param of params) {
    const last = sections[sections.length - 1];
    if (last && last.name === param.section) last.params.push(param);
    else sections.push({ name: param.section, params: [param] });
  }
  const color = "pitched" in drumRef ? null : REGION_COLORS[drumRef.region % REGION_COLORS.length];
  return (
    <>
      <div className="row voices-dock__params-head">
        {color ? <span className="mapping__swatch" style={{ background: color }} /> : null}
        <span className="voices-dock__title">{name} · {voiceLabel(map)}</span>
        <Button icon="play" quiet title="Audition" onClick={() => audition(map)} />
        <span className="spacer" />
        <Button label="Reset" quiet title="Every parameter back to its default (for this drum)"
          onClick={() => editDrum(drumRef, "reset drum parameters", (m) => delete m.params)} />
      </div>
      {sections.map((section) => (
        <div className="drum-params__section" key={section.name}>
          <div className="drum-params__heading">{section.name}</div>
          <div className="drum-params__grid">
            {section.params.map((param) => (
              <ParamControl key={param.id} param={param} value={paramValue(map, param)}
                changed={map.params?.[param.id] !== undefined && map.params[param.id] !== param.default}
                onChange={(value) => editDrum(drumRef, "drum parameter", (m) => (m.params = { ...m.params, [param.id]: value }), `param:${refKey(drumRef)}:${param.id}`)} />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

function ParamControl({ param, value, changed, onChange }: { param: DrumParam; value: number; changed: boolean; onChange: (value: number) => void }) {
  const title = `${param.name} (default ${param.labels?.[param.default - param.min] ?? param.default}; double-click the name to reset)`;
  const reset = () => onChange(param.default);
  if (param.kind === "toggle") {
    return (
      <div className="drum-param" title={title} onDoubleClick={reset}>
        <Toggle label={param.name} on={value >= 1} onChange={(on) => onChange(on ? 1 : 0)} className={changed ? "is-changed" : undefined} />
      </div>
    );
  }
  return (
    <div className="drum-param" title={title}>
      <span className="drum-param__label" onDoubleClick={reset}><span className={changed ? "is-changed" : undefined}>{param.name}</span></span>
      {param.kind === "enum" && param.labels
        ? <Chooser value={String(value)} width={120} onChange={(v) => onChange(Number(v))}
            options={param.labels.map((text, i) => ({ value: String(param.min + i), label: text }))} />
        : <NumberBox value={value} min={param.min} max={param.max} step={param.step} bar horizontal width={120} onChange={onChange} />}
    </div>
  );
}
