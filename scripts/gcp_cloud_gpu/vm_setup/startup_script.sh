#!/usr/bin/env bash
# ==============================================================================
# Kanshu Cloud GPU - VM Initialization & Provisioning Script
# Prepares Ubuntu 22.04 LTS on GCP with NVIDIA L4, CUDA 12, PyTorch 2.x,
# ComfyUI, Omni-Modal Video synthesis nodes, and the auto-terminating watchdog.
# ==============================================================================

set -euxo pipefail

LOG_FILE="/var/log/kanshu-startup.log"
exec > >(tee -a "$LOG_FILE") 2>&1

echo "========================================================"
echo " Starting Kanshu Cloud GPU Provisioning at $(date)"
echo "========================================================"

export DEBIAN_FRONTEND=noninteractive

# 1. Base dependencies & Build tools
apt-get update -y
apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    wget \
    git \
    git-lfs \
    ffmpeg \
    libgl1 \
    libglib2.0-0 \
    htop \
    jq \
    ca-certificates \
    pciutils

# 2. NVIDIA Driver & CUDA 12 installation (if not already installed)
if ! command -v nvidia-smi &>/dev/null; then
    echo "Installing NVIDIA drivers & CUDA tools..."
    apt-get install -y linux-headers-$(uname -r)
    distribution=$(. /etc/os-release;echo $ID$VERSION_ID | tr -d '.')
    wget https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2204/x86_64/cuda-keyring_1.1-1_all.deb
    dpkg -i cuda-keyring_1.1-1_all.deb
    rm -f cuda-keyring_1.1-1_all.deb
    apt-get update -y
    apt-get install -y cuda-drivers-550 cuda-toolkit-12-4
fi

# 3. Miniconda installation
if [ ! -d "/opt/miniconda3" ]; then
    echo "Installing Miniconda..."
    wget -q https://repo.anaconda.com/miniconda/Miniconda3-latest-Linux-x86_64.sh -O /tmp/miniconda.sh
    bash /tmp/miniconda.sh -b -p /opt/miniconda3
    rm -f /tmp/miniconda.sh
fi

export PATH="/opt/miniconda3/bin:$PATH"

# 4. Create or update ComfyUI Conda Environment
if [ ! -d "/opt/miniconda3/envs/comfyui" ]; then
    echo "Creating Conda env 'comfyui' with Python 3.10 and PyTorch (CUDA 12.4)..."
    conda create -y -n comfyui python=3.10
    /opt/miniconda3/envs/comfyui/bin/pip install --upgrade pip setuptools wheel
    /opt/miniconda3/envs/comfyui/bin/pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu124
    /opt/miniconda3/envs/comfyui/bin/pip install xformers --index-url https://download.pytorch.org/whl/cu124 || true
fi

COMFY_PYTHON="/opt/miniconda3/envs/comfyui/bin/python"
COMFY_PIP="/opt/miniconda3/envs/comfyui/bin/pip"

# 5. Clone ComfyUI and Core Nodes
if [ ! -d "/opt/ComfyUI" ]; then
    echo "Cloning ComfyUI..."
    git clone https://github.com/comfyanonymous/ComfyUI.git /opt/ComfyUI
fi

cd /opt/ComfyUI
$COMFY_PIP install -r requirements.txt
$COMFY_PIP install accelerate safetensors diffusers transformers insightface onnxruntime-gpu soundfile librosa imageio-ffmpeg

# Install Essential Custom Nodes for Omni-Modal Synthesis
CUSTOM_NODES_DIR="/opt/ComfyUI/custom_nodes"
mkdir -p "$CUSTOM_NODES_DIR"

install_node() {
    local repo_url="$1"
    local dir_name="$2"
    if [ ! -d "$CUSTOM_NODES_DIR/$dir_name" ]; then
        echo "Installing custom node: $dir_name..."
        git clone "$repo_url" "$CUSTOM_NODES_DIR/$dir_name"
        if [ -f "$CUSTOM_NODES_DIR/$dir_name/requirements.txt" ]; then
            $COMFY_PIP install -r "$CUSTOM_NODES_DIR/$dir_name/requirements.txt" || true
        fi
    fi
}

# LivePortrait / Portrait driving
install_node "https://github.com/kijai/ComfyUI-LivePortraitKJ.git" "ComfyUI-LivePortraitKJ"
# Video Helper Suite (for video loading, audio merging, MP4 combining)
install_node "https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite.git" "ComfyUI-VideoHelperSuite"
# ComfyUI Manager
install_node "https://github.com/ltdrdata/ComfyUI-Manager.git" "ComfyUI-Manager"
# Advanced ControlNet / Motion
install_node "https://github.com/Kosinkadink/ComfyUI-Advanced-ControlNet.git" "ComfyUI-Advanced-ControlNet"

# 6. Install Watchdog Daemon Script & Services
cp /tmp/kanshu_vm_setup/idle_watchdog.sh /usr/local/bin/idle_watchdog.sh 2>/dev/null || true
chmod +x /usr/local/bin/idle_watchdog.sh || true

if [ -f /tmp/kanshu_vm_setup/comfyui.service ]; then
    cp /tmp/kanshu_vm_setup/comfyui.service /etc/systemd/system/comfyui.service
fi

if [ -f /tmp/kanshu_vm_setup/comfyui-idle-watchdog.service ]; then
    cp /tmp/kanshu_vm_setup/comfyui-idle-watchdog.service /etc/systemd/system/comfyui-idle-watchdog.service
fi

systemctl daemon-reload
systemctl enable comfyui.service
systemctl restart comfyui.service
systemctl enable comfyui-idle-watchdog.service
systemctl restart comfyui-idle-watchdog.service

# 7. Model Preloading
if [ -f /tmp/kanshu_vm_setup/install_models.sh ]; then
    bash /tmp/kanshu_vm_setup/install_models.sh || true
fi
touch /opt/comfyui_setup_done

echo "========================================================"
echo " Kanshu Cloud GPU Provisioning Complete at $(date)"
echo "========================================================"

