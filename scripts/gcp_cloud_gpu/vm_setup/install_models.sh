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

# Wan 2.2 S2V & Audio Encoders
mkdir -p "$MODELS_DIR/unet" "$MODELS_DIR/audio_encoders" "$MODELS_DIR/vae" "$MODELS_DIR/clip"

echo "Downloading Wan2.2 S2V Q4 GGUF..."
if [ ! -f "$MODELS_DIR/unet/Wan2.2-S2V-14B-Q4_K_M.gguf" ]; then
    wget -c "https://huggingface.co/QuantStack/Wan2.2-S2V-14B-GGUF/resolve/main/Wan2.2-S2V-14B-Q4_K_M.gguf" -O "$MODELS_DIR/unet/Wan2.2-S2V-14B-Q4_K_M.gguf" || true
fi

echo "Downloading Audio Encoder (wav2vec2)..."
if [ ! -f "$MODELS_DIR/audio_encoders/wav2vec2_large_english_fp16.safetensors" ]; then
    wget -c "https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged/resolve/main/split_files/audio_encoders/wav2vec2_large_english_fp16.safetensors" -O "$MODELS_DIR/audio_encoders/wav2vec2_large_english_fp16.safetensors" || true
fi

echo "Downloading VAE & Text Encoder..."
if [ ! -f "$MODELS_DIR/vae/wan_2.1_vae.safetensors" ]; then
    wget -c "https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged/resolve/main/split_files/vae/wan_2.1_vae.safetensors" -O "$MODELS_DIR/vae/wan_2.1_vae.safetensors" || true
fi
if [ ! -f "$MODELS_DIR/clip/umt5_xxl_fp8_e4m3fn_scaled.safetensors" ]; then
    wget -c "https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged/resolve/main/split_files/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors" -O "$MODELS_DIR/clip/umt5_xxl_fp8_e4m3fn_scaled.safetensors" || true
fi

echo "Model preparation complete."
touch /opt/comfyui_setup_done

