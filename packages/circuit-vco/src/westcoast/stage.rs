//! The folder as a stage any oscillator can feed: straight runs of input
//! voltage go in, band-limited samples of the folder's output come out.

use super::folder::{Fold, Folder};
use crate::kernel;
use crate::render::Channel;

/// Samples of delay the low-pass correction adds on top of the renderer's.
pub const CORRECTION_DELAY: usize = 4;

pub struct FolderStage {
    pub folder: Folder,
    sample_rate: f64,
    folds: [Fold; 5],
    direct: f64,
    /// Thresholds in rising order, for finding which a run crosses.
    thresholds: [f64; 5],
    /// Where the input has been drawn to: time in samples and voltage.
    t: f64,
    x: f64,
    channel: Channel,
    /// One-pole low-pass standing for the capacitor across RF2.
    lp_state: f64,
    lp_input: f64,
    lp_b0: f64,
    lp_b1: f64,
    lp_feedback: f64,
    /// Symmetric nine-tap correction (centre tap first) and its history.
    fir: [f64; 5],
    fir_history: [f64; 9],
}

impl FolderStage {
    pub fn new(sample_rate: f64, folder: Folder, input_at_start: f64) -> Self {
        let mut stage = FolderStage {
            folder,
            sample_rate,
            folds: [Fold { threshold: 0.0, slope: 0.0 }; 5],
            direct: 0.0,
            thresholds: [0.0; 5],
            t: 0.0,
            x: input_at_start,
            channel: Channel::new(0.0),
            lp_state: 0.0,
            lp_input: 0.0,
            lp_b0: 0.0,
            lp_b1: 0.0,
            lp_feedback: 0.0,
            fir: [1.0, 0.0, 0.0, 0.0, 0.0],
            fir_history: [0.0; 9],
        };
        stage.channel.slope_epsilon = 1e-7;
        stage.update_circuit();
        stage.channel = Channel::new(stage.fold(input_at_start));
        stage.channel.slope_epsilon = 1e-7;
        stage
    }

    /// Call after changing `folder`'s component values.
    pub fn update_circuit(&mut self) {
        let (folds, direct) = self.folder.folds();
        self.folds = folds;
        self.direct = direct;
        let mut th: Vec<f64> = folds.iter().map(|f| f.threshold).collect();
        th.sort_by(|a, b| a.partial_cmp(b).unwrap());
        self.thresholds.copy_from_slice(&th);
        // Trapezoid rule, as the paper uses. It keeps the filter's delay
        // right but squeezes the top of the band: by itself about 1 dB low
        // at 10 kHz and 3.6 dB at 15 kHz, at a 48 kHz rate. The folded wave
        // has plenty up there, so a short symmetric filter puts it back: its
        // nine taps are fitted here to the ratio between the analog filter
        // and the trapezoid one, up to 0.40 of the sample rate.
        let w = 2.0 * std::f64::consts::PI * self.folder.corner_hz() / self.sample_rate;
        self.lp_b0 = w / (2.0 + w);
        self.lp_b1 = self.lp_b0;
        self.lp_feedback = (2.0 - w) / (2.0 + w);
        // Unknowns are the four outer tap pairs; the centre tap follows from
        // requiring a gain of exactly one at DC. Low frequencies, where the
        // signal is, weigh more.
        let mut ata = [[0.0f64; 4]; 4];
        let mut atb = [0.0f64; 4];
        let points = 400;
        for i in 0..points {
            let omega = 2.0 * std::f64::consts::PI * 0.40 * (i as f64 + 0.5) / points as f64; // radians per sample
            let warped = 2.0 * (0.5 * omega).tan();
            let target = ((warped * warped + w * w) / (omega * omega + w * w)).sqrt();
            let weight = 1.0 / (1.0 + omega / (4.0 * w));
            let mut basis = [0.0f64; 4];
            for (k, b) in basis.iter_mut().enumerate() {
                *b = 2.0 * (((k + 1) as f64 * omega).cos() - 1.0) * weight;
            }
            for r in 0..4 {
                atb[r] += basis[r] * (target - 1.0) * weight;
                for c in 0..4 {
                    ata[r][c] += basis[r] * basis[c];
                }
            }
        }
        for col in 0..4 {
            for row in col + 1..4 {
                let m = ata[row][col] / ata[col][col];
                for c in col..4 {
                    ata[row][c] -= m * ata[col][c];
                }
                atb[row] -= m * atb[col];
            }
        }
        let mut outer = [0.0f64; 4];
        for row in (0..4).rev() {
            let mut v = atb[row];
            for c in row + 1..4 {
                v -= ata[row][c] * outer[c];
            }
            outer[row] = v / ata[row][row];
        }
        self.fir = [1.0 - 2.0 * outer.iter().sum::<f64>(), outer[0], outer[1], outer[2], outer[3]];
    }

    /// Folder output for a steady input voltage.
    pub fn fold(&self, x: f64) -> f64 {
        let mut y = self.direct * x;
        let a = x.abs();
        for f in &self.folds {
            if a > f.threshold {
                y += f.slope * (x - x.signum() * f.threshold);
            }
        }
        y
    }

    /// Extends the input with a straight run to voltage `x1` at time `t1`
    /// (in samples). The output gets a corner wherever the run passes one of
    /// the folder's thresholds, at the exact time it does.
    pub fn line_to(&mut self, t1: f64, x1: f64) {
        let k = kernel::shared();
        let (t0, x0) = (self.t, self.x);
        if t1 <= t0 {
            return;
        }
        let mut corners = [(0.0f64, 0.0f64); 10];
        let mut found = 0;
        for &th in &self.thresholds {
            for level in [th, -th] {
                if (x0 - level) * (x1 - level) < 0.0 {
                    corners[found] = (t0 + (level - x0) / (x1 - x0) * (t1 - t0), level);
                    found += 1;
                }
            }
        }
        corners[..found].sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap());
        for &(t, level) in &corners[..found] {
            let y = self.fold(level);
            self.channel.line_to(k, t, y);
        }
        let y = self.fold(x1);
        self.channel.line_to(k, t1, y);
        self.t = t1;
        self.x = x1;
    }

    /// The input jumps to `x` at the time it has been drawn to (a sync
    /// resetting the wave that feeds the folder).
    pub fn jump_to(&mut self, x: f64) {
        let y = self.fold(x);
        let t = self.t;
        self.channel.line_to(kernel::shared(), t, y);
        self.x = x;
    }

    /// Starts afresh after a stretch in which nothing was drawn; see
    /// `Channel::restart`.
    pub fn restart(&mut self, ticks: u64, x: f64) {
        let y = self.fold(x);
        self.channel.restart(ticks, y);
        self.t = ticks as f64;
        self.x = x;
        self.lp_state = y;
        self.lp_input = y;
        self.fir_history = [y; 9];
    }

    /// Where the input has been drawn to: time in samples, and voltage.
    pub fn drawn(&self) -> (f64, f64) {
        (self.t, self.x)
    }

    /// Next output sample: the circuit's output, after its capacitor. Valid
    /// once the input has been drawn `render::LATENCY` samples past it; it
    /// trails that by `CORRECTION_DELAY` more.
    pub fn pop(&mut self) -> f64 {
        let raw = self.channel.pop();
        let y = self.lp_b0 * raw + self.lp_b1 * self.lp_input + self.lp_feedback * self.lp_state;
        self.lp_input = raw;
        self.lp_state = y;
        self.fir_history.rotate_right(1);
        self.fir_history[0] = y;
        let h = &self.fir_history;
        let c = &self.fir;
        c[0] * h[4] + c[1] * (h[3] + h[5]) + c[2] * (h[2] + h[6]) + c[3] * (h[1] + h[7]) + c[4] * (h[0] + h[8])
    }
}
