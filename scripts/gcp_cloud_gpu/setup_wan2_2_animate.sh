#!/usr/bin/env bash
# ==============================================================================
# Wan 2.2 Animate & Character Swap Automated Setup Script (Verified URLs)
# ==============================================================================

set -euo pipefail

echo "========================================================================"
echo "🚀 [1/3] Installing Wan 2.2 Animate Custom Nodes"
echo "========================================================================"

cd /opt/ComfyUI/custom_nodes

declare -A REPOS=(
    ["ComfyUI-WanVideoWrapper"]="https://github.com/kijai/ComfyUI-WanVideoWrapper.git"
    ["ComfyUI-WanAnimatePreprocess"]="https://github.com/kijai/ComfyUI-WanAnimatePreprocess.git"
    ["ComfyUI-segment-anything-2"]="https://github.com/kijai/ComfyUI-segment-anything-2.git"
    ["ComfyUI-KJNodes"]="https://github.com/kijai/ComfyUI-KJNodes.git"
)

for repo_name in "${!REPOS[@]}"; do
    if [ ! -d "$repo_name" ]; then
        echo "⬇️  Cloning $repo_name..."
        git clone --depth 1 "${REPOS[$repo_name]}" "$repo_name"
    else
        echo "✔  $repo_name already exists. Pulling latest..."
        (cd "$repo_name" && git pull || true)
    fi
    if [ -f "$repo_name/requirements.txt" ]; then
        echo "📦 Installing requirements for $repo_name..."
        pip3 install --no-cache-dir -r "$repo_name/requirements.txt" || true
    fi
done

pip3 install --no-cache-dir onnxruntime ftfy torchvision torchaudio accelerate || true

echo "========================================================================"
echo "🚀 [2/3] Creating Model Target Directories"
echo "========================================================================"

mkdir -p /opt/ComfyUI/models/diffusion_models
mkdir -p /opt/ComfyUI/models/vae
mkdir -p /opt/ComfyUI/models/clip
mkdir -p /opt/ComfyUI/models/clip_vision
mkdir -p /opt/ComfyUI/models/detection
mkdir -p /opt/ComfyUI/models/pose
mkdir -p /opt/ComfyUI/models/sam2
mkdir -p /opt/ComfyUI/models/loras

echo "========================================================================"
echo "🚀 [3/3] Downloading Wan 2.2 Animate & Supporting Weights via aria2c"
echo "========================================================================"

download_file() {
    local url="$1"
    local dir="$2"
    local filename="$3"

    if [ -f "$dir/$filename" ] && [ -s "$dir/$filename" ]; then
        echo "✔ $filename already exists in $dir (skipping)."
    else
        echo "⬇️ Downloading $filename into $dir..."
        aria2c -x 16 -s 16 -j 16 -c --summary-interval=5 -d "$dir" -o "$filename" "$url"
    fi
}

# 1. Wan 2.2 Animate 14B (FP8 Scaled v2)
download_file \
    "https://huggingface.co/Kijai/WanVideo_comfy_fp8_scaled/resolve/main/Wan22Animate/Wan2_2-Animate-14B_fp8_scaled_e4m3fn_KJ_v2.safetensors" \
    "/opt/ComfyUI/models/diffusion_models" \
    "Wan2_2-Animate-14B_fp8_scaled_e4m3fn_KJ_v2.safetensors"

# 2. Wan 2.1 VAE (BF16)
download_file \
    "https://huggingface.co/Kijai/WanVideo_comfy/resolve/main/Wan2_1_VAE_bf16.safetensors" \
    "/opt/ComfyUI/models/vae" \
    "Wan2_1_VAE_bf16.safetensors"

# 3. UMT5-XXL Text Encoder (FP8 e4m3fn)
download_file \
    "https://huggingface.co/Kijai/WanVideo_comfy/resolve/main/umt5-xxl-enc-fp8_e4m3fn.safetensors" \
    "/opt/ComfyUI/models/clip" \
    "umt5-xxl-enc-fp8_e4m3fn.safetensors"

# 4. CLIP Vision (Open-CLIP XLM-Roberta Large ViT-Huge-14)
download_file \
    "https://huggingface.co/Kijai/WanVideo_comfy/resolve/main/open-clip-xlm-roberta-large-vit-huge-14_visual_fp16.safetensors" \
    "/opt/ComfyUI/models/clip_vision" \
    "open-clip-xlm-roberta-large-vit-huge-14_visual_fp16.safetensors"

# 5. ViTPose WholeBody Large ONNX
download_file \
    "https://huggingface.co/JunkyByte/easy_ViTPose/resolve/main/onnx/wholebody/vitpose-l-wholebody.onnx" \
    "/opt/ComfyUI/models/pose" \
    "vitpose-l-wholebody.onnx"

# 6. SAM 2.1 Large
download_file \
    "https://dl.fbaipublicfiles.com/segment_anything_2/092824/sam2.1_hiera_large.pt" \
    "/opt/ComfyUI/models/sam2" \
    "sam2.1_hiera_large.pt"

echo "========================================================================"
echo "🎉 [SUCCESS] All Wan 2.2 Animate dependencies & weights downloaded!"
echo "========================================================================"
