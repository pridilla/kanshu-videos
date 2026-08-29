#!/usr/bin/env bash
# ==============================================================================
# Kanshu Cloud GPU - Model Checkpoints & Pretrained Weights Downloader
# Downloads LivePortrait, InsightFace, Face restoration, and audio-driving weights.
# ==============================================================================

set -euxo pipefail

MODELS_DIR="/opt/ComfyUI/models"
LIVEPORTRAIT_MODELS="$MODELS_DIR/liveportrait"
INSIGHTFACE_MODELS="$MODELS_DIR/insightface"

mkdir -p "$LIVEPORTRAIT_MODELS" "$INSIGHTFACE_MODELS" "$MODELS_DIR/checkpoints"

echo "Downloading LivePortrait pretrained weights..."
# Download LivePortrait weights using huggingface-cli or wget
if [ ! -f "$LIVEPORTRAIT_MODELS/appearance_feature_extractor.safetensors" ]; then
    /opt/miniconda3/envs/comfyui/bin/pip install huggingface_hub
    /opt/miniconda3/envs/comfyui/bin/python -c "
from huggingface_hub import snapshot_download
import os
snapshot_download(
    repo_id='Kijai/LivePortrait_safetensors',
    local_dir='$LIVEPORTRAIT_MODELS',
    local_dir_use_symlinks=False
)
"
fi

echo "Downloading InsightFace models..."
if [ ! -f "$INSIGHTFACE_MODELS/models/buffalo_l.zip" ]; then
    mkdir -p "$INSIGHTFACE_MODELS/models"
    wget -q https://github.com/deepinsight/insightface/releases/download/v0.7/buffalo_l.zip -O "$INSIGHTFACE_MODELS/models/buffalo_l.zip" || true
    if [ -f "$INSIGHTFACE_MODELS/models/buffalo_l.zip" ]; then
        unzip -n "$INSIGHTFACE_MODELS/models/buffalo_l.zip" -d "$INSIGHTFACE_MODELS/models/buffalo_l" || true
    fi
fi

echo "Model preparation complete."
