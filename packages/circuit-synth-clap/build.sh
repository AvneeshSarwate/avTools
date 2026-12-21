#!/usr/bin/env bash
# Builds the plugin and wraps it as "Circuit Synth.clap" for this machine.
#
#   ./build.sh            build into ./target/bundle/
#   ./build.sh --install  also copy it to where hosts look for CLAP plugins
#
# Needs a Rust toolchain (https://rustup.rs). Run on Linux only so far; the
# macOS branch has been dry-run with stand-in tools, not on a Mac.
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v cargo >/dev/null 2>&1; then
  echo "cargo not found: install Rust from https://rustup.rs, open a new terminal, and run this again" >&2
  exit 1
fi

cargo build --release

name="Circuit Synth"
out="target/bundle"
rm -rf "$out"
mkdir -p "$out"

case "$(uname -s)" in
  Darwin)
    # A bundle: Circuit Synth.clap/Contents/{Info.plist,MacOS/Circuit Synth}
    bundle="$out/$name.clap"
    mkdir -p "$bundle/Contents/MacOS"
    cp target/release/libcircuit_synth_clap.dylib "$bundle/Contents/MacOS/$name"
    cat > "$bundle/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>$name</string>
  <key>CFBundleExecutable</key><string>$name</string>
  <key>CFBundleIdentifier</key><string>org.avtools.circuit-synth</string>
  <key>CFBundlePackageType</key><string>BNDL</string>
  <key>CFBundleSignature</key><string>????</string>
  <key>CFBundleVersion</key><string>0.1.0</string>
  <key>CFBundleShortVersionString</key><string>0.1.0</string>
  <key>CFBundleInfoDictionaryVersion</key><string>6.0</string>
</dict>
</plist>
PLIST
    printf 'BNDL????' > "$bundle/Contents/PkgInfo"
    # Signed for this machine only, which is what macOS asks of a plugin built here.
    codesign --force --sign - "$bundle" || echo "note: codesign failed; the host may refuse the plugin"
    dest="$HOME/Library/Audio/Plug-Ins/CLAP"
    ;;
  MINGW*|MSYS*|CYGWIN*)
    bundle="$out/$name.clap"
    cp target/release/circuit_synth_clap.dll "$bundle"
    dest="${COMMONPROGRAMFILES:-C:/Program Files/Common Files}/CLAP"
    ;;
  *)
    bundle="$out/$name.clap"
    cp target/release/libcircuit_synth_clap.so "$bundle"
    dest="$HOME/.clap"
    ;;
esac

echo "built $bundle"
if [ "${1:-}" = "--install" ]; then
  mkdir -p "$dest"
  rm -rf "$dest/$name.clap"
  cp -R "$bundle" "$dest/"
  echo "installed to $dest/$name.clap"
  echo "now rescan plug-ins in your host (or restart it)"
fi
