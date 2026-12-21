//! One interface for every oscillator model, so any of them can sit in the
//! same voice.

/// Frequency of middle C, the pitch every model takes as zero.
pub const MIDDLE_C_HZ: f64 = 261.6256;

/// An output of an oscillator: its name and the voltages it nominally swings
/// between, for scaling to whatever range the host wants.
#[derive(Clone, Copy, Debug)]
pub struct Output {
    pub name: &'static str,
    pub low: f64,
    pub high: f64,
}

/// A few event times within one sample, each a fraction of the sample
/// (0 at its start, 1 at its end), in rising order.
#[derive(Clone, Copy, Debug, Default)]
pub struct Events {
    times: [f64; Events::CAPACITY],
    count: usize,
}

impl Events {
    /// More than any oscillator below the sample rate can produce.
    pub const CAPACITY: usize = 8;

    pub fn push(&mut self, at: f64) {
        if self.count < Self::CAPACITY {
            self.times[self.count] = at.clamp(0.0, 1.0);
            self.count += 1;
        }
    }

    pub fn clear(&mut self) {
        self.count = 0;
    }

    pub fn as_slice(&self) -> &[f64] {
        &self.times[..self.count]
    }

    /// Takes the events out, leaving none.
    pub fn take(&mut self) -> Events {
        std::mem::take(self)
    }
}

pub trait Source {
    /// The outputs `tick` writes, in order.
    fn outputs(&self) -> &'static [Output];

    /// When, during the last `tick`, this oscillator began a new cycle: as
    /// fractions of that sample. Feed them to another oscillator's `sync`,
    /// or to a `SubOscillator`.
    fn cycle_starts(&self) -> &[f64];

    /// Asks for a sync pulse at fraction `at` of the next `tick`'s sample.
    /// Each model answers it as its circuit would: a sawtooth core resets
    /// early, a triangle core is forced into its rising state, a clocked
    /// one restarts its count. Call in rising order of `at`.
    fn sync(&mut self, at: f64);

    /// Advances one sample. `pitch` is in octaves from middle C (one volt
    /// per octave, in effect); `out` receives one value per output, in
    /// volts as they appear in the circuit.
    fn tick(&mut self, pitch: f64, out: &mut [f64]);

    /// Samples by which the outputs trail the circuit's own time.
    fn latency(&self) -> usize {
        crate::render::LATENCY
    }
}

/// Holds a pitch (octaves from middle C) to what an oscillator at
/// `sample_rate` can play: from 1 Hz up to 20 kHz or four tenths of the
/// sample rate, whichever is lower. Every model applies it, so that no
/// control voltage, however wild, can ask for a frequency its arithmetic
/// cannot follow. Not-a-number becomes middle C.
pub fn playable(pitch: f64, sample_rate: f64) -> f64 {
    if pitch.is_nan() {
        return 0.0;
    }
    let top = (20000f64.min(0.4 * sample_rate) / MIDDLE_C_HZ).log2();
    pitch.clamp((1.0 / MIDDLE_C_HZ).log2(), top)
}

/// Octaves from middle C for a frequency in Hz.
pub fn pitch_of(hz: f64) -> f64 {
    (hz / MIDDLE_C_HZ).log2()
}

impl Source for crate::minimoog::Oscillator {
    fn outputs(&self) -> &'static [Output] {
        &[
            Output { name: "sawtooth", low: -2.19, high: 2.06 },
            Output { name: "triangle", low: -1.97, high: 1.77 },
            Output { name: "rectangle", low: -4.30, high: 0.0 },
        ]
    }

    fn tick(&mut self, pitch: f64, out: &mut [f64]) {
        out[..3].copy_from_slice(&crate::minimoog::Oscillator::tick(self, pitch));
    }

    fn cycle_starts(&self) -> &[f64] {
        crate::minimoog::Oscillator::cycle_starts(self)
    }

    fn sync(&mut self, at: f64) {
        crate::minimoog::Oscillator::sync(self, at);
    }
}

/// A Juno voice with its own master clock, so that it can be driven by
/// pitch alone. The counter setting and the key voltage both follow the
/// pitch, as when a key is played; to bend the way the instrument does (the
/// master clock moves, the key voltage does not) use `juno::Voice` directly.
pub struct JunoSource {
    pub clock: crate::juno::MasterClock,
    pub voice: crate::juno::Voice,
}

impl JunoSource {
    pub fn new(sample_rate: f64) -> Self {
        let clock = crate::juno::MasterClock::default();
        let voice = crate::juno::Voice::new(sample_rate, &clock, MIDDLE_C_HZ);
        JunoSource { clock, voice }
    }
}

impl Source for JunoSource {
    fn outputs(&self) -> &'static [Output] {
        &[Output { name: "ramp", low: -13.0, high: -1.0 }, Output { name: "sub", low: 0.0, high: 1.0 }]
    }

    fn tick(&mut self, pitch: f64, out: &mut [f64]) {
        let pitch = playable(pitch, self.voice.sample_rate());
        self.voice.set_note(&self.clock, MIDDLE_C_HZ * 2f64.powf(pitch));
        out[..2].copy_from_slice(&self.voice.tick(&self.clock));
    }

    fn cycle_starts(&self) -> &[f64] {
        self.voice.cycle_starts()
    }

    fn sync(&mut self, at: f64) {
        self.voice.sync(at);
    }
}

/// A sub-oscillator for any model: a flip-flop clocked by the oscillator's
/// cycle starts, as the Juno's own is. Its square is one octave down (or
/// two); it is drawn with a logic gate's fast edges and comes out between 0
/// and 1. Only the Juno has this in its circuit; on the others it is an
/// addition.
pub struct SubOscillator {
    channel: crate::render::Channel,
    /// Cycle starts per change of the output: 1 for an octave down, 2 for two.
    pub every: u32,
    counted: u32,
    high: bool,
    n: u64,
    /// Edge time, samples (100 ns).
    edge: f64,
    delay: Vec<f64>,
}

impl SubOscillator {
    /// `latency` is that of the oscillator it follows, so that the two stay
    /// in step; `octaves_down` is 1 or 2.
    pub fn new(sample_rate: f64, octaves_down: u32, latency: usize) -> Self {
        SubOscillator {
            channel: crate::render::Channel::new(0.0),
            every: 1 << (octaves_down.clamp(1, 4) - 1),
            counted: 0,
            high: false,
            n: 0,
            edge: 0.1e-6 * sample_rate,
            delay: vec![0.0; latency.saturating_sub(crate::render::LATENCY) + 1],
        }
    }

    /// Advances one sample, given the oscillator's cycle starts in it.
    pub fn tick(&mut self, cycle_starts: &[f64]) -> f64 {
        let k = crate::kernel::shared();
        let t0 = self.n as f64;
        self.n += 1;
        for &at in cycle_starts {
            self.counted += 1;
            if self.counted >= self.every {
                self.counted = 0;
                self.high = !self.high;
                let t = (t0 + at).max(self.channel.time());
                let level = self.channel.value();
                self.channel.line_to(k, t, level);
                self.channel.line_to(k, t + self.edge, if self.high { 1.0 } else { 0.0 });
            }
        }
        let t_end = self.n as f64;
        if t_end > self.channel.time() {
            let level = self.channel.value();
            self.channel.line_to(k, t_end, level);
        }
        let now = if self.n as usize > crate::render::LATENCY { self.channel.pop() } else { 0.0 };
        self.delay.rotate_right(1);
        self.delay[0] = now;
        self.delay[self.delay.len() - 1]
    }
}
