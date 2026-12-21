//! The sine shaper, solved from its components.

use crate::expo::thermal_voltage;

/// Transistors along the chain.
pub const N: usize = 12;
const V_POS: f64 = 12.0;

#[derive(Clone, Debug)]
pub struct Shaper {
    /// Resistors along the base chain, R93 to R105 (680 ohm each): from the
    /// mixer to the first base, between neighbouring bases, and from the last
    /// base to the inverted mixer voltage.
    pub r_chain: f64,
    /// R106 to R115, from +12 V to each of the ten inner bases.
    pub r_pull: f64,
    /// Collector load of each of the four groups, R116 to R119.
    pub r_load: f64,
    /// Current the twelve transistors share: 6 V across R122, less the
    /// base current of the transistor that sinks it.
    pub tail: f64,
    /// The followers behind the collectors cannot reach the +12 V the
    /// collectors rest at, so they are always limiting some of the groups.
    /// How an op-amp behaves at its limit is not on a data sheet beyond the
    /// swing figure, so this follows our ngspice stand-in for the TL074: the
    /// output stops `follower_headroom` below the rail (1.5 V, the sheet's
    /// figure), gives a little more the harder it is driven (a logarithmic
    /// knee `follower_knee` volts per factor of e, up to about 0.1 V), and
    /// sags by `follower_resistance` times what the output mixers draw. The
    /// manual's own numbers suggest a unit that stops nearer 1.2 V.
    pub follower_headroom: f64,
    pub follower_knee: f64,
    pub follower_resistance: f64,
    /// Gain of the output mixers, 39k / 18k.
    pub out_gain: f64,
    /// Current gain and Early voltage of the 2N3904s (as on the ngspice card).
    pub beta: f64,
    pub early: f64,
    /// Resistance in series with each emitter, ohms: the card's emitter and
    /// base resistances and its high-current roll-off, which acts the same way.
    pub emitter_resistance: f64,
    /// Offset of each transistor's base-emitter voltage from the others,
    /// volts: unselected parts differ by a millivolt or so, which unbalances
    /// the sine (second harmonic). All zero for a perfectly matched set.
    pub vbe_offset: [f64; N],
    /// D9 / D10, two 5.1 V zeners back to back across the ends of the chain,
    /// there to protect the end transistors. They start to conduct once the
    /// ends are about 4.5 V apart (a mixer voltage near 2.5 V) and bend the
    /// outer part of the curve.
    pub protection: bool,
    pub celsius: f64,
}

impl Default for Shaper {
    fn default() -> Self {
        Shaper {
            r_chain: 680.0,
            r_pull: 100e3,
            r_load: 18e3,
            tail: 6.0 / 22e3 * 150.0 / 151.0,
            follower_headroom: 1.5,
            follower_knee: 0.2 * 0.025693,
            follower_resistance: 150.0,
            out_gain: 39.0 / 18.0,
            beta: 150.0,
            early: 100.0,
            emitter_resistance: 0.5 + 20.0 / 150.0 + 0.0257 / 0.1,
            vbe_offset: [0.0; N],
            protection: true,
            celsius: 25.0,
        }
    }
}

/// Current through the zener pair for a voltage across it (one zener in
/// breakdown in series with the other forward), from the ngspice card:
/// 5.1 V at 20 mA with a soft knee, 9 ohm each.
fn zener_pair_current(volts: f64, vt: f64) -> f64 {
    let across = |i: f64| {
        let breakdown = 5.1 + 6.0 * vt * (i / 20e-3).ln();
        let forward = 1.1 * vt * (i / 1e-14 + 1.0).ln();
        breakdown + forward + 18.0 * i
    };
    // Bisection on the logarithm of the current.
    let (mut lo, mut hi) = (-30.0f64, 0.0f64); // exp(-30) A to 1 A
    if volts <= across(lo.exp()) {
        return 0.0;
    }
    for _ in 0..50 {
        let mid = 0.5 * (lo + hi);
        if across(mid.exp()) < volts {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    (0.5 * (lo + hi)).exp()
}

/// Which collector group each transistor along the chain feeds.
const GROUP: [usize; N] = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3];

impl Shaper {
    /// Base voltages along the chain for a mixer voltage, with `sink[k]`
    /// amperes drawn out of each base (the transistors' base currents).
    fn chain(&self, mix: f64, sink: &[f64; N]) -> [f64; N] {
        // Each base: conductance to its two neighbours (or to the driver at
        // either end), and for the inner ten a pull-up to +12 V.
        let g = 1.0 / self.r_chain;
        let gp = 1.0 / self.r_pull;
        let mut diag = [0.0f64; N];
        let mut rhs = [0.0f64; N];
        for k in 0..N {
            let inner = k > 0 && k < N - 1;
            diag[k] = 2.0 * g + if inner { gp } else { 0.0 };
            rhs[k] = if inner { gp * V_POS } else { 0.0 } - sink[k];
        }
        rhs[0] += g * mix;
        rhs[N - 1] += g * -mix;
        // Tridiagonal solve; the off-diagonal terms are all -g.
        let mut c = [0.0f64; N];
        let mut d = [0.0f64; N];
        c[0] = -g / diag[0];
        d[0] = rhs[0] / diag[0];
        for k in 1..N {
            let m = diag[k] + g * c[k - 1];
            c[k] = -g / m;
            d[k] = (rhs[k] + g * d[k - 1]) / m;
        }
        let mut v = [0.0f64; N];
        v[N - 1] = d[N - 1];
        for k in (0..N - 1).rev() {
            v[k] = d[k] - c[k] * v[k + 1];
        }
        v
    }

    /// The three outputs (sin, cos, both) for a voltage at the input mixer's
    /// output.
    pub fn outputs(&self, mix: f64) -> [f64; 3] {
        let vt = thermal_voltage(self.celsius + 273.15);
        let mut sink = [0.0f64; N];
        let mut collector = [V_POS; 4];
        let mut current = [0.0f64; N];
        // The transistors' base currents load the chain a little, and their
        // collector voltages weight the split through the Early effect: go
        // round a few times until both have settled.
        // How far one ampere through the protection zeners pulls the chain's
        // ends together.
        let mut probe = [0.0f64; N];
        probe[0] = -1.0;
        probe[N - 1] = 1.0;
        let pulled = self.chain(0.0, &probe);
        let none = self.chain(0.0, &[0.0; N]);
        let r_ends = ((none[N - 1] - none[0]) - (pulled[N - 1] - pulled[0])).abs();
        for _ in 0..4 {
            let mut base = self.chain(mix, &sink);
            // Below 3.6 V across the ends the zeners pass well under a microampere.
            if self.protection && (base[N - 1] - base[0]).abs() > 3.6 {
                // The zeners carry whatever current makes the voltage left
                // across the ends equal to their own drop.
                let open = base[N - 1] - base[0];
                let (mut lo, mut hi) = (0.0f64, open.abs() / r_ends);
                for _ in 0..40 {
                    let mid = 0.5 * (lo + hi);
                    if zener_pair_current(open.abs() - r_ends * mid, vt) > mid {
                        lo = mid;
                    } else {
                        hi = mid;
                    }
                }
                let iz = 0.5 * (lo + hi) * open.signum();
                let mut with = sink;
                with[N - 1] += iz;
                with[0] -= iz;
                base = self.chain(mix, &with);
            }
            let top = base.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
            let mut weight = [0.0f64; N];
            let mut total = 0.0;
            for k in 0..N {
                // Emitters are common, so each transistor's share goes as the
                // exponential of its base voltage.
                let early = 1.0 + (collector[GROUP[k]] - base[k]) / self.early;
                let drive = base[k] - top + self.vbe_offset[k] - self.emitter_resistance * current[k];
                weight[k] = (drive / vt).exp() * early;
                total += weight[k] * (1.0 + 1.0 / self.beta);
            }
            let mut group = [0.0f64; 4];
            for k in 0..N {
                // The tail current is the sum of the emitter currents.
                current[k] = self.tail * weight[k] / total;
                sink[k] = current[k] / self.beta;
                group[GROUP[k]] += current[k];
            }
            for (c, i) in collector.iter_mut().zip(group) {
                *c = V_POS - self.r_load * i;
            }
        }
        // The followers. One that is limiting delivers its unloaded limit less
        // the drop across its output resistance, and its load depends on the
        // other groups through the output mixers' resistors, so go round a
        // few times here too.
        let hard = V_POS - self.follower_headroom;
        // Output of one follower for its input and load current. While it
        // limits, its input stage pushes up to 130 uA (0.19 mA per volt of
        // error) into a clamp whose voltage rises with the logarithm of that
        // current.
        let follower = |input: f64, load: f64| -> f64 {
            let reach = |out: f64| {
                let stage = 130e-6 * (188.5e-6 * (input - out).max(0.0) / 130e-6).tanh();
                hard + self.follower_knee * (stage / 1e-12 + 1.0).ln() - self.follower_resistance * load
            };
            if reach(input) >= input {
                return input; // not limiting
            }
            // The output lies where it equals what the clamp allows.
            let (mut lo, mut hi) = (hard - self.follower_resistance * load.max(0.0) - 0.2, input);
            for _ in 0..40 {
                let mid = 0.5 * (lo + hi);
                if reach(mid) > mid {
                    lo = mid;
                } else {
                    hi = mid;
                }
            }
            0.5 * (lo + hi)
        };
        let mut g = [0.0f64; 4];
        for (out, c) in g.iter_mut().zip(collector) {
            *out = follower(c, 0.3e-3);
        }
        let r_in = 18e3; // the mixers' input resistors
        let r_gnd = 39e3; // and their resistors to ground or to the output
        for _ in 0..3 {
            // Non-inverting nodes of the three mixers.
            let sin_node = g[0] * r_gnd / (r_in + r_gnd);
            let cos_node = g[1] * r_gnd / (r_in + r_gnd);
            let both_node = (g[0] + g[2]) / r_in / (2.0 / r_in + 1.0 / r_gnd);
            let load = [
                (g[0] - sin_node) / r_in + (g[0] - both_node) / r_in,
                (g[1] - cos_node) / r_in + (g[1] - both_node) / r_in,
                (g[2] - sin_node) / r_in + (g[2] - both_node) / r_in,
                (g[3] - cos_node) / r_in + (g[3] - both_node) / r_in,
            ];
            for k in 0..4 {
                g[k] = follower(collector[k], load[k]);
            }
        }
        [
            self.out_gain * (g[0] - g[2]),
            self.out_gain * (g[1] - g[3]),
            self.out_gain * (g[0] + g[2] - g[1] - g[3]),
        ]
    }

    /// The sine output ("both") for a mixer voltage.
    pub fn sine(&self, mix: f64) -> f64 {
        self.outputs(mix)[2]
    }
}
