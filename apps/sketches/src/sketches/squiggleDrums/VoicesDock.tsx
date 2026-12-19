// The dock under the canvas (edit view): the guide shape new strokes use and,
// per region of that shape, its drum (voice, note, velocity, audition). The
// arrow at the left of a row opens that drum's per-hit parameters in the pane
// to the right (one region at a time).
import { memo } from "react";
import { useSnapshot } from "valtio";
import { Button, Chooser, Field, NumberBox, Toggle } from "../../shared/controls/controls";
import { changedCount, paramsFor, paramValue, type DrumParam } from "./drumParams";
import { drums } from "./drums";
import { GUIDE_SHAPES, LXR_VOICES, PLAITS_VOICES, REGION_COLORS, shapeInfo, voiceLabel, type GuideShape, type VoiceMap } from "./model";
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

function setMapping(shape: GuideShape, region: number, patch: Partial<VoiceMap>, label: string, coalesce?: string) {
  history.commit(label, (d) => {
    const map = d.mappings[shape][region];
    if (map) d.mappings[shape][region] = { ...map, ...patch };
  }, { coalesce });
}

function setDrumParam(shape: GuideShape, region: number, id: number, value: number) {
  history.commit("drum parameter", (d) => {
    const map = d.mappings[shape][region];
    if (map) map.params = { ...map.params, [id]: value };
  }, { coalesce: `param:${shape}:${region}:${id}` });
}

function audition(map: VoiceMap) {
  startAudio();
  drums.hit(map);
}

export const VoicesDock = memo(function VoicesDock() {
  const snap = useSnapshot(doc);
  const state = useSnapshot(ui);
  const shape = snap.guideShape;
  const info = shapeInfo(shape);
  const maps = snap.mappings[shape] as VoiceMap[];
  const open = state.expandedRegion !== null && state.expandedRegion < info.regions.length ? state.expandedRegion : null;
  return (
    <div className="voices-dock">
      <div className="voices-dock__list">
        <div className="row voices-dock__head">
          <span className="voices-dock__title">Guide</span>
          <Chooser value={shape} width={130} options={GUIDE_SHAPES.map((s) => ({ value: s.id, label: s.label }))}
            onChange={(value) => history.commit("guide shape", (d) => (d.guideShape = value as GuideShape))}
            title="The guide new strokes are drawn over" />
          <Field label="Size" title="Half-size of the guide new strokes are drawn over">
            <NumberBox value={snap.guideSize} min={40} max={450} step={1} unit="u" bar horizontal width={100}
              onChange={(size) => history.commit("guide size", (d) => (d.guideSize = size), { coalesce: "guide-size" })} />
          </Field>
        </div>
        {info.regions.map((name, region) => {
          const map = maps[region];
          const changed = changedCount(map);
          const isOpen = open === region;
          return (
            <div className={`mapping__row${isOpen ? " is-open" : ""}`} key={region}>
              <button type="button" className="disclosure-button" title={isOpen ? "Hide this drum's parameters" : "Show this drum's parameters"}
                onClick={() => (ui.expandedRegion = isOpen ? null : region)}>{isOpen ? "▾" : "▸"}</button>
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
              <Button icon="play" quiet title="Audition" onClick={() => audition(map)} />
              {changed ? <span className="dim" title="Parameters changed from the defaults">{changed} set</span> : null}
            </div>
          );
        })}
      </div>
      <div className="voices-dock__params">
        {open === null
          ? <span className="hint">Open a drum with the arrow on its row to set the parameters it plays each hit with.</span>
          : <DrumParams shape={shape} region={open} name={info.regions[open]} map={maps[open]} />}
      </div>
    </div>
  );
});

function DrumParams({ shape, region, name, map }: { shape: GuideShape; region: number; name: string; map: VoiceMap }) {
  const params = paramsFor(map);
  const sections: { name: string; params: DrumParam[] }[] = [];
  for (const param of params) {
    const last = sections[sections.length - 1];
    if (last && last.name === param.section) last.params.push(param);
    else sections.push({ name: param.section, params: [param] });
  }
  return (
    <>
      <div className="row voices-dock__params-head">
        <span className="mapping__swatch" style={{ background: REGION_COLORS[region % REGION_COLORS.length] }} />
        <span className="voices-dock__title">{name} · {voiceLabel(map)}</span>
        <Button icon="play" quiet title="Audition" onClick={() => audition(map)} />
        <span className="spacer" />
        <Button label="Reset" quiet title="Every parameter back to its default (for this region)"
          onClick={() => history.commit("reset drum parameters", (d) => {
            const m = d.mappings[shape][region];
            if (m) delete m.params;
          })} />
      </div>
      {sections.map((section) => (
        <div className="drum-params__section" key={section.name}>
          <div className="drum-params__heading">{section.name}</div>
          <div className="drum-params__grid">
            {section.params.map((param) => (
              <ParamControl key={param.id} param={param} value={paramValue(map, param)}
                changed={map.params?.[param.id] !== undefined && map.params[param.id] !== param.default}
                onChange={(value) => setDrumParam(shape, region, param.id, value)} />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

function ParamControl({ param, value, changed, onChange }: { param: DrumParam; value: number; changed: boolean; onChange: (value: number) => void }) {
  const label = <span className={changed ? "is-changed" : undefined}>{param.name}</span>;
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
      <span className="drum-param__label" onDoubleClick={reset}>{label}</span>
      {param.kind === "enum" && param.labels
        ? <Chooser value={String(value)} width={120} onChange={(v) => onChange(Number(v))}
            options={param.labels.map((text, i) => ({ value: String(param.min + i), label: text }))} />
        : <NumberBox value={value} min={param.min} max={param.max} step={param.step} bar horizontal width={120} onChange={onChange} />}
    </div>
  );
}
