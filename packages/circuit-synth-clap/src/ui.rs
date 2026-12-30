//! The editor, drawn with iced.
//!
//! Laid out after Ableton's Analog and Wavetable. Above, the signal path
//! as two rows, the way it flows: an oscillator, a filter and an amplifier
//! in each, the sub-oscillator and noise between them, and a drawing of
//! how the sources are shared between the filters. Below, the modulation
//! sources (one shown at a time) and the modulation matrix.
//!
//! The matrix shows a few core targets, every target that has a cell set,
//! and the target of whichever control was touched last; that last row
//! goes again when another control is touched, unless a cell in it was
//! set.
//!
//! Two colours carry meaning: orange for what the sound passes through,
//! blue for what modulates it.
//!
//! The editor holds no state of its own beyond what it shows. Values come
//! from `Shared`; what the user does goes back through `Shared::edit`,
//! which also passes it to the host to record.

use crate::presets::user_folder;
use crate::shared::{Edit, Shared};
use circuit_synth::params::{self, source, target, PARAMS};
use circuit_synth::presets::{Preset, EXTENSION, FACTORY};
use iced_baseview::widget::canvas::{self, Canvas, Frame, Geometry, Path, Stroke};
use iced_baseview::core::widget::Id;
use iced_baseview::widget::{button, column, container, mouse_area, operation, pick_list, row, stack, text, text_input, Space};
use iced_baseview::{alignment, mouse, Background, Border, Color, Font, Length, Point, Rectangle, Size, Subscription, Task, Theme};
use std::path::PathBuf;
use std::sync::atomic::Ordering;
use std::sync::Arc;
use std::time::{Duration, Instant};

pub const WIDTH: f32 = 1040.0;
pub const HEIGHT: f32 = 572.0;
/// Width of a knob with its labels, and height of a number box.
const KNOB: f32 = 48.0;
const BOX: f32 = 16.0;
/// Rows of the matrix that fit without scrolling.
const VISIBLE_ROWS: usize = 9;
/// Two presses within this, in one place, are a double-click.
const DOUBLE_CLICK: Duration = Duration::from_millis(350);
/// The field a value is typed into; there is one at most.
const FIELD: Id = Id::new("value");
/// The targets the matrix always shows.
const CORE: [usize; 7] = [target::PITCH, target::A_SHAPE, target::B_SHAPE, target::F1_CUTOFF, target::F1_RESONANCE, target::F2_CUTOFF, target::VOICE_LEVEL];

type Element<'a> = iced_baseview::core::Element<'a, Message, Theme, iced_baseview::widget::Renderer>;

const fn rgb(hex: u32) -> Color {
    Color::from_rgb(((hex >> 16) & 255) as f32 / 255.0, ((hex >> 8) & 255) as f32 / 255.0, (hex & 255) as f32 / 255.0)
}

const BACKGROUND: Color = rgb(0x181818);
const PANEL: Color = rgb(0x2A2A2A);
/// Behind pictures, and behind boxes and drop-downs.
const INSET: Color = rgb(0x141414);
const CONTROL: Color = rgb(0x1C1C1C);
const HOVER: Color = rgb(0x343434);
const TRACK: Color = rgb(0x4A4A4A);
const LINE: Color = rgb(0x3A3A3A);
const TEXT: Color = rgb(0xDCDCDC);
const DIM: Color = rgb(0x9C9C9C);
const FAINT: Color = rgb(0x6A6A6A);
/// What the sound passes through.
const ACCENT: Color = rgb(0xFFA53A);
/// What modulates it.
const MOD: Color = rgb(0x45BEF2);
const SOURCE_SHORT: [&str; source::COUNT] = ["Amp", "Env 2", "Env 3", "LFO 1", "LFO 2", "Vel", "Note", "PB", "Press", "Wheel", "Rand", "Slide", "Macro 1", "Macro 2", "Macro 3", "Macro 4", "Macro 5", "Macro 6"];
/// The sources on the matrix's second page, in the order shown.
const MIDI_COLUMNS: [usize; 7] = [source::VELOCITY, source::KEY, source::BEND, source::PRESSURE, source::SLIDE, source::WHEEL, source::RANDOM];
/// The matrix's pages of sources: envelopes and LFOs, the keyboard's, the macros.
const COLUMNS: [&[usize]; 3] = [&[0, 1, 2, 3, 4], &MIDI_COLUMNS, &[12, 13, 14, 15, 16, 17]];
/// The page of modulation sources that has the macros, after a page each
/// for the envelopes and LFOs.
const MACRO_TAB: usize = 5;
/// The page a source's settings are on, if it has any.
fn tab_of(s: usize) -> Option<usize> {
    if s < MACRO_TAB { Some(s) } else { (s >= source::MACRO1).then_some(MACRO_TAB) }
}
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
    /// Open a field on this control to type its value into.
    Type(u32),
    Typed(String),
    /// Take what was typed, or leave the value as it was.
    TypeDone,
    TypeCancel,
    /// The mouse was pressed somewhere while a field was open, and whether
    /// the field still has the keyboard after that.
    Pressed,
    Focused(bool),
    Load(PresetEntry),
    /// The preset before or after the present one.
    Step(i32),
    SaveName(String),
    /// Open or close the save field.
    Saving(bool),
    Save,
    /// Which modulation source is shown, and which page of the matrix.
    ShowSource(usize),
    ShowColumns(usize),
    /// Show this target's row in the matrix.
    Select(usize),
    /// Move the matrix by so many rows.
    Scroll(i32),
    /// One of the four ready-made routings.
    Route(usize),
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
    /// The page of modulation sources on show (0 to 5), and of the matrix's
    /// columns (`COLUMNS`).
    source_tab: usize,
    columns_tab: usize,
    /// The target touched last: its row is in the matrix for now.
    selected: Option<usize>,
    /// The first row of the matrix on show.
    scroll: usize,
    /// The parameter whose value is being typed, and the text so far.
    typing: Option<(u32, String)>,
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
            selected: None,
            scroll: 0,
            typing: None,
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

    /// Sets the value that was typed, if it can be read as one.
    fn finish_typing(&mut self) {
        let Some((id, typed)) = self.typing.take() else { return };
        let was = self.v(id);
        let p = &PARAMS[id as usize];
        // Left as it was offered, it changes nothing: the text is rounded.
        if typed == p.text(was) {
            return;
        }
        if let Some(value) = p.parse_typed(&typed, was) {
            self.put(id, value);
        }
    }

    /// A whole edit in one.
    fn put(&mut self, id: u32, value: f64) {
        self.shared.edit(Edit::Begin(id));
        self.shared.edit(Edit::Value(id, value));
        self.shared.edit(Edit::End(id));
        self.values[id as usize] = self.shared.value(id as usize);
    }

    pub fn update(&mut self, message: Message) -> Task<Message> {
        // Doing anything else takes what was typed first.
        if !matches!(message, Message::Poll | Message::Typed(_) | Message::TypeCancel | Message::Pressed | Message::Focused(true)) {
            self.finish_typing();
        }
        match message {
            Message::Type(id) => {
                if let Some(t) = params::target_of(id) {
                    self.select(t);
                }
                self.typing = Some((id, PARAMS[id as usize].text(self.v(id))));
                return Task::batch([operation::focus(FIELD), operation::select_all(FIELD)]);
            }
            Message::Typed(typed) => {
                if let Some((_, text)) = &mut self.typing {
                    *text = typed;
                }
            }
            Message::TypeCancel => self.typing = None,
            Message::Pressed if self.typing.is_some() => return operation::is_focused(FIELD).map(Message::Focused),
            Message::TypeDone | Message::Pressed | Message::Focused(_) => {}
            Message::Poll => {
                if self.shared.generation.load(Ordering::Acquire) != self.generation {
                    self.read();
                }
                self.sounding = self.shared.sounding.load(Ordering::Relaxed);
            }
            Message::Begin(id) => {
                self.shared.edit(Edit::Begin(id));
                if let Some(t) = params::target_of(id) {
                    self.select(t);
                }
            }
            Message::Set(id, value) => {
                self.shared.edit(Edit::Value(id, value));
                self.values[id as usize] = self.shared.value(id as usize);
            }
            Message::End(id) => self.shared.edit(Edit::End(id)),
            Message::Put(id, value) => self.put(id, value),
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
            Message::ShowSource(tab) => self.source_tab = tab.min(MACRO_TAB),
            Message::ShowColumns(tab) => self.columns_tab = tab.min(COLUMNS.len() - 1),
            Message::Select(t) => self.select(t),
            Message::Scroll(by) => {
                let last = self.rows().len().saturating_sub(VISIBLE_ROWS) as i32;
                self.scroll = (self.scroll as i32 + by).clamp(0, last) as usize;
            }
            Message::Route(which) => {
                for (id, value) in ROUTES[which.min(3)].1 {
                    self.put(id, value);
                }
            }
        }
        Task::none()
    }

    pub fn subscription(&self) -> Subscription<Message> {
        let poll = iced_baseview::shell::poll_events().map(|_| Message::Poll);
        if self.typing.is_some() {
            Subscription::batch([poll, iced_baseview::event::listen_with(|event, _, _| while_typing(&event))])
        } else {
            poll
        }
    }

    pub fn theme(&self) -> Option<Theme> {
        Some(Theme::custom(
            "Circuit Synth".to_string(),
            iced_baseview::theme::Palette { background: BACKGROUND, text: TEXT, primary: ACCENT, ..iced_baseview::theme::Palette::DARK },
        ))
    }

    fn v(&self, id: u32) -> f64 {
        self.values[id as usize]
    }

    /// Whether the matrix has anything on this target.
    fn modulated(&self, t: usize) -> bool {
        (0..source::COUNT).any(|s| self.v(params::cell(s, t)) != 0.0)
    }

    /// The matrix's rows: the core targets, those with a cell set, and the
    /// one touched last.
    fn rows(&self) -> Vec<usize> {
        (0..target::COUNT).filter(|&t| CORE.contains(&t) || self.selected == Some(t) || self.modulated(t)).collect()
    }

    /// Puts a target's row in the matrix, and in view.
    fn select(&mut self, t: usize) {
        self.selected = Some(t);
        let rows = self.rows();
        let at = rows.iter().position(|&r| r == t).unwrap_or(0);
        if at < self.scroll {
            self.scroll = at;
        } else if at >= self.scroll + VISIBLE_ROWS {
            self.scroll = at + 1 - VISIBLE_ROWS;
        }
    }

    // ------------------------------------------------------------ controls

    fn control(&self, id: u32, look: Look) -> Control {
        let t = params::target_of(id);
        // Of the several controls that set a pitch, only the finest is marked.
        let marks = !matches!(id, params::A_OCTAVE | params::A_SEMI | params::B_OCTAVE | params::B_SEMI | params::BEND_RANGE | params::GLIDE);
        // What modulates is drawn in the modulation colour.
        let tint = if params::modulates(id) { MOD } else { ACCENT };
        Control { id, value: self.v(id), look, tint, modulated: marks && t.is_some_and(|t| self.modulated(t)) }
    }

    /// Whether this control's row is the one touched last.
    fn chosen(&self, id: u32) -> bool {
        self.selected.is_some() && params::target_of(id) == self.selected
    }

    /// The field for typing this parameter's value, if it is open.
    fn field(&self, id: u32, padding: [f32; 2]) -> Option<Element<'_>> {
        let (_, typed) = self.typing.as_ref().filter(|(which, _)| *which == id)?;
        let tint = if params::cell_of(id).is_some() { MOD } else { self.control(id, Look::Box).tint };
        Some(
            text_input("", typed)
                .id(FIELD)
                .on_input(Message::Typed)
                .on_submit(Message::TypeDone)
                .size(10)
                .padding(padding)
                .align_x(alignment::Horizontal::Center)
                .style(move |_, _| text_input::Style {
                    background: Background::Color(INSET),
                    border: Border { radius: 2.0.into(), width: 1.0, color: tint },
                    icon: DIM,
                    placeholder: FAINT,
                    value: TEXT,
                    selection: Color { a: 0.4, ..tint },
                })
                .into(),
        )
    }

    /// A knob with its name above and its value below.
    fn knob(&self, id: u32, name: &'static str) -> Element<'_> {
        let p = &PARAMS[id as usize];
        let dial = Canvas::new(self.control(id, Look::Knob)).width(40).height(32);
        let value = self.field(id, [0.0, 2.0]).unwrap_or_else(|| mouse_area(text(p.text(self.v(id))).size(10).color(TEXT)).on_double_click(Message::Type(id)).into());
        column![text(name).size(10).color(if self.chosen(id) { MOD } else { DIM }), dial, value]
            .spacing(1)
            .width(KNOB)
            .align_x(alignment::Horizontal::Center)
            .into()
    }

    /// A control in a box of its own, or the field while it is typed into.
    fn boxed(&self, id: u32, look: Look, width: Length) -> Element<'_> {
        match self.field(id, [1.5, 2.0]) {
            Some(field) => container(field).width(width).height(BOX).into(),
            None => Canvas::new(self.control(id, look)).width(width).height(BOX).into(),
        }
    }

    /// A number box with its name to the left: drag it up and down.
    fn number(&self, id: u32, name: &'static str, name_width: f32) -> Element<'_> {
        row![
            text(name).size(10).color(if self.chosen(id) { MOD } else { DIM }).width(name_width),
            self.boxed(id, Look::Box, Length::Fill)
        ]
        .align_y(alignment::Vertical::Center)
        .into()
    }

    /// The slider that shares a source between the two filters.
    fn balance(&self, id: u32) -> Element<'_> {
        self.boxed(id, Look::Balance, Length::Fixed(72.0))
    }

    /// A drop-down for a parameter that is one of a list of names.
    fn choice(&self, id: u32, names: &'static [&'static str], width: f32) -> Element<'_> {
        let at = (self.v(id).round().max(0.0) as usize).min(names.len() - 1);
        pick_list(names, Some(names[at]), move |picked: &'static str| Message::Put(id, names.iter().position(|n| *n == picked).unwrap_or(0) as f64))
            .text_size(11)
            .padding([2, 6])
            .width(width)
            .style(pick_style)
            .into()
    }

    /// A button that is lit while a switch is on.
    fn switch(&self, id: u32, name: &'static str) -> Element<'_> {
        let on = self.v(id) >= 0.5;
        let colour = if params::modulates(id) { MOD } else { ACCENT };
        lamp(name, colour, on, Message::Put(id, if on { 0.0 } else { 1.0 }))
    }

    fn oscillator(&self, title: &'static str, base: u32, sync: Option<u32>) -> Element<'_> {
        let model = (self.v(base) as usize).min(params::OSC_MODELS.len() - 1);
        let wave = (self.v(base + 1) as usize).min(params::OSC_WAVES[model].len() - 1);
        let mut head = row![heading(title), self.choice(base, params::OSC_MODELS, 104.0), self.choice(base + 1, params::OSC_WAVES[model], 92.0)]
            .spacing(6)
            .align_y(alignment::Vertical::Center);
        head = head.push(Space::new().width(Length::Fill));
        if let Some(id) = sync {
            head = head.push(self.switch(id, "Sync to A"));
        }
        let picture = Canvas::new(Scope { model, wave, shape: self.v(base + 7) }).width(84).height(60);
        let tuning = column![self.number(base + 2, "Octave", 38.0), self.number(base + 3, "Semi", 38.0), self.number(base + 4, "Fine", 38.0)].spacing(6).width(96);
        let knobs = row![self.knob(base + 7, "Shape"), self.knob(base + 6, "Level")];
        let side = column![self.number(base + 5, "Drift", 26.0), self.balance(base + 8)].spacing(12).width(72);
        let body = row![picture, tuning, knobs, Space::new().width(Length::Fill), side].spacing(8).align_y(alignment::Vertical::Center);
        panel(column![head, body].spacing(6).into(), 388.0)
    }

    fn filter(&self, title: &'static str, base: u32, first: bool) -> Element<'_> {
        let kind = self.v(base) as usize;
        let modes = params::filter_modes(kind);
        let mode = modes[(self.v(base + 1) as usize).min(modes.len() - 1)];
        let head = row![heading(title), self.choice(base, params::FILTER_TYPES, 112.0), self.choice(base + 1, modes, 76.0)].spacing(6).align_y(alignment::Vertical::Center);
        let picture = Canvas::new(Response { on: kind != 0, mode, cutoff: self.v(base + 2), resonance: self.v(base + 3) }).width(Length::Fill).height(60);
        let knobs = row![self.knob(base + 2, "Cutoff"), self.knob(base + 3, "Reso"), self.knob(base + 4, "Drive")];
        let side: Element<'_> = if first {
            column![text("To F2").size(10).color(if self.chosen(params::F1_TO_F2) { MOD } else { DIM }), self.boxed(params::F1_TO_F2, Look::Box, Length::Fill)]
                .spacing(3)
                .width(60)
                .align_x(alignment::Horizontal::Center)
                .into()
        } else {
            container(self.switch(params::F2_FOLLOW, "Follow")).width(60).align_x(alignment::Horizontal::Center).into()
        };
        let body = row![picture, knobs, side].spacing(8).align_y(alignment::Vertical::Center);
        panel(column![head, body].spacing(6).into(), 344.0)
    }

    fn amp(&self, title: &'static str, base: u32) -> Element<'_> {
        let head = row![heading(title)].height(18).align_y(alignment::Vertical::Center);
        panel(column![head, row![self.knob(base, "Level"), self.knob(base + 1, "Pan")].height(60)].spacing(6).into(), 124.0)
    }

    /// The sub-oscillator and the noise, between the two oscillators.
    fn mix(&self) -> Element<'_> {
        use params::*;
        let sub = row![heading("SUB"), self.knob(SUB_LEVEL, "Level"), container(self.number(SUB_OCTAVE, "Oct", 24.0)).width(56)]
            .spacing(6)
            .align_y(alignment::Vertical::Center);
        let noise = row![heading("NOISE"), self.knob(NOISE_LEVEL, "Level"), self.knob(NOISE_COLOR, "Color"), self.balance(NOISE_ROUTE)].spacing(6).align_y(alignment::Vertical::Center);
        container(row![sub, Space::new().width(Length::Fill), noise].align_y(alignment::Vertical::Center))
            .padding([5, 8])
            .width(388)
            .height(70)
            .style(panel_style)
            .into()
    }

    /// How the sources reach the filters and the amplifiers, drawn, with
    /// the four usual arrangements a click away.
    fn routing(&self) -> Element<'_> {
        use params::*;
        let now = [self.v(A_ROUTE), self.v(B_ROUTE), self.v(NOISE_ROUTE), self.v(F1_TO_F2)];
        let mut ready = column![].spacing(4);
        for pair in [[0usize, 1], [2, 3]] {
            let mut line = row![].spacing(4);
            for which in pair {
                let lit = ROUTES[which].1.iter().zip(now).all(|((_, want), have)| (want - have).abs() < 1e-6);
                line = line.push(container(lamp(ROUTES[which].0, ACCENT, lit, Message::Route(which))).width(62));
            }
            ready = ready.push(line);
        }
        let flow = Canvas::new(Flow {
            routes: [now[0] as f32, now[1] as f32, now[2] as f32],
            levels: [self.v(A_LEVEL).max(self.v(SUB_LEVEL)) as f32, self.v(B_LEVEL) as f32, self.v(NOISE_LEVEL) as f32],
            to_f2: now[3] as f32,
            filters: [self.v(F1_TYPE) >= 0.5, self.v(F2_TYPE) >= 0.5],
            follow: self.v(F2_FOLLOW) >= 0.5,
            amps: [self.v(AMP1_LEVEL) as f32, self.v(AMP2_LEVEL) as f32],
        })
        .width(Length::Fill)
        .height(Length::Fill);
        container(row![column![heading("ROUTING"), ready].spacing(5), flow].spacing(12).align_y(alignment::Vertical::Center))
            .padding([5, 8])
            .width(472)
            .height(70)
            .style(panel_style)
            .into()
    }

    fn global(&self) -> Element<'_> {
        use params::*;
        let numbers = column![
            self.number(VOICES, "Voices", 44.0),
            self.number(GLIDE, "Glide", 44.0),
            self.number(BEND_RANGE, "Bend", 44.0),
            self.number(SPREAD, "Spread", 44.0),
        ]
        .spacing(6);
        let voices = if self.sounding == 1 { "1 voice".to_string() } else { format!("{} voices", self.sounding) };
        container(
            column![
                heading("GLOBAL"),
                container(self.knob(VOLUME, "Volume")).width(Length::Fill).align_x(alignment::Horizontal::Center),
                numbers,
                self.switch(OVERLAP, "Overlap"),
                Space::new().height(Length::Fill),
                text(voices).size(10).color(if self.sounding > 0 { ACCENT } else { FAINT }),
            ]
            .spacing(10),
        )
        .padding(8)
        .width(160)
        .height(Length::Fill)
        .style(panel_style)
        .into()
    }

    /// The modulation sources, one on show at a time.
    fn sources(&self) -> Element<'_> {
        let mut tabs = row![].spacing(3);
        for (i, name) in ["AMP", "ENV 2", "ENV 3", "LFO 1", "LFO 2", "MACROS"].into_iter().enumerate() {
            tabs = tabs.push(lamp(name, MOD, i == self.source_tab, Message::ShowSource(i)));
        }
        let body: Element<'_> = if self.source_tab < 3 {
            let base = [params::AENV_ATTACK, params::ENV2_ATTACK, params::ENV3_ATTACK][self.source_tab];
            let linear = self.v(base + 4) >= 0.5;
            let slope = column![
                container(lamp("Exp", MOD, !linear, Message::Put(base + 4, 0.0))).width(38),
                container(lamp("Lin", MOD, linear, Message::Put(base + 4, 1.0))).width(38),
            ]
            .spacing(4);
            let shape = Canvas::new(Curve { a: self.v(base), d: self.v(base + 1), s: self.v(base + 2), r: self.v(base + 3), linear }).width(Length::Fill).height(Length::Fill);
            let knobs = row![self.knob(base, "Attack"), self.knob(base + 1, "Decay"), self.knob(base + 2, "Sustain"), self.knob(base + 3, "Release")];
            row![shape, slope, knobs].spacing(10).align_y(alignment::Vertical::Center).into()
        } else if self.source_tab == MACRO_TAB {
            let knobs = (0..params::MACRO_COUNT as u32).map(|i| self.knob(params::MACROS + i, params::SOURCES[source::MACRO1 + i as usize]));
            container(row(knobs).spacing(28)).center_x(Length::Fill).center_y(Length::Fill).into()
        } else {
            let base = [params::LFO1_SHAPE, params::LFO2_SHAPE][self.source_tab - 3];
            let shape = Canvas::new(Wave { shape: self.v(base) as usize, amount: self.v(base + 2) }).width(Length::Fill).height(Length::Fill);
            let knobs = row![self.knob(base + 1, "Rate"), self.knob(base + 2, "Amount"), self.knob(base + 3, "Attack")];
            let side = column![self.choice(base, params::LFO_SHAPES, 92.0), self.switch(base + 4, "Retrigger")].spacing(8).width(92);
            row![shape, side, knobs].spacing(10).align_y(alignment::Vertical::Center).into()
        };
        // Where the matrix sends the source on show.
        let macros = self.source_tab == MACRO_TAB;
        let on_show = if macros { source::MACRO1..source::COUNT } else { self.source_tab..self.source_tab + 1 };
        let sent: Vec<String> = on_show
            .flat_map(|s| (0..target::COUNT).map(move |t| (s, t)))
            .filter(|&(s, t)| self.v(params::cell(s, t)) != 0.0)
            .map(|(s, t)| {
                let which = if macros { format!("{}: ", s - source::MACRO1 + 1) } else { String::new() };
                format!("{which}{} {:+.0}", params::TARGETS[t].0, 100.0 * self.v(params::cell(s, t)))
            })
            .collect();
        let mut about = match (self.source_tab, sent.is_empty()) {
            (0, true) => "shapes each note's level".to_string(),
            (0, false) => format!("each note's level, and  {}", sent[..sent.len().min(2)].join("  ·  ")),
            (_, true) => "not sent anywhere yet".to_string(),
            (_, false) => sent[..sent.len().min(2)].join("  ·  "),
        };
        let shown = 2;
        if sent.len() > shown {
            about += &format!("  ·  {} more", sent.len() - shown);
        }
        let head = row![tabs, Space::new().width(Length::Fill), text(about).size(10).color(DIM)].align_y(alignment::Vertical::Center).height(18);
        container(column![head, body].spacing(6)).padding(8).width(520).height(Length::Fill).style(panel_style).into()
    }

    fn matrix(&self) -> Element<'_> {
        let head = row![
            lamp("MATRIX", MOD, self.columns_tab == 0, Message::ShowColumns(0)),
            lamp("MIDI", MOD, self.columns_tab == 1, Message::ShowColumns(1)),
            lamp("MACROS", MOD, self.columns_tab == 2, Message::ShowColumns(2)),
            Space::new().width(Length::Fill),
            text("touch a control to add its row  ·  drag a cell, or double-click to type").size(9).color(FAINT),
        ]
        .spacing(3)
        .height(18)
        .align_y(alignment::Vertical::Center);
        let columns = COLUMNS[self.columns_tab];
        let all = self.rows();
        let scroll = self.scroll.min(all.len().saturating_sub(VISIBLE_ROWS));
        let shown = &all[scroll..(scroll + VISIBLE_ROWS).min(all.len())];
        // Over the cell being typed into, the field. The grid stays the
        // first of the two throughout, so that it keeps its state.
        let mut over: Element<'_> = Space::new().into();
        for (r, &t) in shown.iter().enumerate() {
            for (c, &s) in columns.iter().enumerate() {
                if let Some(field) = self.field(params::cell(s, t), [2.0, 2.0]) {
                    let mut cells = row![];
                    for _ in 0..c {
                        cells = cells.push(Space::new().width(Length::Fill));
                    }
                    cells = cells.push(container(field).width(Length::Fill).padding([0.0, 1.5]));
                    for _ in c + 1..columns.len() {
                        cells = cells.push(Space::new().width(Length::Fill));
                    }
                    over = container(cells).padding(iced_baseview::Padding { top: HEAD + ROW * r as f32 + 1.5, right: GUTTER, bottom: 0.0, left: LABELS }).into();
                }
            }
        }
        let rows = shown
            .iter()
            .map(|&t| {
                let mut amounts = [0.0f32; source::COUNT];
                for (s, amount) in amounts.iter_mut().enumerate() {
                    *amount = self.v(params::cell(s, t)) as f32;
                }
                (t, amounts)
            })
            .collect();
        let grid = Canvas::new(Matrix { columns, rows, selected: self.selected, total: all.len(), scroll, source_tab: self.source_tab }).width(Length::Fill).height(Length::Fill);
        container(column![head, stack![grid, over]].spacing(6)).padding(8).width(Length::Fill).height(Length::Fill).style(panel_style).into()
    }

    fn preset_bar(&self) -> Element<'_> {
        let current = self.presets.iter().find(|p| p.name == self.preset_name).cloned();
        let small = |name: &'static str, message: Message| button(text(name).size(11).color(TEXT)).padding([2, 8]).on_press(message).style(button_style);
        let mut bar = row![
            text("CIRCUIT SYNTH").size(12).font(BOLD).color(TEXT),
            Space::new().width(12),
            small("<", Message::Step(-1)),
            pick_list(self.presets.as_slice(), current, Message::Load).placeholder("preset").text_size(11).padding([2, 8]).width(220).style(pick_style),
            small(">", Message::Step(1)),
        ]
        .spacing(4)
        .align_y(alignment::Vertical::Center);
        if self.saving {
            bar = bar
                .push(text_input("name", &self.save_name).on_input(Message::SaveName).on_submit(Message::Save).size(11).padding([2, 6]).width(170))
                .push(small("Save", Message::Save))
                .push(small("Cancel", Message::Saving(false)));
        } else {
            bar = bar.push(small("Save as...", Message::Saving(true)));
        }
        bar = bar.push(text(self.note.as_str()).size(11).color(ACCENT));
        container(bar).height(24).padding([0, 4]).align_y(alignment::Vertical::Center).into()
    }

    pub fn view(&self) -> Element<'_> {
        use params::*;
        let gap = 4;
        let top = row![self.oscillator("OSC A", A_MODEL, None), self.filter("FILTER 1", F1_TYPE, true), self.amp("AMP 1", AMP1_LEVEL)].spacing(gap);
        let middle = row![self.mix(), self.routing()].spacing(gap);
        let bottom = row![self.oscillator("OSC B", B_MODEL, Some(B_SYNC)), self.filter("FILTER 2", F2_TYPE, false), self.amp("AMP 2", AMP2_LEVEL)].spacing(gap);
        let path = row![column![top, middle, bottom].spacing(gap), self.global()].spacing(gap).height(278);
        let modulation = row![self.sources(), self.matrix()].spacing(gap).height(Length::Fill);
        container(column![self.preset_bar(), path, modulation].spacing(gap).padding(6))
            .width(Length::Fill)
            .height(Length::Fill)
            .style(|_| container::Style { background: Some(Background::Color(BACKGROUND)), ..Default::default() })
            .into()
    }
}

/// What matters of an event while a value is being typed.
fn while_typing(event: &iced_baseview::Event) -> Option<Message> {
    use iced_baseview::keyboard::{key::Named, Event, Key};
    match event {
        iced_baseview::Event::Mouse(mouse::Event::ButtonPressed(_)) => Some(Message::Pressed),
        iced_baseview::Event::Keyboard(Event::KeyPressed { key: Key::Named(Named::Escape), .. }) => Some(Message::TypeCancel),
        _ => None,
    }
}

/// The four ready-made routings, as Analog has them: a name, and what each
/// sets the three source balances and Filter 1's To F2 to.
const ROUTES: [(&str, [(u32, f64); 4]); 4] = {
    use params::{A_ROUTE as A, B_ROUTE as B, F1_TO_F2 as TO, NOISE_ROUTE as N};
    [
        // An oscillator through each filter, side by side.
        ("Parallel", [(A, 0.0), (B, 1.0), (N, 0.5), (TO, 0.0)]),
        // Everything through both filters, side by side.
        ("Split", [(A, 0.5), (B, 0.5), (N, 0.5), (TO, 0.0)]),
        // Everything through Filter 1 alone.
        ("Single", [(A, 0.0), (B, 0.0), (N, 0.0), (TO, 0.0)]),
        // Everything through Filter 1 and then Filter 2.
        ("Serial", [(A, 0.0), (B, 0.0), (N, 0.0), (TO, 1.0)]),
    ]
};

// ---------------------------------------------------------------- pieces

fn heading<'a>(title: &'static str) -> Element<'a> {
    text(title).size(10).font(BOLD).color(TEXT).into()
}

fn panel_style(_theme: &Theme) -> container::Style {
    container::Style { background: Some(Background::Color(PANEL)), border: Border { radius: 3.0.into(), ..Default::default() }, ..Default::default() }
}

/// A box for one part of the synth.
fn panel<'a>(content: Element<'a>, width: f32) -> Element<'a> {
    container(content).padding(8).width(width).height(100).style(panel_style).into()
}

/// A small button, lit in a colour when what it stands for is on.
fn lamp<'a>(name: &'static str, colour: Color, lit: bool, message: Message) -> Element<'a> {
    button(text(name).size(10).font(BOLD).color(if lit { INSET } else { DIM }).width(Length::Fill).center())
        .padding([2, 7])
        .width(Length::Shrink)
        .on_press(message)
        .style(move |_, status| button::Style {
            background: Some(Background::Color(if lit {
                colour
            } else if matches!(status, button::Status::Hovered) {
                HOVER
            } else {
                CONTROL
            })),
            border: Border { radius: 2.0.into(), ..Default::default() },
            ..Default::default()
        })
        .into()
}

fn button_style(_theme: &Theme, status: button::Status) -> button::Style {
    button::Style {
        background: Some(Background::Color(if matches!(status, button::Status::Hovered | button::Status::Pressed) { HOVER } else { PANEL })),
        text_color: TEXT,
        border: Border { radius: 2.0.into(), ..Default::default() },
        ..Default::default()
    }
}

fn pick_style(_theme: &Theme, status: pick_list::Status) -> pick_list::Style {
    pick_list::Style {
        text_color: TEXT,
        placeholder_color: DIM,
        handle_color: DIM,
        background: Background::Color(if matches!(status, pick_list::Status::Hovered | pick_list::Status::Opened { .. }) { HOVER } else { CONTROL }),
        border: Border { radius: 2.0.into(), width: 0.0, color: LINE },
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

/// A dark well for a picture.
fn well(frame: &mut Frame, size: Size) {
    frame.fill(&Path::rounded_rectangle(Point::ORIGIN, size, 2.0.into()), INSET);
}

// --------------------------------------------------------------- controls

/// How a control is drawn and dragged.
#[derive(Clone, Copy, PartialEq)]
enum Look {
    /// A dial: drag up and down.
    Knob,
    /// A box with the value written in it, filling as the value rises:
    /// drag up and down.
    Box,
    /// A slider from Filter 1 to Filter 2: drag sideways.
    Balance,
}

/// A parameter's control. Hold shift while dragging for fine steps,
/// double-click to type a value, click with command (control elsewhere than
/// on a Mac) for the default, or scroll. A blue dot marks one that the matrix
/// is moving.
struct Control {
    id: u32,
    value: f64,
    look: Look,
    /// The colour its value is drawn in.
    tint: Color,
    modulated: bool,
}

#[derive(Default)]
struct ControlState {
    /// Where a drag began: the pointer's place along the drag's axis, and
    /// the value (0 to 1) then, read at the first movement: the press may
    /// have finished a typed value.
    drag: Option<(f32, Option<f64>)>,
    last_press: Option<Instant>,
    shift: bool,
    command: bool,
}

impl Control {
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
        let value = p.min + (p.max - p.min) * fraction.clamp(0.0, 1.0);
        if p.stepped() {
            value.round()
        } else {
            value
        }
    }

    /// Where the pointer is along the axis this control is dragged on,
    /// growing in the direction that raises the value.
    fn along(&self, at: Point) -> f32 {
        if self.look == Look::Balance {
            at.x
        } else {
            -at.y
        }
    }
}

impl canvas::Program<Message> for Control {
    type State = ControlState;

    fn update(&self, state: &mut ControlState, event: &iced_baseview::Event, bounds: Rectangle, cursor: mouse::Cursor) -> Option<canvas::Action<Message>> {
        use iced_baseview::{keyboard, Event};
        match event {
            Event::Keyboard(keyboard::Event::ModifiersChanged(modifiers)) => {
                state.shift = modifiers.shift();
                state.command = modifiers.command();
                None
            }
            Event::Mouse(mouse::Event::ButtonPressed(mouse::Button::Left)) => {
                let position = cursor.position_over(bounds)?;
                if state.command {
                    state.last_press = None;
                    return Some(canvas::Action::publish(Message::Put(self.id, self.param().default)).and_capture());
                }
                let now = Instant::now();
                if state.last_press.replace(now).is_some_and(|t| now.duration_since(t) < DOUBLE_CLICK) {
                    state.last_press = None;
                    state.drag = None;
                    return Some(canvas::Action::publish(Message::Type(self.id)).and_capture());
                }
                state.drag = Some((self.along(position), None));
                Some(canvas::Action::publish(Message::Begin(self.id)).and_capture())
            }
            Event::Mouse(mouse::Event::CursorMoved { .. }) => {
                let (from, at_start) = state.drag.as_mut()?;
                let (from, at_start) = (*from, *at_start.get_or_insert(self.fraction()));
                let at = self.along(cursor.position()?);
                if at != from {
                    // A press that moves is a drag, not half a double-click.
                    state.last_press = None;
                }
                // The whole range in 150 points of travel (90 for the
                // short slider), or ten times that with shift.
                let travel = if self.look == Look::Balance { 90.0 } else { 150.0 } * if state.shift { 10.0 } else { 1.0 };
                let fraction = at_start + ((at - from) / travel) as f64;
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
                let value = if p.stepped() { (self.value + lines.signum() as f64).clamp(p.min, p.max) } else { self.value_at(self.fraction() + lines as f64 * 0.02) };
                Some(canvas::Action::publish(Message::Put(self.id, value)).and_capture())
            }
            _ => None,
        }
    }

    fn draw(&self, state: &ControlState, renderer: &iced_baseview::widget::Renderer, _theme: &Theme, bounds: Rectangle, cursor: mouse::Cursor) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        let lit = state.drag.is_some() || cursor.is_over(bounds);
        let p = self.param();
        let f = self.fraction() as f32;
        // A parameter with zero inside its range fills from zero outward.
        let zero = if p.min < 0.0 && p.max > 0.0 { (-p.min / (p.max - p.min)) as f32 } else { 0.0 };
        let (lo, hi) = (zero.min(f), zero.max(f));
        let (w, h) = (bounds.width, bounds.height);
        match self.look {
            Look::Knob => {
                let centre = Point::new(w / 2.0, 15.5);
                let radius = 12.0;
                // Three quarters of a turn, open at the bottom.
                let (start, sweep) = (0.75 * std::f32::consts::PI, 1.5 * std::f32::consts::PI);
                let arc = |from: f32, to: f32| {
                    Path::new(|b| {
                        b.arc(canvas::path::Arc { center: centre, radius, start_angle: iced_baseview::Radians(from), end_angle: iced_baseview::Radians(to) });
                    })
                };
                let stroke = |colour: Color| Stroke::default().with_color(colour).with_width(3.0);
                frame.stroke(&arc(start, start + sweep), stroke(if lit { rgb(0x5A5A5A) } else { TRACK }));
                if hi - lo > 0.003 {
                    frame.stroke(&arc(start + sweep * lo, start + sweep * hi), stroke(self.tint));
                }
                let angle = start + sweep * f;
                let at = |r: f32| Point::new(centre.x + r * angle.cos(), centre.y + r * angle.sin());
                frame.stroke(&Path::line(at(3.0), at(radius - 3.5)), Stroke::default().with_color(TEXT).with_width(1.8).with_line_cap(canvas::LineCap::Round));
                if self.modulated {
                    // In the gap at the bottom of the arc.
                    frame.fill(&Path::circle(Point::new(centre.x, centre.y + radius + 1.0), 2.3), if self.tint == MOD { TEXT } else { MOD });
                }
            }
            Look::Box => {
                frame.fill(&Path::rounded_rectangle(Point::ORIGIN, bounds.size(), 2.0.into()), if lit { rgb(0x242424) } else { CONTROL });
                if hi - lo > 0.003 {
                    frame.fill_rectangle(Point::new(1.0 + (w - 2.0) * lo, 1.0), Size::new((w - 2.0) * (hi - lo), h - 2.0), Color { a: 0.34, ..self.tint });
                }
                frame.fill_text(label_text(p.text(self.value), Point::new(w / 2.0, h / 2.0), 10.0, TEXT, alignment::Horizontal::Center));
                if self.modulated {
                    frame.fill(&Path::circle(Point::new(w - 5.0, h / 2.0), 2.0), MOD);
                }
            }
            Look::Balance => {
                let (left, right, y) = (17.0, w - 17.0, h / 2.0);
                frame.fill_text(label_text("F1", Point::new(0.0, y), 10.0, if f < 0.995 { TEXT } else { FAINT }, alignment::Horizontal::Left));
                frame.fill_text(label_text("F2", Point::new(w, y), 10.0, if f > 0.005 { TEXT } else { FAINT }, alignment::Horizontal::Right));
                frame.fill(&Path::rounded_rectangle(Point::new(left, y - 2.0), Size::new(right - left, 4.0), 2.0.into()), if self.modulated { Color { a: 0.55, ..MOD } } else { TRACK });
                let x = left + 3.0 + (right - left - 6.0) * f;
                frame.fill(&Path::rounded_rectangle(Point::new(x - 3.0, y - 6.0), Size::new(6.0, 12.0), 1.5.into()), if lit { rgb(0xFFBE6E) } else { ACCENT });
            }
        }
        vec![frame.into_geometry()]
    }

    fn mouse_interaction(&self, state: &ControlState, bounds: Rectangle, cursor: mouse::Cursor) -> mouse::Interaction {
        if state.drag.is_none() && !cursor.is_over(bounds) {
            mouse::Interaction::default()
        } else if self.look == Look::Balance {
            mouse::Interaction::ResizingHorizontally
        } else {
            mouse::Interaction::ResizingVertically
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
    frame.stroke(&line, Stroke::default().with_color(colour).with_width(1.5).with_line_join(canvas::LineJoin::Round));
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
        let area = Rectangle { x: 6.0, y: 9.0, width: bounds.width - 12.0, height: bounds.height - 18.0 };
        // Two cycles, a hair inside the edges so that steps show.
        trace(&mut frame, area, ACCENT, 240, |x| 0.92 * self.at(2.0 * x + 0.001));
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
            resonant((0.0, x / q)).powf(order / 2.0)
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
        let area = Rectangle { x: 4.0, y: 4.0, width: bounds.width - 8.0, height: bounds.height - 8.0 };
        if !self.on {
            frame.fill_text(label_text("off: bypassed", Point::new(bounds.width / 2.0, bounds.height / 2.0), 9.0, FAINT, alignment::Horizontal::Center));
            return vec![frame.into_geometry()];
        }
        // From +24 dB at the top to -48 dB at the bottom; 0 dB a third down.
        let y_of = |db: f64| area.y + area.height * ((24.0 - db.clamp(-48.0, 24.0)) / 72.0) as f32;
        let samples = 140;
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
        frame.fill(&fill, Color { a: 0.14, ..ACCENT });
        frame.stroke(&line, Stroke::default().with_color(ACCENT).with_width(1.5).with_line_join(canvas::LineJoin::Round));
        vec![frame.into_geometry()]
    }
}

/// How the sources reach the filters, the filters the amplifiers, and the
/// amplifiers the output: a line for every path, as bright as the share
/// of the signal that takes it.
struct Flow {
    /// Share sent to Filter 2 by oscillator A (and its sub), oscillator B, the noise.
    routes: [f32; 3],
    /// How loud each of those three is.
    levels: [f32; 3],
    to_f2: f32,
    /// Whether each filter is on (an off filter passes the signal through).
    filters: [bool; 2],
    follow: bool,
    amps: [f32; 2],
}

impl canvas::Program<Message> for Flow {
    type State = ();

    fn draw(&self, _state: &(), renderer: &iced_baseview::widget::Renderer, _theme: &Theme, bounds: Rectangle, _cursor: mouse::Cursor) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        let (w, h) = (bounds.width, bounds.height);
        let (top, middle, bottom) = (9.0, h / 2.0, h - 9.0);
        let node = Size::new(40.0, 15.0);
        // Left edges of the four columns: sources, filters, amplifiers, output.
        let xs = [0.0, w * 0.36, w * 0.64, w - 30.0];
        let mut path = |from: Point, to: Point, share: f32| {
            frame.stroke(&Path::line(from, to), Stroke::default().with_color(LINE).with_width(1.0));
            if share > 0.004 {
                frame.stroke(&Path::line(from, to), Stroke::default().with_color(Color { a: 0.25 + 0.75 * share.min(1.0), ..ACCENT }).with_width(1.6));
            }
        };
        // Sources to filters.
        let sources = [top, bottom, middle];
        for (i, &y) in sources.iter().enumerate() {
            let on = if self.levels[i] > 0.0 { 1.0 } else { 0.0 };
            let from = Point::new(xs[0] + node.width, y);
            path(from, Point::new(xs[1], top), on * (1.0 - self.routes[i]));
            path(from, Point::new(xs[1], bottom), on * self.routes[i]);
        }
        let any = |filter: usize| (0..3).any(|i| self.levels[i] > 0.0 && if filter == 0 { self.routes[i] < 1.0 } else { self.routes[i] > 0.0 });
        let fed = [any(0), any(1) || (any(0) && self.to_f2 > 0.0)];
        // Filter 1 on to Filter 2, and each filter to its amplifier.
        let between = xs[1] + node.width / 2.0;
        path(Point::new(between, top + node.height / 2.0), Point::new(between, bottom - node.height / 2.0), if fed[0] { self.to_f2 } else { 0.0 });
        path(Point::new(xs[1] + node.width, top), Point::new(xs[2], top), if fed[0] { 1.0 - self.to_f2 } else { 0.0 });
        path(Point::new(xs[1] + node.width, bottom), Point::new(xs[2], bottom), if fed[1] { 1.0 } else { 0.0 });
        // Amplifiers to the output.
        let out = Point::new(xs[3], middle);
        path(Point::new(xs[2] + node.width, top), out, if fed[0] && self.to_f2 < 1.0 { self.amps[0] } else { 0.0 });
        path(Point::new(xs[2] + node.width, bottom), out, if fed[1] { self.amps[1] } else { 0.0 });

        let mut label = |name: &str, x: f32, y: f32, live: bool, hollow: bool| {
            let corner = Point::new(x, y - node.height / 2.0);
            let shape = Path::rounded_rectangle(corner, node, 2.0.into());
            frame.fill(&shape, if hollow { PANEL } else { CONTROL });
            if hollow {
                frame.stroke(&shape, Stroke::default().with_color(LINE).with_width(1.0));
            }
            frame.fill_text(label_text(name, Point::new(x + node.width / 2.0, y), 9.0, if live { TEXT } else { FAINT }, alignment::Horizontal::Center));
        };
        label("OSC A", xs[0], top, self.levels[0] > 0.0, false);
        label("NOISE", xs[0], middle, self.levels[2] > 0.0, false);
        label("OSC B", xs[0], bottom, self.levels[1] > 0.0, false);
        label("FIL 1", xs[1], top, fed[0], !self.filters[0]);
        label("FIL 2", xs[1], bottom, fed[1], !self.filters[1]);
        label("AMP 1", xs[2], top, fed[0] && self.to_f2 < 1.0 && self.amps[0] > 0.0, false);
        label("AMP 2", xs[2], bottom, fed[1] && self.amps[1] > 0.0, false);
        frame.fill_text(label_text("OUT", Point::new(xs[3] + 5.0, middle), 9.0, DIM, alignment::Horizontal::Left));
        if self.follow {
            frame.fill_text(label_text("follows", Point::new(between + 6.0, middle), 9.0, ACCENT, alignment::Horizontal::Left));
        }
        vec![frame.into_geometry()]
    }
}

/// The shape of an envelope, from its four settings (each 0 to 1).
struct Curve {
    a: f64,
    d: f64,
    s: f64,
    r: f64,
    /// Straight segments, not curved ones.
    linear: bool,
}

impl canvas::Program<Message> for Curve {
    type State = ();

    fn draw(&self, _state: &(), renderer: &iced_baseview::widget::Renderer, _theme: &Theme, bounds: Rectangle, _cursor: mouse::Cursor) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        well(&mut frame, bounds.size());
        let (w, h) = (bounds.width - 16.0, bounds.height - 18.0);
        // A share of the width each for attack, decay, the held note and
        // release, the three timed parts shrinking as their times do.
        let part = w / 4.0;
        let widths = [part * (0.06 + 0.94 * self.a as f32), part * (0.06 + 0.94 * self.d as f32), part, part * (0.06 + 0.94 * self.r as f32)];
        let y = |level: f32| 9.0 + h * (1.0 - level);
        let s = self.s as f32;
        let steps = 18;
        let mut points = vec![Point::new(8.0, y(0.0))];
        let mut x = 8.0;
        // Curved like a capacitor charging and discharging, or straight.
        let fall = |t: f32| if self.linear { 1.0 - t } else { (-4.0 * t).exp() };
        let rise = |t: f32| if self.linear { t } else { (1.0 - (-3.0 * t).exp()) / (1.0 - (-3.0f32).exp()) };
        for i in 1..=steps {
            let t = i as f32 / steps as f32;
            points.push(Point::new(x + widths[0] * t, y(rise(t))));
        }
        x += widths[0];
        for i in 1..=steps {
            let t = i as f32 / steps as f32;
            points.push(Point::new(x + widths[1] * t, y(s + (1.0 - s) * fall(t))));
        }
        x += widths[1];
        points.push(Point::new(x + widths[2], y(s)));
        x += widths[2];
        for i in 1..=steps {
            let t = i as f32 / steps as f32;
            points.push(Point::new(x + widths[3] * t, y(s * fall(t))));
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
        frame.stroke(&Path::line(Point::new(x, 6.0), Point::new(x, bounds.height - 6.0)), Stroke::default().with_color(LINE).with_width(1.0));
        frame.fill(&fill, Color { a: 0.14, ..MOD });
        frame.stroke(&line, Stroke::default().with_color(MOD).with_width(1.6).with_line_join(canvas::LineJoin::Round));
        vec![frame.into_geometry()]
    }
}

/// Two cycles of an LFO's shape, as tall as its amount.
struct Wave {
    shape: usize,
    amount: f64,
}

impl canvas::Program<Message> for Wave {
    type State = ();

    fn draw(&self, _state: &(), renderer: &iced_baseview::widget::Renderer, _theme: &Theme, bounds: Rectangle, _cursor: mouse::Cursor) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        well(&mut frame, bounds.size());
        let area = Rectangle { x: 8.0, y: 10.0, width: bounds.width - 16.0, height: bounds.height - 20.0 };
        frame.stroke(&Path::line(Point::new(area.x, bounds.height / 2.0), Point::new(area.x + area.width, bounds.height / 2.0)), Stroke::default().with_color(LINE).with_width(1.0));
        // Steps that look random but stay put from frame to frame.
        let held = [0.35f32, -0.7, 0.9, -0.2, 0.6, -0.95, 0.1, 0.75];
        // Shown at least a little tall, so the shape can be read at zero.
        let tall = 0.25 + 0.7 * self.amount as f32;
        trace(&mut frame, area, MOD, 300, |x| {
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

/// The modulation matrix: a row for each target on show, a column for
/// each source of the page, the amount in each cell. Drag a cell up or
/// down to set it, with shift for fine steps; double-click to type an
/// amount; click with command (or control) to clear it.
/// A source's name at the top brings that source's settings up; a
/// target's name keeps its row in view.
struct Matrix {
    /// The sources shown, left to right.
    columns: &'static [usize],
    /// The targets shown, top to bottom, each with its amounts by source.
    rows: Vec<(usize, [f32; source::COUNT])>,
    selected: Option<usize>,
    /// Rows in all, and how many are scrolled off the top.
    total: usize,
    scroll: usize,
    /// The source whose settings are on show.
    source_tab: usize,
}

#[derive(Default)]
struct MatrixState {
    /// A drag: the cell's parameter, the pointer's height, the amount then.
    drag: Option<(u32, f32, f32)>,
    /// When and where the last press was, and on which cell.
    last_press: Option<(Instant, Point, u32)>,
    shift: bool,
    command: bool,
}

const LABELS: f32 = 128.0;
const HEAD: f32 = 18.0;
const ROW: f32 = 21.0;
/// Room at the right for the mark that shows how far the rows are scrolled.
const GUTTER: f32 = 7.0;

enum Hit {
    Head(usize),
    Label(usize),
    Cell(usize, usize),
}

impl Matrix {
    fn column_width(&self, bounds: Rectangle) -> f32 {
        (bounds.width - LABELS - GUTTER) / self.columns.len() as f32
    }

    /// What is under a point inside the widget.
    fn hit(&self, at: Point, bounds: Rectangle) -> Option<Hit> {
        let column = (at.x >= LABELS && at.x < bounds.width - GUTTER).then(|| (((at.x - LABELS) / self.column_width(bounds)) as usize).min(self.columns.len() - 1));
        if at.y < HEAD {
            return column.map(|c| Hit::Head(self.columns[c]));
        }
        let (t, _) = *self.rows.get(((at.y - HEAD) / ROW) as usize)?;
        Some(match column {
            Some(c) => Hit::Cell(self.columns[c], t),
            None => Hit::Label(t),
        })
    }
}

impl canvas::Program<Message> for Matrix {
    type State = MatrixState;

    fn update(&self, state: &mut MatrixState, event: &iced_baseview::Event, bounds: Rectangle, cursor: mouse::Cursor) -> Option<canvas::Action<Message>> {
        use iced_baseview::{keyboard, Event};
        match event {
            Event::Keyboard(keyboard::Event::ModifiersChanged(modifiers)) => {
                state.shift = modifiers.shift();
                state.command = modifiers.command();
                None
            }
            Event::Mouse(mouse::Event::ButtonPressed(mouse::Button::Left)) => {
                let at = cursor.position_in(bounds)?;
                // The first press may have moved the rows (the last touched
                // one goes), so the second is told by its place.
                if let Some((when, place, id)) = state.last_press.take() {
                    if when.elapsed() < DOUBLE_CLICK && place.distance(at) < 4.0 && !state.command {
                        state.drag = None;
                        return Some(canvas::Action::publish(Message::Type(id)).and_capture());
                    }
                }
                match self.hit(at, bounds)? {
                    Hit::Head(s) => tab_of(s).map(|tab| canvas::Action::publish(Message::ShowSource(tab)).and_capture()),
                    Hit::Label(t) => Some(canvas::Action::publish(Message::Select(t)).and_capture()),
                    Hit::Cell(s, t) => {
                        let id = params::cell(s, t);
                        if state.command {
                            return Some(canvas::Action::publish(Message::Put(id, 0.0)).and_capture());
                        }
                        state.last_press = Some((Instant::now(), at, id));
                        let amount = self.rows.iter().find(|r| r.0 == t).map_or(0.0, |r| r.1[s]);
                        state.drag = Some((id, at.y, amount));
                        Some(canvas::Action::publish(Message::Begin(id)).and_capture())
                    }
                }
            }
            Event::Mouse(mouse::Event::CursorMoved { .. }) => {
                let (id, from, at_start) = state.drag?;
                let y = cursor.position()?.y - bounds.y;
                if y != from {
                    state.last_press = None;
                }
                // From nothing to everything in 120 points of travel, or
                // ten times that with shift; whole per cents, or tenths.
                let (travel, steps) = if state.shift { (1200.0, 1000.0) } else { (120.0, 100.0) };
                let amount = ((at_start + (from - y) / travel).clamp(-1.0, 1.0) * steps).round() / steps;
                Some(canvas::Action::publish(Message::Set(id, amount as f64)).and_capture())
            }
            Event::Mouse(mouse::Event::ButtonReleased(mouse::Button::Left)) => {
                let (id, _, _) = state.drag.take()?;
                Some(canvas::Action::publish(Message::End(id)).and_capture())
            }
            Event::Mouse(mouse::Event::WheelScrolled { delta }) => {
                cursor.position_over(bounds)?;
                let lines = match delta {
                    mouse::ScrollDelta::Lines { y, .. } | mouse::ScrollDelta::Pixels { y, .. } => *y,
                };
                (lines != 0.0).then(|| canvas::Action::publish(Message::Scroll(if lines > 0.0 { -1 } else { 1 })).and_capture())
            }
            _ => None,
        }
    }

    fn draw(&self, state: &MatrixState, renderer: &iced_baseview::widget::Renderer, _theme: &Theme, bounds: Rectangle, cursor: mouse::Cursor) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        let w = self.column_width(bounds);
        let hover = cursor.position_in(bounds).and_then(|at| self.hit(at, bounds));
        let held = state.drag.and_then(|(id, _, _)| params::cell_of(id));
        let (over_cell, over_head) = match hover {
            Some(Hit::Cell(s, t)) => (Some((s, t)), None),
            Some(Hit::Head(s)) => (None, Some(s)),
            _ => (None, None),
        };
        // The sources' names; the one whose settings are on show is lit.
        for (c, &s) in self.columns.iter().enumerate() {
            let colour = if tab_of(s) == Some(self.source_tab) { MOD } else if over_head == Some(s) && tab_of(s).is_some() { TEXT } else { DIM };
            frame.fill_text(label_text(SOURCE_SHORT[s], Point::new(LABELS + w * (c as f32 + 0.5), 7.0), 10.0, colour, alignment::Horizontal::Center));
        }
        for (r, (t, amounts)) in self.rows.iter().enumerate() {
            let top = HEAD + ROW * r as f32;
            let mid = top + ROW / 2.0;
            let chosen = self.selected == Some(*t);
            let set = amounts.iter().any(|a| *a != 0.0);
            if chosen {
                frame.fill(&Path::rounded_rectangle(Point::new(0.0, top + 1.0), Size::new(bounds.width - GUTTER, ROW - 2.0), 2.0.into()), Color { a: 0.10, ..MOD });
            }
            // A row that is only passing through is written faintly.
            let colour = if chosen { MOD } else if set || CORE.contains(t) { TEXT } else { DIM };
            frame.fill_text(label_text(params::TARGETS[*t].0, Point::new(LABELS - 10.0, mid), 10.0, colour, alignment::Horizontal::Right));
            for (c, &s) in self.columns.iter().enumerate() {
                let cell = Rectangle { x: LABELS + w * c as f32 + 1.5, y: top + 1.5, width: w - 3.0, height: ROW - 3.0 };
                let here = over_cell == Some((s, *t)) || held == Some((s, *t));
                frame.fill(&Path::rounded_rectangle(Point::new(cell.x, cell.y), cell.size(), 2.0.into()), if here { rgb(0x262626) } else { CONTROL });
                let amount = amounts[s];
                if amount != 0.0 {
                    // A bar from the middle: right for more, left for less.
                    let centre = cell.x + cell.width / 2.0;
                    let reach = (cell.width / 2.0 - 1.0) * amount.abs();
                    let left = if amount > 0.0 { centre } else { centre - reach };
                    frame.fill_rectangle(Point::new(left, cell.y + 1.0), Size::new(reach.max(1.0), cell.height - 2.0), Color { a: 0.5, ..MOD });
                    let hundred = (amount * 1000.0).round() / 10.0;
                    let shown = if hundred.fract() != 0.0 { format!("{hundred:+.1}") } else { format!("{hundred:+.0}") };
                    frame.fill_text(label_text(shown, Point::new(centre, mid), 10.0, TEXT, alignment::Horizontal::Center));
                }
            }
        }
        // How far the rows are scrolled, when there are more than fit.
        if self.total > self.rows.len() {
            let track = ROW * self.rows.len() as f32;
            let (size, at) = (track * self.rows.len() as f32 / self.total as f32, track * self.scroll as f32 / self.total as f32);
            frame.fill(&Path::rounded_rectangle(Point::new(bounds.width - 3.0, HEAD + at), Size::new(3.0, size), 1.5.into()), TRACK);
        }
        vec![frame.into_geometry()]
    }

    fn mouse_interaction(&self, state: &MatrixState, bounds: Rectangle, cursor: mouse::Cursor) -> mouse::Interaction {
        match cursor.position_in(bounds).and_then(|at| self.hit(at, bounds)) {
            _ if state.drag.is_some() => mouse::Interaction::ResizingVertically,
            Some(Hit::Cell(..)) => mouse::Interaction::ResizingVertically,
            Some(Hit::Head(s)) if tab_of(s).is_some() => mouse::Interaction::Pointer,
            Some(Hit::Label(_)) => mouse::Interaction::Pointer,
            _ => mouse::Interaction::default(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use iced_baseview::core::clipboard;
    use iced_baseview::core::renderer::Headless;
    use iced_baseview::futures::{executor::block_on, StreamExt};
    use iced_baseview::keyboard::{self, key};
    use iced_baseview::runtime::user_interface::{Cache, UserInterface};
    use iced_baseview::runtime::{task, Action};
    use iced_baseview::Event;

    /// The editor with no window: events go through the real widgets, and
    /// what they ask for is done as the window's loop does it.
    struct Bench {
        editor: Editor,
        renderer: iced_baseview::widget::Renderer,
        cache: Cache,
        at: Point,
    }

    impl Bench {
        fn new() -> Self {
            let shared = Arc::new(Shared::new(std::ptr::null(), Box::new(|| ())));
            let renderer = block_on(<iced_baseview::widget::Renderer as Headless>::new(Font::with_name("Fira Sans"), 16.0.into(), Some("tiny-skia"))).expect("a renderer");
            Bench { editor: Editor::new(shared), renderer, cache: Cache::new(), at: Point::ORIGIN }
        }

        fn event(&mut self, event: Event) {
            let size = Size::new(WIDTH, HEIGHT);
            let listening = self.editor.typing.is_some();
            let mut messages = Vec::new();
            let mut ui = UserInterface::build(self.editor.view(), size, std::mem::take(&mut self.cache), &mut self.renderer);
            let _ = ui.update(&[event.clone()], mouse::Cursor::Available(self.at), &mut self.renderer, &mut clipboard::Null, &mut messages);
            self.cache = ui.into_cache();
            self.handle(messages);
            if let Some(message) = while_typing(&event).filter(|_| listening) {
                self.handle(vec![message]);
            }
        }

        fn handle(&mut self, mut messages: Vec<Message>) {
            while !messages.is_empty() {
                let tasks: Vec<_> = messages.drain(..).map(|m| self.editor.update(m)).collect();
                let mut ui = UserInterface::build(self.editor.view(), Size::new(WIDTH, HEIGHT), std::mem::take(&mut self.cache), &mut self.renderer);
                for mut stream in tasks.into_iter().filter_map(task::into_stream) {
                    while let Some(action) = block_on(stream.next()) {
                        match action {
                            Action::Output(message) => messages.push(message),
                            Action::Widget(operation) => {
                                let mut next = Some(operation);
                                while let Some(mut operation) = next.take() {
                                    ui.operate(&self.renderer, operation.as_mut());
                                    if let iced_baseview::core::widget::operation::Outcome::Chain(more) = operation.finish() {
                                        next = Some(more);
                                    }
                                }
                            }
                            _ => {}
                        }
                    }
                }
                self.cache = ui.into_cache();
            }
        }

        fn click(&mut self, x: f32, y: f32) {
            self.at = Point::new(x, y);
            self.event(Event::Mouse(mouse::Event::CursorMoved { position: self.at }));
            self.event(Event::Mouse(mouse::Event::ButtonPressed(mouse::Button::Left)));
            self.event(Event::Mouse(mouse::Event::ButtonReleased(mouse::Button::Left)));
        }

        fn double_click(&mut self, x: f32, y: f32) {
            self.click(x, y);
            self.click(x, y);
        }

        fn key(&mut self, key: keyboard::Key) {
            let text = if let keyboard::Key::Character(c) = &key { Some(c.clone()) } else { None };
            self.event(Event::Keyboard(keyboard::Event::KeyPressed {
                key: key.clone(),
                modified_key: key,
                physical_key: key::Physical::Unidentified(key::NativeCode::Unidentified),
                location: keyboard::Location::Standard,
                modifiers: keyboard::Modifiers::default(),
                text,
                repeat: false,
            }));
        }

        fn write(&mut self, text: &str) {
            for c in text.chars() {
                self.key(keyboard::Key::Character(c.to_string().into()));
            }
        }

        fn shown(&self, id: u32) -> String {
            PARAMS[id as usize].text(self.editor.shared.value(id as usize))
        }

        /// Where the control that opens a field for `id` is, found by trying.
        fn find(&mut self, id: u32) -> Point {
            let mut ui = UserInterface::build(self.editor.view(), Size::new(WIDTH, HEIGHT), Cache::new(), &mut self.renderer);
            for y in (30..HEIGHT as usize).step_by(8) {
                for x in (6..WIDTH as usize).step_by(10) {
                    let mut messages = Vec::new();
                    let at = Point::new(x as f32, y as f32);
                    let press = [Event::Mouse(mouse::Event::ButtonPressed(mouse::Button::Left))];
                    let _ = ui.update(&press, mouse::Cursor::Available(at), &mut self.renderer, &mut clipboard::Null, &mut messages);
                    if messages.iter().any(|m| matches!(m, Message::Begin(which) | Message::Type(which) if *which == id)) {
                        return at;
                    }
                }
            }
            panic!("no control for {}", PARAMS[id as usize].name);
        }

        /// A picture of the editor, for looking at.
        fn picture(&mut self, path: &str) {
            let mut ui = UserInterface::build(self.editor.view(), Size::new(WIDTH, HEIGHT), std::mem::take(&mut self.cache), &mut self.renderer);
            let theme = self.editor.theme().unwrap();
            ui.draw(&mut self.renderer, &theme, &iced_baseview::core::renderer::Style { text_color: TEXT }, mouse::Cursor::Available(self.at));
            self.cache = ui.into_cache();
            let size = Size::new(2 * WIDTH as u32, 2 * HEIGHT as u32);
            let pixels = self.renderer.screenshot(size, 2.0, BACKGROUND);
            let mut file = format!("P6 {} {} 255\n", size.width, size.height).into_bytes();
            file.extend(pixels.chunks(4).flat_map(|p| [p[0], p[1], p[2]]));
            std::fs::write(path, file).unwrap();
        }
    }

    #[test]
    fn values_can_be_typed() {
        let mut b = Bench::new();
        let cell = params::cell(source::LFO1, target::F1_CUTOFF);
        // A knob, a number box, a balance slider and a matrix cell.
        for (id, typed, want) in [(params::F1_CUTOFF, "800", "800 Hz"), (params::VOICES, "5", "5"), (params::A_ROUTE, "30", "70/30"), (cell, "-25", "-25.0 %")] {
            let at = b.find(id);
            b.double_click(at.x, at.y);
            assert_eq!(b.editor.typing.as_ref().map(|t| t.0), Some(id), "{}", PARAMS[id as usize].name);
            // All of the old text is selected, so typing replaces it.
            b.write(typed);
            if let Ok(folder) = std::env::var("PICTURES") {
                b.picture(&format!("{folder}/typing-{id}.ppm"));
            }
            b.key(keyboard::Key::Named(key::Named::Enter));
            assert!(b.editor.typing.is_none());
            assert_eq!(b.shown(id), want);
        }
    }

    #[test]
    fn an_envelope_can_be_made_linear() {
        let mut b = Bench::new();
        // Env 2 is on show; its Lin button is somewhere left of the knobs.
        let attack = b.find(params::ENV2_ATTACK);
        for y in (330..HEIGHT as usize).step_by(8) {
            b.click(attack.x - 34.0, y as f32);
        }
        assert_eq!(b.shown(params::ENV2_SLOPE), "linear");
        assert_eq!(b.shown(params::AENV_SLOPE), "exponential");
        if let Ok(folder) = std::env::var("PICTURES") {
            b.picture(&format!("{folder}/linear.ppm"));
        }
    }

    #[test]
    fn macros_have_a_page_of_knobs_and_one_of_cells() {
        let mut b = Bench::new();
        let _ = b.editor.update(Message::ShowSource(MACRO_TAB));
        let _ = b.editor.update(Message::ShowColumns(2));
        let (third, cell) = (params::MACROS + 2, params::cell(source::MACRO1 + 2, target::F1_CUTOFF));
        for (id, typed, want) in [(third, "-50", "-50 %"), (cell, "40", "+40.0 %")] {
            let at = b.find(id);
            b.double_click(at.x, at.y);
            b.write(typed);
            b.key(keyboard::Key::Named(key::Named::Enter));
            assert_eq!(b.shown(id), want);
        }
        for i in 0..params::MACRO_COUNT {
            b.find(params::MACROS + i as u32);
            b.find(params::cell(source::MACRO1 + i, target::PITCH));
        }
        if let Ok(folder) = std::env::var("PICTURES") {
            b.picture(&format!("{folder}/macros.ppm"));
        }
    }

    #[test]
    fn typing_ends_as_expected() {
        let mut b = Bench::new();
        let (cutoff, reso) = (b.find(params::F1_CUTOFF), b.find(params::F1_RESONANCE));
        let before = b.shown(params::F1_CUTOFF);
        // Escape leaves the value alone, as does what makes no sense.
        b.double_click(cutoff.x, cutoff.y);
        b.write("800");
        b.key(keyboard::Key::Named(key::Named::Escape));
        assert!(b.editor.typing.is_none());
        b.double_click(cutoff.x, cutoff.y);
        b.write("what");
        b.key(keyboard::Key::Named(key::Named::Enter));
        assert_eq!(b.shown(params::F1_CUTOFF), before);
        // A press on another control takes what was typed, as does one on nothing.
        b.double_click(cutoff.x, cutoff.y);
        b.write("800");
        b.click(reso.x, reso.y);
        assert_eq!(b.shown(params::F1_CUTOFF), "800 Hz");
        b.double_click(cutoff.x, cutoff.y);
        b.write("1.5k");
        b.click(2.0, 2.0);
        assert!(b.editor.typing.is_none());
        assert_eq!(b.shown(params::F1_CUTOFF), "1.50 kHz");
        // With command held, a click goes back to the default.
        b.event(Event::Keyboard(keyboard::Event::ModifiersChanged(keyboard::Modifiers::COMMAND)));
        b.click(cutoff.x, cutoff.y);
        assert_eq!(b.shown(params::F1_CUTOFF), before);
    }
}
