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

pub trait Source {
    /// The outputs `tick` writes, in order.
    fn outputs(&self) -> &'static [Output];

    /// Advances one sample. `pitch` is in octaves from middle C (one volt
    /// per octave, in effect); `out` receives one value per output, in
    /// volts as they appear in the circuit.
    fn tick(&mut self, pitch: f64, out: &mut [f64]);

    /// Samples by which the outputs trail the circuit's own time.
    fn latency(&self) -> usize {
        crate::render::LATENCY
    }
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
        self.voice.set_note(&self.clock, MIDDLE_C_HZ * 2f64.powf(pitch));
        out[..2].copy_from_slice(&self.voice.tick(&self.clock));
    }
}
