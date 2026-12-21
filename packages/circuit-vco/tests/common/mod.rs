//! Shared helpers for the integration tests: a minimal JSON reader for the
//! ngspice reference data, and a few signal measurements.
#![allow(dead_code)]

#[derive(Debug, Clone)]
pub enum Json {
    Null,
    Num(f64),
    Str(String),
    Arr(Vec<Json>),
    Obj(Vec<(String, Json)>),
}

impl Json {
    pub fn get(&self, key: &str) -> &Json {
        match self {
            Json::Obj(items) => &items.iter().find(|(k, _)| k == key).unwrap_or_else(|| panic!("no key {key}")).1,
            _ => panic!("not an object"),
        }
    }
    pub fn at(&self, i: usize) -> &Json {
        match self {
            Json::Arr(items) => &items[i],
            _ => panic!("not an array"),
        }
    }
    pub fn len(&self) -> usize {
        match self {
            Json::Arr(items) => items.len(),
            _ => panic!("not an array"),
        }
    }
    pub fn num(&self) -> f64 {
        match self {
            Json::Num(v) => *v,
            _ => panic!("not a number: {self:?}"),
        }
    }
}

struct Parser<'a> {
    s: &'a [u8],
    i: usize,
}

impl Parser<'_> {
    fn ws(&mut self) {
        while self.i < self.s.len() && (self.s[self.i] as char).is_whitespace() {
            self.i += 1;
        }
    }
    fn value(&mut self) -> Json {
        self.ws();
        match self.s[self.i] {
            b'{' => {
                self.i += 1;
                let mut items = Vec::new();
                loop {
                    self.ws();
                    if self.s[self.i] == b'}' {
                        self.i += 1;
                        break;
                    }
                    let key = match self.value() {
                        Json::Str(k) => k,
                        _ => panic!("key"),
                    };
                    self.ws();
                    self.i += 1; // ':'
                    let v = self.value();
                    items.push((key, v));
                    self.ws();
                    if self.s[self.i] == b',' {
                        self.i += 1;
                    }
                }
                Json::Obj(items)
            }
            b'[' => {
                self.i += 1;
                let mut items = Vec::new();
                loop {
                    self.ws();
                    if self.s[self.i] == b']' {
                        self.i += 1;
                        break;
                    }
                    items.push(self.value());
                    self.ws();
                    if self.s[self.i] == b',' {
                        self.i += 1;
                    }
                }
                Json::Arr(items)
            }
            b'"' => {
                self.i += 1;
                let start = self.i;
                while self.s[self.i] != b'"' {
                    self.i += 1;
                }
                let out = String::from_utf8(self.s[start..self.i].to_vec()).unwrap();
                self.i += 1;
                Json::Str(out)
            }
            b'n' => {
                self.i += 4;
                Json::Null
            }
            _ => {
                let start = self.i;
                while self.i < self.s.len() && b"+-0123456789.eE".contains(&self.s[self.i]) {
                    self.i += 1;
                }
                Json::Num(std::str::from_utf8(&self.s[start..self.i]).unwrap().parse().unwrap())
            }
        }
    }
}

pub fn parse(text: &str) -> Json {
    Parser { s: text.as_bytes(), i: 0 }.value()
}

pub fn spice_ref() -> Json {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/data/spice_ref.json");
    parse(&std::fs::read_to_string(path).expect("run spice/calibrate.py first"))
}

pub fn numbers(root: &Json, path: &[&str]) -> Vec<f64> {
    let mut node = root;
    for key in path {
        node = node.get(key);
    }
    (0..node.len()).map(|i| node.at(i).num()).collect()
}

pub fn cents(ratio: f64) -> f64 {
    1200.0 * ratio.log2()
}

/// Renders straight-line knots (seconds, volts) to samples at `fs` through
/// the band-limiting kernel, with knot time 0 placed at sample time
/// `origin`. Returns samples `0..count`.
pub fn render_knots(times: &[f64], volts: &[f64], origin: f64, count: usize, fs: f64) -> Vec<f64> {
    use circuit_vco::render::{Channel, LATENCY};
    let k = circuit_vco::kernel::shared();
    let mut ch = Channel::new(volts[0]);
    let mut out = Vec::new();
    for (t, v) in times.iter().zip(volts) {
        let target = origin + t * fs;
        if target <= ch.time() {
            continue;
        }
        // One sample at a time, so the ring buffer is never overrun.
        let (t0, v0) = (ch.time(), ch.value());
        loop {
            let next = (ch.time().floor() + 1.0).min(target);
            let value = if next >= target { *v } else { v0 + (v - v0) * (next - t0) / (target - t0) };
            ch.line_to(k, next, value);
            while out.len() < count && ch.time() >= (out.len() + LATENCY) as f64 {
                out.push(ch.pop());
            }
            if next >= target {
                break;
            }
        }
    }
    out
}

pub fn rms(x: &[f64]) -> f64 {
    (x.iter().map(|v| v * v).sum::<f64>() / x.len() as f64).sqrt()
}

/// Level in dB of the component at `hz` (re an amplitude of 1), using a
/// Blackman-Harris window.
pub fn level_db(x: &[f64], hz: f64, fs: f64) -> f64 {
    let n = x.len() as f64;
    let (mut re, mut im, mut wsum) = (0.0, 0.0, 0.0);
    for (i, v) in x.iter().enumerate() {
        let p = 2.0 * std::f64::consts::PI * i as f64 / (n - 1.0);
        let w = 0.35875 - 0.48829 * p.cos() + 0.14128 * (2.0 * p).cos() - 0.01168 * (3.0 * p).cos();
        let ph = 2.0 * std::f64::consts::PI * hz / fs * i as f64;
        re += w * v * ph.cos();
        im += w * v * ph.sin();
        wsum += w;
    }
    20.0 * (2.0 * (re * re + im * im).sqrt() / wsum).log10()
}

/// Worst level, relative to the fundamental, of harmonics of `f0` that fold
/// back below 18 kHz away from any true harmonic. Returns positive dB.
pub fn alias_margin_db(x: &[f64], f0: f64, fs: f64) -> f64 {
    let fundamental = level_db(x, f0, fs);
    let mut worst = f64::NEG_INFINITY;
    for k in ((fs / 2.0 / f0) as usize + 1)..400 {
        let f = k as f64 * f0;
        let folded = (f - (f / fs).round() * fs).abs();
        if folded > 18000.0 || folded < 20.0 {
            continue;
        }
        let nearest = (folded / f0).round() * f0;
        if (folded - nearest).abs() < 40.0 {
            continue;
        }
        worst = worst.max(level_db(x, folded, fs));
    }
    fundamental - worst
}
