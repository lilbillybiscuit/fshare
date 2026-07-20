#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST="$ROOT/dist/releases"

if [[ -d "$HOME/.cargo/bin" ]]; then
  PATH="$HOME/.cargo/bin:$PATH"
fi

if [[ -x "$HOME/.local/zig/zig" ]]; then
  PATH="$HOME/.local/zig:$PATH"
fi

LINUX_ARM64_TARGET="aarch64-unknown-linux-gnu"
LINUX_AMD64_TARGET="x86_64-unknown-linux-gnu"
WINDOWS_AMD64_TARGET="x86_64-pc-windows-gnu"
MACOS_ARM64_TARGET="aarch64-apple-darwin"
MACOS_AMD64_TARGET="x86_64-apple-darwin"

build_cargo() {
  local target="$1"
  shift
  echo "==> Building $target"
  (
    cd "$ROOT"
    "$@" cargo build --release --locked --target "$target"
  )
}

build_zig() {
  local target="$1"
  echo "==> Building $target"
  (
    cd "$ROOT"
    cargo zigbuild --release --locked --target "$target"
  )
}

copy_binary() {
  local target="$1"
  local source_name="$2"
  local output_name="$3"
  install -m 755 "$ROOT/target/$target/release/$source_name" "$DIST/$output_name"
}

require_command() {
  local command_name="$1"
  local install_hint="$2"
  if ! command -v "$command_name" >/dev/null 2>&1; then
    echo "Missing $command_name. $install_hint" >&2
    exit 1
  fi
}

build_macos=false
if [[ "${1:-}" == "--with-macos" ]]; then
  build_macos=true
fi

mkdir -p "$DIST"

build_cargo "$LINUX_ARM64_TARGET" env
copy_binary "$LINUX_ARM64_TARGET" fshare fshare-linux-arm64

build_cargo \
  "$LINUX_AMD64_TARGET" \
  env \
  CARGO_TARGET_X86_64_UNKNOWN_LINUX_GNU_LINKER=x86_64-linux-gnu-gcc \
  CC_x86_64_unknown_linux_gnu=x86_64-linux-gnu-gcc
copy_binary "$LINUX_AMD64_TARGET" fshare fshare-linux-amd64

build_cargo \
  "$WINDOWS_AMD64_TARGET" \
  env \
  CARGO_TARGET_X86_64_PC_WINDOWS_GNU_LINKER=x86_64-w64-mingw32-gcc \
  CC_x86_64_pc_windows_gnu=x86_64-w64-mingw32-gcc
copy_binary "$WINDOWS_AMD64_TARGET" fshare.exe fshare-windows-amd64.exe

if [[ "$build_macos" == true ]]; then
  require_command cargo-zigbuild "Install with: cargo install cargo-zigbuild"
  require_command zig "Install Zig and ensure it is on PATH."

  build_zig "$MACOS_ARM64_TARGET"
  copy_binary "$MACOS_ARM64_TARGET" fshare fshare-macos-arm64

  build_zig "$MACOS_AMD64_TARGET"
  copy_binary "$MACOS_AMD64_TARGET" fshare fshare-macos-amd64
else
  echo "Skipping macOS builds. Re-run with --with-macos after installing zig and cargo-zigbuild."
fi

echo "Release binaries written to $DIST"
