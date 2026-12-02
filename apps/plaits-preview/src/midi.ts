// Web MIDI input: one chosen port, raw channel messages to the focused
// instance (the engine handles MPE itself), and the computer keyboard as a
// second player (Ableton's computer MIDI keyboard: A..; rows, Z/X octave).
import { liveNoteOff, liveNoteOn, midiIn, releaseLiveNotes } from "./engine";
import { doc, ui } from "./model";

let access: MIDIAccess | null = null;
let input: MIDIInput | null = null;

export async function refreshMidiInputs(): Promise<void> {
  if (!navigator.requestMIDIAccess) {
    ui.midiError = "Web MIDI is not available in this browser";
    return;
  }
  try {
    access ??= await navigator.requestMIDIAccess({ sysex: false });
    access.onstatechange = () => {
      ui.midiInputs = [...access!.inputs.values()].map((port) => port.name ?? port.id);
    };
    ui.midiInputs = [...access.inputs.values()].map((port) => port.name ?? port.id);
    ui.midiError = "";
  } catch (error) {
    ui.midiError = String(error);
  }
}

export async function selectMidiInput(name: string): Promise<void> {
  if (input) input.onmidimessage = null;
  input = null;
  releaseLiveNotes();
  ui.midiInput = name;
  if (!name) return;
  await refreshMidiInputs();
  const port = access && [...access.inputs.values()].find((candidate) => (candidate.name ?? candidate.id) === name);
  if (!port) return;
  input = port;
  port.onmidimessage = (event) => {
    const bytes = event.data;
    if (bytes && bytes[0] >= 0x80 && bytes[0] < 0xf0) midiIn(doc.focused, bytes);
  };
}

const ROW = "awsedftgyhujkolp;'";
const BASE_NOTE = 60;

// Inside the roll its own keys apply; inside fields (also those in the
// editor's shadow DOM, hence the composed path) typing applies.
const editable = (event: KeyboardEvent) => {
  const el = event.composedPath()[0] as HTMLElement | undefined;
  if (!el || typeof el.tagName !== "string") return false;
  return el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) || !!el.closest?.(".pr-root");
};

export function installComputerKeyboard(): () => void {
  const down = (event: KeyboardEvent) => {
    if (!ui.computerKeys || event.repeat || event.metaKey || event.ctrlKey || event.altKey || editable(event)) return;
    const key = event.key.toLowerCase();
    if (key === "z") { ui.octave = Math.max(-4, ui.octave - 1); return; }
    if (key === "x") { ui.octave = Math.min(4, ui.octave + 1); return; }
    const index = ROW.indexOf(key);
    if (index < 0) return;
    event.preventDefault();
    liveNoteOn(doc.focused, `key:${key}`, BASE_NOTE + 12 * ui.octave + index, 0.8);
  };
  const up = (event: KeyboardEvent) => liveNoteOff(`key:${event.key.toLowerCase()}`);
  const blur = () => releaseLiveNotes();
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", blur);
  return () => {
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", blur);
  };
}
