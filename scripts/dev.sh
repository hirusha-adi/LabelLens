#!/usr/bin/env bash
# Run Label Lens from the repository:
#
#   scripts/dev.sh              build, install and open the Android app
#   scripts/dev.sh --app-only   same as the default
#   scripts/dev.sh --web        start the website at http://localhost:5173
#   scripts/dev.sh --api-only   start the standalone API and its database
#
# For --api-only, PORT changes the API port (default 8787). PostgreSQL keeps
# running afterwards. Stop it with `docker compose down`.

set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
port="${PORT:-8787}"
package="com.hirusha.labellens"

say() { printf '\n\033[1m==> %s\033[0m\n' "$*"; }
need() { command -v "$1" >/dev/null 2>&1 || { echo "$1 is not installed or not on PATH." >&2; exit 1; }; }

if [[ "$#" -gt 1 ]]; then
  echo "Choose one mode. Try --help." >&2
  exit 2
fi

case "${1:---app-only}" in
  --app-only)
    need adb
    if ! adb get-state >/dev/null; then
      echo "Connect a phone or emulator. Set ANDROID_SERIAL to choose between devices." >&2
      exit 1
    fi
    say "Building and installing the app"
    (cd "$root/android" && ./gradlew :app:installDebug --console=plain -q)
    say "Opening Label Lens"
    adb shell am force-stop "$package"
    adb shell am start -n "$package/.MainActivity" >/dev/null
    ;;
  --web)
    need pnpm
    cd "$root/www"
    if [[ ! -d node_modules ]]; then
      say "Installing website dependencies"
      pnpm install
    fi
    say "Starting the website on http://localhost:5173"
    exec pnpm -s dev
    ;;
  --api-only)
    need node
    need pnpm
    need curl
    need docker
    cd "$root"
    say "Starting PostgreSQL (labellens-postgres)"
    docker compose up -d --wait
    cd api
    [[ -f .env ]] || cp .env.example .env
    if [[ ! -d node_modules ]]; then
      say "Installing API dependencies"
      pnpm install
    fi
    say "Updating the database"
    pnpm -s db:migrate
    pnpm -s seed
    if curl -fs -m 2 "http://127.0.0.1:$port/health" >/dev/null 2>&1; then
      say "API already running on port $port"
      exit 0
    fi
    say "Starting the API on port $port"
    exec env PORT="$port" LOG_REQUESTS=1 node --env-file-if-exists=.env src/server.js
    ;;
  -h|--help) sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//' ;;
  *) echo "Unknown option: $1. Try --help." >&2; exit 2 ;;
esac
