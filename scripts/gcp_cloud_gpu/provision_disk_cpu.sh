#!/usr/bin/env bash
# ==============================================================================
# Kanshu Cloud GPU - Zero-GPU CPU Disk Provisioner
# ==============================================================================
# Creates a 150GB Persistent Disk, mounts it to an ultra-cheap CPU VM ($0.03/hr),
# downloads all dependencies & model weights at high speed, and terminates the
# CPU VM, leaving the pre-loaded disk ready for the Spot L4 GPU instance.
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONFIG_FILE="$SCRIPT_DIR/config.yaml"

# Default parameters
PROJECT_ID=$(grep -E '^\s*project_id:' "$CONFIG_FILE" | awk '{print $2}' | tr -d '"' || echo "kanshu-492206")
ZONE=$(grep -E '^\s*zone:' "$CONFIG_FILE" | awk '{print $2}' | tr -d '"' || echo "us-central1-a")
DISK_NAME="kanshu-render-boot-disk"
DISK_SIZE="150GB"
DISK_TYPE="pd-balanced"
TEMP_CPU_VM="kanshu-cpu-disk-prep"

echo "=============================================================================="
echo "🚀 Kanshu Zero-GPU Disk Provisioner"
echo "Project: $PROJECT_ID | Zone: $ZONE"
echo "Target Disk: $DISK_NAME ($DISK_SIZE $DISK_TYPE)"
echo "Prep VM: $TEMP_CPU_VM (e2-standard-4 Spot @ ~$0.03/hr)"
echo "=============================================================================="

# 1. Create Persistent Boot Disk with Ubuntu 22.04 LTS if not already created
if ! gcloud compute disks describe "$DISK_NAME" --zone="$ZONE" --project="$PROJECT_ID" &>/dev/null; then
    echo "[1/5] Creating 150GB Persistent Boot Disk '$DISK_NAME'..."
    gcloud compute disks create "$DISK_NAME" \
        --project="$PROJECT_ID" \
        --zone="$ZONE" \
        --size="$DISK_SIZE" \
        --type="$DISK_TYPE" \
        --image-family="ubuntu-2204-lts" \
        --image-project="ubuntu-os-cloud"
else
    echo "[1/5] Disk '$DISK_NAME' already exists."
fi

# 2. Spawn temporary cheap CPU Spot VM with the disk attached
echo "[2/5] Spawning temporary CPU-only Spot VM '$TEMP_CPU_VM'..."
gcloud compute instances create "$TEMP_CPU_VM" \
    --project="$PROJECT_ID" \
    --zone="$ZONE" \
    --machine-type="e2-standard-4" \
    --provisioning-model="SPOT" \
    --instance-termination-action="DELETE" \
    --disk="name=$DISK_NAME,boot=yes,auto-delete=no" \
    --scopes="https://www.googleapis.com/auth/cloud-platform" \
    --metadata-from-file="startup-script=$SCRIPT_DIR/vm_setup/startup_script.sh"

echo "[3/5] Waiting for CPU VM setup & high-speed model downloads to complete..."
echo "      Streaming startup-script logs over SSH..."

# Monitor startup script completion
sleep 15
gcloud compute ssh "$TEMP_CPU_VM" \
    --zone="$ZONE" \
    --project="$PROJECT_ID" \
    --ssh-key-file=~/.ssh/google_compute_engine \
    --command="tail -f /var/log/kanshu-startup.log" &
SSH_PID=$!

# Wait for completion marker
while true; do
    if gcloud compute ssh "$TEMP_CPU_VM" --zone="$ZONE" --project="$PROJECT_ID" --ssh-key-file=~/.ssh/google_compute_engine --command="test -f /opt/comfyui_setup_done" &>/dev/null; then
        echo "[4/5] Setup completed successfully on disk '$DISK_NAME'!"
        kill $SSH_PID 2>/dev/null || true
        break
    fi
    sleep 10
done

# 3. Cleanly delete the temporary CPU VM (retaining the persistent disk)
echo "[5/5] Terminating temporary CPU VM (Cost spent: < $0.005 USD)..."
gcloud compute instances delete "$TEMP_CPU_VM" \
    --zone="$ZONE" \
    --project="$PROJECT_ID" \
    --quiet

echo "=============================================================================="
echo "✔ Persistent Disk '$DISK_NAME' is fully provisioned and ready!"
echo "You can now run renders on the Spot L4 GPU with zero setup delay:"
echo "  ./scripts/gcp_cloud_gpu/start_and_render.sh -i <img.png> -v <vid.mp4> -a <audio.mp3>"
echo "=============================================================================="
