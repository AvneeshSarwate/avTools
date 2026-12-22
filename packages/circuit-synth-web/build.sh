#!/bin/sh
# Builds the browser runtime: the Wasm engine, and the tables the editor
# reads. Both are kept in the repository, so run this after changing
# circuit-synth or circuit-vco.
#
#   ./build.sh             everything
#   ./build.sh --no-gpl    without the GPL-3.0 parts (the Juno filter)
#
# Needs the target: rustup target add wasm32-unknown-unknown
set -e
cd "$(dirname "$0")"
features=""
[ "$1" = "--no-gpl" ] && features="--no-default-features"
cargo build --release --target wasm32-unknown-unknown --lib $features
built=target/wasm32-unknown-unknown/release/circuit_synth_web.wasm
if command -v wasm-opt >/dev/null; then
    wasm-opt -O3 --enable-simd --enable-bulk-memory --enable-nontrapping-float-to-int --enable-sign-ext \
        --enable-mutable-globals --enable-multivalue --enable-reference-types --strip-debug --strip-producers "$built" -o circuit-synth-web.wasm
else
    cp "$built" circuit-synth-web.wasm
fi
cargo run --release --quiet --example tables $features -- data > ui/circuit-synth-data.js
ls -l circuit-synth-web.wasm ui/circuit-synth-data.js
