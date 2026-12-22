//! The editor, drawn with iced: one fixed window with a panel for each part
//! of the synth and a preset bar along the top.
//!
//! It holds no state of its own beyond what it shows. Values come from
//! `Shared`; what the user does goes back through `Shared::edit`, which
//! also passes it to the host to record.

use crate::presets::user_folder;
use crate::shared::{Edit, Shared};
use circuit_synth::params::{self, PARAMS};
use circuit_synth::presets::{Preset, EXTENSION, FACTORY};
use iced_baseview::widget::canvas::{self, Canvas, Frame, Geometry, Path, Stroke};
use iced_baseview::widget::{button, column, container, pick_list, row, text, text_input, toggler, Space};
use iced_baseview::{alignment, mouse, Background, Border, Color, Font, Length, Point, Rectangle, Subscription, Task, Theme};
use std::path::PathBuf;
use std::sync::atomic::Ordering;
use std::sync::Arc;
use std::time::{Duration, Instant};

pub const WIDTH: f32 = 1040.0;
pub const HEIGHT: f32 = 560.0;
/// Widths of a knob with its labels, and of a column of drop-downs.
const KNOB: f32 = 57.0;
const PICKS: f32 = 118.0;

type Element<'a> = iced_baseview::core::Element<'a, Message, Theme, iced_baseview::widget::Renderer>;

const BACKGROUND: Color = Color::from_rgb(0.086, 0.094, 0.110);
const PANEL: Color = Color::from_rgb(0.133, 0.145, 0.168);
const EDGE: Color = Color::from_rgb(0.21, 0.23, 0.27);
const TRACK: Color = Color::from_rgb(0.25, 0.27, 0.32);
const TEXT: Color = Color::from_rgb(0.86, 0.87, 0.89);
const DIM: Color = Color::from_rgb(0.55, 0.58, 0.63);
/// One colour for each kind of panel.
const AMBER: Color = Color::from_rgb(0.96, 0.66, 0.24);
const TEAL: Color = Color::from_rgb(0.30, 0.78, 0.74);
const VIOLET: Color = Color::from_rgb(0.66, 0.56, 0.95);
const GREEN: Color = Color::from_rgb(0.52, 0.80, 0.42);
const GREY: Color = Color::from_rgb(0.72, 0.75, 0.80);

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

    // ------------------------------------------------------------ controls

    /// A knob with its name above and its value below.
    fn knob(&self, id: u32, name: &'static str, colour: Color) -> Element<'_> {
        let p = &PARAMS[id as usize];
        let value = self.v(id);
        let dial = Canvas::new(Knob { id, value, colour }).width(40).height(40);
        column![label(name), dial, text(p.text(value)).size(11).color(TEXT)]
            .spacing(3)
            .width(KNOB)
            .align_x(alignment::Horizontal::Center)
            .into()
    }

    /// A drop-down for a parameter that is one of a list of names.
    fn choice(&self, id: u32, name: &'static str, names: &'static [&'static str]) -> Element<'_> {
        let at = (self.v(id).round().max(0.0) as usize).min(names.len() - 1);
        let list = pick_list(names, Some(names[at]), move |picked: &'static str| {
            Message::Put(id, names.iter().position(|n| *n == picked).unwrap_or(0) as f64)
        })
        .text_size(12)
        .padding([3, 6])
        .width(Length::Fill);
        column![label(name), list].spacing(3).into()
    }

    fn switch(&self, id: u32, name: &'static str) -> Element<'_> {
        let on = self.v(id) >= 0.5;
        column![label(name), toggler(on).on_toggle(move |now| Message::Put(id, if now { 1.0 } else { 0.0 })).size(16)]
            .spacing(8)
            .width(KNOB)
            .align_x(alignment::Horizontal::Center)
            .into()
    }

    fn oscillator(&self, title: &'static str, base: u32, sync: Option<u32>) -> Element<'_> {
        let model = (self.v(base) as usize).min(params::OSC_MODELS.len() - 1);
        let mut knobs = row![
            self.knob(base + 2, "Octave", AMBER),
            self.knob(base + 3, "Semi", AMBER),
            self.knob(base + 4, "Fine", AMBER),
            self.knob(base + 6, "Shape", AMBER),
            self.knob(base + 5, "Level", AMBER),
        ];
        if let Some(id) = sync {
            knobs = knobs.push(self.switch(id, "Sync"));
        }
        let picks = column![self.choice(base, "Model", params::OSC_MODELS), self.choice(base + 1, "Wave", params::OSC_WAVES[model])].spacing(8).width(PICKS);
        panel(title, AMBER, row![picks, knobs].spacing(10).into())
    }

    fn filter(&self, title: &'static str, base: u32) -> Element<'_> {
        let kind = self.v(base) as usize;
        let knobs = row![
            self.knob(base + 2, "Cutoff", TEAL),
            self.knob(base + 3, "Resonance", TEAL),
            self.knob(base + 4, "Drive", TEAL),
            self.knob(base + 5, "Envelope", TEAL),
            self.knob(base + 6, "Key Track", TEAL),
            self.knob(base + 7, "LFO", TEAL),
        ];
        let picks = column![self.choice(base, "Type", params::FILTER_TYPES), self.choice(base + 1, "Response", params::filter_modes(kind))].spacing(8).width(PICKS);
        panel(title, TEAL, row![picks, knobs].spacing(10).into())
    }

    fn envelope(&self, title: &'static str, base: u32) -> Element<'_> {
        let shape = Canvas::new(Curve { a: self.v(base), d: self.v(base + 1), s: self.v(base + 2), r: self.v(base + 3) }).width(84).height(62);
        let knobs = row![
            self.knob(base, "Attack", VIOLET),
            self.knob(base + 1, "Decay", VIOLET),
            self.knob(base + 2, "Sustain", VIOLET),
            self.knob(base + 3, "Release", VIOLET),
        ];
        panel(title, VIOLET, row![shape, knobs].spacing(8).align_y(alignment::Vertical::Center).into())
    }

    fn preset_bar(&self) -> Element<'_> {
        let current = self.presets.iter().find(|p| p.name == self.preset_name).cloned();
        let small = |name: &'static str, message: Message| button(text(name).size(13)).padding([4, 10]).on_press(message);
        let mut bar = row![
            text("CIRCUIT SYNTH").size(17).color(TEXT),
            Space::new().width(18),
            small("<", Message::Step(-1)),
            pick_list(self.presets.as_slice(), current, Message::Load).placeholder("preset").text_size(13).padding([4, 8]).width(230),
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
        let voices = if self.sounding == 1 { "1 voice".to_string() } else { format!("{} voices", self.sounding) };
        row![bar, Space::new().width(Length::Fill), text(voices).size(12).color(DIM)].align_y(alignment::Vertical::Center).padding([0, 4]).into()
    }

    pub fn view(&self) -> Element<'_> {
        use params::*;
        let mixer = panel(
            "MIXER AND ROUTING",
            GREY,
            row![
                self.knob(SUB_LEVEL, "Sub", GREY),
                self.knob(SUB_OCTAVE, "Sub Oct", GREY),
                self.knob(NOISE_LEVEL, "Noise", GREY),
                column![self.choice(ROUTING, "Filters", &["serial", "parallel"])].width(104),
            ]
            .spacing(2)
            .into(),
        );
        let lfo = panel(
            "LFO",
            GREEN,
            row![
                column![self.choice(LFO_SHAPE, "Shape", &["sine", "triangle", "square", "random"])].width(104),
                self.knob(LFO_RATE, "Rate", GREEN),
                self.knob(LFO_PITCH, "Pitch", GREEN),
                self.knob(WHEEL_PITCH, "Wheel", GREEN),
            ]
            .spacing(8)
            .into(),
        );
        let global = panel(
            "GLOBAL",
            GREY,
            row![
                self.knob(VOLUME, "Volume", GREY),
                self.knob(VOICES, "Voices", GREY),
                self.knob(GLIDE, "Glide", GREY),
                self.knob(BEND_RANGE, "Bend", GREY),
                self.knob(SPREAD, "Spread", GREY),
                self.knob(VELOCITY, "Velocity", GREY),
            ]
            .into(),
        );
        let page = column![
            self.preset_bar(),
            row![self.oscillator("OSCILLATOR A", A_MODEL, None), self.oscillator("OSCILLATOR B", B_MODEL, Some(B_SYNC))].spacing(8),
            row![self.filter("FILTER 1", F1_TYPE), self.filter("FILTER 2", F2_TYPE)].spacing(8),
            row![self.envelope("FILTER ENVELOPE", FENV_ATTACK), self.envelope("AMP ENVELOPE", AENV_ATTACK), mixer].spacing(8),
            row![lfo, global].spacing(8),
        ]
        .spacing(8)
        .padding(10);
        container(page)
            .width(Length::Fill)
            .height(Length::Fill)
            .style(|_| container::Style { background: Some(Background::Color(BACKGROUND)), ..Default::default() })
            .into()
    }
}

fn label<'a>(name: &'static str) -> Element<'a> {
    text(name).size(10).color(DIM).into()
}

/// A titled box.
fn panel<'a>(title: &'static str, colour: Color, content: Element<'a>) -> Element<'a> {
    container(column![text(title).size(11).color(colour).font(Font { weight: iced_baseview::font::Weight::Bold, ..Font::DEFAULT }), content].spacing(8))
        .padding(10)
        .width(Length::Fill)
        .style(|_| container::Style {
            background: Some(Background::Color(PANEL)),
            border: Border { color: EDGE, width: 1.0, radius: 6.0.into() },
            ..Default::default()
        })
        .into()
}

// ------------------------------------------------------------------- knob

/// A dial: an arc that fills with the value. Drag up and down to turn it,
/// hold shift for fine steps, double-click for the default, or scroll.
struct Knob {
    id: u32,
    value: f64,
    colour: Color,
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

    fn draw(&self, _state: &KnobState, renderer: &iced_baseview::widget::Renderer, _theme: &Theme, bounds: Rectangle, _cursor: mouse::Cursor) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        let centre = Point::new(bounds.width / 2.0, bounds.height / 2.0);
        let radius = bounds.width.min(bounds.height) / 2.0 - 4.0;
        // Three quarters of a turn, open at the bottom.
        let (start, sweep) = (0.75 * std::f32::consts::PI, 1.5 * std::f32::consts::PI);
        let arc = |from: f32, to: f32| {
            Path::new(|b| {
                b.arc(canvas::path::Arc { center: centre, radius, start_angle: iced_baseview::Radians(from), end_angle: iced_baseview::Radians(to) });
            })
        };
        let stroke = |colour: Color| Stroke::default().with_color(colour).with_width(4.0).with_line_cap(canvas::LineCap::Round);
        frame.stroke(&arc(start, start + sweep), stroke(TRACK));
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
        let tip = Point::new(centre.x + radius * angle.cos(), centre.y + radius * angle.sin());
        let root = Point::new(centre.x + 0.35 * radius * angle.cos(), centre.y + 0.35 * radius * angle.sin());
        frame.stroke(&Path::line(root, tip), Stroke::default().with_color(TEXT).with_width(2.0).with_line_cap(canvas::LineCap::Round));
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

// --------------------------------------------------------------- envelope

/// The shape of an envelope, from its four settings (each 0 to 1).
struct Curve {
    a: f64,
    d: f64,
    s: f64,
    r: f64,
}

impl canvas::Program<Message> for Curve {
    type State = ();

    fn draw(&self, _state: &(), renderer: &iced_baseview::widget::Renderer, _theme: &Theme, bounds: Rectangle, _cursor: mouse::Cursor) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        let (w, h) = (bounds.width - 8.0, bounds.height - 10.0);
        // A quarter of the width each for attack, decay, the held note and
        // release, the three timed parts shrinking as their times do.
        let part = w / 4.0;
        let widths = [part * (0.12 + 0.88 * self.a as f32), part * (0.12 + 0.88 * self.d as f32), part, part * (0.12 + 0.88 * self.r as f32)];
        let y = |level: f32| 5.0 + h * (1.0 - level);
        let s = self.s as f32;
        let path = Path::new(|b| {
            let mut x = 4.0;
            b.move_to(Point::new(x, y(0.0)));
            // Curved like a capacitor charging and discharging.
            let steps = 14;
            for i in 1..=steps {
                let t = i as f32 / steps as f32;
                b.line_to(Point::new(x + widths[0] * t, y((1.0 - (-3.0 * t).exp()) / (1.0 - (-3.0f32).exp()))));
            }
            x += widths[0];
            for i in 1..=steps {
                let t = i as f32 / steps as f32;
                b.line_to(Point::new(x + widths[1] * t, y(s + (1.0 - s) * (-4.0 * t).exp())));
            }
            x += widths[1];
            b.line_to(Point::new(x + widths[2], y(s)));
            x += widths[2];
            for i in 1..=steps {
                let t = i as f32 / steps as f32;
                b.line_to(Point::new(x + widths[3] * t, y(s * (-4.0 * t).exp())));
            }
        });
        frame.fill_rectangle(Point::ORIGIN, bounds.size(), Color { a: 0.35, ..BACKGROUND });
        frame.stroke(&path, Stroke::default().with_color(VIOLET).with_width(2.0).with_line_join(canvas::LineJoin::Round));
        vec![frame.into_geometry()]
    }
}
