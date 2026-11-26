#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ELECTRON_DIR="$ROOT/cmd/itgray-electron"
LIBS_BASE="${ITGRAY_LIBS_BASE:-/tmp/opencode/electron-libs}"
LIBS_ROOT="$LIBS_BASE/root"

if [[ ! -d "$LIBS_ROOT/usr/lib" ]]; then
  echo "error: Electron runtime libraries not found in $LIBS_ROOT" >&2
  echo "set ITGRAY_LIBS_BASE to the directory containing root/ and fonts.conf" >&2
  exit 1
fi

needs_build() {
  local target="$1"
  shift
  [[ -f "$target" ]] || return 0
  local newer
  newer=$(find "$@" -type f -newer "$target" -print -quit 2>/dev/null || true)
  [[ -n "$newer" ]]
}

MAIN_TARGET="$ELECTRON_DIR/dist-main/main/index.js"
PRELOAD_TARGET="$ELECTRON_DIR/dist-preload/preload/preload.js"
BRIDGE_TARGET="$ELECTRON_DIR/dist-bridge/itgray-bridge"

if needs_build "$MAIN_TARGET" \
    "$ELECTRON_DIR/tsconfig.main.json" \
    "$ELECTRON_DIR/src/main" \
    "$ELECTRON_DIR/src/shared" ||
   needs_build "$PRELOAD_TARGET" \
    "$ELECTRON_DIR/tsconfig.preload.json" \
    "$ELECTRON_DIR/src/preload" \
    "$ELECTRON_DIR/src/shared"; then
  (cd "$ELECTRON_DIR" && npm run build:main && npm run build:preload)
fi

if needs_build "$BRIDGE_TARGET" \
    "$ROOT/go.mod" \
    "$ROOT/go.sum" \
    "$ROOT/cmd/itgray-bridge" \
    "$ROOT/internal"; then
  (cd "$ELECTRON_DIR" && npm run build:bridge)
fi

VITE_PID=""
APP_PID=""

# WSLg's GPU/DirectX bridge is unstable for Electron's GPU process. Force the
# CPU compositor so a GPU crash cannot take down the whole window.
ELECTRON_FLAGS=(
  --no-sandbox
  --disable-gpu
  --disable-gpu-compositing
  --disable-dev-shm-usage
)

cleanup() {
  if [[ -n "$APP_PID" ]]; then kill "$APP_PID" 2>/dev/null || true; fi
  if [[ -n "$VITE_PID" ]]; then kill "$VITE_PID" 2>/dev/null || true; fi
}
trap cleanup EXIT INT TERM

if ! curl -fsS --max-time 2 http://127.0.0.1:34115/ >/dev/null 2>&1; then
  (cd "$ELECTRON_DIR" && npm run dev:vite) &
  VITE_PID=$!
  for _ in $(seq 1 60); do
    if curl -fsS --max-time 1 http://127.0.0.1:34115/ >/dev/null 2>&1; then break; fi
    sleep 0.5
  done
  if ! curl -fsS --max-time 1 http://127.0.0.1:34115/ >/dev/null 2>&1; then
    echo "error: Vite did not start on port 34115" >&2
    exit 1
  fi
fi

cd "$ELECTRON_DIR"
LD_LIBRARY_PATH="$LIBS_ROOT/usr/lib:$LIBS_ROOT/usr/lib/nss" \
GSETTINGS_SCHEMA_DIR="$LIBS_ROOT/usr/share/glib-2.0/schemas" \
XDG_DATA_DIRS="$LIBS_ROOT/usr/share:${XDG_DATA_DIRS:-/usr/local/share:/usr/share}" \
FONTCONFIG_FILE="$LIBS_BASE/fonts.conf" \
VITE_CONFIG_NATIVE_IGNORE_WARNING=true \
ELECTRON_DEV=1 \
npm start -- "${ELECTRON_FLAGS[@]}" &

APP_PID=$!
wait "$APP_PID"
