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
