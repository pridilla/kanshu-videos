#!/usr/bin/env bash
# ==============================================================================
# Kanshu Cloud GPU - One-Command Start & Render CLI
# Spawns / Boots GCP Spot L4 VM, renders Omni-Modal video, pulls MP4, stops VM.
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VENV_DIR="$SCRIPT_DIR/.venv"

# If virtualenv does not exist, create it cleanly
if [ ! -d "$VENV_DIR" ]; then
    echo "[SETUP] Creating dedicated Python virtual environment in $VENV_DIR..."
    python3 -m venv "$VENV_DIR"
    "$VENV_DIR/bin/pip" install --upgrade pip -q
    "$VENV_DIR/bin/pip" install -q -r "$SCRIPT_DIR/requirements.txt"
fi

PYTHON_BIN="$VENV_DIR/bin/python"

# Verify dependencies
if ! "$PYTHON_BIN" -c "import requests, websockets" &>/dev/null; then
    echo "[SETUP] Installing dependencies..."
    "$PYTHON_BIN" -m pip install -q -r "$SCRIPT_DIR/requirements.txt"
fi

# Forward all arguments directly to orchestrator
exec "$PYTHON_BIN" "$SCRIPT_DIR/cloud_render_orchestrator.py" "$@"
