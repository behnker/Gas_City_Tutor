#!/usr/bin/env bash
# gc tutor dropzone — Manage the permanent local File-to-tmux Dropzone (:4011)
set -euo pipefail

PACK_DIR="${GC_PACK_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
CITY_DIR="${GC_CITY:-$(pwd)}"
PORT="${GC_DROPZONE_PORT:-4011}"
ACTION="status"
EXTRACT_TARGET=""

while [ "$#" -gt 0 ]; do
  case "$1" in
    -h|--help)
      cat "${PACK_DIR}/commands/dropzone/help.md"
      exit 0
      ;;
    --serve|serve)
      ACTION="serve"
      shift
      ;;
    --status|status)
      ACTION="status"
      shift
      ;;
    --list|list)
      ACTION="list"
      shift
      ;;
    --install-service|install-service)
      ACTION="install-service"
      shift
      ;;
    --extract|extract)
      ACTION="extract"
      EXTRACT_TARGET="${2:-}"
      shift 2
      ;;
    --port)
      PORT="${2:-4011}"
      shift 2
      ;;
    --port=*)
      PORT="${1#--port=}"
      shift
      ;;
    *)
      echo "error: unknown option '$1' (run 'gc tutor dropzone --help')" >&2
      exit 2
      ;;
  esac
done

chmod +x "${PACK_DIR}/dropzone/server.mjs" "${PACK_DIR}/dropzone/extract.py" 2>/dev/null || true

case "$ACTION" in
  serve)
    exec node "${PACK_DIR}/dropzone/server.mjs" --host 127.0.0.1 --port "$PORT" --city "$CITY_DIR"
    ;;
  extract)
    if [ -z "$EXTRACT_TARGET" ] || [ ! -f "$EXTRACT_TARGET" ]; then
      echo "error: --extract requires an existing file path" >&2
      exit 2
    fi
    OUT_MD="${EXTRACT_TARGET}.extracted.md"
    python3 "${PACK_DIR}/dropzone/extract.py" "$EXTRACT_TARGET" "$OUT_MD"
    ;;
  list)
    HIST="${CITY_DIR}/uploads/index.json"
    if [ ! -f "$HIST" ]; then
      echo "No Dropzone uploads recorded yet in ${HIST}."
      exit 0
    fi
    node -e '
      const fs = require("fs");
      const items = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
      if (!items.length) { console.log("No uploads recorded."); process.exit(0); }
      for (const it of items.slice(0, 20)) {
        console.log(`${it.uploadedAt}  [${it.kind}]  ${it.humanSize.padEnd(10)}  ${it.originalName} -> ${it.savedTo}`);
      }
    ' "$HIST"
    ;;
  install-service)
    UNIT_DIR="${HOME}/.config/systemd/user"
    mkdir -p "$UNIT_DIR"
    NODE_BIN="$(command -v node)"
    GC_BIN_DIR="$(dirname "$(command -v gc 2>/dev/null || echo "${HOME}/.local/bin/gc")")"
    UNIT_PATH="${UNIT_DIR}/gc-dropzone.service"
    # Optional settings that are set now are written into the unit.
    UNIT_SETTINGS=""
    for name in GC_GALLERY_FALLBACK_DIR GC_DROPZONE_AUDIO_DIR GC_DROPZONE_SCREENING_ROOM; do
      if [ -n "${!name:-}" ]; then
        case "${!name}" in
          *[\"\\%]*|*$'\n'*)
            echo "error: ${name} cannot hold a quote, backslash, percent sign or line break in a service file" >&2
            exit 2
            ;;
        esac
        UNIT_SETTINGS+="Environment=\"${name}=${!name}\""$'\n'
      fi
    done
    cat > "$UNIT_PATH" <<EOF
[Unit]
Description=Gas City Universal File-to-tmux Dropzone (127.0.0.1:${PORT})
After=network.target

[Service]
Type=simple
WorkingDirectory=${CITY_DIR}
Environment=GC_CITY=${CITY_DIR}
Environment=GC_DROPZONE_PORT=${PORT}
${UNIT_SETTINGS}Environment=PATH=${GC_BIN_DIR}:${HOME}/.local/bin:${HOME}/go/bin:/usr/local/bin:/usr/bin:/bin
ExecStart=${NODE_BIN} ${PACK_DIR}/dropzone/server.mjs --host 127.0.0.1 --port ${PORT} --city ${CITY_DIR}
Restart=always
RestartSec=2

[Install]
WantedBy=default.target
EOF
    systemctl --user daemon-reload
    systemctl --user enable --now gc-dropzone.service
    echo "Installed and started gc-dropzone.service -> http://127.0.0.1:${PORT}/setup.html"
    ;;
  status)
    URL="http://127.0.0.1:${PORT}/setup.html"
    echo "=== Gas City Universal File-to-tmux Dropzone ==="
    echo "Dropzone URL:  ${URL}"
    echo "Inbox Folder:  ${CITY_DIR}/uploads"
    if curl -fsS "http://127.0.0.1:${PORT}/api/dropzone/targets" >/dev/null 2>&1; then
      echo "Daemon State:  ONLINE (127.0.0.1:${PORT})"
    else
      echo "Daemon State:  OFFLINE (start with: gc tutor dropzone --serve --port ${PORT})"
    fi
    ;;
esac
