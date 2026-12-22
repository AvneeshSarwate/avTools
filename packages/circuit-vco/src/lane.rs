//! Numbers for one voice or for several side by side.
//!
//! The filters are written over a `Lane`: a plain `f64` or `f32`, or a
//! vector whose every element is a different voice's. All voices of a synth
//! go through the same steps, so four cost about what one does. The vectors
//! are the `wide` crate's, which are SSE, NEON or WebAssembly simd128
//! instructions where the target has them (for WebAssembly, build with
//! `-C target-feature=+simd128`) and plain arithmetic where it has not.

use std::ops::{Add, AddAssign, Div, Mul, Neg, Sub, SubAssign};

pub trait Lane:
    Copy
    + Default
    + Send
    + 'static
    + Add<Output = Self>
    + Sub<Output = Self>
    + Mul<Output = Self>
    + Div<Output = Self>
    + Neg<Output = Self>
    + AddAssign
    + SubAssign
{
    /// How many voices.
    const N: usize;
    /// One random generator's state per voice.
    type Seeds: Copy + Send;

    /// The same number for every voice.
    fn same(x: f64) -> Self;
    fn get(self, voice: usize) -> f64;
    fn put(&mut self, voice: usize, x: f64);
    fn abs(self) -> Self;
    fn sqrt(self) -> Self;
    /// The smaller and the larger; either may come out if one is NaN.
    fn min(self, other: Self) -> Self;
    fn max(self, other: Self) -> Self;
    /// `yes` where `self > limit`, else `no`.
    fn above(self, limit: Self, yes: Self, no: Self) -> Self;
    fn tanh(self) -> Self;
    /// tanh(x) / x.
    fn tanh_ratio(self) -> Self;
    fn seeds(first: u32) -> Self::Seeds;
    /// White noise between -1 and 1 from a linear congruential generator.
    fn white(seeds: &mut Self::Seeds) -> Self;
}

const LCG_MUL: u32 = 196314165;
const LCG_ADD: u32 = 907633515;

macro_rules! scalar {
    ($t:ident) => {
        impl Lane for $t {
            const N: usize = 1;
            type Seeds = u32;

            #[inline(always)]
            fn same(x: f64) -> Self {
                x as $t
            }
            #[inline(always)]
            fn get(self, _voice: usize) -> f64 {
                self as f64
            }
            #[inline(always)]
            fn put(&mut self, _voice: usize, x: f64) {
                *self = x as $t;
            }
            #[inline(always)]
            fn abs(self) -> Self {
                $t::abs(self)
            }
            #[inline(always)]
            fn sqrt(self) -> Self {
                $t::sqrt(self)
            }
            #[inline(always)]
            fn min(self, other: Self) -> Self {
                $t::min(self, other)
            }
            #[inline(always)]
            fn max(self, other: Self) -> Self {
                $t::max(self, other)
            }
            #[inline(always)]
            fn above(self, limit: Self, yes: Self, no: Self) -> Self {
                if self > limit {
                    yes
                } else {
                    no
                }
            }
            #[inline(always)]
            fn tanh(self) -> Self {
                crate::math::tanh(self as f64) as $t
            }
            #[inline(always)]
            fn tanh_ratio(self) -> Self {
                crate::math::tanh_ratio(self as f64) as $t
            }
            fn seeds(first: u32) -> u32 {
                first
            }
            #[inline(always)]
            fn white(seed: &mut u32) -> Self {
                *seed = seed.wrapping_mul(LCG_MUL).wrapping_add(LCG_ADD);
                *seed as $t / 0xFFFF_FFFFu32 as $t * 2.0 - 1.0
            }
        }
    };
}
scalar!(f32);
scalar!(f64);

/// Where the fraction below reaches 1.
const TANH_END: f64 = 6.297;

/// tanh(x) / x as a continued fraction, given x^2, up to `TANH_END`: within
/// 7e-6 there and far closer below. Vectors have no quick way to look things
/// up in a table, as `math::tanh` does.
#[inline(always)]
fn ratio<T: Lane>(y: T) -> T {
    // Scaled so that the constant terms are 1.
    let c = T::same;
    let y2 = y * y;
    let above = (c(1.0) + y * c(4729725.0 / 34459425.0)) + y2 * ((c(135135.0 / 34459425.0) + y * c(990.0 / 34459425.0)) + y2 * c(1.0 / 34459425.0));
    let below = (c(1.0) + y * c(16216200.0 / 34459425.0)) + y2 * ((c(945945.0 / 34459425.0) + y * c(13860.0 / 34459425.0)) + y2 * c(45.0 / 34459425.0));
    above / below
}

macro_rules! vector {
    ($v:ident, $t:ident) => {
        impl Lane for wide::$v {
            const N: usize = 4;
            type Seeds = wide::u32x4;

            #[inline(always)]
            fn same(x: f64) -> Self {
                // Not `splat`: that fills an array, which on macOS is compiled to
                // a library call, dearer than the arithmetic around it.
                let x = x as $t;
                wide::$v::from([x, x, x, x])
            }
            #[inline(always)]
            fn get(self, voice: usize) -> f64 {
                self.to_array()[voice] as f64
            }
            #[inline(always)]
            fn put(&mut self, voice: usize, x: f64) {
                let mut a = self.to_array();
                a[voice] = x as $t;
                *self = wide::$v::from(a);
            }
            #[inline(always)]
            fn abs(self) -> Self {
                wide::$v::abs(self)
            }
            #[inline(always)]
            fn sqrt(self) -> Self {
                wide::$v::sqrt(self)
            }
            #[inline(always)]
            fn min(self, other: Self) -> Self {
                self.fast_min(other)
            }
            #[inline(always)]
            fn max(self, other: Self) -> Self {
                self.fast_max(other)
            }
            #[inline(always)]
            fn above(self, limit: Self, yes: Self, no: Self) -> Self {
                self.simd_gt(limit).select(yes, no)
            }
            #[inline(always)]
            fn tanh(self) -> Self {
                let x = Lane::max(Lane::min(self, Self::same(TANH_END)), Self::same(-TANH_END));
                x * ratio(x * x)
            }
            #[inline(always)]
            fn tanh_ratio(self) -> Self {
                let size = Lane::abs(self);
                let x = Lane::min(size, Self::same(TANH_END));
                size.above(Self::same(TANH_END), Self::same(1.0) / size, ratio(x * x))
            }
            fn seeds(first: u32) -> wide::u32x4 {
                // Far apart, so that voices do not make the same noise.
                wide::u32x4::from([0u32, 1, 2, 3].map(|i| first.wrapping_add(i.wrapping_mul(0x9E37_79B9))))
            }
            #[inline(always)]
            fn white(seeds: &mut wide::u32x4) -> Self {
                *seeds = *seeds * wide::u32x4::from([LCG_MUL; 4]) + wide::u32x4::from([LCG_ADD; 4]);
                // Read as signed: the same numbers, half a turn on.
                let signed: wide::i32x4 = as_signed(*seeds);
                wide::$v::from_i32x4(signed) * Self::same(1.0 / 2147483648.0)
            }
        }
    };
}
vector!(f32x4, f32);
vector!(f64x4, f64);

#[inline(always)]
fn as_signed(x: wide::u32x4) -> wide::i32x4 {
    wide::i32x4::from(x.to_array().map(|v| v as i32))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tanh_is_close() {
        let (mut worst, mut worst_ratio, mut worst_f32) = (0.0f64, 0.0f64, 0.0f64);
        for i in -200_000..=200_000 {
            let x = i as f64 * 1e-4 + 3e-6;
            worst = worst.max((Lane::tanh(wide::f64x4::same(x)).get(1) - x.tanh()).abs());
            worst_ratio = worst_ratio.max((wide::f64x4::same(x).tanh_ratio().get(2) - x.tanh() / x).abs());
            worst_f32 = worst_f32.max((Lane::tanh(wide::f32x4::same(x)).get(3) - x.tanh()).abs());
        }
        println!("{worst:e} {worst_ratio:e} {worst_f32:e}");
        assert!(worst < 7e-6 && worst_ratio < 2e-6 && worst_f32 < 8e-6);
        assert_eq!(wide::f32x4::same(1e30).tanh_ratio().get(0), 1e-30f32 as f64);
        assert_eq!(wide::f32x4::same(0.0).tanh_ratio().get(0), 1.0);
    }

    #[test]
    fn lanes_keep_to_themselves() {
        let mut x = wide::f32x4::same(1.0);
        x.put(2, -5.0);
        let y = x.above(Lane::same(0.0), Lane::same(10.0), x);
        assert_eq!([y.get(0), y.get(1), y.get(2), y.get(3)], [10.0, 10.0, -5.0, 10.0]);
        let mut s = wide::f32x4::seeds(1);
        let n = wide::f32x4::white(&mut s);
        assert!((0..4).all(|i| n.get(i).abs() <= 1.0 && (i == 0 || n.get(i) != n.get(0))));
    }
}
