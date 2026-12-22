//! The editor, drawn with iced.
//!
//! Laid out the way the sound flows and is shaped: on the left the signal
//! path (oscillators, filters, mixer and voice settings) and under it the
//! modulation sources, one shown at a time; down the right the modulation
//! matrix, every target against every source. A source keeps one colour
//! wherever it appears: on its tab, at the head of its matrix column, in
//! its cells, and as a dot under any knob it moves.
//!
//! The editor holds no state of its own beyond what it shows. Values come
//! from `Shared`; what the user does goes back through `Shared::edit`,
//! which also passes it to the host to record.

use crate::presets::user_folder;
use crate::shared::{Edit, Shared};
use circuit_synth::params::{self, source, target, PARAMS};
use circuit_synth::presets::{Preset, EXTENSION, FACTORY};
use iced_baseview::widget::canvas::{self, Canvas, Frame, Geometry, Path, Stroke};
use iced_baseview::widget::{button, column, container, pick_list, row, text, text_input, toggler, Space};
use iced_baseview::{alignment, mouse, Background, Border, Color, Font, Length, Point, Rectangle, Size, Subscription, Task, Theme};
use std::path::PathBuf;
use std::sync::atomic::Ordering;
use std::sync::Arc;
use std::time::{Duration, Instant};

pub const WIDTH: f32 = 1240.0;
pub const HEIGHT: f32 = 720.0;
/// Width of the matrix's column, and of a knob with its labels.
const MATRIX_WIDTH: f32 = 404.0;
const KNOB: f32 = 56.0;

type Element<'a> = iced_baseview::core::Element<'a, Message, Theme, iced_baseview::widget::Renderer>;

const fn rgb(hex: u32) -> Color {
    Color::from_rgb(((hex >> 16) & 255) as f32 / 255.0, ((hex >> 8) & 255) as f32 / 255.0, (hex & 255) as f32 / 255.0)
}

const BACKGROUND: Color = rgb(0x111216);
const PANEL: Color = rgb(0x1A1C22);
const INSET: Color = rgb(0x14161B);
const TRACK: Color = rgb(0x30343D);
const LINE: Color = rgb(0x262A32);
const TEXT: Color = rgb(0xE2E4E9);
const DIM: Color = rgb(0x8A909C);
const FAINT: Color = rgb(0x5A606B);
const AMBER: Color = rgb(0xF2A33A);
const TEAL: Color = rgb(0x4CC9B8);
const GREY: Color = rgb(0xB9BEC8);
/// One colour for each modulation source, in the matrix's order.
const SOURCE_COLOURS: [Color; source::COUNT] = [
    rgb(0xE8E9EC), // amp envelope
    rgb(0xB692F6), // envelope 2
    rgb(0xF285B5), // envelope 3
    rgb(0x8FD463), // LFO 1
    rgb(0x5CC8F2), // LFO 2
    rgb(0xF2C14E), // velocity
    rgb(0xF2A33A), // key
    rgb(0xF28B66), // bend
    rgb(0xE86A6A), // pressure
    rgb(0xC9CDD4), // wheel
    rgb(0x9AA1AC), // random
];
const SOURCE_SHORT: [&str; source::COUNT] = ["Amp", "Env 2", "Env 3", "LFO 1", "LFO 2", "Vel", "Key", "Bend", "Press", "Wheel", "Rand"];
const TARGET_SHORT: [&str; target::COUNT] = [
    "Pitch", "Shape", "Level", "Pitch", "Shape", "Level", "Sub", "Noise", "Cutoff", "Resonance", "Drive", "Cutoff", "Resonance", "Drive", "Level", "Pan",
    "LFO 1 Rate", "LFO 1 Amount", "LFO 2 Rate", "LFO 2 Amount",
];
/// The matrix's rows in groups: a name and the first target of each.
const TARGET_GROUPS: [(&str, usize); 7] = [("OSC A", 0), ("OSC B", 3), ("MIX", 6), ("FILTER 1", 8), ("FILTER 2", 11), ("AMP", 14), ("LFO", 16)];
const BOLD: Font = Font { weight: iced_baseview::font::Weight::Bold, ..Font::with_name("Fira Sans") };

#[derive(Debug, Clone)]
pub enum Message {
    /// Time to look at the shared values again.
    Poll,
    Begin(u32),
    Set(u32, f64),
    End(u32),
    /// A whole edit in one: taken hold of, set, let go.
    Put(u32, f64),
    Load(PresetEntry),
    /// The preset before or after the present one.
    Step(i32),
    SaveName(String),
    /// Open or close the save field.
    Saving(bool),
    Save,
    /// Which modulation source is shown, and which half of the matrix.
    ShowSource(usize),
    ShowColumns(usize),
}

/// A preset the bar can load.
#[derive(Debug, Clone, PartialEq)]
pub struct PresetEntry {
    name: String,
    /// The file it is in; none for a factory preset.
    file: Option<PathBuf>,
}

impl std::fmt::Display for PresetEntry {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        if self.file.is_some() {
            write!(f, "{}  (user)", self.name)
        } else {
            write!(f, "{}", self.name)
        }
    }
}

pub struct Editor {
    shared: Arc<Shared>,
    values: [f64; params::COUNT],
    generation: u64,
    preset_name: String,
    presets: Vec<PresetEntry>,
    saving: bool,
    save_name: String,
    /// What the last save or load had to say, if it went wrong.
    note: String,
    sounding: u32,
    /// The modulation source on show (0 to 4), and the matrix's columns
    /// (0 for envelopes and LFOs, 1 for the keyboard's sources).
    source_tab: usize,
    columns_tab: usize,
}

impl Editor {
    pub fn new(shared: Arc<Shared>) -> Self {
        let mut editor = Editor {
            values: [0.0; params::COUNT],
            generation: u64::MAX,
            preset_name: String::new(),
            presets: Vec::new(),
            saving: false,
            save_name: String::new(),
            note: String::new(),
            sounding: 0,
            source_tab: 1,
            columns_tab: 0,
            shared,
        };
        editor.list_presets();
        editor.read();
        editor
    }

    /// Reads everything shown from the shared state.
    fn read(&mut self) {
        self.generation = self.shared.generation.load(Ordering::Acquire);
        for id in 0..params::COUNT {
            self.values[id] = self.shared.value(id);
        }
        self.preset_name = self.shared.preset_name.lock().unwrap().clone();
    }

    /// The factory presets, then the user's files.
    fn list_presets(&mut self) {
        self.presets = FACTORY.iter().map(|f| PresetEntry { name: f.name.to_string(), file: None }).collect();
        let Some(folder) = user_folder() else { return };
        let Ok(entries) = std::fs::read_dir(folder) else { return };
        let mut files: Vec<PresetEntry> = entries
            .filter_map(|e| e.ok())
            .map(|e| e.path())
            .filter(|p| p.extension().is_some_and(|x| x == EXTENSION))
            .filter_map(|p| Some(PresetEntry { name: p.file_stem()?.to_str()?.to_string(), file: Some(p) }))
            .collect();
        files.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
        self.presets.extend(files);
    }

    fn load(&mut self, entry: &PresetEntry) {
        let preset = match &entry.file {
            None => FACTORY.iter().find(|f| f.name == entry.name).map(|f| f.preset()).ok_or("no such preset".to_string()),
            Some(path) => std::fs::read_to_string(path).map_err(|e| e.to_string()).and_then(|t| Preset::from_text(&t)).map(|mut p| {
                p.name = entry.name.clone();
                p
            }),
        };
        match preset {
            Ok(preset) => {
                self.shared.load_from_editor(&preset);
                self.note.clear();
                self.read();
            }
            Err(why) => self.note = format!("could not load: {why}"),
        }
    }

    fn save(&mut self) {
        let name: String = self.save_name.trim().chars().filter(|c| !matches!(c, '/' | '\\' | ':' | '\0')).collect();
        if name.is_empty() {
            self.note = "give the preset a name".to_string();
            return;
        }
        let Some(folder) = user_folder() else {
            self.note = "no folder for presets on this system".to_string();
            return;
        };
        let path = folder.join(format!("{name}.{EXTENSION}"));
        let written = std::fs::create_dir_all(&folder).and_then(|_| std::fs::write(&path, self.shared.preset(&name).to_text()));
        match written {
            Ok(()) => {
                *self.shared.preset_name.lock().unwrap() = name.clone();
                self.preset_name = name;
                self.saving = false;
                self.note.clear();
                self.list_presets();
            }
            Err(why) => self.note = format!("could not save: {why}"),
        }
    }

    pub fn update(&mut self, message: Message) -> Task<Message> {
        match message {
            Message::Poll => {
                if self.shared.generation.load(Ordering::Acquire) != self.generation {
                    self.read();
                }
                self.sounding = self.shared.sounding.load(Ordering::Relaxed);
            }
            Message::Begin(id) => self.shared.edit(Edit::Begin(id)),
            Message::Set(id, value) => {
                self.shared.edit(Edit::Value(id, value));
                self.values[id as usize] = self.shared.value(id as usize);
            }
            Message::End(id) => self.shared.edit(Edit::End(id)),
            Message::Put(id, value) => {
                self.shared.edit(Edit::Begin(id));
                self.shared.edit(Edit::Value(id, value));
                self.shared.edit(Edit::End(id));
                self.values[id as usize] = self.shared.value(id as usize);
            }
            Message::Load(entry) => self.load(&entry),
            Message::Step(by) => {
                if !self.presets.is_empty() {
                    let n = self.presets.len() as i32;
                    let at = self.presets.iter().position(|p| p.name == self.preset_name).map_or(0, |i| (i as i32 + by).rem_euclid(n));
                    let entry = self.presets[at as usize].clone();
                    self.load(&entry);
                }
            }
            Message::SaveName(name) => self.save_name = name,
            Message::Saving(open) => {
                self.saving = open;
                self.note.clear();
                if open {
                    self.save_name = self.preset_name.clone();
                }
            }
            Message::Save => self.save(),
            Message::ShowSource(tab) => self.source_tab = tab.min(4),
            Message::ShowColumns(tab) => self.columns_tab = tab.min(1),
        }
        Task::none()
    }

    pub fn subscription(&self) -> Subscription<Message> {
        iced_baseview::shell::poll_events().map(|_| Message::Poll)
    }

    pub fn theme(&self) -> Option<Theme> {
        Some(Theme::custom(
            "Circuit Synth".to_string(),
            iced_baseview::theme::Palette { background: BACKGROUND, text: TEXT, primary: AMBER, ..iced_baseview::theme::Palette::DARK },
        ))
    }

    fn v(&self, id: u32) -> f64 {
        self.values[id as usize]
    }

    /// The sources with a cell on this target, for the dots under its knob.
    fn movers(&self, target: Option<usize>) -> [bool; source::COUNT] {
        let mut on = [false; source::COUNT];
        if let Some(t) = target {
            for (s, flag) in on.iter_mut().enumerate() {
                *flag = self.v(params::cell(s, t)) != 0.0;
            }
        }
        on
    }

    // ------------------------------------------------------------ controls

    /// A knob with its name above and its value below. `target`: the
    /// matrix row that modulates it, if any.
    fn knob(&self, id: u32, name: &'static str, colour: Color, target: Option<usize>) -> Element<'_> {
        let p = &PARAMS[id as usize];
        let value = self.v(id);
        let dial = Canvas::new(Knob { id, value, colour, movers: self.movers(target) }).width(46).height(50);
        column![text(name).size(10).color(DIM), dial, text(p.text(value)).size(11).color(TEXT)]
            .spacing(2)
            .width(KNOB)
            .align_x(alignment::Horizontal::Center)
            .into()
    }

    /// A knob that takes an even share of its row's width.
    fn wide_knob(&self, id: u32, name: &'static str, colour: Color, target: Option<usize>) -> Element<'_> {
        container(self.knob(id, name, colour, target)).width(Length::Fill).align_x(alignment::Horizontal::Center).into()
    }

    /// A drop-down for a parameter that is one of a list of names.
    fn choice(&self, id: u32, names: &'static [&'static str], width: f32) -> Element<'_> {
        let at = (self.v(id).round().max(0.0) as usize).min(names.len() - 1);
        pick_list(names, Some(names[at]), move |picked: &'static str| Message::Put(id, names.iter().position(|n| *n == picked).unwrap_or(0) as f64))
            .text_size(12)
            .padding([3, 8])
            .width(width)
            .style(pick_style)
            .into()
    }

    fn switch(&self, id: u32, name: &'static str) -> Element<'_> {
        let on = self.v(id) >= 0.5;
        row![toggler(on).on_toggle(move |now| Message::Put(id, if now { 1.0 } else { 0.0 })).size(15), text(name).size(11).color(DIM)]
            .spacing(6)
            .align_y(alignment::Vertical::Center)
            .into()
    }

    fn oscillator(&self, title: &'static str, base: u32, first_target: usize, sync: Option<u32>) -> Element<'_> {
        let model = (self.v(base) as usize).min(params::OSC_MODELS.len() - 1);
        let wave = (self.v(base + 1) as usize).min(params::OSC_WAVES[model].len() - 1);
        let mut head = row![heading(title, AMBER), self.choice(base, params::OSC_MODELS, 112.0), self.choice(base + 1, params::OSC_WAVES[model], 104.0)]
            .spacing(8)
            .align_y(alignment::Vertical::Center);
        head = head.push(Space::new().width(Length::Fill));
        if let Some(id) = sync {
            head = head.push(self.switch(id, "Sync to A"));
        }
        let picture = Canvas::new(Scope { model, wave, shape: self.v(base + 6) }).width(86).height(76);
        let knobs = row![
            self.knob(base + 2, "Octave", AMBER, None),
            self.knob(base + 3, "Semi", AMBER, None),
            self.knob(base + 4, "Fine", AMBER, Some(first_target)),
            self.knob(base + 6, "Shape", AMBER, Some(first_target + 1)),
            self.knob(base + 5, "Level", AMBER, Some(first_target + 2)),
        ];
        panel(column![head, row![picture, knobs].spacing(10).align_y(alignment::Vertical::Center)].spacing(10).into())
    }

    fn filter(&self, title: &'static str, base: u32, first_target: usize, routing: bool) -> Element<'_> {
        let kind = self.v(base) as usize;
        let modes = params::filter_modes(kind);
        let mode = modes[(self.v(base + 1) as usize).min(modes.len() - 1)];
        let mut head = row![heading(title, TEAL), self.choice(base, params::FILTER_TYPES, 116.0), self.choice(base + 1, modes, 80.0)]
            .spacing(8)
            .align_y(alignment::Vertical::Center);
        head = head.push(Space::new().width(Length::Fill));
        if routing {
            head = head.push(self.choice(params::ROUTING, params::ROUTINGS, 88.0));
        }
        let picture = Canvas::new(Response { on: kind != 0, mode, cutoff: self.v(base + 2), resonance: self.v(base + 3) }).width(Length::Fill).height(76);
        let knobs = row![
            self.knob(base + 2, "Cutoff", TEAL, Some(first_target)),
            self.knob(base + 3, "Resonance", TEAL, Some(first_target + 1)),
            self.knob(base + 4, "Drive", TEAL, Some(first_target + 2)),
        ];
        panel(column![head, row![picture, knobs].spacing(10).align_y(alignment::Vertical::Center)].spacing(10).into())
    }

    /// The modulation sources, one on show at a time.
    fn sources(&self) -> Element<'_> {
        let mut tabs = row![].spacing(4);
        for (i, name) in ["AMP ENV", "ENV 2", "ENV 3", "LFO 1", "LFO 2"].into_iter().enumerate() {
            tabs = tabs.push(tab(name, SOURCE_COLOURS[i], i == self.source_tab, Message::ShowSource(i)));
        }
        let colour = SOURCE_COLOURS[self.source_tab];
        let body: Element<'_> = if self.source_tab < 3 {
            let base = [params::AENV_ATTACK, params::ENV2_ATTACK, params::ENV3_ATTACK][self.source_tab];
            let shape = Canvas::new(Curve { a: self.v(base), d: self.v(base + 1), s: self.v(base + 2), r: self.v(base + 3), colour }).width(Length::Fill).height(Length::Fill);
            let knobs = row![
                self.knob(base, "Attack", colour, None),
                self.knob(base + 1, "Decay", colour, None),
                self.knob(base + 2, "Sustain", colour, None),
                self.knob(base + 3, "Release", colour, None),
            ];
            row![shape, knobs].spacing(14).align_y(alignment::Vertical::Center).into()
        } else {
            let l = self.source_tab - 3;
            let base = [params::LFO1_SHAPE, params::LFO2_SHAPE][l];
            let shape = Canvas::new(Wave { shape: self.v(base) as usize, amount: self.v(base + 2), colour }).width(Length::Fill).height(Length::Fill);
            let knobs = row![
                self.knob(base + 1, "Rate", colour, Some(target::LFO1_RATE + 2 * l)),
                self.knob(base + 2, "Amount", colour, Some(target::LFO1_AMOUNT + 2 * l)),
                self.knob(base + 3, "Fade In", colour, None),
            ];
            let side = column![self.choice(base, params::LFO_SHAPES, 112.0), self.switch(base + 4, "Each note its own")].spacing(12).width(150);
            row![shape, knobs, side].spacing(14).align_y(alignment::Vertical::Center).into()
        };
        // Where the matrix sends the source on show.
        let sent: Vec<String> = (0..target::COUNT)
            .filter(|&t| self.v(params::cell(self.source_tab, t)) != 0.0)
            .map(|t| format!("{} {:+.0}", params::TARGETS[t].0, 100.0 * self.v(params::cell(self.source_tab, t))))
            .collect();
        let mut about = match (self.source_tab, sent.is_empty()) {
            (0, true) => "shapes each note's level".to_string(),
            (0, false) => format!("shapes each note's level, and:  {}", sent[..sent.len().min(3)].join("   ")),
            (_, true) => "goes nowhere yet: give it a cell in the matrix".to_string(),
            (_, false) => format!("to:  {}", sent[..sent.len().min(4)].join("   ")),
        };
        if sent.len() > 4 {
            about += &format!("   and {} more", sent.len() - 4);
        }
        let about = text(about).size(10).color(DIM);
        let head = row![tabs, Space::new().width(Length::Fill), about].align_y(alignment::Vertical::Center);
        container(column![head, body].spacing(10))
            .padding(12)
            .width(Length::Fill)
            .height(Length::Fill)
            .style(|_| container::Style { background: Some(Background::Color(PANEL)), border: Border { radius: 8.0.into(), ..Default::default() }, ..Default::default() })
            .into()
    }

    fn matrix(&self) -> Element<'_> {
        let tabs = row![
            heading("MATRIX", GREY),
            Space::new().width(Length::Fill),
            tab("ENVELOPES AND LFOS", GREY, self.columns_tab == 0, Message::ShowColumns(0)),
            tab("KEYBOARD", GREY, self.columns_tab == 1, Message::ShowColumns(1)),
        ]
        .spacing(4)
        .align_y(alignment::Vertical::Center);
        let columns: &'static [usize] = if self.columns_tab == 0 { &[0, 1, 2, 3, 4] } else { &[5, 6, 7, 8, 9, 10] };
        let mut amounts = [[0.0f32; target::COUNT]; source::COUNT];
        for (s, column) in amounts.iter_mut().enumerate() {
            for (t, amount) in column.iter_mut().enumerate() {
                *amount = self.v(params::cell(s, t)) as f32;
            }
        }
        let grid = Canvas::new(Matrix { columns, amounts }).width(Length::Fill).height(Length::Fill);
        let hint = text("drag a cell sideways  /  shift for fine  /  double-click to clear").size(10).color(FAINT);
        container(column![tabs, grid, hint].spacing(8))
            .padding(12)
            .width(MATRIX_WIDTH)
            .height(Length::Fill)
            .style(|_| container::Style { background: Some(Background::Color(PANEL)), border: Border { radius: 8.0.into(), ..Default::default() }, ..Default::default() })
            .into()
    }

    fn preset_bar(&self) -> Element<'_> {
        let current = self.presets.iter().find(|p| p.name == self.preset_name).cloned();
        let small = |name: &'static str, message: Message| button(text(name).size(12).color(TEXT)).padding([4, 10]).on_press(message).style(button_style);
        let mut bar = row![
            text("CIRCUIT SYNTH").size(15).font(BOLD).color(TEXT),
            Space::new().width(16),
            small("<", Message::Step(-1)),
            pick_list(self.presets.as_slice(), current, Message::Load).placeholder("preset").text_size(13).padding([4, 10]).width(236).style(pick_style),
            small(">", Message::Step(1)),
        ]
        .spacing(6)
        .align_y(alignment::Vertical::Center);
        if self.saving {
            bar = bar
                .push(text_input("name", &self.save_name).on_input(Message::SaveName).on_submit(Message::Save).size(13).padding([4, 8]).width(180))
                .push(small("Save", Message::Save))
                .push(small("Cancel", Message::Saving(false)));
        } else {
            bar = bar.push(small("Save as...", Message::Saving(true)));
        }
        bar = bar.push(text(self.note.as_str()).size(12).color(AMBER));
        let voices = if self.sounding == 1 { "1 voice sounding".to_string() } else { format!("{} voices sounding", self.sounding) };
        row![bar, Space::new().width(Length::Fill), text(voices).size(11).color(if self.sounding > 0 { TEXT } else { FAINT })]
            .align_y(alignment::Vertical::Center)
            .padding([2, 6])
            .into()
    }

    pub fn view(&self) -> Element<'_> {
        use params::*;
        let strip = row![
            strip_part(
                "MIX",
                row![
                    self.wide_knob(SUB_LEVEL, "Sub", GREY, Some(target::SUB)),
                    self.wide_knob(SUB_OCTAVE, "Sub Octave", GREY, None),
                    self.wide_knob(NOISE_LEVEL, "Noise", GREY, Some(target::NOISE)),
                ],
                3
            ),
            strip_part(
                "VOICE",
                row![
                    self.wide_knob(VOICES, "Voices", GREY, None),
                    self.wide_knob(GLIDE, "Glide", GREY, None),
                    self.wide_knob(BEND_RANGE, "Bend", GREY, None),
                    self.wide_knob(SPREAD, "Spread", GREY, None),
                ],
                4
            ),
            strip_part("OUT", row![self.wide_knob(VOLUME, "Volume", GREY, Some(target::AMP))], 2),
        ]
        .spacing(8);
        let left = column![
            row![self.oscillator("OSC A", A_MODEL, target::A_PITCH, None), self.oscillator("OSC B", B_MODEL, target::B_PITCH, Some(B_SYNC))].spacing(8),
            row![self.filter("FILTER 1", F1_TYPE, target::F1_CUTOFF, false), self.filter("FILTER 2", F2_TYPE, target::F2_CUTOFF, true)].spacing(8),
            strip,
            self.sources(),
        ]
        .spacing(8)
        .width(Length::Fill);
        let page = column![self.preset_bar(), row![left, self.matrix()].spacing(8).height(Length::Fill)].spacing(8).padding(10);
        container(page)
            .width(Length::Fill)
            .height(Length::Fill)
            .style(|_| container::Style { background: Some(Background::Color(BACKGROUND)), ..Default::default() })
            .into()
    }
}

// ---------------------------------------------------------------- pieces

fn heading<'a>(title: &'static str, colour: Color) -> Element<'a> {
    text(title).size(11).font(BOLD).color(colour).into()
}

/// A box for one part of the synth.
fn panel<'a>(content: Element<'a>) -> Element<'a> {
    container(content)
        .padding(12)
        .width(Length::Fill)
        .style(|_| container::Style { background: Some(Background::Color(PANEL)), border: Border { radius: 8.0.into(), ..Default::default() }, ..Default::default() })
        .into()
}

/// One of the boxes in the strip of small controls, `share` parts wide.
fn strip_part<'a>(title: &'static str, knobs: iced_baseview::widget::Row<'a, Message, Theme, iced_baseview::widget::Renderer>, share: u16) -> Element<'a> {
    container(column![heading(title, GREY), knobs].spacing(6))
        .padding(12)
        .width(Length::FillPortion(share))
        .style(|_| container::Style { background: Some(Background::Color(PANEL)), border: Border { radius: 8.0.into(), ..Default::default() }, ..Default::default() })
        .into()
}

/// A tab: lit in its colour when it is the one on show.
fn tab<'a>(name: &'static str, colour: Color, lit: bool, message: Message) -> Element<'a> {
    button(text(name).size(10).font(BOLD).color(if lit { BACKGROUND } else { colour }))
        .padding([4, 10])
        .on_press(message)
        .style(move |_, status| button::Style {
            background: Some(Background::Color(if lit {
                colour
            } else if matches!(status, button::Status::Hovered) {
                TRACK
            } else {
                INSET
            })),
            border: Border { radius: 5.0.into(), ..Default::default() },
            ..Default::default()
        })
        .into()
}

fn button_style(_theme: &Theme, status: button::Status) -> button::Style {
    button::Style {
        background: Some(Background::Color(if matches!(status, button::Status::Hovered | button::Status::Pressed) { TRACK } else { LINE })),
        text_color: TEXT,
        border: Border { radius: 5.0.into(), ..Default::default() },
        ..Default::default()
    }
}

fn pick_style(_theme: &Theme, status: pick_list::Status) -> pick_list::Style {
    pick_list::Style {
        text_color: TEXT,
        placeholder_color: DIM,
        handle_color: DIM,
        background: Background::Color(if matches!(status, pick_list::Status::Hovered | pick_list::Status::Opened { .. }) { LINE } else { INSET }),
        border: Border { radius: 5.0.into(), width: 1.0, color: LINE },
    }
}

fn label_text(content: impl Into<String>, at: Point, size: f32, colour: Color, align: alignment::Horizontal) -> canvas::Text {
    canvas::Text {
        content: content.into(),
        position: at,
        color: colour,
        size: size.into(),
        font: Font::with_name("Fira Sans"),
        align_x: align.into(),
        align_y: alignment::Vertical::Center,
        ..canvas::Text::default()
    }
}

/// A rounded dark well for a picture.
fn well(frame: &mut Frame, size: Size) {
    frame.fill(&Path::rounded_rectangle(Point::ORIGIN, size, 5.0.into()), INSET);
}

// ------------------------------------------------------------------- knob

/// A dial: an arc that fills with the value. Drag up and down to turn it,
/// hold shift for fine steps, double-click for the default, or scroll.
/// Dots under it show which sources the matrix has moving it.
struct Knob {
    id: u32,
    value: f64,
    colour: Color,
    movers: [bool; source::COUNT],
}

#[derive(Default)]
struct KnobState {
    /// Where a drag began: the pointer's height, and the value (0 to 1) then.
    drag: Option<(f32, f64)>,
    last_press: Option<Instant>,
    shift: bool,
}

impl Knob {
    fn param(&self) -> &'static params::Param {
        &PARAMS[self.id as usize]
    }

    /// The value as a fraction of the parameter's range.
    fn fraction(&self) -> f64 {
        let p = self.param();
        ((self.value - p.min) / (p.max - p.min)).clamp(0.0, 1.0)
    }

    fn value_at(&self, fraction: f64) -> f64 {
        let p = self.param();
        p.min + (p.max - p.min) * fraction.clamp(0.0, 1.0)
    }
}

impl canvas::Program<Message> for Knob {
    type State = KnobState;

    fn update(&self, state: &mut KnobState, event: &iced_baseview::Event, bounds: Rectangle, cursor: mouse::Cursor) -> Option<canvas::Action<Message>> {
        use iced_baseview::{keyboard, Event};
        match event {
            Event::Keyboard(keyboard::Event::ModifiersChanged(modifiers)) => {
                state.shift = modifiers.shift();
                None
            }
            Event::Mouse(mouse::Event::ButtonPressed(mouse::Button::Left)) => {
                let position = cursor.position_over(bounds)?;
                let now = Instant::now();
                let double = state.last_press.is_some_and(|t| now.duration_since(t) < Duration::from_millis(350));
                state.last_press = Some(now);
                if double {
                    state.drag = None;
                    return Some(canvas::Action::publish(Message::Put(self.id, self.param().default)).and_capture());
                }
                state.drag = Some((position.y, self.fraction()));
                Some(canvas::Action::publish(Message::Begin(self.id)).and_capture())
            }
            Event::Mouse(mouse::Event::CursorMoved { .. }) => {
                let (from, at_start) = state.drag?;
                let y = cursor.position()?.y;
                // A full turn takes 160 points of travel, or ten times that with shift.
                let travel = if state.shift { 1600.0 } else { 160.0 };
                let fraction = at_start + ((from - y) / travel) as f64;
                Some(canvas::Action::publish(Message::Set(self.id, self.value_at(fraction))).and_capture())
            }
            Event::Mouse(mouse::Event::ButtonReleased(mouse::Button::Left)) => {
                state.drag.take()?;
                Some(canvas::Action::publish(Message::End(self.id)).and_capture())
            }
            Event::Mouse(mouse::Event::WheelScrolled { delta }) => {
                cursor.position_over(bounds)?;
                let lines = match delta {
                    mouse::ScrollDelta::Lines { y, .. } => *y,
                    mouse::ScrollDelta::Pixels { y, .. } => *y / 40.0,
                };
                let p = self.param();
                let value = if p.stepped() { self.value + lines.signum() as f64 } else { self.value_at(self.fraction() + lines as f64 * 0.02) };
                Some(canvas::Action::publish(Message::Put(self.id, value)).and_capture())
            }
            _ => None,
        }
    }

    fn draw(&self, state: &KnobState, renderer: &iced_baseview::widget::Renderer, _theme: &Theme, bounds: Rectangle, cursor: mouse::Cursor) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        let centre = Point::new(bounds.width / 2.0, 22.0);
        let radius = 17.0;
        // Three quarters of a turn, open at the bottom.
        let (start, sweep) = (0.75 * std::f32::consts::PI, 1.5 * std::f32::consts::PI);
        let arc = |from: f32, to: f32| {
            Path::new(|b| {
                b.arc(canvas::path::Arc { center: centre, radius, start_angle: iced_baseview::Radians(from), end_angle: iced_baseview::Radians(to) });
            })
        };
        let stroke = |colour: Color| Stroke::default().with_color(colour).with_width(3.5).with_line_cap(canvas::LineCap::Round);
        let lit = state.drag.is_some() || cursor.is_over(bounds);
        frame.stroke(&arc(start, start + sweep), stroke(if lit { rgb(0x3D424D) } else { TRACK }));
        let p = self.param();
        let f = self.fraction() as f32;
        // A parameter with zero inside its range fills from zero outward.
        let zero = if p.min < 0.0 && p.max > 0.0 { (-p.min / (p.max - p.min)) as f32 } else { 0.0 };
        let (lo, hi) = (zero.min(f), zero.max(f));
        if hi - lo > 0.003 {
            frame.stroke(&arc(start + sweep * lo, start + sweep * hi), stroke(self.colour));
        }
        // The pointer.
        let angle = start + sweep * f;
        let tip = Point::new(centre.x + (radius - 5.0) * angle.cos(), centre.y + (radius - 5.0) * angle.sin());
        let root = Point::new(centre.x + 0.3 * radius * angle.cos(), centre.y + 0.3 * radius * angle.sin());
        frame.stroke(&Path::line(root, tip), Stroke::default().with_color(TEXT).with_width(2.0).with_line_cap(canvas::LineCap::Round));
        // One dot for each source the matrix has on this control.
        let on: Vec<usize> = (0..source::COUNT).filter(|&s| self.movers[s]).collect();
        let step = 7.0;
        let left = centre.x - step * (on.len() as f32 - 1.0) / 2.0;
        for (i, &s) in on.iter().enumerate() {
            frame.fill(&Path::circle(Point::new(left + step * i as f32, 46.0), 2.2), SOURCE_COLOURS[s]);
        }
        vec![frame.into_geometry()]
    }

    fn mouse_interaction(&self, state: &KnobState, bounds: Rectangle, cursor: mouse::Cursor) -> mouse::Interaction {
        if state.drag.is_some() || cursor.is_over(bounds) {
            mouse::Interaction::ResizingVertically
        } else {
            mouse::Interaction::default()
        }
    }
}

// --------------------------------------------------------------- pictures

/// A line through points given as fractions of a rectangle (x right, y up
/// from -1 to 1), with a soft fill down to the middle.
fn trace(frame: &mut Frame, area: Rectangle, colour: Color, samples: usize, f: impl Fn(f32) -> f32) {
    let point = |i: usize| {
        let x = i as f32 / (samples - 1) as f32;
        Point::new(area.x + area.width * x, area.y + area.height * 0.5 * (1.0 - f(x).clamp(-1.0, 1.0)))
    };
    let line = Path::new(|b| {
        b.move_to(point(0));
        for i in 1..samples {
            b.line_to(point(i));
        }
    });
    let fill = Path::new(|b| {
        b.move_to(Point::new(area.x, area.y + area.height * 0.5));
        for i in 0..samples {
            b.line_to(point(i));
        }
        b.line_to(Point::new(area.x + area.width, area.y + area.height * 0.5));
        b.close();
    });
    frame.fill(&fill, Color { a: 0.12, ..colour });
    frame.stroke(&line, Stroke::default().with_color(colour).with_width(1.8).with_line_join(canvas::LineJoin::Round));
}

/// A sketch of an oscillator's wave: the shape of the thing, not a
/// measurement of it.
struct Scope {
    model: usize,
    wave: usize,
    shape: f64,
}

impl Scope {
    fn at(&self, phase: f32) -> f32 {
        let p = phase - phase.floor();
        let shape = self.shape as f32;
        let saw = 1.0 - 2.0 * p;
        let triangle = 1.0 - 4.0 * (p - 0.5).abs();
        let sine = (2.0 * std::f32::consts::PI * p).sin();
        let pulse = |width: f32| if p < width { 1.0 } else { -1.0 };
        // Reflects whatever goes past +/-1 back inside.
        let fold = |x: f32| {
            let t = (x + 1.0).rem_euclid(4.0);
            if t < 2.0 {
                t - 1.0
            } else {
                3.0 - t
            }
        };
        match (self.model, self.wave) {
            (0, 0) => saw,
            (0, 1) => triangle,
            (0, _) => pulse(0.49 - 0.34 * shape),
            (1, 0) => -saw,
            (1, _) => pulse(0.5),
            (2, 0) => saw * (1.0 - 0.25 * p),
            (2, _) => pulse(0.42) * (1.0 - 0.3 * p),
            (3, 0) => fold(sine * (0.6 + 4.4 * shape)),
            (3, _) => sine,
            (4, 0) => triangle,
            (4, 1) => pulse(0.5),
            (4, 2) => (0.5 * std::f32::consts::PI * triangle * (1.0 + 5.0 * shape)).sin(),
            _ => fold(sine * (0.7 + 3.3 * shape)),
        }
    }
}

impl canvas::Program<Message> for Scope {
    type State = ();

    fn draw(&self, _state: &(), renderer: &iced_baseview::widget::Renderer, _theme: &Theme, bounds: Rectangle, _cursor: mouse::Cursor) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        well(&mut frame, bounds.size());
        let area = Rectangle { x: 8.0, y: 12.0, width: bounds.width - 16.0, height: bounds.height - 24.0 };
        frame.stroke(&Path::line(Point::new(area.x, bounds.height / 2.0), Point::new(area.x + area.width, bounds.height / 2.0)), Stroke::default().with_color(LINE).with_width(1.0));
        // Two cycles, a hair inside the edges so that steps show.
        trace(&mut frame, area, AMBER, 240, |x| 0.92 * self.at(2.0 * x + 0.001));
        vec![frame.into_geometry()]
    }
}

/// A filter's response: level against frequency, 20 Hz to 20 kHz.
struct Response {
    on: bool,
    mode: &'static str,
    cutoff: f64,
    resonance: f64,
}

impl Response {
    /// Gain in decibels at `hz`. A sketch from the kind of response, its
    /// slope, cutoff and resonance, not the filter's own arithmetic.
    fn db(&self, hz: f64) -> f64 {
        let x = hz / params::cutoff_hz(self.cutoff);
        let q = 0.6 + 9.0 * self.resonance * self.resonance;
        // A resonant two-pole section, then plain ones to make up the slope.
        let resonant = |num: (f64, f64)| {
            let (re, im) = (1.0 - x * x, x / q);
            ((num.0 * num.0 + num.1 * num.1) / (re * re + im * im)).sqrt()
        };
        let digits: String = self.mode.chars().filter(|c| c.is_ascii_digit()).collect();
        let order = digits.parse::<f64>().map_or(4.0, |db| db / 6.0);
        let gain = if self.mode.starts_with("hp") {
            let extra = (x / (1.0 + x * x).sqrt()).powf((order - 2.0).max(0.0));
            if order < 2.0 {
                x / (1.0 + x * x).sqrt()
            } else {
                resonant((x * x, 0.0)) * extra
            }
        } else if self.mode.starts_with("bp") {
            resonant((0.0, x / q)).powf(order / 2.0) * if q < 1.0 { 1.0 } else { q.powf(0.0) }
        } else if self.mode.starts_with("notch") {
            resonant((1.0 - x * x, 0.0))
        } else {
            let extra = (1.0 / (1.0 + x * x).sqrt()).powf((order - 2.0).max(0.0));
            if order < 2.0 {
                1.0 / (1.0 + x * x).sqrt()
            } else {
                resonant((1.0, 0.0)) * extra
            }
        };
        20.0 * gain.max(1e-6).log10()
    }
}

impl canvas::Program<Message> for Response {
    type State = ();

    fn draw(&self, _state: &(), renderer: &iced_baseview::widget::Renderer, _theme: &Theme, bounds: Rectangle, _cursor: mouse::Cursor) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        well(&mut frame, bounds.size());
        let area = Rectangle { x: 6.0, y: 6.0, width: bounds.width - 12.0, height: bounds.height - 12.0 };
        // From +24 dB at the top to -48 dB at the bottom; 0 dB a third down.
        let y_of = |db: f64| area.y + area.height * ((24.0 - db.clamp(-48.0, 24.0)) / 72.0) as f32;
        if !self.on {
            frame.fill_text(label_text("off", Point::new(bounds.width / 2.0, bounds.height / 2.0), 11.0, FAINT, alignment::Horizontal::Center));
            return vec![frame.into_geometry()];
        }
        frame.stroke(&Path::line(Point::new(area.x, y_of(0.0)), Point::new(area.x + area.width, y_of(0.0))), Stroke::default().with_color(LINE).with_width(1.0));
        for decade in [100.0f64, 1000.0, 10000.0] {
            let x = area.x + area.width * ((decade / 20.0).log10() / 3.0) as f32;
            frame.stroke(&Path::line(Point::new(x, area.y), Point::new(x, area.y + area.height)), Stroke::default().with_color(LINE).with_width(1.0));
        }
        let samples = 160;
        let point = |i: usize| {
            let x = i as f32 / (samples - 1) as f32;
            Point::new(area.x + area.width * x, y_of(self.db(20.0 * 1000f64.powf(x as f64))))
        };
        let line = Path::new(|b| {
            b.move_to(point(0));
            for i in 1..samples {
                b.line_to(point(i));
            }
        });
        let fill = Path::new(|b| {
            b.move_to(Point::new(area.x, area.y + area.height));
            for i in 0..samples {
                b.line_to(point(i));
            }
            b.line_to(Point::new(area.x + area.width, area.y + area.height));
            b.close();
        });
        frame.fill(&fill, Color { a: 0.13, ..TEAL });
        frame.stroke(&line, Stroke::default().with_color(TEAL).with_width(1.8).with_line_join(canvas::LineJoin::Round));
        vec![frame.into_geometry()]
    }
}

/// The shape of an envelope, from its four settings (each 0 to 1).
struct Curve {
    a: f64,
    d: f64,
    s: f64,
    r: f64,
    colour: Color,
}

impl canvas::Program<Message> for Curve {
    type State = ();

    fn draw(&self, _state: &(), renderer: &iced_baseview::widget::Renderer, _theme: &Theme, bounds: Rectangle, _cursor: mouse::Cursor) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        well(&mut frame, bounds.size());
        let (w, h) = (bounds.width - 20.0, bounds.height - 22.0);
        // A share of the width each for attack, decay, the held note and
        // release, the three timed parts shrinking as their times do.
        let part = w / 4.0;
        let widths = [part * (0.06 + 0.94 * self.a as f32), part * (0.06 + 0.94 * self.d as f32), part, part * (0.06 + 0.94 * self.r as f32)];
        let y = |level: f32| 11.0 + h * (1.0 - level);
        let s = self.s as f32;
        let steps = 18;
        let mut points = vec![Point::new(10.0, y(0.0))];
        let mut x = 10.0;
        // Curved like a capacitor charging and discharging.
        for i in 1..=steps {
            let t = i as f32 / steps as f32;
            points.push(Point::new(x + widths[0] * t, y((1.0 - (-3.0 * t).exp()) / (1.0 - (-3.0f32).exp()))));
        }
        x += widths[0];
        for i in 1..=steps {
            let t = i as f32 / steps as f32;
            points.push(Point::new(x + widths[1] * t, y(s + (1.0 - s) * (-4.0 * t).exp())));
        }
        x += widths[1];
        points.push(Point::new(x + widths[2], y(s)));
        x += widths[2];
        for i in 1..=steps {
            let t = i as f32 / steps as f32;
            points.push(Point::new(x + widths[3] * t, y(s * (-4.0 * t).exp())));
        }
        let end = points[points.len() - 1].x;
        let line = Path::new(|b| {
            b.move_to(points[0]);
            for p in &points[1..] {
                b.line_to(*p);
            }
        });
        let fill = Path::new(|b| {
            b.move_to(points[0]);
            for p in &points[1..] {
                b.line_to(*p);
            }
            b.line_to(Point::new(end, y(0.0)));
            b.close();
        });
        // Where the key is let go.
        frame.stroke(&Path::line(Point::new(x, 8.0), Point::new(x, bounds.height - 8.0)), Stroke::default().with_color(LINE).with_width(1.0));
        frame.fill(&fill, Color { a: 0.13, ..self.colour });
        frame.stroke(&line, Stroke::default().with_color(self.colour).with_width(2.0).with_line_join(canvas::LineJoin::Round));
        vec![frame.into_geometry()]
    }
}

/// Two cycles of an LFO's shape, as tall as its amount.
struct Wave {
    shape: usize,
    amount: f64,
    colour: Color,
}

impl canvas::Program<Message> for Wave {
    type State = ();

    fn draw(&self, _state: &(), renderer: &iced_baseview::widget::Renderer, _theme: &Theme, bounds: Rectangle, _cursor: mouse::Cursor) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        well(&mut frame, bounds.size());
        let area = Rectangle { x: 10.0, y: 12.0, width: bounds.width - 20.0, height: bounds.height - 24.0 };
        frame.stroke(&Path::line(Point::new(area.x, bounds.height / 2.0), Point::new(area.x + area.width, bounds.height / 2.0)), Stroke::default().with_color(LINE).with_width(1.0));
        // Steps that look random but stay put from frame to frame.
        let held = [0.35f32, -0.7, 0.9, -0.2, 0.6, -0.95, 0.1, 0.75];
        // Shown at least a little tall, so the shape can be read at zero.
        let tall = 0.25 + 0.7 * self.amount as f32;
        trace(&mut frame, area, self.colour, 300, |x| {
            let p = (2.0 * x + 0.001).fract();
            tall * match self.shape {
                0 => (2.0 * std::f32::consts::PI * p).sin(),
                1 => 1.0 - 4.0 * (p - 0.5).abs(),
                2 => 2.0 * p - 1.0,
                3 => 1.0 - 2.0 * p,
                4 => {
                    if p < 0.5 {
                        1.0
                    } else {
                        -1.0
                    }
                }
                _ => held[((8.0 * x) as usize).min(7)],
            }
        });
        vec![frame.into_geometry()]
    }
}

// ----------------------------------------------------------------- matrix

/// The modulation matrix: a row for each target, a column for each source
/// on show, a bar in each cell that is not zero. Drag a cell sideways to
/// set it, with shift for fine steps; double-click to clear it.
struct Matrix {
    /// The sources shown, left to right.
    columns: &'static [usize],
    amounts: [[f32; target::COUNT]; source::COUNT],
}

#[derive(Default)]
struct MatrixState {
    /// A drag: the cell's parameter, where the pointer was, the amount then.
    drag: Option<(u32, f32, f32)>,
    last_press: Option<(Instant, u32)>,
    shift: bool,
}

const LABELS: f32 = 104.0;
const HEAD: f32 = 22.0;

impl Matrix {
    fn row_height(&self, bounds: Rectangle) -> f32 {
        // Rows, and a little air between the groups.
        (bounds.height - HEAD - 4.0 * (TARGET_GROUPS.len() - 1) as f32) / target::COUNT as f32
    }

    fn row_top(&self, t: usize, bounds: Rectangle) -> f32 {
        let group = TARGET_GROUPS.iter().rposition(|g| g.1 <= t).unwrap_or(0);
        HEAD + self.row_height(bounds) * t as f32 + 4.0 * group as f32
    }

    fn column_width(&self, bounds: Rectangle) -> f32 {
        (bounds.width - LABELS) / self.columns.len() as f32
    }

    /// The cell under a point inside the widget: source and target.
    fn cell_at(&self, at: Point, bounds: Rectangle) -> Option<(usize, usize)> {
        if at.x < LABELS || at.y < HEAD {
            return None;
        }
        let column = (((at.x - LABELS) / self.column_width(bounds)) as usize).min(self.columns.len() - 1);
        let h = self.row_height(bounds);
        let t = (0..target::COUNT).find(|&t| {
            let top = self.row_top(t, bounds);
            at.y >= top && at.y < top + h
        })?;
        Some((self.columns[column], t))
    }
}

impl canvas::Program<Message> for Matrix {
    type State = MatrixState;

    fn update(&self, state: &mut MatrixState, event: &iced_baseview::Event, bounds: Rectangle, cursor: mouse::Cursor) -> Option<canvas::Action<Message>> {
        use iced_baseview::{keyboard, Event};
        match event {
            Event::Keyboard(keyboard::Event::ModifiersChanged(modifiers)) => {
                state.shift = modifiers.shift();
                None
            }
            Event::Mouse(mouse::Event::ButtonPressed(mouse::Button::Left)) => {
                let at = cursor.position_in(bounds)?;
                let (s, t) = self.cell_at(at, bounds)?;
                let id = params::cell(s, t);
                let now = Instant::now();
                let double = state.last_press.is_some_and(|(when, which)| which == id && now.duration_since(when) < Duration::from_millis(350));
                state.last_press = Some((now, id));
                if double {
                    state.drag = None;
                    return Some(canvas::Action::publish(Message::Put(id, 0.0)).and_capture());
                }
                state.drag = Some((id, at.x, self.amounts[s][t]));
                Some(canvas::Action::publish(Message::Begin(id)).and_capture())
            }
            Event::Mouse(mouse::Event::CursorMoved { .. }) => {
                let (id, from, at_start) = state.drag?;
                let x = cursor.position()?.x - bounds.x;
                // The whole range in 240 points of travel, or ten times that with shift.
                let travel = if state.shift { 2400.0 } else { 240.0 };
                let mut amount = (at_start + 2.0 * (x - from) / travel).clamp(-1.0, 1.0);
                // Whole per cents, and a little stickiness at nothing.
                amount = (amount * if state.shift { 1000.0 } else { 100.0 }).round() / if state.shift { 1000.0 } else { 100.0 };
                Some(canvas::Action::publish(Message::Set(id, amount as f64)).and_capture())
            }
            Event::Mouse(mouse::Event::ButtonReleased(mouse::Button::Left)) => {
                let (id, _, _) = state.drag.take()?;
                Some(canvas::Action::publish(Message::End(id)).and_capture())
            }
            _ => None,
        }
    }

    fn draw(&self, state: &MatrixState, renderer: &iced_baseview::widget::Renderer, _theme: &Theme, bounds: Rectangle, cursor: mouse::Cursor) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        let (w, h) = (self.column_width(bounds), self.row_height(bounds));
        let hover = cursor.position_in(bounds).and_then(|at| self.cell_at(at, bounds));
        let held = state.drag.and_then(|(id, _, _)| params::cell_of(id));
        // Column heads, each in its source's colour.
        for (c, &s) in self.columns.iter().enumerate() {
            let x = LABELS + w * (c as f32 + 0.5);
            frame.fill_text(label_text(SOURCE_SHORT[s], Point::new(x, 9.0), 11.0, SOURCE_COLOURS[s], alignment::Horizontal::Center));
            frame.fill_rectangle(Point::new(LABELS + w * c as f32 + 5.0, HEAD - 4.0), Size::new(w - 10.0, 2.0), Color { a: 0.55, ..SOURCE_COLOURS[s] });
        }
        for t in 0..target::COUNT {
            let top = self.row_top(t, bounds);
            let mid = top + h / 2.0;
            let lit = hover.is_some_and(|c| c.1 == t) || held.is_some_and(|c| c.1 == t);
            // The group's name beside its first row, the target's beside each.
            if let Some(group) = TARGET_GROUPS.iter().find(|g| g.1 == t) {
                frame.fill_text(label_text(group.0, Point::new(0.0, mid), 9.0, FAINT, alignment::Horizontal::Left));
            }
            frame.fill_text(label_text(TARGET_SHORT[t], Point::new(LABELS - 8.0, mid), 11.0, if lit { TEXT } else { DIM }, alignment::Horizontal::Right));
            for (c, &s) in self.columns.iter().enumerate() {
                let x = LABELS + w * c as f32;
                let cell = Rectangle { x: x + 3.0, y: top + 2.0, width: w - 6.0, height: h - 4.0 };
                let here = hover == Some((s, t)) || held == Some((s, t));
                let whole = Path::rounded_rectangle(Point::new(cell.x, cell.y), cell.size(), 3.0.into());
                frame.fill(&whole, if here { TRACK } else { INSET });
                let amount = self.amounts[s][t];
                let centre = cell.x + cell.width / 2.0;
                if amount != 0.0 {
                    // Tinted as deep as the amount is large, with a bar
                    // along the bottom: right of the middle for more,
                    // left for less.
                    let colour = SOURCE_COLOURS[s];
                    frame.fill(&whole, Color { a: 0.14 + 0.3 * amount.abs(), ..colour });
                    let reach = (cell.width / 2.0 - 2.0) * amount.abs().max(0.06);
                    let left = if amount > 0.0 { centre } else { centre - reach };
                    frame.fill_rectangle(Point::new(left, cell.y + cell.height - 3.0), Size::new(reach, 2.0), colour);
                    let hundred = (amount * 1000.0).round() / 10.0;
                    let shown = if hundred.fract() != 0.0 { format!("{hundred:+.1}") } else { format!("{hundred:+.0}") };
                    frame.fill_text(label_text(shown, Point::new(centre, mid - 1.0), 11.0, TEXT, alignment::Horizontal::Center));
                } else if here {
                    frame.fill_rectangle(Point::new(centre - 0.5, cell.y + 5.0), Size::new(1.0, cell.height - 10.0), DIM);
                }
            }
        }
        vec![frame.into_geometry()]
    }

    fn mouse_interaction(&self, state: &MatrixState, bounds: Rectangle, cursor: mouse::Cursor) -> mouse::Interaction {
        let over = cursor.position_in(bounds).and_then(|at| self.cell_at(at, bounds)).is_some();
        if state.drag.is_some() || over {
            mouse::Interaction::ResizingHorizontally
        } else {
            mouse::Interaction::default()
        }
    }
}
