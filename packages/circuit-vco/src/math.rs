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

/// The same for tanh(x) / x, whose slope is (1 - tanh(x)^2 - tanh(x) / x) / x.
static TANH_RATIO: [[f64; 4]; STEPS * END] = {
    const fn at(x: f64) -> (f64, f64) {
        if x == 0.0 {
            return (1.0, 0.0);
        }
        let t = tanh_const(x);
        (t / x, (1.0 - t * t - t / x) / x)
    }
    let mut table = [[0.0; 4]; STEPS * END];
    let h = 1.0 / STEPS as f64;
    let mut i = 0;
    while i < STEPS * END {
        let ((a, da), (b, db)) = (at(i as f64 * h), at((i + 1) as f64 * h));
        let (da, db) = (h * da, h * db);
        table[i] = [a, da, 3.0 * (b - a) - 2.0 * da - db, 2.0 * (a - b) + da + db];
        i += 1;
    }
    table
};

/// tanh(x) / x to within 2e-8, without a division.
#[inline(always)]
pub fn tanh_ratio(x: f64) -> f64 {
    let p = x.abs() * STEPS as f64;
    if p >= (STEPS * END) as f64 {
        return 1.0 / x.abs();
    }
    let i = p as usize;
    let u = p - i as f64;
    let c = &TANH_RATIO[i];
    (c[0] + u * c[1]) + u * u * (c[2] + u * c[3])
}

const EXP_STEPS: usize = 64;

/// 2^(i / EXP_STEPS).
static EXP2: [f64; EXP_STEPS] = {
    let mut table = [0.0; EXP_STEPS];
    let mut i = 0;
    while i < EXP_STEPS {
        let x = i as f64 * std::f64::consts::LN_2 / EXP_STEPS as f64;
        let mut sum = 1.0;
        let mut term = 1.0;
        let mut k = 1;
        while k < 24 {
            term *= x / k as f64;
            sum += term;
            k += 1;
        }
        table[i] = sum;
        i += 1;
    }
    table
};

/// exp to within a few parts in 10^14, for arguments within +/-700.
#[inline(always)]
pub fn exp(x: f64) -> f64 {
    const PER_STEP: f64 = std::f64::consts::LN_2 / EXP_STEPS as f64;
    // Rounded to the nearest step by pushing the fraction off the end.
    const SHIFT: f64 = 6755399441055744.0; // 1.5 * 2^52
    let shifted = x * (1.0 / PER_STEP) + SHIFT;
    let n = shifted.to_bits() as i32;
    let r = x - (shifted - SHIFT) * PER_STEP;
    let r2 = r * r;
    let small = r + r2 * (0.5 + r * (1.0 / 6.0)) + r2 * r2 * (1.0 / 24.0 + r * (1.0 / 120.0));
    let t = EXP2[(n & (EXP_STEPS as i32 - 1)) as usize];
    let scale = f64::from_bits((((n >> EXP_STEPS.trailing_zeros()) + 1023) as u64) << 52);
    (t + t * small) * scale
}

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
    fn exp_is_close() {
        let mut worst = 0.0f64;
        for i in -700_000..=700_000 {
            let x = i as f64 * 1e-3 + 1.234e-4;
            worst = worst.max((super::exp(x) / x.exp() - 1.0).abs());
        }
        println!("worst error {worst:e}");
        assert!(worst < 2e-13);
        assert_eq!(super::exp(0.0), 1.0);
    }

    #[test]
    fn tanh_ratio_is_close() {
        let mut worst = 0.0f64;
        for i in 1..=1_200_000 {
            let x = i as f64 * 1e-5;
            worst = worst.max((super::tanh_ratio(-x) - x.tanh() / x).abs());
        }
        println!("worst error {worst:e}");
        assert!(worst < 2e-8);
        assert_eq!(super::tanh_ratio(0.0), 1.0);
        assert!(super::tanh_ratio(f64::NAN).is_nan());
    }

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
