//! Cheaper versions of functions the inner loops lean on. Plain Rust, so
//! they behave and cost much the same on any target, WebAssembly included
//! (whose own `tanh` is a library call and slow).

/// Table steps per unit, and where tanh is taken to have reached 1.
const STEPS: usize = 32;
const END: usize = 10;

/// tanh by its Taylor series for exp, for building the table at compile time.
const fn tanh_const(x: f64) -> f64 {
    // exp(2x) as exp(2x / 1024)^1024.
    let y = 2.0 * x / 1024.0;
    let mut sum = 1.0;
    let mut term = 1.0;
    let mut k = 1;
    while k < 12 {
        term *= y / k as f64;
        sum += term;
        k += 1;
    }
    let mut i = 0;
    while i < 10 {
        sum *= sum;
        i += 1;
    }
    (sum - 1.0) / (sum + 1.0)
}

/// For each step, the cubic that matches tanh's value and slope at both ends.
static TANH: [[f64; 4]; STEPS * END] = {
    let mut table = [[0.0; 4]; STEPS * END];
    let h = 1.0 / STEPS as f64;
    let mut i = 0;
    while i < STEPS * END {
        let (a, b) = (tanh_const(i as f64 * h), tanh_const((i + 1) as f64 * h));
        let (da, db) = (h * (1.0 - a * a), h * (1.0 - b * b));
        table[i] = [a, da, 3.0 * (b - a) - 2.0 * da - db, 2.0 * (a - b) + da + db];
        i += 1;
    }
    table
};

/// tanh to within 2e-8, smooth in value and slope.
#[inline(always)]
pub fn tanh(x: f64) -> f64 {
    let p = x.abs() * STEPS as f64;
    // Written so that NaN goes the long way round and comes out as NaN.
    if p >= (STEPS * END) as f64 {
        return 1f64.copysign(x);
    }
    let i = p as usize;
    let u = p - i as f64;
    let c = &TANH[i];
    ((c[0] + u * c[1]) + u * u * (c[2] + u * c[3])).copysign(x)
}

#[cfg(test)]
mod tests {
    #[test]
    fn tanh_is_close() {
        let mut worst = 0.0f64;
        for i in -1_200_000..=1_200_000 {
            let x = i as f64 * 1e-5;
            worst = worst.max((super::tanh(x) - x.tanh()).abs());
        }
        println!("worst error {worst:e}");
        assert!(worst < 2e-8);
        assert!(super::tanh(f64::NAN).is_nan());
        assert_eq!(super::tanh(f64::INFINITY), 1.0);
        assert_eq!(super::tanh(f64::NEG_INFINITY), -1.0);
    }
}
