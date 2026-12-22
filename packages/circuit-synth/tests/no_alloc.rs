//! Once built and warmed up, the engine must not allocate: a real-time
//! audio callback cannot wait on the allocator.

use circuit_synth::params::{self, PARAMS};
use circuit_synth::Engine;
use std::alloc::{GlobalAlloc, Layout, System};
use std::sync::atomic::{AtomicUsize, Ordering};

struct Counting;
static ALLOCATIONS: AtomicUsize = AtomicUsize::new(0);

unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        ALLOCATIONS.fetch_add(1, Ordering::Relaxed);
        System.alloc(layout)
    }
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        System.dealloc(ptr, layout)
    }
    unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, new_size: usize) -> *mut u8 {
        ALLOCATIONS.fetch_add(1, Ordering::Relaxed);
        System.realloc(ptr, layout, new_size)
    }
}

#[global_allocator]
static GLOBAL: Counting = Counting;

#[test]
fn processing_never_allocates() {
    let mut e = Engine::new(48000.0, 4);
    let (mut l, mut r) = ([0.0f32; 256], [0.0f32; 256]);
    // One pass through everything first: shared tables are made on first use.
    let pass = |e: &mut Engine, l: &mut [f32], r: &mut [f32]| {
        let models = params::OSC_MODELS.len();
        let filters = params::FILTER_TYPES.len();
        for step in 0..models.max(filters) * 4 {
            e.set_param(params::A_MODEL, (step % models) as f64);
            e.set_param(params::B_MODEL, ((step + 2) % models) as f64);
            e.set_param(params::A_WAVE, (step % 4) as f64);
            e.set_param(params::F1_TYPE, (step % filters) as f64);
            e.set_param(params::F2_TYPE, ((step + 3) % filters) as f64);
            e.set_param(params::F1_MODE, (step % 8) as f64);
            e.set_param(params::B_SYNC, (step % 2) as f64);
            e.set_param(params::SUB_LEVEL, 0.5);
            e.set_param(params::NOISE_LEVEL, 0.1);
            e.set_param(params::A_SHAPE, 0.1 * (step % 10) as f64);
            e.set_param(params::LFO1_AMOUNT, 0.5);
            e.set_param(params::cell(params::source::LFO2, params::target::F1_CUTOFF), 0.3);
            e.set_param(params::cell(params::source::ENV3, params::target::AMP1_PAN), 0.5);
            e.set_param(params::B_ROUTE, 0.6);
            e.modulate(params::F1_CUTOFF, 0.1, circuit_synth::Note::ANY);
            e.modulate(params::F1_RESONANCE, 0.2, circuit_synth::Note { id: -1, channel: -1, key: 60 });
            e.express(circuit_synth::Expression::Tuning, 0.5, circuit_synth::Note::ANY);
            e.take_ended(|_| {});
            e.set_param(params::F1_TO_F2, 0.5);
            e.set_param(params::F2_TYPE, 5.0);
            for key in [40u8, 52, 59, 64, 71] {
                e.note_on(key + (step % 12) as u8, 0.8);
            }
            for _ in 0..12 {
                e.process(l, r);
            }
            e.all_notes_off();
            e.pitch_bend(0.3);
            for _ in 0..4 {
                e.process(l, r);
            }
        }
    };
    pass(&mut e, &mut l, &mut r);
    let before = ALLOCATIONS.load(Ordering::Relaxed);
    pass(&mut e, &mut l, &mut r);
    for p in PARAMS.iter() {
        e.set_param(p.id, p.default);
    }
    e.process(&mut l, &mut r);
    let made = ALLOCATIONS.load(Ordering::Relaxed) - before;
    assert_eq!(made, 0, "{made} allocations while processing");
}
