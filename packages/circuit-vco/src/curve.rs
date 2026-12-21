//! A smooth transfer curve as straight pieces, for shapers whose input falls
//! steadily (a ramp): each breakpoint the input passes becomes a corner of
//! the output at its exact time.

#[derive(Clone, Default)]
pub struct Curve {
    /// Breakpoint inputs, falling.
    pub x: Vec<f64>,
    pub y: Vec<f64>,
}

impl Curve {
    /// Samples `f` on `count` even steps from `high` down to `low` and keeps
    /// the fewest points whose straight pieces stay within `tolerance` of it.
    pub fn from_fn(high: f64, low: f64, count: usize, tolerance: f64, mut f: impl FnMut(f64) -> f64) -> Self {
        let xs: Vec<f64> = (0..count).map(|i| high - (high - low) * i as f64 / (count - 1) as f64).collect();
        let ys: Vec<f64> = xs.iter().map(|&x| f(x)).collect();
        let mut keep = vec![false; count];
        keep[0] = true;
        keep[count - 1] = true;
        let mut stack = vec![(0usize, count - 1)];
        while let Some((a, b)) = stack.pop() {
            if b <= a + 1 {
                continue;
            }
            let (mut worst, mut at) = (0.0, a);
            for i in a + 1..b {
                let line = ys[a] + (ys[b] - ys[a]) * (i - a) as f64 / (b - a) as f64;
                let d = (ys[i] - line).abs();
                if d > worst {
                    worst = d;
                    at = i;
                }
            }
            if worst > tolerance {
                keep[at] = true;
                stack.push((a, at));
                stack.push((at, b));
            }
        }
        let mut curve = Curve::default();
        for i in 0..count {
            if keep[i] {
                curve.x.push(xs[i]);
                curve.y.push(ys[i]);
            }
        }
        curve
    }

    /// Index of the first breakpoint strictly below `x`.
    pub fn below(&self, x: f64) -> usize {
        self.x.partition_point(|&v| v >= x)
    }

    /// Output at `x`, given `i = self.below(x)`.
    #[inline]
    pub fn eval_at(&self, x: f64, i: usize) -> f64 {
        let n = self.x.len();
        let (a, b) = if i == 0 {
            (0, 1)
        } else if i >= n {
            (n - 2, n - 1)
        } else {
            (i - 1, i)
        };
        self.y[a] + (self.y[b] - self.y[a]) * (x - self.x[a]) / (self.x[b] - self.x[a])
    }

    pub fn eval(&self, x: f64) -> f64 {
        self.eval_at(x, self.below(x))
    }
}
