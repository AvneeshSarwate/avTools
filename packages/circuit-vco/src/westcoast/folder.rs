//! The folding circuit as a transfer curve, from its resistor values.

/// Supply of the folding cells' op-amps, which is where their outputs clip.
pub const CELL_SUPPLY: f64 = 6.0;

/// One folding cell: R1 from the input to the op-amp's inverting input, R2
/// from the op-amp's output back to it, R3 on to the summing amplifier.
#[derive(Clone, Copy, Debug)]
pub struct Cell {
    pub r1: f64,
    pub r2: f64,
    pub r3: f64,
    /// Which summer it feeds: cells 1 to 3 go straight to the output summer,
    /// cells 4 and 5 through the first summer, which inverts them once more.
    pub through_first_summer: bool,
}

#[derive(Clone, Debug)]
pub struct Folder {
    pub cells: [Cell; 5],
    /// Direct path into the first summer, R6,3.
    pub r_direct: f64,
    /// First summer's feedback RF1 and its resistor into the second, R7.
    pub rf1: f64,
    pub r7: f64,
    /// Output summer's feedback RF2 and the capacitor across it.
    pub rf2: f64,
    pub c: f64,
}

impl Default for Folder {
    /// Table 1 of the paper.
    fn default() -> Self {
        let cell = |r1: f64, r3: f64, first: bool| Cell { r1, r2: 100e3, r3, through_first_summer: first };
        Folder {
            cells: [
                cell(10e3, 100e3, false),
                cell(49.9e3, 43.2e3, false),
                cell(91e3, 56e3, false),
                cell(30e3, 68e3, true),
                cell(68e3, 33e3, true),
            ],
            r_direct: 240e3,
            rf1: 24.9e3,
            r7: 24.9e3,
            rf2: 1.2e6,
            c: 100e-12,
        }
    }
}

/// One cell's contribution to the output: nothing up to `threshold`, then
/// `slope` volts per volt beyond it (with the sign it reaches the output with).
#[derive(Clone, Copy, Debug)]
pub struct Fold {
    pub threshold: f64,
    pub slope: f64,
}

impl Folder {
    /// The circuit reduced to its folds and the direct path's gain.
    pub fn folds(&self) -> ([Fold; 5], f64) {
        let mut folds = [Fold { threshold: 0.0, slope: 0.0 }; 5];
        for (fold, cell) in folds.iter_mut().zip(&self.cells) {
            // With the op-amp clipped at the supply, the cell's node follows
            // the input at this gain (the paper's equation 9).
            let gain = cell.r3 * cell.r2 / (cell.r1 * cell.r3 + cell.r2 * cell.r3 + cell.r1 * cell.r2);
            let to_output = if cell.through_first_summer {
                (self.rf1 / cell.r3) * (self.rf2 / self.r7)
            } else {
                -self.rf2 / cell.r3
            };
            fold.threshold = cell.r1 / cell.r2 * CELL_SUPPLY;
            fold.slope = gain * to_output;
        }
        let direct = (self.rf1 / self.r_direct) * (self.rf2 / self.r7);
        (folds, direct)
    }

    /// Output for a steady input voltage (before the capacitor's roll-off).
    pub fn transfer(&self, x: f64) -> f64 {
        let (folds, direct) = self.folds();
        let mut y = direct * x;
        for f in folds {
            if x.abs() > f.threshold {
                y += f.slope * (x - x.signum() * f.threshold);
            }
        }
        y
    }

    /// Corner frequency of the output summer, Hz.
    pub fn corner_hz(&self) -> f64 {
        1.0 / (2.0 * std::f64::consts::PI * self.rf2 * self.c)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn corners_match_the_paper() {
        // Thresholds and gains of the paper's equations 13 to 18.
        let f = Folder::default();
        let (folds, direct) = f.folds();
        let want = [(0.6, -12.0 * 0.8333), (2.994, -27.777 * 0.3768), (5.46, -21.428 * 0.2829), (1.8, 17.647 * 0.5743), (4.08, 36.363 * 0.2673)];
        for (fold, (th, slope)) in folds.iter().zip(want) {
            assert!((fold.threshold - th).abs() < 1e-3);
            assert!((fold.slope / slope - 1.0).abs() < 1e-3, "{} vs {}", fold.slope, slope);
        }
        assert!((direct - 5.0).abs() < 1e-9);
        // Values of the transfer curve at its corners.
        for (x, y) in [(0.6, 3.0), (1.8, -3.0), (2.994, 3.1313), (4.08, -2.658), (5.46, 3.4008), (10.0, -4.1873)] {
            assert!((f.transfer(x) - y).abs() < 2e-3, "at {x}: {} vs {y}", f.transfer(x));
            assert!((f.transfer(-x) + y).abs() < 2e-3);
        }
        assert!((f.corner_hz() - 1326.3).abs() < 0.5);
    }
}
