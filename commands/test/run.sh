#!/bin/sh
# gc tutor test — Validate the Gas_City_Tutor PackV2 definition and run smoke-test.sh.
# Invoked as: gc tutor test

set -eu

PACK_DIR="${GC_PACK_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"

if [ "${1:-}" = "-h" ] || [ "${1:-}" = "--help" ]; then
  cat <<'EOF'
Usage: gc tutor test

Runs `gc lint <pack-dir>` (when `gc` is in PATH) followed by `bash <pack-dir>/smoke-test.sh`.
EOF
  exit 0
fi

if command -v gc >/dev/null 2>&1; then
  echo "==> Running gc lint on ${PACK_DIR}"
  gc lint "$PACK_DIR"
fi

echo "==> Running smoke-test.sh in ${PACK_DIR}"
exec bash "$PACK_DIR/smoke-test.sh"
