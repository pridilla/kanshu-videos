#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VENV_DIR="$SCRIPT_DIR/.venv"
exec "$VENV_DIR/bin/python" "$SCRIPT_DIR/batch_render_chicu.py" "$@"
