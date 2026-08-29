#!/usr/bin/env bash
# ==============================================================================
# Kanshu Cloud GPU - Automated Spot VM Provisioner
# Creates the GCP Spot L4 Instance, installs CUDA 12, ComfyUI, Omni-Modal Nodes,
# Pretrained weights, and the Zero-Waste Watchdog Daemon.
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONFIG_FILE="${1:-$SCRIPT_DIR/config.yaml}"

# Read configuration using python
get_cfg() {
    python3 -c "import yaml; cfg=yaml.safe_load(open('$CONFIG_FILE')); print(eval('cfg$1'))"
}

PROJECT_ID=$(get_cfg "['gcp']['project_id']")
ZONE=$(get_cfg "['gcp']['zone']")
INSTANCE_NAME=$(get_cfg "['gcp']['instance_name']")
MACHINE_TYPE=$(get_cfg "['gcp']['machine_type']")
ACCEL_TYPE=$(get_cfg "['gcp']['accelerator_type']")
ACCEL_COUNT=$(get_cfg "['gcp']['accelerator_count']")
DISK_SIZE=$(get_cfg "['gcp']['boot_disk_size_gb']")
DISK_TYPE=$(get_cfg "['gcp']['boot_disk_type']")

echo "======================================================================"
echo " Provisioning Kanshu GCP Spot GPU Instance: $INSTANCE_NAME"
echo " Project: $PROJECT_ID | Zone: $ZONE | Machine: $MACHINE_TYPE"
echo " GPU: $ACCEL_COUNT x $ACCEL_TYPE (24GB VRAM) | Disk: ${DISK_SIZE}GB ($DISK_TYPE)"
echo "======================================================================"

# 1. Enable Required GCP APIs
echo "Enabling Compute Engine API on project '$PROJECT_ID'..."
gcloud services enable compute.googleapis.com --project="$PROJECT_ID"

# 2. Check if instance already exists
if gcloud compute instances describe "$INSTANCE_NAME" --zone="$ZONE" --project="$PROJECT_ID" &>/dev/null; then
    echo "Instance '$INSTANCE_NAME' already exists."
else
    echo "Creating Spot VM instance '$INSTANCE_NAME'..."
    gcloud compute instances create "$INSTANCE_NAME" \
        --project="$PROJECT_ID" \
        --zone="$ZONE" \
        --machine-type="$MACHINE_TYPE" \
        --accelerator="type=$ACCEL_TYPE,count=$ACCEL_COUNT" \
        --provisioning-model=SPOT \
        --instance-termination-action=STOP \
        --boot-disk-size="${DISK_SIZE}GB" \
        --boot-disk-type="$DISK_TYPE" \
        --image-family=ubuntu-2204-lts \
        --image-project=ubuntu-os-cloud \
        --maintenance-policy=TERMINATE \
        --scopes=https://www.googleapis.com/auth/cloud-platform \
        --tags=http-server,https-server,comfyui-server
fi

# 3. Wait for SSH availability
echo "Waiting for SSH connection to become ready..."
for i in {1..30}; do
    if gcloud compute ssh "$INSTANCE_NAME" --zone="$ZONE" --project="$PROJECT_ID" --command="echo SSH ready" -- -o StrictHostKeyChecking=no &>/dev/null; then
        echo "SSH is active!"
        break
    fi
    sleep 5
done

# 4. Upload setup scripts to VM
echo "Copying setup scripts and systemd definitions to VM..."
gcloud compute scp --recurse "$SCRIPT_DIR/vm_setup" "$INSTANCE_NAME:/tmp/kanshu_vm_setup" --zone="$ZONE" --project="$PROJECT_ID" -- -o StrictHostKeyChecking=no

# 5. Execute provisioning remotely
echo "Executing VM setup & CUDA / ComfyUI / Model installation on VM..."
gcloud compute ssh "$INSTANCE_NAME" --zone="$ZONE" --project="$PROJECT_ID" --command="sudo bash /tmp/kanshu_vm_setup/startup_script.sh && sudo bash /tmp/kanshu_vm_setup/install_models.sh" -- -o StrictHostKeyChecking=no

echo "======================================================================"
echo " Provisioning Successful!"
echo " ComfyUI service and Zero-Waste Watchdog Daemon are installed & running."
echo " Now stopping instance to enter standby mode..."
echo "======================================================================"

gcloud compute instances stop "$INSTANCE_NAME" --zone="$ZONE" --project="$PROJECT_ID"

echo "Instance '$INSTANCE_NAME' is STOPPED and ready for on-demand rendering."
