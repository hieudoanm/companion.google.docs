#!/usr/bin/env bash
#
# install-local.sh — Build and stage Google Docs Companion from this checkout.
#
# Usage:
#   ./scripts/install-local.sh [--chrome|--firefox] [DEST]
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BROWSER_DIR="$REPO_ROOT/packages/extensions/browsers"
NAME="google-docs-companion"

ts() { date '+%Y-%m-%dT%H:%M:%S%z'; }
log() { printf '[%s] [INFO ] %s\n' "$(ts)" "$*"; }
error() { printf '[%s] [ERROR] %s\n' "$(ts)" "$*" >&2; }
die() { error "$*"; exit 1; }

usage() {
  cat <<'EOF'
Usage: install-local.sh [--chrome|--firefox] [DEST]

  --chrome     Build the MV3 extension and unpack google-docs-companion-v3.zip
               for Chrome/Edge/Chromium (default)
  --firefox    Build the MV2 extension and copy google-docs-companion-v2.xpi
               for Firefox

DEST is the unpacked extension directory for --chrome, or the download
directory for --firefox.
EOF
  exit "${1:-0}"
}

MODE=chrome
DEST=""
for arg in "$@"; do
  case "$arg" in
    --chrome) MODE=chrome ;;
    --firefox) MODE=firefox ;;
    -h|--help) usage 0 ;;
    --*) die "Unknown flag: $arg" ;;
    *) [ -z "$DEST" ] && DEST="$arg" || die "Unexpected argument: $arg" ;;
  esac
done

build_extension() {
  command -v pnpm >/dev/null 2>&1 || die "pnpm not found; install pnpm 12+"
  command -v make >/dev/null 2>&1 || die "make not found"
  log "Installing workspace dependencies (if needed)"
  (cd "$REPO_ROOT" && pnpm install --frozen-lockfile)
  log "Building extension artifacts"
  (cd "$BROWSER_DIR" && make package)
  [[ -f "$BROWSER_DIR/download/$NAME-v2.xpi" ]] || die "Expected $NAME-v2.xpi after make package"
  [[ -f "$BROWSER_DIR/download/$NAME-v3.zip" ]] || die "Expected $NAME-v3.zip after make package"
}

install_chrome() {
  build_extension
  local dir="$DEST"
  [ -z "$dir" ] && dir="$HOME/.local/share/google-docs-companion/chrome-extension"
  mkdir -p "$dir"
  unzip -q -o "$BROWSER_DIR/download/$NAME-v3.zip" -d "$dir"
  log "Unpacked extension to $dir"
  cat <<EOF

Next steps (Chrome/Edge/Chromium):
  1. Open chrome://extensions (or edge://extensions, brave://extensions)
  2. Enable "Developer mode"
  3. Click "Load unpacked" and pick:
       $dir
EOF
}

install_firefox() {
  build_extension
  local dir="$DEST"
  [ -z "$dir" ] && dir="$HOME/Downloads"
  mkdir -p "$dir"
  cp "$BROWSER_DIR/download/$NAME-v2.xpi" "$dir/$NAME-v2.xpi"
  log "Installed $dir/$NAME-v2.xpi"
  cat <<EOF

Next steps (Firefox):
  1. Open about:debugging#/runtime/this-firefox
  2. Click "Load Temporary Add-on…" and pick:
       $dir/$NAME-v2.xpi
  For a permanent install, the .xpi must be signed — unsigned self-hosted
  extensions are not accepted by release Firefox.
EOF
}

case "$MODE" in
  chrome) install_chrome ;;
  firefox) install_firefox ;;
esac
