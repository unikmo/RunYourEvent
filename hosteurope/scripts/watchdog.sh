#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
ROOT="$PWD"
NODE_BIN="${NODE_BIN:-node}"
command -v flock >/dev/null || { echo "flock unavailable; stop and confirm alternative process manager" >&2; exit 1; }
test -f .env
mkdir -p .runtime
exec 9>.runtime/process.lock
flock -n 9 || exit 0
# Lock remains held by this foreground process for its entire life.
exec "$NODE_BIN" --env-file="$ROOT/.env" "$ROOT/server.mjs"
