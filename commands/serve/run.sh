#!/bin/sh
# gc tutor serve — Serve the interactive Gas_City_Tutor web workbench locally.
# Invoked as: gc tutor serve [--port PORT] [--host HOST] [--hash HASH] [--open] [--print-url]

set -eu

PACK_DIR="${GC_PACK_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
PORT="8080"
HOST="127.0.0.1"
RAW_HASH=""
OPEN_BROWSER=0
PRINT_ONLY=0

usage() {
  cat <<'EOF'
Usage: gc tutor serve [--port PORT] [--host HOST] [--hash HASH] [--open] [--print-url]

Options:
  --port PORT      HTTP port to bind (default: 8080)
  --host HOST      Bind address (default: 127.0.0.1)
  --hash HASH      Optional deep-link hash (e.g. #playbooks, case-studies, lesson=beads)
  --open           Attempt background browser launch (WSL2, Linux, macOS; safe on headless)
  --print-url      Print resolved PACK_DIR and URL, then exit 0 without starting server
  --dry-run        Alias for --print-url
  -h, --help       Show this help message
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --port)
      if [ "$#" -lt 2 ]; then
        echo "error: --port requires a PORT argument" >&2
        exit 2
      fi
      PORT="$2"
      shift 2
      ;;
    --port=*)
      PORT="${1#--port=}"
      shift
      ;;
    --host)
      if [ "$#" -lt 2 ]; then
        echo "error: --host requires a HOST argument" >&2
        exit 2
      fi
      HOST="$2"
      shift 2
      ;;
    --host=*)
      HOST="${1#--host=}"
      shift
      ;;
    --hash)
      if [ "$#" -lt 2 ]; then
        echo "error: --hash requires a HASH argument" >&2
        exit 2
      fi
      RAW_HASH="$2"
      shift 2
      ;;
    --hash=*)
      RAW_HASH="${1#--hash=}"
      shift
      ;;
    --open)
      OPEN_BROWSER=1
      shift
      ;;
    --print-url|--dry-run)
      PRINT_ONLY=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "error: unknown argument '$1'" >&2
      usage >&2
      exit 2
      ;;
  esac
done

HASH=""
if [ -n "$RAW_HASH" ]; then
  case "$RAW_HASH" in
    \#*) HASH="$RAW_HASH" ;;
    *)   HASH="#$RAW_HASH" ;;
  esac
fi

URL="http://${HOST}:${PORT}/${HASH}"

if [ "$PRINT_ONLY" -eq 1 ]; then
  printf 'PACK_DIR=%s\nURL=%s\n' "$PACK_DIR" "$URL"
  exit 0
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "error: python3 is required to run the local HTTP server" >&2
  exit 1
fi

open_url_bg() {
  target_url="$1"
  (
    sleep 0.4 2>/dev/null || sleep 1
    is_wsl=0
    if [ -n "${WSL_DISTRO_NAME:-}" ] || [ -n "${WSL_INTEROP:-}" ]; then
      is_wsl=1
    elif [ -r /proc/version ] && grep -qi microsoft /proc/version 2>/dev/null; then
      is_wsl=1
    fi

    if [ "$is_wsl" -eq 1 ]; then
      if command -v wslview >/dev/null 2>&1; then
        wslview "$target_url" >/dev/null 2>&1 && exit 0
      fi
      if command -v powershell.exe >/dev/null 2>&1; then
        powershell.exe -NoProfile -Command Start-Process "$target_url" >/dev/null 2>&1 && exit 0
      fi
      if command -v cmd.exe >/dev/null 2>&1; then
        cmd.exe /c start "" "$target_url" >/dev/null 2>&1 && exit 0
      fi
    fi

    case "$(uname -s 2>/dev/null || echo unknown)" in
      Darwin)
        if command -v open >/dev/null 2>&1; then
          open "$target_url" >/dev/null 2>&1 || true
        fi
        ;;
      *)
        if command -v xdg-open >/dev/null 2>&1; then
          xdg-open "$target_url" >/dev/null 2>&1 || true
        fi
        ;;
    esac
  ) >/dev/null 2>&1 &
}

if [ "$OPEN_BROWSER" -eq 1 ]; then
  open_url_bg "$URL"
fi

printf 'Gas_City_Tutor pack: %s\nServing interactive workbench at %s (press Ctrl+C to stop)\n' "$PACK_DIR" "$URL"
exec python3 -m http.server "$PORT" --bind "$HOST" --directory "$PACK_DIR"
